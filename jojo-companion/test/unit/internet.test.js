import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resumirPings, lerWifi, tipoConexao, analisarInternet, relatorioInternet, falaInternet, lerVizinhas, congestionamento, lerEconomiaWifi, lerAutoTuning, lerRadiosSuportados } from '../../src/core/internet-diag.js';
import { embaralharToken, lerConfigRelatos, enviarRelato, listarPedidos, responderPedido, PEDIDO_TESTE } from '../../src/core/relatos.js';
import { createInternetService, medirDns } from '../../src/main/internet-service.js';

const WIFI_PT = `
Há 1 interface no sistema:

    Nome                   : Wi-Fi
    Descrição              : Intel(R) Wi-Fi 6 AX201 160MHz
    Estado                 : conectado
    SSID                   : CasaDaManu
    BSSID                  : aa:bb:cc:dd:ee:ff
    Tipo de rede           : Infraestrutura
    Tipo de rádio          : 802.11ac
    Autenticação           : WPA2-Personal
    Banda                  : 5 GHz
    Canal                  : 44
    Taxa de recepção (Mbps)  : 433.3
    Taxa de transmissão (Mbps) : 390
    Sinal                  : 38%
`;
const ok = (ms, n = 20) => Array.from({ length: n }, () => ms);

test('pings: média, jitter e perda', () => {
  const r = resumirPings([10, 20, -1, 10, -1]);
  assert.equal(r.enviados, 5); assert.equal(r.recebidos, 3); assert.equal(r.perda, 40);
  assert.equal(r.media, 13.3); assert.equal(r.jitter, 10); assert.equal(r.max, 20);
  assert.equal(resumirPings([-1, -1]).perda, 100);
  assert.equal(resumirPings([]), null);
});

test('Wi-Fi em português sem guardar nome da rede nem BSSID', () => {
  const w = lerWifi(WIFI_PT);
  assert.deepEqual(w, { sinal: 38, padrao: '802.11ac', banda: '5 GHz', canal: 44, recepcaoMbps: 433.3, transmissaoMbps: 390 });
  assert.equal(JSON.stringify(w).includes('CasaDaManu'), false);
  assert.equal(lerWifi('Não há interface sem fio no sistema.'), null);
});

test('tipo da conexão: Wi-Fi ou cabo', () => {
  assert.equal(tipoConexao({ midia: 'Native 802.11', adaptador: 'Intel Wi-Fi 6' }), 'wifi');
  assert.equal(tipoConexao({ midia: '802.3', adaptador: 'Realtek PCIe GbE Family Controller' }), 'cabo');
  assert.equal(tipoConexao({}), null);
});

test('Wi-Fi fraco com perda até o roteador: culpa do Wi-Fi da casa', () => {
  const a = analisarInternet({ adaptador: { midia: 'Native 802.11', adaptador: 'Intel Wi-Fi', velocidade: '433 Mbps' }, wifiTexto: WIFI_PT,
    pings: { roteador: [...ok(3, 15), -1, -1, 80, 120, -1], '1.1.1.1': [...ok(20, 17), -1, -1, 200], '8.8.8.8': ok(25) },
    dns: [{ dominio: 'google.com', ms: 30 }], velocidade: { downloadMbps: 35, uploadMbps: 8 } });
  assert.equal(a.tipo, 'wifi'); assert.equal(a.notas.sinal, 'ruim'); assert.equal(a.notas.roteador, 'ruim');
  assert.equal(a.geral, 'ruim');
  assert.ok(a.problemas.some((p) => /Wi-Fi da casa/.test(p)));
  const txt = relatorioInternet(a);
  assert.match(txt, /Conexão: Wi-Fi/); assert.match(txt, /sinal 38%/); assert.doesNotMatch(txt, /CasaDaManu|aa:bb/);
  assert.match(falaInternet(a, { enviado: true }), /Já mandei o relatório completo pro João/);
});

test('cabo bom: sem problemas', () => {
  const a = analisarInternet({ adaptador: { midia: '802.3', adaptador: 'Realtek PCIe GbE' }, pings: { roteador: ok(1), '1.1.1.1': ok(12), '8.8.8.8': ok(15), sobCarga: ok(30, 12) },
    dns: [{ dominio: 'a', ms: 20 }, { dominio: 'b', ms: 25 }], velocidade: { downloadMbps: 300, uploadMbps: 100 } });
  assert.equal(a.tipo, 'cabo'); assert.equal(a.geral, 'boa'); assert.deepEqual(a.problemas, []);
  assert.match(falaInternet(a, { arquivo: true }), /no cabo.*redondinha[\s\S]*Área de Trabalho/);
});

