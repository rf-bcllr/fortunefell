from PIL import Image
import numpy as np
from pathlib import Path
hib=Path('../../prototipo/hib')
a,b=[np.asarray(Image.open(hib/p).convert('RGB'),float) for p in ['guias/out_guia.png','mapas/out.png']]
b[np.asarray(Image.open(hib/'mapas/out.png'))[:,:,3]<128]=[0,0,255]
for x,y in [(136,256),(216,256),(440,256),(840,224),(1080,224),(1176,224),(1224,224),(1440,224),(1800,160),(2104,160),(2504,80),(2728,80)]:
    col=slice(x*2-96,x*2+96)
    top=y*2-36
    ref=a[top:top+72,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[top+d:top+d+72,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
