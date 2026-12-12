import {execFileSync} from 'node:child_process';
import {join} from 'node:path';

// Supply the original atlas directory and an existing destination directory.
const folder = process.argv[2];
const output = process.argv[3];
const palette = [
  [0, [4, 5, 11]],
  [54, [18, 26, 68]],
  [99, [49, 57, 150]],
  [152, [80, 103, 220]],
  [195, [139, 156, 247]],
  [227, [190, 206, 255]],
  [255, [247, 250, 255]]
];
const colors = [];
for (let luma = 0, band = 0; luma < 256; luma++) {
  if (luma > palette[band + 1][0]) band++;
  const [from, a] = palette[band];
  const [to, b] = palette[band + 1];
  colors.push(...a.map((channel, i) => Math.round(channel + (b[i] - channel) * (luma - from) / (to - from))));
}
const lut = Buffer.concat([Buffer.from('P6\n256 1\n255\n'), Buffer.from(colors)]);
for (const name of ['atlas-core-singularity.webp', 'atlas-dark-core.webp']) {
  const source = join(folder, name);
  execFileSync('magick', [
    source, '(', '+clone', '-alpha', 'off', '-grayscale', 'Rec709Luma',
    '-colorspace', 'sRGB', 'ppm:-', '-clut', ')',
    '(', '-clone', '0', '-alpha', 'extract', ')', '-delete', '0',
    '-compose', 'CopyOpacity', '-composite',
    '-define', 'webp:lossless=true', join(output, name)
  ], {input: lut});
}
