// Versão mostrada no fim de Configuração; o build troca pelo número do package.json mais um código do conteúdo.
const APP_VERSION = '__APP_VERSION__';
// ===== 2-data.js — movimentos, exercícios, treinos, fases, conteúdo =====
// Poses: h = quadril [x,y]; t = ângulo do tronco (graus, 0 = direita, -90 = para cima);
// a = alvo das mãos [perto, longe]; l = alvo dos tornozelos [perto, longe]; f = ângulo dos pés;
// v:'f' = vista de frente. Braços e pernas são resolvidos por cinemática inversa (membros rígidos).
const STAND = { h: [120, 106.5], t: -90, a: [[122, 112]], l: [[120, 180]] };
const P = (o) => Object.assign({}, STAND, o);

const ANIM = {
  march: { ms: 1400, fr: [
    P({ t: -88, a: [[100, 108], [142, 98]], l: [[147, 161], [119, 180]], f: [25, 0] }),
    P({ t: -88, a: [[142, 98], [100, 108]], l: [[119, 180], [147, 161]], f: [0, 25] })] },
  kneehigh: { ms: 1000, fr: [
    P({ t: -88, a: [[98, 106], [146, 92]], l: [[155, 146], [119, 180]], f: [30, 0] }),
    P({ t: -88, a: [[146, 92], [98, 106]], l: [[119, 180], [155, 146]], f: [0, 30] })] },
  // Corrida: não é exercício; só a abertura do app instalado e o ícone usam.
  run: { ms: 1000, fr: [
    P({ h: [120, 98], t: -74, a: [[100, 84], [150, 74]], l: [[150, 140], [80, 172]], f: [10, -40] }),
    P({ h: [120, 98], t: -74, a: [[150, 74], [100, 84]], l: [[80, 172], [150, 140]], f: [-40, 10] })] },
  armcircle: { ms: 2600, fr: [[173, 59.5], [157.5, 22], [120, 6.5], [82.5, 22], [67, 59.5], [82.5, 97], [120, 112.5], [157.5, 97]].map(p => P({ a: [p] })) },
  hinge: { ms: 3200, fr: [P({ a: [[125, 100]] }), P({ h: [103, 111], t: -35, a: [[108, 107]] })] },
  squat_half: { ms: 2600, fr: [P({ t: -88 }), P({ h: [106, 120], t: -70, a: [[160, 90]] })] },
  squat_chair: { ms: 3600, props: ['chairBack'], fr: [P({ h: [118, 106.5], t: -88, a: [[123, 112]] }), P({ h: [96, 134], t: -55, a: [[171, 96]] })] },
  squat_air: { ms: 3200, fr: [P({ h: [118, 106.5], t: -88, a: [[123, 112]] }), P({ h: [94, 138], t: -50, a: [[170, 100]] })] },
  squat_goblet: { ms: 3400, hold: 'kb2', fr: [P({ h: [118, 106.5], t: -88, a: [[134, 82]] }), P({ h: [94, 138], t: -55, a: [[134, 118]] })] },
  pushup_wall: { ms: 3000, props: ['wall'], fr: [
    P({ h: [106.8, 111.6], t: -68.6, a: [[176, 70]], l: [[80, 180]] }),
    P({ h: [122.7, 120.2], t: -54.5, a: [[176, 70]], l: [[80, 180]] })] },
  pushup_counter: { ms: 3000, props: ['counter'], fr: [
    P({ h: [91.1, 127.1], t: -46, a: [[176, 106]], l: [[40, 180]] }),
    P({ h: [99.5, 136.8], t: -36, a: [[176, 106]], l: [[40, 180]] })] },
  pushup_knee: { ms: 3000, fr: [
    P({ h: [111.4, 154.5], t: -34.4, a: [[150, 180]], l: [[44, 178]], f: [170] }),
    P({ h: [116.9, 167.1], t: -13.6, a: [[150, 180]], l: [[44, 178]], f: [170] })] },
  pushup_floor: { ms: 3000, fr: [
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [103.2, 164.3], t: -5.2, a: [[142, 180]], l: [[30, 171]], f: [120] })] },
  bridge: { ms: 3400, fr: [
    P({ h: [125, 170], t: 180, a: [[130, 177]], l: [[160, 178]] }),
    P({ h: [122, 150], t: 159.4, ht: 20.6, a: [[130, 177]], l: [[160, 178]] })] },
  bridge_single: { ms: 3600, fr: [
    P({ h: [125, 170], t: 180, a: [[130, 177]], l: [[160, 178], [192, 140]], f: [0, -60] }),
    P({ h: [122, 150], t: 159.4, ht: 20.6, a: [[130, 177]], l: [[160, 178], [190, 124]], f: [0, -60] })] },
  row_bag: { ms: 2800, props: ['chairFront168'], hold: 'bag', fr: [
    P({ h: [100, 112], t: -35, a: [[140, 138], [168, 110]], l: [[112, 180], [124, 180]] }),
    P({ h: [100, 112], t: -35, a: [[122, 108], [168, 110]], l: [[112, 180], [124, 180]] })] },
  row_kb: { ms: 2800, props: ['chairFront168'], hold: 'kb', fr: [
    P({ h: [100, 112], t: -35, a: [[140, 136], [168, 110]], l: [[112, 180], [124, 180]] }),
    P({ h: [100, 112], t: -35, a: [[122, 108], [168, 110]], l: [[112, 180], [124, 180]] })] },
  plank_counter: { ms: 4000, props: ['counter'], fr: [
    P({ h: [133.1, 117.6], t: -55.2, a: [[198, 104]], l: [[91, 178]] }),
    P({ h: [133.1, 118.8], t: -55.2, a: [[198, 104]], l: [[91, 178]] })] },
  plank_knee: { ms: 4000, fr: [
    P({ h: [105.2, 164.4], t: -17.8, a: [[176, 178]], l: [[33, 178]], f: [175] }),
    P({ h: [105.2, 165.4], t: -17.8, a: [[176, 178]], l: [[33, 178]], f: [175] })] },
  plank_floor: { ms: 4000, fr: [
    P({ h: [103.4, 158.2], t: -10, a: [[176, 178]], l: [[31, 171]], f: [120] }),
    P({ h: [103.4, 159.4], t: -10, a: [[176, 178]], l: [[31, 171]], f: [120] })] },
  lunge_support: { ms: 3600, props: ['chairFront146'], fr: [
    P({ h: [118, 106.5], t: -88, a: [[104, 104], [146, 106]], l: [[116, 180], [122, 180]] }),
    P({ h: [91, 141], t: -85, a: [[96, 134], [146, 106]], l: [[50, 170], [126, 180]], f: [135, 0] })] },
  lunge_free: { ms: 3600, fr: [
    P({ h: [118, 106.5], t: -88, a: [[124, 100]], l: [[116, 180], [122, 180]] }),
    P({ h: [91, 141], t: -85, a: [[98, 134]], l: [[50, 170], [126, 180]], f: [135, 0] })] },
  lunge_kb: { ms: 3800, hold: 'kb2', fr: [
    P({ h: [118, 106.5], t: -88, a: [[134, 82]], l: [[116, 180], [122, 180]] }),
    P({ h: [91, 141], t: -85, a: [[110, 116]], l: [[50, 170], [126, 180]], f: [135, 0] })] },
  rdl_bag: { ms: 3400, hold: 'bag', fr: [P({ l: [[118, 180]] }), P({ h: [100, 112], t: -25, a: [[144, 145]], l: [[118, 180]] })] },
  kb_deadlift: { ms: 3400, hold: 'kb', fr: [P({ l: [[118, 180]] }), P({ h: [96, 121], t: -20, a: [[142, 158]], l: [[118, 180]] })] },
  kb_swing: { ms: 1600, hold: 'kb', fr: [P({ h: [98, 116], t: -28, a: [[122, 145]], l: [[118, 180]] }), P({ t: -92, a: [[171, 62]] })] },
  yw_prone: { ms: 3600, b: [-1, -1], fr: [
    P({ h: [95, 169], t: 0, a: [[196, 173]], l: [[22, 172]], f: [150] }),
    P({ h: [95, 169], t: -5, a: [[193, 154]], l: [[22, 172]], f: [150] }),
    P({ h: [95, 169], t: -6, a: [[150, 158]], l: [[22, 172]], f: [150] })] },
  superman: { ms: 3200, b: [-1, -1], fr: [
    P({ h: [95, 169], t: 0, a: [[196, 173]], l: [[22, 172]], f: [150] }),
    P({ h: [95, 169], t: -8, a: [[193, 152]], l: [[24, 158]], f: [160] })] },
  deadbug: { ms: 4400, fr: (() => {
    const N = P({ h: [132, 170], t: 180, a: [[85, 117]], l: [[168, 132]] });
    const X1 = P({ h: [132, 170], t: 180, a: [[42, 138], [85, 117]], l: [[168, 132], [200, 160]] });
    const X2 = P({ h: [132, 170], t: 180, a: [[85, 117], [42, 138]], l: [[200, 160], [168, 132]] });
    return [N, X1, N, X2]; })() },
  boxing: { ms: 1800, fr: (() => {
    const base = { h: [120, 110], t: -84, l: [[102, 180], [138, 180]] };
    const G = P(Object.assign({}, base, { a: [[139, 70], [143, 66]] }));
    return [G, P(Object.assign({}, base, { a: [[139, 70], [178, 58]] })), G, P(Object.assign({}, base, { t: -80, a: [[178, 60], [143, 66]] }))]; })() },
  climber_counter: { ms: 1300, props: ['counter'], fr: [
    P({ h: [91.1, 127.1], t: -46, a: [[176, 106]], l: [[112, 150], [40, 180]], f: [30, 0] }),
    P({ h: [91.1, 127.1], t: -46, a: [[176, 106]], l: [[40, 180], [112, 150]], f: [0, 30] })] },
  climber_floor: { ms: 1300, fr: [
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[100, 172], [30, 171]], f: [60, 120] }),
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171], [100, 172]], f: [120, 60] })] },
  stepjack: { ms: 2400, fr: (() => {
    const N = P({ v: 'f', a: [[134, 112], [106, 112]], l: [[126, 180], [114, 180]] });
    return [N, P({ v: 'f', h: [121, 108], a: [[150, 12], [92, 12]], l: [[145, 180], [114, 180]] }), N,
      P({ v: 'f', h: [119, 108], a: [[148, 12], [90, 12]], l: [[126, 180], [95, 180]] })]; })() },
  jumpingjack: { ms: 1000, fr: [
    P({ v: 'f', a: [[134, 112], [106, 112]], l: [[126, 180], [114, 180]] }),
    P({ v: 'f', h: [120, 104], a: [[150, 10], [90, 10]], l: [[144, 176], [96, 176]] })] },
  // Calistenia difícil (D02): libera com o peso-alvo e a fase 3.
  squat_jump: { ms: 2000, fr: [
    P({ h: [94, 138], t: -50, a: [[95, 140]] }),
    P({ h: [120, 84], t: -90, a: [[150, 16]], l: [[120, 158]], f: [55] }),
    P({ h: [110, 120], t: -72, a: [[150, 96]] })] },
  burpee: { ms: 4200, fr: [
    P({ a: [[122, 112]] }),
    P({ h: [100, 140], t: -20, a: [[142, 180]], l: [[124, 180]] }),
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [100, 140], t: -20, a: [[142, 180]], l: [[124, 180]] }),
    P({ h: [120, 84], t: -90, a: [[150, 16]], l: [[120, 158]], f: [55] })] },
  split_squat: { ms: 3600, props: ['chairBack'], fr: [
    P({ h: [128, 112], t: -88, a: [[134, 112]], l: [[158, 180], [90, 136]], f: [0, 200] }),
    P({ h: [126, 140], t: -84, a: [[134, 138]], l: [[158, 180], [90, 136]], f: [0, 200] })] },
  pushup_decline: { ms: 3000, props: ['chairBack'], fr: [
    P({ h: [153.8, 129], t: -3.8, a: [[199, 180]], l: [[80, 134]], f: [120] }),
    P({ h: [152.5, 148.9], t: 11.6, a: [[199, 180]], l: [[80, 134]], f: [120] })] },
  // Níveis acima do topo (D05): só com o peso-alvo e a fase 3.
  plank_tap: { ms: 2400, fr: (() => {
    const U = P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] });
    return [U, P({ h: [98.7, 144.8], t: -20.9, a: [[138, 134], [142, 180]], l: [[30, 171]], f: [120] }), U,
      P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180], [138, 134]], l: [[30, 171]], f: [120] })]; })() },
  pushup_tap: { ms: 6400, fr: (() => {
    const U = P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] });
    const D = P({ h: [103.2, 164.3], t: -5.2, a: [[142, 180]], l: [[30, 171]], f: [120] });
    return [U, D, U, P({ h: [98.7, 144.8], t: -20.9, a: [[138, 134], [142, 180]], l: [[30, 171]], f: [120] }), U, D, U,
      P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180], [138, 134]], l: [[30, 171]], f: [120] })]; })() },
  pushup_clap: { ms: 2400, fr: [
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [103.2, 164.3], t: -5.2, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [96, 140], t: -24, a: [[146, 140]], l: [[30, 171]], f: [120] })] },
  cossack: { ms: 5200, fr: [
    P({ v: 'f', h: [114, 114], a: [[120, 96], [108, 96]], l: [[156, 180], [72, 180]] }),
    P({ v: 'f', h: [140, 136], a: [[146, 120], [134, 120]], l: [[156, 180], [72, 180]] }),
    P({ v: 'f', h: [114, 114], a: [[120, 96], [108, 96]], l: [[156, 180], [72, 180]] }),
    P({ v: 'f', h: [88, 136], a: [[94, 120], [82, 120]], l: [[156, 180], [72, 180]] })] },
  pistol_chair: { ms: 4400, props: ['chairBack'], fr: [
    P({ h: [118, 106.5], t: -88, a: [[160, 96]], l: [[120, 180], [184, 138]], f: [0, -60] }),
    P({ h: [96, 134], t: -55, a: [[171, 96]], l: [[118, 180], [169, 150]], f: [0, -80] })] },
  tuck_jump: { ms: 1600, fr: [
    P({ h: [104, 128], t: -62, a: [[110, 140]] }),
    P({ h: [120, 80], t: -90, a: [[150, 76]], l: [[140, 106]], f: [70] })] },
  bridge_chair: { ms: 3600, props: ['chairR'], fr: [
    P({ h: [125, 170], t: 180, a: [[130, 177]], l: [[178, 143]], f: [-70] }),
    P({ h: [114, 138], t: 140, ht: 40, a: [[130, 177]], l: [[178, 143]], f: [-70] })] },
  bridge_march: { ms: 4000, fr: (() => {
    const U = P({ h: [122, 150], t: 159.4, ht: 20.6, a: [[130, 177]], l: [[160, 178]] });
    return [U, P({ h: [122, 150], t: 159.4, ht: 20.6, a: [[130, 177]], l: [[148, 118], [160, 178]], f: [-60, 0] }), U,
      P({ h: [122, 150], t: 159.4, ht: 20.6, a: [[130, 177]], l: [[160, 178], [148, 118]], f: [0, -60] })]; })() },
  bridge_single_chair: { ms: 3800, props: ['chairR'], fr: [
    P({ h: [125, 170], t: 180, a: [[130, 177]], l: [[178, 143], [190, 128]], f: [-70, -60] }),
    P({ h: [114, 138], t: 140, ht: 40, a: [[130, 177]], l: [[178, 143], [184, 100]], f: [-70, -60] })] },
  row_free: { ms: 3000, hold: 'bag', fr: [
    P({ h: [100, 112], t: -35, a: [[140, 138]], l: [[112, 180], [124, 180]] }),
    P({ h: [100, 112], t: -35, a: [[122, 108]], l: [[112, 180], [124, 180]] })] },
  plank_updown: { ms: 3200, fr: [
    P({ h: [103.4, 158.2], t: -10, a: [[176, 178]], l: [[31, 171]], f: [120] }),
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] })] },
  plank_opposite: { ms: 5200, fr: (() => {
    const U = P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] });
    return [U, P({ h: [98.7, 144.8], t: -20.9, a: [[196, 126], [142, 180]], l: [[30, 171], [26, 136]], f: [120, 170] }), U,
      P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180], [196, 126]], l: [[26, 136], [30, 171]], f: [170, 120] })]; })() },
  lunge_knee: { ms: 2800, fr: [
    P({ h: [91, 141], t: -85, a: [[98, 134]], l: [[50, 170], [126, 180]], f: [135, 0] }),
    P({ h: [124, 106.5], t: -88, a: [[150, 96], [104, 110]], l: [[150, 140], [126, 180]], f: [30, 0] })] },
  jump_lunge: { ms: 2400, fr: (() => {
    const AIR = P({ h: [100, 90], t: -86, a: [[118, 98]], l: [[82, 160], [124, 158]], f: [150, 30] });
    return [P({ h: [91, 141], t: -85, a: [[98, 134]], l: [[50, 170], [126, 180]], f: [135, 0] }), AIR,
      P({ h: [91, 141], t: -85, a: [[98, 134]], l: [[126, 180], [50, 170]], f: [0, 135] }), AIR]; })() },
  single_hinge_free: { ms: 3800, fr: [
    P({ h: [136, 106.5], a: [[140, 112]], l: [[136, 180], [134, 180]] }),
    P({ h: [128, 110], t: -20, a: [[176, 150]], l: [[130, 180], [60, 94]], f: [0, 160] })] },
  reverse_plank: { ms: 3600, fr: [
    P({ h: [118, 172], t: 235, a: [[77, 180]], l: [[189, 172]], f: [-60] }),
    P({ h: [120, 140], t: 195, a: [[77, 180]], l: [[189, 166]], f: [-60] })] },
  hollow: { ms: 4000, fr: [
    P({ h: [124, 172], t: 192, ht: -12, a: [[30, 150]], l: [[196, 152]], f: [-15] }),
    P({ h: [124, 172], t: 193, ht: -13, a: [[30, 149]], l: [[196, 151]], f: [-15] })] },
  vup_single: { ms: 4400, fr: (() => {
    const F = P({ h: [124, 172], t: 180, a: [[30, 166]], l: [[196, 172]], f: [-60] });
    return [F, P({ h: [124, 172], t: 225, a: [[146, 106], [146, 106]], l: [[150, 104], [196, 172]], f: [-60, -60] }), F,
      P({ h: [124, 172], t: 225, a: [[146, 106], [146, 106]], l: [[196, 172], [150, 104]], f: [-60, -60] })]; })() },
  vup: { ms: 3000, fr: [
    P({ h: [124, 172], t: 180, a: [[30, 166]], l: [[196, 172]], f: [-60] }),
    P({ h: [124, 172], t: 225, a: [[146, 106]], l: [[150, 104]], f: [-60] })] },
  jump_rope: { ms: 700, fr: [
    P({ t: -90, a: [[134, 110], [108, 110]], l: [[120, 180]], f: [0] }),
    P({ h: [120, 100], t: -90, a: [[136, 104], [106, 104]], l: [[120, 174]], f: [60] })] },
  box_squat: { ms: 3200, fr: (() => {
    const base = { h: [120, 110], t: -84, l: [[102, 180], [138, 180]] };
    const G = P(Object.assign({}, base, { a: [[139, 70], [143, 66]] }));
    return [G, P(Object.assign({}, base, { a: [[139, 70], [178, 58]] })), G, P(Object.assign({}, base, { t: -80, a: [[178, 60], [143, 66]] })),
      P({ h: [118, 134], t: -80, a: [[140, 95], [144, 91]], l: [[102, 180], [138, 180]] })]; })() },
  box_kick: { ms: 2400, fr: (() => {
    const base = { h: [120, 110], t: -84, l: [[102, 180], [138, 180]] };
    const G = P(Object.assign({}, base, { a: [[139, 70], [143, 66]] }));
    return [G, P(Object.assign({}, base, { a: [[139, 70], [178, 58]] })), G,
      P({ h: [120, 108], t: -84, a: [[139, 70], [143, 66]], l: [[184, 128], [104, 180]], f: [-10, 0] })]; })() },
  plank_jack: { ms: 900, fr: [
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [98.7, 141], t: -22, a: [[142, 180]], l: [[32, 166]], f: [120] })] },
  burpee_pushup: { ms: 5600, fr: [
    P({ a: [[122, 112]] }),
    P({ h: [100, 140], t: -20, a: [[142, 180]], l: [[124, 180]] }),
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [103.2, 164.3], t: -5.2, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [98.7, 144.8], t: -20.9, a: [[142, 180]], l: [[30, 171]], f: [120] }),
    P({ h: [100, 140], t: -20, a: [[142, 180]], l: [[124, 180]] }),
    P({ h: [120, 84], t: -90, a: [[150, 16]], l: [[120, 158]], f: [55] })] },
  star_jump: { ms: 1400, fr: [
    P({ v: 'f', h: [120, 122], a: [[128, 112], [112, 112]], l: [[130, 180], [110, 180]] }),
    P({ v: 'f', h: [120, 84], a: [[172, 4], [68, 4]], l: [[160, 150], [80, 150]] })] },
  kb_press_kneel: { ms: 3200, hold: 'kb', fr: [
    P({ h: [110, 134], a: [[122, 86], [112, 139]], l: [[146, 180], [70, 176]], f: [0, 180] }),
    P({ h: [110, 134], a: [[116, 36], [112, 139]], l: [[146, 180], [70, 176]], f: [0, 180] })] },
  kb_pullover_bridge: { ms: 3800, hold: 'kb', fr: [
    P({ h: [122, 150], t: 159.4, ht: 20.6, a: [[36, 154]], l: [[160, 178]] }),
    P({ h: [122, 150], t: 159.4, ht: 20.6, a: [[82, 114]], l: [[160, 178]] })] },
  kb_curl_seated: { ms: 3200, hold: 'kb', props: ['chairBack'], fr: [
    P({ h: [84, 138], t: -70, a: [[118, 146]], l: [[128, 180]] }),
    P({ h: [84, 138], t: -70, a: [[112, 100]], l: [[128, 180]] })] },
  kb_skull: { ms: 3400, hold: 'kb', fr: [
    P({ h: [125, 170], t: 180, a: [[80, 118]], l: [[160, 178]] }),
    P({ h: [125, 170], t: 180, a: [[56, 152]], l: [[160, 178]] })] },
  kb_halfgetup: { ms: 5000, hold: 'kb', fr: [
    P({ h: [125, 170], t: 180, a: [[80, 118], [40, 178]], l: [[160, 178]] }),
    P({ h: [125, 170], t: 215, a: [[88, 90], [62, 178]], l: [[160, 178]] })] },
  kb_windmill: { ms: 4400, hold: 'kb', fr: [
    P({ v: 'f', a: [[134, 8], [108, 112]], l: [[134, 180], [100, 180]] }),
    P({ v: 'f', h: [126, 108], t: -130, a: [[110, 20], [96, 124]], l: [[134, 180], [100, 180]] })] },
  // Alternados (D04): mesmo nível, outro estímulo.
  squat_sumo: { ms: 3400, fr: [
    P({ v: 'f', h: [120, 109], a: [[124, 92], [116, 92]], l: [[150, 180], [90, 180]] }),
    P({ v: 'f', h: [120, 134], a: [[124, 116], [116, 116]], l: [[150, 180], [90, 180]] })] },
  sideplank_knee: { ms: 4000, fr: [
    P({ h: [103, 160], t: -10, a: [[176, 178], [150, 60]], l: [[44, 178]], f: [170] }),
    P({ h: [103, 167], t: -3, a: [[176, 178], [150, 68]], l: [[44, 178]], f: [170] })] },
  side_abduction: { ms: 3200, fr: [
    P({ h: [100, 171], t: -3, a: [[124, 176], [168, 176]], l: [[28, 174], [28, 176]], f: [180, 180] }),
    P({ h: [100, 171], t: -3, a: [[124, 176], [168, 176]], l: [[30, 142], [28, 176]], f: [202, 180] })] },
  birddog: { ms: 6000, fr: [
    P({ h: [100, 130], t: -5, a: [[147, 180], [147, 180]], l: [[64, 177], [64, 177]], f: [170, 170] }),
    P({ h: [100, 130], t: -5, a: [[200, 118], [147, 180]], l: [[64, 177], [28, 128]], f: [170, 180] }),
    P({ h: [100, 130], t: -5, a: [[147, 180], [147, 180]], l: [[64, 177], [64, 177]], f: [170, 170] }),
    P({ h: [100, 130], t: -5, a: [[147, 180], [200, 118]], l: [[28, 128], [64, 177]], f: [180, 170] })] },
  lateral_raise: { ms: 3200, fr: [
    P({ v: 'f', a: [[138, 112], [102, 112]] }),
    P({ v: 'f', a: [[186, 64], [54, 64]] })] },
  front_kick: { ms: 1800, fr: [
    P({ t: -88, a: [[150, 64], [140, 72]] }),
    P({ t: -84, a: [[150, 64], [140, 72]], l: [[186, 128], [118, 180]], f: [-10, 0] }),
    P({ t: -88, a: [[150, 64], [140, 72]] }),
    P({ t: -84, a: [[150, 64], [140, 72]], l: [[118, 180], [186, 128]], f: [0, -10] })] },
  // Alternados do nível 1 (D04).
  wall_sit: { ms: 4000, props: ['wallBack'], fr: [
    P({ h: [66, 142], t: -90, a: [[98, 138]], l: [[104, 180], [102, 180]] }),
    P({ h: [66, 143], t: -91, a: [[98, 139]], l: [[104, 180], [102, 180]] })] },
  floor_press: { ms: 3000, fr: [
    P({ h: [150, 172], t: 180, a: [[106, 120], [100, 120]], l: [[180, 178], [176, 178]], f: [0, 0] }),
    P({ h: [150, 172], t: 180, a: [[110, 150], [96, 150]], l: [[180, 178], [176, 178]], f: [0, 0] })] },
  towel_pull: { ms: 3000, fr: [
    P({ v: 'f', a: [[150, 14], [90, 14]] }),
    P({ v: 'f', a: [[160, 54], [80, 54]] })] },
  knee_press: { ms: 4000, fr: [
    P({ h: [150, 172], t: 180, a: [[148, 138], [146, 138]], l: [[186, 134], [184, 134]], f: [0, 0] }),
    P({ h: [150, 172], t: 182, a: [[148, 136], [146, 136]], l: [[186, 133], [184, 133]], f: [0, 0] })] },
  lateral_squat: { ms: 4800, fr: [
    P({ v: 'f', h: [120, 108], a: [[126, 92], [114, 92]], l: [[150, 180], [90, 180]] }),
    P({ v: 'f', h: [138, 120], a: [[144, 104], [132, 104]], l: [[150, 180], [90, 180]] }),
    P({ v: 'f', h: [120, 108], a: [[126, 92], [114, 92]], l: [[150, 180], [90, 180]] }),
    P({ v: 'f', h: [102, 120], a: [[108, 104], [96, 104]], l: [[150, 180], [90, 180]] })] },
  single_hinge: { ms: 3800, props: ['wall'], fr: [
    P({ h: [136, 106.5], a: [[181, 92]], l: [[136, 180], [134, 180]] }),
    P({ h: [128, 110], t: -20, a: [[181, 118]], l: [[130, 180], [60, 94]], f: [0, 160] })] },
  swimmer: { ms: 3600, fr: [
    P({ h: [90, 170], t: -4, a: [[190, 162], [188, 162]], l: [[18, 174], [18, 174]], f: [180, 180] }),
    P({ h: [90, 170], t: -4, a: [[86, 162], [84, 162]], l: [[18, 172], [18, 172]], f: [180, 180] })] },
  uppercut: { ms: 1400, fr: [
    P({ t: -88, a: [[150, 64], [140, 72]] }),
    P({ t: -88, a: [[160, 12], [140, 72]] }),
    P({ t: -88, a: [[150, 64], [140, 72]] }),
    P({ t: -88, a: [[150, 64], [156, 10]] })] },
  cross_crunch: { ms: 1800, fr: [
    P({ t: -88, a: [[132, 44], [128, 46]] }),
    P({ t: -74, a: [[140, 52], [136, 56]], l: [[155, 146], [119, 180]], f: [30, 0] }),
    P({ t: -88, a: [[132, 44], [128, 46]] }),
    P({ t: -74, a: [[140, 52], [136, 56]], l: [[119, 180], [155, 146]], f: [0, 30] })] },
  side_step: { ms: 2400, fr: [
    P({ v: 'f', a: [[134, 112], [106, 112]], l: [[126, 180], [114, 180]] }),
    P({ v: 'f', h: [134, 110], a: [[200, 64], [68, 64]], l: [[162, 180], [114, 180]] }),
    P({ v: 'f', a: [[134, 112], [106, 112]], l: [[126, 180], [114, 180]] }),
    P({ v: 'f', h: [106, 110], a: [[172, 64], [40, 64]], l: [[126, 180], [78, 180]] })] },
  breathe: { ms: 8000, fr: (() => {
    const D = P({ v: 'f', a: [[134, 112], [106, 112]], l: [[126, 180], [114, 180]] });
    const S = P({ v: 'f', a: [[186, 60], [54, 60]], l: [[126, 180], [114, 180]] });
    return [D, S, P({ v: 'f', a: [[142, 8], [98, 8]], l: [[126, 180], [114, 180]] }), S]; })() },
  hipflexor: { ms: 6000, fr: [
    P({ h: [106, 112], t: -92, a: [[112, 104]], l: [[70, 176], [132, 180]], f: [150, 0] }),
    P({ h: [112, 118], t: -94, a: [[118, 110]], l: [[70, 176], [132, 180]], f: [150, 0] })] },
  calfraise: { ms: 2400, fr: [P({ a: [[125, 100]], f: [0] }), P({ h: [121, 98.5], a: [[126, 92]], l: [[120, 172]], f: [45] })] },
  reach: { ms: 5000, fr: [P({}), P({ h: [118, 106.5], t: -96, ht: -10, a: [[112, 6]] })] },
  // Kettlebell (treino K). Ombro em (120, 59.5); braço alcança ~54.
  kb_press: { ms: 3000, hold: 'kb', fr: [P({ a: [[132, 58], [122, 112]] }), P({ a: [[126, 8], [122, 112]] })] },
  kb_press2: { ms: 3000, hold: 'kb', fr: [P({ a: [[134, 66]] }), P({ a: [[126, 10]] })] },
  kb_curl: { ms: 2800, hold: 'kb', fr: [P({ a: [[124, 112]] }), P({ a: [[138, 66]] })] },
  kb_triceps: { ms: 3200, hold: 'kb', fr: [P({ a: [[124, 10]] }), P({ a: [[102, 42]] })] },
  kb_pullover: { ms: 3600, hold: 'kb', fr: [
    P({ h: [125, 170], t: 180, a: [[36, 158]], l: [[160, 178]] }),
    P({ h: [125, 170], t: 180, a: [[82, 118]], l: [[160, 178]] })] },
  deadbug_kb: { ms: 4400, hold: 'kb', fr: (() => {
    const N = P({ h: [132, 170], t: 180, a: [[85, 117]], l: [[168, 132]] });
    return [N, P({ h: [132, 170], t: 180, a: [[85, 117]], l: [[168, 132], [200, 160]] }), N, P({ h: [132, 170], t: 180, a: [[85, 117]], l: [[200, 160], [168, 132]] })]; })() },
  kb_carry: { ms: 1600, hold: 'kb', fr: [
    P({ t: -88, a: [[123, 112], [140, 100]], l: [[147, 161], [119, 180]], f: [25, 0] }),
    P({ t: -88, a: [[123, 112], [104, 106]], l: [[119, 180], [147, 161]], f: [0, 25] })] },
};

