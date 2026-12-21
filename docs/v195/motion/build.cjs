// Offline animation authoring at 2x. Run with Node and pngjs.
// Source is the exported, registered v195 artwork (see extract.cjs).
const {PNG}=require('pngjs'),fs=require('fs')
const {sin,cos,round:R,PI,hypot}=Math
const get=name=>PNG.sync.read(fs.readFileSync('./'+name+'.png'))
const sheet=(name,w)=>{const im=get(name);return Array.from({length:im.width/w},(_,i)=>{const part=new PNG({width:w,height:im.height});PNG.bitblt(im,part,w*i,0,w,im.height,0,0);return part})}
const act=sheet('llewlas-2x.webp',136),mv=sheet('llewlas-movimento.webp',136),spr=sheet('llewlas-corrida.webp',136),down=sheet('llewlas-recuperacao.png',136)
const poses=['idle','walk','sprint','jump','fall','hurt','strike','dash','swim','tread','gripReach','gripHang','gripPull','throw','recover']
const counts=[16,12,12,4,4,4,6,4,6,6,3,4,4,6,6]
const W=144,H=140,cols=12,clips={}
let cell=0,out,ally,v,masters
function pix(x,y,rgba){
 x=R(x)+72;y=R(y)+140
 if(x<0||x>=W||y<0||y>=H)throw Error([cell,x,y])
 out.data.writeUInt32BE(rgba>>>0,4*((Math.floor(cell/cols)*H+y)*out.width+(cell%cols)*W+x))
}
function stroke(c,w,x,y,a=x,b=y){
 const n=Math.ceil(Math.max(Math.abs(a-x),Math.abs(b-y)))||1,r=Math.floor(w/2)
 for(let i=0;i<=n;i++)for(let u=-r;u<=r;u++)for(let k=-r;k<=r;k++)if(u*u+k*k<=w*w/4)
   pix(R(x+(a-x)*i/n)+u,R(y+(b-y)*i/n)+k,c)
}
const outline=0x231126ff,deep=0x522432ff,red=0x8c422aff,bronze=0xb15a2aff,gold=0xf1a230ff,light=0xffdd83ff
// Rigid limb pieces between hip, knee, ankle and boot. Lateral knee pole.
function boot(x,y,bend,far){
 const a=far?red:bronze,b=far?bronze:gold
 const end=y+bend
 for(let j=0;j<2;j++){
  stroke(j?a:outline,j?7:11,x,y-2,x+1,y)
  stroke(j?red:outline,j?6:9,x-1,y+2,x+6,end+2)
 }
 stroke(deep,2,x-4,y+4,x+9,end+4);stroke(b,2,x-2,y,x+2,y-1)
 stroke(b,1,x+4,end,x+7,end+1);stroke(far?gold:light,1,x-2,y-3,x+2,y-3)
}
function leg(hx,hy,x,y,toe,far){
 const dx=x-hx,dy=y-hy,d=hypot(dx,dy)||1
 const bend=Math.sqrt(Math.max(0,(ally?15:13.8)**2-d*d/4))
 const k=R(hx+dx/2+dy*bend/d),j=R(hy+dy/2-dx*bend/d)
 stroke(outline,13,hx,hy,k,j);stroke(outline,11,k,j,x,y)
 stroke(ally?0x884b37ff:deep,10,hx,hy,k,j)
 stroke(far?0xbd7360ff:0xf4b37eff,8,k-dx*.07,j-3,k,j)
 stroke(far?0xe3a882ff:0xffebcbff,4,k-1,j-3,k+2,j-2)
 stroke(deep,8,k,j,x,y);stroke(far?red:bronze,6,k+1,j+1,x+1,y)
 stroke(far?bronze:gold,ally?4:2,k+1,j+2,x+1,y-2)
 stroke(outline,2,k-4,j,k+4,j-1);stroke(far?bronze:gold,2,k-4,j+1,k+4,j)
 stroke(light,1,k-3,j+1,k,j)
 boot(x,y,toe,far)
}
function read(im,x,y){return im.data.readUInt32BE((y*im.width+x)*4)}
// Cloth, hair and armour have their own hold times. Never move the spear tip or toes on an inhale.
function idle(i){
 const im=masters[0],l=ally,phase=(i<12?i:0)/12*2*PI
 const lift=R(1.5-1.5*cos(phase)),head=R(1-cos(phase-.5)),wind=R(1.6*sin(phase)),lag=R(1.5*sin(phase-.9))
 const [ex,ey]=[[56,13],[55,15],[56,14],[57,14],[68,35]][v]
 const close=i<12?0:[1,2,2,1][i-12]

 for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){
  let c
  const a=x-im.width/2,b=y-im.height
  const staff=l&&a>=17
  let dy=staff?0:b<-(l?60:55)?head:b<-(l?46:39)?lift:Math.max(0,R(lift*(-b-26)/(l?20:13)))
  let u=0
  if(!staff&&b<-(l?60:55)&&a<-4)u=R(wind*Math.min(1,(-a-4)/12))
  if(b< -7&&a<-(l?14:11)&&b>-(l?49:42)){
    u=R(lag*Math.min(1,(-a-(l?14:11))/9))
    dy+=R(sin(phase-.7)*Math.min(1,(-a-10)/9))
  }
  if(l&&a>9&&!staff)dy=R(dy*(17-a)/8)
  const yy=y+dy,xx=x-u
  if(xx<0||xx>=im.width||yy>=im.height)continue
  c=read(im,xx,yy)
  if(!(c&255))continue
  if(close&&xx>=ex&&xx<=ex+5&&yy>=ey&&yy<=ey+3){
    if(close===2||yy===ey+2||yy===ey+3)c=read(im,ex+3,ey+4)
    if(close===2&&yy===ey+(x===ex||x===ex+5?1:2))c=outline
    if(close===1&&yy===ey+1)c=outline
  }
  pix(a,b,c)
 }
}
function bounds(im){
 let t=im.height,b=0;for(let i=3;i<im.data.length;i+=4)if(im.data[i]){const y=Math.floor(i/(4*im.width));t=Math.min(t,y);b=Math.max(b,y)}
 return [t,b]
}
function blit(im,height,feet,paint){
 let [top,base]=bounds(im),scale=height/(base-top+1)
 for(let b=-height-feet;b< -feet;b++)for(let a=-Math.ceil(im.width*scale/2);a<im.width*scale/2;a++){
  const x=Math.floor(im.width/2+(a+.5)/scale),y=Math.floor(top+(height+feet+b+.5)/scale)
  if(x<0||x>=im.width)continue
  const c=read(im,x,y);if(c&255)paint(a,b,c)
 }
}
function stride(i,fast){
 const l=ally,t=i%6,beat=i/12*2*PI
 const pace=l?1.05:1
 const data=fast?[[18,-7,-2],[8,-7,0],[-1,-7,0],[-10,-8,1],[-20,-12,4],[-25,-19,6],[-26,-23,6],[-19,-27,5],[-9,-24,4],[2,-20,3],[12,-15,1],[19,-10,-2]]:
 [[14,-7,-2],[8,-7,0],[2,-7,0],[-5,-7,0],[-11,-8,1],[-16,-10,3],[-18,-11,3],[-15,-16,4],[-10,-18,4],[-3,-16,2],[5,-13,0],[11,-10,-1]]
 const bounce=(fast?[0,2,2,0,-2,-3]:[0,2,1,0,-1,-1])[t]
 const f=Math.floor(i/2),src=fast?(l?spr[f]:masters[12+f]):l?act[f+1]:masters[2+[0,0,1,1,1,1,2,2,2,3,3,3][i]]
 const h=l?(fast?78:86):fast?[72,72,72,74][v]:78
 const torso=[],cape=[]
 const cut=l?-15:-13
 // Isolate cape from the far boot, including negative space below the trailing edge.
 if(fast)blit(l?spr[0]:masters[12],h,0,(x,y,c)=>{
  if(x>=cut)return
  if(y>=(l?-26:-24)&&x>=(l?-30:-28)||y>=(l?-17:-19))return
  const lift=R(Math.sin(beat*2-.75)*Math.max(0,cut-x)/10)
  cape.push([x,y+bounce+lift,c])
 })
 blit(src,h,0,(x,y,c)=>{
  if(x<cut){
   if(!fast&&y<(l?-10:-14))cape.push([x,y+bounce,c])
   return
  }
  if(l&&!fast&&x>=17&&y> -45){torso.push([x,y,c]);return}
  const hem=l?-25:-23
  if(y>hem||y>hem-3&&x>13||y>hem-3&&x< -6)return
  torso.push([x,y+bounce,c])
 })
 for(const p of cape)pix(...p)
 for(const far of [true,false]){
  const j=(i+(far?0:6))%12,[x,y,r]=data[j]
  leg(far?5:-4,(l?-33:-30)+bounce,R(x*pace),y,r,far)
 }
 for(const p of torso)pix(...p)
 // Gold piping closes the moving tabard above the knees.
 const waist=(l?-25:-23)+bounce
 const front=(l?3:6)+(fast?-2:0)
 for(let dx=-5;dx<=5;dx++){
   const y=waist+2-R(Math.abs(dx)*.4)
   stroke(outline,2,front+dx,y+1)
   stroke(Math.abs(dx)>3?gold:l?0x6f392fff:0x454336ff,1,front+dx,waist-2,front+dx,y)
   stroke(dx>1?bronze:gold,1,front+dx,y)
 }
 stroke(light,1,front-1,waist,front,waist+1)
}
function action(k,i){
 const l=ally,mid=i%2, f=i>>1
 const configs={
 jump:[l?act[7]:masters[6],86],fall:[l?act[8]:masters[7],80],hurt:[l?act[9]:masters[8],86],
 strike:[l?act[[10,10,10,11,11,0][i]]:masters[9+f],i===5?86:76],
 dash:[l?mv[2]:masters[18],64],swim:[l?mv[3+f]:masters[19+f],74,6],tread:[l?mv[6+f]:masters[22+f],79,6],
 gripReach:[masters[25]],gripHang:[masters[26]],gripPull:[masters[27]],throw:[act[12+f],86],recover:[down[[0,1,2,2,1,0][i]]]
 }
 let [src,h,feet=0]=configs[k]
 if(!l||!h){const [top,bottom]=bounds(src);h=bottom-top+1;feet=src.height-bottom-1}
 const wind=[0,-1,-2,-1,0,1][i],jump=k==='jump'||k==='fall'
 const plane=new Uint32Array(W*H)
 blit(src,h,feet,(x,y,c)=>plane[(y+H)*W+x+72]=c)
 // Sample the part at its destination. Frame-specific replacement pixels
 // at a joint come from the adjacent texel, never the transparent stage.
 const swing=k==='strike'?[0,2,0,2,1,0][i]:k==='throw'?[-2,0,2,0,-1,0][i]:0
 for(let b=-140;b<0;b++)for(let a=-72;a<72;a++){
   const cape=Math.min(1,Math.max(0,(-a-9)/18))*Math.min(1,Math.max(0,(b+64)/12),Math.max(0,(-b-5)/10))
   let dx=R(swing*Math.min(1,-b/32)+wind*cape)
   // Grip pivot remains (24,-98) relative to the foot origin. Let the hip swing
   // below it, then draw the body up alongside the gripping hand.
   const release=Math.min(1,Math.max(0,(b+91)/40))
   if(k==='gripHang')dx=R([0,-2,-1,1][i]*release+wind*cape)
   if(k==='gripPull')dx=R((i-2)*Math.min(1,Math.max(0,(15-a)/22)))
   if(k==='hurt')dx=R([-2,-1,0,1][i]*Math.min(1,-b/42))
   if(k==='dash')dx=R([1,0,-1,0][i]*Math.min(1,-b/42)+wind*cape)
   let dy=0
   if(k==='gripPull')dy=R([3,1,0,-1][i]*release)
   if(jump)dy=R((i-1.5)*(k==='jump'?1:-1)*Math.max(0,1+b/45))
   if(k==='swim'||k==='tread')dy=[0,-1,-2,-1,0,1][i]
   if(k==='recover')dy=-R([0,1,2,1,0,0][i]*Math.min(1,-b/50)*Math.min(1,Math.max(0,(18-a)/10)))
   if(k==='dash')dy=-R(mid*cape)
   const x=a-dx+72,y=b-dy+H
   if(x<0||x>=W||y>=H||y<0)continue
   const c=plane[y*W+x]
   if(c&255)pix(a,b,c)
 }
}
for(v=0;v<5;v++){
 ally=v===4;masters=ally?act:Array.from({length:28},(_,i)=>get(v+'-'+i))
 cell=0;out=new PNG({width:W*cols,height:H*8})
 for(let k=0;k<poses.length;k++){
  const name=poses[k]
  if((ally&&name.startsWith('grip'))||(!ally&&k>12))continue
  clips[name]=[cell,counts[k]]
  for(let i=0;i<counts[k];i++,cell++){
   if(!k)idle(i);else if(k<3)stride(i,k===2);else action(name,i)
  }
 }
 console.log(v,cell)
 fs.writeFileSync('motion/'+['idhri_0','idhri_v','idhri_o','idhri_ov','llewlas'][v]+'.png',PNG.sync.write(out))
}
console.log(clips)
