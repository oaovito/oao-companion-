// Pensando na internet (pedido do João, 23/12/2026): humor escatológico, nada sexual. O JoJo de perfil
// fareja a carreira de pó que passa por baixo dele e sobe até o próprio cu, enfia a cabeça lá dentro, é
// engolido por si mesmo e sai do avesso (carne, costelas e tripas para fora). Modelo próprio de perfil,
// de bermuda (rasgada atrás), com as cores do rig. Tudo sai do instante `s`: nada fica guardado.

const TAU = Math.PI * 2;
const CHAO = 167;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const suave = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); };
const entre = (s, a, b) => suave((s - a) / (b - a));

/** Onde fica o buraco (na caixa do JoJo). */
export const BURACO = { x: 121, y: 105 };
const QUADRIL = { x: 98, y: 104 };
// Coluna, do quadril à cabeça, em três poses: cheirando o chão na frente, entre as pernas e na porta.
const FRENTE = [[98, 104], [84, 74], [58, 60], [32, 76], [20, 104], [28, 128]];
const MEIO = [[98, 104], [76, 70], [42, 66], [18, 98], [34, 134], [82, 138]];
const PORTA = [[98, 104], [72, 66], [30, 72], [14, 122], [74, 154], [153, 128]];
const RAIOS = [23, 25, 26, 21, 15, 12];

const mistura = (A, B, k) => A.map(([x, y], i) => [lerp(x, B[i][0], k), lerp(y, B[i][1], k)]);
/** Pose da coluna: 0 chão da frente, 1 entre as pernas, 2 na porta. */
const coluna = (p) => (p < 1 ? mistura(FRENTE, MEIO, suave(p)) : mistura(MEIO, PORTA, suave(p - 1)));

/** Curva que passa por todos os pontos (Catmull-Rom), com o raio em cada amostra. */
function amostras(pts, n = 40) {
  const out = [];
  const at = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * (pts.length - 1);
    const k = Math.min(pts.length - 2, Math.floor(u)), f = u - k;
    const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)];
    const cr = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3);
    out.push([cr(0), cr(1), lerp(RAIOS[k], RAIOS[k + 1], f)]);
  }
  return out;
}

const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); };
const elip = (ctx, x, y, a, b, g = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, a), Math.max(0.1, b), g, 0, TAU); };

/** Tubo de bolas: contorno de todas por baixo, preenchimento por cima. */
function tubo(ctx, pts, cor, contorno) {
  if (contorno) { ctx.fillStyle = contorno; for (const [x, y, r] of pts) { circ(ctx, x, y, r + 3); ctx.fill(); } }
  ctx.fillStyle = cor;
  for (const [x, y, r] of pts) { circ(ctx, x, y, r); ctx.fill(); }
}
const reta = (x0, y0, r0, x1, y1, r1, n = 10) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), lerp(y0, y1, i / n), lerp(r0, r1, i / n)]);

/** Carreira no chão, por baixo dele, subindo por trás da perna até o buraco. `comido` 0..1 já cheirado. */
function carreira(ctx, comido, contorno) {
  const pts = amostras([[8, 165], [40, 166], [82, 166], [126, 165], [150, 146], [142, 118], [125, 107]], 60)
    .map(([x, y], i) => [x, y, 2.3 + 0.7 * Math.sin(i * 2.7)]).slice(Math.floor(comido * 60));
  if (pts.length > 1) tubo(ctx, pts, '#f7fafc', contorno);
}