// Exercícios. alvo: 'reps' (força), 'cardio' (ritmo), 'hold' (sustentar). kb = precisa de kettlebell; adv = só da fase 3 em diante.
const LIB = {
  marcha: { n: 'Marcha no lugar', anim: 'march', alvo: 'cardio', cues: ['Joelho sobe até perto da altura do quadril', 'Braço oposto acompanha a perna', 'Ritmo de quem conversa com frases curtas'] },
  circulos: { n: 'Círculos de braço', anim: 'armcircle', alvo: 'cardio', cues: ['Braços longos, círculos grandes', 'Metade do tempo para a frente, metade para trás'] },
  dobradica: { n: 'Dobradiça de quadril', anim: 'hinge', alvo: 'reps', cues: ['Mãos no quadril; empurre o bumbum para trás', 'Coluna reta, joelhos levemente dobrados', 'Volte apertando o glúteo'] },
  meio_agacha: { n: 'Meio agachamento', anim: 'squat_half', alvo: 'reps', cues: ['Desça só até metade', 'Calcanhar no chão o tempo todo'] },
  respira: { n: 'Respiração 4–4', anim: 'breathe', alvo: 'hold', cues: ['Inspire 4 s subindo os braços', 'Solte o ar em 4 s descendo'] },
  flexor: { n: 'Alongamento do quadril', anim: 'hipflexor', alvo: 'hold', cues: ['Perna de trás esticada, glúteo dela contraído', 'Leve o quadril um pouco à frente', 'Troque de lado na metade do tempo'] },
  panturrilha: { n: 'Elevação de panturrilha', anim: 'calfraise', alvo: 'reps', cues: ['Suba na ponta dos pés devagar', 'Desça controlando'] },
  alcance: { n: 'Alcance para o teto', anim: 'reach', alvo: 'hold', cues: ['Estique o braço como se pegasse algo no alto', 'Abra o peito; troque o braço na metade'] },

  sentar_levantar: { n: 'Sentar e levantar da cadeira', anim: 'squat_chair', alvo: 'reps', cues: ['Pés na largura do quadril', 'Desça devagar até encostar, sem desabar', 'Suba empurrando o chão com o pé inteiro'], seg: 'Cadeira firme, sem rodinhas, encostada na parede.' },
  agacha_livre: { n: 'Agachamento livre', anim: 'squat_air', alvo: 'reps', cues: ['Quadril vai para trás e para baixo', 'Joelhos apontam para os pés', 'Peito aberto, olhar à frente'] },
  agacha_pausa: { n: 'Agachamento com pausa', anim: 'squat_air', ms: 4400, alvo: 'reps', cues: ['Pare 2 s embaixo, sem relaxar', 'Suba firme'] },
  agacha_goblet: { n: 'Agachamento goblet', anim: 'squat_goblet', kb: true, alvo: 'reps', cues: ['Kettlebell colado no peito, segurando pelas alças', 'Cotovelos por dentro dos joelhos embaixo'] },

  flex_parede: { n: 'Flexão na parede', anim: 'pushup_wall', alvo: 'reps', cues: ['Mãos na altura do ombro', 'Corpo reto como uma tábua', 'Peito vai até perto da parede'] },
  flex_bancada: { n: 'Flexão na bancada', anim: 'pushup_counter', alvo: 'reps', cues: ['Mãos na borda da bancada', 'Corpo reto da cabeça ao calcanhar', 'Cotovelos a uns 45° do corpo'], seg: 'Bancada da cozinha ou mesa pesada. Nunca sofá nem cadeira.' },
  flex_joelho: { n: 'Flexão de joelhos', anim: 'pushup_knee', alvo: 'reps', cues: ['Joelhos num tapete ou toalha', 'Quadril alinhado, sem empinar', 'Desça o peito entre as mãos'] },
  flex_chao: { n: 'Flexão', anim: 'pushup_floor', adv: true, alvo: 'reps', cues: ['Abdômen e glúteo firmes', 'Peito quase no chão', 'Se a forma quebrar, volte para a de joelhos'] },

  ponte: { n: 'Ponte de glúteo', anim: 'bridge', alvo: 'reps', cues: ['Pés perto do bumbum', 'Suba empurrando os calcanhares', 'Aperte o glúteo em cima, sem arquear a lombar'] },
  ponte_pausa: { n: 'Ponte com pausa', anim: 'bridge', ms: 4800, alvo: 'reps', cues: ['Segure 2 s lá em cima', 'Desça devagar'] },
  ponte_uni: { n: 'Ponte com uma perna', anim: 'bridge_single', alvo: 'reps', cues: ['Uma perna esticada no ar', 'Quadril nivelado', 'Troque de perna na metade'] },

  remada_mochila: { n: 'Remada com mochila', anim: 'row_bag', alvo: 'reps', cues: ['Mochila com livros ou garrafas d’água (comece leve)', 'Puxe o cotovelo para trás, rumo ao bolso', 'Costas retas; mão livre no encosto. Troque de braço na metade'], seg: 'Apoie a mão livre numa cadeira firme ou na bancada.' },
  remada_pesada: { n: 'Remada com mochila pesada', anim: 'row_bag', ms: 3400, alvo: 'reps', cues: ['Mais garrafas na mochila', 'Pausa de 1 s com o cotovelo lá atrás', 'Troque de braço na metade'] },
  remada_kb: { n: 'Remada com kettlebell', anim: 'row_kb', kb: true, alvo: 'reps', cues: ['Puxe até o quadril', 'Ombro longe da orelha', 'Troque de braço na metade'] },

  prancha_bancada: { n: 'Prancha inclinada', anim: 'plank_counter', alvo: 'hold', cues: ['Antebraços na bancada', 'Corpo reto, abdômen firme', 'Respire normal, sem prender'] },
  prancha_joelho: { n: 'Prancha de joelhos', anim: 'plank_knee', alvo: 'hold', cues: ['Cotovelos embaixo dos ombros', 'Linha reta do joelho à cabeça'] },
  prancha: { n: 'Prancha', anim: 'plank_floor', adv: true, alvo: 'hold', cues: ['Glúteo e abdômen firmes', 'Pare se a lombar afundar'] },

  avanco_apoio: { n: 'Avanço para trás com apoio', anim: 'lunge_support', alvo: 'reps', cues: ['Segure o encosto da cadeira', 'Dê um passo para trás e desça devagar', 'Joelho da frente acima do pé. Alterne as pernas'], seg: 'Cadeira firme na sua frente, sem rodinhas.' },
  avanco: { n: 'Avanço para trás', anim: 'lunge_free', alvo: 'reps', cues: ['Passo largo para trás', 'Tronco em pé', 'Alterne as pernas'] },
  avanco_pausa: { n: 'Avanço com pausa', anim: 'lunge_free', ms: 4800, alvo: 'reps', cues: ['Pare 2 s embaixo', 'Joelho de trás perto do chão, sem bater'] },
  avanco_kb: { n: 'Avanço com kettlebell', anim: 'lunge_kb', kb: true, alvo: 'reps', cues: ['Kettlebell no peito', 'Passo para trás, tronco em pé'] },

  bom_dia: { n: 'Dobradiça lenta', anim: 'hinge', ms: 4000, alvo: 'reps', cues: ['Desça em 3 s levando o quadril para trás', 'Sinta alongar atrás da coxa', 'Suba apertando o glúteo'] },
  terra_mochila: { n: 'Terra romeno com mochila', anim: 'rdl_bag', alvo: 'reps', cues: ['Mochila perto das pernas', 'Quadril para trás, coluna reta', 'Pare quando sentir a parte de trás da coxa'] },
  terra_kb: { n: 'Terra com kettlebell', anim: 'kb_deadlift', kb: true, alvo: 'reps', cues: ['Kettlebell entre os pés', 'Peito aberto, empurre o chão', 'Fique em pé apertando o glúteo'] },
  swing_kb: { n: 'Swing com kettlebell', anim: 'kb_swing', kb: true, adv: true, alvo: 'reps', cues: ['O quadril empurra; os braços só guiam', 'Kettlebell até a altura do peito', 'Pare se a lombar reclamar'] },

  yw: { n: 'Y-W deitado', anim: 'yw_prone', alvo: 'reps', cues: ['Deitado de barriga para baixo', 'Braços em Y, tire do chão', 'Puxe os cotovelos em W apertando as escápulas'] },
  superman: { n: 'Super-homem', anim: 'superman', alvo: 'reps', cues: ['Braços e pernas sobem juntos, pouco', 'Olhar para o chão', 'Desça devagar'] },
  superman_pausa: { n: 'Super-homem com pausa', anim: 'superman', ms: 4400, alvo: 'reps', cues: ['Segure 2 s em cima', 'Sem jogar a cabeça para trás'] },

  deadbug_lento: { n: 'Dead bug lento', anim: 'deadbug', ms: 5600, alvo: 'reps', cues: ['Lombar colada no chão o tempo todo', 'Braço e perna opostos se afastam devagar', 'Se a lombar descolar, encurte o movimento'] },
  deadbug: { n: 'Dead bug', anim: 'deadbug', alvo: 'reps', cues: ['Solte o ar ao estender', 'Lombar sempre no chão'] },
  deadbug_pausa: { n: 'Dead bug com pausa', anim: 'deadbug', ms: 6400, alvo: 'reps', cues: ['Pare 2 s com braço e perna esticados'] },

  marcha_rapida: { n: 'Marcha acelerada', anim: 'march', ms: 1100, alvo: 'cardio', cues: ['Braços ativos', 'Ritmo que deixa a respiração forte, mas dá para falar'] },
  joelho_alto: { n: 'Joelho alto caminhando', anim: 'kneehigh', ms: 1200, alvo: 'cardio', cues: ['Joelho até a altura do quadril', 'Sem pular'] },
  joelho_rapido: { n: 'Joelho alto rápido', anim: 'kneehigh', ms: 750, adv: true, alvo: 'cardio', cues: ['Rápido, mas com o pé apoiando inteiro', 'Pode virar trote leve se o joelho estiver bem'] },
  boxe: { n: 'Boxe na sombra', anim: 'boxing', alvo: 'cardio', cues: ['Base firme, um pé à frente', 'Jab e direto; volte a mão para o rosto', 'Gire o quadril no direto'] },
  boxe_rapido: { n: 'Boxe rápido', anim: 'boxing', ms: 1100, alvo: 'cardio', cues: ['Socos curtos e rápidos', 'Respire a cada soco'] },
  escalador_bancada: { n: 'Escalador na bancada', anim: 'climber_counter', alvo: 'cardio', cues: ['Mãos firmes na bancada', 'Traga um joelho de cada vez', 'Corpo reto'], seg: 'Bancada ou mesa pesada que não escorrega.' },
  escalador_chao: { n: 'Escalador no chão', anim: 'climber_floor', adv: true, alvo: 'cardio', cues: ['Comece devagar', 'Quadril baixo e firme'] },
  step_jack: { n: 'Polichinelo sem pulo', anim: 'stepjack', alvo: 'cardio', cues: ['Um pé vai para o lado, braços sobem', 'Alterne os lados', 'Zero impacto'] },
  polichinelo: { n: 'Polichinelo', anim: 'jumpingjack', adv: true, alvo: 'cardio', cues: ['Aterrisse leve, na ponta do pé', 'Volte para o sem pulo se o joelho reclamar'] },

  // Treino K: kettlebell para ombro, costas, braços e core.
  desenv_kb2: { n: 'Desenvolvimento com as duas mãos', anim: 'kb_press2', kb: true, alvo: 'reps', cues: ['Segure o kettlebell pelas laterais da alça, na altura do peito', 'Empurre para cima até esticar os braços', 'Abdômen e glúteo firmes: a lombar não arqueia'] },
  desenv_kb: { n: 'Desenvolvimento com um braço', anim: 'kb_press', kb: true, alvo: 'reps', cues: ['Kettlebell apoiado no antebraço, junto ao ombro', 'Empurre até esticar, bíceps perto da orelha', 'Troque de braço na metade'], seg: 'Se o ombro doer, volte para o de duas mãos.' },
  pullover_kb: { n: 'Pullover com kettlebell', anim: 'kb_pullover', kb: true, alvo: 'reps', cues: ['Deitado, joelhos dobrados, kettlebell pelas laterais da alça', 'Leve os braços para trás da cabeça só até onde a lombar fica no chão', 'Volte puxando até em cima do peito'] },
  pullover_kb_pausa: { n: 'Pullover com pausa', anim: 'kb_pullover', ms: 4800, kb: true, alvo: 'reps', cues: ['Pare 2 s com os braços atrás da cabeça', 'Costas largas, sem arquear'] },
  rosca_kb: { n: 'Rosca com kettlebell', anim: 'kb_curl', kb: true, alvo: 'reps', cues: ['Segure pelas laterais da alça, com as duas mãos', 'Cotovelos colados no corpo; só o antebraço se move', 'Desça devagar, sem balançar o tronco'] },
  rosca_kb_lenta: { n: 'Rosca lenta', anim: 'kb_curl', ms: 4400, kb: true, alvo: 'reps', cues: ['Suba em 1 s e desça em 3 s', 'Pare um instante lá em cima'] },
  triceps_kb: { n: 'Tríceps acima da cabeça', anim: 'kb_triceps', kb: true, alvo: 'reps', cues: ['Kettlebell pelas laterais da alça, braços esticados para cima', 'Dobre só os cotovelos, levando o peso para trás da cabeça', 'Cotovelos apontam para o teto'], seg: 'Comece leve. Pode fazer sentado numa cadeira firme.' },
  triceps_kb_lenta: { n: 'Tríceps lento', anim: 'kb_triceps', ms: 4600, kb: true, alvo: 'reps', cues: ['Desça em 3 s', 'Estique sem travar o cotovelo com tranco'] },
  deadbug_kb: { n: 'Dead bug com kettlebell', anim: 'deadbug_kb', kb: true, alvo: 'reps', cues: ['Kettlebell nas duas mãos, braços esticados acima do peito', 'Só as pernas se alternam', 'Lombar colada no chão o tempo todo'] },
  mala_kb: { n: 'Carregamento de mala', anim: 'kb_carry', kb: true, alvo: 'hold', cues: ['Kettlebell numa mão, ao lado da coxa', 'Marche no lugar sem deixar o tronco tombar para o lado', 'Troque de lado na metade'] },

  // Alternados (D04): mesmo nível do degrau em ALT, um treino sim, um não.
  agacha_sumo: { n: 'Agachamento sumô', anim: 'squat_sumo', alvo: 'reps', cues: ['Pés bem afastados, pontas viradas para fora', 'Desça reto, joelhos seguindo a direção dos pés', 'Suba apertando o glúteo e a parte de dentro da coxa'] },
  prancha_lateral: { n: 'Prancha lateral de joelhos', anim: 'sideplank_knee', alvo: 'hold', cues: ['Deitado de lado, cotovelo embaixo do ombro, joelhos dobrados', 'Tire o quadril do chão até o corpo ficar reto', 'Troque de lado na metade'] },
  abducao_lado: { n: 'Abdução deitado de lado', anim: 'side_abduction', alvo: 'reps', cues: ['Deitado de lado, perna de baixo dobrada se precisar', 'Suba a perna de cima esticada, sem girar o pé para o teto', 'Desça devagar. Troque de lado na metade'] },
  perdigueiro: { n: 'Perdigueiro', anim: 'birddog', alvo: 'reps', cues: ['Quatro apoios: mãos embaixo dos ombros, joelhos embaixo do quadril', 'Estique um braço e a perna oposta, devagar', 'Costas paradas como uma mesa. Alterne os lados'] },
  elevacao_lateral: { n: 'Elevação lateral com garrafas', anim: 'lateral_raise', alvo: 'reps', cues: ['Uma garrafa de água em cada mão (comece com 500 ml)', 'Suba os braços pelos lados até a altura do ombro', 'Cotovelos levemente dobrados; desça em 2 s'], seg: 'Se o ombro beliscar, suba só até onde não dói.' },
  chute_frontal: { n: 'Chute frontal alternado', anim: 'front_kick', alvo: 'cardio', cues: ['Guarda alta, como no boxe', 'Suba o joelho e estique a perna para a frente, sem tranco', 'Alterne as pernas no seu ritmo'], seg: 'Chute baixo no começo. Perdeu o equilíbrio, apoie numa parede.' },

  cadeirinha: { n: 'Cadeirinha na parede', anim: 'wall_sit', alvo: 'hold', cues: ['Costas inteiras apoiadas na parede', 'Deslize para baixo até onde for confortável, no máximo coxas paralelas ao chão', 'Joelhos em cima dos tornozelos; respire sem prender'], seg: 'Se o joelho incomodar, fique mais alto. Para sair, suba deslizando.' },
  supino_chao: { n: 'Supino no chão com garrafas', anim: 'floor_press', alvo: 'reps', cues: ['Deitado de costas, joelhos dobrados', 'Garrafas de água ou mochila nas mãos, acima do peito', 'Desça até os cotovelos chegarem perto do chão e empurre de volta'] },
  puxada_toalha: { n: 'Puxada com toalha', anim: 'towel_pull', alvo: 'reps', cues: ['Toalha esticada acima da cabeça, mãos bem afastadas', 'Puxe as mãos para fora o tempo todo, deixando a toalha esticada', 'Desça os cotovelos até a altura do ombro, apertando as costas'] },
  pressao_joelho: { n: 'Pressão mão-joelho', anim: 'knee_press', alvo: 'hold', cues: ['Deitado de costas, joelhos e quadril dobrados a 90°', 'Mãos empurram os joelhos, joelhos empurram as mãos', 'Lombar colada no chão; respire sem prender'] },
  agacha_lateral: { n: 'Agachamento lateral', anim: 'lateral_squat', alvo: 'reps', cues: ['Pés bem afastados', 'Leve o quadril para um lado dobrando aquele joelho; a outra perna fica esticada', 'Volte ao centro e troque de lado. Desça só até onde for confortável'], seg: 'Pode segurar no encosto de uma cadeira à frente.' },
  dobradica_uni: { n: 'Dobradiça numa perna com apoio', anim: 'single_hinge', alvo: 'reps', cues: ['Mão na parede para o equilíbrio', 'Incline o tronco enquanto a perna de trás sobe esticada', 'Suba apertando o glúteo. Troque de perna na metade'] },
  nadador: { n: 'Nadador deitado', anim: 'swimmer', alvo: 'reps', cues: ['Deitado de barriga para baixo, braços à frente', 'Tire braços e peito um pouco do chão', 'Leve os braços pelos lados até o quadril e volte'] },
  soco_cima: { n: 'Socos para cima', anim: 'uppercut', alvo: 'cardio', cues: ['Base firme, guarda alta', 'Soque para o teto, alternando os braços', 'Joelhos soltos; respire a cada soco'] },
  joelho_cotovelo: { n: 'Joelho no cotovelo em pé', anim: 'cross_crunch', alvo: 'cardio', cues: ['Mãos atrás da cabeça', 'Suba um joelho e leve o cotovelo oposto até ele', 'Alterne os lados no seu ritmo'] },
  passo_lateral: { n: 'Passo lateral com braços', anim: 'side_step', alvo: 'cardio', cues: ['Um passo largo para o lado, abrindo os braços', 'Junte os pés e vá para o outro lado', 'Sem pulo; acelere o ritmo aos poucos'] },

  // Calistenia difícil: hard = só com o peso-alvo (D02) e a fase 3.
  agacha_salto: { n: 'Agachamento com salto', anim: 'squat_jump', hard: true, alvo: 'reps', cues: ['Desça até a metade levando os braços para trás', 'Suba explodindo e estique o corpo no ar', 'Aterrisse macio, joelhos dobrando, e já desça de novo'], seg: 'Tem impacto. Se o joelho doer, pare e volte para o nível anterior.' },
  flex_declinada: { n: 'Flexão com pés na cadeira', anim: 'pushup_decline', hard: true, alvo: 'reps', cues: ['Pés no assento, mãos no chão um pouco além dos ombros', 'Corpo reto: o quadril não cai nem empina', 'Desça o peito até perto do chão'], seg: 'Cadeira firme encostada na parede, sem rodinhas.' },
  bulgaro: { n: 'Agachamento búlgaro', anim: 'split_squat', hard: true, alvo: 'reps', cues: ['Peito do pé de trás no assento da cadeira', 'Desça reto, joelho da frente acima do pé', 'Troque de perna na metade'], seg: 'Cadeira firme encostada na parede. Se perder o equilíbrio, apoie uma mão na parede.' },
  burpee: { n: 'Burpee sem flexão', anim: 'burpee', hard: true, alvo: 'cardio', cues: ['Agache e apoie as mãos no chão', 'Leve os pés para trás até a prancha e traga de volta', 'Fique em pé e dê um pulo leve'], seg: 'Tem impacto. Se o joelho ou a lombar reclamar, volte para o polichinelo.' },
  // Níveis acima do topo (D05, 26/11/2026): todos com hard = peso-alvo e fase 3.
  // shortcut: flex_arqueiro, superman_t, escalador_cruzado, desenv_fundo reaproveitam o desenho de perfil, que não mostra o movimento lateral.
  flex_toque: { n: 'Flexão com toque no ombro', anim: 'pushup_tap', hard: true, alvo: 'reps', cues: ['Desça e suba numa flexão inteira', 'Em cima, toque o ombro oposto com uma mão, depois com a outra', 'Quadril parado; pés um pouco mais abertos ajudam'] },
  flex_arqueiro: { n: 'Flexão arqueiro', anim: 'pushup_floor', ms: 3800, hard: true, alvo: 'reps', cues: ['Mãos bem afastadas', 'Desça para o lado de um braço; o outro fica esticado', 'Alterne os lados a cada repetição'] },
  flex_palmas: { n: 'Flexão com palmas', anim: 'pushup_clap', hard: true, alvo: 'reps', cues: ['Desça e empurre o chão com força', 'Bata palmas no ar e volte com os cotovelos macios', 'Pare se perder a forma; poucas e boas'], seg: 'Comece sobre um tapete. Punho ou ombro doendo, volte um nível.' },
  agacha_cossaco: { n: 'Agachamento cossaco', anim: 'cossack', hard: true, alvo: 'reps', cues: ['Pés bem afastados', 'Desça para um lado; a outra perna fica esticada, ponta do pé para cima', 'Calcanhar da perna dobrada no chão. Alterne os lados'] },
  pistola_cadeira: { n: 'Pistola até a cadeira', anim: 'pistol_chair', hard: true, alvo: 'reps', cues: ['Uma perna esticada à frente, a outra faz o trabalho', 'Desça devagar até sentar na cadeira', 'Suba só com essa perna. Troque na metade'], seg: 'Cadeira firme encostada na parede.' },
  salto_agrupado: { n: 'Salto agrupado', anim: 'tuck_jump', hard: true, alvo: 'reps', cues: ['Agache um pouco e salte', 'No ar, traga os joelhos para o peito', 'Aterrisse macio, joelhos dobrados'], seg: 'Piso firme e tênis. Joelho doendo, volte um nível.' },
  ponte_cadeira: { n: 'Ponte com pés na cadeira', anim: 'bridge_chair', hard: true, alvo: 'reps', cues: ['Calcanhares no assento da cadeira', 'Suba o quadril até alinhar joelho, quadril e ombro', 'Desça devagar'], seg: 'Cadeira firme, encostada na parede para não escorregar.' },
  ponte_marcha: { n: 'Ponte com marcha', anim: 'bridge_march', hard: true, alvo: 'reps', cues: ['Suba na ponte e fique lá em cima', 'Tire um pé do chão, volte e tire o outro', 'Quadril não cai nem gira'] },
  ponte_uni_cadeira: { n: 'Ponte numa perna com pé na cadeira', anim: 'bridge_single_chair', hard: true, alvo: 'reps', cues: ['Um calcanhar na cadeira, a outra perna para o alto', 'Suba o quadril empurrando a cadeira', 'Troque de perna na metade'], seg: 'Cadeira firme, encostada na parede.' },
  remada_livre: { n: 'Remada curvada sem apoio', anim: 'row_free', hard: true, alvo: 'reps', cues: ['Mochila pesada nas duas mãos', 'Tronco inclinado, costas retas, joelhos soltos', 'Puxe a mochila até a barriga'] },
  remada_livre_pausa: { n: 'Remada curvada com pausa', anim: 'row_free', ms: 4200, hard: true, alvo: 'reps', cues: ['Igual à remada curvada', 'Segure 2 s com a mochila na barriga', 'Desça em 3 s'] },
  prancha_toque: { n: 'Prancha com toque no ombro', anim: 'plank_tap', hard: true, alvo: 'reps', cues: ['Prancha alta, braços esticados', 'Toque o ombro oposto, alternando as mãos', 'Quadril parado, sem balançar'] },
  prancha_sobe: { n: 'Prancha sobe e desce', anim: 'plank_updown', hard: true, alvo: 'reps', cues: ['Comece com os antebraços no chão', 'Suba uma mão, depois a outra, até a prancha alta', 'Desça um braço de cada vez e alterne qual começa'] },
  prancha_oposto: { n: 'Prancha com braço e perna opostos', anim: 'plank_opposite', hard: true, alvo: 'reps', cues: ['Prancha alta', 'Estique um braço à frente e a perna oposta para trás', 'Segure 2 s e troque'] },
  avanco_joelho: { n: 'Avanço com joelho alto', anim: 'lunge_knee', hard: true, alvo: 'reps', cues: ['Passo para trás e desça', 'Na subida, traga o joelho de trás até a altura do quadril', 'Troque de perna na metade'] },
  bulgaro_pausa: { n: 'Búlgaro com pausa', anim: 'split_squat', ms: 5000, hard: true, alvo: 'reps', cues: ['Pé de trás no assento da cadeira', 'Segure 2 s embaixo', 'Suba empurrando com a perna da frente'], seg: 'Cadeira encostada na parede.' },
  avanco_salto: { n: 'Avanço com salto', anim: 'jump_lunge', hard: true, alvo: 'reps', cues: ['Comece no avanço', 'Salte e troque as pernas no ar', 'Aterrisse macio e desça direto no outro avanço'], seg: 'Piso firme. Joelho doendo, volte um nível.' },
  dobradica_livre: { n: 'Dobradiça numa perna sem apoio', anim: 'single_hinge_free', hard: true, alvo: 'reps', cues: ['Sem apoio na parede', 'Incline o tronco e suba a perna de trás esticada', 'Suba apertando o glúteo. Troque na metade'] },
  dobradica_livre_pausa: { n: 'Dobradiça numa perna com pausa', anim: 'single_hinge_free', ms: 5200, hard: true, alvo: 'reps', cues: ['Igual à dobradiça sem apoio', 'Segure 2 s embaixo', 'Quadril reto, sem abrir para o lado'] },
  superman_t: { n: 'Super-homem em T', anim: 'superman', ms: 4400, hard: true, alvo: 'reps', cues: ['Deitado de barriga para baixo', 'Braços abertos em T, polegares para cima', 'Tire peito e pernas do chão, segure 2 s'] },
  prancha_reversa: { n: 'Prancha reversa', anim: 'reverse_plank', hard: true, alvo: 'reps', cues: ['Sentado, mãos no chão atrás do quadril, dedos para os pés', 'Suba o quadril até o corpo ficar reto', 'Segure 2 s e desça'] },
  canoa: { n: 'Canoa', anim: 'hollow', hard: true, alvo: 'hold', cues: ['Deitado de costas, lombar colada no chão', 'Tire ombros e pernas do chão, braços para trás', 'Se a lombar descolar, dobre os joelhos'] },
  canivete_alt: { n: 'Canivete alternado', anim: 'vup_single', hard: true, alvo: 'reps', cues: ['Deitado, braços para trás', 'Suba tronco e uma perna esticada, mãos no pé', 'Desça devagar e troque de perna'] },
  canivete: { n: 'Canivete', anim: 'vup', hard: true, alvo: 'reps', cues: ['Deitado, braços para trás', 'Suba tronco e as duas pernas juntas', 'Desça devagar, sem largar no chão'] },
  corda: { n: 'Corda imaginária', anim: 'jump_rope', hard: true, alvo: 'cardio', cues: ['Saltinhos baixos na ponta dos pés', 'Punhos giram como se batessem a corda', 'Ritmo constante'] },
  salto_tesoura: { n: 'Salto tesoura', anim: 'jump_lunge', ms: 1300, hard: true, alvo: 'cardio', cues: ['Uma perna à frente, outra atrás', 'Salte e troque as pernas no ar', 'Avanço curto, aterrisse macio'], seg: 'Piso firme. Joelho doendo, volte um nível.' },
  boxe_agacha: { n: 'Boxe com agachamento', anim: 'box_squat', hard: true, alvo: 'cardio', cues: ['Dois socos rápidos', 'Agache com a guarda alta', 'Suba e repita'] },
  boxe_chute: { n: 'Boxe com chute frontal', anim: 'box_kick', hard: true, alvo: 'cardio', cues: ['Dois socos', 'Chute à frente com a sola do pé', 'Alterne a perna do chute'] },
  escalador_cruzado: { n: 'Escalador cruzado', anim: 'climber_floor', ms: 1500, hard: true, alvo: 'cardio', cues: ['Prancha alta', 'Leve o joelho até o cotovelo oposto', 'Quadril baixo; alterne no seu ritmo'] },
  escalador_rapido: { n: 'Escalador rápido', anim: 'climber_floor', ms: 800, hard: true, alvo: 'cardio', cues: ['Prancha alta firme', 'Troque as pernas rápido', 'Ombros em cima das mãos'] },
  prancha_polichinelo: { n: 'Prancha com polichinelo', anim: 'plank_jack', hard: true, alvo: 'cardio', cues: ['Prancha alta', 'Abra e feche os pés com saltinhos', 'Quadril parado na altura dos ombros'] },
  burpee_flexao: { n: 'Burpee com flexão', anim: 'burpee_pushup', hard: true, alvo: 'cardio', cues: ['Mãos no chão, pés para trás', 'Uma flexão completa', 'Pés de volta e salte com os braços para cima'], seg: 'Piso firme. Punho ou joelho doendo, volte um nível.' },
  salto_estrela: { n: 'Salto estrela', anim: 'star_jump', hard: true, alvo: 'cardio', cues: ['Agache um pouco', 'Salte abrindo braços e pernas em X', 'Aterrisse com os pés juntos e joelhos macios'], seg: 'Piso firme e tênis.' },
  desenv_ajoelhado: { n: 'Desenvolvimento ajoelhado', anim: 'kb_press_kneel', kb: true, hard: true, alvo: 'reps', cues: ['Um joelho no chão, o outro pé à frente', 'Glúteo de trás apertado', 'Empurre o kettlebell para cima sem arquear a lombar. Troque na metade'] },
  desenv_fundo: { n: 'Desenvolvimento com kettlebell invertido', anim: 'kb_press', ms: 4200, kb: true, hard: true, alvo: 'reps', cues: ['Segure o kettlebell pela alça com o peso para cima', 'Aperte forte a alça e suba devagar', 'Comece leve; troque de braço na metade'] },
  pullover_ponte: { n: 'Pullover na ponte', anim: 'kb_pullover_bridge', kb: true, hard: true, alvo: 'reps', cues: ['Suba na ponte e fique lá', 'Leve o kettlebell para trás da cabeça e volte', 'Quadril não cai'] },
  rosca_concentrada: { n: 'Rosca concentrada', anim: 'kb_curl_seated', kb: true, hard: true, alvo: 'reps', cues: ['Sentado, cotovelo apoiado na parte de dentro da coxa', 'Suba o kettlebell até o ombro', 'Desça em 3 s. Troque de braço na metade'] },
  triceps_chao: { n: 'Tríceps deitado', anim: 'kb_skull', kb: true, hard: true, alvo: 'reps', cues: ['Deitado, kettlebell acima do peito', 'Dobre só os cotovelos, levando o peso para perto da testa', 'Volte esticando. Cotovelos apontados para cima'] },
  meio_turco: { n: 'Meio levantamento turco', anim: 'kb_halfgetup', kb: true, hard: true, alvo: 'reps', cues: ['Deitado, kettlebell no alto com o braço esticado', 'Suba apoiando o cotovelo e depois a mão livre', 'Olho no kettlebell; desça devagar. Troque na metade'] },
  moinho: { n: 'Moinho', anim: 'kb_windmill', kb: true, hard: true, alvo: 'reps', cues: ['Kettlebell no alto, braço esticado', 'Empurre o quadril para o lado e desça a outra mão pela perna', 'Olho no kettlebell. Troque na metade'] },
};

