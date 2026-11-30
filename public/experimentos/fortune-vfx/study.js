import * as THREE from './vendor/three.module.js';

const canvas = document.querySelector('canvas');
const output = document.querySelector('output');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setSize(400, 225, false);

const loader = new THREE.TextureLoader();
const load = async (name) => {
  const texture = await loader.loadAsync('assets/' + name);
  texture.generateMipmaps = false;
  texture.minFilter = texture.magFilter = THREE.NearestFilter;
  return texture;
};
const [river, castle, shrine, mask] = await Promise.all(
  ['agua.webp', 'fogo.webp', 'magia.webp', 'agua-mask.png'].map(load)
);
const pictures = [river, castle, shrine];
const material = new THREE.ShaderMaterial({
  uniforms: {
    sceneImage: {value: river}, waterMask: {value: mask},
    time: {value: 0}, mode: {value: 0}, enabled: {value: true}
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
  `,
  fragmentShader: `
    uniform sampler2D sceneImage, waterMask;
    uniform float time;
    uniform int mode;
    uniform bool enabled;
    varying vec2 vUv;
    float random(float n) { return fract(sin(n * 19.713) * 14756.34); }

    vec3 pool(vec3 base, vec2 uv, vec2 p) {
      float mask = texture2D(waterMask, uv).r;
      if (mask < .5) return base;
      float phase = (p.y - 89.) * .55 + time * 2.9;
      float shift = floor(sin(phase) * 1.6 + .5);
      vec2 shifted = uv + vec2(shift / 400., 0.);
      vec3 rippled = texture2D(waterMask, shifted).r > .5
        ? texture2D(sceneImage, shifted).rgb : base;
      vec2 id = floor(p / vec2(23.,9.));
      float seed = random(id.x + 129. * id.y);
      float age = fract(time*.65 + seed);
      vec2 local = mod(p,vec2(23.,9.)) - vec2(11. + seed*3.,4.);
      float radius = length(local * vec2(1.,2.5));
      float crest = step(abs(radius-age*8.), .75) * (1.-age) * .42;
      return mix(rippled,vec3(.83,.96,.88),crest);
    }

    vec3 flame(vec3 base, vec2 p, vec2 root, float seed) {
      vec2 q = p-root;
      float rise = -q.y;
      float pivot = sin(time*10.+seed+rise*.35) * rise * .14;
      float contour = abs(q.x-pivot) / max(1.0, (12.0-rise)*.29);
      if (rise >= 0. && rise < 12. && contour < 1.) {
        if (contour < .35 && rise < 6.) return vec3(1.,.96,.72);
        if (contour < .7) return vec3(1.,.68,.24);
        return vec3(.91,.31,.11);
      }
      return mix(base,vec3(.99,.64,.22),max(0., 1.-length(q)/21.)*.13);
    }

    vec3 cyclone(vec3 base, vec2 p) {
      vec2 q = p-vec2(121.,101.);
      float r = length(q * vec2(1.,1.34));
      float theta = atan(q.y,q.x);
      float age = fract(time*.37);
      float twist = sin(theta*3. + r*.28 - time*7.);
      float ridge = step(.83,twist) * step(9.,r) * step(r,48.);
      float arrival = smoothstep(0.,.14,age) * (1.-smoothstep(.65,1.,age));
      float sparks = step(.92, random(floor(p.x)+521.*floor(p.y)+ floor(time*12.)))
        * step(.36,twist) * step(18.,r) * step(r,57.);
      vec3 sand = mix(vec3(.71,.34,.75),vec3(1.,.76,.91),step(.94,twist));
      return mix(base,sand,max(ridge*.85,sparks*.84)*arrival);
    }

    void main() {
      vec2 p = floor(vec2(vUv.x,1.-vUv.y)*vec2(400.,225.)) + .5;
      vec2 uv = vec2(p.x/400.,1.-p.y/225.);
      vec3 color = texture2D(sceneImage,uv).rgb;
      if (enabled) {
        if (mode == 0) color = pool(color,uv,p);
        if (mode == 1) {
          color = flame(color,p,vec2(17.,103.),1.0);
          color = flame(color,p,vec2(140.,145.),3.0);
          color = flame(color,p,vec2(282.,78.),2.0);
        }
        if (mode == 2) color = cyclone(color,p);
      }
      gl_FragColor = vec4(color,1.);
    }
  `
});
const scene = new THREE.Scene();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
quad.frustumCulled = false;
scene.add(quad);
const camera = new THREE.Camera();

const toggle = document.querySelector('#effect');
toggle.onchange = () => { material.uniforms.enabled.value = toggle.checked; };
document.querySelectorAll('[data-effect]').forEach(button => {
  button.onclick = () => {
    const mode = Number(button.dataset.effect);
    material.uniforms.mode.value = mode;
    material.uniforms.sceneImage.value = pictures[mode];
    for (const candidate of document.querySelectorAll('[data-effect]')) {
      candidate.setAttribute('aria-pressed', String(candidate === button));
    }
  };
});
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let sampleStart = performance.now();
let frames = 0;
renderer.setAnimationLoop(now => {
  material.uniforms.time.value = reduceMotion.matches ? 1.3 : now / 1000;
  renderer.render(scene, camera);
  frames++;
  if (now - sampleStart >= 1000) {
    output.value = Math.round(frames * 1000 / (now - sampleStart)) + ' fps · 400 × 225';
    frames = 0;
    sampleStart = now;
  }
});
