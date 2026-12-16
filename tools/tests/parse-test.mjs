import { parsePage, parseInput, tokenUrl, perpUrl } from '../../lib/core.js';
const B='DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', P='63hc4n3M1wjJCie9Ri1t78971Ky51uH3MBkr1dYBpump', E='0x532f27101965dd16442E59d40670FaF5eBB142E4';
const POOL='5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9', EPOOL='0x4e829f8a5213c42535ab84aa40bd4adcce9cba02';
const cases = [
 ['https://dexscreener.com/solana/5zpyutju9ee6jfymdgok7f6s5kczqtc9fomp3uekuya9','auto solana'],
 [`https://dexscreener.com/base/${EPOOL}`,'auto base'],
 [`https://dexscreener.com/arbitrum/${EPOOL}`,null],
 ['https://dexscreener.com/',null],
 [`https://birdeye.so/token/${B}?chain=solana`,'token solana'],
 [`https://birdeye.so/solana/token/${B}`,'token solana'],
 [`https://birdeye.so/token/${E}?chain=base`,'token base'],
 [`https://www.geckoterminal.com/solana/pools/${POOL}`,'auto solana'],
 [`https://www.geckoterminal.com/eth/pools/${EPOOL}`,'auto ethereum'],
 [`https://www.dextools.io/app/en/solana/pair-explorer/${POOL}?t=1`,'auto solana'],
 [`https://www.dextools.io/app/en/ether/pair-explorer/${EPOOL}`,'auto ethereum'],
 [`https://pump.fun/coin/${P}`,'token solana'],
 [`https://pump.fun/advanced/coin/${P}`,'token solana'],
 [`https://pump.fun/${P}`,'auto solana'],
 [`https://pump.fun/profile/${B}`,null],
 [`https://gmgn.ai/sol/token/${P}`,'token solana'],
 [`https://gmgn.ai/sol/token/abc123_${P}`,'token solana'],
 [`https://gmgn.ai/base/token/${E}`,'token base'],
 [`https://gmgn.ai/sol/address/${B}`,null],
 [`https://axiom.trade/meme/${POOL}`,'auto solana'],
 [`https://axiom.trade/t/${P}/@tradenow`,'token solana'],
 [`https://photon-sol.tinyastro.io/en/lp/${POOL}?handle=1`,'auto solana'],
 [`https://neo.bullx.io/terminal?chainId=1399811149&address=${P}`,'auto solana'],
 [`https://neo.bullx.io/terminal?chainId=8453&address=${E}`,'auto base'],
 [`https://solscan.io/token/${B}`,'token solana'],
 [`https://solscan.io/account/${B}`,null],
 [`https://rugcheck.xyz/tokens/${B}`,'token solana'],
 [`https://jup.ag/tokens/${B}`,'token solana'],
 [`https://jup.ag/swap/SOL-${B}`,'auto solana'],
 [`https://jup.ag/swap?sell=So11111111111111111111111111111111111111112&buy=${B}`,'auto solana'],
 [`https://raydium.io/swap/?inputMint=sol&outputMint=${B}`,'auto solana'],
 [`https://raydium.io/launchpad/token/?mint=${P}`,'token solana'],
 [`https://etherscan.io/token/${E}`,'token ethereum'],
 [`https://basescan.org/token/${E}`,'token base'],
 [`https://basescan.org/address/${E}`,null],
 [`https://bscscan.com/token/${E}#balances`,'token bnb'],
 [`https://app.uniswap.org/explore/tokens/base/${E}`,'token base'],
 [`https://app.uniswap.org/explore/tokens/arbitrum/${E}`,null],
 [`https://four.meme/token/${E}`,'token bnb'],
 [`https://zora.co/coin/base:${E}`,'token base'],
 [`https://www.clanker.world/clanker/${E}`,'token null'],
 [`https://web3.okx.com/token/solana/${B}`,'token solana'],
 [`https://web3.binance.com/en/token/sol/${B}`,'token solana'],
 [`https://phantom.com/tokens/solana/${B}`,'token solana'],
 [`https://bags.fm/${B}`,'token solana'],
 [`https://app.bubblemaps.io/sol/token/${B}`,'auto solana'],
 [`https://pancakeswap.finance/swap?outputCurrency=${E}&chain=bsc`,'auto bnb'],
 [`https://app.hyperliquid.xyz/trade/BTC`,'perp BTC'],
 [`https://app.hyperliquid.xyz/trade/xyz:MU`,'perp xyz:MU'],
 [`https://app.hyperliquid.xyz/trade/PURR/USDC`,null],
 [`https://example.com/token/${B}`,'NOSITE'],
];
let bad=0;
for (const [url,want] of cases){
  const r=parsePage(url);
  const got = !r ? 'NOSITE' : !r.cand ? null : r.cand.kind==='perp' ? `perp ${r.cand.slug}` : `${r.cand.kind} ${r.cand.chain}`;
  if (got!==want) { bad++; console.log('FAIL', url, '=>', got, `(want ${want})`); }
}
console.log(`${cases.length - bad}/${cases.length} page cases pass`);
for (const t of [B, E, `CA: ${P} lfg`, 'bonk', 'https://dexscreener.com/solana/5zpyutju9ee6jfymdgok7f6s5kczqtc9fomp3uekuya9', `https://fomo.family/tokens/solana/${B}`, 'https://x.com/user/status/1234567890'])
  console.log(' input', t.slice(0,58).padEnd(58),'=>',JSON.stringify(parseInput(t)));
console.log(' ', tokenUrl('solana',P)); console.log(' ', perpUrl('xyz:MU'));
process.exit(bad ? 1 : 0);
