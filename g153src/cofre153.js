const cinematic153={harp:{light:'#d69b63',x:.53,y:.36},vault:{light:'#cf985a',x:.50,y:.40}};
MOTES.harp153={n:21,col:['#eed6a3','#bdbde8','#fff1cc'],vx:.06,vy:-.09,glow:1};
MOTES.vault153={n:19,col:['#efd193','#e6bb9e','#f0ddbb'],vx:.025,vy:-.08,glow:1};
function paintCinematic153(ctx,key){
  const light=cinematic153[key];
  ctx.save();
  ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=quietWeather.matches?.17:.17+.05*Math.sin(G.tick*.024);
  ctx.drawImage(glowSprite(light.light,82),Math.round(W*light.x)-82,Math.round(H*light.y)-82);
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation='source-over';
  if(!quietWeather.matches) drawMotes(ctx,key+'153',{x:0,y:0});
  ctx.drawImage(VIG(),0,0);
  ctx.restore();
}

function drawHarpNotes153(ctx,x,y,age){
  if(quietWeather.matches || age<0 || age>390) return;
  ctx.save();
  for(let i=0;i<6;i++){
    const t=age-i*58;
    if(t<0||t>=65) continue;
    const px=Math.round(x+(i%2?1:-1)*(4+t*.13)), py=Math.round(y-t*.52);
    ctx.globalAlpha=Math.min(1,t/7)*(1-t/65)*.92;
    ctx.fillStyle='#ffe8ad';
    ctx.fillRect(px,py,3,2);
    ctx.fillRect(px+2,py-5,1,5);
    ctx.fillRect(px+3,py-5,2,1);
  }
  ctx.restore();
}

async function vaultEpilogue153(end,leave){
  const hair=artHairState(G.rings.slice(0,2));
  const orange=hair==='idhri_ov'||(!hair&&G.route.first==='iomadh');
  const variant=orange?'ov':'vo';
  const layers=[[`ff153/cofre-${variant}.webp`,'vault-plate-152',`ff152/cofre-${variant}.webp`]];
  if(G.flags.goldenNuvelho==='palace') layers.push(['ff152/nuvelho.webp','vault-nuvelho-152']);
  if(G.flags.beanStory?.inVault) layers.push(['ff152/ganso-e-harpa.webp','vault-goose-152']);
  const scene=document.createElement('section');
  scene.id='vault-epilogue-152';
  scene.setAttribute('aria-label',TR('Epílogo no Cofre Real de Myriadd','Epilogue in the Royal Vault of Myriadd'));
  async function addImage([url,style,fallback]){
    const image=new Image();image.src=url;image.className=style;image.alt='';
    scene.appendChild(image);
    try { await image.decode(); }
    catch {
      if(!fallback){image.remove();return;}
      image.src=fallback;
      try { await image.decode(); } catch { image.remove(); }
    }
  }
  const portrait=new Image();portrait.src='ff152/irlyn-rainha.webp';portrait.alt='';
  await Promise.all([...layers.map(addImage),portrait.decode().catch(()=>{})]);
  if(!end.isConnected||G.state!=='end') return;
  end.hidden=true;
  const fx=mkc(W,H), canvas=fx.getContext('2d');
  fx.className='vault-film-153';fx.setAttribute('aria-hidden','true');scene.appendChild(fx);
  $('stage').appendChild(scene);
  let frame=0;
  function film(){
    if(!scene.isConnected) return;
    canvas.clearRect(0,0,W,H);paintCinematic153(canvas,'vault');
    if(!quietWeather.matches) frame=requestAnimationFrame(film);
  }
  film();
  Snd.music(null);
  const music=new Audio('ff150/harpa.mp3');music.volume=.54;
  if(G.opts.sound) music.play().catch(()=>{});
  setTimeout(()=>{
    if(!scene.isConnected) return;
    Dlg.open('inys',TR('Sinto sua falta, meu irmão.','I miss you, brother.'),'normal',{
      portrait:portrait.naturalWidth?portrait:undefined,anchor:{x:.257,y:.345,feet:.93},onClose:showActions,
    });
  },3100);
  function showActions(){
    if(!scene.isConnected||G.state!=='end') return;
    Menu.show('',[
      {label:TR('Jogar novamente','Play again'),icon:'m_new',act:close(leave(startNew))},
      {label:TR('Voltar ao título','Back to title'),icon:'m_back',act:close(leave(openTitle))},
    ]);
    $('menu').classList.add('ending','end-actions-151');
    $('menu').classList.remove('onTitle','centered');
  }
  function close(action){return ()=>{cancelAnimationFrame(frame);music.pause();scene.remove();action();};}
}

