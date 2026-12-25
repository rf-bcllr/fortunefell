import {createPixelStage, preloadArt} from './codixel-stage.js?v=200';

const STATUES = ['past', 'past-front', 'present', 'present-side', 'future', 'future-front'];
const BROKEN_ROWS = ['past', 'present', 'present-side', 'future', 'crown', 'glass-empty', 'past-front', 'future-front'];
const STONE = ['base', 'crown', 'cary-cap', 'cary-plinth', 'cary-cradle', ...STATUES];
const FINE = [...STONE, 'glass-empty'];
const ART = [...FINE, 'cary-broken'];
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

// O vidro da peça antiga (fio lilás e crescente com brilho creme), liso e na frente da areia.
// O perfil é o vão interno da moldura dourada, medido de 2 em 2 unidades, com uma folga que entra por baixo do aro.
const GLASS_EDGE = [2.9, 2.9, 3, 3.2, 3.7, 4.5, 5.8, 8.3, 11.3, 14.3, 17.5, 20.3, 22.9, 25.5, 27.9, 29.8, 30.4, 30.5, 30.3, 29.8, 29, 27.9, 26.6, 24.7, 22.1, 19.1, 14.5, 7.8, 0];
function glassFace(T) {
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {edge: {value: GLASS_EDGE}, flash: {value: 0}},
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `
      varying vec2 p;
      uniform float edge[29];
      uniform float flash;
      float inside(vec2 q){
        float h=min(abs(q.y)*.5,27.999); int i=int(h);
        float a=edge[i], b=edge[i+1];
        return (mix(a,b,h-float(i))-abs(q.x))/sqrt(1.+(b-a)*(b-a)*.25);
      }
      void main(){
        float d=inside(p);
        if(d<0.) discard;
        // Um crescente por bojo, em cantos opostos, preso à moldura: gira junto com ela.
        float up=p.y<0. ? -1. : 1.;
        vec2 q=(p-vec2(0.,up*31.))*vec2(-up,up);
        float t=degrees(atan(q.y,q.x));            // 0 = lado, 90 = alto
        float arc=smoothstep(-4.,34.,t)*(1.-smoothstep(52.,82.,t))*step(9.,abs(p.y));
        float glint=smoothstep(12.,27.,t)*(1.-smoothstep(33.,48.,t))*step(9.,abs(p.y));
        float wall=1.-smoothstep(1.75,2.2,d);
        float w=1.35*arc, g=.62*glint;
        float crescent=step(.12,w)*(1.-smoothstep(w-.2,w+.2,abs(d-1.9)));
        float cream=step(.1,g)*(1.-smoothstep(g-.18,g+.18,abs(d-1.9)));
        float a=max(wall*.78,crescent*.92);
        vec3 color=mix(vec3(.70,.60,.88),vec3(.66,.42,.70),crescent);
        color=mix(color,vec3(1.,.90,.60),cream);
        a=max(max(a,cream),flash*.16);
        if(a<.02) discard;
        gl_FragColor=vec4(color,a);
      }`
  });
  return new T.Mesh(new T.PlaneGeometry(62, 112), material);
}

