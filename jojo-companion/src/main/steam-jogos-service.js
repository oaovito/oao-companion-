// Outros jogos da Steam (0.49.1, relato da usuária em 06/12: "não tá contabilizando os outros jogos que abro
// na Steam, como Blasphemous"). Antes só o Darkest Dungeon (AppID 262060) contava tempo e XP; agora qualquer
// jogo identificado no inventário local da Steam conta pelo mesmo registro honesto: só primeiro plano, sem
// inatividade prolongada, sessão válida depois de 1 minuto, teto diário próprio e ids `steam:` idempotentes.
import path from 'node:path';
import { AtomicState } from '../core/atomic-state.js';
import { DarkestDungeon, validateDarkest, emptyDarkest } from '../core/darkest-dungeon.js';

export const DARKEST_APP_ID = '262060';

/** Escolhe o jogo da amostra do detector: o de primeiro plano, senão o primeiro em execução (sem o Darkest). */
export function escolherJogo(sample) {
  if (!sample || sample.known === false) return { known: false, reason: sample?.reason || 'detector_unavailable' };
  const jogos = (Array.isArray(sample.games) ? sample.games : []).filter((g) => g && g.appId !== DARKEST_APP_ID && typeof g.processKey === 'string');
  const jogo = jogos.find((g) => g.active) || jogos[0] || null;
  return { known: true, running: !!jogo, active: !!jogo?.active, processKey: jogo?.processKey || null, appId: jogo?.appId || null, checkedAt: sample.checkedAt || null };
}

export function createSteamJogosService({ userData, balance, companion, store, nomeDoJogo = () => null, notify = () => {}, log = () => {}, state = null, save = null, relogio = {} }) {
  const disk = save ? null : new AtomicState(path.join(userData, 'steam-jogos.json'), { validate: validateDarkest, defaults: emptyDarkest, log });
  let atual = null, lastNotify = 0, lastError = 0;
  const nome = () => (atual?.appId && nomeDoJogo(atual.appId)) || 'jogo da Steam';
  const model = new DarkestDungeon({
    ...relogio, state: state || disk?.load() || emptyDarkest(), balance, prefixo: 'steam', fonte: 'steam', nomeJogo: nome,
    save: save || ((s) => disk.write(s)),
    award: (reward) => {
      const result = companion.progress.award(reward); lastNotify = 0;
      const previous = result.duplicate && companion.progress.st.rewards?.history.find((event) => event.id === reward.id);
      return { ...result, levelUp: result.levelUp || previous?.levelUp };
    },
  });
  model.changed = () => { if (Date.now() - lastNotify >= 5000) { lastNotify = Date.now(); notify(); } };

  function observe(sample, idleSeconds) {
    try {
      const escolha = escolherJogo(sample);
      // A sessão continua com o nome do jogo que a abriu; troca de jogo fecha uma e abre outra.
      if (escolha.known && escolha.running && (escolha.active || !atual)) atual = { appId: escolha.appId, processKey: escolha.processKey };
      const ligado = store.get().darkestAtivo !== false;
      const previous = [model.running, model.active, model.detection?.known].join();
      model.observe({
        ...(ligado ? escolha : { running: false, active: false, known: true, reason: 'disabled' }),
        idleSeconds, suspended: companion.suspended || !companion.progress.clockHealthy(),
      });
      if (!model.running) atual = null;
      if ([model.running, model.active, model.detection?.known].join() !== previous) { lastNotify = Date.now(); notify(); }
    } catch {
      if (Date.now() - lastError > 60000) { lastError = Date.now(); log('warn', 'Atividade dos jogos da Steam não pôde ser confirmada no disco; não foi liberado XP novo.'); }
    }
  }

  const beforeTick = companion.onRoutineTick;
  companion.onRoutineTick = () => { beforeTick?.(); if (companion.progress.clockHealthy()) model.drain(); };

  return {
    model, observe,
    snapshot: () => ({ ...model.snapshot(), jogo: model.running ? nome() : null }),
    close: () => { try { model.flush(); } catch { log('warn', 'Últimos segundos ativos dos jogos da Steam não foram confirmados.'); } },
  };
}
