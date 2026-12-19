from PIL import Image
import numpy as np
from pathlib import Path
hib=Path('../../prototipo/hib')
a,b=[np.asarray(Image.open(hib/p).convert('RGB'),float) for p in ['guias/workshop_guia.png','mapas/workshop.png']]
b[np.asarray(Image.open(hib/'mapas/workshop.png'))[:,:,3]<128]=[0,0,255]
for x,y in [(65,192),(110,192),(170,192),(225,192),(285,192),(330,192)]:
    col=slice(x*2-96,x*2+96)
    top=y*2-36
    ref=a[top:top+72,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[top+d:top+d+72,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
