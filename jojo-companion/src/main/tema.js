// Tema das janelas (0.49.0, pedido do João: "implementa um modo escuro e deixa como padrão").
// Escuro é o padrão; claro fica nas Configurações. O processo principal injeta
// src/renderer/shared/tema-escuro.css (gerado por scripts/tema-escuro.mjs a partir das folhas
// claras) em toda janela comum; o overlay do JoJo é transparente e não muda (nem o fundo nativo).
export const FUNDO = Object.freeze({ escuro: '#151b23', claro: '#f4f7fb' });

export function criarTema({ getTema, css, nativeTheme = null }) {
  const janelas = new Set();
  const chave = new WeakMap();
  const tema = () => (getTema() === 'claro' ? 'claro' : 'escuro');
  const ehOverlay = (wc) => /\/overlay\//.test(String(wc.getURL?.() || ''));
  // 0.49.1: janela transparente (o JoJo) nunca recebe fundo. O evento 'browser-window-created'
  // chega DENTRO do construtor, antes da URL carregar e antes de overlay-window.js marcar
  // `__jojoTransparente`; pintar ali deixava um retângulo escuro atrás do JoJo no Windows.
  const ehTransparente = (win) => win.__jojoTransparente === true || ehOverlay(win.webContents || {});
  const pintarFundo = (win) => {
    if (!win || win.isDestroyed?.() || ehTransparente(win)) return;
    try { win.setBackgroundColor?.(FUNDO[tema()]); } catch { /* janela fechando */ }
  };

  async function aplicar(win) {
    if (!win || win.isDestroyed?.()) return;
    const wc = win.webContents;
    if (!wc || ehTransparente(win)) return;
    const antiga = chave.get(win);
    if (antiga) { chave.delete(win); try { await wc.removeInsertedCSS(antiga); } catch { /* janela recarregou */ } }
    pintarFundo(win);
    if (tema() === 'escuro') { try { chave.set(win, await wc.insertCSS(css())); } catch { /* janela fechando */ } }
  }

  return {
    tema,
    fundo: () => FUNDO[tema()],
    /** Liga uma janela nova: aplica a cada carregamento e esquece quando fecha. */
    registrar(win) {
      janelas.add(win);
      // Espera o construtor terminar (a marca de transparente vem logo depois dele).
      queueMicrotask(() => pintarFundo(win));
      win.webContents?.on?.('dom-ready', () => { chave.delete(win); aplicar(win); });
      win.on?.('closed', () => janelas.delete(win));
    },
    /** Tema mudou nas Configurações: todas as janelas abertas trocam na hora. */
    aplicarTodas() {
      if (nativeTheme) nativeTheme.themeSource = tema() === 'escuro' ? 'dark' : 'light';
      return Promise.all([...janelas].map(aplicar));
    },
    aplicar,
  };
}
