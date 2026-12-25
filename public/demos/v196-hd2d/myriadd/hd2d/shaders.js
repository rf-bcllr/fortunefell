const LIGHTING = `
uniform vec3 uSunDir,uSun,uSky,uGround,uFog; uniform sampler2D uShadow; uniform mat4 uShadowM; uniform float uShade; uniform vec2 uFogK;
uniform vec4 uLP[MAXL]; uniform vec3 uLC[MAXL]; uniform int uLN; uniform float uTime;
float sunlit(vec3 p){ vec3 s=(uShadowM*vec4(p,1.)).xyz; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;
  float a=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=step(s.z-.0022,texture2D(uShadow,s.xy+vec2(i,j)*.0011).r); return a/9.; }
vec3 lightAt(vec3 p,vec3 n,float wrap,out float sh){
  
#if defined(NOLAMP) || defined(SIDE)
  sh=1.; // parede de lado: lisa, sem sombra recortada por cima
#else
  sh=sunlit(p+n*1.2);
#endif
  float d=max(0.,(dot(n,uSunDir)+wrap)/(1.+wrap));
  vec3 c=mix(uGround,uSky,n.y*.5+.5)+uSun*d*mix(1.-uShade,1.,sh);
#ifndef NOLAMP
  for(int i=0;i<MAXL;i++){ if(i>=uLN)break; vec3 v=uLP[i].xyz-p; float r=length(v), a=max(0.,1.-r/uLP[i].w); a*=a; c+=uLC[i]*a*max(0.,(dot(n,v/max(r,1.))+wrap)/(1.+wrap)); }
#endif
  return c; }
vec3 fogged(vec3 c,vec3 p,float amt){ float far=clamp((-p.z-60.)/900.,0.,1.); float f=(1.-exp(-far*uFogK.x))*amt; return mix(c,uFog,f); }
`;
export const SURFACE_V = `varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
export const PLANE_V = `attribute vec4 edge; varying vec4 vE; varying vec3 vN; ` + SURFACE_V.replace('vUv=uv;','vUv=uv; vE=edge; vN=normal;');
export const LIT_F = `
uniform sampler2D uMap; uniform vec2 uTexel; uniform float uLit,uFogAmt,uCut,uSoft; varying vec2 vUv; varying vec3 vP;
#ifdef ROCK
uniform vec3 uRock;
#endif
#ifdef AIR
uniform float uAir;
#endif
#ifdef OVER
uniform sampler2D uSolid; uniform vec2 uSize;
float solid(float up){ return texture2D(uSolid,vec2(vP.x/uSize.x,1.+(vP.y+up)/uSize.y)).a; }
float wall(float dx){ return texture2D(uSolid,vec2(clamp(vP.x+dx,1.,uSize.x-1.)/uSize.x,1.+vP.y/uSize.y)).a; }
#endif
${LIGHTING}
#ifdef BLOCK
uniform vec2 uSize; uniform sampler2D uActors; uniform vec4 uView; uniform float uGloss; varying vec4 vE; varying vec3 vN;
float h1(float n){return fract(sin(n*91.7)*4373.1);}
vec4 art(vec2 w){ return texture2D(uMap,vec2(w.x/uSize.x,1.-w.y/uSize.y)); }
#endif
vec3 toLin(vec3 c){return pow(max(c,0.),vec3(2.2));}
void main(){
  float sh;
#ifdef BLOCK
  vec4 t; float ao=1.;
  if(vE.w<1.5){ // topo: linhas da borda da própria arte, embaralhadas por faixa para virar chão
    float z=floor(vUv.y*2.)/2., band=floor(z/3.), wx=floor(vP.x*2.)/2.;
    float sx=wx+floor(h1(band+vE.x)*160.); float span=max(16.,vE.z-vE.y); sx=vE.y+mod(sx-vE.y,span);
    t=art(vec2(sx+.25,vE.x+1.25+mod(z,3.)+floor(h1(band*3.1)*3.)));
    if(t.a<.6)t=art(vec2(sx+.25,vE.x+4.25)); if(t.a<.6)t=art(vec2(wx+.25,vE.x+5.));
    vec4 m=vec4(0.); for(int i=0;i<6;i++){vec4 k=art(vec2(vE.y+mod(wx-vE.y+float(i)*23.,span),vE.x+3.+float(i)*.7)); m+=k*step(.6,k.a);} m/=max(m.a,.01);
    t.rgb=mix(m.rgb,clamp(t.rgb/max(t.a,.01),m.rgb*.62,m.rgb*1.16+.015),.7); t.a=1.;
    ao=mix(1.,.62,smoothstep(26.,60.,vUv.y));
  }else{ float d=vUv.x, dd=floor(d*2.)/2., x=vE.x-sign(vN.x)*(5.+abs(mod(dd+22.,44.)-22.)); t=art(vec2(x,floor(vUv.y*2.)/2.+.25)); float yy=floor(vUv.y*2.)/2.+.25; for(int i=1;i<5;i++){ if(t.a>.6)break; t=art(vec2(x-sign(vN.x)*float(i)*4.,yy)); } if(t.a<.6)t=art(vec2(vE.x-sign(vN.x)*2.,yy)); if(t.a<.6)discard; ao=mix(.92,.5,d/60.); }
  if(t.a<.2)discard;
  vec3 c=toLin(t.rgb/t.a), l=lightAt(vP,vN,.1,sh); if(vE.w<1.5){ l*=.86; float foot=0.; for(int i=-2;i<=2;i++){ vec2 a=vec2((vP.x+float(i)*(3.+abs(vP.z)*.25)-uView.x)/uView.z,1.-(vE.x-3.-uView.y)/uView.w); if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.)foot+=texture2D(uActors,a).a; } l*=1.-.8*min(1.,foot*.34)*exp(-vP.z*vP.z/80.); } c*=l*ao;
  if(uGloss>0.&&vE.w<1.5){ // piso polido: reflexo dos personagens
    vec2 s=vec2((vP.x-uView.x)/uView.z,(vE.x-uView.y-(8.+(-vP.z))*1.35)/uView.w); s.x+=sin(vP.x*.7+vUv.y)*.0006;
    vec4 r=texture2D(uActors,vec2(s.x,1.-s.y)); c=mix(c,toLin(r.rgb/max(r.a,.01)),r.a*uGloss*smoothstep(34.,0.,-vP.z)); }
  gl_FragColor=vec4(fogged(c,vP,uFogAmt),1.);
