// Natureza dos mapas externos: chão de relva, tufos e flores em cartões com profundidade, folhas soltas.
// Os sprites (hd2d/natureza) têm 2 px por unidade lógica e 6 quadros de balanço; as cores vieram da borda pintada de cada reino.
import * as T from '../guardians/three.module.min.js';

const CELL_W=48, CELL_H=40, FOOT=2, FRAMES=6, KINDS=12, FLOOR_W=512, FLOOR_H=44, FRONT=13, DEEP=59;
const BAIXO=0, MEDIO=1, LARGO=2, ALTO=3, FOLHAS=4, MISTO=5, MARGARIDA=6, PAPOULA=7, ESPIGA=8, MINI=9, CANTEIRO=10, MOITA=11;
// Fileiras do fundo para a frente: altas atrás, só relva curta diante dos personagens.
const ROWS=[
  {z:-41, step:9,  gate:.12, kinds:[ALTO,LARGO,MOITA,MEDIO,LARGO,ALTO,FOLHAS], bloom:[ESPIGA,MARGARIDA,PAPOULA]},
  {z:-32, step:13, gate:.34, kinds:[MEDIO,LARGO,FOLHAS,ALTO,MISTO], bloom:[MARGARIDA,ESPIGA,PAPOULA]},
  {z:-21, step:17, gate:.5,  kinds:[BAIXO,MEDIO,MINI,MISTO], bloom:[CANTEIRO,MARGARIDA]},
  {z:-11, step:19, gate:.56, kinds:[BAIXO,MINI,MEDIO], bloom:[CANTEIRO]},
  {z:4,   step:17, gate:.5,  kinds:[MINI,BAIXO,MINI], bloom:[CANTEIRO]},
  {z:14.6,step:7,  gate:.1,  kinds:[BAIXO,MINI,BAIXO,LARGO], bloom:[CANTEIRO]},
];
const THIN_ROWS=[{z:-13,step:10,gate:.2,kinds:[MEDIO,BAIXO,LARGO,FOLHAS],bloom:[MARGARIDA]},{z:14.6,step:8,gate:.18,kinds:[MINI,BAIXO],bloom:[CANTEIRO]}];
// verde = tons da relva pintada (só cresce onde a arte do mapa já é vegetal); vento e quantas folhas voam
const REALMS={
  ehrein:{green:[[63,118,99],[82,141,104],[101,162,108],[119,179,114]], wind:1.5, loose:9},
  gilead:{green:[[176,90,221],[195,117,224],[214,148,226],[227,176,226]], wind:.8, loose:22},
  iomadh:{green:[[190,130,9],[215,158,7],[236,186,8]], wind:1, loose:26},
  myriadd:{thin:9, green:[[100,79,30],[120,98,26],[140,116,22],[172,141,15],[200,161,18],[238,187,30]], wind:.7, loose:14},
};
const hash=(a,b=0,c=0)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
const wave=(x,s)=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return hash(i,s)*(1-k)+hash(i+1,s)*k;};

const loader=new T.TextureLoader(), cache=new Map();
function sheet(name,repeat){
  if(cache.has(name))return cache.get(name);
  const t=loader.load(new URL('./natureza/'+name+'.png?v=3',import.meta.url).href);
  t.minFilter=t.magFilter=T.LinearFilter; t.generateMipmaps=false; t.premultiplyAlpha=true; t.colorSpace=T.NoColorSpace; if(repeat)t.wrapS=T.RepeatWrapping;
  cache.set(name,t); return t;
}

/** Trechos de cada topo cuja borda pintada é relva, em passos de 8 px: [x0,x1,y,fino]. */
export function meadow(realm,runs,thins,px,stride){
  const R=REALMS[realm], out=[]; if(!R)return out;
  const lush=(x,y)=>{ let n=0,c=0; for(let j=R.thin?0:2;j<(R.thin||15);j+=R.thin?1:2)for(let i=1;i<16;i+=3){ const k=((y*2|0)+j)*stride*4+((x*2|0)+i)*4; if(px[k+3]<200)continue; c++;
      if(R.green.some(g=>Math.abs(g[0]-px[k])+Math.abs(g[1]-px[k+1])+Math.abs(g[2]-px[k+2])<58))n++; } return c>8&&n/c>.2; };
  for(const [list,thin] of [[runs,false],[thins,true]])for(const [x0,x1,y] of list){
    const n=Math.round((x1-x0)/8), on=Array.from({length:n},(_,i)=>lush(x0+i*8,y));
    for(let i=0,gap=0;i<n;i++){ if(on[i]){if(gap&&gap<8&&i>gap)for(let k=1;k<=gap;k++)on[i-k]=true;gap=0;}else gap++; } // falhas curtas (flor, pedra) não interrompem a relva
    for(let i=0;i<n;i++)if(on[i]){ let j=i; while(j<n&&on[j])j++; const a=i<3?0:i, b=n-j<3?n:j; if((b-a)*8>=Math.min(40,x1-x0))out.push([x0+a*8,x0+b*8,y,thin]); i=j; }
  }
  return out;
}

