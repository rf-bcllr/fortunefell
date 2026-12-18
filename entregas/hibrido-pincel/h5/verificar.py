import sys

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.add_init_script("localStorage.setItem('fortune-fell-myriadd-terreno-previa-v1','sentinela')")
    for key in sys.argv[1:] or 'gh mir ga gm im em gd id ed witchclearing highwoods_river witchhut bean_cloud'.split():
        with page.expect_download(timeout=60000) as event:
            page.goto('http://127.0.0.1:8181/jogo.html?captura=' + key)
        download = event.value
        assert download.suggested_filename == key + '.png'
        img = Image.open(download.path()).convert('RGBA')
        assert list(img.size) == page.evaluate('id => {const m=__ff.LEVELS[id];return [32*m.w,32*m.h]}', key)
        assert page.evaluate("localStorage.getItem('fortune-fell-myriadd-terreno-previa-v1')") == 'sentinela'
        assert not errors, errors
        assert img.getbbox()
        print(key, img.size)
        if key == 'gh':
            ref = Image.open('../mapas-fonte/gh.png').convert('RGBA')
            clean = Image.open('gh-depois.png').convert('RGBA')
            assert img.size == clean.size and img.tobytes() == clean.tobytes()
            assert img.size == ref.size
            delta = ImageChops.difference(img, ref)
            r, g, b, a = delta.split()
            mask = ImageChops.lighter(ImageChops.lighter(r, g), ImageChops.lighter(b, a))
            print('Pixels diferentes da fonte antiga:', img.width * img.height - mask.histogram()[0])
    browser.close()
