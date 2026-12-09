import { build } from 'esbuild';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { packageCorporateSite } from '../package-corporate-site.mjs';
import { previewConfig } from './config.mjs';

const production = process.argv.includes('--production');
const cfg = {...previewConfig(process.env), production};
if (production) {
  const staging = new URL(process.env.D2R_STAGING_SUPABASE_URL ?? 'invalid');
  if (cfg.recoveryMode !== 'code' || !cfg.url.startsWith('https://')
      || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(staging.origin)
      || cfg.url === staging.origin) {
    throw new Error('Production requires a distinct HTTPS Supabase project and code recovery.');
  }
}
const repo = fileURLToPath(new URL('../../', import.meta.url));
const root = production ? path.join(repo, '_site') : path.join(repo, '.build', 'mi-d2r-preview');
const app = path.join(root, 'mi-d2r');
// Regenerate the fixture legal pages rather than copying a previously signed artifact.
if (!production) {
  await packageCorporateSite(repo);
  await rm(root,{recursive:true,force:true});
  await cp(path.join(repo,'_site'),root,{recursive:true});
}
await mkdir(app);
const source = path.join(repo,'Frontend','mi-d2r');
for (const file of ['index.html','account.css','nav.css','nav.js']) await cp(path.join(source,file),path.join(app,file));
await cp(path.join(repo,"assets/reserved/navigation/engineering-account.svg"),path.join(app,"account.svg"));
const shell = path.join(root,'index.html');
await writeFile(shell,(await readFile(shell,'utf8')).replace('</head>',[
  ...(!production ? ['  <meta name="robots" content="noindex,nofollow">'] : []),
  '  <link rel="stylesheet" href="mi-d2r/nav.css">',
  '  <script type="module" src="mi-d2r/nav.js"></script>',
  '</head>'
].join('\n')));
const page = path.join(app,'index.html');
const csp = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src " + cfg.url + "; base-uri 'none'; form-action 'none'; object-src 'none'";
await writeFile(page,(await readFile(page,'utf8')).replace('<!-- ACCOUNT_CSP -->',
  '<meta http-equiv="Content-Security-Policy" content="' + csp + '">'));
await build({
  entryPoints:[path.join(source,'account.js')], outfile:path.join(app,'account.bundle.js'),
  bundle:true, format:'esm', platform:'browser', minify:true, legalComments:'external',
  nodePaths:[path.join(repo,'scripts/account-preview/node_modules')],
  define:{__D2R_ACCOUNT_CONFIG__:JSON.stringify(cfg)}
});
console.log(production ? 'Account enabled in approved public projection.' : 'Account staging artifact is in .build/mi-d2r-preview (not _site).');
