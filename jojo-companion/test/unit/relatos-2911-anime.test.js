// Relatos de 29/11/2026 (anime): escolha numerada depois do "qual deles?", /anime com frase de
// registro, marcar anime inteiro de uma vez e conquista de obra longa com continuação.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeEnv, chatAdv, loadJSON } from './helpers.js';
import { AnimeCalendario, mediaSegura } from '../../src/core/anime-calendario.js';
import { AcompanhamentoAnime, animesVazio, validarAnimes } from '../../src/core/anime-acompanhamento.js';
import { RECOMPENSA, LIMITES_ANIME, categoria, limiarMs, CONQUISTAS_ANIME } from '../../src/core/anime-recompensas.js';
import { intencaoAnime, acharNaLista, escolherResultado, escolhaDaResposta, nomeParaBusca } from '../../src/core/anime-linguagem.js';
import { itensAnime, CURADOS, CONTEXTOS, ESTILO_IDS, validarPacote, comporPacote, canaisDoPacote, RegistroPacotes, auditarCobertura, animAnime } from '../../src/core/anime-pacotes.js';
import { rigComAnime, pecasAnime, ACESSORIOS, NEUTRO_ANIME, comCanaisAnime } from '../../src/core/anime-arte.js';
import { FALAS_ANIME, totalFalasAnime, falaAnime } from '../../src/core/anime-falas.js';
import { quandoTexto, formatarHora, contagem } from '../../src/core/anime-tempo.js';
import { interpretarMidia, episodioDoTitulo } from '../../src/core/anime-deteccao.js';
import { exportarIcs } from '../../src/core/anime-ics.js';
import { buildAnimation } from '../../src/core/catalog/recipes.js';
import { Loja } from '../../src/core/loja.js';

const MIN = 60e3, H = 3600e3, D = 86400e3;
const T0 = Date.UTC(2026, 10, 25, 12, 0); // 25/11/2026 09h00 em Brasília

function midia(id, titulo, extra = {}) {
  return { id, title: { romaji: titulo, english: titulo }, format: 'TV', status: 'RELEASING', episodes: 12, duration: 24, genres: ['Action', 'Fantasy'], coverImage: { color: '#b71c1c', large: 'https://s4.anilist.co/file/x.jpg' }, externalLinks: [{ site: 'Crunchyroll', url: 'https://www.crunchyroll.com/series/x', type: 'STREAMING' }, { site: 'Malware', url: 'https://evil.example/x', type: 'STREAMING' }], tags: [{ name: 'Magic', rank: 90, isMediaSpoiler: false }], ...extra };
}

function aniList(base, agora) {
  const banco = {
    97940: midia(97940, 'Black Clover', { status: 'FINISHED', episodes: 3, nextAiringEpisode: null }),
    21: midia(21, 'ONE PIECE', { episodes: null, nextAiringEpisode: { episode: 1181, airingAt: Math.floor((agora() + 3 * H) / 1000) } }),
    500: midia(500, 'Anime Ninja Novo', { tags: [{ name: 'Ninja', rank: 85, isMediaSpoiler: false }], nextAiringEpisode: { episode: 4, airingAt: Math.floor((agora() + 26 * H) / 1000) } }),
    ...base,
  };
  const chamadas = [];
  const fetch = async (url, opts) => {
    const body = JSON.parse(opts.body);
    chamadas.push(body);
    let data;
    if (/search:\$s/.test(body.query)) {
      const s = body.variables.s.toLowerCase().replace(/\s+/g, '');
      data = { Page: { media: Object.values(banco).filter((m) => `${m.title.romaji}${m.title.english}`.toLowerCase().replace(/\s+/g, '').includes(s)) } };
    } else if (/id_in/.test(body.query)) data = { Page: { media: body.variables.ids.map((i) => banco[i]).filter(Boolean) } };
    else data = { Page: { pageInfo: { hasNextPage: false }, airingSchedules: [] } };
    return { ok: true, status: 200, json: async () => ({ data }) };
  };
  return { fetch, chamadas, banco };
}

function conectado({ agoraBase = T0 } = {}) {
  const e = makeEnv({ settings: { speechFrequency: 'off' }, profile: { lembreteComida: { ativo: false }, lembreteTreino: { ativo: false } } });
  e.companion.start();
  e.clock.advance(3000);
  const agora = () => agoraBase + e.clock.now();
  const salvos = [];
  const acomp = new AcompanhamentoAnime({ save: (st) => salvos.push(st), now: agora, mono: () => e.clock.now() });
  const pacotes = {};
  const registro = new RegistroPacotes({ visuais: () => [], catalogo: pacotes, salvar: () => {} });
  e.companion.loja = new Loja({ now: agora });
  const api = aniList({}, agora);
  e.companion.animeApi = new AnimeCalendario({ fetch: api.fetch, now: agora });
  e.companion.animeConectar({ acomp, registro });
  const falas = [];
  const say = e.companion.say.bind(e.companion);
  e.companion.say = (t, ...r) => { const ok = say(t, ...r); if (ok) falas.push(t); return ok; };
  return { ...e, acomp, registro, api, agora, falas, salvos };
}

const BC = () => mediaSegura(midia(97940, 'Black Clover', { status: 'FINISHED', episodes: 3, nextAiringEpisode: null }));

function dragonBall(e, extra = {}) {
  ['Z', 'Super', 'GT', 'Daima'].forEach((s, i) => { e.api.banco[900 + i] = midia(900 + i, `Dragon Ball ${s}`, { status: 'FINISHED', nextAiringEpisode: null, episodes: 160, ...extra }); });
}

