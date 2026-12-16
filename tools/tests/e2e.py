import asyncio, sys, tempfile, pathlib
from playwright.async_api import async_playwright

EXT = str(pathlib.Path(__file__).resolve().parents[2])
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix='fomo-ext-'))
OUT.mkdir(parents=True, exist_ok=True)
BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'
PAIR = 'https://dexscreener.com/solana/5zpyutju9ee6jfymdgok7f6s5kczqtc9fomp3uekuya9'
PAGES = {
    'GeckoTerminal pool': 'https://www.geckoterminal.com/solana/pools/5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9',
    'DexScreener lowercase pair': PAIR,
    'pump.fun coin': 'https://pump.fun/coin/63hc4n3M1wjJCie9Ri1t78971Ky51uH3MBkr1dYBpump',
    'BaseScan token': 'https://basescan.org/token/0x532f27101965dd16442E59d40670FaF5eBB142E4',
    'Hyperliquid perp': 'https://app.hyperliquid.xyz/trade/xyz:MU',
    'wallet on Solscan': f'https://solscan.io/account/{BONK}',
    'wallet on DexScreener': 'https://dexscreener.com/solana/9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
}
STAND_IN = '<html><body style="margin:0;background:#101014;color:#888;font:16px system-ui"><p style="padding:24px">stand-in page</p></body></html>'
CORNER = {'x': 860, 'y': 640, 'width': 420, 'height': 160}


async def main():
    async with async_playwright() as p:
        ctx = await p.chromium.launch_persistent_context(
            tempfile.mkdtemp(prefix='fomo-prof-'), channel='chromium', headless=True,
            viewport={'width': 1280, 'height': 800},
            args=[f'--disable-extensions-except={EXT}', f'--load-extension={EXT}'])
        sw = ctx.service_workers[0] if ctx.service_workers else await ctx.wait_for_event('serviceworker', timeout=15000)
        base = f'chrome-extension://{sw.url.split("/")[2]}/popup/popup.html'
        errors = []
        page = await ctx.new_page()
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.set_viewport_size({'width': 360, 'height': 560})
        await page.goto(base)

        for name, url in PAGES.items():
            r = await page.evaluate('m => chrome.runtime.sendMessage(m)', {'type': 'page', 'url': url})
            t = (r or {}).get('target')
            print(f'{name}:', t['url'] if t else f'no button ({(r or {}).get("mode")})')

        for name, url in {'status-active': PAIR, 'status-not-detected': 'https://example.com/x'}.items():
            await page.goto(f'{base}?tab={url}')
            await page.wait_for_timeout(700)
            await page.screenshot(path=str(OUT / f'{name}.png'))
        await page.goto(f'{base}?tab={PAIR}')
        await page.wait_for_selector('.state')
        print(await page.inner_text('.state'), '|', await page.inner_text('#status .help'))
        await page.click('.tabs button[data-tab="sites"]')
        await page.wait_for_timeout(700)
        await page.screenshot(path=str(OUT / 'sites.png'))
        print('site rows:', await page.locator('#siteList .row').count())
        await page.click('.tabs button[data-tab="settings"]')
        await page.wait_for_timeout(300)
        await page.screenshot(path=str(OUT / 'settings.png'), full_page=True)

        await ctx.route('https://dexscreener.com/**', lambda r: r.fulfill(status=200, content_type='text/html', body=STAND_IN))
        await ctx.route('https://fomo.family/**', lambda r: r.fulfill(status=200, content_type='text/html', body=STAND_IN))
        site = await ctx.new_page()
        site.on('pageerror', lambda e: errors.append('site: ' + str(e)))
        await site.goto(PAIR)
        try:
            await site.wait_for_selector('fomo-helper', state='attached', timeout=60000)
        except Exception:
            pass
        await site.wait_for_timeout(600)
        print('button on pair page:', await site.evaluate("!!document.querySelector('fomo-helper')"))
        badge = await page.evaluate("chrome.tabs.query({url: 'https://dexscreener.com/*'}).then(t => chrome.action.getBadgeText({tabId: t[0].id}))")
        print('icon mark on a detected site:', repr(badge))
        await site.screenshot(path=str(OUT / 'page-button.png'), clip=CORNER)

        await page.evaluate("chrome.storage.sync.set({settings: {modes: {dexscreener: 'redirect'}}})")
        await site.goto(PAIR + '?again=1')
        try:
            await site.wait_for_selector('fomo-helper', state='attached', timeout=60000)
            await site.wait_for_timeout(500)
            await site.screenshot(path=str(OUT / 'page-redirect.png'), clip=CORNER)
            await site.wait_for_url('https://fomo.family/**', timeout=8000)
        except Exception as e:
            errors.append('redirect: ' + str(e)[:120])
        print('redirect went to:', site.url)

        await page.evaluate("chrome.storage.sync.set({settings: {modes: {dexscreener: 'off'}}})")
        await site.goto(PAIR + '?off=1')
        await site.wait_for_timeout(2500)
        badge = await page.evaluate("chrome.tabs.query({url: 'https://dexscreener.com/*'}).then(t => chrome.action.getBadgeText({tabId: t[0].id}))")
        print('off: button', await site.evaluate("!!document.querySelector('fomo-helper')"), '| icon mark', repr(badge))
        await page.evaluate("chrome.storage.sync.remove('settings')")

        print('console errors:', errors or 'none')
        print('screenshots in', OUT)
        await ctx.close()

asyncio.run(main())
