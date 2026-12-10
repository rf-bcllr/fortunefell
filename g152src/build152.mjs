import { cpSync, existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [source, target] = process.argv.slice(2);
if (!source || !target) throw Error('Uso: node build152.mjs <fortune-fell-v151> <fortune-fell-v152>');
const base = realpathSync(source);
const output = resolve(target);
if (basename(output) !== 'fortune-fell-v152' || output.startsWith(base+'/') ||
    (existsSync(output) && realpathSync(output) !== output)) {
  throw Error('Use uma pasta distinta chamada fortune-fell-v152.');
}

const jsPath = 'myriadd/jogo-d6ca5ca280fb.js';
const htmlPath = 'myriadd/jogo.html';
let js = readFileSync(join(base, jsPath), 'utf8');
let html = readFileSync(join(base, htmlPath), 'utf8');
function replaceExact(text, original, update) {
  if (text.split(original).length !== 2) throw Error('Âncora ausente ou repetida: ' + original);
  return text.replace(original, () => update);
}

js = replaceExact(js, `    const sx = speaker && (speaker.x + headOffset.x - Math.round(G.cam.x) - VIEW.x) * s;
    const feet = speaker && (speaker.y - Math.round(G.cam.y) - VIEW.y) * s;
    const head = feet - headOffset.y * s;
    const visible = speaker && sx > 0 && sx < width && feet > 0 && head < height - margin;`,
`    const anchor = Dlg.speechPresentation?.anchor;
    const sx = anchor ? anchor.x * width : speaker && (speaker.x + headOffset.x - Math.round(G.cam.x) - VIEW.x) * s;
    const feet = anchor ? anchor.feet * height : speaker && (speaker.y - Math.round(G.cam.y) - VIEW.y) * s;
    const head = anchor ? anchor.y * height : feet - headOffset.y * s;
    const visible = Boolean(anchor || speaker) && sx > 0 && sx < width && feet > 0 && head < height - margin;`);
js = replaceExact(js, `  Dlg.open = function (who, text, tone = 'normal') {\n    this._acc = 0;`,
`  Dlg.open = function (who, text, tone = 'normal', presentation = null) {
    this.speechPresentation = presentation;
    dialogue.classList.toggle('speech-on-art', Boolean(presentation?.anchor));
    this._acc = 0;`);
js = replaceExact(js, `    const cinematic = !!G.paint;
    const useSpeech = !!who && (cinematic || G.state === 'play');`,
`    const anchored = Boolean(presentation?.anchor);
    const cinematic = !!G.paint && !anchored;
    const useSpeech = !!who && (anchored || cinematic || G.state === 'play');`);
js = replaceExact(js, `    speaker = cinematic ? null : findSpeaker(who);`,
  `    speaker = cinematic || anchored ? null : findSpeaker(who);`);
js = replaceExact(js, `    if (speaker) frame = requestAnimationFrame(trackSpeech);\n    return wait;`,
  `    if (speaker || anchored) frame = requestAnimationFrame(trackSpeech);\n    return wait;`);
js = replaceExact(js, `    if (speaker) frame = requestAnimationFrame(trackSpeech);\n  }`,
  `    if (speaker || Dlg.speechPresentation?.anchor) frame = requestAnimationFrame(trackSpeech);\n  }`);
js = replaceExact(js, `    closeBeforeSpeech.call(this);`,
  `    const onClose = this.speechPresentation?.onClose;
    closeBeforeSpeech.call(this);
    this.speechPresentation = null;
    dialogue.classList.remove('speech-on-art');
    onClose?.();`);
js = replaceExact(js, `    const image=who==='idhri'?heroPortrait(G.rings):portrait(who,G.rings);\n    if(!image?.width)return;`,
  `    const image=Dlg.speechPresentation?.portrait ?? (who==='idhri'?heroPortrait(G.rings):portrait(who,G.rings));\n    if(!image?.width)return;`);

js = replaceExact(js, `    Menu.show('',[
      {label:showStats?TR('Ver escolhas','View choices'):TR('Ver estatísticas','View statistics'),icon:'x_compass',act:()=>page(!showStats)},
      {label:TR('Jogar novamente','Play again'),icon:'m_new',act:leave(startNew)},
      {label:TR('Voltar ao título','Back to title'),icon:'m_back',act:leave(openTitle)},
    ]);`, `    const choicesAction = {label:TR('Ver escolhas','View choices'),icon:'x_compass',act:()=>page(false)};
    const statsAction = {label:TR('Ver estatísticas','View statistics'),icon:'x_compass',act:()=>page(true)};
    const vaultAction = {label:TR('Ver epílogo','View epilogue'),icon:'x_star',act:()=>vaultEpilogue152(end,leave,()=>page(true))};
    Menu.show('',[
      ...(showStats ? [vaultAction,choicesAction] : [statsAction,{label:TR('Jogar novamente','Play again'),icon:'m_new',act:leave(startNew)}]),
      {label:TR('Voltar ao título','Back to title'),icon:'m_back',act:leave(openTitle)},
    ]);`);
const end = js.match(/\n\}\)\(\);\s*$/)?.[0];
if (!end) throw Error('Fechamento do módulo principal ausente.');
js = js.slice(0, -end.length) + '\n' + readFileSync(join(here, 'epilogo152.js'), 'utf8') + end;
html = replaceExact(html, '<script src="jogo-d6ca5ca280fb.js?v=151"></script>',
  '<link rel="stylesheet" href="ff152/epilogo.css?v=2">\n<script src="jogo-d6ca5ca280fb.js?v=152"></script>');

cpSync(base, output, { recursive: true });
cpSync(join(here, 'ff152'), join(output, 'myriadd/ff152'), { recursive: true });
writeFileSync(join(output, jsPath), js);
writeFileSync(join(output, htmlPath), html);
console.log(join(output, htmlPath));
