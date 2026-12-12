// Relato de 12/12/2026 (print da Emanuele): "bebi água" → "alonguei" → JoJo pergunta "Energia de 1 a 5"
// → ela responde "2" → o JoJo ignorou a resposta e disse "você está se alongando de novo? Que desperdício
// de tempo". Causas: a resposta só era ligada à pergunta por 15 min e só em memória (reabrir/atualizar
// perdia), vinha depois de vários outros caminhos, o modelo recebia "2" sem a pergunta, e nada recusava
// fala que inventa o que ela está fazendo a partir de assunto velho.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeEnv, chatAdv } from './helpers.js';
import { DialogueEngine } from '../../src/core/dialogue/engine.js';
import { LlmProvider } from '../../src/core/dialogue/llm-provider.js';
import { historicoRelevante, erroDeCoerencia, limparResposta, respostaAncorada } from '../../src/core/dialogue/coherence.js';
import { PERSONALITY_DEFAULTS } from '../../src/core/personality.js';

const INVENTADA = 'Manu, você está se alongando de novo? Que desperdício de tempo, mas eu gosto de ver você se movimentar.';
const HIST = [
  { role: 'user', text: 'bebi água' }, { role: 'assistant', text: 'Boa. Hidratação é treino.' },
  { role: 'user', text: 'alonguei' }, { role: 'assistant', text: 'Isso. Corpo agradece.' },
  { role: 'assistant', text: 'Como você tá hoje, Emanuele? Energia de 1 a 5. Sem mentir pra mim.' },
];

function started() {
  const e = makeEnv({ profile: { lembreteComida: { ativo: false }, lembreteTreino: { ativo: false } } });
  e.companion.start();
  e.clock.advance(3000);
  e.companion.reminders.apply({ tipo: 'agua', ativo: false });
  e.companion.enterInteraction('test');
  return e;
}

/** Modelo falso que responde como no print: se chegar nele, o teste vê. */
function modeloDoPrint(e) {
  const chamadas = [];
  e.companion.dialogue.llm = {
    getConfig: () => ({ ativo: true }), labelNow: 'teste', isAvailable: async () => true,
    reply: async (req) => { chamadas.push(req); return { text: INVENTADA, action: 'judge' }; },
  };
  return chamadas;
}

test('print de 12/12: "2" depois da pergunta de energia é a resposta do check-in, nunca o modelo', async () => {
  const e = started();
  const chamadas = modeloDoPrint(e);
  await chatAdv(e, 'bebi água');
  await chatAdv(e, 'alonguei');
  e.companion.askCheckin(new Date());
  const r = await chatAdv(e, '2');
  assert.equal(r.intent, 'checkin', JSON.stringify(r));
  assert.match(r.text, /\b2\b/);
  assert.doesNotMatch(r.text, /along|desperd/i);
  assert.equal(e.companion.progress.st.checkin.energia, 2);
  assert.equal(chamadas.length, 0, 'a resposta nunca vai ao modelo');
  const conversa = e.companion.conversations.current().messages.map((m) => m.text);
  assert.ok(!conversa.some((t) => /alongando de novo/.test(t)), conversa.join(' | '));
});

test('a pergunta pendente é salva: depois de reabrir/atualizar, a próxima mensagem ainda é a resposta', async () => {
  const a = started();
  a.companion.askCheckin(new Date());
  const salvo = structuredClone(a.companion.progress.st.checkin);
  assert.ok(salvo.aguardando, 'aguardando fica no progresso salvo, não em memória');
  const b = started();
  modeloDoPrint(b);
  b.companion.progress.st.checkin = salvo;
  const r = await chatAdv(b, '2');
  assert.equal(r.intent, 'checkin');
  assert.equal(b.companion.progress.st.checkin.energia, 2);
});

test('a resposta vem antes dos outros caminhos, mas socorro e cuidado continuam na frente', async () => {
  const e = started();
  e.companion.askCheckin(new Date());
  const r = await chatAdv(e, 'tô muito triste, chorando');
  assert.notEqual(r.intent, 'checkin');
  assert.equal(e.companion.progress.st.checkin.energia, null);
  assert.equal(e.companion.progress.st.checkin.aguardando, null, 'a pergunta deixa de esperar');
});

test('número solto sem pergunta antes: ele pergunta do que se trata, sem inventar assunto', async () => {
  assert.match(respostaAncorada('2', HIST.slice(0, 4)).text, /^2 o quê\?/);
  assert.equal(respostaAncorada('2', HIST), null, 'com a pergunta dele logo antes, o número é resposta');
  const e = started();
  const chamadas = modeloDoPrint(e);
  await chatAdv(e, 'alonguei');
  const r = await chatAdv(e, '2');
  assert.match(r.text, /2 o quê\?/);
  assert.equal(chamadas.length, 0);
});

