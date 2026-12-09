// Teste da internet (0.49.3): roda no PC dela uma única vez sozinho (até dar certo) e, depois, só quando o João
// pede (issue "Pedido: testar internet" no repositório privado dos relatos; regra do João em 08/12/2026). Mede pelo próprio Windows (adaptador, Wi-Fi, ping por ICMP do .NET),
// DNS pelo Node e velocidade baixando/enviando pelo speed.cloudflare.com (grátis, sem login; só bytes de teste
// saem). O relatório fica na Área de Trabalho e em <userData>/internet e, quando o build traz o token de
// relatos (decisão do João, 08/12/2026), vira uma issue no repositório privado dele (sem nome da rede, IP
// público ou MAC). Sem sucesso, o teste automático tenta de novo a cada 30 min. Tudo injetável para os testes.
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import { execFile as nodeExecFile } from 'node:child_process';
import { analisarInternet, relatorioInternet, falaInternet } from '../core/internet-diag.js';
import { enviarRelato, listarPedidos, responderPedido } from '../core/relatos.js';
import net from 'node:net';
import { ACOES_INTERNET, acoesDoPedido, scriptAdmin, relatorioAcoes, resumirMonitor, relatorioMonitor } from '../core/internet-acoes.js';

export const INTERNET_ARQUIVO = 'JoJo - teste da internet.txt';
export const INTERNET_AUTO_MS = 3 * 60e3; // primeira vez: 3 min depois de abrir a versão nova
export const INTERNET_DOMINIOS = ['google.com', 'youtube.com', 'whatsapp.net', 'microsoft.com', 'cloudflare.com', 'instagram.com'];

