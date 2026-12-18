import sys, numpy as np
from PIL import Image
out, H2 = sys.argv[1], int(sys.argv[2]); srcs = sys.argv[3:]
tiles = []
for s in srcs:
    g = np.asarray(Image.open(s).convert('RGB')).astype(float)
    d = np.sqrt(((g - [255, 0, 255]) ** 2).sum(-1)); a = np.clip((d - 70) / 70, 0, 1)
    rows = np.where(a.mean(1) > .02)[0]; top = max(0, rows[0] - 4)
    g, a = g[top:], a[top:]
    g[..., 0] = np.minimum(g[..., 0], g[..., 1] + 45); g[..., 2] = np.minimum(g[..., 2], g[..., 1] + 80)
    # névoa: aproxima do azul do céu, mais forte em cima
    import os; fog = np.array([int(v) for v in os.environ.get("FOG", "92,104,140").split(",")]); t = np.linspace(.42, .22, g.shape[0])[:, None, None]
    g = g * (1 - t) + fog * t
    im = Image.fromarray(np.dstack([g, a * 255]).astype('uint8'))
    w = round(im.width * H2 / im.height); tiles.append(im.resize((w, H2), Image.LANCZOS))
W = sum(t.width for t in tiles); o = Image.new('RGBA', (W, H2)); x = 0
for t in tiles: o.alpha_composite(t, (x, 0)); x += t.width
o.save(out); print(o.size)
