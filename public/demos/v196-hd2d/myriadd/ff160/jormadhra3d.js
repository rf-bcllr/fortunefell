import { createPixelStage } from './codixel-stage.js?v=197';

const MASKS = ['dwynara', 'dvernara', 'aelvara', 'fiadhra', 'morghara'];
const BODY_WIDTH = 196;
const BODY_HEIGHT = 190;
const LINK_SIZE = 26;
const LINK_SPACING = 10;
const MAX_LINKS = 60 * MASKS.length;
const ARC_SAMPLES = 36;
const FLANK_SWITCH = .20;
const RIBS = 8;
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

function makeTube(T, material) {
  const geometry = new T.BufferGeometry();
  const count = (ARC_SAMPLES + 1) * (RIBS + 1);
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage);
  const uv = new Float32Array(count * 2);
  const faces = [];
  for (let i = 0; i <= ARC_SAMPLES; i++) {
    for (let j = 0; j <= RIBS; j++) {
      const index = i * (RIBS + 1) + j;
      uv[index * 2] = i / ARC_SAMPLES;
      uv[index * 2 + 1] = j / RIBS;
      if (i < ARC_SAMPLES && j < RIBS) {
        const next = index + RIBS + 1;
        faces.push(index, index + 1, next, index + 1, next + 1, next);
      }
    }
  }
  geometry.setAttribute('position', positions);
  geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  const tube = new T.Mesh(geometry, material);
  tube.frustumCulled = false;
  return tube;
}

