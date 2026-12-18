"""Executar no diretório h7 com NumPy, Pillow e SciPy."""
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path('../ferramentas').resolve()))
from junta_pincel import register, stitch

meta = json.loads(Path('meta.json').read_text())
ref = Path('garden_guia.png')
src = Image.open(ref).convert('RGB')
blue = np.array([0,0,255], np.float32)
array = np.asarray(src)
for dx, dy in [(14,-14), (-8,4), (0,0)]:
    shifted = np.roll(array, (dy,dx), axis=(0,1))
    corr, x, y = register(array, shifted, blue)
    print('Registro', dx, dy, corr, x, y)
    assert corr > .99 and (x,y) == (-dx,-dy)

with TemporaryDirectory() as temp:
    folder = Path(temp)
    output = folder/'uniao.png'
    # Recusar peça de orientação incorreta sem escrever o mapa.
    Image.open('garden_0.png').transpose(Image.Transpose.FLIP_LEFT_RIGHT).save(folder/'teste_0.png')
    try:
        stitch(meta, folder, output, ref, 'teste')
    except ValueError:
        assert not output.exists()
        print('Recusada', output.with_suffix('.json').read_text())
    else:
        raise AssertionError('Peça incompatível aceita')
    # Seis janelas reais do guia com sobreposições de 320 px, para testar a junção.
    full = Path('garden_guia_inteiro.png')
    original = Image.open(full).convert('RGB')
    xs = [0,1120,2240,3360,4480,5600]
    for i, x in enumerate(xs):
        original.crop((x,0,x+1440,960)).resize((1536,1024),Image.Resampling.NEAREST).save(folder/f'teste_{i}.png')
    report = stitch(dict(meta,W=7040,xs=xs),folder,output,full,'teste')
    assert report['pixels_sem_cobertura'] == 0 and Image.open(output).size == (7040,960)
    print('Ensaio técnico de seis peças',report)

report = stitch(meta, Path('.'), Path('resultado.png'), ref, 'garden')
print(report)
im = Image.open('resultado.png')
green = Image.new('RGB',im.size,'#00ff00')
green.paste(im,mask=im.getchannel('A'))
sheet=Image.new('RGB',(1200,400))
for i,x in enumerate([2600,2730,2860,3000,3140,3280]):
    left=x-2240
    crop=green.crop((left,490,left+400,690))
    sheet.paste(crop,(400*(i%3),200*(i//3)))
sheet.save('recortes.png')

from playwright.sync_api import sync_playwright
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1440,'height':960})
    for filename, output in [('garden_guia.png','antes.png'),('resultado.png','depois.png')]:
        import base64
        data = base64.b64encode(Path(filename).read_bytes()).decode()
        page.set_content(f'<img src="data:image/png;base64,{data}">')
        page.evaluate("""() => {
            document.body.style.cssText='background:lime;margin:0';
            document.querySelector('img').style.cssText='display:block;margin:0;background:lime';
        }""")
        page.screenshot(path=output,clip={'x':360,'y':490,'width':1080,'height':200})
    browser.close()
