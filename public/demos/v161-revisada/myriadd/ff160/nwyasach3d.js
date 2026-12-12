/* Fortune Fell v161 · Nwyasách em 3D na luta real (ligado por padrão; ?sem3d=1 volta ao sprite 2D).
   O corpo do guardião (sprites atlas / atlas-open) é trocado por um modelo 3D com a arte 2D
   projetada nas peças, renderizado na resolução do jogo e passado pelo Codixel (paleta da arte,
   limpeza de pixels soltos). Todo o resto da luta continua 2D e intocado: o eclipse acima da
   cabeça, as presilhas, a fenda, o núcleo, os ataques e os acertos. As correntes das presilhas
   passam a sair das mãos do modelo. Se o WebGL falhar, a luta segue com o sprite 2D.
   Processo completo (para repetir com os outros guardiões): docs/guardioes-3d.md */
const ON = !/[?&]sem3d\b/.test(location.search);
const W = 361, H = 280, BASE = 6;                 // tela do modelo, em pixels do jogo; BASE = folga abaixo do chão
const ART_W = 157, ART_H = 194;
const ART = /\/atlas(-open)?\.webp(\?|$)/;
const R = { ready: false };

if (ON) { hook(); build().catch(err => console.warn('[nwyasach3d] prévia desligada:', err)); }

function hook() {
  const F = window.FFGuardians;
  if (!F) return void setTimeout(hook, 100);
  if (F.__n3d) return;
  const create = F.create;
  F.create = function (e, api) {
    const b = create.apply(this, arguments);
    return b && e.kind === 'e' ? wrap(b, api) : b;
  };
  F.__n3d = true;
}

function wrap(b, api) {
  const draw = b.draw;
  b.draw = function (ctx) {
    if (!R.ready || this.hideBody) return draw.apply(this, arguments);
    R.update(this, api);
    // As correntes das presilhas (desenhadas antes do corpo) agora são do modelo; as dos ataques continuam 2D.
    const chainSeg = this.chainSegment;
    let beforeBody = true;
    this.chainSegment = function () { if (!beforeBody) return chainSeg.apply(this, arguments); };
    const di = ctx.drawImage;
    ctx.drawImage = function (img, dx, dy) {
      if (img && ART.test(img.src || '') && arguments.length === 5) {
        beforeBody = false;
        // A arte tem a base no centro (78.5) e embaixo (194); o modelo tem a origem em (180.5, H − BASE).
        return di.call(this, R.canvas, dx + 78.5 - (W - 1) / 2 - .5, dy + ART_H - (H - BASE));
      }
      return di.apply(this, arguments);
    };
    try { return draw.apply(this, arguments); }
    finally { ctx.drawImage = di; this.chainSegment = chainSeg; }
  };
  return b;
}

