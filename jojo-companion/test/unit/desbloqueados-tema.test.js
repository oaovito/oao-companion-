// Aba Desbloqueados, modo escuro padrão e Tutoriais nas Configurações (0.49.0).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { montarDesbloqueados } from '../../src/core/desbloqueados.js';
import { DEFAULTS, sanitize } from '../../src/core/settings-schema.js';
import { criarTema, FUNDO } from '../../src/main/tema.js';
import { escurecer } from '../../scripts/tema-escuro.mjs';

const read = (rel) => fs.readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');

test('desbloqueados: só o que já liberou, com contagem do que falta', () => {
  const d = montarDesbloqueados({
    nivel: 3, niveis: ['A', 'B', 'C', 'D'],
    visuais: { vestido: { cabeca: 'nv002' }, partes: [{ id: 'cabeca', nome: 'Cabeça', itens: [{ id: 'nv002', nome: 'Boné', nivel: 2 }] }], bloqueados: [{ nivel: 4 }] },
    colecao: { conquistas: [{ id: 'q1', nome: 'Um', desc: 'x', ok: true }, { id: 'q2', nome: 'Dois', desc: 'y', ok: false }], acessorios: [], animacoes: [{ id: 'cat_a', nome: 'Pose' }] },
    inventario: { lv01: { permanente: true }, lc01: { qtd: 2 }, lc02: { qtd: 0 } },
    titulosRpg: ['Calouro do Recife'],
    animes: [{ id: 'ac7', titulo: 'Ninja', visual: { pacote: 'p', vestido: false }, animacao: { estilo: 'shonen' } }],
  });
  const s = Object.fromEntries(d.secoes.map((x) => [x.id, x]));
  assert.deepEqual(s.titulos.itens.map((t) => t.titulo), ['C', 'B', 'A']);
  assert.equal(s.titulos.faltam, 1);
  assert.equal(s.visuais.itens[0].vestido, true);
  assert.equal(s.visuais.faltam, 1);
  assert.deepEqual(s.loja.itens.map((i) => i.id).sort(), ['lc01', 'lv01'], 'estoque zerado nunca usado não aparece');
  assert.deepEqual(s.conquistas.itens.map((q) => q.id), ['q1']);
  assert.equal(s.conquistas.faltam, 1);
  assert.equal(s.animes.itens[0].id, 'ac7');
  assert.ok(!JSON.stringify(d).includes('"D"'), 'título bloqueado não sai');
});

test('modo escuro: padrão, validado, e cada janela troca na hora (o overlay não muda)', async () => {
  assert.equal(DEFAULTS.tema, 'escuro');
  assert.equal(sanitize({ tema: 'claro' }).settings.tema, 'claro');
  assert.equal(sanitize({ tema: 'roxo' }).settings.tema, 'escuro');
  let tema = 'escuro';
  const mk = (url) => {
    const ev = {}; const w = { css: [], bg: null, on: (n, f) => { ev[n] = f; }, isDestroyed: () => false, setBackgroundColor: (c) => { w.bg = c; },
      webContents: { getURL: () => url, on: (n, f) => { ev[n] = f; }, insertCSS: async (c) => { w.css.push(c); return `k${w.css.length}`; }, removeInsertedCSS: async (k) => { w.removido = k; } } };
    w.ev = ev; return w;
  };
  const nt = { themeSource: 'system' };
  const t = criarTema({ getTema: () => tema, css: () => 'CSS', nativeTheme: nt });
  const app = mk('file:///x/app/index.html'); const ov = mk('file:///x/overlay/index.html');
  t.registrar(app); t.registrar(ov);
  await app.ev['dom-ready'](); await ov.ev['dom-ready']();
  assert.deepEqual(app.css, ['CSS']); assert.equal(app.bg, FUNDO.escuro);
  assert.deepEqual(ov.css, [], 'overlay transparente fica como está');
  assert.equal(ov.bg, null, 'overlay transparente nunca ganha fundo nativo');
  // Na vida real o evento chega dentro do construtor, sem URL ainda; a marca vem logo depois.
  const ov2 = mk(''); t.registrar(ov2); ov2.__jojoTransparente = true;
  await Promise.resolve(); await ov2.ev['dom-ready']();
  assert.equal(ov2.bg, null, 'sem fundo escuro atrás do JoJo (relato 06/12)');
  tema = 'claro'; await t.aplicarTodas();
  assert.equal(app.removido, 'k1'); assert.equal(app.bg, FUNDO.claro); assert.equal(nt.themeSource, 'light');
  assert.equal(ov2.bg, null, 'trocar o tema também não pinta o JoJo'); assert.equal(ov.bg, null);
  const css = read('src/renderer/shared/tema-escuro.css');
  assert.match(css, /color-scheme: dark/);
  assert.match(css, /--bg: #/);
  // Fundo claro vira escuro e texto escuro vira claro, mantendo o matiz.
  const lum = ([r, g, b]) => (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
  assert.ok(lum(escurecer([244, 247, 251])) < 0.2);
  assert.ok(lum(escurecer([27, 38, 71])) > 0.75);
});

test('Configurações: tema na Aparência e um botão por tutorial', () => {
  const html = read('src/renderer/settings/index.html');
  assert.match(html, /name="tema"/);
  assert.match(html, /id="tutoriaisLista"/);
  assert.match(read('src/preload/settings-preload.cjs'), /settings:tutorial/);
  const tut = JSON.parse(read('assets/tutorial/pt-BR.json'));
  for (const id of ['tema', 'economia', 'missoes', 'desbloqueados']) assert.ok(tut.funcoes.some((f) => f.id === id), id);
});