// Altura da areia em cada bojo, de vazio a cheio: os mesmos 41 níveis da folha antiga.
const SAND_TOP = [0, 14, 16, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 28, 29, 30, 31, 31, 32, 33, 34, 34, 35, 36, 36, 37, 38, 39, 39, 40, 41, 42, 43, 43, 44, 45, 46, 47, 48, 50, 52];
const SAND_BOTTOM = [-11, -14, -16, -18, -19, -20, -21, -23, -23, -24, -25, -26, -27, -28, -28, -29, -30, -31, -31, -32, -33, -34, -34, -35, -36, -37, -37, -38, -39, -40, -40, -41, -42, -43, -44, -45, -46, -47, -48, -50, -56];
const sandLevel = (table, level) => { const at = level * 40, i = Math.min(39, Math.floor(at)); return table[i] + (table[i + 1] - table[i]) * (at - i); };
/* Areia em tinta chapada: três roxos, a superfície clara, veios que escorrem para o gargalo e o fio que cai. */
function sandFace(T) {
  return new T.Mesh(new T.PlaneGeometry(62, 112), new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {edge: {value: GLASS_EDGE}, top: {value: 0}, bottom: {value: -56}, time: {value: 0}, falling: {value: 0}, lit: {value: 1}},
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `
      varying vec2 p;
      uniform float edge[29];
      uniform float top, bottom, time, falling, lit;
      float wide(float y){ float h=min(abs(y)*.5,27.999); int i=int(h); return mix(edge[i],edge[i+1],h-float(i)); }
      float hash(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
      float on(float d){ return smoothstep(-.14,.14,d); }
      void main(){
        float r=wide(p.y)-abs(p.x), x=abs(p.x);
        float up=step(0.,p.y);
        // em cima a areia afunda no meio; embaixo ela se amontoa
        float level=up>.5 ? top-max(0.,5.-x*.42)*falling*step(9.,top) : bottom+max(-1.5,5.5-x*.44)*smoothstep(-55.,-44.,bottom);
        level+=(hash(vec2(floor(p.x/1.1),floor(time*.5)))-.5)*.55;   // beirada granulada, não linha d'água
        float deep=level-p.y;                       // distância até a superfície
        float body=on(r-.35)*on(deep)*step(up>.5?3.:-60.,up>.5?top:p.y);
        vec3 dark=vec3(.36,.17,.62), mid=vec3(.60,.32,.88), light=vec3(.77,.52,.97), pale=vec3(.96,.84,1.);
        // sombra do lado direito e do fundo, com borda ondulada como pincel
        float wave=sin(p.y*.42+p.x*.18)*.7+(hash(floor(p/1.3))-.5)*2.4;
        vec3 color=mix(mid,dark,on(p.x*.8-wave-wide(p.y)*.42+(up>.5?0.:2.)));
        color=mix(color,light,on(-p.x*.9+wave*.8-wide(p.y)*.62-.4)*step(2.2,r));
        // veios que escorrem para o gargalo
        float lane=(p.x/max(wide(p.y),2.))*7.; float id=floor(lane+.5), off=abs(lane-id);
        float run=fract(p.y*.045+time*.035*(up>.5?1.:0.)+hash(vec2(id,up))*3.);
        float vein=on(.17*(1.-abs(run-.5)*3.2)-off*.55)*step(3.,deep)*step(1.6,r);
        color=mix(color,light,vein*.75*up);
        // poucos grãos, redondos
        vec2 cell=vec2(p.x,p.y+time*.10*up*falling)/1.9, base=floor(cell); vec2 seat=vec2(hash(base),hash(base+7.))*.6+.2;
        float dot_=smoothstep(-.05,.05,(.16+.13*hash(base+3.))-length(cell-base-seat))*step(.45,hash(base+11.));
        float kind=hash(base+5.); color=mix(color,kind>.86?pale:kind>.45?light:dark,dot_*.85*step(1.,r));
        // superfície
        color=mix(color,light,on(1.9-deep)*.8);
        color=mix(color,pale,on(.7-deep));
        // fio que cai, em gotas alongadas, até o monte de baixo
        float sway=sin(p.y*.35+time*.8)*.18, pulse=.62+.28*sin(p.y*.55+time*1.7);
        float thread=falling*on(pulse-abs(p.x-sway))*step(p.y,min(top,8.))*step(bottom+2.4,p.y);
        color=mix(color,pale,thread*step(body,.5)); 
        float a=max(body,thread); if(a<.05) discard;
        gl_FragColor=vec4(pow(min(color*lit,1.),vec3(2.2)),a);
      }`
  }));
}

