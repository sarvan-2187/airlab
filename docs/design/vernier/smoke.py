"""Run against the local HTTPS dev server with Python Playwright and Chromium.

Set CHROMIUM_PATH for a system browser. Add --screenshots to refresh the
two phone previews in this directory. No project dependencies are needed.
"""
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


def scale(page):
    # Read the rendered marks independently of the React state and physics API.
    return page.locator('.v-zoom').evaluate("""el => {
      const marks = [...el.querySelectorAll('g')].map(g =>
        [g.transform.baseVal[0].matrix.e, Number(g.textContent)])
      const lower = marks.splice(-11)
      const msr = marks.filter(([x]) => x <= lower[0][0] + .005).at(-1)?.[1] ?? -1
      const vsc = lower.findIndex(([x]) => marks.some(([y]) => Math.abs(x-y) < .005))
      return [msr, vsc]
    }""")


def start(page, mode):
    page.goto('https://localhost:5173/?dev=1')
    page.locator('.lab-tile').filter(has_text='Vernier calipers').click()
    page.get_by_text(mode, exact=True).click()


def viva(page, count):
    page.locator('.dock .btn-primary').click()
    for _ in range(count):
        page.locator('.opt').first.click()
        page.locator('.dock button').click()
    page.locator('.sheet-paper').wait_for()


def practice(page, theme):
    start(page, 'Practise on a drawn vernier')
    page.locator('#v-zero').wait_for()
    main, match = scale(page)
    assert match >= 0
    zero = round(main + match / 10, 1)
    page.locator('#v-zero').fill(str(zero))
    page.locator('.dock button').click()
    jaw = page.locator('canvas[role=slider]')
    pixels = 'el => el.toDataURL()'
    start_view = jaw.evaluate(pixels)
    jaw.press('Shift+ArrowRight')
    assert jaw.evaluate(pixels) != start_view
    page.get_by_label('Reset view').click()
    assert jaw.evaluate(pixels) == start_view
    page.get_by_text('Cylinder', exact=True).click()
    assert jaw.evaluate(pixels) != start_view
    if theme == 'light':
        page.get_by_text('Sphere', exact=True).click()
    assert jaw.get_attribute('aria-valuenow') == '20'
    assert page.evaluate('window.pulses') == []
    jaw.press('ArrowLeft')
    assert page.evaluate('window.pulses') == [8]
    assert jaw.get_attribute('aria-valuenow') == '19.9'
    jaw.press('ArrowRight')
    assert jaw.get_attribute('aria-valuenow') == '20'
    box = jaw.bounding_box()
    y = box['y'] + box['height'] * .5
    page.mouse.move(box['x'] + box['width'] * .68, y)
    page.mouse.down()
    page.mouse.move(box['x'] + 2, y, steps=12)
    page.mouse.up()
    page.get_by_text('Jaws in contact.', exact=False).wait_for(timeout=3000)
    assert page.evaluate('window.pulses.filter(x => x === 28).length') == 1
    stopped = jaw.get_attribute('aria-valuenow')
    page.get_by_text('2D', exact=True).click()
    drawing = page.locator('svg[role=slider]')
    assert drawing.get_attribute('aria-valuenow') == stopped
    page.wait_for_timeout(160)
    drawing.press('End')
    assert drawing.get_attribute('aria-valuenow') == '20'
    box = drawing.bounding_box()
    y = box['y'] + box['height'] * .5
    page.mouse.move(box['x'] + box['width'] * .68, y)
    page.mouse.down()
    page.mouse.move(box['x'] + 2, y, steps=12)
    page.mouse.up()
    assert drawing.get_attribute('aria-valuenow') == stopped
    assert page.evaluate('window.pulses.filter(x => x === 28).length') == 2
    page.get_by_text('3D', exact=True).click()
    assert jaw.get_attribute('aria-valuenow') == stopped
    main, match = scale(page)
    assert match >= 0
    answer = round(main + match / 10 - zero, 1)
    assert float(jaw.get_attribute('aria-valuenow')) == answer
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if '--screenshots' in sys.argv:
        jaw.evaluate('el => el.blur()')
        page.screenshot(path=Path(__file__).with_name(f'practice-{theme}.png'))
    switch = page.get_by_role('switch', name='Vibration')
    switch.uncheck()
    page.evaluate('window.pulses = []')
    jaw.press('End')
    page.get_by_text('Close jaws', exact=True).click()
    assert page.evaluate('window.pulses') == []
    switch.check()
    assert page.evaluate('window.pulses') == [12]
    for label, value in [('MSR (mm)', main), ('VSC', match), ('Corrected diameter (mm)', answer)]:
        page.get_by_label(label, exact=True).fill(str(value))
    page.locator('.dock button').click()
    assert float(page.locator('.big-value').inner_text()) == answer
    assert page.locator('canvas.v-model').count() == 1
    assert page.locator('.v-check').count() == 4
    assert page.locator('.v-check.is-off').count() == 0
    page.locator('.play-btn').click()
    page.locator('.reel').wait_for()
    assert page.locator('.reel-bars span').count() == 6
    for pose in [3, 6, 4, 2, 5, 7]:
        page.locator(f'.reel-prof[src$="pose-{pose}.webp"]').wait_for()
        assert page.locator('.reel-caption').inner_text().strip()
        if pose != 7:
            page.locator('.reel-tap-next').click()
    page.keyboard.press('Escape')
    viva(page, 3)
    assert page.locator('.sheet-paper .obs5 tbody tr').count() == 1


