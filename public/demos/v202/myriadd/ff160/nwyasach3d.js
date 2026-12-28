/* Nwyasách 3D. O sprite original cobre falhas de WebGL e a opção sem3d. */
const search = new URLSearchParams(location.search);
const ON = !search.has('sem3d');
const W = 361, H = 280, BASE = 6;                 // tela do modelo, em pixels do jogo; BASE = folga abaixo do chão
const ART_W = 157, ART_H = 194, FINO = 4;        // FINO: pontos da tela por pixel do jogo, na medida da arte
const ART = /\/atlas(-open)?\.webp(\?|$)/;
const R = { ready: false };

let loading;
const FACES = ['atlas', 'atlas-open', 'nwyasach-braco'].map(n => new URL('../guardians/4x/' + n + '.webp?v='+(n==='nwyasach-braco'?2:1), import.meta.url).href);
if (ON) {
  hook();
  // As imagens chegam antes do encontro, sem disputar com a abertura do jogo.
  setTimeout(() => { for (const src of FACES) new Image().src = src; }, 8000);
}
function fallback() {
  R.ready = false;
  window.__n3dStatus = 'sprite';
}

function hook() {
  const F = window.FFGuardians;
  if (!F) return void setTimeout(hook, 100);
  if (F.__n3d) return;
  const create = F.create;
  F.create = function (e, api) {
    const b = create.apply(this, arguments);
    if (!b || e.kind !== 'e') return b;
    if (!loading) {
      window.__n3dStatus = 'loading';
      loading = build().catch(fallback);
    }
    return wrap(b);
  };
  F.__n3d = true;
}

function wrap(b) {
  const draw=b.draw, chain=b.chainSegment;
  let beforeBody, drawImage;
  function drawChain(){
    if(!beforeBody)return chain.apply(this,arguments);
  }
  function drawArt(img,dx,dy){
    if(img&&ART.test(img.dataset?.guardianSrc||img.src||'')&&arguments.length===5){
      beforeBody=false;
      const arena=window.FFHD2D?.arena;
      if(arena?.owns(this)){R.relief(arena);return arena.body(this,R.canvas,dx+78.5-(W-1)/2-.5,dy+ART_H-(H-BASE),W,H);}
      R.color();
      return drawImage.call(this,R.canvas,dx+78.5-(W-1)/2-.5,dy+ART_H-(H-BASE),W,H);
    }
    return drawImage.apply(this,arguments);
  }
  b.draw=function(ctx){
    if(!R.ready||this.hideBody)return draw.call(this,ctx);
    try{R.update(this);}
    catch{fallback();return draw.call(this,ctx);}
    beforeBody=true;
    drawImage=ctx.drawImage;
    this.chainSegment=drawChain;
    ctx.drawImage=drawArt;
    try{return draw.call(this,ctx);}
    finally{ctx.drawImage=drawImage;this.chainSegment=chain;}
  };
  return b;
}

