// Animações de pensar (pedido do João, 23/12/2026): uma para quando o JoJo está pensando e outra
// para quando ele pensa usando a internet.
//  - pensando     três pontos flutuando em cima da cabeça, mão no queixo e olhar perdido;
//  - pesquisando  fareja uma trilha de pó branco no chão, dando a volta em si mesmo (laço, dura
//                 enquanto a pesquisa durar);
//  - transcendeu  a trilha sobe até o umbigo, ele é sugado pelo próprio umbigo, some e volta
//                 flutuando, iluminado; a resposta sai nesse momento ("Transcendi. ...").
// Este arquivo é puro (sem DOM): quadros-chave dos canais do rig e canais próprios `pn*`. Os
// pontos, a trilha, o redemoinho e a luz são desenhados em src/renderer/shared/pensar-desenho.js.

/** Umbigo na caixa do JoJo e chão. */
export const UMBIGO = { x: 90, y: 120 };
export const CHAO = 167;
export const PENSANDO_MS = 3600;
export const PESQUISANDO_MS = 3200;
export const TRANSCENDEU_MS = 5600;
/** Instante (ms) em que ele volta iluminado: a resposta sai aqui. */
export const TRANSCENDEU_FALA_MS = 2700;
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

// Uma volta inteira em torno da trilha por laço: na frente fica maior, atrás fica menor.
const FAIXAS_PESQUISANDO = {
  pnTrilha: fixo(1),
  pnT: [[0, 0], [1, 1, 'linear']],
  rootX: ciclo((t) => 20 * Math.sin(TAU * t)),
  rootY: ciclo((t) => 6 + 2 * Math.abs(Math.sin(4 * TAU * t)), 32),
  scale: ciclo((t) => 0.97 + 0.05 * Math.cos(TAU * t)),
  rootRot: ciclo((t) => 13 * Math.cos(TAU * t)),
  // Agachado; cada fungada estica o corpo um tiquinho.
  squashY: ciclo((t) => 0.86 + 0.03 * Math.sin(6 * TAU * t), 48),
  squashX: ciclo((t) => 1.05 - 0.02 * Math.sin(6 * TAU * t), 48),
  headRot: ciclo((t) => 12 * Math.cos(TAU * t) + 2.5 * Math.sin(6 * TAU * t), 48),
  legFL: ciclo((t) => 34 + 12 * Math.sin(4 * TAU * t), 32),
  legFR: ciclo((t) => 34 - 12 * Math.sin(4 * TAU * t), 32),
  elbowL: fixo(-46),
  elbowR: fixo(-46),
  legBL: ciclo((t) => 11 * Math.sin(4 * TAU * t), 32),
  legBR: ciclo((t) => -11 * Math.sin(4 * TAU * t), 32),
  pupilX: ciclo((t) => 0.85 * Math.cos(TAU * t)),
  pupilY: fixo(1),
  eyeOpen: ciclo((t) => 0.72 + 0.14 * Math.sin(6 * TAU * t), 48),
  browShow: fixo(1),
  brow: ciclo((t) => 0.6 + 0.4 * Math.sin(6 * TAU * t), 48),
  mouthClose: fixo(0.9),
  gills: ciclo((t) => 0.5 + 0.5 * Math.sin(6 * TAU * t), 48),
  noseDust: fixo(1),
  moodWired: [[0, 0.2], [0.5, 0.35], [1, 0.2]],
};

