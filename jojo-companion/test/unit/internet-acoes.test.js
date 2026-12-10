import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ACOES_INTERNET, acoesDoPedido, scriptAdmin, relatorioAcoes, resumirMonitor, relatorioMonitor } from '../../src/core/internet-acoes.js';
import { listarPedidos } from '../../src/core/relatos.js';
import { createInternetService, FALA_AVISO, FALA_AVISO_SEM_JANELA, FALA_FEITO, FALA_RECUSOU } from '../../src/main/internet-service.js';
import { createAjudanteAdmin } from '../../src/main/admin-ajudante.js';
import { AJUDANTE_TAREFA } from '../../src/core/admin-ajudante.js';

test('pedido: só ações da lista fechada, nada de comando livre', () => {
  assert.deepEqual(acoesDoPedido('- energia-cabo\n- dns-cloudflare\n- limpar-dns\n- driver-rede\n- monitor-24h\n- rm -rf / ; format c:'),
    ['energia-cabo', 'dns-cloudflare', 'limpar-dns', 'driver-rede', 'monitor-24h']);
  assert.deepEqual(acoesDoPedido('energia-cabo-x dns-cloudflarex'), []);
  assert.equal(ACOES_INTERNET['monitor-24h'].admin, false);
});

test('script de administrador: só as partes pedidas, na ordem segura, resultado no arquivo', () => {
  const s = scriptAdmin(['limpar-dns', 'dns-cloudflare', 'energia-cabo'], "C:\\Users\\Manu D'Ávila\\x.json");
  assert.ok(s.indexOf('Energy.?Efficient') < s.indexOf('1.1.1.1') && s.indexOf('1.1.1.1') < s.indexOf('Clear-DnsClientCache'));
  assert.doesNotMatch(s, /Microsoft\.Update\.Session|8\.8\.8\.8/);
  assert.match(s, /WriteAllText\('C:\\Users\\Manu D''Ávila\\x\.json'/);
  assert.match(scriptAdmin(['driver-rede'], 'x'), /Type='Driver'/);
});

test('relatório das ações e recusa do UAC', () => {
  const t = relatorioAcoes(['energia-cabo', 'dns-cloudflare', 'limpar-dns', 'monitor-24h'], { placa: 'Realtek (802.3)', energia: ['Green Ethernet: Enabled -> Disabled'], dns: 'Cloudflare 1.1.1.1, 1.0.0.1', limpar: 'ok' });
  assert.match(t, /Green Ethernet: Enabled -> Disabled/); assert.match(t, /DNS:\n- Cloudflare/); assert.match(t, /Monitor de 24 horas: começou/);
  assert.match(relatorioAcoes(['dns-google'], null, { recusado: true }), /recusada/);
});

test('Wi-Fi em desempenho máximo, preferência pelo cabo e DNS em todas as placas (0.49.6)', () => {
  assert.deepEqual(acoesDoPedido('- energia-wifi\n- dns-cloudflare\n- preferir-cabo\n- limpar-dns'), ['dns-cloudflare', 'energia-wifi', 'preferir-cabo', 'limpar-dns']);
  const s = scriptAdmin(['limpar-dns', 'dns-cloudflare', 'preferir-cabo', 'energia-wifi'], 'x');
  assert.ok(s.indexOf('MIMO Power') < s.indexOf('InterfaceMetric') && s.indexOf('InterfaceMetric') < s.indexOf('1.1.1.1') && s.indexOf('1.1.1.1') < s.indexOf('Clear-DnsClientCache'));
  assert.match(s, /powercfg\.exe \/setdcvalueindex SCHEME_CURRENT 19cbb8fa-5279-450e-9fac-8a3d5fedd0c1 12bbebe6-58d6-4636-95bb-3217ef867c1a 0/);
  assert.match(s, /\$m = if \(\$wifi\) \{ 50 \} else \{ 10 \}/);
  assert.match(s, /foreach \(\$a in \$fis\) \{ try \{ Set-DnsClientServerAddress -InterfaceIndex \$a\.ifIndex/);
  assert.doesNotMatch(s, /Energy\.\?Efficient|Restart-NetAdapter -Name \$ad/, 'sem mexer na placa do cabo');
  const t = relatorioAcoes(['energia-wifi', 'preferir-cabo', 'dns-cloudflare'], { placa: 'MediaTek (802.11)', wifi: ['Power Saving Mode: Enabled -> Disabled'], cabo: ['Realtek: prioridade 10', 'Realtek: roteador 192.168.3.1'], dns: ['Realtek: Cloudflare', 'MediaTek: Cloudflare'] });
  assert.match(t, /Wi-Fi em desempenho máximo:\n- Power Saving Mode/); assert.match(t, /Preferência pelo cabo:\n- Realtek: prioridade 10/); assert.match(t, /- MediaTek: Cloudflare/);
});

test('monitor: quedas seguidas viram uma queda, latência e DNS resumidos', () => {
  const t0 = Date.parse('2026-12-09T15:00:00Z');
  const a = Array.from({ length: 30 }, (_, i) => ({ t: t0 + i * 60e3, internet: !(i >= 10 && i < 13) && i !== 20, ms: 10 + i, ...(i % 5 === 0 ? { dns: i !== 15 } : {}) }));
  const m = resumirMonitor(a);
  assert.equal(m.minutos, 30); assert.equal(m.semInternet, 4); assert.equal(m.quedas.length, 2);
  assert.equal(m.quedas[0].minutos, 3); assert.match(m.quedas[0].texto, /09\/12.*12:10 — 3 min/);
  assert.equal(m.dnsTestes, 6); assert.equal(m.dnsFalhas, 1);
  assert.match(relatorioMonitor(m), /Quedas: 2/);
  assert.match(relatorioMonitor(resumirMonitor([{ t: t0, internet: true, ms: 9, dns: true }])), /Nenhuma queda/);
});

test('pedidos: testar e aplicar, outros ignorados', async () => {
  const fetch = async () => ({ ok: true, json: async () => [{ number: 9, title: 'Pedido: aplicar internet', body: 'energia-cabo' }, { number: 8, title: 'Pedido: testar internet' }, { number: 1, title: 'Teste da internet: BOA' }] });
  assert.deepEqual(await listarPedidos({ fetch, cfg: { repo: 'a/b', token: 't' } }), [{ numero: 8, tipo: 'testar', corpo: '' }, { numero: 9, tipo: 'aplicar', corpo: 'energia-cabo' }]);
});

// Windows de mentira: o "UAC" instala o ajudante (copia o script para a pasta do sistema) e atende a fila;
// depois disso, `schtasks /run` atende a fila sem janela nenhuma.
function servico({ uac = 'ok', ocupado = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-acao-'));
  const programData = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-pd-'));
  const timers = [], falas = [], comentarios = [], fechadas = [], execs = [], tarefas = [];
  let agora = Date.parse('2026-12-09T15:00:00Z');
  let tarefa = false;
  const companion = { fullscreenHidden: ocupado, work: false, internetFalar: (t) => { falas.push(t); return true; } };
  const sistema = { adaptador: { midia: '802.3', adaptador: 'Realtek PCIe GbE', velocidade: '1 Gbps' }, pings: { roteador: [1, 1], '1.1.1.1': [9, 9], '8.8.8.8': [17, 17] } };
  const fila = path.join(dir, 'ajudante');
  const atenderFila = () => {
    for (const f of fs.readdirSync(fila).filter((x) => /^pedido-/.test(x))) {
      const p = JSON.parse(fs.readFileSync(path.join(fila, f), 'utf8'));
      fs.rmSync(path.join(fila, f));
      fs.writeFileSync(path.join(fila, f.replace('pedido-', 'resultado-')), JSON.stringify({ acoes: p.acoes, placa: 'Realtek (802.3)', energia: ['Green Ethernet: Enabled -> Disabled'], dns: 'Cloudflare 1.1.1.1, 1.0.0.1' }));
    }
  };
  const execFile = (cmd, args, opts, cb) => {
    if (cmd === 'schtasks.exe') {
      tarefas.push(args.join(' '));
      if (!tarefa) return cb(Object.assign(new Error('não existe'), { code: 1 }), '');
      if (args[0] === '/run') atenderFila();
      return cb(null, '');
    }
    const script = Buffer.from(args.at(-1), 'base64').toString('utf16le');
    if (/Start-Process/.test(script)) {
      const inst = opts.env.JOJO_AJUDANTE_SCRIPT;
      execs.push({ script, inst, conteudo: fs.readFileSync(inst, 'utf8'), ajudante: fs.readFileSync(path.join(fila, 'ajudante.ps1'), 'utf8') });
      if (uac === 'recusa') return cb(Object.assign(new Error('x'), { code: 1223 }), '');
      const pasta = path.join(programData, 'JoJo Companion', 'Ajudante');
      fs.mkdirSync(pasta, { recursive: true });
      fs.copyFileSync(path.join(fila, 'ajudante.ps1'), path.join(pasta, 'ajudante.ps1'));
      fs.writeFileSync(path.join(pasta, 'config.json'), JSON.stringify({ fila }));
      fs.writeFileSync(path.join(fila, 'instalacao.json'), '\ufeff' + JSON.stringify({ ok: true }));
      tarefa = true;
      atenderFila();
      return cb(null, '');
    }
    cb(null, JSON.stringify(/Get-NetIPConfiguration/.test(script) ? sistema : [12, 12]));
  };
  const fetch = async (url, o = {}) => {
    if (/\/comments$/.test(url)) { comentarios.push({ url, body: JSON.parse(o.body).body }); return { ok: true, json: async () => ({}) }; }
    if (o.method === 'PATCH') { fechadas.push(url); return { ok: true, json: async () => ({}) }; }
    return { ok: true, json: async () => ({ number: 1 }) };
  };
  const later = (fn, ms) => { timers.push({ fn, ms }); return timers.length; };
  const ajudante = createAjudanteAdmin({ userData: dir, execFile, platform: 'win32', programData, usuario: 'PC-MANU\\Manu', esperar: async () => {}, now: () => agora, later });
  const s = createInternetService({ userData: dir, desktop: null, companion, fetch, versao: '0.49.4', platform: 'win32', execFile,
    relatos: { repo: 'oaovito/jojo-relatos', token: 'github_pat_x' }, dnsMedir: async () => [{ dominio: 'google.com', ms: 12 }],
    velocidadeMedir: async () => ({ downloadMbps: 400, uploadMbps: 200 }), later,
    now: () => agora, esperar: async () => {}, conectar: async () => 11, ajudante });
  return { s, ajudante, dir, fila, programData, timers, falas, comentarios, fechadas, execs, tarefas, companion, avancar: (ms) => { agora += ms; } };
}

test('aplicar: avisa, uma confirmação de administrador, testa de novo e responde no pedido', async () => {
  const x = servico();
  const ok = await x.s.aplicar({ numero: 9, corpo: '- energia-cabo\n- dns-cloudflare\n- limpar-dns' });
  assert.equal(ok, true);
  assert.equal(x.execs.length, 1, 'um UAC só');
  assert.match(x.execs[0].ajudante, /Energy\.\?Efficient[\s\S]*1\.1\.1\.1[\s\S]*Clear-DnsClientCache/);
  assert.match(x.execs[0].conteudo, /-RunLevel Highest[\s\S]*Register-ScheduledTask/);
  assert.match(x.execs[0].script, /-Verb RunAs/);
  assert.deepEqual(x.falas, [FALA_AVISO, FALA_FEITO]);
  assert.match(x.comentarios[0].body, /AÇÕES APLICADAS[\s\S]*Green Ethernet: Enabled -> Disabled[\s\S]*TESTE DA INTERNET/);
  assert.equal(x.fechadas.length, 1);
  assert.deepEqual(fs.readdirSync(x.fila).filter((f) => /^(pedido|resultado)-/.test(f)), [], 'fila limpa');
});

test('aplicar de novo com o ajudante instalado: nenhuma janela de administrador', async () => {
  const x = servico();
  await x.s.aplicar({ numero: 9, corpo: 'energia-cabo' });
  assert.equal(x.execs.length, 1);
  const ok = await x.s.aplicar({ numero: 12, corpo: 'dns-google\nlimpar-dns' });
  assert.equal(ok, true);
  assert.equal(x.execs.length, 1, 'segunda vez sem UAC');
  assert.ok(x.tarefas.includes(`/run /tn ${AJUDANTE_TAREFA}`));
  assert.equal(x.falas.at(-2), FALA_AVISO_SEM_JANELA);
  assert.match(x.comentarios.at(-1).body, /AÇÕES APLICADAS/);
});

test('aplicar: recusou o UAC → relata e o JoJo reclama', async () => {
  const x = servico({ uac: 'recusa' });
  await x.s.aplicar({ numero: 9, corpo: 'dns-cloudflare' });
  assert.match(x.comentarios[0].body, /recusada/); assert.equal(x.falas.at(-1), FALA_RECUSOU);
});

test('aplicar: tela cheia espera; sem ação conhecida responde e fecha', async () => {
  assert.equal(await servico({ ocupado: true }).s.aplicar({ numero: 9, corpo: 'energia-cabo' }), 'depois');
  const x = servico();
  assert.equal(await x.s.aplicar({ numero: 10, corpo: 'formatar o pc' }), true);
  assert.match(x.comentarios[0].body, /Nenhuma ação conhecida/); assert.equal(x.execs.length, 0);
});

test('monitor 24 h: amostra por minuto, relatório no fim e pedido fechado', async () => {
  const x = servico();
  await x.s.aplicar({ numero: 11, corpo: 'monitor-24h' });
  assert.equal(x.execs.length, 0, 'monitor não pede administrador');
  assert.equal(x.fechadas.length, 0, 'pedido fica aberto até o fim do monitor');
  for (let i = 0; i < 3; i++) { x.avancar(60e3); await x.s.passoMonitor(); }
  const m = JSON.parse(fs.readFileSync(path.join(x.dir, 'internet', 'monitor.json'), 'utf8'));
  assert.equal(m.amostras.length, 3); assert.equal(m.amostras[0].dns, true);
  x.avancar(24 * 3600e3); await x.s.passoMonitor();
  assert.match(x.comentarios.at(-1).body, /MONITOR DE 24 HORAS/); assert.equal(x.fechadas.length, 1);
  assert.equal(fs.existsSync(path.join(x.dir, 'internet', 'monitor.json')), false);
});
