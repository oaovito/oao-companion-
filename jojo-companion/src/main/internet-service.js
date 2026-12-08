// Teste da internet (0.49.3): roda no PC dela, uma vez sozinho depois da atualização e sempre que ela pedir
// ("testa minha internet" ou /internet). Mede pelo próprio Windows (adaptador, Wi-Fi, ping por ICMP do .NET),
// DNS pelo Node e velocidade baixando/enviando pelo speed.cloudflare.com (grátis, sem login; só bytes de teste
// saem). O relatório fica na Área de Trabalho e em <userData>/internet e, quando o build traz o token de
// relatos (decisão do João, 08/12/2026), vira uma issue no repositório privado dele (sem nome da rede, IP
// público ou MAC). Se a internet estiver fora, o envio espera e tenta de novo. Tudo injetável para os testes.
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import { execFile as nodeExecFile } from 'node:child_process';
import { analisarInternet, relatorioInternet, falaInternet } from '../core/internet-diag.js';
import { enviarRelato } from '../core/relatos.js';

export const INTERNET_ARQUIVO = 'JoJo - teste da internet.txt';
export const INTERNET_AUTO_MS = 3 * 60e3; // primeira vez: 3 min depois de abrir a versão nova
export const INTERNET_DOMINIOS = ['google.com', 'youtube.com', 'whatsapp.net', 'microsoft.com', 'cloudflare.com', 'instagram.com'];

// PowerShell 5.1 puro: adaptador com rota padrão, Wi-Fi e pings (20 por alvo, ICMP do .NET, sem depender do idioma).
export const SCRIPT_REDE = [
  '$ErrorActionPreference = "SilentlyContinue"',
  '[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)',
  '$cfg = Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq "Up" } | Sort-Object { $_.IPv4DefaultGateway.RouteMetric + $_.NetAdapter.InterfaceMetric } | Select-Object -First 1',
  '$ad = $cfg.NetAdapter',
  '$gw = [string]($cfg.IPv4DefaultGateway | Select-Object -First 1).NextHop',
  'function P($h, $n) { $p = [System.Net.NetworkInformation.Ping]::new(); $t = @(); for ($i = 0; $i -lt $n; $i++) { try { $x = $p.Send($h, 1000); if ($x.Status -eq "Success") { $t += [int]$x.RoundtripTime } else { $t += -1 } } catch { $t += -1 }; Start-Sleep -Milliseconds 150 }; return ,$t }',
  '$r = [ordered]@{}',
  '$r.adaptador = [ordered]@{ adaptador = [string]$ad.InterfaceDescription; nome = [string]$ad.Name; midia = [string]$ad.PhysicalMediaType; velocidade = [string]$ad.LinkSpeed }',
  '$r.outros = @(Get-NetAdapter | Where-Object { $_.Status -eq "Up" } | ForEach-Object { "$($_.Name) | $($_.PhysicalMediaType)" })',
  '$r.dns = @($cfg.DNSServer | Where-Object { $_.AddressFamily -eq 2 } | ForEach-Object { $_.ServerAddresses })',
  '$r.wifi = ((netsh wlan show interfaces) -join "`n")',
  '$r.pings = [ordered]@{}',
  'if ($gw) { $r.pings.roteador = P $gw 20 }',
  '$r.pings["1.1.1.1"] = P "1.1.1.1" 20',
  '$r.pings["8.8.8.8"] = P "8.8.8.8" 20',
  'ConvertTo-Json -Compress -Depth 4 -InputObject $r',
].join('\n');
export const SCRIPT_PING_CARGA = '[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); $p = [System.Net.NetworkInformation.Ping]::new(); $t = @(); for ($i = 0; $i -lt 12; $i++) { try { $x = $p.Send("1.1.1.1", 1000); if ($x.Status -eq "Success") { $t += [int]$x.RoundtripTime } else { $t += -1 } } catch { $t += -1 }; Start-Sleep -Milliseconds 300 }; ConvertTo-Json -Compress -InputObject @($t)';

function powershell(execFile, script, timeout) {
  return new Promise((resolve) => {
    execFile('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      { windowsHide: true, timeout, encoding: 'utf8', maxBuffer: 1 << 20 }, (error, stdout) => {
        const txt = String(stdout || '').trim();
        try { resolve(txt ? JSON.parse(txt) : null); } catch { resolve(error ? null : null); }
      });
  });
}

