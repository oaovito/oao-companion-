// Economia da 0.49.0 (pedido do João em 29/11/2026): inflação que acompanha o saldo, anime
// rendendo menos conforme ela conclui animes, nenhum episódio novo valendo 0 e a reserva que
// guarda o que passou do teto do dia, sem nunca passar do teto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Loja, LOJA_LIMITES, INFLACAO, alvoInflacao, precoInflacionado } from '../../src/core/loja.js';
import { ITENS } from '../../src/core/loja-catalogo.js';
import { AcompanhamentoAnime } from '../../src/core/anime-acompanhamento.js';
import { mediaSegura } from '../../src/core/anime-calendario.js';
import { RECOMPENSA, LIMITES_ANIME, fatorAnimes, comFator, DECRESCIMO } from '../../src/core/anime-recompensas.js';

const D = 86400e3;
const T0 = Date.UTC(2026, 11, 1, 12, 0);

function midia(id, titulo, extra = {}) {
  return mediaSegura({ id, title: { romaji: titulo, english: titulo }, format: 'TV', status: 'FINISHED', episodes: 12, duration: 24, genres: ['Action'], coverImage: { color: '#b71c1c' }, tags: [], ...extra });
}

test('inflação: o índice acompanha o saldo, sobe na hora, desce devagar e nunca passa do teto', () => {
  assert.equal(alvoInflacao(0), 1);
  assert.equal(alvoInflacao(INFLACAO.ref), 1);
  assert.equal(alvoInflacao(INFLACAO.ref * 4), 2);
  assert.equal(alvoInflacao(1e12), INFLACAO.max);
  let agora = T0;
  const loja = new Loja({ now: () => agora });
  loja.st.saldo = INFLACAO.ref * 4;
  assert.equal(loja.indice(), 2);
  const it = ITENS.find((x) => x.id === 'lv01');
  assert.equal(loja.preco('lv01'), precoInflacionado(it.preco, 2));
  // Comprar grava o índice de antes da compra: gastar tudo não deixa o resto barato na hora.
  const r = loja.comprar({ txId: 't1', id: 'lv01', nivel: 99 });
  assert.equal(r.ok, true);
  assert.equal(r.custo, precoInflacionado(it.preco, 2));
  assert.equal(loja.indice(), 2, 'no mesmo dia o índice não cai');
  loja.st.saldo = 0; // gastou tudo: o índice guardado só cai devagar
  assert.equal(loja.indice(), 2);
  agora += D;
  assert.ok(Math.abs(loja.indice() - 2 * (1 - INFLACAO.quedaDia)) < 0.01, 'cai no máximo 5% por dia');
  agora += 60 * D;
  assert.ok(loja.indice() >= 1 && loja.indice() < 1.2);
});

test('inflação: estado antigo sem índice migra para 1 e o resumo traz os preços de agora', () => {
  const antigo = new Loja().st; delete antigo.inflacao;
  const loja = new Loja({ state: antigo });
  assert.equal(loja.st.inflacao.indice, 1);
  const r = loja.resumo();
  assert.equal(r.inflacao, 1);
  assert.equal(r.precos.lv01, ITENS.find((x) => x.id === 'lv01').preco);
});

test('anime: rendimento decrescente com os animes concluídos, nunca abaixo do piso nem de 1', () => {
  assert.equal(fatorAnimes(0), 1);
  assert.equal(fatorAnimes(DECRESCIMO.meia), 0.5);
  assert.equal(fatorAnimes(1000), DECRESCIMO.piso);
  assert.equal(comFator(4, 0.01), 1, 'episódio nunca vale 0');
  assert.equal(comFator(0, 1), 0);
  let agora = T0;
  const ac = new AcompanhamentoAnime({ now: () => agora, mono: () => 0 });
  const valores = [];
  for (let i = 1; i <= 12; i++) {
    ac.seguir(midia(1000 + i, `Anime ${i}`, { episodes: 2 }));
    const r = ac.registrarManual({ anime: 1000 + i, episodio: 1 });
    valores.push(r.registro.moedasBase);
    ac.registrarManual({ anime: 1000 + i, episodio: 2 });
    agora += D; // um por dia: nada de teto no meio
  }
  assert.equal(valores[0], RECOMPENSA.convencional);
  for (let i = 1; i < valores.length; i++) assert.ok(valores[i] <= valores[i - 1], `não sobe: ${valores}`);
  assert.ok(valores.at(-1) < valores[0], 'rende menos depois de vários concluídos');
  assert.equal(ac.concluidos(), 12);
});

test('anime: além do teto do dia o valor vai para a reserva e entra depois, sem passar do teto', () => {
  let agora = T0;
  const ac = new AcompanhamentoAnime({ now: () => agora, mono: () => 0 });
  ac.seguir(midia(7, 'Longo', { episodes: 200, status: 'FINISHED' }));
  for (let ep = 1; ep <= 40; ep++) {
    const r = ac.registrarManual({ anime: 7, episodio: ep });
    assert.ok(r.registro.moedasBase > 0, `ep ${ep} vale mais que 0`);
    agora += 25 * 60e3;
  }
  const loja = new Loja({ now: () => agora });
  ac.drenarCreditos((c) => loja.creditar(c), { restante: () => loja.restanteHoje() });
  const hoje = loja.st.saldo;
  assert.ok(hoje <= LIMITES_ANIME.tetoDiaEpisodios + LIMITES_ANIME.tetoDiaBonus, `hoje ${hoje}`);
  const guardado = ac.reservado;
  assert.ok(guardado > 0);
  // Dia seguinte: a reserva entra até o teto dos episódios, nada além.
  agora += D;
  const liberado = ac.liberarReserva();
  assert.ok(liberado > 0 && liberado <= LIMITES_ANIME.tetoDiaEpisodios + LIMITES_ANIME.tetoDiaBonus);
  ac.drenarCreditos((c) => loja.creditar(c), { restante: () => loja.restanteHoje() });
  assert.equal(loja.st.saldo, hoje + liberado);
  assert.equal(ac.reservado, guardado - liberado);
  // Repetir no mesmo dia não libera mais nada.
  assert.equal(ac.liberarReserva(), 0);
});

test('anime: a fila espera o teto da carteira em vez de virar crédito de 0', () => {
  const agora = T0;
  const ac = new AcompanhamentoAnime({ now: () => agora, mono: () => 0 });
  ac.seguir(midia(9, 'Curto', { episodes: 3 }));
  ac.registrarManual({ anime: 9, episodio: 1 });
  const loja = new Loja({ now: () => agora });
  loja.st.dia = { dia: new Date(agora).toISOString().slice(0, 10), ganho: LOJA_LIMITES.tetoDia - 5 };
  const feitos = ac.drenarCreditos((c) => loja.creditar(c), { restante: () => loja.restanteHoje() });
  assert.ok(feitos.every((f) => f.creditado > 0), 'nenhum crédito de 0');
  assert.ok(ac.st.outbox.length >= 1, 'o resto espera na fila');
});

test('anime concluído: a previsão diz "concluído" em vez de valer 0', () => {
  const agora = T0;
  const ac = new AcompanhamentoAnime({ now: () => agora, mono: () => 0 });
  ac.seguir(midia(11, 'Fechado', { episodes: 2 }));
  ac.registrarManual({ anime: 11, episodio: 1 });
  ac.registrarManual({ anime: 11, episodio: 2 });
  const p = ac.previsao(11);
  assert.equal(p.concluido, true);
});
