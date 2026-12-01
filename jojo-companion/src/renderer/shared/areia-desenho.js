// Desenho da areia na praia (src/core/areia.js): o JoJo de costas agachado (modelo próprio,
// derivado da vista de costas do rig: costas em V, dorsais, nádegas, a cabeça espiando por cima
// do ombro e a barbatana na cabeça), a montanha de areia, o jato e os grãos. Carregado só quando
// a animação toca (import dinâmico em virais-desenho.js); `liberarAreia()` solta a simulação e
// os caminhos quando ela acaba. Nada de som.
import { poseAreia, SimAreia, monte, superficie, saida, CHAO, CENTRO, AREIA_MS, sorteador } from '../../core/areia.js';

const DEG = Math.PI / 180;
const TONS = ['#e3c78f', '#d2b073', '#f0dcaa', '#c49a5c'];
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

let sim = null;
let pintas = null;

/** Solta a simulação e as pintas da montanha (a animação acabou ou foi interrompida). */
export function liberarAreia() {
  if (sim) sim.liberar();
  sim = null;
  pintas = null;
}

/** Há algo guardado? (usado pelos testes de vazamento). */
export function areiaEmUso() {
  return !!sim;
}

function mix(a, b, k) {
  if (k <= 0) return a;
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, clamp(k, 0, 1)));
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
}

/** Contorno grosso por baixo e o preenchimento por cima, como o rig (recorte de papel). */
function grupo(ctx, contorno, pecas) {
  ctx.strokeStyle = contorno;
  ctx.lineWidth = 6;
  for (const [p] of pecas) ctx.stroke(p);
  for (const [p, cor, a = 1] of pecas) {
    ctx.fillStyle = cor;
    if (a !== 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fill(p); ctx.restore(); } else ctx.fill(p);
  }
}

/** Membro em forma de salsicha (coxa, canela, braço) entre dois pontos, com larguras nas pontas. */
function membro(x0, y0, x1, y1, w0, w1, bojo = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const wm = (w0 + w1) / 2 + bojo;
  const p = new Path2D();
  p.moveTo(x0 + nx * w0, y0 + ny * w0);
  p.quadraticCurveTo(mx + nx * wm * 1.15, my + ny * wm * 1.15, x1 + nx * w1, y1 + ny * w1);
  p.arc(x1, y1, w1, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, true);
  p.quadraticCurveTo(mx - nx * wm * 1.15, my - ny * wm * 1.15, x0 - nx * w0, y0 - ny * w0);
  p.arc(x0, y0, w0, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, true);
  p.closePath();
  return p;
}

function elipse(cx, cy, rx, ry, rot = 0) {
  const p = new Path2D();
  p.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  return p;
}

// ------------------------------------------------------------------ o JoJo de costas

