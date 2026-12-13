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
    click(-2)
    print(labels())
    click(0)
    click(1)
    print(labels(),state())
    p.keyboard.press("Escape")
    p.wait_for_timeout(400)
    print(labels())
    reload()
    print(state(),labels())
    for lang in ('en','pt'):
        if lang=='pt':
            click(-2)
            click(1)
            click(-1)
        click(-3)
        for realm in range(4):
            click(realm,'.chapter-filters')
            print(lang,realm,labels())
            if realm==0:
                p.wait_for_timeout(700)
                p.locator('#menu').screenshot(path='/tmp/L01-'+lang+'.png')
        p.keyboard.press('Escape')
        p.wait_for_timeout(650)
        print('Esc',labels())
        reload()
    click(-3)
    click(1)
    p.wait_for_timeout(650)
    print(state())
    reload()
    print(labels())
    click(0)
    p.wait_for_timeout(650)
    print(state())
    # Atalho apenas para reabrir o seletor entre testes isolados de entrada.
    def expose(route):
        r=route.fetch()
        src,tail=r.text().rsplit('\n})();',1)
        route.fulfill(response=r,body=src+'\nwindow.reopenQA=openChapters;\n})();'+tail)
    p.route('**/jogo-d6ca5ca280fb.js*',expose)
    reload()
    for realm in range(4):
        ev('reopenQA()')
        click(realm,'.chapter-filters')
        for i,label in enumerate(labels()):
            ev('reopenQA()')
            click(i)
            p.wait_for_timeout(350)
            print(label,ev('[__ff.G.state,__ff.G.map?.id,__ff.G.cp?.map,__ff.Menu.active]'))
