// Areia na praia (pedido do João, 01/12/2026): o meme viral do homem na praia que solta uma
// quantidade absurda de areia pelo cu, refeito com o próprio JoJo. Humor escatológico, nada
// sexual. Ele vira de costas, agacha com a bermuda arriada, olha de lado para ver se ninguém
// está vendo, faz força até ficar vermelho, solta um "pff" de nada, faz mais força e então
// despeja uma montanha de areia que cresce até levantá-lo do chão. Alívio total, olha para a
// câmera como se nada tivesse acontecido, a areia escorre de volta para o chão e ele desvira.
//
// Este arquivo é puro (sem DOM): linha do tempo da pose (`poseAreia`), vazão e volume da areia,
// a montanha (`monte`), a simulação das partículas (`SimAreia`, determinística: o mesmo instante
// dá sempre o mesmo quadro), a animação gravada no JSON, os gatilhos do chat e a regra de no
// máximo uma vez por semana (vale também para o consolo caindo na cabeça).
// O desenho fica em src/renderer/shared/areia-desenho.js, carregado só quando a animação toca.

/** Duração total (ms) e em segundos. */
export const AREIA_MS = 11500;
const DUR = AREIA_MS / 1000;
/** Teto de grãos voando ao mesmo tempo (computador fraco aguenta; o volume vem da montanha). */
export const LIMITE_PARTICULAS = 900;
/** Uma vez por semana, no máximo (janela corrida de 7 dias). */
export const SEMANA_MS = 7 * 24 * 3600e3;
/** Chão da caixa do JoJo e centro. */
export const CHAO = 167;
export const CENTRO = 90;
/** Altura máxima da montanha (px da caixa) e o assento (onde a bunda encosta na areia). */
export const MONTE_MAX = 92;
const ASSENTO = 15;

// ------------------------------------------------------------------ curvas

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EASE = {
  linear: (u) => u,
  inOut: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u),
  in: (u) => u * u,
  out: (u) => 1 - (1 - u) * (1 - u),
  // Passa do ponto e volta (acomodar no agachamento, virada).
  back: (u) => { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
  step: () => 0,
};

/** Quadros-chave em segundos: [[s, valor, curva?], ...]. A curva vale para o trecho que chega no quadro. */
export function curva(keys, s) {
  if (s <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [s1, v1, e] = keys[i];
    if (s <= s1) {
      const [s0, v0] = keys[i - 1];
      if (e === 'step') return v0;
      const u = s1 > s0 ? (s - s0) / (s1 - s0) : 1;
      return v0 + (v1 - v0) * (EASE[e] || EASE.inOut)(u);
    }
  }
  return keys[keys.length - 1][1];
}

// ------------------------------------------------------------------ linha do tempo
// Segundos:  0–0,56 vira de costas · 0,56–1,5 agacha e arreia a bermuda · 1,5–3,3 olha para os
// lados · 3,3–4,5 respira fundo e faz força · 4,5 "pff" de nada · 4,9 força dobrada · 5,2–8,9 a
// areia sai e vira montanha · 8,9–9,8 alívio · 9,8–10,9 olha para a câmera · 10,9–11,5 a areia
// escorre para o chão, levanta a bermuda e desvira.

