from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(__file__).parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    page=browser.new_page(viewport={'width':1200,'height':675})
    page.add_init_script("""window.__noPause=true;
       window.harpStarts=0;window.harpAudio=null;
       const original=HTMLMediaElement.prototype.play;
       HTMLMediaElement.prototype.play=function(...args) {
         if(this.src.endsWith('/ff150/harpa.mp3')){window.harpStarts++;window.harpAudio=this;}
         return original.apply(this,args);
       };""")
    errors=[]
    bad=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('response',lambda r:bad.append(r.url) if r.status>=400 and '/ff152/' in r.url else None)
    page.goto('http://127.0.0.1:3853/jogo.html',wait_until='domcontentloaded')
    page.wait_for_function("window.__ff && document.querySelector('#boot').hidden",timeout=90000)
    def button(label):
        return page.locator('#menuItems').get_by_text(label,exact=True)
    def begin(rings,fate,goose,lang='pt',sound=True):
        page.evaluate("""([rings,fate,goose,lang,sound])=>{
          const f=__ff;
          f.Menu.close();
          f.warp({audienceDone:1,hasBow:1,e_won:1,beanStory:{inVault:goose},goldenNuvelho:fate},rings,'castle','door');
          f.G.lang=lang;
          f.G.opts.sound=sound;
          f.G.route.first=rings[0]==='tempo'?'gilead':'iomadh';
          f.arcanaShowEnding();
        }""",[rings,fate,goose,lang,sound])
        button('Ver estatísticas' if lang=='pt' else 'View statistics').wait_for()
        assert not page.locator('#vault-epilogue-152').count()
        assert not button('Ver epílogo' if lang=='pt' else 'View epilogue').count()
        button('Ver estatísticas' if lang=='pt' else 'View statistics').click()
        button('Ver epílogo' if lang=='pt' else 'View epilogue').click()
        scene=page.locator('#vault-epilogue-152')
        scene.wait_for()
        assert scene.locator('.vault-nuvelho-152').count()==int(fate=='palace')
        assert scene.locator('.vault-goose-152').count()==int(goose)
        assert scene.locator('.vault-plate-152').get_attribute('src').endswith('cofre-vo.webp' if rings[0]=='tempo' else 'cofre-ov.webp')
        assert not page.locator('#arcanaEnd').is_visible()
        if fate=='palace':
            calf=scene.locator('.vault-nuvelho-152').bounding_box()
            stage=scene.bounding_box()
            assert abs(calf['width']/stage['width']-0.33)<0.001
            assert abs((stage['y']+stage['height']-calf['y']-calf['height'])/stage['height']-0.078)<0.001
            if goose:
                nest=scene.locator('.vault-goose-152').bounding_box()
                assert nest['y']+nest['height']<calf['y']
    def wait_audio(expected):
        page.wait_for_function("(count)=>window.harpStarts===count",arg=expected)
        assert page.evaluate("()=>window.harpAudio.currentSrc.endsWith('/ff150/harpa.mp3') && !window.harpAudio.paused")
    def speech_ready(expected):
        page.wait_for_function("""line=>document.querySelector('#dlg.speech-on-art.ready #dlgText span:not(.speech-measure)')?.textContent===line && __ff.G.tick-__ff.Dlg._readyAt>=8""",arg=expected)
    def advance_speech():
        page.locator('#dlg.speech-on-art .speech-paper').click()
        page.locator('#dlg').wait_for(state='hidden')
    def return_to_stats(lang='pt'):
        button('Voltar às estatísticas' if lang=='pt' else 'Back to statistics').click()
        assert not page.locator('#vault-epilogue-152').count()
        assert page.locator('#end-stats-151').is_visible()
        assert page.evaluate("()=>!window.harpAudio || window.harpAudio.paused")
    begin(['tempo','perc'],'palace',True)
    wait_audio(1)
    speech_ready('Sinto sua falta, meu irmão.')
    assert page.evaluate("""()=>__ff.Dlg.who==='inys' && __ff.Dlg.speechPresentation.portrait.currentSrc.endsWith('/irlyn-rainha.webp') && __ff.Dlg.speechPresentation.portrait.naturalWidth>0""")
    assert page.locator('#dlgP').is_visible()
    arrow=page.locator('#dlg.speech-on-art .speaker-chevron')
    assert arrow.is_visible()
    assert arrow.evaluate("""element=>{
      const currentShape=getComputedStyle(element,'::before');
      return currentShape.clipPath.startsWith('polygon(') &&
        currentShape.backgroundImage.includes('rgb(226, 189, 119)');
    }""")
    stage=page.locator('#vault-epilogue-152').bounding_box()
    anchor=arrow.bounding_box()
    assert .25 < (anchor['x']+anchor['width']/2-stage['x'])/stage['width'] < .265
    assert (anchor['y']+anchor['height']-stage['y'])/stage['height'] < .345
    page.screenshot(path=str(out/'epilogo-com-resgatados.jpg'),quality=93)
    advance_speech()
    return_to_stats()
    begin(['perc','tempo'],'executed',False,lang='en')
    wait_audio(2)
    speech_ready('I miss you, brother.')
    page.screenshot(path=str(out/'epilogo-sem-resgates.jpg'),quality=93)
    advance_speech()
    return_to_stats('en')
    begin(['tempo','perc'],'palace',False,sound=False)
    page.wait_for_timeout(260)
    assert page.evaluate('()=>window.harpStarts')==2
    speech_ready('Sinto sua falta, meu irmão.')
    advance_speech()
    return_to_stats()
    begin(['perc','tempo'],None,True)
    wait_audio(3)
    speech_ready('Sinto sua falta, meu irmão.')
    advance_speech()
    button('Voltar ao título').click()
    assert not page.locator('#vault-epilogue-152').count()
    assert page.evaluate("()=>__ff.G.state==='title' && window.harpAudio.paused")
    assert not errors,errors
    assert not bad,bad
    print('Epílogo: sequência até a cena, ambas as mechas, quatro combinações de resgates, escala e separação dos animais, retrato e legendas PT/EN, áudio sem harpa física, mudo e saídas.')
