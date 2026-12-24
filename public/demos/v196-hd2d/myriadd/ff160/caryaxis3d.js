import {createPixelStage} from './codixel-stage.js?v=197';

const STATUES = ['past', 'past-front', 'present', 'present-side', 'future', 'future-front'];
const BROKEN_ROWS = ['past', 'present', 'present-side', 'future', 'crown', 'glass-empty', 'past-front', 'future-front'];
const STONE = ['base', 'crown', 'cary-cap', 'cary-plinth', 'cary-cradle', ...STATUES];
const ART = [...STONE, 'glass-empty', 'cary-fill', 'cary-stream', 'cary-broken'];
const SUPPORT_HEIGHT = 158;
const CROWN_BOTTOM = 166;
const GLASS_AXIS = 101;
const TAU = Math.PI * 2;

// UVs are projected along z. Shaping the relief in z keeps the exact source
// silhouette at rest, including the caryatids' full registered height.
function relief(T, width, height, depth, surface) {
  const shape = new T.BoxGeometry(width, height, depth, 12, 12, 1);
  shape.translate(0, height / 2, 0);
  const vertices = shape.getAttribute('position');
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i) / (width / 2);
    const y = vertices.getY(i) / height;
    vertices.setZ(i, vertices.getZ(i) + surface(x, y));
  }
  shape.computeVertexNormals();
  return shape;
}

