from pathlib import Path
from playwright.sync_api import sync_playwright
from io import BytesIO
from PIL import Image, ImageChops
import json

output=Path(__file__).parent/'evidence'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=[
        '--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1100,'height':720})
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.on('console',lambda message: errors.append(message.text) if message.type=='error' else None)
    page.goto('http://localhost:3200/')
    page.wait_for_function("document.querySelector('output').value.includes('fps')")
    canvas=page.locator('canvas')
    result={}
    for mode in ('Água','Fogo','Magia'):
        page.get_by_role('button',name=mode).click()
        page.wait_for_timeout(420)
        a=Image.open(BytesIO(canvas.screenshot())).convert('RGB')
        if mode=='Magia':
            for _ in range(6):
                page.wait_for_timeout(180)
                b=Image.open(BytesIO(canvas.screenshot())).convert('RGB')
                if len(ImageChops.difference(a,b).getcolors(100000) or []) > 16:
                    a=b
                    break
        a.save(output/f'{mode.lower()}.png')
        page.locator('#effect').uncheck()
        b=Image.open(BytesIO(canvas.screenshot())).convert('RGB')
        box=ImageChops.difference(a,b).getbbox()
        assert box is not None,mode
        page.locator('#effect').check()
        times=page.evaluate('''async()=>{const samples=[];let last=await new Promise(requestAnimationFrame);for(let i=0;i<36;i++){let now=await new Promise(requestAnimationFrame);samples.push(now-last);last=now}return samples.sort((a,b)=>a-b)}''')
        result[mode]={'diff_bounds':box,'raf_median_ms':round(times[18],1),'raf_p95_ms':round(times[34],1)}
    assert not errors,errors
    (output/'verificacao.json').write_text(json.dumps({'browser':browser.version,'software':'ANGLE SwiftShader','effects':result,'errors':errors},ensure_ascii=False,indent=2))
    print(result)