/** Tira da folha da frente os restos soltos acima da linha do chão (pontilhado); plantas inteiras ficam. */
export function trim(ctx,fields,width,height){
  for(const [x0,x1,y] of fields){
    const W=(x1-x0)*2, top=Math.max(0,Math.round(y*2)-28), rows=Math.min(height-top,34), edge=Math.round(y*2)-top; if(W<=0||rows<=0)continue;
    const img=ctx.getImageData(x0*2,top,W,rows), d=img.data, seen=new Uint8Array(W*edge);
    for(let s=0;s<W*edge;s++){ if(seen[s]||d[s*4+3]<20)continue;
      const heap=[s], all=[]; seen[s]=1; let hi=edge;
      while(heap.length){ const p=heap.pop(), x=p%W, r=p/W|0; all.push(p); if(d[p*4]+d[p*4+1]+d[p*4+2]>170)hi=Math.min(hi,r);
        for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){ const X=x+i,Y=r+j,q=Y*W+X; if(X>=0&&Y>=0&&X<W&&Y<edge&&!seen[q]&&d[q*4+3]>=20){seen[q]=1;heap.push(q);} } }
      // linha contínua rente ao chão: apaga coluna a coluna o que é baixo; o que sobe 7 unidades é planta
      const col=new Map(); for(const p of all){const x=p%W; col.set(x,Math.min(col.get(x)??edge,p/W|0));}
      const tall=x=>{for(let i=-5;i<=5;i++)if((col.get(x+i)??edge)<=edge-15)return true;return false;};
      for(const p of all)if(edge-hi<15||!tall(p%W))d[p*4+3]=0;
    }
    let n=0,sum=0; const from=edge*W*4; for(let k=from;k<d.length;k+=4)if(d[k+3]>150){sum+=d[k]*.3+d[k+1]*.59+d[k+2]*.11;n++;}
    const cut=sum/Math.max(1,n)*.8; for(let k=from;k<d.length;k+=4)if(d[k]*.3+d[k+1]*.59+d[k+2]*.11<cut)d[k+3]=0;
    ctx.putImageData(img,x0*2,top);
  }
}

