"""Junção em 2x. Uso: junta_pincel.py meta.json pasta_das_pecas saida.png --guia guia.png --id garden"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageColor
from scipy.ndimage import gaussian_gradient_magnitude


def distance(rgb, key):
    return np.linalg.norm(rgb.astype(np.float32) - key, axis=2)


def edges(rgb):
    gray = rgb.astype(np.float32).mean(axis=2)
    # O registro mede as bordas na escala de um pixel da busca (2 px da pintura).
    return gaussian_gradient_magnitude(gray, sigma=2)


def register(reference, piece, key):
    # Todas as posições usam a mesma janela interna. Não há retorno pela borda oposta.
    radius = 14
    region = np.s_[radius:-radius, radius:-radius]
    ref = edges(reference)[region]
    valid = distance(reference, key)[region] > 60
    moving = edges(piece)
    ink = distance(piece, key) > 60
    h, w = ref.shape
    best = (-1., 0, 0)
    for dy in range(-radius, radius + 1, 2):
        for dx in range(-radius, radius + 1, 2):
            x, y = radius - dx, radius - dy
            window = np.s_[y:y+h, x:x+w]
            mask = valid & ink[window]
            if mask.sum() < 2:
                continue
            a, b = ref[mask], moving[window][mask]
            a -= a.mean()
            b -= b.mean()
            norm = np.sqrt(np.sum(a*a) * np.sum(b*b))
            if norm == 0:
                continue
            corr = min(1., max(-1., float(np.sum(a*b) / norm)))
            if (corr, -abs(dx)-abs(dy)) > (best[0], -abs(best[1])-abs(best[2])):
                best = corr, dx, dy
    return best


def stitch(meta, folder, output, guide, name):
    W, H, cw, ch, xs = (meta[k] for k in ('W', 'H', 'cw', 'ch', 'xs'))
    if ch < H or min(cw, H) <= 28 or not xs or xs[0] != 0 or xs[-1]+cw != W or any(
            not 0 < b-a <= cw for a, b in zip(xs, xs[1:])):
        raise ValueError('Dimensões ou posições incompatíveis com a cobertura do mapa')
    key = np.array(ImageColor.getrgb(meta.get('key', '#0000FF')), dtype=np.float32)
    if np.array_equal(key, [255, 0, 255]):
        raise ValueError('Chave magenta proibida')
    ref = np.asarray(Image.open(guide).convert('RGB'))
    if ref.shape != (H, W, 3):
        raise ValueError('Guia deve medir W × H')
    report = {'pecas': [], 'aceito': False}
    records = []
    for i, x in enumerate(xs):
        path = folder / f'{name}_{i}.png'
        with Image.open(path) as src:
            if src.size != (1536, 1024):
                raise ValueError(f'{path}: esperado 1536 × 1024')
            rgb = np.asarray(src.convert('RGB').resize((cw, ch), Image.Resampling.LANCZOS))[-H:]
        corr, dx, dy = register(ref[:, x:x+cw], rgb, key)
        report['pecas'].append(dict(arquivo=path.name, corr=corr, dx=dx, dy=dy, aceito=corr >= .75))
        records.append((x+dx, dy, rgb))

    log = output.with_suffix('.json')
    if not all(item['aceito'] for item in report['pecas']):
        log.write_text(json.dumps(report, indent=2))
        raise ValueError(f'Correlação inferior a 0,75. Gere novamente as peças recusadas em {log}')

    # Mescla em alfa pré-multiplicado para a cor-chave não contaminar outra peça.
    color = np.zeros((H, W, 3), np.float32)
    alpha = np.zeros((H, W), np.float32)
    covered = np.zeros((H, W), bool)
    for i, (left, top, rgb) in enumerate(records):
        x, y = max(0, left), max(0, top)
        end, bottom = min(W, left+cw), min(H, top+H)
        area = np.s_[y:bottom, x:end]
        piece = rgb[y-top:bottom-top, x-left:end-left]
        opacity = np.clip((distance(piece, key)-60)/60, 0, 1)
        weight = np.ones_like(opacity)
        if i:
            overlap = max(0, min(end, records[i-1][0]+cw)-x)
            ramp = min(overlap, round(.15*cw))
            start = (overlap-ramp)//2
            weight[:, :start] = 0
            weight[:, start:start+ramp] = np.linspace(0, 1, ramp)
            weight[~covered[area]] = 1
        color[area] *= (1-weight[..., None])
        color[area] += piece * (opacity*weight)[..., None]
        alpha[area] *= 1-weight
        alpha[area] += opacity*weight
        covered[area] = True

    np.divide(color, alpha[..., None], out=color, where=alpha[..., None] > 0)
    rgba = np.empty((H, W, 4), dtype=np.uint8)
    rgba[:, :, :3] = np.clip(np.rint(color), 0, 255)
    rgba[:, :, 3] = np.rint(alpha*255)
    report.update(aceito=True, pixels_alfa_parcial=int(((rgba[:,:,3]>0)&(rgba[:,:,3]<255)).sum()),
                  pixels_sem_cobertura=int((~covered).sum()))
    Image.fromarray(rgba).save(output)
    log.write_text(json.dumps(report, indent=2))
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('meta', type=Path)
    parser.add_argument('pasta', type=Path)
    parser.add_argument('saida', type=Path)
    parser.add_argument('--guia', type=Path)
    parser.add_argument('--id')
    args = parser.parse_args()
    meta = json.loads(args.meta.read_text())
    name = args.id or meta.get('id') or args.pasta.name
    guide = args.guia or args.meta.parent / meta.get('guia', f'{name}_guia.png')
    print(json.dumps(stitch(meta, args.pasta, args.saida, guide, name), indent=2))
