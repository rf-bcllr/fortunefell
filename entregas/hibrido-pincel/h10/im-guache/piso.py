from PIL import Image
import numpy as np
from pathlib import Path
hib=Path('../../prototipo/hib')
a,b=[np.asarray(Image.open(hib/p).convert('RGB'),float) for p in ['../../mapas-fonte/im.png','mapas/im.png']]
a[np.asarray(Image.open('../../mapas-fonte/im.png'))[:,:,3]<128]=[0,0,255]
b[np.asarray(Image.open(hib/'mapas/im.png'))[:,:,3]<128]=[0,0,255]
b=b[128:]
for x,y in [(60,320),(380,272),(530,224),(696,176),(856,176),(1160,320),(1416,224),(1864,240),(2280,96)]:
    col=slice(x*2-96,x*2+96)
    top=y*2-36
    ref=a[top:top+72,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[top+d:top+d+72,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
