# python -u base.py l09.py
p.mouse.click(10,10)
ev("""()=>{const play=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(...a){if(this.src.includes('harpa.mp3'))window.harp=this;return play.apply(this,a)}}""")
for case in range(4):
    chapter('Guardião de Éhrein · Nwyasách')
    ev("""n=>{const {G,Script,Dlg}=__ff;Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();
      const b=window.bossQA=G.ents.find(e=>e.type==='boss'); b.begin();G.lock=false;G.fade=G.fadeTo=0;
      G.opts.assist=true;G.lang=n%2?'en':'pt';G.flags.goldenNuvelho=n&1?'palace':null;
      Object.assign(G.flags.beanStory??={},{inVault:!!(n&2)});
      if(n&1)G.ents.push({type:'moorCompanion',id:'llewlas',x:G.player.x+24,y:G.player.y,update(){},draw(){}});
    }""",case)
    p.wait_for_function("window.__n3dStatus==='preview'",timeout=30000)
    print(case,ev("""()=>{
      const {G,Dlg,Script,update}=__ff,b=bossQA, phases=[b.hp],lines=[];
      const hit=(m='gold',t=b.core)=>b.arrowAt({mode:m,x:t.x,y:t.y,vx:1,vy:0});
      for(const c of b.clamps)for(let i=0;i<10&&c.hp;i++){c.flash=0;hit('gold',c)}
      if(b.phase!==1||!hit('tempo'))throw Error('fissure');
      for(let i=0;i<40&&b.phase===1;i++){b.flash=0;hit()}
      phases.push(b.hp);b.flash=0;hit();
      if(b.phase!==2||b.hp!==48||!hit('perc'))throw Error('plate');
      for(let i=0;i<40&&!b.done;i++){b.flash=0;hit()}
      phases.push(b.hp);
      for(let i=0;i<6500&&Script.gen;i++){
        update();
        if(Dlg.active){lines.push([G.paint?.ehreinShot,Dlg.who]);Dlg.close()}
      }
      return [phases,b.done,lines,G.state]
    }"""))
    nxt=p.locator('.ending-continue-154')
    nxt.click(timeout=8000)
    print(p.locator('#arcanaEnd dl').last.inner_text()[:300])
    nxt.click()
    p.wait_for_function('__ff.Dlg.active && document.querySelector("#vault-epilogue-152")')
    print(ev("[__ff.Dlg.full,harp?.currentTime,harp?.paused]"))
    for mask,cls in [(1,'nuvelho'),(2,'goose')]:
        assert p.locator('.vault-'+cls+'-152').count()==bool(case&mask)
    for _ in range(3):
        if not ev('__ff.Dlg.active'):break
        p.keyboard.press('Enter',delay=90)
        p.wait_for_timeout(250)
    click(-1)
    print(ev("[__ff.G.state,harp.paused,!!document.querySelector('#vault-epilogue-152')]"))
