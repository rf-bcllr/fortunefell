// Arenas de guardião em HD-2D. O corpo vem pronto de ff160/*3d.js (mesmos pixels de sempre) e ganha aqui
// normais e profundidade do próprio modelo, sombra no chão e na parede, luz dos ataques, névoa e fachos.
// O corpo fica no plano z=0: o ponto de acerto é exatamente o que se vê. O volume entra só na luz.
import {SURFACE_V, SHADOW_F, LIT_F} from './shaders.js?v=54';

const LIGHTING = LIT_F.slice(LIT_F.indexOf('uniform vec3 uSunDir'), LIT_F.indexOf('#ifdef BLOCK'));
const LIN = `vec3 toLin(vec3 c){return pow(max(c,0.),vec3(2.2));}`;
// Luzes pontuais: soma com meia-volta para o lado escuro nunca virar um recorte preto.
const LAMPS = `vec3 lamps(vec3 p,vec3 n,float wrap){ vec3 c=vec3(0.); for(int i=0;i<MAXL;i++){ if(i>=uLN)break; vec3 v=uLP[i].xyz-p; float r=length(v),a=max(0.,1.-r/uLP[i].w); c+=uLC[i]*a*a*max(0.,(dot(n,v/max(r,1.))+wrap)/(1.+wrap)); } return c; }`;
const NOISE = `uniform sampler2D uNoise; float h2(vec2 p){return texture2D(uNoise,p*.0137).r;} float vn(vec2 p){return texture2D(uNoise,p/32.).r;}`; // ruído pronto em textura: barato no vídeo integrado

const BODY_F = `uniform sampler2D uMap,uRelief; uniform vec2 uTexel; uniform float uFloor,uAlpha,uRelK,uBounce; uniform vec3 uRim; uniform vec4 uKey; varying vec2 vUv; varying vec3 vP;
${LIGHTING}${LIN}${LAMPS}
void main(){
  if(vP.y<uFloor-1.)discard;
  vec4 t=texture2D(uMap,vUv); if(t.a<.02)discard; vec3 c=toLin(t.rgb/t.a);
  vec4 q=texture2D(uRelief,vUv); vec2 g=(q.xy*2.-1.)*uRelK;
  vec2 e=uTexel; vec3 lw=vec3(.3,.6,.1); // o entalhe pintado também inclina a face
  vec4 A=texture2D(uMap,vUv-vec2(e.x,0.)),C=texture2D(uMap,vUv-vec2(0.,e.y)); float m=dot(t.rgb,lw);
  vec2 bump=vec2(dot(A.rgb,lw)-m,dot(C.rgb,lw)-m)*2.*min(A.a,C.a);
  vec3 n=normalize(vec3(g+bump*1.5,sqrt(max(.08,1.-dot(g,g)))));
  vec3 p=vec3(vP.xy,(q.z*128.-64.)*uRelK);
  float up=vP.y-uFloor, d=max(0.,(dot(n,uSunDir)+.35)/1.35);
  vec3 l=mix(uGround,uSky,n.y*.5+.5)+uSun*d;
  l=mix(vec3(1.),l,.9); // a luz principal vem de um facho: cai com a distância, sem apagar o desenho
  float key=1.-smoothstep(.15,1.15,length((p.xy-uKey.xy)/uKey.zw)); l*=mix(.84,1.14,key);
  l*=mix(.55,1.,smoothstep(-2.,24.,up));                              // contato com o piso
  l+=uGround*uBounce*max(0.,.35-n.y)*smoothstep(70.,0.,up);           // luz devolvida pelo piso
  vec2 s=uTexel*4.; float edge=1.-min(texture2D(uMap,vUv+vec2(s.x,s.y*.5)).a,texture2D(uMap,vUv+vec2(-s.x,s.y*.5)).a);
  l+=uRim*edge*(.35+.65*smoothstep(0.,90.,up));                        // contraluz da névoa na silhueta
  l+=lamps(p,n,.15);
  float lum=dot(c,lw), hot=smoothstep(.55,.95,lum)*step(.12,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));
  c*=mix(l,max(l,vec3(1.15)),hot); float a=t.a*uAlpha; gl_FragColor=vec4(c*a,a); }`;

