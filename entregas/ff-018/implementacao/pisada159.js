const stompEnemies159=new Set(['boar','crow','sentinel','moth','thorn','beetle','plant','dog','stormcrow','hollow']);
const stompUpgrade159={
  k:'stomp',max:1,cost:()=>30,pt:'Pisada',en:'Stomp',
  dpt:'Cair sobre inimigos comuns causa dano físico.',
  den:'Landing on common enemies deals physical damage.',apply(){}
};
UPGRADES.push(stompUpgrade159);

function stomp159(p,previousFeet){
  if(!G.up.stomp||G.lock||G.dead||p.swimming||p.vy<=0||p.y<=previousFeet)return;
  let target=null, top=Infinity;
  for(const foe of G.ents){
    if(foe.type!=='enemy'||foe.dead||foe.isHollowKing||!stompEnemies159.has(foe.kind)||!foe.meleeAt)continue;
    const body=foe.hitBox?.()||boxOf(foe);
    if(body.y>=top||previousFeet>body.y+.5||p.y<body.y||
       p.x+p.w/2<=body.x+1||p.x-p.w/2>=body.x+body.w-1)continue;
    target=foe;top=body.y;
  }
  if(!target)return;
  const body=target.hitBox?.()||boxOf(target);
  if(!target.meleeAt({owner:p,x:body.x,y:top,w:body.w,h:2}))return;
  focusIdhri159(target);
  p.y=top-.01;p.vy=-2.7;p.onGround=false;
  puffFx(p.x,top,5,['#f9e8c7','#cda78a'],1.35,15,.09);
}
