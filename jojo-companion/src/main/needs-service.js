import path from 'node:path';
import { AtomicState } from '../core/atomic-state.js';
import { Needs, emptyNeeds, validateNeeds } from '../core/needs.js';
import { FAVORITO, ANIM_FAVORITO_ID, registrarFavorito } from '../core/monster.js';

const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Apelidos de itens do cardápio que ela usa na conversa (o nome completo sempre vale). */
const APELIDOS = {
  monsterOriginal: ['monster', 'monster verde', 'monster normal', 'monster tradicional'],
  monsterUltra: ['monster branco', 'monster ultra branco', 'monster zero branco'],
  monsterMangoLoco: ['mango loco', 'monster de manga', 'monster azul'],
  monsterPipelinePunch: ['pipeline punch', 'pipeline', 'monster rosa'],
  monsterKhaotic: ['khaotic', 'monster laranja', 'juice khaotic'],
  monsterUltraViolet: ['ultra violet', 'monster roxo', 'monster violeta'],
  agua: ['agua', 'aguinha', 'copo de agua', 'garrafa de agua'],
  shakeWhey: ['whey', 'shake', 'shake de proteina'],
  energetico: ['energetico', 'red bull'],
  refrigerante: ['refri', 'refrigerante', 'coca', 'coca cola', 'guarana'],
  cafe: ['cafe', 'cafezinho', 'expresso'],
};
/**
 * Ela dando comida/bebida do cardápio na conversa: "toma um monster branco", "bebe água",
 * "te trouxe um café", "quer um sushi?". Devolve o item ou null (pergunta sobre ela mesma não conta).
 */
