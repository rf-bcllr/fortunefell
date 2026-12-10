"""Renderiza a melodia original da harpa em WAV estéreo para codificação."""
from pathlib import Path
import argparse
import wave

import numpy as np

RATE = 44100
# Batida livre em ré menor. As pausas entre as frases deixam a cauda das cordas soar.
NOTES = [
    (0.0, 50, .49), (.25, 57, .39), (.47, 65, .56), (.92, 69, .57),
    (1.31, 67, .43), (1.75, 64, .36), (2.15, 53, .41), (2.38, 60, .35),
    (2.65, 65, .51), (3.09, 72, .55), (3.56, 69, .41), (3.98, 67, .39),
    (4.42, 46, .47), (4.62, 53, .34), (4.84, 62, .35), (5.14, 65, .48),
    (5.67, 64, .44), (6.12, 57, .34), (6.68, 50, .44), (6.89, 57, .38),
    (7.09, 65, .43), (7.38, 64, .30), (7.80, 62, .48), (8.26, 69, .27),
]


def pluck(midi, length, rng):
    hz = 440 * 2 ** ((midi - 69) / 12)
    t = np.arange(length) / RATE
    # Modos levemente inarmônicos, com os agudos das cordas desaparecendo primeiro.
    mode_levels = [(1, 1.), (2, .39), (3, .19), (4, .095), (5, .075), (6, .048), (8, .028)]
    values = np.zeros(length)
    for n, amount in mode_levels:
        phase = rng.uniform(0, .3)
        damping = (.86 + hz/950) * (1 + (n - 1) * .32)
        values += amount * np.sin(2 * np.pi * hz * n * (1 + .000055*n*n) * t + phase) * np.exp(-damping*t)
    attack = np.minimum(1, t/.005)
    return (values + rng.normal(0, .019, length) * np.exp(-165*t)) * attack


def render(path):
    rng = np.random.default_rng(513)
    dry = np.zeros((RATE * 11, 2))
    for seconds, note, weight in NOTES:
        pos = round(seconds*RATE)
        pitch = pluck(note, min(4*RATE, len(dry)-pos), rng)
        pan = np.clip((note - 60) * .021, -.38, .38)
        dry[pos:pos+len(pitch),0] += pitch * weight * (1 - pan)
        dry[pos:pos+len(pitch),1] += pitch * weight * (1 + pan)
    mix = dry.copy()
    for i in range(25):
        frames = round(RATE * (.032 + i*.025 + rng.normal(0,.004)))
        mix[frames:] += dry[:-frames,::-1 if i%2 else 1] * (.085 * np.exp(-i/8))
    mix[-RATE:] *= np.linspace(1,0,RATE)[:,None]
    pcm = (mix / np.max(np.abs(mix)) * .74 * 32767).astype('<i2')
    with wave.open(str(path),'wb') as f:
        f.setparams((2,2,RATE,0,'NONE','not compressed'))
        f.writeframes(pcm.tobytes())


if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    render(parser.parse_args().output)
