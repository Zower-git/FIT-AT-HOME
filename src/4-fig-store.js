// ===== 4-fig-store.js — boneco animado, utilidades e armazenamento =====
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt1 = n => (Math.round(n * 10) / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmtInt = n => Math.round(n).toLocaleString('pt-BR');
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };
const DOW = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const DOW_LONG = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const longDate = k => { const d = parseKey(k); return DOW_LONG[weekday(k) - 1] + ', ' + d.getDate() + ' de ' + MONTHS[d.getMonth()]; };
let REDUCE = false;

// ---------- boneco ----------
const NS = 'http://www.w3.org/2000/svg';
const LEN = { torso: 52, sh: 47, neck: 17, head: 10, ua: 28, fa: 26, th: 38, shin: 36, foot: 11 };
const rad = d => d * Math.PI / 180;
function ik(b, t, a, c, s) {
  const dx = t[0] - b[0], dy = t[1] - b[1], th = Math.atan2(dy, dx);
  const d = Math.max(Math.abs(a - c) + 0.01, Math.min(a + c - 0.01, Math.hypot(dx, dy)));
  const al = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - c * c) / (2 * a * d))));
  const j = th + s * al;
  return [[b[0] + a * Math.cos(j), b[1] + a * Math.sin(j)], [b[0] + d * Math.cos(th), b[1] + d * Math.sin(th)]];
}
const normPose = p => ({ v: p.v, h: p.h, t: p.t, ht: p.ht || 0, a: [p.a[0], p.a[1] || p.a[0]], l: [p.l[0], p.l[1] || p.l[0]],
  f: [(p.f || [])[0] || 0, (p.f && p.f[1] !== undefined) ? p.f[1] : ((p.f || [])[0] || 0)] });
const lerp = (a, b, s) => a + (b - a) * s;
const lp = (a, b, s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)];
const mix = (A, B, s) => ({ v: A.v, h: lp(A.h, B.h, s), t: lerp(A.t, B.t, s), ht: lerp(A.ht, B.ht, s),
  a: [lp(A.a[0], B.a[0], s), lp(A.a[1], B.a[1], s)], l: [lp(A.l[0], B.l[0], s), lp(A.l[1], B.l[1], s)], f: [lerp(A.f[0], B.f[0], s), lerp(A.f[1], B.f[1], s)] });
function solve(p, bend) {
  const c = Math.cos(rad(p.t)), s = Math.sin(rad(p.t)), F = p.v === 'f';
  const hip = p.h, neck = [hip[0] + LEN.torso * c, hip[1] + LEN.torso * s], sh = [hip[0] + LEN.sh * c, hip[1] + LEN.sh * s];
  const head = [neck[0] + LEN.neck * Math.cos(rad(p.t + p.ht)), neck[1] + LEN.neck * Math.sin(rad(p.t + p.ht))];
  const shN = F ? [sh[0] + 13, sh[1]] : sh, shF = F ? [sh[0] - 13, sh[1]] : sh;
  const hpN = F ? [hip[0] + 8, hip[1]] : hip, hpF = F ? [hip[0] - 8, hip[1]] : hip;
  const bA = bend || (F ? [-1, 1] : [1, 1]), bL = F ? [-1, 1] : [-1, -1];
  const arm = (b0, t, sg) => { const r = ik(b0, t, LEN.ua, LEN.fa, sg); return [b0, r[0], r[1]]; };
  const leg = (b0, t, sg, fa, fl) => { const r = ik(b0, t, LEN.th, LEN.shin, sg); return [b0, r[0], r[1], [r[1][0] + fl * Math.cos(rad(fa)), r[1][1] + fl * Math.sin(rad(fa))]]; };
  return { hip, neck, head, shN, shF, hpN, hpF, F,
    aN: arm(shN, p.a[0], bA[0]), aF: arm(shF, p.a[1], bA[1]),
    lN: leg(hpN, p.l[0], bL[0], F ? 0 : p.f[0], F ? 7 : LEN.foot), lF: leg(hpF, p.l[1], bL[1], F ? 180 : p.f[1], F ? 7 : LEN.foot) };
}
const PROPS = {
  chairBack: '<path class="pr" d="M60 143H100M62 143V96M64 143V180M98 143V180"/>',
  chairFront168: '<path class="pr" d="M168 110V180M168 143H204M202 143V180"/>',
  chairFront146: '<path class="pr" d="M146 106V180M146 143H182M180 143V180"/>',
  chairR: '<path class="pr" d="M150 143H190M188 143V96M186 143V180M152 143V180"/>',
  wallBack: '<rect class="pf" x="0" y="10" width="60" height="170"/><path class="pr" d="M60 10V180"/>',
  wall: '<rect class="pf" x="181" y="10" width="60" height="170"/><path class="pr" d="M181 10V180"/>',
  counter: '<rect class="pf" x="172" y="106" width="70" height="74"/><path class="pr" d="M168 106H242"/>',
};
const FIGCSS = '.pr{fill:none;stroke:var(--prop);stroke-width:4;stroke-linecap:round}.pf{fill:var(--line)}.gr{stroke:var(--prop);stroke-width:3;stroke-linecap:round}' +
  '.ln{fill:none;stroke:var(--fig);stroke-width:9;stroke-linecap:round;stroke-linejoin:round}.lf{fill:none;stroke:var(--fig2);stroke-width:9;stroke-linecap:round;stroke-linejoin:round}' +
  '.tr{stroke:var(--fig);stroke-width:13;stroke-linecap:round}.hd{fill:var(--fig)}.hold{fill:var(--accent)}.holdr{fill:none;stroke:var(--accent);stroke-width:3.5}';