function perna(ctx, C, x, puxa, cor) {
  // `puxa`: o pé é sugado para cima, em direção ao buraco.
  const pe = [lerp(x, BURACO.x, puxa), lerp(159, BURACO.y + 4, puxa)];
  const k = 1 - 0.55 * puxa;
  const jo = [lerp((QUADRIL.x + x) / 2 - 4, BURACO.x + 20 * Math.sin(puxa * Math.PI), puxa), lerp(133, 118, puxa)];
  tubo(ctx, [...reta(QUADRIL.x + (x - QUADRIL.x) * 0.5, 116, 16 * k, jo[0], jo[1], 13 * k), ...reta(jo[0], jo[1], 13 * k, pe[0], pe[1], 9 * k)], cor, C('outline'));
  // Pé com garras apontando para a frente (esquerda).
  ctx.save();
  ctx.translate(pe[0] - 4, pe[1] + 2);
  ctx.rotate(puxa * 2.2);
  ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(13, 6); ctx.quadraticCurveTo(14, -8, 2, -8); ctx.quadraticCurveTo(-15, -6, -16, 6); ctx.closePath();
  ctx.strokeStyle = C('outline'); ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = cor; ctx.fill();
  ctx.fillStyle = C('cream');
  for (const g of [-14, -8, -2]) { ctx.beginPath(); ctx.moveTo(g - 4, 6); ctx.lineTo(g, 0); ctx.lineTo(g + 3, 6); ctx.fill(); }
  ctx.restore();
}

/** Cabeça de perfil: nariz em +x, barbatana em -y (o espelho vem de quem chama). */
function cabeca(ctx, C, q) {
  const contorno = C('outline');
  const pele = misturaCor(C('nvCabecaPele'), '#7da05a', q.enjoo * 0.75);
  const cranio = () => { ctx.beginPath(); ctx.moveTo(-17, 4); ctx.bezierCurveTo(-19, -22, 10, -25, 27, -5); ctx.quadraticCurveTo(31, 1, 24, 4); ctx.lineTo(12, 18); ctx.bezierCurveTo(0, 23, -15, 19, -17, 4); ctx.closePath(); };
  const barbatana = () => { ctx.beginPath(); ctx.moveTo(2, -17); ctx.quadraticCurveTo(-4, -26, -14, -28); ctx.quadraticCurveTo(-11, -20, -13, -11); ctx.closePath(); };
  ctx.strokeStyle = contorno; ctx.lineWidth = 6;
  barbatana(); ctx.stroke(); cranio(); ctx.stroke();
  ctx.fillStyle = pele;
  barbatana(); ctx.fill(); cranio(); ctx.fill();
  // Focinho claro, boca e dentes.
  ctx.save();
  cranio(); ctx.clip();
  ctx.fillStyle = C('cream');
  ctx.beginPath(); ctx.moveTo(30, 2); ctx.lineTo(3, 6); ctx.lineTo(-6, 13); ctx.lineTo(-4, 26); ctx.lineTo(30, 26); ctx.closePath(); ctx.fill();
  ctx.restore();
  const ab = 1.5 + 5 * q.boca;
  ctx.beginPath(); ctx.moveTo(23, 5); ctx.quadraticCurveTo(12, 7, 1, 10); ctx.quadraticCurveTo(10, 10 + ab * 1.6, 20, 7 + ab); ctx.closePath();
  ctx.fillStyle = '#4a1020'; ctx.fill(); ctx.strokeStyle = contorno; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const x of [19, 14, 9]) { ctx.beginPath(); ctx.moveTo(x - 2.4, 6.5 + (19 - x) * 0.15); ctx.lineTo(x + 2.4, 6 + (19 - x) * 0.15); ctx.lineTo(x, 11); ctx.closePath(); ctx.fill(); }
  // Olho: vesgo de olho no destino; aperta quando o cheiro bate.
  if (q.aperta > 0.5) {
    ctx.strokeStyle = contorno; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1, -13); ctx.lineTo(9, -8); ctx.lineTo(1, -4); ctx.stroke();
    ctx.fillStyle = '#7fd3f7'; elip(ctx, 0, 1 + q.gota * 8, 2, 3.2); ctx.fill();
  } else {
    const r = 7.5 * q.olho;
    circ(ctx, 5, -8, r); ctx.strokeStyle = contorno; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
    circ(ctx, 8.5, -7, 2.3); ctx.fillStyle = contorno; ctx.fill();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-3, -17 - q.olho * 2); ctx.lineTo(12, -16 - q.olho * 3); ctx.stroke();
  }
  // Pó no nariz.
  ctx.fillStyle = '#ffffff';
  for (const [x, y] of [[25, -1], [22, -4], [27, 2]]) { circ(ctx, x, y, 1.7); ctx.fill(); }
}

