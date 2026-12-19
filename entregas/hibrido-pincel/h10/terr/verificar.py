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
        warp({audienceDone:1,hasBow:1},[],'terr','out');
        G.tick=60;
        return G.ents.map(e=>[e.type,e.x,e.y,e.to,e.id])
    }"""))
    a.wait_for_timeout(1700)
    a.wait_for_load_state('networkidle')
    import numpy as np
    from PIL import Image
    for x in [0,400,800,1200,1216]:
        data=a.evaluate("""x=>{
            const {G,render}=__ff;
            Object.assign(G.cam,{x,y:x===0?255:x===400?135:x===800?65:0});render();
            return document.querySelector('#game').toDataURL()
        }""",x)
        path=Path(f'{x}-{sys.argv[1]}.png')
        path.write_bytes(base64.b64decode(data.split(',')[1]))
        r,g,blue=np.asarray(Image.open(path).convert('RGB')).transpose(2,0,1)
        print(x,((blue>200)&(r<40)&(g<40)).sum())
        assert not ((blue>200)&(r<40)&(g<40)).any()
    if sys.argv[1]=='depois':
        for damaged in [True,False]:
            state,data=a.evaluate("""damaged=>{
                const {G,render,v148}=__ff;
                G.flags.goldenNuvelhoLetter=damaged;
                G.flags.terr_stash=damaged;
                G.tick=80;
                Object.assign(G.cam,{x:1200,y:0});render();
                const key=v148.props.terrStores();
                return [HIB.sprite(key)?.src,document.querySelector('#game').toDataURL()]
            }""",damaged)
            key='damaged' if damaged else 'repaired'
            assert key in state
            Path(key+'.png').write_bytes(base64.b64decode(data.split(',')[1]))
    b.close()