const exAnim = id => { const e = LIB[id] || { anim: id }; return Object.assign({}, ANIM[e.anim], e.ms ? { ms: e.ms } : {}); };

function makeFig(exId, opts) {
  opts = opts || {};
  const an = exAnim(exId), frames = an.fr.map(normPose);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 240 200'); svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Animação: ' + (LIB[exId] ? LIB[exId].n : exId));
  svg.innerHTML = '<style>' + FIGCSS + '</style>' + (an.props || []).map(k => PROPS[k]).join('') + '<path class="gr" d="M8 181H232"/>' +
    '<path class="lf" data-k="lF"/><path class="lf" data-k="aF"/><path class="tr" data-k="tr"/><path class="tr" data-k="sl" style="stroke-width:9"/><path class="tr" data-k="hl" style="stroke-width:9"/>' +
    '<circle class="hd" data-k="hd" r="' + LEN.head + '"/><path class="ln" data-k="lN"/><path class="ln" data-k="aN"/><g data-k="hold"></g>';
  const el = {}; $$('[data-k]', svg).forEach(n => el[n.dataset.k] = n);
  const pts = a => 'M' + a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  function draw(p) {
    const j = solve(p, an.b);
    el.lF.setAttribute('d', pts(j.lF)); el.aF.setAttribute('d', pts(j.aF));
    el.lN.setAttribute('d', pts(j.lN)); el.aN.setAttribute('d', pts(j.aN));
    el.tr.setAttribute('d', pts([j.hip, j.neck]));
    el.sl.setAttribute('d', j.F ? pts([j.shF, j.shN]) : ''); el.hl.setAttribute('d', j.F ? pts([j.hpF, j.hpN]) : '');
    el.hd.setAttribute('cx', j.head[0].toFixed(1)); el.hd.setAttribute('cy', j.head[1].toFixed(1));
    if (an.hold) {
      const hnd = j.aN[2], x = hnd[0], y = hnd[1];
      el.hold.innerHTML = an.hold === 'bag'
        ? `<rect class="hold" x="${(x - 9).toFixed(1)}" y="${(y + 2).toFixed(1)}" width="18" height="22" rx="5"/>`
        : `<circle class="holdr" cx="${x.toFixed(1)}" cy="${(y + 4).toFixed(1)}" r="5"/><circle class="hold" cx="${x.toFixed(1)}" cy="${(y + 15).toFixed(1)}" r="9"/>`;
    }
  }
  const n = frames.length, seg = an.ms / n;
  const at = ms => { ms = Math.max(0, ms); const i = Math.floor(ms / seg) % n, u = (ms % seg) / seg; return mix(frames[i], frames[(i + 1) % n], 0.5 - 0.5 * Math.cos(Math.PI * u)); }; // o 1º quadro do rAF pode vir antes de t0 (ms negativo -> frame inexistente)
  draw(opts.frame != null ? frames[opts.frame % n] : frames[0]);
  return { svg, frames: n, tick: ms => draw(at(ms)), frame: i => draw(frames[i % n]) };
}
// Loop único para todas as figuras visíveis.
const LIVE = new Set();
let loopOn = false;
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.target._fig) e.target._fig.vis = e.isIntersecting; })) : null;
function loop(now) {
  for (const f of LIVE) { if (!f.svg.isConnected) { LIVE.delete(f); io && io.unobserve(f.svg); continue; } if (f.vis !== false) f.tick(now - f.t0); }
  if (LIVE.size) requestAnimationFrame(loop); else loopOn = false;
}
function animate(f) {
  if (REDUCE) return f;
  f.t0 = performance.now(); f.vis = true; f.svg._fig = f; LIVE.add(f); io && io.observe(f.svg);
  if (!loopOn) { loopOn = true; requestAnimationFrame(loop); }
  return f;
}
// Coloca a figura no contêiner; com "reduzir movimento", mostra os quadros lado a lado.
function mountFig(box, exId) {
  box.textContent = '';
  if (!LIB[exId]) return;
  if (REDUCE) {
    const nf = Math.min(ANIM[LIB[exId].anim].fr.length, 3);
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:grid;grid-template-columns:repeat(' + nf + ',1fr);height:100%;align-items:center';
    for (let i = 0; i < nf; i++) wrap.appendChild(makeFig(exId, { frame: i }).svg);
    box.appendChild(wrap); return;
  }
  box.appendChild(animate(makeFig(exId)).svg);
}
function framesStrip(exId) {
  const d = document.createElement('div'); d.className = 'frames';
  const n = ANIM[LIB[exId].anim].fr.length;
  for (let i = 0; i < n; i++) d.appendChild(makeFig(exId, { frame: i }).svg);
  return d;
}

