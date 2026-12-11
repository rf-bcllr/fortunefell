from base64 import b64decode
from pathlib import Path
from playwright.sync_api import sync_playwright

target=Path('/dev/shm/ff153/frames-stormspawn')
target.mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1200,'height':675})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    def test_hooks(route):
        response=route.fetch()
        code,end=response.text().rsplit('\n})();',1)
        route.fulfill(response=response,body=code+'\nObject.assign(window.__ff,{moorStorm,tickMoorStorm,stormFooting153,stormFrame153});\n})();'+end)
    page.route('**/jogo-d6ca5ca280fb.js?v=153',test_hooks)
    page.goto('http://127.0.0.1:3856/myriadd/jogo.html',wait_until='domcontentloaded')
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    page.evaluate("""()=>{const f=__ff; f.Menu.close(); f.G.opts.sound=false; f.warp({audienceDone:1,hasBow:1},['tempo','perc'],'em','hub');}""")
    page.wait_for_function("!__ff.G.lock && __ff.G.fade<=.1 && __ff.G.state==='play'")
    result=page.evaluate("""()=>{const f=__ff,g=f.G,p=g.player,storm=f.moorStorm; let site;
      for(let row=7;row<g.map.h&&!site;row++)for(let c=12;c<g.map.w-12&&!site;c++){
        if([-1,0,1,2,3,4].every(o=>f.stormFooting153(c+o,row)))site=[c*16+8,row*16];
      }
      const [x,y]=site;g.ents=[];p.x=x+58;p.y=y;g.hp=g.maxHp;p.inv=0;
      const strike=(tx,ty,roll)=>{storm.player=p;storm.bolt={x:tx,y:ty,age:53,variant:0};const random=Math.random;
        try{Math.random=()=>roll;f.tickMoorStorm();}finally{Math.random=random;}
      };
      strike(x,y,.90);const failedRoll=g.ents.length===0;
      strike(p.x,p.y,.01);const hitPlayer=g.ents.length===0 && g.hp<g.maxHp;
      p.inv=0;g.hp=g.maxHp;strike(x,y,.01);
      const e=g.ents.find(e=>e.kind==='stormspawn');
      if(!e)return {hitPlayer,failedRoll,error:'sem elemental'};
      const attack=()=>({x:e.x-12,y:e.y-26,w:24,h:24,owner:p});
      const arrow=mode=>e.arrowAt({x:e.x,y:e.y-14,mode});
      const immune=['perc','tempo','gold'].every(mode=>arrow(mode)===false)&&!e.frozenT&&!e.stage;
      const before=g.hp;
      const shock=e.meleeAt(attack())&&g.hp<before&&!e.stage;
      p.inv=0;g.hp=g.maxHp;
      e.mode='cloud';e.modeAge=60;
      arrow('tempo');e.update();const frozen=e.mode==='cloud'&&e.frozenT>0&&e.modeAge===60;
      arrow('gold');arrow('gold');const gold=e.stage===2;
      const broken=e.meleeAt(attack())&&e.dead;
      g.ents=[];g.fx=[];p.x=x+58;p.y=y;p.vx=p.vy=0;p.inv=0;
      strike(x,y,.01);storm.bolt=null;storm.wait=10000;
      g.ents[0].burstAge=8;
      return {failedRoll,hitPlayer,immune,shock,frozen,gold,broken};
    }""")
    assert result==dict(failedRoll=True,hitPlayer=True,immune=True,shock=True,frozen=True,gold=True,broken=True),result
    page.wait_for_function("""()=>{
      const g=__ff.G,e=g.ents.find(e=>e.kind==='stormspawn');
      return e && e.x-g.cam.x>36 && g.player.x-g.cam.x<360 && e.y-g.cam.y>55 && e.y-g.cam.y<201;
    }""")
    page.wait_for_timeout(450)
    images=page.evaluate("""async()=>{const f=__ff,g=f.G,enemy=g.ents.find(e=>e.kind==='stormspawn'),p=g.player;
      const game=document.querySelector('#game'),output=document.createElement('canvas');
      const density=game.width/400,width=192,height=112;
      output.width=width*density;output.height=height*density;
      const ctx=output.getContext('2d'),frames=[];let last=-Infinity;
      enemy.mode='shock';enemy.modeAge=0;enemy.wind=null;enemy.burstAge=8;
      while(frames.length<86){
        await new Promise(requestAnimationFrame);
        if(g.tick-last<3)continue;
        last=g.tick;
        const x=Math.max(0,Math.min(400-width,Math.round(p.x-g.cam.x-100)));
        const y=Math.max(0,Math.min(225-height,Math.round(p.y-g.cam.y-77)));
        ctx.drawImage(game,x*density,y*density,output.width,output.height,0,0,output.width,output.height);
        frames.push({frame:f.stormFrame153(enemy),image:output.toDataURL('image/png')});
      }
      return frames;
    }""")
    assert set(range(12)) <= {shot['frame'] for shot in images}, [shot['frame'] for shot in images]
    for i,shot in enumerate(images):
        (target/f'{i:03}.png').write_bytes(b64decode(shot['image'].split(',')[1]))
    with (target/'quadros.txt').open('w') as file:
        file.write(' '.join(str(shot['frame']) for shot in images))
    assert not errors,errors
    print('12 quadros no ciclo real. Acerto vs. erro do raio, imunidade a flechas, contra-choque, congelamento, douramento e quebra verificados.')
