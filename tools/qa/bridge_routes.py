"""Exercise the final crossing for both orders from controlled bridgehead saves."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    page.route('https://fonts.googleapis.com/**', lambda route: route.abort())
    page.goto('http://localhost:3221/demos/v118-polimento/myriadd/jogo.html')
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden")
    for first, second, ring, other_ring, area, name in [
        ('gilead','iomadh','tempo','perc','im','Iomadh'),
        ('iomadh','gilead','perc','tempo','gm','Gileád'),
    ]:
        for unlocked in [False, True]:
            page.evaluate("""([first,second,rings,area])=>{
              const f=__ff;
              f.Menu.close();f.Dlg.close();
              f.warp({audienceDone:1,hasBow:1,mirante:1,['cut_'+first]:1,['headSeen_'+second]:1},rings,area,'bridgeHead');
              f.G.route.first=first;
              f.G.ents.find(e=>e.type==='head').interact();
            }""",[first,second,[ring,other_ring] if unlocked else [ring],area])
            if unlocked:
                page.wait_for_function("__ff.G.map.id==='eh' && __ff.G.flags.crossed",timeout=30000)
            else:
                page.wait_for_function("__ff.Dlg.active")
                page.keyboard.press('e')
                page.wait_for_function("name=>document.querySelector('#dlg').innerText.includes(name)",arg=name)
                assert page.evaluate("!__ff.G.flags.crossed")
            print(first, 'crossed' if unlocked else 'guidance OK')
