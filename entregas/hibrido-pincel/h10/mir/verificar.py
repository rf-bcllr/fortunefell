import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    a=b.new_page()
    a.on('pageerror',lambda e:print(e))
    a.add_init_script('window.requestAnimationFrame=()=>1; Math.random=()=>0.47;')
    a.goto('http://127.0.0.1:8181/jogo.html',timeout=90000)
    a.wait_for_load_state('networkidle')
    print(a.evaluate("""() => {
        const {G,warp}=__ff;
        warp({audienceDone:1,hasBow:1},[],'mir','up');
        G.tick=60;
        return G.ents.filter(e=>['door','stash','toyCoach'].includes(e.type)).map(e=>[e.type,e.x,e.y,e.to,e.id])
    }"""))
    a.wait_for_timeout(1700)
    a.wait_for_load_state('networkidle')
    import numpy as np
    from PIL import Image
    for x in [0,400,800,1200,1600,2000,2160]:
        data=a.evaluate("""x=>{
            const {G,render}=__ff;
            Object.assign(G.cam,{x,y:31});render();
            return document.querySelector('#game').toDataURL()
        }""",x)
        path=Path(f'{x}-{sys.argv[1]}.png')
        path.write_bytes(base64.b64decode(data.split(',')[1]))
        r,g,blue=np.asarray(Image.open(path).convert('RGB')).transpose(2,0,1)
        print(x,((blue>200)&(r<40)&(g<40)).sum())
        assert not ((blue>200)&(r<40)&(g<40)).any()
    if sys.argv[1]=='antes':
        imgs=a.evaluate("""()=>{
            const {G,Art,near}=__ff;
            const arr=G.ents.filter(e=>e.type==='bgate').map(e=>{
              const i=Art.get('portal_'+e.k+(e.k==='ehrein'?'_broken':''));
              const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);
              return [e.k,e.x,e.y,c.toDataURL()]
            });
            let c=document.createElement('canvas');c.width=320;c.height=98;
            const ctx=c.getContext('2d');ctx.scale(2,2);near(ctx,G.map,{x:0,y:207});
            return [...arr,['near',0,0,c.toDataURL()]]
        }""")
        for k,x,y,data in imgs:
            print(k,x,y)
            Path('/workspace/scratch/work/mir/'+k+'.png').write_bytes(base64.b64decode(data.split(',')[1]))
    b.close()
