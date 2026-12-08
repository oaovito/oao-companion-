// Teste da internet (0.49.3, pedido do João em 08/12/2026: "JoJo deve testar se a internet tá funcionando
// bem na máquina que tá instalado, Wi-Fi ou no cabo"). Parte pura: lê o que o Windows respondeu, calcula
// latência, variação, perda, DNS e velocidade, aponta onde está o problema e monta o relatório em texto
// que ela manda para o João. Nada de nome da rede (SSID), BSSID, IP público ou MAC entra no relatório.

export const INTERNET_LIMITES = Object.freeze({
  pingRoteador: { bom: 10, ok: 30 }, // ms até o roteador (Wi-Fi/cabo)
  pingInternet: { bom: 50, ok: 100 }, // ms até 1.1.1.1 / 8.8.8.8
  jitter: { bom: 10, ok: 30 },
  perda: { bom: 0, ok: 2 }, // %
  dns: { bom: 80, ok: 200 }, // ms
  download: { bom: 50, ok: 10 }, // Mbps
  upload: { bom: 10, ok: 3 },
  sinal: { bom: 70, ok: 50 }, // % do Wi-Fi
  sobCarga: { bom: 60, ok: 150 }, // ms a mais na latência enquanto baixa (bufferbloat)
});

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);

/** Lista de tempos (ms; -1 = sem resposta) → média, mínimo, máximo, variação (jitter) e perda. */
export function resumirPings(lista) {
  const todos = (Array.isArray(lista) ? lista : []).map(num).filter((v) => v != null);
  if (!todos.length) return null;
  const ok = todos.filter((v) => v >= 0);
  const perda = r1(((todos.length - ok.length) / todos.length) * 100);
  if (!ok.length) return { enviados: todos.length, recebidos: 0, perda: 100, media: null, min: null, max: null, jitter: null };
  const media = ok.reduce((a, b) => a + b, 0) / ok.length;
  let soma = 0;
  for (let i = 1; i < ok.length; i++) soma += Math.abs(ok[i] - ok[i - 1]);
  return { enviados: todos.length, recebidos: ok.length, perda, media: r1(media), min: Math.min(...ok), max: Math.max(...ok), jitter: r1(ok.length > 1 ? soma / (ok.length - 1) : 0) };
}

/**
 * Lê a saída do `netsh wlan show interfaces` (português ou inglês). Só guarda o que interessa para a
 * qualidade: sinal, padrão (802.11ax...), banda, canal e taxas. Nome da rede e BSSID ficam de fora.
 */
export function lerWifi(texto) {
  const linhas = String(texto || '').split(/\r?\n/);
  const val = (re) => { const l = linhas.find((x) => re.test(x.split(':')[0] || '')); return l ? l.slice(l.indexOf(':') + 1).trim() : null; };
  const sinal = linhas.map((l) => l.match(/:\s*(\d{1,3})\s*%\s*$/)).find(Boolean);
  if (!sinal) return null;
  const radio = linhas.map((l) => l.match(/(802\.11\s*[a-z]+)/i)).find(Boolean);
  const banda = linhas.map((l) => l.match(/:\s*(2[.,]4|5|6)\s*GHz/i)).find(Boolean);
  const canal = val(/^\s*(Canal|Channel)\s*$/i);
  const rec = val(/(recep|Receive)/i);
  const env = val(/(transmiss|Transmit)/i);
  return {
    sinal: Number(sinal[1]),
    padrao: radio ? radio[1].replace(/\s+/g, '') : null,
    banda: banda ? `${banda[1].replace(',', '.')} GHz` : null,
    canal: canal && /^\d+$/.test(canal) ? Number(canal) : null,
    recepcaoMbps: rec && /^[\d.,]+$/.test(rec) ? Number(rec.replace(',', '.')) : null,
    transmissaoMbps: env && /^[\d.,]+$/.test(env) ? Number(env.replace(',', '.')) : null,
  };
}

