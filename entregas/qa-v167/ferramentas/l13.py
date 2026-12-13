# Aciona as prévias reais e conta os desenhos por modelo.
def hook(route):
    r=route.fetch()
    src,tail=r.text().rsplit('\n})();',1)
    probe="""
    window.framesQA={g:0,i:0};
    for(const [k,key] of [['g','setCaryaxisPreview'],['i','setJormadhraModel']]){
      const ff=window.FFGuardians,install=ff[key];
      ff[key]=f=>install.call(ff,async()=>{
        const m=await f(); if(!m)return m;
        const draw=m.draw.bind(m);
        m.draw=(...a)=>{const ok=draw(...a);if(ok)framesQA[k]++;return ok};
        return m;
      });
    }
    """
    route.fulfill(response=r,body=src+probe+'\n})();'+tail)
p.route('**/jogo-d6ca5ca280fb.js*',hook)
reload()
print(b.version,ev("""()=>{let gl=document.createElement('canvas').getContext('webgl');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""))
for k,name in [('','Matas Altas'),('','Campo dos Monumentos'),('g','Guardião de Gileád · Caryaxis'),('i','Guardião de Iomadh · Jörmadhra'),('e','Guardião de Éhrein · Nwyasách')]:
    chapter(name)
    ev("""k=>{const {G,Script,Dlg}=__ff;Script.gen=null;Script.wait=null;Script.queue.length=0;Dlg.close();
      G.lock=false;G.fade=G.fadeTo=0;G.opts.assist=true;
      if(k)G.ents.find(e=>e.type==='boss').begin()}""",k)
    if k:p.wait_for_function("k=>k==='e'?window.__n3dStatus==='preview':framesQA[k]>0",arg=k,timeout=60000)
    p.wait_for_timeout(800)
    print(name,ev("""async()=>{let t=[],prev;
    for(let i=0;i<=90;i++){
      let now=await new Promise(requestAnimationFrame);
      if(i)t.push(now-prev);prev=now;
    }
    return [__ff.G.map.id,framesQA,[0,30,60].map(i=>{let s=t.slice(i,i+30).sort((a,b)=>a-b);return [+(s.reduce((a,b)=>a+b)/30).toFixed(1),+s[28].toFixed(1)]})]}"""))
print(ev("""performance.getEntriesByType('resource').sort((a,b)=>b.duration-a.duration).slice(0,5).map(e=>[e.name.split('/').pop().slice(0,64),Math.round(e.duration)])"""))
