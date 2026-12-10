// Ações na internet do PC (0.49.4, ordem do João em 09/12/2026: "Aplica tudo pra otimizar"). O João manda pelo
// repositório privado dos relatos (issue "Pedido: aplicar internet" com os ids das ações no texto); o JoJo só
// aplica ações desta lista fechada, nunca um comando livre. As que mexem no Windows rodam num único script com
// uma confirmação de administrador (UAC); o resultado de cada uma volta no próprio pedido.

export const ACOES_INTERNET = Object.freeze({
  'energia-cabo': { admin: true, nome: 'Desligar a economia de energia da placa de rede (Energy-Efficient Ethernet, Green Ethernet, Power Saving Mode, Gigabit Lite) e não deixar o Windows desligar a placa' },
  'dns-cloudflare': { admin: true, nome: 'DNS do PC fixo em Cloudflare (1.1.1.1 e 1.0.0.1)' },
  'dns-google': { admin: true, nome: 'DNS do PC fixo em Google (8.8.8.8 e 8.8.4.4)' },
  'dns-automatico': { admin: true, nome: 'DNS do PC de volta para o automático do roteador' },
  'energia-wifi': { admin: true, nome: 'Wi-Fi em desempenho máximo: desligar a economia de energia do rádio e do plano de energia' },
  'preferir-cabo': { admin: true, nome: 'Dar preferência ao cabo quando ele tiver internet (Wi-Fi fica de reserva)' },
  'limpar-dns': { admin: true, nome: 'Limpar o cache de DNS e renovar o IP' },
  'driver-rede': { admin: true, nome: 'Procurar e instalar driver novo da placa de rede pelo Windows Update' },
  'monitor-24h': { admin: false, nome: 'Monitorar a conexão por 24 horas e relatar cada queda' },
});

/** Título de pedido de ações. */
export const PEDIDO_APLICAR = /^\s*pedido\s*:\s*aplicar\b/i;

/** Ids de ações citados no texto do pedido, na ordem da lista fechada. */
export function acoesDoPedido(texto) {
  const t = String(texto || '').toLowerCase();
  return Object.keys(ACOES_INTERNET).filter((id) => new RegExp(`(^|[^a-z0-9-])${id}([^a-z0-9-]|$)`).test(t));
}

