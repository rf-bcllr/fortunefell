from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(__file__).parent
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(viewport={'width':1200,'height':675})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on("pageerror",lambda e: print(str(e),flush=True))
    p.goto('http://127.0.0.1:3850/jogo.html',wait_until='domcontentloaded')
    p.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    for lang,prefix,end in [('pt','Pódhraic? Ora','só em Éhrein'),('en','Pódhraic? Why','only Éhrein')]:
        p.evaluate("""lang=>{const f=__ff,g=f.G;f.Menu.close();f.warp({audienceDone:1,hasBow:1},[],'ec','door');g.lang=lang;
        const e=g.ents.find(e=>e.id==='bobo_corte');if(e.y!==192||e.x!==145)throw Error('posição inesperada');
        g.player.x=e.x-15;g.player.y=e.y;g.fade=0;}""",lang)
        p.wait_for_timeout(650)
        p.keyboard.press('e')
        p.wait_for_function("p=>__ff.Dlg.active && __ff.Dlg.full.startsWith(p)",arg=prefix)
        assert p.evaluate("()=>__ff.portrait('bobo_corte')===__ff.Art.get('bobo150_portrait')")
        assert p.evaluate("()=>!!__ff.Art.get('bobo150_idle')")
        p.keyboard.press('e')
        p.wait_for_timeout(650)
        p.screenshot(path=str(out/f'bobo-{lang}-em-jogo.jpg'),quality=90)
        p.wait_for_function("document.querySelector('#dlg').classList.contains('ready')")
        p.wait_for_timeout(330)
        p.keyboard.press('e')
        p.wait_for_function("p=>__ff.Dlg.active && __ff.Dlg.full.includes(p)",arg=end)
        p.evaluate("()=>__ff.Dlg.close()")
        p.wait_for_function("!__ff.G.lock")
    assert not errors,errors
    print('Bobo · interação por teclado, duas falas em PT/EN, folha e retrato carregados.')
