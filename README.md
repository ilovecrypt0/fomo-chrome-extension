# Fomo Web Helper: Open Any Token on Fomo Terminal

A Chrome extension that will open the token you're looking at on Fomo web. Works on DexScreener, pump.fun, GMGN, Axiom and 36 others.

**[Get it from the Chrome Web Store](https://chromewebstore.google.com/detail/fomo-web-helper-open-any/ealdofmflkmomfdhdocnedhhfmkgbbke)**

Made by [fomotrading.app](https://fomotrading.app/).

![Fomo Web Helper](docs/hero.png)

## Demo

![Demo: one click from a token page to Fomo, pool links, a mode for each site, the shortcut and the 40 supported sites](docs/demo.webp)

## What it does

You find a token on a chart site or a launchpad and want to trade it on Fomo. Without the extension you'd just copy the contract address, go to Fomo, paste it into the search and select the right one. With the extension there's a little "Trade on Fomo" button on the token page and one click will open that same token up on Fomo web.

Lots of chart sites will have the pool address in the link rather than the token address. The extension will go to DexScreener to find out which token the pool is for and then open that token. There's no button on wallet pages or transaction pages.

<img src="docs/button-on-geckoterminal.png" width="360" alt="The Trade on Fomo button on a GeckoTerminal token page">

## The button

The button floats in a corner of the token page. You can drag it to anywhere on the page and it will stay put for that site. There's a little × to hide it for that token.

| Full | Compact |
| --- | --- |
| <img src="docs/button.png" width="380" alt="Trade $Bonk on Fomo button"> | <img src="docs/button-compact.png" width="380" alt="Compact button"> |

## Three modes for each site

Every site has its own mode:

| Mode | What happens on a token page |
| --- | --- |
| Button | Shows the Trade on Fomo button. This is the default. |
| Redirect | Opens the token on Fomo by itself. A short notice lets you cancel before the timer runs out. Going back does not redirect again. |
| Off | Nothing. |

<img src="docs/redirect-notice.png" width="380" alt="Redirect notice with a Cancel button">

The timer is 2 seconds by default. You can set it in Settings from 0 to 10 seconds. At 0 there is no timer at all and the token will just open on Fomo.

## The popup

### Status

The first tab tells you whether the open site is detected and what mode it's in. If the site is detected and active then a green tick will appear on the extension icon in the toolbar so you know without having to open the popup.

| Active | Redirect | Off | Not detected |
| --- | --- | --- | --- |
| <img src="docs/status-active.png" width="220" alt="Status tab: active"> | <img src="docs/status-redirect.png" width="220" alt="Status tab: redirect mode"> | <img src="docs/status-off.png" width="220" alt="Status tab: switched off"> | <img src="docs/status-not-detected.png" width="220" alt="Status tab: site not detected"> |

### Sites

All 40 sites in a single list, grouped by type, with a filter field. You can change one site or all of them at once. "Add site" at the top will turn the extension on for a site that's not already in the list. Chrome will just ask for access to that one site and nothing else.

| Site list | Adding a site |
| --- | --- |
| <img src="docs/sites.png" width="300" alt="Sites tab"> | <img src="docs/sites-add.png" width="300" alt="Add site form"> |

### Settings

Open Fomo in a new tab or the same one, switch to the compact button, reset the button position, set the redirect timer and have a look at the shortcuts.

<img src="docs/settings.png" width="300" alt="Settings tab">

## Shortcuts and right-click

| Action | How |
| --- | --- |
| Open this page's token on Fomo | `Alt+Shift+T` (`⌥⇧T` on Mac) |
| Open the popup | `Alt+Shift+F` (`⌥⇧F` on Mac) |
| Trade a contract address from any page | Select the address, right-click, "Trade on Fomo" |
| Open a link to one of the supported sites on Fomo | Right-click the link, "Open this token on Fomo" |

You can change the keys at `chrome://extensions/shortcuts`.

## Supported sites

| Type | Sites |
| --- | --- |
| Charts | DexScreener, Birdeye, GeckoTerminal, DEXTools, Defined, CMC DEX, Ave.ai |
| Terminals | Axiom, GMGN, Photon, BullX, Padre, Trojan, Nova |
| Launchpads | Pump.fun, Bonk.fun, Bags, Believe, Four.meme, Zora, Clanker, Flaunch |
| Swaps | Jupiter, Raydium, Meteora, Uniswap, PancakeSwap |
| Explorers | Solscan, Etherscan, BaseScan, BscScan, MonadScan |
| Research | RugCheck, Bubblemaps, Solsniffer, KOLscan |
| Wallets | Phantom, OKX Wallet, Binance Wallet |
| Perps | Hyperliquid |

Tokens on Solana, Base, BNB Chain, Ethereum and Monad open on their Fomo token page. Hyperliquid markets open on the matching Fomo perps page.

These sites constantly change their link formats. The extension doesn't rely on one particular format at all. It will pull the address from anywhere in the link and then check it against DexScreener prior to displaying the button. If a site stops working then please open an issue with a link to the page.

## Install

Open the extension's page in the [Chrome Web Store](https://chromewebstore.google.com/detail/fomo-web-helper-open-any/ealdofmflkmomfdhdocnedhhfmkgbbke) and click **Add to Chrome**. Then pin it from the puzzle icon so that the check mark is visible.

To load it by hand instead:

1. Download the zip from the [latest release](https://github.com/ilovecrypt0/fomo-chrome-extension/releases/latest) and unzip it (or click **Code**, then **Download ZIP** on this page).
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** at the top right.
4. Click **Load unpacked** and select the folder you've unzipped (the one with `manifest.json` in it).
5. Pin the extension from the puzzle icon so that the check mark is visible.

Brave, Edge and the other Chromium browsers all load extensions in the same way, it's just been tested in Chromium.

## Privacy and permissions

- It only runs on the sites in the list and on the sites that you add yourself.
- To turn the pool into its token it sends the address from the page link to DexScreener's public API. Nothing else leaves your browser.
- No analytics. No account. No tracking.
- Your settings are stored in Chrome's own sync storage. The button positions are on your device.

| Permission | Why |
| --- | --- |
| `storage` | Saves your settings and button positions |
| `contextMenus` | The right-click items |
| `scripting`, optional site access | Runs the button on sites you add |
| `activeTab` | Reads the open tab's address when you use the shortcut |
| `favicon` | Shows the icon of a site you added |

## Development

No build step. It's just plain JavaScript modules.

```
lib/core.js       site list, link parsing, Fomo link builders
background.js     service worker: lookups, right-click menu, shortcut, icon check mark
content.js        the on-page button and the redirect notice
popup/            the popup
tools/            manifest builder and tests
```

After you change the site list in `lib/core.js`, rebuild the manifest:

```
node tools/build-manifest.mjs
```

Tests:

```
node tools/tests/parse-test.mjs
python3 tools/tests/e2e.py
```

The first one checks 51 page links. The second one requires Playwright for Python and loads the extension into Chromium.

## Fomo referral code

Links opened by this extension will have the referral code `GEMQUEENX`. If you don't already have a Fomo account then you don't need to enter anything at all. Just sign up after clicking one of those links and the code will be applied.

| | |
| --- | --- |
| Code | `GEMQUEENX` |
| What a new account gets | 10% off Fomo's 0.50% trading fee, which makes it 0.45% |
| What stays the same | Trades charged at the 0.05% rate and the fixed fees on small Solana trades |
| When it can be added | Only until the account's first trade |
| Direct link | https://fomo.family/r/GemQueenX |
| In the mobile app | Type the code when the app asks for a referral code at log-in |

If your account has already traded then the code makes no difference to you and the extension works exactly as before.

The creator of this extension gets a cut of the fees that are paid by accounts that join via the code.

The full guide with Fomo's fee bands is at [fomotrading.app/referral-code](https://fomotrading.app/referral-code/).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## About

Made by [fomotrading.app](https://fomotrading.app/) (a site which has guides for the Fomo app).

Not an official Fomo product. Links contain the referral code GEMQUEENX.
