import * as T from '../guardians/three.module.min.js';

let codixelReady;
function loadCodixel() {
  if (globalThis.P) return Promise.resolve(globalThis.P);
  if (!codixelReady) {
    codixelReady = new Promise((resolve, reject) => {
      const src = new URL('./codixel-pixel.js', import.meta.url).href;
      const existing = Array.from(document.scripts).find(script => script.src === src);
      const script = existing || document.createElement('script');
      script.addEventListener('load', () => resolve(globalThis.P), {once: true});
      script.addEventListener('error', reject, {once: true});
      if (!existing) {
        script.src = src;
        document.head.appendChild(script);
      }
    });
  }
  return codixelReady;
}

// Arte com o dobro de pixels: a de 1x continua dando as medidas, a de 2x dá a textura.
const DOBRO = new Set(['hydra-motion', 'jor-neck', 'dwynara', 'dvernara', 'aelvara', 'fiadhra', 'morghara',
  'past', 'past-front', 'present', 'present-side', 'future', 'future-front', 'crown', 'base', 'glass-empty',
  'cary-cap', 'cary-plinth', 'cary-cradle', 'cary-broken']);
// Cada imagem é pedida uma vez só; o mapa vizinho já a deixa pronta (preloadArt) antes de o jogador entrar no santuário.
const pending = new Map();
function loadImage(path) {
  if (!pending.has(path)) {
    const img = new Image();
    img.src = new URL('../guardians/' + path + '.webp' + (path.startsWith('4x/') ? '?v=2' : ''), import.meta.url).href;
    pending.set(path, img.decode().then(() => img, error => { pending.delete(path); throw error; }));
  }
  return pending.get(path);
}
export function preloadArt(art, fourfold) {
  for (const name of art) loadArt(name, fourfold.includes(name)).catch(() => {});
}
async function loadArt(name, quad) {
  const folder = quad ? '4x/' : DOBRO.has(name) ? '2x/' : '';
  const [own, fine] = await Promise.all([loadImage(name).catch(error => { if (!quad) throw error; return null; }), folder ? loadImage(folder + name).catch(() => null) : null]);
  const img = own || fine;
  if (!img) throw Error('arte ausente: ' + name);
  return [name, img, fine, quad && fine ? 4 : 2];
}

function paletteTexture(P, entries, accents) {
  const strip = document.createElement('canvas');
  // Give each material equal space in the palette. Each atlas contributes one representative region.
  strip.width = 96;
  strip.height = entries.length * 96;
  const ctx = strip.getContext('2d', {willReadFrequently: true});
  ctx.imageSmoothingEnabled = false;
  const atlasFrame = {
    'hydra-motion': [0, 0, 196, 190],
    'cary-broken': [0, 0, 192, 160]
  };
  entries.forEach(([name, base, fine, times], index) => {
    const img = fine || base;
    const frame = atlasFrame[name] ? atlasFrame[name].map(n => fine ? n * times : n) : [0, 0, img.naturalWidth, img.naturalHeight];
    const scale = Math.min(96 / frame[2], 96 / frame[3]);
    const w = Math.round(frame[2] * scale), h = Math.round(frame[3] * scale);
    ctx.drawImage(img, ...frame, Math.floor((96 - w) / 2), index * 96, w, h);
  });
  const pixels = ctx.getImageData(0, 0, strip.width, strip.height);
  const buffer = new P.Buf(strip.width, strip.height);
  buffer.px.set(new Uint32Array(pixels.data.buffer));
  const palette = P.quantize(buffer, 64).palette.concat(accents);
  const colors = new Uint32Array(32768);
  for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
    const color = palette[P.nearest(palette, [r * 8 + 4, g * 8 + 4, b * 8 + 4])];
    colors[(r << 10) | (g << 5) | b] = P.rgb(...color);
  }
  const texture = new T.DataTexture(new Uint8Array(colors.buffer), 1024, 32);
  texture.needsUpdate = true;
  let darkest = palette[0];
  for (const color of palette) {
    if (color[0] + color[1] + color[2] < darkest[0] + darkest[1] + darkest[2]) darkest = color;
  }
  return {texture, ink: new T.Vector3(...darkest.map(value => value / 255))};
}