// PowerShell 5.1 puro: adaptador com rota padrão, driver, energia, opções avançadas, Wi-Fi e redes vizinhas,
// MTU, DNS manual/automático, IPv6, rota até a internet e pings (ICMP do .NET, sem depender do idioma).
// Nada de nome de rede (SSID), BSSID ou MAC sai daqui para o relatório: o JS só aproveita canal, sinal e números.
export const SCRIPT_REDE = [
  '$ErrorActionPreference = "SilentlyContinue"',
  '[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)',
  '$cfg = Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq "Up" } | Sort-Object { $_.IPv4DefaultGateway.RouteMetric + $_.NetAdapter.InterfaceMetric } | Select-Object -First 1',
  '$ad = $cfg.NetAdapter',
  '$gw = [string]($cfg.IPv4DefaultGateway | Select-Object -First 1).NextHop',
  'function P($h, $n) { $p = [System.Net.NetworkInformation.Ping]::new(); $t = @(); for ($i = 0; $i -lt $n; $i++) { try { $x = $p.Send($h, 1000); if ($x.Status -eq "Success") { $t += [int]$x.RoundtripTime } else { $t += -1 } } catch { $t += -1 }; Start-Sleep -Milliseconds 150 }; return ,$t }',
  '$r = [ordered]@{}',
  '$r.adaptador = [ordered]@{ adaptador = [string]$ad.InterfaceDescription; nome = [string]$ad.Name; midia = [string]$ad.PhysicalMediaType; velocidade = [string]$ad.LinkSpeed; driver = [string]$ad.DriverVersionString; driverData = [string]$ad.DriverDate; driverFabricante = [string]$ad.DriverProvider; mtuAdaptador = [int]$ad.MtuSize }',
  '$r.outros = @(Get-NetAdapter | Where-Object { $_.Status -eq "Up" } | ForEach-Object { "$($_.InterfaceDescription) | $($_.PhysicalMediaType) | $($_.LinkSpeed)" })',
  '$r.dns = @($cfg.DNSServer | Where-Object { $_.AddressFamily -eq 2 } | ForEach-Object { $_.ServerAddresses })',
  '$ip4 = Get-NetIPInterface -InterfaceIndex $ad.ifIndex -AddressFamily IPv4',
  '$r.rede = [ordered]@{ dhcp = [string]$ip4.Dhcp; mtu = [int]$ip4.NlMtu; metrica = [int]$ip4.InterfaceMetric; ipv6Gateway = [bool]$cfg.IPv6DefaultGateway; ipLocal = [string]($cfg.IPv4Address | Select-Object -First 1).IPAddress; prefixo = [int]($cfg.IPv4Address | Select-Object -First 1).PrefixLength; gateway = $gw }',
  '$ns = (Get-ItemProperty ("HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\" + $ad.InterfaceGuid)).NameServer',
  '$r.rede.dnsManual = [bool]$ns',
  '$r.avancado = @(Get-NetAdapterAdvancedProperty -Name $ad.Name | Select-Object -First 60 | ForEach-Object { "$($_.DisplayName) = $($_.DisplayValue)" })',
  '$pm = Get-NetAdapterPowerManagement -Name $ad.Name',
  '$r.energia = [ordered]@{ desligarParaEconomizar = [string]$pm.AllowComputerToTurnOffDevice; plano = ((powercfg /getactivescheme) -join " "); wifiEconomia = ((powercfg /q SCHEME_CURRENT 19cbb8fa-5279-450e-9fac-8a3d5fedd0c1 12bbebe6-58d6-4636-95bb-3217ef867c1a) -join "`n") }',
  '$r.tcp = ((netsh interface tcp show global) -join "`n")',
  '$r.windows = [string]((Get-CimInstance Win32_OperatingSystem).Caption + " " + [Environment]::OSVersion.Version.ToString())',
  '$r.wifi = ((netsh wlan show interfaces) -join "`n")',
  '$r.wifiDriver = ((netsh wlan show drivers) -join "`n")',
  '$r.vizinhas = ((netsh wlan show networks mode=bssid) -join "`n")',
  // Rota: os 4 primeiros saltos até 8.8.8.8 (TTL), para ver NAT duplo e onde a demora começa.
  '$r.rota = @(); $pr = [System.Net.NetworkInformation.Ping]::new(); for ($ttl = 1; $ttl -le 4; $ttl++) { $o = [System.Net.NetworkInformation.PingOptions]::new($ttl, $true); $sw = [Diagnostics.Stopwatch]::StartNew(); try { $x = $pr.Send("8.8.8.8", 1500, [byte[]]::new(32), $o); $r.rota += [ordered]@{ salto = $ttl; ip = [string]$x.Address; ms = [int]$sw.ElapsedMilliseconds; status = [string]$x.Status } } catch { $r.rota += [ordered]@{ salto = $ttl; ip = ""; ms = -1; status = "erro" } }; if ($x.Status -eq "Success") { break } }',
  '$r.pings = [ordered]@{}',
  'if ($gw) { $r.pings.roteador = P $gw 40 }',
  '$r.pings["1.1.1.1"] = P "1.1.1.1" 25',
  '$r.pings["8.8.8.8"] = P "8.8.8.8" 25',
  'if ($cfg.IPv6DefaultGateway) { $r.pings.ipv6 = P "2606:4700:4700::1111" 5 }',
  'ConvertTo-Json -Compress -Depth 5 -InputObject $r',
].join('\n');
export const SCRIPT_PING_CARGA = '[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); $p = [System.Net.NetworkInformation.Ping]::new(); $t = @(); for ($i = 0; $i -lt 12; $i++) { try { $x = $p.Send("1.1.1.1", 1000); if ($x.Status -eq "Success") { $t += [int]$x.RoundtripTime } else { $t += -1 } } catch { $t += -1 }; Start-Sleep -Milliseconds 300 }; ConvertTo-Json -Compress -InputObject @($t)';

