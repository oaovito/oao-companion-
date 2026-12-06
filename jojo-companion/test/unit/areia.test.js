// Areia na praia (pedido do João, 01/12/2026): o meme da praia com o JoJo, como easter egg raro,
// por conversa ou pelos eventos secretos, no máximo uma vez por semana (e o consolo também).
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeEnv, loadJSON, chatAdv } from './helpers.js';
import { Animator } from '../../src/renderer/shared/animator.js';
import {
  AREIA_MS, LIMITE_PARTICULAS, SEMANA_MS, MONTE_MAX, CHAO, poseAreia, vazao, monte, superficie, SimAreia, animacaoAreia,
  rigComAreia, pedidoAreia, semanaLivre, diasParaLiberar, TOTAL_GRAOS, FALAS_AREIA, FALA_SO_PRA_VOCE, AREIA_CAMERA_MS, cuDeAreia,
} from '../../src/core/areia.js';
import { normalizeText } from '../../src/core/dialogue/scripted-provider.js';
import { SEGREDOS } from '../../src/core/rpg/segredos.js';

const ANIMS = loadJSON('assets/animations/jojo.animations.json');
const RIG = loadJSON('assets/character/jojo.rig.json');
const S = AREIA_MS / 1000;

test('animação gravada no JSON: 8–12 s, 30 quadros por segundo, vira de costas e volta de frente', () => {
  const A = ANIMS.animations.areia;
  assert.deepEqual(A, animacaoAreia(), 'rode node scripts/areia-anim.mjs');
  assert.ok(AREIA_MS >= 8000 && AREIA_MS <= 12000);
  assert.equal(A.stepFps, 30);
  assert.ok('areiando' in ANIMS.channels && 'areiaT' in ANIMS.channels);
  const at = (s) => { const a = new Animator(ANIMS); a.play('areia', 0, { restart: true }); return a.sample(s * 1000 + 1).pose; };
  assert.ok(at(0.1).areiando < 0.5, 'começa de frente');
  assert.ok(Math.min(...[0.27, 0.28, 0.29, 0.3, 0.31].map((x) => at(x).squashX)) < 0.2, 'achata para virar');
  assert.ok(at(1).areiando >= 0.5 && at(10).areiando >= 0.5, 'de costas no meio');
  assert.ok(at(S - 0.05).areiando < 0.5, 'termina de frente');
  assert.ok(Math.abs(at(5).areiaT - 5 / S) < 0.01, 'relógio da cena anda junto');
});

test('sequência do meme: olha para os lados, faz força, "pff", jorra, alívio e cara de nada aconteceu', () => {
  const p = (s) => poseAreia(s);
  assert.ok(p(1.4).agach > 0.9 && p(1.4).bermuda > 0.95, 'agachado com a bermuda arriada');
  assert.ok(p(1.7).cab <= -0.95 && p(2.6).cab >= 0.95, 'espia pelo ombro esquerdo e pelo direito');
  assert.ok(p(1.5).pupX < -0.8 && p(1.9).pupX > 0.5, 'os olhos correm de um lado para o outro');
  assert.ok(p(4.2).aperto > 0.5 && p(4.2).cerra > 0.5 && p(4.4).vermelho > 0.6 && p(4.3).veia > 0.5, 'força: olho espremido, dentes trincados, vermelho e veia');
  assert.ok(p(4.2).treme > 0.5 && p(4.2).suor > 0.5, 'treme e sua');
  assert.ok(vazao(4.55) > 0 && vazao(5.0) === 0, 'o "pff" de nada e a pausa');
  assert.ok(vazao(5.4) < vazao(6.0) && vazao(6.0) < vazao(7.0), 'o fluxo aumenta aos poucos');
  assert.ok(p(7).boca > 0.9 && p(7).arregala > 1.2, 'grito de olho arregalado no dilúvio');
  assert.ok(p(9.4).feliz > 0.5 && p(9.4).ah > 0.5, 'alívio absoluto');
  assert.ok(p(10.5).cam > 0.95 && p(10.5).palp > 0.4 && p(10.5).reto > 0.5, 'olha para a câmera, pálpebra baixa, boca reta');
  assert.equal(p(S).agach, 0);
  assert.equal(p(S).bermuda, 0, 'bermuda de volta no lugar');
  assert.equal(p(S).vermelho, 0);
});

