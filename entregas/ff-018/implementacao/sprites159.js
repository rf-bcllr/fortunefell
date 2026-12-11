const normalizedHero159=new WeakMap();
const normalizedLlew159=new Map();
const heroWaterFeet159={swim0:10,swim1:14,swim2:8,tread0:8,tread1:6,tread2:5};
function normalizedSprite159(source,height,feet=0){
  const box=FA_bounds(source);
  if(box.h<=0)return source;
  const scale=height/box.h, w=Math.round(box.w*scale);
  const left=Math.round((box.x-source.width/2)*scale);
  const width=2*Math.max(source.width/2,-left,left+w);
  const out=mkc(width,Math.max(source.height,height+feet)), ctx=out.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(source,box.x,box.y,box.w,box.h,width/2+left,out.height-feet-height,w,height);
  return out;
}
const heroHeight159={idle0:78,idle1:78,jump:76,fall:76,hurt:78,melee0:78,melee1:72,melee2:72,dash:76};
const heroGripHeight159={gripReach:82,gripHang:73,gripPull:81};
function normalizedGrip159(source,height){
  const box=FA_bounds(source);
  const scale=height/box.h, handX=72, handY=42;
  const out=mkc(source.width,source.height), ctx=out.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(source,box.x,box.y,box.w,box.h,
    Math.round(handX+(box.x-handX)*scale),Math.round(handY+(box.y-handY)*scale),
    Math.round(box.w*scale),height);
  return out;
}
const installBeforeSprites159=installFinalArt;
installFinalArt=function(){
  installBeforeSprites159();
  const before=idhriSprite;
  idhriSprite=function(frame,rings){
    const pair=before.call(this,frame,rings);
    const height=heroHeight159[frame]??heroGripHeight159[frame]??
      (/^(?:sprint|run)\d$/.test(frame)?78:frame.startsWith('swim')?70:frame.startsWith('tread')?78:0);
    if(!height)return pair;
    if(!normalizedHero159.has(pair[0]))normalizedHero159.set(pair[0],new Map());
    const poses=normalizedHero159.get(pair[0]);
    if(!poses.has(frame)){
      const detail=spriteDetail.get(pair[0]); 
      if(!detail)return pair;
      const normalized=heroGripHeight159[frame]?normalizedGrip159(detail,height):
        normalizedSprite159(detail,height,heroWaterFeet159[frame]||0);
      const logical=mkc(normalized.width/2,normalized.height/2);
      const ctx=logical.getContext('2d');ctx.imageSmoothingEnabled=false;
      ctx.drawImage(normalized,0,0,logical.width,logical.height);
      const result=FA_pair(logical);
      attachSpriteDetail(result,normalized);
      poses.set(frame,result);
    }
    return poses.get(frame);
  };
};
function drawLlewFrame159(ctx,img,key,frame,w,h,y,height,feet=0){
  const id=key+':'+frame+':'+height+':'+feet;
  if(!normalizedLlew159.has(id)){
    const cell=mkc(w,h), paint=cell.getContext('2d');
    paint.imageSmoothingEnabled=false;
    paint.drawImage(img,frame*w,0,w,h,0,0,w,h);
    normalizedLlew159.set(id,normalizedSprite159(cell,height,feet));
  }
  const art=normalizedLlew159.get(id);
  ctx.drawImage(art,-art.width/4,y-art.height/2,art.width/2,art.height/2);
}
