"""Focused Chromium checks for actual damage, utility arrows, and the Caryaxis core."""
import os
import shutil
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

repo = Path(__file__).resolve().parents[2]
entry = repo / 'public/demos/v162/myriadd'
url = os.getenv('FF162_URL', 'http://127.0.0.1:3862/demos/v162/myriadd/jogo.html')
output = Path(os.getenv('FF162_QA', '/tmp/fortune-fell-v162-qa'))
output.mkdir(parents=True, exist_ok=True)
prefix, ending = (entry/'jogo-d6ca5ca280fb.js').read_text().rsplit('\n})();', 1)
runtime = prefix + """
window.v162qa = {
  openChapters(){openTitle();openChapters();},
  begin(kind) {
    Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();
    const boss=G.ents.find(e=>e.kind===kind);
    boss.begin();G.lock=false;G.fade=G.fadeTo=G.bar=G.shake=0;G.opts.sound=false;
    G.state='paused';this.boss=boss;
    this.frame();
  },
  frame() {
    const b=this.boss;
    G.cam.x=b.x-190;G.cam.y=b.y-201;G.shake=0;
    document.querySelector('#caption').hidden=true;
    render();
  },
  probe(color) {
    const c=document.createElement('canvas').getContext('2d');
    const observed=[];
    const draw=c.fillRect.bind(c);
    c.fillRect=(x,y,w,h)=>{
      if(c.fillStyle===color)observed.push([x,y,w,h]);
      draw(x,y,w,h);
    };
    this.boss.draw(c);
    return observed;
  },
  icons(){
    const tested={};
    for(const id of ['fish','stew','cloud','clay']){
      palaceHome().benefits.food={id,frames:1800};
      palaceNotice(id,['Ativo','Active']);palaceHud(document.querySelector('#arcanaHud'));
      const icon=document.querySelector('.palace-buffs [data-category="food"] img');
      const toast=document.querySelector('.palace-notice:last-child img');
      tested[id]=[icon.getAttribute('src'),toast.getAttribute('src')];
    }
    G.flags.wetFrames153=3600;wetHud153(document.querySelector('#arcanaHud'));
    tested.wet=[document.querySelector('.wet-153 img').getAttribute('src')];
    return tested;
  }
};
})();"""+ending

