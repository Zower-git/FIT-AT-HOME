// Junta src/ e as fontes em dist/: npm run build
//   dist/virada15.html  o Artefato do claude.ai
//   dist/index.html     o mesmo app instalável no celular (PWA), com os arquivos de pwa/
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const S = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const font = f => fs.readFileSync(path.join(__dirname, 'fonts', f), 'utf8').trim();
const dist = path.join(__dirname, 'dist'), pwa = path.join(__dirname, 'pwa');
const src = ['2-data.js', '3-logic.js', '4-fig-store.js', '5-views.js', '6-app.js'].map(S).join('\n');
// Versão = package.json + código do conteúdo: muda sozinho a cada mudança e mostra se o celular já atualizou.
const js = src.replace('__APP_VERSION__', require('./package.json').version + ' beta (' + crypto.createHash('sha1').update(src).digest('hex').slice(0, 7) + ')');
fs.writeFileSync(path.join(__dirname, 'app.tmp.js'), js); // para conferir a sintaxe com node --check
const html = S('1-shell.html').replace('__INTER_B64__', font('inter.b64')).replace('__ARCHIVO_B64__', font('archivo.b64'))
  + '\n<script>\n' + js.replace(/<\/script/gi, '<\/script') + '\n</script>\n';
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, 'virada15.html'), html);

// PWA: o <head> fica aberto para o <title> e o <style> do shell caírem dentro dele. Caminhos relativos (o Pages serve em /FIT-AT-HOME/).
const head = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
  + '<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png">'
  + '<meta name="theme-color" content="#FAF4F0" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#121011" media="(prefers-color-scheme: dark)">'
  + '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">'
  + '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Virada 15">'
  + '<script>window.PWA = 1</script>\n'; // liga a abertura animada só nesta versão
// Atualiza sozinho: ao abrir ou voltar para o app, procura versão nova; quando ela assume, recarrega (no meio do treino, espera acabar).
const index = head + html + `<script>if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
  // Checa ao abrir, ao voltar para o app (visível, foco, bfcache do iPhone), ao voltar a internet e a cada 30 min com o app aberto.
  const chk = () => reg.update().catch(() => {});
  chk(); setInterval(chk, 18e5);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') chk(); });
  addEventListener('focus', chk); addEventListener('online', chk); addEventListener('pageshow', e => { if (e.persisted) chk(); });
  let had = !!navigator.serviceWorker.controller;
  const reload = () => PL.on ? setTimeout(reload, 5000) : location.reload();
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) reload(); had = true; });
}));</script>\n`;
fs.writeFileSync(path.join(dist, 'index.html'), index);
const version = crypto.createHash('sha1').update(index).digest('hex').slice(0, 8);
for (const f of fs.readdirSync(pwa)) {
  const out = path.join(dist, f);
  if (f === 'sw.js') fs.writeFileSync(out, fs.readFileSync(path.join(pwa, f), 'utf8').replaceAll('__VERSION__', version));
  else fs.copyFileSync(path.join(pwa, f), out);
}
console.log('dist/virada15.html', Math.round(html.length / 1024) + ' KB · dist/index.html (PWA ' + version + ')');
