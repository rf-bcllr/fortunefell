/* Água em tinta chapada: quedas em renda de espuma, que acelera e se rasga nas beiradas, e o que se move na superfície dos rios e tanques.
   A queda é calculada na densidade da tela por um único contexto WebGL; o resto é traço liso. */
window.FFAgua = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), D = 4, MAXW = 200, MAXH = 260, TAU = Math.PI * 2;
  const TONS = { // [contorno, sombra, corpo, luz, espuma]
    clara: ['#3d7484', '#5fa9b2', '#93d0d0', '#cdeee8', '#fafff8'],
    rio: ['#375863', '#6f98a2', '#9dbfc4', '#cfe2df', '#fafdf6'],
  };
  const FRAG = `precision highp float;
    uniform vec2 size, area; uniform float top, time, seed, tear, thin, grain; uniform vec3 ink[5];
    float hash(vec2 p){ p=mod(floor(p+.5),289.); vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+3.33); return fract((q.x+q.y)*q.z); } // inteiros pequenos: células vizinhas concordam mesmo com o relógio alto
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    // Renda: vãos compridos entre fios de espuma, com beirada em dentes porque cada fio desce um pouco adiantado ou atrasado.
    float lace(vec2 q, float r){ vec2 i=floor(q), f=fract(q); float d=9.;
      for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++){ vec2 g=vec2(float(a),float(b)), h=vec2(hash(i+g+seed),hash(i+g+seed+19.7));
        vec2 o=g+.25+.5*h-f; d=min(d,length(o)-r*(.72+.45*h.x)); }
      return d; }
    vec4 water(vec2 p){
      float x=p.x*grain, s=sqrt(p.y+10.), run=s*1.3-time, v=p.y/area.y; // a água acelera: o desenho se estica com a altura
      float side=min(p.x,area.x-p.x)-thin*(.3+1.6*min(1.,p.y/38.))*noise(vec2(p.x<area.x*.5?3.:71.,run*1.1)+seed);
      if(side<0.) return vec4(0.);
      float fio=noise(vec2(x*.62+seed,run*.12)), lado=noise(vec2(x*.16+seed*3.,run*.1));
      vec2 q=vec2(x*.135+.35*lado,run*.5+1.15*(fio-.5)+.8*(lado-.5));
      float big=lace(q,.5), risco=noise(vec2(x*.95+seed+9.,run*.22)), tom=noise(vec2(x*.075+seed+31.,run*.08));
      if(tear>0.&&v>.7&&fio<(v-.7)*3.*tear) return vec4(0.);
      vec3 c=ink[4]; // espuma nos fios; os vãos mostram a água
      if(risco<.3) c=ink[3];
      if(big<.02) c=ink[3];
      if(big<-.07) c=risco>.7?ink[3]:ink[2];
      if(big<-.07&&risco<.52&&tom>.42) c=ink[1];
      if(p.y<1.4+1.2*noise(vec2(p.x*.3,time*.6))) c=ink[4];
      if(side<.45) c=ink[1]; else if(side<1.1) c=ink[4];
      return vec4(c,1.)*(tear>0.?1.-smoothstep(.82,1.,v):1.);
    }
    void main(){ vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y); p/=4.; p.y+=top;
      gl_FragColor=(water(p+vec2(-.03,-.1))+water(p+vec2(.1,-.03))+water(p+vec2(.03,.1))+water(p+vec2(-.1,.03)))*.25; }`;
  let gl, cv, U, ordem = 0; const guardadas = new Map();
  function inicia() {
    cv = document.createElement('canvas'); cv.width = MAXW * D; cv.height = MAXH * D;
    gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true }); if (!gl) return gl = null;
    const p = gl.createProgram(), add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); };
    add(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'); add(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('água:', gl.getProgramInfoLog(p)); return gl = null; }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['size', 'area', 'top', 'time', 'seed', 'tear', 'thin', 'grain', 'ink'].map(k => [k, gl.getUniformLocation(p, k)]));
  }
  const rgb = tom => new Float32Array(tom.flatMap(c => [1, 3, 5].map(k => parseInt(c.slice(k, k + 2), 16) / 255)));
  /* Queda d'água de (x, y) com w × h unidades. rasga = quanto ela se desfaz no fim; fino = quanto as beiradas ondulam; grao = finura da renda. */
  function queda(c, x, y, w, h, tick, { tom = 'clara', seed = 0, rasga = 0, fino = 1, grao = 1 } = {}) {
    if (c.canvas.width === 1) return; const cor = TONS[tom] || tom;
    const m = c.getTransform(), k = c.canvas.densidade || c.canvas.width / 400, pad = c.canvas.folga || 0, sy = (m.d * y + m.f) / k, sx = (m.a * x + m.e) / k;
    if (sx > 400 + pad * 2 || sx + w < 0) return;
    const from = Math.max(0, Math.floor(-sy)), to = Math.min(h, 225 + pad * 2 - sy, from + MAXH); if (to <= from) return;
    if (gl === undefined) inicia();
    if (!gl || gl.isContextLost()) { c.save(); c.fillStyle = cor[2]; c.fillRect(x, y + from, w, to - from); c.restore(); return; }
    w = Math.min(w, MAXW); const vh = to - from, pw = Math.ceil(w * D), ph = Math.ceil(vh * D);
    // Cada queda guarda o próprio desenho e anda a 30 quadros, em quadros alternados entre elas; a posição na tela segue a câmera a cada quadro.
    const nome = [tom, seed, w, Math.round(h), rasga, fino, grao].join(); let g = guardadas.get(nome);
    if (!g) { if (guardadas.size > 23) guardadas.delete(guardadas.keys().next().value); g = { c: document.createElement('canvas'), par: ordem++ & 1 }; guardadas.set(nome, g); }
    const passo = still.matches ? 0 : tick + g.par >> 1, marca = [passo, h, from, ph].join(), cola = () => { c.save(); c.imageSmoothingEnabled = true; c.drawImage(g.c, 0, 0, pw, ph, x, y + from, pw / D, ph / D); c.restore(); };
    if (g.marca === marca) return cola();
    g.marca = marca; tick = passo * 2 - g.par; if (g.c.width < pw || g.c.height < ph) { g.c.width = pw; g.c.height = ph; }
    gl.viewport(0, 0, pw, ph); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, pw, ph);
    gl.uniform2f(U.size, pw, ph); gl.uniform2f(U.area, w, h); gl.uniform1f(U.top, from); gl.uniform1f(U.time, still.matches ? 1 : tick * .1); gl.uniform1f(U.seed, Math.round(seed * 7.31) % 289);
    gl.uniform1f(U.tear, rasga); gl.uniform1f(U.thin, fino); gl.uniform1f(U.grain, grao); gl.uniform3fv(U.ink, rgb(cor)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const q = g.c.getContext('2d'); q.clearRect(0, 0, g.c.width, g.c.height); q.drawImage(cv, 0, MAXH * D - ph, pw, ph, 0, 0, pw, ph); cola();
  }
  const acaso = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  /* Lente: o reflexo de uma onda, afinado nas duas pontas. */
  function lente(s, x, y, w, h, curva = 0) { s.moveTo(x - w, y); s.quadraticCurveTo(x, y - h + curva, x + w, y); s.quadraticCurveTo(x, y + h + curva, x - w, y); }
  const fina = (c, r) => { c.beginPath(); lente(c, 0, 0, r, r * .1); c.fill(); };
  const brilho = (s, x, y, w, h) => { if (!FFVfx.selo(s, 'n', fina, x, y, w, 0, h / (w * .1))) { s.beginPath(); lente(s, x, y, w, h); s.fill(); } };
  /* Reflexos que correm na superfície: cada um cresce, corre um pouco e some. wx = posição do mundo na borda esquerda. */
  function reflexos(s, x, y, w, depth, t, { cores = ['#81aaa0', '#d5e4d4'], wx = 0, n = Math.ceil(w * depth / 130), alfa = 1 } = {}) {
    if (still.matches) t = 40; const L = w + 40, base = s.globalAlpha;
    for (let i = 0; i < n; i++) {
      const life = 90 + i * 13 % 60, at = t + acaso(i) * life, f = at % life / life, k = Math.floor(at / life), v = acaso(i * 3.7 + k * 5.1), perto = .45 + v * .9;
      const u = ((acaso(i * 1.9 + k * 2.3) * L + f * 9 - wx) % L + L) % L - 20, py = y + 2.5 + v * Math.max(1, depth - 4), a = Math.sin(f * Math.PI), len = (4 + acaso(i * 8.3) * 11) * perto * (.5 + .5 * a);
      s.globalAlpha = base * alfa * a * (i % 3 ? .55 : .9); s.fillStyle = cores[i % 3 ? 0 : 1]; brilho(s, x + u, py, len, .75 * perto); if (i % 4 === 0) brilho(s, x + u + len * .5, py + 1.9 * perto, len * .5, .5 * perto);
    }
    s.globalAlpha = base;
  }
  /* Linha d'água: fita clara que engrossa e afina com as ondas. pula(x) deixa vãos. */
  function linha(s, x0, x1, y, t, { cor = '#eaf4e6', wx = 0, h = 1 } = {}) {
    if (still.matches) t = 0; const onda = u => .5 * Math.sin((u + wx) * .21 + t * .06) + .5 * Math.sin((u + wx) * .083 - t * .035), alto = u => y + .35 * Math.sin((u + wx) * .13 + t * .05);
    s.fillStyle = cor; s.beginPath(); s.moveTo(x0, alto(x0));
    for (let u = x0; u <= x1; u += 2) s.lineTo(u, alto(u)); s.lineTo(x1, alto(x1));
    for (let u = x1; u >= x0; u -= 2) s.lineTo(u, alto(u) + h * Math.max(.18, .75 + onda(u))); s.closePath(); s.fill();
  }
  /* Anéis que se abrem de um ponto. f de 0 a 1. */
  function anel(s, x, y, r, f, cor = '#d5e4d4') {
    if (f <= 0 || f >= 1) return; const base = s.globalAlpha; s.strokeStyle = cor; s.lineCap = 'round';
    for (const q of [0, .28]) { const g = f - q; if (g <= 0) continue; const e = 1 - (1 - g) ** 2; s.globalAlpha = base * (1 - f); s.lineWidth = 1.1 * (1 - g); for (const a of [.25, 2.3, 4.2]) { s.beginPath(); s.ellipse(x, y, r * e, r * e * .34, 0, a, a + 1.55); s.stroke(); } }
    s.globalAlpha = base;
  }
  /* Água parada, inteira: três faixas de tom com beirada ondulada, reflexos e linha d'água. */
  function tanque(s, x, y, w, depth, t, { cores = ['#6f9f9c', '#508187', '#406974', '#375863'], wx = 0 } = {}) {
    if (still.matches) t = 40; s.save(); s.beginPath(); s.rect(x, y, w, depth); s.clip(); s.fillStyle = cores[0]; s.fillRect(x, y, w, depth);
    [.1, .32, .62].forEach((f, i) => { s.fillStyle = cores[i + 1]; s.beginPath(); s.moveTo(x, y + depth + 1);
      for (let u = 0; u <= w + 2; u += 2) s.lineTo(x + u, y + depth * f + 1.5 * Math.sin((u + wx) * .07 + t * .03 + i * 2) + Math.sin((u + wx) * .19 - t * .045 + i)); s.lineTo(x + w + 2, y + depth + 1); s.fill(); });
    reflexos(s, x, y, w, depth, t, { wx }); linha(s, x, x + w, y, t, { wx }); s.restore();
  }
  /* Borrifo: gotas redondas que saltam de onde a água bate. Tudo é função do tempo. */
  function borrifo(s, x, y, half, rise, n, t, cores = ['#f4faef', '#b9dccd']) {
    const base = s.globalAlpha;
    for (let i = 0; i < n; i++) {
      const life = 26 + i % 5 * 5, k = Math.floor((t + i * 11) / life), a = still.matches ? .3 : (t + i * 11) % life / life, r = q => acaso(i * 3.1 + k * 1.7 + q * 10.1), from = (r(1) - .5) * 2;
      const px = x + from * half + (from * 7 + (r(2) - .5) * 10) * a, py = y - 4 * a * (1 - a) * rise * (.35 + r(3) * .75), g = (.35 + r(4) * .65) * (1 - a * .5);
      s.globalAlpha = base * (a > .75 ? (1 - a) * 4 : 1); s.fillStyle = cores[i % 3 ? 0 : 1]; FFVfx.ponto(s, px, py, g);
    }
    s.globalAlpha = base;
  }
  return { queda, lente, reflexos, linha, anel, tanque, borrifo, TONS };
})();