test('montanha absurda: cresce até levantar o JoJo e escorre toda de volta no fim', () => {
  assert.ok(TOTAL_GRAOS() > 2000);
  const m = monte(9.5);
  assert.ok(m.h >= MONTE_MAX * 0.95 && m.w > 180, `montanha ${m.h} x ${m.w}`);
  assert.ok(m.lift > 60, 'a areia o levanta do chão');
  let ant = 0;
  for (let s = 5.2; s <= 9.2; s += 0.1) { const h = monte(s).h; assert.ok(h >= ant - 1e-9, 'só cresce enquanto sai'); ant = h; }
  assert.equal(monte(S).h, 0);
  assert.equal(monte(S).lift, 0);
  assert.equal(superficie(90, monte(S)), CHAO);
  // A superfície fica acima do chão dentro da montanha e no chão fora dela.
  assert.ok(superficie(90, m) < CHAO - 80 && superficie(90 + m.w + 1, m) === CHAO);
});

test('grãos: determinísticos, com teto de vivos e nenhum resíduo no fim', () => {
  const a = new SimAreia(), b = new SimAreia();
  let max = 0;
  for (let s = 0; s <= S; s += 1 / 30) { a.avancar(s); max = Math.max(max, a.vivos); }
  assert.ok(max > 200 && max <= LIMITE_PARTICULAS, `vivos no pico: ${max}`);
  assert.equal(a.vivos, 0, 'nada voando nem parado depois do fim');
  let vistos = 0;
  a.cadaGrao(() => { vistos++; });
  assert.equal(vistos, 0);
  // De uma vez só ou quadro a quadro: o mesmo resultado (o GIF e a tela mostram a mesma coisa).
  b.avancar(7.3);
  const c = new SimAreia();
  for (let s = 0; s <= 7.3; s += 1 / 60) c.avancar(s);
  c.avancar(7.3);
  const lista = (sim) => { const o = []; sim.cadaGrao((x, y, t) => o.push(Math.round(x * 100), Math.round(y * 100), t)); return o.join(','); };
  assert.equal(lista(b), lista(c));
  // Voltar no tempo recomeça do zero (outra vez a cena).
  b.avancar(2);
  assert.equal(b.vivos, 0);
  // Teto menor (computador fraco): respeitado.
  const fraco = new SimAreia({ limite: 120 });
  for (let s = 5; s <= 8; s += 1 / 30) { fraco.avancar(s); assert.ok(fraco.vivos <= 120); }
  // Soltar libera a memória.
  fraco.liberar();
  assert.equal(fraco.st.length, 0);
});

test('grãos não ficam presos debaixo da areia nem fogem para longe', () => {
  const sim = new SimAreia();
  for (let s = 5; s <= 9; s += 1 / 30) {
    sim.avancar(s);
    const m = monte(sim.t);
    sim.cadaGrao((x, y, tam, tom, alfa, fase) => {
      assert.ok(Math.abs(x - 90) < 260, `grão longe demais: ${x}`);
      if (fase !== 0) assert.ok(y <= Math.min(CHAO, superficie(x, m)) + 0.01, 'grão parado em cima da areia');
    });
  }
});

test('rig: cópia que esconde o JoJo de frente durante a cena, sem tocar no arquivo', () => {
  const antes = JSON.stringify(RIG);
  const r = rigComAreia(RIG);
  assert.equal(JSON.stringify(RIG), antes);
  assert.ok(r.groups.every((g) => [].concat(g.hideIf).includes('areiando')));
  assert.equal(rigComAreia(r), r, 'não aplica duas vezes');
});

