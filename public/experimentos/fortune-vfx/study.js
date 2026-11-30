import * as THREE from './vendor/three.module.js';

const canvas = document.querySelector('canvas');
const output = document.querySelector('output');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
const quality = document.querySelector('#quality');
function resolution() {
  const scale = Number(quality.value);
  renderer.setSize(400 * scale, 225 * scale, false);
}
resolution();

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
const shaderResponse = await fetch('anime.glsl?v=2');
if (!shaderResponse.ok) throw new Error('Shader unavailable');
const fragmentShader = await shaderResponse.text();
const material = new THREE.ShaderMaterial({
  uniforms: {
    sceneImage: {value: river}, waterMask: {value: mask},
    time: {value: 0}, mode: {value: 0}, enabled: {value: true}, quiet: {value: false}
  },
  vertexShader: `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
  `,
  fragmentShader
});
const scene = new THREE.Scene();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
quad.frustumCulled = false;
scene.add(quad);
const camera = new THREE.Camera();

const toggle = document.querySelector('#effect');
const pause = document.querySelector('#pause');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let start = performance.now();
let frozenAt = null;
let sampleStart = start;
let frames = 0;

function draw(now) {
  material.uniforms.quiet.value = reduceMotion.matches;
  material.uniforms.time.value = reduceMotion.matches ? 0.61 : Math.max(0, ((frozenAt ?? now) - start) / 1000);
  renderer.render(scene, camera);
}

function tick(now) {
  draw(now);
  frames++;
  if (now - sampleStart >= 1000) {
    output.value = Math.round(frames * 1000 / (now - sampleStart)) + ` fps · ${canvas.width} × ${canvas.height}`;
    frames = 0;
    sampleStart = now;
  }
}

function syncPlayback() {
  const still = frozenAt !== null || reduceMotion.matches;
  renderer.setAnimationLoop(still ? null : tick);
  if (still) {
    draw(performance.now());
    output.value = (frozenAt !== null ? 'Pausado' : 'Movimento reduzido') + ` · ${canvas.width} × ${canvas.height}`;
  } else {
    frames = 0;
    sampleStart = performance.now();
  }
}

function replay() {
  start = frozenAt ?? performance.now();
  draw(performance.now());
}

toggle.onchange = () => { material.uniforms.enabled.value = toggle.checked; draw(performance.now()); };
quality.onchange = () => { resolution(); syncPlayback(); };
pause.onclick = () => {
  const now = performance.now();
  if (frozenAt === null) frozenAt = now;
  else { start += now - frozenAt; frozenAt = null; }
  pause.textContent = frozenAt === null ? 'Pausar' : 'Continuar';
  syncPlayback();
};
document.querySelector('#replay').onclick = replay;
document.querySelectorAll('[data-effect]').forEach(button => {
  button.onclick = () => {
    const mode = Number(button.dataset.effect);
    material.uniforms.mode.value = mode;
    material.uniforms.sceneImage.value = pictures[mode];
    for (const candidate of document.querySelectorAll('[data-effect]')) {
      candidate.setAttribute('aria-pressed', String(candidate === button));
    }
    replay();
  };
});
reduceMotion.addEventListener('change', syncPlayback);
syncPlayback();
