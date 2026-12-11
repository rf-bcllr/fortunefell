// Fortune Fell · guardiões 3D: joga a luta do guardião e fotografa avisos, golpes e as fases.
// Uso: [CAP=16] [JOGO=/myriadd/jogo.html] [Q='?sem3d=1'] node cdp-luta.mjs <saída> <porta> <tag> [1600x900]
// CAP: 14 Caryaxis, 15 Jörmadhra, 16 Nwyasách. As fases forçadas (openFissure/breakPlate) são do Nwyasách: troque para cada guardião.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [outDir, port, tag, size = '1600x900'] = process.argv.slice(2);
const [VW, VH] = size.split('x').map(Number);
mkdirSync(outDir, { recursive: true });
const dbg = 9334 + Number(port) % 10;
rmSync(join(tmpdir(), 'ff-guardioes-3d-luta'), { recursive: true, force: true });
const chrome = spawn(process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader', `--remote-debugging-port=${dbg}`, `--user-data-dir=${join(tmpdir(), 'ff-guardioes-3d-luta')}`,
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
const errs=[];
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method==='Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text); if (m.method==='Runtime.consoleAPICalled' && /error|warn/.test(m.params.type)) errs.push(m.params.args.map(a=>a.value||a.description).join(' ')); });
await send('Page.navigate', { url: `http://localhost:${port}${process.env.JOGO || '/myriadd/jogo.html'}${process.env.Q||""}` });
await sleep(1500);
await ev(`for(let i=0;i<300&&!(window.__ff&&document.querySelector('#boot')?.hidden&&document.querySelector('#menu.onTitle'));i++)await w(200);await w(800)`);
await ev(`__ff.Menu.close();__ff.CHAPTERS[${process.env.CAP || 16}].go();__ff.G.hp=99;__ff.G.maxHp=Math.max(__ff.G.maxHp,5)`);
const keep = () => ev(`__ff.G.hp=Math.max(__ff.G.hp,3);const d=document.querySelector('#dlg');return d&&!d.hidden?'dlg':''`).then(async r => { if (r==='dlg') await key('Enter'); });
const boss = `const b=__ff.G.ents.find(e=>e.type==='boss');`;
for (let i=0;i<40;i++){ await keep(); const a=await ev(boss+`return b&&b.active`); if(a) break; await sleep(500); }
const info = () => ev(boss+`return JSON.stringify({ph:b.phase,mode:b.mode,eff:b.effect,clock:b.clock,tick:b.tick,n3d:!!window.__n3d})`);
// percorre ataques da fase 0, tirando fotos em momentos de aviso e ataque
let n=0;
for (let i=0;i<120 && n<8;i++){ await keep(); const s=JSON.parse(await info());
  if ((s.mode==='warning'&&s.clock<14)||(s.mode==='attack'&&s.clock>8&&s.clock<30)) { await shot(`f0-${n++}-${s.mode}-${s.eff}`); await sleep(700);} else await sleep(120); }
await ev(boss+`b.openFissure()`); await sleep(900); await keep(); await shot('f1-fenda');
await ev(boss+`b.breakPlate()`); await sleep(1500); await keep(); await shot('f2-aberto');
n=0;
for (let i=0;i<120 && n<4;i++){ await keep(); const s=JSON.parse(await info());
  if ((s.mode==='warning'&&s.clock<10)||(s.mode==='attack'&&(s.eff!=='pull'?s.clock>8&&s.clock<30:s.clock>48&&s.clock<58))) { await shot(`f2-${n++}-${s.mode}-${s.eff}`); await sleep(700);} else await sleep(100); }
console.log(await info());
console.log('ERRS', JSON.stringify(errs.slice(0,8)));
ws.close(); chrome.kill();
