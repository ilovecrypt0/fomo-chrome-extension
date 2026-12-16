import {
  CHAINS, FROM_DS, EVM_LOOKUP_CHAINS, QUOTE_SYMBOLS, SITES,
  tokenUrl, perpUrl, parsePage, parseInput,
  withDefaults, isTokenAddress, matchPatterns,
} from './lib/core.js';

const DS = 'https://api.dexscreener.com';
const HIT_TTL = 6 * 60 * 60 * 1000;
const MISS_TTL = 5 * 60 * 1000;

async function getSettings() {
  const { settings } = await chrome.storage.sync.get('settings');
  return withDefaults(settings);
}
const modeFor = (settings, siteId) => settings.modes[siteId] || 'button';

async function getJson(url, tries = 2) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (i >= tries) throw e;
    }
  }
}
async function dsPair(dsChain, address) {
  const d = await getJson(`${DS}/latest/dex/pairs/${dsChain}/${address}`);
  return d?.pairs?.[0] || d?.pair || null;
}
async function dsTokenPairs(address) {
  const d = await getJson(`${DS}/latest/dex/tokens/${address}`);
  return d?.pairs || [];
}
const liq = (p) => p?.liquidity?.usd || 0;
const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

function metaFrom(pair, side) {
  const t = pair[side];
  const meta = { symbol: t.symbol, name: t.name, image: side === 'baseToken' ? pair.info?.imageUrl || null : null };
  if (side === 'baseToken') {
    meta.price = Number(pair.priceUsd) || null;
    meta.change24 = pair.priceChange?.h24 ?? null;
    meta.liquidity = liq(pair) || null;
    meta.mcap = pair.marketCap || pair.fdv || null;
    meta.volume24 = pair.volume?.h24 ?? null;
  }
  return meta;
}

function tokenTarget(chain, address, meta = {}) {
  return { kind: 'token', chain, chainName: CHAINS[chain]?.name || chain, address, url: tokenUrl(chain, address), ...meta };
}
function perpTarget(slug) {
  return { kind: 'perp', slug, symbol: slug, name: 'Perpetual', url: perpUrl(slug) };
}

function sideOf(pair) {
  const b = QUOTE_SYMBOLS.has(String(pair.baseToken?.symbol).toUpperCase());
  const q = QUOTE_SYMBOLS.has(String(pair.quoteToken?.symbol).toUpperCase());
  return b && !q ? 'quoteToken' : 'baseToken';
}

const settle = (p) => p.then((v) => ({ v }), () => ({ failed: true }));

async function lookup(cand) {
  const evm = cand.address.startsWith('0x');
  const tokenLike = isTokenAddress(cand.address) || (!evm && cand.address.length <= 44);
  const chains = cand.kind === 'token' ? [] : (cand.chain ? [cand.chain] : evm ? EVM_LOOKUP_CHAINS : ['solana']).filter((c) => CHAINS[c]?.ds);

  const [asToken, ...asPool] = await Promise.all([
    tokenLike ? settle(dsTokenPairs(cand.address)) : { v: [] },
    ...chains.map((c) => settle(dsPair(CHAINS[c].ds, cand.address))),
  ]);

  for (let i = 0; i < chains.length; i++) {
    const pair = asPool[i].v;
    if (!pair) continue;
    const side = sideOf(pair);
    return tokenTarget(chains[i], pair[side].address, metaFrom(pair, side));
  }
  const pairs = (asToken.v || [])
    .filter((p) => FROM_DS[p.chainId] && (!cand.chain || FROM_DS[p.chainId] === cand.chain))
    .filter((p) => same(p.baseToken?.address, cand.address) || same(p.quoteToken?.address, cand.address));
  if (pairs.length) {
    const asBase = pairs.filter((p) => same(p.baseToken.address, cand.address)).sort((a, b) => liq(b) - liq(a))[0];
    const best = asBase || pairs.sort((a, b) => liq(b) - liq(a))[0];
    const side = asBase ? 'baseToken' : 'quoteToken';
    return tokenTarget(FROM_DS[best.chainId], best[side].address, metaFrom(best, side));
  }
  if ((cand.kind === 'token' || cand.trust) && isTokenAddress(cand.address) && (cand.chain || !evm)) {
    return tokenTarget(cand.chain || 'solana', cand.address);
  }
  if (asToken.failed || asPool.some((r) => r.failed)) throw new Error('lookup failed');
  return null;
}

const inflight = new Map();

