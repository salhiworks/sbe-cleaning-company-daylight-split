#!/usr/bin/env node
// Serves a build the way a static host such as Hostinger does: real files,
// folder/index.html, and 404.html WITH status 404 for anything else (unlike
// `vite preview`, which answers unknown addresses with the home page).
//   node scripts/serve.mjs [dist] [--port 4183]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

const args = process.argv.slice(2);
const root = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'dist');
const at = args.indexOf('--port');
const port = at >= 0 ? Number(args[at + 1]) : Number(process.env.PORT ?? 4183);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]).replace(/\/+/g, '/');
  // Like Apache and LiteSpeed: never serve dotfiles such as .htaccess.
  if (clean.split('/').some((part) => part.startsWith('.'))) return null;
  const file = path.join(root, clean);
  if (!file.startsWith(root)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  if (fs.existsSync(path.join(file, 'index.html'))) return clean.endsWith('/') ? path.join(file, 'index.html') : { redirect: clean + '/' };
  return null;
}

http
  .createServer((req, res) => {
    const found = resolve(req.url ?? '/');
    if (found && typeof found === 'object') {
      res.writeHead(301, { Location: found.redirect });
      return res.end();
    }
    const file = found ?? path.join(root, '404.html');
    const status = found ? 200 : 404;
    const type = TYPES[path.extname(file)] ?? 'application/octet-stream';
    const cache = /\/assets\//.test(file) ? 'public, max-age=31536000, immutable' : 'no-cache';
    // Text is compressed, as static hosts (Hostinger's LiteSpeed included) do.
    const gzip = /text|javascript|json|svg|xml/.test(type) && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''));
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': cache, ...(gzip ? { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } : {}) });
    const stream = fs.createReadStream(file);
    (gzip ? stream.pipe(zlib.createGzip()) : stream).pipe(res);
  })
  .listen(port, '127.0.0.1', () => console.log(`Serving ${path.relative(process.cwd(), root) || '.'} on http://127.0.0.1:${port}/ (unknown addresses: 404.html, status 404)`));
