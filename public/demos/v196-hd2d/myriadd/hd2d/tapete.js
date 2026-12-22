// Passadeira do salão de Myriadd. Desenhada já na perspectiva do piso: cada linha da textura é um pixel da arte.
// Roxo e ouro dos estandartes reais, rosa dos ventos de oito pontas no centro de cada losango.
const C = {plum:'#2f1747', deep:'#4a2270', field:'#5d2f8a', light:'#7541a4', gold:'#c98f38', bright:'#f0c766', dark:'#8a5a2a', ivory:'#fff0cf'};
export const ROWS = 22, MODULE = 128, FRINGE = 12; // colunas em meio pixel lógico
export function tapete(modules) {
  const w = MODULE*modules+FRINGE*2, c = document.createElement('canvas'); c.width = w; c.height = ROWS;
  const x = c.getContext('2d'), dot = (i,j,k) => { x.fillStyle = C[k]; x.fillRect(i,j,1,1); };
  const L = FRINGE, R = w-FRINGE, mid = 10.5;
  for (let i=L; i<R; i++) for (let j=0; j<ROWS; j++) {
    const u = (i-L)%MODULE, a = Math.min(u,MODULE-1-u), d = Math.abs(u-(MODULE-1)/2), e = Math.min(i-L,R-1-i), v = Math.abs(j-mid);
    let k = ((i>>1)+j)%4===0 ? 'light' : (i>>2)%2 ? 'field' : 'deep';               // trama em pares de fios
    const end = e<14;                                                                   // cabeceira com a mesma barra das bordas
    const b = end ? Math.min(e/3.2,j,ROWS-1-j) : Math.min(j,ROWS-1-j);
    if (b<1) k='plum'; else if (b<2) k=j<mid?'gold':'bright'; else if (b<4) { const t=(i-L)%16; k = t<8 ? (Math.abs(t-3.5)<(b<3?3.6:2) ? 'ivory':'gold') : (b<3?'gold':'dark'); } else if (b<5) k='plum';
    else {
      const q = d/34+v/6.4;                                                            // losango
      if (q<1) k = q>.86 ? 'bright' : q>.76 ? 'plum' : ((i>>1)+j)%3===0 ? 'field':'deep';
      const long = (1-d/25)*2.1-v, up = (1-v/5.2)*5-d, diag = Math.abs(d/4.2-v)<.62 && d<15; // rosa dos ventos
      if (q<.8) { if (diag) k='gold'; if (long>0||up>0) k = (u<MODULE/2)===(j<mid) ? 'bright':'gold'; if (d/6+v/2.1<1) k='ivory'; }
      const s = a/9+v/3; if (s<1) k = s<.42 ? 'ivory' : s<.72 ? 'gold' : 'plum';     // losango pequeno na emenda
    }
    dot(i,j,k);
  }
  for (let j=1; j<ROWS-1; j++) for (let i=0; i<FRINGE; i++) { // franja
    if (j%2 && i<FRINGE-(j%4===1?1:3)+0) for (const X of [FRINGE-1-i, R+i]) dot(X,j,i<2?'dark':(j%4===1?'bright':'gold'));
  }
  return c;
}