export function misturaCor(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const c = (sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, clamp(k)));
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
}

/** Vapor verde subindo do buraco e moscas em volta. */
function fedor(ctx, s, forca) {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const u = (s * 0.9375 + i / 4) % 1; // três voltas por laço de 3,2 s
    ctx.globalAlpha = forca * Math.sin(u * Math.PI) * 0.85;
    ctx.strokeStyle = i % 2 ? '#8bc34a' : '#aed581';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const x = BURACO.x + 12 + i * 8 + 4 * Math.sin(k * 0.9 + u * 9), y = BURACO.y - 10 - u * 34 - k * 2.6;
      if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = forca;
  for (let i = 0; i < 3; i++) {
    const a = s * TAU * 0.9375 + i * 2.1;
    const x = BURACO.x + 20 + 17 * Math.cos(a + i), y = BURACO.y - 22 + 12 * Math.sin(a * 2 + i);
    ctx.fillStyle = '#dfe9f5';
    elip(ctx, x - 2, y - 2, 2.6, 1.4, 0.6); ctx.fill(); elip(ctx, x + 2, y - 2, 2.6, 1.4, -0.6); ctx.fill();
    ctx.fillStyle = '#1b2647'; circ(ctx, x, y, 1.9); ctx.fill();
  }
  ctx.restore();
}

/** Bunda de perfil com a bermuda rasgada; `abre` alarga o buraco. */
function traseiro(ctx, C, q) {
  const contorno = C('outline');
  const inc = q.estufa;
  ctx.save();
  ctx.translate(QUADRIL.x + 5, 107);
  ctx.rotate(q.tremeAng);
  ctx.scale((1 + inc * 0.2) * q.bola, (1 + inc * 0.14) * q.bola);
  ctx.translate(-(QUADRIL.x + 5), -107);
  const calcao = () => { ctx.beginPath(); ctx.moveTo(77, 92); ctx.quadraticCurveTo(98, 82, 116, 88); ctx.quadraticCurveTo(132, 95, 129, 111); ctx.quadraticCurveTo(127, 128, 111, 129); ctx.lineTo(80, 129); ctx.quadraticCurveTo(70, 112, 77, 92); ctx.closePath(); };
  calcao(); ctx.strokeStyle = contorno; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = C('shorts'); ctx.fill();
  ctx.save(); calcao(); ctx.clip();
  ctx.fillStyle = C('stripe'); ctx.beginPath(); ctx.moveTo(90, 80); ctx.lineTo(97, 80); ctx.lineTo(95, 132); ctx.lineTo(88, 132); ctx.fill();
  // Rasgo: pele, freada e o buraco enrugado.
  const { x, y } = BURACO;
  ctx.beginPath();
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, r = (i % 2 ? 13 : 18) * (1 + q.abre * 0.25); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.05); }
  ctx.closePath(); ctx.fillStyle = C('body'); ctx.fill(); ctx.strokeStyle = contorno; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  const r = 3.2 + 10 * q.abre;
  ctx.fillStyle = '#6d4c2f'; elip(ctx, x + 1, y + r + 3, 3, 5); ctx.fill();
  ctx.fillStyle = '#a8606a'; elip(ctx, x, y, r * 0.8 + 3, r + 3); ctx.fill();
  ctx.strokeStyle = '#6e3440'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * (r * 0.8 + 3.2), y + Math.sin(a) * (r + 3.2)); ctx.stroke(); }
  ctx.fillStyle = '#1a0a12'; elip(ctx, x, y, r * 0.8, r); ctx.fill();
  ctx.restore();
}

