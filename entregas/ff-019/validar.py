import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(os.getenv('FF161_QA','/dev/shm/ff161'))
out=root/'evidencias';out.mkdir(exist_ok=True)
url=os.getenv('FF161_URL','http://127.0.0.1:3862/demos/v161/myriadd/jogo.html')
flags=['--no-sandbox','--renderer-process-limit=4','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling']
cases=[
 ('espera',0,'wait','sweep',22),
 ('varrida-aviso',0,'warning','sweep',49),('varrida-onda',0,'attack','sweep',15),
 ('varrida-retorno',0,'attack','sweep',89),
 ('queda-aviso',0,'warning','fall',49),('queda-impacto',0,'attack','fall',23),('queda-fim',0,'attack','fall',76),
 ('furia-aviso',0,'warning','fury',40),('furia-primeiro',0,'attack','fury',18),('furia-terceiro',0,'attack','fury',66),
 ('fenda',1,'wait','fall',54),('fenda-tempo',1,'wait','fall',48),
 ('placa-aberta',2,'wait','fall',33),('nucleo-revelado',2,'wait','fall',34),
 ('portais-aviso',2,'warning','portals',34),('portais-ataque',2,'attack','portals',49),
 ('maos-aviso',2,'warning','hands',34),('maos-ataque',2,'attack','hands',25),
 ('puxao-aviso',2,'warning','pull',34),('puxao-impacto',2,'attack','pull',48),('puxao-segundo',2,'attack','pull',72),
 ('derrota',2,'wait','pull',34)
]
which=os.getenv('FF161_MODE','preview')
query={'preview':'?previa=nwyasach3d-v2','old':'','sprite':'?sem3d=1','icons':'?sem3d=1',
       'none':'?previa=nwyasach3d-v2&sem3d=1','no-depth':'?previa=nwyasach3d-v2','no-half':'?previa=nwyasach3d-v2','no-webgl':'?previa=nwyasach3d-v2'}[which]
