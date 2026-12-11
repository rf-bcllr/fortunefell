const stormspawn153={chance:.28,limit:2,cloud:112,shock:111,sight:124,range:110,hover:14};
ART_PNG.stormspawn_2x='ff153/stormspawn.png';
ASSET_SPEC.stormspawn_2x={width:960,height:80,alpha:true,category:'sprite',required:true};
ENEMY_DEF.stormspawn={...ENEMY_DEF.stormcrow,w:21,h:21,hp:2,gold:5};
const stormIdleFrames153=[0,1,3,2,1,0,2,3];
const stormSparkColors153=['#7560cc','#b38eff','#e8e7ff','#e2f9ff'];
const stormGildedFrames153=[];

function stormFooting153(column,row){
  if(column<1||column>=G.map.w-1||row<2)return false;
  const floor=tileAt(column,row);
  return (floor===T_SOLID||floor===T_ONEWAY)&&tileAt(column,row-1)===T_EMPTY&&tileAt(column,row-2)!==T_SOLID;
}
function spawnStorm153({x,y},random=Math.random){
  const col=Math.floor(x/TS),row=Math.round(y/TS);
  if(!stormFooting153(col,row)) return null;
  const live=G.ents.filter(e=>!e.dead&&(e.type==='enemy'||e.type==='moorCompanion'));
  if(live.some(e=>Math.abs(e.x-x)<27&&Math.abs(e.y-y)<48) || live.filter(e=>e.kind==='stormspawn').length>=stormspawn153.limit) return null;
  if(random()>=stormspawn153.chance) return null;
  let left=col,right=col;
  while(stormFooting153(left-1,row))left--;
  while(stormFooting153(right+1,row))right++;
  const entity=makeEnt({type:'stormspawn',kind:'stormspawn',tx:(x-8)/TS,ty:row,left:left*TS+12,right:(right+1)*TS-12});
  G.ents.push(entity);
  puffFx(x,y-26,12,stormSparkColors153,1.5,23,-.015);
  entity.burstAge=0;
  return entity;
}
function stormLineClear153(fromX,fromY,toX,toY){
  const steps=Math.ceil(Math.hypot(toX-fromX,toY-fromY)/8);
  for(let i=1;i<steps;i++)if(solidPoint(lerp(fromX,toX,i/steps),lerp(fromY,toY,i/steps)))return false;
  return true;
}
function fireStorm153(fromX,fromY,target){
  const angle=Math.atan2(target.y-fromY,target.x-fromX);
  const shot=newShot(fromX,fromY,Math.cos(angle)*2.8,Math.sin(angle)*2.8,0,'#8fdafc',2);
  shot.life=60;
  shot.draw=function(ctx){
    const px=Math.round(this.x-G.cam.x),py=Math.round(this.y-G.cam.y);
    const colors=this.frozenT>0?['#f4dbff','#b375e5']:['#f1fdff','#7dbef6'];
    for(let i=0;i<7;i++){
      const bend=i===3||i===4?2:0;
      ctx.fillStyle=colors[Number(i>2)];
      ctx.fillRect(Math.round(px-Math.cos(angle)*i-Math.sin(angle)*bend),Math.round(py-Math.sin(angle)*i+Math.cos(angle)*bend),i<3?2:1,i<3?2:1);
    }
  };
  G.ents.push(shot);
  Snd.fx('tink');
}
function stormFrame153(entity){
  if(entity.stage===2)return 10;
  const age=entity.modeAge;
  if(entity.mode==='cloud'){
    if(entity.frozenT>0)return 10;
    if(stormspawn153.cloud-age<8)return age>stormspawn153.cloud-4?8:9;
    return 10+((age>>3)&1);
  }
  if(entity.wind)return entity.wind.fire-age>8?4:5;
  if(entity.burstAge<8)return entity.burstAge<3?6:7;
  if(stormspawn153.shock-age<8)return age>stormspawn153.shock-4?9:8;
  return stormIdleFrames153[Math.floor(age/4)%stormIdleFrames153.length];
}
function drawStormSparks153(ctx,x,y,entity){
  if(quietWeather.matches||entity.stage===2||entity.mode!=='shock')return;
  const casting=!!entity.wind;
  const bursting=entity.burstAge<8;
  if(!casting&&!bursting&&entity.modeAge%13>4)return;
  const t=casting?16-(entity.wind.fire-entity.modeAge):entity.modeAge;
  const base=(entity.phase+t*.11)% (Math.PI*2);
  ctx.save();
  const count=casting||bursting?4:2;
  for(let index=0;index<count;index++){
    const angle=base+index*Math.PI*(3-Math.sqrt(5));
    const radius=casting?19-(t%8)*.78:bursting?13+entity.burstAge*.9:14+index*3;
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const sx=Math.round(x+dx*radius),sy=Math.round(y+dy*radius);
    ctx.globalAlpha=bursting?1-entity.burstAge/10:.72;
    ctx.fillStyle=stormSparkColors153[index%2];
    ctx.fillRect(sx+Math.round(dx*2),sy+Math.round(dy*2),1,1);
    ctx.fillRect(sx,sy,2,1);
    ctx.fillStyle=stormSparkColors153[2+index%2];
    ctx.fillRect(sx,sy,1,1);
  }
  ctx.restore();
}
ENT.stormspawn=e=>{
  const n=ENT.enemy(e);
  const originalArrow=n.arrowAt,originalMelee=n.meleeAt;
  const ground=n.y;
  return Object.assign(n,{
    type:'enemy',spectral:true,layer:1,mode:'shock',modeAge:0,restY:ground,wind:null,burstAge:8,
    hitBox(){return {x:this.x-11,y:this.y-24,w:22,h:20};},
    update(){
      if(G.lock||G.dead)return;
      if(this.flash>0)this.flash--;
      if(this.stage===2){this.vy=Math.min(4,this.vy+.2);if(moveY(this,this.vy))this.vy=0;return;}
      if(this.frozenT>0){this.frozenT--;return;}
      if(this.burstAge<8)this.burstAge++;
      if(this.stage===1 && --this.hitT<=0){this.stage=0;this.hits=0;}
      if(++this.modeAge>stormspawn153[this.mode]){
        this.mode=this.mode==='cloud'?'shock':'cloud';this.modeAge=0;this.wind=null;
      }
      const p=pl(), bodyY=this.y-13;
      const sight=p&&Math.abs(p.x-this.x)<stormspawn153.sight&&Math.abs((p.y-14)-bodyY)<50&&stormLineClear153(this.x,bodyY,p.x,p.y-14);
      if(!this.wind){
        const goal=sight?p.x-Math.sign(p.x-this.x)*28:this.baseX;
        const step=clamp(goal-this.x,-.76,.76);
        if(this.left<=this.right)moveX(this,clamp(this.x+step,this.left,this.right)-this.x);
      }
      this.y=this.restY-stormspawn153.hover+Math.round(Math.sin(G.tick*.086+this.phase)*3);
      if(this.mode==='shock'&&(this.modeAge===22||this.modeAge===72)&&sight&&Math.abs(p.x-this.x)<stormspawn153.range)
        this.wind={x:p.x,y:p.y-13,fire:this.modeAge+16};
      if(this.wind && this.modeAge>=this.wind.fire){
        fireStorm153(this.x,this.y-14,this.wind);
        puffFx(this.x,this.y-12,5,stormSparkColors153,1.3,13,-.015);
        this.burstAge=0;
        this.wind=null;
      }
    },
    arrowAt(arrow){
      if(this.stage!==2&&this.mode==='shock')return false;
      const hit=originalArrow.call(this,arrow);
      if(hit&&this.stage===2){this.mode='cloud';this.modeAge=0;this.wind=null;}
      return hit;
    },
    meleeAt(attack){
      if(!overlap(attack,this.hitBox()))return false;
      if(this.stage===2)return originalMelee.call(this,attack);
      if(this.mode==='shock'&&attack.owner===pl()){
        hurtPlayer(1,this.x,'enemy');
        this.burstAge=0;
        puffFx(this.x,this.y-12,9,stormSparkColors153,1.4,14,0);
        Snd.fx('tink');
      }
      return true;
    },
    draw(ctx){
      const frame=stormFrame153(this);
      const src=Art.cell('stormspawn_2x',frame,80,80,12);
      if(!src)return;
      const px=Math.round(this.x-G.cam.x),py=Math.round(this.y-G.cam.y)-12;
      let paint=src;
      if(this.stage===2)paint=stormGildedFrames153[12]??=goldify(src);
      else if(this.stage===1&&this.mode==='cloud')paint=stormGildedFrames153[frame]??=goldify(src,.5);
      drawStormSparks153(ctx,px,py,this);
      ctx.drawImage(paint,px-20,py-20,40,40);
      if(this.frozenT>0&&this.stage!==2)frozenAura(ctx,px,py,16);
    },
  });
};