/** O JoJo de perfil. `q`: pose da coluna, quanto já entrou, pernas sugadas etc. */
function perfil(ctx, C, q, s) {
  const contorno = C('outline'), pele = C('body');
  if (q.bola <= 0.02) return;
  if (q.pernas < 1) perna(ctx, C, 112, q.pernas, misturaCor(C('nvPernas'), '#000000', 0.16));
  // Coluna: ao entrar, o laço aperta e a ponta fica presa no buraco.
  const w = q.entra;
  let pts = coluna(q.coluna);
  if (w > 0) {
    const alvo = [[98, 104], [98, 92], [100, 90], [106, 96], [116, 112], [122, 106]];
    pts = mistura(pts, alvo, w);
    pts[5] = [lerp(pts[5][0], BURACO.x - 4, clamp(w * 4)), lerp(pts[5][1], BURACO.y + 2, clamp(w * 4))];
  }
  const am = amostras(pts).map(([x, y, r], i) => [x, y, r * (1 - 0.45 * w) * (1 + q.gole * 0.16 * Math.sin(i * 0.45 - s * 16))]);
  if (w < 0.97) {
    tubo(ctx, am, pele, contorno);
    // Barriga clara do lado de dentro da curva e gominhos.
    const barriga = [];
    for (let i = 6; i < am.length - 5; i++) {
      const dx = am[i + 1][0] - am[i - 1][0], dy = am[i + 1][1] - am[i - 1][1], L = Math.hypot(dx, dy) || 1;
      barriga.push([am[i][0] + (dy / L) * am[i][2] * 0.5, am[i][1] - (dx / L) * am[i][2] * 0.5, am[i][2] * 0.46]);
    }
    tubo(ctx, barriga, C('cream'));
    ctx.strokeStyle = C('muscle'); ctx.lineWidth = 2;
    for (let i = 5; i < barriga.length - 8; i += 5) { const [x, y, r] = barriga[i]; ctx.beginPath(); ctx.moveTo(x - r * 0.6, y); ctx.lineTo(x + r * 0.6, y); ctx.stroke(); }
    // Cabeça na ponta, virada para onde a coluna aponta.
    if (w < 0.3) {
      const [a, b] = [am[am.length - 4], am[am.length - 1]];
      const mira = Math.atan2(BURACO.y - b[1], BURACO.x - b[0]);
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const k = clamp(q.coluna - 1.3) / 0.7;
      let d = mira - ang; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      ang += d * clamp(k);
      ctx.save();
      ctx.translate(b[0], b[1]);
      ctx.rotate(ang + q.balanco);
      const kc = 1.45 - 0.35 * clamp(w * 4); // cabeçudo como de frente; espreme para caber
      ctx.scale(kc * (1 + 0.12 * q.gole), -kc);
      cabeca(ctx, C, q);
      ctx.restore();
    }
  }
  if (q.pernas < 1) perna(ctx, C, 86, q.pernas, C('nvPernas'));
  traseiro(ctx, C, q);
  // Braço: no chão farejando; na porta, abre caminho puxando a nádega.
  if (w < 0.85) {
    const [ox, oy] = am[17];
    const p = clamp(q.coluna - 1);
    const mx = lerp(ox - 6, 112, suave(p)), my = lerp(Math.min(158, oy + 62), 122, suave(p));
    const ex = (ox + mx) / 2 + lerp(-12, -6, p), ey = (oy + my) / 2 + lerp(0, 14, p);
    const k = 1 - 0.4 * w;
    tubo(ctx, [...reta(ox, oy, 13 * k, ex, ey, 10 * k), ...reta(ex, ey, 10 * k, mx, my, 7 * k), [mx, my, 8.5 * k]], C('nvBracos'), contorno);
    ctx.fillStyle = C('cream');
    for (const g of [-4, 0, 4]) { ctx.beginPath(); ctx.moveTo(mx + g - 2, my + 6 * k); ctx.lineTo(mx + g + 2, my + 6 * k); ctx.lineTo(mx + g, my + 12 * k); ctx.fill(); }
  }
}

