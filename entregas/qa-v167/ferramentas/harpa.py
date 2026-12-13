for answer in (1,0):
    ev("""answer=>{
      const {G,Menu,warp,Dlg,Script,update}=__ff;Menu.close();
      warp({hasBow:1,beanStory:{stage:'grown',memory:true}},['tempo','perc'],'bean_cloud','base');
      const e=G.ents.find(e=>e.type==='beanGoose150');
      G.player.x=e.x;G.player.y=e.y;e.interact();
      for(let i=0;i<600&&Script.gen;i++){
        update();if(Dlg.active){if(Dlg.pendingChoice||Dlg.choices)Dlg.pick(answer);else Dlg.close()}
      }
    }""",answer)
    reload()
    click(0)
    p.wait_for_timeout(900)
    for room,spawn in [('bean_cloud','base'),('vault','door')]:
        values=ev("""([id,s])=>{const {G,loadMap}=__ff;loadMap(id,s);
        return G.ents.filter(e=>['beanHarp150','beanGoose150'].includes(e.type)).map(e=>e.visible(G.flags.beanStory))}""",[room,spawn])
        print(answer,room,values)
        assert values==[bool(answer) if room=='bean_cloud' else not answer]*2
