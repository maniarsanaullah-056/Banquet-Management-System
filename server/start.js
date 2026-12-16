import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createCustomerInbox } from './customerInbox.js';

const root = resolve('dist');
const inbox = createCustomerInbox();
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

createServer((req, res) => inbox(req, res, () => serveApp(req, res)))
  .listen(port, () => console.log(`Banquet is listening on port ${port}.`));
