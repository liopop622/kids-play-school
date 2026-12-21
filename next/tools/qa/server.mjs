// 아주 작은 정적 서버. 저장소 루트를 /kids-play-school/ 아래에 내놓아 GitHub Pages 주소 모양(상대 경로)을 흉내 내요.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const PREFIX = '/kids-play-school/';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8',
};

export function startServer({ port = 0, root = REPO } = {}) {
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!u.startsWith(PREFIX)) { res.writeHead(302, { Location: PREFIX + 'next/' }); return res.end(); }
    let f = path.join(root, u.slice(PREFIX.length));
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    fs.stat(f, (err, st) => {
      if (!err && st.isDirectory()) {
        if (!u.endsWith('/')) { res.writeHead(301, { Location: u + '/' }); return res.end(); }
        f = path.join(f, 'index.html');
      }
      fs.readFile(f, (e, data) => {
        if (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
        res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
      });
    });
  });
  return new Promise((resolve) => srv.listen(port, '127.0.0.1', () => {
    const { port: p } = srv.address();
    resolve({ url: `http://127.0.0.1:${p}${PREFIX}next/`, close: () => new Promise((r) => srv.close(r)) });
  }));
}

// 직접 실행: node next/tools/qa/server.mjs [port]
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  startServer({ port: Number(process.argv[2]) || 8080 }).then((s) => console.log('열림:', s.url));
}
