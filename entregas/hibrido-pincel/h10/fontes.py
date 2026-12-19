import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
key=sys.argv[1]
base=Path(__file__).resolve().parents[1]
src=base/'mapas-fonte'/f'{key}.png'
url='http://127.0.0.1:8181/jogo.html?'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    page.set_default_timeout(90000)
    if not src.exists():
        with page.expect_download() as event:
            page.goto(url+'captura='+key)
        event.value.save_as(src)
    print(src,Image.open(src).size)
    page.goto(url+'mascara='+key)
    links=page.locator('#bootText a')
    links.last.wait_for(state='attached')
    assert links.count()==3
    for link in links.all():
        with page.expect_download() as event:
            link.evaluate('a=>a.click()')
        d=event.value
        d.save_as(base/'prototipo/hib/guias'/d.suggested_filename)
    browser.close()
