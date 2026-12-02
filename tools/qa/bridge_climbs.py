"""Traverse the bridgehead ledges with real projectiles and movement."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page = browser.new_page()
    page.route('https://fonts.googleapis.com/**', lambda route: route.abort())
    page.goto('http://localhost:3221/demos/v118-polimento/myriadd/jogo.html')
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden")
    for area in ('im','gm'):
        result = page.evaluate("""area=>{
          const {G,I,warp,Menu,update}=__ff;
          const time=area==='gm';
          const first=time?'iomadh':'gilead';
          Menu.close();warp({hasBow:1,mirante:1,audienceDone:1,['cut_'+first]:1},
            time?['perc','tempo']:['tempo','perc'],area,'dungeon');
          G.route.first=first;
          const head=G.ents.find(e=>e.type==='head');
          const edge=(head.tx-(time?16:17))*16,floor=head.y+(time?7:9)*16;
          const steps=G.ents.filter(e=>e.type===(time?'fallb':'hplat') && e.x>=edge).sort((a,b)=>a.x-b.x);
          const p=G.player;p.x=edge-8;p.y=floor;p.vx=p.vy=0;
          const tick=()=>update();
          function aim(x,y){
            I.mouse.on=true;I.mouse.last=G.tick;I.mouse.x=x-G.cam.x;I.mouse.y=y-G.cam.y;
            I.pressedSet.shoot=true;tick();
          }
          function jumpTo(x,y){
            I.keys.Space=true;I.pressedSet.jump=true;
            for(let n=0;n<65;n++){
              I.keys.ArrowRight=p.x<x-3;
              I.keys.ArrowLeft=p.x>x+3;
              tick();
              if(n>3 && p.onGround && Math.abs(p.y-y)<3)break;
            }
            I.keys={};return Math.abs(p.y-y)<3 && p.onGround;
          }
          const log=[];
          for(let n=0;n<8;n++)tick();
          for(const [index,step] of steps.entries()){
            if(time){
              // Freeze on the descending stroke, compensating for arrow travel.
              for(let n=0;n<600;n++){
                if(step.by>p.y-47 && step.by<p.y-35)break;
                tick();
              }
              aim(step.x,step.by+7);
            }else{
              aim(edge+116,step.y-1);
            }
            for(let n=0;n<35 && !step.solid();n++)tick();
            const surface=step.solid();
            log.push([index,!!surface,Math.round(p.x-edge),Math.round(floor-p.y)]);
            if(!surface || !jumpTo(time?step.x:step.x+step.pw/2,surface.y))return {log,failed:'step',y:p.y-floor};
          }
          if(!jumpTo(edge+(time?6:7)*16+12,head.y))return {log,failed:'ledge'};
          I.keys.ArrowRight=true;
          for(let n=0;n<180 && !__ff.Dlg.active;n++)tick();
          I.keys={};
          if(!__ff.Dlg.active)return {log,failed:'bridgehead'};
          for(let n=0;n<600 && G.map.id!=='eh';n++){
            if(n%20===0)I.pressedSet.interact=true;
            tick();
          }
          return {log,top:true,map:G.map.id,crossed:!!G.flags.crossed};
        }""",area)
        print(area,result,flush=True)
        assert result.get('top') and result['map']=='eh' and result['crossed'],result