export function comidaDoTexto(texto, foods) {
  const n = semAcento(texto).replace(/[!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  const m = n.match(/^(?:jojo\s+)?(?:toma|tome|bebe|beba|come|coma|engole|pega|aqui|olha|te dei|te dou|vou te dar|trouxe|te trouxe|comprei|quer|bora tomar|toma ai|toma la)\s+(?:ai\s+|la\s+|pra voce\s+|pra vc\s+)?(?:(?:um|uma|o|a|esse|essa|este|esta|mais um|mais uma|seu|sua|teu|tua|1)\s+)?(.+?)\??$/);
  if (!m) return null;
  const resto = ` ${m[1].replace(/\b(pra|para) (voce|vc|ti|tu|o jojo)\b/g, ' ').replace(/\b(gelad[oa]|quentinh[oa]|bem|ai|la|jojo|por favor|de presente)\b/g, ' ').replace(/\s+/g, ' ').trim()} `;
  let melhor = null;
  for (const f of foods || []) {
    const nomes = [semAcento(f.name), semAcento(f.name).replace(/\s*\(.*?\)\s*/g, ' ').trim(), ...(APELIDOS[f.id] || [])];
    const p = /\((.+?)\)/.exec(semAcento(f.name)); if (p) nomes.push(`${semAcento(f.name).split(' ')[0]} ${p[1]}`);
    for (const a of nomes) {
      if (!a || !resto.includes(` ${a} `)) continue;
      // O resto precisa ser praticamente só a comida (no máximo duas palavras a mais).
      const sobra = resto.replace(` ${a} `, ' ').trim().split(' ').filter(Boolean).length;
      if (sobra > 2) continue;
      if (!melhor || a.length > melhor.len) melhor = { id: f.id, len: a.length };
    }
  }
  return melhor ? { id: melhor.id } : null;
}

export function createNeedsService({ userData, companion, store, foods, balance, ipcMain, fromApp, fromOverlay, notify, log }) {
  const disk = new AtomicState(path.join(userData, 'needs.json'), { validate: validateNeeds, defaults: emptyNeeds, log });
  const canExpress = (related = false) => companion._canNag() && !companion.focus && !companion.game && !companion.fullscreenIds?.length && !(companion.bubble && !related) && !companion.chatQueue && !companion.dragging && !['fleeing', 'hidden'].includes(companion.avoid.state);
  const model = new Needs({ state: disk.load(), foods, balance, save: s => disk.write(s), clockHealthy: () => companion.progress.clockHealthy(), sempreCabe: id => id === FAVORITO, award: reward => {
    const result = companion.progress.award(reward);
    if (result.amount && canExpress()) companion.playCatalog(result.levelUp ? 'needsNivel' : 'needsXp', { source: 'evento', speak: false });
    return result;
  } });
  let badges = {};
  const withBadges = snapshot => ({ ...snapshot, objects: snapshot.objects.map(o => ({ ...o, badge: badges[o.egg] || null })) });
  function update() {
    const snapshot = withBadges(model.snapshot());
    // HUD pequeno em cache: nada de clonar catálogo/histórico em cada tick do overlay.
    companion.needs = { hunger: snapshot.hunger, health: snapshot.health, hygiene: snapshot.hygiene, mood: snapshot.mood, ill: snapshot.ill, weak: snapshot.weak, objects: snapshot.objects.map(({ badge, ...object }) => object) };
    const progress = companion.progress.snapshot(new Date());
    companion.progressHud = Object.fromEntries(['xp', 'nivel', 'xpPorNivel', 'percentXP', 'proximo', 'reward', 'quiet'].map(key => [key, progress[key]]));
    companion.progressHud.rewardHistory = progress.rewardHistory.slice(0, 5);
    companion._applyLayout(true); notify();
  }
  const beforeGuard = companion.onConversationGuard;
  companion.onConversationGuard = () => { beforeGuard?.(); update(); };
  model.changed = update;
  companion.progress.onAward = update;
  companion.progress.onXp = update;
  let feedEpoch = 0;
  // JOJOcoins do segredo esperam a carteira (a loja abre depois das necessidades).
  const entregarMoedas = () => { if (companion.loja?.creditar) { try { model.entregarMoedas(x => companion.loja.creditar(x)); } catch { /* tenta de novo no próximo minuto */ } } };
  /** O favorito secreto (Monster branco): animação própria, fala e recompensa; nada na interface entrega. */
  // A animação do favorito nunca se perde (relato de 29/11/2026: ela deu o branco e nada apareceu).
  // Se agora não dá (resposta do chat em andamento, desviando do cursor, outra fala, arrastando),
  // ela fica guardada e toca assim que der, por até 12 h. Trabalho, foco e tela cheia esperam também.
  // Modo silencioso e conversa delicada não seguram a animação (relato de 06/12/2026: com o modo
  // silencioso ligado o Êxtase nunca tocava): ela deu o branco agora, a reação é resposta, não puxa assunto.
  let favoritoPendente = null;
  const ESPERA_FAVORITO_MS = 12 * 3600e3;
  const podeFavorito = () => companion.started && !companion.quitting && !companion.work && !companion.paused && !companion.userHidden && !companion.fullscreenHidden && !companion.suspended && !companion.ghost && !companion.lolHidden && !companion.focus && !companion.game && !companion.fullscreenIds?.length && !companion.dragging && !['fleeing', 'hidden'].includes(companion.avoid.state);
  function tocarFavorito(fala, { falar = true } = {}) {
    if (!podeFavorito() || !companion.playCatalog(ANIM_FAVORITO_ID, { source: 'pedido', speak: false })) return false;
    companion.effect = null;
    if (falar && fala) companion.clock.setTimeout(() => { if (podeFavorito()) companion.say(fala, 'speech'); }, 5600);
    return true;
  }
  function tentarFavoritoPendente() {
    const p = favoritoPendente;
    if (!p) return;
    if (companion.clock.now() > p.ate) { favoritoPendente = null; return; }
    if (tocarFavorito(p.fala, { falar: p.falar })) favoritoPendente = null;
    else companion.clock.setTimeout(tentarFavoritoPendente, 2000);
  }
  function favorito({ viaChat = false } = {}) {
    let r = null;
    try { r = model.segredo('monsterFavorito', registrarFavorito); } catch { log('warn', 'Segredo do favorito não confirmado no disco.'); return null; }
    entregarMoedas();
    // Pelo chat a fala vai na resposta; a animação toca logo depois da resposta sair.
    if (viaChat || !tocarFavorito(r.fala)) {
      const nova = !favoritoPendente;
      favoritoPendente = { fala: r.fala, falar: !viaChat, ate: companion.clock.now() + ESPERA_FAVORITO_MS };
      if (nova) companion.clock.setTimeout(tentarFavoritoPendente, viaChat ? 600 : 2000);
    }
    return r;
  }
  function feed(id, { legacy = false, viaChat = false } = {}) {
    const result = model.feed(id);
    if (result.fed && id === FAVORITO && !legacy) { const r = favorito({ viaChat }); result.segredo = !!r; if (r) result.text = r.fala; update(); return result; }
    if (result.fed && viaChat) {
      // Pelo chat: a resposta é a fala da comida; a animação de comer toca junto.
      companion.effect = { name: 'food', kind: id, until: companion.clock.now() + 3400 };
      companion.playCatalog(result.animation, { source: 'pedido', speak: false });
      companion.progress.count('comidasDiferentes', Object.keys(model.st.foods).length, true);
      update(); return result;
    }
    if (result.fed) {
      const achievements = companion.progress.count('comidasDiferentes', Object.keys(model.st.foods).length, true);
      const epoch = ++feedEpoch; const context = companion.visualContext;
      if (!legacy) {
        if (canExpress(true)) {
          companion.effect = { name: 'food', kind: id, until: companion.clock.now() + 3400 };
          companion.playCatalog(result.animation, { source: 'pedido', speak: false }); companion.say(result.text, 'speech');
        }
        companion.clock.setTimeout(() => { if (epoch === feedEpoch && context === companion.visualContext && canExpress(true)) companion.playCatalog('needsMastigar', { source: 'evento', speak: false }); }, 1200);
        companion.clock.setTimeout(() => { if (epoch === feedEpoch && context === companion.visualContext && canExpress(true)) companion.playCatalog(achievements.length ? 'needsConquista' : 'needsSatisfeito', { source: 'evento', speak: false }); }, 3500);
      }
    }
    update(); return result;
  }
  function clean(id) {
    const result = model.clean(id);
    if (result.cleaned) {
      const achievements = companion.progress.count('limpezas', model.st.cleanCount, true);
      if (canExpress()) { companion.playCatalog(achievements.length ? 'needsConquista' : 'needsLimpo', { source: 'evento', speak: false }); companion.say(result.text, 'speech'); }
    }
    update(); return result;
  }
  companion.onFeed = id => feed(id, { legacy: true });
  companion.careChat = text => {
    const n = String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (/^(?:jojo[, ]+)?(?:como (?:esta|ta|vai) (?:sua|a sua) (?:fome|saude|higiene|humor)|voce (?:ta|esta) com fome|esta com fome)/.test(n)) {
      const s = model.snapshot(); return `${s.hungerState}. Saciedade ${s.hunger}/100, saúde ${s.health}/100, higiene ${s.hygiene}/100. ${s.ill ? 'Preciso de comida e cuidado. É a mecânica do meu aquário, sem plantão médico.' : 'Meus registros, sem inventar drama.'}`;
    }
    if (/^(?:abre|abrir|mostra|mostrar) (?:o |meu |seu )?(?:aquario|cardapio|painel de cuidados)/.test(n)) { companion.openApp('cuidados'); return 'Cuidados e cardápio abertos na Central. Escolha o alimento; eu cuido da avaliação severa.'; }
    // Dar comida ou bebida do cardápio pela conversa ("toma um monster branco", "bebe água").
    const dado = comidaDoTexto(n, foods);
    if (dado) {
      let r; try { r = feed(dado.id, { viaChat: true }); } catch { return 'Não consegui registrar isso no cardápio agora. Tenta pela Central.'; }
      return r.text;
    }
    return null;
  };
  const beforeTick = companion.onRoutineTick; let complaintAt = 0, lastState = model.hungerState(), preDigestion = null;
  companion.onRoutineTick = () => {
    beforeTick?.();
    const hour = new Date().getHours();
    const active = companion.progress.clockHealthy() && !companion.work && !companion.focus && !companion.suspended && !companion.paused && !companion.fullscreenHidden && !companion.fullscreenIds?.length && hour >= 6 && hour < 21;
    try {
      const nextDigestion = model.st.digestion.find(d => d.remaining > 0 && d.remaining <= 120000);
      if (active && nextDigestion && preDigestion !== nextDigestion.id && canExpress()) {
        companion.playCatalog('needsPreCoco', { source: 'evento', speak: false }); preDigestion = nextDigestion.id;
      }
      const result = model.tick({ active }); model.drain(); entregarMoedas(); tentarFavoritoPendente();
      if (result.spawned.length && canExpress()) {
        const type = result.spawned[0].type;
        companion.playCatalog(type === 'legendary' ? 'needsLendario' : ['gold', 'flaming', 'radioactive'].includes(type) ? 'needsRaro' : 'needsCoco', { source: 'evento', speak: false });
      }
      const state = model.hungerState();
      if (active && canExpress() && Date.now() - complaintAt > 30 * 60000) {
        if (model.st.hunger < 30) {
          const id = model.st.hunger < 5 ? 'needsDoente' : model.st.hunger < 10 ? 'needsExtrema' : model.st.hunger < 15 ? 'needsFraco' : lastState !== state ? 'needsFome' : 'needsRonco';
          companion.playCatalog(id, { source: 'evento', speak: false });
          companion.say(model.st.hunger < 15 ? 'Manu, meu estômago já fez a ata da reunião. Está escrito: comida, agora.' : 'Meu estômago está protocolando uma reclamação. O cardápio fica na Central.', 'speech', { spontaneous: true, category: 'necessidades' }); complaintAt = Date.now();
        } else if (model.st.hygiene < 25) {
          companion.playCatalog('needsFedor', { source: 'evento', speak: false }); companion.say('O aquário não é um experimento de resistência ao cheiro. Limpa esses depósitos.', 'speech', { spontaneous: true, category: 'necessidades' }); complaintAt = Date.now();
        }
      }
      lastState = state;
    } catch { log('warn', 'Necessidades não puderam ser confirmadas no disco.'); }
  };
  ipcMain.handle('needs:request', (e, request) => {
    if ((!fromApp(e) && !fromOverlay(e)) || !request || typeof request !== 'object') return { error: 'Solicitação indisponível.' };
    try {
      let result;
      if (request.action === 'feed') result = feed(request.id);
      else if (request.action === 'clean') {
        if (fromOverlay(e) && !companion.interaction) return { error: 'Ative a interação para limpar sem bloquear os cliques do Windows.' };
        result = clean(request.id);
      } else if (request.action === 'care') { result = model.care(); if (result.cared && canExpress()) companion.playCatalog('needsRecuperar', { source: 'evento', speak: false }); }
      else if (request.action !== 'snapshot') return { error: 'Operação desconhecida.' };
      update(); return { result, needs: withBadges(model.snapshot()), foods, types: balance.types, progress: companion.progress.snapshot(new Date()) };
    } catch { return { error: 'Não consegui confirmar o cuidado no disco. Nenhuma recompensa foi confirmada.' }; }
  });
  update();
  return { model, feed, clean, update, setBadges: icons => {
    badges = Object.fromEntries(Object.entries(icons).filter(([id, value]) => ['discord', 'lol'].includes(id) && typeof value === 'string' && /^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(value) && value.length <= 131072));
    model.balance = { ...model.balance, localBadges: Object.keys(badges) }; update();
  }, snapshot: () => ({ ...withBadges(model.snapshot()), foods, types: balance.types }), close: () => ipcMain.removeHandler('needs:request') };
}
