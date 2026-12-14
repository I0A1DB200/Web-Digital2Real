import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { loadPortalNotice } from './invite-privacy.mjs';

const summary = '<meta name="d2r-privacy-summary" content="Fictional test summary · hello@d2rautomation.com">';
const hash = text => createHash('sha256').update(text).digest('hex');
async function fixture(t, changes = {}) {
  const dir = await mkdtemp(join(tmpdir(),'d2r-invite-privacy-'));
  t.after(() => rm(dir,{recursive:true,force:true}));
  const es = changes.es ?? `<!doctype html><html lang="es"><head>${summary}<title>Documento ficticio</title></head></html>`;
  const en = changes.en ?? `<!doctype html><html lang="en"><head>${summary}<title>Fictional fixture</title></head></html>`;
  for (const [file,text] of [['privacidad/index.html',es],['en/privacy/index.html',en]]) {
    const dest = join(dir,file);
    await mkdir(dirname(dest),{recursive:true});
    await writeFile(dest,text);
  }
  return {D2R_INVITE_NOTICE_DIR:dir,D2R_INVITE_NOTICE_ES_SHA256:hash(es),D2R_INVITE_NOTICE_EN_SHA256:hash(en)};
}
test('without notices, baseline builds keep provisional links',async () => {
  assert.equal(await loadPortalNotice({}),null);
});
test('accepts both matching static notices at the portal-only paths',async t => {
  assert.deepEqual((await loadPortalNotice(await fixture(t))).map(x=>x.route),['privacidad/index.html','en/privacy/index.html']);
});
test('rejects partial, changed or rehearsal configuration',async t => {
  const env = await fixture(t);
  await assert.rejects(loadPortalNotice({...env,D2R_INVITE_NOTICE_EN_SHA256:''}),/both approved/);
  await assert.rejects(loadPortalNotice({...env,D2R_INVITE_NOTICE_EN_SHA256:'0'.repeat(64)}),/reviewed static HTML: en/);
  await assert.rejects(loadPortalNotice(env,{qa:true}),/not for rehearsal/);
});
test('rejects wrong-language markup and drafts even if their bytes match',async t => {
  await assert.rejects(loadPortalNotice(await fixture(t,{en:'<html lang="es"></html>'})),/reviewed static HTML: en/);
  await assert.rejects(loadPortalNotice(await fixture(t,{es:'<!-- D2R-DRAFT --><html lang="es"></html>'})),/reviewed static HTML: es/);
  await assert.rejects(loadPortalNotice(await fixture(t,{es:'<html lang="es"><script></script></html>'})),/reviewed static HTML: es/);
});

test('requires a single plain-text summary covered by each approved notice hash',async t => {
  const notices=await loadPortalNotice(await fixture(t));
  assert.equal(notices[0].summary,'Fictional test summary · hello@d2rautomation.com');
  for (const meta of ['', '<!-- '+summary+' -->',summary+summary,summary.replace('Fictional','&lt;p&gt;')]) {
    const en='<html lang="en"><head>'+meta+'</head></html>';
    await assert.rejects(loadPortalNotice(await fixture(t,{en})),/d2r-privacy-summary/);
  }
});