const T = (s) => r3((s * 1000) / TRANSCENDEU_MS);
const k = (...pts) => {
  const out = pts.map(([s, v, e]) => (e ? [T(s), v, e] : [T(s), v]));
  if (out[0][0] > 0) out.unshift([0, out[0][1]]);
  if (out.at(-1)[0] < 1) out.push([1, out.at(-1)[1]]);
  return out;
};
// Encolher para dentro do umbigo: a escala do rig é em torno do chão, então a raiz sobe junto
// para o umbigo não sair do lugar.
const noUmbigo = (escala) => -(CHAO - UMBIGO.y) * (1 - escala);
// 0–1,2 a trilha sobe em espiral e ele roda cada vez mais rápido olhando para o próprio umbigo ·
// 1,2–1,9 sugado · 1,9–2,2 nada, só um pontinho · 2,2–2,7 volta num clarão · 2,7–5 flutua · 5–5,6 pousa.
const suga = [[1.2, 1], [1.35, 1.07, 'out'], [1.55, 0.7, 'in'], [1.75, 0.3, 'linear'], [1.9, 0.03, 'out'], [2.2, 0.03], [2.42, 1.12, 'out'], [2.65, 1, 'inOut']];
const FAIXAS_TRANSCENDEU = {
  pnFunil: k([0, 0], [1.2, 1, 'inOut'], [1.9, 1], [1.95, 0, 'step'], [5.6, 0]),
  pnVortice: k([0, 0], [0.7, 0], [1.25, 1, 'out'], [1.8, 1], [2.05, 0, 'in']),
  pnT: [[0, 0], [1, 1, 'linear']],
  pnEstouro: k([0, 0], [2.15, 0], [2.75, 1, 'out'], [2.8, 0, 'step']),
  pnLuz: k([0, 0], [2.2, 0], [2.6, 1, 'out'], [4.9, 1], [5.4, 0, 'inOut']),
  scale: k([0, 1], ...suga),
  rootY: k([0, 6], [0.5, 0, 'out'], [1.2, 0], ...suga.slice(1, 6).map(([s, v, e]) => [s, r3(noUmbigo(v)), ...(e ? [e] : [])]), [2.42, -22, 'out'], [2.7, -26, 'inOut'], [3.3, -21, 'inOut'], [3.9, -26, 'inOut'], [4.5, -21, 'inOut'], [4.95, -25, 'inOut'], [5.3, 2, 'in'], [5.6, 0, 'out']),
  squashX: k([0, 1.05], [0.35, 1], [0.55, -1], [0.75, 1], [0.9, -1], [1.05, 1], [1.17, -1], [1.29, 1], [1.39, -1], [1.49, 1], [1.58, -1], [1.67, 1], [1.76, -1], [1.85, 1], [5.2, 1], [5.33, 1.08, 'out'], [5.6, 1]),
  squashY: k([0, 0.88], [0.4, 1, 'out'], [2.4, 1], [3, 1.02], [3.6, 0.985], [4.2, 1.02], [4.8, 0.99], [5.2, 1], [5.33, 0.9, 'out'], [5.6, 1, 'out']),
  alpha: k([0, 1], [1.88, 1], [1.92, 0, 'step'], [2.2, 0], [2.24, 1, 'step']),
  rootRot: fixo(0),
  headRot: k([0, 8], [0.4, 0], [2.4, 0], [3.1, -3], [3.9, 3], [4.7, -2], [5.3, 0]),
  // Braços sugados junto; na volta, pose de meditação.
  legFL: k([0, 34], [0.6, 14], [1.3, 60, 'out'], [1.9, 60], [2.2, 10, 'step'], [5, 10], [5.6, 0]),
  legFR: k([0, 34], [0.6, 14], [1.3, 60, 'out'], [1.9, 60], [2.2, 10, 'step'], [5, 10], [5.6, 0]),
  elbowL: k([0, -46], [1.2, -40], [1.9, -40], [2.2, 34, 'step'], [5, 34], [5.6, 0]),
  elbowR: k([0, -46], [1.2, -40], [1.9, -40], [2.2, 34, 'step'], [5, 34], [5.6, 0]),
  legBL: k([0, 0], [2.2, 14, 'step'], [5, 14], [5.3, 0]),
  legBR: k([0, 0], [2.2, 14, 'step'], [5, 14], [5.3, 0]),
  // Susto quando vê para onde está indo; depois, paz absoluta.
  eyeOpen: k([0, 0.75], [0.35, 1, 'out'], [2.2, 0.04, 'step'], [4.95, 0.04], [5.25, 1, 'out']),
  eyeScale: k([0, 1], [0.45, 1.35, 'out'], [1.9, 1.4], [2.2, 1, 'step']),
  pupilX: fixo(0),
  pupilY: k([0, 1], [1.9, 1], [2.2, 0, 'step']),
  browShow: fixo(1),
  brow: k([0, 0.6], [0.45, 1.5, 'out'], [1.9, 1.5], [2.2, 0.7, 'step'], [3.4, 1], [4.6, 0.7], [5.6, 0.9]),
  jaw: k([0, 0], [0.4, 0], [0.7, 0.95, 'out'], [1.9, 1.1], [2.2, 0.2, 'step'], [5.6, 0.25]),
  mouthClose: k([0, 0.9], [0.4, 0, 'out']),
  noseDust: fixo(1),
  moodWired: k([0, 0.2], [1.2, 0.5], [2.2, 0, 'step']),
  moodJoy: k([0, 0], [2.2, 0.35, 'step'], [5.6, 0.2]),
};

const comum = { categoria: 'atencao', listas: {}, frequencia: 'comum' };

/** Itens do catálogo: os dois que já existiam ganham a animação nova; `transcendeu` é o desfecho. */
const TROCAS = {
  pensando: { duracao: PENSANDO_MS, loop: true, entrada: 220, receita: { semPiscar: true }, faixas: FAIXAS_PENSANDO },
  pesquisando: { nome: 'Farejando a resposta na internet', duracao: PESQUISANDO_MS, loop: true, entrada: 260, estatico: 0.1, receita: { semPiscar: true }, faixas: FAIXAS_PESQUISANDO },
};
export const ITEM_TRANSCENDEU = Object.freeze({ ...comum, id: 'transcendeu', nome: 'Transcendeu pelo próprio umbigo', gatilho: {}, duracao: TRANSCENDEU_MS, loop: false, entrada: 160, estatico: 0.6, receita: { semPiscar: true }, faixas: FAIXAS_TRANSCENDEU });

export function comAnimacoesDePensar(itens) {
  return [...itens.map((it) => (TROCAS[it.id] ? { ...it, ...TROCAS[it.id] } : it)), ITEM_TRANSCENDEU];
}
