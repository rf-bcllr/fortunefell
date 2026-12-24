/* Avisos de batalha: uma só linguagem para todos os golpes dos guardiões.
   Tudo é traço liso, na mesma camada dos outros efeitos (FFVfx.liso), por cima da cena:
   Toda a família nasce da mira: arcos finos, quatro vãos e setas de um traço só. Dourado = acerte aqui; rubro = saia daí.
   - chao:    o aro deitado no piso que vai ser atingido; um segundo aro cresce do centro e o golpe sai quando os dois se encontram
   - cerco:   aro rubro que se fecha em torno de quem está prestes a atacar
   - mira:    quatro pontas de lança douradas em torno do ponto que recebe a flecha
   - facho:   linha de tiro, com um brilho que corre na direção do disparo
   - trilha:  por onde o golpe vai passar: só setas, que se acendem uma a uma; com a última acesa, o golpe sai
   - queda:   o lugar onde um raio vai cair: aro no piso e uma ponta que desce até ele
   - choque:  onda rasa que se abre no chão onde o golpe caiu
   - barra:   vida de uma parte do guardião */
(() => {
  const INK = '#1d1230', still = matchMedia('(prefers-reduced-motion: reduce)');
  // [sombra, corpo, luz] por origem do golpe: areia do tempo, floresta, correntes do fardo. Vermelho = saia daí; dourado (mira) = acerte aqui
  const TONES = [['#4a2272','#f2ae4a','#fff0c0'], ['#7c0d24','#ff4b47','#ffeadd'], ['#7c0d24','#ff4b47','#ffeadd'], ['#27408f','#8dbdff','#f6fbff']]; // 3 = raio
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), ease = t => t*t*(3-2*t), TAU = Math.PI*2;
  const rgba = (hex,a) => hex + Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
  const liso = draw => (c,...a) => window.FFVfx.liso(c,s => draw(s,...a));
  const noChao = draw => (c,...a) => window.FFVfx.liso(window.FFVfx.sob(c),s => draw(s,...a)); // deitado no piso: atrás dos personagens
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

  // ponta de lança lapidada: a ponta fica em (x,y) e olha para rot
  function lanca(c,x,y,rot,len,w,[dark,body,light],a=1) {
    c.save(); c.globalAlpha*=a; c.translate(x,y); c.rotate(rot); const m=-len*.36;
    poly(c,[[1.1,0],[m,w+.9],[-len-1.4,0],[m,-w-.9]],rgba(body,.34)); poly(c,[[0,0],[m,-w],[-len,0]],light); poly(c,[[0,0],[m,w],[-len,0]],body); poly(c,[[m*.9,w*.42],[m,w],[-len,0]],dark); c.restore();
  }
  // seta: um V de traço fino, cor única; o vértice fica em (x,y). A sombra leve só garante a leitura sobre fundo claro
  function seta(c,x,y,rot,l,[dark,,light],a=1) {
    c.save(); c.globalAlpha*=a; c.translate(x,y); c.rotate(rot); c.lineCap=c.lineJoin='round'; const w=l*.4, r=l*.68;
    for (const [col,esp] of [[rgba(dark,.5),2.1],[light,1]]) { c.strokeStyle=col; c.lineWidth=esp; c.beginPath(); c.moveTo(-r,-w); c.lineTo(0,0); c.lineTo(-r,w); c.stroke(); }
    c.restore();
  }
  // arco que afina nas duas pontas (elipse), de a0 a a1
  function arco(c,x,y,rx,ry,a0,a1,w,color) {
    const n=Math.max(8,Math.ceil(Math.abs(a1-a0)*9)), out=[], inn=[];
    for (let i=0;i<=n;i++) { const u=i/n, a=a0+(a1-a0)*u, k=w*.5*Math.pow(Math.sin(Math.PI*clamp(u,.001,.999)),.45), X=Math.cos(a), Y=Math.sin(a), m=Math.hypot(X/rx,Y/ry)||1, nx=X/rx/m, ny=Y/ry/m; out.push([x+X*rx+nx*k,y+Y*ry+ny*k]); inn.unshift([x+X*rx-nx*k,y+Y*ry-ny*k]); }
    poly(c,[...out,...inn],color);
  }
  const quatro=(c,x,y,rx,ry,vao,w,color)=>{ for (let q=0;q<4;q++) arco(c,x,y,rx,ry,q*Math.PI/2+vao,(q+1)*Math.PI/2-vao,w,color); };
  // luz que nasce no aro e morre no centro
  function poca(c,x,y,rx,ry,color,a) { c.save(); c.translate(x,y); c.scale(1,ry/rx); const g=c.createRadialGradient(0,0,0,0,0,rx); g.addColorStop(0,rgba(color,a*.25)); g.addColorStop(.62,rgba(color,a*.5)); g.addColorStop(.95,rgba(color,a)); g.addColorStop(1,rgba(color,0)); c.fillStyle=g; c.beginPath(); c.arc(0,0,rx,0,TAU); c.fill(); c.restore(); }

  function piso(c,x,y,width,t,T,hot,p) {
    const rx=width/2, ry=clamp(width*.12,3.4,7.5), cy=y-ry*.45, q=ease(p), bate=still.matches?1:hot?.72+.28*Math.sin(t*.8):1, chega=ease(clamp(p*5,0,1));
    c.save(); c.globalAlpha*=chega;
    poca(c,x,cy,rx,ry,T[0],.3); poca(c,x,cy,rx,ry,T[1],.1+q*.26);
    quatro(c,x,cy,rx,ry,.17,3,rgba(T[1],.2+q*.16)); quatro(c,x,cy,rx,ry,.17,hot?1.7:1.25,hot?rgba(T[2],bate):T[1]);
    const k=.16+.84*q; if (k<.985) { quatro(c,x,cy,rx*k,ry*k,.1,.75,rgba(T[2],.5+q*.5)); }                 // o aro que cresce até encontrar o outro
    const len=clamp(rx*.3,4,8.5), w=clamp(len*.2,.9,1.55), recuo=(1-chega)*6+(still.matches?0:Math.sin(t*.12)*.5);
    for (const lado of [0,Math.PI]) lanca(c,x+Math.cos(lado)*(rx-len*.42+recuo),cy,lado+Math.PI,len*.8,w*.8,[T[2],T[2],T[2]]);
    if (hot) { c.globalCompositeOperation='lighter'; for (const s of [-1,1]) { const g=c.createLinearGradient(0,cy,0,cy-13); g.addColorStop(0,rgba(T[1],.75*bate)); g.addColorStop(1,rgba(T[1],0)); poly(c,[[x+s*rx-1,cy],[x+s*rx+1,cy],[x+s*rx,cy-13]],g); } }
    c.restore();
  }
  const chao = noChao((c,x,y,width,t,kind,hot,progress) => piso(c,x,y,width,t,TONES[kind]||TONES[0],hot,clamp(progress??(hot?.92:.45),0,1)));

  // aro de quem vai atacar: fecha-se sobre a máscara; as setas apontam para dentro
  const cerco = liso((c,x,y,r,t,charge,kind=1) => {
    const T=TONES[kind], q=ease(clamp(charge,0,1)), R=r+(1-q)*9, gira=still.matches?0:(1-q)*.8; c.save(); c.translate(x,y); c.rotate(gira); c.globalAlpha*=clamp(charge*5,0,1);
    quatro(c,0,0,R,R,.2,3.2,rgba(T[1],.22+q*.12)); quatro(c,0,0,R,R,.2,.95,T[1]);
    for (let i=0;i<4;i++) { const a0=i*Math.PI/2+.2, a1=(i+1)*Math.PI/2-.2; if (q>.04) arco(c,0,0,R-2.6,R-2.6,a0,a0+(a1-a0)*q,.8,T[2]); seta(c,Math.cos(i*Math.PI/2)*(R-2),Math.sin(i*Math.PI/2)*(R-2),i*Math.PI/2+Math.PI,5,T); }
    c.restore();
  });

  // onde o raio vai cair
  const quedaChao = noChao((c,x,y,width,t,p) => piso(c,x,y,width,t,TONES[3],p>.8,p));
  const queda = (c,x,y,width,t,charge) => { quedaChao(c,x,y,width,t,clamp(charge,0,1)); quedaPonta(c,x,y,t,charge); };
  const quedaPonta = liso((c,x,y,t,charge) => {
    const T=TONES[3], p=clamp(charge,0,1), q=ease(p);
    const alto=30-22*q, tip=y-alto, g=c.createLinearGradient(0,tip-34,0,tip); g.addColorStop(0,rgba(T[1],0)); g.addColorStop(1,rgba(T[2],.85)); c.globalAlpha*=clamp(p*6,0,1);
    poly(c,[[x,tip-34],[x+.75,tip-7],[x-.75,tip-7]],g); seta(c,x,tip,Math.PI/2,8,T);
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
    const T=TONES[kind], a=clamp(alpha,0,1); c.globalAlpha*=a;
    quatro(c,x,y,r,r*.3,.12,3.4*a+.6,rgba(T[1],.35)); quatro(c,x,y,r,r*.3,.12,1.5*a+.3,T[2]); quatro(c,x,y,r*.74,r*.22,.3,.8,T[1]);
    for (const s of [0,Math.PI]) lanca(c,x+Math.cos(s)*(r+3),y,s,5+3*a,1.2,T);
  });

  const facho = liso((c,x0,y0,x1,y1,color,charge,t) => caminho(c,x0,y0,x1,y1,5,charge,t,0,['#27408f',color,'#fffbe6']));

  /* Caminho do golpe: só setas. Uma fila de pontas lapidadas no rumo do golpe; elas se acendem uma a uma da origem ao fim, e com a última acesa ele sai.
     arco = altura da curva do bote. O tamanho das pontas acompanha a largura do golpe. */
  function caminho(c,x0,y0,x1,y1,wide,charge,t,curva,T,inteiro=false) { // inteiro: a última seta encosta no fim do dano
    const p=clamp(charge,0,1), len=Math.hypot(x1-x0,y1-y0)||1, at=u=>[x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*Math.PI)*curva], dir=u=>{const a=at(Math.max(0,u-.02)),b=at(Math.min(1,u+.02));return Math.atan2(b[1]-a[1],b[0]-a[0]);};
    const tam=clamp(wide*.55,6.5,9), ini=Math.min(.4,30/len), fim=inteiro?1:1-Math.min(.3,(len>90?22:6)/len), n=Math.max(2,Math.round(len*(fim-ini)/(tam*2))), frente=p*1.12*n, hot=p>.86&&!still.matches?.8+.2*Math.sin(t*.9):1;
    c.save();
    for (let i=0;i<n;i++) {
      const u=ini+(fim-ini)*(inteiro?(i+1)/n-tam*.5/len:(i+.6)/n), [X,Y]=at(u), r=dir(u), aceso=ease(clamp(frente-i,0,1)), pulo=Math.max(0,1-Math.abs(frente-i-.8)), k=.72+.28*(i+1)/n, l=tam*k*(.82+.18*aceso+.22*pulo), a=ease(clamp(p*7-i/n*2,0,1));
      if (aceso<1) seta(c,X+Math.cos(r)*l*.5,Y+Math.sin(r)*l*.5,r,l,[T[0],T[1],T[1]],a*.5*(1-aceso));
      if (aceso>0) seta(c,X+Math.cos(r)*l*.5,Y+Math.sin(r)*l*.5,r,l,T,a*aceso*hot);
    }
    c.restore();
  }
  const rumo = (c,x0,y0,x1,y1,wide,charge,t,curva=0,kind=2) => caminho(c,x0,y0,x1,y1,wide,charge,t,curva,TONES[kind]), trilha = liso(rumo), rasteira = noChao((c,x0,y0,x1,y1,wide,charge,t) => caminho(c,x0,y0,x1,y1,wide,charge,t,0,TONES[2],true)); // rasteira = setas no piso, atrás dos personagens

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
  window.FFAvisos = {mostrador,cerco,queda,chao,mira,barra,choque,facho,trilha,rasteira,frente,areias,stroke,TONES};
})();
