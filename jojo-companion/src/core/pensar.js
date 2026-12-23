// Animações de pensar (pedido do João, 23/12/2026): uma para quando o JoJo está pensando e outra
// para quando ele pensa usando a internet.
//  - pensando     três pontos flutuando em cima da cabeça, mão no queixo e olhar perdido;
//  - pesquisando  de perfil, fareja a carreira de pó por baixo dele até o próprio cu; o cheiro bate, ele
//                 recua e volta (laço, dura enquanto a pesquisa durar);
//  - transcendeu  enfia a cabeça no próprio cu, é engolido, sai do avesso, desvira e flutua iluminado;
//                 a resposta sai nesse momento ("Transcendi. ..."). Escatológico, nada sexual.
// Este arquivo é puro (sem DOM): quadros-chave dos canais do rig e canais próprios `pn*`. Os
// pontos e a luz são desenhados em src/renderer/shared/pensar-desenho.js; o perfil e o avesso, em
// src/renderer/shared/avesso-desenho.js.

export const PENSANDO_MS = 3600;
export const PESQUISANDO_MS = 3200;
export const TRANSCENDEU_MS = 7000;
/** Instante (ms) em que ele volta iluminado: a resposta sai aqui. */
export const TRANSCENDEU_FALA_MS = 4100;
export const FALA_TRANSCENDEU = 'Transcendi.';
/** Teto da animação de espera na conversa (ela termina antes, junto com a resposta). */
export const ESPERA_MAX_MS = 90e3;

const TAU = Math.PI * 2;
const r3 = (n) => Math.round(n * 1000) / 1000;

/** Onda contínua: amostra fn(fase 0..1) em n trechos; o último quadro é igual ao primeiro. */
const ciclo = (fn, n = 24) => Array.from({ length: n + 1 }, (_, i) => [r3(i / n), r3(fn(i / n)), 'linear']);
const fixo = (v) => [[0, v], [1, v]];

const FAIXAS_PENSANDO = {
  pnPontos: fixo(1),
  pnT: [[0, 0], [1, 1, 'linear']],
  // Mão no queixo, dedo batucando de leve.
  legFR: fixo(-28),
  elbowR: [[0, -118], [0.2, -113], [0.3, -119], [0.4, -113], [0.5, -118], [1, -118]],
  legFL: fixo(-8),
  elbowL: [[0, -52], [0.5, -56], [1, -52]],
  headRot: [[0, 6], [0.45, 9], [0.6, -5], [0.9, -4], [1, 6]],
  rootRot: ciclo((t) => 1.2 * Math.sin(TAU * t), 8),
  squashY: ciclo((t) => 1 + 0.014 * Math.sin(2 * TAU * t), 16),
  pupilX: [[0, 0.75], [0.45, 0.75], [0.58, -0.75], [0.9, -0.75], [1, 0.75]],
  pupilY: [[0, -0.85], [0.45, -0.95], [0.52, -0.6], [0.6, -0.9], [1, -0.85]],
  eyeOpen: [[0, 0.82], [0.48, 0.82], [0.52, 0.05], [0.56, 0.82], [1, 0.82]],
  browShow: fixo(1),
  brow: [[0, 0.9], [0.45, 1.2], [0.6, -0.5], [0.9, -0.4], [1, 0.9]],
  mouthClose: [[0, 0.8], [0.5, 1], [1, 0.8]],
};

// O desenho de perfil (src/renderer/shared/avesso-desenho.js) anda por `pnT`; `areiando` esconde o
// JoJo de frente enquanto isso (o mesmo canal da Areia na praia).
const FAIXAS_PESQUISANDO = {
  pnNu: fixo(1),
  areiando: fixo(1),
  pnFareja: fixo(1),
  pnT: [[0, 0], [1, 1, 'linear']],
  squashY: ciclo((t) => 1 + 0.012 * Math.sin(2 * TAU * t), 16),
  headRot: ciclo((t) => 2 * Math.sin(TAU * t), 8),
  eyeOpen: ciclo((t) => 0.8 + 0.15 * Math.sin(2 * TAU * t), 16),
  pupilX: ciclo((t) => 0.6 * Math.sin(TAU * t), 8),
  jaw: ciclo((t) => 0.2 + 0.2 * Math.sin(3 * TAU * t), 24),
};

