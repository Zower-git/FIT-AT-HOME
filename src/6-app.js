// ===== 6-app.js — player de treino, rotas, eventos, início =====
const PL = { on: false, items: [], i: 0, left: 0, paused: false, last: 0, sess: null, kind: '', figEx: '', wake: null, ac: null, half: false, beeped: -1, elapsed: 0, timer: 0, ratings: {}, r: '', mood: 0, deferRender: false };
const KIND = { prep: 'Prepare-se', warm: 'Aquecimento', work: 'Exercício', rest: 'Descanso', break: 'Pausa entre rodadas', cool: 'Volta à calma' };
const isSide = ex => LIB[ex] && LIB[ex].cues.some(c => /Troque de (braço|perna|lado)/.test(c));

// ---------- vida: números que sobem, fagulhas ----------
// Conta de 0 até o número do texto e termina exatamente no texto original (ex.: "82,4 kg", "8.000").
function countUp(el) {
  const txt = el.textContent, m = txt.match(/\d[\d.]*(,\d+)?/);
  if (REDUCE || !m) return;
  const dec = m[1] ? m[1].length - 1 : 0, to = Number(m[0].replace(/\./g, '').replace(',', '.'));
  if (!(to > 0)) return;
  const pre = txt.slice(0, m.index), post = txt.slice(m.index + m[0].length), t0 = performance.now(), D = 900;
  const step = now => {
    const p = Math.min(1, (now - t0) / D), e = 1 - (1 - p) ** 3;
    el.textContent = p < 1 ? pre + (to * e).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post : txt;
    if (p < 1 && el.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// Fagulhas de brasa: só em conquistas; sobem e apagam. Desligadas com "reduzir movimento".
const FX = { cv: null, ps: [], raf: 0, t: 0 };
function sparks(x, y, n, rise) {
  if (REDUCE) return;
  if (!FX.cv) { FX.cv = document.createElement('canvas'); FX.cv.className = 'fx'; FX.cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(FX.cv); }
  const cs = getComputedStyle(document.documentElement), cols = [cs.getPropertyValue('--accent').trim(), cs.getPropertyValue('--strong').trim()];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 4.5;
    FX.ps.push(rise
      ? { x: Math.random() * innerWidth, y: innerHeight + 10, vx: (Math.random() - .5) * 1.2, vy: -(3 + Math.random() * 5), life: 1, fade: .006 + Math.random() * .006, r: 1.5 + Math.random() * 2.5, c: cols[i % 2] }
      : { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, fade: .014 + Math.random() * .012, r: 1.5 + Math.random() * 2.5, c: cols[i % 2] });
  }
  if (!FX.raf) { FX.t = performance.now(); FX.raf = requestAnimationFrame(fxStep); }
}
function fxStep(now) {
  const cv = FX.cv, dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight, k = Math.min(3, (now - FX.t) / 16.7);
  FX.t = now;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  FX.ps = FX.ps.filter(p => (p.life -= p.fade * k) > 0);
  for (const p of FX.ps) {
    p.vx *= 1 - .03 * k; p.vy = p.vy * (1 - .03 * k) - .05 * k; // brasa sobe
    p.x += p.vx * k + Math.sin(now / 180 + p.r * 9) * .4; p.y += p.vy * k;
    g.globalAlpha = Math.min(1, p.life * 1.4); g.fillStyle = p.c;
    g.beginPath(); g.arc(p.x, p.y, p.r * (.4 + p.life * .6), 0, 7); g.fill();
  }
  FX.raf = FX.ps.length ? requestAnimationFrame(fxStep) : 0;
}
const burstAt = (el, n) => { if (!el) return; const r = el.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, n); };
// Marcador das abas: desliza até a aba atual.
function placeInd() {
  const ind = $('.tab-ind'), a = $('.tabs a[aria-current="page"]');
  if (!ind) return;
  ind.hidden = !a; if (!a) return;
  ind.style.width = a.offsetWidth + 'px'; ind.style.height = a.offsetHeight + 'px';
  ind.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
  if (!placeInd.ok) { placeInd.ok = true; requestAnimationFrame(() => requestAnimationFrame(() => $('.tabs').classList.add('ready'))); }
}

function say(t) {
  if (!Store.st || !Store.st.prefs.voice || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t), vs = speechSynthesis.getVoices();
    u.lang = 'pt-BR'; u.rate = 1.05;
    const v = vs.find(v => /^pt[-_]BR/i.test(v.lang)) || vs.find(v => /^pt/i.test(v.lang)); if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) { /* sem voz neste aparelho */ }
}
function beep(f, d) {
  if (!Store.st.prefs.beep || !PL.ac) return;
  try { const t = PL.ac.currentTime, o = PL.ac.createOscillator(), g = PL.ac.createGain();
    o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(PL.ac.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) { /* sem áudio */ }
}
async function wakeOn() { try { if ('wakeLock' in navigator) PL.wake = await navigator.wakeLock.request('screen'); } catch (e) { PL.wake = null; } }
function wakeOff() { try { PL.wake && PL.wake.release(); } catch (e) { } PL.wake = null; }

function startPlayer(kind, opts) {
  opts = opts || {};
  const st = Store.st, today = todayKey();
  if (kind === 'pausa') PL.sess = { w: 'P', items: [{ k: 'prep', sec: 5 }].concat(PAUSA.map(([ex, sec]) => ({ k: 'warm', ex, sec }))), short: true };
  else { applyGap(st, today); PL.sess = buildSession(st, { short: opts.short, today }); PL.sess.items.unshift({ k: 'prep', sec: 8 }); }
  Object.assign(PL, { on: true, kind, items: PL.sess.items, i: 0, paused: false, elapsed: 0, ratings: {}, r: '', mood: 0, figEx: '' });
  try { PL.ac = PL.ac || new (window.AudioContext || window.webkitAudioContext)(); PL.ac.resume(); } catch (e) { PL.ac = null; }
  wakeOn();
  $('#player').hidden = false; document.body.style.overflow = 'hidden';
  enterItem();
  clearInterval(PL.timer); PL.last = performance.now(); PL.timer = setInterval(tick, 200);
}
const nextEx = from => { for (let j = from; j < PL.items.length; j++) if (PL.items[j].ex) return PL.items[j]; return null; };
function enterItem() {
  const it = PL.items[PL.i]; PL.left = it.sec; PL.half = false; PL.beeped = -1;
  const show = it.ex ? it : nextEx(PL.i + 1);
  const rounds = Math.max(...PL.items.map(x => x.round || 0));
  const kindTxt = it.k === 'work' ? `Rodada ${it.round} de ${rounds}` : KIND[it.k];
  const e = show ? LIB[show.ex] : null;
  const tgt = !it.ex ? '' : it.k !== 'work' ? 'Solto, sem pressa.' : e.alvo === 'reps' ? 'Alvo: 8 a 12 repetições bem feitas. Pare com 2 ou 3 sobrando.' : e.alvo === 'hold' ? 'Sustente com respiração calma.' : 'Ritmo forte, mas dá para falar frases curtas.';
  const seg = PL.items.map((x, j) => `<i class="${j < PL.i ? 'd' : j === PL.i ? 'c' : ''}"></i>`).join('');
  const nx = nextEx(PL.i + 1);
  $('#player').innerHTML = `
    <div class="pl-top"><button class="btn ghost" data-act="pl-end">Encerrar</button><div class="pl-prog" aria-hidden="true">${seg}</div><span class="num small muted" id="pl-total"></span></div>
    <div class="pl-main">
      <div class="pl-fig" id="pl-fig"></div>
      <div class="pl-info">
        <span class="pl-kind${it.ex ? '' : ' rest'}">${kindTxt}</span>
        <span class="pl-name">${it.ex ? esc(e.n) : show ? 'A seguir: ' + esc(e.n) : 'Quase lá'}</span>
        <span class="pl-time" id="pl-time">${mmss(it.sec)}</span>
        <div class="pl-bar" aria-hidden="true"><i id="pl-bar" style="width:100%"></i></div>
        ${it.k === 'rest' || it.k === 'break' ? '<span class="pl-breath"><i></i>Puxe o ar enquanto a bolinha cresce. Solte quando ela encolher.</span>' : ''}
        ${tgt ? `<span class="pl-target">${tgt}</span>` : ''}
        ${e ? `<ul class="pl-cues">${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
        ${e && e.seg ? `<span class="small"><b>Segurança:</b> ${esc(e.seg)}</span>` : ''}
        ${it.ex && nx ? `<span class="pl-next">Depois: ${esc(LIB[nx.ex].n)}</span>` : ''}
      </div>
    </div>
    <div class="pl-ctrl">
      <button class="btn" data-act="pl-prev" aria-label="Voltar">‹</button>
      <button class="btn primary" data-act="pl-pause" id="pl-pause">${PL.paused ? 'Continuar' : 'Pausar'}</button>
      <button class="btn" data-act="pl-next" aria-label="Pular">›</button>
    </div>`;
  if (show && show.ex !== PL.figEx) PL.figEx = show.ex;
  if (show) mountFig($('#pl-fig'), show.ex);
  updTime();
  if (it.k === 'prep') say(PL.kind === 'pausa' ? 'Pausa ativa. Dois minutos.' : 'Prepare-se. Primeiro: ' + (show ? e.n : ''));
  else if (it.k === 'work') say((it.round > 1 && PL.items[PL.i - 1] && PL.items[PL.i - 1].k === 'break' ? 'Rodada ' + it.round + '. ' : '') + e.n + '.');
  else if (it.k === 'rest') say('Descanse. A seguir: ' + (show ? e.n : ''));
  else if (it.k === 'break') say('Fim da rodada. Respire e beba água.');
  else say(e.n + '. ' + it.sec + ' segundos.');
  if (it.ex) beep(988, 0.18);
}
function updTime() {
  const t = $('#pl-time'); if (t) t.textContent = mmss(PL.left);
  const b = $('#pl-bar'), it = PL.items[PL.i]; if (b && it) b.style.width = Math.max(0, PL.left / it.sec * 100) + '%';
  const rem = PL.left + PL.items.slice(PL.i + 1).reduce((a, b) => a + b.sec, 0), tt = $('#pl-total');
  if (tt) tt.textContent = mmss(rem) + ' restantes';
}
function tick() {
  const now = performance.now(), dt = (now - PL.last) / 1000; PL.last = now;
  if (PL.paused || !PL.on) return;
  PL.left -= dt; PL.elapsed += dt;
  const it = PL.items[PL.i], whole = Math.ceil(PL.left);
  if (whole <= 3 && whole >= 1 && PL.beeped !== whole) {
    PL.beeped = whole; beep(660, 0.12);
    const t = $('#pl-time'); if (t && !REDUCE) { t.classList.remove('tk'); void t.offsetWidth; t.classList.add('tk'); }
  }
  if (it.ex && isSide(it.ex) && !PL.half && PL.left <= it.sec / 2) { PL.half = true; say('Troque de lado.'); }
  if (PL.left <= 0) { go(1); return; }
  updTime();
}
function go(d) {
  PL.i += d;
  if (PL.i < 0) PL.i = 0;
  if (PL.i >= PL.items.length) return finish();
  enterItem();
}
function finish() {
  clearInterval(PL.timer); wakeOff();
  if (PL.kind === 'pausa') {
    const st = Store.st, k = todayKey(), d = st.days[k] = st.days[k] || {};
    d.breaks = (d.breaks || 0) + 1; evalBadges(st, k); save();
    say('Pausa feita. Bom trabalho.'); closePlayer(); toast('Pausa ativa registrada: +2 min na semana');
    sparks(innerWidth / 2, innerHeight - 140, 24);
    return;
  }
  say('Treino concluído. Muito bem!');
  endScreen();
  const big = $('#player [data-count]'); big && countUp(big);
  sparks(innerWidth / 2, innerHeight * .3, 50); sparks(0, 0, 40, true);
}
function endScreen() {
  const pats = [...new Set(PL.items.filter(i => i.k === 'work').map(i => i.pat))];
  const pick = (name, val, cur, lbl, sub) => `<button aria-pressed="${cur === val}" data-act="${name}:${val}">${lbl}${sub ? `<small>${sub}</small>` : ''}</button>`;
  $('#player').innerHTML = `<div class="pl-end">
    <div class="stack"><p class="eyebrow">Treino concluído</p><h1>${PL.sess.short ? 'Versão curta feita.' : 'Mais um tijolo na virada.'}</h1>
    <p class="pl-big"><b data-count>${Math.max(1, Math.floor(PL.elapsed / 60))}</b><span>min de movimento (${mmss(PL.elapsed)})</span></p>
    <p class="muted">Conte como foi para o app ajustar o próximo.</p></div>
    <div class="stack"><h2>No geral, foi…</h2><div class="rate">${pick('pl-r', 'leve', PL.r, 'Leve demais', 'dava para mais')}${pick('pl-r', 'ok', PL.r, 'Na medida', 'cansei, mas bem')}${pick('pl-r', 'pesado', PL.r, 'Pesado', 'sofri na forma')}</div></div>
    ${PL.r ? `<div class="stack" style="gap:0"><h3 style="padding-bottom:6px">Ajuste fino por exercício (opcional)</h3>
      ${pats.map(p => { const cur = PL.ratings[p] || PL.r; return `<div class="row"><span>${esc(LIB[PL.items.find(i => i.pat === p).ex].n)}</span><div class="seg">${['leve', 'ok', 'pesado'].map(v => `<button aria-pressed="${cur === v}" data-act="pl-x:${p}:${v}">${v === 'leve' ? 'Leve' : v === 'ok' ? 'Ok' : 'Pesado'}</button>`).join('')}</div></div>`; }).join('')}</div>` : ''}
    <div class="stack"><h2>Como você se sente agora?</h2><div class="wrap">${[1, 2, 3, 4, 5].map(m => `<button class="chip" aria-pressed="${PL.mood === m}" data-act="pl-m:${m}">${moodName[m]}</button>`).join('')}</div></div>
    <button class="btn primary big" data-act="pl-save" ${PL.r ? '' : 'disabled'}>Salvar treino</button>
  </div>`;
}
function saveSession(asShort) {
  const st = Store.st, today = todayKey();
  const pats = [...new Set(PL.items.filter(i => i.k === 'work').map(i => i.pat))];
  const ex = {}; if (PL.r) pats.forEach(p => ex[p] = PL.ratings[p] || PL.r);
  const res = completeSession(st, { w: PL.sess.w, min: Math.max(1, Math.round(PL.elapsed / 60)), r: PL.r || 'ok', ex: asShort ? {} : ex, mood: PL.mood, short: PL.sess.short || asShort, ret: PL.sess.ret }, today);
  save(); flushNow();
  const lines = [];
  if (res.phaseUp) lines.push(`<p><b>Nova fase: ${PHASES[res.phaseUp - 1].n}.</b> ${esc(PHASES[res.phaseUp - 1].d)}</p>`);
  res.changes.forEach(c => lines.push(`<p>${c.dir > 0 ? 'Subiu de nível' : 'Desceu um degrau'}: <b>${esc(LIB[c.ex].n)}</b>${c.dir > 0 ? '' : '. Sem problema: a forma vem antes.'}</p>`));
  res.badges.forEach(b => { const n = (BADGES.find(x => x[0] === b) || [, b])[1]; lines.push(`<p>Conquista: <b>${esc(n)}</b></p>`); });
  $('#player').innerHTML = `<div class="pl-end"><div class="stack"><p class="eyebrow">Salvo</p><h1>Treino registrado</h1>
    ${lines.length ? lines.join('') : `<p class="muted">O próximo será ${WORKOUTS[nextWorkout(st)].n}: ${WORKOUTS[nextWorkout(st)].sub.toLowerCase()}.</p>`}</div>
    <button class="btn primary big" data-act="pl-close">Voltar para Hoje</button></div>`;
  if (res.phaseUp || res.badges.length) { sparks(innerWidth / 2, innerHeight * .25, 60); sparks(0, 0, 30, true); }
}
function endConfirm() {
  PL.paused = true;
  const can = PL.kind !== 'pausa' && PL.elapsed >= 300;
  $('#player').insertAdjacentHTML('beforeend', `<div class="note" id="pl-confirm" style="max-width:520px;margin:12px auto 0"><div class="stack" style="gap:10px">
    <p>Encerrar agora?${can ? ' Você já fez ' + mmss(PL.elapsed) + '; dá para salvar como treino curto.' : ''}</p>
    <div class="wrap">${can ? '<button class="btn primary" data-act="pl-short">Salvar como curto</button>' : ''}<button class="btn" data-act="pl-discard">Descartar</button><button class="btn" data-act="pl-resume">Continuar treino</button></div></div></div>`);
  const pb = $('#pl-pause'); if (pb) pb.textContent = 'Continuar';
}
function closePlayer() {
  clearInterval(PL.timer); wakeOff(); try { speechSynthesis.cancel(); } catch (e) { }
  PL.on = false; $('#player').hidden = true; $('#player').innerHTML = ''; document.body.style.overflow = '';
  UI.enter = true; render();
}

// ---------- tema, rotas, tela ----------
const HOST_THEME = document.documentElement.getAttribute('data-theme');
function applyPrefs() {
  const r = document.documentElement, pr = Store.st ? Store.st.prefs : { palette: 'brasa', theme: 'auto', motion: 'auto' };
  if (pr.palette === 'volt') r.removeAttribute('data-palette'); else r.setAttribute('data-palette', pr.palette);
  if (pr.theme === 'auto') { if (r.dataset.appTheme) { delete r.dataset.appTheme; HOST_THEME ? r.setAttribute('data-theme', HOST_THEME) : r.removeAttribute('data-theme'); } }
  else { r.setAttribute('data-theme', pr.theme); r.dataset.appTheme = '1'; }
  REDUCE = pr.motion === 'reduce' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  r.classList.toggle('calm', pr.motion === 'reduce');
}
const TABS = ['hoje', 'agenda', 'jornada', 'comida', 'saber'];
const VIEWS = { hoje: viewHoje, agenda: viewAgenda, jornada: viewJornada, comida: viewComida, saber: viewSaber };
let renderedDay = '';
function route() {
  if (UI.ov) { UI.ov = false; hideSheet(); }
  let h = (location.hash || '#hoje').slice(1);
  if (h === 'ajustes') { h = 'hoje'; try { history.replaceState(null, '', '#hoje'); } catch (e) {} UI.wantCfg = true; }
  if (h === 'poses') { UI.saber = 'ex'; UI.frames = true; h = 'saber'; }
  UI.tab = TABS.includes(h) ? h : 'hoje';
  UI.enter = true; render(); window.scrollTo(0, 0);
  if (UI.wantCfg && Store.st) { UI.wantCfg = false; openCfg(); }
}
let shownData = false;
function render() {
  if (PL.on) { PL.deferRender = true; return; }
  const st = Store.st; renderedDay = todayKey();
  const enter = UI.enter || (!!st && !shownData); UI.enter = false; shownData = !!st;
  let tab = UI.tab;
  if (!st) tab = 'hoje';
  TABS.forEach(t => { $('#v-' + t).hidden = t !== tab; });
  $$('.tabs a, .top .home').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const v = $('#v-' + tab);
  if (!st) {
    v.innerHTML = Store.mode === 'init'
      ? `<div class="hero"><div class="stack"><p class="eyebrow">Virada 15</p><h1>Carregando seu plano…</h1><p class="muted">Treinos de 15 minutos, comida sem dieta maluca e acompanhamento diário.</p></div><div class="hero-fig" data-fig="sentar_levantar"></div></div>`
      : viewSetup();
  } else v.innerHTML = VIEWS[tab](st) + trailEnd(tab);
  $$('[data-fig]', v).forEach(b => mountFig(b, b.dataset.fig));
  $$('[data-frames]', v).forEach(b => b.appendChild(framesStrip(b.dataset.frames)));
  v.classList.toggle('enter', enter && !REDUCE);
  if (enter) { [...v.children].forEach((c, i) => c.style.setProperty('--i', i)); $$('[data-count]', v).forEach(countUp); }
  placeInd();
  if (UI.cfg) { if (!st) closeSheet(); else { const sh = $('#sheet'), y = sh.scrollTop; sh.innerHTML = sheetCfg(st); sh.scrollTop = y; } } // janela aberta acompanha a mudança
}
// Voltar do celular (botão ou deslize) fecha a janela aberta em vez de sair da tela: abrir empurra uma entrada no histórico, fechar a desfaz.
function openSheet(html) {
  const first = !UI.ov, y = $('#sheet').scrollTop;
  UI.cfg = false; $('#sheet-wrap').classList.remove('mid'); $('#sheet').innerHTML = html; $('#sheet-wrap').hidden = false;
  if (first) { UI.ov = true; try { history.pushState({ ov: 1 }, ''); } catch (e) {} const f = $('#sheet button'); f && f.focus(); }
  else $('#sheet').scrollTop = y; // redesenho (marcar treino etc.) não joga o foco nem a rolagem de volta ao topo
}
function openCfg() { if (!Store.st) return; openSheet(sheetCfg(Store.st)); UI.cfg = true; $('#sheet-wrap').classList.add('mid'); }
function hideSheet() { UI.cfg = false; $('#sheet-wrap').hidden = true; $('#sheet').innerHTML = ''; }
function closeSheet() { const had = UI.ov; UI.ov = false; hideSheet(); if (had) try { history.back(); } catch (e) {} }
window.addEventListener('popstate', () => { if (UI.ov) { UI.ov = false; hideSheet(); } });
const dayObj = k => (Store.st.days[k] = Store.st.days[k] || {});
function commit(opts) { save(); if (!opts || opts.render !== false) render(); }

// ---------- ações ----------
function act(a, x, y, el) {
  const st = Store.st, today = todayKey();
  switch (a) {
    case 'start': return startPlayer('treino', {});
    case 'short': return startPlayer('treino', { short: true });
    case 'pausa': return startPlayer('pausa');
    case 'sug':
      if (x === 'freqUp') { st.profile.freq = Math.min(5, st.profile.freq + 1); st.profile.days = DAY_PRESETS[st.profile.freq]; st.sugg.freqUp = addDays(today, 14); toast('Agora são ' + st.profile.freq + ' dias. Escolha os dias na engrenagem, em Ajustes.'); }
      if (x === 'kb') { st.prefs.kb = true; st.sugg.kb = today; toast('Kettlebell liberado nos treinos.'); }
      if (x === 'weigh') { location.hash = '#jornada'; setTimeout(() => { const i = $('#w-kg'); i && i.focus(); }, 80); return save(); }
      return commit();
    case 'day': UI.sheetDay = x; return openSheet(sheetDay(st, x));
    case 'brk': { const d = dayObj(today); d.breaks = Math.max(0, (d.breaks || 0) + Number(x)); evalBadges(st, today); return commit(); }
    case 'prog-per': UI.prog = { per: x, off: 0, sel: -1 }; return render();
    case 'prog-off': UI.prog.off = Math.min(0, UI.prog.off + Number(x)); UI.prog.sel = -1; return render();
    case 'prog-sel': UI.prog.sel = UI.prog.sel === Number(x) ? -1 : Number(x); return render();
    case 'cal': { const [yy, mm] = UI.cal.split('-').map(Number), d = new Date(yy, mm - 1 + Number(x), 1, 12); UI.cal = keyOf(d).slice(0, 7); return render(); }
    case 'mark': {
      const last = lastSession(st);
      st.sessions.push({ d: x, w: y, min: y === 'X' ? 30 : 13, r: 'ok', ex: {}, mood: 0, short: false, manual: true, ph: st.phase.n });
      if (rotationOf(st).includes(y) && (!last || x >= last.d)) st.rot = (rotationOf(st).indexOf(y) + 1) % rotationOf(st).length;
      checkPhase(st, today); evalBadges(st, today); commit(); return openSheet(sheetDay(st, x));
    }
    case 'unmark': { const list = st.sessions.filter(s => s.d === x), s = list[Number(y)]; st.sessions.splice(st.sessions.indexOf(s), 1); commit(); return openSheet(sheetDay(st, x)); }
    case 'exc': { const i = st.excused.indexOf(x); i >= 0 ? st.excused.splice(i, 1) : st.excused.push(x); commit(); return openSheet(sheetDay(st, x)); }
    case 'menu': UI.menuDay = Number(x); return render();
    case 'saber': UI.saber = x; return render();
    case 'food': UI.food = x; return render();
    case 'meal': UI.meal = x; return render();
    case 'musc': UI.musc = x; return render();
    case 'name': UI.cfgTab = 'ajustes'; openCfg(); { const i = $('#pf-name'); i && i.focus(); } return;
    case 'cfg': return openCfg();
    case 'cfgtab': UI.cfgTab = x; $('#sheet').innerHTML = sheetCfg(st); $('#sheet').scrollTop = 0; return $(`[data-act="cfgtab:${x}"]`).focus();
    case 'pref': st.prefs[x] = y; applyPrefs(); return commit();
    case 'dow': { const n = Number(x), ds = st.profile.days, i = ds.indexOf(n);
      if (i >= 0) { if (ds.length <= 2) return toast('Mínimo de 2 dias por semana.'); ds.splice(i, 1); } else { if (ds.length >= 5) return toast('Máximo de 5 dias: o corpo precisa de descanso.'); ds.push(n); ds.sort(); }
      st.profile.freq = ds.length; return commit(); }
    case 'delw': st.weights = st.weights.filter(w => w.d !== x); return commit();
    case 'backup': { const txt = JSON.stringify(st);
      const ta = $('#in-backup'); const fallback = () => { ta.hidden = false; ta.value = txt; ta.select(); toast('Selecione e copie o texto.'); };
      try { navigator.clipboard.writeText(txt).then(() => toast('Backup copiado. Guarde num e-mail ou nota.'), fallback); } catch (e) { fallback(); }
      return; }
    case 'restore': { const ta = $('#in-backup'); ta.hidden = false; ta.value = ''; $('#backup-actions').hidden = false; ta.focus(); return; }
    case 'restore-go': {
      try { const s = JSON.parse($('#in-backup').value); if (!s || !s.profile) throw 0; Store.st = normalize(s); applyPrefs(); commit(); toast('Backup restaurado.'); }
      catch (e) { toast('Esse texto não é um backup do Virada 15.'); }
      return; }
    case 'exp-go': applyStart(st, UI.expNew, st.profile.health, todayKey()); toast('Fase e níveis recomeçados.'); return commit();
    case 'exp-no': st.profile.exp = UI.expNew; return commit();
    case 'reset': $('#reset-confirm').hidden = false; return;
    case 'reset-no': $('#reset-confirm').hidden = true; return;
    case 'reset-go':
      Store.st = null;
      if (Store.mode === 'db' && Store.ref) Store.ref.delete().catch(() => setSync('Não foi possível apagar agora'));
      else { try { localStorage.removeItem(LS_KEY); } catch (e) { } }
      location.hash = '#hoje'; return render();
    // player
    case 'pl-pause': PL.paused = !PL.paused; PL.last = performance.now(); el.textContent = PL.paused ? 'Continuar' : 'Pausar'; if (!PL.paused) { const c = $('#pl-confirm'); c && c.remove(); } return;
    case 'pl-next': return go(1);
    case 'pl-prev': return go(PL.left < PL.items[PL.i].sec - 2 ? 0 : -1);
    case 'pl-end': return $('#pl-confirm') ? null : endConfirm();
    case 'pl-resume': { const c = $('#pl-confirm'); c && c.remove(); PL.paused = false; PL.last = performance.now(); const pb = $('#pl-pause'); if (pb) pb.textContent = 'Pausar'; return; }
    case 'pl-discard': return closePlayer();
    case 'pl-short': clearInterval(PL.timer); wakeOff(); PL.r = 'ok'; return saveSession(true);
    case 'pl-r': PL.r = x; return endScreen();
    case 'pl-x': PL.ratings[x] = y; return endScreen();
    case 'pl-m': PL.mood = Number(x); return endScreen();
    case 'pl-save': return saveSession(false);
    case 'pl-close': return closePlayer();
  }
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) return closeSheet();
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const parts = b.dataset.act.split(':'); act(parts[0], parts[1], parts[2], b);
});
// "Semana, hábitos, passos e pausas" continua aberto depois de marcar um hábito (a tela é redesenhada).
document.addEventListener('toggle', e => { if (e.target.id === 'hoje-mais') UI.hojeMais = e.target.open; else if (e.target.id === 'agenda-mes') UI.agendaMes = e.target.open; }, true);
document.addEventListener('change', e => {
  const t = e.target, st = Store.st;
  if ((t.id === 'su-h' || t.id === 'pf-h') && t.value > 0 && t.value < 3) t.value = Math.round(t.value * 100); // 1,87 (metros) vira 187
  if (!st) return;
  const today = todayKey(), num = v => v === '' ? 0 : Math.max(0, Number(v));
  if (t.id === 'in-steps') {
    const d = dayObj(today), goal = stepsTarget(st, today), before = d.steps || 0;
    d.steps = Math.round(num(t.value)); evalBadges(st, today); commit();
    if (before < goal && d.steps >= goal) { burstAt($('#in-steps'), 36); toast('Meta de passos batida. Isso é virada!'); }
    return;
  }
  if (t.id === 'in-walk') { dayObj(today).walk = Math.round(num(t.value)); evalBadges(st, today); return commit(); }
  if (t.dataset.hab) {
    const d = dayObj(today), id = t.dataset.hab, on = t.checked; d.hab = d.hab || {};
    const before = habitScore(d); d.hab[id] = on; evalBadges(st, today); commit();
    if (!on) return;
    const box = $(`[data-hab="${id}"]`); box && box.classList.add('pop');
    if (before < HABITS.length && habitScore(d) === HABITS.length) { burstAt(box, 30); sparks(0, 0, 36, true); toast('Todos os hábitos de hoje. Dia completo!'); }
    else burstAt(box, 12);
    return;
  }
  if (t.dataset.sday) { // dia escolhido (hoje ou um dia da Agenda)
    const k = t.dataset.sday, d = dayObj(k);
    if (t.id === 'sh-steps') { d.steps = Math.round(num(t.value)); const e = $('#sh-kcal'); if (e) e.textContent = kcalTxt(st, d.steps); }
    else { const o = d[t.dataset.skind] = d[t.dataset.skind] || {}; o[t.dataset.sid] = t.checked; }
    const det = t.closest('details'), cnt = det && det.querySelector('.cnt');
    if (cnt) { const n = det.querySelectorAll('input:checked').length, hab = t.dataset.skind === 'hab'; cnt.textContent = n + (hab ? '/' + HABITS.length : ''); cnt.setAttribute('aria-label', hab ? `${n} de ${HABITS.length} hábitos` : `${n} marcados`); }
    evalBadges(st, today); return commit();
  }
  if (t.dataset.rest) {
    const d = dayObj(today); d.rest = d.rest || {}; d.rest[t.dataset.rest] = t.checked;
    if (t.dataset.rest === 'walk') d.walk = Math.max(0, (d.walk || 0) + (t.checked ? 20 : -20)); // a caminhada de descanso entra nos minutos da semana
    evalBadges(st, today); commit();
    const box = $(`[data-rest="${t.dataset.rest}"]`); if (box) { box.focus(); if (t.checked) { box.classList.add('pop'); burstAt(box, 12); } }
    return;
  }
  if (t.dataset.meal) {
    const d = dayObj(today); d.meal = d.meal || {}; d.meal[t.dataset.meal] = t.checked; commit();
    const box = $(`[data-meal="${t.dataset.meal}"]`); if (box) { box.focus(); if (t.checked) { box.classList.add('pop'); burstAt(box, 12); } } // o render troca o DOM: devolve o foco à caixa
    return;
  }
  if (t.dataset.win) { st.wins[t.dataset.win] = t.checked; return commit({ render: false }); }
  if (t.id === 'in-why') { st.why = t.value.trim().slice(0, 240); return commit({ render: false }); }
  if (t.id === 'in-frames') { UI.frames = t.checked; return render(); }
  if (t.dataset.pref) { st.prefs[t.dataset.pref] = t.checked; return commit(); }
  const pf = { 'pf-h': 'h', 'pf-age': 'age', 'pf-w0': 'w0' }[t.id];
  if (pf && Number(t.value) > 0) { st.profile[pf] = Number(t.value); return commit(); }
  if (t.id === 'pf-start' && t.value) { st.profile.start = t.value; if (!st.sessions.length) st.phase.since = t.value; return commit(); }
  if (t.id === 'pf-fam') { st.profile.fam = t.checked; return commit(); }
  if (t.id === 'pf-hard' && Number(t.value) > 0) { st.profile.hardKg = Number(t.value); st.profile.hardSet = true; return commit(); }
  if (t.id === 'pf-name') { st.profile.name = t.value.trim().slice(0, 24); return commit(); }
  if (t.id === 'pf-sex') { st.profile.sex = t.value === 'f' ? 'f' : 'm'; return commit(); }
  if (t.name === 'pf-hq') { const p = st.profile, hq = [...document.querySelectorAll('[name=pf-hq]')].map(x => x.checked);
    if (hq.some((v, i) => v && !p.hq[i])) p.healthAt = st.sessions.length; // aviso volta nos próximos 3 treinos
    p.hq = hq; p.health = hq.some(Boolean); return commit(); }
  if (t.name === 'pf-dif') { st.profile.food.dif = [...document.querySelectorAll('[name=pf-dif]:checked')].map(x => x.dataset.v); return commit(); }
  const fq = { 'pf-cafe': 'cafe', 'pf-almoco': 'almoco', 'pf-dieta': 'dieta' }[t.id];
  if (fq && t.value) { st.profile.food[fq] = t.value; return commit(); }
  if (t.id === 'pf-lac') { st.profile.food.lac = t.checked; return commit(); }
  if (t.id === 'pf-exp' && t.value) { // D07: sem treino feito aplica direto; com treinos, pergunta antes
    if (!st.sessions.length) { applyStart(st, t.value, st.profile.health, today); return commit(); }
    UI.expNew = t.value; $('#exp-confirm').hidden = false; return; }
  if (t.id === 'pf-kb' && Number(t.value) > 0) { st.prefs.kbKg = Number(t.value); return commit({ render: false }); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const today = todayKey();
  if (e.target.id === 'f-setup') {
    const f = Number($('#su-f').value), w0 = Number($('#su-w').value);
    if (!(w0 > 0)) return toast('Informe o peso de hoje.');
    const sex = $('#su-sex').value === 'f' ? 'f' : 'm';
    const hq = [...document.querySelectorAll('[name=su-hq]')].map(x => x.checked);
    const food = { cafe: $('#su-cafe').value, almoco: $('#su-almoco').value, dieta: $('#su-dieta').value, lac: $('#su-lac').checked, dif: [...document.querySelectorAll('[name=su-dif]:checked')].map(x => x.dataset.v) };
    Store.st = defaultState({ food, hq, name: $('#su-name').value.trim().slice(0, 24), h: Number($('#su-h').value), age: Number($('#su-age').value), sex, fam: $('#su-fam').checked, w0, freq: f, days: DAY_PRESETS[f].slice(), start: today });
    applyStart(Store.st, $('#su-exp').value, hq.some(Boolean));
    Store.st.prefs.kbKg = targets(Store.st.profile, w0).kb[0];
    if (Store.mode === 'init') Store.mode = 'local';
    applyPrefs(); commit(); return toast('Plano montado. Bora para o primeiro treino!');
  }
  if (e.target.id === 'f-weight') {
    const st = Store.st, d = $('#w-d').value || today, kg = Number($('#w-kg').value), cm = Number($('#w-cm').value) || 0;
    if (!(kg >= 40 && kg <= 250)) return toast('Peso precisa estar entre 40 e 250 kg.');
    const prev = latestWeight(st), hk = hardKgOf(st.profile);
    st.weights = st.weights.filter(w => w.d !== d).concat([cm ? { d, kg, cm } : { d, kg }]);
    const got = evalBadges(st, today), now = latestWeight(st); commit();
    // D02: avisa quando cruza o peso que libera (ou trava) os exercícios difíceis.
    if (prev > hk && now <= hk) { burstAt(e.target, 26);
      return toast(st.phase.n >= 3 ? 'Chegou a ' + fmt1(hk) + ' kg! Salto, búlgaro, burpee e flexão com pés na cadeira liberados.' : 'Chegou a ' + fmt1(hk) + ' kg! Os exercícios difíceis entram na fase 3.'); }
    if (prev <= hk && now > hk) return toast('Acima de ' + fmt1(hk) + ' kg: os exercícios difíceis voltam a travar por enquanto.');
    toast(got.length ? 'Conquista: ' + BADGES.find(b => b[0] === got[0])[1] : (kg < prev ? `−${fmt1(prev - kg)} kg desde a última pesagem` : 'Pesagem registrada. O que vale é a tendência.'));
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#sheet-wrap').hidden) return closeSheet();
  if (!PL.on || e.target.closest('input,textarea,select')) return;
  if (e.key === ' ') { e.preventDefault(); const b = $('#pl-pause'); b && b.click(); }
  else if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key === 'Escape') act('pl-end');
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (PL.on && !PL.wake) wakeOn();
  if (!PL.on && renderedDay && renderedDay !== todayKey()) render();
});
window.addEventListener('hashchange', route);
window.addEventListener('resize', placeInd);
if (document.fonts) document.fonts.ready.then(placeInd);
if (window.matchMedia) matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { applyPrefs(); render(); });

Store.onChange = () => {
  if (Store.st) { const g = applyGap(Store.st, todayKey()); if (g && g.type !== 'retomada') save(); }
  applyPrefs();
  if (PL.on) PL.deferRender = true; else render();
};
// Abertura do app instalado (PWA): o boneco corre, agacha, salta e faz flexão, 1 s cada. Um toque pula.
// No Artefato, no navegador e com "reduzir movimento", não aparece.
function intro() {
  if (REDUCE || !window.PWA || !(matchMedia('(display-mode: standalone)').matches || navigator.standalone)) return;
  const SEG = 1000, figs = ['run', 'agacha_livre', 'agacha_salto', 'flex_chao'].map(id => Object.assign(makeFig(id), { ms: exAnim(id).ms }));
  const box = document.createElement('div'); box.className = 'intro'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<div class="intro-fig"></div><div class="intro-t">Virada 15</div>';
  document.body.appendChild(box);
  let raf; const t0 = performance.now();
  const end = () => { cancelAnimationFrame(raf); box.classList.add('out'); setTimeout(() => box.remove(), 350); };
  const step = now => {
    const t = now - t0, f = figs[Math.floor(t / SEG)];
    if (!f) return end();
    if (box.firstChild.firstChild !== f.svg) box.firstChild.replaceChildren(f.svg);
    f.tick((t % SEG) / SEG * f.ms); // um ciclo inteiro do movimento em cada segundo
    raf = requestAnimationFrame(step);
  };
  box.addEventListener('click', end);
  raf = requestAnimationFrame(step);
}

applyPrefs(); route(); storeInit().then(() => { applyPrefs(); if (UI.wantCfg) { UI.wantCfg = false; openCfg(); } intro(); }); // intro depois dos ajustes salvos ("reduzir movimento")
