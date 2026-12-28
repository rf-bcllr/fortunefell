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

// Tapete do conselho de Iomadh: trama geométrica da prancha do reino (laranja, ocre, creme, tijolo, verde e anil),
// ziguezague nas barras e o olho branco no centro de cada losango.
const I = {brick:'#7d2c1c', deep:'#a83c1e', field:'#d2592a', light:'#e87a38', ochre:'#dd9c3c', gold:'#f3c567', cream:'#fbe9c6', green:'#2f5145', indigo:'#2c3a66', dark:'#3b1a18'};
export function tapeteIomadh(modules) {
  const w = MODULE*modules+FRINGE*2, c = document.createElement('canvas'); c.width = w; c.height = ROWS;
  const x = c.getContext('2d'), dot = (i,j,k) => { x.fillStyle = I[k]; x.fillRect(i,j,1,1); };
  const L = FRINGE, R = w-FRINGE, mid = 10.5, tri = (n,p) => Math.abs((n%p+p)%p-p/2)/(p/2); // 0..1
  for (let i=L; i<R; i++) for (let j=0; j<ROWS; j++) {
    const u = (i-L)%MODULE, a = Math.min(u,MODULE-1-u), d = Math.abs(u-(MODULE-1)/2), v = Math.abs(j-mid), b = Math.min(j,ROWS-1-j), e = Math.min(i-L,R-1-i);
    let k = ((i>>1)+j)%3===0 ? 'light' : 'field';                                     // fio batido de lã
    if (b<1 || e<2) k = 'dark';
    else if (b<2) k = 'ochre';
    else if (b<5) { const z = 2+tri(i-L,16)*2.6; k = b<z ? 'cream' : b<z+1.1 ? 'brick' : 'green'; if (b<z-1.4) k='indigo'; } // dentes
    else if (b<6) k = 'dark';
    else if (e<12) k = (e>>1)%3===0 ? 'cream' : (e>>1)%3===1 ? 'green' : 'ochre';     // listras da cabeceira
    else {
      const q = d/40+v/5.4, s = a/20+v/5.4;
      if (q<1) k = q>.84 ? 'cream' : q>.7 ? 'indigo' : q>.6 ? 'ochre' : 'deep';       // losango do olho
      else if (s<1) k = s>.8 ? 'gold' : s>.55 ? 'green' : s>.3 ? 'cream' : 'brick';   // losango da emenda
      const lid = d/21, h = 3.7*(1-lid*lid);                                             // olho branco de Iomadh
      if (lid<1 && v<h) { k = 'cream'; if (d/6+v/3.4<1.02) k = 'deep'; if (d/2.6+v/1.7<1) k = 'cream'; }
      else if (lid<1.08 && v<h+1.1) k = 'dark';
    }
    dot(i,j,k);
  }
  for (let j=1; j<ROWS-1; j+=2) for (let i=0; i<FRINGE-(j%4===1?0:3); i++) for (const X of [FRINGE-1-i, R+i]) dot(X,j,i<2?'brick':i<4?'gold':j%4===1?'cream':'ochre');
  return c;
}
