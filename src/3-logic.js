// ===== 3-logic.js — regras puras (sem DOM): datas, adesão, fases, adaptação =====
const pad = n => String(n).padStart(2, '0');
// Datas sempre locais (toISOString é UTC e jogaria treino das 21h+ no dia seguinte).
const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
const weekday = k => { const w = parseKey(k).getDay(); return w === 0 ? 7 : w; }; // 1 = seg … 7 = dom
const weekStart = k => addDays(k, 1 - weekday(k));
let NOW = () => new Date();
const todayKey = () => keyOf(NOW());

const DAY_PRESETS = { 2: [2, 5], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5] };
const G_RET = 6, G_DOWN = 11, G_RESET = 22; // dias sem treinar

function defaultState(profile) {
  const start = profile.start || todayKey();
  return normalize({ v: 1, profile: Object.assign({ h: 187, age: 29, w0: 100, start, freq: 3, days: DAY_PRESETS[3], fam: false }, profile, { start }),
    weights: profile.w0 ? [{ d: start, kg: profile.w0 }] : [] });
}
function normalize(s) {
  s = s || {};
  s.v = 1;
  s.profile = Object.assign({ h: 187, age: 29, w0: 100, start: todayKey(), freq: 3, days: DAY_PRESETS[3] }, s.profile || {});
  if (typeof s.profile.fam !== 'boolean') s.profile.fam = true; // estados de antes deste campo ficam com o aviso ligado
  const fd = Object.assign({}, FOOD_PADRAO, s.profile.food || {}); fd.dif = (Array.isArray(fd.dif) ? fd.dif : FOOD_PADRAO.dif).slice(); fd.lac = !!fd.lac;
  s.profile.food = fd; // D07: sem resposta salva = rotina padrão
  s.profile.hq = Array.isArray(s.profile.hq) ? s.profile.hq : [];
  s.profile.sex = s.profile.sex === 'f' ? 'f' : 'm'; // muda só calorias, fibra, água e kettlebell sugerido
  s.prefs = Object.assign({ palette: 'brasa', theme: 'auto', voice: true, beep: true, motion: 'auto', kb: false, kbKg: 12, extra: false }, s.prefs || {});
  // Sem a opção "Igual ao Claude" (27/11/2026): quem estava nela fica no claro ou escuro que o aparelho usa agora.
  if (s.prefs.theme !== 'light' && s.prefs.theme !== 'dark') s.prefs.theme = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  if (!['volt', 'brasa', 'eletrico'].includes(s.prefs.palette)) s.prefs.palette = 'brasa'; // paletas antigas (cores da empresa) caem no padrão
  s.phase = Object.assign({ n: 1, since: s.profile.start }, s.phase || {});
  s.levels = Object.assign({}, s.levels || {});
  for (const p of Object.keys(LADDERS)) if (typeof s.levels[p] !== 'number') s.levels[p] = 0;
  s.hist = s.hist || {};
  s.rot = s.rot || 0;
  s.sessions = Array.isArray(s.sessions) ? s.sessions : [];
  s.weights = Array.isArray(s.weights) ? s.weights : [];
  s.days = s.days || {};
  // 30/11/2026: a caixa "Caminhada" do descanso deixou de somar 20 no campo digitado (d.walk); os 20 min entram direto na conta da semana.
  // Uma vez só: tira os 20 que a caixa já tinha somado, para o total da semana não dobrar.
  if (!s.walkFix) { for (const d of Object.values(s.days)) if (d && d.rest && d.rest.walk) d.walk = Math.max(0, (d.walk || 0) - 20); s.walkFix = 1; }
  s.excused = Array.isArray(s.excused) ? s.excused : [];
  s.badges = s.badges || {};
  s.wins = s.wins || {};
  s.why = s.why || '';
  s.sugg = s.sugg || {};
  s.gapDone = s.gapDone || '';
  return s;
}

