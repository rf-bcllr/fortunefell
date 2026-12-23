// Mármore branco do palácio de Myriadd: placas grandes e lisas, junta fina e veios discretos.
// Uma pedra só para a parede sob o friso, o piso e os degraus do estrado.
window.FFMarmore = (() => {
  const hash = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
  const ease = t => t * t * (3 - 2 * t);
  const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
    return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v; };
  const cloud = (x, y, s) => noise(x, y, s) * .55 + noise(x * 2.1, y * 2.1, s + 1) * .3 + noise(x * 4.3, y * 4.3, s + 2) * .15;
  // tons fechados, do brilho ao veio: sem degradê solto
  // tons um pouco frios: a luz quente do salão os devolve ao branco
  const T = { shine: [246, 250, 255], base: [239, 243, 253], soft: [231, 235, 248], haze: [219, 224, 241], thin: [196, 201, 224], vein: [160, 165, 196], gold: [214, 190, 146], joint: [172, 174, 202] };
  // um ponto de uma placa: x, y em pixels da arte (2 por unidade); cada placa é um corte diferente do bloco
  function stone(x, y, slab) {
    const ox = hash(slab, 1, 3) * 400, oy = hash(slab, 2, 5) * 400, flip = hash(slab, 3, 7) < .5 ? -1 : 1;
    const X = (x * flip + ox) / 150, Y = (y + oy) / 78, warp = cloud(X * 1.1, Y * 1.1, 11), jag = noise(x / 5 + ox, y / 5 + oy, 41) * .035;
    const main = Math.abs(Math.sin((X * 1.25 + Y * .85 + warp * 1.5 + jag) * 3.1)), fine = Math.abs(Math.sin((X * 2.1 + Y * .45 + warp * 1.9 + jag) * 4.7));
    const strength = cloud(X * .9 + 40, Y * .9, 23), body = cloud(X * .8, Y * .8 + 9, 31);
    if (main < .035 && strength > .4) return hash(slab, 9, 2) < .3 && strength > .5 ? T.gold : T.vein;
    if (main < .075 && strength > .34 || fine < .035 && strength > .47) return T.thin;
    if (main < .24 && strength > .3) return T.haze;
    return body > .56 ? T.shine : body > .42 ? T.base : T.soft;
  }
  // vista de lado, a parede é estreita: só veios, sem manchas de tom
  const liso = (x, y, slab) => { const t = stone(x, y, slab); return t === T.soft || t === T.haze || t === T.shine ? T.base : t; };
  function paint(w, h, at) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) { const q = at(i, j); if (!q) continue; d.data[k] = q[0]; d.data[k + 1] = q[1]; d.data[k + 2] = q[2]; d.data[k + 3] = 255; }
    x.putImageData(d, 0, 0); return c; }
  const cut = (i, cells) => { let n = 0; while (i >= cells[n]) i -= cells[n++]; return [n, i]; };
  const made = {}, once = (k, f) => made[k] ||= f();
  return {
    // 640×256, repete nos dois sentidos
    parede: () => once('parede', () => paint(640, 256, (i, j) => { const r = j >> 6, y = j & 63, [n, x] = cut((i + r * 116) % 640, [232, 176, 232]);
      return y === 63 || x === 0 ? T.joint : y === 0 || x === 1 ? T.shine : stone(x, y, r * 7 + n); })),
    // piso visto de cima: W colunas de meia unidade, ROWS linhas de 1,5 unidade
    piso: (W, ROWS) => once('piso', () => paint(W, ROWS, (i, j) => { const r = j < 19 ? 0 : 1, y = r ? j - 19 : j, [n, x] = cut((i + r * 74) % W, [148, 140, 156, 132, 152, 148, 148]);
      return y === 0 && r || x === 0 ? T.joint : x === 1 || y === (r ? 1 : 0) ? T.shine : stone(x, y * 3, 40 + r * 9 + n); })),
    // parede de lado, do fundo até a frente: rodapé e cornija com filete de ouro e, entre eles, um painel rebaixado
    lateral: (w, h) => paint(w, h, (i, j) => { const up = h - 1 - j, tall = h > 120, G = [222, 178, 104], D = [168, 128, 92];
      const slab = 90 + Math.floor(up / 96), plain = liso(i * 1.2, j, slab);
      if (!tall) return plain;
      if (up === 25 || j === 13) return G; if (up === 24 || j === 14) return D; if (up === 26 || j === 12) return T.shine;
      if (up < 24) return up < 2 ? T.joint : liso(i, j, 81);
      if (j < 12) return liso(i, j, 82);
      const l = Math.min(i - 13, w - 14 - i), v = Math.min(up - 38, j - 26), e = Math.min(l, v);                 // distância até a borda do painel
      if (e === 0) return j - 26 === 0 || i === 13 ? T.vein : T.shine; if (e === 1) return T.haze; if (e === 5) return G;
      return e > 1 ? liso(i, j, 83 + Math.floor((up - 38) / 140)) : plain; }),
    // os dois degraus do estrado, na silhueta de sempre, com o mesmo filete de ouro
    degraus: () => once('degraus', () => paint(80, 26, (i, j) => { const top = i < 40 ? 0 : 12; if (j < top) return null;
      const y = j - top; if (y === 0) return [255, 240, 196]; if (y === 1) return [214, 160, 78]; if (y === 2) return [150, 104, 82];
      return i === 0 || i === 79 || i === 40 && j > 12 ? T.joint : j === 25 ? T.thin : stone(i, j, 71 + (i < 40 ? 0 : 1)); }))
  };
})();
