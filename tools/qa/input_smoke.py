"""Run against the audit build served on localhost:3221."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    page.route('https://fonts.googleapis.com/**', lambda route: route.abort())
    page.goto('http://localhost:3221/demos/v118-polimento/myriadd/jogo.html?mapa=garden')
    page.wait_for_function("window.__ff?.G.map?.id === 'garden'", timeout=90000)
    assert page.evaluate("""() => {
      const {I,G} = __ff;
      I.padAim = 0;
      const right = I.aimAngle({...G.player, face:-1}) === 0;
      const stage = document.querySelector('#stage');
      const press = button => stage.dispatchEvent(new PointerEvent('pointerdown',{button,bubbles:true}));
      press(1);
      const middleIgnored = !I.mouse.l;
      press(0);
      const held = I.mouse.l;
      dispatchEvent(new PointerEvent('pointercancel'));
      dispatchEvent(new Event('blur'));
      return right && middleIgnored && held && !I.mouse.l && !I.pressed('shoot') && document.documentElement.lang==='pt-BR';
    }""")
    browser.close()
