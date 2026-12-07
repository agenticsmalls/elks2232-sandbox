import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function resolveFile(reqUrl) {
  const urlPath = decodeURIComponent((reqUrl || '/').split('?')[0]);
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  let target = path.join(distDir, safePath);

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    target = path.join(target, 'index.html');
  } else if (!fs.existsSync(target) && !path.extname(target)) {
    const withIndex = path.join(target, 'index.html');
    if (fs.existsSync(withIndex)) target = withIndex;
  }

  if (!target.startsWith(distDir) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    return null;
  }
  return target;
}

function handler(req, res) {
  const filePath = resolveFile(req.url);
  if (!filePath) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

const localServer = http.createServer(handler);
localServer.listen(4322, '127.0.0.1', () => {
  console.log('Listening on http://127.0.0.1:4322 (Tailscale Serve HTTPS :4322)');
});

const tailscaleServer = http.createServer(handler);
tailscaleServer.listen(4323, '100.111.33.95', () => {
  console.log('Listening on http://100.111.33.95:4323 (Direct Tailscale IPv4)');
});
