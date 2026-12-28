/* Água corrente das fontes e das quedas pintadas nos fundos de Myriadd.
   Método do Codixel: um valor por pixel, vindo de ruído que cai em dois trens de velocidades diferentes, virado em
   faixas chapadas com pontilhado só na passagem. A máscara e as cores saem da própria arte: nada muda de lugar nem de
   tom, só o brilho corre. Os quadros são calculados uma vez por peça e o laço fecha no pixel. */
window.FFAguas = (() => {
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
  const mod = (a, n) => ((a % n) + n) % n;
  const h = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  // ruído de valor que se repete a cada `p` células na vertical; o sorteio de cada célula é feito uma vez e guardado
  const LX = 512, tabelas = new Map();
  function tabela(p, s) { const id = p * 1024 + s; let t = tabelas.get(id); if (!t) tabelas.set(id, t = new Float64Array(LX * p).fill(-1)); return t; }
  function ruido(u, v, p, s) {
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b), t = tabela(p, s);
    const k = (x, y) => { y = mod(y, p); if (x < -64 || x >= LX - 64) return h(x, y, s); const o = y * LX + x + 64, q = t[o]; return q >= 0 ? q : t[o] = h(x, y, s); };
    return (k(i, j) * (1 - f) + k(i + 1, j) * f) * (1 - g) + (k(i, j + 1) * (1 - f) + k(i + 1, j + 1) * f) * g;
  }
  const lum = (p, o) => p[o] * .3 + p[o + 1] * .59 + p[o + 2] * .11;
  const agua = (r, g, b) => b > r + 12 && g > r + 4;        // quedas claras dos fundos
  const turquesa = (r, g, b) => b > r + 38 && g > r + 38;   // fontes e canal

  function tons(px, pts, w, n) { // rampa medida na arte: média de cada fatia de claridade
    const l = pts.map(p => p * 4).sort((a, b) => lum(px, a) - lum(px, b)), out = [];
    for (let k = 0; k < n; k++) {
      const f = l.slice(Math.floor(k * l.length / n), Math.max(Math.floor(k * l.length / n) + 1, Math.floor((k + 1) * l.length / n))), c = [0, 0, 0];
      for (const o of f) for (let q = 0; q < 3; q++) c[q] += px[o + q];
      out.push(c.map(v => Math.round(v / f.length)));
    }
    return out;
  }
  /* peça: {x,y,w,h, tipo:'queda'|'tanque', pes:[[x,y]]} em pixels da arte.
     T quadros; P é o período vertical: em T quadros o trem lento anda P, o rápido 2P. */
  function peca(img, d, T, P, seed) {
    const c = document.createElement('canvas'); c.width = d.w; c.height = d.h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, d.x, d.y, d.w, d.h, 0, 0, d.w, d.h);
    const px = g.getImageData(0, 0, d.w, d.h).data, w = d.w, H = d.h, m = new Uint8Array(w * H), pts = [], prova = d.cor === 'turquesa' ? turquesa : agua;
    for (let i = 0; i < w * H; i++) if (px[i * 4 + 3] > 200 && prova(px[i * 4], px[i * 4 + 1], px[i * 4 + 2])) m[i] = 1;
    // brilhos quase brancos cercados de água também são água
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = i * 4; if (m[i] || px[o + 3] < 200 || px[o + 2] < 205 || px[o + 1] < 200 || px[o + 2] < px[o]) continue;
      let e = 0, r = 0, q = 0, b = 0; for (let k = 1; k <= 5; k++) { e |= x >= k && m[i - k] === 1; r |= x + k < w && m[i + k] === 1; q |= y >= k && m[i - k * w] === 1; b |= y + k < H && m[i + k * w] === 1; }
      if ((e && r) || (q && b)) m[i] = 2;
    }
    for (let i = 0; i < w * H; i++) if (m[i]) pts.push(i);
    if (!pts.length) return null;
    const N = 6, R = tons(px, pts, w, N), col = new Float32Array(w), n = new Float32Array(w);
    const L0 = lum(R[0], 0), L1 = Math.max(L0 + 1, lum(R[N - 1], 0));
    // a queda precisa de luz e sombra para se ver correr: abre as duas pontas da rampa, no mesmo matiz
    if (d.tipo !== 'tanque') { const puxa = (c, alvo, f) => c.map((v, q) => Math.round(v + (alvo[q] - v) * f)), branco = [250, 255, 252], fundo = R[0].map((v, q) => v * [.62, .74, .84][q]), k = d.cor ? 1 : .8;
      R[0] = puxa(R[0], fundo, .75 * k); R[1] = puxa(R[1], fundo, .3 * k); R[N - 2] = puxa(R[N - 2], branco, .34 * k); R[N - 1] = puxa(R[N - 1], branco, .78 * k); }
    for (const i of pts) { col[i % w] += (lum(px, i * 4) - L0) / (L1 - L0); n[i % w]++; }
    for (let x = 0; x < w; x++) col[x] = n[x] ? Math.max(0, Math.min(1, col[x] / n[x])) : .5;
    const folha = document.createElement('canvas'), cols = Math.min(T, Math.floor(4000 / w)); folha.width = w * cols; folha.height = H * Math.ceil(T / cols);
    const fg = folha.getContext('2d'), quadro = fg.createImageData(w, H), fio = d.fio || 2.2;
    const feito = new Uint8Array(T);
    const faz = t => { // cada quadro é pintado na primeira vez em que aparece
      if (feito[t]) return; feito[t] = 1;
      const q = quadro.data, a = t / T; q.fill(0);
      for (const i of pts) {
        const x = i % w, y = (i / w) | 0, o = i * 4; let v;
        if (d.tipo === 'tanque') {
          // ondinhas deitadas que andam devagar para os dois lados, e anéis abrindo do pé de cada fio
          const s = Math.sin(a * Math.PI * 2), e = Math.cos(a * Math.PI * 2);
          v = .16 + .62 * (.5 * ruido(x / 7 + s * .9, y * .8 + 30, 997, seed) + .5 * ruido(x / 4.5 - e * .8, y * .9 + 60, 997, seed + 5)) + .12 * (lum(px, o) - L0) / (L1 - L0);
          for (const [fx, fy] of d.pes || []) {
            const dist = Math.hypot(x - fx, (y - fy) * 3.2);
            if (dist < 24) v += .3 * (1 - dist / 24) * Math.sin(dist * .8 - a * Math.PI * 2 * (d.voltas || 4));
            if (dist < 7) v += .55 * (1 - dist / 7) + .3 * (h(x, y * 7 + (t >> 1), seed) - .5);
          }
        } else {
          const lento = ruido(x / fio, (y - a * P) / (P / 4), 4, seed), rap = ruido(x / (fio * .6), (y - a * 2 * P) / (P / 8), 8, seed + 3);
          // golfadas largas descem junto dos fios: é o que ainda se lê com o fundo desfocado
          const massa = ruido(x / (w * .8) + 40, (y - a * P + 2.5 * Math.sin(x * .9)) / (P / 4), 4, seed + 9), g = d.cor ? .3 : .5;
          v = .5 + 1.75 * ((1 - g) * (.5 * lento + .5 * rap) + g * massa - .5) + .22 * (col[x] - .5);
          if (d.boca && y < d.boca) v += .3 * (1 - y / d.boca);
        }
        v = Math.max(0, Math.min(.999, v));
        const k = Math.max(0, Math.min(N - 1, Math.floor(v * N + BAY[(y & 3) * 4 + (x & 3)] * .3))), c = R[k];
        // a ponta de baixo se desfaz na nuvem pintada: volta à arte original
        const f = d.some ? Math.max(0, Math.min(1, (H - 1 - y) / d.some)) : 1;
        q[o] = c[0]; q[o + 1] = c[1]; q[o + 2] = c[2]; q[o + 3] = Math.round(255 * Math.ceil(f * 4) / 4);
      }
      // gotas que saltam do pé do fio: subida e queda balísticas
      if (d.tipo === 'tanque') for (const [fx, fy] of d.pes || []) for (let j = 0; j < 6; j++) {
        const vida = mod(a * 2 + j / 6, 1), lado = h(j, 1, seed) * 2 - 1, X = Math.round(fx + lado * (3 + 9 * vida)), Y = Math.round(fy - (7 + 6 * h(j, 2, seed)) * 4 * vida * (1 - vida));
        if (X < 0 || Y < 0 || X >= w || Y >= H || vida > .92) continue;
        const o = (Y * w + X) * 4, c = R[vida < .6 ? N - 1 : N - 2]; q[o] = c[0]; q[o + 1] = c[1]; q[o + 2] = c[2]; q[o + 3] = 255;
      }
      fg.putImageData(quadro, (t % cols) * w, ((t / cols) | 0) * H);
    };
    return { x: d.x, y: d.y, w, h: H, T, cols, folha, faz };
  }

  const Q = (x, y, x1, y1, k) => Object.assign({ x, y, w: x1 - x, h: y1 - y, tipo: 'queda', some: 14, boca: 6 }, k);
  const FUNDOS = {
    garden: [Q(618, 371, 660, 537), Q(975, 216, 984, 271, { some: 6 }), Q(916, 283, 945, 318, { some: 3 }), Q(804, 328, 826, 350, { some: 2 }), Q(857, 372, 866, 461), Q(948, 338, 969, 478),
      { x: 600, y: 347, w: 226, h: 15, tipo: 'tanque', cor: 'turquesa' }, { x: 800, y: 320, w: 160, h: 13, tipo: 'tanque', cor: 'turquesa' }],
    terr: [Q(190, 319, 210, 342, { some: 3 }), Q(221, 349, 247, 375, { some: 3 }), Q(248, 380, 280, 438), Q(832, 338, 847, 353, { some: 2 }), Q(916, 322, 928, 331, { some: 2 }), Q(961, 373, 977, 385, { some: 2 }),
      Q(922, 390, 942, 407, { some: 2 }), Q(895, 411, 923, 464), Q(499, 284, 513, 325, { some: 8 })],
    out: [Q(750, 369, 780, 488), Q(850, 327, 873, 430), Q(920, 284, 944, 370), Q(223, 196, 237, 246, { some: 6 }), Q(260, 196, 268, 229, { some: 4 }), Q(290, 184, 300, 220, { some: 4 })],
  };
  const FONTES = {
    fountain_myriadd_2x: { e: 2, t: 3, P: 48, T: 24, p: [{ x: 6, y: 100, w: 150, h: 21, tipo: 'tanque', cor: 'turquesa', pes: [[40, 13], [110, 13]], voltas: 3 }, { x: 42, y: 53, w: 9, h: 58, tipo: 'queda', cor: 'turquesa', boca: 5, fio: 1.7 }, { x: 111, y: 53, w: 10, h: 58, tipo: 'queda', cor: 'turquesa', boca: 5, fio: 1.7 }] },
    fountain_gilead: { e: 1, t: 3, P: 24, T: 24, p: [{ x: 8, y: 48, w: 80, h: 13, tipo: 'tanque', cor: 'turquesa', pes: [[18, 9], [62, 9]], voltas: 3 }, { x: 23, y: 18, w: 6, h: 38, tipo: 'queda', cor: 'turquesa', boca: 3, fio: 1.3 }, { x: 67, y: 18, w: 6, h: 38, tipo: 'queda', cor: 'turquesa', boca: 3, fio: 1.3 }] },
  };
  const feitas = new Map();
  function monta(img, lista, T, P) {
    if (!feitas.has(img)) feitas.set(img, lista.map((d, i) => peca(img, d, T, P, 11 + i * 17)).filter(Boolean));
    return feitas.get(img);
  }
  const pinta = (ctx, ps, x, y, e, t) => { for (const p of ps) { const k = mod(t, p.T); p.faz(k); ctx.drawImage(p.folha, (k % p.cols) * p.w, ((k / p.cols) | 0) * p.h, p.w, p.h, x + p.x / e, y + p.y / e, p.w / e, p.h / e); } };
  return {
    // fundo de Myriadd: `w` é a largura em que a vista é desenhada
    fundo(ctx, id, img, x, y, w, tick) { const l = FUNDOS[id]; if (!l || img.width !== 1040) return false; pinta(ctx, monta(img, l, 48, 96), x, y, img.width / w, Math.floor(tick / 4)); return true; },
    fonte(ctx, chave, img, x, y, tick) { const f = FONTES[chave]; if (!f || !img) return false; pinta(ctx, monta(img, f.p, f.T, f.P), x, y, f.e, Math.floor(tick / f.t)); return true; },
    feitas,
  };
})();