export const TRILHAS = Object.freeze({
  // Corpo
  agach: [[0, 0], [0.6, 0], [0.78, -0.12, 'out'], [1.12, 1.06, 'in'], [1.26, 0.96, 'out'], [1.38, 1], [3.3, 1], [3.5, 0.94], [3.75, 1.1, 'out'], [4.5, 1.12], [4.62, 1.02, 'out'], [4.9, 1.04], [5.1, 1.16, 'in'], [5.3, 1.08, 'out'], [8.9, 1.08], [9.3, 1.16, 'out'], [10.9, 1.14], [11.2, -0.06, 'inOut'], [11.32, 0, 'out'], [DUR, 0]],
  bermuda: [[0, 0], [0.66, 0], [1.12, 1, 'inOut'], [10.95, 1], [11.22, 0, 'inOut'], [DUR, 0]],
  // Mãos: 0 segurando o cós da bermuda (descem e sobem com ela), 1 apoiadas nos joelhos.
  maos: [[0, 0], [1.12, 0], [1.38, 1, 'out'], [10.86, 1], [10.98, 0, 'inOut'], [DUR, 0]],
  // Peito estufando (respirar fundo) e ombros caindo no alívio.
  peito: [[0, 0], [3.3, 0], [3.5, 1, 'out'], [3.7, 0.3, 'in'], [8.9, 0.2], [9.1, 1, 'out'], [9.45, -0.8, 'inOut'], [9.8, -0.4], [11, 0], [DUR, 0]],
  ombros: [[0, 0], [3.3, 0], [3.5, -3, 'out'], [3.75, 1], [8.9, 1], [9.1, -3], [9.5, 4, 'inOut'], [9.9, 2.5], [11, 0], [DUR, 0]],
  treme: [[0, 0], [3.6, 0], [3.9, 0.6], [4.45, 1.5, 'in'], [4.5, 0, 'step'], [4.9, 0], [5.05, 2.2, 'in'], [5.4, 2.6], [7.8, 2.4], [8.6, 1], [8.95, 0, 'out'], [DUR, 0]],
  // Nádegas: apertam na força, abrem com a areia saindo.
  abre: [[0, 0], [3.6, 0], [3.9, -2.5, 'out'], [4.5, -3], [4.52, 2.5, 'out'], [4.75, 0.5], [4.9, -3], [5.15, -3.5], [5.3, 6, 'out'], [6.4, 8], [8.2, 8], [8.9, 2, 'inOut'], [9.3, 0], [DUR, 0]],
  inclina: [[0, 0], [5.15, 0], [5.4, -4, 'out'], [8.4, -4], [8.9, 0], [9.2, 3, 'out'], [9.8, 0], [DUR, 0]],
  // Cabeça: -1 espiando pelo ombro esquerdo, 0 de nuca, 1 pelo ombro direito.
  cab: [[0, 0], [0.56, 0], [1.0, 0], [1.45, -1, 'back'], [2.05, -1], [2.32, 1, 'inOut'], [2.85, 1], [3.12, -1, 'inOut'], [10.9, -1], [11.2, 0, 'inOut'], [DUR, 0]],
  // Rosto virando para a câmera (0 de perfil, 1 de frente para quem assiste).
  cam: [[0, 0], [9.8, 0], [10.2, 1, 'back'], [10.85, 1], [11.05, 0, 'in'], [DUR, 0]],
  // Olhos
  olho: [[0, 1], [1.5, 0.62], [3.2, 0.62], [3.3, 1, 'out'], [3.5, 1.05], [3.55, 0, 'in'], [4.52, 0], [4.55, 0.55, 'out'], [4.85, 0.55], [4.9, 0, 'in'], [5.22, 0], [5.3, 1.2, 'out'], [8.6, 1.2], [8.9, 0.5], [9.0, 0, 'in'], [9.8, 0], [10.05, 0.55, 'out'], [10.42, 0.55], [10.48, 0.05, 'in'], [10.56, 0.55, 'out'], [10.85, 0.55], [DUR, 0.55]],
  aperto: [[0, 0], [3.5, 0], [3.58, 1, 'out'], [4.5, 1], [4.53, 0, 'step'], [4.88, 0], [4.94, 1, 'out'], [5.22, 1], [5.26, 0, 'step'], [DUR, 0]],
  feliz: [[0, 0], [8.95, 0], [9.0, 1, 'step'], [9.8, 1], [9.82, 0, 'step'], [DUR, 0]],
  arregala: [[0, 1], [5.22, 1], [5.32, 1.42, 'out'], [6.2, 1.32], [8.6, 1.32], [8.9, 1, 'inOut'], [DUR, 1]],
  pupX: [[0, 0], [1.45, -1, 'out'], [1.62, -1], [1.78, 0.7, 'inOut'], [1.98, 0.7], [2.05, 0.3], [2.3, -1, 'inOut'], [2.5, -1], [2.66, 0.8, 'inOut'], [2.85, 0.8], [3.15, -0.6, 'inOut'], [3.3, 0, 'inOut'], [4.55, 0], [4.6, 0.2], [4.85, 0.2], [5.3, 0], [9.8, 0], [10.1, 0.95, 'inOut'], [10.9, 0.95], [11.1, 0], [DUR, 0]],
  pupY: [[0, 0], [1.6, 0.25], [3.2, 0.25], [3.3, -0.2], [4.55, 0.4, 'out'], [4.85, 0.6], [5.3, -0.6, 'out'], [8.6, -0.5], [9.0, 0], [10.1, 0.1], [DUR, 0]],
  palp: [[0, 0], [1.45, 0.42, 'out'], [3.2, 0.42], [3.3, 0], [4.55, 0.3, 'step'], [4.88, 0.3], [4.9, 0, 'step'], [9.9, 0], [10.1, 0.5, 'out'], [DUR, 0.5]],
  // -1 sobrancelha franzida (força), 0 neutra, 1 erguida.
  sobr: [[0, 0], [1.45, -0.35, 'out'], [3.2, -0.35], [3.3, 0.6, 'out'], [3.5, 0.6], [3.6, -1, 'out'], [4.5, -1], [4.55, -0.55, 'out'], [4.85, -0.55], [4.92, -1, 'out'], [5.22, -1], [5.32, 1, 'out'], [8.6, 1], [9.0, 0.35, 'inOut'], [9.8, 0.35], [10.1, -0.15, 'out'], [DUR, -0.15]],
  // Boca: 0 sorriso de dentes, 1 grito aberto; cerra: dentes trincados; ah: boquinha de alívio.
  boca: [[0, 0], [5.22, 0], [5.36, 1, 'out'], [8.5, 1], [8.9, 0.15, 'inOut'], [DUR, 0]],
  cerra: [[0, 0], [3.55, 0], [3.65, 1, 'out'], [4.5, 1], [4.55, 0.3, 'out'], [4.88, 0.3], [4.95, 1, 'out'], [5.22, 1], [5.3, 0, 'out'], [DUR, 0]],
  ah: [[0, 0], [8.9, 0], [9.05, 1, 'out'], [9.7, 0.8], [9.95, 0, 'inOut'], [DUR, 0]],
  reto: [[0, 0], [9.95, 0], [10.15, 1, 'out'], [DUR, 1]],
  // Cor e sinais de esforço.
  vermelho: [[0, 0], [3.55, 0], [4.45, 0.75, 'in'], [4.55, 0.45, 'out'], [4.9, 0.45], [5.2, 1, 'in'], [6.6, 0.7], [8.9, 0.15, 'inOut'], [9.6, 0, 'out'], [DUR, 0]],
  veia: [[0, 0], [3.85, 0], [4.0, 1, 'out'], [4.5, 1], [4.55, 0, 'step'], [4.92, 0], [5.0, 1, 'out'], [8.0, 1], [8.6, 0, 'inOut'], [DUR, 0]],
  suor: [[0, 0], [3.95, 0], [4.2, 1, 'out'], [9.9, 1], [10.6, 0, 'inOut'], [DUR, 0]],
  rubor: [[0, 0], [9.0, 0], [9.2, 0.7, 'out'], [9.9, 0.7], [10.3, 0.15, 'inOut'], [DUR, 0.15]],
});

