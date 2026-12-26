// Pisos internos: lajes gastas, rachaduras e o que o tempo deixou nelas, por lugar; e as passadeiras de Gileád e de Éhrein.
// Cada linha da textura equivale a 1,5 unidade de profundidade, a mesma escala dos tapetes de tapete.js.
import {ROWS as RUG, MODULE, FRINGE} from './tapete.js?v=2';
const hash=(a,b=0,c=0)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
export const W = 1024, ROWS = 39;                       // 512 unidades de largura, repetidas; 59 de profundidade
const SEAMS = [0,13,26,39], CELL = [[96,88,120,80,104,92,112,100,120,112],[112,104,88,128,96,120,92,100,84,100],[128,104,116,96,124,108,100,132,116]];
// junta, filete de luz, quantas rachaduras, e o que cresce ou cai ali
const PLACES = {
  id:{seam:'54,20,14', lip:'255,176,104', k:1, cracks:15, moss:['110,106,34','146,134,40','84,84,30'], leaf:['226,152,42','190,96,36','244,196,86']},
  gd:{seam:'44,26,84', lip:'226,204,255', k:1, cracks:9, glass:1, dust:'214,190,255'},
  ga:{seam:'70,42,112', lip:'240,222,255', k:.8, cracks:2, pages:9, glass:1},
  ed:{seam:'14,20,44', lip:'176,196,240', k:1, cracks:12, moss:['62,92,78','84,118,92','48,74,72'], wet:'168,192,240'},
  gc:{seam:'74,44,118', lip:'244,226,255', k:.7, cracks:4},
  ec:{seam:'16,24,50', lip:'170,190,236', k:.8, cracks:6},
  castle:{}, mir:{},   // mármore branco inteiro, em marmore.js
};
export const has = id => id in PLACES;
export const desenho = id => 'glass' in PLACES[id];   // o desenho se centra em cada piso

/* Ampulhetas entalhadas na pedra, nos dois pisos de Gileád. Nenhuma cor nova: cada peça é a própria laje,
   um nada mais clara ou mais escura, separada por sulco e filete de luz como as outras juntas do chão. */
