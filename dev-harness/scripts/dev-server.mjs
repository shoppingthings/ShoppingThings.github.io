/** 의존성 없는 정적 미리보기 서버. 프로젝트 루트를 그대로 GitHub Pages처럼 제공한다. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { PROJECT_ROOT } from './lib.mjs';

const portArg = process.argv.find((arg) => arg.startsWith('--port='));
const PORT = Number(portArg?.split('=')[1] || process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://localhost:${PORT}`).pathname);
  } catch {
    response.writeHead(400).end('Bad Request');
    return;
  }

  const target = path.resolve(PROJECT_ROOT, `.${pathname}`);
  if (!target.startsWith(PROJECT_ROOT + path.sep) && target !== PROJECT_ROOT) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  let filePath = target;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!path.extname(filePath)) filePath += '.html';

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 Not Found');
    return;
  }

  const relative = path.relative(PROJECT_ROOT, filePath).split(path.sep).join('/');
  const headers = {
    'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': relative.startsWith('datas/') || relative.endsWith('.html') ? 'no-cache' : 'public, max-age=3600',
  };
  response.writeHead(200, headers);
  if (request.method === 'HEAD') response.end();
  else fs.createReadStream(filePath).pipe(response);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`포트 ${PORT}이 이미 사용 중입니다. --port=4174 처럼 바꿔보세요.`);
    process.exit(1);
  }
  console.error(error);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`ShoppingThings 미리보기: http://localhost:${PORT}/`);
  console.log(`루트: ${PROJECT_ROOT}`);
  console.log('종료: Ctrl+C');
});
