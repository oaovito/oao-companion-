// Padrão Areia (pedido do João, 01/12/2026): "A qualidade dessa animação deve ser o novo padrão.
// Audita as outras e corrige a qualidade quando ver necessidade." A Areia na praia (areia.js) roda a
// 30 quadros por segundo, com curvas suaves, antecipação antes dos movimentos grandes, passada do
// ponto e assentamento no fim deles, atuação do rosto (olhos, sobrancelha, boca) e movimento
// secundário (respiração, cabeça que acompanha o corpo).
//
// Este módulo é puro (sem DOM):
// - `avaliarAnimacao` mede uma animação nesses critérios (nota 0–100, falhas por critério);
// - `polirAnimacao` leva uma animação de quadros-chave para o padrão sem mudar a coreografia:
//   os saltos secos do recorte de papel ('step') viram transições curtas com antecipação e
//   assentamento, chegadas grandes ganham passada do ponto, e quem não tem respiração, piscar ou
//   cabeça acompanhando ganha;
// - `comPadraoAreia` aplica no conjunto inteiro (montarAnimacoes chama no fim).
// Animações com ritmo próprio (`stepFps`, ex.: Areia e rebolado) ou já feitas no padrão
// (`padrao: 'areia'`) ficam como estão.

export const PADRAO_FPS = 30;
/** Nota mínima para estar no padrão. */
export const NOTA_MINIMA = 85;

const QUADRO = 1000 / PADRAO_FPS;

// Canais de movimento e como cada grupo é tratado:
// grande: limiar de "movimento grande", quadros da transição, antecipação (fração e teto), passa do ponto.
const GRUPOS = {
  giro: { canais: ['rootRot', 'headRot', 'legFL', 'legFR', 'elbowL', 'elbowR', 'finRot'], grande: 18, quadros: 4, antecipa: 0.12, teto: 9, passa: true },
  posicao: { canais: ['rootX', 'rootY', 'headX', 'headY'], grande: 6, quadros: 4, antecipa: 0.14, teto: 4, passa: true },
  // Pés e pernas de trás: só suaviza (passar do ponto deitava o pé embaixo da roupa, bug de 28/11).
  pernas: { canais: ['legBL', 'legBR', 'legLiftF', 'legLiftB'], grande: 1e9, quadros: 3, antecipa: 0, teto: 0, passa: false },
  escala: { canais: ['squashX', 'squashY', 'scale'], grande: 0.07, quadros: 3, antecipa: 0, teto: 0, passa: true },
  rosto: { canais: ['jaw', 'eyeOpen', 'eyeScale', 'brow', 'browAngry', 'pupilX', 'pupilY', 'eyeX', 'blush', 'moodAngry', 'moodSad', 'moodScared', 'moodJoy', 'moodTired', 'moodShy', 'moodWired'], grande: 0.45, quadros: 2, antecipa: 0, teto: 0, passa: false },
};
const GRUPO_DO_CANAL = new Map(Object.entries(GRUPOS).flatMap(([g, d]) => d.canais.map((c) => [c, { nome: g, ...d }])));
export const CANAIS_MOVIMENTO = [...GRUPO_DO_CANAL.keys()];
// Mudança mínima por décimo de segundo para contar como movimento visível, por grupo.
const VISIVEL = { giro: 0.3, posicao: 0.15, pernas: 0.3, escala: 0.002, rosto: 0.01 };
const CANAIS_ROSTO = new Set([...GRUPOS.rosto.canais, 'happyEyes', 'heartEyes', 'tongue']);
const CANAIS_OLHO = ['eyeOpen', 'happyEyes', 'heartEyes'];

const r4 = (n) => Math.round(n * 10000) / 10000;
const r3 = (n) => Math.round(n * 1000) / 1000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const EASE = {
  linear: (t) => t,
  inOut: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
  out: (t) => 1 - (1 - t) * (1 - t),
  in: (t) => t * t,
  back: (t) => { const c = 1.3, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; },
  antecipa: (t) => { const c = 1.3; return (c + 1) * t * t * t - c * t * t; },
  outCubic: (t) => 1 - (1 - t) ** 3,
  inCubic: (t) => t * t * t,
  step: () => 0,
};

