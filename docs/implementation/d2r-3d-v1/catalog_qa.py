import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 900,'height':650})
    page.add_init_script("localStorage.setItem('digital2real.experience-locale.v1', 'en')")
    page.goto(sys.argv[1].rstrip('/') + '/Frontend/index.html#experience-lab')
    cards = page.locator('.simulator-card__main').all()
    assert len(cards) == 2
    for card in cards:
        card.click()
        viewer = page.frame_locator('.simulator-viewer__frame')
        viewer.locator('[data-d2r-shell][lang=en]').wait_for(timeout=45000)
        assert viewer.locator('[data-d2r-shell] > summary').inner_text() == 'Engineering'
        page.locator('.simulator-viewer__close').click()
        assert card.evaluate('(el) => el === document.activeElement')
    print('PASS: both catalog routes, parent locale ES/EN protocol (EN), focus return')
