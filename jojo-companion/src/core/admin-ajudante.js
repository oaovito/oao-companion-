// Ajudante de administrador (0.49.5, pedido do João em 09/12/2026: "faz o necessário pra que não se precise ficar
// aceitando coisas como administrador"). Mecanismo suportado pelo Windows: uma Tarefa Agendada com "executar com
// privilégios mais altos", registrada UMA vez com uma confirmação de administrador (UAC). Depois, o JoJo (sem
// elevação) deixa um pedido numa fila e dispara a tarefa com `schtasks /run`: o Windows roda o ajudante elevado,
// sem janela de confirmação. O JoJo em si nunca roda elevado.
//
// Segurança: o ajudante fica em %ProgramData%\JoJo Companion\Ajudante com permissão de escrita só para
// Administradores e SYSTEM (dono: Administradores), então nada sem elevação consegue trocar o script. Ele só
// executa ações de uma lista fechada (as de rede da 0.49.4 e o desinstalador oficial e assinado do Discord); o
// pedido na fila escolhe ids da lista, nunca um comando. Ids desconhecidos são ignorados.
import { createHash } from 'node:crypto';
import { corpoAdmin, ACOES_ADMIN } from './internet-acoes.js';
import { DISCORD_VARIANTS } from './discord-detect.js';

export const AJUDANTE_PASTA_TAREFA = '\\JoJo Companion\\';
export const AJUDANTE_NOME_TAREFA = 'Ajudante';
export const AJUDANTE_TAREFA = `${AJUDANTE_PASTA_TAREFA}${AJUDANTE_NOME_TAREFA}`;
/** Pasta do sistema, relativa a %ProgramData%. */
export const AJUDANTE_PASTA = 'JoJo Companion\\Ajudante';
export const AJUDANTE_TIPOS = Object.freeze(['internet', 'discord', 'teste']); // teste: só diz se rodou elevado

const q = (s) => `'${String(s).replace(/'/g, "''")}'`; // texto literal do PowerShell

