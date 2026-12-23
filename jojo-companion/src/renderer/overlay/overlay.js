// Renderer do overlay: desenha o JoJo, balões, barra de interação e conversa.
// Toda decisão de comportamento/posição vem do processo principal; aqui só
// animamos e encaminhamos interações explícitas do usuário.
import { Animator } from '../shared/animator.js';
import { RigRenderer } from '../shared/rig-renderer.js';
import { rigComVisuais } from '../../core/visual-nivel.js';
import { rigComRebolado } from '../../core/rebolado.js';
import { rigComDildo } from '../../core/dildo.js';
import { rigComEsteroide } from '../../core/esteroide.js';
import { rigComVirais } from '../../core/virais.js';
import { rigComRituais } from '../../core/rituais.js';
import { desenharComVirais, prepararAreia } from '../shared/virais-desenho.js';
import { rigComAreia } from '../../core/areia.js';
import { rigComPensar } from '../../core/pensar.js';
import { rigComTimers } from '../../core/timer-anims.js';
import { rigComClima } from '../../core/clima-anims.js';
import { rigComMonster } from '../../core/monster.js';
import { rigComLoja } from '../../core/loja-arte.js';
import { rigComAnime } from '../../core/anime-arte.js';
import { LojaFx } from './loja-fx.js';
import { desenharRelogio, desenharAnel, leituraRelogio, posicaoRelogio, tamanhoNoQuadro } from '../shared/relogio-desenho.js';
import { ehAnimFantasia } from '../../core/memes-br.js';
import { desenharPalavras } from '../shared/palavras-desenho.js';
import { palavrasDesbloqueio } from '../../core/originalidade.js';
const CARIMBO = palavrasDesbloqueio({ t0: 0, t1: 1 });
import { Effects } from '../shared/effects.js';
import { ProgressView } from '../shared/progress-view.js';
import { filterCommands } from '../shared/command-filter.js';

const api = window.jojo;
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const bubbleEl = document.getElementById('bubble');
const funeralEl = document.getElementById('funeral');
const funeralFoto = document.getElementById('funeralFoto');
let funeralTimer = null;
let funeralChave = '';
const measureEl = document.getElementById('measure');
const tailsEl = document.getElementById('tails');
const toolbarEl = document.getElementById('toolbar');
const chatEl = document.getElementById('chat');
const logEl = document.getElementById('log');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const cmdMenuEl = document.getElementById('cmdMenu');
const needsHud = document.getElementById('needsHud');
const needsXp = new ProgressView(document.getElementById('needsXp'));
const litterEl = document.getElementById('litter');
document.getElementById('openCare').addEventListener('click', () => api.openApp('cuidados'));

let state = null;
let animator = null;
let localBadges = {};
let rig = null;
let effects = new Effects();
let lojaFx = new LojaFx();
let facing = 1;
let facingTarget = 1;
let turnStart = -1;
let mouseMode = { mode: 'passthrough', capture: false };
let frameTimer = null;
let rafPending = false;
let lastFrame = 0;
let dpr = window.devicePixelRatio || 1;
let lastAnimFlags = {};
let landBurstDone = false;
let puffDone = false;
let windowVisible = true;
let reduced = false; // movimento reduzido (quadros estáticos)
let cmdSel = 0;
const animationChecks = new Map();

/** Canais de movimento dos visuais de nível (t em segundos). Andando/pulando, tudo balança mais. */
function movimentoVisual(t, anim = '') {
  const agitado = /walk|run|jump|land|dance|danc|pul|girar|flex|biceps|fera/i.test(anim) ? 2.4 : 1;
  return {
    nvBarriga: 1 + 0.022 * agitado * Math.sin(t * 3.1),
    nvPapada: 1.4 * agitado * Math.sin(t * 3.1 + 0.6),
    nvMoscaX: 7 * Math.sin(t * 4.7) + 3 * Math.sin(t * 11),
    nvMoscaY: 5 * Math.cos(t * 6.3),
    nvSuor: (t * 9) % 12,
    nvBaba: 1 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.7)),
    nvAura: 1 + 0.035 * Math.sin(t * 5) + 0.015 * Math.sin(t * 13),
    nvBolhas: -((t * 9) % 16),
    nvBrilho: 0.55 + 0.6 * Math.abs(Math.sin(t * 2.4)),
    nvBrilho2: 0.55 + 0.6 * Math.abs(Math.sin(t * 2.4 + 1.3)),
    nvChama: 1 + 0.07 * Math.sin(t * 9) + 0.035 * Math.sin(t * 23),
  };
}

// ------------------------------------------------------------------ setup

async function init() {
  const assets = await api.getAssets();
  localBadges = assets.localBadges || {};
  api.onBadges(icons => { localBadges = icons || {}; litterEl.replaceChildren(); if (state) renderNeeds(state); });
  // Peças dos visuais por nível entram no rig; cada uma só aparece com o canal dela ligado.
  // Loja de JOJOcoins: visuais, objetos, aura e forma Megalodon (peças só com o canal ligado).
  // Animes: roupa do kit, acessórios e efeitos dos pacotes temáticos (cores do pacote em rig.extra).
  // A areia na praia esconde o JoJo de frente enquanto o modelo de costas aparece (por último: vale para todos os grupos).
  rig = new RigRenderer(rigComPensar(rigComAreia(rigComMonster(rigComAnime(rigComLoja(rigComClima(rigComRituais(rigComTimers(rigComVirais(rigComEsteroide(rigComDildo(rigComRebolado(rigComVisuais(assets.rig, assets.niveis))))))))))))));
  effects = new Effects({ ground: rig.ground, center: rig.box.width / 2 });
  lojaFx = new LojaFx({ ground: rig.ground, center: rig.box.width / 2 });
  effects.loadFoods(assets.foods || []);
  animator = new Animator(assets.animations);
  api.onAnimationCheck(request => {
    if (animationChecks.size >= 16) { const id = animationChecks.keys().next().value; api.reportAnimation(id, false); animationChecks.delete(id); }
    animationChecks.set(request.id, { ...request, frames: 0, expires: performance.now() + 2600 }); requestFrame();
  });
  resize();
  api.onState(onState);
  api.onMeasure(onMeasure);
  api.onVisible((v) => {
    windowVisible = v;
    if (v) requestFrame();
    else clearTimeout(frameTimer);
  });
  api.onMouseMode((m) => {
    mouseMode = m;
  });
  window.addEventListener('resize', () => {
    resize();
    requestFrame();
  });
  matchMedia(`(resolution: ${dpr}dppx)`).addEventListener?.('change', () => {
    dpr = window.devicePixelRatio || 1;
    resize();
  });
  setupInteraction();
  // Movimento reduzido do sistema (Windows: "Efeitos de animação" desligado).
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  api.setReducedMotion(rm.matches);
  rm.addEventListener?.('change', () => api.setReducedMotion(rm.matches));
  api.ready();
  requestFrame();
}

