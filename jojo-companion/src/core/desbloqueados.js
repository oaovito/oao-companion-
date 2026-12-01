// Aba "Desbloqueados" da Central (0.49.0, pedido do João: "implementa uma aba de itens
// desbloqueados também"). Junta num lugar só tudo o que ela já liberou: títulos de nível,
// visuais dos níveis, animações, acessórios, conquistas, itens comprados na loja, títulos da
// Aventura e o visual + a comemoração de cada anime concluído. Nada bloqueado sai daqui
// (mesma regra do guarda-roupa: o que falta aparece só como contagem). Puro e testável.
import { ITENS, CATEGORIAS } from './loja-catalogo.js';

/**
 * @param {object} p
 * @param {number} p.nivel nível atual; @param {string[]} p.niveis títulos de todos os níveis
 * @param {object|null} p.visuais visualSnapshot (só os liberados)
 * @param {object} p.colecao progress.snapshot (conquistas, acessorios) + animacoes liberadas
 * @param {object|null} p.inventario inventário da loja ({id: {qtd, permanente}})
 * @param {string[]} p.titulosRpg títulos da Aventura
 * @param {object[]} p.animes desbloqueios de anime concluído (anime-concluidos.js)
 */
export function montarDesbloqueados({ nivel = 1, niveis = [], visuais = null, colecao = {}, inventario = null, titulosRpg = [], animes = [] } = {}) {
  const titulos = niveis.slice(0, Math.max(1, Math.min(nivel, niveis.length))).map((t, i) => ({ nivel: i + 1, titulo: t })).reverse();
  const visuaisLista = (visuais?.partes || []).flatMap((pt) => pt.itens.map((v) => ({ id: v.id, nome: v.nome, parte: pt.nome || pt.id, nivel: v.nivel, origem: v.origem || null, vestido: visuais.vestido?.[pt.id] === v.id })))
    .sort((a, b) => b.nivel - a.nivel);
  const loja = [];
  for (const [id, e] of Object.entries(inventario || {})) {
    const it = ITENS.find((x) => x.id === id);
    if (!it || !(e?.permanente || (e?.qtd || 0) > 0 || (e?.usados || 0) > 0)) continue;
    loja.push({ id, nome: it.nome, categoria: it.tipo, raridade: it.raridade, qtd: e.permanente ? null : e.qtd || 0 });
  }
  const ordemCat = new Map(CATEGORIAS.map((c, i) => [c.id, i]));
  loja.sort((a, b) => (ordemCat.get(a.categoria) ?? 99) - (ordemCat.get(b.categoria) ?? 99) || a.nome.localeCompare(b.nome, 'pt-BR'));
  const conquistas = (colecao.conquistas || []).filter((q) => q.ok).map((q) => ({ id: q.id, nome: q.nome, desc: q.desc }));
  const secoes = [
    { id: 'titulos', nome: 'Títulos de nível', itens: titulos, faltam: Math.max(0, niveis.length - titulos.length) },
    { id: 'visuais', nome: 'Visuais dos níveis', itens: visuaisLista, faltam: visuais?.bloqueados?.length || 0 },
    { id: 'animes', nome: 'Animes concluídos', itens: animes.map((a) => ({ id: a.id, nome: a.titulo, visual: a.visual, animacao: a.animacao })), faltam: null },
    { id: 'animacoes', nome: 'Animações', itens: (colecao.animacoes || []).map((a) => ({ id: a.id, nome: a.nome, origem: a.origem || null })), faltam: null },
    { id: 'loja', nome: 'Itens da loja', itens: loja, faltam: Math.max(0, ITENS.length - loja.length) },
    { id: 'acessorios', nome: 'Acessórios', itens: (colecao.acessorios || []).map((a) => ({ id: a.id, nome: a.nome, nivel: a.nivel })), faltam: null },
    { id: 'conquistas', nome: 'Conquistas', itens: conquistas, faltam: Math.max(0, (colecao.conquistas || []).length - conquistas.length) },
    { id: 'aventura', nome: 'Títulos da Aventura', itens: titulosRpg.map((t) => ({ id: t, nome: t })), faltam: null },
  ];
  return { total: secoes.reduce((s, x) => s + x.itens.length, 0), secoes };
}
