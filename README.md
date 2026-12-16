# Fomo Web Helper: Open Any Token on Fomo Terminal

A Chrome extension that opens the token you are looking at on [Fomo web](https://fomo.family). It works on DexScreener, pump.fun, GMGN, Axiom and 36 other sites.

Made by [fomotrading.app](https://fomotrading.app/).

![Fomo Web Helper](docs/hero.png)

## Demo

![Demo: the button on a token page, the Status tab, the site list and the redirect timer](docs/demo.gif)

The same 34 seconds in full quality: [docs/demo.mp4](docs/demo.mp4)

## What it does

You find a token on a chart site or a launchpad and want to trade it on Fomo. Without the extension you copy the contract address, open Fomo, paste it into search and pick the right result. With it, a small "Trade on Fomo" button sits on the token page and one click opens the same token on Fomo web.

Many chart sites put the pool address in the link, not the token address. The extension asks DexScreener which token the pool belongs to and opens that token. Wallet pages and transaction pages get no button.

<img src="docs/button-on-geckoterminal.png" width="360" alt="The Trade on Fomo button on a GeckoTerminal token page">

## The button

The button floats in a corner of the token page. Drag it anywhere and it stays there for that site. The small × hides it for that token.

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

The timer is 2 seconds by default. In Settings you can set it anywhere from 0 to 10 seconds. At 0 there is no notice and the token opens on Fomo at once.

## The popup

### Status

The first tab tells you whether the open site is detected and which mode it is in. When a site is detected and active, a green check mark also shows on the extension's icon in the toolbar, so you can tell without opening the popup.

| Active | Redirect | Off | Not detected |
| --- | --- | --- | --- |
| <img src="docs/status-active.png" width="220" alt="Status tab: active"> | <img src="docs/status-redirect.png" width="220" alt="Status tab: redirect mode"> | <img src="docs/status-off.png" width="220" alt="Status tab: switched off"> | <img src="docs/status-not-detected.png" width="220" alt="Status tab: site not detected"> |

### Sites

All 40 sites in one list, grouped by type, with a filter field. Change one site or all of them at once. "Add site" at the top turns the extension on for a site that is not in the list. Chrome asks for access to that one site and nothing else.

| Site list | Adding a site |
| --- | --- |
| <img src="docs/sites.png" width="300" alt="Sites tab"> | <img src="docs/sites-add.png" width="300" alt="Add site form"> |

### Settings

Open Fomo in a new tab or the same one, switch to the compact button, reset the button's position, set the redirect timer, and see the shortcuts.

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

These sites change their link formats often. The extension does not depend on one exact format: it reads the address from anywhere in the link and checks it with DexScreener before it shows the button. If a site stops working, please open an issue with a link to the page.

## Install

The extension is not in the Chrome Web Store yet. To load it by hand:

1. Download the zip from the [latest release](https://github.com/ilovecrypt0/fomo-chrome-extension/releases/latest) and unzip it. (Or click **Code**, then **Download ZIP** on this page.)
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** at the top right.
4. Click **Load unpacked** and pick the unzipped folder (the one with `manifest.json` in it).
5. Pin the extension from the puzzle icon so the check mark is visible.

Brave, Edge and other Chromium browsers load extensions the same way, but it has only been tested in Chromium.

## Privacy and permissions

- It runs only on the sites in the list and on sites you add yourself.
- To turn a pool into its token, it sends the address from the page link to DexScreener's public API. Nothing else leaves your browser.
- No analytics, no account, no tracking.
- Your settings are kept in Chrome's own sync storage. Button positions stay on your device.

| Permission | Why |
| --- | --- |
| `storage` | Saves your settings and button positions |
| `contextMenus` | The right-click items |
| `scripting`, optional site access | Runs the button on sites you add |
| `activeTab` | Reads the open tab's address when you use the shortcut |
| `favicon` | Shows the icon of a site you added |

## Development

No build step. The code is plain JavaScript modules.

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

The first one checks 51 page links. The second one needs Playwright for Python and loads the extension in Chromium.

## Fomo referral code

Links opened by this extension carry the referral code `GEMQUEENX`. If you do not have a Fomo account yet, you do not need to type anything: sign up after following one of those links and the code is applied.

| | |
| --- | --- |
| Code | `GEMQUEENX` |
| What a new account gets | 10% off Fomo's 0.50% trading fee, which makes it 0.45% |
| What stays the same | Trades charged at the 0.05% rate and the fixed fees on small Solana trades |
| When it can be added | Only until the account's first trade |
| Direct link | https://fomo.family/r/GemQueenX |
| In the mobile app | Type the code when the app asks for a referral code at log-in |

If your account has already traded, the code changes nothing for you and the extension works the same.

The maker of this extension earns a share of the fees paid by accounts that join with the code.

The full guide, with Fomo's fee bands, is at [fomotrading.app/referral-code](https://fomotrading.app/referral-code/).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## About

Made by [fomotrading.app](https://fomotrading.app/), a site with guides for the Fomo app.

Not an official Fomo product. Links include the referral code GEMQUEENX.
