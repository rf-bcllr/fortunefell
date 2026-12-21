const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
const errors=[];
let p=await b.newPage({viewport:{width:1024,height:576}});p.on('pageerror',e=>console.log('ERROR',e.stack.slice(0,1200)));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,100))});p.on('pageerror',e=>errors.push(e.message))
await p.goto(process.env.FF_URL||'http://127.0.0.1:8895/public/demos/v194/myriadd/jogo.html');await p.waitForFunction(()=>window.__ff);await p.waitForTimeout(3000)
await p.evaluate(()=>{let {Menu,G,warp}=__ff;Menu.close();warp({audienceDone:1,mirante:1,auth_iomadh:1},[],'ih','bridge');let npc=G.ents.find(e=>e.id==='childI');G.player.x=npc.x-26;G.player.y=npc.y;G.cam.x=npc.x-200;G.cam.y=npc.y-150;console.log(npc.x)})
const shot=async name=>{await p.waitForTimeout(450);await p.screenshot({path:'./'+name+'.png'})}
await p.waitForTimeout(7700)
for(let i=1;i<=2;i++){
 await p.evaluate(()=>__ff.G.ents.find(e=>e.id==='childI').interact())
 await p.waitForTimeout(400);await p.keyboard.press('Enter');await shot('menina'+i)
 for(let n=0;n<8;n++){if(!await p.evaluate(()=>__ff.Dlg.active))break;await p.keyboard.press('Enter');await p.waitForTimeout(450)}
 const expected=i===1?'Códice atualizado':'Moinho'
 await p.waitForFunction(s=>document.querySelector('.discovery')?.textContent.includes(s),expected,{timeout:12000})
 await shot('aviso'+i);console.log(await p.evaluate(()=>[__ff.G.flags.fieldGuide,document.querySelector('.discovery')?.textContent]))
 await p.waitForTimeout(3300)
}
await p.keyboard.press('Escape');await p.getByText('Códice e Bestiário',{exact:true}).first().click({timeout:8000});await shot('myriadd')
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}})()
