// .output/public を CloudFront と同じ挙動で配信する簡易サーバー (ローカル確認用)
//  - /foo, /foo/ → /foo/index.html (CloudFront Function と同じ)
//  - 存在しないパス → 404.html を 404 で返す
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.output/public');
const port = Number(process.argv[3] ?? 4173);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function rewrite(uri) {
  if (uri.endsWith('/')) return uri + 'index.html';
  if (!uri.split('/').pop().includes('.')) return uri + '/index.html';
  return uri;
}

async function tryRead(p) {
  try {
    if ((await stat(p)).isFile()) return await readFile(p);
  } catch {}
  return null;
}

createServer(async (req, res) => {
  const uri = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = normalize(join(root, rewrite(uri)));
  if (!file.startsWith(root)) {
    res.writeHead(400).end();
    return;
  }
  const body = await tryRead(file);
  if (body) {
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
    return;
  }
  const notFound = await tryRead(join(root, '404.html'));
  res.writeHead(404, { 'content-type': types['.html'] });
  res.end(notFound ?? 'Not Found');
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
