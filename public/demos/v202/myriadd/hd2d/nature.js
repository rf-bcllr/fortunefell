// Natureza dos mapas externos: chão de relva, tufos e flores em cartões com profundidade, folhas soltas.
// Os sprites (hd2d/natureza) têm 2 px por unidade lógica e 6 quadros de balanço; as cores vieram da borda pintada de cada reino.
import * as T from '../guardians/three.module.min.js';

const CELL_W=48, CELL_H=40, FOOT=2, FRAMES=6, KINDS=14, FLOOR_W=512, FLOOR_H=44, FRONT=13, DEEP=59;
const BAIXO=0, MEDIO=1, LARGO=2, ALTO=3, FOLHAS=4, MISTO=5, MARGARIDA=6, PAPOULA=7, ESPIGA=8, MINI=9, CANTEIRO=10, MOITA=11, PENDE=12, CIPO=13;
// área ocupada por cada desenho nos 6 quadros [meia largura, base, topo]: o cartão só cobre isso, para não pagar pixels vazios
const BOX=[[6.5,-1,5],[8,-1,7.5],[11.5,-1,7],[11,-1,14],[7.5,-1,7],[10.5,-1,5.5],[7.5,-1,11],[7.5,-1,10],[8.5,-1,15],[5,-1,4],[9.5,-1,7],[9,-1,10.5],[10,4,17.5],[6.5,.5,17.5]];
// Fileiras do fundo para a frente: altas atrás, só relva curta diante dos personagens.
// Cada fileira tem moitas densas (dense), relva comum (kinds) e clareiras (abaixo de gate).
const ROWS=[
  {z:-41, step:8,  gate:.22, kinds:[LARGO,MEDIO,BAIXO,LARGO], dense:[ALTO,MOITA,ALTO,FOLHAS,MISTO], bloom:[ESPIGA,MARGARIDA,PAPOULA]},
  {z:-24, step:15, gate:.5,  kinds:[MINI,BAIXO], dense:[BAIXO,MEDIO,FOLHAS], bloom:[CANTEIRO], },
  {z:-33, step:10, gate:.4,  kinds:[BAIXO,MEDIO,LARGO], dense:[MOITA,ALTO,LARGO,FOLHAS], bloom:[MARGARIDA,ESPIGA,PAPOULA]},
  {z:-21, step:10, gate:.44, kinds:[MINI,BAIXO,BAIXO], dense:[MEDIO,MISTO,LARGO,FOLHAS], bloom:[CANTEIRO,MARGARIDA]},
  {z:-11, step:11, gate:.48, kinds:[MINI,BAIXO], dense:[MEDIO,LARGO,BAIXO], bloom:[CANTEIRO]},
  {z:4,   step:13, gate:.58, kinds:[MINI,BAIXO], dense:[BAIXO,MINI,MEDIO], bloom:[CANTEIRO]},
  {z:13.4,step:12, gate:.42, kinds:[PENDE,CIPO,PENDE], dense:[PENDE,CIPO,PENDE], bloom:[PENDE], sag:15},
  {z:14.6,step:7,  gate:.24, kinds:[MINI,BAIXO,MINI], dense:[MOITA,MISTO,MEDIO,FOLHAS,LARGO], bloom:[CANTEIRO], sag:1.5},
];
const THIN_ROWS=[{z:-13,step:10,gate:.2,kinds:[MEDIO,BAIXO,LARGO],dense:[FOLHAS,ALTO],bloom:[MARGARIDA]},{z:14.6,step:8,gate:.18,kinds:[MINI,BAIXO],dense:[LARGO,BAIXO],bloom:[CANTEIRO],sag:1.5}];
// verde = tons da relva pintada (só cresce onde a arte do mapa já é vegetal); vento e quantas folhas voam
const REALMS={
  ehrein:{green:[[63,118,99],[82,141,104],[101,162,108],[119,179,114]], wind:1.5, loose:9},
  gilead:{green:[[176,90,221],[195,117,224],[214,148,226],[227,176,226]], wind:.8, loose:22},
  iomadh:{green:[[190,130,9],[215,158,7],[236,186,8]], wind:1, loose:26},
  myriadd:{thin:9, green:[[100,79,30],[120,98,26],[140,116,22],[172,141,15],[200,161,18],[238,187,30]], wind:.7, loose:14},
};
// caminhos de pedra: [frente, fundo] em z; Éhrein é molhado de chuva; `ilhas` limita as pedras a esses trechos (x em unidades)
const PATHS={gh:{wet:0},eh:{wet:.3},garden:{wet:0},out:{wet:0,ilhas:[[16,256],[2352,2912]]},terr:{wet:0,ilhas:[[1408,1600]]}}, PATH_Z=[10,-22], PATH_W=1024, PATH_H=26;
const hash=(a,b=0,c=0)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
const wave=(x,s)=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return hash(i,s)*(1-k)+hash(i+1,s)*k;};

