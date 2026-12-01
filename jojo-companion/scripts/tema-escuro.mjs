// Gera o modo escuro (0.49.0, pedido do João: "implementa um modo escuro e deixa como padrão")
// a partir das folhas de estilo claras: cada regra com cor vira a mesma regra só com as cores,
// com a luminosidade invertida e o matiz preservado (o azul continua azul, o verde continua
// verde). Assim nenhuma tela fica de fora e o visual é o mesmo, só escuro.
//   node scripts/tema-escuro.mjs   → src/renderer/shared/tema-escuro.css
// O processo principal injeta o arquivo nas janelas quando o tema é "escuro" (src/main/tema.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FOLHAS = ['src/renderer/app/app.css', 'src/renderer/shared/todo.css', 'src/renderer/shared/progress.css', 'src/renderer/settings/settings.css', 'src/renderer/todo/todo.css', 'src/renderer/whatsapp/whatsapp.css'];
const PROPS_COR = /^(color|background|background-color|border|border-(?:top|right|bottom|left)(?:-color)?|border-color|outline|outline-color|box-shadow|accent-color|fill|stroke|caret-color|text-decoration-color|--[\w-]+)$/;

const hex2rgb = (h) => {
  let x = h.slice(1);
  if (x.length === 3 || x.length === 4) x = [...x].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).concat(x.length === 8 ? [parseInt(x.slice(6, 8), 16) / 255] : []);
};
function rgb2hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb([h, s, l]) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}
/** Cor clara → escura e escura → clara, com o mesmo matiz. Cores fortes do meio quase não mudam. */
export function escurecer(rgb) {
  const [h, s, l] = rgb2hsl(rgb);
  const l2 = l > 0.62 ? 0.08 + (1 - l) : l < 0.38 ? 0.92 - l * 0.4 : Math.min(0.68, l + 0.08);
  const s2 = l > 0.62 ? s * 0.55 : s;
  return hsl2rgb([h, s2, l2]);
}
const fmt = (rgb, a) => (a == null ? `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}` : `rgba(${rgb.join(', ')}, ${Math.round(a * 100) / 100})`);
const NOMES = { white: '#ffffff', black: '#000000' };
function trocarCores(valor, prop = '') {
  // Sombra continua escura; texto branco (sobre botão colorido) continua claro.
  if (prop === 'box-shadow') return valor.replace(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g, (c) => { const a = /rgba\([^)]*,\s*([\d.]+)\s*\)/.exec(c); return `rgba(0, 0, 0, ${a ? Math.min(0.6, +a[1] * 2) : 0.45})`; });
  if (prop === 'color' && /^(#fff(fff)?|white)$/i.test(valor.trim())) return '#f5f7fb';
  // Branco de cartão/fundo vira um cinza-azulado um pouco mais claro que o fundo (cartão em relevo).
  valor = valor.replace(/(^|[\s,(:])(#fff(?:fff)?|white)(?=$|[\s,;)])/gi, (_, p) => `${p}CARTAO_ESCURO`);
  return valor
    .replace(/#[0-9a-fA-F]{3,8}\b/g, (h) => { const [r, g, b, a] = hex2rgb(h); return fmt(escurecer([r, g, b]), a); })
    .replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/g, (_, r, g, b, a) => fmt(escurecer([+r, +g, +b]), a == null ? null : +a))
    .replace(/(^|[\s,(])(white|black)(?=$|[\s,;)])/g, (_, p, n) => p + fmt(escurecer(hex2rgb(NOMES[n]))))
    .replace(/CARTAO_ESCURO/g, '#1c2330');
}
// Mais específico que a folha clara, sem mudar o que o seletor pega.
const reforcar = (sel) => sel.split(',').map((s) => {
  s = s.trim();
  if (/^(html|:root)\b/.test(s)) return s.replace(/^(html|:root)/, '$1:not(#tema-claro)');
  return `html:not(#tema-claro) ${s}`;
}).join(', ');

function regras(css) {
  const out = [];
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0;
  while (i < css.length) {
    const ab = css.indexOf('{', i);
    if (ab < 0) break;
    const cab = css.slice(i, ab).trim();
    // Bloco aninhado (@media/@keyframes): acha o fechamento correspondente.
    let prof = 1, j = ab + 1;
    while (j < css.length && prof) { if (css[j] === '{') prof++; else if (css[j] === '}') prof--; j++; }
    const corpo = css.slice(ab + 1, j - 1);
    if (cab.startsWith('@keyframes')) { out.push({ keyframes: cab, corpo }); } else if (cab.startsWith('@media')) { out.push({ media: cab, filhas: regras(corpo) }); } else if (!cab.startsWith('@')) out.push({ sel: cab, corpo });
    i = j;
  }
  return out;
}
function emitir(lista) {
  const linhas = [];
  for (const r of lista) {
    if (r.media) { const dentro = emitir(r.filhas); if (dentro.length) linhas.push(`${r.media} {\n${dentro.join('\n')}\n}`); continue; }
    if (r.keyframes) { if (/#|rgb|white|black/.test(r.corpo)) linhas.push(`${r.keyframes}-escuro { ${trocarCores(r.corpo).trim()} }`); continue; }
    const decls = r.corpo.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const k = d.indexOf(':'); return [d.slice(0, k).trim(), d.slice(k + 1).trim()]; })
      .filter(([p, v]) => PROPS_COR.test(p) && /#|rgb|\bwhite\b|\bblack\b/.test(v));
    if (decls.length) linhas.push(`${reforcar(r.sel)} { ${decls.map(([p, v]) => `${p}: ${trocarCores(v, p)}`).join('; ')}; }`);
  }
  return linhas;
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const partes = ['/* Gerado por scripts/tema-escuro.mjs (não editar à mão). Modo escuro: mesmas cores, luz invertida. */',
    'html:not(#tema-claro) { color-scheme: dark; }',
    'html:not(#tema-claro) body { background: #10141c; color: #e3e8f2; }',
    'html:not(#tema-claro) input, html:not(#tema-claro) select, html:not(#tema-claro) textarea { background: #1a2130; color: #e3e8f2; border-color: #3a4660; }'];
  for (const f of FOLHAS) {
    const css = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const lin = emitir(regras(css));
    // As animações com cor usam a versão escura.
    const nomes = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]).filter((n) => lin.some((l) => l.startsWith(`@keyframes ${n}-escuro`)));
    partes.push(`/* ${f} */`, ...lin);
    for (const n of nomes) for (const r of regras(css).filter((x) => x.sel && new RegExp(`animation[^;]*\\b${n}\\b`).test(x.corpo))) {
      const anim = r.corpo.split(';').map((d) => d.trim()).find((d) => /^animation(-name)?\s*:/.test(d) && new RegExp(`\\b${n}\\b`).test(d));
      if (anim) partes.push(`${reforcar(r.sel)} { ${anim.replace(new RegExp(`\\b${n}\\b`), `${n}-escuro`)}; }`);
    }
  }
  fs.writeFileSync(path.join(ROOT, 'src/renderer/shared/tema-escuro.css'), `${partes.join('\n')}\n`);
  console.log('tema-escuro.css gerado.');
}
