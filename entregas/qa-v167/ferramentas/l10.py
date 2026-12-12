for first in ['iomadh','gilead']:
    result=ev("""first=>{
      const {G:g,Menu,warp,loadMap,Story,Dlg:d,Script,update}=__ff, trace=[],lines=[];
      Menu.close();warp({audienceDone:1,hasBow:1},[],'garden','palace');g.opts.assist=true;
      function go(){
        for(let n=0;n<4000;n++){
          update();
          if(d.active){lines.push([g.map.id,d.who,d.full]);if(d.pendingChoice||d.choices)d.pick(0);else d.close()}
          if(!Script.gen&&!g.lock&&!d.active)return;
        }
        throw Error('bloqueio '+g.map.id+' '+JSON.stringify(lines.at(-1)));
      }
      function use(key){
        const e=g.ents.find(e=>e.id===key||e.to===key||e.type==='bgate'&&e.k===key||e.type===key);
        if(!e)throw Error(g.map.id+' sem '+key);
        Object.assign(g.player,{x:e.x,y:e.y,vx:0,vy:0});e.interact();go();trace.push(g.map.id);
      }
      const priest=()=>use('fortune_priest');
      go();priest();loadMap('out','mirante');go();
      for(const k of [first,first==='iomadh'?'gilead':'iomadh']){
        use(k);
        if(k==='iomadh'){
          priest();priest();use('ic');use('governor');use('ih');use('im');use('highwoods_river');use('podhraic');use('im');use('id');
        }else{use('gc');use('queen');use('gh');use('gm');use('gd')}
        const b=g.ents.find(e=>e.type==='boss');
        if(!b)throw Error('sem guardião '+g.map.id+' '+trace);
        b.done=true;Story.bossWon(b.kind,b);go();
        use(k==='iomadh'?'ih':'ga');
        if(k==='gilead')use('gh');
        use(k==='iomadh'?'im':'gm');
        const h=g.ents.find(e=>e.type==='head');
        if(!h)throw Error('sem cabeceira '+g.map.id);
        Object.assign(g.player,{x:h.x,y:h.y});go();
        if(k===first){use(k==='iomadh'?'ih':'gh');use('BRIDGE')}
        else use('head');
      }
      priest();priest();use('ec');use('king');
      return [trace,g.route,g.rings,g.flags.cut_iomadh,g.flags.cut_gilead,g.flags.crossed,g.flags.consultation_required,
        lines.filter(l=>l[1]==='fortune_priest'||l[2].includes('outra vez')||l[1]==='king').map(l=>[l[0],l[2].slice(0,68)])]
    }""",first)
    print(first,result[:7])
    lines=result[-1]
    print(lines)
    assert result[1]['first']==first and result[5]
    assert result[6]==('oracle' if first=='iomadh' else 'hag')
    assert [m for m,s in lines if 'Você outra vez' in s]==['eh']
