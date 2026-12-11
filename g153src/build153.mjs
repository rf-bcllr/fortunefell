import { cpSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd=dirname(fileURLToPath(import.meta.url));
const [source,dest]=process.argv.slice(2);
if(!source||!dest) throw Error('Uso: node build153.mjs <fortune-fell-v152> <fortune-fell-v153>');
const base=realpathSync(source), target=resolve(dest);
if(target===base||target.startsWith(base+'/')||basename(target)!=='fortune-fell-v153') throw Error('Use uma pasta de saída separada, chamada fortune-fell-v153.');
const jsPath='myriadd/jogo-d6ca5ca280fb.js', htmlPath='myriadd/jogo.html';
let js=readFileSync(join(base,jsPath),'utf8');
let html=readFileSync(join(base,htmlPath),'utf8');
function edit(text,from,to){
  if(text.split(from).length!==2) throw Error(`Âncora incompatível: ${from}`);
  return text.replace(from,()=>to);
}
function section(text,start,end,value){
  const first=text.indexOf(start),last=text.indexOf(end,first+start.length);
  if(first<0||last<0) throw Error(`Seção incompatível: ${start}`);
  return text.slice(0,first)+value+'\n\n'+text.slice(last);
}
const module=name=>readFileSync(join(cwd,name),'utf8').trim();
js=section(js,'const beans150 = (() => {','// Bobo da corte de Éhrein',module('beans153.js'));
js=section(js,'function ending151(end,leave) {','{\n  const invitation=',module('final153.js'));
js=section(js,'let vaultEpilogueOpening152 = false;','})();',module('cofre153.js')+'\n\n'+module('agua153.js')+'\n\n'+module('stormspawn153.js'));
js=edit(js,"['x_star',TR('Ganso dos ovos de ouro','Golden-egg goose'),G.flags.beanStory?.inVault ? TR('Resgatado','Rescued')\n      : G.flags.beanStory?.metGoose ? TR('Deixado na nuvem','Left in the cloud') : TR('Não resgatado','Not rescued')]", "['x_star',TR('Gansa dos ovos de ouro','Golden-egg goose'),G.flags.beanStory?.inVault ? TR('Resgatada','Rescued')\n      : G.flags.beanStory?.metGoose ? TR('Deixada na nuvem','Left in the cloud') : TR('Não resgatada','Not rescued')]");
js=js.replaceAll('Golden Nuvelho','Golden Cloudcalf');
js=edit(js,"ART_PNG.ercula_idle = 'retratos/ercula-idle.png?ficha=2';", "ART_PNG.ercula_idle = 'ff153/erculla-idle.png';");
js=edit(js,"ART_PNG.bobo150_idle='ff150/bobo_2x.png';", "ART_PNG.bobo150_idle='ff153/bobo-idle.png';");
js=edit(js,"  const box = { x: p.face > 0 ? p.x : p.x - 26, y: p.y - p.h - 6, w: 26, h: p.h + 12 };", "  const box = { x: p.face > 0 ? p.x : p.x - 26, y: p.y - p.h - 6, w: 26, h: p.h + 12, owner:p };");
js=edit(js,"      !moorSheltered(player.x, player.y, shelters)) {\n    hurtPlayer(1);\n  }", "      !moorSheltered(player.x, player.y, shelters)) {\n    hurtPlayer(1);\n  } else spawnStorm153(bolt);");
js=edit(js,'{ palaceTick(); tickWorld(); }','{ palaceTick(); tickWorld(); updateWet153(); }');
js=edit(js,"  if(vx && vx*target<=0 && palaceActiveFood()==='cloud'){","  if(vx && vx*target<=0 && palaceActiveFood()==='cloud' && !wetActive153()){");
js=edit(js,"    const braking = !!vx && vx * target <= 0 && palaceActiveFood() === 'cloud';","    const braking = !!vx && vx * target <= 0 && palaceActiveFood() === 'cloud' && !wetActive153();");
js=edit(js,'p.vy = PHY.JUMP; p.buffer','p.vy = PHY.JUMP * (wetActive153() ? .97 : 1); p.buffer');
js=edit(js,'p.vy = Math.min(PHY.MAXFALL, p.vy + PHY.G);','p.vy = Math.min(PHY.MAXFALL, p.vy + PHY.G * (wetActive153() ? (p.vy<0 ? 1.03 : 1.16) : 1));');
js=edit(js,"      G.skippable||G.prologue||PALACE_INTERIORS.has(G.map.id))return;\n  for(const category of ['rest','food']){\n    const effect=benefits[category];", "      G.skippable||G.prologue)return;\n  if(timePaused153())return;\n  for(const category of ['rest','food']){\n    const effect=benefits[category];");
js=edit(js,"  if(!G.flags.palaceHome || !G.cp || !['paused','play'].includes(G.state))return;", "  if(!G.cp || !['paused','play'].includes(G.state))return;");
js=edit(js,"    if(save?.flags?.palaceHome){\n      save.flags.palaceHome.benefits=G.flags.palaceHome.benefits;\n      localStorage.setItem(SAVE_KEY,JSON.stringify(save));\n    }", "    if(!save?.flags)return;\n    if(save.flags.palaceHome&&G.flags.palaceHome)save.flags.palaceHome.benefits=G.flags.palaceHome.benefits;\n    if(wetActive153())save.flags.wetFrames153=G.flags.wetFrames153;else delete save.flags.wetFrames153;\n    localStorage.setItem(SAVE_KEY,JSON.stringify(save));");
js=edit(js,"  for(const slot of hud.querySelector('.palace-buffs').children){\n    const effect", "  for(const slot of hud.querySelector('.palace-buffs').children){\n    if(slot.dataset.category==='wet')continue;\n    const effect");
js=edit(js,"    if(slot.title!==label){slot.title=label;img.alt=label;}","    if(img.alt!==label)img.alt=label;");
js=edit(js,'    palaceHud(hud);','    palaceHud(hud);\n    wetHud153(hud);');
js=edit(js,"    door.draw=function(ctx){\n      const master=Art.get(fit.art);", "    door.draw=function(ctx){\n      if(G.map?.id==='vault'&&Art.get('vault153_room'))return;\n      const master=Art.get(fit.art);");
js=edit(js,'x=clamp(x,54,346);','x=clamp(x,m.walkLeft??54,m.walkRight??346);');
js=edit(js,'const BED_X = 250, BUCKETS_X = 316;', 'const BED_X = 452, BUCKETS_X = 519;');
js=edit(js,"bed = Art.get('vault_nuvelho_bed_2x'), base = VAULT_FLOOR(), cx","bed = Art.get('vault_nuvelho_bed_2x'), base = VAULT_FLOOR()-8, cx");
js=edit(js,'x.drawImage(roomSilhouette(tower || cottage),-c.x,-c.y,W,G.map.h*TS);','x.drawImage(roomSilhouette(tower || cottage),-c.x,-c.y,G.map.w*TS,G.map.h*TS);');
js=edit(js,'  if (!Object.hasOwn(roomArtTops,map.id)) return null;',`  if(map.id==='vault' && map.w*TS>W)
    return { x:clamp(Math.round((pl()?.x??map.spawns.door[0]*TS)-W/2),0,map.w*TS-W),y:-20 };
  if (!Object.hasOwn(roomArtTops,map.id)) return null;`);
for(const source of ["'The Moor of Éhrein'", "'Éhrein: town and Court'", "'Éhrein Guardian · Nwyasách'"]){
  const line=js.split('\n').find(l=>l.includes(source)&&l.includes('go()'));
  const permissions='auth_gilead: 1, auth_iomadh: 1, credential_gilead: 1, credential_iomadh: 1,';
  const guardians=line.includes('g_won:')?'':' g_won: 1, i_won: 1,';
  js=edit(js,line,line.replace('audienceDone: 1,',`audienceDone: 1, ${permissions}${guardians}`));
}
js=edit(js, "  const center = Math.round(W / 2 + lerp(-12, 12, clamp(t / 148, 0, 1)));\n  paintSprite", "  const center = Math.round(W / 2 + lerp(-12, 12, clamp(t / 148, 0, 1)));\n  paintLlewBridge153(x,t,center);\n  paintSprite");
js=edit(js, '      hunter.x=x+side*24; hunter.y=y; hunter.followSide=side;', '      hunter.x=llewStandingX153(G.player,-side); hunter.y=y; hunter.followDir=-side;');
js=edit(js, `    if (!this.followSide) this.followSide=this.x<=p.x?-1:1;
    const followGoal=p.x+this.followSide*24;`, `    if(Math.abs(p.vx)>.25 || !this.followDir) this.followDir=p.face || 1;
    const followGoal=clamp(p.x-this.followDir*43,14,G.map.w*TS-14);
    const waitingForPass=joined && !foe && (this.x-p.x)*this.followDir>0 && Math.abs(p.vx)>.25;`);
js=edit(js,'    const speed=joined && !foe ? Math.min(PHY.RUN+1,Math.max(.45,Math.abs(p.vx)+Math.abs(dx)*.12))','    const speed=joined && !foe ? Math.min(PHY.RUN+.38,Math.abs(dx),Math.abs(p.vx)*.80+Math.abs(dx)*.075)');
js=edit(js,"    const tolerance = following ? (Math.abs(p.vx)>.24 ? .35 : 1.25) : 4;\n    const moving=Math.abs(dx)>tolerance && !this.stun;", "    const tolerance = following ? 2.5 : 4;\n    const moving=Math.abs(dx)>tolerance && !this.stun && !waitingForPass;");
js=edit(js,'      this.x=joined?p.x:post.tx*TS+8;this.y=joined?p.y:post.ty*TS;this.vy=0;','      this.x=joined?llewStandingX153(p,this.followDir):post.tx*TS+8;this.y=joined?p.y:post.ty*TS;this.vy=0;');
html=edit(html,'<script src="jogo-d6ca5ca280fb.js?v=152"></script>','<link rel="stylesheet" href="ff153/revisao.css">\n<script src="jogo-d6ca5ca280fb.js?v=153"></script>');
cpSync(base,target,{recursive:true});
cpSync(join(cwd,'ff153'),join(target,'myriadd/ff153'),{recursive:true});
writeFileSync(join(target,jsPath),js);
writeFileSync(join(target,htmlPath),html);
console.log(join(target,htmlPath));
