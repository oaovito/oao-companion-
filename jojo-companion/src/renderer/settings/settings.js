// Janela de configurações: aplica cada alteração imediatamente (validada no main).
import { TodoSettings } from '../shared/todo-view.js';
import { VIRAIS } from '../../core/virais.js';
import { ATIVIDADES, ATIVIDADE_IDS, APARENCIAS, APARENCIA_DESBLOQUEIO, sanitizeAtividades } from '../../core/timers.js';
const api = window.settingsApi;
const form = document.getElementById('form');
let info = null;
let recording = false;
const todoSettings = new TodoSettings(document.getElementById('todoSettingsFields'), api);
api.onTodoChanged(s => todoSettings.render(s));
todoSettings.load();

const FMT = {
  pct: (v) => `${Math.round(v * 100)}%`,
  px: (v) => `${v} px`,
  x: (v) => `${Number(v).toFixed(1)}×`,
  activity: (v) => (v < 0.3 ? 'Calmo' : v < 0.7 ? 'Normal' : 'Agitado'),
};

function prettyHotkey(acc) {
  return String(acc || '').replace(/Control/g, 'Ctrl').split('+').join(' + ');
}

function render(i) {
  info = i;
  const pt = document.getElementById('petToggle');
  pt.textContent = i.petVisible ? 'Tuck Away Pet' : 'Wake Pet';
  pt.title = i.petVisible ? `Esconder o ${i.companionName}` : `Mostrar o ${i.companionName}`;
  renderPersonality(i);
  const s = i.settings;
  document.getElementById('version').textContent = `Versão ${i.version}.`;
  const sel = document.getElementById('displaySelect');
  sel.innerHTML = '';
  sel.append(new Option('Automático (monitor atual)', 'auto'));
  for (const d of i.displays) sel.append(new Option(`${d.label}${d.primary ? ' (principal)' : ''} — ${d.size}, escala ${Math.round(d.scaleFactor * 100)}%`, d.id));
  if (s.preferredDisplay !== 'auto' && !i.displays.some((d) => d.id === s.preferredDisplay)) {
    sel.append(new Option('Monitor salvo (desconectado)', s.preferredDisplay));
  }
  for (const el of form.elements) {
    if (!el.name || !(el.name in s)) continue;
    if (el === document.activeElement && el.type !== 'checkbox' && el.type !== 'range') continue;
    if (el.type === 'checkbox') el.checked = !!s[el.name];
    else if (el.id === 'hotkeyInput') {
      if (!recording) el.value = prettyHotkey(s.interactionHotkey);
    } else el.value = String(s[el.name]);
  }
  for (const o of document.querySelectorAll('output[data-for]')) {
    o.textContent = FMT[o.dataset.fmt](s[o.dataset.for]);
  }
  renderDiscord(i);
  renderTutoriais(i);
  renderLocalizacao(i);
  renderVirais(s);
  renderTimers(s);
  const hk = document.getElementById('hotkeyStatus');
  hk.textContent = i.hotkey.ok
    ? `Atalho ativo: ${prettyHotkey(i.hotkey.accelerator)}. Também disponível pela bandeja.`
    : `Não foi possível registrar o atalho: ${i.hotkey.error || 'erro desconhecido'} O modo de interação continua disponível pelo ícone da bandeja.`;
  hk.className = `hint ${i.hotkey.ok ? 'ok' : 'error'}`;
  document.getElementById('autostartStatus').textContent = i.autostart.supported
    ? (i.autostart.packaged ? 'Desativado por padrão.' : 'Desativado por padrão. (Em modo de desenvolvimento registra o Electron com o caminho do projeto.)')
    : 'Indisponível neste sistema.';
  document.querySelector('[name=startWithWindows]').disabled = !i.autostart.supported;
  document.getElementById('fullscreenStatus').textContent = i.fullscreen.available
    ? 'Funciona com janelas que cobrem o monitor (inclusive vídeos e apresentações). Jogos em tela cheia exclusiva e telas protegidas do Windows podem ficar por cima do JoJo.'
    : `Detecção de tela cheia: ${i.fullscreen.reason || 'indisponível'}`;
  document.getElementById('paths').textContent = `Configurações: ${i.paths.userData}`;
  const notice = document.getElementById('notice');
  if (i.loadIssues && i.loadIssues.length) {
    notice.textContent = `Algumas configurações salvas eram inválidas e foram corrigidas: ${i.loadIssues.join(', ')}.`;
    notice.classList.remove('hidden');
  }
}