perf={}

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=flags)
    page=browser.new_page(viewport={'width':1600,'height':900})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    if which=='no-depth':
        page.add_init_script("""const old=WebGL2RenderingContext.prototype.getFramebufferAttachmentParameter;
        WebGL2RenderingContext.prototype.getFramebufferAttachmentParameter=function(target,attachment,parameter){
          if(attachment===this.DEPTH_ATTACHMENT&&parameter===this.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE)return this.RENDERBUFFER;
          return old.call(this,target,attachment,parameter);
        };""")
    if which=='no-half':
        page.add_init_script("""const old=WebGL2RenderingContext.prototype.getExtension;
        WebGL2RenderingContext.prototype.getExtension=function(name){
          if(name==='EXT_color_buffer_float')return null;return old.call(this,name);
        };""")
    if which=='no-webgl':
        page.add_init_script("""const old=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          if(type.startsWith('webgl'))return null;return old.call(this,type,...args);
        };""")
    if which in ('icons','sprite'):
        runtime=Path(os.environ.get('FF161_RUNTIME','/dev/shm/ff154/portal/public/demos/v161/myriadd/jogo-d6ca5ca280fb.js'))
        source,end=runtime.read_text().rsplit('\n})();',1)
        hooked=source+"""
window.__icons={palaceNotice,palaceHud,wetHud153,PALACE_BENEFITS};
window.__closeIntroForCapture=()=>{Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();G.lock=false;};
})();"""+end
        page.route('**/jogo-d6ca5ca280fb.js?v=*',lambda req:req.fulfill(body=hooked,content_type='text/javascript'))

    print('Abrindo',which,flush=True)
    page.goto(url+query,wait_until='domcontentloaded',timeout=90000)
    ev=page.evaluate;wait=page.wait_for_function
    wait("window.__ff && document.querySelector('#boot').hidden",timeout=95000)
    if which=='icons':
        actual=ev("""()=>{const g=__ff.G;__ff.Menu.close();__ff.warp({audienceDone:1,hasBow:1},[],'royal_kitchen','door');
          const out={};for(const id of ['fish','stew','cloud','clay']){
            g.lang='en';
            __ff.palaceHome().benefits.food={id,frames:3000};
            __icons.palaceHud(document.querySelector('#arcanaHud'));
            __icons.palaceNotice(id,['Benefício ativo','Active effect']);
            const hud=document.querySelector('.palace-buffs [data-category=food] img');
            const toast=document.querySelector('.palace-notice:last-child img');
            out[id]=[hud.getAttribute('src'),toast.getAttribute('src'),hud.alt, __icons.PALACE_BENEFITS[id].name[1]];
          }
          g.flags.wetFrames153=3600;__icons.wetHud153(document.querySelector('#arcanaHud'));
          out.wet=document.querySelector('.wet-153 img').getAttribute('src');
          return out;}""")
        for key in ('fish','stew','cloud','clay'):
            a,b,c,d=actual[key];assert a==b==f'ui/benefits/{key}.svg' and c==d,actual
        assert actual['wet']=='ui/benefits/wet.svg'
        page.wait_for_timeout(600)
        page.screenshot(path=str(out/'icones-hud.jpg'),quality=90)
        print(json.dumps(actual,ensure_ascii=False),flush=True)
        assert not errors,errors
        raise SystemExit
    if which=='preview':
        wait("window.__n3dStatus==='preview'",timeout=30000)
    elif which in ('no-depth','no-half','no-webgl'):
        wait("window.__n3dStatus==='sprite'",timeout=30000)
    elif which=='old':
        wait("window.__n3d",timeout=30000)
        assert not ev("window.__n3dStatus")
    else:
        assert not ev("window.__n3d")

    ev("""()=>{const f=__ff;f.Menu.close();f.CHAPTERS.find(c=>c.n[0].includes('Nwyasách')).go();f.G.opts.sound=false;f.G.hp=f.G.maxHp;}""")
    for _ in range(28):
        if ev("__ff.G.ents.some(e=>e.type==='boss'&&e.kind==='e'&&e.active)&&!__ff.G.lock"):break
        if ev("__ff.Dlg.active"):ev("__ff.Dlg.close()")
        page.wait_for_timeout(180)
    ev("""()=>{const f=__ff,g=f.G,b=g.ents.find(e=>e.type==='boss'&&e.kind==='e');
        window.__closeIntroForCapture?.();
        b.active=true;g.lock=false;g.fade=g.fadeTo=0;
        b.oldUpdate=b.update;
        b.update=()=>{};
        window.bench={g,b};}""")
    if which in ('none','no-depth','no-half','no-webgl'):
        assert ev("bench.b.active&&!window.__n3d")
        page.wait_for_timeout(400)
        page.screenshot(path=str(out/f'{which}.jpg'),quality=85)
        print(which,'sprite funcional',errors,flush=True)
        assert not errors,errors
        raise SystemExit

    for label,phase,mode,effect,age in ([] if os.getenv('FF161_ONLY') == 'perf' else cases):
        params=[label,phase,mode,effect,age]
        metrics=ev("""([label,phase,mode,effect,age])=>{
          const {g,b}=bench;
          const phasePatterns=[['sweep','fall','fury'],[],['portals','hands','portals','pull']];
          const prior=b.tick+1;
          b.phase=phase;b.done=false;b.coreAfter=0;b.coreReveal=0;b.flash=0;
          b.fissureAge=0;b.seam.frozenT=0;b.seamClock=390;
          for(const clamp of b.clamps){clamp.renew=0;clamp.hp=phase===0?3:0;}
          g.player.x=b.x-82;g.player.inv=9999;g.camFocus=null;
          g.cam.x=Math.round(b.x-200);g.cam.y=Math.round(b.y-175);
          if(phase===1){
            b.openFissure();
            if(label==='fenda-tempo')b.seam.frozenT=300;
          }else{
            b.wait(30);
            b.patternIndex=phasePatterns[phase].indexOf(effect);
            b.choose();
          }
          const renderer=window.__n3d;
          if(renderer&&phase===2){b.mode='wait';b.tick=prior;renderer.update(b);b.mode='warning';}
          if(renderer&&phase!==1){b.tick=prior+1;renderer.update(b);}
          b.mode=mode;b.tick=prior+4;
          if(phase===1){b.fissureAge=age;}
          if(mode==='warning')b.clock=Math.max(1,(effect==='fury'?46:b.spec.warning[phase])-age);
          if(mode==='attack'){
            b.strike();if(renderer)renderer.update(b);
            for(let frame=1;frame<=age;frame++){b.clock=frame;b.tick++;
              b.attack();if(renderer&&frame%8===0)renderer.update(b);
            }
          }else{
            if(mode==='wait')b.clock=40;
            b.tick+=age;
          }
          if(label==='nucleo-revelado')b.coreReveal=325;
          if(label==='derrota'){b.done=true;b.coreAfter=25;}
          if(renderer)renderer.update(b);
          return renderer?.ms||null;
        }""",params)
        page.wait_for_timeout(160)
        page.screenshot(path=str(out/f'{which}-{label}.jpg'),quality=87)
        if which in ('preview','old'):
            pose=ev("""()=>{const src=__n3d.canvas,c=document.createElement('canvas');c.width=src.width*3;c.height=src.height*3;
              const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle='#292638';ctx.fillRect(0,0,c.width,c.height);
              ctx.drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/png').split(',')[1];}""")
            (out/f'{which}-pose-{label}.png').write_bytes(base64.b64decode(pose))
        print(which,label,metrics,flush=True)

    if which in ('preview','old'):
        perf=ev("""async() => {
          const {g,b}=bench,n=__n3d,samples=[],frame=[],calls=[];
          b.done=false;b.phase=2;b.mode='attack';b.effect='portals';
          let old=performance.now();
          for(let i=0;i<150;i++) {
            await new Promise(r=>requestAnimationFrame(r));
            const now=performance.now();b.tick++; b.clock=30+i%48;
            const t=performance.now();n.update(b);
            if(i>19){samples.push(performance.now()-t);frame.push(now-old);calls.push(n.ms.calls??-1);}
            old=now;
          }
          function summarize(a){
            a.sort((x,y)=>x-y);return {mean:a.reduce((x,y)=>x+y,0)/a.length,p95:a[Math.floor(a.length*.95)],peak:a.at(-1)};
          }
          return {frame:summarize(frame),boss:summarize(samples),calls:summarize(calls),triangles:n.ms.triangles??null,
            renderer:document.createElement('canvas').getContext('webgl2')?.getParameter(7937)};
        }""")
    Path(out/f'{which}-diagnostico.json').write_text(json.dumps({'performance':perf,'errors':errors},indent=2))
    print(which,perf,'console',errors,flush=True)
    assert not errors,errors
