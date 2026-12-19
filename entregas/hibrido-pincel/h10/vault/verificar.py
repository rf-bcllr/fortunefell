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
        warp({audienceDone:1,hasBow:1},[],'vault','castle');
        G.tick=60;
        return G.ents.map(e=>[e.type,e.x,e.y,e.to,e.id])
    }"""))
    a.wait_for_timeout(1700)
    a.wait_for_load_state('networkidle')
    import numpy as np
    from PIL import Image
    for x in [0,160]:
        data=a.evaluate("""x=>{
            const {G,render}=__ff;
            Object.assign(G.cam,{x,y:0});render();
            return document.querySelector('#game').toDataURL()
        }""",x)
        path=Path(f'{x}-{sys.argv[1]}.png')
        path.write_bytes(base64.b64decode(data.split(',')[1]))
        r,g,blue=np.asarray(Image.open(path).convert('RGB')).transpose(2,0,1)
        print(x,((blue>200)&(r<40)&(g<40)).sum())
        assert not ((blue>200)&(r<40)&(g<40)).any()
    if sys.argv[1]=='depois':
        for n,amount in enumerate([1,50,100,150,300],1):
            data,draws=a.evaluate("""([n,amount])=>{
                const {G,render}=__ff;
                Object.assign(G.cam,{x:80,y:0});
                Object.assign(G.flags,{royal_treasury:amount,goldenNuvelhoSkeins:n,beanStory:{eggsCollected:n},hasBow:n>2});
                const proto=CanvasRenderingContext2D.prototype,old=proto.drawImage,draws=[];
                proto.drawImage=function(img,...args){
                  if(img.src?.includes('/hib/spr/vault153_'))draws.push(args[0]/args[2]+1);
                  return old.call(this,img,...args)
                };
                try{render()}finally{proto.drawImage=old}
                return [document.querySelector('#game').toDataURL(),draws]
            }""",[n,amount])
            print(n,draws)
            assert draws==[n]*3
            Path(f'nivel-{n}.png').write_bytes(base64.b64decode(data.split(',')[1]))
    b.close()
