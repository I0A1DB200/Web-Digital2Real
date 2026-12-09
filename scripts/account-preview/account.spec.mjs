import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { previewConfig } from './config.mjs';
import { isPublicFrontendFile } from '../package-corporate-site.mjs';

const key = 'sb_publishable_' + '0'.repeat(28);
test('staging config accepts only known origins and browser key', () => {
  const read = (url, publicKey = key) => previewConfig({D2R_SUPABASE_URL:url,D2R_SUPABASE_PUBLISHABLE_KEY:publicKey});
  assert.equal(read('https://project123.supabase.co').url,'https://project123.supabase.co');
  assert.equal(read('http://127.0.0.1:54321/').url,'http://127.0.0.1:54321');
  for (const bad of ['https://project.supabase.co.example.org','https://project.supabase.co/auth',
    'http://project.supabase.co','https://user@project.supabase.co','https://project.supabase.co?x=y']) assert.throws(()=>read(bad));
  assert.throws(()=>read('https://project.supabase.co','not-a-publishable-key'));
});
test('standard public build excludes all account files', () => {
  for (const f of ['index.html','account.bundle.js','account.js','account.css','account.svg','nav.js','nav.css']) {
    assert.equal(isPublicFrontendFile('mi-d2r/'+f),false);
  }
});
test('PostgreSQL: owner can read only current access; no browser role may assign access', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
      $$;
      grant usage on schema auth to authenticated;
    `);
    const src = await readFile(new URL('../../supabase/migrations/20261204110000_d2r_account_access.sql',import.meta.url),'utf8');
    await db.exec(src);
    const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222';
    await db.exec(`
      insert into auth.users values ('${a}'), ('${b}');
      insert into public.d2r_access_grants (user_id,sku,starts_at,ends_at,revoked_at) values
        ('${a}','valid',now()-interval '1 day',now()+interval '1 day',null),
        ('${a}','future',now()+interval '1 day',null,null),
        ('${a}','expired',now()-interval '2 day',now()-interval '1 day',null),
        ('${a}','revoked',now()-interval '1 day',null,now()),
        ('${b}','own-b',now(),null,null);
      set role authenticated; select set_config('request.jwt.claim.sub','${a}',false);
    `);
    const sql = 'select sku from public.d2r_access_grants order by sku';
    assert.deepEqual((await db.query(sql)).rows,[{sku:'valid'}]);
    assert.deepEqual((await db.query('select sku from public.d2r_access_grants where user_id=$1',[b])).rows,[]);
    await assert.rejects(db.exec("insert into public.d2r_access_grants(user_id, sku) values(auth.uid(),'created')"),e=>e.code==='42501');
    await assert.rejects(db.exec("update public.d2r_access_grants set revoked_at=null"),e=>e.code==='42501');
    await assert.rejects(db.exec("delete from public.d2r_access_grants"),e=>e.code==='42501');
    await db.query("select set_config('request.jwt.claim.sub',$1,false)",[b]);
    assert.deepEqual((await db.query(sql)).rows,[{sku:'own-b'}]);
    await db.exec("set role anon");
    await assert.rejects(db.query(sql),e=>e.code==='42501');
  } finally { await db.close(); }
});
