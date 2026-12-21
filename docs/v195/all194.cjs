const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
let before=false,out=process.cwd(),cam=require('./cameras194.json');
const errors=[];
let p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,90)));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
p.on('pageerror',e=>errors.push(e.message))
await p.goto(process.env.FF_URL||'http://127.0.0.1:8895/public/demos/v194/myriadd/jogo.html');await p.waitForFunction(()=>window.__ff);await p.waitForTimeout(3000)
for(let k of 'mir out castle garden terr vault workshop royal_kitchen royal_bed chancery_room irlyn_room oracle_tower bean_cloud ih ic im gh gc ga gm eh ec em highwoods_river witchclearing witchhut gd id ed'.split(' ')){
await p.evaluate(k=>{__ff.Menu.close();__ff.warp({audienceDone:1,mirante:1,irlyn_garden_scene:1},[],k,'bridge')},k);await p.waitForTimeout(480)
let [url,pos,w,h,id]=await p.evaluate(([k,pos])=>{let {G,render}=__ff;G.fade=G.fadeTo=G.shake=0;let d=G.ents.find(e=>e.to===k[0]+'c');if(d&&['eh','gh'].includes(k)){G.player.x=d.x;G.player.y=d.y;G.cam.x=d.x-200;G.cam.y=40}if(pos)Object.assign(G.cam,pos);render();let c=document.querySelector('#game');return [c.toDataURL(),{x:G.cam.x,y:G.cam.y},c.width,c.height,G.map.id]},[k,cam[k]]);console.log(k,id,w,h);if(k!==id||(!before&&(w!==1600||h!==900||JSON.stringify(pos)!==JSON.stringify(cam[k]))))throw Error(k);cam[k]=pos;fs.writeFileSync(out+'/'+k+'.png',Buffer.from(url.split(',')[1],'base64'));if(before)fs.writeFileSync('pub/docs/ff-052/cameras.json',JSON.stringify(cam,null,2))}
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}})()