/** Laço da pesquisa (3,2 s): fareja da frente até a porta, o cheiro bate, recua e volta. */
export function cenaFarejando(ctx, C, t) {
  const s = t * 3.2;
  const vai = entre(s, 0, 1.7), volta = entre(s, 2.5, 3.2);
  const bateu = entre(s, 1.75, 1.95) * (1 - entre(s, 2.6, 2.9));
  const p = 2 * vai - 0.22 * entre(s, 1.8, 1.95) * (1 - entre(s, 2.2, 2.4)) - 2 * volta;
  carreira(ctx, 0, C('outline'));
  perfil(ctx, C, {
    coluna: clamp(p, 0, 2), entra: 0, pernas: 0, bola: 1, estufa: 0.12 * Math.abs(Math.sin(s * TAU / 1.6)), tremeAng: 0,
    abre: 0.12 + 0.12 * Math.sin(s * TAU / 0.8), gole: 0, enjoo: bateu, aperta: bateu, gota: (s * 2.5) % 1, boca: bateu * 0.9,
    olho: 1, balanco: 0.07 * Math.sin(s * TAU / 0.2) * (1 - bateu),
  }, s);
  cheirada(ctx, s, clamp(p, 0, 2), 1 - bateu);
  fedor(ctx, s, 0.9);
}

/** Pó entrando pelo nariz. */
function cheirada(ctx, s, p, forca) {
  const fim = coluna(p)[5];
  const chao = [clamp(fim[0] + 26, 8, 146), p > 1.5 ? 128 : 165];
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const u = (s * 5 + i / 9) % 1;
    ctx.globalAlpha = forca * Math.sin(u * Math.PI);
    circ(ctx, lerp(chao[0], fim[0] + 14, u) + 3 * Math.sin(i * 4), lerp(chao[1], fim[1] + 6, u), 1 + 1.6 * (1 - u));
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = 'rgba(27,38,71,0.5)'; ctx.lineWidth = 0.8; ctx.stroke();
  }
  ctx.restore();
}

/** Mergulho (s de 0 a 2,3): encaixa a cabeça, é engolido em goles, as pernas vão junto e sobra um nó. */
export function cenaMergulho(ctx, C, s) {
  const entra = 0.12 * entre(s, 0.45, 0.6) + 0.14 * entre(s, 0.75, 0.9) + 0.74 * entre(s, 1.0, 1.6);
  const pernas = entre(s, 1.5, 1.95);
  const bola = 1 - 0.45 * entre(s, 1.6, 1.95) + 0.3 * entre(s, 1.95, 2.15) - 0.85 * entre(s, 2.18, 2.3);
  carreira(ctx, entre(s, 0, 0.45), C('outline'));
  perfil(ctx, C, {
    coluna: lerp(0.9, 2, entre(s, 0, 0.4)), entra, pernas, bola,
    estufa: entra * 1.2 + 0.25 * Math.sin(s * 22) * entre(s, 0.6, 1), tremeAng: 0.16 * Math.sin(s * 38) * entre(s, 1.3, 1.8),
    abre: 0.15 + 0.95 * entre(s, 0.3, 0.55) - 0.85 * entre(s, 1.85, 2.05), gole: entre(s, 0.5, 0.8),
    enjoo: entre(s, 0.2, 0.45), aperta: entre(s, 0.35, 0.42), gota: (s * 3) % 1, boca: 0.2, olho: 1.25, balanco: 0.1 * Math.sin(s * 40) * entre(s, 0.4, 0.6),
  }, s);
  fedor(ctx, s, 0.9 * (1 - entre(s, 1.9, 2.2)));
}