#else
  
#ifdef SHARP
  vec2 px=vUv/(uTexel), f=fract(px-.5), w=clamp(fwidth(px),.001,1.); vec2 b=clamp((f-.5)/w+.5,0.,1.); vec2 uv=(floor(px-.5)+b+.5)*uTexel;
#else
  vec2 uv=vUv;
#endif
  vec4 t=texture2D(uMap,uv); if(t.a<uCut)discard;
#ifdef OVER
  if(min(solid(0.),min(solid(6.),solid(11.)))<.6)discard;
  { float w=1.; for(int i=1;i<=4;i++){ float d=float(i)*7.; w=min(w,min(wall(d),wall(-d))); } if(w<.6)discard; } // perto da quina seria só um pedaço da peça que está lá dentro
#endif
  vec3 c=toLin(t.rgb/t.a), n=vec3(0.,0.,1.);
  if(uSoft>.5){ // volume: a silhueta e o próprio sombreado do sprite inclinam a normal
    vec2 e=uTexel*3.; float L=texture2D(uMap,vUv-vec2(e.x,0.)).a,R=texture2D(uMap,vUv+vec2(e.x,0.)).a,D=texture2D(uMap,vUv-vec2(0.,e.y)).a,Uu=texture2D(uMap,vUv+vec2(0.,e.y)).a;
    vec2 g=vec2(L-R,D-Uu); n=normalize(vec3(g*1.1,1.)); }
#ifdef FLAT
  n=vec3(0.,1.,0.);
#endif
#ifdef SIDE
  // parede de lado: a mesma luz da pedra da frente, para o mármore ter uma cor só
#endif
  vec3 l=lightAt(vP,n,.35,sh);
#ifdef SIDE
  l*=mix(.86,.97,smoothstep(-46.,10.,vP.z));
#endif
#ifdef FLAT
  l*=.86;
