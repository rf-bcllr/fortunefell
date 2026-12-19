"""Separa painéis fixos das salas após H7, sem alterar os pixels registrados."""
import json
import sys
from pathlib import Path

from PIL import Image

name=sys.argv[1]
hib=Path('prototipo/hib')
path=hib/'mapas'/f'{name}.png'
image=Image.open(path).convert('RGBA')
source=Image.open(hib/'guias'/f'{name}_guia.png')
original=image.copy()
manifest=hib/'manifesto.json'
data=json.loads(manifest.read_text())
pieces=[]
folder=hib/'moveis'/name
folder.mkdir(parents=True,exist_ok=True)
for arg in sys.argv[2:]:
    label,*coords=arg.split(',')
    l,t,r,b=map(int,coords)
    assert 0<=l<r<=image.width and 0<=t<b<=image.height
    box=(l,t,r,b)
    tile=original.crop(box)
    dest=folder/f'{label}.png'
    tile.save(dest)
    pieces.append(dict(src='hib/'+str(dest.relative_to(hib)),x=l,y=t))
    image.paste((0,0,0,0),box)
    pair=Image.new('RGBA',(tile.width*2,tile.height))
    pair.paste(source.crop(box))
    pair.paste(tile,(tile.width,0))
    pair.save(f'h10/{name}/{label}.png')
proof=image.copy()
for p in pieces:
    proof.paste(Image.open(Path('prototipo')/p['src']),(p['x'],p['y']))
assert proof.tobytes()==original.tobytes()
image.save(path)
data[name]=dict(mapa=f'hib/mapas/{name}.png',moveis=pieces)
manifest.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