function glassVolume(T) {
  const profile = [
    [0, -64], [16, -62], [27, -55], [34, -42], [32, -31], [23, -17],
    [8, -6], [4, 0], [8, 6], [23, 17], [32, 31], [34, 42],
    [27, 55], [16, 62], [0, 64]
  ].map(([r, y]) => new T.Vector2(r, y));
  const shape = new T.LatheGeometry(profile, 24);
  shape.scale(1, 1, .4);
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec3 glassNormal;
      varying float height;
      void main(){
        glassNormal=normalize(normalMatrix*normal);
        height=position.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }
    `,
    fragmentShader: `
      varying vec3 glassNormal;
      varying float height;
      void main(){
        vec3 n=normalize(glassNormal);
        float rim=pow(1.0-abs(n.z),2.1);
        float glint=pow(max(0.0,dot(n,normalize(vec3(-0.75,0.35,0.56)))),13.0);
        float shade=0.5+0.5*sin(height*0.057+1.2);
        vec3 tint=mix(vec3(0.26,0.14,0.46),vec3(0.65,0.48,0.82),glint*0.68+rim*0.32);
        gl_FragColor=vec4(tint,min(0.48,0.09+rim*0.22+glint*0.22+shade*0.035));
      }
    `
  });
  return new T.Mesh(shape, material);
}

export async function makeCaryaxisModel() {
  const stage = await createPixelStage({
    width: 300, height: 252, baseline: 6, art: ART, fourfold: STATUES,
    // Iris and glint sampled from the original, opaque Future portrait.
    accents: [[162, 102, 203], [211, 159, 237], [255, 243, 208], [255, 211, 147]]
  });
  if (!stage) return null;
  const {T, scene, images, fines, sizes, projected, texture} = stage;

  const stoneShape = (name, depth, surface) => {
    const {width, height} = sizes[name];
    const geometry = relief(T, width, height, depth, surface);
    return projected(name, {geometry, depth, bevel: 0});
  };
  const plinthSurface = (x,y) => Math.sqrt(Math.max(0, 1-x*x)) * (3 + y*5);
  const archSurface = (x,y) => (1-x*x) * (5 + 5*Math.sin(Math.PI*y));
  const statueSurface = (x,y) => (1-x*x) * (6 + 3 * Math.sin(TAU*y));
  const base = stoneShape('base', 12, plinthSurface);
  const crown = stoneShape('crown', 8, archSurface);
  const lowerCradle = stoneShape('cary-cradle', 5, plinthSurface);
  const upperCradle = stoneShape('cary-cradle', 5, plinthSurface);
  scene.add(base, crown, lowerCradle, upperCradle);
  base.position.set(0, -1, -54);
  crown.position.set(0, CROWN_BOTTOM, 9);
  lowerCradle.position.set(0, 22, 17);
  upperCradle.position.set(0, 162, 17);

  const glass = new T.Group();
  scene.add(glass);
  const rim = projected('glass-empty', {depth: 2, bevel: 0});
  rim.position.set(0, -71, 10);
  const volume = glassVolume(T);
  volume.position.z = -10;
  glass.add(rim, volume);

  const sand = new T.Group();
  sand.position.z = -1;
  glass.add(sand);
  const fillFrames = Array.from({length: 41}, (_,i) =>
    texture('cary-fill', [i % 8 * 76, Math.floor(i / 8) * 112, 76, 112]));
  const streamFrames = Array.from({length: 12}, (_,i) => texture('cary-stream', [i * 12, 0, 12, 106]));
  // The sand is an animated texture inside the modeled volume. Its unlit
  // material preserves the original grain colors and partial transparency.
  const sandMesh = (width, height, map) => new T.Mesh(new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({map, transparent: true, depthWrite: false}));
  const fill = sandMesh(76, 112, fillFrames[0]);
  const stream = sandMesh(12, 106, streamFrames[0]);
  stream.position.set(0, -1, 1);
  sand.add(fill, stream);
  volume.renderOrder = 3;
  fill.renderOrder = 4;
  stream.renderOrder = 5;

  const forms = [
    ['past', 'past-front'],
    ['present', 'present-side'],
    ['future', 'future-front']
  ].map(names => {
    const group = new T.Group();
    const models = Object.fromEntries(names.map(name => [name, stoneShape(name, 8, statueSurface)]));
    const foot = stoneShape('cary-plinth', 5, plinthSurface);
    const cap = stoneShape('cary-cap', 5, plinthSurface);
    foot.position.set(0, -4, 7);
    cap.position.set(0, SUPPORT_HEIGHT - 5, 7);
    group.add(foot, cap, ...Object.values(models));
    scene.add(group);
    return {group, models};
  });

  // A estátua em 4x se parte pela mesma linha de quebra que a folha de cacos já tinha.
  function brokenHalf(name, row, half) {
    const {naturalWidth: w, naturalHeight: h} = images[name], art = fines[name];
    const probe = document.createElement('canvas');
    probe.width = w; probe.height = h;
    const read = probe.getContext('2d', {willReadFrequently: true});
    read.drawImage(images['cary-broken'], Math.floor((192 - w) / 2), row * 168 + Math.floor((168 - h) / 2), w, h, 0, 0, w, h);
    const alpha = read.getImageData(0, 0, w, h).data;
    const piece = document.createElement('canvas');
    piece.width = art.naturalWidth; piece.height = art.naturalHeight;
    const pen = piece.getContext('2d'), side = half ? piece.width : 0;
    const line = new Path2D();
    for (let y = 0; y < h; y += 2) {
      let edge = -1;
      for (let x = 0; x < w; x++) if (alpha[(y * w + x) * 4 + 3] > 127) edge = x + 1;
      line.lineTo((edge - w / 2) * 4 + piece.width / 2, y ? y * 4 : -4);
    }
    const area = new Path2D(line);
    area.lineTo(side, piece.height + 4); area.lineTo(side, -4); area.closePath();
    pen.save(); pen.clip(area); pen.drawImage(art, 0, 0); pen.restore();
    pen.globalCompositeOperation = 'source-atop';
    pen.strokeStyle = '#31223c'; pen.lineWidth = 7; pen.stroke(line);
    return piece;
  }

  const fragments = Object.fromEntries(BROKEN_ROWS.map((name, row) => {
    const {naturalWidth: w, naturalHeight: h} = images[name];
    return [name, [0,1].map(half => {
      const frame = [half * 192 + Math.floor((192 - w) / 2), row * 168 + Math.floor((168 - h) / 2), w, h];
      const pivot = new T.Group();
      const part = STATUES.includes(name)
        ? projected(name, {source: brokenHalf(name, row, half), depth: 4, bevel: 1, seam: true})
        : projected('cary-broken', {width: w, height: h, frame, depth: 4, bevel: 1, seam: true});
      part.position.y = -h / 2;
      pivot.add(part);
      scene.add(pivot);
      return pivot;
    })];
  }));
  const shardGroups = Object.values(fragments).flat();

  function scatter(name, x, y, z, side, spread, tilt, fall, mirror = false) {
    const pieces = fragments[name];
    for (let i=0; i<pieces.length; i++) {
      const piece=pieces[i], direction=i===0?-1:1;
      piece.visible = true;
      piece.scale.x = mirror ? -1 : 1;
      piece.position.set(x + direction * spread * fall, y - direction * fall * 11, z);
      piece.rotation.set(side * fall * .36, direction * fall * .44, tilt - side * direction * fall * .56);
    }
  }

  function strewn(part, i, boss, fall, drop = 0) {
    const side = i === 1 ? (boss.phase === 2 ? 1 : -1) : Math.sign(part.offset) || 1;
    scatter(part.art, part.offset + side*fall*(35+i*9), SUPPORT_HEIGHT/2 - part.bottom - 82*fall - drop,
      (part.depth ?? 0) * 26 + i, side, 14, -side * fall * 1.31, fall, part.mirror);
  }

  function drawCollapse({boss, collapse}) {
    const {old, back, fall, rewind} = collapse;
    if (!old) return false;
    crown.visible = lowerCradle.visible = upperCradle.visible = glass.visible = false;
    for (const {group} of forms) group.visible = false;

    // Na volta, o que não regressa afunda; o que já tinha caído antes brota do chão e se reergue.
    const stays = part => back && back.some(other => other && other.art === part.art);
    old.forEach((part, i) => {
      if (!part || (rewind > 0 && stays(part)) || rewind >= .6) return;
      strewn(part, i, boss, 1 - (1 - fall) * (rewind ? 0 : 1), rewind * 190);
    });
    if (rewind > 0) back.forEach((part, i) => {
      if (!part) return;
      const fallen = old.some(other => other && other.art === part.art);
      strewn(part, i, boss, fall, fallen ? 0 : 95 * Math.max(0, 1 - rewind / .55) ** 2);
    });
    scatter('crown', 13*fall, CROWN_BOTTOM+25-129*fall, 8, 1, 28, -fall * .84, fall);
    scatter('glass-empty', -30*fall, GLASS_AXIS-101*fall, 3, -1, 16, fall * 1.17, fall);
    return true;
  }

  function drawAssembly(data) {
    const {boss, parts, rise, turn, hit, caryHitLight, orbit} = data;
    crown.visible = lowerCradle.visible = upperCradle.visible = glass.visible = true;
    glass.position.y = GLASS_AXIS + rise;
    glass.rotation.z = -(boss.flip*Math.PI + turn);
    glass.rotation.y = boss.invert ? .14*Math.sin(turn) : 0;
    sand.rotation.z = -boss.flip*Math.PI;
    fill.material.map = fillFrames[Math.round(Math.min(1, Math.max(0, data.fill)) * 40)];
    stream.material.map = streamFrames[(boss.tick >> 2) % 12];
    stream.visible = data.fill > .012 && !boss.invert;
    // Anticipate the invert in the lower bulb, flash on release, and settle during recovery.
    const lastGrains = boss.invert ? 0 : Math.max(0, 1 - boss.remaining / 72);
    const turnFlash = Math.max(0, (boss.invert - 45) / 9);
    rim.material.emissiveIntensity = 1 + lastGrains * .24 + turnFlash * .38;
    fill.material.color.setScalar(1 + lastGrains * .30);

    for (const {group} of forms) group.visible = false;
    for (const part of parts) {
      const {group, models} = forms[part.i];
      const front = part.depth > .3;
      group.visible = true;
      group.position.set(part.offset, -part.bottom, front ? 34 + part.depth*5 : -26 + part.depth*10);
      const yaw = orbit ? -.12 * part.offset / 63 : .066 * Math.sign(-part.offset);
      group.rotation.y = yaw + (boss.invert ? .08*Math.sin(turn) : 0);
      for (const name in models) models[name].visible = name === part.art;
      const model = models[part.art];
      model.scale.x = part.mirror ? -1 : 1;
      // Flash only the struck sculpture. Its relief, texture and shading stay intact.
      const pulse = caryHitLight(hit[part.i]);
      model.material.emissive.setRGB(.36 + 5.4*pulse, .36 + 4.5*pulse, .39 + 2.7*pulse);
      group.rotation.x = -.043*pulse;
    }
  }

  let poseKey;
  return {
    draw(ctx, data) {
      const {tick, orbitClock, reset, invert, flip, phase} = data.boss;
      const key = `${tick}/${orbitClock}/${reset}/${invert}/${flip}/${phase}/${data.hit.join()}/${data.supports.join()}`;
      if (key === poseKey) return stage.paint(ctx, data.x, data.y, key);
      for (const shard of shardGroups) shard.visible = false;
      if (data.collapse) {
        if (!drawCollapse(data)) return false;
      } else {
        drawAssembly(data);
      }
      const painted = stage.paint(ctx, data.x, data.y, key);
      if (painted) poseKey = key;
      return painted;
    },
    dispose() { stage.dispose(); }
  };
}

if (!new URLSearchParams(location.search).has('sem3d')) {
  window.FFGuardians?.setCaryaxisPreview(makeCaryaxisModel);
}
