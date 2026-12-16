import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, request as requestHttp } from 'node:http';
import { request as requestHttps } from 'node:https';
import { extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';

const root = resolve('dist');
const target = new URL(process.env.BANQUET_API_TARGET || 'http://127.0.0.1:5000');
const requestApi = target.protocol === 'https:' ? requestHttps : requestHttp;
const port = Number(process.env.PORT || 4173);
const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.json': 'application/json',
};

await stat(resolve(root, 'index.html'));

async function serveApp(req, res) {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (!['GET', 'HEAD'].includes(req.method) || pathname.startsWith('/api/')) {
      res.writeHead(404).end();
      return;
    }
    const file = resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(`${root}${sep}`)) {
      res.writeHead(404).end();
      return;
    }
    const extension = extname(file);
    const asset = extension ? file : resolve(root, 'index.html');
    const details = await stat(asset);
    if (!details.isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, {
      'Content-Type': mimeTypes[extname(asset)] || 'application/octet-stream',
      'Content-Length': details.size,
    });
    if (req.method === 'HEAD') res.end();
    else await pipeline(createReadStream(asset), res);
  } catch {
    if (!res.headersSent) res.writeHead(404).end();
    else res.destroy();
  }
}

function proxyApi(req, res) {
  const upstream = requestApi(target, {
    method: req.method,
    path: req.url,
    headers: { ...req.headers, host: target.host },
  }, (response) => {
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  upstream.setTimeout(15_000, () => upstream.destroy(new Error('API timeout')));
  upstream.on('error', () => {
    if (res.headersSent) return res.destroy();
    res.writeHead(502, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ error: 'The Banquet API is unavailable. Check the backend server.' }));
  });
  res.on('close', () => upstream.destroy());
  req.pipe(upstream);
}

createServer((req, res) => {
  if (req.url?.startsWith('/api/')) return proxyApi(req, res);
  return serveApp(req, res);
}).listen(port, () => console.log(`Banquet is listening on port ${port}.`));
