// Acompanhamento de animes (25/11/2026): lista dela, alertas, sessões, episódios assistidos,
// recompensas e estatísticas. Lógica pura e testável, gravação atômica como a carteira:
// toda operação muda uma CÓPIA do estado e só vale depois de `save` confirmar.
//
// Regras centrais:
// - Tempo sempre em UTC (ms); fuso só na exibição (anime-tempo.js).
// - Alertas idempotentes: chave `${anime}:${episodio}:${tipo}` lembra o horário a que se
//   referia; reabrir, reconectar ou corrigir o horário em minutos não repete; adiamento de
//   verdade (30 min ou mais para depois) arma de novo só os avisos do horário.
// - Um episódio é uma chave só (`anime:ep`), seja legendado, dublado, manual ou detectado:
//   nunca rende duas vezes. Revisita rende 20%, uma vez a cada 7 dias, até 3 por dia.
// - Créditos vão para uma fila (`outbox`) no MESMO arquivo, antes de tocar na carteira; a
//   carteira é idempotente pelo id, então um travamento no meio nunca duplica nem perde.
import { RECOMPENSA, LIMITES_ANIME, categoria, duracaoPresumida, limiarMs, valorBase, valorRevisita, fatorAnimes, comFator } from './anime-recompensas.js';
import { FUSO_PADRAO, fusoValido, diaLocal, horaLocal } from './anime-tempo.js';

export const VERSAO_ANIMES = 1;
export const ANIMES_MAX = 500;
const ENVIADOS_MAX = 4000;
const HIST_MAX = 1500;
const FILA_MAX = 40;
const MIN = 60e3, H = 3600e3, D = 86400e3;

/** Tipos de alerta: deslocamento em relação ao horário previsto (ms) e validade depois de disparar. */
export const TIPOS_ALERTA = Object.freeze({
  mes: { nome: 'Um mês antes', antes: 30 * D, validade: D },
  semana: { nome: 'Uma semana antes', antes: 7 * D, validade: D },
  dia: { nome: 'Um dia antes', antes: D, validade: 12 * H },
  manha: { nome: 'Na manhã do lançamento', manha: true },
  h3: { nome: 'Três horas antes', antes: 3 * H },
  h1: { nome: 'Uma hora antes', antes: H },
  m30: { nome: 'Trinta minutos antes', antes: 30 * MIN },
  m15: { nome: 'Quinze minutos antes', antes: 15 * MIN },
  m5: { nome: 'Cinco minutos antes', antes: 5 * MIN },
  horario: { nome: 'No horário previsto', antes: 0, validade: 12 * H, depois: true },
  apos: { nome: 'Depois do lançamento, se não assistiu', antes: -3 * H, validade: 24 * H, depois: true },
});
export const ALERTAS_PADRAO = Object.freeze(['manha', 'horario']);
const RELATIVOS = new Set(['h3', 'h1', 'm30', 'm15', 'm5', 'horario', 'apos']);
const minCustom = (t) => (/^c\d{1,5}$/.test(t) ? Number(t.slice(1)) : null); // c45 = 45 min antes

export function alertaValido(t) {
  return Object.hasOwn(TIPOS_ALERTA, t) || (minCustom(t) != null && minCustom(t) >= 1 && minCustom(t) <= 43200);
}
export const sanitizeAlertas = (v) => (Array.isArray(v) ? [...new Set(v.filter((t) => typeof t === 'string' && alertaValido(t)))].slice(0, 12) : null);

export function animesVazio() {
  return {
    version: VERSAO_ANIMES,
    animes: {},
    config: { alertasPadrao: [...ALERTAS_PADRAO], todosLancamentos: false, fuso: FUSO_PADRAO, mostrarRecompensa: true, resumoDiario: true, contador: false, contadorAnime: null, silencioAte: 0, deteccao: false, telaCheia: 'depois', visualFixo: null },
    enviados: {}, enviadosOrdem: [], fila: [],
    sessao: null, historico: [], recIds: {}, outbox: [], creditados: 0,
    // Reserva (0.49.0): o que passou do teto do dia espera aqui e entra nos dias seguintes,
    // dentro do mesmo teto. Nada de episódio "valendo 0" e nada de passar do teto.
    reserva: [],
    // Correções (01/12/2026): episódio tirado do histórico e registrado de novo ganha um id de
    // crédito novo; com o id antigo a carteira via "repetido" e o episódio voltava sem JOJOcoins.
    correcoes: {},
    stats: { eps: 0, epsAuto: 0, epsManual: 0, minutos: 0, filmes: 0, temporadas: 0, series: 0, longas: 0, retomadas: 0, generos: {}, porAnime: {}, porDia: {}, moedasDia: {} },
    janela: null, // cache do calendário geral { em, itens }
    seq: 0,
  };
}

const inteiro = (n) => Number.isSafeInteger(n) && n >= 0;
/** Id do crédito de um episódio ou revisita: muda a cada correção (`:v1`, `:v2`…). */
const idCredito = (st, chave) => { const n = st.correcoes?.[chave] || 0; return `anime:${chave}${n ? `:v${n}` : ''}`; };

/** Valida um estado salvo; lança se estiver corrompido (a gravação atômica volta à cópia anterior). */
export function validarAnimes(v) {
  if (!v || typeof v !== 'object' || v.version !== VERSAO_ANIMES) throw new Error('Lista de animes inválida.');
  const base = animesVazio();
  const st = { ...base, ...v, config: { ...base.config, ...v.config }, stats: { ...base.stats, ...v.stats } };
  if (!st.animes || typeof st.animes !== 'object' || Array.isArray(st.animes)) throw new Error('Lista de animes inválida.');
  for (const [k, a] of Object.entries(st.animes)) {
    if (String(a?.id) !== k || !a.titulo || typeof a.pref !== 'object' || typeof a.prog !== 'object') throw new Error('Anime inválido na lista.');
  }
  for (const k of ['enviadosOrdem', 'fila', 'historico', 'outbox', 'reserva']) if (!Array.isArray(st[k])) throw new Error('Registro de animes inválido.');
  if (!inteiro(st.creditados) || !inteiro(st.seq)) throw new Error('Registro de animes inválido.');
  if (!st.correcoes || typeof st.correcoes !== 'object' || Array.isArray(st.correcoes)) st.correcoes = {};
  st.config.fuso = fusoValido(st.config.fuso);
  st.config.alertasPadrao = sanitizeAlertas(st.config.alertasPadrao) || [...ALERTAS_PADRAO];
  return st;
}

/** Entrada nova a partir do anime validado da fonte (mediaSegura) ou de um registro manual. */
export function novaEntrada(media, agora, pref = {}) {
  return {
    ...metadados(media),
    fonte: media.fonte || 'anilist',
    adicionadoEm: agora,
    atualizadoEm: agora,
    pref: { acompanhando: true, favorito: !!pref.favorito, notificar: pref.notificar !== false, versao: ['leg', 'dub', 'ambos'].includes(pref.versao) ? pref.versao : 'ambos', futuras: pref.futuras !== false, alertas: sanitizeAlertas(pref.alertas), silencioAte: 0 },
    prog: { vistos: {}, temporadaConcluida: false, interrompido: null, ultimoVistoEm: 0, ultimoEp: 0 },
    exibidos: [],
  };
}

function metadados(m) {
  const out = {};
  for (const k of ['id', 'titulo', 'romaji', 'english', 'nativo', 'sinonimos', 'formato', 'status', 'episodios', 'duracao', 'generos', 'tags', 'nota', 'temporada', 'ano', 'inicio', 'fim', 'capa', 'cor', 'links', 'relacoes', 'proximo']) out[k] = m[k] ?? (Array.isArray(m[k]) ? [] : null);
  out.sinonimos ||= []; out.generos ||= []; out.tags ||= []; out.links ||= []; out.relacoes ||= [];
  return out;
}

/** Situação de um anime para as listas da Central. */
export function situacao(a, agora) {
  if (!a.pref.acompanhando) return 'arquivado';
  if (a.prog.temporadaConcluida) return a.pref.futuras && proximaTemporada(a) ? 'aguardando' : 'concluido';
  if (a.status === 'HIATUS') return 'pausado';
  if (a.status === 'NOT_YET_RELEASED') return 'aguardando';
  if (a.status === 'FINISHED' || a.status === 'CANCELLED') return Object.keys(a.prog.vistos).length ? 'emAndamento' : 'finalizado';
  if (a.status === 'RELEASING') return 'emTransmissao';
  return a.proximo?.quando > agora ? 'emTransmissao' : 'semData';
}