// Script elevado: só as ações escolhidas, cada uma em try, resultado em JSON no arquivo indicado.
const PARTES = {
  'energia-cabo': [
    '$r.energia = @()',
    'foreach ($p in @(Get-NetAdapterAdvancedProperty -Name $ad.Name | Where-Object { $_.DisplayName -match "Energy.?Efficient|Green Ethernet|Power Saving|Gigabit Lite|Advanced EEE|Economia de energia|Eficiência de energia|Ethernet verde" })) {',
    '  $off = $p.ValidDisplayValues | Where-Object { $_ -match "^(Disabled|Desativad|Desabilitad|Off|Deslig)" } | Select-Object -First 1',
    '  if ($off -and $p.DisplayValue -ne $off) { try { Set-NetAdapterAdvancedProperty -Name $ad.Name -DisplayName $p.DisplayName -DisplayValue $off -NoRestart -ErrorAction Stop; $r.energia += "$($p.DisplayName): $($p.DisplayValue) -> $off" } catch { $r.energia += "$($p.DisplayName): ERRO $($_.Exception.Message)" } }',
    '  elseif ($off) { $r.energia += "$($p.DisplayName): já estava $off" }',
    '}',
    'try { $pm = Get-NetAdapterPowerManagement -Name $ad.Name -ErrorAction Stop; if ($pm.AllowComputerToTurnOffDevice -eq "Enabled") { $pm.AllowComputerToTurnOffDevice = "Disabled"; $pm | Set-NetAdapterPowerManagement -ErrorAction Stop; $r.energia += "Windows desligar a placa: Enabled -> Disabled" } else { $r.energia += "Windows desligar a placa: $($pm.AllowComputerToTurnOffDevice)" } } catch { $r.energia += "Windows desligar a placa: ERRO $($_.Exception.Message)" }',
    'try { Restart-NetAdapter -Name $ad.Name -Confirm:$false -ErrorAction Stop; Start-Sleep -Seconds 8; $r.energia += "Placa reiniciada para valer" } catch { $r.energia += "Reiniciar a placa: ERRO $($_.Exception.Message)" }',
  ],
  'dns-cloudflare': [
    '$fis = @(Get-NetAdapter -Physical | Where-Object { $_.Status -eq "Up" })',
    '$r.dns = @()',
    'foreach ($a in $fis) { try { Set-DnsClientServerAddress -InterfaceIndex $a.ifIndex -ServerAddresses @("1.1.1.1","1.0.0.1") -ErrorAction Stop; $r.dns += "$($a.InterfaceDescription): Cloudflare 1.1.1.1, 1.0.0.1" } catch { $r.dns += "$($a.InterfaceDescription): ERRO $($_.Exception.Message)" } }',
  ],
  'dns-google': [
    '$fis = @(Get-NetAdapter -Physical | Where-Object { $_.Status -eq "Up" })',
    '$r.dns = @()',
    'foreach ($a in $fis) { try { Set-DnsClientServerAddress -InterfaceIndex $a.ifIndex -ServerAddresses @("8.8.8.8","8.8.4.4") -ErrorAction Stop; $r.dns += "$($a.InterfaceDescription): Google 8.8.8.8, 8.8.4.4" } catch { $r.dns += "$($a.InterfaceDescription): ERRO $($_.Exception.Message)" } }',
  ],
  'dns-automatico': [
    '$fis = @(Get-NetAdapter -Physical | Where-Object { $_.Status -eq "Up" })',
    '$r.dns = @()',
    'foreach ($a in $fis) { try { Set-DnsClientServerAddress -InterfaceIndex $a.ifIndex -ResetServerAddresses -ErrorAction Stop; $r.dns += "$($a.InterfaceDescription): automático (roteador)" } catch { $r.dns += "$($a.InterfaceDescription): ERRO $($_.Exception.Message)" } }',
  ],
  'limpar-dns': ['try { Clear-DnsClientCache; ipconfig /renew | Out-Null; $r.limpar = "cache de DNS limpo e IP renovado" } catch { $r.limpar = "ERRO $($_.Exception.Message)" }'],
  'energia-wifi': [
    '$r.wifi = @()',
    'foreach ($a in @(Get-NetAdapter -Physical | Where-Object { $_.Status -eq "Up" -and ($_.PhysicalMediaType -match "802\\.11|Wireless" -or $_.InterfaceDescription -match "Wi-?Fi|Wireless|WLAN") })) {',
    '  $mudou = $false',
    '  foreach ($p in @(Get-NetAdapterAdvancedProperty -Name $a.Name | Where-Object { $_.DisplayName -match "Power Sav|MIMO Power|Leisure|Economia de energia|U-?APSD" })) {',
    '    $off = $p.ValidDisplayValues | Where-Object { $_ -match "(Disabled|Desativad|Desabilitad|^Off|Deslig|No SMPS|Max(imum)? Performance|Desempenho)" } | Select-Object -First 1',
    '    if ($off -and $p.DisplayValue -ne $off) { try { Set-NetAdapterAdvancedProperty -Name $a.Name -DisplayName $p.DisplayName -DisplayValue $off -NoRestart -ErrorAction Stop; $mudou = $true; $r.wifi += "$($p.DisplayName): $($p.DisplayValue) -> $off" } catch { $r.wifi += "$($p.DisplayName): ERRO $($_.Exception.Message)" } }',
    '    elseif ($off) { $r.wifi += "$($p.DisplayName): já estava $off" }',
    '  }',
    '  try { $pm = Get-NetAdapterPowerManagement -Name $a.Name -ErrorAction Stop; if ($pm.AllowComputerToTurnOffDevice -eq "Enabled") { $pm.AllowComputerToTurnOffDevice = "Disabled"; $pm | Set-NetAdapterPowerManagement -ErrorAction Stop; $r.wifi += "Windows desligar o Wi-Fi: Enabled -> Disabled" } } catch { $r.wifi += "Windows desligar o Wi-Fi: ERRO $($_.Exception.Message)" }',
    '  if ($mudou) { try { Restart-NetAdapter -Name $a.Name -Confirm:$false -ErrorAction Stop; Start-Sleep -Seconds 10; $r.wifi += "Wi-Fi reiniciado para valer" } catch { $r.wifi += "Reiniciar o Wi-Fi: ERRO $($_.Exception.Message)" } }',
    '}',
    'try { & powercfg.exe /setacvalueindex SCHEME_CURRENT 19cbb8fa-5279-450e-9fac-8a3d5fedd0c1 12bbebe6-58d6-4636-95bb-3217ef867c1a 0 | Out-Null; & powercfg.exe /setdcvalueindex SCHEME_CURRENT 19cbb8fa-5279-450e-9fac-8a3d5fedd0c1 12bbebe6-58d6-4636-95bb-3217ef867c1a 0 | Out-Null; & powercfg.exe /setactive SCHEME_CURRENT | Out-Null; $r.wifi += "Plano de energia do Wi-Fi: desempenho máximo na tomada e na bateria" } catch { $r.wifi += "Plano de energia do Wi-Fi: ERRO $($_.Exception.Message)" }',
  ],
  'preferir-cabo': [
    '$r.cabo = @()',
    'foreach ($a in @(Get-NetAdapter -Physical | Where-Object { $_.Status -eq "Up" })) {',
    '  $wifi = ($a.PhysicalMediaType -match "802\\.11|Wireless" -or $a.InterfaceDescription -match "Wi-?Fi|Wireless|WLAN")',
    '  $m = if ($wifi) { 50 } else { 10 }',
    '  try { Set-NetIPInterface -InterfaceIndex $a.ifIndex -AddressFamily IPv4 -AutomaticMetric Disabled -InterfaceMetric $m -ErrorAction Stop; $r.cabo += "$($a.InterfaceDescription): prioridade $m" } catch { $r.cabo += "$($a.InterfaceDescription): ERRO $($_.Exception.Message)" }',
    '  $c = Get-NetIPConfiguration -InterfaceIndex $a.ifIndex',
    '  $gw = [string]($c.IPv4DefaultGateway | Select-Object -First 1).NextHop',
    '  $ip = [string]($c.IPv4Address | Select-Object -First 1).IPAddress',
    '  $r.cabo += "$($a.InterfaceDescription): " + $(if ($gw) { "roteador $gw" } elseif ($ip -like "169.254.*") { "SEM IP do roteador (169.254, DHCP falhou)" } else { "sem caminho para a internet (sem gateway)" })',
    '}',
  ],
  'driver-rede': [
    'try {',
    '  $s = New-Object -ComObject Microsoft.Update.Session; $busca = $s.CreateUpdateSearcher(); $res = $busca.Search("IsInstalled=0 and Type=\'Driver\'")',
    '  $ups = New-Object -ComObject Microsoft.Update.UpdateColl',
    '  foreach ($u in $res.Updates) { if ($u.DriverClass -eq "Net" -or $u.Title -match "Realtek|Ethernet|Network|LAN|Wi-?Fi|Wireless|Intel.*Net") { if (-not $u.EulaAccepted) { $u.AcceptEula() }; [void]$ups.Add($u) } }',
    '  if ($ups.Count -eq 0) { $r.driver = "nenhum driver de rede novo no Windows Update (atual: $($ad.DriverProvider) $($ad.DriverVersionString) de $($ad.DriverDate))" }',
    '  else { $d = $s.CreateUpdateDownloader(); $d.Updates = $ups; [void]$d.Download(); $i = $s.CreateUpdateInstaller(); $i.Updates = $ups; $ir = $i.Install();',
    '    $r.driver = "instalado: " + (($ups | ForEach-Object { $_.Title }) -join "; ") + " (código $($ir.ResultCode); reiniciar: $($ir.RebootRequired))" }',
    '} catch { $r.driver = "ERRO $($_.Exception.Message)" }',
  ],
};