function resize() {
  dpr = window.devicePixelRatio || 1;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
}

// ------------------------------------------------------------------ estado vindo do main

function onState(s) {
  // Areia na praia: o desenho (montanha e grãos) só carrega quando a cena vai tocar.
  if (s && s.anim === 'areia') prepararAreia();
  const prev = state;
  state = s;
  const now = performance.now();
  const modeChanged = prev && (prev.mode || null) !== (s.mode || null);
  if (animator && (!prev || prev.anim !== s.anim || modeChanged)) {
    // Modo "ligadão": sorteia as variações com olhos arregalados, tremedeira etc.
    animator.play(s.anim, now, { mode: s.mode || null, restart: modeChanged });
    landBurstDone = false;
    puffDone = false;
  }
  if (s.facing !== facingTarget) {
    facingTarget = s.facing;
    turnStart = now;
  }
  if (!!s.reducedMotion !== reduced) {
    reduced = !!s.reducedMotion;
    document.body.classList.toggle('reduced', reduced);
  }
  effects.setEffect(reduced ? null : s.effect, now, s.effectKind || null);
  renderBubble(s);
  renderFuneral(s);
  renderBubbleGame(s);
  renderToolbar(s);
  renderChat(s, prev);
  renderNeeds(s);
  if (prev && prev.interaction && !s.interaction) {
    setCaptureLocal(false);
    dragging = false;
    relogioArrasto = null;
    relogioHit = null;
  }
  requestFrame();
}

function renderNeeds(s) {
  const panel = s.needsPanel;
  needsHud.classList.toggle('hidden', !panel); if (!panel) return;
  Object.assign(needsHud.style, { left: `${panel.rect.x}px`, top: `${panel.rect.y}px`, width: `${panel.rect.width}px`, height: `${panel.rect.height}px` });
  // Uma linha só, sem quebra: cada indicador num bloco próprio.
  const numeros = document.getElementById('needsNumbers');
  numeros.replaceChildren(...[['Saciedade', panel.hunger], ['Saúde', panel.health], ['Higiene', panel.hygiene]].map(([nome, valor]) => {
    const item = document.createElement('span'); item.className = 'needs-item';
    const forte = document.createElement('b'); forte.textContent = String(valor);
    item.append(`${nome} `, forte); return item;
  }));
  needsXp.render(panel.progress, { quiet: !!s.work || !!s.feedbackQuiet, animations: !s.reducedMotion });
  const current = new Set(panel.objects.map(o => o.id));
  for (const child of [...litterEl.children]) if (!current.has(child.dataset.id)) child.remove();
  for (const item of panel.objects) {
    let button = [...litterEl.children].find(el => el.dataset.id === item.id);
    if (!button) {
      button = document.createElement('button'); button.type = 'button'; button.className = 'litter-piece fresh'; button.dataset.id = item.id; button.dataset.type = item.type;
      button.title = 'Ative a interação e clique para limpar'; button.setAttribute('aria-label', `Limpar ${item.type}`);
      const image = document.createElement('img'); image.src = `../../../assets/litter/${item.type}.svg`; image.alt = ''; button.append(image);
      if (localBadges[item.egg] && /^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(localBadges[item.egg])) { const badge = document.createElement('img'); badge.src = localBadges[item.egg]; badge.alt = ''; badge.className = 'local-app-badge'; button.append(badge); }
      button.addEventListener('click', async e => { e.stopPropagation(); const result = await api.needs({ action: 'clean', id: item.id }); if (result?.error) button.title = result.error; });
      litterEl.append(button); setTimeout(() => button.classList.remove('fresh'), 900);
    }
    button.style.left = `${item.slot * 31}px`; button.disabled = !s.interaction;
  }
}

function onMeasure(req) {
  measureEl.className = `bubble ${req.kind || 'speech'}${req.longo ? ' longo' : ''}`;
  applyBubbleScale(measureEl, req.scale || 1, req.longo);
  measureEl.textContent = req.text;
  const r = measureEl.getBoundingClientRect();
  api.reportMeasure(req.id, { width: Math.ceil(r.width) + 4, height: Math.ceil(r.height) + 4 });
}

function applyBubbleScale(el, scale, longo = false) {
  el.style.fontSize = `${15 * scale}px`;
  // Resposta longa: mais larga e com altura limitada (rola sozinha; no modo de interação, com a roda do mouse).
  el.style.maxWidth = `${(longo ? 400 : 260) * scale}px`;
  el.style.maxHeight = longo ? `${240 * scale}px` : '';
  el.style.padding = `${8 * scale}px ${13 * scale}px ${9 * scale}px`;
}

/** Slide de funeral: as fotos passam uma a uma (troca seca no movimento reduzido). */
function renderFuneral(s) {
  const f = s.funeral;
  if (!f) {
    funeralEl.classList.add('hidden');
    clearInterval(funeralTimer);
    funeralTimer = null;
    funeralChave = '';
    return;
  }
  funeralEl.style.left = `${f.rect.x}px`;
  funeralEl.style.top = `${f.rect.y}px`;
  funeralEl.style.width = `${f.rect.width - 4}px`;
  funeralEl.style.height = `${f.rect.height - 4}px`;
  const chave = f.fotos.join('|');
  if (chave === funeralChave) return;
  funeralChave = chave;
  document.getElementById('funeralLegenda').textContent = f.legenda;
  let i = 0;
  const mostra = () => {
    funeralFoto.classList.remove('entra');
    funeralFoto.src = f.fotos[i % f.fotos.length];
    if (!reduced) { void funeralFoto.offsetWidth; funeralFoto.classList.add('entra'); }
    i += 1;
  };
  mostra();
  clearInterval(funeralTimer);
  funeralTimer = setInterval(mostra, Math.max(1200, Math.floor(f.total / f.fotos.length)));
  funeralEl.classList.remove('hidden');
}

