(() => {
  'use strict';

  const PLUGIN_ID = 'tea-break-corner';
  const PLUGIN_NAME = '茶歇角';
  const PLUGIN_VERSION = '1.0.1';
  const STORAGE_KEY = 'tbc_state_v1';
  const IDB_NAME = 'tbc_novel_cache_v1';
  const IDB_STORE = 'novels';
  const ROOT_ID = 'tbc-root';
  const TOPBAR_BTN_ID = 'tbc-entry-topbar';
  const QR_BTN_ID = 'tbc-entry-qr';
  const EXT_PANEL_ID = 'tbc-ext-settings-panel';

  const CHANGELOG = [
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

  const DEFAULT_STATE = {
    version: 1,
    entryPosition: 'topbar', // 'topbar' | 'qr'
    theme: 'dark',           // 'dark' | 'sepia' | 'light'
    fontSize: 16,
    lineHeight: 1.8,
    books: [],
    deletedBooks: {},
    lastOpenBookId: '',
    prefsUpdatedAt: 0,
  };

  // 纯内联扁平 SVG 图标库（不使用任何 emoji）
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
  };

  // 运行态
  let initialized = false;
  let state = cloneDeep(DEFAULT_STATE);
  let runtime = {
    isOpen: false,
    view: 'shelf', // 'shelf' | 'reader'
    currentBookId: '',
    chapters: [],  // [{ title, content, startChar, length }]
    totalChars: 0,
    tocOpen: false,
    settingsOpen: false,
    aiGenerating: false,
    replyReady: false,
    lastReplyNoticeAt: 0,
    toastTimer: null,
    scrollSaveTimer: null,
    qrObserver: null,
    qrRefreshTimer: null,
    pointerDownOnBackdrop: false,
    idbPromise: null,
  };

  // =========================================================================
  // 1. 基础工具函数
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
  // 2. IndexedDB 本地正文缓存（秒开 + 离线兜底）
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
        req.onerror = () => {
          console.warn('[' + PLUGIN_NAME + '] IndexedDB open error:', req.error);
          resolve(null);
        };
      } catch (e) {
        console.warn('[' + PLUGIN_NAME + '] IndexedDB unavailable:', e);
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
  // 3. 编码检测、Base64 与酒馆服务端文件同步
  // =========================================================================

  function decodeTxtBuffer(buffer) {
    const bytes = new Uint8Array(buffer);
    let text = '';

    // 优先检查 BOM
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      text = new TextDecoder('utf-8').decode(bytes.subarray(3));
    } else if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
      text = new TextDecoder('utf-16le').decode(bytes.subarray(2));
    } else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
      text = new TextDecoder('utf-16be').decode(bytes.subarray(2));
    } else {
      // 严格 UTF-8 检测，失败则回退 GB18030 / GBK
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
      try {
        json = await res.json();
      } catch (e) {
        json = null;
      }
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
      const res = await fetch(serverPath, {
        method: 'GET',
        credentials: 'same-origin',
      });
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      return decodeTxtBuffer(buf);
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] fetchTextFromServer error:', e);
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
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] deleteFileFromServer ignored:', e);
    }
  }

  // =========================================================================
  // 4. 双重持久化 + 跨设备时间戳合并（extension_settings + localStorage）
  // =========================================================================

  function sanitizeState(raw) {
    const s = Object.assign(cloneDeep(DEFAULT_STATE), raw && typeof raw === 'object' ? raw : {});
    s.entryPosition = s.entryPosition === 'qr' ? 'qr' : 'topbar';
    s.theme = ['dark', 'sepia', 'light'].includes(s.theme) ? s.theme : 'dark';
    s.fontSize = clamp(Number(s.fontSize) || 16, 13, 26);
    s.lineHeight = clamp(Number(s.lineHeight) || 1.8, 1.4, 2.4);
    s.books = Array.isArray(s.books) ? s.books.filter((b) => b && b.id && b.title) : [];
    s.deletedBooks = s.deletedBooks && typeof s.deletedBooks === 'object' ? s.deletedBooks : {};
    s.lastOpenBookId = typeof s.lastOpenBookId === 'string' ? s.lastOpenBookId : '';
    s.prefsUpdatedAt = Number(s.prefsUpdatedAt) || 0;
    return s;
  }

  function mergeStates(remoteRaw, localRaw) {
    const remote = remoteRaw ? sanitizeState(remoteRaw) : null;
    const local = localRaw ? sanitizeState(localRaw) : null;

    if (!remote && !local) return cloneDeep(DEFAULT_STATE);
    if (!remote) return local;
    if (!local) return remote;

    // 合并删除标记（谁更新听谁的）
    const deletedBooks = Object.assign({}, remote.deletedBooks);
    for (const id of Object.keys(local.deletedBooks)) {
      deletedBooks[id] = Math.max(Number(deletedBooks[id]) || 0, Number(local.deletedBooks[id]) || 0);
    }

    // 合并书单与每本书的阅读进度（按 updatedAt 取最新，且保留 serverPath）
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
          } else {
            if (!prev.serverPath && b.serverPath) prev.serverPath = b.serverPath;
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

    return sanitizeState({
      version: 1,
      entryPosition: prefSrc.entryPosition,
      theme: prefSrc.theme,
      fontSize: prefSrc.fontSize,
      lineHeight: prefSrc.lineHeight,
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
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] localStorage read failed:', e);
    }

    let remoteRaw = null;
    try {
      const extRoot = getExtSettingsRoot();
      if (extRoot && extRoot[PLUGIN_ID]) {
        remoteRaw = extRoot[PLUGIN_ID];
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] extension_settings read failed:', e);
    }

    state = mergeStates(remoteRaw, localRaw);

    // 清理超过 90 天的旧删除标记，防止对象无限膨胀
    const cutoff = Date.now() - 90 * 24 * 3600 * 1000;
    for (const id of Object.keys(state.deletedBooks)) {
      if (Number(state.deletedBooks[id]) < cutoff) {
        delete state.deletedBooks[id];
      }
    }
  }

  function persistState(immediate) {
    const snapshot = cloneDeep(state);

    // 1. 先写 localStorage 备份
    try {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] localStorage save failed:', e);
    }

    // 2. 再写酒馆 extension_settings（跨设备同步核心）
    try {
      const extRoot = getExtSettingsRoot();
      if (extRoot) {
        extRoot[PLUGIN_ID] = snapshot;
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] extension_settings assign failed:', e);
    }

    // 3. 依次触发所有可用保存函数（不提前 break）
    const ctx = getCtx();
    const saveFns = [];
    if (immediate) {
      if (typeof ctx?.saveSettings === 'function') saveFns.push(() => ctx.saveSettings());
      if (typeof window.saveSettings === 'function') saveFns.push(() => window.saveSettings());
    }
    if (typeof ctx?.saveSettingsDebounced === 'function') saveFns.push(() => ctx.saveSettingsDebounced());
    if (typeof window.saveSettingsDebounced === 'function') saveFns.push(() => window.saveSettingsDebounced());

    for (const fn of saveFns) {
      try {
        fn();
      } catch (e) {
        console.warn('[' + PLUGIN_NAME + '] saveSettings call failed:', e);
      }
    }
  }

  // =========================================================================
  // 5. 智能分章与长文档切片（避免单章过大卡顿）
  // =========================================================================

  const CHAPTER_HEADING_RE = /^(?:第\s*[零〇一二三四五六七八九十百千万两0-9]+\s*[章节回卷集幕部篇](?:[\s　:：\-—·.,，、].*)?|(?:楔子|序章|序言|序幕|引子|前言|尾声|终章|后记|番外|外传)(?:[\s　:：\-—·.,，、].*)?|(?:Chapter|CHAPTER|Prologue|Epilogue)\s*[0-9IVXivx]+(?:[\s:：\-—.].*)?)$/;

  function sliceLongBlock(title, rawText, chunkTarget) {
    const lines = rawText.split('\n');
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
          rawChapters.push({
            title: currentTitle || '序言',
            content: body,
          });
        }
        currentTitle = trimmed;
        currentLines = [];
      } else {
        currentLines.push(line);
      }
    }

    const lastBody = currentLines.join('\n').trim();
    if (currentTitle || lastBody.length > 0) {
      rawChapters.push({
        title: currentTitle || '',
        content: lastBody,
      });
    }

    // 对未分章或单章超过 15000 字的内容按 ~6000 字平滑切片
    const finalChapters = [];
    const CHUNK_TARGET = 6000;
    const SPLIT_THRESHOLD = 15000;

    if (rawChapters.length === 1 && !rawChapters[0].title) {
      const parts = sliceLongBlock('', rawChapters[0].content, CHUNK_TARGET);
      for (const p of parts) finalChapters.push(p);
    } else {
      for (const ch of rawChapters) {
        if (ch.content.length > SPLIT_THRESHOLD) {
          const parts = sliceLongBlock(ch.title || '正文', ch.content, CHUNK_TARGET);
          for (const p of parts) finalChapters.push(p);
        } else {
          finalChapters.push({
            title: ch.title || '正文',
            content: ch.content,
          });
        }
      }
    }

    // 计算每章偏移量用于总体百分比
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
  // 6. DOM 挂载：弹窗根容器 + 入口按钮（顶部栏 / 快捷回复栏）+ 扩展设置卡
  // =========================================================================

  function mountModalRoot() {
    if (document.getElementById(ROOT_ID)) return;
    const root = document.createElement('div');
    root.id = ROOT_ID;
    root.setAttribute('data-theme', state.theme);
    root.innerHTML = [
      '<div class="tbc-backdrop" data-tbc-action="backdrop"></div>',
      '<div class="tbc-modal" role="dialog" aria-modal="true" aria-label="茶歇角小说书架">',
      '  <div class="tbc-header" id="tbc-header"></div>',
      '  <div class="tbc-reply-banner" id="tbc-reply-banner">',
      '    <div class="tbc-reply-info" data-tbc-action="close-modal">',
      '      <span class="tbc-reply-dot"></span>',
      '      <span>AI 回复已完成</span>',
      '    </div>',
      '    <div class="tbc-reply-actions">',
      '      <button type="button" class="tbc-reply-go" data-tbc-action="close-modal">返回聊天</button>',
      '      <button type="button" class="tbc-reply-dismiss" data-tbc-action="dismiss-reply" title="忽略提示">' + ICONS.close + '</button>',
      '    </div>',
      '  </div>',
      '  <div class="tbc-body" id="tbc-body">',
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
      '      <div class="tbc-toc-list" id="tbc-toc-list"></div>',
      '    </aside>',
      '    <div class="tbc-settings-panel" id="tbc-settings-panel"></div>',
      '  </div>',
      '  <div class="tbc-toast" id="tbc-toast"></div>',
      '  <input type="file" id="tbc-file-input" class="tbc-file-input" accept=".txt,text/plain" multiple />',
      '</div>',
    ].join('\n');

    document.body.appendChild(root);
    applyReadingStyleVars();
    bindModalEvents(root);
  }

  function applyReadingStyleVars() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;
    root.setAttribute('data-theme', state.theme);
    root.style.setProperty('--tbc-font-size', state.fontSize + 'px');
    root.style.setProperty('--tbc-line-height', String(state.lineHeight));
  }

  function removeEntryButtons() {
    const topBtn = document.getElementById(TOPBAR_BTN_ID);
    if (topBtn && topBtn.parentNode) topBtn.parentNode.removeChild(topBtn);
    const qrBtn = document.getElementById(QR_BTN_ID);
    if (qrBtn && qrBtn.parentNode) qrBtn.parentNode.removeChild(qrBtn);
  }

  function findVisibleQrContainer() {
    const qrBar = document.getElementById('qr--bar');
    if (!qrBar) return null;
    const style = window.getComputedStyle(qrBar);
    if (style.display === 'none' || style.visibility === 'hidden') return null;
    // 优先挂进 .qr--buttons，没有则直接挂 #qr--bar
    const inner = qrBar.querySelector('.qr--buttons');
    return inner || qrBar;
  }

  function mountEntryButton() {
    removeEntryButtons();

    let placedInQr = false;
    if (state.entryPosition === 'qr') {
      const qrContainer = findVisibleQrContainer();
      if (qrContainer) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = QR_BTN_ID;
        btn.className = 'qr--button menu_button interactable tbc-qr-btn';
        btn.title = '打开茶歇角小说书架';
        btn.innerHTML = ICONS.book + '<span>茶歇角</span>';
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openModal();
        });
        qrContainer.appendChild(btn);
        placedInQr = true;
      }
    }

    if (!placedInQr) {
      const topHolder =
        document.getElementById('top-settings-holder') ||
        document.getElementById('top-bar') ||
        document.getElementById('leftSendForm') ||
        document.getElementById('rightSendForm');
      if (topHolder) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = TOPBAR_BTN_ID;
        btn.className = 'tbc-topbar-btn interactable';
        btn.title = '茶歇角 · 小说书架';
        btn.setAttribute('aria-label', '打开茶歇角小说书架');
        btn.innerHTML = ICONS.book;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          openModal();
        });
        topHolder.appendChild(btn);
      }
    }
  }

  function setupQrObserver() {
    if (runtime.qrObserver) {
      try { runtime.qrObserver.disconnect(); } catch (e) {}
      runtime.qrObserver = null;
    }
    const target = document.getElementById('qr--bar') || document.getElementById('send_form');
    if (!target || typeof MutationObserver === 'undefined') return;

    runtime.qrObserver = new MutationObserver(() => {
      if (state.entryPosition !== 'qr') return;
      if (document.getElementById(QR_BTN_ID)) return;
      if (runtime.qrRefreshTimer) clearTimeout(runtime.qrRefreshTimer);
      runtime.qrRefreshTimer = setTimeout(() => {
        if (state.entryPosition === 'qr' && !document.getElementById(QR_BTN_ID)) {
          mountEntryButton();
        }
      }, 250);
    });
    runtime.qrObserver.observe(target, { childList: true, subtree: false, attributes: true, attributeFilter: ['style', 'class'] });
  }

  function mountExtensionsSettingsPanel() {
    if (document.getElementById(EXT_PANEL_ID)) return;
    const container =
      document.getElementById('extensions_settings2') ||
      document.getElementById('extensions_settings');
    if (!container) return;

    const panel = document.createElement('div');
    panel.id = EXT_PANEL_ID;
    panel.className = 'tbc-ext-panel';
    panel.innerHTML = [
      '<div class="tbc-ext-header">',
      '  <span class="tbc-ext-title">' + ICONS.book + '<span>' + PLUGIN_NAME + '</span></span>',
      '  <span class="tbc-ext-ver">v' + PLUGIN_VERSION + '</span>',
      '</div>',
      '<div class="tbc-ext-row">',
      '  <span class="tbc-ext-label">入口收纳位置</span>',
      '  <select id="tbc-ext-entry-select" class="text_pole" style="width:auto;min-width:130px;margin:0;">',
      '    <option value="topbar">酒馆顶部栏</option>',
      '    <option value="qr">快捷回复栏</option>',
      '  </select>',
      '</div>',
      '<div class="tbc-ext-actions">',
      '  <button type="button" id="tbc-ext-open-btn" class="menu_button">打开小说书架</button>',
      '  <button type="button" id="tbc-ext-reset-btn" class="menu_button">恢复默认外观</button>',
      '</div>',
    ].join('\n');

    container.appendChild(panel);

    const sel = document.getElementById('tbc-ext-entry-select');
    if (sel) {
      sel.value = state.entryPosition;
      sel.addEventListener('change', () => {
        updateEntryPosition(sel.value === 'qr' ? 'qr' : 'topbar');
      });
    }

    const openBtn = document.getElementById('tbc-ext-open-btn');
    if (openBtn) {
      openBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal();
      });
    }

    const resetBtn = document.getElementById('tbc-ext-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.preventDefault();
        resetAppearanceDefaults();
      });
    }
  }

  function syncExtSettingsUI() {
    const sel = document.getElementById('tbc-ext-entry-select');
    if (sel) sel.value = state.entryPosition;
  }

  // =========================================================================
  // 7. 弹窗渲染逻辑（书架 / 阅读 / 目录 / 设置）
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

    if (runtime.view === 'shelf') {
      header.innerHTML = [
        '<div class="tbc-header-left">',
        '  <span class="tbc-brand">' + ICONS.book + '<span>' + PLUGIN_NAME + '</span></span>',
        '</div>',
        '<div class="tbc-header-right">',
        '  <button type="button" class="tbc-primary-btn" data-tbc-action="trigger-upload">' + ICONS.upload + '<span>上传小说</span></button>',
        '  <button type="button" class="tbc-icon-btn' + (runtime.settingsOpen ? ' tbc-active' : '') + '" data-tbc-action="toggle-settings" title="设置">' + ICONS.settings + '</button>',
        '  <button type="button" class="tbc-icon-btn" data-tbc-action="close-modal" title="关闭返回聊天">' + ICONS.close + '</button>',
        '</div>',
      ].join('');
    } else {
      const book = state.books.find((b) => b.id === runtime.currentBookId);
      const title = book ? book.title : '阅读中';
      header.innerHTML = [
        '<div class="tbc-header-left">',
        '  <button type="button" class="tbc-icon-btn" data-tbc-action="back-shelf" title="返回书架">' + ICONS.back + '<span>书架</span></button>',
        '  <span class="tbc-header-title" title="' + escapeHtml(title) + '">' + escapeHtml(title) + '</span>',
        '</div>',
        '<div class="tbc-header-right">',
        '  <button type="button" class="tbc-icon-btn' + (runtime.tocOpen ? ' tbc-active' : '') + '" data-tbc-action="toggle-toc" title="章节目录">' + ICONS.toc + '</button>',
        '  <button type="button" class="tbc-icon-btn' + (runtime.settingsOpen ? ' tbc-active' : '') + '" data-tbc-action="toggle-settings" title="阅读设置">' + ICONS.settings + '</button>',
        '  <button type="button" class="tbc-icon-btn" data-tbc-action="close-modal" title="关闭返回聊天">' + ICONS.close + '</button>',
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
    renderHeader();

    const books = state.books.slice().sort(
      (a, b) => (Number(b.lastReadAt || b.addedAt) || 0) - (Number(a.lastReadAt || a.addedAt) || 0)
    );

    if (books.length === 0) {
      shelfEl.innerHTML = [
        '<div class="tbc-empty">',
        '  ' + ICONS.book,
        '  <div class="tbc-empty-title">书架还是空的</div>',
        '  <div class="tbc-empty-desc">上传本地 .txt 小说后，在等待 AI 回复的空档里随时点开阅读；手机和电脑访问同一酒馆网址时可自动同步书单与进度。</div>',
        '  <button type="button" class="tbc-primary-btn" data-tbc-action="trigger-upload">' + ICONS.upload + '<span>选择 .txt 小说</span></button>',
        '</div>',
        '<div class="tbc-shelf-footer">',
        '  <span>' + PLUGIN_NAME + ' · 纯净本地阅读</span>',
        '  <span>v' + PLUGIN_VERSION + '</span>',
        '</div>',
      ].join('');
      return;
    }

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
      '<div class="tbc-shelf-toolbar">',
      '  <span class="tbc-shelf-hint">共 ' + books.length + ' 本小说 · 点击书名即可接着上次进度阅读</span>',
      '</div>',
      '<div class="tbc-book-list">' + cards + '</div>',
      '<div class="tbc-shelf-footer">',
      '  <span>' + PLUGIN_NAME + ' · 纯净本地阅读</span>',
      '  <span>v' + PLUGIN_VERSION + '</span>',
      '</div>',
    ].join('');
  }

  function renderSettingsPanel() {
    const panel = document.getElementById('tbc-settings-panel');
    if (!panel) return;

    panel.innerHTML = [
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
      '  <span class="tbc-setting-label">底色</span>',
      '  <div class="tbc-seg-group">',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'dark' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="dark">夜间</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'sepia' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="sepia">护眼</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.theme === 'light' ? ' tbc-active' : '') + '" data-tbc-action="set-theme" data-theme="light">日间</button>',
      '  </div>',
      '</div>',
      '<div class="tbc-setting-divider"></div>',
      '<div class="tbc-setting-row">',
      '  <span class="tbc-setting-label">入口位置</span>',
      '  <div class="tbc-seg-group">',
      '    <button type="button" class="tbc-seg-btn' + (state.entryPosition === 'topbar' ? ' tbc-active' : '') + '" data-tbc-action="set-entry" data-entry="topbar">顶部栏</button>',
      '    <button type="button" class="tbc-seg-btn' + (state.entryPosition === 'qr' ? ' tbc-active' : '') + '" data-tbc-action="set-entry" data-entry="qr">快捷回复</button>',
      '  </div>',
      '</div>',
      '<button type="button" class="tbc-reset-link" data-tbc-action="reset-defaults">恢复默认设置</button>',
    ].join('');
  }

  function renderTocList() {
    const listEl = document.getElementById('tbc-toc-list');
    if (!listEl) return;
    const book = state.books.find((b) => b.id === runtime.currentBookId);
    const curIdx = book ? (Number(book.chapterIndex) || 0) : 0;

    listEl.innerHTML = runtime.chapters.map((ch, idx) => {
      const cls = idx === curIdx ? 'tbc-toc-item tbc-current' : 'tbc-toc-item';
      return '<button type="button" class="' + cls + '" data-tbc-action="jump-chapter" data-chapter-idx="' + idx + '">' + escapeHtml(ch.title) + '</button>';
    }).join('');

    // 自动滚到当前章节附近
    const activeItem = listEl.querySelector('.tbc-current');
    if (activeItem && typeof activeItem.scrollIntoView === 'function') {
      try {
        activeItem.scrollIntoView({ block: 'center' });
      } catch (e) {}
    }
  }

  function renderChapterContent(book, chapterIndex, restoreScrollRatio) {
    const scrollEl = document.getElementById('tbc-reader-scroll');
    const footerEl = document.getElementById('tbc-reader-footer');
    if (!scrollEl || !footerEl) return;

    const total = runtime.chapters.length;
    const idx = clamp(Number(chapterIndex) || 0, 0, Math.max(0, total - 1));
    const ch = runtime.chapters[idx];
    if (!ch) return;

    const paragraphs = ch.content
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const bodyHtml = paragraphs.length > 0
      ? paragraphs.map((p) => '<p>' + escapeHtml(p) + '</p>').join('')
      : '<p>（本章节暂无正文内容）</p>';

    scrollEl.innerHTML = [
      '<h2 class="tbc-chapter-heading">' + escapeHtml(ch.title) + '</h2>',
      '<div class="tbc-chapter-content">' + bodyHtml + '</div>',
    ].join('');

    const pct = calcBookPercent(idx, restoreScrollRatio || 0);
    footerEl.innerHTML = [
      '<button type="button" class="tbc-nav-btn" data-tbc-action="prev-chapter"' + (idx <= 0 ? ' disabled' : '') + '>' + ICONS.prev + '<span>上一章</span></button>',
      '<span class="tbc-progress-label" id="tbc-progress-label">第 ' + (idx + 1) + ' / ' + total + ' 章 · ' + pct + '%</span>',
      '<button type="button" class="tbc-nav-btn" data-tbc-action="next-chapter"' + (idx >= total - 1 ? ' disabled' : '') + '><span>下一章</span>' + ICONS.next + '</button>',
    ].join('');

    // 恢复滚动位置
    requestAnimationFrame(() => {
      const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
      if (restoreScrollRatio && maxScroll > 0) {
        scrollEl.scrollTop = Math.round(clamp(restoreScrollRatio, 0, 1) * maxScroll);
      } else {
        scrollEl.scrollTop = 0;
      }
    });

    // 更新书本进度元数据
    book.chapterIndex = idx;
    book.chapterTitle = ch.title;
    book.scrollRatio = clamp(Number(restoreScrollRatio) || 0, 0, 1);
    book.percent = pct;
    book.lastReadAt = Date.now();
    book.updatedAt = Date.now();
    state.lastOpenBookId = book.id;
    persistState(false);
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

    const maxScroll = scrollEl.scrollHeight - scrollEl.clientHeight;
    const ratio = maxScroll > 10 ? clamp(scrollEl.scrollTop / maxScroll, 0, 1) : 1;
    const idx = clamp(Number(book.chapterIndex) || 0, 0, Math.max(0, runtime.chapters.length - 1));
    const pct = calcBookPercent(idx, ratio);

    book.scrollRatio = Number(ratio.toFixed(4));
    book.percent = pct;
    book.lastReadAt = Date.now();
    book.updatedAt = Date.now();

    const label = document.getElementById('tbc-progress-label');
    if (label) {
      label.textContent = '第 ' + (idx + 1) + ' / ' + runtime.chapters.length + ' 章 · ' + pct + '%';
    }

    persistState(Boolean(immediate));
  }

  // =========================================================================
  // 8. 业务操作：打开弹窗 / 上传 / 打开书 / 删除 / 切章 / 重试同步
  // =========================================================================

  function closeOverlays() {
    runtime.tocOpen = false;
    runtime.settingsOpen = false;
    const mask = document.getElementById('tbc-drawer-mask');
    const toc = document.getElementById('tbc-toc-drawer');
    const panel = document.getElementById('tbc-settings-panel');
    if (mask) mask.classList.remove('tbc-show');
    if (toc) toc.classList.remove('tbc-show');
    if (panel) panel.classList.remove('tbc-show');
    renderHeader();
  }

  function openModal() {
    loadAndMergeState();
    applyReadingStyleVars();
    syncExtSettingsUI();

    const root = document.getElementById(ROOT_ID);
    if (!root) return;

    runtime.isOpen = true;
    runtime.replyReady = false;
    closeOverlays();
    updateReplyBannerUI();
    root.classList.add('tbc-open');

    // 如果上次离开时正在读某本书且书仍在书架，直接打开书架或由用户选书（默认展示书架，清晰可控）
    if (runtime.view === 'reader' && state.books.some((b) => b.id === runtime.currentBookId)) {
      renderHeader();
    } else {
      runtime.view = 'shelf';
      renderShelfView();
    }
  }

  function closeModal() {
    if (!runtime.isOpen) return;
    if (runtime.view === 'reader') {
      saveCurrentScrollProgress(true);
    }
    closeOverlays();
    runtime.isOpen = false;
    runtime.replyReady = false;
    updateReplyBannerUI();
    const root = document.getElementById(ROOT_ID);
    if (root) root.classList.remove('tbc-open');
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

        // 先缓存到本机 IndexedDB
        await idbPut(bookId, text);

        // 再上传到酒馆服务端供跨设备同步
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
        showToast('已加入书架（部分文件服务端同步未成功，已存本机缓存，可点击同步按钮重试）', 3800);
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
    closeOverlays();

    const shelfEl = document.getElementById('tbc-shelf-view');
    const readerEl = document.getElementById('tbc-reader-view');
    const scrollEl = document.getElementById('tbc-reader-scroll');
    const footerEl = document.getElementById('tbc-reader-footer');
    if (shelfEl) shelfEl.style.display = 'none';
    if (readerEl) readerEl.style.display = 'flex';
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
          '  <span>若这本书是在另一台设备上仅保存为本机缓存，请在原设备点击同步按钮，或在此设备重新上传。</span>',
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

  function updateEntryPosition(pos) {
    state.entryPosition = pos === 'qr' ? 'qr' : 'topbar';
    state.prefsUpdatedAt = Date.now();
    persistState(true);
    mountEntryButton();
    setupQrObserver();
    syncExtSettingsUI();
    renderSettingsPanel();

    if (state.entryPosition === 'qr' && !findVisibleQrContainer()) {
      showToast('当前未开启快捷回复栏，已暂时保留在顶部栏，开启快捷回复后会自动移入', 3400);
    } else {
      showToast(state.entryPosition === 'qr' ? '入口已收纳到快捷回复栏' : '入口已收纳到顶部栏');
    }
  }

  function resetAppearanceDefaults() {
    state.theme = DEFAULT_STATE.theme;
    state.fontSize = DEFAULT_STATE.fontSize;
    state.lineHeight = DEFAULT_STATE.lineHeight;
    state.entryPosition = DEFAULT_STATE.entryPosition;
    state.prefsUpdatedAt = Date.now();
    persistState(true);
    applyReadingStyleVars();
    mountEntryButton();
    syncExtSettingsUI();
    renderSettingsPanel();
    showToast('已恢复默认外观与入口位置（书架小说不受影响）');
  }

  // =========================================================================
  // 9. 事件委托与酒馆事件监听（严格防穿透）
  // =========================================================================

  function bindModalEvents(root) {
    // 在根容器边界拦截事件，防止穿透到酒馆底层，同时保证弹窗内所有按钮都能正常冒泡到根委托
    root.addEventListener('pointerdown', (e) => {
      runtime.pointerDownOnBackdrop = Boolean(e.target && e.target.classList && e.target.classList.contains('tbc-backdrop'));
      e.stopPropagation();
    });

    root.addEventListener('wheel', (e) => {
      e.stopPropagation();
    }, { passive: true });

    // 统一点击事件委托
    root.addEventListener('click', (e) => {
      e.stopPropagation();

      const target = e.target && typeof e.target.closest === 'function'
        ? e.target.closest('[data-tbc-action]')
        : null;
      if (!target) return;

      const action = target.getAttribute('data-tbc-action');
      if (!action) return;

      if (action !== 'trigger-upload') {
        e.preventDefault();
      }

      switch (action) {
        case 'backdrop':
          if (runtime.pointerDownOnBackdrop) closeModal();
          break;
        case 'close-modal':
          closeModal();
          break;
        case 'dismiss-reply':
          runtime.replyReady = false;
          updateReplyBannerUI();
          break;
        case 'trigger-upload': {
          const inp = document.getElementById('tbc-file-input');
          if (inp) {
            inp.value = '';
            inp.click();
          }
          break;
        }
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
          const opening = !runtime.tocOpen;
          closeOverlays();
          if (opening) {
            runtime.tocOpen = true;
            renderTocList();
            document.getElementById('tbc-drawer-mask')?.classList.add('tbc-show');
            document.getElementById('tbc-toc-drawer')?.classList.add('tbc-show');
            renderHeader();
          }
          break;
        }
        case 'toggle-settings': {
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
          state.fontSize = clamp(state.fontSize - 1, 13, 26);
          state.prefsUpdatedAt = Date.now();
          applyReadingStyleVars();
          renderSettingsPanel();
          persistState(false);
          break;
        case 'font-inc':
          state.fontSize = clamp(state.fontSize + 1, 13, 26);
          state.prefsUpdatedAt = Date.now();
          applyReadingStyleVars();
          renderSettingsPanel();
          persistState(false);
          break;
        case 'lh-dec':
          state.lineHeight = Number(clamp(state.lineHeight - 0.1, 1.4, 2.4).toFixed(1));
          state.prefsUpdatedAt = Date.now();
          applyReadingStyleVars();
          renderSettingsPanel();
          persistState(false);
          break;
        case 'lh-inc':
          state.lineHeight = Number(clamp(state.lineHeight + 0.1, 1.4, 2.4).toFixed(1));
          state.prefsUpdatedAt = Date.now();
          applyReadingStyleVars();
          renderSettingsPanel();
          persistState(false);
          break;
        case 'set-theme': {
          const theme = target.getAttribute('data-theme');
          if (['dark', 'sepia', 'light'].includes(theme)) {
            state.theme = theme;
            state.prefsUpdatedAt = Date.now();
            applyReadingStyleVars();
            renderSettingsPanel();
            persistState(false);
          }
          break;
        }
        case 'set-entry': {
          const entry = target.getAttribute('data-entry');
          if (entry === 'topbar' || entry === 'qr') {
            updateEntryPosition(entry);
          }
          break;
        }
        case 'reset-defaults':
          resetAppearanceDefaults();
          break;
        default:
          break;
      }
    });

    // 文件上传监听
    const fileInput = document.getElementById('tbc-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target.files);
      });
    }

    // 滚动停顿自动存进度
    const scrollEl = document.getElementById('tbc-reader-scroll');
    if (scrollEl) {
      scrollEl.addEventListener('scroll', () => {
        if (runtime.scrollSaveTimer) clearTimeout(runtime.scrollSaveTimer);
        runtime.scrollSaveTimer = setTimeout(() => {
          saveCurrentScrollProgress(false);
        }, 450);
      }, { passive: true });
    }

    // 切后台或关闭页面时强制落盘进度
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && runtime.isOpen && runtime.view === 'reader') {
        saveCurrentScrollProgress(true);
      }
    });

    // 键盘快捷键（仅在弹窗开启时生效）
    document.addEventListener('keydown', (e) => {
      if (!runtime.isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (runtime.tocOpen || runtime.settingsOpen) {
          closeOverlays();
        } else {
          closeModal();
        }
      } else if (runtime.view === 'reader' && !runtime.tocOpen && !runtime.settingsOpen) {
        const tag = (e.target && e.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        const book = state.books.find((b) => b.id === runtime.currentBookId);
        if (!book) return;
        if (e.key === 'ArrowLeft' && (Number(book.chapterIndex) || 0) > 0) {
          e.preventDefault();
          renderChapterContent(book, (Number(book.chapterIndex) || 0) - 1, 0);
        } else if (e.key === 'ArrowRight' && (Number(book.chapterIndex) || 0) < runtime.chapters.length - 1) {
          e.preventDefault();
          renderChapterContent(book, (Number(book.chapterIndex) || 0) + 1, 0);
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
        if (!m) continue;
        if (m.role === 'system') continue;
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

      if (event_types.CHAT_CHANGED) {
        eventSource.on(event_types.CHAT_CHANGED, () => {
          if (state.entryPosition === 'qr') {
            setTimeout(() => {
              if (!document.getElementById(QR_BTN_ID)) {
                mountEntryButton();
              }
            }, 300);
          }
        });
      }
    } catch (e) {
      console.warn('[' + PLUGIN_NAME + '] bindSillyTavernEvents failed:', e);
    }
  }

  // =========================================================================
  // 10. 安全初始化（APP_READY + 轮询兜底 + 幂等）
  // =========================================================================

  function init() {
    loadAndMergeState();
    mountModalRoot();
    mountEntryButton();
    setupQrObserver();
    mountExtensionsSettingsPanel();
    bindSillyTavernEvents();

    // 兜底重检入口按钮（防止顶部栏或快捷回复栏晚于插件脚本渲染）
    setTimeout(() => {
      try {
        if (!document.getElementById(TOPBAR_BTN_ID) && !document.getElementById(QR_BTN_ID)) {
          mountEntryButton();
          setupQrObserver();
        }
        if (!document.getElementById(EXT_PANEL_ID)) {
          mountExtensionsSettingsPanel();
        }
      } catch (e) {}
    }, 1500);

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
