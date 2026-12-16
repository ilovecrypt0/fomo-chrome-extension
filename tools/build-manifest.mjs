import { writeFileSync } from 'node:fs';
import { matchPatterns } from '../lib/core.js';

const sites = matchPatterns();
const manifest = {
  manifest_version: 3,
  name: 'Fomo Web Helper: Open Any Token on Fomo Terminal',
  short_name: 'Fomo Helper',
  version: '2.1.0',
  description: 'Open any token from DexScreener, pump.fun, GMGN, Axiom and more on Fomo web in one click. Independent tool, not by Fomo.',
  minimum_chrome_version: '110',
  icons: { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png', 48: 'icons/icon-48.png', 128: 'icons/icon-128.png' },
  action: {
    default_title: 'Fomo Web Helper',
    default_popup: 'popup/popup.html',
    default_icon: { 16: 'icons/icon-16.png', 32: 'icons/icon-32.png', 48: 'icons/icon-48.png' },
  },
  background: { service_worker: 'background.js', type: 'module' },
  permissions: ['storage', 'contextMenus', 'scripting', 'activeTab', 'favicon'],
  host_permissions: [...sites, 'https://api.dexscreener.com/*'],
  optional_host_permissions: ['*://*/*'],
  content_scripts: [{ matches: sites, js: ['content.js'], run_at: 'document_idle' }],
  web_accessible_resources: [{ resources: ['icons/icon-128.png'], matches: ['*://*/*'] }],
  commands: {
    _execute_action: { suggested_key: { default: 'Alt+Shift+F' } },
    'trade-current': { suggested_key: { default: 'Alt+Shift+T' }, description: 'Open the token on this page on Fomo' },
  },
};
if (manifest.description.length > 132) throw new Error(`description is ${manifest.description.length} chars (max 132)`);
writeFileSync(new URL('../manifest.json', import.meta.url), JSON.stringify(manifest, null, 2) + '\n');
console.log(`manifest.json written: ${sites.length} site patterns, description ${manifest.description.length} chars`);
