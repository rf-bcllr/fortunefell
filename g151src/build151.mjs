import {cpSync,existsSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {basename,dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const here=dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2);
const art=args.includes('--previa-arte');
const [base,out]=args.filter(x=>x!=='--previa-arte');
if(!base||!out) throw Error('Uso: node build151.mjs <fortune-fell-v150> <fortune-fell-v151> [--previa-arte]');
const input=realpathSync(base), output=resolve(out);
if(basename(output)!=='fortune-fell-v151'||output.startsWith(input+'/')||
   (existsSync(output)&&realpathSync(output)!==output)) throw Error('Use uma pasta nova chamada fortune-fell-v151.');

const jsPath='myriadd/jogo-d6ca5ca280fb.js',htmlPath='myriadd/jogo.html';
let js=readFileSync(join(input,jsPath),'utf8');
let html=readFileSync(join(input,htmlPath),'utf8');
function replace(text,before,after){
  if(text.split(before).length!==2)throw Error('Âncora ausente ou duplicada: '+before);
  return text.replace(before,()=>after);
}
const swaps=[
  ["  const seal = (l, size = 44) => `<img", "  const seal = (l, size = 44) => l.kind==='invitation' ? (artPreview151 ? '<img class=\"lt-seal wax-seal\" src=\"ff151/selo-nemet.png\" width=\"60\" height=\"60\" alt=\"\">' : '<span class=\"lt-seal wax-seal nemet-fallback-151\">'+arcanaEmblem(ARCANA_REALM_ICON.nemet)+'</span>') : `<img"],
  ["setFlag('goldenNuvelhoSeen');","setFlag('goldenNuvelhoSeen');saveGame();"],
  ['Consultai Seyrín, a Oráculo,','Consultai a Oráculo de Gileád'],
  ['Consult Seyrín, the Oracle,','Consult the Oracle of Gileád'],
  ['Seyrín aconselhou','A Oráculo aconselhou'],
  ['Seyrín advised','The Oracle advised'],
  ['Consulte Seyrín na Torre do Oráculo','Consulte a Oráculo de Gileád em sua torre'],
  ['Consult Seyrín in the Oracle Tower','Consult the Oracle of Gileád in her tower'],
  ["[/Seyrín/, ['oracle']]","[/Oráculo de Gileád (?:em|na)|Oracle of Gileád in/, ['oracle']]"],
  ["if(engaged&&!this.kingAnnounced){this.kingAnnounced=true;announceBoss",
   "if(engaged&&!this.kingAnnounced){this.kingAnnounced=true;state().encountered=true;saveGame();announceBoss"],
  ["    Menu.show('', [{ label: TR('Jogar novamente', 'Play again'), icon: 'm_new', act: leave(startNew) }, { label: TR('Voltar ao título', 'Back to title'), icon: 'm_back', act: leave(openTitle) }]);\n    document.getElementById('menu').classList.add('ending'); document.getElementById('menu').classList.remove('onTitle', 'centered');",
   "    ending151(end,leave);"],
  ["['crown','feijoeiro-nuvem_2x.png',100,108]", "['crown','../ff151/feijoeiro-nuvem_2x.png',364,400]"],
  ["paintCell(ctx,'crown',this.x-14,this.y+15);", "paintCell(ctx,'crown',this.x-32,this.y+121);"],
];
for(const [before,after] of swaps)js=replace(js,before,after);
js=replace(js,`  cloud.spawns.base=[9,11];
  setT(cloud,8,11,15,11,T_ONEWAY);
  deco(cloud,'cloudplat',8,11);
  ZONES[cloudName]=['Nuvem sobre Éhrein','Cloud above Éhrein'];
  ent(cloud,'beanReturn150',8.5,11);
  ent(cloud,'beanHarp150',11.75,11);
  ent(cloud,'beanGoose150',14.25,11);`,`  const platformWidth=8*TS;
  const platformLeft=(W-platformWidth)/2;
  const platformColumn=platformLeft/TS;
  const platformRow=11;
  cloud.spawns.base=[platformColumn+1,platformRow];
  deco(cloud,'cloudplat',platformColumn,platformRow);
  ENT.beanCloudFloor151 = e => Object.assign(e,{
    solid(){return {x:platformLeft,y:this.y,w:platformWidth,h:1,oneway:true};},
  });
  ent(cloud,'beanCloudFloor151',platformColumn,platformRow);
  ZONES[cloudName]=['Nuvem sobre Éhrein','Cloud above Éhrein'];
  ent(cloud,'beanReturn150',8.5,platformRow);
  ent(cloud,'beanHarp150',platformColumn+3.75,platformRow);
  ent(cloud,'beanGoose150',platformColumn+6.25,platformRow);`);
js=replace(js,`    update(){nearestReadable(this,16);},
    label(){return TR('Descer pelo feijoeiro','Climb down the beanstalk');},
    interact(){
      if (G.lock || !near(this,16)) return;`,`    update(){nearestReadable(this,20);},
    label(){return TR('Descer pelo feijoeiro','Climb down the beanstalk');},
    interact(){
      if (G.lock || !near(this,20)) return;`);
const end=js.match(/\n\}\)\(\);\s*$/)?.[0];
if(!end)throw Error('Fechamento do módulo principal ausente.');
const module=readFileSync(join(here,'ui151.js'),'utf8');
js=js.slice(0,-end.length)+'\nconst artPreview151='+art+';\n'+module+end;
html=replace(html,'<script src="jogo-d6ca5ca280fb.js?v=150"></script>',
  '<link rel="stylesheet" href="ff151/ui151.css">\n<script src="jogo-d6ca5ca280fb.js?v=151"></script>');
cpSync(input,output,{recursive:true});
cpSync(join(here,'ff151'),join(output,'myriadd/ff151'),{recursive:true});
if(art)cpSync(join(here,'ff151-preview'),join(output,'myriadd/ff151'),{recursive:true});
writeFileSync(join(output,jsPath),js);
writeFileSync(join(output,htmlPath),html);
console.log(join(output,htmlPath));