#endif
#ifdef ROCK
  { // barranco: cada pedra ganha volume pela própria luz pintada; a claridade cai com a profundidade e puxa para a cor de sombra do reino
    vec2 e=uTexel*3.; float a1=0., a0=0.;
    #define LU(o) dot(texture2D(uMap,uv+(o)).rgb,vec3(.3,.6,.1))
    vec2 g=vec2(LU(vec2(-e.x,0.))-LU(vec2(e.x,0.)),LU(vec2(0.,-e.y))-LU(vec2(0.,e.y)));
    for(int i=1;i<=9;i++){ float a=step(.5,texture2D(uMap,uv+vec2(0.,uTexel.y*14.*float(i))).a); a1+=a*(a0+1.>=float(i)?1.:0.); a0=a1; }
    if(a1<8.5){ float st=.5; for(int i=0;i<4;i++){ a1+=st*step(.5,texture2D(uMap,uv+vec2(0.,uTexel.y*14.*(a1+st))).a); st*=.5; } } // distância contínua até a borda, sem degraus
    float deep=smoothstep(.12,1.,a1/9.), lip=1.-smoothstep(0.,.3,abs(a1/9.-.2));
    vec2 q=vP.xy*vec2(.017,.026), k=floor(q), r=fract(q); r=r*r*(3.-2.*r);
    #define RN(o) fract(sin(dot(k+(o),vec2(41.3,289.1)))*4373.7)
    float big=mix(mix(RN(vec2(0.)),RN(vec2(1.,0.)),r.x),mix(RN(vec2(0.,1.)),RN(vec2(1.)),r.x),r.y);
    float form=clamp(1.+dot(g,normalize(uSunDir.xy))*1.5,.7,1.45);
    l*=mix(1.,form,smoothstep(0.,.15,a1/9.))*mix(vec3(1.),uRock*mix(.78,1.2,big),deep)*(1.-.16*lip);
  }
#endif
  float lum=dot(c,vec3(.3,.6,.1)); // o que já é claro na arte (janelas, chamas, vitrais) emite luz própria
  float hot=smoothstep(.55,.95,lum)*step(.12,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));
#if defined(FLAT) || defined(SIDE)
  hot=0.;
#endif
  c*=mix(vec3(1.),mix(l,max(l,vec3(1.15)),hot),uLit);
#ifdef AIR
  c*=uAir; // devolve ao céu a claridade que ele tem no desenho original
#endif
#ifdef VEIL
  t.a*=mix(.38,1.,smoothstep(0.,.55,t.a)); // véus tênues misturados em luz linear pesariam mais do que no desenho original
#endif
  gl_FragColor=vec4(fogged(c,vP,uFogAmt)*t.a,t.a);