export function plant({map,realm,fields,uniforms,shaders:{V,F,LIGHTS}}){
  const R=REALMS[realm], group=new T.Group(), dark=new T.Group(), junk=[]; if(!R||!fields.length)return null;
  const atlas=sheet('tufos-'+realm), wake={value:new T.Vector2(-9999,0)}, own={...uniforms,uWake:wake,uWind:{value:R.wind}};
  const mat=(defines,extra,opt={})=>{const m=new T.ShaderMaterial({vertexShader:V,fragmentShader:F,side:T.DoubleSide,defines:{MAXL:LIGHTS,...defines},uniforms:{...own,...extra},
    transparent:true,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,...opt}); junk.push(m); return m;};
  const add=(to,geo,m,order)=>{const o=new T.Mesh(geo,m); o.frustumCulled=false; o.renderOrder=order; to.add(o); junk.push(geo); return o;};

  // chão
  const pos=[],uv=[],nor=[],idx=[];
  for(const [x0,x1,y,thin] of fields){ const b=pos.length/3, zb=thin?-15:FRONT-DEEP, v=(FRONT-zb)/DEEP;
    pos.push(x0,-y+.15,FRONT, x1,-y+.15,FRONT, x1,-y+.15,zb, x0,-y+.15,zb); uv.push(x0*2/FLOOR_W,0, x1*2/FLOOR_W,0, x1*2/FLOOR_W,v, x0*2/FLOOR_W,v); for(let k=0;k<4;k++)nor.push(0,1,0); idx.push(b,b+1,b+2,b,b+2,b+3);
    const f=b+4, z=FRONT-.15; pos.push(x0,-y-5,z, x1,-y-5,z, x1,-y+.15,z, x0,-y+.15,z); uv.push(x0*2/FLOOR_W,.77, x1*2/FLOOR_W,.77, x1*2/FLOOR_W,1, x0*2/FLOOR_W,1); idx.push(f,f+1,f+2,f,f+2,f+3); } // dobra da relva atrás da franja pintada
  const lawn=new T.BufferGeometry(); lawn.setAttribute('position',new T.Float32BufferAttribute(pos,3)); lawn.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); lawn.setIndex(idx);
  const ground=add(group,lawn,mat({LAWN:1},{uMap:{value:sheet('chao-'+realm,true)},uSheet:{value:new T.Vector2(FLOOR_W,FLOOR_H)}}),-59);
  let last=0; ground.onBeforeRender=()=>{ // rastro de Idhrí: atrasa um pouco e se agita com a velocidade
    const h=uniforms.uHeroX.value.x, dx=h-wake.value.x; if(Math.abs(dx)>120)wake.value.set(h,0); else wake.value.x+=dx*.12;
    last+=(Math.min(1,Math.abs(dx)/12)-last)*.1; wake.value.y=last; };

  // cartões, uma malha instanciada por fileira para intercalar com os planos do jogo
  const card=new T.PlaneGeometry(CELL_W/2,CELL_H/2); card.translate(0,CELL_H/4-FOOT/2,0);
  const bed=(row,list)=>{
    const at=[],kind=[],seed=map.id.length*13+row.z;
    for(const [x0,x1,y,thin] of list){ const w=x1-x0;
      for(let n=0,x=x0+4;x<x1-3;n++){ const r=hash(x,seed,y), px=x+(r-.5)*row.step*.7; x+=row.step*(.7+hash(x,y,seed)*.6);
        const thick=wave(px/38+row.z*.21,seed)*.75+wave(px/13,seed+3)*.25; if(thick<row.gate||px<x0+3||px>x1-3)continue;
        const flower=wave(px/54+row.z*.07,seed+9)>.6&&hash(px,seed+1)<.42, pool=flower?row.bloom:row.kinds;
        let k=pool[Math.floor(hash(px,y,seed+2)*pool.length)]; if(w<26&&(k===ALTO||k===LARGO||k===MOITA))k=MEDIO;
        at.push(Math.round(px*2)/2,-y-(row.z>13?1.5:0),row.z+(hash(px,seed+5)-.5)*(row.z>13?1.6:3)); kind.push(k,hash(px,seed+4),hash(px,seed+6)<.5?-1:1,.86+hash(px,seed+7)*.2); } }
    return {at,kind,n:kind.length/4};
  };
  const cardMat=mat({CARD:1},{uMap:{value:atlas},uSheet:{value:new T.Vector2(CELL_W*FRAMES,CELL_H*KINDS)}});
  const castMat=new T.ShaderMaterial({vertexShader:V,fragmentShader:F,side:T.DoubleSide,defines:{MAXL:LIGHTS,CARD:1,CAST:1},uniforms:{...own,uMap:{value:atlas},uSheet:{value:new T.Vector2(CELL_W*FRAMES,CELL_H*KINDS)}}}); junk.push(castMat);
  const thick=fields.filter(f=>!f[3]), slim=fields.filter(f=>f[3]);
  for(const [rows,list] of [[ROWS,thick],[THIN_ROWS,slim]])for(const row of rows){
    const {at,kind,n}=bed(row,list); if(!n)continue;
    const g=new T.InstancedBufferGeometry(); g.index=card.index; g.setAttribute('position',card.attributes.position); g.setAttribute('uv',card.attributes.uv); g.instanceCount=n;
    g.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(at),3)); g.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(kind),4));
    add(group,g,cardMat,row.z); if(row.z<0)add(dark,g,castMat,0);
  }
  // folhas e pétalas soltas, presas ao espaço do mapa e repetidas em torno da câmera
  const loose=new T.InstancedBufferGeometry(), bit=new T.PlaneGeometry(6,6), s=[]; loose.index=bit.index; loose.setAttribute('position',bit.attributes.position); loose.setAttribute('uv',bit.attributes.uv); loose.instanceCount=R.loose;
  for(let i=0;i<R.loose;i++)s.push(hash(i,1),hash(i,2),hash(i,3),hash(i,4)); loose.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(s),4));
  add(group,loose,mat({LOOSE:1},{uMap:{value:sheet('folha-'+realm)},uSheet:{value:new T.Vector2(48,12)}},{depthWrite:false}),6);
  return {group,dark,free(){for(const j of junk)j.dispose();card.dispose();bit.dispose();}};
}
