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
    def chapter(name):
        ev("""name=>{let f=__ff;f.Menu.close();f.CHAPTERS.find(c=>c.n[0]===name).go()}""",name)
        p.wait_for_timeout(550)
    def info():
        print(ev("""()=>{let g=__ff.G;return [g.map.id,g.map.h,g.player.x,g.player.y,g.lock,g.near?.type,[...new Set(g.ents.map(e=>e.type))],g.ents.filter(e=>['door','gate','portal','trigger','chest','treasure','secret','box'].includes(e.type)).map(e=>[e.type,e.id||e.to||e.k,e.x,e.y])]}"""))
    exec(open(__import__('sys').argv[1]).read())
