import base64
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    a=b.new_page()
    a.on('pageerror',lambda e:print(e))
    a.add_init_script('window.requestAnimationFrame=()=>1; Math.random=()=>0.47;')
    a.route("**/jogo-v190.js*",lambda r:r.fulfill(content_type="application/javascript",body=Path("../prototipo/jogo-v190.js").read_text().replace("window.__ff = { newArrow","window.__ff = { audience, Dlg, newArrow")))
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
    for x in (1131,1251,2400):
        data=a.evaluate("""x=>{const {G,render}=__ff;
            Object.assign(G.cam,{x,y:100});render();
            return document.querySelector('#game').toDataURL()
        }""",x)
        Path(f'{x}-{sys.argv[1]}.png').write_bytes(base64.b64decode(data.split(',')[1]))
    a.evaluate("""()=>{
        window.draws=[];
        const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
        proto.drawImage=function(i,...args){
            if(i.src?.includes('hib/ent/'))draws.push(decodeURIComponent(i.src.split('/').pop()));
            return draw.call(this,i,...args)
        }
    }""")
    for age in (120,361):
        url,draws=a.evaluate("""age=>{
            const {G,render}=__ff;
            const cloud=G.ents.find(e=>e.type==='gardenTimeCloud');
            cloud.age=age;cloud.update();
            Object.assign(G.player,{x:1552,y:224,onGround:true});
            if(age===361)G.ents.find(e=>e.type==='stash').interact();
            Object.assign(G.cam,{x:1251,y:55});draws.length=0;render();
            return [document.querySelector('#game').toDataURL(),draws]
        }""",age)
        print(draws)
        assert len(draws)==len(set(draws))
        assert any(('1552,224_'+('aberto' if age==361 else 'fechado')) in d for d in draws)
        Path(f'nuvem-{age}.png').write_bytes(base64.b64decode(url.split(',')[1]))
    assert a.evaluate("""()=>{
        const {G,warp}=__ff;
        warp({myriadd_route_chosen:1},[],'garden','west');
        return !G.ents.some(e=>e.type==='toyCoach')
    }""")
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