function renderBubble(s) {
  const b = s.bubble;
  if (!b) {
    bubbleEl.classList.add('hidden');
    bubbleEl.dataset.text = '';
    tailsEl.innerHTML = '';
    return;
  }
  const changed = bubbleEl.dataset.text !== b.text || bubbleEl.classList.contains('hidden');
  bubbleEl.className = `bubble ${b.kind}${b.longo ? ' longo' : ''}${b.longo && s.interaction ? ' interativo' : ''}`;
  applyBubbleScale(bubbleEl, b.scale || 1, b.longo);
  bubbleEl.style.left = `${b.rect.x}px`;
  bubbleEl.style.top = `${b.rect.y}px`;
  bubbleEl.style.width = `${b.rect.width - 4}px`;
  bubbleEl.style.height = `${b.rect.height - 4}px`;
  if (changed) {
    bubbleEl.textContent = b.text;
    bubbleEl.dataset.text = b.text;
    // Reinicia a animação de "pop".
    bubbleEl.style.animation = 'none';
    void bubbleEl.offsetWidth;
    bubbleEl.style.animation = '';
    bubbleEl.scrollTop = 0;
    bubbleEl.dataset.manual = '';
    rolarBalao(b);
  }
  conferirEncaixe(b);
  drawTail(b);
}

// O texto tem de caber inteiro no balão curto. Se a medida veio estimada (renderer abrindo
// ou ocupado) ou ficou menor, mede de novo e pede o tamanho certo; uma vez por fala e tamanho.
function conferirEncaixe(b) {
  if (b.longo) return; // o longo rola
  const chave = `${b.text}|${b.rect.width}x${b.rect.height}`;
  if (bubbleEl.dataset.fit === chave) return;
  bubbleEl.dataset.fit = chave;
  if (bubbleEl.scrollHeight <= bubbleEl.clientHeight + 1 && bubbleEl.scrollWidth <= bubbleEl.clientWidth + 1) return;
  measureEl.className = `bubble ${b.kind || 'speech'}`;
  applyBubbleScale(measureEl, b.scale || 1, false);
  measureEl.textContent = b.text;
  const r = measureEl.getBoundingClientRect();
  const largura = Math.max(Math.ceil(r.width) + 4, b.rect.width);
  // Na largura atual o texto pode quebrar em mais linhas: mede também a altura nela.
  measureEl.style.width = `${largura - 4}px`;
  const alto = measureEl.getBoundingClientRect().height;
  measureEl.style.width = '';
  api.reportBubbleFit(b.text, { width: largura, height: Math.ceil(alto) + 4 });
}

// Leitura de resposta longa sem precisar clicar: depois de 2,5 s o texto desce devagar
// até o fim, dentro do tempo do balão. Com a roda do mouse (modo de interação) ela assume.
let rolagem = null;
function rolarBalao(b) {
  clearInterval(rolagem);
  rolagem = null;
  if (!b.longo) return;
  const inicio = performance.now() + 2500;
  const dur = Math.max(4000, (b.dur || 20000) * 0.8 - 2500);
  const passo = (state && state.reducedMotion) ? 1200 : 120;
  rolagem = setInterval(() => {
    const max = bubbleEl.scrollHeight - bubbleEl.clientHeight;
    if (max <= 0 || bubbleEl.classList.contains('hidden')) return;
    if (bubbleEl.dataset.manual === '1') return;
    const k = Math.min(1, Math.max(0, (performance.now() - inicio) / dur));
    bubbleEl.scrollTop = Math.round(max * k);
    if (k >= 1) clearInterval(rolagem);
  }, passo);
}