/** Contorno orgânico de uma beirada livre: quanto o terreno recua da quina gx na profundidade z. O canto do fundo é redondo, com raio próprio, e a margem ondula. */
export const shore=(gx,z,thin)=>{ const D=thin?28:DEEP, t=Math.max(0,Math.min(D,FRONT-z)), R=(thin?7:12)+hash(gx,3)*(thin?4:7), q=Math.max(0,(t-D+R)/R), amp=Math.min(1,t/9)*(thin?1.6:3.4);
  return R*(1-Math.sqrt(Math.max(0,1-q*q)))+amp*(wave(t/9,gx*.13)*.65+wave(t/3.7,gx*.29+5)*.35); };
/** Recuo da beirada vertical de um barranco na altura y (dy = distância do topo): quina arredondada e face ondulada. */
export const ragged=(gx,y,dy)=>{ const q=Math.max(0,1-dy/6); return 4*(1-Math.sqrt(1-q*q))+Math.min(1,dy/7)*(wave(y/10,gx*.17)*2.6+wave(y/3.6,gx*.23)*1.4); };
export const STEPS=thin=>thin?[0,6,12,18,22,25,27,28]:[0,6,13,20,27,34,41,47,52,56,58.2,59];
/** Faixas [z, esquerda, direita] de um chão com beiradas orgânicas; ga/gb são as quinas livres (ou null, quando há parede ao lado). */
export const slab=(L,R,ga,gb,thin,zf=FRONT,zb=thin?-15:FRONT-DEEP)=>{ const mid=(L+R)/2, zs=[zf,...STEPS(thin).map(t=>FRONT-t).filter(z=>z<zf&&z>zb),zb];
  return zs.map(z=>[z, ga==null?L:Math.min(mid,L+shore(ga,z,thin)), gb==null?R:Math.max(mid,R-shore(gb,z,thin))]); };

const loader=new T.TextureLoader(), cache=new Map();
function sheet(name,repeat){
  if(cache.has(name))return cache.get(name);
  const t=loader.load(new URL('./natureza/'+name+'.png?v=5',import.meta.url).href);
  t.minFilter=t.magFilter=T.LinearFilter; t.generateMipmaps=false; t.premultiplyAlpha=true; t.colorSpace=T.NoColorSpace; if(repeat)t.wrapS=T.RepeatWrapping;
  cache.set(name,t); return t;
}

/** Folhas de relva dos quatro reinos, pedidas já na abertura; e os shaders que elas usam. */
export function adianta(){ for(const r of ['myriadd','gilead','iomadh','ehrein']){ for(const n of ['tufos-','folha-'])sheet(n+r); sheet('chao-'+r,true); } for(const r of ['myriadd','gilead','ehrein'])sheet('caminho-'+r,true); }
export const DEFINES=[[{LAWN:1},{transparent:false,blending:T.NoBlending}],[{LAWN:1,PATH:1},{transparent:false,blending:T.NoBlending}],[{CARD:1},{}],[{LOOSE:1},{depthWrite:false}]];

/** Trechos de cada topo cuja borda pintada é relva, em passos de 8 px: [x0,x1,y,fino]. */
export function meadow(realm,runs,thins,px,stride,whole){
  const R=REALMS[realm], out=[]; if(!R)return out;
  const lush=(x,y)=>{ let n=0,c=0; for(let j=R.thin?0:2;j<(R.thin||15);j+=R.thin?1:2)for(let i=1;i<16;i+=3){ const k=((y*2|0)+j)*stride*4+((x*2|0)+i)*4; if(px[k+3]<200)continue; c++;
      if(R.green.some(g=>Math.abs(g[0]-px[k])+Math.abs(g[1]-px[k+1])+Math.abs(g[2]-px[k+2])<58))n++; } return c>8&&n/c>.2; };
  for(const [list,thin] of [[runs,false],[thins,true]])for(const [x0,x1,y,el=0,er=0,ga=null,gb=null] of list){
    const n=Math.round((x1-x0)/8), on=Array.from({length:n},(_,i)=>lush(x0+i*8,y));
    for(let i=0,gap=0;i<n;i++){ if(on[i]){if(gap&&gap<8&&i>gap)for(let k=1;k<=gap;k++)on[i-k]=true;gap=0;}else gap++; } // falhas curtas (flor, pedra) não interrompem a relva
    if(whole&&!thin&&on.filter(Boolean).length>n*.3)on.fill(true); // ilhas do Exterior e dos Terraços: o topo inteiro é o mesmo gramado
    for(let i=0;i<n;i++)if(on[i]){ let j=i; while(j<n&&on[j])j++; const a=i<3?0:i, b=n-j<3?n:j; if((b-a)*8>=Math.min(40,x1-x0))out.push([x0+a*8,b===n?x1:x0+b*8,y,thin,a?0:el,b===n?er:0,undefined,a?null:ga,b===n?gb:null]); i=j; }
  }
  return out;
}