/** Sequência anunciada (nova temporada) de um anime, se a fonte souber. */
export function proximaTemporada(a) {
  return (a.relacoes || []).find((r) => r.tipo === 'SEQUEL' && r.formato !== 'MOVIE' && ['NOT_YET_RELEASED', 'RELEASING'].includes(r.status)) || null;
}

/** Último episódio que já foi ao ar segundo a fonte (para não aceitar episódio do futuro). */
export function ultimoDisponivel(a, agora) {
  if (a.status === 'FINISHED' || a.status === 'CANCELLED') return a.episodios || Infinity;
  if (a.proximo?.episodio) return a.proximo.quando <= agora ? a.proximo.episodio : a.proximo.episodio - 1;
  if (a.status === 'NOT_YET_RELEASED') return 0;
  return a.episodios || Infinity;
}

/** Obras de 100+ episódios com a temporada inteira registrada (uma por anime). */
function contarLongas(st) {
  return Object.values(st.animes || {}).filter((a) => a.formato !== 'MOVIE' && a.prog?.temporadaConcluida && (a.episodios || 0) >= LIMITES_ANIME.obraLongaEps).length;
}

export class AcompanhamentoAnime {
  /**
   * @param {object} o
   * @param {object} [o.state]
   * @param {(st:object)=>void} [o.save] gravação atômica; lança em falha
   * @param {()=>number} [o.now] relógio de parede (UTC ms)
   * @param {()=>number} [o.mono] relógio monotônico (ms; não volta nem pula com o relógio do Windows)
   */
  constructor({ state, save = () => {}, now = () => Date.now(), mono = () => performance.now() } = {}) {
    this.st = state ? validarAnimes(state) : animesVazio();
    Object.assign(this, { save, now, mono });
    this.changed = () => {};
  }

  _mutar(fn) {
    const antes = this.st; this.st = structuredClone(antes);
    let r;
    try { r = fn(this.st); this.save(this.st); } catch (e) { this.st = antes; throw e; }
    try { this.changed(); } catch { /* a interface nunca derruba a gravação */ }
    return r;
  }

  get fuso() { return this.st.config.fuso; }
  /** Animes que ela já concluiu (temporada inteira registrada). */
  concluidos(st = this.st) { return Object.values(st.animes).filter((a) => a.prog.temporadaConcluida).length; }
  /** Fator de rendimento de agora (decrescente com os animes concluídos). */
  fator(st = this.st) { return fatorAnimes(this.concluidos(st)); }
  /** JOJOcoins esperando na reserva. */
  get reservado() { return (this.st.reserva || []).reduce((t, c) => t + c.valor, 0); }
  lista() { return Object.values(this.st.animes); }
  anime(id) { return this.st.animes[id] || null; }
  acompanhados() { return this.lista().filter((a) => a.pref.acompanhando); }

  // ---------------------------------------------------------------- lista dela

  /** Acompanha (ou volta a acompanhar) um anime. `media` vem validado da fonte. */
  seguir(media, pref = {}) {
    if (!media?.id || !media.titulo) throw new Error('Anime sem identificação.');
    const ja = this.st.animes[media.id];
    if (!ja && Object.keys(this.st.animes).length >= ANIMES_MAX) return { ok: false, motivo: 'cheio' };
    return this._mutar((st) => {
      const agora = this.now();
      if (ja) {
        const a = st.animes[media.id];
        Object.assign(a, metadados({ ...a, ...media }));
        a.pref.acompanhando = true;
        for (const k of ['favorito', 'notificar', 'futuras']) if (pref[k] != null) a.pref[k] = !!pref[k];
        if (pref.versao) a.pref.versao = ['leg', 'dub', 'ambos'].includes(pref.versao) ? pref.versao : a.pref.versao;
        if (pref.alertas) a.pref.alertas = sanitizeAlertas(pref.alertas);
        return { ok: true, novo: false, anime: a };
      }
      const a = novaEntrada(media, agora, pref);
      st.animes[a.id] = a;
      return { ok: true, novo: true, anime: a };
    });
  }

  /** Deixa de acompanhar: some dos alertas, mas o histórico (e as moedas) ficam. */
  deixar(id) {
    if (!this.st.animes[id]) return { ok: false, motivo: 'naoSegue' };
    return this._mutar((st) => {
      const a = st.animes[id];
      if (!Object.keys(a.prog.vistos).length) delete st.animes[id];
      else { a.pref.acompanhando = false; a.pref.notificar = false; }
      st.fila = st.fila.filter((f) => f.anime !== id);
      return { ok: true };
    });
  }

  /** Muda preferências de um anime (favorito, notificações, versão, futuras temporadas, alertas). */
  configurar(id, patch = {}) {
    if (!this.st.animes[id]) return { ok: false, motivo: 'naoSegue' };
    return this._mutar((st) => {
      const p = st.animes[id].pref;
      for (const k of ['favorito', 'notificar', 'futuras', 'acompanhando']) if (patch[k] != null) p[k] = !!patch[k];
      if (patch.versao && ['leg', 'dub', 'ambos'].includes(patch.versao)) p.versao = patch.versao;
      if (patch.alertas !== undefined) p.alertas = patch.alertas === null ? null : sanitizeAlertas(patch.alertas);
      if (Number.isFinite(patch.silencioAte)) p.silencioAte = Math.max(0, patch.silencioAte);
      return { ok: true, pref: { ...p } };
    });
  }

  /** Configurações globais (alertas padrão, todos os lançamentos, fuso, resumo, contador…). */
  configurarGeral(patch = {}) {
    return this._mutar((st) => {
      const c = st.config;
      if (patch.alertasPadrao) c.alertasPadrao = sanitizeAlertas(patch.alertasPadrao) || c.alertasPadrao;
      for (const k of ['todosLancamentos', 'mostrarRecompensa', 'resumoDiario', 'contador', 'deteccao']) if (patch[k] != null) c[k] = !!patch[k];
      if (patch.fuso) c.fuso = fusoValido(patch.fuso);
      if (patch.telaCheia && ['depois', 'silencio'].includes(patch.telaCheia)) c.telaCheia = patch.telaCheia;
      if (patch.contadorAnime !== undefined) c.contadorAnime = Number.isInteger(patch.contadorAnime) ? patch.contadorAnime : null;
      if (Number.isFinite(patch.silencioAte)) c.silencioAte = Math.max(0, patch.silencioAte);
      return { ok: true, config: { ...c } };
    });
  }

  // ---------------------------------------------------------------- dados da fonte

  /**
   * Atualiza os metadados vindos da fonte e devolve os eventos de programação percebidos:
   * adiamento, estreia de nova temporada anunciada, pausa, retorno e encerramento.
   */
  atualizar(medias) {
    const eventos = [];
    const lista = (medias || []).filter((m) => m?.id && this.st.animes[m.id]);
    if (!lista.length) return eventos;
    this._mutar((st) => {
      const agora = this.now();
      for (const m of lista) {
        const a = st.animes[m.id];
        const antes = { proximo: a.proximo, status: a.status, seq: proximaTemporada(a)?.id || null };
        // Episódio que já foi ao ar fica guardado (o "horário" e o "depois" ainda olham para ele).
        if (a.proximo && a.proximo.quando <= agora && !a.exibidos.some((e) => e.episodio === a.proximo.episodio)) a.exibidos = [...a.exibidos, { episodio: a.proximo.episodio, quando: a.proximo.quando }].slice(-4);
        Object.assign(a, metadados({ ...a, ...m }));
        a.atualizadoEm = agora;
        const p = a.proximo, q = antes.proximo;
        if (p && q && p.episodio === q.episodio && p.quando - q.quando >= 30 * MIN && q.quando > agora - 6 * H) eventos.push({ tipo: 'adiado', anime: a.id, episodio: p.episodio, de: q.quando, para: p.quando });
        if (antes.status !== 'HIATUS' && a.status === 'HIATUS') eventos.push({ tipo: 'pausa', anime: a.id });
        if (antes.status === 'HIATUS' && a.status === 'RELEASING') eventos.push({ tipo: 'retorno', anime: a.id, episodio: p?.episodio || null, quando: p?.quando || null });
        if (antes.status === 'RELEASING' && a.status === 'FINISHED') eventos.push({ tipo: 'encerrado', anime: a.id });
        const seq = proximaTemporada(a);
        if (seq && seq.id !== antes.seq && a.pref.futuras) eventos.push({ tipo: 'novaTemporada', anime: a.id, sequencia: seq.id, titulo: seq.titulo, inicio: seq.inicio });
      }
    });
    return eventos;
  }