// ---------------- Tutoriais (0.49.0): um botão por função, agrupados como no tutorial
let tutoriaisAssinatura = '';
function renderTutoriais(i) {
  const box = document.getElementById('tutoriaisLista');
  const lista = i.tutoriais || [];
  const assinatura = lista.map((t) => `${t.id}:${t.vista ? 1 : 0}`).join(',');
  if (!box || assinatura === tutoriaisAssinatura) return;
  tutoriaisAssinatura = assinatura;
  box.replaceChildren();
  const grupos = new Map();
  for (const t of lista) { if (!grupos.has(t.grupo)) grupos.set(t.grupo, []); grupos.get(t.grupo).push(t); }
  for (const [grupo, itens] of grupos) {
    const h = document.createElement('h4'); h.textContent = grupo; box.append(h);
    const row = document.createElement('div'); row.className = 'buttons';
    for (const t of itens) {
      const b = document.createElement('button'); b.type = 'button';
      b.textContent = `${t.vista ? '✓ ' : ''}${t.titulo}`;
      b.title = t.vista ? 'Já visto: clique para ver de novo' : 'Começar este tutorial';
      b.addEventListener('click', () => api.tutorial(t.id));
      row.append(b);
    }
    box.append(row);
  }
}
document.getElementById('tutorialCompleto')?.addEventListener('click', () => api.tutorial(null));

// ---------------- Localização e clima (0.47.7): estado sem coordenadas
const CLIMA_TXT = { chuva: 'chovendo', tempestade: 'tempestade', neve: 'nevando', frio: 'frio', calor: 'calor' };
function renderLocalizacao(i) {
  const l = i.localizacao;
  const el = document.getElementById('localizacaoStatus');
  if (!l || !el) return;
  const s = i.settings;
  document.querySelector('[name=localizacaoIntervalo]').disabled = s.localizacaoModo !== 'automatico';
  document.querySelector('[name=localizacaoRede]').disabled = s.localizacaoModo !== 'automatico';
  document.getElementById('localizacaoAtualizar').disabled = s.localizacaoModo === 'desligado';
  let t;
  if (s.localizacaoModo === 'desligado') t = 'Localização desligada. Nada é consultado nem guardado.';
  else if (!l.ativa) t = l.erroTexto || (s.localizacaoModo === 'manual' ? 'Escreva a cidade para usar a localização manual.' : 'Aguardando a primeira verificação.');
  else {
    const quando = l.em ? new Date(l.em).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '';
    t = `${l.lugar || 'Lugar sem nome'} · precisão ${l.nivel} · ${l.fonte}${quando ? ` · atualizada ${quando}` : ''}.`;
    if (l.fonte && l.aproximada) t += ' É uma estimativa: pode não ser onde você está.';
    if (l.erroWindowsTexto) t += ` ${l.erroWindowsTexto}`;
    if (l.clima) t += ` Agora: ${CLIMA_TXT[l.clima.tipo] || 'tempo firme'}${l.clima.sensacao != null ? `, sensação de ${l.clima.sensacao} °C` : ''}${l.clima.noite ? ', noite' : ''}.`;
    if (l.fuso) t += ` Horário do app no fuso ${l.fuso}.`;
  }
  el.textContent = t;
}
document.getElementById('localizacaoAtualizar').addEventListener('click', async () => {
  document.getElementById('localizacaoStatus').textContent = 'Verificando…';
  await api.localizacao('atualizar');
  render(await api.load());
});
document.getElementById('localizacaoEsquecer').addEventListener('click', async () => {
  await api.localizacao('esquecer');
  render(await api.load());
});

// ---------------- Bloqueio do Discord: estado, extensão e histórico
function renderDiscord(i) {
  const d = i.discord;
  // A seção fica sempre oculta da usuária; o estado continua sendo preenchido.
  if (!d) return;
  document.getElementById('discordStatus').textContent = d.ativo
    ? (d.ponte ? 'Ligado. Aplicativo e abas (com a extensão instalada).' : 'Ligado para o aplicativo. A ponte com o navegador não foi registrada; as abas não serão fechadas.')
    : 'Desligado. Nenhuma detecção e nenhuma ação.';
  document.getElementById('discordExtension').hidden = !d.ativo || !d.pastaExtensao;
  const list = document.getElementById('discordHistory');
  list.textContent = '';
  const itens = d.historico.length ? d.historico : [{ quando: '', texto: 'Nenhum registro.' }];
  for (const h of itens) {
    const li = document.createElement('li');
    li.textContent = h.quando ? `${h.quando}: ${h.texto}` : h.texto;
    list.append(li);
  }
}