#endif
}`;
export const SHADOW_F = `uniform sampler2D uMap; varying vec2 vUv; void main(){
#ifndef BLOCK
 if(texture2D(uMap,vUv).a<.5)discard;
#endif
 gl_FragColor=vec4(1.); }`;
export const QUAD_V = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
export const NEAR_F = `uniform sampler2D uMap; uniform vec3 uTint; uniform vec2 uHero; varying vec2 vUv; void main(){
 vec4 s=vec4(0.); float w=0.; for(int i=0;i<24;i++){ float a=float(i)*2.39996, r=sqrt((float(i)+.5)/24.); vec2 o=vec2(cos(a)/1.777,sin(a))*r*.017; s+=texture2D(uMap,vUv+o); w+=1.; }
 float a=s.a/w; float d=length((vUv-uHero)*vec2(1.777,1.)); a*=mix(.16,.94,smoothstep(.12,.42,d)); gl_FragColor=vec4(uTint*a,a); }`;
export const HALF_F = `uniform sampler2D tC,tD; uniform vec2 uPx,uNF; uniform float uDist; uniform vec4 uFocus; varying vec2 vUv;
float zAt(vec2 u){ float d=texture2D(tD,u).r; return uDist-uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); }
void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(float(i/2)-.5,mod(float(i),2.)-.5)*uPx; c+=min(texture2D(tC,vUv+o).rgb,vec3(6.)); }
 float z=zAt(vUv), far=smoothstep(uFocus.x,uFocus.y,-z)*uFocus.z, tilt=(smoothstep(.80,1.,vUv.y)+smoothstep(.17,0.,vUv.y))*uFocus.w;
 gl_FragColor=vec4(c*.25,clamp(max(far,tilt),0.,1.)); }`;
export const BLUR_F = `uniform sampler2D tC; uniform vec2 uPx; varying vec2 vUv; void main(){
 vec4 m=texture2D(tC,vUv); vec3 s=m.rgb; float w=1.; float R=m.a*7.5;
 for(int i=0;i<20;i++){ float a=float(i)*2.39996, r=sqrt((float(i)+.7)/20.); vec4 t=texture2D(tC,vUv+vec2(cos(a),sin(a))*r*R*uPx); float k=mix(.04,1.,smoothstep(0.,.35,t.a))*(1.+dot(t.rgb,vec3(.25))); s+=t.rgb*k; w+=k; }
 gl_FragColor=vec4(s/w,m.a); }`;
export const BRIGHT_F = `uniform sampler2D tC; uniform vec2 uPx; uniform float uKnee; varying vec2 vUv; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++)c+=texture2D(tC,vUv+vec2(float(i/2)*2.-1.,mod(float(i),2.)*2.-1.)*uPx*.5).rgb; c*=.25;
 float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uKnee,uKnee*2.2,l); gl_FragColor=vec4(min(c,vec3(5.)),1.); }`;
export const GAUSS_F = `uniform sampler2D tC; uniform vec2 uDir; varying vec2 vUv; void main(){ vec3 s=texture2D(tC,vUv).rgb*.227; s+=(texture2D(tC,vUv+uDir*1.385).rgb+texture2D(tC,vUv-uDir*1.385).rgb)*.316; s+=(texture2D(tC,vUv+uDir*3.23).rgb+texture2D(tC,vUv-uDir*3.23).rgb)*.0703; gl_FragColor=vec4(s,1.); }`;
export const RAYS_F = `uniform sampler2D tC; uniform vec2 uSunPos; varying vec2 vUv; void main(){ vec2 d=(uSunPos-vUv)/26.; vec2 u=vUv; vec3 s=vec3(0.); float k=1.; for(int i=0;i<26;i++){ u+=d; s+=texture2D(tC,u).rgb*k; k*=.955; } gl_FragColor=vec4(s/14.,1.); }`;
export const FINAL_F = `uniform sampler2D tC,tB,tG1,tG2,tR; uniform float uTime,uBloom,uRays,uSat,uContrast,uExposure,uVig; uniform vec3 uRayCol,uLift,uGain; uniform vec2 uRes; varying vec2 vUv;
vec3 film(vec3 x){ return (x*(1.+x*.16))/(1.+x*.42); }
void main(){ vec4 b=texture2D(tB,vUv); vec3 c=mix(texture2D(tC,vUv).rgb,b.rgb,smoothstep(.03,.22,b.a));
 c+=(texture2D(tG1,vUv).rgb*.45+texture2D(tG2,vUv).rgb*.75)*uBloom; c+=texture2D(tR,vUv).rgb*uRayCol*uRays;
 vec2 q=(vUv-.5)*vec2(1.05,1.); float v=1.-uVig*smoothstep(.22,.78,length(q)); c*=v*uExposure;
 float L0=max(c.r,max(c.g,c.b)), L1=L0<.8?L0:.8+.2*(1.-exp(-(L0-.8)*2.6)); c*=L1/max(L0,.001); c=c*uGain+uLift*(1.-c)*.5; float l=dot(c,vec3(.25,.65,.1)); c=mix(vec3(l),c,uSat);
 c=pow(max(c,0.),vec3(1./2.2)); float Lm=dot(c,vec3(.3,.59,.11)); c*=mix(1.,(Lm*Lm*(3.-2.*Lm))/max(Lm,.001),uContrast);
 float n=fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)/170.; gl_FragColor=vec4(c,1.); }`;

// Manchas largas de sol e sombra de copa que passam devagar pela relva; o mesmo valor serve ao chão e aos tufos.
const DAPPLE = `float n1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4373.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n1(i),n1(i+vec2(1,0)),f.x),mix(n1(i+vec2(0,1)),n1(i+vec2(1,1)),f.x),f.y);}
float dapple(vec3 p){ float a=vn(vec2(p.x*.013+uTime*.02,p.z*.03+3.)), b=vn(vec2(p.x*.05-uTime*.03,p.z*.085)); return mix(.46,1.26,smoothstep(.3,.66,a*.62+b*.38)); }`;
// Natureza (hd2d/nature.js): LAWN = chão de relva, CARD = tufos e flores em 6 quadros, LOOSE = folhas soltas, CAST = sombra dos tufos.
export const GRASS_V = `uniform vec2 uHeroX,uWake,uSheet; uniform float uWind; uniform vec4 uView; varying vec2 vUv; varying vec3 vP,vL; varying float vD;
#if defined(CARD)||defined(LOOSE)
attribute vec4 kind;
#endif
#ifdef CARD
attribute vec3 at,box;
#endif
${LIGHTING}
${DAPPLE}
void main(){ vec3 p=position; vD=1.; vL=vec3(1.); vUv=uv;
#ifdef CARD
 if(abs(at.x-uView.x-uView.z*.5)>uView.z*.5+46.||abs(-at.y-uView.y-uView.w*.5)>uView.w*.5+50.){ gl_Position=vec4(3.,3.,3.,1.); return; } // fora da tela não paga luz nem sombra
 p.x=(uv.x*2.-1.)*box.x; p.y=mix(box.y,box.z,uv.y); vec2 cell=vec2(p.x/24.+.5,(p.y+1.)/20.);
 float t=clamp(p.y/18.,0.,1.), beat=floor(uTime*9.-at.x*.055+at.z*.12+kind.y*4.), rest=floor(26./uWind);
 float k=floor(mod(beat,rest)+.01), f=k<12.?mod(k,6.):0.; // duas ondas por rajada, depois o tufo descansa
 vec2 wk=vec2(at.x-uWake.x,at.y+uHeroX.y); float stir=uWake.y*exp(-wk.x*wk.x/420.)*step(abs(wk.y),12.); if(stir>.25)f=mod(floor(uTime*12.+kind.y*6.),6.);
#ifdef CAST
 f=0.;
#endif
 vUv=vec2((f+(kind.z<0.?1.-cell.x:cell.x))/6.,1.-(kind.x+1.-cell.y)/14.);
 float d=at.x-uHeroX.x, near=max(0.,1.-abs(d)/15.)*step(abs(wk.y),12.)*step(abs(at.z),20.);
 float gust=sin(uTime*.8*uWind-at.x*.012)*.5+.5; p.x+=floor(((d<0.?-1.:1.)*near*7.+gust*gust*uWind*1.1+stir*sin(uTime*9.+at.x)*1.2)*t*t*2.+.5)*.5; p.y*=1.-near*.22;
 p+=at; vD=kind.w*mix(1.,.84,clamp(-at.z/46.,0.,1.)); float sh;
#ifndef CAST
 vL=lightAt(at+vec3(0.,5.,1.),normalize(vec3(0.,.72,.69)),.4,sh); vL*=mix(.5,1.,sh)*dapple(at)*mix(.8,1.18,t);
#endif
#endif
#ifdef LOOSE
 float z=mix(-70.,30.,kind.z), sp=mix(.6,1.3,kind.w), T=uTime*sp, w=uView.z+90., hh=uView.w+40.;
 vec2 c=vec2(kind.x*w+T*16.*uWind+sin(T*1.3+kind.y*20.)*9.,kind.y*hh+T*11.+sin(T*2.1+kind.x*9.)*3.);
 c.x=uView.x-45.+mod(c.x-uView.x,w); c.y=uView.y-20.+mod(c.y-uView.y,hh); c=floor(c*2.)/2.;
 vUv=vec2((mod(floor(uTime*8.*sp+kind.y*4.),4.)+uv.x)/4.,uv.y); p+=vec3(c.x,-c.y,z); float sh; vL=lightAt(vec3(c.x,-c.y,z),vec3(0.,.6,.8),.6,sh);
#endif
 vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const GRASS_F = `uniform sampler2D uMap; uniform vec2 uSheet; varying vec2 vUv; varying vec3 vP,vL; varying float vD;
#ifdef LAWN
uniform sampler2D uDeco,uActors,uLive; uniform vec4 uLiveV; uniform vec2 uMapSize; uniform vec4 uView; uniform float uWet;
#endif
${LIGHTING}
${DAPPLE}
void main(){ vec2 px=vUv*uSheet, f=fract(px-.5), w=clamp(fwidth(px),.001,1.), b=clamp((f-.5)/w+.5,0.,1.); vec4 t=texture2D(uMap,(floor(px-.5)+b+.5)/uSheet);
#ifdef CAST
 if(t.a<.5)discard; gl_FragColor=vec4(1.);
#else
#ifdef PATH
 if(t.a<.5)discard;
#endif
 if(t.a<.02)discard; vec3 c=pow(t.rgb/t.a,vec3(2.2))*vD, l=vL, glow=vec3(0.);
#ifdef LAWN
 float sh; l=lightAt(vP,vec3(0.,1.,0.),.1,sh); l*=mix(.42,1.,sh)*dapple(vP)*mix(1.,.55,smoothstep(-26.,-46.,vP.z));
 // contato: o pé dos personagens e a base das construções escurecem a relva em volta
 if(vP.z>-16.){ float foot=0.; for(int i=-2;i<=2;i++){ vec2 a=vec2((vP.x+float(i)*(3.+abs(vP.z)*.25)-uView.x)/uView.z,1.-(-vP.y-3.-uView.y)/uView.w); if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.)foot+=texture2D(uActors,a).a; } l*=1.-.86*min(1.,foot*.34)*exp(-vP.z*vP.z/80.); }
 if(vP.z<-11.){ float wall=0.; for(int i=-1;i<=1;i++)wall+=texture2D(uDeco,vec2((vP.x+float(i)*5.)/uMapSize.x,1.-(-vP.y-3.)/uMapSize.y)).a; l*=1.-.66*wall*.333*smoothstep(-11.,-24.,vP.z); }
 for(int i=0;i<MAXL;i++){ if(i>=uLN)break; vec3 v=uLP[i].xyz-vP; v.y*=.55; float a=max(0.,1.-length(v)/(uLP[i].w*.8)); l+=uLC[i]*a*a*1.8; } // poça de luz das janelas e lanternas
#endif
#ifdef PATH
 if(uWet>0.){ // as janelas acesas se estendem na pedra molhada, quebradas pelas juntas
  float h=(vP.z+24.)*1.7+4., wob=floor(sin(vP.z*1.9+uTime*1.3)*1.6); vec3 m=vec3(0.);
  for(int i=0;i<4;i++){ vec4 r=texture2D(uLive,vec2((vP.x+wob-uLiveV.x)/uLiveV.z,1.-(-vP.y-h-float(i)*9.-uLiveV.y)/uLiveV.w)); vec3 k=pow(r.rgb/max(r.a,.01),vec3(2.2)); m+=k*r.a*smoothstep(.12,.4,k.r-k.b); }
  glow=m*uWet*.7*smoothstep(-26.,-14.,vP.z)*smoothstep(14.,0.,vP.z)*(.35+1.6*dot(c,vec3(1.))); }
 if(uWet>0.){ vec2 s=vec2((vP.x-uView.x)/uView.z,1.-(-vP.y-uView.y-(8.-vP.z)*1.35)/uView.w); vec4 r=texture2D(uActors,s); c=mix(c,pow(r.rgb/max(r.a,.01),vec3(2.2)),r.a*uWet*smoothstep(.1,.45,dot(c,vec3(1.)))*smoothstep(-22.,-2.,vP.z)); } // pedra molhada devolve um pouco dos personagens
#endif
 gl_FragColor=vec4(fogged(c*l+glow,vP,1.)*t.a,t.a);
#endif
}`;

/* Superfície do vão da roda: as mesmas cinco tintas e a mesma correnteza da água pintada do mapa, agora deitadas em profundidade. */
export const POND_F = `varying vec2 vUv; varying vec3 vP; ${LIGHTING}
vec3 tone(float k){ return k<.5?vec3(.216,.345,.388):k<1.5?vec3(.251,.412,.455):k<2.5?vec3(.314,.506,.529):k<3.5?vec3(.412,.592,.588):vec3(.506,.667,.627); }
void main(){ float u=floor(vP.x/3.)*3., t=uTime*30., row=floor((13.-vP.z+floor(t*.3))/3.)*2., ph=row*.29+t*.035;
  float flow=sin(u*.036+ph)+.48*sin(u*.091-ph*1.6), k=clamp(floor(2.5+flow-(13.-vP.z)/90.),0.,4.);
  vec3 c=pow(tone(k),vec3(2.2)); float g=sin(t*.075+u*1.91+row*2.7); if(g>.985&&mod(row,4.)<1.)c=vec3(.72,.78,.55);
  float edge=min(vP.x-272.,336.-vP.x); c*=mix(.55,1.,smoothstep(0.,7.,edge)); float sh; vec3 l=lightAt(vP,vec3(0.,1.,0.),.1,sh);
  gl_FragColor=vec4(fogged(c*mix(vec3(1.),l,.6),vP,1.),.94); }`;
/* Poço do santuário de Iomadh: mureta redonda de pedras (MURETA), borda, parede que desce, água funda, a luz do dia que cai pela abertura e as ondas do balde.
   uWell = centro da boca (y = altura da borda); uBoca = raio da boca em x e em z, altura da mureta. */
export const WELL_F = `varying vec2 vUv; varying vec3 vP; uniform vec3 uWell,uBoca; ${LIGHTING}
vec3 pedra(float s,float fila){ float n=floor(s), k=fract(sin(n*41.3+fila*17.7)*437.5); return mix(vec3(.50,.41,.43),vec3(.78,.68,.61),k); }
const vec3 JUNTA=vec3(.21,.09,.08);
void main(){ float X=floor((vP.x-uWell.x)*2.+.5)/2., t=uTime, sh; vec3 c;
  #ifdef MURETA
  float Z=vP.z-uWell.z, a=atan(Z/uBoca.y,X/uBoca.x), h=floor((uWell.y-vP.y)*2.)/2., fila=floor(h/(uBoca.z/2.)), v=mod(h,uBoca.z/2.), s=(a+3.14159)/6.28318*26.+fila*.5, f=fract(s);
  vec3 n=normalize(vec3(cos(a),0.,sin(a))), l=lightAt(vP,n,.35,sh);
  c=pedra(s,fila+3.); if(v<.9)c*=1.2; else if(v>uBoca.z/2.-1.1)c*=.62; if(f<.09||v<.4)c=JUNTA; if(h<.5)c=JUNTA*1.3; c*=mix(.62,1.,smoothstep(-.2,.9,n.z+n.x*.25)); c*=mix(.72,1.,smoothstep(uBoca.z,uBoca.z-3.,h));
  c=pow(c,vec3(2.2))*l;
  #else
  float Z=floor((vP.z-uWell.z)/1.5+.5)*1.5; vec2 q=vec2(X/uBoca.x,Z/uBoca.y); float r=length(q), a=atan(q.y,q.x); if(r>1.)discard;
  vec3 l=lightAt(vP,vec3(0.,1.,0.),.1,sh);
  if(r>.83){ float s=(a+3.14159)/6.28318*26., f=fract(s); // lajes da borda, uma a uma
    c=pedra(s,0.)*1.08; if(r>.965)c*=.7; else if(r<.865)c*=.5; else if(q.y<0.)c*=1.12; if(f<.08)c=JUNTA; c=pow(c,vec3(2.2))*l; }
  else { vec2 w=vec2(q.x,q.y-.30)/.83; float fundo=length(w); // a água fica abaixo da borda: ao fundo aparece a parede de dentro
    if(fundo>1.){ float s=(a+3.14159)/6.28318*22., d=(fundo-1.)/.36, f=fract(s+(d>.5?.5:0.)); c=pedra(s,d>.5?5.:7.)*mix(.30,.62,clamp(d,0.,1.)); if(f<.1||abs(d-.5)<.07)c=JUNTA*.7; c=pow(c,vec3(2.2))*mix(vec3(1.),l,.6); }
    else { float d=length(vec2(X,Z*1.25)), wv=sin(d*.95-t*2.4)*exp(-d*.075), dp=.5+.5*sin(X*.26+Z*.4+t*.8);
      c=mix(vec3(.03,.13,.20),vec3(.08,.32,.42),clamp(dp*.45+(1.-fundo)*.6,0.,1.)); if(fundo>.9&&w.y<0.)c*=.5;
      float sky=1.-length(vec2(X-1.,Z-5.)/vec2(12.5,7.)); if(sky>0.)c=mix(c,vec3(.55,.78,.80),step(.14,sky+wv*.16)*.62); // recorte do céu refletido
      if(wv>.40)c=mix(c,vec3(.80,.93,.92),.75); c=pow(c,vec3(2.2))*mix(vec3(1.),l,.35)*1.25; } }
  #endif
  gl_FragColor=vec4(fogged(c,vP,1.),1.); }`;
