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
  const STEM = '#78a35c', LEAF = '#78a35c', GLOW = '#ccde85';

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

  // Folha em dois tons chapados: gota cheia que sai da haste, com um crescente de luz no lado de cima.
  function leaf(g, x, y, angle, len, wide, droop, side) {
    const c = Math.cos(angle), s = Math.sin(angle), at = (u, n) => { const m = (n - droop * u * u * len) * side; return [x + c * u * len - s * m, y - (s * u * len + c * m)]; };
    const edge = u => wide * Math.sin(Math.PI * u ** .8) ** .8, N = 9;
    for (const [color, low] of [[LEAF, u => -edge(u)], [GLOW, u => edge(u) * Math.min(1, Math.max(-.2, .55 - .75 * Math.sin(Math.PI * u)))]]) {
      g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(...at(i / N, i % N ? edge(i / N) : 0)); for (let i = N - 1; i > 0; i--) g.lineTo(...at(i / N, low(i / N))); g.closePath(); g.fillStyle = color; g.fill();
    }
  }

  // Broto com raiz em (x, y). A rajada atravessa o terraço; a haste dobra primeiro e as folhas respondem depois.
  function sprout(g, x, y, id, time) {
    const size = 1.35 + .6 * hash(id * 3.1 + 4), kind = hash(id * 5.7 + 9) > .5, turn = hash(id * 2.3 + 1) > .5 ? 1 : -1, wave = (p, l) => (.5 + .5 * Math.sin(p)) ** 2 * .75 + .25 * (.5 + .5 * Math.sin(p * 2.3 + id + l));
    const phase = time * 1.25 - x * .021, gust = wave(phase, 0), late = wave(phase - .55, .46), bend = -.05 * gust + .008 * Math.sin(time * 3.1 + id * 4) + turn * .012, flutter = .16 * late * Math.sin(time * 6.3 + id * 7);
    const tall = kind ? 7.6 : 5.2, last = kind ? 4 : 2; g.save(); g.translate(x, y); g.scale(size, size);
    g.strokeStyle = STEM; g.lineCap = 'round'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 1); g.quadraticCurveTo(0, -tall * .5, bend * tall * tall, -tall); g.stroke();
    for (let k = 0; k <= last; k++) {
      const tip = k === last, side = k % 2 ? -turn : turn, at = tip ? tall - .3 : kind ? 1.9 + k * 1.5 : 3 + k * 1.1, lift = (tip ? 1.2 : .38 + .1 * k) + flutter * (1 + .25 * k) - .3 * late * side, len = tip ? 2.9 : kind ? 4.6 - k * .45 : 5.6 - k * .5;
      leaf(g, bend * at * at, -at, side > 0 ? lift : Math.PI - lift, len, tip ? .95 : len * .29, tip ? .05 : .15 + .1 * late, side);
    }
    g.restore();
  }

  function paint(g, L, x0, width, top, time, beat) {
    const { spread, seed, depth } = L, drift = time * L.speed + seed * 13, first = Math.floor((x0 + drift) / spread) - 1, end = Math.floor((x0 + width + drift) / spread) + 1, nuvens = [];
    for (let col = first; col <= end; col++) {
      const balls = cumulus(L, col, col * spread - drift, beat), [x, y, r] = balls[0]; nuvens.push([balls, hash(col * 6.3 + seed)]);
      if (depth > .35 && hash(col + seed) > .43) sprout(g, x, y - r + 1.6, col + seed, time);
      if (hash(col * 4.1 + seed) > .45) for (let k = 0; k < 2; k++) { // tufos: gota cheia que se esvazia em crescente e some
        const h = hash(col * 7.3 + k * 3.1 + seed), t = beat * (.13 + .05 * h) + h * 7, age = t - Math.floor(t), side = k ? 1 : -1, q = (k ? 1.5 : 3) * (.8 + .5 * h) * smooth(0, .12, age) * (1 - age) ** .7; if (q < .15) continue;
        const X = x + side * r * (.6 + .7 * age), Y = y - r * (.86 + .12 * h) + 1 - 12 * age, bite = q * (age - .12) * 1.5; g.fillStyle = L.lit;
        if (bite < q * .2) { g.beginPath(); g.arc(X, Y, q, 0, TAU); g.fill(); } else crescent(g, X, Y, q, -side * .5 * q, .65 * q, bite);
      }
    }
    g.fillStyle = L.shade; g.beginPath(); g.moveTo(x0 - 4, top + height + 4); for (let x = x0 - 4; x <= x0 + width + 8; x += 12) g.lineTo(x, curve(x) + L.down + spread * .3); g.lineTo(x0 + width + 8, top + height + 4); g.closePath(); g.fill();
    // a luz vem do alto, à esquerda: a mesma nuvem, deslocada para baixo e para a direita dentro da própria silhueta, faz o corpo e a sombra
    const massa = (balls, dx, dy, k) => { g.beginPath(); for (const [x, y, r] of balls) { g.moveTo(x + dx + r * k, y + dy); g.arc(x + dx, y + dy, r * k, 0, TAU); } };
    nuvens.sort((a, b) => a[1] - b[1]);
    for (const [balls, h] of nuvens) {
      g.save(); massa(balls, 0, 0, 1); g.fillStyle = L.lit; g.fill(); g.clip();
      massa(balls, spread * .045, spread * .085, 1); g.fillStyle = L.body; g.fill();
      massa(balls, spread * .1, spread * .25, 1.02); g.fillStyle = L.shade; g.fill();
      // volutas: poucas luas de luz soltas no corpo, cada uma de um tamanho, onde uma bola passa à frente da outra
      g.fillStyle = L.lit; for (const i of h > .5 ? [2, 5] : [3, 6, 1]) { const [x, y, r] = balls[i], q = r * (.62 + .3 * hash(h * 91 + i)); crescent(g, x + r * .22, y + r * (.62 + .3 * hash(h * 57 + i)), q, q * .2, q * .3, q * .93); }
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
