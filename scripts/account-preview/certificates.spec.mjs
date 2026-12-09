import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { MODULE_TITLES, certificateFile, moduleTitle } from '../../Frontend/mi-d2r/modules.js';

const a = '11111111-1111-4111-8111-111111111111';
const b = '22222222-2222-4222-8222-222222222222';
const certA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const certB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const unissued = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

test('module names and valid certificate paths are defined independently of UI input', () => {
  assert.equal(Object.keys(MODULE_TITLES).length, 6);
  assert.equal(moduleTitle('env-002','es'),'Instrumentación de Campo');
  assert.equal(moduleTitle('cobot-palletizing','en'),'Cobot Palletizing');
  assert.equal(moduleTitle('constructor','es'),'constructor');
  assert.equal(certificateFile(a,certA),a+'/'+certA+'.pdf');
  assert.throws(()=>certificateFile('../',certA));
});

test('PostgreSQL: issued certificate and PDF are restricted by owner even beside wider policies', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth; create schema storage;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
      $$;
      create table storage.buckets(id text primary key,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
      create table storage.objects(bucket_id text not null,name text not null);
      alter table storage.objects enable row level security;
      grant usage on schema auth,storage to anon,authenticated,service_role;
      grant select,insert,update,delete on storage.objects to anon,authenticated,service_role;
      create policy fixture_wide on storage.objects for all to anon,authenticated using (true) with check (true);
      insert into auth.users values ('${a}'), ('${b}');
    `);
    await db.exec(await readFile(new URL('../../supabase/migrations/20261209120000_d2r_account_certificates.sql',import.meta.url),'utf8'));
    assert.equal((await db.query("select public from storage.buckets where id='d2r-certificates'")).rows[0].public,false);
    await db.exec(`
      insert into public.d2r_certificates (id,user_id,sku,completed_on,evidence_ref) values
        ('${certA}','${a}','env-002',current_date,'synthetic-a'),
        ('${certB}','${b}','cobot-palletizing',current_date,'synthetic-b');
      insert into storage.objects values
        ('d2r-certificates','${certificateFile(a,certA)}'),('d2r-certificates','${certificateFile(b,certB)}'),
        ('d2r-certificates','${certificateFile(a,unissued)}'),('other-bucket','existing.txt');
      set role authenticated; select set_config('request.jwt.claim.sub','${a}',false);
    `);
    const certs = 'select id from public.d2r_certificates order by id';
    const objects = 'select name from storage.objects where bucket_id=\'d2r-certificates\' order by name';
    assert.deepEqual((await db.query(certs)).rows,[{id:certA}]);
    assert.deepEqual((await db.query(objects)).rows,[{name:certificateFile(a,certA)}]);
    await assert.rejects(db.exec('select evidence_ref from public.d2r_certificates'),{code:'42501'});
    await assert.rejects(db.exec("insert into public.d2r_certificates (user_id,sku,completed_on,evidence_ref) values (auth.uid(),'env-001',current_date,'fake')"),{code:'42501'});
    await assert.rejects(db.exec("update public.d2r_certificates set completed_on=current_date"),{code:'42501'});
    await assert.rejects(db.exec("insert into storage.objects values ('d2r-certificates','fake.pdf')"),{code:'42501'});
    assert.equal((await db.query("update storage.objects set name='altered.pdf' where bucket_id='d2r-certificates'")).affectedRows,0);
    assert.equal((await db.query("delete from storage.objects where bucket_id='d2r-certificates'")).affectedRows,0);
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[b]);
    assert.deepEqual((await db.query(certs)).rows,[{id:certB}]);
    assert.deepEqual((await db.query(objects)).rows,[{name:certificateFile(b,certB)}]);
    await db.exec(`reset role; update public.d2r_certificates set revoked_at=now() where id='${certB}'; set role authenticated`);
    assert.deepEqual((await db.query(certs)).rows,[]);
    assert.deepEqual((await db.query(objects)).rows,[]);
    await db.exec("set role anon");
    await assert.rejects(db.query(certs),{code:'42501'});
    assert.deepEqual((await db.query(objects)).rows,[]);
    assert.deepEqual((await db.query("select name from storage.objects where bucket_id='other-bucket'")).rows,[{name:'existing.txt'}]);
  } finally { await db.close(); }
});