function desenharJojo(ctx, rig, q, s) {
  const C = (k) => rig.color(k);
  const contorno = C('outline');
  const verm = q.vermelho * 0.62;
  const pele = mix(C('body'), '#d9454a', verm);
  const peleNadega = mix(C('body'), '#e0464e', Math.min(1, verm * 1.2));
  const musc = mix(C('muscle'), '#8c2630', verm);
  const ag = clamp(q.agach, -0.2, 1.2);
  const D = 22 * ag;               // o quanto o tronco desce no agachamento
  const lift = q.lift;
  const tx = q.tremeX, ty = q.tremeY;
  const baseY = -lift;             // a montanha levanta tudo

  // ---- pernas (agachado, joelhos para fora): quadril → joelho → tornozelo → pé
  const pernas = [];
  const detalhePernas = [];
  for (const lado of [-1, 1]) {
    const hx = CENTRO + lado * lerp(22, 28, ag), hy = 132 + D + baseY;
    const kx = CENTRO + lado * lerp(22, 66, ag), ky = lerp(148, 144, ag) + baseY;
    const ax = CENTRO + lado * lerp(22, 54, ag), ay = 161 + baseY;
    pernas.push([membro(hx + tx * 0.4, hy, kx + tx * 0.2, ky, 17, 12, 4), pele]);
    pernas.push([membro(kx + tx * 0.2, ky, ax, ay, 12, 10, 3), pele]);
    // pé com garras
    const pe = new Path2D();
    const px = ax + lado * 2;
    pe.moveTo(px - 15, CHAO + baseY);
    pe.quadraticCurveTo(px - 16, ay - 6, px, ay - 7);
    pe.quadraticCurveTo(px + 16, ay - 6, px + 15, CHAO + baseY);
    pe.closePath();
    pernas.push([pe, pele]);
    const garra = new Path2D();
    for (const g of [-9, -3, 4]) { garra.moveTo(px + g * lado, CHAO - 4 + baseY); garra.lineTo(px + g * lado + 3 * lado, CHAO + baseY); garra.lineTo(px + g * lado - 3 * lado, CHAO + baseY); garra.closePath(); }
    detalhePernas.push([garra, C('cream')]);
    // panturrilha
    const pant = new Path2D();
    pant.moveTo(kx - lado * 5, ky + 4);
    pant.quadraticCurveTo(kx + lado * 3, ky + 9, ax - lado * 4, ay - 2);
    pant.quadraticCurveTo(kx + lado * 0, ky + 8, kx - lado * 5, ky + 4);
    detalhePernas.push([pant, musc]);
  }
  grupo(ctx, contorno, pernas);
  for (const [p, c] of detalhePernas) { ctx.fillStyle = c; ctx.fill(p); }

  // ---- bermuda: dos quadris até os joelhos, esticada entre as pernas
  {
    const b = clamp(q.bermuda, 0, 1);
    const yTop = lerp(124 + D, 140 + D * 0.4, b) + baseY;
    const yBot = lerp(142 + D, 152, b) + baseY;
    const half = lerp(44, 60 * (0.6 + 0.4 * ag), b);
    const sag = lerp(0, 9, b);
    const p = new Path2D();
    p.moveTo(CENTRO - half - 2, yTop);
    p.quadraticCurveTo(CENTRO, yTop + sag, CENTRO + half + 2, yTop);
    p.lineTo(CENTRO + half, yBot);
    p.quadraticCurveTo(CENTRO, yBot + sag * 1.4, CENTRO - half, yBot);
    p.closePath();
    const listras = new Path2D();
    for (const lado of [-1, 1]) {
      const x = CENTRO + lado * (half - 7);
      listras.moveTo(x - 3, yTop + 1); listras.lineTo(x + 3, yTop + 1); listras.lineTo(x + 2 + lado, yBot - 1); listras.lineTo(x - 4 + lado, yBot - 1); listras.closePath();
    }
    grupo(ctx, contorno, [[p, C('shorts')]]);
    ctx.fillStyle = C('stripe');
    ctx.fill(listras);
  }

  // ---- tronco, nádegas e braços (sobem/descem juntos)
  ctx.save();
  ctx.translate(tx, D + baseY + ty);
  // Respiração: peito estufa (cresce para cima a partir da cintura); ombros sobem/descem.
  const peito = q.peito + q.ofego * 0.5;
  const ombro = q.ombros;
  ctx.save();
  ctx.translate(CENTRO, 96);
  ctx.rotate(q.inclina * DEG * 0.35);
  ctx.scale(1 + peito * 0.025, 1 + peito * 0.05 - ag * 0.06);
  ctx.translate(-CENTRO, -96);
  ctx.translate(0, ombro * 0.6);
  const tronco = new Path2D('M26,66 C28,54 50,46 90,46 C130,46 152,54 154,66 C156,82 140,92 120,96 L60,96 C40,92 24,82 26,66 Z');
  const cintura = new Path2D('M46,84 C52,96 60,104 66,110 L114,110 C120,104 128,96 134,84 Z');
  const trapezio = new Path2D('M54,52 C64,38 116,38 126,52 L132,58 L48,58 Z');
  const ab = q.abre;
  const tremN = q.treme * 0.35 * Math.sin(s * 2 * Math.PI * 19);
  const nadegaE = elipse(70 - ab * 0.5 + tremN, 110 + ag * 3, 22 + ag * 1.5, 22 + ag * 1.2, -0.08);
  const nadegaD = elipse(110 + ab * 0.5 - tremN, 110 + ag * 3, 22 + ag * 1.5, 22 + ag * 1.2, 0.08);
  grupo(ctx, contorno, [[cintura, pele], [tronco, pele], [trapezio, pele], [nadegaE, peleNadega], [nadegaD, peleNadega]]);
  // Rego / buraco: escuro quando abre, com a areia aparecendo quando sai.
  {
    const y0 = 98 + ag * 3, y1 = 128 + ag * 3;
    const rego = new Path2D();
    rego.moveTo(CENTRO - 1, y0);
    rego.quadraticCurveTo(CENTRO - 2 - ab * 0.2, (y0 + y1) / 2, CENTRO - 1, y1);
    rego.lineTo(CENTRO + 1, y1);
    rego.quadraticCurveTo(CENTRO + 2 + ab * 0.2, (y0 + y1) / 2, CENTRO + 1, y0);
    rego.closePath();
    ctx.fillStyle = contorno;
    ctx.fill(rego);
    if (ab > 0.5) {
      const r = clamp(ab, 0, 8);
      ctx.fillStyle = C('gagDark');
      ctx.fill(elipse(CENTRO, 119 + ag * 3, r * 0.55, r * 0.75));
      if (q.vazao > 0) {
        ctx.fillStyle = TONS[0];
        ctx.fill(elipse(CENTRO, 120 + ag * 3, r * 0.42, r * 0.55));
      }
    }
  }
  // Costas de fisiculturista: coluna, dorsais em V, escápulas, deltoide posterior, lombar, glúteo.
  {
    const p = new Path2D('M89,50 L91,50 L91,92 L89,92 Z M38,72 Q56,90 70,94 Q54,84 38,72 Z M142,72 Q124,90 110,94 Q126,84 142,72 Z M58,60 Q68,72 80,66 Q68,68 58,60 Z M122,60 Q112,72 100,66 Q112,68 122,60 Z M30,58 Q40,56 46,64 Q38,60 30,62 Z M150,58 Q140,56 134,64 Q142,60 150,62 Z M80,78 Q84,86 86,92 Q82,86 78,80 Z M100,78 Q96,86 94,92 Q98,86 102,80 Z');
    ctx.fillStyle = musc;
    ctx.fill(p);
    const g = new Path2D();
    g.moveTo(54 - ab * 0.5, 118 + ag * 3); g.quadraticCurveTo(66 - ab * 0.5, 128 + ag * 3, 80 - ab * 0.5, 126 + ag * 3); g.quadraticCurveTo(66 - ab * 0.5, 124 + ag * 3, 54 - ab * 0.5, 118 + ag * 3);
    g.moveTo(126 + ab * 0.5, 118 + ag * 3); g.quadraticCurveTo(114 + ab * 0.5, 128 + ag * 3, 100 + ab * 0.5, 126 + ag * 3); g.quadraticCurveTo(114 + ab * 0.5, 124 + ag * 3, 126 + ab * 0.5, 118 + ag * 3);
    ctx.fill(g);
    // brilho das nádegas (pele esticada do esforço)
    ctx.save();
    ctx.globalAlpha *= 0.22 + 0.15 * q.vermelho;
    ctx.fillStyle = C('sclera');
    ctx.fill(elipse(62 - ab * 0.5, 102 + ag * 3, 6, 3.5, -0.5));
    ctx.fill(elipse(118 + ab * 0.5, 102 + ag * 3, 6, 3.5, 0.5));
    ctx.restore();
  }
  ctx.restore();

  // ---- braços: ombro → cotovelo → mão (na cintura puxando a bermuda, depois nos joelhos)
  {
    const m = clamp(q.maos, 0, 1);
    const bracos = [];
    const det = [];
    for (const lado of [-1, 1]) {
      const sx = CENTRO + lado * 66, sy = 64 + ombro * 0.6;
      // Mão: no quadril (bermuda) → no joelho, em coordenadas do corpo (desfaz a descida do tronco).
      const kx = CENTRO + lado * lerp(22, 66, ag), ky = lerp(148, 144, ag) - D - ty;
      // Segurando o cós: acompanha a bermuda descendo/subindo.
      const b = clamp(q.bermuda, 0, 1);
      const bx = CENTRO + lado * (lerp(44, 60 * (0.6 + 0.4 * ag), b) - 2);
      const by = lerp(126 + D, 141 + D * 0.4, b) - D - ty;
      const hx = lerp(bx, kx + lado * 2, m), hy = lerp(by, ky - 10, m);
      const ex = CENTRO + lado * lerp(74, 78, m), ey = lerp(92, 98, m);
      bracos.push([membro(sx, sy, ex, ey, 15, 11, 5), pele]);
      bracos.push([membro(ex, ey, hx, hy, 11, 9, 2), pele]);
      bracos.push([elipse(hx, hy + 2, 10, 9), pele]);
      const garra = new Path2D();
      for (const g of [-4, 3]) { garra.moveTo(hx - lado * 6, hy + 6 + g); garra.lineTo(hx - lado * 12, hy + 8 + g); garra.lineTo(hx - lado * 7, hy + 10 + g); garra.closePath(); }
      det.push([garra, C('cream')]);
      const tri = new Path2D();
      tri.moveTo(sx + lado * 4, sy + 10); tri.quadraticCurveTo(sx + lado * 8, sy + 22, sx + lado * 3, sy + 32); tri.quadraticCurveTo(sx + lado * 2, sy + 22, sx - lado * 1, sy + 14); tri.closePath();
      det.push([tri, musc]);
    }
    grupo(ctx, contorno, bracos);
    for (const [p, c] of det) { ctx.fillStyle = c; ctx.fill(p); }
  }

  // ---- cabeça (espiando pelo ombro, de nuca ou virada para a câmera)
  desenharCabeca(ctx, rig, q, s, pele, ombro);
  ctx.restore();
}

