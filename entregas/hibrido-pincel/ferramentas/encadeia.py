# monta uma faixa contínua a partir de peças 1536x1024 posicionadas em x (escala de origem),
# alinhando cada peça à faixa já montada pela área de contexto e mesclando com rampa.
import sys, json, numpy as np
from PIL import Image
spec = json.load(open(sys.argv[1])); out = sys.argv[2]
Wt = max(p['x'] + 1536 for p in spec['pecas'])
acc = np.zeros((1024, Wt, 3)); cov = np.zeros((1024, Wt))
def load(f): return np.asarray(Image.open(f).convert('RGB')).astype(float)
for p in spec['pecas']:
    g = load(p['src']); x0 = p['x']
    if cov[:, x0:x0 + 1536].max() > 0 and p.get('alinha', True):
        cx0, cx1 = p['ctx']                      # faixa de contexto (coords da peça)
        ref = acc[:, x0 + cx0:x0 + cx1]; best = (1e18, 0, 0)
        for dy in range(-12, 13, 2):
            for dx in range(-12, 13, 2):
                sh = np.roll(np.roll(g, dy, 0), dx, 1)[:, cx0:cx1]
                e = ((sh[500:] - ref[500:]) ** 2).mean()
                if e < best[0]: best = (e, dx, dy)
        g = np.roll(np.roll(g, best[2], 0), best[1], 1); print(p['src'].split('/')[-1], 'desloc', best[1:], 'erro', int(best[0]))
    w = np.ones(1536)
    if 'de' in p: w[:p['de']] = 0; r = p.get('rampa', 90); w[p['de']:p['de'] + r] = np.linspace(0, 1, r)
    if 'ate' in p: w[p['ate']:] = 0; r = p.get('rampa', 90); w[p['ate'] - r:p['ate']] = np.minimum(w[p['ate'] - r:p['ate']], np.linspace(1, 0, r))
    W2 = np.tile(w, (1024, 1)); old = cov[:, x0:x0 + 1536]
    # nova peça por cima: mistura linear onde a nova tem peso < 1
    acc[:, x0:x0 + 1536] = acc[:, x0:x0 + 1536] * (1 - W2[..., None]) + g * W2[..., None]
    cov[:, x0:x0 + 1536] = np.maximum(old, W2)
Image.fromarray(np.clip(acc, 0, 255).astype('uint8')).save(out); print(Wt)