async function resolve(cand, { fresh = false } = {}) {
  if (!cand) return null;
  if (cand.kind === 'perp') return perpTarget(cand.slug);
  if (cand.kind === 'token' && cand.chain && !fresh) return tokenTarget(cand.chain, cand.address);

  const key = `c:${cand.kind}:${cand.chain || ''}:${cand.address.toLowerCase()}:${cand.trust ? 1 : 0}`;
  if (!fresh) {
    const hit = (await chrome.storage.session.get(key))[key];
    if (hit && Date.now() - hit.t < (hit.v ? HIT_TTL : MISS_TTL)) return hit.v;
  }
  if (inflight.has(key)) return inflight.get(key);
  const job = lookup(cand)
    .then(async (v) => {
      await chrome.storage.session.set({ [key]: { v, t: Date.now() } }).catch(() => {});
      return v;
    })
    .finally(() => inflight.delete(key));
  inflight.set(key, job);
  return job;
}

const open = (target) => chrome.tabs.create({ url: target.url });

async function notice(text) {
  await chrome.storage.session.set({ notice: { text, t: Date.now() } });
  try {
    await chrome.action.openPopup();
  } catch {
  }
}

function badge(tabId, on) {
  if (tabId == null) return;
  chrome.action.setBadgeText({ tabId, text: on ? '✓' : '' }).catch(() => {});
  if (!on) return;
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#21c95e' }).catch(() => {});
  chrome.action.setBadgeTextColor({ tabId, color: '#ffffff' }).catch(() => {});
}

async function targetOf(url) {
  const settings = await getSettings();
  const parsed = parsePage(url, settings.custom);
  return parsed?.cand ? resolve(parsed.cand).catch(() => null) : null;
}

const handlers = {
  async page({ url }, sender) {
    const settings = await getSettings();
    const parsed = parsePage(url, settings.custom);
    const mode = parsed ? modeFor(settings, parsed.site.id) : 'off';
    badge(sender.tab?.id, mode !== 'off');
    if (!parsed?.cand || mode === 'off') return { mode: 'none' };
    let target = null;
    try {
      target = await resolve(parsed.cand);
    } catch {
      return { mode: 'none', retry: true };
    }
    if (!target) return { mode: 'none' };
    return { mode, target, newTab: settings.newTab, compact: settings.compact, delay: settings.redirectDelay };
  },
};

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  const fn = handlers[msg?.type];
  if (!fn) return false;
  fn(msg, sender).then(sendResponse, (e) => sendResponse({ error: String(e?.message || e) }));
  return true;
});

function buildMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'sel', title: 'Trade “%s” on Fomo', contexts: ['selection'] });
    chrome.contextMenus.create({
      id: 'link', title: 'Open this token on Fomo', contexts: ['link'], targetUrlPatterns: matchPatterns(),
    });
  });
}

chrome.contextMenus.onClicked.addListener(async (info) => {
  const text = info.menuItemId === 'link' ? info.linkUrl : info.selectionText;
  const target = await resolve(parseInput(text), { fresh: true }).catch(() => null);
  if (target) return open(target);
  return notice(info.menuItemId === 'link'
    ? 'That link does not point to a token Fomo trades.'
    : 'No contract address found in the selected text.');
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'trade-current') return;
  const active = tab || (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
  if (!active?.url) return notice('Open a token page first, then press the shortcut.');
  const target = await targetOf(active.url);
  if (target) return open(target);
  return notice('No token found on this page.');
});

const scriptId = (host) => `custom-${host.replace(/[^a-z0-9]/g, '-')}`;
const originsFor = (host) => [`*://*.${host}/*`];

async function syncCustomScripts() {
  const { custom } = await getSettings();
  const registered = await chrome.scripting.getRegisteredContentScripts().catch(() => []);
  const have = new Set(registered.map((r) => r.id));
  const want = new Map();
  for (const host of custom) {
    if (SITES.some((s) => s.hosts.includes(host))) continue;
    if (await chrome.permissions.contains({ origins: originsFor(host) })) want.set(scriptId(host), host);
  }
  const stale = [...have].filter((id) => id.startsWith('custom-') && !want.has(id));
  if (stale.length) await chrome.scripting.unregisterContentScripts({ ids: stale }).catch(() => {});
  for (const [id, host] of want) {
    if (have.has(id)) continue;
    await chrome.scripting
      .registerContentScripts([{ id, matches: originsFor(host), js: ['content.js'], runAt: 'document_idle', persistAcrossSessions: true }])
      .catch(() => {});
    const tabs = await chrome.tabs.query({ url: originsFor(host) }).catch(() => []);
    for (const t of tabs) chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['content.js'] }).catch(() => {});
  }
}

chrome.permissions.onAdded.addListener(syncCustomScripts);
chrome.permissions.onRemoved.addListener(syncCustomScripts);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.settings) syncCustomScripts();
});

chrome.runtime.onInstalled.addListener(() => {
  buildMenus();
  syncCustomScripts();
});
chrome.runtime.onStartup.addListener(() => {
  buildMenus();
  syncCustomScripts();
});
