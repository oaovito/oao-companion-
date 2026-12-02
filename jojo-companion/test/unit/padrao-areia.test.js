// Padrão Areia (pedido do João, 01/12/2026): a qualidade técnica da Areia na praia (30 qps, antecipação,
// assentamento, rosto vivo) vale para todas as animações.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadJSON } from './helpers.js';
import { montarAnimacoes } from '../../src/core/conjunto-animacoes.js';
import { PADRAO_FPS, NOTA_MINIMA, polirTrilha, polirAnimacao, avaliarAnimacao, auditarConjunto, ANIMACOES_RETOCADAS } from '../../src/core/padrao-areia.js';

const ANIMS = montarAnimacoes(loadJSON);

test('padrão Areia: degrau vira transição curta com antecipação e assentamento', () => {
  const keys = polirTrilha('legFR', [[0, 0, 'step'], [0.5, 80, 'step'], [1, 80]], 2000);
  assert.ok(keys.length > 3, 'ganha chaves intermediárias');
  assert.ok(keys.some(([, v]) => v < 0), 'antecipa para o lado contrário');
  assert.ok(keys.some((k) => k[2] === 'back'), 'chega passando um pouco do ponto');
  assert.equal(keys.at(-1)[1], 80, 'assenta no mesmo valor');
});

test('padrão Areia: conjunto inteiro a 30 qps e nota média acima do mínimo', () => {
  assert.equal(ANIMS.style.stepFps, PADRAO_FPS);
  const r = auditarConjunto(ANIMS);
  assert.ok(r.total > 2000);
  assert.ok(r.media >= NOTA_MINIMA, `média ${r.media}`);
  assert.ok(r.abaixo.length / r.total < 0.02, `abaixo do padrão: ${r.abaixo.length}`);
  const cru = loadJSON('assets/animations/jojo.animations.json');
  const antes = avaliarAnimacao(cru.animations.happy, { fpsGlobal: cru.style.stepFps }).nota;
  const depois = avaliarAnimacao(polirAnimacao(structuredClone(cru.animations.happy)), { fpsGlobal: PADRAO_FPS }).nota;
  assert.ok(depois > antes, 'polir melhora a nota');
});

test('padrão Areia: poses que ficavam mortas ganharam atuação à mão e transições sem trilha ficam fora da nota', () => {
  const r = auditarConjunto(ANIMS);
  for (const n of ANIMACOES_RETOCADAS) if (r.notas[n]) assert.ok(r.notas[n].noPadrao, n);
  assert.ok(r.transicoes.includes('sitDown') && r.transicoes.includes('hidden'));
  assert.ok(!r.transicoes.includes('idle'));
});
