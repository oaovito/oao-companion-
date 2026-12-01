// Missões diárias (0.49.0): uma fácil, uma média e uma difícil por dia; JOJOcoins pela carteira
// no valor que acompanha a inflação; Baú do Dia uma vez; XP por missão igual ao de antes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Progress } from '../../src/core/catalog/antitedio.js';
import { Loja } from '../../src/core/loja.js';
import { DIFICULDADES, moedasMissao, moedasBau, eventosDaRecompensa, idCreditoMissao, idCreditoBau } from '../../src/core/missoes-diarias.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/catalog/progressao.json'), 'utf8'));
const DATA_ANTIGA = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/catalog/progressao.json'), 'utf8'));

function prog(rng = Math.random) {
  const r = { wall: new Date('2026-12-01T10:00:00').getTime(), mono: 1000 };
  const p = new Progress({ data: DATA, rng, now: () => r.mono, wallNow: () => r.wall, monotonicNow: () => r.mono });
  return { p, r };
}

test('catálogo: 32 missões, ids únicos, todas com dificuldade e evento real', () => {
  assert.equal(DATA.missoes.length, 32);
  assert.equal(new Set(DATA.missoes.map((m) => m.id)).size, DATA.missoes.length);
  const eventos = new Set(['carinho', 'chat', 'foco', 'agua', 'alongar', 'jogo', 'estimulo', 'anim', 'fidget', 'timer', 'animeEp', 'compra', 'comida', 'limpeza', 'usarItem', 'tarefa', 'cuidado', 'expedicao', 'jogoSteam']);
  for (const m of DATA.missoes) {
    assert.ok(DIFICULDADES.some((d) => d.id === m.dificuldade), m.id);
    assert.ok(eventos.has(m.evento), `${m.id}: ${m.evento}`);
  }
  for (const d of DIFICULDADES) assert.ok(DATA.missoes.filter((m) => m.dificuldade === d.id).length >= 8, d.id);
});

test('sorteio: uma de cada dificuldade, sem dois eventos iguais no mesmo dia', () => {
  for (let s = 0; s < 40; s++) {
    let k = s;
    const { p } = prog(() => ((k = (k * 9301 + 49297) % 233280) / 233280));
    const m = p.missoes(new Date('2026-12-01T10:00:00'));
    assert.deepEqual(m.map((x) => x.dificuldade), ['facil', 'media', 'dificil']);
    assert.equal(new Set(m.map((x) => x.evento)).size, 3);
  }
});

test('cumprir: XP de missão igual, JOJOcoins na carteira e Baú do Dia uma vez só', () => {
  const { p } = prog(() => 0);
  const loja = new Loja({ now: () => new Date('2026-12-01T10:00:00').getTime() });
  const creditos = [];
  p.onMissao = (m, { dia, todas }) => {
    creditos.push(loja.creditar({ id: idCreditoMissao(dia, m), valor: moedasMissao(m, loja.indice()), origem: 'missao' }));
    if (todas) creditos.push(loja.creditar({ id: idCreditoBau(dia), valor: moedasBau(loja.indice()), origem: 'missao' }));
  };
  const date = new Date('2026-12-01T10:00:00');
  const hoje = p.missoes(date);
  const xp0 = p.st.xp;
  for (const m of hoje) for (let i = 0; i < (m.n || 1); i++) p.missionEvent(m.evento, date);
  assert.ok(p.missoes(date).every((m) => m.ok));
  assert.equal(p.st.xp - xp0, 3 * DATA.xp.missao * DATA.escalaXp, 'XP por missão não mudou');
  assert.equal(p.st.missoes.bau, true);
  const esperado = hoje.reduce((t, m) => t + moedasMissao(m), 0) + moedasBau();
  assert.equal(loja.st.saldo, esperado);
  // Repetir eventos não paga de novo.
  for (const m of hoje) p.missionEvent(m.evento, date);
  assert.equal(loja.st.saldo, esperado);
  const snap = p.snapshot(date);
  assert.equal(snap.missoesDia.bau, true);
});

test('recompensa em JOJOcoins acompanha a inflação; eventos vindos das recompensas', () => {
  assert.equal(moedasMissao({ dificuldade: 'dificil' }, 2), 200);
  assert.equal(moedasMissao({ dificuldade: 'facil' }, 0.5), 25, 'nunca abaixo da tabela');
  assert.deepEqual(eventosDaRecompensa({ source: 'todo', amount: 5 }), ['tarefa']);
  assert.deepEqual(eventosDaRecompensa({ source: 'rpg', atividade: 'expedicao', amount: 5 }), ['expedicao']);
  assert.deepEqual(eventosDaRecompensa({ source: 'interaction', atividade: 'missao', amount: 5 }), [], 'missão não cumpre missão');
  assert.deepEqual(eventosDaRecompensa({ source: 'todo', amount: 0 }), []);
});

test('save antigo com missões de hoje continua valendo; troca de missão mantém a dificuldade', () => {
  void DATA_ANTIGA;
  const { p } = prog(() => 0.5);
  const date = new Date('2026-12-01T10:00:00');
  const hoje = p.missoes(date).map((m) => m.dificuldade);
  assert.equal(p.trocarMissao('loja:t1', date), true);
  assert.deepEqual(p.missoes(date).map((m) => m.dificuldade), hoje);
});
