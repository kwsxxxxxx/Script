// ==UserScript==
// @name         YouTube 视频流位置显示
// @namespace    https://github.com/kwsxxxxxx/Script
// @version      1.3.3
// @description  在 YouTube 视频右上角显示当前 googlevideo 视频流主机、Google 按代理出口 IP 分配的缓存位置（国家·城市）和当前码率，带显示/隐藏按钮
// @author       大肥鱼
// @icon         https://www.youtube.com/favicon.ico
// @icon64       https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @license      MIT
// @homepageURL  https://github.com/kwsxxxxxx/Script/tree/main/youtube-stream-location
// @supportURL   https://github.com/kwsxxxxxx/Script/issues
// @downloadURL  https://raw.githubusercontent.com/kwsxxxxxx/Script/main/youtube-stream-location/youtube-stream-location.user.js
// @updateURL    https://raw.githubusercontent.com/kwsxxxxxx/Script/main/youtube-stream-location/youtube-stream-location.user.js
// @match        https://www.youtube.com/*
// @match        https://m.youtube.com/*
// @match        https://music.youtube.com/*
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      redirector.googlevideo.com
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // 常见 Google 缓存位置的 IATA 代码 -> 城市。查不到时只显示代码本身。
  const CITIES = {
    LAX: '洛杉矶', SJC: '圣何塞', SFO: '旧金山', SEA: '西雅图', PDX: '波特兰',
    SLC: '盐湖城', PHX: '凤凰城', DEN: '丹佛', DFW: '达拉斯', IAH: '休斯顿',
    ORD: '芝加哥', ATL: '亚特兰大', MIA: '迈阿密', IAD: '华盛顿', JFK: '纽约',
    EWR: '纽瓦克', BOS: '波士顿', SAN: '圣地亚哥', LAS: '拉斯维加斯', AUS: '奥斯汀',
    SAT: '圣安东尼奥', MSY: '新奥尔良', BNA: '纳什维尔', MEM: '孟菲斯', STL: '圣路易斯',
    MCI: '堪萨斯城', MSP: '明尼阿波利斯', DTW: '底特律', CLE: '克利夫兰', PIT: '匹兹堡',
    PHL: '费城', BWI: '巴尔的摩', DCA: '华盛顿', CLT: '夏洛特', RDU: '罗利',
    MCO: '奥兰多', TPA: '坦帕', JAX: '杰克逊维尔', IND: '印第安纳波利斯', CMH: '哥伦布',
    ABQ: '阿尔伯克基', TUS: '图森', ELP: '埃尔帕索', OKC: '俄克拉何马城', BOI: '博伊西',
    RNO: '里诺', SMF: '萨克拉门托', OAK: '奥克兰', SNA: '橙县', ANC: '安克雷奇',
    HNL: '檀香山', OGG: '茂宜岛',
    YYZ: '多伦多', YVR: '温哥华', YUL: '蒙特利尔', YYC: '卡尔加里', YEG: '埃德蒙顿',
    YOW: '渥太华', YWG: '温尼伯', YHZ: '哈利法克斯',
    MEX: '墨西哥城', GDL: '瓜达拉哈拉', MTY: '蒙特雷', BOG: '波哥大', LIM: '利马',
    UIO: '基多', PTY: '巴拿马城', SJO: '圣何塞', GUA: '危地马拉城',
    SDQ: '圣多明各', SJU: '圣胡安', GRU: '圣保罗', GIG: '里约热内卢', BSB: '巴西利亚',
    SSA: '萨尔瓦多', FOR: '福塔莱萨', REC: '累西腓', POA: '阿雷格里港', CWB: '库里蒂巴',
    SCL: '圣地亚哥', EZE: '布宜诺斯艾利斯', MVD: '蒙得维的亚', ASU: '亚松森',
    HKG: '香港', SIN: '新加坡', NRT: '东京', HND: '东京', KIX: '大阪',
    NGO: '名古屋', FUK: '福冈', CTS: '札幌', OKA: '冲绳',
    TPE: '台北', KHH: '高雄', ICN: '首尔', PUS: '釜山', CJU: '济州',
    BKK: '曼谷', CNX: '清迈', HKT: '普吉', KUL: '吉隆坡', PEN: '槟城',
    CGK: '雅加达', SUB: '泗水', DPS: '巴厘岛', MNL: '马尼拉', CEB: '宿务',
    HAN: '河内', SGN: '胡志明市', DAC: '达卡', KTM: '加德满都', CMB: '科伦坡',
    DEL: '德里', BOM: '孟买', MAA: '金奈', BLR: '班加罗尔', HYD: '海得拉巴',
    AMD: '艾哈迈达巴德', PNQ: '浦那', CCU: '加尔各答', COK: '科钦',
    KHI: '卡拉奇', LHE: '拉合尔', ISB: '伊斯兰堡',
    SYD: '悉尼', MEL: '墨尔本', BNE: '布里斯班', PER: '珀斯', ADL: '阿德莱德',
    CBR: '堪培拉', HBA: '霍巴特', AKL: '奥克兰', WLG: '惠灵顿', CHC: '基督城',
    NAN: '楠迪', GUM: '关岛',
    LHR: '伦敦', MAN: '曼彻斯特', EDI: '爱丁堡', GLA: '格拉斯哥', BHX: '伯明翰',
    BRS: '布里斯托', BFS: '贝尔法斯特', DUB: '都柏林',
    CDG: '巴黎', ORY: '巴黎', LIL: '里尔', MRS: '马赛', TLS: '图卢兹',
    NCE: '尼斯', LYS: '里昂', BOD: '波尔多', NTE: '南特', SXB: '斯特拉斯堡',
    FRA: '法兰克福', MUC: '慕尼黑', BER: '柏林', HAM: '汉堡', DUS: '杜塞尔多夫',
    CGN: '科隆', STR: '斯图加特', NUE: '纽伦堡', LEJ: '莱比锡', HAJ: '汉诺威',
    AMS: '阿姆斯特丹', RTM: '鹿特丹', EIN: '埃因霍温', BRU: '布鲁塞尔', LUX: '卢森堡',
    ZRH: '苏黎世', GVA: '日内瓦', BSL: '巴塞尔', VIE: '维也纳',
    MAD: '马德里', BCN: '巴塞罗那', VLC: '瓦伦西亚', SVQ: '塞维利亚', AGP: '马拉加',
    PMI: '马略卡', LIS: '里斯本', OPO: '波尔图',
    MXP: '米兰', FCO: '罗马', VCE: '威尼斯', NAP: '那不勒斯',
    ARN: '斯德哥尔摩', GOT: '哥德堡', CPH: '哥本哈根', OSL: '奥斯陆', BGO: '卑尔根',
    HEL: '赫尔辛基', KEF: '雷克雅未克',
    WAW: '华沙', KRK: '克拉科夫', PRG: '布拉格', BUD: '布达佩斯', BTS: '布拉迪斯拉发',
    OTP: '布加勒斯特', SOF: '索非亚', ATH: '雅典', SKG: '塞萨洛尼基',
    BEG: '贝尔格莱德', ZAG: '萨格勒布', LJU: '卢布尔雅那',
    RIX: '里加', TLL: '塔林', VNO: '维尔纽斯', KBP: '基辅', MSQ: '明斯克',
    IST: '伊斯坦布尔', AYT: '安塔利亚', ADB: '伊兹密尔',
    DXB: '迪拜', AUH: '阿布扎比', SHJ: '沙迦', DOH: '多哈', MCT: '马斯喀特',
    BAH: '巴林', KWI: '科威特城', RUH: '利雅得', JED: '吉达', DMM: '达曼',
    TLV: '特拉维夫', AMM: '安曼', BEY: '贝鲁特', LCA: '拉纳卡', MLA: '马耳他',
    CAI: '开罗', TUN: '突尼斯', ALG: '阿尔及尔', CMN: '卡萨布兰卡', RAK: '马拉喀什',
    LOS: '拉各斯', ACC: '阿克拉', ABJ: '阿比让', DSS: '达喀尔', ADD: '亚的斯亚贝巴',
    NBO: '内罗毕', DAR: '达累斯萨拉姆', EBB: '恩德培', KGL: '基加利',
    LAD: '罗安达', MPM: '马普托', HRE: '哈拉雷', LUN: '卢萨卡',
    JNB: '约翰内斯堡', CPT: '开普敦', DUR: '德班', WDH: '温得和克',
    MRU: '毛里求斯', TNR: '塔那那利佛'
  };

  // IATA 代码 -> 国家/地区，显示为「国家·城市」
  const COUNTRIES = {
    LAX: '美国', SJC: '美国', SFO: '美国', SEA: '美国', PDX: '美国',
    SLC: '美国', PHX: '美国', DEN: '美国', DFW: '美国', IAH: '美国',
    ORD: '美国', ATL: '美国', MIA: '美国', IAD: '美国', JFK: '美国',
    EWR: '美国', BOS: '美国', SAN: '美国', LAS: '美国', AUS: '美国',
    SAT: '美国', MSY: '美国', BNA: '美国', MEM: '美国', STL: '美国',
    MCI: '美国', MSP: '美国', DTW: '美国', CLE: '美国', PIT: '美国',
    PHL: '美国', BWI: '美国', DCA: '美国', CLT: '美国', RDU: '美国',
    MCO: '美国', TPA: '美国', JAX: '美国', IND: '美国', CMH: '美国',
    ABQ: '美国', TUS: '美国', ELP: '美国', OKC: '美国', BOI: '美国',
    RNO: '美国', SMF: '美国', OAK: '美国', SNA: '美国', ANC: '美国',
    HNL: '美国', OGG: '美国', YYZ: '加拿大', YVR: '加拿大', YUL: '加拿大',
    YYC: '加拿大', YEG: '加拿大', YOW: '加拿大', YWG: '加拿大', YHZ: '加拿大',
    MEX: '墨西哥', GDL: '墨西哥', MTY: '墨西哥', BOG: '哥伦比亚', LIM: '秘鲁',
    UIO: '厄瓜多尔', PTY: '巴拿马', SJO: '哥斯达黎加', GUA: '危地马拉', SDQ: '多米尼加',
    SJU: '波多黎各', GRU: '巴西', GIG: '巴西', BSB: '巴西', SSA: '巴西',
    FOR: '巴西', REC: '巴西', POA: '巴西', CWB: '巴西', SCL: '智利',
    EZE: '阿根廷', MVD: '乌拉圭', ASU: '巴拉圭', HKG: '中国香港', SIN: '新加坡',
    NRT: '日本', HND: '日本', KIX: '日本', NGO: '日本', FUK: '日本',
    CTS: '日本', OKA: '日本', TPE: '中国台湾', KHH: '中国台湾', ICN: '韩国',
    PUS: '韩国', CJU: '韩国', BKK: '泰国', CNX: '泰国', HKT: '泰国',
    KUL: '马来西亚', PEN: '马来西亚', CGK: '印度尼西亚', SUB: '印度尼西亚', DPS: '印度尼西亚',
    MNL: '菲律宾', CEB: '菲律宾', HAN: '越南', SGN: '越南', DAC: '孟加拉国',
    KTM: '尼泊尔', CMB: '斯里兰卡', DEL: '印度', BOM: '印度', MAA: '印度',
    BLR: '印度', HYD: '印度', AMD: '印度', PNQ: '印度', CCU: '印度',
    COK: '印度', KHI: '巴基斯坦', LHE: '巴基斯坦', ISB: '巴基斯坦', SYD: '澳大利亚',
    MEL: '澳大利亚', BNE: '澳大利亚', PER: '澳大利亚', ADL: '澳大利亚', CBR: '澳大利亚',
    HBA: '澳大利亚', AKL: '新西兰', WLG: '新西兰', CHC: '新西兰', NAN: '斐济',
    GUM: '关岛', LHR: '英国', MAN: '英国', EDI: '英国', GLA: '英国',
    BHX: '英国', BRS: '英国', BFS: '英国', DUB: '爱尔兰', CDG: '法国',
    ORY: '法国', LIL: '法国', MRS: '法国', TLS: '法国', NCE: '法国',
    LYS: '法国', BOD: '法国', NTE: '法国', SXB: '法国', FRA: '德国',
    MUC: '德国', BER: '德国', HAM: '德国', DUS: '德国', CGN: '德国',
    STR: '德国', NUE: '德国', LEJ: '德国', HAJ: '德国', AMS: '荷兰',
    RTM: '荷兰', EIN: '荷兰', BRU: '比利时', LUX: '卢森堡', ZRH: '瑞士',
    GVA: '瑞士', BSL: '瑞士', VIE: '奥地利', MAD: '西班牙', BCN: '西班牙',
    VLC: '西班牙', SVQ: '西班牙', AGP: '西班牙', PMI: '西班牙', LIS: '葡萄牙',
    OPO: '葡萄牙', MXP: '意大利', FCO: '意大利', VCE: '意大利', NAP: '意大利',
    ARN: '瑞典', GOT: '瑞典', CPH: '丹麦', OSL: '挪威', BGO: '挪威',
    HEL: '芬兰', KEF: '冰岛', WAW: '波兰', KRK: '波兰', PRG: '捷克',
    BUD: '匈牙利', BTS: '斯洛伐克', OTP: '罗马尼亚', SOF: '保加利亚', ATH: '希腊',
    SKG: '希腊', BEG: '塞尔维亚', ZAG: '克罗地亚', LJU: '斯洛文尼亚', RIX: '拉脱维亚',
    TLL: '爱沙尼亚', VNO: '立陶宛', KBP: '乌克兰', MSQ: '白俄罗斯', IST: '土耳其',
    AYT: '土耳其', ADB: '土耳其', DXB: '阿联酋', AUH: '阿联酋', SHJ: '阿联酋',
    DOH: '卡塔尔', MCT: '阿曼', BAH: '巴林', KWI: '科威特', RUH: '沙特阿拉伯',
    JED: '沙特阿拉伯', DMM: '沙特阿拉伯', TLV: '以色列', AMM: '约旦', BEY: '黎巴嫩',
    LCA: '塞浦路斯', MLA: '马耳他', CAI: '埃及', TUN: '突尼斯', ALG: '阿尔及利亚',
    CMN: '摩洛哥', RAK: '摩洛哥', LOS: '尼日利亚', ACC: '加纳', ABJ: '科特迪瓦',
    DSS: '塞内加尔', ADD: '埃塞俄比亚', NBO: '肯尼亚', DAR: '坦桑尼亚', EBB: '乌干达',
    KGL: '卢旺达', LAD: '安哥拉', MPM: '莫桑比克', HRE: '津巴布韦', LUN: '赞比亚',
    JNB: '南非', CPT: '南非', DUR: '南非', WDH: '纳米比亚', MRU: '毛里求斯',
    TNR: '马达加斯加'
  };


  // itag -> [画质/编码, 约码率 Mbps]。码率为该档位的典型值, 实际随视频内容浮动。
  const VIDEO_ITAGS = {
    160: ['144p AVC', 0.1], 133: ['240p AVC', 0.3], 134: ['360p AVC', 0.6],
    135: ['480p AVC', 1.1], 136: ['720p AVC', 2.2], 137: ['1080p AVC', 4.5],
    264: ['1440p AVC', 9], 266: ['2160p AVC', 18],
    278: ['144p VP9', 0.1], 242: ['240p VP9', 0.2], 243: ['360p VP9', 0.4],
    244: ['480p VP9', 0.8], 247: ['720p VP9', 1.5], 248: ['1080p VP9', 2.5],
    271: ['1440p VP9', 6], 313: ['2160p VP9', 14], 272: ['4320p VP9', 25],
    308: ['1440p60 VP9', 9], 315: ['2160p60 VP9', 20],
    394: ['144p AV1', 0.1], 395: ['240p AV1', 0.2], 396: ['360p AV1', 0.4],
    397: ['480p AV1', 0.7], 398: ['720p AV1', 1.2], 399: ['1080p AV1', 2],
    400: ['1440p AV1', 5], 401: ['2160p AV1', 12], 571: ['4320p AV1', 20],
    18: ['360p AVC', 0.5], 22: ['720p AVC', 2], 37: ['1080p AVC', 3.5],
    59: ['480p AVC', 1.5], 78: ['480p AVC', 1.5]
  };
  const AUDIO_ITAGS = {
    139: ['AAC', 0.05], 140: ['AAC', 0.13], 141: ['AAC', 0.26],
    249: ['Opus', 0.05], 250: ['Opus', 0.07], 251: ['Opus', 0.16], 256: ['AAC', 0.19], 258: ['AAC', 0.38]
  };

  const STORE_KEY = 'yt-stream-location-visible';
  let streamHost = '';
  let videoItag = '';
  let audioItag = '';
  let qualityLabel = '';
  let videoHeight = 0;
  let mappingText = '查询中…';
  let visible = true;
  try { visible = localStorage.getItem(STORE_KEY) !== '0'; } catch (e) { /* 忽略 */ }

  let wrap = null;   // 挂在播放器右上角的容器
  let panel = null;  // 信息面板
  let toggleBtn = null;

  function findPlayer() {
    return document.querySelector('#movie_player') ||
           document.querySelector('.html5-video-player');
  }

  function ensureUI() {
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'yt-stream-location-wrap';
      wrap.style.cssText = [
        'position:absolute', 'top:12px', 'right:12px', 'z-index:9999',
        'display:flex', 'flex-direction:column', 'align-items:flex-end', 'gap:6px',
        'font:12px/1.6 monospace'
      ].join(';');

      toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.style.cssText = [
        'background:rgba(0,0,0,.65)', 'color:#fff', 'border:1px solid rgba(255,255,255,.35)',
        'border-radius:999px', 'padding:2px 10px', 'cursor:pointer',
        'font:12px/1.6 monospace'
      ].join(';');
      toggleBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        visible = !visible;
        try { localStorage.setItem(STORE_KEY, visible ? '1' : '0'); } catch (e) { /* 忽略 */ }
        render();
      });

      panel = document.createElement('div');
      panel.id = 'yt-stream-location-box';
      panel.style.cssText = [
        'background:rgba(0,0,0,.78)', 'color:#fff',
        'padding:8px 10px', 'border-radius:8px', 'max-width:70vw',
        'word-break:break-all', 'cursor:pointer', 'user-select:text',
        'white-space:pre-line', 'text-align:left'
      ].join(';');
      panel.title = '点击刷新缓存位置';
      panel.addEventListener('click', (ev) => {
        ev.stopPropagation();
        fetchMapping();
        render();
      });

      wrap.appendChild(toggleBtn);
      wrap.appendChild(panel);
    }

    // 挂到播放器内部右上角, 这样全屏时也能看到; 还没有播放器时先挂 body 右上角
    const player = findPlayer();
    const host = player || document.body;
    if (host && wrap.parentElement !== host) {
      if (player && getComputedStyle(player).position === 'static') {
        player.style.position = 'relative';
      }
      host.appendChild(wrap);
    }
    wrap.style.position = player ? 'absolute' : 'fixed';
    return wrap;
  }

  function render() {
    if (!document.body) return;
    ensureUI();
    toggleBtn.textContent = visible ? '隐藏' : '显示流位置';
    panel.style.display = visible ? 'block' : 'none';
    panel.textContent =
      '视频流: ' + (streamHost || '等待播放…') + '\n' +
      '缓存位置: ' + mappingText + '\n' +
      '码率: ' + bitrateText();
  }

  function bitrateText() {
    const v = VIDEO_ITAGS[videoItag];
    const a = AUDIO_ITAGS[audioItag];
    if (!v && !a) {
      // SABR 播放时请求里没有 itag, 退回用播放器画质 + 实际分辨率估算
      if (videoHeight > 0) {
        const table = [[4320, '20–30'], [2160, '10–20'], [1440, '5–9'], [1080, '1.5–4'], [720, '1–2.5'], [480, '0.5–1.2'], [360, '0.3–0.7'], [240, '0.15–0.4'], [0, '0.05–0.2']];
        const hit = table.find(([h]) => videoHeight >= h);
        const label = qualityLabel || (videoHeight + 'p');
        return label + ' 约 ' + hit[1] + ' Mbps（+音频约 0.16）' + liveSpeedText();
      }
      return '等待播放…';
    }
    let text = '';
    let total = 0;
    if (v) { text += v[0] + ' 约 ' + v[1] + ' Mbps'; total += v[1]; }
    if (a) { text += (text ? ' + ' : '') + '音频 ' + a[0] + ' 约 ' + Math.round(a[1] * 1000) + ' kbps'; total += a[1]; }
    if (v && a) text += '（合计约 ' + total.toFixed(2).replace(/0$/, '') + ' Mbps）';
    return text + liveSpeedText();
  }

  function updateQuality() {
    try {
      const doc = (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).document;
      const player = doc.querySelector('#movie_player');
      let height = 0;
      if (player) {
        if (typeof player.getPlaybackQuality === 'function') {
          const q = String(player.getPlaybackQuality() || '');
          const map = { highres: 2160, hd2160: 2160, hd1440: 1440, hd1080: 1080, hd720: 720, large: 480, medium: 360, small: 240, tiny: 144 };
          if (map[q]) height = map[q];
        }
        if (typeof player.getPlaybackQualityLabel === 'function') {
          const label = player.getPlaybackQualityLabel() || '';
          if (label) qualityLabel = label;
          const m = label.match(/(\d{3,4})p/);
          if (m) height = Math.max(height, parseInt(m[1], 10));
        }
      }
      // 主视频元素取分辨率最大的那个, 避开预览/小窗的 360p 元素
      doc.querySelectorAll('video').forEach((v) => {
        if (v.videoHeight) height = Math.max(height, v.videoHeight);
      });
      if (height) videoHeight = height;
    } catch (e) { /* 忽略 */ }
  }

  // 实时下载速度: 最近 6 秒 googlevideo 请求的传输量
  function liveSpeedText() {
    try {
      const now = performance.now();
      let bytes = 0;
      performance.getEntriesByType('resource').forEach((e) => {
        if ((e.name || '').includes('.googlevideo.com/videoplayback') &&
            e.responseEnd > now - 6000 && e.transferSize > 0) {
          bytes += e.transferSize;
        }
      });
      if (!bytes) return '';
      return ' · 实时下载 ' + (bytes * 8 / 6 / 1e6).toFixed(1) + ' Mbps';
    } catch (e) { return ''; }
  }

  // 从页面实际发出的请求里抓当前视频流主机名
  function scanPerformance() {
    try {
      const entries = performance.getEntriesByType('resource');
      let changed = false;
      for (let i = entries.length - 1; i >= 0; i--) {
        const name = entries[i].name || '';
        if (!name.includes('.googlevideo.com/videoplayback')) continue;
        const url = new URL(name);
        if (!streamHost || url.hostname !== streamHost) {
          if (url.hostname !== streamHost) { streamHost = url.hostname; changed = true; }
        }
        const itag = url.searchParams.get('itag') || '';
        const mime = url.searchParams.get('mime') || '';
        if (VIDEO_ITAGS[itag] || mime.startsWith('video/')) {
          if (itag && itag !== videoItag) { videoItag = itag; changed = true; }
          break;
        }
        if ((AUDIO_ITAGS[itag] || mime.startsWith('audio/')) && itag && itag !== audioItag && !audioItag) {
          audioItag = itag; changed = true;
        }
      }
      // 音频 itag 单独再扫一遍最新的一条
      for (let i = entries.length - 1; i >= 0; i--) {
        const name = entries[i].name || '';
        if (!name.includes('.googlevideo.com/videoplayback')) continue;
        const url = new URL(name);
        const itag = url.searchParams.get('itag') || '';
        const mime = url.searchParams.get('mime') || '';
        if (AUDIO_ITAGS[itag] || mime.startsWith('audio/')) {
          if (itag && itag !== audioItag) { audioItag = itag; changed = true; }
          break;
        }
      }
      if (changed) render();
    } catch (e) { /* 忽略 */ }
  }

  if (window.PerformanceObserver) {
    try {
      new PerformanceObserver(scanPerformance).observe({ type: 'resource', buffered: true });
    } catch (e) { /* 忽略 */ }
  }

  // Google 官方诊断接口: 返回出口 IP => 分配的缓存节点, 节点名里带 IATA 代码
  function parseMapping(text) {
    const line = (text || '').trim().split('\n')[0] || '';
    const m = line.match(/=>\s*([A-Za-z0-9_-]+)/);
    if (!m) return line || '无结果';
    const node = m[1];
    let code = '';
    if (node.includes('-')) {
      // 形如 ispname-lax1 / wideband-mel6
      code = node.split('-').pop().replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
    } else {
      // 形如 syd15s07 / hkg07s50
      code = node.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
    }
    const city = CITIES[code];
    const country = COUNTRIES[code];
    const place = city ? (country ? country + '·' + city : city) : '';
    return (place ? place + ' (' + code + ')' : code) + ' · 节点 ' + node;
  }

  function fetchMapping() {
    GM_xmlhttpRequest({
      method: 'GET',
      url: 'https://redirector.googlevideo.com/report_mapping?di=no',
      timeout: 10000,
      onload: (res) => { mappingText = parseMapping(res.responseText); render(); },
      onerror: () => { mappingText = '查询失败（检查代理规则是否覆盖 googlevideo.com）'; render(); },
      ontimeout: () => { mappingText = '查询超时'; render(); }
    });
  }

  function init() {
    updateQuality();
    render();
    scanPerformance();
    fetchMapping();
  }

  // YouTube 是单页应用, 切视频时重新查询并重新挂载到新播放器
  document.addEventListener('yt-navigate-finish', () => {
    streamHost = '';
    videoItag = '';
    audioItag = '';
    qualityLabel = '';
    videoHeight = 0;
    try { performance.clearResourceTimings(); } catch (e) { /* 忽略 */ }
    init();
  });

  // 播放器可能晚于脚本出现, 定期确认挂载位置
  setInterval(() => { ensureUI(); scanPerformance(); updateQuality(); render(); }, 1000);
  init();
})();
