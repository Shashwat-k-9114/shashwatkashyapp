import asyncio, sys, json, re
from playwright.async_api import async_playwright
SITES = json.load(open(sys.argv[1])); OUT = sys.argv[2]
DISMISS = re.compile(r'^(accept|accept all|reject|i understand|got it|close|×|✕|ok)$', re.I)
async def one(b, key, spec):
    url, wait, reload = spec
    ctx = await b.new_context(viewport={'width': 1440, 'height': 900})
    pg = await ctx.new_page()
    try:
        await pg.goto(url, wait_until='domcontentloaded', timeout=90000)
        await pg.wait_for_timeout(wait)
        if reload: await pg.reload(wait_until='domcontentloaded', timeout=90000); await pg.wait_for_timeout(12000)
        for _ in range(2):
            for btn in await pg.query_selector_all('button, a[role=button], [aria-label="Close"], .close'):
                try:
                    t = (await btn.inner_text()).strip(); al = (await btn.get_attribute('aria-label')) or ''
                    if (DISMISS.match(t) or al.lower() in ('close', 'dismiss')) and await btn.is_visible(): await btn.click(timeout=2000); await pg.wait_for_timeout(600)
                except Exception: pass
        await pg.keyboard.press('Escape'); await pg.mouse.move(720, 450); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=f'{OUT}/{key}.png'); print('ok', key)
    except Exception as e: print('FAIL', key, str(e)[:100])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--proxy-server=http://127.0.0.1:43205', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        await asyncio.gather(*[one(b, k, v) for k, v in SITES.items()])
        await b.close()
asyncio.run(main())
