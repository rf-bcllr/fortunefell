const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
const errors=[];
let p=await b.newPage({viewport:{width:1024,height:576}});p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,90)));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,100))});p.on('pageerror',e=>errors.push(e.message))
await p.goto(process.env.FF_URL||'http://127.0.0.1:8895/public/demos/v194/myriadd/jogo.html');await p.waitForFunction(()=>window.__ff);await p.waitForTimeout(3000)
console.log(await p.evaluate(()=>{
const {G,Dlg,Menu,ENT,warp,stepScript,Script}=__ff;Menu.close()
let runs=[]
for(const [map,id,n] of [['ih','childI',5],['out','child',3],['out','farmer',3],['ec','bobo_corte',2],['garden','gardenerP',3]]){
warp({audienceDone:1,mirante:1,irlyn_garden_scene:1},[],map,'bridge')
const npc=G.ents.find(e=>e.id===id&&e.interact)||ENT.npc({id,type:'npc',x:30,y:160})
let lines=[]
for(let i=0;i<n;i++){
 npc.interact();stepScript()
 if(!Dlg.active)throw Error('no dialogue '+id)
 lines.push(Dlg.full.slice(0,42));Dlg.close();stepScript()
 if(Dlg.active||Script.gen)throw Error('chain '+id+': '+Dlg.full)
}
runs.push([id,...lines])
}
return runs
}))
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}})()