export async function makeCaryaxisModel() {
  const stage = await createPixelStage({
    width: 300, height: 252, baseline: 6, art: ART, fourfold: FINE,
    // Iris and glint sampled from the original, opaque Future portrait.
    outline: [12, 11, 9],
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
  const face = glassFace(T);
  face.position.z = 5;
  face.renderOrder = 6;
  glass.add(rim, volume, face);

  const sand = sandFace(T);
  sand.position.z = -1;
  sand.renderOrder = 4;
  volume.renderOrder = 3;
  glass.add(sand);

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
    const pixels = (image, x, y) => {
      read.clearRect(0, 0, w, h);
      read.drawImage(image, x, y, w, h, 0, 0, w, h);
      return read.getImageData(0, 0, w, h).data;
    };
    const alpha = pixels(images['cary-broken'], Math.floor((192 - w) / 2), row * 168 + Math.floor((168 - h) / 2));
    const piece = document.createElement('canvas');
    piece.width = art.naturalWidth; piece.height = art.naturalHeight;
    const pen = piece.getContext('2d'), side = half ? piece.width : 0;
    const line = new Path2D(), whole = pixels(images[name], 0, 0);
    for (let y = 0; y < h; y += 2) {
      let edge = -1, end = -1;
      for (let x = 0; x < w; x++) {
        if (alpha[(y * w + x) * 4 + 3] > 127) edge = x + 1;
        if (whole[(y * w + x) * 4 + 3] > 127) end = x + 1;
      }
      // Onde a linha inteira ficou neste pedaço, a quebra passa por fora e não risca o contorno.
      line.lineTo(edge < 0 ? -8 : edge >= end - 1 ? piece.width + 8 : (edge - w / 2) * 4 + piece.width / 2, y ? y * 4 : -4);
    }
    const area = new Path2D(line);
    area.lineTo(side, piece.height + 4); area.lineTo(side, -4); area.closePath();
    pen.save(); pen.clip(area); pen.drawImage(art, 0, 0); pen.restore();
    pen.globalCompositeOperation = 'source-atop';
    pen.strokeStyle = '#31223c'; pen.lineWidth = 7; pen.stroke(line);
    return piece;
  }

  const fragments = {};
  for (const [row, name] of BROKEN_ROWS.entries()) {
    await new Promise(done => setTimeout(done)); // uma estátua por vez: o jogo segue correndo
    const {naturalHeight: h} = images[name];
    fragments[name] = [0,1].map(half => {
      const pivot = new T.Group();
      const part = projected(name, {source: brokenHalf(name, row, half), depth: 4, bevel: 1, seam: true});
      part.position.y = -h / 2;
      pivot.add(part);
      scene.add(pivot);
      return pivot;
    });
  }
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
    const grains = sand.material.uniforms, level = Math.min(1, Math.max(0, data.fill));
    grains.top.value = sandLevel(SAND_TOP, level);
    grains.bottom.value = sandLevel(SAND_BOTTOM, level);
    grains.time.value = boss.tick >> 2;
    grains.falling.value = data.fill > .012 && !boss.invert ? 1 : 0;
    // Anticipate the invert in the lower bulb, flash on release, and settle during recovery.
    const lastGrains = boss.invert ? 0 : Math.max(0, 1 - boss.remaining / 72);
    const turnFlash = Math.max(0, (boss.invert - 45) / 9);
    face.material.uniforms.flash.value = turnFlash;
    rim.material.emissiveIntensity = 1 + lastGrains * .24 + turnFlash * .38;
    grains.lit.value = 1 + lastGrains * .30;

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

  await stage.ready();
  let poseKey, poseRest, poseTick;
  return {
    draw(ctx, data) {
      const {tick, orbitClock, reset, invert, flip, phase} = data.boss;
      const rest = `${reset}/${invert}/${flip}/${phase}/${data.hit.join()}/${data.supports.join()}`, key = `${tick}/${orbitClock}/${rest}`;
      // Só girando devagar e escorrendo areia, o modelo é refeito a 30 por segundo; inversão, golpe e quebra seguem a 60.
      if (key === poseKey || (rest === poseRest && !data.collapse && tick - poseTick === 1)) return stage.paint(ctx, data.x, data.y, poseKey);
      for (const shard of shardGroups) shard.visible = false;
      if (data.collapse) {
        if (!drawCollapse(data)) return false;
      } else {
        drawAssembly(data);
      }
      const painted = stage.paint(ctx, data.x, data.y, key);
      if (painted) { poseKey = key; poseRest = rest; poseTick = tick; }
      return painted;
    },
    dispose() { stage.dispose(); }
  };
}

if (!new URLSearchParams(location.search).has('sem3d')) {
  makeCaryaxisModel.preload = () => preloadArt(ART, FINE);
  window.FFGuardians?.setCaryaxisPreview(makeCaryaxisModel);
}
