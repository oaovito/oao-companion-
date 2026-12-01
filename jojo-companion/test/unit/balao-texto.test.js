// Texto do balão nunca cortado: resposta do modelo fechada na frase, medida de
// reserva com folga, balão que cresce quando o texto sobra e tempo de leitura.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeEnv } from './helpers.js';
import { fecharFrase, limitarTexto, normalizeReply } from '../../src/core/dialogue/provider.js';
import { readNdjson } from '../../src/core/dialogue/llm-provider.js';
import { estimateBubble } from '../../src/core/layout.js';
import { readingTimeMs } from '../../src/core/phrases.js';

async function pump(e, n = 12) {
  for (let i = 0; i < n; i++) await Promise.resolve();
}

test('resposta que parou no limite de tokens termina na última frase completa', () => {
  assert.equal(fecharFrase('Treina. Agora vai e faz o'), 'Treina.');
  assert.equal(fecharFrase('Oi, Manu. Bebe água,'), 'Oi, Manu.');
  assert.equal(fecharFrase('Faz isso agora!'), 'Faz isso agora!');
  assert.equal(fecharFrase('sem ponto nenhum aqui'), 'sem ponto nenhum…');
  assert.equal(limitarTexto('Frase um. Frase dois longa demais', 20), 'Frase um.');
  const longo = `${'Explicação completa. '.repeat(70)}fim sem ponto`;
  const r = normalizeReply({ text: longo });
  assert.ok(r.text.length <= 1200 && r.text.endsWith('.'));
});

test('streaming do Ollama marca quando o modelo parou por limite de tokens', async () => {
  const info = {};
  const res = { text: async () => '{"message":{"content":"Bebe água. E"}}\n{"done":true,"done_reason":"length"}\n' };
  assert.equal(await readNdjson(res, () => {}, info), 'Bebe água. E');
  assert.equal(info.cortada, true);
  const ok = {};
  await readNdjson({ text: async () => '{"message":{"content":"Oi"}}\n{"done":true,"done_reason":"stop"}\n' }, () => {}, ok);
  assert.equal(ok.cortada, undefined);
});

test('medida de reserva do balão conta quebras de linha e não fica menor que o texto', () => {
  const uma = estimateBubble({ text: 'Bebe água.' });
  const quatro = estimateBubble({ text: 'a\nb\nc\nd' });
  assert.ok(quatro.height >= uma.height + 55, 'cada linha conta');
  const cheia = estimateBubble({ text: 'x '.repeat(130) });
  assert.equal(cheia.width, 260);
  assert.ok(cheia.height >= 200, `260 letras precisam de ~9 linhas (${cheia.height})`);
  assert.ok(estimateBubble({ text: 'x'.repeat(2000), longo: true }).height <= 240);
});

test('balão cresce quando o overlay vê o texto sobrando', async () => {
  const e = makeEnv(); e.companion.start(); e.env.cursor = { x: 5, y: 5 }; e.clock.advance(2000);
  e.companion.say('Uma fala qualquer que precisa caber inteira.');
  await pump(e);
  const b = e.companion.bubble;
  assert.ok(b);
  const antes = { ...b.size };
  assert.equal(e.companion.ajustarBalao('outro texto', { width: 300, height: 300 }), false, 'só a fala atual');
  assert.equal(e.companion.ajustarBalao(b.text, { width: antes.width, height: antes.height }), false, 'já cabe');
  assert.equal(e.companion.ajustarBalao(b.text, { width: NaN, height: 10 }), false);
  assert.equal(e.companion.ajustarBalao(b.text, { width: antes.width, height: antes.height + 40 }), true);
  assert.equal(e.companion.bubble.size.height, antes.height + 40);
  assert.equal(e.companion.bubbleRect.height, antes.height + 40, 'layout refeito com o tamanho novo');
  assert.equal(e.companion.bubble.until, b.until, 'tempo da fala não muda');
});

test('fala de até 260 letras fica tempo suficiente para ler', () => {
  assert.ok(readingTimeMs('x'.repeat(200)) >= 12000);
  assert.ok(readingTimeMs('x'.repeat(1000)) <= 16000);
});
