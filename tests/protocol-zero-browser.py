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
    assert 'Containment escaped.' in page.locator('#overlayPanel').inner_text()
    assert not errors,errors
    print('PASS: cinematic menu, WebGL, keycard, terminal, relay, extraction and completion')
    browser.close()
