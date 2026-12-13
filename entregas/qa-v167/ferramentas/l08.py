def use(test):
    ev("()=>{let g=__ff.G,e=g.ents.find(e=>"+test+");Object.assign(g.player,{x:e.x,y:e.y,vx:0,vy:0})}")
    p.wait_for_timeout(350)
    print('E',ev('[__ff.G.near?.type,__ff.G.near?.id,__ff.G.near?.to]'))
    p.keyboard.press('e',delay=80)
def settle(name):
    last=''
    for _ in range(250):
        p.wait_for_timeout(155)
        m,lock,line=ev('[__ff.G.map.id,__ff.G.lock,__ff.Dlg.active&&__ff.Dlg.full]')
        if line:
            if line!=last:print(line[:145])
            last=line
            p.keyboard.press('Enter',delay=55)
        elif not lock and m==name:
            print(m,ev('[__ff.G.flags.auth_ehrein_moors,__ff.G.flags.auth_ehrein,__ff.G.flags.llew_joined,__ff.G.flags.consultation_requested]'))
            return
    info()
    raise RuntimeError(name)
chapter('Éhrein: vila e Corte')
use("e.to==='ec'")
settle('ec')
use("e.id==='king'")
settle('ec')
info()
chapter('Charneca de Éhrein')
info()
print(ev("__ff.G.ents.filter(e=>e.type.toLowerCase().includes('moor')||e.id==='llewlas').map(e=>[e.type,e.x,e.y,e.id])"))
use("e.to==='witchclearing'")
settle('witchclearing')
info()
print(ev("__ff.G.ents.filter(e=>e.isHollowKing||e.type.toLowerCase().includes('moor')).map(e=>[e.type,e.x,e.y,e.id,e.mhp])"))
ev('__ff.G.opts.assist=true')
use("e.id==='llewlas'")
settle('witchclearing')
print(ev("""()=>{const g=__ff.G,k=g.ents.find(e=>e.isHollowKing),h=[];
for(let i=0;i<110&&!k.dead;i++){
 const {x,y,w,h:height}=k.hitBox();
 if(!k.arrowAt({x:x+w/2,y:y+height/2,mode:'gold'}))break;
 if(h.at(-1)!==k.stage)h.push(k.stage);
}
return [h,k.dead,g.flags.llew_joined,g.quests]
}"""))
settle('witchclearing')
reload()
click(0)
p.wait_for_timeout(1200)
print(state(),ev("[__ff.G.map.id,__ff.G.ents.some(e=>e.isHollowKing&&!e.dead),__ff.G.flags.llew_joined]"))