  /** Guarda o calendário geral (todos os lançamentos da janela), já validado. */
  guardarJanela(itens) {
    this._mutar((st) => {
      st.janela = { em: this.now(), itens: (itens || []).slice(0, 400).map((e) => ({ id: e.id, episodio: e.episodio, quando: e.quando, titulo: e.media?.titulo || e.titulo, capa: e.media?.capa || null, cor: e.media?.cor || null, generos: e.media?.generos || [], formato: e.media?.formato || null, duracao: e.media?.duracao || null, nota: e.media?.nota ?? null, links: e.media?.links || [] })) };
    });
  }

  // ---------------------------------------------------------------- alertas

  /** Alertas que valem para um anime (os dele ou os padrões). */
  alertasDe(a) { return a.pref.alertas || this.st.config.alertasPadrao; }

  /** Instante de disparo de um tipo de alerta para um episódio previsto em `quando`. */
  disparo(tipo, quando) {
    const c = minCustom(tipo);
    if (c != null) return quando - c * MIN;
    const t = TIPOS_ALERTA[tipo];
    if (!t) return null;
    if (t.manha) {
      const m = horaLocal(quando, 8, 0, this.fuso);
      return quando - m >= 60 * MIN ? m : null; // lançamento de madrugada: o aviso do horário cobre
    }
    return quando - t.antes;
  }

  /** Até quando um alerta ainda faz sentido (depois disso é descartado sem aparecer). */
  validade(tipo, quando, fire) {
    const t = TIPOS_ALERTA[tipo];
    if (t?.depois) return fire + t.validade;
    return Math.min(quando, fire + (t?.validade || 6 * H));
  }

  /**
   * Alertas devidos agora, em ordem de importância. Idempotente: o que já foi entregue
   * (ou descartado por velho) nunca volta. Depois de reabrir o app, só o mais relevante
   * de cada episódio aparece (nada de enxurrada de avisos antigos).
   */
  devidos(agora = this.now()) {
    const out = [];
    const cfg = this.st.config;
    if (cfg.silencioAte > agora) return out;
    for (const a of this.acompanhados()) {
      if (!a.pref.notificar || a.pref.silencioAte > agora) continue;
      // Só dublado: a fonte não publica o horário do dublado; não há aviso cronometrado falso.
      if (a.pref.versao === 'dub') continue;
      const eps = [...a.exibidos];
      if (a.proximo && !eps.some((e) => e.episodio === a.proximo.episodio)) eps.push(a.proximo);
      for (const e of eps) {
        const candidatos = [];
        for (const tipo of this.alertasDe(a)) {
          if (tipo === 'apos' && a.prog.vistos[e.episodio]) continue;
          const fire = this.disparo(tipo, e.quando);
          if (fire == null || fire > agora) continue;
          const chave = `${a.id}:${e.episodio}:${tipo}`;
          const ja = this.st.enviados[chave];
          if (ja != null && !(RELATIVOS.has(tipo) && e.quando - ja >= 30 * MIN)) continue;
          if (agora > this.validade(tipo, e.quando, fire)) { candidatos.push({ chave, descartar: true, quando: e.quando }); continue; }
          candidatos.push({ chave, anime: a.id, episodio: e.episodio, quando: e.quando, tipo, fire, titulo: a.titulo });
        }
        // Do mesmo episódio, só o alerta mais recente vale; os anteriores ficam como entregues.
        const vivos = candidatos.filter((c) => !c.descartar).sort((x, y) => y.fire - x.fire);
        if (vivos.length) out.push({ ...vivos[0], cobre: [...vivos.slice(1), ...candidatos.filter((c) => c.descartar)].map((c) => [c.chave, c.quando]) });
        else if (candidatos.length) out.push({ descartar: true, cobre: candidatos.map((c) => [c.chave, c.quando]) });
      }
    }
    return out;
  }

  /** Marca alertas como entregues (ou descartados): a chave guarda o horário a que se referia. */
  marcarEnviados(pares) {
    if (!pares?.length) return;
    this._mutar((st) => {
      for (const [chave, quando] of pares) {
        if (!(chave in st.enviados)) st.enviadosOrdem.push(chave);
        st.enviados[chave] = quando;
      }
      while (st.enviadosOrdem.length > ENVIADOS_MAX) delete st.enviados[st.enviadosOrdem.shift()];
      st.fila = st.fila.filter((f) => !pares.some(([c]) => c === f.chave));
    });
  }

  /**
   * Fila persistente de alertas que não puderam aparecer (Trabalho, foco, jogo, tela cheia,
   * descanso). Mantém a ordem; não duplica; descarta o vencido ao entregar.
   */
  enfileirar(alertas) {
    const novos = (alertas || []).filter((x) => x && !x.descartar && !this.st.fila.some((f) => f.chave === x.chave));
    if (!novos.length) return 0;
    this._mutar((st) => { st.fila = [...st.fila, ...novos].slice(-FILA_MAX); });
    return novos.length;
  }

  /** Próximo alerta da fila ainda válido (os vencidos saem da fila como descartados). */
  proximoDaFila(agora = this.now()) {
    const vencidos = [];
    let achado = null;
    for (const f of this.st.fila) {
      if (agora > this.validade(f.tipo, f.quando, f.fire) || (f.adiadoAte && f.adiadoAte > agora)) { if (!(f.adiadoAte > agora)) vencidos.push([f.chave, f.quando]); continue; }
      achado = f; break;
    }
    if (vencidos.length) this.marcarEnviados(vencidos);
    return achado;
  }

  /** "Lembrar mais tarde": o alerta volta depois de `min` minutos (sem duplicar). */
  adiarAlerta(chave, min = 30) {
    const agora = this.now();
    return this._mutar((st) => {
      let f = st.fila.find((x) => x.chave === chave);
      if (!f) return { ok: false, motivo: 'semAlerta' };
      f.adiadoAte = agora + Math.max(5, Math.min(24 * 60, min)) * MIN;
      // O alerta adiado continua válido até a nova hora (+ 1 h), mesmo se passou do horário.
      if (TIPOS_ALERTA[f.tipo]?.depois) f.fire = Math.max(f.fire, f.adiadoAte - TIPOS_ALERTA[f.tipo].validade + H);
      else { f.tipo = 'horario'; f.fire = f.adiadoAte; }
      return { ok: true, ate: f.adiadoAte };
    });
  }

  /** Silencia um anime (ou tudo, com id null) até `ate`. */
  silenciar(id, ate) {
    if (id == null) return this.configurarGeral({ silencioAte: ate });
    return this.configurar(id, { silencioAte: ate });
  }

  // ---------------------------------------------------------------- sessões e episódios

  /** Episódio aceito para este anime agora? (não aceita temporada ou episódio inexistente/futuro) */
  episodioValido(a, ep, agora = this.now()) {
    if (!Number.isInteger(ep) || ep < 1 || ep > 100000) return false;
    if (a.formato === 'MOVIE') return ep === 1;
    return ep <= ultimoDisponivel(a, agora);
  }

  /** Próximo episódio a assistir (continua de onde parou). */
  proximoParaAssistir(a, agora = this.now()) {
    if (a.prog.interrompido) return a.prog.interrompido.episodio;
    let ep = 1;
    while (a.prog.vistos[ep]) ep++;
    return this.episodioValido(a, ep, agora) ? ep : null;
  }

