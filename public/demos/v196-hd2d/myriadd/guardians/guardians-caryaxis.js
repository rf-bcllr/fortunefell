(() => {
  'use strict';
  const directory = new URL('.', document.currentScript.src);
  const images = {};
  const load = names => names.forEach(name => {
    const img = new Image();
    const url = new URL(name + '.webp', directory);
    if(name==='atlas-core-singularity'||name==='atlas-dark-core') url.searchParams.set('v','166-indigo');
    if(name==='cary-broken') url.searchParams.set('v','138');
    if(name==='gravity-fx') url.searchParams.set('v','147');
    img.src = url;
    images[name] = img;
  });
  const ready = img => img?.complete && img.naturalWidth;
  const limit = (value, min, max) => Math.min(max, Math.max(min, value));
  const mix = (from, to, t) => from + (to-from)*t;
  const ease = t => t*t*(3-2*t);
  const near = (a,x,y,rx,ry=rx) => Math.abs(a.x-x)<rx && Math.abs(a.y-y)<ry;
  const lavender = ['#553b7b','#af75e7','#f5bcff','#fff1ff'];
  const gold = ['#694532','#c67a39','#ffcc74','#fff4ae'];
  const tune = {
    g: {name:'Caryaxis', title:['A Roda do Tempo','The Wheel of Time'], height:211, life:[11.5,10.35,11.5], supportHP:[3.45,4.6,3.45], sand:[470,425,380], rebuild:126, stasis:180, coreHP:8, coreDamage:1},
    i: {name:'Jörmadhra', title:['A Serpente do Mundo','The World Serpent'], height:195, life:[3.45,4.6,3.45,4.6,3.45], central:174, rotate:45, warning:48, lunge:32},
    e: {name:'Nwyasách', title:['O Atlas das Nuvens','The Cloud Atlas'], height:219, maxHp:96, arrowDamage:3, warning:[60,54,38], clampHP:3, plateWindow:420}
  };
  const wheelNames = ['2x/fortune-wheel-0','2x/fortune-wheel-1','2x/fortune-wheel-2'];
  const shared = ['guardian-cores','guardian-shards'];
  const imgNames = {
    g:['base','crown','past','past-front','present','present-side','future','future-front','cary-cap','cary-plinth','cary-cradle','glass-empty','cary-fill','cary-stream','cary-broken'],
    i:['hydra','hydra-motion','dwynara','dvernara','aelvara','fiadhra','morghara','jor-neck'],
    e:['atlas','atlas-open','atlas-dark-core','atlas-core-singularity','chain','atlas-fissure','atlas-anchor']
  };
  const cueIndex={"stoneTurn":[0.0,0.8],"stoneLock":[0.85,0.25],"glassTurn":[1.15,0.89],"sandWarn":[2.09,0.32],"sandFall":[2.46,0.49],"woodTravel":[3.0,0.25],"maskLock":[3.3,0.25],"maskWarn":[3.6,0.43],"maskLunge":[4.08,0.33],"maskShot":[4.46,0.29],"maskBreak":[4.8,0.5],"chainLift":[5.35,0.55],"chainSweep":[5.95,0.51],"chainFall":[6.51,0.6],"gravityWarn":[7.16,0.66],"armorOpen":[7.87,0.49],"kingStep":[8.41,0.24],"kingJump":[8.7,0.33],"kingLand":[9.08,0.56],"kingStrike":[9.69,0.38],"claspBreak":[10.12,0.44]};
  let foleyData, foleyBuffer, foleyDecode;
  function prepareFoley(sound) {
    if(!foleyData) {
      foleyData=fetch(new URL('boss-foley.ogg',directory)).then(response=>{
        if(!response.ok) throw new Error('Guardian audio unavailable');
        return response.arrayBuffer();
      }).catch(()=>null);
    }
    if(sound?.ctx && !foleyDecode) {
      foleyDecode=foleyData.then(data=>data&&sound.ctx.decodeAudioData(data.slice(0)))
        .then(buffer=>{foleyBuffer=buffer;}).catch(()=>{});
    }
  }
  function playCue(api,key,position,fallback) {
    const {Snd,G}=api;
    if(!G.opts.sound || !Snd.ctx || Snd.ctx.state!=='running') return false;
    prepareFoley(Snd);
    if(!foleyBuffer) {
      if(fallback) Snd.fx(fallback);
      return !!fallback;
    }
    const [start,duration]=cueIndex[key];
    const sample=Snd.ctx.createBufferSource();
    sample.buffer=foleyBuffer;
    const pan=Snd.ctx.createStereoPanner?.();
    if(pan) {
      pan.pan.value=limit((position-(G.cam.x+200))/275,-.65,.65);
      sample.connect(pan); pan.connect(Snd.gain);
      sample.onended=()=>{sample.disconnect();pan.disconnect();};
    } else sample.connect(Snd.gain);
    sample.start(0,start,duration);
    return true;
  }
  load([...wheelNames]);
  let glassDraw, loadingGlass, glassGeneration=0;
  function initGlass() {
    if (loadingGlass) return;
    const generation=glassGeneration;
    loadingGlass = import(new URL('hourglass.js?v=135',directory)).then(mod=>{
      if(generation===glassGeneration) glassDraw=mod.makeHourglass();
    }).catch(()=>{ if(generation===glassGeneration) glassDraw=null; });
  }
  let caryPreview, caryModel, caryLoad;
  function prepareCaryaxisPreview() {
    if (!caryPreview || caryLoad) return;
    const load = caryPreview();
    caryLoad = load;
    load.then(model=>{
      if (caryLoad===load) caryModel=model;
      else model?.dispose();
    }).catch(()=>{});
  }
  function paintCaryaxis(ctx,data) {
    prepareCaryaxisPreview();
    if (!caryModel) return false;
    try {
      if (caryModel.draw(ctx,data)) return true;
    } catch {
      // Retain the original sprite if the render target fails or loses its context.
    }
    caryModel.dispose();
    caryModel=null;
    return false;
  }
  let jormadhraFactory, jormadhraModel, jormadhraLoad;
  function paintJormadhra(ctx,pose) {
    if(jormadhraFactory && !jormadhraLoad){
      const pending=jormadhraFactory();
      jormadhraLoad=pending;
      pending.then(model=>{
        if(jormadhraLoad===pending) jormadhraModel=model;
        else model?.dispose();
      }).catch(()=>{});
    }
    if(!jormadhraModel) return false;
    try {
      if(jormadhraModel.draw(ctx,pose)) return true;
    } catch {
      // Keep the arena playable after a graphics context loss.
    }
    jormadhraModel.dispose();
    jormadhraModel=null;
    return false;
  }


  // Each original texel provides four samples. Reconstruct diagonal runs by
  // comparing the adjacent colours, preserving single-pixel glints and ink.
  const highDetail=new WeakMap();
  function detailArt(art) {
    if(highDetail.has(art)) return highDetail.get(art);
    const w=art.width,h=art.height;
    const canvas=document.createElement('canvas');
    canvas.width=w*2;canvas.height=h*2;
    const pen=canvas.getContext('2d',{willReadFrequently:true});
    pen.drawImage(art,0,0);
    const src=pen.getImageData(0,0,w,h).data;
    const image=pen.createImageData(w*2,h*2), out=image.data;
    function delta(a,b) {
      return Math.abs(src[a]-src[b])+2*Math.abs(src[a+1]-src[b+1])+
        Math.abs(src[a+2]-src[b+2])+Math.abs(src[a+3]-src[b+3])*2;
    }
    function corner(dst,c,a,b,oppA,oppB) {
      const da=delta(c,a), db=delta(c,b);
      const edge=da>68&&db>68&&delta(a,b)<Math.min(da,db)*.52 &&
        delta(a,oppA)>52 && delta(b,oppB)>52;
      const k=edge?.76:0;
      const alpha=src[c+3]*(1-k)+(src[a+3]+src[b+3])*.5*k;
      if(!alpha)return;
      out[dst+3]=alpha;
      // Reinforce high-contrast contour transitions using the original hue.
      for(let j=0;j<3;j++){
        const v=src[c+j];
        const flank=(src[a+j]*src[a+3]+src[b+j]*src[b+3])*.5;
        const relief=src[a+3]&&src[b+3]&&!edge
          ? limit(((src[a+j]+src[b+j])-src[oppA+j]-src[oppB+j])*.085,-12,12):0;
        out[dst+j]=((1-k)*v*src[c+3]+k*flank)/alpha+relief;
      }
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4,d=(y*2*w+x)*8;
      const l=x?i-4:i,r=x<w-1?i+4:i,u=y?i-w*4:i,b=y<h-1?i+w*4:i;
      if(!src[i+3]&&!src[u+3]&&!src[b+3])continue;
      corner(d,i,l,u,r,b);corner(d+4,i,r,u,l,b);
      corner(d+8*w,i,l,b,r,u);corner(d+8*w+4,i,r,b,l,u);
    }
    pen.putImageData(image,0,0);
    if(art.src)canvas.dataset.guardianSrc=art.src;
    highDetail.set(art,canvas);
    return canvas;
  }
  function sprite(ctx,name,x,y,w,h,alpha=1,mirror=false) {
    const a=images[name];
    if(!ready(a)) return false;
    const width=w||a.naturalWidth, height=h||a.naturalHeight;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.globalAlpha*=alpha;
    if(mirror){
      ctx.translate(Math.round(x)*2,0);
      ctx.scale(-1,1);
    }
    ctx.drawImage(detailArt(a),Math.round(x-width/2),Math.round(y-height),width,height);
    ctx.restore();
    return true;
  }
  // Luz das máscaras: o mesmo desenho da magia, na cor de cada uma.
  const tinta=color=>['#4a2416',color,'#fffbe8',color];
  function path(ctx,points,color,width) {
    ctx.lineWidth=width; ctx.strokeStyle=color; ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));
    ctx.stroke();
  }
  function rect(ctx,x,y,w,h,color) {
    ctx.fillStyle=color; ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function atlas(ctx,name,col,row,sw,sh,x,y,w=sw,h=sh) {
    const queued=images[name];
    if(!ready(queued)) return false;
    ctx.drawImage(queued,col*sw,row*sh,sw,sh,Math.round(x-w/2),Math.round(y-h/2),w,h);
    return true;
  }
  function heart(ctx,kind,t,x,y,diameter) {
    atlas(ctx,'guardian-cores',(t>>2)%8,kind,34,34,x,y,diameter,diameter);
  }
  function wheel(ctx,x,y,r,rotation,damage) {
    const col=((Math.round(rotation*48/(2*Math.PI))%48)+48)%48;
    const size=Math.round(r*138/65);
    return atlas(ctx,wheelNames[Math.min(2,Math.max(0,damage|0))],
      col%6,0,276,276,x,y,size,size);   // oito raios: os 48 passos repetem 6 quadros
  }
  function arc(ctx,x,y,rx,ry,rotation,start,end,color,width=1) {
    ctx.beginPath();
    ctx.ellipse(Math.round(x),Math.round(y),rx,ry,rotation,start,end);
    ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke();
  }
  // Avisos de golpe, miras e barras: guardians/avisos.js
  const clamp01=v=>Math.max(0,Math.min(1,v));
  const {mira:target, barra:bar, chao:floorMark, choque:sparkRing, facho, trilha, rasteira, cerco, frente, areias}=window.FFAvisos;
  let hud, hudTitle,hudCrest, hudMeta, hudTrack, hudEscape, hudEscapeFill, hudEscapeLabel, hudHint, hudSegments=[];
  let lastHUD='',trackedBoss;
  const quietHits=window.matchMedia('(prefers-reduced-motion: reduce)');
  function syncHud(game,translate,actionKey) {
    if (!hud) {
      hud=document.getElementById('guardian-hud');
      if(!hud) return;
      hudTitle=hud.querySelector('strong');
      hudCrest=hud.querySelector('.guardian-crest');
      hudMeta=hud.querySelector('.guardian-meta');
      hudTrack=hud.querySelector('.guardian-health');
      hudHint=hud.querySelector('.guardian-hint');
      hudEscape=document.getElementById('guardian-stasis');
      hudEscapeFill=hudEscape.querySelector('i');
      hudEscapeLabel=hudEscape.querySelector('span');
    }
    const b=game.ents?.find(e=>(e.guardianHeight&&e.active&&!e.done)||(e.bossPresentation&&e.kingEngaged&&!e.dead));
    const visible=!!b && game.state==='play' && !game.paint && !game.lock && !b.cavingIn?.();
    if(hud.hidden===visible) hud.hidden=!visible;
    const stasis=visible && b.kind==='g' && game.player.guardianStasis>0 ? game.player.guardianStasis : 0;
    hudEscape.hidden=!stasis;
    if(stasis){
      const stage=hud.parentElement.getBoundingClientRect();
      const view=document.getElementById('game').getBoundingClientRect();
      const x=view.left-stage.left+(game.player.x-game.cam.x)*view.width/400;
      const y=view.top-stage.top+(game.player.y-game.cam.y-60)*view.height/225;
      const margin=hudEscape.offsetWidth/2+5;
      hudEscape.style.left=limit(x,margin,stage.width-margin)+'px';
      hudEscape.style.top=Math.max(hudEscape.offsetHeight+4,y)+'px';
      const label=game.opts.assist?translate('Toque ou segure','Tap or hold'):translate('Pressione repetidamente','Press repeatedly');
      hudEscapeLabel.textContent=label+' ['+actionKey()+']';
      hudEscapeFill.style.transform='scaleX('+limit(stasis/b.spec.stasis,0,1)+')';
    }
    if(!visible) return;
    if(trackedBoss!==b){trackedBoss=b;lastHUD='';hudSegments=[];}
    const king=b.bossPresentation;
    const maskFight=b.kind==='i', nwy=b.kind==='e';
    const oneHealthBar=nwy||!!king;
    const cary=b.kind==='g'&&b.supportMax;
    const slots=cary ? [0,1,2].filter(i=>b.supportMax[i]>0) : null;
    const front=cary && !b.invert && !b.reset ? b.centerSupport() : -1;
    const values=king?[b.stage===2?Math.max(0,b.bossStatueHP-b.kingCrack):b.mhp]:
      oneHealthBar?[b.hp]:maskFight?b.masks.map(m=>m.hp):
      cary?slots.map(i=>b.supports[i]):b.spec.life.map((hp,i)=>i<b.phase?0:i>b.phase?hp:b.hp);
    const rebuilding=b.kind==='g'&&b.reset>0;
    const guidance=b.kind==='e'?b.shotState():null;
    if(b.kind==='e'&&b.phase===1){
      hudHint.style.setProperty('--fissure-left',b.plateReveal/b.spec.plateWindow);
    }
    const notice=nwy&&b.notice&&game.playFrames<b.notice.until?b.notice.type:'';
    const key=[notice,b.kind,game.lang,b.stage,b.phase,b.center,front,...values,stasis,game.opts.assist,rebuilding,b.collapseFinal,guidance].join('/');
    if(lastHUD===key) return;
    lastHUD=key;
    hud.dataset.realm=b.kind;
    const crest={g:'k_gilead',i:'k_iomadh',e:'k_ehrein'}[b.kind]||'x_crown';
    if(hudCrest.dataset.icon!==crest){hudCrest.dataset.icon=crest;hudCrest.innerHTML=window.__ff.arcanaSvg(crest);}
    hudTitle.textContent=king?translate(...king.name):b.spec.name;
    hudMeta.textContent=cary?['I','II','III'][b.phase]:translate(...(king?.title||b.spec.title));
    const transition=notice==='open'&&guidance==='perc'?translate('Parede rompida · use Percepção no peito','Wall breached · use Perception on the chest'):
      notice==='broken'?translate('Cuidado com os abismos · acerte o buraco negro','Mind the pits · hit the black hole'):null;
    const instruction=transition?transition:guidance?{
      chains:translate('Armadura protegida · rompa as presilhas','Armor protected · break the clasps'),
      chainLeft:translate('Armadura protegida · rompa a presilha esquerda','Armor protected · break the left clasp'),
      chainRight:translate('Armadura protegida · rompa a presilha direita','Armor protected · break the right clasp'),
      perc:translate('Use Percepção no peitoral','Use Perception on the breastplate'),
      seam:translate('Flechas douradas no peito · Tempo na parede','Gold arrows at the chest · Time at the wall'),
      held:translate('Chuva suspensa · acerte a fissura no peito','Rain suspended · hit the crack in the chest'),
      gold:translate('Acerte o buraco negro com flechas douradas','Shoot the black hole with gold arrows'),
    }[guidance]:king&&b.stage===2?translate('Estátua dourada','Golden statue'):
      rebuilding?b.collapseFinal?translate('Desabando','Collapsing'):translate('Em recomposição','Reforming'):null;
    hudHint.hidden=!instruction;
    if(instruction){hudHint.textContent=instruction;hudHint.dataset.mode=guidance||'';}
    if(hudSegments.length!==values.length){
      hudSegments=values.map(()=>{
        const node=document.createElement('span');
        const fill=document.createElement('i');
        node.setAttribute('role','meter');
        node.setAttribute('aria-valuemin','0');
        const loss=document.createElement('b');
        loss.setAttribute('aria-hidden','true');
        loss.style.cssText='position:absolute;inset:0;z-index:0;background:#ffdd96;opacity:0;transform-origin:left center';
        node.append(fill,loss);
        return node;
      });
      hudTrack.replaceChildren(...hudSegments);
    }
    hudSegments.forEach((seg,i)=>{
      const max=king?(b.stage===2?b.bossStatueHP:b.bossHP):oneHealthBar?b.spec.maxHp:cary?b.supportMax[slots[i]]:b.spec.life[i];
      const hp=cary?Math.round(values[i]*1000)/1000:Math.max(0,values[i]);
      const active=oneHealthBar||(maskFight?i===b.center:cary?slots[i]===front:i===b.phase);
      const guarded=nwy&&(['chains','chainLeft','chainRight','perc'].includes(guidance));
      seg.dataset.state=hp===0?'spent':guarded?'guarded':active?'active':'ready';
      seg.setAttribute('aria-label',oneHealthBar?translate('Vida de '+hudTitle.textContent,hudTitle.textContent+' health'):
        cary?translate(['Passado','Presente','Futuro'][slots[i]],['Past','Present','Future'][slots[i]]):maskFight?translate('Máscara '+(i+1),'Mask '+(i+1)):translate('Fase '+(i+1),'Phase '+(i+1)));
      if(oneHealthBar&&guarded){
        seg.setAttribute('aria-valuetext',translate(hp+' de '+max+' PV · protegido',hp+' of '+max+' HP · protected'));
      }else seg.removeAttribute('aria-valuetext');
      const prior=Number(seg.getAttribute('aria-valuenow'));
      if(prior>hp && Number(seg.getAttribute('aria-valuemax'))===max && !quietHits.matches){
        const loss=seg.lastElementChild;
        loss.getAnimations().forEach(a=>a.cancel());
        loss.animate([
          {transform:'scaleX('+prior/max+')',opacity:1},
          {transform:'scaleX('+prior/max+')',opacity:.92,offset:.38},
          {transform:'scaleX('+hp/max+')',opacity:0}
        ],{duration:420,easing:'ease-out'});
      }
      seg.setAttribute('aria-valuenow',hp);
      seg.setAttribute('aria-valuemax',max);
      seg.firstElementChild.style.transform='scaleX('+hp/max+')';
    });

  }

  // Engraved dial. Draw at the actual scene density so even half-unit
  // strokes survive the projection. One click advances the escapement.
  // O selo do Tempo é traço fino: vai para a tela final, liso.
  function drawTimeStop(ctx,...state) { FFVfx.liso(ctx,c=>paintTimeStop(c,...state)); return true; }
  function paintTimeStop(ctx,x,y,remaining,max,tail=0,pulse=0) {
    const u=limit(1-remaining/(max||128),0,1),turn=Math.PI*2;
    const quiet=quietHits.matches, release=tail?1-tail/22:0;
    const frost=ease(limit(u*1.34,0,1)), spark=quiet?0:pulse/9;
    const r=27;
    ctx.save();ctx.filter='none';
    ctx.translate(Math.round(x),Math.round(y));
    const scale=quiet?1:tail?1+release*.2:1+.05*spark-.25*(1-ease(limit(u*12,0,1)));
    ctx.scale(scale,scale);
    const bloom=ctx.createRadialGradient(0,0,8,0,0,42+5*spark);
    bloom.addColorStop(0,'#8c6ccb00');bloom.addColorStop(.55,'#b486ff88');
    bloom.addColorStop(1,'#9966ff00');
    ctx.globalAlpha=tail?1-release:1;ctx.fillStyle=bloom;ctx.fillRect(-48,-48,96,96);
    function line(points,color,width){
      ctx.beginPath();for(const [xx,yy] of points)ctx.lineTo(xx,yy);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    function gem(x,y,w,h,color) {
      ctx.beginPath();ctx.moveTo(x,y-h);ctx.lineTo(x+w,y);ctx.lineTo(x,y+h);ctx.lineTo(x-w,y);
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    if(!tail||quiet){
      const glass=ctx.createRadialGradient(-7,-10,2,0,0,r);
      glass.addColorStop(0,'#806abea8');glass.addColorStop(.62,'#37225cc4');glass.addColorStop(1,'#180f30f0');
      ctx.beginPath();ctx.arc(0,0,r,0,turn);ctx.fillStyle=glass;ctx.fill();
      const metal=ctx.createLinearGradient(-12,-r,13,r);
      for(const [at,c] of [[0,'#fff5cc'],[.3,'#ffc573'],[.5,'#995677'],[.77,'#f2b365'],[1,'#fff3bd']])metal.addColorStop(at,c);
      const ring=(radius,color,width)=>arc(ctx,0,0,radius,radius,0,0,turn,color,width);
      ring(r,'#24162f',3);ring(r,metal,1.6);
      ring(25.5,'#e5baff',.55);ring(21,'#ad88cf',.45);ring(14.5,'#b494dd',.4);
      ctx.save();
      for(let i=0;i<60;i++){
        const big=i%5===0;
        line([[0,-25],[0,big?-22:-23.8]],big?'#fff0be':'#caaaef',big?1:.52);
        if(big){
          gem(0,-27,1.45,2.55,'#402446');
          gem(0,-27,.92,1.94,i%15===0?'#ffefab':'#e6c8ff');
          if(i%15!==0)gem(0,-18,.8,1.45,'#eddcfc');
        }
        ctx.rotate(turn/60);
      }
      ctx.restore();
      ctx.fillStyle='#fff7d7';ctx.textBaseline='middle';ctx.textAlign='center';
      ctx.font='bold 5px Georgia,serif';
      for(const [name,dx,dy] of [['XII',0,-17.8],['III',18,0],['VI',0,18],['IX',-18,0]])ctx.fillText(name,dx,dy);
      ctx.save();
      const hand=(angle,length)=>{
        ctx.save();ctx.rotate(angle);
        line([[0,5],[0,-length]],'#472345',2.1);
        line([[0,5],[0,-length]],'#fff5be',1.12);
        gem(0,-length+2,1.6,4,'#ffe9bd');
        ctx.restore();
      };
      hand(-1.27+.48*u,14);hand(turn*(quiet?.19:u),22);
      gem(0,0,3,3,'#deb3ff');gem(0,0,1.6,1.6,'#fff5ce');
      ctx.restore();
      ctx.globalAlpha=(tail?1-release:1)*Math.min(.95,frost*.82+spark*.36);
      ring(r,'#fbfaff',1.8);ring(25.5,'#efffff',.8);
      ctx.fillStyle='#dcf5ff40';ctx.beginPath();ctx.arc(0,0,25,0,turn);ctx.fill();
      for(let i=0;i<7;i++){
        if(u<.1+i*.13)break;
        ctx.save();ctx.rotate(i*2.4+.34);
        const crack=[[0,-28],[.7,-24],[-1.6,-21],[1,-17],[-1,-13],[.5,-8]];
        line(crack,'#615b96',1.5);line(crack,'#f5ffff',.78);
        line([[-1.6,-21],[-5,-20],[-6.5,-17]],'#fffaff',.67);
        ctx.restore();
      }
    }else{
      // Separate the enamel, dark glass and the gilded rim as the seal breaks.
      for(let i=0;i<24;i++){
        const a=i*turn/24,travel=release*(11+i%7*3);
        ctx.save();ctx.rotate(a);ctx.translate(0,-r-travel);
        ctx.rotate(Math.sin(i*17)*release*3);
        ctx.fillStyle=i%3===0?'#eadfffaa':'#c5b2ff8c';
        ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(3,0);ctx.lineTo((i%5)-2,4+i%8);ctx.fill();
        line([[-3,0],[3,0]],i%3?'#fff4bc':'#f7f6ff',1);
        line([[3,0],[(i%5)-2,4+i%8]],'#eee6ff',.55);
        ctx.restore();
      }
      const wave=26+release*24;
      arc(ctx,0,0,wave,wave,0,0,turn,'#f5e9ff',1.5*(1-release));
    }
    if(!quiet){
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=tail?1-release:.44+.56*spark;
      for(let i=0;i<10;i++){
        const a=turn*i/10+u*.65,dist=31+(i%3)*2+release*15;
        const dx=Math.cos(a)*dist,dy=Math.sin(a)*dist;
        const size=1.5+Math.sin(i*1.3+u*12);
        gem(dx,dy,.55,size,'#fff5be');gem(dx,dy,size*.73,.5,'#f3dfff');
      }
      ctx.globalAlpha=tail?.5*(1-release)**3:.36*spark;
      ctx.beginPath();ctx.arc(0,0,r,0,turn);ctx.fillStyle='#ebe4ff';ctx.fill();
    }
    ctx.restore();
    return true;
  }
  function drawGroundImpact(ctx,kind,x,y,age) { FFVfx.baque(ctx,kind,x,y,age); }
  const arrowHitLife=18;

  // The wheel remains in the sanctuary. Only the guardian is exposed to
  // light and split into scan lines, so the hero and the scenery stay legible.
  const defeatColors={
    g:['#41265c','#c583ff','#fff4c1'],
    i:['#492028','#f57d3b','#ffdf85'],
    e:['#201847','#8661ff','#d6e6ff']
  };
  function guardianDefeatLayer(ctx,boss,api) {
    const [x,y]=boss.coords(),cy=y-(boss.kind==='i'?110:97);
    const [ink,glow,light]=defeatColors[boss.kind];
    const t=boss.defeatAge,quiet=quietHits.matches;
    const progress=(start,span)=>limit((t-start)/span,0,1);
    const pulse=(at,span)=>t<at?0:(1-progress(at,span))**2;
    const vanish=ease(progress(83,31));
    const white=quiet?0:Math.max(pulse(2,15),pulse(32,18),pulse(64,21),pulse(88,26));
    const shade=ease(progress(0,18))*(1-ease(progress(88,54)));
    ctx.save();ctx.filter='none';ctx.imageSmoothingEnabled=false;
    const wheelX=boss.kind==='i'?Math.round(boss.homeX-api.G.cam.x):x;
    api.drawWheel(ctx,wheelX,y-({g:137,i:142,e:149})[boss.kind],({g:77,i:70,e:65})[boss.kind],
      api.G.playFrames*.009,light);
    ctx.globalAlpha=shade*(quiet?.28:.63);
    rect(ctx,0,0,400,225,'#10091f');
    ctx.globalAlpha=1;
    if(!quiet){
      const flare=ctx.createRadialGradient(x,cy,3,x,cy,133+white*45);
      flare.addColorStop(0,light);flare.addColorStop(.31,glow);flare.addColorStop(1,ink+'00');
      ctx.globalAlpha=(.52+.48*white)*shade;
      ctx.fillStyle=flare;ctx.fillRect(0,0,400,225);
      ctx.globalAlpha=1;
    }
    if(vanish<1){
      const layer=boss.defeatLayer??=document.createElement('canvas');
      layer.direto=true; // os efeitos se desfazem junto com o corpo
      const d=Math.max(1,Math.round(ctx.getTransform().a));
      if(layer.width!==400*d){layer.width=400*d;layer.height=225*d;}
      const pen=layer.getContext('2d');
      pen.setTransform(d,0,0,d,0,0);pen.clearRect(0,0,400,225);
      pen.imageSmoothingEnabled=false;
      boss.draw(pen);
      pen.save();
      pen.globalCompositeOperation='source-atop';
      pen.globalAlpha=.12+ease(progress(12,68))*.68;
      rect(pen,0,0,400,225,glow);
      pen.globalAlpha=quiet?.14:Math.min(1,white*1.19+vanish*.73);
      rect(pen,0,0,400,225,'#fffbea');
      pen.restore();
      ctx.globalAlpha=1-vanish;
      if(quiet || t<65) ctx.drawImage(layer,0,0,400,225);
      else for(let row=0;row<225;row+=3){
        const strip=Math.min(3,225-row);
        const shift=Math.round(Math.sin(row*15.3+t*.28)*(3*progress(65,23)+vanish*54));
        ctx.drawImage(layer,0,row*d,400*d,strip*d,shift,row,400,strip);
      }
      ctx.globalAlpha=1;
    }
    if(!quiet) FFVfx.liso(ctx,ctx=>{
      ctx.globalCompositeOperation='lighter';
      const blast=progress(88,50);
      for(let i=0;i<18;i++){
        const angle=i*2.39996+t*.003,reach=progress(26+i*2,55);
        const length=reach*(53+i%6*20)*(1+blast*1.9);
        const width=reach*(.006+(i%3)*.01);
        ctx.globalAlpha=(.09+.31*white+.32*blast)*(1-blast);
        ctx.fillStyle=i%3===0?light:glow;
        ctx.beginPath();ctx.moveTo(x,cy);
        ctx.lineTo(x+Math.cos(angle-width)*length,cy+Math.sin(angle-width)*length);
        ctx.lineTo(x+Math.cos(angle+width)*length,cy+Math.sin(angle+width)*length);
        ctx.fill();
      }
      const burn=progress(56,32)*(1-progress(88,32));
      ctx.globalAlpha=burn*.88;
      ctx.fillStyle=light;ctx.beginPath();ctx.ellipse(x,cy,2.4,130*burn,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fffae7';ctx.beginPath();ctx.ellipse(x,cy,182*burn,2.2,0,0,Math.PI*2);ctx.fill();
      if(t>=88){
        ctx.globalAlpha=.94*(1-blast)**2;
        const r=8+182*(1-(1-blast)**3);
        arc(ctx,x,cy,r,r,0,0,Math.PI*2,light,1+4*(1-blast)**4);
        arc(ctx,x,cy,r*.89,r*.89,0,0,Math.PI*2,glow,1);
        const flash=ctx.createRadialGradient(x,cy,0,x,cy,146);
        flash.addColorStop(0,'#fffdf7');flash.addColorStop(.36,light);flash.addColorStop(1,glow+'00');
        ctx.fillStyle=flash;ctx.fillRect(x-146,cy-146,292,292);
      }
      for(let i=0;i<67;i++){
        const age=progress(12+(i*37)%80,44+i%16);
        if(!age||age===1)continue;
        const a=i*2.39996,dist=age*(96+(i%13)*6);
        const dx=x+Math.cos(a)*dist,dy=cy+Math.sin(a)*dist-19*age;
        ctx.globalAlpha=Math.sin(age*Math.PI);
        ctx.fillStyle=i%2?light:glow;FFVfx.estrela(ctx,dx,dy,i%5===0?4.2:2.3);
      }
    });
    ctx.restore();
    boss.drawDebris(ctx);
  }
  function bossBase(e,api) {
    const spec=tune[e.kind];
    return Object.assign(e,{
      spec, guardianHeight:spec.height, layer:0, active:false, tick:0, flash:0,
      particleSet:[], impacts:[], arrowHits:[],
      cue(key,x=this.x,fallback) { playCue(api,key,x,fallback); },
      impact(x,y) { this.impacts.push({x,y,age:0}); },
      begin() { if(!this.done) this.active=true; },
      coords() { return [Math.round(this.x-api.G.cam.x),Math.round(this.y-api.G.cam.y)]; },
      burst(x,y,count,colors) {
        for(let i=0;i<count;i++) {
          const a = i*2.39996, speed=1.2+(i%9)*.28;
          this.particleSet.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-1.5,t:33+i%18,color:colors[i%colors.length],s:2+i%4,shape:i%8});
        }
      },
      arrowImpact(x,y) {
        if(this.arrowHits.length===6)this.arrowHits.shift();
        this.arrowHits.push({x,y,age:0});
      },
      debris() {
        this.flash=Math.max(0,this.flash-1);
        for(const hit of this.arrowHits)hit.age++;
        while(this.arrowHits[0]?.age>=arrowHitLife)this.arrowHits.shift();
        for(const p of this.particleSet) {
          p.x+=p.vx; p.y+=p.vy; p.vy+=.14; p.t--;
          if(p.y>this.y-2&&!(this.pitsOpen?.()&&this.overPit(p.x))){p.y=this.y-2;p.vy*=-.34;p.vx*=.8;}
        }
        this.particleSet=this.particleSet.filter(p=>p.t>0);
        for(const impact of this.impacts) impact.age++;
        this.impacts=this.impacts.filter(impact=>impact.age<66);
      },
      drawDebris(ctx) {
        if(ctx.canvas===this.defeatLayer)return;
        ctx.save();
        for(const {x,y,age} of this.impacts) drawGroundImpact(ctx,this.kind,x-api.G.cam.x,y-api.G.cam.y,age);
        for(const p of this.particleSet){
          FFVfx.caco(ctx,this.kind,p.x-api.G.cam.x,p.y-api.G.cam.y,p.s*2,p.shape,Math.sign(p.vx||1)*(p.t>>2),p.t);
        }
        for(const hit of this.arrowHits)FFVfx.impacto(ctx,hit.x-api.G.cam.x,hit.y-api.G.cam.y,hit.age,{r:20,angle:-Math.PI/2,tom:'ouro',seed:Math.round(hit.x)});
        ctx.restore();
      },
      drawDefeat(ctx) { guardianDefeatLayer(ctx,this,api); },
      finish() {
        if(this.done)return;
        this.done=true;
        this.defeatAge=0;
        if(this.kind==='i'){this.wind=-1;this.windPan=null;this.dust.length=0;}
        if(api.G.player) api.G.player.guardianStasis=0;
        if(api.G.frozen?.guardian===this) api.G.frozen=null;
        if(!quietHits.matches) api.shake(9);
        api.Snd.fx('boom');
        if(this.kind==='e') api.Story.finale(this);
        else api.Story.bossWon(this.kind,this);
      }
    });
  }
  const caryBrokenParts=['past','present','present-side','future','crown','glass-empty','past-front','future-front'];
  function brokenPart(ctx,name,x,bottom,fall,side,alpha) {
    const art=images[name];
    if(!ready(art) || !ready(images['cary-broken'])) return;
    const row=caryBrokenParts.indexOf(name), sw=art.naturalWidth, sh=art.naturalHeight;
    for(let half=0;half<2;half++){
      const direction=half===0?-1:1;
      ctx.save();
      ctx.globalAlpha*=alpha;
      ctx.translate(x+direction*fall*(name==='crown'?28:13),bottom-sh/2+fall*(direction===1?22:-6));
      ctx.rotate(side*direction*fall*(half===0?.49:.72));
      ctx.drawImage(images['cary-broken'],half*192+Math.floor((192-sw)/2),
        row*168+Math.floor((168-sh)/2),sw,sh,-Math.round(sw/2),-Math.round(sh/2),sw,sh);
      ctx.restore();
    }
  }

  const caryaxisCrack=[
    [3,-12],[2,-11],[2,-10],[1,-9],[0,-8],[0,-7],[1,-6],[2,-5],[2,-4],
    [1,-3],[0,-2],[-1,-1],[-1,0],[-2,1],[-3,2],[-3,3],[-2,4],[-2,5],
    [-3,6],[-4,7],[-4,8],[-5,9],[-5,10],
    [3,-4],[4,-3],[5,-3],[6,-2],[7,-2],[8,-1],[9,0],
    [-4,2],[-5,1],[-6,0],[-7,0],[-8,-1]
  ];
  function drawCaryaxisCrack(ctx,x,y){
    ctx.fillStyle='#ac7e81';
    for(const [dx,dy] of caryaxisCrack) ctx.fillRect(x+dx+1,y+dy,1,1);
    ctx.fillStyle='#31223c';
    for(const [dx,dy] of caryaxisCrack) ctx.fillRect(x+dx,y+dy,1,1);
  }

  function caryaxis(e,api) {
    const b=bossBase(e,api), {spec}=b;
    const core={x:b.x,y:b.y-184,hp:spec.coreHP};
    const supportsArt=[
      {front:'past-front',side:'past',sideFacesLeft:true},
      {front:'present',side:'present-side',sideFacesLeft:true},
      {front:'future-front',side:'future',sideFacesLeft:false},
    ];
    const sideStances=[
      null,
      {art:'present-side',i:1,offset:-54,bottom:-19,depth:0,mirror:true},
      {art:'future',i:2,offset:54,bottom:-19,depth:0,mirror:true},
    ];
    const lastStance=[null,{art:'present',i:1,offset:0,bottom:-14,depth:1},null];
    const crownBottom=-166;
    const supportHeight=158;
    const supportHealth=[spec.supportHP,[0,spec.life[1]/2,spec.life[1]/2],[0,spec.life[2],0]];
    const hit=[0,0,0], supports=[...supportHealth[0]];
    const collapsePose={old:null,back:null,fall:0,rewind:0};
    // A queda leva 54 quadros; depois de um respiro, o tempo volta e as peças se encaixam no quadro 25.
    const rewindFrom=64, rewindTo=25;
    // Use the combat clock so a hit-stop holds the bright frame in both renderers.
    const caryHitLight=frames=>quietHits.matches ? .32*limit(frames/10,0,1) : limit((frames-2)/8,0,1)**2;
    const quedas=[];
    const renderPose={x:0,y:0,boss:null,parts:null,rise:0,turn:0,fill:0,hit,supports,caryHitLight,orbit:null,collapse:null};
    const hold=94, rotate=48, lap=hold+rotate;
    // Som do encaixe: a pedra trava em baixo e os dois cristais respondem, primeiro o da base e depois o do topo.
    const lockChime=boss=>{
      boss.cue('stoneLock',boss.x,'tink');
      const {G,Snd}=api;
      if(!G.opts.sound || !Snd.ctx) return;
      Snd.tone(73,.34,'sine',.15,-24);
      Snd.tone(1175,.62,'sine',.045,0,.02);
      Snd.tone(1760,.95,'sine',.05,0,.09);
      Snd.tone(3520,.5,'sine',.014,0,.09);
      Snd.tone(2637,.7,'triangle',.009,0,.15);
    };
    // A core hit in transit must not abruptly reverse an ongoing turn.
    let turnStep=1;
    const guard=56, turnFrames=24, centerStart=guard+turnFrames;
    const release=centerStart+hold, pairLap=release+turnFrames;
    return Object.assign(b,{
      phase:0, hp:spec.life[0], remaining:spec.sand[0], invert:0, flip:0, reset:0, collapseFinal:false, lanes:[], core, hit, supports,
      orbitClock:0, collapseSupports:null, coreHit:0,
      supportMax:supportHealth[0],
      centerSupport() {
        if(this.phase===2) return supports[1]>0 ? 1 : -1;
        if(this.phase===0) {
          const i=(1+Math.floor(this.orbitClock/lap))%3;
          return this.orbitClock%lap<hold && supports[i]>0 ? i : -1;
        }
        const frame=this.orbitClock%pairLap, lead=1+Math.floor(this.orbitClock/pairLap)%2;
        return frame>=centerStart && frame<release && supports[lead]>0 ? lead : -1;
      },
      advanceOrbit() {
        if(this.phase===0){
          const frame=this.orbitClock%lap, current=(1+Math.floor(this.orbitClock/lap))%3;
          if(frame<hold && supports[current]===0) {
            this.orbitClock+=hold-frame;
          }else if(frame<hold && !supports[(current+1)%3] && !supports[(current+2)%3]){
            // A lone survivor stays exposed. The sand timer continues independently.
            return;
          }else{
            this.orbitClock++;
            if(frame===lap-1 && turnStep===-1) this.orbitClock+=lap;
          }
          if(this.orbitClock%lap===hold){
            turnStep=supports[(current+1)%3]>0 ? 1 : -1;
            this.cue('stoneTurn',this.x,'door');
          }
        }else{
          const frame=this.orbitClock%pairLap, lead=1+Math.floor(this.orbitClock/pairLap)%2;
          if(supports[lead]===0 && frame<=guard) this.orbitClock+=pairLap-frame;
          else if(supports[lead]===0 && frame>=centerStart && frame<release) this.orbitClock+=release-frame;
          else this.orbitClock++;
          const next=this.orbitClock%pairLap;
          if(next===guard || next===release) this.cue('stoneTurn',this.x,'door');
        }
      },
      formation(center=this.centerSupport()){
        if(this.phase===2) return lastStance;
        if(this.phase===1){
          const frame=this.orbitClock%pairLap, lead=1+Math.floor(this.orbitClock/pairLap)%2;
          const approach=ease(limit((frame-guard)/turnFrames,0,1));
          const retreat=ease(limit((frame-release)/turnFrames,0,1));
          const advance=approach-retreat;
          return sideStances.map(part=>{
            if(!part || part.i!==lead) return part;
            return { ...part, art:part.i===center?supportsArt[part.i].front:part.art,
              mirror:part.i!==center&&part.mirror, depth:advance,
              offset:Math.round(part.offset*(1-advance)), bottom:Math.round(-19+advance*5) };
          });
        }
        const progress=Math.floor(this.orbitClock/lap)+turnStep*ease(limit((this.orbitClock%lap-hold)/rotate,0,1));
        return supportsArt.map((part,i)=>{
          const angle=Math.PI*(7-4*i+4*progress)/6;
          const depth=Math.sin(angle);
          const offset=Math.round(Math.cos(angle)*63);
          const front=i===center;
          return {art:front?part.front:part.side,i,depth,offset,
            bottom:Math.round(-18+depth*4),mirror:!front && part.sideFacesLeft!==(offset>0)};
        });
      },
      coreOpen() {
        return this.phase<2 && core.hp>0 && api.G.rings.includes('perc') && api.isRevealed(core.x,core.y,1);
      },
      update() {
        this.debris();
        if(!this.active||this.done) return;
        this.tick++;
        const p=api.G.player;
        this.coreHit=Math.max(0,this.coreHit-1);
        for(let i=0;i<3;i++) hit[i]=Math.max(0,hit[i]-1);
        for (const lane of this.lanes) {
          lane.t--;
          if(lane.t===0) {
            this.cue('sandFall',lane.x,'slam'); this.impact(lane.x,this.y); api.shake(3);
            this.burst(lane.x,this.y-3,13,lavender);
            if(Math.abs(p.x-lane.x)<lane.width/2+3 && p.y>this.y-108) api.hurtPlayer(1,lane.x,'boss');
          }
        }
        for(const lane of this.lanes) if(lane.t===5) quedas.push({x:lane.x,at:this.tick});
        this.lanes=this.lanes.filter(lane=>lane.t>-14);
        if(this.reset>0){
          this.reset--;
          if(this.reset===rewindFrom) api.Snd.fx('tempo');
          if(this.reset===rewindTo){
            this.cue('stoneLock',this.x,'gild'); api.shake(4);
            for(let i=0;i<3;i++) if(supports[i]>0) hit[i]=7;
            this.burst(this.x,this.y-96,quietHits.matches?6:18,gold);
          }
          return;
        }
        if(this.invert>0){
          this.invert--;
          if(this.invert===0) {this.flip^=1;this.cue('stoneLock',this.x,'tink');}
          return;
        }
        if(this.phase<2){
          const previous=this.centerSupport();
          this.advanceOrbit();
          const center=this.centerSupport();
          if(center>=0 && previous!==center){
            this.lockAt=this.tick;
            lockChime(this);
          }
        }
        this.remaining--;
        if(this.remaining===72){
          api.Snd.fx('tempo');
          api.caption(api.TR('As areias estão no fim','The sands are running out'),66);
        }
        if(this.remaining===0){
          p.guardianStasis=p.guardianStasisMax=spec.stasis; p.stasisPulse=0;
          p.buffer=0; p.vx=0;
          this.invert=54;
          this.remaining=spec.sand[this.phase];
          this.lanes=[{x:p.x,t:74,width:28}];
          api.shake(6); this.cue('glassTurn',this.x,'tempo');
          this.burst(this.x,this.y-91,24,lavender);
          return;
        }
        const period=151-this.phase*14;
        if (this.remaining>100 && this.remaining%period===0) {
          this.lanes.push({x:p.x+Math.sign(p.vx)*12,t:48,width:34});
          if(this.phase>0) this.lanes.push({x:p.x-51,t:55,width:29},{x:p.x+51,t:55,width:29});
          this.cue('sandWarn',this.lanes[0]?.x,'tink');
        }
      },
      hitPart(where,damage,x,y,arrow) {
        if(!this.active || this.done || this.reset>0) return false;
        if(where!==-1 && (this.invert || where!==this.centerSupport())) return false;
        const old=this.formation().map((part,i)=>supports[i]>0 ? part : null);
        if(where===-1){
          if(!this.coreOpen() || this.coreHit>0) return true;
          this.coreHit=14;
          core.hp--;
          for(let i=0;i<supports.length;i++){
            if(supports[i]>0){supports[i]=Math.max(0,supports[i]-spec.coreDamage);hit[i]=12;}
          }
          if(core.hp===0){
            this.cue('maskBreak',core.x,'shatter');
            this.burst(core.x,core.y,26,[...lavender,...gold]);
            api.caption(api.TR('Núcleo exaurido','Core depleted'),90);
          }
        }else{
          if(hit[where]>0 || supports[where]===0) return true;
          hit[where]=12;
          supports[where]=Math.max(0,supports[where]-damage);
        }
        this.hp=supports.reduce((total,hp)=>total+hp,0);
        this.flash=7;
        if(arrow)this.arrowImpact(x,y);
        if(where!==-1 || core.hp>0) api.Snd.fx('gild');
        this.burst(x,y,where===-1?16:7,lavender);
        // Emit chips from the figure itself as well as the contact point.
        let breakX;
        for(const part of old){
          if(!part || (where!==-1 && part.i!==where)) continue;
          const sx=this.x+part.offset, sy=this.y+part.bottom-64;
          const broken=supports[part.i]===0;
          this.burst(sx,sy,quietHits.matches?3:broken?21:8,broken?gold:lavender);
          if(broken) breakX=sx;
        }
        if(supports.some(hp=>hp>0)){
          if(breakX!==undefined) this.cue('claspBreak',breakX,'shatter');
          return true;
        }
        this.collapseSupports=old;
        this.burst(this.x,this.y-78,40,[...lavender,...gold]);
        this.reset=spec.rebuild;
        this.invert=0;
        this.lanes.length=0;
        api.G.player.guardianStasis=0;
        api.shake(this.phase===2?9:8);
        api.Snd.fx('shatter');
        if(this.phase===2){
          this.collapseFinal=true;
          this.finish();
          return true;
        }
        this.phase++;
        this.orbitClock=0;
        this.supportMax=supportHealth[this.phase];
        this.hp=spec.life[this.phase];
        this.remaining=spec.sand[this.phase];
        for(let i=0;i<supports.length;i++){
          supports[i]=supportHealth[this.phase][i];
          hit[i]=0;
        }
        api.caption(this.phase===1?api.TR('Duas cariátides','Two caryatids'):api.TR('Uma cariátide','One caryatid'),90);
        return true;
      },
      arrowAt(a) {
        if(!this.active || this.done || this.reset>0) return false;
        const onCore=this.phase<2 && near(a,core.x,core.y,24,15);
        if(a.mode==='perc' && api.G.rings.includes('perc')) return onCore && core.hp>0;
        if(a.mode!=='gold') return false;
        if(onCore){
          if(this.coreOpen()) return this.hitPart(-1,spec.coreDamage,a.x,a.y,!a.melee);
          api.Snd.fx('tink');
          return true;
        }
        if(this.invert>0) return false;
        const center=this.centerSupport();
        const aimedAtCore=this.coreOpen() && a.vy < -1 && a.y > core.y
          && Math.abs(a.x+(core.y-a.y)*a.vx/a.vy-core.x)<24;
        if(aimedAtCore) return false;
        if(center>=0 && supports[center]>0 && near(a,this.x,this.y-67,25,64)){
          return this.hitPart(center,1,a.x,a.y,!a.melee);
        }
        // Side figures are behind the projectile plane, even while changing slots.
        return false;
      },
      meleeAt(at) {
        if(!this.active || this.done || this.reset || this.invert) return false;
        const a={x:at.x+at.w/2,y:at.y+at.h/2,mode:'gold',melee:true};
        return this.arrowAt(a);
      },
      // Os estilhaços percorrem ao contrário o caminho da queda: do chão de volta às estátuas.
      drawRewind(ctx,x,y,p) {
        ctx.save();
        for(let n=0;n<34;n++){
          const r=k=>{const v=Math.sin((n+1)*k)*43758.5453;return v-Math.floor(v);};
          const t=limit((p-r(12.9)*.45)/.5,0,1);
          if(t<=0||t>=1) continue;
          const go=t*t, fromX=(r(78.2)-.5)*230, toX=(r(39.4)-.5)*110, toY=18+r(94.6)*150;
          const px=x+fromX+(toX-fromX)*go, py=y-3-toY*go-Math.sin(Math.PI*go)*16;
          const size=7+Math.floor(r(57.3)*5);
          FFVfx.caco(ctx,n%4?'g':'tempo',px,py,size,n,(n+(1-t)*12)*.8,60);
        }
        ctx.restore();
      },
      draw(ctx) {
        const [x,y]=this.coords();
        const rewind=this.reset>rewindTo ? limit((rewindFrom-this.reset)/(rewindFrom-rewindTo),0,1) : 0;
        // Enquanto o tempo volta, a roda gira uma volta inteira para trás e termina onde estaria.
        if(this.defeatAge==null) api.drawWheel(ctx,x,y-137,77,api.G.playFrames*.009-(quietHits.matches?0:Math.PI*2*rewind*rewind),this.done?'#b193df':'#7d45c4');
        if(this.done && this.defeatAge==null) return;
        ctx.save();
        ctx.save();
        ctx.beginPath();ctx.rect(0,0,400,y);ctx.clip();
        renderPose.x=x;
        renderPose.y=y;
        renderPose.boss=this;
        if(this.reset>rewindTo){
          const elapsed=spec.rebuild-this.reset;
          const fall=rewind ? 1-rewind*rewind : 1-(1-limit(elapsed/54,0,1))**2;
          collapsePose.old=this.collapseSupports;
          collapsePose.back=this.formation().map(part=>part && supports[part.i]>0 ? part : null);
          collapsePose.rewind=rewind;
          const old=rewind ? collapsePose.back : this.collapseSupports;
          collapsePose.fall=fall;
          renderPose.collapse=collapsePose;
          if(!paintCaryaxis(ctx,renderPose)){
            sprite(ctx,'base',x,y+1);
            for(let i=0;i<3;i++){
              const part=old[i];
              if(!part) continue;
              const {art,offset}=part;
              const side=i===1?(this.phase===2?1:-1):(Math.sign(offset)||1);
              const bx=x+offset+side*fall*(35+i*9), by=y+part.bottom;
              ctx.save();
              ctx.translate(bx,by-45*fall);
              ctx.rotate(side*(.10+fall*1.32));
              if(part.mirror) ctx.scale(-1,1);
              brokenPart(ctx,art,0,45*fall,fall,side,1-fall*.34);
              ctx.restore();
            }
            ctx.save();
            ctx.translate(x+13*fall,y+crownBottom+83*fall);
            ctx.rotate(fall*.77);
            brokenPart(ctx,'crown',0,0,fall,1,1-fall*.24);
            ctx.restore();
            ctx.save();
            ctx.translate(x-30*fall,y-93+33*fall);
            ctx.rotate(-fall*1.21);
            brokenPart(ctx,'glass-empty',0,60,fall,-1,1-fall*.58);
            ctx.restore();
          }
          if(rewind && !quietHits.matches) this.drawRewind(ctx,x,y,rewind);
          ctx.restore();
          this.drawDebris(ctx);
          ctx.restore();
          return;
        }
        const rise=this.reset ? 3*Math.sin(Math.PI*this.reset/rewindTo) : 0;
        const turn=this.invert>0 ? ease(1-this.invert/54)*Math.PI : 0;
        const fill=this.invert>0 ? 0 : this.remaining/spec.sand[this.phase];
        const center=this.centerSupport();
        const parts=this.formation(center).filter(part=>part && supports[part.i]>0).sort((a,b)=>(a.depth??0)-(b.depth??0));
        const rotating=this.phase<2;
        renderPose.parts=parts;
        renderPose.rise=rise;
        renderPose.turn=turn;
        renderPose.fill=fill;
        renderPose.orbit=rotating;
        renderPose.collapse=null;
        if(!paintCaryaxis(ctx,renderPose)){
          sprite(ctx,'base',x,y+1);
          const back=parts.filter(part=>(part.depth??0)<=.3);
          const front=parts.filter(part=>(part.depth??0)>.3);
          const drawSupport=part=>{
            const sx=x+part.offset, bottom=y+part.bottom;
            sprite(ctx,'cary-plinth',sx,bottom+4);
            ctx.save();
            const pulse=caryHitLight(hit[part.i]);
            if(pulse) ctx.filter=`contrast(${1-pulse*.54}) brightness(${1+pulse*1.85})`;
            sprite(ctx,part.art,sx,bottom,0,0,1,part.mirror);
            ctx.restore();
            sprite(ctx,'cary-cap',sx,bottom-supportHeight+5);
          };

          ctx.globalAlpha=1;
          back.forEach(drawSupport);
          ctx.save(); ctx.translate(x,y-101-rise);
          ctx.rotate(this.flip*Math.PI+turn);
          const sandFrame=Math.round(limit(fill,0,1)*40);
          ctx.save();
          if(this.flip) ctx.rotate(Math.PI);
          atlas(ctx,'cary-fill',sandFrame%8,Math.floor(sandFrame/8),76,112,0,0);
          if(fill>.012&&this.invert===0){
            atlas(ctx,'cary-stream',(this.tick>>2)%12,0,12,106,0,1);
          }
          ctx.restore();
          glassDraw?.(ctx);
          sprite(ctx,'glass-empty',0,71);
          ctx.restore();
          sprite(ctx,'cary-cradle',x,y-22);
          sprite(ctx,'cary-cradle',x,y-162,0,0,1);
          sprite(ctx,'crown',x,y+crownBottom);
          front.forEach(drawSupport);
          ctx.globalAlpha=1;
        }
        ctx.restore();
        // Encaixe: os cristais da base e do topo da cariátide do centro acendem num clarão.
        const locked=center>=0&&this.lockAt!=null&&parts.find(part=>part.i===center);
        if(locked){
          const t=this.tick-this.lockAt, cx=x+locked.offset, foot=y+locked.bottom;
          FFVfx.toca(ctx,'clarao',cx-.5,foot+.7,t,{size:62,tom:'tempo',dur:34});
          FFVfx.toca(ctx,'clarao',cx-.3,foot-supportHeight,t-4,{size:74,tom:'tempo',dur:38});
        }
        const coreY=Math.round(core.y-api.G.cam.y);
        if(core.hp===0) drawCaryaxisCrack(ctx,x,coreY);
        if(this.active && !this.reset && !this.invert){
          if(rotating){
            for(const part of parts) bar(ctx,x+part.offset-10,y+part.bottom-18,20,supports[part.i]/supportHealth[this.phase][part.i],
              part.i===center?'#ffe6a1':'#9e7abd');
            if(center>=0&&supports[center]>0) target(ctx,x,y-67,this.tick,'#fbe1a3',17);
          }else if(hit[1]>5) heart(ctx,0,this.tick,x,y-30,12);
        }
        if(this.coreOpen() && !this.reset){
          heart(ctx,0,this.tick,x,coreY,26);
          target(ctx,x,coreY,this.tick,'#fff0af');
          bar(ctx,x-11,coreY+17,22,core.hp/spec.coreHP,'#f5bcff');
        }
        if(this.remaining<72 || this.invert) areias(ctx,x,y-34,58,132,this.tick,this.invert?1:1-this.remaining/72);
        for(const lane of this.lanes){
          const lx=lane.x-api.G.cam.x;
          if(lane.t>0) floorMark(ctx,lx,y,lane.width,this.tick,0,lane.t<10,1-lane.t/(lane.span??=Math.max(lane.t,1)));
          const impact=lane.t<=0, age=-lane.t;
          ctx.globalAlpha=impact?limit(1-age/15,0,1):1;
          if(lane.t>5) FFVfx.fiapo(ctx,lx,y,lane.width,110,this.tick);
          if(impact){
            // Only the actual impact sends grains along the floor of the marked lane.
            for(let grain=0;grain<14;grain++){
              const side=grain%2?-1:1;
              const spread=lane.width*(.22+(grain%7)*.04);
              const px=lx+side*(spread+age*(.75+(grain%3)*.26));
              const py=y-1-Math.max(0,age*(1.15+(grain%5)*.26)-age*age*.11);
              FFVfx.grao(ctx,px,py,grain%4===0?.9:.55,grain%3===0?'#ffedbd':'#ba8ac8');
            }
          }
          ctx.globalAlpha=1;
        }
        // A areia aparece cinco quadros antes do dano: o bloco desce e bate no instante do golpe.
        for(let i=quedas.length;i--;){ const t=this.tick-quedas[i].at; if(t<0||t>40) quedas.splice(i,1); else FFVfx.areia(ctx,quedas[i].x-api.G.cam.x,y,t); }
        this.drawDebris(ctx);
        ctx.restore();

      }
    });
  }

  function neck(ctx,x,y,mx,my,side,t,alpha) {
    if(!ready(images['jor-neck'])) return;
    const dx=mx-x,dy=my-y;
    const sag=Math.min(40,18+Math.abs(dx)*.20);
    const axis=side||Math.sign(dx)||1;
    const controlX1=x+axis*(26+Math.abs(dx)*.21);
    const controlY1=y+sag;
    const controlX2=mx+axis*(9+Math.sin(t*.047)*10);
    const controlY2=my+Math.min(40,17+Math.abs(dy)*.29);
    const count=Math.min(22,Math.max(4,Math.ceil((Math.hypot(dx,dy)+sag+24)/11)));
    let previousX=x,previousY=y;
    ctx.save();
    ctx.globalAlpha*=alpha;
    for(let i=1;i<=count;i++){
      const u=i/count, v=1-u;
      const px=v*v*v*x+3*v*v*u*controlX1+3*v*u*u*controlX2+u*u*u*mx;
      const py=v*v*v*y+3*v*v*u*controlY1+3*v*u*u*controlY2+u*u*u*my;
      const angle=Math.atan2(py-previousY,px-previousX);
      const direction=(Math.round(angle*16/(2*Math.PI))+16)%16;
      const variant=u<.36?0:u<.74?1:2;
      atlas(ctx,'jor-neck',direction,variant,26,26,(px+previousX)/2,(py+previousY)/2);
      previousX=px; previousY=py;
    }
    ctx.restore();
  }

  /* O que o vendaval arranca da arena: lascas do piso e folhas das trepadeiras. Uma volta larga em torno da coluna, subindo; metade passa por trás. */
  function detritos(ctx,x,y,t,dir,forca,frente){
    if(quietHits.matches)return;const sorte=n=>{const v=Math.sin(n*91.7+3)*43758.5453;return v-Math.floor(v);};
    for(let i=0;i<26;i++){
      const vida=70+sorte(i)*50,T=t+sorte(i+40)*vida,f=(T%vida)/vida,volta=Math.floor(T/vida),a=i*2.4+volta*1.7+T*(.11+.05*sorte(i+9))*dir,perto=Math.sin(a);if((perto>0)!==frente)continue;
      const folha=i%5<2,alto=(1-(1-f)**1.5)*(folha?196:150)*(.55+.45*sorte(i+17)),raio=(34+alto*.24+22*sorte(i+23))*(.35+.65*Math.min(1,f*4)),some=Math.min(1,f*9,(1-f)*5);
      const tam=(folha?19:17+12*sorte(i+31))*(1+.28*perto),q=folha?4+Math.floor(T/5+i)%4:i%4;
      const c=ctx.globalAlpha;ctx.globalAlpha=c*forca*some;
      FFVfx.laco(ctx,'detrito',x+Math.cos(a)*raio,y-6-alto+perto*8,0,{size:tam,rot:(T*(.06+.09*sorte(i+3))+i)*(i%2?1:-1),seq:[q],tom:folha?'folhagem':'pedra'});ctx.globalAlpha=c;
    }
  }
  /* Quanto o vento custa a cada altura, do piso ao último patamar (as plataformas ficam a 48, 96 e 144). */
  // coração por altura; Bem Descansado: metade em cada uma, e a do meio coração passa a nada
  const windCost=(h,rest)=>{const n=h<42?2:h<90?1:h<138?.5:0;return rest?n>.5?n/2:0:n;};
  const poeira=['#6b3a1e','#c07f42','#ffe3a8',null];
  /* Cada máscara atira o que ela é: voo em quatro poses seguradas e um choque próprio no chão. */
  const jorTiro=[
    {voo:'sopro',tam:74,vel:3.5,raio:5,bate:104,dura:34},     // Dwynara: rajada de vento
    {voo:'brasa',tam:62,vel:3.1,raio:4,bate:92,dura:36},      // Dvernara: fogo
    {voo:'centelha',tam:76,vel:4.1,raio:4,bate:104,dura:26},  // Aelvara: raio
    {voo:'presas',chao:'racha',tam:60,vel:3.1,raio:4,bate:104,dura:84},    // Fiadhra: presas que racham o piso
    {voo:'mare',tam:70,vel:2.9,raio:5,bate:104,dura:40}       // Morghara: água
  ];
  function jorBolt(api,m,angle,color,floor) {
    const tiro=jorTiro[m.i], v=tiro.vel;
    const shot=api.newShot(m.x,m.y,Math.cos(angle)*v,Math.sin(angle)*v,0,color,tiro.raio,'boss');
    shot.jorBolt=true;
    // A água de Morghara encharca; sobre quem já está molhado, o raio de Aelvara paralisa.
    if(m.i===4)shot.onDamage=p=>api.molha(p);
    if(m.i===2){shot.electric159=true;shot.onDamage=p=>api.eletriza(p);}
    const move=shot.update;let vida=0;
    shot.update=function(){
      if(!(this.frozenT>0))vida++;
      const antes=api.G.fx.length;move.call(this);
      if(!this.dead||!FFVfx.clips[tiro.voo+'-bate'])return;
      if(api.G.fx.length>antes&&this.life>0)api.G.fx.length=antes; // o choque desenhado ocupa o lugar do pozinho
      const rente=Math.abs(this.y-floor)<16;
      if(this.life>0)FFVfx.solta(tiro.voo+'-bate',this.x,rente?floor+1:this.y+tiro.bate*.18,api.G.tick,{size:tiro.bate,tom:tiro.chao||tiro.voo,dur:rente?tiro.dura:Math.min(26,tiro.dura),flip:this.vx<0?-1:1});
    };
    shot.draw=function(ctx){
      const x=this.x-api.G.cam.x,y=this.y-api.G.cam.y,frozen=this.frozenT>0,a=Math.atan2(this.vy,this.vx),tom=frozen?'tempo':tiro.voo;
      FFVfx.clareia(ctx,x,y,tiro.tam*.62,FFVfx.TONS[tom][3],.8);
      if(!FFVfx.clips[tiro.voo]){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(a);FFVfx.agulha(ctx,7,0,0,30,8.5,vida,{tom:frozen?'tempo':tinta(color)});ctx.restore();} // até a folha da máscara chegar
      else FFVfx.laco(ctx,tiro.voo,x-Math.cos(a)*tiro.tam*.17,y-Math.sin(a)*tiro.tam*.17,vida,{size:tiro.tam,rot:a,flip:1,sy:this.vx<0?-1:1,seq:[0,1,2,3],passo:4,tom});
      if(frozen) api.frozenAura(ctx,x,y,8,shot);
    };
    return shot;
  }

  const jorCues = {"drag":[0.0,0.46],"pivot":[0.5225,0.72],"warn":[1.305,0.82],"lunge":[2.1875,0.51],"shot":[2.76,0.46],"land":[3.2825,0.59],"seat":[3.935,0.55],"split":[4.5475,0.74],"chip":[5.35,0.31],"windGather":[5.7225,0.95],"windRush":[6.735,1.72]};
  let jorAudio, jorBuffer, jorDecode;
  function primeJormadhraAudio(sound) {
    jorAudio ??= fetch(new URL('jor-foley.ogg?v=165', directory))
      .then(response => response.ok ? response.arrayBuffer() : null).catch(() => null);
    if (sound.ctx && !jorDecode) {
      jorDecode = jorAudio.then(data => data && sound.ctx.decodeAudioData(data.slice(0)))
        .then(buffer => { jorBuffer = buffer; }).catch(() => {});
    }
  }
  function jorSound(api, key, x, rate = 1, fallback) {
    const { G, Snd } = api;
    if (!G.opts.sound || Snd.ctx?.state !== 'running') return;
    primeJormadhraAudio(Snd);
    if (!jorBuffer) {
      if (fallback) playCue(api, fallback, x);
      return;
    }
    const [start, duration] = jorCues[key];
    const cue = Snd.ctx.createBufferSource();
    cue.buffer = jorBuffer;
    cue.playbackRate.value = rate;
    const pan = Snd.ctx.createStereoPanner?.();
    if (pan) {
      pan.pan.value = limit((x - G.cam.x - 200) / 235, -.75, .75);
      cue.connect(pan);
      pan.connect(Snd.gain);
      cue.onended = () => { cue.disconnect(); pan.disconnect(); };
    } else cue.connect(Snd.gain);
    cue.start(0, start, duration);
    return pan;
  }


  function jormadhra(e,api) {
    const b=bossBase(e,api), {spec}=b;
    primeJormadhraAudio(api.Snd);
    const names=['dwynara','dvernara','aelvara','fiadhra','morghara'];
    const home=b.x, left=e.ax*16+105, right=(e.ax+37)*16-105;
    const masks=names.map((art,i)=>({
      art, i, x:home, y:b.y-120, hp:spec.life[i], state:'orbit', time:0,
      frozenT:0, hit:0, dead:false, guardian:b, fromX:home, fromY:b.y-135, poseTick:0,
      olha:1, avanca:i%2===0 // já trocado no primeiro aviso: metade abre atirando, metade avançando
    }));
    const stations=[[-83,-117],[-62,-155],[14,-167],[71,-142],[94,-99]];
    // These attachment points lie inside the body across all eighteen animation frames.
    const roots=[[-8,-112],[-7,-126],[4,-135],[8,-120],[9,-101]];
    const chins=[[-1,12],[0,13],[-4,12],[0,13],[6,12]];
    masks.forEach((mask,i)=>{mask.x=home+stations[i][0]; mask.y=b.y+stations[i][1];});
    const identity=['#eef2ff','#ff4a2c','#ffd52e','#5fd06a','#3f9bff']; // branco, vermelho, amarelo, verde e azul: a cor de cada reino
    // Toda máscara atira e toda máscara avança, uma ação de cada vez. Nas duas ela se materializa e pode ser ferida.
    const lunges=m=>m.avanca;
    const pitch=[.88,.75,1.14,.94,1.06];
    const windup=80, windEnd=183, windSettle=210, safeHeight=138;
    const windLeft=e.ax*16, windRight=(e.ax+37)*16;
    const shotSpread=[[0],[-.15,0,.15],[0],[-.08,.08],[0]];
    // Project the five necks around the vertical axis of the funnel. Only the
    // artwork moves; the seated mask stays over its target while it can be hit.
    function windPose(boss,x,y,sx,sy){
      if(boss.wind<0 || quietHits.matches)return null;
      const gather=boss.wind<windup;
      const t=gather?boss.wind/windup:(windSettle-boss.wind)/(windSettle-windEnd);
      const angle=boss.windDirection*t*(gather?2.8+11*t:-1.4-4*t);
      const turn=ease(Math.min(1,t*3.6)), fold=ease(limit((t-.37)/.54,0,1));
      const release=ease(limit((boss.windStrength()-.5)*2,0,1));
      const scale=(1-.78*fold)*(1-.29*turn*Math.sin(angle)**2);
      const axis=mix(sx,x,release);
      const lean=.13*turn*Math.sin(angle)*(1-fold);
      const heads=masks.map(m=>{
        const mx=m.x-api.G.cam.x, my=m.y-api.G.cam.y;
        const phase=angle+(m.i-2)*Math.PI*.4;
        const free=m.state==='moving'?ease(m.time/spec.rotate):boss.tangible(m)?0:1;
        const blend=turn*mix(free,1,release);
        const depth=Math.cos(phase);
        const px=x+Math.sin(phase)*(94-69*fold);
        const py=y-135+(m.i-2)*9+depth*24-25*fold;
        return {x:mix(mx,px,blend),y:mix(my,py,blend)};
      });
      return {angle,turn,fold,scale,axis,lean,heads,sy,opacity:1-ease(limit((t-.57)/.37,0,1))};
    }
    function windRibbons(ctx,x,y,pose,dir,front){
      // Alternating near and far passes wrap behind the coils and across the chest.
      ctx.save();
      for(let i=0;i<3;i++){
        const radius=(105-8*i)*(1-pose.fold*(.38+.15*i));
        const lead=pose.angle+i*2.1;
        const at=v=>[x+radius*Math.sin(v),y-148+i*48+Math.cos(v)*radius*.17+(lead-v)*dir*6];
        for(let j=0;j<22;j++){
          const a=lead-dir*j*.15, next=a-dir*.15;
          if((Math.cos(a)>0)!==front)continue;
          const [ax,ay]=at(a), [bx,by]=at(next);
          ctx.globalAlpha=pose.turn*pose.opacity*(1-j/22)*(front?.94:.46);
          path(ctx,[[ax,ay],[bx,by]],'#e98e39',j<9?4:2);
          if(j<12)path(ctx,[[ax,ay-1],[bx,by-1]],'#fff0b3',1);
          if(j<6)path(ctx,[[ax,ay+4],[bx,by+4]],'#ffcd78',1);
          if(j===0)rect(ctx,ax-1,ay-2,3,3,'#fff7c8');
        }
      }
      ctx.restore();
    }
    return Object.assign(b,{
      masks, center:-1, centralClock:0, direction:-1, velocity:0, headShift:0,
      moveClock:60, stride:0, facing:-1, turn:0, attackClock:94, attackCursor:1,
      homeX:home, dust:[], finalMusic:false, wind:-1, returnGale:false, windClock:430, windHit:false, windDirection:-1,
      windStrength(){
        if(this.wind<0)return 0;
        if(this.wind<windup)return ease(limit((this.wind-27)/(windup-27),0,1));
        return 1-ease(limit((this.wind-windEnd)/(windSettle-windEnd),0,1));
      },
      windX(){
        const east=this.windDirection>0;
        const start=east?windLeft+18:windRight-18,end=east?windRight-18:windLeft+18;
        if(this.wind<windup)return mix(this.windOrigin,start,ease(this.wind/windup));
        if(this.wind<windEnd)return mix(start,end,(this.wind-windup)/(windEnd-windup-1));
        return mix(end,east?right:left,ease((this.wind-windEnd)/(windSettle-windEnd)));
      },
      tickWind() {
        if(this.wind<0){
          if(--this.windClock>0 || masks.some(mask=>!mask.dead && (mask.state==='warn'||mask.state==='strike')))return;
          this.returnGale=masks.filter(m=>!m.dead).length<=2;
          this.wind=0;
          this.windHit=false;
          this.windOrigin=this.x;
          this.windDirection=this.x<=home?1:-1;
          this.turn=0;this.velocity=0;
          this.sound('windGather',this.windX());
          api.caption(this.returnGale?api.TR('Vendaval duplo · quanto mais alto, menos dano','Double gale · the higher you are, the less it hurts'):api.TR('Vendaval · quanto mais alto, menos dano','Gale · the higher you are, the less it hurts'),windup);
        }
        this.wind++;
        const front=this.windX(), dir=this.windDirection;
        if(this.wind===windup){
          this.windPan=this.sound('windRush',front);
          this.stir(front,.70);
          api.shake(4);
        }
        if(this.windPan) this.windPan.pan.value=limit((front-api.G.cam.x-200)/235,-.8,.8);
        const p=api.G.player;
        if(this.wind>=windup&&this.wind<windEnd){
          if((this.wind-windup)%14===0)this.stir(front-dir*11,.48);
          if(!this.windHit && Math.abs(p.x-front)<=32+(p.w||12)/2 &&
            p.x>=windLeft && p.x<=windRight && p.y<=this.y+3 && windCost(this.y-p.y,api.G.flags.palaceHome?.benefits?.rest)){
            const oldHP=api.G.hp, oldInv=p.inv;
            api.hurtPlayer(windCost(this.y-p.y,api.G.flags.palaceHome?.benefits?.rest),p.x-dir*18,'boss');
            this.windHit=api.G.hp<oldHP||p.inv>oldInv;
          }
        }
        if(this.wind>=windSettle){
          this.direction=this.facing=-this.windDirection;
          this.moveClock=0;
          this.windPan=null;
          if(this.returnGale){
            this.returnGale=false;
            this.windOrigin=this.windX();
            this.windDirection*=-1;
            this.wind=0;
            this.windHit=false;
            this.sound('windGather',this.windOrigin);
            api.caption(api.TR('Ela vai voltar!','She’s coming back!'),windup);
            return;
          }
          this.wind=-1;
          this.windClock=435-35*masks.filter(m=>m.dead).length;
        }
      },
      drawWind(ctx,x,y) {
        if(this.wind<0)return;
        const strength=this.windStrength(), active=this.wind>=windup;
        const {cam}=api.G;
        const front=this.windX(),dir=this.windDirection;
        x=front-cam.x;
        const left=Math.max(0,windLeft-cam.x), right=Math.min(400,windRight-cam.x);
        if(right<=left)return;
        const elapsed=Math.max(0,this.wind-windup);

        // O perigo é uma escada: vermelho cheio no piso, mais ralo a cada plataforma, nada na última.
        const gather=ease(Math.min(1,this.wind/40)), aviso=active?strength:gather*(.8+.2*Math.sin(this.wind*.16));
        for(const [de,ate,a] of [[0,42,.44],[42,90,.23],[90,138,.1]])FFVfx.liso(FFVfx.sob(ctx),c=>{c.globalAlpha*=aviso;const g=c.createLinearGradient(0,y-ate,0,y-de);g.addColorStop(0,'#ff4a22'+Math.round(a*150).toString(16).padStart(2,'0'));g.addColorStop(1,'#ff4a22'+Math.round(a*255).toString(16).padStart(2,'0'));c.fillStyle=g;const base=c.globalAlpha,ini=windLeft-cam.x,fim=windRight-cam.x;for(let k=0;k<8;k++){c.globalAlpha=base/6.4;c.fillRect(Math.max(left,ini+k*5),y-ate,Math.min(right,fim-k*5)-Math.max(left,ini+k*5),ate-de);}c.globalAlpha=base;
          c.fillStyle='#ffd9a8';c.globalAlpha*=.75;for(let px=left-left%14+((this.wind*dir)%14);px<right;px+=14){c.beginPath();c.roundRect(px,y-ate-.45,7,.9,.45);c.fill();}});
        // Rajadas rentes ao piso, no sentido em que o vendaval vai andar: mostram o caminho dele antes de ele vir.
        if(this.wind>14)for(let i=0;i<4;i++){
          const passo=active?26:38,dura=active?30:38,T=this.wind-14+i*passo*.55,volta=Math.floor(T/(passo*2.2)),k=T%(passo*2.2);if(k>=dura)continue;
          const u=(i*.27+volta*.381)%1,comp=[190,150,220,170][i],px=windLeft-cam.x+comp/2+u*(windRight-windLeft-comp)+dir*k*1.3;
          FFVfx.rasteira(i===3?ctx:FFVfx.sob(ctx),px,y+(i===3?7:i%2?3:0),comp,k,{dir,dur:dura,forca:Math.min(1,aviso*(active?.95:.85))});
        }
        const funil=FFVfx.sob(ctx), forca=active?strength:strength*.8;
        funil.save();
        detritos(funil,x,y,this.wind,dir,forca,false);
        FFVfx.clareia(ctx,x,y-96,150,'#ffb066',forca*.55);
        FFVfx.vendaval(funil,x,y+3,214,this.wind,{dir,forca});
        funil.restore();
        detritos(ctx,x,y,this.wind,dir,forca,true);
        // Rajadas que cruzam a lente enquanto ele passa: uma atrás da outra, em alturas diferentes.
        if(active&&this.wind<windSettle){const volta=Math.floor(elapsed/31);FFVfx.rajada(ctx,elapsed%31,{dir,dur:28,sobe:[-34,30,-8][volta%3],forca:.46*strength});}
      },
      sound(key,x,rate,fallback) { return jorSound(api,key,x,rate,fallback); },
      stir(x,opacity=1) {
        this.dust.push({x,age:0,opacity});
        if(this.dust.length>5) this.dust.shift();
      },
      drawChamber(ctx,x,y,homeX) {
        // Light and distant leaves stay behind the guardian and its attack telegraphs.
        const t=this.tick;
        const energy=(.72+.28*Math.sin(t*.025))*(1-.68*this.windStrength());
        const glow=ctx.createRadialGradient(homeX,y-123,13,homeX,y-112,141);
        glow.addColorStop(0,'#f8a94938');
        glow.addColorStop(.5,'#a75a252d');
        glow.addColorStop(1,'#a75a2500');
        ctx.save();
        ctx.globalAlpha=energy;
        ctx.fillStyle=glow;
        ctx.fillRect(homeX-143,y-255,286,286);
        const wind=this.windStrength();
        if(wind>0){
          const center=this.windX()-api.G.cam.x;
          const shade=ctx.createRadialGradient(center,y-108,30,center,y-108,168);
          shade.addColorStop(0,'#201524');
          shade.addColorStop(.42,'#291a28');
          shade.addColorStop(1,'#291a2800');
          ctx.globalAlpha=wind*.69;
          ctx.fillStyle=shade;
          ctx.fillRect(center-168,y-276,336,336);
        }
        ctx.restore();
        const atras=FFVfx.atras(ctx);
        FFVfx.liso(atras,c=>{
          for(let i=0;i<14;i++){ // folhas que descem dos dois lados do salão
            const h=Math.sin(i*12.9898+4)*43758.5453,a=h-Math.floor(h),f=(t/(420+a*260)+i*.618)%1,side=i%2?1:-1,sway=Math.sin(f*13+i);
            c.globalAlpha=.75*Math.min(1,f*8,(1-f)*8);c.fillStyle=['#c8502c','#f08a34','#ffc25a'][i%3];
            FFVfx.folha(c,homeX+side*(70+a*56)+sway*8,y-190+f*188,1.8+a,sway+i,.3+.4*Math.abs(Math.cos(f*17+i)));
          }
        });
        for(const [dx,off] of [[-123,0],[117,70]]) for(let k=0;k<3;k++){ // incenso: sopros que sobem e se rasgam
          const f=((t+off+k*47)%140)/140;
          atras.save();atras.globalAlpha*=.5*Math.min(1,f*6);
          FFVfx.toca(atras,'nevoa',homeX+dx+Math.sin(f*6+k)*4,y-20-f*36,f*60,{size:20+f*18,flip:k%2?-1:1,tom:['#6d5560','#a58d92','#e9d9cf',null],dur:62});
          atras.restore();
        }
        ctx.save();
        for (const [rx,ry,alpha] of [[84,7,.24],[70,5,.31],[55,3,.27]]) {
          ctx.globalAlpha=alpha;
          ctx.fillStyle='#321921';
          ctx.beginPath();
          ctx.ellipse(x,y-1,rx,ry,0,0,Math.PI*2);
          ctx.fill();
        }
        ctx.restore();
      },
      drawTracks(ctx, y) {
        for(const trail of this.dust) {
          const frame=Math.floor(trail.age*.40);
          if(frame<39){ctx.save();ctx.globalAlpha*=trail.opacity;FFVfx.toca(ctx,'baque',trail.x-api.G.cam.x,y,trail.age,{size:84,tom:poeira,dur:60});ctx.restore();}
        }
      },
      socket() { return [this.x+(10+this.headShift)*-this.facing,this.y-149]; },
      nextCentral() {
        if(this.center>=0 && !masks[this.center].dead) masks[this.center].state='orbit';
        for(let i=1;i<=masks.length;i++) {
          const index=(this.center+i+masks.length)%masks.length;
          const m=masks[index];
          if(!m.dead && m.state==='orbit'){
            this.center=index;
            this.centralClock=spec.central;
            m.state='moving'; m.time=spec.rotate; m.fromX=m.x; m.fromY=m.y;
            return;
          }
        }
        this.center=-1;
      },
      begin() {
        if(this.active || this.done) return;
        this.active=true;
        this.nextCentral();
      },
      tangible(mask) { return !mask.dead && (mask.state === 'center' || mask.state === 'strike'); },
      orbit(mask) {
        const [ox,oy]=stations[mask.i], t=this.tick*.028+mask.i*1.8;
        return [this.x+ox+Math.sin(t)*9,this.y+oy+Math.cos(t*.82)*7];
      },
      warn() {
        for(let i=0;i<masks.length;i++){
          const index=(this.attackCursor+i)%masks.length;
          const m=masks[index];
          if(m.dead||m.state!=='orbit'||m.i===this.center) continue;
          this.attackCursor=(index+1)%masks.length;
          m.state='warn'; m.time=spec.warning; m.avanca=!m.avanca;
          m.targetX=limit(api.G.player.x,left-58,right+58);
          m.targetY=this.y-19-(m.i===2&&!m.avanca?34:0);
          this.sound('warn',m.x,pitch[m.i],'maskWarn');
          break;
        }
      },
      update() {
        this.debris();
        this.dust=this.dust.filter(trail=>++trail.age<97);
        if(!this.active||this.done) return;
        this.tick++;
        const previous=this.x;
        this.tickWind();
        const count=this.wind<0?masks.filter(m=>!m.dead).length:0;
        if(this.wind>=0){
          this.x=this.windX();
          for(const m of masks){
            m.x+=this.x-previous;
            if(m.state==='moving')m.fromX+=this.x-previous;
          }
          this.stride+=.6+this.windStrength();
          if(this.wind>=windup&&this.wind<=windEnd)return;
        }else{
        this.moveClock++;
        const period=230+count*16;
        const travel=this.moveClock%period;
        const speed=(travel<42||travel>period-35?.48:1)*(1.58+(5-count)*.15)*(this.wind>=0?.42:1);
        this.velocity=mix(this.velocity,this.direction*speed,.045);
        this.x+=this.velocity;
        const oldFrame=Math.floor(this.stride);
        this.stride+=Math.abs(this.velocity)*.235;
        const strideFrame=Math.floor(this.stride);
        if(strideFrame!==oldFrame&&strideFrame%9===4) {
          this.sound('drag',this.x,strideFrame%18<9?.93:1.08,'woodTravel');
          this.stir(this.x-this.direction*36,.46);
        }
        if(this.turn>0){
          this.turn--;
          if(this.turn===8) this.facing=this.direction;
        }
        if(this.x<left || this.x>right){
          this.x=limit(this.x,left,right);
          this.direction*=-1;
          this.turn=16;
          this.velocity=0;
          this.moveClock=0;
          this.sound('pivot',this.x,1,'woodTravel');
          this.stir(this.x,.88);
          this.burst(this.x,this.y-3,9,gold);
        }
        }
        this.headShift=Math.round(Math.sin(this.stride*Math.PI/9)*6);
        const p=api.G.player, [sx,sy]=this.socket();
        if(this.center<0) this.nextCentral();
        if(this.wind<0&&--this.attackClock<=0){
          this.attackClock=139+count*9;
          this.warn();
        }
        for(const m of masks){
          if(m.dead) continue;
          m.hit=Math.max(0,m.hit-1);
          if(m.frozenT>0){m.frozenT--; continue;}
          m.poseTick=this.tick;
          // As máscaras de perfil (Aelvara, Fiadhra, Morghara) foram desenhadas olhando para a direita: viram o rosto para Idhrí.
          // No avanço o lado fica travado, e a folga evita que elas pisquem quando ele passa por baixo.
          if(m.i>=2&&m.state!=='strike'&&Math.abs(p.x-m.x)>10)m.olha=p.x<m.x?-1:1;
          const [ox,oy]=this.orbit(m);
          if(m.state==='orbit'){
            m.x=mix(m.x,ox,.12); m.y=mix(m.y,oy,.12);
          }else if(m.state==='moving'){
            const f=ease(1-m.time/spec.rotate);
            m.x=mix(m.fromX,sx,f); m.y=mix(m.fromY,sy,f);
            if(--m.time<=0){
              m.state='center'; m.x=sx; m.y=sy;
              this.sound('seat',sx,pitch[m.i],'maskLock');
              this.burst(sx,sy,10,gold);
            }
          }else if(m.state==='center'){
            m.x=sx; m.y=sy;
            if(--this.centralClock<=0) this.nextCentral();
          }else if(m.state==='warn'){
            const charge=ease(1-m.time/spec.warning);
            const reach=lunges(m)?14:7;
            m.x=mix(m.x,ox-Math.sign(m.targetX-ox)*charge*reach,.18);
            m.y=mix(m.y,oy-(m.i===2?15:8)*charge,.18);
            if(--m.time===0){
              m.state='strike'; m.time=spec.lunge;
              m.fromX=m.x; m.fromY=m.y;
              if(lunges(m)) this.sound('lunge',m.x,pitch[m.i],'maskLunge');
            }
          }else if(m.state==='strike'){
            const progress=ease(1-m.time/spec.lunge);
            if(lunges(m)){
              m.x=mix(m.fromX,m.targetX,progress);
              m.y=mix(m.fromY,m.targetY,progress)-Math.sin(progress*Math.PI)*18;
              if(near({x:p.x,y:p.y-p.h/2},m.x,m.y,23,22)) api.hurtPlayer(1,m.x,'boss');
            }else if(m.time===spec.lunge-6 || (m.i===3 && m.time===spec.lunge-16)){
              const angle=Math.atan2(m.targetY-m.y,m.targetX-m.x);
              this.sound('shot',m.x,pitch[m.i],'maskShot');
              for(const a of shotSpread[m.i]) api.G.ents.push(jorBolt(api,m,angle+a,identity[m.i],this.y));
            }
            if(--m.time<=0){
              m.state='recover'; m.time=36;
              if(lunges(m)){
                this.sound('land',m.x,pitch[m.i],'woodTravel');
                this.stir(m.x,1);
                this.burst(m.x,this.y-2,6,[identity[m.i],...gold]);
                api.shake(2);
              }
            }
          }else if(m.state==='recover'){
            m.x=mix(m.x,ox,.075);m.y=mix(m.y,oy,.075);
            if(--m.time<=0) m.state='orbit';
          }
        }
      },
      hitMask(m,x,y,arrow) {
        if(m.hit>0) return true;
        m.hit=12;
        this.burst(x,y,8,[identity[m.i],...gold]);
        this.sound('chip',x,pitch[m.i]);
        api.Snd.fx('gild');
        m.hp=Math.max(0,m.hp-1);
        if(arrow)this.arrowImpact(x,y);
        if(m.hp>0) return true;
        m.dead=true; m.state='destroyed';
        const lost=masks.filter(mask=>mask.dead).length;
        this.windClock=Math.min(this.windClock,435-35*lost);
        if(lost===3)this.windClock=Math.min(135,this.windClock);
        if(m.i===this.center) this.center=-1;
        if(api.G.frozen===m) api.G.frozen=null;
        this.burst(m.x,m.y,34,[identity[m.i],...gold]);
        this.sound('split',m.x,pitch[m.i],'maskBreak'); api.shake(5);
        if(!this.finalMusic && masks.filter(mask=>!mask.dead).length===2){
          this.finalMusic=true;
          api.Snd.music('jormadhra_final');
        }
        if(masks.every(mask=>mask.dead)) this.finish();
        return true;
      },
      arrowAt(a) {
        if(this.windStrength()>.5)return false;
        if(!this.active||this.done || (a.mode!=='gold' && a.mode!=='tempo')) return false;
        const priority=this.center<0?masks:[masks[this.center],...masks];
        for(const m of priority){
          if(!this.tangible(m)||!near(a,m.x,m.y,18,19)) continue;
          if(a.mode==='tempo'){
            if(!api.G.rings.includes('tempo')) return false;
            api.freeze(m,a);
            return true;
          }
          return this.hitMask(m,a.x,a.y,!a.melee);
        }
        return false;
      },
      meleeAt(box) {
        return this.arrowAt({mode:'gold',x:box.x+box.w/2,y:box.y+box.h/2,melee:true});
      },
      draw(ctx) {
        const [x,y]=this.coords();
        const homeX=home-api.G.cam.x;
        if(!this.done) this.drawChamber(ctx,x,y,homeX);
        ctx.save();
        ctx.globalAlpha*=1-.86*this.windStrength();
        if(this.defeatAge==null) api.drawWheel(ctx,homeX,y-142,70,api.G.playFrames*.009,this.done?'#ff9a36':'#f4882f');
        ctx.restore();
        if(this.done && this.defeatAge==null) return;
        ctx.save(); ctx.imageSmoothingEnabled=false;
        const [sx,sy]=this.socket();
        const bodyScale=-this.facing;
        const vanish=1-this.windStrength();
        if(vanish<=0){this.drawWind(ctx,x,y);ctx.restore();return;}
        const spin=windPose(this,x,y,sx-api.G.cam.x,sy-api.G.cam.y);
        if(spin)windRibbons(ctx,x,y,spin,this.windDirection,false);
        ctx.save();
        ctx.globalAlpha*=spin?spin.opacity:vanish;
        if(spin){
          ctx.translate(spin.axis,spin.sy);
          ctx.transform(spin.scale,0,spin.lean,1,0,0);
          ctx.translate(-spin.axis,-spin.sy);
        }
        const headX=m=>spin?spin.axis+(spin.heads[m.i].x-spin.axis-spin.lean*(spin.heads[m.i].y-spin.sy))/spin.scale:m.x-api.G.cam.x;
        const headY=m=>spin?spin.heads[m.i].y:m.y-api.G.cam.y;
        // Keep the compressed model centered in its fixed-size WebGL render target.
        const offset=spin&&jormadhraFactory?Math.round(ctx.canvas.width/(2*ctx.getTransform().a))-x:0;
        const heads=jormadhraFactory ? masks.filter(m=>!m.dead).map(m=>{
          const [ox,oy]=roots[m.i], [cx,cy]=chins[m.i];
          const mx=headX(m)+offset, my=headY(m);
          return {i:m.i,state:m.state,tangible:this.tangible(m),hit:m.hit,time:m.time,
            frozen:m.frozenT>0,lunge:lunges(m),poseTick:m.poseTick,
            x:Math.round(mx),y:Math.round(my),rootX:x+offset+ox*bodyScale,rootY:y+1+oy,
            chinX:mx+cx*m.olha,olha:m.olha,chinY:my+cy};
        }) : null;
        if(offset)ctx.translate(-offset,0);
        const painted=heads && paintJormadhra(ctx,{
          x:x+offset,y:y+1,boss:this,socketX:sx-api.G.cam.x+offset,socketY:sy-api.G.cam.y,heads
        });
        if(offset)ctx.translate(offset,0);
        if(!painted){
          for(const m of masks){
            if(m.dead || (m.state==='center' && Math.hypot(m.x-sx,m.y-sy)<7)) continue;
            const [offset,anchorY]=roots[m.i];
            const [chinX,chinY]=chins[m.i];
            const rootX=x+offset*bodyScale;
            const endX=headX(m)+chinX*m.olha,endY=headY(m)+chinY;
            neck(ctx,rootX,y+1+anchorY,endX,endY,Math.sign(endX-rootX),this.tick+m.i*17,this.tangible(m)?1:.83);
          }
          ctx.save();
          ctx.translate(x,y+1);
          ctx.scale(bodyScale,1);
          const art=images['hydra-motion'];
          if (ready(art)) {
            const frame=Math.floor(this.stride)%18;
            const sx=(frame%6)*196,sy=Math.floor(frame/6)*190;
            if(!this.bodyFrames) this.bodyFrames=[];
            if(!this.bodyFrames[frame]){
              const crop=document.createElement('canvas');
              crop.width=196;crop.height=190;
              crop.getContext('2d').drawImage(art,sx,sy,196,190,0,0,196,190);
              this.bodyFrames[frame]=detailArt(crop);
            }
            ctx.drawImage(this.bodyFrames[frame],-98,-190,196,190);
          } else sprite(ctx,'hydra',0,0);
          ctx.restore();
          if(spin)for(const m of masks){
            if(m.dead)continue;
            ctx.save();ctx.translate(headX(m),0);ctx.scale(m.olha,1);sprite(ctx,m.art,0,headY(m)+19,0,0,this.tangible(m)?1:.58);ctx.restore();
          }
        }
        ctx.restore();
        if(spin)windRibbons(ctx,x,y,spin,this.windDirection,true);
        if(this.wind<0)this.drawTracks(ctx,y);
        this.drawWind(ctx,x,y);
        if(vanish<.5){ctx.restore();return;}
        for(const m of masks){
          if(m.dead) continue;
          const mx=Math.round(spin?spin.heads[m.i].x:m.x-api.G.cam.x);
          const my=Math.round(spin?spin.heads[m.i].y:m.y-api.G.cam.y);
          const center=m.state==='center';
          const tangible=this.tangible(m);
          if(m.state==='warn'){
            cerco(ctx,mx,my,23,this.tick,1-m.time/spec.warning);
            const tx=m.targetX-api.G.cam.x, ty=m.targetY-api.G.cam.y;
            if(lunges(m)) {
              floorMark(ctx,tx,y,46,this.tick,1,m.time<18,1-m.time/spec.warning);
              trilha(ctx,mx,my,tx,ty,13,1-m.time/spec.warning,this.tick,18);
            }else{
              const aim=Math.atan2(ty-my,tx-mx), distance=Math.hypot(tx-mx,ty-my);
              for(const offset of shotSpread[m.i]) {
                const angle=aim+offset, reach=Math.min(225,distance+60);
                trilha(ctx,mx,my,mx+Math.cos(angle)*reach,my+Math.sin(angle)*reach,8,1-m.time/spec.warning,this.tick);
              }
            }
            ctx.globalAlpha=1;
          }
          if(m.state==='moving'){
            const approach=1-m.time/spec.rotate;
            FFVfx.toca(ctx,'magia',mx,my,approach*40,{size:72,tom:tinta(identity[m.i]),dur:40});
          }
          if(tangible && m.hit>0) FFVfx.toca(ctx,'golpe',mx,my,12-m.hit,{size:92,rot:m.i*1.3,tom:tinta(identity[m.i]),dur:13});
          if(tangible){
            if(m.state!=='strike'||m.frozenT>0) target(ctx,mx,my,this.tick); // dourado = acerte aqui; quem ataca não leva mira
            if(m.frozenT>0) api.frozenAura(ctx,mx,my,23,m);
          }
          if(!painted&&!spin){
            ctx.filter=tangible?(m.hit>5?'brightness(1.38) saturate(.83)':'none'):'saturate(.48) brightness(.82)';
            ctx.save();ctx.translate(mx,0);ctx.scale(m.olha,1);sprite(ctx,m.art,0,my+19,0,0,vanish*(tangible?1:.43));ctx.restore();
            ctx.filter='none';
          }
          if(tangible){
            bar(ctx,mx-12,my+22,24,m.hp/spec.life[m.i],identity[m.i]);
            if(center) FFVfx.fogo(ctx,'tocha',sx-api.G.cam.x,sy-api.G.cam.y+26,this.tick,{seed:m.i,escala:1.2,cor:identity[m.i]});
          }
        }
        this.drawDebris(ctx);
        ctx.restore();

      }
    });
  }

  /* Magia de Éhrein: índigo anil. [borda, corpo, luz] */
  const ANIL=['#141a5c','#3f62f0','#eaf2ff'], anilLuz='#5b7cff';
  /* Núcleo: buraco negro com a luz dobrada em volta, em oito poses desenhadas. fim 0..1 = colapso. */
  const NUCLEO=96, FARDO=146, SUGA=['#141a5c','#3553dc','#a9bcff','#5b7cff'];
  /* O miolo é preto no desenho: a célula perde o preto ao virar vetor, então ele volta por baixo da tinta. */
  const miolo=(ctx,x,y,rx,ry=rx,a=1)=>FFVfx.liso(ctx,c=>{c.globalAlpha*=a;c.fillStyle='#070820';c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);c.fill()});
  function drawNucleus(ctx,x,y,t,fim=0) {
    if(quietHits.matches)t=30;
    const escala=(fim<.35?1-fim*1.9:.33*(1-fim)/.65)*(1+.03*Math.sin(t*.11));if(escala<.04)return;
    FFVfx.clareia(ctx,x,y,fim?70*(1-fim)+20:62,anilLuz,.8+.2*Math.sin(t*.13));
    miolo(ctx,x,y,NUCLEO*.115*escala);
    FFVfx.laco(ctx,'nucleo',x,y,t,{size:NUCLEO,passo:5,tom:'anil',sx:escala,sy:escala});
  }
  /* Buraco no piso que dá para o espaço: galáxia girando, em 24 quadros de pixel art (vfx/portal.webp, feita por .qa/portal.cjs), 2 px por unidade.
     abre 0..1; dentro() desenha o que sai dele: some atrás da borda da frente, como quem vem de baixo. */
  const portal=new Image();portal.src=new URL('../vfx/portal.webp?v=1',directory);
  const PORTAL={w:124,h:42,rx:30,ry:9.5};
  function drawPortal(ctx,x,y,t,abre,fecha,dentro) {
    if(abre<=.02)return;const {w,h,rx,ry}=PORTAL, parado=quietHits.matches;
    const pose=abre<.98?(fecha?(abre>.4?6:7):(abre<.4?0:1)):2+Math.floor((parado?0:t)/6)%4, k=ease(limit(abre*1.9,0,1));
    const anel=()=>FFVfx.largo(ctx,'boca',pose,x,y-2.2,pose===0||pose>5?104:92,{tom:'anil',sy:1.75});
    FFVfx.clareia(ctx,x,y-6,58,anilLuz,abre*.9);
    if(ready(portal))FFVfx.liso(ctx,c=>{
      const q=parado?0:Math.floor(t/5)%24;c.globalAlpha*=Math.min(1,abre*1.6);c.imageSmoothingEnabled=false;
      c.drawImage(portal,q%4*w,Math.floor(q/4)*h,w,h,x-w/4*k,y-h/4*k,w/2*k,h/2*k);
    });
    anel();
    if(dentro){
      FFVfx.recorta(x,y,s=>{s.rect(-200,-300,400,300);s.ellipse(0,0,rx,ry,0,0,Math.PI)},dentro);
      FFVfx.recorta(x,y,s=>s.rect(-200,ry*.45,400,60),anel);
    }
  }
  /* O fardo: 90 quadros. Nasce de uma centelha, incha numa esfera carregada que engole vento, energia e destroços, e implode num estouro.
     q = quadro do ciclo; aviso, ativo = durações; lado = para onde puxa. */
  /* Enquanto a armadura aguenta, o fardo repousa à frente da roda, entre as mãos erguidas, enlaçado por correntes douradas
     (vfx/corr-*.webp: elos em three.js pixelizados pelo Codixel, .qa/ajudantes/_correntes.js). Quando ela se parte, ele força os elos,
     as correntes arrebentam e ele desce até o primeiro fosso. solta = quadros desde a ruptura; -1 = ainda preso. */
  const elos=['laco','rompe'].map(n=>{const i=new Image();i.src=new URL('../vfx/corr-'+n+'.webp?v=1',directory);return i;});
  const LIVRE=14, DESCE=36, CHEGA=68;
  const corrente=(ctx,img,lado,q,x,y,a=1)=>{if(ready(img))FFVfx.liso(ctx,c=>{c.globalAlpha*=a;c.imageSmoothingEnabled=false;c.drawImage(img,q%4*lado*2,Math.floor(q/4)*lado*2,lado*2,lado*2,x-lado/2,y-lado/2,lado,lado)})};
  function drawHeldBurden(ctx,x,y,t,solta=-1) {
    if(solta>=CHEGA+16)return;
    const parado=quietHits.matches, tt=parado?30:t, livre=solta>=LIVRE, tremor=solta>=0&&!livre&&!parado?Math.sin(solta*2.4)*(.5+solta*.12):0;
    let cx=x+tremor, cy=y-186+(solta<0?Math.sin(tt*.035)*1.4:0), k=.85*(1+.02*Math.sin(tt*.07));
    if(solta>=0&&!livre)k*=1+.05*solta/LIVRE;
    if(livre){
      const u=ease(limit((solta-LIVRE)/10,0,1)), d=limit((solta-DESCE)/(CHEGA-DESCE),0,1)**2;k=(.89+.2*u)*(1-.8*d);
      cx=mix(x,x-136,limit((solta-DESCE)/(CHEGA-DESCE),0,1)**1.3);cy=mix(y-186,y-45,d);
    }
    if(solta<CHEGA){
      FFVfx.clareia(ctx,cx,cy,84*Math.max(.5,k),anilLuz,livre?.95:.55+.12*Math.sin(tt*.07));
      miolo(ctx,cx,cy,FARDO*.2*k);
      FFVfx.laco(ctx,'fardo',cx,cy,tt,{size:FARDO,passo:livre?4:7,tom:'anil',sx:k,sy:k});
    }else FFVfx.toca(ctx,'choque',x-136,y-45,solta-CHEGA,{size:110,tom:'anil',dur:16});
    if(!livre)corrente(ctx,elos[0],68,parado?0:Math.floor(tt/(solta<0?8:3))%16,cx,cy);
    else{
      const q=Math.floor((solta-LIVRE)/3);if(q<12)corrente(ctx,elos[1],230,q,x,y-186,limit((12-q)/3,0,1));
      if(solta-LIVRE<18)FFVfx.toca(ctx,'choque',x,y-186,solta-LIVRE,{size:150,tom:'anil',dur:18});
    }
  }
  /* O templo rui: depois que os dois abismos se abrem, de tempos em tempos a arena treme de leve e caem lascas em primeiro plano, fora de foco.
     As grandes passam pelas beiradas da tela; pelo meio só as miúdas, para não esconder a luta. */
  const RUINA=['#0e1238','#2b3680','#8396ea',null], RUIR=235;
  const sorteio=n=>{const v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)};
  const abalo=idade=>{if(idade<0)return null;const k=Math.floor(idade/RUIR);return {k,t:idade-k*RUIR-Math.floor(sorteio(k)*70)}};
  function drawRuin(ctx,idade) {
    const a=abalo(idade);if(!a||a.t<0||quietHits.matches)return;const c=FFVfx.frente(ctx), n=4+Math.floor(sorteio(a.k+40)*3);
    for(let i=0;i<n;i++){
      const s=j=>sorteio(a.k*17+i*5+j), grande=i<2, t=a.t-8-s(1)*46;if(t<0)continue;
      const size=grande?165+s(2)*85:44+s(2)*34, py=-size*.3+t*(grande?3.1:2.2)+t*t*(grande?.075:.055);if(py>225+size*.3)continue;
      const lado=(i+a.k)%2, px=grande?(lado?322+s(3)*70:8+s(3)*70):40+s(3)*320;
      FFVfx.laco(c,'detrito',px+(s(4)-.5)*t*.5,py,0,{size,rot:s(0)*6.3+t*(s(5)-.5)*(grande?.045:.1),seq:[grande?Math.floor(s(6)*3):i%2?3:0],tom:RUINA,desfoque:grande?1.5:.5});
    }
  }
  function drawBurden(ctx,poco,y,lado,q,aviso,ativo,forca,t) {
    if(quietHits.matches)t=30;
    const fim=aviso+ativo, cy=y-45, morre=q-(fim-5);
    if(q<aviso){ // centelha, disco, casca oca, esfera cheia
      const i=q<5?0:q<11?1:q<18?2:3;
      FFVfx.clareia(ctx,poco,cy,40+q*1.8,anilLuz,.5+q/aviso*.6);
      if(i>1)miolo(ctx,poco,cy,FARDO*(i===2?.185:.205));
      FFVfx.laco(ctx,'fardovida',poco,cy,0,{size:FARDO,seq:[i],tom:'anil'});
    }else if(morre<0){
      const pulso=1+.035*Math.sin(t*.42);
      if(forca>.05)FFVfx.largo(FFVfx.sob(ctx),'fardovento',Math.floor(t/5)%4,poco-lado*56,cy,240,{tom:SUGA,flip:lado,brilho:12});
      FFVfx.clareia(ctx,poco,cy,96,anilLuz,.55+forca*.6);
      miolo(ctx,poco,cy,FARDO*.2*pulso);
      FFVfx.laco(ctx,'fardo',poco,cy,t,{size:FARDO,passo:4,tom:'anil',sx:pulso,sy:pulso});
      if(q-aviso<16)FFVfx.toca(ctx,'choque',poco,cy,q-aviso,{size:120,tom:'anil',dur:16});
    }else{ // esmaga, estoura, abre em anel, sobra em lascas
      const i=morre<4?4:morre<9?5:morre<15?6:7;if(morre>=22)return;
      FFVfx.clareia(ctx,poco,cy,i===5?150:96,anilLuz,Math.max(0,1.3-morre/18));
      FFVfx.laco(ctx,'fardovida',poco,cy,0,{size:i>4?200:FARDO,seq:[i],tom:'anil'});
    }
  }
  function nwyasach(e,api) {
    const b=bossBase(e,api), {spec}=b;
    const plateBreakHp=spec.maxHp/2;
    const patterns=[['fury','sweep'],['sweep','fall','fury'],['portals']];
    const core={x:b.x+4,y:b.y-94};
    const clamps=[-1,1].map(side=>({side,x:b.x+side*122,y:b.y-58,hp:spec.clampHP,flash:0,releasedAt:0,rope:[]}));
    const breach={x:clamps[1].x,y:clamps[1].y-6,guardian:b,frozenT:0};
    const innerLeft=e.ax*16+36, innerRight=(e.ax+40)*16-34;
    // Four whole tile columns on each side leave a jumpable gap.
    const pits=[-1,1].map(side=>{
      const cx=b.x+side*136;
      return {cx,side,left:cx-32,right:cx+32};
    });
    const collapseAt=42, resumeAt=102;
    const pullWarn=26, pullActive=44, pullRest=20, pullPeriod=pullWarn+pullActive+pullRest;
    const sweepSpeed=6.8, sweepReturn=79;
    const slamDelays=[22,37,52,67];
    return Object.assign(b,{
      core, breach, pits, collapseAt, resumeAt, phase:0, hp:spec.maxHp, mode:'wait', clock:55, patternIndex:0,
      effect:'fury', lanes:[], anchorX:b.x, clamps,
      sweepWaves:[],
      ruinAge:0, plateReveal:0, coreDefeatAt:null, coreBorn:0,
      cavingIn() { return this.active&&!this.done&&this.phase===2&&this.ruinAge<resumeAt; },
      pitsOpen() { return this.phase===2&&this.ruinAge>=collapseAt; },
      overPit(x,pad=0) { return pits.some(p=>x>=p.left-pad&&x<p.right+pad); },
      looseChain(clamp) {
        return clamp.hp === 0;
      },
      updateLooseChains() {
        if(this.phase===2)return;
        const player=api.G.player;
        for(const clamp of clamps) {
          if(!this.looseChain(clamp)) { clamp.rope.length=0; continue; }
          const {side}=clamp, age=this.tick-clamp.releasedAt;
          const launch=ease(limit(age/31,0,1));
          const wave=Math.sin(age*.065+side*1.14), gust=.5+.5*wave;
          const tailX=mix(Math.abs(clamp.x-this.x),125+gust*52,launch);
          const tailY=mix(this.y-clamp.y,17+gust*79,launch);
          const rootX=side*62, rootY=168;
          const segments=15;
          for(let i=0;i<=segments;i++){
            const t=i/segments, carry=t*t;
            const flick=Math.sin(age*.17-t*7+side*.8);
            const px=this.x+mix(rootX,side*tailX,t)+side*(19*flick+20*gust)*Math.sin(t*Math.PI)*launch;
            const py=this.y-mix(rootY,tailY,t)+Math.sin(t*Math.PI)*(19-26*gust)*launch + carry*flick*11*launch;
            const node=clamp.rope[i] ?? (clamp.rope[i]={x:0,y:0});
            node.x=px;node.y=py;
          }
          if(age===28 || age>28&&age%97===0) this.cue('chainSweep',clamp.rope[segments].x);
          if(age<22 || !player) continue;
          // At about 10px intervals these link centers cover the sweep at the width drawn.
          const hit=clamp.rope.slice(3).find(node=>
            Math.abs(node.x-player.x)<(player.w||16)/2+5 &&
            node.y>=player.y-player.h-5 && node.y<=player.y+3);
          if(hit) api.hurtPlayer(1,hit.x,'boss');
        }
      },
      drawLooseChains(ctx) {
        const {cam}=api.G;
        for(const clamp of clamps) {
          if(!this.looseChain(clamp) || !clamp.rope.length) continue;
          const segments=clamp.rope;
          for(let i=1;i<segments.length;i++){
            const a=segments[i-1], b=segments[i];
            this.chainSegment(ctx,a.x-cam.x,a.y-cam.y,b.x-cam.x,b.y-cam.y, i<11?11:10);
          }
          const last=segments.at(-1);
          if(this.tick-clamp.releasedAt<22){
            target(ctx,last.x-cam.x,last.y-cam.y,this.tick,'#ffd79a',9);
          }
        }
      },
      drawClaspTargets(ctx) {
        if(!this.active || this.done || this.phase!==0) return;
        for(const clamp of clamps) {
          if(!clamp.hp) continue;
          const x=clamp.x-api.G.cam.x,y=clamp.y-api.G.cam.y;
          // One inset jewel for each remaining clasp hit.
          const cx=Math.round(x),cy=Math.round(y)-21;
          for(let i=0;i<spec.clampHP;i++){
            const u=cx+9*(i-(spec.clampHP-1)/2),lit=i<clamp.hp;
            const breaking=clamp.flash>0 && i===clamp.hp && !quietHits.matches;
            for(let j=-4;j<=4;j++){
              const w=4-Math.abs(j);
              rect(ctx,u-w,cy+j,2*w+1,1,'#170f28');
              if(w>0)rect(ctx,u-w+1,cy+j,2*w-1,1,lit?'#ad5b28':'#786786');
              if(w>1)rect(ctx,u-w+2,cy+j,2*w-3,1,lit?(j>0?'#ffae38':'#ffde72'):'#30233e');
            }
            if(lit)rect(ctx,u-1,cy-1,2,1,'#fffbe3');
            if(breaking){
              ctx.save();ctx.globalAlpha*=clamp.flash/10;
              const v=11-clamp.flash;
              for(const dir of [-1,1])rect(ctx,u+dir*v,cy-v,2,2,'#fff5bd');
              ctx.restore();
            }
          }
          // Polished highlight on the upper bevel, never over the lock opening.
          const pulse=quietHits.matches?0:(this.tick+clamp.side*15+90)%90;
          if(pulse<13){
            const r=Math.ceil(3*Math.sin(pulse*Math.PI/13));
            rect(ctx,cx-9-r,cy+9,2*r+1,1,'#ffe68a');
            rect(ctx,cx-9,cy+9-r,1,2*r+1,'#fffbea');
          }
        }
      },
      revealed() { return this.phase===2 || (this.phase===1 && this.plateReveal>0); },
      shotState(){
        if(this.phase===0) return !clamps[1].hp?'chainLeft':!clamps[0].hp?'chainRight':'chains';
        if(this.phase===2) return 'gold';
        if(!this.revealed()) return 'perc';
        return breach.frozenT>0?'held':'seam';
      },
      objective() {
        const prompts=[
          !clamps[1].hp
            ? ['Rompa a presilha esquerda de Nwyasách.','Break Nwyasách’s left clasp.']
            : !clamps[0].hp
              ? ['Rompa a presilha direita de Nwyasách.','Break Nwyasách’s right clasp.']
              : ['Rompa as duas presilhas de Nwyasách.','Break both of Nwyasách’s clasps.'],
          this.revealed()
            ? ['Quebre o peitoral com flechas douradas. Use Tempo na fenda da parede para deter a tempestade.','Break the breastplate with gold arrows. Use Time on the breach in the wall to halt the storm.']
            : ['Dispare Percepção no peito para revelar o ponto fraco.','Shoot Perception at the chest to reveal the weak spot.'],
          ['Acerte o buraco negro e resista à força do fardo.','Hit the black hole and resist the burden’s pull.']
        ];
        return api.TR(...prompts[this.phase]);
      },
      wait(clock) {
        this.mode='wait';this.clock=clock;this.lanes=[];this.sweepWaves=[];
      },
      portalLanes(x,side,stagger,delay) {
        for(const offset of stagger){
          let laneX=limit(x+side*offset,innerLeft,innerRight);
          if(this.overPit(laneX,22))laneX=this.x+Math.sign(laneX-this.x)*(Math.abs(laneX-this.x)<136?78:194);
          if(this.lanes.some(lane=>Math.abs(lane.x-laneX)<44&&Math.abs(lane.delay-delay)<43)) continue;
          this.lanes.push({x:laneX,delay});
          delay+=17;
        }
      },
      choose() {
        const p=api.G.player, pattern=patterns[this.phase];
        this.effect=pattern[this.patternIndex++ % pattern.length];
        this.mode='warning';this.clock=this.effect==='fury'?46:spec.warning[this.phase];
        this.anchorX=this.phase===0?limit(p.x,this.x-99,this.x+99):limit(p.x,innerLeft+28,innerRight-28);
        this.sweepDuration=this.phase===0?22:53;
        this.direction=p.x<this.x?-1:1;
        this.lanes=[];
        this.sweepWaves=this.effect==='sweep'?[{side:this.direction,at:0},{side:-this.direction,at:sweepReturn}]:[];
        const ahead=p.vx<-.4?-1:p.vx>.4?1:this.direction;
        if(this.effect==='fury'){
          this.lanes=[0,52,-49].map((off,i)=>({
            x:limit(this.anchorX+ahead*off,this.phase===0?this.x-120:innerLeft,this.phase===0?this.x+120:innerRight),impact:18+i*24,reach:24+i*2
          }));
        }
        if(this.effect==='fall'){
          for(const [i,off] of [0,-58,58,111].entries()){
            const x=limit(this.anchorX+ahead*off,innerLeft,innerRight);
            if(this.lanes.some(lane=>Math.abs(lane.x-x)<34)) continue;
            this.lanes.push({x,impact:slamDelays[i]});
          }
        }
        if(this.effect==='portals') this.portalLanes(this.anchorX,ahead,[0,60,-65],0);
        this.cue(this.phase===2?'gravityWarn':'chainLift',this.anchorX,'tink');
      },
      openFissure() {
        this.phase=1;this.patternIndex=0;this.plateReveal=0;
        this.breakArenaWall?.();
        this.wait(75);
        this.cue('armorOpen',core.x,'door');
        this.notice={type:'open',until:api.G.playFrames+72};
        this.burst(core.x,core.y,16,lavender);
      },
      breakPlate() {
        this.phase=2;this.patternIndex=0;this.plateReveal=0;
        this.ruinAge=0;this.coreBorn=this.tick;
        for(const c of clamps)c.rope.length=0;
        this.wait(48);
        this.startCollapse?.();
        this.cue('claspBreak',core.x,'shatter');
        this.burst(core.x,core.y,44,[...lavender,...gold]);
        if(!quietHits.matches)api.shake(5);
        this.notice={type:'broken',until:api.G.playFrames+resumeAt+124};
      },
      strike() {
        this.mode='attack'; this.clock=0;
        if(this.effect==='sweep') this.cue('chainSweep',this.x,'shoot');
      },
      attack() {
        const p=api.G.player, t=this.clock, body=this.x;
        if(this.effect==='fury'){
          for(const lane of this.lanes){
            if(t!==lane.impact) continue;
            this.cue('chainFall',lane.x,'slam');this.impact(lane.x,this.y);api.shake(5);
            this.burst(lane.x,this.y-2,15,gold);
            if(Math.abs(p.x-lane.x)<lane.reach&&p.y>this.y-20) api.hurtPlayer(1,lane.x,'boss');
          }
          if(t>=81) this.wait(31);
        }else if(this.effect==='sweep'){
          for(const wave of this.sweepWaves){
            const age=t-wave.at;
            if(age===-20) this.cue('chainLift',body+wave.side*58,'tink');
            if(age===0) this.cue('chainSweep',body,'shoot');
            if(age<0||age>=this.sweepDuration) continue;
            const x=body+wave.side*(age*sweepSpeed-24);
            if(Math.abs(p.x-x)<21&&p.y>this.y-18&&p.y<=this.y+4) api.hurtPlayer(1,x,'boss');
          }
          if(t>=sweepReturn+this.sweepDuration) this.wait(33);
        }else if(this.effect==='fall'){
          for(const lane of this.lanes){
            if(t!==lane.impact) continue;
            this.cue('chainFall',lane.x,'slam');this.impact(lane.x,this.y);api.shake(4);
            this.burst(lane.x,this.y-3,14,gold);
            if(Math.abs(p.x-lane.x)<18&&p.y>this.y-153) api.hurtPlayer(1,lane.x,'boss');
          }
          if(t>=slamDelays.at(-1)+14) this.wait(31);
        }else if(this.effect==='portals'){
          if(t===58){
            const ahead=p.vx<-.4?-1:p.vx>.4?1:Math.sign(p.x-body)||1;
            const aim=limit(p.x+ahead*9,innerLeft+25,innerRight-25);
            this.portalLanes(aim,ahead,[0,56],t+10);
          }
          for(const lane of this.lanes){
            const age=t-lane.delay;
            if(age===25) this.cue('maskLunge',lane.x,'shoot');
            if(age>=30&&age<=63&&!lane.connected&&Math.abs(p.x-lane.x)<28&&p.y>this.y-45&&p.y-p.h<this.y+3){
              lane.connected=true;
              api.hurtPlayer(1,lane.x,'boss');
            }
          }
          if(t>=Math.max(122,77+this.lanes.at(-1).delay)) this.wait(23);
        }
      },
      burdenPull() {
        const age=Math.max(0,this.ruinAge-resumeAt);
        const frame=age%pullPeriod;
        const side=Math.floor(age/pullPeriod)%2===0?-1:1;
        const exert=limit((frame-pullWarn)/9,0,1)*limit((pullWarn+pullActive-frame)/12,0,1);
        const slide=frame<pullWarn ? ease(frame/pullWarn) :
          1-ease(limit((frame-pullWarn-pullActive)/pullRest,0,1));
        return {side,frame,exert,slide};
      },
      pullPlayer() {
        const {side,frame,exert}=this.burdenPull(), p=api.G.player;
        if(frame===1) this.cue('gravityWarn',this.x+side*80,'tempo');
        if(exert===0||api.G.dead||api.G.lock||p.y>this.y+1||Math.abs(p.y-this.y)>167) return;
        const endpoint=this.x+side*136;
        const room=(endpoint-p.x)*side;
        if(room<=0) return;
        const force=(api.G.opts.assist ? .7625 : 1.45)*exert;
        api.moveX(p,side*Math.min(room,force));
      },
      drawBurdenPull(ctx,x,y,side,frame,exert) {
        const warning=frame<pullWarn;
        ctx.save();
        ctx.globalAlpha=warning?.67:.5+exert*.45;
        ctx.globalAlpha=1;
        const poco=x+side*136, t=quietHits.matches?30:this.tick;
        if(warning)rasteira(ctx,x-side*30,y-15,poco-side*8,y-6,18,frame/pullWarn,this.tick);
        drawBurden(ctx,poco,y,side,frame,pullWarn,pullActive,exert,t);
        if(exert>0)for(let i=0;i<9;i++){const u=((frame*1.7+i*23)%104)/104,k=u*u,px=mix(-130+i%3*26,136,k),py=mix(8+(i%5)*24,43,Math.min(1,k*1.15));if(u>.96)continue;ctx.save();ctx.globalAlpha*=Math.min(1,u*7)*exert;FFVfx.laco(ctx,'detrito',x+side*px,y-py,0,{size:(13+i%3*5)*(1-k*.45),rot:(t*.09+i)*(i%2?1:-1),seq:[i%4],tom:'e'});ctx.restore();}
        ctx.restore();
      },
      update() {
        this.debris();
        if(!this.active||this.done) return;
        this.tick++;
        if(this.cavingIn()){
          const t=++this.ruinAge;
          if(t===6)this.cue('chainLift',this.x);
          if(t===collapseAt-12)this.cue('chainSweep',this.x);
          if(t===collapseAt){
            this.cue('chainFall',this.x,'slam');
            if(!quietHits.matches)api.shake(11);
            for(const pit of pits){
              this.impact(pit.cx,this.y);
              if(!quietHits.matches)this.burst(pit.cx,this.y,24,['#363247','#5b5972','#88859e']);
            }
          }
          this.stepCollapse?.();
          return;
        }
        this.updateLooseChains();
        if(breach.frozenT>0&&--breach.frozenT===0&&api.G.frozen===breach)api.G.frozen=null;
        if(this.phase===0)for(const clamp of clamps)if(clamp.flash>0)clamp.flash--;
        if(this.phase===1){
          if(this.plateReveal>0)this.plateReveal--;
          // Include a Perception circle or dash that reaches the armor.
          if(api.G.rings.includes('perc'))for(const r of api.G.reveals){
            if(api.revealContains(r,core.x,core.y,5))this.plateReveal=Math.max(this.plateReveal,r.t);
          }
        }
        if(this.phase===2){
          this.ruinAge++;
          if(this.pitsOpen())this.pullPlayer();
          const treme=abalo(this.ruinAge-resumeAt-40);
          if(treme&&treme.t>=0&&treme.t<44&&treme.t%4===0&&!quietHits.matches)api.shake(1.9*Math.sin((treme.t+4)/48*Math.PI));
        }
        if(this.mode==='attack'){this.clock++;this.attack();}
        else if(--this.clock<=0){
          if(this.mode==='warning') this.strike();
          else this.choose();
        }
      },
      hitClamp(clamp,arrow) {
        if(clamp.flash>0) return true;
        clamp.flash=10;clamp.hp--;
        if(arrow)this.arrowImpact(arrow.x,arrow.y);
        this.burst(clamp.x,clamp.y,clamp.hp?5:22,gold);
        if(clamp.hp){api.Snd.fx('tink');return true;}
        clamp.releasedAt=this.tick;
        this.cue('claspBreak',clamp.x,'shatter');api.shake(4);
        if(clamps.every(c=>!c.hp)) this.openFissure();
        return true;
      },
      meleeAt(box){
        if(!this.active||this.done||this.phase!==0) return false;
        const clamp=clamps.find(c=>c.hp&&c.x+14>=box.x&&c.x-14<=box.x+box.w&&c.y+12>=box.y&&c.y-12<=box.y+box.h);
        return clamp?this.hitClamp(clamp):false;
      },
      arrowAt(a) {
        if(!this.active||this.done) return false;
        if(this.cavingIn())return false;
        if(this.phase===0&&a.mode==='gold'){
          const clamp=clamps.find(c=>c.hp&&near(a,c.x,c.y,16,16));
          if(clamp) return this.hitClamp(clamp,a);
        }
        if(!this.phase)return false;
        if(a.mode==='tempo'){
          if(!api.G.rings.includes('tempo')||!near(a,breach.x,breach.y,23,20))return false;
          api.freeze(breach,a);
          if(breach.frozenT>0)this.suspendStorm?.();
          return true;
        }
        if(!near(a,core.x,core.y,this.phase===1?19:23,this.phase===1?24:23))return false;
        if(a.mode==='perc'){
          if(this.phase!==1||!api.G.rings.includes('perc')) return false;
          if(!this.revealed()){
            this.cue('armorOpen',core.x,'door');
            this.burst(core.x,core.y,18,lavender);
          }
          this.plateReveal=spec.plateWindow;
          return true;
        }
        if(a.mode!=='gold'||!this.revealed()){api.Snd.fx('tink');return true;}
        if(this.flash>0) return true;
        this.flash=11;
        this.hp=Math.max(this.phase===1?plateBreakHp:0,this.hp-spec.arrowDamage);
        this.arrowImpact(a.x,a.y);
        api.Snd.fx('gild');this.burst(core.x,core.y,13,this.phase===1?[...gold,...lavender]:lavender);
        if(this.phase===1&&this.hp===plateBreakHp) this.breakPlate();
        else if(this.hp===0){
          this.coreDefeatAt=api.G.tick;breach.frozenT=0;this.wait(0);
          this.finish();
        }
        return true;
      },
      drawCore(ctx,x,y) {
        const fim=this.coreDefeatAt!==null?api.G.tick-this.coreDefeatAt:-1;
        drawNucleus(ctx,x,y,this.tick-this.coreBorn,fim<0?0:Math.min(1,fim/43));
        if(fim>=12)FFVfx.toca(ctx,'golpe',x,y,fim-12,{size:150,tom:'anil',dur:30});
      },
      chainSegment(ctx,ax,ay,bx,by,width=13) {
        const angle=Math.atan2(by-ay,bx-ax), length=Math.hypot(bx-ax,by-ay);
        if(length<1) return;
        ctx.save();
        ctx.translate(Math.round(ax),Math.round(ay)); ctx.rotate(angle);
        const links=images.chain;
        if(ready(links)){
          const sourceH=links.naturalHeight, tile=Math.round(links.naturalWidth*width/sourceH);
          for(let i=0;i<length;i+=tile-4){
            const w=Math.ceil(Math.min(tile,length-i));
            ctx.drawImage(links,0,0,links.naturalWidth*w/tile,sourceH,
              i,-Math.round(width/2),w,width);
          }
        }else rect(ctx,0,-3,length,6,'#b08559');
        ctx.restore();
      },
      drawCounterweights(ctx,floor){
        const t=this.ruinAge,dt=t-collapseAt;
        if(dt>=0)return;
        const lift=ease(limit(t/23,0,1)),drop=limit((dt+13)/13,0,1);
        const bottom=quietHits.matches?(dt<0?floor-80:floor+130)
          :floor-87-63*lift+150*drop*drop+Math.max(0,dt-3)*8;
        for(const hole of pits){
          const x=hole.cx-api.G.cam.x, y=Math.round(bottom);
          ctx.save();
          ctx.globalAlpha=Math.min(1,t/9,(17-dt)/8);
          if(dt<0){
            trilha(ctx,x,y+4,x,floor-2,34,limit(t/(collapseAt-4),0,1),this.tick);
            floorMark(ctx,x,floor,64,this.tick,2,dt>-10,limit(t/collapseAt,0,1));
          }
          this.chainSegment(ctx,x,-36,x,y-25,19);
          if(!quietHits.matches&&drop>0&&dt<1){
            for(let i=1;i<=2;i++)sprite(ctx,'atlas-anchor',x,y-i*13,58,42,.3/i);
          }
          sprite(ctx,'atlas-anchor',x,y,58,42);
          ctx.restore();
        }
      },
      drawAttack(ctx,x,y) {
        if(this.mode==='warning'||this.mode==='attack') {
          const warn=this.mode==='warning', t=warn?0:this.clock;
          if(this.effect==='fury'){
            for(const lane of this.lanes){
              const ix=lane.x-api.G.cam.x, age=t-lane.impact;
              if(age<9) floorMark(ctx,ix,y,lane.reach*2,this.tick,2,!warn&&age>=-6,warn?.25*(1-this.clock/46):.25+.75*clamp01(1+age/Math.max(12,lane.impact)));
              if(age<0) trilha(ctx,ix,y-118,ix,y-34,15,warn?.3*(1-this.clock/46):.3+.7*clamp01(1+age/Math.max(12,lane.impact)),this.tick);
              if(!warn&&age>=-6&&age<11){
                const side=lane.x<this.x?-1:1;
                const drop=limit((age+6)/6,0,1)*(1-limit(age/11,0,1));
                this.chainSegment(ctx,x+side*63,y-155,ix,y-79+drop*77,12);
                if(age>=0) sparkRing(ctx,ix,y-3,9+age*2,this.tick,1-age/11);
                if(age>=0) FFVfx.toca(ctx,'baque',ix,y,age,{size:110,tom:'e',dur:26});
              }
            }
          }else if(this.effect==='sweep'){
            const ida=(at,age)=>warn?1-this.clock/spec.warning[this.phase]:clamp01(1+age/21);
            for(const wave of this.sweepWaves){
              const age=t-wave.at, side=wave.side;
              if((warn&&wave.at===0)||(!warn&&age>=-21&&age<0)){
                const reach=sweepSpeed*(this.sweepDuration-1)-3;
                const left=Math.max(innerLeft,Math.min(this.x-side*45,this.x+side*reach))-api.G.cam.x;
                const right=Math.min(innerRight,Math.max(this.x-side*45,this.x+side*reach))-api.G.cam.x;
                rasteira(ctx,side>0?left:right,y-6,side>0?right:left,y-6,15,ida(wave.at,age),this.tick);
              }else if(!warn&&age>=0&&age<this.sweepDuration){
                const front=x+side*(age*sweepSpeed-24),tail=x+side*(age*sweepSpeed*.56-13);
                this.chainSegment(ctx,x,y-98,tail,y-29);
                this.chainSegment(ctx,tail,y-29,front,y-9);
              }
            }
          }else if(this.effect==='fall'){
            for(const lane of this.lanes){
              const lx=lane.x-api.G.cam.x, age=t-lane.impact;
              const drop=limit((age+22)/22,0,1)**1.45;
              const drawBack=ease(limit(age/19,0,1));
              const tip=warn?y-154:mix(y-160,y,drop*(1-drawBack*.79));
              if(warn||age<19){
                if(warn||age<=0) floorMark(ctx,lx,y,36,this.tick,2,warn?this.clock<18:age>=-8,warn?.6*(1-this.clock/spec.warning[this.phase]):Math.max(.6,clamp01(1+age/40)));
                if(warn||age<-4) trilha(ctx,lx,y-128,lx,y-3,17,warn?.6*(1-this.clock/spec.warning[this.phase]):Math.max(.6,clamp01(1+age/40)),this.tick);
                this.chainSegment(ctx,lx,y-209,lx,tip,12);
                if(!warn&&age>=0) FFVfx.toca(ctx,'baque',lx,y,age,{size:92,tom:'e',dur:19});
              }
            }
          }else if(this.effect==='portals'){
            for(const lane of this.lanes){
              const ix=lane.x-api.G.cam.x,age=t-lane.delay;
              if(warn||(age>=-18&&age<30)) floorMark(ctx,ix,y,56,this.tick,2,!warn&&age>=22,warn?.35:clamp01((age+18)/44));
              if(!warn&&age>=0&&age<77){
                const open=ease(limit(age/12,0,1))*ease(limit((77-age)/12,0,1));
                drawPortal(ctx,ix,y-1,age,open,age>40,()=>{ if(age>=16){ // a manopla agarra: pontas dos dedos, punho que sobe no quadro do dano, abre, fecha e se desfaz
                  FFVfx.clareia(ctx,ix,y-28,58,anilLuz,limit((age-20)/10,0,1)*limit((77-age)/16,0,1));
                  FFVfx.toca(ctx,'manopla',ix,y+7,age-16,{size:104,flip:lane.x<this.x?1:-1,tom:'manopla'});
                } });
              }
            }
          }
        }
      },
      draw(ctx) {
        const [x,y]=this.coords();
        const px=Math.round(core.x-api.G.cam.x), py=Math.round(core.y-api.G.cam.y);
        if(this.defeatAge==null) api.drawWheel(ctx,x,y-149,65,api.G.playFrames*.009,this.done?'#7c667b':'#b38362');
        if(this.hideBody) return;
        if(!this.done&&this.active)drawHeldBurden(ctx,x,y,this.tick,this.phase===2?this.ruinAge:-1);
        ctx.save();
        const strain=this.phase===0&&(this.mode==='warning'||this.mode==='attack') ? Math.round(Math.sin(this.tick*.16)*1.5) : 0;
        for(const clamp of clamps){
          if(this.looseChain(clamp)) continue;
          const {side}=clamp;
          const anchor=clamp.x-api.G.cam.x, mount=clamp.y-api.G.cam.y;
          const shoulder=x+side*62+strain;
          this.chainSegment(ctx,shoulder,y-176,x+side*78,y-105,12);
          this.chainSegment(ctx,x+side*78,y-105,anchor-side*17,mount-10,10);
          this.chainSegment(ctx,anchor-side*17,mount-10,anchor,mount,8);
        }
        // Both body renderers stop at the same paving edge as Idhrí’s feet.
        const lip=y;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x-190,lip-280,380,280);
        ctx.clip();
        const bodyOpen=this.phase===2&&sprite(ctx,'atlas-open',x,y+2);
        if(!bodyOpen) sprite(ctx,'atlas',x+strain,y+2);
        ctx.restore();
        const shade=ctx.createLinearGradient(0,lip-10,0,lip);
        shade.addColorStop(0,'rgba(15,12,40,0)');
        shade.addColorStop(1,'rgba(15,12,40,.68)');
        ctx.fillStyle=shade;
        ctx.fillRect(x-78,lip-10,156,10);
        if(!this.done&&this.phase!==2) this.drawLooseChains(ctx);
        if(this.phase>0&&!this.done){
          const bx=breach.x-api.G.cam.x, by=breach.y-api.G.cam.y;
          if(breach.frozenT>0)api.frozenAura(ctx,bx,by,23,breach);
          else if(api.G.res==='tempo')target(ctx,bx,by,this.tick,'#e6b4ff',21);
        }
        if(this.phase===1&&this.revealed()){
          const fracture=Math.min(2,Math.floor((spec.maxHp-this.hp)*3/plateBreakHp));
          atlas(ctx,'atlas-fissure',(this.tick>>3)%4,fracture,48,56,px,py);
          ctx.save();
          ctx.globalCompositeOperation='lighter';
          ctx.globalAlpha=.40;
          atlas(ctx,'atlas-fissure',(this.tick>>3)%4,fracture,48,56,px,py);
          ctx.restore();
          target(ctx,px,py,this.tick,'#ffc777',22);
        }else if(this.phase===2){
          if(this.pitsOpen()&&!this.cavingIn()){
            const pull=this.burdenPull();
            this.drawBurdenPull(ctx,x,y,pull.side,pull.frame,pull.exert);
          }
          ctx.save();
          ctx.beginPath();
          for(const [dx,dy] of [[-21,-13],[-17,-22],[-7,-24],[3,-22],[13,-24],[20,-19],[25,-9],[20,1],[17,13],[9,22],[2,26],[-8,25],[-16,18],[-23,9],[-25,-3]]){
            ctx.lineTo(px+dx,py+dy);
          }
          ctx.closePath();ctx.clip();
          if(!bodyOpen) rect(ctx,px-25,py-25,50,52,'#140c22');
          if(!this.done)this.drawCore(ctx,px,py);
          ctx.restore();
          if(this.coreDefeatAt!==null&&api.G.tick-this.coreDefeatAt<43)this.drawCore(ctx,px,py);
          if(!this.done&&!this.cavingIn()) target(ctx,px,py,this.tick,'#ffd482',19);
          for(let k=0;k<8;k++){
            const a=this.tick*.036+k*.785,r=70+k%3*8;
            atlas(ctx,'guardian-shards',(k+(this.tick>>3))%8,2,13,13,x+Math.cos(a)*r,y-104+Math.sin(a)*r,11,11);
          }
        }
        if(this.cavingIn())this.drawCounterweights(ctx,y);
        this.drawAttack(ctx,x,y);
        this.drawDebris(ctx);
        if(this.phase===2&&!this.done)drawRuin(ctx,this.ruinAge-resumeAt-40);
        ctx.restore();

      }
    });
  }

  window.FFGuardians = {
    syncHud, prepareFoley, playCue, drawGroundImpact, drawTimeStop, detailArt,
    drawFortuneWheel: wheel,
    aimArrow(game,player){
      if(game.map?.id!=='ed') return player.aim;
      const boss=game.ents.find(e=>e.kind==='e'&&e.active&&!e.done&&e.core&&e.phase>0);
      if(!boss||(boss.phase===2&&game.res==='perc'))return player.aim;
      const spot=game.res==='tempo'?boss.breach:boss.core;
      const dx=spot.x-player.x, dy=spot.y-(player.y-14);
      if(Math.hypot(dx,dy)>185) return player.aim;
      const angle=Math.atan2(dy,dx), delta=Math.atan2(Math.sin(angle-player.aim),Math.cos(angle-player.aim));
      return Math.abs(delta)<.29?angle:player.aim;
    },
    leaveGilead() {
      caryModel?.dispose();
      caryModel=null;
      caryLoad=null;
      glassGeneration++;
      glassDraw?.dispose();
      glassDraw=null;
      loadingGlass=null;
    },
    setJormadhraModel(factory) { jormadhraFactory=factory; },
    leaveIomadh() {
      jormadhraLoad=null;
      jormadhraModel?.dispose();
      jormadhraModel=null;
    },
    setCaryaxisPreview(factory) { caryPreview=factory; },
    create(e,api) {
      if(!tune[e.kind]) return null;
      prepareFoley(api.Snd);
      load([...shared,...imgNames[e.kind]].filter(name=>!images[name]));
      if(e.kind==='g') {
        if (!new URLSearchParams(location.search).has('sem3d')) initGlass();
        return caryaxis(e,api);
      }
      if(e.kind==='i') return jormadhra(e,api);
      if(e.kind==='e') return nwyasach(e,api);
    }
  };
})();