/** Tipo da conexão pelo adaptador com rota padrão: 'wifi' | 'cabo' | 'outro' | null. */
export function tipoConexao({ midia = '', adaptador = '', nome = '' } = {}, wifi = null) {
  const t = `${midia} ${adaptador} ${nome}`.toLowerCase();
  if (/802\.11|wireless|wi-?fi|wlan|sem fio/.test(t)) return 'wifi';
  if (/802\.3|ethernet|gbe|gigabit|realtek pcie|cabo/.test(t)) return 'cabo';
  if (wifi && !t.trim()) return 'wifi';
  return t.trim() ? 'outro' : null;
}

const nota = (v, lim, menorMelhor = true) => {
  if (v == null) return null;
  if (menorMelhor) return v <= lim.bom ? 'bom' : v <= lim.ok ? 'ok' : 'ruim';
  return v >= lim.bom ? 'bom' : v >= lim.ok ? 'ok' : 'ruim';
};

/** Junta tudo, dá nota a cada parte e diz onde está o problema. */
export function analisarInternet(bruto = {}) {
  const L = INTERNET_LIMITES;
  const wifi = bruto.wifiTexto != null ? lerWifi(bruto.wifiTexto) : bruto.wifi || null;
  const tipo = tipoConexao(bruto.adaptador || {}, wifi);
  const roteador = resumirPings(bruto.pings?.roteador);
  const alvos = ['1.1.1.1', '8.8.8.8'].map((h) => ({ host: h, ...resumirPings(bruto.pings?.[h]) })).filter((x) => x.enviados);
  const juntos = resumirPings([...(bruto.pings?.['1.1.1.1'] || []), ...(bruto.pings?.['8.8.8.8'] || [])]);
  const sobCarga = resumirPings(bruto.pings?.sobCarga);
  const dnsOk = (bruto.dns || []).filter((d) => d && d.ms != null && !d.erro);
  const dnsFalhas = (bruto.dns || []).filter((d) => d && d.erro).length;
  const dnsMedia = dnsOk.length ? r1(dnsOk.reduce((a, d) => a + d.ms, 0) / dnsOk.length) : null;
  const aumentoCarga = sobCarga?.media != null && juntos?.media != null ? r1(Math.max(0, sobCarga.media - juntos.media)) : null;

  const notas = {
    sinal: tipo === 'wifi' && wifi ? nota(wifi.sinal, L.sinal, false) : null,
    roteador: roteador ? (roteador.perda > L.perda.ok ? 'ruim' : [nota(roteador.media, L.pingRoteador), nota(roteador.perda, L.perda)].includes('ruim') ? 'ruim' : nota(roteador.media, L.pingRoteador) === 'ok' || roteador.perda > 0 ? 'ok' : 'bom') : null,
    latencia: nota(juntos?.media, L.pingInternet),
    jitter: nota(juntos?.jitter, L.jitter),
    perda: juntos ? nota(juntos.perda, L.perda) : null,
    dns: dnsFalhas >= 2 ? 'ruim' : dnsFalhas === 1 && nota(dnsMedia, L.dns) === 'bom' ? 'ok' : nota(dnsMedia, L.dns),
    download: nota(bruto.velocidade?.downloadMbps ?? null, L.download, false),
    upload: nota(bruto.velocidade?.uploadMbps ?? null, L.upload, false),
    sobCarga: nota(aumentoCarga, L.sobCarga),
  };

  const problemas = [];
  const semInternet = (juntos && juntos.recebidos === 0) && !dnsOk.length && !(bruto.velocidade?.downloadMbps > 0);
  if (!tipo && !roteador) problemas.push('O PC não está conectado em nenhuma rede (sem adaptador com rota para a internet).');
  else if (roteador && roteador.recebidos === 0 && semInternet) problemas.push('O PC não alcança nem o roteador: rede desconectada, cabo solto ou Wi-Fi caído.');
  else if (semInternet) problemas.push('O roteador responde, mas a internet não passa dele: problema no modem/roteador ou na operadora.');
  else {
    if (notas.sinal === 'ruim') problemas.push(`Sinal do Wi-Fi fraco (${wifi.sinal}%): o PC está longe do roteador ou com muita parede no caminho.`);
    if (notas.roteador === 'ruim') problemas.push(`Conexão entre o PC e o roteador instável (${roteador.perda}% de perda, média ${roteador.media ?? '?'} ms)${tipo === 'wifi' ? ': o problema é o Wi-Fi da casa, não a operadora' : ': cabo, porta ou placa de rede com defeito'}.`);
    if (notas.roteador !== 'ruim' && (notas.perda === 'ruim' || notas.latencia === 'ruim' || notas.jitter === 'ruim')) problemas.push(`Até o roteador está tudo bem, mas dali pra fora a internet ${notas.perda === 'ruim' ? `perde pacotes (${juntos.perda}%)` : notas.latencia === 'ruim' ? `está lenta pra responder (${juntos.media} ms)` : `oscila muito (variação de ${juntos.jitter} ms)`}: problema na operadora ou no modem.`);
    if (notas.dns === 'ruim') problemas.push(`DNS lento ou falhando (${dnsFalhas} falha(s), média ${dnsMedia ?? '?'} ms): sites demoram pra começar a abrir.`);
    if (notas.download === 'ruim') problemas.push(`Download baixo (${bruto.velocidade.downloadMbps} Mbps).`);
    if (notas.upload === 'ruim') problemas.push(`Upload baixo (${bruto.velocidade.uploadMbps} Mbps): chamadas de vídeo e envio de arquivos sofrem.`);
    if (notas.sobCarga === 'ruim') problemas.push(`Quando alguém baixa algo, a resposta piora ${aumentoCarga} ms (bufferbloat): jogo e chamada travam enquanto baixa.`);
  }
  const valores = Object.values(notas).filter(Boolean);
  const geral = problemas.length ? (problemas.length >= 2 || semInternet || valores.filter((v) => v === 'ruim').length >= 2 ? 'ruim' : 'instavel') : valores.includes('ok') ? 'ok' : 'boa';
  return { quando: bruto.quando || new Date().toISOString(), versao: bruto.versao || null, tipo, adaptador: bruto.adaptador || null, wifi: tipo === 'wifi' ? wifi : null,
    roteador, internet: juntos, alvos, sobCarga, aumentoCarga, dns: { media: dnsMedia, falhas: dnsFalhas, servidores: bruto.dnsServidores || [], itens: bruto.dns || [] },
    velocidade: bruto.velocidade || null, notas, problemas, geral, erros: bruto.erros || [] };
}

