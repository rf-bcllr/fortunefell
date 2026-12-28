// HD-2D: os planos do jogo (sprites e cenários originais) dispostos em profundidade no three.js.
// Unidades = pixels lógicos do jogo; x para a direita, y do three = -y do mapa, z para a câmera.
// A lente é deslocada (off-axis): o plano z=0 cai exatamente na grade 400×225, então mira,
// colisão e sprites não mudam, enquanto tudo fora dele ganha paralaxe e perspectiva reais.
import * as T from '../guardians/three.module.min.js';
import {SURFACE_V, PLANE_V, LIT_F, SHADOW_F, NEAR_F, QUAD_V, GRASS_V, GRASS_F, HALF_F, BLUR_F, BRIGHT_F, GAUSS_F, RAYS_F, FINAL_F, POND_F} from './shaders.js?v=56';
import {meadow, trim, plant, shore, slab, STEPS, ragged, adianta, DEFINES} from './nature.js?v=22';
import {createArena} from './arena.js?v=16';
import {tapete, tapeteIomadh, ROWS as RUG_ROWS, MODULE as RUG_MODULE, FRINGE as RUG_FRINGE} from './tapete.js?v=2';
import * as adro from './piso.js?v=5';
import * as pisos from './pisos.js?v=9';
import {moodFor} from './moods.js?v=28';

const E = window.FFHD2DEngine, {W, H, TS, G, T_SOLID, T_ONEWAY} = E, T_SPIKE = 3;
const DIST = 520, EYE = -34, FRONT = 13, BACK = -46, PAD = 16, MAXL = 10;
const DEPTH = {sky:-1500, far:-620, mid:-260, street:-105, back:-74, palacio:-74, fundo:-73, ceu:-1400, vfx:-22.5, lume:-.5, fino:-.5, frente:0, deco:-24, low:-23, pedra:-23.2, room:-1, aura:-1, guardian:0, actors:0, front:7};
const TRUE_SIZE = new Set(['deco','low','pedra','vfx']); // planos em tamanho real de mundo, com margem para a perspectiva
const LISO = new Set(['ceu','fundo','vfx','lume','frente']); // efeitos de traço liso atrás dos personagens: densidade da tela final e cor própria, sem luz de cena

const canvas = document.createElement('canvas');
let gl;
try { gl = new T.WebGLRenderer({canvas, antialias:false, alpha:false, powerPreference:'high-performance'}); }
catch (e) { console.warn('HD-2D indisponível', e); }

if (gl) start();

