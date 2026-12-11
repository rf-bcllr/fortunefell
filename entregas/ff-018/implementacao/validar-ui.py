import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv('FF_ROOT', '/dev/shm/ff158'))
version = os.getenv('FF_STAGE', 'after')
path = {'before': 'base/fortune-fell-v158', 'after': 'work/fortune-fell-v159'}[version]
origin = f"http://127.0.0.1:3860/{path}/myriadd/"
target = root / 'qa' / version
target.mkdir(parents=True, exist_ok=True)
runtime = root / path / 'myriadd/jogo-d6ca5ca280fb.js'
source, end = runtime.read_text().rsplit('\n})();', 1)
hook = source + '''
window.__qa={openWorkshop,endingStats151,arcanaIconFor,ARCANA_ICONS,PALACE_ROOMS,UPGRADES,render,loadMap,
  palaceServiceIcons,Story,run,Menu,Dlg,arcanaShowEnding};
})();''' + end

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on("pageerror", lambda error: print("PAGE ERROR",error,flush=True))
    page.route('**/jogo-d6ca5ca280fb.js?v=*', lambda route: route.fulfill(body=hook, content_type='text/javascript'))
    page.goto(origin + 'jogo.html', wait_until='domcontentloaded')
    wait = page.wait_for_function
    ev = page.evaluate
    wait("window.__qa && document.querySelector('#boot').hidden", timeout=90000)
    page.set_default_timeout(10000)

    def warp(name, spawn, flags=None, language='pt'):
        ev("""([name,spawn,flags,language])=>{const f=__ff;f.Menu.close();f.Dlg.close();
           f.G.lang=language;f.warp({audienceDone:1,mirante:1,hasBow:1,...flags},['tempo','perc'],name,spawn);
           f.G.opts.sound=false;f.G.gold=180;}""", [name, spawn, flags or {}, language])
        wait("__ff.G.fade<.01 && !__ff.G.lock")

    def snap(name):
        page.screenshot(path=str(target / (name + '.jpg')), quality=88, timeout=15000)

    def btn(name):
        return page.get_by_role('button', name=name).first

    def visible(element):
        element.wait_for(state="visible")
        r = element.bounding_box()
        viewport = page.viewport_size
        assert r and r['x'] >= 0 and r['y'] >= 0
        assert r['x'] + r['width'] <= viewport['width'] + 1 and r['y'] + r['height'] <= viewport['height'] + 1, r
        return r

    def close():
        wait("!__ff.Menu.active && __ff.G.state==='play'")

    def workshop():
        ev("__qa.openWorkshop()")
        wait("__ff.Menu.active && document.querySelector('#menu').dataset.palacePage==='abilities'")

    for width,height in [(1280,720), (1600,900), (1920,1080)]:
        page.set_viewport_size({'width': width, 'height': height})
        warp('workshop', 'door')
        workshop()
        page.wait_for_timeout(570)
        snap(f'oficina-{width}')
        if version == 'before':
            btn('Aposentos').click()
            page.wait_for_timeout(500)
            snap(f'aposentos-{width}')
        else:
            menu_list = page.locator('#menuItems')
            last = menu_list.locator('button.skill').last
            end_button = btn('Sair da oficina')
            visible(end_button)
            scroll = menu_list.bounding_box()
            page.mouse.move(scroll['x'] + scroll['width'] / 2, scroll['y'] + scroll['height'] / 2)
            page.mouse.wheel(0, 1750)
            wait("(()=>{const e=document.querySelector('#menuItems');return e.scrollHeight-e.scrollTop-e.clientHeight<3;})()")
            visible(last)
            last.click()
            wait("document.querySelector('#menu').dataset.palacePage==='ability'")
            visible(btn('Forjar melhoria'))
            visible(end_button)
            before = ev("__ff.G.gold")
            btn('Forjar melhoria').click()
            wait("document.querySelector('#menu').dataset.palacePage==='abilities'")
            assert ev("__ff.G.up.rec") == 1 and ev("__ff.G.gold") < before
            end_button.click()
            close()
            page.mouse.move(10,10)
            workshop()
            wait("__ff.Menu.sel===2")
            for idx in range(3, 11):
                page.keyboard.press('ArrowDown')
                wait('idx=>__ff.Menu.sel===idx', arg=idx, timeout=2500)
            assert last.evaluate("b=>b===document.activeElement"),ev("document.activeElement.outerHTML.slice(0,150)")
            visible(last)
            page.keyboard.press('Escape')
            close()
            workshop()
            btn('Aposentos').click()
            visible(btn('Sair da oficina'))
            visible(btn('Cozinha Real'))
            snap(f'aposentos-{width}')
            btn('Cozinha Real').click()
            visible(btn('Encomendar melhoria'))
            visible(btn('Sair da oficina'))
            btn('Encomendar melhoria').click()
            wait("__ff.palaceHome().levels.kitchen===2 && !__ff.Menu.active")
            page.mouse.move(10,10)
            ev('__ff.Dlg.close()')
            workshop()
            page.keyboard.press('ArrowUp')
            wait('__ff.Menu.sel===1')
            page.keyboard.press('e')
            wait("document.querySelector('#menu').dataset.palacePage==='quarters'")
            page.keyboard.press('ArrowDown')
            wait('__ff.Menu.sel===3')
            page.keyboard.press('e')
            wait("document.querySelector('#menu').dataset.palacePage==='commission'")
            page.keyboard.press('Escape')
            close()
            workshop()
            btn('Aposentos').click()
            btn('Sair da oficina').click()
            close()

        ev("__qa.arcanaShowEnding()")
        nxt = page.locator('.ending-continue-154')
        visible(nxt)
        snap(f'escolhas-{width}')
        if version == 'after' and width != 1280:
            page.keyboard.press('Escape')
        else:
            nxt.click()
        stats = page.locator('#end-stats-151')
        visible(stats.locator('dl > div').last)
        visible(nxt)
        snap(f'estatisticas-{width}')
        if version == 'after':
            assert ev("""()=>{const q=__qa, icons=q.endingStats151().map(row=>row[0]);
                return icons[1]==='s_goose'&&icons[4]===q.palaceServiceIcons.kitchen&&icons[5]==='c_scroll'
                  &&q.arcanaIconFor('Plantar')==='c_sprout'&&q.arcanaIconFor('Plant')==='c_sprout'
                  &&q.arcanaIconFor('Oficina')==='f_anvil'&&!q.ARCANA_ICONS.quest_news
                  &&q.ARCANA_ICONS.u_ironGrip!==q.ARCANA_ICONS.u_dash;}""")
        if width == 1280:
            nxt.click()
        elif width == 1600 and version == 'after':
            nxt.press('Enter')
        elif version == 'after':
            page.keyboard.press('Escape')
        else:
            nxt.click()
        wait("document.querySelector('#vault-epilogue-152')")
        wait("__ff.Dlg.active && document.querySelector('#dlg.ready')", timeout=13000)
        ev("__ff.Dlg.close()")
        wait("__ff.Menu.active && document.querySelector('#menu.ending.end-actions-151')")
        page.wait_for_timeout(570)
        play_again = btn('Jogar de novo' if version=='after' else 'Jogar novamente')
        title = btn('Voltar ao título')
        for button in (play_again,title):
            r=visible(button)
            if version=='after': assert r['x']>width/2
        snap(f'epilogo-botoes-{width}')
        if version=='after' and width==1600:
            page.keyboard.press('Escape')
            wait("__ff.G.state==='title'")
        elif width==1920:
            play_again.click()
            wait("!document.querySelector('#vault-epilogue-152') && __ff.G.state!=='end'")
        else:
            title.click()
            wait("__ff.G.state==='title'")
        print(f'{version} {width}×{height} Oficina, Aposentos e final', flush=True)

    assert not errors, errors