// ---- exercícios disponíveis ----
// D03: peso-limite pela altura (IMC 28,6), salvo se a pessoa fixou um valor em Ajustes.
const hardKgOf = p => p.hardSet && p.hardKg > 0 ? p.hardKg : Math.round(HARD_BMI * (p.h / 100) ** 2 * 10) / 10;
const hardOpen = st => st.phase.n >= 3 && latestWeight(st) <= hardKgOf(st.profile); // D02
const allowed = (st, id) => { const e = LIB[id]; return !!e && (!e.kb || st.prefs.kb) && (!e.adv || st.phase.n >= 3) && (!e.hard || hardOpen(st)); };
function exFor(st, pat) {
  const lad = LADDERS[pat]; let i = Math.min(st.levels[pat] || 0, lad.length - 1);
  while (i > 0 && !allowed(st, lad[i])) i--;
  return lad[i];
}
// D06 (27/11/2026): o ponto de partida vem da rotina de exercício.
// "ativo" segue o ACSM (Riebe et al. 2015): 30 min ou mais, 3+ dias por semana, nos últimos 3 meses.
// Quem marca algum item de saúde do PAR-Q+ 2025 começa no mais fácil e vê o aviso de falar com um médico.
const EXP = { parado: { ph: 1, lv: 0 }, parou: { ph: 2, lv: 1 }, ativo: { ph: 3, lv: 2 } };
// since: data da fase (no cadastro, o início do plano; ao recomeçar em Ajustes, hoje).
function applyStart(st, exp, health, since) {
  const e = EXP[health ? 'parado' : exp] || EXP.parado;
  Object.assign(st.profile, { exp: EXP[exp] ? exp : 'parado', health: !!health, ph0: e.ph });
  st.phase = { n: e.ph, since: since || st.profile.start }; st.hist = {};
  // grava o degrau que aparece de fato, para o "leve" conseguir subir dali (exFor desce degraus travados)
  for (const p of Object.keys(LADDERS)) { st.levels[p] = Math.min(e.lv, LADDERS[p].length - 1); st.levels[p] = LADDERS[p].indexOf(exFor(st, p)); }
  return st;
}
function nextLevel(st, pat) {
  const lad = LADDERS[pat], cur = st.levels[pat] || 0;
  for (let i = cur + 1; i < lad.length; i++) if (allowed(st, lad[i])) return i; // pula degrau travado (ex.: kettlebell)
  return cur;
}

// D04: o treino de número ímpar daquele tipo usa o alternado do mesmo nível (se liberado). Determinístico: Hoje e o player batem.
const workEx = (st, pat, w) => { const id = exFor(st, pat), alt = ALT[id];
  return alt && allowed(st, alt) && st.sessions.filter(s => s.w === w).length % 2 ? alt : id; };

// ---- sessões ----
const sorted = st => st.sessions.slice().sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
const lastSession = st => { const s = sorted(st); return s[s.length - 1] || null; };
const sessionsOn = (st, k) => st.sessions.filter(s => s.d === k);
function gapDays(st, today) { const l = lastSession(st); return l ? diffDays(l.d, today) : 0; }
const nextWorkout = st => { const r = rotationOf(st); return r[st.rot % r.length]; };

// Pausa longa: aplica uma vez por pausa (marca a data do último treino em gapDone).
function applyGap(st, today) {
  const l = lastSession(st); if (!l) return null;
  const g = diffDays(l.d, today);
  if (g < G_DOWN || st.gapDone === l.d) return g >= G_RET ? { type: 'retomada', g } : null;
  st.gapDone = l.d;
  const drop = g >= G_RESET ? 2 : 1;
  for (const p of Object.keys(st.levels)) st.levels[p] = Math.max(0, st.levels[p] - drop);
  st.hist = {};
  if (g >= G_RESET) { st.phase = { n: 1, since: today }; st.profile.ph0 = 1; return { type: 'reset', g }; } // recomeço: as fases voltam a valer conquista
  return { type: 'down', g };
}