  /** Começa uma sessão (manual ou detectada). Só uma de cada vez: não dá para multiplicar. */
  iniciarSessao({ anime, episodio = null, origem = 'manual', posicaoS = null }) {
    const a = this.st.animes[anime];
    if (!a) return { ok: false, motivo: 'naoSegue' };
    const agora = this.now();
    const ep = episodio ?? this.proximoParaAssistir(a, agora);
    if (!this.episodioValido(a, ep, agora)) return { ok: false, motivo: 'episodioInvalido', ultimo: ultimoDisponivel(a, agora) };
    const s = this.st.sessao;
    if (s && !(s.anime === anime && s.episodio === ep)) return { ok: false, motivo: 'outraSessao', sessao: { ...s } };
    if (s) return { ok: true, sessao: { ...s }, retomada: true };
    return this._mutar((st) => {
      const mono = this.mono();
      const retomar = a.prog.interrompido?.episodio === ep ? a.prog.interrompido.efetivoMs || 0 : 0;
      st.seq += 1;
      st.sessao = { id: `s${st.seq}`, anime, episodio: ep, origem: origem === 'auto' ? 'auto' : 'manual', inicioWall: agora, inicioMono: mono, ultimoMono: mono, ultimoWall: agora, efetivoMs: retomar, pausada: false, pulosMs: 0, posicaoS: Number.isFinite(posicaoS) ? posicaoS : null, relogioSuspeito: false, telaCheia: false };
      return { ok: true, sessao: { ...st.sessao } };
    });
  }

  /**
   * Avança a sessão. Conta só tempo de reprodução real: relógio monotônico (mudar o relógio
   * do Windows não conta), pausa não conta. Com progresso da reprodução (detecção), pulo
   * para a frente além do tempo real vira "pulado", não assistido.
   */
  tickSessao({ tocando = true, posicaoS = null } = {}) {
    const s = this.st.sessao;
    if (!s) return null;
    return this._mutar((st) => {
      const x = st.sessao; const mono = this.mono(); const wall = this.now();
      const dMono = Math.max(0, mono - x.ultimoMono);
      const dWall = wall - x.ultimoWall;
      if (Math.abs(dWall - dMono) > 2 * MIN) x.relogioSuspeito = true;
      let conta = x.pausada || !tocando ? 0 : Math.min(dMono, 10 * MIN); // um tique nunca vale mais de 10 min
      if (Number.isFinite(posicaoS) && Number.isFinite(x.posicaoS) && !x.pausada && tocando) {
        const andou = (posicaoS - x.posicaoS) * 1000;
        if (andou > dMono + 15e3) x.pulosMs += andou - dMono; // avançou o vídeo
        if (andou < 0) conta = Math.min(conta, Math.max(0, dMono + andou)); // voltou: só o que tocou
      }
      x.efetivoMs += conta;
      x.ultimoMono = mono; x.ultimoWall = wall;
      if (Number.isFinite(posicaoS)) x.posicaoS = posicaoS;
      return { ...x };
    });
  }

  pausar() { if (!this.st.sessao || this.st.sessao.pausada) return null; this.tickSessao(); return this._mutar((st) => { st.sessao.pausada = true; return { ...st.sessao }; }); }
  retomar() { if (!this.st.sessao?.pausada) return null; return this._mutar((st) => { st.sessao.pausada = false; st.sessao.ultimoMono = this.mono(); st.sessao.ultimoWall = this.now(); return { ...st.sessao }; }); }
  marcarTelaCheia(v) { if (this.st.sessao && this.st.sessao.telaCheia !== !!v) this._mutar((st) => { st.sessao.telaCheia = !!v; }); }

  /** Interrompe e guarda onde parou (para "continuar de onde parei"). */
  interromper() {
    if (!this.st.sessao) return null;
    this.tickSessao();
    return this._mutar((st) => {
      const s = st.sessao; const a = st.animes[s.anime];
      if (a) a.prog.interrompido = { episodio: s.episodio, efetivoMs: s.efetivoMs, posicaoS: s.posicaoS, em: this.now() };
      st.sessao = null;
      return { ok: true, interrompido: a?.prog.interrompido || null };
    });
  }

  /** Quanto falta (ms de reprodução) para a sessão atual ser elegível. */
  faltaParaConcluir() {
    const s = this.st.sessao; if (!s) return null;
    const a = this.st.animes[s.anime];
    const ef = s.efetivoMs - Math.max(0, s.pulosMs - 4.5 * MIN); // pular abertura/créditos é permitido
    return Math.max(0, limiarMs(a.formato, a.duracao) - ef);
  }

  /**
   * Conclui a sessão. Elegível (tempo efetivo ≥ ~85%): concede a recompensa. Senão, guarda
   * onde parou e não concede nada (sem perder o progresso). `confirmado`: ela disse que terminou.
   */
  concluirSessao() {
    const s = this.st.sessao;
    if (!s) return { ok: false, motivo: 'semSessao' };
    this.tickSessao();
    const falta = this.faltaParaConcluir();
    if (falta > 0) {
      const r = this.interromper();
      return { ok: false, motivo: 'incompleto', faltaMs: falta, interrompido: r?.interrompido || null };
    }
    const x = this.st.sessao;
    return this._registrarEpisodio({ anime: x.anime, episodio: x.episodio, origem: x.origem, verificado: x.origem === 'auto', minutos: x.efetivoMs / MIN, sessao: x.id, relogioSuspeito: x.relogioSuspeito });
  }

  /**
   * Registro manual (TV, celular, outro aparelho): autodeclarado, elegível com regras de
   * consistência: o que foi registrado à mão nas últimas 24 h precisa caber em 8 h de tela
   * (folga de 20 min) e tudo junto, manual e detectado, em 24 h. Fora disso o episódio é
   * marcado como visto, sem JOJOcoins, e a resposta explica.
   */
  registrarManual({ anime, episodio, semRecompensa = false }) {
    const a = this.st.animes[anime];
    if (!a) return { ok: false, motivo: 'naoSegue' };
    const mesma = this.st.sessao && this.st.sessao.anime === anime && this.st.sessao.episodio === episodio;
    if (mesma) {
      this.tickSessao();
      if (this.faltaParaConcluir() === 0) return this.concluirSessao();
      // "Já assisti" com o cronômetro do mesmo episódio ligado (assistiu na TV/celular): vale
      // como registro manual. Antes a sessão era interrompida e o episódio ficava sem JOJOcoins.
      this._mutar((st) => { st.sessao = null; });
    }
    if (!this.episodioValido(a, episodio)) return { ok: false, motivo: 'episodioInvalido', ultimo: ultimoDisponivel(a, this.now()) };
    const cabe = !semRecompensa && this._cabeNoTempo(a);
    // Além das 8 h de tela do dia o episódio não perde o valor: vai para a reserva (0.49.0).
    return this._registrarEpisodio({ anime, episodio, origem: 'manual', verificado: false, minutos: duracaoPresumida(a.formato, a.duracao), semMoedas: !!semRecompensa, motivoSemMoedas: semRecompensa ? 'pedido' : cabe ? null : 'tempo' });
  }

  _cabeNoTempo(a) {
    const agora = this.now();
    const dur = duracaoPresumida(a.formato, a.duracao);
    // O que já foi recompensado nas últimas 24 h ocupa tempo real: nada de 30 episódios num dia.
    const recentes = this.st.historico.filter((h) => h.em > agora - D && h.moedasBase > 0 && !h.corrigido);
    const manual = recentes.filter((h) => h.origem === 'manual').reduce((t, h) => t + h.minutos, 0);
    const total = recentes.reduce((t, h) => t + h.minutos, 0);
    return manual + dur <= LIMITES_ANIME.manualMinDia + LIMITES_ANIME.manualFolgaMin && total + dur <= 24 * 60;
  }

