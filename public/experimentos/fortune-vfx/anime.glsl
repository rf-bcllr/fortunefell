uniform sampler2D sceneImage, waterMask;
uniform float time;
uniform int mode;
uniform bool enabled, quiet;
varying vec2 vUv;

const vec2 sceneSize = vec2(400.,225.);
const float TAU = 6.2831853;

float seed(float i) {
  return fract(sin(i * 19.713) * 14756.34);
}

float edge(float distance) {
  return 1. - smoothstep(-.22,.22,distance);
}

float stroke(float distance, float width) {
  return edge(abs(distance)-width);
}

float ellipse(vec2 p, vec2 size) {
  return (length(p/size)-1.) * min(size.x,size.y);
}

// Draw the pool only in openings of the masonry. Reflections stay on
// the original sampling grid while paint highlights use continuous pixels.
vec3 water(vec3 base, vec2 uv, vec2 p) {
  if (texture2D(waterMask,uv).r < .5) return base;
  float phase=(p.y-89.)*.68+time*3.1;
  vec2 shifted=uv+vec2(sin(phase)*.0036,0.);
  vec3 reflection=texture2D(waterMask,shifted).r>.5 ? texture2D(sceneImage,shifted).rgb : base;
  vec2 cell=floor(p/vec2(32.,10.));
  float id=cell.x+cell.y*18.;
  vec2 local=mod(p,vec2(32.,10.))-vec2(8.+seed(id)*16.,3.+seed(id+4.)*4.);
  float age=fract(time*.57+seed(id+11.));
  float fade=(1.-age)*smoothstep(0.,.14,age);
  float ripple=stroke(ellipse(local,vec2(2.+14.*age, .7+2.3*age)),.24);
  float arc=sin(local.x*.32+phase);
  float band=stroke(local.y+sin(local.x*.11)*.68-.55, .23) *
    smoothstep(.46,.92,arc) * (1.-smoothstep(8.,14.,abs(local.x)));
  return mix(reflection,vec3(.92,1.,.96),max(ripple*fade*.78,band*.60));
}

vec3 cascade(vec3 base, vec2 p) {
  float height=p.y-117.;
  if(height<0.||height>98.||abs(p.x-186.)>13.)return base;
  vec2 q=p-vec2(185.5,117.);
  float center=sin(height*.06+time*4.2)*.82+.024*height;
  float taper=mix(5.,2.,smoothstep(25.,98.,height));
  float outline=edge(abs(q.x-center)-taper);
  float fade=1.-smoothstep(75.,98.,height);
  base=mix(base,vec3(.15,.58,.76),outline*.45*fade);
  for(int i=0;i<4;i++){
    float f=float(i);
    float flow=fract((height-time*(24.+f*4.))/31. + f*.26);
    float streak=stroke(q.x-center+(f-1.5)*1.65,.26+.11*f) *
      smoothstep(.05,.20,flow)*(1.-smoothstep(.63,.86,flow))*fade;
    base=mix(base,vec3(.89,1.,.99),streak*.83);
  }
  return base;
}

vec3 flame(vec3 base, vec2 p, vec2 origin, float offset, float size) {
  vec2 q=(p-origin)/size;
  if(abs(q.x)>22.||abs(q.y)>32.)return base;
  float sway=sin(time*8.+offset);
  vec2 v=vec2(q.x,-q.y);
  float heat=exp(-dot(q*vec2(.085,.062),q*vec2(.085,.062)))*.24;
  base=mix(base,vec3(.99,.45,.13),heat);
  float waist=sin(clamp(v.y/21.,0.,1.)*3.14);
  float pivot=v.y*v.y*(.013+sway*.003)-v.y*.20;
  float tongue=max(abs(v.x-pivot)-(3.1*waist+.58),max(-v.y,v.y-20.-sway*1.1));
  float curl=ellipse(v-vec2(-2.5+sway*.7,8.1),vec2(2.7,6.4));
  float outer=min(tongue,curl);
  float core=ellipse(v-vec2(-.25,4.1),vec2(1.9,4.4));
  base=mix(base,vec3(.44,.11,.22),edge(outer-.62));
  base=mix(base,vec3(.95,.28,.09),edge(outer));
  base=mix(base,vec3(1.,.65,.18),edge(max(outer+.65,v.y-15.)));
  base=mix(base,vec3(1.,.94,.68),edge(core));
  for(int i=0;i<4;i++){
    float k=float(i)+offset;
    float age=fract(time*(.68+seed(k)*.48)+seed(k+1.));
    vec2 ember=vec2((seed(k+3.)-.5)*age*14.+sway,-8.-age*22.);
    float glow=edge(length(q-ember)-mix(.79,.23,age))*(1.-age);
    base=mix(base,vec3(1.,.79,.32),glow);
  }
  return base;
}