/** Por cima do JoJo cor de carne: costelas, coração, tripas, veias e pingos. `s` desde o avesso. */
export function tripas(ctx, pose, s) {
  const CONT = '#4a1020';
  ctx.save();
  ctx.translate(pose.rootX || 0, pose.rootY || 0);
  ctx.translate(90, CHAO); ctx.scale(pose.squashX ?? 1, pose.squashY ?? 1); ctx.translate(-90, -CHAO);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const osso = (fn, larg) => { for (const [cor, w] of [[CONT, larg + 3], ['#f6ecd2', larg]]) { ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.beginPath(); fn(); ctx.stroke(); } };
  // Miolo na cabeça.
  ctx.save(); ctx.translate(90, 86); ctx.rotate(((pose.headRot || 0) * Math.PI) / 180); ctx.translate(-90, -86);
  ctx.beginPath(); ctx.moveTo(60, 22); ctx.bezierCurveTo(62, 2, 118, 2, 120, 22); ctx.bezierCurveTo(108, 28, 72, 28, 60, 22); ctx.closePath();
  ctx.fillStyle = '#f2a0b0'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(90, 8); ctx.lineTo(90, 25);
  for (const x of [68, 78, 97, 107]) { ctx.moveTo(x, 13); ctx.bezierCurveTo(x + 9, 11, x - 2, 20, x + 7, 21); }
  ctx.stroke(); ctx.restore();
  // Esterno e costelas.
  for (const [y, w] of [[91, 23], [99, 24], [107, 21]]) for (const l of [-1, 1]) osso(() => { ctx.moveTo(90, y); ctx.quadraticCurveTo(90 + l * w * 0.8, y - 5, 90 + l * w, y + 5); }, 3.6);
  osso(() => { ctx.moveTo(90, 88); ctx.lineTo(90, 110); }, 4);
  // Coração batendo.
  const b = 1 + 0.22 * Math.max(0, Math.sin(s * 15));
  ctx.save(); ctx.translate(101, 98); ctx.scale(b, b); ctx.rotate(0.25);
  ctx.beginPath(); ctx.moveTo(0, 9); ctx.bezierCurveTo(-13, 0, -8, -10, 0, -4); ctx.bezierCurveTo(8, -10, 13, 0, 0, 9); ctx.closePath();
  ctx.fillStyle = '#d32f2f'; ctx.fill(); ctx.strokeStyle = CONT; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore();
  // Tripas penduradas, balançando.
  const bal = 5 * Math.sin(s * 9);
  const tripa = () => { ctx.moveTo(72, 115); ctx.bezierCurveTo(108, 108, 118, 121, 92, 122); ctx.bezierCurveTo(62, 122, 66, 133, 92, 131); ctx.bezierCurveTo(118, 129, 114, 141, 96, 140); ctx.bezierCurveTo(78, 139, 76 + bal, 150, 84 + bal, 160); };
  for (const [cor, w] of [[CONT, 11], ['#f08a9b', 7.5], ['#ffc1cb', 2]]) { ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.beginPath(); tripa(); ctx.stroke(); }
  // Pingos.
  for (let i = 0; i < 6; i++) {
    const u = (s * 1.7 + i * 0.37) % 1;
    ctx.globalAlpha = 1 - u * 0.6; ctx.fillStyle = i % 3 ? '#c62828' : '#9ccc65';
    elip(ctx, 48 + i * 17, 112 + 52 * u * u, 2, 3.4); ctx.fill();
  }
  ctx.restore();
}

/** Respingos do estalo que o vira do avesso. `u` 0..1. */
export function respingo(ctx, u) {
  ctx.save();
  ctx.globalAlpha *= 1 - u * u;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + (i % 3) * 0.2, d = (28 + (i * 37) % 55) * (1 - (1 - u) ** 2);
    circ(ctx, 100 + Math.cos(a) * d, 106 + Math.sin(a) * d * 0.9 + 26 * u * u, (2 + (i * 7) % 5) * (1 - 0.5 * u));
    ctx.fillStyle = ['#c62828', '#f08a9b', '#8d6e3f', '#9ccc65'][i % 4]; ctx.fill(); ctx.strokeStyle = '#1b2647'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  ctx.restore();
}
