"""Sirva prototipo/ em 127.0.0.1:8181. Execute a partir desta pasta."""
import base64
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

base = "cf64ad0:entregas/hibrido-pincel/prototipo/"
url = "http://127.0.0.1:8181/"
manifest = json.loads(Path("../prototipo/hib/manifesto.json").read_text())
cameras = {"gh": (1010, 0), "eh": (900, 0), "garden": (1251, 130), "castle": (220, 0)}


def files(key):
    entry = manifest.get(key, {})
    paths = {entry[k] for k in ("mapa", "portao", "fachada") if k in entry}
    paths.update(entry[k]["src"] for k in ("mid", "over", "near") if k in entry)
    paths.update(entry.get("sprites", {}).values())
    paths.update(f"hib/{k}.png" for k in entry.get("camadas", []))
    return paths


def capture(browser, key, stage):
    page = browser.new_page()
    errors, requests = [], []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("request", lambda r: requests.append(r.url.removeprefix(url))
            if "/hib/" in r.url and r.url.endswith(".png") else None)
    page.on("response", lambda r: errors.append(r.url) if "/hib/" in r.url and not r.ok else None)
    if stage == "antes":
        for name in ("jogo.html", "hibrido.js", "jogo-v190.js"):
            body = subprocess.check_output(["git", "show", base + name])
            mime = "text/html" if name.endswith("html") else "application/javascript"
            page.route(url + name + "*", lambda route, request, b=body, m=mime: route.fulfill(body=b, content_type=m))
    page.add_init_script("Math.random=()=>0.47; window.requestAnimationFrame=()=>1;")
    page.goto(url + "jogo.html", timeout=90000)
    page.wait_for_load_state("networkidle")
    if stage == "depois":
        assert not requests, requests
    doors = page.evaluate("""id => {
        const {G, warp} = __ff;
        warp({audienceDone:1, hasBow:1}, [], id,
             ['gh','eh'].includes(id) ? 'bridge' : id==='garden' ? 'west' : 'throne');
        if (id === "castle") __ff.render();
        return G.ents.filter(e => e.type==='door').map(e => e.to);
    }""", key)
    page.wait_for_timeout(1500)
    page.wait_for_load_state("networkidle")
    data = page.evaluate("""([x,y]) => {
        const {G, render} = __ff;
        G.tick = 120;
        Object.assign(G.cam, {x,y});
        render();
        return document.querySelector('#game').toDataURL();
    }""", cameras[key])
    Path(f"{key}-{stage}.png").write_bytes(base64.b64decode(data.split(",")[1]))
    print(key, stage, len(requests), doors, sorted(requests))
    if stage == "depois":
        expected = files(key) | files("_comum")
        for door in doors:
            expected.update(files(door))
        assert sorted(requests) == sorted(expected), expected ^ set(requests)
        if key == "gh":
            assert page.evaluate("""() => {
                __ff.warp({}, [], 'mir', 'door');
                __ff.render();
                return HIB.on && !HIB.map('mir') && !!HIB.sprite('idhri_idle8_2x');
            }""")
    assert not errors, errors
    page.close()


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
    page.wait_for_function("!!HIB.sprite('idhri_idle8_2x')", polling=100)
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
    assert page.evaluate("HIB.on && !HIB.map('mir')")
    page.keyboard.press("v")
    assert page.evaluate("!HIB.on && !HIB.sprite('idhri_idle8_2x')")
    page.keyboard.press("v")
    page.wait_for_function("HIB.on && !!HIB.sprite('idhri_idle8_2x')", polling=100)
    page.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    check_idle(browser)
    for key in reversed(cameras):
        for stage in ("antes", "depois"):
            capture(browser, key, stage)
        before, after = (Image.open(f"{key}-{s}.png").convert("RGB") for s in ("antes", "depois"))
        assert before.size == after.size and not ImageChops.difference(before, after).getbbox(), key
        print(key, "idêntico")
    browser.close()
