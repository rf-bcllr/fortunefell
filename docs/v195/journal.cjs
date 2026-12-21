const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
const errors=[];
let p=await b.newPage({viewport:{width:1024,height:576}});p.on('pageerror',e=>console.log('ERROR',e.message.slice(0,90)));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,100))});p.on('pageerror',e=>errors.push(e.message))
await p.goto(process.env.FF_URL||'http://127.0.0.1:8895/public/demos/v194/myriadd/jogo.html');await p.waitForFunction(()=>window.__ff);await p.waitForTimeout(3000)
await p.evaluate(()=>{__ff.Menu.close();__ff.warp({audienceDone:1,mirante:1},[],'eh','bridge')});await p.waitForTimeout(1600)
const shot=async name=>{await p.waitForTimeout(430);await p.screenshot({path:'./'+name+'.png'})}
const read=()=>p.evaluate(()=>[__ff.G.flags.fieldGuide,document.querySelector('.discovery')?.textContent,__ff.Dlg.active])
console.log(await read())
await p.waitForTimeout(7500)
console.log(await p.evaluate(()=>{let {G,ENT}=__ff;const e=ENT.enemy({kind:'boar',type:'enemy',x:G.player.x,y:G.player.y});for(let i=0;i<20&&!e.dead;i++)e.meleeAt(e.hitBox());return [e.dead,fortunePages.length,fortuneCreatures.length]}))
await shot('vitoria');console.log(await read())
const talk=async t=>{await p.evaluate(t=>__ff.Dlg.open('fisher',t),t);for(let i=0;i<5;i++){await p.waitForTimeout(450);if(!await p.evaluate(()=>__ff.Dlg.active))break;await p.keyboard.press('Enter')}await p.waitForTimeout(620);console.log(await read())}
const a='A rainha Niobhán governa a ilha de Gileád.'
await talk(a);await p.waitForTimeout(4200);await shot('nova')
await talk(a);await p.waitForTimeout(4400)
await talk('A coroa de Gileád passa pela linhagem materna.');await shot('atualizada')
console.log(await p.evaluate(()=>JSON.parse(localStorage.getItem('fortune-fell-myriadd-terreno-previa-v1'))?.flags?.fieldGuide))
await p.keyboard.press('Escape');await p.waitForTimeout(700)
await p.getByText('Códice e Bestiário',{exact:true}).first().click({timeout:12000})
await p.locator('#folio nav button',{hasText:'Gileád'}).first().click({timeout:3000});await shot('registro')
await p.locator('#folio header button').nth(1).click();await shot('javali')
if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}})()
