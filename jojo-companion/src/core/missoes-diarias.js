// Missões diárias (0.49.0, pedido do João em 29/11/2026: "implementa um sistema de missões
// diárias"). O sorteio e o progresso ficam na progressão (catalog/antitedio.js → missoes,
// missionEvent), que já existia com 10 missões só de XP. Aqui ficam as regras novas:
// - 32 missões em três dificuldades; todo dia sai uma fácil, uma média e uma difícil;
// - cada missão cumprida rende JOJOcoins pela carteira oficial (Loja.creditar, origem
//   'missao', então o poder "Missões em Dobro" vale), em valor que acompanha a inflação;
// - cumprir as três abre o Baú do Dia (só JOJOcoins);
// - o XP de cada missão é o mesmo de antes (`xp.missao`): o nível não fica mais fácil.
// Eventos reais que cumprem missão: conversa, carinho, foco, timer, água, alongar, mini-jogo,
// estímulo, animação, bíceps, episódio de anime, compra e uso na loja, comida, limpeza,
// cuidado, tarefa concluída, expedição da Aventura e jogo da Steam acompanhado.

export const DIFICULDADES = Object.freeze([
  { id: 'facil', nome: 'Fácil', moedas: 25 },
  { id: 'media', nome: 'Média', moedas: 50 },
  { id: 'dificil', nome: 'Difícil', moedas: 100 },
]);
export const BAU_DO_DIA = 120;
const BASE = Object.fromEntries(DIFICULDADES.map((d) => [d.id, d.moedas]));

/** JOJOcoins de uma missão com o índice de preços de agora (sem o Missões em Dobro, que a carteira aplica). */
export function moedasMissao(m, indice = 1) {
  const base = BASE[m?.dificuldade] ?? BASE.facil;
  return Math.round(base * Math.max(1, Number(indice) || 1));
}
export const moedasBau = (indice = 1) => Math.round(BAU_DO_DIA * Math.max(1, Number(indice) || 1));

/**
 * Recompensa confirmada da progressão → eventos de missão. `missao` e `bonus` nunca viram
 * evento (uma missão não cumpre outra). Devolve a lista de eventos (pode ser vazia).
 */
export function eventosDaRecompensa(ev) {
  if (!ev || ev.duplicate || !ev.amount) return [];
  const a = ev.atividade;
  if (ev.source === 'todo') return ['tarefa'];
  if (ev.source === 'darkest' || ev.source === 'steam') return ['jogoSteam'];
  if (ev.source === 'feeding') return ['comida'];
  if (ev.source === 'cleanup') return ['limpeza'];
  if (ev.source === 'care') return ['cuidado'];
  if (ev.source === 'rpg' && a === 'expedicao') return ['expedicao'];
  return [];
}

/** Ids de crédito na carteira (idempotentes por dia e missão). */
export const idCreditoMissao = (dia, m) => `missao:${dia}:${m.id}`;
export const idCreditoBau = (dia) => `missao:${dia}:bau`;
