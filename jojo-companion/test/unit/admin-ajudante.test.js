import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scriptAjudante, scriptInstalacao, pedidoValido, versaoAjudante, caminhoSeguro, usuarioSeguro, AJUDANTE_TAREFA } from '../../src/core/admin-ajudante.js';
import { createAjudanteAdmin, FALA_AJUDANTE_AVISO, FALA_AJUDANTE_FEITO, FALA_AJUDANTE_RECUSOU, AJUDANTE_PEGOU_MS } from '../../src/main/admin-ajudante.js';
import { createDiscordSystem } from '../../src/main/discord-system.js';

test('pedido: só a lista fechada passa para a fila', () => {
  assert.deepEqual(pedidoValido({ tipo: 'internet', acoes: ['limpar-dns', 'energia-cabo', 'monitor-24h', 'format c:'] }), { tipo: 'internet', acoes: ['energia-cabo', 'limpar-dns'] });
  assert.equal(pedidoValido({ tipo: 'internet', acoes: ['calc.exe'] }), null);
  assert.deepEqual(pedidoValido({ tipo: 'discord', variante: 'ptb', file: 'C:\\evil.exe' }), { tipo: 'discord', variante: 'ptb' });
  assert.equal(pedidoValido({ tipo: 'discord', variante: 'steam' }), null);
  assert.equal(pedidoValido({ tipo: 'comando', cmd: 'calc' }), null);
  assert.equal(pedidoValido(null), null);
});

test('ajudante: nenhum comando vindo da fila, só ids conhecidos e o desinstalador assinado do Discord', () => {
  const s = scriptAjudante();
  assert.doesNotMatch(s, /Invoke-Expression|\biex\b|& \$p|ScriptBlock\]::Create/);
  assert.match(s, /\$validas = @\('energia-cabo', 'energia-wifi', 'preferir-cabo', 'driver-rede', 'dns-cloudflare', 'dns-google', 'dns-automatico', 'limpar-dns'\)/);
  assert.match(s, /Where-Object \{ \$validas -contains \$_ \}/);
  assert.match(s, /\^\[a-z0-9-\]\{6,40\}\$/, 'id do pedido sem caminho');
  assert.match(s, /Get-AuthenticodeSignature[\s\S]*-notmatch "Discord"/);
  assert.match(s, /if \(\$acoes -contains 'energia-cabo'\) \{[\s\S]*Energy\.\?Efficient/);
  assert.equal(versaoAjudante(s), versaoAjudante(scriptAjudante()), 'versão estável');
});

