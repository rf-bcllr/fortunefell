() => {
  const {G,I,Menu,Dlg,Script,warp,loadMap,palaceHome,palaceActivate,palaceSeconds,palaceActiveFood}=__ff;
  const {hurt,makeEnt,newNugget,sync,step,updatePlayer}=probe;
  const check=(ok,msg)=>{if(!ok)throw Error(msg);};
  const results={};
  Menu.close();
  warp({hasBow:1,audienceDone:1},[],'gm','hub');
  const home=palaceHome(), effects=home.benefits;
  check(home.learned.cloud && !effects.food && !effects.rest,'initial defaults');
  palaceActivate('rest','rest');palaceActivate('food','fish');
  check(effects.rest.frames===18000 && effects.food.frames===18000,'initial duration');
  const random=Math.random;
  try{
    G.hp=5;G.opts.assist=false;G.player.inv=0;Math.random=()=>.19999;
    hurt(1,G.player.x+20,'enemy');check(G.hp===5 && G.player.inv>0,'block before rest');
    G.player.inv=0;Math.random=()=>.2;
    hurt(1,G.player.x+20,'enemy');check(G.hp===4.5,'half heart');sync();
    const shell=document.querySelector('#arcanaHud .gi.half path');
    check(shell && getComputedStyle(shell).fill!==getComputedStyle(shell.nextElementSibling).fill,'half-heart fill');
    G.player.inv=0;Math.random=()=>.01;hurt(1);check(G.hp===3.5,'environment');
    G.player.inv=0;Math.random=()=>.85;hurt(1,100,'boss');check(G.hp===2.5,'boss');
    results.damage={block:0,ordinary:.5,environment:1,boss:1};
    home.levels.kitchen=2;
    check(palaceSeconds('food')===600 && palaceSeconds('rest')===300,'independent levels');
    palaceActivate('food','clay');check(effects.food.frames===36000 && effects.rest.frames===18000,'replace');
    const hit=(target,mode)=>{
      const b=target.hitBox();
      return target.arrowAt({x:b.x+b.w/2,y:b.y+b.h/2,mode});
    };
    const enemy=()=>makeEnt({type:'enemy',kind:'beetle',tx:18,ty:10});
    const e=enemy(),baseGold=G.gold;
    Math.random=()=>.15;hit(e,'gold');check(e.stage===1,'chance threshold');
    const target=enemy();Math.random=()=>.14999;hit(target,'perc');
    check(target.stage===2 && !target.dead && G.gold===baseGold,'proc with Perception');
    target.meleeAt(target.hitBox());check(target.dead && G.gold===baseGold,'shatter requires pickup');
    const king=makeEnt({type:'hollowKing',tx:27,ty:17});hit(king,'gold');
    check(king.stage===1,'miniboss excluded');
    loadMap('gd','hub');
    const guardian=G.ents.find(e=>e.type==='boss');guardian.begin();const hand=guardian.hands[0];
    guardian.arrowAt({x:hand.x,y:hand.y,mode:'gold'});check(hand.stage===1,'guardian excluded');
    results.clay={threshold:.15,common:true,minibossExcluded:true,guardianExcluded:true};

    palaceActivate('food','stew');
    const p=G.player;
    const collect=combat=>{const n=newNugget(p.x,p.y-12,true,combat);n.age=31;n.update();};
    const coins=G.gold;for(let i=0;i<5;i++)collect(true);
    check(G.gold===coins+6,'five combat coins');
    for(let i=0;i<5;i++)collect(false);
    check(G.gold===coins+11,'five treasure coins');
    const magnetic=newNugget(p.x+90,p.y-12,true,true);magnetic.age=40;magnetic.vx=0;magnetic.update();
    check(magnetic.vx<0,'larger collection radius');
    G.hp=G.maxHp-.5;G.up.rec=1;G.picked=14;collect(true);check(G.hp===G.maxHp,'heal ceiling');
    results.stew={combat:6,treasure:5,pickupDistance:90};
    loadMap('gm','hub');
    const down=I.down,pressed=I.pressed;
    const trial=(cloud,brake)=>{
      if(cloud)palaceActivate('food','cloud');else effects.food=null;
      const p=G.player;Object.assign(p,{x:100,y:48,vx:1.7,vy:-2,coyote:0,buffer:0,onGround:false,inv:100});
      G.lock=false;I.down=k=>!brake&&k==='right';I.pressed=()=>false;
      const start=p.x;let apex=p.y;
      for(let i=0;i<8;i++){updatePlayer(p);apex=Math.min(apex,p.y);}
      return [+(p.x-start).toFixed(3),+apex.toFixed(3)];
    };
    try{
      const normal=trial(false,false),cloud=trial(true,false),oldBrake=trial(false,true),newBrake=trial(true,true);
      check(JSON.stringify(normal)===JSON.stringify(cloud),'forward trajectory');
      check(newBrake[0]<oldBrake[0] && oldBrake[1]===newBrake[1],'air braking');
      loadMap('castle','exit');
      const fullJump=food=>{
        if(food)palaceActivate('food','cloud');else effects.food=null;
        const p=G.player;
        Object.assign(p,{x:850,y:192,vx:1.7,vy:0,onGround:true,coyote:0,buffer:0,jumpHeld:false});
        let yMin=p.y,frames=0;
        I.down=k=>k==='right'||k==='jump';
        I.pressed=k=>k==='jump'&&frames===0;
        do{updatePlayer(p);frames++;yMin=Math.min(yMin,p.y);}while(!p.onGround&&frames<100);
        check(frames>10 && frames<100,'full jump lands');
        return {distance:+(p.x-850).toFixed(2),height:+(192-yMin).toFixed(2),frames};
      };
      const baselineJump=fullJump(false),foodJump=fullJump(true);
      check(JSON.stringify(baselineJump)===JSON.stringify(foodJump),'full jump unchanged');
      results.cloud={normal,cloud,oldBrake,newBrake,baselineJump,foodJump};
    }finally{I.down=down;I.pressed=pressed;}
  }finally{Math.random=random;}
  loadMap('royal_bed','door');
  palaceActivate('food','clay');
  const ticks=n=>{for(let i=0;i<n;i++)step();};
  G.hitstop=0;ticks(60);
  check(effects.food.frames===36000,'palace pause');
  loadMap('gh','bridge');ticks(60);
  check(effects.food.frames===35940,'one second of gameplay '+effects.food.frames);
  const before=effects.food.frames;
  G.state='paused';ticks(5);G.state='play';
  Menu.show('test',[{label:'ok'}]);ticks(5);Menu.close();
  Dlg.open('idhri','test');ticks(5);Dlg.close();
  G.lock=true;ticks(5);G.lock=false;
  G.fade=G.fadeTo=.4;ticks(5);G.fade=G.fadeTo=0;
  __ff.run((function*(){yield 100;})());ticks(5);Script.gen=null;Script.wait=null;G.lock=false;
  check(effects.food.frames===before,'paused/menu/scene');
  effects.rest.frames=2;ticks(2);check(!effects.rest,'expiry');
  effects.food.frames=100;palaceActivate('food','clay');check(effects.food.frames===36000,'renew');
  home.levels.bed=3;check(palaceSeconds('rest')===900,'tier three');home.levels.bed=1;
  results.clock={palacePaused:true,active60:60,menuAndScenePaused:true,expiry:true,renewed:true};
  palaceActivate('rest','rest');home.found.clay=true;home.learned.clay=true;probe.saveGame();
  effects.rest.frames=12345;effects.food.frames=31231;G.state='paused';
  return results;
}