const TILE = 64, MID = 19;
function ampulhetas(dot,P,R) {
  const at = (i,j) => { // em que peça do desenho cai cada ponto: [peça, tom]
    const n=Math.floor(i/TILE), u=((i%TILE)+TILE)%TILE-TILE/2+.5, d=Math.abs(u), v=j-MID, y=Math.abs(v), side=v<0?0:1;
    if (y>=16) return ['b'+side+Math.floor((i+side*48)/96), .2];                       // barra de lajes compridas
    if (d>=30) return ['p'+Math.floor((i+TILE/2)/TILE), .5];                            // régua entre um painel e outro
    if (y>=11.5&&y<14.5&&d<23) return ['t'+side+n, 1.3];                                // tampas
    if (y<11.5&&d<2.5+17*Math.pow(y/11.5,1.15)) return ['g'+n, 1.1];                    // o vidro, inteiro
    return ['f'+n,-1.5];                                                                // fundo rebaixado
  };
  for (let j=0;j<ROWS;j++) for (let i=0;i<W;i++) {
    const [k,t]=at(i,j), worn=R(i>>4,(j>>2)+90)<.1*P.k?.45:1, tone=t*.15+(R(k.charCodeAt(0)+(i>>6)*7,3)-.5)*.1;
    dot(i,j,tone<0?P.seam:P.lip,Math.abs(tone));
    if (at(i,j-1)[0]!==k||at(i-1,j)[0]!==k) dot(i,j,P.seam,.6*P.k*worn);
    else if (at(i,j-2)[0]!==k||at(i-2,j)[0]!==k) dot(i,j,P.lip,.24*P.k*worn);
  }
}
export function lajes(id) {
  if (id==='castle'||id==='mir') return window.FFMarmore.piso(W,ROWS);
  const P = PLACES[id], c = document.createElement('canvas'); c.width = W; c.height = ROWS; const x = c.getContext('2d'), salt = id.charCodeAt(0)*3+id.charCodeAt(1);
  const dot = (i,j,rgb,a,w=1) => { if (j<0||j>=ROWS) return; x.fillStyle = `rgba(${rgb},${a})`; i=((i%W)+W)%W; x.fillRect(i,j,w,1); if (i+w>W) x.fillRect(i-W,j,w,1); };
  const R = (n,s=0) => hash(n,s,salt);
  // lajes: tom próprio, junta escura e o filete claro da aresta
  const joints = [];
  if ('glass' in P) ampulhetas(dot,P,R);
  else SEAMS.slice(0,3).forEach((top,r) => { let i = r*37, n = 0; const h = SEAMS[r+1]-top;
    for (const w of CELL[r]) { const tone = R(n,r)-.5; for (let j=top; j<top+h; j++) dot(i,j,tone<0?P.seam:P.lip,Math.abs(tone)*.2*P.k,w);
      for (let j=top; j<top+h; j++) { dot(i,j,P.seam,.62*P.k); dot(i+1,j,P.lip,.2*P.k); }
      if (R(n,r+9)<.4) for (let q=0;q<4;q++) dot(i+1,top+1+q,P.seam,.4*P.k,5-q);                    // quina lascada
      joints.push([i,top,h]); i += w; n++; }
    if (r) for (let k=0;k<W;k+=2) { const gap = R(k>>3,r+40)<.12; dot(k,top,P.seam,gap?.3*P.k:.62*P.k,2); dot(k,top+1,P.lip,gap?.08:.22*P.k,2); } });
  // rachaduras: caminham de junta em junta, bifurcam e afinam
  for (let n=0;n<P.cracks;n++) { let i=R(n,1)*W, j=SEAMS[Math.floor(R(n,2)*3)]+1, dx=R(n,3)<.5?-1:1; const len=12+R(n,4)*18; let fork=0;
    const walk=(i,j,dx,len,s,thick)=>{ for (let k=0;k<len;k++) { const step=1+Math.floor(R(n*50+k,s)*4); for (let q=0;q<step;q++) { dot(Math.round(i),j,P.seam,(thick?.78:.52)*(1-k/len*.45)); if (thick&&k<len*.6) dot(Math.round(i),j+1,P.lip,.24); i+=dx; }
        if (R(n*50+k,s+1)<.62) j++; if (R(n*50+k,s+2)<.1) dx=-dx; if (j>=ROWS-1) break; if (!fork&&k>3&&R(n*50+k,s+3)<.3) { fork=1; walk(i,j,-dx,len*.5,s+7,false); } } };
    walk(i,j,dx,len,11,true); }
  // musgo nas juntas: nasce no encontro das pedras e se espalha por ele
  if (P.moss) for (const [i,top,h] of joints) { if (R(i,top+3)<.36) continue; const len=10+R(i,5)*30, up=2+R(i,6)*h*.8;
    for (let k=-len;k<len;k+=2) { const t=1-Math.abs(k)/len; if (R(i+k,7)<t*1.15) { const m=P.moss[Math.floor(R(i+k,8)*3)]; dot(i+k,top,m,.9,2); if (R(i+k,9)<t*.7) dot(i+k,top+1,m,.72,2); if (R(i+k,10)<t*.35) dot(i+k+1,top-1,m,.6,2); } }
    for (let q=0;q<up;q++) if (R(i+q,12)<.8) dot(i-(R(q,i)<.4?1:0),top+q,P.moss[Math.floor(R(i+q,13)*3)],.85,2); }
  if (P.leaf) for (let n=0;n<34;n++) { const i=Math.floor(R(n,20)*W), j=2+Math.floor(R(n,21)*35), k=P.leaf[n%3]; dot(i,j,k,.95,3); dot(i+1,j-1,k,.95,3); dot(i,j+1,P.seam,.3,4); }
  if (P.dust) for (let n=0;n<60;n++) dot(Math.floor(R(n,22)*W),1+Math.floor(R(n,23)*36),P.dust,.12+R(n,24)*.2,2);
  if (P.wet) for (let n=0;n<7;n++) { const i=R(n,25)*W, j=5+Math.floor(R(n,26)*28), a=22+R(n,27)*34; // lâminas rasas de chuva que entrou pelas janelas
    for (let q=-3;q<=3;q++) { const half=a*Math.sqrt(1-q*q/12)*(.86+R(n*9+q,28)*.2); dot(Math.round(i-half),j+q,'8,14,34',.3,Math.round(half*2)); if (q===-3||q===-1) dot(Math.round(i-half*.6),j+q,P.wet,.22,Math.round(half*(q===-3?1.1:.5))); } }
  // folhas soltas do arquivo: pergaminho com linhas de escrita e um canto dobrado
  if (P.pages) for (let n=0;n<P.pages;n++) { const i=Math.floor((n+.2+R(n,30)*.6)*W/P.pages), j=(n%3===1?33:3)+Math.floor(R(n,31)*3), s=R(n,32)<.5?-1:1;
    for (let q=0;q<4;q++) { dot(i+q*s*2,j+q,'250,232,196',1,13); if (q&&q<3) dot(i+q*s*2+2,j+q,'150,106,88',.7,q===1?8:6); } dot(i+8*s,j+4,P.seam,.35,13); dot(i+(s>0?11:0),j,'214,184,146',1,2); }
  return c;
}

