import {
  SITES, CATEGORIES, REF_CODE, GUIDE_URL, homeUrl, withDefaults, customSite, cleanHost, siteFor, MAX_REDIRECT_DELAY, clampDelay,
} from '../lib/core.js';

const $ = (id) => document.getElementById(id);

function h(tag, props = {}, ...children) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) n.append(c);
  return n;
}
function icon(d) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 16 16');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  s.append(p);
  return s;
}
const I = {
  close: 'm4 4 8 8M12 4l-8 8',
  page: 'M4 2h5l3 3v9H4zM9 2v3h3',
};

const MODES = [
  ['button', 'Button', 'Shows a Trade on Fomo button on the token page'],
  ['redirect', 'Redirect', 'Sends the token page to Fomo by itself'],
  ['off', 'Off', 'Does nothing on this site'],
];
const STATUS_TEXT = {
  button: 'Active on this site. A Trade on Fomo button shows on its token pages.',
  redirect: 'Active on this site. Its token pages open on Fomo by themselves.',
  off: 'Detected, but switched off on this site.',
};

let settings = withDefaults();
let host = null;

const saveSettings = () => chrome.storage.sync.set({ settings });
const allSites = () => [...settings.custom.map(customSite), ...SITES];
const modeOf = (id) => settings.modes[id] || 'button';
const originsOf = (name) => [`*://*.${name}/*`];
function setMode(id, value) {
  if (value === 'button') delete settings.modes[id];
  else settings.modes[id] = value;
  return saveSettings();
}

function modeButtons(current, onPick) {
  return MODES.map(([value, text, title]) => h('button', {
    type: 'button', 'data-mode': value, 'aria-pressed': String(current === value), text, title, onclick: () => onPick(value),
  }));
}
function modePicker(site, after) {
  return h('div', { class: 'seg', role: 'group', 'aria-label': `Mode on ${site.name}` },
    modeButtons(modeOf(site.id), async (v) => { await setMode(site.id, v); after(); }));
}
function siteIcon(site) {
  const letter = () => h('span', { class: 'letter', text: site.name.slice(0, 1).toUpperCase() });
  if (site.icon === false) return letter();
  const src = site.custom
    ? `${chrome.runtime.getURL('/_favicon/')}?pageUrl=${encodeURIComponent(`https://${site.hosts[0]}/`)}&size=32`
    : `../icons/sites/${site.id}.png`;
  const img = h('img', { src, alt: '' });
  img.addEventListener('error', () => img.replaceWith(letter()), { once: true });
  return img;
}
function empty(title, text, action) {
  return h('div', { class: 'panel empty' }, h('span', { class: 'glyph' }, icon(I.page)), h('b', { text: title }), h('p', { text }), action || null);
}
const refresh = () => { renderStatus(); renderSites(); };

async function renderStatus() {
  const box = $('status');
  const site = host ? siteFor(host, settings.custom) : null;
  if (site) {
    const mode = modeOf(site.id);
    const granted = !site.custom || (await chrome.permissions.contains({ origins: originsOf(site.hosts[0]) }));
    const state = !granted ? 'Needs access' : mode === 'off' ? 'Off' : 'Active';
    box.replaceChildren(
      h('div', { class: 'panel' },
        h('div', { class: 'row site-head' },
          siteIcon(site),
          h('span', { class: 'row-label' }, site.name, site.custom ? null : h('small', { text: site.hosts[0] })),
          h('span', { class: `state${state === 'Active' ? ' on' : ''}`, text: state })),
        granted
          ? h('div', { class: 'row' }, h('span', { class: 'row-label', text: 'Mode' }), modePicker(site, refresh))
          : h('div', { class: 'row' },
            h('span', { class: 'row-label', text: 'Allow access to this site' }),
            h('button', { class: 'btn', type: 'button', text: 'Allow', onclick: () => addSite(site.hosts[0]) }))),
      h('p', { class: 'help', text: granted ? STATUS_TEXT[mode] : 'Chrome needs your permission before the button can show here.' }));
  } else if (host === 'fomo.family' || host?.endsWith('.fomo.family')) {
    box.replaceChildren(empty('You are on Fomo web', 'Open a chart site and the Fomo button shows on its token pages.'));
  } else if (host) {
    box.replaceChildren(empty('Not detected', `${host} is not on the list of supported sites.`,
      h('button', { class: 'btn primary', type: 'button', text: 'Turn on for this site', onclick: () => addSite(host) })));
  } else {
    box.replaceChildren(empty('Open a supported site', 'The Fomo button shows on the token pages of the sites on the list.',
      h('button', { class: 'btn', type: 'button', text: 'See all sites', onclick: () => showTab('sites') })));
  }
}

async function siteRow(site) {
  const name = site.hosts[0];
  const extra = [];
  let sub = null;
  if (site.custom) {
    if (!(await chrome.permissions.contains({ origins: originsOf(name) }))) {
      sub = h('small', { text: 'Needs access' });
      extra.push(h('button', { class: 'btn', type: 'button', text: 'Allow', onclick: () => addSite(name) }));
    }
    extra.push(h('button', { class: 'rm', type: 'button', title: `Remove ${name}`, 'aria-label': `Remove ${name}`, onclick: () => removeSite(name) }, icon(I.close)));
  }
  return h('div', { class: `row${modeOf(site.id) === 'off' ? ' is-off' : ''}` },
    siteIcon(site), h('span', { class: 'row-label' }, site.name, sub), modePicker(site, refresh), extra);
}

