import {cpSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {basename,dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const [src,dst]=process.argv.slice(2);
if(!src||!dst)throw Error('Uso: node build159.mjs <fortune-fell-v158> <fortune-fell-v159>');
const source=realpathSync(src), target=resolve(dst), own=dirname(fileURLToPath(import.meta.url));
if(target.startsWith(source+'/')||basename(target)!=='fortune-fell-v159')throw Error('Use uma pasta de saída separada chamada fortune-fell-v159.');
const runtime='myriadd/jogo-d6ca5ca280fb.js', entry='myriadd/jogo.html', bossPath='myriadd/guardians/guardians.js';
let code=readFileSync(join(source,runtime),'utf8'), page=readFileSync(join(source,entry),'utf8'), bosses=readFileSync(join(source,bossPath),'utf8');
const read=name=>readFileSync(join(own,name),'utf8').trim();
function replace(text,before,after){
  if(text.split(before).length!==2)throw Error('Âncora incompatível: '+before.slice(0,150));
  return text.replace(before,()=>after);
}
const set=(before,after)=>{code=replace(code,before,after);};
const boss=(before,after)=>{bosses=replace(bosses,before,after);};
function section(start,end,operation){
  const i=code.indexOf(start), j=code.indexOf(end,i+start.length);
  if(i<0||j<0)throw Error('Seção ausente: '+start);
  code=code.slice(0,i)+operation(code.slice(i,j))+code.slice(j);
}
boss('life:[10,9,10], supportHP:[3,4,3]','life:[11.5,10.35,11.5], supportHP:[3.45,4.6,3.45]');
boss('life:[3,4,3,4,3]','life:[3.45,4.6,3.45,4.6,3.45]');
boss('maxHp:80, arrowDamage:3','maxHp:96, arrowDamage:3');
boss('if(--m.hp>0) return true;','m.hp=Math.max(0,m.hp-1);\n        if(m.hp>0) return true;');
boss("Math.min(1.38,(1-distance/206)*1.68)","Math.min(1.725,(1-distance/206)*2.1)");
boss("api.G.opts.assist ? .61 : 1.16","api.G.opts.assist ? .7625 : 1.45");

set('meleeHP:60,gildHits:40,statueMelee:10,statueArrows:30','meleeHP:66,gildHits:40,statueMelee:11,statueArrows:33');
set('KING_FULL_149 = 60, KING_SCAR_RATE_149 = .3, KING_SCAR_MAX_149 = 18','KING_FULL_149 = 66, KING_SCAR_RATE_149 = .3, KING_SCAR_MAX_149 = Math.round(KING_FULL_149 * KING_SCAR_RATE_149)');
set('const HP = 3, FLOAT_H = 46;','const HP = 3.3, FLOAT_H = 46;');
set(`        if (this.hp < HP && this.hp > 0) for (let k = 0; k < HP; k++) {
          ctx.fillStyle = OUTLINE; ctx.fillRect(px - HP * 2 + k * 4 - 1, py - h - 6, 4, 4);
          ctx.fillStyle = k < HP - this.hp ? '#5e4a70' : '#f5cb55'; ctx.fillRect(px - HP * 2 + k * 4, py - h - 5, 2, 2);
        }`,`        if(this.hp<HP&&this.hp>0){
          ctx.fillStyle=OUTLINE;ctx.fillRect(px-8,py-h-6,16,4);
          ctx.fillStyle='#5e4a70';ctx.fillRect(px-7,py-h-5,14,2);
          ctx.fillStyle='#f5cb55';ctx.fillRect(px-7,py-h-5,Math.ceil(14*this.hp/HP),2);
        }`);

set("function drawCinematic154(ctx,key,age) {\n  if(quietWeather.matches)return;",
`function drawCinematic154(ctx,key,age) {
  if(!quietWeather.matches)drawCinematicMotion159(ctx,key,age);
  ctx.drawImage(VIG(),0,0);
}
function drawCinematicMotion159(ctx,key,age) {`);
set("      {label:TR('Jogar novamente','Play again'),icon:'m_new',act:close(leave(startNew))},",
    "      {label:TR('Jogar de novo','Play again'),icon:'m_new',act:close(leave(startNew))},");
set("      {label:TR('Voltar ao título','Back to title'),icon:'m_back',act:close(leave(openTitle))},\n    ]);",
    "      {label:TR('Voltar ao título','Back to title'),icon:'m_back',act:close(leave(openTitle))},\n    ], {palacePage:'epilogue'});");
set('    q.inVault=true;\n    q.away=true;\n    saveGame();',
    "    q.inVault=true;\n    q.away=true;\n    caption(TR('A gansa dos ovos de ouro está no Cofre Real.','The golden-egg goose is now in the Royal Vault.'),150);\n    saveGame();");

section('const Menu = {','let _capT',s=>{
  let t=replace(s,"const b = document.createElement('button'); b.type = 'button'; b.className = 'mi'; b.disabled = !!it.disabled;",
    "const b = document.createElement('button'); b.type = 'button'; b.className = 'mi'; b.disabled = !!it.disabled; b.dataset.menuIndex=i;");
  t=replace(t,"b.addEventListener('pointerenter', () => { if (!it.disabled) { this.sel = i; this.mark(); } });",
    "b.addEventListener(workshopPages159.has(opt.palacePage)?'pointermove':'pointerenter',()=>{\n        if(!it.disabled&&this.sel!==i){this.sel=i;this.mark();}\n      });");
  t=replace(t,"[...$('menuItems').children].forEach((b, i) => b.classList.toggle('on', i === this.sel))",
    "menuButtons159().forEach(b => b.classList.toggle('on', Number(b.dataset.menuIndex) === this.sel))");
  return replace(t,"$('menuItems').children[i]?.focus({preventScroll:false});","menuButtons159()[i]?.focus({preventScroll:false});");
});
set("arcanaGhost(document.querySelectorAll('#menuItems > .tarot')[this.sel]);",
    "arcanaGhost(menuButtons159()[this.sel]);");
set('    const buttons = $(\'menuItems\').children;\n    for (let i = 0; i < 2; i++) {',
    "    const buttons=menuButtons159();\n    for (let i = 0; i < 2; i++) {");
set('    Menu.sel = 2;\n    Menu.mark();\n  }\n  function quarters()',
    '    Menu.sel=2;\n    Menu.mark();\n    buttons[2]?.focus({preventScroll:true});\n  }\n  function quarters()');
set('    const skills = UPGRADES.filter(u=>!u.needs || G.rings.includes(u.needs)).map(u=>{',
    `    const ordered=Object.values(workshopGroups159).flatMap(group=>group.keys);
    const skills = UPGRADES.filter(u=>!u.needs || G.rings.includes(u.needs))
      .sort((a,b)=>ordered.indexOf(a.k)-ordered.indexOf(b.k)).map(u=>{`);
set("  stage.addEventListener('wheel', e => { e.preventDefault(); I.pressedSet.cycle = true; }, { passive: false });",
    `  stage.addEventListener('wheel',e=>{
    if(Menu.active&&e.target.closest('#menu.workshop-159 #menuItems'))return;
    e.preventDefault();I.pressedSet.cycle=true;
  },{passive:false});`);
set("  if(p){ updatePlayer(p); updateWaterCrossing(G.map,p); }",
    "  if(p){ const previousFeet=p.y;updatePlayer(p);stomp159(p,previousFeet);updateWaterCrossing(G.map,p); }");
set("UPGRADES.every(upgrade => upgrade.k==='dash'||(G.up[upgrade.k] || 0) >= upgrade.max)",
    "UPGRADES.every(upgrade => upgrade.k==='dash'||upgrade.k==='stomp'||(G.up[upgrade.k] || 0) >= upgrade.max)");
set("addEventListener('keydown', e => {\n  const a = actionOf(e.code);",
    "addEventListener('keydown', e => {\n  if(e.target.matches?.('.ending-continue-154')&&(e.code==='Enter'||e.code==='Space'))return;\n  const a = actionOf(e.code);");
set("  if (I.pressed('pause') && !WMAP.active) {\n    if (G.state === 'play') openPause();",
    `  if (I.pressed('pause') && !WMAP.active) {
    if (Menu.active && $('menu').classList.contains('workshop-159')) { Menu.close(); I.pressedSet.pause=false; }
    else if (G.state==='end'&&Menu.active&&$('vault-epilogue-152')) menuButtons159().at(-1)?.click();
    else if (G.state==='end'&&!Dlg.active) document.querySelector('.ending-continue-154')?.click();
    else if (G.state === 'play') openPause();`);

set("ARCANA_ICONS.quest_news = 'M211 55h90l-13 260h-64z M211 370h90v85h-90z';",'');
set("[/oficina|workshop/, 'f_forge']","[/oficina|workshop/, 'f_anvil']");
set("['x_star',TR('Gansa dos ovos de ouro','Golden-egg goose')","['s_goose',TR('Gansa dos ovos de ouro','Golden-egg goose')");
set("['quest_news',TR('Receitas descobertas','Recipes discovered')","[palaceServiceIcons.kitchen,TR('Receitas descobertas','Recipes discovered')");
set("['quest_hunt',TR('Pedidos concluídos','Requests completed')","['c_scroll',TR('Pedidos concluídos','Requests completed')");
set("    [/chancelaria|chancellery/, palaceServiceIcons.chancery],",
    "    [/chancelaria|chancellery/, palaceServiceIcons.chancery],\n    [/^(?:plantar|plant)(?:$| os feijões| the beans)/, 'c_sprout'],");
set('novo jogo|new game|jogar novamente|play again','novo jogo|new game|jogar novamente|jogar de novo|play again');
set('if (entity.silent || entity.dead || Dlg.active || Menu.active || G.lock ||',
    'if (entity.silent || entity.dead || entity.hp159===0 || Dlg.active || Menu.active || G.lock ||');
code=code.replaceAll("kind==='news'?'quest_news'","kind==='news'?'m_dialogue'");
if(/\bquest_news\b/.test(code))throw Error('Mapeamento de exclamação residual.');
set('  const falling=fallContact153(G.map,p);',
    '  const roof=warehouseContact159(G.map,p);\n  const falling=fallContact153(G.map,p)??roof;');
set(`  }else if(source&&source!==p.wetSource153){
    G.flags.wetFrames153=wetDuration153;
    saveGame();`,`  }else if(source&&(source!==p.wetSource153||roof)){
    const entered=!G.flags.wetFrames153||source!==p.wetSource153;
    G.flags.wetFrames153=wetDuration153;
    if(entered)saveGame();`);

set("foe.meleeAt({x:this.face>0?this.x:this.x-37,y:this.y-30,w:37,h:27});",
    "foe.meleeAt({x:this.face>0?this.x:this.x-37,y:this.y-30,w:37,h:27,owner:this});");
set("o.meleeAt({ x: this.face > 0 ? this.x : this.x - 37, y: this.y - 30, w: 37, h: 27 });",
    "o.meleeAt({x:this.face>0?this.x:this.x-37,y:this.y-30,w:37,h:27,owner:this});");
set("if(G.lock)return;this.t++;owner.throwing=this.t+1;",
    "if(G.lock)return;if(owner.hp159===0){this.dead=true;return;}this.t++;owner.throwing=this.t+1;");
set("if (foe && !this.cool && Math.abs(foe.x-this.x)<35) {",
    "if (foe && !this.cool && !this.stun && Math.abs(foe.x-this.x)<35) {");
set("      c.drawImage(motion,136*frame,0,136,120,-34,this.swimming?-46:-60,68,60);",
    "      drawLlewFrame159(c,motion,'movement',frame,136,120,this.swimming?14:0,this.swimming?(this.treading?79:74):78,this.swimming?6:0);");
set("      c.drawImage(runAtlas,136*this.motion,0,136,120,-34,-60,68,60);",
    "      drawLlewFrame159(c,runAtlas,'sprint',this.motion,136,120,0,86);");
set("      c.drawImage(revised,cell*136,0,136,104,-34,-52,68,52);",
    "      const height=frame===2?80:frame>=12&&frame<=13?76:86;\n      drawLlewFrame159(c,revised,'actions',cell,136,104,0,height);");

section('function newArrow(','function doReveal',s=>replace(s,
  'for (const e of G.ents) if (e !== this && e.arrowAt && e.arrowAt(this)) return this.end(false, true);',
  `for (const e of G.ents) if(e!==this&&e.arrowAt){
          const priorHits=e.hits, priorCrack=e.crack, priorHp=e.mhp;
          if(!e.arrowAt(this))continue;
          if(e.hits!==priorHits||e.crack!==priorCrack||e.mhp!==priorHp||e.dead)focusIdhri159(e);
          return this.end(false,true);
        }`));
set("  for (const e of G.ents) if (e.meleeAt && e.meleeAt(box)) break;",
    `  for(const e of G.ents)if(e.meleeAt){
    const hp=e.mhp, crack=e.crack, stage=e.stage;
    if(!e.meleeAt(box))continue;
    if(e.mhp!==hp||e.crack!==crack||e.stage!==stage||e.dead)focusIdhri159(e);
    break;
  }`);
section('ENT.enemy = e => {','const pointIn =',s=>{
  let t=replace(s,'      const p = pl();','      const p=enemyTarget159(this);');
  t=replace(t,"      if (d.ai === 'walk') {\n        this.vx","      if (d.ai === 'walk') {\n        if(p!==pl()&&Math.abs(p.x-this.x)>5)this.dir=Math.sign(p.x-this.x);\n        this.vx");
  t=t.replaceAll("hurtPlayer(1, this.x, this.isHollowKing?'boss':'enemy')","enemyHit159(p,this,this.isHollowKing?'boss':'enemy')");
  t=t.replaceAll('G.ents.push(newShot(this.x','G.ents.push(enemyShot159(p,this.x');
  return replace(t,'const dir = pl().x < this.x ? 1 : -1;', 'const dir = (b.owner??pl()).x < this.x ? 1 : -1;');
});
set(`      const p = pl();
      if (p && Math.abs(p.x - this.x) < 7 && p.y > this.y - 2 && p.y - p.h < this.y + 2) {
        const previousHp = G.hp;
        hurtPlayer(1, this.x, source);
        if (G.hp < previousHp) this.onDamage?.(p);
        this.dead = true;
      }`,`      const ally=this.companion159, p=companionReady159(ally)?ally:pl();
      if(p&&Math.abs(p.x-this.x)<7&&p.y>this.y-2&&p.y-p.h<this.y+2){
        const previousHp=G.hp;
        enemyHit159(p,this,source,this.electric159);
        if(p===pl()&&G.hp<previousHp)this.onDamage?.(p);
        this.dead=true;
      }`);
set(`      const p = pl();
      if (G.lock || !p || p.dead) { enter(this, 'approach'); return result; }`,
    `      const p=enemyTarget159(this);
      if (G.lock || !p || p.dead) { enter(this, 'approach'); return result; }`);
set("if(Math.abs(p.x-this.x)<48&&p.y>=this.y-15&&p.y<=this.y+18)hurtPlayer(1,this.x, this.isHollowKing?'boss':'enemy');",
    "if(Math.abs(p.x-this.x)<48&&p.y>=this.y-15&&p.y<=this.y+18)enemyHit159(p,this,this.isHollowKing?'boss':'enemy');");
set("if(!this.hollowHit&&overlap(strike,boxOf(p))){this.hollowHit=true;hurtPlayer(1,this.x, this.isHollowKing?'boss':'enemy');}",
    "if(!this.hollowHit&&overlap(strike,boxOf(p))){this.hollowHit=true;enemyHit159(p,this,this.isHollowKing?'boss':'enemy');}");
set("if(p.shotT===G.tick&&Math.abs(p.x-this.x)>104)this.kingRangedPressure=180;",
    "if(pl().shotT===G.tick&&Math.abs(pl().x-this.x)>104)this.kingRangedPressure=180;");
set("  shot.life=60;\n  shot.draw=function(ctx){",
    "  shot.life=60;\n  shot.companion159=target.ally;shot.electric159=true;\n  shot.draw=function(ctx){");
set("      const p=pl(), bodyY=this.y-13;",
    "      if(this.mT>0&&--this.mT===0)this.mhp=undefined;\n      const p=enemyTarget159(this), bodyY=this.y-13;");
set("this.wind={x:p.x,y:p.y-13,fire:this.modeAge+16};",
    "this.wind={x:p.x,y:p.y-13,fire:this.modeAge+16,ally:p===pl()?null:p};");
set(`      if(this.stage===2)return originalMelee.call(this,attack);
      if(this.mode==='shock'&&attack.owner===pl()){
        hurtPlayer(1,this.x,'enemy');
        this.burstAge=0;
        puffFx(this.x,this.y-12,9,stormSparkColors153,1.4,14,0);
        Snd.fx('tink');
      }
      return true;`,
`      if(this.stage===2)return originalMelee.call(this,attack);
      if(this.mode==='cloud')return companionReady159(attack.owner)?originalMelee.call(this,attack):true;
      if(attack.owner===pl()||companionReady159(attack.owner)){
        enemyHit159(attack.owner,this,'enemy',true);
        this.burstAge=0;
        puffFx(this.x,this.y-12,9,stormSparkColors153,1.4,14,0);
        Snd.fx('tink');
      }
      return true;`);
const end=code.lastIndexOf('\n})();');
if(end<0)throw Error('Encerramento do motor ausente.');
const patch=`Object.assign(ARCANA_ICONS,${read('icones.json')});\n`+
  ['interface159.js','sprites159.js','llew159.js','goteira159.js','pisada159.js'].map(read).join('\n\n');
code=code.slice(0,end)+'\n\n'+patch+'\n'+code.slice(end);
page=replace(page,'<script src="jogo-d6ca5ca280fb.js?v=158"></script>',
   '<link rel="stylesheet" href="ff159/revisao.css">\n<script src="jogo-d6ca5ca280fb.js?v=159"></script>');
page=replace(page,'guardians/guardians.js?v=147','guardians/guardians.js?v=159');
cpSync(source,target,{recursive:true});
cpSync(join(own,'ff159'),join(target,'myriadd/ff159'),{recursive:true});
writeFileSync(join(target,runtime),code);
writeFileSync(join(target,entry),page);
writeFileSync(join(target,bossPath),bosses);
console.log(join(target,entry));
