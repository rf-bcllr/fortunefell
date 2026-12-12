"""Exercise the real v161 game entry and capture the arena weather at 1600×900."""
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(os.getenv('FF161_QA','/tmp/fortune-fell-nwyasach-qa'))
build=Path(os.getenv('FF161_BUILD',str(Path(__file__).resolve().parents[2]/'public/demos/v161-revisada/myriadd')))
url=os.getenv('FF161_URL','http://127.0.0.1:3862/demos/v161-revisada/myriadd/jogo.html')
out=root/'arena'/'capturas'
out.mkdir(parents=True,exist_ok=True)
source,end=(build/'jogo-d6ca5ca280fb.js').read_text().rsplit('\n})();',1)
runtime=source+"""
window.arenaQA={
  get state(){return arenaStorm;}, tickArenaStorm, betweenGuardianAttacks,
  impactArenaStrike, spawnStorm153, stormFooting153, stormspawn153, drawArenaRain,
  get bay(){return arenaBay;}, Art, loadMap, die, tickWorld,
  warning:MOOR_WARNING,
  finishIntro(){Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();G.lock=false;},
};
})();"""+end

def check(label, predicate):
    if not predicate:
        raise AssertionError(label)
    print('PASS',label,flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN',shutil.which('chromium')),
      args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--renderer-process-limit=4'])
    errors=[]
    page=browser.new_page(viewport={'width':1600,'height':900})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.route('**/jogo-d6ca5ca280fb.js?v=*',lambda req:req.fulfill(body=runtime,content_type='text/javascript'))
    ev=page.evaluate;wait=page.wait_for_function
    def boot(query):
        page.goto(url+query,wait_until='domcontentloaded',timeout=90000)
        wait("window.arenaQA && document.querySelector('#boot').hidden",timeout=95000)
    def chapter():
        ev("""()=>{const f=__ff;f.Menu.close();f.CHAPTERS.find(c=>c.n[0].includes('Nwyasách')).go();f.G.opts.sound=false;
          arenaQA.finishIntro();const b=f.G.ents.find(e=>e.kind==='e');b.begin();f.G.fade=f.G.fadeTo=0;}""")
    def frame(name, center=122):
        ev("""center=>{const g=__ff.G,b=g.ents.find(e=>e.kind==='e');
          g.cam.x=b.x-center;g.cam.y=b.y-196;g.shake=0;g.flash=0;g.bar=0;g.state='paused';
          __ff.renderNow();}""", center)
        page.wait_for_timeout(75)
        page.screenshot(path=str(out/f'{name}.jpg'),quality=92,timeout=20000)

    boot('?sem3d=1' if os.getenv('FF161_RENDER')=='sprite' else '?teste=1')
    chapter()
    if os.getenv('FF161_RENDER')!='sprite':
        wait("window.__n3dStatus==='preview'",timeout=45000)
    else:
        check('sem3d força o sprite',ev('!window.__n3d'))
    check('Módulo de alvenaria carregado',ev("arenaQA.Art.get('nwyasach_arena_bay')?.naturalWidth===672 && arenaQA.Art.get('nwyasach_arena_bay').naturalHeight===426 && !!arenaQA.state"))
    ev("""()=>{const {G:g}=__ff,b=arenaQA.state.boss;g.player.x=b.x+92;g.player.y=b.y;
      window.originalTerrain=g.map.t.slice();window.initialHp=b.hp;window.originalFloor=b.y;}""")
    frame('01-inteira')
    both=ev("""()=>{const a=arenaQA,s=a.state,b=s.boss;
      const shatter=clamp=>{for(let i=0;i<b.spec.clampHP;i++){clamp.flash=0;b.arrowAt({x:clamp.x,y:clamp.y,mode:'gold'});}};
      shatter(b.clamps[0]);const first=[s.opened,b.phase,b.clamps[0].hp];
      shatter(b.clamps[1]);return [first,[s.opened,b.phase,b.clamps[1].hp],b.hp===initialHp,b.y===originalFloor];}""")
    check('A segunda presilha abre a arena e a fenda original',both==[[False,0,0],[True,1,0],True,True])
    frame('02-ruptura')
    timing=ev("""()=>{const a=arenaQA,s=a.state,b=s.boss,g=__ff.G;
      b.phase=1;s.wait=0;s.strike=null;b.fissureAge=0;a.tickArenaStorm();
      const refusesDanger=s.strike===null;
      b.fissureAge=18;a.tickArenaStorm();
      const canWarn=!!s.strike&&s.strike.age===0;
      const previewAge=s.strike?.age;g.lock=true;a.tickArenaStorm();g.lock=false;
      const pauses=s.strike?.age===previewAge;
      if(s.strike){s.strike.age=20;s.age=64;}
      return [refusesDanger,canWarn,pauses,b.fissureAge];}""")
    check('Aviso com antecedência e suspensão durante bloqueio',timing==[True,True,True,18])
    frame('03-aviso')
    actual=ev("""()=>{const a=arenaQA,s=a.state,b=s.boss,g=__ff.G,p=g.player;
      const strike=s.strike, marked=strike.x, before=g.hp;
      strike.age=a.warning-1;b.fissureAge=72;
      p.x=marked;p.y=b.y-12;p.inv=0;g.opts.assist=false;
      a.tickArenaStorm();
      return [before,g.hp,marked,strike.x,strike.age,g.ents.filter(x=>x.arenaStormBoss===b).length];}""")
    check('Raio acerta Idhrí na abertura e não cria Stormspawn no impacto',actual[0]-actual[1]==1 and actual[2]==actual[3] and actual[4:]==[54,0])
    frame('04-impacto')
    strike_results=ev("""()=>{const a=arenaQA,s=a.state,b=s.boss,g=__ff.G,p=g.player;
      const strikes=[138,172,207,240].map(offset=>({x:b.x+offset,y:b.y,top:b.y-188,age:a.warning,variant:2}));
      p.x=b.x-80;p.inv=0;
      const hp=g.hp, count=()=>g.ents.filter(e=>e.kind==='stormspawn'&&e.arenaStormBoss===b).length;
      a.impactArenaStrike(s,strikes[0],()=>.30);const exact=count();
      a.impactArenaStrike(s,strikes[0],()=>.29999);const below=count();
      const secondAt=[strikes[1],{...strikes[0],x:strikes[0].x+3}];
      a.impactArenaStrike(s,secondAt[1],()=>0);const occupied=count();
      a.impactArenaStrike(s,secondAt[0],()=>.285);const two=count();
      for(const strike of strikes.slice(2))a.impactArenaStrike(s,strike,()=>0);
      const capped=count();
      s.strike=strikes[2];s.age=111;
      const before=g.ents.length;const enemy=g.ents.find(e=>e.kind==='stormspawn');
      p.x=enemy.x-45;p.y=b.y;enemy.mode='shock';enemy.modeAge=21;
      enemy.update();for(let i=0;i<16;i++)enemy.update();
      return {exact,below,occupied,two,capped,noDamage:g.hp===hp,shot:g.ents.slice(before).some(e=>e.type==='shot'&&e.arenaStormBoss===b),
        terrain:g.map.t.every((tile,i)=>tile===originalTerrain[i])};}""")
    check('30% estritos, limite de dois e ocupação respeitada na arena',strike_results=={
      'exact':0,'below':1,'occupied':1,'two':2,'capped':2,'noDamage':True,'shot':True,'terrain':True})
    frame('05-stormspawn')
    natural=ev("""()=>{const a=arenaQA,s=a.state,b=s.boss,g=__ff.G;
      b.openFissure();s.strike=null;s.wait=17;g.player.x=b.x-60;
      let warning=null, impact=null;
      for(let i=0;i<110;i++){
        b.update();a.tickArenaStorm();
        if(s.strike?.age===0)warning=b.fissureAge;
        if(s.strike?.age===a.warning){impact=b.fissureAge;break;}
      }
      return [warning,impact];}""")
    check('A luta produz o primeiro raio naturalmente fora da puxada',
          None not in natural and natural[1]-natural[0]==54 and 72<=natural[1]<90)
    gravity="""side=>{const a=arenaQA,s=a.state,b=s.boss,g=__ff.G,p=g.player;
      s.strike=null;s.wait=120;g.fx=[];b.particleSet.length=0;
      b.phase=2;b.mode='attack';b.effect='pull';b.clock=42;b.tick=240;b.coreReveal=0;g.playFrames=240;
      document.querySelector('#caption').hidden=true;
      p.y=b.y;p.x=b.x-side*92;p.vx=0;p.inv=0;p.face=side;
      const before=p.x,hp=g.hp,force=b.eclipsePullForce(p),steps=12;
      for(let i=0;i<steps;i++){b.attack();a.tickArenaStorm();}
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),x=160,y=96;
      let spriteX=null;
      const nativeDraw=ctx.drawImage.bind(ctx);
      ctx.drawImage=(img,sx,sy,sw,sh,dx,dy,...end)=>{
        if(sw===320&&sh===240)spriteX=dx+80;
        nativeDraw(img,sx,sy,sw,sh,dx,dy,...end);
      };
      b.drawBurden(ctx,x,y);
      return {force, movement:p.x-before, shift:s.burdenShift, spriteX:spriteX-x, sameHp:hp===g.hp};}"""
    for side,label in ((1,'direita'),(-1,'esquerda')):
        result=ev(gravity,side)
        check(f'Eclipse puxa e desenha o atlas para a {label}',
              result['force']*side>1 and result['movement']*side>12 and
              26<result['shift']*side<35 and result['spriteX']==round(result['shift']) and result['sameHp'])
        frame(f'06-eclipse-{label}',180)
    settle=ev("""()=>{const a=arenaQA,s=a.state,b=s.boss,g=__ff.G,p=g.player;
      const shift=s.burdenShift;g.lock=true;a.tickArenaStorm();g.lock=false;
      const locked=shift===s.burdenShift;
      p.x=b.x+205;const outside=b.eclipsePullForce(p);
      p.x=b.x+7;const center=b.eclipsePullForce(p);
      b.mode='wait';for(let i=0;i<25;i++)a.tickArenaStorm();
      return [locked,outside,center,s.burdenShift];}""")
    check('O eclipse volta ao centro e pausa com o jogo',settle==[True,0,0,0])

    lifecycle=ev("""()=>{const a=arenaQA,s=a.state,b=s.boss,g=__ff.G,p=g.player;
      b.closeFissure();const open=s.opened;
      b.phase=2;b.mode='attack';s.strike={x:p.x,y:b.y,top:b.y-188,age:a.warning-1,phase:2};
      a.tickArenaStorm();const canceled=!s.strike;
      const hp=g.hp;b.finish();const clear=g.ents.filter(e=>e.arenaStormBoss===b).every(e=>e.dead)&&!s.strike;
      const spot=g.map.spawns.guardian;
      a.finishIntro();a.loadMap('ed',null,spot[0]*16+8,spot[1]*16);
      const reset=a.state.boss!==b&&!a.state.opened&&!a.state.strike;
      return [open,canceled,g.hp===hp,clear,reset];}""")
    check('A abertura persiste com a presilha refeita e reinicia com a tentativa',lifecycle==[True]*5)

    boot('?sem3d=1')
    chapter()
    check('Arena integrada na rota padrão em 2D',ev("!!arenaQA.state && !window.__n3d"))
    check('A taxa global é 30%',ev("arenaQA.stormspawn153.chance===.30"))
    outdoor_scene="""map=>{const a=arenaQA,g=__ff.G;__ff.warp({audienceDone:1,hasBow:1},[],map,'hub');
      g.ents=g.ents.filter(e=>e.type!=='enemy'&&e.type!=='moorCompanion');g.state='paused';
      const ground=[];
      for(let c=3;c<g.map.w-3;c++){
        if(ground.length&&Math.abs(ground.at(-1).x-(c*16+8))<64)continue;
        for(let r=3;r<g.map.h;r++){if(a.stormFooting153(c,r)){ground.push({x:c*16+8,y:r*16});break;}}
        if(ground.length===3)break;
      }
      const exact=a.spawnStorm153(ground[0],()=>.30);
      const first=a.spawnStorm153(ground[0],()=>.289);
      const second=a.spawnStorm153(ground[1],()=>.299);
      const capped=a.spawnStorm153(ground[2],()=>0);
      return [!exact,!!first,!!second,!capped];}"""
    for map_id,label in (('em','Charnecas'),('witchclearing','Clareira')):
        check(f'{label} com 30% e limite de dois',ev(outdoor_scene,map_id)==[True]*4)
    check('Zero erros no console do Chromium',errors==[])
