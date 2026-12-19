from PIL import Image
import numpy as np
from pathlib import Path
hib=Path('../../prototipo/hib')
a,b=[np.asarray(Image.open(hib/p).convert('RGB'),float) for p in ['guias/mir_guia.png','mapas/mir.png']]
for x in [200,520,840,1128,1416,1736,2056,2376]:
    col=slice(x*2-32,x*2+32)
    ref=a[416:450,col].ravel()
    corr,dy=max((np.corrcoef(ref,b[416+d:450+d,col].ravel())[0,1],d) for d in range(-10,11))
    print(x,round(corr,3),dy/2)
    assert corr>.5 and abs(dy)<=4