const pixelShader = `
  uniform sampler2D source, lut, depth;
  uniform vec3 ink;
  uniform ivec2 size;

  vec4 samplePixel(ivec2 p) {
    if (any(lessThan(p, ivec2(0))) || any(greaterThanEqual(p, size))) return vec4(0.);
    return texelFetch(source, p, 0);
  }
  vec3 srgb(vec3 v) {
    v = clamp(v, 0., 1.);
    return mix(v * 12.92, 1.055 * pow(v, vec3(1. / 2.4)) - .055, step(.0031308, v));
  }
  vec4 snap(vec4 c) {
    if (c.a < .1) return vec4(0.);
    #ifdef DENSE
      return vec4(srgb(c.rgb), c.a);
    #else
      ivec3 q = ivec3(floor(srgb(c.rgb) * 255. + .5)) >> 3;
      return vec4(mix(texelFetch(lut, ivec2(q.g * 32 + q.b, q.r), 0).rgb, srgb(c.rgb), .32), c.a);
    #endif
  }
  bool same(vec4 a, vec4 b) {
    return a.a > 0. && b.a > 0. && distance(a.rgb, b.rgb) < .002;
  }
  void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    vec4 color = snap(samplePixel(p));
    // Silhueta suavizada: o degrau vazio entre dois pixels cheios ganha meia cobertura, e a quina
    // cheia perde um pouco. Só a borda muda; o miolo continua em pixels inteiros.
    vec4 l = snap(samplePixel(p + ivec2(-1,0))), r = snap(samplePixel(p + ivec2(1,0)));
    vec4 d = snap(samplePixel(p + ivec2(0,-1))), u = snap(samplePixel(p + ivec2(0,1)));
    bool fl = l.a > 0., fr = r.a > 0., fd = d.a > 0., fu = u.a > 0.;
    if (color.a == 0.) {
      if (fl != fr && fd != fu) {
        vec3 edge = ((fl ? l.rgb : r.rgb) + (fd ? d.rgb : u.rgb)) * .5;
        gl_FragColor = vec4(edge * .42, .42);
      } else gl_FragColor = vec4(0.);
      return;
    }
    float coverage = fl != fr && fd != fu ? .66 : 1.;
    float depthStep = 0.;
    #ifdef DENSE
    // Arte em 4x: o detalhe de um pixel é desenho, não ruído. Só as peças articuladas olham a profundidade.
    if (!fl && !fr && !fd && !fu) { gl_FragColor = vec4(0.); return; }
    if (color.a > .87 && color.a < .93) {
      float z = texelFetch(depth, p, 0).r;
      if (fl) depthStep = max(depthStep, texelFetch(depth, p + ivec2(-1,0), 0).r - z);
      if (fr) depthStep = max(depthStep, texelFetch(depth, p + ivec2(1,0), 0).r - z);
      if (fd) depthStep = max(depthStep, texelFetch(depth, p + ivec2(0,-1), 0).r - z);
      if (fu) depthStep = max(depthStep, texelFetch(depth, p + ivec2(0,1), 0).r - z);
    }
    #else
    ivec2 offsets[4] = ivec2[4](ivec2(-1,0), ivec2(1,0), ivec2(0,-1), ivec2(0,1));
    vec4 neighbors[4];
    int count = 0;
    bool repeat = false;
    float z = texelFetch(depth, p, 0).r;
    for (int i = 0; i < 4; i++) {
      ivec2 q = p + offsets[i];
      vec4 raw = samplePixel(q);
      neighbors[i] = snap(raw);
      if (neighbors[i].a == 0.) continue;
      count++;
      repeat = repeat || same(color, neighbors[i]);
      depthStep = max(depthStep, texelFetch(depth, q, 0).r - z);
    }
    if (count == 0) { gl_FragColor = vec4(0.); return; }
    if (!repeat) {
      for (int i = 0; i < 4; i++) {
        ivec2 offset = ivec2((i & 1) == 0 ? -1 : 1, (i & 2) == 0 ? -1 : 1);
        repeat = repeat || same(color, snap(samplePixel(p + offset)));
      }
    }
    if (!repeat) {
      int best = 0;
      vec3 replacement = color.rgb;
      for (int i = 0; i < 4; i++) {
        int votes = 0;
        for (int j = 0; j < 4; j++) if (same(neighbors[i], neighbors[j])) votes++;
        if (votes > best) { best = votes; replacement = neighbors[i].rgb; }
      }
      if (distance(replacement, color.rgb) <= 60. / 255.) color.rgb = replacement;
    }
    #endif
    // Only articulated parts mark their alpha with .9. The rest keep their painted outline.
    if (color.a > .87 && color.a < .93) {
      if (depthStep * 280. > 6.) color.rgb = ink;
      color.a = 1.;
    }
    color.a *= coverage;
    gl_FragColor = vec4(color.rgb * color.a, color.a);
  }
`;

