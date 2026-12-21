// ==UserScript==
// @name         独角鲸云快捷导航
// @namespace    https://github.com/kwsxxxxxx/Script
// @version      1.0.0
// @description  为独角鲸云部署页与实例管理页添加右侧快捷导航：区块跳转、滚动高亮、收起状态记忆，自动适配站内页面切换
// @author       kwsxxxxxx
// @icon         https://www.google.com/s2/favicons?sz=64&domain=fuckip.me
// @license      MIT
// @homepageURL  https://github.com/kwsxxxxxx/Script/tree/main/fuckip-quick-nav
// @supportURL   https://github.com/kwsxxxxxx/Script/issues
// @downloadURL  https://raw.githubusercontent.com/kwsxxxxxx/Script/main/fuckip-quick-nav/fuckip-quick-nav.user.js
// @updateURL    https://raw.githubusercontent.com/kwsxxxxxx/Script/main/fuckip-quick-nav/fuckip-quick-nav.user.js
// @match        https://dash.fuckip.me/*
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        window.onurlchange
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
  'use strict';

  const NAV_ID = 'kws-quick-nav';
  if (document.getElementById(NAV_ID)) return;

  // 两个页面各自的区块：short 是导航按钮上显示的短标签，
  // titles 是页面里可能出现的标题文字（中英文都认）。
  const PAGES = {
    deploy: [
      { short: '地区', titles: ['选择地区', 'Select Region'] },
      { short: '母鸡', titles: ['选择母鸡', 'Select Host', 'Select Machine'] },
      { short: '实例', titles: ['选择配置', 'Select Plan'] },
      { short: '配置', titles: ['实例配置', '配置实例', 'Instance Configuration', 'Configuration'] },
      { short: '订单', titles: ['订单摘要', 'Order Summary'] },
    ],
    instance: [
      { short: '概览', titles: [], overview: true },
      { short: '详情', titles: ['实例详情', 'Instance Details'] },
      { short: '端口', titles: ['端口转发', 'Port Forwarding'] },
      { short: '操作', titles: ['操作', 'Actions', 'Operations'] },
      { short: '流量', titles: ['网络流量', 'Network Traffic'] },
    ],
  };

  GM_addStyle(`
    #${NAV_ID} {
      --kws-bg: #ffffff; --kws-fg: #334155; --kws-line: #cbd5e1; --kws-on: #1d4ed8;
      position: fixed; right: 0; top: 50%; transform: translateY(-50%);
      z-index: 9999; width: 46px; padding: 4px 2px;
      display: flex; flex-direction: column; gap: 2px;
      background: var(--kws-bg); color: var(--kws-fg);
      border: 1px solid var(--kws-line); border-right: 0;
      border-radius: 12px 0 0 12px; box-shadow: 0 6px 24px rgba(0,0,0,.14);
      font-family: system-ui, sans-serif; color-scheme: light;
      user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
    }
    #${NAV_ID}.kws-dark {
      --kws-bg: #111827; --kws-fg: #e2e8f0; --kws-line: #475569; --kws-on: #93c5fd;
      color-scheme: dark;
    }
    #${NAV_ID}[hidden] { display: none !important; }
    #${NAV_ID} button {
      appearance: none; border: 0; margin: 0; padding: 8px 0;
      background: transparent; color: inherit; border-radius: 9px;
      font: 600 12px/1.3 system-ui, sans-serif; text-align: center;
      cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    #${NAV_ID} button:hover:not(:disabled) { background: rgba(125,125,125,.14); }
    #${NAV_ID} button:disabled { opacity: .35; cursor: not-allowed; }
    #${NAV_ID} button.kws-current { color: var(--kws-on); }
    #${NAV_ID} .kws-list {
      display: flex; flex-direction: column; gap: 2px;
      max-height: 320px; overflow: hidden;
      transition: max-height .28s ease, opacity .2s ease;
    }
    #${NAV_ID}.kws-folded .kws-list { max-height: 0; opacity: 0; pointer-events: none; }
    #${NAV_ID} .kws-toggle {
      border-top: 1px solid var(--kws-line); border-radius: 0;
      color: var(--kws-on); padding: 7px 0;
    }
    #${NAV_ID}.kws-folded .kws-toggle { border-top: 0; }
    [data-kws-anchor] { scroll-margin-top: 84px; }
    body[data-kws-page] button[aria-label="Back to top"],
    body[data-kws-page] button[aria-label="Scroll to bottom"] { display: none !important; }
    @media print { #${NAV_ID} { display: none !important; } }
  `);

  const store = {
    get(key, fallback) {
      try {
        if (typeof GM_getValue === 'function') return GM_getValue(key, fallback);
        const raw = localStorage.getItem(`${NAV_ID}:${key}`);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (_) { return fallback; }
    },
    set(key, value) {
      try {
        if (typeof GM_setValue === 'function') GM_setValue(key, value);
        else localStorage.setItem(`${NAV_ID}:${key}`, JSON.stringify(value));
      } catch (_) { /* 存储不可用时只影响记忆 */ }
    },
  };

  let folded = store.get('folded', false) === true;
  let pageKind = '';
  let sections = [];
  let anchors = [];
  let buttons = [];

  const nav = document.createElement('nav');
  nav.id = NAV_ID;
  nav.hidden = true;
  nav.setAttribute('aria-label', '快捷导航');

  const list = document.createElement('div');
  list.className = 'kws-list';

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'kws-toggle';
  toggle.addEventListener('click', () => {
    folded = !folded;
    store.set('folded', folded);
    paint();
  });

  nav.append(list, toggle);
  document.body.append(nav);

  const squash = (text) => (text || '').replace(/\s+/g, '').toLowerCase();
  const shown = (el) => el.isConnected && el.getClientRects().length > 0
    && getComputedStyle(el).visibility !== 'hidden';

  function detectPage() {
    if (/^\/deploy\/?$/.test(location.pathname)) return 'deploy';
    if (/^\/instance\/[^/]+\/?$/.test(location.pathname)) return 'instance';
    return '';
  }

  // 在页面标题元素里按文字找区块锚点；实例概览取 main 里的第一个大标题。
  function locate(section) {
    const root = document.querySelector('main') || document.body;
    if (section.overview) {
      const h1 = root.querySelector('h1');
      return h1 && shown(h1) ? h1 : null;
    }
    const wanted = section.titles.map(squash);
    const candidates = root.querySelectorAll('h1, h2, h3, h4, [role="heading"], div, span');
    for (const el of candidates) {
      if (nav.contains(el)) continue;
      if (el.closest('[role="dialog"], [role="alertdialog"]')) continue;
      const text = squash(el.textContent);
      if (!text || text.length > 40) continue;
      if (wanted.includes(text) && shown(el)) return el;
    }
    return null;
  }

  function buildButtons() {
    list.replaceChildren();
    buttons = sections.map((section, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = section.short;
      btn.title = section.titles[0] || section.short;
      btn.addEventListener('click', () => {
        const target = anchors[index] && anchors[index].isConnected
          ? anchors[index] : locate(section);
        if (!target) { refresh(); return; }
        target.setAttribute('data-kws-anchor', '');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        markCurrent(index);
      });
      list.append(btn);
      return btn;
    });
  }

  function markCurrent(index) {
    buttons.forEach((btn, i) => btn.classList.toggle('kws-current', i === index));
  }

  // 滚动高亮：阅读线取视口上方约三分之一处，最后一个越过阅读线的区块为当前。
  function trackScroll() {
    if (nav.hidden) return;
    const line = window.innerHeight / 3;
    let current = -1;
    anchors.forEach((anchor, i) => {
      if (anchor && shown(anchor) && anchor.getBoundingClientRect().top <= line) current = i;
    });
    markCurrent(current);
  }

  let scrollQueued = false;
  document.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => { scrollQueued = false; trackScroll(); });
  }, { capture: true, passive: true });

  function paint() {
    nav.classList.toggle('kws-folded', folded);
    toggle.textContent = folded ? '展开' : '收起';
    toggle.title = folded ? '展开快捷导航' : '收起快捷导航';
    const dark = document.documentElement.classList.contains('dark')
      || document.body.classList.contains('dark')
      || document.documentElement.dataset.theme === 'dark';
    nav.classList.toggle('kws-dark', dark);
  }

  function refresh() {
    const kind = detectPage();
    if (kind !== pageKind) {
      pageKind = kind;
      sections = PAGES[kind] || [];
      buildButtons();
    }
    anchors = sections.map(locate);
    nav.hidden = !anchors.some(Boolean);
    document.body.toggleAttribute('data-kws-page', !!kind);
    buttons.forEach((btn, i) => { btn.disabled = !anchors[i]; });
    paint();
    trackScroll();
  }

  let refreshTimer = null;
  function scheduleRefresh() {
    if (refreshTimer) return;
    refreshTimer = setTimeout(() => { refreshTimer = null; refresh(); }, 120);
  }

  // 站内是单页应用：DOM 变化、URL 变化、窗口尺寸变化都重新对位。
  new MutationObserver((records) => {
    const outside = records.some((r) => !nav.contains(r.target));
    if (outside) scheduleRefresh();
  }).observe(document.body, { childList: true, subtree: true });

  if ('onurlchange' in window) window.addEventListener('urlchange', scheduleRefresh);
  window.addEventListener('popstate', scheduleRefresh);
  window.addEventListener('resize', scheduleRefresh, { passive: true });

  refresh();
})();
