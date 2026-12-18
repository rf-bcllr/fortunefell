# cola_peca.py <base_rgba> <peca_gerada> <x> <y> <W> <H> <chave r,g,b> <bordas_internas ex: top,right> <saida>
# Junção técnica: recorte pela cor-chave e rampa de 120 px nas bordas internas. Não altera cores.
import sys, numpy as np
from PIL import Image
b = Image.open(sys.argv[1]).convert('RGBA'); x, y, W, H = map(int, sys.argv[3:7]); key = np.array(list(map(int, sys.argv[7].split(','))), float)
inner = set(sys.argv[8].split(',')) if sys.argv[8] != '-' else set()
g = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(float)
d = np.sqrt(((g - key) ** 2).sum(-1)); a = np.clip((d - 60) / 60, 0, 1)
r = 120; wy = np.ones(H); wx = np.ones(W)
if 'top' in inner: wy[:r] = np.linspace(0, 1, r)
if 'bottom' in inner: wy[-r:] = np.minimum(wy[-r:], np.linspace(1, 0, r))
if 'left' in inner: wx[:r] = np.linspace(0, 1, r)
if 'right' in inner: wx[-r:] = np.minimum(wx[-r:], np.linspace(1, 0, r))
w = np.outer(wy, wx)
B = np.asarray(b).astype(float); reg = B[y:y + H, x:x + W]
wa = (w * a)[..., None]
rgb = reg[..., :3] * (1 - wa) + g * wa
al = reg[..., 3] / 255 * (1 - w) + a * w
reg[..., :3] = rgb; reg[..., 3] = al * 255; B[y:y + H, x:x + W] = reg
Image.fromarray(np.clip(B, 0, 255).astype('uint8')).save(sys.argv[9], optimize=True); print('ok')