function drawTail(b) {
  const ink = '#1b2647';
  const fill = b.kind === 'thought' ? '#f5f7ff' : b.kind === 'sleep' ? '#eaf2ff' : '#fffef8';
  const { tail, target, side } = b;
  // Base da cauda levemente para dentro do balão, cobrindo a borda.
  const inward = { top: { x: 0, y: -3 }, bottom: { x: 0, y: 3 }, left: { x: -3, y: 0 }, right: { x: 3, y: 0 } }[side] || { x: 0, y: 0 };
  const dx = target.x - tail.x;
  const dy = target.y - tail.y;
  const len = Math.hypot(dx, dy) || 1;
  const reach = Math.min(18, len * 0.85);
  const tip = { x: tail.x + (dx / len) * reach, y: tail.y + (dy / len) * reach };
  if (b.kind === 'speech') {
    const along = side === 'top' || side === 'bottom' ? { x: 1, y: 0 } : { x: 0, y: 1 };
    const w = 8;
    const a = { x: tail.x + inward.x - along.x * w, y: tail.y + inward.y - along.y * w };
    const c = { x: tail.x + inward.x + along.x * w, y: tail.y + inward.y + along.y * w };
    tailsEl.innerHTML =
      `<path d="M${a.x},${a.y} L${tip.x},${tip.y} L${c.x},${c.y} Z" fill="${fill}" stroke="none"/>` +
      `<path d="M${a.x},${a.y} L${tip.x},${tip.y} L${c.x},${c.y}" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
  } else {
    // Pensamento / sono: bolinhas decrescentes em direção à cabeça.
    const p1 = { x: tail.x + (dx / len) * 6, y: tail.y + (dy / len) * 6 };
    const p2 = { x: tail.x + (dx / len) * Math.min(16, len * 0.8), y: tail.y + (dy / len) * Math.min(16, len * 0.8) };
    const dash = b.kind === 'sleep' ? ' stroke-dasharray="3 2"' : '';
    tailsEl.innerHTML =
      `<circle cx="${p1.x}" cy="${p1.y}" r="4.5" fill="${fill}" stroke="${ink}" stroke-width="2"${dash}/>` +
      `<circle cx="${p2.x}" cy="${p2.y}" r="2.6" fill="${fill}" stroke="${ink}" stroke-width="1.8"/>`;
  }
}

// Mini-jogo/estímulo de bolhas: bolhas clicáveis em volta do JoJo (modo de interação).
function renderBubbleGame(s) {
  const on = !!(s.minigame && s.minigame.tipo === 'bolhas' && s.interaction);
  if (!on) {
    if (bubbleGame.el) bubbleGame.el.remove();
    bubbleGame.el = null;
    clearInterval(bubbleGame.timer);
    bubbleGame.timer = null;
    return;
  }
  if (bubbleGame.el) return;
  const box = document.createElement('div');
  box.id = 'bubbleGame';
  document.body.appendChild(box);
  bubbleGame.el = box;
  const spawn = () => {
    if (!state || !state.jojo || box.childElementCount > 9) return;
    const b = document.createElement('button');
    b.className = 'game-bubble';
    const size = 26 + Math.random() * 22;
    const W = window.innerWidth;
    const H = window.innerHeight;
    let x;
    let y;
    for (let i = 0; i < 8; i++) {
      x = Math.random() * (W - size);
      y = Math.random() * (H - size - 10);
      const v = state.visual;
      if (!(x + size > v.x && x < v.x + v.width && y + size > v.y && y < v.y + v.height)) break;
    }
    Object.assign(b.style, { left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size}px` });
    b.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (b.classList.contains('pop')) return;
      b.classList.add('pop');
      api.gesture('bolha');
      setTimeout(() => b.remove(), 220);
    });
    setTimeout(() => b.remove(), 3800);
    box.appendChild(b);
  };
  spawn();
  bubbleGame.timer = setInterval(spawn, reduced ? 1200 : 650);
}

function renderToolbar(s) {
  if (!s.toolbar) {
    toolbarEl.classList.add('hidden');
    return;
  }
  toolbarEl.classList.remove('hidden');
  const r = s.toolbar.rect;
  Object.assign(toolbarEl.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` });
}

function renderChat(s, prev) {
  if (!s.chat) {
    chatEl.classList.add('hidden');
    return;
  }
  const wasHidden = chatEl.classList.contains('hidden');
  chatEl.classList.remove('hidden');
  const r = s.chat.rect;
  Object.assign(chatEl.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` });
  const title = chatEl.querySelector('header strong');
  if (title && s.chat.name) title.textContent = `Conversa com o ${s.chat.name}`;
  if (cmdMenuEl && !cmdMenuEl.classList.contains('hidden')) renderCmdMenu();
  if (wasHidden || !prev || !prev.chat) {
    if (!logEl.childElementCount) addMsg('jojo', 'Fala. Rápido.');
    setTimeout(() => chatInput.focus(), 30);
  }
}

// Menu de comandos "/" (Wake Pet / Tuck Away Pet etc.).
function matchingCommands() {
  const cmds = (state && state.chat && state.chat.commands) || [];
  // Lista completa ao digitar "/"; filtra pelo nome, título ou descrição enquanto ela digita.
  if (chatInput.value.trim().includes(' ')) return [];
  return filterCommands(cmds, chatInput.value);
}

function renderCmdMenu() {
  const list = matchingCommands();
  if (!list.length) {
    cmdMenuEl.classList.add('hidden');
    return;
  }
  cmdSel = Math.min(cmdSel, list.length - 1);
  cmdMenuEl.textContent = '';
  list.forEach((c, i) => {
    const li = document.createElement('li');
    li.setAttribute('role', 'option');
    li.dataset.cmd = c.cmd;
    if (i === cmdSel) li.className = 'sel';
    li.title = c.hint;
    const code = document.createElement('code');
    code.textContent = c.cmd;
    const sp = document.createElement('span');
    sp.textContent = c.desc || c.label;
    li.append(code, sp);
    cmdMenuEl.appendChild(li);
  });
  cmdMenuEl.classList.remove('hidden');
  // Com rolagem: o item escolhido pelas setas fica sempre à vista.
  cmdMenuEl.children[cmdSel]?.scrollIntoView({ block: 'nearest' });
}

async function sendChat(text) {
  addMsg('user', text);
  activity();
  try {
    const r = await api.chat(text);
    if (r) addMsg('jojo', r.text);
  } catch {
    addMsg('jojo', 'Glub? Algo deu errado aqui.');
  }
}

function addMsg(who, text) {
  const d = document.createElement('div');
  d.className = `msg ${who}`;
  d.textContent = text;
  logEl.appendChild(d);
  while (logEl.childElementCount > 40) logEl.firstElementChild.remove();
  logEl.scrollTop = logEl.scrollHeight;
}

// ------------------------------------------------------------------ desenho

function requestFrame() {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(frame);
}

function targetFps() {
  if (!state) return 10;
  if (!windowVisible) return 0;
  // Movimento reduzido: desenha só quando o estado muda.
  if (reduced) return 0;
  if (state.opacity === 0 || state.anim === 'hidden') return 0;
  if (state.moving || dragging || ['run', 'dragged', 'land', 'appear', 'goodbye', 'play', 'happy', 'surprised'].includes(state.anim)) return 60;
  if (state.paused) return 8;
  if (state.anim === 'sleep') return 15;
  // Modo Trabalho: meditação lenta, poucos quadros (leve e discreto).
  if (state.work) return state.moving ? 30 : 8;
  // Padrão Areia (01/12/2026): toda animação a 30 qps.
  return 30;
}

