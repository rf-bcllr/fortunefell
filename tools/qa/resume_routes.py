"""Reload a checkpoint and continue through the title menu for each route."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for first, order in [('gilead',['tempo','perc']), ('iomadh',['perc','tempo'])]:
        page = browser.new_page()
        page.route('https://fonts.googleapis.com/**', lambda route: route.abort())
        page.goto('http://localhost:3221/demos/v118-polimento/myriadd/jogo.html')
        page.wait_for_function("window.__ff && document.querySelector('#boot').hidden")
        for rings in [order[:1], order]:
            page.evaluate("""([first,rings])=>{
              const {G,warp,Menu,loadMap}=__ff;
              Menu.close();
              warp({audienceDone:1,hasBow:1,mirante:1,['cut_'+first]:1},rings,'out','castle');
              G.route.first=first;
              G.lastRing=rings[0]; G.res='gold';
              loadMap('mir','out');
            }""",[first,rings])
            page.reload()
            page.get_by_text('Continuar',exact=True).first.click(timeout=60000)
            page.wait_for_function("__ff.G.state==='play' && !__ff.G.lock && !__ff.G.fade")
            assert page.evaluate("()=>[__ff.G.map.id,__ff.G.route.first,__ff.G.rings,__ff.G.res]")==['mir',first,rings,'gold']
            target='Iomadh' if first=='gilead' else 'Gileád'
            page.wait_for_function("name=>document.querySelector('#obj .ot').textContent.includes(name)",arg=target)
            page.keyboard.press('q',delay=75)
            page.wait_for_function("r=>__ff.G.res===r",arg=rings[0],timeout=3500)
            print(first,rings,'OK',flush=True)
        page.close()