  /**
   * Regras de pagamento de um registro (dentro de um `_mutar`): o que cabe no teto de hoje vai
   * para a fila da carteira; o resto, para a reserva (entra nos próximos dias, no mesmo teto).
   * Usado pelo episódio avulso e pelos episódios marcados de uma vez.
   */
  _pagador(st, { anime, agora, dia, fator, semMoedas = false, creditos = [], reservados = [] }) {
    const credita = (id, valor, rotulo) => {
      if (semMoedas || valor <= 0 || st.recIds[id]) return 0;
      st.recIds[id] = agora; st.outbox.push({ id, valor, rotulo: rotulo.slice(0, 80), anime, em: agora }); creditos.push({ id, valor, rotulo });
      return valor;
    };
    const reservar = (id, valor, rotulo, tipoTeto) => {
      if (semMoedas || valor <= 0 || st.recIds[id]) return 0;
      st.recIds[id] = agora; st.reserva.push({ id, valor, rotulo: rotulo.slice(0, 80), anime, em: agora, teto: tipoTeto }); reservados.push({ id, valor, rotulo });
      return valor;
    };
    // Bônus com teto próprio por dia (o que passar do teto espera na reserva).
    st.stats.bonusDia ||= {};
    const creditaBonus = (id, valor0, rotulo) => {
      const valor = comFator(valor0, fator);
      const resta = Math.max(0, LIMITES_ANIME.tetoDiaBonus - (st.stats.bonusDia[dia] || 0));
      if (semMoedas || st.recIds[id]) return 0;
      const agoraV = Math.min(valor, resta);
      const v = agoraV > 0 ? credita(id, agoraV, rotulo) : 0;
      if (v) st.stats.bonusDia[dia] = (st.stats.bonusDia[dia] || 0) + v;
      if (valor - agoraV > 0) reservar(agoraV > 0 ? `${id}:r` : id, valor - agoraV, rotulo, 'bonus');
      return valor;
    };
    // Episódio (ou revisita, ou lote) com valor: o que cabe hoje vai para a carteira; o resto, para a reserva.
    const pagaEpisodio = (id, valor, rotulo) => {
      if (semMoedas || valor <= 0 || st.recIds[id]) return 0;
      const ganho = st.stats.moedasDia[dia] || 0;
      const hoje = Math.max(0, Math.min(valor, LIMITES_ANIME.tetoDiaEpisodios - ganho));
      if (hoje > 0) credita(id, hoje, rotulo);
      if (valor - hoje > 0) reservar(hoje > 0 ? `${id}:r` : id, valor - hoje, rotulo, 'episodios');
      if (hoje > 0) st.stats.moedasDia[dia] = ganho + hoje;
      return valor;
    };
    return { credita, reservar, creditaBonus, pagaEpisodio, creditos, reservados };
  }

  /** Núcleo: registra o episódio, calcula a recompensa e põe os créditos na fila. */
  _registrarEpisodio({ anime, episodio, origem, verificado, minutos, sessao = null, semMoedas = false, motivoSemMoedas = null, relogioSuspeito = false }) {
    return this._mutar((st) => {
      const agora = this.now(); const a = st.animes[anime]; const dia = diaLocal(agora, st.config.fuso);
      // Fator do momento (antes deste registro): rendimento decrescente com os animes concluídos.
      const fator = fatorAnimes(this.concluidos(st));
      const base = comFator(valorBase(a.formato, a.duracao), fator);
      const cat = categoria(a.formato, duracaoPresumida(a.formato, a.duracao));
      const anterior = a.prog.vistos[episodio];
      const creditos = []; const conquistasContas = {}; const reservados = [];
      let tipo = 'episodio';
      let moedasBase = 0;
      const recId = (k) => `anime:${k}`;
      const { credita, reservar, creditaBonus, pagaEpisodio } = this._pagador(st, { anime, agora, dia, fator, semMoedas, creditos, reservados });
      if (!anterior) {
        // Registro manual além das 8 h de tela do dia: o episódio vale o mesmo, mas espera na reserva.
        if (motivoSemMoedas === 'tempo' && !semMoedas) {
          moedasBase = reservar(idCredito(st, `ep:${anime}:${episodio}`), base, `Anime: ${a.titulo} ep. ${episodio}`, 'episodios');
          motivoSemMoedas = 'reserva';
        } else moedasBase = pagaEpisodio(idCredito(st, `ep:${anime}:${episodio}`), base, `Anime: ${a.titulo} ep. ${episodio}`);
        if (!semMoedas && moedasBase > 0 && reservados.length && !motivoSemMoedas) motivoSemMoedas = 'reserva';
      } else {
        tipo = 'revisita';
        const ultima = anterior.ultimaRecompensa || anterior.em;
        const revisitasHoje = st.historico.filter((h) => h.tipo === 'revisita' && h.dia === dia && h.moedasBase > 0).length;
        if (agora - ultima >= LIMITES_ANIME.revisitaIntervaloDias * D && revisitasHoje < LIMITES_ANIME.revisitasDia) {
          moedasBase = pagaEpisodio(idCredito(st, `rev:${anime}:${episodio}:${dia}`), valorRevisita(base), `Anime (revisita): ${a.titulo} ep. ${episodio}`);
        } else if (!motivoSemMoedas) motivoSemMoedas = 'revisita';
      }
      const bonus = [];
      const vistosAntes = Object.keys(a.prog.vistos).length;
      // Primeiro episódio de um anime novo para ela (uma vez por anime, nunca na revisita).
      if (tipo === 'episodio' && vistosAntes === 0) { const v = creditaBonus(recId(`primeiro:${anime}`), RECOMPENSA.primeiroEp, `Anime novo: ${a.titulo}`); if (v) bonus.push({ id: 'primeiroEp', valor: v }); }
      // Retomada: parado há 30 dias ou mais, sem ter concluído.
      const parado = a.prog.ultimoVistoEm && agora - a.prog.ultimoVistoEm >= LIMITES_ANIME.retomadaDias * D && !a.prog.temporadaConcluida;
      if (tipo === 'episodio' && parado) {
        const v = creditaBonus(recId(`ret:${anime}:${diaLocal(a.prog.ultimoVistoEm, st.config.fuso)}`), RECOMPENSA.retomada, `Retomou ${a.titulo}`);
        if (v) { bonus.push({ id: 'retomada', valor: v }); st.stats.retomadas += 1; conquistasContas.animeRetomadas = st.stats.retomadas; }
      }
      // Registro do episódio (uma chave só para legendado, dublado, manual e detectado).
      a.prog.vistos[episodio] = { em: anterior?.em || agora, origem: anterior?.origem === 'auto' ? 'auto' : origem, vezes: (anterior?.vezes || 0) + 1, ultimaRecompensa: moedasBase > 0 ? agora : anterior?.ultimaRecompensa || anterior?.em || agora };
      a.prog.ultimoVistoEm = agora; a.prog.ultimoEp = Math.max(a.prog.ultimoEp || 0, episodio);
      if (a.prog.interrompido?.episodio === episodio) a.prog.interrompido = null;
      // Temporada: todos os episódios conhecidos registrados (temporada inexistente não conta).
      let concluiuTemporada = false; let concluiuSerie = false;
      const total = a.formato === 'MOVIE' ? 1 : a.episodios;
      if (!a.prog.temporadaConcluida && total && ['FINISHED', 'CANCELLED'].includes(a.status) || (!a.prog.temporadaConcluida && a.formato === 'MOVIE')) {
        let todos = true; for (let e = 1; e <= total; e++) if (!a.prog.vistos[e]) { todos = false; break; }
        if (todos) {
          a.prog.temporadaConcluida = true; concluiuTemporada = a.formato !== 'MOVIE';
          if (concluiuTemporada) {
            const v = creditaBonus(recId(`temp:${anime}`), RECOMPENSA.temporada, `Temporada concluída: ${a.titulo}`);
            if (v) bonus.push({ id: 'temporada', valor: v });
            st.stats.temporadas += 1; conquistasContas.animeTemporadas = st.stats.temporadas;
          }
          // Série: sem sequência conhecida (nem anunciada) e a obra encerrada.
          const temSequencia = (a.relacoes || []).some((r) => r.tipo === 'SEQUEL' && r.formato !== 'MOVIE');
          if (!temSequencia && a.status === 'FINISHED' && a.formato !== 'MOVIE') {
            concluiuSerie = true;
            const v = creditaBonus(recId(`serie:${anime}`), RECOMPENSA.serie, `Anime concluído: ${a.titulo}`);
            if (v) bonus.push({ id: 'serie', valor: v });
            st.stats.series += 1; conquistasContas.animeSeries = st.stats.series;
          }
          // Obra longa: temporada de 100+ episódios inteira, mesmo com continuação (Naruto, Bleach…).
          if (concluiuTemporada && (a.episodios || 0) >= LIMITES_ANIME.obraLongaEps && !a.prog.obraLonga) { a.prog.obraLonga = true; st.stats.longas = contarLongas(st); conquistasContas.animeLongas = st.stats.longas; }
        }
      }
      // Estatísticas reais.
      if (tipo === 'episodio') {
        st.stats.eps += 1; if (origem === 'auto') st.stats.epsAuto += 1; else st.stats.epsManual += 1;
        if (cat === 'filme') { st.stats.filmes += 1; conquistasContas.animeFilmes = st.stats.filmes; }
        conquistasContas.animeEps = st.stats.eps;
        for (const g of a.generos || []) st.stats.generos[g] = (st.stats.generos[g] || 0) + 1;
        conquistasContas.animeGeneros = Object.keys(st.stats.generos).length;
      }
      st.stats.minutos += Math.round(minutos);
      const pa = st.stats.porAnime[anime] ||= { eps: 0, moedas: 0, minutos: 0 };
      pa.eps += tipo === 'episodio' ? 1 : 0; pa.minutos += Math.round(minutos);
      const total$ = creditos.reduce((t, c) => t + c.valor, 0) + reservados.reduce((t, c) => t + c.valor, 0);
      pa.moedas += total$;
      st.stats.porDia[dia] = (st.stats.porDia[dia] || 0) + total$;
      const dias = Object.keys(st.stats.porDia); if (dias.length > 400) for (const k of dias.sort().slice(0, dias.length - 400)) delete st.stats.porDia[k];
      const dm = Object.keys(st.stats.moedasDia); if (dm.length > 40) for (const k of dm.sort().slice(0, dm.length - 40)) delete st.stats.moedasDia[k];
      const db = Object.keys(st.stats.bonusDia); if (db.length > 40) for (const k of db.sort().slice(0, db.length - 40)) delete st.stats.bonusDia[k];
      st.seq += 1;
      const reg = { id: `h${st.seq}`, anime, titulo: a.titulo, episodio, tipo, origem, verificado: !!verificado, categoria: cat, minutos: Math.round(minutos), moedasBase, bonus, total: total$, reservado: reservados.reduce((t, c) => t + c.valor, 0), fator: Math.round(fator * 100) / 100, em: agora, dia, sessao, relogioSuspeito: !!relogioSuspeito, motivoSemMoedas };
      st.historico.push(reg); if (st.historico.length > HIST_MAX) st.historico = st.historico.slice(-HIST_MAX);
      if (st.sessao) st.sessao = null;
      return { ok: true, registro: reg, creditos, reservados, concluiuTemporada, concluiuSerie, contas: conquistasContas };
    });
  }

