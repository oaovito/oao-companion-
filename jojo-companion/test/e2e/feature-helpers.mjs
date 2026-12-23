// Cenários reais do aplicativo no Windows; dados de teste ficam em perfil isolado.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { requireWindows } from '../../src/main/windows-only.js';
requireWindows();
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ELECTRON = require('electron');
const { _electron } = require('playwright-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function launch({ userData = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-e2e-')), env = {}, args = [] } = {}) {
  const app = await _electron.launch({
    executablePath: ELECTRON,
    args: [...args, ROOT],
    cwd: ROOT,
    env: { ...process.env, JOJO_TEST: '1', JOJO_USER_DATA: userData, ...env },
  });
  const errors = [];
  app.process().stderr?.on('data', chunk => {
    const message = chunk.toString();
    if (/Error|ReferenceError|TypeError|Falha ao iniciar/.test(message)) console.error(message.slice(-2000));
  });
  let win;
  try { win = await app.firstWindow({ timeout: 12000 }); await waitFor(app, () => globalThis.__jojo && globalThis.__jojo.companion.started); }
  catch (e) { try { await app.close(); } catch { app.process().kill(); } throw e; }
  win.on('pageerror', (e) => errors.push(e.message));
  win.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await sleep(1500);
  return { app, win, userData, errors };
}

// Na máquina do GitHub, o terminal do agente (hosted-compute-agent) às vezes toma a frente e o Windows
// não deixa outro programa passar por cima. Minimizar essa janela devolve a frente para a seguinte, que
// é a do teste. Com `hwnd`, também pede ao Windows para pôr a janela do teste na frente (o toque no Alt
// libera o pedido). Só no Actions; a conferência do teste continua igual.
const TIRAR_TERMINAL = `
Add-Type -Namespace JoJo -Name Janela -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindowAsync(System.IntPtr h, int c); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(System.IntPtr h); [DllImport("user32.dll")] public static extern System.IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, System.UIntPtr e);'
Get-Process WindowsTerminal -ErrorAction SilentlyContinue |
  Where-Object { $_.MainWindowHandle -ne 0 -and $_.MainWindowTitle -like '*hosted-compute-agent*' } |
  ForEach-Object { [void][JoJo.Janela]::ShowWindowAsync($_.MainWindowHandle, 6); 'minimizado' }
if ($env:JOJO_FRENTE) {
  $alvo = [System.IntPtr][long]$env:JOJO_FRENTE
  for ($i = 0; $i -lt 10 -and [JoJo.Janela]::GetForegroundWindow() -ne $alvo; $i++) {
    [JoJo.Janela]::keybd_event(18, 0, 0, [System.UIntPtr]::Zero)
    [void][JoJo.Janela]::SetForegroundWindow($alvo)
    [JoJo.Janela]::keybd_event(18, 0, 2, [System.UIntPtr]::Zero)
    Start-Sleep -Milliseconds 200
  }
  if ([JoJo.Janela]::GetForegroundWindow() -eq $alvo) { 'na frente' } else { 'atras' }
}
`;
export function tirarTerminalDaFrente(hwnd = '') {
  if (process.platform !== 'win32' || process.env.GITHUB_ACTIONS !== 'true') return;
  try {
    const comando = Buffer.from(TIRAR_TERMINAL, 'utf16le').toString('base64');
    const saida = execFileSync('powershell', ['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand', comando], { encoding: 'utf8', timeout: 15000, windowsHide: true, env: { ...process.env, JOJO_FRENTE: String(hwnd || '') } });
    console.log(`JOJO_TERMINAL_CI:${saida.trim().split(/\s*\n\s*/).join(', ') || 'ausente'}`);
  } catch (e) { console.log(`JOJO_TERMINAL_CI:erro ${e.message.slice(0, 200)}`); }
}

export async function waitFor(app, fn, timeout = 8000) {
  const end = Date.now() + timeout;
  for (;;) {
    const ok = await app.evaluate(fn).catch(() => false);
    if (ok) return ok;
    if (Date.now() > end) throw new Error(`timeout esperando: ${fn}`);
    await sleep(100);
  }
}


export async function quit(app) {
  const proc = app.process();
  const done = new Promise((r) => proc.once('exit', r));
  await app.evaluate(() => globalThis.__jojo.quit()).catch(() => {});
  const ended = await Promise.race([done.then(() => true), sleep(8000).then(() => false)]);
  if (!ended && proc.exitCode === null) { proc.kill(); throw new Error('O JoJo vetou o encerramento; processo de teste precisou ser interrompido.'); }
  try {
    await app.close();
  } catch {
    /* já fechado */
  }
}