function buildSession(st, opts) {
  opts = opts || {};
  const today = opts.today || todayKey();
  const g = gapDays(st, today);
  const ret = st.sessions.length > 0 && g >= G_RET;
  const pn = ret ? Math.max(1, st.phase.n - 1) : st.phase.n;
  const ph = PHASES[pn - 1];
  const w = opts.w || nextWorkout(st);
  const slots = WORKOUTS[w].slots;
  const rounds = opts.short ? 1 : (st.prefs.extra && st.phase.n >= 4 && !ret ? ROUNDS + 1 : ROUNDS);
  const items = [];
  for (const [ex, sec] of (opts.short ? WARM_SHORT : WARMUP)) items.push({ k: 'warm', ex, sec });
  for (let r = 1; r <= rounds; r++) {
    slots.forEach((pat, i) => {
      items.push({ k: 'work', ex: workEx(st, pat, w), pat, sec: ph.work, round: r });
      const lastOfRound = i === slots.length - 1;
      if (!lastOfRound) items.push({ k: 'rest', sec: ph.rest, round: r });
    });
    if (r < rounds) items.push({ k: 'break', sec: ROUND_BREAK, round: r });
  }
  for (const [ex, sec] of (opts.short ? COOL_SHORT : COOLDOWN)) items.push({ k: 'cool', ex, sec });
  return { w, pn, ret, short: !!opts.short, items, total: items.reduce((a, b) => a + b.sec, 0) };
}

// Ajuste por esforço: 2 avaliações iguais seguidas no mesmo padrão sobem ou descem um degrau.
function adapt(st, ratings) {
  const changes = [];
  for (const [pat, r] of Object.entries(ratings)) {
    if (!LADDERS[pat]) continue;
    const h = st.hist[pat] = (st.hist[pat] || []).concat(r).slice(-2);
    if (h.length < 2 || h[0] !== h[1] || r === 'ok') continue;
    const cur = st.levels[pat] || 0;
    if (r === 'leve') { const nx = nextLevel(st, pat); if (nx !== cur) { st.levels[pat] = nx; changes.push({ pat, dir: 1, ex: LADDERS[pat][nx] }); } }
    else if (r === 'pesado') { // desce a partir do que estava na tela (pode ser abaixo do nível salvo, se travou)
      const lad = LADDERS[pat]; let i = lad.indexOf(exFor(st, pat)) - 1;
      while (i > 0 && !allowed(st, lad[i])) i--;
      if (i >= 0) { st.levels[pat] = i; changes.push({ pat, dir: -1, ex: lad[i] }); } }
    st.hist[pat] = [];
  }
  return changes;
}

function checkPhase(st, today) {
  const p = st.phase.n; if (p >= PHASES.length) return null;
  const R = PHASES[p - 1];
  const n = st.sessions.filter(s => s.ph === p && !s.short).length;
  if (n >= R.min && diffDays(st.phase.since, today) >= R.weeks * 7) { st.phase = { n: p + 1, since: today }; return p + 1; }
  return null;
}

// ---- semana, faltas, sequência ----
const isPlanned = (st, k) => k >= st.profile.start && st.profile.days.includes(weekday(k)) && !st.excused.includes(k);
function weekStats(st, ws, today) {
  let planned = 0, plannedPast = 0, done = 0;
  for (let i = 0; i < 7; i++) {
    const k = addDays(ws, i);
    if (isPlanned(st, k)) { planned++; if (k <= today) plannedPast++; }
    if (k <= today) done += sessionsOn(st, k).length;
  }
  return { planned, plannedPast, done };
}
// Falta = dia planejado que passou sem treino E a semana ainda não compensou.
function isMissed(st, k, today) {
  if (!(k < today) || !isPlanned(st, k) || sessionsOn(st, k).length) return false;
  const ws = weekStart(k), end = addDays(ws, 6), upto = end < today ? end : addDays(today, -1);
  let done = 0, plannedUpToK = 0;
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i);
    if (d <= upto) done += sessionsOn(st, d).length;
    if (d <= k && isPlanned(st, d)) plannedUpToK++;
  }
  return done < plannedUpToK;
}
function dayState(st, k, today) {
  if (sessionsOn(st, k).length) return 'done';
  if (st.excused.includes(k)) return 'exc';
  if (isMissed(st, k, today)) return 'miss';
  if (isPlanned(st, k)) return k >= today ? 'plan' : 'ok';
  return 'rest';
}
function streakWeeks(st, today) {
  let ws = weekStart(today), n = 0;
  const cur = weekStats(st, ws, today);
  if (cur.planned > 0 && cur.done >= cur.planned) n++;
  ws = addDays(ws, -7);
  while (ws >= weekStart(st.profile.start)) {
    const s = weekStats(st, ws, today);
    if (s.planned === 0) { ws = addDays(ws, -7); continue; }
    if (s.done >= s.planned) { n++; ws = addDays(ws, -7); } else break;
  }
  return n;
}
function completeWeeks(st, today, count) {
  const out = []; let ws = addDays(weekStart(today), -7);
  while (out.length < count && ws >= weekStart(st.profile.start)) { out.push(Object.assign({ ws }, weekStats(st, ws, today))); ws = addDays(ws, -7); }
  return out;
}
function adherence(st, today, weeks) {
  const w = completeWeeks(st, today, weeks).filter(x => x.planned > 0);
  if (!w.length) return null;
  return Math.min(1, w.reduce((a, b) => a + Math.min(b.done, b.planned), 0) / w.reduce((a, b) => a + b.planned, 0));
}