// Ordem segura: energia (reinicia a placa) → driver → DNS → limpar/renovar por último.
const ORDEM_ADMIN = ['energia-cabo', 'energia-wifi', 'preferir-cabo', 'driver-rede', 'dns-cloudflare', 'dns-google', 'dns-automatico', 'limpar-dns'];

/**
 * Corpo das ações de administrador: monta `$r` com o resultado. Com `ids`, só as escolhidas; sem `ids` (ajudante
 * de administrador, 0.49.5), todas as da lista fechada, cada uma só se `$acoes` (vindo do pedido) a contém.
 */
export function corpoAdmin(ids = null) {
  const linhas = [
    '$r = [ordered]@{ inicio = (Get-Date).ToString("o") }',
    '$ad = (Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq "Up" } | Select-Object -First 1).NetAdapter',
    'if (-not $ad) { $r.erro = "nenhuma placa de rede com internet" } else {',
    '$r.placa = "$($ad.InterfaceDescription) ($($ad.PhysicalMediaType))"',
  ];
  for (const id of ORDEM_ADMIN) {
    if (ids) { if (ids.includes(id)) linhas.push(...PARTES[id]); continue; }
    linhas.push(`if ($acoes -contains '${id}') {`, ...PARTES[id], '}');
  }
  linhas.push('}', '$r.fim = (Get-Date).ToString("o")');
  return linhas;
}

/** Ids das ações que pedem administrador, na ordem em que rodam. */
export const ACOES_ADMIN = Object.freeze(ORDEM_ADMIN.filter((id) => ACOES_INTERNET[id]?.admin));

/** Script do PowerShell 5.1 que roda elevado. `saida` é o caminho do JSON de resultado. */
export function scriptAdmin(ids, saida) {
  const linhas = ['$ErrorActionPreference = "Continue"', ...corpoAdmin(ids)];
  linhas.push(`[System.IO.File]::WriteAllText('${String(saida).replace(/'/g, "''")}', (ConvertTo-Json -Depth 4 -InputObject $r), [System.Text.UTF8Encoding]::new($false))`);
  return linhas.join('\n');
}

