import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../.build/mi-d2r-preview/', import.meta.url));
const port = 8765;
const authority = '127.0.0.1:' + port;
const mime = { '.json':'application/json', '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg',
  '.webp':'image/webp', '.ico':'image/x-icon', '.pdf':'application/pdf', '.mp4':'video/mp4',
  '.md':'text/plain; charset=utf-8' };
await stat(path.join(root,'mi-d2r/account.bundle.js'));
createServer(async (req,res) => {
  // Loopback only. Deliberately do not log callback URLs or request headers.
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  if (req.headers.host !== authority || !['HEAD','GET'].includes(req.method)) { res.writeHead(400).end(); return; }
  try {
    const url = new URL(req.url,'http://' + authority);
    if (url.host !== authority) { res.writeHead(400).end(); return; }
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.includes('\\') || pathname.split('/').some(s=>s.startsWith('.'))) { res.writeHead(404).end(); return; }
    let file = path.resolve(root,'.'+pathname);
    if (file !== path.resolve(root) && !file.startsWith(root)) { res.writeHead(404).end(); return; }
    if ((await stat(file)).isDirectory()) {
      if (!pathname.endsWith('/')) { res.writeHead(308,{Location: url.pathname+'/'+url.search}).end(); return; }
      file = path.join(file,'index.html');
    }
    const info = await stat(file);
    if (!info.isFile() || !mime[path.extname(file)]) { res.writeHead(404).end(); return; }
    res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Content-Length':info.size});
    if (req.method==='HEAD') { res.end(); return; }
    createReadStream(file).on('error', () => res.destroy()).pipe(res);
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
}).listen(port,'127.0.0.1',() => console.log('Mi D2R staging: http://'+authority+'/mi-d2r/'));