// Escadas de progressão por padrão de movimento (índice = nível).
// D05 (26/11/2026): os níveis novos entram só no fim (o índice salvo não muda) e todos são hard.
const LADDERS = {
  squat: ['sentar_levantar', 'agacha_livre', 'agacha_pausa', 'agacha_goblet', 'agacha_salto', 'agacha_cossaco', 'pistola_cadeira', 'salto_agrupado'],
  push: ['flex_parede', 'flex_bancada', 'flex_joelho', 'flex_chao', 'flex_declinada', 'flex_toque', 'flex_arqueiro', 'flex_palmas'],
  bridge: ['ponte', 'ponte_pausa', 'ponte_uni', 'ponte_cadeira', 'ponte_marcha', 'ponte_uni_cadeira'],
  row: ['remada_mochila', 'remada_pesada', 'remada_kb', 'remada_livre', 'remada_livre_pausa'],
  plank: ['prancha_bancada', 'prancha_joelho', 'prancha', 'prancha_toque', 'prancha_sobe', 'prancha_oposto'],
  lunge: ['avanco_apoio', 'avanco', 'avanco_pausa', 'avanco_kb', 'bulgaro', 'avanco_joelho', 'bulgaro_pausa', 'avanco_salto'],
  hinge: ['bom_dia', 'terra_mochila', 'terra_kb', 'swing_kb', 'dobradica_livre', 'dobradica_livre_pausa'],
  back: ['yw', 'superman', 'superman_pausa', 'superman_t', 'prancha_reversa'],
  core: ['deadbug_lento', 'deadbug', 'deadbug_pausa', 'canoa', 'canivete_alt', 'canivete'],
  knee: ['marcha_rapida', 'joelho_alto', 'joelho_rapido', 'corda', 'salto_tesoura'],
  box: ['boxe', 'boxe_rapido', 'boxe_agacha', 'boxe_chute'],
  climb: ['escalador_bancada', 'escalador_chao', 'escalador_cruzado', 'escalador_rapido', 'prancha_polichinelo'],
  jack: ['step_jack', 'polichinelo', 'burpee', 'burpee_flexao', 'salto_estrela'],
  press: ['desenv_kb2', 'desenv_kb', 'desenv_ajoelhado', 'desenv_fundo'],
  pull: ['pullover_kb', 'pullover_kb_pausa', 'pullover_ponte'],
  curl: ['rosca_kb', 'rosca_kb_lenta', 'rosca_concentrada'],
  tri: ['triceps_kb', 'triceps_kb_lenta', 'triceps_chao'],
  kcore: ['deadbug_kb', 'mala_kb', 'meio_turco', 'moinho'],
};
// D04 (26/11/2026): o degrau da esquerda reveza com o da direita, um treino sim, um não, do mesmo tipo (A, B, C ou K).
const ALT = { agacha_livre: 'agacha_sumo', prancha_joelho: 'prancha_lateral', ponte: 'abducao_lado', deadbug_lento: 'perdigueiro', desenv_kb2: 'elevacao_lateral', marcha_rapida: 'chute_frontal',
  sentar_levantar: 'cadeirinha', flex_parede: 'supino_chao', remada_mochila: 'puxada_toalha', prancha_bancada: 'pressao_joelho', avanco_apoio: 'agacha_lateral',
  bom_dia: 'dobradica_uni', yw: 'nadador', boxe: 'soco_cima', escalador_bancada: 'joelho_cotovelo', step_jack: 'passo_lateral' };
