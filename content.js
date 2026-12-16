(() => {
  if (window.top !== window || window.__fomoHelperLoaded) return;
  window.__fomoHelperLoaded = true;

  const HOST = location.hostname.replace(/^www\./, '');
  const POS_KEY = `pos:${HOST}`;

  let lastUrl = '';
  let seq = 0;
  let ui = null;
  let shownUrl = null;
  let dismissed = null;
  let redirectTimer = null;
  let alive = true;
  let retries = 0;
  let retryTimer = null;

  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .wrap {
      position: fixed; z-index: 2147483647; right: 20px; bottom: 24px;
      font: 600 13px/1 Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased; user-select: none; -webkit-user-select: none;
      animation: in .2s ease-out both;
    }
    @keyframes in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    .pill {
      position: relative; display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 6px 0 8px;
      border-radius: 22px; background: #12111a; border: 1px solid rgba(203, 208, 235, .2); color: #f7f7f7;
      box-shadow: 0 8px 24px rgba(0, 0, 0, .45); white-space: nowrap; overflow: hidden;
    }
    a.pill { text-decoration: none; cursor: pointer; -webkit-user-drag: none; touch-action: none; transition: border-color .15s, background .15s; }
    a.pill:hover { border-color: rgba(203, 208, 235, .4); background: #1b1a26; }
    a.pill:focus-visible { outline: 2px solid #6f85ff; outline-offset: 2px; }
    .dragging a.pill { cursor: grabbing; }
    .logo { width: 28px; height: 28px; border-radius: 50%; display: block; flex: none; pointer-events: none; }
    .label { max-width: 220px; overflow: hidden; text-overflow: ellipsis; letter-spacing: -.005em; }
    .go { width: 32px; height: 32px; border-radius: 50%; background: #516af6; color: #fff; display: grid; place-items: center; flex: none; transition: background .15s; }
    a.pill:hover .go { background: #6f85ff; }
    .go svg { width: 14px; height: 14px; }
    .x {
      position: absolute; top: -8px; right: -6px; width: 20px; height: 20px; border-radius: 50%; padding: 0;
      border: 1px solid rgba(203, 208, 235, .2); background: #12111a; color: #9899a3; cursor: pointer;
      display: grid; place-items: center; opacity: 0; transition: opacity .15s, color .15s;
    }
    .x svg { width: 10px; height: 10px; }
    .wrap:hover .x, .x:focus-visible { opacity: 1; }
    .x:hover { color: #f7f7f7; }
    .compact .pill { padding: 0 7px; }
    .compact .label, .compact .go { display: none; }
    .toast { padding-right: 6px; }
    .toast button {
      height: 32px; padding: 0 12px; border-radius: 16px; border: 1px solid rgba(203, 208, 235, .2); background: none; color: #f7f7f7;
      font: 500 12px/1 Inter, ui-sans-serif, system-ui, sans-serif; cursor: pointer; transition: background .15s;
    }
    .toast button:hover { background: #1b1a26; }
    .bar { position: absolute; left: 0; bottom: 0; height: 2px; width: 100%; transform-origin: left; background: #516af6; animation: bar var(--wait, 2000ms) linear both; }
    @keyframes bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @media (prefers-reduced-motion: reduce) { .wrap, .bar { animation: none; } a.pill, .go, .x { transition: none; } }
  `;

  function el(tag, props = {}, children = []) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v);
    }
    for (const c of children) n.append(c);
    return n;
  }
  function svg(d, width) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 16 16');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const [k, v] of Object.entries({ d, fill: 'none', stroke: 'currentColor', 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) p.setAttribute(k, v);
    s.append(p);
    return s;
  }
  const logo = () => el('img', { class: 'logo', alt: '', src: chrome.runtime.getURL('icons/icon-128.png'), draggable: 'false' });

  function mount() {
    remove();
    const host = document.createElement('fomo-helper');
    host.style.cssText = 'all: initial !important; position: static !important;';
    const root = host.attachShadow({ mode: 'closed' });
    root.append(el('style', { text: CSS }));
    (document.body || document.documentElement).append(host);
    ui = { host, root };
    return root;
  }

  function remove() {
    clearTimeout(redirectTimer);
    redirectTimer = null;
    if (ui) ui.host.remove();
    ui = null;
    shownUrl = null;
  }

  function send(msg) {
    if (!alive) return Promise.resolve(null);
    try {
      return chrome.runtime.sendMessage(msg).catch(() => null);
    } catch {
      alive = false;
      remove();
      return Promise.resolve(null);
    }
  }

  function ticker(target) {
    if (target.kind === 'perp') return target.slug;
    return target.symbol ? `$${String(target.symbol).slice(0, 12)}` : '';
  }
  const phrase = (verb, target) => `${verb} ${ticker(target)} on Fomo`.replace(/\s+/g, ' ');

  function place(wrap, pos) {
    const maxR = Math.max(0, window.innerWidth - wrap.offsetWidth - 4);
    const maxB = Math.max(0, window.innerHeight - wrap.offsetHeight - 4);
    wrap.style.right = `${Math.min(Math.max(4, pos.r), maxR)}px`;
    wrap.style.bottom = `${Math.min(Math.max(4, pos.b), maxB)}px`;
  }

  async function showButton(target, opts) {
    if (dismissed === target.url) return remove();
    const root = mount();
    shownUrl = target.url;

    const text = phrase('Trade', target);
    const a = el('a', {
      class: 'pill', href: target.url, target: opts.newTab ? '_blank' : '_self', rel: 'noopener', draggable: 'false',
      title: `${text}. Drag to move.`, 'aria-label': text,
    }, [logo(), el('span', { class: 'label', text }), el('span', { class: 'go' }, [svg('M5 3h8v8M13 3 3 13', '2')])]);
    const close = el('button', { class: 'x', type: 'button', title: 'Hide for this token', 'aria-label': 'Hide button' }, [svg('m4 4 8 8M12 4l-8 8', '2.2')]);
    const wrap = el('div', { class: `wrap${opts.compact ? ' compact' : ''}` }, [a, close]);
    root.append(wrap);

    const saved = (await chrome.storage.local.get(POS_KEY).catch(() => ({})))[POS_KEY];
    if (saved) place(wrap, saved);

    let start = null;
    let moved = false;
    a.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const r = wrap.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, r: window.innerWidth - r.right, b: window.innerHeight - r.bottom };
      moved = false;
    });
    a.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) {
        moved = true;
        wrap.classList.add('dragging');
        a.setPointerCapture(e.pointerId);
      }
      place(wrap, { r: start.r - dx, b: start.b - dy });
    });
    const end = () => {
      if (!start) return;
      start = null;
      wrap.classList.remove('dragging');
      if (moved) {
        chrome.storage.local.set({ [POS_KEY]: { r: parseFloat(wrap.style.right), b: parseFloat(wrap.style.bottom) } }).catch(() => {});
      }
    };
    a.addEventListener('pointerup', end);
    a.addEventListener('pointercancel', end);
    a.addEventListener('click', (e) => {
      if (!moved) return;
      e.preventDefault();
      moved = false;
    });
    close.addEventListener('click', () => {
      dismissed = target.url;
      remove();
    });
  }

  function showRedirect(target, opts) {
    const guard = `fomoHelper:went:${target.url}`;
    const mark = () => {
      try {
        sessionStorage.setItem(guard, '1');
      } catch {
      }
    };
    let went = false;
    try {
      went = sessionStorage.getItem(guard) === '1';
    } catch {
    }
    if (went) return showButton(target, opts);

    const wait = Math.max(0, Number(opts.delay ?? 2)) * 1000;
    if (!wait) {
      mark();
      location.assign(target.url);
      return;
    }

    const root = mount();
    shownUrl = target.url;
    const stay = el('button', { type: 'button', text: 'Cancel' });
    const toast = el('div', { class: 'pill toast', role: 'status' }, [
      logo(), el('span', { class: 'label', text: phrase('Opening', target) }), stay, el('i', { class: 'bar' }),
    ]);
    toast.style.setProperty('--wait', `${wait}ms`);
    root.append(el('div', { class: 'wrap' }, [toast]));

    redirectTimer = setTimeout(() => {
      mark();
      location.assign(target.url);
    }, wait);
    stay.addEventListener('click', () => {
      mark();
      showButton(target, opts);
    });
  }

  async function check(force = false) {
    const url = location.href;
    if (!force && url === lastUrl) return;
    if (url !== lastUrl) retries = 0;
    lastUrl = url;
    const my = ++seq;
    const res = await send({ type: 'page', url });
    if (my !== seq) return;
    if (res?.retry && retries < 4) {
      retries++;
      clearTimeout(retryTimer);
      retryTimer = setTimeout(() => check(true), 3500 * retries);
      return remove();
    }
    if (!res || res.mode === 'none' || !res.target) return remove();
    retries = 0;
    if (shownUrl === res.target.url && !force) return;
    if (res.mode === 'redirect') return showRedirect(res.target, res);
    return showButton(res.target, res);
  }

  window.addEventListener('popstate', () => check());
  window.addEventListener('hashchange', () => check());
  if (window.navigation?.addEventListener) window.navigation.addEventListener('navigatesuccess', () => check());
  const timer = setInterval(() => (alive ? check() : clearInterval(timer)), 800);
  window.addEventListener('resize', () => {
    const wrap = ui?.root.querySelector('.wrap');
    if (wrap && wrap.style.right) place(wrap, { r: parseFloat(wrap.style.right), b: parseFloat(wrap.style.bottom) });
  });
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' && changes.settings) {
        dismissed = null;
        check(true);
      }
    });
  } catch {
  }

  check();
})();
