from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import re

BASE = 'http://127.0.0.1:3850/jogo.html'
SAVE = 'fortune-fell-myriadd-terreno-previa-v1'
REF = Path(__file__).parent
with sync_playwright() as api:
    browser = api.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    p = browser.new_page(viewport={'width':1200,'height':675})
    p.add_init_script("""window.__noPause=true;window.__harpPlays=0;const start=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer?.duration>10 && this.buffer?.duration<12)window.__harpPlays++;return start.apply(this,args)};""")
    errors = []
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('console',lambda msg: errors.append(msg.text) if 'Falha ao tocar a harpa' in msg.text else None)
    p.goto(BASE,wait_until='domcontentloaded')
    p.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    ev = p.evaluate
    def w(expr,timeout=12000):
        p.wait_for_function(expr,timeout=timeout)
    def saved():
        return ev("(key)=>JSON.parse(localStorage.getItem(key))",SAVE)
    def reload_checkpoint(mapname,stage):
        before=saved()['flags']['beanStory']
        assert before['stage']==stage
        p.reload(wait_until='domcontentloaded')
        w("window.__ff && document.querySelector('#boot').hidden",90000)
        ev("()=>{__ff.Menu.items.find(i=>i.label==='Continuar').act()}")
        w(f"__ff.G.map.id==='{mapname}' && !__ff.G.lock")
        assert ev("()=>__ff.G.flags.beanStory")==before
    def near(entity, dx=-4, dy=0,hold=170):
        ev("""([type,dx,dy])=>{const {G}=__ff;const e=G.ents.find(e=>e.type===type || e.id===type);
         if(!e)throw Error(type);G.player.x=e.x+dx;G.player.y=e.y+dy;G.player.vx=0;G.player.vy=0;}""",[entity,dx,dy])
        p.wait_for_timeout(hold)
    def use(entity):
        ev("(type)=>__ff.G.ents.find(e=>e.type===type || e.id===type).interact()",entity)
    def goto(mapname,spawn='door'):
        ev("args=>__ff.loadMap(...args)",[mapname,spawn])
        p.wait_for_timeout(150)
    def close_dialogue():
        ev("()=>__ff.Dlg.close()")
    def choices(ix):
        w("__ff.Dlg.pendingChoice")
        ev("i=>__ff.Dlg.pick(i)",ix)
        p.wait_for_timeout(180)
    p.mouse.click(2,2)
    ev("()=>{const f=__ff;f.Menu.close();f.warp({audienceDone:1,hasBow:1,mirante:1,consulted_hag:1},['tempo'],'witchclearing','door');}")
    assert not ev("()=>__ff.Art.failed")
    # Kill through the real boss finish path. Other combat and canon are part of the v149 base.
    ev("""()=>{const f=__ff,g=f.G,e=g.ents.find(e=>e.isHollowKing);
      g.player.x=e.x-32;f.HollowKingHunt.finish('steel',e);}""")
    w("__ff.G.flags.beanStory.stage==='dropped'")
    p.wait_for_timeout(650)
    assert saved()['flags']['hollow_king_defeated']
    assert saved()['flags']['beanStory']['x']>2000
    reload_checkpoint('witchclearing','dropped')
    goto('witchhut')
    near('hag');use('hag')
    for _ in range(10):
        if not ev("()=>__ff.G.lock"):break
        assert 'feijões' not in ev("()=>__ff.Dlg.full").lower()
        close_dialogue();p.wait_for_timeout(140)
    goto('witchclearing')
    near('beanSite150');use('beanSite150')
    w("__ff.G.flags.beanStory.stage==='carried'")
    assert saved()['flags']['beanStory']['stage']=='carried'
    reload_checkpoint('witchclearing','carried')
    p.keyboard.press('Escape')
    w("__ff.G.state==='paused'")
    ev("()=>__ff.Menu.items.find(i=>i.label==='Pedidos').act()")
    assert ev("()=>__ff.Menu.items.some(i=>i.label==='Saco de feijões')")
    ev("()=>__ff.Menu.close()")
    goto('witchhut');near('hag');use('hag')
    for _ in range(12):
        if 'acertai o broto' in ev("()=>__ff.Dlg.full"):break
        close_dialogue();p.wait_for_timeout(150)
    assert 'acertai o broto' in ev("()=>__ff.Dlg.full")
    close_dialogue();w("!__ff.G.lock")
    goto('witchclearing');near('beanSite150');use('beanSite150');choices(1)
    assert ev("()=>__ff.G.flags.beanStory.stage")=='carried'
    use('beanSite150');choices(0)
    w("__ff.G.flags.beanStory.stage==='planted'")
    reload_checkpoint('witchclearing','planted')
    near('beanSite150',-27)
    def shoot(mode):
        return ev("""mode=>{const f=__ff,g=f.G,e=g.ents.find(e=>e.type==='beanSite150');
        const a=f.newArrow(e.x-15,e.y-6,0,mode);for(let i=0;i<4&&!a.dead;i++)a.update();return g.flags.beanStory.stage}""",mode)
    assert shoot('gold')=='planted'
    assert shoot('tempo')=='grown'
    p.wait_for_timeout(1950)
    p.screenshot(path=str(REF/'feijoeiro-em-jogo.jpg'),quality=89)
    reload_checkpoint('witchclearing','grown')
    near('beanSite150');use('beanSite150')
    w("__ff.G.map.id==='bean_cloud' && !__ff.G.lock")
    assert ev("()=>__ff.G.theme.rain && __ff.G.map.outdoor")
    assert ev("""()=>{const f=__ff,g=f.G,goose=g.ents.find(e=>e.type==='beanGoose150');
        const idle=[];
        const ctx={save(){},restore(){},drawImage(img,sourceX){if(img===f.Art.get('beans150_gooseIdle')) idle.push(sourceX)}};
        const tick=g.tick;
        try {for(const phase of [0,179]){g.tick=phase;goose.draw(ctx);}} finally {g.tick=tick;}
        return idle.length===2 && idle[0]===0 && idle[1]===56;}""")
    p.wait_for_timeout(2000)
    p.screenshot(path=str(REF/'nuvem-em-jogo.jpg'),quality=89)
    near('beanHarp150',-16)
    w("__ff.G.paint && __ff.G.fade===0")
    w("window.__harpPlays===1")
    p.screenshot(path=str(REF/'cutscene-em-jogo.jpg'),quality=89)
    w("__ff.G.flags.beanStory.memory && !__ff.G.lock",22000)
    reload_checkpoint('bean_cloud','grown')
    near('beanGoose150');use('beanGoose150')
    w("__ff.Dlg.active && __ff.Dlg.full.includes('protegia')")
    close_dialogue();choices(1)
    assert not ev("()=>__ff.G.flags.beanStory.inVault")
    reload_checkpoint('bean_cloud','grown')
    near('beanGoose150');use('beanGoose150');choices(0)
    assert saved()['flags']['beanStory']['inVault']
    near('beanReturn150');use('beanReturn150')
    w("__ff.G.map.id==='witchclearing' && !__ff.G.lock")
    assert saved()['cp']['map']=='witchclearing'
    goto('vault');near('beanHarp150')
    assert ev("()=>__ff.G.flags.royal_treasury")==5
    w("window.__harpPlays===1")
    p.screenshot(path=str(REF/'cofre-em-jogo.jpg'),quality=90)
    reload_checkpoint('vault','grown')
    goto('castle');goto('vault');near('beanHarp150')
    assert ev("()=>__ff.G.flags.royal_treasury")==5
    w("window.__harpPlays===1")
    near('beanHarp150',-60);near('beanHarp150')
    w("window.__harpPlays===2")
    assert ev("()=>__ff.G.flags.royal_treasury")==5
    goto('witchclearing');goto('vault');near('beanHarp150')
    assert ev("()=>__ff.G.flags.royal_treasury")==10
    assert not errors,errors
    print('Feijões · queda, registro, dica opcional, plantio, flecha, escalada, cena, ida e volta, escolhas, música, 5 por visita e recargas validados.')
