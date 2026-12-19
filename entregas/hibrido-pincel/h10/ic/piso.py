from PIL import Image
import numpy as np
from pathlib import Path
hib=Path('../../prototipo/hib')
a,b=[np.asarray(Image.open(hib/p).convert('RGB'),float) for p in ['guias/ic_guia.png','mapas/ic.png']]
b[np.asarray(Image.open(hib/'mapas/ic.png'))[:,:,3]<128]=[0,0,255]
for x,y in [(56,192),(176,192),(324,192),(520,192)]:
    col=slice(x*2-96,x*2+96)
    top=y*2-36
    ref=a[top:top+56,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[top+d:top+d+56,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