// ---- corpo e metas ----
const bmi = (kg, hcm) => kg / ((hcm / 100) ** 2);
function latestWeight(st) { const w = st.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1); return w.length ? w[w.length - 1].kg : st.profile.w0; }
function targets(p, kg) {
  const f = p.sex === 'f';
  const tmb = 10 * kg + 6.25 * p.h - 5 * p.age + (f ? -161 : 5);   // Mifflin-St Jeor: +5 homem, −161 mulher
  const tdee = tmb * 1.25;                              // sentado + 3 treinos curtos
  const ref = 25 * (p.h / 100) ** 2;                    // peso de referência (IMC 25)
  return { tmb: Math.round(tmb), tdee: Math.round(tdee), kcal: Math.max(f ? 1200 : 1500, Math.round((tdee - 500) / 50) * 50),   // piso: regra prática, sem acompanhamento
    pMin: Math.round(1.7 * ref / 5) * 5, pMax: Math.round(2.0 * ref / 5) * 5, ref: Math.round(ref * 10) / 10,
    fib: f ? (p.age > 50 ? 21 : 25) : (p.age > 50 ? 30 : 38),   // fibra, IOM/DRI 2005
    agua: f ? 2.2 : 3,                                           // litros de bebida/dia (DRI total 2,7 e 3,7 L, ~80% vem de bebida)
    kb: f ? [8, 12] : [12, 16] };                                // kettlebell: regra prática de treinadores
}
// D07: regra do app, sem fonte científica. Divide as metas de kcal e proteína pelas refeições. No almoço e no jantar,
// 20% das kcal ficam para óleo, molho e salada; a proteína vem da meta; o resto vira 70% arroz e 30% feijão (em kcal).
// Teto por alimento para não sugerir prato impossível; o que faltar de proteína aparece como aviso.
const MEAL_KCAL = { pula: { almoco: 0.35, lanche: 0.2, jantar: 0.3 }, cafe: { cafe: 0.2, almoco: 0.3, lanche: 0.15, jantar: 0.25 } };
const MEAL_PROT = { pula: { almoco: 0.27, lanche: 0.2, jantar: 0.27 }, cafe: { cafe: 0.2, almoco: 0.27, lanche: 0.13, jantar: 0.27 } };
const r10 = x => Math.round(x / 10) * 10, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), per = (k, g) => TACO[k][1] * g / 100, kc = (k, g) => TACO[k][0] * g / 100;
function portions(st) {
  const p = st.profile, f = p.food, t = targets(p, latestWeight(st)), k = f.cafe === 'pula' ? 'pula' : 'cafe', veg = f.dieta === 'veg';
  const meals = {};
  for (const m of Object.keys(MEAL_KCAL[k])) meals[m] = { kcal: Math.round(t.kcal * MEAL_KCAL[k][m]), prot: Math.round(t.pMin * MEAL_PROT[k][m]) };
  for (const m of ['almoco', 'jantar']) {
    const M = meals[m], P = t.pMin * MEAL_PROT[k][m];
    let pk, pg;
    // prato de ovos (vegetariano ou não): ovo e queijo têm muita kcal por grama de proteína, então ficam em até 55% das kcal do prato
    const cap = M.kcal * 0.8 * 0.55; M.ovos = P >= 20 && kc('ovo', 3 * MEDIDA.ovo) <= cap ? 3 : 2;
    M.queijo = clamp(r10(Math.min((P - per('ovo', M.ovos * MEDIDA.ovo)) / 0.174, (cap - kc('ovo', M.ovos * MEDIDA.ovo)) / 2.64)), 0, 60);
    if (veg) { pk = kc('ovo', M.ovos * MEDIDA.ovo) + kc('queijo', M.queijo); pg = per('ovo', M.ovos * MEDIDA.ovo) + per('queijo', M.queijo); }
    else { M.frango = clamp(r10(P / 0.32), 80, 200); M.patinho = clamp(r10(P / 0.359), 80, 200); pk = kc('frango', M.frango); pg = per('frango', M.frango); }
    const R = M.kcal * 0.8 - pk, leg = veg ? 'lentilha' : 'feijao';
    M.arroz = clamp(r10(R * 0.7 / 1.28), 50, 300); M.leg = clamp(r10(R * 0.3 / (TACO[leg][0] / 100)), 60, 240);
    M.batatadoce = r10(kc('arroz', M.arroz) / (TACO.batatadoce[0] / 100));
    const falta = P - pg - per(leg, M.leg) - per('arroz', M.arroz); M.falta = falta >= 5 ? Math.round(falta) : 0;
  }
  return { veg, k, meals, t };
}
function milestones(p) {
  const h2 = (p.h / 100) ** 2, r = x => Math.round(x * 10) / 10;
  return [
    { id: 'kg1', kg: r(p.w0 - 1), n: 'Primeiro quilo' },
    { id: 'bmi30', kg: r(29.99 * h2), n: 'Sai da faixa de obesidade (IMC < 30)' },
    { id: 'p5', kg: r(p.w0 * 0.95), n: '−5%: pressão, glicose e triglicérides melhoram' },
    { id: 'p10', kg: r(p.w0 * 0.90), n: '−10%: benefício ainda maior' },
    { id: 'bmi25', kg: r(24.99 * h2), n: 'IMC 25 (meta de longo prazo)' },
  ].sort((a, b) => b.kg - a.kg);
}
// Depois de um escorregão (BAD) nos últimos 3 dias: o que fazer hoje. Orientação geral, não é plano de nutricionista.
// Fontes lidas em 30/11/2026: NHS "12 tips to help you lose weight" (não pular refeição; trocar bebida doce por água),
// OMS fact sheet "Alcohol" (nenhum consumo é livre de risco), Cleveland Clinic "Weight fluctuations" (oscilação de poucos quilos
// de um dia para o outro é comum, em geral por água), CDC "Adult activity" (qualquer atividade é melhor que nenhuma),
// Beat (treinar para compensar comida é sinal de alerta). Os limites de 60% dos passos e de 3 dias em 7 são escolha minha, sem fonte.
function recovery(st, today) {
  const last = [1, 2, 3].map(i => addDays(today, -i)).filter(k => k >= st.profile.start);
  const slip = last.filter(k => badList(st.days[k]).length).reverse();
  if (!slip.length) return null;
  const what = new Set(); slip.forEach(k => badList(st.days[k]).forEach(x => what.add(x)));
  const stepT = stepsTarget(st, today), still = last.some(k => (st.days[k] || {}).steps > 0 && st.days[k].steps < stepT * 0.6);
  const loops = [0, 1, 2, 3, 4, 5, 6].filter(i => ((st.days[addDays(today, -i)] || {}).bad || {}).mal).length >= 3;
  const tips = ['Refeições de hoje no tamanho normal, sem pular nenhuma: pular dá mais fome depois.'];
  if (what.has('álcool')) tips.push('Hoje, água no lugar do álcool.');
  if (what.has('refrigerante')) tips.push('Hoje, água, água com gás ou refrigerante zero.');
  if (what.has('doce') || what.has('fast food ou fritura') || what.has('repeti o prato') || what.has('passar mal')) tips.push('Prato de hoje: metade salada ou legumes, mais a proteína da sua porção (aba Comida).');
  tips.push('Treino do plano, o de sempre. Qualquer movimento conta.');
  if (slip.length >= 2) tips.push('A balança oscila alguns quilos de um dia para o outro, em geral por água.');
  if (still) tips.push('Os últimos dias foram parados. Some uma caminhada de 10 minutos depois do almoço.');
  return { days: slip, tips: tips.slice(0, 5), alert: loops ? 'Se comer até passar mal virou rotina, ou você sente culpa e perde o controle, converse com um nutricionista ou médico. O app não substitui isso.' : null };
}
// Gasto estimado, em kcal A MAIS do que ficar parado (líquido). É estimativa: pode errar 20% ou mais.
// Passos: passo = altura × 0,415 (homem) ou 0,413 (mulher), de uma calculadora de passos (não é estudo, fonte fraca).
//   kcal = 0,5 × kg × km: equação de caminhada do ACSM (0,1 mL O2/kg/m, PMC9547950) com ~5 kcal por litro de O2 (arredondamento meu).
// Treino: kcal = (MET − 1) × kg × horas, MET do Compendium of Physical Activities (pacompendium.com/conditioning-exercise):
//   02024 = 2,8 calistenia leve (prancha, abdominal); 02022 = 3,8 moderada (flexão, avanço); 02035 = 5,0 circuito moderado;
//   02020 = 7,5 vigorosa (polichinelo, burpee); 02101 = 2,3 alongamento leve. O Compendium não tem MET por exercício:
//   a faixa de cada exercício e o 2,3 do descanso são escolha minha. Obesos: o MET comum pode superestimar 20 a 30% (McMurray 2014, PMC4535334).
const MET_PAT = { plank: 2.8, core: 2.8, kcore: 2.8, back: 2.8, bridge: 2.8, squat: 3.8, push: 3.8, lunge: 3.8, row: 3.8, hinge: 3.8, press: 3.8, pull: 3.8, curl: 3.8, tri: 3.8, knee: 3.8, box: 5.0, climb: 5.0, jack: 7.5 };
const MET_ID = { step_jack: 3.8, joelho_alto: 5.0, joelho_rapido: 5.0, corda: 7.5, salto_tesoura: 7.5, agacha_salto: 7.5, salto_agrupado: 7.5, avanco_salto: 7.5, flex_palmas: 7.5,
  escalador_rapido: 7.5, prancha_polichinelo: 7.5, swing_kb: 5.0, marcha: 3.0 };
