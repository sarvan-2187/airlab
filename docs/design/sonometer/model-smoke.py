import os
import math
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH',str(Path.home()/'.cache/vis-browser/chromium')),headless=True,args=['--no-sandbox','--disable-gpu','--ignore-certificate-errors','--disable-dev-shm-usage'])
    for theme in ['light','dark']:
        p = b.new_page(ignore_https_errors=True,viewport={'width':390,'height':900},color_scheme=theme)
        p.set_default_timeout(7000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('console',lambda m:print(m.text[:170]) if m.type=='error' else None)
        p.add_init_script("""window.pulses=[]; Object.defineProperty(navigator,'vibrate',{value:v=>{window.pulses.push(v);return true}})""")
        url='https://localhost:5173/?dev=1'
        p.goto(url)
        click=lambda s:p.get_by_text(s,exact=True).first.click()
        shot=lambda name:p.screenshot(path=str(Path(__file__).with_name(name+'-'+theme+'.jpg')),quality=78,full_page=False)
        p.locator('.lab-tile').filter(has_text='Sonometer').first.click()
        click('Try the demo')
        c=p.locator('canvas[role=slider]')
        c.wait_for()
        print(theme,c.get_attribute('aria-valuenow'),p.evaluate('document.documentElement.scrollWidth'))
        p.wait_for_timeout(700)
        if theme=='light':
            shot('model')
        c.press('ArrowRight')
        assert c.get_attribute('aria-valuenow')=='51'
        assert p.evaluate('window.pulses')==[7]
        c.press('ArrowLeft')
        initial=c.evaluate('c=>c.toDataURL()')
        c.press('Shift+ArrowRight')
        assert c.evaluate('c=>c.toDataURL()')!=initial
        click('Reset view')
        assert c.evaluate('c=>c.toDataURL()')==initial
        knob=p.locator('.sono-knob').bounding_box()
        p.mouse.move(knob['x']+18,knob['y']+18)
        p.mouse.down()
        p.mouse.move(knob['x']+64,knob['y']+18,steps=6)
        p.mouse.up()
        assert int(c.get_attribute('aria-valuenow'))>55
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if theme=='dark':
            rect=c.bounding_box()
            p.mouse.move(rect['x']+70,rect['y']+18)
            p.mouse.down()
            p.mouse.move(rect['x']+140,rect['y']+35,steps=5)
            p.mouse.up()
        p.get_by_role('button',name='Pluck',exact=True).click()
        p.wait_for_timeout(90)
        if theme=='dark':
            shot('model')
            click('Reset view')
        assert [13,24,7] in p.evaluate('window.pulses')
        p.wait_for_timeout(1800)
        p.get_by_role('switch',name='Vibration').uncheck()
        p.evaluate('window.pulses=[]')
        c.press('ArrowRight')
        assert p.evaluate('window.pulses')==[]
        box=c.bounding_box()
        middle=int(c.get_attribute('aria-valuenow'))/2
        x=200+2.65*(middle-54)*math.cos(-.28)
        y=89+2.65*(middle-54)*math.sin(-.28)*math.sin(.49)
        before=c.evaluate('c=>c.toDataURL()')
        c.click(position={'x':x/400*box['width'],'y':y/225*box['height']})
        p.wait_for_timeout(105)
        assert c.evaluate('c=>c.toDataURL()')!=before
        assert p.evaluate('window.pulses')==[]
        p.wait_for_timeout(1800)
        click('Fill in 6 readings')
        p.get_by_role('button',name='See the result').click(timeout=16000)
        p.locator('.big-value').wait_for()
        assert '110.7' in p.locator('.big-value').inner_text()
        print(theme,'controls, wire pluck and six readings passed')
        assert not errors,errors
        p.close()
