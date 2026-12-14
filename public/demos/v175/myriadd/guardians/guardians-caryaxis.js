(() => {
  'use strict';
  const directory = new URL('.', document.currentScript.src);
  const images = {};
  const load = names => names.forEach(name => {
    const img = new Image();
    const url = new URL(name + '.webp', directory);
    if(name==='atlas-core-singularity'||name==='atlas-dark-core') url.searchParams.set('v','166-indigo');
    if(name==='cary-broken') url.searchParams.set('v','138');
    if(name==='atlas-eclipse'||name==='gravity-fx') url.searchParams.set('v','147');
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
    g: {name:'Caryaxis', title:['A Roda do Tempo','The Wheel of Time'], height:211, life:[11.5,10.35,11.5], supportHP:[3.45,4.6,3.45], sand:[470,425,380], rebuild:126, stasis:128, coreHP:8, coreDamage:1},
    i: {name:'Jörmadhra', title:['A Serpente do Mundo','The World Serpent'], height:195, life:[3.45,4.6,3.45,4.6,3.45], central:174, rotate:45, warning:48, lunge:32},
    e: {name:'Nwyasách', title:['A Torre','The Tower'], height:219, maxHp:96, arrowDamage:3, warning:[60,0,38], fissureWindow:390, frozen:300, clampHP:3, clampRenew:480, coreWindow:420}
  };
  const wheelNames = ['fortune-wheel-0','fortune-wheel-1','fortune-wheel-2'];
  const shared = ['guardian-cores','guardian-markers','guardian-shards'];
  const imgNames = {
    g:['base','crown','past','past-front','present','present-side','future','future-front','cary-cap','cary-plinth','cary-cradle','glass-empty','cary-sands','cary-fill','cary-stream','cary-broken','atlas-time-stop'],
    i:['hydra','hydra-motion','dwynara','dvernara','aelvara','fiadhra','morghara','jor-neck','mask-fx','jor-bolts','jor-incense','jor-leaves','jor-dust','jor-tornado'],
    e:['atlas','atlas-open','atlas-portals','atlas-void','atlas-dark-core','atlas-core-singularity','shadow-combat','chain','gravity-fx','atlas-fissure','atlas-eclipse','atlas-anchor']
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
  load([...wheelNames,'guardian-impacts']);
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
    ctx.drawImage(a,Math.round(x-width/2),Math.round(y-height),width,height);
    ctx.restore();
    return true;
  }
  function effectFrame(ctx,name,frame,x,y,size,opacity=1) {
    const img=images[name+'-fx'];
    if (!ready(img)) return;
    frame=limit(Math.floor(frame),0,23);
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.globalAlpha*=opacity;
    const cell=img.naturalWidth/6;
    ctx.drawImage(img,(frame%6)*cell,Math.floor(frame/6)*cell,cell,cell,
      Math.round(x-size/2),Math.round(y-size/2),size,size);
    ctx.restore();
  }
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
      col%6,Math.floor(col/6),138,138,x,y,size,size);
  }
  function arc(ctx,x,y,rx,ry,rotation,start,end,color,width=1) {
    ctx.beginPath();
    ctx.ellipse(Math.round(x),Math.round(y),rx,ry,rotation,start,end);
    ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke();
  }
  function target(ctx,x,y,t,color='#ffda88',radius=12) {
    const r=radius+Math.floor(Math.sin(t*.19)*2);
    ctx.save();
    for (const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
      const points=[[x+a*(r-4),y+b*r],[x+a*r,y+b*r],[x+a*r,y+b*(r-4)]];
      path(ctx,points,'#211830',3); path(ctx,points,color,1);
    }
    ctx.restore();
  }
  function bar(ctx,x,y,width,fraction,color) {
    rect(ctx,x-2,y-2,width+4,7,'#221a31');
    rect(ctx,x-1,y-1,width+2,5,'#75628c');
    rect(ctx,x,y,width,3,'#332047');
    rect(ctx,x,y,width*limit(fraction,0,1),3,color);
  }
  function floorMark(ctx,x,y,width,t,kind,hot=false) {
    const tiles=Math.ceil(width/45);
    const w=Math.round(width/tiles);
    for(let i=0;i<tiles;i++){
      atlas(ctx,'guardian-markers',((t>>2)+i)%4+(hot?4:0),kind,36,11,
        x-width/2+(i+.5)*w,y-4,w,11);
    }
  }
  function sparkRing(ctx,x,y,r,t,alpha=1) {
    ctx.save(); ctx.globalAlpha*=alpha;
    arc(ctx,x,y,r,r*.79,0,0,Math.PI*2,'#71479b',2);
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6+t*.016;
      rect(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r*.79,2,2,i%3===0?'#f7ceff':'#b790e1');
    }
    ctx.restore();
  }
  let hud, hudTitle, hudMeta, hudTrack, hudEscape, hudEscapeFill, hudEscapeLabel, hudHint, hudSegments=[];
  let lastHUD='',trackedBoss;
  const quietHits=window.matchMedia('(prefers-reduced-motion: reduce)');
  function syncHud(game,translate,actionKey) {
    if (!hud) {
      hud=document.getElementById('guardian-hud');
      if(!hud) return;
      hudTitle=hud.querySelector('strong');
      hudMeta=hud.querySelector('.guardian-meta');
      hudTrack=hud.querySelector('.guardian-health');
      hudHint=hud.querySelector('.guardian-hint');
      hudEscape=document.getElementById('guardian-stasis');
      hudEscapeFill=hudEscape.querySelector('i');
      hudEscapeLabel=hudEscape.querySelector('span');
    }
    const b=game.ents?.find(e=>(e.guardianHeight&&e.active&&!e.done)||(e.bossPresentation&&e.kingEngaged&&!e.dead));
    const visible=!!b && game.state==='play' && !game.paint && !game.lock;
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
    const values=king?[b.stage===2?Math.max(0,b.bossStatueHP-b.kingCrack):b.mhp]:
      oneHealthBar?[b.hp]:maskFight?b.masks.map(m=>m.hp):
      b.spec.life.map((hp,i)=>i<b.phase?0:i>b.phase?hp:b.hp);
    const rebuilding=b.kind==='g'&&b.reset>0;
    const guidance=b.kind==='e'?b.shotState():null;
    if(b.kind==='e'&&b.phase===1){
      hudHint.style.setProperty('--fissure-left',b.seamClock/b.spec.fissureWindow);
    }
    const notice=nwy&&b.notice&&game.playFrames<b.notice.until?b.notice.type:'';
    const key=[notice,b.kind,game.lang,b.stage,b.phase,b.center,...values,stasis,game.opts.assist,rebuilding,b.collapseFinal,guidance].join('/');
    if(lastHUD===key) return;
    lastHUD=key;
    hud.dataset.realm=b.kind;
    hudTitle.textContent=king?translate(...king.name):b.spec.name;
    hudMeta.textContent=translate(...(king?.title||b.spec.title));
    const transition=notice==='open'&&guidance==='seam'?translate('Fenda aberta · atire no peito','Fissure open · aim at the chest'):
      notice==='return'&&guidance==='chainLeft'?translate('Corrente restaurada · rompa a presilha esquerda','Chain restored · break the left clasp'):
      notice==='broken'&&guidance==='perc'?translate('Placa rompida · use Percepção no vazio','Plate shattered · use Perception on the void'):null;
    const instruction=transition?transition:guidance?{
      chains:translate('Armadura protegida · rompa as presilhas','Armor protected · break the clasps'),
      chainLeft:translate('Armadura protegida · rompa a presilha esquerda','Armor protected · break the left clasp'),
      chainRight:translate('Armadura protegida · rompa a presilha direita','Armor protected · break the right clasp'),
      seam:translate('Acerte a fenda · Tempo retarda o reparo','Hit the fissure · Time delays repair'),
      held:translate('Fenda suspensa · acerte com flechas douradas','Fissure held · fire gold arrows'),
      perc:translate('Percepção · dispare no vazio','Perception · shoot into the void'),
      gold:translate('Flechas douradas · acerte o núcleo','Gold arrows · hit the core'),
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
      const max=king?(b.stage===2?b.bossStatueHP:b.bossHP):oneHealthBar?b.spec.maxHp:b.spec.life[i];
      const hp=Math.max(0,values[i]);
      const active=oneHealthBar||(maskFight?i===b.center:i===b.phase);
      const guarded=nwy&&(['chains','chainLeft','chainRight','perc'].includes(guidance));
      seg.dataset.state=hp===0?'spent':guarded?'guarded':active?'active':'ready';
      seg.setAttribute('aria-label',oneHealthBar?translate('Vida de '+hudTitle.textContent,hudTitle.textContent+' health'):
        maskFight?translate('Máscara '+(i+1),'Mask '+(i+1)):translate('Fase '+(i+1),'Phase '+(i+1)));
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
  function drawTimeStop(ctx,x,y,remaining,max,tail=0) {
    const progress=limit(1-remaining/(max||128),0,1);
    let frame;
    if(tail>0) frame=16+Math.floor((22-tail)*8/22);
    else if(progress<.16) frame=Math.min(5,Math.floor(progress*34));
    else frame=6+Math.floor(limit((progress-.16)/.84,0,.999)*10);
    return atlas(ctx,'atlas-time-stop',frame%6,Math.floor(frame/6),118,102,x,y);
  }
  function drawGroundImpact(ctx,kind,x,y,age) {
    if(age<0||age>=66) return;
    const frame=age>>2, row='gie'.indexOf(kind)*3;
    ctx.save();
    ctx.globalAlpha=Math.min(.88,(66-age)/17);
    atlas(ctx,'guardian-impacts',frame%6,row+Math.floor(frame/6),88,40,x,y-10);
    ctx.restore();
  }
  const arrowHitLife=17;
  const arrowHitRays=[
    [-1,-.72,21], [1,-.82,25], [-.85,.65,16], [1,.5,20], [-.3,-1,15], [.3,1,13]
  ];
  function drawArrowHit(ctx,hit,cam) {
    const x=Math.round(hit.x-cam.x),y=Math.round(hit.y-cam.y),age=hit.age;
    const progress=ease(age/(arrowHitLife-1));
    ctx.globalAlpha=Math.min(1,(arrowHitLife-age)/8);
    if(age<6){
      const flare=age<3?7:4;
      rect(ctx,x-flare-1,y-1,flare*2+3,3,'#301c32');
      rect(ctx,x-1,y-flare-1,3,flare*2+3,'#301c32');
      rect(ctx,x-flare,y,flare*2+1,1,'#ffbb7d');
      rect(ctx,x,y-flare,1,flare*2+1,'#ffbb7d');
      rect(ctx,x-1,y-1,3,3,'#fff1bb');
      rect(ctx,x,y,1,1,'#fffdf2');
    }
    for(const [dx,dy,reach] of arrowHitRays){
      const distance=4+progress*reach;
      const xx=x+Math.round(dx*distance), yy=y+Math.round(dy*distance);
      if(age<11){
        const tx=xx-Math.sign(dx), ty=yy-Math.sign(dy);
        rect(ctx,tx,ty,2,2,'#8c4747');
        rect(ctx,xx,yy,2,1,'#ffd494');
      }else{
        rect(ctx,xx,yy,1,1,'#f6b379');
      }
    }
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
          if(p.y>this.y-2){p.y=this.y-2;p.vy*=-.34;p.vx*=.8;}
        }
        this.particleSet=this.particleSet.filter(p=>p.t>0);
        for(const impact of this.impacts) impact.age++;
        this.impacts=this.impacts.filter(impact=>impact.age<66);
      },
      drawDebris(ctx) {
        ctx.save();
        for(const {x,y,age} of this.impacts) drawGroundImpact(ctx,this.kind,x-api.G.cam.x,y-api.G.cam.y,age);
        for(const p of this.particleSet){
          ctx.globalAlpha=Math.min(1,p.t/14);
          const type=this.kind==='g'?0:this.kind==='i'?1:2;
          const size=p.s*2+5;
          if(!atlas(ctx,'guardian-shards',(p.shape+(p.t>>3))%8,type,13,13,p.x-api.G.cam.x,p.y-api.G.cam.y,size,size)){
            rect(ctx,p.x-api.G.cam.x,p.y-api.G.cam.y,2,2,p.color);
          }
        }
        for(const hit of this.arrowHits)drawArrowHit(ctx,hit,api.G.cam);
        ctx.restore();
      },
      finish() {
        this.done=true;
        if(api.G.player) api.G.player.guardianStasis=0;
        if(api.G.frozen?.guardian===this) api.G.frozen=null;
        this.particleSet.length=0;
        api.shake(9); api.Snd.fx('boom');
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
    const collapsePose={old:null,fall:0};
    const renderPose={x:0,y:0,boss:null,parts:null,rise:0,turn:0,fill:0,hit,supports,orbit:null,collapse:null};
    const hold=94, rotate=48, lap=hold+rotate;
    const guard=56, turnFrames=24, centerStart=guard+turnFrames;
    const release=centerStart+hold, pairLap=release+turnFrames;
    return Object.assign(b,{
      phase:0, hp:spec.life[0], remaining:spec.sand[0], invert:0, flip:0, reset:0, collapseFinal:false, lanes:[], core, hit, supports,
      orbitClock:0, collapseSupports:null, coreHit:0,
      centerSupport() {
        if(this.phase===2) return 1;
        if(this.phase===0) return this.orbitClock%lap<hold ? (1+Math.floor(this.orbitClock/lap))%3 : -1;
        const frame=this.orbitClock%pairLap;
        return frame>=centerStart && frame<release ? 1+Math.floor(this.orbitClock/pairLap)%2 : -1;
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
        const progress=Math.floor(this.orbitClock/lap)+ease(limit((this.orbitClock%lap-hold)/rotate,0,1));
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
        this.lanes=this.lanes.filter(lane=>lane.t>-14);
        if(this.reset>0){
          this.reset--;
          if(this.collapseFinal && this.reset===53) this.finish();
          else if(this.reset===25){this.cue('stoneLock',this.x,'gild'); api.shake(4);}
          return;
        }
        if(this.invert>0){
          this.invert--;
          if(this.invert===0) {this.flip^=1;this.cue('stoneLock',this.x,'tink');}
          return;
        }
        if(this.phase<2){
          const previous=this.centerSupport();
          this.orbitClock++;
          let center=this.centerSupport();
          if(this.phase===0 && center>=0 && supports[center]===0 && this.orbitClock%lap>=18){
            this.orbitClock=Math.floor(this.orbitClock/lap)*lap+hold;
            center=-1;
          }
          if(this.phase===1 && center>=0 && supports[center]===0 && this.orbitClock%pairLap>=centerStart+18){
            this.orbitClock=Math.floor(this.orbitClock/pairLap)*pairLap+release;
            center=-1;
          }
          if(center>=0 && previous!==center){
            this.cue('stoneLock',this.x,'tink');
            this.burst(this.x,this.y-16,5,gold);
          }else if((this.phase===0 && this.orbitClock%lap===hold)
              || (this.phase===1 && (this.orbitClock%pairLap===guard || this.orbitClock%pairLap===release))){
            this.cue('stoneTurn',this.x,'door');
          }
        }
        this.remaining--;
        if(this.remaining===72){
          api.Snd.fx('tempo');
          api.caption(api.TR('As areias estão no fim','The sands are running out'),66);
        }
        if(this.remaining===0){
          p.guardianStasis=p.guardianStasisMax=spec.stasis;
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
        if(this.hp>0) return true;
        this.collapseSupports=this.formation();
        this.burst(this.x,this.y-78,40,[...lavender,...gold]);
        this.reset=spec.rebuild;
        this.invert=0;
        this.lanes.length=0;
        api.G.player.guardianStasis=0;
        api.shake(this.phase===2?9:8);
        api.Snd.fx('shatter');
        if(this.phase===2){
          this.collapseFinal=true;
          return true;
        }
        this.phase++;
        this.orbitClock=0;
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
        const guarded=this.formation(center).some(part=>part && part.i!==center
          && near(a,this.x+part.offset,this.y+part.bottom-57,20,55));
        if(guarded) api.Snd.fx('tink');
        return guarded;
      },
      meleeAt(at) {
        if(!this.active || this.done || this.reset || this.invert) return false;
        const a={x:at.x+at.w/2,y:at.y+at.h/2,mode:'gold',melee:true};
        return this.arrowAt(a);
      },
      draw(ctx) {
        const [x,y]=this.coords();
        api.drawWheel(ctx,x,y-137,77,api.G.playFrames*.009,this.done?'#b193df':'#7d45c4');
        if(this.done) return;
        ctx.save();
        renderPose.x=x;
        renderPose.y=y;
        renderPose.boss=this;
        if(this.reset>53){
          ctx.beginPath();ctx.rect(0,0,400,y+1);ctx.clip();
          const elapsed=spec.rebuild-this.reset;
          const fall=1-(1-limit(elapsed/54,0,1))**2;
          const old=this.collapseSupports;
          collapsePose.old=old;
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
          this.drawDebris(ctx);
          ctx.restore();
          return;
        }
        const rise=this.reset ? this.reset*.22 : 0;
        const turn=this.invert>0 ? ease(1-this.invert/54)*Math.PI : 0;
        const fill=this.invert>0 ? 0 : this.remaining/spec.sand[this.phase];
        const center=this.centerSupport();
        const parts=this.formation(center).filter(Boolean).sort((a,b)=>(a.depth??0)-(b.depth??0));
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
            if(supports[part.i]===0) ctx.filter='brightness(.70) saturate(.83)';
            else if(hit[part.i]>5) ctx.filter='brightness(1.14)';
            sprite(ctx,part.art,sx,bottom,0,0,1,part.mirror);
            ctx.restore();
            sprite(ctx,'cary-cap',sx,bottom-supportHeight+5);
          };

          ctx.globalAlpha=this.reset?Math.max(.15,1-this.reset/53):1;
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
        if(this.remaining<72 || this.invert) sparkRing(ctx,x,y-100,64,this.tick);
        for(const lane of this.lanes){
          const lx=lane.x-api.G.cam.x;
          floorMark(ctx,lx,y,lane.width,this.tick,0,lane.t<10);
          const impact=lane.t<=0, age=-lane.t;
          const frame=impact?8+Math.min(7,Math.floor(age/2)):(this.tick>>2)%8;
          ctx.globalAlpha=impact?limit(1-age/15,0,1):lane.t<14?.67:.32;
          atlas(ctx,'cary-sands',frame%8,Math.floor(frame/8),32,110,lx,y-55,lane.width,110);
          if(impact){
            // Only the actual impact sends grains along the floor of the marked lane.
            for(let grain=0;grain<14;grain++){
              const side=grain%2?-1:1;
              const spread=lane.width*(.22+(grain%7)*.04);
              const px=lx+side*(spread+age*(.75+(grain%3)*.26));
              const py=y-1-Math.max(0,age*(1.15+(grain%5)*.26)-age*age*.11);
              rect(ctx,px,py,grain%4===0?2:1,1,grain%3===0?'#ffedbd':'#ba8ac8');
            }
          }
          ctx.globalAlpha=1;
        }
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

  function jorBolt(api,m,angle,color) {
    const shot=api.newShot(m.x,m.y,Math.cos(angle)*3.1,Math.sin(angle)*3.1,0,color,3,'boss');
    shot.jorBolt=true;
    shot.draw=function(ctx){
      const x=this.x-api.G.cam.x,y=this.y-api.G.cam.y;
      ctx.save();
      ctx.translate(Math.round(x),Math.round(y));
      ctx.rotate(Math.atan2(this.vy,this.vx));
      const frozen=this.frozenT>0;
      if(frozen) ctx.filter='saturate(.45) hue-rotate(210deg) brightness(1.2)';
      const frame=frozen?0:((240-this.life)>>2)%8;
      const painted=atlas(ctx,'jor-bolts',frame,m.i-1,26,16,-5,0);
      if(!painted) {
        rect(ctx,-4,-1,6,3,color);
        rect(ctx,-1,-2,3,5,color);
        rect(ctx,0,-1,2,3,'#fff0ce');
      }
      ctx.restore();
      if(frozen) api.frozenAura(ctx,x,y,8);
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
  }

  function jorLayer(ctx, name, frame, columns, w, h, x, y, px, py, opacity, scale=1) {
    const art = images[name];
    if (!ready(art)) return;
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.drawImage(art, frame % columns * w, Math.floor(frame / columns) * h, w, h,
      Math.round(x-px*scale),Math.round(y-py*scale),Math.round(w*scale),Math.round(h*scale));
    ctx.restore();
  }

  function jormadhra(e,api) {
    const b=bossBase(e,api), {spec}=b;
    primeJormadhraAudio(api.Snd);
    const names=['dwynara','dvernara','aelvara','fiadhra','morghara'];
    const home=b.x, left=e.ax*16+105, right=(e.ax+37)*16-105;
    const masks=names.map((art,i)=>({
      art, i, x:home, y:b.y-120, hp:spec.life[i], state:'orbit', time:0,
      frozenT:0, hit:0, dead:false, guardian:b, fromX:home, fromY:b.y-135, poseTick:0
    }));
    const stations=[[-83,-117],[-62,-155],[14,-167],[71,-142],[94,-99]];
    // These attachment points lie inside the body across all eighteen animation frames.
    const roots=[[-8,-112],[-7,-126],[4,-135],[8,-120],[9,-101]];
    const chins=[[-1,12],[0,13],[-4,12],[0,13],[6,12]];
    masks.forEach((mask,i)=>{mask.x=home+stations[i][0]; mask.y=b.y+stations[i][1];});
    const identity=['#ffcd82','#c9b99e','#d4e5a4','#ff9e58','#7ef9df'];
    const lunges=i=>i===0||i===4;
    const pitch=[.88,.75,1.14,.94,1.06];
    const windup=80, windEnd=183, windSettle=210, safeHeight=35;
    const windLeft=(e.ax+1)*16, windRight=(e.ax+38)*16;
    const shotSpread=[[],[-.15,0,.15],[0],[-.08,.08],[]];
    return Object.assign(b,{
      masks, center:-1, centralClock:0, direction:-1, velocity:0, headShift:0,
      moveClock:60, stride:0, facing:-1, turn:0, attackClock:94, attackCursor:1,
      dust:[], finalMusic:false, wind:-1, windClock:430, windHit:false,
      windStrength() {
        return this.wind<0?0:this.wind<windup
          ?.22*ease(this.wind/windup)
          :1-ease(limit((this.wind-windEnd)/(windSettle-windEnd),0,1));
      },
      tickWind() {
        if(this.wind<0){
          if(--this.windClock>0 || masks.some(mask=>!mask.dead && (mask.state==='warn'||mask.state==='strike')))return;
          this.wind=0;
          this.windHit=false;
          this.sound('windGather',this.x);
          api.caption(api.TR('Vendaval · suba nas plataformas!','Gale · get onto the platforms!'),windup);
        }
        this.wind++;
        if(this.wind===windup){
          this.sound('windRush',this.x);
          this.stir(this.x,.70);
          api.shake(4);
        }
        const p=api.G.player;
        if(this.wind>=windup&&this.wind<windEnd&&!this.windHit&&p.x>=windLeft&&p.x<=windRight&&p.y>this.y-safeHeight){
          const oldHP=api.G.hp;
          const oldInv=p.inv;
          api.hurtPlayer(1,p.x<this.x?this.x-18:this.x+18,'boss');
          this.windHit=api.G.hp<oldHP||p.inv>oldInv;
        }
        if(this.wind>=windSettle){
          this.wind=-1;
          this.windClock=435;
        }
      },
      drawWind(ctx,x,y) {
        if(this.wind<0)return;
        const strength=this.windStrength(), active=this.wind>=windup;
        const rush=active?Math.max(0,1-(this.wind-windup)/24):0;
        const {cam}=api.G;
        const left=Math.max(0,windLeft-cam.x), right=Math.min(ctx.canvas.width,windRight-cam.x);
        if(right<=left)return;
        const dangerY=y-safeHeight;
        ctx.save();
        ctx.beginPath();ctx.rect(left,dangerY,right-left,safeHeight);ctx.clip();
        // Broken bands of grit feed the same funnel, at different heights and speeds.
        const span=Math.max(1,windRight-windLeft);
        const elapsed=Math.max(0,this.wind-windup);
        const gustTravel=elapsed*3+Math.min(elapsed,24)*4;
        for(let i=0;i<56;i++){
          const band=i%4, side=(i>>2)%2?-1:1;
          const travel=this.wind*(3+band)+gustTravel;
          const phase=((i*79+travel)%span)/span;
          const reach=side<0?this.x-windLeft:windRight-this.x;
          if(reach<=0)continue;
          const px=x+side*reach*(1-phase);
          const py=y-4-band*6-Math.sin(phase*7+i)*3;
          const length=8+(i*7)%23+Math.round(rush*8);
          const taper=Math.min(1,phase*8,(1-phase)*7);
          ctx.globalAlpha=(active?.54:.50)*strength*taper;
          rect(ctx,px,py,length,band<2?2:1,band>1?'#bd8560':'#dca570');
          rect(ctx,px+(side<0?length-5:1),py-1,4,1,'#ffe5ae');
        }
        // The Pixel VFX dust stays under the safe platform height.
        jorLayer(ctx,'jor-dust',(this.wind>>1)%33,5,176,80,x,y-1,88,69,strength*.90);
        for(const side of [-1,1]){
          const range=side<0?this.x-windLeft:windRight-this.x;
          const wave=((this.wind*.016+side*.25+1)%1), drift=.16+.74*(1-wave);
          const opacity=strength*Math.sin(wave*Math.PI)*(.77+rush*.18);
          jorLayer(ctx,'jor-dust',Math.min(31,6+Math.floor(wave*26)),
            5,176,80,x+side*range*drift,y-1,88,70,opacity,1.22);
        }
        ctx.restore();

        if(!active){
          ctx.save();ctx.globalAlpha=.12+strength*1.75;
          const step=24;
          const worldStart=Math.ceil((left+cam.x-windLeft)/step)*step+windLeft;
          for(let world=worldStart;world-cam.x<right;world+=step){
            rect(ctx,world-cam.x,dangerY,5,1,'#ffe4aa');
          }
          ctx.restore();
        }

        // Register the authored loop to the floor, leaving room for its upper ring in frame.
        const frame=Math.floor(this.wind*2/5)%36;
        jorLayer(ctx,'jor-tornado',frame,6,288,224,x,y+1,144,221,
          active?strength:strength*.92,.93);
      },
      sound(key,x,rate,fallback) { jorSound(api,key,x,rate,fallback); },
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
          const shade=ctx.createRadialGradient(x,y-108,30,x,y-108,168);
          shade.addColorStop(0,'#201524');
          shade.addColorStop(.42,'#291a28');
          shade.addColorStop(1,'#291a2800');
          ctx.globalAlpha=wind*.69;
          ctx.fillStyle=shade;
          ctx.fillRect(x-168,y-276,336,336);
        }
        ctx.restore();
        jorLayer(ctx,'jor-leaves',Math.floor(t/4)%150,11,128,96,homeX-93,y-98,64,94,.42);
        jorLayer(ctx,'jor-leaves',(Math.floor(t/4)+51)%150,11,128,96,homeX+98,y-76,64,94,.52);
        jorLayer(ctx,'jor-incense',Math.floor(t/5)%48,6,68,48,homeX-123,y-1,29,39,.85);
        jorLayer(ctx,'jor-incense',(Math.floor(t/5)+22)%48,6,68,48,homeX+117,y,29,39,.92);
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
          if(frame<39) jorLayer(ctx,'jor-dust',frame,5,176,80,trail.x-api.G.cam.x,y,88,60,trail.opacity);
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
          m.state='warn'; m.time=spec.warning;
          m.targetX=limit(api.G.player.x,left-58,right+58);
          m.targetY=this.y-19-(m.i===2?34:0);
          this.sound('warn',m.x,pitch[m.i],'maskWarn');
          break;
        }
      },
      update() {
        this.debris();
        this.dust=this.dust.filter(trail=>++trail.age<97);
        if(!this.active||this.done) return;
        this.tick++;
        this.tickWind();
        this.moveClock++;
        const count=masks.filter(m=>!m.dead).length;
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
            const reach=lunges(m.i)?14:7;
            m.x=mix(m.x,ox-Math.sign(m.targetX-ox)*charge*reach,.18);
            m.y=mix(m.y,oy-(m.i===2?15:8)*charge,.18);
            if(--m.time===0){
              m.state='strike'; m.time=spec.lunge;
              m.fromX=m.x; m.fromY=m.y;
              if(lunges(m.i)) this.sound('lunge',m.x,pitch[m.i],'maskLunge');
            }
          }else if(m.state==='strike'){
            const progress=ease(1-m.time/spec.lunge);
            if(lunges(m.i)){
              m.x=mix(m.fromX,m.targetX,progress);
              m.y=mix(m.fromY,m.targetY,progress)-Math.sin(progress*Math.PI)*18;
              if(near({x:p.x,y:p.y-p.h/2},m.x,m.y,23,22)) api.hurtPlayer(1,m.x,'boss');
            }else if(m.time===spec.lunge-6 || (m.i===3 && m.time===spec.lunge-16)){
              const angle=Math.atan2(m.targetY-m.y,m.targetX-m.x);
              this.sound('shot',m.x,pitch[m.i],'maskShot');
              for(const a of shotSpread[m.i]) api.G.ents.push(jorBolt(api,m,angle+a,identity[m.i]));
            }
            if(--m.time<=0){
              m.state='recover'; m.time=36;
              if(lunges(m.i)){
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
        api.drawWheel(ctx,homeX,y-142,70,api.G.playFrames*.009,this.done?'#ff9a36':'#f4882f');
        ctx.restore();
        if(this.done) return;
        ctx.save(); ctx.imageSmoothingEnabled=false;
        const [sx,sy]=this.socket();
        const bodyScale=-this.facing;
        const vanish=1-.94*this.windStrength();
        ctx.save();
        ctx.globalAlpha*=vanish;
        const heads=jormadhraFactory ? masks.filter(m=>!m.dead).map(m=>{
          const [ox,oy]=roots[m.i], [cx,cy]=chins[m.i];
          const mx=m.x-api.G.cam.x, my=m.y-api.G.cam.y;
          return {i:m.i,state:m.state,tangible:this.tangible(m),hit:m.hit,time:m.time,
            frozen:m.frozenT>0,lunge:lunges(m.i),poseTick:m.poseTick,
            x:Math.round(mx),y:Math.round(my),rootX:x+ox*bodyScale,rootY:y+1+oy,
            chinX:mx+cx,chinY:my+cy};
        }) : null;
        const painted=heads && paintJormadhra(ctx,{
          x,y:y+1,boss:this,socketX:sx-api.G.cam.x,socketY:sy-api.G.cam.y,heads
        });
        if(!painted){
          for(const m of masks){
            if(m.dead || (m.state==='center' && Math.hypot(m.x-sx,m.y-sy)<7)) continue;
            const [offset,anchorY]=roots[m.i];
            const [chinX,chinY]=chins[m.i];
            const rootX=x+offset*bodyScale;
            const endX=m.x-api.G.cam.x+chinX,endY=m.y-api.G.cam.y+chinY;
            neck(ctx,rootX,y+1+anchorY,endX,endY,Math.sign(endX-rootX),this.tick+m.i*17,this.tangible(m)?1:.83);
          }
          ctx.save();
          ctx.translate(x,y+1);
          ctx.scale(bodyScale,1);
          const art=images['hydra-motion'];
          if (ready(art)) {
            const frame=Math.floor(this.stride)%18;
            ctx.drawImage(art,(frame%6)*196,Math.floor(frame/6)*190,196,190,-98,-190,196,190);
          } else sprite(ctx,'hydra',0,0);
          ctx.restore();
        }
        ctx.restore();
        this.drawTracks(ctx,y);
        this.drawWind(ctx,x,y);
        for(const m of masks){
          if(m.dead) continue;
          const mx=Math.round(m.x-api.G.cam.x), my=Math.round(m.y-api.G.cam.y);
          const center=m.state==='center';
          const tangible=this.tangible(m);
          if(m.state==='warn'){
            effectFrame(ctx,'mask',Math.floor((1-m.time/spec.warning)*23),mx,my,52,.77);
            const tx=m.targetX-api.G.cam.x, ty=m.targetY-api.G.cam.y;
            if(lunges(m.i)) {
              floorMark(ctx,tx,y,46,this.tick,1,m.time<18);
              ctx.globalAlpha=.48;
              path(ctx,[[mx,my],[tx,ty]],identity[m.i],1);
            }else{
              const aim=Math.atan2(ty-my,tx-mx), distance=Math.hypot(tx-mx,ty-my);
              ctx.globalAlpha=m.time<18?.79:.48;
              for(const offset of shotSpread[m.i]) {
                const angle=aim+offset;
                for(let t=17;t<Math.min(225,distance+60);t+=9) {
                  const pulse=3+(Math.floor(m.time/4)%2)*2;
                  const dx=mx+Math.cos(angle)*(t+pulse), dy=my+Math.sin(angle)*(t+pulse);
                  rect(ctx,dx-1,dy-1,4,4,'#281c24');
                  rect(ctx,dx,dy,2,2,identity[m.i]);
                }
              }
              target(ctx,tx,ty,this.tick,identity[m.i],7);
            }
            ctx.globalAlpha=1;
          }
          if(m.state==='moving'){
            const approach=1-m.time/spec.rotate;
            effectFrame(ctx,'mask',Math.floor(approach*23),mx,my,39,.45);
          }
          if(tangible && m.hit>0) effectFrame(ctx,'mask',(12-m.hit)*2,mx,my,46,.86);
          if(tangible){
            target(ctx,mx,my,this.tick,identity[m.i]);
            if(m.frozenT>0) api.frozenAura(ctx,mx,my,23);
          }
          if(!painted){
            ctx.filter=tangible?(m.hit>5?'brightness(1.38) saturate(.83)':'none'):'saturate(.48) brightness(.82)';
            sprite(ctx,m.art,mx,my+19,0,0,vanish*(tangible?1:.43));
            ctx.filter='none';
          }
          if(tangible){
            bar(ctx,mx-12,my+22,24,m.hp/spec.life[m.i],identity[m.i]);
            if(center) effectFrame(ctx,'mask',(this.tick>>2)%24,sx-api.G.cam.x,sy-api.G.cam.y+19,27,.48);
          }
        }
        this.drawDebris(ctx);
        ctx.restore();

      }
    });
  }

  function nwyasach(e,api) {
    const b=bossBase(e,api), {spec}=b;
    const plateBreakHp=spec.maxHp/2;
    const patterns=[['sweep','fall','fury'],[],['portals','hands','portals','pull']];
    const core={x:b.x+4,y:b.y-94};
    const seam={x:core.x,y:core.y,guardian:b,frozenT:0};
    const clamps=[-1,1].map(side=>({side,x:b.x+side*122,y:b.y-58,hp:spec.clampHP,renew:0,flash:0,releasedAt:0,rope:[]}));
    const innerLeft=e.ax*16+36, innerRight=(e.ax+40)*16-34;
    const pullWarn=26, pullActive=44, pullRest=20, pullPeriod=pullWarn+pullActive+pullRest;
    const sweepSpeed=6.8, sweepDuration=53, sweepReturn=79;
    const slamDelays=[22,37,52,67], gravityImpacts=[48,72], gravityReach=52;
    return Object.assign(b,{
      core, seam, phase:0, hp:spec.maxHp, mode:'wait', clock:55, patternIndex:0,
      effect:'sweep', lanes:[], hands:[], anchorX:b.x, clamps,
      sweepWaves:[],
      seamClock:0, seamTimeUsed:false, fissureAge:0, coreReveal:0, coreDefeatAt:null, coreBorn:0,
      looseChain(clamp) {
        return clamp.hp === 0;
      },
      updateLooseChains() {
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
      revealed() { return this.phase===2 && this.coreReveal>0; },
      shotState(){
        if(this.phase===0) return !clamps[1].hp?'chainLeft':!clamps[0].hp?'chainRight':'chains';
        if(this.phase===1) return seam.frozenT>0?'held':'seam';
        return this.revealed()?'gold':'perc';
      },
      objective() {
        const prompts=[
          !clamps[1].hp
            ? ['Rompa a presilha esquerda de Nwyasách.','Break Nwyasách’s left clasp.']
            : !clamps[0].hp
              ? ['Rompa a presilha direita de Nwyasách.','Break Nwyasách’s right clasp.']
              : ['Rompa as duas presilhas de Nwyasách.','Break both of Nwyasách’s clasps.'],
          ['Destrua a placa pela fenda antes que a corrente esquerda volte.','Break the breastplate through the fissure before the left chain returns.'],
          this.revealed()
            ? ['Acerte o núcleo revelado de Nwyasách.','Shoot Nwyasách’s revealed core.']
            : ['Dispare a Percepção no vazio da armadura.','Fire Perception into the void in the armor.']
        ];
        return api.TR(...prompts[this.phase]);
      },
      wait(clock) {
        this.mode='wait';this.clock=clock;this.lanes=[];this.hands=[];this.sweepWaves=[];
      },
      portalLanes(x,side,stagger,delay) {
        for(const offset of stagger){
          const laneX=limit(x+side*offset,innerLeft,innerRight);
          if(this.lanes.some(lane=>Math.abs(lane.x-laneX)<44&&Math.abs(lane.delay-delay)<43)) continue;
          this.lanes.push({x:laneX,delay});
          delay+=17;
        }
      },
      choose() {
        const p=api.G.player, pattern=patterns[this.phase];
        this.effect=pattern[this.patternIndex++ % pattern.length];
        this.mode='warning';this.clock=this.effect==='fury'?46:spec.warning[this.phase];
        this.anchorX=limit(p.x,innerLeft+28,innerRight-28);
        this.direction=p.x<this.x?-1:1;
        this.lanes=[];
        this.sweepWaves=this.effect==='sweep'?[{side:this.direction,at:0},{side:-this.direction,at:sweepReturn}]:[];
        const ahead=p.vx<-.4?-1:p.vx>.4?1:this.direction;
        if(this.effect==='fury'){
          this.lanes=[0,52,-49].map((off,i)=>({
            x:limit(this.anchorX+ahead*off,innerLeft,innerRight),impact:18+i*24,reach:24+i*2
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
        this.hands=this.effect==='hands'?[{side:this.direction,offset:0},{side:-this.direction,offset:14}]:[];
        const shadow=this.effect==='portals'||this.effect==='hands'||this.effect==='pull';
        this.cue(shadow?'gravityWarn':'chainLift',this.anchorX,'tink');
      },
      openFissure() {
        this.phase=1;this.seamTimeUsed=false;
        this.seamClock=spec.fissureWindow;this.fissureAge=0;
        for(const clamp of clamps) clamp.renew=0;
        this.wait(0);
        this.cue('armorOpen',core.x,'door');
        this.notice={type:'open',until:api.G.playFrames+72};
        this.burst(core.x,core.y,16,lavender);
      },
      closeFissure() {
        this.clearSeamTime();
        this.phase=0;this.patternIndex=0;
        Object.assign(clamps[0],{hp:spec.clampHP,renew:0,flash:0});
        this.wait(48);
        this.cue('stoneLock',core.x,'tink');
        this.notice={type:'return',until:api.G.playFrames+72};
      },
      clearSeamTime() {
        seam.frozenT=0;
        if(api.G.frozen===seam) api.G.frozen=null;
      },
      breakPlate() {
        this.clearSeamTime();
        this.phase=2;this.patternIndex=0;
        this.wait(33);
        this.cue('claspBreak',core.x,'shatter');
        this.burst(core.x,core.y,44,[...lavender,...gold]);
        api.shake(8);
        this.notice={type:'broken',until:api.G.playFrames+72};
      },
      strike() {
        this.mode='attack'; this.clock=0;
        if(this.effect==='sweep'||this.effect==='hands') this.cue('chainSweep',this.x,'shoot');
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
            if(age<0||age>=sweepDuration) continue;
            const x=body+wave.side*(age*sweepSpeed-24);
            if(Math.abs(p.x-x)<21&&p.y>this.y-18&&p.y<=this.y+4) api.hurtPlayer(1,x,'boss');
          }
          if(t>=sweepReturn+sweepDuration) this.wait(33);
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
        }else if(this.effect==='hands'){
          for(const hand of this.hands){
            const [x,y]=this.handPosition(hand), age=t-hand.offset;
            if(age>4&&age<43&&!hand.connected&&near({x:p.x,y:p.y-p.h/2},x,y,28,19)){
              hand.connected=true;
              api.moveX(p,Math.sign(body-p.x)*2.5);
              api.hurtPlayer(1,x,'boss');
            }
          }
          if(t>=71) this.wait(22);
        }else{
          const distance=Math.abs(body-p.x), force=this.eclipsePullForce(p);
          if(force) api.moveX(p,force);
          for(const f of this.particleSet){
            f.vx+=(body-f.x)*.0018;f.vy+=(core.y-f.y)*.0018;
          }
          if(t%9===0) this.burst(body+Math.sin(t*.91)*140,this.y-35-Math.cos(t)*14,4,lavender);
          if(gravityImpacts.includes(t)){
            this.cue('chainFall',body,'slam');this.impact(body,this.y);api.shake(6);
            if(distance<gravityReach&&p.y>this.y-75) api.hurtPlayer(1,body,'boss');
          }
          if(t>=88) this.wait(22);
        }
      },
      handPosition(hand) {
        const age=this.mode==='warning'?0:this.clock-hand.offset;
        const t=limit(age/28,0,1),returnT=limit((age-38)/24,0,1);
        const side=hand.side;
        const startX=this.x+side*23,endX=side===this.direction?this.anchorX:this.x+side*104;
        return [mix(startX,endX,ease(t)*(1-returnT)),this.y-mix(94,24,ease(t)*(1-returnT))];
      },
      eclipsePullForce(player) {
        const dx=this.x-player.x, distance=Math.abs(dx);
        return distance<188&&distance>7 ? Math.sign(dx)*Math.min(1.725,(1-distance/206)*2.1) : 0;
      },
      fissurePull() {
        const frame=this.fissureAge%pullPeriod;
        const side=Math.floor(this.fissureAge/pullPeriod)%2===0?-1:1;
        const exert=limit((frame-pullWarn)/9,0,1)*limit((pullWarn+pullActive-frame)/12,0,1);
        const slide=frame<pullWarn ? ease(frame/pullWarn) :
          1-ease(limit((frame-pullWarn-pullActive)/pullRest,0,1));
        return {side,frame,exert,slide};
      },
      pullPlayer() {
        const {side,frame,exert}=this.fissurePull(), p=api.G.player;
        if(frame===1) this.cue('gravityWarn',this.x+side*80,'tempo');
        if(exert===0||api.G.dead||api.G.lock||Math.abs(p.x-this.x)>230||Math.abs(p.y-this.y)>167) return;
        const endpoint=limit(this.x+side*145,innerLeft+23,innerRight-23);
        const room=(endpoint-p.x)*side;
        if(room<=0) return;
        const force=(api.G.opts.assist ? .7625 : 1.45)*exert;
        api.moveX(p,side*Math.min(room,force));
      },
      drawFissurePull(ctx,x,y,side,frame,exert) {
        if(frame>=pullWarn+pullActive) return;
        const nearFloor=y-7, warning=frame<pullWarn;
        ctx.save();
        ctx.globalAlpha=warning?.67:.5+exert*.45;
        for(let i=0;i<5;i++){
          const px=x+side*(23+i*24+(warning?0:frame%12));
          path(ctx,[[px-side*5,nearFloor-4],[px,nearFloor],[px-side*5,nearFloor+4]],'#372149',3);
          path(ctx,[[px-side*5,nearFloor-4],[px,nearFloor],[px-side*5,nearFloor+4]],'#e2b1f1',1);
        }
        if(!warning) for(let i=0;i<12;i++){
          const progress=((frame*1.7+i*29)%116)/116;
          const px=x+side*mix(-175,138,progress);
          const py=y-12-i%4*12-Math.sin(progress*Math.PI)*(12+i%3*4);
          atlas(ctx,'guardian-shards',((this.tick>>2)+i)%8,2,13,13,px,py,7,7);
        }
        ctx.restore();
      },
      update() {
        this.debris();
        if(!this.active||this.done) return;
        this.tick++;
        this.updateLooseChains();
        if(this.phase===1){
          if(seam.frozenT>0){
            if(--seam.frozenT===0) this.clearSeamTime();
          }else if(--this.seamClock<=0) this.closeFissure();
          if(this.phase===1){
            this.fissureAge++;
            this.pullPlayer();
          }
          return;
        }
        if(this.phase===0) for(const clamp of clamps){
          if(clamp.flash>0) clamp.flash--;
          if(clamp.renew>0&&--clamp.renew===0){
            clamp.hp=spec.clampHP;
            this.cue('stoneLock',clamp.x,'tink');
            this.burst(clamp.x,clamp.y,9,gold);
          }
        }
        if(this.phase===2&&this.coreReveal>0) this.coreReveal--;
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
        clamp.renew=clamp.side<0?spec.clampRenew:0;
        if(clamp.side>0) this.breakArenaWall?.();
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
        if(this.phase===0&&a.mode==='gold'){
          const clamp=clamps.find(c=>c.hp&&near(a,c.x,c.y,16,16));
          if(clamp) return this.hitClamp(clamp,a);
        }
        const onCore=near(a,core.x,core.y,this.phase===1?19:23,this.phase===1?24:23);
        if(!onCore) return false;
        if(a.mode==='perc'){
          if(this.phase!==2||!api.G.rings.includes('perc')) return false;
          const first=!this.revealed();
          this.coreReveal=spec.coreWindow;
          if(first){
            this.coreBorn=this.tick;
            this.cue('armorOpen',core.x,'door');
            this.burst(core.x,core.y,18,lavender);
          }
          return true;
        }
        if(a.mode==='tempo'){
          if(this.phase!==1||!api.G.rings.includes('tempo')) return false;
          if(!this.seamTimeUsed){
            this.seamTimeUsed=true;
            api.freeze(seam,a);seam.frozenT=spec.frozen;
          }
          return true;
        }
        const canHit=this.phase===1||this.revealed();
        if(a.mode!=='gold'||!canHit){api.Snd.fx('tink');return true;}
        if(this.flash>0) return true;
        this.flash=11;
        this.hp=Math.max(this.phase===1?plateBreakHp:0,this.hp-spec.arrowDamage);
        this.arrowImpact(a.x,a.y);
        api.Snd.fx('gild');this.burst(core.x,core.y,13,this.phase===1?[...gold,...lavender]:lavender);
        if(this.phase===1&&this.hp===plateBreakHp) this.breakPlate();
        else if(this.hp===0){
          this.coreReveal=0;this.coreDefeatAt=api.G.tick;
          this.finish();
        }
        return true;
      },
      drawBurden(ctx,x,y) {
        const frame=Math.floor(api.G.playFrames/3)%24;
        const bob=Math.round(Math.sin(api.G.playFrames*Math.PI/36)*3);
        ctx.save();
        ctx.imageSmoothingEnabled=false;
        atlas(ctx,'atlas-eclipse',frame%6,Math.floor(frame/6),320,240,x,y+bob,160,120);
        ctx.restore();
      },
      drawCore(ctx,x,y) {
        const start=this.tick-this.coreBorn;
        const frame=this.coreDefeatAt!==null
          ? 44+Math.min(11,Math.floor((api.G.tick-this.coreDefeatAt)*12/43))
          : this.coreReveal<=28
            ? 34+Math.min(9,Math.floor((28-this.coreReveal)*10/28))
            : start<24
              ? Math.floor(start*10/24)
              : 10+Math.floor((start-24)/3)%24;
        const shown=atlas(ctx,'atlas-core-singularity',frame%8,Math.floor(frame/8),156,120,x,y);
        if(!shown&&this.revealed()){
          const fallback=6+(Math.floor(start/5)%8);
          atlas(ctx,'atlas-dark-core',fallback%6,Math.floor(fallback/6),78,78,x,y);
        }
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
      drawAttack(ctx,x,y) {
        if(this.mode==='warning'||this.mode==='attack') {
          const warn=this.mode==='warning', t=warn?0:this.clock;
          const cx=this.anchorX-api.G.cam.x;
          if(this.effect==='fury'){
            for(const lane of this.lanes){
              const ix=lane.x-api.G.cam.x, age=t-lane.impact;
              if(age<9) floorMark(ctx,ix,y,lane.reach*2,this.tick,2,!warn&&age>=-6);
              if(!warn&&age>=-6&&age<11){
                const side=lane.x<this.x?-1:1;
                const drop=limit((age+6)/6,0,1)*(1-limit(age/11,0,1));
                this.chainSegment(ctx,x+side*63,y-155,ix,y-79+drop*77,12);
                if(age>=0) sparkRing(ctx,ix,y-3,9+age*2,this.tick,1-age/11);
              }
            }
          }else if(this.effect==='sweep'){
            for(const wave of this.sweepWaves){
              const age=t-wave.at, side=wave.side;
              if((warn&&wave.at===0)||(!warn&&age>=-21&&age<0)){
                const left=Math.max(innerLeft,Math.min(this.x-side*45,this.x+side*358))-api.G.cam.x;
                const right=Math.min(innerRight,Math.max(this.x-side*45,this.x+side*358))-api.G.cam.x;
                floorMark(ctx,(left+right)/2,y,right-left,this.tick,2,warn?this.clock<17:age>=-12);
                for(let i=23;i<280;i+=25){
                  const px=x+side*i;
                  if(px<left||px>right) continue;
                  path(ctx,[[px-side*5,y-9],[px,y-6],[px-side*5,y-3]],'#edb1b7',1);
                }
              }else if(!warn&&age>=0&&age<sweepDuration){
                const front=x+side*(age*sweepSpeed-24),tail=x+side*(age*sweepSpeed*.56-13);
                this.chainSegment(ctx,x,y-98,tail,y-29);
                this.chainSegment(ctx,tail,y-29,front,y-9);
                sparkRing(ctx,front,y-10,12,this.tick,.75);
              }
            }
          }else if(this.effect==='fall'){
            for(const lane of this.lanes){
              const lx=lane.x-api.G.cam.x, age=t-lane.impact;
              const drop=limit((age+22)/22,0,1)**1.45;
              const drawBack=ease(limit(age/19,0,1));
              const tip=warn?y-154:mix(y-160,y,drop*(1-drawBack*.79));
              if(warn||age<19){
                if(warn||age<=0) floorMark(ctx,lx,y,36,this.tick,2,warn?this.clock<18:age>=-8);
                this.chainSegment(ctx,lx,y-209,lx,tip,12);
              }
            }
          }else if(this.effect==='portals'){
            for(const lane of this.lanes){
              const ix=lane.x-api.G.cam.x,age=t-lane.delay;
              if(warn||(age>=-18&&age<30)) floorMark(ctx,ix,y,56,this.tick,2,!warn&&age>=22);
              if(!warn&&age>=0&&age<77){
                const frame=age>>2;
                ctx.save();
                ctx.globalAlpha*=limit((77-age)/10,0,1);
                atlas(ctx,'atlas-portals',frame%6,Math.floor(frame/6),96,80,ix,y-35);
                ctx.restore();
              }
            }
          }else if(this.effect==='hands'){
            for(const hand of this.hands){
              const [hx,hy]=this.handPosition(hand);
              const px=hx-api.G.cam.x,py=hy-api.G.cam.y;
              if(warn){
                ctx.globalAlpha=.38;
                path(ctx,[[px,py],[hand.side===this.direction?cx:x+hand.side*104,y-23]],'#d7a3ee',2);
                ctx.globalAlpha=1;
              }
              if(!warn){
                const sourceX=x+hand.side*17,sourceY=y-94;
                const wave=Math.sin(t*.23+hand.side)*7;
                const reach=[[sourceX,sourceY],[mix(sourceX,px,.35),mix(sourceY,py,.36)+wave],
                  [mix(sourceX,px,.74),mix(sourceY,py,.70)-wave*.4],[px,py+12]];
                ctx.globalAlpha=.79;
                path(ctx,reach,'#1f142b',11);
                path(ctx,reach,'#482960',6);
                path(ctx,reach,'#885ab1',1);
                ctx.globalAlpha=1;
              }
              ctx.save();ctx.translate(px,py);ctx.scale(hand.side<0?1:-1,1);
              sprite(ctx,'shadow-combat',13,23,0,0,warn?.56:.98);
              ctx.restore();
            }
          }else{
            for(let i=0;i<5;i++){
              const radius=warn?27+i*24:24+(i*29+84-t*2.2)%139;
              if(radius>1) arc(ctx,x,y-22,radius,radius*.27,0,0,Math.PI*2,i%2?'#a35ebc':'#653e89',warn?1:2);
            }
            effectFrame(ctx,'gravity',(this.tick>>2)%24,x,y-22,
              warn?81:Math.round(96+Math.sin(t*.08)*23),warn?.35:.85);
            floorMark(ctx,x,y,gravityReach*2,this.tick,2,!warn&&gravityImpacts.some(at=>t>=at-11&&t<=at));
          }
        }
      },
      draw(ctx) {
        const [x,y]=this.coords();
        const px=Math.round(core.x-api.G.cam.x), py=Math.round(core.y-api.G.cam.y);
        api.drawWheel(ctx,x,y-149,65,api.G.playFrames*.009,this.done?'#7c667b':'#b38362');
        if(this.hideBody) return;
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
        const pull=this.phase===1?this.fissurePull():null;
        this.drawBurden(ctx,x+1,Math.max(58,y-169));
        // Behind the rear lip of the raised nave. Both renderers share this pass.
        const lip=y-17;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x-190,lip-280,380,280);
        ctx.clip();
        const bodyOpen=this.phase===2&&sprite(ctx,'atlas-open',x,y+2);
        if(!bodyOpen) sprite(ctx,'atlas',x+strain,y+2);
        ctx.restore();
        // The far edge casts a narrow, cool shadow up the hem.
        ctx.save();
        const shade=ctx.createLinearGradient(0,lip-13,0,lip+3);
        shade.addColorStop(0,'rgba(15,12,40,0)');
        shade.addColorStop(.93,'rgba(15,12,40,.74)');
        shade.addColorStop(1,'rgba(15,12,40,0)');
        ctx.fillStyle=shade;
        ctx.globalAlpha=.26;
        for(let half=68;half<=100;half+=8)ctx.fillRect(x-half,lip-13,half*2,16);
        ctx.globalAlpha=1;
        const rim=ctx.createLinearGradient(x-100,0,x+100,0);
        rim.addColorStop(0,'rgba(144,145,192,0)');
        rim.addColorStop(.22,'rgba(144,145,192,.64)');
        rim.addColorStop(.78,'rgba(144,145,192,.64)');
        rim.addColorStop(1,'rgba(144,145,192,0)');
        ctx.fillStyle=rim;
        ctx.fillRect(x-100,lip,200,1);
        ctx.restore();
        if(!this.done) this.drawLooseChains(ctx);
        if(this.phase===1){
          const fracture=Math.min(2,Math.floor((spec.maxHp-this.hp)*3/plateBreakHp));
          atlas(ctx,'atlas-fissure',(this.tick>>3)%4,fracture,48,56,px,py);
          ctx.save();
          ctx.globalCompositeOperation='lighter';
          ctx.globalAlpha=.40;
          atlas(ctx,'atlas-fissure',(this.tick>>3)%4,fracture,48,56,px,py);
          ctx.restore();
          target(ctx,px,py,this.tick,seam.frozenT>0?'#9ef2eb':'#f9a9bd',22);
          if(seam.frozenT>0) api.frozenAura(ctx,px,py,22);
          this.drawFissurePull(ctx,x,y,pull.side,pull.frame,pull.exert);
        }else if(this.phase===2){
          ctx.save();
          ctx.beginPath();
          for(const [dx,dy] of [[-21,-13],[-17,-22],[-7,-24],[3,-22],[13,-24],[20,-19],[25,-9],[20,1],[17,13],[9,22],[2,26],[-8,25],[-16,18],[-23,9],[-25,-3]]){
            ctx.lineTo(px+dx,py+dy);
          }
          ctx.closePath();ctx.clip();
          if(!bodyOpen) rect(ctx,px-25,py-25,50,52,'#140c22');
          if(this.revealed()){
            this.drawCore(ctx,px,py);
          }else{
            ctx.globalAlpha=.5;
            const frame=(this.tick>>2)%24;
            atlas(ctx,'atlas-void',frame%6,Math.floor(frame/6),52,42,px,py);
          }
          ctx.restore();
          if(this.coreDefeatAt!==null&&api.G.tick-this.coreDefeatAt<43)this.drawCore(ctx,px,py);
          if(!this.done) target(ctx,px,py,this.tick,this.revealed()?'#ffd482':'#cbb0e9',this.revealed()?19:23);
          for(let k=0;k<8;k++){
            const a=this.tick*.036+k*.785,r=70+k%3*8;
            atlas(ctx,'guardian-shards',(k+(this.tick>>3))%8,2,13,13,x+Math.cos(a)*r,y-104+Math.sin(a)*r,11,11);
          }
        }
        this.drawAttack(ctx,x,y);
        this.drawDebris(ctx);
        ctx.restore();

      }
    });
  }

  window.FFGuardians = {
    syncHud, prepareFoley, playCue, drawGroundImpact, drawTimeStop,
    drawFortuneWheel: wheel,
    aimArrow(game,player){
      if(game.map?.id!=='ed') return player.aim;
      const boss=game.ents.find(e=>e.kind==='e'&&e.active&&!e.done&&e.core&&e.phase>0);
      if(!boss||(boss.phase===1&&game.res==='perc')||(boss.phase===2&&game.res==='tempo')) return player.aim;
      const dx=boss.core.x-player.x, dy=boss.core.y-(player.y-14);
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
