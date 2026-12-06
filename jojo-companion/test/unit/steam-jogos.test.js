import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createSteamJogosService, escolherJogo } from '../../src/main/steam-jogos-service.js';
import { FATOR_FONTE } from '../../src/core/loja.js';
import { eventosDaRecompensa } from '../../src/core/missoes-diarias.js';

const balance = JSON.parse(fs.readFileSync(new URL('../../assets/catalog/darkest-dungeon.json', import.meta.url))).balance;
function env({ ligado = true } = {}) {
  let now = Date.parse('2026-12-06T15:00Z'), mono = 1000; const rewards = [], ids = new Set();
  const companion = { suspended: false, progress: { clockHealthy: () => true, st: { rewards: { history: [] } },
    award: r => { if (ids.has(r.id)) return { duplicate: true }; ids.add(r.id); rewards.push(r); return { ...r }; } } };
  const nomes = { 774361: 'Blasphemous', 1145360: 'Hades' };
  const svc = createSteamJogosService({ balance, companion, store: { get: () => ({ darkestAtivo: ligado }) }, save: () => {},
    nomeDoJogo: id => nomes[id] || null, relogio: { now: () => now, monotonic: () => mono, zone: () => 'America/Sao_Paulo' } });
  const amostra = (jogos) => ({ known: true, steamRunning: true, games: jogos });
  const jogar = (ms, jogos) => { svc.observe(amostra(jogos), 0); for (let n = 0; n < ms; n += 1000) { mono += 1000; now += 1000; svc.observe(amostra(jogos), 0); } };
  return { svc, rewards, jogar };
}
const blasphemous = { appId: '774361', processKey: '42:1:2', active: true };

test('Steam (relato 06/12): Blasphemous e qualquer outro jogo da Steam contam tempo e XP', () => {
  const e = env(); e.jogar(61000, [blasphemous]);
  const s = e.svc.snapshot();
  assert.equal(s.sessions, 1); assert.equal(s.jogo, 'Blasphemous'); assert.ok(s.todayMs >= 60000);
  assert.deepEqual(e.rewards.map(r => r.source), ['steam', 'steam']);
  assert.ok(e.rewards.every(r => r.id.startsWith('steam:')));
  assert.match(e.rewards[0].label, /Blasphemous/);
  assert.equal(FATOR_FONTE.steam, 0.3, 'rende JOJOcoins como o Darkest');
  assert.deepEqual(eventosDaRecompensa({ source: 'steam', amount: 15 }), ['jogoSteam'], 'missão diária de jogo da Steam');
});

test('Steam: segundo plano, Darkest (contado à parte), desligado e detector desconhecido não contam', () => {
  const e = env(); e.jogar(70000, [{ ...blasphemous, active: false }]);
  assert.equal(e.svc.snapshot().activeMs, 0); assert.equal(e.svc.snapshot().running, true);
  e.jogar(70000, [{ appId: '262060', processKey: '9:1:1', active: true }]);
  assert.equal(e.svc.snapshot().activeMs, 0, 'Darkest Dungeon continua no registro próprio');
  e.svc.observe({ known: false, reason: 'inventory_unavailable' }, 0);
  assert.equal(e.svc.snapshot().detection.known, false);
  const off = env({ ligado: false }); off.jogar(70000, [blasphemous]);
  assert.equal(off.svc.snapshot().activeMs, 0); assert.equal(off.rewards.length, 0);
});

test('Steam: escolhe o jogo em primeiro plano e ignora o Darkest', () => {
  assert.equal(escolherJogo({ known: true, games: [{ appId: '1', processKey: 'a', active: false }, { appId: '2', processKey: 'b', active: true }] }).appId, '2');
  assert.equal(escolherJogo({ known: true, games: [{ appId: '262060', processKey: 'd', active: true }] }).running, false);
  assert.equal(escolherJogo(null).known, false);
});