/** Valor de uma trilha no instante t (0..1), igual ao Animator. */
export function valorTrilha(keys, t, padraoEase = 'inOut') {
  if (!keys?.length) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  const n = keys.length;
  if (t > keys[n - 1][0]) return keys[n - 1][1];
  // Busca binária pela primeira chave com tempo >= t (trilhas amostradas têm centenas de chaves).
  let lo = 1, hi = n - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (keys[m][0] < t) lo = m + 1; else hi = m; }
  const k1 = keys[lo], k0 = keys[lo - 1];
  if (k1[2] === 'step') return k0[1];
  const u = k1[0] > k0[0] ? (t - k0[0]) / (k1[0] - k0[0]) : 1;
  return k0[1] + (k1[1] - k0[1]) * (EASE[k1[2]] || EASE[padraoEase] || EASE.inOut)(u);
}

// ------------------------------------------------------------------ polimento

/** Uma trilha no padrão: saltos viram transições com antecipação e assentamento. */
export function polirTrilha(canal, keys, durMs) {
  const g = GRUPO_DO_CANAL.get(canal);
  if (!g || !Array.isArray(keys) || keys.length < 2) return keys;
  const f = QUADRO / Math.max(1, durMs);
  const out = [[keys[0][0], keys[0][1]]];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    const [t0, v0] = keys[i - 1];
    const dv = v1 - v0;
    const vao = t1 - t0;
    const grande = Math.abs(dv) >= g.grande;
    if (e === 'step') {
      if (dv === 0) { out.push([t1, v1]); continue; }
      // Salto seco: vira transição curta que chega no mesmo instante.
      const d = Math.min(g.quadros * f, vao * 0.5);
      if (d < f * 0.9) { out.push([t1, v1, 'step']); continue; }
      const a = grande && g.antecipa ? Math.min(3 * f, vao * 0.5 - d) : 0;
      if (a >= f * 0.9) {
        const recuo = clamp(-dv * g.antecipa, -g.teto, g.teto);
        out.push([r4(t1 - d - a), v0]);
        out.push([r4(t1 - d), r3(v0 + recuo), 'inOut']);
      } else {
        out.push([r4(t1 - d), v0]);
      }
      out.push([t1, v1, grande && g.passa ? 'back' : 'out']);
      continue;
    }
    // Chegada grande numa pausa (ou no fim): passa do ponto e assenta.
    const pausa = i === keys.length - 1 || keys[i + 1][1] === v1;
    if (!e && grande && g.passa && pausa && vao >= 3 * f) { out.push([t1, v1, 'back']); continue; }
    out.push(e ? [t1, v1, e] : [t1, v1]);
  }
  // Instantes repetidos ou fora de ordem (chaves muito juntas) ficam como estavam.
  for (let i = 1; i < out.length; i++) if (out[i][0] < out[i - 1][0]) return keys;
  return acabarMovimentos(out, g, f);
}

/**
 * Pausas e movimentos de uma trilha: pausa = chaves seguidas com o mesmo valor; movimento = o que
 * vai do fim de uma pausa (ou do começo) até o começo da próxima (ou o fim). Vale para trilhas de
 * poucas chaves e para as gravadas quadro a quadro.
 */
export function movimentos(keys) {
  const pausas = [];
  let i = 0;
  while (i < keys.length) {
    let j = i;
    while (j + 1 < keys.length && keys[j + 1][1] === keys[i][1]) j++;
    if (j > i) pausas.push([i, j]);
    i = j + 1;
  }
  const out = [];
  let ini = 0;
  for (const [pi, pj] of pausas) {
    if (pi > ini) out.push({ ini, fim: pi });
    ini = pj;
  }
  if (ini < keys.length - 1) out.push({ ini, fim: keys.length - 1 });
  return out.map((m) => {
    const antes = pausas.find(([, pj]) => pj === m.ini);
    const depois = pausas.find(([pi]) => pi === m.fim);
    return { ...m, a: keys[m.ini][1], b: keys[m.fim][1], pausaAntes: antes ? keys[antes[1]][0] - keys[antes[0]][0] : 0, pausaDepois: depois ? keys[depois[1]][0] - keys[depois[0]][0] : (m.fim === keys.length - 1 ? 1 : 0) };
  });
}

