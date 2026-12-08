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

/** Redes vizinhas (`netsh wlan show networks mode=bssid`): só canal, banda e sinal de cada ponto; nomes descartados. */
export function lerVizinhas(texto) {
  const pontos = []; let cur = null;
  for (const l of String(texto || '').split(/\r?\n/)) {
    const chave = (l.split(':')[0] || '').trim();
    if (/^BSSID/i.test(chave)) { if (cur && cur.canal) pontos.push(cur); cur = { sinal: null, canal: null, banda: null }; continue; }
    if (!cur) continue;
    const sinal = l.match(/:\s*(\d{1,3})\s*%\s*$/); if (sinal && /sinal|signal/i.test(chave)) cur.sinal = Number(sinal[1]);
    if (/^(Canal|Channel)$/i.test(chave)) { const c = l.slice(l.indexOf(':') + 1).trim(); if (/^\d+$/.test(c)) cur.canal = Number(c); }
    if (/^(Banda|Band)$/i.test(chave)) { const b = l.match(/(2[.,]4|5|6)\s*GHz/i); if (b) cur.banda = `${b[1].replace(',', '.')} GHz`; }
  }
  if (cur && cur.canal) pontos.push(cur);
  for (const p of pontos) if (!p.banda) p.banda = p.canal <= 14 ? '2.4 GHz' : '5 GHz';
  return pontos;
}

/** Quantos pontos disputam o canal (2,4 GHz: canais a até 4 de distância se sobrepõem). */
export function congestionamento(pontos, canal) {
  if (!canal || !Array.isArray(pontos)) return null;
  const mesmos = pontos.filter((p) => (canal <= 14 ? p.canal <= 14 && Math.abs(p.canal - canal) <= 4 : p.canal === canal));
  return { pontos: mesmos.length, fortes: mesmos.filter((p) => p.sinal >= 50).length };
}

/** `powercfg /q` da economia de energia do adaptador sem fio: [na tomada, na bateria] (0 = desempenho máximo … 3 = economia máxima). */
export function lerEconomiaWifi(texto) {
  const v = String(texto || '').split(/\r?\n/).map((l) => l.match(/:\s*0x([0-9a-f]+)\s*$/i)).filter(Boolean).map((m) => parseInt(m[1], 16));
  return v.length >= 2 ? { tomada: v.at(-2), bateria: v.at(-1) } : null;
}
const ECONOMIA = ['desempenho máximo', 'economia baixa', 'economia média', 'economia máxima'];

/** Ajuste automático da janela TCP (`netsh interface tcp show global`). */
export function lerAutoTuning(texto) {
  const l = String(texto || '').split(/\r?\n/).find((x) => /auto-?tuning|ajuste autom/i.test(x));
  return l && l.includes(':') ? l.slice(l.indexOf(':') + 1).trim() : null;
}

/** Padrões de rádio que a placa aceita (`netsh wlan show drivers`). */
export function lerRadiosSuportados(texto) {
  const l = String(texto || '').split(/\r?\n/).find((x) => /(tipos de r[aá]dio|radio types)/i.test(x));
  return l ? [...new Set((l.match(/802\.11\s*[a-z]+/gi) || []).map((x) => x.replace(/\s+/g, '').toLowerCase()))] : [];
}

const PRIVADO = (ip) => /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(String(ip || ''));
const anos = (data) => { const t = Date.parse(data); return Number.isFinite(t) ? Math.round(((Date.now() - t) / 31557600000) * 10) / 10 : null; };

const nota = (v, lim, menorMelhor = true) => {
  if (v == null) return null;
  if (menorMelhor) return v <= lim.bom ? 'bom' : v <= lim.ok ? 'ok' : 'ruim';
  return v >= lim.bom ? 'bom' : v >= lim.ok ? 'ok' : 'ruim';
};

const achar = (lista, re) => (lista || []).find((x) => re.test(x.split(' = ')[0] || '')) || null;
const valor = (linha) => (linha ? linha.split(' = ').slice(1).join(' = ').trim() : null);