const ALT_OF = Object.fromEntries(Object.entries(ALT).map(([a, b]) => [b, a]));
const PAT_NAME = { squat: 'Agachar', push: 'Empurrar', bridge: 'Glúteo', row: 'Puxar', plank: 'Prancha', lunge: 'Avanço', hinge: 'Quadril', back: 'Costas', core: 'Abdômen', knee: 'Marcha', box: 'Boxe', climb: 'Escalador', jack: 'Polichinelo',
  press: 'Ombro', pull: 'Pullover', curl: 'Bíceps', tri: 'Tríceps', kcore: 'Core com peso' };

// Músculos principais e os que também trabalham (anatomia básica de cada movimento; não é medição de ativação).
const MUSCLES = [
  ['ombro_lat', 'Lateral do ombro', ['elevacao_lateral'], ['desenv_kb2', 'desenv_kb']],
  ['obliquo', 'Lateral da barriga', ['prancha_lateral', 'moinho'], ['mala_kb', 'perdigueiro', 'joelho_cotovelo', 'escalador_cruzado', 'meio_turco']],
  ['gluteo_lat', 'Lateral do glúteo', ['abducao_lado'], ['bulgaro', 'avanco_apoio', 'ponte_uni', 'agacha_lateral', 'passo_lateral']],
  ['adutor', 'Parte de dentro da coxa', ['agacha_sumo', 'agacha_lateral', 'agacha_cossaco'], []],
  ['peito', 'Peito', ['flex_parede', 'flex_bancada', 'flex_joelho', 'flex_chao', 'flex_declinada', 'supino_chao', 'flex_toque', 'flex_arqueiro', 'flex_palmas'], ['pullover_kb', 'pullover_kb_pausa']],
  ['ombro', 'Ombros', ['desenv_kb2', 'desenv_kb', 'desenv_ajoelhado', 'desenv_fundo'], ['flex_parede', 'flex_bancada', 'flex_joelho', 'flex_chao', 'flex_declinada', 'yw', 'boxe', 'boxe_rapido', 'supino_chao', 'nadador', 'soco_cima', 'flex_toque', 'flex_palmas', 'prancha_toque', 'prancha_sobe', 'prancha_reversa', 'superman_t', 'meio_turco', 'moinho']],
  ['costas', 'Costas', ['remada_mochila', 'remada_pesada', 'remada_kb', 'pullover_kb', 'pullover_kb_pausa', 'yw', 'superman', 'superman_pausa', 'puxada_toalha', 'nadador', 'remada_livre', 'remada_livre_pausa', 'superman_t', 'pullover_ponte'], ['terra_mochila', 'terra_kb', 'swing_kb']],
  ['biceps', 'Bíceps', ['rosca_kb', 'rosca_kb_lenta', 'rosca_concentrada'], ['remada_mochila', 'remada_pesada', 'remada_kb', 'puxada_toalha', 'remada_livre', 'remada_livre_pausa']],
  ['triceps', 'Tríceps', ['triceps_kb', 'triceps_kb_lenta', 'triceps_chao'], ['flex_parede', 'flex_bancada', 'flex_joelho', 'flex_chao', 'flex_declinada', 'desenv_kb2', 'desenv_kb', 'supino_chao', 'flex_toque', 'flex_arqueiro', 'flex_palmas']],
  ['core', 'Abdômen e core', ['prancha_bancada', 'prancha_joelho', 'prancha', 'prancha_lateral', 'perdigueiro', 'deadbug_lento', 'deadbug', 'deadbug_pausa', 'deadbug_kb', 'mala_kb', 'pressao_joelho', 'prancha_toque', 'prancha_sobe', 'prancha_oposto', 'canoa', 'canivete_alt', 'canivete', 'meio_turco'], ['escalador_bancada', 'escalador_chao', 'agacha_goblet', 'flex_chao', 'flex_declinada', 'burpee', 'ponte_marcha', 'prancha_polichinelo', 'escalador_cruzado', 'escalador_rapido', 'desenv_ajoelhado', 'pullover_ponte']],
  ['gluteo', 'Glúteos', ['ponte', 'ponte_pausa', 'ponte_uni', 'bom_dia', 'terra_mochila', 'terra_kb', 'swing_kb', 'dobradica_uni', 'ponte_cadeira', 'ponte_marcha', 'ponte_uni_cadeira', 'dobradica_livre', 'dobradica_livre_pausa'], ['sentar_levantar', 'agacha_livre', 'agacha_pausa', 'agacha_goblet', 'avanco_apoio', 'avanco', 'avanco_pausa', 'avanco_kb', 'agacha_salto', 'bulgaro', 'cadeirinha', 'agacha_cossaco', 'pistola_cadeira', 'salto_agrupado', 'avanco_joelho', 'bulgaro_pausa', 'avanco_salto', 'prancha_reversa']],
  ['quad', 'Frente da coxa', ['sentar_levantar', 'agacha_livre', 'agacha_sumo', 'agacha_pausa', 'agacha_goblet', 'agacha_salto', 'avanco_apoio', 'avanco', 'avanco_pausa', 'avanco_kb', 'bulgaro', 'cadeirinha', 'pistola_cadeira', 'salto_agrupado', 'avanco_joelho', 'bulgaro_pausa', 'avanco_salto'], ['burpee', 'agacha_lateral', 'agacha_cossaco', 'boxe_agacha', 'salto_tesoura', 'burpee_flexao']],
  ['post', 'Posterior da coxa', ['bom_dia', 'terra_mochila', 'terra_kb', 'dobradica_uni', 'ponte_cadeira', 'ponte_uni_cadeira', 'dobradica_livre', 'dobradica_livre_pausa'], ['swing_kb', 'ponte_uni']],
  ['pant', 'Panturrilha', ['panturrilha'], ['joelho_rapido', 'polichinelo', 'agacha_salto', 'burpee', 'corda', 'salto_agrupado', 'salto_estrela']],
  ['cardio', 'Coração e fôlego', ['marcha_rapida', 'chute_frontal', 'joelho_alto', 'joelho_rapido', 'boxe', 'boxe_rapido', 'escalador_bancada', 'escalador_chao', 'step_jack', 'polichinelo', 'burpee', 'soco_cima', 'joelho_cotovelo', 'passo_lateral', 'corda', 'salto_tesoura', 'boxe_agacha', 'boxe_chute', 'escalador_cruzado', 'escalador_rapido', 'prancha_polichinelo', 'burpee_flexao', 'salto_estrela'], ['swing_kb', 'agacha_salto']],
];

