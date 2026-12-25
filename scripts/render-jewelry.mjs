/**
 * Renders the category tiles (public/shop/tile-*.webp) from 3D models built in
 * scripts/render-jewelry.html.  Run `node scripts/render-jewelry.mjs`, then open
 * http://localhost:4599 in a browser; the page saves the files and says "done".
 */
import { createReadStream, existsSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm' };

createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST') {
    const name = url.searchParams.get('name') ?? '';
    if (!/^[a-z-]+$/.test(name)) return res.writeHead(400).end();
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      writeFileSync(resolve(root, `public/shop/${name}.webp`), Buffer.from(String(Buffer.concat(chunks)).split(',')[1], 'base64'));
      res.writeHead(204, { 'Access-Control-Allow-Origin': '*' }).end();
    });
    return;
  }
  const file = resolve(root, url.pathname === '/' ? 'scripts/render-jewelry.html' : `.${url.pathname}`);
  if (!file.startsWith(root + sep) || !/(scripts|public|node_modules)/.test(file) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(4599, '127.0.0.1');
