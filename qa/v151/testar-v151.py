from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path(__file__).parent
BASE='http://127.0.0.1:3852'
SAVE='fortune-fell-myriadd-terreno-previa-v1'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1200,'height':675})
    errors=[]
    bad=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('response',lambda r:bad.append(r.url) if r.status>=400 and '/ff151/' in r.url else None)
    def instrument(route):
        data=route.fetch()
        js=data.text()
        where=js.rfind('})();')
        probes="""window.__qa151={endingStats151,chancelleryDesk,courtTopics,
            recipes:PALACE_RECIPES,quests:QUESTS,letters:CHANCELLERY_LETTERS,
            routes:LEVELS, text:objectiveNow, sayOracle:Talk.oracle};\n"""
        route.fulfill(response=data,body=js[:where]+probes+js[where:])
    page.route('**/jogo-d6ca5ca280fb.js*',instrument)
    page.add_init_script('window.__noPause=true')
    page.goto(BASE+'/jogo.html',wait_until='domcontentloaded')
    wait=page.wait_for_function
    ev=page.evaluate
    wait("window.__qa151 && document.querySelector('#boot').hidden",timeout=90000)
    assert ev("()=>__ff.Art.failed.length===0")
    count=ev("""()=>[new Set(Object.values(__qa151.routes).flatMap(m=>m.ents.filter(e=>e.type==='stash').map(e=>e.id))).size,
        Object.keys(__qa151.recipes).length-1,Object.keys(__qa151.quests).length]""")
    assert count[0]>=10 and count[1:]==[3,8],count
    ev("""()=>{const f=__ff;f.Menu.close();f.warp({audienceDone:1,podhraic_returned:1,hasBow:1},['tempo'],'castle','door');
      f.G.flags.ehrein_outcome={fate:'evacuated',destination:'gilead',llew:'possibly_survived'};f.G.route.first='gilead';
      f.arcanaShowEnding();}""")
    wait("document.querySelector('#menu').classList.contains('ending')")
    expect_text=page.get_by_text('Ver estatísticas',exact=True)
    page.screenshot(path=str(OUT/'final-escolhas.jpg'),quality=90)
    expect_text.click()
    assert page.get_by_text('Estatísticas da partida').is_visible()
    assert page.locator('#end-stats-151 dd').all_text_contents()==[
        'Sem encontro registrado','Não resgatado','Não encontrado',f'0 / {count[0]}','0 / 3','0 / 8']
    page.get_by_text('Ver escolhas',exact=True).click()
    assert page.get_by_text('A primeira ponte',exact=True).is_visible()
    ev("""()=>{const {G}=__ff;
     Object.assign(G.flags,{hollow_king:{encountered:true},beanStory:{metGoose:true},goldenNuvelhoSeen:1,
       palaceHome:{learned:{cloud:true,fish:true},found:{clay:true}}});
     G.quests.tablet={state:'done'};}""")
    assert ev("()=>__qa151.endingStats151().map(row=>row[2])")[:3]==['Encontrado','Deixado na nuvem','Encontrado']
    ev("""()=>{const {G}=__ff;G.flags.hollow_king_defeated=1;G.flags.beanStory.inVault=true;G.flags.goldenNuvelho='executed';
        G.flags.ga_stash=true;__ff.Menu.close();__ff.arcanaShowEnding()}""")
    wait("document.querySelector('#menu').classList.contains('ending')")
    page.locator('#menuItems').get_by_text('Ver estatísticas',exact=True).click()
    assert page.locator('#end-stats-151 dd').all_text_contents()==[
        'Encontrado e derrotado','Resgatado','Executado',f'1 / {count[0]}','2 / 3','3 / 8']
    page.wait_for_timeout(420)
    page.screenshot(path=str(OUT/'final-estatisticas.jpg'),quality=90)
    page.get_by_text('Voltar ao título',exact=True).click()
    assert page.locator('#arcanaEnd').count()==0

    def desk(seed=50):
        ev("""value=>{const f=__ff;f.Menu.close();f.warp({audienceDone:1,podhraic_returned:1,auth_gilead:1,
         chancellery:{letters:{echo_record:'attended'},approval:{nemet:value,gilead:57}}},[],'chancery_room','door');f.run(__qa151.chancelleryDesk());}""",seed)
        wait("document.querySelector('#menu').classList.contains('chancery')")
        assert not page.get_by_text('O rastro dos Ecos',exact=True).count()
    def open_invite():
        page.get_by_text("Coroação de Be'Nadhyr",exact=True).first.click()
        wait("document.querySelector('#menu').classList.contains('nemet-letter-151')")
    desk()
    open_invite()
    page.screenshot(path=str(OUT/'convite-nemet-em-jogo.jpg'),quality=93)
    page.get_by_text('Responder depois',exact=True).click()
    wait("document.querySelector('#menu').classList.contains('chancery')")
    assert ev("()=>__ff.G.flags.chancellery.approval.nemet")==50
    open_invite()
    page.get_by_text('Aceitar o convite',exact=True).click()
    wait("__ff.G.flags.chancellery.approval.nemet===55")
    open_invite()
    assert not page.locator('#menuItems').get_by_text('Aceitar o convite',exact=True).count()
    assert page.get_by_text('Convite aceito',exact=True).is_visible()
    assert ev("(key)=>JSON.parse(localStorage.getItem(key)).flags.chancellery.approval.gilead",SAVE)==57
    desk()
    open_invite()
    page.get_by_text('Recusar o convite',exact=True).click()
    wait("__ff.G.flags.chancellery.approval.nemet===47")
    assert ev("(key)=>JSON.parse(localStorage.getItem(key)).flags.chancellery.letters.nemet_coronation",SAVE)=='discarded'
    assert ev("()=>__qa151.courtTopics.queen.some(x=>x[0][0]==='De onde vêm os Ecos?')")

    ev("""()=>{const f=__ff;f.Menu.close();f.warp({audienceDone:1,auth_gilead:1,hasBow:1},['tempo'],'gc','door');
      const e=f.G.ents.find(e=>e.id==='gileadCourtier');f.G.player.x=e.x-10;f.G.player.y=e.y;f.G.fade=0;e.interact();}""")
    wait("__ff.Dlg.active && __ff.Dlg.who==='gileadCourtier'")
    ev("()=>__ff.Dlg.close()")
    wait("__ff.Dlg.active && __ff.Dlg.full.includes('orelhas')")
    page.keyboard.press('e')
    page.wait_for_timeout(400)
    page.screenshot(path=str(OUT/'cortesa-oraculo.jpg'),quality=90)

    ev("""()=>{const f=__ff;f.Menu.close();f.warp({audienceDone:1,hasBow:1,hollow_king_defeated:1,
        beanStory:{stage:'grown',x:2072,y:272}},['tempo'],'bean_cloud','base');}""")
    page.wait_for_timeout(4200)
    assert ev("""()=>{const f=__ff,g=f.G,e=g.ents.find(e=>e.type==='beanReturn150');
      let box; e.draw({save(){},restore(){},drawImage(image,sx,sy,sw,sh,x,y,width,height){box=[x,y,width,height]}});
      const [x,y,width,height]=box;
      const sprite=f.Art.get('beans150_crown');
      const cv=document.createElement('canvas');cv.width=sprite.width;cv.height=sprite.height;
      const ctx=cv.getContext('2d');ctx.drawImage(sprite,0,0);
      const row=ctx.getImageData(0,Math.round((225-y)*2)-1,cv.width,1).data;
      let stem=false,cloud=false;
      for(let i=0;i<row.length;i+=4){
        const [r,g,b,a]=row.slice(i,i+4);if(a<128) continue;
        if(g>b+18)stem=true;
        if(b>g+2&&r>105&&g>90&&b>r)cloud=true;
      }
      return width===182&&height===200&&x>=0&&x+width<=400&&y>=0&&y+height>225&&stem&&!cloud;
    }""")
    assert ev("""()=>{const {G}=__ff;
      const floor=G.ents.find(e=>e.type==='beanCloudFloor151').solid();
      const painted=G.map.deco.find(d=>d.kind==='cloudplat');
      const anchor=G.ents.find(e=>e.type==='beanReturn150');
      const harp=G.ents.find(e=>e.type==='beanHarp150');
      const goose=G.ents.find(e=>e.type==='beanGoose150');
      return floor.x+floor.w/2===200&&painted.x*16===floor.x&&
        G.player.onGround&&G.player.y===floor.y&&G.player.x===160&&
        anchor.x===144&&anchor.y===176&&harp.x===204&&goose.x===244&&G.near===anchor;
    }""")
    page.screenshot(path=str(OUT/'feijoeiro-na-nuvem.jpg'),quality=92)
    page.keyboard.press('e')
    wait("__ff.G.map.id==='witchclearing' && !__ff.G.lock")
    assert not errors,errors
    assert not bad,bad
    print(f'v151 · Página final, {count[0]} baús, 3 receitas, 8 pedidos, convite com aceitação e recusa, cortesã, plataforma centralizada, caule no mesmo lugar e descida funcional.')