function powershell(execFile, script, timeout) {
  return new Promise((resolve) => {
    // -EncodedCommand (UTF-16LE em base64): o script de várias linhas chega inteiro, sem problema de aspas.
    execFile('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
      { windowsHide: true, timeout, encoding: 'utf8', maxBuffer: 1 << 20 }, (_erro, stdout) => {
        const txt = String(stdout || '').trim();
        try { resolve(txt ? JSON.parse(txt) : null); } catch { resolve(null); }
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

export const MONITOR_PASSO_MS = 60e3;
export const FALA_AVISO = 'O João mandou eu dar um trato na sua internet. Vai aparecer uma janela do Windows pedindo permissão: clica em Sim. A internet pisca uns segundos, é normal.';
export const FALA_FEITO = 'Pronto, mexi na sua internet por ordem do João. Ele já recebeu o relatório. De nada.';
export const FALA_RECUSOU = 'Você não deixou eu mexer na internet. Vou contar pro João, e ele não vai gostar.';

/** Tempo de conexão TCP (ms) ou null: mede a internet sem ICMP e sem abrir PowerShell a cada minuto. */
export function conectarTcp(host, porta, timeout = 3000) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const s = net.connect({ host, port: porta });
    const fim = (v) => { s.destroy(); resolve(v); };
    s.setTimeout(timeout, () => fim(null));
    s.once('connect', () => fim(Math.round(performance.now() - t0)));
    s.once('error', () => fim(null));
  });
}

export const INTERNET_REPETIR_MS = 30 * 60e3; // automático sem sucesso: de novo em 30 min
export const INTERNET_PEDIDOS_MS = 10 * 60e3; // pedidos do João: confere a cada 10 min
export const INTERNET_PRIMEIRO_PEDIDO_MS = 4 * 60e3;

export function createInternetService({ userData, desktop, companion, fetch, versao = null, relatos = null, log = () => {}, execFile = nodeExecFile,
  platform = process.platform, dnsMedir = medirDns, velocidadeMedir = medirVelocidade, later = (fn, ms) => setTimeout(fn, ms), now = () => Date.now(),
  esperar = (ms) => new Promise((r) => setTimeout(r, ms)), conectar = conectarTcp }) {
  const dir = path.join(userData, 'internet');
  const marca = path.join(dir, 'auto.json');
  const atendidos = path.join(dir, 'pedidos-atendidos.json');
  let rodando = null;
  let pendente = null; // fala que esperou Trabalho/tela cheia

  async function coletar() {
    const erros = [];
    const sistema = platform === 'win32' ? await powershell(execFile, SCRIPT_REDE, 150e3) : null;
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
      rede: sistema?.rede || null, avancado: Array.isArray(sistema?.avancado) ? sistema.avancado.map(String).slice(0, 60) : [],
      energia: sistema?.energia || null, tcpTexto: sistema?.tcp || '', windows: sistema?.windows || null,
      wifiDriverTexto: sistema?.wifiDriver || '', vizinhasTexto: sistema?.vizinhas || '', rota: Array.isArray(sistema?.rota) ? sistema.rota.slice(0, 4) : [],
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

  const tituloRelato = (a, origem) => `Teste da internet: ${{ boa: 'BOA', ok: 'OK', instavel: 'INSTÁVEL', ruim: 'RUIM' }[a.geral] || a.geral} (${a.tipo === 'wifi' ? 'Wi-Fi' : a.tipo === 'cabo' ? 'cabo' : 'sem rede'}) — ${new Date(a.quando).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} [${origem}]`;
  const corpoRelato = (texto, a, origem) => [`Relato do JoJo Companion (${origem}).`, '', '```', texto, '```', '', '<details><summary>Dados brutos</summary>', '', '```json',
    JSON.stringify({ ...a, origem }, null, 2), '```', '</details>'].join('\n');

  /**
   * Roda o teste (um por vez) e manda o relatório: como issue nova ou, num pedido do João, como comentário
   * no próprio pedido (que é fechado). Devolve { analise, texto, arquivo, enviado, fala }.
   */
  function testar({ origem = 'automático', pedido = null, enviar = true } = {}) {
    if (rodando) return rodando;
    rodando = (async () => {
      log('info', `Teste da internet começou (${origem}).`);
      const bruto = await coletar();
      const analise = analisarInternet(bruto);
      const texto = relatorioInternet(analise);
      const arquivo = salvar(analise, texto);
      log('info', `Teste da internet: ${analise.geral}, ${analise.tipo || 'sem rede'}, ${analise.problemas.length} problema(s).`);
      const corpo = corpoRelato(texto, analise, origem);
      let enviado = false;
      if (!enviar) enviado = false;
      else if (relatos && pedido != null) enviado = await responderPedido({ fetch, cfg: relatos, numero: pedido, corpo, versao: versao || '' });
      else if (relatos) {
        const r = await enviarRelato({ fetch, cfg: relatos, versao: versao || '', titulo: tituloRelato(analise, origem), corpo });
        enviado = r.ok;
        if (!r.ok) log('warn', `Relato da internet não foi enviado (${r.erro}).`);
      }
      if (enviado) log('info', `Relato da internet enviado${pedido != null ? ` no pedido ${pedido}` : ''}.`);
      return { analise, texto, arquivo, enviado, fala: falaInternet(analise, { arquivo: !!arquivo, enviado }) };
    })().finally(() => { rodando = null; });
    return rodando;
  }

  function falar(texto) {
    if (companion.internetFalar?.(texto)) { pendente = null; return true; }
    pendente = { texto, ate: now() + 12 * 3600e3 };
    later(tentarPendente, 120e3);
    return false;
  }

  // Fala que esperou (Trabalho, tela cheia, escondido): tenta de novo a cada 2 min por até 12 h.
  function tentarPendente() {
    if (!pendente) return;
    if (pendente.ate < now()) { pendente = null; return; }
    if (companion.internetFalar?.(pendente.texto)) { pendente = null; return; }
    later(tentarPendente, 120e3);
  }

  const lerJson = (f, padrao) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return padrao; } };
  const gravarJson = (f, v) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, JSON.stringify(v)); };
  /** Sucesso = relatório entregue ao João (ou, num build sem token, o teste concluído). */
  const sucesso = (r) => (relatos ? r.enviado : true);

  // Regra do João (08/12/2026): o teste automático roda UMA vez com sucesso na vida; depois só por pedido dele.
  async function automatico() {
    if (lerJson(marca, null)?.ok) return;
    try {
      const r = await testar({ origem: 'automático' });
      if (sucesso(r)) { gravarJson(marca, { ok: true, versao, quando: new Date(now()).toISOString() }); falar(r.fala); return; }
    } catch (e) { log('warn', `Teste automático da internet falhou: ${e.message}`); }
    later(automatico, INTERNET_REPETIR_MS); // não deu certo (sem internet, por exemplo): tenta de novo
  }

  // Pedidos do João: issue "Pedido: testar internet" aberta no repositório dos relatos.
  async function verPedidos() {
    try {
      const feitos = lerJson(atendidos, { numeros: [] });
      for (const p of await listarPedidos({ fetch, cfg: relatos, versao: versao || '' })) {
        if (feitos.numeros.includes(p.numero) || rodando || aplicando) continue;
        let ok = false;
        if (p.tipo === 'testar') {
          const r = await testar({ origem: `pedido do João #${p.numero}`, pedido: p.numero });
          ok = r.enviado; if (ok) falar(r.fala);
        } else {
          const r = await aplicar(p);
          if (r === 'depois') continue; // tela cheia ou modo Trabalho: espera o próximo giro
          ok = r;
        }
        if (ok) { feitos.numeros = [...feitos.numeros, p.numero].slice(-200); gravarJson(atendidos, feitos); }
      }
    } catch (e) { log('warn', `Pedidos do João não foram lidos: ${e.message}`); }
    later(verPedidos, INTERNET_PEDIDOS_MS);
  }

  // ------------------------------------------------ ações mandadas pelo João (0.49.4)
  let aplicando = false;
  const scriptPath = path.join(dir, 'aplicar.ps1');
  const saidaPath = path.join(dir, 'aplicar-resultado.json');

  /** Roda as ações de administrador num único PowerShell elevado (uma confirmação do UAC). */
  function rodarAdmin(ids) {
    fs.mkdirSync(dir, { recursive: true });
    fs.rmSync(saidaPath, { force: true });
    fs.writeFileSync(scriptPath, `\ufeff${scriptAdmin(ids, saidaPath)}`);
    const lancador = 'try { $p = Start-Process powershell.exe -ArgumentList @("-NoProfile","-ExecutionPolicy","Bypass","-WindowStyle","Hidden","-File",(\'"\' + $env:JOJO_ACAO_SCRIPT + \'"\')) -Verb RunAs -Wait -PassThru; exit $p.ExitCode } catch { exit 1223 }';
    return new Promise((resolve) => {
      execFile('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', Buffer.from(lancador, 'utf16le').toString('base64')],
        { windowsHide: true, timeout: 25 * 60e3, env: { ...process.env, JOJO_ACAO_SCRIPT: scriptPath } }, (erro) => {
          const r = lerJson(saidaPath, null);
          resolve({ r, recusado: !r && (erro?.code === 1223 || erro?.code === 1) });
        });
    });
  }

  /** Pedido "aplicar": devolve true (respondido), false (tentar de novo) ou 'depois' (ela ocupada). */
  async function aplicar(p) {
    const ids = acoesDoPedido(p.corpo);
    if (!ids.length) return responderPedido({ fetch, cfg: relatos, numero: p.numero, versao: versao || '',
      corpo: `Nenhuma ação conhecida neste pedido. Ações aceitas: ${Object.keys(ACOES_INTERNET).join(', ')}.` });
    const admin = ids.filter((id) => ACOES_INTERNET[id].admin);
    if (admin.length && (companion.fullscreenHidden || companion.work)) return 'depois';
    aplicando = true;
    try {
      log('info', `Pedido ${p.numero} do João: aplicando ${ids.join(', ')}.`);
      let resultado = { r: null, recusado: false };
      if (admin.length) {
        companion.internetFalar?.(FALA_AVISO);
        await esperar(20e3);
        resultado = admin.length ? await rodarAdmin(admin) : resultado;
        await esperar(15e3); // a placa volta depois de reiniciar
      }
      const depois = await testar({ origem: `depois das ações do pedido #${p.numero}`, enviar: false }).catch(() => null);
      if (ids.includes('monitor-24h')) iniciarMonitor(p.numero);
      const corpo = [relatorioAcoes(ids, resultado.r, { recusado: resultado.recusado }), '', '```', depois ? depois.texto : 'Teste depois das ações falhou.', '```'].join('\n');
      const ok = await responderPedido({ fetch, cfg: relatos, numero: p.numero, corpo, versao: versao || '', fechar: !ids.includes('monitor-24h') });
      falar(resultado.recusado ? FALA_RECUSOU : FALA_FEITO);
      return ok;
    } finally { aplicando = false; }
  }

  // ------------------------------------------------ monitor de 24 h
  const monitorPath = path.join(dir, 'monitor.json');
  let monitorTimer = null;
  function iniciarMonitor(numero) {
    gravarJson(monitorPath, { pedido: numero, inicio: now(), fim: now() + 24 * 3600e3, amostras: [] });
    agendarMonitor();
  }
  function agendarMonitor() { if (!monitorTimer) monitorTimer = later(passoMonitor, MONITOR_PASSO_MS); }
  async function passoMonitor() {
    monitorTimer = null;
    const m = lerJson(monitorPath, null);
    if (!m) return;
    if (now() >= m.fim) {
      const ok = await responderPedido({ fetch, cfg: relatos, numero: m.pedido, versao: versao || '', corpo: ['```', relatorioMonitor(resumirMonitor(m.amostras)), '```'].join('\n') });
      if (ok) fs.rmSync(monitorPath, { force: true }); else agendarMonitor();
      return;
    }
    const tempos = (await Promise.all([conectar('1.1.1.1', 443), conectar('8.8.8.8', 443)])).filter((x) => x != null);
    const amostra = { t: now(), internet: tempos.length > 0, ms: tempos.length ? Math.min(...tempos) : null };
    if (m.amostras.length % 5 === 0) amostra.dns = await dnsMedir(['google.com']).then((x) => !!x[0] && x[0].ms != null).catch(() => false);
    m.amostras.push(amostra);
    gravarJson(monitorPath, m);
    agendarMonitor();
  }

  function start() {
    if (relatos && lerJson(monitorPath, null)) agendarMonitor(); // monitor que ficou no meio (PC desligou)
    const auto = !lerJson(marca, null)?.ok;
    if (auto) later(automatico, INTERNET_AUTO_MS);
    if (relatos) later(verPedidos, INTERNET_PRIMEIRO_PEDIDO_MS);
    return auto;
  }

  return { start, testar, coletar, automatico, verPedidos, aplicar, passoMonitor, get pendente() { return pendente; } };
}