test('roteador bom e internet perdendo: operadora', () => {
  const a = analisarInternet({ adaptador: { midia: '802.3' }, pings: { roteador: ok(1), '1.1.1.1': [...ok(30, 16), -1, -1, -1, -1], '8.8.8.8': [...ok(30, 17), -1, -1, -1] },
    dns: [{ dominio: 'a', ms: 20 }], velocidade: { downloadMbps: 80, uploadMbps: 20 } });
  assert.ok(a.problemas.some((p) => /operadora/.test(p)));
});

test('sem internet: roteador responde e nada passa', () => {
  const a = analisarInternet({ adaptador: { midia: '802.3' }, pings: { roteador: ok(1), '1.1.1.1': ok(-1), '8.8.8.8': ok(-1) },
    dns: [{ dominio: 'a', erro: 'ETIMEOUT' }, { dominio: 'b', erro: 'ETIMEOUT' }], velocidade: { downloadMbps: null } });
  assert.equal(a.geral, 'ruim'); assert.match(a.problemas[0], /não passa dele/);
});

test('token embaralhado ida e volta; arquivo inválido não vira token', () => {
  const t = 'github_pat_11ABCDEFG0123456789_abcdefXYZ';
  const cfg = lerConfigRelatos({ repo: 'oaovito/oao-companion-', t: embaralharToken(t) });
  assert.deepEqual(cfg, { repo: 'oaovito/oao-companion-', token: t });
  assert.equal(embaralharToken(t).includes('github_pat'), false);
  assert.equal(lerConfigRelatos({ repo: 'x', t: 'abc' }), null);
  assert.equal(lerConfigRelatos(null), null);
});

test('relato vira issue com o token; falha não lança', async () => {
  const chamadas = [];
  const fetch = async (url, o) => { chamadas.push({ url, o }); return { ok: true, json: async () => ({ number: 7 }) }; };
  const r = await enviarRelato({ fetch, cfg: { repo: 'oaovito/oao-companion-', token: 'github_pat_x' }, titulo: 'T', corpo: 'C' });
  assert.deepEqual(r, { ok: true, numero: 7 });
  assert.equal(chamadas[0].url, 'https://api.github.com/repos/oaovito/oao-companion-/issues');
  assert.equal(chamadas[0].o.headers.Authorization, 'Bearer github_pat_x');
  assert.deepEqual(await enviarRelato({ fetch, cfg: null, titulo: 'T', corpo: 'C' }), { ok: false, erro: 'sem_token' });
  assert.deepEqual(await enviarRelato({ fetch: async () => { throw new Error('x'); }, cfg: { repo: 'a/b', token: 't' }, titulo: 'T', corpo: 'C' }), { ok: false, erro: 'rede' });
});

test('DNS: tempo e falha por domínio', async () => {
  let t = 0;
  const resolver = { resolve4: async (d) => { t += 15; if (d === 'ruim.com') throw Object.assign(new Error('x'), { code: 'ETIMEOUT' }); return ['1.2.3.4']; } };
  const r = await medirDns(['bom.com', 'ruim.com'], { resolver, agora: () => t });
  assert.deepEqual(r, [{ dominio: 'bom.com', ms: 15 }, { dominio: 'ruim.com', ms: null, erro: 'ETIMEOUT' }]);
});

