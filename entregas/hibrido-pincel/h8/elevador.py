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
    for label,phase in [('alto',0),('baixo',3.141592653589793)]:
        url,geom=a.evaluate("""phase=>{
          const {G,render}=__ff, e=G.ents.find(e=>e.type==='gardenStoneLift');
          Object.assign(G.cam,{x:1039,y:40});render();
          e.t149=phase-.011;e.update();render();
          return [document.querySelector('#game').toDataURL(),[e.x0,e.pw,e.py]]
        }""",phase)
        print(label,geom)
        assert geom == [1215,48,112 if label=="alto" else 172]
        Path(f'elevador-{label}-{sys.argv[1]}.png').write_bytes(base64.b64decode(url.split(',')[1]))
    b.close()
