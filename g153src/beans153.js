const beans150 = (() => {
  const clearing = LEVELS.witchclearing;
  const cloudName = 'bean_cloud';
  const planting = { x: Math.round(130.3 * TS + 8), y: 17 * TS };
  const fallSite = clearing.ents.find(e => e.type === 'hollowKing');
  const fallback = { x: fallSite.tx * TS + 8, y: fallSite.ty * TS };
  const props = [
    ['sack','saco_2x.png',28,32], ['growth','feijoeiro_2x.png',180,96],
    ['vine','feijoeiro-alto_2x.png',204,640], ['crown','../ff151/feijoeiro-nuvem_2x.png',364,400],
    ['harp','harpa_2x.png',32,44],
    ['goose','ganso_2x.png',224,48], ['gooseIdle','ganso-repouso_2x.png',112,48],

    ['memory','memoria-harpa-cena.webp',1600,900],
  ];
  for (const [id,file,width,height] of props) {
    ART_PNG['beans150_'+id] = 'ff150/'+file;
    ASSET_SPEC['beans150_'+id] = {width,height,alpha:id!=='memory',category:id==='memory'?'scene':'object',required:true};
  }
  const state = () => G.flags.beanStory ||= {};
  const carrying = () => G.flags.beanStory?.stage === 'carried';
  const sackName = ['Saco de feijões','Sack of beans'];
  const itemEntries = () => carrying() ? [{label:TR(...sackName),sub:TR('Item encontrado','Found item'),disabled:true}] : [];
  const siteFor = q => q.stage==='dropped' ? q : planting;
  const settled = q => q.stage==='planted' || q.stage==='grown';
  const growthTicks = 96;
  const award = 5;

  // O corpo pode cair durante um salto. O alfa do saco aterrissa na primeira superfície abaixo.
  function supportedFallY(x,y) {
    const column = Math.floor(x / TS);
    for (let row = Math.max(1, Math.ceil(y / TS)); row < clearing.h; row++) {
      const tile = clearing.t[row * clearing.w + column];
      if (tile === T_SOLID || tile === T_ONEWAY) return row * TS;
    }
    return fallback.y;
  }

  function recordFall(entity) {
    const q = state();
    if (q.stage) return;
    q.x = entity.x;
    q.fallY = entity.y;
    q.y = supportedFallY(entity.x,entity.y);
    q.stage = 'dropped';
    const site = G.ents.find(e => e.type === 'beanSite150');
    if (site) {
      site.dropHeight = Math.max(12,q.y - q.fallY + 34);
      site.velocity = 0;
    }
  }

  function paintCell(ctx,id,worldX,bottom,frame=0,count=1) {
    const img = Art.get('beans150_'+id);
    if (!img) return;
    const sourceW = img.width / count;
    const left = Math.round(worldX - G.cam.x - sourceW / 4);
    const y = Math.round(bottom - G.cam.y - img.height / 2);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img,frame*sourceW,0,sourceW,img.height,left,y,sourceW/2,img.height/2);
    ctx.restore();
  }

  function* plant(q) {
    const answer = yield* tail148(0,choose('idhri','Plantar os feijões?','Plant the beans?',[
      ['Plantar','Plant'],['Agora não','Not now'],
    ]));
    if (answer !== 0 || q.stage !== 'carried') return;
    Object.assign(q,planting,{stage:'planted'});
    saveGame();
  }

  ent(clearing,'beanSite150',fallSite.tx,fallSite.ty);
  ENT.beanSite150 = e => Object.assign(e,{
    layer:0,dropHeight:0,velocity:0,growth:0,
    update() {
      const q = state();
      if (!flag('hollow_king_defeated')) return;
      if (!q.stage) Object.assign(q,fallback,{stage:'dropped'});
      const position=siteFor(q);
      this.x=position.x;
      this.y=position.y;
      if (this.dropHeight>0) {
        this.velocity += .38;
        this.dropHeight = Math.max(0,this.dropHeight - this.velocity);
      }
      if (this.growth>0 && ++this.growth>growthTicks) this.growth=0;
      if (!this.dropHeight && !this.growth) nearestReadable(this,23);
    },
    label() {
      const q = state();
      if (q.stage==='dropped') return TR('Pegar o saco de feijões','Pick up the sack of beans');
      if (q.stage==='carried') return TR('Plantar os feijões','Plant the beans');
      if (q.stage==='planted') return TR('Examinar o broto','Examine the shoot');
      return TR('Subir pelo feijoeiro','Climb the beanstalk');
    },
    interact() {
      const q = state();
      if (G.lock || !near(this,23) || !q.stage || this.dropHeight || this.growth) return;
      if (q.stage==='dropped') {
        q.stage='carried';
        Snd.fx('check');
        caption(TR(...sackName),115,TR('Item encontrado','Found item'));
        saveGame();
      } else if (q.stage==='planted') {
        run(sayAt148(1,'idhri','Desse tamanho? Vai levar séculos para crescer.','That little thing? It’ll take centuries to grow.'));
      } else if (q.stage==='carried') run(plant(q));
      else Story.useDoor({to:cloudName,spawn:'base'});
    },
    arrowAt(a) {
      const q = state();
      if (q.stage!=='planted' || a.mode!=='tempo' ||
          Math.abs(a.x-this.x)>12 || a.y<this.y-32 || a.y>this.y+1) return false;
      q.stage='grown';
      this.growth=1;
      Snd.fx('tempo');
      puffFx(this.x,this.y-7,14,RING_COL.tempo,1.2,24,0);
      saveGame();
      return true;
    },
    draw(ctx) {
      const q = G.flags.beanStory;
      if (!q?.stage || !flag('hollow_king_defeated')) return;
      if (q.stage==='dropped') paintCell(ctx,'sack',q.x,q.y-this.dropHeight);
      if (!settled(q)) return;
      if (q.stage==='planted' || (this.growth && this.growth<29)) {
        paintCell(ctx,'growth',planting.x,planting.y,this.growth>=13 ? 1 : 0,3);
      }
    },
    drawVine(ctx) {
      const q=G.flags.beanStory;
      if (q?.stage!=='grown' || (this.growth && this.growth<29)) return;
      const reveal=this.growth ? Math.round(320*(this.growth-18)/(growthTicks-18)) : 320;
      // Entra na camada de terra para que a borda da grama esconda as pontas das raízes.
      const rootBottom=planting.y+7;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0,Math.round(rootBottom-G.cam.y-reveal),W,reveal);
      ctx.clip();
      paintCell(ctx,'vine',planting.x,rootBottom);
      ctx.restore();
    },
  });
  const drawClearingBehind=clearing.drawBehindTerrain;
  clearing.drawBehindTerrain=function(ctx,cam) {
    drawClearingBehind?.call(this,ctx,cam);
    G.ents.find(e=>e.type==='beanSite150')?.drawVine(ctx);
  };

  const hagTalk = Talk.hag;
  Talk.hag = function* (...args) {
    const hint = carrying();
    yield* tail148(hint ? 0 : 1,hagTalk.apply(this,args));
    if (hint) yield* sayAt148(1,'hag',
      'Reconheço esses feijões. Plantai-os no trecho livre entre as armaduras, a leste da clareira. Depois, acertai o broto com a flecha do Tempo. Vereis.',
      'I know those beans. Plant them on the clear ground between the suits of armour, east of the clearing. Then strike the shoot with the Arrow of Time. You’ll see.');
  };

  const cloud = mk(cloudName,25,16,{theme:'ehrein',music:'ehrein_wild',outdoor:true,combat:false});
  const platformWidth=8*TS;
  const platformLeft=(W-platformWidth)/2;
  const platformColumn=platformLeft/TS;
  const platformRow=11;
  cloud.spawns.base=[platformColumn+1,platformRow];
  deco(cloud,'cloudplat',platformColumn,platformRow);
  ENT.beanCloudFloor151 = e => Object.assign(e,{
    solid(){return {x:platformLeft,y:this.y,w:platformWidth,h:1,oneway:true};},
  });
  ent(cloud,'beanCloudFloor151',platformColumn,platformRow);
  ZONES[cloudName]=['Nuvem sobre Éhrein','Cloud above Éhrein'];
  ent(cloud,'beanReturn150',8.5,platformRow);
  ent(cloud,'beanHarp150',platformColumn+6.4,platformRow);
  ent(cloud,'beanGoose150',platformColumn+3.5,platformRow);
  // Coordenadas dos nichos, medidas sobre a captura da v149.
  ent(LEVELS.vault,'beanHarp150',(243-8)/TS,LEVELS.vault.spawns.door[1],{vault:true,bottom:147});
  ent(LEVELS.vault,'beanGoose150',(151-8)/TS,LEVELS.vault.spawns.door[1],{vault:true,bottom:147});

  ENT.beanReturn150 = e => Object.assign(e,{
    layer:0,
    update(){nearestReadable(this,20);},
    label(){return TR('Descer pelo feijoeiro','Climb down the beanstalk');},
    interact(){
      if (G.lock || !near(this,20)) return;
      run((function*(){
        Snd.fx('door');
        yield fadeTo(1,18);
        loadMap('witchclearing',null,planting.x-27,planting.y);
        G.cp={map:'witchclearing',x:planting.x-27,y:planting.y};
        saveGame();
        yield fadeTo(0,18);
      })());
    },
    draw(ctx){
      paintCell(ctx,'crown',this.x-32,this.y+121);
    },
  });

  let harpBuffer, harpVoice, harpGain, harpRequest=0;
  async function playHarp() {
    if (!G.opts.sound || !Snd.ctx) return;
    const ctx=Snd.ctx;
    const map=G.map;
    const request=++harpRequest;
    try {
      harpBuffer ||= fetch('ff150/harpa.mp3').then(response=>{
        if(!response.ok) throw Error(`Harpa: ${response.status}`);
        return response.arrayBuffer();
      }).then(bytes=>ctx.decodeAudioData(bytes));
      const buffer=await harpBuffer;
      if (request!==harpRequest || ctx!==Snd.ctx || G.map!==map || !G.opts.sound || G.state!=='play') return;
      stopHarp(false);
      harpVoice=ctx.createBufferSource();
      harpGain=ctx.createGain();
      harpGain.gain.value=.58;
      harpVoice.buffer=buffer;
      harpVoice.connect(harpGain);
      harpGain.connect(Snd.gain);
      const voice=harpVoice;
      const gain=harpGain;
      voice.onended=()=>{
        voice.disconnect();
        gain.disconnect();
        if(harpVoice===voice) { harpVoice=null; harpGain=null; }
      };
      voice.start();
    } catch(error) {
      harpBuffer=null;
      console.warn('Falha ao tocar a harpa',error);
    }
  }
  function stopHarp(cancelRequest=true) {
    if(cancelRequest) harpRequest++;
    if (!harpVoice) return;
    const time=Snd.ctx.currentTime;
    harpGain.gain.setTargetAtTime(0,time,.085);
    harpVoice.stop(time+.35);
    harpVoice=null;
    harpGain=null;
  }

  function* harpMemory(q) {
    const picture=Art.get('beans150_memory');
    if (!picture) return;
    const paint=ctx=>{
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(picture,0,0,W,H);
      paintCinematic153(ctx,'harp');
    };
    paint.density=4;
    paint.fullFrame=true;
    const previous=G.paint;
    const motes=G.paintMotes, song=Snd.want??Snd.song;
    yield fadeTo(1,16);
    setPaint(paint);
    G.paintMotes=null;
    Snd.music(null);
    playHarp();
    yield fadeTo(0,16);
    yield 640;
    yield fadeTo(1,16);
    setPaint(previous);
    G.paintMotes=motes;
    Snd.music(song);
    q.memory=true;
    saveGame();
    yield fadeTo(0,16);
  }

  ENT.beanHarp150 = e => Object.assign(e,{
    layer:0,
    visible(q){return !!this.vault===!!q.inVault;},
    update(){if(this.visible(state())) nearestReadable(this,22);},
    label(){return TR('Tocar a harpa','Play the harp');},
    interact(){
      const q=state();
      if(G.lock || !this.visible(q) || !near(this,22)) return;
      if(!q.memory && Art.get('beans150_memory')) run(harpMemory(q));
      else {
        this.playedAt=G.tick;
        playHarp();
        showHarpNotes153(this);
      }
    },
    draw(ctx){
      if(!this.visible(state())) return;
      const bottom=this.bottom??this.y;
      paintCell(ctx,'harp',this.x,bottom);
    },
  });

  function takeEgg(q,goose){
    q.eggTaken=true;
    q.eggsCollected=(q.eggsCollected||0)+1;
    G.flags.royal_treasury=arcanaVaultBalance()+award;
    goose.eggAnimation=1;
    Snd.fx('gild');
    caption(TR('Tesouro Real +5','Royal Treasury +5'),140,TR('Ovo de ouro','Golden egg'));
    saveGame();
  }

  function* takeGoose(q) {
    if (!q.metGoose) {
      q.metGoose=true;
      saveGame();
      yield* sayAt148(0,'idhri','Então era você que ele protegia… de quem vinha atrás do ouro.',
        'So it was you he was protecting… from the people who came for the gold.');
    }
    const answer=yield* tail148(0,choose('idhri','Quer vir comigo para Myriadd?','Would you like to come with me to Myriadd?',[
      ['Levar a gansa','Take the goose'],['Deixá-la aqui','Leave her here'],
    ]));
    if (answer!==0) return;
    q.inVault=true;
    q.away=true;
    saveGame();
  }

  ENT.beanGoose150 = e => Object.assign(e,{
    layer:0,eggAnimation:0,
    visible(q){return !!this.vault===!!q.inVault;},
    update(){
      const q=state();
      if (!this.visible(q)) return;
      if (this.eggAnimation && ++this.eggAnimation>65) this.eggAnimation=0;
      if (!this.vault || !q.eggTaken) nearestReadable(this,21);
    },
    label(){return this.vault ? TR('Recolher o ovo de ouro','Collect the golden egg') : TR('Examinar a gansa','Approach the goose');},
    interact(){
      const q=state();
      if(G.lock || !this.visible(q) || !near(this,21)) return;
      if(!this.vault) run(takeGoose(q));
      else if(!q.eggTaken) takeEgg(q,this);
    },
    draw(ctx){
      const q=state();
      if(!this.visible(q)) return;
      const bottom=this.bottom??this.y;
      if (!this.eggAnimation) {
        const idle=G.tick%240;
        const withEgg=(!this.vault||!q.eggTaken)&&Art.get('beans150_gooseEgg');
        paintCell(ctx,withEgg?'gooseEgg':'gooseIdle',this.x,bottom,idle>=172&&idle<188?1:0,2);
        return;
      }
      const pose=Math.min(3,Math.floor(this.eggAnimation/16));
      paintCell(ctx,'goose',this.x,bottom,pose,4);
    },
  });

  const previousLoad=loadMap;
  loadMap=function(...args) {
    stopHarp();
    const result=previousLoad.apply(this,args);
    if (args[0]===cloudName) {
      // Só o céu e a costa distante entram no enquadramento acima das nuvens.
      const [sky,coast]=G.bg;
      if(coast) G.bg=[sky,{...coast,offsetY:(coast.offsetY||0)+32}];
    }
    return result;
  };

  const visit=visitNimbus;
  visitNimbus=function(mapId) {
    visit.apply(this,arguments);
    const q=G.flags.beanStory;
    if(!q?.inVault) return;
    if(q.eggTaken&&q.eggsCollected===undefined) q.eggsCollected=1;
    if(!myriaddMaps.has(mapId)) q.away=true;
    else if(q.away) {
      q.away=false;
      q.eggTaken=false;
    }
  };
  return {recordFall,carrying,itemEntries};
})();

