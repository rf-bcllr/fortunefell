import { cpSync, existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const beanOnly = args.includes('--feijoes');
const [reference, destination] = args.filter(arg => arg !== '--feijoes');
if (!reference || !destination) {
  throw new Error('Uso: node build150.mjs <fortune-fell-v149> <fortune-fell-v150> [--feijoes]');
}
const original = realpathSync(reference);
const output = resolve(destination);
if (basename(output) !== 'fortune-fell-v150' || output.startsWith(original + '/') ||
    (existsSync(output) && realpathSync(output) !== output)) {
  throw new Error('A saída precisa ser uma pasta isolada chamada fortune-fell-v150.');
}
const game = 'myriadd';
const script = 'jogo-d6ca5ca280fb.js';
let js = readFileSync(join(original, game, script), 'utf8');
let html = readFileSync(join(original, game, 'jogo.html'), 'utf8');
function replaceExact(text, before, after) {
  if (text.split(before).length !== 2) throw new Error('Âncora ausente ou duplicada: ' + before);
  return text.replace(before, () => after);
}
js = replaceExact(js, "entity.dead=true;setFlag('hollow_king_defeated');",
  "entity.dead=true;setFlag('hollow_king_defeated'); beans150.recordFall(entity);");
js = replaceExact(js,
  "        { label: TR('Voltar', 'Back'), act: openPauseMenu },\n      ], { sub: list.length ?",
  "        ...beans150.itemEntries(),\n        { label: TR('Voltar', 'Back'), act: openPauseMenu },\n      ], { sub: list.length || beans150.carrying() ?");
const end = js.match(/\n\}\)\(\);\s*$/)?.[0];
if (!end) throw new Error('Fechamento do bloco principal da v149 ausente.');
const beanModule = replaceExact(readFileSync(join(source, 'ui150.js'), 'utf8'),
  '__HARPA150_MP3__', readFileSync(join(source, 'ff150', 'harpa.mp3')).toString('base64'));
const jesterModule = beanOnly ? '' : readFileSync(join(source, 'bobo150.js'), 'utf8');
js = js.slice(0, -end.length) + '\n' + beanModule + '\n' + jesterModule + end;
html = replaceExact(html, 'jogo-d6ca5ca280fb.js?v=148', 'jogo-d6ca5ca280fb.js?v=150');
cpSync(original, output, { recursive: true });
cpSync(join(source, 'ff150'), join(output, game, 'ff150'), { recursive: true });
writeFileSync(join(output, game, script), js);
writeFileSync(join(output, game, 'jogo.html'), html);
console.log(join(output, game, 'jogo.html'));
