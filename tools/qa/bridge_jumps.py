"""Attempt running jumps with only the other kingdom's resonance."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page = browser.new_page()
    page.route('https://fonts.googleapis.com/**', lambda route: route.abort())
    page.goto('http://localhost:3221/demos/v118-polimento/myriadd/jogo.html')
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden")
    for area in ('gm','im'):
        for offset in (-12,-6,0,4):
            result = page.evaluate("""([area,offset])=>{
              const {G,I,warp,Menu,update}=__ff;
              const gilead=area==='gm';
              Menu.close();
              warp({audienceDone:1,hasBow:1,mirante:1},[gilead?'perc':'tempo'],area,'dungeon');
              const head=G.ents.find(e=>e.type==='head');
              const edge=(head.tx-(gilead?16:17))*16;
              const floor=head.y+(gilead?7:9)*16;
              const p=G.player;
              p.x=edge-60;p.y=floor;p.vx=p.vy=0;
              let jumped=false,minY=floor,stood=false;
              for(let frame=0;frame<110;frame++){
                I.keys.ArrowRight=true;
                if(!jumped && p.x>=edge+offset){
                  I.keys.Space=true;I.pressedSet.jump=true;jumped=true;
                }
                update();
                if(jumped){minY=Math.min(minY,p.y);stood ||= p.onGround && p.y<=head.y && p.x>edge;}
                if(p.y>floor+60)break;
              }
              I.keys={};
              return {jumped,rise:Math.round(floor-minY),ledge:floor-head.y,stood};
            }""",[area,offset])
            print(area,offset,result)
            assert result['jumped'] and not result['stood'] and 0<result['rise']<result['ledge']
