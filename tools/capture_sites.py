"""Capture hero screenshots of live sites through the agent proxy (TLS verified via NSS store)."""
import asyncio, sys, json
from playwright.async_api import async_playwright
SITES = json.load(open(sys.argv[1])); OUT = sys.argv[2]
async def one(b, key, url):
    ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
    pg = await ctx.new_page()
    try:
        await pg.goto(url, wait_until='domcontentloaded', timeout=45000)
        await pg.wait_for_timeout(7000)
        await pg.screenshot(path=f'{OUT}/{key}.png')
        print('ok', key)
    except Exception as e: print('FAIL', key, str(e)[:120])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--proxy-server=http://127.0.0.1:34195', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        keys = list(SITES.items())
        for i in range(0, len(keys), 3):
            await asyncio.gather(*[one(b, k, u) for k, u in keys[i:i+3]])
        await b.close()
asyncio.run(main())
