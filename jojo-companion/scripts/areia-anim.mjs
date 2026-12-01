// Grava a animação "areia" (areia na praia) em assets/animations/jojo.animations.json, a partir
// de src/core/areia.js. Insere os canais novos e o bloco sem reformatar o resto do arquivo.
//   node scripts/areia-anim.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { animacaoAreia } from '../src/core/areia.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arq = path.join(ROOT, 'assets/animations/jojo.animations.json');
let txt = fs.readFileSync(arq, 'utf8');
const nova = animacaoAreia();
const canais = JSON.parse(txt).channels;
const faltam = ['areiando', 'areiaT'].filter((ch) => !(ch in canais));
if (faltam.length) {
  // Depois do último canal (fim do bloco "channels", antes de "poses").
  const marca = '\n  },\n  "poses": {';
  const i = txt.indexOf(marca);
  if (i < 0) throw new Error('fim dos canais não encontrado');
  txt = `${txt.slice(0, i)},\n${faltam.map((ch) => `    "${ch}": 0`).join(',\n')}${txt.slice(i)}`;
  fs.writeFileSync(arq, txt);
  console.log(`areia: ${faltam.length} canais novos`);
}
const atual = JSON.parse(txt).animations.areia;
if (atual && JSON.stringify(atual) === JSON.stringify(nova)) {
  console.log('areia: já atualizada');
} else {
  if (atual) {
    const i = txt.indexOf('    "areia": {');
    const j = txt.indexOf('    "dildo": {', i);
    if (i < 0 || j < 0) throw new Error('bloco areia fora do lugar esperado');
    txt = txt.slice(0, i) + txt.slice(j);
  }
  const bloco = JSON.stringify(nova, null, 2).split('\n').map((l, k) => (k ? `    ${l}` : l)).join('\n');
  const marca = '    "dildo": {';
  if (!txt.includes(marca)) throw new Error('animação dildo não encontrada');
  txt = txt.replace(marca, `    "areia": ${bloco},\n${marca}`);
  JSON.parse(txt);
  fs.writeFileSync(arq, txt);
  console.log('areia: gravada');
}
