def pos():
    return ev('[__ff.G.hp,__ff.G.player.x,__ff.G.player.y,__ff.G.player.safe,__ff.G.gold,__ff.G.flags.terr_stash]')
for name in ['Exterior do Palácio Real','Terraços de Nuvem']:
    chapter(name)
    start=pos()
    p.keyboard.down('Space')
    p.wait_for_timeout(220)
    print(name,start,pos())
    p.keyboard.up('Space')
    p.wait_for_timeout(900)
    print('pouso',pos())
    ev('()=>{let g=__ff.G;g.player.y=g.map.h*16+64}')
    p.wait_for_timeout(400)
    print('queda',pos())
    assert pos()[0]==start[0]-1
ev("()=>{let g=__ff.G,e=g.ents.find(e=>e.type=='stash');Object.assign(g.player,{x:e.x,y:e.y,vx:0,vy:0})}")
p.wait_for_timeout(300)
for _ in range(2):
    p.keyboard.press('e',delay=80)
    p.wait_for_timeout(1850)
    print('baú',pos())
reload()
click(0)
p.wait_for_timeout(900)
print('continuar',pos())
chapter('Mirante e escolha de rota')
for _ in range(200):
    if ev('__ff.G.map.id==="mir" && !__ff.G.lock'):break
    if ev('__ff.Dlg.active'):p.keyboard.press('Enter',delay=80)
    p.wait_for_timeout(135)
info()
print(ev('__ff.G.ents.map(e=>[e.type,e.k,e.x,e.y]).slice(0,15)'))
storage=ev('JSON.stringify(localStorage)')
for k,target in [('gilead','gh'),('iomadh','ih')]:
    if k=='iomadh':
        ev("s=>Object.assign(localStorage,JSON.parse(s))",storage)
        reload()
        click(0)
        p.wait_for_function('__ff.G.map?.id==="mir" && !__ff.G.lock')
    ev("k=>{let g=__ff.G,e=g.ents.find(e=>e.type==='bgate'&&e.k===k);Object.assign(g.player,{x:e.x,y:e.y})}",k)
    p.wait_for_timeout(450)
    p.keyboard.press('e',delay=100)
    p.wait_for_function('t=>__ff.G.map.id===t',arg=target,timeout=25000)
    print(k,ev('[__ff.G.map.id,__ff.G.route.approach,__ff.G.flags.myriadd_route_chosen]'))