// ---------------- Personalidade (campos com data-p="caminho.no.perfil")
const pFields = () => Array.from(document.querySelectorAll('[data-p]'));

function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

function renderPersonality(i) {
  const p = i.personality;
  if (!p) return;
  document.getElementById('companionTitle').textContent = p.nomeCompanion || 'JoJo';
  document.title = `${p.nomeCompanion || 'JoJo'} — Configurações`;
  for (const el of pFields()) {
    if (el === document.activeElement && el.type !== 'checkbox') continue;
    const v = getPath(p, el.dataset.p);
    const scale = Number(el.dataset.scale || 1);
    if (el.type === 'checkbox') el.checked = !!v;
    else el.value = v == null ? '' : el.type === 'number' ? String(Math.round(v / scale)) : String(v);
  }
  document.getElementById('discordFocusStatus').textContent = i.focusApps?.message || 'O Discord não será reaberto quando o foco terminar.';
  const fg = document.getElementById('foregroundStatus');
  fg.textContent = i.foreground.available
    ? 'Funciona no navegador e no app do Windows: compara só o título da janela em primeiro plano com "Instagram". Nada é lido, salvo ou enviado. Respeita o modo silencioso e a pausa.'
    : 'A detecção do Instagram só funciona no Windows.';
}

async function sendPersonality(el) {
  const path = el.dataset.p.split('.');
  const scale = Number(el.dataset.scale || 1);
  let v = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Math.round(Number(el.value) * scale) : el.value;
  let patch;
  if (path.length === 1) patch = { [path[0]]: v };
  else patch = { [path[0]]: { ...(info.personality[path[0]] || {}), [path[1]]: v } };
  render(await api.setPersonality(patch));
}

for (const el of pFields()) {
  el.addEventListener('change', () => sendPersonality(el));
}
document.getElementById('resetPersonality').addEventListener('click', async () => {
  if (confirm('Restaurar a personalidade padrão do JoJo?')) render(await api.resetPersonality());
});
document.getElementById('openPersonality').addEventListener('click', () => api.openPersonalityFile());

function valueOf(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.type === 'range' || el.type === 'number' || el.dataset.num) return Number(el.value);
  return el.value;
}

async function send(patch) {
  render(await api.set(patch));
}

form.addEventListener('input', (e) => {
  const el = e.target;
  if (!el.name || el.id === 'hotkeyInput' || el.dataset.p) return;
  const o = document.querySelector(`output[data-for="${el.name}"]`);
  if (o) o.textContent = FMT[o.dataset.fmt](valueOf(el));
  if (el.type === 'range') send({ [el.name]: valueOf(el) });
});

form.addEventListener('change', (e) => {
  const el = e.target;
  if (!el.name || el.id === 'hotkeyInput' || el.dataset.p) return;
  // Bloqueio do Discord: só liga depois de mostrar de novo o que ele faz.
  if (el.name === 'discordBloqueio' && el.checked && !confirm(`${document.getElementById('discordOQueFaz').innerText.trim()}\n\nLigar o bloqueio do Discord?`)) {
    el.checked = false;
    return;
  }
  // Localização automática: só depois de ela autorizar, sabendo o que sai do PC.
  if (el.name === 'localizacaoModo' && el.value === 'automatico' && info?.settings.localizacaoModo !== 'automatico'
    && !confirm(`${document.getElementById('localizacaoOQueFaz').innerText.trim()}\n\nO Windows também precisa permitir a localização para aplicativos da área de trabalho.\n\nPermitir que o JoJo use a localização do Windows?`)) {
    el.value = info?.settings.localizacaoModo || 'manual';
    return;
  }
  send({ [el.name]: valueOf(el) });
});

// Animações virais: uma caixa por animação (marcada = permitida).
const viraisLista = document.getElementById('viraisLista');
for (const v of VIRAIS) {
  const label = document.createElement('label');
  label.className = 'check';
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.dataset.viral = v.id;
  box.addEventListener('change', () => {
    const bloqueadas = new Set(info?.settings.viraisBloqueadas || []);
    if (box.checked) bloqueadas.delete(v.id);
    else bloqueadas.add(v.id);
    send({ viraisBloqueadas: [...bloqueadas] });
  });
  const marca = v.adulto ? ' (adulto)' : v.negro ? ' (humor negro)' : '';
  label.append(box, ` ${String(v.num).padStart(2, '0')}. ${v.nome} — ${v.referencia}${marca}`);
  viraisLista.append(label);
}
function renderVirais(s) {
  const bloqueadas = new Set(s.viraisBloqueadas || []);
  for (const box of viraisLista.querySelectorAll('input[data-viral]')) box.checked = !bloqueadas.has(box.dataset.viral);
}

