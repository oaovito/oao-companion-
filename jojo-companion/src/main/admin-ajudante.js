// Ajudante de administrador (0.49.5): o lado do JoJo, sem elevação. Ver src/core/admin-ajudante.js.
// Pedido do João (09/12/2026): ela não deve ficar aceitando janelas de administrador. A tarefa agendada com
// privilégios mais altos é instalada com UMA confirmação; depois, cada ação de administrador vai pela fila e pelo
// `schtasks /run`, sem janela. Se a tarefa não existir (ou estiver desatualizada), a própria ação instala o ajudante
// no mesmo UAC e já é atendida. Tudo injetável para os testes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile as nodeExecFile } from 'node:child_process';
import { scriptAjudante, scriptInstalacao, pedidoValido, versaoAjudante, AJUDANTE_TAREFA, AJUDANTE_PASTA } from '../core/admin-ajudante.js';

export const AJUDANTE_OFERTA_MS = 2 * 60e3; // configuração única: 2 min depois de abrir a versão nova
export const AJUDANTE_PEGOU_MS = 60e3; // a tarefa tem 1 min para pegar o pedido; senão instala de novo
export const FALA_AJUDANTE_AVISO = 'O João mandou eu parar de te encher com janela de administrador. Vai aparecer uma última janela do Windows pedindo permissão: clica em Sim. Depois disso, nunca mais.';
export const FALA_AJUDANTE_FEITO = 'Pronto. Daqui pra frente, quando eu precisar mexer no Windows, eu faço sem te pedir nada.';
export const FALA_AJUDANTE_RECUSOU = 'Você não deixou. Então vou ter que pedir de novo na próxima vez que o João mandar eu mexer no Windows.';

const BOM = '\ufeff'; // PowerShell 5.1 só lê UTF-8 (acentos) com BOM