const vault153=LEVELS.vault;
const vaultProps153={
  vault153_room:['sala-cofre.webp',1120,448],
  vault153_gold:['ouro-cofre.png',520,60],
  vault153_wool:['la-cofre.png',360,50],
  vault153_eggs:['ovos-cofre.png',270,32],
  beans150_gooseEgg:['gansa-ovo.png',112,48],
};
for(const [key,[file,width,height]] of Object.entries(vaultProps153)){
  ART_PNG[key]='ff153/'+file;
  ASSET_SPEC[key]={width,height,alpha:true,category:'decoration',required:true};
}
resize(vault153,35);
vault153.t.fill(T_SOLID);
carve(vault153,2,1,32,vault153.roomFloor-1);
Object.assign(vault153,{walkLeft:40,walkRight:518});
function moveVaultProp153(type,x,bottom){
  const item=vault153.ents.find(e=>e.type===type);
  item.tx=(x-8)/TS;
  if(bottom!==undefined) item.bottom=bottom;
}
moveVaultProp153('door',73);
moveVaultProp153('pedestal',280);
moveVaultProp153('cloudPiglet',110);
moveVaultProp153('beanHarp150',340,142);
moveVaultProp153('beanGoose150',390,147);
const palaceRoomBefore153=palaceRoomPlate;
palaceRoomPlate=function(id){return id==='vault'&&Art.get('vault153_room')?'vault153_room':palaceRoomBefore153(id);};
ENT.treasuryDisplay=e=>Object.assign(e,{
  layer:0,
  draw(ctx){
    const amount=arcanaVaultBalance(),wool=G.flags.goldenNuvelhoSkeins||0;
    const goose=G.flags.beanStory;
    const eggs=goose?.eggsCollected??Number(!!goose?.eggTaken);
    const onShelf=(key,tier,x,y)=>{
      const art=Art.get(key);
      if(!art||tier<1)return;
      const cell=art.width/5,height=art.height;
      ctx.drawImage(art,(tier-1)*cell,0,cell,height,
        Math.round(x-G.cam.x-cell/4),Math.round(y-G.cam.y-height/2),cell/2,height/2);
    };
    const placement=(key,x,y,scale=1)=>{
      const img=Art.get(key);if(!img) return;
      const width=img.width*scale/2,height=img.height*scale/2;
      ctx.drawImage(img,Math.round(x-G.cam.x-width/2),Math.round(y-G.cam.y-height),width,height);
    };
    onShelf('vault153_gold',[1,50,100,150,300].filter(need=>amount>=need).length,156,147);
    onShelf('vault153_wool',Math.min(5,wool),223,142);
    onShelf('vault153_eggs',Math.min(5,eggs),422,147);
    if(flag('guardian_mythril_g')) placement('treasury_relic_2x',308,161,.88);
    if(flag('guardian_mythril_i')) placement('treasury_relic_2x',252,161,.88);
  },
});

CHAPTERS.push({
  n:['Cofre Real cheio','Full Royal Vault'],
  go(){warp({audienceDone:1,mirante:1,royal_treasury:320,goldenNuvelho:'palace',goldenNuvelhoWool:true,
    goldenNuvelhoSkeins:5,guardian_mythril_g:1,guardian_mythril_i:1,
    beanStory:{stage:'grown',metGoose:true,memory:true,inVault:true,eggTaken:false,eggsCollected:5}},[],'vault','door');},
});

const gateBefore153=ENT.gate;
ENT.gate=e=>{
  const gate=gateBefore153(e);
  const open=gate.isOpen;
  gate.isOpen=function(){
    if(this.needs==='auth_iomadh' && (flag('i_won') || (flag('crossed') && G.rings.includes('perc')))) return true;
    if(this.needs==='auth_gilead' && (flag('g_won') || (flag('crossed') && G.rings.includes('tempo')))) return true;
    return open.call(this);
  };
  return gate;
};

function llewStandingX153(player,dir){
  for(const dx of [-43,-33,43,33].map(n=>n*(dir||1))){
    const x=player.x+dx,col=Math.floor(x/TS),row=Math.floor((player.y+2)/TS);
    if(x<14||x>G.map.w*TS-14) continue;
    const base=tileAt(col,row);
    if((base===T_SOLID||base===T_ONEWAY)&&tileAt(col,row-1)===T_EMPTY) return x;
  }
  return clamp(player.x-43*(dir||1),14,G.map.w*TS-14);
}
function paintLlewBridge153(ctx,t,runner){
  if(!G.map || !llewTravelsWithPlayer(G.map.id) || !llewPresentInScene()) return;
  const sheet=Art.get('llewlas_detail_2x');if(!sheet)return;
  const cell=1+Math.floor(t/7)%6;
  const x=runner-46-Math.round(Math.sin(t*.043)*3);
  ctx.drawImage(sheet,cell*136,0,136,104,x-34,88,68,52);
}
const oracleBeforeLlew153=Talk.oracle;
Talk.oracle=function*(...args){
  const alongside=llewTravelsWithPlayer(G.map.id)&&llewPresentInScene()&&!flag('llew_oracle_comment');
  yield* tail148(alongside?0:1,oracleBeforeLlew153.apply(this,args));
  if(alongside){
    yield* sayAt148(1,'llewlas','Guardarei vossas palavras. Lá em Éhrein, ficar ou partir já é pergunta que se faz à mesa.','I’ll remember your words. Back in Éhrein, we already ask at the supper table whether to stay or leave.');
    setFlag('llew_oracle_comment');saveGame();
  }
};

function showHarpNotes153(harp){
  if(quietWeather.matches)return;
  if(harp.notes)harp.notes.dead=true;
  const started=harp.playedAt;
  harp.notes={
    layer:3,
    update(){if(G.tick-started>390)this.dead=true;},
    draw(ctx){drawHarpNotes153(ctx,harp.x-G.cam.x,(harp.bottom??harp.y)-G.cam.y-22,G.tick-started);},
  };
  G.ents.push(harp.notes);
}