function desenharCabeca(ctx, rig, q, s, pele, ombro) {
  const C = (k) => rig.color(k);
  const contorno = C('outline');
  const a = clamp(Math.abs(q.cab), 0, 1);
  const lado = q.cab > 0 ? 1 : -1;
  const ang = a * Math.PI / 2;
  // Centro da cabeça: atrás dos ombros (de nuca) até por cima do ombro.
  let hx = 90 - 57 * Math.sin(ang);
  const hy = 24 + 14 * Math.sin(ang) + ombro * 0.4 - q.inclina * 0.6;
  ctx.save();
  if (lado > 0) { ctx.translate(180, 0); ctx.scale(-1, 1); }
  // Joga a cabeça para trás no grito; ofega no alívio.
  ctx.translate(hx, hy);
  ctx.rotate((q.inclina * 1.6 + q.ofego * 2) * DEG);
  const cr = new Path2D();
  cr.ellipse(0, 0, 25, 24, 0, 0, Math.PI * 2);
  // Barbatana da cabeça: aponta para trás e para cima; de nuca fica no alto do crânio.
  const fin = new Path2D();
  const fx = lerp(0, 8, a), fr = lerp(0, 24, a) * DEG;
  {
    const c = Math.cos(fr), sn = Math.sin(fr);
    const P = (x, y) => [fx + x * c - y * sn, -18 + x * sn + y * c];
    const pts = [[-12, 6], [-6, -10], [4, -18], [16, -22], [12, -12], [12, -2], [14, 6]];
    pts.forEach(([x, y], i) => { const [X, Y] = P(x, y); if (i) fin.lineTo(X, Y); else fin.moveTo(X, Y); });
    fin.closePath();
  }
  grupo(ctx, contorno, [[fin, pele], [cr, pele]]);

  // Rosto recortado dentro do crânio: de nuca ele some do lado de lá.
  ctx.save();
  ctx.clip(cr);
  const cam = clamp(q.cam, 0, 1.1);
  const fora = 42 * (1 - a);
  const ex1 = lerp(-3, -10, cam) + fora, ey = lerp(-2, -4, cam);
  const ex2 = lerp(36, 11, cam) + fora;
  // Focinho mais claro embaixo quando vira de frente.
  if (cam > 0.05) {
    ctx.save();
    ctx.globalAlpha *= 0.9 * Math.min(1, cam);
    ctx.fillStyle = C('cream');
    ctx.fill(elipse(lerp(-12, 0, cam) + fora, 15, lerp(10, 20, cam), 9));
    ctx.restore();
  }
  // Guelras (somem quando ele olha de frente).
  ctx.save();
  ctx.strokeStyle = contorno;
  ctx.globalAlpha *= 0.55 * (1 - Math.min(1, cam));
  ctx.lineWidth = 2;
  for (const g of [0, 5]) { ctx.beginPath(); ctx.moveTo(16 + g + fora, -6); ctx.quadraticCurveTo(13 + g + fora, 2, 16 + g + fora, 9); ctx.stroke(); }
  ctx.restore();
  // Vermelhidão da força concentrada no rosto.
  if (q.vermelho > 0.02) {
    ctx.save();
    ctx.globalAlpha *= q.vermelho * 0.35;
    ctx.fillStyle = '#e0404a';
    ctx.fill(elipse(fora - 4, 4, 26, 22));
    ctx.restore();
  }
  if (q.rubor > 0.02) {
    ctx.save();
    ctx.globalAlpha *= q.rubor * 0.7;
    ctx.fillStyle = C('blush');
    ctx.fill(elipse(ex1 - 2, 9, 6, 3.4));
    if (cam > 0.3) ctx.fill(elipse(ex2 + 3, 9, 5, 3));
    ctx.restore();
  }
  olho(ctx, C, ex1, ey, 1, q, s);
  olho(ctx, C, ex2, ey, lerp(0.72, 0.95, Math.min(1, cam)), q, s);
  boca(ctx, C, lerp(-11, 0, Math.min(1, cam)) + fora, lerp(16, 15, cam), lerp(1, 1.15, Math.min(1, cam)), q, s);
  // Veia saltando na testa (pulsa).
  if (q.veia > 0.02) {
    ctx.save();
    const k = q.veia * (0.85 + 0.3 * q.pulso);
    ctx.translate(fora + 6, -12);
    ctx.scale(k, k);
    ctx.strokeStyle = '#7a1f3d';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-5, -6); ctx.lineTo(-1, -2); ctx.lineTo(-4, 1); ctx.lineTo(1, 5);
    ctx.moveTo(-1, -2); ctx.lineTo(4, -5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore(); // clip

  // Suor: gotas na cabeça e gotas voando.
  if (q.suor > 0.02) {
    ctx.save();
    ctx.globalAlpha *= Math.min(1, q.suor);
    ctx.fillStyle = '#bfe3f0';
    ctx.strokeStyle = contorno;
    ctx.lineWidth = 1.2;
    const gota = (x, y, r) => {
      const p = new Path2D();
      p.moveTo(x, y - r * 1.8);
      p.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r);
      p.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.8);
      ctx.fill(p); ctx.stroke(p);
    };
    gota(18, -14, 2.4);
    gota(-20, -10, 2);
    // Gotas voando para fora em arco (uma a cada ~0,33 s), mais durante o esforço.
    for (let k = 0; k < 4; k++) {
      const ciclo = 0.66;
      const u = ((s * (1 + q.treme * 0.25)) / ciclo + k / 4) % 1;
      const dir = k % 2 ? 1 : -1;
      gota(dir * (14 + 30 * u), -18 - 26 * u + 50 * u * u, 2.2 * (1 - u * 0.4));
    }
    ctx.restore();
  }
  ctx.restore();
}

