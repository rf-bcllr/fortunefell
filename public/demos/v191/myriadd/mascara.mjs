// As coordenadas dos canvases são 2x. As posições das entidades continuam em mundo.
const types = new Set(['gardenTimeCloud','toyCoach','stash','gardenBalcony',
  'gardenStoneLift','hplat','mplat','gardenMemorial','gate']);

function surface(w,h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

function bounds(ctx,e) {
  const {width:w,height:h} = ctx.canvas;
  ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.scale(2,2);
  e.draw?.(ctx);
  if (e.type === 'hplat' || e.type === 'mplat') e.drawHidden?.(ctx);
  ctx.restore();
  const data = ctx.getImageData(0,0,w,h).data;
  let l=w, t=h, r=-1, b=-1;
  for (let i=3; i<data.length; i+=4) {
    if (data[i] <= 8) continue;
    const p=(i-3)/4, x=p%w, y=Math.floor(p/w);
    l=Math.min(l,x); r=Math.max(r,x);
    t=Math.min(t,y); b=Math.max(b,y);
  }
  return r < 0 ? null : [l,t,r,b];
}

function addObject(mask, e, [l,t,r,b]) {
  const cover = (dx,dy) => mask.fillRect(l+2*dx-4,t+2*dy-4,r-l+9,b-t+9);
  // A caixa é rígida: transladá-la evita reler todo o canvas para cada passo.
  if (e.type === 'gardenTimeCloud') {
    for (let dx=-18; dx<=18; dx++) cover(dx,0);
  } else if (e.type === 'gardenStoneLift' || e.type === 'mplat') {
    for (let y=Math.min(e.y1,e.y2); y<=Math.max(e.y1,e.y2); y++) cover(0,Math.round(y)-Math.round(e.py));
  } else cover(0,0);
}

function addWater(mask, ctx, W, H, drawWater, fountains) {
  const {width:w,height:h} = ctx.canvas;
  ctx.clearRect(0,0,w,h);
  ctx.save();
  ctx.scale(2,2);
  fountains(ctx);
  // A engine elimina desenhos fora da tela. Visitar cada tela inclui as pontes distantes.
  for (let y=0;y<h/2;y+=H) for (let x=0;x<w/2;x+=W) {
    ctx.save();
    ctx.translate(x,y);
    ctx.beginPath();
    ctx.rect(0,0,W,H);
    ctx.clip();
    drawWater(ctx,{x,y});
    ctx.restore();
  }
  ctx.restore();
  const data = ctx.getImageData(0,0,w,h).data;
  for (let y=0;y<h;y++) {
    let start=-1;
    for (let x=0;x<=w;x++) {
      if (x<w && data[(y*w+x)*4+3]) {
        if (start<0) start=x;
      } else if (start>=0) {
        mask.fillRect(start-2,y-2,x-start+4,5);
        start=-1;
      }
    }
  }
}

const png = canvas => new Promise(resolve => canvas.toBlob(resolve,'image/png'));

export async function exportMasks(base,G,W,H,drawWater,fountains) {
  const {width:w,height:h}=base;
  const ctx=surface(w,h), mask=surface(w,h), objects=[];
  mask.fillStyle='white';
  for (const e of G.ents) {
    if (!types.has(e.type)) continue;
    const box=bounds(ctx,e);
    if (!box) continue;
    // A tabela usa o início do último pixel de mundo (2x2), não a borda externa.
    // A máscara abaixo conserva todos os subpixels da caixa original.
    const [l,t,r,b]=box;
    objects.push({tipo:e.type,x:e.x,y:e.y,caixa2x:[l,t,Math.max(l,r-1),Math.max(t,b-1)]});
    addObject(mask,e,box);
  }
  addWater(mask,ctx,W,H,drawWater,fountains);
  if (G.map.id === "chancery_room") {
    for (const e of G.ents.filter(e => e.type === "roomFixtureEffect")) {
      mask.beginPath();
      mask.ellipse(2*e.x,2*e.y,6,9,0,0,Math.PI*2);
      mask.fill();
    }
  }
  if (G.map.id === "royal_kitchen") {
    mask.beginPath();
    mask.arc(626,252,23,Math.PI,2*Math.PI);
    mask.lineTo(649,270);
    mask.lineTo(603,270);
    mask.fill();
  }
  if (G.map.id === "workshop") {
    mask.beginPath();
    mask.arc(394,317,41,Math.PI,2*Math.PI);
    mask.lineTo(435,351);
    mask.lineTo(353,351);
    mask.fill();
  }
  // O nicho central alterna as duas tochas da v190 ao recolher o arco.
  if (G.map.id === "vault") {
    mask.beginPath();
    mask.ellipse(560,228,60,52,0,Math.PI,2*Math.PI);
    mask.lineTo(620,320);
    mask.lineTo(500,320);
    mask.fill();
  }
  const guide=base.getContext('2d');
  guide.globalCompositeOperation='destination-out';
  guide.drawImage(mask.canvas,0,0);
  guide.globalCompositeOperation='destination-over';
  guide.fillStyle='#0000ff';
  guide.fillRect(0,0,w,h);
  // Incluir também os vazios naturais da fonte, como o céu.
  const pixels=guide.getImageData(0,0,w,h);
  const rgba=pixels.data;
  for (let i=0; i<rgba.length; i+=4) {
    const empty=rgba[i]===0 && rgba[i+1]===0 && rgba[i+2]===255;
    rgba[i]=rgba[i+1]=rgba[i+2]=empty ? 255 : 0;
  }
  mask.putImageData(pixels,0,0);

  const output=document.getElementById('bootText');
  output.replaceChildren();
  for (const [suffix,blob] of [
    ['guia.png',await png(base)], ['mascara.png',await png(mask.canvas)],
    ['objetos.json',new Blob([JSON.stringify(objects,null,2)],{type:'application/json'})]
  ]) {
    const link=document.createElement('a');
    link.download=G.map.id+'_'+suffix;
    link.href=URL.createObjectURL(blob);
    link.textContent=link.download;
    output.append(link,' ');
    link.click();
  }
}
