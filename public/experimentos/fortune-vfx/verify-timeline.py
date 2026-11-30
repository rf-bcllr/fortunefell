from io import BytesIO
from pathlib import Path
from PIL import Image,ImageChops,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright

root=Path(__file__).parent
def capture(page):
    return Image.open(BytesIO(page.locator('canvas').screenshot())).convert('RGB')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':720})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.goto('http://localhost:3200/')
    page.wait_for_function("document.querySelector('output').value.includes('fps')")
    page.get_by_role('button',name='Magia').click()
    page.locator('#quality').select_option('1')
    page.get_by_role('button',name='Pausar').click()
    paused=capture(page)
    page.wait_for_timeout(140)
    assert ImageChops.difference(paused,capture(page)).getbbox() is None
    for _ in range(3):
        page.get_by_role('button',name='Repetir').click()
    assert page.locator('canvas').count()==1
    page.get_by_role('button',name='Continuar').click()
    page.wait_for_function("document.querySelector('output').value.includes('fps')")
    page.emulate_media(reduced_motion='reduce')
    page.wait_for_function("document.querySelector('output').value.includes('Movimento reduzido')")
    still=capture(page)
    page.wait_for_timeout(200)
    assert ImageChops.difference(still,capture(page)).getbbox() is None
    page.emulate_media(reduced_motion='no-preference')

    # Sample exact times independently of the Chromium compositor frame rate.
    js=(root/'study.js').read_text().replace("Math.max(0, ((frozenAt ?? now) - start) / 1000)","(window.__phaseSample ?? 0)")
    page.route('**/study.js?*',lambda route:route.fulfill(body=js,content_type='text/javascript'))
    page.reload()
    page.wait_for_function("document.querySelector('output').value.includes('fps')")
    page.get_by_role('button',name='Magia').click()
    result=Image.new('RGB',(1080,228),'#1b1223')
    d=ImageDraw.Draw(result)
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
    for i,(t,label) in enumerate(((.24,'Aviso'),(.74,'Golpe'),(1.93,'Dissipação'))):
        page.evaluate('t=>window.__phaseSample=t',t)
        page.wait_for_timeout(200)
        shot=capture(page)
        shot.thumbnail((360,202),Image.Resampling.LANCZOS)
        result.paste(shot,(360*i,26))
        d.text((360*i+7,5),f'{label} · {t:.2f} s',font=font,fill='#f7e3c5')
    page.evaluate('window.__phaseSample=2.62')
    page.wait_for_timeout(180)
    drained=capture(page)
    page.locator('#effect').uncheck()
    assert ImageChops.difference(drained,capture(page)).getbbox() is None
    result.save(root/'evidence'/'magia-sequencia.jpg',quality=92)
    assert not errors,errors
    print('Pausa, retomada, repetição rápida, resolução mínima, movimento reduzido e limpeza no fim do efeito verificados.')
