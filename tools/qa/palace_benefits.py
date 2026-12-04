"""Executar com Playwright, Chromium e URL HTTP de jogo.html."""
import argparse
import json
from pathlib import Path
from urllib.request import urlopen

from playwright.sync_api import sync_playwright


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url')
    parser.add_argument('--chromium', default='/usr/bin/chromium')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 1024, 'height': 576})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))

        def instrument(route):
            with urlopen(route.request.url) as response:
                source = response.read().decode()
            pos = source.rindex('})();')
            route.fulfill(content_type='text/javascript', body=source[:pos] + """
              window.probe={hurt:(...a)=>hurtPlayer(...a),makeEnt,newNugget,sync:()=>syncHud(),
                saveGame,loadSave,SAVE_KEY,step:()=>update(),updatePlayer,continueRun};
            """ + source[pos:])

        page.route('**/jogo-d6ca5ca280fb.js*', instrument)
        ready = "window.probe && window.__ff && document.querySelector('#boot').hidden"
        page.goto(args.url, wait_until='domcontentloaded', timeout=120000)
        page.wait_for_function(ready, timeout=120000)
        result = page.evaluate(Path(__file__).with_suffix('.js').read_text())
        page.reload(wait_until='domcontentloaded', timeout=120000)
        page.wait_for_function(ready, timeout=120000)
        result['reload'] = page.evaluate("""()=>{const {Menu,G,palaceHome}=__ff;
          Menu.items.find(i=>i.label==='Continuar').act();
          const home=palaceHome();
          if(home.levels.kitchen!==2||!home.found.clay||!home.learned.clay||home.benefits.food.id!=='clay'||home.benefits.food.frames!==31231||home.benefits.rest.frames!==12345)throw Error('save after pagehide '+JSON.stringify(home));
          const save=probe.loadSave();delete save.flags.palaceHome;localStorage.setItem(probe.SAVE_KEY,JSON.stringify(save));
          probe.continueRun(probe.loadSave());
          if(palaceHome().levels.bed!==1||!palaceHome().learned.cloud||palaceHome().benefits.food)throw Error('legacy defaults');
          return {storedFrames:[12345,31231],legacyDefaults:true};
        }""")
        if errors:
            raise RuntimeError(errors)
        print(json.dumps(result, indent=2, ensure_ascii=False))
        browser.close()


if __name__ == '__main__':
    main()
