// Visual e animação de cada anime concluído (0.49.0), instalados no protótipo do Companion
// depois do ecossistema de animes (companion-anime.js). Regras em anime-concluidos.js.
// - `animeConcluidos()`: lista para a aba de desbloqueados (visual + animação de cada um);
// - `animeTocarConcluido(id)`: veste o pacote do anime e toca a comemoração do jeito dele;
// - `animeVestirConcluido(id|null)`: deixa o JoJo com o visual do anime até ela tirar (a visita
//   temática de um aviso continua valendo por cima e devolve o visual depois);
// - ao concluir um anime: carimbo DESBLOQUEADO com a comemoração nova.
// Modo Trabalho, foco e tela cheia: nada toca (as mesmas travas de sempre).
import { desbloqueiosDeAnime, idConcluido, animeDoId, genesDosConcluidos, animesConcluidos } from './anime-concluidos.js';
import { canaisDoPacote, paletaDoPacote, animAnime } from './anime-pacotes.js';

export function instalarAnimeConcluidos(Companion) {
  const P = Companion.prototype;
  const antes = { _visualCanais: P._visualCanais, _animeVestido: P._animeVestido, _animeEstado: P._animeEstado, _espacoVisuais: P._espacoVisuais, _animeRespostaRegistro: P._animeRespostaRegistro };

  P._animePacoteDe = function (animeId) {
    const a = this.animeAcomp?.anime(animeId);
    return a && this.animeRegistro ? this.animeRegistro.doAnime(a) : null;
  };

  /** Visual + animação de cada anime concluído (para a Central). */
  P.animeConcluidos = function () {
    const ac = this.animeAcomp;
    if (!ac) return [];
    return desbloqueiosDeAnime(ac.st.animes, { pacoteDe: (a) => this._animePacoteDe(a.id), vestido: ac.st.config.visualFixo ?? null });
  };

  /** Veste o pacote do anime e toca a comemoração no jeito dele (intensidade, ritmo, arremate). */
  P.animeTocarConcluido = function (id, { source = 'comando' } = {}) {
    const animeId = typeof id === 'number' ? id : animeDoId(id);
    const ac = this.animeAcomp;
    const a = ac?.anime(animeId);
    if (!a?.prog.temporadaConcluida) return { ok: false, motivo: 'naoConcluido' };
    const p = this._animePacoteDe(animeId);
    if (!p) return { ok: false, motivo: 'semPacote' };
    const g = genesDosConcluidos(animesConcluidos(ac.st.animes)).get(animeId);
    const animId = animAnime(p.estilo, g.contexto);
    const item = this.catalogById?.get(animId);
    if (!item) return { ok: false, motivo: 'semAnimacao' };
    const ms = Math.round((item.duracao || 5000) / g.ritmo) + 1500;
    this._animeVisita?.(a, g.contexto, { ms, tocar: false });
    const ok = this.playCatalog(animId, { source, speak: false, intensity: g.intensidade, ritmo: g.ritmo });
    if (ok && this.catalogById.has(g.arremate)) this.ambientQueue.push(g.arremate);
    return { ok: !!ok, motivo: ok ? null : 'agora' };
  };

  /** Fixa (ou tira, com null) o visual de um anime concluído. */
  P.animeVestirConcluido = function (id) {
    const ac = this.animeAcomp;
    if (!ac) return { ok: false, motivo: 'semAnimes' };
    const animeId = id == null ? null : typeof id === 'number' ? id : animeDoId(id);
    if (animeId != null && !ac.anime(animeId)?.prog.temporadaConcluida) return { ok: false, motivo: 'naoConcluido' };
    ac.fixarVisual(animeId);
    this._applyLayout?.(true);
    return { ok: true, vestido: animeId };
  };

  /** Pacote do visual fixo (se ela vestiu um anime concluído). */
  P._animeFixo = function () {
    const ac = this.animeAcomp;
    const id = ac?.st.config.visualFixo;
    if (id == null || !ac.anime(id)?.prog.temporadaConcluida) return null;
    const p = this._animePacoteDe(id);
    if (!p) return null;
    return { p, canais: canaisDoPacote(p, null, { visualCanais: (v) => this._animeCanaisVisual(v) }) };
  };

  const visitaAtiva = (self) => { const v = self.animeVisita; return !!(v?.substitui && self.clock.now() < v.ate); };

  P._visualCanais = function (vestido) {
    if (!visitaAtiva(this)) { const f = this._animeFixo(); if (f) return { ...f.canais }; }
    return antes._visualCanais.call(this, vestido);
  };
  P._animeVestido = function () { return antes._animeVestido.call(this) || !!this._animeFixo(); };
  P._animeEstado = function () {
    const e = antes._animeEstado.call(this);
    if (e) return e;
    const f = this._animeFixo();
    return f ? { paleta: paletaDoPacote(f.p), pacote: f.p.id, contexto: null } : null;
  };
  P._espacoVisuais = function (canais) {
    const base = antes._espacoVisuais.call(this, canais);
    const f = !visitaAtiva(this) && this._animeFixo();
    const tabela = this.room?.visuais;
    if (!f || !tabela) return base;
    const e = tabela[`ak:${f.p.id}`] || tabela['ak:*'];
    if (!e) return base;
    return base ? { l: Math.max(base.l, e.l), t: Math.max(base.t, e.t), r: Math.max(base.r, e.r), b: Math.max(base.b, e.b) } : { ...e };
  };

  // Concluiu agora: o visual e a animação daquele anime entram com o carimbo DESBLOQUEADO.
  P._animeRespostaRegistro = function (r, opts) {
    const txt = antes._animeRespostaRegistro.call(this, r, opts);
    const a = r?.registro && this.animeAcomp?.anime(r.registro.anime);
    if (a?.prog.temporadaConcluida && (r.concluiuTemporada || r.concluiuSerie || a.formato === 'MOVIE') && !this._animeConcluidoAvisado?.has(a.id)) {
      (this._animeConcluidoAvisado ||= new Set()).add(a.id);
      this.celebrarDesbloqueio?.({ nome: `Visual de ${a.titulo}`, fala: `Concluiu ${a.titulo}: o visual e a comemoração desse anime agora são seus. Estão em Desbloqueados.` });
      return `${txt} Desbloqueado: visual e comemoração de ${a.titulo}.`;
    }
    return txt;
  };

  P.idAnimeConcluido = idConcluido;
}
