import { cpSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [source,destination]=process.argv.slice(2);
if(!source||!destination) throw Error('Uso: node build154.mjs <fortune-fell-v153> <destino/fortune-fell-v154>');
const base=realpathSync(source), target=resolve(destination), own=dirname(fileURLToPath(import.meta.url));
if(target.startsWith(base+'/')||basename(target)!=='fortune-fell-v154') throw Error('Escolha uma pasta separada chamada fortune-fell-v154.');
const runtime='myriadd/jogo-d6ca5ca280fb.js', entry='myriadd/jogo.html';
let code=readFileSync(join(base,runtime),'utf8'), html=readFileSync(join(base,entry),'utf8');
function replace(text,before,after){
  if(text.split(before).length!==2) throw Error(`Âncora incompatível: ${before}`);
  return text.replace(before,()=>after);
}
function edit(before,after){ code=replace(code,before,after); }

edit("ART_PNG.ercula_idle = 'ff153/erculla-idle.png';", "ART_PNG.ercula_idle = 'ff154/erculla-idle.png';");
edit('const VAULT_TORCHES = [[184, 133], [211, 133]];', 'const VAULT_TORCHES = [[259, 120], [301.5, 120]];');
edit('base = VAULT_FLOOR()-8, cx = G.cam.x;', 'base = VAULT_FLOOR()-3, cx = G.cam.x;');
edit('  if (G.player) { drawPlayer(x, G.player); drawWaterContact(x,G.map,c,G.player); }',
`  if (G.player) {
    x.save();
    if (G.map.id === 'vault') x.translate(0, VAULT_PROP_INSET);
    drawPlayer(x, G.player);
    x.restore();
    drawWaterContact(x,G.map,c,G.player);
  }`);
edit('// A sala nova já tem o altar pintado no nicho: no cofre, só o arco flutua sobre ele.',
  '// O arco repousa sobre a superfície do pedestal pintado.');
edit(`          const bow = Art.get('bow_detail'), bob = Math.round(Math.sin(G.tick * .05) * 2);
          if (bow) ctx.drawImage(bow, Math.round(this.x - G.cam.x - bow.width / 4), VAULT_FLOOR() - 15 - bow.height / 2 + bob, bow.width / 2, bow.height / 2);`,
`          const bow = Art.get('bow_detail');
          if (!bow) return;
          const alpha = FA_bounds(bow), top = 142;
          const left = this.x - (alpha.x + alpha.w / 2) / 2;
          ctx.drawImage(bow, left - G.cam.x, top - G.cam.y - (alpha.y + alpha.h) / 2, bow.width / 2, bow.height / 2);`);
edit("moveVaultProp153('beanGoose150',390,147);","moveVaultProp153('beanGoose150',386,146);");
edit("onShelf('vault153_eggs',Math.min(5,eggs),422,147);","onShelf('vault153_eggs',Math.min(5,eggs),416,146);");
edit("const palaceRoomBefore153=palaceRoomPlate;",
`ART_PNG.vault153_eggs='ff154/ovos-cofre.png';
ART_PNG.vault154_dark='ff154/sala-cofre-apagada.webp';
ASSET_SPEC.vault154_dark={...ASSET_SPEC.vault153_room};
const palaceRoomBefore153=palaceRoomPlate;`);
edit("palaceRoomPlate=function(id){return id==='vault'&&Art.get('vault153_room')?'vault153_room':palaceRoomBefore153(id);};",
`palaceRoomPlate=function(id){
  if(id==='vault'){
    const key=flag('hasBow')?'vault154_dark':'vault153_room';
    if(Art.get(key)) return key;
  }
  return palaceRoomBefore153(id);
};`);

edit("        this.bus = this.ctx.createGain(); this.bus.gain.value = 1; this.bus.connect(this.gain);",
`        this.musicOutput = this.ctx.createGain(); this.musicOutput.connect(this.gain);
        this.bus = this.ctx.createGain(); this.bus.gain.value = 1; this.bus.connect(this.musicOutput);`);
const start=code.indexOf('  let harpBuffer, harpVoice, harpGain, harpRequest=0;');
const end=code.indexOf('  function* harpMemory(q)',start+1);
if(start<0||end<0) throw Error('Trecho da harpa ausente.');
code=code.slice(0,start)+readFileSync(join(own,'harpa154.js'),'utf8')+'\n'+code.slice(end);
edit('    const motes=G.paintMotes, song=Snd.want??Snd.song;', '    const motes=G.paintMotes;');
edit('    Snd.music(null);\n    playHarp();','    playHarp();');
edit('    G.paintMotes=motes;\n    Snd.music(song);','    G.paintMotes=motes;');
edit('  const previousLoad=loadMap;\n  loadMap=function(...args) {\n    stopHarp();',
`  const previousTitle=openTitle;
  openTitle=function(...args) {
    stopHarp();
    return previousTitle.apply(this,args);
  };
  const previousLoad=loadMap;
  loadMap=function(...args) {
    stopHarp();`);
html=replace(html,'<script src="jogo-d6ca5ca280fb.js?v=153"></script>','<script src="jogo-d6ca5ca280fb.js?v=154"></script>');
cpSync(base,target,{recursive:true});
cpSync(join(own,'ff154'),join(target,'myriadd/ff154'),{recursive:true});
writeFileSync(join(target,runtime),code);
writeFileSync(join(target,entry),html);
console.log(join(target,entry));
