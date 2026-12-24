/* Farfalhar: anima as folhas de uma árvore grande a partir da própria arte. Tronco e galhos ficam parados;
   só as pontas das folhas andam 1 ou 2 pixels de arte, folha por folha, com a brisa atravessando a copa.
   Laço de 16 poses, pouco mais de 2 segundos. */
(function(root){
  const ENDERECO=root.document?.currentScript?.src;
  const POSES=16,TILE=136,ALTO=516;
  // Copas, em pixels da arte: [esquerda, topo, direita, base]. Fora delas nada se mexe.
  const COPAS=[[88,164,262,284],[262,190,346,256],[0,330,284,450],[226,284,528,384],[302,86,520,206],[456,110,652,212],[532,250,580,330],[562,206,800,312],[800,222,880,300],[250,160,300,200],[514,0,955,60],[514,50,892,176],[882,38,1090,122],[878,124,1174,230],[1086,78,1360,176],[1108,236,1230,304],[1352,204,1500,282],[1480,250,1594,328],[1064,312,1444,408],[1384,376,1632,470]];
  const suave=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
  const acaso=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v);};
  function ruido(x,y){const i=Math.floor(x),j=Math.floor(y),f=suave(x-i),g=suave(y-j);return (acaso(i,j)*(1-f)+acaso(i+1,j)*f)*(1-g)+(acaso(i,j+1)*(1-f)+acaso(i+1,j+1)*f)*g;}
  function borra(a,w,h,r){const b=new Float32Array(a.length),c=new Float32Array(a.length);
    for(let y=0;y<h;y++){let s=0;for(let x=-r;x<w;x++){if(x+r<w)s+=a[y*w+x+r];if(x-r-1>=0)s-=a[y*w+x-r-1];if(x>=0)b[y*w+x]=s;}}
    for(let x=0;x<w;x++){let s=0;for(let y=-r;y<h;y++){if(y+r<h)s+=b[(y+r)*w+x];if(y-r-1>=0)s-=b[(y-r-1)*w+x];if(y>=0)c[y*w+x]=s;}}
    return c;}
  /* data = RGBA da árvore inteira. peso: 0 na madeira e no céu, 1 no meio da folhagem. */
  function prepara(data,w){
    const h=ALTO,folha=new Float32Array(w*h),cheio=new Float32Array(w*h);
    for(let i=0;i<w*h;i++){const r=data[i*4],g=data[i*4+1],b=data[i*4+2];if(data[i*4+3]<128)continue;cheio[i]=1;
      const x=i%w,y=(i-x)/w;
      if(r>120&&g>r*.22&&COPAS.some(c=>x>=c[0]&&x<c[2]&&y>=c[1]&&y<c[3])||b>r*.58&&r>70&&r<150&&g<r*.55&&COPAS.some(c=>x>=c[0]-6&&x<c[2]+6&&y>=c[3]-60&&y<c[3]+44))folha[i]=1;}
    const a=borra(folha,w,h,9),n=borra(cheio,w,h,9),peso=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)if(n[i]>0)peso[i]=suave((a[i]/n[i]-.3)/.3);
    const blocos=[];for(let y=0;y<h;y+=TILE)for(let x=0;x<w;x+=TILE){const bw=Math.min(TILE,w-x),bh=Math.min(TILE,h-y);let tem=false;for(let j=y;j<y+bh&&!tem;j+=2)for(let i=x;i<x+bw;i+=2)if(peso[j*w+i]>.1){tem=true;break;}if(tem)blocos.push([x,y,bw,bh]);}
    return {data,w,h,peso,blocos};
  }
  /* O que não muda de uma pose para outra fica guardado por bloco: quais pixels andam, com que força e em que fase. */
  function campo(p,b){
    if(b.campo)return b.campo;
    const [x0,y0,bw,bh]=b,at=[],de=[],forca=[],onda=[],fase=[];
    for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){
      const x=x0+i,y=y0+j,k=p.peso[y*p.w+x];if(k<=.05)continue;
      const u=ruido(x/34,y/26),v=ruido(x/34+40,y/26+9);
      at.push(j*bw+i);de.push(y*p.w+x);forca.push(k*(.45+.9*v));onda.push((x+.4*y)/250);fase.push((x+.3*y)/80+u*4);
    }
    return b.campo={at:Uint32Array.from(at),de:Uint32Array.from(de),forca:Float32Array.from(forca),onda:Float32Array.from(onda),fase:Float32Array.from(fase)};
  }
  function pose(p,b,n,out){
    const {w,h}=p,[x0,y0,bw,bh]=b,T=2*Math.PI*n/POSES,{at,de,forca,onda,fase}=campo(p,b);
    const src=p.px??=new Uint32Array(p.data.buffer,p.data.byteOffset,w*h),o=new Uint32Array(out.buffer,out.byteOffset,bw*bh);
    for(let j=0;j<bh;j++)o.set(src.subarray((y0+j)*w+x0,(y0+j)*w+x0+bw),j*bw);
    for(let q=0;q<at.length;q++){
      const s=.5+.5*Math.sin(T-onda[q]),a=forca[q]*(.4+1.1*s*s),f=T-fase[q];
      const dx=Math.round(a*1.25*Math.sin(f)),dy=Math.round(a*.8*Math.sin(f+1.1));if(!dx&&!dy)continue;
      const X=de[q]%w-dx,Y=(de[q]/w|0)-dy;if(X>=0&&X<w&&Y>=0&&Y<h)o[at[q]]=src[Y*w+X];
    }
    return out;
  }
  /* No jogo, as poses são preparadas fora da linha principal: este mesmo arquivo roda como worker e devolve uma pose por vez.
     arvore() só cola os blocos visíveis quando a pose muda; até a primeira ficar pronta, a árvore aparece parada. */
  let vivo=null;
  function arvore(img,tick,esq,dir){
    if(vivo?.img!==img){
      vivo={img,poses:[],posto:[],c:null};
      try{
        const v=vivo,obra=new Worker(ENDERECO);obra.onerror=()=>obra.terminate();
        obra.onmessage=({data})=>{if(data.blocos)v.blocos=data.blocos;else v.poses[data.n]=data.telas;if(v.poses.filter(Boolean).length===POSES)obra.terminate();};
        obra.postMessage(img.src);
      }catch{/* sem worker: árvore parada */}
    }
    const v=vivo,n=Math.floor(tick/8)%POSES,telas=v.poses[n];
    if(telas){
      if(!v.c){v.c=document.createElement('canvas');v.c.width=img.width;v.c.height=img.height;v.g=v.c.getContext('2d');v.g.drawImage(img,0,0);}
      v.blocos.forEach((b,i)=>{if(v.posto[i]===n||b[0]+b[2]<esq||b[0]>dir)return;v.g.clearRect(...b);v.g.drawImage(telas[i],b[0],b[1]);v.posto[i]=n;});
    }
    return v.c||img;
  }
  const api={POSES,ALTO,prepara,pose,arvore};
  if(typeof module!=='undefined')module.exports=api;
  else if(root.document)root.FFFarfalhar=api;
  else root.onmessage=async({data:url})=>{
    const img=await createImageBitmap(await(await fetch(url)).blob()),g=new OffscreenCanvas(img.width,ALTO).getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
    const p=prepara(g.getImageData(0,0,img.width,ALTO).data,img.width);root.postMessage({blocos:p.blocos.map(b=>b.slice(0,4))});
    for(let n=0;n<POSES;n++){
      const telas=await Promise.all(p.blocos.map(b=>{const d=new ImageData(b[2],b[3]);pose(p,b,n,d.data);return createImageBitmap(d);}));
      root.postMessage({n,telas},telas);
    }
  };
})(typeof window!=='undefined'?window:globalThis);
