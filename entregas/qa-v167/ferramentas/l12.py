def check(test):
    p.wait_for_timeout(800)
    print(test,ev("""()=>{let s=document.querySelector('#game').getBoundingClientRect(),errors=[],fonts=new Set();
    for(const e of document.querySelectorAll('#menu button,#menu button span,#dlgText,#dlgName,#gold,#dlgChoices button,#menuTitle')){
      let r=e.getBoundingClientRect();if(!r.width||!e.innerText.trim())continue;
      fonts.add(getComputedStyle(e).fontFamily.split(',')[0]);
      if(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1||e.clientWidth&&e.scrollWidth>e.clientWidth+2||e.clientHeight&&e.scrollHeight>e.clientHeight+2)
        errors.push([e.className,e.innerText.slice(0,28),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]);
    }return [s.width/400,s.height/225,[...fonts],errors]}"""))
for lang in ['pt','en']:
    if lang=='en':
        click(-2);click(1);click(-1)
    for w in (1280,1600,1920):
        p.set_viewport_size(dict(width=w,height=w*9//16))
        check((lang,w,'title'))
        click(-3)
        check('chapters')
        p.keyboard.press('ArrowRight',delay=100)
        print('focus',ev('[__ff.Menu.sel,document.activeElement.innerText.slice(0,20)]'))
        click(0,'.chapter-filters')
        click(0,'.chapter-footer')
    chapter('Exterior do Palácio Real')
    ev("""()=>__ff.Dlg.open('idhri',__ff.G.lang==='pt'?'Você outra vez? Como chegou aqui tão depressa?':'You again? How did you get here so quickly?')""")
    p.wait_for_timeout(1400)
    for w in (1280,1600,1920):
        p.set_viewport_size(dict(width=w,height=w*9//16))
        check((w,'HUD'))
    reload()