const WORKOUTS = {
  A: { n: 'Força A', sub: 'Agachar e empurrar', slots: ['squat', 'push', 'bridge', 'row', 'plank'] },
  B: { n: 'Força B', sub: 'Avançar e puxar', slots: ['lunge', 'hinge', 'push', 'back', 'core'] },
  C: { n: 'Cardio leve', sub: 'Coração acelerado', slots: ['knee', 'box', 'squat', 'climb', 'jack'] },
  K: { n: 'Força K', sub: 'Ombro, costas, braços e core', slots: ['press', 'pull', 'curl', 'tri', 'kcore'] },
};
const ROTATION = ['A', 'B', 'C'];
// D02 (26/11/2026): os exercícios hard liberam com o último peso <= o peso-limite e fase 3; voltam a travar se o peso subir.
// D03 (26/11/2026): o limite vem de uma linha de IMC, não de kg fixo: 28,6 × altura² (ex.: 1,75 m → 87,6 kg).
// Regra do app, sem fonte científica. Vale pela altura de cada pessoa; quem digitar um valor em Ajustes fixa o seu.
const HARD_BMI = 28.6;
// D01 (26/11/2026): com kettlebell, o treino K entra como 4º do rodízio.
const rotationOf = st => st.prefs.kb ? ROTATION.concat('K') : ROTATION;
const WARMUP = [['marcha', 40], ['circulos', 20], ['dobradica', 30], ['meio_agacha', 30]];
const COOLDOWN = [['respira', 30], ['flexor', 30]];
const WARM_SHORT = [['marcha', 30], ['circulos', 30]];
const COOL_SHORT = [['respira', 30]];
const PAUSA = [['sentar_levantar', 40], ['marcha', 40], ['flexor', 20], ['alcance', 20]];

