"""Optional Chromium UI smoke test. Start npm run preview -- --port 4173 first."""
import json, os, re
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get("CIPHER_URL","http://localhost:4173/protocol-zero/index.html")
OUT=Path(os.environ.get("CIPHER_SCREENSHOTS","cipher-browser-screenshots"))
OUT.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    context=browser.new_context(viewport={'width':1280,'height':800})
    errors=[]
    def fresh(data=None):
        pg=context.new_page()
        pg.on("pageerror",lambda e:errors.append(str(e)))
        if data is not None:
            pg.add_init_script("localStorage.setItem('cipher.protocol-zero.save.v1', "+json.dumps(json.dumps(data))+");")
        pg.goto(BASE,wait_until='networkidle')
        pg.locator('#menu').wait_for(state='visible')
        return pg
    page=fresh()
    page.screenshot(path=str(OUT/'menu.png'))
    page.locator('#training').click()
    page.locator('#hud').wait_for(state='visible')
    page.screenshot(path=str(OUT/'containment.png'))
    def checkpoint(x,z,yaw):
        global page
        data=page.evaluate("""p=>{const key='cipher.protocol-zero.save.v1';const data=JSON.parse(localStorage.getItem(key));return Object.assign(data,p);}""",dict(x=x,z=z,yaw=yaw))
        page.close()
        page=fresh(data)
        page.locator('#continueGame').click()
        page.locator('#hud').wait_for(state='visible')
    checkpoint(-3.25,-.45,0)
    page.keyboard.press('e')
    assert 'keycard acquired' in page.locator('#toast').inner_text().lower()
    checkpoint(3.3,-.85,0)
    page.keyboard.press('e')
    page.locator('#terminal').wait_for(state='visible')
    assert page.locator('#terminalGuide').is_visible()
    for command in ['ls -a','cd .maintenance','cat access.txt']:
        page.locator('#command').fill(command)
        page.locator('#command').press('Enter')
    token=re.search(r'ACCESS TOKEN: (\d+)',page.locator('#terminalOutput').inner_text()).group(1)
    page.locator('#command').fill('unlock '+token)
    page.locator('#command').press('Enter')
    assert 'ACCESS GRANTED' in page.locator('#terminalOutput').inner_text()
    page.screenshot(path=str(OUT/'terminal.png'))
    page.locator('#closeTerminal').click()
    checkpoint(-3.2,-17.3,0)
    page.screenshot(path=str(OUT/'incident-wing.png'))
    page.keyboard.press('e')
    page.locator('#relayFeedback').wait_for(state='visible')
    page.get_by_role('button',name='192.0.2.14').click()
    assert 'Not quite' in page.locator('#relayFeedback').inner_text()
    page.get_by_role('button',name='192.0.2.91').click()
    assert 'Evidence verified' in page.locator('#relayFeedback').inner_text()
    page.locator('#relayClose').click()
    checkpoint(0,-23.7,0)
    page.keyboard.press('e')
    page.locator('#enterSector').wait_for(state='visible')
    page.locator('#enterSector').click()
    sectors=[
        (2,-4.3,-1.2,4.2,-9.9,-16),
        (3,4.6,-2.2,-4.6,-12.6,-19),
        (4,-4.1,-2.7,4,-10.9,-17),
        (5,4.4,-3.2,-4.3,-14.3,-21),
        (6,-4.1,-2.8,4.3,-12.1,-18),
        (7,4.5,-2.8,-4.35,-13.6,-20),
        (8,-4.7,-3.4,4.6,-15.2,-23),
    ]
    def choose(name, *values):
        for value in values:
            page.locator(f'[name="{name}"][value="{value}"]').check()
    for stage,cx,cz,tx,tz,end in sectors:
        checkpoint(cx,cz+1.5,0)
        page.keyboard.press('e')
        page.locator('#dossierAccept').click()
        checkpoint(tx,tz+1.5,0)
        page.screenshot(path=str(OUT/f'sector-{stage}.png'))
        page.keyboard.press('e')
        page.locator('#challengeSubmit').wait_for(state='visible')
        if stage==2:
            choose('message','B')
            choose('indicators','domain','urgency','credentials')
        elif stage==3:
            choose('host','192.0.2.52')
        elif stage==4:
            choose('file','E-17')
        elif stage==5:
            phrases={'TRUST NO SIGNAL','RESTORE HUMAN CONTROL','VERIFY EVERY CLAIM','EVIDENCE BEFORE TRUST'}
            for shift in range(26):
                page.locator('#cipherShift').evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))}",shift)
                phrase=page.locator('#cipherPreview').inner_text()
                if phrase in phrases:
                    page.locator('#decodedPhrase').fill(phrase)
                    break
            else:
                raise AssertionError('No valid decoded phrase')
        elif stage==6:
            choose('patches','parameter','server','encode')
        elif stage==7:
            for action in ['isolate','preserve','recover','verify']:
                page.locator(f'[data-action="{action}"]').click()
        elif stage==8:
            choose('proofs','auth','hash')
            choose('decision','isolate')
        page.locator('#challengeSubmit').click()
        assert 'Verification accepted' in page.locator('#challengeFeedback').inner_text()
        page.locator('#challengeClose').click()
        checkpoint(0,end+2,0)
        page.keyboard.press('e')
        if stage<8:
            page.locator('#enterSector').click()
        else:
            page.get_by_role('heading',name='A SECOND CHANCE').wait_for()
            page.screenshot(path=str(OUT/'ending.png'))
    page.locator('#endingMenu').click()
    page.locator('#missionSelect').click()
    assert page.locator('.mission-card').count()==8
    assert not errors,errors
    print('PASS: menu, WebGL, all eight mission UIs, checkpoints, final ending and mission selection')
    browser.close()