function frame(now) {
  rafPending = false;
  if (!animator || !state) return;
  lastFrame = now;
  try {
    draw(now);
    for (const [id, check] of animationChecks) {
      if (now >= check.expires || !animator.has(check.animation)) { api.reportAnimation(id, false); animationChecks.delete(id); }
      else if (state.anim === check.animation && windowVisible && ++check.frames >= (reduced ? 1 : 2)) {
        api.reportAnimation(id, true); animationChecks.delete(id);
      }
    }
  } catch (error) {
    for (const id of animationChecks.keys()) api.reportAnimation(id, false);
    animationChecks.clear();
    console.error('Falha no desenho da animação.');
    return;
  }
  // Animação escalonada: não adianta desenhar mais vezes que os degraus.
  const cap = animator.current?.anim?.stepFps || animator.style.stepFps || 60;
  // Relógio visível: no mínimo um quadro por segundo (movimento reduzido também vê o tempo andar).
  const fps = Math.max(Math.min(targetFps(), cap), state.relogio && windowVisible && state.anim !== 'hidden' ? 1 : 0);
  clearTimeout(frameTimer);
  if (fps > 0) {
    const interval = 1000 / fps;
    if (fps >= 55) requestFrame();
    else frameTimer = setTimeout(requestFrame, Math.max(0, interval - 4));
  }
}