// Parede e névoa são macias: a luz e a sombra do corpo saem por vértice, numa malha de 10 em 10 pixels.
const WALL_V = `attribute vec2 grid; varying vec2 vUv; varying vec3 vL; uniform vec4 uScreen; uniform sampler2D uBody; uniform vec2 uCast; uniform mat3 uInv; uniform float uHas,uFloor,uDim; uniform vec4 uMid; varying vec3 vH;
${LIGHTING}${LAMPS}
void main(){ vUv=vec2(grid.x,1.-grid.y); vec2 w=vec2(uScreen.x+grid.x*uScreen.z,-(uScreen.y+grid.y*uScreen.w)); // posição na grade do jogo
  float sh=0.; if(uHas>0.)for(int i=0;i<9;i++){ float a=float(i)*2.4,r=sqrt(float(i)/9.)*13.; vec2 b=(uInv*vec3(w-uCast+vec2(cos(a),sin(a))*r,1.)).xy; sh+=(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.)?texture2D(uBody,b).a:0.; }
  vL=vec3(uDim)*(1.-.68*uHas*sh/9.)*mix(.86,1.,smoothstep(0.,60.,w.y-uFloor))+lamps(vec3(w,-70.),vec3(0.,0.,1.),.1)*.9;
  vec2 d=(w-uMid.xy)/uMid.zw; float g=max(0.,1.-dot(d,d)); vH=vec3(w,g*g); // bruma iluminada por trás: separa a silhueta da parede
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const WALL_F = `${NOISE} varying vec3 vH; uniform vec3 uHaze; uniform float uTime; uniform sampler2D uMap,uActors; uniform vec2 uTexel; uniform vec4 uScreen; varying vec2 vUv; varying vec3 vL; ${LIN}
void main(){ vec3 t=texture2D(uMap,vUv).rgb, lw=vec3(.25,.6,.15), c=toLin(t); float m=dot(t,lw);
  float cut=m-dot(texture2D(uMap,vUv+vec2(-uTexel.x,uTexel.y)*2.).rgb,lw);     // relevo da cantaria sob a luz do alto, à esquerda
  float ps=(texture2D(uActors,vUv+vec2(-11.,9.)/uScreen.zw).a+texture2D(uActors,vUv+vec2(-8.,13.)/uScreen.zw).a)*.5; // plataformas e heroína projetam sombra
  c*=vL*(1.-.5*ps)*clamp(1.+cut*.8,.85,1.15);
  float a=vH.z*(.45+.8*vn(floor(vH.xy)*vec2(.02,.03)+vec2(uTime*.06,-uTime*.035))); gl_FragColor=vec4(c*(1.-a*.15)+uHaze*a,1.); }`;

const FOG_F = `uniform float uAmt,uH,uFloor,uSeed; uniform vec3 uTint; varying vec3 vP,vL; uniform float uTime; ${NOISE}
void main(){ vec2 p=floor(vP.xy)+.5; float up=(p.y-uFloor)/uH; if(up<0.||up>1.)discard;
  float t=uTime*(.7+uSeed*.13); vec2 q=vec2(p.x*.021+uSeed*7.+t*.09,p.y*.055-t*.05);
  float f=vn(q)*.6+vn(q*2.3+vec2(-t*.13,uSeed))*.4; f=smoothstep(.34+up*.3,.86+up*.14,f+.12)*(1.-up)*smoothstep(0.,.06,up);
  f=floor(f*14.+h2(p)*.8)/14.; if(f<=0.)discard;
  vec3 c=uTint+vL; float a=f*uAmt; gl_FragColor=vec4(c*a,a); }`;

const FOG_V = `varying vec3 vP,vL;
${LIGHTING}
void main(){ vP=position; vL=vec3(0.); for(int i=0;i<MAXL;i++){ if(i>=uLN)break; float a=max(0.,1.-length(uLP[i].xyz-vP)/uLP[i].w); vL+=uLC[i]*a*a*.16; } gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;

const SHAFT_F = `uniform vec3 uTint; uniform float uAmt; varying vec2 vUv; varying vec3 vP; uniform float uTime; ${NOISE}
void main(){ vec2 p=floor(vP.xy*2.)/2.; float x=vUv.x, y=1.-vUv.y;
  float side=smoothstep(0.,.32,x)*smoothstep(1.,.68,x), ray=.45+.55*vn(vec2(x*11.+uTime*.05,1.7)), dust=.72+.5*vn(p*vec2(.045,.03)+vec2(uTime*.11,uTime*-.07));
  float a=side*ray*dust*smoothstep(0.,.08,y)*mix(1.,.28,y)*uAmt; gl_FragColor=vec4(uTint*a,0.); }`;

const CONTACT_F = `uniform sampler2D uMap; uniform mat3 uInv; uniform float uFloor,uAmt,uVeil; varying vec2 vUv; varying vec3 vP;
${LIGHTING}uniform vec2 uHeroX;
void main(){ float back=max(0.,-vP.z-1.), front=max(0.,vP.z-1.), sp=2.+back*.5+front*.7, s=0.;
  for(int i=0;i<5;i++){ float o=(float(i)-2.)*sp*1.4; vec2 b=(uInv*vec3(vP.x-back*.3+o,uFloor+3.+back*.35,1.)).xy; s+=(b.x>0.&&b.x<1.)?texture2D(uMap,b).a:0.; }
  float a=s/5.*uAmt*smoothstep(46.,4.,back)*smoothstep(13.,2.,front); a=min(a,.9);
  float fall=0.; for(int i=0;i<3;i++){ vec2 b=(uInv*vec3(vP.x-16.-float(i)*24.,uFloor+8.+float(i)*20.,1.)).xy; fall+=(b.x>0.&&b.x<1.)?texture2D(uMap,b).a*(1.-float(i)*.16):0.; } a=max(a,fall*.28*uAmt);
  float lit=0.; for(int i=0;i<MAXL;i++){ if(i>=uLN)break; float r=max(0.,1.-length(uLP[i].xyz-vP)/uLP[i].w); lit+=dot(uLC[i],vec3(.4))*r*r; }
  float veil=uVeil*(1.-smoothstep(0.,.7,lit))*mix(.75,1.,smoothstep(0.,40.,back));
  float hx=vP.x-uHeroX.x, hz=vP.z+1., hy=clamp((uFloor+uHeroX.y)*-1.,0.,60.); float hero=(1.-smoothstep(.35,1.,length(vec2((hx-3.)/(11.+hy*.2),hz/(6.+hy*.1)))))*(1.-hy/60.)*.62;
  a=1.-(1.-a)*(1.-veil)*(1.-hero); gl_FragColor=vec4(0.,0.,0.,a); }`;

const MOTE_V = `attribute vec4 seed; uniform float uTime,uPx; uniform vec4 uBox; varying float vA; varying vec3 vP;
void main(){ vec3 p; p.x=uBox.x+mod(seed.x*uBox.z+uTime*(2.+seed.w*4.)+sin(uTime*.4+seed.y*40.)*5.-uBox.x,uBox.z); p.y=uBox.y+mod(seed.y*uBox.w-uTime*(1.5+seed.w*2.5)-uBox.y,uBox.w); p.z=-60.+seed.z*62.;
  vP=p; vA=.35+.65*sin(uTime*(.5+seed.w)+seed.x*50.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); gl_PointSize=uPx*(seed.w>.8?1.:.5); }`;
const MOTE_F = `varying float vA; varying vec3 vP; uniform vec3 uTint;
${LIGHTING}
void main(){ vec3 c=uTint*.16; for(int i=0;i<MAXL;i++){ if(i>=uLN)break; float a=max(0.,1.-length(uLP[i].xyz-vP)/uLP[i].w); c+=uLC[i]*a*a*.6; } gl_FragColor=vec4(c*max(0.,vA),0.); }`;

/* cenário de cada luta: parede, névoa, facho [x a partir do guardião, largura no alto, largura embaixo, desvio, força] */
const SETS = {
  gd:{empty:['near','street','deco','back'], veil:.16, dim:.9, fog:'#a88ae6', fogAmt:.52, fogH:62, haze:['#b39adc',.2], rim:['#c9a4ff',.6], shaft:'#e9c8ff', shafts:[[-136,34,92,10,.4],[96,26,70,40,.34]], cast:[24,8], bounce:.5},
  id:{empty:['near','street','deco','back'], veil:.16, dim:.9, fog:'#a390c8', fogAmt:.5, fogH:60, haze:['#a9a0c4',.18], rim:['#ffd08a',.5], shaft:'#ffd696', shafts:[[-132,30,96,8,.4],[64,24,72,46,.34]], cast:[22,8], bounce:.4},
  ed:{empty:['near','street','deco'], veil:.1, dim:.94, fog:'#8d9cd6', fogAmt:.58, fogH:64, haze:['#96a9d6',.2], rim:['#a9c0ff',.7], shaft:'#a9bdff', shafts:[[-158,36,104,14,.4],[58,24,74,40,.32]], cast:[26,8], bounce:.5},
};
const clamp = (v,a=0,b=1) => v<a?a:v>b?b:v;
const IDENTITY = ['#ffcd82','#c9b99e','#d4e5a4','#ff9e58','#7ef9df'];

export function createArena({T, G, U, MAXL, W, H, still, scene, shadowScene, plane, planes, renderer}) {
  const skins = new Map(), nodes = [], group = new T.Group(), dark = new T.Group();
  group.visible = dark.visible = false; scene.add(group); shadowScene.add(dark);
  const blend = {transparent:true, premultipliedAlpha:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneMinusSrcAlphaFactor, side:T.DoubleSide};
  const material = (fs, uniforms, o={}) => new T.ShaderMaterial({vertexShader:o.vs||SURFACE_V, fragmentShader:fs, defines:{MAXL}, ...blend, depthWrite:false, ...o.set, uniforms:{...U, uNoise:grain, ...uniforms}});
  const sheet = (mat, order, parent=group) => {
    const g = new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,1,1,1,0,0,1,0]),2)); g.setIndex([0,2,1,1,2,3]);
    const m = new T.Mesh(g,mat); m.frustumCulled=false; m.renderOrder=order; parent.add(m); nodes.push(m); return m;
  };
  const mesh = (mat, nx, ny, order) => { // malha fina para luz por vértice
    const P=[], I=[]; for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push(i/nx,j/ny); for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}
    const g=new T.BufferGeometry(); g.setAttribute('grid',new T.Float32BufferAttribute(P,2)); g.setAttribute('position',new T.BufferAttribute(new Float32Array((nx+1)*(ny+1)*3),3)); g.setIndex(I);
    const m=new T.Mesh(g,mat); m.frustumCulled=false; m.renderOrder=order; m.userData.grid=P; group.add(m); return m;
  };
  const spread = (m,x0,y0,x1,y1,z) => { const a=m.geometry.attributes.position,P=m.userData.grid; for(let i=0;i<P.length/2;i++)a.setXYZ(i,x0+(x1-x0)*P[i*2],y0+(y1-y0)*P[i*2+1],z); a.needsUpdate=true; };
  const lay = (m, v) => { const a=m.geometry.attributes.position; a.array.set(v); a.needsUpdate=true; };
  const grain = (() => { // 32 células repetidas, já suavizadas
    const n=32, k=4, d=new Uint8Array(n*k*n*k*4), v=[]; let r=11; for(let i=0;i<n*n;i++)v.push((r=(r*16807)%2147483647)/2147483647);
    const at=(x,y)=>v[(y%n)*n+x%n], ease=t=>t*t*(3-2*t);
    for(let y=0;y<n*k;y++)for(let x=0;x<n*k;x++){const X=x/k|0,Y=y/k|0,u=ease(x%k/k),w=ease(y%k/k),a=at(X,Y)*(1-u)+at(X+1,Y)*u,b=at(X,Y+1)*(1-u)+at(X+1,Y+1)*u;d.fill(Math.round((a*(1-w)+b*w)*255),(y*n*k+x)*4,(y*n*k+x)*4+4);}
    const t=new T.DataTexture(d,n*k,n*k); t.wrapS=t.wrapT=T.RepeatWrapping; t.magFilter=t.minFilter=T.LinearFilter; t.needsUpdate=true; return {value:t};
  })();
  const inv = new T.Matrix3(), blank = new T.DataTexture(new Uint8Array(4),1,1); blank.needsUpdate=true;
  const lin = (h, k=1, out=new T.Color()) => out.set(h).convertSRGBToLinear().multiplyScalar(k);
  let kit = null, set = null, body = null, wall = null, wallMesh = null, live = false, boss = null;

  function build() {
    const floor={value:0}, map={value:blank}, relief={value:blank}, texel={value:new T.Vector2()}, uInv={value:inv}, fogTint={value:new T.Color()}, shaftTint={value:new T.Color()};
    const k = {floor, map, relief, texel, fogTint, shaftTint};
    k.body = sheet(material(BODY_F,{uMap:map,uRelief:relief,uTexel:texel,uFloor:floor,uAlpha:{value:1},uRelK:{value:1},uBounce:{value:.5},uRim:{value:new T.Color()},uKey:{value:new T.Vector4(0,0,1,1)}},{set:{depthWrite:true,depthFunc:T.AlwaysDepth}}),16);
    k.contact = sheet(material(CONTACT_F,{uMap:map,uInv,uFloor:floor,uAmt:{value:0},uVeil:{value:.6}}),-40);
    k.fogs = [[-40,1,1],[-18,.95,2],[2,.42,4]].map(([z,a,seed]) => { const m=mesh(material(FOG_F,{uAmt:{value:a},uH:{value:40},uFloor:floor,uSeed:{value:seed},uTint:fogTint},{vs:FOG_V,set:z>0?{depthTest:false}:{}}),46,6,z>0?17:-30+z/10); Object.assign(m.userData,{z,a}); return m; });
    k.shafts = [0,1].map(i => { const m=sheet(material(SHAFT_F,{uTint:shaftTint,uAmt:{value:0}}),i?-22:15.6); m.userData.z=i?-52:-9; return m; });
    // duas fatias dão corpo à sombra: um cartão único deixaria só um risco no piso
    const cut = new T.ShaderMaterial({vertexShader:SURFACE_V,fragmentShader:SHADOW_F,side:T.DoubleSide,uniforms:{uMap:map}});
    k.slices = [-16,2].map(z => { const m=sheet(cut,0,dark); m.userData.z=z; return m; });
    const N=70, g=new T.BufferGeometry(), seed=new Float32Array(N*4); let r=7; const rnd=()=>(r=(r*16807)%2147483647)/2147483647; for(let i=0;i<N*4;i++)seed[i]=rnd();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3)); g.setAttribute('seed',new T.BufferAttribute(seed,4));
    k.motes = new T.Points(g,material(MOTE_F,{uTint:shaftTint,uPx:{value:4},uBox:{value:new T.Vector4()}},{vs:MOTE_V})); k.motes.frustumCulled=false; k.motes.renderOrder=15.8; group.add(k.motes);
    return k;
  }

  // O modelo entrega a tela dele direto para a placa: 'cor' e 'relevo' (normal xy, profundidade).
  function skin(canvas) {
    let s = skins.get(canvas);
    if (!s) { const make=()=>{const t=new T.CanvasTexture(canvas); t.minFilter=canvas.width>800?T.LinearFilter:T.NearestFilter; t.magFilter=T.NearestFilter; t.generateMipmaps=false; t.colorSpace=T.NoColorSpace; t.premultiplyAlpha=true; return t;}; s={color:make(),relief:make()}; skins.set(canvas,s); }
    return s;
  }
  const api = {
    get live() { return live; },
    owns(ctx) { return live && ctx===planes.guardian?.ctx; },
    upload(canvas, kind) { const t=skin(canvas)[kind]; t.needsUpdate=true; renderer.initTexture(t); },
    // Tudo que já foi pintado (roda, correntes de trás) vai para o plano de trás; o que vier depois fica na frente do corpo.
    body(ctx, canvas, x, y, w, h) {
      const aura=plane('aura'), m=ctx.getTransform();
      const c=ctx.canvas, [l,t,r,b]=planes.guardian.az.area(), X=Math.round(l*c.width), Y=Math.round(t*c.height), w0=Math.round(r*c.width)-X, h0=Math.round(b*c.height)-Y;
      if (w0&&h0) { aura.save(); aura.setTransform(1,0,0,1,0,0); aura.drawImage(c,X,Y,w0,h0,X,Y,w0,h0); aura.restore(); }
      ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,c.width,c.height); ctx.restore();
      const at=(u,v)=>[(m.a*u+m.c*v+m.e)/2,(m.b*u+m.d*v+m.f)/2];
      body={canvas, alpha:ctx.globalAlpha, q:[at(x,y),at(x+w,y),at(x,y+h),at(x+w,y+h)], w, h, skew:Math.abs(m.b)+Math.abs(m.c)>.02||Math.abs(m.a/m.d)<.6};
      return true;
    },
    get kit(){return kit;}, get wall(){return wall;}, off:false, // teste: true desliga só o tratamento da arena
    aquece() { kit ||= build(); return [group,dark]; },
    begin(map) { live = !api.off && !!SETS[map.id]; set = SETS[map.id]; body = null; return live; },
    frame(cx, cy, scale) {
      group.visible = dark.visible = live;
      const sky = planes.sky;
      if (sky?.mesh) {
        if (live) { if (!wall) { wall=material(WALL_F,{uMap:sky.mat.uniforms.uMap,uBody:{value:blank},uTexel:{value:new T.Vector2(1/sky.c.width,1/sky.c.height)},uCast:{value:new T.Vector2()},uInv:{value:inv},uHas:{value:0},uFloor:{value:0},uDim:{value:.8},uScreen:{value:new T.Vector4()},uHaze:{value:new T.Color()},uMid:{value:new T.Vector4(0,0,1,1)}},{vs:WALL_V,set:{depthWrite:true,transparent:false,blending:T.NoBlending}}); wallMesh=mesh(wall,40,23,-2000); }
          const z=-112, k=(520-z)/520, ex=cx+W/2, ey=cy-34; spread(wallMesh,ex-W/2*k,-(ey+34*k),ex+W/2*k,-(ey+(H+34)*k),z); }
        sky.mesh.layers.set(live?31:0); // na arena quem aparece é a parede iluminada
        for (const [n,near,away] of [['sky',-112,-1500],['far',-106,-620],['mid',-100,-260],['street',-94,-105]]) if (planes[n]) planes[n].z = live?near:away;
      }
      if (!live) return;
      kit ||= build();
      boss = G.ents.find(e=>e.type==='boss');
      // Dentro da arena estes planos estão vazios (conferido nas três): não gastar envio nem tela cheia com eles.
      if (boss?.active&&Math.abs(cx+W/2-(boss.homeX??boss.x))<320) for (const n of set.empty) if (planes[n]) planes[n].used=false;
      const by=boss?boss.y:cy+H, k=kit, has=!!body; k.floor.value=-by;
      k.fogTint.value.copy(lin(set.fog,.4)); k.shaftTint.value.copy(lin(set.shaft));
      for (const m of [k.body,...k.slices]) m.visible=has;
      planes.guardian.mat.uniforms.uLit.value = has ? .18 : 1; // sem modelo, o sprite volta a receber luz inteira
      wall.uniforms.uHas.value=has&&body.alpha>.5?1:0; wall.uniforms.uFloor.value=-by; wall.uniforms.uDim.value=set.dim; wall.uniforms.uCast.value.set(...set.cast); wall.uniforms.uScreen.value.set(cx,cy,W,H);
      k.contact.material.uniforms.uAmt.value=has?.85*body.alpha:0; k.contact.material.uniforms.uVeil.value=set.veil;
      lay(k.contact,[cx-40,-by+.3,-46, cx+W+40,-by+.3,-46, cx-40,-by+.3,12.9, cx+W+40,-by+.3,12.9]);
      if (has) {
        const s=skin(body.canvas); k.map.value=s.color; k.relief.value=s.relief; wall.uniforms.uBody.value=s.color; k.texel.value.set(.5/body.w,.5/body.h);
        const [a,b,c,d]=body.q.map(([u,v])=>[cx+u,-(cy+v)]), quad=z=>[...a,z,...b,z,...c,z,...d,z];
        lay(k.body,quad(0)); for (const m of k.slices) lay(m,quad(m.userData.z));
        inv.set(b[0]-a[0],a[0]-c[0],c[0], b[1]-a[1],a[1]-c[1],c[1], 0,0,1).invert(); // mundo → textura do corpo
        k.body.material.uniforms.uAlpha.value=body.alpha; k.body.material.uniforms.uRelK.value=body.skew?0:1; k.body.material.uniforms.uBounce.value=set.bounce; lin(set.rim[0],set.rim[1],k.body.material.uniforms.uRim.value); k.body.material.uniforms.uKey.value.set((boss?.x??0)-40,-by+165,175,185);
      }
      for (const m of k.fogs) { const {z,a}=m.userData; m.material.uniforms.uAmt.value=a*set.fogAmt/.3*.5; m.material.uniforms.uH.value=set.fogH*(z>0?.55:1); spread(m,cx-30,-by+set.fogH,cx+W+30,-by-1,z); }
      wall.uniforms.uHaze.value.copy(lin(set.haze[0],set.haze[1])); wall.uniforms.uMid.value.set(boss?.x??cx+W/2,-by+112,250,165);
      k.shafts.forEach((m,i) => { const [x,t,b,drift,f]=set.shafts[i], z=m.userData.z, X=(boss?.homeX??boss?.x??cx)+x, top=-by+236; m.material.uniforms.uAmt.value=f; lay(m,[X,top,z, X+t,top,z, X+drift-b/2+t/2,-by,z, X+drift+b/2+t/2,-by,z]); });
      k.motes.material.uniforms.uBox.value.set(cx,-by,W,215); k.motes.material.uniforms.uPx.value=scale;
    },
    /* Luz que nasce da luta. Entra antes das lanternas do mapa; cada aviso acende na cor do próprio aviso. */
    lights(L, cx, cy) {
      if (!live||!boss) return;
      const y=-boss.y, x=boss.x, beat=still()?1:1+.09*Math.sin(G.tick*.09), add=(X,Y,z,r,color,power,rank=1)=>{ if(power>.02&&X>cx-r&&X<cx+W+r)L.push([X,Y,z,r,color,power*.8,-100+rank]); };
      if (boss.done&&boss.defeatAge==null) return;
      { const s=set.shafts[0]; add((boss.homeX??x)+s[0]+s[3]+s[1]/2,y+26,0,125,set.shaft,1.1,1); } // onde o facho toca o piso
      if (boss.kind==='g') {
        const turn=boss.invert>0?Math.sin(clamp(1-boss.invert/54)*Math.PI):0;
        add(x,y+101,24,150,'#a45cff',(.95+turn*1.3)*beat*(boss.reset?.35:1),1);
        add(x-20,y+120,-34,230,'#b27cff',.8,1);
        if (boss.coreOpen()&&!boss.reset) add(boss.core.x,-boss.core.y,30,120,'#f3b8ff',1.7*beat,0);
        for (const l of boss.lanes) { const hit=l.t<=0; add(l.x,y+(hit?14:7),6,hit?120:58,hit?'#ffdc9a':'#bb7cff',hit?2.6*clamp(1+l.t/14):.5+.9*clamp(1-l.t/60),0); }
      } else if (boss.kind==='i') {
        const wind=boss.windStrength?.()||0;
        add(boss.homeX,y+122,-34,190,'#ffa04a',.6*beat,1);
        if (wind>0) { add(boss.windX(),y+40,20,150,'#ff9b3a',2*wind,0); add(boss.windX(),y+130,10,130,'#ffc46a',1.2*wind,1); }
        for (const m of boss.masks) { if (m.dead) continue; const c=IDENTITY[m.i];
          if (m.state==='warn') { const g=1-m.time/boss.spec.warning; add(m.x,-m.y,34,84,c,.5+1.3*g,0); add(m.targetX,y+7,8,56,c,.35+.6*g,1); }
          else if (m.state==='strike') add(m.x,-m.y,34,96,c,1.7,0);
          else if (boss.tangible(m)) add(m.x,-m.y,38,74,c,.65*beat,2); }
      } else if (boss.kind==='e') {
        add(x,y+165,-34,220,'#8f66ff',.9*beat,1);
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
