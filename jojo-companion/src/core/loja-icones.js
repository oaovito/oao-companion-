// Ícones vetoriais (64×64) dos itens da loja que não são desenhados no JoJo: comidas,
// cuidados, poderes, atividades, colecionáveis e lendários de efeito. Mesmo estilo do
// personagem: recorte de papel, contorno escuro único, cores chapadas com uma sombra.
// Visuais, objetos, decorações e animações usam o próprio desenho do JoJo na Central.
import { svgMoeda } from './moeda-arte.js';
import { iconesLeva2 } from './loja-icones-2.js';

const C = '#1b2433';
const p = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${C}"${/stroke-width/.test(extra) ? '' : ' stroke-width="2"'} stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const s = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}"/>`; // detalhe sem contorno
const c = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${C}" stroke-width="2"/>`;
const e = (x, y, rx, ry, fill) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${C}" stroke-width="2"/>`;
const r = (x, y, w, h, fill, rr = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="${fill}" stroke="${C}" stroke-width="2"/>`;
const estrela = (cx, cy, R, fill, k = 0.45, n = 5) => p(Array.from({ length: n * 2 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? R * k : R;
  return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`;
}).join(' ') + ' Z', fill);
const brilho = (x, y, k = 1) => p(`M${x},${y - 6 * k} L${x + 1.6 * k},${y - 1.6 * k} L${x + 6 * k},${y} L${x + 1.6 * k},${y + 1.6 * k} L${x},${y + 6 * k} L${x - 1.6 * k},${y + 1.6 * k} L${x - 6 * k},${y} L${x - 1.6 * k},${y - 1.6 * k} Z`, '#ffe066', ' stroke-width="1"');
const prato = (fill = '#eceff1') => e(32, 46, 26, 8, fill);
const tigela = (fill) => p('M8,30 L56,30 C56,46 46,54 32,54 C18,54 8,46 8,30 Z', fill);
const copo = (fill, liq) => p('M18,12 L46,12 L42,56 L22,56 Z', fill) + s('M20,22 L44,22 L41,54 L23,54 Z', liq, 0.95);
const frasco = (fill, tampa = '#eceff1') => r(18, 20, 28, 36, fill, 6) + r(23, 10, 18, 10, tampa, 2);
const peixe = (x, y, k, fill) => p(`M${x - 14 * k},${y} C${x - 6 * k},${y - 9 * k} ${x + 8 * k},${y - 9 * k} ${x + 14 * k},${y} C${x + 8 * k},${y + 9 * k} ${x - 6 * k},${y + 9 * k} ${x - 14 * k},${y} Z M${x - 14 * k},${y} L${x - 22 * k},${y - 7 * k} L${x - 22 * k},${y + 7 * k} Z`, fill) + s(`M${x + 7 * k},${y - 2 * k} a${1.6 * k},${1.6 * k} 0 1,0 0.1,0 Z`, C);
const barbatana = (fill) => p('M12,48 C16,30 30,14 50,10 C44,22 42,36 46,50 Z', fill);
const escudo = (fill) => p('M32,6 L54,14 C54,34 46,50 32,58 C18,50 10,34 10,14 Z', fill);
const relogio = (fill) => c(32, 34, 20, fill) + p('M32,20 L32,34 L42,40', 'none');
const medalha = (fill, fita = '#c62828') => p('M22,4 L30,24 L34,24 L42,4 L34,4 L32,14 L30,4 Z', fita) + c(32, 40, 16, fill) + estrela(32, 40, 8, '#fff3b0');

