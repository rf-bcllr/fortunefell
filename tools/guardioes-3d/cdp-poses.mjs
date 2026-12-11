// Fortune Fell · guardiões 3D: salva o canvas do modelo a 3× em cada pose, com um chefe de mentira.
// Uso: [JOGO=/myriadd/jogo.html] [Q='?previa=nwyasach3d-v2'] node cdp-poses.mjs <saída> <porta> <tag>
// O objeto fb tem só os campos que nwyasach3d.js lê; ajuste para cada guardião.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [outDir, port, tag, size = '1600x900'] = process.argv.slice(2);
const [VW, VH] = size.split('x').map(Number);
mkdirSync(outDir, { recursive: true });
const dbg = 9334 + Number(port) % 10;
rmSync(join(tmpdir(), 'ff-guardioes-3d-poses'), { recursive: true, force: true });
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader', `--remote-debugging-port=${dbg}`, `--user-data-dir=${join(tmpdir(), 'ff-guardioes-3d-poses')}`,
  `--window-size=${VW},${VH}`, '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 60 && !ws; i++) {
  await sleep(200);
  try { const list = await (await fetch(`http://127.0.0.1:${dbg}/json`)).json(); const p = list.find(t => t.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch {}
}
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const pending = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = await send('Runtime.evaluate', { expression: `(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));${expr}})()`, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) console.log('ERR', JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result?.result?.value; };
const key = async (code, k = code) => { for (const type of ['keyDown', 'keyUp']) { await send('Input.dispatchKeyEvent', { type, code, key: k, windowsVirtualKeyCode: { Escape: 27, KeyE: 69, ArrowDown: 40, Enter: 13 }[code] || 0 }); await sleep(90); } await sleep(250); };
const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${outDir}/${tag}-${name}.png`, Buffer.from(r.result.data, 'base64')); console.log('shot', name); };
const clickText = t => ev(`const b=[...document.querySelectorAll('#menu button')].find(b=>b.textContent.includes(${JSON.stringify(t)}));if(b){b.click();await w(800);return 'ok'}return 'missing'`);
await send('Emulation.setDeviceMetricsOverride', { width: VW, height: VH, deviceScaleFactor: 1, mobile: false });
await send('Runtime.enable');
const page = new URL(process.env.JOGO || '/myriadd/jogo.html', `http://localhost:${port}`);
page.search = process.env.Q || '';
page.searchParams.set('r', String(Date.now()));
await send('Page.navigate', { url: page.href });
await ev(`for(let i=0;i<200&&!window.__n3d;i++)await w(100)`);
// chefe de mentira, só com o que o módulo lê
await ev(`window.fb={tick:0,phase:0,mode:'wait',effect:'fall',clock:0,x:0,y:0,flash:0,done:false,direction:1,
 spec:{warning:[60,0,38],clampRenew:480},clamps:[{side:-1,hp:3,renew:0},{side:1,hp:3,renew:0}],seamClock:0,sweepWaves:[{side:1,at:0},{side:-1,at:79}],
 fissurePull(){return {side:1,frame:30,exert:1,slide:1}},revealed(){return false},impact(){},burst(){}};
 window.run=(n)=>{for(let i=0;i<n;i++){fb.tick++; if(fb.mode==='attack')fb.clock++; __n3d.update(fb);} };
 window.grab=()=>{const c=document.createElement('canvas');c.width=361*3;c.height=280*3;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#2a2f52';x.fillRect(0,0,c.width,c.height);x.drawImage(__n3d.canvas,0,0,c.width,c.height);return c.toDataURL('image/png').split(',')[1];};`);
const save = async name => { const d = await ev(`return grab()`); writeFileSync(`${outDir}/${tag}-${name}.png`, Buffer.from(d,'base64')); console.log('pose', name); };
await ev(`run(5)`); await save('repouso');
await ev(`fb.mode='warning';fb.effect='fall';run(60)`); await save('golpe-topo');
await ev(`fb.mode='attack';fb.clock=0;run(10)`); await save('golpe-chao');
await ev(`fb.mode='warning';fb.effect='sweep';run(60)`); await save('varrida-aviso');
await ev(`fb.mode='attack';fb.clock=0;run(20)`); await save('varrida');
await ev(`fb.mode='wait';fb.phase=2;run(40)`); await save('aberto');
ws.close(); chrome.kill();
