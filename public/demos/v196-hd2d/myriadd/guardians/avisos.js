/* Avisos de batalha: uma só linguagem para todos os golpes dos guardiões.
   Tudo é desenhado na grade de meio pixel lógico (a densidade da arte 2x), sem linha borrada:
   - chao:    a faixa do piso que vai ser atingida; a luz avança das pontas para o centro e se fecha no instante do golpe
   - mira:    quatro pontas de lança douradas em torno do ponto que recebe a flecha
   - sopro:   traços de pincel afilados, para vento, varredura e puxão
   - facho:   linha de tiro, com um brilho que corre na direção do disparo
   - choque:  onda rasa que se abre no chão onde o golpe caiu
   - barra:   vida de uma parte do guardião */
(() => {
  const INK = '#1d1230', still = matchMedia('(prefers-reduced-motion: reduce)');
  // [sombra, corpo, luz] por origem do golpe: areia do tempo, floresta, correntes do fardo
  const TONES = [['#4a2272','#f2ae4a','#fff0c0'], ['#6b3414','#e0913a','#fff0b4'], ['#6a1f4c','#e0607e','#ffe2b0']];
  const h = v => Math.round(v * 2) / 2, clamp = (v,a,b) => Math.max(a,Math.min(b,v)), ease = t => t*t*(3-2*t);
  const dot = (c,x,y,w=.5,t=.5) => c.fillRect(h(x),h(y),w,t);
  const rgba = (hex,a) => hex + Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');

  // elipse ponto a ponto; keep(k) diz se aquele trecho aparece, k = 0..1 ao redor
  function ring(c,x,y,rx,ry,color,keep,size=.5) {
    c.fillStyle = color; const n = Math.ceil(Math.max(rx,ry)*9); let px=1e9, py=1e9;
    for (let i=0;i<n;i++) { const k=i/n, a=k*Math.PI*2, X=h(x+Math.cos(a)*rx), Y=h(y+Math.sin(a)*ry); if ((X===px&&Y===py)||(keep&&!keep(k))) continue; c.fillRect(X,Y,size,size); px=X; py=Y; }
  }
  function gem(c,x,y,r,[dark,body,light]) { // losango lapidado
    for (let j=-r-1;j<=r+1;j+=.5) { const w=r+1-Math.abs(j); c.fillStyle=INK; c.fillRect(h(x-w),h(y+j),w*2+.5,.5); }
    for (let j=-r;j<=r;j+=.5) { const w=r-Math.abs(j); c.fillStyle=j<0?light:body; c.fillRect(h(x-w),h(y+j),w+.25,.5); c.fillStyle=j<0?body:dark; c.fillRect(h(x),h(y+j),w+.5,.5); }
  }
  // pincelada: afina nas duas pontas, com um fio de luz por dentro. pts = [x0,y0, cx,cy, x1,y1]
  function stroke(c,pts,thick,body,light,alpha=1) {
    const [x0,y0,cx,cy,x1,y1]=pts, n=Math.ceil(Math.hypot(x1-x0,y1-y0)*1.4)+4; c.save(); c.globalAlpha*=alpha;
    for (const [col,k,lift] of [[body,1,0],[light,.42,-.12]]) { c.fillStyle=col; for (let i=0;i<=n;i++) { const u=i/n, v=1-u, w=Math.sin(Math.PI*Math.pow(u,.72))*thick*k; if (w<.25) continue;
      const X=v*v*x0+2*v*u*cx+u*u*x1, Y=v*v*y0+2*v*u*cy+u*u*y1; c.fillRect(h(X),h(Y-w/2+lift*thick),1,Math.max(.5,h(w))); } }
    c.restore();
  }

  // luz rente ao chão que se desfaz para cima e para os lados: nunca um retângulo
  function nevoa(c,left,right,y,up,color,alpha,edge) {
    const g=c.createLinearGradient(left,0,right,0); g.addColorStop(0,rgba(color,0)); g.addColorStop(edge*.5,rgba(color,alpha*.5)); g.addColorStop(edge,rgba(color,alpha)); g.addColorStop(1-edge,rgba(color,alpha)); g.addColorStop(1-edge*.5,rgba(color,alpha*.5)); g.addColorStop(1,rgba(color,0));
    c.save(); c.fillStyle=g; const base=c.globalAlpha, step=up>30?1:.5; for (let j=0;j<up;j+=step) { c.globalAlpha=base*Math.pow(1-j/up,1.5); c.fillRect(h(left),h(y-j-step),h(right-left),step); } c.restore();
  }

  function chao(c,x,y,width,t,kind,hot,progress) {
    const T=TONES[kind]||TONES[0], rx=width/2, ry=clamp(width*.085,3,6), p=clamp(progress??(hot?.92:.45),0,1), q=ease(p), cy=y-1;
    c.save();
    // coluna de luz que sobe do piso; as bordas marcam onde termina o perigo
    const tall=9+q*13; nevoa(c,x-rx,x+rx,y,tall,T[1],.2+q*.26,Math.min(.3,10/width));
    for (const s of [-1,1]) for (let j=0;j<tall;j+=.5) { c.fillStyle=rgba(T[2],(1-j/tall)*(.35+q*.5)); c.fillRect(h(x+s*rx)-(s>0?.5:0),h(y-j),.5,.5); }
    // poça de luz no piso
    c.save(); c.beginPath(); c.rect(x-rx-2,y-ry-3,width+4,ry+4); c.clip();
    for (let j=-ry;j<=1.5;j+=.5) { const w=rx*Math.sqrt(Math.max(0,1-(j/ry)**2)); c.fillStyle=rgba(T[0],.42); c.fillRect(h(x-w),h(cy+j),h(w*2),.5);
      const inner=w*(1-q); c.fillStyle=rgba(T[1],.34+q*.3); c.fillRect(h(x-w),h(cy+j),h(w-inner),.5); c.fillRect(h(x+inner),h(cy+j),h(w-inner),.5); }                      // enche das pontas para o meio
    ring(c,x,cy,rx,ry,rgba(T[2],.55+q*.45),k=>hot||((k*Math.max(8,Math.round(width/7))+ (still.matches?0:t*.02))%1)<.62);
    c.restore();
    if (hot) { const f=still.matches?1:.7+.3*Math.sin(t*.9); c.fillStyle=rgba(T[2],.85*f); c.fillRect(h(x-rx+1),h(y-.5),h(width-2),.5); c.fillStyle=rgba(T[2],.3*f); c.fillRect(h(x-rx+2),h(y-1.5),h(width-4),1); }
    else for (const s of [-1,1]) { const u=x+s*rx*(1-q); c.fillStyle=T[2]; c.fillRect(h(u)-.5,h(cy-.5),1,1); }                                                               // as duas frentes de luz
    // fagulhas que sobem devagar
    if (!still.matches) for (let i=0;i<Math.min(9,width/8);i++) { const a=(t*(.6+i%3*.2)+i*23)%34/34, X=x+((i*.618)%1-.5)*width*.9; c.globalAlpha=Math.sin(a*Math.PI)*(.4+q*.6); c.fillStyle=i%3?T[1]:T[2]; dot(c,X,y-2-a*tall*1.3,.5,i%2?1:.5); }
    c.restore();
    for (const s of [-1,1]) gem(c,x+s*rx,y-1,hot?2:1.5,T);
  }

  function mira(c,x,y,t,color='#ffda88',radius=12) {
    const r=radius+(still.matches?0:Math.sin(t*.12)*1.2), tone=['#7a4a22',color,'#fffbe6']; x=h(x); y=h(y);
    c.save();
    ring(c,x,y,r,r,rgba(INK,.55),k=>{const u=(k*4+.5)%1;return u>.2&&u<.8;},1);
    ring(c,x,y,r,r,rgba(color,.95),k=>{const u=(k*4+.5)%1;return u>.2&&u<.8;});
    const len=clamp(r*.42,2.5,6);
    for (let q=0;q<4;q++) for (const [grow,col] of [[.5,INK],[0,null]]) for (let j=-grow;j<=len+grow;j+=.5) { // ponta de lança virada para o centro
      const u=clamp(j/len,0,1), w=(u<.3?u/.3:(1-u)/.7)*1.7+grow, d=r-2.5+j; for (let i=-w;i<=w;i+=.5) { const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][q]; c.fillStyle=col||(i<0?tone[2]:i>w-.6?tone[0]:tone[1]); dot(c,x+dx*d-dy*i,y+dy*d+dx*i); } }
    c.restore();
  }

  function barra(c,x,y,width,fraction,color) {
    const f=clamp(fraction,0,1), w=h(width*f); x=h(x); y=h(y);
    c.fillStyle=INK; c.fillRect(x-1.5,y-.5,width+3,3); c.fillRect(x-.5,y-1,width+1,4);
    c.fillStyle='#8a6432'; c.fillRect(x-.5,y-.5,width+1,.5); c.fillRect(x-.5,y+2,width+1,.5); c.fillStyle='#3a2450'; c.fillRect(x,y,width,2);
    c.fillStyle=color; c.fillRect(x,y,w,2); c.fillStyle='rgba(255,255,255,.55)'; c.fillRect(x,y,w,.5); c.fillStyle='rgba(20,8,34,.35)'; c.fillRect(x,y+1.5,w,.5);
    if (f>0&&f<1) { c.fillStyle='#fffbe6'; c.fillRect(x+w-.5,y,.5,2); }
    for (const s of [x-1.5,x+width+1]) { c.fillStyle='#ffd98a'; c.fillRect(s,y+.5,.5,1); }
  }

  function choque(c,x,y,r,t,alpha=1,kind=2) {
    const T=TONES[kind]; c.save(); c.globalAlpha*=clamp(alpha,0,1);
    ring(c,x,y,r,r*.3,T[2],k=>k>.02&&((k*9)%1)<.86,1); ring(c,x,y,r*.78,r*.23,T[1],k=>((k*7+.3)%1)<.6);
    for (let i=0;i<8;i++) { const a=i*.785+.3, d=r*(.9+.25*(i%3)), up=Math.sin(clamp(1-alpha,0,1)*Math.PI)*(5+i%3*3); c.fillStyle=i%2?T[1]:T[2]; dot(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.3-up,1,1); }
    c.restore();
  }

  function facho(c,x0,y0,x1,y1,color,charge,t) { // charge 0..1
    const len=Math.hypot(x1-x0,y1-y0), dx=(x1-x0)/len, dy=(y1-y0)/len, q=ease(clamp(charge,0,1)); if (!len) return; c.save();
    for (let d=16;d<len;d+=1) { const fade=Math.min(1,(d-16)/14)*(1-d/len)**.6, run=still.matches?0:Math.max(0,1-Math.abs(((d-t*5)%64+64)%64-8)/8); // brilho corrente
      const X=x0+dx*d, Y=y0+dy*d, wide=.5+q*.5; c.fillStyle=rgba(INK,.45*fade); c.fillRect(h(X)-.5,h(Y)-.5,wide+1,wide+1); c.fillStyle=run>.5?rgba('#fffbe6',fade):rgba(color,fade*(.4+q*.6)); c.fillRect(h(X),h(Y),wide,wide); }
    c.restore();
  }

  /* Rajada parada no lugar: pinceladas que correm na direção do golpe, dentro de [left,right], com altura total up. */
  function sopro(c,left,right,y,up,dir,t,strength,[body,light],count=9) {
    if (right-left<8||strength<=0) return; const span=right-left+120;
    for (let i=0;i<count;i++) { const speed=2.1+(i*.37)%1*2.2, len=34+(i*29)%46, u=((i*137+(still.matches?0:t*speed))%span)-60, head=dir>0?left+u:right-u, tail=head-dir*len, lane=(i*.618+.13)%1, Y=y-3-lane*(up-7), bend=(i%2?-1:1)*(2+i%3*1.6);
      const edge=Math.min(1,Math.max(0,Math.min(head,tail)-left+len)/len,Math.max(0,right-Math.max(head,tail)+len)/len); if (edge<=0) continue;
      c.save(); c.beginPath(); c.rect(left,y-up,right-left,up); c.clip(); stroke(c,[tail,Y+bend,(head+tail)/2,Y-bend*1.6,head,Y+bend*.3],1.3+(i%3)*.5,body,light,strength*edge*(.5+.4*(1-lane)));
      if (i%3===0) { const r=4+i%2*1.5; stroke(c,[head-dir*2,Y+bend*.3,head+dir*r,Y-r*.2,head+dir*r*.2,Y-r],1.1,body,light,strength*edge*.8); } // voluta na ponta
      c.restore(); }
  }
  /* Área que o vento vai varrer: véu que se desfaz no alto, na altura em que o jogador fica a salvo. */
  function veu(c,left,right,y,up,strength,color) { nevoa(c,left,right,y,up,color,.3*strength,.16); }
  /* Frente do vendaval: três lâminas de ar em crescente, a mais de fora na borda exata do dano. */
  function frente(c,x,y,up,dir,half,t,strength,[body,light]) {
    const g=c.createLinearGradient(x-dir*half,0,x+dir*half,0); g.addColorStop(0,rgba(body,0)); g.addColorStop(.8,rgba(body,.34*strength)); g.addColorStop(1,rgba(light,.5*strength));
    c.fillStyle=g; for (let j=0;j<up;j+=.5) { const v=j/up, inset=Math.pow(Math.abs(v-.42)*1.5,2)*13; const w=half*2-inset; c.globalAlpha=.9-v*.6; c.fillRect(h(dir>0?x-half:x+half-w),h(y-j-.5),h(w),.5); } c.globalAlpha=1;
    for (let k=0;k<3;k++) { const beat=still.matches?0:Math.sin(t*.35+k*2.1)*1.5, e=x+dir*(half-k*9+beat*(k?1:.3)), top=y-up*(.96-k*.1), low=y-1-k*2; stroke(c,[e-dir*(13+k*2),top,e+dir*(9-k),y-up*.45,e-dir*(12+k*3),low],3.4-k*.8,k?body:light,'#fffbe6',strength*(1-k*.24)); }
    for (let i=0;i<10;i++) { const a=(i*.31+(still.matches?.4:t*.045))%1; c.globalAlpha=Math.sin(a*Math.PI)*strength; c.fillStyle=i%3?body:light; dot(c,x+dir*(half-6-a*42),y-1-Math.sin(a*2.6)*(7+i%4*4),i%2?1:1.5,1); } c.globalAlpha=1;
  }
  /* Areias no fim: os grãos deixam o chão e sobem em hélice pelo vidro, cada vez mais rápido. rush 0..1 */
  function areias(c,x,y,r,up,t,rush) {
    c.save(); const pulse=.5+.5*Math.sin(t*(.12+rush*.2)), g=c.createRadialGradient(x,y-up*.45,2,x,y-up*.45,r*1.25);
    g.addColorStop(0,rgba('#ffe7a6',.20+.16*pulse+rush*.12)); g.addColorStop(.5,rgba('#b678ea',.13+rush*.1)); g.addColorStop(1,rgba('#b678ea',0)); c.globalCompositeOperation='lighter'; c.fillStyle=g; c.fillRect(x-r*1.3,y-up-r*.6,r*2.6,up+r); c.globalCompositeOperation='source-over';
    for (let i=0;i<46;i++) { const speed=.0052+(i%5)*.0011+rush*.006, u=(i*.618+(still.matches?0:t*speed))%1, a=i*2.4+u*7.5, wide=r*(1-.45*Math.sin(u*Math.PI)), depth=Math.sin(a), alpha=Math.sin(u*Math.PI)*(depth>0?1:.42);
      for (let k=0;k<4;k++) { const b=a-k*.055, v=u-k*.006; c.fillStyle=rgba(k?(i%3?'#d59bf2':'#e8b45e'):'#fff3c8',alpha*(1-k*.24)); dot(c,x+Math.cos(b)*wide,y-v*up+Math.sin(b)*5,k?.5:1,k?.5:1); } }
    c.restore();
  }
  function mostrador(c,x,y,r,color,light) { ring(c,x,y,r,r,rgba(INK,.8),null,2); ring(c,x,y,r,r,color,null,1); ring(c,x,y,r-3,r-3,rgba(light,.55),k=>(k*60)%1<.5); }
  window.FFAvisos = {mostrador,chao,mira,barra,choque,facho,sopro,veu,frente,areias,stroke,TONES};
})();
