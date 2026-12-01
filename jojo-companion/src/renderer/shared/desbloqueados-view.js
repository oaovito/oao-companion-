// Aba Desbloqueados da Central (0.49.0): tudo o que ela já liberou, por seção. Animes
// concluídos têm o visual (vestir/tirar) e a comemoração própria (tocar) direto daqui.
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export class DesbloqueadosView {
  constructor(root, api) { this.root = root; this.api = api; this.dados = null; this.aviso = ''; }

  async abrir() { await this._pedir({ action: 'lista' }); }

  async _pedir(req) {
    try {
      const r = await this.api.desbloqueados(req);
      if (r?.lista) this.dados = r.lista;
      if (r?.r) this.aviso = r.r.ok ? '' : r.r.motivo === 'agora' ? 'Agora não dá: ele está quieto (Modo Trabalho, foco ou tela cheia).' : 'Não deu desta vez.';
    } catch { this.aviso = 'Não consegui carregar os desbloqueados.'; }
    this.render();
  }

  render() {
    const d = this.dados;
    this.root.replaceChildren();
    if (!d) { this.root.append(el('p', 'muted', 'Carregando…')); return; }
    const topo = el('div', 'card');
    topo.append(el('h2', null, `Desbloqueados (${d.total})`), el('p', 'muted', 'Tudo o que você já liberou. O que ainda falta aparece só como número.'));
    if (this.aviso) topo.append(el('p', 'aviso-novo', this.aviso));
    this.root.append(topo);
    for (const s of d.secoes) {
      const card = el('details', 'card desb-secao');
      card.dataset.secao = s.id;
      if (s.id === 'animes' || s.id === 'titulos') card.open = true;
      card.append(el('summary', null, `${s.nome} (${s.itens.length}${s.faltam ? ` · faltam ${s.faltam}` : ''})`));
      if (!s.itens.length) card.append(el('p', 'muted', s.id === 'animes' ? 'Conclua um anime na aba Animes para liberar o visual e a comemoração dele.' : 'Nada por aqui ainda.'));
      const lista = el('div', s.id === 'animes' ? 'desb-animes' : 'desb-lista');
      for (const it of s.itens) lista.append(this._item(s.id, it));
      card.append(lista);
      this.root.append(card);
    }
  }

  _item(secao, it) {
    if (secao === 'animes') {
      const c = el('div', 'desb-anime');
      c.append(el('b', null, it.nome), el('small', 'muted', `${it.animacao?.estilo ? `Estilo ${it.animacao.estilo} · ` : ''}${it.animacao?.intensidade || ''}${it.animacao?.ritmo ? ` · ritmo ${it.animacao.ritmo}×` : ''}`));
      const row = el('div', 'buttons');
      const tocar = el('button', 'chipbtn', '🎉 Tocar comemoração');
      tocar.addEventListener('click', () => this._pedir({ action: 'tocar', id: it.id }));
      const vestido = !!it.visual?.vestido;
      const vestir = el('button', `chipbtn${vestido ? ' on' : ''}`, vestido ? '✓ Vestido (tirar)' : '👕 Vestir visual');
      vestir.addEventListener('click', () => this._pedir({ action: 'vestir', id: vestido ? null : it.id }));
      if (!it.visual?.pacote) { tocar.disabled = true; vestir.disabled = true; }
      row.append(tocar, vestir);
      c.append(row);
      return c;
    }
    const nome = secao === 'titulos' ? `Nível ${it.nivel}: ${it.titulo}` : secao === 'visuais' ? `${it.nome} (${it.parte}, nível ${it.nivel})` : secao === 'loja' && it.qtd != null ? `${it.nome} ×${it.qtd}` : it.nome;
    const chip = el('span', `desb-chip${it.vestido ? ' on' : ''}`, nome);
    if (it.desc) chip.title = it.desc; else if (it.origem) chip.title = it.origem;
    return chip;
  }
}
