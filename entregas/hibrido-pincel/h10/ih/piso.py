from PIL import Image
import numpy as np
from pathlib import Path
hib=Path('../../prototipo/hib')
a,b=[np.asarray(Image.open(hib/p).convert('RGB'),float) for p in ['guias/ih_guia.png','mapas/ih.png']]
b[np.asarray(Image.open(hib/'mapas/ih.png'))[:,:,3]<128]=[0,0,255]
for x,y in [(60,208),(300,208),(640,208),(1040,208),(1216,192),(1496,192),(1864,208),(1960,208)]:
    col=slice(x*2-96,x*2+96)
    top=y*2-36
    ref=a[top:top+72,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[top+d:top+d+72,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