const TIPO = { wifi: 'Wi-Fi', cabo: 'cabo (Ethernet)', outro: 'outro adaptador', null: 'nenhuma' };
const GERAL = { boa: 'BOA', ok: 'OK (dá pra usar)', instavel: 'INSTÁVEL', ruim: 'RUIM' };
const ms = (v) => (v == null ? '—' : `${v} ms`);
const pct = (v) => (v == null ? '—' : `${v}%`);

/** Relatório em texto para ela mandar ao João (WhatsApp aceita o arquivo ou o texto colado). */
export function relatorioInternet(a) {
  const quando = new Date(a.quando);
  const data = Number.isNaN(quando.getTime()) ? a.quando : quando.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const L = [];
  L.push('TESTE DA INTERNET — JoJo Companion' + (a.versao ? ` ${a.versao}` : ''));
  L.push(`Quando: ${data} (horário de Brasília)`);
  L.push(`Resultado geral: ${GERAL[a.geral] || a.geral}`);
  L.push('');
  L.push(`Conexão: ${TIPO[a.tipo] ?? a.tipo}${a.adaptador?.adaptador ? ` — ${a.adaptador.adaptador}` : ''}${a.adaptador?.velocidade ? ` (link ${a.adaptador.velocidade})` : ''}`);
  if (a.wifi) L.push(`Wi-Fi: sinal ${a.wifi.sinal}%${a.wifi.padrao ? `, ${a.wifi.padrao}` : ''}${a.wifi.banda ? `, ${a.wifi.banda}` : ''}${a.wifi.canal ? `, canal ${a.wifi.canal}` : ''}${a.wifi.recepcaoMbps ? `, recepção ${a.wifi.recepcaoMbps} Mbps` : ''}${a.wifi.transmissaoMbps ? `, transmissão ${a.wifi.transmissaoMbps} Mbps` : ''}`);
  if (a.roteador) L.push(`PC → roteador: média ${ms(a.roteador.media)}, máx ${ms(a.roteador.max)}, variação ${ms(a.roteador.jitter)}, perda ${pct(a.roteador.perda)} (${a.roteador.recebidos}/${a.roteador.enviados})`);
  for (const x of a.alvos || []) L.push(`PC → ${x.host}: média ${ms(x.media)}, máx ${ms(x.max)}, variação ${ms(x.jitter)}, perda ${pct(x.perda)} (${x.recebidos}/${x.enviados})`);
  if (a.sobCarga) L.push(`Resposta durante o download: média ${ms(a.sobCarga.media)} (+${a.aumentoCarga ?? '—'} ms), perda ${pct(a.sobCarga.perda)}`);
  L.push(`DNS: média ${ms(a.dns.media)}, falhas ${a.dns.falhas}${a.dns.servidores.length ? ` (servidores: ${a.dns.servidores.join(', ')})` : ''}`);
  if (a.velocidade) L.push(`Velocidade: download ${a.velocidade.downloadMbps ?? '—'} Mbps, upload ${a.velocidade.uploadMbps ?? '—'} Mbps${a.velocidade.servidor ? ` (${a.velocidade.servidor})` : ''}`);
  L.push('');
  L.push(a.problemas.length ? 'Problemas encontrados:' : 'Nenhum problema encontrado.');
  for (const p of a.problemas) L.push(`- ${p}`);
  if (a.erros?.length) { L.push(''); L.push(`Partes que não puderam ser medidas: ${a.erros.join('; ')}`); }
  return L.join('\n');
}

