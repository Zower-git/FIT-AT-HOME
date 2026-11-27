// Servidor estático mínimo para conferir a tela: npm start (http://127.0.0.1:5178)
const http = require('http'), fs = require('fs'), path = require('path');
http.createServer((q, r) => {
  const f = path.join(__dirname, 'dist', decodeURIComponent(q.url.split('?')[0]) === '/' ? 'virada15.html' : decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(path.join(__dirname, 'dist'))) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/plain' }); r.end(f.endsWith('.html') ? '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">' + b : b); });
}).listen(5178, '127.0.0.1');
