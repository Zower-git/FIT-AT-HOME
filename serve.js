// Servidor estático mínimo para conferir a tela: npm start (http://127.0.0.1:5178)
// "/" abre a versão instalável (index.html); /virada15.html abre o Artefato.
const http = require('http'), fs = require('fs'), path = require('path');
const dist = path.join(__dirname, 'dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const f = path.join(dist, u === '/' ? 'index.html' : u);
  if (!f.startsWith(dist)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => {
    if (e) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    // O Artefato não traz doctype (o claude.ai põe o dele); aqui ele vem na frente.
    r.end(f.endsWith('virada15.html') ? '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover">' + b : b);
  });
}).listen(5178, '127.0.0.1');