def manual(page):
    start(page, 'Check my readings')
    page.locator('#v-zero').fill('-0,2')
    assert page.locator('.dock button').is_disabled()
    for i, line in enumerate([3, 4, 5], start=1):
        page.get_by_label(f'MSR {i}', exact=True).fill('12')
        page.get_by_label(f'VSC {i}', exact=True).fill(str(line))
    page.locator('.dock button').click()
    assert page.locator('.big-value').inner_text() == '12.6'
    assert '± 0.1 mm' in page.locator('.big-unit').inner_text()
    viva(page, 3)
    assert page.locator('.sheet-paper .obs5 tbody tr').count() == 3
    page.locator('textarea').fill('Reading in three directions')
    page.wait_for_timeout(650)
    page.reload()
    page.locator('.tabbar button').nth(1).click()
    page.locator('.run-row').first.click()
    page.locator('.step-strip button').last.click()
    assert page.locator('textarea').input_value() == 'Reading in three directions'
    start(page, 'Check my readings')
    page.locator('#v-zero').fill('0.2')
    page.locator('input[type=checkbox]').check()
    for label, value in [('MSR', '12'), ('VSC', '4'), ('VSC × LC', '0.4'),
                         ('Observed', '12.4'), ('Corrected', '12.6')]:
        page.get_by_label(label + ' 1', exact=True).fill(value)
    page.locator('.dock button').click()
    assert page.locator('.big-value').inner_text() == '12.2'
    assert 'Sign of the zero error' in page.locator('body').inner_text()
    assert page.locator('.v-check.is-off').count() == 1
    viva(page, 2)


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'), headless=True,
                                             args=['--disable-gpu', '--disable-dev-shm-usage'])
        for theme in ['light', 'dark']:
            page = browser.new_page(ignore_https_errors=True, color_scheme=theme,
                                    viewport={'width': 390, 'height': 930})
            # Capture vibration requests, independent of the test computer's hardware.
            page.add_init_script("""window.pulses = [];
                Object.defineProperty(navigator, 'vibrate', {value: pattern => {
                    window.pulses.push(pattern);
                    return true;
                }});""")
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
            practice(page, theme)
            manual(page)
            assert not errors, errors
            print(theme, 'passed both modes, reel, viva, record and saved note')
            page.close()
        browser.close()
