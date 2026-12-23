// Desenho das animações de pensar (src/core/pensar.js): os três pontos em cima da cabeça, a cena de
// perfil e do avesso (avesso-desenho.js) e a luz de quem transcendeu. Tudo sai só dos canais `pn*` da
// pose: o mesmo instante dá sempre o mesmo quadro.
import { AVESSO, TRANSCENDEU_MS } from '../../core/pensar.js';
import { cenaFarejando, cenaMergulho, respingo, tripas } from './avesso-desenho.js';

const TAU = Math.PI * 2;
const CONTORNO = '#1b2647';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const CX = 90;

/** A cena de pensar está ligada nesta pose? */
export function temPensar(pose) {
  return ['pnPontos', 'pnFareja', 'pnMergulho', 'pnAvesso', 'pnRespingo', 'pnEstouro', 'pnLuz'].some((c) => (pose[c] || 0) > 0.001);
}

/** Desenha a camada de trás (`atras`) ou da frente, no mesmo espaço do RigRenderer. */
export function desenharPensar(rig, ctx, pose, { origin, scale = 1, facing = 1, alpha = 1 }, atras) {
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
  const s = (t * TRANSCENDEU_MS) / 1000;
  if (atras) {
    if (pose.pnLuz > 0.01) { luz(ctx, pose, t); orbita(ctx, pose, t, true); }
  } else {
    // O perfil entra e sai junto com o JoJo de frente (`areiando`), nunca os dois ao mesmo tempo.
    if ((pose.areiando || 0) >= 0.5) {
      // Pele por parte: o visual vestido pode pintar cabeça, braços e pernas (cai na cor do corpo).
      const C = (k) => { const c = rig.color(k); return c === k && k.startsWith('nv') ? rig.color('body') : c; };
      if (pose.pnMergulho >= 0.5) cenaMergulho(ctx, C, s);
      else if (pose.pnFareja >= 0.5) cenaFarejando(ctx, C, t);
    }
    if (pose.pnAvesso >= 0.5) {
      ctx.save();
      const e = pose.scale ?? 1;
      ctx.translate(CX, 167); ctx.scale(e, e); ctx.translate(-CX, -167);
      tripas(ctx, pose, s - AVESSO.inicio);
      ctx.restore();
    }
    if (pose.pnRespingo > 0.001) respingo(ctx, pose.pnRespingo);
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

/** Clarão da volta: anel que abre e raios curtos. */
function estouro(ctx, u) {
  ctx.save();
  ctx.translate(CX, 118 - 22 * u);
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
  const abre = clamp((s - 4.2) / 0.3, 0, 1) * clamp((6.5 - s) / 0.25, 0, 1);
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