/** Pose da linha do tempo no segundo `s` (0..11,5). */
export function poseAreia(s) {
  const out = {};
  for (const [k, keys] of Object.entries(TRILHAS)) out[k] = curva(keys, s);
  const tr = tremor(s, out.treme);
  out.tremeX = tr.x;
  out.tremeY = tr.y;
  // Pulso da veia e da respiração ofegante.
  out.pulso = 0.5 + 0.5 * Math.sin(s * 2 * Math.PI * 2.4);
  out.ofego = s > 9.0 && s < 10.6 ? Math.sin((s - 9.0) * 2 * Math.PI * 1.6) * (1 - (s - 9.0) / 1.6) : 0;
  const m = monte(s);
  out.monte = m.h;
  out.largura = m.w;
  out.lift = m.lift;
  out.vazao = vazao(s);
  return out;
}

/** Tremedeira de esforço (px), determinística. */
export function tremor(s, amp) {
  if (!amp) return { x: 0, y: 0 };
  return {
    x: amp * (0.62 * Math.sin(s * 2 * Math.PI * 13.3) + 0.38 * Math.sin(s * 2 * Math.PI * 21.7 + 1.1)),
    y: amp * 0.55 * (0.6 * Math.sin(s * 2 * Math.PI * 17.1 + 0.4) + 0.4 * Math.sin(s * 2 * Math.PI * 9.3 + 2)),
  };
}

