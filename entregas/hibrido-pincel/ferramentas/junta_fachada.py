# junta_fachada.py <meta.json> <dir_gerados> <silhueta_rgba_2304x2200> <saida>
import sys, json, numpy as np
from PIL import Image
meta = json.load(open(sys.argv[1])); gd = sys.argv[2]; sil = Image.open(sys.argv[3]).convert('RGBA'); out = sys.argv[4]
Wt, Ht = sil.size; W, H = meta['W'], meta['H']
acc = np.zeros((Ht, Wt, 3)); wa = np.zeros((Ht, Wt))
def ramp(n, a, b):  # peso com rampas nas bordas internas
    w = np.ones(n); r = 120
    if a: w[:r] = np.linspace(0, 1, r)
    if b: w[-r:] = np.minimum(w[-r:], np.linspace(1, 0, r))
    return w
for t in meta['tiles']:
    g = np.asarray(Image.open(f"{gd}/ft_{t['i']}.png").convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
    d = np.sqrt(((g - [255, 0, 255]) ** 2).sum(-1)); a = np.clip((d - 60) / 60, 0, 1)
    g[..., 0] = np.minimum(g[..., 0], np.maximum(g[..., 1], g[..., 2]) + 70); g[..., 2] = np.minimum(g[..., 2], np.maximum(g[..., 1], g[..., 0]) + 70)
    x, y = t['x'], t['y']
    w = np.outer(ramp(H, y > 0, y + H < Ht), ramp(W, x > 0, x + W < Wt)) * (a + 1e-3)
    acc[y:y + H, x:x + W] += g * w[..., None]; wa[y:y + H, x:x + W] += w
rgb = acc / np.maximum(wa, 1e-6)[..., None]
s = np.asarray(sil).astype(float)
# onde o gerado não cobriu, usa a versão pintada borrada
hole = wa < 1e-2; rgb[hole] = s[..., :3][hole]
o = np.dstack([np.clip(rgb, 0, 255), s[..., 3]]).astype('uint8')
Image.fromarray(o).save(out); print('ok', o.shape, 'buracos', int((hole & (s[..., 3] > 0)).sum()))