const T = (s) => r3((s * 1000) / TRANSCENDEU_MS);
const k = (...pts) => {
  const out = pts.map(([s, v, e]) => (e ? [T(s), v, e] : [T(s), v]));
  if (out[0][0] > 0) out.unshift([0, out[0][1]]);
  if (out.at(-1)[0] < 1) out.push([1, out.at(-1)[1]]);
  return out;
};
// 0–2,3 enfia a cabeça no próprio cu e é engolido · 2,3–3,7 estala do avesso e se olha apavorado ·
// 3,7–4 desvira num clarão · 4–6,4 flutua iluminado e responde · 6,4–7 pousa.
export const AVESSO = Object.freeze({ inicio: 2.3, fim: 3.7 });
const FAIXAS_TRANSCENDEU = {
  pnNu: fixo(1),
  areiando: k([0, 1], [2.3, 0, 'step']),
  pnMergulho: k([0, 1], [2.3, 0, 'step']),
  pnT: [[0, 0], [1, 1, 'linear']],
  pnAvesso: k([0, 0], [2.3, 1, 'step'], [3.7, 0, 'step']),
  moodAvesso: k([0, 0], [2.3, 1, 'step'], [3.7, 0, 'step']),
  pnRespingo: k([0, 0], [2.3, 0], [2.85, 1, 'linear'], [2.9, 0, 'step']),
  pnEstouro: k([0, 0], [3.65, 0], [4.25, 1, 'out'], [4.3, 0, 'step']),
  pnLuz: k([0, 0], [3.7, 0], [4.1, 1, 'out'], [6.3, 1], [6.8, 0, 'inOut']),
  scale: k([0, 1], [2.28, 1], [2.3, 0.3, 'step'], [2.45, 1.18, 'out'], [2.6, 0.96], [2.72, 1], [3.5, 1], [3.68, 0.25, 'in'], [3.72, 0.25], [3.95, 1.12, 'out'], [4.15, 1]),
  rootX: k([0, 0], [2.7, 0], [2.78, 3], [2.86, -3], [2.94, 3], [3.02, -3], [3.1, 3], [3.18, -3], [3.26, 3], [3.34, -2], [3.42, 0]),
  rootY: k([0, 0], [2.3, 0], [2.45, -14, 'out'], [2.62, 0, 'in'], [3.7, 0], [3.95, -22, 'out'], [4.2, -26], [4.8, -21], [5.4, -26], [6, -21], [6.35, -25], [6.7, 2, 'in'], [7, 0, 'out']),
  squashY: k([0, 1], [2.6, 1], [2.68, 0.86, 'out'], [2.85, 1.02], [3.4, 1], [4.4, 1.02], [5, 0.985], [5.6, 1.02], [6.6, 1], [6.73, 0.9, 'out'], [7, 1, 'out']),
  squashX: k([0, 1], [3.4, 1], [3.48, -1], [3.56, 1], [3.62, -1], [3.68, 1], [6.6, 1], [6.73, 1.08, 'out'], [7, 1]),
  headRot: k([0, 0], [2.7, 0], [2.9, 9], [3.1, -9], [3.35, 8], [3.6, 0], [4.5, -3], [5.3, 3], [6.1, -2], [6.7, 0]),
  legFL: k([0, 0], [2.3, 70, 'step'], [2.7, 95], [2.85, 60], [3, 95], [3.15, 60], [3.3, 95], [3.5, 60], [3.72, 10, 'step'], [6.4, 10], [7, 0]),
  legFR: k([0, 0], [2.3, 70, 'step'], [2.7, 60], [2.85, 95], [3, 60], [3.15, 95], [3.3, 60], [3.5, 60], [3.72, 10, 'step'], [6.4, 10], [7, 0]),
  elbowL: k([0, 0], [2.3, 40, 'step'], [3.5, 60], [3.72, 34, 'step'], [6.4, 34], [7, 0]),
  elbowR: k([0, 0], [2.3, 40, 'step'], [3.5, 60], [3.72, 34, 'step'], [6.4, 34], [7, 0]),
  legBL: k([0, 0], [3.72, 14, 'step'], [6.4, 14], [6.7, 0]),
  legBR: k([0, 0], [3.72, 14, 'step'], [6.4, 14], [6.7, 0]),
  eyeOpen: k([0, 1], [3.72, 0.04, 'step'], [6.35, 0.04], [6.65, 1, 'out']),
  eyeScale: k([0, 1], [2.3, 1.45, 'step'], [3.72, 1, 'step']),
  // Olha para a câmera, para as próprias tripas e grita.
  pupilX: k([0, 0], [2.7, 0], [2.95, -0.6], [3.2, 0.6], [3.5, 0]),
  pupilY: k([0, 0], [2.55, 0], [2.7, 1, 'out'], [3.1, 1], [3.2, 0, 'out']),
  browShow: fixo(1),
  brow: k([0, 0.6], [2.3, 1.5, 'step'], [3.72, 0.7, 'step'], [5, 1], [6.2, 0.7], [7, 0.9]),
  jaw: k([0, 0], [2.3, 0.3, 'step'], [2.7, 0.4], [2.85, 1.3, 'out'], [3.6, 1.2], [3.72, 0.2, 'step'], [7, 0.25]),
  noseDust: fixo(1),
  moodJoy: k([0, 0], [3.72, 0.35, 'step'], [7, 0.2]),
};

