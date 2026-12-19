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
        warp({audienceDone:1,hasBow:1},[],'im','hub');
        G.tick=60;
        return G.ents.map(e=>[e.type,e.x,e.y,e.to,e.id])
    }"""))
    a.wait_for_timeout(1700)
    a.wait_for_load_state('networkidle')
    import numpy as np
    from PIL import Image
    data=a.evaluate("""()=>{
        const {G,render}=__ff;
        Object.assign(G.cam,{x:1900,y:40});
        G.reveals=[{x:2040,y:170,r:160,age:1,life:90,t:60}];
        const plats=G.ents.filter(e=>e.type==='hplat');
        render();
        return [plats.map(e=>[e.x,e.y,e.on()]),document.querySelector('#game').toDataURL()]
    }""")
    print(data[0])
    assert data[0]==[[2016,192,True],[2064,144,True]]
    Path(f'percepcao-{sys.argv[1]}.png').write_bytes(base64.b64decode(data[1].split(',')[1]))
    b.close()
