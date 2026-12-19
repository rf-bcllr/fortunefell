import json
from pathlib import Path
import numpy as np
from PIL import Image

hib=Path('../../prototipo/hib')
name=Path.cwd().name
a=np.asarray(Image.open(hib/f'guias/{name}_guia.png').convert('RGB'),float)
room=Image.open(hib/f'mapas/{name}.png')
for p in json.loads((hib/'manifesto.json').read_text())[name]['moveis']:
    room.paste(Image.open(hib.parent/p['src']),(p['x'],p['y']))
b=np.asarray(room.convert('RGB'),float)
b[np.asarray(room)[:,:,3]<128]=[0,0,255]
for x,y in [(65,160),(110,160),(170,160),(225,160),(285,160),(330,160)]:
    col=slice(x*2-96,x*2+96)
    top=y*2-36
    ref=a[top:top+72,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[top+d:top+d+72,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