function olho(ctx, C, x, y, k, q, s) {
  const contorno = C('outline');
  const es = q.arregala;
  const rx = 11 * k * es, ry = 10 * k * es;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Sobrancelha: franze (-1) ou sobe (1).
  {
    const sb = q.sobr;
    const yb = y - ry - 4 - Math.max(0, sb) * 5;
    ctx.fillStyle = contorno;
    const p = new Path2D();
    const inn = -sb * 4.5; // ponta de dentro (lado do focinho, esquerda): desce quando franze
    p.moveTo(x - 13 * k, yb + inn - 1.6);
    p.lineTo(x + 11 * k, yb - inn * 0.4 - 2);
    p.lineTo(x + 11 * k, yb - inn * 0.4 + 1.6);
    p.lineTo(x - 13 * k, yb + inn + 2);
    p.closePath();
    ctx.fill(p);
  }
  if (q.aperto > 0.5) {
    // Olho espremido de força: ">" e rugas.
    ctx.strokeStyle = contorno;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 9 * k, y - 6 * k);
    ctx.lineTo(x + 6 * k, y);
    ctx.lineTo(x - 9 * k, y + 6 * k);
    ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 9 * k, y - 7 * k); ctx.lineTo(x + 13 * k, y - 9 * k);
    ctx.moveTo(x + 10 * k, y); ctx.lineTo(x + 15 * k, y);
    ctx.moveTo(x + 9 * k, y + 7 * k); ctx.lineTo(x + 13 * k, y + 9 * k);
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (q.feliz > 0.5) {
    ctx.strokeStyle = contorno;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 8 * k, y + 3);
    ctx.quadraticCurveTo(x, y - 8 * k, x + 8 * k, y + 3);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const open = clamp(q.olho, 0, 1.2);
  if (open < 0.12) {
    ctx.strokeStyle = contorno;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x - 8 * k, y + 1);
    ctx.quadraticCurveTo(x, y + 5 * k, x + 8 * k, y + 1);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const e = elipse(x, y, rx, ry);
  ctx.fillStyle = C('sclera');
  ctx.strokeStyle = contorno;
  ctx.lineWidth = 2.5;
  ctx.fill(e);
  ctx.save();
  ctx.clip(e);
  const pr = (es > 1.15 ? 3.1 : 4.6) * k;
  ctx.fillStyle = C('eye');
  ctx.beginPath();
  ctx.arc(x - 3 * k + q.pupX * rx * 0.5, y + q.pupY * ry * 0.45, pr, 0, Math.PI * 2);
  ctx.fill();
  // Pálpebra: desce de cima (cara de desconfiado / de nada aconteceu).
  const lid = clamp(Math.max(q.palp, 1 - open), 0, 1);
  if (lid > 0.02) {
    ctx.fillStyle = C('body');
    const yl = y - ry + 2 * ry * lid;
    ctx.fillRect(x - rx - 2, y - ry - 2, 2 * rx + 4, yl - (y - ry) + 2);
    ctx.beginPath();
    ctx.moveTo(x - rx - 2, yl);
    ctx.lineTo(x + rx + 2, yl);
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
  ctx.stroke(e);
  // Veinhas no olho arregalado.
  if (es > 1.15) {
    ctx.strokeStyle = '#d64b5a';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x + rx * 0.9, y); ctx.lineTo(x + rx * 0.5, y + 1.5);
    ctx.moveTo(x + rx * 0.7, y - ry * 0.6); ctx.lineTo(x + rx * 0.4, y - ry * 0.3);
    ctx.moveTo(x - rx * 0.85, y + ry * 0.4); ctx.lineTo(x - rx * 0.5, y + ry * 0.25);
    ctx.stroke();
  }
  ctx.restore();
}

