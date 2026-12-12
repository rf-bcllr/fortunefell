from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=b.new_page(viewport=dict(width=1280,height=720))
    p.on("console",lambda m:print("console",m.text[:200]) if m.type=="error" else None)
    p.on("pageerror",lambda e:print("erro",e))
    p.on("response",lambda r:print(r.status,r.url) if r.status>=400 else None)
    def ready():
        p.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    p.goto("http://127.0.0.1:8767/myriadd/jogo.html")
    ready()
    ev=p.evaluate
    ev("""()=>{__ff.Menu.close();__ff.CHAPTERS[1].go()}""")
    for w in (1280,1600,1920):
        p.set_viewport_size(dict(width=w,height=w*9//16))
        for lang in ('pt','en'):
            for ring in ('tempo','perc'):
                ev("""([l,r])=>{__ff.G.lang=l;__ff.G.rings=[r];__ff.v119.resonance(r);__ff.G.paintT=125}""",[lang,ring])
                p.wait_for_timeout(850)
                result=ev("""()=>{let panel=document.querySelector('#ffCine'),i=panel.querySelector('i'),a=panel.getBoundingClientRect(),b=i.getBoundingClientRect();return [i.innerText,b.width,b.height,!panel.hidden&&b.width>0&&b.left>=a.left&&b.right<=a.right&&b.bottom<=a.bottom&&b.top>=a.top&&i.scrollWidth<=i.clientWidth+1]}""")
                print(w,lang,ring,result)
                if w==1280:p.screenshot(path=f'/tmp/{ring}-{lang}.jpg',quality=85)
                assert result[-1]
