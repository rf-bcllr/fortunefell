// Adro do palácio de Myriadd: o medalhão da estrela, com os pixels originais, deitado no chão diante da porta.
// O desenho já era pintado em perspectiva; na mesma densidade ele cai no piso sem esticar. As lajes seguem até a parede.
export const X0 = 1632, X1 = 1904, Y = 320, ROWS = 39; // dali para baixo a folha da frente continua o desenho
const TOP = 615, ART = 24, SKIP = ROWS-ART, INNER = [1700, 1836]; // primeira linha da arte, linhas novas atrás dela, trecho livre de moitas
/** Quais pixels da arte são laje: o miolo inteiro e, nas pontas, só o que se liga a ele sem cruzar moita, seixo ou rocha. */
function lajes(d, w, h) {
  const mask = new Uint8Array(w*h), pile = [], a = (INNER[0]-X0)*2, b = (INNER[1]-X0)*2;
  const ok = k => d[k+3]>200 && d[k]>165 && d[k+1]>125 && d[k+2]>135 && d[k]-d[k+2]<57;
  for (let j=0; j<h; j++) for (let i=a; i<b; i++) if (d[(j*w+i)*4+3]) { mask[j*w+i]=1; if (i===a||i===b-1) pile.push(j*w+i); }
  while (pile.length) { const n=pile.pop(), i=n%w, j=(n-i)/w;
    for (const [x,y] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]) { const q=y*w+x; if (x<0||y<0||x>=w||y>=h||mask[q]||!ok(q*4)) continue; mask[q]=1; pile.push(q); } }
  return mask;
}
const SLAB = ['#f0d8c5','#ebd1c3','#e6cabf','#f4e0cd'], SEAM = '#c3a2aa', EDGE = '#dfc0ba', FAR = ['#e4c9bd','#dec1ba','#d7b9b6','#e9d0c2'];
export function piso(terrain) {
  const w = (X1-X0)*2, c = document.createElement('canvas'); c.width = w; c.height = ROWS;
  const x = c.getContext('2d',{willReadFrequently:true}), mid = w/2, seams = [0,7,15,27,39];
  const dot = (i,j,k) => { x.fillStyle = k; x.fillRect(i,j,1,1); };
  for (let j=0; j<ROWS; j++) {
    let r = 0; while (r<seams.length-2 && j>=seams[r+1]) r++;
    const spread = .72+.28*j/ROWS, size = [58,64,70,78][r], shift = [20,49,8,37][r];      // juntas convergem para o fundo
    for (let i=0; i<w; i++) {
      const u = (i-mid)/spread+shift+4000, n = Math.floor(u/size), near = u-n*size, tone = (n*7+r*3)&3;
      let k = (j<9?FAR:SLAB)[tone];
      if ((n*13+Math.floor((near-j*1.6)/9)*5+r)%11===0) k = j<9?FAR[2]:SLAB[2];              // veios largos do mármore
      if (j===seams[r]&&j) k = SEAM; else if (near<1/spread) k = SEAM; else if (j===seams[r]+1||near<2/spread) k = j<9?FAR[3]:SLAB[3]; else if (j===seams[r+1]-1) k = EDGE;
      if (j<2) k = '#a98a9c';                                                             // encontro com a parede
      dot(i,j,k);
    }
  }
  const d = terrain.getContext('2d',{willReadFrequently:true}).getImageData(X0*2,TOP,w,ART).data, mask = lajes(d,w,ART);
  for (let j=0; j<ART; j++) for (let i=0; i<w; i++) {
    const k=(j*w+i)*4; if (!mask[j*w+i] || d[k+3]<220 || d[k]>150&&d[k+1]<110&&d[k+2]>110) continue; // sobra magenta do recorte antigo
    dot(i,j+SKIP,`rgb(${d[k]},${d[k+1]},${d[k+2]})`);
  }
  return c;
}
/** Tira da folha da frente as lajes que agora estão no chão; moitas, seixos e a quina de pedra ficam. */
export function limpa(ctx, terrain) {
  ctx.clearRect(X0*2+2,540,(X1-X0)*2-4,110); ctx.drawImage(terrain,X0*2+2,540,(X1-X0)*2-4,110,X0*2+2,540,(X1-X0)*2-4,110); // moitas inteiras, sem a poda da relva
  const w=(X1-X0)*2, h=ART, img=ctx.getImageData(X0*2,TOP,w,h), d=img.data, mask=lajes(d,w,h);
  for (let n=0; n<w*h; n++) if (mask[n]) d[n*4+3]=0;
  ctx.putImageData(img,X0*2,TOP);
}
/** A relva termina onde começa a pedra. */
export const corta = fields => fields.flatMap(f => { const [a,b,...r]=f; if (b<=X0||a>=X1) return [f];
  return [a<X0-24&&[a,X0+10,r[0],r[1],r[2]||0,0,r[4],r[5],null], b>X1+24&&[X1-12,b,r[0],r[1],0,r[3]||0,r[4],null,r[6]]].filter(Boolean); });