function draw(now) {
  const s = state;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Virar: transição contínua do lado (animação de virada com leve achatamento).
  let squashTurn = 1;
  const turnMs = animator.style.turnMs ?? 240;
  if (turnStart >= 0 && (turnMs === 0 || reduced)) {
    // Estilo recorte de papel: virada instantânea.
    facing = facingTarget;
    turnStart = -1;
  } else if (turnStart >= 0) {
    const k = Math.min(1, (now - turnStart) / turnMs);
    facing = -facingTarget + (2 * facingTarget) * easeInOut(k);
    squashTurn = 1 + Math.sin(k * Math.PI) * 0.06;
    if (k >= 1) {
      facing = facingTarget;
      turnStart = -1;
    }
  } else facing = facingTarget;

  const sample = reduced ? animator.sampleStatic() : animator.sample(now);
  const pose = { ...sample.pose };
  if (s.needs && !s.work && ['idle', 'walk', 'interact', 'sit', 'look'].includes(s.bstate)) {
    if (s.needs.ill) pose.moodTired = Math.max(pose.moodTired || 0, .55);
    else if (s.needs.hunger < 15) pose.moodAngry = Math.max(pose.moodAngry || 0, .45);
    if (s.needs.hygiene < 25) pose.prop_needsSujo = 1;
  }
  pose.squashY *= squashTurn;
  // Falar por cima de outras animações (boca mexendo) quando há fala ativa.
  if (s.talking && reduced && sample.name !== 'sleep' && !pose.happyEyes) {
    pose.jaw = Math.max(pose.jaw, 0.35);
  } else if (s.talking && sample.name !== 'talk' && sample.name !== 'sleep' && !pose.happyEyes) {
    pose.jaw = Math.max(pose.jaw, 0.15 + 0.45 * Math.abs(Math.sin(now / 95)));
  }
  // Olhar para o usuário no modo de interação.
  if (s.interaction && sample.name === 'interactIdle' && !reduced) {
    pose.pupilX = 0.3 * Math.sin(now / 1500);
  }
  // Ligadão: aparência mantida mesmo nas animações sem variação própria.
  if (s.mode === 'wired') {
    pose.moodWired = Math.max(pose.moodWired || 0, 0.5);
    pose.eyeScale = Math.max(pose.eyeScale || 1, 1.2);
  }
  // Micromovimentos constantes (guelras, bolhas de vez em quando), discretos e sem flashes.
  if (!reduced && s.micro !== 'desligado') {
    const k = s.micro === 'discreto' ? 0.45 : 1;
    pose.gills = Math.max(pose.gills || 0, k * (0.5 + 0.5 * Math.sin(now / 700)));
    pose.finRot = (pose.finRot || 0) + k * 2 * Math.sin(now / 410) * Math.max(0, Math.sin(now / 3700));
    // Contração de músculo de vez em quando (pulso curto e suave).
    const pulse = (now % 23000) / 23000;
    if (pulse < 0.012) pose.squashX = (pose.squashX || 1) * (1 + 0.025 * k * Math.sin((pulse / 0.012) * Math.PI));
    if (now >= nextMicroShine) {
      nextMicroShine = now + (26000 + Math.random() * 40000) / k;
      if (Math.random() < 0.5) effects._spawnFx('brilhoDente', now, rig.rig.metrics.head);
      else effects._spawn('sparkle', now, 0, rig.rig.metrics.head); // escamas brilhando
    }
    if (now >= nextMicroBubble) {
      nextMicroBubble = now + (18000 + Math.random() * 30000) / k;
      if (/^(idle|interactIdle|sit|lie)/.test(sample.name)) effects._spawnFx('bolhas', now, rig.rig.metrics.head);
    }
  }
  if (s.layer) Object.assign(pose, s.layer);
  // Olhos que exploram: seguem o cursor de leve quando está perto (repouso).
  if (s.gaze && !reduced && /^(idle|interactIdle|sit|lie|cat_)/.test(sample.name) && !pose.heartEyes && !pose.eyeX) {
    pose.pupilX = (pose.pupilX || 0) * 0.4 + s.gaze.x * 0.6;
    pose.pupilY = (pose.pupilY || 0) * 0.4 + s.gaze.y * 0.6;
  }
  if (s.noseDust) pose.noseDust = 1;
  // Pensando na internet: pelado do começo ao fim, sem fantasia, guarda-roupa nem visual por cima.
  const semRoupa = (pose.pnNu || 0) >= 0.5;
  if (s.costume && !semRoupa) pose[`costume_${s.costume}`] = 1;
  // Guarda-roupa: peças escolhidas por ela (canais costume_*, prop_*, sexy).
  if (s.outfit && !semRoupa) Object.assign(pose, s.outfit);
  // Visuais liberados por nível (coroa, colar, cinturão, aura…).
  // Luto do Shape: durante o funeral ele vomita e chora (boca aberta, cinza de tristeza).
  if (s.funeral) {
    const t = now / 1000;
    Object.assign(pose, {
      nvLuto: 1, jaw: Math.max(pose.jaw || 0, 1.05), eyeOpen: 0.55, browShow: 1, brow: -1, moodSad: 0.7,
      nvLutoJato: reduced ? 1 : 1 + 0.12 * Math.sin(t * 9),
      nvLutoQueda: reduced ? 0 : (t * 26) % 8,
      nvLutoLagrima: reduced ? 4 : (t * 10) % 14,
    });
  }
  // Animação com fantasia inteira (Tigresa, memes BR): os visuais vestidos saem durante ela,
  // para nada ficar por cima da fantasia nem brigar com a pele do personagem.
  const fantasiaInteira = ehAnimFantasia(sample.name) || semRoupa;
  if (s.visualNivel && !fantasiaInteira) Object.assign(pose, s.visualNivel);
  // Pacote de anime vestido: as cores dele valem só nas peças do pacote (chaves ak*).
  rig.extra = s.anime?.paleta || null;
  // Loja de JOJOcoins: aura lendária pulsando e forma Megalodon por cima do visual.
  const lojaPose = lojaFx.pose(s, now, reduced);
  if (lojaPose) Object.assign(pose, lojaPose);
  // Movimento dos visuais: barrigona e papada balançam, moscas voam, suor escorre,
  // baba estica, aura pulsa, bolhas sobem, brilhos piscam, fogo tremula. Parado no movimento reduzido.
  if ((s.visualNivel || fantasiaInteira) && !reduced) Object.assign(pose, movimentoVisual(now / 1000, sample.name));
  // Êxtase Anabólico: os músculos incham por cima do corpo que ela vestiu (visual largo continua largo).
  if (pose.stMusculo) pose.nvCorpo = (pose.nvCorpo ?? 1) * pose.stMusculo;
  if (reduced && sample.name === 'esteroide') pose.rootX = 0; // sem tremedeira no movimento reduzido
  if (s.sexy && !semRoupa) pose.sexy = 1;
  if (sample.name === 'snort' && sample.t > 0.55 && !puffDone && !reduced) {
    effects.burst('powderPuff', now, 6);
    puffDone = true;
  }
  if (sample.name === 'land' && !landBurstDone && !reduced) {
    effects.burst('dustBurst', now, 6);
    landBurstDone = true;
  }

  const box = s.jojo;
  const scale = s.scale || 1;
  const head = rig.rig.metrics.head;
  const festive = ['carnaval', 'anoNovo', 'diya', 'fanous', 'lanternaChinesa', 'tinta'].includes(s.costume);
  if (!reduced) effects.update(now, s.mode === 'wired' || festive ? { ...sample.flags, sweat: sample.flags.sweat || s.mode === 'wired', sparkle: sample.flags.sparkle || festive } : sample.flags, head);
  lastAnimFlags = sample.flags;

  // Indicação discreta do modo de interação: anel tracejado sob o JoJo.
  if (s.interaction) {
    ctx.save();
    ctx.translate(box.x, box.y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = 'rgba(63, 127, 212, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = reduced ? 0 : -now / 40;
    ctx.beginPath();
    ctx.ellipse(rig.box.width / 2, rig.ground, rig.shadowRx + 16, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Efeitos no espaço da caixa, espelhados conforme o lado (fundo antes do JoJo, o resto depois).
  const fs = facing >= 0 ? 1 : -1;
  const fxSpace = () => {
    ctx.save();
    ctx.globalAlpha = s.opacity;
    ctx.translate(box.x, box.y);
    ctx.scale(scale, scale);
    ctx.translate(rig.box.width / 2, 0);
    ctx.scale(fs, 1);
    ctx.translate(-rig.box.width / 2, 0);
    ctx.translate(pose.rootX || 0, pose.rootY || 0);
  };
  if (!reduced) {
    fxSpace();
    effects.drawBack(ctx, now, { head, facingSign: fs });
    ctx.restore();
  }

  // Loja: holofote e decorações atrás do JoJo; rastro de brilho no chão por onde ele anda.
  if (s.loja) {
    lojaFx.desenharHolofote(ctx, s, box, scale);
    lojaFx.desenharDecor(ctx, s, box, scale, 1, now, reduced);
    lojaFx.rastrear(s, box, scale, now, reduced);
    lojaFx.desenharRastro(ctx, s, scale, now);
    lojaFx.eventos(s, now, reduced, { x: box.x + box.width / 2, y: box.y + head.y * scale, chao: box.y + rig.ground * scale });
  }
  // Relógio dos timers: atrás do JoJo quando ele segura/senta/encosta; na frente quando parado.
  const relogio = s.relogio ? quadroRelogio(s, pose, box, scale, now) : null;
  if (relogio && !relogio.frente) relogio.desenhar();
  // Virais: cópias do JoJo e pixel art só durante a animação; senão é o desenho de sempre.
  desenharComVirais(rig, ctx, pose, sample, { origin: { x: box.x, y: box.y }, scale, facing, alpha: s.opacity });
  // Luz de noite (0.47.7): tom azulado só sobre o que já foi desenhado; sai de manhã.
  if (s.luzNoite > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = `rgba(22, 32, 86, ${Math.min(0.3, s.luzNoite)})`;
    ctx.fillRect(box.x - box.width, box.y - box.height, box.width * 3, box.height * 3);
    ctx.restore();
  }
  if (relogio && relogio.frente) relogio.desenhar();

  fxSpace();
  const mark = sample.flags.mark && (reduced || (sample.t > 0.08 && sample.t < 0.92)) ? sample.flags.mark : null;
  if (reduced) effects.particles.length = 0;
  effects.draw(ctx, now, { mark, head, mouth: rig.rig.metrics.mouth, facingSign: fs });
  ctx.restore();
  // Palavras na tela da animação (fórmula na lousa, grito, legenda, placar, carimbo de desbloqueio...).
  if (sample.flags.palavras) {
    ctx.save();
    ctx.globalAlpha = s.opacity;
    ctx.translate(box.x, box.y);
    ctx.scale(scale, scale);
    desenharPalavras(ctx, sample.flags.palavras, sample.t, { lado: fs, dinamico: s.desbloqueio || {}, reduzido: reduced });
    ctx.restore();
  }
  // Desbloqueio: carimbo DESBLOQUEADO + etiqueta com o nome, por cima de qualquer animação.
  if (s.desbloqueio) {
    const td = Math.max(0, Math.min(1, (Date.now() - s.desbloqueio.desde) / Math.max(1, s.desbloqueio.dur)));
    ctx.save();
    ctx.globalAlpha = s.opacity;
    ctx.translate(box.x, box.y);
    ctx.scale(scale, scale);
    desenharPalavras(ctx, CARIMBO, td, { lado: fs, dinamico: { nome: s.desbloqueio.nome }, reduzido: reduced });
    ctx.restore();
  }
  // JOJOcoins voando (ganho, compra, chuva, festa) por cima de tudo.
  lojaFx.desenharMoedas(ctx, s, scale, now);
}

/**
 * Relógio neste quadro: lugar (repouso ou na mão do JoJo), tamanho, leitura do tempo e a área
 * de clique (só existe enquanto ele aparece; escondido, nada fica no caminho do mouse).
 */
function quadroRelogio(s, pose, box, scale, now) {
  const r = s.relogio;
  const rect = relogioArrasto ? { ...r.rect, x: r.rect.x + relogioArrasto.dx, y: r.rect.y + relogioArrasto.dy } : r.rect;
  const p = posicaoRelogio({ rect, box, scale, facing, pose, rig: rig.rig.metrics, now });
  const size = tamanhoNoQuadro(r.base, p, scale);
  const leitura = leituraRelogio(r);
  const info = { aparencia: p.ampulheta ? 'ampulheta' : r.anel && p.mix < 0.5 ? 'circular' : r.aparencia, texto: leitura.texto, progresso: leitura.progresso, fase: r.fase, rotulo: r.rotulo, alerta: reduced ? 0 : r.alerta, pausado: r.pausado, mais: r.mais };
  relogioHit = p.mix < 0.05 && r.clicavel ? rect : null;
  return {
    frente: p.frente,
    desenhar: () => {
      ctx.save();
      if (r.anel && !p.ampulheta) desenharAnel(ctx, { cx: box.x + box.width / 2, cy: box.y + box.height / 2, r: Math.max(box.width, box.height) / 2 + 6, progresso: leitura.progresso, alerta: info.alerta, alpha: r.alpha * s.opacity, now });
      desenharRelogio(ctx, info, { x: p.x, y: p.y, size, rot: reduced ? 0 : p.rot, sx: p.sx, sy: p.sy, alpha: r.alpha * s.opacity * (1 - p.some), now });
      ctx.restore();
    },
  };
}

function easeInOut(t) {
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

// ------------------------------------------------------------------ interação

let captureLocal = false;
let relogioHit = null; // área do relógio clicável neste quadro (modo de interação)
let relogioArrasto = null; // {x, y, dx, dy, id} enquanto ela arrasta o relógio
const overRelogio = (x, y) => !!relogioHit && x >= relogioHit.x && x <= relogioHit.x + relogioHit.width && y >= relogioHit.y && y <= relogioHit.y + relogioHit.height;
let dragging = false;
let down = null;
let rub = { dist: 0, since: 0, last: null };
let lastPet = 0;
let lastActivity = 0;
let lastTickle = 0;
let nextMicroBubble = 0;
let nextMicroShine = 0;
let lastRipple = 0;
const bubbleGame = { el: null, until: 0, timer: null };
let lastClickAt = 0;
let holdTimer = null;
let dragVel = { x: 0, y: 0, t: 0, sx: 0, sy: 0 };

function setCaptureLocal(on) {
  if (on === captureLocal) return;
  captureLocal = on;
  api.setCapture(on);
}

function overJoJo(x, y) {
  if (!state || !state.visual) return false;
  const v = state.visual;
  return x >= v.x && x <= v.x + v.width && y >= v.y && y <= v.y + v.height;
}

function overUi(target) {
  return !!(target && (needsHud.contains(target) || toolbarEl.contains(target) || chatEl.contains(target) || (bubbleGame.el && bubbleGame.el.contains(target)) || (bubbleEl.classList.contains('interativo') && bubbleEl.contains(target))));
}

function activity() {
  const now = performance.now();
  if (now - lastActivity > 400) {
    lastActivity = now;
    api.activity();
  }
}

function setupInteraction() {
  // Com click-through + forward, o Windows envia apenas "mousemove" para
  // decidirmos se o ponteiro está sobre uma região interativa.
  window.addEventListener('mousemove', (e) => {
    if (!state || !state.interaction) return;
    const interactive = dragging || !!relogioArrasto || overRelogio(e.clientX, e.clientY) || overJoJo(e.clientX, e.clientY) || overUi(e.target);
    setCaptureLocal(interactive);
    if (interactive) activity();
    // Ondinhas na água onde o cursor passa (estímulo calmo; não com movimento reduzido).
    const tnow = performance.now();
    if (!reduced && state.micro !== 'desligado' && tnow - lastRipple > 140 && state.jojo) {
      lastRipple = tnow;
      const sc = state.scale || 1;
      let bx = (e.clientX - state.jojo.x) / sc;
      if (facing < 0) bx = rig.box.width - bx;
      effects.ripple(tnow, bx, (e.clientY - state.jojo.y) / sc);
      requestFrame();
    }
    // Carinho: esfregar o mouse sobre o JoJo (sem botão pressionado).
    if (!dragging && !e.buttons && overJoJo(e.clientX, e.clientY)) {
      const now = performance.now();
      if (rub.last && now - rub.since < 1400) rub.dist += Math.hypot(e.clientX - rub.last.x, e.clientY - rub.last.y);
      else {
        rub.dist = 0;
        rub.since = now;
      }
      rub.last = { x: e.clientX, y: e.clientY };
      // Esfregar rápido demais vira cócegas.
      if (rub.dist > 650 && now - rub.since < 1100 && now - lastTickle > 3000) {
        lastTickle = now;
        lastPet = now;
        rub.dist = 0;
        api.gesture('cocegas');
      } else if (rub.dist > 260 && now - lastPet > 2600 && now - rub.since >= 1100) {
        lastPet = now;
        rub.dist = 0;
        api.interact('pet');
      }
    }
  });
  document.addEventListener('mouseleave', () => {
    if (!dragging) setCaptureLocal(false);
  });

  // Relógio: clique pausa/continua; arrastar muda o lugar (fica salvo). Vem antes do JoJo.
  canvas.addEventListener('pointerdown', (e) => {
    if (!state || !state.interaction || e.button !== 0 || !overRelogio(e.clientX, e.clientY)) return;
    e.stopImmediatePropagation();
    relogioArrasto = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    activity();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!relogioArrasto) return;
    e.stopImmediatePropagation();
    relogioArrasto.dx = e.clientX - relogioArrasto.x;
    relogioArrasto.dy = e.clientY - relogioArrasto.y;
    requestFrame();
  });
  const fimRelogio = (e) => {
    if (!relogioArrasto) return;
    e.stopImmediatePropagation();
    const a = relogioArrasto;
    relogioArrasto = null;
    try { canvas.releasePointerCapture(a.id); } catch { /* ignora */ }
    if (e.type !== 'pointerup') return requestFrame();
    if (Math.hypot(a.dx, a.dy) > 6) api.timer({ acao: 'mover', dx: Math.round(a.dx), dy: Math.round(a.dy) });
    else api.timer({ acao: 'alternar' });
    requestFrame();
  };
  canvas.addEventListener('pointerup', fimRelogio);
  canvas.addEventListener('pointercancel', fimRelogio);

  canvas.addEventListener('pointerdown', (e) => {
    if (!state || !state.interaction || e.button !== 0 || !overJoJo(e.clientX, e.clientY)) return;
    down = { x: e.screenX, y: e.screenY, t: performance.now(), id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
    activity();
    // Segurar sem arrastar.
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      if (down && !dragging) {
        down.held = true;
        api.gesture('segurar');
      }
    }, 750);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (dragging) {
      // Velocidade do arrasto (para "jogar" o JoJo).
      const t = performance.now();
      const dt = Math.max(1, t - dragVel.t);
      dragVel = { x: (e.screenX - dragVel.sx) / dt, y: (e.screenY - dragVel.sy) / dt, t, sx: e.screenX, sy: e.screenY };
    }
    if (!down || dragging) return;
    if (Math.hypot(e.screenX - down.x, e.screenY - down.y) > 6) {
      dragging = true;
      dragVel = { x: 0, y: 0, t: performance.now(), sx: e.screenX, sy: e.screenY };
      api.dragStart();
    }
  });
  const endPointer = (e) => {
    if (!down) return;
    const wasDragging = dragging;
    const quick = performance.now() - down.t < 450;
    const held = down.held;
    clearTimeout(holdTimer);
    down = null;
    dragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      /* ignora */
    }
    if (wasDragging) {
      const thrown = Math.hypot(dragVel.x, dragVel.y) > 1.6 && performance.now() - dragVel.t < 120;
      api.dragEnd();
      if (thrown) api.gesture('jogar');
    }
    // Clique rápido no pet: traz a Central para frente (carinho continua
    // no botão 🤚 e esfregando o mouse sobre ele) e ele reage; dois cliques: gira.
    else if (quick && !held && e.type === 'pointerup') {
      const now = performance.now();
      if (now - lastClickAt < 380) {
        lastClickAt = 0;
        api.gesture('duploClique');
      } else {
        lastClickAt = now;
        api.openApp(null);
        api.gesture('clique');
      }
    }
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('lostpointercapture', (e) => {
    if (dragging) endPointer(e);
  });

  // Resposta longa no modo de interação: a roda rola (ela assume a leitura); clique abre a conversa inteira.
  bubbleEl.addEventListener('wheel', () => {
    if (!bubbleEl.classList.contains('interativo')) return;
    bubbleEl.dataset.manual = '1';
    activity();
  }, { passive: true });
  bubbleEl.addEventListener('click', () => {
    if (!bubbleEl.classList.contains('interativo')) return;
    activity();
    api.openApp(null);
  });

  toolbarEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    activity();
    const a = btn.dataset.action;
    if (a === 'exit') api.exitInteraction();
    else if (a === 'chat') api.setChatOpen(!(state && state.chat));
    else api.interact(a);
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let text = chatInput.value.trim();
    if (!text) return;
    const list = matchingCommands();
    if (list.length && !list.some((c) => c.cmd === text.toLowerCase())) text = list[cmdSel].cmd;
    chatInput.value = '';
    cmdMenuEl.classList.add('hidden');
    sendChat(text);
  });
  chatInput.addEventListener('input', () => {
    activity();
    cmdSel = 0;
    renderCmdMenu();
  });
  chatInput.addEventListener('keydown', (e) => {
    if (cmdMenuEl.classList.contains('hidden')) return;
    const n = matchingCommands().length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      cmdSel = (cmdSel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      renderCmdMenu();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      chatInput.value = matchingCommands()[cmdSel].cmd;
      renderCmdMenu();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      cmdMenuEl.classList.add('hidden');
    }
  });
  cmdMenuEl.addEventListener('mousedown', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    e.preventDefault();
    chatInput.value = '';
    cmdMenuEl.classList.add('hidden');
    sendChat(li.dataset.cmd);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state && state.interaction) {
      e.preventDefault();
      api.exitInteraction();
    } else activity();
  });
}

// Silêncio absoluto: o JoJo não emite nenhum som (sem áudio no app).

// Exposto apenas para testes automatizados de renderização.
window.__jojoRenderer = {
  get state() {
    return state;
  },
  get anim() {
    return animator && animator.current ? animator.current.name : null;
  },
  get flags() {
    return lastAnimFlags;
  },
  get lastFrame() {
    return lastFrame;
  },
  get capture() {
    return captureLocal;
  },
  get mouseMode() {
    return mouseMode;
  },
  get mode() {
    return animator ? animator.mode : null;
  },
  get variant() {
    return animator && animator.current ? animator.current.variant : null;
  },
  get reduced() {
    return reduced;
  },
};

init();
