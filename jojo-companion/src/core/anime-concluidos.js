// Visual e animação de cada anime concluído (0.49.0, pedido do João em 29/11/2026: "animes
// registrados pela usuária devem ser considerados e deve ser feito ao menos uma animação e
// visual pra cada um dos concluídos").
//
// Todo anime que ela concluiu (temporada inteira registrada, filme assistido, marcado em lote
// ou um a um, inclusive os que já estavam concluídos antes desta versão) libera:
// - o VISUAL do anime: o pacote temático dele (curado, o visual do jogo daquela obra ou o
//   composto pelas características públicas e pela cor da capa) vestido de vez, à escolha
//   dela, pelo guarda-roupa de desbloqueados. Sem anatomia nova: é o mesmo kit do pacote;
// - a ANIMAÇÃO do anime: a comemoração do estilo do pacote tocada do jeito daquele anime
//   (intensidade, ritmo e gesto de arremate próprios, sem repetir a combinação de outro
//   anime concluído), com o JoJo vestido do pacote.
// Puro e testável; quem toca e veste é companion-anime-concluidos.js.

export const PREFIXO_ID = 'ac';
const INTENSIDADES = ['suave', 'normal', 'exagerado'];
const RITMOS = [0.8, 0.88, 0.95, 1, 1.06, 1.14, 1.25];
const ARREMATES = ['piscadinha', 'brilharDentes', 'flexionarBiceps', 'sobrancelha', 'sorrisoCanto', 'assentir', 'ombrosDeboche', 'beijoBiceps', 'revirarOlhos', 'linguaVitoria'];
// Contexto do pacote que vira a animação do anime: a comemoração do estilo, em ordem de preferência.
export const CONTEXTOS_ANIM = Object.freeze(['conquista', 'encerramento', 'moedas']);

const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** Id do desbloqueio de um anime concluído (estável pelo id da AniList). */
export const idConcluido = (animeId) => `${PREFIXO_ID}${animeId}`;
export const animeDoId = (id) => (typeof id === 'string' && id.startsWith(PREFIXO_ID) ? Number(id.slice(PREFIXO_ID.length)) || null : null);

/** Animes concluídos da lista dela, do mais antigo para o mais novo. */
export function animesConcluidos(animes) {
  return Object.values(animes || {}).filter((a) => a?.prog?.temporadaConcluida)
    .map((a) => ({ id: a.id, titulo: a.titulo, formato: a.formato, generos: a.generos || [], cor: a.cor || null, em: Math.max(0, ...Object.values(a.prog.vistos || {}).map((v) => v?.em || 0)) }))
    .sort((x, y) => x.em - y.em || x.id - y.id);
}

/**
 * Jeito único de cada anime tocar a comemoração: intensidade × ritmo × arremate (210
 * combinações). Determinístico pelo id; colisão entre concluídos anda para a próxima livre,
 * na ordem em que foram concluídos (o primeiro fica com a sua).
 */
export function genesDosConcluidos(lista) {
  const total = INTENSIDADES.length * RITMOS.length * ARREMATES.length;
  const usados = new Set();
  const out = new Map();
  for (const a of lista) {
    let n = hash(`anime:${a.id}`) % total;
    let voltas = 0;
    while (usados.has(n) && voltas++ < total) n = (n + 37) % total;
    usados.add(n);
    const i = n % INTENSIDADES.length; const r = Math.floor(n / INTENSIDADES.length) % RITMOS.length; const g = Math.floor(n / (INTENSIDADES.length * RITMOS.length)) % ARREMATES.length;
    out.set(a.id, { intensidade: INTENSIDADES[i], ritmo: RITMOS[r], arremate: ARREMATES[g], contexto: CONTEXTOS_ANIM[hash(`ctx:${a.id}`) % CONTEXTOS_ANIM.length] });
  }
  return out;
}

/** Lista para a tela (sem estado mutável): visual + animação de cada concluído. */
export function desbloqueiosDeAnime(animes, { pacoteDe = () => null, vestido = null } = {}) {
  const lista = animesConcluidos(animes);
  const genes = genesDosConcluidos(lista);
  return lista.map((a) => {
    const p = pacoteDe(a) || null;
    const g = genes.get(a.id);
    return {
      id: idConcluido(a.id), anime: a.id, titulo: a.titulo,
      visual: { nome: `Visual de ${a.titulo}`, pacote: p?.id || null, estilo: p?.estilo || null, origem: p?.origem || null, vestido: vestido === a.id },
      animacao: { nome: `Comemoração de ${a.titulo}`, estilo: p?.estilo || null, ...g },
      em: a.em,
    };
  });
}