function servico({ fetchOk = true, falaOk = true, pedidos = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-net-'));
  const desk = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-desk-'));
  const timers = [], falas = [], issues = [], comentarios = [], fechadas = [];
  const companion = { internetFalar: (t) => { falas.push(t); return falaOk; } };
  const sistema = { adaptador: { midia: 'Native 802.11', adaptador: 'Intel Wi-Fi 6', velocidade: '433 Mbps' }, wifi: WIFI_PT, dns: ['192.168.0.1'],
    pings: { roteador: ok(2), '1.1.1.1': ok(20), '8.8.8.8': ok(22) } };
  const execFile = (cmd, args, opts, cb) => cb(null, JSON.stringify(/Get-NetIPConfiguration/.test(Buffer.from(args.at(-1), 'base64').toString('utf16le')) ? sistema : ok(40, 12)));
  const fetch = async (url, o = {}) => {
    if (!fetchOk) return { ok: false, status: 503 };
    if (/\/issues\?state=open/.test(url)) return { ok: true, json: async () => pedidos };
    if (/\/comments$/.test(url)) { comentarios.push({ url, body: JSON.parse(o.body).body }); return { ok: true, json: async () => ({}) }; }
    if (o.method === 'PATCH') { fechadas.push(url); return { ok: true, json: async () => ({}) }; }
    issues.push(JSON.parse(o.body)); return { ok: true, json: async () => ({ number: 3 }) };
  };
  const s = createInternetService({ userData: dir, desktop: desk, companion, fetch, versao: '0.49.3', platform: 'win32', execFile,
    relatos: { repo: 'oaovito/jojo-relatos', token: 'github_pat_x' },
    dnsMedir: async () => [{ dominio: 'google.com', ms: 20 }], velocidadeMedir: async () => ({ servidor: 'teste', downloadMbps: 120, uploadMbps: 30 }),
    later: (fn, ms) => timers.push({ fn, ms }), now: () => Date.parse('2026-12-08T15:00:00Z') });
  return { s, dir, desk, timers, falas, issues, comentarios, fechadas, companion };
}

test('serviço: testa, salva na Área de Trabalho e manda a issue para o João', async () => {
  const { s, desk, dir, issues } = servico();
  const r = await s.testar();
  assert.equal(r.analise.tipo, 'wifi'); assert.equal(r.enviado, true);
  const txt = fs.readFileSync(path.join(desk, 'JoJo - teste da internet.txt'), 'utf8');
  assert.match(txt, /TESTE DA INTERNET/); assert.match(txt, /download 120 Mbps/);
  assert.ok(fs.existsSync(path.join(dir, 'internet', 'ultimo.json')));
  assert.equal(issues.length, 1); assert.match(issues[0].title, /^Teste da internet: .*Wi-Fi/); assert.match(issues[0].body, /sinal 38%/);
  assert.doesNotMatch(issues[0].body, /CasaDaManu|aa:bb:cc/);
  assert.match(r.fala, /Já mandei/);
});

test('automático: uma vez só na vida, depois de dar certo (nem em versão nova)', async () => {
  const x = servico();
  assert.equal(x.s.start(), true);
  await x.timers.find((t) => t.ms === 3 * 60e3).fn();
  assert.equal(x.issues.length, 1); assert.equal(x.falas.length, 1);
  assert.equal(x.timers.some((t) => t.ms === 30 * 60e3), false);
  assert.equal(x.s.start(), false, 'já deu certo: não roda de novo');
  await x.s.automatico();
  assert.equal(x.issues.length, 1);
});

test('automático: sem internet não conta como feito e tenta de novo em 30 min', async () => {
  const x = servico({ fetchOk: false });
  x.s.start();
  await x.timers.find((t) => t.ms === 3 * 60e3).fn();
  assert.equal(x.falas.length, 0);
  assert.ok(x.timers.some((t) => t.ms === 30 * 60e3));
  assert.equal(fs.existsSync(path.join(x.dir, 'internet', 'auto.json')), false);
});

test('pedido do João: testa, comenta no pedido, fecha e não repete', async () => {
  const pedidos = [{ number: 5, title: 'Pedido: testar internet' }, { number: 6, title: 'Teste da internet: BOA' }, { number: 7, title: 'outro assunto' }];
  const x = servico({ pedidos });
  await x.s.verPedidos();
  assert.equal(x.comentarios.length, 1); assert.match(x.comentarios[0].url, /issues\/5\/comments$/);
  assert.match(x.comentarios[0].body, /pedido do João #5/); assert.match(x.comentarios[0].body, /TESTE DA INTERNET/);
  assert.equal(x.fechadas.length, 1); assert.equal(x.issues.length, 0);
  await x.s.verPedidos();
  assert.equal(x.comentarios.length, 1, 'pedido atendido não roda de novo');
  assert.ok(x.timers.some((t) => t.ms === 10 * 60e3));
});

test('pedidos: só títulos "Pedido: testar internet"', async () => {
  assert.ok(PEDIDO_TESTE.test('Pedido: testar internet')); assert.ok(PEDIDO_TESTE.test('pedido: testar a internet de novo'));
  assert.equal(PEDIDO_TESTE.test('Teste da internet: BOA'), false);
  assert.deepEqual(await listarPedidos({ fetch: async () => { throw new Error('x'); }, cfg: { repo: 'a/b', token: 't' } }), []);
  assert.equal(await responderPedido({ fetch: async () => ({ ok: false }), cfg: { repo: 'a/b', token: 't' }, numero: 1, corpo: 'c' }), false);
});

test('fala do resultado vai para a conversa Internet', async () => {
  const { makeEnv } = await import('./helpers.js');
  const e = makeEnv();
  e.companion.start();
  e.companion.internetFalar('Testei sua internet no Wi-Fi: tá ruim mesmo, não era frescura sua.');
  const conv = e.companion.conversations.get('internet');
  assert.ok(conv); assert.match(conv.messages.at(-1).text, /tá ruim mesmo/);
});

const VIZ = `
SSID 1 : VizinhoA
    Tipo de rede            : Infraestrutura
    Autenticação           : WPA2-Personal
    BSSID 1                 : 11:22:33:44:55:66
         Sinal             : 80%
         Tipo de rádio         : 802.11n
         Banda               : 2,4 GHz
         Canal            : 6
    BSSID 2                 : 11:22:33:44:55:67
         Sinal             : 60%
         Tipo de rádio         : 802.11ac
         Banda               : 5 GHz
         Canal            : 44
SSID 2 : VizinhoB
    BSSID 1                 : 22:22:33:44:55:66
         Sinal             : 70%
         Canal            : 4
SSID 3 : VizinhoC
    BSSID 1                 : 33:22:33:44:55:66
         Sinal             : 55%
         Canal            : 8
`;
const POWERCFG = `GUID do Esquema de Energia: 381b4222-f694-41f0-9685-ff5bb260df2e  (Equilibrado)
  GUID do Subgrupo: 19cbb8fa-5279-450e-9fac-8a3d5fedd0c1  (Configurações de Adaptador Sem Fio)
    GUID da Configuração de Energia: 12bbebe6-58d6-4636-95bb-3217ef867c1a  (Modo de Economia de Energia)
      Índice de Configuração Possível: 000
      Nome Amigável de Configuração Possível: Desempenho Máximo
      Índice de Configuração Possível: 003
      Nome Amigável de Configuração Possível: Economia Máxima de Energia
    Índice da Configuração de Energia de Corrente Alternada Atual: 0x00000000
    Índice da Configuração de Energia de Corrente Contínua Atual: 0x00000002`;

test('detalhes técnicos: vizinhas sem nomes, economia de energia, TCP, rádios e NAT duplo', () => {
  const v = lerVizinhas(VIZ);
  assert.equal(v.length, 4); assert.deepEqual(v[0], { sinal: 80, canal: 6, banda: '2.4 GHz' });
  assert.equal(JSON.stringify(v).includes('Vizinho'), false);
  assert.deepEqual(congestionamento(v, 6), { pontos: 3, fortes: 3 });
  assert.deepEqual(lerEconomiaWifi(POWERCFG), { tomada: 0, bateria: 2 });
  assert.equal(lerAutoTuning('Nível de Ajuste Automático da Janela de Recebimento    : disabled'), 'disabled');
  assert.deepEqual(lerRadiosSuportados('    Tipos de rádio com suporte    : 802.11b 802.11g 802.11n 802.11a 802.11ac 802.11ax'), ['802.11b', '802.11g', '802.11n', '802.11a', '802.11ac', '802.11ax']);
  const wifi24 = WIFI_PT.replace('5 GHz', '2,4 GHz').replace(': 44', ': 6');
  const a = analisarInternet({ adaptador: { midia: 'Native 802.11', adaptador: 'Intel Wi-Fi', driver: '22.1.0', driverData: '2020-01-10', driverFabricante: 'Intel' },
    wifiTexto: wifi24, vizinhasTexto: VIZ, wifiDriverTexto: 'Tipos de rádio com suporte : 802.11n 802.11ac', tcpTexto: 'Receive Window Auto-Tuning Level    : disabled',
    energia: { desligarParaEconomizar: 'Enabled', wifiEconomia: POWERCFG, plano: 'GUID: x  (Equilibrado)' },
    avancado: ['Roaming Aggressiveness = 3. Medium', 'Preferred Band = 1. No Preference', 'MIMO Power Save Mode = Auto SMPS'],
    rede: { dhcp: 'Enabled', mtu: 1500, dnsManual: false, ipv6Gateway: false, gateway: '192.168.0.1', ipLocal: '192.168.0.10' },
    rota: [{ salto: 1, ip: '192.168.0.1', ms: 2, status: 'TtlExpired' }, { salto: 2, ip: '192.168.1.1', ms: 4, status: 'TtlExpired' }, { salto: 3, ip: '100.64.0.1', ms: 9, status: 'TtlExpired' }, { salto: 4, ip: '200.1.1.1', ms: 15, status: 'TtlExpired' }],
    pings: { roteador: ok(3), '1.1.1.1': ok(20), '8.8.8.8': ok(20) }, dns: [{ dominio: 'a', ms: 150 }], velocidade: { downloadMbps: 40, uploadMbps: 10 } });
  assert.equal(a.tecnico.natDuplo, true); assert.equal(a.tecnico.rede.ipLocal, undefined);
  assert.equal(a.tecnico.plano, 'Equilibrado');
  const txt = relatorioInternet(a);
  for (const re of [/5 GHz/, /Canal 6 disputado/, /bateria: economia média/, /Roaming Aggressiveness/, /MIMO Power Save/, /desligar o adaptador/, /anos/, /DNS lento/, /NAT duplo/, /Ajuste automático do TCP/, /flushdns/]) assert.match(txt, re);
  assert.match(txt, /Sugestões \(o João escolhe pelos números/); assert.match(txt, /\n1\. /);
  assert.doesNotMatch(txt, /Vizinho|CasaDaManu|192\.168\.0\.10/);
});