  /**
   * Marca de uma vez os episódios que ela já viu (anime já completo, ou "até o episódio N"):
   * todos os que já saíram de `de` até `ate` (padrão: o último disponível), sem repetir os já
   * registrados. Conta nas estatísticas e nas conquistas; JOJOcoins não (é o passado dela,
   * sem tempo real de tela), exceto o que a economia decidir por cima. Um registro só no histórico.
   */
  registrarLote({ anime, de = 1, ate = null, quantidade = null }) {
    const a0 = this.st.animes[anime];
    if (!a0) return { ok: false, motivo: 'naoSegue' };
    const agora = this.now();
    const ultimo = a0.formato === 'MOVIE' ? 1 : ultimoDisponivel(a0, agora);
    if (!Number.isFinite(ultimo) || ultimo < 1) return { ok: false, motivo: 'semTotal', ultimo };
    // "Assisti 3 episódios de X": os próximos depois do último que ela marcou.
    const qtd = Number.isInteger(quantidade) && quantidade >= 1 ? Math.min(quantidade, 2000) : null;
    const ini = qtd ? (a0.prog.ultimoEp || 0) + 1 : Math.max(1, Number.isInteger(de) ? de : 1);
    const pedidoAte = qtd ? ini + qtd - 1 : ate;
    if (pedidoAte != null && pedidoAte > ultimo) return { ok: false, motivo: 'episodioInvalido', ultimo };
    const fim = Math.min(ultimo, Number.isInteger(pedidoAte) && pedidoAte >= 1 ? pedidoAte : ultimo);
    const novos = [];
    for (let e = ini; e <= fim; e++) if (!a0.prog.vistos[e]) novos.push(e);
    if (!novos.length) return { ok: true, quantidade: 0, novos: [], contas: {}, concluiuTemporada: false, concluiuSerie: false, titulo: a0.titulo, ate: fim, creditos: [], reservados: [] };
    return this._mutar((st) => {
      const a = st.animes[anime]; const dia = diaLocal(agora, st.config.fuso);
      const contas = {};
      const cat = categoria(a.formato, duracaoPresumida(a.formato, a.duracao));
      const minutos = duracaoPresumida(a.formato, a.duracao);
      // JOJOcoins por episódio (relato de 02/12/2026: marcar One Piece não rendia nada). Cada
      // episódio novo vale o mesmo que registrado um a um; o que passar do teto de hoje espera na
      // reserva e entra nos próximos dias. Um crédito só para o lote (estorno simples na correção).
      const fator = fatorAnimes(this.concluidos(st));
      const porEp = comFator(valorBase(a.formato, a.duracao), fator);
      const creditos = []; const reservados = [];
      const { creditaBonus, pagaEpisodio } = this._pagador(st, { anime, agora, dia, fator, creditos, reservados });
      const vistosAntes = Object.keys(a.prog.vistos).length;
      const chave = `lote:${anime}:${novos[0]}-${novos[novos.length - 1]}`;
      const creditoId = idCredito(st, chave);
      const rotulo = novos.length === 1 ? `Anime: ${a.titulo} ep. ${novos[0]}` : `Anime: ${a.titulo} ep. ${novos[0]} a ${novos[novos.length - 1]}`;
      const moedasBase = pagaEpisodio(creditoId, porEp * novos.length, rotulo);
      const bonus = [];
      if (vistosAntes === 0) { const v = creditaBonus(`anime:primeiro:${anime}`, RECOMPENSA.primeiroEp, `Anime novo: ${a.titulo}`); if (v) bonus.push({ id: 'primeiroEp', valor: v }); }
      for (const e of novos) a.prog.vistos[e] = { em: agora, origem: 'lote', vezes: 1, ultimaRecompensa: agora };
      a.prog.ultimoVistoEm = agora; a.prog.ultimoEp = Math.max(a.prog.ultimoEp || 0, fim);
      if (a.prog.interrompido && a.prog.vistos[a.prog.interrompido.episodio]) a.prog.interrompido = null;
      const n = novos.length;
      st.stats.eps += n; st.stats.epsManual += n; contas.animeEps = st.stats.eps;
      if (cat === 'filme') { st.stats.filmes += 1; contas.animeFilmes = st.stats.filmes; }
      for (const g of a.generos || []) st.stats.generos[g] = (st.stats.generos[g] || 0) + n;
      contas.animeGeneros = Object.keys(st.stats.generos).length;
      st.stats.minutos += Math.round(minutos * n);
      const pa = st.stats.porAnime[anime] ||= { eps: 0, moedas: 0, minutos: 0 };
      pa.eps += n; pa.minutos += Math.round(minutos * n);
      let concluiuTemporada = false; let concluiuSerie = false;
      const total = a.formato === 'MOVIE' ? 1 : a.episodios;
      if (!a.prog.temporadaConcluida && total && (['FINISHED', 'CANCELLED'].includes(a.status) || a.formato === 'MOVIE')) {
        let todos = true; for (let e = 1; e <= total; e++) if (!a.prog.vistos[e]) { todos = false; break; }
        if (todos) {
          a.prog.temporadaConcluida = true;
          if (a.formato !== 'MOVIE') {
            concluiuTemporada = true; st.stats.temporadas += 1; contas.animeTemporadas = st.stats.temporadas;
            { const v = creditaBonus(`anime:temp:${anime}`, RECOMPENSA.temporada, `Temporada concluída: ${a.titulo}`); if (v) bonus.push({ id: 'temporada', valor: v }); }
            const temSequencia = (a.relacoes || []).some((r) => r.tipo === 'SEQUEL' && r.formato !== 'MOVIE');
            if (!temSequencia && a.status === 'FINISHED') {
              concluiuSerie = true; st.stats.series += 1; contas.animeSeries = st.stats.series;
              const v = creditaBonus(`anime:serie:${anime}`, RECOMPENSA.serie, `Anime concluído: ${a.titulo}`); if (v) bonus.push({ id: 'serie', valor: v });
            }
            if ((a.episodios || 0) >= LIMITES_ANIME.obraLongaEps && !a.prog.obraLonga) { a.prog.obraLonga = true; st.stats.longas = contarLongas(st); contas.animeLongas = st.stats.longas; }
          }
        }
      }
      const total$ = creditos.reduce((t, c) => t + c.valor, 0) + reservados.reduce((t, c) => t + c.valor, 0);
      const reservado = reservados.reduce((t, c) => t + c.valor, 0);
      pa.moedas += total$;
      st.stats.porDia[dia] = (st.stats.porDia[dia] || 0) + total$;
      st.seq += 1;
      const reg = { id: `h${st.seq}`, anime, titulo: a.titulo, episodio: novos[novos.length - 1], de: novos[0], quantidade: n, tipo: 'lote', origem: 'manual', verificado: false, categoria: cat, minutos: Math.round(minutos * n), moedasBase, porEpisodio: porEp, bonus, total: total$, reservado, fator: Math.round(fator * 100) / 100, chave, creditoId, em: agora, dia, sessao: null, relogioSuspeito: false, motivoSemMoedas: reservado > 0 ? 'reserva' : null };
      st.historico.push(reg); if (st.historico.length > HIST_MAX) st.historico = st.historico.slice(-HIST_MAX);
      return { ok: true, quantidade: n, novos, registro: reg, contas, concluiuTemporada, concluiuSerie, titulo: a.titulo, ate: fim, creditos, reservados };
    });
  }

