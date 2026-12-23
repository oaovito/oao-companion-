// Mede só a animação da areia na praia, ou as que casarem com a expressão passada (ex.: '^cat_(pensando|pesquisando|transcendeu)') (montanha, jato e grãos inclusos) (mesma página de scripts/icon-page/room.html) e junta o resultado em assets/animations/jojo.room.json,
// sem refazer as outras medidas. A regeneração completa continua sendo
// scripts/anim-room.mjs (Windows), que já inclui a areia.
//   CHROMIUM=/caminho/do/chromium node scripts/anim-room-areia.mjs [expressão]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { montarAnimacoes } from '../src/core/conjunto-animacoes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const exe = process.env.CHROMIUM || ['/opt/pw-browsers/chromium/chrome-linux64/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'].find((p) => fs.existsSync(p));
const mime = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT)) { r.writeHead(403); r.end(); return; }
  let buf; try { buf = fs.readFileSync(f); } catch { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); r.end(buf);
});
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${srv.address().port}/scripts/icon-page/room.html`);
await page.waitForFunction(() => window.ready);
// O conjunto que o app toca (com originalidade e limite das pernas).
const anim = montarAnimacoes(read);
const so = process.argv[2] || '^areia$';
const res = await page.evaluate(([r, a, f]) => window.measure(r, a, { foods: [] }, null, { so: f }), [read('assets/character/jojo.rig.json'), anim, so]);
await browser.close(); srv.close();

const roomFile = path.join(ROOT, 'assets/animations/jojo.room.json');
const room = read('assets/animations/jojo.room.json');
const max = (a, b) => ({ l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) });
for (const [nome, m] of Object.entries(res.anims)) {
  room.anims[nome] = m;
  // Com visual vestido: o que o visual acrescenta ao repouso, somado ao movimento da animação.
  if (room.animsVisual?.idle && room.anims.idle) {
    const extra = Object.fromEntries(['l', 't', 'r', 'b'].map((k) => [k, Math.max(0, room.animsVisual.idle[k] - room.anims.idle[k])]));
    room.animsVisual[nome] = max(m, Object.fromEntries(['l', 't', 'r', 'b'].map((k) => [k, m[k] + extra[k]])));
  }
}
fs.writeFileSync(roomFile, JSON.stringify(room, null, 1) + '\n');
console.log(`Medido (${so}): ${Object.keys(res.anims).length} animação(ões).`);