/* Passadeiras. Mesma trama e franja das de Myriadd e Iomadh; o emblema de cada reino fica no medalhão. */
function weave(modules, C, field, border, medal) {
  const w = MODULE*modules+FRINGE*2, c = document.createElement('canvas'); c.width = w; c.height = RUG; const x = c.getContext('2d');
  const dot = (i,j,k) => { x.fillStyle = C[k]; x.fillRect(i,j,1,1); }, L = FRINGE, R = w-FRINGE, mid = 10.5;
  for (let i=L; i<R; i++) for (let j=0; j<RUG; j++) { const u=(i-L)%MODULE, a=Math.min(u,MODULE-1-u), s=u-(MODULE-1)/2, e=Math.min(i-L,R-1-i), b=e<14?Math.min(e/3.2,j,RUG-1-j):Math.min(j,RUG-1-j);
    dot(i,j,b<5?border(i-L,b,j<mid):medal(s,j-mid,a)||field(i,j,u)); }
  for (let j=1; j<RUG-1; j++) for (let i=0; i<FRINGE; i++) if (j%2 && i<FRINGE-(j%4===1?1:3)) for (const X of [FRINGE-1-i, R+i]) dot(X,j,i<2?'dark':j%4===1?'bright':'gold');
  return c;
}
// Gileád: carmim e ameixa dos estandartes, grega dourada e a ampulheta entre louros.
export const tapeteGilead = n => weave(n, {plum:'#26102f', deep:'#4b1638', field:'#6e1f45', light:'#8a2f55', gold:'#c48a3c', bright:'#f2cc72', dark:'#7d4d2a', ivory:'#fdeccb', rose:'#c9657a'},
  (i,j) => ((i>>1)+j)%4===0?'light':(i>>2)%2?'field':'deep',
  (i,b,top) => { const t=i%20; return b<1?'plum':b<2?(top?'gold':'bright'):b<3?(t<14?'plum':'gold'):b<4?(t<4||t>=10&&t<14?'gold':t<10?'plum':'dark'):'gold'; },
  (s,v,a) => { const d=Math.abs(s), y=Math.abs(v), q=d/40+y/6.6;
    if (y<5.6&&d<17) { if (y>4.4) return d<14?(v<0?'bright':'gold'):null; const h=1.6+y*2.5; if (d<h-1.6) return v>0?(y>1.6?'ivory':'bright'):(y<3?'ivory':'plum'); if (d<h+1.2) return 'bright'; if (d>12.5&&d<14.5) return 'gold'; }
    if (d>=18&&d<30) { const lf=Math.abs(((v+8+d*.12)%3)-1.4), rib=Math.abs(d-23+y*.7); if (y<5&&rib<1.2) return 'gold'; if (y<5&&rib<4.6&&lf<.8) return 'bright'; }
    if (q<1) return q>.9?'bright':q>.82?'plum':'deep'; const m=a/12+y/3.2; return m<1?(m<.4?'ivory':m<.72?'rose':'gold'):null; });
// Éhrein: azul da casa real, ameias na barra e a torre ao centro. Lã grossa, desbotada pelo frio.
export const tapeteEhrein = n => weave(n, {plum:'#0c1230', deep:'#18244e', field:'#22336a', light:'#304683', gold:'#b98d48', bright:'#e7c684', dark:'#6b5230', ivory:'#e9e6dc', steel:'#8b9cc4'},
  (i,j) => ((i>>1)+j)%3===0?'light':(j>>1)%2?'field':'deep',
  (i,b,top) => b<1?'plum':b<2?(top?'gold':'bright'):b<4?(i%16<8?'ivory':b<3?'plum':'steel'):b<5?'steel':'plum',
  (s,v,a) => { const d=Math.abs(s), q=d/38+Math.abs(v)/6.6;
    if (v>-5.8&&v<5.8) { const h = v<-3.6?(d<2.6||d>5.4&&d<8.6||d>11.4&&d<14.6?15:0):v<-1.6?14.6:v<3.6?10.4:14.6;
      if (d<h) return v>1.4&&d<3.4||v>-.6&&v<1.4&&d<2?'plum':d>h-2?'steel':'ivory'; }
    if (q<1) return q>.9?'bright':q>.82?'plum':'deep'; const m=a/12+Math.abs(v)/3.2; return m<1?(m<.4?'ivory':m<.72?'steel':'gold'):null; });
