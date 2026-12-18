# tira_portao.py <mapa> <backup> <sprite_out> <cx2x>: recorta o painel de autorização pintado no mapa
import sys, numpy as np
from PIL import Image
mp, bk, out, cx = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); ymin = int(sys.argv[5]) if len(sys.argv) > 5 else 0
src = np.asarray(Image.open(mp).convert('RGBA')).astype(float); Image.fromarray(src.astype('uint8')).save(bk)
a = src[..., 3]; x0, x1 = cx - 28, cx + 28
gnd = ymin + int(np.median([np.where(a[ymin:, x] > 8)[0][0] for x in (x0 - 30, x0 - 15, x1 + 15, x1 + 30)]))
top = ymin + int(np.where((a[ymin:gnd - 4, x0:x1] > 8).any(1))[0][0]) - 2
spr = src[top:gnd + 12, x0:x1].copy(); spr[gnd - 2 - top:, :, 3] = 0
Image.fromarray(np.clip(spr, 0, 255).astype('uint8')).save(out)
im = src.copy(); im[top:gnd - 7, x0:x1, 3] = 0
w = np.ones(x1 - x0); r = 8; w[:r] = np.linspace(0, 1, r); w[-r:] = np.linspace(1, 0, r)
b = slice(gnd - 7, gnd + 20)
im[b, x0:x1] = im[b, x0:x1] * (1 - w[None, :, None]) + src[b, x0 - 64:x1 - 64] * w[None, :, None]
Image.fromarray(np.clip(im, 0, 255).astype('uint8')).save(mp)
print('chão', gnd, 'topo', top, 'sprite', spr.shape[1], 'x', spr.shape[0])