/** O movimento já tem acabamento: recua antes, chega com curva que passa do ponto, ou passa e volta. */
function temAcabamento(keys, m) {
  const d = m.b - m.a;
  const seg = keys.slice(m.ini, m.fim + 1);
  if (seg.some((k) => ['back', 'antecipa', 'outCubic'].includes(k[2]))) return true;
  if (seg.length >= 3 && Math.sign(seg[1][1] - seg[0][1]) === -Math.sign(d)) return true;
  return seg.some((k) => Math.sign(k[1] - m.b) === Math.sign(d) && Math.abs(k[1] - m.b) > Math.abs(d) * 0.02);
}

/**
 * Movimento grande que sai de uma pausa e chega em outra ganha antecipação (recua um pouco antes
 * de ir) e assentamento (passa do ponto e volta), como a Areia.
 */
function acabarMovimentos(keys, g, f) {
  if (!g.passa) return keys;
  let out = keys;
  // Do fim para o começo: os índices dos movimentos de antes continuam valendo.
  for (const m of movimentos(keys).reverse()) {
    const d = m.b - m.a;
    if (Math.abs(d) < g.grande || temAcabamento(out, m)) continue;
    const tChega = out[m.fim][0];
    const tSai = out[m.ini][0];
    if (m.pausaDepois >= 8 * f && m.fim < out.length - 1) {
      const passa = clamp(d * 0.06, -Math.max(g.teto, g.grande * 0.4), Math.max(g.teto, g.grande * 0.4));
      const novos = [[r4(tChega + 3 * f), r3(m.b + passa), 'outCubic'], [r4(tChega + 7 * f), m.b, 'inOut']];
      out = [...out.slice(0, m.fim + 1), ...novos, ...out.slice(m.fim + 1).filter((k) => k[0] > tChega + 7 * f)];
    }
    if (g.antecipa && m.pausaAntes >= 7 * f && m.ini > 0) {
      const recuo = clamp(-d * g.antecipa, -g.teto, g.teto);
      const novos = [[r4(tSai - 6 * f), m.a], [r4(tSai - 2 * f), r3(m.a + recuo), 'inOut']];
      out = [...out.slice(0, m.ini).filter((k) => k[0] < tSai - 6 * f), ...novos, ...out.slice(m.ini)];
    }
  }
  return out;
}

/** Amostra uma função a 30 qps e grava quadros-chave a cada `passo` quadros. */
function amostrar(durMs, fn, passo = 2) {
  const n = Math.max(2, Math.round(durMs / QUADRO));
  const keys = [];
  for (let q = 0; q <= n; q += passo) keys.push([r4(q / n), r3(fn(q / n))]);
  if (keys[keys.length - 1][0] < 1) keys.push([1, r3(fn(1))]);
  return enxugar(keys);
}

/**
 * Tira os quadros-chave que a curva suave entre os vizinhos já reproduz (erro até 3% da amplitude):
 * mesma animação na tela, conjunto bem menor para montar e mandar ao overlay na abertura.
 */
function enxugar(keys) {
  if (keys.length <= 2) return keys;
  let min = Infinity, max = -Infinity;
  for (const [, v] of keys) { if (v < min) min = v; if (v > max) max = v; }
  const tol = Math.max((max - min) * 0.03, 1e-3);
  if (max - min <= tol) return [[0, keys[0][1]], [1, keys[keys.length - 1][1]]];
  const out = [keys[0]];
  let a = 0;
  for (let i = 1; i < keys.length - 1; i++) {
    const [t0, v0] = keys[a], [t1, v1] = keys[i + 1];
    let ok = true;
    for (let j = a + 1; j <= i && ok; j++) {
      const u = (keys[j][0] - t0) / (t1 - t0);
      ok = Math.abs(v0 + (v1 - v0) * EASE.inOut(u) - keys[j][1]) <= tol;
    }
    if (!ok) { out.push(keys[i]); a = i; }
  }
  out.push(keys[keys.length - 1]);
  return out;
}