const exMET = id => { const b = ALT_OF[id] || id; if (MET_ID[b] != null) return MET_ID[b]; const p = Object.keys(LADDERS).find(q => LADDERS[q].includes(b)); return p ? MET_PAT[p] : 2.3; };
const exKcalMin = (st, id) => (exMET(id) - 1) * latestWeight(st) / 60;
const workoutKcal = (st, items) => Math.round(items.reduce((a, it) => a + ((it.ex ? exMET(it.ex) : 2.3) - 1) * latestWeight(st) * it.sec / 3600, 0));
const stepKcal = (st, steps) => Math.round(0.5 * latestWeight(st) * steps * (st.profile.h / 100) * (st.profile.sex === 'f' ? 0.413 : 0.415) / 1000);
function stepsTarget(st, today) {
  const vals = Object.keys(st.days).sort().map(k => st.days[k].steps).filter(v => v > 0).slice(0, 5);
  const base = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 4000;
  const weeks = Math.max(0, Math.floor(diffDays(st.profile.start, today) / 7));
  return Math.min(10000, Math.max(3000, Math.ceil((base + 1000 * Math.floor(weeks / 2)) / 500) * 500));
}
function weekMinutes(st, ws) {
  let m = 0;
  for (let i = 0; i < 7; i++) {
    const k = addDays(ws, i), d = st.days[k] || {};
    m += sessionsOn(st, k).reduce((a, s) => a + (s.min || 0), 0) + (d.walk || 0) + (d.rest && d.rest.walk ? 20 : 0) + 2 * (d.breaks || 0);
  }
  return Math.round(m);
}
const badList = d => d && d.bad ? BAD.filter(b => d.bad[b[0]]).map(b => b[2]) : [];
const habitScore = d => d && d.hab ? HABITS.filter(h => d.hab[h[0]]).length : 0;

