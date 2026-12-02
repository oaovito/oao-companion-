// Relato de 02/12/2026: "quando coloca que assistiu One Piece, não contabiliza os JOJOcoins
// por episódio" (vale para qualquer anime).
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeEnv, chatAdv } from './helpers.js';
import { mediaSegura } from '../../src/core/anime-calendario.js';
import { AcompanhamentoAnime } from '../../src/core/anime-acompanhamento.js';
import { RegistroPacotes } from '../../src/core/anime-pacotes.js';
import { RECOMPENSA, LIMITES_ANIME } from '../../src/core/anime-recompensas.js';
import { intencaoAnime } from '../../src/core/anime-linguagem.js';
import { Loja } from '../../src/core/loja.js';

const T0 = Date.UTC(2026, 11, 2, 15, 0), H = 3600e3, D = 86400e3;
const onePiece = (agora) => mediaSegura({ id: 21, title: { romaji: 'ONE PIECE', english: 'ONE PIECE' }, format: 'TV', status: 'RELEASING', episodes: null, duration: 24, genres: ['Action'], coverImage: {}, externalLinks: [], tags: [], nextAiringEpisode: { episode: 1181, airingAt: Math.floor((agora + 30 * H) / 1000) } });
const curto = () => mediaSegura({ id: 7, title: { romaji: 'Curtinho', english: 'Curtinho' }, format: 'TV', status: 'FINISHED', episodes: 12, duration: 24, genres: ['Comedy'], coverImage: {}, externalLinks: [], tags: [], nextAiringEpisode: null });

function app() {
  const e = makeEnv({ settings: { speechFrequency: 'off', iaAtivo: false, webSearch: false }, profile: { lembreteComida: { ativo: false }, lembreteTreino: { ativo: false } } });
  e.companion.start(); e.clock.advance(3000);
  const agora = () => T0 + e.clock.now();
  const acomp = new AcompanhamentoAnime({ now: agora, mono: () => e.clock.now() });
  e.companion.loja = new Loja({ now: agora });
  e.companion.animeConectar({ acomp, registro: new RegistroPacotes({ visuais: () => [], catalogo: {}, salvar: () => {} }) });
  const op = onePiece(agora());
  acomp.seguir(op);
  e.companion.animeApi = { buscarCompleto: async () => [op], buscar: async () => [op], detalhes: async () => [op], janela: async () => [] };
  return { ...e, acomp, agora };
}

test('linguagem: "vi o episódio N de X", intervalos e quantidade viram registro', () => {
  assert.deepEqual(intencaoAnime('vi o episódio 1150 de one piece'), { tipo: 'terminei', nome: 'one piece', episodio: 1150, fora: false });
  assert.deepEqual(intencaoAnime('assisti os episódios 1161 a 1165 de one piece'), { tipo: 'lote', nome: 'one piece', de: 1161, ate: 1165 });
  assert.deepEqual(intencaoAnime('vi do 10 ao 12 de naruto'), { tipo: 'lote', nome: 'naruto', de: 10, ate: 12 });
  assert.deepEqual(intencaoAnime('assisti 3 episódios de one piece'), { tipo: 'lote', nome: 'one piece', quantidade: 3 });
  assert.deepEqual(intencaoAnime('vi dois episódios de frieren'), { tipo: 'lote', nome: 'frieren', quantidade: 2 });
  assert.equal(intencaoAnime('vi até o episódio 1160 de one piece').tipo, 'lote');
  assert.equal(intencaoAnime('vou assistir 2 episódios de frieren').tipo, 'iniciar');
});

test('marcar vários de uma vez rende por episódio; o que passa do teto espera na reserva', () => {
  let agora = T0;
  const ac = new AcompanhamentoAnime({ now: () => agora, mono: () => 0 });
  const loja = new Loja({ now: () => agora });
  ac.seguir(onePiece(agora));
  const r = ac.registrarLote({ anime: 21, ate: 1150 });
  assert.equal(r.quantidade, 1150);
  assert.equal(r.registro.moedasBase, 1150 * RECOMPENSA.convencional, 'cada episódio vale o mesmo que um a um');
  const hoje = r.creditos.filter((c) => !c.id.startsWith('anime:primeiro')).reduce((t, c) => t + c.valor, 0);
  assert.equal(hoje, LIMITES_ANIME.tetoDiaEpisodios);
  assert.equal(r.registro.reservado, 1150 * RECOMPENSA.convencional - LIMITES_ANIME.tetoDiaEpisodios);
  ac.drenarCreditos((c) => loja.creditar(c));
  const dia1 = loja.st.saldo;
  assert.equal(dia1, LIMITES_ANIME.tetoDiaEpisodios + RECOMPENSA.primeiroEp);
  // Dias seguintes: a reserva entra até acabar.
  for (let d = 0; d < 60 && ac.st.reserva.length; d++) { agora += D; ac.liberarReserva(); ac.drenarCreditos((c) => loja.creditar(c), { restante: () => loja.restanteHoje() }); }
  assert.equal(ac.st.reserva.length, 0);
  assert.equal(loja.st.saldo, 1150 * RECOMPENSA.convencional + RECOMPENSA.primeiroEp, 'nada se perde');
});

test('anime terminado marcado inteiro: episódios + temporada + série, e "registrei por engano" estorna', () => {
  const agora = T0;
  const ac = new AcompanhamentoAnime({ now: () => agora, mono: () => 0 });
  const loja = new Loja({ now: () => agora });
  ac.seguir(curto());
  const r = ac.registrarLote({ anime: 7 });
  assert.ok(r.concluiuSerie);
  assert.deepEqual(r.registro.bonus.map((b) => b.id).sort(), ['primeiroEp', 'serie', 'temporada']);
  ac.drenarCreditos((c) => loja.creditar(c));
  const saldo = loja.st.saldo;
  assert.equal(saldo, 12 * RECOMPENSA.convencional + RECOMPENSA.primeiroEp + RECOMPENSA.temporada + RECOMPENSA.serie);
  const c = ac.corrigir(r.registro.id);
  for (const x of c.estornos) loja.estornar(x);
  assert.equal(loja.st.saldo, saldo - 12 * RECOMPENSA.convencional);
  // Marcado de novo: rende de novo (id de crédito novo).
  const r2 = ac.registrarLote({ anime: 7 });
  assert.equal(r2.creditos[0].id, 'anime:lote:7:1-12:v1');
  ac.drenarCreditos((c2) => loja.creditar(c2));
  assert.equal(loja.st.saldo, saldo);
});

test('conversa: One Piece marcado por frase rende e a resposta diz quanto (sem "já contei esse")', async () => {
  const e = app();
  try {
    let r = await chatAdv(e, 'vi até o episódio 20 de one piece');
    assert.match(r.text, /\+240 JOJOcoins \(12 por episódio\)/);
    r = await chatAdv(e, 'vi o episódio 21 de one piece');
    assert.match(r.text, /\+12 JOJOcoins/);
    assert.doesNotMatch(r.text, /já contei|sem pagar/i);
    r = await chatAdv(e, 'assisti 3 episódios de one piece');
    assert.match(r.text, /episódios 22 a 24\. \+36 JOJOcoins/);
    r = await chatAdv(e, 'assisti os episódios 25 a 26 de one piece');
    assert.match(r.text, /\+24 JOJOcoins/);
    const ganho = e.companion.loja.st.saldo;
    assert.ok(ganho >= 26 * RECOMPENSA.convencional, `saldo ${ganho}`);
  } finally { e.companion.stop(); }
});
