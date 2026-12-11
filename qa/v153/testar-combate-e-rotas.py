from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={'width':1200,'height':675})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.add_init_script('''window.__harpStarts=0;
      const original=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer?.duration>10.9&&this.buffer?.duration<11.2)window.__harpStarts++;return original.apply(this,args);};''')
    page.goto('http://127.0.0.1:3856/myriadd/jogo.html',wait_until='domcontentloaded')
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    ev=page.evaluate
    wait=page.wait_for_function
    def shot(name): page.screenshot(path=str(root/(name+'.jpg')),quality=93)
    def warp(map_id,spawn,flags=None,rings=None):
        ev("""([m,s,flags,rings])=>{const f=__ff;f.Menu.close();f.Dlg.close();f.warp({audienceDone:1,hasBow:1,...flags},rings,m,s);f.G.lang='pt';}""",[map_id,spawn,flags or {},rings or []])
    def can_advance(): wait("__ff.Dlg.active && document.querySelector('#dlg.ready') && __ff.G.tick-(__ff.Dlg._readyAt||0)>=8")
    def act(match):
        ev("""predicate=>{const g=__ff.G;const ent=g.ents.find(Function('e','return '+predicate));g.player.x=ent.x;g.player.y=ent.y;g.player.vx=g.player.vy=0;ent.interact();}""",match)

    def ehrein_chapter():
        page.locator('#menuItems').get_by_text('Capítulos',exact=False).click()
        page.locator('#menuItems').get_by_text('Éhrein: vila e Corte',exact=True).click()
        wait("__ff.G.map.id==='eh' && !__ff.G.lock")

    ehrein_chapter()
    assert ev("__ff.G.flags.auth_iomadh && __ff.G.flags.auth_gilead && __ff.G.flags.i_won && !__ff.G.flags.auth_ehrein")
    act("e.to==='BRIDGE_BACK'");wait("__ff.G.map.id==='im' && !__ff.G.lock")
    act("e.to==='ih'");wait("__ff.G.map.id==='ih' && !__ff.G.lock")
    wait("__ff.G.ents.find(e=>e.needs==='auth_iomadh').solid()===null")
    act("e.to==='BRIDGE'");wait("__ff.G.map.id==='mir' && !__ff.G.lock")

    warp('eh','bridge',{'cut_iomadh':1,'crossed':1,'auth_gilead':1,'credential_gilead':1,'g_won':1,'i_won':1},['tempo','perc'])
    wait("__ff.G.map.id==='eh' && !__ff.G.lock")
    act("e.to==='BRIDGE_BACK'");wait("__ff.G.map.id==='gm' && !__ff.G.lock")
    act("e.to==='gh'");wait("__ff.G.map.id==='gh' && !__ff.G.lock")
    wait("__ff.G.ents.find(e=>e.needs==='auth_gilead').solid()===null")
    act("e.to==='BRIDGE'");wait("__ff.G.map.id==='mir' && !__ff.G.lock")

    follower={'hollow_king':{'status':'done','result':'normal','escortOffered':True,'escortAccepted':True},'llew_joined':True}
    warp('oracle_tower','door',follower,['tempo','perc'])
    ev("""()=>{const g=__ff.G,npc=g.ents.find(e=>e.id==='oracle'),llew=g.ents.find(e=>e.type==='moorCompanion');g.player.x=npc.x-12;g.player.y=npc.y;llew.x=g.player.x-42;llew.y=npc.y;npc.interact();}""")
    can_advance();ev('__ff.I.pressedSet.interact=true')
    wait("__ff.Dlg.who==='llewlas' && __ff.Dlg.active")
    can_advance();shot('llewlas-v153-oraculo');ev('__ff.I.pressedSet.interact=true')
    wait("__ff.G.flags.llew_oracle_comment && !__ff.G.lock")

    warp('bean_cloud','base',{'beanStory':{'stage':'grown','memory':True}},['tempo','perc'])
    ev("__ff.G.opts.sound=true");act("e.type==='beanHarp150'")
    wait("window.__harpStarts>=1")
    assert ev('!__ff.G.paint')

    warp('castle','vault',{},['tempo'])
    ev("""()=>{const g=__ff.G,n=g.ents.find(e=>e.id==='vaultkeeper');if(n){g.player.x=n.x-30;g.player.y=n.y;}}""")
    page.wait_for_timeout(360);shot('erculla-v153-no-jogo')
    assert ev("__ff.Art.get('ercula_idle').currentSrc.endsWith('/ff153/erculla-idle.png')")
    warp('ec','door',{},['tempo','perc'])
    ev("""()=>{const g=__ff.G,n=g.ents.find(e=>e.id==='bobo_corte');g.player.x=n.x-27;g.player.y=n.y;}""")
    page.wait_for_timeout(440);shot('bobo-v153-no-jogo')
    assert ev("__ff.Art.get('bobo150_idle').currentSrc.endsWith('/ff153/bobo-idle.png')")

    assert not errors,errors
    print('Retorno de Éhrein pelas duas rotas, diálogo de Llewlás, áudio real e novos sprites de NPC passaram.')
