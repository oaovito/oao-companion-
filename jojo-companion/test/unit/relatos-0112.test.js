// Relatos da Emanuele (01/12/2026): "a interface de equipar e tirar artefatos não está
// funcionando" e "alguns animes não estão contabilizando as JOJOcoins".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeEnv, loadJSON } from './helpers.js';
import { createNeedsService } from '../../src/main/needs-service.js';
import { createRpgService } from '../../src/main/rpg-service.js';
import { ARTEFATOS } from '../../src/core/rpg/mundo.js';
import { mediaSegura } from '../../src/core/anime-calendario.js';
import { AcompanhamentoAnime, validarAnimes } from '../../src/core/anime-acompanhamento.js';
import { RegistroPacotes } from '../../src/core/anime-pacotes.js';
import { RECOMPENSA } from '../../src/core/anime-recompensas.js';
import { Loja, LOJA_LIMITES } from '../../src/core/loja.js';

const MIN = 60e3, D = 86400e3;
const T0 = Date.UTC(2026, 11, 1, 12, 0);
const AJUSTES = { iaAtivo: false, webSearch: false, speechFrequency: 'off', ambienteFrequencia: 'desligado' };

function rpgNoApp(t) {
  const e = makeEnv({ settings: AJUSTES });
  t.after(() => { e.companion.stop(); e.store.flush(); e.personality.flush(); fs.rmSync(e.dir, { recursive: true, force: true }); });
  e.companion.start(); e.clock.advance(2000);
  const ipc = {}; const ipcMain = { handle: (k, fn) => { ipc[k] = fn; }, removeHandler: (k) => { delete ipc[k]; } };
  const needs = createNeedsService({ userData: e.dir, companion: e.companion, store: e.store, foods: loadJSON('assets/catalog/foods.json').foods, balance: loadJSON('assets/catalog/needs-balance.json'), ipcMain, fromApp: () => true, fromOverlay: () => false, notify: () => {}, log: () => {} });
  const svc = createRpgService({ userData: e.dir, companion: e.companion, needsService: needs, ipcMain, fromApp: () => true, notify: () => {}, log: () => {}, rng: () => 0.5 });
  const pedir = (q) => ipc['rpg:request']({}, q);
  return { ...e, svc, pedir };
}

test('artefatos: com os espaços cheios, "Equipar" troca pelo mais antigo e diz o que mudou', (t) => {
  const e = rpgNoApp(t);
  const ids = ARTEFATOS.slice(0, 4).map((a) => a.id);
  e.svc.rpg.mutar(() => { for (const id of ids) e.svc.rpg._ganharArtefato(id, {}); });
  const slots = e.pedir({ action: 'snapshot' }).rpg.slots;
  assert.equal(slots, 2);
  assert.deepEqual(e.svc.rpg.st.equipados, ids.slice(0, 2), 'os dois primeiros entram sozinhos');
  // Antes: "Espaços cheios" aparecia só no topo da tela e o clique parecia não fazer nada.
  let r = e.pedir({ action: 'equipar', id: ids[2] });
  assert.equal(r.result.ok, true);
  assert.match(r.result.texto, new RegExp(`${ARTEFATOS[2].nome} equipado no lugar de ${ARTEFATOS[0].nome}`));
  assert.deepEqual(e.svc.rpg.st.equipados, [ids[1], ids[2]]);
  assert.deepEqual(r.rpg.artefatos.filter((a) => a.equipado).map((a) => a.id).sort(), [ids[1], ids[2]].sort());
  r = e.pedir({ action: 'desequipar', id: ids[1] });
  assert.equal(r.result.ok, true);
  assert.match(r.result.texto, /guardado/);
  r = e.pedir({ action: 'equipar', id: ids[3] });
  assert.equal(r.result.texto, `${ARTEFATOS[3].nome} equipado.`);
  assert.deepEqual(e.svc.rpg.st.equipados, [ids[2], ids[3]]);
  r = e.pedir({ action: 'equipar', id: ids[3] });
  assert.equal(r.result.ok, false);
  assert.match(r.result.motivo, /já está equipado/);
});

test('artefatos: espaço a menos (troca de especialização) tira o excedente', (t) => {
  const e = rpgNoApp(t);
  const ids = ARTEFATOS.slice(0, 3).map((a) => a.id);
  e.svc.rpg.mutar(() => { for (const id of ids) e.svc.rpg._ganharArtefato(id, {}); e.svc.rpg.st.equipados = [...ids]; });
  e.svc.rpg.mutar(() => e.svc.rpg._ajustarEquipados());
  assert.deepEqual(e.svc.rpg.st.equipados, ids.slice(0, 2));
});

// ---------------------------------------------------------------- animes

const midia = (id, titulo, extra = {}) => mediaSegura({ id, title: { romaji: titulo, english: titulo }, format: 'TV', status: 'FINISHED', episodes: 12, duration: 24, genres: ['Action'], coverImage: { color: '#b71c1c' }, externalLinks: [], tags: [], nextAiringEpisode: null, ...extra });