export async function makeJormadhraModel() {
  const stage = await createPixelStage({
    width: 440, height: 238, baseline: 8,
    art: ['hydra-motion', 'jor-neck', ...MASKS],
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

  const wood = new Uint8Array(64 * 8 * 4);
  const colors = [[63,34,37],[83,44,33],[111,58,34],[140,74,39],[166,91,42]];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 64; x++) {
      const ridge = Math.sin(x * .88 + y * .54) + .42 * Math.sin(x * 2.4 - y);
      const value = Math.max(0, Math.min(4, Math.round(2 + ridge)));
      wood.set([...colors[value],255], (y * 64 + x) * 4);
    }
  }
  const bark = new T.DataTexture(wood, 64, 8);
  bark.colorSpace = T.SRGBColorSpace;
  bark.needsUpdate = true;
  const neckMaterial = new T.MeshLambertMaterial({
    map: bark, side: T.DoubleSide,
    emissiveMap: bark, emissive: new T.Color(.23,.17,.17)
  });
  const tubes = MASKS.map(() => {
    const tube = makeTube(T, neckMaterial);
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

  const links = [7, 6, 5].map((radius, band) => {
    const link = projected('jor-neck', {
      seam: true,
      frame: [0, band * LINK_SIZE, LINK_SIZE, LINK_SIZE],
      geometry: relief(T, LINK_SIZE, LINK_SIZE, 8, 12, (x, y) => {
        const side = (y - LINK_SIZE / 2) / radius;
        return 1 + radius * Math.sqrt(Math.max(0, 1 - side * side)) * bump(x / 15);
      })
    });
    link.geometry.translate(0, -LINK_SIZE / 2, 0);
    const segments = new T.InstancedMesh(link.geometry, link.material, MAX_LINKS);
    segments.instanceMatrix.setUsage(T.DynamicDrawUsage);
    segments.frustumCulled = false;
    segments.count = 0;
    scene.add(segments);
    return segments;
  });

  const transform = new T.Object3D();
  const path = Array.from({ length: ARC_SAMPLES + 1 }, () => new T.Vector3());
  const lengths = new Float32Array(path.length);
  const last = new T.Vector3();
  const next = new T.Vector3();
  const neckPivot = new T.Vector3();
  let previousFrameKey;

  function neck(head, centerX, groundY, seated, pose) {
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
    const vertices = tube.geometry.getAttribute('position');
    for (let i = 0; i < path.length; i++) {
      const prev = path[Math.max(0, i - 1)], after = path[Math.min(ARC_SAMPLES, i + 1)];
      const angle = Math.atan2(after.y - prev.y, after.x - prev.x) + Math.PI / 2;
      const t = i / ARC_SAMPLES;
      const radius = (6.8 - t * 3.6) * (1 + .06 * Math.sin(t * 19 + still));
      for (let j = 0; j <= RIBS; j++) {
        const ring = j * 2 * Math.PI / RIBS;
        const side = Math.cos(ring) * radius;
        vertices.setXYZ(i * (RIBS + 1) + j, path[i].x + Math.cos(angle) * side,
          path[i].y + Math.sin(angle) * side, path[i].z + Math.sin(ring) * radius);
      }
    }
    vertices.needsUpdate = true;
    tube.geometry.computeVertexNormals();

    const length = lengths[ARC_SAMPLES];
    if (length < 1) return;
    const count = Math.min(60, Math.ceil(length / LINK_SPACING));
    last.copy(path[0]);
    let sample = 1;
    for (let i = 1; i <= count; i++) {
      const distance = length * i / count;
      while (sample < ARC_SAMPLES && lengths[sample] < distance) sample++;
      const span = lengths[sample] - lengths[sample - 1];
      next.lerpVectors(path[sample - 1], path[sample], span ? (distance - lengths[sample - 1]) / span : 1);
      const progress = (i - .5) / count;
      const band = progress < .36 ? 0 : progress < .74 ? 1 : 2;
      const mesh = links[band];
      transform.position.copy(last).lerp(next, .5);
      transform.rotation.set(.18 * Math.sin(progress * 8 + still), 0,
        Math.atan2(next.y - last.y, next.x - last.x), 'ZXY');
      transform.updateMatrix();
      mesh.setMatrixAt(mesh.count++, transform.matrix);
      last.copy(next);
    }
  }

  return {
    draw(ctx, { x, y, boss, socketX, socketY, heads }) {
      // Cover the viewport even if the moving body is clipped and a lunge enters from outside.
      const centerX = Math.round(ctx.canvas.width / (2 * ctx.getTransform().a));
      const frame = Math.floor(boss.stride) % bodyFrames.length;
      const key = `${boss.tick}|${x}|${y}|${centerX}|${frame}`;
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
        links.forEach(mesh => { mesh.count = 0; });
        for (const head of heads) {
          const {mesh: mask, pixelOffset} = masks[head.i];
          const seated = head.state === 'center' && Math.hypot(head.x - socketX, head.y - socketY) < 7;
          const pose = poseFor(head, boss);
          neck(head, centerX, y, seated, pose);
          const direction = Math.sign(head.x - head.rootX) || boss.facing;
          const { form, impulse, strike, warning, docking } = pose;
          const yoked = seated ? 0 : 1 - docking;
          const yaw = yoked * (direction * (warning * -.34 + impulse * form.yaw) * (head.i >= 2 ? .3 : 1) + pose.still * .12);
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
          visible.rotation.set(pitch, yaw, roll, 'YXZ');
          // Turn about the center of the mask so the carved chin stays on its neck.
          const pivot = neckPivot.set(0, images[MASKS[head.i]].naturalHeight / 2, 0);
          visible.position.add(pivot).sub(pivot.applyEuler(visible.rotation));
          mask.material.emissiveIntensity = head.tangible ? (head.hit > 5 ? 1.46 : 1.13) : .65;
        }
        for (const mesh of links) mesh.instanceMatrix.needsUpdate = mesh.count > 0;
        previousFrameKey = key;
      }
      return paint(ctx, centerX, y, key);
    },
    dispose() {
      disposed = true;
      baked.forEach(mesh => mesh?.material.map.dispose());
      bark.dispose();
      stage.dispose();
    }
  };
}

if (!new URLSearchParams(location.search).has('sem3d')) {
  window.FFGuardians?.setJormadhraModel(makeJormadhraModel);
}
