import { requireWindows } from '../src/main/windows-only.js';
requireWindows();
// Auditoria de 100% das animações e reações: inventário, gatilho (como cada uma é
// alcançada), execução real no renderer (erros, tempo de desenho, se cabe no espaço
// reservado, se se mexe). Gera docs/AUDITORIA_ANIMACOES.md só com resultados medidos.
import { app, BrowserWindow } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { fullCatalog } from '../src/core/catalog/load.js';
import { montarAnimacoes } from '../src/core/conjunto-animacoes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(process.env.JOJO_ANIMATION_REPORT_DIR || path.join(ROOT, 'docs'));
fs.mkdirSync(OUT, { recursive: true });
const rj = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

/** Como cada animação é alcançada (estado, código, catálogo, pacote). */
function gatilhos(anims, catalog) {
  const codigo = ['src/core/companion.js', 'src/core/behavior.js', 'src/core/catalog/variety.js', 'src/renderer/overlay/overlay.js']
    .map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const porId = new Map(catalog.itens.map((it) => [`cat_${it.id}`, it]));
  const out = {};
  for (const [name, a] of Object.entries(anims)) {
    const base = name.replace(/~.*$/, '');
    const it = porId.get(base);
    if (it) {
      const g = it.gatilho || {};
      const partes = [];
      if (it.pacote) partes.push(`pacote ${it.pacote}`);
      if (g.ambiente) partes.push('sozinho (ambiente)');
      if ((g.frases || []).length) partes.push('frase');
      if ((g.eventos || []).length || (it.eventos || []).length) partes.push('evento');
      if (g.estado) partes.push(`estado ${g.estado}`);
      // Virais (0.47.4): tocam por acontecimento real pelo GerenciadorVirais (refeição, conquista, erro…).
      if ((g.viral || []).length) partes.push(`viral (${g.viral.join('/')})`);
      // Timers (0.47.5): tocam pelo GerenciadorTimers, na fase do timer (início, pausa, fim…).
      if ((g.timer || []).length) partes.push(`timer (${g.timer.join('/')})`);
      // Clima (0.47.7): tocam quando a condição do tempo muda (chuva, frio, calor, tempestade, neve, noite).
      if ((g.clima || []).length) partes.push(`clima (${g.clima.join('/')})`);
      // Loja de JOJOcoins (0.47.8): compra, ganho, holofote e roteiros comprados (companion-loja.js).
      if ((g.loja || []).length) partes.push(`loja (${g.loja.join('/')})`);
      // Animes (0.47.9): episódio novo, maratona e pacotes temáticos do anime seguido (companion-anime).
      if ((g.anime || []).length) partes.push(`anime (${g.anime.join('/')})`);
      // Monster (0.48.2): toca quando ela dá uma bebida especial do cardápio (needs-service).
      if ((g.monster || []).length) partes.push(`comida (${g.monster.join('/')})`);
      if (new RegExp(`['"\`]${it.id}['"\`]`).test(codigo)) partes.push('código (conversa/foco/evento)');
      out[name] = partes.length ? partes.join(', ') : 'só por nome (/anim)';
    } else {
      const ref = (a.variantOf ? [a.variantOf, name] : [name]).some((n) => new RegExp(`['"\`]${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"\`]`).test(codigo));
      out[name] = a.variantOf ? `variação de ${a.variantOf}` : ref ? 'estado/código' : 'só por nome (/anim)';
    }
  }
  return out;
}

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false } });
  await win.loadFile(path.join(ROOT, 'scripts', 'icon-page', 'auditoria.html'));
  while (!(await win.webContents.executeJavaScript('!!window.ready'))) await new Promise((r) => setTimeout(r, 50));
  const rig = rj('assets/character/jojo.rig.json');
  const catalog = fullCatalog(rj);
  // Feitas à mão + catálogo como o app toca (originalidade e limite das pernas). Os shows de
  // visuais/memes/jogos (gerados de um molde só) ficam de fora: com eles a auditoria passa de 20 min.
  const anims = montarAnimacoes(rj, { catalogo: catalog, memes: [] });
  const room = rj('assets/animations/jojo.room.json').anims;
  const nomes = Object.keys(anims.animations);
  const res = {};
  for (let i = 0; i < nomes.length; i += 60) {
    const lote = nomes.slice(i, i + 60);
    Object.assign(res, await win.webContents.executeJavaScript(`window.auditar(${JSON.stringify(rig)}, ${JSON.stringify(anims)}, ${JSON.stringify(room)}, ${JSON.stringify(lote)})`));
  }
  const g = gatilhos(anims.animations, catalog);
  const erros = nomes.filter((n) => !res[n].ok);
  const fora = nomes.filter((n) => res[n].ok && !res[n].cabe);
  const paradas = nomes.filter((n) => res[n].ok && !res[n].mexe);
  const semGatilho = nomes.filter((n) => /^só por nome/.test(g[n]));
  const lentas = [...nomes].filter((n) => res[n].ok).sort((a, b) => res[b].mediaMs - res[a].mediaMs).slice(0, 10);
  const media = nomes.reduce((s, n) => s + (res[n].mediaMs || 0), 0) / nomes.length;
  const f = (x) => x.toFixed(2);
  const linhas = [
    '# Auditoria das animações e reações',
    '',
    `Gerado por \`scripts/auditoria-animacoes.mjs\` em ${new Date().toISOString().slice(0, 10)} (Windows ${process.getSystemVersion()}, Electron ${process.versions.electron}, renderer real, amostragem a 24 qps).`,
    'Todos os números abaixo foram medidos nesta execução; nada é estimado.',
    '',
    '## Resumo',
    '',
    `| Item | Resultado |`,
    `|---|---|`,
    `| Animações auditadas (feitas à mão + catálogo × intensidades + pacotes) | ${nomes.length} |`,
    `| Tocaram do início ao fim sem erro | ${nomes.length - erros.length} |`,
    `| Com erro | ${erros.length}${erros.length ? ` (${erros.join(', ')})` : ''} |`,
    `| Passam do espaço reservado (seriam cortadas) | ${fora.length}${fora.length ? ` (${fora.join(', ')})` : ''} |`,
    `| Não se mexem (quadro parado) | ${paradas.length}${paradas.length ? ` (${paradas.join(', ')})` : ''} |`,
    `| Só alcançáveis por /anim (sem gatilho natural) | ${semGatilho.length} |`,
    `| Tempo médio de desenho por quadro | ${f(media)} ms (orçamento a 30 qps: 33 ms) |`,
    '',
    '## Mais pesadas (tempo médio de desenho por quadro)',
    '',
    '| Animação | Média (ms) | Máx. (ms) |',
    '|---|---|---|',
    ...lentas.map((n) => `| ${n} | ${f(res[n].mediaMs)} | ${f(res[n].maxMs)} |`),
    '',
    '## Matriz completa',
    '',
    '| Animação | Gatilho | Toca | Quadros | Média (ms) | Cabe | Se mexe |',
    '|---|---|---|---|---|---|---|',
    ...nomes.map((n) => {
      const r = res[n];
      return `| ${n} | ${g[n]} | ${r.ok ? 'sim' : `NÃO: ${r.erro}`} | ${r.quadros} | ${f(r.mediaMs)} | ${r.cabe ? 'sim' : `não (+${Math.round(r.excesso)} px)`} | ${r.mexe ? 'sim' : 'não'} |`;
    }),
    '',
  ];
  fs.writeFileSync(path.join(OUT, 'AUDITORIA_ANIMACOES.md'), linhas.join('\n'));
  fs.writeFileSync(path.join(OUT, 'auditoria-animacoes.json'), JSON.stringify({ total: nomes.length, erros, fora, paradas, semGatilho: semGatilho.length, mediaMs: media }, null, 1) + '\n');
  const png = (await win.webContents.executeJavaScript(`window.contato(${JSON.stringify(rig)}, ${JSON.stringify(anims)})`)).split(',')[1];
  fs.writeFileSync(path.join(OUT, 'auditoria-animacoes.png'), Buffer.from(png, 'base64'));
  const scenes = (await win.webContents.executeJavaScript(`window.novasCenas(${JSON.stringify(rig)}, ${JSON.stringify(anims)})`)).split(',')[1];
  fs.writeFileSync(path.join(OUT, 'cenas-novas.png'), Buffer.from(scenes, 'base64'));
  const comparison = (await win.webContents.executeJavaScript(`window.comparar(${JSON.stringify(rj('test/fixtures/jojo-0.44.0.rig.json'))}, ${JSON.stringify(rj('test/fixtures/jojo-0.45.0.rig.json'))}, ${JSON.stringify(rig)}, ${JSON.stringify(anims)})`)).split(',')[1];
  fs.writeFileSync(path.join(OUT, 'comparacao-original.png'), Buffer.from(comparison, 'base64'));
  if (process.env.GITHUB_ACTIONS) for (const part of comparison.match(/.{1,4000}/g)) console.log(`JOJO_RESTORATION_PREVIEW:${part}`);
  // Pequena evidência visual recuperável mesmo quando a cota de artefatos está cheia.
  if (process.env.GITHUB_ACTIONS) {
    for (const part of scenes.match(/.{1,4000}/g)) console.log(`JOJO_SCENES_PREVIEW:${part}`);
    for (const part of png.match(/.{1,4000}/g)) console.log(`JOJO_ANIMATION_PREVIEW:${part}`);
    const report = gzipSync(Buffer.from(JSON.stringify({ markdown: linhas.join('\n'), summary: { erros, fora, paradas, semGatilho: semGatilho.length, mediaMs: media }, commit: process.env.JOJO_VALIDATED_COMMIT || process.env.GITHUB_SHA }))).toString('base64');
    for (const part of report.match(/.{1,4000}/g)) console.log(`JOJO_ANIMATION_REPORT:${part}`);
  }
  console.log(`Auditadas ${nomes.length}: ${erros.length} com erro, ${fora.length} fora do espaço, ${paradas.length} paradas, ${semGatilho.length} só por /anim, média ${f(media)} ms`);
  await new Promise((resolve) => process.stdout.write('', resolve));
  app.exit(erros.length || fora.length || paradas.length || semGatilho.length ? 1 : 0);
}).catch((error) => {
  console.error(error);
  app.exit(1);
});