/**
 * Animação de quadros-chave no padrão Areia. Não muda a coreografia: os mesmos movimentos,
 * nos mesmos instantes, com transições e acabamento de animação de verdade.
 */
export function polirAnimacao(anim, nome = '') {
  if (!anim?.tracks || anim.stepFps || anim.padrao === 'areia') return anim;
  // Transições de mistura (sentar, levantar, deitar) não têm trilha própria: o movimento vem do blend.
  if (semMovimentoProprio(anim)) return anim;
  const dur = Math.max(1, anim.duration || 1000);
  const tracks = {};
  for (const [ch, keys] of Object.entries(anim.tracks)) tracks[ch] = polirTrilha(ch, keys, dur);
  const out = { ...anim, tracks, stepFps: PADRAO_FPS, padrao: 'areia' };
  // Piscar: quem não mexe nos olhos pisca sozinho.
  if (!CANAIS_OLHO.some((c) => anim.tracks[c])) out.blink = true;
  // Respiração: o peito sobe e desce (número inteiro de ciclos: a repetição não dá tranco).
  if (!anim.tracks.squashY && !anim.tracks.scale && dur >= 1200) {
    const ciclos = Math.max(1, Math.round(dur / 1700));
    // Picos e vales da senoide com curva suave entre eles (a mesma respiração com poucas chaves).
    const resp = [[0, 1]];
    for (let k = 0; k < 2 * ciclos; k++) resp.push([r4((2 * k + 1) / (4 * ciclos)), k % 2 ? 0.988 : 1.012]);
    resp.push([1, 1]);
    tracks.squashY = resp;
  }
  const v = (ch, t) => (tracks[ch] ? valorTrilha(tracks[ch], clamp(t, 0, 1)) : ch === 'squashY' ? 1 : 0);
  const lag = (3 * QUADRO) / dur;
  // Cabeça acompanha o corpo com atraso (movimento sobreposto): quando o corpo gira ou quica, ela
  // fica um pouco para trás e alcança depois. Parado, balança de leve (nunca congelada).
  if (!anim.tracks.headRot && !anim.tracks.headX && !anim.tracks.headY) {
    const arrasto = (t) => -0.35 * (v('rootRot', t) - v('rootRot', t - lag)) + 0.25 * (v('rootY', t) - v('rootY', t - lag));
    let max = 0;
    for (let q = 0; q <= 60; q++) max = Math.max(max, Math.abs(arrasto(q / 60)));
    const ciclos = Math.max(1, Math.round(dur / 2600));
    tracks.headRot = amostrar(dur, (t) => clamp(arrasto(t) + (max < 0.5 && dur >= 1500 ? 1.4 * Math.sin(2 * Math.PI * ciclos * t) : 0), -8, 8), 2);
  }
  // Os olhos guiam a ação: as pupilas vão na direção do movimento um pouco antes do corpo e sobem
  // quando os braços sobem (atuação do rosto em quem não mexia os olhos).
  if (!['pupilX', 'pupilY', 'eyeX', 'happyEyes', 'heartEyes'].some((c) => anim.tracks[c])) {
    const frente = (4 * QUADRO) / dur;
    tracks.pupilX = amostrar(dur, (t) => clamp(0.05 * (v('rootX', t + frente) - v('rootX', t)) + 0.03 * (v('rootRot', t + frente) - v('rootRot', t)) + 0.0035 * (v('legFR', t) - v('legFL', t)), -0.8, 0.8), 2);
    tracks.pupilY = amostrar(dur, (t) => clamp(-0.004 * Math.max(v('legFL', t), v('legFR', t), 0) + 0.04 * (v('rootY', t + frente) - v('rootY', t)), -0.8, 0.6), 2);
  }
  const retoque = RETOQUES[String(nome).split('~')[0]];
  if (retoque) retocar(tracks, dur, retoque);
  return out;
}