/** Tira da folha da frente a linha de grama pintada acima do piso (com contorno e pontilhado); os tufos sem contorno tomam o lugar dela. */
export function trim(ctx,fields,width,height,solid,sides,band){
  for(const field of fields){ const [x0,x1,y]=field;
    const pad=band?Math.max(5,(field[4]||0)+1,(field[5]||0)+1):5, a=Math.max(0,x0-pad), W=(Math.min(width/2,x1+pad)-a)*2, top=Math.max(0,Math.round(y*2)-34), edge=Math.round(y*2)-top, rows=Math.min(height-top,edge+(sides?160:band?32:6)); if(W<=0||rows<=0)continue;
    const img=ctx.getImageData(a*2,top,W,rows), d=img.data, from=edge*W*4;
    let n=0,sum=0; for(let r=edge;r<edge+6&&r<rows;r++)for(let i=0;i<W;i++){const k=(r*W+i)*4;if(d[k+3]>150){sum+=d[k]*.3+d[k+1]*.59+d[k+2]*.11;n++;}}
    const cut=sum/Math.max(1,n)*.8;
    // em Myriadd há tulipas e pedras pintadas nessa mesma linha: colunas com rosa ou pedra clara bem acima do piso ficam
    const keep=new Uint8Array(W); if(!sides){ const hit=new Uint8Array(W); for(let i=0;i<W;i++){let q=0;for(let r=0;r<edge-3;r++){const k=(r*W+i)*4;if(d[k+3]>150&&(d[k]>150&&d[k+2]>d[k+1]*1.05||d[k]>190&&d[k+2]>150))q++;}hit[i]=q>1?1:0;}
      for(let i=0;i<W;i++){let q=0;for(let o=-5;o<=5;o++)q+=hit[i+o]||0;if(q>4)for(let o=-5;o<=5;o++)if(i+o>=0&&i+o<W)keep[i+o]=1;} }
    for(let r=0;r<rows;r++)for(let i=0;i<W;i++){ const k=(r*W+i)*4, X=a+i/2, out=X<x0||X>=x1; if(!d[k+3])continue;
      if(out){ if((r<edge||sides)&&!solid(X,(top+r)/2))d[k+3]=0; } // sobras da linha que passam da quina
      else if(keep[i]&&r<edge)continue; else if(r<edge||r<edge+6&&d[k]*.3+d[k+1]*.59+d[k+2]*.11<cut){ if(!solid(X,(top+r)/2)||r>=edge)d[k+3]=0; } }
    let strip=0; if(band&&!field[3]){ // onde termina a faixa dourada contínua
      for(let r=edge;r<Math.min(rows,edge+28);r++){let q=0;for(let i=0;i<W;i++){const k=(r*W+i)*4;if(d[k+3]>150&&d[k]>135&&d[k+1]>95&&d[k+2]<95)q++;}if(q>W*.4)strip=r-edge+1;}
      strip=strip?strip+3:0; field[6]=strip/2+1.5; }
    for(let r=edge;r<Math.min(rows,edge+strip);r++)for(let i=0;i<W;i++){ const k=(r*W+i)*4; // a faixa pintada sob o contorno repetiria a relva nova; pedra e rocha ficam
      if(d[k+3]&&!keep[i]&&(d[k]>d[k+2]*1.5&&d[k+1]>d[k+2]*1.15||d[k]*.3+d[k+1]*.59+d[k+2]*.11<cut*.7&&d[k+1]>=d[k+2]))d[k+3]=0; }
    ctx.putImageData(img,a*2,top);
  }
}

