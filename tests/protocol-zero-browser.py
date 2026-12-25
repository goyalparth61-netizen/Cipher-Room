import os, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':800})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto('http://localhost:4173/protocol-zero/index.html', wait_until='networkidle')
    page.wait_for_timeout(900)
    assert page.locator('#menu').is_visible(),errors
    page.screenshot(path='/tmp/cipher-menu.png')
    page.locator('#training').click()
    page.wait_for_timeout(600)
    assert page.locator('#hud').is_visible()
    page.screenshot(path='/tmp/cipher-game.png')
    # Checkpoint injection only positions the player; game commands and interactions are performed via UI.
    def checkpoint(x,z,yaw,**extra):
        data=page.evaluate("""p=>{const key='cipher.protocol-zero.save.v1';const data=JSON.parse(localStorage.getItem(key));return Object.assign(data,p);}""",dict(x=x,z=z,yaw=yaw,**extra))
        page.add_init_script("localStorage.setItem('cipher.protocol-zero.save.v1', "+json.dumps(json.dumps(data))+");")
        page.reload(wait_until='networkidle')
        page.locator('#continueGame').click()
        page.wait_for_timeout(300)
    checkpoint(-3.25,-.45,0)
    page.keyboard.press('e')
    assert 'keycard acquired' in page.locator('#toast').inner_text().lower()
    checkpoint(3.3,-.85,0)
    page.keyboard.press('e')
    assert page.locator('#terminal').is_visible()
    for command in ['ls -a','cd .maintenance','cat access.txt']:
        page.locator('#command').fill(command)
        page.locator('#command').press('Enter')
    import re
    token=re.search('ACCESS TOKEN: (\\d+)', page.locator('#terminalOutput').inner_text()).group(1)
    page.locator('#command').fill('unlock '+token)
    page.locator('#command').press('Enter')
    assert 'ACCESS GRANTED' in page.locator('#terminalOutput').inner_text()
    page.screenshot(path='/tmp/cipher-terminal.png')
    page.locator('#closeTerminal').click()
    checkpoint(0,-12,0)
    page.keyboard.press('e')
    assert 'Containment escaped.' in page.locator('#overlayPanel').inner_text()
    assert not errors, errors
    print('PASS: menu, WebGL2 rendering, physical keycard interaction, terminal navigation, token validation, exit, completion screen; no page errors')
    browser.close()