// ---------- armazenamento ----------
// Com o Claude: documento único "app/state" (só o dono lê e escreve). Fora dele: localStorage.
const LS_KEY = 'virada15.v1';
const Store = { mode: 'init', st: null, ref: null, writing: false, dirty: false, t: 0, lastJSON: '', onChange: null };
function setSync(t) { const n = $('#sync'); if (n) n.textContent = t; }
function loadLocal() {
  Store.mode = 'local';
  let s = null; try { const raw = localStorage.getItem(LS_KEY); s = raw ? JSON.parse(raw) : null; } catch (e) { s = null; }
  Store.st = s ? normalize(s) : null;
  setSync('Salvo neste aparelho');
  Store.onChange && Store.onChange('load');
}
function saveLocal() { try { localStorage.setItem(LS_KEY, JSON.stringify(Store.st)); } catch (e) { setSync('Não deu para salvar neste navegador'); } }
async function storeInit() {
  let db = null;
  try { if (window.claude && window.claude.use) db = await window.claude.use('db'); } catch (e) { db = null; }
  if (!db) return loadLocal();
  Store.mode = 'db';
  setSync('Carregando seus dados…');
  let first = true;
  const timer = setTimeout(() => { if (first) setSync('Seus dados ainda não chegaram. Verifique a conexão.'); }, 10000);
  // Cada pessoa grava no próprio espaço privado (data/users/<id>/state). Sem identidade, cai no documento antigo.
  try {
    let uid = null;
    try { const u = await window.claude.use('user'); uid = u && (await u.id()); } catch (e) { uid = null; }
    if (!uid) Store.ref = db.doc('app/state');
    else {
      Store.ref = db.collection('data/users/' + uid).doc('state');
      // Migração única: só copia o documento antigo (legível apenas pelo dono) se o novo ainda não existe NO SERVIDOR.
      try {
        const mine = await Store.ref.get();
        if (!mine.exists && !(mine.metadata && mine.metadata.fromCache)) {
          const old = await db.doc('app/state').get();
          if (old.exists && !(old.metadata && old.metadata.fromCache)) await Store.ref.set(old.data());
        }
      } catch (e) { /* sem acesso ao antigo (outra pessoa): começa do zero */ }
    }
  } catch (e) { clearTimeout(timer); return loadLocal(); }
  Store.ref.onSnapshot(snap => {
    if (snap.metadata.fromCache && !snap.exists) return;
    if (!snap.metadata.fromCache) { clearTimeout(timer); }
    const data = snap.exists ? snap.data() : null;
    const json = data ? JSON.stringify(data) : '';
    if (!first && !snap.metadata.fromCache) setSync('Sincronizado');
    if (!first && (snap.metadata.hasPendingWrites || json === Store.lastJSON)) return;
    first = false; Store.lastJSON = json;
    Store.st = data ? normalize(JSON.parse(json)) : null;
    setSync(snap.metadata.fromCache ? 'Mostrando a última cópia salva' : 'Sincronizado');
    Store.onChange && Store.onChange('remote');
  }, err => {
    clearTimeout(timer);
    setSync('Sem acesso aos dados na nuvem. Salvando só neste aparelho.');
    if (!Store.st) loadLocal(); else { Store.mode = 'local'; saveLocal(); }
  });
}
function save() {
  if (!Store.st) return;
  if (Store.mode !== 'db') { saveLocal(); return; }
  Store.pending = true; clearTimeout(Store.t); Store.t = setTimeout(flush, 500);
}
async function flush(retry) {
  if (Store.writing) { Store.dirty = true; return; }
  Store.pending = false; clearTimeout(Store.t);
  Store.writing = true;
  const json = JSON.stringify(Store.st);
  Store.lastJSON = json;
  try { await Store.ref.set(JSON.parse(json)); setSync('Salvo'); }
  catch (e) {
    const code = e && e.code;
    if (code === 'unavailable' && !retry) { Store.writing = false; setTimeout(() => flush(true), 800 + Math.random() * 1200); return; }
    if (code === 'invalid_argument' || code === 'not_granted' || code === 'revoked') { Store.mode = 'local'; saveLocal(); setSync('Salvo só neste aparelho'); }
    else if (code === 'quota_exceeded') setSync('Espaço de dados cheio. Copie um backup em Configuração.');
    else setSync('Não foi possível salvar agora');
  }
  Store.writing = false;
  if (Store.dirty) { Store.dirty = false; flush(); }
}
function toast(t) { const n = $('#toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove('on'), 3200); }
// Grava na hora se o celular bloquear ou a aba sair, para não perder o treino recém-salvo.
function flushNow() { if (Store.mode === 'db' && Store.pending) flush(); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushNow(); });
window.addEventListener('pagehide', flushNow);