function start() {
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.autoClear = false; gl.setPixelRatio(1);
  const cam = new T.PerspectiveCamera(), scene = new T.Scene(), shadowScene = new T.Scene();
  const flat = new T.OrthographicCamera(-1,1,1,-1,0,1), quad = new T.Mesh(new T.PlaneGeometry(2,2));
  const quadScene = new T.Scene(); quadScene.add(quad); quad.frustumCulled = false;
  let S = 4, q = {scale:4, taps:1}, targets = null, frames = 0, slow = 0, failed = false;

  const shadowRT = new T.WebGLRenderTarget(1024, 1024, {minFilter:T.NearestFilter, magFilter:T.NearestFilter});
  shadowRT.depthTexture = new T.DepthTexture(1024,1024,T.UnsignedIntType);
  const sun = new T.OrthographicCamera(-340,340,340,-340,1,1400);

  const U = { // uniformes comuns a toda superfície iluminada
    uSunDir:{value:new T.Vector3()}, uSun:{value:new T.Color()}, uSky:{value:new T.Color()}, uGround:{value:new T.Color()},
    uShadow:{value:shadowRT.depthTexture}, uShadowM:{value:new T.Matrix4()}, uShade:{value:.6},
    uFog:{value:new T.Color()}, uFogK:{value:new T.Vector2()}, uTime:{value:0},
    uLP:{value:Array.from({length:MAXL},()=>new T.Vector4(0,0,0,1))}, uLC:{value:Array.from({length:MAXL},()=>new T.Vector3())}, uLN:{value:0},
    uHeroX:{value:new T.Vector2(-9999,0)}, uActors:{value:null}, uLive:{value:null}, uAir:{value:1}, uLiveV:{value:new T.Vector4(0,0,1,1)}, uView:{value:new T.Vector4()}, uGloss:{value:0},
    uThin:{value:null}, uFront:{value:null}, uThinSize:{value:new T.Vector2()}, uPes:{value:Array.from({length:8},()=>new T.Vector2(-9999,0))},
  };
  const surface = (map, opt={}) => new T.ShaderMaterial({
    vertexShader:opt.vs||SURFACE_V, fragmentShader:LIT_F, side:T.DoubleSide,
    defines:{MAXL, ...(opt.defines||{})},
    transparent:opt.blend!==false, premultipliedAlpha:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor,
    depthWrite:opt.depthWrite!==false, depthFunc:opt.onTop?T.AlwaysDepth:T.LessEqualDepth,
    uniforms:{...U, uMap:{value:map}, uTexel:{value:new T.Vector2()}, uLit:{value:opt.lit??1}, uFogAmt:{value:opt.fog??1}, uCut:{value:opt.cut??.02}, uSoft:{value:opt.soft??0}},
  });
  const caster = (map, vs) => new T.ShaderMaterial({vertexShader:vs||SURFACE_V, fragmentShader:SHADOW_F, side:T.DoubleSide, uniforms:{...U, uMap:{value:map}}});

  /* ---- envio por azulejos ----
     Os planos lisos têm a densidade da tela final e quase sempre estão vazios. Cada desenho marca os azulejos que tocou;
     só eles, e os do quadro anterior, que precisam ser apagados, sobem para a placa de vídeo. */
  const AZ = 100, GERAL = new Set(['copy','source-in','source-out','destination-in','destination-atop']);
  function azulejos(c, ctx, folga=0) {
    const cols = Math.ceil(c.width/AZ), rows = Math.ceil(c.height/AZ), agora = new Uint8Array(cols*rows), antes = new Uint8Array(cols*rows);
    let x0=1e9, y0=1e9, x1=-1e9, y1=-1e9;
    const proto = CanvasRenderingContext2D.prototype, abre = () => { x0=y0=1e9; x1=y1=-1e9; };
    const marca = (a,b,d,e) => {
      if (!(d>=0&&e>=0&&a<=c.width&&b<=c.height)) return;
      const i0=Math.max(0,a/AZ|0), i1=Math.min(cols-1,d/AZ|0), j0=Math.max(0,b/AZ|0), j1=Math.min(rows-1,e/AZ|0);
      for (let j=j0;j<=j1;j++) agora.fill(1,j*cols+i0,j*cols+i1+1);
    };
    const caixa = (m,a,b,d,e,f) => { // retângulo local → caixa na tela
      const u=[a,d,a,d], v=[b,b,e,e]; let l=1e9,t=1e9,r=-1e9,q=-1e9;
      for (let i=0;i<4;i++) { const X=m.a*u[i]+m.c*v[i]+m.e, Y=m.b*u[i]+m.d*v[i]+m.f; l=Math.min(l,X);r=Math.max(r,X);t=Math.min(t,Y);q=Math.max(q,Y); }
      f(l,t,r,q);
    };
    const soma = (l,t,r,q) => { x0=Math.min(x0,l);y0=Math.min(y0,t);x1=Math.max(x1,r);y1=Math.max(y1,q); };
    const sobra = m => 2 + ctx.shadowBlur*1.6 + Math.max(Math.abs(ctx.shadowOffsetX),Math.abs(ctx.shadowOffsetY)) + (ctx.filter==='none'||!ctx.filter?0:60);
    const pinta = (l,t,r,q,g=0) => { if (GERAL.has(ctx.globalCompositeOperation)) return void agora.fill(1); const k=sobra()+g+folga; marca(l-k,t-k,r+k,q+k); };
    const traco = m => ctx.lineWidth*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d))*(ctx.lineJoin==='miter'?2:.75);
    const troca = (name, antesDe) => { const f=proto[name]; ctx[name]=function(...a){ antesDe(a); return f.apply(ctx,a); }; };
    troca('beginPath',abre);
    for (const n of ['moveTo','lineTo','quadraticCurveTo','bezierCurveTo','arcTo']) troca(n,a=>{ const m=ctx.getTransform(), k=n==='arcTo'?4:a.length;
      for (let i=0;i+1<k;i+=2) { const X=m.a*a[i]+m.c*a[i+1]+m.e, Y=m.b*a[i]+m.d*a[i+1]+m.f; soma(X,Y,X,Y); } });
    troca('arc',a=>caixa(ctx.getTransform(),a[0]-a[2],a[1]-a[2],a[0]+a[2],a[1]+a[2],soma));
    troca('ellipse',a=>{ const k=Math.max(a[2],a[3]); caixa(ctx.getTransform(),a[0]-k,a[1]-k,a[0]+k,a[1]+k,soma); });
    for (const n of ['rect','roundRect']) troca(n,a=>caixa(ctx.getTransform(),a[0],a[1],a[0]+a[2],a[1]+a[3],soma));
    for (const n of ['fill','stroke']) troca(n,a=>{
      const w = n==='stroke' ? traco(ctx.getTransform()) : 0;
      if (!(a[0] instanceof Path2D)) { if (x1>=x0) pinta(x0,y0,x1,y1,w); }
      else if (a[0].caixa) caixa(ctx.getTransform(),...a[0].caixa,(l,t,r,q)=>pinta(l,t,r,q,w)); else agora.fill(1);
    });
    troca('fillRect',a=>caixa(ctx.getTransform(),a[0],a[1],a[0]+a[2],a[1]+a[3],pinta));
    troca('strokeRect',a=>{ const m=ctx.getTransform(); caixa(m,a[0],a[1],a[0]+a[2],a[1]+a[3],(l,t,r,q)=>pinta(l,t,r,q,traco(m))); });
    troca('drawImage',a=>{ const i=a.length>5?5:1, w=a[i+2]??a[0].width, h=a[i+3]??a[0].height; caixa(ctx.getTransform(),a[i],a[i+1],a[i]+w,a[i+1]+h,pinta); });
    for (const n of ['fillText','strokeText','putImageData']) troca(n,()=>agora.fill(1));
    return {
      limpa: () => { agora.fill(0); abre(); }, // chamado depois de limpar a tela do plano
      area() { // caixa ocupada agora, em frações do plano: o resto nem passa pela placa
        let l=cols,t=rows,e=-1,b=-1;
        for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) if (agora[j*cols+i]) { if(i<l)l=i; if(i>e)e=i; if(j<t)t=j; if(j>b)b=j; }
        return e<0 ? [0,0,0,0] : [l*AZ/c.width, t*AZ/c.height, Math.min(1,(e+1)*AZ/c.width), Math.min(1,(b+1)*AZ/c.height)];
      },
      vazio: () => !agora.includes(1),
      envia(tex) {
        const vira = tex.flipY, w = gl.properties.get(tex).__webglTexture, g = gl.getContext();
        if (!w) { tex.needsUpdate = true; antes.set(agora); return; } // primeira vez: a textura inteira
        const guarda = [g.UNPACK_FLIP_Y_WEBGL,g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.UNPACK_COLORSPACE_CONVERSION_WEBGL].map(k=>[k,g.getParameter(k)]);
        gl.state.activeTexture(g.TEXTURE0); gl.state.bindTexture(g.TEXTURE_2D,w);
        g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,vira); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE); g.pixelStorei(g.UNPACK_ROW_LENGTH,c.width);
        const suja = (i,j) => agora[j*cols+i] || antes[j*cols+i], feito = new Uint8Array(cols*rows);
        const lista = [], sobe = (l,t,r,b) => { const X=l*AZ, h=Math.min(c.height,(b+1)*AZ)-t*AZ, Y=vira?c.height-t*AZ-h:t*AZ; g.pixelStorei(g.UNPACK_SKIP_PIXELS,X); g.pixelStorei(g.UNPACK_SKIP_ROWS,Y);
          g.texSubImage2D(g.TEXTURE_2D,0,X,Y,Math.min(c.width,(r+1)*AZ)-X,h,g.RGBA,g.UNSIGNED_BYTE,c); };
        for (let j=0;j<rows;j++) for (let i=0;i<cols;i++) { // junta azulejos vizinhos num retângulo só
          if (feito[j*cols+i] || !suja(i,j)) continue;
          let a=i, b=j; while (a+1<cols && !feito[j*cols+a+1] && suja(a+1,j)) a++;
          desce: while (b+1<rows) { for (let k=i;k<=a;k++) if (feito[(b+1)*cols+k] || !suja(k,b+1)) break desce; b++; }
          for (let v=j;v<=b;v++) feito.fill(1,v*cols+i,v*cols+a+1);
          lista.push([i,j,a,b]);
        }
        // cada envio tem um custo fixo: vários pedaços viram uma caixa só
        if (lista.length>(vira?1:2)) sobe(...lista.reduce((p,q)=>[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[2],q[2]),Math.max(p[3],q[3])])); else for (const q of lista) sobe(...q);
        for (const k of [g.UNPACK_ROW_LENGTH,g.UNPACK_SKIP_PIXELS,g.UNPACK_SKIP_ROWS]) g.pixelStorei(k,0);
        for (const [k,v] of guarda) g.pixelStorei(k,v);
        antes.set(agora);
      },
    };
  }

  /* ---- planos dinâmicos ---- */
  const planes = {};
  const PARTES = new Set(['actors','fino','back','low','pedra','front','aura','guardian','near']); // quase sempre vazios fora de um canto: sobem por azulejos
  function plane(name) {
    let p = planes[name];
    if (!p) {
      const pad = TRUE_SIZE.has(name)||name==='palacio' ? PAD : 0, liso = LISO.has(name), d = liso||name==='fino'||name==='pedra' ? 4 : 2, c = document.createElement('canvas'); // fino: pixels da tela final com a luz dos personagens
      c.width = (W+pad*2)*d; c.height = (H+pad*2)*d; c.densidade = d; c.folga = pad; c.direto = liso;
      const ctx = c.getContext('2d'), tex = texture(c), sharp = !liso&&(TRUE_SIZE.has(name)||['actors','aura','guardian','fino','palacio'].includes(name)); if (sharp||liso) tex.minFilter = tex.magFilter = T.LinearFilter;
      const lit = liso ? 0 : {sky:0, far:.18, mid:.45, street:.8, back:.7, palacio:.7, front:.25}[name] ?? 1;
      const z = DEPTH[name], near = name === 'near';
      const mat = near
        ? new T.ShaderMaterial({vertexShader:QUAD_V, fragmentShader:NEAR_F, transparent:true, premultipliedAlpha:true, depthTest:false, depthWrite:false, uniforms:{uMap:{value:tex}, uTint:{value:new T.Color()}, uHero:{value:new T.Vector2()}}})
        : surface(tex, {lit, defines:{...(sharp||name==='actors'?{SHARP:1}:{}), ...(name==='actors'?{ATRAS:1}:{}), ...(['sky','far','mid','front','back','palacio'].includes(name)?{NOLAMP:1}:{}), ...(name==='front'?{VEIL:1}:{}), ...(name==='sky'?{AIR:1}:{})}, cut:name==='front'?.003:.02, fog:{sky:0,front:0,ceu:0,vfx:0,lume:0,frente:0}[name] ?? 1, onTop:['actors','front','aura','guardian','lume','fino','frente'].includes(name), depthWrite:name!=='front', soft:['actors','low','deco','room','fino'].includes(name)?1:0});
      if (mat.uniforms.uTexel) mat.uniforms.uTexel.value.set(1/c.width,1/c.height);
      p = planes[name] = {c, ctx, tex, mat, z, pad, d, used:false}; if (liso) { tex.flipY = false; p.az = azulejos(c,ctx); } else if (PARTES.has(name)) p.az = azulejos(c,ctx,6); // 6: alcance do contorno e da luz de borda
      if (!near) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.BufferAttribute(new Float32Array(12),3));
        g.setAttribute('uv', new T.BufferAttribute(new Float32Array(liso ? [0,0, 1,0, 0,1, 1,1] : [0,1, 1,1, 0,0, 1,0]),2));
        g.setIndex([0,2,1,1,2,3]);
        p.mesh = new T.Mesh(g, mat); p.mesh.frustumCulled = false; p.mesh.renderOrder = {aura:15.5, guardian:18, lume:19, fino:19.5, actors:20, front:30, frente:31}[name] ?? z; // personagens nunca somem atrás do bloco
        scene.add(p.mesh);
        if (liso) mat.depthWrite = false;
        if (['back','palacio','street','low','fundo','vfx'].includes(name)) { // raios e brilhos translúcidos não contam como objeto próximo para o foco
          mat.depthWrite = false; p.solid = new T.Mesh(g, surface(tex,{lit:0,cut:.6})); p.solid.material.colorWrite = false; p.solid.frustumCulled = false; p.solid.renderOrder = z+.5; scene.add(p.solid);
        }
        if (TRUE_SIZE.has(name)) { // o que está preso na parede maciça aparece sobre ela, como no desenho original
          const o = surface(tex,{lit,defines:{...(liso?{}:{SHARP:1}),OVER:1},soft:liso?0:1}); o.uniforms.uTexel.value.set(1/c.width,1/c.height); o.uniforms.uSolid={value:null}; o.uniforms.uSize={value:new T.Vector2(1,1)};
          p.over = new T.Mesh(g.clone(),o); p.over.frustumCulled=false; p.over.renderOrder = {deco:14,low:15,pedra:15.1,vfx:15.2}[name]; scene.add(p.over);
        }
        if (['actors','deco','fino'].includes(name)) { p.shadow = new T.Mesh(g, caster(tex)); p.shadow.frustumCulled = false; shadowScene.add(p.shadow); }
      }
    }
    if (!p.used) {
      p.used = true; p.fresh = refresh(p,name); if (!p.fresh) { idle.setTransform(2,0,0,2,0,0); idle.globalAlpha = 1; }
    }
    if (!p.fresh) return idle;
    if (!p.clean) {
      p.clean = true;
      p.ctx.setTransform(1,0,0,1,0,0); p.ctx.globalAlpha = 1; p.ctx.globalCompositeOperation = 'source-over'; p.ctx.filter = 'none';
      p.ctx.clearRect(0,0,p.c.width,p.c.height); p.az?.limpa(); p.ctx.setTransform(p.d,0,0,p.d,p.pad*p.d,p.pad*p.d); p.ctx.imageSmoothingEnabled = LISO.has(name);
    }
    return p.ctx;
  }
  // O fundo distante não precisa ser refeito a cada quadro: parado, a cada 4; andando, em quadros alternados.
  const idle = Object.assign(document.createElement('canvas'),{width:1,height:1}).getContext('2d');
  const PACE = {sky:[4,2,0], far:[4,2,1], mid:[4,2,1], street:[4,2,0], deco:[3,3,1]}; // deco fica preso ao mundo: reaproveitado, só muda de lugar na tela
  let paintNo = 0;
  function refresh(p,name) {
    const r = PACE[name], c = G.cam, k = p.at; let due = true;
    if (r && k && k.m===G.map && !(G.shake>0) && api.pace!==false) {
      const dx=Math.abs(Math.round(c.x)-k.x), dy=Math.abs(Math.round(c.y)-k.y), lim=name==='deco'?6:12, far=dx>lim||dy>lim;
      due = far || k.n===paintNo || paintNo-k.n >= (dx||dy ? r[1] : r[0]) || (!dx&&!dy&&(paintNo+r[2])%r[0]===0);
    }
    if (due && r) p.at = {m:G.map, x:Math.round(c.x), y:Math.round(c.y), n:paintNo};
    return due;
  }
  function texture(c) {
    const t = new T.CanvasTexture(c);
    t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.premultiplyAlpha = true; t.colorSpace = T.NoColorSpace;
    return t;
  }
  function pixels(px, w, h) { // sobe a memória já lida, sem passar por outra tela
    const t = new T.DataTexture(new Uint8Array(px.buffer,px.byteOffset,px.byteLength),w,h);
    t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.premultiplyAlpha = true; t.flipY = true; t.colorSpace = T.NoColorSpace; t.needsUpdate = true;
    return t;
  }
  // o mesmo que uma tela oferece a trim(): recorte e devolução de pixels
  const folha = (px,W0) => ({
    getImageData(x,y,w,h) { const data=new Uint8ClampedArray(w*h*4); for(let r=0;r<h;r++){const o=((y+r)*W0+x)*4;data.set(px.subarray(o,o+Math.min(w,W0-x)*4),r*w*4);} return {data,width:w,height:h}; },
    putImageData(img,x,y) { const w=Math.min(img.width,W0-x)*4; for(let r=0;r<img.height;r++)px.set(img.data.subarray(r*img.width*4,r*img.width*4+w),((y+r)*W0+x)*4); },
  });
  function layPlane(p, name, cx, cy) {
    if (name==='deco' && p.at) { cx=p.at.x; cy=p.at.y; }
    const a = p.mesh.geometry.attributes.position.array;
    const k = TRUE_SIZE.has(name) ? 1 : (DIST-p.z)/DIST, ex = cx+W/2, ey = cy+EYE, m = p.pad;
    let x0 = ex+(cx-m-ex)*k, x1 = ex+(cx+W+m-ex)*k, y0 = ey+(cy-m-ey)*k, y1 = ey+(cy+H+m-ey)*k;
    if (name==='palacio') { // a fachada anda junto do que está preso nela (plano deco); na vertical acompanha as sacadas em que se pisa
      const f=(DIST-p.z)/DIST, s=DIST/(DIST-DEPTH.deco), Y0=170, X=v=>ex+(v-ex)*s*f, Y=v=>ey+(Y0+(v-Y0)*s-ey)*f;
      x0=X(cx-m); x1=X(cx+W+m); y0=Y(cy-m); y1=Y(cy+H+m);
    }
    if (p.az) {
      const [l,t,r,b] = p.az.area(), w=x1-x0, h=y1-y0; x1=x0+w*r; x0+=w*l; y1=y0+h*b; y0+=h*t;
      for (const g of [p.mesh.geometry,p.over?.geometry]) if (g) { g.attributes.uv.array.set(p.tex.flipY ? [l,1-t, r,1-t, l,1-b, r,1-b] : [l,t, r,t, l,b, r,b]); g.attributes.uv.needsUpdate = true; }
    }
    a.set([x0,-y0,p.z, x1,-y0,p.z, x0,-y1,p.z, x1,-y1,p.z]);
    p.mesh.geometry.attributes.position.needsUpdate = true;
    if (p.over) { const b=p.over.geometry.attributes.position, z=FRONT+.4; b.array.set([x0,-y0,z, x1,-y0,z, x0,-y1,z, x1,-y1,z]); b.needsUpdate=true;
      p.over.visible=!!ground; if(ground){p.over.material.uniforms.uSolid.value=ground.tex;p.over.material.uniforms.uSize.value.copy(ground.size);} }
  }

  /* ---- terreno: a arte do mapa na frente, topos e laterais extrudados das mesmas amostras ---- */
  let ground = null;
  function buildGround(m) {
    const parts = E.parts(m), pw = m.w*TS, ph = m.h*TS;
    const natural=m.outdoor&&m.id!=='mir'||m.id==='witchclearing', isles = ['out','terr'].includes(m.id); // ilhas de Myriadd: beiradas finas e pontas que passam da grade
    const tela = ['garden','terr','im'].includes(m.id); // só estes redesenham trechos do terreno; os outros trabalham direto nos pixels
    const land = tela ? document.createElement('canvas') : {width:parts.terrain.width,height:parts.terrain.height}; let lx=parts.terrain.getContext('2d');
    if (tela) { land.width=parts.terrain.width; land.height=parts.terrain.height; lx=land.getContext('2d',{willReadFrequently:true}); lx.drawImage(parts.terrain,0,0); }
    // Laje quebrada na luta: abre os vãos nos pixels que a arena inteira já tem, sem esperar a placa de vídeo devolver nada.
    const whole = m.hd2dSplitPixels && !tela && !(m.outdoor&&m.id!=='mir') ? guardados.find(g=>g.map===m.hd2dBase)?.tex.image : null;
    const img = whole?.width===land.width ? {data:m.hd2dSplitPixels(new Uint8ClampedArray(whole.data),land.width,land.height)} : lx.getImageData(0,0,land.width,land.height), px = img.data;
    const alpha = (x,y) => x<0||y<0||x>=pw||y>=ph ? 0 : px[((y*2|0)*land.width+(x*2|0))*4+3];
    const at = (i,j) => i<0||i>=m.w||j>=m.h ? T_SOLID : j<0 ? 0 : m.t[j*m.w+i];
    const skin = (i,j) => { for (const x of [2,8,13]) for (const y of [2,5,9]) if (alpha(i*TS+x,j*TS+y)>100) return true; return false; };
    const real = (i,j) => at(i,j)===T_SOLID && (i<0||i>=m.w||j>=m.h||(alpha(i*TS+8,j*TS+9)>100?!isles||at(i,j-1)!==T_SOLID||real(i,j-1):isles&&at(i,j-1)===0&&skin(i,j))); // nas ilhas, a rocha tem de vir ligada desde o topo: pedra solta não é chão
    if (natural && !isles && m.id!=='garden') { // barrancos: a beirada vertical deixa de ser uma régua; a colisão não muda
      for (let i=1;i<m.w;i++) for (const s of [-1,1]) { const ii=s<0?i:i-1, oi=s<0?i-1:i; let top=0;
        for (let j=0;j<m.h;j++) { if (!real(ii,j)||at(oi,j)===T_SOLID) { top=j+1; continue; }
          for (let Y=j*TS*2;Y<(j+1)*TS*2;Y++) { const y=Y/2, c=Math.round(ragged(i*TS+s,y,y-top*TS)*2); for (let k=-6;k<c;k++) { const X=i*TS*2+(s<0?k:-1-k); px[(Y*land.width+X)*4+3]=0; } } } }
      if (tela) lx.putImageData(img,0,0);
    }
    const tTex = pixels(px,land.width,land.height), dTex = texture(parts.deco); dTex.magFilter = dTex.minFilter = T.LinearFilter;
    let fTex=tTex, puffs=null, decoTex=dTex; const tops=[], thins=[], pos=[], uv=[], nor=[], edge=[], idx=[];
    const face = (v, u, n, e) => { const b=pos.length/3; v.forEach((p,k)=>{pos.push(...p);uv.push(...u[k]);nor.push(...n);edge.push(...(Array.isArray(e[0])?e[k]:e));}); idx.push(b,b+1,b+2,b,b+2,b+3); };
    // parede lateral: acompanha a mesma curva do topo, e a normal gira com ela
    const bank = (gx,s,thin,a,b,ya,yb,ea,eb) => { const zb=thin?-15:BACK, ts=natural?STEPS(thin):[0,FRONT-zb];
      for (let k=1;k<ts.length;k++) { const z0=FRONT-ts[k-1], z1=FRONT-ts[k], d0=natural?shore(gx,z0,thin):0, d1=natural?shore(gx,z1,thin):0, sl=(d1-d0)/(z0-z1), nx=Math.max(.2,1/Math.hypot(1,sl)), nz=-Math.sqrt(1-nx*nx)*Math.sign(sl);
        face([[a-s*d0,-ya,z0],[a-s*d1,-ya,z1],[b-s*d1,-yb,z1],[b-s*d0,-yb,z0]], [[ts[k-1],ya],[ts[k],ya],[ts[k],yb],[ts[k-1],yb]], [s*nx,0,nz], [ea,ea,eb,eb]); } };
    // borda visível da arte: primeira linha opaca perto do topo do bloco (relva e lajes variam)
    const lip = (x,y) => { for (let d=-5; d<7; d++) if (alpha(x,y+d)>150) return y+Math.max(0,d); return y; };
    // contorno real da arte junto à quina do bloco: ilhas e degraus são curvos, e o volume acompanha a curva
    const rim = (gx,s,y) => { for (let d=-3; d<=30; d+=.5) if (alpha(gx-s*d,y)>150) return gx-s*d; return null; };
    const tip = (gx,s,y) => { let e=0; if (alpha(gx-s*2,y)>150) while (e<18&&alpha(gx+s*(e+.5),y)>150) e+=.5; return gx+s*e; }; // ponta de relva que avança além do bloco
    const boughs = m.id==='im' ? [] : null; // os galhos do carvalho das Matas Altas são planos, como a própria árvore
    if (boughs) for (let j=0;j<m.h;j++) for (let i=0;i<m.w;i++) if (at(i,j)===T_ONEWAY&&i>m.canopyStart&&i<=m.canopyStart+47) { const i0=i; while (at(i+1,j)===T_ONEWAY) i++; boughs.push([i0*TS,j*TS,(i-i0+1)*TS]); }
    const cloud = (i,j) => boughs?.some(([x,y,w])=>y===j*TS&&i*TS>=x&&i*TS<x+w) || m.deco.some(d=>d.kind==='cloudplat'&&Math.abs(d.y-j)<2&&d.x>=i-7&&d.x<=i+7); // nuvem é macia: fica como foi desenhada
    for (let j=0;j<m.h;j++) {
      for (let i=0;i<m.w;i++) {
        const thin = at(i,j)===T_ONEWAY; if (thin&&cloud(i,j)) continue;
        if (!(real(i,j) && !real(i,j-1)) && !(thin && alpha(i*TS+8,j*TS+3)>100)) continue;
        const i0=i; while (i+1<m.w && at(i+1,j)===at(i0,j) && (thin ? alpha((i+1)*TS+8,j*TS+3)>100 : real(i+1,j)&&!real(i+1,j-1))) i++;
        const x0=i0*TS, x1=(i+1)*TS, y=lip((x0+x1)/2,j*TS), zb=thin?-15:BACK, zf=FRONT; // pontas: por baixo da parede vizinha, ou até o contorno da beirada livre
        const end = (gx,s,n) => thin?0 : real(n,j) ? 24 : s*((isles&&tip(gx,s,y+3)!==gx?tip(gx,s,y+3):rim(gx,s,y+4)??gx)-gx), L=x0-end(x0,-1,i0-1), R=x1+end(x1,1,i+1);
        const ga=!natural||!thin&&real(i0-1,j)?null:x0, gb=!natural||!thin&&real(i+1,j)?null:x1; // quinas livres ganham contorno orgânico
        (thin?thins:tops).push([x0,x1,y,x0-L,R-x1,ga,gb]);
        slab(L,R,ga,gb,thin).forEach(([z,l,r],k,q)=>{ if (k) { const [z0,l0,r0]=q[k-1]; face([[l0,-y,z0],[r0,-y,z0],[r,-y,z],[l,-y,z]], [[l0,zf-z0],[r0,zf-z0],[r,zf-z],[l,zf-z]], [0,1,0], [y,x0,x1,1]); } });
        if (thin) for (const [gx,s] of [[x0,-1],[x1,1]]) { let y1=y; while (y1<y+14&&alpha(gx-s*3,y1+1)>150) y1++; // passarela maciça: a espessura da prancha também aparece de lado
          if (y1-y>2) bank(gx,s,true,gx,gx,y,y1,[gx,y,y1,2],[gx,y,y1,2]); }
      }
    }
    const steps = m.id==='castle' ? E.treads : []; // degraus do estrado: mesmo mármore do piso, com espelho e lateral
    for (const {x,y,w} of steps) { const f=m.h>12?12*TS:y;
      face([[x,-y,FRONT],[x+w,-y,FRONT],[x+w,-y,BACK],[x,-y,BACK]],[[0,0],[w,0],[w,FRONT-BACK],[0,FRONT-BACK]],[0,1,0],[f,x,x+96,1]);
      face([[x+w,-y,FRONT],[x+w,-y,BACK],[x+w,-y-6,BACK],[x+w,-y-6,FRONT]],[[0,y],[FRONT-BACK,y],[FRONT-BACK,y+6],[0,y+6]],[1,0,0],[13*TS,11*TS,12*TS,2]); }
    const flanks = []; // paredes de lado do palácio, revestidas de mármore; sem gravar profundidade, para não cortar as tochas
    for (let i=0;i<=m.w;i++) for (let j=0;j<m.h;j++) { // laterais
      for (const s of [-1,1]) {
        const ii = s<0?i:i-1, oi = s<0?i-1:i;
        if (ii<0||ii>=m.w||!real(ii,j)||real(oi,j)) continue;
        const j0=j; let k=j; while (k+1<m.h&&real(ii,k+1)&&!real(oi,k+1)) k++;
        if (j0>0&&real(ii,j0-1)&&!real(oi,j0-1)) continue;
        if (natural&&real(ii,j0-1)) continue; // o contorno de baixo do terreno não tem parede própria: esticaria as pedras soltas
        const x=i*TS, y0=j0*TS, y1=(k+1)*TS;
        if (m.id==='castle') flanks.push([x,s,y0,y1]);
        const raw=[]; for (let y=y0;y<=y1;y+=2) raw.push(rim(x,s,Math.min(y+.5,y1-1)));
        const cut=raw.map((v,n)=>{const q=raw.slice(Math.max(0,n-2),n+3).filter(k=>k!=null).sort((a,b)=>a-b);return v==null?null:q[q.length>>1];});
        const soft=cut.map((v,n)=>{const q=cut.slice(Math.max(0,n-4),n+5).filter(k=>k!=null);return v==null?null:q.reduce((a,b)=>a+b,0)/q.length-s*2.5;}); // um pouco para dentro: nasce atrás da frente, sem fresta
        for (let n=0;n+1<cut.length;n+=2) { const e=Math.min(n+2,cut.length-1), a=soft[n], b=soft[e]??soft[n+1], ya=y0+n*2, yb=y0+(soft[e]==null?n+1:e)*2; if (natural&&a==null&&n>3||isles&&(a!=null&&cut[n+1]!=null&&Math.abs(cut[n+1]-cut[n])>5||a!=null&&n>3&&![-1,0,1,2].some(d=>alpha(a-s*d,ya+1)>150))) break; if (a==null||b==null) continue; // abaixo da ilha só há pedras soltas: não viram parede
          bank(x,s,false,a,b,ya,yb,[a,y0,y1,2],[b,y0,y1,2]); }
      }
    }
    // relva: só cresce onde a borda pintada do terreno já é vegetal (hd2d/nature.js)
    const realm=E.kingdom(m.theme), grown=natural?meadow(realm,tops,thins,px,land.width,['out','terr'].includes(m.id)):[], fields=m.id==='garden'?adro.corta(grown):grown;
    if(fields.length&&!tela){ const f=px.slice(); trim(folha(f,land.width),fields,land.width,land.height,(x,y)=>real(Math.floor(x/TS),Math.floor(y/TS)),realm!=='myriadd',realm==='myriadd'); fTex=pixels(f,land.width,land.height); }
    else if(fields.length){ // o contorno escuro da borda pertence à vista chapada; com topo real ele viraria um tracejado no meio do chão
      const front=document.createElement('canvas'); front.width=land.width; front.height=land.height;
      const fx=front.getContext('2d',{willReadFrequently:true}); fx.drawImage(land,0,0); trim(fx,fields,front.width,front.height,(x,y)=>real(Math.floor(x/TS),Math.floor(y/TS)),realm!=='myriadd',realm==='myriadd');
      if (m.id==='garden') adro.limpa(fx,land);
      if (m.id==='terr') { // nuvens e o que está sobre elas: um só plano, junto de Idhrí
        const decoCopy=document.createElement('canvas'); decoCopy.width=front.width; decoCopy.height=front.height; const dx=decoCopy.getContext('2d'); dx.drawImage(parts.deco,0,0);
        const cc=document.createElement('canvas'); cc.width=front.width; cc.height=front.height; const c2=cc.getContext('2d');
        for (const d of m.deco) if (d.kind==='cloudplat') { const X=(d.x*TS-10)*2, w=(8*TS+20)*2, Y=d.y*TS*2;
          c2.drawImage(parts.deco,X,Y-140,w,164,X,Y-140,w,164); dx.clearRect(X,Y-140,w,164); c2.drawImage(land,X,Y-32,w,110,X,Y-32,w,110); fx.clearRect(X,Y-32,w,110); }
        puffs=texture(cc); decoTex=texture(decoCopy); for (const t of [puffs,decoTex]) t.magFilter=t.minFilter=T.LinearFilter;
      }
      if (boughs?.length) { // saem da frente do terreno e vão para o plano de Idhrí
        const cc=document.createElement('canvas'); cc.width=front.width; cc.height=front.height; const c2=cc.getContext('2d');
        for (const [x,y,w] of boughs) { const h=w>100?58:28; c2.drawImage(land,x*2,y*2,w*2,h,x*2,y*2,w*2,h); fx.clearRect(x*2,y*2,w*2,h); }
        puffs=texture(cc); puffs.magFilter=puffs.minFilter=T.LinearFilter;
      }
      fTex=texture(front); fTex.magFilter=fTex.minFilter=T.LinearFilter;
    }
    // fosso de espinhos: fileiras alternadas até a parede do fundo, com a mesma arte da fileira da frente
    const thorns={p:[],u:[],i:[]};
    for (let j=0;j<m.h;j++) for (let i=0;i<m.w;i++) if (at(i,j)===T_SPIKE) {
      const i0=i; while (i+1<m.w&&at(i+1,j)===T_SPIKE) i++; const x0=i0*TS, x1=(i+1)*TS, y0=j*TS, y1=y0+TS;
      for (let z=BACK+5,row=0;z<FRONT-4;z+=8,row++) { const o=[3,6.5,0,5][row%4];
        for (const [a,b,k] of o?[[x0+o,x1,-o],[x0,x0+o,x1-x0-o]]:[[x0,x1,0]]) { const n=thorns.p.length/3;
          thorns.p.push(a,-y0,z, b,-y0,z, a,-y1,z, b,-y1,z); const u0=(a+k)/pw,u1=(b+k)/pw; thorns.u.push(u0,1-y0/ph,u1,1-y0/ph,u0,1-y1/ph,u1,1-y1/ph); thorns.i.push(n,n+2,n+1,n+1,n+2,n+3); } } }
    const block = new T.BufferGeometry();
    block.setAttribute('position',new T.Float32BufferAttribute(pos,3)); block.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    block.setAttribute('normal',new T.Float32BufferAttribute(nor,3)); block.setAttribute('edge',new T.Float32BufferAttribute(edge,4)); block.setIndex(idx);
    const sheet = (tex,z,opt) => {
      const g = new T.PlaneGeometry(pw,ph); g.translate(pw/2,-ph/2,z);
      const mat = surface(tex,opt); mat.uniforms.uTexel.value.set(.5/pw,.5/ph);
      const mesh = new T.Mesh(g,mat); mesh.frustumCulled=false; mesh.renderOrder=z; return mesh;
    };
    const box = surface(tTex,{vs:PLANE_V,defines:{BLOCK:1},blend:false}); box.uniforms.uSize = {value:new T.Vector2(pw,ph)};
    const group = new T.Group(), dark = new T.Group();
    const blocks = new T.Mesh(block,box); blocks.frustumCulled=false; blocks.renderOrder=-60; group.add(blocks);
    const face0 = sheet(fTex,FRONT,{soft:1,defines:{SHARP:1,...(natural?{ROCK:1}:{})}}), deco = sheet(decoTex,(m.id==='bean_cloud'?-.5:DEPTH.deco-.6),{soft:1,defines:{SHARP:1}}); if (natural) face0.material.uniforms.uRock={value:new T.Vector3(...(moodFor(m,G,E.kingdom).rock||[.75,.75,.85]))}; group.add(face0,deco); if (puffs) group.add(sheet(puffs,-.5,{soft:1,defines:{SHARP:1}}));
    const turf=plant({map:m,realm,deco:dTex,size:new T.Vector2(pw,ph),fields,uniforms:U,shaders:{V:GRASS_V,F:GRASS_F,LIGHTS:MAXL}}); if(turf)group.add(turf.group);
    if (m.id==='highwoods_river') { // vão da roda: a superfície da água vai da margem da frente à de trás
      const y=E.MILL_WATER, g=new T.PlaneGeometry(4*TS+48,FRONT-BACK); g.rotateX(-Math.PI/2); g.translate(19*TS,-y,(FRONT+BACK)/2);
      const a=new T.Mesh(g,new T.ShaderMaterial({vertexShader:SURFACE_V,fragmentShader:POND_F,defines:{MAXL},uniforms:U,side:T.DoubleSide,depthWrite:true,transparent:true})); a.frustumCulled=false; a.renderOrder=-53; group.add(a); }
    let spikes=null; if (thorns.i.length) { const g=spikes=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(thorns.p,3)); g.setAttribute('uv',new T.Float32BufferAttribute(thorns.u,2)); g.setIndex(thorns.i);
      const s=surface(tTex,{soft:1,defines:{SHARP:1}}); s.uniforms.uTexel.value.set(.5/pw,.5/ph); const a=new T.Mesh(g,s); a.frustumCulled=false; a.renderOrder=-50; group.add(a);
      const b=new T.Mesh(g,caster(tTex)); b.frustumCulled=false; dark.add(b); }
    let stepTex = null; const stepArt = steps.length && window.FFMarmore.degraus();
    if (stepArt) { // espelho dos degraus: a peça original, na face da frente
      const c=document.createElement('canvas'); c.width=stepArt.width; c.height=stepArt.height; c.getContext('2d').drawImage(stepArt,0,0);
      stepTex=texture(c); stepTex.magFilter=stepTex.minFilter=T.LinearFilter;
      const g=new T.PlaneGeometry(40,13); g.translate(steps[0].x-2+20,-steps[0].y-6.5,FRONT+.1);
      const s=surface(stepTex,{soft:1,defines:{SHARP:1}}); s.uniforms.uTexel.value.set(1/c.width,1/c.height);
      const o=new T.Mesh(g,s); o.frustumCulled=false; o.renderOrder=FRONT+.1; group.add(o);
    }
    let rugTex = null, sandTex = null;
    const sideTex = [];
    const areia = m.montes && E.art('santuario_ampulheta');
    if (areia) { // montinhos de areia do Tempo: a mesma arte do monte de onde se ergue a Ampulheta Fantasma, plantada em várias profundidades
      const w=190, h=64, c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').drawImage(areia,0,145,w,h,0,0,w,h);
      sandTex=texture(c); sandTex.magFilter=sandTex.minFilter=T.LinearFilter;
      const mat=surface(sandTex,{soft:1,depthWrite:false,defines:{SHARP:1}}); mat.uniforms.uTexel.value.set(.5/w,.5/h);
      const p=[], u=[], q=[]; for (const [x,row,z,funda,vira] of [...m.montes].sort((a,b)=>a[2]-b[2])) { const b=p.length/3, X=x*TS+8, y=-row*TS-funda+1, L=vira?w/8:-w/8; p.push(X+L,y+h/4,z, X-L,y+h/4,z, X+L,y,z, X-L,y,z); u.push(0,1,1,1,0,0,1,0); q.push(b,b+2,b+1,b+1,b+2,b+3); }
      const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('uv',new T.Float32BufferAttribute(u,2)); g.setIndex(q);
      const o=new T.Mesh(g,mat); o.frustumCulled=false; o.renderOrder=-30; group.add(o);
    }
    if (m.id==='garden') { // medalhão da estrela à porta do palácio
      rugTex = texture(adro.piso(land)); rugTex.magFilter=rugTex.minFilter=T.LinearFilter;
      const g = new T.BufferGeometry(), yy=-adro.Y+.35; g.setAttribute('position',new T.Float32BufferAttribute([adro.X0+8,yy,BACK, adro.X1-10,yy,BACK, adro.X0+8,yy,FRONT, adro.X1-10,yy,FRONT],3));
      const u0=8/(adro.X1-adro.X0), u1=1-10/(adro.X1-adro.X0); g.setAttribute('uv',new T.Float32BufferAttribute([u0,1,u1,1,u0,0,u1,0],2)); g.setIndex([0,2,1,1,2,3]);
      const mat = surface(rugTex,{defines:{FLAT:1,SHARP:1}}); mat.uniforms.uTexel.value.set(.5/(adro.X1-adro.X0),1/adro.ROWS);
      const floor = new T.Mesh(g,mat); floor.frustumCulled=false; floor.renderOrder=-54; group.add(floor);
    }
    for (const [x,s,y0,y1] of flanks) {
      const w=(FRONT-BACK)*2, h=(y1-y0)*2, tex=texture(window.FFMarmore.lateral(w,h)); sideTex.push(tex);
      tex.magFilter=T.LinearFilter; tex.minFilter=T.LinearMipmapLinearFilter; tex.generateMipmaps=true; tex.anisotropy=8; // vista quase de perfil: sem isso os veios viram pontinhos
      const mat=surface(tex,{depthWrite:false,defines:{SIDE:1}}); mat.uniforms.uTexel.value.set(1/w,1/h);
      const g=new T.PlaneGeometry(FRONT-BACK,y1-y0); g.rotateY(-Math.PI/2); g.translate(x+s*.2,-(y0+y1)/2,(FRONT+BACK)/2);
      const quina=new T.PlaneGeometry(9,y1-y0), q=quina.attributes.uv; for (let n=0;n<q.count;n++) q.setX(n,.93+.07*q.getX(n)); // a borda da frente continua na mesma pedra
      quina.translate(x-s*4.3,-(y0+y1)/2,FRONT-.05);
      for (const geo of [g,quina]) { const o=new T.Mesh(geo,mat); o.frustumCulled=false; o.renderOrder=-56; group.add(o); }
    }
    let railTex = null, rail = null;
    const railArt = m.id==='mir' && E.art('mirante_rail_2x');
    if (railArt) { // balaustrada da Torre Branca: de pé na beirada de trás do piso, onde ele encontra o céu
      const [x0,x1,y,el,er] = [...tops].sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0], w=railArt.width/2, h=railArt.height/2, a=x0-el, c=x1+er;
      const tela=document.createElement('canvas'); tela.width=railArt.width; tela.height=railArt.height; tela.getContext('2d').drawImage(railArt,0,0);
      railTex=texture(tela); railTex.wrapS=T.RepeatWrapping; railTex.magFilter=railTex.minFilter=T.LinearFilter;
      const g=new T.PlaneGeometry(c-a,h), u=g.attributes.uv; for (let n=0;n<u.count;n++) u.setX(n,(a+u.getX(n)*(c-a))/w); g.translate((a+c)/2,h/2-y,BACK+.4);
      const s=surface(railTex,{soft:1,defines:{SHARP:1}}); s.uniforms.uTexel.value.set(.5/tela.width,.5/tela.height);
      rail=new T.Mesh(g,s); rail.frustumCulled=false; rail.renderOrder=BACK+.4; group.add(rail);
      const r2=new T.Mesh(g,caster(railTex)); r2.frustumCulled=false; dark.add(r2);
    }
    let weeds = null;
    const tileTex = [];
    if (pisos.has(m.id)) { // lajes gastas e rachaduras sobre todos os chãos do lugar
      const chaos=[...tops,...steps.map(s=>[s.x,s.x+s.w,s.y,0,0])], porPiso=new Map(); for (const t of chaos) { const k=pisos.estrado(m.id,t[2]); porPiso.has(k)?porPiso.get(k).push(t):porPiso.set(k,[t]); }
      for (const [k,lista] of porPiso) {
        const tex = texture(pisos.lajes(k)); tex.wrapS=T.RepeatWrapping; tex.magFilter=tex.minFilter=T.LinearFilter; tileTex.push(tex);
        const p=[],u=[],q=[]; for (const [x0,x1,y,el,er] of lista) { const b=p.length/3, a=x0-el, c=x1+er, yy=-y+.2; p.push(a,yy,BACK, c,yy,BACK, a,yy,FRONT, c,yy,FRONT); const s=pisos.desenho(k)?16-(a+c)/2:y*3; u.push((a+s)*2/pisos.W,1,(c+s)*2/pisos.W,1,(a+s)*2/pisos.W,0,(c+s)*2/pisos.W,0); q.push(b,b+2,b+1,b+1,b+2,b+3); }
        const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); g.setAttribute('uv',new T.Float32BufferAttribute(u,2)); g.setIndex(q);
        const mat=surface(tex,{depthWrite:false,defines:{FLAT:1,SHARP:1}}); mat.uniforms.uTexel.value.set(1/pisos.W,1/pisos.ROWS);
        const floor=new T.Mesh(g,mat); floor.frustumCulled=false; floor.renderOrder=-55; group.add(floor);
      }
      if (m.id==='id') { weeds=plant({map:m,realm,deco:dTex,size:new T.Vector2(pw,ph),fields:tops.map(([a,b,y])=>[a,b,y,false]),uniforms:U,shaders:{V:GRASS_V,F:GRASS_F,LIGHTS:MAXL},crevices:true}); if(weeds)group.add(weeds.group); } // brotos entre as lajes
    }
    const RUGS = {castle:tapete, ic:tapeteIomadh, gc:pisos.tapeteGilead, ec:pisos.tapeteEhrein};
    if (RUGS[m.id]) { // passadeiras das cortes, à frente da mobília, por onde Idhrí caminha
      const [x0,x1,y] = tops.filter(t=>t[2]>m.h*TS*.5).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0] || [0,0,0];
      const n = Math.floor((x1-x0-48)*2/RUG_MODULE);
      if (n>0) {
        rugTex = texture(RUGS[m.id](n)); const w=(n*RUG_MODULE+RUG_FRINGE*2)/2, cx=(x0+x1)/2, zb=-22, zf=11, yy=-y+.35;
        const g = new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute([cx-w/2,yy,zb, cx+w/2,yy,zb, cx-w/2,yy,zf, cx+w/2,yy,zf],3));
        g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2)); g.setIndex([0,2,1,1,2,3]);
        rugTex.magFilter=rugTex.minFilter=T.LinearFilter;
        const mat = surface(rugTex,{defines:{FLAT:1,SHARP:1}}); mat.uniforms.uTexel.value.set(1/(w*2),1/RUG_ROWS);
        const rug = new T.Mesh(g,mat); rug.frustumCulled=false; rug.renderOrder=-54; group.add(rug);
      }
    }
    const b2 = new T.Mesh(block,caster(tTex,PLANE_V)); b2.material.defines={BLOCK:1}; b2.frustumCulled=false;
    const d2 = new T.Mesh(deco.geometry,caster(decoTex)); d2.frustumCulled=false;
    const f2 = new T.Mesh(face0.geometry,caster(tTex)); f2.frustumCulled=false; dark.add(b2,d2,f2); if(turf)dark.add(turf.dark); if(weeds)dark.add(weeds.dark);
    let finas=null; if (natural&&thins.length) { // onde a frente das plataformas finas encobre quem passa por trás
      const d=new Uint8Array(m.w*m.h); for (const [x0,x1,y] of thins) { const j=Math.round((y-1)/TS); for (let i=x0/TS;i<x1/TS;i++) d[j*m.w+i]=y-j*TS+32; }
      const mapa=new T.DataTexture(d,m.w,m.h,T.RedFormat); mapa.unpackAlignment=1; mapa.needsUpdate=true; finas={mapa,arte:fTex}; }
    return {id:m.id, map:m, finas, face0, tex:tTex, size:new T.Vector2(pw,ph), lamps:guardados.find(g=>g.map===m.hd2dBase)?.lamps??lampsIn(parts.deco), group, dark, free(){rugTex?.dispose();sandTex?.dispose();finas?.mapa.dispose();railTex?.dispose();rail?.geometry.dispose();for(const t of sideTex)t.dispose();tileTex.forEach(t=>t.dispose());weeds?.free();stepTex?.dispose();puffs?.dispose();decoTex.dispose();turf?.free();for(const g of [block,face0.geometry,deco.geometry])g.dispose(); spikes?.dispose();tTex.dispose();fTex.dispose();dTex.dispose();}};
  }
  // Fontes de luz lidas da própria arte: aglomerados de pixels quentes e claros (janelas, lanternas, velas, brasas).
  function lampsIn(c) {
    const w=c.width>>2, h=c.height>>2, s=document.createElement('canvas'); s.width=w; s.height=h;
    const x=s.getContext('2d',{willReadFrequently:true}); x.drawImage(c,0,0,w,h);
    const d=x.getImageData(0,0,w,h).data, cell=12, gw=Math.ceil(w/cell), acc=new Map();
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4,r=d[k],g=d[k+1],b=d[k+2];
      if(d[k+3]<200||r<205||g<120||b>150||r-b<90)continue;
      const id=(j/cell|0)*gw+(i/cell|0),a=acc.get(id)||{n:0,x:0,y:0,r:0,g:0,b:0}; a.n++;a.x+=i;a.y+=j;a.r+=r;a.g+=g;a.b+=b;acc.set(id,a);}
    const all=[...acc.values()].filter(a=>a.n>4).map(a=>({x:a.x/a.n*2,y:a.y/a.n*2,n:a.n,color:'rgb('+[a.r,a.g*.86,a.b*.62].map(v=>Math.round(v/a.n)).join(',')+')'})).sort((p,q)=>q.n-p.n), out=[];
    for(const a of all){ if(out.some(o=>Math.hypot(o.x-a.x,o.y-a.y)<44))continue; out.push(a); }
    return out.map(a=>({...a,power:Math.min(1,.28+a.n/70),r:46}));
  }
  const guardados = [];
  function ensureGround(m, room) {
    const id = room ? null : m;
    if ((ground?.map ?? null) === id) return;
    if (ground) { // o mapa de onde se veio fica guardado: voltar por uma porta não monta nada de novo
      scene.remove(ground.group); shadowScene.remove(ground.dark);
      if (ground.map.hd2dSplit) ground.free(); else { guardados.push(ground); if (guardados.length>2) guardados.shift().free(); }
      ground=null; }
    if (id) {
      const k = guardados.findIndex(g=>g.map===m); ground = k<0 ? buildGround(m) : guardados.splice(k,1)[0];
      scene.add(ground.group); shadowScene.add(ground.dark); }
  }

  /* ---- alvos e passes ---- */
  const pass = (fs, uniforms) => new T.ShaderMaterial({vertexShader:QUAD_V, fragmentShader:fs, depthTest:false, depthWrite:false, uniforms});
  const P = {
    half:pass(HALF_F,{tC:{value:null},tD:{value:null},uPx:{value:new T.Vector2()},uNF:{value:new T.Vector2()},uDist:{value:DIST},uFocus:{value:new T.Vector4()}}),
    blur:pass(BLUR_F,{tC:{value:null},uPx:{value:new T.Vector2()}}),
    bright:pass(BRIGHT_F,{tC:{value:null},uPx:{value:new T.Vector2()},uKnee:{value:.8}}),
    gauss:pass(GAUSS_F,{tC:{value:null},uDir:{value:new T.Vector2()}}),
    rays:pass(RAYS_F,{tC:{value:null},uSunPos:{value:new T.Vector2()}}),
    final:pass(FINAL_F,{tC:{value:null},tB:{value:null},tG1:{value:null},tG2:{value:null},tR:{value:null},uTime:{value:0},uBloom:{value:.5},uRays:{value:.3},uRayCol:{value:new T.Color()},
      uLift:{value:new T.Color()},uGain:{value:new T.Color()},uSat:{value:1},uContrast:{value:1},uExposure:{value:1},uVig:{value:.5},uRes:{value:new T.Vector2()}}),
  };
  function resize(scale) {
    if (targets && S===scale) return;
    if (targets) for (const t of Object.values(targets)) t.dispose();
    S = scale; const w=W*S,h=H*S, rt=(d,depth)=>{const t=new T.WebGLRenderTarget(Math.round(w/d),Math.round(h/d),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:!!depth});return t;};
    targets = {main:rt(1,1),half:rt(2),blur:rt(2),b1:rt(S),b2:rt(S),c1:rt(S*2),c2:rt(S*2),rays:rt(S)};
    targets.main.depthTexture = new T.DepthTexture(w,h,T.UnsignedIntType);
    gl.setSize(w,h,false);
  }
  function draw(mat, to) { quad.material = mat; gl.setRenderTarget(to); gl.render(quadScene, flat); }

  const near = 200, farZ = 2400, col = new T.Color(), v3 = new T.Vector3();
  const lin = (h, k=1, out=col) => out.set(h).convertSRGBToLinear().multiplyScalar(k);
  const arena = createArena({T, G, U, MAXL, W, H, still:E.still, scene, shadowScene, plane, planes, renderer:gl});
  function lights(m, cx, cy, mood) {
    const L = []; arena.lights(L,cx,cy);
    for (const l of G.lights||[]) {
      const u=l.x-cx, v=l.y-cy; if (u<-140||u>W+140||v<-140||v>H+140) continue;
      const f = E.still()?1:1+.07*Math.sin(G.tick*.13+l.x)+.05*Math.sin(G.tick*.31+l.y);
      L.push([l.x,-l.y,-8,Math.max(70,l.r*2.3),l.color,l.power*mood.lamps*f,Math.hypot(u-W/2,v-H/2)]);
    }
    for (const l of ground?.lamps||[]) {
      const u=l.x-cx, v=l.y-cy; if (u<-110||u>W+110||v<-110||v>H+110) continue;
      const f = E.still()?1:1+.05*Math.sin(G.tick*.11+l.x)+.04*Math.sin(G.tick*.29+l.y);
      L.push([l.x,-l.y,DEPTH.deco+16,96,l.color,l.power*mood.lamps*.42*f,Math.hypot(u-W/2,v-H/2)]);
    }
    // o que brilha por si ilumina pedra, relva e personagens por perto
    if (window.FFVfx) for (const l of FFVfx.luzes.splice(0).sort((a,b)=>b.forca*b.r-a.forca*a.r).slice(0,3)) L.push([cx+l.u,-(cy+l.v),12,Math.min(190,Math.max(50,l.r)),l.cor,Math.min(1,l.forca)*.85,-1]);
    const p=G.player;
    if (p && mood.hero) L.push([p.x,-(p.y-20),26,96,mood.heroColor,mood.hero,0]);
    L.sort((a,b)=>a[6]-b[6]);
    const n=Math.min(MAXL,L.length); U.uLN.value=n;
    for(let i=0;i<n;i++){const l=L[i];U.uLP.value[i].set(l[0],l[1],l[2],l[3]);lin(l[4],l[5]);U.uLC.value[i].set(col.r,col.g,col.b);}
  }

  function frame(x) {
    if (failed || !G.map) return false;
    try { return paint(x); }
    catch (e) { failed = true; console.error('HD-2D desligado', e); return false; }
  }
  function paint(x) {
    const t0 = performance.now(), m = G.map;
    paintNo++; for (const p of Object.values(planes)) p.used = p.clean = false;
    arena.begin(m); const view = E.planes(plane); if (!view) return false; arena.frame(view.x,view.y,q.scale);
    resize(q.scale); ensureGround(m, view.room);
    const {x:cx, y:cy} = view, mood = moodFor(m, G, E.kingdom);
    for (const [name,p] of Object.entries(planes)) {
      if (p.used && name!=='actors' && p.az?.vazio()) p.used = false; // o que ficou na textura só é apagado quando o plano voltar a ser usado
      if (p.mesh) { p.mesh.visible = p.used; if (p.over) p.over.visible = p.used; if (p.solid) p.solid.visible = p.used; if (p.shadow) p.shadow.visible = p.used; }
      if (!p.used) continue;
      if (p.az) p.az.envia(p.tex); else if (p.fresh) p.tex.needsUpdate = true; if (p.mesh) layPlane(p,name,cx,cy);
    }
    // lente deslocada
    const k = near/DIST; cam.position.set(cx+W/2,-(cy+EYE),DIST);
    cam.projectionMatrix.makePerspective(-W/2*k,W/2*k,EYE*k,(EYE-H)*k,near,farZ);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    // luz principal, presa à grade do mapa de sombra para não cintilar
    U.uSunDir.value.set(...mood.dir).normalize();
    const gx=Math.round((cx+W/2)/8)*8, gy=-Math.round((cy+H/2)/8)*8;
    sun.position.set(gx,gy,-10).addScaledVector(U.uSunDir.value,700); sun.up.set(0,1,0); sun.lookAt(gx,gy,-10); sun.updateMatrixWorld();
    U.uShadowM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(sun.projectionMatrix).multiply(sun.matrixWorldInverse);
    lin(mood.sun,mood.sunK,U.uSun.value); lin(mood.sky,mood.skyK,U.uSky.value); lin(mood.ground,mood.groundK,U.uGround.value);
    { // calibração: longe das lâmpadas, uma face iluminada devolve a cor original da arte, só com um leve tom do lugar
      const d=Math.max(0,(U.uSunDir.value.z+.35)/1.35), s=U.uSun.value, k=U.uSky.value, g=U.uGround.value;
      const t=['r','g','b'].map(c=>(k[c]+g[c])/2+s[c]*d), l=t[0]*.3+t[1]*.6+t[2]*.1;
      ['r','g','b'].forEach((c,i)=>{const f=1/(l*Math.pow(t[i]/l,.85)); s[c]*=f;k[c]*=f;g[c]*=f;});
    }
    lin(mood.fog,1,U.uFog.value); U.uFogK.value.set(mood.fogFar,mood.fogLow); U.uShade.value=mood.shade; U.uGloss.value=mood.gloss;
    U.uTime.value=E.still()?0:G.tick/60; U.uView.value.set(cx,cy,W,H); U.uActors.value=planes.actors?.tex||null; { const d=planes.deco, o=d?.at||{x:cx,y:cy}; U.uLive.value=d?.tex||null; if(d)U.uLiveV.value.set(o.x-d.pad,o.y-d.pad,W+2*d.pad,H+2*d.pad); }
    { const f=ground?.finas; U.uThin.value=f?.mapa||null; U.uFront.value=f?.arte||null; U.uThinSize.value.set(f?m.w:0,m.h);
      if (f) { let n=0; const pe=(x,y)=>{ if(n<8) U.uPes.value[n++].set(x,y); }; if(G.player)pe(G.player.x,G.player.y); // solas de quem está em cena
        for (const e of G.ents) if (e.draw&&(e.type==='npc'||e.type==='enemy'||e.type==='moorCompanion')&&e.x>cx-20&&e.x<cx+W+20&&Number.isFinite(e.y)) pe(e.x,e.y); while(n<8)U.uPes.value[n++].set(-9999,0); } }
    lights(m,cx,cy,mood); if(G.player)U.uHeroX.value.set(G.player.x,G.player.y);

    gl.setRenderTarget(shadowRT); gl.clear(); gl.render(shadowScene,sun);
    lin(view.room?'#1a1322':mood.fog,1); gl.setClearColor(col,1); gl.setRenderTarget(targets.main); gl.clear(); gl.render(scene,cam);

    const w=W*S,h=H*S, U1=P.half.uniforms;
    U1.tC.value=targets.main.texture; U1.tD.value=targets.main.depthTexture; U1.uPx.value.set(1/w,1/h); U1.uNF.value.set(near,farZ); U1.uFocus.value.set(...mood.focus);
    draw(P.half,targets.half);
    P.blur.uniforms.tC.value=targets.half.texture; P.blur.uniforms.uPx.value.set(2/w,2/h); draw(P.blur,targets.blur);
    P.bright.uniforms.tC.value=targets.half.texture; P.bright.uniforms.uPx.value.set(2/w,2/h); P.bright.uniforms.uKnee.value=mood.knee; draw(P.bright,targets.b1);
    const g=P.gauss.uniforms, go=(a,b,dx,dy)=>{g.tC.value=a.texture;g.uDir.value.set(dx,dy);draw(P.gauss,b);};
    if (mood.rays && !view.room) { P.rays.uniforms.tC.value=targets.b1.texture; P.rays.uniforms.uSunPos.value.set(...mood.sunPos); draw(P.rays,targets.rays); }
    go(targets.b1,targets.b2,1/W,0); go(targets.b2,targets.b1,0,1/H);
    go(targets.b1,targets.c1,2/W,0); go(targets.c1,targets.c2,0,2/H); go(targets.c2,targets.c1,3.5/W,0); go(targets.c1,targets.c2,0,3.5/H);
    const f=P.final.uniforms;
    f.tC.value=targets.main.texture; f.tB.value=targets.blur.texture; f.tG1.value=targets.b1.texture; f.tG2.value=targets.c2.texture; f.tR.value=targets.rays.texture;
    f.uTime.value=G.tick%600; f.uBloom.value=view.room?.18:mood.bloom; f.uRays.value=view.room?0:mood.rays; lin(mood.sun,1,f.uRayCol.value); f.uLift.value.set(mood.lift).convertSRGBToLinear(); f.uGain.value.set(mood.gain);
    U.uAir.value=mood.air||1; f.uSat.value=mood.sat; f.uContrast.value=mood.contrast; f.uExposure.value=mood.exposure; f.uVig.value=mood.vig; f.uRes.value.set(w,h);
    draw(P.final,null);
    nearTint = m.id==='highwoods_river'&&planes.near?.used ? mood.near : null; // no rio, o primeiro plano entra depois da água
    if (planes.near?.used && !nearTint) {
      const n=planes.near.mat.uniforms; n.uTint.value.set(mood.near).convertLinearToSRGB(); /* passe final: já em sRGB */ const p=G.player; if(p)n.uHero.value.set((p.x-cx)/W,1-(p.y-16-cy)/H);
      draw(planes.near.mat,null);
    }
    x.save(); x.setTransform(1,0,0,1,0,0); x.imageSmoothingEnabled = S!==4; x.imageSmoothingQuality = 'high'; x.drawImage(canvas,0,0,x.canvas.width,x.canvas.height); x.restore();
    stats.ms = stats.ms*.9+(performance.now()-t0)*.1; pace();
    return true;
  }
  /* Na tela de título, a placa de vídeo já compila (em paralelo) todos os shaders dos mapas e das arenas. Sem isso, cada
     material novo travava a primeira entrada. Os materiais ficam guardados: é o que mantém os programas vivos. */
  const quentes = [];
  function aquece() {
    if (failed || quentes.length || G.map) return;
    resize(q.scale);
    for (const n of [...Object.keys(DEPTH),'near']) plane(n).imageSmoothingEnabled;
    for (const p of Object.values(planes)) p.used = p.clean = false;
    const nada = new T.DataTexture(new Uint8Array(4),1,1), S = (defines,o={}) => surface(nada,{...o,defines}); nada.needsUpdate = true;
    const mistura = {transparent:true,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
    const G_ = (defines,o) => new T.ShaderMaterial({vertexShader:GRASS_V,fragmentShader:GRASS_F,side:T.DoubleSide,defines:{MAXL,...defines},...o});
    const claros = [S({BLOCK:1},{vs:PLANE_V,blend:false}), S({SHARP:1}), S({SHARP:1,ROCK:1}), S({FLAT:1,SHARP:1}), S({SIDE:1}), ...DEFINES.map(([d,o])=>G_(d,{...mistura,...o})),
      new T.ShaderMaterial({vertexShader:SURFACE_V,fragmentShader:POND_F,defines:{MAXL},side:T.DoubleSide,transparent:true})];
    const bloco = caster(nada,PLANE_V); bloco.defines = {BLOCK:1};
    const sombras = [caster(nada), bloco, G_({CARD:1,CAST:1},{})];
    const junta = l => { const s = new T.Scene(); for (const m of l) s.add(new T.Mesh(quad.geometry,m)); quentes.push(...l); return s; };
    const [luta,vulto] = arena.aquece();
    const faz = (alvo,cena,c) => { gl.setRenderTarget(alvo); gl.compile(cena,c); };
    faz(targets.main,junta(claros),cam); faz(targets.main,scene,cam); faz(targets.main,luta,cam);
    faz(shadowRT,junta(sombras),sun); faz(shadowRT,shadowScene,sun); faz(shadowRT,vulto,sun);
    faz(targets.half,junta([P.half,P.blur,P.bright,P.gauss,P.rays]),flat); faz(null,junta([P.final,planes.near.mat]),flat);
  }
  adianta(); // folhas de relva
  if (document.readyState==='complete') setTimeout(aquece,300); else addEventListener('load',()=>setTimeout(aquece,300),{once:true});
  /* Silhuetas do primeiro plano por cima da água do rio, com o mesmo desfoque e a mesma abertura em torno de Idhrí. */
  let nearTint = null, veil = null;
  function overWater(x) {
    if (!nearTint) return;
    const s = planes.near.c, v = veil ||= document.createElement('canvas'); if (v.width!==s.width>>1) { v.width=s.width>>1; v.height=s.height>>1; } // meia resolução: já sai desfocado
    const c = v.getContext('2d'), p = G.player; c.globalCompositeOperation='source-over'; c.globalAlpha=1; c.clearRect(0,0,v.width,v.height);
    c.filter='blur(2px)'; c.drawImage(s,0,0,v.width,v.height); c.filter='none';
    c.globalCompositeOperation='source-in'; c.fillStyle=nearTint; c.fillRect(0,0,v.width,v.height);
    if (p) { const k=v.height, u=p.x-G.cam.x, w=p.y-16-G.cam.y, g=c.createRadialGradient(u,w,k*.12,u,w,k*.42); g.addColorStop(0,'rgba(0,0,0,.83)'); g.addColorStop(1,'rgba(0,0,0,0)');
      c.globalCompositeOperation='destination-out'; c.fillStyle=g; c.fillRect(0,0,v.width,v.height); }
    x.save(); x.setTransform(1,0,0,1,0,0); x.globalAlpha=.94; x.imageSmoothingEnabled=true; x.drawImage(v,0,0,x.canvas.width,x.canvas.height); x.restore();
  }
  // Mede o ritmo real dos quadros; em máquinas lentas cai para 800×450, que ainda é a densidade nativa da arte.
  let lastT=0; const stats={ms:0,fps:60,get scale(){return q.scale;}};
  function pace() {
    const t=performance.now(), d=t-lastT; lastT=t; if (d>200||d<4||G.state!=='play') return; // na pausa o desenho é espaçado de propósito
    stats.fps=stats.fps*.95+1000/d*.05; frames++;
    if (frames>150&&q.scale>2&&!api.lock) { slow = stats.fps<46?slow+1:0; if (slow>60) { q.scale=q.scale>3?3:2; frames=0; slow=0; } }
  }
  // boca de um vão de água vista na beirada da frente: borda e margens já projetadas na tela
  const mouth = (gx0,gx1,level) => { const k=DIST/(DIST-FRONT), X=x=>W/2+(x-G.cam.x-W/2)*k, Y=y=>EYE+(y-G.cam.y-EYE)*k, back=sy=>(sy-EYE)/k+EYE+G.cam.y;
    const bank=(gx,s)=>sy=>{ const y=Math.floor(back(sy)*2)/2, c=Math.round(ragged(gx+s,y,Math.max(0,y-320))*2)/2; return X(gx+s*-c); };
    return {lip:Y(level), left:bank(gx0,1), right:bank(gx1,-1)}; };
  const farShore = level => { const k=DIST/(DIST-BACK); return EYE+(level-G.cam.y-EYE)*k+G.cam.y; }; // onde a margem de trás de um tanque aparece, em coordenadas do mapa
  // ponto da superfície de um tanque visto na tela: f vai da margem de trás (0) à da frente (1)
  const pond = (gx,level,f) => { const z=BACK+(FRONT-BACK)*f, k=DIST/(DIST-z); return [W/2+(gx-G.cam.x-W/2)*k, EYE+(level-G.cam.y-EYE)*k, k]; };
  const api = window.FFHD2D = {farShore, pond, arena, frame, mouth, overWater, stats, planes, lock:false, quality(s){q.scale=s;api.lock=true;}, get programs(){return gl.info.programs.length;}, get ground(){return ground;}};
}
