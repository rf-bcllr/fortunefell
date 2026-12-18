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
        warp({audienceDone:1,hasBow:1},[],'garden','west');
        G.tick=60;
        return G.ents.filter(e=>['door','stash','toyCoach'].includes(e.type)).map(e=>[e.type,e.x,e.y,e.to,e.id])
    }"""))
    a.wait_for_timeout(1700)
    a.wait_for_load_state('networkidle')
    import numpy as np
    from PIL import Image
    terrain=a.evaluate("""()=>{ const m=__ff.G.map;
        return Array.from({length:m.w},(_,x)=>Array.from({length:m.h},(_,y)=>m.t[y*m.w+x])) }""")
    guide=np.asarray(Image.open('../prototipo/hib/guias/garden_guia.png').convert('RGB'),float)
    paint=np.asarray(Image.open('../prototipo/hib/mapas/garden.png').convert('RGB'),float)
    for x in [*range(0,3200,400),3120]:
        data=a.evaluate("""x=>{
            const {G,render}=__ff;
            Object.assign(G.cam,{x,y:155});render();
            return [document.querySelector('#game').toDataURL(),!!HIB.map('garden')]
        }""",x)
        assert data[1]==(sys.argv[1]=='depois')
        path=Path(f'{x}-{sys.argv[1]}.png')
        path.write_bytes(base64.b64decode(data[0].split(',')[1]))
        r,g,b1=np.asarray(Image.open(path).convert('RGB')).transpose(2,0,1)
        blue=(b1>200)&(r<40)&(g<40)
        assert not blue.any(),x
        # Mede a defasagem da textura em uma faixa de piso sólido perto do centro.
        cols=[c for c in range(x//16+1,(x+400)//16) if terrain[c][20]==1 and terrain[c][19]!=1]
        c=min(cols,key=lambda c:abs(c*16+8-x-200))
        col=slice(c*32,c*32+32)
        ref=guide[640:664,col].ravel()
        corr,dy=max((np.corrcoef(ref,paint[640+d:664+d,col].ravel())[0,1],d) for d in range(-10,11))
        print(x,blue.sum(),c*16+8,round(corr,3),dy/2)
        assert abs(dy)<=4 and corr>.4
    b.close()
