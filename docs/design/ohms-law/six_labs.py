"""Run from the repo root against the HTTPS preview after building apps/web.
Requires Python Playwright and Chromium. Set CHROMIUM_PATH for a local binary.
The production service worker must control the page before going offline.
"""
import os
from playwright.sync_api import sync_playwright

labs = ["Ohm's law", "Screw gauge", "Vernier calipers", "Sonometer", "Spring", "Pendulum"]


def click(label):
    page.get_by_role("button", name=label, exact=True).first.click()


def intro():
    page.locator(".lesson-start").click()
    for pose in [1, 3, 7]:
        art = page.locator(f'.reel-prof[src$="pose-{pose}.webp"]')
        art.wait_for()
        assert art.evaluate("el => el.decode().then(() => el.naturalWidth > 0)")
        assert page.locator(".reel-caption").inner_text().strip()
        if pose != 7:
            page.locator(".reel-tap-next").click()
    page.locator(".reel-btn").last.click()
    assert page.locator(".lesson-start").evaluate("el => document.activeElement === el")


def result():
    page.locator(".play-btn").first.wait_for(timeout=45000)
    if not page.locator(".reel-backdrop").count():
        page.locator(".play-btn").first.click()
    page.locator(".reel-backdrop").wait_for()
    scenes = page.locator(".reel-bars span").count()
    assert scenes >= 3
    for _ in range(scenes - 1):
        page.locator(".reel-tap-next").click()
    page.locator(".reel-btn").last.click()
    page.locator(".step-strip button").nth(1).click()
    page.locator(".opt").first.wait_for()
    assert not page.locator('button[lang]').count()
    assert page.locator('[aria-labelledby="viva-q"].gcard').get_attribute('lang') == language
    if language == "te":
        assert any("\u0c00" <= c <= "\u0c7f" for c in page.locator("#viva-q").inner_text())
    for _ in range(12):
        if not page.locator(".opt").count():
            break
        page.locator(".opt").first.click()
        page.locator(".dock .btn-primary").first.click()
    paper = page.locator(".sheet-paper").first
    paper.wait_for()
    assert len(paper.inner_text()) > 100


def flow(name):
    page.locator(".lab-tile").filter(has_text=name).first.click()
    intro()
    assert not page.locator('button[lang]').count()
    assert page.locator('.exp-head-icon').is_visible()
    assert page.locator('.setup-kit tbody tr').count() >= 3
    assert page.locator('.dock button').all_inner_texts() == ['Try the demo', 'Start readings']
    model = page.locator("canvas[role=slider]")
    if name == "Ohm's law":
        click("Try the demo")
        click("3D")
        model.press("End")
        assert page.evaluate("window.pulses.includes(8)")
        page.evaluate("localStorage.setItem('airlab.tickBuzz','0');window.pulses=[]")
        model.press("ArrowLeft")
        assert model.get_attribute("aria-valuenow") == "99"
        model.press("Shift+ArrowRight")
        click("Reset view")
        model.press("Home")
        box = model.bounding_box()
        page.mouse.move(box["x"] + box["width"] * .325, box["y"] + box["height"] * .58)
        page.mouse.down()
        page.mouse.move(box["x"] + box["width"] * .61, box["y"] + box["height"] * .55, steps=8)
        page.mouse.up()
        assert int(model.get_attribute("aria-valuenow")) > 40
        assert page.evaluate("window.pulses.length === 0")
        page.evaluate("localStorage.removeItem('airlab.tickBuzz')")
        meters = page.locator(".ohm-dials b")
        previous = meters.all_inner_texts()
        click("2D")
        assert previous == meters.all_inner_texts()
        click("Take reading")
        click("3D")
        assert previous == meters.all_inner_texts()
        click("Fill in 6 readings")
        click("See the result")
    elif name == "Vernier calipers":
        click("Try the demo")
        click("Sphere")
        model.press("ArrowLeft")
        click("2D")
        click("3D")
        assert model.get_attribute("aria-valuenow") == "19.9"
        click("Watch a round")
    elif name == "Screw gauge":
        click("Try the demo")
        click("Sheet")
        model.press("ArrowRight")
        click("2D")
        flat = page.locator("svg[role=slider]")
        assert flat.get_attribute("aria-valuenow") == "29"
        flat.press("ArrowRight")
        click("3D")
        assert model.get_attribute("aria-valuenow") == "30"
        page.locator(".topbar button").first.click()
        click("Start readings")
        click("Try with demo readings")
    elif name == "Sonometer":
        click("Try the demo")
        click("2D")
        page.locator("svg [role=slider]").press("ArrowRight")
        click("3D")
        assert model.get_attribute("aria-valuenow") == "51"
        click("Fill in 6 readings")
        page.get_by_role("button", name="See the result", exact=True).click(timeout=17000)
    else:
        click("Try the demo")
        click("Start demo")
        click("Use these points")
        click("2D")
        click("3D")
        click("Start")
    result()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"), args=["--ignore-certificate-errors"])
    failures = []
    for theme in ["light", "dark"]:
        page = browser.new_page(ignore_https_errors=True, viewport={"width": 390, "height": 882}, color_scheme=theme)
        page.set_default_timeout(8000)
        page.on("pageerror", lambda error: failures.append(str(error)))
        page.add_init_script("""
            localStorage.setItem('airlab.tourDone', '1')
            window.pulses = []
            Object.defineProperty(navigator, 'vibrate', { value: v => { window.pulses.push(v); return true } })
        """)
        language = "te" if theme == "dark" else "en"
        page.goto("https://localhost:5173/")
        page.locator(".lab-tile.is-ready").first.wait_for()
        page.evaluate("lang => localStorage.setItem('airlab.settings', JSON.stringify({ lang }))", language)
        page.reload()
        page.locator(".lab-tile.is-ready").first.wait_for()
        for lab in labs:
            assert page.locator(".lab-tile.is-ready").filter(has_text=lab).first.is_enabled(), lab
        page.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>true),new Promise((_,reject)=>setTimeout(()=>reject('No worker'),15000))])")
        # Professor images are cached when a lesson first opens.
        page.reload()
        page.locator(".lab-tile").filter(has_text="Spring").first.click()
        intro()
        page.context.set_offline(True)
        for lab in labs:
            page.reload()
            try:
                flow(lab)
                print(theme, lab, "passed")
            except Exception as error:
                print(theme, lab, str(error)[:300], page.locator("body").inner_text()[:250])
                failures.append(lab)
        # A saved experiment must use the current setting, even after changing language.
        if not failures:
            click("Lab")
            click("Settings")
            page.locator("select").first.select_option("hi")
            page.locator(".topbar button").first.click()
            click("Runs")
            for saved in ["Pendulum", "Ohm's law"]:
                page.locator(".run-row").filter(has_text=saved).first.click()
                page.locator(".step-strip button").nth(1).click()
                assert page.locator(".gcard[aria-labelledby=viva-q]").get_attribute("lang") == "hi"
                assert any("\u0900" <= c <= "\u097f" for c in page.locator("#viva-q").inner_text())
                assert not page.locator("button[lang]").count()
                click("Runs")
            print(theme, "saved runs follow Settings")
        page.close()
    browser.close()
    assert not failures, failures