// ------------------------------------------------------------------ retoques à mão

// As poses paradas que a auditoria achou mortas (pose segurada por segundos, rosto congelado)
// ganham atuação feita à mão por cima da coreografia polida: suspiros, olhadas, tremidas, ânsias.
// Cada pulso é [instante 0..1, amplitude, meia-largura 0..1]; começo e fim não mudam (transições iguais).
const RETOQUES = {
  comfort: {
    headRot: [[0.3, 3, 0.08], [0.55, -2, 0.07], [0.78, 3, 0.08]],
    squashY: [[0.25, -0.03, 0.06], [0.62, -0.03, 0.06]],
    pupilX: [[0.4, -0.4, 0.08], [0.7, 0.35, 0.08]],
    mouthClose: [[0.5, -0.5, 0.1]],
    brow: [[0.36, 0.8, 0.07], [0.72, 0.8, 0.07]],
    elbowL: [[0.45, 6, 0.1]], elbowR: [[0.47, 6, 0.1]],
  },
  sad_slump: {
    headRot: [[0.35, 4, 0.1], [0.7, 5, 0.12]],
    squashY: [[0.3, -0.03, 0.06], [0.68, -0.035, 0.06]],
    rootY: [[0.3, 2, 0.06], [0.68, 2, 0.06]],
    pupilX: [[0.45, -0.4, 0.1], [0.8, 0.3, 0.08]],
    eyeOpen: [[0.5, -0.25, 0.08], [0.85, -0.2, 0.06]],
    brow: [[0.3, -0.6, 0.08]],
  },
  cat_vergonhaPelado: {
    pupilX: [[0.32, 1.6, 0.05], [0.58, 1.6, 0.04], [0.76, 1.2, 0.04]],
    headRot: [[0.32, 8, 0.05], [0.58, 9, 0.04], [0.76, 6, 0.04]],
    elbowL: [[0.32, 18, 0.05], [0.58, 18, 0.04]],
    blush: [[0.34, 0.3, 0.05], [0.6, 0.3, 0.05]],
    rootX: [[0.25, -2, 0.05], [0.45, 2, 0.05], [0.66, -2, 0.05]],
    squashY: [[0.6, -0.03, 0.04]],
  },
  cat_pk_arise: {
    jaw: [[0.4, 0.5, 0.05], [0.62, 0.4, 0.05], [0.84, 0.5, 0.05]],
    browAngry: [[0.4, 0.4, 0.06], [0.84, 0.4, 0.06]],
    eyeOpen: [[0.4, 0.25, 0.05], [0.62, 0.2, 0.05]],
    headRot: [[0.3, -4, 0.06], [0.55, 4, 0.06], [0.78, -3, 0.06]],
  },
  cat_needsDoente: {
    rootX: [[0.22, 1.2, 0.03], [0.28, -1.2, 0.03], [0.34, 1.2, 0.03], [0.72, 1.2, 0.03], [0.78, -1.2, 0.03]],
    headRot: [[0.5, -9, 0.05], [0.56, 7, 0.03]],
    squashY: [[0.5, 0.04, 0.05], [0.56, -0.06, 0.03]],
    eyeOpen: [[0.5, -0.5, 0.04], [0.82, -0.3, 0.06]],
    jaw: [[0.5, 0.5, 0.04]],
    pupilX: [[0.38, 0.4, 0.07], [0.7, -0.3, 0.07]],
  },
  cat_needsDesgosto: {
    squashY: [[0.34, -0.06, 0.035], [0.62, -0.07, 0.035]],
    headRot: [[0.34, -6, 0.035], [0.62, -7, 0.035]],
    rootY: [[0.34, 2, 0.035], [0.62, 2.5, 0.035]],
    eyeOpen: [[0.34, -0.3, 0.035], [0.62, -0.35, 0.035]],
    pupilX: [[0.24, 0.5, 0.06], [0.48, -0.6, 0.06], [0.78, 0.5, 0.06]],
    rootX: [[0.36, 1.5, 0.02], [0.4, -1.5, 0.02], [0.64, 1.5, 0.02], [0.68, -1.5, 0.02]],
  },
  cat_focoAmpulheta: {
    pupilX: [0.12, 0.26, 0.4, 0.54, 0.68].map((t, i) => [t, i % 2 ? 0.5 : 0.9, 0.025]),
    pupilY: [[0.19, -0.3, 0.03], [0.47, -0.3, 0.03], [0.74, -0.3, 0.03]],
    headRot: [0.12, 0.26, 0.4, 0.54, 0.68].map((t, i) => [t, i % 2 ? -2 : 2.5, 0.03]),
    eyeOpen: [[0.33, -0.15, 0.03], [0.61, -0.15, 0.03], [0.9, 0.2, 0.03]],
    browAngry: [[0.2, 0.25, 0.03], [0.5, 0.25, 0.03], [0.77, 0.25, 0.03]],
    mouthClose: [[0.92, -0.4, 0.03]],
  },
  cat_rpg_falha: {
    headRot: [[0.3, -6, 0.04], [0.4, 6, 0.04], [0.5, -5, 0.04], [0.72, 4, 0.06]],
    squashY: [[0.6, -0.05, 0.05]],
    rootY: [[0.6, 2, 0.05]],
    eyeOpen: [[0.6, -0.3, 0.05]],
    jaw: [[0.6, 0.3, 0.05]],
    pupilX: [[0.3, -0.5, 0.05], [0.4, 0.5, 0.05], [0.82, 0, 0.05]],
  },
};
RETOQUES.comfort_hug = RETOQUES.comfort;
export const ANIMACOES_RETOCADAS = Object.keys(RETOQUES);