  /**
   * Contas das conquistas de anime pelo que já está registrado. Serve para destravar o que
   * devia ter saído e não saiu (ex.: obra longa com continuação, antes de 01/12/2026).
   */
  contasConquistas() {
    const s = this.st.stats;
    return { animeEps: s.eps, animeTemporadas: s.temporadas, animeSeries: s.series, animeLongas: Math.max(s.longas || 0, contarLongas(this.st)), animeFilmes: s.filmes, animeGeneros: Object.keys(s.generos || {}).length, animeRetomadas: s.retomadas };
  }

  /** Crédito extra de uma conquista de anime (uma vez por conquista). */
  creditarConquista(c) {
    const id = `anime:conq:${c.id}`;
    if (this.st.recIds[id]) return 0;
    this._mutar((st) => { st.recIds[id] = this.now(); st.outbox.push({ id, valor: c.moedas, rotulo: `Conquista: ${c.nome}`, anime: null, em: this.now() }); });
    return c.moedas;
  }

  /**
   * Libera a reserva para a fila de créditos, em ordem, só até o que ainda cabe nos tetos de
   * hoje (episódios e bônus). Devolve quanto entrou. Pode partir um item (o resto continua).
   */
  liberarReserva(agora = this.now()) {
    if (!this.st.reserva?.length) return 0;
    const dia = diaLocal(agora, this.st.config.fuso);
    const livreEps = Math.max(0, LIMITES_ANIME.tetoDiaEpisodios - (this.st.stats.moedasDia[dia] || 0));
    const livreBonus = Math.max(0, LIMITES_ANIME.tetoDiaBonus - (this.st.stats.bonusDia?.[dia] || 0));
    if (!livreEps && !livreBonus) return 0;
    return this._mutar((st) => {
      let eps = livreEps, bon = livreBonus, total = 0;
      st.stats.bonusDia ||= {};
      const resto = [];
      for (const c of st.reserva) {
        const livre = c.teto === 'bonus' ? bon : eps;
        const v = Math.min(livre, c.valor);
        if (v <= 0) { resto.push(c); continue; }
        const parte = (c.partes || 0) + 1;
        st.outbox.push({ id: v === c.valor && !c.partes ? c.id : `${c.id}:p${parte}`, valor: v, rotulo: c.rotulo, anime: c.anime, em: agora, daReserva: true });
        if (v < c.valor) resto.push({ ...c, valor: c.valor - v, partes: parte });
        if (c.teto === 'bonus') { bon -= v; st.stats.bonusDia[dia] = (st.stats.bonusDia[dia] || 0) + v; } else { eps -= v; st.stats.moedasDia[dia] = (st.stats.moedasDia[dia] || 0) + v; }
        total += v;
      }
      st.reserva = resto;
      return total;
    });
  }

  /**
   * Envia a fila de créditos para a carteira oficial. `creditar` é `Loja.creditar`
   * (idempotente pelo id). Para no primeiro que falhar; o resto fica para depois.
   */
  drenarCreditos(creditar, { restante = null } = {}) {
    const feitos = [];
    while (this.st.outbox.length) {
      let c = this.st.outbox[0];
      // A carteira tem teto do dia: o que não cabe espera na fila (nunca vira crédito de 0).
      const livre = typeof restante === 'function' ? restante() : Infinity;
      if (livre <= 0) break;
      if (c.valor > livre) {
        const parte = { ...c, id: `${c.id}:c${(c.cortes || 0) + 1}`, valor: livre };
        this._mutar((st) => { st.outbox[0] = { ...st.outbox[0], valor: c.valor - livre, cortes: (c.cortes || 0) + 1 }; st.outbox.unshift(parte); });
        c = parte;
      }
      let r;
      try { r = creditar({ id: c.id, valor: c.valor, origem: 'anime', rotulo: c.rotulo }); } catch { break; }
      if (!r?.ok) break;
      this._mutar((st) => {
        st.outbox = st.outbox.filter((x) => x.id !== c.id);
        st.creditados += r.creditado || 0;
        const h = [...st.historico].reverse().find((x) => x.anime === c.anime && c.anime != null);
        if (h) h.creditado = (h.creditado || 0) + (r.creditado || 0);
      });
      feitos.push({ ...c, creditado: r.duplicado ? 0 : r.creditado, duplicado: !!r.duplicado });
    }
    return feitos;
  }

  /**
   * Corrige o histórico: tira um episódio registrado por engano. Se ele tinha rendido moedas,
   * devolve a lista de estornos a fazer pela carteira (`Loja.estornar`), sem mexer em nada
   * que não foi creditado; o progresso dos outros episódios fica intacto.
   */
  corrigir(regId) {
    const reg = this.st.historico.find((h) => h.id === regId);
    if (!reg || reg.corrigido) return { ok: false, motivo: 'semRegistro' };
    return this._mutar((st) => {
      const h = st.historico.find((x) => x.id === regId); h.corrigido = this.now();
      const a = st.animes[h.anime];
      if (a && h.tipo === 'episodio' && a.prog.vistos[h.episodio]) {
        delete a.prog.vistos[h.episodio];
        if (a.prog.temporadaConcluida) a.prog.temporadaConcluida = false;
        st.stats.eps = Math.max(0, st.stats.eps - 1);
        if (h.origem === 'auto') st.stats.epsAuto = Math.max(0, st.stats.epsAuto - 1); else st.stats.epsManual = Math.max(0, st.stats.epsManual - 1);
        const pa = st.stats.porAnime[h.anime]; if (pa) { pa.eps = Math.max(0, pa.eps - 1); pa.moedas = Math.max(0, pa.moedas - (h.total || 0)); }
      }
      // Lote marcado por engano: desfaz só os episódios que vieram dele.
      if (a && h.tipo === 'lote') {
        let n = 0;
        for (const [ep, v] of Object.entries(a.prog.vistos)) if (v.origem === 'lote' && v.em === h.em && Number(ep) >= (h.de || 1) && Number(ep) <= h.episodio) { delete a.prog.vistos[ep]; n++; }
        if (n && a.prog.temporadaConcluida) a.prog.temporadaConcluida = false;
        st.stats.eps = Math.max(0, st.stats.eps - n); st.stats.epsManual = Math.max(0, st.stats.epsManual - n);
        const pa = st.stats.porAnime[h.anime]; if (pa) { pa.eps = Math.max(0, pa.eps - n); pa.moedas = Math.max(0, pa.moedas - (h.total || 0)); }
        // JOJOcoins do lote (desde 02/12/2026): sai da fila/reserva o que não entrou; o resto é estornado.
        if (!h.creditoId) return { ok: true, estornos: [] };
        const deste = (c) => c.id === h.creditoId || c.id.startsWith(`${h.creditoId}:`);
        const removido = [...st.outbox, ...(st.reserva || [])].filter(deste).reduce((t, c) => t + c.valor, 0);
        st.outbox = st.outbox.filter((c) => !deste(c));
        st.reserva = (st.reserva || []).filter((c) => !deste(c));
        delete st.recIds[h.creditoId]; delete st.recIds[`${h.creditoId}:r`];
        st.correcoes ||= {}; st.correcoes[h.chave] = (st.correcoes[h.chave] || 0) + 1;
        const jaCreditado = Math.max(0, (h.moedasBase || 0) - removido);
        // A carteira aceita até 5.000 por estorno: lote grande sai em partes (ids próprios, idempotentes).
        const estornos = [];
        for (let resto = jaCreditado, i = 0; resto > 0; i++) { const v = Math.min(5000, resto); estornos.push({ id: i ? `${h.creditoId}#${i}` : h.creditoId, valor: v, motivo: `Correção: ${h.titulo} ep. ${h.de || 1} a ${h.episodio}` }); resto -= v; }
        return { ok: true, estornos };
      }
      // O que ainda está na fila ou na reserva sai de lá; só o que já foi creditado vira estorno.
      const chaves = [`ep:${h.anime}:${h.episodio}`, `rev:${h.anime}:${h.episodio}:${h.dia}`];
      const ids = chaves.map((k) => idCredito(st, k));
      const deste = (c) => ids.some((id) => c.id === id || c.id.startsWith(`${id}:`));
      const removido = [...st.outbox, ...(st.reserva || [])].filter(deste).reduce((t, c) => t + c.valor, 0);
      st.outbox = st.outbox.filter((c) => !deste(c));
      st.reserva = (st.reserva || []).filter((c) => !deste(c));
      for (const id of ids) delete st.recIds[id];
      // O próximo registro deste episódio usa um id novo (a carteira lembra o antigo).
      st.correcoes ||= {};
      const ch = chaves[h.tipo === 'revisita' ? 1 : 0];
      st.correcoes[ch] = (st.correcoes[ch] || 0) + 1;
      const jaCreditado = Math.max(0, (h.moedasBase || 0) - removido);
      const estornos = jaCreditado > 0 ? [{ id: ids[h.tipo === 'revisita' ? 1 : 0], valor: jaCreditado, motivo: `Correção: ${h.titulo} ep. ${h.episodio}` }] : [];
      return { ok: true, estornos };
    });
  }

