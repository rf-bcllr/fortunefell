from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=720))
    p.on("console",lambda m:print("console",m.text[:200]) if m.type=="error" else None)
    p.on("pageerror",lambda e:print("erro",e))
    p.on("response",lambda r:print(r.status,r.url) if r.status>=400 else None)
    def ready():
        p.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    p.goto("http://127.0.0.1:8766/myriadd/jogo.html")
    ready()
    ev=p.evaluate
    def click(i,selector='#menuItems'):
        p.locator(selector+' button').nth(i).click(timeout=5000)
    def state():
        return ev('''()=>{let g=__ff.G;return [g.lang,g.opts.sound,g.state,g.cp,g.gold,g.rings, Object.keys(localStorage)]}''')
    def reload():
        p.reload()
        ready()
    def labels():
        return p.locator('#menuItems button').all_inner_texts()
    click(0)
    def advance(condition):
        last=''
        for _ in range(400):
            if ev(condition):return
            line=ev("__ff.Dlg.active && [__ff.Dlg.who,__ff.Dlg.full]")
            if line and line!=last:
                print(line)
                last=line
            if line:p.keyboard.press('Enter',delay=50)
            p.wait_for_timeout(125)
        raise RuntimeError(state())
    advance('__ff.G.flags.audienceDone')
    def use(match):
        p.wait_for_function('!__ff.G.lock && !__ff.Dlg.active')
        ev('''()=>{let g=__ff.G,e=g.ents.find(e=>'''+match+''');Object.assign(g.player,{x:e.x,y:e.y,vx:0,vy:0})}''')
        p.wait_for_timeout(350)
        print('interagir',state(),ev('[__ff.G.near?.type,__ff.G.near?.id,__ff.G.near?.to]'))
        p.keyboard.press('e',delay=75)
    def room(name):
        advance(f'__ff.G.map.id=="{name}"')
        p.wait_for_timeout(800)
    use("e.to==='vault'")
    room('vault')
    use("e.type==='pedestal'")
    advance('__ff.G.flags.hasBow && __ff.G.cp.map==="vault" && !__ff.Dlg.active')
    reload()
    click(0)
    room('vault')
    print('arco após recarga',ev('__ff.G.flags.hasBow'))
    assert not ev("__ff.G.flags.hasBow")
    use("e.type==='pedestal'")
    advance("__ff.G.flags.hasBow && !__ff.G.lock && !__ff.Dlg.active")
    reload()
    click(0)
    room("vault")
    print("após fala completa",ev("__ff.G.flags.hasBow"))
    assert ev("__ff.G.flags.hasBow")
    use("e.to==='castle'")
    room('castle')
    use("e.to==='garden'")
    room('garden')
    use("e.id==='fortune_priest'")
    p.wait_for_timeout(500)
    advance('!__ff.Dlg.active && !__ff.G.lock')
    print(state(),ev('Object.keys(__ff.G.flags)'))