/** Caminho que pode ir para dentro de um script e do argumento da tarefa. */
export function caminhoSeguro(p) {
  const s = String(p || '');
  return /^([A-Za-z]:\\|\/)/.test(s) && !/["\r\n%<>|*?`]/.test(s) && s.length < 240;
}

/** Usuário do Windows no formato DOMINIO\nome (quem roda a tarefa: a própria Emanuele). */
export function usuarioSeguro(u) {
  const s = String(u || '');
  return /^[^"\\/\r\n\[\]:;|=,+*?<>@']{1,64}\\[^"\\/\r\n\[\]:;|=,+*?<>@']{1,64}$/.test(s);
}

/** Pedido validado para a fila. Devolve null se não for um pedido aceito. */
export function pedidoValido(p) {
  if (!p || typeof p !== 'object' || !AJUDANTE_TIPOS.includes(p.tipo)) return null;
  if (p.tipo === 'teste') return { tipo: 'teste' };
  if (p.tipo === 'internet') {
    const acoes = ACOES_ADMIN.filter((id) => Array.isArray(p.acoes) && p.acoes.includes(id));
    return acoes.length ? { tipo: 'internet', acoes } : null;
  }
  const v = DISCORD_VARIANTS.find((x) => x.id === p.variante);
  return v ? { tipo: 'discord', variante: v.id } : null;
}

/** Desinstalador do Discord para todos os usuários: só o Update.exe oficial, assinado pela Discord. */
function corpoDiscord() {
  const pastas = DISCORD_VARIANTS.map((v) => `${q(v.id)} = ${q(v.pasta)}`).join('; ');
  return [
    'function Acao-Discord([string]$v) {',
    `  $pastas = @{ ${pastas} }`,
    '  $r = [ordered]@{ variante = $v; ok = $false }',
    '  $pasta = $pastas[$v]; if (-not $pasta) { $r.erro = "edição desconhecida"; return $r }',
    '  $u = $null',
    '  foreach ($k in @("HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\$pasta", "HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\$pasta")) { $x = (Get-ItemProperty -LiteralPath $k -ErrorAction SilentlyContinue).UninstallString; if ($x) { $u = [string]$x; break } }',
    '  if (-not $u) { $r.erro = "desinstalador não encontrado"; return $r }',
    '  if ($u -notmatch (\'^"?([A-Za-z]:\\\\[^"%<>|*?]+\\\\\' + [regex]::Escape($pasta) + \'\\\\Update\\.exe)"?\\s+--uninstall(\\s+-s)?\\s*$\')) { $r.erro = "desinstalador fora do padrão do Discord"; return $r }',
    '  $exe = $Matches[1]',
    '  $sig = Get-AuthenticodeSignature -LiteralPath $exe',
    '  if ($sig.Status -ne "Valid" -or $sig.SignerCertificate.Subject -notmatch "Discord") { $r.erro = "assinatura do Discord não confere"; return $r }',
    '  $p = Start-Process -FilePath $exe -ArgumentList @("--uninstall", "-s") -Wait -PassThru',
    '  $r.codigo = $p.ExitCode; $r.ok = ($p.ExitCode -eq 0)',
    '  return $r',
    '}',
  ];
}

/**
 * O script do ajudante (PowerShell 5.1). Roda elevado pela tarefa, com `-Fila <pasta do JoJo>`: atende cada
 * `pedido-<id>.json` da fila e grava `resultado-<id>.json`. Sem argumentos livres, sem comandos vindos da fila.
 */
export function scriptAjudante() {
  return [
    '# JoJo Companion — ajudante de administrador. Gerado pelo JoJo; não editar.',
    '# Só executa ações da lista fechada abaixo. Remover: schtasks /delete /tn "\\JoJo Companion\\Ajudante" /f (como administrador).',
    'param([Parameter(Mandatory = $true)][string]$Fila)',
    '$ErrorActionPreference = "Continue"',
    'function Gravar([string]$arq, $obj) { [System.IO.File]::WriteAllText($arq, (ConvertTo-Json -Depth 5 -InputObject $obj), [System.Text.UTF8Encoding]::new($false)) }',
    'function Acao-Internet([string[]]$acoes) {',
    ...corpoAdmin().map((l) => `  ${l}`),
    '  return $r',
    '}',
    ...corpoDiscord(),
    `$validas = @(${ACOES_ADMIN.map(q).join(', ')})`,
    'if (-not (Test-Path -LiteralPath $Fila -PathType Container)) { exit 2 }',
    'for ($volta = 0; $volta -lt 20; $volta++) {',
    '  $pedidos = @(Get-ChildItem -LiteralPath $Fila -Filter "pedido-*.json" -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime)',
    '  if ($pedidos.Count -eq 0) { break }',
    '  foreach ($f in $pedidos) {',
    '    $id = $f.BaseName.Substring(7)',
    '    $texto = $null; try { $texto = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8) } catch { }',
    '    Remove-Item -LiteralPath $f.FullName -Force -ErrorAction SilentlyContinue',
    '    if ($id -notmatch "^[a-z0-9-]{6,40}$" -or $texto -eq $null -or $texto.Length -gt 4096) { continue }',
    '    $saida = Join-Path $Fila ("resultado-" + $id + ".json")',
    '    try {',
    '      $p = $texto | ConvertFrom-Json',
    '      if ($p.tipo -eq "internet") {',
    '        $acoes = @(@($p.acoes) | ForEach-Object { [string]$_ } | Where-Object { $validas -contains $_ })',
    '        if ($acoes.Count -eq 0) { $r = [ordered]@{ erro = "nenhuma ação conhecida" } } else { $r = Acao-Internet $acoes }',
    '      } elseif ($p.tipo -eq "discord") { $r = Acao-Discord ([string]$p.variante) }',
    '      elseif ($p.tipo -eq "teste") { $r = [ordered]@{ ok = $true; elevado = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) } }',
    '      else { $r = [ordered]@{ erro = "tipo de pedido desconhecido" } }',
    '    } catch { $r = [ordered]@{ erro = [string]$_.Exception.Message } }',
    '    Gravar $saida $r',
    '  }',
    '}',
  ].join('\r\n');
}

/** Impressão digital do ajudante: muda quando a lista de ações muda (aí o JoJo pede para atualizar, uma vez). */
export function versaoAjudante(script = scriptAjudante()) {
  return createHash('sha256').update(script).digest('hex').slice(0, 16);
}

/**
 * Script de instalação (roda UMA vez, elevado pelo UAC): copia o ajudante para a pasta protegida, trava as
 * permissões, registra a tarefa "\JoJo Companion\Ajudante" (sob demanda, privilégios mais altos, só com ela
 * logada, sem senha guardada) e já atende o pedido que estava esperando na fila.
 */
export function scriptInstalacao({ origem, fila, usuario, saida }) {
  for (const c of [origem, fila, saida]) if (!caminhoSeguro(c)) throw new Error('Caminho inválido para o ajudante de administrador.');
  if (!usuarioSeguro(usuario)) throw new Error('Usuário do Windows inválido para o ajudante de administrador.');
  return [
    '$ErrorActionPreference = "Stop"',
    '$res = [ordered]@{ ok = $false; inicio = (Get-Date).ToString("o") }',
    `$fila = ${q(fila)}`,
    'try {',
    // 0.49.6 no PC dela: a atualização do ajudante caiu com "acesso negado" no ajudante.ps1 antigo. Confere se a
    // janela deu administrador de verdade e, antes de trocar os arquivos, toma posse e refaz a permissão deles.
    '  $res.admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)',
    '  if (-not $res.admin) { throw "a janela do Windows não deu administrador (conta sem administrador ou UAC desligado)" }',
    '  $raiz = Join-Path $env:ProgramData "JoJo Companion"',
    `  $pasta = Join-Path $env:ProgramData ${q(AJUDANTE_PASTA)}`,
    '  New-Item -ItemType Directory -Force -Path $pasta | Out-Null',
    // Dono = Administradores; escrita só Administradores/SYSTEM; Usuários só leem e executam.
    '  foreach ($d in @($raiz, $pasta)) { & icacls.exe $d /setowner "*S-1-5-32-544" /T /C /Q | Out-Null; & icacls.exe $d /inheritance:r /grant:r "*S-1-5-32-544:(OI)(CI)F" "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-545:(OI)(CI)RX" /T /C /Q | Out-Null }',
    '  $arquivo = Join-Path $pasta "ajudante.ps1"',
    `  try { & schtasks.exe /end /tn ${q(AJUDANTE_TAREFA)} 2>$null | Out-Null } catch { }`,
    '  foreach ($velho in @($arquivo, (Join-Path $pasta "config.json"))) { if (Test-Path -LiteralPath $velho) {',
    '    & takeown.exe /F $velho /A | Out-Null; & icacls.exe $velho /reset /C /Q | Out-Null',
    '    try { [System.IO.File]::SetAttributes($velho, [System.IO.FileAttributes]::Normal) } catch { }',
    '    try { Remove-Item -LiteralPath $velho -Force -ErrorAction Stop } catch { $res.aviso = "não apagou o antigo: " + $_.Exception.Message }',
    '  } }',
    `  Copy-Item -LiteralPath ${q(origem)} -Destination $arquivo -Force`,
    '  & icacls.exe $arquivo /setowner "*S-1-5-32-544" /C /Q | Out-Null',
    '  [System.IO.File]::WriteAllText((Join-Path $pasta "config.json"), (ConvertTo-Json -InputObject ([ordered]@{ fila = $fila })), [System.Text.UTF8Encoding]::new($false))',
    '  $ps = Join-Path $env:SystemRoot "System32\\WindowsPowerShell\\v1.0\\powershell.exe"',
    `  $acao = New-ScheduledTaskAction -Execute $ps -Argument ('-NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $arquivo + '" -Fila "' + $fila + '"')`,
    `  $quem = New-ScheduledTaskPrincipal -UserId ${q(usuario)} -LogonType Interactive -RunLevel Highest`,
    '  $cfg = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 40) -MultipleInstances IgnoreNew',
    `  Register-ScheduledTask -TaskPath ${q(AJUDANTE_PASTA_TAREFA)} -TaskName ${q(AJUDANTE_NOME_TAREFA)} -Action $acao -Principal $quem -Settings $cfg -Description "JoJo Companion: ações de administrador autorizadas uma vez (lista fechada)." -Force | Out-Null`,
    // Garante que ela (sem elevação) possa disparar a tarefa: leitura + execução para o próprio usuário.
    '  try {',
    `    $sid = ([System.Security.Principal.NTAccount]${q(usuario)}).Translate([System.Security.Principal.SecurityIdentifier]).Value`,
    '    $svc = New-Object -ComObject Schedule.Service; $svc.Connect()',
    `    $t = $svc.GetFolder(${q(AJUDANTE_PASTA_TAREFA.replace(/\\$/, ''))}).GetTask(${q(AJUDANTE_NOME_TAREFA)})`,
    '    $sd = $t.GetSecurityDescriptor(4)',
    '    if ($sd -notmatch [regex]::Escape($sid)) { $t.SetSecurityDescriptor(($sd + "(A;;GRGX;;;" + $sid + ")"), 0) }',
    '  } catch { $res.aviso = "permissão da tarefa: " + $_.Exception.Message }',
    '  $res.ok = $true',
    '} catch { $res.erro = [string]$_.Exception.Message; try { $res.erro += " (admin: " + $res.admin + "; dono: " + (Get-Acl -LiteralPath (Join-Path $env:ProgramData ' + q(AJUDANTE_PASTA + '\\ajudante.ps1') + ')).Owner + ")" } catch { } }',
    '$res.fim = (Get-Date).ToString("o")',
    `[System.IO.File]::WriteAllText(${q(saida)}, (ConvertTo-Json -InputObject $res), [System.Text.UTF8Encoding]::new($false))`,
    'if ($res.ok) { & (Join-Path $pasta "ajudante.ps1") -Fila $fila }',
  ].join('\r\n');
}
