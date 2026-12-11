from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling'])
    page=browser.new_page(viewport={'width':1200,'height':675})
    page.add_init_script('window.__noPause=true')
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('response',lambda response:errors.append(f'{response.status} {response.url}') if response.status>=400 else None)
    page.goto('http://127.0.0.1:3856/myriadd/jogo.html',wait_until='domcontentloaded')
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    ev=page.evaluate
    wait=page.wait_for_function
    def shot(name): page.screenshot(path=str(root/(name+'.jpg')),quality=93)
    def warp(map_id,spawn,flags=None,rings=None):
        ev("""([m,s,flags,rings])=>{
          const f=__ff;f.Menu.close();f.Dlg.close();f.warp({audienceDone:1,hasBow:1,...flags},rings,m,s);
          f.G.opts.sound=false;f.G.lang='pt';
        }""",[map_id,spawn,flags or {},rings or []])
    def touch(kind):
        ev("""kind=>{const g=__ff.G,t=g.ents.find(e=>e.type===kind);g.player.x=t.x;g.player.y=t.y;g.player.vx=g.player.vy=0;t.interact();}""",kind)
    def menu(label): return page.locator('#menuItems').get_by_text(label,exact=True)
    def advance():
        wait("__ff.Dlg.active && document.querySelector('#dlg.ready') && __ff.G.tick-(__ff.Dlg._readyAt||0)>=8")
        ev("__ff.I.pressedSet.interact=true")

    page.locator('#menuItems').get_by_text('Capítulos',exact=False).click()
    menu('Cofre Real cheio').click()
    wait("__ff.G.map.id==='vault' && __ff.G.map.w===35")
    page.wait_for_timeout(430);shot('cofre-v153-entrada')
    assert ev("__ff.G.flags.goldenNuvelho==='palace' && __ff.G.flags.beanStory.inVault && !__ff.G.flags.hasBow")
    vault_draws=ev("""async()=>{
      const flags=__ff.G.flags, proto=CanvasRenderingContext2D.prototype, drawImage=proto.drawImage;
      const result=[], draws=new Map();
      proto.drawImage=function(image,...args){
        const name=image.currentSrc?.split('/').pop();
        if(['ouro-cofre.png','la-cofre.png','ovos-cofre.png'].includes(name))draws.set(name,args);
        return drawImage.call(this,image,...args);
      };
      try{
        for(const [index,gold] of [1,50,100,150,300].entries()){
          flags.royal_treasury=gold;flags.goldenNuvelhoSkeins=index+1;flags.beanStory.eggsCollected=index+1;
          draws.clear();
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          result.push(Object.fromEntries(draws));
        }
        return result;
      }finally{
        proto.drawImage=drawImage;
        flags.royal_treasury=320;flags.goldenNuvelhoSkeins=5;flags.beanStory.eggsCollected=5;
      }
    }""")
    for index, tier in enumerate(vault_draws):
        for name, width, height in [('ouro-cofre.png',104,60),('la-cofre.png',72,50),('ovos-cofre.png',54,32)]:
            sx, sy, sw, sh, _, _, dw, dh = tier[name]
            assert (sx,sy,sw,sh,dw,dh)==(index*width,0,width,height,width/2,height/2)
    choose=ev("""()=>{const g=__ff.G,goose=g.ents.find(e=>e.type==='beanGoose150');g.player.x=goose.x;g.player.y=goose.y;goose.interact();goose.interact();return g.flags.royal_treasury;}""")
    assert choose==325
    ev('__ff.G.player.x=432');page.wait_for_timeout(420);shot('cofre-v153-nichos')
    assert ev("__ff.G.cam.x===160 && __ff.G.flags.beanStory.eggTaken")

    warp('witchclearing','door',{'hollow_king_defeated':1,'hollow_king':{'result':'normal'},'beanStory':{'stage':'carried','x':1962,'y':272}},['tempo'])
    wait("__ff.G.ents.find(e=>e.type==='beanSite150').x===2093")
    touch('beanSite150');wait("__ff.Dlg.choices?.length===2");ev('__ff.Dlg.pick(0)')
    wait("__ff.G.flags.beanStory.stage==='planted'");page.wait_for_timeout(360);shot('clareira-v153-plantio')
    assert ev("__ff.G.ents.find(e=>e.type==='beanSite150').arrowAt({x:2093,y:251,mode:'tempo'})")
    assert ev("__ff.G.flags.beanStory.stage==='grown'")

    warp('bean_cloud','base',{'beanStory':{'stage':'grown'}},['tempo','perc'])
    page.wait_for_timeout(350); shot('nuvem-v153-gansa')
    assert ev("""()=>{const g=__ff.G,goose=g.ents.find(e=>e.type==='beanGoose150'),harp=g.ents.find(e=>e.type==='beanHarp150');return goose.x===200&&harp.x>goose.x+40&&__ff.Art.get('beans150_gooseEgg').width===112;}""")
    ev("__ff.G.player.x=246;__ff.G.player.y=176");page.wait_for_timeout(350)
    assert not ev("!!__ff.G.paint || !!__ff.G.flags.beanStory.memory")
    touch('beanHarp150');wait("__ff.G.paint && __ff.G.paint.fullFrame");page.wait_for_timeout(400);shot('harpa-v153-cutscene')
    wait("__ff.G.flags.beanStory.memory && !__ff.G.lock",timeout=26000)
    touch('beanHarp150');assert ev("!__ff.G.paint && Number.isFinite(__ff.G.ents.find(e=>e.type==='beanHarp150').playedAt)")
    page.wait_for_timeout(680);shot('harpa-v153-notas')
    touch('beanGoose150');wait("__ff.Dlg.active && __ff.Dlg.full.includes('era você que ele protegia')")
    advance();wait("__ff.Dlg.choices?.length===2");assert 'Levar a gansa' in ev('__ff.Dlg.choices');ev('__ff.Dlg.pick(0)')
    wait("__ff.G.flags.beanStory.inVault")

    warp('ih','dungeon',{},[])
    assert ev("!__ff.G.ents.find(e=>e.type==='gate' && e.needs==='auth_iomadh').isOpen()")
    ev("__ff.G.flags.crossed=true;__ff.G.rings=['tempo','perc'];")
    wait("__ff.G.ents.find(e=>e.type==='gate' && e.needs==='auth_iomadh').solid()===null")
    warp('gh','bridge',{},[])
    assert ev("!__ff.G.ents.find(e=>e.type==='gate' && e.needs==='auth_gilead').isOpen()")

    warp('out','castle',{},['tempo'])
    ev("__ff.G.player.x=272;__ff.G.player.y=125;__ff.G.player.vy=0")
    wait("__ff.G.flags.wetFrames153>3580")
    page.wait_for_timeout(160);shot('exterior-v153-molhado')
    ev("__ff.G.player.x=160;__ff.G.player.y=125;__ff.G.flags.wetFrames153=2300")
    wait("__ff.G.player.wetSource153===null")
    ev("__ff.G.player.x=272;__ff.G.player.y=125;__ff.G.player.vy=0");wait("__ff.G.flags.wetFrames153>3580")
    warp('highwoods_river','moinho',{},['tempo'])
    ev("__ff.G.player.x=726;__ff.G.player.y=375;__ff.G.player.vy=0;__ff.palaceActivate('food','cloud')")
    wait("__ff.G.flags.wetFrames153>3580 && document.querySelector('.cloud-suspended-153')")
    assert ev("Math.ceil(__ff.G.flags.wetFrames153/60)===60")
    ev("__ff.G.player.x=600;__ff.G.player.y=220;__ff.G.flags.wetFrames153=10")
    wait("!__ff.G.flags.wetFrames153 && !document.querySelector('.cloud-suspended-153')")

    warp('eh','bridge',{},['tempo'])
    wait("document.querySelector('.wet-153 time')?.textContent==='∞'")
    page.locator('.wet-153').hover()
    assert page.locator('.wet-153 [role=tooltip]').is_visible()
    assert 'chuva de Éhrein' in page.locator('.wet-153 [role=tooltip]').inner_text()
    assert page.locator('.wet-153 [role=tooltip]').bounding_box()['x']>=0
    shot('ehrein-v153-molhado-infinito')
    warp('castle','vault',{'wetFrames153':1800},['tempo'])
    ev("__ff.palaceActivate('food','cloud')")
    wait("document.querySelectorAll('.palace-buffs .status-paused-153').length===2")
    page.wait_for_timeout(420)
    assert ev("__ff.G.flags.wetFrames153===1800 && __ff.G.flags.palaceHome.benefits.food.frames===18000")
    page.locator('.palace-buffs [data-category=food]').hover()
    assert 'tempo está pausado' in page.locator('.palace-buffs [data-category=food] [role=tooltip]').inner_text()
    assert page.locator('.palace-buffs [data-category=food] [role=tooltip]').bounding_box()['x']>=0
    assert page.locator('.palace-buffs [data-category=food] .status-pause-mark-153').is_visible()
    shot('palacio-v153-status-pausados')

    follower={'hollow_king':{'status':'done','result':'normal','escortOffered':True,'escortAccepted':True},'llew_joined':True}
    warp('vault','door',follower,['tempo','perc'])
    gap=ev("()=>{const g=__ff.G;return g.player.x-g.ents.find(e=>e.type==='moorCompanion').x}")
    assert 32<=gap<=45,gap
    page.keyboard.down('ArrowRight');page.wait_for_timeout(880);page.keyboard.up('ArrowRight')
    space=ev("()=>{const g=__ff.G;return g.player.x-g.ents.find(e=>e.type==='moorCompanion').x}")
    assert 29<=space<=67,space
    assert ev("""()=>{const c=document.createElement('canvas');c.width=400;c.height=225;const x=c.getContext('2d');__ff.paintBridgeRun(x,32);const withLlew=x.getImageData(113,88,44,50).data;const prev=__ff.G.flags.hollow_king.escortAccepted;__ff.G.flags.hollow_king.escortAccepted=false;__ff.paintBridgeRun(x,32);__ff.G.flags.hollow_king.escortAccepted=prev;const without=x.getImageData(113,88,44,50).data;return withLlew.some((v,i)=>v!==without[i]);}""")

    warp('castle','door',{'e_won':1,'goldenNuvelho':'palace','beanStory':{'inVault':True}},['perc','tempo'])
    ev('__ff.arcanaShowEnding()');wait("document.querySelector('#arcanaEnd .endcard.in')")
    assert not menu('Ver epílogo').count() and not menu('Jogar novamente').is_visible()
    wait("document.querySelector('#arcanaEnd.stats-open-151')",timeout=25000)
    assert 'Gansa dos ovos de ouro' in page.locator('#end-stats-151').inner_text()
    wait("document.querySelector('#vault-epilogue-152 .vault-film-153')",timeout=25000)
    assert ev("document.querySelector('.vault-plate-152').currentSrc.endsWith('/ff153/cofre-ov.webp')")
    wait("__ff.Dlg.active && document.querySelector('#dlg.ready') && __ff.G.tick-(__ff.Dlg._readyAt||0)>=8");shot('epilogo-v153')
    advance();menu('Voltar ao título').click();assert ev("__ff.G.state==='title'")
    assert not errors,errors
    print('Cofre cheio, plantio, ovos, harpa e cinemática única, portões, Molhado, Llewlás e epílogo obrigatório passaram.')
