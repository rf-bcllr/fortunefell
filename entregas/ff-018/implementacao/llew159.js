const llewStats159={hp:5,retarget:240,unreachable:180,reach:72,guard:42};
ART_PNG.llewRecover159='ff159/llewlas-recuperacao.png';
ASSET_SPEC.llewRecover159={width:408,height:104,alpha:true,required:true,category:'sprite'};
let companion159=null;

function companionReady159(ally){
  return !!ally && ally===companion159 && !ally.dead && !ally.atRecruitmentPost && ally.hp159>0;
}
function enemyTarget159(enemy){
  const ally=companion159;
  if(ally&&companionReady159(ally)&&G.playFrames>=(enemy.focusIdhri159||0)&&
      Math.abs(enemy.x-ally.x)<llewStats159.reach&&Math.abs(enemy.y-ally.y)<42&&
      stormLineClear153(enemy.x,enemy.y-14,ally.x,ally.y-14))return ally;
  return pl();
}
function focusIdhri159(enemy){
  if(enemy.type==='enemy')enemy.focusIdhri159=G.playFrames+llewStats159.retarget;
}
function enemyHit159(target,attacker,source='enemy',electric=false){
  if(target===pl()){hurtPlayer(1,attacker.x,source);return;}
  if(!companionReady159(target)||G.lock||G.dead||G.tick<target.inv159)return;
  target.hp159=Math.max(0,target.hp159-1);
  target.inv159=G.tick+llewStats159.guard;
  target.stun=electric?28:16;
  target.shock159=electric?G.tick+32:0;
  const colors=electric?stormSparkColors153:['#f0c293','#cc8379'];
  puffFx(target.x,target.y-21,electric?9:4,colors,1.35,22,.01);
  Snd.fx(electric?'tink':'hurt');
  if(target.hp159===0){
    target.fell159=G.tick;
    target.thrust=target.throwing=target.followDash=0;
    target.motion=null;target.jumpTo=null;target.running=false;
  }
}
function enemyShot159(target,...args){
  const shot=newShot(...args);
  if(target!==pl())shot.companion159=target;
  return shot;
}
function recoveryFx159(ally){
  puffFx(ally.x,ally.y-12,11,['#ffefbb','#e3b078','#fff6e6'],1.2,32,-.02);
  Snd.fx('check');
}
function recoverLlew159(ally){
  ally.hp159=llewStats159.hp;ally.stun=0;ally.inv159=G.tick+llewStats159.guard;
  ally.shock159=0;ally.lost159=0;
  recoveryFx159(ally);
}
function returnLlew159(ally,p){
  const side=p.face||1;
  for(const x of [llewStandingX153(p,side),p.x+side*24,p.x]){
    if(!ironClear(ally,x,p.y))continue;
    const ground=tileAt(Math.floor(x/TS),Math.floor((p.y+.6)/TS));
    if(ground!==T_SOLID&&ground!==T_ONEWAY&&x!==p.x)continue;
    ally.x=x;ally.y=p.y;ally.vy=0;ally.onGround=p.onGround;ally.face=side;
    recoverLlew159(ally);
    return true;
  }
  return false;
}
function drawLlewHealth159(ctx,ally){
  const px=Math.round(ally.x-G.cam.x),py=Math.round(ally.y-G.cam.y);
  if(ally.shock159>G.tick&&!quietWeather.matches){
    const phase=G.tick&3;
    ctx.fillStyle=stormSparkColors153[phase];
    ctx.fillRect(px-9+phase,py-21-phase,2,1);
    ctx.fillStyle='#e2f9ff';
    ctx.fillRect(px+9-phase,py-21+phase,2,1);
  }
  if(ally.hp159===0 || ally.hp159>=llewStats159.hp || ally.atRecruitmentPost) return;
  ctx.fillStyle='#23182b';ctx.fillRect(px-10,py-51,20,4);
  ctx.fillStyle='#7c5965';ctx.fillRect(px-9,py-50,18,2);
  ctx.fillStyle='#e2a28c';ctx.fillRect(px-9,py-50,Math.ceil(18*ally.hp159/llewStats159.hp),2);
}
const companionBefore159=ENT.moorCompanion;
ENT.moorCompanion=definition=>{
  const ally=companionBefore159(definition);
  const originalUpdate=ally.update, originalDraw=ally.draw, originalInteract=ally.interact, originalLabel=ally.label;
  Object.assign(ally,{
    hp159:llewStats159.hp,inv159:0,fell159:0,shock159:0,lost159:0,
    label(){return this.hp159===0?TR('Ajudar Llewlás','Help Llewlás up'):originalLabel.call(this);},
    interact(){
      if(this.hp159>0)return originalInteract.call(this);
      if(!G.lock&&near(this,29)&&Math.abs(pl().y-this.y)<24)recoverLlew159(this);
    },
    update(){
      const p=pl();
      if(!p||G.lock||G.dead)return;
      if(!llewTravelsWithPlayer(G.map.id)||this.atRecruitmentPost){
        return originalUpdate.call(this);
      }
      const water=riverSurface(this.x);
      const unreachable=this.y>G.map.h*TS+16||Math.abs(p.x-this.x)>240||
        Math.abs(p.y-this.y)>130||(water!==null&&this.y>water+26&&!p.swimming);
      this.lost159=unreachable?this.lost159+1:0;
      if(this.lost159>=llewStats159.unreachable&&p.onGround&&!p.swimming&&returnLlew159(this,p))return;
      if(this.hp159>0){
        if(unreachable)return;
        originalUpdate.call(this);
        return;
      }
      if(!this.onGround){this.vy=Math.min(4,this.vy+.2);if(moveY(this,this.vy))this.vy=0;}
      if(near(this,29)&&Math.abs(p.y-this.y)<24)G.near=this;
    },
    draw(ctx){
      if(this.hp159===0){
        const atlas=Art.get('llewRecover159');
        if(!atlas)return;
        const t=Math.floor((G.tick-this.fell159)/18)%4;
        const frame=quietWeather.matches?0:[0,1,2,1][t];
        ctx.save();
        ctx.translate(Math.round(this.x-G.cam.x),Math.round(this.y-G.cam.y));
        ctx.scale(this.face||1,1);
        ctx.drawImage(atlas,frame*136,0,136,104,-34,-52,68,52);
        ctx.restore();
      }else originalDraw.call(this,ctx);
      drawLlewHealth159(ctx,this);
    },
  });
  return ally;
};

const loadCompanionBefore159=loadMap;
loadMap=function(...args){
  companion159=null;
  const result=loadCompanionBefore159.apply(this,args);
  companion159=G.ents.find(entity=>entity.type==='moorCompanion')||null;
  return result;
};