function retocar(tracks, dur, retoque) {
  const neutro = { squashY: 1, scale: 1, squashX: 1, eyeOpen: 1 };
  for (const [ch, pulsos] of Object.entries(retoque)) {
    const keys = tracks[ch] || [[0, neutro[ch] ?? 0], [1, neutro[ch] ?? 0]];
    const base = (t) => valorTrilha(keys, t);
    const extra = (t) => pulsos.reduce((s, [c, a, w]) => (Math.abs(t - c) < w ? s + a * (0.5 + 0.5 * Math.cos((Math.PI * (t - c)) / w)) : s), 0);
    tracks[ch] = amostrar(dur, (t) => base(t) + extra(t), 1);
  }
}

/** O conjunto inteiro no padrão (estilo global a 30 qps com curvas suaves). */
export function comPadraoAreia(anims) {
  const animations = {};
  for (const [nome, a] of Object.entries(anims.animations || {})) animations[nome] = polirAnimacao(a, nome);
  const style = { ...(anims.style || {}), stepFps: PADRAO_FPS, defaultEase: 'inOut', turnMs: 180 };
  return { ...anims, style, animations };
}

// ------------------------------------------------------------------ auditoria

/**
 * Nota da animação no padrão Areia (0–100) e o que falta. `fpsGlobal` é o do estilo do conjunto.
 * Critérios: fluidez (30 qps), suavidade (sem saltos secos), acabamento (antecipação ou passada do
 * ponto nos movimentos grandes), atuação do rosto, movimento secundário e batidas por segundo.
 */
