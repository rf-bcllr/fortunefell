// Coords in world pixels, on the four existing streaks in the damaged warehouse art.
const warehouseLeaks159=[
  {x:1536,y:115,width:1,bottom:176,period:59,offset:6},
  {x:1544,y:110,width:1,bottom:176,period:43,offset:29},
  {x:1554,y:112,width:1,bottom:176,period:49,offset:11},
  {x:1563,y:118,width:1,bottom:176,period:56,offset:34},
];
function warehouseLeaksActive159(map){
  return map?.id==='terr'&&window.__ff.v148.props.terrStores()==='terr_stores_damaged_2x';
}
function warehouseContact159(map,p){
  if(!warehouseLeaksActive159(map))return null;
  return warehouseLeaks159.find(leak=>Math.abs(p.x-leak.x)<=p.w/2+3&&p.y>=leak.y&&p.y-p.h<=leak.bottom)||null;
}
const warehouseBefore159=LEVELS.terr.drawBehindTerrain;
LEVELS.terr.drawBehindTerrain=function(ctx,camera){
  warehouseBefore159?.call(this,ctx,camera);
  if(!warehouseLeaksActive159(this)||camera.x+W<1534||camera.x>1565)return;
  ctx.save();
  for(const drip of warehouseLeaks159){
    const age=(G.tick+drip.offset)%drip.period;
    const x=Math.round(drip.x-camera.x);
    if(quietWeather.matches){
      ctx.fillStyle='#b4d4e0';ctx.fillRect(x,Math.round(drip.y-camera.y+10),1,3);
      continue;
    }
    const fall=.20*age*age, y=Math.round(drip.y+fall-camera.y);
    if(drip.y+fall<drip.bottom){
      ctx.fillStyle='#658da9';ctx.fillRect(x,y-2,1,3);
      ctx.fillStyle='#ddf3ff';ctx.fillRect(x,y+1,1,2);
    }else{
      const splash=age-Math.ceil(Math.sqrt((drip.bottom-drip.y)/.20));
      if(splash>=0&&splash<8){
        const ground=Math.round(drip.bottom-camera.y-1);
        const reach=1+Math.floor(splash/2);
        ctx.fillStyle='#aacddd';
        ctx.fillRect(x-reach,ground-1-Math.floor(Math.sin(splash*.43)*3),1,1);
        ctx.fillRect(x+reach,ground-Math.floor(Math.sin(splash*.4)*2),1,1);
      }
    }
  }
  ctx.restore();
};