/** Cor de carne viva do avesso; só vale com o canal `moodAvesso`. */
const MOOD_AVESSO = { max: 1, to: { body: '#d9616b', nvCabecaPele: '#d9616b', nvBracos: '#c9535e', nvPernas: '#d9616b', bodyShade: '#b8444f', muscle: '#8c2630', cream: '#f0a3a0', shorts: '#d9616b', stripe: '#d9616b' } };
// Sem roupa nenhuma na cena inteira (pedido do João): o canal `pnNu` tira bermuda e sunga e mostra o
// quadril liso, sem genitália, porque a cena é escatológica e não sexual.
const QUADRIL_LISO = {
  id: 'pnQuadrilFundo', outline: true, showIf: 'pnNu', hideIf: ['mooning', 'areiando'],
  parts: [{ id: 'pnQuadrilBase', fill: 'body', path: 'M63,122 L117,122 C122,131 124,140 124,152 L56,152 C56,140 58,131 63,122 Z' }],
};
// Só preenchimento por cima das emendas com o tronco e as pernas: nada de barra que pareça short.
const QUADRIL_FRENTE = { ...QUADRIL_LISO, id: 'pnQuadrilFrente', outline: false };
const QUADRIL_TRACOS = {
  id: 'pnQuadrilTracos', outline: false, showIf: 'pnNu', hideIf: ['mooning', 'areiando'],
  parts: [
    { id: 'pnBarriga', fill: 'cream', path: 'M74,120 L106,120 L103,133 L90,141 L77,133 Z' },
    { id: 'pnVirilha', fill: 'muscle', alpha: 0.75, path: 'M66,128 Q70,136 79,142 Q68,138 64,130 Z M114,128 Q110,136 101,142 Q112,138 116,130 Z' },
    { id: 'pnAbdomen', fill: 'muscle', alpha: 0.75, path: 'M89.2,119 L90.8,119 L90.8,136 L89.2,136 Z M80,127 L100,127 L100,128.8 L80,128.8 Z' },
  ],
};
export function rigComPensar(rig) {
  if (!rig || rig.moods?.moodAvesso) return rig;
  const groups = (rig.groups || []).flatMap((g) => {
    if (g.id === 'legs') return [QUADRIL_LISO, g];
    if (g.id === 'shorts') return [QUADRIL_FRENTE, QUADRIL_TRACOS, { ...g, hideIf: [...[].concat(g.hideIf || []), 'pnNu'] }];
    if (['shortsDetail', 'sexyLayer', 'quadrilNu', 'quadrilNuDetail', 'nuPartes', 'nuPartesFrente', 'nuPartesDetail'].includes(g.id)) return [{ ...g, hideIf: [...[].concat(g.hideIf || []), 'pnNu'] }];
    return [g];
  });
  return { ...rig, groups, moods: { ...(rig.moods || {}), moodAvesso: MOOD_AVESSO } };
}

const comum = { categoria: 'atencao', listas: {}, frequencia: 'comum' };

/** Itens do catálogo: os dois que já existiam ganham a animação nova; `transcendeu` é o desfecho. */
const TROCAS = {
  pensando: { duracao: PENSANDO_MS, loop: true, entrada: 220, receita: { semPiscar: true }, faixas: FAIXAS_PENSANDO },
  pesquisando: { nome: 'Farejando a resposta na internet', duracao: PESQUISANDO_MS, loop: true, entrada: 120, estatico: 0.55, receita: { semPiscar: true }, faixas: FAIXAS_PESQUISANDO },
};
export const ITEM_TRANSCENDEU = Object.freeze({ ...comum, id: 'transcendeu', nome: 'Virou do avesso e transcendeu', gatilho: {}, duracao: TRANSCENDEU_MS, loop: false, entrada: 0, estatico: 0.7, receita: { semPiscar: true }, faixas: FAIXAS_TRANSCENDEU });

export function comAnimacoesDePensar(itens) {
  return [...itens.map((it) => (TROCAS[it.id] ? { ...it, ...TROCAS[it.id] } : it)), ITEM_TRANSCENDEU];
}