export function avaliarAnimacao(anim, { fpsGlobal = PADRAO_FPS } = {}) {
  const tracks = anim?.tracks || {};
  const durMs = Math.max(100, anim?.duration || 1000);
  const durS = durMs / 1000;
  const f = QUADRO / durMs;
  const fps = anim?.stepFps || fpsGlobal;
  let transicoes = 0, saltos = 0, grandes = 0, acabados = 0;
  const tempos = new Set();
  for (const [ch, keys] of Object.entries(tracks)) {
    const g = GRUPO_DO_CANAL.get(ch);
    if (!g || !Array.isArray(keys)) continue;
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      const [t0, v0] = keys[i - 1];
      const dv = v1 - v0;
      if (!dv) continue;
      transicoes++;
      // Batidas: cada décimo de segundo em que algo se mexe de forma visível (vale também para
      // curvas amostradas e enxugadas, que têm poucas chaves e movimento contínuo).
      const s0 = Math.round(t0 * durS * 10), s1 = Math.max(s0 + 1, Math.round(t1 * durS * 10));
      if (Math.abs(dv) / (s1 - s0) >= VISIVEL[g.nome]) for (let q = s0 + 1; q <= s1; q++) tempos.add(q);
      else tempos.add(s1);
      // Salto: troca seca, ou uma mudança grande em menos de um quadro (a 30 qps).
      if ((e === 'step' && fps < PADRAO_FPS) || (e === 'step' && Math.abs(dv) >= g.grande * 0.5) || ((t1 - t0) < f * 0.9 && Math.abs(dv) >= g.grande * 0.5)) saltos++;
    }
    if (!g.passa) continue;
    for (const m of movimentos(keys)) {
      if (Math.abs(m.b - m.a) < g.grande || m.pausaDepois < 4 * f) continue;
      grandes++;
      if (temAcabamento(keys, m)) acabados++;
    }
  }
  const rosto = Object.keys(tracks).filter((ch) => CANAIS_ROSTO.has(ch) && new Set((tracks[ch] || []).map((k) => k[1])).size > 1).length + (anim?.blink ? 1 : 0);
  const secundario = (tracks.squashY || tracks.scale || tracks.squashX ? 0.5 : 0) + (tracks.headRot || tracks.headX || tracks.headY ? 0.5 : 0);
  const crit = {
    fluidez: Math.min(1, fps / PADRAO_FPS),
    suavidade: transicoes ? 1 - saltos / transicoes : 1,
    acabamento: grandes ? acabados / grandes : 1,
    rosto: Math.min(1, rosto / 3),
    secundario,
    batidas: Math.min(1, tempos.size / durS / 2.5),
  };
  const peso = { fluidez: 0.2, suavidade: 0.2, acabamento: 0.15, rosto: 0.15, secundario: 0.1, batidas: 0.2 };
  const nota = Math.round(100 * Object.entries(peso).reduce((s, [k, w]) => s + w * crit[k], 0));
  const falhas = Object.entries(crit).filter(([, v]) => v < 0.75).map(([k]) => k);
  return { nota, criterios: Object.fromEntries(Object.entries(crit).map(([k, v]) => [k, Math.round(v * 100) / 100])), falhas, noPadrao: nota >= NOTA_MINIMA };
}

const CALMAS_DE_PROPOSITO = new Set(['meditate']);
const semMovimentoProprio = (a) => {
  const t = Object.entries(a.tracks || {}).filter(([, k]) => Array.isArray(k) && new Set(k.map((x) => x[1])).size > 1);
  return !t.length || t.every(([c]) => c === 'alpha') || (!!a.tracks?.alpha && a.tracks.alpha.every((k) => k[1] === 0));
};

/** Auditoria do conjunto: nota de cada animação e as que ficam abaixo do padrão. */
export function auditarConjunto(anims) {
  const fpsGlobal = anims.style?.stepFps || 60;
  const notas = {};
  const desenhoProprio = [];
  const transicoes = [];
  for (const [nome, a] of Object.entries(anims.animations || {})) {
    if (a.stepFps && a.padrao !== 'areia') { desenhoProprio.push(nome); continue; }
    // Sem trilhas próprias (a pose vem da mistura entre estados) ou invisível: nada para avaliar.
    if (semMovimentoProprio(a)) { transicoes.push(nome); continue; }
    // Meditação do Modo Trabalho: calma e discreta de propósito (olhos fechados, só respira).
    if (CALMAS_DE_PROPOSITO.has(nome)) { transicoes.push(nome); continue; }
    notas[nome] = avaliarAnimacao(a, { fpsGlobal });
  }
  const lista = Object.values(notas);
  const abaixo = Object.entries(notas).filter(([, r]) => !r.noPadrao).map(([n]) => n);
  return { transicoes, total: lista.length, media: Math.round(lista.reduce((s, r) => s + r.nota, 0) / Math.max(1, lista.length)), abaixo, desenhoProprio, notas };
}
