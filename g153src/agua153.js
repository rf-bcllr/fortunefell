const wetDuration153=60*60;
const hubs153=new Set([...PALACE_INTERIORS,'mir','gh','gc','ih','ic','eh','ec','witchhut','oracle_tower']);
const timePaused153=()=>hubs153.has(G.map?.id);
const wetRain153=()=>!!(G.map?.outdoor&&G.map.theme==='ehrein'&&G.theme?.rain);
const wetActive153=()=>wetRain153()||Number(G.flags.wetFrames153)>0;
const wetPlaying153=()=>!document.hidden&&!G.lock&&!G.dead&&!Dlg.active&&!Script.gen&&!G.overlay&&!G.fade&&!G.fadeTo&&!G.skippable&&!G.prologue;

function fallContact153(map,p){
  if(map.id!=='out'||!p) return null;
  return myriaddFalls(map).find(f=>p.x+p.w/2+2>=f.x&&p.x-p.w/2-2<=f.x+f.width&&p.y>=f.y&&p.y-p.h<=f.bottom)||null;
}
function updateWet153(){
  if(!wetPlaying153()) return;
  const p=pl();if(!p)return;
  const falling=fallContact153(G.map,p);
  const permanent=wetRain153();
  const source=falling ?? (fullySubmerged(p)?'river':null);
  if(permanent){
    if(!p.wetRain153){G.flags.wetFrames153=wetDuration153;saveGame();}
  }else if(source&&source!==p.wetSource153){
    G.flags.wetFrames153=wetDuration153;
    saveGame();
  }else if(!timePaused153()&&wetActive153()&&--G.flags.wetFrames153<=0){
    delete G.flags.wetFrames153;
    saveGame();
  }
  p.wetRain153=permanent;
  if(falling && !quietWeather.matches && (source!==p.wetSource153 || G.tick%8===0)){
    const x=clamp(p.x,falling.x,falling.x+falling.width);
    puffFx(x,Math.max(falling.y,p.y-p.h+4),4,['#ebfdff','#a9d9e7','#66a9ba'],1.3,16,.09);
  }
  p.wetSource153=source;
}
const spillwayBefore153=drawMyriaddSpillways;
drawMyriaddSpillways=function(ctx,map,camera){
  const p=pl();
  if(!fallContact153(map,p)) return spillwayBefore153(ctx,map,camera);
  const x=Math.round(p.x-camera.x),y=Math.round(p.y-camera.y),span=p.w/2+2;
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,W,H);
  ctx.moveTo(x-span,y-p.h+2);ctx.lineTo(x+span,y-p.h+2);
  ctx.lineTo(x+span+2,y+3);ctx.lineTo(x+3,y+13);ctx.lineTo(x-3,y+13);
  ctx.lineTo(x-span-2,y+3);ctx.closePath();
  ctx.clip('evenodd');
  spillwayBefore153(ctx,map,camera);
  ctx.restore();
};
function wetHud153(hud){
  const buffs=hud.querySelector('.palace-buffs');
  let slot=buffs.querySelector('.wet-153');
  if(!slot){
    slot=document.createElement('span');slot.className='wet-153';slot.dataset.category='wet';
    slot.innerHTML='<i aria-hidden="true"></i><b></b><time></time>';
    buffs.appendChild(slot);
  }
  slot.hidden=!wetActive153();
  const food=buffs.querySelector('[data-category="food"]');
  food.classList.toggle('cloud-suspended-153',!slot.hidden&&food.dataset.id==='cloud'&&!food.hidden);
  if(!slot.hidden){
    const label=TR('Molhado','Wet');
    if(slot.children[1].textContent!==label)slot.children[1].textContent=label;
    const seconds=Math.ceil((G.flags.wetFrames153||0)/60);
    const time=wetRain153()?'∞':`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
    if(slot.lastElementChild.textContent!==time)slot.lastElementChild.textContent=time;
  }
  statusTips153(buffs);
}

const statusDetails153={
  rest:['Reduz o dano causado por inimigos.','Reduces damage from enemies.'],
  cloud:['Melhora a frenagem e as viradas no ar. Molhado suspende este benefício.','Improves braking and turning in the air. Wet suspends this benefit.'],
  clay:['Pode dourar um inimigo com uma única flecha.','An arrow can sometimes gild an enemy in one hit.'],
  fish:['Pode proteger Idhrí de um golpe inimigo.','Can protect Idhrí from an enemy hit.'],
  stew:['Aumenta o ouro obtido em combate e o alcance para recolhê-lo.','Increases gold from combat and the range for picking it up.'],
  wet:['Faz Idhrí saltar mais baixo e cair mais rápido. Suspende Andando nas Nuvens.','Makes Idhrí jump lower and fall faster. Suspends Head in the Clouds.'],
};
function statusTips153(buffs){
  for(const slot of buffs.children){
    const category=slot.dataset.category;
    if(slot.hidden)continue;
    const id=category==='wet'?'wet':slot.dataset.id;
    const detail=statusDetails153[id];
    if(!detail)continue;
    const permanent=id==='wet'&&wetRain153();
    const paused=timePaused153()&&!permanent;
    slot.classList.toggle('status-paused-153',paused);
    const title=id==='wet'?TR('Molhado','Wet'):TR(...PALACE_BENEFITS[id].name);
    if(slot.getAttribute('aria-label')!==title)slot.setAttribute('aria-label',title);
    let tip=slot.querySelector('.status-tip-153');
    if(!tip){
      tip=document.createElement('div');tip.className='status-tip-153';tip.id=`status-tip-${category}-153`;
      tip.setAttribute('role','tooltip');slot.tabIndex=0;slot.setAttribute('aria-describedby',tip.id);
      const pauseMark=document.createElement('em');
      pauseMark.className='status-pause-mark-153';
      pauseMark.setAttribute('aria-hidden','true');
      slot.querySelector('time').before(tip,pauseMark);
    }
    const when=permanent ? TR('A chuva de Éhrein mantém Idhrí molhado ao ar livre.','Éhrein’s rain keeps Idhrí wet outdoors.') : paused
      ? TR('O tempo está pausado neste local.','The timer is paused here.') : id==='wet'
      ? TR('Entrar na água de novo renova o efeito por um minuto.','Entering the water again refreshes the effect for one minute.') : '';
    const message=`${title} · ${TR(...detail)}${when?' '+when:''}`;
    if(tip.textContent!==message)tip.textContent=message;
  }
}