test('modelo: resposta curta recebe só a pergunta dele como contexto e a ordem de responder a ela', async () => {
  assert.deepEqual(historicoRelevante('2', HIST), [HIST.at(-1)], 'assunto velho ("alonguei") não entra');
  const calls = [];
  const provider = new LlmProvider({
    fetch: async (_, options) => { calls.push(JSON.parse(options.body)); return { ok: true, text: async () => JSON.stringify({ message: { content: 'Energia 2. Hoje eu pego leve.' } }) }; },
    getConfig: () => ({ ativo: true, provedor: 'ollama' }), getProfile: () => PERSONALITY_DEFAULTS, baseOverride: 'http://127.0.0.1:1',
  });
  await provider.reply({ text: '2', history: [...HIST, { role: 'user', text: '2' }] });
  const msgs = calls[0].messages;
  assert.match(msgs[0].content, /She is answering your previous question \("Como você tá hoje, Emanuele\? Energia de 1 a 5/);
  assert.ok(!msgs.some((m) => /alonguei|Corpo agradece/.test(m.content)), JSON.stringify(msgs));
  assert.equal(msgs.at(-1).content, '2');
});

test('guarda: fala que inventa o que ela está fazendo ou chama hábito saudável de perda de tempo é recusada', async () => {
  assert.equal(erroDeCoerencia('2', INVENTADA, HIST), 'inventou o que ela está fazendo');
  assert.equal(erroDeCoerencia('2', limparResposta('2', INVENTADA, { history: HIST }), HIST), 'desdenhou de hábito saudável dela');
  // O que ela disse agora, ou respondeu à pergunta dele, pode ser citado.
  assert.equal(erroDeCoerencia('alonguei', 'Você alongou? Ótimo, corpo agradece.', []), null);
  assert.equal(erroDeCoerencia('sim', 'Você treinou, boa. Amanhã mais.', [{ role: 'assistant', text: 'Já treinou hoje?' }]), null);
  assert.equal(erroDeCoerencia('2', 'Energia 2? Hoje eu pego leve com você.', HIST), null);
  // Bronca do JoJo mandando treinar continua valendo.
  assert.equal(erroDeCoerencia('to jogando lol', 'Que perda de tempo, vai treinar.', []), null);
  // No motor: as três gerações inventando caem na fala programada, nunca na inventada.
  const engine = new DialogueEngine({ llm: { getConfig: () => ({ ativo: true }), isAvailable: async () => true, reply: async () => ({ text: INVENTADA, action: 'judge' }) } });
  const out = await engine.reply('2', { history: HIST });
  assert.doesNotMatch(out.text, /along|desperd/i, out.text);
});

test('revisão do run 49016819151/3: palavra dele não vira fala dela e "pequena" não é vocativo com ela', () => {
  const h = [{ role: 'user', text: 'Minha cor preferida é verde.' }, { role: 'assistant', text: 'Verde, é? Um tom interessante, Manu. Sua cor favorita tem bom gosto.' }];
  const q = 'Qual cor eu acabei de dizer que prefiro?';
  assert.equal(erroDeCoerencia(q, 'Você disse que a cor verde é interessante, Manu.', h), 'atribuiu a ela uma palavra dele');
  assert.equal(erroDeCoerencia(q, 'Você disse que a sua cor favorita é verde, Manu.', h), null, 'favorita = preferida');
  assert.equal(erroDeCoerencia(q, 'Você disse verde, Emanuele.', h), null);
  assert.equal(limparResposta('Só quero conversar, sem piada agora.', 'Fale, então. O que te aflige, pequena?'), 'Fale, então. O que te aflige?');
});

test('run 49025652576: o resto da frase depois do "você disse" não conta como fala dela', () => {
  const h = [{ role: 'user', text: 'Minha cor preferida é verde.' }, { role: 'assistant', text: 'Verde, é? Não se preocupe, Emanuele, ótima escolha.' }];
  const q = 'Qual cor eu acabei de dizer que prefiro?';
  assert.equal(erroDeCoerencia(q, 'Você disse que sua cor preferida é verde, Emanuele. Não precisa se preocupar com isso.', h), null);
  assert.equal(erroDeCoerencia(q, 'Você disse verde. Não se preocupe, eu lembro de tudo.', h), null);
  assert.equal(erroDeCoerencia(q, 'Você disse que verde é uma ótima escolha.', h), 'atribuiu a ela uma palavra dele');
});
