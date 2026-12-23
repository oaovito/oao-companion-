// Desenho das animações de pensar (src/core/pensar.js): os três pontos em cima da cabeça, a trilha
// de pó que dá a volta no JoJo, a espiral até o umbigo, o redemoinho e a luz de quem transcendeu.
// Tudo sai só dos canais `pn*` da pose: o mesmo instante dá sempre o mesmo quadro.
import { UMBIGO, CHAO, TRANSCENDEU_MS } from '../../core/pensar.js';

const TAU = Math.PI * 2;
const CONTORNO = '#1b2647';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CX = 90;
const TRILHA = { rx: 60, ry: 10, y: CHAO - 1 };
// Quanto a ponta farejada vai na frente dele (radianos).
const ADIANTE = 0.55;

/** A cena de pensar está ligada nesta pose? */
export function temPensar(pose) {
  return (pose.pnPontos || 0) > 0.01 || (pose.pnTrilha || 0) > 0.01 || (pose.pnFunil || 0) > 0.001 || (pose.pnVortice || 0) > 0.01 || (pose.pnEstouro || 0) > 0.001 || (pose.pnLuz || 0) > 0.01;
}

/** Desenha a camada de trás (`atras`) ou da frente, no mesmo espaço do RigRenderer. */
export function desenharPensar(ctx, pose, { origin, scale = 1, facing = 1, alpha = 1 }, atras) {
  ctx.save();
  ctx.translate(origin.x, origin.y);
  ctx.scale(scale, scale);
  ctx.translate(CX, 0);
  ctx.scale(facing < 0 ? -1 : 1, 1);
  ctx.translate(-CX, 0);
  ctx.globalAlpha *= alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const t = pose.pnT || 0;
  if (pose.pnTrilha > 0.01) trilha(ctx, t, pose.pnTrilha, atras);
  if (pose.pnFunil > 0.001) espiral(ctx, t, pose.pnFunil, atras);
  if (atras) {
    if (pose.pnLuz > 0.01) { luz(ctx, pose, t); orbita(ctx, pose, t, true); }
  } else {
    if (pose.pnTrilha > 0.01) fungada(ctx, pose, t);
    if (pose.pnVortice > 0.01) redemoinho(ctx, pose.pnVortice, t);
    if (pose.pnEstouro > 0.001) estouro(ctx, pose.pnEstouro);
    if (pose.pnLuz > 0.01) { aureola(ctx, pose, t); orbita(ctx, pose, t, false); }
    if (pose.pnPontos > 0.01) pontos(ctx, pose, t);
  }
  ctx.restore();
}

