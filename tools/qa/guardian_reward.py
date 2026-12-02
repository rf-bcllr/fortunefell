"""Reload during the reward cinematic after the guardian victory event."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for boss, realm, power in [('g','gilead','tempo'), ('i','iomadh','perc')]:
        page = browser.new_page()
        page.route('https://fonts.googleapis.com/**', lambda route: route.abort())
        page.goto('http://localhost:3221/demos/v118-polimento/myriadd/jogo.html')
        page.wait_for_function("window.__ff && document.querySelector('#boot').hidden")
        expected = page.evaluate("""([k,realm])=>{
          const {G,I,Menu,Dlg,Story,warp,update}=__ff;
          Menu.close();warp({hasBow:1,mirante:1,['auth_'+realm]:1,[k+'_start']:1},[],k+'d','afterBoss');
          Story.bossWon(k,G.player);
          for(let n=0;n<600 && !G.paint;n++){
            if(Dlg.active && n%12===0)I.pressedSet.interact=true;
            update();
          }
          if(!G.paint || !G.flags[k+'_won'])throw Error('Reward cinematic not reached');
          const [x,y]=G.map.spawns.afterBoss;
          return [x*16+8,y*16];
        }""",[boss,realm])
        page.reload()
        page.get_by_text('Continuar',exact=True).first.click(timeout=60000)
        page.wait_for_function("__ff.G.state==='play' && !__ff.G.lock")
        assert page.evaluate("""k=>{const g=__ff.G;return [g.map.id,g.cp.x,g.cp.y,g.rings,g.res,g.lastRing,g.route.first,!!g.flags[k+'_won']]}""",boss)==[boss+'d',*expected,[power],power,power,realm,True]
        print(realm,'OK',flush=True)
        page.close()