// Fases: work/rest em segundos; avanço exige semanas E treinos completos.
const PHASES = [
  { n: 'Despertar', work: 30, rest: 30, weeks: 2, min: 6, rpe: '5–6 de 10', d: 'Ensinar o corpo a se mexer de novo. Termine com a sensação de que dava para fazer mais.' },
  { n: 'Base', work: 40, rest: 20, weeks: 2, min: 6, rpe: '6–7 de 10', d: 'Mesmo tempo total, mais trabalho. As primeiras variações mais difíceis aparecem.' },
  { n: 'Construção', work: 45, rest: 15, weeks: 4, min: 12, rpe: '7 de 10', d: 'Flexão no chão, prancha e um pouco de impacto liberados conforme seu retorno.' },
  { n: 'Força', work: 50, rest: 10, weeks: 0, min: 0, rpe: '7–8 de 10', d: 'Treino denso. Opção de uma rodada extra (cerca de 19 min).' },
];
const ROUNDS = 2, ROUND_BREAK = 30;

const BADGES = [
  ['first', 'Primeiro treino'], ['week', 'Semana cumprida'], ['streak2', '2 semanas seguidas'], ['streak4', '4 semanas seguidas'],
  ['s10', '10 treinos'], ['s25', '25 treinos'], ['s50', '50 treinos'], ['back', 'Voltou depois de pausa'],
  ['ph2', 'Fase Base'], ['ph3', 'Fase Construção'], ['ph4', 'Fase Força'], ['kb', 'Kettlebell conquistado'],
  ['kg1', 'Primeiro quilo a menos'], ['bmi30', 'IMC abaixo de 30'], ['p5', '−5% do peso'], ['p10', '−10% do peso'],
  ['steps10', 'Dia de 10 mil passos'], ['hab7', '7 dias de hábitos'], ['min150', 'Semana de 150 min'],
];

