const LIGHTING = `
uniform vec3 uSunDir,uSun,uSky,uGround,uFog; uniform sampler2D uShadow; uniform mat4 uShadowM; uniform float uShade; uniform vec2 uFogK;
uniform vec4 uLP[MAXL]; uniform vec3 uLC[MAXL]; uniform int uLN; uniform float uTime;
float sunlit(vec3 p){ vec3 s=(uShadowM*vec4(p,1.)).xyz; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;
  float a=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=step(s.z-.0022,texture2D(uShadow,s.xy+vec2(i,j)*.0011).r); return a/9.; }
vec3 lightAt(vec3 p,vec3 n,float wrap,out float sh){
  
#ifdef NOLAMP
  sh=1.;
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
  }else{ float d=vUv.x, x=vE.x-sign(vN.x)*(1.5+mod(floor(d*2.)/2.,13.)); t=art(vec2(x,floor(vUv.y*2.)/2.+.25)); ao=mix(.92,.5,d/60.); }
  if(t.a<.2)discard;
  vec3 c=toLin(t.rgb/t.a), l=lightAt(vP,vN,.1,sh); c*=l*ao;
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
  vec3 c=toLin(t.rgb/t.a), n=vec3(0.,0.,1.);
  if(uSoft>.5){ // volume: a silhueta e o próprio sombreado do sprite inclinam a normal
    vec2 e=uTexel*3.; float L=texture2D(uMap,vUv-vec2(e.x,0.)).a,R=texture2D(uMap,vUv+vec2(e.x,0.)).a,D=texture2D(uMap,vUv-vec2(0.,e.y)).a,Uu=texture2D(uMap,vUv+vec2(0.,e.y)).a;
    vec2 g=vec2(L-R,D-Uu); n=normalize(vec3(g*1.1,1.)); }
  vec3 l=lightAt(vP,n,.35,sh);
  float lum=dot(c,vec3(.3,.6,.1)); // o que já é claro na arte (janelas, chamas, vitrais) emite luz própria
  float hot=smoothstep(.55,.95,lum)*step(.12,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));
  c*=mix(vec3(1.),mix(l,max(l,vec3(1.15)),hot),uLit);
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
 float L0=dot(c,vec3(.3,.59,.11)); c=mix(film(c),c*(film(vec3(L0)).r/max(L0,.001)),.55); c=min(c,1.); c=c*uGain+uLift*(1.-c)*.5; float l=dot(c,vec3(.25,.65,.1)); c=mix(vec3(l),c,uSat);
 c=pow(max(c,0.),vec3(1./2.2)); float Lm=dot(c,vec3(.3,.59,.11)); c*=mix(1.,(Lm*Lm*(3.-2.*Lm))/max(Lm,.001),uContrast);
 float n=fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9898,78.233)))*43758.5453); c+=(n-.5)/170.; gl_FragColor=vec4(c,1.); }`;

// Relva: lâminas em fileiras com profundidade, tingidas por amostras da borda pintada do próprio terreno.
export const GRASS_V = `attribute vec4 seed; attribute vec3 tip; uniform float uTime; uniform vec2 uHeroX; varying vec3 vP; varying vec4 vS; varying float vH; varying vec3 vN;
void main(){ vec3 p=position; float w=sin(uTime*1.5+p.x*.045+p.z*.03)*.75+sin(uTime*3.1+p.x*.13)*.3; float d=p.x-uHeroX.x; float push=exp(-d*d/150.)*step(abs(p.y+uHeroX.y),14.)*sign(d+.01)*3.2;
 p.x+=floor((w+push)*tip.x*2.+.5)*.5; vP=p; vS=seed; vH=tip.x; vN=vec3(0.,.8,.6); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
export const GRASS_F = `uniform sampler2D uMap; uniform vec2 uSize; varying vec3 vP; varying vec4 vS; varying float vH; varying vec3 vN;
${LIGHTING}
void main(){ vec4 t=texture2D(uMap,vec2(vS.x/uSize.x,1.-vS.y/uSize.y)); if(t.a<.5)discard; float sh; vec3 c=pow(t.rgb/t.a,vec3(2.2)); vec3 l=lightAt(vP,normalize(vN),.4,sh);
 c*=l*mix(.5,1.12,vH)*mix(1.,.8,clamp(-vP.z/46.,0.,1.)); gl_FragColor=vec4(fogged(c,vP,1.),1.); }`;