/** Tempo de resolução (sem cache do Windows: o resolvedor do Node pergunta direto aos servidores de DNS). */
export async function medirDns(dominios = INTERNET_DOMINIOS, { resolver = new dns.promises.Resolver({ timeout: 3000, tries: 1 }), agora = () => performance.now() } = {}) {
  const itens = [];
  for (const d of dominios) {
    const t0 = agora();
    try { await resolver.resolve4(d); itens.push({ dominio: d, ms: Math.round(agora() - t0) }); }
    catch (e) { itens.push({ dominio: d, ms: null, erro: String(e.code || e.message || 'falha').slice(0, 40) }); }
  }
  return itens;
}

/** Download e upload contra o speed.cloudflare.com, cada um limitado no tempo. */
export async function medirVelocidade(fetch, { agora = () => performance.now(), segundos = 8 } = {}) {
  const res = { servidor: 'speed.cloudflare.com', downloadMbps: null, uploadMbps: null };
  const limite = segundos * 1000;
  // Download: dois fluxos em paralelo (como os medidores de verdade), até o tempo acabar.
  try {
    let bytes = 0; const t0 = agora(); const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), limite);
    const fluxo = async () => {
      while (agora() - t0 < limite) {
        const r = await fetch(`https://speed.cloudflare.com/__down?bytes=25000000`, { signal: ctl.signal, cache: 'no-store' });
        if (!r.ok || !r.body) throw new Error(`http ${r.status}`);
        const leitor = r.body.getReader();
        for (;;) { const { done, value } = await leitor.read(); if (done) break; bytes += value.byteLength; }
      }
    };
    await Promise.allSettled([fluxo(), fluxo()]);
    clearTimeout(timer);
    const s = (agora() - t0) / 1000;
    if (bytes > 0 && s > 0) res.downloadMbps = Math.round((bytes * 8) / s / 1e5) / 10;
  } catch { /* fica null */ }
  // Upload: pedaços de 2 MB até o tempo acabar.
  try {
    const pedaco = new Uint8Array(2e6); let bytes = 0; const t0 = agora();
    while (agora() - t0 < limite * 0.75) {
      const r = await fetch('https://speed.cloudflare.com/__up', { method: 'POST', body: pedaco, signal: AbortSignal.timeout(limite), headers: { 'Content-Type': 'application/octet-stream' } });
      if (!r.ok) break;
      await r.arrayBuffer().catch(() => null);
      bytes += pedaco.byteLength;
    }
    const s = (agora() - t0) / 1000;
    if (bytes > 0 && s > 0) res.uploadMbps = Math.round((bytes * 8) / s / 1e5) / 10;
  } catch { /* fica null */ }
  return res;
}

export const INTERNET_REENVIO_MS = 5 * 60e3;

