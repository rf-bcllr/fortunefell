import sys, numpy as np
from PIL import Image
out, H2, k = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]); srcs = sys.argv[4:]
tiles = []
for s in srcs:
    g = np.asarray(Image.open(s).convert('RGB')).astype(float)
    d = np.sqrt(((g - [255, 0, 255]) ** 2).sum(-1)); a = np.clip((d - 70) / 70, 0, 1)
    top = int(__import__("os").environ.get("TOP", "620")); g, a = g[top:], a[top:]
    g[..., 0] = np.minimum(g[..., 0], g[..., 1] + 70); g[..., 2] = np.minimum(g[..., 2], g[..., 1] + 110)
    g = g * k
    im = Image.fromarray(np.dstack([np.clip(g, 0, 255), a * 255]).astype('uint8'))
    tiles.append(im.resize((round(im.width * H2 / im.height), H2), Image.LANCZOS))
o = Image.new('RGBA', (sum(t.width for t in tiles), H2)); x = 0
for t in tiles: o.alpha_composite(t, (x, 0)); x += t.width
o.save(out); print(o.size)