test('conversa: frases do meme disparam; conversa normal sobre praia e areia não', () => {
  const sim = ['faz o meme da areia', 'jojo caga areia', 'solta a areia', 'areia saindo do cu', 'meme da praia', 'cu cheio de areia', 'Faz o sand meme', 'ampulheta humana'];
  const nao = ['vou na praia amanhã', 'a areia da praia tá quente', 'comprei um castelo de areia', 'areia movediça é perigosa', 'meu cu tá doendo'];
  for (const t of sim) assert.ok(pedidoAreia(normalizeText(t)), t);
  for (const t of nao) assert.ok(!pedidoAreia(normalizeText(t)), t);
});

test('semana corrida: uma vez a cada 7 dias', () => {
  const t0 = Date.UTC(2026, 11, 1);
  assert.ok(semanaLivre(0, t0));
  assert.ok(!semanaLivre(t0, t0 + SEMANA_MS - 1));
  assert.ok(semanaLivre(t0, t0 + SEMANA_MS));
  assert.equal(diasParaLiberar(t0, t0 + 86400e3), 6);
  assert.equal(diasParaLiberar(t0, t0 + SEMANA_MS), 0);
});

function started() {
  const e = makeEnv({ settings: { speechFrequency: 'off' }, profile: { lembreteComida: { ativo: false }, lembreteTreino: { ativo: false } } });
  e.companion.start();
  e.clock.advance(3000);
  return e;
}

test('companion: pedido pela conversa toca, fala no fim e não repete na mesma semana', async () => {
  const e = started();
  try {
    const c = e.companion;
    let hoje = new Date(2026, 11, 1, 15, 0);
    c.dateNow = () => hoje;
    const r = await chatAdv(e, 'jojo, faz o meme da areia');
    assert.equal(r.intent, 'areia');
    assert.equal(c.behavior.state, 'areia');
    assert.equal(c.progress.st.areia.vezes, 1);
    const falas = [];
    const say = c.say.bind(c);
    c.say = (t, ...rest) => { falas.push(t); return say(t, ...rest); };
    e.clock.advance(AREIA_MS + 800);
    assert.notEqual(c.behavior.state, 'areia', 'volta ao normal');
    assert.ok(falas.some((f) => FALAS_AREIA.some((x) => f.startsWith(x.split('{')[0].slice(0, 10)))), 'fala seca no fim');
    // Mesma semana: recusa com os dias que faltam, sem tocar.
    hoje = new Date(2026, 11, 3, 15, 0);
    const r2 = await chatAdv(e, 'caga areia de novo');
    assert.notEqual(c.behavior.state, 'areia');
    assert.match(r2.text, /5 dias/);
    // Uma semana depois: de novo.
    hoje = new Date(2026, 11, 8, 15, 0);
    await chatAdv(e, 'solta a areia');
    assert.equal(c.behavior.state, 'areia');
    assert.equal(c.progress.st.areia.vezes, 2);
  } finally {
    e.companion.stop();
  }
});

