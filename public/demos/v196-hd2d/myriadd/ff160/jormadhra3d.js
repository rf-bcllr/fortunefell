import { createPixelStage, preloadArt } from './codixel-stage.js?v=200';

const MASKS = ['dwynara', 'dvernara', 'aelvara', 'fiadhra', 'morghara'];
const BODY_WIDTH = 196;
const BODY_HEIGHT = 190;
const ARC_SAMPLES = 36;
const FLANK_SWITCH = .20;
const VINE_LENGTH = 240, VINE_HEIGHT = 40, VINE_POSES = 4;
const gestures = [
  { yaw: .76, dip: .18, coil: 33, bank: .22, breath: .042 },
  { yaw: .38, dip: .08, coil: 23, bank: .11, breath: .034 },
  { yaw: .32, dip: -.20, coil: 41, bank: .21, breath: .056 },
  { yaw: .54, dip: .14, coil: 30, bank: .25, breath: .053 },
  { yaw: .86, dip: .23, coil: 44, bank: .28, breath: .046 }
];
// A máscara em 2x gira em relevo em todos os ângulos; a casca antiga (atlas de 240 px) só para comparação.
const useBakedMask = new URLSearchParams(location.search).has('casca');

function ghostMaterial(material) {
  const spectral = {value: 0};
  material.onBeforeCompile = shader => {
    shader.uniforms.spectral = spectral;
    shader.fragmentShader = 'uniform float spectral;\n' + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', `
      #include <alphatest_fragment>
      // Keep the mask's painted contours through the palette pass.
      // The spectral pose uses translucent pixels rather than holes in the surface.
      if (spectral > 0.5) diffuseColor.a = 0.61;
    `);
  };
  return spectral;
}

function smooth(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function poseFor(head, boss) {
  const form = gestures[head.i];
  const phase = head.frozen ? head.poseTick : boss.tick;
  const still = Math.sin(phase * form.breath + head.i * 1.8);
  const warning = head.state === 'warn' ? smooth(1 - head.time / boss.spec.warning) : 0;
  const strike = head.state === 'strike' ? smooth(1 - head.time / boss.spec.lunge) : 0;
  const recoil = head.state === 'recover' ? smooth(head.time / 36) : 0;
  const docking = head.state === 'moving' ? smooth(1 - head.time / boss.spec.rotate) : 0;
  const impulse = strike + recoil * (head.lunge ? .70 : .35);
  return { still, warning, strike, recoil, docking, impulse, form };
}

async function loadBakedMask(T, name) {
  const meshUrl = new URL('./' + name + '-malha.json?v=164', import.meta.url);
  const response = await fetch(meshUrl);
  if (!response.ok) throw Error(name + ': ' + response.status);
  const data = await response.json();
  const map = await new T.TextureLoader().loadAsync(new URL('./' + name + '-atlas.png?v=164', import.meta.url).href);
  map.colorSpace = T.SRGBColorSpace;
  map.minFilter = map.magFilter = T.NearestFilter;
  map.generateMipmaps = false;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(data.positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(data.uv, 2));
  // Base color already has its highlights and shadows. Keep it unlit before Codixel.
  const material = new T.MeshBasicMaterial({map, opacity: .9, blending: T.NoBlending});
  const mesh = new T.Mesh(geometry, material);
  mesh.userData.spectral = ghostMaterial(material);
  return mesh;
}

function bump(value) {
  return Math.exp(-value * value);
}

function relief(T, width, height, columns, rows, depthAt) {
  const geometry = new T.PlaneGeometry(width, height, columns, rows);
  geometry.translate(0, height / 2, 0);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    positions.setZ(i, depthAt(positions.getX(i), positions.getY(i)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function coilRelief(x, y, centerX, centerY, radiusX, radiusY) {
  return bump((Math.hypot((x - centerX) / radiusX, (y - centerY) / radiusY) - .84) / .39);
}

function makeRibbon(T, material) {
  const geometry = new T.BufferGeometry(), count = (ARC_SAMPLES + 1) * 2, faces = [];
  const live = size => new T.BufferAttribute(new Float32Array(count * size), size).setUsage(T.DynamicDrawUsage);
  for (let i = 0; i < ARC_SAMPLES; i++) faces.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  geometry.setAttribute('position', live(3));
  geometry.setAttribute('uv', live(2));
  geometry.setAttribute('normal', new T.BufferAttribute(new Float32Array(Array.from({ length: count }, () => [0, 0, 1]).flat()), 3));
  geometry.setIndex(faces);
  const ribbon = new T.Mesh(geometry, material);
  ribbon.frustumCulled = false;
  return ribbon;
}

export async function makeJormadhraModel() {
  const stage = await createPixelStage({
    width: 440, height: 238, baseline: 8,
    art: ['hydra-motion', 'jor-cipo', ...MASKS],
    fourfold: ['hydra-motion', 'jor-cipo', ...MASKS],
    outline: [2, 1, 0],
    accents: [[44,27,38],[79,42,31],[114,64,40],[152,83,42],[184,107,42]]
  });
  if (!stage) return null;
  const { T, scene, images, texture, projected, paint } = stage;
  const bodyFrames = Array.from({ length: 18 }, (_, frame) => [
    frame % 6 * BODY_WIDTH, Math.floor(frame / 6) * BODY_HEIGHT, BODY_WIDTH, BODY_HEIGHT
  ]);
  const skins = bodyFrames.map(frame => texture('hydra-motion', frame));
  const body = projected('hydra-motion', {
    frame: bodyFrames[0],
    geometry: relief(T, BODY_WIDTH, BODY_HEIGHT, 34, 38, (x, y) =>
      4 + 20 * coilRelief(x, y, -42, 47, 53, 33) +
      15 * coilRelief(x, y, 39, 42, 54, 30) +
      19 * bump((x - 8 * Math.sin(y * .035)) / 24) * bump((y - 116) / 60)
    )
  });
  const bodyVertices = body.geometry.getAttribute('position');
  bodyVertices.setUsage(T.DynamicDrawUsage);
  body.frustumCulled = false;
  const bodyRest = bodyVertices.array.slice();
  scene.add(body);

  const baked = MASKS.map(() => null);
  let disposed = false;
  // The front projection is available immediately while the individually baked shells load.
  if (useBakedMask) MASKS.forEach((name, index) => {
    loadBakedMask(T, name).then(mesh => {
      if (disposed) {
        mesh.geometry.dispose();
        mesh.material.map.dispose();
        mesh.material.dispose();
        return;
      }
      baked[index] = mesh;
      mesh.visible = false;
      scene.add(mesh);
      previousFrameKey = undefined;
    }).catch(() => {});
  });

  // Pescoços: três fitas de casca soltas, desenhadas em quatro poses, que acompanha a curva.
  // A faixa corre da máscara para o corpo na sua escala real: o pescoço curto só mostra menos cipó.
  const vineSkins = Array.from({ length: VINE_POSES }, (_, pose) => texture('jor-cipo', [0, pose * VINE_HEIGHT, VINE_LENGTH, VINE_HEIGHT]));
  // Pescoço mais longo que o desenho: o cipó continua espelhado, sem emenda e sem esticar.
  vineSkins.forEach(skin => { skin.wrapS = T.MirroredRepeatWrapping; });
  const vineMaterials = MASKS.map(() => new T.MeshLambertMaterial({
    map: vineSkins[0], emissiveMap: vineSkins[0], emissive: new T.Color(.62,.60,.60),
    side: T.DoubleSide, alphaTest: .5
  }));
  const tubes = MASKS.map((_, index) => {
    const tube = makeRibbon(T, vineMaterials[index]);
    scene.add(tube);
    return tube;
  });

  const masks = MASKS.map(name => {
    const { naturalWidth: w, naturalHeight: h } = images[name];
    const mask = projected(name, {
      seam: true,
      geometry: relief(T, w, h, 12, 13, (x, y) =>
        5 + 9 * bump(x / (w * .29)) * bump((y - h * .61) / (h * .32))
      )
    });
    mask.userData.spectral = ghostMaterial(mask.material);
    scene.add(mask);
    return { mesh: mask, pixelOffset: w % 2 / 2 };
  });

  const path = Array.from({ length: ARC_SAMPLES + 1 }, () => new T.Vector3());
  const lengths = new Float32Array(path.length);
  const neckPivot = new T.Vector3();
  let previousFrameKey, drawnTick, drawnRest;
  const seen = MASKS.map(() => [0, 0]);

  function neck(head, centerX, groundY, seated, pose, boss) {
    const startX = head.rootX - centerX;
    const startY = groundY - head.rootY;
    const endX = head.chinX - centerX;
    const endY = groundY - head.chinY;
    const dx = endX - startX;
    const dy = endY - startY;
    const side = Math.sign(dx) || 1;
    const {still, warning, strike, recoil, docking, form} = pose;
    const stretch = Math.min(1, Math.hypot(dx, dy) / 184);
    const loose = seated ? 0 : (1 - docking * .83) * (1 - strike * .78);
    const sag = Math.min(40, 18 + Math.abs(dx) * .20) * (1 - stretch * .54);
    const leadX = startX + dx * .33 + side * (15 - warning * form.coil + recoil * 13) * loose;
    const leadY = startY + dy * .33 + (-sag + warning * 32 + recoil * 17) * loose;
    const chinX = startX + dx * .67 + side * (12 + still * 8 + warning * 26) * (1 - stretch * .58) * loose;
    const chinY = startY + dy * .67 + (-Math.min(32, 14 + Math.abs(dy) * .21) - warning * 40) * loose;
    lengths[0] = 0;
    for (let i = 0; i < path.length; i++) {
      const t = i / ARC_SAMPLES;
      const s = 1 - t;
      path[i].set(
        s * s * s * startX + 3 * s * s * t * leadX + 3 * s * t * t * chinX + t * t * t * endX,
        s * s * s * startY + 3 * s * s * t * leadY + 3 * s * t * t * chinY + t * t * t * endY,
        -12 + (head.i - 2) * 4 * Math.sin(t * Math.PI / 2) + 33 * t ** 3 +
          (6 * still + warning * 7 - strike * 8) * Math.sin(Math.PI * t)
      );
      if (i) lengths[i] = lengths[i - 1] + path[i].distanceTo(path[i - 1]);
    }

    const tube = tubes[head.i];
    tube.visible = !seated;
    if (seated) return;
    const pose4 = Math.floor((head.frozen ? head.poseTick : boss.tick) / 9 + head.i * 1.7) % VINE_POSES;
    tube.material.map = tube.material.emissiveMap = vineSkins[pose4];
    tube.material.color.setScalar(head.tangible ? 1 : .86);
    const vertices = tube.geometry.getAttribute('position'), uv = tube.geometry.getAttribute('uv');
    const length = lengths[ARC_SAMPLES], offset = (head.i * 37) % 60 / VINE_LENGTH;
    for (let i = 0; i < path.length; i++) {
      const prev = path[Math.max(0, i - 1)], after = path[Math.min(ARC_SAMPLES, i + 1)];
      const angle = Math.atan2(after.y - prev.y, after.x - prev.x) + Math.PI / 2;
      const half = VINE_HEIGHT / 2, u = (length - lengths[i]) / VINE_LENGTH + offset;
      for (let j = 0; j < 2; j++) {
        const across = j ? half : -half;
        vertices.setXYZ(i * 2 + j, path[i].x + Math.cos(angle) * across, path[i].y + Math.sin(angle) * across, path[i].z);
        uv.setXY(i * 2 + j, u, j);
      }
    }
    vertices.needsUpdate = uv.needsUpdate = true;
  }

  return {
    draw(ctx, { x, y, boss, socketX, socketY, heads }) {
      // Cover the viewport even if the moving body is clipped and a lunge enters from outside.
      const centerX = Math.round(ctx.canvas.width / (2 * ctx.getTransform().a));
      const frame = Math.floor(boss.stride) % bodyFrames.length;
      const key = `${boss.tick}|${x}|${y}|${centerX}|${frame}`;
      // Calmo, o modelo é refeito a 30 por segundo. Bote, golpe, vento, câmera andando ou máscara ligeira: a 60.
      const rest = `${x}|${y}|${centerX}|${frame}|${boss.facing}|${heads.map(head => head.i + head.state + head.tangible).join()}`;
      if (boss.tick - drawnTick === 1 && rest === drawnRest && !(boss.windStrength?.() > 0) && heads.every(head =>
        head.state !== 'warn' && head.state !== 'strike' && !(head.hit > 0) && Math.hypot(head.x - seen[head.i][0], head.y - seen[head.i][1]) < 1.5))
        return paint(ctx, centerX, y, previousFrameKey);
      if (key !== previousFrameKey) {
        body.position.set(x - centerX, 0, 0);
        body.scale.x = -boss.facing;
        const turn = Math.sin((boss.turn || 0) / 16 * Math.PI);
        const cadence = boss.stride * Math.PI / 9;
        const bracing = heads.reduce((strongest, head) => Math.max(strongest,
          head.lunge && head.state === 'warn' ? smooth(1 - head.time / boss.spec.warning) : 0), 0);
        const spin = boss.windStrength?.() || 0;
        const twist = spin * .31 * Math.sin(boss.wind * .36);
        body.rotation.y = .058 * Math.sin(cadence) + (.14 * turn + .046 * bracing) * boss.facing + twist;
        body.material.map = body.material.emissiveMap = skins[frame];
        for (let i = 0; i < bodyVertices.count; i++) {
          const sx = bodyRest[i * 3], sy = bodyRest[i * 3 + 1], sz = bodyRest[i * 3 + 2];
          const weight = smooth(sy / 28);
          const ripple = Math.sin(cadence * 2 - sx * .044 + sy * .027);
          const flank = bump((sy - 42) / 31);
          const trunk = bump((sy - 130) / 57);
          bodyVertices.setXYZ(i, sx + weight * (trunk * Math.sin(cadence + sy * .018) * 4 - bracing * trunk * 4),
            sy + weight * (flank * ripple * 2.4 - bracing * trunk * 4),
            sz + weight * (flank * ripple * 4 + trunk * turn * 6 + flank * spin * Math.sin(boss.wind * .4 - sx * .03) * 7));
        }
        bodyVertices.needsUpdate = true;
        body.geometry.computeVertexNormals();
        baked.forEach(mesh => { if (mesh) mesh.visible = false; });
        masks.forEach(({mesh}) => { mesh.visible = false; });
        tubes.forEach(tube => { tube.visible = false; });
        for (const head of heads) {
          const {mesh: mask, pixelOffset} = masks[head.i];
          const seated = head.state === 'center' && Math.hypot(head.x - socketX, head.y - socketY) < 7;
          const pose = poseFor(head, boss);
          neck(head, centerX, y, seated, pose, boss);
          const direction = Math.sign(head.x - head.rootX) || boss.facing;
          const { form, impulse, strike, warning, docking } = pose;
          const yoked = seated ? 0 : 1 - docking;
          // De perfil, girar muito esconderia justamente o rosto que encara Idhrí.
          const giro = head.i >= 2 ? .3 : 1;
          const yaw = yoked * (direction * (warning * -.34 + impulse * form.yaw) * giro + pose.still * .12);
          const pitch = yoked * (warning * -.14 + impulse * form.dip);
          const roll = yoked * direction * (warning * form.bank - strike * .24);
          const shell = baked[head.i];
          const atBakedAngle = shell && Math.abs(yaw) > FLANK_SWITCH;
          const visible = atBakedAngle ? shell : mask;
          visible.userData.spectral.value = Number(!head.tangible);
          const color = visible.material.color;
          if (head.tangible) color.setScalar(atBakedAngle && head.hit > 5 ? 1.7 : 1);
          else color.setRGB(.52,.67,.87);
          visible.visible = true;
          visible.position.set(Math.round(head.x) + pixelOffset - centerX, y - Math.round(head.y) - 19, seated ? 44 : 27 + head.i);
          visible.scale.x = head.olha || 1; // máscaras de perfil encaram Idhrí
          visible.rotation.set(pitch, yaw, roll, 'YXZ');
          // Turn about the center of the mask so the carved chin stays on its neck.
          const pivot = neckPivot.set(0, images[MASKS[head.i]].naturalHeight / 2, 0);
          visible.position.add(pivot).sub(pivot.applyEuler(visible.rotation));
          mask.material.emissiveIntensity = head.tangible ? (head.hit > 5 ? 1.46 : 1.13) : .65;
        }
        previousFrameKey = key; drawnTick = boss.tick; drawnRest = rest;
        for (const head of heads) { seen[head.i][0] = head.x; seen[head.i][1] = head.y; }
      }
      return paint(ctx, centerX, y, key);
    },
    dispose() {
      disposed = true;
      baked.forEach(mesh => mesh?.material.map.dispose());
      stage.dispose();
    }
  };
}

if (!new URLSearchParams(location.search).has('sem3d')) {
  makeJormadhraModel.preload = () => preloadArt(['hydra-motion', 'jor-cipo', ...MASKS], ['hydra-motion', 'jor-cipo', ...MASKS]);
  window.FFGuardians?.setJormadhraModel(makeJormadhraModel);
}
