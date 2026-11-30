// Autoteste das regras puras: npm test
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['2-data.js', '3-logic.js'].map(f => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')).join('\n');
globalThis.require = require;
vm.runInThisContext(src + `
const assert = require('assert');
const prof = { h: 180, age: 35, w0: 100, start: '2026-11-30', freq: 3, days: [1, 3, 5] };
const fresh = () => defaultState(Object.assign({}, prof));

// 1) catálogo íntegro
for (const [p, lad] of Object.entries(LADDERS)) for (const id of lad) { assert(LIB[id], 'falta exercício ' + id); }
for (const [id, e] of Object.entries(LIB)) assert(ANIM[e.anim], 'falta animação ' + e.anim + ' de ' + id);
for (const [id] of [...WARMUP, ...COOLDOWN, ...PAUSA, ...WARM_SHORT, ...COOL_SHORT]) assert(LIB[id], 'falta ' + id);
// músculos: todo id existe e todo exercício das escadas aparece em algum músculo
const inMusc = new Set(MUSCLES.flatMap(m => m[2].concat(m[3])));
for (const id of inMusc) assert(LIB[id], 'músculo cita exercício inexistente ' + id);
for (const lad of Object.values(LADDERS)) for (const id of lad) assert(inMusc.has(id), 'sem músculo: ' + id);
for (const [a, b] of Object.entries(ALT)) { assert(LIB[a] && LIB[b], 'ALT inexistente ' + a); assert(inMusc.has(b), 'alternado sem músculo: ' + b);
  const lb = LIB[b], la = LIB[a]; assert((!lb.kb || la.kb) && (!lb.adv || la.adv) && (!lb.hard || la.hard), 'alternado mais travado que o degrau: ' + b); }
for (const w of Object.values(WORKOUTS)) for (const p of w.slots) assert(LADDERS[p], 'treino usa padrão inexistente ' + p);
// D05: os degraus da v17 ficam no mesmo índice (levels salvos) e todo degrau novo depois deles é hard
{ const V17 = { squat: 5, push: 5, bridge: 3, row: 3, plank: 3, lunge: 5, hinge: 4, back: 3, core: 3, knee: 3, box: 2, climb: 2, jack: 3, press: 2, pull: 2, curl: 2, tri: 2, kcore: 2 };
  const OLD = { squat: 'agacha_salto', push: 'flex_declinada', lunge: 'bulgaro', jack: 'burpee', row: 'remada_kb', hinge: 'swing_kb', kcore: 'mala_kb' };
  for (const [p, n] of Object.entries(V17)) { assert(LADDERS[p].length > n, 'sem nível novo: ' + p);
    if (OLD[p]) assert.strictEqual(LADDERS[p][n - 1], OLD[p], 'índice antigo mudou em ' + p);
    for (const id of LADDERS[p].slice(n)) assert(LIB[id].hard, 'nível novo sem trava: ' + id); } }
// treino K só entra no rodízio com kettlebell (D01)
{ const st = fresh(); assert.deepStrictEqual(rotationOf(st), ['A', 'B', 'C']); st.prefs.kb = true; st.rot = 3; assert.strictEqual(nextWorkout(st), 'K');
  completeSession(st, { w: 'K', min: 13, r: 'ok' }, '2026-11-30'); assert.strictEqual(nextWorkout(st), 'A'); }

// 2) duração: todo treino normal ≤ 15 min; curto ≤ 7,5 min
for (let ph = 1; ph <= 4; ph++) for (const w of Object.keys(WORKOUTS)) {
  const st = fresh(); st.phase.n = ph;
  const s = buildSession(st, { w, today: '2026-11-30' });
  assert(s.total <= 900, 'fase ' + ph + ' ' + w + ' = ' + s.total + 's');
  assert(buildSession(st, { w, short: true, today: '2026-11-30' }).total <= 450);
}
{ const st = fresh(); st.phase.n = 4; st.prefs.extra = true; const t = buildSession(st, { today: '2026-11-30' }).total; assert(t > 900 && t <= 1200, 'extra ' + t); }

// 3) datas locais
assert.strictEqual(keyOf(new Date(2026, 10, 26, 22, 30)), '2026-11-26');
assert.strictEqual(weekday('2026-11-26'), 4);
assert.strictEqual(weekStart('2026-11-26'), '2026-11-23');
assert.strictEqual(weekStart('2026-11-29'), '2026-11-23');
assert.strictEqual(diffDays('2026-12-30', '2027-01-02'), 3);

// 4) fase só avança com semanas E treinos
{ const st = fresh(); const days = ['2026-11-30','2026-12-02','2026-12-04','2026-12-07','2026-12-09','2026-12-11'];
  let up = null; for (const d of days) up = completeSession(st, { w: nextWorkout(st), min: 13, r: 'ok', ex: {} }, d).phaseUp || up;
  assert.strictEqual(up, null, 'avançou cedo');
  assert.strictEqual(completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-12-14').phaseUp, 2); }
{ const st = fresh(); for (const d of ['2026-11-30','2026-12-04','2026-12-09','2026-12-11']) completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, d);
  assert.strictEqual(completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-12-14').phaseUp, null, 'faltas deveriam adiar a fase'); }

// 5) pausas
{ const st = fresh(); completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-12-01');
  st.levels.squat = 2;
  assert.deepStrictEqual(applyGap(st, '2026-12-08'), { type: 'retomada', g: 7 }); assert.strictEqual(st.levels.squat, 2);
  assert.strictEqual(buildSession(st, { today: '2026-12-08' }).ret, true);
  assert.strictEqual(applyGap(st, '2026-12-13').type, 'down'); assert.strictEqual(st.levels.squat, 1);
  applyGap(st, '2026-12-13'); assert.strictEqual(st.levels.squat, 1, 'desceu duas vezes na mesma pausa');
  const st2 = fresh(); st2.phase = { n: 3, since: '2026-11-30' }; completeSession(st2, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-12-01');
  assert.strictEqual(applyGap(st2, '2026-12-24').type, 'reset'); assert.strictEqual(st2.phase.n, 1); }

// 6) adaptação por esforço
{ const st = fresh();
  adapt(st, { squat: 'leve' }); assert.strictEqual(st.levels.squat, 0);
  adapt(st, { squat: 'leve' }); assert.strictEqual(st.levels.squat, 1);
  adapt(st, { squat: 'pesado' }); adapt(st, { squat: 'pesado' }); assert.strictEqual(st.levels.squat, 0);
  adapt(st, { push: 'leve' }); adapt(st, { push: 'ok' }); adapt(st, { push: 'leve' }); assert.strictEqual(st.levels.push, 0);
  st.levels.squat = 2; adapt(st, { squat: 'leve' }); adapt(st, { squat: 'leve' }); assert.strictEqual(st.levels.squat, 2, 'goblet sem kettlebell');
  st.prefs.kb = true; adapt(st, { squat: 'leve' }); adapt(st, { squat: 'leve' }); assert.strictEqual(st.levels.squat, 3);
  st.prefs.kb = false; assert.strictEqual(exFor(st, 'squat'), 'agacha_pausa'); }

// 7) faltas compensadas na semana
{ const st = fresh(); completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-12-01');
  assert.strictEqual(isMissed(st, '2026-11-30', '2026-12-02'), false, 'terça compensou segunda');
  const st2 = fresh(); assert.strictEqual(isMissed(st2, '2026-11-30', '2026-12-02'), true);
  assert.strictEqual(dayState(st2, '2026-12-02', '2026-12-02'), 'plan'); }

// 8) metas de um perfil de exemplo (180 cm, 35 anos, 100 kg), conferidas à mão
{ const t = targets(prof, 100); assert.strictEqual(t.tmb, 1955); assert.strictEqual(t.kcal, 1950); assert.strictEqual(t.pMin, 140); assert.strictEqual(t.pMax, 160);
  assert.strictEqual(milestones(prof).find(m => m.id === 'bmi30').kg, 97.2); }

// 9) sequência de semanas
{ const st = fresh(); for (const d of ['2026-11-30','2026-12-02','2026-12-04','2026-12-07','2026-12-09','2026-12-11']) st.sessions.push({ d });
  assert.strictEqual(streakWeeks(st, '2026-12-14'), 2); assert.strictEqual(adherence(st, '2026-12-14', 4), 1); }
// 11) perfil feminino: Mifflin −161, fibra 25 g, água 2,2 L, piso de 1.200 kcal; sem sexo salvo = masculino
{ const tf = targets({ h: 165, age: 30, sex: 'f' }, 80); assert.strictEqual(tf.tmb, 1520); assert.strictEqual(tf.kcal, 1400); assert.strictEqual(tf.fib, 25); assert.strictEqual(tf.agua, 2.2); assert.deepStrictEqual(tf.kb, [8, 12]);
  assert.strictEqual(targets({ h: 155, age: 40, sex: 'f' }, 55).kcal, 1200);
  const tm = targets({ h: 180, age: 35, sex: 'm' }, 100); assert.strictEqual(tm.fib, 38); assert.strictEqual(tm.kcal, 1950);
  assert.strictEqual(normalize({ profile: { h: 180 } }).profile.sex, 'm'); }
// 12) aviso de diabetes: perfil novo começa desligado; estado antigo (sem o campo) fica ligado
{ assert.strictEqual(fresh().profile.fam, false); assert.strictEqual(normalize({ profile: { h: 180 } }).profile.fam, true); }
// 13) D02: difíceis só com fase 3 e último peso <= hardKg; pulam o degrau do kettlebell; travam de novo se o peso subir
{ const st = fresh(); assert.strictEqual(hardKgOf(st.profile), 92.7); // 1,80 m × IMC 28,6
  assert.strictEqual(hardKgOf({ h: 165 }), 77.9); assert.strictEqual(hardKgOf({ h: 180, hardKg: 100 }), 92.7, 'valor salvo pela v13 sem hardSet segue a altura');
  assert.strictEqual(hardKgOf({ h: 165, hardKg: 100 }), 77.9); assert.strictEqual(hardKgOf({ h: 180, hardKg: 95, hardSet: true }), 95);
  st.phase.n = 3; st.levels.squat = 2;
  adapt(st, { squat: 'leve' }); adapt(st, { squat: 'leve' }); assert.strictEqual(st.levels.squat, 2, 'liberou acima do limite');
  st.weights.push({ d: '2026-12-20', kg: 92.5 });
  adapt(st, { squat: 'leve' }); adapt(st, { squat: 'leve' }); assert.strictEqual(st.levels.squat, 4); assert.strictEqual(exFor(st, 'squat'), 'agacha_salto');
  st.weights.push({ d: '2026-12-27', kg: 93 }); assert.strictEqual(exFor(st, 'squat'), 'agacha_pausa', 'não travou de novo');
  adapt(st, { squat: 'pesado' }); adapt(st, { squat: 'pesado' }); assert.strictEqual(st.levels.squat, 1, 'desce a partir do que estava na tela');
  const s2 = fresh(); s2.weights.push({ d: '2026-12-20', kg: 92 }); assert.strictEqual(allowed(s2, 'burpee'), false, 'fase 1 não libera'); }
// 15) D05: acima do topo antigo sobe um a um com "leve"; acima do limite não passa do topo antigo
{ const st = fresh(); st.phase.n = 3; st.levels.push = 4; st.levels.bridge = 2;
  const up = p => { adapt(st, { [p]: 'leve' }); adapt(st, { [p]: 'leve' }); return exFor(st, p); };
  assert.strictEqual(up('bridge'), 'ponte_uni', 'ponte nova liberou acima do limite');
  st.weights.push({ d: '2026-12-20', kg: 92.5 });
  assert.deepStrictEqual(['flex_toque', 'flex_arqueiro', 'flex_palmas', 'flex_palmas'].map((x, i) => up('push')), ['flex_toque', 'flex_arqueiro', 'flex_palmas', 'flex_palmas']);
  st.weights.push({ d: '2026-12-27', kg: 93 }); assert.strictEqual(exFor(st, 'push'), 'flex_chao', 'não travou de novo'); }
// 14) D04: o mesmo estado dá o mesmo treino; o próximo treino do mesmo tipo usa o alternado
{ const st = fresh(); st.levels.squat = 1; const a1 = buildSession(st, { w: 'A', today: '2026-11-30' });
  assert.deepStrictEqual(a1, buildSession(st, { w: 'A', today: '2026-11-30' }));
  assert(a1.items.some(i => i.ex === 'agacha_livre') && a1.items.some(i => i.ex === 'ponte'));
  completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-11-30');
  const a2 = buildSession(st, { w: 'A', today: '2026-12-02' }); assert(a2.items.some(i => i.ex === 'agacha_sumo') && a2.items.some(i => i.ex === 'abducao_lado'));
  assert(buildSession(st, { w: 'B', today: '2026-12-02' }).items.some(i => i.ex === 'deadbug_lento'), 'B ainda não teve treino: vai o normal');
  completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-12-02'); assert(buildSession(st, { w: 'A', today: '2026-12-04' }).items.some(i => i.ex === 'agacha_livre')); }
// 10) paleta antiga salva cai no padrão novo
{ const st = fresh(); st.prefs.palette = 'marinho'; assert.strictEqual(normalize(st).prefs.palette, 'brasa'); st.prefs.palette = 'volt'; assert.strictEqual(normalize(st).prefs.palette, 'volt'); }
// 11) D06: ponto de partida pela rotina; item de saúde força o começo mais fácil; fase inicial não dá conquista
for (const [exp, ph, w0] of [['parado', 1, 100], ['parou', 2, 100], ['ativo', 3, 100], ['ativo', 3, 70]]) {
  const st = applyStart(defaultState(Object.assign({}, prof, { w0, h: 170 })), exp, false);
  assert.strictEqual(st.phase.n, ph, exp);
  for (const p of Object.keys(LADDERS)) assert.strictEqual(LADDERS[p].indexOf(exFor(st, p)), st.levels[p], 'nível salvo ≠ mostrado em ' + p);
  for (const p of ['press', 'pull', 'curl', 'tri', 'kcore']) assert.strictEqual(st.levels[p], 0);
  const r = completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-11-30');
  assert(!r.badges.some(b => /^ph/.test(b)), 'conquista de fase de graça: ' + exp); }
{ const st = applyStart(fresh(), 'parou', false); assert.strictEqual(exFor(st, 'squat'), 'agacha_livre'); assert.strictEqual(exFor(st, 'climb'), 'escalador_bancada'); }
{ const st = applyStart(fresh(), 'ativo', true); assert.strictEqual(st.phase.n, 1); assert(Object.values(st.levels).every(v => v === 0)); assert.strictEqual(st.profile.exp, 'ativo'); }
{ const st = fresh(); st.phase.n = 2; st.levels.squat = 3; const n = normalize(JSON.parse(JSON.stringify(st)));
  assert.strictEqual(n.phase.n, 2); assert.strictEqual(n.levels.squat, 3); assert.strictEqual(n.profile.exp, undefined);
  assert(evalBadges(n, '2026-11-30').includes('ph2'), 'estado antigo continua ganhando a fase 2'); }
{ const st = applyStart(fresh(), 'ativo', false); completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-11-30');
  assert.strictEqual(applyGap(st, '2026-12-30').type, 'reset'); assert.strictEqual(st.profile.ph0, 1, 'depois do recomeço as fases voltam a dar conquista'); }
// 15b) caixa "Caminhada" do descanso: 20 min na semana sem mexer na caminhada digitada; estado antigo migra uma vez
{ const st = fresh(), k = st.profile.start, ws = weekStart(k);
  st.days[k] = { walk: 30, rest: { walk: true } };
  assert.strictEqual(weekMinutes(st, ws), 50, 'digitado 30 + caixa 20');
  st.days[k].rest.walk = false; assert.strictEqual(st.days[k].walk, 30, 'desmarcar não apaga o digitado'); assert.strictEqual(weekMinutes(st, ws), 30);
  const old = JSON.parse(JSON.stringify(st)); delete old.walkFix; old.days[k] = { walk: 20, rest: { walk: true } }; // antes: a caixa somava 20 em walk
  const n = normalize(old); assert.strictEqual(n.days[k].walk, 0); assert.strictEqual(weekMinutes(n, ws), 20, 'total igual ao de antes');
  assert.strictEqual(normalize(n).days[k].walk, 0, 'migração roda uma vez só'); }
// 16) D07: cadastro de alimentação e porções em gramas
{ const st = fresh(); assert.deepStrictEqual(st.profile.food, FOOD_PADRAO, 'estado sem resposta = rotina padrão');
  st.profile.food.dif.push('noite'); assert.deepStrictEqual(FOOD_PADRAO.dif, ['doce', 'fds'], 'padrão foi alterado por referência');
  const P = portions(st), A = P.meals.almoco;
  assert.strictEqual(P.t.kcal, 1950); assert.deepStrictEqual([A.frango, A.arroz, A.leg, A.falta], [120, 190, 140, 0]);
  assert(!P.meals.cafe, 'quem pula o café não tem meta de café'); }
for (const food of [{ cafe: 'pula', dieta: 'tudo' }, { cafe: 'casa', dieta: 'tudo' }, { cafe: 'rua', dieta: 'veg' }, { cafe: 'pula', dieta: 'veg' }])
  for (const pr of [prof, { h: 150, age: 60, w0: 55, sex: 'f' }, { h: 205, age: 20, w0: 160 }]) {
    const st = defaultState(Object.assign({}, prof, pr, { food: Object.assign({ almoco: 'fora', dif: [] }, food) })), P = portions(st);
    const kc = Object.values(P.meals).reduce((a, m) => a + m.kcal, 0); assert(kc <= P.t.kcal, 'refeições passam da meta de kcal');
    assert.strictEqual(!!P.meals.cafe, food.cafe !== 'pula');
    for (const m of [P.meals.almoco, P.meals.jantar]) {
      assert(m.arroz >= 50 && m.arroz <= 300 && m.leg >= 60 && m.leg <= 240 && m.ovos <= 3 && m.queijo <= 60, 'porção fora do teto ' + JSON.stringify(m));
      if (food.dieta === 'tudo') assert(m.frango >= 80 && m.frango <= 200); } }
{ const st = defaultState(Object.assign({}, prof, { food: { cafe: 'pula', almoco: 'casa', dieta: 'veg', dif: [] } }));
  assert(portions(st).meals.almoco.falta === 0 || portions(st).meals.almoco.falta >= 5, 'falta pequena vira aviso'); }
{ const st = defaultState(Object.assign({}, prof, { h: 165, age: 40, w0: 80, sex: 'f', food: { cafe: 'casa', almoco: 'marmita', dieta: 'veg', dif: [] } })), A = portions(st).meals.almoco;
  assert(kc('ovo', A.ovos * 50) + kc('queijo', A.queijo) <= A.kcal * 0.8 * 0.55 + 1, 'ovo e queijo estouram o prato'); assert(A.arroz > 50 && A.falta >= 5, 'vegetariana pequena: falta tem que aparecer'); }
// mudar a rotina em Ajustes com treinos feitos: fase recomeça hoje e zera o histórico de avaliações
{ const st = applyStart(fresh(), 'parado', false); completeSession(st, { w: 'A', min: 13, r: 'ok', ex: {} }, '2026-11-30'); st.hist.squat = ['leve'];
  applyStart(st, 'ativo', false, '2026-12-10'); assert.deepStrictEqual(st.phase, { n: 3, since: '2026-12-10' }); assert.deepStrictEqual(st.hist, {});
  assert.strictEqual(st.sessions.length, 1, 'histórico de treinos fica'); assert.strictEqual(checkPhase(st, '2026-12-11'), null, 'fase não pode avançar no dia seguinte'); }
// progresso por período: barras de semana (7), mês (semanas), 6 meses e ano; sessão e peso caem na barra certa
{ const st = fresh(); st.sessions.push({ d: '2026-11-25', w: 'A', min: 13 }, { d: '2026-11-25', w: 'B', min: 10 }, { d: '2026-10-03', w: 'A', min: 12 });
  st.weights.push({ d: '2026-11-26', kg: 99 }, { d: '2026-11-27', kg: 97 }); st.days['2026-11-25'] = { hab: { prot: true, veg: true } };
  const sem = progressBars(st, 'sem', 0, '2026-11-27'); assert.strictEqual(sem.length, 7); assert.strictEqual(sem[2].a, '2026-11-25'); assert.strictEqual(sem[2].n, 2); assert.strictEqual(sem[2].min, 23); assert.strictEqual(sem[2].hab, 2);
  assert.strictEqual(sem.reduce((t, b) => t + b.n, 0), 2);
  const mes = progressBars(st, 'mes', 0, '2026-11-27'); assert.strictEqual(mes[0].a, '2026-11-01'); assert.strictEqual(mes[mes.length - 1].b, '2026-11-30'); assert.strictEqual(mes.reduce((t, b) => t + b.n, 0), 2);
  assert.strictEqual(mes.find(b => b.kg !== null).kg, 98);
  const ano = progressBars(st, 'ano', 0, '2026-11-27'); assert.strictEqual(ano.length, 12); assert.strictEqual(ano[11].n, 2); assert.strictEqual(ano[10].n, 1); assert.strictEqual(ano[0].a, '2025-12-01');
  const s6 = progressBars(st, 'sem6', -1, '2026-11-27'); assert.strictEqual(s6[5].a, '2026-05-01'); assert.strictEqual(s6[0].a, '2025-12-01'); }
// depois de um escorregão: o que fazer hoje (recovery)
{ const st = fresh(); st.profile.start = '2026-11-20'; const hoje = '2026-11-30';
  assert.strictEqual(recovery(st, hoje), null, 'sem escorregão, sem orientação');
  st.days['2026-11-29'] = { bad: { doce: true, alcool: true } };
  let r = recovery(st, hoje); assert.deepStrictEqual(r.days, ['2026-11-29']); assert(/sem pular nenhuma/.test(r.tips[0]) && r.tips.some(t => /no lugar do álcool/.test(t)) && r.tips.length <= 5);
  assert(!r.tips.some(t => /balança/.test(t)), 'um dia só não puxa a conversa da balança');
  st.days['2026-11-28'] = { bad: { porcao: true }, steps: 1000 }; r = recovery(st, hoje);
  assert.deepStrictEqual(r.days, ['2026-11-28', '2026-11-29']); assert(r.tips.length <= 5);
  assert.strictEqual(recovery(st, hoje).alert, null, 'repetir o prato não dispara alerta');
  st.days['2026-11-28'].bad.mal = true; st.days['2026-11-27'] = { bad: { mal: true } }; st.days['2026-11-26'] = { bad: { mal: true } }; r = recovery(st, hoje);
  assert(/nutricionista/.test(r.alert), 'passar mal em 3 dias da semana manda procurar nutricionista');
  assert.strictEqual(recovery(st, '2026-12-10'), null, 'passou de 3 dias: sem orientação'); }
// gasto estimado: passos e treino
{ const st = fresh(); // 100 kg, 180 cm, homem
  assert.strictEqual(stepKcal(st, 8000), 299); assert.strictEqual(stepKcal(st, 0), 0);
  st.profile.sex = 'f'; assert.strictEqual(stepKcal(st, 8000), 297); st.profile.sex = 'm';
  assert.strictEqual(workoutKcal(st, [{ k: 'work', ex: 'agacha_livre', sec: 60 }]), 5, '(3,8 − 1) × 100 kg × 1 min');
  assert.strictEqual(exMET('burpee'), 7.5); assert.strictEqual(exMET('prancha'), 2.8); assert.strictEqual(exMET('agacha_sumo'), exMET('agacha_livre'), 'o alternado herda a faixa do degrau');
  for (const id of Object.keys(LIB)) assert(exMET(id) >= 2.3 && exMET(id) <= 7.5, 'MET fora da faixa: ' + id); }
console.log('ok: todas as regras passaram');
`);