function animeNoApp() {
  const e = makeEnv({ settings: { speechFrequency: 'off' }, profile: { lembreteComida: { ativo: false }, lembreteTreino: { ativo: false } } });
  e.companion.start(); e.clock.advance(3000);
  const agora = () => T0 + e.clock.now();
  const acomp = new AcompanhamentoAnime({ now: agora, mono: () => e.clock.now() });
  const registro = new RegistroPacotes({ visuais: () => [], catalogo: {}, salvar: () => {} });
  e.companion.loja = new Loja({ now: agora });
  e.companion.animeConectar({ acomp, registro });
  return { ...e, acomp, agora };
}

test('animes: "Já assisti" com o cronômetro do mesmo episódio ligado rende (antes interrompia sem JOJOcoins)', () => {
  const ac = new AcompanhamentoAnime({ now: () => T0, mono: () => 0 });
  ac.seguir(midia(1, 'Frieren'));
  assert.equal(ac.iniciarSessao({ anime: 1, episodio: 1 }).ok, true);
  const r = ac.registrarManual({ anime: 1, episodio: 1 });
  assert.equal(r.ok, true);
  assert.equal(r.registro.moedasBase, RECOMPENSA.convencional);
  assert.equal(ac.st.sessao, null);
});

test('animes: o episódio conta com o calendário desligado e mesmo se os alertas falharem', () => {
  for (const caso of ['desligado', 'alertaQuebrado']) {
    const e = animeNoApp();
    try {
      e.acomp.seguir(midia(2, 'Dandadan'));
      if (caso === 'desligado') e.store.update({ animeAtivo: false });
      else e.acomp.devidos = () => { throw new Error('anime com dado estranho'); };
      assert.equal(e.acomp.iniciarSessao({ anime: 2, episodio: 1 }).ok, true);
      e.clock.advance(24 * MIN);
      const r = e.acomp.concluirSessao();
      assert.equal(r.ok, true, caso);
      e.companion._animeRecompensar(r);
      assert.equal(e.companion.loja.st.saldo, RECOMPENSA.convencional + RECOMPENSA.primeiroEp + 20 /* conquista do 1º episódio */, caso);
    } finally { e.companion.stop(); }
  }
});

test('animes: episódio corrigido e registrado de novo volta a render (id de crédito novo)', () => {
  let agora = T0;
  const ac = new AcompanhamentoAnime({ now: () => agora, mono: () => 0 });
  const loja = new Loja({ now: () => agora });
  ac.seguir(midia(3, 'Sakamoto Days'));
  ac.registrarManual({ anime: 3, episodio: 1 });
  ac.registrarManual({ anime: 3, episodio: 2 });
  ac.drenarCreditos((c) => loja.creditar(c));
  const antes = loja.st.saldo;
  const h = ac.st.historico.find((x) => x.episodio === 2);
  for (const x of ac.corrigir(h.id).estornos) loja.estornar(x);
  assert.equal(loja.st.saldo, antes - RECOMPENSA.convencional);
  agora += 10 * MIN;
  const r = ac.registrarManual({ anime: 3, episodio: 2 });
  assert.equal(r.registro.moedasBase, RECOMPENSA.convencional);
  const feitos = ac.drenarCreditos((c) => loja.creditar(c));
  assert.equal(feitos[0].id, 'anime:ep:3:2:v1');
  assert.equal(feitos[0].creditado, RECOMPENSA.convencional, 'a carteira não acha que é repetido');
  assert.equal(loja.st.saldo, antes);
  // O estado com as correções passa na validação ao reabrir.
  assert.deepEqual(validarAnimes(JSON.parse(JSON.stringify(ac.st))).correcoes, { 'ep:3:2': 1 });
});

test('animes: com o Ímã ligado perto do teto do dia, a sobra espera na fila em vez de sumir', () => {
  const e = animeNoApp();
  try {
    const loja = e.companion.loja;
    loja.st.dia = { dia: loja.dia(e.agora()), ganho: LOJA_LIMITES.tetoDia - 10 };
    loja.st.buffs.push({ id: 'lp05', mod: 'moedas', valor: 1.25, ate: e.agora() + 3 * 3600e3 });
    e.acomp.seguir(midia(4, 'Kaiju No. 8'));
    const r = e.acomp.registrarManual({ anime: 4, episodio: 1 });
    e.companion._animeRecompensar(r);
    assert.equal(loja.st.dia.ganho, LOJA_LIMITES.tetoDia, 'enche o teto de hoje');
    const naFila = e.acomp.st.outbox.reduce((t, c) => t + c.valor, 0);
    // Os 10 que cabiam vieram de 8 de base × 1,25; o resto da base inteiro espera (antes 10 de
    // base viravam 12,5 cortados em 10 e o bônus do Ímã sumia).
    assert.equal(naFila, RECOMPENSA.convencional + RECOMPENSA.primeiroEp + 20 - 8, 'o resto ficou na fila para amanhã');
    // Dia seguinte: o que esperava entra.
    e.clock.advance(D);
    e.companion._animeDrenar();
    assert.equal(e.acomp.st.outbox.length, 0);
  } finally { e.companion.stop(); }
});