async function build() {
  const T = await import('../guardians/three.module.min.js');
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // Arte com quatro vezes os pixels em guardians/4x (a de 1x segue valendo para o desenho plano de reserva).
  const [artImg, openImg, upperImg] = await Promise.all(FACES.map(loadImg));
  const rawTex = img => { const t = new T.Texture(img); t.magFilter = t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };

  // ---------- Renderização: câmera de frente, 1 unidade = 1 pixel do jogo no plano z = 0 ----------
  const scene = new T.Scene();
  const FOV = 16, dist = (H / 2) / Math.tan(FOV / 2 * Math.PI / 180), cy = H / 2 - BASE;
  const cam = new T.PerspectiveCamera(FOV, W / H, dist - 400, dist + 400);
  cam.position.set(0, cy, dist); cam.lookAt(0, cy, 0);
  const renderCanvas=document.createElement('canvas');
  const context=renderCanvas.getContext('webgl2',{antialias:false,alpha:true,preserveDrawingBuffer:true});
  if(!context)return fallback();
  renderCanvas.addEventListener('webglcontextlost', fallback);
  const gl = new T.WebGLRenderer({canvas:renderCanvas,context,antialias:false,alpha:true,preserveDrawingBuffer:true});
  gl.debug.onShaderError=()=>{throw new Error('Falha na compilação do shader Codixel');};
  gl.setPixelRatio(FINO); gl.setSize(W, H, false);
  gl.setClearColor(0,0);
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const gpu = gl.getContext();
  if (!gpu.getExtension('EXT_color_buffer_float')) { gl.dispose(); return fallback(); }
  gl.domElement.addEventListener('webglcontextlost', fallback);
  const rt = new T.WebGLRenderTarget(W*FINO, H*FINO, { magFilter: T.NearestFilter, minFilter: T.NearestFilter, type: T.HalfFloatType });
  rt.depthTexture = new T.DepthTexture(W*FINO, H*FINO);
  gl.setRenderTarget(rt);
  let complete = false;
  if (gpu.checkFramebufferStatus(gpu.FRAMEBUFFER) === gpu.FRAMEBUFFER_COMPLETE) {
    complete = gpu.getFramebufferAttachmentParameter(gpu.FRAMEBUFFER, gpu.DEPTH_ATTACHMENT,
      gpu.FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE) === gpu.TEXTURE;
  }
  gl.setRenderTarget(null);
  if (!complete) { rt.dispose(); gl.dispose(); return fallback(); }
  gl.info.autoReset = false;

  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, metalness: .3, roughness: .5, ...o });
  const mGold = mat(0xe8b04a, { metalness: .45, roughness: .32 });
  const artMat = tex => new T.MeshLambertMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(.42, .42, .46), alphaTest: .5 });
  // Cada peça móvel leva só a própria arte, recortada pela borda das placas: a manopla (mão, punho e estandarte)
  // sai da arte do corpo.
  // Pontos em pixels da arte de 4x.
  const GLOVES = [
    [[-9,-5],[171,-5],[171,93],[133,126],[133,147],[123,157],[124,178],[139,195],[138,201],[127,209],[112,218],[94,224],[94,334],[79,351],[69,390],[-9,390]],
    [[444,-5],[444,93],[481,128],[494,137],[494,147],[503,160],[504,178],[495,193],[494,200],[499,205],[514,213],[529,219],[541,224],[541,334],[556,351],[566,390],[637,390],[637,-5]]];
  // Borda de fora da ombreira. As lâminas azuis pintadas para lá dela são do braço: saem do corpo, e quem aparece
  // ali é o braço de cima articulado (mUpper), que gira inteiro, sem borda cortada.
  const SHOULDERS = [[[140,192], [132.6,216], [131.6,222.4], [137,227.6], [149,232.4], [158,244], [160,260], [161.6,266.8], [168,268], [182,268], [194,276], [203.6,288], [208.4,300], [210.6,308], [222,302.4], [235.6,301.2], [235.2,309], [227.2,322.8], [213.2,336.8], [194,348.4], [172.4,350], [172.5,368], [177.5,369], [177.5,400]],
    [[502.6,184], [496,197], [504.6,206], [504.8,218], [504.6,228], [493.4,235.6], [487.6,247], [486.8,265.6], [477,266.4], [461.4,272.4], [452.4,284.4], [449,298.4], [448.2,306.8], [439,302.8], [427.4,296.4], [416,297.6], [417.4,301.2], [425,318.4], [439,334.4], [455,345.6], [481,349.2], [481.5,368], [477,369], [477,400]]];
  const HOLLOWS = [[[190,265],[198,266],[226,292],[242,300],[238,316],[218,340],[194,353],[188,348],[183,332],[181,310],[183,286]],
    [[465,266],[459,266],[431,292],[411,296],[415,316],[435,338],[457,350],[465,347],[470,332],[471,310],[469,286]]]; // o escuro por dentro da ombreira, atrás do braço
  // Borda de cima das ombreiras junto ao elmo, em unidades da arte: acima dela é auréola, abaixo é ombreira.
  const RIM = [[0, 128], [17, 128], [20, 135.5], [23, 140.5], [28, 143.8], [36, 144.5]];
  const cut = (img, part = 'body') => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = img.width; c.height = img.height;
    const trace = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); };
    x.drawImage(img, 0, 0);
    const only = { gloves: GLOVES, hollow: HOLLOWS }[part];
    x.globalCompositeOperation = only ? 'destination-in' : 'destination-out';
    if (only) { x.beginPath(); for (const pts of only) { pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); } x.fill(); if (part === 'hollow') { x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(8,6,18,.82)'; x.fillRect(0, 0, c.width, c.height); } return c; }
    x.lineWidth = 4; for (const pts of GLOVES) { trace(pts); x.closePath(); x.fill(); x.stroke(); } // o traço leva os fiapos da borda
    SHOULDERS.forEach((pts, i) => {
      const fora = i ? 565 : 70; // sai junto a aba que pendia da ombreira antiga
      x.globalCompositeOperation = 'destination-out'; trace(pts); x.lineTo(fora, 400); x.lineTo(fora, 192); x.closePath(); x.fill();
      x.globalCompositeOperation = 'source-atop'; trace(pts); x.lineWidth = 3; x.lineJoin = 'round'; x.strokeStyle = '#0a0912'; x.stroke();
    });
    // Na chapa da ombreira, que fica à frente do braço, não entra nada do tronco que passa por baixo dela.
    if (part === 'shoulder') { x.globalCompositeOperation = 'destination-out'; x.fillRect(0, 340, 172, 436); x.fillRect(481.5, 340, 146.5, 436);
      for (const s of [-1, 1]) { const e = s < 0 ? 29 : 35.5; x.beginPath(); for (const [a, b] of [...RIM.slice(0, -1), [e, 144.2], [e, 200], [0, 200]]) x.lineTo((78.5 + s * a) * 4, (ART_H - b) * 4); x.closePath(); x.fill(); } } // nem a auréola
    return c;
  };
  const mArt = artMat(rawTex(cut(artImg))), mOpen = artMat(rawTex(cut(openImg)));
  const mGlove = artMat(rawTex(cut(artImg, 'gloves'))); mGlove.opacity = .9; mGlove.blending = T.NoBlending;
  // Braços: mesma arte, com alfa 0.9 no alvo de render (marca para o contorno da segunda camada).
  const mArm = artMat(rawTex(cut(artImg, 'shoulder'))); mArm.opacity = .9; mArm.blending = T.NoBlending;   // sem NoBlending o three força alfa 1 em material opaco
  // Braço de cima e cotovelo: a arte 2D não mostra essa parte (fica sob as ombreiras), então ela usa uma peça
  // própria (nwyasach-braco.webp, 35,5×66 unidades em 4x), vestida numa superfície curva: quatro lâminas e a cotoveleira.
  const mHollow = artMat(rawTex(cut(artImg, 'hollow'))); mHollow.opacity = .9; mHollow.blending = T.NoBlending;
  const mSpace = new T.MeshBasicMaterial({ map: mOpen.map, side: T.DoubleSide, color: 0xffffff, opacity: .9, blending: T.NoBlending });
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
  const flare = [[72, 0], [66, 14], [52, 40], [42, 62], [38, 72]], profile = [[0, 0]];
  flare.forEach(([x, y], i) => { if (!i) return profile.push([x, y]); const [a, b] = flare[i - 1]; for (let k = 1; k <= 4; k++) profile.push([a + (x - a) * k / 4, b + (y - b) * k / 4]); });
  profile.push([0, 72]);
  const skirt = mesh(new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)), 32), mArt, G); skirt.rotation.y = Math.PI / 16;
  const torso = new T.Group(); torso.position.y = 64; body.add(torso);
  mesh(plate([[-30, 0], [30, 0], [34, 40], [36, 54], [29, 67], [-29, 67], [-36, 54], [-34, 40]], 34, 3), mOpen, torso);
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
  // Chapas internas recuadas sob o recorte da pintura. A cavidade frontal fica livre.
  const steel=mat(0x222142,{metalness:.56,roughness:.47});
  const ring=mat(0x886038,{metalness:.54,roughness:.46});
  mesh(plate([[-26,-3],[26,-3],[33,56],[27,67],[-27,67],[-33,56]],10,2),steel,torso,0,0,-10);
  mesh(new T.CylinderGeometry(13,18,24,12),steel,torso,1,67,-10);
  mesh(new T.CylinderGeometry(15,16,3,12),ring,torso,1,71,-10);
  // Braço de cima: abaulado de lado a lado, e cada lâmina sai de baixo da anterior (alturas medidas na arte).
  const ARM_W = 35.5, ARM_H = 66, ARM_TOP = 15, LAMES = [0, 25.5, 34.5, 42.5, 66];
  const roundArm = new T.PlaneGeometry(ARM_W, ARM_H, 16, 66).translate(0, ARM_TOP - ARM_H / 2, 0);
  { const q = roundArm.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const u = q.getX(i) / (ARM_W / 2), t = ARM_TOP - q.getY(i), side = Math.sqrt(Math.max(0, 1 - u * u * .92));
      const n = Math.min(3, LAMES.findLastIndex(y => t + 3.2 * (1 - u * u) >= y)), k = (t - LAMES[n]) / (LAMES[n + 1] - LAMES[n]);
      q.setZ(i, (side - 1) * 9 + (n < 3 ? 1.6 * k : 4.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, k)))));
    }
    roundArm.computeVertexNormals(); }
  const arms = [-1, 1].map(side => {
    const sh = new T.Group(); sh.position.set(side * 31, 62, 0); torso.add(sh);
    mesh(new T.SphereGeometry(17.5,12,8),steel,sh,0,-4,-16);
    const upper = new T.Group(); sh.add(upper);
    mesh(new T.CylinderGeometry(7,6,40,12),steel,upper,0,-20,-11);
    for(const y of [-18,-33])mesh(new T.CylinderGeometry(7,7,2,12),ring,upper,0,y,-11);
    mesh(roundArm, mUpper, upper, 0, 0, 2); // a peça inteira, com a própria silhueta: braço e cotovelo
    const elbow = new T.Group(); elbow.position.y = -40; upper.add(elbow);
    const fore = new T.Group(); elbow.add(fore);
    mesh(plate([[-12,0],[12,0],[15,42],[13,55],[8,62],[-8,62],[-14,52],[-15,34]], 13, 1), mGlove, fore);
    // Por dentro da manopla, a mesma armadura do braço de cima, na largura do punho: o antebraço não afina atrás do estandarte.
    const sleeve = mesh(new T.CylinderGeometry(14.5, 13, 46, 20), mUpper, fore, 0, 24, -10); sleeve.userData.tube = true; sleeve.scale.z = .75;
    // O espaço que vive dentro da armadura aparece na dobra do braço: três pontos (cotovelo, punho, ombreira) com o céu pintado do peito dele.
    const space = new T.Mesh(new T.BufferGeometry(), mSpace); space.frustumCulled = false; sh.add(space);
    space.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3));
    space.geometry.setAttribute('uv', new T.BufferAttribute(new Float32Array([288, 443, 374, 443, 331, 312].map((n, i) => i % 2 ? 1 - n / 776 : n / 628)), 2));
    mesh(new T.SphereGeometry(9,12,8),steel,elbow,0,0,-11);
    mesh(new T.CylinderGeometry(6,5,60,12),steel,fore,0,30,-11);
    mesh(new T.CylinderGeometry(7,7,3,12),ring,fore,0,57,-11);
    const hand = new T.Group(); hand.position.y = 60; fore.add(hand);
    mesh(new T.BoxGeometry(30, 14, 16), mGlove, hand, 0, 7, 0);
    for (let f = 0; f < 4; f++) mesh(new T.BoxGeometry(6, 20, 7), mGlove, hand, side * (-10 + f * 7), 22 - Math.abs(f - 1.5) * 2, 0);
    mesh(new T.BoxGeometry(6, 14, 7), mGlove, hand, -side * 16, 12, 2).rotation.z = side * .5;
    return { sh, upper, fore, hand, side, space };
  });
  const REST = .8;
  const linkG = new T.TorusGeometry(4.5, 1.6, 5, 10);
  const chains = [-1, 1].map(s => { const links = new T.InstancedMesh(linkG, mGold, 40); links.frustumCulled = false; G.add(links); return { s, links }; });

  // Projeção da arte de frente sobre cada peça, na pose de descanso.
  for (const A of arms) { A.upper.rotation.z = A.side * REST; A.fore.rotation.z = -A.side * REST; }
  G.updateMatrixWorld(true);
  // Chapas finas atrás das peças: trazem de volta o que a arte tem e o volume não alcança (halo, dedos, pontas
  // das ombreiras, faixas da cintura, borda da base). Limites em pixels do jogo, na pose de descanso.
  const slope = (x, a, b, z0, z1) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return z0 + (z1 - z0) * t * t * (3 - 2 * t); };
  const sheet = (parent, m, z, x0, x1, y0, y1, bend) => { // bend(|x|): profundidade de cada coluna, para a folha ser curva
    const o = parent.getWorldPosition(new T.Vector3());
    const g = new T.PlaneGeometry(x1 - x0, y1 - y0, bend ? 36 : 1, 1);
    if (bend) for (let i = 0, q = g.attributes.position; i < q.count; i++) q.setZ(i, bend(Math.abs(q.getX(i) + (x0 + x1) / 2)));
    g.translate((x0 + x1) / 2 - o.x, (y0 + y1) / 2 - o.y, 0);
    return mesh(g, m, parent, 0, 0, z);
  };
  // Elmo e auréola numa folha só: em duas profundidades, a pintura aparecia duplicada quando ele se inclinava.
  // Ela termina na borda de cima das ombreiras; a última fileira repete a de cima, para as hastes continuarem por trás delas.
  { const top = helm.getWorldPosition(new T.Vector3()), g = new T.PlaneGeometry(64.5, 66, 72, 2).translate(3.25, 0, 0), q = g.attributes.position, n = 73;
    const rim = x => { const i = Math.max(1, RIM.findIndex(r => r[0] >= x)), [a, b] = RIM[i - 1], [c, d] = RIM[i]; return b + (d - b) * (x - a) / (c - a); };
    for (let i = 0; i < q.count; i++) {
      const x = Math.abs(q.getX(i)), row = i / n | 0;
      q.setXYZ(i, q.getX(i) - top.x, (row ? rim(x) - (row > 1 ? 4 : 0) : 194) - top.y, slope(x, 14, 34, 17, -4));
    }
    mesh(g, mArt, helm).userData.rim = n; }
  sheet(torso, mArt, -14, -36, 43, 66, 100);
  const hem = mesh(new T.PlaneGeometry(156.5, 72, 1, 18).translate(.25, 36, 0), mArt, G);
  // A base não é uma peça solta: a cintura segue o tronco e o pé fica no chão, com a passagem suave entre os dois.
  // Assim a arte continua inteira quando ele se abaixa ou se inclina, sem linha de corte.
  const restWaist = torso.matrixWorld.clone().invert(), waist = { value: new T.Matrix4() };
  const follows = m => { const f = m.clone(); f.onBeforeCompile = sh => { sh.uniforms.waist = waist;
    sh.vertexShader = 'uniform mat4 waist;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      { vec4 at = modelMatrix * vec4(transformed, 1.); float w = smoothstep(4., 62., at.y);
        transformed = (inverse(modelMatrix) * vec4(mix(at.xyz, (waist * at).xyz, w), 1.)).xyz; }
      #include <project_vertex>`); }; return f; };
  const mBase = follows(mArt), mBaseOpen = follows(mOpen);
  // O forro fica inteiramente por dentro do rodapé e da aba de cintura na projeção da câmera.
  mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x*.82,10+y*.75)),32),follows(steel),G);
  mesh(new T.CylinderGeometry(25,29,21,24),steel,torso,0,-1,-14);
  for (const A of arms) {
    const L = A.side < 0;
    sheet(A.hand, mGlove, -2, L ? -78.5 : 31, L ? -36 : 78.5, 160, 194);
    sheet(A.fore, mGlove, -.5, L ? -78.5 : 43, L ? -43 : 78.5, 97, 162);
    sheet(A.sh, mArm, 0, L ? -58 : 28, L ? -28 : 60, 95, 153, x => slope(x, 37, 45, 20.6, 7.2)); // a ombreira acompanha a frente do tronco e recua até a ponta
    sheet(A.sh, mArm, 0, L ? -28 : 16, L ? -16 : 28, 123, 147, () => 20.6); // e o canto dela junto ao pescoço, acima do peito aberto
    sheet(A.sh, mHollow, 0, L ? -58 : 17, L ? -17 : 60, 95, 153);
    sheet(torso, mArt, -10, L ? -58 : 28, L ? -28 : 60, 86, 112); // o pano da cintura, atrás do braço
  }
  G.updateMatrixWorld(true);
  const tmpV = new T.Vector3(), m4 = new T.Matrix4(), q4 = new T.Quaternion(), one = new T.Vector3(1, 1, 1);
  const front = v => { const k = dist / (dist - v.z); v.x *= k; v.y = cy + (v.y - cy) * k; return v; }; // onde a câmera vê o ponto: parado, o modelo é a própria arte
  G.traverse(o => {
    if (!o.isMesh || (o.material !== mArt && o.material !== mOpen && o.material !== mArm && o.material !== mGlove && o.material !== mHollow)) return;
    o.geometry = o.geometry.clone();
    const pos = o.geometry.attributes.position, uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      front(tmpV.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld));
      uv[i * 2] = (tmpV.x + 78.5) / ART_W; uv[i * 2 + 1] = tmpV.y / ART_H;
    }
    if (o.userData.rim) uv.copyWithin(o.userData.rim * 4, o.userData.rim * 2, o.userData.rim * 4);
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
        uv[i * 2] = tmpV.x / ARM_W + .5; uv[i * 2 + 1] = 1 + (tmpV.y - ARM_TOP) / ARM_H;
        if (o.userData.tube) { uv[i * 2] = .5 + pos.getX(i) / 50; uv[i * 2 + 1] = .66 + pos.getY(i) / 100; }
      }
      o.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    });
  }

  // Reused pose slots. Every key corresponds to a state already emitted by the fight.
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
  const lerp = (a,b,t) => a+(b-a)*t;
  const slots = [
    new Float32Array(8), new Float32Array(8), new Float32Array(8)
  ];
  const [desired, current, from] = slots;
  const UP_L=0, UP_R=1, SW_L=2, SW_R=3, PITCH=4, TILT=5, CROUCH=6, LEAN=7;
  function rest(p) {
    p.fill(0);p[UP_L]=REST;p[UP_R]=REST;
  }
  rest(current);
  const S = { phase:-1, mode:'', effect:'', start:0, phase2At:-1, lastTick:-1,
    rendered:false, boss:null, power:0, shape:0, socket:-1, open:0 };
  const empty=[];

  function wave(age) {
    if(age<-20||age>31)return 0;
    if(age<-5)return .58*ease((age+20)/15);
    if(age<0)return .58-.33*ease((age+5)/5);
    if(age<5)return 1-age*.095;
    return .52*(1-ease((age-5)/26));
  }
  function slam(p,i,prep,hit) {
    p[i] = lerp(lerp(REST,1.39,prep),.81,hit);
    p[i+2] = lerp(-.18*prep,Math.PI-.28,hit);
  }
  function state(b) {
    const p=desired, t=b.clock, effect=b.effect, direction=b.direction||1;
    const warning=b.mode==='warning', attack=b.mode==='attack';
    const side=direction<0?UP_L:UP_R;
    rest(p);
    S.power=0;S.shape=0;S.socket=-1;
    S.open=b.phase===2?ease((b.tick-S.phase2At)/24):0;
    if(b.done) { p[CROUCH]=10;p[TILT]=.12;return 25; }
    if(b.phase===2&&b.pitsOpen()){
      const {side:pullSide,slide,exert}=b.burdenPull();
      p[LEAN]=pullSide*.047*slide;
      p[CROUCH]=2*exert;
      p[UP_L]-=.12*exert;p[UP_R]-=.12*exert;
      if(exert>.07){S.power=exert*.55;S.shape=3;S.socket=pullSide<0?UP_L:UP_R;}
    }
    if(!warning&&!attack)return 25;
    const preparation=warning?ease((b.tick-S.start)/Math.max(1,(effect==='fury'?46:b.spec.warning[b.phase])-4)):1;
    if(effect==='sweep'){
      let i=side, age=-20;
      if(attack){
        for(const w of b.sweepWaves||empty){
          if(t-w.at<-20)break;
          i=w.side<0?UP_L:UP_R;age=t-w.at;
        }
      }
      const swing=attack?ease(age/7)*(1-ease((age-34)/16)):0;
      p[i]=REST+.64*preparation-.28*swing;p[i+2]=-.16*preparation+2.03*swing;
      p[CROUCH]=5*swing;p[LEAN]=(i===UP_L?.078:-.078)*swing;
      S.shape=1;S.socket=i;S.power=warning?preparation*.52:wave(age);
      return warning?11:4;
    }
    if(effect==='fall'||effect==='fury'){
      const fury=effect==='fury';
      let age=-20, d=1e4, i=side;
      const lanes=b.lanes;
      if(attack&&lanes)for(const lane of lanes){
        const a=t-lane.impact;
        if(Math.abs(a)<d){ d=Math.abs(a); age=a;i=lane.x<b.x?UP_L:UP_R; }
      }
      const recoil=attack?ease((age+8)/8)*(1-ease((age-3)/17)):0;
      slam(p,UP_L,fury&&i!==UP_L?preparation*.27:preparation,recoil*(fury&&i!==UP_L?.13:1));
      slam(p,UP_R,fury&&i!==UP_R?preparation*.27:preparation,recoil*(fury&&i!==UP_R?.13:1));
      p[CROUCH]=13*recoil-3*preparation;p[TILT]=recoil*.085;
      S.power=warning?preparation*.5:wave(age);S.shape=fury?2:0;S.socket=fury?i:-1;
      return attack?4:11;
    }
    if(effect==='portals'){
      let power=0;
      if(attack&&b.lanes)for(const lane of b.lanes)power=Math.max(power,wave(t-lane.delay-30));
      const reach=preparation*(.45+.55*power);
      p[UP_L]=REST-.43*reach;p[UP_R]=REST-.29*reach;
      p[SW_L]=-.41*reach;p[SW_R]=-.26*reach;p[LEAN]-=.025*direction*reach;
      S.power=warning?preparation*.38:power;S.shape=4;
      return 7;
    }
    return 12;
  }

  function step(b) {
    if(b!==S.boss||b.tick<S.lastTick){
      S.boss=b;S.phase=-1;S.start=b.tick;S.phase2At=-1;
      rest(current);S.rendered=false;
    }
    if(b.phase!==S.phase||b.mode!==S.mode||b.effect!==S.effect){
      S.phase=b.phase;S.mode=b.mode;S.effect=b.effect;S.start=b.tick;from.set(current);
    }
    if(b.phase===2&&S.phase2At<0)S.phase2At=b.tick;
    if(b.phase!==2)S.phase2At=-1;
    const blend=ease((b.tick-S.start)/state(b));
    // A fixed clasp leaves only a short arc for the corresponding wrist.
    if(b.phase===0)for(let i=0;i<2;i++)if(b.clamps[i].hp){
      desired[i]=lerp(REST,desired[i],.24);
      desired[i+2]*=.18;
      desired[CROUCH]*=.65;
      desired[LEAN]*=.65;
    }
    for(let i=0;i<current.length;i++)current[i]=lerp(from[i],desired[i],blend);
  }

  const wrist=[new T.Vector3(),new T.Vector3()];
  const chainStart=new T.Vector3(), chainEnd=new T.Vector3(), chainPoint=new T.Vector3();
  const anchorLinkSize=new T.Vector3();
  const chainRot=new T.Euler();
  function apply(b) {
    const tk = b.tick, ts = tk / 60, p = current, breath = Math.sin(ts * 1.6);
    body.position.y = Math.round(breath * 1.5) - p[CROUCH];
    torso.rotation.z = p[LEAN]; torso.rotation.x = breath * .01 + p[TILT];
    helm.rotation.x = breath * .02;
    for(let i=0;i<arms.length;i++){
      const A=arms[i];
      const up = p[i] + Math.sin(ts * 1.6 + .4) * .02;
      A.upper.rotation.z = A.side * up;
      A.fore.rotation.z = -A.side * p[i+2] - A.side * up;
      A.sh.rotation.x = breath * .02 + p[PITCH];
      // Quando ele fecha as mãos junto ao elmo, os antebraços vêm para a frente dele.
      const near = ease(Math.min(REST - p[i], -p[i+2]) / .11);
      A.fore.position.z = 34 * near;
      // Com o braço dobrado o céu enche a dobra; quando ele abre, recolhe para dentro do cotovelo.
      const s = A.side, q = A.space.geometry.attributes.position, a = A.upper.rotation.z, f = a + A.fore.rotation.z;
      const ex = 40 * Math.sin(a), ey = -40 * Math.cos(a), at = (x, y) => [ex + x * Math.cos(f) - y * Math.sin(f), ey + x * Math.sin(f) + y * Math.cos(f)];
      const E = at(0, 6), F = at(-s * 12, 46), P = [s * 12, 14], k = 1 - ease((Math.hypot(F[0] - P[0], F[1] - P[1]) - 12) / 16);
      A.space.visible = k > .01;
      [E, F, P].forEach((v, j) => q.setXYZ(j, E[0] + (v[0] - E[0]) * k, E[1] + (v[1] - E[1]) * k, -22));
      q.needsUpdate = true;
    }
    // Fase 3: a placa se partiu, as metades recolhem e fica o peito vazio (o núcleo é o do jogo, por cima).
    const open = S.open;
    skirt.material = hem.material = open > .5 ? mBaseOpen : mBase;   // a ponta de baixo do rasgo desce pela saia da torre
    for (const c of chest) { const k = Math.min(1, open * 1.4); c.hinge.position.x = c.s * (30 + k * 10); c.hinge.position.z = 23 - k * 29; c.hinge.rotation.y=-c.s*k*.61; c.hinge.visible = k < .98; }
    coreLight.position.set(0, 64 + 34 + body.position.y, 50);
    coreLight.intensity = open * (5000 + Math.sin(ts * 9) * 1200) * (b.done ? 0 : 1);
    motes.visible = open > .3 && !b.done;
    if(motes.visible) for(let i=0;i<moteState.length;i++){
      const m=moteState[i];
      const travel=(tk*m.s*.43+i*7)%35;
      const r=5+((m.r-travel+35)%35), angle=m.a+tk*.034;
      m4.makeTranslation(Math.cos(angle)*r,34+Math.sin(angle)*r*.8,26); motes.setMatrixAt(i, m4);
    }
    if(motes.visible)motes.instanceMatrix.needsUpdate=true;
    const hurt = Math.max(0, b.flash || 0) / 11, em = .42 + hurt * .9;
    mArt.emissive.setRGB(em, em, em + .04); mOpen.emissive.copy(mArt.emissive); mArm.emissive.copy(mArt.emissive); mHollow.emissive.copy(mArt.emissive); mGlove.emissive.copy(mArt.emissive); mBase.emissive.copy(mArt.emissive); mBaseOpen.emissive.copy(mArt.emissive); mUpper.emissive.copy(mArt.emissive);
    mGold.emissive.setRGB(hurt * .9, hurt * .8, hurt);
    // Correntes: das mãos até as presilhas, frouxas como no jogo quando a fenda está aberta.
    G.updateMatrixWorld(true);
    waist.value.multiplyMatrices(torso.matrixWorld, restWaist);
    for(let i=0;i<arms.length;i++)wrist[i].setFromMatrixPosition(arms[i].hand.matrixWorld);
    for (const c of chains) {
      const cl=b.clamps?.[c.s<0?0:1];
      c.links.visible = !cl || !b.looseChain?.(cl);
      if(!c.links.visible) continue;
      chainStart.copy(wrist[c.s<0?0:1]);
      chainStart.y+=6;
      // The wall-mounted jaw is on a plane behind the arms and breastplate.
      const far=(dist+40)/dist; // compensa a perspectiva: a ponta cai no centro da presilha
      chainEnd.set((cl ? cl.x-b.x : c.s*122)*far,cy+((cl ? b.y-cl.y : 58)-cy)*far,-40);
      const n=c.links.count, angle=Math.atan2(chainEnd.y-chainStart.y,chainEnd.x-chainStart.x);
      const sag=18+Math.sin(ts*1.3+c.s)*3;
      for(let i=0;i<n;i++){
        const k=i/(n-1);
        chainPoint.copy(chainStart).lerp(chainEnd,k);
        chainPoint.y-=Math.sin(k*Math.PI)*sag;
        chainRot.set(0,i%2?Math.PI/2:0,angle);
        q4.setFromEuler(chainRot);
        anchorLinkSize.setScalar(1-.32*ease((k-.52)/.48));
        m4.compose(chainPoint,q4,anchorLinkSize);
        c.links.setMatrixAt(i,m4);
      }
      c.links.instanceMatrix.needsUpdate = true;
    }
  }

  // Acabamento na placa de vídeo, sem ler pixels de volta: a pintura passa inteira, sem reduzir as cores,
  // e só os braços ganham sombra de contato onde passam na frente do corpo.
  const post = new T.Scene(), postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { src: { value: rt.texture }, depth: { value: rt.depthTexture },
      ink: { value: new T.Vector3(.07, .055, .13) },
      near: { value: cam.near }, far: { value: cam.far } },
    depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      precision highp float; uniform sampler2D src; uniform sampler2D depth;
      uniform vec3 ink; uniform float near; uniform float far;
      const ivec2 SZ = ivec2(${W*FINO}, ${H*FINO});
      vec3 toSrgb(vec3 v){ return mix(v * 12.92, 1.055 * pow(max(vec3(0.0001), v), vec3(1. / 2.4)) - .055, step(.0031308, v)); }
      vec4 snapAt(ivec2 p){
        if (p.x < 0 || p.y < 0 || p.x >= SZ.x || p.y >= SZ.y) return vec4(0.);
        vec4 c = texelFetch(src, p, 0); if (c.a < .5) return vec4(0.);
        return vec4(toSrgb(clamp(c.rgb, 0., 1.)), 1.);
      }
      float zAt(ivec2 p){
        if (p.x < 0 || p.y < 0 || p.x >= SZ.x || p.y >= SZ.y) return far;
        float z = texelFetch(depth, p, 0).r * 2. - 1.;
        return 2. * near * far / (far + near - z * (far - near));
      }
      // Contorno seletivo: a sombra de contato acompanha a profundidade real das placas; a silhueta não ganha pixels.
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy);
        vec4 c = snapAt(p);
        if (c.a == 0. || texelFetch(src, p, 0).a > .95) { gl_FragColor = c; return; }   // só pixels de braço
        float z = zAt(p), jump = 0.;
        ivec2 behind = p;
        ivec2 o4[4]; o4[0] = ivec2(-3, 0); o4[1] = ivec2(3, 0); o4[2] = ivec2(0, 3); o4[3] = ivec2(0, -3);
        for (int i = 0; i < 4; i++) {
          ivec2 q = p + o4[i];
          if (q.x < 0 || q.y < 0 || q.x >= SZ.x || q.y >= SZ.y || texelFetch(src, q, 0).a < .5) continue;
          float separation = zAt(q) - z;
          if (separation > jump) { jump = separation; behind = q; }
        }
        if (jump > 6.) {
          vec3 neighbor = snapAt(behind).rgb;
          float sameFinish = 1. - smoothstep(.14, .32, length(c.rgb - neighbor));
          vec3 joint = mix(c.rgb, neighbor, sameFinish * .25);
          c.rgb = mix(joint, ink, mix(.17, .54, smoothstep(6., 34., jump)));
        }
        gl_FragColor = c;
      }`,
  })));
  // Relevo para a luz da cena HD-2D: normal (xy) e profundidade do mesmo quadro.
  const reliefScene = new T.Scene();
  reliefScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { depth: { value: rt.depthTexture }, near: { value: cam.near }, far: { value: cam.far }, dist: { value: dist } },
    depthTest: false, depthWrite: false,
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      precision highp float; uniform sampler2D depth; uniform float near, far, dist;
      float zAt(ivec2 p){ float z = texelFetch(depth, clamp(p, ivec2(0), ivec2(${W*FINO-1}, ${H*FINO-1})), 0).r * 2. - 1.; return dist - 2. * near * far / (far + near - z * (far - near)); }
      float slope(float a, float c, float b){ float l = c - a, r = b - c; return abs(l) < abs(r) ? l : r; }
      void main(){
        ivec2 p = ivec2(gl_FragCoord.xy); float z = zAt(p);
        float dx = slope(zAt(p - ivec2(4,0)), z, zAt(p + ivec2(4,0))), dy = slope(zAt(p - ivec2(0,4)), z, zAt(p + ivec2(0,4)));
        vec3 n = normalize(vec3(-clamp(vec2(dx, dy), -2.5, 2.5), 1.));
        gl_FragColor = vec4(n.xy * .5 + .5, clamp((z + 64.) / 128., 0., 1.), 1.);
      }`,
  })));
  let reliefStale = true, colorStale = true;
  R.color = () => { if (!colorStale) return; gl.setRenderTarget(null); gl.render(post, postCam); colorStale = false; };
  R.relief = arena => {
    if (!reliefStale) return;
    gl.setRenderTarget(null);
    gl.render(reliefScene, postCam); arena.upload(gl.domElement, 'relief');
    colorStale = true; R.color(); arena.upload(gl.domElement, 'color');
    reliefStale = false;
  };
  const ms = { gl: 0, total:0, calls:0, triangles:0 };
  function render() {
    const t0 = performance.now();
    gl.info.reset();
    gl.setRenderTarget(rt);gl.render(scene,cam);
    gl.setRenderTarget(null);
    reliefStale = true; colorStale = true;
    if (!window.FFHD2D?.arena?.live) R.color(); // na arena HD-2D a cor é desenhada uma vez só, em R.relief
    ms.gl = performance.now() - t0;
    ms.calls=gl.info.render.calls;ms.triangles=gl.info.render.triangles;
  }

  R.canvas = gl.domElement;
  R.update = (b) => {
    if(gpu.isContextLost())throw new Error('WebGL context lost');
    if(b===S.boss&&b.tick===S.lastTick&&b.phase===S.phase&&S.rendered)return;
    const start=performance.now();
    const change=b.phase!==S.phase||b.mode!==S.mode||b.effect!==S.effect||b!==S.boss||!!b.flash;
    step(b);S.lastTick=b.tick;
    // A pose anda a 60 por segundo; o modelo é redesenhado a 30, menos na troca de golpe e quando ele é atingido.
    if(S.rendered&&!change&&b.tick-S.drawnTick===1)return;
    apply(b);render();S.rendered=true;S.drawnTick=b.tick;ms.total=performance.now()-start;
  };
  R.ready = true;
  window.__n3dStatus = 'preview';
  window.__n3d = { S, render, ms, canvas: gl.domElement, update: R.update, color: () => R.color() };
}