// ---- progresso por período (Jornada) ----
// per: 'sem' (7 dias), 'mes' (semanas do mês), 'sem6' (6 meses), 'ano' (12 meses). off: 0 = atual, -1 = anterior…
// Devolve barras [{ k, rot, a, b, n, min, hab, kg }]: a..b = datas (inclusive) cobertas, kg = média das pesagens (ou null).
function progressBars(st, per, off, today) {
  const DW = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'], MA = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const mk = (rot, a, b) => {
    const ss = st.sessions.filter(s => s.d >= a && s.d <= b), ws = st.weights.filter(w => w.d >= a && w.d <= b);
    let hab = 0; for (let k = a; k <= b; k = addDays(k, 1)) hab += habitScore(st.days[k]);
    return { rot, a, b, n: ss.length, min: ss.reduce((t, s) => t + (s.min || 0), 0), hab, kg: ws.length ? ws.reduce((t, w) => t + w.kg, 0) / ws.length : null };
  };
  const monthBar = (y, m) => { const a = keyOf(new Date(y, m, 1, 12)); return mk(MA[m], a, keyOf(new Date(y, m + 1, 0, 12))); };
  const t = parseKey(today);
  if (per === 'sem') { const w0 = addDays(weekStart(today), 7 * off); return [0, 1, 2, 3, 4, 5, 6].map(i => { const k = addDays(w0, i); return mk(DW[i], k, k); }); }
  if (per === 'mes') {
    const f = new Date(t.getFullYear(), t.getMonth() + off, 1, 12), last = keyOf(new Date(f.getFullYear(), f.getMonth() + 1, 0, 12)), out = [];
    for (let a = keyOf(f), i = 1; a <= last; a = addDays(a, 7), i++) { const b = addDays(a, 6); out.push(mk('S' + i, a, b > last ? last : b)); }
    return out;
  }
  const n = per === 'sem6' ? 6 : 12, end = new Date(t.getFullYear(), t.getMonth() + off * n, 1, 12), out = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(end.getFullYear(), end.getMonth() - i, 1, 12); out.push(monthBar(d.getFullYear(), d.getMonth())); }
  return out;
}