export function createAjudanteAdmin({ userData, log = () => {}, execFile = nodeExecFile, platform = process.platform,
  programData = process.env.ProgramData || process.env.PROGRAMDATA || 'C:\\ProgramData',
  usuario = `${process.env.USERDOMAIN || os.hostname()}\\${(() => { try { return os.userInfo().username; } catch { return process.env.USERNAME || ''; } })()}`,
  esperar = (ms) => new Promise((r) => setTimeout(r, ms)), now = () => Date.now(), later = (fn, ms) => setTimeout(fn, ms) }) {
  const fila = path.join(userData, 'ajudante');
  const pastaSistema = path.join(programData, ...AJUDANTE_PASTA.split('\\'));
  const script = scriptAjudante();
  const versao = versaoAjudante(script);
  const ofertaPath = path.join(fila, 'oferta.json');
  let instalando = null;

  const run = (file, args, opts = {}) => new Promise((resolve) => {
    execFile(file, args, { windowsHide: true, timeout: 30e3, encoding: 'utf8', ...opts }, (error, stdout) => resolve({ error, stdout: String(stdout || '') }));
  });
  const lerJson = (f, padrao = null) => { try { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\ufeff/, '')); } catch { return padrao; } };

  /** A tarefa existe, o script instalado é este e aponta para esta fila? Só leitura, sem elevação. */
  async function instalado() {
    if (platform !== 'win32') return false;
    try {
      if (fs.readFileSync(path.join(pastaSistema, 'ajudante.ps1'), 'utf8').replace(/^\ufeff/, '') !== script) return false;
      if (path.resolve(String(lerJson(path.join(pastaSistema, 'config.json'), {})?.fila || '')).toLowerCase() !== path.resolve(fila).toLowerCase()) return false;
    } catch { return false; }
    return !(await run('schtasks.exe', ['/query', '/tn', AJUDANTE_TAREFA])).error;
  }

  /** Instala (ou atualiza) com UMA confirmação de administrador e já atende a fila. */
  function instalar() {
    if (instalando) return instalando;
    instalando = (async () => {
      fs.mkdirSync(fila, { recursive: true });
      const origem = path.join(fila, 'ajudante.ps1');
      const inst = path.join(fila, 'instalar.ps1');
      const saida = path.join(fila, 'instalacao.json');
      fs.rmSync(saida, { force: true });
      fs.writeFileSync(origem, BOM + script);
      fs.writeFileSync(inst, BOM + scriptInstalacao({ origem, fila, usuario, saida }));
      const lancador = 'try { $p = Start-Process powershell.exe -ArgumentList @("-NoProfile","-ExecutionPolicy","Bypass","-WindowStyle","Hidden","-File",(\'"\' + $env:JOJO_AJUDANTE_SCRIPT + \'"\')) -Verb RunAs -Wait -PassThru; exit $p.ExitCode } catch { exit 1223 }';
      const r = await run('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(lancador, 'utf16le').toString('base64')],
        { timeout: 45 * 60e3, env: { ...process.env, JOJO_AJUDANTE_SCRIPT: inst } });
      const res = lerJson(saida, null);
      const recusado = !res && (r.error?.code === 1223 || r.error?.code === 1);
      if (res?.ok) log('info', `Ajudante de administrador instalado (${versao}).`);
      else log('warn', `Ajudante de administrador não instalado: ${recusado ? 'confirmação recusada' : res?.erro || r.error?.message || 'sem resposta'}.`);
      return { ok: !!res?.ok, recusado, erro: res?.erro || null };
    })().finally(() => { instalando = null; });
    return instalando;
  }

  async function esperarArquivo(teste, ms, passo = 1000) {
    const fim = now() + ms;
    for (;;) {
      const v = teste();
      if (v) return v;
      if (now() >= fim) return null;
      await esperar(passo);
    }
  }

  /**
   * Executa um pedido da lista fechada como administrador. Devolve { r, recusado, semJanela }:
   * `r` é o resultado do ajudante (null se nada rodou), `semJanela` diz se foi sem UAC.
   */
  async function executar(pedido, { timeoutMs = 30 * 60e3 } = {}) {
    const p = pedidoValido(pedido);
    if (!p) return { r: { erro: 'pedido fora da lista fechada' }, recusado: false, semJanela: true };
    fs.mkdirSync(fila, { recursive: true });
    const id = `${now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
    const arqPedido = path.join(fila, `pedido-${id}.json`);
    const arqResultado = path.join(fila, `resultado-${id}.json`);
    fs.writeFileSync(arqPedido, JSON.stringify(p));
    const ler = () => (fs.existsSync(arqResultado) ? lerJson(arqResultado, { erro: 'resultado ilegível' }) : null);
    const pegou = () => !fs.existsSync(arqPedido);
    try {
      if (await instalado() && !(await run('schtasks.exe', ['/run', '/tn', AJUDANTE_TAREFA])).error && await esperarArquivo(pegou, AJUDANTE_PEGOU_MS)) {
        const r = await esperarArquivo(ler, timeoutMs, 2000);
        return { r, recusado: false, semJanela: true };
      }
      if (pegou()) { // a tarefa pegou depois do prazo: espera o resultado em vez de pedir janela
        return { r: await esperarArquivo(ler, timeoutMs, 2000), recusado: false, semJanela: true };
      }
      const inst = await instalar(); // um UAC: instala e atende a fila na mesma janela
      if (inst.recusado) return { r: null, recusado: true, semJanela: false };
      return { r: ler() || (inst.ok ? null : { erro: `ajudante não instalado: ${inst.erro || 'sem resposta'}` }), recusado: false, semJanela: false };
    } finally {
      fs.rmSync(arqPedido, { force: true });
      fs.rmSync(arqResultado, { force: true });
    }
  }

  /**
   * Configuração única (pedido do João): na primeira abertura da versão nova, com o JoJo livre (fora do modo
   * Trabalho e da tela cheia), avisa e pede a última janela de administrador. Uma oferta por versão do ajudante:
   * se ela recusar, não insiste; a próxima ação de administrador instala no próprio UAC dela.
   */
  async function oferecer({ companion, falar = (t) => companion?.internetFalar?.(t) } = {}) {
    if (platform !== 'win32') return 'fora-do-windows';
    if (lerJson(ofertaPath, null)?.versao === versao) return 'ja-ofereceu';
    if (await instalado()) { gravarOferta('ja-instalado'); return 'ja-instalado'; }
    if (companion && (companion.work || companion.fullscreenHidden)) { later(() => oferecer({ companion, falar }), 10 * 60e3); return 'depois'; }
    falar(FALA_AJUDANTE_AVISO);
    await esperar(20e3);
    const r = await instalar();
    gravarOferta(r.ok ? 'instalado' : r.recusado ? 'recusado' : 'falhou');
    if (r.ok) falar(FALA_AJUDANTE_FEITO); else if (r.recusado) falar(FALA_AJUDANTE_RECUSOU);
    return r.ok ? 'instalado' : r.recusado ? 'recusado' : 'falhou';
  }
  function gravarOferta(resultado) {
    try { fs.mkdirSync(fila, { recursive: true }); fs.writeFileSync(ofertaPath, JSON.stringify({ versao, resultado, quando: new Date(now()).toISOString() })); } catch { /* sem disco */ }
  }

  return { executar, instalado, instalar, oferecer, versao, fila, pastaSistema,
    start({ companion } = {}) { if (platform === 'win32') later(() => { oferecer({ companion }).catch((e) => log('warn', `Ajudante de administrador: ${e.message}`)); }, AJUDANTE_OFERTA_MS); } };
}
