import base64,csv,json,os
from io import BytesIO
from PIL import Image, ImageDraw
from pathlib import Path
from playwright.sync_api import sync_playwright

stage=os.environ.get('FF_STAGE','before')
root=Path('/dev/shm/ff158')
target=root/'qa'/stage
target.mkdir(parents=True,exist_ok=True)
origin=root/('base/fortune-fell-v158' if stage=='before' else 'work/fortune-fell-v159')
entry='http://127.0.0.1:3860/'+str(origin.relative_to(root))+'/myriadd/jogo.html'
js=(origin/'myriadd/jogo-d6ca5ca280fb.js').read_text()
prefix,end=js.rsplit('\n})();',1)
hook=prefix+'''
window.__qa={Arc:ARCANA_ICONS,arcanaSvg,arcanaIconFor,UPGRADES,SHOP_ICON,SHOP_PAL,
  idhriSprite:(frame,rings)=>idhriSprite(frame,rings),spriteDetail,makeEnt,LEVELS,VIG,endingStats151,ENT,
  Story,Dlg,drawPlayer,render,playerFrame,loadMap,
  Talk, drawCinematic154, vaultEpilogue153, openWorkshop, artHairState,
  tickWorld, hint:()=>G.near};
})();'''+end
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    page=b.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/jogo-d6ca5ca280fb.js?v=*',lambda r:r.fulfill(body=hook,content_type='text/javascript'))
    page.goto(entry,wait_until='domcontentloaded')
    wait=page.wait_for_function
    ev=page.evaluate
    wait("window.__qa && document.querySelector('#boot').hidden",timeout=110000)
    print("Boot da versão pronto",flush=True)
    def scene(name,spawn='hub',flags=None):
        ev("""([name,spawn,flags])=>{const f=__ff;f.Menu.close();f.Dlg.close();f.G.lang='pt';
          f.warp({audienceDone:1,mirante:1,hasBow:1,...flags},['tempo','perc'],name,spawn);
          f.G.opts.sound=false;f.G.gold=180;}""",[name,spawn,flags or {}])
        wait("__ff.G.fade<.01 && !__ff.G.lock")
    def shot(name):
        page.screenshot(path=str(target/(name+'.jpg')),quality=89)
    scene('workshop','door')
    ev('__qa.openWorkshop()')
    page.wait_for_timeout(575)
    shot('oficina')
    data=ev("""()=>({icons:__qa.Arc,stats:__qa.endingStats151().map(row=>row.slice(0,2)),
      updates:__qa.UPGRADES.map(x=>({key:x.k,name:x.pt,desc:x.dpt,cost:x.cost(0),icon:__qa.Arc['u_'+x.k]?'u_'+x.k:'draw'})),
      shop:__qa.SHOP_ICON,palette:__qa.SHOP_PAL,
      shopBounds:{options:[...document.querySelectorAll('#menuItems button')].map(x=>[x.getBoundingClientRect().top,x.getBoundingClientRect().bottom]),
      overall:document.querySelector('#menu').getBoundingClientRect().toJSON()}})""")
    (target/'ui.json').write_text(json.dumps(data,ensure_ascii=False))
    print('Oficina',data['shopBounds'],flush=True)

    roster=ev("""()=>{const q=__qa,g=__ff.G;
      const cnv=document.createElement('canvas');cnv.width=144;cnv.height=150;const c=cnv.getContext('2d');
      const scans=[], samples=[];
      function record(actor,hair,state,frame,draw){
        c.clearRect(0,0,144,150);draw();
        const dat=c.getImageData(0,0,144,150).data;let top=150,bottom=-1,coreTop=150;
        for(let y=0;y<150;y++)for(let x=0;x<144;x++)if(dat[(y*144+x)*4+3]>141){
          top=Math.min(top,y);bottom=Math.max(bottom,y);
          if(x>50&&x<94)coreTop=Math.min(coreTop,y);
        }
        scans.push({actor,hair,state,frame,height:bottom-top+1,core:bottom-coreTop+1,feet:127-bottom});
        if(actor==='Idhrí'&&hair==='violeta'&&['idle0','run0','run2','sprint0','hurt','swim0','gripReach','gripHang','gripPull'].includes(frame)&&!samples.some(s=>s.frame===frame) ||
           actor==='Llewlás'&&['parada','sprint','queda','dano','nado'].includes(state)&&!samples.some(s=>s.frame===state))
          samples.push({frame:actor==='Idhrí'?frame:state,actor,png:cnv.toDataURL()});
      }
      for(const [hair,rings] of Object.entries({neutro:[],violeta:['tempo'],laranja:['perc'],
          violeta_laranja:['tempo','perc'],laranja_violeta:['perc','tempo']})){
        const frames={parada:['idle0','idle1'],corrida:['run0','run1','run2','run3'],sprint:Array.from({length:6},(_,i)=>'sprint'+i),
          pulo:['jump'],queda:['fall'],pouso:['idle0','idle1','run0','run1','run2','run3'],golpe:['melee0','melee1','melee2'],
          tiro_parado:['idle0','idle1'],tiro_no_ar:['jump','fall'],dano:['hurt'],dash:['dash'],
          nado:['swim0','swim1','swim2'],boia:['tread0','tread1','tread2'],subida:['gripReach','gripHang','gripPull']};
        for(const [state,names] of Object.entries(frames))for(const frame of names){
          const img=q.idhriSprite(frame,rings)[0],pic=q.spriteDetail.get(img)||img;
          record('Idhrí',hair,state,frame,()=>c.drawImage(pic,72-img.width,128-img.height*2,img.width*2,img.height*2));
        }
      }
      const actual=q.makeEnt({type:'moorCompanion',tx:2,ty:2});
      const x=g.cam.x,y=g.cam.y;g.cam.x=0;g.cam.y=0;
      for(const [state,inputs] of Object.entries({
        parada:[{}],corrida:[0,1,2,3,4,5].map(motion=>({motion})),sprint:[0,1,2,3,4,5].map(motion=>({motion,running:true})),
        pulo:[{pose:1,onGround:false}],queda:[{pose:2,onGround:false}],pouso:[{}],
        golpe:[10,7,2].map(thrust=>({pose:6,thrust})),tiro:[7,12,20].map(throwing=>({throwing})),
        dano:[{pose:3,stun:5}],nado:[0,7,14].map(swimStroke=>({swimming:true,swimStroke})),
        boia:[0,7,14].map(swimStroke=>({swimming:true,treading:true,swimStroke})),dash:[{followDash:5}]
      }))for(const [index,props] of inputs.entries())record('Llewlás','único',state,index,()=>{
        c.save();c.scale(2,2);
        actual.draw.call({...actual,x:36,y:64,onGround:true,face:1,motion:null,pose:0,thrustFace:1,throwFace:1,...props},c);
        c.restore();
      });
      g.cam.x=x;g.cam.y=y;
      return {scans,samples};
    }""")
    with (target/'quadros.csv').open('w') as f:
        w=csv.DictWriter(f,fieldnames=roster['scans'][0]);w.writeheader();w.writerows(roster['scans'])
    board=Image.new('RGBA',(884, 340),'#211928')
    labels=ImageDraw.Draw(board)
    for i,row in enumerate(roster['samples']):
        x=12+(i%9)*97; y=13+(i//9)*164
        cell=Image.open(BytesIO(base64.b64decode(row['png'].split(',',1)[1]))).convert('RGBA').crop((30,24,114,140))
        labels.line((x,y+102,x+84,y+102),fill='#806e78')
        board.alpha_composite(cell,(x,y))
        labels.text((x+1,y+121),row['actor'],fill='#e9d3aa')
        labels.text((x+1,y+137),row['frame'],fill='#f3e7d9')
    board.convert('RGB').save(target/'sprites.jpg',quality=91)
    print('Quadros:',len(roster['scans']),flush=True)
    for scene_name,key,matcher in [('bean_cloud','harpa', "e=>e.type==='beanHarp150'")]:
        scene(scene_name,'base',{'beanStory':{'stage':'grown'}})
        ev("""matcher=>{const g=__ff.G, e=g.ents.find(eval(matcher));g.player.x=e.x;g.player.y=e.y;e.interact();}""",matcher)
        wait("__ff.G.paint?.fullFrame && __ff.G.fade<.01")
        shot(key)
    ev("""()=>{const f=__ff;f.Dlg.close();f.Menu.close();f.G.state='end';const mock=document.createElement('div');
      document.querySelector('#stage').appendChild(mock);__qa.vaultEpilogue153(mock,x=>x);}""")
    wait("document.querySelector('#vault-epilogue-152 .vault-plate-152')")
    page.wait_for_timeout(550)
    shot('epilogo')
    wait("__ff.Dlg.active && document.querySelector('#dlg.ready')")
    ev('__ff.Dlg.close()')
    wait("document.querySelector('#menu.end-actions-151')")
    page.wait_for_timeout(570);shot('epilogo-botoes')
    print('Erros:',errors[:8],flush=True)