/** Três pontos subindo e descendo em onda; o da vez fica maior e mais claro. */
function pontos(ctx, pose, t) {
  ctx.save();
  ctx.translate(pose.rootX || 0, pose.rootY || 0);
  ctx.globalAlpha *= clamp(pose.pnPontos, 0, 1);
  for (let i = 0; i < 3; i++) {
    // Três ondas por laço, uma atrás da outra, e um flutuar lento do conjunto.
    const onda = Math.max(0, Math.sin(TAU * (t * 3 - i * 0.16)));
    const x = CX + (i - 1) * 21;
    const y = -25 - 9 * onda + 2.2 * Math.sin(TAU * (t + i * 0.12));
    const r = 6 + 1.8 * onda;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = onda > 0.5 ? '#ffffff' : '#dfe9f5';
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.24, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  ctx.restore();
}

// Pontos da trilha com espessura irregular (pó, não tinta). `pts`: [x, y, espessura].
function faixaDePo(ctx, pts) {
  if (pts.length < 2) return;
  const passar = (extra, cor) => {
    ctx.strokeStyle = cor;
    for (let i = 1; i < pts.length; i++) {
      ctx.lineWidth = pts[i][2] + extra;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);
      ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
  };
  passar(3, CONTORNO);
  passar(0, '#f7fafc');
  // Grãos soltos na beirada.
  ctx.fillStyle = '#ffffff';
  for (let i = 2; i < pts.length; i += 3) {
    ctx.beginPath();
    ctx.arc(pts[i][0] + ((i * 7) % 5) - 2, pts[i][1] + (((i * 11) % 7) - 3) * 0.9, 0.9, 0, TAU);
    ctx.fill();
  }
}

const noChao = (a) => [CX + TRILHA.rx * Math.sin(a), TRILHA.y + TRILHA.ry * Math.cos(a)];

/** Carreira no chão dando a volta nele: some na ponta farejada e reaparece atrás. */
function trilha(ctx, t, alfa, atras) {
  const ponta = TAU * t + ADIANTE;
  const N = 84;
  let trecho = [];
  ctx.save();
  ctx.globalAlpha *= clamp(alfa, 0, 1);
  for (let i = 0; i <= N; i++) {
    const u = i / N; // 0 na ponta farejada, 1 no fim da carreira
    const a = ponta + u * TAU * 0.86;
    const [x, y] = noChao(a);
    const fundo = Math.cos(a) < 0;
    if (fundo === atras) {
      const grossura = Math.min(1, (1 - u) * 6 + 0.12) * (5 + 0.9 * Math.sin(a * 17));
      trecho.push([x, y, Math.max(0.6, grossura * (fundo ? 0.75 : 1))]);
    } else if (trecho.length) { faixaDePo(ctx, trecho); trecho = []; }
  }
  faixaDePo(ctx, trecho);
  ctx.restore();
}

/** O pó subindo da ponta da carreira até o nariz, em fungadas. */
function fungada(ctx, pose, t) {
  const [x0, y0] = noChao(TAU * t + ADIANTE);
  const giro = ((pose.rootRot || 0) * Math.PI) / 180;
  const s = pose.scale ?? 1;
  const alto = 105 * (pose.squashY ?? 1) * s; // do chão ao nariz
  const x1 = CX + (pose.rootX || 0) + Math.sin(giro) * alto;
  const y1 = CHAO + (pose.rootY || 0) - Math.cos(giro) * alto;
  const n = 16;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const u = (t * 6 + i / n) % 1;
    const m = 1 - u;
    // Curva por fora do corpo: passa na frente dele, puxada para o nariz.
    const px = x0 + (x0 - CX) * 0.35, py = (y0 + y1) / 2;
    const tremor = 2.4 * m * Math.sin(i * 5 + u * 12);
    const x = m * m * x0 + 2 * m * u * px + u * u * x1 + tremor;
    const y = m * m * y0 + 2 * m * u * py + u * u * y1;
    ctx.globalAlpha = Math.min(1, u * 5) * (u > 0.92 ? (1 - u) / 0.08 : 1) * 0.95;
    ctx.beginPath();
    ctx.arc(x, y, 1 + 1.7 * m, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = 'rgba(27,38,71,0.55)';
    ctx.lineWidth = 1;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/** A carreira sai do chão em espiral e fecha no umbigo. `f` 0 = roda no chão, 1 = toda no umbigo. */
function espiral(ctx, t, f, atras) {
  const s = (t * TRANSCENDEU_MS) / 1000;
  const N = 110;
  const some = clamp((s - 1.3) / 0.55, 0, 1); // engolida pelo umbigo
  let trecho = [];
  for (let i = 0; i <= N * (1 - some); i++) {
    const u = i / N; // 0 no chão, 1 na ponta de cima
    const sobe = clamp(f * 1.25 - (1 - u) * 0.9 * (1 - f * 0.35), 0, 1);
    const a = ADIANTE - u * TAU * (1 + 1.6 * f) - s * s * 7;
    const raio = 1 - sobe * 0.97;
    const x = CX + TRILHA.rx * raio * Math.sin(a);
    const y = TRILHA.y + (UMBIGO.y - TRILHA.y) * sobe + TRILHA.ry * raio * Math.cos(a);
    if ((Math.cos(a) < 0) === atras) trecho.push([x, y, 5 * (0.45 + 0.55 * raio)]);
    else if (trecho.length) { faixaDePo(ctx, trecho); trecho = []; }
  }
  faixaDePo(ctx, trecho);
}

/** Redemoinho no umbigo: braços de galáxia girando em volta de um buraco escuro. */
function redemoinho(ctx, f, t) {
  const s = (t * TRANSCENDEU_MS) / 1000;
  ctx.save();
  ctx.translate(UMBIGO.x, UMBIGO.y);
  const R = 27 * f;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.fillStyle = '#2a1a5e';
  ctx.strokeStyle = CONTORNO;
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();
  ctx.rotate(-s * 11);
  for (const [k, cor, larg] of [[0, '#7c4dff', 5], [0.5, '#40c4ff', 4], [0.25, '#ffd54f', 2.2], [0.75, '#f7fafc', 2.2]]) {
    ctx.beginPath();
    for (let i = 0; i <= 26; i++) {
      const u = i / 26;
      const a = k * TAU + u * 4.4;
      const r = R * 0.94 * (1 - u) ** 0.8;
      if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.strokeStyle = cor;
    ctx.lineWidth = larg * f;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.2, 0, TAU);
  ctx.fillStyle = '#0b0820';
  ctx.fill();
  ctx.restore();
}

/** Clarão da volta: anel que abre e raios curtos. */
function estouro(ctx, u) {
  ctx.save();
  ctx.translate(UMBIGO.x, UMBIGO.y - 22 * u);
  ctx.globalAlpha *= 1 - u;
  ctx.strokeStyle = '#fff3c4';
  ctx.lineWidth = 9 * (1 - u) + 1;
  ctx.beginPath();
  ctx.arc(0, 0, 8 + 82 * u, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (14 + 60 * u), Math.sin(a) * (14 + 60 * u));
    ctx.lineTo(Math.cos(a) * (22 + 84 * u), Math.sin(a) * (22 + 84 * u));
    ctx.stroke();
  }
  ctx.restore();
}

/** Raios dourados girando devagar atrás dele. */
function luz(ctx, pose, t) {
  const f = clamp(pose.pnLuz, 0, 1);
  const s = (t * TRANSCENDEU_MS) / 1000;
  ctx.save();
  ctx.translate(CX + (pose.rootX || 0), 74 + (pose.rootY || 0));
  const g = ctx.createRadialGradient(0, 0, 12, 0, 0, 108);
  g.addColorStop(0, 'rgba(255,236,160,0.95)');
  g.addColorStop(0.55, 'rgba(255,213,79,0.5)');
  g.addColorStop(1, 'rgba(255,213,79,0)');
  ctx.fillStyle = g;
  ctx.globalAlpha *= f;
  ctx.rotate(s * 0.35);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const r = 108 * (i % 2 ? 0.86 : 1) * (0.6 + 0.4 * f);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - 0.13) * r, Math.sin(a - 0.13) * r);
    ctx.lineTo(Math.cos(a + 0.13) * r, Math.sin(a + 0.13) * r);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Auréola e terceiro olho na testa. */
function aureola(ctx, pose, t) {
  const f = clamp(pose.pnLuz, 0, 1);
  const s = (t * TRANSCENDEU_MS) / 1000;
  ctx.save();
  ctx.translate(pose.rootX || 0, pose.rootY || 0);
  ctx.globalAlpha *= f;
  // Auréola.
  const y = -19 + 1.5 * Math.sin(s * 3);
  for (const [cor, larg] of [[CONTORNO, 8], ['#ffd54f', 4.5]]) {
    ctx.strokeStyle = cor;
    ctx.lineWidth = larg;
    ctx.beginPath();
    ctx.ellipse(CX, y, 25, 6.5, 0, 0, TAU);
    ctx.stroke();
  }
  // Terceiro olho (abre depois da volta), acompanhando a cabeça.
  const abre = clamp((s - 2.75) / 0.3, 0, 1) * clamp((5.1 - s) / 0.25, 0, 1);
  if (abre > 0.02) {
    ctx.save();
    ctx.translate(CX, 86);
    ctx.rotate(((pose.headRot || 0) * Math.PI) / 180);
    ctx.translate(0, -66);
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.quadraticCurveTo(0, -11 * abre, 10, 0);
    ctx.quadraticCurveTo(0, 11 * abre, -10, 0);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = CONTORNO;
    ctx.lineWidth = 2.4;
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, TAU);
    ctx.fillStyle = '#7c4dff';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 1.5, 0, TAU);
    ctx.fillStyle = CONTORNO;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Estrelinhas em órbita: a metade de cima da volta passa por trás dele. */
function orbita(ctx, pose, t, atras) {
  const s = (t * TRANSCENDEU_MS) / 1000;
  ctx.save();
  ctx.translate(pose.rootX || 0, pose.rootY || 0);
  ctx.globalAlpha *= clamp(pose.pnLuz, 0, 1);
  for (let i = 0; i < 5; i++) {
    const a = s * 1.5 + (i / 5) * TAU;
    if ((Math.sin(a) < 0) !== atras) continue;
    estrelinha(ctx, CX + 78 * Math.cos(a), 80 + 24 * Math.sin(a), 5.5 + 1.5 * Math.sin(s * 5 + i), i % 2 ? '#40c4ff' : '#fff3c4');
  }
  ctx.restore();
}

function estrelinha(ctx, x, y, r, cor) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2;
    const k = i % 2 ? r * 0.35 : r;
    if (i) ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); else ctx.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  ctx.closePath();
  ctx.strokeStyle = CONTORNO;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = cor;
  ctx.fill();
}
