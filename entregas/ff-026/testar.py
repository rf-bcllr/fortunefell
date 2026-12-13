from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=720))
    errors=[]
    p.on("console",lambda m:errors.append(m.text[:200]) if m.type=="error" else None)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.on("response",lambda r:errors.append(r.url) if r.status>=400 else None)
    def ready():
        p.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    p.goto("http://127.0.0.1:8767/myriadd/jogo.html")
    ready()
    ev=p.evaluate
    buttons=p.locator('#menuItems button')
    def click(i):buttons.nth(i).click(timeout=5000)
    click(-3);click(1)
    p.wait_for_timeout(800)
    p.reload();ready()
    save="localStorage.getItem('fortune-fell-myriadd-terreno-previa-v1')"
    original=ev(save)
    assert original
    for lang in ['pt','en']:
        if lang=='en':click(-2);click(1);click(-1)
        for w in [1280,1600,1920]:
            p.set_viewport_size(dict(width=w,height=w*9//16))
            for i in [-2,-3]:
                for esc in [True,False]:
                    target=buttons.nth(i).inner_text()
                    click(i)
                    if i==-3:
                        groups=[]
                        for j in range(4):
                            p.locator('.chapter-filters button').nth(j).click()
                            groups.append(buttons.all_inner_texts())
                            buttons.last.scroll_into_view_if_needed()
                            p.wait_for_timeout(200)
                            assert buttons.last.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
                        assert len(set(sum(groups,[])))==sum(map(len,groups))==19
                        assert ('Santuário da Fortuna Atemporal' if lang=='pt' else 'Shrine of Timeless Fortune') in groups[1]
                        assert ('Santuário da Fortuna Desvelada' if lang=='pt' else 'Shrine of Unveiled Fortune') in groups[2]
                    p.mouse.move(1,1)
                    if esc:p.keyboard.press('Escape',delay=110)
                    elif i==-3:p.locator('.chapter-footer button').click()
                    else:click(-1)
                    p.wait_for_timeout(450)
                    focus=ev('[document.activeElement.innerText,__ff.Menu.sel,__ff.G.lang]')
                    print(w,lang,i,esc,target,focus)
                    assert focus==[target,buttons.count()+i,lang] and ev(save)==original
            p.reload();ready()
        ev("""()=>{__ff.Menu.close();__ff.CHAPTERS.find(c=>c.n[0]==='Charneca de Éhrein').go()}""")
        p.wait_for_timeout(700)
        ev("""()=>{let g=__ff.G,e=g.ents.find(e=>e.id==='llewlas');g.player.x=e.x;g.player.y=e.y;e.interact()}""")
        p.wait_for_function('__ff.Dlg.active',timeout=5000)
        print(ev('__ff.Dlg.full'))
        assert ev('__ff.Dlg.full')==('Saudações, Majestade. Posso pedir-vos um favor?' if lang=='pt' else 'Greetings, Your Majesty. May I ask you a favor?')
        p.reload();ready();original=ev(save)
    assert not errors,errors