// Timers: por atividade, ligar, sugerir, animar e duração padrão.
const timersBox = document.getElementById('timersAtividades');
const timersCampos = {};
for (const id of ATIVIDADE_IDS) {
  const linha = document.createElement('div');
  linha.className = 'timerAtividade';
  const nome = document.createElement('strong');
  nome.textContent = ATIVIDADES[id].nome;
  linha.append(nome);
  const campos = timersCampos[id] = {};
  for (const [k, rotulo] of [['ativo', 'ligado'], ['sugerir', 'sugerir'], ['animar', 'animar']]) {
    const l = document.createElement('label');
    l.className = 'check';
    const box = campos[k] = document.createElement('input');
    box.type = 'checkbox';
    box.addEventListener('change', () => salvarAtividade(id, { [k]: box.checked }));
    l.append(box, ` ${rotulo}`);
    linha.append(l);
  }
  const dur = campos.duracaoMin = document.createElement('input');
  dur.type = 'number'; dur.min = '0.25'; dur.max = '600'; dur.step = '0.25'; dur.title = 'Duração padrão (min)';
  dur.addEventListener('change', () => { const v = Number(dur.value); if (Number.isFinite(v) && v > 0) salvarAtividade(id, { duracaoMin: v }); });
  const l = document.createElement('label');
  l.append(dur, ' min');
  linha.append(l);
  timersBox.append(linha);
}
function salvarAtividade(id, patch) {
  const atual = sanitizeAtividades(info?.settings.timersAtividades);
  send({ timersAtividades: { ...atual, [id]: { ...atual[id], ...patch } } });
}
function renderTimers(s) {
  const a = sanitizeAtividades(s.timersAtividades);
  for (const id of ATIVIDADE_IDS) {
    const c = timersCampos[id];
    for (const k of ['ativo', 'sugerir', 'animar']) c[k].checked = !!a[id][k];
    if (document.activeElement !== c.duracaoMin) c.duracaoMin.value = String(a[id].duracaoMin);
  }
  const bloqueadas = Object.entries(APARENCIA_DESBLOQUEIO).map(([k, n]) => `${APARENCIAS[k]} (${n} sessões)`).join(', ');
  document.getElementById('timersLiberadas').textContent = `Aparências que a progressão libera: ${bloqueadas}. Enquanto não libera, fica o relógio digital.`;
}

// Gravação do atalho: clique no campo e pressione a combinação.
const hotkeyInput = document.getElementById('hotkeyInput');
hotkeyInput.addEventListener('focus', () => {
  recording = true;
  hotkeyInput.classList.add('recording');
  hotkeyInput.value = 'Pressione a combinação…';
});
hotkeyInput.addEventListener('blur', () => {
  recording = false;
  hotkeyInput.classList.remove('recording');
  if (info) hotkeyInput.value = prettyHotkey(info.settings.interactionHotkey);
});
hotkeyInput.addEventListener('keydown', (e) => {
  e.preventDefault();
  if (e.key === 'Escape') {
    hotkeyInput.blur();
    return;
  }
  const mods = [];
  if (e.ctrlKey) mods.push('Control');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  if (e.metaKey) mods.push('Super');
  const key = keyName(e);
  if (!key || !mods.length) return;
  const acc = [...mods, key].join('+');
  recording = false;
  hotkeyInput.classList.remove('recording');
  hotkeyInput.blur();
  send({ interactionHotkey: acc });
});

function keyName(e) {
  const c = e.code;
  if (/^Key[A-Z]$/.test(c)) return c.slice(3);
  if (/^Digit[0-9]$/.test(c)) return c.slice(5);
  if (/^F([1-9]|1[0-9]|2[0-4])$/.test(c)) return c;
  const map = { Space: 'Space', Tab: 'Tab', Backspace: 'Backspace', Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right' };
  return map[c] || null;
}

document.getElementById('hotkeyDefault').addEventListener('click', () => send({ interactionHotkey: info.defaults.interactionHotkey }));
document.getElementById('reset').addEventListener('click', async () => {
  if (confirm('Restaurar todas as configurações para o padrão?')) render(await api.reset());
});
document.getElementById('openFolder').addEventListener('click', () => api.openFolder());
document.getElementById('discordExtensionFolder').addEventListener('click', () => api.openDiscordExtension());
document.getElementById('petToggle').addEventListener('click', async () => render(await api.togglePet()));
api.onChanged(render);
api.load().then(render);
