// ===== 5-views.js — telas =====
const UI = { prog: { per: 'sem', off: 0, sel: -1 }, tab: 'hoje', cal: '', saber: 'ex', frames: false, menuDay: 0 };
const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1 3.5 5 6 5 11a5 5 0 0 1-10 0c0-2.6 1.4-4.2 2.5-5.4.3 1.6 1 2.6 2 3.1C11.2 8 11 5 12 2z"/></svg>',
};
const ratingName = { leve: 'Leve demais', ok: 'Na medida', pesado: 'Pesado' };
const moodName = ['', 'Péssimo', 'Mal', 'Ok', 'Bem', 'Ótimo'];
function hello() { const h = NOW().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }

// ---------- primeira vez ----------
// Adaptado (tradução livre) das 7 perguntas gerais do PAR-Q+ 2025, PAR-Q+ Collaboration.
const HEALTH_Q = ['Um médico já disse que você tem problema no coração ou pressão alta?',
  'Sente dor no peito em repouso, no dia a dia ou quando faz atividade física?',
  'Nos últimos 12 meses, perdeu o equilíbrio por tontura ou desmaiou? (não conta tontura de respirar rápido no esforço)',
  'Tem outra doença crônica diagnosticada, além de coração ou pressão?',
  'Toma remédio receitado para uma doença crônica?',
  'Tem, ou teve nos últimos 12 meses, problema em osso, articulação, músculo ou tendão que pode piorar com mais atividade?',
  'Um médico já disse que você só deve fazer atividade física com supervisão?'];
