import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    a=b.new_page()
    a.on('pageerror',lambda e:print(e))
    a.add_init_script('window.requestAnimationFrame=()=>1; Math.random=()=>0.47;')
    a.route("**/jogo-v190.js*",lambda r:r.fulfill(content_type="application/javascript",body=Path("../../prototipo/jogo-v190.js").read_text().replace("window.__ff = { newArrow","window.__ff = { audience, Dlg, newArrow")))
    a.goto('http://127.0.0.1:8181/jogo.html',timeout=90000)
    a.wait_for_load_state('networkidle')
    a.evaluate("__ff.warp({},[],'castle','west')")
    a.wait_for_timeout(1800)
    a.wait_for_load_state('networkidle')
    frames=a.evaluate("""()=>{
        const {G,Dlg,audience}=__ff;
        Dlg.open=Dlg.choice=()=>{Dlg.result=0;return 20};
        const gen=audience(), counts={};
        for(let i=0;i<45;i++){
            const step=gen.next();
            if(step.done)break;
            for(let k=0;k<60;k++){
                G.tick++;
                for(const e of G.ents.filter(e=>e.walkTo!=null)){
                    e.update();
                    const img=npcMoveSprite(e,1);
                    if(img)(counts[e.id]??=new Set()).add(img);
                }
            }
            if(counts.soldierTemp?.size===8)break;
        }
        return Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v.size]))
    }""")
    print(frames)
    assert all(frames.get(k)==8 for k in ('petitioner','petitioner2','soldierTemp'))
    b.close()