const HABITS = [
  ['prot', 'Proteína no almoço e no jantar', 'Na sua porção em gramas (aba Comida)'],
  ['veg', 'Metade do prato com salada ou legumes', 'No almoço e no jantar'],
  ['lanche', 'Lanche da tarde planejado', 'Proteína às 16h para não chegar com fome à noite'],
  ['walk', 'Caminhada de 10 min depois do almoço', 'Corta a vontade de doce e ajuda a glicose'],
  ['agua', 'Água: 3 garrafas de 1 L', 'Regra prática; urina clara é o sinal'],
  ['refri', 'Zero refrigerante e suco de caixinha', 'Refrigerante zero ou água com gás valem'],
  ['doce', 'Doce só planejado', 'No máximo 2 quadradinhos de chocolate 70% ou uma fruta'],
  ['sono', 'Dormir 7 horas ou mais', 'Sono curto aumenta a fome no dia seguinte'],
];

// O que escorregou no dia (marcado por quem usa). [id, frase completa, forma curta]
const BAD = [
  ['doce', 'Doce ou sobremesa fora do plano', 'doce'],
  ['frit', 'Fast food, fritura ou pizza', 'fast food ou fritura'],
  ['alcool', 'Bebida alcoólica', 'álcool'],
  ['refri', 'Refrigerante ou suco de caixinha', 'refrigerante'],
  ['porcao', 'Repeti o prato', 'repeti o prato'],
  ['mal', 'Comi até passar mal', 'passar mal'],
  ['pulou', 'Pulei uma refeição', 'refeição pulada'],
];

