def hook(route):
    r=route.fetch()
    src,tail=r.text().rsplit('\n})();',1)
    monitor="""
    window.framesQA=0;
    const ff=window.FFGuardians,install=ff.setCaryaxisPreview;
    ff.setCaryaxisPreview=f=>install.call(ff,async()=>{
      const m=await f(); if(!m)return m;
      const draw=m.draw.bind(m);
      m.draw=(...a)=>{const ok=draw(...a);if(ok)window.framesQA++;return ok};
      return m;
    });
    """
    route.fulfill(response=r,body=src+monitor+'\n})();'+tail)
p.route('**/jogo-d6ca5ca280fb.js*',hook)
for suffix in ('','?sem3d=1'):
    p.goto('http://127.0.0.1:8766/myriadd/jogo.html'+suffix)
    ready()
    chapter('Guardião de Gileád · Caryaxis')
    if 'primeira' in __import__('sys').argv:ev('__ff.G.rings=[]')
    ev("""()=>{const {G,Script,Dlg}=__ff;Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();
    const boss=window.cary=G.ents.find(e=>e.type==='boss');boss.begin();G.lock=false;G.fade=G.fadeTo=0;G.opts.assist=true}""")
    if not suffix:p.wait_for_function('window.framesQA>0',timeout=25000)
    p.wait_for_timeout(450)
    print(suffix,ev('[framesQA,cary.active,cary.hp,__ff.G.rings]'))
    print(ev("""()=>{
      const b=cary,g=__ff.G,log=[];
      const shoot=(x,y)=>b.arrowAt({x,y,mode:'gold',vx:1,vy:0});
      const core=()=>shoot(b.core.x,b.core.y);
      function check(ok,msg){if(!ok)throw Error(msg)}
      let hp=b.hp;
      check(core()&&b.hp===hp,'closed');
      const side=b.formation().find(s=>s&&s.i!==b.centerSupport());
      check(shoot(b.x+side.offset,b.y+side.bottom-57)&&b.hp===hp,'shield');
      g.reveals.push({x:b.core.x,y:b.core.y,r:40,t:80});
      core();core();check(g.rings.includes('perc') ? b.hp===hp-3&&b.core.hp===7 : b.hp===hp&&b.core.hp===8,'core');
      log.push([hp,b.hp,b.core.hp]);g.reveals.pop();
      for(let i=0;i<4500&&!b.done;i++){
        if(!b.reset&&!b.invert){
          const c=b.centerSupport();
          if(c>=0&&b.supports[c]>0&&!b.hit[c]){
            let old=b.hp,phase=b.phase;
            shoot(b.x,b.y-67);
            if(b.reset){
              log.push([phase,old,b.hp,b.reset]);
              check(!shoot(b.x,b.y-67),'rebuild');
            }
          }
        }
        b.update();
      }
      return [log,b.done,b.phase,b.hp];
    }"""))
    for _ in range(180):
        if ev('__ff.G.flags.g_won && __ff.G.rings.includes("tempo")'):break
        if ev('__ff.Dlg.active'):p.keyboard.press('Enter',delay=60)
        p.wait_for_timeout(120)
    print(state(),ev('__ff.G.flags.g_won'))
    assert ev('__ff.G.flags.g_won && __ff.G.rings.includes("tempo")')
    p.wait_for_timeout(1200)
    reload()
    click(0)
    p.wait_for_timeout(1150)
    print('recarga',ev('[__ff.G.map.id,__ff.G.flags.g_won,__ff.G.rings]'))
    assert ev('__ff.G.flags.g_won && __ff.G.rings.filter(x=>x==="tempo").length===1')
