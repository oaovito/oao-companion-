// Vigia do JoJo: processo mínimo (Node embutido no próprio app) que espera o JoJo
// encerrar e decide se reabre. Encerrar de propósito (bandeja) → não reabre.
// Atualização → confere depois e reabre se a troca não reabriu. Qualquer outro fim
// (crash, erro, processo morto) → reabre. Nada de rede, nada de teclado/tela.
// Uso: node vigia.cjs <config.json>
'use strict';
const fs = require('fs');
const { spawn, execFile } = require('child_process');

const cfg = require.main === module ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {};
const intervalo = cfg.intervaloMs || 1000;
// O vigia roda como Node; o JoJo reaberto precisa voltar a ser app.
delete process.env.ELECTRON_RUN_AS_NODE;

function vivo(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
}

function lerJson(p, padrao) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return padrao;
  }
}

function registrar(msg) {
  if (!cfg.log) return;
  try {
    fs.appendFileSync(cfg.log, `${new Date().toISOString()} [vigia] ${msg}\n`);
  } catch {
    /* ignora */
  }
}

/** Decide o que fazer quando o JoJo some. Pura (exportada para os testes). */
function decidir({ marcador, pid, historico = [], agora = Date.now(), limite = 3, janelaMs = 10 * 60e3 }) {
  const m = marcador && marcador.pid === pid ? marcador.motivo : null;
  if (m === 'manual' || m === 'desligamento') return 'nada';
  if (m === 'atualizacao') return 'conferir';
  if (m === 'lol') return 'esperarLol';
  const recentes = historico.filter((t) => agora - t < janelaMs);
  if (recentes.length >= limite) return 'desistir';
  return 'reabrir';
}

// Client do League of Legends (0.49.1): o JoJo fechou por completo para não pesar no jogo.
// Volta sozinho quando nenhum processo do LoL estiver aberto em duas conferências seguidas.
const LOL = /^"(leagueclient|leagueclientux|leagueclientuxrender|league of legends)\.exe"/im;
function lolAberto(saidaTasklist) {
  return LOL.test(String(saidaTasklist || ''));
}
function esperarLol(conferir = (cb) => execFile('tasklist.exe', ['/FO', 'CSV', '/NH'], { windowsHide: true, timeout: 15000, maxBuffer: 8 * 1024 * 1024 }, (err, out) => cb(err ? null : out)), aoFechar = () => abrirDepois(cfg.esperaReabrirMs ?? 1500), intervaloMs = cfg.intervaloLolMs || 10000) {
  let livres = 0;
  const t = setInterval(() => conferir((out) => {
    if (out == null) return; // falhou: tenta na próxima, nunca reabre no escuro
    livres = lolAberto(out) ? 0 : livres + 1;
    if (livres >= 2) { clearInterval(t); aoFechar(); }
  }), intervaloMs);
  return t;
}

// Abre o alvo depois de `esperaMs` e sai NA HORA: no Windows quem espera é o cmd, para
// o vigia não segurar arquivos do app (o portátil reextrai na pasta temporária).
function abrirDepois(esperaMs, extra = []) {
  const args = [...(cfg.args || []), ...extra];
  try {
    const q = (x) => `"${String(x).replace(/"/g, '')}"`;
    const seg = Math.max(1, Math.round(esperaMs / 1000));
    const linha = `ping -n ${seg + 1} 127.0.0.1 >nul & start "" ${q(cfg.alvo)} ${args.map(q).join(' ')}`;
    spawn('cmd.exe', ['/d', '/s', '/c', `"${linha}"`], { detached: true, stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: true }).unref();
    process.exit(0);
  } catch (e) {
    registrar(`falha ao reabrir: ${e.message}`);
    process.exit(1);
  }
}

function aoSumir() {
  const marcador = lerJson(cfg.marcador, null);
  const historico = lerJson(cfg.historico, []);
  const acao = decidir({ marcador, pid: cfg.pid, historico });
  registrar(`JoJo (pid ${cfg.pid}) encerrou; motivo ${(marcador && marcador.pid === cfg.pid && marcador.motivo) || 'inesperado'} → ${acao}`);
  if (acao === 'reabrir') {
    try {
      fs.writeFileSync(cfg.historico, JSON.stringify([...historico.filter((t) => Date.now() - t < 10 * 60e3), Date.now()]));
    } catch {
      /* ignora */
    }
    abrirDepois(cfg.esperaReabrirMs ?? 1500);
  } else if (acao === 'esperarLol') {
    esperarLol();
  } else if (acao === 'conferir') {
    // A troca reabre sozinha; se não reabriu, abre. Se já estiver aberto, a cópia
    // nova vê a instância única e fecha calada (--vigia).
    abrirDepois(cfg.esperaAtualizacaoMs ?? 120e3, ['--vigia']);
  } else process.exit(0);
}

if (require.main === module) {
  if (process.platform !== 'win32') throw new Error('Vigia do JoJo exige Windows.');
  const t = setInterval(() => {
    if (!vivo(cfg.pid)) {
      clearInterval(t);
      aoSumir();
    }
  }, intervalo);
}

module.exports = { decidir, lolAberto, esperarLol };
