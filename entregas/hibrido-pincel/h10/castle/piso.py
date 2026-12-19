from PIL import Image
import numpy as np
from pathlib import Path
hib=Path('../../prototipo/hib')
a,b=[np.asarray(Image.open(hib/p).convert('RGB'),float) for p in ['guias/castle_guia.png','mapas/castle.png']]
b[np.asarray(Image.open(hib/'mapas/castle.png'))[:,:,3]<128]=[0,0,255]
for x,y in [(56,176),(140,176),(208,180),(236,186),(360,192),(544,192),(780,192),(1016,128),(1240,192),(1396,192)]:
    col=slice(x*2-96,x*2+96)
    top=y*2-36
    ref=a[top:top+72,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[top+d:top+d+72,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