/** Sugestões do JoJo (o João escolhe quais o JoJo aplica). Cada uma diz o que fazer e se o JoJo faz sozinho. */
export function sugerir({ tipo, wifi, notas, juntos, dnsMedia, dnsFalhas, aumentoCarga, tecnico: t }) {
  const S = [];
  const add = (texto, jojo) => S.push({ texto, jojo: !!jojo });
  const av = t.avancado || [];
  if (tipo === 'wifi') {
    if (notas.sinal === 'ruim' || notas.sinal === 'ok') add(`Sinal do Wi-Fi em ${wifi?.sinal}%: aproximar o roteador do PC (alto, fora de armário, longe de micro-ondas/espelhos), usar repetidor mesh ou passar um cabo.`, false);
    if (wifi?.banda === '2.4 GHz' && (t.radios.some((r) => /ac|ax/.test(r)) || /5/.test(valor(achar(av, /band|banda/i)) || ''))) add('A placa aceita 5 GHz mas está em 2,4 GHz: preferir a rede 5 GHz (mais rápida e menos disputada) ou ajustar "Banda preferencial" para 5 GHz no adaptador.', true);
    if (t.congestionamento && t.congestionamento.fortes >= 3) add(`Canal ${wifi?.canal} disputado por ${t.congestionamento.pontos} redes vizinhas (${t.congestionamento.fortes} fortes): trocar o canal no roteador (2,4 GHz: 1, 6 ou 11; 5 GHz: o menos usado).`, false);
    if (t.economiaWifi && (t.economiaWifi.tomada > 0 || t.economiaWifi.bateria > 1)) add(`Economia de energia do Wi-Fi ligada (tomada: ${ECONOMIA[t.economiaWifi.tomada] || t.economiaWifi.tomada}; bateria: ${ECONOMIA[t.economiaWifi.bateria] || t.economiaWifi.bateria}): pôr em "desempenho máximo".`, true);
    const roam = achar(av, /roaming/i); if (roam && !/baix|low|lowest|mais baixo|desativ|disab/i.test(valor(roam))) add(`"${roam.split(' = ')[0]}" em "${valor(roam)}": com um roteador só, baixar para o mínimo evita a placa ficar caçando outro ponto e cair.`, true);
    const mimo = achar(av, /mimo|power sav|economia de energia/i); if (mimo && !/sem|no smps|off|desativ|disab|desempenho|performance/i.test(valor(mimo))) add(`"${mimo.split(' = ')[0]}" em "${valor(mimo)}": desligar a economia de energia do rádio.`, true);
  }
  if (tipo === 'cabo') {
    const eee = achar(av, /energy.?efficient|green ethernet|ethernet verde|eficiente/i); if (eee && !/desativ|disab|off/i.test(valor(eee))) add(`"${eee.split(' = ')[0]}" ligado: desligar evita quedas curtas no cabo.`, true);
    if (/100 Mbps|10 Mbps/.test(t.adaptador?.velocidade || '')) add(`Cabo conectado a ${t.adaptador.velocidade}: trocar o cabo (Cat5e/Cat6) ou a porta; o normal é 1 Gbps.`, false);
  }
  if (t.desligarParaEconomizar && /true|enabled|habilit|1/i.test(t.desligarParaEconomizar)) add('O Windows pode desligar o adaptador para economizar energia: desmarcar essa opção.', true);
  if (t.driverAnos != null && t.driverAnos >= 2) add(`Driver da placa de rede tem ${t.driverAnos} anos (${t.adaptador?.driver || '?'}): instalar o driver mais novo do fabricante.`, false);
  if (notas.dns === 'ruim' || notas.dns === 'ok' || dnsFalhas) add(`DNS ${dnsFalhas ? `falhando (${dnsFalhas})` : `lento (${dnsMedia} ms)`}: trocar para Cloudflare (1.1.1.1/1.0.0.1) ou Google (8.8.8.8/8.8.4.4) no adaptador${t.rede?.dnsManual ? ' (hoje já está manual)' : ''}.`, true);
  if (notas.sobCarga === 'ruim' || notas.sobCarga === 'ok') add(`A resposta piora ${aumentoCarga} ms quando a linha enche (bufferbloat): ligar QoS/SQM no roteador ou limitar o download de quem baixa muito.`, false);
  if (t.natDuplo) add('NAT duplo (dois roteadores em sequência): pôr o modem da operadora em modo bridge ou o segundo roteador em modo access point.', false);
  if (t.rede?.mtu && t.rede.mtu !== 1500 && t.rede.mtu < 1500) add(`MTU em ${t.rede.mtu}: conferir se é necessário (PPPoE usa 1492); valor errado causa sites que não abrem.`, true);
  if (t.autoTuning && /disab|desativ|restrict|restrit|highly/i.test(t.autoTuning)) add(`Ajuste automático do TCP em "${t.autoTuning}": voltar para "normal" melhora downloads.`, true);
  if ((t.outros || []).some((o) => /vpn|tap-|wireguard|tunnel|virtual|hamachi|zerotier/i.test(o))) add('Há adaptador de VPN/virtual ativo: se não estiver em uso, desligar (pode desviar ou atrasar o tráfego).', true);
  if (notas.perda === 'ruim' && notas.roteador !== 'ruim') add('Perda de pacotes depois do roteador: reiniciar o modem; se continuar, chamar a operadora com este relatório.', false);
  if (notas.download === 'ruim' || notas.upload === 'ruim') add('Velocidade abaixo do esperado: comparar com o plano contratado; se estiver bem abaixo com o resto bom, é com a operadora.', false);
  add('Limpar o cache de DNS e renovar o IP (ipconfig /flushdns e /renew): rápido e inofensivo.', true);
  return S;
}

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
  const vizinhas = bruto.vizinhasTexto != null ? lerVizinhas(bruto.vizinhasTexto) : [];
  const congest = tipo === 'wifi' && wifi ? congestionamento(vizinhas, wifi.canal) : null;
  const economia = bruto.energia?.wifiEconomia != null ? lerEconomiaWifi(bruto.energia.wifiEconomia) : null;
  const radios = lerRadiosSuportados(bruto.wifiDriverTexto);
  const rota = (bruto.rota || []).map((h) => ({ salto: h.salto, privado: PRIVADO(h.ip), ms: h.ms, status: h.status }));
  const natDuplo = rota.filter((h, i) => h.privado && i < rota.length - 1).length >= 2 || rota.slice(0, 2).every((h) => h.privado) && rota.length > 2;
  const avancado = bruto.avancado || [];
  const tecnico = { adaptador: bruto.adaptador || null, rede: bruto.rede ? { ...bruto.rede, ipLocal: undefined } : null, windows: bruto.windows || null,
    driverAnos: anos(bruto.adaptador?.driverData), economiaWifi: economia, desligarParaEconomizar: bruto.energia?.desligarParaEconomizar || null,
    plano: (String(bruto.energia?.plano || '').match(/\(([^)]+)\)\s*$/) || [])[1] || null, autoTuning: lerAutoTuning(bruto.tcpTexto), radios,
    vizinhas: { total: vizinhas.length, porBanda: vizinhas.reduce((a, p) => ({ ...a, [p.banda]: (a[p.banda] || 0) + 1 }), {}), porCanal: vizinhas.reduce((a, p) => ({ ...a, [p.canal]: (a[p.canal] || 0) + 1 }), {}) },
    congestionamento: congest, rota, natDuplo, avancado, outros: bruto.outros || [] };
  const sugestoes = sugerir({ tipo, wifi, notas, roteador, juntos, dnsMedia, dnsFalhas, aumentoCarga, velocidade: bruto.velocidade, tecnico });
  return { tecnico, sugestoes, quando: bruto.quando || new Date().toISOString(), versao: bruto.versao || null, tipo, adaptador: bruto.adaptador || null, wifi: tipo === 'wifi' ? wifi : null,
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
  const t = a.tecnico;
  if (t) {
    L.push(''); L.push('Detalhes técnicos:');
    if (t.windows) L.push(`- Windows: ${t.windows}`);
    if (t.adaptador) L.push(`- Driver: ${t.adaptador.driverFabricante || '?'} ${t.adaptador.driver || '?'} de ${t.adaptador.driverData ? String(t.adaptador.driverData).slice(0, 10) : '?'}${t.driverAnos != null ? ` (${t.driverAnos} anos)` : ''}`);
    if (t.rede) L.push(`- Rede: IP ${t.rede.dhcp && /enabled|1|true/i.test(t.rede.dhcp) ? 'automático (DHCP)' : 'manual'}, DNS ${t.rede.dnsManual ? 'manual' : 'automático'}, MTU ${t.rede.mtu || '?'}, IPv6 ${t.rede.ipv6Gateway ? 'sim' : 'não'}, gateway ${t.rede.gateway || '?'}`);
    if (t.rota?.length) L.push(`- Rota até a internet: ${t.rota.map((h) => `${h.salto}:${h.privado ? 'privado' : 'público'} ${h.ms >= 0 ? `${h.ms} ms` : '—'}`).join(' → ')}${t.natDuplo ? ' (NAT duplo)' : ''}`);
    if (t.economiaWifi) L.push(`- Economia de energia do Wi-Fi: tomada ${ECONOMIA[t.economiaWifi.tomada] ?? t.economiaWifi.tomada}, bateria ${ECONOMIA[t.economiaWifi.bateria] ?? t.economiaWifi.bateria}`);
    if (t.desligarParaEconomizar) L.push(`- Windows pode desligar o adaptador: ${t.desligarParaEconomizar}`);
    if (t.plano) L.push(`- Plano de energia: ${t.plano}`);
    if (t.autoTuning) L.push(`- Ajuste automático do TCP: ${t.autoTuning}`);
    if (t.radios?.length) L.push(`- Padrões que a placa aceita: ${t.radios.join(', ')}`);
    if (t.vizinhas?.total) L.push(`- Redes vizinhas: ${t.vizinhas.total} (${Object.entries(t.vizinhas.porBanda).map(([b, n]) => `${n} em ${b}`).join(', ')}); por canal: ${Object.entries(t.vizinhas.porCanal).map(([c, n]) => `${c}:${n}`).join(' ')}${t.congestionamento ? `; no canal dela: ${t.congestionamento.pontos} (${t.congestionamento.fortes} fortes)` : ''}`);
    if (t.outros?.length) L.push(`- Adaptadores ativos: ${t.outros.join(' ; ')}`);
    if (t.avancado?.length) L.push(`- Opções avançadas do adaptador: ${t.avancado.join(' ; ')}`);
  }
  if (a.sugestoes?.length) {
    L.push(''); L.push('Sugestões (o João escolhe pelos números; [JoJo] = o JoJo consegue aplicar sozinho):');
    a.sugestoes.forEach((x, i) => L.push(`${i + 1}. ${x.jojo ? '[JoJo] ' : ''}${x.texto}`));
  }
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
