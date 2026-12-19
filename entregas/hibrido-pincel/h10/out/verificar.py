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
        warp({audienceDone:1,hasBow:1},[],'out','castle');
        G.tick=60;
        return G.ents.filter(e=>['door','mirante','checkpoint','kbanner','sign'].includes(e.type)).map(e=>[e.type,e.x,e.y,e.to,e.id])
    }"""))
    a.wait_for_timeout(1700)
    a.wait_for_load_state('networkidle')
    import numpy as np
    from PIL import Image
    for x in [0,400,800,1200,1600,2000,2400,2528]:
        data=a.evaluate("""x=>{
            const {G,render}=__ff;
            Object.assign(G.cam,{x,y:x<1200?120:x<1600?85:0});render();
            return document.querySelector('#game').toDataURL()
        }""",x)
        path=Path(f'{x}-{sys.argv[1]}.png')
        path.write_bytes(base64.b64decode(data.split(',')[1]))
        r,g,blue=np.asarray(Image.open(path).convert('RGB')).transpose(2,0,1)
        print(x,((blue>200)&(r<40)&(g<40)).sum())
        assert not ((blue>200)&(r<40)&(g<40)).any()
    b.close()