// `outline`: a cor do contorno, já medida. Em 4x a tabela de cores não entra no desenho, então nem a paleta é calculada.
export async function createPixelStage({width, height, baseline, art, accents = [], fourfold = [], outline}) {
  const density = fourfold.length ? 4 : 2, direct = density === 4 && outline;
  const [P, entries] = await Promise.all([direct ? null : loadCodixel(), Promise.all(art.map(name => loadArt(name, fourfold.includes(name))))]);
  const images = Object.fromEntries(entries);
  const fines = Object.fromEntries(entries.map(([name,, fine]) => [name, fine]));
  // A arte em 4x traz a própria largura; as outras continuam medindo pela de 1x.
  const sizes = Object.fromEntries(entries.map(([name, img, fine, times]) => [name, times === 4
    ? {width: fine.naturalWidth / 4, height: fine.naturalHeight / 4} : {width: img.naturalWidth, height: img.naturalHeight}]));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha: true, antialias: false, preserveDrawingBuffer: true});
  if (!context?.getExtension('EXT_color_buffer_float')) return null;

  const gl = new T.WebGLRenderer({canvas, context, alpha: true, antialias: false, preserveDrawingBuffer: true});
  const pixelsW=width*density,pixelsH=height*density;
  gl.setPixelRatio(density);
  gl.setSize(width, height, false);
  gl.setClearColor(0, 0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-width / 2, width / 2, height - baseline, -baseline, 1, 281);
  camera.position.z = 161;

  const ambient = new T.HemisphereLight(0xf9f4ff, 0x806280, 1.35);
  const key = new T.DirectionalLight(0xffe2bc, 1.15);
  key.position.set(-120, 190, 170);
  const rim = new T.DirectionalLight(0x9bb2ff, .72);
  rim.position.set(145, 50, -75);
  scene.add(ambient, key, rim);

  const {texture: lut, ink} = direct ? {texture: new T.DataTexture(new Uint8Array(4), 1, 1), ink: new T.Vector3(...outline.map(v => v / 255))} : paletteTexture(P, entries, accents);
  const target = new T.WebGLRenderTarget(pixelsW, pixelsH, {
    type: T.HalfFloatType,
    magFilter: T.NearestFilter,
    minFilter: T.NearestFilter,
    depthTexture: new T.DepthTexture(pixelsW, pixelsH)
  });
  gl.setRenderTarget(target);
  const complete = context.checkFramebufferStatus(context.FRAMEBUFFER) === context.FRAMEBUFFER_COMPLETE;
  gl.setRenderTarget(null);
  if (!complete) {
    lut.dispose();
    target.dispose();
    gl.dispose();
    return null;
  }
  const post = new T.Scene();
  const postCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: {
      source: {value: target.texture},
      lut: {value: lut},
      depth: {value: target.depthTexture},
      ink: {value: ink},
      size: {value: new T.Vector2(pixelsW, pixelsH)}
    },
    defines: density === 4 ? {DENSE: 1} : {},
    depthTest: false,
    depthWrite: false,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: pixelShader
  }));
  post.add(quad);
  // Relevo para a luz da cena HD-2D: normal (xy) e profundidade, lidas do mesmo quadro já renderizado.
  const relief = new T.Scene();
  const reliefQuad = new T.Mesh(quad.geometry, new T.ShaderMaterial({
    uniforms: {depth: {value: target.depthTexture}, size: {value: new T.Vector2(pixelsW, pixelsH)}},
    depthTest: false, depthWrite: false,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D depth; uniform ivec2 size;
      float zAt(ivec2 p) { return 160. - texelFetch(depth, clamp(p, ivec2(0), size - 1), 0).r * 280.; }
      float slope(float a, float c, float b) { float l = c - a, r = b - c; return abs(l) < abs(r) ? l : r; }
      void main() {
        ivec2 p = ivec2(gl_FragCoord.xy); float z = zAt(p);
        float dx = slope(zAt(p - ivec2(${density},0)), z, zAt(p + ivec2(${density},0))), dy = slope(zAt(p - ivec2(0,${density})), z, zAt(p + ivec2(0,${density})));
        vec3 n = normalize(vec3(-clamp(vec2(dx, dy), -2.5, 2.5), 1.));
        gl_FragColor = vec4(n.xy * .5 + .5, clamp((z + 64.) / 128., 0., 1.), 1.);
      }`
  }));
  relief.add(reliefQuad);

  const textures = new Map();
  function texture(name, frame) {
    const id = frame ? name + ':' + frame.join(',') : name;
    if (!textures.has(id)) {
      const fine = fines[name];
      let source = fine || images[name];
      if (frame) {
        const times = fine ? (fourfold.includes(name) ? 4 : 2) : 1, [sx, sy, w, h] = frame.map(n => n * times);
        const crop = document.createElement('canvas');
        crop.width = w;
        crop.height = h;
        crop.getContext('2d').drawImage(source, sx, sy, w, h, 0, 0, w, h);
        source = crop;
      }
      const map = new T.Texture(fine ? source : window.FFGuardians.detailArt(source));
      map.colorSpace = T.SRGBColorSpace;
      map.magFilter = map.minFilter = fourfold.includes(name) ? T.LinearFilter : T.NearestFilter;
      map.generateMipmaps = false;
      map.needsUpdate = true;
      textures.set(id, map);
    }
    return textures.get(id);
  }

  // Peça desenhada na hora (metades de uma estátua partida): entra como textura própria.
  function painted(source) {
    const map = new T.CanvasTexture(source);
    map.colorSpace = T.SRGBColorSpace;
    map.minFilter = map.magFilter = T.LinearFilter;
    map.generateMipmaps = false;
    textures.set(source, map);
    return map;
  }

  function projected(name, {width: w, height: h, depth = 5, bevel = 2, frame, geometry, seam = false, source} = {}) {
    w ??= frame ? frame[2] : sizes[name].width;
    h ??= frame ? frame[3] : sizes[name].height;
    const map = source ? painted(source) : texture(name, frame);
    if (!geometry) {
      const shape = new T.Shape([[-w/2, 0], [w/2, 0], [w/2, h], [-w/2, h]]
        .map(([x, y]) => new T.Vector2(x, y)));
      geometry = new T.ExtrudeGeometry(shape, {
        depth, bevelThickness: bevel, bevelSize: bevel,
        bevelSegments: 2, bevelEnabled: bevel > 0
      });
      geometry.translate(0, 0, -depth / 2);
    }
    const positions = geometry.getAttribute('position');
    const uv = new Float32Array(positions.count * 2);
    for (let vertex = 0; vertex < positions.count; vertex++) {
      uv[vertex * 2] = positions.getX(vertex) / w + .5;
      uv[vertex * 2 + 1] = positions.getY(vertex) / h;
    }
    geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const material = new T.MeshLambertMaterial({
      map, emissiveMap: map, emissive: new T.Color(.36, .36, .39), alphaTest: .50,
      side: T.DoubleSide, opacity: seam ? .9 : 1, blending: seam ? T.NoBlending : T.NormalBlending
    });
    return new T.Mesh(geometry, material);
  }

  let lastFrame, reliefFrame, disposed = false;
  function paint(ctx, x, y, frameKey) {
    if (disposed || context.isContextLost()) return false;
    const arena = window.FFHD2D?.arena, owned = arena?.owns(ctx);
    if (frameKey === undefined || frameKey !== lastFrame) {
      gl.setRenderTarget(target);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      if (!owned) gl.render(post, postCamera); // na arena HD-2D a cor é desenhada uma vez só, logo abaixo
      lastFrame = frameKey;
      reliefFrame = undefined;
    }
    if (owned) {
      if (reliefFrame === undefined || reliefFrame !== frameKey) {
        gl.render(relief, postCamera);
        arena.upload(canvas, 'relief');
        gl.render(post, postCamera);
        arena.upload(canvas, 'color');
        reliefFrame = frameKey;
      }
      return arena.body(ctx, canvas, Math.round(x - width / 2), Math.round(y - height + baseline), width, height);
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas, Math.round(x - width / 2), Math.round(y - height + baseline),width,height);
    ctx.restore();
    return true;
  }

  // Compila os shaders em paralelo e sobe as texturas uma a uma: o primeiro quadro do Guardião não trava o jogo.
  async function ready() {
    gl.setRenderTarget(target);
    const jobs = [gl.compileAsync(scene, camera)];
    gl.setRenderTarget(null);
    jobs.push(gl.compileAsync(post, postCamera), gl.compileAsync(relief, postCamera));
    for (const map of [...textures.values()]) {
      await new Promise(done => setTimeout(done));
      if (disposed) return;
      gl.initTexture(map);
    }
    await Promise.all(jobs);
  }

  function dispose() {
    disposed = true;
    scene.traverse(object => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
      else object.material?.dispose();
    });
    for (const map of textures.values()) map.dispose();
    lut.dispose();
    target.dispose();
    quad.geometry.dispose();
    quad.material.dispose();
    reliefQuad.material.dispose();
    gl.dispose();
  }

  return {T, scene, images, fines, sizes, texture, projected, paint, ready, dispose};
}
