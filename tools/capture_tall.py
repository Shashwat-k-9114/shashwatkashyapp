"""Capture tall (3-screen) scroll captures of live sites for the scrolling screens in the Amphitheatre.
Through the agent proxy, TLS verified. python3 tools/capture_tall.py tools/sites.json /tmp/tall"""
import asyncio, sys, json
from playwright.async_api import async_playwright
SITES = json.load(open(sys.argv[1])); OUT = sys.argv[2]
SKIP = set(sys.argv[3].split(',')) if len(sys.argv) > 3 and sys.argv[3].startswith('-') is False and '=' not in sys.argv[3] and False else set()
ONLY = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
CLEAN = """() => { for (const b of document.querySelectorAll('button, a')) { if (/^(essential only|reject all|accept|accept all|got it|ok)$/i.test((b.textContent || '').trim())) { try { b.click(); } catch (e) {} } } for (const el of document.querySelectorAll('[role=dialog],[aria-modal=true],.modal,.popup,#popup,.newsletter-popup,.cookie,#cookie-banner,.cookie-banner')) { if (getComputedStyle(el).position === 'fixed' || el.getAttribute('role')) el.remove(); }
  for (const el of document.querySelectorAll('body *')) { const s = getComputedStyle(el); if (s.position === 'fixed' && +s.zIndex > 999 && el.offsetHeight > innerHeight * 0.5) el.remove(); }
  document.documentElement.style.overflow = 'auto'; document.body.style.overflow = 'auto'; }"""
async def one(b, key, url):
    ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
    pg = await ctx.new_page()
    try:
        await pg.goto(url, wait_until='domcontentloaded', timeout=60000)
        await pg.wait_for_timeout(int(__import__('os').environ.get('WAIT', '6000')))
        await pg.keyboard.press('Escape'); await pg.evaluate(CLEAN)
        for y in range(0, 3000, 300):
            await pg.evaluate(f'window.scrollTo(0,{y})'); await pg.wait_for_timeout(350)
        await pg.evaluate('window.scrollTo(0,0)'); await pg.wait_for_timeout(1500); await pg.evaluate(CLEAN)
        h = await pg.evaluate('Math.min(document.documentElement.scrollHeight, 2700)')
        await pg.screenshot(path=f'{OUT}/{key}.png', full_page=True, clip={'x': 0, 'y': 0, 'width': 1440, 'height': h})
        print('ok', key, h)
    except Exception as e: print('FAIL', key, str(e)[:140])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--proxy-server=http://127.0.0.1:34195', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        keys = [(k, u) for k, u in SITES.items() if (ONLY is None or k in ONLY)]
        for i in range(0, len(keys), 3):
            await asyncio.gather(*[one(b, k, u) for k, u in keys[i:i+3]])
        await b.close()
asyncio.run(main())