/** Fala curta do JoJo para ela, no jeito dele. */
export function falaInternet(a, { arquivo = true, enviado = false } = {}) {
  const tipo = a.tipo === 'wifi' ? 'no Wi-Fi' : a.tipo === 'cabo' ? 'no cabo' : 'na rede';
  const vel = a.velocidade?.downloadMbps != null ? ` ${a.velocidade.downloadMbps} Mbps de download.` : '';
  const base = {
    boa: `Testei sua internet ${tipo}: tá redondinha.${vel} Pode reclamar de outra coisa.`,
    ok: `Testei sua internet ${tipo}: dá pro gasto.${vel} Não é academia de ponta, mas treina.`,
    instavel: `Testei sua internet ${tipo}: tá instável. ${a.problemas[0] || ''}`,
    ruim: `Testei sua internet ${tipo}: tá ruim mesmo, não era frescura sua. ${a.problemas[0] || ''}`,
  }[a.geral] || `Testei sua internet ${tipo}.`;
  if (enviado) return `${base.trim()}\nJá mandei o relatório completo pro João.${arquivo ? ' Cópia na Área de Trabalho ("JoJo - teste da internet.txt").' : ''}`;
  return arquivo ? `${base.trim()}\nDeixei o relatório completo na Área de Trabalho ("JoJo - teste da internet.txt"). Manda pro João.` : base.trim();
}

/** Pedido em texto livre: "testa minha internet", "minha internet tá ruim?", "teste de internet". */
export function pedidoTesteInternet(texto) {
  const t = String(texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return /\b(testa|testar|teste|testa ai|mede|medir|checa|checar|verifica|verificar|ve)\b[^.?!]{0,25}\b(internet|wi-?fi|wifi|conexao|rede)\b/.test(t)
    || /\b(velocidade|speed ?test)\b[^.?!]{0,15}\b(internet|wi-?fi|wifi|conexao)\b/.test(t);
}
