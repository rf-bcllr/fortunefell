import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(os.getenv('FF_ROOT', '/dev/shm/ff158'))
version = os.getenv('FF_STAGE', 'after')
path = {'before': 'base/fortune-fell-v158', 'after': 'work/fortune-fell-v159'}[version]
origin = f"http://127.0.0.1:3860/{path}/myriadd/"
target = root / 'qa' / version
target.mkdir(parents=True, exist_ok=True)
source, end = (root / path / 'myriadd/jogo-d6ca5ca280fb.js').read_text().rsplit('\n})();', 1)
hook = source + '''
window.__qa={makeEnt,loadMap,die,run,render,place:()=>pl(),LEVELS,updateWet153,wetDuration153,
  storeArt:()=>window.__ff.v148.props.terrStores(),pointIn,boxOf,bump:(e,owner)=>e.meleeAt({...boxOf(e),owner})''' + (''',
  enemyTarget159,enemyHit159,focusIdhri159,llewStats159,companion:()=>companion159,warehouseContact159,stomp159''' if version=='after' else '') + '''};
})();''' + end

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1280, 'height': 720})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on("pageerror", lambda error: print("PAGE ERROR",error,flush=True))
    page.route('**/jogo-d6ca5ca280fb.js?v=*', lambda route: route.fulfill(body=hook, content_type='text/javascript'))
    page.goto(origin + 'jogo.html', wait_until='domcontentloaded')
    wait = page.wait_for_function
    ev = page.evaluate
    wait("window.__qa && document.querySelector('#boot').hidden", timeout=95000)
    page.set_default_timeout(12000)
    ally_flags = {'hollow_king': {'status':'active','result':'melee','escortOffered':True,'escortAccepted':True}, 'llew_joined':1,'hollow_king_defeated':1}

    def warp(name, spawn='door', flags=None, lang='pt'):
        ev("""([name,spawn,flags,lang])=>{const f=__ff;f.Menu.close();f.Dlg.close();f.G.lang=lang;
          f.warp({audienceDone:1,mirante:1,hasBow:1,...flags},['tempo','perc'],name,spawn);
          f.G.opts.sound=false;}""", [name, spawn, flags or {}, lang])
        wait("__ff.G.fade<.01 && !__ff.G.lock")

    def snap(name):
        page.screenshot(path=str(target / (name + '.jpg')), quality=88)

    def place(x, y):
        ev("""([x,y])=>Object.assign(__ff.G.player,{x,y,vx:0,vy:0,onGround:true})""", [x,y])

    def at_entity(name):
        return ev("""type=>{const f=__ff,e=f.G.ents.find(e=>e.type===type&&!e.vault);if(!e)return false;
          Object.assign(f.G.player,{x:e.x,y:e.y,vx:0,vy:0});return true;}""", name)

    for lang in ('pt','en'):
        warp('bean_cloud', 'base', {'beanStory': {'stage':'grown','metGoose':True}}, lang)
        assert at_entity('beanGoose150')
        ev("__ff.G.ents.find(e=>e.type==='beanGoose150').interact()")
        button = page.get_by_role('button', name='Deixá-la aqui' if lang=='pt' else 'Leave her here')
        button.click()
        wait("!__ff.G.lock")
        assert not ev("__ff.G.flags.beanStory.inVault")
        assert at_entity('beanGoose150')
        ev("__ff.G.ents.find(e=>e.type==='beanGoose150').interact()")
        page.get_by_role('button', name='Levar a gansa' if lang=='pt' else 'Take the goose').click()
        wait("__ff.G.flags.beanStory.inVault")
        if version=='after':
            expected = 'A gansa dos ovos de ouro está no Cofre Real.' if lang=='pt' else 'The golden-egg goose is now in the Royal Vault.'
            assert page.locator('#capMain').inner_text() == expected
            assert page.locator('#caption').is_visible()
        snap('gansa-'+lang)
        if version=='after':
            ev("__qa.loadMap('vault','door')")
            assert ev("__ff.G.ents.some(e=>e.type==='beanGoose150'&&e.visible(__ff.G.flags.beanStory))")

    warp('witchclearing','entry',{**ally_flags,'beanStory':{'stage':'carried'}})
    wait("__ff.G.ents.some(e=>e.type==='beanSite150'&&e.x>0)")
    assert at_entity('beanSite150')
    ev("__ff.G.ents.find(e=>e.type==='beanSite150').interact()")
    plant = page.get_by_role('button',name='Plantar',exact=False).first
    plant.wait_for(state='visible')
    snap('plantar')
    plant.click()
    wait("__ff.G.flags.beanStory.stage==='planted' && !__ff.G.lock")

    damaged = {'goldenNuvelhoLetter':1,'goldenNuvelhoDone':1,'goldenNuvelhoSeen':1,'goldenNuvelho':'executed'}
    for label, flags in [('quebrado', damaged), ('reformado', {**damaged,'chancellery':{'letters':{'terrace_stores':'attended'}}})]:
        warp('terr','hub',flags)
        place(1450,176)
        page.wait_for_timeout(350)
        assert not ev("__ff.G.flags.wetFrames153")
        place(1544,176)
        page.wait_for_timeout(700)
        assert ev("__qa.storeArt()") == ('terr_stores_damaged_2x' if label=='quebrado' else 'terr_stores_repaired_2x')
        if version=='after' and label=='quebrado':
            result = ev("""()=>{const g=__ff.G,q=__qa,first=g.flags.wetFrames153;
                q.updateWet153();q.updateWet153();return [first,g.flags.wetFrames153,q.wetDuration153,!!q.warehouseContact159(g.map,g.player)];}""")
            assert result == [3600,3600,3600,True],result
            assert page.locator('.wet-153').is_visible()
        else:
            assert not ev("__ff.G.flags.wetFrames153")
        snap('armazem-'+label)
        if version=='after' and label=='quebrado':
            place(1470,176)
            page.wait_for_timeout(400)
            assert 0 < ev("__ff.G.flags.wetFrames153") < 3600
            ev("__ff.G.flags.wetFrames153=2400")
            place(1544,176)
            wait("__ff.G.flags.wetFrames153===3600")
    print(f'{version} gansa PT/EN, plantar e armazém', flush=True)

    balance={}
    names=ev("""()=>Object.values(__qa.LEVELS).flatMap(m=>m.ents.filter(e=>e.type==='boss').map(e=>[m.id,e.kind]))""")
    for map_id,kind in dict((kind,map_id) for map_id,kind in names if kind in ('g','i','e')).items():
        map_id,kind=kind,map_id
        warp(map_id,'guardian')
        data=ev("""()=>{const g=__ff.G, q=__qa,b=g.ents.find(e=>e.type==='boss'),p=g.player;
          g.map.bossLocked=true; p.x=b.x; p.y=b.y; g.cam.x=Math.max(0,b.x-200); g.cam.y=Math.max(0,b.y-175);
          q.render();
          const force=(assist)=>{g.opts.assist=assist;p.x=b.x;
            for(let i=0;i<200;i++){b.fissureAge=i;if(b.fissurePull().exert===1)break;}
            b.pullPlayer();return Math.abs(p.x-b.x);};
          return {spec:b.spec,force:b.pullPlayer?[force(false),force(true)]:null};}""")
        balance[kind]=data
        snap('chefe-'+kind)
    warp('witchclearing','entry',ally_flags)
    balance['nuvelho']=ev("""()=>__qa.makeEnt({type:'goldenNuvelho148',tx:2,ty:2}).hp""")
    assert balance['nuvelho']==(3.3 if version=='after' else 3)
    if version=='after':
        assert balance['e']['spec']['maxHp']==96
        assert [round(n,4) for n in balance['e']['force']]==[1.45,.7625],balance['e']['force']
    (target/'chefes.json').write_text(json.dumps(balance,ensure_ascii=False,indent=2))
    print(f'{version} chefes {list(balance)}', flush=True)

    warp('workshop','door',ally_flags)
    wait("__ff.G.ents.some(e=>e.type==='moorCompanion')")
    ev("""()=>{const g=__ff.G,q=__qa,a=g.ents.find(e=>e.type==='moorCompanion'),p=g.player;
      p.x=210;g.cam.x=0; a.x=170;a.y=p.y;a.onGround=true;a.cool=0;
      const storm=q.makeEnt({type:'stormspawn',kind:'stormspawn',tx:10.5,ty:p.y/16,left:150,right:242});
      storm.modeAge=0;storm.mode='shock';storm.dir=1;
      window.bench={a,storm,attack:()=>({owner:a,x:storm.x-12,y:storm.y-28,w:24,h:36})};
      g.ents.push(storm);
      if(q.enemyHit159){
        const n=a.hp159;
        a.inv159=0;q.enemyHit159(a,storm);
        a.inv159=0;storm.meleeAt(bench.attack());
        if(a.hp159!==n-2||a.shock159<=g.tick||storm.mhp!==undefined)throw Error('Choque não aplicado ao Llewlás');
        if(storm.arrowAt({x:storm.x,y:storm.y-10,mode:'gold'}))throw Error('Flecha passou no modo elétrico');
      }
    }""")
    snap('llewlas-ferido-stormspawn')
    if version=='after':
        result=ev("""()=>{const g=__ff.G,q=__qa,{a,storm}=bench,p=g.player;
          storm.mode='cloud';storm.x=a.x+22;storm.y=a.y-8;
          const hitsBefore=storm.mhp, initialHP=g.hp;
          a.stun=0;a.cool=0;a.thrust=0; a.update();
          if(storm.mhp===hitsBefore)throw Error('Golpe real de Llewlás não feriu a nuvem');
          const foe=q.makeEnt({type:'enemy',kind:'beetle',tx:(a.x-8)/16,ty:a.y/16});
          const first=q.enemyTarget159(foe)===a;
          const before=a.hp159;
          a.inv159=0;foe.update();
          if(a.hp159!==before-1||g.hp!==initialHP)throw Error('O ataque não mirou Llewlás');
          q.focusIdhri159(foe);
          const turns=q.enemyTarget159(foe)===p;
          const clock=g.playFrames;
          g.playFrames=clock+239;
          const before4=q.enemyTarget159(foe)===p;
          g.playFrames=clock+240;
          const after4=q.enemyTarget159(foe)===a;
          g.playFrames=clock;
          while(a.hp159>0){a.inv159=0;q.enemyHit159(a,foe);}
          const disabled=q.enemyTarget159(foe)===p;
          storm.dead=true;
          p.x=a.x+10;p.y=a.y;
          return {first,turns,before4,after4,disabled,hp:a.hp159};}""")
        assert result == {'first':True,'turns':True,'before4':True,'after4':True,'disabled':True,'hp':0},result
        wait("__ff.G.near===bench.a")
        assert ev("bench.a.label()")=='Ajudar Llewlás'
        snap('llewlas-caido')
        page.keyboard.press('e')
        wait("bench.a.hp159===5")
        ev("""()=>{const g=__ff.G,a=bench.a;a.x=g.player.x+300;a.y=g.map.h*16+25;a.hp159=1;
           a.lost159=0;for(let i=0;i<179;i++)a.update();
           if(a.hp159!==1||a.lost159!==179)throw Error('Resgate antecipado');
           g.player.onGround=true;a.update();
           if(a.hp159!==5||Math.abs(g.player.x-a.x)>70)throw Error('Resgate inacessível');
           a.hp159=1;__qa.loadMap('garden','palace');}""")
        assert ev("__qa.companion().hp159") == 5
        ev("""()=>{const f=__ff,g=f.G,a=__qa.companion();g.cp={map:'workshop',x:210,y:160};
           a.hp159=1;__qa.die();}""")
        wait("__ff.G.map.id==='workshop' && __qa.companion().hp159===5 && !__ff.G.dead")
    else:
        snap('llewlas-caido')
    if version=='after':
        warp('workshop','door')
        ev("__ff.G.gold=100;__ff.openWorkshop()")
        page.get_by_role("button",name="Pisada").click()
        snap("pisada-oficina")
        page.get_by_role("button",name="Forjar melhoria").click()
        assert ev("__ff.G.up.stomp===1 && __ff.G.gold===70")
        ev("__ff.Menu.close()")
        consequence=ev("""()=>{const q=__qa,g=__ff.G,p=g.player;
          const create=(kind,type='enemy')=>q.makeEnt({type,kind,tx:12,ty:10,left:170,right:240});
          const strike=(foe,active,descending)=>{const hit=foe.hitBox();g.up.stomp=active;g.ents=[foe];
            Object.assign(p,{x:foe.x,y:hit.y+1,vy:descending?2:-2,onGround:false});
            const prior=foe.mhp;q.stomp159(p,hit.y-2);return foe.mhp!==prior&&p.vy<0;};
          const basic=create('beetle'),echo=create('echo'),storm=create('stormspawn','stormspawn');
          return [strike(basic,0,true),strike(basic,1,false),strike(echo,1,true),strike(storm,1,true),strike(basic,1,true)];}""")
        assert consequence==[False,False,False,False,True],consequence
    print(f'{version} Llewlás e Stormspawn', flush=True)
    assert not errors,errors