test('companion: "cu de areia" toca sempre, fora da cota da semana, com "Essa foi só pra você." no balão', async () => {
  const e = started();
  try {
    const c = e.companion;
    const hoje = new Date(2026, 11, 1, 15, 0);
    c.dateNow = () => hoje;
    assert.ok(cuDeAreia(normalizeText('Cu de areia!')) && pedidoAreia(normalizeText('cu de areia')));
    // Gasta a vez da semana antes: o pedido dela toca mesmo assim.
    await chatAdv(e, 'faz o meme da areia');
    e.clock.advance(AREIA_MS + 800);
    const ultima = c.progress.st.areia.ultimaVez;
    const falas = [];
    const say = c.say.bind(c);
    c.say = (t, ...rest) => { falas.push(t); return say(t, ...rest); };
    const r = await chatAdv(e, 'cu de areia');
    assert.equal(r.intent, 'areia');
    assert.equal(r.text, FALA_SO_PRA_VOCE);
    assert.equal(c.behavior.state, 'areia');
    assert.equal(c.progress.st.areia.vezes, 1, 'não gasta a vez da semana');
    assert.equal(c.progress.st.areia.ultimaVez, ultima);
    const inicio = c.behavior.cur.since;
    e.clock.advance(inicio + AREIA_CAMERA_MS - 100 - e.clock.now());
    assert.ok(!falas.includes(FALA_SO_PRA_VOCE), 'balão só quando olha para a câmera');
    e.clock.advance(200);
    assert.ok(falas.includes(FALA_SO_PRA_VOCE));
    e.clock.advance(AREIA_MS);
    assert.ok(!falas.some((f) => FALAS_AREIA.includes(f)), 'sem a fala seca do fim');
    // De novo no mesmo dia: toca de novo.
    await chatAdv(e, 'cu de areia');
    assert.equal(c.behavior.state, 'areia');
    assert.equal(c.progress.st.areia.pedidas, 2);
    e.clock.advance(AREIA_MS + 800);
    // Modo Trabalho manda.
    c.startWork();
    const r2 = await chatAdv(e, 'cu de areia');
    assert.notEqual(c.behavior.state, 'areia');
    assert.notEqual(r2.text, FALA_SO_PRA_VOCE);
    c.endWork();
  } finally {
    e.companion.stop();
  }
});

test('companion: Modo Trabalho, foco e tela cheia não deixam; e não gastam a vez da semana', async () => {
  const e = started();
  try {
    const c = e.companion;
    c.startWork();
    assert.equal(c.areiaNaPraia().motivo, 'agora');
    c.endWork();
    c.startFocus(25, 'estudo');
    assert.equal(c.areiaNaPraia().motivo, 'agora');
    assert.equal(c.areiaLivre(), false);
    c._endFocus(false);
    c.setFullscreenDisplays([String(c._currentDisplay().id)]);
    assert.equal(c.areiaNaPraia().ok, false);
    c.setFullscreenDisplays([]);
    assert.equal(c.progress.st.areia?.vezes || 0, 0);
    assert.equal(c.areiaLivre(), true);
  } finally {
    e.companion.stop();
  }
});

test('companion: interrompida (Modo Trabalho no meio) para na hora e não fala depois', () => {
  const e = started();
  try {
    const c = e.companion;
    const falas = [];
    let depois = 0;
    assert.ok(c.areiaNaPraia({ depois: () => { depois++; } }).ok);
    e.clock.advance(4000);
    c.say = (t) => { falas.push(t); return true; };
    c.startWork();
    assert.equal(c.behavior.state, 'meditate', 'corta na hora');
    e.clock.advance(AREIA_MS);
    assert.equal(depois, 0);
    assert.ok(!falas.some((f) => FALAS_AREIA.some((x) => f === x)));
  } finally {
    e.companion.stop();
  }
});

test('consolo na cabeça: no máximo uma vez a cada 7 dias, inclusive pelo /anim', () => {
  const e = started();
  try {
    const c = e.companion;
    c.rng = () => 0;
    // Domingo 20h: entrega; segunda (outra semana do calendário) ainda não: precisa de 7 dias.
    const dom = new Date(2026, 10, 1, 20, 0);
    assert.equal(c.checkWeeklyDildo(dom), true);
    e.clock.advance(7000);
    const seg = new Date(2026, 10, 2, 20, 0);
    assert.equal(c.checkWeeklyDildo(seg), false, 'dois dias seguidos não');
    c.dateNow = () => new Date(2026, 10, 4, 12, 0);
    const r = c.runCommand('anim', null, '/anim consolo');
    assert.notEqual(c.behavior.state, 'dildo');
    assert.match(r.text, /dias/);
    // Sete dias depois: de novo.
    assert.equal(c.checkWeeklyDildo(new Date(2026, 10, 8, 20, 0)), true);
    assert.equal(c.progress.st.dildo.vezes, 2);
  } finally {
    e.companion.stop();
  }
});

