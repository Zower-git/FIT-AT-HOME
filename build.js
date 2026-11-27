// Junta src/ e as fontes em dist/virada15.html: npm run build
const fs = require('fs'), path = require('path');
const S = f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const font = f => fs.readFileSync(path.join(__dirname, 'fonts', f), 'utf8').trim();
const js = ['2-data.js', '3-logic.js', '4-fig-store.js', '5-views.js', '6-app.js'].map(S).join('\n');
fs.writeFileSync(path.join(__dirname, 'app.tmp.js'), js); // para conferir a sintaxe com node --check
const html = S('1-shell.html').replace('__INTER_B64__', font('inter.b64')).replace('__ARCHIVO_B64__', font('archivo.b64'))
  + '\n<script>\n' + js.replace(/<\/script/gi, '<\/script') + '\n</script>\n';
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist', 'virada15.html'), html);
console.log('dist/virada15.html', Math.round(html.length / 1024) + ' KB');
