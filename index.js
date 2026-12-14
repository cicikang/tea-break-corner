(() => {
  'use strict';

  const PLUGIN_ID = 'tea-break-corner';
  const PLUGIN_NAME = '茶歇角';
  const PLUGIN_VERSION = '1.1.12';
  const STORAGE_KEY = 'tbc_state_v1';
  const IDB_NAME = 'tbc_novel_cache_v1';
  const IDB_STORE = 'novels';
  const BG_IDB_PREFIX = '__tbc_bg_img_';
  const ROOT_ID = 'tbc-root';
  const TOPBAR_DRAWER_ID = 'tbc-topbar-drawer';
  const TOPBAR_BTN_ID = 'tbc-entry-topbar';
  const QRA_HOST_ID = 'tbc-qra-host';
  const QRA_BTN_ID = 'tbc-qr-assistant-btn';
  const EXT_PANEL_ID = 'tbc-ext-settings-panel';

  const CHANGELOG = [
    {
      version: '1.1.12',
      date: '2026-12-13',
      notes: '杜绝阅读滑动卡顿与 1-2 秒空白屏并修复章末加载不全：移除正文滑动/翻页时的毛玻璃动态开关抖动（仅保留在拖动/缩放浮窗时降载）；正文区启用独立 GPU 合成滚动层与屏外段落跳过绘制；收紧长章自动切片至 4500 字；修正左右翻页总页数计算防止章末截断；上下连读默认预加载下一章并提前 1.5 屏续接。',
    },
    {
      version: '1.1.11',
      date: '2026-12-13',
      notes: '修复阅读底栏下方多露出一截自定义背景图的问题：统一书架与阅读视图容器与背景图层的四边贴合定位（inset: 0），锁紧翻页底栏外边距使其在浮窗与居中大窗模式下均紧贴窗口最底边。',
    },
    {
      version: '1.1.10',
      date: '2026-12-13',
      notes: '流畅度深度优化与手机底部露边修复：上下滑动、左右翻页及拖动浮窗瞬间自动临时减载毛玻璃并在停顿后平滑恢复；移除书架卡片嵌套模糊；浮窗拖动改用 GPU translate3d 硬件加速；上下连读滚动增加 rAF 节流与进度变更去重落盘；背景图改用 Blob URL 渲染；修复手机端底部圆角边缘露边缝隙。',
    },
    {
      version: '1.1.9',
      date: '2026-12-11',
      notes: '修复手机端打开独立「外观与背景自定义」窗口时顶出屏幕上方只显示下半部分的问题：改为基于可视视口像素级定位与限高，确保标题栏与关闭按钮始终完整可见。',
    },
    {
      version: '1.1.8',
      date: '2026-12-11',
      notes: '加固手机端打开弹窗的容错与兼容：openModal 增加根容器自动补挂、分步异常兜底与显式 display 切换，居中大窗改为按当前可视尺寸直接计算像素宽高，彻底解决手机端点击入口无反应或高度异常问题。',
    },
    {
      version: '1.1.7',
      date: '2026-12-11',
      notes: '修复手机端居中大窗模式顶出屏幕上方导致无法操作顶栏设置的问题；增大手机端悬浮窗默认尺寸（宽 94%、高 82%）并取消跨设备继承电脑端浮窗坐标，避免手机浮窗过小。',
    },
    {
      version: '1.1.6',
      date: '2026-12-11',
      notes: '新增双模式无缝阅读：支持「上下连读」（滑到章末自动无缝衔接下一章并防卡顿自动裁剪）与「左右翻页」（自适应窗口分页，支持手机左右滑动/轻点左右区翻页、电脑滚轮与方向键翻页、跨章无缝衔接），设置内随时切换且两种模式进度完全互通。',
    },
    {
      version: '1.1.5',
      date: '2026-12-11',
      notes: '基于 v1.1.4 新增独立「外观与背景自定义」窗口（支持从浮窗设置面板和酒馆扩展工具栏双入口打开）：支持上传本地图片作为书架背景并跨设备同步、支持「阅读时同样统一背景」开关以及遮罩深浅、背景模糊度、图片填充与自定义配色调节。',
    },
    {
      version: '1.1.4',
      date: '2026-12-11',
      notes: '移除“原生 Quick Reply 栏”设置项及对应的挂载/监听逻辑，仅保留顶部状态栏图标与 QR助手（window.qrAssistantExtensionApi）双入口，界面更简洁、不再触碰原生快捷回复栏 DOM。',
    },
    {
      version: '1.1.3',
      date: '2026-12-11',
      notes: '深度适配自定义美化主题（含《寰宇独奏》等）：新增「随主题」动态取色与菱格纹顶栏皮肤；对齐 --topBarIconSize 与 768px 移动端断点；隔离自定义 CSS 对滑块伪元素/图标的全局覆盖；默认浮窗避让顶部状态栏高度。',
    },
    {
      version: '1.1.2',
      date: '2026-12-11',
      notes: '全面适配酒馆原生外观与第三方美化主题：扩展设置面板改用标准 .inline-drawer 折叠抽屉结构并修复操作按钮文字竖排挤压问题；顶部状态栏入口改用原生 .drawer > .drawer-toggle > .drawer-icon 结构并同步 openIcon/closedIcon 高亮态。',
    },
    {
      version: '1.1.1',
      date: '2026-12-11',
      notes: '整合 QR助手第三方插件 API（window.qrAssistantExtensionApi），默认将「茶歇角」书本图标与按钮注册显示到 QR助手 中；保留顶部状态栏入口，原生 QR 栏改为可选开关避免与 QR助手 冲突。',
    },
    {
      version: '1.1.0',
      date: '2026-12-11',
      notes: '默认升级为可拖拽/调大小/可折叠的浮窗格式；顶部状态栏与 Quick Reply 栏支持同时显示并修复 QR 空栏/重绘导致无法添加的问题（同步注册 /tbc 斜杠命令）；新增毛玻璃材质效果与完整外观自定义（透明度、模糊度、圆角、自定义配色、字体、缩进）以及目录搜索与一键续读。',
    },
    {
      version: '1.0.1',
      date: '2026-12-11',
      notes: '修复弹窗内点击事件被外层拦截导致无法点击上传小说与打开设置的问题；优化移动端文件选择器触发方式并补充服务端上传 CSRF Token 兜底。',
    },
    {
      version: '1.0.0',
      date: '2026-12-11',
      notes: '初始版本：顶部栏/快捷回复栏收纳入口、多本 TXT 上传与跨设备同步、防乱码识别、智能分章切片、阅读设置、自动进度同步及 AI 回复完成轻提醒。',
    },
  ];

  const THEME_PRESETS = {
    dark: { bg: '#181a1f', text: '#e2e6ee', accent: '#c8a87b' },
    sepia: { bg: '#f4ecd8', text: '#382e24', accent: '#9b6a3b' },
    light: { bg: '#f7f8fa', text: '#22272f', accent: '#4c7c68' },
  };

  const FONT_STACKS = {
    sans: 'var(--mainFontFamily, -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif)',
    serif: '"Songti SC", "Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", Georgia, serif',
    kai: '"Kaiti SC", "STKaiti", "KaiTi", "FangSong", serif',
  };

  const DEFAULT_STATE = {
    version: 6,
    showInTopbar: true,
    showInQrAssistant: true,
    windowMode: 'float',      // 'float' | 'modal'
    glassEnabled: true,
    glassOpacity: 0.80,       // 0.45 - 0.98
    glassBlur: 16,            // 0 - 32 (px)
    borderRadius: 14,         // 0 - 28 (px)
    theme: 'auto',            // 'auto' | 'dark' | 'sepia' | 'light' | 'custom'
    customBg: '#181a1f',
    customText: '#e2e6ee',
    customAccent: '#c8a87b',
    bgImageId: '',
    bgImageFileName: '',
    bgImageServerPath: '',
    bgImageUpdatedAt: 0,
    applyBgToReader: false,
    bgFit: 'cover',           // 'cover' | 'contain'
    bgDim: 0.38,              // 0 - 0.85
    bgBlur: 0,                // 0 - 20 (px)
    readMode: 'scroll',       // 'scroll' | 'page'
    fontSize: 16,
    lineHeight: 1.8,
    fontFamily: 'sans',       // 'sans' | 'serif' | 'kai'
    textIndent: true,
    floatRect: null,          // { x, y, w, h }
    books: [],
    deletedBooks: {},
    lastOpenBookId: '',
    prefsUpdatedAt: 0,
  };

  // 纯内联扁平 SVG 图标库（零 emoji）
  const ICONS = {
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11a2 2 0 0 1 2 2v15a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 0 2 21V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13a2 2 0 0 0-2 2v15a1.5 1.5 0 0 1 1.5-1.5h7A2.5 2.5 0 0 1 22 21V5.5z"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    toc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/><path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    collapse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    winFloat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><rect x="10" y="10" width="8" height="7" rx="1"/></svg>',
    winModal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/></svg>',
    grip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/></svg>',
    resize: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><line x1="14" y1="6" x2="6" y2="14"/><line x1="14" y1="10.5" x2="10.5" y2="14"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-4.5-4.5L7 20"/></svg>',
  };

  let initialized = false;
  let state = cloneDeep(DEFAULT_STATE);
  let runtime = {
    isOpen: false,
    collapsed: false,
    view: 'shelf',
    currentBookId: '',
    chapters: [],
    totalChars: 0,
    tocOpen: false,
    tocKeyword: '',
    settingsOpen: false,
    customWinOpen: false,
    bgImageUrl: '',
    bgObjectUrl: '',
    bgImageLoadedId: '',
    bgImageLoading: false,
    aiGenerating: false,
    replyReady: false,
    lastReplyNoticeAt: 0,
    toastTimer: null,
    scrollSaveTimer: null,
    scrollAppendRafPending: false,
    lastSavedProgressKey: '',
    interactingTimer: null,
    loadedChapters: [],
    scrollTrimming: false,
    pageIdx: 0,
    pageCount: 1,
    pageStep: 0,
    pageGap: 32,
    pageResizeTimer: null,
    pageWheelLockUntil: 0,
    pageSwipe: null,
    pageResizeObserver: null,
    pointerDownOnBackdrop: false,
    idbPromise: null,
    dragState: null,
    resizeState: null,
    slashRegistered: false,
  };

  // =========================================================================
  // 1. 基础工具与颜色计算
  // =========================================================================

  function cloneDeep(obj) {
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (e) {
      return Object.assign({}, obj);
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(num, min, max) {
    return Math.min(max, Math.max(min, num));
  }

  function genId() {
    return 'bk_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function normalizeHex(hex, fallback) {
    const s = String(hex || '').trim();
    if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(s)) {
      return ('#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3]).toLowerCase();
    }
    return fallback;
  }

  function hexToRgb(hex) {
    const clean = normalizeHex(hex, '#181a1f').slice(1);
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function shiftRgb(rgb, delta) {
    return {
      r: clamp(rgb.r + delta, 0, 255),
      g: clamp(rgb.g + delta, 0, 255),
      b: clamp(rgb.b + delta, 0, 255),
    };
  }

  function isLightRgb(rgb) {
    const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return lum > 0.58;
  }

  function cssColorToHex(colorStr, fallback) {
    if (!colorStr) return fallback;
    const s = String(colorStr).trim();
    if (/^#[0-9a-fA-F]{3,6}$/.test(s)) return normalizeHex(s, fallback);
    const m = s.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i);
    if (!m) return fallback;
    if (m[4] !== undefined && Number(m[4]) <= 0.02) return fallback;
    const toHex = (n) => clamp(parseInt(n, 10) || 0, 0, 255).toString(16).padStart(2, '0');
    return '#' + toHex(m[1]) + toHex(m[2]) + toHex(m[3]);
  }

  function formatTime(ts) {
    if (!ts) return '未阅读';
    try {
      const d = new Date(ts);
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      const sameYear = d.getFullYear() === now.getFullYear();
      const datePart = sameYear
        ? (d.getMonth() + 1) + '-' + pad(d.getDate())
        : d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + pad(d.getDate());
      return datePart + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    } catch (e) {
      return '';
    }
  }

  function formatCharCount(n) {
    if (!n || n <= 0) return '';
    if (n >= 10000) return (n / 10000).toFixed(1) + ' 万字';
    return n + ' 字';
  }

  function getCtx() {
    try {
      if (window.SillyTavern && typeof window.SillyTavern.getContext === 'function') {
        return window.SillyTavern.getContext();
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] getContext failed:', e);
    }
    return null;
  }

  function getEventBus() {
    const ctx = getCtx();
    return {
      eventSource: ctx?.eventSource || window.eventSource || null,
      event_types: ctx?.event_types || window.event_types || null,
    };
  }

  function getExtSettingsRoot() {
    const ctx = getCtx();
    return ctx?.extensionSettings || window.extension_settings || null;
  }

  function getRequestHeadersSafe() {
    const ctx = getCtx();
    let base = {};
    try {
      if (typeof ctx?.getRequestHeaders === 'function') {
        base = Object.assign({}, ctx.getRequestHeaders());
      } else if (typeof window.getRequestHeaders === 'function') {
        base = Object.assign({}, window.getRequestHeaders());
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] getRequestHeaders failed:', e);
    }
    if (!base['Content-Type'] && !base['content-type']) {
      base['Content-Type'] = 'application/json';
    }
    return base;
  }

  async function getAuthHeadersAsync() {
    const headers = getRequestHeadersSafe();
    const hasCsrf = Boolean(headers['X-CSRF-Token'] || headers['x-csrf-token']);
    if (!hasCsrf) {
      try {
        const res = await fetch('/csrf-token', { method: 'GET', credentials: 'same-origin' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.token) {
            headers['X-CSRF-Token'] = data.token;
          }
        }
      } catch (e) {
        console.warn('[' + PLUGIN_NAME + '] csrf-token fallback ignored:', e);
      }
    }
    return headers;
  }

  // =========================================================================
  // 2. IndexedDB 本地正文缓存
  // =========================================================================

  function openIDB() {
    if (runtime.idbPromise) return runtime.idbPromise;
    runtime.idbPromise = new Promise((resolve) => {
      try {
        if (!window.indexedDB) {
          resolve(null);
          return;
        }
        const req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
    return runtime.idbPromise;
  }

  async function idbGet(key) {
    const db = await openIDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });
  }

  async function idbPut(key, value) {
    const db = await openIDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  async function idbDelete(key) {
    const db = await openIDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  // =========================================================================
  // 3. 编码检测与酒馆服务端文件同步
  // =========================================================================

  function decodeTxtBuffer(buffer) {
    const bytes = new Uint8Array(buffer);
    let text = '';
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      text = new TextDecoder('utf-8').decode(bytes.subarray(3));
    } else if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      text = new TextDecoder('utf-16le').decode(bytes.subarray(2));
    } else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      text = new TextDecoder('utf-16be').decode(bytes.subarray(2));
    } else {
      try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch (e1) {
        try {
          text = new TextDecoder('gb18030').decode(bytes);
        } catch (e2) {
          try {
            text = new TextDecoder('gbk').decode(bytes);
          } catch (e3) {
            text = new TextDecoder('utf-8').decode(bytes);
          }
        }
      }
    }
    return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  }

  function utf8ToBase64(text) {
    const bytes = new TextEncoder().encode(text);
    const chunkSize = 0x8000;
    const chunks = [];
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      chunks.push(String.fromCharCode.apply(null, slice));
    }
    return btoa(chunks.join(''));
  }

  async function uploadTextToServer(safeFileName, text) {
    try {
      const headers = await getAuthHeadersAsync();
      const base64Data = utf8ToBase64(text);
      const res = await fetch('/api/files/upload', {
        method: 'POST',
        headers: headers,
        credentials: 'same-origin',
        body: JSON.stringify({
          name: safeFileName,
          data: base64Data,
        }),
      });
      if (!res.ok) {
        return { ok: false, status: res.status, path: '' };
      }
      let json = null;
      try { json = await res.json(); } catch (e) { json = null; }
      const path = json?.path || json?.url || ('/user/files/' + encodeURIComponent(safeFileName));
      return { ok: true, status: res.status, path: path };
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] uploadTextToServer error:', e);
      return { ok: false, status: 0, path: '' };
    }
  }

  async function fetchTextFromServer(serverPath) {
    if (!serverPath) return null;
    try {
      const res = await fetch(serverPath, { method: 'GET', credentials: 'same-origin' });
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      return decodeTxtBuffer(buf);
    } catch (e) {
      return null;
    }
  }

  async function deleteFileFromServer(serverPath) {
    if (!serverPath) return;
    try {
      const headers = await getAuthHeadersAsync();
      await fetch('/api/files/delete', {
        method: 'POST',
        headers: headers,
        credentials: 'same-origin',
        body: JSON.stringify({ path: serverPath }),
      });
    } catch (e) {}
  }

  async function uploadBase64FileToServer(safeFileName, base64Data) {
    try {
      const headers = await getAuthHeadersAsync();
      const res = await fetch('/api/files/upload', {
        method: 'POST',
        headers: headers,
        credentials: 'same-origin',
        body: JSON.stringify({
          name: safeFileName,
          data: base64Data,
        }),
      });
      if (!res.ok) {
        return { ok: false, status: res.status, path: '' };
      }
      let json = null;
      try { json = await res.json(); } catch (e) { json = null; }
      const path = json?.path || json?.url || ('/user/files/' + encodeURIComponent(safeFileName));
      return { ok: true, status: res.status, path: path };
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] uploadBase64FileToServer error:', e);
      return { ok: false, status: 0, path: '' };
    }
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.onerror = () => reject(reader.error || new Error('FileReader error'));
        reader.readAsDataURL(blob);
      } catch (e) {
        reject(e);
      }
    });
  }

  async function fetchImageDataUrlFromServer(serverPath) {
    if (!serverPath) return null;
    try {
      const res = await fetch(serverPath, { method: 'GET', credentials: 'same-origin' });
      if (!res.ok) return null;
      const blob = await res.blob();
      const dataUrl = await blobToDataUrl(blob);
      return dataUrl && dataUrl.startsWith('data:image/') ? dataUrl : null;
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] fetchImageDataUrlFromServer error:', e);
      return null;
    }
  }

  function splitDataUrl(dataUrl) {
    const idx = String(dataUrl || '').indexOf(',');
    if (idx === -1) return { mime: 'image/png', base64: '' };
    const meta = dataUrl.slice(0, idx);
    const m = meta.match(/data:([^;]+);base64/i);
    return {
      mime: m ? m[1].toLowerCase() : 'image/png',
      base64: dataUrl.slice(idx + 1),
    };
  }

  function mimeToExt(mime, fallbackName) {
    const m = String(mime || '').toLowerCase();
    if (m.includes('webp')) return 'webp';
    if (m.includes('jpeg') || m.includes('jpg')) return 'jpg';
    if (m.includes('png')) return 'png';
    if (m.includes('gif')) return 'gif';
    const match = String(fallbackName || '').toLowerCase().match(/\.([a-z0-9]+)$/);
    return match ? match[1] : 'png';
  }

  async function processLocalImageFile(file) {
    const origDataUrl = await blobToDataUrl(file);
    if (!origDataUrl || !origDataUrl.startsWith('data:image/')) {
      throw new Error('不是有效的图片文件');
    }

    const lowerName = (file.name || '').toLowerCase();
    const isGif = file.type === 'image/gif' || lowerName.endsWith('.gif');
    if (isGif || (file.size && file.size <= 1.2 * 1024 * 1024)) {
      const parts = splitDataUrl(origDataUrl);
      return {
        dataUrl: origDataUrl,
        base64: parts.base64,
        ext: mimeToExt(parts.mime, file.name),
      };
    }

    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Image load error'));
        el.src = origDataUrl;
      });
      const maxEdge = 1920;
      let w = img.naturalWidth || img.width || 1280;
      let h = img.naturalHeight || img.height || 720;
      if (w > maxEdge || h > maxEdge) {
        const scale = maxEdge / Math.max(w, h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx2d = canvas.getContext('2d');
      if (ctx2d) {
        ctx2d.drawImage(img, 0, 0, w, h);
        let outUrl = '';
        try { outUrl = canvas.toDataURL('image/webp', 0.86); } catch (e) {}
        if (!outUrl || !outUrl.startsWith('data:image/webp')) {
          outUrl = canvas.toDataURL('image/jpeg', 0.86);
        }
        if (outUrl && outUrl.length < origDataUrl.length) {
          const parts = splitDataUrl(outUrl);
          return {
            dataUrl: outUrl,
            base64: parts.base64,
            ext: mimeToExt(parts.mime, file.name),
          };
        }
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] image compress skipped, using original:', e);
    }

    const parts = splitDataUrl(origDataUrl);
    return {
      dataUrl: origDataUrl,
      base64: parts.base64,
      ext: mimeToExt(parts.mime, file.name),
    };
  }

  // =========================================================================
  // 4. 双重持久化 + 兼容 v1.0.x 数据迁移 + 跨设备时间戳合并
  // =========================================================================

  function sanitizeState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const srcVer = Number(src.version) || 1;
    const s = Object.assign(cloneDeep(DEFAULT_STATE), src);

    if (typeof src.showInTopbar !== 'boolean') {
      s.showInTopbar = true;
    }
    if (srcVer < 3) {
      s.showInQrAssistant = true;
    } else {
      s.showInQrAssistant = typeof src.showInQrAssistant === 'boolean' ? src.showInQrAssistant : true;
    }
    delete s.showInQr;

    s.windowMode = s.windowMode === 'modal' ? 'modal' : 'float';
    s.glassEnabled = typeof s.glassEnabled === 'boolean' ? s.glassEnabled : true;
    s.glassOpacity = clamp(Number(s.glassOpacity) || 0.78, 0.45, 0.98);
    s.glassBlur = clamp(Number(s.glassBlur) >= 0 ? Number(s.glassBlur) : 16, 0, 32);
    s.borderRadius = clamp(Number(s.borderRadius) >= 0 ? Number(s.borderRadius) : 16, 0, 28);
    if (srcVer < 4 && src.theme === 'dark') {
      s.theme = 'auto';
    } else {
      s.theme = ['auto', 'dark', 'sepia', 'light', 'custom'].includes(s.theme) ? s.theme : 'auto';
    }
    s.customBg = normalizeHex(s.customBg, THEME_PRESETS.dark.bg);
    s.customText = normalizeHex(s.customText, THEME_PRESETS.dark.text);
    s.customAccent = normalizeHex(s.customAccent, THEME_PRESETS.dark.accent);
    s.bgImageId = typeof s.bgImageId === 'string' ? s.bgImageId : '';
    s.bgImageFileName = typeof s.bgImageFileName === 'string' ? s.bgImageFileName : '';
    s.bgImageServerPath = typeof s.bgImageServerPath === 'string' ? s.bgImageServerPath : '';
    s.bgImageUpdatedAt = Number(s.bgImageUpdatedAt) || 0;
    s.applyBgToReader = Boolean(s.applyBgToReader);
    s.bgFit = s.bgFit === 'contain' ? 'contain' : 'cover';
    s.bgDim = clamp(Number.isFinite(Number(s.bgDim)) ? Number(s.bgDim) : 0.38, 0, 0.85);
    s.bgBlur = clamp(Number.isFinite(Number(s.bgBlur)) ? Number(s.bgBlur) : 0, 0, 20);
    s.readMode = s.readMode === 'page' ? 'page' : 'scroll';
    s.fontSize = clamp(Number(s.fontSize) || 16, 13, 28);
    s.lineHeight = clamp(Number(s.lineHeight) || 1.8, 1.4, 2.4);
    s.fontFamily = ['sans', 'serif', 'kai'].includes(s.fontFamily) ? s.fontFamily : 'sans';
    s.textIndent = typeof s.textIndent === 'boolean' ? s.textIndent : true;

    if (s.floatRect && typeof s.floatRect === 'object') {
      const fr = s.floatRect;
      if (Number.isFinite(fr.x) && Number.isFinite(fr.y) && Number.isFinite(fr.w) && Number.isFinite(fr.h)) {
        s.floatRect = { x: fr.x, y: fr.y, w: fr.w, h: fr.h };
      } else {
        s.floatRect = null;
      }
    } else {
      s.floatRect = null;
    }

    s.books = Array.isArray(s.books) ? s.books.filter((b) => b && b.id && b.title) : [];
    s.deletedBooks = s.deletedBooks && typeof s.deletedBooks === 'object' ? s.deletedBooks : {};
    s.lastOpenBookId = typeof s.lastOpenBookId === 'string' ? s.lastOpenBookId : '';
    s.prefsUpdatedAt = Number(s.prefsUpdatedAt) || 0;
    s.version = 6;
    return s;
  }

  function mergeStates(remoteRaw, localRaw) {
    const remote = remoteRaw ? sanitizeState(remoteRaw) : null;
    const local = localRaw ? sanitizeState(localRaw) : null;

    if (!remote && !local) return cloneDeep(DEFAULT_STATE);
    if (!remote) return local;
    if (!local) return remote;

    const deletedBooks = Object.assign({}, remote.deletedBooks);
    for (const id of Object.keys(local.deletedBooks)) {
      deletedBooks[id] = Math.max(Number(deletedBooks[id]) || 0, Number(local.deletedBooks[id]) || 0);
    }

    const bookMap = new Map();
    const ingest = (list) => {
      for (const b of list) {
        const delAt = Number(deletedBooks[b.id]) || 0;
        const bUpdated = Number(b.updatedAt || b.lastReadAt || b.addedAt) || 0;
        if (delAt > 0 && delAt >= bUpdated) continue;

        const prev = bookMap.get(b.id);
        if (!prev) {
          bookMap.set(b.id, cloneDeep(b));
        } else {
          const prevUpdated = Number(prev.updatedAt || prev.lastReadAt || prev.addedAt) || 0;
          if (bUpdated > prevUpdated) {
            const merged = cloneDeep(b);
            if (!merged.serverPath && prev.serverPath) merged.serverPath = prev.serverPath;
            bookMap.set(b.id, merged);
          } else if (!prev.serverPath && b.serverPath) {
            prev.serverPath = b.serverPath;
          }
        }
      }
    };
    ingest(remote.books);
    ingest(local.books);

    const books = Array.from(bookMap.values()).sort(
      (a, b) => (Number(b.lastReadAt || b.addedAt) || 0) - (Number(a.lastReadAt || a.addedAt) || 0)
    );

    const useLocalPrefs = local.prefsUpdatedAt > remote.prefsUpdatedAt;
    const prefSrc = useLocalPrefs ? local : remote;

    const useLocalBg = local.bgImageUpdatedAt > remote.bgImageUpdatedAt;
    const bgSrc = useLocalBg ? local : remote;
    const otherBg = useLocalBg ? remote : local;
    const mergedBgServerPath = bgSrc.bgImageServerPath ||
      (bgSrc.bgImageId && bgSrc.bgImageId === otherBg.bgImageId ? otherBg.bgImageServerPath : '');

    return sanitizeState({
      version: 6,
      showInTopbar: prefSrc.showInTopbar,
      showInQrAssistant: prefSrc.showInQrAssistant,
      windowMode: prefSrc.windowMode,
      glassEnabled: prefSrc.glassEnabled,
      glassOpacity: prefSrc.glassOpacity,
      glassBlur: prefSrc.glassBlur,
      borderRadius: prefSrc.borderRadius,
      theme: prefSrc.theme,
      customBg: prefSrc.customBg,
      customText: prefSrc.customText,
      customAccent: prefSrc.customAccent,
      bgImageId: bgSrc.bgImageId,
      bgImageFileName: bgSrc.bgImageFileName,
      bgImageServerPath: mergedBgServerPath,
      bgImageUpdatedAt: Math.max(remote.bgImageUpdatedAt, local.bgImageUpdatedAt),
      applyBgToReader: prefSrc.applyBgToReader,
      bgFit: prefSrc.bgFit,
      bgDim: prefSrc.bgDim,
      bgBlur: prefSrc.bgBlur,
      readMode: prefSrc.readMode,
      fontSize: prefSrc.fontSize,
      lineHeight: prefSrc.lineHeight,
      fontFamily: prefSrc.fontFamily,
      textIndent: prefSrc.textIndent,
      // 浮窗尺寸与坐标仅保留本设备，不从另一台设备继承，避免电脑端尺寸导致手机浮窗过小或错位
      floatRect: local.floatRect || null,
      prefsUpdatedAt: Math.max(remote.prefsUpdatedAt, local.prefsUpdatedAt),
      books: books,
      deletedBooks: deletedBooks,
      lastOpenBookId: useLocalPrefs ? local.lastOpenBookId : (remote.lastOpenBookId || local.lastOpenBookId),
    });
  }

  function loadAndMergeState() {
    let localRaw = null;
    try {
      const str = window.localStorage?.getItem(STORAGE_KEY);
      if (str) localRaw = JSON.parse(str);
    } catch (e) {}

    let remoteRaw = null;
    try {
      const extRoot = getExtSettingsRoot();
      if (extRoot && extRoot[PLUGIN_ID]) {
        remoteRaw = extRoot[PLUGIN_ID];
      }
    } catch (e) {}

    state = mergeStates(remoteRaw, localRaw);

    const cutoff = Date.now() - 90 * 24 * 3600 * 1000;
    for (const id of Object.keys(state.deletedBooks)) {
      if (Number(state.deletedBooks[id]) < cutoff) {
        delete state.deletedBooks[id];
      }
    }
  }

  function persistState(immediate) {
    const snapshot = cloneDeep(state);
    try {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (e) {}

    try {
      const extRoot = getExtSettingsRoot();
      if (extRoot) {
        extRoot[PLUGIN_ID] = snapshot;
      }
    } catch (e) {}

    const ctx = getCtx();
    const saveFns = [];
    if (immediate) {
      if (typeof ctx?.saveSettings === 'function') saveFns.push(() => ctx.saveSettings());
      if (typeof window.saveSettings === 'function') saveFns.push(() => window.saveSettings());
    }
    if (typeof ctx?.saveSettingsDebounced === 'function') saveFns.push(() => ctx.saveSettingsDebounced());
    if (typeof window.saveSettingsDebounced === 'function') saveFns.push(() => window.saveSettingsDebounced());

    for (const fn of saveFns) {
      try { fn(); } catch (e) {}
    }
  }

  // =========================================================================
  // 5. 智能分章与长文档切片
  // =========================================================================

  const CHAPTER_HEADING_RE = /^(?:第\s*[零〇一二三四五六七八九十百千万两0-9]+\s*[章节回卷集幕部篇](?:[\s　:：\-—·.,，、].*)?|(?:楔子|序章|序言|序幕|引子|前言|尾声|终章|后记|番外|外传)(?:[\s　:：\-—·.,，、].*)?|(?:Chapter|CHAPTER|Prologue|Epilogue)\s*[0-9IVXivx]+(?:[\s:：\-—.].*)?)$/;

  function sliceLongBlock(title, rawText, chunkTarget) {
    const rawLines = rawText.split('\n');
    const lines = [];
    const maxLineLen = Math.max(1200, Math.round(chunkTarget * 0.85));
    for (let i = 0; i < rawLines.length; i++) {
      const ln = rawLines[i];
      if (ln.length <= maxLineLen) {
        lines.push(ln);
      } else {
        let pos = 0;
        while (pos < ln.length) {
          let end = Math.min(ln.length, pos + maxLineLen);
          if (end < ln.length) {
            const slice = ln.slice(pos, end);
            const puncIdx = Math.max(
              slice.lastIndexOf('。'),
              slice.lastIndexOf('！'),
              slice.lastIndexOf('？'),
              slice.lastIndexOf('”'),
              slice.lastIndexOf('；')
            );
            if (puncIdx > Math.floor(maxLineLen * 0.45)) {
              end = pos + puncIdx + 1;
            }
          }
          lines.push(ln.slice(pos, end));
          pos = end;
        }
      }
    }

    const chunks = [];
    let buf = [];
    let len = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      buf.push(line);
      len += line.length + 1;
      if (len >= chunkTarget) {
        chunks.push(buf.join('\n').trim());
        buf = [];
        len = 0;
      }
    }
    if (buf.length > 0) {
      const tail = buf.join('\n').trim();
      if (tail) chunks.push(tail);
    }

    if (chunks.length <= 1) {
      return [{ title: title, content: rawText.trim() }];
    }

    return chunks.map((part, idx) => ({
      title: title ? (title + ' (' + (idx + 1) + '/' + chunks.length + ')') : ('第 ' + (idx + 1) + ' 节'),
      content: part,
    }));
  }

  function parseChapters(fullText) {
    const clean = String(fullText || '').trim();
    if (!clean) {
      return { chapters: [{ title: '正文', content: '', startChar: 0, length: 0 }], totalChars: 0 };
    }

    const lines = clean.split('\n');
    const rawChapters = [];
    let currentTitle = '';
    let currentLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const isHeading = trimmed.length > 0 && trimmed.length <= 48 && CHAPTER_HEADING_RE.test(trimmed);

      if (isHeading) {
        const body = currentLines.join('\n').trim();
        if (currentTitle || body.length >= 20) {
          rawChapters.push({ title: currentTitle || '序言', content: body });
        }
        currentTitle = trimmed;
        currentLines = [];
      } else {
        currentLines.push(line);
      }
    }

    const lastBody = currentLines.join('\n').trim();
    if (currentTitle || lastBody.length > 0) {
      rawChapters.push({ title: currentTitle || '', content: lastBody });
    }

    const finalChapters = [];
    const CHUNK_TARGET = 3000;
    const SPLIT_THRESHOLD = 4500;

    if (rawChapters.length === 1 && !rawChapters[0].title) {
      const parts = sliceLongBlock('', rawChapters[0].content, CHUNK_TARGET);
      for (const p of parts) finalChapters.push(p);
    } else {
      for (const ch of rawChapters) {
        if (ch.content.length > SPLIT_THRESHOLD) {
          const parts = sliceLongBlock(ch.title || '正文', ch.content, CHUNK_TARGET);
          for (const p of parts) finalChapters.push(p);
        } else {
          finalChapters.push({ title: ch.title || '正文', content: ch.content });
        }
      }
    }

    let cursor = 0;
    for (let i = 0; i < finalChapters.length; i++) {
      const len = Math.max(1, finalChapters[i].content.length);
      finalChapters[i].startChar = cursor;
      finalChapters[i].length = len;
      cursor += len;
    }

    return { chapters: finalChapters, totalChars: Math.max(1, cursor) };
  }

  // =========================================================================
  // 6. 外观自定义应用 + 浮窗位置/尺寸限位
  // =========================================================================

  function probeLiveHostTheme() {
    const fallback = {
      bg: '#121424',
      surface: '#161839',
      surface2: '#1c1e47',
      text: '#e6e2dc',
      accent: '#fbdbb3',
      border: '#32345e',
      headerPattern: 'none',
      headerPatternSize: 'auto',
    };

    try {
      const rootStyle = window.getComputedStyle(document.documentElement);
      const bodyStyle = document.body ? window.getComputedStyle(document.body) : null;

      // 优先从酒馆扩展折叠标题与顶部栏图标提取当前美化主题色（完美适配《寰宇独奏》等第三方美化）
      const drawerHeader =
        document.querySelector('#extensions_settings2 .inline-drawer-toggle.inline-drawer-header') ||
        document.querySelector('#extensions_settings .inline-drawer-toggle.inline-drawer-header') ||
        document.querySelector('.inline-drawer-toggle.inline-drawer-header');
      const topIcon =
        document.querySelector('#top-settings-holder .drawer-icon.closedIcon') ||
        document.querySelector('#top-settings-holder .drawer-icon');

      const stTint = rootStyle.getPropertyValue('--SmartThemeBlurTintColor').trim();
      const stBody = rootStyle.getPropertyValue('--SmartThemeBodyColor').trim();
      const stBorder = rootStyle.getPropertyValue('--SmartThemeBorderColor').trim();

      let bg = cssColorToHex(stTint, '');
      let surface = '';
      let surface2 = '';
      let accent = '';
      let border = cssColorToHex(stBorder, '');
      let headerPattern = 'none';
      let headerPatternSize = 'auto';

      if (drawerHeader) {
        const hs = window.getComputedStyle(drawerHeader);
        const hBg = cssColorToHex(hs.backgroundColor, '');
        const hColor = cssColorToHex(hs.color, '');
        const hBorder = cssColorToHex(hs.borderTopColor || hs.borderColor, '');
        if (hBg) surface = hBg;
        if (hColor) accent = hColor;
        if (hBorder) border = hBorder;
        if (hs.backgroundImage && hs.backgroundImage !== 'none' && hs.backgroundImage.indexOf('gradient') !== -1) {
          headerPattern = hs.backgroundImage;
          headerPatternSize = hs.backgroundSize || '25px 30px';
        }
      }

      if (!accent && topIcon) {
        const is = window.getComputedStyle(topIcon);
        accent = cssColorToHex(is.color, '');
      }

      const text = cssColorToHex(stBody || (bodyStyle ? bodyStyle.color : ''), fallback.text);

      if (!bg && surface) {
        const sRgb = hexToRgb(surface);
        const darker = shiftRgb(sRgb, isLightRgb(sRgb) ? 6 : -8);
        bg = '#' + [darker.r, darker.g, darker.b].map((n) => n.toString(16).padStart(2, '0')).join('');
      }
      if (!bg) bg = fallback.bg;
      if (!surface) {
        const bRgb = hexToRgb(bg);
        const shifted = shiftRgb(bRgb, isLightRgb(bRgb) ? -10 : 10);
        surface = '#' + [shifted.r, shifted.g, shifted.b].map((n) => n.toString(16).padStart(2, '0')).join('');
      }
      if (!surface2) {
        const sRgb = hexToRgb(surface);
        const shifted2 = shiftRgb(sRgb, isLightRgb(sRgb) ? -12 : 14);
        surface2 = '#' + [shifted2.r, shifted2.g, shifted2.b].map((n) => n.toString(16).padStart(2, '0')).join('');
      }
      if (!accent) accent = fallback.accent;
      if (!border) border = fallback.border;

      return { bg, surface, surface2, text, accent, border, headerPattern, headerPatternSize };
    } catch (e) {
      return fallback;
    }
  }

  function getActivePalette() {
    if (state.theme === 'auto') {
      return probeLiveHostTheme();
    }
    if (state.theme === 'custom') {
      return {
        bg: normalizeHex(state.customBg, THEME_PRESETS.dark.bg),
        text: normalizeHex(state.customText, THEME_PRESETS.dark.text),
        accent: normalizeHex(state.customAccent, THEME_PRESETS.dark.accent),
      };
    }
    return THEME_PRESETS[state.theme] || THEME_PRESETS.dark;
  }

  function applyAppearanceVars() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;

    const pal = getActivePalette();
    const bgRgb = hexToRgb(pal.bg);
    const textRgb = hexToRgb(pal.text);
    const accentRgb = hexToRgb(pal.accent);
    const lightBg = isLightRgb(bgRgb);

    const surfRgb = pal.surface ? hexToRgb(pal.surface) : shiftRgb(bgRgb, lightBg ? -10 : 10);
    const surf2Rgb = pal.surface2 ? hexToRgb(pal.surface2) : shiftRgb(bgRgb, lightBg ? -22 : 22);
    const borderCss = pal.border
      ? (function () {
          const br = hexToRgb(pal.border);
          return 'rgba(' + br.r + ', ' + br.g + ', ' + br.b + ', 0.85)';
        })()
      : (lightBg ? 'rgba(30, 36, 48, 0.14)' : 'rgba(255, 255, 255, 0.14)');

    const opacity = state.glassEnabled ? clamp(state.glassOpacity, 0.45, 0.98) : 1;
    const surfaceOpacity = state.glassEnabled ? clamp(opacity + 0.08, 0.55, 0.98) : 1;
    const blurPx = state.glassEnabled ? clamp(state.glassBlur, 0, 32) : 0;

    root.setAttribute('data-glass', state.glassEnabled ? 'on' : 'off');
    root.classList.toggle('tbc-mode-float', state.windowMode === 'float');
    root.classList.toggle('tbc-mode-modal', state.windowMode === 'modal');
    root.classList.toggle('tbc-collapsed', state.windowMode === 'float' && runtime.collapsed);

    root.style.setProperty('--tbc-bg-rgb', bgRgb.r + ', ' + bgRgb.g + ', ' + bgRgb.b);
    root.style.setProperty('--tbc-surface-rgb', surfRgb.r + ', ' + surfRgb.g + ', ' + surfRgb.b);
    root.style.setProperty('--tbc-surface2-rgb', surf2Rgb.r + ', ' + surf2Rgb.g + ', ' + surf2Rgb.b);
    root.style.setProperty('--tbc-opacity', String(opacity));
    root.style.setProperty('--tbc-surface-opacity', String(surfaceOpacity));
    root.style.setProperty('--tbc-blur', blurPx + 'px');
    root.style.setProperty('--tbc-radius', state.borderRadius + 'px');
    root.style.setProperty('--tbc-header-pattern', pal.headerPattern || 'none');
    root.style.setProperty('--tbc-header-pattern-size', pal.headerPatternSize || 'auto');

    root.style.setProperty('--tbc-text', pal.text);
    root.style.setProperty('--tbc-text-muted', 'rgba(' + textRgb.r + ', ' + textRgb.g + ', ' + textRgb.b + ', 0.65)');
    root.style.setProperty('--tbc-accent', pal.accent);
    root.style.setProperty('--tbc-accent-bg', 'rgba(' + accentRgb.r + ', ' + accentRgb.g + ', ' + accentRgb.b + ', 0.16)');
    root.style.setProperty('--tbc-border', borderCss);
    root.style.setProperty('--tbc-glass-highlight', lightBg ? 'rgba(255, 255, 255, 0.55)' : 'rgba(' + accentRgb.r + ', ' + accentRgb.g + ', ' + accentRgb.b + ', 0.16)');
    root.style.setProperty('--tbc-shadow', lightBg ? '0 18px 48px rgba(15, 23, 42, 0.22)' : '0 18px 54px rgba(0, 0, 0, 0.56)');

    root.style.setProperty('--tbc-font-size', state.fontSize + 'px');
    root.style.setProperty('--tbc-line-height', String(state.lineHeight));
    root.style.setProperty('--tbc-font-family', FONT_STACKS[state.fontFamily] || FONT_STACKS.sans);
    root.style.setProperty('--tbc-text-indent', state.textIndent ? '2em' : '0');
    root.style.setProperty('--tbc-bg-fit', state.bgFit === 'contain' ? 'contain' : 'cover');
    root.style.setProperty('--tbc-bg-dim', String(clamp(state.bgDim, 0, 0.85)));
    root.style.setProperty('--tbc-bg-blur', clamp(state.bgBlur, 0, 20) + 'px');

    updateBackgroundLayerUI();
    applyWindowGeometry();
  }

  function applyUrlToBgElement(el, urlStr) {
    if (!el) return;
    if (urlStr) {
      el.style.backgroundImage = 'url(' + JSON.stringify(urlStr) + ')';
    } else {
      el.style.backgroundImage = '';
    }
  }

  function updateBackgroundLayerUI() {
    const bodyEl = document.getElementById('tbc-body');
    const layerEl = document.getElementById('tbc-bg-layer');
    if (!bodyEl || !layerEl) return;

    const hasImg = Boolean(state.bgImageId && runtime.bgImageUrl);
    const shouldShow = hasImg && (runtime.view === 'shelf' || (runtime.view === 'reader' && state.applyBgToReader));

    applyUrlToBgElement(layerEl, hasImg ? runtime.bgImageUrl : '');
    layerEl.classList.toggle('tbc-bg-blurred', Number(state.bgBlur) > 0);
    bodyEl.classList.toggle('tbc-has-bg', shouldShow);
  }

  function revokeBgObjectUrl() {
    if (runtime.bgObjectUrl) {
      try { URL.revokeObjectURL(runtime.bgObjectUrl); } catch (e) {}
      runtime.bgObjectUrl = '';
    }
  }

  function dataUrlToRenderUrl(dataUrl) {
    if (!dataUrl) return '';
    try {
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof Blob !== 'undefined') {
        const parts = splitDataUrl(dataUrl);
        if (parts.base64) {
          const binStr = atob(parts.base64);
          const len = binStr.length;
          const bytes = new Uint8Array(len);
          for (let i = 0; i < len; i++) {
            bytes[i] = binStr.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: parts.mime || 'image/png' });
          const objUrl = URL.createObjectURL(blob);
          revokeBgObjectUrl();
          runtime.bgObjectUrl = objUrl;
          return objUrl;
        }
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] dataUrlToRenderUrl fallback to dataUrl:', e);
    }
    return dataUrl;
  }

  function beginInteraction() {
    if (runtime.interactingTimer) {
      clearTimeout(runtime.interactingTimer);
      runtime.interactingTimer = null;
    }
    const root = document.getElementById(ROOT_ID);
    if (root && !root.classList.contains('tbc-interacting')) {
      root.classList.add('tbc-interacting');
    }
  }

  function endInteractionSoon(delayMs) {
    if (runtime.interactingTimer) {
      clearTimeout(runtime.interactingTimer);
    }
    runtime.interactingTimer = setTimeout(() => {
      runtime.interactingTimer = null;
      const root = document.getElementById(ROOT_ID);
      if (root) {
        root.classList.remove('tbc-interacting');
      }
    }, delayMs || 240);
  }

  async function ensureBgImageLoaded() {
    if (!state.bgImageId) {
      revokeBgObjectUrl();
      runtime.bgImageUrl = '';
      runtime.bgImageLoadedId = '';
      updateBackgroundLayerUI();
      if (runtime.customWinOpen) renderCustomWindow();
      return;
    }

    if (runtime.bgImageLoadedId === state.bgImageId && runtime.bgImageUrl) {
      updateBackgroundLayerUI();
      return;
    }

    if (runtime.bgImageLoading) return;
    runtime.bgImageLoading = true;
    const targetId = state.bgImageId;
    try {
      let dataUrl = await idbGet(BG_IDB_PREFIX + targetId);
      if (!dataUrl && state.bgImageServerPath) {
        dataUrl = await fetchImageDataUrlFromServer(state.bgImageServerPath);
        if (dataUrl) {
          await idbPut(BG_IDB_PREFIX + targetId, dataUrl);
        }
      }
      if (state.bgImageId === targetId) {
        if (dataUrl) {
          runtime.bgImageUrl = dataUrlToRenderUrl(dataUrl);
          runtime.bgImageLoadedId = targetId;
        } else {
          revokeBgObjectUrl();
          runtime.bgImageUrl = '';
          runtime.bgImageLoadedId = '';
        }
        updateBackgroundLayerUI();
        if (runtime.customWinOpen) renderCustomWindow();
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] ensureBgImageLoaded failed:', e);
    } finally {
      runtime.bgImageLoading = false;
    }
  }

  function getTopBarBottomOffset() {
    try {
      const topBar = document.getElementById('top-settings-holder') || document.getElementById('top-bar');
      if (topBar) {
        const r = topBar.getBoundingClientRect();
        if (r && r.bottom > 0 && r.bottom < 120) {
          return Math.round(r.bottom + 8);
        }
      }
    } catch (e) {}
    return 52;
  }

  function getViewportSize() {
    const vw = Math.round((window.visualViewport && window.visualViewport.width) || window.innerWidth || document.documentElement.clientWidth || 1024);
    const vh = Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight || document.documentElement.clientHeight || 768);
    return { vw, vh };
  }

  function evenFloor(v) {
    const n = Math.floor(Number(v) || 0);
    return n - (n % 2);
  }

  function getDefaultFloatRect() {
    const { vw, vh } = getViewportSize();
    const topSafe = evenFloor(getTopBarBottomOffset());
    const isMobile = vw <= 768;
    const w = evenFloor(isMobile ? vw * 0.94 : clamp(vw * 0.36, 380, 520));
    const h = evenFloor(isMobile ? (vh - topSafe) * 0.82 : clamp((vh - topSafe) * 0.76, 460, 680));
    const x = evenFloor(isMobile ? (vw - w) / 2 : Math.max(16, vw - w - 24));
    const y = evenFloor(isMobile ? topSafe : clamp((vh - h) / 2, topSafe, Math.max(topSafe, vh - h - 18)));
    return { x, y, w, h };
  }

  function clampFloatRect(rect) {
    const { vw, vh } = getViewportSize();
    const isMobile = vw <= 768;
    const minW = evenFloor(isMobile ? Math.min(320, Math.max(260, vw * 0.8)) : Math.min(300, Math.max(240, vw - 16)));
    const minH = evenFloor(isMobile ? Math.min(420, Math.max(300, vh * 0.56)) : Math.min(320, Math.max(240, vh - 80)));
    const maxW = evenFloor(Math.max(minW, vw - 12));
    const maxH = evenFloor(Math.max(minH, vh - 20));

    const w = evenFloor(clamp(rect.w, minW, maxW));
    const h = evenFloor(clamp(rect.h, minH, maxH));
    const x = evenFloor(clamp(rect.x, 6, Math.max(6, vw - w - 6)));
    const y = evenFloor(clamp(rect.y, 6, Math.max(6, vh - (runtime.collapsed ? 56 : h) - 6)));
    return { x, y, w, h };
  }

  function applyWindowGeometry() {
    const modal = document.getElementById('tbc-modal');
    if (!modal) return;

    const { vw, vh } = getViewportSize();
    const isMobile = vw <= 768;

    modal.style.transform = '';
    modal.style.willChange = '';

    if (state.windowMode === 'float') {
      const base = state.floatRect || getDefaultFloatRect();
      const rect = clampFloatRect(base);
      state.floatRect = rect;
      modal.style.left = rect.x + 'px';
      modal.style.top = rect.y + 'px';
      modal.style.width = rect.w + 'px';
      modal.style.height = runtime.collapsed ? 'auto' : (rect.h + 'px');
    } else {
      const mw = evenFloor(isMobile ? Math.max(280, vw - 12) : Math.min(760, Math.max(320, vw - 32)));
      const mh = evenFloor(isMobile ? Math.max(320, vh - 24) : Math.min(840, Math.max(360, vh * 0.88)));
      modal.style.left = '';
      modal.style.top = '';
      modal.style.width = mw + 'px';
      modal.style.height = mh + 'px';
    }
  }

  function applyCustomDialogGeometry() {
    const dialog = document.getElementById('tbc-custom-dialog');
    if (!dialog) return;
    const { vw, vh } = getViewportSize();
    const offsetTop = Math.round((window.visualViewport && window.visualViewport.offsetTop) || 0);
    const offsetLeft = Math.round((window.visualViewport && window.visualViewport.offsetLeft) || 0);
    const isMobile = vw <= 768;

    const w = isMobile ? Math.max(280, vw - 16) : Math.min(440, Math.max(320, vw - 32));
    const maxH = isMobile ? Math.max(280, vh - 24) : Math.min(720, Math.max(360, vh - 40));
    const left = offsetLeft + Math.max(8, Math.round((vw - w) / 2));

    dialog.style.width = w + 'px';
    dialog.style.maxHeight = maxH + 'px';
    dialog.style.left = left + 'px';

    // 先贴近顶部安全位置，再按实际渲染高度在可视区域内居中且绝不小于安全顶边距
    const actualH = Math.min(maxH, dialog.offsetHeight || maxH);
    const top = offsetTop + Math.max(12, Math.round((vh - actualH) / 2));
    dialog.style.top = top + 'px';
  }

  // =========================================================================
  // 7. DOM 挂载：弹窗根容器 + 顶部栏与 QR助手 双入口 + 斜杠命令
  // =========================================================================

  function mountModalRoot() {
    if (document.getElementById(ROOT_ID)) return;
    const root = document.createElement('div');
    root.id = ROOT_ID;
    root.innerHTML = [
      '<div class="tbc-backdrop" data-tbc-action="backdrop"></div>',
      '<div class="tbc-modal" id="tbc-modal" role="dialog" aria-label="茶歇角小说书架">',
      '  <div class="tbc-header" id="tbc-header"></div>',
      '  <div class="tbc-reply-banner" id="tbc-reply-banner">',
      '    <div class="tbc-reply-info" data-tbc-action="close-modal">',
      '      <span class="tbc-reply-dot"></span>',
      '      <span>AI 回复已完成</span>',
      '    </div>',
      '    <div class="tbc-reply-actions">',
      '      <button type="button" class="tbc-reply-go" data-tbc-action="close-modal">收起看回复</button>',
      '      <button type="button" class="tbc-reply-dismiss" data-tbc-action="dismiss-reply" title="忽略提示">' + ICONS.close + '</button>',
      '    </div>',
      '  </div>',
      '  <div class="tbc-body" id="tbc-body">',
      '    <div class="tbc-bg-layer" id="tbc-bg-layer" aria-hidden="true"></div>',
      '    <div class="tbc-bg-scrim" id="tbc-bg-scrim" aria-hidden="true"></div>',
      '    <div class="tbc-shelf-view" id="tbc-shelf-view"></div>',
      '    <div class="tbc-reader-view" id="tbc-reader-view" style="display:none">',
      '      <div class="tbc-reader-scroll" id="tbc-reader-scroll"></div>',
      '      <div class="tbc-reader-footer" id="tbc-reader-footer"></div>',
      '    </div>',
      '    <div class="tbc-drawer-mask" id="tbc-drawer-mask" data-tbc-action="close-overlays"></div>',
      '    <aside class="tbc-toc-drawer" id="tbc-toc-drawer" aria-label="章节目录">',
      '      <div class="tbc-drawer-head">',
      '        <span>章节目录</span>',
      '        <button type="button" class="tbc-icon-btn" data-tbc-action="close-overlays" title="关闭目录">' + ICONS.close + '</button>',
      '      </div>',
      '      <div class="tbc-toc-search-wrap">',
      '        <input type="text" id="tbc-toc-search" class="tbc-toc-search" placeholder="搜索章节名称..." />',
      '      </div>',
      '      <div class="tbc-toc-list" id="tbc-toc-list"></div>',
      '    </aside>',
      '    <div class="tbc-settings-panel" id="tbc-settings-panel"></div>',
      '  </div>',
      '  <div class="tbc-resize-handle" id="tbc-resize-handle" title="拖拽调整浮窗大小">' + ICONS.resize + '</div>',
      '</div>',
      '<div class="tbc-custom-overlay" id="tbc-custom-overlay" role="dialog" aria-modal="true" aria-label="外观与背景自定义">',
      '  <div class="tbc-custom-backdrop" data-tbc-action="close-custom-win"></div>',
      '  <div class="tbc-custom-dialog" id="tbc-custom-dialog"></div>',
      '</div>',
      '<div class="tbc-toast" id="tbc-toast"></div>',
      '<input type="file" id="tbc-file-input" class="tbc-file-input" accept=".txt,text/plain" multiple />',
      '<input type="file" id="tbc-bg-file-input" class="tbc-file-input" accept="image/*" />',
    ].join('\n');

    document.body.appendChild(root);
    applyAppearanceVars();
    bindModalEvents(root);
    bindFloatDragAndResize();
  }

  function syncTopbarActiveState() {
    const icon = document.getElementById(TOPBAR_BTN_ID);
    if (!icon) return;
    const active = Boolean(runtime.isOpen && !runtime.collapsed);
    icon.classList.toggle('openIcon', active);
    icon.classList.toggle('closedIcon', !active);
  }

  function removeTopbarButton() {
    const drawer = document.getElementById(TOPBAR_DRAWER_ID);
    if (drawer && drawer.parentNode) drawer.parentNode.removeChild(drawer);
    const el = document.getElementById(TOPBAR_BTN_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function mountTopbarButton() {
    removeTopbarButton();
    if (!state.showInTopbar) return false;

    const topHolder =
      document.getElementById('top-settings-holder') ||
      document.getElementById('top-bar') ||
      document.getElementById('leftSendForm') ||
      document.getElementById('rightSendForm');
    if (!topHolder) return false;

    // 严格复用酒馆原生顶部栏结构：.drawer > .drawer-toggle > .drawer-icon.closedIcon.interactable
    const drawer = document.createElement('div');
    drawer.id = TOPBAR_DRAWER_ID;
    drawer.className = 'drawer';

    const toggle = document.createElement('div');
    toggle.className = 'drawer-toggle';

    const icon = document.createElement('div');
    icon.id = TOPBAR_BTN_ID;
    icon.className = 'drawer-icon closedIcon interactable';
    icon.title = '茶歇角 · 浮窗小说书架';
    icon.setAttribute('role', 'button');
    icon.setAttribute('tabindex', '0');
    icon.setAttribute('aria-label', '打开或收起茶歇角小说书架');
    icon.innerHTML = ICONS.book;

    const onTrigger = (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleModal();
    };
    toggle.addEventListener('click', onTrigger);
    icon.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') onTrigger(e);
    });

    toggle.appendChild(icon);
    drawer.appendChild(toggle);
    topHolder.appendChild(drawer);
    syncTopbarActiveState();
    return true;
  }

  function removeQrAssistantButton() {
    const btn = document.getElementById(QRA_BTN_ID);
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    const host = document.getElementById(QRA_HOST_ID);
    if (host && host.parentNode) host.parentNode.removeChild(host);
    try {
      if (Array.isArray(window.qrAssistantExtensionApi)) {
        for (let i = window.qrAssistantExtensionApi.length - 1; i >= 0; i--) {
          if (window.qrAssistantExtensionApi[i] && window.qrAssistantExtensionApi[i].dom_id === QRA_BTN_ID) {
            window.qrAssistantExtensionApi.splice(i, 1);
          }
        }
      }
    } catch (e) {}
  }

  function ensureQrAssistantDomButton() {
    if (!document.body) return null;
    let btn = document.getElementById(QRA_BTN_ID);
    if (btn) return btn;

    let host = document.getElementById(QRA_HOST_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = QRA_HOST_ID;
      host.className = 'tbc-qra-host';
      document.body.appendChild(host);
    }

    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = QRA_BTN_ID;
    btn.className = 'tbc-qra-btn menu_button interactable';
    btn.title = PLUGIN_NAME;
    btn.setAttribute('aria-label', '打开或收起茶歇角小说书架');
    btn.innerHTML = ICONS.book + '<span>' + PLUGIN_NAME + '</span>';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleModal();
    });

    host.appendChild(btn);
    return btn;
  }

  function registerQrAssistantApi() {
    if (!state.showInQrAssistant) {
      removeQrAssistantButton();
      return false;
    }

    // 先确保被捕获的 DOM 元素已存在，再向 window.qrAssistantExtensionApi 注册
    ensureQrAssistantDomButton();

    try {
      if (!window.qrAssistantExtensionApi) {
        window.qrAssistantExtensionApi = [];
      }
      const exists = Array.isArray(window.qrAssistantExtensionApi) &&
        window.qrAssistantExtensionApi.some((item) => item && item.dom_id === QRA_BTN_ID);
      if (!exists) {
        window.qrAssistantExtensionApi.push({
          dom_id: QRA_BTN_ID,
          group_name: PLUGIN_NAME,
          button_name: PLUGIN_NAME,
        });
      }
      return true;
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] registerQrAssistantApi failed:', e);
      return false;
    }
  }

  function mountEntryButtons() {
    mountTopbarButton();
    registerQrAssistantApi();
  }

  // 注册 /tbc 斜杠命令，方便用户也可在 Quick Reply 编辑器里自定义绑定
  function registerSlashCommandSafe() {
    if (runtime.slashRegistered) return;
    try {
      const ctx = getCtx();
      if (ctx?.SlashCommandParser && ctx?.SlashCommand && typeof ctx.SlashCommandParser.addCommandObject === 'function') {
        ctx.SlashCommandParser.addCommandObject(ctx.SlashCommand.fromProps({
          name: 'tbc',
          callback: () => {
            toggleModal();
            return '';
          },
          aliases: ['tea', 'chaxie'],
          helpString: '打开或收起「茶歇角」浮窗小说书架',
          returns: '',
        }));
        runtime.slashRegistered = true;
      } else if (typeof ctx?.registerSlashCommand === 'function') {
        ctx.registerSlashCommand('tbc', () => {
          toggleModal();
          return '';
        }, ['tea'], '打开或收起「茶歇角」浮窗小说书架', true, true);
        runtime.slashRegistered = true;
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] slash command registration skipped:', e);
    }
  }

  function mountExtensionsSettingsPanel() {
    if (document.getElementById(EXT_PANEL_ID)) return;
    const container =
      document.getElementById('extensions_settings2') ||
      document.getElementById('extensions_settings');
    if (!container) return;

    // 严格复用酒馆标准扩展折叠抽屉结构 (.inline-drawer)，与其它扩展模块完全保持同一美化风格
    const panel = document.createElement('div');
    panel.id = EXT_PANEL_ID;
    panel.className = 'inline-drawer';
    panel.innerHTML = [
      '<div class="inline-drawer-toggle inline-drawer-header">',
      '  <b class="tbc-ext-header-title">' + PLUGIN_NAME + '<span class="tbc-ext-ver">v' + PLUGIN_VERSION + '</span></b>',
      '  <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>',
      '</div>',
      '<div class="inline-drawer-content tbc-ext-content" style="display:none;">',
      '  <div class="tbc-ext-checks">',
      '    <label class="checkbox_label tbc-ext-check"><input type="checkbox" id="tbc-ext-chk-topbar" /><span>显示在顶部状态栏</span></label>',
      '    <label class="checkbox_label tbc-ext-check"><input type="checkbox" id="tbc-ext-chk-qra" /><span>显示在 QR助手 中</span></label>',
      '  </div>',
      '  <div class="tbc-ext-row">',
      '    <span class="tbc-ext-label">窗口形态</span>',
      '    <select id="tbc-ext-mode-select" class="text_pole" style="width:auto;min-width:128px;margin:0;">',
      '      <option value="float">浮窗模式（推荐）</option>',
      '      <option value="modal">居中大窗</option>',
      '    </select>',
      '  </div>',
      '  <div class="tbc-ext-actions">',
      '    <div id="tbc-ext-open-btn" class="menu_button menu_button_icon interactable" role="button" tabindex="0">打开小说书架</div>',
      '    <div id="tbc-ext-custom-btn" class="menu_button menu_button_icon interactable" role="button" tabindex="0">外观与背景自定义</div>',
      '    <div id="tbc-ext-reset-pos-btn" class="menu_button menu_button_icon interactable" role="button" tabindex="0">重置浮窗位置</div>',
      '    <div id="tbc-ext-reset-btn" class="menu_button menu_button_icon interactable" role="button" tabindex="0">恢复默认外观</div>',
      '  </div>',
      '  <div class="tbc-ext-tip">已接入 QR助手第三方 API（分组「茶歇角」），也支持指令 <code>/tbc</code> 直接呼出。</div>',
      '</div>',
    ].join('\n');

    container.appendChild(panel);

    // 兜底折叠逻辑：若酒馆原生已通过全局委托展开/收起，则不重复触发；若未接管则自动展开/收起
    const toggleEl = panel.querySelector('.inline-drawer-toggle');
    const iconEl = panel.querySelector('.inline-drawer-icon');
    const contentEl = panel.querySelector('.inline-drawer-content');
    if (toggleEl && iconEl && contentEl) {
      let hadDownBeforeClick = true;
      toggleEl.addEventListener('pointerdown', () => {
        hadDownBeforeClick = iconEl.classList.contains('down');
      });
      toggleEl.addEventListener('click', () => {
        setTimeout(() => {
          if (iconEl.classList.contains('down') === hadDownBeforeClick) {
            const willOpen = hadDownBeforeClick;
            iconEl.classList.toggle('down', !willOpen);
            iconEl.classList.toggle('up', willOpen);
            iconEl.classList.toggle('fa-circle-chevron-down', !willOpen);
            iconEl.classList.toggle('fa-circle-chevron-up', willOpen);
            contentEl.style.display = willOpen ? 'block' : 'none';
          }
        }, 60);
      });
    }

    syncExtSettingsUI();

    document.getElementById('tbc-ext-chk-topbar')?.addEventListener('change', (e) => {
      setEntryVisibility('topbar', Boolean(e.target.checked));
    });
    document.getElementById('tbc-ext-chk-qra')?.addEventListener('change', (e) => {
      setEntryVisibility('qra', Boolean(e.target.checked));
    });
    document.getElementById('tbc-ext-mode-select')?.addEventListener('change', (e) => {
      setWindowMode(e.target.value === 'modal' ? 'modal' : 'float');
    });
    document.getElementById('tbc-ext-open-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
    document.getElementById('tbc-ext-custom-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      openCustomWindow();
    });
    document.getElementById('tbc-ext-reset-pos-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      resetFloatGeometry();
    });
    document.getElementById('tbc-ext-reset-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      resetAppearanceDefaults();
    });
  }

  function syncExtSettingsUI() {
    const chkTop = document.getElementById('tbc-ext-chk-topbar');
    const chkQra = document.getElementById('tbc-ext-chk-qra');
    const modeSel = document.getElementById('tbc-ext-mode-select');
    if (chkTop) chkTop.checked = Boolean(state.showInTopbar);
    if (chkQra) chkQra.checked = Boolean(state.showInQrAssistant);
    if (modeSel) modeSel.value = state.windowMode;
  }

  // =========================================================================
  // 8. 浮窗拖拽移动 & 右下角调整大小
  // =========================================================================

  function bindFloatDragAndResize() {
    const modal = document.getElementById('tbc-modal');
    const header = document.getElementById('tbc-header');
    const resizeHandle = document.getElementById('tbc-resize-handle');
    if (!modal || !header || !resizeHandle) return;

    header.addEventListener('pointerdown', (e) => {
      if (state.windowMode !== 'float') return;
      if (e.button !== undefined && e.button !== 0) return;
      // 点在按钮上时不触发拖动
      if (e.target && typeof e.target.closest === 'function' && e.target.closest('button, input, select, [data-tbc-action]')) {
        return;
      }
      const rect = modal.getBoundingClientRect();
      runtime.dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origX: Math.round(rect.left),
        origY: Math.round(rect.top),
        lastX: Math.round(rect.left),
        lastY: Math.round(rect.top),
        moved: false,
      };
      header.classList.add('tbc-dragging');
      try { header.setPointerCapture(e.pointerId); } catch (err) {}
    });

    header.addEventListener('pointermove', (e) => {
      const ds = runtime.dragState;
      if (!ds || ds.pointerId !== e.pointerId) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (!ds.moved && Math.hypot(dx, dy) <= 4) return;
      if (!ds.moved) {
        ds.moved = true;
        beginInteraction();
        modal.style.willChange = 'transform';
      }

      const base = state.floatRect || getDefaultFloatRect();
      const next = clampFloatRect({
        x: ds.origX + dx,
        y: ds.origY + dy,
        w: base.w,
        h: base.h,
      });
      ds.lastX = next.x;
      ds.lastY = next.y;
      const tx = next.x - ds.origX;
      const ty = next.y - ds.origY;
      modal.style.transform = 'translate3d(' + tx + 'px, ' + ty + 'px, 0)';
    });

    const endDrag = (e) => {
      const ds = runtime.dragState;
      if (!ds) return;
      if (e && e.pointerId !== undefined && ds.pointerId !== e.pointerId) return;
      const moved = ds.moved;
      const finalX = ds.lastX;
      const finalY = ds.lastY;
      runtime.dragState = null;
      header.classList.remove('tbc-dragging');
      try { if (e && e.pointerId !== undefined) header.releasePointerCapture(e.pointerId); } catch (err) {}
      if (moved) {
        const base = state.floatRect || getDefaultFloatRect();
        state.floatRect = clampFloatRect({
          x: finalX,
          y: finalY,
          w: base.w,
          h: base.h,
        });
        modal.style.transform = '';
        modal.style.willChange = '';
        modal.style.left = state.floatRect.x + 'px';
        modal.style.top = state.floatRect.y + 'px';
        endInteractionSoon(180);
        persistState(false);
      }
    };
    header.addEventListener('pointerup', endDrag);
    header.addEventListener('pointercancel', endDrag);

    // 右下角拖拽调大小
    resizeHandle.addEventListener('pointerdown', (e) => {
      if (state.windowMode !== 'float' || runtime.collapsed) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = modal.getBoundingClientRect();
      runtime.resizeState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        origX: Math.round(rect.left),
        origY: Math.round(rect.top),
        origW: Math.round(rect.width),
        origH: Math.round(rect.height),
      };
      beginInteraction();
      try { resizeHandle.setPointerCapture(e.pointerId); } catch (err) {}
    });

    resizeHandle.addEventListener('pointermove', (e) => {
      if (!runtime.resizeState || runtime.resizeState.pointerId !== e.pointerId) return;
      const dx = e.clientX - runtime.resizeState.startX;
      const dy = e.clientY - runtime.resizeState.startY;
      const next = clampFloatRect({
        x: runtime.resizeState.origX,
        y: runtime.resizeState.origY,
        w: runtime.resizeState.origW + dx,
        h: runtime.resizeState.origH + dy,
      });
      state.floatRect = next;
      modal.style.width = next.w + 'px';
      modal.style.height = next.h + 'px';
    });

    const endResize = (e) => {
      if (!runtime.resizeState) return;
      if (e && e.pointerId !== undefined && runtime.resizeState.pointerId !== e.pointerId) return;
      runtime.resizeState = null;
      try { if (e && e.pointerId !== undefined) resizeHandle.releasePointerCapture(e.pointerId); } catch (err) {}
      endInteractionSoon(180);
      schedulePagedRelayout();
      persistState(false);
    };
    resizeHandle.addEventListener('pointerup', endResize);
    resizeHandle.addEventListener('pointercancel', endResize);

    const onViewportChange = () => {
      if (runtime.isOpen) {
        applyWindowGeometry();
      }
      if (runtime.customWinOpen) {
        applyCustomDialogGeometry();
      }
      if (runtime.isOpen && runtime.view === 'reader' && state.readMode === 'page') {
        schedulePagedRelayout();
      }
    };
    window.addEventListener('resize', onViewportChange);
    if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
      window.visualViewport.addEventListener('resize', onViewportChange);
    }
  }

  // =========================================================================
  // 9. 弹窗渲染逻辑（书架 / 阅读 / 目录 / 外观自定义设置）
  // =========================================================================

  function showToast(msg, durationMs) {
    const el = document.getElementById('tbc-toast');
    if (!el) return;
    el.textContent = String(msg || '');
    el.classList.add('tbc-show');
    if (runtime.toastTimer) clearTimeout(runtime.toastTimer);
    runtime.toastTimer = setTimeout(() => {
      el.classList.remove('tbc-show');
    }, durationMs || 2400);
  }

  function updateReplyBannerUI() {
    const banner = document.getElementById('tbc-reply-banner');
    if (!banner) return;
    if (runtime.isOpen && runtime.replyReady) {
      banner.classList.add('tbc-show');
    } else {
      banner.classList.remove('tbc-show');
    }
  }

  function renderHeader() {
    const header = document.getElementById('tbc-header');
    if (!header) return;

    const isFloat = state.windowMode === 'float';
    const gripHtml = isFloat ? '<span class="tbc-drag-grip" title="按住此处拖动浮窗">' + ICONS.grip + '</span>' : '';
    const collapseBtnHtml = isFloat
      ? '<button type="button" class="tbc-icon-btn" data-tbc-action="toggle-collapse" title="' + (runtime.collapsed ? '展开浮窗' : '折叠成标题条') + '">' + (runtime.collapsed ? ICONS.expand : ICONS.collapse) + '</button>'
      : '';
    const modeBtnHtml = '<button type="button" class="tbc-icon-btn" data-tbc-action="toggle-window-mode" title="' + (isFloat ? '切换为居中大窗' : '切换为浮窗模式') + '">' + (isFloat ? ICONS.winModal : ICONS.winFloat) + '</button>';

    if (runtime.view === 'shelf') {
      header.innerHTML = [
        '<div class="tbc-header-left">',
        '  ' + gripHtml,
        '  <span class="tbc-brand">' + ICONS.book + '<span>' + PLUGIN_NAME + '</span></span>',
        '</div>',
        '<div class="tbc-header-right">',
        '  <button type="button" class="tbc-primary-btn" data-tbc-action="trigger-upload">' + ICONS.upload + '<span>上传</span></button>',
        '  ' + collapseBtnHtml,
        '  ' + modeBtnHtml,
        '  <button type="button" class="tbc-icon-btn' + (runtime.settingsOpen ? ' tbc-active' : '') + '" data-tbc-action="toggle-settings" title="外观与入口设置">' + ICONS.settings + '</button>',
        '  <button type="button" class="tbc-icon-btn" data-tbc-action="close-modal" title="收起">' + ICONS.close + '</button>',
        '</div>',
      ].join('');
    } else {
      const book = state.books.find((b) => b.id === runtime.currentBookId);
      const title = book ? book.title : '阅读中';
      header.innerHTML = [
        '<div class="tbc-header-left">',
        '  ' + gripHtml,
        '  <button type="button" class="tbc-icon-btn" data-tbc-action="back-shelf" title="返回书架">' + ICONS.back + '</button>',
        '  <span class="tbc-header-title" title="' + escapeHtml(title) + '">' + escapeHtml(title) + '</span>',
        '</div>',
        '<div class="tbc-header-right">',
        '  <button type="button" class="tbc-icon-btn' + (runtime.tocOpen ? ' tbc-active' : '') + '" data-tbc-action="toggle-toc" title="章节目录">' + ICONS.toc + '</button>',
        '  ' + collapseBtnHtml,
        '  <button type="button" class="tbc-icon-btn' + (runtime.settingsOpen ? ' tbc-active' : '') + '" data-tbc-action="toggle-settings" title="外观与阅读设置">' + ICONS.settings + '</button>',
        '  <button type="button" class="tbc-icon-btn" data-tbc-action="close-modal" title="收起">' + ICONS.close + '</button>',
        '</div>',
      ].join('');
    }
  }

  function renderShelfView() {
    const shelfEl = document.getElementById('tbc-shelf-view');
    const readerEl = document.getElementById('tbc-reader-view');
    if (!shelfEl || !readerEl) return;

    shelfEl.style.display = '';
    readerEl.style.display = 'none';
    updateBackgroundLayerUI();
    renderHeader();

    const books = state.books.slice().sort(
      (a, b) => (Number(b.lastReadAt || b.addedAt) || 0) - (Number(a.lastReadAt || a.addedAt) || 0)
    );

    if (books.length === 0) {
      shelfEl.innerHTML = [
        '<div class="tbc-empty">',
        '  ' + ICONS.book,
        '  <div class="tbc-empty-title">书架还是空的</div>',
        '  <div class="tbc-empty-desc">上传本地 .txt 小说后，在等待 AI 回复的空档里随时点开浮窗阅读；手机和电脑访问同一酒馆网址可自动同步。</div>',
        '  <button type="button" class="tbc-primary-btn" data-tbc-action="trigger-upload">' + ICONS.upload + '<span>选择 .txt 小说</span></button>',
        '</div>',
        '<div class="tbc-shelf-footer">',
        '  <span>' + PLUGIN_NAME + ' · 浮窗毛玻璃纯净阅读</span>',
        '  <span>v' + PLUGIN_VERSION + '</span>',
        '</div>',
      ].join('');
      return;
    }

    const lastBook = books.find((b) => b.id === state.lastOpenBookId) || books[0];
    const continueHtml = lastBook ? [
      '<div class="tbc-continue-card" data-tbc-action="open-book" data-book-id="' + escapeHtml(lastBook.id) + '">',
      '  <div class="tbc-continue-left">',
      '    <div class="tbc-continue-tag">一键续读 · 已读 ' + clamp(Math.round(Number(lastBook.percent) || 0), 0, 100) + '%</div>',
      '    <div class="tbc-continue-title">' + escapeHtml(lastBook.title) + '</div>',
      lastBook.chapterTitle ? ('    <div class="tbc-continue-sub">' + escapeHtml(lastBook.chapterTitle) + '</div>') : '',
      '  </div>',
      '  <span class="tbc-primary-btn">继续看</span>',
      '</div>',
    ].join('') : '';

    const cards = books.map((b) => {
      const pct = clamp(Math.round(Number(b.percent) || 0), 0, 100);
      const synced = Boolean(b.serverPath);
      const badgeHtml = synced
        ? '<span class="tbc-badge tbc-badge-sync">跨设备已同步</span>'
        : '<span class="tbc-badge tbc-badge-local">仅本机缓存</span>';
      const syncBtnHtml = synced
        ? ''
        : '<button type="button" class="tbc-icon-btn" data-tbc-action="retry-sync" data-book-id="' + escapeHtml(b.id) + '" title="重新同步到酒馆服务端">' + ICONS.sync + '</button>';

      return [
        '<div class="tbc-book-card">',
        '  <div class="tbc-book-main" data-tbc-action="open-book" data-book-id="' + escapeHtml(b.id) + '">',
        '    <div class="tbc-book-title-row">',
        '      <span class="tbc-book-title">' + escapeHtml(b.title) + '</span>',
        '      ' + badgeHtml,
        '    </div>',
        '    <div class="tbc-book-meta">',
        '      <span>已读 ' + pct + '%</span>',
        b.chapterTitle ? ('      <span class="tbc-book-chapter">' + escapeHtml(b.chapterTitle) + '</span>') : '',
        b.charCount ? ('      <span>' + escapeHtml(formatCharCount(b.charCount)) + '</span>') : '',
        '      <span>' + escapeHtml(formatTime(b.lastReadAt || b.addedAt)) + '</span>',
        '    </div>',
        '    <div class="tbc-book-bar"><div class="tbc-book-bar-fill" style="width:' + pct + '%"></div></div>',
        '  </div>',
        '  <div class="tbc-book-ops">',
        '    ' + syncBtnHtml,
        '    <button type="button" class="tbc-icon-btn tbc-danger-btn" data-tbc-action="delete-book" data-book-id="' + escapeHtml(b.id) + '" title="从书架移除">' + ICONS.trash + '</button>',
        '  </div>',
        '</div>',
      ].join('');
    }).join('');

    shelfEl.innerHTML = [
      continueHtml,
      '<div class="tbc-shelf-toolbar">',
      '  <span class="tbc-shelf-hint">共 ' + books.length + ' 本小说 · 拖动顶栏可移位，拖右下角可调大小</span>',
      '</div>',
      '<div class="tbc-book-list">' + cards + '</div>',
      '<div class="tbc-shelf-footer">',
      '  <span>' + PLUGIN_NAME + ' · 浮窗毛玻璃纯净阅读</span>',
      '  <span>v' + PLUGIN_VERSION + '</span>',
      '</div>',
    ].join('');
  }

  function renderSettingsPanel() {
    const panel = document.getElementById('tbc-settings-panel');
    if (!panel) return;

    const pal = getActivePalette();
    const opacityPct = Math.round(state.glassOpacity * 100);

    panel.innerHTML = [
      '<div class="tbc-setting-group-title">窗口与毛玻璃</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">窗口形态</span>',
      '  <div class="tbc-seg-group">',
      '    <button type="button" class="tbc-seg-btn' + (state.windowMode === 'float' ? ' tbc-active' : '') + '" data-tbc-action="set-window-mode" data-mode="float">浮窗</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.windowMode === 'modal' ? ' tbc-active' : '') + '" data-tbc-action="set-window-mode" data-mode="modal">居中大窗</button>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">毛玻璃效果</span>',
      '  <button type="button" class="tbc-switch' + (state.glassEnabled ? ' tbc-on' : '') + '" data-tbc-action="toggle-glass" aria-label="切换毛玻璃效果"><span class="tbc-switch-thumb"></span></button>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">不透明度</span>',
      '  <div class="tbc-range-wrap">',
      '    <input type="range" class="tbc-range" min="45" max="98" step="1" value="' + opacityPct + '" data-tbc-input="glass-opacity" />',
      '    <span class="tbc-range-val" id="tbc-val-opacity">' + opacityPct + '%</span>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">模糊强度</span>',
      '  <div class="tbc-range-wrap">',
      '    <input type="range" class="tbc-range" min="0" max="32" step="1" value="' + state.glassBlur + '" data-tbc-input="glass-blur" />',
      '    <span class="tbc-range-val" id="tbc-val-blur">' + state.glassBlur + 'px</span>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">窗口圆角</span>',
      '  <div class="tbc-range-wrap">',
      '    <input type="range" class="tbc-range" min="0" max="28" step="1" value="' + state.borderRadius + '" data-tbc-input="border-radius" />',
      '    <span class="tbc-range-val" id="tbc-val-radius">' + state.borderRadius + 'px</span>',
      '  </div>',
      '</div>',

      '<div class="tbc-setting-divider"></div>',
      '<div class="tbc-setting-group-title">配色与外观自定义</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">主题预设</span>',
      '  <div class="tbc-seg-group">',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'auto' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="auto">随主题</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'dark' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="dark">夜间</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'sepia' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="sepia">护眼</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'light' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="light">日间</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'custom' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="custom">自定</button>',
      '  </div>',
      '</div>',
      '<div class="tbc-color-row">',
      '  <label class="tbc-color-item"><span>底色</span><input type="color" class="tbc-color-input" value="' + escapeHtml(pal.bg) + '" data-tbc-input="custom-bg" /></label>',
      '  <label class="tbc-color-item"><span>文字</span><input type="color" class="tbc-color-input" value="' + escapeHtml(pal.text) + '" data-tbc-input="custom-text" /></label>',
      '  <label class="tbc-color-item"><span>点缀</span><input type="color" class="tbc-color-input" value="' + escapeHtml(pal.accent) + '" data-tbc-input="custom-accent" /></label>',
      '</div>',
      '<button type="button" class="tbc-custom-entry-btn" data-tbc-action="open-custom-win">',
      '  <span class="tbc-custom-entry-left">' + ICONS.image + '<span>外观与背景自定义</span></span>',
      '  <span class="tbc-custom-entry-right"><span>' + (state.bgImageId ? (state.applyBgToReader ? '全区生效' : '书架生效') : '去设置') + '</span>' + ICONS.next + '</span>',
      '</button>',

      '<div class="tbc-setting-divider"></div>',
      '<div class="tbc-setting-group-title">排版与阅读方式</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">阅读方式</span>',
      '  <div class="tbc-seg-group">',
      '    <button type="button" class="tbc-seg-btn' + (state.readMode === 'scroll' ? ' tbc-active' : '') + '" data-tbc-action="set-read-mode" data-read-mode="scroll">上下连读</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.readMode === 'page' ? ' tbc-active' : '') + '" data-tbc-action="set-read-mode" data-read-mode="page">左右翻页</button>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">字号</span>',
      '  <div class="tbc-stepper">',
      '    <button type="button" class="tbc-step-btn" data-tbc-action="font-dec">-</button>',
      '    <span class="tbc-step-val">' + state.fontSize + 'px</span>',
      '    <button type="button" class="tbc-step-btn" data-tbc-action="font-inc">+</button>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">行距</span>',
      '  <div class="tbc-stepper">',
      '    <button type="button" class="tbc-step-btn" data-tbc-action="lh-dec">-</button>',
      '    <span class="tbc-step-val">' + Number(state.lineHeight).toFixed(1) + '</span>',
      '    <button type="button" class="tbc-step-btn" data-tbc-action="lh-inc">+</button>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">字体</span>',
      '  <div class="tbc-seg-group">',
      '    <button type="button" class="tbc-seg-btn' + (state.fontFamily === 'sans' ? ' tbc-active' : '') + '" data-tbc-action="set-font" data-font="sans">黑体</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.fontFamily === 'serif' ? ' tbc-active' : '') + '" data-tbc-action="set-font" data-font="serif">宋体</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.fontFamily === 'kai' ? ' tbc-active' : '') + '" data-tbc-action="set-font" data-font="kai">楷体</button>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">首行缩进</span>',
      '  <button type="button" class="tbc-switch' + (state.textIndent ? ' tbc-on' : '') + '" data-tbc-action="toggle-indent" aria-label="切换首行缩进"><span class="tbc-switch-thumb"></span></button>',
      '</div>',

      '<div class="tbc-setting-divider"></div>',
      '<div class="tbc-setting-group-title">快捷入口（支持同时开启）</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">顶部状态栏图标</span>',
      '  <button type="button" class="tbc-switch' + (state.showInTopbar ? ' tbc-on' : '') + '" data-tbc-action="toggle-topbar" aria-label="切换顶部栏图标"><span class="tbc-switch-thumb"></span></button>',
      '</div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">QR助手 菜单图标</span>',
      '  <button type="button" class="tbc-switch' + (state.showInQrAssistant ? ' tbc-on' : '') + '" data-tbc-action="toggle-qra" aria-label="切换 QR助手 菜单图标"><span class="tbc-switch-thumb"></span></button>',
      '</div>',

      '<div class="tbc-setting-divider"></div>',
      '<div class="tbc-setting-footer">',
      '  <button type="button" class="tbc-reset-link" data-tbc-action="reset-float-pos">重置浮窗位置</button>',
      '  <button type="button" class="tbc-reset-link" data-tbc-action="reset-defaults">恢复默认外观</button>',
      '</div>',
    ].join('');
  }

  function renderCustomWindow() {
    const dialog = document.getElementById('tbc-custom-dialog');
    if (!dialog) return;

    const pal = getActivePalette();
    const hasBg = Boolean(state.bgImageId);
    const hasLoadedImg = Boolean(hasBg && runtime.bgImageUrl);
    const synced = Boolean(state.bgImageServerPath);
    const dimPct = Math.round(clamp(state.bgDim, 0, 0.85) * 100);
    const blurPx = Math.round(clamp(state.bgBlur, 0, 20));

    let previewInner = '';
    if (hasLoadedImg) {
      previewInner = [
        '<div class="tbc-bg-preview-img' + (blurPx > 0 ? ' tbc-bg-blurred' : '') + '" id="tbc-bg-preview-img"></div>',
        '<div class="tbc-bg-preview-scrim"></div>',
        '<div class="tbc-bg-preview-sample">',
        '  <div class="tbc-bg-preview-sample-title">' + (state.applyBgToReader ? '书架与阅读统一背景预览' : '书架背景预览') + '</div>',
        '  <div class="tbc-bg-preview-sample-text">可调节下方背景遮罩与模糊度，保证书名与正文始终清晰易读。</div>',
        '</div>',
      ].join('');
    } else if (hasBg) {
      previewInner = [
        '<div class="tbc-bg-preview-empty">',
        '  ' + ICONS.image,
        '  <span>正在加载已同步的背景图片...</span>',
        '</div>',
      ].join('');
    } else {
      previewInner = [
        '<div class="tbc-bg-preview-empty">',
        '  ' + ICONS.image,
        '  <span>暂未设置自定义背景图片</span>',
        '  <span>支持 JPG / PNG / WebP / GIF 本地上传</span>',
        '</div>',
      ].join('');
    }

    const statusBadge = hasBg
      ? (synced
          ? '<span class="tbc-badge tbc-badge-sync">跨设备已同步</span>'
          : '<span class="tbc-badge tbc-badge-local">仅本机缓存</span>')
      : '';

    const retryBtn = hasBg && !synced
      ? '<button type="button" class="tbc-icon-btn" data-tbc-action="retry-sync-bg" title="重新同步背景图到酒馆服务端">' + ICONS.sync + '</button>'
      : '';

    dialog.innerHTML = [
      '<div class="tbc-custom-head">',
      '  <span class="tbc-custom-title">' + ICONS.image + '<span>外观与背景自定义</span></span>',
      '  <button type="button" class="tbc-icon-btn" data-tbc-action="close-custom-win" title="关闭窗口">' + ICONS.close + '</button>',
      '</div>',
      '<div class="tbc-custom-body">',
      '  <div class="tbc-setting-group-title">书架背景图片</div>',
      '  <div class="tbc-bg-preview">' + previewInner + '</div>',
      '  <div class="tbc-bg-actions-row">',
      '    <div class="tbc-bg-actions-left">',
      '      <button type="button" class="tbc-primary-btn" data-tbc-action="trigger-bg-upload">' + ICONS.upload + '<span>' + (hasBg ? '更换本地图片' : '上传本地图片') + '</span></button>',
      '      <button type="button" class="tbc-ghost-btn" data-tbc-action="clear-bg-image"' + (hasBg ? '' : ' disabled') + '>' + ICONS.trash + '<span>清除背景</span></button>',
      '    </div>',
      '    <div class="tbc-bg-actions-right">',
      '      ' + statusBadge,
      '      ' + retryBtn,
      '    </div>',
      '  </div>',
      '  <div class="tbc-setting-row">',
      '    <div class="tbc-setting-col">',
      '      <span class="tbc-setting-label">阅读时同样统一背景</span>',
      '      <span class="tbc-setting-sub">' + (state.applyBgToReader ? '当前：书架与阅读正文统一显示背景图' : '当前：仅书架显示背景图，阅读时保持纯净底色') + '</span>',
      '    </div>',
      '    <button type="button" class="tbc-switch' + (state.applyBgToReader ? ' tbc-on' : '') + '" data-tbc-action="toggle-bg-reader" aria-label="切换阅读时是否统一背景"><span class="tbc-switch-thumb"></span></button>',
      '  </div>',
      '  <div class="tbc-setting-row">',
      '    <span class="tbc-setting-label">图片填充</span>',
      '    <div class="tbc-seg-group">',
      '      <button type="button" class="tbc-seg-btn' + (state.bgFit === 'cover' ? ' tbc-active' : '') + '" data-tbc-action="set-bg-fit" data-fit="cover">铺满裁切</button>',
      '      <button type="button" class="tbc-seg-btn' + (state.bgFit === 'contain' ? ' tbc-active' : '') + '" data-tbc-action="set-bg-fit" data-fit="contain">完整显示</button>',
      '    </div>',
      '  </div>',
      '  <div class="tbc-setting-row">',
      '    <span class="tbc-setting-label">背景遮罩</span>',
      '    <div class="tbc-range-wrap">',
      '      <input type="range" class="tbc-range" min="0" max="85" step="1" value="' + dimPct + '" data-tbc-input="bg-dim" />',
      '      <span class="tbc-range-val" id="tbc-val-bg-dim">' + dimPct + '%</span>',
      '    </div>',
      '  </div>',
      '  <div class="tbc-setting-row">',
      '    <span class="tbc-setting-label">背景模糊</span>',
      '    <div class="tbc-range-wrap">',
      '      <input type="range" class="tbc-range" min="0" max="20" step="1" value="' + blurPx + '" data-tbc-input="bg-blur" />',
      '      <span class="tbc-range-val" id="tbc-val-bg-blur">' + blurPx + 'px</span>',
      '    </div>',
      '  </div>',
      '  <div class="tbc-setting-divider"></div>',
      '  <div class="tbc-setting-group-title">主题与自定义配色</div>',
      '  <div class="tbc-setting-row">',
      '    <span class="tbc-setting-label">主题预设</span>',
      '    <div class="tbc-seg-group">',
      '      <button type="button" class="tbc-seg-btn' + (state.theme === 'auto' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="auto">随主题</button>',
      '      <button type="button" class="tbc-seg-btn' + (state.theme === 'dark' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="dark">夜间</button>',
      '      <button type="button" class="tbc-seg-btn' + (state.theme === 'sepia' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="sepia">护眼</button>',
      '      <button type="button" class="tbc-seg-btn' + (state.theme === 'light' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="light">日间</button>',
      '      <button type="button" class="tbc-seg-btn' + (state.theme === 'custom' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="custom">自定</button>',
      '    </div>',
      '  </div>',
      '  <div class="tbc-color-row">',
      '    <label class="tbc-color-item"><span>底色</span><input type="color" class="tbc-color-input" value="' + escapeHtml(pal.bg) + '" data-tbc-input="custom-bg" /></label>',
      '    <label class="tbc-color-item"><span>文字</span><input type="color" class="tbc-color-input" value="' + escapeHtml(pal.text) + '" data-tbc-input="custom-text" /></label>',
      '    <label class="tbc-color-item"><span>点缀</span><input type="color" class="tbc-color-input" value="' + escapeHtml(pal.accent) + '" data-tbc-input="custom-accent" /></label>',
      '  </div>',
      '</div>',
      '<div class="tbc-custom-foot">',
      '  <button type="button" class="tbc-reset-link" data-tbc-action="reset-custom-bg-theme">恢复默认背景与配色</button>',
      '  <button type="button" class="tbc-primary-btn" data-tbc-action="close-custom-win">完成</button>',
      '</div>',
    ].join('');

    if (hasLoadedImg) {
      applyUrlToBgElement(document.getElementById('tbc-bg-preview-img'), runtime.bgImageUrl);
    }
  }

  function renderTocList() {
    const listEl = document.getElementById('tbc-toc-list');
    if (!listEl) return;
    const book = state.books.find((b) => b.id === runtime.currentBookId);
    const curIdx = book ? (Number(book.chapterIndex) || 0) : 0;
    const kw = (runtime.tocKeyword || '').trim().toLowerCase();

    const html = [];
    for (let idx = 0; idx < runtime.chapters.length; idx++) {
      const ch = runtime.chapters[idx];
      if (kw && ch.title.toLowerCase().indexOf(kw) === -1) continue;
      const cls = idx === curIdx ? 'tbc-toc-item tbc-current' : 'tbc-toc-item';
      html.push('<button type="button" class="' + cls + '" data-tbc-action="jump-chapter" data-chapter-idx="' + idx + '">' + escapeHtml(ch.title) + '</button>');
    }

    listEl.innerHTML = html.length > 0
      ? html.join('')
      : '<div class="tbc-reader-loading"><span>未找到匹配的章节</span></div>';

    if (!kw) {
      const activeItem = listEl.querySelector('.tbc-current');
      if (activeItem && typeof activeItem.scrollIntoView === 'function') {
        try { activeItem.scrollIntoView({ block: 'center' }); } catch (e) {}
      }
    }
  }

  function buildChapterInnerHtml(ch) {
    const paragraphs = String(ch.content || '')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const bodyHtml = paragraphs.length > 0
      ? paragraphs.map((p) => '<p>' + escapeHtml(p) + '</p>').join('')
      : '<p>（本章节暂无正文内容）</p>';
    return [
      '<h2 class="tbc-chapter-heading">' + escapeHtml(ch.title) + '</h2>',
      '<div class="tbc-chapter-content">' + bodyHtml + '</div>',
    ].join('');
  }

  function buildChapterSectionElement(chIdx, withSeparator) {
    const ch = runtime.chapters[chIdx];
    const sec = document.createElement('section');
    sec.className = 'tbc-chapter-section';
    sec.setAttribute('data-ch-idx', String(chIdx));
    const sepHtml = withSeparator
      ? '<div class="tbc-chapter-sep"><span>下一章</span></div>'
      : '';
    const endHtml = chIdx >= runtime.chapters.length - 1
      ? '<div class="tbc-book-end-note">已读至全书末尾</div>'
      : '';
    sec.innerHTML = sepHtml + buildChapterInnerHtml(ch) + endHtml;
    return sec;
  }

  function updateReaderFooterUI(book) {
    const footerEl = document.getElementById('tbc-reader-footer');
    if (!footerEl || !book) return;
    const total = runtime.chapters.length;
    const idx = clamp(Number(book.chapterIndex) || 0, 0, Math.max(0, total - 1));
    const pct = clamp(Math.round(Number(book.percent) || 0), 0, 100);
    const progressText = state.readMode === 'page'
      ? ('第 ' + (idx + 1) + '/' + total + ' 章 · ' + (runtime.pageIdx + 1) + '/' + runtime.pageCount + ' 页 · ' + pct + '%')
      : ('第 ' + (idx + 1) + '/' + total + ' 章 · ' + pct + '%');

    footerEl.innerHTML = [
      '<button type="button" class="tbc-nav-btn" data-tbc-action="prev-chapter"' + (idx <= 0 ? ' disabled' : '') + '>' + ICONS.prev + '<span>上一章</span></button>',
      '<button type="button" class="tbc-progress-btn" id="tbc-progress-label" data-tbc-action="toggle-toc" title="点击打开章节目录">' + progressText + '</button>',
      '<button type="button" class="tbc-nav-btn" data-tbc-action="next-chapter"' + (idx >= total - 1 ? ' disabled' : '') + '><span>下一章</span>' + ICONS.next + '</button>',
    ].join('');
  }

  function refreshScrollPrevButton() {
    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (!scrollEl || state.readMode !== 'scroll') return;
    const existing = scrollEl.querySelector('.tbc-load-prev-wrap');
    const firstIdx = runtime.loadedChapters.length > 0 ? runtime.loadedChapters[0] : 0;
    if (firstIdx > 0) {
      if (!existing) {
        const wrap = document.createElement('div');
        wrap.className = 'tbc-load-prev-wrap';
        wrap.innerHTML = '<button type="button" class="tbc-load-prev-btn" data-tbc-action="load-prev-chapter">加载上一章</button>';
        scrollEl.insertBefore(wrap, scrollEl.firstChild);
      }
    } else if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function maybeAppendNextChapterInScroll() {
    if (runtime.view !== 'reader' || state.readMode !== 'scroll') return;
    if (runtime.scrollTrimming || runtime.loadedChapters.length === 0) return;
    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (!scrollEl) return;

    const lastIdx = runtime.loadedChapters[runtime.loadedChapters.length - 1];
    if (lastIdx >= runtime.chapters.length - 1) return;

    const distToBottom = scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight;
    const threshold = Math.max(520, Math.round(scrollEl.clientHeight * 1.5));
    if (distToBottom > threshold) return;

    const nextIdx = lastIdx + 1;
    const sec = buildChapterSectionElement(nextIdx, true);
    scrollEl.appendChild(sec);
    runtime.loadedChapters.push(nextIdx);
  }

  function trimOldChaptersInScroll(scrollEl) {
    if (!scrollEl || runtime.scrollTrimming || runtime.loadedChapters.length <= 8) return;
    runtime.scrollTrimming = true;
    try {
      let trimmedAny = false;
      while (runtime.loadedChapters.length > 8) {
        const firstIdx = runtime.loadedChapters[0];
        const firstSec = scrollEl.querySelector('.tbc-chapter-section[data-ch-idx="' + firstIdx + '"]');
        if (!firstSec) {
          runtime.loadedChapters.shift();
          continue;
        }
        const secBottom = firstSec.offsetTop + firstSec.offsetHeight;
        if (secBottom < scrollEl.scrollTop - 240) {
          const prevScrollTop = scrollEl.scrollTop;
          const prevScrollHeight = scrollEl.scrollHeight;
          firstSec.parentNode.removeChild(firstSec);
          runtime.loadedChapters.shift();
          trimmedAny = true;
          const diff = prevScrollHeight - scrollEl.scrollHeight;
          scrollEl.scrollTop = Math.max(0, prevScrollTop - diff);
        } else {
          break;
        }
      }
      if (trimmedAny) {
        refreshScrollPrevButton();
      }
    } finally {
      runtime.scrollTrimming = false;
    }
  }

  function loadPrevChapterInScroll() {
    if (runtime.view !== 'reader' || state.readMode !== 'scroll') return;
    if (runtime.loadedChapters.length === 0) return;
    const firstIdx = runtime.loadedChapters[0];
    if (firstIdx <= 0) return;
    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (!scrollEl) return;

    const prevIdx = firstIdx - 1;
    const prevScrollTop = scrollEl.scrollTop;
    const prevScrollHeight = scrollEl.scrollHeight;

    const firstSec = scrollEl.querySelector('.tbc-chapter-section');
    if (firstSec && !firstSec.querySelector('.tbc-chapter-sep')) {
      const sep = document.createElement('div');
      sep.className = 'tbc-chapter-sep';
      sep.innerHTML = '<span>下一章</span>';
      firstSec.insertBefore(sep, firstSec.firstChild);
    }

    const newSec = buildChapterSectionElement(prevIdx, false);
    if (firstSec) {
      scrollEl.insertBefore(newSec, firstSec);
    } else {
      scrollEl.appendChild(newSec);
    }
    runtime.loadedChapters.unshift(prevIdx);
    refreshScrollPrevButton();

    const addedHeight = scrollEl.scrollHeight - prevScrollHeight;
    scrollEl.scrollTop = Math.max(0, prevScrollTop + addedHeight);
  }

  function renderScrollChapter(book, idx, restoreScrollRatio) {
    const readerEl = document.getElementById('tbc-reader-view');
    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (!readerEl || !scrollEl) return;

    readerEl.classList.remove('tbc-mode-page');
    scrollEl.innerHTML = '';
    runtime.loadedChapters = [idx];

    refreshScrollPrevButton();
    const sec = buildChapterSectionElement(idx, false);
    scrollEl.appendChild(sec);

    // 预加载下一章到 DOM 底部，滑到章末直接无缝衔接零等待
    if (idx + 1 < runtime.chapters.length) {
      const nextSec = buildChapterSectionElement(idx + 1, true);
      scrollEl.appendChild(nextSec);
      runtime.loadedChapters.push(idx + 1);
    }

    const ratio = clamp(Number(restoreScrollRatio) || 0, 0, 1);
    const pct = calcBookPercent(idx, ratio);
    book.chapterIndex = idx;
    book.chapterTitle = runtime.chapters[idx].title;
    book.scrollRatio = Number(ratio.toFixed(4));
    book.percent = pct;
    book.lastReadAt = Date.now();
    book.updatedAt = Date.now();
    state.lastOpenBookId = book.id;

    updateReaderFooterUI(book);
    persistState(false);

    requestAnimationFrame(() => {
      const targetSec = scrollEl.querySelector('.tbc-chapter-section[data-ch-idx="' + idx + '"]');
      if (targetSec) {
        const secStart = targetSec.offsetTop;
        const secScrollable = Math.max(0, targetSec.offsetHeight - scrollEl.clientHeight);
        scrollEl.scrollTop = Math.round(secStart + ratio * secScrollable);
      } else {
        scrollEl.scrollTop = 0;
      }
      // 若连续两章仍较短，继续预接再下一章
      maybeAppendNextChapterInScroll();
    });
  }

  function layoutPagedChapter(restoreRatio, jumpToLastPage) {
    if (runtime.view !== 'reader' || state.readMode !== 'page') return;
    const viewport = document.getElementById('tbc-page-viewport');
    const track = document.getElementById('tbc-page-track');
    const book = state.books.find((b) => b.id === runtime.currentBookId);
    if (!viewport || !track || !book) return;

    const w = Math.floor(viewport.clientWidth);
    const h = Math.floor(viewport.clientHeight);
    if (w < 40 || h < 40) {
      requestAnimationFrame(() => layoutPagedChapter(restoreRatio, jumpToLastPage));
      return;
    }

    const gap = runtime.pageGap || 32;
    const step = w + gap;

    track.classList.remove('tbc-page-anim');
    track.style.transform = 'translate3d(0, 0, 0)';
    track.style.width = w + 'px';
    track.style.height = h + 'px';
    track.style.columnWidth = w + 'px';
    track.style.columnGap = gap + 'px';

    // 计算真实页数：取实际内容总宽度与末尾锚点的最大值，绝不截断章末段落
    const trackRect = track.getBoundingClientRect();
    const sentinel = track.querySelector('.tbc-page-end-sentinel');
    let countBySentinel = 1;
    if (sentinel) {
      const sRect = sentinel.getBoundingClientRect();
      const endOffset = sRect.right - trackRect.left;
      if (endOffset > 0) {
        countBySentinel = Math.max(1, Math.ceil((endOffset - 2) / step));
      }
    }
    const countByScroll = Math.max(1, Math.ceil((track.scrollWidth + gap - 2) / step));
    const pageCount = Math.max(1, Math.max(countByScroll, countBySentinel));

    runtime.pageStep = step;
    runtime.pageCount = pageCount;

    let targetPage = 0;
    if (jumpToLastPage) {
      targetPage = pageCount - 1;
    } else {
      const r = clamp(Number(restoreRatio) || 0, 0, 1);
      targetPage = pageCount > 1 ? clamp(Math.round(r * (pageCount - 1)), 0, pageCount - 1) : 0;
    }

    goToPage(targetPage, false);
  }

  function goToPage(nextPageIdx, animate) {
    if (runtime.view !== 'reader' || state.readMode !== 'page') return;
    const book = state.books.find((b) => b.id === runtime.currentBookId);
    const track = document.getElementById('tbc-page-track');
    if (!book || !track) return;

    const totalCh = runtime.chapters.length;
    const curCh = clamp(Number(book.chapterIndex) || 0, 0, Math.max(0, totalCh - 1));

    if (nextPageIdx >= runtime.pageCount) {
      if (curCh < totalCh - 1) {
        renderChapterContent(book, curCh + 1, 0, false);
      } else {
        track.classList.add('tbc-page-anim');
        track.style.transform = 'translate3d(' + (-(runtime.pageCount - 1) * runtime.pageStep) + 'px, 0, 0)';
        showToast('已经是全书最后一页了', 1600);
      }
      return;
    }

    if (nextPageIdx < 0) {
      if (curCh > 0) {
        renderChapterContent(book, curCh - 1, 1, true);
      } else {
        track.classList.add('tbc-page-anim');
        track.style.transform = 'translate3d(0, 0, 0)';
        showToast('已经是全书第一页了', 1600);
      }
      return;
    }

    runtime.pageIdx = nextPageIdx;
    track.classList.toggle('tbc-page-anim', Boolean(animate));
    track.style.transform = 'translate3d(' + (-nextPageIdx * runtime.pageStep) + 'px, 0, 0)';

    const ratio = runtime.pageCount > 1 ? (nextPageIdx / (runtime.pageCount - 1)) : 1;
    const pct = calcBookPercent(curCh, ratio);
    book.scrollRatio = Number(ratio.toFixed(4));
    book.percent = pct;
    book.lastReadAt = Date.now();
    book.updatedAt = Date.now();
    state.lastOpenBookId = book.id;

    updateReaderFooterUI(book);
    persistState(false);
  }

  function schedulePagedRelayout() {
    if (runtime.view !== 'reader' || state.readMode !== 'page') return;
    if (runtime.pageResizeTimer) clearTimeout(runtime.pageResizeTimer);
    runtime.pageResizeTimer = setTimeout(() => {
      if (runtime.view !== 'reader' || state.readMode !== 'page') return;
      const book = state.books.find((b) => b.id === runtime.currentBookId);
      if (!book) return;
      layoutPagedChapter(book.scrollRatio || 0, false);
    }, 90);
  }

  function renderPagedChapter(book, idx, restoreScrollRatio, jumpToLastPage) {
    const readerEl = document.getElementById('tbc-reader-view');
    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (!readerEl || !scrollEl) return;

    readerEl.classList.add('tbc-mode-page');
    scrollEl.scrollTop = 0;
    runtime.loadedChapters = [idx];

    const ch = runtime.chapters[idx];
    scrollEl.innerHTML = [
      '<div class="tbc-page-viewport" id="tbc-page-viewport">',
      '  <div class="tbc-page-track" id="tbc-page-track">',
      buildChapterInnerHtml(ch),
      '    <span class="tbc-page-end-sentinel" aria-hidden="true"></span>',
      '  </div>',
      '</div>',
    ].join('');

    book.chapterIndex = idx;
    book.chapterTitle = ch.title;
    state.lastOpenBookId = book.id;

    requestAnimationFrame(() => {
      layoutPagedChapter(restoreScrollRatio || 0, Boolean(jumpToLastPage));
    });
  }

  function renderChapterContent(book, chapterIndex, restoreScrollRatio, jumpToLastPage) {
    const total = runtime.chapters.length;
    const idx = clamp(Number(chapterIndex) || 0, 0, Math.max(0, total - 1));
    if (!runtime.chapters[idx]) return;

    if (state.readMode === 'page') {
      renderPagedChapter(book, idx, restoreScrollRatio, Boolean(jumpToLastPage));
    } else {
      renderScrollChapter(book, idx, restoreScrollRatio);
    }
  }

  function calcBookPercent(chapterIndex, scrollRatio) {
    const ch = runtime.chapters[chapterIndex];
    if (!ch || !runtime.totalChars) return 0;
    const readChars = ch.startChar + ch.length * clamp(Number(scrollRatio) || 0, 0, 1);
    return clamp(Math.round((readChars / runtime.totalChars) * 100), 0, 100);
  }

  function saveCurrentScrollProgress(immediate) {
    if (runtime.view !== 'reader' || !runtime.currentBookId) return;
    const book = state.books.find((b) => b.id === runtime.currentBookId);
    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (!book || !scrollEl) return;

    if (state.readMode === 'page') {
      const idx = clamp(Number(book.chapterIndex) || 0, 0, Math.max(0, runtime.chapters.length - 1));
      const ratio = runtime.pageCount > 1 ? (runtime.pageIdx / (runtime.pageCount - 1)) : 1;
      const fixedRatio = Number(ratio.toFixed(4));
      const key = book.id + ':' + idx + ':' + fixedRatio.toFixed(3);
      if (!immediate && runtime.lastSavedProgressKey === key) return;
      runtime.lastSavedProgressKey = key;

      book.scrollRatio = fixedRatio;
      book.percent = calcBookPercent(idx, ratio);
      book.lastReadAt = Date.now();
      book.updatedAt = Date.now();
      updateReaderFooterUI(book);
      persistState(Boolean(immediate));
      return;
    }

    const sections = scrollEl.querySelectorAll('.tbc-chapter-section');
    if (sections.length === 0) return;

    const probeY = scrollEl.scrollTop + 48;
    let activeSec = sections[0];
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= probeY) {
        activeSec = sections[i];
      } else {
        break;
      }
    }

    const activeIdx = clamp(Number(activeSec.getAttribute('data-ch-idx')) || 0, 0, Math.max(0, runtime.chapters.length - 1));
    const secTop = activeSec.offsetTop;
    const secScrollable = Math.max(1, activeSec.offsetHeight - scrollEl.clientHeight * 0.45);
    const ratio = clamp((scrollEl.scrollTop - secTop) / secScrollable, 0, 1);
    const fixedRatio = Number(ratio.toFixed(4));
    const key = book.id + ':' + activeIdx + ':' + fixedRatio.toFixed(3);
    if (!immediate && runtime.lastSavedProgressKey === key) return;
    runtime.lastSavedProgressKey = key;

    const pct = calcBookPercent(activeIdx, ratio);
    const ch = runtime.chapters[activeIdx];
    const chapterChanged = book.chapterIndex !== activeIdx;
    book.chapterIndex = activeIdx;
    if (ch) book.chapterTitle = ch.title;
    book.scrollRatio = fixedRatio;
    book.percent = pct;
    book.lastReadAt = Date.now();
    book.updatedAt = Date.now();

    if (chapterChanged) {
      updateReaderFooterUI(book);
    } else {
      const label = document.getElementById('tbc-progress-label');
      if (label) {
        label.textContent = '第 ' + (activeIdx + 1) + '/' + runtime.chapters.length + ' 章 · ' + pct + '%';
      }
    }

    trimOldChaptersInScroll(scrollEl);
    persistState(Boolean(immediate));
  }

  function setReadMode(mode) {
    const next = mode === 'page' ? 'page' : 'scroll';
    if (state.readMode === next) return;
    if (runtime.view === 'reader') {
      saveCurrentScrollProgress(false);
    }
    state.readMode = next;
    state.prefsUpdatedAt = Date.now();
    persistState(false);
    if (runtime.settingsOpen) renderSettingsPanel();

    if (runtime.view === 'reader' && runtime.currentBookId) {
      const book = state.books.find((b) => b.id === runtime.currentBookId);
      if (book && runtime.chapters.length > 0) {
        renderChapterContent(book, book.chapterIndex || 0, book.scrollRatio || 0, false);
      }
    }
    showToast(next === 'page' ? '已切换为左右分页翻页（支持滑动、点左右边、滚轮与方向键）' : '已切换为上下无缝连读（滑到底部自动续接下一章）', 2800);
  }

  // =========================================================================
  // 10. 业务操作
  // =========================================================================

  function closeOverlays() {
    runtime.tocOpen = false;
    runtime.settingsOpen = false;
    document.getElementById('tbc-drawer-mask')?.classList.remove('tbc-show');
    document.getElementById('tbc-toc-drawer')?.classList.remove('tbc-show');
    document.getElementById('tbc-settings-panel')?.classList.remove('tbc-show');
    renderHeader();
  }

  function openCustomWindow() {
    loadAndMergeState();
    applyAppearanceVars();
    closeOverlays();

    const root = document.getElementById(ROOT_ID);
    const overlay = document.getElementById('tbc-custom-overlay');
    if (!root || !overlay) return;

    runtime.customWinOpen = true;
    if (!runtime.isOpen) {
      root.classList.add('tbc-custom-only');
    }
    renderCustomWindow();
    overlay.classList.add('tbc-show');
    applyCustomDialogGeometry();
    requestAnimationFrame(() => applyCustomDialogGeometry());
    ensureBgImageLoaded();
  }

  function closeCustomWindow() {
    runtime.customWinOpen = false;
    const overlay = document.getElementById('tbc-custom-overlay');
    if (overlay) overlay.classList.remove('tbc-show');
    const root = document.getElementById(ROOT_ID);
    if (root) root.classList.remove('tbc-custom-only');
  }

  async function handleBgImageUpload(fileList) {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    if (!file) return;

    const lower = (file.name || '').toLowerCase();
    const validExt = /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(lower);
    if (!validExt && !(file.type && file.type.startsWith('image/'))) {
      showToast('请选择图片格式文件（JPG / PNG / WebP / GIF）', 3000);
      return;
    }

    showToast('正在处理并保存背景图片...', 4000);

    try {
      const processed = await processLocalImageFile(file);
      const oldId = state.bgImageId;
      const oldServerPath = state.bgImageServerPath;

      const bgId = 'bg_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
      const safeName = 'tbc_' + bgId + '.' + processed.ext;

      await idbPut(BG_IDB_PREFIX + bgId, processed.dataUrl);
      const uploadRes = await uploadBase64FileToServer(safeName, processed.base64);

      state.bgImageId = bgId;
      state.bgImageFileName = safeName;
      state.bgImageServerPath = uploadRes.ok ? uploadRes.path : '';
      state.bgImageUpdatedAt = Date.now();
      runtime.bgImageUrl = dataUrlToRenderUrl(processed.dataUrl);
      runtime.bgImageLoadedId = bgId;

      persistState(true);
      applyAppearanceVars();
      if (runtime.customWinOpen) renderCustomWindow();
      if (runtime.settingsOpen) renderSettingsPanel();

      if (oldId && oldId !== bgId) {
        idbDelete(BG_IDB_PREFIX + oldId);
      }
      if (oldServerPath && oldServerPath !== state.bgImageServerPath) {
        deleteFileFromServer(oldServerPath);
      }

      if (uploadRes.ok) {
        showToast('背景图片已应用并同步至服务端，手机与电脑均可显示', 3000);
      } else {
        showToast('背景图片已在本机生效（服务端同步未成功，可点同步按钮重试）', 3600);
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] handleBgImageUpload failed:', e);
      showToast('读取图片失败，请换一张图片重试', 3000);
    }
  }

  async function retrySyncBgImage() {
    if (!state.bgImageId) return;
    const dataUrl = runtime.bgImageUrl || (await idbGet(BG_IDB_PREFIX + state.bgImageId));
    if (!dataUrl) {
      showToast('本机缓存未找到背景图片，请重新上传', 2800);
      return;
    }
    showToast('正在同步背景图片到酒馆服务端...', 3000);
    const parts = splitDataUrl(dataUrl);
    const safeName = state.bgImageFileName || ('tbc_' + state.bgImageId + '.' + mimeToExt(parts.mime, ''));
    const res = await uploadBase64FileToServer(safeName, parts.base64);
    if (res.ok) {
      state.bgImageFileName = safeName;
      state.bgImageServerPath = res.path;
      state.bgImageUpdatedAt = Date.now();
      persistState(true);
      if (runtime.customWinOpen) renderCustomWindow();
      showToast('背景图片同步成功，其他设备已可直接显示', 2600);
    } else {
      showToast('同步失败（状态码 ' + res.status + '），可能是图片超出服务端限制', 3600);
    }
  }

  async function clearBgImage(silent) {
    const oldId = state.bgImageId;
    const oldServerPath = state.bgImageServerPath;
    state.bgImageId = '';
    state.bgImageFileName = '';
    state.bgImageServerPath = '';
    state.bgImageUpdatedAt = Date.now();
    revokeBgObjectUrl();
    runtime.bgImageUrl = '';
    runtime.bgImageLoadedId = '';

    persistState(true);
    applyAppearanceVars();
    if (runtime.customWinOpen) renderCustomWindow();
    if (runtime.settingsOpen) renderSettingsPanel();

    if (oldId) await idbDelete(BG_IDB_PREFIX + oldId);
    if (oldServerPath) deleteFileFromServer(oldServerPath);

    if (!silent) showToast('已清除自定义背景图片');
  }

  function openModal() {
    try {
      if (!document.getElementById(ROOT_ID)) {
        mountModalRoot();
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] remount root failed:', e);
    }

    const root = document.getElementById(ROOT_ID);
    if (!root) return;

    let openErr = null;
    try { loadAndMergeState(); } catch (e) { openErr = e; }
    runtime.collapsed = false;
    try { applyAppearanceVars(); } catch (e) { openErr = openErr || e; }
    try { syncExtSettingsUI(); } catch (e) {}

    runtime.isOpen = true;
    runtime.replyReady = false;
    try { closeOverlays(); } catch (e) {}
    try { closeCustomWindow(); } catch (e) {}
    try { updateReplyBannerUI(); } catch (e) {}

    root.classList.add('tbc-open');
    root.style.display = state.windowMode === 'modal' ? 'flex' : 'block';

    try { applyWindowGeometry(); } catch (e) { openErr = openErr || e; }
    try { syncTopbarActiveState(); } catch (e) {}
    try { ensureBgImageLoaded(); } catch (e) {}

    try {
      if (runtime.view === 'reader' && state.books.some((b) => b.id === runtime.currentBookId)) {
        updateBackgroundLayerUI();
        renderHeader();
      } else {
        runtime.view = 'shelf';
        renderShelfView();
      }
    } catch (e) {
      openErr = openErr || e;
    }

    if (openErr) {
      console.warn('[' + PLUGIN_NAME + '] openModal recovered from error:', openErr);
      showToast('已打开（检测到异常：' + String(openErr.message || openErr) + '）', 3600);
    }
  }

  function closeModal() {
    if (!runtime.isOpen) return;
    if (runtime.view === 'reader') {
      try { saveCurrentScrollProgress(true); } catch (e) {}
    }
    closeOverlays();
    closeCustomWindow();
    runtime.isOpen = false;
    runtime.collapsed = false;
    runtime.replyReady = false;
    updateReplyBannerUI();
    const root = document.getElementById(ROOT_ID);
    if (root) {
      root.classList.remove('tbc-open');
      root.classList.remove('tbc-collapsed');
      root.style.display = '';
    }
    syncTopbarActiveState();
  }

  function toggleModal() {
    if (runtime.isOpen) {
      if (runtime.collapsed) {
        runtime.collapsed = false;
        applyAppearanceVars();
        renderHeader();
      } else {
        closeModal();
      }
    } else {
      openModal();
    }
  }

  function setWindowMode(mode) {
    state.windowMode = mode === 'modal' ? 'modal' : 'float';
    runtime.collapsed = false;
    state.prefsUpdatedAt = Date.now();
    applyAppearanceVars();
    const rootEl = document.getElementById(ROOT_ID);
    if (rootEl && runtime.isOpen) {
      rootEl.style.display = state.windowMode === 'modal' ? 'flex' : 'block';
    }
    syncExtSettingsUI();
    renderHeader();
    if (runtime.settingsOpen) renderSettingsPanel();
    schedulePagedRelayout();
    persistState(false);
    showToast(state.windowMode === 'float' ? '已切换为浮窗模式（可拖动移位与调大小）' : '已切换为居中大窗模式');
  }

  function setEntryVisibility(which, enabled) {
    if (which === 'topbar') {
      state.showInTopbar = Boolean(enabled);
    } else if (which === 'qra') {
      state.showInQrAssistant = Boolean(enabled);
    }
    state.prefsUpdatedAt = Date.now();
    persistState(true);

    mountEntryButtons();
    syncExtSettingsUI();
    if (runtime.settingsOpen) renderSettingsPanel();

    if (!state.showInTopbar && !state.showInQrAssistant) {
      showToast('两个快捷入口已关闭，之后可在「扩展」面板或输入 /tbc 打开', 3600);
    } else if (which === 'qra') {
      showToast(enabled ? '已注册到 QR助手，若未立刻出现请刷新网页' : '已取消 QR助手 注册，刷新网页后生效', 3200);
    } else if (which === 'topbar') {
      showToast(enabled ? '已在顶部状态栏显示入口图标' : '已隐藏顶部状态栏入口图标');
    }
  }

  function resetFloatGeometry() {
    state.floatRect = getDefaultFloatRect();
    runtime.collapsed = false;
    applyAppearanceVars();
    renderHeader();
    persistState(false);
    showToast('浮窗位置与大小已重置');
  }

  function resetAppearanceDefaults() {
    const oldBgId = state.bgImageId;
    const oldBgPath = state.bgImageServerPath;

    state.windowMode = DEFAULT_STATE.windowMode;
    state.glassEnabled = DEFAULT_STATE.glassEnabled;
    state.glassOpacity = DEFAULT_STATE.glassOpacity;
    state.glassBlur = DEFAULT_STATE.glassBlur;
    state.borderRadius = DEFAULT_STATE.borderRadius;
    state.theme = DEFAULT_STATE.theme;
    state.customBg = DEFAULT_STATE.customBg;
    state.customText = DEFAULT_STATE.customText;
    state.customAccent = DEFAULT_STATE.customAccent;
    state.bgImageId = '';
    state.bgImageFileName = '';
    state.bgImageServerPath = '';
    state.bgImageUpdatedAt = Date.now();
    state.applyBgToReader = DEFAULT_STATE.applyBgToReader;
    state.bgFit = DEFAULT_STATE.bgFit;
    state.bgDim = DEFAULT_STATE.bgDim;
    state.bgBlur = DEFAULT_STATE.bgBlur;
    runtime.bgImageUrl = '';
    runtime.bgImageLoadedId = '';
    state.readMode = DEFAULT_STATE.readMode;
    state.fontSize = DEFAULT_STATE.fontSize;
    state.lineHeight = DEFAULT_STATE.lineHeight;
    state.fontFamily = DEFAULT_STATE.fontFamily;
    state.textIndent = DEFAULT_STATE.textIndent;
    state.showInTopbar = DEFAULT_STATE.showInTopbar;
    state.showInQrAssistant = DEFAULT_STATE.showInQrAssistant;
    state.floatRect = getDefaultFloatRect();
    runtime.collapsed = false;
    state.prefsUpdatedAt = Date.now();

    persistState(true);
    applyAppearanceVars();
    mountEntryButtons();
    syncExtSettingsUI();
    renderHeader();
    if (runtime.settingsOpen) renderSettingsPanel();
    if (runtime.customWinOpen) renderCustomWindow();
    if (oldBgId) idbDelete(BG_IDB_PREFIX + oldBgId);
    if (oldBgPath) deleteFileFromServer(oldBgPath);
    showToast('已恢复默认毛玻璃浮窗外观（书架小说不受影响）');
  }

  async function handleFileUpload(fileList) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    let okCount = 0;
    let syncedCount = 0;

    showToast('正在解析并保存小说...', 4000);

    for (const file of files) {
      try {
        const lower = (file.name || '').toLowerCase();
        if (!lower.endsWith('.txt') && file.type && !file.type.startsWith('text/')) {
          showToast('目前仅支持 .txt 格式小说：' + file.name, 3000);
          continue;
        }

        const buf = await file.arrayBuffer();
        const text = decodeTxtBuffer(buf);
        if (!text.trim()) {
          showToast('文件内容为空：' + file.name, 2600);
          continue;
        }

        const bookId = genId();
        const title = (file.name || '未命名小说').replace(/\.txt$/i, '').trim() || '未命名小说';
        const safeFileName = 'tbc_' + bookId + '.txt';

        await idbPut(bookId, text);
        const uploadRes = await uploadTextToServer(safeFileName, text);
        if (uploadRes.ok) syncedCount++;

        const parsed = parseChapters(text);
        const firstTitle = parsed.chapters[0]?.title || '正文';
        const now = Date.now();

        state.books.unshift({
          id: bookId,
          title: title,
          fileName: safeFileName,
          serverPath: uploadRes.ok ? uploadRes.path : '',
          size: buf.byteLength,
          charCount: text.length,
          chapterIndex: 0,
          chapterTitle: firstTitle,
          scrollRatio: 0,
          percent: 0,
          addedAt: now,
          lastReadAt: now,
          updatedAt: now,
        });
        okCount++;
      } catch (e) {
        console.warn('[' + PLUGIN_NAME + '] upload item failed:', e);
      }
    }

    if (okCount > 0) {
      persistState(true);
      runtime.view = 'shelf';
      renderShelfView();
      if (syncedCount === okCount) {
        showToast('已加入书架并同步至服务端，手机与电脑均可直接阅读', 3000);
      } else {
        showToast('已加入书架（服务端同步未成功，已存本机缓存，可点同步按钮重试）', 3600);
      }
    }
  }

  async function retrySyncBook(bookId) {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;
    const text = await idbGet(book.id);
    if (!text) {
      showToast('本机缓存未找到该书正文，请重新上传', 2800);
      return;
    }
    showToast('正在同步到酒馆服务端...', 3000);
    const safeFileName = book.fileName || ('tbc_' + book.id + '.txt');
    const res = await uploadTextToServer(safeFileName, text);
    if (res.ok) {
      book.fileName = safeFileName;
      book.serverPath = res.path;
      book.updatedAt = Date.now();
      persistState(true);
      renderShelfView();
      showToast('同步成功，其他设备已可直接打开', 2600);
    } else {
      showToast('同步失败（状态码 ' + res.status + '），可能是文件超出酒馆服务端上传限制', 3600);
    }
  }

  async function openBook(bookId) {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;

    runtime.view = 'reader';
    runtime.currentBookId = book.id;
    runtime.tocKeyword = '';
    closeOverlays();

    const shelfEl = document.getElementById('tbc-shelf-view');
    const readerEl = document.getElementById('tbc-reader-view');
    const scrollEl = document.getElementById('tbc-reader-scroll');
    const footerEl = document.getElementById('tbc-reader-footer');
    if (shelfEl) shelfEl.style.display = 'none';
    if (readerEl) readerEl.style.display = 'flex';
    updateBackgroundLayerUI();
    renderHeader();

    if (scrollEl) {
      scrollEl.innerHTML = '<div class="tbc-reader-loading"><span>正在加载小说内容...</span></div>';
    }
    if (footerEl) footerEl.innerHTML = '';

    let text = await idbGet(book.id);
    if (text == null && book.serverPath) {
      text = await fetchTextFromServer(book.serverPath);
      if (text != null) {
        await idbPut(book.id, text);
      }
    }

    if (text == null) {
      if (scrollEl) {
        scrollEl.innerHTML = [
          '<div class="tbc-reader-loading">',
          '  <span>无法读取这本书的正文。</span>',
          '  <span>若该书在另一台设备仅保存为本机缓存，请在原设备点击同步按钮，或在此设备重新上传。</span>',
          '  <button type="button" class="tbc-primary-btn" data-tbc-action="back-shelf">返回书架</button>',
          '</div>',
        ].join('');
      }
      return;
    }

    const parsed = parseChapters(text);
    runtime.chapters = parsed.chapters;
    runtime.totalChars = parsed.totalChars;
    renderChapterContent(book, book.chapterIndex || 0, book.scrollRatio || 0);
  }

  async function deleteBook(bookId) {
    const idx = state.books.findIndex((b) => b.id === bookId);
    if (idx === -1) return;
    const book = state.books[idx];

    const confirmed = window.confirm('确定从书架移除《' + book.title + '》吗？移除后跨设备也会同步删除。');
    if (!confirmed) return;

    state.books.splice(idx, 1);
    state.deletedBooks[book.id] = Date.now();
    if (runtime.currentBookId === book.id) {
      runtime.currentBookId = '';
      runtime.chapters = [];
    }
    persistState(true);

    await idbDelete(book.id);
    if (book.serverPath) {
      deleteFileFromServer(book.serverPath);
    }

    renderShelfView();
    showToast('已从书架移除');
  }

  // =========================================================================
  // 11. 事件委托与酒馆事件监听
  // =========================================================================

  function bindModalEvents(root) {
    root.addEventListener('pointerdown', (e) => {
      runtime.pointerDownOnBackdrop = Boolean(e.target && e.target.classList && e.target.classList.contains('tbc-backdrop'));
      e.stopPropagation();
    });

    root.addEventListener('wheel', (e) => {
      e.stopPropagation();
    }, { passive: true });

    // 滑块与取色器实时响应
    root.addEventListener('input', (e) => {
      const el = e.target;
      if (!el || !el.getAttribute) return;

      if (el.id === 'tbc-toc-search') {
        runtime.tocKeyword = el.value || '';
        renderTocList();
        return;
      }

      const kind = el.getAttribute('data-tbc-input');
      if (!kind) return;

      if (kind === 'glass-opacity') {
        const pct = clamp(Number(el.value) || 78, 45, 98);
        state.glassOpacity = Number((pct / 100).toFixed(2));
        state.glassEnabled = true;
        state.prefsUpdatedAt = Date.now();
        const v = document.getElementById('tbc-val-opacity');
        if (v) v.textContent = pct + '%';
        applyAppearanceVars();
      } else if (kind === 'glass-blur') {
        const px = clamp(Number(el.value) || 0, 0, 32);
        state.glassBlur = px;
        state.glassEnabled = true;
        state.prefsUpdatedAt = Date.now();
        const v = document.getElementById('tbc-val-blur');
        if (v) v.textContent = px + 'px';
        applyAppearanceVars();
      } else if (kind === 'border-radius') {
        const px = clamp(Number(el.value) || 0, 0, 28);
        state.borderRadius = px;
        state.prefsUpdatedAt = Date.now();
        const v = document.getElementById('tbc-val-radius');
        if (v) v.textContent = px + 'px';
        applyAppearanceVars();
      } else if (kind === 'bg-dim') {
        const pct = clamp(Number(el.value) || 0, 0, 85);
        state.bgDim = Number((pct / 100).toFixed(2));
        state.prefsUpdatedAt = Date.now();
        const v = document.getElementById('tbc-val-bg-dim');
        if (v) v.textContent = pct + '%';
        applyAppearanceVars();
      } else if (kind === 'bg-blur') {
        const px = clamp(Number(el.value) || 0, 0, 20);
        state.bgBlur = px;
        state.prefsUpdatedAt = Date.now();
        const v = document.getElementById('tbc-val-bg-blur');
        if (v) v.textContent = px + 'px';
        applyAppearanceVars();
        const previewImg = document.getElementById('tbc-bg-preview-img');
        if (previewImg) previewImg.classList.toggle('tbc-bg-blurred', px > 0);
      } else if (kind === 'custom-bg' || kind === 'custom-text' || kind === 'custom-accent') {
        const pal = getActivePalette();
        if (state.theme !== 'custom') {
          state.customBg = pal.bg;
          state.customText = pal.text;
          state.customAccent = pal.accent;
          state.theme = 'custom';
        }
        if (kind === 'custom-bg') state.customBg = normalizeHex(el.value, state.customBg);
        if (kind === 'custom-text') state.customText = normalizeHex(el.value, state.customText);
        if (kind === 'custom-accent') state.customAccent = normalizeHex(el.value, state.customAccent);
        state.prefsUpdatedAt = Date.now();
        applyAppearanceVars();
      }
    });

    // 滑块/取色器松手落盘
    root.addEventListener('change', (e) => {
      const el = e.target;
      if (!el || !el.getAttribute) return;
      const kind = el.getAttribute('data-tbc-input');
      if (!kind) return;
      persistState(false);
      if (kind.startsWith('custom-') || kind === 'glass-opacity' || kind === 'glass-blur') {
        if (runtime.settingsOpen) renderSettingsPanel();
        if (runtime.customWinOpen) renderCustomWindow();
      }
    });

    // 统一点击事件委托
    root.addEventListener('click', (e) => {
      e.stopPropagation();

      const target = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('[data-tbc-action]')
        : null;
      if (!target) return;

      const action = target.getAttribute('data-tbc-action');
      if (!action) return;

      if (action !== 'trigger-upload' && action !== 'trigger-bg-upload') {
        e.preventDefault();
      }

      switch (action) {
        case 'backdrop':
          if (state.windowMode === 'modal' && runtime.pointerDownOnBackdrop) closeModal();
          break;
        case 'close-modal':
          closeModal();
          break;
        case 'dismiss-reply':
          runtime.replyReady = false;
          updateReplyBannerUI();
          break;
        case 'toggle-collapse':
          runtime.collapsed = !runtime.collapsed;
          if (runtime.collapsed) closeOverlays();
          applyAppearanceVars();
          renderHeader();
          syncTopbarActiveState();
          break;
        case 'toggle-window-mode':
          setWindowMode(state.windowMode === 'float' ? 'modal' : 'float');
          break;
        case 'set-window-mode':
          setWindowMode(target.getAttribute('data-mode') === 'modal' ? 'modal' : 'float');
          break;
        case 'toggle-glass':
          state.glassEnabled = !state.glassEnabled;
          state.prefsUpdatedAt = Date.now();
          applyAppearanceVars();
          renderSettingsPanel();
          persistState(false);
          break;
        case 'set-read-mode':
          setReadMode(target.getAttribute('data-read-mode') === 'page' ? 'page' : 'scroll');
          break;
        case 'load-prev-chapter':
          loadPrevChapterInScroll();
          break;
        case 'toggle-indent':
          state.textIndent = !state.textIndent;
          state.prefsUpdatedAt = Date.now();
          applyAppearanceVars();
          renderSettingsPanel();
          schedulePagedRelayout();
          persistState(false);
          break;
        case 'toggle-topbar':
          setEntryVisibility('topbar', !state.showInTopbar);
          break;
        case 'toggle-qra':
          setEntryVisibility('qra', !state.showInQrAssistant);
          break;
        case 'trigger-upload': {
          const inp = document.getElementById('tbc-file-input');
          if (inp) {
            inp.value = '';
            inp.click();
          }
          break;
        }
        case 'open-custom-win':
          openCustomWindow();
          break;
        case 'close-custom-win':
          closeCustomWindow();
          break;
        case 'trigger-bg-upload': {
          const inp = document.getElementById('tbc-bg-file-input');
          if (inp) {
            inp.value = '';
            inp.click();
          }
          break;
        }
        case 'clear-bg-image':
          clearBgImage(false);
          break;
        case 'retry-sync-bg':
          retrySyncBgImage();
          break;
        case 'toggle-bg-reader':
          state.applyBgToReader = !state.applyBgToReader;
          state.prefsUpdatedAt = Date.now();
          applyAppearanceVars();
          if (runtime.customWinOpen) renderCustomWindow();
          if (runtime.settingsOpen) renderSettingsPanel();
          persistState(false);
          showToast(state.applyBgToReader ? '阅读过程中将同样统一使用此背景' : '已设为仅书架显示背景图');
          break;
        case 'set-bg-fit': {
          const fit = target.getAttribute('data-fit');
          if (fit === 'cover' || fit === 'contain') {
            state.bgFit = fit;
            state.prefsUpdatedAt = Date.now();
            applyAppearanceVars();
            if (runtime.customWinOpen) renderCustomWindow();
            persistState(false);
          }
          break;
        }
        case 'reset-custom-bg-theme':
          state.theme = DEFAULT_STATE.theme;
          state.customBg = DEFAULT_STATE.customBg;
          state.customText = DEFAULT_STATE.customText;
          state.customAccent = DEFAULT_STATE.customAccent;
          state.applyBgToReader = DEFAULT_STATE.applyBgToReader;
          state.bgFit = DEFAULT_STATE.bgFit;
          state.bgDim = DEFAULT_STATE.bgDim;
          state.bgBlur = DEFAULT_STATE.bgBlur;
          state.prefsUpdatedAt = Date.now();
          clearBgImage(true);
          showToast('已恢复默认背景与配色');
          break;
        case 'open-book': {
          const bookId = target.getAttribute('data-book-id');
          if (bookId) openBook(bookId);
          break;
        }
        case 'delete-book': {
          const bookId = target.getAttribute('data-book-id');
          if (bookId) deleteBook(bookId);
          break;
        }
        case 'retry-sync': {
          const bookId = target.getAttribute('data-book-id');
          if (bookId) retrySyncBook(bookId);
          break;
        }
        case 'back-shelf':
          saveCurrentScrollProgress(true);
          closeOverlays();
          runtime.view = 'shelf';
          renderShelfView();
          break;
        case 'toggle-toc': {
          if (runtime.collapsed) {
            runtime.collapsed = false;
            applyAppearanceVars();
          }
          const opening = !runtime.tocOpen;
          closeOverlays();
          if (opening) {
            runtime.tocOpen = true;
            const searchInp = document.getElementById('tbc-toc-search');
            if (searchInp) searchInp.value = runtime.tocKeyword || '';
            renderTocList();
            document.getElementById('tbc-drawer-mask')?.classList.add('tbc-show');
            document.getElementById('tbc-toc-drawer')?.classList.add('tbc-show');
            renderHeader();
          }
          break;
        }
        case 'toggle-settings': {
          if (runtime.collapsed) {
            runtime.collapsed = false;
            applyAppearanceVars();
          }
          const opening = !runtime.settingsOpen;
          closeOverlays();
          if (opening) {
            runtime.settingsOpen = true;
            renderSettingsPanel();
            document.getElementById('tbc-drawer-mask')?.classList.add('tbc-show');
            document.getElementById('tbc-settings-panel')?.classList.add('tbc-show');
            renderHeader();
          }
          break;
        }
        case 'close-overlays':
          closeOverlays();
          break;
        case 'jump-chapter': {
          const idx = Number(target.getAttribute('data-chapter-idx'));
          const book = state.books.find((b) => b.id === runtime.currentBookId);
          if (book && !Number.isNaN(idx)) {
            closeOverlays();
            renderChapterContent(book, idx, 0);
          }
          break;
        }
        case 'prev-chapter': {
          const book = state.books.find((b) => b.id === runtime.currentBookId);
          if (book && (Number(book.chapterIndex) || 0) > 0) {
            renderChapterContent(book, (Number(book.chapterIndex) || 0) - 1, 0);
          }
          break;
        }
        case 'next-chapter': {
          const book = state.books.find((b) => b.id === runtime.currentBookId);
          if (book && (Number(book.chapterIndex) || 0) < runtime.chapters.length - 1) {
            renderChapterContent(book, (Number(book.chapterIndex) || 0) + 1, 0);
          }
          break;
        }
        case 'font-dec':
          state.fontSize = clamp(state.fontSize - 1, 13, 28);
          state.prefsUpdatedAt = Date.now();
          applyAppearanceVars();
          renderSettingsPanel();
          schedulePagedRelayout();
          persistState(false);
          break;
        case 'font-inc':
          state.fontSize = clamp(state.fontSize + 1, 13, 28);
          state.prefsUpdatedAt = Date.now();
          applyAppearanceVars();
          renderSettingsPanel();
          schedulePagedRelayout();
          persistState(false);
          break;
        case 'lh-dec':
          state.lineHeight = Number(clamp(state.lineHeight - 0.1, 1.4, 2.4).toFixed(1));
          state.prefsUpdatedAt = Date.now();
          applyAppearanceVars();
          renderSettingsPanel();
          schedulePagedRelayout();
          persistState(false);
          break;
        case 'lh-inc':
          state.lineHeight = Number(clamp(state.lineHeight + 0.1, 1.4, 2.4).toFixed(1));
          state.prefsUpdatedAt = Date.now();
          applyAppearanceVars();
          renderSettingsPanel();
          schedulePagedRelayout();
          persistState(false);
          break;
        case 'set-theme': {
          const theme = target.getAttribute('data-theme');
          if (['auto', 'dark', 'sepia', 'light', 'custom'].includes(theme)) {
            state.theme = theme;
            state.prefsUpdatedAt = Date.now();
            applyAppearanceVars();
            if (runtime.settingsOpen) renderSettingsPanel();
            if (runtime.customWinOpen) renderCustomWindow();
            persistState(false);
          }
          break;
        }
        case 'set-font': {
          const f = target.getAttribute('data-font');
          if (['sans', 'serif', 'kai'].includes(f)) {
            state.fontFamily = f;
            state.prefsUpdatedAt = Date.now();
            applyAppearanceVars();
            renderSettingsPanel();
            schedulePagedRelayout();
            persistState(false);
          }
          break;
        }
        case 'reset-float-pos':
          resetFloatGeometry();
          break;
        case 'reset-defaults':
          resetAppearanceDefaults();
          break;
        default:
          break;
      }
    });

    const fileInput = document.getElementById('tbc-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target.files);
      });
    }

    const bgFileInput = document.getElementById('tbc-bg-file-input');
    if (bgFileInput) {
      bgFileInput.addEventListener('change', (e) => {
        handleBgImageUpload(e.target.files);
      });
    }

    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (scrollEl) {
      scrollEl.addEventListener('scroll', () => {
        if (state.readMode === 'scroll' && !runtime.scrollAppendRafPending) {
          runtime.scrollAppendRafPending = true;
          requestAnimationFrame(() => {
            runtime.scrollAppendRafPending = false;
            maybeAppendNextChapterInScroll();
          });
        }
        if (runtime.scrollSaveTimer) clearTimeout(runtime.scrollSaveTimer);
        runtime.scrollSaveTimer = setTimeout(() => {
          saveCurrentScrollProgress(false);
        }, 420);
      }, { passive: true });

      // 左右分页模式：滚轮翻页（节流防连跳）
      scrollEl.addEventListener('wheel', (e) => {
        if (runtime.view !== 'reader' || state.readMode !== 'page') return;
        if (runtime.tocOpen || runtime.settingsOpen || runtime.customWinOpen) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) < 6) return;
        e.preventDefault();
        e.stopPropagation();
        const now = Date.now();
        if (now < runtime.pageWheelLockUntil) return;
        runtime.pageWheelLockUntil = now + 240;
        goToPage(runtime.pageIdx + (delta > 0 ? 1 : -1), true);
      }, { passive: false });

      // 左右分页模式：滑动 + 点击屏幕左右 1/3 翻页（防选字误触）
      scrollEl.addEventListener('pointerdown', (e) => {
        if (runtime.view !== 'reader' || state.readMode !== 'page') return;
        if (runtime.tocOpen || runtime.settingsOpen || runtime.customWinOpen) return;
        if (e.button !== undefined && e.button !== 0) return;
        if (e.target && typeof e.target.closest === 'function' && e.target.closest('button, a, input, [data-tbc-action]')) {
          return;
        }
        runtime.pageSwipe = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startTime: Date.now(),
          dragging: false,
          dx: 0,
        };
      });

      scrollEl.addEventListener('pointermove', (e) => {
        const sw = runtime.pageSwipe;
        if (!sw || sw.pointerId !== e.pointerId) return;
        if (state.readMode !== 'page') {
          runtime.pageSwipe = null;
          return;
        }
        const dx = e.clientX - sw.startX;
        const dy = e.clientY - sw.startY;
        sw.dx = dx;
        if (!sw.dragging && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          const selText = window.getSelection ? String(window.getSelection()).trim() : '';
          if (selText) {
            runtime.pageSwipe = null;
            return;
          }
          sw.dragging = true;
        }
        if (sw.dragging) {
          const track = document.getElementById('tbc-page-track');
          if (track) {
            track.classList.remove('tbc-page-anim');
            const base = -runtime.pageIdx * runtime.pageStep;
            track.style.transform = 'translate3d(' + Math.round(base + dx * 0.45) + 'px, 0, 0)';
          }
        }
      });

      const finishPageSwipe = (e) => {
        const sw = runtime.pageSwipe;
        if (!sw) return;
        if (e && e.pointerId !== undefined && sw.pointerId !== e.pointerId) return;
        runtime.pageSwipe = null;
        if (runtime.view !== 'reader' || state.readMode !== 'page') return;

        const dx = (e ? e.clientX : sw.startX) - sw.startX;
        const dy = (e ? e.clientY : sw.startY) - sw.startY;
        const dt = Date.now() - sw.startTime;

        if (sw.dragging) {
          if (dx < -40) {
            goToPage(runtime.pageIdx + 1, true);
          } else if (dx > 40) {
            goToPage(runtime.pageIdx - 1, true);
          } else {
            goToPage(runtime.pageIdx, true);
          }
          return;
        }

        // 轻点屏幕左右 1/3 区域翻页（中间 1/3 留白不误触；有选中文字时不翻页）
        if (Math.hypot(dx, dy) < 10 && dt < 360) {
          const selText = window.getSelection ? String(window.getSelection()).trim() : '';
          if (selText) return;
          const rect = scrollEl.getBoundingClientRect();
          if (rect.width > 0) {
            const relX = (e ? e.clientX : sw.startX) - rect.left;
            if (relX < rect.width * 0.33) {
              goToPage(runtime.pageIdx - 1, true);
            } else if (relX > rect.width * 0.67) {
              goToPage(runtime.pageIdx + 1, true);
            }
          }
        }
      };

      scrollEl.addEventListener('pointerup', finishPageSwipe);
      scrollEl.addEventListener('pointercancel', () => {
        if (runtime.pageSwipe && runtime.pageSwipe.dragging) {
          goToPage(runtime.pageIdx, true);
        }
        runtime.pageSwipe = null;
      });

      // 监听阅读区尺寸变化自动重算分页
      if (typeof ResizeObserver !== 'undefined') {
        try {
          runtime.pageResizeObserver = new ResizeObserver(() => {
            if (runtime.isOpen && runtime.view === 'reader' && state.readMode === 'page') {
              schedulePagedRelayout();
            }
          });
          runtime.pageResizeObserver.observe(scrollEl);
        } catch (e) {}
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && runtime.isOpen && runtime.view === 'reader') {
        saveCurrentScrollProgress(true);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!runtime.isOpen && !runtime.customWinOpen) return;
      const tag = (e.target && e.target.tagName) || '';
      if (e.key === 'Escape') {
        if (runtime.customWinOpen) {
          e.preventDefault();
          closeCustomWindow();
        } else if (runtime.tocOpen || runtime.settingsOpen) {
          e.preventDefault();
          closeOverlays();
        } else if (state.windowMode === 'modal') {
          e.preventDefault();
          closeModal();
        }
      } else if (runtime.isOpen && runtime.view === 'reader' && !runtime.customWinOpen && !runtime.tocOpen && !runtime.settingsOpen && !runtime.collapsed) {
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        const book = state.books.find((b) => b.id === runtime.currentBookId);
        if (!book) return;
        if (state.readMode === 'page') {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goToPage(runtime.pageIdx - 1, true);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            goToPage(runtime.pageIdx + 1, true);
          }
        } else {
          if (e.key === 'ArrowLeft' && (Number(book.chapterIndex) || 0) > 0) {
            e.preventDefault();
            renderChapterContent(book, (Number(book.chapterIndex) || 0) - 1, 0);
          } else if (e.key === 'ArrowRight' && (Number(book.chapterIndex) || 0) < runtime.chapters.length - 1) {
            e.preventDefault();
            renderChapterContent(book, (Number(book.chapterIndex) || 0) + 1, 0);
          }
        }
      }
    });
  }

  function isLatestMessageFromAI() {
    try {
      const ctx = getCtx();
      const chat = ctx?.chat;
      if (!Array.isArray(chat) || chat.length === 0) return false;
      for (let i = chat.length - 1; i >= 0; i--) {
        const m = chat[i];
        if (!m || m.role === 'system') continue;
        return !m.is_user && m.role !== 'user';
      }
    } catch (e) {}
    return false;
  }

  function triggerReplyReadyNotice() {
    const now = Date.now();
    if (now - runtime.lastReplyNoticeAt < 1500) return;
    runtime.lastReplyNoticeAt = now;
    if (runtime.isOpen) {
      runtime.replyReady = true;
      updateReplyBannerUI();
    }
  }

  function bindSillyTavernEvents() {
    const { eventSource, event_types } = getEventBus();
    if (!eventSource || !event_types) return;

    try {
      if (event_types.GENERATION_STARTED) {
        eventSource.on(event_types.GENERATION_STARTED, () => {
          runtime.aiGenerating = true;
          runtime.replyReady = false;
          updateReplyBannerUI();
        });
      }

      if (event_types.GENERATION_STOPPED) {
        eventSource.on(event_types.GENERATION_STOPPED, () => {
          runtime.aiGenerating = false;
        });
      }

      if (event_types.MESSAGE_RECEIVED) {
        eventSource.on(event_types.MESSAGE_RECEIVED, () => {
          const wasGen = runtime.aiGenerating;
          runtime.aiGenerating = false;
          if (wasGen || isLatestMessageFromAI()) {
            triggerReplyReadyNotice();
          }
        });
      }

      if (event_types.GENERATION_ENDED) {
        eventSource.on(event_types.GENERATION_ENDED, () => {
          const wasGen = runtime.aiGenerating;
          runtime.aiGenerating = false;
          if (wasGen) {
            triggerReplyReadyNotice();
          }
        });
      }

    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] bindSillyTavernEvents failed:', e);
    }
  }

  // =========================================================================
  // 12. 安全初始化（APP_READY + 轮询兜底 + 幂等）
  // =========================================================================

  function init() {
    loadAndMergeState();
    mountModalRoot();
    mountEntryButtons();
    mountExtensionsSettingsPanel();
    bindSillyTavernEvents();
    registerSlashCommandSafe();
    ensureBgImageLoaded();

    setTimeout(() => {
      try {
        if (state.showInTopbar && !document.getElementById(TOPBAR_BTN_ID)) {
          mountTopbarButton();
        }
        if (state.showInQrAssistant && !document.getElementById(QRA_BTN_ID)) {
          registerQrAssistantApi();
        }
        if (!document.getElementById(EXT_PANEL_ID)) {
          mountExtensionsSettingsPanel();
        }
        if (state.theme === 'auto') {
          applyAppearanceVars();
        }
        registerSlashCommandSafe();
      } catch (e) {}
    }, 1600);

    console.info('[' + PLUGIN_NAME + '] v' + PLUGIN_VERSION + ' initialized. Changelog:', CHANGELOG[0]?.version);
  }

  function fireInit() {
    if (initialized) return;
    initialized = true;
    try {
      init();
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] init error:', e);
    }
  }

  // 尽早注册 QR助手 第三方 API，避免因插件加载顺序晚于 QR助手 扫描而漏掉
  try {
    let earlyQraEnabled = true;
    try {
      const cached = window.localStorage?.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Number(parsed.version) >= 3 && parsed.showInQrAssistant === false) {
          earlyQraEnabled = false;
        }
      }
    } catch (e) {}
    if (earlyQraEnabled) {
      state.showInQrAssistant = true;
      registerQrAssistantApi();
    }
  } catch (e) {}

  try {
    const bus = getEventBus();
    if (bus.eventSource && bus.event_types && bus.event_types.APP_READY) {
      bus.eventSource.on(bus.event_types.APP_READY, fireInit);
    }
  } catch (e) {}

  const t0 = Date.now();
  const iv = setInterval(() => {
    const ready = Boolean(
      document.body &&
      (document.getElementById('top-settings-holder') || window.extension_settings || window.SillyTavern)
    );
    if (ready || Date.now() - t0 > 4000) {
      clearInterval(iv);
      fireInit();
    }
  }, 250);
})();
