// Bugs relatados pela Emanuele em 29/11/2026 (via João): hidratação, Monster branco,
// escolha numerada do /anime, conquista de obra longa e resposta a reclamação no personagem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Progress } from '../../src/core/catalog/antitedio.js';
import { Rpg } from '../../src/core/rpg/motor.js';
import { Needs, emptyNeeds } from '../../src/core/needs.js';
import { loadJSON, seededRng } from './helpers.js';

const PROG = loadJSON('assets/catalog/progressao.json');
const foods = loadJSON('assets/catalog/foods.json').foods;
const balance = loadJSON('assets/catalog/needs-balance.json');
const DIA = Date.UTC(2026, 10, 29, 15, 0);

test('hidratação: de barriga cheia toda bebida do cardápio ainda entra; comida espera', () => {
  const n = new Needs({ state: emptyNeeds(), balance, foods, award: () => ({ amount: 1 }), now: () => DIA });
  const bebidas = foods.filter((f) => f.bebida);
  assert.ok(bebidas.length >= 18);
  for (const b of bebidas) { n.st.hunger = 100; assert.equal(n.feed(b.id).fed, true, b.id); }
  n.st.hunger = 100;
  assert.equal(n.feed('sushi').fed, false);
});

test('hidratação: bebidas seguidas hidratam todas, mesmo dentro do intervalo antifraude', () => {
  let t = DIA;
  const progress = new Progress({ data: PROG, state: { xp: 0, escalaXp: PROG.escalaXp }, now: () => t, wallNow: () => t, monotonicNow: () => t, rng: seededRng(3) });
  const rpg = new Rpg({ save: () => {}, award: (r) => progress.award(r), creditar: () => ({ ok: true, creditado: 0 }), nivel: () => progress.nivel, xpTotal: () => progress.st.xp, threshold: (k) => progress.threshold(k), now: () => t, rng: seededRng(3), clockHealthy: () => true });
  rpg.st.vida.sede = 5;
  for (const id of ['agua', 'aguaCoco', 'isotonico', 'sucoLaranja']) {
    const antes = rpg.st.vida.sede;
    rpg.evento('comida', 1, { comida: id });
    assert.ok(rpg.st.vida.sede > antes || rpg.st.vida.sede === 100, `${id}: ${antes} → ${rpg.st.vida.sede}`);
    t += 2000; // 2 s depois: dentro do intervalo de 20 s
  }
  assert.equal(rpg.st.vida.sede, 100);
  assert.equal(rpg.st.contasDia.c.comida, 1, 'o ganho (contadores, missões) continua limitado');
});

test('reclamação no Procon: responde no personagem, só o João manda nele', async (t) => {
  const { makeEnv, chatAdv } = await import('./helpers.js');
  const e = makeEnv({ settings: { speechFrequency: 'off' } });
  t.after(() => e.companion.stop());
  e.companion.start(); e.clock.advance(2000);
  const r = await chatAdv(e, 'vou reclamar no procon do recife. Você não está contabilizando meus jojo' + ' coins'); // grafia dela, separada para o teste da moeda
  assert.match(r.text, /Procon do Recife/);
  assert.match(r.text, /João/);
  assert.match(r.text, /poder sobre mim|manda/);
  assert.doesNotMatch(r.text, /digno|absurdo/i);
});

test('reclamação: órgãos, lugar com acento e o que não é ameaça ao JoJo', async () => {
  const { ameacaAutoridade } = await import('../../src/core/identidade.js');
  assert.equal(ameacaAutoridade('vou no procon de são paulo, jojo').orgao, 'Procon de São Paulo');
  assert.equal(ameacaAutoridade('vou te denunciar pro procon de jaboatão dos guararapes').orgao, 'Procon de Jaboatão dos Guararapes');
  assert.equal(ameacaAutoridade('vou abrir reclamação no reclame aqui contra você').orgao, 'Reclame Aqui');
  assert.equal(ameacaAutoridade('vou te processar').orgao, 'Justiça');
  for (const t of ['vou chamar a polícia, ele me bateu', 'o procon do recife multou a loja que eu trabalho ontem por causa de um produto vencido', 'vai tomar no cu', 'o que é o procon']) assert.equal(ameacaAutoridade(t), null, t);
});