// D07 (27/11/2026): cadastro de alimentação e porções em gramas pela meta de cada pessoa.
// Por 100 g: [kcal, proteína g]. Tabela TACO 4ª ed. (NEPA/Unicamp 2011), lida em cfn.org.br.
const TACO = { frango: [159, 32.0], patinho: [219, 35.9], ovo: [146, 13.3], atum: [166, 26.2], arroz: [128, 2.5], feijao: [76, 4.8],
  lentilha: [93, 6.3], batatadoce: [77, 0.6], queijo: [264, 17.4], iogurte: [51, 4.1], tofu: [64, 6.6], azeite: [884, 0] };
// Peso das medidas caseiras (g): UFG, Faculdade de Nutrição, Profa. Mara Reis Silva, "Medidas caseiras" (ano não verificado).
const MEDIDA = { colherArroz: 25, conchaFeijao: 160, colherLentilha: 20, ovo: 50, queijoFatia: 30, iogurteCopo: 150, colherAzeite: 10 };
const FOOD_Q = {
  cafe: [['pula', 'Pulo o café da manhã'], ['casa', 'Tomo café em casa'], ['rua', 'Tomo café na rua ou no trabalho']],
  almoco: [['fora', 'Fora (restaurante, quilo, prato feito)'], ['marmita', 'Marmita levada de casa'], ['casa', 'Em casa']],
  dieta: [['tudo', 'Como de tudo'], ['veg', 'Vegetariano (como ovo e leite)']],
  dif: [['doce', 'Vontade de doce depois do almoço'], ['noite', 'Belisco à noite'], ['tarde', 'Chego com muita fome no fim da tarde'],
    ['refri', 'Refrigerante ou suco de caixinha'], ['fds', 'Fim de semana (pizza, lanche, bebida)']],
};
// Rotina padrão: quem já tinha conta antes da D07 cai aqui e pode mudar em Ajustes.
const FOOD_PADRAO = { cafe: 'pula', almoco: 'fora', dieta: 'tudo', lac: false, dif: ['doce', 'fds'] };

const WINS = ['A calça ficou mais folgada', 'Subi escada sem perder o fôlego', 'Dormi melhor', 'Levantei do chão sem apoiar', 'Recusei um doce sem sofrer', 'Alguém notou a diferença', 'Fiz um treino mesmo sem vontade', 'Me olhei no espelho e gostei'];
