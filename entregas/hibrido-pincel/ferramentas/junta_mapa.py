# junta pedaços repintados: alinha cada um ao original, mescla nas sobreposições,
# recorta pela silhueta original (com margem para enfeites presos a ela) e corrige a cor de baixa frequência.
import sys, json, numpy as np
from PIL import Image, ImageFilter
meta_p, gen_dir, out_p = sys.argv[1], sys.argv[2], sys.argv[3]
MARGEM = int(sys.argv[4]) if len(sys.argv) > 4 else 10
COR = float(sys.argv[5]) if len(sys.argv) > 5 else 0.6
m = json.load(open(meta_p)); name = meta_p.split('/')[-1][:-5]
key = m.get('key'); W, H, cw, ch, xs = m['W'], m['H'], m['cw'], m['ch'], m['xs']
bg = np.array([int(m['bg'][i:i+2], 16) for i in (1, 3, 5)]) if 'bg' in m else np.array([255, 0, 255])
orig = Image.open(m['mapa']).convert('RGBA') if 'mapa' in m else Image.open(m['sil']).convert('RGBA')
O = np.asarray(orig).astype(float)
def edges(a):
    g = a[..., :3].mean(-1); return np.abs(np.diff(g, axis=1))[:-1, :] + np.abs(np.diff(g, axis=0))[:, :-1]
acc = np.zeros((H, W, 3)); wsum = np.zeros((H, W)); kacc = np.zeros((H, W))
rep = []
for i, x0 in enumerate(xs):
    g = Image.open(f'{gen_dir}/{name}_{i}.png').convert('RGB').resize((cw, ch), Image.LANCZOS)
    G = np.asarray(g).astype(float)[ch - H:]          # faixa que corresponde ao mapa
    ref = np.asarray(Image.alpha_composite(Image.new('RGBA', (cw, H), tuple(bg) + (255,)), orig.crop((x0, 0, x0 + cw, H)))).astype(float)
    rs = ref[::2, ::2]; gs = G[::2, ::2]; er = edges(rs)[10:-10, 10:-10].ravel(); best = (-1, 0, 0)
    for dy in range(-7, 8):
        for dx in range(-7, 8):
            eg = edges(np.roll(np.roll(gs, dy, 0), dx, 1))[10:-10, 10:-10].ravel()
            c = np.corrcoef(er, eg)[0, 1]
            if c > best[0]: best = (c, dx * 2, dy * 2)
    c0, bx, by = best
    G = np.roll(np.roll(G, by, 0), bx, 1)
    kmask = (np.sqrt(((G - bg) ** 2).sum(-1)) > 70).astype(float)
    wx = np.ones(cw)
    ramp = int(cw * 0.15)
    if i > 0: wx[:ramp] = np.linspace(0, 1, ramp)
    if i < len(xs) - 1: wx[-ramp:] = np.linspace(1, 0, ramp)
    wgt = np.tile(wx, (H, 1))
    acc[:, x0:x0 + cw] += G * wgt[..., None]; wsum[:, x0:x0 + cw] += wgt; kacc[:, x0:x0 + cw] += kmask * wgt
    rep.append({'i': i, 'corr': round(c0, 3), 'dx': bx, 'dy': by})
P = acc / np.maximum(wsum, 1e-6)[..., None]; K = kacc / np.maximum(wsum, 1e-6)
oa = O[..., 3] > 0
dil = np.asarray(Image.fromarray((oa * 255).astype('uint8')).filter(ImageFilter.MaxFilter(2 * MARGEM + 1))) > 0
alpha = oa | (dil & (K > 0.5))
# correção de cor de baixa frequência, ponderada pelo alfa original
def blur(a, w, r):
    num = np.stack([np.asarray(Image.fromarray(np.clip(a[..., k] * w, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float) for k in range(3)], -1)
    den = np.asarray(Image.fromarray((w * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)[..., None] / 255
    return num / np.maximum(den, 1e-3)
r = max(6, W // 120)
wo = oa.astype(float)
delta = blur(O[..., :3], wo, r) - blur(P, wo, r)
P = np.clip(P + COR * delta * wo[..., None], 0, 255)
# bordas: onde o gerado tinha fundo dentro da silhueta original, preenche com vizinhos
ero = np.asarray(Image.fromarray((oa * 255).astype('uint8')).filter(ImageFilter.MinFilter(9))) > 0
hole = oa & ~ero & (K < 0.5)
if hole.any():
    fill = blur(P, (~hole & alpha).astype(float), 3)
    P[hole] = fill[hole]
out = np.dstack([P, alpha * 255]).astype('uint8')
Image.fromarray(out).save(out_p)
print(json.dumps({'pedaços': rep, 'buracos': int(hole.sum()), 'extras_px': int((alpha & ~oa).sum())}))
