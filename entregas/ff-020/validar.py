"""Capture a release comparison through the three Guardian chapter entry points."""

import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
repo=Path(__file__).resolve().parents[2]
version=os.getenv('FF_VERSION','v167')
root=repo/'public/demos'/version/'myriadd'
out=Path(os.getenv('FF_QA',tempfile.gettempdir()))/sys.argv[1]
baseline='release' in sys.argv
reference=os.getenv('FF_REF','v166')
out.mkdir(parents=True,exist_ok=True)
runtime='jogo-d6ca5ca280fb.js'
guardians='guardians/guardians-caryaxis.js'
def source(path):
    return (subprocess.check_output(['git','show',f'{reference}:public/demos/v166/myriadd/{path}'],cwd=repo).decode()
            if baseline else (root/path).read_text())
code, tail=source(runtime).rsplit('\n})();',1)
code=code.replace('function frame(t) {\n  requestAnimationFrame(frame);',
                  'function frame(t) {\n  requestAnimationFrame(frame);\n  if(window.guardianQA?.b)return;')
code+="""
const modelFrames={g:0,i:0};
for(const [kind,setter] of [['g','setCaryaxisPreview'],['i','setJormadhraModel']]){
  const api=window.FFGuardians, set=api[setter];
  api[setter]=factory=>set.call(api,async()=>{
    const model=await factory();
    if(!model)return null;
    const draw=model.draw.bind(model);
    model.draw=(...args)=>{
      const painted=draw(...args);
      if(painted)modelFrames[kind]++;
      return painted;
    };
    return model;
  });
}
window.guardianQA={
  start(label,kind) {
    if(Menu.active)Menu.close();
    CHAPTERS.find(chapter=>chapter.n[0]===label).go();
    Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();
    const b=G.ents.find(e=>e.kind===kind);
    b.begin();G.lock=false;G.fade=G.fadeTo=G.bar=G.shake=0;G.opts.sound=false;G.state='paused';
    this.b=b;this.kind=kind;this.original=[b.x,b.y];this.frame();
  },
  frame(shift=0) {
    const b=this.b;
    G.cam.x=this.original[0]-200+shift;G.cam.y=this.original[1]-207;G.shake=0;
    G.tick=67;G.playFrames=67;
    document.querySelector('#caption').hidden=true;
    document.querySelector("#title").hidden=true;
    document.querySelector("#menu").hidden=true;
    document.querySelector("#zone").hidden=true;
    render();
  },
  setup(frame, phase=0) {
    const b=this.b;
    if(this.kind==='i') {b.wind=frame;b.tick=frame;G.player.x=b.x-74;G.player.y=b.y;G.player.onGround=true;}
    if(this.kind==='g'||(this.kind==='i'&&frame===-4)){
      const [bx,by]=this.original, m=G.map, runs=[];
      for(let row=0;row<m.h;row++)for(let col=0;col<m.w;){
        if(m.t[row*m.w+col]!==T_ONEWAY){col++;continue;}
        const start=col++;
        while(m.t[row*m.w+col]===T_ONEWAY&&col<m.w)col++;
        const cx=clamp(bx,start*TS+6,col*TS-6);
        const side=this.kind==='i'||(frame===2?cx>bx:cx<bx);
        if(side&&Math.abs(cx-bx)<160&&by-row*TS>38&&by-row*TS<160)runs.push([cx,row*TS,col-start]);
      }
      const [x,y]=runs.sort((a,c)=>Math.abs(a[0]-bx)-Math.abs(c[0]-bx))[0];
      G.player.x=x;G.player.y=y-1;G.player.vx=G.player.vy=0;
      moveY(G.player,2);
      if(!G.player.onGround||G.player.y!==y)throw new Error('Idhrí did not land on the platform');
      if(this.kind==='g'&&frame)b.lanes=[{x:bx+110,t:frame===1?19:-5,width:34}];
    }
    if(this.kind==='e'&&phase){
      if(!arenaStorm.opened){
        const c=b.clamps[1];
        while(c.hp){c.flash=0;b.hitClamp(c);}
      }
      if(phase===4){
        if(b.clamps[0].hp===3)b.hitClamp(b.clamps[0]);
        b.clamps[0].flash=0;
      }
      if(phase===5){
        if(b.phase!==2){
          const c=b.clamps[0];
          while(c.hp){c.flash=0;b.hitClamp(c);}
          b.breakPlate();
          if(!G.rings.includes('perc'))G.rings.push('perc');
          if(!b.arrowAt({x:b.core.x,y:b.core.y,mode:'perc'}))throw new Error('Core reveal failed');
        }
        b.tick=b.coreBorn+frame-200;
        b.coreReveal=frame===280?17:b.spec.coreWindow;
      }
      arenaStorm.age=frame;arenaStorm.skyFlash=0;
      if(phase===5)arenaStorm.ruinAge=frame-177;
      if(phase<5)b.tick=frame;
      b.updateLooseChains();
      const x=b.x+(phase===1?150:225);
      arenaStorm.strike=phase>=4?null:{x,y:b.y,top:b.y-188,variant:phase===2?2:1,age:MOOR_WARNING+(phase===3?-15:1)};
    }
    this.frame(phase===2?32:0);
    return {boss:[b.x,b.y],cam:[G.cam.x,G.cam.y],player:[G.player.x,G.player.y], wind:b.wind,
      clamps:b.clamps?.map(c=>[c.x-G.cam.x,c.y-G.cam.y,c.hp,c.side]),
      storm:arenaStorm&&arenaStorm.boss===b?{opened:arenaStorm.opened,age:arenaStorm.age,strike:arenaStorm.strike}:null};
  },
  checkChamber(){
    const {b}=this;
    const m=G.map,center=(m.gileadArena.left+m.gileadArena.right+1)*TS/2;
    if(b.x!==center)throw new Error('Caryaxis is off center');
    const platforms=[0,0];
    for(let row=m.gileadArena.top;row<m.gileadArena.floor;row++){
      for(let col=m.gileadArena.left;col<=m.gileadArena.right;col++){
        if(m.t[row*m.w+col]!==T_ONEWAY)continue;
        const offset=(col+.5)*TS-center;
        if(Math.abs(offset)<7*TS)throw new Error('A deck overlaps Caryaxis');
        platforms[offset<0?0:1]++;
      }
    }
    if(platforms.some(count=>!count))throw new Error('A lateral route is missing');
    return platforms;
  },
  checkProjection(){
    const storm=arenaStorm,{boss,rightClasp}=storm;
    const ctx=mkc(W,H).getContext('2d');
    const camera={x:boss.x-200,y:boss.y-207};
    const aperture=arenaBreachScreen(camera);
    if(aperture.x!==rightClasp.x-camera.x||aperture.y!==rightClasp.y-camera.y)
      throw new Error('The opening is detached from its clasp');
    const shifted=arenaBreachScreen({x:camera.x+32,y:camera.y+8});
    if(shifted.x!==aperture.x-32||shifted.y!==aperture.y-8)
      throw new Error('Opening drifts with camera');
    const rain=[];
    ctx.fillRect=(...args)=>rain.push(args);
    drawArenaRain(ctx,camera);
    const floor=boss.y-camera.y;
    if(rain.length<40||rain.some(([,y])=>y<aperture.y-21||y>floor))
      throw new Error('Arena rain escaped the breach-to-floor range');
    const entry=rain.filter(([,y])=>y<aperture.y+8);
    if(!entry.length||entry.some(([x])=>Math.abs(x-aperture.x)>32))
      throw new Error('Rain is not entering through the breach');
    const rocks=[];
    ctx.drawImage=(...args)=>rocks.push(args);
    storm.ruinAge=25;
    drawArenaCaveIn(ctx,camera);
    if(!rocks.length)throw new Error('Phase III masonry is missing');
    return {rain:rain.length,rocks:rocks.length,aperture};
  },
  startFinale(withLlewlas,lang){
    document.querySelector('#arcanaEnd')?.remove();
    this.start('Guardião de Éhrein · Nwyasách','e');
    G.lang=lang;
    if(withLlewlas)G.ents.push({type:'moorCompanion',id:'llewlas',x:pl().x+24,y:pl().y});
    G.state='play';
    this.b.done=true;
    this.b.active=false;
    run(finaleScene(this.b));
  },
  advanceFinale(){
    if(Dlg.active)Dlg.close();
    for(let i=0;i<900&&Script.gen;i++){
      update();
      if(Dlg.active){
        const shot=G.paint?.ehreinShot;
        if(!shot||!Art.get('ehrein_finale_'+shot))throw new Error('Reaction is missing painted scene');
        if(document.querySelector('#arcanaEnd'))throw new Error('Results appeared before the fall');
        Dlg.shown=Dlg.full.length;
        document.querySelector('#dlgText').textContent=Dlg.full;
        this.frame();
        return {who:Dlg.who,line:Dlg.full,shot};
      }
    }
    return {ending:G.state==='end'&&!!document.querySelector('#arcanaEnd'), state:G.state, blocked:!!Script.gen};
  },
  getStatus() {
    const b=this.b;
    const art=Art.get('nwyasach_clasps');
    return {gfx:[window.__n3dStatus,modelFrames.g,modelFrames.i],mode:b.mode,hp:b.hp,atlas:art&&[art.width,art.height]};
  }
};
})();"""+tail
url=os.getenv('FF_URL',f'http://127.0.0.1:3862/demos/{version}/myriadd/jogo.html')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    page=browser.new_page(viewport={'width':1600,'height':900},reduced_motion='no-preference')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
    page.route('**/jogo-d6ca5ca280fb.js?v=*',lambda r:r.fulfill(body=code,content_type='text/javascript'))
    if baseline:
        def original_atlas(data):
            return lambda route: route.fulfill(body=data,content_type='image/webp')
        for atlas in ('atlas-core-singularity.webp','atlas-dark-core.webp'):
            binary=subprocess.check_output(['git','show',f'{reference}:public/demos/v166/myriadd/guardians/{atlas}'],cwd=repo)
            page.route(f'**/{atlas}*',original_atlas(binary))
        page.route('**/guardians-caryaxis.js?v=*',lambda r:r.fulfill(body=source(guardians),content_type='text/javascript'))
        page.route('**/ff160/jormadhra3d.js?v=*',
                   lambda r:r.fulfill(body=source('ff160/jormadhra3d.js'),content_type='text/javascript'))
    page.goto(url+('?sem3d=1' if '2d' in sys.argv else '?qa=1'),wait_until='domcontentloaded')
    page.wait_for_function("window.guardianQA && document.querySelector('#boot').hidden",timeout=90000)
    state={}
    for title,kind,frames in [('Guardião de Gileád · Caryaxis','g',[(0,0),(1,0),(2,0)]),('Guardião de Iomadh · Jörmadhra','i',[(-4,0),(-1,0),(55,0),(103,0),(121,0),(139,0)]),('Guardião de Éhrein · Nwyasách','e',[(0,0),(75,3),(112,1),(140,2),(149,4),(205,5),(248,5),(280,5)])]:
        if os.getenv('FF_GUARDIAN',kind)!=kind: continue
        page.evaluate("args=>guardianQA.start(...args)",[title,kind])
        if '2d' not in sys.argv:
            idx={'g':1,'i':2,'e':0}[kind]
            page.wait_for_function("(idx)=>{guardianQA.frame();return idx===0?guardianQA.getStatus().gfx[0]==='preview':guardianQA.getStatus().gfx[idx]>0;}",arg=idx,timeout=30000)
        else:
            page.wait_for_timeout(500)
        for f,phase in frames:
            name=f'{kind}-{f}'
            state[name]=page.evaluate("args=>guardianQA.setup(...args)",[f,phase])
            pixels=page.locator('#game').evaluate("canvas=>canvas.toDataURL('image/png').split(',')[1]")
            (out/f'{name}.png').write_bytes(base64.b64decode(pixels))
        if not baseline and kind=='g':
            state['gPlatforms']=page.evaluate('guardianQA.checkChamber()')
        state[kind]=page.evaluate("guardianQA.getStatus()")
        print(kind,state[kind],flush=True)
    if not baseline and 'e' in state:
        assert state['e']['atlas']==[210,42]
        assert state['e-0']['storm']['opened'] is False
        assert state['e-112']['storm']['opened'] is True
        assert state['e-140']['cam'][0]-state['e-112']['cam'][0]==32
        state['arenaProjection']=page.evaluate('guardianQA.checkProjection()')
        for companion,language in [(False,'pt'),(True,'en')]:
            page.evaluate('args=>guardianQA.startFinale(...args)',[companion,language])
            reactions=[]
            for _ in range(8):
                event=page.evaluate('guardianQA.advanceFinale()')
                if 'ending' in event:
                    assert event['ending'],event
                    break
                if '2d' not in sys.argv and language=='en' and event['who']=='idhri':
                    page.screenshot(path=str(out/f"final-{event['shot']}.png"),timeout=25000)
                reactions.append(event)
            assert list(dict.fromkeys(event['shot'] for event in reactions))==['guardian','wheel','shrine','fall'],reactions
            assert [event['shot'] for event in reactions if event['who']=='llewlas']==(['guardian','shrine'] if companion else []),reactions
            state['finale-'+language]=reactions
    (out/'state.json').write_text(json.dumps({**state,'errors':errors},indent=2))
    assert not errors,errors
