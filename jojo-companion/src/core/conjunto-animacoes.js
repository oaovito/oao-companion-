// Monta o conjunto final de animações, igual em todo lugar (app, scripts, testes e ferramenta de GIF):
// feitas à mão + catálogo (3 intensidades) + memes/shows/jogos + canais de anime + originalidade
// (coreografia e palavras na tela das que se repetiam, lista em assets/catalog/originalidade.json).
import { expandCatalog } from './catalog/recipes.js';
import { fullCatalog } from './catalog/load.js';
import { comAnimacoesMemes } from './memes-br.js';
import { visuaisComAnimacao } from './visual-nivel.js';
import { comCanaisAnime } from './anime-arte.js';
import { comOriginalidade, PERNA_MAX } from './originalidade.js';
import { comPadraoAreia } from './padrao-areia.js';

/**
 * @param read (rel) => JSON de um arquivo do app
 * @param o.padrao false = sem o polimento do padrão Areia (só para comparar antes/depois)
 * @param o.originalidade lista no formato de assets/catalog/originalidade.json (padrão: o arquivo); false = sem ela
 */
export function montarAnimacoes(read, { originalidade = null, catalogo = null, memes = null, padrao = true } = {}) {
  const cat = catalogo || fullCatalog(read);
  const orig = originalidade === false ? { repetidas: [], sal: {} } : originalidade || lerOriginalidade(read);
  const vis = memes || visuaisComAnimacao(read('assets/catalog/progressao.json'));
  const mao = read('assets/animations/jojo.animations.json');
  const base = comCanaisAnime(comAnimacoesMemes(expandCatalog(mao, cat), vis, { sal: orig.sal || {} }));
  const pronto = limitarPernas(comOriginalidade(base, { repetidas: orig.repetidas || [], sal: orig.sal || {}, itens: cat.itens }), new Set(Object.keys(mao.animations || {})));
  // Padrão Areia (01/12/2026): tudo a 30 qps, sem saltos secos, com antecipação, assentamento,
  // olhos guiando a ação e movimento secundário (src/core/padrao-areia.js).
  return padrao ? comPadraoAreia(pronto) : pronto;
}

/**
 * Perna nunca gira além de PERNA_MAX nas animações geradas (catálogo, shows, memes, jogos, virais…).
 * Pedido do João (28/11/2026: "a perna continua bugada"): com 45–80° a perna curta do rig deitava o pé
 * de lado embaixo da roupa. As feitas à mão (quedas, deitado) ficam como estão.
 */
export function limitarPernas(anims, feitasAMao = new Set()) {
  const out = {};
  for (const [nome, a] of Object.entries(anims.animations)) {
    const base = nome.split('~')[0];
    if (feitasAMao.has(base) || !a?.tracks || !['legBL', 'legBR'].some((ch) => a.tracks[ch]?.some((k) => Math.abs(k[1]) > PERNA_MAX))) { out[nome] = a; continue; }
    const tracks = { ...a.tracks };
    for (const ch of ['legBL', 'legBR']) if (tracks[ch]) tracks[ch] = tracks[ch].map(([t, v, ...r]) => [t, Math.max(-PERNA_MAX, Math.min(PERNA_MAX, v)), ...r]);
    out[nome] = { ...a, tracks };
  }
  return { ...anims, animations: out };
}

function lerOriginalidade(read) {
  try { return read('assets/catalog/originalidade.json'); } catch { return { repetidas: [], sal: {} }; }
}