export function createInternetService({ userData, desktop, companion, fetch, versao = null, relatos = null, log = () => {}, execFile = nodeExecFile,
  platform = process.platform, dnsMedir = medirDns, velocidadeMedir = medirVelocidade, later = (fn, ms) => setTimeout(fn, ms), now = () => Date.now() }) {
  const dir = path.join(userData, 'internet');
  const marca = path.join(dir, 'auto.json');
  const fila = path.join(dir, 'envio-pendente.json');
  let rodando = null;
  let pendente = null; // fala que esperou Trabalho/tela cheia

  async function coletar() {
    const erros = [];
    const sistema = platform === 'win32' ? await powershell(execFile, SCRIPT_REDE, 90e3) : null;
    if (!sistema) erros.push('adaptador/Wi-Fi/ping (PowerShell não respondeu)');
    const dnsItens = await dnsMedir().catch(() => { erros.push('DNS'); return []; });
    // Ping durante o download mostra se a resposta piora com a linha cheia (bufferbloat).
    const carga = platform === 'win32' ? powershell(execFile, SCRIPT_PING_CARGA, 30e3) : Promise.resolve(null);
    const velocidade = await velocidadeMedir(fetch).catch(() => null);
    if (!velocidade || velocidade.downloadMbps == null) erros.push('velocidade (download)');
    const sobCarga = await carga;
    return {
      quando: new Date(now()).toISOString(), versao,
      adaptador: sistema?.adaptador || null, wifiTexto: sistema?.wifi || '', dnsServidores: Array.isArray(sistema?.dns) ? sistema.dns.map(String).slice(0, 4) : [],
      pings: { ...(sistema?.pings || {}), ...(Array.isArray(sobCarga) ? { sobCarga } : {}) },
      dns: dnsItens, velocidade, erros, outros: Array.isArray(sistema?.outros) ? sistema.outros.map(String).slice(0, 6) : [],
    };
  }

  function salvar(analise, texto) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'ultimo.json'), JSON.stringify(analise, null, 2));
    fs.writeFileSync(path.join(dir, 'ultimo.txt'), texto);
    let arquivo = null;
    try { if (desktop) { arquivo = path.join(desktop, INTERNET_ARQUIVO); fs.writeFileSync(arquivo, `﻿${texto.replace(/\n/g, '\r\n')}\r\n`); } }
    catch (e) { arquivo = null; log('warn', `Relatório da internet não foi salvo na Área de Trabalho: ${e.message}`); }
    return arquivo;
  }

  /** Roda o teste (um por vez). Devolve { analise, texto, arquivo, fala }. */
  function testar({ origem = 'pedido' } = {}) {
    if (rodando) return rodando;
    rodando = (async () => {
      log('info', `Teste da internet começou (${origem}).`);
      const bruto = await coletar();
      const analise = analisarInternet(bruto);
      const texto = relatorioInternet(analise);
      const arquivo = salvar(analise, texto);
      log('info', `Teste da internet: ${analise.geral}, ${analise.tipo || 'sem rede'}, ${analise.problemas.length} problema(s).`);
      const enviado = await enviar({ titulo: tituloRelato(analise, origem), corpo: corpoRelato(texto, analise, origem) });
      return { analise, texto, arquivo, enviado, fala: falaInternet(analise, { arquivo: !!arquivo, enviado }) };
    })().finally(() => { rodando = null; });
    return rodando;
  }

  const tituloRelato = (a, origem) => `Teste da internet: ${{ boa: 'BOA', ok: 'OK', instavel: 'INSTÁVEL', ruim: 'RUIM' }[a.geral] || a.geral} (${a.tipo === 'wifi' ? 'Wi-Fi' : a.tipo === 'cabo' ? 'cabo' : 'sem rede'}) — ${new Date(a.quando).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} [${origem}]`;
  const corpoRelato = (texto, a, origem) => ['Relato automático do JoJo Companion.', '', '```', texto, '```', '', '<details><summary>Dados brutos</summary>', '', '```json',
    JSON.stringify({ ...a, origem }, null, 2), '```', '</details>'].join('\n');

  /** Manda o relato; se falhar (internet fora), guarda e tenta de novo a cada 5 min. */
  async function enviar(relato) {
    if (!relatos) return false;
    const r = await enviarRelato({ fetch, cfg: relatos, versao: versao || '', ...relato });
    if (r.ok) { log('info', `Relato da internet enviado (issue ${r.numero ?? '?'}).`); try { fs.rmSync(fila, { force: true }); } catch { /* nada */ } return true; }
    log('warn', `Relato da internet não foi enviado agora (${r.erro}); tenta de novo em 5 min.`);
    try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(fila, JSON.stringify(relato)); } catch { /* fica só local */ }
    if (r.erro !== 'http_401' && r.erro !== 'http_403' && r.erro !== 'http_404') later(reenviar, INTERNET_REENVIO_MS);
    return false;
  }

  let reenvios = 0;
  async function reenviar() {
    let relato = null;
    try { relato = JSON.parse(fs.readFileSync(fila, 'utf8')); } catch { return; }
    if (++reenvios > 288) return; // um dia tentando
    const r = await enviarRelato({ fetch, cfg: relatos, versao: versao || '', ...relato });
    if (r.ok) { log('info', `Relato da internet enviado depois (issue ${r.numero ?? '?'}).`); try { fs.rmSync(fila, { force: true }); } catch { /* nada */ } }
    else later(reenviar, INTERNET_REENVIO_MS);
  }

  function falar(texto) {
    if (companion.internetFalar?.(texto)) { pendente = null; return true; }
    pendente = { texto, ate: now() + 12 * 3600e3 };
    return false;
  }

  // Fala que esperou (Trabalho, tela cheia, escondido): tenta de novo a cada 2 min por até 12 h.
  function tentarPendente() {
    if (!pendente) return;
    if (pendente.ate < now()) { pendente = null; return; }
    if (falar(pendente.texto)) return;
    later(tentarPendente, 120e3);
  }

  /** Primeira abertura desta versão: testa uma vez sozinho. */
  function start() {
    if (relatos && fs.existsSync(fila)) later(reenviar, 60e3);
    let feito = null;
    try { feito = JSON.parse(fs.readFileSync(marca, 'utf8')); } catch { /* nunca rodou */ }
    if (feito && feito.versao === versao) return false;
    later(async () => {
      try {
        const r = await testar({ origem: 'automático' });
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(marca, JSON.stringify({ versao, quando: new Date(now()).toISOString() }));
        if (!falar(r.fala)) later(tentarPendente, 120e3);
      } catch (e) { log('warn', `Teste automático da internet falhou: ${e.message}`); }
    }, INTERNET_AUTO_MS);
    return true;
  }

  companion.internetTestar = async () => {
    const r = await testar({ origem: 'pedido' });
    return r.fala;
  };
  return { start, testar, coletar, get pendente() { return pendente; } };
}