test('evento secreto: só elegível quando a areia pode tocar', async () => {
  const s = SEGREDOS.find((x) => x.id === 'areiaNaPraia');
  assert.ok(s && s.estado === 'areia' && s.cd >= 168 && s.chance <= 0.02, 'raro, uma vez por semana');
  const { Rpg } = await import('../../src/core/rpg/motor.js');
  const rpg = new Rpg({ rng: () => 0 });
  assert.ok(!rpg.elegiveis({}).some((x) => x.id === 'areiaNaPraia'));
  assert.ok(rpg.elegiveis({ livres: ['areia'] }).some((x) => x.id === 'areiaNaPraia'));
});

test('client do LoL (pedido do João, 06/12): cu de areia mesmo no foco, fora da cota, e depois fecha', () => {
  const e = started();
  try {
    const c = e.companion;
    c.dateNow = () => new Date('2026-12-06T18:00:00-03:00'); // dentro do período temporário
    c.startFocus(25, 'estudo');
    let fechou = 0;
    const antes = c.progress.st.areia?.ultimaVez;
    assert.equal(c.lolClienteAbriu(() => { fechou++; }), true);
    assert.equal(c.behavior.state, 'areia', 'toca no modo foco');
    assert.equal(c.progress.st.areia.ultimaVez, antes, 'não gasta a vez da semana');
    assert.equal(c.lolClienteAbriu(() => { fechou++; }), false, 'uma vez por abertura');
    c.onForeground({ lol: true });
    assert.equal(c.lolLeaving, undefined, 'sem a saída emburrada por cima da cena');
    e.clock.advance(AREIA_MS - 500);
    assert.equal(fechou, 0, 'espera a cena acabar');
    e.clock.advance(1200);
    assert.equal(fechou, 1, 'fecha por completo depois da cena');
  } finally {
    e.companion.stop();
  }
});

test('client do LoL: Modo Trabalho não toca a cena, mas fecha igual', () => {
  const e = started();
  try {
    const c = e.companion;
    c.dateNow = () => new Date('2026-12-06T18:00:00-03:00');
    c.startWork();
    let fechou = 0;
    assert.equal(c.lolClienteAbriu(() => { fechou++; }), false);
    assert.notEqual(c.behavior.state, 'areia');
    e.clock.advance(400);
    assert.equal(fechou, 1);
  } finally {
    e.companion.stop();
  }
});

test('client do LoL: temporário até o fim de janeiro de 2027, depois volta o mau humor antigo', async () => {
  const { lolClienteTemporario, LOL_CLIENTE_ATE } = await import('../../src/core/companion.js');
  assert.equal(lolClienteTemporario(new Date('2027-01-31T23:59:00-03:00')), true);
  assert.equal(lolClienteTemporario(new Date('2027-02-01T00:00:00-03:00')), false);
  assert.equal(LOL_CLIENTE_ATE, Date.parse('2027-02-01T00:00:00-03:00'));
  const e = started();
  try {
    const c = e.companion;
    c.dateNow = () => new Date('2027-02-02T15:00:00-03:00');
    let fechou = 0;
    assert.equal(c.lolClienteAbriu(() => { fechou++; }), false);
    e.clock.advance(AREIA_MS + 1000);
    assert.equal(fechou, 0, 'não fecha mais');
    assert.notEqual(c.behavior.state, 'areia');
    c.onForeground({ lol: true });
    assert.equal(c.lolLeaving, true, 'volta a sair emburrado como antes');
  } finally {
    e.companion.stop();
  }
});