float ribbon(vec2 p, float r, float angle, float span, float width) {
  float a=atan(p.y,p.x);
  float segment=fract((a-angle)/TAU+1.)*TAU/span;
  float envelope=pow(max(0.,sin(clamp(segment,0.,1.)*3.14159)),.74);
  float bend=length(p)-(r-segment*r*.31);
  return stroke(bend,width*envelope)*step(segment,1.)*smoothstep(0.,.05,envelope);
}

vec3 magic(vec3 base, vec2 p) {
  vec2 q=(p-vec2(124.,106.))*vec2(1.,1.1);
  float radius=length(q);
  if(radius>91.)return base;
  float age=fract(time*.37);
  float windup=smoothstep(0.,.045,age)*(1.-smoothstep(.16,.22,age));
  vec2 floorMark=q-vec2(0.,42.);
  float warning=stroke(ellipse(floorMark,vec2(36.,7.)),.54);
  float force=quiet ? .85 : windup;
  base=mix(base,vec3(1.,.77,.60),warning*force);
  if(quiet)return base;

  float reveal=smoothstep(.14,.24,age)*(1.-smoothstep(.52,.78,age));
  float spread=26.+42.*smoothstep(.06,.85,age);
  float turn=time*2.15;
  float hot=exp(-radius*radius/870.)*.39*reveal;
  base=mix(base,vec3(.63,.14,.49),hot);
  for(int i=0;i<3;i++){
    float rotation=turn+float(i)*TAU/3.;
    float blade=ribbon(q,spread,rotation,2.07,6.2);
    float silk=ribbon(q,spread+.8,rotation+.10,1.89,1.68);
    float tail=ribbon(q,spread-9.,rotation+.24,1.65,.37);
    base=mix(base,vec3(.31,.055,.33),blade*.92*reveal);
    base=mix(base,vec3(.94,.29,.63),ribbon(q,spread,rotation,2.07,5.3)*reveal);
    base=mix(base,vec3(1.,.76,.77),silk*reveal);
    base=mix(base,vec3(1.,.88,.74),tail*reveal);
  }
  float flare=smoothstep(.15,.225,age)*(1.-smoothstep(.225,.29,age));
  float star=max(stroke(q.y,.55)*(1.-smoothstep(2.,14.,abs(q.x))),
                 stroke(q.x,.62)*(1.-smoothstep(2.,17.,abs(q.y))));
  base=mix(base,vec3(1.,.94,.83),star*flare);
  for(int i=0;i<15;i++){
    float key=float(i);
    float birth=.17+seed(key+7.)*.30;
    float life=clamp((age-birth)/.47,0.,1.);
    float visible=smoothstep(0.,.09,life)*(1.-life);
    float angle=TAU*seed(key)+life*.63;
    vec2 spark=vec2(cos(angle),sin(angle))*(spread*.45+(1.-pow(1.-life,2.))*(26.+24.*seed(key+2.)));
    vec2 s=q-spark;
    float diamond=edge(abs(s.x)*.70+abs(s.y)*1.15-mix(1.65,.3,life));
    base=mix(base,vec3(1.,.79,.66),diamond*visible);
  }
  return base;
}

void main() {
  vec2 p=vec2(vUv.x,1.-vUv.y)*sceneSize;
  vec2 cell=(floor(p)+.5)/sceneSize;
  vec2 uv=vec2(cell.x,1.-cell.y);
  vec3 color=texture2D(sceneImage,uv).rgb;
  if(enabled) {
    if(mode==0) {
      color=water(color,uv,p);
      color=cascade(color,p);
    }
    if(mode==1) {
      color=flame(color,p,vec2(17.,103.),1.,.79);
      color=flame(color,p,vec2(140.,145.),3.,.68);
      color=flame(color,p,vec2(282.,78.),2.,.58);
    }
    if(mode==2)color=magic(color,p);
  }
  gl_FragColor=vec4(color,1.);
}
