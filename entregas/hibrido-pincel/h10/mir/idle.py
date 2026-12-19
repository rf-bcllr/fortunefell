import base64
from pathlib import Path

from playwright.sync_api import sync_playwright

url = "http://127.0.0.1:8181/"
def check_idle(browser):
    page = browser.new_page()
    page.add_init_script("""
        window.requestAnimationFrame = () => 1;
        window.framesIdle = [];
        const draw = CanvasRenderingContext2D.prototype.drawImage;
        CanvasRenderingContext2D.prototype.drawImage = function(src, ...args) {
            if (src.src?.endsWith('/idhri_idle8_2x.png')) {
                framesIdle.push([__ff.G.tick, args[0] / 96]);
            }
            return draw.call(this, src, ...args);
        };
    """)
    page.goto(url + "jogo.html", timeout=90000)
    page.wait_for_load_state("networkidle")
    page.evaluate("() => __ff.warp({}, [], 'mir', 'door')")
    page.wait_for_function("!!HIB.map('mir') && !!HIB.sprite('idhri_idle8_2x')", polling=100)
    frames, strip = page.evaluate("""() => {
        const {G, render} = __ff;
        Object.assign(G.player, {onGround:true, vx:0, inv:0});
        const strip = document.createElement('canvas');
        strip.width = 8 * 96;
        strip.height = 96;
        const ctx = strip.getContext('2d');
        for (G.tick = 0; G.tick < 96; G.tick++) {
            render();
            if (G.tick % 12) continue;
            const x = 2 * (Math.round(G.player.x) - Math.round(G.cam.x));
            const y = 2 * (Math.round(G.player.y) - Math.round(G.cam.y));
            ctx.drawImage(document.querySelector('#game'), x-48, y-88, 96, 96,
                          G.tick * 8, 0, 96, 96);
        }
        return [framesIdle, strip.toDataURL()];
    }""")
    Path("mir-idle.png").write_bytes(base64.b64decode(strip.split(",")[1]))
    print("mir", frames)
    assert frames == [[12*i, i] for i in range(8)]
    assert page.evaluate("HIB.on && !!HIB.map('mir')")
    page.keyboard.press("v")
    assert page.evaluate("!HIB.on && !HIB.sprite('idhri_idle8_2x')")
    page.keyboard.press("v")
    page.wait_for_function("HIB.on && !!HIB.map('mir') && !!HIB.sprite('idhri_idle8_2x')", polling=100)
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    check_idle(browser)
    browser.close()