async function build() {
  const T = await import('../guardians/three.module.min.js');
  if (!globalThis.P) await new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = new URL('codixel-pixel.js', import.meta.url).href;
    s.onload = ok; s.onerror = no; document.head.appendChild(s);
  });
  const P = globalThis.P;
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(src, import.meta.url).href; });
  const [artImg, openImg, upperImg] = await Promise.all([loadImg('../guardians/atlas.webp'), loadImg('../guardians/atlas-open.webp'), loadImg('nwyasach-braco.png')]);
  const rawTex = img => { const t = new T.Texture(img); t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };

  // Paleta: as cores das duas artes (fechada e aberta), pelo Codixel, mais o roxo do núcleo.
  const pal = (() => {
    const c = document.createElement('canvas'); c.width = ART_W; c.height = ART_H * 2;
    const x = c.getContext('2d'); x.drawImage(artImg, 0, 0); x.drawImage(openImg, 0, ART_H);
    const buf = new P.Buf(ART_W, ART_H * 2); buf.px.set(new Uint32Array(x.getImageData(0, 0, ART_W, ART_H * 2).data.buffer));
    return P.quantize(buf, 24).palette.concat([[185, 140, 255], [226, 210, 255], [120, 80, 200]]);
  })();
  const LUT = new Uint32Array(32768);
  for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
    const p = pal[P.nearest(pal, [r * 8 + 4, g * 8 + 4, b * 8 + 4])];
    LUT[(r << 10) | (g << 5) | b] = P.rgb(p[0], p[1], p[2]);
  }
  const TO_SRGB = new Uint8Array(256).map((_, i) => { const v = i / 255; return Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); });

  // ---------- Renderização: câmera de frente, 1 unidade = 1 pixel do jogo no plano z = 0 ----------
  const scene = new T.Scene();
  const FOV = 16, dist = (H / 2) / Math.tan(FOV / 2 * Math.PI / 180), cy = H / 2 - BASE;
  const cam = new T.PerspectiveCamera(FOV, W / H, dist - 400, dist + 400);
  cam.position.set(0, cy, dist); cam.lookAt(0, cy, 0);
  const gl = new T.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(W, H, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const rt = new T.WebGLRenderTarget(W, H, { magFilter: T.NearestFilter, minFilter: T.NearestFilter, type: T.HalfFloatType });
  rt.depthTexture = new T.DepthTexture(W, H);   // a profundidade marca onde uma peça passa na frente de outra

  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, metalness: .3, roughness: .5, ...o });
  const mGold = mat(0xe8b04a, { metalness: .45, roughness: .32 });
  const mGlow = new T.MeshBasicMaterial({ color: 0xb98cff });
  const artMat = tex => new T.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(.42, .42, .46), alphaTest: .5 });
  const mArt = artMat(rawTex(artImg)), mOpen = artMat(rawTex(openImg));
  // Braços: mesma arte, com alfa 0.9 no alvo de render (marca para o contorno da segunda camada).
  const mArm = artMat(mArt.map); mArm.opacity = .9; mArm.blending = T.NoBlending;   // sem NoBlending o three força alfa 1 em material opaco
  // Braço de cima e cotovelo: a arte 2D não mostra essa parte (fica sob as ombreiras), então ela usa uma peça
  // própria (nwyasach-braco.png, 24×52, gerada no Nano Banana a partir da arte e reduzida ao pixel do jogo).
  const mUpper = artMat(rawTex(upperImg)); mUpper.opacity = .9; mUpper.blending = T.NoBlending;

  const mesh = (geo, m, parent, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const plate = (pts, depth, bevel = 2) => {
    const g = new T.ExtrudeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 });
    g.translate(0, 0, -depth / 2); return g;
  };

  const add = l => { scene.add(l); return l; };
  add(new T.HemisphereLight(0x9aaaff, 0x2a1f36, 1.1));
  const moon = add(new T.DirectionalLight(0xc9d2ff, 2.4)); moon.position.set(-220, 380, 260); moon.castShadow = true;
  moon.shadow.mapSize.set(512, 512); Object.assign(moon.shadow.camera, { left: -200, right: 200, top: 300, bottom: -20, far: 1200 });
  add(new T.DirectionalLight(0xffc07a, 1.2)).position.set(260, 160, -200);
  const coreLight = add(new T.PointLight(0xa06bff, 0, 140, 2));

  // ---------- O guardião (mesmas peças do protótipo; origem = centro da base da arte) ----------
  const G = new T.Group(); scene.add(G);
  const body = new T.Group(); G.add(body);
  mesh(new T.LatheGeometry([[0, 0], [72, 0], [66, 14], [52, 40], [42, 62], [38, 72], [0, 72]].map(([x, y]) => new T.Vector2(x, y)), 16), mArt, G).rotation.y = Math.PI / 16;
  const torso = new T.Group(); torso.position.y = 64; body.add(torso);
  mesh(plate([[-30, 0], [30, 0], [34, 40], [40, 64], [32, 78], [-32, 78], [-40, 64], [-34, 40]], 34, 3), mOpen, torso);
  const MOTES = 28, motes = new T.InstancedMesh(new T.BoxGeometry(1.6, 1.6, 1.6), new T.MeshBasicMaterial({ color: 0xc9a8ff }), MOTES);
  motes.frustumCulled = false; motes.visible = false; torso.add(motes);
  const moteState = [...Array(MOTES)].map((_, i) => ({ a: i * 2.4, r: 30 + (i * 13) % 40, s: .6 + (i % 5) * .15 }));
  const chest = [];
  for (const s of [-1, 1]) {
    const hinge = new T.Group(); hinge.position.set(s * 30, 0, 23); torso.add(hinge);
    mesh(plate([[0, 4], [-s * 30, 4], [-s * 30, 70], [0, 72], [s * 4, 40]], 5, 1.5), mArt, hinge);
    chest.push({ hinge, s });
  }
  const helm = new T.Group(); helm.position.set(1, 70, 2); torso.add(helm);
  mesh(plate([[-20, 0], [20, 0], [22, 20], [12, 44], [0, 52], [-12, 44], [-22, 20]], 30, 2), mArt, helm);
  const eye = mesh(new T.BoxGeometry(12, 2, 2), mGlow, helm, 0, 15, 18);
  const arms = [-1, 1].map(side => {
    const sh = new T.Group(); sh.position.set(side * 31, 62, 0); torso.add(sh);
    mesh(new T.SphereGeometry(22, 12, 8), mArm, sh).scale.set(1.05, .9, .95);
    const upper = new T.Group(); sh.add(upper);
    mesh(new T.CylinderGeometry(9, 7, 40, 10), mUpper, upper, 0, -20, -6);
    const elbow = new T.Group(); elbow.position.y = -40; upper.add(elbow);
    mesh(new T.SphereGeometry(11, 10, 8), mUpper, elbow);
    const fore = new T.Group(); elbow.add(fore);
    mesh(new T.BoxGeometry(28, 62, 14), mArm, fore, 0, 30, 0);
    const hand = new T.Group(); hand.position.y = 60; fore.add(hand);
    mesh(new T.BoxGeometry(30, 14, 16), mArm, hand, 0, 7, 0);
    for (let f = 0; f < 4; f++) mesh(new T.BoxGeometry(6, 20, 7), mArm, hand, side * (-10 + f * 7), 22 - Math.abs(f - 1.5) * 2, 0);
    mesh(new T.BoxGeometry(6, 14, 7), mArm, hand, -side * 16, 12, 2).rotation.z = side * .5;
    return { sh, upper, fore, hand, side };
  });
  const REST = .8;
  const linkG = new T.TorusGeometry(4.5, 1.6, 5, 10);
  const chains = [-1, 1].map(s => { const links = new T.InstancedMesh(linkG, mGold, 40); links.castShadow = true; links.frustumCulled = false; G.add(links); return { s, links }; });

  // Projeção da arte de frente sobre cada peça, na pose de descanso.
  for (const A of arms) { A.upper.rotation.z = A.side * REST; A.fore.rotation.z = -A.side * REST; }
  G.updateMatrixWorld(true);
  const tmpV = new T.Vector3(), m4 = new T.Matrix4(), q4 = new T.Quaternion(), one = new T.Vector3(1, 1, 1);
  G.traverse(o => {
    if (!o.isMesh || (o.material !== mArt && o.material !== mOpen && o.material !== mArm)) return;
    o.geometry = o.geometry.clone();
    const pos = o.geometry.attributes.position, uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      tmpV.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      uv[i * 2] = (tmpV.x + 78.5) / ART_W; uv[i * 2 + 1] = tmpV.y / ART_H;
    }
    o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  });
  // A peça do braço de cima é projetada de frente no espaço do próprio braço: acompanha o braço quando ele gira.
  for (const A of arms) {
    const inv = new T.Matrix4().copy(A.upper.matrixWorld).invert();
    A.upper.traverse(o => {
      if (!o.isMesh || o.material !== mUpper) return;
      o.geometry = o.geometry.clone();
      const pos = o.geometry.attributes.position, uv = new Float32Array(pos.count * 2), mw = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      for (let i = 0; i < pos.count; i++) {
        tmpV.fromBufferAttribute(pos, i).applyMatrix4(mw);
        uv[i * 2] = (tmpV.x + 12) / 24; uv[i * 2 + 1] = 1 + tmpV.y / 52;
      }
      o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    });
  }

  // ---------- Poses ----------
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const pose = (o = {}) => ({ up: [REST, REST], sw: [0, 0], pitch: 0, tilt: 0, crouch: 0, lean: 0, glow: .35, ...o });
  const mix = (a, b, k) => ({
    up: [lerp(a.up[0], b.up[0], k), lerp(a.up[1], b.up[1], k)], sw: [lerp(a.sw[0], b.sw[0], k), lerp(a.sw[1], b.sw[1], k)],
    pitch: lerp(a.pitch, b.pitch, k), tilt: lerp(a.tilt, b.tilt, k), crouch: lerp(a.crouch, b.crouch, k), lean: lerp(a.lean, b.lean, k), glow: lerp(a.glow, b.glow, k),
  });
  const REST_POSE = pose();
  // Golpe: prep 0→1 ergue as mãos acima da cabeça; hit 0→1 varre os braços por fora e crava os punhos no chão.
  const slam = (prep, hit) => {
    const up = (REST + (1.45 - REST) * prep) * (1 - hit) + .72 * hit, sw = -.2 * prep * (1 - hit) + (Math.PI - .45) * hit;
    return pose({ up: [up, up], sw: [sw, sw], pitch: -.12 * hit, tilt: -.07 * prep * (1 - hit) + .1 * hit,
      crouch: -4 * prep * (1 - hit) + 14 * hit, glow: .35 + prep * 1.8 * (1 - hit) + hit * .6 });
  };
  const raise = k => pose({ up: [REST - k * .35, REST - k * .35], sw: [-k * .2, -k * .2], crouch: -3 * k, glow: .35 + k * 1.6 });
  // Varrida: o braço do lado da onda desce para fora, rente ao chão.
  const sweep = (side, prep, out) => {
    const p = pose({ glow: .35 + prep * 1.2 }), i = side < 0 ? 0 : 1;
    p.up[i] = lerp(lerp(REST, 1.45, prep), 1.3, out); p.sw[i] = lerp(-.2 * prep, 1.9, out);
    p.lean = -side * .08 * out; p.crouch = 6 * out - 3 * prep * (1 - out);
    return p;
  };

  const S = { key: '', start: 0, from: REST_POSE, cur: REST_POSE, blend: 10, lastTick: -1, phase2At: -1, rendered: false };
  function target(b, e) {
    const sp = b.spec, ph = b.phase, eff = b.effect, t = b.clock;
    if (ph === 1) {
      const pull = b.fissurePull();
      const p = pose({ glow: .7, lean: -pull.side * .07 * pull.slide });
      p.up = p.up.map(u => u - .12 * pull.exert);
      return { p, blend: 12 };
    }
    if (b.mode === 'warning') {
      const len = eff === 'fury' ? 46 : sp.warning[ph] || 40, k = ease(e / len);
      if (eff === 'sweep') return { p: sweep(b.direction, k, 0), blend: 8 };
      if (eff === 'portals' || eff === 'hands') return { p: raise(k), blend: 8 };
      return { p: slam(k, 0), blend: 8 };
    }
    if (b.mode === 'attack') {
      if (eff === 'fall' || eff === 'fury') return { p: slam(1, 1), blend: 7, impactAt: 7 };
      if (eff === 'pull') {
        const hit = t < 40 ? 0 : t < 48 ? ease((t - 40) / 8) : t < 58 ? 1 : t < 66 ? 1 - ease((t - 58) / 8) : t < 72 ? ease((t - 66) / 6) : 1;
        return { p: slam(1, hit), blend: 4 };
      }
      if (eff === 'sweep') {
        const w = (b.sweepWaves || []).find(w => t - w.at >= -20 && t - w.at < 53) || (b.sweepWaves || [])[0];
        if (!w) return { p: REST_POSE, blend: 20 };
        const age = t - w.at;
        return { p: sweep(w.side, age < 0 ? ease((age + 20) / 14) : 1, age < 0 ? 0 : ease(age / 8) * (1 - ease((age - 45) / 8))), blend: 6 };
      }
      return { p: raise(1), blend: 8 };
    }
    return { p: REST_POSE, blend: ph === 2 && b.tick - S.phase2At < 40 ? 20 : 30 };
  }
  function fists(b) {
    G.updateMatrixWorld(true);
    for (const A of arms) {
      A.hand.getWorldPosition(tmpV);
      const gx = b.x + .5 + tmpV.x;
      b.impact(gx, b.y);
      b.burst(gx, b.y - 3, 9, ['#cdb6ff', '#9a8fd0', '#e8b04a']);
    }
  }

  function step(b) {
    const key = [b.phase, b.mode, b.effect].join('|');
    if (key !== S.key) { S.key = key; S.start = b.tick; S.from = S.cur; }
    if (b.phase === 2 && S.phase2At < 0) S.phase2At = b.tick;
    if (b.phase !== 2) S.phase2At = -1;
    const e = b.tick - S.start, tg = target(b, e);
    S.cur = mix(S.from, tg.p, ease(e / tg.blend));
    if (tg.impactAt && e === tg.impactAt) fists(b);
    if (b.effect === 'pull' && b.mode === 'attack' && (b.clock === 48 || b.clock === 72)) fists(b);
  }

  function apply(b) {
    const tk = b.tick, ts = tk / 60, p = S.cur, breath = Math.sin(ts * 1.6);
    body.position.y = Math.round(breath * 1.5) - p.crouch;
    torso.rotation.z = p.lean; torso.rotation.x = breath * .01 + p.tilt;
    helm.rotation.x = breath * .02;
    arms.forEach((A, i) => {
      const up = p.up[i] + Math.sin(ts * 1.6 + .4) * .02;
      A.upper.rotation.z = A.side * up;
      A.fore.rotation.z = -A.side * p.sw[i] - A.side * up;
      A.sh.rotation.x = breath * .02 + p.pitch;
    });
    const glow = b.done ? 0 : p.glow + (b.revealed && b.revealed() ? .8 : 0);
    mGlow.color.setHSL(.74, .9, Math.min(.85, .55 + glow * .15));
    eye.scale.x = 1 + glow * .4;
    // Fase 2: a placa se partiu, as metades recolhem e fica o peito vazio (o núcleo é o do jogo, por cima).
    const open = b.phase === 2 ? ease((tk - S.phase2At) / 24) : 0;
    for (const c of chest) { const k = Math.min(1, open * 1.4); c.hinge.position.x = c.s * (30 + k * 10); c.hinge.position.z = 23 - k * 30; c.hinge.visible = k < .98; }
    coreLight.position.set(0, 64 + 34 + body.position.y, 50);
    coreLight.intensity = open * (5000 + Math.sin(ts * 9) * 1200) * (b.done ? 0 : 1);
    motes.visible = open > .3 && !b.done;
    if (motes.visible) moteState.forEach((m, i) => {
      m.r -= m.s * 40 / 60; if (m.r < 4) m.r = 34 + (i * 7) % 30;
      m.a += (1.2 + 30 / m.r) / 60;
      m4.makeTranslation(Math.cos(m.a) * m.r, 34 + Math.sin(m.a) * m.r * .8, 26); motes.setMatrixAt(i, m4);
    });
    motes.instanceMatrix.needsUpdate = true;
    const hurt = Math.max(0, b.flash || 0) / 11, em = .42 + hurt * .9;
    mArt.emissive.setRGB(em, em, em + .04); mOpen.emissive.copy(mArt.emissive); mArm.emissive.copy(mArt.emissive); mUpper.emissive.copy(mArt.emissive);
    mGold.emissive.setRGB(hurt * .9, hurt * .8, hurt);
    // Correntes: das mãos até as presilhas, frouxas como no jogo quando a fenda está aberta.
    G.updateMatrixWorld(true);
    const sp = b.spec;
    for (const c of chains) {
      const cl = (b.clamps || []).find(k => k.side === c.s) || {};
      const loose = b.phase === 2 ? 1 : b.phase === 1 ? Math.min(1, b.seamClock / 32) : cl.renew ? Math.min(1, (sp.clampRenew - cl.renew) / 23, cl.renew / 31) : 0;
      const sway = Math.sin(tk * .13 + c.s) * 10 * loose;
      arms[c.s < 0 ? 0 : 1].hand.getWorldPosition(tmpV); const a = tmpV.clone(); a.y += 6;
      const end = new T.Vector3(c.s * 104 + sway, 17 + loose * 64, 6), n = c.links.count;
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1), q = a.clone().lerp(end, k);
        q.y -= Math.sin(k * Math.PI) * (18 + loose * 10 + Math.sin(ts * 1.3 + c.s) * 3);
        q4.setFromEuler(new T.Euler(0, i % 2 ? Math.PI / 2 : 0, Math.atan2(end.y - a.y, end.x - a.x)));
        m4.compose(q, q4, one); c.links.setMatrixAt(i, m4);
      }
      c.links.instanceMatrix.needsUpdate = true;
    }
  }

  // Camada Codixel na placa de vídeo, sem ler pixels de volta: cada pixel vai para a cor mais próxima
  // da paleta da arte (tabela de 5 bits por canal) e passa pela limpeza do P.cleanup: pixel sem vizinho
  // some; pixel cuja cor não se repete em volta adota a cor da maioria dos vizinhos, se for próxima.
  const lutTex = new T.DataTexture(new Uint8Array(LUT.buffer), 1024, 32, T.RGBAFormat);
  lutTex.magFilter = lutTex.minFilter = T.NearestFilter; lutTex.needsUpdate = true;
  const post = new T.Scene(), postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { src: { value: rt.texture }, lut: { value: lutTex }, depth: { value: rt.depthTexture },
      ink: { value: new T.Vector3(...pal.reduce((a, c) => (c[0] + c[1] + c[2] < a[0] + a[1] + a[2] ? c : a)).map(v => v / 255)) },
      near: { value: cam.near }, far: { value: cam.far } },
    depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      precision highp float; uniform sampler2D src; uniform sampler2D lut; uniform sampler2D depth;
      uniform vec3 ink; uniform float near; uniform float far;
      const ivec2 SZ = ivec2(${W}, ${H});
      vec3 toSrgb(vec3 v){ return mix(v * 12.92, 1.055 * pow(v, vec3(1. / 2.4)) - .055, step(.0031308, v)); }
      vec4 snapAt(ivec2 p){
        if (p.x < 0 || p.y < 0 || p.x >= SZ.x || p.y >= SZ.y) return vec4(0.);
        vec4 c = texelFetch(src, p, 0); if (c.a < .5) return vec4(0.);
        ivec3 q = ivec3(floor(toSrgb(clamp(c.rgb, 0., 1.)) * 255. + .5)) >> 3;
        return vec4(texelFetch(lut, ivec2(q.g * 32 + q.b, q.r), 0).rgb, 1.);
      }
      bool same(vec4 a, vec4 b){ return a.a > 0. && b.a > 0. && all(lessThan(abs(a.rgb - b.rgb), vec3(.002))); }
      vec4 clean(ivec2 p){
        vec4 c = snapAt(p);
        if (c.a == 0.) return vec4(0.);
        vec4 n[4]; n[0] = snapAt(p + ivec2(-1, 0)); n[1] = snapAt(p + ivec2(1, 0)); n[2] = snapAt(p + ivec2(0, 1)); n[3] = snapAt(p + ivec2(0, -1));
        if (n[0].a + n[1].a + n[2].a + n[3].a == 0.) return vec4(0.);
        if (same(n[0], c) || same(n[1], c) || same(n[2], c) || same(n[3], c) ||
            same(snapAt(p + ivec2(-1, 1)), c) || same(snapAt(p + ivec2(1, 1)), c) ||
            same(snapAt(p + ivec2(-1, -1)), c) || same(snapAt(p + ivec2(1, -1)), c)) return c;
        vec4 top = c; int best = 0;
        for (int i = 0; i < 4; i++) {
          if (n[i].a == 0.) continue;
          int k = 0; for (int j = 0; j < 4; j++) if (same(n[j], n[i])) k++;
          if (k > best) { best = k; top = n[i]; }
        }
        vec3 d = (c.rgb - top.rgb) * 255.;
        return dot(d, d) <= 3600. ? top : c;
      }
      float zAt(ivec2 p){
        if (p.x < 0 || p.y < 0 || p.x >= SZ.x || p.y >= SZ.y) return far;
        float z = texelFetch(depth, p, 0).r * 2. - 1.;
        return 2. * near * far / (far + near - z * (far - near));
      }
      // Segunda camada Codixel: linha de 1 px na cor de contorno da arte onde a peça da frente encontra
      // uma peça de trás (degrau de profundidade). Disfarça as emendas entre as partes do modelo
      // do mesmo jeito que o desenhista separa volumes na pixel art.
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy);
        vec4 c = clean(p);
        if (c.a == 0. || texelFetch(src, p, 0).a > .95) { gl_FragColor = c; return; }   // só pixels de braço
        float z = zAt(p), jump = 0.;
        ivec2 o4[4]; o4[0] = ivec2(-1, 0); o4[1] = ivec2(1, 0); o4[2] = ivec2(0, 1); o4[3] = ivec2(0, -1);
        for (int i = 0; i < 4; i++) {
          ivec2 q = p + o4[i];
          if (snapAt(q).a == 0.) continue;
          jump = max(jump, zAt(q) - z);
        }
        gl_FragColor = jump > 6. ? vec4(ink, 1.) : c;
      }`,
  })));
  const ms = { gl: 0 };
  function render() {
    const t0 = performance.now();
    gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); gl.render(scene, cam);
    gl.setRenderTarget(null); gl.clear(); gl.render(post, postCam);
    ms.gl = performance.now() - t0;
  }

  R.canvas = gl.domElement;
  R.update = (b) => {
    if (b.tick === S.lastTick && S.rendered) return;
    if (b.tick !== S.lastTick) step(b);
    S.lastTick = b.tick;
    apply(b); render(); S.rendered = true;
  };
  R.ready = true;
  window.__n3d = { S, render, ms, canvas: gl.domElement, update: R.update };
}
