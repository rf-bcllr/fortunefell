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
        warp({audienceDone:1,hasBow:1},[],'eh','bridge');
        G.tick=60;
        return [G.player.x,G.player.y,G.cam.x,G.cam.y]
    }"""))
    a.wait_for_timeout(1700)
    a.wait_for_load_state('networkidle')
    import numpy as np
    from PIL import Image
    for x in [0,400,600,800,1008]:
        data=a.evaluate("""x=>{
            const {G,render}=__ff;
            Object.assign(G.cam,{x,y:59.5});render();
            return document.querySelector('#game').toDataURL()
        }""",x)
        path=Path(f'{x}-{sys.argv[1]}.png')
        path.write_bytes(base64.b64decode(data.split(',')[1]))
        r,g,blue=np.asarray(Image.open(path).convert('RGB')).transpose(2,0,1)
        print(x,((blue>200)&(r<40)&(g<40)).sum())
        assert not ((blue>200)&(r<40)&(g<40)).any()
    if sys.argv[1]=='depois':
        n=a.evaluate("""()=>{
            const {G}=__ff, ctx=document.createElement('canvas').getContext('2d');
            let placements=[];
            ctx.drawImage=(i,x,y,w,h)=>placements.push([x,w]);
            for(let x=0;x<=G.map.w*16-400;x++){
                placements=[];
                HIB.drawMid(ctx,G.map,{x,y:59.5});
                if(placements.length!==1||placements[0][0]>0||placements[0][0]+placements[0][1]<400)
                    throw Error('emenda '+x+' '+JSON.stringify(placements));
            }
            return G.map.w*16-400+1;
        }""")
        print(n)
        assert n==1009
    b.close()
