const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
let before=false;
let p=await b.newPage({viewport:{width:1024,height:576}});p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,90)));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,100))});await p.goto('http://127.0.0.1:8895/public/demos/v194/myriadd/jogo.html');await p.waitForFunction(()=>window.__ff);await p.waitForTimeout(3000)
console.log(await p.evaluate(()=>{
const {G,warp,Menu,ENT}=__ff;Menu.close();warp({audienceDone:1,mirante:1},[],'ga','bridge')
if(!G.flags.fieldGuide['Adarach'])throw Error('archive')
for(let i=0;i<2;i++){
let e=ENT.enemy({kind:'boar',type:'enemy',x:G.player.x,y:G.player.y})
if(!i&&G.flags.fieldGuide.Javali)throw Error('premature')
e.stage=2;e.meleeAt(e.hitBox())
if(!e.dead||!G.flags.fieldGuide.Javali)throw Error('kill')
}
return [Object.keys(G.flags.fieldGuide).length,G.cp]
}))
await p.reload();await p.waitForFunction(()=>window.__ff)
console.log(await p.evaluate(()=>{const sv=JSON.parse(localStorage.getItem('fortune-fell-myriadd-terreno-previa-v1'));if(!sv.flags.fieldGuide.Javali||!sv.flags.fieldGuide.Adarach||sv.cp.map!=='ga')throw Error('reload');return sv.cp}))
}finally{await b.close()}})()
