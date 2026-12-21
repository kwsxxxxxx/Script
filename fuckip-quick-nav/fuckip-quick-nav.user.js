// ==UserScript==
// @name         独角鲸云快捷导航
// @namespace    https://github.com/kwsxxxxxx/Script
// @version      2.2.1
// @description  为独角鲸云部署页与实例管理页添加右侧快捷导航：区块跳转、滚动高亮、收起记忆、母鸡收藏（长按开关切换收藏列表）、测速延迟显示在地区按钮下方并记住自定义测速代码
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

  const PAGES = {
    deploy: [
      { short: '地区', icon: 'globe', titles: ['选择地区', 'Select Region'] },
      { short: '母鸡', icon: 'server', titles: ['选择母鸡', 'Select Host', 'Select Machine'] },
      { short: '实例', icon: 'box', titles: ['选择配置', 'Select Plan'] },
      { short: '配置', icon: 'sliders', titles: ['实例配置', '配置实例', 'Instance Configuration', 'Configuration'] },
      { short: '订单', icon: 'receipt', titles: ['订单摘要', 'Order Summary'] },
    ],
    instance: [
      { short: '概览', icon: 'eye', titles: [], overview: true },
      { short: '详情', icon: 'doc', titles: ['实例详情', 'Instance Details'] },
      { short: '端口', icon: 'swap', titles: ['端口转发', 'Port Forwarding'] },
      { short: '操作', icon: 'power', titles: ['操作', 'Actions', 'Operations'] },
      { short: '流量', icon: 'chart', titles: ['网络流量', 'Network Traffic'] },
    ],
  };

  const ICON_PATHS = {
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z',
    server: 'M4 4h16v6H4zM4 14h16v6H4zM7 7h.01M7 17h.01',
    box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3ZM4 7.5l8 4.5 8-4.5M12 12v9',
    sliders: 'M5 7h6M15 7h4M5 12h2M11 12h8M5 17h10M19 17h0M13 4.5v5M9 9.5v5M17 14.5v5',
    receipt: 'M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3ZM9 8h6M9 12h6',
    eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
    doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
    swap: 'M4 7h13M13.5 3.5 17 7l-3.5 3.5M20 17H7M10.5 13.5 7 17l3.5 3.5',
    power: 'M12 3v8M6.8 6.2a8 8 0 1 0 10.4 0',
    chart: 'M4 4v16h16M8 16v-5M12 16V8M16 16v-8',
  };

  function makeIcon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', ICON_PATHS[name] || '');
    svg.append(path);
    return svg;
  }

  GM_addStyle(`
    #${NAV_ID} {
      --kws-bg: #ffffff; --kws-fg: #334155; --kws-line: #cbd5e1; --kws-on: #1d4ed8;
      position: fixed; right: 0; top: 50%; transform: translateY(-50%);
      z-index: 9999; width: 64px; padding: 4px 2px;
      display: flex; flex-direction: column; gap: 2px;
      background: var(--kws-bg); color: var(--kws-fg);
      border: 1px solid var(--kws-line); border-right: 0;
      border-radius: 12px 0 0 12px; box-shadow: 0 6px 24px rgba(0,0,0,.14);
      font-family: system-ui, sans-serif; color-scheme: light;
      user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
      transition: width .28s ease;
    }
    #${NAV_ID}.kws-dark {
      --kws-bg: #111827; --kws-fg: #e2e8f0; --kws-line: #475569; --kws-on: #93c5fd;
      color-scheme: dark;
    }
    #${NAV_ID}[hidden] { display: none !important; }
    #${NAV_ID}.kws-favview:not(.kws-folded) { width: 156px; }
    #${NAV_ID} button {
      appearance: none; border: 0; margin: 0; padding: 8px 0;
      background: transparent; color: inherit; border-radius: 9px;
      font: 600 12px/1.3 system-ui, sans-serif; text-align: center;
      cursor: pointer; -webkit-tap-highlight-color: transparent;
    }
    #${NAV_ID} button:hover:not(:disabled) { background: rgba(125,125,125,.14); }
    #${NAV_ID} button:disabled { opacity: .35; cursor: not-allowed; }
    #${NAV_ID} button.kws-current { color: var(--kws-on); }
    #${NAV_ID} .kws-step {
      display: flex; align-items: center; justify-content: center; gap: 5px;
    }
    #${NAV_ID} .kws-step svg { width: 15px; height: 15px; flex: none; pointer-events: none; }
    #${NAV_ID} .kws-list {
      display: flex; flex-direction: column; gap: 2px;
      max-height: 60vh; overflow-y: auto; overflow-x: hidden; scrollbar-width: none;
      transition: max-height .28s ease, opacity .2s ease;
    }
    #${NAV_ID} .kws-list::-webkit-scrollbar { display: none; }
    #${NAV_ID}.kws-folded .kws-list { max-height: 0; opacity: 0; pointer-events: none; }
    #${NAV_ID} .kws-favrow { display: flex; align-items: center; gap: 2px; }
    #${NAV_ID} .kws-favjump {
      flex: 1 1 auto; min-width: 0; text-align: left; padding: 8px 6px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 700;
    }
    #${NAV_ID} .kws-favdel { flex: none; padding: 8px 6px; color: #dc2626; }
    #${NAV_ID}.kws-dark .kws-favdel { color: #fca5a5; }
    #${NAV_ID} .kws-favempty { padding: 8px 0; text-align: center; opacity: .55; font-size: 12px; }
    #${NAV_ID} .kws-foot {
      display: flex; align-items: center; border-top: 1px solid var(--kws-line);
    }
    #${NAV_ID}.kws-folded .kws-foot { border-top: 0; }
    #${NAV_ID} .kws-favinfo {
      display: none; flex: 1 1 auto; min-width: 0; align-items: center; gap: 5px;
      padding-left: 8px; font-size: 12px; opacity: .75; white-space: nowrap;
    }
    #${NAV_ID}.kws-favview .kws-favinfo { display: flex; }
    #${NAV_ID} .kws-favcount {
      background: #f59e0b; color: #fff; border-radius: 999px;
      min-width: 16px; height: 16px; padding: 0 4px; box-sizing: border-box;
      font: 800 10px/16px system-ui, sans-serif; text-align: center;
    }
    #${NAV_ID} .kws-toggle { flex: 1 1 auto; color: var(--kws-on); padding: 7px 0; border-radius: 0; }
    #${NAV_ID}.kws-favview .kws-toggle { flex: 0 0 44px; }
    [data-kws-anchor] { scroll-margin-top: 84px; }
    body[data-kws-page] button[aria-label="Back to top"],
    body[data-kws-page] button[aria-label="Scroll to bottom"] { display: none !important; }
    /* 母鸡卡片标题旁的收藏星标 */
    .kws-star {
      display: inline-flex; align-items: center; justify-content: center;
      flex: none; width: 22px; height: 22px; margin-left: 4px;
      border-radius: 6px; color: #94a3b8; cursor: pointer; line-height: 0;
      -webkit-tap-highlight-color: transparent;
      user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
    }
    .kws-star svg { width: 16px; height: 16px; pointer-events: none; }
    .kws-star[data-on] { color: #f59e0b; }
    .kws-star[data-on] svg { fill: #f59e0b; }
    /* 测速：原结果区与「常用」分组隐藏，延迟写到地区按钮下半部分 */
    [data-kws-speed] [data-kws-results] { display: none !important; }
    [data-kws-speed] [data-kws-hide] { display: none !important; }
    [data-kws-speed] [data-kws-lat] { position: relative; padding-bottom: 17px !important; }
    [data-kws-speed] [data-kws-lat]::after {
      content: attr(data-kws-lat);
      position: absolute; left: 2px; right: 2px; bottom: 2px;
      font-size: var(--kws-lat-size, 9px); font-weight: 900; line-height: 1.1;
      text-align: center; white-space: nowrap; overflow: hidden;
      color: var(--kws-lat-color, currentColor); pointer-events: none;
    }
    /* 测速地区芯片选中态改成淡蓝底 + 蓝字，与地区卡片的选中样式一致 */
    [data-kws-speed] button[class~="bg-blue-600"][class~="border-blue-600"] {
      background-color: rgba(239, 246, 255, .65) !important;
      color: #2563eb !important;
    }
    html.dark [data-kws-speed] button[class~="bg-blue-600"][class~="border-blue-600"],
    body.dark [data-kws-speed] button[class~="bg-blue-600"][class~="border-blue-600"] {
      background-color: rgba(30, 58, 138, .25) !important;
      color: #60a5fa !important;
    }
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

  const squash = (text) => (text || '').replace(/\s+/g, '').toLowerCase();
  const shown = (el) => !!el && el.isConnected && el.getClientRects().length > 0
    && getComputedStyle(el).visibility !== 'hidden';

  let folded = store.get('folded', false) === true;
  let favView = false;
  let foldedBeforeFav = false;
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

  const foot = document.createElement('div');
  foot.className = 'kws-foot';
  const favInfo = document.createElement('div');
  favInfo.className = 'kws-favinfo';
  const favCount = document.createElement('span');
  favCount.className = 'kws-favcount';
  favInfo.append(document.createTextNode('收藏列表'), favCount);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'kws-toggle';

  foot.append(favInfo, toggle);
  nav.append(list, foot);
  document.body.append(nav);

  /* ---------- 母鸡收藏 ---------- */

  const FAV_LIMIT = 60;
  function readFavs() {
    const raw = store.get('fav-hosts', []);
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const item of raw) {
      const label = typeof item === 'string' ? item
        : item && typeof item.label === 'string' ? item.label : '';
      if (!label.trim()) continue;
      const region = item && typeof item.region === 'string' ? item.region : '';
      const key = squash(label);
      if (!key || out.some((e) => e.key === key)) continue;
      out.push({ key, label: label.trim(), region: region.trim().toUpperCase() });
      if (out.length >= FAV_LIMIT) break;
    }
    return out;
  }
  function writeFavs(favs) {
    store.set('fav-hosts', favs.slice(0, FAV_LIMIT)
      .map((e) => ({ label: e.label, region: e.region || '' })));
  }

  function currentRegion() {
    const btn = Array.from(document.querySelectorAll('button[id^="region-"]'))
      .find((el) => el.classList.contains('border-blue-600'));
    return btn ? btn.id.slice('region-'.length).toUpperCase() : '';
  }

  function hostCards() {
    return Array.from(document.querySelectorAll('main button, button'))
      .filter((card) => card.querySelector('h4') && !nav.contains(card));
  }

  function cardTitle(card) {
    const h = card.querySelector('h4');
    return h ? (h.textContent || '').replace(/\s+/g, '') : '';
  }

  const STAR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    + 'stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">'
    + '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8L12 3.5Z"/></svg>';

  function syncStars() {
    if (pageKind !== 'deploy') return;
    const favs = readFavs();
    for (const card of hostCards()) {
      const title = card.querySelector('h4');
      const row = title && title.parentElement;
      if (!row) continue;
      const name = cardTitle(card);
      if (!name) continue;
      let star = row.querySelector(':scope > .kws-star');
      if (!star) {
        star = document.createElement('span');
        star.className = 'kws-star';
        star.setAttribute('role', 'button');
        star.tabIndex = 0;
        star.innerHTML = STAR_SVG;
        const flip = (event) => {
          if (event) { event.preventDefault(); event.stopPropagation(); }
          // 点击时从当前 DOM 读名字，卡片节点可能被框架复用给别的母鸡。
          const host = star.closest('button');
          const label = host ? cardTitle(host) : '';
          if (!label) return;
          const current = readFavs();
          const at = current.findIndex((e) => e.key === squash(label));
          if (at >= 0) current.splice(at, 1);
          else current.push({ key: squash(label), label, region: currentRegion() });
          writeFavs(current);
          syncStars();
          if (favView) buildFavList();
          paint();
        };
        star.addEventListener('click', flip);
        star.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') flip(event);
        });
        title.after(star);
      }
      const on = favs.some((e) => e.key === squash(name));
      if (on) star.setAttribute('data-on', '');
      else star.removeAttribute('data-on');
      star.title = on ? '移除收藏' : '收藏此母鸡';
    }
  }

  function findCard(label) {
    const key = squash(label);
    return hostCards().find((card) => squash(cardTitle(card)) === key && shown(card)) || null;
  }

  // 点收藏：站点只渲染当前地区的母鸡，所以先切地区，再展开列表、清搜索，最后选中卡片。
  function goToHost(entry, attempt) {
    const tries = attempt || 0;
    const card = findCard(entry.label);
    if (card) {
      if (!card.classList.contains('border-blue-600')) card.click();
      setTimeout(() => {
        const again = findCard(entry.label);
        if (again) {
          again.setAttribute('data-kws-anchor', '');
          glideTo(again, 'center');
        }
      }, 150);
      return;
    }
    if (tries >= 4) return;
    const later = (ms) => setTimeout(() => goToHost(entry, tries + 1), ms);
    if (entry.region) {
      const regionBtn = Array.from(document.querySelectorAll('button[id^="region-"]'))
        .find((el) => el.id.slice('region-'.length).toUpperCase() === entry.region);
      if (regionBtn && !regionBtn.classList.contains('border-blue-600')) {
        regionBtn.click();
        later(450);
        return;
      }
    }
    const expander = Array.from(document.querySelectorAll('button'))
      .find((btn) => !btn.querySelector('h4') && (btn.textContent || '').trim() === '展开');
    if (expander) { expander.click(); later(220); return; }
    const search = Array.from(document.querySelectorAll('input'))
      .find((el) => /搜索母鸡|Search hosts/i.test(el.placeholder || ''));
    if (search && search.value.trim()) {
      setNativeValue(search, '');
      later(320);
      return;
    }
    later(300);
  }

  // 框架受控输入框：走原生 setter 再派发 input，框架才会收下新值。
  function setNativeValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  let pendingDeleteKey = '';
  function buildFavList() {
    list.replaceChildren();
    buttons = [];
    const favs = readFavs();
    if (!favs.length) {
      const empty = document.createElement('div');
      empty.className = 'kws-favempty';
      empty.textContent = '还没有收藏';
      list.append(empty);
      return;
    }
    for (const entry of favs) {
      const row = document.createElement('div');
      row.className = 'kws-favrow';
      const jump = document.createElement('button');
      jump.type = 'button';
      jump.className = 'kws-favjump';
      jump.textContent = entry.label;
      jump.title = `${entry.label}（长按可删除）`;
      jump.addEventListener('click', () => {
        if (pendingDeleteKey === entry.key) { pendingDeleteKey = ''; buildFavList(); return; }
        goToHost(entry, 0);
      });
      let pressTimer = null;
      let pressFired = false;
      jump.addEventListener('pointerdown', () => {
        pressFired = false;
        pressTimer = setTimeout(() => {
          pressFired = true;
          pendingDeleteKey = entry.key;
          buildFavList();
        }, 550);
      });
      const endPress = () => { clearTimeout(pressTimer); pressTimer = null; };
      jump.addEventListener('pointerup', endPress);
      jump.addEventListener('pointerleave', endPress);
      jump.addEventListener('pointercancel', endPress);
      jump.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        pendingDeleteKey = entry.key;
        buildFavList();
      });
      row.append(jump);
      if (pendingDeleteKey === entry.key) {
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'kws-favdel';
        del.textContent = '删除';
        del.addEventListener('click', () => {
          writeFavs(readFavs().filter((e) => e.key !== entry.key));
          pendingDeleteKey = '';
          syncStars();
          buildFavList();
          paint();
        });
        row.append(del);
      }
      list.append(row);
    }
  }

  /* ---------- 测速面板 ---------- */

  const LAT_RE = /^(?:\d+(?:\.\d+)?\s*ms(?:\s*\(.*\))?|.*(?:无法连接|测试失败|丢包).*)$/;
  const boundCodeInputs = new WeakSet();
  const restoredCodeInputs = new WeakSet();
  let codeSaveTimer = null;
  let pendingCodes = null;

  function speedPanel() {
    const input = Array.from(document.querySelectorAll('input'))
      .find((el) => /自定义代码|Custom Codes/i.test(el.placeholder || ''));
    if (!input) return null;
    let node = input.parentElement;
    for (let depth = 0; node && depth < 6; depth += 1) {
      const hasChips = Array.from(node.querySelectorAll('button'))
        .some((btn) => btn.querySelector('img'));
      const hasGroups = Array.from(node.children)
        .some((child) => child.classList.contains('space-y-3'));
      if (hasChips && (hasGroups || depth >= 2)) return node;
      node = node.parentElement;
    }
    return input.parentElement && input.parentElement.parentElement;
  }

  function syncCustomCodes(panel) {
    const input = panel.querySelector('input[placeholder]');
    if (!input) return;
    if (!boundCodeInputs.has(input)) {
      boundCodeInputs.add(input);
      input.addEventListener('input', () => {
        pendingCodes = input.value;
        clearTimeout(codeSaveTimer);
        codeSaveTimer = setTimeout(() => {
          store.set('custom-probe-codes', input.value.trim());
          pendingCodes = null;
        }, 400);
      });
      const flush = () => {
        clearTimeout(codeSaveTimer);
        store.set('custom-probe-codes', input.value.trim());
        pendingCodes = null;
      };
      input.addEventListener('change', flush);
      input.addEventListener('blur', flush);
    }
    if (restoredCodeInputs.has(input)) return;
    const saved = store.get('custom-probe-codes', '');
    if (typeof saved !== 'string' || !saved.trim() || input.value.trim()) return;
    restoredCodeInputs.add(input);
    setNativeValue(input, saved.trim());
  }

  window.addEventListener('pagehide', () => {
    if (pendingCodes !== null) store.set('custom-probe-codes', pendingCodes.trim());
  });

  function fitLatency(chip, text) {
    const width = chip.clientWidth;
    if (!width) return;
    const canvas = fitLatency.canvas || (fitLatency.canvas = document.createElement('canvas'));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.font = '900 9px system-ui, sans-serif';
    const needed = ctx.measureText(text).width;
    const room = width - 4;
    if (room < 24 || needed <= room) {
      chip.style.removeProperty('--kws-lat-size');
      return;
    }
    const size = Math.max(5.5, Math.floor(9 * room / needed * 10) / 10);
    chip.style.setProperty('--kws-lat-size', `${size}px`);
  }

  function syncSpeed() {
    if (pageKind !== 'deploy') return;
    const panel = speedPanel();
    if (!panel) return;
    panel.setAttribute('data-kws-speed', '');
    syncCustomCodes(panel);

    // 「常用」分组与固定分组重复，隐藏掉。
    const groups = Array.from(panel.children)
      .find((child) => child.classList.contains('space-y-3'));
    if (groups) {
      for (const group of groups.children) {
        const head = group.querySelector('p');
        const text = head ? squash(head.textContent) : '';
        if (/^(常用|frequentlyused)$/.test(text)) group.setAttribute('data-kws-hide', '');
      }
    }

    const chips = Array.from(panel.querySelectorAll('button'))
      .filter((btn) => btn.querySelector('img') && !btn.closest('[data-kws-custom]'));
    if (!chips.length) return;

    const grid = Array.from(panel.children)
      .find((child) => child.classList.contains('grid') && child.classList.contains('grid-cols-2'));
    let results = [];
    if (grid) {
      grid.setAttribute('data-kws-results', '');
      results = Array.from(grid.children).map((card) => {
        const spans = Array.from(card.querySelectorAll('span'));
        const label = spans[0];
        const latency = spans.find((s) => s !== label && LAT_RE.test((s.textContent || '').trim()));
        if (!label || !latency) return null;
        const flag = card.querySelector('img');
        return {
          key: squash(label.textContent),
          label: (label.textContent || '').trim(),
          text: (latency.textContent || '').trim(),
          color: getComputedStyle(latency).color,
          flag: flag ? flag.getAttribute('src') || '' : '',
          code: flag ? flag.alt || '' : '',
        };
      }).filter(Boolean);
    }

    for (const chip of chips) {
      const hit = results.find((r) => r.key === squash(chip.textContent));
      if (!hit) {
        chip.removeAttribute('data-kws-lat');
        chip.style.removeProperty('--kws-lat-color');
        chip.style.removeProperty('--kws-lat-size');
      } else {
        chip.setAttribute('data-kws-lat', hit.text);
        chip.style.setProperty('--kws-lat-color', hit.color);
        fitLatency(chip, hit.text);
      }
    }

    // 自定义代码测出的地区在固定分组里没有按钮，单独补一个「自定义」分组展示。
    if (!groups) return;
    const extras = results.filter((r) => !chips.some((chip) => squash(chip.textContent) === r.key));
    let custom = groups.querySelector('[data-kws-custom]');
    if (!extras.length) {
      if (custom) custom.remove();
      return;
    }
    if (!custom) {
      custom = document.createElement('div');
      custom.className = 'space-y-1.5';
      custom.setAttribute('data-kws-custom', '');
      const head = document.createElement('p');
      head.className = 'text-[10px] font-black uppercase tracking-widest text-gray-400';
      head.textContent = '自定义';
      const wrap = document.createElement('div');
      wrap.className = 'flex flex-wrap gap-2';
      custom.append(head, wrap);
      groups.append(custom);
    }
    const signature = extras.map((r) => `${r.code}|${r.label}|${r.text}`).join(',');
    if (custom.getAttribute('data-kws-sig') === signature) return;
    custom.setAttribute('data-kws-sig', signature);
    custom.lastElementChild.replaceChildren(...extras.map((r) => {
      const chip = document.createElement('div');
      chip.className = 'px-3 py-1.5 rounded-lg text-[10px] font-bold border-2 '
        + 'border-gray-200 dark:border-gray-700 text-gray-500 flex items-center gap-2';
      chip.setAttribute('data-kws-lat', r.text);
      chip.style.setProperty('--kws-lat-color', r.color);
      if (r.flag) {
        const img = document.createElement('img');
        img.src = r.flag;
        img.alt = r.code;
        img.className = 'w-4 h-auto rounded-sm';
        chip.append(img);
      }
      chip.append(document.createTextNode(r.label));
      return chip;
    }));
    custom.querySelectorAll('[data-kws-lat]').forEach((chip) => {
      fitLatency(chip, chip.getAttribute('data-kws-lat'));
    });
  }

  /* ---------- 滚动动画 ---------- */

  // 自己控制动画: 时长按距离算但封顶, 快起慢停;
  // 浏览器自带的 smooth 距离越远越慢, 长列表里又慢又顿。
  let scrollAnim = 0;
  function glideTo(target, block) {
    const main = target.closest('main');
    const scroller = main && main.scrollHeight > main.clientHeight + 4
      ? main : document.scrollingElement;
    if (!scroller) return;
    const isRoot = scroller === document.scrollingElement;
    const viewH = isRoot ? window.innerHeight : scroller.clientHeight;
    const rect = target.getBoundingClientRect();
    const baseTop = isRoot ? 0 : scroller.getBoundingClientRect().top;
    const offset = block === 'center'
      ? Math.max(0, (viewH - rect.height) / 2)
      : 84;
    const from = scroller.scrollTop;
    const to = Math.max(0, Math.min(
      from + rect.top - baseTop - offset,
      scroller.scrollHeight - viewH,
    ));
    const distance = to - from;
    if (Math.abs(distance) < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      scroller.scrollTop = to;
      return;
    }
    const duration = Math.min(480, Math.max(240, Math.abs(distance) * 0.22));
    cancelAnimationFrame(scrollAnim);
    const started = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      scroller.scrollTop = from + distance * eased;
      if (t < 1) scrollAnim = requestAnimationFrame(step);
    };
    scrollAnim = requestAnimationFrame(step);
  }
  // 用户自己滚轮/触摸时立刻停掉动画, 不跟手抢。
  const stopGlide = () => cancelAnimationFrame(scrollAnim);
  window.addEventListener('wheel', stopGlide, { passive: true });
  window.addEventListener('touchmove', stopGlide, { passive: true });

  /* ---------- 导航主体 ---------- */

  function detectPage() {
    if (/^\/deploy\/?$/.test(location.pathname)) return 'deploy';
    if (/^\/instance\/[^/]+\/?$/.test(location.pathname)) return 'instance';
    return '';
  }

  function locate(section) {
    const root = document.querySelector('main') || document.body;
    if (section.overview) {
      const h1 = root.querySelector('h1');
      return shown(h1) ? h1 : null;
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

  function buildStepList() {
    list.replaceChildren();
    buttons = sections.map((section, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kws-step';
      const label = document.createElement('span');
      label.textContent = section.short;
      btn.append(makeIcon(section.icon), label);
      btn.title = section.titles[0] || section.short;
      btn.addEventListener('click', () => {
        const target = anchors[index] && anchors[index].isConnected
          ? anchors[index] : locate(section);
        if (!target) { refresh(); return; }
        target.setAttribute('data-kws-anchor', '');
        glideTo(target, 'start');
        markCurrent(index);
      });
      list.append(btn);
      return btn;
    });
  }

  function markCurrent(index) {
    buttons.forEach((btn, i) => btn.classList.toggle('kws-current', i === index));
  }

  function trackScroll() {
    if (nav.hidden || favView) return;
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
    nav.classList.toggle('kws-favview', favView);
    favCount.textContent = String(readFavs().length);
    toggle.textContent = favView ? '返回' : folded ? '展开' : '收起';
    toggle.title = favView ? '返回步骤导航'
      : folded ? '展开快捷导航（长按查看母鸡收藏）' : '收起快捷导航（长按查看母鸡收藏）';
    const dark = document.documentElement.classList.contains('dark')
      || document.body.classList.contains('dark')
      || document.documentElement.dataset.theme === 'dark';
    nav.classList.toggle('kws-dark', dark);
  }

  function setFavView(next) {
    if (next === favView) return;
    if (next) {
      foldedBeforeFav = folded;
      folded = false;
      favView = true;
      pendingDeleteKey = '';
      buildFavList();
    } else {
      favView = false;
      folded = foldedBeforeFav;
      pendingDeleteKey = '';
      buildStepList();
    }
    paint();
    refresh();
  }

  // 开关：短按收起/展开（收藏视图里短按返回），长按在步骤列表与收藏列表间切换。
  let togglePressTimer = null;
  let toggleLongFired = false;
  toggle.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    toggleLongFired = false;
    clearTimeout(togglePressTimer);
    togglePressTimer = setTimeout(() => {
      toggleLongFired = true;
      if (pageKind === 'deploy') setFavView(!favView);
    }, 550);
  });
  const endTogglePress = () => { clearTimeout(togglePressTimer); togglePressTimer = null; };
  toggle.addEventListener('pointerup', endTogglePress);
  toggle.addEventListener('pointerleave', endTogglePress);
  toggle.addEventListener('pointercancel', endTogglePress);
  toggle.addEventListener('contextmenu', (event) => event.preventDefault());
  toggle.addEventListener('click', (event) => {
    if (toggleLongFired) {
      toggleLongFired = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (favView) { setFavView(false); return; }
    folded = !folded;
    store.set('folded', folded);
    paint();
  });

  function refresh() {
    const kind = detectPage();
    if (kind !== pageKind) {
      pageKind = kind;
      sections = PAGES[kind] || [];
      if (favView && kind !== 'deploy') {
        favView = false;
        folded = foldedBeforeFav;
      }
      if (favView) buildFavList();
      else buildStepList();
    }
    anchors = sections.map(locate);
    nav.hidden = !anchors.some(Boolean);
    document.body.toggleAttribute('data-kws-page', !!kind);
    buttons.forEach((btn, i) => { btn.disabled = !anchors[i]; });
    if (kind === 'deploy') {
      syncSpeed();
      syncStars();
    }
    paint();
    trackScroll();
  }

  let refreshTimer = null;
  function scheduleRefresh() {
    if (refreshTimer) return;
    refreshTimer = setTimeout(() => { refreshTimer = null; refresh(); }, 120);
  }

  new MutationObserver((records) => {
    const relevant = records.some((record) => {
      if (nav.contains(record.target)) return false;
      if (record.target.closest && record.target.closest('[data-kws-custom]')) return false;
      const nodes = [...record.addedNodes, ...record.removedNodes];
      if (nodes.length && nodes.every((node) => node.nodeType === 1
        && (node.classList.contains('kws-star') || node.hasAttribute('data-kws-custom')))) {
        return false;
      }
      return true;
    });
    if (relevant) scheduleRefresh();
  }).observe(document.body, { childList: true, subtree: true });

  if ('onurlchange' in window) window.addEventListener('urlchange', scheduleRefresh);
  window.addEventListener('popstate', scheduleRefresh);
  window.addEventListener('resize', scheduleRefresh, { passive: true });

  refresh();
})();
