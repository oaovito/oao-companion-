// Animações de pensar (pedido do João, 23/12/2026): três pontos na cabeça e, na internet, do avesso.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeEnv } from './helpers.js';
import { fullCatalog } from '../../src/core/catalog/load.js';
import { montarAnimacoes } from '../../src/core/conjunto-animacoes.js';
import { avaliarAnimacao } from '../../src/core/padrao-areia.js';
import { ESPERA_MAX_MS, TRANSCENDEU_FALA_MS, TRANSCENDEU_MS } from '../../src/core/pensar.js';

const read = (rel) => JSON.parse(fs.readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8'));
const flush = async () => { for (let k = 0; k < 12; k++) await Promise.resolve(); };
const IDS = ['pensando', 'pesquisando', 'transcendeu'];

/** Companion com um cérebro que só responde quando o teste manda. */
function comCerebro({ pesquisa = false } = {}) {
  const e = makeEnv();
  e.companion.start();
  e.clock.advance(2000);
  let release, fail;
  e.companion.dialogue = {
    reply: (_t, ctx) => { if (pesquisa) ctx.onStatus('Consultando fontes...'); return new Promise((r, x) => { release = r; fail = x; }); },
    describe: () => ({ id: 'x' }),
  };
  const passar = async (ms) => { for (let i = 0; i < ms; i += 100) { e.clock.advance(100); await flush(); } };
  return { e, c: e.companion, passar, responde: (r) => release(r), falha: (x) => fail(x) };
}

test('catálogo: uma de cada, em laço enquanto espera, no padrão de qualidade e com espaço medido', () => {
  const itens = fullCatalog(read).itens;
  for (const id of IDS) assert.equal(itens.filter((i) => i.id === id).length, 1, id);
  const { animations } = montarAnimacoes(read);
  const room = read('assets/animations/jojo.room.json');
  for (const id of IDS) for (const suf of ['', '~suave', '~exagerado']) {
    const a = animations[`cat_${id}${suf}`];
    assert.equal(!!a.loop, id !== 'transcendeu');
    assert.ok(avaliarAnimacao(a).noPadrao, `cat_${id}${suf}: ${JSON.stringify(avaliarAnimacao(a))}`);
    // Laço sem tranco: o último quadro é igual ao primeiro (menos o relógio da cena).
    if (a.loop) for (const [ch, ks] of Object.entries(a.tracks)) if (ch !== 'pnT') assert.ok(Math.abs(ks[0][1] - ks.at(-1)[1]) < 0.02, `${id}.${ch}`);
  }
  for (const id of IDS) assert.ok(room.anims[`cat_${id}`], `espaço de ${id}`);
  assert.ok(room.anims.cat_pensando.t > 30, 'os pontos cabem em cima da cabeça');
});

test('pensando: três pontos na cabeça até a resposta chegar, por mais que demore, sem o balão "…"', async () => {
  const { e, c, passar, responde } = comCerebro();
  const p = c.chat('me conta uma coisa');
  await passar(2000);
  assert.match(c.behavior.anim, /^cat_pensando/);
  assert.notEqual(c.bubble?.text, '…');
  await passar(20000);
  assert.match(c.behavior.anim, /^cat_pensando/, 'continua pensando');
  responde({ text: 'Pronto.', action: null, tone: 'serio' });
  await flush();
  const r = await p;
  assert.equal(r.text, 'Pronto.');
  assert.doesNotMatch(c.behavior.anim || '', /^cat_(pensando|transcendeu)/, 'para junto com a resposta');
  e.companion.stop();
});

test('internet: fareja, vira do avesso, transcende e a resposta sai quando ele volta', async () => {
  const { e, c, passar, responde } = comCerebro({ pesquisa: true });
  const p = c.chat('me conta uma coisa');
  await passar(3000);
  assert.match(c.behavior.anim, /^cat_pesquisando/);
  responde({ text: 'É a mitocôndria.', linhaFontes: 'Fontes: Wikipédia', action: 'nod', tone: 'serio' });
  await flush();
  assert.match(c.behavior.anim, /^cat_transcendeu/);
  const ultima = () => c.conversations.current().messages.at(-1);
  await passar(TRANSCENDEU_FALA_MS - 300);
  assert.equal(ultima().who, 'user', 'ainda do avesso');
  await passar(400);
  const r = await p;
  assert.match(r.text, /^Transcendi\. É a mitocôndria\. \(Fontes: Wikipédia\)$/);
  assert.equal(ultima().text, r.text);
  assert.match(c.behavior.anim, /^cat_transcendeu/, 'responde flutuando');
  await passar(TRANSCENDEU_MS * 1.4);
  assert.doesNotMatch(c.behavior.anim || '', /^cat_transcendeu/);
  e.companion.stop();
});

test('internet sem resultado, erro e saúde dela: não transcende', async () => {
  for (const caso of ['nada', 'erro', 'saude']) {
    const { e, c, passar, responde, falha } = comCerebro({ pesquisa: true });
    const p = c.chat(caso === 'saude' ? 'meu exame de hemograma deu leucócitos altos' : 'me conta uma coisa');
    await passar(2500);
    if (caso === 'saude') assert.doesNotMatch(c.behavior.anim || '', /^cat_pesquisando/, 'saúde é séria');
    if (caso === 'erro') falha(new Error('caiu'));
    if (caso === 'nada') responde({ text: 'Não achei.', action: null, tone: 'serio' });
    await flush();
    const r = await p;
    assert.doesNotMatch(r.text, /Transcendi/, caso);
    assert.doesNotMatch(c.behavior.anim || '', /^cat_(pensando|pesquisando|transcendeu)/, caso);
    e.companion.stop();
  }
});

test('modo foco: as animações de pensar ficam de fora e ele responde na hora', async () => {
  const { e, c, passar, responde } = comCerebro({ pesquisa: true });
  c.startFocus(25, 'estudo');
  await passar(8000); // a cena de entrada do foco termina antes
  const p = c.chat('me conta uma coisa');
  await passar(2000);
  assert.match(c.behavior.anim, /^cat_(estudarJunto|foco)/);
  responde({ text: 'Achei.', linhaFontes: 'Fontes: Y', action: null, tone: 'serio' });
  await flush();
  assert.equal((await p).text, 'Achei. (Fontes: Y)');
  assert.match(c.behavior.anim, /^cat_(estudarJunto|foco)/);
  e.companion.stop();
});

test('a espera tem teto', () => assert.ok(ESPERA_MAX_MS <= 120e3));

test('na internet ele fica sem roupa nenhuma e sem genitália desenhada', async () => {
  const { animations } = montarAnimacoes(read);
  const { rigComPensar } = await import('../../src/core/pensar.js');
  const rig = rigComPensar(JSON.parse(fs.readFileSync(new URL('../../assets/character/jojo.rig.json', import.meta.url))));
  for (const id of ['shorts', 'shortsDetail', 'sexyLayer', 'nuPartes', 'nuPartesFrente', 'nuPartesDetail']) {
    assert.ok([].concat(rig.groups.find((g) => g.id === id).hideIf).includes('pnNu'), id);
  }
  assert.equal(rig.groups.filter((g) => g.showIf === 'pnNu').length, 3);
  for (const nome of ['cat_pesquisando', 'cat_transcendeu']) assert.ok(animations[nome].tracks.pnNu.every((c) => c[1] === 1), nome);
});
