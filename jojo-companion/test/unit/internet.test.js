import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resumirPings, lerWifi, tipoConexao, analisarInternet, relatorioInternet, falaInternet, pedidoTesteInternet } from '../../src/core/internet-diag.js';
import { embaralharToken, lerConfigRelatos, enviarRelato } from '../../src/core/relatos.js';
import { createInternetService, medirDns } from '../../src/main/internet-service.js';
import { parseCommand } from '../../src/core/conversations.js';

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

test('pedido em texto livre e comando /internet', () => {
  for (const t of ['testa minha internet', 'JoJo, testa a internet aí', 'verifica o wifi', 'mede a velocidade da internet', 'checa minha conexão']) assert.ok(pedidoTesteInternet(t), t);
  for (const t of ['a internet é uma invenção', 'testa meu supino', 'bom dia']) assert.equal(pedidoTesteInternet(t), false, t);
  assert.equal(parseCommand('/internet'), 'internet'); assert.equal(parseCommand('/wifi'), 'internet');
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

function servico({ fetchOk = true, falaOk = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-net-'));
  const desk = fs.mkdtempSync(path.join(os.tmpdir(), 'jojo-desk-'));
  const timers = [], falas = [], issues = [];
  const companion = { internetFalar: (t) => { falas.push(t); return falaOk; } };
  const sistema = { adaptador: { midia: 'Native 802.11', adaptador: 'Intel Wi-Fi 6', velocidade: '433 Mbps' }, wifi: WIFI_PT, dns: ['192.168.0.1'],
    pings: { roteador: ok(2), '1.1.1.1': ok(20), '8.8.8.8': ok(22) } };
  const execFile = (cmd, args, opts, cb) => cb(null, JSON.stringify(/Ping\]::new\(\); \$t/.test(args.at(-1)) && !/Get-NetIPConfiguration/.test(args.at(-1)) ? ok(40, 12) : sistema));
  const fetch = async (url, o) => { issues.push(JSON.parse(o.body)); return fetchOk ? { ok: true, json: async () => ({ number: 3 }) } : { ok: false, status: 503 }; };
  const s = createInternetService({ userData: dir, desktop: desk, companion, fetch, versao: '0.49.3', platform: 'win32', execFile,
    relatos: { repo: 'oaovito/oao-companion-', token: 'github_pat_x' },
    dnsMedir: async () => [{ dominio: 'google.com', ms: 20 }], velocidadeMedir: async () => ({ servidor: 'teste', downloadMbps: 120, uploadMbps: 30 }),
    later: (fn, ms) => timers.push({ fn, ms }), now: () => Date.parse('2026-12-08T15:00:00Z') });
  return { s, dir, desk, timers, falas, issues, companion };
}

test('serviço: testa, salva na Área de Trabalho e manda a issue para o João', async () => {
  const { s, desk, dir, issues, companion } = servico();
  const r = await s.testar();
  assert.equal(r.analise.tipo, 'wifi'); assert.equal(r.enviado, true);
  const txt = fs.readFileSync(path.join(desk, 'JoJo - teste da internet.txt'), 'utf8');
  assert.match(txt, /TESTE DA INTERNET/); assert.match(txt, /download 120 Mbps/);
  assert.ok(fs.existsSync(path.join(dir, 'internet', 'ultimo.json')));
  assert.equal(issues.length, 1); assert.match(issues[0].title, /^Teste da internet: .*Wi-Fi/); assert.match(issues[0].body, /sinal 38%/);
  assert.doesNotMatch(issues[0].body, /CasaDaManu|aa:bb:cc/);
  assert.match(r.fala, /Já mandei/);
  assert.match(await companion.internetTestar(), /Testei sua internet no Wi-Fi/);
});

test('serviço: sem internet o relato espera e sai depois', async () => {
  const x = servico({ fetchOk: false });
  const r = await x.s.testar();
  assert.equal(r.enviado, false); assert.match(r.fala, /Manda pro João/);
  assert.ok(fs.existsSync(path.join(x.dir, 'internet', 'envio-pendente.json')));
  const reenvio = x.timers.find((t) => t.ms === 5 * 60e3);
  assert.ok(reenvio);
});

test('serviço: roda sozinho uma vez por versão e guarda a fala se ela não pôde aparecer', async () => {
  const x = servico({ falaOk: false });
  assert.equal(x.s.start(), true);
  const auto = x.timers.find((t) => t.ms === 3 * 60e3);
  await auto.fn();
  assert.equal(x.falas.length, 1); assert.ok(x.s.pendente);
  assert.equal(x.s.start(), false, 'mesma versão não roda de novo');
});

test('conversa: "testa minha internet" começa o teste e o resultado chega na conversa Internet', async () => {
  const { makeEnv, chatAdv } = await import('./helpers.js');
  const e = makeEnv();
  e.companion.start();
  let resolver;
  e.companion.internetTestar = () => new Promise((r) => { resolver = r; });
  const r = await chatAdv(e, 'JoJo, testa minha internet');
  assert.equal(r.intent, 'internet'); assert.match(r.text, /40 segundos/);
  assert.match((await chatAdv(e, '/internet')).text, /Já tô testando/);
  resolver('Testei sua internet no Wi-Fi: tá ruim mesmo, não era frescura sua.');
  for (let k = 0; k < 6; k++) await Promise.resolve();
  const conv = e.companion.conversations.get('internet');
  assert.ok(conv); assert.match(conv.messages.at(-1).text, /tá ruim mesmo/);
  assert.equal(e.companion.internetRodando, false);
});
