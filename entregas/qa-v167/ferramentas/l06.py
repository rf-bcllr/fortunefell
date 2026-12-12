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
            if line!=last:print(line[:85])
            last=line
            p.keyboard.press('Enter',delay=55)
        elif not lock and m==name:
            print(m,ev('[__ff.G.flags.fortune_prayer_choice,__ff.G.flags.auth_iomadh,__ff.G.flags.credential_iomadh,__ff.G.flags.podhraic_returned]'))
            return
    info()
    raise RuntimeError(name)
ev("()=>{__ff.Menu.close();__ff.warp({audienceDone:1,hasBow:1,mirante:1,myriadd_route_chosen:1},[],'ih','bridge')}")
settle('ih')
for target,dest in [('fortune_priest','ih'),('ic','ic'),('governor','ic'),('ih','ih'),('im','im'),('id','im'),('highwoods_river','highwoods_river'),('riverEscortGuard','highwoods_river'),('podhraic','highwoods_river')]:
    use(f"e.id==='{target}'||e.to==='{target}'")
    settle(dest)
reload()
click(0)
settle('highwoods_river')
print('chanceler no rio',ev("__ff.G.ents.some(e=>e.id==='podhraic'&&!e.dead)"))
assert ev('__ff.G.flags.podhraic_returned && __ff.G.flags.credential_iomadh && __ff.G.flags.fortune_prayer_choice===1')
use("e.to==='im'")
settle('im')
use("e.to==='id'")
settle('id')
