"""Check entity rendering with local-file-style restrictions on image readback.

Serve public/ on localhost and pass the game URL as the first argument.
"""
import sys
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

url = sys.argv[1]
parts = urlsplit(url)
assert parts.hostname == "localhost"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 960, "height": 540})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://fonts.googleapis.com/**", lambda route: route.abort())
    # Same files, second origin. Canvas permits drawing and forbids pixel reads.
    page.add_init_script("""{
      const descriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
      Object.defineProperty(HTMLImageElement.prototype, 'src', {...descriptor, set(value) {
        const url = new URL(value, location.href);
        if (url.hostname === 'localhost') url.hostname = '127.0.0.1';
        descriptor.set.call(this, url.href);
      }});
    }""")
    page.goto(url)
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden")
    page.evaluate("__ff.Menu.close()")
    maps = page.evaluate("Object.keys(__ff.LEVELS)")
    for area in maps:
        counts = page.evaluate("""area => {
          const f = __ff;
          f.warp({audienceDone:1,hasBow:1}, [], area, Object.keys(f.LEVELS[area].spawns)[0]);
          let calls=0;
          for(const actor of f.G.ents){
            if(!actor.draw)continue;
            const draw=actor.draw;
            actor.draw=function(ctx){calls++;return draw.call(this,ctx)};
          }
          f.G.player.onGround=true;f.G.player.vx=0;f.G.player.inv=0;
          for(const rings of [[],['tempo'],['perc'],['tempo','perc'],['perc','tempo']]){
            f.G.rings=rings;
            for(const tick of [0,32]){f.G.tick=tick;f.renderNow();}
          }
          return [f.G.ents.filter(e=>e.draw).length,calls];
        }""", area)
        assert counts[0] and counts[1] >= counts[0], (area, counts)
    assert not errors, errors
    print(f"{len(maps)} maps rendered with actors")