  /** Visual de anime concluído vestido de vez (0.49.0); null tira. */
  fixarVisual(id) {
    return this._mutar((st) => { st.config.visualFixo = id == null ? null : Number(id); return { ok: true, visualFixo: st.config.visualFixo }; });
  }

  /** Resumo do dia já dado (uma vez por dia). */
  marcarResumo(dia) { this._mutar((st) => { st.resumoDia = dia; }); }

  // ---------------------------------------------------------------- consultas

  /** JOJOcoins previstos para o próximo episódio de um anime (valores reais da tabela). */
  previsao(id, ep = null) {
    const a = this.st.animes[id];
    if (!a) return null;
    const agora = this.now();
    const prox = this.proximoParaAssistir(a, agora);
    // Tudo assistido: não há "quanto vale" (nada de mostrar 0 nem a revisita do ep. 1).
    if (ep == null && prox == null && Object.keys(a.prog.vistos).length && (a.prog.temporadaConcluida || ultimoDisponivel(a, agora) <= a.prog.ultimoEp)) {
      return { anime: id, episodio: null, concluido: a.prog.temporadaConcluida, emDia: !a.prog.temporadaConcluida, base: 0, valor: 0, revisita: false, bonus: [], total: 0, fator: this.fator(), adiado: 0, categoria: categoria(a.formato, duracaoPresumida(a.formato, a.duracao)), limiteDiaRestante: null };
    }
    const e = ep ?? prox ?? (a.proximo?.episodio || 1);
    const fator = this.fator();
    const base = comFator(valorBase(a.formato, a.duracao), fator);
    const revisita = !!a.prog.vistos[e];
    const dia = diaLocal(agora, this.fuso);
    const resta = Math.max(0, LIMITES_ANIME.tetoDiaEpisodios - (this.st.stats.moedasDia[dia] || 0));
    // O valor é o do episódio; o que não couber no teto de hoje entra nos próximos dias (reserva).
    const valor = revisita ? valorRevisita(base) : base;
    const bonus = [];
    if (!revisita && !Object.keys(a.prog.vistos).length && !this.st.recIds[`anime:primeiro:${id}`]) bonus.push({ id: 'primeiroEp', valor: comFator(RECOMPENSA.primeiroEp, fator) });
    if (!revisita && a.episodios && ['FINISHED', 'CANCELLED'].includes(a.status) && Object.keys(a.prog.vistos).length === a.episodios - 1 && !a.prog.vistos[e] && !this.st.recIds[`anime:temp:${id}`]) bonus.push({ id: 'temporada', valor: comFator(RECOMPENSA.temporada, fator) });
    return { anime: id, episodio: e, base, valor, revisita, bonus, total: valor + bonus.reduce((t, b) => t + b.valor, 0), fator: Math.round(fator * 100) / 100, adiado: Math.max(0, valor - resta), categoria: categoria(a.formato, duracaoPresumida(a.formato, a.duracao)), limiteDiaRestante: resta };
  }

  /** Episódios disponíveis e ainda não assistidos de cada anime acompanhado. */
  pendentes(agora = this.now()) {
    const out = [];
    for (const a of this.acompanhados()) {
      const ult = ultimoDisponivel(a, agora);
      if (!Number.isFinite(ult) || ult < 1) continue;
      const faltam = [];
      for (let e = Math.max(1, (a.prog.ultimoEp || 0) - 50); e <= ult && faltam.length < 200; e++) if (!a.prog.vistos[e]) faltam.push(e);
      if (Object.keys(a.prog.vistos).length && faltam.length) out.push({ anime: a.id, titulo: a.titulo, episodios: faltam, quantidade: faltam.length });
    }
    return out.sort((x, y) => y.quantidade - x.quantidade);
  }

  /** Estatísticas (todas reais e persistentes). */
  estatisticas(agora = this.now()) {
    const s = this.st.stats;
    const generos = Object.entries(s.generos).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const ate = (dias) => { const lim = diaLocal(agora - dias * D, this.fuso); return Object.entries(s.porDia).filter(([d]) => d > lim).reduce((t, [, v]) => t + v, 0); };
    const porAnime = Object.entries(s.porAnime).map(([id, v]) => ({ id: Number(id), titulo: this.st.animes[id]?.titulo || `#${id}`, ...v })).sort((a, b) => b.moedas - a.moedas).slice(0, 20);
    const lista = this.lista();
    return {
      episodios: s.eps, verificados: s.epsAuto, autodeclarados: s.epsManual, minutos: s.minutos, filmes: s.filmes, temporadas: s.temporadas, series: s.series,
      generos, porAnime, moedasTotal: this.st.creditados, moedasFila: this.st.outbox.reduce((t, c) => t + c.valor, 0), moedasReserva: this.reservado,
      concluidos: this.concluidos(), fator: Math.round(this.fator() * 100) / 100,
      moedas7d: ate(7), moedas30d: ate(30),
      emAndamento: lista.filter((a) => situacao(a, agora) === 'emAndamento' || (Object.keys(a.prog.vistos).length && !a.prog.temporadaConcluida && a.pref.acompanhando)).length,
      interrompidos: lista.filter((a) => a.prog.ultimoVistoEm && agora - a.prog.ultimoVistoEm >= LIMITES_ANIME.retomadaDias * D && !a.prog.temporadaConcluida).length,
    };
  }

  /** Resumo leve para a interface (cópia; nada mutável sai daqui). */
  resumo(agora = this.now()) {
    return {
      config: { ...this.st.config },
      animes: this.lista().map((a) => ({ ...structuredClone(a), situacao: situacao(a, agora), proximoAssistir: this.proximoParaAssistir(a, agora), ultimoDisponivel: Number.isFinite(ultimoDisponivel(a, agora)) ? ultimoDisponivel(a, agora) : null, previsao: this.previsao(a.id) })),
      sessao: this.st.sessao ? { ...this.st.sessao, faltaMs: this.faltaParaConcluir() } : null,
      historico: this.st.historico.slice(-80).reverse(),
      pendentes: this.pendentes(agora),
      estatisticas: this.estatisticas(agora),
      janela: this.st.janela,
      fila: this.st.fila.length,
    };
  }
}
