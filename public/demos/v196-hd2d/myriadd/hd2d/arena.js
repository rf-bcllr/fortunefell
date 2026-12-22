// Arenas de guardião em HD-2D. O corpo vem pronto de ff160/*3d.js (mesmos pixels de sempre) e ganha aqui
// normais e profundidade do próprio modelo, sombra no chão e na parede, luz dos ataques, névoa e fachos.
// O corpo fica no plano z=0: o ponto de acerto é exatamente o que se vê. O volume entra só na luz.
import {SURFACE_V, SHADOW_F, LIT_F} from './shaders.js?v=21';

const LIGHTING = LIT_F.slice(LIT_F.indexOf('uniform vec3 uSunDir'), LIT_F.indexOf('#ifdef BLOCK'));
const LIN = `vec3 toLin(vec3 c){return pow(max(c,0.),vec3(2.2));}`;
// Luzes pontuais: soma com meia-volta para o lado escuro nunca virar um recorte preto.
const LAMPS = `vec3 lamps(vec3 p,vec3 n,float wrap){ vec3 c=vec3(0.); for(int i=0;i<MAXL;i++){ if(i>=uLN)break; vec3 v=uLP[i].xyz-p; float r=length(v),a=max(0.,1.-r/uLP[i].w); c+=uLC[i]*a*a*max(0.,(dot(n,v/max(r,1.))+wrap)/(1.+wrap)); } return c; }`;
const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}`;

const BODY_F = `uniform sampler2D uMap,uRelief; uniform vec2 uTexel; uniform float uFloor,uAlpha,uRelK,uBounce; varying vec2 vUv; varying vec3 vP;
${LIGHTING}${LIN}${LAMPS}
void main(){
  if(vP.y<uFloor-1.)discard;
  vec4 t=texture2D(uMap,vUv); if(t.a<.02)discard; vec3 c=toLin(t.rgb/t.a);
  vec4 q=texture2D(uRelief,vUv); vec2 g=(q.xy*2.-1.)*uRelK;
  vec2 e=uTexel; vec3 lw=vec3(.3,.6,.1); // o entalhe pintado também inclina a face
  vec4 A=texture2D(uMap,vUv-vec2(e.x,0.)),B=texture2D(uMap,vUv+vec2(e.x,0.)),C=texture2D(uMap,vUv-vec2(0.,e.y)),D=texture2D(uMap,vUv+vec2(0.,e.y));
  vec2 bump=vec2(dot(A.rgb-B.rgb,lw),dot(C.rgb-D.rgb,lw))*min(min(A.a,B.a),min(C.a,D.a));
  vec3 n=normalize(vec3(g+bump*.9,sqrt(max(.08,1.-dot(g,g)))));
  vec3 p=vec3(vP.xy,(q.z*128.-64.)*uRelK);
  float up=vP.y-uFloor, d=max(0.,(dot(n,uSunDir)+.35)/1.35);
  vec3 l=mix(uGround,uSky,n.y*.5+.5)+uSun*d;
  l=mix(vec3(1.),l,1.15);
  l*=mix(.55,1.,smoothstep(-2.,24.,up));                              // contato com o piso
  l+=uGround*uBounce*max(0.,.35-n.y)*smoothstep(70.,0.,up);           // luz devolvida pelo piso
  vec2 s=uTexel*4.; float edge=1.-min(min(texture2D(uMap,vUv+vec2(s.x,0.)).a,texture2D(uMap,vUv-vec2(s.x,0.)).a),texture2D(uMap,vUv+vec2(0.,s.y)).a);
  l+=uSun*edge*max(0.,n.x*sign(-uSunDir.x)+n.y*.7+.25)*.3;            // contraluz na silhueta
  l+=lamps(p,n,.15);
  float lum=dot(c,lw), hot=smoothstep(.55,.95,lum)*step(.12,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));
  c*=mix(l,max(l,vec3(1.15)),hot); float a=t.a*uAlpha; gl_FragColor=vec4(c*a,a); }`;

const WALL_F = `uniform sampler2D uMap,uBody; uniform vec2 uTexel,uCast; uniform mat3 uInv; uniform float uHas,uFloor,uDim; varying vec2 vUv; varying vec3 vP;
${LIGHTING}${LIN}${LAMPS}
uniform vec4 uScreen;
void main(){
  vec4 t=texture2D(uMap,vUv); vec3 c=toLin(t.rgb/max(t.a,.01)), lw=vec3(.3,.6,.1);
  vec2 e=uTexel*2.; float gx=dot(texture2D(uMap,vUv-vec2(e.x,0.)).rgb-texture2D(uMap,vUv+vec2(e.x,0.)).rgb,lw),gy=dot(texture2D(uMap,vUv-vec2(0.,e.y)).rgb-texture2D(uMap,vUv+vec2(0.,e.y)).rgb,lw);
  vec3 n=normalize(vec3(vec2(gx,gy)*1.6,1.));
  vec2 w=vec2(uScreen.x+vUv.x*uScreen.z,-(uScreen.y+(1.-vUv.y)*uScreen.w)); // posição na grade do jogo
  float sh=0.; if(uHas>0.)for(int i=0;i<9;i++){ float a=float(i)*2.4,r=sqrt(float(i)/9.)*13.; vec2 b=(uInv*vec3(w-uCast+vec2(cos(a),sin(a))*r,1.)).xy; sh+=(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.)?texture2D(uBody,b).a:0.; }
  float up=w.y-uFloor; vec3 l=vec3(uDim)*(1.-.68*uHas*sh/9.)*mix(.72,1.,smoothstep(0.,60.,up));
  l+=lamps(vec3(w,-70.),n,.1)*.9; gl_FragColor=vec4(c*l,1.); }`;

const FOG_F = `uniform float uAmt,uH,uFloor,uSeed; uniform vec3 uTint; varying vec2 vUv; varying vec3 vP;
${LIGHTING}${NOISE}
void main(){ vec2 p=floor(vP.xy)+.5; float up=(p.y-uFloor)/uH; if(up<0.||up>1.)discard;
  float t=uTime*(.7+uSeed*.13); vec2 q=vec2(p.x*.021+uSeed*7.+t*.09,p.y*.055-t*.05);
  float f=vn(q)*.6+vn(q*2.3+vec2(-t*.13,uSeed))*.4; f=smoothstep(.34+up*.3,.86+up*.14,f+.12)*(1.-up)*smoothstep(0.,.06,up);
  f=floor(f*14.+h2(p)*.8)/14.; if(f<=0.)discard;
  vec3 c=uTint; for(int i=0;i<MAXL;i++){ if(i>=uLN)break; float a=max(0.,1.-length(uLP[i].xyz-vec3(p,vP.z))/uLP[i].w); c+=uLC[i]*a*a*.16; }
  float a=f*uAmt; gl_FragColor=vec4(c*a,a); }`;

const SHAFT_F = `uniform vec3 uTint; uniform float uAmt; varying vec2 vUv; varying vec3 vP; uniform float uTime; ${NOISE}
void main(){ vec2 p=floor(vP.xy*2.)/2.; float x=vUv.x, y=1.-vUv.y;
  float side=smoothstep(0.,.32,x)*smoothstep(1.,.68,x), ray=.45+.55*vn(vec2(x*11.+uTime*.05,1.7)), dust=.72+.5*vn(p*vec2(.045,.03)+vec2(uTime*.11,uTime*-.07));
  float a=side*ray*dust*smoothstep(0.,.08,y)*mix(1.,.28,y)*uAmt; gl_FragColor=vec4(uTint*a,0.); }`;

const CONTACT_F = `uniform sampler2D uMap; uniform mat3 uInv; uniform float uFloor,uAmt; varying vec2 vUv; varying vec3 vP;
void main(){ float back=max(0.,-vP.z-1.), front=max(0.,vP.z-1.), sp=2.+back*.5+front*.7, s=0.;
  for(int i=0;i<7;i++){ float o=(float(i)-3.)*sp; vec2 b=(uInv*vec3(vP.x-back*.3+o,uFloor+3.+back*.35,1.)).xy; s+=(b.x>0.&&b.x<1.)?texture2D(uMap,b).a:0.; }
  float a=s/7.*uAmt*smoothstep(46.,4.,back)*smoothstep(13.,2.,front); gl_FragColor=vec4(0.,0.,0.,a); }`;

const MOTE_V = `attribute vec4 seed; uniform float uTime,uPx; uniform vec4 uBox; varying float vA; varying vec3 vP;
void main(){ vec3 p; p.x=uBox.x+mod(seed.x*uBox.z+uTime*(2.+seed.w*4.)+sin(uTime*.4+seed.y*40.)*5.-uBox.x,uBox.z); p.y=uBox.y+mod(seed.y*uBox.w-uTime*(1.5+seed.w*2.5)-uBox.y,uBox.w); p.z=-60.+seed.z*62.;
  vP=p; vA=.35+.65*sin(uTime*(.5+seed.w)+seed.x*50.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_PointSize=uPx*(seed.w>.8?1.:.5); }`;
const MOTE_F = `varying float vA; varying vec3 vP; uniform vec3 uTint;
${LIGHTING}
void main(){ vec3 c=uTint*.16; for(int i=0;i<MAXL;i++){ if(i>=uLN)break; float a=max(0.,1.-length(uLP[i].xyz-vP)/uLP[i].w); c+=uLC[i]*a*a*.6; } gl_FragColor=vec4(c*max(0.,vA),0.); }`;

/* cenário de cada luta: parede, névoa, facho [x a partir do guardião, largura no alto, largura embaixo, desvio, força] */
const SETS = {
  gd:{dim:.46, fog:'#a88ae6', fogAmt:.30, fogH:42, shaft:'#e9c8ff', shafts:[[-128,34,92,58,.40],[96,26,70,40,.24]], cast:[24,8], bounce:.5},
  id:{dim:.46, fog:'#d99a5c', fogAmt:.26, fogH:38, shaft:'#ffd696', shafts:[[-118,30,96,64,.42],[64,24,72,46,.26]], cast:[22,8], bounce:.4},
  ed:{dim:.52, fog:'#8d9cd6', fogAmt:.32, fogH:44, shaft:'#a9bdff', shafts:[[-150,36,104,62,.38],[58,24,74,40,.22]], cast:[26,8], bounce:.5},
};
const clamp = (v,a=0,b=1) => v<a?a:v>b?b:v;
const IDENTITY = ['#ffcd82','#c9b99e','#d4e5a4','#ff9e58','#7ef9df'];

export function createArena({T, G, U, MAXL, W, H, still, scene, shadowScene, plane, planes, renderer}) {
  const skins = new Map(), nodes = [], group = new T.Group(), dark = new T.Group();
  group.visible = dark.visible = false; scene.add(group); shadowScene.add(dark);
  const blend = {transparent:true, premultipliedAlpha:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor, side:T.DoubleSide};
  const material = (fs, uniforms, o={}) => new T.ShaderMaterial({vertexShader:o.vs||SURFACE_V, fragmentShader:fs, defines:{MAXL}, ...blend, depthWrite:false, ...o.set, uniforms:{...U, ...uniforms}});
  const sheet = (mat, order, parent=group) => {
    const g = new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2)); g.setIndex([0,2,1,1,2,3]);
    const m = new T.Mesh(g,mat); m.frustumCulled=false; m.renderOrder=order; parent.add(m); nodes.push(m); return m;
  };
  const lay = (m, v) => { const a=m.geometry.attributes.position; a.array.set(v); a.needsUpdate=true; };
  const inv = new T.Matrix3(), blank = new T.DataTexture(new Uint8Array(4),1,1); blank.needsUpdate=true;
  const lin = (h, k=1, out=new T.Color()) => out.set(h).convertSRGBToLinear().multiplyScalar(k);
  let kit = null, set = null, body = null, wall = null, wallOld = null, live = false, boss = null;

  function build() {
    const floor={value:0}, map={value:blank}, relief={value:blank}, texel={value:new T.Vector2()}, uInv={value:inv}, fogTint={value:new T.Color()}, shaftTint={value:new T.Color()};
    const k = {floor, map, relief, texel, fogTint, shaftTint};
    k.body = sheet(material(BODY_F,{uMap:map,uRelief:relief,uTexel:texel,uFloor:floor,uAlpha:{value:1},uRelK:{value:1},uBounce:{value:.5}},{set:{depthWrite:true,depthFunc:T.AlwaysDepth}}),16);
    k.contact = sheet(material(CONTACT_F,{uMap:map,uInv,uFloor:floor,uAmt:{value:.85}}),-40);
    k.fogs = [[-42,.9,1],[-27,.85,2],[-13,.7,3],[2,.42,4]].map(([z,a,seed]) => { const m=sheet(material(FOG_F,{uAmt:{value:a},uH:{value:40},uFloor:floor,uSeed:{value:seed},uTint:fogTint},{set:z>0?{depthTest:false}:{}}),z>0?17:-30+z/10); m.userData={z,a}; return m; });
    k.shafts = [0,1].map(i => { const m=sheet(material(SHAFT_F,{uTint:shaftTint,uAmt:{value:0}}),i?-22:15.6); m.userData.z=i?-52:-9; return m; });
    // três fatias dão corpo à sombra: um cartão único deixaria só um risco no piso
    const cut = new T.ShaderMaterial({vertexShader:SURFACE_V,fragmentShader:SHADOW_F,side:T.DoubleSide,uniforms:{uMap:map}});
    k.slices = [-20,-8,5].map(z => { const m=sheet(cut,0,dark); m.userData.z=z; return m; });
    const N=70, g=new T.BufferGeometry(), seed=new Float32Array(N*4); let r=7; const rnd=()=>(r=(r*16807)%2147483647)/2147483647; for(let i=0;i<N*4;i++)seed[i]=rnd();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3)); g.setAttribute('seed',new T.BufferAttribute(seed,4));
    k.motes = new T.Points(g,material(MOTE_F,{uTint:shaftTint,uPx:{value:4},uBox:{value:new T.Vector4()}},{vs:MOTE_V})); k.motes.frustumCulled=false; k.motes.renderOrder=15.8; group.add(k.motes);
    return k;
  }

  // O modelo entrega a tela dele direto para a placa: 'cor' e 'relevo' (normal xy, profundidade).
  function skin(canvas) {
    let s = skins.get(canvas);
    if (!s) { const make=()=>{const t=new T.CanvasTexture(canvas); t.minFilter=t.magFilter=T.NearestFilter; t.generateMipmaps=false; t.colorSpace=T.NoColorSpace; t.premultiplyAlpha=true; return t;}; s={color:make(),relief:make()}; skins.set(canvas,s); }
    return s;
  }
  const api = {
    get live() { return live; },
    owns(ctx) { return live && ctx===planes.guardian?.ctx; },
    upload(canvas, kind) { const t=skin(canvas)[kind]; t.needsUpdate=true; renderer.initTexture(t); },
    // Tudo que já foi pintado (roda, correntes de trás) vai para o plano de trás; o que vier depois fica na frente do corpo.
    body(ctx, canvas, x, y, w, h) {
      const aura=plane('aura'), m=ctx.getTransform();
      aura.save(); aura.setTransform(1,0,0,1,0,0); aura.drawImage(ctx.canvas,0,0); aura.restore();
      ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='copy'; ctx.fillStyle='rgba(0,0,0,0)'; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore();
      const at=(u,v)=>[(m.a*u+m.c*v+m.e)/2,(m.b*u+m.d*v+m.f)/2];
      body={canvas, alpha:ctx.globalAlpha, q:[at(x,y),at(x+w,y),at(x,y+h),at(x+w,y+h)], w, h, skew:Math.abs(m.b)+Math.abs(m.c)>.02||Math.abs(m.a/m.d)<.6};
      return true;
    },
    begin(map) { live = !!SETS[map.id]; set = SETS[map.id]; body = null; return live; },
    frame(cx, cy, scale) {
      group.visible = dark.visible = live;
      const sky = planes.sky;
      if (sky?.mesh) {
        if (live) { if (!wall) wall=material(WALL_F,{uMap:sky.mat.uniforms.uMap,uBody:{value:blank},uTexel:{value:new T.Vector2(1/sky.c.width,1/sky.c.height)},uCast:{value:new T.Vector2()},uInv:{value:inv},uHas:{value:0},uFloor:{value:0},uDim:{value:.8},uScreen:{value:new T.Vector4()}},{set:{depthWrite:true}}); sky.mesh.material=wall; }
        else sky.mesh.material=sky.mat;
        for (const [n,near,away] of [['sky',-112,-1500],['far',-106,-620],['mid',-100,-260],['street',-94,-105]]) if (planes[n]) planes[n].z = live?near:away;
      }
      if (!live) return;
      kit ||= build();
      boss = G.ents.find(e=>e.type==='boss');
      const by=boss?boss.y:cy+H, k=kit, has=!!body; k.floor.value=-by;
      k.fogTint.value.copy(lin(set.fog,.4)); k.shaftTint.value.copy(lin(set.shaft));
      for (const m of [k.body,k.contact,...k.slices]) m.visible=has;
      planes.guardian.mat.uniforms.uLit.value = has ? .18 : 1; // sem modelo, o sprite volta a receber luz inteira
      wall.uniforms.uHas.value=has&&body.alpha>.5?1:0; wall.uniforms.uFloor.value=-by; wall.uniforms.uDim.value=set.dim; wall.uniforms.uCast.value.set(...set.cast); wall.uniforms.uScreen.value.set(cx,cy,W,H);
      if (has) {
        const s=skin(body.canvas); k.map.value=s.color; k.relief.value=s.relief; wall.uniforms.uBody.value=s.color; k.texel.value.set(1/body.canvas.width,1/body.canvas.height);
        const [a,b,c,d]=body.q.map(([u,v])=>[cx+u,-(cy+v)]), quad=z=>[...a,z,...b,z,...c,z,...d,z];
        lay(k.body,quad(0)); for (const m of k.slices) lay(m,quad(m.userData.z));
        inv.set(b[0]-a[0],a[0]-c[0],c[0], b[1]-a[1],a[1]-c[1],c[1], 0,0,1).invert(); // mundo → textura do corpo
        k.body.material.uniforms.uAlpha.value=body.alpha; k.body.material.uniforms.uRelK.value=body.skew?0:1; k.body.material.uniforms.uBounce.value=set.bounce;
        const mid=(a[0]+b[0])/2; k.contact.material.uniforms.uAmt.value=.85*body.alpha; lay(k.contact,[mid-190,-by+.3,-46, mid+190,-by+.3,-46, mid-190,-by+.3,12.9, mid+190,-by+.3,12.9]);
      }
      for (const m of k.fogs) { const {z,a}=m.userData; m.material.uniforms.uAmt.value=a*set.fogAmt/.3*.5; m.material.uniforms.uH.value=set.fogH*(z>0?.55:1); lay(m,[cx-30,-by+set.fogH,z, cx+W+30,-by+set.fogH,z, cx-30,-by-1,z, cx+W+30,-by-1,z]); }
      k.shafts.forEach((m,i) => { const [x,t,b,drift,f]=set.shafts[i], z=m.userData.z, X=(boss?.homeX??boss?.x??cx)+x, top=-by+236; m.material.uniforms.uAmt.value=f; lay(m,[X,top,z, X+t,top,z, X+drift-b/2+t/2,-by,z, X+drift+b/2+t/2,-by,z]); });
      k.motes.material.uniforms.uBox.value.set(cx,-by,W,215); k.motes.material.uniforms.uPx.value=scale;
    },
    /* Luz que nasce da luta. Entra antes das lanternas do mapa; cada aviso acende na cor do próprio aviso. */
    lights(L, cx, cy) {
      if (!live||!boss) return;
      const y=-boss.y, x=boss.x, beat=still()?1:1+.09*Math.sin(G.tick*.09), add=(X,Y,z,r,color,power,rank=1)=>{ if(power>.02&&X>cx-r&&X<cx+W+r)L.push([X,Y,z,r,color,power*.8,-100+rank]); };
      if (boss.done&&boss.defeatAge==null) return;
      if (boss.kind==='g') {
        const turn=boss.invert>0?Math.sin(clamp(1-boss.invert/54)*Math.PI):0;
        add(x,y+101,24,150,'#a45cff',(.95+turn*1.3)*beat*(boss.reset?.35:1),1);
        add(x-20,y+120,-34,230,'#b27cff',2.1,1);
        if (boss.coreOpen()&&!boss.reset) add(boss.core.x,-boss.core.y,30,120,'#f3b8ff',1.7*beat,0);
        for (const l of boss.lanes) { const hit=l.t<=0; add(l.x,y+(hit?14:7),6,hit?120:58,hit?'#ffdc9a':'#bb7cff',hit?2.6*clamp(1+l.t/14):.5+.9*clamp(1-l.t/60),0); }
      } else if (boss.kind==='i') {
        const wind=boss.windStrength?.()||0;
        add(boss.homeX,y+122,-34,230,'#ff9436',2.3*beat,1);
        if (wind>0) { add(boss.windX(),y+40,20,150,'#ff9b3a',2*wind,0); add(boss.windX(),y+130,10,130,'#ffc46a',1.2*wind,1); }
        for (const m of boss.masks) { if (m.dead) continue; const c=IDENTITY[m.i];
          if (m.state==='warn') { const g=1-m.time/boss.spec.warning; add(m.x,-m.y,34,84,c,.5+1.3*g,0); add(m.targetX,y+7,8,56,c,.35+.6*g,1); }
          else if (m.state==='strike') add(m.x,-m.y,34,96,c,1.7,0);
          else if (boss.tangible(m)) add(m.x,-m.y,38,74,c,.65*beat,2); }
      } else if (boss.kind==='e') {
        add(x,y+165,-34,220,'#8f66ff',2.4*beat,1);
        if (boss.phase>0) add(boss.breach.x,-boss.breach.y,-20,170,'#8fb8ff',boss.breach.frozenT>0?.5:1.15,3);
        if (boss.phase===2) add(boss.core.x,-boss.core.y,38,130,'#b378ff',1.9*beat,0);
        else if (boss.phase===1&&boss.revealed()) add(boss.core.x,-boss.core.y,38,90,'#ffb35c',1.4*beat,0);
        const warn=boss.mode==='warning', t=warn?0:boss.clock;
        if (warn||boss.mode==='attack') {
          if (boss.effect==='sweep') { for (const w of boss.sweepWaves) { const age=t-w.at; if (!warn&&age>=0&&age<boss.sweepDuration) add(x+w.side*(age*6.8-24),y+12,12,96,'#ffb273',1.9,0); else if (warn?w.at===0:age>=-21&&age<0) add(x+w.side*70,y+8,8,110,'#ff7f92',.7,0); } }
          else for (const l of boss.lanes) { const age=t-(l.impact??l.delay), hit=!warn&&age>=0, tail=boss.effect==='portals'?70:14; if (age>tail) continue;
            add(l.x,y+(hit?16:7),8,hit?110:56,boss.effect==='portals'?'#a873ff':hit?'#ffb865':'#ff7f92',hit?2.2*clamp(1-age/tail):.55,0); }
        }
        if (boss.cavingIn()) for (const p of boss.pits) add(p.cx,y+4,4,100,'#ff9138',1.4,1);
      }
      let shots=0; for (const e of G.ents) if ((e.jorBolt||e.from==='boss'||e.owner==='boss')&&!e.dead&&shots++<4) add(e.x,-e.y,14,56,e.col||e.color||'#ffb878',1,2);
    },
  };
  return api;
}
