import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { inviteConfig, inviteRehearsalConfig, productionBackend, rehearsalBackend } from '../../Frontend/mi-d2r/invite-policy.mjs';
import { loadPortalNotice } from './invite-privacy.mjs';
const qa=process.argv.includes('--qa-loopback');
const repo=fileURLToPath(new URL('../../',import.meta.url));
const root=path.join(repo,'.build',qa ? 'mi-d2r-invite-qa-local' : 'mi-d2r-invite-candidate');
const src=path.join(repo,'Frontend','mi-d2r');
await rm(root,{recursive:true,force:true});
const cfg=qa ? inviteRehearsalConfig(process.env) : inviteConfig(process.env);
const notice=await loadPortalNotice(process.env,{qa});
if (notice) {
  cfg.privacyScope='portal';
  cfg.privacySummary=Object.fromEntries(notice.map(({locale,summary})=>[locale,summary]));
}
await mkdir(path.join(root,'assets','brand'),{recursive:true});
await mkdir(path.join(root,'styles'),{recursive:true});
await cp(path.join(src,'account.css'),path.join(root,'account.css'));
for (const name of ['favicon.ico','d2r-logo-approved-dark.png','d2r-isotipo-approved-dark.png'])
  await cp(path.join(repo,'Frontend','assets','brand',name),path.join(root,'assets','brand',name));
for (const name of ['variables.css','brand.css'])
  await cp(path.join(repo,'Frontend','styles',name),path.join(root,'styles',name));
const html=(await readFile(path.join(src,'index.html'),'utf8')).replace('href="../"','href="https://d2rautomation.com/"')
  .replaceAll('../assets/','/assets/').replaceAll('../styles/','/styles/')
  .replace('  <!-- ACCOUNT_CSP -->\n','');
await writeFile(path.join(root,'index.html'),qa ? html.replace('<body>','<body><p role="note">ENSAYO LOCAL / LOCAL TEST · Solo cuentas ficticias / Synthetic accounts only</p>') : html);
for (const {route,bytes} of notice ?? []) {
  const dest=path.join(root,route);
  await mkdir(path.dirname(dest),{recursive:true});
  await writeFile(dest,bytes);
}
const csp="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src "+cfg.url+"; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'";
await writeFile(path.join(root,'_headers'),['/*','  Content-Security-Policy: '+csp,'  Cache-Control: private, no-store','  Referrer-Policy: no-referrer','  X-Content-Type-Options: nosniff','  X-Robots-Tag: noindex, nofollow',''].join('\n'));
await build({entryPoints:[path.join(src,'access-invite.js')],outfile:path.join(root,'account.bundle.js'),
  bundle:true,format:'esm',platform:'browser',minify:true,legalComments:'external',
  nodePaths:[path.join(repo,'scripts/account-preview/node_modules')],define:{__D2R_ACCOUNT_CONFIG__:JSON.stringify(cfg),__D2R_INVITE_QA__:JSON.stringify(qa)}});
const bundle=await readFile(path.join(root,'account.bundle.js'),'utf8');
// Assert the other environment was tree-shaken as well as being forbidden by configuration.
if (cfg.url !== (qa ? rehearsalBackend : productionBackend) || bundle.includes(qa ? productionBackend : rehearsalBackend) ||
    /mdektidzubsrakpzotym|d2r_certificates|d2r-certificates|d2r-certificate-download|sb_secret_[A-Za-z0-9_-]{16,}/.test(bundle)) {
  await rm(root,{recursive:true,force:true});
  throw new Error('Invite-only build contains stage, secret or certificate references');
}
console.log(qa ? 'Loopback-only staging rehearsal compiled. Do not deploy.' : 'Build-only invitation candidate: .build/mi-d2r-invite-candidate. Not deployed.');