test('anime: depois do "qual deles?", "4", "quero o 4" e "a quarta" registram a opção 4', async () => {
  for (const resposta of ['4', 'quero o 4', 'a quarta', 'opção 4', '4)']) {
    const e = conectado();
    try {
      dragonBall(e);
      let r = await chatAdv(e, '/anime assisti dragon ball');
      assert.match(r.text, /1\) Dragon Ball Z.*4\) Dragon Ball Daima/);
      e.clock.advance(10 * 60e3); // ela demora escolhendo
      r = await chatAdv(e, resposta);
      assert.equal(r.intent, 'anime', resposta);
      assert.match(r.text, /Dragon Ball Daima/, resposta);
      assert.ok(e.acomp.anime(903)?.prog.vistos[1], `${resposta}: episódio registrado`);
    } finally { e.companion.stop(); }
  }
});

test('anime: número fora da lista pergunta de novo em vez de virar conversa', async () => {
  const e = conectado();
  try {
    dragonBall(e);
    await chatAdv(e, 'me avisa quando sair dragon ball');
    const r = await chatAdv(e, '9');
    assert.equal(r.intent, 'anime');
    assert.match(r.text, /Escolhe de 1 a 4/);
  } finally { e.companion.stop(); }
});

test('anime: /anime entende frase de registro e "quando sai" escolhido não busca de novo', async () => {
  const e = conectado();
  try {
    e.acomp.seguir(BC());
    let r = await chatAdv(e, '/anime terminei black clover');
    assert.match(r.text, /Black Clover/);
    assert.ok(e.acomp.anime(97940).prog.vistos[1]);
    dragonBall(e);
    e.companion._animeCtx = null;
    r = await chatAdv(e, 'quando sai dragon ball?');
    assert.match(r.text, /Qual deles/);
    r = await chatAdv(e, '2');
    assert.match(r.text, /Dragon Ball Super/);
    assert.doesNotMatch(r.text, /Qual deles/);
  } finally { e.companion.stop(); }
});

test('anime: "já assisti X todo" marca tudo de uma vez e destrava 100 episódios e obra longa (mesmo com continuação)', async () => {
  const e = conectado();
  try {
    e.api.banco[20] = midia(20, 'Naruto', { status: 'FINISHED', nextAiringEpisode: null, episodes: 220, relations: { edges: [{ relationType: 'SEQUEL', node: { id: 1735, type: 'ANIME', format: 'TV', status: 'FINISHED', title: { romaji: 'Naruto: Shippuuden' } } }] } });
    const r = await chatAdv(e, 'já assisti naruto todo');
    assert.equal(r.intent, 'anime');
    assert.match(r.text, /220/);
    const a = e.acomp.anime(20);
    assert.ok(a.relacoes.some((x) => x.tipo === 'SEQUEL'), 'tem continuação');
    assert.equal(Object.keys(a.prog.vistos).length, 220);
    assert.equal(a.prog.temporadaConcluida, true);
    const conq = Object.keys(e.companion.progress.st.conquistas);
    for (const id of ['animeEp100', 'animeLonga', 'animeTemp1']) assert.ok(conq.includes(id), `${id}: ${conq.join(',')}`);
    assert.equal(e.acomp.st.historico.filter((h) => h.tipo === 'lote').length, 1, 'um registro só no histórico');
    // Marcar de novo não duplica.
    const r2 = await chatAdv(e, 'marca naruto como assistido');
    assert.match(r2.text, /já estava/);
    assert.equal(e.acomp.st.stats.eps, 220);
    // "Registrei por engano" desfaz o lote.
    const c = e.acomp.corrigir(e.acomp.st.historico.find((h) => h.tipo === 'lote').id);
    assert.equal(c.ok, true);
    assert.equal(Object.keys(e.acomp.anime(20).prog.vistos).length, 0);
    assert.equal(e.acomp.st.stats.eps, 0);
  } finally { e.companion.stop(); }
});

test('anime: "vi até o episódio 50 de X" marca só até o 50; conquista que devia ter saído destrava ao conectar', async () => {
  const e = conectado();
  try {
    e.acomp.seguir(mediaSegura(midia(21, 'ONE PIECE', { episodes: null, nextAiringEpisode: { episode: 1181, airingAt: Math.floor((e.agora() + 3 * H) / 1000) } })));
    const r = await chatAdv(e, 'vi até o episódio 50 de one piece');
    assert.match(r.text, /1 a 50/);
    assert.equal(Object.keys(e.acomp.anime(21).prog.vistos).length, 50);
    // Estado antigo: obra longa concluída mas sem a conquista (contava só sem continuação).
    e.acomp.st.animes[21].prog.temporadaConcluida = true;
    e.acomp.st.animes[21].episodios = 1180;
    delete e.companion.progress.st.conquistas.animeLonga;
    const novas = e.companion._animeReconciliarConquistas();
    assert.ok(novas.some((c) => c.id === 'animeLonga'));
    assert.equal(e.companion._animeReconciliarConquistas().length, 0, 'idempotente');
  } finally { e.companion.stop(); }
});

test('anime: "já vi tudo" sem anime no assunto não sequestra a conversa', async () => {
  const e = conectado();
  try {
    e.companion._animeCtx = null;
    const r = await chatAdv(e, 'já vi tudo');
    assert.notEqual(r?.intent, 'anime');
  } finally { e.companion.stop(); }
});

test('tarefa concluída não vira anime em lote ("marca academia como concluído")', () => {
  assert.notEqual(intencaoAnime('Marca academia como concluído.')?.tipo, 'lote');
  assert.notEqual(intencaoAnime('marca estudar como completo')?.tipo, 'lote');
  assert.equal(intencaoAnime('marca bleach como assistido')?.tipo, 'lote');
  assert.equal(intencaoAnime('marca o anime bleach como concluído')?.tipo, 'lote');
});