/** Texto do resultado das ações para o comentário no pedido. */
export function relatorioAcoes(ids, r, { recusado = false } = {}) {
  const L = ['AÇÕES APLICADAS PELO JoJo', ''];
  if (recusado) { L.push('A confirmação de administrador foi recusada ou fechada no PC dela: nenhuma ação de administrador foi aplicada.'); }
  else if (r?.erro) L.push(`Não aplicado: ${r.erro}.`);
  else {
    if (r?.placa) L.push(`Placa: ${r.placa}`);
    if (ids.includes('energia-cabo')) { L.push('Economia de energia da placa:'); for (const x of [].concat(r?.energia || ['nada encontrado'])) L.push(`- ${x}`); }
    if (ids.includes('energia-wifi')) { L.push('Wi-Fi em desempenho máximo:'); for (const x of [].concat(r?.wifi || ['nada encontrado'])) L.push(`- ${x}`); }
    if (ids.includes('preferir-cabo')) { L.push('Preferência pelo cabo:'); for (const x of [].concat(r?.cabo || ['nada encontrado'])) L.push(`- ${x}`); }
    if (ids.includes('driver-rede')) L.push(`Driver: ${r?.driver || 'sem resposta'}`);
    if (ids.some((x) => x.startsWith('dns-'))) { L.push('DNS:'); for (const x of [].concat(r?.dns || ['sem resposta'])) L.push(`- ${x}`); }
    if (ids.includes('limpar-dns')) L.push(`Limpeza: ${r?.limpar || 'sem resposta'}`);
  }
  if (ids.includes('monitor-24h')) L.push('', 'Monitor de 24 horas: começou agora; o relatório das quedas chega neste pedido quando terminar.');
  return L.join('\n');
}

// ------------------------------------------------------------------ monitor de 24 h

/**
 * Amostra de um minuto: { t, internet: boolean, ms, dns?: boolean }. Junta as amostras em quedas (minutos seguidos
 * sem internet) e resume latência e DNS.
 */
export function resumirMonitor(amostras, { fuso = 'America/Sao_Paulo' } = {}) {
  const lista = (Array.isArray(amostras) ? amostras : []).filter((a) => a && Number.isFinite(a.t)).sort((a, b) => a.t - b.t);
  const quedas = [];
  let atual = null;
  for (const a of lista) {
    if (!a.internet) { if (!atual) atual = { inicio: a.t, fim: a.t, minutos: 0 }; atual.fim = a.t; atual.minutos++; }
    else if (atual) { quedas.push(atual); atual = null; }
  }
  if (atual) quedas.push(atual);
  const ms = lista.filter((a) => a.internet && Number.isFinite(a.ms)).map((a) => a.ms).sort((x, y) => x - y);
  const pct = (p) => (ms.length ? ms[Math.min(ms.length - 1, Math.floor(p * ms.length))] : null);
  const dns = lista.filter((a) => typeof a.dns === 'boolean');
  const hora = (t) => new Date(t).toLocaleString('pt-BR', { timeZone: fuso, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return {
    minutos: lista.length, semInternet: lista.filter((a) => !a.internet).length, quedas: quedas.map((q) => ({ ...q, texto: `${hora(q.inicio)} — ${q.minutos} min` })),
    mediana: pct(0.5), p95: pct(0.95), lentos: ms.filter((x) => x > 150).length,
    dnsTestes: dns.length, dnsFalhas: dns.filter((a) => !a.dns).length,
    de: lista[0] ? hora(lista[0].t) : null, ate: lista.at(-1) ? hora(lista.at(-1).t) : null,
  };
}

export function relatorioMonitor(m) {
  const L = ['MONITOR DE 24 HORAS — JoJo Companion', `Período: ${m.de || '—'} até ${m.ate || '—'} (horário de Brasília), ${m.minutos} minutos medidos (PC ligado)`, ''];
  L.push(`Minutos sem internet: ${m.semInternet} (${m.minutos ? Math.round((m.semInternet / m.minutos) * 1000) / 10 : 0}%)`);
  L.push(`Quedas: ${m.quedas.length}`);
  for (const q of m.quedas.slice(0, 60)) L.push(`- ${q.texto}`);
  if (m.quedas.length > 60) L.push(`- … mais ${m.quedas.length - 60}`);
  L.push(`Resposta até a internet: mediana ${m.mediana ?? '—'} ms, 95% abaixo de ${m.p95 ?? '—'} ms, ${m.lentos} minuto(s) acima de 150 ms`);
  L.push(`DNS: ${m.dnsFalhas} falha(s) em ${m.dnsTestes} testes`);
  L.push('', m.semInternet === 0 && m.dnsFalhas === 0 ? 'Nenhuma queda: a conexão ficou estável o tempo todo.' : 'Houve instabilidade: os horários acima mostram quando.');
  return L.join('\n');
}