const optList = (opts, cur) => `<option value="" disabled${cur ? '' : ' selected'}>Escolha uma</option>` + opts.map(([v, n]) => `<option value="${v}"${v === cur ? ' selected' : ''}>${n}</option>`).join('');
const EXP_OPTS = [['parado', 'Não treino há anos (ou nunca treinei)'], ['parou', 'Treinei com regularidade no último ano, mas parei'], ['ativo', 'Sou ativo: 30 min ou mais, 3+ dias por semana, nos últimos 3 meses']];
// Campos usados no cadastro (pre 'su') e em Ajustes (pre 'pf').
function routineFields(pre, p) {
  return `<label class="field">Como está sua rotina de exercício?<select id="${pre}-exp" required>${optList(EXP_OPTS, p.exp)}</select></label>
      <fieldset class="stack" style="border:0;padding:0;margin:0;gap:0"><legend class="eyebrow" style="padding:0 0 6px">Saúde: marque o que valer para você</legend>
        ${HEALTH_Q.map((q, i) => `<label class="check"><input type="checkbox" name="${pre}-hq"${p.hq && p.hq[i] ? ' checked' : ''}><span>${q}</span></label>`).join('')}
        <p class="muted small" style="padding-top:6px">Perguntas adaptadas do PAR-Q+ 2025. Se marcar alguma, é bom falar com um médico antes${pre === 'su' ? ', e o plano começa no nível mais fácil' : ''}.</p>
      </fieldset>`;
}
function foodFields(pre, f) {
  f = f || {};
  return `<fieldset class="stack" style="border:0;padding:0;margin:0;gap:12px"><legend class="eyebrow" style="padding:0 0 6px">Alimentação</legend>
      <div class="grid2" style="gap:12px">
        <label class="field">Café da manhã<select id="${pre}-cafe" required>${optList(FOOD_Q.cafe, f.cafe)}</select></label>
        <label class="field">Almoço nos dias de semana<select id="${pre}-almoco" required>${optList(FOOD_Q.almoco, f.almoco)}</select></label>
        <label class="field">O que você come<select id="${pre}-dieta" required>${optList(FOOD_Q.dieta, f.dieta)}</select></label>
      </div>
      <label class="check" style="border:0;padding-block:0"><input type="checkbox" id="${pre}-lac"${f.lac ? ' checked' : ''}><span>Sem lactose</span></label>
      <div class="stack" style="gap:0"><p class="small" style="padding-bottom:4px"><b>O que mais pega para você?</b> <span class="muted">Marque quantos quiser; as dicas seguem o que marcar.</span></p>
        ${FOOD_Q.dif.map(([v, n]) => `<label class="check"><input type="checkbox" name="${pre}-dif" data-v="${v}"${f.dif && f.dif.includes(v) ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>
    </fieldset>`;
}
// Marcação de um dia (Hoje e janela do dia na Agenda): data-sday = dia, data-skind = hab | bad
const badRow = ([id, n], k, d) => `<label class="check"><input type="checkbox" data-sday="${k}" data-skind="bad" data-sid="${id}" ${d.bad && d.bad[id] ? 'checked' : ''}><span><b>${n}</b></span></label>`;
const habRowDay = ([id, n], k, d) => `<label class="check"><input type="checkbox" data-sday="${k}" data-skind="hab" data-sid="${id}" ${d.hab && d.hab[id] ? 'checked' : ''}><span><b>${n}</b></span></label>`;
const kcal10 = n => fmtInt(Math.round(n / 10) * 10); // estimativa com erro de 20%+: não mostrar unidade
const kcalTxt = (st, n) => n > 0 ? `Gasto estimado: uns ${kcal10(stepKcal(st, n))} kcal além de ficar parado.` : '';
function viewSetup() {
  return `<div class="stack-lg" style="max-width:560px">
    <div class="stack"><p class="eyebrow">Começar</p><h1>Seu plano de 15 minutos</h1>
    <p class="muted">Preencha uma vez. Dá para mudar depois em Configuração.</p></div>
    <form id="f-setup" class="stack">
      <div class="grid2" style="gap:12px">
        <label class="field">Como quer ser chamado<input id="su-name" type="text" maxlength="24" autocomplete="given-name" placeholder="opcional"></label>
        <label class="field">Altura (cm)<input id="su-h" type="number" inputmode="numeric" min="140" max="220" placeholder="ex.: 170" required><span class="muted small" style="font-weight:500">Em centímetros, sem vírgula: 1,87 m = 187</span></label>
        <label class="field">Idade<input id="su-age" type="number" inputmode="numeric" min="16" max="90" placeholder="ex.: 35" required></label>
        <label class="field">Peso hoje (kg)<input id="su-w" type="number" inputmode="decimal" step="0.1" min="40" max="250" required></label>
        <label class="field">Sexo<select id="su-sex"><option value="m">Masculino</option><option value="f">Feminino</option></select></label>
        <label class="field">Dias por semana<select id="su-f"><option value="3" selected>3 (recomendado)</option><option value="4">4</option><option value="5">5</option></select></label>
      </div>
      ${routineFields('su', {})}
      ${foodFields('su')}
      <label class="check" style="border:0"><input type="checkbox" id="su-fam"><span>Diabetes na família (pais ou irmãos)</span></label>
      <button class="btn primary big" type="submit">Montar meu plano</button>
    </form></div>`;
}

// ---------- Hoje ----------
function viewHoje(st) {
  const today = todayKey(), sess = buildSession(st, { today }), W = WORKOUTS[sess.w], ph = PHASES[st.phase.n - 1], pT = PHASES[sess.pn - 1];
  const doneToday = sessionsOn(st, today).length > 0, planned = isPlanned(st, today);
  const weekN = Math.max(1, Math.floor(diffDays(st.profile.start, today) / 7) + 1), streak = streakWeeks(st, today);
  const ws = weekStart(today), mins = weekMinutes(st, ws), day = st.days[today] || {}, stepT = stepsTarget(st, today);
  const works = sess.items.filter(i => i.k === 'work' && i.round === 1);
  const dd = diffDays(st.profile.start, today), dayTxt = dd >= 0 ? `dia ${dd + 1} da virada` : dd === -1 ? 'a virada começa amanhã' : `a virada começa em ${-dd} dias`;
  // Avisos do dia vão para dentro do cartão do treino, em texto (o botão do treino fica na primeira tela).
  const notes = suggestions(st, today).map(s => `<p class="small${s.hi ? '' : ' muted'}">${esc(s.t)}</p>${s.act ? `<div><button class="btn" data-act="sug:${s.id}">${esc(s.act)}</button></div>` : ''}`).join('');
  const habDay = HABITS[Math.floor(parseKey(today).getTime() / 864e5) % HABITS.length]; // hábito do dia: gira um por dia
  const habRow = ([id, n, d]) => `<label class="check"><input type="checkbox" data-hab="${id}" ${day.hab && day.hab[id] ? 'checked' : ''}><span><b>${n}</b><br><span class="muted small">${d}</span></span></label>`;
  const rec = recovery(st, today);
  const startTxt = `Fazer ${W.n} · ${Math.round(sess.total / 60)} min`;
  // Placar do dia, um estado por vez: antes da virada, treino feito, falta justificada, descanso, dia de treino.
  // Descanso e falta justificada contam os itens de descanso ativo; treino mostra os minutos (enche quando termina).
  const pre = dd < 0 && !doneToday, exc = !pre && !doneToday && st.excused.includes(today);
  const restDay = !planned && !doneToday && !pre, offDay = !planned || doneToday, rWalk = !!(day.rest && day.rest.walk), rMob = !!(day.rest && day.rest.mob), rN = rWalk + rMob;
  const ssT = sessionsOn(st, today), minT = ssT.reduce((a, x) => a + (x.min || 0), 0), wT = ssT.length && WORKOUTS[ssT[0].w] ? WORKOUTS[ssT[0].w].n : 'Treino';
  const dayLine = `${esc(longDate(today))} · Semana ${weekN}${streak ? ` · ${streak} ${streak === 1 ? 'semana cumprida' : 'semanas cumpridas'} seguidas` : ''}${dd < 0 ? ' · ' + dayTxt : ''}`;
  const recHtml = rec ? `<section class="stack" style="gap:8px" aria-labelledby="h-rec"><h2 id="h-rec">Para hoje</h2>
    <ul class="prose" style="padding-left:20px;margin:0">${rec.tips.slice(0, 2).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${rec.tips.length > 2 ? `<details class="more"><summary><h2>Mais orientações</h2></summary><ul class="prose" style="padding-left:20px;margin:12px 0 0">${rec.tips.slice(2).map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
    ${rec.alert ? `<div class="note hi"><p>${esc(rec.alert)}</p></div>` : ''}
    <p class="muted small">Orientação geral, não substitui nutricionista.</p></section>` : '';
  const plHoje = pre
    ? `<h1 class="pl-k">A virada começa em</h1>${placarN(-dd, -dd === 1 ? 'dia' : 'dias', null, false, `${-dd} ${-dd === 1 ? 'dia' : 'dias'}`)}
      <p class="pl-t">O primeiro treino é ${esc(W.n)}, de ${Math.round(sess.total / 60)} minutos.</p>`
    : restDay
    ? `<h1 class="pl-k">${exc ? 'Falta justificada' : 'Descanso ativo'}</h1>${placarN(rN, 'de 2', rN * 50, false, `${rN} de 2 feitos`)}
      <p class="pl-t">${exc ? 'Não conta como falta. ' + (rN === 2 ? 'Descanso ativo feito.' : 'Se der, mexa leve; não precisa suar.')
        : rN === 2 ? 'Descanso ativo feito.' : (rN ? (rWalk ? 'Falta o alongamento.' : 'Falta a caminhada.') + ' ' : '') + 'Mexer leve ajuda; não precisa suar.'}</p>`
    : doneToday
    ? `<h1 class="pl-k">Treino de hoje · ${esc(wT)}</h1>${minT ? placarN(minT, 'min', 100, false, `${minT} minutos de treino feitos`) : placarN('Feito', '', 100, true, 'Treino feito')}<p class="pl-t">Treino feito.</p>`
    : `<h1 class="pl-k">Treino de hoje · ${esc(W.n)}</h1>${placarN(Math.round(sess.total / 60), 'min', 0, false, `${Math.round(sess.total / 60)} minutos de treino`)}
      <p class="pl-t">${esc(W.sub)}. ${works.length} exercícios.</p>`;
  const weekDays = [0, 1, 2, 3, 4, 5, 6].map(i => { const k = addDays(ws, i), s = dayState(st, k, today);
    return `<button class="day ${s === 'done' ? 'done' : s === 'miss' ? 'miss' : s === 'plan' || s === 'ok' ? 'plan' : ''}${k === today ? ' today' : ''}" data-act="day:${k}" aria-label="${longDate(k)}"><span>${DOW[i]}</span><b>${parseKey(k).getDate()}</b></button>`; }).join('');
  const med = st.profile.health && st.sessions.length < (st.profile.healthAt || 0) + 3 ? `<div class="note hi"><p><b>Você marcou um item de saúde.</b> ${st.profile.healthAt ? '' : 'O plano começou no nível mais fácil. '}Fale com um médico antes de aumentar o esforço e pare se sentir dor no peito, tontura ou falta de ar fora do normal.</p></div>` : '';
  const sat = weekday(today) === 6 && st.profile.food.dif.includes('fds') ? `<div class="note"><p>Sábado: a pizza ou o hambúrguer estão no plano. <a href="#comida">Veja como encaixar</a>.</p></div>` : '';
  return `
  <section class="placar">${plHoje}
    ${restDay ? `<div><label class="check"><input type="checkbox" data-rest="walk" ${rWalk ? 'checked' : ''}><span><b>Caminhada ao ar livre</b><br><span class="muted small">20 a 30 minutos, em ritmo de conversa. Conta 20 min nos seus minutos da semana.</span></span></label>
    <label class="check"><input type="checkbox" data-rest="mob" ${rMob ? 'checked' : ''}><span><b>Alongamento leve</b><br><span class="muted small">5 a 10 minutos: quadril, costas e ombros, sem forçar.</span></span></label></div>` : ''}
    <p class="muted small">${dayLine}</p>
  </section>
  ${sat || med ? `<div class="stack">${med}${sat}</div>` : ''}
  ${offDay ? recHtml : ''}
  <section class="today" aria-label="${doneToday ? 'Próximo treino' : planned ? 'Treino de hoje' : 'Próximo treino'}">
    <div class="hero-fig" data-fig="${works[0].ex}"></div>
    <div class="today-info">
      ${doneToday || !planned ? '<p class="eyebrow">Próximo treino</p>' : ''}
      ${offDay ? `<div><h2 class="display today-name">${W.n}</h2><p class="muted">${W.sub}</p></div>` : ''}
      <div class="today-meta">${offDay ? `<span><b data-count>${Math.round(sess.total / 60)}</b>min</span>` : ''}<span><b>${ROUNDS}</b>rodadas</span><span><b>${pT.work}s</b>de esforço</span><span><b>${pT.rest}s</b>de pausa</span></div>
      ${notes}
      ${doneToday ? '' : `<button class="btn primary big start-in" data-act="start">${startTxt}</button>`}
      <div class="wrap"><button class="btn" data-act="short">Versão de 7 min</button><button class="btn ghost" data-act="pausa">Pausa ativa de 2 min</button></div>
      <p class="muted small">Esforço ${pT.rpe}.${sess.ret ? ' Ritmo de retomada.' : ''} Gasto estimado: uns ${kcal10(workoutKcal(st, sess.items))} kcal além de ficar parado.</p>
    </div>
  </section>
  ${offDay ? '' : recHtml}
  <section class="stack" style="gap:0"><h2 style="padding-bottom:4px">${works.length} exercícios</h2>
    <div class="exlist">${works.map(i => { const lad = LADDERS[i.pat], lv = lad.indexOf(ALT_OF[i.ex] || i.ex) + 1;
      return `<div class="row top"><span>${esc(LIB[i.ex].n)}</span><span class="lv num">${PAT_NAME[i.pat]}, nível ${lv} de ${lad.length}</span></div>`; }).join('')}</div>
  </section>
  <section class="stack" style="gap:0"><h2 style="padding-bottom:4px">Hábito do dia</h2>${habRow(habDay)}</section>
  <details id="hoje-mais" class="more"${UI.hojeMais ? ' open' : ''}><summary><h2>Semana, hábitos, passos e pausas</h2><span class="pill num" role="img" aria-label="${habitScore(day)} de ${HABITS.length} hábitos feitos">${habitScore(day)}/${HABITS.length}</span></summary>
  <div class="stack" style="gap:36px;padding-top:20px">
  <section class="stack">
    <div class="row" style="border:0;padding:0"><h2>Esta semana</h2><a href="#agenda" class="btn ghost">Ver agenda</a></div>
    <div class="week">${weekDays}</div>
    <div class="stack" style="gap:6px"><div class="row" style="padding:0;flex-wrap:wrap;gap:2px 12px"><span class="small"><b class="num" data-count>${mins}</b> de 150 min ativos</span><span class="small muted">treinos + caminhadas + pausas</span></div>
      <div class="meter"><i style="width:${Math.min(100, mins / 1.5)}%"></i></div></div>
  </section>
  <section class="grid2">
    <div class="stack">
      <h2>Movimento de hoje</h2>
      <label class="field">Passos <span class="muted" style="font-weight:500">meta de hoje: ${fmtInt(stepT)}</span>
        <input id="in-steps" type="number" inputmode="numeric" min="0" max="80000" placeholder="veja no celular" value="${day.steps || ''}"></label>
      <div class="meter acc"><i style="width:${Math.min(100, (day.steps || 0) / stepT * 100)}%"></i></div>
      ${day.steps ? `<p class="muted small">${kcalTxt(st, day.steps)}</p>` : ''}
      <label class="field">Caminhada (minutos)<input id="in-walk" type="number" inputmode="numeric" min="0" max="600" value="${day.walk || ''}"></label>
      <div class="row"><span>Pausas ativas hoje <span class="muted small">(2 min cada)</span></span>
        <span class="wrap" style="align-items:center"><button class="btn" data-act="brk:-1" aria-label="Menos uma pausa">−</button><b class="num" style="min-width:2ch;text-align:center">${day.breaks || 0}</b><button class="btn" data-act="brk:1" aria-label="Mais uma pausa">+</button></span></div>
      <p class="muted small">Passa horas na cadeira? Levante a cada 30 a 60 minutos e caminhe 2 minutos. O alarme do celular ajuda.</p>
    </div>
    <div class="stack" style="gap:0">
      <div class="row" style="border:0;padding-block:0 8px"><h2>Hábitos de hoje</h2><span class="pill num">${habitScore(day)}/${HABITS.length}</span></div>
      ${HABITS.filter(h => h !== habDay).map(habRow).join('')}
      <h2 style="padding:20px 0 4px">Fora do plano hoje</h2>
      <p class="muted small" style="padding-bottom:4px">O app usa isso para ajustar os próximos dias.</p>
      ${BAD.map(b => badRow(b, today, day)).join('')}
    </div>
  </section>
  </div></details>
  ${st.why ? `<p class="why">“${esc(st.why)}”</p>` : `<p class="muted small">Dica: escreva em Jornada o seu porquê. Ele aparece aqui nos dias difíceis.</p>`}
  ${planned && !doneToday ? `<button class="btn primary big dock" data-act="start">${startTxt}</button>` : ''}`;
}

// Placar: o número grande que abre a tela (Archivo 800 condensada). O enchimento de baixo para cima (--p, 0 a 100) mostra o quanto da meta já foi.
// lbl = o que o leitor de tela fala no lugar do número (ex.: "2 de 3 treinos"). O rótulo pequeno em cima é o h1 da tela (.pl-k).
const placarN = (n, de, p, sm, lbl) => `<div class="pl-n" role="img" aria-label="${lbl}"><span class="display ${p === null ? 'fixo' : 'gauge'}${sm ? ' sm' : ''}"${p === null ? '' : ` style="--p:${Math.max(0, Math.min(100, Math.round(p)))}%"`}>${n}</span><span class="display of">${de}</span></div>`;

// ---------- Agenda ----------
function viewAgenda(st) {
  const today = todayKey();
  if (!UI.cal) UI.cal = today.slice(0, 7);
  const ws0 = weekStart(today), wk = weekStats(st, ws0, today), faltam = Math.max(0, wk.planned - wk.done);
  const wkTxt = !wk.planned ? 'Sem treino planejado nesta semana.' : !faltam ? 'Semana cumprida.' : `${faltam === 1 ? 'Falta' : 'Faltam'} ${faltam} nesta semana. Faltar adia a fase; não pune.`;
  const sq = [0, 1, 2, 3, 4, 5, 6].map(i => { const k = addDays(ws0, i), s = dayState(st, k, today);
    const cls = s === 'done' ? 'done' : s === 'miss' || s === 'exc' ? 'miss' : s === 'plan' ? '' : 'rest';
    return `<button class="${cls}${k === today ? ' now' : ''}" data-act="day:${k}" aria-label="${longDate(k)}${k === today ? ', hoje' : ''}${s === 'done' ? ', treino feito' : s === 'miss' ? ', sem treino' : s === 'exc' ? ', falta justificada' : s === 'plan' ? ', treino planejado' : ''}"><small>${DOW[i]}</small><span class="display">${parseKey(k).getDate()}</span></button>`; }).join('');
  const [y, m] = UI.cal.split('-').map(Number), first = keyOf(new Date(y, m - 1, 1, 12));
  let k = weekStart(first); const cells = [];
  for (let i = 0; i < 42; i++) {
    const inM = k.slice(0, 7) === UI.cal, s = dayState(st, k, today);
    const cls = [inM ? '' : 'out', s === 'done' ? 'done' : s === 'miss' ? 'miss' : s === 'exc' ? 'exc' : s === 'plan' ? 'plan' : '', k === today ? 'today' : ''].join(' ');
    cells.push(`<button class="${cls}" data-act="day:${k}" aria-label="${longDate(k)}${s === 'done' ? ', treino feito' : s === 'miss' ? ', sem treino' : ''}"><span class="num">${parseKey(k).getDate()}</span></button>`);
    k = addDays(k, 1);
    if (i % 7 === 6 && i >= 27 && k.slice(0, 7) !== UI.cal) break;
  }
  const inMonth = st.sessions.filter(s => s.d.slice(0, 7) === UI.cal).sort((a, b) => a.d < b.d ? 1 : -1);
  const ad = adherence(st, today, 4);
  return `
  <section class="placar">
    <h1 class="pl-k">Treinos desta semana</h1>
    ${wk.planned ? placarN(wk.done, `de ${wk.planned}`, wk.done / wk.planned * 100, false, `${wk.done} de ${wk.planned} treinos`) : placarN('Folga', '', 0, true, 'Folga: semana sem treino planejado')}
    <p class="pl-t">${wkTxt}</p>
    <p class="muted small">${weekMinutes(st, ws0)} min ativos${streakWeeks(st, today) ? ` · ${streakWeeks(st, today)} ${streakWeeks(st, today) === 1 ? 'semana cumprida seguida' : 'semanas cumpridas seguidas'}` : ''}</p>
    <div class="sq">${sq}</div>
    <p class="muted small">Toque num dia para marcar um treino feito fora do app, desmarcar ou justificar uma falta.</p>
  </section>
  <section class="stack"><h2>Últimos 7 dias</h2>
    <div>${[0, 1, 2, 3, 4, 5, 6].map(i => addDays(today, -i)).filter(k => k >= st.profile.start).map(k => { const d = st.days[k] || {}, bad = badList(d);
      return `<button class="row rowbtn" data-act="day:${k}"><span>${esc(longDate(k))}<span class="sub muted small">${d.steps ? fmtInt(d.steps) + ' passos · uns ' + kcal10(stepKcal(st, d.steps)) + ' kcal' : 'sem passos'} · ${habitScore(d)}/${HABITS.length} hábitos${bad.length ? ' · ' + bad.length + ' fora do plano' : ''}</span></span><span class="chev" aria-hidden="true"></span></button>`; }).join('') || '<p class="muted">Os dias aparecem aqui a partir do início da virada.</p>'}</div>
  </section>
  <details id="agenda-mes" class="more"${UI.agendaMes ? ' open' : ''}><summary><h2>Mês</h2><span class="pill num" role="img" aria-label="${inMonth.length} treinos neste mês">${inMonth.length}</span></summary>
  <div class="stack" style="padding-top:12px">
    <p class="muted small">${ad === null ? 'Adesão: ainda sem semanas completas.' : `Adesão de ${Math.round(ad * 100)}% nas últimas 4 semanas.`}</p>
    <div class="row" style="padding:0">
      <button class="btn ghost" data-act="cal:-1" aria-label="Mês anterior">‹</button>
      <h3 style="text-transform:capitalize">${MONTHS[m - 1]} ${y}</h3>
      <button class="btn ghost" data-act="cal:1" aria-label="Próximo mês">›</button>
    </div>
    <div class="cal">${DOW.map(d => `<span class="h">${d}</span>`).join('')}${cells.join('')}</div>
    <div class="legend"><span><i style="background:var(--accent)"></i>feito</span><span><i style="box-shadow:inset 0 0 0 2px var(--muted)"></i>sem treino</span><span><i style="box-shadow:inset 0 0 0 2px var(--line)"></i>planejado</span></div>
    ${inMonth.length ? `<div>${inMonth.map(s => `<div class="row"><span>${esc(longDate(s.d))}<span class="sub muted small">${WORKOUTS[s.w] ? WORKOUTS[s.w].n : 'Treino'}${s.short ? ' (7 min)' : ''} · ${s.min} min${s.r ? ' · ' + ratingName[s.r] : ''}${s.manual ? ' · marcado à mão' : ''}</span></span></div>`).join('')}</div>` : '<p class="muted">Nenhum treino neste mês ainda. O primeiro é o mais importante.</p>'}
  </div></details>`;
}
function sheetDay(st, k) {
  const today = todayKey(), ss = sessionsOn(st, k), s = dayState(st, k, today), d = st.days[k] || {}, planned = isPlanned(st, k) || st.excused.includes(k);
  const future = k > today;
  return `<div class="row" style="border:0;padding:0"><h2 id="sheet-title" class="cap1">${esc(longDate(k))}</h2><button class="icon-btn" data-close aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <p class="muted">${s === 'done' ? 'Treino feito.' : s === 'miss' ? 'Era dia de treino e ficou sem.' : s === 'exc' ? 'Falta justificada: não conta como falta.' : planned ? (future ? 'Dia de treino planejado.' : 'Dia de treino.') : 'Dia de descanso.'}</p>
    ${ss.map((x, i) => `<div class="row"><span>${WORKOUTS[x.w] ? WORKOUTS[x.w].n : 'Treino'} · ${x.min} min${x.r ? ' · ' + ratingName[x.r] : ''}${x.mood ? ' · ' + moodName[x.mood] : ''}</span><button class="btn" data-act="unmark:${k}:${i}">Desmarcar</button></div>`).join('')}
    ${!future && !ss.length ? `<div class="stack"><h3>Marcar treino feito</h3><div class="wrap">${rotationOf(st).map(w => `<button class="chip" data-act="mark:${k}:${w}">${WORKOUTS[w].n}</button>`).join('')}<button class="chip" data-act="mark:${k}:X">Outro (caminhada longa, esporte)</button></div></div>` : ''}
    ${planned && !ss.length ? `<button class="btn" data-act="exc:${k}">${st.excused.includes(k) ? 'Tirar justificativa' : 'Justificar falta (doença, viagem)'}</button>` : ''}
    ${future ? '' : `<label class="field">Passos <span class="muted" style="font-weight:500">meta: ${fmtInt(stepsTarget(st, k))}</span><input id="sh-steps" data-sday="${k}" type="number" inputmode="numeric" min="0" max="80000" placeholder="veja no celular" value="${d.steps || ''}"></label>
    <p class="muted small" id="sh-kcal">${kcalTxt(st, d.steps)}</p>
    <details class="more"><summary><h3>Hábitos</h3><span class="pill num cnt" role="img" aria-label="${habitScore(d)} de ${HABITS.length} hábitos">${habitScore(d)}/${HABITS.length}</span></summary>${HABITS.map(h => habRowDay(h, k, d)).join('')}</details>
    <details class="more"><summary><h3>Fora do plano</h3><span class="pill num cnt" role="img" aria-label="${badList(d).length} marcados">${badList(d).length}</span></summary>${BAD.map(b => badRow(b, k, d)).join('')}</details>`}`;
}

// ---------- Jornada ----------
function weightChart(st) {
  const ws = st.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1), p = st.profile;
  const W = innerWidth < 560 ? 360 : 640, H = 250, L = 46, R = 14, T = 14, B = 30;
  const end = [ws.length ? ws[ws.length - 1].d : p.start, addDays(p.start, 84)].sort()[1];
  const span = Math.max(1, diffDays(p.start, end));
  const ms = milestones(p);
  const kgs = ws.map(w => w.kg).concat([p.w0]);
  let lo = Math.floor(Math.min(...kgs, p.w0 * 0.9) - 1), hi = Math.ceil(Math.max(...kgs) + 1);
  if (hi - lo < 6) lo = hi - 6;
  const X = k => L + (W - L - R) * diffDays(p.start, k) / span, Y = kg => T + (H - T - B) * (hi - kg) / (hi - lo);
  let g = '';
  for (let v = Math.ceil(lo / 2) * 2; v <= hi; v += 2) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  for (let wk = 0; wk <= span / 7; wk += W < 500 ? 4 : 2) { const k = addDays(p.start, wk * 7), d = parseKey(k); g += `<text x="${X(k)}" y="${H - 8}" text-anchor="middle">${d.getDate()}/${d.getMonth() + 1}</text>`; }
  for (const m of ms) if (m.kg > lo && m.kg < hi && m.id !== 'kg1') g += `<line x1="${L}" x2="${W - R}" y1="${Y(m.kg)}" y2="${Y(m.kg)}" stroke="var(--strong)" stroke-dasharray="4 5" stroke-width="1.5"/><text x="${W - R}" y="${Y(m.kg) - 5}" text-anchor="end" style="fill:var(--strong)">${m.id === 'bmi30' ? 'IMC 30' : m.id === 'p5' ? '−5%' : m.id === 'p10' ? '−10%' : 'IMC 25'} · ${fmt1(m.kg)}</text>`;
  const projEnd = addDays(p.start, span);
  g += `<line x1="${X(p.start)}" y1="${Y(p.w0)}" x2="${X(projEnd)}" y2="${Y(p.w0 - 0.5 * span / 7)}" stroke="var(--muted)" stroke-dasharray="2 4" stroke-width="1.5"/>`;
  if (ws.length) {
    const avg = ws.map((w, i) => { const s = ws.slice(Math.max(0, i - 2), i + 1); return [X(w.d), Y(s.reduce((a, b) => a + b.kg, 0) / s.length)]; });
    g += `<path class="ln" pathLength="1" d="M${avg.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}" fill="none" stroke="var(--fg)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    g += ws.map((w, i) => `<circle${i === ws.length - 1 ? ' class="last"' : ''} cx="${X(w.d).toFixed(1)}" cy="${Y(w.kg).toFixed(1)}" r="${i === ws.length - 1 ? 6 : 3.5}" fill="${i === ws.length - 1 ? 'var(--accent)' : 'var(--fg)'}"/>`).join('');
  }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico do peso ao longo das semanas">${g}</svg>
    <p class="muted small">Linha cheia: média das 3 últimas pesagens. Pontilhado cinza: ritmo de 0,5 kg por semana. Tracejados: marcos.</p>`;
}
// Progresso: no celular, tocar na barra mostra o detalhe dela embaixo; tocar de novo volta ao total do período.
const PROG_PER = [['sem', 'Semana'], ['mes', 'Mês'], ['sem6', 'Semestre'], ['ano', 'Ano']];
function progressPanel(st) {
  const P = UI.prog, today = todayKey(), bars = progressBars(st, P.per, P.off, today), f = bars[0].a, l = bars[bars.length - 1].b;
  const dm = k => { const d = parseKey(k); return d.getDate() + '/' + (d.getMonth() + 1); };
  const title = P.per === 'sem' ? dm(f) + ' a ' + dm(l) : P.per === 'mes' ? MONTHS[parseKey(f).getMonth()] + ' ' + parseKey(f).getFullYear() : MONTHS[parseKey(f).getMonth()].slice(0, 3) + '/' + parseKey(f).getFullYear() + ' a ' + MONTHS[parseKey(l).getMonth()].slice(0, 3) + '/' + parseKey(l).getFullYear();
  const sel = bars[P.sel] || null, tot = sel || { a: f, b: l, n: bars.reduce((t, b) => t + b.n, 0), min: bars.reduce((t, b) => t + b.min, 0), hab: bars.reduce((t, b) => t + b.hab, 0), kg: null };
  const kgs = st.weights.filter(w => w.d >= tot.a && w.d <= tot.b).sort((a, b) => a.d < b.d ? -1 : 1);
  const kgTxt = kgs.length ? fmt1(kgs.reduce((t, w) => t + w.kg, 0) / kgs.length) + ' kg' + (kgs.length > 1 ? ' (' + (kgs[kgs.length - 1].kg <= kgs[0].kg ? '−' : '+') + fmt1(Math.abs(kgs[kgs.length - 1].kg - kgs[0].kg)) + ')' : '') : '—';
  const mx = Math.max(1, ...bars.map(b => b.n)), ss = st.sessions.filter(x => x.d >= tot.a && x.d <= tot.b).sort((a, b) => a.d < b.d ? 1 : -1);
  const col = (b, i) => `<button class="pbar${i === P.sel ? ' on' : ''}${b.n ? '' : ' zero'}" data-act="prog-sel:${i}" aria-pressed="${i === P.sel}" aria-label="${b.rot}: ${b.n} treinos, ${b.min} minutos"><b class="num">${b.n || ''}</b><i style="height:${Math.max(b.n ? 8 : 3, Math.round(b.n / mx * 100))}%"></i><span>${b.rot}</span></button>`;
  const lbl = sel ? (P.per === 'sem' ? longDate(sel.a) : P.per === 'mes' ? dm(sel.a) + ' a ' + dm(sel.b) : MONTHS[parseKey(sel.a).getMonth()] + ' ' + parseKey(sel.a).getFullYear()) : 'Total do período';
  return `<section class="stack"><h2>Progresso</h2>
    <div class="seg" role="group" aria-label="Período">${PROG_PER.map(([v, n]) => `<button aria-pressed="${P.per === v}" data-act="prog-per:${v}">${n}</button>`).join('')}</div>
    <div class="row" style="border:0;padding:0"><button class="btn ghost" data-act="prog-off:-1" aria-label="Período anterior">‹</button><b style="text-transform:capitalize">${esc(title)}</b><button class="btn ghost" data-act="prog-off:1" aria-label="Próximo período"${P.off >= 0 ? ' disabled' : ''}>›</button></div>
    <div class="pbars" data-n="${bars.length}">${bars.map(col).join('')}</div>
    <p class="muted small">${sel ? 'Toque de novo na barra para voltar ao total.' : 'Toque numa barra para ver o detalhe. Número em cima = treinos.'}</p>
    <div class="pdet"><p class="eyebrow"${sel ? ' style="text-transform:capitalize"' : ''}>${esc(lbl)}</p>
      <div class="stats"><div class="stat"><span class="v">${tot.n}</span><span class="k">treinos</span></div><div class="stat"><span class="v">${tot.min}</span><span class="k">minutos</span></div><div class="stat"><span class="v">${tot.hab}</span><span class="k">hábitos marcados</span></div><div class="stat"><span class="v" style="font-size:26px">${kgTxt}</span><span class="k">peso médio${kgs.length > 1 ? ' (variação)' : ''}</span></div></div>
      ${ss.length ? ss.slice(0, 12).map(x => `<div class="row"><span>${esc(longDate(x.d))}<span class="sub muted small">${WORKOUTS[x.w] ? WORKOUTS[x.w].n : 'Treino'}${x.short ? ' (7 min)' : ''} · ${x.min} min${x.r ? ' · ' + ratingName[x.r] : ''}</span></span></div>`).join('') + (ss.length > 12 ? `<p class="muted small">e mais ${ss.length - 12} treinos</p>` : '') : '<p class="muted">Nenhum treino neste trecho.</p>'}
    </div></section>`;
}
function viewJornada(st) {
  const today = todayKey(), p = st.profile, kg = latestWeight(st), ws = st.weights.slice().sort((a, b) => a.d < b.d ? 1 : -1);
  const inPh = st.sessions.filter(s => s.ph === st.phase.n && !s.short).length;
  const moods = st.sessions.filter(s => s.mood).slice(-10), mood = moods.length ? moods.reduce((a, b) => a + b.mood, 0) / moods.length : 0;
  const waist = st.weights.filter(w => w.cm).sort((a, b) => a.d < b.d ? -1 : 1);
  const nxt = milestones(p).filter(m => kg > m.kg).sort((a, b) => b.kg - a.kg)[0]; // maior marco ainda não alcançado
  const jp = nxt ? (p.w0 > nxt.kg ? Math.max(0, Math.min(100, Math.round((p.w0 - kg) / (p.w0 - nxt.kg) * 100))) : 0) : 100; // % do caminho do início até o próximo marco
  const phases = PHASES.map((ph, i) => { const n = i + 1, cur = n === st.phase.n;
    const pct = n < st.phase.n ? 100 : cur ? (ph.min ? Math.min(100, inPh / ph.min * 100) : 100) : 0;
    return `<div class="phase${cur ? ' cur' : ''}"><div class="bar"><i style="width:${pct}%"></i></div><b>${n}. ${ph.n}</b><span class="muted">${cur ? (ph.min ? `${Math.min(inPh, ph.min)} de ${ph.min} treinos` : 'fase aberta') : n < st.phase.n ? 'concluída' : ph.weeks ? ph.weeks + ' semanas' : 'semana 9+'}</span></div>`; }).join('');
  return `
  <section class="placar">
    <h1 class="pl-k">Peso atual</h1>
    ${placarN(fmt1(kg), 'kg', jp, true, `${fmt1(kg)} quilos`)}
    <p class="pl-t">${nxt ? `Próximo marco: ${esc(nxt.n)}, ${fmt1(nxt.kg)} kg. Faltam ${fmt1(kg - nxt.kg)} kg.` : 'Você passou por todos os marcos.'}</p>
    <p class="muted small">${nxt ? `O número enche conforme você chega no marco: ${jp}% do caminho.` : 'O número cheio quer dizer todos os marcos alcançados.'}</p>
  </section>
  <section class="stack"><h2>Sua virada, semana a semana</h2>
    <div class="phases">${phases}</div>
    <p class="muted">${esc(PHASES[st.phase.n - 1].d)} A fase muda quando passam as semanas mínimas <b>e</b> você completa os treinos.</p>
  </section>
  <section class="stats">
    <div class="stat"><span class="v" data-count>${Math.abs(p.w0 - kg) < .05 ? '0,0' : (kg < p.w0 ? '−' : '+') + fmt1(Math.abs(p.w0 - kg))} kg</span><span class="k">desde o início</span></div>
    <div class="stat"><span class="v" data-count>${fmt1(bmi(kg, p.h))}</span><span class="k">IMC</span></div>
    <div class="stat"><span class="v" data-count>${st.sessions.length}</span><span class="k">treinos feitos</span></div>
    ${waist.length ? `<div class="stat"><span class="v">${fmt1(waist[waist.length - 1].cm)} cm</span><span class="k">cintura${waist.length > 1 ? ` (${fmt1(waist[waist.length - 1].cm - waist[0].cm)} cm)` : ''}</span></div>` : ''}
    ${mood ? `<div class="stat"><span class="v">${moodName[Math.round(mood)]}</span><span class="k">como você sai dos treinos</span></div>` : ''}
  </section>
  ${progressPanel(st)}
  <section class="stack"><h2>Peso</h2>${weightChart(st)}
    <form id="f-weight" class="stack" style="gap:12px">
      <div class="wrap" style="align-items:flex-end;flex-wrap:nowrap">
        <label class="field" style="flex:1">Peso (kg)<input id="w-kg" type="number" inputmode="decimal" step="0.1" min="40" max="250" required style="font-size:28px;font-weight:800"></label>
        <button class="btn primary" type="submit">Registrar</button></div>
      <details class="more"><summary><h3>Data e cintura</h3></summary><div class="wrap" style="padding-top:12px">
        <label class="field" style="flex:1 1 140px">Data<input id="w-d" type="date" value="${today}" max="${today}"></label>
        <label class="field" style="flex:1 1 110px">Cintura (cm)<input id="w-cm" type="number" inputmode="decimal" step="0.5" min="50" max="200" placeholder="opcional"></label></div></details>
    </form>
    <p class="muted small">Cintura: fita na altura do umbigo, sem apertar. Ela costuma cair antes da balança.</p>
    <div style="max-width:640px">${ws.slice(0, 6).map(w => `<div class="row top"><span class="num" style="padding-top:10px">${esc(longDate(w.d))}</span><span class="wrap" style="align-items:flex-start;flex-wrap:nowrap;flex:none"><span class="end num" style="padding-top:10px"><b>${fmt1(w.kg)} kg</b>${w.cm ? '<span class="muted small">cintura ' + fmt1(w.cm) + ' cm</span>' : ''}</span><button class="btn ghost" data-act="delw:${w.d}" aria-label="Apagar pesagem de ${esc(longDate(w.d))}">×</button></span></div>`).join('')}</div>
  </section>
  <section class="stack"><h2>Marcos</h2>
    <div style="max-width:640px">${milestones(p).map(m => { const got = kg <= m.kg;
      return `<div class="row top"><span>${got ? '<b>✓</b> ' : ''}${esc(m.n)}</span><span class="end num"><b>${fmt1(m.kg)} kg</b><span class="muted small">${got ? 'alcançado' : 'faltam ' + fmt1(kg - m.kg) + ' kg'}</span></span></div>`; }).join('')}</div>
  </section>
  <section class="stack"><h2>Conquistas</h2>
    <div class="badges">${BADGES.map(([id, n]) => `<div class="badge${st.badges[id] ? ' got' : ''}"><span class="m">${st.badges[id] ? ICON.check : ICON.lock}</span><span>${esc(n)}</span></div>`).join('')}</div>
  </section>
  <section class="grid2">
    <div class="stack" style="gap:0"><h2 style="padding-bottom:8px">Vitórias fora da balança</h2>
      ${WINS.map((w, i) => `<label class="check"><input type="checkbox" data-win="${i}" ${st.wins[i] ? 'checked' : ''}><span>${esc(w)}</span></label>`).join('')}</div>
    <div class="stack"><h2>Meu porquê</h2>
      <p class="muted small">Por que você está fazendo isso? Uma frase. Ela aparece em Hoje.</p>
      <textarea id="in-why" maxlength="240" placeholder="Ex.: quero brincar com meus filhos sem cansar">${esc(st.why)}</textarea>
      <p class="muted small">A autoestima melhora com a frequência do treino, mais do que com a intensidade. Aparecer conta.</p></div>
  </section>`;
}

// ---------- Comida ----------
// D07: cardápio montado pelas respostas de alimentação. Cada dia tem o prato de quem come de tudo e o vegetariano;
// as gramas vêm de portions() (3-logic.js). Pratos com p: 'frango' ou 'carne' usam esse peso; 'veg' usa ovos + queijo.
const MENU = [
  { d: 'Segunda', al: [['Frango grelhado', 'frango'], ['Omelete de legumes', 'veg']], ja: [['Carne moída magra refogada com legumes', 'carne'], ['Lentilha com legumes e ovos cozidos', 'veg']],
    la: ['Iogurte natural (150 g) + 1 banana + 1 colher de aveia', 'Iogurte natural (150 g) + 1 banana + 1 colher de aveia'] },
  { d: 'Terça', al: [['Bife grelhado de patinho', 'carne'], ['Ovos cozidos com queijo minas', 'veg']], ja: [['Frango grelhado com brócolis', 'frango'], ['Fritada de abobrinha', 'veg']],
    la: ['Sanduíche de pão integral com frango desfiado ou atum', 'Sanduíche de pão integral com ovo e queijo minas'] },
  { d: 'Quarta', al: [['Frango assado ou grelhado', 'frango'], ['Omelete de espinafre', 'veg']], ja: [['Carne moída com abobrinha e cenoura', 'carne'], ['Ovos mexidos com tomate', 'veg']],
    la: ['2 ovos cozidos (100 g) + 1 fruta', '2 ovos cozidos (100 g) + 1 fruta'] },
  { d: 'Quinta', al: [['Carne magra (patinho)', 'carne'], ['Quiche sem massa de legumes', 'veg']], ja: [['Sopa de legumes com frango desfiado', 'frango'], ['Sopa de lentilha com ovo cozido', 'veg']],
    la: ['Iogurte natural (150 g) + fruta', 'Iogurte natural (150 g) + fruta'] },
  { d: 'Sexta', al: [['Proteína do prato do dia', 'frango'], ['Prato do dia sem carne, com ovo', 'veg']], ja: [['Wrap (rap10) de frango com alface e tomate', 'frango'], ['Wrap (rap10) de ovo e queijo minas', 'veg']],
    la: ['Sanduíche de pão com ovo ou frango e queijo branco', 'Sanduíche de pão com ovo e queijo branco'] },
  { d: 'Sábado', al: [['Almoço normal, caprichado em proteína', 'frango'], ['Almoço normal, caprichado em ovos e queijo', 'veg']], ja: [['Frango grelhado com salada', 'frango'], ['Omelete com salada', 'veg']],
    la: ['Iogurte natural (150 g) ou 2 ovos cozidos', 'Iogurte natural (150 g) ou 2 ovos cozidos'], sab: true },
  { d: 'Domingo', al: [['Almoço de família', 'carne'], ['Almoço de família, sem carne', 'veg']], ja: [['Ovos mexidos com salada', 'veg'], ['Ovos mexidos com salada', 'veg']],
    la: ['Fruta + iogurte natural (150 g)', 'Fruta + iogurte natural (150 g)'], dom: true },
];
// Variedade: onde comer fora, marmitas e trocas. Terceiro campo: 'm' só para quem come carne, 'v' só para vegetariano.
const FOOD = {
  fora: ['Almoço fora: o que pedir', [
    ['Self-service (quilo)', 'Comece pela salada e legumes até metade do prato. Proteína grelhada ou assada, arroz e feijão nas gramas da sua porção. No quilo, a balança ajuda a conferir. Empanados e molhos cremosos ficam de fora.'],
    ['Prato feito', 'Grelhado, arroz, feijão e salada. Troque a fritura por legumes ou mais salada. Ovo frito vale como proteína: um só.'],
    ['Japonês', 'Comece por missoshiru, sunomono e sashimi (ou legumes, se não come peixe). O arroz dos sushis conta como o arroz do dia. Hot roll, tempurá e cream cheese são exceção.'],
    ['Churrascaria', 'Salada primeiro. Prefira frango, maminha, fraldinha e picanha sem a capa de gordura. Farofa, pão de alho e queijo coalho: escolha só um.', 'm'],
    ['Buffet sem carne', 'Ovos, queijo, feijão, lentilha ou grão-de-bico como proteína, mais salada até metade do prato. Massas com molho branco e frituras são exceção.', 'v'],
    ['Padaria', 'Misto quente, pão com ovo ou omelete, com café sem açúcar. Coxinha, pastel e folhados são exceção.'],
    ['Fast-food', 'Hambúrguer simples, sem bacon e sem molho extra. Batata pequena, dividida. Refrigerante zero ou água.'],
  ]],
  marmita: ['Marmitas da semana', [
    ['Como montar', 'No domingo, cozinhe de uma vez 2 proteínas, 2 legumes e 1 carboidrato. Monte pelo prato: metade legumes, um quarto proteína, um quarto arroz, batata ou feijão, nas gramas da sua porção.'],
    ['Frango', 'Frango desfiado com tomate e cebola + abobrinha refogada + arroz e feijão.', 'm'],
    ['Carne', 'Carne moída magra com abobrinha e cenoura ralada + purê de batata.', 'm'],
    ['Strogonoff leve', 'Frango em cubos com molho de tomate e iogurte natural no lugar do creme de leite + arroz + brócolis.', 'm'],
    ['Peixe', 'Tilápia ou sardinha assada + batata-doce + vagem e cenoura cozidas.', 'm'],
    ['Lentilha', 'Lentilha com cenoura e cebola + arroz + 2 ovos cozidos + brócolis.', 'v'],
    ['Grão-de-bico', 'Grão-de-bico com legumes assados + queijo minas em cubos + salada de folhas.', 'v'],
    ['Sem carne', 'Omelete de forno com legumes picados + feijão ou grão-de-bico + salada de folhas.'],
    ['Guardar', 'Até 3 a 4 dias na geladeira; o resto da semana vai para o congelador (orientação do USDA para comida cozida). Esquente bem antes de comer.'],
  ]],
  troca: ['Trocas: escolha uma de cada', [
    ['Lanche das 16h', 'Iogurte natural + fruta · 2 ovos cozidos + fruta · sanduíche de pão integral com frango, atum ou ovo · queijo branco + fruta · leite com 1 colher de aveia e fruta.', 'm'],
    ['Lanche das 16h', 'Iogurte natural + fruta · 2 ovos cozidos + fruta · sanduíche de pão integral com ovo ou queijo · queijo branco + fruta · leite com 1 colher de aveia e fruta.', 'v'],
    ['Jantar', 'Omelete com legumes · frango grelhado com legumes · sopa de legumes com frango · wrap de frango e salada · atum com salada e grão-de-bico · peixe com legumes · a marmita que sobrou.', 'm'],
    ['Jantar', 'Omelete com legumes · fritada de abobrinha · sopa de lentilha · wrap de ovo e queijo · grão-de-bico com salada e ovo · a marmita que sobrou.', 'v'],
    ['Ceia, se der fome', 'Iogurte natural, 1 copo de leite ou 2 fatias de queijo branco.'],
    ['Doce planejado', '1 fruta, 2 quadradinhos de chocolate 70% ou gelatina zero.'],
  ]],
};
// Sem lactose: troca o nome do laticínio pela versão zero lactose. shortcut: troca por texto; se entrar laticínio novo, conferir aqui.
const lacFix = (s, on) => on ? s.replace(/(iogurte natural|iogurte|queijo minas|queijo branco|creme de leite|leite)(?! zero)/gi, '$1 zero lactose') : s;
const foodOk = (f, x) => !x[2] || (x[2] === 'v') === (f.dieta === 'veg');
const conchas = g => g < 110 ? 'meia concha média' : g < 200 ? '1 concha média cheia' : g < 280 ? '1 concha e meia' : '2 conchas médias';
// Bloco de gramas, opção A (27/11/2026): peso grande primeiro; alimento e medida caseira ao lado.
function gramRows(M, veg, meal) {
  const row = (n, u, f, m) => `<div class="gram"><span class="n">${n}${u ? `<small> ${u}</small>` : ''}</span><span><b>${f}</b><br><span class="muted small">${m}</span></span></div>`;
  const colh = (g, c) => `≈ ${Math.max(1, Math.round(g / c))} colheres de sopa cheias`;
  return (veg ? row(M.ovos, 'ovos', 'Ovos cozidos ou mexidos', `${M.ovos * MEDIDA.ovo} g`) + (M.queijo ? row(M.queijo, 'g', 'Queijo minas', `≈ ${Math.max(1, Math.round(M.queijo / MEDIDA.queijoFatia))} fatia${M.queijo > 45 ? 's' : ''} média${M.queijo > 45 ? 's' : ''}`) : '')
      : row(M.frango, 'g', 'Frango grelhado', `ou ${M.patinho} g de patinho grelhado`))
    + row(M.arroz, 'g', 'Arroz cozido', `${colh(M.arroz, MEDIDA.colherArroz)}. Ou ${M.batatadoce} g de batata-doce cozida.`)
    + (veg ? row(M.leg, 'g', 'Lentilha cozida', colh(M.leg, MEDIDA.colherLentilha)) : row(M.leg, 'g', 'Feijão', `≈ ${conchas(M.leg)}`))
    + (meal === 'almoco' ? row(MEDIDA.colherAzeite, 'g', 'Azeite na salada', '1 colher de sopa nivelada') : '')
    + `<div class="gram"><span class="n soft">à vontade</span><span><b>Legumes e salada</b><br><span class="muted small">metade do prato</span></span></div>`;
}
function plateSVG() {
  return `<svg class="plate" viewBox="0 0 100 100" role="img" aria-label="Prato: metade salada e legumes, um quarto proteína, um quarto arroz e feijão">
    <circle cx="50" cy="50" r="48" fill="var(--sel)"/><path d="M50 50V4A46 46 0 0 0 50 96Z" fill="var(--ok)"/>
    <path d="M50 50V4A46 46 0 0 1 96 50Z" fill="var(--accent)"/><path d="M50 50H96A46 46 0 0 1 50 96Z" fill="var(--muted)"/></svg>`;
}
function dayMeals(st, P, M) {
  const f = st.profile.food, v = f.dieta === 'veg' ? 1 : 0, dif = f.dif, out = [];
  const pw = (meal, kind) => kind === 'veg' ? `${meal.ovos} ovos${meal.queijo ? ` + ${meal.queijo} g de queijo minas` : ''}` : kind === 'carne' ? `${meal.patinho} g` : `${meal.frango} g`;
  const A = P.meals.almoco, J = P.meals.jantar, legN = v ? 'lentilha' : 'feijão';
  const pd = (meal, kind) => kind === 'veg' ? pw(meal, kind) : kind === 'carne' ? `${meal.patinho} g de carne magra` : `${meal.frango} g de frango ou carne magra`;
  if (f.cafe !== 'pula') out.push(['Café da manhã', (f.cafe === 'casa' ? '2 ovos mexidos (100 g) + 1 fatia de pão integral + 1 fruta, ou iogurte natural (150 g) + 1 colher de aveia + fruta.'
    : 'Pão com ovo ou misto quente + café com leite sem açúcar. Coxinha, pastel e folhados ficam para exceção.') + ` Meta: cerca de ${P.meals.cafe.prot} g de proteína.`]);
  const [dish, kind] = M.al[v], base = `${dish} (${pw(A, kind)}), arroz (${A.arroz} g) e ${legN} (${A.leg} g)`;
  if (M.dom) out.push(['Almoço (família)', `Monte o prato pelo método: metade salada, um quarto proteína (${pd(A, kind)}), um quarto arroz (${A.arroz} g) e ${legN} (${A.leg} g). Repita só salada.${f.almoco === 'marmita' ? ' À tarde, prepare as marmitas da semana.' : ''}`]);
  else if (M.sab) out.push(['Almoço', `${dish}: ${pd(A, kind)}, arroz (${A.arroz} g), ${legN} (${A.leg} g) e salada à vontade. Assim você chega à noite sem fome de leão.`]);
  else out.push([{ fora: 'Almoço (fora)', marmita: 'Almoço (marmita)', casa: 'Almoço' }[f.almoco],
    f.almoco === 'fora' ? `${base}. Comece pela salada e encha metade do prato.` : f.almoco === 'marmita' ? `Marmita: ${base}. Legumes até metade do pote.` : `${base}. Salada e legumes em metade do prato.`]);
  if (!M.sab && !M.dom) out.push(['Pós-almoço', dif.includes('doce') ? 'Caminhada de 10 min. Bateu vontade de doce: 1 fruta ou 2 quadradinhos de chocolate 70%, decididos antes.' : 'Caminhada de 10 min, se der. Ajuda a glicose depois de comer.']);
  out.push(['16h', `${M.la[v]}. Meta: cerca de ${P.meals.lanche.prot} g de proteína.`]);
  if (M.sab && dif.includes('fds')) {
    out.push(['Noite livre', 'Pizza: comece por uma salada; 3 a 4 fatias, prefira sabores salgados. Hambúrguer: refrigerante zero ou água; divida a batata. Doce: divida uma sobremesa ou troque por fruta.']);
    out.push(['Depois', 'Domingo volta ao normal. Nada de jejum para “compensar”.']);
  } else { const [jd, jk] = M.ja[v]; out.push(['Jantar', `${jd} (${pw(J, jk)}) + arroz (${J.arroz} g) e ${legN} (${J.leg} g), ou só legumes no lugar ${v ? 'da lentilha' : 'do feijão'}.`]); }
  if (dif.includes('noite')) out.push(['Ceia, se der fome', 'Iogurte natural (150 g) ou 1 fatia de queijo minas (30 g). Depois, escove os dentes para “fechar a cozinha”.']);
  return out.map(([k, s]) => [k, lacFix(s, f.lac)]);
}
const TIPS = {
  doce: ['A vontade de doce depois do almoço', ['Proteína e salada no almoço seguram melhor a fome que um prato só de arroz.', 'Saia para caminhar 10 minutos logo depois. Caminhada leve depois de comer baixa a glicose.', 'Café sem açúcar, chá ou chiclete sem açúcar cortam o “fecho com doce”.', 'Se vier mesmo assim: 1 fruta ou 2 quadradinhos de chocolate 70%, decididos antes. Não deixe doce na mesa do trabalho.']],
  noite: ['À noite', ['O lanche das 16h existe para você não chegar com fome ao jantar.', 'Jantar com proteína. Depois, se bater fome, ceia: iogurte, leite ou queijo branco.', 'Escovar os dentes depois da ceia ajuda a “fechar a cozinha”.', 'Não deixe biscoito e salgadinho à vista. O que não está em casa não é beliscado.']],
  tarde: ['Fome no fim da tarde', ['Quem chega faminto ao jantar come mais. O lanche das 16h com proteína resolve a maior parte.', 'Leve de casa: ovos cozidos, iogurte ou sanduíche. Na rua, a padaria tem pão com ovo.', 'Água ao longo do dia: sede às vezes parece fome.']],
  refri: ['Refrigerante e suco', ['Suco de caixinha tem tanto açúcar quanto refrigerante; conta igual.', 'Troque por refrigerante zero, água com gás e limão ou chá gelado sem açúcar.', 'Comece pela refeição em que mais bebe, não por todas de uma vez.']],
  fds: ['Fim de semana', ['Uma refeição livre no fim de semana está no plano. Uma, não o fim de semana inteiro.', 'Chegue a ela sem fome de leão: almoço com proteína e salada.', 'No dia seguinte volta ao normal, sem jejum para compensar.']],
};
function viewComida(st) {
  const P = portions(st), t = P.t, f = st.profile.food, veg = P.veg;
  const di = UI.menuDay || weekday(todayKey());
  const tab = UI.food || (f.almoco === 'fora' ? 'fora' : 'marmita');
  const intro = `${{ pula: 'Você pula o café da manhã', casa: 'Você toma café em casa', rua: 'Você toma café na rua' }[f.cafe]}, ${{ fora: 'almoça fora', marmita: 'leva marmita', casa: 'almoça em casa' }[f.almoco]}${f.dif.includes('fds') ? ' e tem uma refeição livre no fim de semana' : ''}. O plano parte disso: muda a montagem do prato, a proteína e as porções.${veg ? ' Cardápio vegetariano, com ovo e leite.' : ''}${f.lac ? ' Laticínios na versão zero lactose.' : ''}`;
  const meal = UI.meal || 'almoco', falta = Math.max(P.meals.almoco.falta, P.meals.jantar.falta);
  const tips = f.dif.filter(k => TIPS[k]).map(k => `<div class="stack"><h2>${TIPS[k][0]}</h2><ul class="prose" style="padding-left:20px;margin:0">${TIPS[k][1].map(x => `<li>${lacFix(x, f.lac)}</li>`).join('')}</ul></div>`);
  const prt = (n, kind, g) => `<div class="row"><span>${n}</span><span class="num">≈ ${fmtInt(per(kind, g))} g</span></div>`;
  // placar: cada refeição marcada soma a proteína prevista dela; o total é o que as 4 refeições entregam (a meta do dia fica na linha abaixo)
  const doneM = (st.days[todayKey()] || {}).meal || {}, ids = Object.keys(P.meals), mName = { cafe: 'Café da manhã', almoco: 'Almoço', lanche: 'Lanche das 16h', jantar: 'Jantar' };
  const pTot = ids.reduce((a, m) => a + P.meals[m].prot, 0), pGot = ids.reduce((a, m) => a + (doneM[m] ? P.meals[m].prot : 0), 0), pNext = ids.find(m => !doneM[m]);
  const pTxt = !pGot ? 'Marque cada refeição que fizer.' : pNext ? `Faltam ${pTot - pGot} g. Próxima: ${mName[pNext].toLowerCase()}.` : `Refeições do dia feitas. Meta do dia: ${t.pMin}–${t.pMax} g; o que faltar, complete com iogurte, leite ou ovo.`;
  return `
  <section class="placar">
    <h1 class="pl-k">Proteína de hoje</h1>
    ${placarN(pGot, `de ${pTot} g`, pTot ? pGot / pTot * 100 : 0, false, `${pGot} de ${pTot} gramas`)}
    <p class="pl-t">${pTxt}</p>
    <p class="muted small">Meta do dia: ${t.pMin}–${t.pMax} g de proteína.</p>
    <div>${ids.map(m => `<label class="check"><input type="checkbox" data-meal="${m}" ${doneM[m] ? 'checked' : ''}><span><b>${mName[m]}</b></span><span class="display g">${P.meals[m].prot} g</span></label>`).join('')}</div>
  </section>
  <div class="stack">
  <p class="muted" style="max-width:68ch">${intro} <button class="linkish" data-act="cfg">Mudar em Configuração</button>.</p></div>
  <section class="grid2" style="align-items:start">
    <div class="wrap" style="gap:18px;align-items:center;flex-wrap:nowrap">${plateSVG()}
      <div class="stack" style="gap:6px"><h2>O prato</h2>
        <span class="small"><b style="color:var(--ok)">■</b> metade: salada e legumes</span>
        <span class="small"><b style="color:var(--accent)">■</b> um quarto: proteína</span>
        <span class="small"><b style="color:var(--muted)">■</b> um quarto: arroz e ${veg ? 'lentilha' : 'feijão'}</span></div></div>
    <div class="stack" style="gap:0"><h2 style="padding-bottom:6px">Sua porção em gramas</h2>
      <div class="seg" role="group" style="align-self:flex-start;margin-bottom:6px">${[['almoco', 'Almoço'], ['jantar', 'Jantar']].map(([k, n]) => `<button aria-pressed="${meal === k}" data-act="meal:${k}">${n}</button>`).join('')}</div>
      <div>${lacFix(gramRows(P.meals[meal], veg, meal), f.lac)}</div>
      <p class="muted small" style="padding-top:8px">Pesos de comida pronta. Lanche das 16h: cerca de ${P.meals.lanche.prot} g de proteína${P.meals.cafe ? `; café da manhã: cerca de ${P.meals.cafe.prot} g` : ''}.</p>
      ${falta ? `<p class="small" style="padding-top:6px">Faltam cerca de ${falta} g de proteína por refeição para a meta. Complete com iogurte, leite ou proteína em pó (veja o rótulo); vale falar com um nutricionista.</p>` : ''}</div>
  </section>
  <section class="stats">
    <div class="stat"><span class="v">${fmtInt(t.kcal)}</span><span class="k">kcal por dia, estimativa (gasto ~${fmtInt(t.tdee)} − 500${t.kcal > Math.round((t.tdee - 500) / 50) * 50 ? ", com piso de segurança" : ""})</span></div>
    <div class="stat"><span class="v">${t.pMin}–${t.pMax} g</span><span class="k">proteína por dia</span></div>
    <div class="stat"><span class="v">~${fmt1(t.agua).replace(",0", "")} L</span><span class="k">água (regra prática)</span></div>
    <div class="stat"><span class="v">${t.fib} g</span><span class="k">fibra</span></div>
  </section>
  <p class="muted small" style="max-width:68ch">Não precisa contar caloria. Se a média do peso não cair em 3 semanas, tire uns 150 kcal (cerca de 120 g de arroz cozido) ou some 2.000 passos. Proteína calculada com 1,7 a 2,0 g por kg de um peso de referência de ${fmt1(t.ref)} kg (IMC 25), prática comum em obesidade.</p>
  <details class="more"><summary><h3>Como o app chega nas gramas</h3></summary><p class="muted small" style="max-width:68ch;padding-top:10px"> ${f.cafe === 'pula' ? 'almoço 35%, lanche 20% e jantar 30% das calorias' : 'café 20%, almoço 30%, lanche 15% e jantar 25% das calorias'}; o resto fica para fruta, café e extras. No almoço e no jantar, 20% vão para óleo e salada, a proteína vem da meta e o que sobra vira 70% arroz e 30% ${veg ? 'lentilha' : 'feijão'}. É uma regra do app para dar um ponto de partida, não uma prescrição. Valores por 100 g da Tabela TACO (Unicamp); peso das colheres e conchas da tabela de medidas caseiras da Faculdade de Nutrição da UFG.</p></details>
  <section class="stack"><h2>Cardápio da semana</h2>
    <div class="daysel" role="group">${MENU.map((x, i) => `<button class="chip" aria-pressed="${i + 1 === di}" data-act="menu:${i + 1}">${x.d}</button>`).join('')}</div>
    <div>${dayMeals(st, P, MENU[di - 1]).map(([k, v]) => `<div class="meal"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
    ${f.cafe === 'pula' ? `<p class="muted small">Sem café da manhã: café preto ou chá sem açúcar à vontade. Pular essa refeição não atrapalha; o que importa é o total do dia. Se acordar com fome, 2 ovos ou um iogurte.</p>` : ''}
  </section>
  <section class="stack"><h2>Para variar</h2>
    <div class="seg" role="group">${Object.keys(FOOD).map(k => `<button aria-pressed="${tab === k}" data-act="food:${k}">${k === 'fora' ? 'Almoço fora' : k === 'marmita' ? 'Marmitas' : 'Trocas'}</button>`).join('')}</div>
    <h3>${FOOD[tab][0]}</h3>
    <div>${FOOD[tab][1].filter(x => foodOk(f, x)).map(([k, v]) => `<div class="meal"><b>${esc(k)}</b><span>${esc(lacFix(v, f.lac))}</span></div>`).join('')}</div>
  </section>
  ${tips.length ? `<section class="grid2">${tips.join('')}</section>` : ''}
  ${st.profile.fam ? `<div class="note"><p><b>Diabetes na família.</b> Histórico familiar aumenta o risco de diabetes tipo 2, por isso cortar doce faz sentido para você. No check-up, peça glicemia de jejum e hemoglobina glicada.</p></div>` : ''}
  <details class="more"><summary><h2>Quanto de proteína tem</h2></summary>
    <div style="max-width:560px;padding-top:10px">
      ${prt('1 ovo cozido (50 g)', 'ovo', 50)}
      ${veg ? '' : prt('100 g de peito de frango grelhado', 'frango', 100) + prt('100 g de patinho grelhado', 'patinho', 100) + prt('100 g de atum em conserva', 'atum', 100)}
      ${prt('1 concha média cheia de feijão (160 g)', 'feijao', 160)}
      ${prt('100 g de lentilha cozida', 'lentilha', 100)}
      ${prt('Iogurte natural (150 g)', 'iogurte', 150)}
      ${prt('1 fatia de queijo minas frescal (30 g)', 'queijo', 30)}
      ${prt('100 g de tofu', 'tofu', 100)}
      <div class="row"><span>Leite, whey, iogurte grego</span><span class="num muted">veja o rótulo</span></div>
    </div>
    <p class="muted small">Valores da Tabela TACO (Unicamp) e pesos de medidas caseiras da UFG.</p>
  </details>
  <details class="more"><summary><h2>Lista de compras base</h2></summary>
    <p class="muted" style="max-width:68ch;padding-top:10px">${lacFix(veg ? 'Ovos (3 dúzias), queijo minas, iogurte natural, leite, lentilha, grão-de-bico, feijão, tofu, pão integral, rap10, aveia, frutas da estação, folhas, tomate, cebola, cenoura, vagem, brócolis, espinafre e abobrinha, batata e batata-doce, arroz, potes de marmita, chocolate 70% (para o doce planejado).'
      : 'Ovos (2 dúzias), peito de frango, patinho moído, atum em lata, tilápia ou sardinha, iogurte natural, queijo branco, leite, pão integral, rap10, aveia, grão-de-bico, frutas da estação, folhas, tomate, cebola, cenoura, vagem, brócolis e abobrinha, batata e batata-doce, arroz, feijão, potes de marmita, chocolate 70% (para o doce planejado).', f.lac)}</p>
    <p class="muted small">Uma balança de cozinha ajuda nas primeiras semanas. Depois de pesar algumas vezes, o olho aprende.</p>
  </details>`;
}

// ---------- Saber ----------
function viewSaber(st) {
  const seg = `<div class="seg" role="group" aria-label="Parte do Saber"><button aria-pressed="${UI.saber === 'ex'}" data-act="saber:ex">Movimento</button><button aria-pressed="${UI.saber === 'musc'}" data-act="saber:musc">Músculo</button><button aria-pressed="${UI.saber === 'sci'}" data-act="saber:sci">Ciência</button></div>`;
  if (UI.saber === 'sci') return `<div class="stack">${seg}<h1>A ciência por trás do plano</h1></div>${SCIENCE(st)}`;
  const frames = `<label class="check" style="border:0"><input type="checkbox" id="in-frames" ${UI.frames ? 'checked' : ''}><span>Mostrar as posições paradas de cada movimento</span></label>`;
  const card = id => { const e = LIB[id], ok = allowed(st, id), rung = ALT_OF[id] || id, pat = Object.keys(LADDERS).find(p => LADDERS[p].includes(rung)), isCur = ok && pat && allowed(st, rung) && exFor(st, pat) === rung;
    return `<div class="libitem"><div class="libfig" data-fig="${id}"></div>
      <div class="wrap" style="align-items:center"><h3>${esc(e.n)}</h3>${isCur ? '<span class="pill hi">seu nível</span>' : ''}${!ok ? `<span class="pill">${lockWhy(st, e)}</span>` : ''}${ALT[id] || ALT_OF[id] ? `<span class="pill">reveza com ${esc(LIB[ALT[id] || ALT_OF[id]].n)}</span>` : ''}</div>
      <ul class="pl-cues small">${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>${e.seg ? `<p class="small"><b>Segurança:</b> ${esc(e.seg)}</p>` : ''}
      ${UI.frames ? `<div data-frames="${id}"></div>` : ''}</div>`; };
  if (UI.saber === 'musc') {
    const [, name, main, also] = MUSCLES.find(m => m[0] === UI.musc) || MUSCLES[0], cur = (MUSCLES.find(m => m[0] === UI.musc) || MUSCLES[0])[0];
    return `<div class="stack">${seg}<h1>Exercícios por músculo</h1>
      <p class="muted" style="max-width:68ch">Escolha o músculo. Primeiro vêm os exercícios em que ele é o principal; depois, os em que ele ajuda.</p>
      <div class="wrap">${MUSCLES.map(([k, n]) => `<button class="chip" aria-pressed="${k === cur}" data-act="musc:${k}">${n}</button>`).join('')}</div>${frames}</div>
      <section class="stack"><h2>${name}: músculo principal</h2><div class="lib">${main.map(card).join('')}</div></section>
      ${also.length ? `<section class="stack"><h2>${name}: também trabalha</h2><div class="lib">${also.map(card).join('')}</div></section>` : ''}`;
  }
  const groups = Object.entries(LADDERS).map(([pat, lad]) => `<section class="stack"><h2>${PAT_NAME[pat]}</h2><div class="lib">${lad.flatMap(id => ALT[id] ? [id, ALT[id]] : [id]).map(card).join('')}</div></section>`).join('');
  const extra = ['marcha', 'circulos', 'dobradica', 'meio_agacha', 'respira', 'flexor', 'panturrilha', 'alcance'];
  const nLib = new Set(Object.values(LADDERS).flatMap(lad => lad.flatMap(id => ALT[id] ? [id, ALT[id]] : [id])).concat(extra)).size; // os que esta tela mostra
  return `${seg}<section class="placar"><h1 class="pl-k">Biblioteca</h1>${placarN(nLib, 'movimentos', null, true, `${nLib} movimentos`)}
    <p class="pl-t">Cada padrão tem uma escada. Você começa no primeiro degrau e o app sobe ou desce conforme você avalia os treinos.</p></section>
    <div class="stack">${frames}</div>
    ${groups}
    <section class="stack"><h2>Aquecimento, volta à calma e pausas</h2><div class="lib">${extra.map(id => `<div class="libitem"><div class="libfig" data-fig="${id}"></div><h3>${esc(LIB[id].n)}</h3><ul class="pl-cues small">${LIB[id].cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>${UI.frames ? `<div data-frames="${id}"></div>` : ''}</div>`).join('')}</div></section>`;
}
const REF = (t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
// Faixas de IMC da OMS.
const bmiClass = b => b < 18.5 ? "baixo peso (abaixo de 18,5)" : b < 25 ? "peso adequado (18,5 a 24,9)" : b < 30 ? "sobrepeso (25 a 29,9)" : b < 35 ? "obesidade grau I (30 a 34,9)" : b < 40 ? "obesidade grau II (35 a 39,9)" : "obesidade grau III (40 ou mais)";
function SCIENCE(st) {
  const p = st.profile, kg = latestWeight(st), t = targets(p, kg);
  return `<div class="prose">
  <h2>Seu ponto de partida</h2>
  <p>IMC ${fmt1(bmi(kg, p.h))} (${fmt1(kg)} kg, ${p.h} cm). Pela OMS, isso é ${bmiClass(bmi(kg, p.h))}. Gasto em repouso estimado em ${fmtInt(t.tmb)} kcal pela equação de Mifflin-St Jeor, versão ${p.sex === "f" ? "feminina" : "masculina"} (${REF("Mifflin 1990", "https://doi.org/10.1093/ajcn/51.2.241")}), a mais precisa entre as comuns, mas que erra mais de 10% em parte das pessoas com obesidade (${REF('Frankenfield 2005', 'https://pubmed.ncbi.nlm.nih.gov/15883556/')}). Por isso a balança manda: se a média não cair em 3 semanas, ajuste.</p>
  <p>Fibra (${t.fib} g) e água (~${fmt1(t.agua).replace(",0", "")} L de bebida) seguem as ingestões adequadas das DRIs, que mudam por sexo e idade (${REF("fibra, DRI 2005", "https://nap.nationalacademies.org/catalog/10490")}; ${REF("água, DRI 2005", "https://nap.nationalacademies.org/catalog/10925")}). A água das DRIs é o total do dia; cerca de 80% vem de bebidas, o resto da comida.</p>
  <h2>Como o app estima as calorias gastas</h2>
  <p>Os números de gasto são estimativas, sempre contando só o que passa do que você gastaria parado. O erro pode ser de 20% ou mais, então use como ordem de grandeza. Passos: o app calcula o tamanho do seu passo pela altura (0,415 da altura para homem e 0,413 para mulher, de uma calculadora de passos, que não é estudo) e usa cerca de 0,5 kcal por kg por km, da equação de caminhada do ${REF('ACSM', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9547950')}; essa equação nasceu de dados de três homens treinados na esteira. Treino: kcal = (MET − 1) × kg × horas, com MET do ${REF('Compêndio de Atividades Físicas', 'https://pacompendium.com/conditioning-exercise')}. O Compêndio não tem valor por exercício, então cada movimento entra numa de quatro faixas (leve 2,8; moderada 3,8; circuito 5,0; vigorosa 7,5) por escolha do app. Em pessoas com obesidade, o MET comum pode superestimar o gasto em 20 a 30% (${REF('McMurray 2014', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4535334')}). Até relógios erram: nenhum de sete modelos ficou abaixo de 20% de erro (${REF('Shcherbina 2017', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5491979')}).</p>
  <h2>Por que este treino</h2>
  <ul><li>Para quem está sem treinar há anos, o ACSM indica corpo todo, 2 a 3 vezes por semana, 8 a 12 repetições, progredindo aos poucos (${REF('ACSM 2009', 'https://pubmed.ncbi.nlm.nih.gov/19204579/')}).</li>
  <li>A OMS recomenda 150 a 300 min por semana de atividade moderada e força em 2 dias ou mais (${REF('Bull et al. 2020', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/')}). Os treinos cobrem a força; caminhadas e pausas completam os minutos.</li>
  <li>Sessão curta vale: desde 2018 qualquer duração conta para a meta semanal (${REF('PAG 2018 / ACSM', 'https://acsm.org/blog-detail/acsm-blog/2019/07/09/physical-activity-decreased-risk-mortality-cardiovascular-disease-short-bouts-count')}).</li>
  <li>Sem pulos nas primeiras fases. Tendões e articulações se adaptam mais devagar que o fôlego. Isso é princípio de treino, não regra de diretriz.</li></ul>
  <h2>O que mexe na balança</h2>
  <ul><li>Só exercício perde pouco peso: menos de 150 min por semana quase não muda a balança; 150 a 250 min dão perda modesta (${REF('ACSM, Donnelly 2009', 'https://pubmed.ncbi.nlm.nih.gov/19127177/')}). Quem tira a gordura é a comida. O treino segura o músculo e dá força.</li>
  <li>Passos: o risco de morte cai até cerca de 8 a 10 mil passos por dia em adultos com menos de 60 anos (${REF('Paluch 2022', 'https://pubmed.ncbi.nlm.nih.gov/35247352/')}). A meta do app sobe 1.000 a cada 2 semanas a partir do seu começo.</li>
  <li>Interromper o tempo sentado com caminhada leve baixa a glicose e a insulina depois das refeições, mais do que só ficar em pé (${REF('Buffey 2022', 'https://pubmed.ncbi.nlm.nih.gov/35147898/')}). “A cada 30 a 60 min” é regra prática; o estudo não fixou intervalo.</li></ul>
  <h2>Proteína e dieta</h2>
  <ul><li>Para quem treina, 1,4 a 2,0 g de proteína por kg ao dia, em doses de 20 a 40 g a cada 3 a 4 horas (${REF('ISSN, Jäger 2017', 'https://pubmed.ncbi.nlm.nih.gov/28642676/')}). Com obesidade, o app usa um peso de referência (IMC 25); isso é prática clínica, não regra do ISSN.</li>
  <li>Dietas variadas (pouco carboidrato, pouca gordura) funcionam parecido; jejum intermitente não mostrou vantagem clara. Vale o déficit que você consegue manter (${REF('ISSN, Aragon 2017', 'https://pubmed.ncbi.nlm.nih.gov/28630601/')}).</li>
  <li>Base: comida de verdade no lugar de ultraprocessados, a regra de ouro do ${REF('Guia Alimentar (Ministério da Saúde, 2014)', 'https://faolex.fao.org/docs/pdf/bra214639.pdf')}.</li></ul>
  <h2>Suplementos</h2>
  <p>O Comitê Olímpico Internacional lembra que poucos suplementos têm boa evidência (cafeína, creatina, tamponantes e nitrato) e que a comida vem primeiro (${REF('COI, Maughan 2018', 'https://research.brighton.ac.uk/en/publications/ioc-consensus-statement-dietary-supplements-and-the-high-performa-2/')}). Creatina: o ISSN a considera segura em adultos saudáveis, e a revisão cita cerca de 3 g por dia como ingestão habitual benéfica, somando dieta e suplemento (${REF('Kreider 2017', 'https://pubmed.ncbi.nlm.nih.gov/28615996/')}). É opcional; vale conversar com um nutricionista.</p>
  <h2>Saúde e segurança</h2>
  <ul><li>Pelo ACSM, quem não tem sintomas nem doença conhecida pode começar exercício leve a moderado sem liberação médica (${REF('Riebe 2015', 'https://www.acsm.org/blog-detail/acsm-certified-blog/2018/02/01/exercise-preparticipation-screening-removing-barriers-initiating-exercise')}). A diretriz brasileira da SBC com a SBMEE trata da avaliação antes de começar (${REF('Diretriz SBC/SBMEE 2019', 'https://www.scielo.br/j/abc/a/ZyzdWXbWwLmYTWhJ7fGzGMF')}). Recomendação: um check-up com pressão, glicemia, hemoglobina glicada e colesterol.</li>
  <li><b>Pare e procure atendimento</b> se sentir dor ou aperto no peito, falta de ar fora do normal, tontura ou palpitação.</li></ul>
  <h2>Autoestima</h2>
  <p>O exercício melhora a imagem corporal, e a frequência pesa mais que a intensidade ou a duração (${REF('Campbell e Hausenblas 2009', 'https://archive.news.ufl.edu/articles/2009/10/uf-study-exercise-improves-body-image-for-fit-and-unfit-alike.html')}). Perder 5% a 10% do peso já melhora pressão, glicose e triglicérides (${REF('Look AHEAD, Wing 2011', 'https://pubmed.ncbi.nlm.nih.gov/21593294/')}); esse estudo é observacional e foi feito com pessoas com diabetes tipo 2.</p>
  <h2>Regras práticas (não são diretrizes)</h2>
  <ul><li>Água: cerca de ${fmt1(t.agua).replace(",0", "")} litros de bebida por dia; urina clara é o sinal.</li><li>Porções com a mão e o método do prato.</li><li>Kettlebell: ${t.kb[0]} kg para começar, ${t.kb[1]} kg se o agachamento estiver fácil.</li><li>Pesar uma vez por semana, de manhã, em jejum.</li><li>Dia corrido: a versão de 7 minutos.</li></ul>
  <h2>Como o app ajusta seu treino</h2>
  <ul><li>Depois de cada treino você diz se foi leve, na medida ou pesado (e pode ajustar exercício por exercício). Duas vezes “leve” seguidas no mesmo movimento sobe um degrau; duas vezes “pesado” desce.</li>
  <li>A fase avança com tempo mínimo <b>e</b> treinos feitos: fase 1 e 2 pedem 2 semanas e 6 treinos cada; a fase 3 pede 4 semanas e 12 treinos.</li>
  <li>Pausas: ${G_RET} dias ou mais sem treinar viram treino de retomada; ${G_DOWN} ou mais descem um degrau em tudo; ${G_RESET} ou mais voltam para a fase 1, mantendo o histórico.</li>
  <li>Duas semanas cumpridas seguidas: o app oferece mais um dia na semana. Semana fraca: sugere a versão curta.</li>
  <li>Kettlebell é desbloqueado com 12 treinos completos e 75% de adesão nas últimas 4 semanas.</li>
  <li>Falta compensada na mesma semana não conta como falta.</li></ul>
  </div>`;
}

// Motivo de um exercício estar travado (Saber).
function lockWhy(st, e) {
  if (e.kb && !st.prefs.kb) return 'precisa de kettlebell';
  if (e.hard) { const w = latestWeight(st), hk = hardKgOf(st.profile);
    return w > hk ? 'faltam ' + fmt1(w - hk) + ' kg' + (st.phase.n < 3 ? ' e a fase 3' : '') : 'fase 3'; }
  return 'fase 3';
}

// ---------- Configuração (janela da engrenagem, abas Ajustes, Áudio e Tema) ----------
const CFG_TABS = [['ajustes', 'Ajustes', '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'],
  ['audio', 'Áudio', '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11"/>'],
  ['tema', 'Tema', '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>']];
function sheetCfg(st) {
  const tab = UI.cfgTab || 'ajustes';
  return `<div class="cfg-head"><div class="row" style="border:0;padding:0"><h2 id="sheet-title">Configuração</h2><button class="icon-btn" data-close aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="seg cfg-tabs" role="tablist">${CFG_TABS.map(([id, n, ic]) => `<button role="tab" aria-selected="${tab === id}" aria-pressed="${tab === id}" data-act="cfgtab:${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>${n}</button>`).join('')}</div></div>
  ${tab === 'audio' ? cfgAudio(st.prefs) : tab === 'tema' ? cfgTema(st.prefs) : cfgAjustes(st)}
  <p class="muted small">Versão ${APP_VERSION}. Em beta: o app ainda está em testes: pode mudar e ter erros, então copie um backup de vez em quando.</p>`;
}
const segBtns = (pr, key, opts) => opts.map(([v, n]) => `<button aria-pressed="${String(pr[key]) === String(v)}" data-act="pref:${key}:${v}">${n}</button>`).join('');
const cfgAudio = pr => `<section class="stack" style="gap:0">
    <label class="check"><input type="checkbox" data-pref="voice" ${pr.voice ? 'checked' : ''}><span><b>Voz guiando o treino</b><br><span class="muted small">Fala o nome do exercício e avisa a troca de lado</span></span></label>
    <label class="check"><input type="checkbox" data-pref="beep" ${pr.beep ? 'checked' : ''}><span><b>Bipes nos 3 últimos segundos</b></span></label></section>`;
const cfgTema = pr => `<section class="stack">
    <div class="stack" style="gap:6px"><span class="small"><b>Cor</b></span><div class="seg">${segBtns(pr, 'palette', [['brasa', 'Brasa'], ['volt', 'Volt'], ['eletrico', 'Elétrico']])}</div></div>
    <div class="stack" style="gap:6px"><span class="small"><b>Tema</b></span><div class="seg">${segBtns(pr, 'theme', [['light', 'Claro'], ['dark', 'Escuro']])}</div></div>
    <div class="stack" style="gap:6px"><span class="small"><b>Movimento</b></span><div class="seg">${segBtns(pr, 'motion', [['auto', 'Automático'], ['reduce', 'Reduzir movimento']])}</div></div></section>`;
function cfgAjustes(st) {
  const p = st.profile, pr = st.prefs;
  return `<section class="stack"><h2>Perfil</h2>
    <div class="grid2" style="gap:12px">
      <label class="field">Como quer ser chamado<input id="pf-name" type="text" maxlength="24" autocomplete="given-name" placeholder="aparece na saudação" value="${esc(p.name || '')}"></label>
      <label class="field">Altura (cm)<input id="pf-h" type="number" inputmode="numeric" min="140" max="220" value="${p.h}"><span class="muted small" style="font-weight:500">Em centímetros, sem vírgula: 1,87 m = 187</span></label>
      <label class="field">Idade<input id="pf-age" type="number" inputmode="numeric" min="16" max="90" value="${p.age}"></label>
      <label class="field">Peso inicial (kg)<input id="pf-w0" type="number" inputmode="decimal" step="0.1" value="${p.w0}"></label>
      <label class="field">Início do plano<input id="pf-start" type="date" value="${p.start}"></label>
      <label class="field">Peso que libera os difíceis (kg)<input id="pf-hard" type="number" inputmode="decimal" step="0.1" min="40" max="250" value="${hardKgOf(p)}"></label>
      <label class="field">Sexo<select id="pf-sex"><option value="m"${p.sex === "f" ? "" : " selected"}>Masculino</option><option value="f"${p.sex === "f" ? " selected" : ""}>Feminino</option></select></label>
    </div>
    <label class="check" style="border:0"><input type="checkbox" id="pf-fam" ${p.fam ? "checked" : ""}><span>Diabetes na família (pais ou irmãos)</span></label></section>
  <section class="stack"><h2>Rotina e saúde</h2>
    ${routineFields('pf', p)}
    <div id="exp-confirm" class="note" hidden><div class="stack" style="gap:8px"><p>Recomeçar fase e níveis pelo novo ponto de partida? Treinos feitos, pesos e conquistas ficam guardados.</p><div class="wrap"><button class="btn primary" data-act="exp-go">Sim, recomeçar</button><button class="btn" data-act="exp-no">Não, só salvar a resposta</button></div></div></div></section>
  <section class="stack">${foodFields('pf', p.food)}</section>
  <section class="stack"><h2>Dias de treino</h2>
    <div class="wrap">${DOW.map((d, i) => `<button class="chip" aria-pressed="${p.days.includes(i + 1)}" data-act="dow:${i + 1}">${d}</button>`).join('')}</div>
    <p class="muted small">${p.days.length} dias por semana. Comece com 3; o app sugere subir quando você cumprir 2 semanas seguidas.</p></section>
  <section class="stack" style="gap:0"><h2 style="padding-bottom:8px">Treino</h2>
    <label class="check"><input type="checkbox" data-pref="kb" ${pr.kb ? 'checked' : ''}><span><b>Tenho kettlebell</b><br><span class="muted small">Libera goblet, terra, remada e avanço com kettlebell e o treino Força K (ombro, costas, braços e core), que entra no rodízio${st.badges.kb ? '' : ' (recomendado depois de conquistar em Jornada)'}</span></span></label>
    ${pr.kb ? `<label class="field" style="padding-block:10px">Peso do kettlebell (kg)<input id="pf-kb" type="number" inputmode="numeric" min="4" max="48" value="${pr.kbKg}"></label>` : ''}
    <label class="check"><input type="checkbox" data-pref="extra" ${pr.extra ? 'checked' : ''} ${st.phase.n < 4 ? 'disabled' : ''}><span><b>Rodada extra (cerca de 19 min)</b><br><span class="muted small">${st.phase.n < 4 ? 'Liberada na fase 4' : 'Uma terceira rodada no circuito'}</span></span></label>
  </section>
  <section class="stack"><h2>Seus dados</h2>
    <p class="muted small">${Store.mode === 'db' ? 'Salvos na sua conta Claude. Só você vê e eles sincronizam entre celular e computador.' : 'Salvos só neste navegador. Copie um backup de vez em quando.'}</p>
    <div class="wrap"><button class="btn" data-act="backup">Copiar backup</button><button class="btn" data-act="restore">Colar backup</button><button class="btn ghost" data-act="reset" style="color:var(--bad)">Apagar tudo</button></div>
    <textarea id="in-backup" hidden placeholder="Cole aqui o backup e toque em Restaurar"></textarea>
    <div id="backup-actions" class="wrap" hidden><button class="btn primary" data-act="restore-go">Restaurar</button></div>
    <div id="reset-confirm" class="note" hidden><div class="stack" style="gap:8px"><p>Apagar treinos, pesos e hábitos? Isso não tem volta.</p><div class="wrap"><button class="btn" data-act="reset-go" style="color:var(--bad)">Apagar de vez</button><button class="btn" data-act="reset-no">Cancelar</button></div></div></div>
  </section>`;
}

// Sem trilha "x de 5": as abas de baixo já são a navegação. Telas fora das abas (ex.: Configuração) ganham só o botão de voltar.
const trailEnd = tab => TABS.includes(tab) ? '' : `<nav class="trail-end solo" aria-label="Voltar"><a class="btn" href="#hoje">← Voltar ao início</a></nav>`;