with sync_playwright() as playwright:
    browser=playwright.chromium.launch(
      executable_path=os.getenv('CHROMIUM_BIN') or shutil.which('chromium'),
      args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    for renderer in ('2d','3d'):
        page=browser.new_page(viewport={'width':1600,'height':900})
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
        page.route('**/jogo-d6ca5ca280fb.js?v=*',lambda route:route.fulfill(body=runtime,content_type='text/javascript'))
        page.goto(url+('?sem3d=1' if renderer=='2d' else '?qa=1'),wait_until='domcontentloaded')
        page.wait_for_function("window.v162qa && document.querySelector('#boot').hidden",timeout=90000)
        ev=page.evaluate

        def chapter(realm, title, kind):
            ev('v162qa.openChapters()')
            expect(page.locator('.chapter-filters button')).to_have_count(4)
            page.locator('.chapter-filters button').get_by_text(realm,exact=True).click()
            page.get_by_text(title,exact=True).click()
            ev('(kind)=>v162qa.begin(kind)',kind)

        chapter('Gileád','Guardião de Gileád · Caryaxis','g')
        assert ev("""()=>{const b=v162qa.boss,{x,y}=b.core;
          b.arrowAt({x,y,mode:'gold'});b.arrowAt({x,y,mode:'perc'});
          return b.core.hp===8&&b.arrowHits.length===0;}""")
        assert ev("""()=>{const b=v162qa.boss,g=__ff.G,{x,y}=b.core;
          g.reveals.push({x,y,r:30,t:500});b.arrowAt({x,y,mode:'gold'});
          v162qa.frame();return b.core.hp===7&&b.arrowHits.length===1&&v162qa.probe('#fff1bb').length>0
            &&b.supports.every((hp,i)=>Math.abs(hp-(b.spec.supportHP[i]-1))<1e-8);}""")
        page.screenshot(path=str(output/f'caryaxis-{renderer}.jpg'),quality=91)
        states=ev("""()=>{const b=v162qa.boss,g=__ff.G,{x,y}=b.core;
          const hp=[b.core.hp],phases=[];let bars=[];
          b.arrowAt({x,y,mode:'gold'});
          const immune=b.core.hp===7&&b.arrowHits.length===1;
          for(let i=1;i<8;i++){
            while(b.reset>0)b.update();
            for(let f=0;f<14;f++)b.update();
            b.arrowAt({x,y,mode:'gold'});
            hp.push(b.core.hp);phases.push(b.phase);
            if(b.core.hp===4)bars=v162qa.probe('#f5bcff');
          }
          const crack=v162qa.probe('#ac7e81').length;
          while(b.reset>0)b.update();
          let guard=30;
          while(!b.collapseFinal&&guard-->0){
            if(b.reset) b.update();
            if(b.reset) continue;
            if(b.phase===1)b.orbitClock=b.supports[1]>0?81:279;
            const center=b.centerSupport();
            if(center<0)break;
            b.hit[center]=0;
            b.arrowAt({x:b.x,y:b.y-67,mode:'gold'});
            while(b.reset>0&&!b.collapseFinal)b.update();
          }
          return {hp,phases,bars,crack,immune,final:b.collapseFinal};}""")
        assert states['hp']==[7,6,5,4,3,2,1,0],states
        assert 1 in states['phases'] and states['immune'] and states['crack'] and states['final'],states
        assert any(rect[2]==11 for rect in states['bars']),states
        print(renderer,'Caryaxis: oito flechas, dano às cariátides, barra na metade, rachadura e fim da fase',flush=True)

        chapter('Iomadh','Guardião de Iomadh · Jörmadhra','i')
        assert ev("""()=>{const b=v162qa.boss,g=__ff.G,m=b.masks[b.center],[x,y]=b.socket();
          m.x=x;m.y=y;m.state='center';const hp=m.hp;
          if(!g.rings.includes('tempo'))g.rings.push('tempo');
          b.arrowAt({x,y,mode:'tempo'});const utility=m.hp===hp&&b.arrowHits.length===0;
          b.arrowAt({x,y,mode:'gold'});b.arrowAt({x,y,mode:'gold'});
          v162qa.frame();return utility&&m.hp===hp-1&&b.arrowHits.length===1&&v162qa.probe('#fff1bb').length>0;}""")
        page.screenshot(path=str(output/f'jormadhra-{renderer}.jpg'),quality=91)
        print(renderer,'Jörmadhra: dano acende o impacto, Tempo e invulnerabilidade seguem distintos',flush=True)

        chapter('Éhrein','Guardião de Éhrein · Nwyasách','e')
        if renderer=='3d':
            page.wait_for_function("window.__n3dStatus==='preview'",timeout=45000)
        else:
            assert ev('!window.__n3d')
        assert ev("""()=>{const b=v162qa.boss,c=b.clamps[0],hp=c.hp;
          b.arrowAt({x:c.x,y:c.y,mode:'gold'});b.arrowAt({x:c.x,y:c.y,mode:'gold'});
          v162qa.frame();
          return c.hp===hp-1&&b.arrowHits.length===1&&v162qa.probe('#fff1bb').length>0;}""")
        page.screenshot(path=str(output/f'nwyasach-{renderer}.jpg'),quality=91)
        assert ev("""()=>{const b=v162qa.boss,g=__ff.G,y=b.y-94, hp=b.hp;
          g.rings.push('perc','tempo');
          for(const c of b.clamps)while(c.hp){c.flash=0;b.arrowAt({x:c.x,y:c.y,mode:'gold'});}
          for(let i=0;i<18;i++)b.debris();
          const quiet=b.arrowHits.length===0;
          b.arrowAt({x:b.x,y,mode:'tempo'});const stop=b.arrowHits.length===0&&b.hp===hp;
          const old=b.hp;b.flash=0;
          b.arrowAt({x:b.x,y,mode:'gold'});b.arrowAt({x:b.x,y,mode:'gold'});
          return b.phase===1&&quiet&&stop&&b.hp===old-b.spec.arrowDamage&&b.arrowHits.length===1;}""")
        print(renderer,'Nwyasách: dano nas presilhas e na placa, efeito expira e flecha bloqueada não marca',flush=True)

        assert ev('v162qa.icons()')=={
            **{id:[f'ui/benefits/{id}.svg']*2 for id in ('fish','stew','cloud','clay')},
            'wet':['ui/benefits/wet.svg']}
        assert not errors,errors
        print(renderer,'cinco ícones e zero erros no console',flush=True)
        page.close()