// ---- conquistas ----
function evalBadges(st, today) {
  const got = [], has = id => !!st.badges[id], give = id => { if (!has(id)) { st.badges[id] = today; got.push(id); } };
  const full = st.sessions.filter(s => !s.short).length, all = st.sessions.length;
  if (all >= 1) give('first');
  const sw = streakWeeks(st, today);
  if (sw >= 1) give('week'); if (sw >= 2) give('streak2'); if (sw >= 4) give('streak4');
  if (all >= 10) give('s10'); if (all >= 25) give('s25'); if (all >= 50) give('s50');
  const ph0 = st.profile.ph0 || 1; // fase em que começou não vale conquista (D06)
  for (let n = 2; n <= 4; n++) if (st.phase.n >= n && ph0 < n) give('ph' + n);
  const ad = adherence(st, today, 4);
  if (full >= 12 && ad !== null && ad >= 0.75) give('kb');
  const kg = latestWeight(st), p = st.profile;
  if (kg <= p.w0 - 1) give('kg1'); if (bmi(kg, p.h) < 30) give('bmi30');
  if (kg <= p.w0 * 0.95) give('p5'); if (kg <= p.w0 * 0.9) give('p10');
  if (Object.values(st.days).some(d => (d.steps || 0) >= 10000)) give('steps10');
  let run = 0; for (let i = 0; i < 7; i++) if (habitScore(st.days[addDays(today, -i)]) >= 5) run++;
  if (run === 7) give('hab7');
  if (weekMinutes(st, weekStart(today)) >= 150 || weekMinutes(st, addDays(weekStart(today), -7)) >= 150) give('min150');
  return got;
}

