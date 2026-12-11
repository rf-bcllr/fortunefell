import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(os.environ.get('FF_CAPTURES','/dev/shm/ff154/qa'))
out.mkdir(parents=True,exist_ok=True)
game=os.environ.get('FF_GAME','http://127.0.0.1:3858/myriadd/jogo.html')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={'width':1200,'height':675})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
    def hooks(route):
        response=route.fetch()
        code,end=response.text().rsplit('\n})();',1)
        route.fulfill(response=response,body=code+"\nObject.assign(window.__ff,{palaceRoomPlate,roomSilhouette,FA_bounds});\n})();"+end)
    page.route('**/jogo-d6ca5ca280fb.js?v=154',hooks)
    page.goto(game,wait_until='domcontentloaded')
    wait=page.wait_for_function
    ev=page.evaluate
    wait("window.__ff && document.querySelector('#boot').hidden",timeout=90000)

    def shot(name):
        page.screenshot(path=str(out/(name+'.jpg')),quality=91)

    def warp(scene,spawn,flags):
        ev("""([scene,spawn,flags])=>{const f=__ff;f.Menu.close();f.Dlg.close();f.G.lang='pt';
        f.warp({audienceDone:1,mirante:1,...flags},['tempo','perc'],scene,spawn);}""",[scene,spawn,flags])
        wait("__ff.G.fade<.01 && !__ff.G.lock")

    page.locator('#menuItems').get_by_text('Capítulos',exact=False).click()
    page.locator('#menuItems').get_by_text('Cofre Real cheio',exact=True).click()
    wait("__ff.G.map.id==='vault' && !__ff.G.lock")
    ev("__ff.G.player.x=304")
    wait("__ff.G.cam.x===104")
    trace=ev("""async()=>{const f=__ff,g=f.G,ctx=document.querySelector('#game').getContext('2d');
      const bow=f.Art.get('bow_detail'), source=f.roomSilhouette(f.Art.get(f.palaceRoomPlate('vault')));
      const events={}, slot=ctx.drawImage;
      ctx.drawImage=function(image,...args){
        if(image===bow)events.bow={args,alpha:f.FA_bounds(bow),cy:g.cam.y};
        if(image===source)events.room={args,width:image.width,height:image.height,density:this.getTransform().a};
        if(image.currentSrc?.endsWith('/cofre-cama-nuvelho_2x.png'))events.bed={args,cy:g.cam.y};
        if(image.currentSrc?.endsWith('/ff154/ovos-cofre.png'))events.eggs=args;
        return slot.call(this,image,...args);
      };
      try{await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));return events;}
      finally{ctx.drawImage=slot;}
    }""")
    assert trace['room']['width']==1120 and trace['room']['height']==448 and trace['room']['density']==2,trace
    assert trace['room']['args'][2:]==[560,224],trace
    bow=trace['bow']
    assert bow['args'][1]+bow['cy']+(bow['alpha']['y']+bow['alpha']['h'])/2==142,bow
    bed=trace['bed']
    assert bed['args'][5]+bed['args'][7]+bed['cy']==161,bed
    assert trace['eggs'][:4]==[216,0,54,32],trace
    shot('cofre-v154-aceso')
    ev("__ff.G.player.x=437");wait("__ff.G.cam.x===160");shot('cofre-v154-nichos')
    ev("__ff.G.player.x=465");shot('cofre-v154-travessia')
    ev("""()=>{const g=__ff.G,e=g.ents.find(x=>x.type==='pedestal');
      g.player.x=e.x;g.player.y=e.y;e.interact();}""")
    wait("__ff.G.flags.hasBow && __ff.palaceRoomPlate('vault')==='vault154_dark'")
    wait("""()=>[259,301.5].every(x=>__ff.G.fx.some(f=>f.smoke148&&Math.abs(x-f.x)<2&&f.y<120&&f.y>112))""")
    shot('cofre-v154-fumaca')
    wait("__ff.Dlg.active && document.querySelector('#dlg.ready') && __ff.G.tick-(__ff.Dlg._readyAt||0)>=8")
    ev("__ff.I.pressedSet.interact=true")
    wait("!__ff.G.lock")
    shot('cofre-v154-apagado')

    warp('castle','vault',{'hasBow':1})
    assert ev("""()=>{const f=__ff,n=f.G.ents.find(e=>e.id==='vaultkeeper');f.G.player.x=n.x-28;f.G.player.y=n.y;
      return f.Art.get('ercula_idle').currentSrc.endsWith('/ff154/erculla-idle.png');}""")
    page.wait_for_timeout(500)
    shot('erculla-v154-em-jogo')
    print('Cofre em 2×, pontos de apoio, fumaça e Érculla verificados.')

    warp('vault','door',{'hasBow':1,'beanStory':{'inVault':True,'memory':True,'stage':'grown'}})
    ev('__ff.Snd.setOn(true);__ff.Snd.unlock()')
    tune=ev('__ff.G.map.music')
    def play():
        ev("""()=>{const g=__ff.G,e=g.ents.find(x=>x.type==='beanHarp150');
          g.player.x=e.x;g.player.y=e.y;e.interact();}""")
    play()
    wait("__ff.Snd.musicOutput.gain.value<.002")
    assert ev('__ff.Snd.want')==tune
    wait("__ff.Snd.musicOutput.gain.value>.998",timeout=16000)
    assert ev('__ff.Snd.want')==tune
    play()
    wait("__ff.Snd.musicOutput.gain.value<.002")
    warp('castle','vault',{'hasBow':1})
    wait("__ff.Snd.musicOutput.gain.value>.998")
    assert ev('__ff.Snd.want===__ff.G.map.music')
    warp('bean_cloud','base',{'hasBow':1,'beanStory':{'stage':'grown'}})
    play()
    wait("__ff.G.paint?.fullFrame && __ff.Snd.musicOutput.gain.value<.002")
    wait("__ff.G.flags.beanStory.memory && !__ff.G.lock",timeout=26000)
    assert ev('__ff.Snd.musicOutput.gain.value>.998 && __ff.Snd.want===__ff.G.map.music')
    assert not errors,errors
    print('Harpa exclusiva no cofre e na cutscene, retorno natural da faixa e troca de mapa verificados.')
