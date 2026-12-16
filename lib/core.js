export const REF_CODE = 'gemqueenx';
export const FOMO_ORIGIN = 'https://fomo.family';
export const GUIDE_URL = 'https://fomotrading.app/';

export const CHAINS = {
  solana: { name: 'Solana', short: 'SOL', color: '#14f195', ds: 'solana' },
  base: { name: 'Base', short: 'BASE', color: '#4f8bff', ds: 'base' },
  bnb: { name: 'BNB Chain', short: 'BNB', color: '#f0b90b', ds: 'bsc' },
  ethereum: { name: 'Ethereum', short: 'ETH', color: '#8ea2ff', ds: 'ethereum' },
  monad: { name: 'Monad', short: 'MON', color: '#a08bff', ds: 'monad' },
  robinhood: { name: 'Robinhood Chain', short: 'HOOD', color: '#00c805' },
  arc: { name: 'Arc', short: 'ARC', color: '#3ee0ff' },
  elysium: { name: 'Elysium', short: 'ELY', color: '#ff6ec7' },
};

export const FROM_DS = Object.fromEntries(
  Object.entries(CHAINS).filter(([, c]) => c.ds).map(([slug, c]) => [c.ds, slug])
);
export const EVM_LOOKUP_CHAINS = ['base', 'bnb', 'ethereum', 'monad'];

export function tokenUrl(chain, address) {
  return `${FOMO_ORIGIN}/tokens/${chain}/${address}?r=${REF_CODE}`;
}
export function perpUrl(slug) {
  return `${FOMO_ORIGIN}/perps/${encodeURIComponent(slug)}?r=${REF_CODE}`;
}
export function homeUrl() {
  return `${FOMO_ORIGIN}/?r=${REF_CODE}`;
}

const SOL_STRICT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const EVM_TOKEN = /^0x[a-fA-F0-9]{40}$/;
const ADDR_IN_TEXT = /(?<![A-Za-z0-9])(0x[a-fA-F0-9]{64}|0x[a-fA-F0-9]{40}|[A-Za-z0-9]{32,44})(?![A-Za-z0-9])/g;

export const isSolAddress = (a) => SOL_STRICT.test(a);
export const isEvmAddress = (a) => EVM_TOKEN.test(a);
export const isTokenAddress = (a) => SOL_STRICT.test(a) || EVM_TOKEN.test(a);

const QUOTES = new Set(
  [
    'So11111111111111111111111111111111111111112',
    'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
    '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    '0x4200000000000000000000000000000000000006',
    '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
    '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    '0x55d398326f99059fF775485246999027B3197955',
    '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
  ].map((a) => a.toLowerCase())
);
export const QUOTE_SYMBOLS = new Set(['SOL', 'WSOL', 'ETH', 'WETH', 'BNB', 'WBNB', 'MON', 'WMON', 'USDC', 'USDT', 'USD1', 'DAI']);

const ALIAS = {
  sol: 'solana', solana: 'solana',
  base: 'base',
  bsc: 'bnb', bnb: 'bnb',
  eth: 'ethereum', ether: 'ethereum', ethereum: 'ethereum', mainnet: 'ethereum',
  monad: 'monad',
  robinhood: 'robinhood',
  elysium: 'elysium',
};
const CHAIN_IDS = {
  1399811149: 'solana', 501: 'solana',
  8453: 'base', 56: 'bnb', 1: 'ethereum', 143: 'monad',
  4663: 'robinhood', 5042: 'arc', 99901: 'elysium',
};
const OTHER_CHAINS = new Set([
  'arbitrum', 'polygon', 'matic', 'optimism', 'avalanche', 'avax', 'sui', 'ton', 'tron', 'aptos',
  'unichain', 'abstract', 'sonic', 'berachain', 'linea', 'blast', 'zksync', 'scroll', 'mantle',
  'hyperevm', 'plasma', 'sei', 'cronos', 'fantom', 'pulsechain', 'worldchain', 'celo', 'gnosis',
  'starknet', 'ronin', 'apechain', 'soneium', 'megaeth', 'katana', 'bitcoin', 'xlayer',
]);
const CHAIN_KEYS = /^(chain|chainid|chain_id|chainname|network|networkid)$/i;