// Fecha um treino: grava, gira a rotação, ajusta níveis, checa fase e conquistas.
function completeSession(st, res, today) {
  const g = gapDays(st, today);
  st.sessions.push({ d: today, w: res.w, min: res.min, r: res.r, ex: res.ex || {}, mood: res.mood || 0, short: !!res.short, manual: !!res.manual, ph: st.phase.n, ret: !!res.ret });
  st.rot = (st.rot + 1) % rotationOf(st).length;
  const changes = res.manual ? [] : adapt(st, res.ex || {});
  if (st.sessions.length > 1 && g >= 8 && !st.badges.back) st.badges.back = today;
  const phaseUp = checkPhase(st, today);
  const badges = evalBadges(st, today);
  if (g >= 8 && st.badges.back === today && !badges.includes('back')) badges.push('back');
  return { changes, phaseUp, badges };
}

// Recados do dia (ordem = prioridade).
function suggestions(st, today) {
  const out = [], g = gapDays(st, today), yest = addDays(today, -1);
  if (!st.sessions.length) out.push({ id: 'start', hi: true, t: 'Primeiro treino: 13 minutos, sem pulos. O objetivo de hoje é só terminar.' });
  else if (g >= G_RESET) out.push({ id: 'gap', hi: true, t: `Faz ${g} dias. Voltamos para a fase 1 com cargas leves. Seu histórico continua aqui.` });
  else if (g >= G_DOWN) out.push({ id: 'gap', hi: true, t: `Faz ${g} dias desde o último treino. Baixamos um degrau em cada exercício para voltar sem dor.` });
  else if (g >= G_RET) out.push({ id: 'gap', hi: true, t: `Faz ${g} dias. Hoje é treino de retomada, com o ritmo da fase anterior.` });
  else if (isMissed(st, yest, today)) out.push({ id: 'miss', t: 'Ontem era dia de treino. Hoje serve: o próximo da fila está pronto.' });
  const cw = completeWeeks(st, today, 2);
  if (cw.length === 2 && cw.every(w => w.planned > 0 && w.done >= w.planned) && st.profile.freq < 5 && (st.sugg.freqUp || '') < today)
    out.push({ id: 'freqUp', t: `Duas semanas completas. Quer passar para ${st.profile.freq + 1} dias por semana?`, act: 'Passar para ' + (st.profile.freq + 1) + ' dias' });
  if (cw.length && cw[0].planned > 0 && cw[0].done / cw[0].planned < 0.5)
    out.push({ id: 'low', t: 'A semana passada foi difícil. Nos dias corridos, a versão de 7 minutos também conta.' });
  if (st.badges.kb && !st.prefs.kb && (st.sugg.kb || '') < today)
    out.push({ id: 'kb', hi: true, t: 'Kettlebell conquistado! Você mostrou disciplina. Regra prática de treinadores: ' + targets(st.profile, latestWeight(st)).kb.join(' kg para começar, ') + ' kg se o agachamento estiver fácil.', act: 'Já comprei' });
  const ws = st.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const lw = ws[ws.length - 1];
  if (!lw || diffDays(lw.d, today) >= 7) out.push({ id: 'weigh', t: 'Dia de pesar: de manhã, em jejum, depois do banheiro. Uma vez por semana basta.', act: 'Registrar peso' });
  if (ws.length >= 4 && diffDays(ws[ws.length - 4].d, lw.d) >= 21) {
    const a = (ws[ws.length - 4].kg + ws[ws.length - 3].kg) / 2, b = (ws[ws.length - 2].kg + lw.kg) / 2;
    if (b >= a - 0.2) out.push({ id: 'plateau', t: 'O peso parou nas últimas 3 semanas. Ajuste pequeno: metade do arroz no jantar ou +2.000 passos por dia.' });
  }
  return out;
}