// ------------------------------------------------------------------ areia

// Vazão (grãos por segundo): "pff" de nada, um fiozinho, força dobrada e o dilúvio.
const VAZAO = [[0, 0], [4.5, 0], [4.51, 130, 'step'], [4.6, 130], [4.61, 26, 'step'], [4.84, 26], [4.85, 0, 'step'], [5.2, 0], [5.6, 380, 'in'], [6.4, 820, 'inOut'], [8.2, 820], [8.9, 30, 'inOut'], [9.12, 12], [9.13, 0, 'step'], [DUR, 0]];
/** Último grão, sozinho, depois do alívio ("plic"). */
export const ULTIMO_GRAO = 9.26;

export function vazao(s) {
  const base = curva(VAZAO, s);
  // Golfadas no meio do dilúvio.
  return s > 6.4 && s < 8.2 ? base * (1 + 0.1 * Math.sin((s - 6.4) * 2 * Math.PI * 2.2)) : base;
}

// Tabela da quantidade acumulada (grãos) a cada 1/120 s: volume da montanha e momento de cada grão.
const PASSO_TAB = 1 / 120;
let _tabela = null;
function tabela() {
  if (_tabela) return _tabela;
  const n = Math.ceil(DUR / PASSO_TAB) + 1;
  const acc = new Float64Array(n);
  for (let i = 1; i < n; i++) acc[i] = acc[i - 1] + vazao((i - 0.5) * PASSO_TAB) * PASSO_TAB;
  _tabela = acc;
  return acc;
}
/** Grãos emitidos até `s`. */
export function emitidos(s) {
  const acc = tabela();
  const x = clamp(s / PASSO_TAB, 0, acc.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  return i + 1 < acc.length ? acc[i] + (acc[i + 1] - acc[i]) * f : acc[i];
}
export const TOTAL_GRAOS = () => emitidos(DUR);

/**
 * Montanha no segundo `s`: altura `h`, meia largura `w` (ângulo de repouso da areia) e quanto
 * ela levanta o JoJo (`lift`). Cresce com a areia que já caiu; no fim escorre de volta ao chão.
 */
export function monte(s) {
  const total = TOTAL_GRAOS();
  // A areia chega ao chão ~0,25 s depois de sair.
  const caiu = emitidos(s - 0.25) - emitidos(4.86); // o "pff" e o fiozinho somem na areia da praia
  let h = caiu > 0 ? MONTE_MAX * Math.sqrt(caiu / (total - emitidos(4.86))) : 0;
  const escorre = clamp((s - 10.78) / 0.55, 0, 1);
  h *= 1 - EASE.inOut(escorre);
  const w = h > 0 ? 14 + 2.15 * h : 0;
  // Bunda encosta na areia: daí para cima a montanha o carrega (suave, sem tranco).
  const sobra = h - ASSENTO;
  const lift = sobra > 6 ? sobra : sobra > -6 ? ((sobra + 6) * (sobra + 6)) / 24 : 0;
  return { h, w, lift };
}

/** Altura da superfície da areia (y da caixa) em x, para a montanha {h, w}. */
export function superficie(x, m) {
  if (!m.h) return CHAO;
  const u = (x - CENTRO) / m.w;
  if (u <= -1 || u >= 1) return CHAO;
  const k = 1 - u * u;
  // Topo arredondado e encostas quase retas (areia empilhada), pé suave.
  return CHAO - m.h * k * k * (1 + 0.35 * u * u);
}

/** Inclinação da superfície (dy/dx) em x. */
function inclinacao(x, m) {
  return (superficie(x + 0.5, m) - superficie(x - 0.5, m));
}

/** Gerador determinístico (mulberry32). */
export function sorteador(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Onde a areia sai (y em relação à caixa, antes do lift): entre as nádegas, embaixo. */
export function saida(s, p = poseAreia(s)) {
  const desce = 22 * clamp(p.agach, -0.2, 1.2);
  return { x: CENTRO + p.tremeX, y: 120 + desce - p.lift + p.tremeY };
}

// Campos por grão no estado da simulação.
const F = 10; // x, y, vx, vy, fase (0 voando, 1 escorrendo, 2 parado, -1 morto), tFase, tamanho, tom, perto, quica
const DT = 1 / 120;

/**
 * Simulação dos grãos de areia. Determinística: avançar até o segundo `s` dá sempre o mesmo
 * resultado (passo fixo de 1/120 s a partir do começo; voltar no tempo recomeça do zero).
 * Os grãos nascem pela vazão, voam com gravidade, quicam, escorrem pela encosta e entram
 * na montanha. No máximo `LIMITE_PARTICULAS` vivos ao mesmo tempo.
 */
export class SimAreia {
  constructor({ limite = LIMITE_PARTICULAS } = {}) {
    this.limite = limite;
    const total = Math.ceil(TOTAL_GRAOS()) + 2;
    this.total = total;
    this.st = new Float32Array(total * F);
    this.reiniciar();
  }

  reiniciar() {
    this.t = 0;
    this.nascidos = 0;
    this.vivos = 0;
    this.primeiro = 0; // antes deste índice todos já entraram na montanha
    this.st.fill(0);
    this.rng = sorteador(0x5a4d);
    this.ultimo = false;
  }

  /** Libera a memória (a animação acabou). */
  liberar() {
    this.st = new Float32Array(0);
    this.total = 0;
  }

  _nascer(s) {
    if (this.nascidos >= this.total) return;
    const r = this.rng;
    // Teto de grãos vivos: o grão nasce já dentro da montanha (não aparece voando).
    if (this.vivos >= this.limite) { this.st[this.nascidos++ * F + 4] = -1; r(); return; }
    const p = poseAreia(s);
    const o = saida(s, p);
    const forca = clamp(p.vazao / 820, 0, 1);
    const i = this.nascidos++ * F;
    const st = this.st;
    const gauss = () => (r() + r() + r() - 1.5) * 1.15;
    const sobe = r() < 0.36 * forca; // borrifo para cima, como chafariz
    st[i] = o.x + gauss() * (1.5 + 4 * forca);
    st[i + 1] = o.y + r() * 3;
    // Chafariz quase reto para cima; o resto espirra para os lados e escorre pela encosta.
    st[i + 2] = gauss() * (sobe ? 60 + 140 * forca : 45 + 175 * forca);
    // Para cima só até a altura da bunda (um leque na frente dela, não uma nuvem nas costas).
    st[i + 3] = sobe ? -(80 + r() * 170 * forca) : 30 + r() * (60 + 150 * forca);
    st[i + 4] = 0;
    st[i + 5] = s;
    st[i + 6] = 1 + r() * 1.6 + (r() < 0.1 ? 1.8 : 0); // alguns torrões maiores
    st[i + 7] = Math.floor(r() * 4);
    st[i + 8] = r() < 0.3 * forca ? 0.6 + r() * 1.2 : 0; // voando em direção a quem assiste (cresce)
    st[i + 9] = r() < 0.55 ? 1 : 0;
    this.vivos++;
  }

  /** Avança a simulação até o segundo `s`. */
  avancar(s) {
    if (s < this.t - 1e-6) this.reiniciar();
    const st = this.st;
    while (this.t + DT <= s + 1e-9) {
      const t0 = this.t;
      const t1 = t0 + DT;
      // Nascimentos neste passo (pela tabela acumulada: o mesmo número sempre).
      const alvo = Math.floor(emitidos(t1));
      while (this.nascidos < alvo && this.nascidos < this.total) this._nascer(t0 + DT * 0.5);
      if (!this.ultimo && t1 >= ULTIMO_GRAO) {
        this.ultimo = true;
        // "Plic": o último grão, sozinho, cai devagar.
        if (this.nascidos < this.total) {
          const i = this.nascidos++ * F;
          const o = saida(t1);
          st.set([o.x, o.y, 0, 15, 0, t1, 2.2, 1, 0, 0], i);
          this.vivos++;
        }
      }
      const m = monte(t1);
      while (this.primeiro < this.nascidos && st[this.primeiro * F + 4] < 0) this.primeiro++;
      for (let n = this.primeiro; n < this.nascidos; n++) {
        const i = n * F;
        const fase = st[i + 4];
        if (fase < 0) continue;
        if (fase === 0) {
          st[i + 3] += 900 * DT;
          st[i + 2] *= 0.996;
          st[i] += st[i + 2] * DT;
          st[i + 1] += st[i + 3] * DT;
          // Grão que vem para a frente cai mais (perspectiva) e cresce.
          if (st[i + 8]) st[i + 1] += 20 * st[i + 8] * DT;
          const sup = superficie(st[i], m);
          if (st[i + 1] >= sup) {
            st[i + 1] = sup;
            if (st[i + 9] && st[i + 3] > 120) {
              st[i + 3] *= -0.28;
              st[i + 2] *= 0.55;
              st[i + 9] = 0;
            } else {
              st[i + 4] = sup >= CHAO - 0.5 ? 2 : 1;
              st[i + 5] = t1;
            }
          }
        } else if (fase === 1) {
          // Escorre pela encosta, acelerando com a inclinação.
          const inc = inclinacao(st[i], m);
          const lado = st[i] >= CENTRO ? 1 : -1;
          st[i + 2] = st[i + 2] * 0.9 + (lado * 40 + inc * 95) * 0.1;
          if (Math.sign(st[i + 2]) !== lado) st[i + 2] = lado * Math.abs(st[i + 2]);
          st[i] += st[i + 2] * DT;
          st[i + 1] = superficie(st[i], m);
          if (t1 - st[i + 5] > 0.55 || st[i + 1] >= CHAO - 0.5) { st[i + 4] = 2; st[i + 5] = t1; }
        } else if (fase === 2) {
          st[i + 1] = Math.min(CHAO, superficie(st[i], m));
          if (t1 - st[i + 5] > 0.3) { st[i + 4] = -1; this.vivos--; }
        }
      }
      this.t = t1;
    }
    return this;
  }

  /**
   * Grãos visíveis agora: chama `fn(x, y, tamanho, tom, alfa, fase)` para cada um.
   * Grão parado vai sumindo dentro da montanha.
   */
  cadaGrao(fn) {
    const st = this.st;
    for (let n = this.primeiro; n < this.nascidos; n++) {
      const i = n * F;
      const fase = st[i + 4];
      if (fase < 0) continue;
      const idade = this.t - st[i + 5];
      let tam = st[i + 6];
      if (fase === 0 && st[i + 8]) tam *= 1 + st[i + 8] * Math.min(1, idade * 1.6);
      const alfa = fase === 2 ? Math.max(0, 1 - idade / 0.3) : 1;
      fn(st[i], st[i + 1], tam, st[i + 7], alfa, fase);
    }
  }
}

// ------------------------------------------------------------------ rig

/** Rig com a cena (cópia): enquanto `areiando` está ligado, o modelo de frente some todo. */
export function rigComAreia(rig) {
  if (!rig || !Array.isArray(rig.groups) || rig.comAreia) return rig;
  return { ...rig, comAreia: true, groups: rig.groups.map((g) => ({ ...g, hideIf: [...new Set([...[].concat(g.hideIf || []), 'areiando'])] })) };
}

// ------------------------------------------------------------------ animação no JSON

const T = (s) => Math.round((s / DUR) * 10000) / 10000;

/**
 * Animação `areia` para assets/animations/jojo.animations.json: liga o modelo de costas
 * (`areiando`), anda o relógio da cena (`areiaT`) e faz a virada com `squashX` (de frente
 * para de costas e de volta). O rosto de frente no começo e no fim usa os canais de sempre.
 */
export function animacaoAreia() {
  return {
    duration: AREIA_MS,
    blendIn: 150,
    stepFps: 30,
    staticT: 0.6,
    tracks: {
      areiando: [[0, 0], [T(0.3), 1, 'step'], [T(11.26), 0, 'step'], [1, 0]],
      areiaT: [[0, 0], [1, 1, 'linear']],
      squashX: [[0, 1], [T(0.16), 1], [T(0.3), 0.06, 'in'], [T(0.46), 1.05, 'out'], [T(0.56), 1], [T(11.12), 1], [T(11.26), 0.06, 'in'], [T(11.4), 1.04, 'out'], [1, 1]],
      // Antes de virar: uma olhadinha para o lado. Depois de desvirar: cara de nada aconteceu.
      pupilX: [[0, 0], [T(0.06), -0.8, 'out'], [T(0.2), -0.8], [T(0.3), 0], [T(11.26), 0.6, 'step'], [1, 0.6]],
      eyeOpen: [[0, 1], [T(0.06), 0.7, 'out'], [T(0.3), 0.7], [T(11.26), 0.55, 'step'], [1, 0.55]],
      jaw: [[0, 0], [T(11.26), 0, 'step'], [1, 0]],
    },
  };
}

// ------------------------------------------------------------------ chat e raridade

/** Frases que pedem o meme (texto já normalizado: minúsculo, sem acento). */
const PEDIDOS = [
  /\b(meme|video) da (areia|praia)\b/,
  /\bareia (sai\w*|saindo|pelo cu|no cu|do cu|da bunda|pela bunda)\b/,
  /\b(caga|cagar|cagando|solta|soltar|soltando|despeja|despejar|joga|jogar|bota|botar|tira|tirar|expele|expelir|faz|fazer) (a |uma |um monte de |um balde de |toda a |essa )?areia\b/,
  /\b(cu|bunda|rabo|fiofo|toba) (de|cheio de|com) areia\b/,
  /\b(sand|beach) (meme|guy|man)\b/,
  /\bampulheta humana\b/,
  /\bcastelo de areia (no|do) cu\b/,
];

/** A mensagem pede o meme da areia? */
export function pedidoAreia(n) {
  const t = String(n || '');
  return cuDeAreia(t) || PEDIDOS.some((re) => re.test(t));
}

/**
 * "Cu de areia" (pedido do João, 01/12/2026): toca sempre (fora de Trabalho, foco e tela cheia), não conta
 * para o limite de uma vez por semana e, quando ele olha para a câmera, o balão diz `FALA_SO_PRA_VOCE`.
 */
export function cuDeAreia(n) {
  return /\bcu de areia\b/.test(String(n || ''));
}
export const FALA_SO_PRA_VOCE = 'Essa foi só pra você.';
/** Quando ele vira o rosto para a câmera (ms desde o começo da cena). */
export const AREIA_CAMERA_MS = 10000;

/** Pode tocar uma animação limitada a uma vez por semana? */
export function semanaLivre(ultima, agora) {
  return !(ultima > 0) || agora - ultima >= SEMANA_MS;
}

/** Quantos dias faltam (arredondado para cima) para a próxima vez. */
export function diasParaLiberar(ultima, agora) {
  if (semanaLivre(ultima, agora)) return 0;
  return Math.max(1, Math.ceil((ultima + SEMANA_MS - agora) / 86400e3));
}

/** Fala seca do fim (como se nada tivesse acontecido). */
export const FALAS_AREIA = [
  'Que foi? Nunca foi à praia, {nome}?',
  'Praia faz isso com a gente. Próxima pergunta.',
  'Normal. Segue a vida, {nome}.',
  'Tava sobrando. Agora não tá mais.',
];

/** Resposta quando ela pede e ainda não passou uma semana. */
export const FALAS_AREIA_ESPERA = [
  'Areia acabou, {nome}. Recarrega em {dias}.',
  'Uma vez por semana. O estoque volta em {dias}.',
  'Tá vazio aqui atrás. Volta em {dias}.',
];
/** Resposta quando ela pede mas agora não dá (Trabalho, foco, tela cheia, escondido). */
export const FALAS_AREIA_AGORA_NAO = ['Agora não, {nome}. Depois.', 'Não com você concentrada. Depois.'];
/** Resposta quando vai tocar. */
export const FALAS_AREIA_PEDIDO = ['Ninguém olhando? Ótimo.', 'Segura aí, {nome}. Vou na praia.', 'Afasta, {nome}. Isso não é pouco.'];
/** Mesmo limite para o consolo pedido pelo /anim ou pela Central. */
export const FALAS_CONSOLO_ESPERA = ['Uma pancada por semana, {nome}. Próxima em {dias}.', 'Meu crânio pede uma semana. Faltam {dias}.'];

export function diasTexto(d) {
  return d <= 1 ? '1 dia' : `${d} dias`;
}