async function renderSites() {
  const filter = $('siteFilter').value.trim().toLowerCase();
  const match = (s) => !filter || s.name.toLowerCase().includes(filter) || s.hosts.some((x) => x.includes(filter));
  const groups = [['Your sites', settings.custom.map(customSite)], ...CATEGORIES.map((c) => [c, SITES.filter((s) => s.cat === c)])];
  const out = [];
  for (const [name, sites] of groups) {
    const list = sites.filter(match);
    if (!list.length) continue;
    out.push(h('h2', { text: name }), h('div', { class: 'panel' }, await Promise.all(list.map(siteRow))));
  }
  if (!out.length) out.push(h('p', { class: 'none', text: 'No site matches. Use Add site to turn it on.' }));
  $('siteList').replaceChildren(...out);

  const modes = allSites().map((s) => modeOf(s.id));
  const uniform = modes.every((m) => m === modes[0]) ? modes[0] : null;
  $('bulk').replaceChildren(...modeButtons(uniform, async (v) => {
    for (const s of allSites()) {
      if (v === 'button') delete settings.modes[s.id];
      else settings.modes[s.id] = v;
    }
    await saveSettings();
    refresh();
  }));
}

const ADD_HELP = 'Works on any site that keeps the token or pool address in its link.';
function toggleAdd(open) {
  $('addBox').hidden = !open;
  $('addToggle').setAttribute('aria-expanded', String(open));
  if (open) $('addHost').focus();
}
function addNote(text, bad) {
  $('addHelp').textContent = text;
  $('addHelp').classList.toggle('err', !!bad);
}
async function addSite(input) {
  const name = cleanHost(input);
  if (!name) return addNote('That does not look like a site address.', true);
  if (SITES.some((s) => s.hosts.some((x) => name === x || name.endsWith(`.${x}`)))) return addNote('That site is already on the list.', true);
  const asked = chrome.permissions.request({ origins: originsOf(name) });
  if (!settings.custom.includes(name)) settings.custom.push(name);
  await saveSettings();
  await asked.catch(() => false);
  $('addHost').value = '';
  addNote(ADD_HELP);
  toggleAdd(false);
  refresh();
}
async function removeSite(name) {
  settings.custom = settings.custom.filter((x) => x !== name);
  delete settings.modes[`custom:${name}`];
  await saveSettings();
  chrome.permissions.remove({ origins: originsOf(name) }).catch(() => {});
  refresh();
}

function showDelay() {
  const n = settings.redirectDelay;
  $('delayVal').textContent = n ? `${n} s` : 'Instant';
  $('delayDown').disabled = n <= 0;
  $('delayUp').disabled = n >= MAX_REDIRECT_DELAY;
  $('redirectLegend').textContent = n
    ? `Sends the token page to Fomo by itself. You have ${n} ${n === 1 ? 'second' : 'seconds'} to cancel.`
    : 'Sends the token page to Fomo at once.';
}

function stepDelay(by) {
  settings.redirectDelay = clampDelay(settings.redirectDelay + by);
  showDelay();
  saveSettings();
}

function bindSettings() {
  showDelay();
  $('delayDown').addEventListener('click', () => stepDelay(-1));
  $('delayUp').addEventListener('click', () => stepDelay(1));
  $('optNewTab').checked = settings.newTab;
  $('optCompact').checked = settings.compact;
  $('optNewTab').addEventListener('change', (e) => { settings.newTab = e.target.checked; saveSettings(); });
  $('optCompact').addEventListener('change', (e) => { settings.compact = e.target.checked; saveSettings(); });
  $('resetPos').addEventListener('click', async (e) => {
    const all = await chrome.storage.local.get(null);
    await chrome.storage.local.remove(Object.keys(all).filter((k) => k.startsWith('pos:')));
    e.target.textContent = 'Done';
    setTimeout(() => { e.target.textContent = 'Reset'; }, 1200);
  });
  $('editKeys').addEventListener('click', () => chrome.tabs.create({ url: 'chrome://extensions/shortcuts' }));
  chrome.commands.getAll().then((cmds) => {
    for (const c of cmds) {
      const key = c.name === 'trade-current' ? $('kTrade') : c.name === '_execute_action' ? $('kPopup') : null;
      if (key) key.textContent = c.shortcut || 'Not set';
    }
  });
  $('note').textContent = `Not an official Fomo product. Links include the referral code ${REF_CODE.toUpperCase()}.`;
  $('guides').href = GUIDE_URL;
  $('ver').textContent = `Version ${chrome.runtime.getManifest().version}`;
}

function showTab(name) {
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-selected', String(b.dataset.tab === name));
  for (const s of document.querySelectorAll('main > section')) s.hidden = s.id !== `tab-${name}`;
  document.querySelector('main').scrollTop = 0;
}

async function start() {
  settings = withDefaults((await chrome.storage.sync.get('settings')).settings);
  $('openFomo').addEventListener('click', () => { chrome.tabs.create({ url: homeUrl() }); window.close(); });
  for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => showTab(b.dataset.tab));
  $('siteFilter').addEventListener('input', renderSites);
  $('addToggle').addEventListener('click', () => toggleAdd($('addBox').hidden));
  $('addForm').addEventListener('submit', (e) => { e.preventDefault(); addSite($('addHost').value); });
  bindSettings();

  const { notice } = await chrome.storage.session.get('notice');
  if (notice && Date.now() - notice.t < 60000) {
    $('notice').textContent = notice.text;
    $('notice').hidden = false;
  }
  chrome.storage.session.remove('notice');

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    const u = new URL(new URLSearchParams(location.search).get('tab') || tab?.url || '');
    if (/^https?:$/.test(u.protocol)) host = u.hostname.replace(/^www\./, '');
  } catch {
    host = null;
  }
  refresh();
}
start();
