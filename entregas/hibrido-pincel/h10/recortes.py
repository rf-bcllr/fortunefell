from pathlib import Path
from PIL import Image
import sys,json
name=sys.argv[1]
dst=Path(sys.argv[2])
src=Image.open(f'prototipo/hib/guias/{name}_guia.png').convert('RGB')
w,h=src.size
cw,ch=map(int,sys.argv[3:5])
xs=list(map(int,sys.argv[5:]))
assert xs[-1]+cw==w and ch>=h
Path(f'h10/{name}/meta.json').write_text(json.dumps(dict(id=name,W=w,H=h,cw=cw,ch=ch,xs=xs))+'\n')
for j,x in enumerate(xs):
 a=Image.new('RGB',(cw,ch),'blue')
 a.paste(src.crop((x,0,x+cw,h)),(0,ch-h))
 a.resize((1536,1024),Image.Resampling.NEAREST).save(dst/f'g{j}.png')
