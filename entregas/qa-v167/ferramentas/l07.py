def hook(route):
    r=route.fetch()
    src,tail=r.text().rsplit('\n})();',1)
    monitor="""
    window.framesQA=0;
    const ff=window.FFGuardians,install=ff.setJormadhraModel;
    ff.setJormadhraModel=f=>install.call(ff,async()=>{
      const m=await f(); if(!m)return m;
      const draw=m.draw.bind(m);
      m.draw=(...a)=>{const ok=draw(...a);if(ok)window.framesQA++;return ok};
      return m;
    });
    """
    route.fulfill(response=r,body=src+monitor+'\n})();'+tail)
p.route('**/jogo-d6ca5ca280fb.js*',hook)
p.add_init_script("""window.sounds=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(a.length===3)sounds.push(a);return start.apply(this,a)}""")
for suffix in ('','?semtextura=1'):
    p.goto('http://127.0.0.1:8766/myriadd/jogo.html'+suffix)
    ready()
    chapter('Guardião de Iomadh · Jörmadhra')
    ev("""()=>{const {G,Script,Dlg}=__ff;Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();
    const boss=window.cary=G.ents.find(e=>e.type==='boss');boss.begin();G.lock=false;G.fade=G.fadeTo=0;G.opts.assist=false}""")
    p.mouse.click(10,10)
    p.wait_for_function("framesQA>0",timeout=35000)
    p.wait_for_timeout(850)
    print(suffix,ev("""()=>{
      const b=cary,g=__ff.G,p=g.player,events=[];
      const sound=b.sound.bind(b);b.sound=(k,...a)=>{events.push(k);sound(k,...a)};
      function gale(h){
        p.x=b.x;p.y=b.y-h;p.inv=0;
        const hp=g.hp;
        b.wind=-1;b.windClock=1;
        for(let i=0;i<210;i++)b.tickWind();
        return [hp-g.hp,b.wind];
      }
      const high=gale(48),low=gale(0);
      const shot=m=>b.arrowAt({x:m.x,y:m.y,mode:'gold',vx:1,vy:0});
      const side=b.masks.find(m=>!b.tangible(m));
      const blocked=side&&[side.hp,shot(side),side.hp];
      g.opts.assist=true;
      const initial=b.masks.map(m=>m.hp);
      for(let i=0;i<8000&&!b.done;i++){
        b.update();
        const m=b.masks.find(m=>b.tangible(m)&&!m.hit&&!m.dead);
        if(m)shot(m);
      }
      return [framesQA,high,low,blocked,initial,b.masks.map(m=>m.hp),b.done,events.slice(0,6),sounds.length];
    }"""))
    for _ in range(190):
        if ev('__ff.G.flags.i_won'):break
        if ev('__ff.Dlg.active'):p.keyboard.press('Enter',delay=60)
        p.wait_for_timeout(120)
    print(state(),ev('__ff.G.flags.i_won'))
