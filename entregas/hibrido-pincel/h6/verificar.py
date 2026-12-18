from playwright.sync_api import sync_playwright
from pathlib import Path
import json
from PIL import Image
out = Path('../prototipo/hib/guias')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto('http://127.0.0.1:8181/jogo.html?mascara=garden',timeout=90000)
    links=page.locator('#bootText a')
    links.last.wait_for(timeout=90000,state='attached')
    for link in links.all():
        with page.expect_download() as event:
            link.evaluate('a=>a.click()')
        d=event.value
        d.save_as(out/d.suggested_filename)
    assert links.count() == 3 and not errors, errors
    browser.close()
objects=json.loads((out/'garden_objetos.json').read_text())
for e in objects: print(e)

expected = {
    ('gardenBalcony',1504,224): (1505,204,1598,251),
    ('gardenBalcony',1264,176): (1266,156,1356,202),
    ('gardenBalcony',1140,112): (1142,92,1232,138),
    ('stash',1552,224): (1532,199,1571,224),
    ('stash',1175,112): (1155,87,1194,112),
    ('gardenTimeCloud',1432,201): (1368,194,1495,218),
    ('gardenStoneLift',1215,112): (1217,117,1260,132),
    ('toyCoach',1240,320): (1180,282,1227,319),
    ('gardenMemorial',872,320): (848,240,895,319),
    ('gardenMemorial',1640,320): (1621,241,1658,319),
    ('gardenMemorial',2408,320): (2388,300,2427,319),
    ('gardenMemorial',2992,320): (2972,243,3011,319),
}
actual = {(e['tipo'],e['x'],e['y']): e['caixa2x'] for e in objects}
for key, box in expected.items():
    assert max(abs(a-2*b) for a,b in zip(actual[key],box)) <= 1, (key,actual[key],box)
guide = Image.open(out/'garden_guia.png').convert('RGB')
mask = Image.open(out/'garden_mascara.png').convert('L')
assert guide.size == mask.size == (7040,960)
assert {v for _, v in mask.getcolors()} == {0,255}
for xy in [(600,660),(6300,660),(2100,585),(5050,585),(2864,402)]:
    assert mask.getpixel(xy) == 255 and guide.getpixel(xy) == (0,0,255)
for e in objects:
    l,t,r,b = e['caixa2x']
    assert mask.crop((l-4,t-4,r+6,b+6)).getextrema() == (255,255)
assert mask.crop((2696,384,3032,442)).getextrema() == (255,255)
assert mask.crop((2430,218,2526,377)).getextrema() == (255,255)
assert mask.getpixel((2000,800)) == 0
print('12 caixas, dilatação, percursos, dimensões e máscara binária OK')