test('instalação: pasta protegida, tarefa elevada sob demanda e só para ela', () => {
  const s = scriptInstalacao({ origem: "C:\\Users\\Manu D'Ávila\\AppData\\Roaming\\JoJo Companion\\ajudante\\ajudante.ps1", fila: "C:\\Users\\Manu D'Ávila\\AppData\\Roaming\\JoJo Companion\\ajudante", usuario: 'PC-MANU\\Manu', saida: 'C:\\x\\i.json' });
  assert.match(s, /\/setowner "\*S-1-5-32-544"/);
  assert.match(s, /\/inheritance:r \/grant:r "\*S-1-5-32-544:\(OI\)\(CI\)F" "\*S-1-5-18:\(OI\)\(CI\)F" "\*S-1-5-32-545:\(OI\)\(CI\)RX"/);
  assert.match(s, /-UserId 'PC-MANU\\Manu' -LogonType Interactive -RunLevel Highest/);
  assert.match(s, /-TaskPath '\\JoJo Companion\\' -TaskName 'Ajudante'/);
  assert.doesNotMatch(s, /New-ScheduledTaskTrigger/, 'sem gatilho: só roda quando o JoJo pede');
  // 0.49.7: atualizar o ajudante não cai mais em "acesso negado" no arquivo antigo, e o erro diz se houve administrador.
  assert.match(s, /IsInRole\(\[Security\.Principal\.WindowsBuiltInRole\]::Administrator\)/);
  assert.ok(s.indexOf('takeown.exe /F $velho /A') < s.indexOf('Copy-Item'), 'toma posse do antigo antes de copiar');
  assert.ok(s.indexOf('schtasks.exe /end') < s.indexOf('Remove-Item -LiteralPath $velho'), 'para o ajudante antigo antes de apagar');
  assert.match(s, /\(admin: " \+ \$res\.admin \+ "; dono: "/);
  assert.match(s, /\$fila = 'C:\\Users\\Manu D''Ávila\\/, 'apóstrofo escapado');
  assert.throws(() => scriptInstalacao({ origem: 'C:\\a"b', fila: 'C:\\f', usuario: 'PC\\M', saida: 'C:\\s' }));
  assert.throws(() => scriptInstalacao({ origem: 'C:\\a', fila: 'C:\\f', usuario: "PC\\M'; calc", saida: 'C:\\s' }));
  assert.equal(caminhoSeguro('relativo\\x'), false); assert.equal(caminhoSeguro('C:\\%TEMP%'), false);
  assert.equal(usuarioSeguro('PC-MANU\\Manu Ávila'), true); assert.equal(usuarioSeguro('Manu'), false);
});

function windowsFalso({ uac = 'ok', tarefaPega = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-aj-'));
  const programData = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-pd-'));
  const fila = path.join(dir, 'ajudante');
  const st = { tarefa: false, uacs: 0, runs: 0, falas: [], timers: [] };
  let agora = 1e12;
  const atender = (extra = {}) => {
    for (const f of fs.readdirSync(fila).filter((x) => /^pedido-/.test(x))) {
      const p = JSON.parse(fs.readFileSync(path.join(fila, f), 'utf8'));
      fs.rmSync(path.join(fila, f));
      fs.writeFileSync(path.join(fila, f.replace('pedido-', 'resultado-')), JSON.stringify({ ...p, ok: true, ...extra }));
    }
  };
  const execFile = (cmd, args, opts, cb) => {
    if (cmd === 'schtasks.exe') {
      if (!st.tarefa) return cb(Object.assign(new Error('não existe'), { code: 1 }), '');
      if (args[0] === '/run') { st.runs++; if (tarefaPega) atender(); }
      return cb(null, '');
    }
    st.uacs++;
    if (uac === 'recusa') return cb(Object.assign(new Error('cancelado'), { code: 1223 }), '');
    const pasta = path.join(programData, 'JoJo Companion', 'Ajudante');
    fs.mkdirSync(pasta, { recursive: true });
    fs.copyFileSync(path.join(fila, 'ajudante.ps1'), path.join(pasta, 'ajudante.ps1'));
    fs.writeFileSync(path.join(pasta, 'config.json'), JSON.stringify({ fila }));
    fs.writeFileSync(path.join(fila, 'instalacao.json'), JSON.stringify({ ok: true }));
    st.tarefa = true;
    atender({ via: 'instalacao' });
    cb(null, '');
  };
  const aj = createAjudanteAdmin({ userData: dir, execFile, platform: 'win32', programData, usuario: 'PC-MANU\\Manu',
    esperar: async (ms) => { agora += ms; }, now: () => agora, later: (fn, ms) => st.timers.push({ fn, ms }) });
  return { aj, st, fila, programData };
}

test('executar: primeira vez um UAC que instala e atende; depois nunca mais', async () => {
  const w = windowsFalso();
  assert.equal(await w.aj.instalado(), false);
  const a = await w.aj.executar({ tipo: 'internet', acoes: ['dns-cloudflare'] });
  assert.equal(w.st.uacs, 1); assert.equal(a.semJanela, false); assert.equal(a.r.via, 'instalacao');
  assert.equal(await w.aj.instalado(), true);
  for (let i = 0; i < 3; i++) {
    const b = await w.aj.executar({ tipo: 'internet', acoes: ['limpar-dns'] });
    assert.equal(b.semJanela, true); assert.deepEqual(b.r.acoes, ['limpar-dns']);
  }
  assert.equal(w.st.uacs, 1, 'um UAC na vida');
  assert.equal(w.st.runs, 3);
  assert.deepEqual(fs.readdirSync(w.fila).filter((f) => /^(pedido|resultado)-/.test(f)), []);
});

test('executar: recusou o UAC → recusado, nada fica na fila; pedido fora da lista nem chega ao Windows', async () => {
  const w = windowsFalso({ uac: 'recusa' });
  const r = await w.aj.executar({ tipo: 'internet', acoes: ['dns-google'] });
  assert.equal(r.recusado, true); assert.equal(r.r, null);
  assert.deepEqual(fs.readdirSync(w.fila).filter((f) => /^pedido-/.test(f)), []);
  const x = await w.aj.executar({ tipo: 'comando', cmd: 'calc' });
  assert.match(x.r.erro, /fora da lista/); assert.equal(w.st.uacs, 1);
});

test('executar: tarefa existe mas não pega o pedido em 1 min → reinstala no mesmo UAC', async () => {
  const w = windowsFalso({ tarefaPega: false });
  await w.aj.instalar(); assert.equal(w.st.uacs, 1);
  const r = await w.aj.executar({ tipo: 'internet', acoes: ['energia-cabo'] });
  assert.ok(AJUDANTE_PEGOU_MS <= 60e3);
  assert.equal(w.st.uacs, 2); assert.equal(r.r.via, 'instalacao');
});

test('executar: script do sistema diferente (versão nova do ajudante) → pede a atualização uma vez', async () => {
  const w = windowsFalso();
  await w.aj.instalar();
  fs.writeFileSync(path.join(w.programData, 'JoJo Companion', 'Ajudante', 'ajudante.ps1'), '# antigo');
  assert.equal(await w.aj.instalado(), false);
  await w.aj.executar({ tipo: 'internet', acoes: ['dns-google'] });
  assert.equal(w.st.uacs, 2);
  await w.aj.executar({ tipo: 'internet', acoes: ['dns-google'] });
  assert.equal(w.st.uacs, 2);
});

test('configuração única: avisa, um UAC, agradece; não oferece de novo', async () => {
  const w = windowsFalso();
  const falas = [];
  const companion = { work: false, fullscreenHidden: false };
  assert.equal(await w.aj.oferecer({ companion, falar: (t) => falas.push(t) }), 'instalado');
  assert.deepEqual(falas, [FALA_AJUDANTE_AVISO, FALA_AJUDANTE_FEITO]);
  assert.equal(await w.aj.oferecer({ companion, falar: (t) => falas.push(t) }), 'ja-ofereceu');
  assert.equal(w.st.uacs, 1);
});

test('configuração única: recusa não insiste; modo Trabalho espera', async () => {
  const w = windowsFalso({ uac: 'recusa' });
  const falas = [];
  assert.equal(await w.aj.oferecer({ companion: { work: true }, falar: (t) => falas.push(t) }), 'depois');
  assert.equal(w.st.uacs, 0); assert.equal(w.st.timers.length, 1);
  assert.equal(await w.aj.oferecer({ companion: {}, falar: (t) => falas.push(t) }), 'recusado');
  assert.equal(falas.at(-1), FALA_AJUDANTE_RECUSOU);
  assert.equal(await w.aj.oferecer({ companion: {}, falar: (t) => falas.push(t) }), 'ja-ofereceu');
  assert.equal(w.st.uacs, 1);
  assert.equal(await createAjudanteAdmin({ userData: os.tmpdir(), platform: 'linux' }).oferecer(), 'fora-do-windows');
});

test('Discord para todos os usuários vai pelo ajudante, sem RunAs', async () => {
  const pedidos = [], execs = [];
  const ajudante = { executar: async (p) => { pedidos.push(p); return { r: { ok: true }, recusado: false, semJanela: true }; } };
  const execFile = (cmd, args, opts, cb) => { execs.push([cmd, ...args].join(' ')); cb(null, '[]'); };
  const sys = createDiscordSystem({ userData: fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-dc-')), root: process.cwd(), execFile, allowUninstall: true, ajudante, wait: async () => {} });
  const r = await sys.uninstall({ variante: 'discord', admin: true, file: 'C:\\Program Files\\Discord\\Update.exe', args: ['--uninstall'] });
  assert.deepEqual(r, { ok: true });
  assert.deepEqual(pedidos, [{ tipo: 'discord', variante: 'discord' }]);
  assert.ok(!execs.some((e) => /RunAs/.test(e)));
  const recusa = createDiscordSystem({ userData: os.tmpdir(), root: process.cwd(), execFile, allowUninstall: true, wait: async () => {},
    ajudante: { executar: async () => ({ r: null, recusado: true }) } });
  assert.deepEqual(await recusa.uninstall({ variante: 'discord', admin: true, file: 'C:\\Program Files\\Discord\\Update.exe', args: ['--uninstall'] }), { ok: false, erro: 'permissao_negada' });
});

test('tarefa com nome fixo', () => assert.equal(AJUDANTE_TAREFA, '\\JoJo Companion\\Ajudante'));

// No CI Windows (conta administradora, como a dela): instala de verdade, a tarefa roda elevada e a segunda vez é
// sem janela nenhuma. Só o pedido "teste" (não mexe na rede do runner). Desfaz tudo no fim.
test('Windows de verdade: um UAC instala, depois a tarefa roda elevada sem janela', { skip: process.platform !== 'win32' || !process.env.CI, timeout: 300e3 }, async () => {
  const { execFileSync } = await import('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-aj-real-'));
  const aj = createAjudanteAdmin({ userData: dir, log: (n, m) => console.log(`# ${n}: ${m}`) });
  try {
    const a = await aj.executar({ tipo: 'teste' }, { timeoutMs: 120e3 });
    assert.equal(a.r?.ok, true, JSON.stringify(a)); assert.equal(a.r.elevado, true);
    assert.equal(await aj.instalado(), true);
    const b = await aj.executar({ tipo: 'teste' }, { timeoutMs: 120e3 });
    assert.equal(b.semJanela, true, 'segunda vez pela tarefa'); assert.equal(b.r?.elevado, true, JSON.stringify(b));
    const acl = execFileSync('icacls.exe', [path.join(aj.pastaSistema, 'ajudante.ps1')], { encoding: 'utf8' });
    assert.match(acl, /S-1-5-32-545|BUILTIN\\(Users|Usuários):\(I\)\(RX\)|\(RX\)/);
    assert.doesNotMatch(acl, /(Users|Usuários|Everyone|Todos):\(I\)\((F|M|W)\)/);
  } finally {
    try { execFileSync('schtasks.exe', ['/delete', '/tn', AJUDANTE_TAREFA, '/f'], { stdio: 'ignore' }); } catch { /* já não existia */ }
    fs.rmSync(path.dirname(aj.pastaSistema), { recursive: true, force: true });
  }
});