function dentes(ctx, x0, x1, y, alt, n, cima) {
  const passo = (x1 - x0) / n;
  const p = new Path2D();
  for (let i = 0; i < n; i++) {
    const a = x0 + i * passo;
    p.moveTo(a, y);
    p.lineTo(a + passo, y);
    p.lineTo(a + passo / 2, y + (cima ? alt : -alt));
    p.closePath();
  }
  return p;
}

function boca(ctx, C, x, y, k, q, s) {
  const contorno = C('outline');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = contorno;
  if (q.boca > 0.25) {
    // Grito de força: bocão aberto com as duas fileiras de dentes e a língua.
    const h = 4 + 9 * q.boca, w = 13 + 2 * q.boca;
    const m = elipse(0, 2, w, h);
    ctx.fillStyle = C('mouth');
    ctx.lineWidth = 2.5;
    ctx.fill(m);
    ctx.save();
    ctx.clip(m);
    ctx.fillStyle = C('tongue');
    ctx.fill(elipse(2, 2 + h * 0.8, w * 0.6, h * 0.45));
    ctx.fillStyle = C('teeth');
    ctx.fill(dentes(ctx, -w, w, 2 - h, 5, 6, true));
    ctx.fill(dentes(ctx, -w, w, 2 + h, 4, 6, false));
    ctx.restore();
    ctx.stroke(m);
  } else if (q.cerra > 0.5) {
    // Dentes trincados: fileiras encaixadas.
    const w = 14;
    const r = new Path2D();
    r.rect(-w, -5, 2 * w, 10);
    ctx.fillStyle = C('mouth');
    ctx.lineWidth = 2.5;
    ctx.fill(r);
    ctx.fillStyle = C('teeth');
    ctx.fill(dentes(ctx, -w, w, -5, 6, 7, true));
    ctx.save(); ctx.translate(14 / 7, 0); ctx.fill(dentes(ctx, -w - 2, w - 2, 5, 6, 7, false)); ctx.restore();
    ctx.stroke(r);
  } else if (q.ah > 0.3) {
    // Alívio: boquinha aberta, relaxada, a língua aparecendo.
    const m = elipse(0, 2, 7 * q.ah, 5 * q.ah);
    ctx.fillStyle = C('mouth');
    ctx.lineWidth = 2.2;
    ctx.fill(m);
    ctx.save(); ctx.clip(m); ctx.fillStyle = C('tongue'); ctx.fill(elipse(1, 5, 5, 3)); ctx.restore();
    ctx.stroke(m);
  } else if (q.reto > 0.5) {
    // Cara de nada aconteceu: boca reta, três pontas de dente para fora.
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-12, 1); ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.fillStyle = C('teeth');
    const d = dentes(ctx, -9, 9, 1, 4, 3, true);
    ctx.fill(d);
    ctx.lineWidth = 1.2;
    ctx.stroke(d);
  } else {
    // Sorriso de tubarão (como na vista de costas do rig).
    const p = new Path2D('M-13,-2 L11,0 L7,6 L3,1 L-1,6 L-5,1 L-9,5 Z');
    ctx.fillStyle = C('teeth');
    ctx.lineWidth = 2;
    ctx.stroke(p);
    ctx.fill(p);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ areia

function desenharMonte(ctx, m, q, s) {
  if (m.h < 0.4) return;
  const n = 48;
  const p = new Path2D();
  p.moveTo(CENTRO - m.w - 2, CHAO + 1);
  for (let i = 0; i <= n; i++) {
    const x = CENTRO - m.w + (2 * m.w * i) / n;
    p.lineTo(x, superficie(x, m));
  }
  p.lineTo(CENTRO + m.w + 2, CHAO + 1);
  p.closePath();
  const topo = CHAO - m.h;
  const g = ctx.createLinearGradient(0, topo, 0, CHAO);
  g.addColorStop(0, '#f1dfae');
  g.addColorStop(0.55, '#e3c78f');
  g.addColorStop(1, '#c9a66a');
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#17171f';
  ctx.lineWidth = 6;
  ctx.stroke(p);
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.clip(p);
  // Sombra do lado direito (luz vindo da esquerda).
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#7a5a2c';
  ctx.beginPath();
  ctx.moveTo(CENTRO + 4, topo);
  ctx.quadraticCurveTo(CENTRO + m.w * 0.35, CHAO - m.h * 0.4, CENTRO + m.w + 2, CHAO + 2);
  ctx.lineTo(CENTRO + m.w + 2, topo);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  // Pintas fixas na areia (presas à forma da montanha: não tremem).
  if (!pintas) {
    const r = sorteador(77);
    pintas = Array.from({ length: 220 }, () => [r() * 2 - 1, r(), Math.floor(r() * 4), 0.6 + r() * 1.1]);
  }
  for (let t = 0; t < 4; t++) {
    ctx.fillStyle = TONS[t === 0 ? 3 : t];
    for (const [u, v, tom, tam] of pintas) {
      if (tom !== t) continue;
      const x = CENTRO + u * m.w * 0.96;
      const sup = superficie(x, m);
      const y = CHAO - v * (CHAO - sup) * 0.96;
      ctx.fillRect(x - tam / 2, y - tam / 2, tam, tam);
    }
  }
  // Areia escorrendo pelas encostas enquanto ainda sai.
  const forca = clamp(q.vazao / 820, 0, 1);
  if (forca > 0.02) {
    ctx.strokeStyle = '#f7ebc8';
    ctx.lineCap = 'round';
    for (let j = 0; j < 10; j++) {
      const lado = j % 2 ? 1 : -1;
      const u = ((s * 1.7 + j * 0.137) % 1);
      const desl = 0.08 + 0.05 * (j % 3);
      const x0 = CENTRO + lado * m.w * (0.06 + u * 0.8);
      const x1 = CENTRO + lado * m.w * (0.06 + u * 0.8 + desl);
      ctx.globalAlpha = forca * (1 - u) * 0.9;
      ctx.lineWidth = 1.6 + (j % 3) * 0.5;
      ctx.beginPath();
      ctx.moveTo(x0, superficie(x0, m) + 2 + (j % 3));
      ctx.lineTo(x1, superficie(x1, m) + 2 + (j % 3));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function desenharJato(ctx, q, s, m) {
  const forca = clamp(q.vazao / 820, 0, 1);
  // Pouca areia (o "pff", o fiozinho, o fim) é só grão; o jorro aparece quando a vazão engrossa.
  if (forca < 0.25) return;
  const o = saida(s, q);
  const yFim = Math.max(o.y + 3, superficie(o.x, m) + 2);
  // Leque: estreito na saída, abrindo até onde bate.
  const w0 = 3 + 3 * forca, w1 = 8 + 22 * forca;
  const ond = (y) => Math.sin(y * 0.35 - s * 40) * 1.2 * forca;
  const p = new Path2D();
  const passos = 6;
  for (let i = 0; i <= passos; i++) {
    const y = lerp(o.y, yFim, i / passos);
    const w = lerp(w0, w1, i / passos);
    if (i) p.lineTo(o.x - w + ond(y), y); else p.moveTo(o.x - w + ond(y), y);
  }
  for (let i = passos; i >= 0; i--) {
    const y = lerp(o.y, yFim, i / passos);
    const w = lerp(w0, w1, i / passos);
    p.lineTo(o.x + w + ond(y), y);
  }
  p.closePath();
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.globalAlpha *= clamp((forca - 0.25) / 0.2, 0, 1);
  ctx.strokeStyle = '#17171f';
  ctx.lineWidth = 3;
  ctx.stroke(p);
  ctx.fillStyle = TONS[0];
  ctx.fill(p);
  ctx.clip(p);
  // Riscos descendo dentro do jato.
  ctx.strokeStyle = '#f7ebc8';
  ctx.lineWidth = 1.4;
  for (let j = 0; j < 4; j++) {
    const dx = (j - 1.5) * w1 * 0.4;
    const off = ((s * 260 + j * 7) % 14);
    ctx.setLineDash([5, 9]);
    ctx.lineDashOffset = -off;
    ctx.beginPath();
    ctx.moveTo(o.x + dx * 0.4, o.y);
    ctx.lineTo(o.x + dx, yFim);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function desenharGraos(ctx, s) {
  sim.avancar(s);
  const baldes = [[], [], [], []];
  sim.cadaGrao((x, y, tam, tom, alfa) => { baldes[tom].push(x, y, tam, alfa); });
  ctx.save();
  for (let t = 0; t < 4; t++) {
    const b = baldes[t];
    if (!b.length) continue;
    ctx.fillStyle = TONS[t];
    // Opacos juntos num caminho só; os que estão sumindo um por um.
    ctx.beginPath();
    for (let i = 0; i < b.length; i += 4) if (b[i + 3] >= 1) { const h = b[i + 2] / 2; ctx.rect(b[i] - h, b[i + 1] - h, b[i + 2], b[i + 2]); }
    ctx.fill();
    for (let i = 0; i < b.length; i += 4) if (b[i + 3] < 1) { ctx.globalAlpha = b[i + 3]; const h = b[i + 2] / 2; ctx.fillRect(b[i] - h, b[i + 1] - h, b[i + 2], b[i + 2]); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/**
 * Desenha a cena da areia no quadro atual. Mesmo espaço do RigRenderer: `origin` é o canto da
 * caixa do JoJo, `scale` a escala e `facing` o lado (espelha tudo).
 */
export function desenharAreia(rig, ctx, pose, { origin, scale = 1, facing = 1, alpha = 1 }) {
  const s = clamp(pose.areiaT ?? 0, 0, 1) * (AREIA_MS / 1000);
  const q = poseAreia(s);
  sim ||= new SimAreia();
  const m = monte(s);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha * (pose.alpha ?? 1)));
  ctx.translate(origin.x, origin.y);
  ctx.scale(scale, scale);
  const f = Math.abs(facing) < 0.06 ? Math.sign(facing || 1) * 0.06 : facing;
  ctx.translate(90, 0);
  ctx.scale(f, 1);
  ctx.translate(-90, 0);
  ctx.translate(pose.rootX || 0, pose.rootY || 0);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // O JoJo vira com o mesmo achatamento do rig (de frente → de costas).
  if ((pose.areiando ?? 0) >= 0.5) {
    ctx.save();
    ctx.translate(90, CHAO);
    ctx.scale(pose.squashX ?? 1, pose.squashY ?? 1);
    ctx.translate(-90, -CHAO);
    desenharJojo(ctx, rig, q, s);
    ctx.restore();
  }
  desenharMonte(ctx, m, q, s);
  desenharJato(ctx, q, s, m);
  desenharGraos(ctx, s);
  ctx.restore();
}
