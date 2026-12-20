import os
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
        shot=lambda name:p.screenshot(path=str(Path(__file__).with_name(name+'-'+theme+'.jpg')),quality=78,full_page=True)
        def enter():
            p.locator('.lab-tile').filter(has_text='Viscosity').click()
        enter()
        click('Try the demo')
        click('Drop the balls')
        assert p.locator('.big-value').inner_text()=='0.612'
        assert p.locator('.obs5 tbody tr').count()==3
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.locator('.play-btn').click()
        for pose in [1,2,3,4,5,7]:
            p.locator(f'.reel-prof[src$="pose-{pose}.webp"]').wait_for()
            if pose!=7:
                p.locator('.reel-tap-next').click()
        p.locator('.reel-btn').last.click()
        p.locator('.dock .btn-primary').click()
        for _ in range(5):
            p.locator('.opt').first.click()
            p.locator('.dock button').click()
        p.locator('.sheet-paper').wait_for()
        p.locator('textarea').fill('Check the temperature.')
        p.wait_for_timeout(600)
        print(theme,'result, reel, viva and record passed')
        p.goto(url)
        enter()
        click('Set up camera')
        p.get_by_text('Try the demo',exact=True).wait_for()
        click('Try the demo')
        p.get_by_text('Try a mistake',exact=True).wait_for()
        assert not errors,errors
        print(theme,'camera fallback passed')
        if theme=='light':
            # A real MediaStream from a canvas. No physical camera or stored footage.
            p.add_init_script("""navigator.mediaDevices.getUserMedia=async()=>{
                const c=document.createElement('canvas'); c.width=320;c.height=240;
                const g=c.getContext('2d');
                window.release=false;
                let n=0;
                setInterval(()=>{
                    g.fillStyle='white';g.fillRect(0,0,320,240);
                    const y=window.release ? (n++%92)*3-15 : 95;
                    g.fillStyle='#ea2435';g.beginPath();g.arc(160,y,5,0,7);g.fill();
                },34);
                return c.captureStream(30);
            }""")
            p.goto(url)
            enter()
            click('Set up camera')
            p.wait_for_timeout(900)
            canvas=p.locator('canvas')
            box=canvas.bounding_box()
            for x,y in [(100,30),(100,210),(160,95)]:
                canvas.click(position={'x':box['width']*x/320,'y':box['height']*y/240})
            click('Start tracking')
            p.evaluate('window.release=true')
            p.locator('.big-value').wait_for(timeout=18000)
            assert p.locator('.obs5 tbody tr').count()==3
            assert p.locator('.big-value').inner_text()!='–'
            print('MediaStream camera path passed')
            assert not errors,errors
        p.close()
