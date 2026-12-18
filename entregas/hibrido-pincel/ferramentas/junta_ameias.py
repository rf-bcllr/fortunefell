import sys, json, numpy as np
from PIL import Image, ImageFilter
ind, bru, outp = sys.argv[1:4]
m = json.load(open(f'{ind}/ameias.json')); W, H, cw, ch, xs = m['W'], m['H'], m['cw'], m['ch'], m['xs']
sil = np.asarray(Image.open(f'{ind}/ameias_silhueta.png'))[..., 3] > 0
dil = np.asarray(Image.fromarray((sil * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9))) > 0
acc = np.zeros((H, W, 4)); ws = np.zeros((H, W))
for i, x0 in enumerate(xs):
    g = np.asarray(Image.open(f'{bru}/ameias_{i}.png').convert('RGB').resize((cw, ch), Image.LANCZOS)).astype(float)[ch - H:]
    d = np.sqrt(((g - [255, 0, 255]) ** 2).sum(-1))
    a = np.clip((d - 60) / 80, 0, 1)
    w = min(cw, W - x0); g = g[:, :w]; a = a[:, :w]
    wx = np.ones(w); r = int(cw * .15)
    if i: wx[:r] = np.linspace(0, 1, r)
    if i < len(xs) - 1: wx[-r:] = np.linspace(1, 0, r)
    wg = np.tile(wx, (H, 1))
    acc[:, x0:x0 + w, :3] += g * (a * wg)[..., None]; acc[:, x0:x0 + w, 3] += a * wg; ws[:, x0:x0 + w] += wg
A = acc[..., 3] / np.maximum(ws, 1e-6); C = acc[..., :3] / np.maximum(acc[..., 3:], 1e-6)
# despill magenta
C[..., 0] = np.minimum(C[..., 0], C[..., 1] + 40); C[..., 2] = np.minimum(C[..., 2], C[..., 1] + 70)
A = np.where(dil, A, 0); A = np.where(sil & (A < .5), np.maximum(A, .0), A)
print('cobertura da silhueta', round(float((A[sil] > .5).mean()), 3), 'fora', int(((A > .5) & ~sil).sum()))
Image.fromarray(np.dstack([np.clip(C, 0, 255), A * 255]).astype('uint8')).save(outp)
