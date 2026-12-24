/* Avisos de batalha: uma só linguagem para todos os golpes dos guardiões.
   Tudo é traço liso, na mesma camada dos outros efeitos (FFVfx.liso), por cima da cena:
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
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), ease = t => t*t*(3-2*t), TAU = Math.PI*2;
  const rgba = (hex,a) => hex + Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
  const liso = draw => (c,...a) => window.FFVfx.liso(c,s => draw(s,...a));
  const dot = (c,x,y,w=.5,t=w) => { c.beginPath(); c.ellipse(x,y,w*.6,t*.6,0,0,TAU); c.fill(); };
  const poly = (c,pts,color) => { c.fillStyle=color; c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p)); c.closePath(); c.fill(); };

  // elipse; keep(k) diz se aquele trecho aparece, k = 0..1 ao redor
  function ring(c,x,y,rx,ry,color,keep,size=.5) {
    c.strokeStyle=color; c.lineWidth=size; c.lineCap='round'; c.beginPath();
    if (!keep) c.ellipse(x,y,rx,ry,0,0,TAU);
    else { const n=180; let on=null; for (let i=0;i<=n;i++) { const k=i/n, yes=i<n&&keep(k); if (yes&&on===null) on=k; if (!yes&&on!==null) { c.moveTo(x+Math.cos(on*TAU)*rx,y+Math.sin(on*TAU)*ry); c.ellipse(x,y,rx,ry,0,on*TAU,k*TAU); on=null; } } }
    c.stroke();
  }
  function gem(c,x,y,r,[dark,body,light]) { // losango lapidado
    const R=r+1; poly(c,[[x,y-R],[x+R,y],[x,y+R],[x-R,y]],rgba(body,.45)); poly(c,[[x,y-r],[x,y],[x-r,y]],light); poly(c,[[x,y-r],[x+r,y],[x,y]],body); poly(c,[[x-r,y],[x,y],[x,y+r]],body); poly(c,[[x,y],[x+r,y],[x,y+r]],dark);
  }
  // pincelada: afina nas duas pontas, com um fio de luz por dentro. pts = [x0,y0, cx,cy, x1,y1]
  function stroke(c,pts,thick,body,light,alpha=1) {
    const [x0,y0,cx,cy,x1,y1]=pts, n=16; c.save(); c.globalAlpha*=alpha;
    for (const [col,k,lift] of [[body,1,0],[light,.42,-.12]]) { const up=[], low=[];
      for (let i=0;i<=n;i++) { const u=i/n, v=1-u, w=Math.sin(Math.PI*Math.pow(u,.72))*thick*k*.5, X=v*v*x0+2*v*u*cx+u*u*x1, Y=v*v*y0+2*v*u*cy+u*u*y1+lift*thick, dx=v*(cx-x0)+u*(x1-cx), dy=v*(cy-y0)+u*(y1-cy), m=Math.hypot(dx,dy)||1; up.push([X-dy/m*w,Y+dx/m*w]); low.unshift([X+dy/m*w,Y-dx/m*w]); }
      poly(c,[...up,...low],col); }
    c.restore();
  }

  // luz rente ao chão que se desfaz para cima e para os lados: nunca um retângulo
  function nevoa(c,left,right,y,up,color,alpha,edge) {
    const g=c.createLinearGradient(left,0,right,0); g.addColorStop(0,rgba(color,0)); g.addColorStop(edge*.5,rgba(color,alpha*.5)); g.addColorStop(edge,rgba(color,alpha)); g.addColorStop(1-edge,rgba(color,alpha)); g.addColorStop(1-edge*.5,rgba(color,alpha*.5)); g.addColorStop(1,rgba(color,0));
    c.save(); c.fillStyle=g; const base=c.globalAlpha, step=up>30?1:.5; for (let j=0;j<up;j+=step) { c.globalAlpha=base*Math.pow(1-j/up,1.5); c.fillRect(left,y-j-step,right-left,step); } c.restore();
  }

  const chao = liso((c,x,y,width,t,kind,hot,progress) => {
    const T=TONES[kind]||TONES[0], rx=width/2, ry=clamp(width*.085,3,6), p=clamp(progress??(hot?.92:.45),0,1), q=ease(p), cy=y-1;
    c.save();
    // coluna de luz que sobe do piso; as bordas marcam onde termina o perigo
    const tall=9+q*13; nevoa(c,x-rx,x+rx,y,tall,T[1],.2+q*.26,Math.min(.3,10/width));
    for (const s of [-1,1]) { const g=c.createLinearGradient(0,y,0,y-tall); g.addColorStop(0,rgba(T[2],.35+q*.5)); g.addColorStop(1,rgba(T[2],0)); poly(c,[[x+s*rx-.45,y],[x+s*rx+.45,y],[x+s*rx,y-tall]],g); }
    // poça de luz no piso, que enche das pontas para o meio
    c.save(); c.beginPath(); c.rect(x-rx-2,y-ry-3,width+4,ry+4.5); c.clip();
    c.beginPath(); c.ellipse(x,cy,rx,ry,0,0,TAU); c.fillStyle=rgba(T[0],.42); c.fill();
    c.beginPath(); c.ellipse(x,cy,rx,ry,0,0,TAU); if (q<1) c.ellipse(x,cy,rx*(1-q),ry,0,0,TAU); c.fillStyle=rgba(T[1],.34+q*.3); c.fill('evenodd');
    ring(c,x,cy,rx,ry,rgba(T[2],.55+q*.45),k=>hot||((k*Math.max(8,Math.round(width/7))+(still.matches?0:t*.02))%1)<.62,.6);
    c.restore();
    if (hot) { const f=still.matches?1:.7+.3*Math.sin(t*.9); stroke(c,[x-rx+1,y-.3,x,y-.3,x+rx-1,y-.3],1.1,rgba(T[2],.85*f),'#fffbe6'); stroke(c,[x-rx+2,y-1.2,x,y-1.2,x+rx-2,y-1.2],2,rgba(T[2],.3*f),rgba(T[2],.2*f)); }
    else for (const s of [-1,1]) { c.fillStyle=T[2]; dot(c,x+s*rx*(1-q),cy,1); }                                                               // as duas frentes de luz
    // fagulhas que sobem devagar
    if (!still.matches) for (let i=0;i<Math.min(9,width/8);i++) { const a=(t*(.6+i%3*.2)+i*23)%34/34, X=x+((i*.618)%1-.5)*width*.9; c.globalAlpha=Math.sin(a*Math.PI)*(.4+q*.6); c.fillStyle=i%3?T[1]:T[2]; dot(c,X,y-2-a*tall*1.3,.5,i%2?1.3:.5); }
    c.restore();
    for (const s of [-1,1]) gem(c,x+s*rx,y-1,hot?2:1.5,T);
  });

  const mira = liso((c,x,y,t,color='#ffda88',radius=12) => {
    const r=radius+(still.matches?0:Math.sin(t*.12)*1.2), tone=['#7a4a22',color,'#fffbe6'], some=k=>{const u=(k*4+.5)%1;return u>.2&&u<.8;};
    ring(c,x,y,r,r,rgba(color,.28),some,2.4); ring(c,x,y,r,r,rgba(color,.95),some,.6);
    const len=clamp(r*.42,2.5,6);
    for (let q=0;q<4;q++) { c.save(); c.translate(x,y); c.rotate(q*Math.PI/2); c.translate(0,-(r-2.5)); // ponta de lança virada para o centro
      const w=1.7, m=-len*.3; poly(c,[[0,.9],[w+.8,m],[0,-len-1],[-w-.8,m]],rgba(color,.4)); poly(c,[[0,0],[-w,m],[0,-len]],tone[2]); poly(c,[[0,0],[w,m],[0,-len]],tone[1]); poly(c,[[w*.45,m*.8],[w,m],[0,-len]],tone[0]); c.restore(); }
  });

  const barra = liso((c,x,y,width,fraction,color) => {
    const f=clamp(fraction,0,1), w=width*f; x=Math.round(x*2)/2; y=Math.round(y*2)/2;
    const cap=(grow,col)=>{ c.fillStyle=col; c.beginPath(); c.roundRect(x-grow,y-grow,width+grow*2,2+grow*2,1+grow); c.fill(); };
    cap(1.1,INK); cap(.6,'#8a6432'); cap(.1,'#3a2450');
    c.save(); c.beginPath(); c.roundRect(x,y,width,2,1); c.clip(); c.fillStyle=color; c.fillRect(x,y,w,2); c.fillStyle='rgba(255,255,255,.5)'; c.fillRect(x,y+.2,w,.5); c.fillStyle='rgba(20,8,34,.3)'; c.fillRect(x,y+1.5,w,.5); if (f>0&&f<1) { c.fillStyle='#fffbe6'; c.fillRect(x+w-.5,y,.5,2); } c.restore();
  });

  const choque = liso((c,x,y,r,t,alpha=1,kind=2) => {
    const T=TONES[kind]; c.globalAlpha*=clamp(alpha,0,1);
    ring(c,x,y,r,r*.3,T[2],k=>k>.02&&((k*9)%1)<.86,1.1); ring(c,x,y,r*.78,r*.23,T[1],k=>((k*7+.3)%1)<.6,.7);
    for (let i=0;i<8;i++) { const a=i*.785+.3, d=r*(.9+.25*(i%3)), up=Math.sin(clamp(1-alpha,0,1)*Math.PI)*(5+i%3*3); c.fillStyle=i%2?T[1]:T[2]; dot(c,x+Math.cos(a)*d,y+Math.sin(a)*d*.3-up,1); }
  });

  const facho = liso((c,x0,y0,x1,y1,color,charge,t) => { // charge 0..1
    const len=Math.hypot(x1-x0,y1-y0), q=ease(clamp(charge,0,1)); if (len<=16) return;
    c.translate(x0,y0); c.rotate(Math.atan2(y1-y0,x1-x0)); const w=.5+q*.5, linha=(col,a,wide)=>{ const g=c.createLinearGradient(16,0,len,0); g.addColorStop(0,rgba(col,0)); g.addColorStop(Math.min(.5,14/(len-16)),rgba(col,a)); g.addColorStop(.75,rgba(col,a*.45)); g.addColorStop(1,rgba(col,0)); c.fillStyle=g; c.fillRect(16,-wide/2,len-16,wide); };
    linha(color,.22,w+2); linha(color,.4+q*.6,w);
    if (!still.matches) for (let d=(t*5)%64;d<len;d+=64) if (d>20) stroke(c,[d-16,0,d-5,0,d+4,0],w*1.8,color,'#fffbe6',(1-d/len)**.6); // brilho corrente
  });

  /* Rajada parada no lugar: pinceladas que correm na direção do golpe, dentro de [left,right], com altura total up. */
  const sopro = liso((c,left,right,y,up,dir,t,strength,[body,light],count=9) => {
    if (right-left<8||strength<=0) return; const span=right-left+120; c.beginPath(); c.rect(left,y-up,right-left,up); c.clip();
    for (let i=0;i<count;i++) { const speed=2.1+(i*.37)%1*2.2, len=34+(i*29)%46, u=((i*137+(still.matches?0:t*speed))%span)-60, head=dir>0?left+u:right-u, tail=head-dir*len, lane=(i*.618+.13)%1, Y=y-3-lane*(up-7), bend=(i%2?-1:1)*(2+i%3*1.6);
      const edge=Math.min(1,Math.max(0,Math.min(head,tail)-left+len)/len,Math.max(0,right-Math.max(head,tail)+len)/len); if (edge<=0) continue;
      stroke(c,[tail,Y+bend,(head+tail)/2,Y-bend*1.6,head,Y+bend*.3],1.3+(i%3)*.5,body,light,strength*edge*(.5+.4*(1-lane)));
      if (i%3===0) { const r=4+i%2*1.5; stroke(c,[head-dir*2,Y+bend*.3,head+dir*r,Y-r*.2,head+dir*r*.2,Y-r],1.1,body,light,strength*edge*.8); } } // voluta na ponta
  });
  /* Área que o vento vai varrer: véu que se desfaz no alto, na altura em que o jogador fica a salvo. */
  const veu = liso((c,left,right,y,up,strength,color) => nevoa(c,left,right,y,up,color,.3*strength,.16));
  /* Frente do vendaval: três lâminas de ar em crescente, a mais de fora na borda exata do dano. */
  const frente = liso((c,x,y,up,dir,half,t,strength,[body,light]) => {
    const g=c.createLinearGradient(x-dir*half,0,x+dir*half,0), base=c.globalAlpha; g.addColorStop(0,rgba(body,0)); g.addColorStop(.8,rgba(body,.34*strength)); g.addColorStop(1,rgba(light,.5*strength));
    c.fillStyle=g; for (let j=0;j<up;j+=.5) { const v=j/up, inset=Math.pow(Math.abs(v-.42)*1.5,2)*13, w=half*2-inset; c.globalAlpha=base*(.9-v*.6); c.fillRect(dir>0?x-half:x+half-w,y-j-.5,w,.5); } c.globalAlpha=base;
    for (let k=0;k<3;k++) { const beat=still.matches?0:Math.sin(t*.35+k*2.1)*1.5, e=x+dir*(half-k*9+beat*(k?1:.3)), top=y-up*(.96-k*.1), low=y-1-k*2; stroke(c,[e-dir*(13+k*2),top,e+dir*(9-k),y-up*.45,e-dir*(12+k*3),low],3.4-k*.8,k?body:light,'#fffbe6',strength*(1-k*.24)); }
    for (let i=0;i<10;i++) { const a=(i*.31+(still.matches?.4:t*.045))%1; c.globalAlpha=base*Math.sin(a*Math.PI)*strength; c.fillStyle=i%3?body:light; dot(c,x+dir*(half-6-a*42),y-1-Math.sin(a*2.6)*(7+i%4*4),i%2?1:1.5,1); }
  });
  /* Areias no fim: os grãos deixam o chão e sobem em hélice pelo vidro, cada vez mais rápido. rush 0..1 */
  const areias = liso((c,x,y,r,up,t,rush) => {
    const pulse=.5+.5*Math.sin(t*(.12+rush*.2)), g=c.createRadialGradient(x,y-up*.45,2,x,y-up*.45,r*1.25);
    g.addColorStop(0,rgba('#ffe7a6',.20+.16*pulse+rush*.12)); g.addColorStop(.5,rgba('#b678ea',.13+rush*.1)); g.addColorStop(1,rgba('#b678ea',0)); c.globalCompositeOperation='lighter'; c.fillStyle=g; c.fillRect(x-r*1.3,y-up-r*.6,r*2.6,up+r); c.globalCompositeOperation='source-over';
    const base=c.globalAlpha;
    for (let i=0;i<46;i++) { const speed=.0052+(i%5)*.0011+rush*.006, u=(i*.618+(still.matches?0:t*speed))%1, a=i*2.4+u*7.5, wide=r*(1-.45*Math.sin(u*Math.PI)), depth=Math.sin(a), alpha=Math.sin(u*Math.PI)*(depth>0?1:.42);
      const em=k=>{const b=a-k*.055,v=u-k*.006;return [x+Math.cos(b)*wide,y-v*up+Math.sin(b)*5];}, [hx,hy]=em(0), [mx,my]=em(2), [ex,ey]=em(5.5);
      stroke(c,[ex,ey,mx,my,hx,hy],1.5,i%3?'#d59bf2':'#e8b45e','#fff3c8',alpha); c.globalAlpha=base*alpha; c.fillStyle='#fff3c8'; dot(c,hx,hy,.55); c.globalAlpha=base; }
  });
  const mostrador = liso((c,x,y,r,color,light) => { ring(c,x,y,r,r,rgba(color,.3),null,2.6); ring(c,x,y,r,r,color,null,1); ring(c,x,y,r-3,r-3,rgba(light,.55),k=>(k*60)%1<.5); });
  window.FFAvisos = {mostrador,chao,mira,barra,choque,facho,sopro,veu,frente,areias,stroke,TONES};
})();