// interiores em ruína: brotos só nas juntas das lajes (as mesmas profundidades de pisos.js) e ao pé da parede
const CREVICES=[
  {z:-43, step:8, gate:.34,  kinds:[BAIXO,MEDIO,LARGO], dense:[MOITA,ALTO,FOLHAS,LARGO], bloom:[MARGARIDA,ESPIGA]},
  {z:-26, step:8, gate:.46,  kinds:[MINI,BAIXO], dense:[MEDIO,BAIXO,MISTO], bloom:[CANTEIRO]},
  {z:-6.5,step:9, gate:.54, kinds:[MINI,BAIXO], dense:[BAIXO,MEDIO], bloom:[CANTEIRO]},
  {z:13.4,step:12,gate:.72, kinds:[PENDE,CIPO], dense:[PENDE,CIPO], bloom:[PENDE], sag:15},
];
export function plant({map,realm,deco,size,fields,uniforms,shaders:{V,F,LIGHTS},crevices=false}){
  const R=REALMS[realm], group=new T.Group(), dark=new T.Group(), junk=[]; if(!R||!fields.length)return null;
  const atlas=sheet('tufos-'+realm), wake={value:new T.Vector2(-9999,0)}, own={...uniforms,uWake:wake,uWind:{value:R.wind}};
  const mat=(defines,extra,opt={})=>{const m=new T.ShaderMaterial({vertexShader:V,fragmentShader:F,side:T.DoubleSide,defines:{MAXL:LIGHTS,...defines},uniforms:{...own,...extra},
    transparent:true,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,...opt}); junk.push(m); return m;};
  const add=(to,geo,m,order)=>{const o=new T.Mesh(geo,m); o.frustumCulled=false; o.renderOrder=order; to.add(o); junk.push(geo); return o;};

  // chão
  const pos=[],uv=[],nor=[],idx=[];
  for(const [a0,a1,y,thin,el=0,er=0,fold=5,ga=null,gb=null] of fields){ const x0=a0-el, x1=a1+er, F0=Math.max(5,fold);
    slab(x0,x1,ga,gb,thin).forEach(([z,l,r],k)=>{ const b=pos.length/3, v=(FRONT-z)/DEEP; pos.push(l,-y+.15,z, r,-y+.15,z); uv.push(l*2/FLOOR_W,v, r*2/FLOOR_W,v); if(k)idx.push(b-2,b-1,b+1,b-2,b+1,b); });
    const f=pos.length/3, z=FRONT-.15; pos.push(x0,-y-F0,z, x1,-y-F0,z, x1,-y+.15,z, x0,-y+.15,z); uv.push(x0*2/FLOOR_W,.77, x1*2/FLOOR_W,.77, x1*2/FLOOR_W,1, x0*2/FLOOR_W,1); idx.push(f,f+1,f+2,f,f+2,f+3); } // dobra da relva atrás da franja pintada
  const lawn=new T.BufferGeometry(); lawn.setAttribute('position',new T.Float32BufferAttribute(pos,3)); lawn.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); lawn.setIndex(idx);
  const ground=crevices?{}:add(group,lawn,mat({LAWN:1},{uMap:{value:sheet('chao-'+realm,true)},uDeco:{value:deco},uMapSize:{value:size},uSheet:{value:new T.Vector2(FLOOR_W,FLOOR_H)}},{transparent:false,blending:T.NoBlending}),-61);
  let last=0; ground.onBeforeRender=()=>{ // rastro de Idhrí: atrasa um pouco e se agita com a velocidade
    const h=uniforms.uHeroX.value.x, dx=h-wake.value.x; if(Math.abs(dx)>120)wake.value.set(h,0); else wake.value.x+=dx*.12;
    last+=(Math.min(1,Math.abs(dx)/12)-last)*.1; wake.value.y=last; };

  // cartões, uma malha instanciada por fileira para intercalar com os planos do jogo
  // caminho de pedras das cidades: só no passo de Idhrí, com margem irregular na própria arte
  const paved=PATHS[map.id], stony=f=>!!paved&&!f[3]&&(!paved.ilhas||paved.ilhas.some(([a,b])=>f[0]<b&&f[1]>a));
  if(paved){ const pos=[],uv=[],idx=[], [zf,zb]=PATH_Z;
    for(const [a0,a1,y,,el=0,er=0,,ga=null,gb=null] of fields.filter(stony)){
      slab(a0-el,a1+er,ga,gb,false,zf,zb).forEach(([z,l,r],k)=>{ const b=pos.length/3, v=(zf-z)/(zf-zb); pos.push(l,-y+.3,z, r,-y+.3,z); uv.push(l*2/PATH_W,v, r*2/PATH_W,v); if(k)idx.push(b-2,b-1,b+1,b-2,b+1,b); }); }
    if(idx.length){ const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new T.Float32BufferAttribute(uv,2)); g.setIndex(idx);
      add(group,g,mat({LAWN:1,PATH:1},{uMap:{value:sheet('caminho-'+realm,true)},uDeco:{value:deco},uMapSize:{value:size},uWet:{value:paved.wet},uSheet:{value:new T.Vector2(PATH_W,PATH_H)}},{transparent:false,blending:T.NoBlending}),-60.5); } }
  const card=new T.PlaneGeometry(CELL_W/2,CELL_H/2); card.translate(0,CELL_H/4-FOOT/2,0);
  const bed=(row,list)=>{
    const at=[],kind=[],box=[],seed=map.id.length*13+row.z;
    for(const [x0,x1,y,thin,el=0,er=0,,ga=null,gb=null] of list){ const w=x1-x0, z0=row.z-2, la=ga==null?-1e9:x0-el+shore(ga,z0,thin)+2, lb=gb==null?1e9:x1+er-shore(gb,z0,thin)-2;
      for(let n=0,x=x0+4;x<x1-3;n++){ const r=hash(x,seed,y), px=x+(r-.5)*row.step*.7; x+=row.step*(.7+hash(x,y,seed)*.6);
        const thick=wave(px/44+row.z*.02,map.id.length+y)*.6+wave(px/17,seed+3)*.4; if(thick<row.gate||px<x0+3||px>x1-3||px<la||px>lb)continue;
        const flower=wave(px/54+row.z*.07,seed+9)>.6&&hash(px,seed+1)<.42, pool=flower?row.bloom:thick>.66?row.dense:row.kinds;
        let k=pool[Math.floor(hash(px,y,seed+2)*pool.length)]; if(w<26&&(k===ALTO||k===LARGO||k===MOITA))k=MEDIO;
        at.push(Math.round(px*2)/2,-y-(row.sag||0),row.z+(hash(px,seed+5)-.5)*(row.z>13?1.6:3)); box.push(...BOX[k]); kind.push(k,hash(px,seed+4),hash(px,seed+6)<.5?-1:1,.86+hash(px,seed+7)*.2); } }
    return {at,kind,box,n:kind.length/4};
  };
  const cardMat=mat({CARD:1},{uMap:{value:atlas},uSheet:{value:new T.Vector2(CELL_W*FRAMES,CELL_H*KINDS)}});
  const castMat=new T.ShaderMaterial({vertexShader:V,fragmentShader:F,side:T.DoubleSide,defines:{MAXL:LIGHTS,CARD:1,CAST:1},uniforms:{...own,uMap:{value:atlas},uSheet:{value:new T.Vector2(CELL_W*FRAMES,CELL_H*KINDS)}}}); junk.push(castMat);
  const thick=fields.filter(f=>!f[3]), slim=fields.filter(f=>f[3]);
  for(const [rows,list] of crevices?[[CREVICES,thick]]:[[ROWS,thick],[THIN_ROWS,slim]])for(const row of rows){
    const clear=paved&&rows===ROWS&&row.z<PATH_Z[0]&&row.z>PATH_Z[1]-1; // nada cresce sobre as pedras
    const {at,kind,box,n}=bed(row,clear?list.filter(f=>!stony(f)):list); if(!n)continue;
    const g=new T.InstancedBufferGeometry(); g.index=card.index; g.setAttribute('position',card.attributes.position); g.setAttribute('uv',card.attributes.uv); g.instanceCount=n;
    g.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(at),3)); g.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(kind),4)); g.setAttribute('box',new T.InstancedBufferAttribute(new Float32Array(box),3));
    add(group,g,cardMat,row.z>0?19.6+row.z*.01:row.z); // sempre antes dos personagens (20): a relva nunca passa na frente de quem anda
     if(row.z<0)add(dark,g,castMat,0);
  }
  // folhas e pétalas soltas, presas ao espaço do mapa e repetidas em torno da câmera
  if(crevices)junk.push(lawn); else {
  const loose=new T.InstancedBufferGeometry(), bit=new T.PlaneGeometry(6,6), s=[]; junk.push(bit); loose.index=bit.index; loose.setAttribute('position',bit.attributes.position); loose.setAttribute('uv',bit.attributes.uv); loose.instanceCount=R.loose;
  for(let i=0;i<R.loose;i++)s.push(hash(i,1),hash(i,2),hash(i,3),hash(i,4)); loose.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(s),4));
  add(group,loose,mat({LOOSE:1},{uMap:{value:sheet('folha-'+realm)},uSheet:{value:new T.Vector2(48,12)}},{depthWrite:false}),26);
  }
  return {group,dark,free(){for(const j of junk)j.dispose();card.dispose();}};
}
