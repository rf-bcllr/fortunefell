(() => {
  'use strict';

  /* Mar de nuvens dos terraços, em vetor. Quatro fileiras de cúmulos: cada nuvem é um amontoado de bolas grandes e pequenas,
     pintado em três massas chapadas que se encaixam — luz em cima, corpo e sombra embaixo —, todas com a mesma beirada fofa.
     Sem contorno nenhum. O respiro é seguro em doze poses por segundo, como desenho animado; a deriva é contínua. */
  const height = 132, density = 4, TAU = Math.PI * 2;
  const hash = n => { const v = Math.sin(n * 131.37 + .31) * 43758.5453; return v - Math.floor(v); };
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const curve = x => 406 + 6 * Math.sin(x * .008) + 10 * (1 - smooth(125, 225, x));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = c => `rgb(${c.map(v => Math.round(v * 255)).join(',')})`;
  const LAYERS = [[0, 52, 13, 5, .13], [16, 66, 27, 8, .48], [36, 86, 42, 11, .77], [61, 106, 76, 14, 1]].map(([down, spread, seed, speed, depth]) => {
    const body = mix([.84, .79, .97], [1, .88, .88], depth), lit = mix([.98, .95, .99], [1, .985, .94], depth);
    return { down, spread, seed, speed, depth, body: css(body), lit: css(lit), shade: css(mix([.72, .66, .9], [.93, .78, .86], depth)) };
  });

  // Nuvem de uma coluna: bolas [x, y, raio] em coordenadas do mapa; a primeira é a do alto, onde o broto nasce.
  function cumulus(L, col, left, beat) {
    const { spread, seed } = L, a = hash(col * 3.7 + seed), b = hash(col * 5.1 + seed * 1.7), pico = (a - .5) * .5, alto = spread * (L.depth > .2 ? .2 + .27 * b : .17 + .17 * b), balls = [];
    const cx = left + spread * (.5 + .12 * (b - .5)), chao = curve(cx) + L.down + spread * .3 + (hash(col * 2.7 + seed) - .5) * 9;
    for (const [i, t] of [pico, -.78, -.42, .36, .74, pico - .3, pico + .32].entries()) {
      const h = hash(col * 7.9 + i * 13.1 + seed), v = Math.max(0, 1 - ((t - pico) / 1.15) ** 2), r = spread * (i ? .15 + .11 * h : .2 + .05 * h) * (1 + .05 * Math.sin(beat * (.8 + .6 * h) + h * TAU));
      balls.push([cx + t * spread * .68 + spread * .008 * Math.sin(beat * .7 + i), chao - spread * .16 - alto * v * (i > 4 ? .82 : 1) + spread * .012 * Math.sin(beat * .9 + i * 2), r]);
    }
    balls.push([cx, chao, spread * .36]); return balls;
  }

  // Crescente: o que sobra de um círculo quando outro, deslocado (dx, dy) e de raio q, passa por cima.
  function crescent(g, x, y, r, dx, dy, q) {
    const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), u = (d * d + r * r - q * q) / (2 * d * r), v = (d * d + q * q - r * r) / (2 * d * q); if (Math.abs(u) >= 1 || Math.abs(v) >= 1) return;
    const p = Math.acos(u), s = Math.acos(v); g.beginPath(); g.arc(x, y, r, a + p, a - p + TAU); g.arc(x + dx, y + dy, q, a + Math.PI + s, a + Math.PI - s, true); g.closePath(); g.fill();
  }

  /* Nuvens e brotos desenhados à mão (vfx/nuvem*.json e broto*.json). Cada forma tem suas poses coerentes, escolhidas pelo vento;
     base = altura do pé da nuvem no clipe; raiz = onde o broto maior nasce, por pose; larg = largura do desenho em relação ao espaço entre colunas. */
  const FORMAS = [{ base: -11, larg: 1.9, raiz: { 0: [-4, -253], 1: [-21, -244], 2: [-1, -235] }, poses: [0, 1, 2] }, { base: 58, larg: 1.3, raiz: { 0: [-40, -342], 1: [-43, -333] }, poses: [0, 1] }, { base: -4, larg: 1.65, raiz: { 1: [-2, -289], 2: [17, -294] }, poses: [1, 2] }], CEL = 872, OLIVA = '#8d8a34', OLIVA_LUZ = '#c9bd58';
  const carimbos = new Map();
  function carimbo(L, n, pose) {
    const id = [L.seed, n, pose].join(); let c = carimbos.get(id); if (c) return c;
    const V = window.FFVfx?.clips, nuvem = V?.['nuvem' + n]?.quadros[pose], broto = V?.['broto' + n]?.quadros[pose], capulho = V?.['capulho' + n]?.quadros[pose]; if (!nuvem || !broto || !capulho) return null;
    const k = L.spread * FORMAS[n].larg / CEL, tela = (caixa, draw) => {
      const [l, t, r, b] = caixa, m = 6, e = document.createElement('canvas'); e.width = Math.ceil((r - l + m * 2) * k * density); e.height = Math.ceil((b - t + m * 2) * k * density);
      const g = e.getContext('2d'); g.scale(k * density, k * density); g.translate(m - l, m - t); draw(g); return { e, x: (l - m) * k, y: (t - m - FORMAS[n].base) * k, w: e.width / density, h: e.height / density };
    };
    c = { k, nuvem: tela(nuvem[0].caixa, g => [L.shade, L.body, L.lit].forEach((cor, i) => { g.fillStyle = cor; g.fill(nuvem[i], 'evenodd'); })),
      broto: tela([0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(broto[0].caixa[i], capulho[0].caixa[i] || broto[0].caixa[i])), g => { [L.shade, L.body, L.lit].forEach((cor, i) => { g.fillStyle = cor; g.fill(capulho[i], 'evenodd'); }); g.fillStyle = OLIVA; g.fill(broto[0], 'evenodd'); g.clip(broto[0], 'evenodd'); g.translate(-3.5, -4.5); g.fillStyle = OLIVA_LUZ; g.fill(broto[0], 'evenodd'); }) };
    carimbos.set(id, c); return c;
  }

  function paint(g, L, x0, width, top, time, beat) {
    const { spread, seed, depth } = L, drift = time * L.speed + seed * 13, first = Math.floor((x0 + drift) / spread) - 1, end = Math.floor((x0 + width + drift) / spread) + 1, nuvens = [];
    for (let col = first; col <= end; col++) {
      const balls = cumulus(L, col, col * spread - drift, beat), [x, y, r] = balls[0]; nuvens.push([balls, hash(col * 6.3 + seed), [0, 2, 1, 0, 2][Math.floor(hash(col * 8.9 + seed) * 5)], .86 + .22 * hash(col * 9.7 + seed)]);
      if (hash(col * 4.1 + seed) > .45) for (let k = 0; k < 2; k++) { // tufos: gota cheia que se esvazia em crescente e some
        const h = hash(col * 7.3 + k * 3.1 + seed), t = beat * (.13 + .05 * h) + h * 7, age = t - Math.floor(t), side = k ? 1 : -1, q = (k ? 1.5 : 3) * (.8 + .5 * h) * smooth(0, .12, age) * (1 - age) ** .7; if (q < .15) continue;
        const X = x + side * r * (.6 + .7 * age), Y = y - r * (.86 + .12 * h) + 1 - 12 * age, bite = q * (age - .12) * 1.5; g.fillStyle = L.lit;
        if (bite < q * .2) { g.beginPath(); g.arc(X, Y, q, 0, TAU); g.fill(); } else crescent(g, X, Y, q, -side * .5 * q, .65 * q, bite);
      }
    }
    g.fillStyle = L.shade; g.beginPath(); g.moveTo(x0 - 4, top + height + 4); for (let x = x0 - 4; x <= x0 + width + 8; x += 12) g.lineTo(x, curve(x) + L.down + spread * .3); g.lineTo(x0 + width + 8, top + height + 4); g.closePath(); g.fill();
    nuvens.sort((a, b) => a[1] - b[1]);
    for (const [balls, h, n, tam] of nuvens) {
      const [cx, chao] = balls.at(-1), vento = (.5 + .5 * Math.sin(beat * 1.25 - cx * .021)) ** 1.5, F = FORMAS[n].poses, pose = F[Math.min(F.length - 1, Math.floor(vento * F.length))], c = carimbo(L, n, pose); if (!c) continue;
      const respiro = 1 + .018 * Math.sin(beat * .8 + h * TAU), pe = chao + 2; g.save(); g.translate(cx, pe); g.scale(tam, tam * respiro);
      // o broto nasce por trás do tufo: a raiz some na nuvem; só algumas nuvens têm broto
      if (depth > .35 && h > .42) { const [rx, ry] = FORMAS[n].raiz[pose], X = rx * c.k, Y = (ry - FORMAS[n].base) * c.k, s = .14 * (vento * F.length % 1 - .5); g.save(); g.translate(X, Y + spread * .02); g.transform(.82, 0, -s, .82, 0, 0); g.drawImage(c.broto.e, c.broto.x - X, c.broto.y - Y, c.broto.w, c.broto.h); g.restore(); }
      g.drawImage(c.nuvem.e, c.nuvem.x, c.nuvem.y, c.nuvem.w, c.nuvem.h);
      g.restore();
    }
  }

  // Altura da crista mais distante, em coordenadas do mapa: é por ela que os Nuvelhos saltam.
  window.FFTerraceCrest = x => curve(x) - 11;

  let sheet, mark;
  window.FFTerraceClouds = (back, camera, width, viewHeight, tick, ctx = back) => {
    const x = Math.round(camera.x), y = Math.round(camera.y);
    const worldTop = Math.max(y + viewHeight - height, 355), screenTop = worldTop - y; // folga acima da crista para os brotos
    if (screenTop >= viewHeight) return;
    if (!sheet) { sheet = document.createElement('canvas'); sheet.width = width * density; sheet.height = height * density; }
    const now = [x, worldTop, tick].join();
    if (now !== mark) {
      mark = now; const g = sheet.getContext('2d'), time = tick / 60, beat = Math.floor(time * 12) / 12;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, sheet.width, sheet.height); g.setTransform(density, 0, 0, density, -x * density, -worldTop * density);
      for (const L of LAYERS) paint(g, L, x, width, worldTop, time, beat);
    }
    ctx.drawImage(sheet, 0, screenTop, width, height);
  };
})();
