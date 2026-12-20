"""Run with Python Playwright on the local HTTPS server. Pass --offline
against the production preview once its service worker can install.
"""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright


def drag(page, canvas, x, y, dx, dy):
    box = canvas.bounding_box()
    left = box['x'] + x * box['width']
    top = box['y'] + y * box['height']
    page.mouse.move(left, top)
    page.mouse.down()
    page.mouse.move(left + dx, top + dy, steps=10)
    page.mouse.up()


def inspect(page, theme):
    page.goto('https://localhost:5173/?dev=1')
    tile = page.locator('.lab-tile').filter(has_text='Screw gauge')
    tile.wait_for()
    if '--offline' in sys.argv:
        assert page.evaluate("""Promise.race([
            navigator.serviceWorker.ready.then(() => true),
            new Promise(resolve => setTimeout(() => resolve(false), 12000))
        ])"""), 'Local service worker did not activate'
        page.context.set_offline(True)
        page.reload()
    tile.click()
    page.get_by_text('Start readings', exact=True).click()
    pitch = page.get_by_label('Pitch 1', exact=True)
    pitch.fill('0.5')
    page.locator('.topbar button').click()
    page.get_by_text('Try the demo', exact=True).click()
    canvas = page.locator('.sg-stage canvas')
    canvas.wait_for()
    result = page.locator('.sg-result strong')
    assert result.inner_text() == '0.82 mm'
    assert page.locator('.sg-scale text').all_text_contents() == ['0','0.5','34','33','32','31','30']
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert page.locator('.sg-preview button').evaluate_all(
        'nodes=>nodes.every(b=>b.offsetWidth>=48 && b.offsetHeight>=48)')
    if '--screenshots' in sys.argv and theme == 'light':
        page.screenshot(path=Path(__file__).with_name('wire-light.png'))
    pixels = 'el=>el.toDataURL()'
    before = canvas.evaluate(pixels)
    drag(page, canvas, .2, .69, -94, 30)
    assert canvas.evaluate(pixels) != before
    assert result.inner_text() == '0.82 mm'
    page.get_by_label('Reset view', exact=True).click()
    assert canvas.evaluate(pixels) == before
    assert page.evaluate('window.pulses') == []
    drag(page, canvas, .70, .25, 0, -90)
    assert float(canvas.get_attribute('aria-valuenow')) > 100
    canvas.press('Home')
    canvas.press('ArrowDown')
    assert result.inner_text() == '0.82 mm'
    assert page.evaluate('window.pulses.at(-1)') == [14, 36, 22]
    page.wait_for_timeout(160)
    canvas.press('ArrowUp')
    assert page.evaluate('window.pulses.at(-1)') == 8
    assert result.inner_text() == '0.83 mm'
    page.get_by_text('Use the ratchet', exact=True).click()
    assert result.inner_text() == '0.82 mm'
    assert page.evaluate('window.pulses.at(-1)') == [14, 36, 22]
    page.get_by_text('Sheet', exact=True).click()
    assert result.inner_text() == '0.28 mm'
    if '--screenshots' in sys.argv and theme == 'dark':
        page.screenshot(path=Path(__file__).with_name('sheet-dark.png'))
    switch = page.get_by_role('switch', name='Vibration')
    switch.uncheck()
    page.evaluate('window.pulses = []')
    page.get_by_text('Open the screw', exact=True).click()
    assert result.inner_text() == '2.50 mm'
    page.get_by_text('Use the ratchet', exact=True).click()
    assert result.inner_text() == '0.28 mm'
    page.get_by_text('Empty', exact=True).click()
    assert result.inner_text() == '0.00 mm'
    page.get_by_label('Open the screw by one division').click()
    assert result.inner_text() == '0.01 mm'
    page.locator('.topbar button').click()
    page.get_by_text('Start readings', exact=True).click()
    assert pitch.input_value() == '0.5'
    page.get_by_text('Practise on a drawn screw gauge', exact=True).click()
    assert not switch.is_checked()
    assert page.evaluate('window.pulses') == []
    switch.check()
    assert page.evaluate('window.pulses') == [12]
    drawing = page.locator('.sg-figure svg[role=slider]')
    for _ in range(3):
        drawing.press('PageDown')
    assert page.evaluate('window.pulses.at(-1)') == [14, 36, 22]
    gap = int(drawing.get_attribute('aria-valuenow'))
    # Infer the zero offset from the closed sleeve and the distance between
    # two consecutive whole-millimetre marks, independent of the app's state.
    closed = page.locator('.sg-figure').first
    x = float(closed.locator('.sg-thimble').first.get_attribute('x'))
    marks = closed.locator('.sg-tick-major')
    x0, x1 = (float(marks.nth(i).get_attribute('x1')) for i in (0, 1))
    zero = round(100 * (x - x0) / (x1 - x0))
    psr, csr = divmod(gap + zero, 50)
    for i, value in enumerate([zero/100, psr/2, csr, gap/100]):
        page.locator('.obs5 input').nth(i).fill(str(value))
    page.get_by_text('Check my answer', exact=True).click()
    assert page.locator('.sg-ok').count() == 4
    page.get_by_text('Check my readings', exact=True).first.click()
    assert pitch.input_value() == '0.5'
    page.get_by_text('Try with demo readings', exact=True).click()
    assert page.locator('.big-value').inner_text() == '0.75'
    if '--offline' not in sys.argv:
        page.locator('.play-btn').click()
        page.locator('.reel').wait_for()
        # Seven calculations plus the separate closing interpretation.
        assert page.locator('.reel-bars span').count() == 8
        for _ in range(7):
            assert page.locator('.reel-line').inner_text().strip()
            page.locator('.reel-tap-next').click()
        assert page.locator('.reel-meaning').inner_text().strip()
        page.keyboard.press('Escape')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), headless=True,
                                             args=['--disable-gpu', '--disable-dev-shm-usage',
                                                   '--ignore-certificate-errors'])
        for theme in ['light', 'dark']:
            page = browser.new_page(ignore_https_errors=True, color_scheme=theme,
                                    viewport={'width': 320 if '--offline' in sys.argv else 390, 'height': 930})
            page.set_default_timeout(5000)
            # Capture vibration requests, independent of the test computer's hardware.
            page.add_init_script("""window.pulses = [];
                Object.defineProperty(navigator, 'vibrate', {value: pattern => {
                    window.pulses.push(pattern);
                    return true;
                }});""")
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
            inspect(page, theme)
            assert not errors, errors
            print(theme, 'passed rotation, drag, ratchet, keyboard, all samples, practice and table')
            page.close()
        browser.close()
