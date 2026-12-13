cdp=p.context.new_cdp_session(p)
cdp.send('DOM.enable')
cdp.send('CSS.enable')
for lang in ('pt','en'):
    if lang=='en':click(-2);click(1);click(-1)
    click(-3)
    for w in (1280,1600,1920):
        p.set_viewport_size(dict(width=w,height=w*9//16))
        p.wait_for_timeout(900)
        sel='#menuTitle'
        node=cdp.send('DOM.querySelector',dict(nodeId=cdp.send('DOM.getDocument')['root']['nodeId'],selector=sel))['nodeId']
        print(lang,w,p.locator(sel).inner_text(),cdp.send('CSS.getPlatformFontsForNode',dict(nodeId=node)))
        if w==1280:p.locator(sel).screenshot(path='/tmp/font-'+lang+'.png')
    click(0,'.chapter-footer')
