/* Efeitos animados à mão, em traço liso. Cada efeito nasce em poses desenhadas, montadas em vídeo, e vira vetor (vfx/*.json): em cada quadro,
   três contornos encaixados — borda, corpo e núcleo — pintados com as cores do golpe.
   Durante o desenho do mundo os efeitos só entram na fila; pinta() os desenha na tela final, por cima da cena e fora da grade de pixel. */
window.FFVfx = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), clips = {}, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TONS = { // [borda, corpo, núcleo, brilho]
    fogo: ['#8f1420', '#ff7a14', '#fff4d6', '#ff8a2a'], ouro: ['#8a3a10', '#ffb52e', '#fffbe6', '#ffc457'], tempo: ['#4a2488', '#a66bf0', '#f8efff', '#b07cff'], frio: ['#2f4684', '#8fb4ec', '#ffffff', '#9cc4ff'],
    chama: ['#c9282a', '#ff8a1e', '#fff1c4', '#ff8a2a'], raio: ['#5b46d6', '#8f8dff', '#fffef4', '#8d86ff'], agua: ['#2f6aa6', '#69b4e6', '#f4fcff', null], espuma: ['#4a86bd', '#a6d6f2', '#ffffff', null], nuvem: ['#a79cc9', '#d3cbec', '#fffdff', null],
    areia: ['#3f1780', '#8c42e4', '#cf9dff', '#a45cff'],
    g: ['#51356f', '#a98cc4', '#eee2f6', null], i: ['#5f3a20', '#b98a58', '#f2ddb2', null], e: ['#3a365f', '#8784b0', '#dcdcf0', null],
  };
  const PEDRA = { tempo: ['#3a1a63', '#9a63d8', '#f0dcff'], g: ['#2c1a3e', '#8d7299', '#dccadd'], i: ['#33200f', '#97683d', '#e6bd80'], e: ['#1e1932', '#656084', '#bfbcd8'] };
  let fila = [];
  const mistura = (a, b, k) => { if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return b; const n = [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)); return '#' + n.map(v => v.toString(16).padStart(2, '0')).join(''); };
  /* Luz que o efeito derrama: um clarão somado à cena e uma lâmpada de verdade para o cenário em relevo (hd2d.js lê e esvazia a cada quadro). */
  const luzes = [], claroes = new Map();
  function clarao(cor) {
    let c = claroes.get(cor); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 128; const s = c.getContext('2d'), g = s.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, cor + Math.round((1 - i / 10) ** 2.4 * 255).toString(16).padStart(2, '0')); s.fillStyle = g; s.fillRect(0, 0, 128, 128); claroes.set(cor, c); return c;
  }
  function clareia(c, x, y, r, cor, forca = 1, lampada = true) {
    if (!cor || !(forca > .02) || !/^#[0-9a-f]{6}$/i.test(cor) || c.canvas.width === 1) return; if (still.matches) forca *= .6;
    poe(c, x, y, s => { s.globalCompositeOperation = 'lighter'; s.globalAlpha *= Math.min(1, forca * .5); s.imageSmoothingEnabled = true; s.drawImage(clarao(cor), -r, -r, r * 2, r * 2); });
    if (lampada && luzes.length < 12) { const [u, v] = onde(c, x, y); luzes.push({ u, v, r: r * 1.9, cor, forca: forca * c.globalAlpha }); }
  }

  // Anel de pontos → curva: cantos vivos continuam pontudos, o resto é suavizado pelo ponto médio.
  function trace(ring) {
    const n = ring.length / 2, X = i => ring[((i + n) % n) * 2] / 4, Y = i => ring[((i + n) % n) * 2 + 1] / 4, path = new Path2D();
    const sharp = i => { const ax = X(i) - X(i - 1), ay = Y(i) - Y(i - 1), bx = X(i + 1) - X(i), by = Y(i + 1) - Y(i); return (ax * bx + ay * by) / ((Math.hypot(ax, ay) * Math.hypot(bx, by)) || 1) < .45; };
    path.moveTo((X(-1) + X(0)) / 2, (Y(-1) + Y(0)) / 2);
    for (let i = 0; i < n; i++) { const mx = (X(i) + X(i + 1)) / 2, my = (Y(i) + Y(i + 1)) / 2; if (sharp(i)) { path.lineTo(X(i), Y(i)); path.lineTo(mx, my); } else path.quadraticCurveTo(X(i), Y(i), mx, my); }
    path.closePath(); return path;
  }
  async function carrega(name, url) {
    const data = await (await fetch(url)).json();
    let ate = 0; const total = data.tempo.reduce((a, b) => a + b, 0), fim = data.tempo.map(d => (ate += d) / total); // cada pose fica na tela pelo seu tempo
    clips[name] = { lado: data.lado, total, fim, quadros: data.quadros.map(q => q.map(rings => { const all = new Path2D(); let l = 1e9, t = 1e9, d = -1e9, b = -1e9; for (const r of rings) { all.addPath(trace(r)); for (let i = 0; i < r.length; i += 2) { l = Math.min(l, r[i] / 4); d = Math.max(d, r[i] / 4); t = Math.min(t, r[i + 1] / 4); b = Math.max(b, r[i + 1] / 4); } } if (l <= d) all.caixa = [l, t, d, b]; else all.caixa = [0, 0, 0, 0]; return all; })) };
  }

  // Posição na tela (400×225) a partir do que o plano de desenho já deslocou.
  const dens = c => c.canvas.densidade || (c.canvas.width === 1600 ? 4 : 2), folga = c => c.canvas.folga || 0;
  function onde(c, x, y) {
    const m = c.getTransform(), k = dens(c), p = folga(c); return [(m.a * x + m.c * y + m.e) / k - p, (m.b * x + m.d * y + m.f) / k - p];
  }
  const poe = (c, x, y, draw) => { const [u, v] = onde(c, x, y); if (c.canvas.width === 1 || u < -140 || u > 540 || v < -140 || v > 365) return;
    if (c.canvas.direto) { c.save(); c.translate(x, y); draw(c); c.restore(); } else fila.push([u, v, c.globalAlpha, draw]); }; // planos lisos recebem o traço na hora, atrás dos personagens

  /* Desenho livre e liso: draw(s) usa as mesmas coordenadas de quem chamou (posição, giro e escala do momento). */
  function liso(c, draw) {
    if (c.canvas.width === 1) return; if (c.canvas.direto) { c.save(); draw(c); c.restore(); return; }
    const m = c.getTransform(), k = dens(c), p = folga(c); fila.push([m.e / k - p, m.f / k - p, c.globalAlpha, draw, [m.a / k, m.b / k, m.c / k, m.d / k]]);
  }

  /* Toca um clipe: t em quadros de 1/60 s; size = lado do quadrado em unidades do jogo; dur = duração, se não for a do clipe. */
  function toca(c, name, x, y, t, { size = 90, rot = 0, flip = 1, tom = 'fogo', dur } = {}) {
    const clip = clips[name]; if (!clip || t < 0) return false;
    const f = t / (dur || clip.total), i = still.matches ? 2 : clip.fim.findIndex(end => f < end), q = clip.quadros[i]; if (!q || f >= 1) return false;
    const k = size / clip.lado;
    if (size <= 40 && !(TONS[tom] || tom)[3] && !still.matches) { // miudeza sem brilho: carimbo
      const spr = carimbo(name, i, tom, Math.round(size * 2) / 2), n = spr.width / 4; poe(c, x, y, s => { s.rotate(rot); s.scale(flip, 1); s.imageSmoothingEnabled = true; s.drawImage(spr, -n / 2, -n / 2, n, n); }); return true;
    }
    const luz = (TONS[tom] || tom)[3]; if (luz && size > 24) clareia(c, x, y, size * .62, luz, Math.min(1, 1.25 - f) * .8);
    poe(c, x, y, s => { s.rotate(rot); s.scale(k * flip, k); if (still.matches) s.globalAlpha *= .6; veste(s, q, tom, k); });
    return true;
  }
  /* Pinta uma pose sem linha de tinta. O que tem luz própria: halo da cor, corpo vivo, meio-tom claro e miolo quase branco.
     O que não tem (poeira, água, pedra): a beirada é só um tom abaixo do corpo. */
  function veste(s, q, tom, k, brilho = 26) {
    const [edge, body, core, glow] = TONS[tom] || tom;
    if (glow && brilho) {
      s.save(); s.globalCompositeOperation = 'lighter'; s.shadowColor = glow; s.fillStyle = glow; const base = s.globalAlpha;
      s.globalAlpha = base * .5; s.shadowBlur = brilho * 1.7; s.fill(q[1] || q[0], 'evenodd'); s.globalAlpha = base * .45; s.shadowBlur = brilho * .5; s.fill(q[0], 'evenodd'); s.restore();
    }
    if (q.length === 1) { s.lineJoin = 'round'; const fio = Math.min(.8, .25 + k * 2.2); s.lineWidth = fio / k; s.strokeStyle = glow ? body : mistura(edge, body, .7); s.stroke(q[0]); s.fillStyle = core; s.fill(q[0], 'evenodd'); return; }
    if (glow) { // da cor ao branco sem degrau: a beirada é translúcida e cada camada sai desfocada, nunca uma linha em volta
      const base = s.globalAlpha; s.save(); s.shadowColor = body; s.shadowBlur = 5; s.globalAlpha = base * .55; s.fillStyle = mistura(body, core, .22); s.fill(q[0], 'evenodd');
      s.globalAlpha = base * .9; s.shadowColor = s.fillStyle = mistura(body, core, .66); s.shadowBlur = 4; s.fill(q[1], 'evenodd');
      s.globalAlpha = base; s.shadowColor = s.fillStyle = core; s.shadowBlur = 3; s.fill(q[2], 'evenodd'); s.restore(); return; }
    else { s.fillStyle = mistura(edge, body, .62); s.fill(q[0], 'evenodd'); s.fillStyle = body; s.fill(q[1], 'evenodd'); }
    s.fillStyle = core; s.fill(q[2], 'evenodd');
  }
  /* Efeito contínuo (chama, espuma, redemoinho): cada pose é pintada uma vez e reaproveitada como carimbo na densidade da tela. */
  const carimbos = new Map();
  function carimbo(name, i, tom, size) {
    const key = name + i + tom + size; let spr = carimbos.get(key); if (spr) return spr;
    const m = 26, n = Math.ceil(size * 4) + m * 2; spr = document.createElement('canvas'); spr.width = spr.height = n;
    const s = spr.getContext('2d'), k = size / clips[name].lado; s.translate(n / 2, n / 2); s.scale(k * 4, k * 4); veste(s, clips[name].quadros[i], tom, k, 14);
    if (carimbos.size > 140) carimbos.delete(carimbos.keys().next().value); carimbos.set(key, spr); return spr;
  }
  function laco(c, name, x, y, t, { size = 40, rot = 0, flip = 1, tom = 'chama', seq, passo = 5, sx = 1, sy = 1 } = {}) {
    const clip = clips[name]; if (!clip) return false; if (still.matches) t = 0; t = Math.max(0, t);
    const i = seq ? seq[Math.floor(t / passo) % seq.length] : clip.fim.findIndex(end => t % clip.total / clip.total < end);
    size = Math.round(size * 2) / 2; const spr = carimbo(name, i, tom, size), n = spr.width / 4;
    poe(c, x, y, s => { s.rotate(rot); s.scale(flip * sx, sy); s.imageSmoothingEnabled = true; s.drawImage(spr, -n / 2, -n / 2, n, n); }); return true;
  }
  /* Raio de um ponto a outro. A folha foi desenhada do céu ao chão: 644 de altura, com o pé em 284. */
  function raio(c, x0, y0, x1, y1, t, { larg = .3, tom = 'raio', dur, seed = 0, de = null } = {}) {
    const clip = clips.raio; if (!clip || t < 0) return false; const f = t / (dur || clip.total); if (f >= 1) return false;
    const q = clip.quadros[still.matches ? 2 : clip.fim.findIndex(end => f < end)], dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) / 644;
    const pinta = s => { if (de != null) { s.beginPath(); s.rect(-900, de - y0, 1800, 1800); s.clip(); } s.rotate(Math.atan2(dy, dx) - Math.PI / 2); s.scale(larg * (seed % 2 ? -1 : 1), L); s.translate(0, 360); if (still.matches) s.globalAlpha *= .6; veste(s, q, tom, Math.min(larg, L), 34); };
    const brilha = (TONS[tom] || tom)[3]; if (brilha) { const a = (1 - f) ** .8; clareia(c, x1, y1, 78, brilha, a * 1.1); clareia(c, x0 + dx * .5, y0 + dy * .5, 110, brilha, a * .5, false); }
    if (c.canvas.direto) { if (c.canvas.width > 1) { c.save(); c.translate(x0, y0); pinta(c); c.restore(); } } else { const [u, v] = onde(c, x0, y0); fila.push([u, v, c.globalAlpha, pinta]); }
    return true;
  }
  /* Agulha de luz: a ponta fica em (x, y); 394 é o comprimento desenhado e 29 a grossura. */
  function agulha(c, x, y, rot, len, esp, t, { tom = 'ouro' } = {}) {
    const clip = clips.agulha; if (!clip || len < 1) return; const q = clip.quadros[still.matches ? 0 : Math.floor(t / 3) % 8], kx = len / 394, ky = esp / 29;
    clareia(c, x - Math.cos(rot) * len * .3, y - Math.sin(rot) * len * .3, 12 + len * .7, (TONS[tom] || tom)[3], .75);
    poe(c, x, y, s => { s.rotate(rot); s.scale(kx, ky); s.translate(-192, 0); veste(s, q, tom, Math.min(kx, ky), 22); });
  }
  /* Magia dos anéis: abre como um disco que vira aro e segue em lua crescente que gira em poses seguradas. r = raio do aro. */
  function aro(c, x, y, r, t, { tom = 'tempo', seq = [4, 5, 6, 5], passo = 6 } = {}) {
    const clip = clips.magia; if (!clip) return; if (still.matches) t = 40;
    const abre = t < 11, n = Math.floor((t - 11) / passo), i = abre ? (t < 3 ? 0 : t < 6 ? 1 : 2) : seq[n % seq.length], k = r * 4.22 / clip.lado;
    clareia(c, x, y, r * 1.7, (TONS[tom] || tom)[3], abre ? .9 : .5);
    poe(c, x, y, s => { s.rotate(abre ? 0 : n * .87); s.scale(k, k); veste(s, clip.quadros[i], tom, k, 20); });
  }
  const nascidas = new WeakMap(); // quando a aura de cada objeto parado no Tempo começou
  function aura(c, dono, x, y, r, tick, opt) {
    let a = nascidas.get(dono); if (!a || tick - a.visto > 3 || tick < a.visto) nascidas.set(dono, a = { de: tick }); a.visto = tick; aro(c, x, y, r, tick - a.de, opt);
  }
  /* Fogo: laços de 96 quadros a 20 por segundo (vfx/fogo-*.webp). (x, y) é o pé da chama; cada uma começa num ponto do laço, com seu espelho e seu fôlego. */
  const FOGO = { tocha: [22, 32, 7], vela: [12, 17, 5], lareira: [38, 42, 8] }, folhas = Object.fromEntries(Object.keys(FOGO).map(n => { const i = new Image(); i.src = `vfx/fogo-${n}.webp?v=1`; return [n, i]; }));
  const tingidas = new Map();
  function tinge(tipo, cor) { // a mesma chama noutra cor: o verde da folha guarda a rampa, do fio da borda ao miolo
    const id = tipo + cor; if (tingidas.has(id)) return tingidas.get(id); const f = folhas[tipo], c = document.createElement('canvas'); c.width = f.naturalWidth; c.height = f.naturalHeight; const s = c.getContext('2d', { willReadFrequently: true }); s.drawImage(f, 0, 0);
    const d = s.getImageData(0, 0, c.width, c.height), v = [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16)), claro = [255, 251, 232];
    for (let i = 0; i < d.data.length; i += 4) { const t = Math.max(0, Math.min(1, (d.data[i + 1] - 108) / 138)); for (let k = 0; k < 3; k++) d.data[i + k] = t < .3 ? v[k] : v[k] + (claro[k] - v[k]) * (t - .3) / .7; }
    s.putImageData(d, 0, 0); tingidas.set(id, c); return c;
  }
  function fogo(c, tipo, x, y, tick, { seed = 0, escala = 1, cor } = {}) {
    const [w, h, pe] = FOGO[tipo]; let folha = folhas[tipo]; if (!folha.complete || !folha.naturalWidth) return false; if (cor) folha = tinge(tipo, cor);
    const n = Math.abs(Math.round(seed * 37)), q = (Math.floor((still.matches ? 0 : tick + n % 3) / 3) + n * 29) % 96, vira = n % 2 ? -1 : 1;
    poe(c, x, y, s => { s.scale(vira * escala, escala); s.imageSmoothingEnabled = true; s.drawImage(folha, q % 12 * w * 4, Math.floor(q / 12) * h * 4, w * 4, h * 4, -w / 2, pe - h, w, h); }); return true;
  }
  /* Choque: tinta elétrica que contorna um corpo de altura h centrado em (x, y); a cada 4 quadros, outro desenho. */
  function choque(c, x, y, h, tick, { tom = 'raio', forca = 1 } = {}) {
    const n = Math.floor(tick / 4), z = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1, i = [3, 6, 4, 5, 6, 3, 0][n % 7];
    clareia(c, x, y, h * 1.15, (TONS[tom] || tom)[3], forca * (.5 + z * .5));
    c.save(); c.globalAlpha *= forca; laco(c, 'choque', x, y, 0, { size: h * 1.3 * 720 / 355, tom, seq: [i], flip: z > .5 ? 1 : -1 }); c.restore();
  }
  /* Efeitos avulsos presos ao mundo: nascem onde algo aconteceu e seguem sozinhos até o fim. */
  let soltos = [];
  const solta = (name, x, y, tick, opt = {}) => { soltos.push({ name, x, y, tick, opt }); if (soltos.length > 60) soltos.shift(); };
  function soltas(c, cx, cy, tick, map) { soltos = soltos.filter(o => (o.map ??= map) === map && tick >= o.tick && (tick === o.tick || toca(c, o.name, o.x - cx, o.y - cy, tick - o.tick, o.opt))); }
  const impacto = (c, x, y, t, { r = 20, angle = 0, tom = 'fogo', guard = false, seed = 1 } = {}) => {
    const flecha = !guard && tom === 'ouro';
    return toca(c, guard ? 'faisca' : flecha ? 'flecha' : 'golpe', x, y, t, { size: r * (flecha ? 5 : 4), rot: flecha ? (seed % 5 - 2) * .16 : angle, tom });
  };
  const corte = (c, x, y, face, t) => toca(c, 'corte', x + face * 8, y - 3, t, { size: 92, flip: face, tom: 'fogo', dur: 15 });
  const baque = (c, kind, x, y, t) => toca(c, 'baque', x, y, t, { size: 150, tom: kind });

  /* Caco: lasca de pedra em traço de tinta, com a face de cima clara. */
  const formas = Array.from({ length: 8 }, (_, s) => { let r = s * 733 + 5; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, n = 5 + s % 2, flat = .55 + rnd() * .35; return Array.from({ length: n }, (_, i) => { const a = (i + rnd() * .7) / n * TAU, k = .62 + rnd() * .4; return [Math.cos(a) * k, Math.sin(a) * k * flat]; }); });
  function caco(c, kind, x, y, size, shape, turn, left) {
    const pts = formas[shape % 8], [ink, body, light] = PEDRA[kind], R = size * .56 * Math.min(1, left / 12);
    poe(c, x, y, s => {
      const a = turn * TAU / 8, at = pts.map(([u, v]) => [(u * Math.cos(a) - v * Math.sin(a)) * R, (u * Math.sin(a) + v * Math.cos(a)) * R]), crest = [-R * .14, -R * .12];
      const face = (color, pick) => { s.beginPath(); at.forEach((p, i) => { const q = at[(i + 1) % at.length]; if (pick((p[1] + q[1]) / 2 + (p[0] + q[0]) * .25)) { s.moveTo(...p); s.lineTo(...q); s.lineTo(...crest); s.closePath(); } }); s.fillStyle = color; s.fill(); };
      s.beginPath(); at.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); s.fillStyle = body; s.fill();
      face(light, up => up < -.12 * R); face(ink + '66', up => up > .34 * R);
      s.beginPath(); at.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); s.closePath(); s.lineWidth = .3; s.lineJoin = 'round'; s.strokeStyle = mistura(ink, body, .45); s.stroke();
    });
  }
  /* Partículas de ar: tudo o que flutua sai de um só traçado por vez, em curva lisa. */
  /* Traço curvo na tela grande custa caro à placa, mesmo minúsculo; o que vive no ar o tempo todo é pintado uma vez por cor e tamanho e vira carimbo.
     desenha(c, r) pinta em volta da origem, com raio r em pixels da tela. */
  const selos = new Map();
  function selo(s, forma, desenha, x, y, r, rot = 0, sy = 1) {
    const m = s.getTransform(), px = r * Math.hypot(m.a, m.b), cor = s.fillStyle; if (!(px > .2)) return true; if (typeof cor !== 'string' || px > 96) return false;
    const R = px <= 3 ? 3 : px <= 5 ? 5 : px <= 8 ? 8 : px <= 13 ? 13 : px <= 24 ? 24 : px <= 48 ? 48 : 96, key = forma + R + cor; let spr = selos.get(key);
    if (!spr) { const n = R * 2 + 4; spr = document.createElement('canvas'); spr.width = spr.height = n; const c = spr.getContext('2d'); c.translate(n / 2, n / 2); c.fillStyle = cor; desenha(c, R); if (selos.size > 160) selos.delete(selos.keys().next().value); selos.set(key, spr); }
    const k = r / R, l = spr.width * k; s.save(); s.imageSmoothingEnabled = true; s.translate(x, y); if (rot) s.rotate(rot); if (sy !== 1) s.scale(1, sy); s.drawImage(spr, -l / 2, -l / 2, l, l); s.restore(); return true;
  }
  const ponta = (c, r) => { c.beginPath(); c.moveTo(0, -r); c.quadraticCurveTo(0, 0, r, 0); c.quadraticCurveTo(0, 0, 0, r); c.quadraticCurveTo(0, 0, -r, 0); c.quadraticCurveTo(0, 0, 0, -r); c.fill(); };
  const lamina = (c, r) => { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, r * 1.6, r, 0); c.quadraticCurveTo(0, -r * .7, -r, 0); c.fill(); };
  const lagrima = (c, r) => { const w = r * .12; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r - w, w); c.arc(r - w, 0, w, Math.PI / 2, -Math.PI / 2, true); c.closePath(); c.fill(); };
  const bola = (c, r) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); };
  const ponto = (s, x, y, r) => { if (!selo(s, 'o', bola, x, y, r)) { s.beginPath(); s.arc(x, y, r, 0, TAU); s.fill(); } };
  const cisco = (c, r) => { c.beginPath(); c.moveTo(r, 0); c.quadraticCurveTo(r * .5, r * .4, -r, 0); c.quadraticCurveTo(r * .5, -r * .4, r, 0); c.fill(); };
  const estrela = (s, x, y, r) => { if (!selo(s, 'e', ponta, x, y, r)) { s.save(); s.translate(x, y); ponta(s, r); s.restore(); } };
  const folha = (s, x, y, r, rot, abre = .5) => { if (!selo(s, 'f', lamina, x, y, r, rot, abre)) { s.save(); s.translate(x, y); s.rotate(rot); s.scale(1, abre); lamina(s, r); s.restore(); } };
  /* Risco de chuva ou brasa: gota já pintada; (dx, dy) = da ponta de trás ao miolo, w = meia grossura. */
  const risco = (s, x, y, dx, dy, w) => { const l = (Math.hypot(dx, dy) + w) / 2, a = Math.atan2(dy, dx); if (!selo(s, 'g', lagrima, x - dx / 2, y - dy / 2, l, a, w / (l * .12))) { s.beginPath(); gota(s, x, y, dx, dy, w); s.fill(); } };
  const gota = (s, x, y, dx, dy, w) => { const l = Math.hypot(dx, dy) || 1, a = -dy / l * w, b = dx / l * w; s.moveTo(x - dx, y - dy); s.lineTo(x + a, y + b); s.arc(x, y, w, Math.atan2(b, a), Math.atan2(-b, -a)); s.lineTo(x - dx, y - dy); };
  /* Forma de muitos traços: pintada numa tela pequena em volta de (x, y), raio R, e colada de uma vez. draw usa as mesmas coordenadas de quem chamou. */
  const telas = [], feitos = new Map(); let vez = 0;
  function quadro(s, x, y, R, draw, modo = 'source-over', { ry = R, chave, quando } = {}) { // chave + quando: guarda o desenho e só refaz quando 'quando' muda
    const w = Math.ceil(R * 8), h = Math.ceil(ry * 8), l = Math.floor((x - R) * 4) / 4, t = Math.floor((y - ry) * 4) / 4; let g = chave ? feitos.get(chave) : telas[vez++ % 4];
    if (!g) { g = { tela: document.createElement('canvas') }; g.tela.densidade = 4; if (chave) feitos.set(chave, g); else telas.push(g); }
    const tela = g.tela, marca = [quando, l, t].join(); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; g.marca = null; }
    if (!chave || g.marca !== marca) {
      g.marca = marca; const c = tela.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.setTransform(4, 0, 0, 4, -l * 4, -t * 4);
      c.save(); draw(c); c.restore();
    }
    s.save(); s.globalCompositeOperation = modo; s.drawImage(tela, l, t, w / 4, h / 4); s.restore();
  }
  /* Portal: sete braços de cor que giram para dentro, com o miolo aceso. */
  function espiral(c, x, y, rx, ry, t, cores) {
    const passo = Math.floor((still.matches ? 0 : t) / 5) * .14;
    liso(c, s => {
      s.translate(x, y); s.scale(1, ry / rx); s.fillStyle = '#2b1746'; s.fillRect(-rx, -rx, rx * 2, rx * 2);
      cores.forEach((cor, i) => { const a0 = i * TAU / cores.length + passo; s.fillStyle = cor; s.beginPath();
        for (let k = 0; k <= 12; k++) { const r = 2 + k / 12 * rx * 1.5, a = a0 + (1 - k / 12) ** 2 * 2.4; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        for (let k = 12; k >= 0; k--) { const r = 2 + k / 12 * rx * 1.5, a = a0 + (1 - k / 12) ** 2 * 2.4 + .28 + k / 12 * .4; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); } s.fill(); });
      s.fillStyle = '#fff8e8'; s.beginPath(); s.arc(0, 0, rx * .22, 0, TAU); s.fill(); estrela(s, 0, 0, rx * .55);
    });
  }
  /* Estouro fofo: uma massa cheia abre em leque, é comida por dentro até virar crescentes e termina em gotas redondas. Poses de 2 quadros.
     (x, y) = de onde sai; leque para cima. cores = [luz, sombra]. */
  function estouro(c, x, y, t, { r = 20, seed = 1, dur = 48, vx = 0, cores = ['#f8f5ff', '#c4b4ec'] } = {}) {
    if (t < 0 || t >= dur || still.matches) return false; const f = Math.floor(t / 2) * 2 / dur, e = 1 - (1 - f) ** 3, sorte = n => { const v = Math.sin((seed * 13.7 + n) * 78.233) * 43758.5453; return v - Math.floor(v); };
    const roda = (s, X, Y, R) => { if (R > .15) { s.moveTo(X + R, Y); s.arc(X, Y, R, 0, TAU); } };
    const forma = s => {
      const N = 8, massas = Array.from({ length: N }, (_, j) => { const a = -Math.PI * (.05 + .9 * (j + .2 + sorte(j) * .6) / N), h = sorte(j + 20), d = r * (.25 + (.75 + .6 * h) * e), g = f < .14 ? .45 + f / .14 * .55 : (1 - (f - .14) / .86) ** 1.25; return [Math.cos(a) * d * 1.15 + vx * e * 9, Math.sin(a) * d + f * f * 9, r * (.3 + .22 * h) * g, a]; });
      s.beginPath(); for (const [X, Y, R] of massas) roda(s, X, Y, R); if (f < .2) roda(s, 0, -r * .2, r * .62 * (1 - f / .2 * .6)); s.fill();
      const come = Math.max(0, (f - .1) / .42); if (come > 0) { s.globalCompositeOperation = 'destination-out'; s.beginPath(); for (const [X, Y, R, a] of massas) { const k = R * Math.min(1.25, .35 + come), l = R * (.95 - .4 * Math.min(1, come)); roda(s, X - Math.cos(a) * l, Y - Math.sin(a) * l, k); } s.fill(); s.globalCompositeOperation = 'source-over'; }
      s.beginPath(); for (let j = 0; j < 13; j++) { const a = -Math.PI * (.04 + .92 * sorte(j + 40)), h = sorte(j + 60), d = r * (.4 + (.9 + 1.1 * h) * e); if (f > .06) roda(s, Math.cos(a) * d * 1.15 + vx * e * 12, Math.sin(a) * d + f * f * 22, (.7 + 1.9 * sorte(j + 80)) * (1 - f) ** .75); } s.fill();
    };
    // direto no plano de quem chamou, para o que vier depois (as nuvens da frente) cobrir a base
    const liso0 = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true;
    for (const [cor, dx, dy] of [[cores[1], 1.1, 1.3], [cores[0], 0, 0]]) quadro(c, x, y - r * .7, r * 2.6, s => { s.translate(x + dx, y + dy); s.fillStyle = cor; forma(s); });
    c.imageSmoothingEnabled = liso0; return true;
  }
  /* Partícula solta: risco afilado na direção do voo. */
  function fagulha(c, f, cx, cy) {
    const v = Math.hypot(f.vx, f.vy), w = (f.s || 1) * .42 * Math.min(1, f.life / 8), L = clamp(v * 3.2, 0, 8), a = Math.atan2(f.vy, f.vx);
    poe(c, f.x - cx + .5, f.y - cy + .5, s => { s.rotate(a); s.fillStyle = f.col; const l = (L + w * 2.3) / 2; selo(s, 'k', cisco, w * 1.3 - l, 0, l, 0, w * .75 / (l * .2)); });
  }

  /* Areia que cai como golpe: bloco que desce (5 quadros), cortina, fios, gotas e monte; a poeira levanta depois da batida. y é o chão. */
  function areia(c, x, y, t) {
    toca(c, 'areia', x, y - 124 * .392 - (t < 5 ? (5 - t) * 9 : 0), t, { size: 124 * 1.5, tom: 'areia' });
    // grãos que se soltam: caem rente à cortina e, na batida, saltam para os lados
    for (let i = 0; i < 46; i++) {
      const n = Math.sin((i + 3) * 12.9898) * 43758.5453, a = n - Math.floor(n), m = a * 91.7 % 1, lado = i % 2 ? 1 : -1, cor = ['#e9ccff', '#8c42e4', '#c084ff'][i % 3], R = .45 + m * .75;
      if (i < 20) { const q = t - 2 - a * 16, Y = y - 104 + q * q * .34 + q * 2.4; if (q > 0 && Y < y) grao(c, x + lado * (14 + m * 7), Y, R, cor); }
      else { const q = t - 5 - a * 3, Y = y - 1 - q * (1.5 + m * 2.3) + q * q * .13; if (q > 0 && Y < y) grao(c, x + lado * (13 + q * (.7 + a * 1.5)), Y, R, cor); }
    }
    if (t >= 7) toca(c, 'baque', x, y, t - 7, { size: 74, tom: 'tempo', dur: 34 });
  }
  /* Aviso: grãos esparsos caindo na faixa. */
  const fiapo = (c, x, y, w, h, t) => { for (let i = 0; i < 9; i++) { const n = Math.sin((i + 1) * 78.233) * 43758.5453, a = n - Math.floor(n), v = (a + (still.matches ? 0 : t) * (.022 + (i % 3) * .006)) % 1; grao(c, x + ((i * .381) % 1 - .5) * w * .5, y - h + v * v * h, .5 + (i % 3) * .28, i % 3 ? '#c79bff' : '#f8efff'); } };
  const grao = (c, x, y, r, col) => liso(c, s => { s.fillStyle = col; ponto(s, x, y, r); });

  // Chamado depois da cena e antes do painel de vida.
  function pinta(x) {
    if (!fila.length) return; const k = x.canvas.width / 400, now = fila; fila = [];
    for (const [u, v, alpha, draw, [a, b, c, d] = [1, 0, 0, 1]] of now) { x.save(); x.setTransform(a * k, b * k, c * k, d * k, u * k, v * k); x.globalAlpha = alpha; x.globalCompositeOperation = 'source-over'; draw(x); x.restore(); }
  }
  const pronto = Promise.allSettled(['golpe', 'faisca', 'flecha', 'corte', 'baque', 'areia', 'chama', 'fogueira', 'respingo', 'raio', 'choque', 'magia', 'clarao', 'espuma', 'agulha', 'nevoa', 'vortice'].map(n => carrega(n, `vfx/${n}.json?v=1`)));
  return { fogo, estouro, clareia, luzes, mistura, toca, laco, raio, agulha, aro, aura, choque, solta, soltas, impacto, corte, baque, caco, fagulha, liso, areia, fiapo, grao, estrela, folha, ponto, gota, risco, selo, quadro, espiral, still, atras: c => c,  pinta, carrega, pronto, clips, TONS };
})();