const ICONES = {
  // ---------------- comidas
  lc01: prato() + peixe(32, 38, 1.3, '#6d8fb3') + s('M18,40 L46,40', '#fff', 0.4),
  lc02: prato('#263238') + [16, 32, 48].map((x) => r(x - 7, 30, 14, 10, '#fafafa', 3) + s(`M${x - 6},31 L${x + 6},31 L${x + 6},35 L${x - 6},35 Z`, '#ff7043')).join(''),
  lc03: tigela('#5d4037') + e(32, 30, 24, 5, '#f5f5f5') + c(24, 28, 4, '#ff8a65') + c(36, 27, 4, '#ff8a65') + c(30, 24, 3.4, '#81c784') + c(42, 30, 3, '#ffd54f'),
  lc04: copo('#e3f2fd', '#d7ccc8') + r(20, 6, 24, 7, '#37474f', 2) + s('M28,30 L36,30', '#fff', 0.5),
  lc05: p('M14,22 L46,22 L42,54 L18,54 Z', '#fafafa') + p('M46,28 C58,28 58,44 44,44', 'none') + s('M17,30 L43,30 L41,40 L19,40 Z', '#6d4c41') + p('M24,6 C20,12 28,14 24,20 M34,6 C30,12 38,14 34,20', 'none'),
  lc06: tigela('#6a1b9a') + e(32, 30, 24, 5, '#4a148c') + c(22, 26, 4, '#fdd835') + c(32, 24, 4, '#fafafa') + c(42, 26, 4, '#e53935'),
  lc07: p('M14,40 L50,40 L46,54 L18,54 Z', '#f8bbd0') + c(32, 32, 12, '#4e342e') + [[26, 26], [34, 24], [38, 31], [28, 33]].map(([x, y]) => s(`M${x},${y} l3,1 l-1,2 Z`, '#fdd835')).join(''),
  lc08: p('M6,40 C10,22 54,22 58,40 Z', '#ffcc80') + s('M10,38 C16,28 48,28 54,38', '#ffb74d', 0.8) + [12, 20, 28, 36, 44, 52].map((x) => s(`M${x},39 l2,3 l2,-3 Z`, '#e0a060')).join(''),
  lc09: p('M8,50 L56,14', 'none', ' stroke-width="3"') + [[20, 41, '#8d3b2a'], [32, 32, '#a1887f'], [44, 23, '#8d3b2a']].map(([x, y, f]) => r(x - 7, y - 6, 14, 12, f, 4)).join(''),
  lc10: p('M6,30 L58,30 C58,48 48,56 32,56 C16,56 6,48 6,30 Z', '#3e2723') + e(32, 30, 26, 6, '#ff9800') + c(24, 29, 3, '#ffffff') + c(38, 28, 3, '#fafafa') + s('M28,27 L34,27 L33,31 L29,31 Z', '#43a047'),
  lc11: prato() + p('M14,40 C14,30 50,30 50,40 C50,46 14,46 14,40 Z', '#e64a19') + p('M50,38 L60,30 M50,40 L60,44', 'none') + s('M20,36 L44,36', '#ffccbc', 0.6),
  lc12: tigela('#c62828') + e(32, 30, 24, 5, '#ffe0b2') + p('M20,30 C24,20 28,34 32,24 C36,34 40,20 44,30', 'none') + c(40, 28, 4, '#fff59d') + p('M44,4 L38,28 M50,6 L42,28', 'none'),
  lc13: p('M32,6 L58,52 L6,52 Z', '#ffca28') + s('M32,12 L54,50 L10,50 Z', '#ef6c00', 0.25) + c(30, 34, 4, '#c62828') + c(40, 44, 4, '#c62828') + c(22, 44, 4, '#c62828'),
  lc14: r(10, 32, 44, 22, '#f8bbd0', 6) + r(16, 20, 32, 14, '#fce4ec', 5) + p('M32,8 L32,20', 'none') + s('M30,4 C28,8 32,10 32,6 C34,10 36,6 34,4 Z', '#ff9800'),
  lc15: p('M20,8 C20,2 44,2 44,8 L44,40 L20,40 Z', '#c5e1a5') + r(29, 40, 6, 16, '#d7ccc8', 2) + s('M24,14 L30,14 L30,30 L24,30 Z', '#fff', 0.5),
  lc16: tigela('#8d6e63') + e(32, 30, 24, 5, '#ffcc80') + c(26, 29, 2.6, '#ff7043') + c(36, 30, 2.6, '#66bb6a') + p('M26,8 C22,14 30,16 26,22 M38,8 C34,14 42,16 38,22', 'none'),
  lc17: copo('#fffde7', '#fff59d') + p('M34,4 L40,22', 'none') + p('M40,10 C48,4 56,10 52,18 C48,14 44,14 40,16 Z', '#fdd835'),
  lc18: p('M6,30 L58,30 L54,52 L10,52 Z', '#eceff1') + e(32, 30, 26, 6, '#ffcc80') + s('M14,30 C20,24 26,34 32,28 C38,34 44,24 50,30', '#ff8a65', 0.9) + c(22, 28, 3, '#fff3b0'),
  lc19: p('M8,52 L32,10 L56,52 Z', '#ffe0b2') + s('M12,48 L52,48 L46,38 L18,38 Z', '#4e342e', 0.9) + p('M8,52 L56,52', 'none'),
  lc20: r(14, 26, 36, 26, '#1565c0', 6) + e(32, 26, 18, 6, '#263238') + [24, 30, 36, 40, 27, 34].map((x, i) => s(`M${x},${23 + (i % 2) * 4} a2,2 0 1,0 0.1,0 Z`, '#90a4ae')).join('') + brilho(46, 16),
  // ---------------- poderes
  lp01: relogio('#e3f2fd') + p('M18,50 C26,44 38,44 46,50', 'none') + s('M24,56 L40,56', '#4caf50'),
  lp02: barbatana('#4fc3f7') + brilho(22, 22) + brilho(44, 40, 0.8),
  lp03: escudo('#43a047') + p('M28,20 L36,20 L36,28 L44,28 L44,36 L36,36 L36,44 L28,44 L28,36 L20,36 L20,28 L28,28 Z', '#fafafa'),
  lp04: e(32, 34, 22, 20, '#ffcc80') + p('M18,30 C22,22 30,40 34,28 C38,18 44,34 46,30 M20,42 C26,36 34,48 44,40', 'none') + c(50, 14, 9, '#e3f2fd') + p('M50,8 L50,14 L54,16', 'none'),
  lp05: p('M12,8 L24,8 L24,32 C24,44 40,44 40,32 L40,8 L52,8 L52,32 C52,58 12,58 12,32 Z', '#e53935') + r(12, 4, 12, 8, '#cfd8dc', 1) + r(40, 4, 12, 8, '#cfd8dc', 1),
  lp06: p('M32,10 C40,10 46,16 46,24 C52,24 56,30 56,36 C56,44 50,50 42,50 L22,50 C14,50 8,44 8,36 C8,28 14,24 20,24 C20,16 24,10 32,10 Z', '#8bc34a') + estrela(32, 34, 9, '#ffd54f'),
  lp07: p('M14,24 C18,12 42,10 50,22 L54,16 L56,30 L42,28 L48,24 C42,16 24,16 20,26 Z', '#29b6f6') + p('M50,40 C46,52 22,54 14,42 L10,48 L8,34 L22,36 L16,40 C22,48 40,48 44,38 Z', '#29b6f6'),
  lp08: r(14, 10, 36, 44, '#fff8e1', 3) + p('M22,22 L42,22 M22,30 L42,30 M22,38 L34,38', 'none') + c(46, 46, 10, '#43a047') + p('M41,46 L51,46 M46,41 L46,51', 'none'),
  lp09: escudo('#ffb300') + p('M22,38 C22,28 28,22 32,18 C34,24 42,26 42,36 C42,44 36,48 32,48 C27,48 22,44 22,38 Z', '#e53935'),
  lp10: medalha('#ffd54f') + c(50, 14, 8, '#43a047') + p('M46,14 L54,14 M50,10 L50,18', 'none'),
  lp11: escudo('#7e57c2') + p('M22,30 C22,24 30,24 32,30 C34,24 42,24 42,30 C42,38 32,44 32,44 C32,44 22,38 22,30 Z', '#f06292'),
  lp12: r(10, 18, 44, 34, '#fafafa', 5) + p('M26,12 L38,12 L38,18 L26,18 Z', '#90a4ae') + p('M28,26 L36,26 L36,32 L42,32 L42,40 L36,40 L36,46 L28,46 L28,40 L22,40 L22,32 L28,32 Z', '#e53935') + p('M48,8 L42,22 L48,22 L40,34', 'none'),
  lp13: medalha('#b0bec5', '#1e88e5') + c(48, 48, 10, '#e1f5fe') + p('M55,55 L60,60', 'none', ' stroke-width="3"'),
  lp14: c(32, 32, 24, '#1b5e20') + c(32, 32, 14, 'none') + p('M32,32 L48,16', 'none') + c(44, 24, 3, '#b2ff59') + c(22, 40, 2.4, '#b2ff59'),
  lp15: r(10, 12, 26, 34, '#fff8e1', 3) + r(26, 20, 26, 34, '#fff8e1', 3) + p('M32,30 L46,30 M32,38 L46,38', 'none') + estrela(48, 14, 8, '#ffd54f'),
  // ---------------- atividades
  lt01: r(8, 18, 48, 32, '#37474f', 6) + r(22, 12, 20, 8, '#455a64', 2) + c(32, 34, 11, '#90caf9') + c(32, 34, 5, '#1b2433') + brilho(50, 10),
  lt02: c(32, 18, 10, '#78909c') + r(28, 26, 8, 24, '#37474f', 2) + p('M20,56 L44,56', 'none') + s('M24,12 L40,12', '#fff', 0.4),
  lt03: r(6, 26, 8, 14, '#455a64', 2) + r(50, 26, 8, 14, '#455a64', 2) + r(14, 30, 36, 6, '#90a4ae', 2) + r(2, 28, 4, 10, '#263238', 1) + r(58, 28, 4, 10, '#263238', 1),
  lt04: p('M10,56 L54,56 L44,24 L20,24 Z', '#ad1457') + p('M24,24 L32,8 L40,24', '#f8bbd0') + estrela(48, 12, 6, '#ffd54f'),
  lt05: c(26, 20, 12, '#9e9e9e') + p('M32,28 L50,56 L44,58 L26,32 Z', '#37474f') + p('M48,8 L48,20 C48,24 42,24 42,20 C42,16 48,16 48,20', '#1b2433'),
  lt06: e(32, 48, 22, 6, '#80cbc4') + c(32, 26, 10, '#b2dfdb') + p('M14,48 C18,36 26,38 32,40 C38,38 46,36 50,48', '#4db6ac') + brilho(12, 14, 0.8) + brilho(52, 16, 0.8),
  lt07: r(6, 12, 52, 34, '#263238', 4) + r(10, 16, 44, 26, '#90caf9', 2) + p('M20,56 L28,46 L36,46 L44,56', 'none') + p('M26,22 L26,36 L38,29 Z', '#fafafa'),
  lt08: c(32, 32, 24, '#ffca28') + p('M24,24 C24,14 40,14 40,24 C40,32 32,30 32,38', 'none', ' stroke-width="4"') + c(32, 46, 3, C),
  lt09: p('M28,6 L36,6 L36,24 L50,52 C52,56 50,58 46,58 L18,58 C14,58 12,56 14,52 L28,24 Z', '#e1f5fe') + s('M20,44 L44,44 L50,54 L14,54 Z', '#66bb6a', 0.9) + c(26, 48, 2, '#fff') + c(36, 50, 2.6, '#fff'),
  lt10: c(24, 26, 14, '#b3e5fc') + c(44, 40, 10, '#b3e5fc') + c(42, 16, 6, '#b3e5fc') + s('M18,20 C20,16 24,15 26,16', '#fff', 0.9),
  // ---------------- cuidados
  lk01: r(10, 22, 44, 26, '#a5d6a7', 10) + s('M18,30 C26,24 38,24 46,30', '#e8f5e9', 0.7) + c(48, 14, 5, '#e1f5fe') + c(16, 14, 3.4, '#e1f5fe'),
  lk02: e(32, 44, 26, 12, '#f8bbd0') + c(22, 22, 8, '#c8e6c9') + c(36, 18, 6, '#c8e6c9') + e(44, 28, 7, 4, '#a5d6a7'),
  lk03: r(8, 16, 48, 36, '#fafafa', 6) + p('M28,22 L36,22 L36,30 L44,30 L44,38 L36,38 L36,46 L28,46 L28,38 L20,38 L20,30 L28,30 Z', '#e53935'),
  lk04: frasco('#ff8f00', '#eceff1') + c(26, 40, 4, '#fff59d') + c(38, 44, 4, '#fff59d'),
  lk05: p('M12,50 C10,30 22,14 36,14 C48,14 54,26 52,36 C50,46 40,52 30,52 Z', '#ffccbc') + p('M22,26 C26,22 30,22 32,26 M30,34 C34,30 38,30 40,34', 'none'),
  lk06: r(26, 4, 12, 30, '#29b6f6', 4) + r(29, 34, 6, 24, '#0277bd', 2) + [8, 12, 16, 20, 24].map((y) => s(`M27,${y} L37,${y}`, '#fff')).join('') + brilho(48, 12),
  lk07: e(32, 42, 26, 12, '#9fa8da') + c(24, 30, 9, '#e8eaf6') + p('M40,10 L50,10 L40,22 L50,22', 'none') + p('M52,24 L58,24 L52,32 L58,32', 'none'),
  lk08: frasco('#4dd0e1', '#006064') + e(32, 40, 8, 6, '#e0f7fa'),
  lk09: p('M22,20 L42,20 L46,56 L18,56 Z', '#ce93d8') + r(28, 12, 8, 8, '#6a1b9a', 2) + p('M30,10 C26,4 34,2 30,-2 M36,10 C40,4 34,2 38,-2', 'none'),
  lk10: frasco('#26c6da', '#e53935') + p('M42,14 L56,8 L56,14 Z', '#e53935') + s('M22,34 L42,34 L42,42 L22,42 Z', '#fff', 0.85),
  // ---------------- colecionáveis
  lx01: p('M18,6 L46,6 L36,58 L28,58 Z', '#f5f0e1') + p('M18,6 L46,6', 'none') + [14, 22, 30, 38, 46].map((y, i) => s(`M${20 + i * 1.4},${y} l3,2 l-3,2 Z`, '#c8bfa8')).join(''),
  lx02: r(14, 6, 36, 52, '#b39ddb', 5) + r(18, 10, 28, 30, '#7986cb', 3) + s('M18,40 L46,10', '#fff', 0.35) + estrela(32, 48, 5, '#ffd54f') + brilho(42, 14),
  lx03: p('M32,10 C12,14 6,38 12,52 L52,52 C58,38 52,14 32,10 Z', '#ffd54f') + [18, 26, 32, 38, 46].map((x) => s(`M32,14 L${x},50`, '#c98a0b', 0.8)).join('') + brilho(46, 18),
  lx04: p('M24,8 L40,8 L40,18 C50,22 52,30 52,40 L52,52 C52,56 48,58 44,58 L20,58 C16,58 12,56 12,52 L12,40 C12,30 14,22 24,18 Z', '#a5d6a7', ' opacity="0.95"') + r(26, 4, 12, 6, '#8d6e63', 2) + p('M20,30 L44,34 L44,48 L20,44 Z', '#fff3e0'),
  lx05: medalha('#4dd0e1', '#283593') + s('M26,38 C30,34 34,42 38,38', '#006064'),
  lx06: medalha('#ffd54f', '#2e7d32') + p('M24,44 C28,40 36,40 40,44', 'none'),
  lx07: e(32, 34, 20, 24, '#bcaaa4') + p('M32,12 L32,56 M18,24 L46,24 M16,34 L48,34 M18,44 L46,44', 'none'),
  lx08: e(32, 44, 22, 10, '#eceff1') + c(32, 32, 12, '#263238') + s('M26,26 C28,23 32,22 34,23', '#90a4ae') + brilho(40, 24, 0.7),
  lx09: r(6, 22, 10, 20, '#ffd54f', 3) + r(48, 22, 10, 20, '#ffd54f', 3) + r(16, 28, 32, 8, '#ffca28', 2) + p('M18,54 L46,54 L42,46 L22,46 Z', '#8d6e63') + brilho(52, 14),
  lx10: c(32, 32, 24, '#c9a227') + c(32, 32, 18, '#fff8e1') + p('M32,16 L37,32 L32,48 L27,32 Z', '#e53935') + c(32, 32, 3, C),
  // ---------------- lendários de efeito (sem desenho no JoJo parado)
  ll01: c(32, 34, 22, '#fff8e1') + c(32, 34, 14, '#ffd54f') + brilho(14, 14) + brilho(52, 18) + brilho(50, 52, 0.8),
  ll03: p('M6,40 C14,22 40,14 58,24 L46,30 L58,40 C40,50 16,52 6,40 Z', '#3b4a5a') + p('M28,22 L34,8 L40,22 Z', '#2a3542') + s('M40,32 l4,0 l-2,4 Z M46,32 l4,0 l-2,4 Z M34,32 l4,0 l-2,4 Z', '#fafafa'),
  ll04: [[16, 18, '#ec407a'], [44, 14, '#29b6f6'], [30, 30, '#ffd54f'], [50, 40, '#66bb6a'], [14, 44, '#ab47bc']].map(([x, y, f]) => r(x - 3, y - 6, 6, 12, f, 1)).join('') + estrela(32, 50, 8, '#ffd54f'),
  ll05: '__moedas__',
  ll06: [[12, 50, 1], [24, 40, 1.2], [36, 30, 1.4], [50, 18, 1.7]].map(([x, y, k]) => brilho(x, y, k)).join('') + p('M8,56 C24,46 40,30 56,10', 'none', ' stroke-dasharray="3 5"'),
  ll07: p('M24,4 L40,4 L58,58 L6,58 Z', '#fff59d', ' opacity="0.9"') + r(22, 2, 20, 8, '#37474f', 2) + estrela(32, 44, 8, '#ffd54f'),
  ll08: r(8, 14, 48, 40, '#546e7a', 5) + c(32, 34, 10, '#90a4ae') + p('M32,26 L32,34 L38,38', 'none') + r(12, 54, 8, 4, '#37474f', 1) + r(44, 54, 8, 4, '#37474f', 1),
};

Object.assign(ICONES, iconesLeva2({ p, s, c, e, r, estrela, brilho, prato, tigela, copo, frasco, peixe, barbatana, escudo, relogio, medalha }));

/** SVG (64×64) do ícone de um item, ou null se o item é desenhado no próprio JoJo. */
export function iconeItem(id) {
  const corpo = ICONES[id];
  if (!corpo) return null;
  if (corpo === '__moedas__') return svgMoeda({ px: 64 });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="-2 -2 68 68">${corpo}</svg>`;
}

export const IDS_COM_ICONE = Object.freeze(Object.keys(ICONES));