function chainFromUrl(segs, params) {
  for (const [k, v] of params) {
    if (!CHAIN_KEYS.test(k) || !v) continue;
    const val = v.toLowerCase();
    return ALIAS[val] || CHAIN_IDS[val] || 'other';
  }
  for (const seg of segs) {
    for (const word of seg.toLowerCase().split(/[^a-z0-9]+/)) {
      if (ALIAS[word]) return ALIAS[word];
      if (OTHER_CHAINS.has(word)) return 'other';
    }
  }
  return null;
}

export const CATEGORIES = ['Charts', 'Terminals', 'Launchpads', 'Swaps', 'Explorers', 'Research', 'Wallets', 'Perps'];

export const SITES = [
  { id: 'dexscreener', name: 'DexScreener', cat: 'Charts', hosts: ['dexscreener.com'] },
  { id: 'birdeye', name: 'Birdeye', cat: 'Charts', hosts: ['birdeye.so'], token: /\/token\//, only: /\/token\// },
  { id: 'geckoterminal', name: 'GeckoTerminal', cat: 'Charts', hosts: ['geckoterminal.com'], token: /\/tokens\//, only: /\/(pools|tokens)\// },
  { id: 'dextools', name: 'DEXTools', cat: 'Charts', hosts: ['dextools.io'], only: /pair-explorer|\/token\// },
  { id: 'defined', name: 'Defined', cat: 'Charts', hosts: ['defined.fi'] },
  { id: 'cmcdex', name: 'CMC DEX', cat: 'Charts', hosts: ['dex.coinmarketcap.com'], token: /\/token\// },
  { id: 'ave', name: 'Ave.ai', cat: 'Charts', hosts: ['ave.ai'], only: /\/token\// },

  { id: 'axiom', name: 'Axiom', cat: 'Terminals', hosts: ['axiom.trade'], chain: 'solana', token: /\/t\//, only: /\/(meme|t)\// },
  { id: 'gmgn', name: 'GMGN', cat: 'Terminals', hosts: ['gmgn.ai'], token: /\/token\//, only: /\/token\// },
  { id: 'photon', name: 'Photon', cat: 'Terminals', hosts: ['photon-sol.tinyastro.io'], chain: 'solana', only: /\/(lp|r)\// },
  { id: 'bullx', name: 'BullX', cat: 'Terminals', hosts: ['bullx.io'] },
  { id: 'padre', name: 'Padre', cat: 'Terminals', hosts: ['padre.gg'] },
  { id: 'trojan', name: 'Trojan', cat: 'Terminals', hosts: ['trojan.com'] },
  { id: 'nova', name: 'Nova', cat: 'Terminals', hosts: ['nova.trade'], icon: false },

  { id: 'pumpfun', name: 'Pump.fun', cat: 'Launchpads', hosts: ['pump.fun'], chain: 'solana', token: /\/coin\//, deny: /\/(profile|user|board|live)\// },
  { id: 'bonkfun', name: 'Bonk.fun', cat: 'Launchpads', hosts: ['bonk.fun', 'letsbonk.fun'], chain: 'solana', token: /\/token\//, deny: /\/(profile|user)\// },
  { id: 'bags', name: 'Bags', cat: 'Launchpads', hosts: ['bags.fm'], chain: 'solana', token: /^\/[1-9A-HJ-NP-Za-km-z]{32,44}\/?$/ },
  { id: 'believe', name: 'Believe', cat: 'Launchpads', hosts: ['believe.app'], chain: 'solana', token: /\/coin\//, icon: false },
  { id: 'fourmeme', name: 'Four.meme', cat: 'Launchpads', hosts: ['four.meme'], chain: 'bnb', token: /\/token\// },
  { id: 'zora', name: 'Zora', cat: 'Launchpads', hosts: ['zora.co'], chain: 'base', token: /\/coin\//, only: /\/coin\// },
  { id: 'clanker', name: 'Clanker', cat: 'Launchpads', hosts: ['clanker.world'], token: /\/clanker\//, only: /\/clanker\// },
  { id: 'flaunch', name: 'Flaunch', cat: 'Launchpads', hosts: ['flaunch.gg'], chain: 'base', token: /\/coin\// },

  { id: 'jupiter', name: 'Jupiter', cat: 'Swaps', hosts: ['jup.ag'], chain: 'solana', token: /\/tokens\//, only: /\/(tokens|swap)/ },
  { id: 'raydium', name: 'Raydium', cat: 'Swaps', hosts: ['raydium.io'], chain: 'solana', token: /\/launchpad\/token/ },
  { id: 'meteora', name: 'Meteora', cat: 'Swaps', hosts: ['meteora.ag'], chain: 'solana' },
  { id: 'uniswap', name: 'Uniswap', cat: 'Swaps', hosts: ['app.uniswap.org'], token: /\/tokens\//, only: /\/(tokens|pools)\// },
  { id: 'pancakeswap', name: 'PancakeSwap', cat: 'Swaps', hosts: ['pancakeswap.finance'], chain: 'bnb' },

  { id: 'solscan', name: 'Solscan', cat: 'Explorers', hosts: ['solscan.io'], chain: 'solana', token: /\/token\//, only: /\/token\// },
  { id: 'etherscan', name: 'Etherscan', cat: 'Explorers', hosts: ['etherscan.io'], chain: 'ethereum', token: /\/token\//, only: /\/token\// },
  { id: 'basescan', name: 'BaseScan', cat: 'Explorers', hosts: ['basescan.org'], chain: 'base', token: /\/token\//, only: /\/token\// },
  { id: 'bscscan', name: 'BscScan', cat: 'Explorers', hosts: ['bscscan.com'], chain: 'bnb', token: /\/token\//, only: /\/token\// },
  { id: 'monadscan', name: 'MonadScan', cat: 'Explorers', hosts: ['monadscan.com'], chain: 'monad', token: /\/token\//, only: /\/token\// },

  { id: 'rugcheck', name: 'RugCheck', cat: 'Research', hosts: ['rugcheck.xyz'], chain: 'solana', token: /\/tokens\//, only: /\/tokens\// },
  { id: 'bubblemaps', name: 'Bubblemaps', cat: 'Research', hosts: ['bubblemaps.io'] },
  { id: 'solsniffer', name: 'Solsniffer', cat: 'Research', hosts: ['solsniffer.com'], chain: 'solana' },
  { id: 'kolscan', name: 'KOLscan', cat: 'Research', hosts: ['kolscan.io'], chain: 'solana', deny: /\/(account|wallet|profile)\// },

  { id: 'phantom', name: 'Phantom', cat: 'Wallets', hosts: ['phantom.com'], token: /\/tokens\//, only: /\/tokens\// },
  { id: 'okx', name: 'OKX Wallet', cat: 'Wallets', hosts: ['web3.okx.com'], token: /\/token\//, only: /\/token\// },
  { id: 'binance', name: 'Binance Wallet', cat: 'Wallets', hosts: ['web3.binance.com'], token: /\/token\//, only: /\/token\// },

  { id: 'hyperliquid', name: 'Hyperliquid', cat: 'Perps', hosts: ['app.hyperliquid.xyz'], perp: true },
];

export const DEFAULT_SETTINGS = {
  newTab: true,
  compact: false,
  redirectDelay: 2,
  modes: {},
  custom: [],
};

export const MAX_REDIRECT_DELAY = 10;

export function clampDelay(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return DEFAULT_SETTINGS.redirectDelay;
  return Math.min(MAX_REDIRECT_DELAY, Math.max(0, n));
}

export function withDefaults(s) {
  return {
    ...DEFAULT_SETTINGS,
    ...(s || {}),
    redirectDelay: clampDelay(s?.redirectDelay ?? DEFAULT_SETTINGS.redirectDelay),
    modes: { ...(s?.modes || {}) },
    custom: [...(s?.custom || [])],
  };
}

export function customSite(host) {
  return { id: `custom:${host}`, name: host, cat: 'Your sites', hosts: [host], custom: true };
}

export function cleanHost(input) {
  let h = String(input || '').trim().toLowerCase();
  if (!h) return null;
  try {
    h = new URL(h.includes('://') ? h : `https://${h}`).hostname;
  } catch {
    return null;
  }
  h = h.replace(/^www\./, '');
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h)) return null;
  if (h === 'fomo.family' || h.endsWith('.fomo.family')) return null;
  return h;
}

const hostMatches = (hostname, h) => hostname === h || hostname.endsWith(`.${h}`);

export function siteFor(hostname, custom = []) {
  const host = hostname.toLowerCase();
  for (const s of SITES) if (s.hosts.some((h) => hostMatches(host, h))) return s;
  for (const h of custom) if (hostMatches(host, h)) return customSite(h);
  return null;
}

function decode(s) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function perpFromUrl(u) {
  const segs = u.pathname.split('/').filter(Boolean).map(decode);
  if (segs[0] !== 'trade' || segs.length !== 2) return null;
  const coin = segs[1];
  if (!/^[A-Za-z0-9]{1,14}(:[A-Za-z0-9]{1,14})?$/.test(coin) || /^0x/i.test(coin)) return null;
  return { kind: 'perp', slug: coin };
}

export function candidateFromUrl(u, site = {}) {
  if (site.perp) return perpFromUrl(u);
  const path = decode(u.pathname);
  if (site.deny && site.deny.test(path)) return null;
  const direct = !!(site.token && site.token.test(path));
  if (site.only && !site.only.test(path)) return null;

  const segs = path.split('/').filter(Boolean);
  const hashParts = decode(u.hash.slice(1)).split(/[/?&=]/).filter(Boolean);
  const named = chainFromUrl(segs, u.searchParams);
  if (named === 'other') return null;

  let address = null;
  for (const part of [...segs, ...u.searchParams.values(), ...hashParts]) {
    for (const m of part.matchAll(ADDR_IN_TEXT)) {
      if (QUOTES.has(m[1].toLowerCase())) continue;
      address = m[1];
      break;
    }
    if (address) break;
  }
  if (!address) return null;

  const evm = address.startsWith('0x');
  const evmChain = (c) => (c && c !== 'solana' ? c : null);
  const chain = evm ? evmChain(named) || evmChain(site.chain) : 'solana';
  const kind = direct && isTokenAddress(address) ? 'token' : 'auto';
  return { kind, chain, address };
}

export function parsePage(urlString, custom = []) {
  let u;
  try {
    u = new URL(urlString);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  const site = siteFor(u.hostname, custom);
  if (!site) return null;
  const cand = candidateFromUrl(u, site);
  return cand ? { site, cand } : { site, cand: null };
}

export function parseInput(text) {
  const t = String(text || '').trim();
  if (!t) return null;
  if (/^https?:\/\//i.test(t) || /^[a-z0-9.-]+\.[a-z]{2,}\//i.test(t)) {
    try {
      const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
      if (u.hostname === 'fomo.family') return null;
      const site = siteFor(u.hostname) || {};
      const cand = candidateFromUrl(u, site);
      if (cand) return cand;
    } catch {
    }
  }
  for (const m of t.matchAll(ADDR_IN_TEXT)) {
    if (QUOTES.has(m[1].toLowerCase()) && t.length > m[1].length) continue;
    if (!isTokenAddress(m[1])) continue;
    return { kind: 'auto', chain: m[1].startsWith('0x') ? null : 'solana', address: m[1], trust: true };
  }
  return null;
}

export function matchPatterns() {
  return SITES.flatMap((s) => s.hosts.map((h) => `*://*.${h}/*`));
}

export function shortAddress(a) {
  return a.length > 12 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a;
}
