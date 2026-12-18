# corta um mapa 2x em pedaços 3:2 sobrepostos, sobre um fundo liso, ampliados para 1536x1024
import sys, json, math
from PIL import Image
mapa, outdir, bg = sys.argv[1], sys.argv[2], sys.argv[3]
name = mapa.split('/')[-1][:-4]
im = Image.open(mapa).convert('RGBA'); W, H = im.size
ch = H; cw = round(ch * 1.5)
if cw >= W:  # mapa estreito: um pedaço só, preenchido em cima
    cw = W; ch = round(W / 1.5); n = 1
else:
    n = max(2, math.ceil((W - cw) / (cw * 0.84)) + 1)
xs = [0] if n == 1 else [round(i * (W - cw) / (n - 1)) for i in range(n)]
meta = {'mapa': mapa, 'W': W, 'H': H, 'cw': cw, 'ch': ch, 'xs': xs, 'bg': bg}
col = tuple(int(bg[i:i+2], 16) for i in (1, 3, 5)) + (255,)
for i, x in enumerate(xs):
    c = Image.new('RGBA', (cw, ch), col)
    piece = im.crop((x, 0, x + cw, H))
    c.alpha_composite(piece, (0, ch - H))
    c.convert('RGB').resize((1536, 1024), Image.NEAREST).save(f'{outdir}/{name}_{i}.png')
json.dump(meta, open(f'{outdir}/{name}.json', 'w'))
print(name, meta['xs'], cw, ch)
