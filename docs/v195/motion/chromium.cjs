const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
const p=await b.newPage({viewport:{width:1024,height:576}}),errors=[]
p.on('pageerror',e=>errors.push(String(e)))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.route('**/jogo-v190.js*',async route=>{let r=await route.fetch();await route.fulfill({response:r,body:(await r.text()).replace('window.__ff = {','window.__ff = {playerFrame,playerCell057,allyCell057,paintedHero057,paintAlly057,drawPlayer,')})})
await p.goto(process.env.URL057||'http://127.0.0.1:8895/public/demos/v195/myriadd/jogo.html')
await p.waitForFunction(()=>window.__ff&&__ff.Art.get('motion_llewlas'))
await p.waitForTimeout(2800)
await p.evaluate(()=>{const f=__ff;f.Menu.close();f.warp({mirante:1,audienceDone:1,hasBow:0},[],'em','bridge')})
await p.waitForTimeout(1600)
let result=await p.evaluate(()=>{
 const f=__ff,{G,Art}=f,p=G.player
 const e=G.ents.find(e=>e.type==='moorCompanion')||f.ENT.moorCompanion({type:'moorCompanion',face:1})
 if(!G.ents.includes(e))G.ents.push(e)
 Object.assign(p,{inv:0,onGround:true,vx:0,vy:0,face:1,anim:0,melee:0})
 Object.assign(e,{x:p.x+62,y:p.y,face:-1,hp159:5,motion:null,pose:0,stun:0,thrust:0,throwing:0,followDash:0})
 G.cam.x=p.x-142;G.cam.y=p.y-160;G.fade=G.fadeTo=0
 const shots={},seen=[new Set(),new Set()]
 const c=document.createElement('canvas');c.width=800;c.height=450;const ctx=c.getContext('2d');ctx.scale(2,2)
 function shot(key){f.render();shots[key]=document.querySelector('#game').toDataURL()}
 for(let t=0;t<360;t++){
  G.tick=t
  seen[0].add(f.playerCell057(p,f.playerFrame(p)));seen[1].add(f.allyCell057(e))
  if(t===0||t===60||t===87||t===149)shot('idle'+t)
 }
 for(const rings of [[],['tempo'],['perc'],['tempo','perc'],['perc','tempo']]){
  G.rings=rings
  for(let i=0;i<12;i++){
   Object.assign(p,{sprinting:true,sprintPhase:Math.floor(i/2),vx:2.65,anim:i/3})
   Object.assign(e,{running:true,motion:Math.floor(i/2),stride:i/6,face:1})
   if(!f.paintedHero057(p,f.playerFrame(p)))throw Error('hero')
   if(i===5)shot('sprint'+rings.join(''))
  }
 }
 for(let face of [1,-1])for(let extra of [{grip:{age:10,direction:face,x:p.x,y:p.y,max:20,left:19,climb:0}},{swimming:true,swimStroke:4},{dashLeft:10},{melee:7},{inv:60},{onGround:false,vy:-2}]){
  f.drawPlayer(ctx,{...p,face,...extra})
 }
 for(let extra of [{thrust:4},{throwing:8},{stun:4},{hp159:0,fell159:3},{swimming:true},{followDash:3}])if(!f.paintAlly057(ctx,{...e,...extra}))throw Error('ally')
 return {shots,seen:seen.map(s=>s.size),used:[...Art.used].filter(k=>k.startsWith('motion_')),missing:Art.fallbacks.filter(k=>k.includes('motion_'))}
})
for(let [k,s] of Object.entries(result.shots))fs.writeFileSync('./'+k+'.png',Buffer.from(s.split(',')[1],'base64'))
delete result.shots;console.log(result,errors)
if(errors.length||result.missing.length||result.seen.some(n=>n!==16)||result.used.length!==5)throw Error('failed')
}finally{await b.close()}
})()
