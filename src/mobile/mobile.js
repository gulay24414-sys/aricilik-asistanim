(function () {
  const MOBILE_VERSION = '1.7.15';
  const EMBEDDED_MOBILE_GEMINI_KEY = '';
  const GEMINI_KEY_STORAGE = 'aricilik_mob_gemini_key';

  function getStoredMobGeminiKey() {
    try { return String(localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim(); } catch (_e) { return ''; }
  }
  function saveStoredMobGeminiKey(k) {
    try {
      const clean = String(k || '').trim();
      if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch (_e) {}
  }
  function getEffectiveMobGeminiKey() {
    const localKey = getStoredMobGeminiKey();
    if (localKey) return localKey;
    const s = (mState.data && mState.data.settings) || {};
    if (s.geminiApiKey && String(s.geminiApiKey).trim()) return String(s.geminiApiKey).trim();
    return EMBEDDED_MOBILE_GEMINI_KEY;
  }
  const U = (typeof window !== 'undefined' && window.ARICILIK_UTILS) || {};
  const CS = (typeof window !== 'undefined' && window.ARICILIK_CLOUD_SYNC) || {};
  const FL = (typeof window !== 'undefined' && window.ARICILIK_FLORA) || {};
  const DATA_KEY = 'aricilik_mobile_data';
  const QUEUE_KEY = 'aricilik_mobile_queue';
  const SERVER_URL_KEY = 'aricilik_mobile_server_url';
  const THEME_PREF_KEY = 'aricilik_mobile_theme_pref';
  const CLOUD_CFG_KEY = 'aricilik_cloud_cfg';

  function loadCloudCfg() {
    try {
      const raw = localStorage.getItem(CLOUD_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (CS.isConfigured && CS.isConfigured(parsed)) return parsed;
      }
    } catch (_e) {}
    const s = (mState.data && mState.data.settings) || {};
    return {
      supabaseUrl: s.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
      supabaseAnonKey: s.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || '',
      syncCode: s.cloudSyncCode || s.qrToken || ''
    };
  }

  function saveCloudCfg(cfg) {
    try {
      localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify(cfg || {}));
    } catch (_e) {}
    try {
      if (typeof caches !== 'undefined' && cfg && cfg.syncCode) {
        caches.open('aricilik-cfg-v1').then((cache) => {
          cache.put('/cloud-cfg.json', new Response(JSON.stringify(cfg), { headers: { 'Content-Type': 'application/json' } }));
        }).catch(() => {});
      }
    } catch (_e2) {}
  }

  async function restoreCloudCfgFromCache() {
    try {
      const cur = loadCloudCfg();
      if (cur && cur.syncCode) return cur;
      if (typeof caches === 'undefined') return cur;
      const cache = await caches.open('aricilik-cfg-v1');
      const resp = await cache.match('/cloud-cfg.json');
      if (!resp) return cur;
      const parsed = await resp.json();
      if (parsed && parsed.syncCode) {
        saveCloudCfg({
          syncCode: parsed.syncCode,
          supabaseUrl: parsed.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
          supabaseAnonKey: parsed.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || ''
        });
        return loadCloudCfg();
      }
    } catch (_e) {}
    return loadCloudCfg();
  }

  const MOB_THEMES = [
    { id: 'honey', label: '🍯 Klasik Bal' },
    { id: 'forest', label: '🌲 Orman & Arılık' },
    { id: 'meadow', label: '🌸 Lavanta & Mera' },
    { id: 'sunset', label: '🌅 Gün Batımı' },
    { id: 'winter', label: '❄️ Kış & Karlı' }
  ];

  function loadThemePref() {
    try {
      const raw = localStorage.getItem(THEME_PREF_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_e) {}
    return { mode: 'sync', theme: 'honey', dark: false, bigUi: false };
  }

  function mapDesktopTheme(settings) {
    const s = settings || {};
    const dt = String(s.theme || 'orange-honey').toLowerCase();
    let theme = 'honey';
    if (dt.includes('forest') || dt.includes('green') || dt.includes('emerald')) theme = 'forest';
    else if (dt.includes('lavender') || dt.includes('meadow') || dt.includes('purple')) theme = 'meadow';
    else if (dt.includes('sunset') || dt.includes('rose') || dt.includes('red')) theme = 'sunset';
    else if (dt.includes('winter') || dt.includes('blue') || dt.includes('frost') || dt.includes('sky')) theme = 'winter';
    const dark = s.dayNightOverride === 'night' || dt.includes('night') || dt.includes('dark');
    return { theme, dark };
  }

  function applyMobileTheme() {
    const pref = mState.themePref || loadThemePref();
    let theme = pref.theme || 'honey';
    let dark = Boolean(pref.dark);
    if (pref.mode === 'sync' && mState.data && mState.data.settings) {
      const mapped = mapDesktopTheme(mState.data.settings);
      theme = mapped.theme;
      dark = mapped.dark;
    }
    const root = document.documentElement;
    if (theme === 'honey') root.removeAttribute('data-mtheme');
    else root.setAttribute('data-mtheme', theme);
    if (dark) root.setAttribute('data-mdark', '1');
    else root.removeAttribute('data-mdark');
    if (pref.bigUi) {
      root.setAttribute('data-mbig', '1');
      const bigPx = Math.min(24, Math.max(15, Number(pref.bigFontSize || 17)));
      root.style.setProperty('--mob-big-font-size', `${bigPx}px`);
    } else {
      root.removeAttribute('data-mbig');
      root.style.removeProperty('--mob-big-font-size');
    }
    updateDrawerThemeButton(dark);

    let customBg = pref.customBg || '';
    if (pref.mode === 'sync' && mState.data && mState.data.settings && mState.data.settings.customBgColor) {
      customBg = mState.data.settings.customBgColor;
    }
    if (customBg) {
      root.style.setProperty('--bg', customBg);
      document.body.style.background = customBg;
      document.body.style.backgroundImage = 'none';
    } else {
      root.style.removeProperty('--bg');
      document.body.style.background = '';
      document.body.style.backgroundImage = '';
    }

    const s = (mState.data && mState.data.settings) || {};
    let customCardBg = pref.customCardBg || '';
    if (pref.mode === 'sync' && s.customCardColor) {
      customCardBg = s.customCardColor;
    }
    if (customCardBg && /^#[0-9a-f]{6}$/i.test(customCardBg.trim())) {
      const hx = customCardBg.trim().slice(1);
      const r = parseInt(hx.slice(0, 2), 16);
      const g = parseInt(hx.slice(2, 4), 16);
      const b = parseInt(hx.slice(4, 6), 16);
      root.style.setProperty('--card', `rgba(${r}, ${g}, ${b}, 0.94)`);
    } else if (customCardBg) {
      root.style.setProperty('--card', customCardBg);
    } else {
      root.style.removeProperty('--card');
    }

    let customHeaderBg = pref.customHeaderBg || '';
    if (pref.mode === 'sync' && s.customHeaderColor) {
      customHeaderBg = s.customHeaderColor;
    }
    const THEME_HEADER_HEX = {
      honey: '#b45309',
      forest: '#166534',
      meadow: '#7e22ce',
      sunset: '#be123c',
      winter: '#0369a1'
    };
    const hexMatch = String(customHeaderBg || '').match(/#[0-9a-f]{3,8}/i);
    const resolvedHeaderHex = hexMatch
      ? hexMatch[0]
      : (dark ? '#0f172a' : (THEME_HEADER_HEX[theme] || '#b45309'));

    if (customHeaderBg) {
      root.style.setProperty('--header-bg', customHeaderBg);
    } else {
      root.style.removeProperty('--header-bg');
    }
    root.style.setProperty('--header-solid', resolvedHeaderHex);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && metaTheme.getAttribute('content') !== resolvedHeaderHex) {
      metaTheme.setAttribute('content', resolvedHeaderHex);
    }
    const topbar = document.querySelector('.m-topbar');
    const logoBg = pref.logoBg || (pref.mode === 'sync' ? s.logoBgColor : '') || '';
    if (topbar) topbar.style.background = logoBg || '';
    if (pref.mode === 'sync') {
      if (s.fontFamily) document.body.style.fontFamily = s.fontFamily;
      if (s.fontWeight) document.body.style.fontWeight = String(s.fontWeight);
    }
  }

  function saveThemePref(next) {
    mState.themePref = next;
    localStorage.setItem(THEME_PREF_KEY, JSON.stringify(next));
    applyMobileTheme();
  }

  function updateDrawerThemeButton(isDark) {
    const labelEl = document.getElementById('mDrawerThemeLabel');
    const pillEl = document.getElementById('mDrawerThemePill');
    if (labelEl) labelEl.textContent = isDark ? '☀️ Açık Temaya Geç' : '🌙 Koyu Temaya Geç';
    if (pillEl) pillEl.textContent = isDark ? 'Koyu' : 'Açık';
  }

  function toggleDrawerDarkTheme() {
    const pref = mState.themePref || loadThemePref();
    const currentlyDark = document.documentElement.getAttribute('data-mdark') === '1';
    const nextDark = !currentlyDark;
    const mapped = (pref.mode === 'sync' && mState.data && mState.data.settings) ? mapDesktopTheme(mState.data.settings) : null;
    const nextMode = pref.mode === 'sync' ? 'custom' : (pref.mode || 'custom');
    saveThemePref({
      ...pref,
      mode: nextMode,
      theme: pref.theme || (mapped && mapped.theme) || 'honey',
      dark: nextDark
    });
    showToast(nextDark ? '🌙 Koyu tema aktif' : '☀️ Açık tema aktif');
  }

  function openMobDrawer() {
    const drawer = document.getElementById('mDrawer');
    const backdrop = document.getElementById('mDrawerBackdrop');
    if (drawer) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    if (backdrop) backdrop.classList.add('open');
  }

  function closeMobDrawer() {
    const drawer = document.getElementById('mDrawer');
    const backdrop = document.getElementById('mDrawerBackdrop');
    if (drawer) {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) backdrop.classList.remove('open');
  }

  const mState = {
    tab: 'home',
    navStack: [{ tab: 'home', hiveId: null }],
    selectedHiveId: null,
    pushStatus: (typeof localStorage !== 'undefined' && localStorage.getItem('aricilik_push_active') === '1') ? 'active' : 'pending',
    pushError: '',
    data: null,
    queue: [],
    serverUrl: window.location.origin,
    isOnline: navigator.onLine,
    lastSync: null,
    listening: false,
    recording: false,
    lastTranscript: '',
    qrStream: null,
    qrScanning: false,
    deferredInstallPrompt: null,
    installDismissed: localStorage.getItem('aricilik_install_dismissed') === '1',
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    lastAiQueenBox: null,
    weatherCurrent: null,
    weatherHourly: [],
    weatherDaily: [],
    climateShiftDays: 0,
    climateShiftSource: '',
    floraResearchLoading: false,
    themePref: loadThemePref()
  };

  function isStandaloneApp() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function getMobilePlatform() {
    const ua = navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isSafari = isIos && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    return { isIos, isAndroid, isSafari };
  }

  function openInstallGuideModal() {
    const { isIos, isAndroid, isSafari } = getMobilePlatform();
    const curUrl = window.location.href.split('#')[0];
    openModal('📲 Telefona Kur (Ana Ekrana Ekle)', `
      <div style="font-size:13.5px; line-height:1.55;">
        ${isIos ? `
          ${!isSafari ? `
            <div class="m-alert danger" style="margin-bottom:10px;">
              <h4>⚠️ Safari ile Açmalısınız</h4>
              <p>iPhone'da "Ana Ekrana Ekle" özelliği yalnızca <strong>Safari</strong> tarayıcısında görünür. Aşağıdaki butondan adresi kopyalayıp Safari'de açın.</p>
            </div>
          ` : `
            <div class="m-alert" style="margin-bottom:10px;">
              <h4>🍎 iPhone Safari Kurulumu</h4>
              <p>Aşağıdaki 3 adımı uygulayarak uygulamayı telefonunuza kurabilirsiniz:</p>
            </div>
          `}
          <ol style="padding-left:18px; margin:8px 0 12px;">
            <li>Safari'nin alt ortasındaki <strong>Paylaş (⬆️)</strong> simgesine dokunun.</li>
            <li>Açılan menüyü biraz aşağı kaydırıp <strong>"Ana Ekrana Ekle"</strong> seçeneğine dokunun.</li>
            <li>Sağ üstten <strong>"Ekle"</strong> butonuna basın.</li>
          </ol>
        ` : isAndroid ? `
          <div class="m-alert" style="margin-bottom:10px;">
            <h4>🤖 Android Kurulumu ("Bu uygulama yüklenemez" Hatası Çözümü)</h4>
            <p>Yerel Wi-Fi (<code>http://</code>) üzerinden bağlandığınızda Chrome'un "Yükle" butonu bazen <em>"Bu uygulama yüklenemez"</em> uyarısı verir. Bunu 2 kolay yoldan çözebilirsiniz:</p>
          </div>
          <ol style="padding-left:18px; margin:8px 0 10px;">
            <li><strong>En Hızlı Yol (Kısayol Oluştur):</strong> Chrome sağ üst <strong>⋮ (Üç Nokta)</strong> → <strong>"Ana ekrana ekle"</strong> dediğinizde açılan kutuda <em>"Yükle"</em> yerine <strong>"Kısayol oluştur"</strong> seçeneğine dokunun. Hemen ana ekrana simge olarak eklenir!</li>
            <li><strong>Tam Uygulama (WebAPK) Olarak Kurmak İçin:</strong> Chrome adres çubuğuna <code>chrome://flags/#unsafely-treat-insecure-origin-as-secure</code> yazın, kutucuğa aşağıdaki adresi (<code>${esc(window.location.origin)}</code>) yapıştırıp <strong>Enabled</strong> yapın ve <strong>Relaunch</strong> deyin. Sonra <strong>⋮ → Uygulamayı yükle</strong> sorunsuz çalışır.</li>
          </ol>
        ` : `
          <p>Tarayıcı menüsünden <strong>"Ana ekrana ekle"</strong> veya <strong>"Uygulamayı yükle"</strong> seçeneğini kullanarak cihazınıza kurabilirsiniz.</p>
        `}
        <div class="m-field" style="margin-top:10px;">
          <label>Uygulama Adresi (Kopyalayıp Safari / Chrome'a yapıştırabilirsiniz)</label>
          <input type="text" readonly value="${esc(curUrl)}" id="mobInstallUrlBox" />
        </div>
        <div class="m-actions-row">
          <button type="button" class="m-btn m-btn-primary" id="btnCopyInstallUrl">🔗 Adresi Kopyala</button>
          <button type="button" class="m-btn" id="btnCloseInstallGuide">Tamam</button>
        </div>
      </div>
    `);
    const copyBtn = document.getElementById('btnCopyInstallUrl');
    if (copyBtn) {
      copyBtn.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(curUrl).catch(() => {});
        else {
          const box = document.getElementById('mobInstallUrlBox');
          if (box) { box.select(); document.execCommand('copy'); }
        }
        showToast('Adres kopyalandı!');
      };
    }
    const closeBtn = document.getElementById('btnCloseInstallGuide');
    if (closeBtn) closeBtn.onclick = closeModal;
  }

  async function triggerInstallOrGuide() {
    if (mState.deferredInstallPrompt) {
      try {
        mState.deferredInstallPrompt.prompt();
        const choice = await mState.deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          mState.deferredInstallPrompt = null;
          showToast('Uygulama kuruluyor!');
          render();
          return;
        }
      } catch (_e) {}
    }
    openInstallGuideModal();
  }

  function esc(v) {
    if (U.escapeHtml) return U.escapeHtml(v);
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function todayIso() {
    if (U.todayIso) return U.todayIso();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysIso(iso, days) {
    if (U.addDaysIso) return U.addDaysIso(iso, days);
    const p = String(iso || todayIso()).split('-').map(Number);
    const d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + Number(days));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatTr(iso) {
    if (U.formatDateTr) return U.formatDateTr(iso);
    if (!iso) return '—';
    const p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : iso;
  }

  function daysBetween(iso) {
    if (U.daysBetween) return U.daysBetween(iso);
    if (!iso) return 999;
    const t1 = new Date(iso).getTime();
    const t2 = new Date(todayIso()).getTime();
    if (Number.isNaN(t1)) return 999;
    return Math.floor((t2 - t1) / 86400000);
  }

  function getQueenColor(year) {
    const d = Number(year) % 10;
    if (d === 1 || d === 6) return { name: 'Beyaz', hex: '#f8fafc' };
    if (d === 2 || d === 7) return { name: 'Sarı', hex: '#facc15' };
    if (d === 3 || d === 8) return { name: 'Kırmızı', hex: '#ef4444' };
    if (d === 4 || d === 9) return { name: 'Yeşil', hex: '#22c55e' };
    return { name: 'Mavi', hex: '#3b82f6' };
  }

  function showToast(msg) {
    const el = document.getElementById('mToast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (raw) mState.data = JSON.parse(raw);
      else if (window.__OFFLINE_SNAPSHOT__) mState.data = window.__OFFLINE_SNAPSHOT__;
    } catch (_e) {
      if (window.__OFFLINE_SNAPSHOT__) mState.data = window.__OFFLINE_SNAPSHOT__;
    }
    if (!mState.data) {
      mState.data = {
        settings: { apiaryName: 'Benim Arılığım', inspectionIntervalDays: 10 },
        hives: [],
        inspections: [],
        feedings: [],
        varroaLogs: [],
        queenEvents: [],
        voiceNotes: [],
        tasks: [],
        inventory: {},
        inventoryThresholds: {}
      };
    }
    try {
      const q = localStorage.getItem(QUEUE_KEY);
      mState.queue = q ? JSON.parse(q) : [];
    } catch (_e) { mState.queue = []; }
    const curOrigin = (window.location && window.location.origin) ? window.location.origin.replace(/\/+$/, '') : '';
    const isLanHttp = curOrigin.startsWith('http') && !curOrigin.includes('localhost') && !curOrigin.includes('127.0.0.1');
    const savedSrv = localStorage.getItem(SERVER_URL_KEY);
    if (isLanHttp) {
      mState.serverUrl = curOrigin;
      localStorage.setItem(SERVER_URL_KEY, curOrigin);
    } else if (savedSrv) {
      mState.serverUrl = savedSrv;
    }
  }

  function saveLocal() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(mState.data));
      localStorage.setItem(QUEUE_KEY, JSON.stringify(mState.queue));
    } catch (_quotaErr) {
      // Ses dosyaları localStorage kotasını doldurursa yalnızca ses verisini buda; metin/kuyruk asla kaybolmasın
      try {
        if (mState.data && Array.isArray(mState.data.voiceNotes)) {
          mState.data.voiceNotes = mState.data.voiceNotes.map((v, idx) => (idx > 4 && v && v.audioDataUrl ? { ...v, audioDataUrl: '' } : v));
        }
        localStorage.setItem(DATA_KEY, JSON.stringify(mState.data));
        localStorage.setItem(QUEUE_KEY, JSON.stringify(mState.queue));
      } catch (_e2) {}
    }
    updateHeaderBadges();
  }

  function queueMutation(type, item) {
    mState.queue.push({ type, item, queuedAt: new Date().toISOString() });
    if (navigator.onLine) {
      saveLocal();
      if (mState.syncing) {
        mState.resyncRequested = true;
      } else {
        syncWithDesktop(true);
      }
    } else {
      saveLocal();
    }
  }

  function buildSyncPayload() {
    const payload = {
      inspections: [],
      feedings: [],
      varroaLogs: [],
      queenEvents: [],
      calendarEvents: [],
      voiceNotes: [],
      generalNotes: [],
      hivesPatch: [],
      tasks: [],
      deletedIds: [],
      settingsPatch: null
    };
    for (const q of mState.queue) {
      if (q.type === 'settingsPatch' && q.item) {
        payload.settingsPatch = { ...(payload.settingsPatch || {}), ...q.item };
      } else if (payload[q.type]) {
        payload[q.type].push(q.item);
      }
    }
    return payload;
  }

  function applyQueuedPayloadToData(baseData, payload) {
    const next = JSON.parse(JSON.stringify(baseData && typeof baseData === 'object' ? baseData : {}));
    const mergeById = (arr, incoming) => {
      const list = Array.isArray(arr) ? [...arr] : [];
      for (const item of incoming) {
        if (!item || !item.id) continue;
        const idx = list.findIndex((x) => x.id === item.id);
        if (idx >= 0) list[idx] = { ...list[idx], ...item };
        else list.unshift(item);
      }
      return list;
    };
    ['inspections', 'feedings', 'varroaLogs', 'queenEvents', 'calendarEvents', 'voiceNotes', 'generalNotes', 'tasks'].forEach((k) => {
      if (Array.isArray(payload[k]) && payload[k].length > 0) next[k] = mergeById(next[k], payload[k]);
    });
    if (payload.settingsPatch) next.settings = { ...(next.settings || {}), ...payload.settingsPatch };
    if (Array.isArray(payload.hivesPatch) && payload.hivesPatch.length > 0) {
      next.hives = mergeById(next.hives, payload.hivesPatch);
    }
    if (Array.isArray(payload.deletedIds) && payload.deletedIds.length > 0) {
      const delSet = new Set(payload.deletedIds);
      ['inspections', 'feedings', 'varroaLogs', 'queenEvents', 'calendarEvents', 'voiceNotes', 'generalNotes', 'tasks'].forEach((k) => {
        if (Array.isArray(next[k])) next[k] = next[k].filter((x) => !delSet.has(x.id));
      });
    }
    return next;
  }

  async function syncWithDesktop(silent = false) {
    if (mState.syncing) return false;
    mState.syncing = true;
    const topBtn = document.getElementById('btnTopSync');
    if (topBtn) topBtn.classList.add('syncing');
    if (!silent) showToast('Masaüstü ile senkronize ediliyor...');

    const cloudCfg = loadCloudCfg();
    const isHttps = typeof window !== 'undefined' && window.location && window.location.protocol === 'https:';

    const syncViaCloud = async () => {
      if (!CS.isConfigured || !CS.isConfigured(cloudCfg)) return false;
      if (mState.queue.length > 0 && CS.pushToSupabase) {
        let mergedData = mState.data;
        let hasRemoteData = false;
        if (CS.pullFromSupabase) {
          try {
            const remote = await CS.pullFromSupabase(cloudCfg);
            if (remote && remote.ok && remote.data && typeof remote.data === 'object') {
              mergedData = applyQueuedPayloadToData(remote.data, buildSyncPayload());
              hasRemoteData = true;
            }
          } catch (_e) {}
        }
        const hasLocalHives = Array.isArray(mergedData && mergedData.hives) && mergedData.hives.length > 0;
        if (!hasRemoteData && !hasLocalHives) {
          if (!silent) showToast('☁️ Bulutta henüz kayıtlı kovan verisi yok. Önce PC uygulamasından Buluta Gönder yapın.');
          return false;
        }
        const pr = await CS.pushToSupabase(cloudCfg, mergedData);
        if (pr && pr.ok) {
          mState.data = mergedData;
          mState.queue = [];
          mState.lastSync = new Date().toISOString();
          saveLocal();
          if (!silent) showToast('☁️ Bulut ile senkronize edildi!');
          render();
          return true;
        }
      } else if (CS.pullFromSupabase) {
        const prevLoc = `${(mState.data && mState.data.settings && mState.data.settings.lat) || ''},${(mState.data && mState.data.settings && mState.data.settings.lon) || ''},${(mState.data && mState.data.settings && mState.data.settings.city) || ''}`;
        const gr = await CS.pullFromSupabase(cloudCfg);
        if (gr && gr.ok && gr.data && typeof gr.data === 'object') {
          mState.data = gr.data;
          mState.lastSync = new Date().toISOString();
          saveLocal();
          const nextLoc = `${(mState.data && mState.data.settings && mState.data.settings.lat) || ''},${(mState.data && mState.data.settings && mState.data.settings.lon) || ''},${(mState.data && mState.data.settings && mState.data.settings.city) || ''}`;
          if (nextLoc !== prevLoc) fetchMobileWeatherForAlerts().catch(() => {});
          if (!silent) showToast(`☁️ Güncel veriler buluttan alındı! (${(gr.data.hives || []).length} kovan)`);
          render();
          return true;
        } else if (gr && gr.ok && gr.empty && !silent) {
          showToast(`☁️ "${cloudCfg.syncCode}" kodu için bulutta henüz veri yok. PC'de Bulut QR veya Gönder'e basın.`);
        }
      }
      return false;
    };

    if (isHttps && CS.isConfigured && CS.isConfigured(cloudCfg)) {
      try {
        const okCloud = await syncViaCloud();
        if (okCloud) return true;
      } finally {
        mState.syncing = false;
        if (topBtn) topBtn.classList.remove('syncing');
      }
    }

    const originBase = (window.location && window.location.origin ? window.location.origin : '').replace(/\/+$/, '');
    const primaryBase = (mState.serverUrl || originBase).replace(/\/+$/, '');
    const candidates = (originBase.startsWith('http') && originBase !== primaryBase)
      ? [primaryBase, originBase]
      : [primaryBase];

    let lastErr = null;
    try {
      for (const base of candidates) {
        if (!base || base.startsWith('https://gulay24414-sys.github.io')) continue;
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 20000) : null;
        const fetchOpts = ctrl ? { signal: ctrl.signal } : {};
        try {
          if (mState.queue.length > 0) {
            const res = await fetch(`${base}/api/sync`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(buildSyncPayload()),
              ...fetchOpts
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            if (json && json.ok && json.data) {
              mState.data = json.data;
              mState.queue = [];
              mState.serverUrl = base;
              localStorage.setItem(SERVER_URL_KEY, base);
              mState.lastSync = new Date().toISOString();
              saveLocal();
              if (CS.isConfigured && CS.isConfigured(cloudCfg) && CS.pushToSupabase) {
                CS.pushToSupabase(cloudCfg, mState.data).catch(() => {});
              }
              if (!silent) showToast('Masaüstü ile senkronize edildi!');
              render();
              return true;
            }
            if (!silent) showToast('Masaüstü senkronizasyon yanıtı geçersiz.');
          } else {
            const prevLoc = `${(mState.data && mState.data.settings && mState.data.settings.lat) || ''},${(mState.data && mState.data.settings && mState.data.settings.lon) || ''},${(mState.data && mState.data.settings && mState.data.settings.city) || ''}`;
            const res = await fetch(`${base}/api/data`, fetchOpts);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            if (json && json.ok && json.data) {
              mState.data = json.data;
              mState.serverUrl = base;
              localStorage.setItem(SERVER_URL_KEY, base);
              mState.lastSync = new Date().toISOString();
              saveLocal();
              const nextLoc = `${(mState.data && mState.data.settings && mState.data.settings.lat) || ''},${(mState.data && mState.data.settings && mState.data.settings.lon) || ''},${(mState.data && mState.data.settings && mState.data.settings.city) || ''}`;
              if (nextLoc !== prevLoc) fetchMobileWeatherForAlerts().catch(() => {});
              if (!silent) showToast('Güncel veriler masaüstünden alındı.');
              render();
              return true;
            }
            if (!silent) showToast('Masaüstünden veri alınamadı.');
          }
          break;
        } catch (err) {
          lastErr = err;
        } finally {
          if (timer) clearTimeout(timer);
        }
      }
      if (CS.isConfigured && CS.isConfigured(cloudCfg)) {
        const okFallback = await syncViaCloud();
        if (okFallback) return true;
      }
      if (lastErr && !silent) {
        showToast(`Masaüstüne ulaşılamadı (${primaryBase}). Bilgisayar açık ve aynı Wi-Fi ağında olmalı.`);
      }
    } finally {
      mState.syncing = false;
      const btnAfter = document.getElementById('btnTopSync');
      if (btnAfter) btnAfter.classList.remove('syncing');
      updateHeaderBadges();
      if (mState.resyncRequested) {
        mState.resyncRequested = false;
        setTimeout(() => { syncWithDesktop(true); }, 60);
      }
    }
    return false;
  }

  function computeReminders() {
    const d = mState.data || {};
    const hives = d.hives || [];
    const alerts = [];
    const today = todayIso();

    // 1. Ana arı 3-5-8 kuralı
    (d.queenEvents || []).forEach((ev) => {
      const hive = hives.find((h) => h.id === ev.hiveId);
      const hName = hive ? hive.name : 'Kovan';
      const offset = ev.stage === 'larva' ? 4 : ev.stage === 'cell' ? 9 : 0;
      const emerge = addDaysIso(ev.date, 16 - offset);
      const mateStart = addDaysIso(ev.date, 21 - offset);
      const eggCheck = addDaysIso(ev.date, 29 - offset);
      const dEmerge = -daysBetween(emerge);
      const dEgg = -daysBetween(eggCheck);
      if (dEmerge >= 0 && dEmerge <= 3) {
        alerts.push({
          level: dEmerge === 0 ? 'danger' : 'amber',
          title: `👑 ${hName}: Ana Arı Çıkışı (${formatTr(emerge)})`,
          text: dEmerge === 0 ? 'BUGÜN ana arı gözden çıkıyor! Kovanı açmayın.' : `${dEmerge} gün kaldı.`
        });
      }
      if (dEgg >= 0 && dEgg <= 3) {
        alerts.push({
          level: dEgg === 0 ? 'danger' : 'amber',
          title: `🥚 ${hName}: Yumurta Kontrolü (${formatTr(eggCheck)})`,
          text: `Çiftleşme uçuşu: ${formatTr(mateStart)} sonrası. ${dEgg === 0 ? 'BUGÜN kontrol günü!' : dEgg + ' gün sonra yumurta kontrolü.'}`
        });
      }
    });

    // Takvimdeki Kullanıcı Hatırlatıcıları (Günü geçince otomatik silinir; 2 gün önceden ve tam gününde uyarır)
    if (Array.isArray(d.calendarEvents)) {
      const beforeCalLen = d.calendarEvents.length;
      d.calendarEvents = d.calendarEvents.filter((ev) => !(ev && ev.type === 'reminder' && ev.date && ev.date < today));
      if (d.calendarEvents.length !== beforeCalLen) saveLocal();
    }
    (d.calendarEvents || []).forEach((ev) => {
      if (ev.type !== 'reminder' || ev.notify === false || !ev.date || ev.autoKey) return;
      const diff = -daysBetween(ev.date);
      if (diff >= 0 && diff <= 2) {
        alerts.push({
          level: diff === 0 ? 'danger' : 'amber',
          title: `📅 Takvim (${formatTr(ev.date)}): ${ev.title}`,
          text: ev.text || (diff === 0 ? 'BUGÜN takvim hatırlatıcısı günü!' : diff === 1 ? 'YARIN (1 gün kaldı) hatırlatma günü.' : '2 gün sonra hatırlatma günü.')
        });
      }
    });

    // 2. Varroa tekrar dozu ve kalıntı arınma süresi
    (d.varroaLogs || []).forEach((v) => {
      const hive = hives.find((h) => h.id === v.hiveId);
      const hName = hive ? hive.name : 'Tüm Arılık';
      if (v.repeatDays > 0) {
        const nextDose = addDaysIso(v.date, v.repeatDays);
        const diff = -daysBetween(nextDose);
        if (diff >= 0 && diff <= 2) {
          alerts.push({
            level: diff === 0 ? 'danger' : 'amber',
            title: `🪲 ${hName}: Varroa Tekrar Dozu (${formatTr(nextDose)})`,
            text: `${v.method} için tekrar uygulama zamanı ${diff === 0 ? 'BUGÜN!' : diff + ' gün kaldı.'}`
          });
        }
      }
      if (v.withdrawalDays > 0) {
        const clearDate = addDaysIso(v.date, v.withdrawalDays);
        if (today < clearDate) {
          alerts.push({
            level: 'danger',
            title: `⛔ ${hName}: İlaç Kalıntı Süresi Sürüyor`,
            text: `${v.method} arınma tarihi: ${formatTr(clearDate)}. Bu tarihten önce bal hasadı yapmayın!`
          });
        }
      }
    });

    // 3. Besleme takvimi
    (d.feedings || []).forEach((f) => {
      if (f.nextDays > 0) {
        const nextDate = addDaysIso(f.date, f.nextDays);
        const diff = -daysBetween(nextDate);
        if (diff >= 0 && diff <= 2) {
          const hive = hives.find((h) => h.id === f.hiveId);
          alerts.push({
            level: diff === 0 ? 'danger' : 'amber',
            title: `🍯 ${hive ? hive.name : 'Genel'}: Sonraki Besleme (${formatTr(nextDate)})`,
            text: `${f.type} (${f.amount}) tekrarı ${diff === 0 ? 'BUGÜN!' : diff + ' gün kaldı.'}`
          });
        }
      }
    });

    // 4. Depo stok uyarıları
    const inv = d.inventory || {};
    const thr = d.inventoryThresholds || {};
    const labels = {
      emptyBoxes: 'Boş Kovan',
      drawnCombs: 'Kabarmış Petek',
      foundationSheets: 'Temel Petek',
      emptyFrames: 'Boş Çıta',
      fondantKg: 'Arı Keki (kg)',
      syrupLiters: 'Şurup (L)',
      medicationsCount: 'Varroa İlacı',
      jarsCount: 'Bal Kavanozu'
    };
    Object.keys(labels).forEach((k) => {
      if (thr[k] != null && Number(inv[k] || 0) <= Number(thr[k])) {
        alerts.push({
          level: 'amber',
          title: `📦 Depo Stok Azaldı: ${labels[k]}`,
          text: `Mevcut: ${Number(inv[k] || 0)} (Eşik: ${thr[k]}). Malzeme temin edin.`
        });
      }
    });

    // 5. Kovan kontrol aralığı ve bayraklar
    const interval = Number((d.settings && d.settings.inspectionIntervalDays) || 10);
    hives.filter((h) => h.status === 'Aktif').forEach((h) => {
      const ds = daysBetween(h.lastInspection);
      if (ds >= interval) {
        alerts.push({
          level: 'amber',
          title: `🪵 ${h.name}: Muayene Zamanı (${ds} gün)`,
          text: `Son muayeneden ${ds} gün geçti.`
        });
      }
      if (h.healthFlag === 'red' || h.healthFlag === 'orange') {
        alerts.push({
          level: 'danger',
          title: `${h.healthFlag === 'red' ? '🚩 Kırmızı' : '🟧 Turuncu'} Bayrak: ${h.name}`,
          text: h.healthFlagReason || 'Tedavi / gözetim altında. Başka kovana çıta aktarmayın!'
        });
      }
    });

    // 6. Seçili Konuma Göre Dinamik Flora & Arıcılık Kritik Tarihleri
    const curYr = new Date().getFullYear();
    const sLocMob = (mState.data && mState.data.settings) || {};
    const curLocSig = `${sLocMob.city || ''}|${sLocMob.district || ''}|${sLocMob.customLocationLabel || ''}`.toLowerCase();
    if (Array.isArray(d.calendarEvents) && d._lastCalLocSig !== curLocSig) {
      const beforeMsLen = d.calendarEvents.length;
      d.calendarEvents = d.calendarEvents.filter((ev) => !String((ev && ev.autoKey) || '').startsWith('ms-'));
      d._lastCalLocSig = curLocSig;
      if (d.calendarEvents.length !== beforeMsLen) saveLocal();
    }
    const milestones = FL && typeof FL.buildDynamicSeasonalMilestones === 'function'
      ? FL.buildDynamicSeasonalMilestones(sLocMob)
      : [
          { md: '02-15', title: '🍰 Polenli / Proteinli Kek Başlangıcı', text: 'Ilıman günlerde yavru gelişimi için polenli kek verilebilir.' },
          { md: '03-01', title: '🌸 Erken İlkbahar Florası & 1:1 Teşvik', text: 'Hava 12–14°C üstünde akşamüstü 1:1 teşvik başlanır.' },
          { md: '10-25', title: '⛔ Sıvı Şurubu Kes!', text: 'Hava soğumadan sıvı şurup kesilir, gerekirse katı kış kekine geçilir.' },
          { md: '11-15', title: '❄️ Kış Salkımı Öncesi Son Kontrol', text: 'Kovan ağırlığı ve uçuş deliği daraltması kontrol edilir.' }
        ];
    milestones.forEach((ms) => {
      const targetIso = `${curYr}-${ms.md}`;
      const diff = -daysBetween(targetIso);
      if (diff >= 0 && diff <= 2) {
        alerts.push({
          level: diff === 0 ? 'danger' : 'amber',
          title: `${ms.title} (${formatTr(targetIso)})`,
          text: `${ms.text}${diff === 0 ? ' (BUGÜN!)' : ` (${diff} gün kaldı)`}`
        });
      }
    });

    // 7. Hava Durumu Entegreli: 3 Gün Sonrasına Kadar Riskli Durumlar + 1 Hafta İçinde Önemli Doğa Olayı
    const wdList = mState.weatherDaily || [];
    const snowCodes = new Set([71, 73, 75, 77, 85, 86]);
    const stormCodes = new Set([95, 96, 99]);
    for (let i = 0; i <= Math.min(3, wdList.length - 1); i++) {
      const wd = wdList[i];
      if (!wd || (wd.date && wd.date < today)) continue;
      const dStr = wd.date ? formatTr(wd.date) : (i === 0 ? 'Bugün' : `${i} Gün Sonra`);
      if (Number(wd.tempMin) <= 3) {
        alerts.push({
          level: 'danger',
          title: `❄️ Soğuk / Don Riski (${dStr}: ${wd.tempMin}°C)`,
          text: 'Kovanları açmayın, uçuş deliklerini daraltın, sıvı şurup vermeyin!'
        });
      }
      if (Number(wd.precipMm || 0) >= 5 || Number(wd.windMaxKmh || 0) >= 35) {
        alerts.push({
          level: 'amber',
          title: `🌧️ Yağış / Kuvvetli Rüzgar Riski (${dStr}: ${wd.precipMm || 0} mm · ${wd.windMaxKmh || 0} km/s)`,
          text: 'Kovan kapaklarını kontrol edin, yağış öncesi bakım işlerini tamamlayın.'
        });
      }
      if (Number(wd.tempMax || 0) >= 34) {
        alerts.push({
          level: 'amber',
          title: `☀️ Aşırı Sıcak Riski (${dStr}: ${wd.tempMax}°C)`,
          text: 'Arılıkta gölgede su bulundurun, havalandırmayı açın.'
        });
      }
    }
    for (let i = 0; i <= Math.min(6, wdList.length - 1); i++) {
      const wd = wdList[i];
      if (!wd || (wd.date && wd.date < today)) continue;
      const dStr = wd.date ? formatTr(wd.date) : `${i} Gün Sonra`;
      const wCode = Number(wd.weatherCode || 0);
      const events = [];
      if (Number(wd.windMaxKmh || 0) >= 50) events.push(`Şiddetli Fırtına (${wd.windMaxKmh} km/s)`);
      if (Number(wd.precipMm || 0) >= 20) events.push(`Kuvvetli Sağanak / Sel Riski (${wd.precipMm} mm)`);
      if (snowCodes.has(wCode) || Number(wd.tempMin) <= -2) events.push(`Kar / Sert Don (${wd.tempMin}°C)`);
      if (stormCodes.has(wCode)) events.push('Gök Gürültülü Fırtına / Dolu Riski');
      if (Number(wd.tempMax || 0) >= 38) events.push(`Sıcak Hava Dalgası (${wd.tempMax}°C)`);
      if (events.length > 0) {
        alerts.push({
          level: 'danger',
          title: `🌪️ 1 Hafta İçinde Önemli Doğa Olayı (${dStr}): ${events.join(' · ')}`,
          text: 'Önden tedbir alın: kovan kapaklarını sabitleyin, uçuş deliklerini koruyun.'
        });
      }
    }

    // 7B. Kovan Geçmişinden Öğrenen Akıllı Uyarılar
    if (U && typeof U.computeHistorySmartAlerts === 'function') {
      U.computeHistorySmartAlerts(d).forEach((sa) => alerts.push(sa));
    }

    const seenMap = (() => {
      try { return JSON.parse(localStorage.getItem('aricilik_mob_alert_seen') || '{}'); } catch (_e) { return {}; }
    })();
    let seenChanged = false;
    const activeSet = new Set(alerts.map((a) => a.title));
    Object.keys(seenMap).forEach((k) => {
      if (!activeSet.has(k)) { delete seenMap[k]; seenChanged = true; }
    });
    const filtered7d = alerts.filter((a) => {
      if (!seenMap[a.title]) {
        seenMap[a.title] = today;
        seenChanged = true;
      }
      return daysBetween(seenMap[a.title]) < 7;
    });
    if (seenChanged) {
      try { localStorage.setItem('aricilik_mob_alert_seen', JSON.stringify(seenMap)); } catch (_e) {}
    }
    return filtered7d;
  }

  function updateHeaderBadges() {
    const netEl = document.getElementById('mNetBadge');
    const qEl = document.getElementById('mQueueBadge');
    const nameEl = document.getElementById('mApiaryName');
    const drawerTitleEl = document.getElementById('mDrawerTitle');
    const dotEl = document.getElementById('mAlertDot');

    if (nameEl && mState.data && mState.data.settings) {
      const apiaryTitle = mState.data.settings.apiaryName || 'Arıcılık Asistanım';
      nameEl.textContent = apiaryTitle;
      if (drawerTitleEl) drawerTitleEl.textContent = apiaryTitle;
    }
    if (netEl) {
      netEl.textContent = navigator.onLine ? 'Çevrimiçi' : 'Çevrimdışı';
      netEl.className = `m-pill ${navigator.onLine ? 'ok' : 'off'}`;
    }
    if (qEl) {
      const showPending = mState.queue.length > 0 && (!navigator.onLine || !mState.syncing);
      qEl.style.display = showPending ? 'inline-block' : 'none';
      qEl.textContent = `${mState.queue.length} Bekleyen`;
    }
    const dismissed = getDismissedAlertSet();
    const unreadCount = computeReminders().filter((a) => !dismissed.has(a.title)).length;
    if (dotEl) {
      dotEl.style.display = unreadCount > 0 ? 'inline-block' : 'none';
      dotEl.textContent = String(unreadCount);
    }
    try {
      if ('setAppBadge' in navigator) {
        if (unreadCount > 0) navigator.setAppBadge(unreadCount).catch(() => {});
        else if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(() => {});
      }
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then((reg) => {
          if (reg && reg.getNotifications && unreadCount === 0) {
            reg.getNotifications({ tag: 'aricilik-uyari' }).then((list) => list.forEach((n) => n.close()));
          }
          if (reg && reg.active) {
            reg.active.postMessage({ type: 'SET_BADGE', count: unreadCount });
          }
        }).catch(() => {});
      }
    } catch (_bErr) {}
    const instBtn = document.getElementById('btnTopInstall');
    if (instBtn) {
      instBtn.style.display = isStandaloneApp() ? 'none' : 'inline-flex';
    }
  }

  function openModal(title, html) {
    document.getElementById('mModalTitle').textContent = title;
    document.getElementById('mModalBody').innerHTML = html;
    document.getElementById('mModalBackdrop').classList.add('open');
  }

  function closeModal() {
    document.getElementById('mModalBackdrop').classList.remove('open');
  }

  function getHiveUrl(hiveId) {
    const base = (mState.serverUrl || window.location.origin).replace(/\/+$/, '');
    const token = mState.data && mState.data.settings && mState.data.settings.qrToken;
    return token
      ? `${base}/?hive=${encodeURIComponent(hiveId)}&t=${encodeURIComponent(token)}`
      : `${base}/?hive=${encodeURIComponent(hiveId)}`;
  }

  function renderHiveDetail(hive) {
    const q = getQueenColor(hive.queenYear);
    const insps = (mState.data.inspections || []).filter((i) => i.hiveId === hive.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const voices = (mState.data.voiceNotes || []).filter((v) => v.hiveId === hive.id).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    const varroas = (mState.data.varroaLogs || []).filter((v) => v.hiveId === hive.id || v.hiveId === 'all');

    const MOB_FRAME_TAGS = { yavrulu: 'YAV', yavrulu_polenli: 'Y/P', balli: 'BAL', polenli: 'POL', balli_polenli: 'B/P', ham: 'TEM', bos: 'BOŞ' };
    const renderBar = (arr, boxKey) => {
      if (!Array.isArray(arr)) return '';
      return `
        <div class="m-frames">${arr.map((t, i) => {
          const fk = `${hive.id}:${boxKey}:${i}`;
          const isLifted = mState.liftedMobFrame === fk;
          return `<div class="m-frame ${esc(t)} ${isLifted ? 'lifted' : ''}" data-mob-frame="${esc(fk)}"><span>${i + 1}</span><small class="m-frame-tag">${MOB_FRAME_TAGS[t] || 'BOŞ'}</small><button type="button" class="m-frame-unlift" data-mob-unlift="1" title="Çıtayı İndir">⬇️</button></div>`;
        }).join('')}</div>
      `;
    };

    return `
      <div style="margin-bottom:10px;">
        <button type="button" class="m-btn m-btn-sm" id="btnBackHives">← Tüm Kovanlar</button>
      </div>
      <div class="m-card">
        <div class="m-card-head">
          <div>
            <h2>${esc(hive.name)}</h2>
            ${hive.title ? `<div class="m-sub" style="font-weight:700; color:#9a3412;">${esc(hive.title)}</div>` : ''}
            <div class="m-sub">${esc(hive.race)} · ${hive.stories} Katlı · Son: ${formatTr(hive.lastInspection)}</div>
          </div>
          <span class="m-badge ${hive.healthFlag === 'red' ? 'red' : hive.healthFlag === 'orange' ? 'amber' : 'green'}">
            ${hive.healthFlag === 'red' ? '🚩 Tedavi' : hive.healthFlag === 'orange' ? '🟧 Risk' : '✓ Sağlıklı'}
          </span>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin:8px 0; font-size:13px;">
          <span class="m-badge"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${q.hex};border:1px solid #333;"></span>Ana: ${esc(hive.queenYear)} (${q.name})</span>
          <span class="m-badge">Yavrulu: ${Number(hive.broodCount || 0)} (Kapalı: ${Number(hive.sealedBroodFrames || 0)} / Açık: ${Number(hive.openBroodFrames || 0)})</span>
          <span class="m-badge">Bal/Polen: ${Number(hive.honeyPollenCount || 0)}</span>
        </div>

        <div style="font-size:12px; font-weight:700; color:var(--muted);">1. Kat (Kuluçkalık) — Çıtaya dokunup türünü değiştirin</div>
        ${renderBar(hive.broodBoxLayout, 'brood')}
        ${Number(hive.stories) >= 2 ? `<div style="font-size:12px; font-weight:700; color:var(--muted);">2. Kat (Ballık) — Çıtaya dokunup türünü değiştirin</div>${renderBar(hive.superLayout, 'super')}` : ''}

        <p style="font-size:13px; color:var(--muted); margin:8px 0;">${esc(hive.notes || 'Not yok.')}</p>

        <div class="m-actions-row">
          <button type="button" class="m-btn m-btn-primary" id="btnMobInspect">+ Muayene</button>
          <button type="button" class="m-btn" id="btnMobVoiceNote">🎙️ Sesli Not</button>
          <button type="button" class="m-btn" id="btnMobShowQr">📷 QR Kodu</button>
          <button type="button" class="m-btn" id="btnMobFlag">🚩 Bayrak</button>
        </div>
      </div>

      <div class="m-card" style="border:1.5px solid ${isCloud ? '#16a34a' : '#ea580c'};">
        <div class="m-card-head" style="margin-bottom:6px;">
          <h3 style="margin:0;">☁️ Masaüstü & Bulut Bağlantısı</h3>
          <span class="m-pill ${isCloud ? 'ok' : 'warn'}">${isCloud ? 'Bağlı' : 'Kod Gerekli'}</span>
        </div>
        <p style="margin:0 0 8px; font-size:12px; color:var(--muted);">
          Bilgisayardaki <strong>Ayarlar → Bulut (Supabase) & HTTPS</strong> bölümündeki Arılık Eşitleme Kodunu girip <strong>Eşitle</strong>ye basın.
        </p>
        <div class="m-field" style="margin-bottom:8px;">
          <label for="mobCloudCodeInput">Arılık Eşitleme Kodu</label>
          <input type="text" id="mobCloudCodeInput" value="${esc(cloudCfg.syncCode || '')}" placeholder="ör: wqhm8xp43i" autocomplete="off" />
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="m-btn m-btn-primary m-btn-sm" id="btnMobSaveCloudCode">💾 Kodu Kaydet & Eşitle</button>
          <button type="button" class="m-btn m-btn-sm" id="btnMobScanSyncQr">📷 QR Okut</button>
        </div>
      </div>

      <div class="m-card" style="border:1.5px solid #f59e0b;">
        <div class="m-card-head" style="margin-bottom:4px;">
          <div>
            <h3>⚡ Saha Modu — Tek Dokunuş Hızlı Kontrol</h3>
            <div class="m-sub">Eldivenle tek dokunuşta tarih-saat damgalı muayene kaydı</div>
          </div>
        </div>
        <div class="m-field-grid">
          <button type="button" class="m-field-btn" data-saha-action="brood" data-saha-hive="${esc(hive.id)}">🥚 Yavru Var</button>
          <button type="button" class="m-field-btn" data-saha-action="queen" data-saha-hive="${esc(hive.id)}">👑 Ana Görüldü</button>
          <button type="button" class="m-field-btn" data-saha-action="super" data-saha-hive="${esc(hive.id)}">🍯 Bal / Kat Eklendi</button>
          <button type="button" class="m-field-btn" data-saha-action="varroa" data-saha-hive="${esc(hive.id)}">🩺 Varroa İlacı Verildi</button>
          <button type="button" class="m-field-btn span2" data-saha-action="feed" data-saha-hive="${esc(hive.id)}">🥣 Besleme Yapıldı</button>
        </div>
      </div>

      <div class="m-card">
        <h3>🎙️ Sesli Notlar (${voices.length})</h3>
        ${voices.length === 0 ? '<p class="m-sub">Bu kovana ait sesli not yok.</p>' : voices.map((v) => `
          <div style="padding:8px 0; border-bottom:1px solid var(--border);">
            <div style="font-size:12px; color:var(--muted);">${formatTr(v.createdAt)} · ${new Date(v.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</div>
            ${v.transcript ? `<div style="font-size:13.5px; margin:4px 0;">"${esc(v.transcript)}"</div>` : ''}
            ${v.audioDataUrl ? `<audio controls src="${esc(v.audioDataUrl)}" style="width:100%; height:36px; margin-top:4px;"></audio>` : ''}
          </div>
        `).join('')}
      </div>

      ${(() => {
        const photoInsps = insps.filter((i) => i.photoDataUrl);
        if (photoInsps.length < 2) return '';
        const latest = photoInsps[0];
        const prev = photoInsps[1];
        return `
          <div class="m-card">
            <h3>📸 Öncesi / Sonrası Fotoğraf Kıyaslama</h3>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px;">
              <div>
                <div class="m-sub" style="margin-bottom:4px;">Önceki (${formatTr(prev.date)})</div>
                <img src="${esc(prev.photoDataUrl)}" style="width:100%; height:110px; object-fit:cover; border-radius:8px; border:1px solid var(--border);" />
              </div>
              <div>
                <div class="m-sub" style="margin-bottom:4px;">Son (${formatTr(latest.date)})</div>
                <img src="${esc(latest.photoDataUrl)}" style="width:100%; height:110px; object-fit:cover; border-radius:8px; border:1px solid var(--border);" />
              </div>
            </div>
          </div>
        `;
      })()}

      <div class="m-card">
        <h3>📋 Muayene & Varroa Geçmişi</h3>
        ${insps.length === 0 && varroas.length === 0 ? '<p class="m-sub">Henüz kayıt yok.</p>' : `
          ${insps.slice(0, 6).map((i) => `
            <div class="m-alert ${i.swarmCells ? 'danger' : ''}">
              <h4>${formatTr(i.date)} · ${i.queenSeen ? 'Ana ✓' : 'Ana ?'} · ${i.freshEggs ? 'Yumurta ✓' : 'Yumurta Yok'}</h4>
              <p>${esc(i.actionTaken)} ${i.notes ? '— ' + esc(i.notes) : ''}</p>
              ${i.photoDataUrl ? `<img src="${esc(i.photoDataUrl)}" style="max-width:100%; max-height:140px; border-radius:8px; margin-top:6px; object-fit:cover;" />` : ''}
            </div>
          `).join('')}
          ${varroas.slice(0, 4).map((v) => `
            <div class="m-alert">
              <h4>🪲 ${formatTr(v.date)} · ${esc(v.method)}</h4>
              <p>${esc(v.notes || 'Uygulandı')}</p>
            </div>
          `).join('')}
        `}
      </div>
    `;
  }

  function getMobileWeatherSnapshot() {
    const cur = mState.weatherCurrent || null;
    const daily = Array.isArray(mState.weatherDaily) ? mState.weatherDaily : [];
    const todayD = daily[0] || null;
    const tempC = cur && cur.temp != null ? Number(cur.temp) : (todayD && todayD.tempMax != null ? Number(todayD.tempMax) : 10);
    const windKmh = cur && cur.windKmh != null ? Number(cur.windKmh) : (todayD && todayD.windMaxKmh != null ? Number(todayD.windMaxKmh) : 6);
    const precipMm = cur && cur.precipMm != null ? Number(cur.precipMm) : (todayD && todayD.precipMm != null ? Number(todayD.precipMm) : 0);
    const nightLow = todayD && todayD.tempMin != null ? Math.round(Number(todayD.tempMin)) : Math.round(tempC - 3);
    const code = cur && cur.weatherCode != null ? cur.weatherCode : (todayD && todayD.weatherCode != null ? todayD.weatherCode : 1);
    const meta = FL.weatherCodeToMeta ? FL.weatherCodeToMeta(code) : { desc: 'Açık', icon: '☀️', rain: precipMm >= 0.5 };
    return {
      hasLive: Boolean(cur || todayD),
      tempC: Math.round(tempC),
      windKmh: Math.round(windKmh),
      precipMm: Number(precipMm.toFixed(1)),
      nightLow,
      icon: meta.icon,
      desc: cur && cur.desc ? cur.desc : meta.desc,
      rainLabel: precipMm >= 0.5 ? `${precipMm.toFixed(1)} mm` : 'yok'
    };
  }

  function renderHomeTab() {
    const hives = (mState.data && mState.data.hives) || [];
    const cloudCfgHome = loadCloudCfg();
    const isCloudHome = CS.isConfigured && CS.isConfigured(cloudCfgHome);
    const activeCount = hives.filter((h) => h.status === 'Aktif').length;
    const totalFrames = hives.reduce((sum, h) => sum + Number(h.broodBoxFrames || 0) + Number(h.superFrames || 0) + Number(h.super2Frames || 0) + Number(h.super3Frames || 0), 0);
    const dismissed = getDismissedAlertSet();
    const unreadAlerts = computeReminders().filter((a) => !dismissed.has(a.title)).length;
    const settings = (mState.data && mState.data.settings) || {};
    const locTxt = settings.customLocationLabel || [settings.district, settings.city].filter(Boolean).join(', ') || 'Konum Ayarlı';
    const altTxt = settings.realAltitudeMeters != null ? ` · ⛰️ ${settings.realAltitudeMeters} m` : '';

    const wx = getMobileWeatherSnapshot();
    const nowHour = new Date().getHours();
    const bee = FL.evaluateBeeActivity
      ? FL.evaluateBeeActivity({ tempC: wx.tempC, windKmh: wx.windKmh, precipMm: wx.precipMm, hour: nowHour, desc: wx.desc })
      : { label: 'dinleniyor', tone: 'muted', icon: '🐝', reason: '' };
    const flora = FL.computeFlowerTimeline
      ? FL.computeFlowerTimeline(settings, null, mState.climateShiftDays || 0)
      : { overallStatus: 'açmadı', overallDetail: 'Takvim hazır', overallTone: 'muted', items: [], active: [], nextFlower: null };
    const hourly = Array.isArray(mState.weatherHourly) ? mState.weatherHourly : [];
    const actions = FL.getTodayActionItems
      ? FL.getTodayActionItems({ tempC: wx.tempC, windKmh: wx.windKmh, precipMm: wx.precipMm, monthIdx: new Date().getMonth(), floraSummary: flora, locLabel: locTxt })
      : [];
    const nextDays = (Array.isArray(mState.weatherDaily) ? mState.weatherDaily : []).slice(1, 6);

    return `
      <div id="mPtrBanner" class="m-ptr-pill">⬇️ Yenilemek için bırakın</div>
      ${hives.length === 0 && !isCloudHome ? `
        <div class="m-card" style="border:1.5px solid #ea580c; background:rgba(255,247,237,0.96);">
          <h3 style="margin:0 0 6px;">🔗 Masaüstü Kovanlarını Bağla</h3>
          <p style="margin:0 0 10px; font-size:13px;">Henüz eşitleme kodu kayıtlı değil. PC uygulamasındaki <strong>Ayarlar → Bulut & HTTPS</strong> kodunu girin veya QR okutun.</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="m-btn m-btn-primary m-btn-sm" data-go-settings-sync="1">🔑 Kod Gir</button>
            <button type="button" class="m-btn m-btn-sm" data-go-qr-sync="1">📷 QR Okut</button>
          </div>
        </div>
      ` : ''}
      <div class="m-card m-hero-card">
        <div class="m-card-head" style="margin-bottom:4px;">
          <div>
            <h3 style="margin:0;">🐝 Arılık Özeti</h3>
            <div class="m-sub">📍 ${esc(locTxt)}${esc(altTxt)} · v${esc(MOBILE_VERSION)}</div>
          </div>
          <span class="m-pill ${CS.isConfigured && CS.isConfigured(loadCloudCfg()) ? 'ok' : ''}">${CS.isConfigured && CS.isConfigured(loadCloudCfg()) ? '☁️ Bulut' : '🏠 Yerel'}</span>
        </div>
        <div class="m-kpi-row">
          <div class="m-kpi-box"><strong>${activeCount}/${hives.length}</strong><span>Aktif Kovan</span></div>
          <div class="m-kpi-box"><strong>${totalFrames}</strong><span>Toplam Çıta</span></div>
          <div class="m-kpi-box"><strong>${unreadAlerts}</strong><span>Aktif Uyarı</span></div>
        </div>
      </div>

      <div class="m-wx-hero" id="mobWxHeroCard" style="cursor:pointer; position:relative;" title="Şehir seçmek için dokunun">
        <div class="m-wx-hero-top">
          <div>
            <div style="font-size:12px; opacity:0.9; font-weight:700; margin-bottom:2px;">📍 ${esc(locTxt)}${wx.hasLive ? '' : ' · Çevrimdışı'}</div>
            <div class="m-wx-temp">${wx.tempC}°C</div>
            <div class="m-wx-desc">${esc(wx.desc)}</div>
          </div>
          <div class="m-wx-ico">${wx.icon}</div>
        </div>
        <div class="m-wx-meta">
          <div>🌧️ Yağmur<strong>${esc(wx.rainLabel)}</strong></div>
          <div>💨 Rüzgar<strong>${wx.windKmh} km/s</strong></div>
          <div>🌙 Gece<strong>${wx.nightLow}°C</strong></div>
        </div>
        <button type="button" id="btnMobWxAutoLoc" title="Otomatik Konum Bul" style="position:absolute; right:10px; bottom:8px; background:rgba(255,255,255,0.24); color:#fff; border:1px solid rgba(255,255,255,0.45); border-radius:999px; padding:3px 9px; font-size:11px; font-weight:800; cursor:pointer; backdrop-filter:blur(4px);">📍 Konum</button>
      </div>

      ${hourly.length > 0 ? `
        <div class="m-hour-strip">
          ${hourly.slice(0, 12).map((h, idx) => {
            const hm = FL.weatherCodeToMeta ? FL.weatherCodeToMeta(h.weatherCode) : { icon: '🌤️' };
            const lbl = idx === 0 ? 'Şimdi' : String(h.label || h.time || '').slice(11, 16);
            return `
              <div class="m-hour-pill ${idx === 0 ? 'now' : ''}">
                <span>${esc(lbl)}</span>
                <span class="m-hi">${hm.icon}</span>
                <span class="m-ht">${Math.round(Number(h.temp || 0))}°</span>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <div class="m-status-pair">
        <div class="m-status-tile ${esc(bee.tone)}">
          <div class="m-st-ico">🐝</div>
          <div class="m-st-lbl">Arılar</div>
          <div class="m-st-val">${esc(bee.label)}</div>
          <div class="m-st-sub">${esc(bee.reason || '')}</div>
        </div>
        <div class="m-status-tile clickable ${esc(flora.overallTone || 'muted')}" data-open-flora="1">
          <div class="m-st-ico">🌸</div>
          <div class="m-st-lbl">Çiçekler</div>
          <div class="m-st-val">${esc(flora.overallStatus)}</div>
          <div class="m-st-sub">${esc(flora.overallDetail)} →</div>
        </div>
      </div>

      <div class="m-card">
        <div class="m-card-head" style="margin-bottom:4px;">
          <h3 style="margin:0;">🐝 Bugün Ne Yapayım?</h3>
          <button type="button" class="m-btn m-btn-sm" data-open-flora="1">🌸 Çiçekler</button>
        </div>
        ${actions.map((it) => `
          <div class="m-todo-row">
            <span style="font-size:17px; line-height:1.2;">${it.icon}</span>
            <span>${esc(it.text)}</span>
          </div>
        `).join('')}
      </div>

      ${nextDays.length > 0 ? `
        <div class="m-card">
          <h3 style="margin:0 0 6px;">Sonraki Günler</h3>
          ${nextDays.map((day) => {
            const ev = FL.evaluateDayForecast ? FL.evaluateDayForecast(day, settings, mState.climateShiftDays || 0) : null;
            if (!ev) return '';
            return `
              <details class="m-day-item">
                <summary>
                  <span>${esc(ev.dayShort)}</span>
                  <span style="font-size:18px; text-align:center;">${ev.icon}</span>
                  <span>${ev.tempMin}°–${ev.tempMax}°</span>
                  <span class="m-day-col-st ${esc(ev.bee.tone)}"><span>🐝</span><span>${esc(ev.bee.short)}</span></span>
                  <span class="m-day-col-st muted"><span>🌸</span><span>${esc(ev.floraStatus)}</span></span>
                  <span style="text-align:right; color:var(--muted);">▾</span>
                </summary>
                <div class="m-day-detail">
                  <strong>${esc(ev.desc)}</strong> · Yağış: ${ev.precipMm} mm · Rüzgar: ${ev.windMaxKmh} km/s<br>
                  ${esc(ev.explanation)}
                </div>
              </details>
            `;
          }).join('')}
        </div>
      ` : ''}
    `;
  }

  function getMobActiveFloraCopy() {
    const settings = (mState.data && mState.data.settings) || {};
    const prof = FL.resolveFloraProfile ? FL.resolveFloraProfile(settings) : { label: 'Yerel Flora', flowers: [] };
    return {
      label: prof.label || 'Yerel Flora',
      flowers: (prof.flowers || []).map((f) => ({
        id: f.id,
        icon: f.icon || '🌸',
        name: f.name,
        start: f.start,
        peak: f.peak,
        end: f.end,
        nectar: f.nectar || 'Orta',
        pollen: f.pollen || 'Orta',
        note: f.note || ''
      }))
    };
  }

  function saveMobCustomFlora(customFlora) {
    if (!mState.data) mState.data = {};
    if (!mState.data.settings) mState.data.settings = {};
    mState.data.settings.customFlora = customFlora;
    saveLocal();
    queueMutation('settingsPatch', { customFlora });
    render();
  }

  function openMobFlowerEditModal(flowerId = '') {
    const copy = getMobActiveFloraCopy();
    const existing = flowerId ? copy.flowers.find((f) => f.id === flowerId) : null;
    const isEdit = Boolean(existing);
    const val = existing || { icon: '🌸', name: '', start: '04-01', peak: '04-20', end: '05-10', nectar: 'Orta', pollen: 'Orta', note: '' };
    const levels = ['Düşük', 'Az', 'Orta', 'Yüksek', 'Çok yüksek'];
    openModal(isEdit ? `✏️ ${val.name}` : '➕ Çiçek / Bitki Ekle', `
      <form id="mobFlowerEditForm">
        <div style="display:grid; grid-template-columns:72px 1fr; gap:8px;">
          <div class="m-field"><label>Simge</label><input type="text" name="icon" value="${esc(val.icon)}" maxlength="6" style="text-align:center; font-size:18px;" /></div>
          <div class="m-field"><label>Çiçek / Bitki Adı</label><input type="text" name="name" value="${esc(val.name)}" placeholder="Örn: Kekik, Kestane..." required /></div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
          <div class="m-field"><label>Başlar</label><input type="text" name="start" value="${esc(val.start)}" placeholder="04-01" required /></div>
          <div class="m-field"><label>Zirve</label><input type="text" name="peak" value="${esc(val.peak)}" placeholder="04-20" required /></div>
          <div class="m-field"><label>Biter</label><input type="text" name="end" value="${esc(val.end)}" placeholder="05-10" required /></div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="m-field"><label>Nektar</label><select name="nectar">${levels.map((lv) => `<option value="${lv}" ${val.nectar === lv ? 'selected' : ''}>${lv}</option>`).join('')}</select></div>
          <div class="m-field"><label>Polen</label><select name="pollen">${levels.map((lv) => `<option value="${lv}" ${val.pollen === lv ? 'selected' : ''}>${lv}</option>`).join('')}</select></div>
        </div>
        <div class="m-field"><label>Kısa Not</label><input type="text" name="note" value="${esc(val.note)}" placeholder="Örn: Teşvik beslemesi kesilir." /></div>
        <div class="m-sub" style="margin-bottom:8px;">Tarih biçimi: <strong>AA-GG</strong> (ör. 15 Nisan → <code>04-15</code>)</div>
        <button type="submit" class="m-btn m-btn-primary m-btn-block">💾 ${isEdit ? 'Güncelle & Eşitle' : 'Listeye Ekle & Eşitle'}</button>
      </form>
    `);
    const form = document.getElementById('mobFlowerEditForm');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const item = FL.sanitizeFlowerItem({
          id: existing ? existing.id : '',
          icon: fd.get('icon'),
          name: fd.get('name'),
          start: fd.get('start'),
          peak: fd.get('peak'),
          end: fd.get('end'),
          nectar: fd.get('nectar'),
          pollen: fd.get('pollen'),
          note: fd.get('note')
        }, copy.flowers.length);
        if (!item) { showToast('Geçerli bir çiçek adı yazın.'); return; }
        const nextFlowers = isEdit
          ? copy.flowers.map((f) => (f.id === existing.id ? item : f))
          : [...copy.flowers, item];
        nextFlowers.sort((a, b) => a.start.localeCompare(b.start));
        const s = (mState.data && mState.data.settings) || {};
        const locLabel = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || copy.label;
        saveMobCustomFlora({
          profileLabel: (s.customFlora && s.customFlora.profileLabel) || locLabel,
          source: 'manual',
          locationKey: `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase(),
          updatedAt: new Date().toISOString(),
          flowers: nextFlowers
        });
        closeModal();
        showToast(isEdit ? `"${item.name}" güncellendi!` : `"${item.name}" eklendi!`);
      };
    }
  }

  async function researchMobFloraWithAi(silent = false) {
    if (mState.floraResearchLoading) return false;
    if (!navigator.onLine) {
      if (!silent) showToast('Çiçek araştırması için internet bağlantısı gerekiyor.');
      return false;
    }
    const s = (mState.data && mState.data.settings) || {};
    const payload = {
      city: s.city || '',
      district: s.district || '',
      label: s.customLocationLabel || '',
      altitudeMeters: s.realAltitudeMeters != null ? Number(s.realAltitudeMeters) : null,
      lat: s.lat != null ? Number(s.lat) : null,
      lon: s.lon != null ? Number(s.lon) : null
    };
    const locLabel = payload.label || [payload.district, payload.city].filter(Boolean).join(', ') || 'Bursa';
    mState.floraResearchLoading = true;
    render();
    if (!silent) showToast(`🤖 "${locLabel}" florası araştırılıyor...`);
    try {
      let result = null;
      // 1. Önce yerel masaüstü sunucusu varsa onu dene
      try {
        const base = (mState.serverUrl || window.location.origin || '').replace(/\/+$/, '');
        if (/^https?:\/\//i.test(base) && !base.includes('github.io')) {
          const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => ctrl.abort(), 6000) : null;
          const res = await fetch(`${base}/api/research-flora`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            ...(ctrl ? { signal: ctrl.signal } : {})
          });
          if (timer) clearTimeout(timer);
          const j = await res.json();
          if (j && j.ok && Array.isArray(j.flowers) && j.flowers.length > 0) result = j;
        }
      } catch (_pcErr) {}

      // 2. Doğrudan Gemini API çağrısı
      if (!result) {
        const key = getEffectiveMobGeminiKey();
        if (!key) {
          if (!silent) {
            mState.floraResearchLoading = false;
            render();
            openMobAiKeySetupModal(() => { researchMobFloraWithAi(false); });
          }
          return false;
        }
        const prompt = FL.buildFloraResearchPrompt(payload);
        const attempts = [
          { model: 'gemini-flash-latest', useThinkingZero: true, timeoutMs: 22000 },
          { model: 'gemini-flash-lite-latest', useThinkingZero: false, timeoutMs: 24000 }
        ];
        let lastErr = null;
        for (const att of attempts) {
          const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => ctrl.abort(), att.timeoutMs) : null;
          try {
            const generationConfig = { temperature: 0.2, responseMimeType: 'application/json' };
            if (att.useThinkingZero) generationConfig.thinkingConfig = { thinkingBudget: 0 };
            const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${att.model}:generateContent`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
              body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig }),
              ...(ctrl ? { signal: ctrl.signal } : {})
            });
            if (timer) clearTimeout(timer);
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const pj = await r.json();
            const txt = (pj.candidates && pj.candidates[0] && pj.candidates[0].content && pj.candidates[0].content.parts && pj.candidates[0].content.parts[0] && pj.candidates[0].content.parts[0].text) || '';
            const parsed = FL.parseFloraResearchResponse(txt, locLabel);
            result = { ok: true, ...parsed };
            break;
          } catch (e) {
            if (timer) clearTimeout(timer);
            lastErr = e;
          }
        }
        if (!result) throw lastErr || new Error('Gemini yanıt vermedi.');
      }

      saveMobCustomFlora({
        profileLabel: result.profileLabel || locLabel,
        source: 'ai',
        locationKey: `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase(),
        updatedAt: new Date().toISOString(),
        flowers: result.flowers
      });
      if (!silent) showToast(`✅ "${result.profileLabel}" için ${result.flowers.length} yerel çiçek güncellendi!`);
      return true;
    } catch (err) {
      if (!silent) showToast('Araştırma başarısız: ' + (err.message || 'Bağlantı hatası'));
      return false;
    } finally {
      mState.floraResearchLoading = false;
      render();
    }
  }

  function renderFloraTab() {
    const settings = (mState.data && mState.data.settings) || {};
    const locTxt = settings.customLocationLabel || [settings.district, settings.city].filter(Boolean).join(', ') || 'Konum Ayarlı';
    const altTxt = settings.realAltitudeMeters != null ? ` · ⛰️ ${settings.realAltitudeMeters} m` : '';
    const shiftDays = Number(mState.climateShiftDays || 0);
    const flora = FL.computeFlowerTimeline
      ? FL.computeFlowerTimeline(settings, null, shiftDays)
      : { profileLabel: 'Marmara', isCustom: false, customSource: 'default', altShift: 0, climateShiftDays: 0, items: [] };
    const weekStrip = FL.computeWeeklyFlowStrip
      ? FL.computeWeeklyFlowStrip(mState.weatherDaily || [], settings, shiftDays)
      : [];
    const fmtDm = FL.formatDayMonthTr || ((iso) => iso || '—');
    const diffBadgeCls = shiftDays > 0 ? '' : shiftDays < 0 ? 'early' : 'same';
    const diffBadgeTxt = shiftDays > 0 ? `${shiftDays} gün geç` : shiftDays < 0 ? `${Math.abs(shiftDays)} gün erken` : 'Geçen yılla aynı';
    const srcTxt = flora.isCustom
      ? (flora.customSource === 'ai' ? '🤖 Yapay Zeka Listesi' : '✏️ Özel Liste')
      : '📋 Bölge Şablonu';

    return `
      <div class="m-card" style="background:linear-gradient(135deg, #f59e0b 0%, #ea580c 100%); color:#fff; border:none;">
        <div class="m-card-head" style="margin-bottom:4px;">
          <div>
            <h3 style="margin:0; color:#fff;">🌸 Bölgesel Çiçekler & Akım</h3>
            <div style="font-size:12px; opacity:0.92; margin-top:2px;">📍 ${esc(locTxt)}${esc(altTxt)}</div>
          </div>
          <button type="button" class="m-btn m-btn-sm" id="btnMobFloraLoc" style="background:rgba(255,255,255,0.22); color:#fff; border-color:rgba(255,255,255,0.35);">📍 Konum</button>
        </div>
        <div style="font-size:11.5px; opacity:0.95; font-weight:700;">Profil: ${esc(flora.profileLabel)}</div>
        <span class="m-flora-src-pill">${srcTxt}</span>
        <div class="m-flora-toolbar">
          <button type="button" class="m-btn m-btn-sm" id="btnMobResearchFlora" ${mState.floraResearchLoading ? 'disabled' : ''} style="background:#fff; color:#c2410c; border:none;">${mState.floraResearchLoading ? '🤖 Araştırılıyor...' : '🤖 AI ile Araştır'}</button>
          <button type="button" class="m-btn m-btn-sm" id="btnMobAddFlower" style="background:rgba(255,255,255,0.22); color:#fff; border-color:rgba(255,255,255,0.38);">+ Çiçek Ekle</button>
          ${flora.isCustom ? '<button type="button" class="m-btn m-btn-sm" id="btnMobResetFlora" style="background:rgba(255,255,255,0.18); color:#fff; border-color:rgba(255,255,255,0.35);">↺ Varsayılan</button>' : ''}
        </div>
      </div>

      ${flora.items.map((fl) => `
        <div class="m-flora-card">
          <div class="m-flora-top">
            <div class="m-flora-name">${fl.icon} ${esc(fl.name)}</div>
            <span class="m-flora-pill ${esc(fl.state)}">${esc(fl.badgeText)}</span>
          </div>
          <div class="m-flora-nec">
            <span>Çiçek nektarı</span>
            <span>${esc(fl.nectarStatus)}</span>
          </div>
          <div class="m-flora-bar"><i style="width:${fl.progressPct}%;"></i></div>
          <div class="m-flora-dates">
            <div>Başlar<strong>${esc(fmtDm(fl.startIso))}</strong></div>
            <span>→</span>
            <div class="peak-col">Zirve<strong>${esc(fmtDm(fl.peakIso))} ★</strong></div>
            <span>→</span>
            <div>Biter<strong>${esc(fmtDm(fl.endIso))}</strong></div>
          </div>
          <div style="margin-top:8px; font-size:11.5px; color:var(--muted);">${esc(fl.note)}</div>
          <div class="m-flora-card-actions">
            <button type="button" class="m-btn m-btn-sm" data-mob-edit-flower="${esc(fl.id)}">✏️ Düzenle</button>
            <button type="button" class="m-btn m-btn-sm m-btn-red" data-mob-del-flower="${esc(fl.id)}">🗑️</button>
          </div>
        </div>
      `).join('')}

      <div class="m-card">
        <h3 style="margin:0 0 4px;">Bu Hafta Akım</h3>
        <div class="m-sub">Günlük hava tahmini ve çiçek durumuna göre tahmini nektar akışı</div>
        ${weekStrip.length === 0
          ? '<div class="m-sub" style="margin-top:8px;">Hava tahmini bekleniyor. İnternet bağlantısıyla güncellenir.</div>'
          : `<div class="m-wk-flow">
          ${weekStrip.map((w) => `
            <div class="m-wk-pill ${w.isToday ? 'today' : ''}" title="${esc(w.hint || '')}">
              <span>${esc(w.dayShort)}</span>
              <span class="m-wki">${w.icon}</span>
              <span>${esc(w.label)}</span>
              ${w.temp != null ? `<span style="font-size:10.5px; opacity:0.85;">${w.temp}°</span>` : ''}
            </div>
          `).join('')}
        </div>`}
      </div>

      <div class="m-card">
        <h3 style="margin:0 0 4px;">Geçen Yılla Fark</h3>
        <div class="m-sub">${esc(mState.climateShiftSource || 'Open-Meteo arşiv verileri bekleniyor (internet bağlantısıyla güncellenir).')}</div>
        <div style="margin-top:8px;">
          ${flora.items.slice(0, 5).map((fl) => `
            <div class="m-diff-row">
              <div>
                <div style="font-size:13.5px; font-weight:800; color:var(--heading);">${fl.icon} ${esc(fl.name)} zirve</div>
                <div style="font-size:11.5px; color:var(--muted);">${fl.prevYear}: ${esc(fmtDm(fl.prevPeakIso))} → ${fl.curYear}: ${esc(fmtDm(fl.curPeakCompareIso))}</div>
              </div>
              <span class="m-diff-badge ${diffBadgeCls}">${esc(diffBadgeTxt)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderHivesTab() {
    const hives = (mState.data && mState.data.hives) || [];
    const cloudCfgHome = loadCloudCfg();
    const isCloudHome = CS.isConfigured && CS.isConfigured(cloudCfgHome);
    if (mState.selectedHiveId) {
      const found = hives.find((h) => h.id === mState.selectedHiveId);
      if (found) return renderHiveDetail(found);
    }

    return `
      <div class="m-card">
        <div class="m-card-head">
          <div>
            <h3>🪵 Kovanlarım (${hives.length})</h3>
            <div class="m-sub">QR okutarak veya karta dokunarak kovanı açın</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="m-btn m-btn-sm" id="btnMobBulkAction">⚡ Toplu İşlem</button>
            <button type="button" class="m-btn m-btn-sm" id="btnMobLocationQuick">📍 Konum</button>
            <button type="button" class="m-btn m-btn-sm m-btn-primary" id="btnMobScanQuick">📷 QR Okut</button>
          </div>
        </div>
      </div>
      ${hives.length === 0 ? (() => {
        const cCfg = loadCloudCfg();
        const hasCode = Boolean(cCfg && cCfg.syncCode);
        return `
          <div class="m-card">
            <h3 style="margin:0 0 6px;">☁️ Kovanlar Henüz Yüklenmedi</h3>
            ${hasCode ? `
              <p class="m-sub" style="margin-bottom:10px;">Bağlı Eşitleme Kodu: <strong>${esc(cCfg.syncCode)}</strong>. Bilgisayarınızdaki kovanları çekmek için dokunun:</p>
              <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnMobHivesPullNow">🔄 Şimdi Buluttan Çek</button>
            ` : `
              <p class="m-sub" style="margin-bottom:10px;">PC uygulamanızdaki <strong>Ayarlar → Bulut (Supabase) &amp; HTTPS</strong> bölümündeki Eşitleme Kodunu girin veya <strong>HTTPS QR</strong> kodunu okutun:</p>
              <div class="m-field">
                <label>Arılık Eşitleme Kodu</label>
                <input type="text" id="mobQuickSyncCode" placeholder="ör: a1b2c3d4" />
              </div>
              <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnMobQuickSyncConnect">☁️ Bağlan ve Kovanları Çek</button>
            `}
          </div>
        `;
      })() : hives.map((h) => {
        const q = getQueenColor(h.queenYear);
        const total = Number(h.broodBoxFrames || 0) + Number(h.superFrames || 0) + Number(h.super2Frames || 0) + Number(h.super3Frames || 0);
        return `
          <div class="m-card" data-open-hive="${esc(h.id)}" style="cursor:pointer;">
            <div class="m-card-head">
              <div>
                <h3>${esc(h.name)}</h3>
                ${h.title ? `<div class="m-sub" style="font-weight:700; color:#9a3412;">${esc(h.title)}</div>` : ''}
                <div class="m-sub">${h.stories} Katlı · ${total} Çıta · ${esc(h.race)}</div>
              </div>
              <span class="m-badge ${h.healthFlag === 'red' ? 'red' : h.healthFlag === 'orange' ? 'amber' : 'green'}">
                ${h.healthFlag === 'red' ? '🚩 Tedavi' : h.healthFlag === 'orange' ? '🟧 Risk' : '✓ İyi'}
              </span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:12.5px; color:var(--muted);">
              <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${q.hex};border:1px solid #444;margin-right:4px;"></span>Ana: ${h.queenYear} (${q.name})</span>
              <span>Son: ${formatTr(h.lastInspection)} →</span>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  const MOB_MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  function getMobAdjustedPlanIndex(monthIdx) {
    const s = (mState.data && mState.data.settings) || {};
    const regionShifts = { marmara: 0, karadeniz: 0, ege: -1, akdeniz: -1, ic_anadolu: 1, dogu_anadolu: 1, guneydogu: -1 };
    const rShift = Object.prototype.hasOwnProperty.call(regionShifts, s.region) ? regionShifts[s.region] : 0;
    const altShift = (s.altitude === 'yuksek' || (s.realAltitudeMeters != null && Number(s.realAltitudeMeters) >= 900)) ? 1 : 0;
    const offset = -(rShift + altShift);
    let idx = (monthIdx + offset) % 12;
    if (idx < 0) idx += 12;
    return idx;
  }

  function getMobCalendarMarkers(year, monthIdx) {
    const d = mState.data || {};
    const map = {};
    const add = (iso, mk) => {
      if (!iso) return;
      if (!map[iso]) map[iso] = [];
      map[iso].push(mk);
    };
    const toIso = (y, m, day) => `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const adjIdx = getMobAdjustedPlanIndex(monthIdx);
    const calSettings = d.settings || {};
    const calLocName = calSettings.customLocationLabel || [calSettings.district, calSettings.city].filter(Boolean).join(', ') || 'Bölgeniz';
    const monthFlora = FL && typeof FL.getMonthFloraItems === 'function' ? FL.getMonthFloraItems(calSettings, monthIdx + 1) : { items: [] };
    const monthFloraNames = (monthFlora.items || []).map((f) => f.name).join(', ');
    const highNectarFlow = (monthFlora.items || []).find((f) => /yüksek/i.test(String(f.nectar || '')));

    if (adjIdx === 0) {
      add(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', title: 'Ocak: Katı Kış Keki Kontrolü (Sıvı Şurup Verilmez)', detail: 'Kış salkımında sadece stoğu azalan kovana katı kek konur.' });
      add(toIso(year, monthIdx, 15), { kind: 'feed', icon: '🍰', title: 'Ocak Ortası Acil Kek Kontrolü', detail: 'Hafif kovanlara katı kek takviyesi.' });
    } else if (adjIdx === 1) {
      add(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', title: 'Şubat: Kış Keki Devam (Sıvı Şurup Yasak)', detail: 'Yavru başlangıcıyla stok tüketimi artar.' });
      add(toIso(year, monthIdx, 15), { kind: 'feed', icon: '🌾', title: 'Şubat Ortası: Polenli Kek Başlangıcı', detail: 'Ilıman günlerde yavru teşviki için polenli kek.' });
      add(toIso(year, monthIdx, 28), { kind: 'stop', icon: '🍰', title: 'Kış Keki Dönemi Sonu — Şuruba Geçiş Hazırlığı', detail: 'Havalar 12°C üzerine çıktığında Mart başında 1:1 şuruba geçilir.' });
    } else if (adjIdx === 2) {
      add(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍯', title: 'İlkbahar 1:1 Teşvik Şurubu Başlangıcı', detail: 'Hava 12°C üzerindeyse akşamüstü 1:1 şurup verilebilir.' });
      add(toIso(year, monthIdx, 10), { kind: 'feed', icon: '🌾', title: 'Polenli Kek Desteği', detail: 'Doğadan polen gelişi yetersizse proteinli kek ile yavru alanı desteklenir.' });
      for (let day = 5; day <= daysInMonth; day += 7) {
        add(toIso(year, monthIdx, day), { kind: 'feed', icon: '🍯', title: 'İlkbahar Teşvik Beslemesi (1:1 Şurup)', detail: 'Haftalık 1:1 teşvik şurubu kontrol günü.' });
      }
    } else if (adjIdx === 3) {
      add(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍯', title: `Nisan Başı (${calLocName}): 1:1 Teşvik Beslemesi`, detail: monthFloraNames ? `${calLocName} florası (${monthFloraNames}) açmadan önce yalnızca zayıf kolonilere hafif teşvik verilir.` : 'Yalnızca zayıf kolonilere hafif teşvik verilir.' });
      if (highNectarFlow && highNectarFlow.start) {
        const stopDay = Math.min(daysInMonth, Math.max(1, Number(String(highNectarFlow.start).split('-')[1] || 12)));
        add(toIso(year, monthIdx, stopDay), { kind: 'stop', icon: '⛔', title: `${calLocName}: ${highNectarFlow.name} Başlangıcı — Şurubu Kes!`, detail: `${calLocName} bölgesinde ${highNectarFlow.name} açtığı için şeker şurubu kesinlikle kesilir; bala şurup karışmaz.` });
      }
    } else if (adjIdx === 4) {
      const mLabel = monthFloraNames || 'İlkbahar Florası';
      add(toIso(year, monthIdx, 1), { kind: 'stop', icon: '🌼', title: `Mayıs (${calLocName}): ${mLabel} — Şurup Verilmez`, detail: `${calLocName} için doğal nektar akımı (${mLabel}) sürdüğü için şurup beslemesi kapalıdır; kat ve oğul kontrolü yapılır.` });
      add(toIso(year, monthIdx, 15), { kind: 'stop', icon: '⛔', title: 'Mayıs Ortası — Doğal Nektar Dönemi', detail: 'Şeker şurubu verilmez.' });
    } else if (adjIdx === 5 || adjIdx === 6) {
      const mLabel = monthFloraNames || 'Ana Bal Akımı';
      add(toIso(year, monthIdx, 1), { kind: 'stop', icon: '⛔', title: `${calLocName}: ${mLabel} — Tüm Besleme Kesildi`, detail: `Saf bal kalitesi için (${mLabel}) şeker şurubu ve kek kesinlikle verilmez.` });
      add(toIso(year, monthIdx, 15), { kind: 'stop', icon: '⛔', title: 'Bal Akımı Ortası (Besleme Kapalı)', detail: 'Doğal nektar akımı devam etmektedir.' });
    } else if (adjIdx === 7) {
      add(toIso(year, monthIdx, 1), { kind: 'stop', icon: '⛔', title: 'Ağustos Hasat Dönemi — Şurup Verilmez', detail: 'Bal sağımı tamamlanana kadar besleme yapılmaz.' });
      add(toIso(year, monthIdx, 18), { kind: 'feed', icon: '🍯', title: 'Hasat Sonrası 1:1 Teşvik Beslemesi Başlangıcı', detail: 'Sağım bittiyse kış arısı yetiştirmek için akşamüstü hafif 1:1 şurup başlanabilir.' });
      add(toIso(year, monthIdx, 25), { kind: 'feed', icon: '🍯', title: 'Sonbahar Yavru Teşvik Beslemesi (1:1)', detail: 'Ana arının sonbahar yavrusu atmasını destekler.' });
    } else if (adjIdx === 8) {
      add(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍯', title: 'Sonbahar Kışlık Stok Beslemesi Başlangıcı (2:1)', detail: 'Hasat ve Varroa sonrası koyu (2:1) şurup ile kış stoğu doldurulmaya başlanır.' });
      for (let day = 4; day <= daysInMonth; day += 6) {
        add(toIso(year, monthIdx, day), { kind: 'feed', icon: '🍯', title: 'Sonbahar Stok Beslemesi Aralığı (2:1)', detail: 'Kış stoğu tamamlama günü.' });
      }
    } else if (adjIdx === 9) {
      for (let day = 4; day <= 22; day += 6) {
        add(toIso(year, monthIdx, day), { kind: 'feed', icon: '🍯', title: 'Ekim: 2:1 Kışlık Stok Tamamlama', detail: 'Soğuklar bastırmadan kışlık bal stoğu tamamlanır.' });
      }
      add(toIso(year, monthIdx, 25), { kind: 'stop', icon: '⛔', title: 'Sıvı Şurup Beslemesini Kesme Tarihi (Bitiş)', detail: 'Hava soğumadan tüm sıvı şurup kesilir; rutubet ve ishal önlenir.' });
      add(toIso(year, monthIdx, 28), { kind: 'feed', icon: '🍰', title: 'Katı Kış Kekine Geçiş', detail: 'Sıvı şurup bittikten sonra gerekirse sadece katı kek kullanılır.' });
    } else if (adjIdx === 10) {
      add(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', title: 'Kasım: Sadece Katı Kış Keki (Sıvı Şurup Yasak)', detail: 'Sıvı şurup tamamen kapalıdır; stoğu eksik kovana sadece katı kek/fondan konur.' });
      add(toIso(year, monthIdx, 15), { kind: 'stop', icon: '❄️', title: 'Kış Salkımı Öncesi Son Stok Kontrolü', detail: 'Kovan ağırlığı elle yoklanır.' });
    } else if (adjIdx === 11) {
      add(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', title: 'Aralık: Sadece Acil Durumda Katı Kek', detail: 'Sıvı besleme kesinlikle yapılmaz; kovan gereksiz açılmaz.' });
      add(toIso(year, monthIdx, 20), { kind: 'stop', icon: '❄️', title: 'Tam Kış Salkımı Dönemi', detail: 'Sadece dışarıdan ses/giriş deliği kontrolü yapılır.' });
    }
    if (adjIdx >= 3 && adjIdx <= 5) {
      add(toIso(year, monthIdx, 10), { kind: 'queen', icon: '👑', title: 'Doğal Ana Arı Çıkma & Oğul Dönemi', detail: 'Koloni güçlenmesine bağlı ana memesi, bölme ve genç ana çiftleşme uçuşu dönemi.' });
    }
    if (adjIdx >= 1 && adjIdx <= 8) {
      add(toIso(year, monthIdx, 2), { kind: 'brood', icon: '🥚', title: adjIdx >= 2 && adjIdx <= 5 ? 'Yoğun Yavrulama Dönemi' : 'Aktif Yavrulama Dönemi', detail: 'Kuluçka gelişimi ve polen stoğu takip edilir.' });
    }

    // Seçili konuma özel çiçeklenme başlangıç & nektar kesim tarihleri
    const prof = FL && typeof FL.resolveFloraProfile === 'function' ? FL.resolveFloraProfile(calSettings) : null;
    if (prof && Array.isArray(prof.flowers)) {
      prof.flowers.forEach((fl) => {
        if (!fl || !fl.start) return;
        const parts = String(fl.start).split('-').map(Number);
        if (parts[0] !== monthIdx + 1) return;
        const fDay = Math.min(daysInMonth, Math.max(1, parts[1] || 1));
        const fIso = toIso(year, monthIdx, fDay);
        const isHigh = /yüksek/i.test(String(fl.nectar || ''));
        const existing = map[fIso] || [];
        if (existing.some((m) => m.title && m.title.includes(fl.name))) return;
        add(fIso, {
          kind: isHigh ? 'stop' : 'feed',
          icon: isHigh ? '⛔' : (fl.icon || '🌸'),
          title: `${calLocName} — ${fl.name} Açılışı${isHigh ? ' (Şurubu Kes!)' : ''}`,
          detail: `${fl.note || `${fl.name} çiçeklenmesi başlıyor.`} (Nektar: ${fl.nectar || 'Orta'}, Polen: ${fl.pollen || 'Orta'})`
        });
      });
    }

    (d.feedings || []).forEach((f) => {
      if (!f.date) return;
      add(f.date, { kind: 'feed', icon: '🍯', title: `Besleme (${f.type || ''})`, detail: f.amount || '' });
      add(addDaysIso(f.date, 7), { kind: 'feed', icon: '🔔', title: 'Sonraki Besleme Günü', detail: `${formatTr(f.date)} sonrası +7. gün` });
    });
    (d.queenEvents || []).forEach((qe) => {
      if (!qe.date) return;
      const hive = (d.hives || []).find((h) => h.id === qe.hiveId);
      const hName = hive ? hive.name : 'Kovan';
      add(qe.date, { kind: 'queen', icon: '👑', title: `${hName}: ${qe.eventType}`, detail: qe.note || '' });
      if (qe.eventType === 'queen_cell') {
        add(addDaysIso(qe.date, 6), { kind: 'queen', icon: '👑', title: `${hName}: Ana Arı Çıkış Dönemi`, detail: 'Genç ana çıkışı beklenir.' });
        add(addDaysIso(qe.date, 18), { kind: 'queen', icon: '👑', title: `${hName}: Çiftleşme & Yumurtlama Kontrolü`, detail: 'Çiftleşme sonrası yumurta kontrolü.' });
      } else if (qe.eventType === 'split') {
        add(addDaysIso(qe.date, 11), { kind: 'queen', icon: '👑', title: `${hName}: Bölme Ana Arı Çıkışı`, detail: 'Bölme kontrol günü.' });
        add(addDaysIso(qe.date, 22), { kind: 'queen', icon: '👑', title: `${hName}: Bölme Yumurtlama Kontrolü`, detail: 'Günlük yumurta kontrolü yapın.' });
      } else if (qe.eventType === 'fresh_egg') {
        add(addDaysIso(qe.date, 16), { kind: 'queen', icon: '👑', title: `${hName}: Ana Arı Çıkış Günü`, detail: '3+5+8 kuralına göre yumurtadan 16. gün ana arı çıkar.' });
        add(addDaysIso(qe.date, 21), { kind: 'brood', icon: '🥚', title: `${hName}: İşçi Arı Çıkışı (21. Gün)`, detail: 'Yavrulama döngüsü tamamlanır.' });
      }
    });
    (d.varroaLogs || []).forEach((v) => {
      if (!v.date) return;
      add(v.date, { kind: 'stop', icon: '🩺', title: `Varroa Uygulaması (${v.method})`, detail: v.notes || '' });
      if (v.nextDoseDate) add(v.nextDoseDate, { kind: 'stop', icon: '🔔', title: `Varroa Tekrar Dozu (${v.method})`, detail: 'Planlanan tekrar uygulama günü.' });
      if (v.withdrawalDays > 0) add(addDaysIso(v.date, Number(v.withdrawalDays)), { kind: 'brood', icon: '✅', title: `Kalıntı Arınma Süresi Bitişi (${v.method})`, detail: 'Bu tarihten itibaren bal hasadı güvenlidir.' });
    });
    (d.calendarEvents || []).forEach((ev) => {
      if (!ev.date) return;
      add(ev.date, {
        kind: ev.type === 'reminder' ? 'reminder' : 'note',
        icon: ev.type === 'reminder' ? '🔔' : '📝',
        title: `${ev.type === 'reminder' ? 'Hatırlatıcı' : 'Not'}: ${ev.title}`,
        detail: ev.text || '',
        eventId: ev.id
      });
    });
    return map;
  }

  function renderCalendarTab() {
    const year = mState.calYear;
    const month = mState.calMonth;
    const markers = getMobCalendarMarkers(year, month);
    const firstDay = new Date(year, month, 1).getDay();
    const offset = (firstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = todayIso();

    const cells = [];
    for (let i = 0; i < offset; i++) cells.push('<div class="m-cal-day empty"></div>');
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const list = markers[iso] || [];
      const hasRem = list.some((x) => x.kind === 'reminder');
      cells.push(`
        <div class="m-cal-day ${iso === today ? 'today' : ''} ${hasRem ? 'has-rem' : ''}" data-mcal-day="${iso}">
          <span class="m-cal-num">${day}</span>
          <span class="m-cal-icons">${list.slice(0, 3).map((x) => x.icon).join('')}</span>
        </div>
      `);
    }

    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
    const evs = ((mState.data && mState.data.calendarEvents) || []).filter((e) => (e.date || '').startsWith(prefix)).sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    const calS = (mState.data && mState.data.settings) || {};
    const calLoc = calS.customLocationLabel || [calS.district, calS.city].filter(Boolean).join(', ') || 'Bölgeniz';
    const curMFlora = FL && typeof FL.getMonthFloraItems === 'function' ? FL.getMonthFloraItems(calS, month + 1) : { items: [] };
    const curFloraText = (curMFlora.items || []).map((f) => f.name).join(', ');
    const adjIdx = getMobAdjustedPlanIndex(month);
    const mobFeedGuide = {
      0: '🍰 Ocak: Sıvı şurup verilmez; yalnızca stoğu azalan kovana katı kek.',
      1: '🍰🌾 Şubat: Kış keki devam, 15 Şubat sonrası polenli kek başlar, 28 Şubat biter.',
      2: `🍯 Mart (${calLoc}): 1 Mart’ta 1:1 teşvik şurubu başlar (12°C üzeri akşamüstü)${curFloraText ? ` · Flora: ${curFloraText}` : ''}.`,
      3: `⛔ Nisan (${calLoc}): ${curFloraText ? `Aktif flora (${curFloraText}) açtığında şurup beslemesi KESİLİR!` : '1–10 Nisan hafif teşvik; nektar açılınca şurup kesilir.'}`,
      4: `⛔ Mayıs (${calLoc}): ${curFloraText || 'Doğal nektar'} akımı — Şurup beslemesi YAPILMAZ; kat ve oğul kontrolü.`,
      5: `⛔ Haziran (${calLoc}): ${curFloraText || 'Yaz florası'} bal akımı — Şurup/kek beslemesi tamamen KESİKTİR.`,
      6: `⛔ Temmuz (${calLoc}): ${curFloraText || 'Ana bal akımı'} — Şurup beslemesi yapılmaz, Temmuz sonu sağım.`,
      7: '🍯 Ağustos: Hasat sonrası 18 Ağustos’ta hafif 1:1 teşvik başlayabilir.',
      8: '🍯 Eylül: 1 Eylül’de 2:1 kışlık stok şurubu BAŞLAR.',
      9: '⛔ Ekim: 22 Ekim’e kadar 2:1 şurup; 25 Ekim’de sıvı şurup KESİLİR!',
      10: '🍰 Kasım: Sıvı şurup kapalı; sadece acil durumda katı kek.',
      11: '🍰❄️ Aralık: Kış salkımı; yalnızca acil katı kek.'
    };

    return `
      <div class="m-card">
        <div class="m-card-head">
          <div>
            <h3>📅 ${mState.calYearView ? `${year} Yıllık Takvim` : `${MOB_MONTHS[month]} ${year}`}</h3>
            <div class="m-sub">📍 ${esc(calLoc)} · Güne dokunup not/hatırlatıcı ekleyin</div>
          </div>
          <div style="display:flex; gap:4px; flex-wrap:wrap;">
            <button type="button" class="m-btn m-btn-sm ${mState.calYearView ? 'm-btn-primary' : ''}" id="btnMobCalYearToggle">${mState.calYearView ? '📆 Aylık' : '🗓️ 12 Ay'}</button>
            <button type="button" class="m-btn m-btn-sm" id="btnMobCalPrev">◀</button>
            <button type="button" class="m-btn m-btn-sm" id="btnMobCalNext">▶</button>
          </div>
        </div>
        ${mState.calYearView ? `
          <div style="display:flex; justify-content:center; align-items:center; gap:12px; margin:8px 0;">
            <button type="button" class="m-btn m-btn-sm" id="btnMobCalPrevYear">« ${year - 1}</button>
            <strong style="font-size:22px; color:#1e3a8a;">${year}</strong>
            <button type="button" class="m-btn m-btn-sm" id="btnMobCalNextYear">${year + 1} »</button>
          </div>
          <div class="m-yr-grid">
            ${MOB_MONTHS.map((mn, mIdx) => {
              const mMarkers = getMobCalendarMarkers(year, mIdx);
              const fDay = new Date(year, mIdx, 1).getDay();
              const off = (fDay + 6) % 7;
              const dCnt = new Date(year, mIdx + 1, 0).getDate();
              const mCols = ['#eab308', '#f97316', '#3b82f6', '#10b981', '#14b8a6', '#2563eb', '#f59e0b', '#ef4444', '#ea580c', '#d97706', '#059669', '#0284c7'];
              const dCells = [];
              for (let k = 0; k < off; k++) dCells.push('<div></div>');
              for (let d = 1; d <= dCnt; d++) {
                const iso = `${year}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const lst = mMarkers[iso] || [];
                const ico = lst.length ? lst[0].icon : '';
                dCells.push(`<div class="m-yr-d ${iso === today ? 'today' : ''} ${lst.length ? 'mark' : ''}" data-mcal-day="${iso}"><span>${d}</span>${ico ? `<small>${ico}</small>` : ''}</div>`);
              }
              return `<div class="m-yr-box" style="border-color:${mCols[mIdx % 12]};"><div class="m-yr-title" style="color:${mCols[mIdx % 12]};" data-mcal-month="${mIdx}">${esc(mn.toUpperCase())}</div><div class="m-yr-wk"><span>P</span><span>S</span><span>Ç</span><span>P</span><span>C</span><span>C</span><span style="color:#dc2626">P</span></div><div class="m-yr-days">${dCells.join('')}</div></div>`;
            }).join('')}
          </div>
        ` : `
        <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:4px; margin:8px 0;">
          ${MOB_MONTHS.map((mn, idx) => `<button type="button" class="m-btn m-btn-sm ${idx === month ? 'm-btn-primary' : ''}" style="padding:4px 2px; font-size:11px; min-height:28px;" data-mcal-month="${idx}">${esc(mn.slice(0, 3))}</button>`).join('')}
        </div>
        <div class="m-alert" style="margin:6px 0 8px; padding:7px 10px;">
          <p style="margin:0; font-size:12px;">${esc(mobFeedGuide[adjIdx] || '')}</p>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; font-size:11px; margin-bottom:6px;">
          <span class="m-badge amber">🍯 Besleme</span>
          <span class="m-badge red">⛔ Kesme/Varroa</span>
          <span class="m-badge amber">👑 Ana Arı</span>
          <span class="m-badge green">🥚 Yavrulama</span>
          <span class="m-badge">🔔/📝 Not</span>
        </div>
        <div class="m-cal-grid">
          ${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((w) => `<div class="m-cal-wk">${w}</div>`).join('')}
          ${cells.join('')}
        </div>
        `}
      </div>

      <div class="m-card">
        <h3>📌 Bu Aydaki Notlar & Hatırlatıcılar (${evs.length})</h3>
        ${evs.length === 0 ? '<p class="m-sub">Henüz bu aya ait kayıt yok. Yukarıdan bir güne dokunun.</p>' : evs.map((ev) => `
          <div class="m-alert" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <div>
              <h4>${ev.type === 'reminder' ? '🔔' : '📝'} ${formatTr(ev.date)} — ${esc(ev.title)}</h4>
              ${ev.text ? `<p>${esc(ev.text)}</p>` : ''}
            </div>
            <button type="button" class="m-btn m-btn-sm" data-mdel-calevent="${esc(ev.id)}">Sil</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function openMobCalendarDayModal(isoDate) {
    const p = isoDate.split('-').map(Number);
    const list = getMobCalendarMarkers(p[0], (p[1] || 1) - 1)[isoDate] || [];
    openModal(`📅 ${formatTr(isoDate)}`, `
      <div style="margin-bottom:12px;">
        <strong style="font-size:13px;">🐝 Günün Bilgileri & Uyarıları</strong>
        ${list.length === 0 ? '<p class="m-sub" style="margin:6px 0;">Bu güne ait özel otomatik kayıt yok.</p>' : list.map((m) => `
          <div class="m-alert ${m.kind === 'stop' ? 'danger' : ''}" style="margin-top:6px;">
            <h4>${m.icon} ${esc(m.title)}</h4>
            ${m.detail ? `<p>${esc(m.detail)}</p>` : ''}
          </div>
        `).join('')}
      </div>
      <form id="mobCalForm">
        <div class="m-field">
          <label>Eklenecek Tür</label>
          <select name="type">
            <option value="reminder">🔔 Hatırlatıcı (Bildirim Uyarılı)</option>
            <option value="note">📝 Günlük Not</option>
          </select>
        </div>
        <div class="m-field"><label>Başlık</label><input type="text" name="title" placeholder="Örn: Şurup ver / Ana kontrolü" required /></div>
        <div class="m-field"><label>Açıklama</label><input type="text" name="text" placeholder="İsteğe bağlı detay..." /></div>
        <button type="submit" class="m-btn m-btn-primary m-btn-block">💾 Takvime Kaydet</button>
      </form>
    `);
    document.getElementById('mobCalForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const item = {
        id: `cal-${Date.now()}`,
        date: isoDate,
        type: String(fd.get('type') || 'reminder'),
        title: String(fd.get('title') || '').trim(),
        text: String(fd.get('text') || '').trim(),
        notify: String(fd.get('type')) === 'reminder'
      };
      if (!item.title) return;
      if (!Array.isArray(mState.data.calendarEvents)) mState.data.calendarEvents = [];
      mState.data.calendarEvents.push(item);
      saveLocal();
      pushChange({ calendarEvents: mState.data.calendarEvents });
      closeModal();
      render();
      showToast(item.type === 'reminder' ? 'Hatırlatıcı eklendi!' : 'Not kaydedildi!');
    };
  }

  function renderAnalyzeTab() {
    const hives = (mState.data && mState.data.hives) || [];
    const cloudCfgHome = loadCloudCfg();
    const isCloudHome = CS.isConfigured && CS.isConfigured(cloudCfgHome);
    const symptoms = [
      { id: 'varroa_mite', label: 'Arı üzerinde kırmızı-kahverengi parazit (Varroa)' },
      { id: 'deformed_wing', label: 'Kanatsız veya kıvrık kanatlı arılar' },
      { id: 'perforated_brood', label: 'Delikli, çökük veya koyu renkli kapalı yavru' },
      { id: 'foul_smell', label: 'Çürük / keskin kötü koku' },
      { id: 'chalk_mummy', label: 'Beyaz veya gri taşlaşmış larva (mumya)' },
      { id: 'crawling_bees', label: 'Kovan önünde uçamayan / sürünen arılar' },
      { id: 'dysentery', label: 'Çerçeve veya kovan önünde koyu ishal lekeleri' }
    ];
    return `
      <div class="m-card">
        <h3>🩺 Çıta / Kovan Fotoğrafı Yükle & Hastalık Analizi</h3>
        <p class="m-sub">Fotoğraf çekin veya galeriden yükleyin, gördüğünüz belirtileri işaretleyin; sistem ön analiz yapıp kovana kaydetsin.</p>

        <div class="m-field" style="margin-top:10px;">
          <label>Kovan Seç</label>
          <select id="mobAnalyzeHive">
            ${hives.map((h) => `<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('')}
          </select>
        </div>

        <div class="m-field">
          <label>📸 Fotoğraf Seç (Galeri veya Kamera)</label>
          <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:4px;">
            <button type="button" class="m-btn m-btn-primary" id="btnPickGalleryPhoto" style="flex:1;">🖼️ Galeriden / Dosyadan Seç</button>
            <button type="button" class="m-btn" id="btnPickCameraPhoto" style="flex:1;">📷 Kamera ile Çek</button>
          </div>
          <input type="file" id="mobAnalyzePhoto" accept="image/*,.jpg,.jpeg,.png,.webp,.heic" style="display:none;" />
          <input type="file" id="mobAnalyzeCamera" accept="image/*" capture="environment" style="display:none;" />
        </div>
        <div id="mobAnalyzePreviewWrap" style="display:none; margin-bottom:10px; text-align:center;">
          <div style="position:relative; display:inline-block; max-width:100%;">
            <img id="mobAnalyzePreviewImg" style="display:block; max-width:100%; max-height:260px; border-radius:10px; border:1px solid var(--border);" />
            <div id="mobQueenBoxOverlay" style="display:none; position:absolute; border:3px solid #facc15; box-shadow:0 0 0 2px rgba(185,28,28,0.85); border-radius:6px; pointer-events:none;">
              <span style="position:absolute; top:-22px; left:-2px; background:#b91c1c; color:#fff; font-size:11px; font-weight:800; padding:2px 6px; border-radius:6px; white-space:nowrap;">👑 Ana Arı</span>
            </div>
          </div>
          <div id="mobAnalyzeColorNote" class="m-sub" style="margin-top:4px;"></div>
        </div>

        <div class="m-field">
          <label>Fotoğrafta / Sahada Görülen Belirtiler (Varsa İşaretleyin)</label>
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${symptoms.map((sym) => `
              <label style="display:flex; align-items:center; gap:8px; font-weight:500; font-size:13px; background:#fff7ed; padding:7px 9px; border-radius:8px; border:1px solid var(--border);">
                <input type="checkbox" class="mob-sym-chk" value="${esc(sym.id)}" />
                <span>${esc(sym.label)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="m-actions-row">
          <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnRunMobAnalysis">🔍 Yapay Zeka ile Hastalık & Ana Arı Analizi</button>
        </div>
      </div>

      <div id="mobAnalysisResultCard" style="display:none;"></div>

      ${(() => {
        const cmp = U && typeof U.computeYearlyComparison === 'function' ? U.computeYearlyComparison(mState.data, FL) : null;
        if (!cmp) return '';
        const valOrWait = (v, unit = '') => (v == null || v === 0 ? '<span class="m-sub">Veri bekleniyor</span>' : `<strong>${esc(v)}${unit}</strong>`);
        return `
          <div class="m-card">
            <div class="m-card-head" style="margin-bottom:4px;">
              <div>
                <h3>📊 Geçen Yıl vs. Bu Yıl</h3>
                <div class="m-sub">Aynı dönem karşılaştırması (${esc(cmp.periodLabel)})</div>
              </div>
            </div>
            <div class="m-cmp-grid">
              <div class="m-cmp-head">Gösterge</div>
              <div class="m-cmp-head">${cmp.lastYear}</div>
              <div class="m-cmp-head">${cmp.thisYear}</div>

              <div class="m-cmp-cell">🌸 Çiçeklenme</div>
              <div class="m-cmp-cell">${esc(cmp.floraStartPrevious)}</div>
              <div class="m-cmp-cell"><strong>${esc(cmp.floraStartCurrent)}</strong></div>

              <div class="m-cmp-cell">🪵 Ort. Çıta</div>
              <div class="m-cmp-cell">${valOrWait(cmp.previous.avgFrames)}</div>
              <div class="m-cmp-cell">${valOrWait(cmp.current.avgFrames)}</div>

              <div class="m-cmp-cell">🍯 Şurup / Besleme</div>
              <div class="m-cmp-cell">${valOrWait(cmp.previous.totalFeedAmount, ' L/kg')}</div>
              <div class="m-cmp-cell">${valOrWait(cmp.current.totalFeedAmount, ' L/kg')}</div>

              <div class="m-cmp-cell">🥇 Bal Verimi</div>
              <div class="m-cmp-cell">${valOrWait(cmp.previous.totalHoneyKg, ' kg')}</div>
              <div class="m-cmp-cell">${valOrWait(cmp.current.totalHoneyKg, ' kg')}</div>
            </div>
          </div>
        `;
      })()}
    `;
  }

  function renderQrTab() {
    const hives = (mState.data && mState.data.hives) || [];
    const cloudCfgHome = loadCloudCfg();
    const isCloudHome = CS.isConfigured && CS.isConfigured(cloudCfgHome);
    const firstId = hives[0] ? hives[0].id : 'kovan-1';
    const selId = mState.selectedHiveId || firstId;
    const url = getHiveUrl(selId);
    const qrSvg = window.APIARY_QR ? window.APIARY_QR.toSvg(url, { size: 190 }) : '';

    return `
      ${!isStandaloneApp() && !mState.installDismissed ? `
        <div class="m-card" style="background:linear-gradient(135deg, #fffbeb, #fef3c7); border:1.5px solid #f59e0b;">
          <div class="m-card-head" style="margin-bottom:6px;">
            <div>
              <h3 style="margin:0;">📲 Uygulamayı Telefonuna Kur</h3>
              <div class="m-sub">Ana ekrana ekleyerek arılıkta internetsiz tam ekran kullanın</div>
            </div>
            <button type="button" class="m-btn m-btn-sm" id="btnDismissInstallBanner" title="Gizle">✕</button>
          </div>
          <div class="m-actions-row">
            <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnBannerInstall">📲 Ana Ekrana Ekle / Kur</button>
          </div>
          <div style="margin-top:6px;">
            <a href="/offline.html" download="aricilik-cevrimdisi.html" class="m-btn m-btn-sm m-btn-block" style="text-decoration:none; text-align:center;">📥 Bilgisayar Kapalıyken Aç (iPhone Çevrimdışı Dosyası)</a>
          </div>
        </div>
      ` : ''}
      <div class="m-card">
        <h3>📷 QR Kod Okuyucu & NFC Kovan Açma</h3>
        <p class="m-sub">Kovana yapıştırdığınız QR kodu kamerayla tarayın veya NFC etiketini telefona okutun; ilgili kovan kartı anında açılır.</p>
        <div class="m-actions-row">
          <button type="button" class="m-btn m-btn-primary" id="btnStartQrCam">📷 Kamerayı Aç & QR Tara</button>
          <button type="button" class="m-btn" id="btnStopQrCam" style="display:none;">⏹️ Kamerayı Kapat</button>
          <button type="button" class="m-btn" id="btnNfcWrite">📲 NFC Etikete Yaz</button>
        </div>
        <div id="qrCamWrap" style="display:none; margin-top:10px;">
          <video id="qrVideo" playsinline autoplay muted></video>
          <div id="qrScanHint" class="m-sub" style="margin-top:6px;">Kamerayı kovan QR etiketine tutun...</div>
        </div>
      </div>

      <div class="m-card">
        <h3>🏷️ Telefondan QR Etiketi Oluştur</h3>
        <div class="m-field" style="margin-top:8px;">
          <label>Kovan Seç</label>
          <select id="mobQrHiveSelect">
            ${hives.map((h) => `<option value="${esc(h.id)}" ${h.id === selId ? 'selected' : ''}>${esc(h.name)}</option>`).join('')}
          </select>
        </div>
        <div style="text-align:center; margin:10px 0;">
          <div class="qr-box">${qrSvg}</div>
          <div class="m-sub" style="margin-top:6px; word-break:break-all;">${esc(url)}</div>
        </div>
        <div class="m-alert">
          <h4>iPhone NFC Kestirmesi İpucu</h4>
          <p>iPhone Kestirmeler → Otomasyon → NFC → "URL Aç" diyerek yukarıdaki kovan bağlantısını NFC etikete bağlayabilirsiniz. Etikete dokununca bu kovan doğrudan açılır.</p>
        </div>
      </div>
    `;
  }

  function renderVoiceTab() {
    const hives = (mState.data && mState.data.hives) || [];
    const cloudCfgHome = loadCloudCfg();
    const isCloudHome = CS.isConfigured && CS.isConfigured(cloudCfgHome);
    const notes = [...((mState.data && mState.data.voiceNotes) || [])].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    return `
      ${!isStandaloneApp() && !mState.installDismissed ? `
        <div class="m-card" style="background:linear-gradient(135deg, #fffbeb, #fef3c7); border:1.5px solid #f59e0b;">
          <div class="m-card-head" style="margin-bottom:6px;">
            <div>
              <h3 style="margin:0;">📲 Uygulamayı Telefonuna Kur</h3>
              <div class="m-sub">Ana ekrana ekleyerek arılıkta internetsiz tam ekran kullanın</div>
            </div>
            <button type="button" class="m-btn m-btn-sm" id="btnDismissInstallBanner" title="Gizle">✕</button>
          </div>
          <div class="m-actions-row">
            <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnBannerInstall">📲 Ana Ekrana Ekle / Kur</button>
          </div>
          <div style="margin-top:6px;">
            <a href="/offline.html" download="aricilik-cevrimdisi.html" class="m-btn m-btn-sm m-btn-block" style="text-decoration:none; text-align:center;">📥 Bilgisayar Kapalıyken Aç (iPhone Çevrimdışı Dosyası)</a>
          </div>
        </div>
      ` : ''}
      <div class="m-card">
        <h3>🎙️ Sese Duyarlı Komutlar</h3>
        <p class="m-sub">Sağ üstteki mikrofon (🎙️) butonuna dokunduğunuzda ses tanıma doğrudan başlar. Eldivenle çalışırken Türkçe komut verebilirsiniz:</p>
        <div style="font-size:12.5px; color:var(--muted); margin:8px 0;">
          Örnek komutlar: <strong>"Kovan 1 aç"</strong>, <strong>"Notları aç"</strong>, <strong>"Sesli not al"</strong>, <strong>"Takvimi aç"</strong>, <strong>"Çiçekleri göster"</strong>, <strong>"Analiz"</strong>, <strong>"Uyarılar"</strong>, <strong>"Ayarlar"</strong>, <strong>"Ana sayfa"</strong>
        </div>
        <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnRunVoiceCommand">
          ${mState.listening ? '🔴 Dinleniyor... Konuşun' : '🎙️ Sesli Komut Ver'}
        </button>
        <form id="mobTypedCmdForm" style="display:flex; gap:6px; margin-top:8px;">
          <input type="text" id="mobTypedCmdInput" placeholder="Veya komutu buraya yazıp çalıştırın..." style="flex:1; padding:7px 9px; border-radius:8px; border:1px solid var(--border);" />
          <button type="submit" class="m-btn m-btn-sm">Çalıştır</button>
        </form>
        ${mState.lastTranscript ? `<div class="m-alert success" style="margin-top:10px;"><h4>Algılanan Komut</h4><p>${esc(mState.lastTranscript)}</p></div>` : ''}
      </div>
    `;
  }

  function renderNotesTab() {
    const hives = (mState.data && mState.data.hives) || [];
    const cloudCfgHome = loadCloudCfg();
    const isCloudHome = CS.isConfigured && CS.isConfigured(cloudCfgHome);
    const notes = [...((mState.data && mState.data.voiceNotes) || [])].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    const gNotes = [...((mState.data && mState.data.generalNotes) || [])].sort((a, b) => (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || ''));
    const fmtDateTime = (iso) => {
      if (!iso) return '';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return formatTr(iso);
      return `${formatTr(iso)} ${d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`;
    };

    return `
      <div class="m-card">
        <h3>📝 Yazılı Not Ekle (Masaüstüyle Senkronize)</h3>
        <form id="mobWrittenNoteForm" style="margin-top:8px;">
          <div class="m-field" style="margin-bottom:6px;">
            <input type="text" id="mobWrittenNoteTitle" placeholder="Not başlığı (ör. Kovan #1 Kontrol)" required />
          </div>
          <div class="m-field" style="margin-bottom:8px;">
            <textarea id="mobWrittenNoteText" rows="2" placeholder="Saha notunuzu yazın..." required></textarea>
          </div>
          <button type="submit" class="m-btn m-btn-primary m-btn-block">💾 Yazılı Notu Kaydet</button>
        </form>
        ${gNotes.length === 0 ? '<p class="m-sub" style="margin-top:8px;">Henüz yazılı not eklenmemiş.</p>' : `
          <div style="margin-top:10px;">
            <div class="m-sub" style="margin-bottom:4px;">Düzenlemek için notun üzerine dokunun:</div>
            ${gNotes.slice(0, 20).map((gn) => `
              <div data-edit-mob-note="${esc(gn.id)}" style="padding:8px; margin-bottom:6px; border:1px solid var(--border); border-radius:8px; cursor:pointer; background:rgba(255,255,255,0.65);">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <strong>${esc(gn.title || 'Not')}</strong>
                  <span class="m-sub" style="font-size:11px;">🕒 ${esc(fmtDateTime(gn.updatedAt || gn.createdAt || gn.date))}</span>
                </div>
                <div style="font-size:12.5px; margin-top:3px;">${esc(gn.body || gn.text || '')}</div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <div class="m-card">
        <h3>🗣️ Kovana Sesli Not Kaydet</h3>
        <div class="m-field" style="margin-top:8px;">
          <label>İlgili Kovan</label>
          <select id="voiceHiveSelect">
            ${hives.map((h) => `<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('')}
          </select>
        </div>
        <div class="m-field">
          <label>Yazılı / Sesli Açıklama (İsteğe Bağlı)</label>
          <input type="text" id="voiceNoteText" placeholder="Örn: Alt katta taze yumurta var" />
        </div>
        <div class="m-actions-row">
          <button type="button" class="m-btn ${mState.recording ? 'm-btn-red' : 'm-btn-primary'}" id="btnToggleAudioRec">
            ${mState.recording ? '⏹️ Kaydı Durdur & Kaydet' : '⏺️ Ses Kaydı Başlat'}
          </button>
        </div>
      </div>

      <div class="m-card">
        <h3>🎙️ Kayıtlı Sesli Notlar (${notes.length})</h3>
        ${notes.length === 0 ? '<p class="m-sub">Henüz sesli not kaydedilmedi.</p>' : notes.slice(0, 15).map((n) => {
          const hive = hives.find((h) => h.id === n.hiveId);
          return `
            <div style="padding:8px 0; border-bottom:1px solid var(--border);">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span><strong>${esc(hive ? hive.name : 'Genel')}</strong> · <span class="m-sub">🕒 ${esc(fmtDateTime(n.createdAt))}</span></span>
                <button type="button" class="m-btn m-btn-sm m-btn-red" data-mdel-voicenote="${esc(n.id)}" style="padding:2px 8px; min-height:24px;">Sil</button>
              </div>
              ${n.transcript ? `<div style="font-size:13px; margin:4px 0;">${esc(n.transcript)}</div>` : ''}
              ${n.audioDataUrl ? `<audio controls src="${esc(n.audioDataUrl)}" style="width:100%; height:36px;"></audio>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function getDeletedAlertSet() {
    try {
      const raw = localStorage.getItem('aricilik_mob_deleted_alerts');
      const arr = raw ? JSON.parse(raw) : [];
      const dataArr = (mState.data && Array.isArray(mState.data.deletedAlertKeys)) ? mState.data.deletedAlertKeys : [];
      return new Set([...arr, ...dataArr]);
    } catch (_e) { return new Set(); }
  }
  function saveDeletedAlertSet(setObj) {
    const arr = [...setObj].slice(-200);
    try { localStorage.setItem('aricilik_mob_deleted_alerts', JSON.stringify(arr)); } catch (_e) {}
    if (mState.data) {
      mState.data.deletedAlertKeys = arr;
      saveLocal();
    }
  }
  function getReadAlertSet() {
    try {
      const raw = localStorage.getItem('aricilik_mob_read_alerts');
      const arr = raw ? JSON.parse(raw) : [];
      const dataArr = (mState.data && Array.isArray(mState.data.readAlertKeys)) ? mState.data.readAlertKeys : [];
      return new Set([...arr, ...dataArr]);
    } catch (_e) { return new Set(); }
  }
  function saveReadAlertSet(setObj) {
    const arr = [...setObj].slice(-200);
    try { localStorage.setItem('aricilik_mob_read_alerts', JSON.stringify(arr)); } catch (_e) {}
    if (mState.data) {
      mState.data.readAlertKeys = arr;
      saveLocal();
    }
  }
  function getDismissedAlertSet() {
    return new Set([...getReadAlertSet(), ...getDeletedAlertSet()]);
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function arrayBufToBase64Url(buf) {
    if (!buf) return '';
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return window.btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async function ensureWebPushSubscription(silent = true) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      mState.pushStatus = 'unsupported';
      return { ok: false, reason: 'Bu tarayıcı/adres arka plan bildirimini (Web Push) desteklemiyor.' };
    }
    if (Notification.permission !== 'granted') {
      mState.pushStatus = 'pending';
      return { ok: false, reason: 'Bildirim izni verilmedi.' };
    }
    const cloudCfg = loadCloudCfg();
    if (!CS.isConfigured || !CS.isConfigured(cloudCfg) || !CS.VAPID_PUBLIC_KEY || !CS.savePushSubscription) {
      mState.pushStatus = 'no-code';
      return { ok: false, reason: 'Arka plan bildirimi için Ayarlar sekmesinde Arılık Eşitleme Kodunuzu kaydedin.' };
    }
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      const readyReg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, rej) => setTimeout(() => rej(new Error('Service Worker zaman aşımı (sayfayı bir kez yenileyin)')), 12000))
      ]);
      const targetReg = readyReg || reg;
      if (!targetReg || !targetReg.pushManager) {
        mState.pushStatus = 'unsupported';
        return { ok: false, reason: 'PushManager kullanılamıyor.' };
      }
      let sub = await targetReg.pushManager.getSubscription();
      if (sub && sub.options && sub.options.applicationServerKey) {
        const curKey = arrayBufToBase64Url(sub.options.applicationServerKey);
        if (curKey && curKey !== CS.VAPID_PUBLIC_KEY) {
          await sub.unsubscribe().catch(() => {});
          sub = null;
        }
      }
      if (!sub) {
        sub = await targetReg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(CS.VAPID_PUBLIC_KEY)
        });
      }
      const saveRes = await CS.savePushSubscription(cloudCfg, sub.toJSON());
      if (!saveRes || !saveRes.ok) {
        mState.pushStatus = 'error';
        mState.pushError = (saveRes && saveRes.error) || 'Bulut kaydı başarısız';
        return { ok: false, reason: mState.pushError };
      }
      mState.pushStatus = 'active';
      mState.pushError = '';
      try { localStorage.setItem('aricilik_push_active', '1'); } catch (_e) {}
      if (!silent) showToast('🔔 Arka plan bildirimleri aktif edildi!');
      return { ok: true };
    } catch (err) {
      mState.pushStatus = 'error';
      mState.pushError = (err && err.message) || 'Push kaydı başarısız';
      return { ok: false, reason: mState.pushError };
    }
  }

  function getPushStatusLabel() {
    if (mState.pushStatus === 'active') return '🟢 Aktif (uygulama kapalıyken de gelir)';
    if (mState.pushStatus === 'no-code') return '⚠️ Eşitleme kodu gerekli (Ayarlar)';
    if (mState.pushStatus === 'unsupported') return '⚠️ Desteklenmiyor (HTTPS veya ana ekrana kurulum gerekli)';
    if (mState.pushStatus === 'error') return `⚠️ Hata: ${mState.pushError || 'tekrar deneyin'}`;
    return '⚪ Kapalı (açmak için Bildirim İzni verin)';
  }

  function renderAlertsTab() {
    const allAlerts = computeReminders();
    const deletedSet = getDeletedAlertSet();
    const readSet = getReadAlertSet();
    const nonDeleted = allAlerts.filter((a) => !deletedSet.has(a.title));
    const unreadAlerts = nonDeleted.filter((a) => !readSet.has(a.title));
    const readAlerts = nonDeleted.filter((a) => readSet.has(a.title));
    return `
      ${!isStandaloneApp() && !mState.installDismissed ? `
        <div class="m-card" style="background:linear-gradient(135deg, #fffbeb, #fef3c7); border:1.5px solid #f59e0b;">
          <div class="m-card-head" style="margin-bottom:6px;">
            <div>
              <h3 style="margin:0;">📲 Uygulamayı Telefonuna Kur</h3>
              <div class="m-sub">Ana ekrana ekleyerek arılıkta internetsiz tam ekran kullanın</div>
            </div>
            <button type="button" class="m-btn m-btn-sm" id="btnDismissInstallBanner" title="Gizle">✕</button>
          </div>
          <div class="m-actions-row">
            <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnBannerInstall">📲 Ana Ekrana Ekle / Kur</button>
          </div>
          <div style="margin-top:6px;">
            <a href="/offline.html" download="aricilik-cevrimdisi.html" class="m-btn m-btn-sm m-btn-block" style="text-decoration:none; text-align:center;">📥 Bilgisayar Kapalıyken Aç (iPhone Çevrimdışı Dosyası)</a>
          </div>
        </div>
      ` : ''}
      <div class="m-card">
        <div class="m-card-head">
          <div>
            <h3>🔔 Biyolojik Takvim & Otomatik Uyarılar (${unreadAlerts.length})</h3>
            <div class="m-sub">Okundu için ✓ Okundu (veya kaydırın), kalıcı kaldırmak için 🗑️ Sil'e basın</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="m-btn m-btn-sm" id="btnEnableMobNotify">${mState.pushStatus === 'active' ? '🔔 Aktif' : 'Bildirim İzni'}</button>
          </div>
        </div>
        <div style="margin-top:6px; font-size:11.5px; color:var(--muted);">
          Arka plan bildirimi: <strong>${esc(getPushStatusLabel())}</strong>
        </div>
      </div>
      ${unreadAlerts.length === 0 ? '<div class="m-card"><p>Şu an okunmamış uyarı yok. Her şey yolunda!</p></div>' : unreadAlerts.map((a) => `
        <div class="m-alert ${a.level === 'danger' ? 'danger' : ''}" data-swipe-alert="${esc(a.title)}" style="transition:transform 0.18s ease, opacity 0.18s ease;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
            <h4 style="margin:0; flex:1;">${esc(a.title)}</h4>
            <div style="display:flex; gap:4px; flex-shrink:0;">
              <button type="button" class="m-btn m-btn-sm" data-read-alert="${esc(a.title)}" style="padding:2px 7px; font-size:11px; min-height:24px;">✓ Okundu</button>
              <button type="button" class="m-btn m-btn-sm m-btn-red" data-delete-alert="${esc(a.title)}" style="padding:2px 7px; font-size:11px; min-height:24px;">🗑️ Sil</button>
            </div>
          </div>
          <p style="margin-top:4px;">${esc(a.text)}</p>
        </div>
      `).join('')}

      ${readAlerts.length > 0 ? `
        <details class="m-card" style="margin-top:10px;">
          <summary style="cursor:pointer; font-weight:800; font-size:13.5px;">✓ Okunmuş Bildirimler (${readAlerts.length})</summary>
          <div style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">
            ${readAlerts.map((a) => `
              <div class="m-alert" style="opacity:0.78;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
                  <h4 style="margin:0; flex:1;">${esc(a.title)}</h4>
                  <div style="display:flex; gap:4px; flex-shrink:0;">
                    <button type="button" class="m-btn m-btn-sm" data-unread-alert="${esc(a.title)}" style="padding:2px 6px; font-size:10.5px; min-height:22px;">↺ Okunmadı</button>
                    <button type="button" class="m-btn m-btn-sm m-btn-red" data-delete-alert="${esc(a.title)}" style="padding:2px 6px; font-size:10.5px; min-height:22px;">🗑️ Sil</button>
                  </div>
                </div>
                <p style="margin-top:4px;">${esc(a.text)}</p>
              </div>
            `).join('')}
          </div>
        </details>
      ` : ''}
    `;
  }

  function renderLocationTab() {
    const s = (mState.data && mState.data.settings) || {};
    const locText = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || 'İstanbul / Silivri';
    const elev = s.realAltitudeMeters != null ? `${s.realAltitudeMeters} m` : 'Henüz ölçülmedi';
    const w = mState.mobWeather || null;

    return `
      <div class="m-card">
        <div class="m-card-head">
          <div>
            <h3>📍 Arılık Konumu, Hava & Gerçek Rakım</h3>
            <div class="m-sub">Buradan güncellediğiniz konum masaüstüne otomatik aktarılır</div>
          </div>
          <button type="button" class="m-btn m-btn-sm" id="btnBackFromLoc">← Geri</button>
        </div>

        <div class="m-alert" style="margin-top:8px;">
          <h4>Aktif Konum: ${esc(locText)}</h4>
          <p>⛰️ Gerçek Rakım: <strong>${esc(elev)}</strong>${w ? ` · 🌡️ ${w.temp}°C · 💨 ${w.windKmh} km/s` : ''}</p>
        </div>

        <div class="m-actions-row" style="margin-top:10px;">
          <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnMobAutoLocation">📍 Otomatik Konum & Rakım Bul</button>
        </div>

        <div class="m-field" style="margin-top:12px;">
          <label>✏️ Elle Konum Gir (İl, İlçe veya Köy)</label>
          <input type="text" id="mobManualLocInput" value="${esc(s.customLocationLabel || '')}" placeholder="Örn: Artvin Borçka veya Yalova Termal" />
        </div>
        <div class="m-actions-row">
          <button type="button" class="m-btn m-btn-green m-btn-block" id="btnMobApplyLocation">💾 Konumu Kaydet & Masaüstüne Gönder</button>
        </div>
      </div>
    `;
  }

  function openMobAiKeySetupModal(onSaved) {
    const curKey = getStoredMobGeminiKey();
    openModal('🤖 Yapay Zeka (Gemini) Bağlantısı', `
      <div class="m-alert" style="margin-bottom:10px;">
        <h4>Telefonda Doğrudan AI Anahtarı Yok</h4>
        <p>Güvenlik nedeniyle web sürümünde ortak API anahtarı açık olarak tutulmaz. İki kolay yolunuz var:</p>
      </div>
      <div style="font-size:12.5px; line-height:1.5; margin-bottom:12px;">
        <strong>1) Anahtar girmeden (En kolay):</strong> Bilgisayar programından <b>Çiçekler → 🤖 AI ile Araştır</b>'a basın; bulunan çiçek listesi bulut eşitlemeyle telefonunuza otomatik gelir.<br><br>
        <strong>2) Bilgisayar kapalıyken telefondan:</strong> Ücretsiz Google AI Studio (<code>aistudio.google.com</code>) anahtarınızı aşağıya bir kez yapıştırın. Yalnızca bu telefonda saklanır.
      </div>
      <form id="mobAiKeyModalForm">
        <div class="m-field">
          <label>Gemini API Anahtarı</label>
          <input type="password" id="mobAiKeyModalInput" value="${esc(curKey)}" placeholder="AIza..." autocomplete="off" />
        </div>
        <div class="m-actions-row">
          <button type="submit" class="m-btn m-btn-primary m-btn-block">💾 Kaydet & Hemen Araştır</button>
        </div>
      </form>
    `);
    const form = document.getElementById('mobAiKeyModalForm');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const inp = document.getElementById('mobAiKeyModalInput');
        const val = inp ? inp.value.trim() : '';
        if (!val) {
          showToast('Lütfen geçerli bir Gemini API anahtarı girin.');
          return;
        }
        saveStoredMobGeminiKey(val);
        closeModal();
        showToast('Gemini API anahtarı bu telefona kaydedildi!');
        if (typeof onSaved === 'function') onSaved();
      };
    }
  }

  function renderSettingsTab() {
    const cloudCfg = loadCloudCfg();
    const isCloud = CS.isConfigured && CS.isConfigured(cloudCfg);
    const notifPerm = ('Notification' in window) ? Notification.permission : 'desteklenmiyor';
    const pref = mState.themePref || loadThemePref();
    const colorScale = [
      { hex: '#fef3c7', name: 'Kehribar Bal' },
      { hex: '#ffedd5', name: 'Gün Doğumu' },
      { hex: '#dcfce7', name: 'Çam Ormanı' },
      { hex: '#e0f2fe', name: 'Açık Gökyüzü' },
      { hex: '#ede9fe', name: 'Lavanta Yayla' },
      { hex: '#fce7f3', name: 'Kır Çiçeği' },
      { hex: '#f5f5f4', name: 'Krem Taş' },
      { hex: '#ecfccb', name: 'Ihlamur' },
      { hex: '#451a03', name: 'Koyu Bal' },
      { hex: '#14532d', name: 'Gece Ormanı' },
      { hex: '#0f172a', name: 'Gece Arılığı' },
      { hex: '#292524', name: 'Koyu Toprak' }
    ];
    return `
      <div id="mPtrBanner" class="m-ptr-pill">⬇️ Yenilemek için bırakın</div>
      ${hives.length === 0 && !isCloudHome ? `
        <div class="m-card" style="border:1.5px solid #ea580c; background:rgba(255,247,237,0.96);">
          <h3 style="margin:0 0 6px;">🔗 Masaüstü Kovanlarını Bağla</h3>
          <p style="margin:0 0 10px; font-size:13px;">Henüz eşitleme kodu kayıtlı değil. PC uygulamasındaki <strong>Ayarlar → Bulut & HTTPS</strong> kodunu girin veya QR okutun.</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="m-btn m-btn-primary m-btn-sm" data-go-settings-sync="1">🔑 Kod Gir</button>
            <button type="button" class="m-btn m-btn-sm" data-go-qr-sync="1">📷 QR Okut</button>
          </div>
        </div>
      ` : ''}
      <div class="m-card m-hero-card">
        <div class="m-card-head" style="margin-bottom:4px;">
          <div>
            <h3 style="margin:0;">⚙️ Ayarlar</h3>
            <div class="m-sub">Arıcılık Asistanım · Sürüm <strong>v${esc(MOBILE_VERSION)}</strong></div>
          </div>
          <button type="button" class="m-btn m-btn-sm" id="btnDoSync" style="background:rgba(255,255,255,0.22); color:#fff; border:1px solid rgba(255,255,255,0.4);">🔄 Eşitle</button>
        </div>
        <div style="font-size:12px; opacity:0.94; margin-top:4px;">
          Bağlantı: <strong>${isCloud ? '☁️ Bulut (Aktif)' : '🏠 Yerel Ağ'}</strong> ·
          Son Eşitleme: <strong>${mState.lastSync ? new Date(mState.lastSync).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Henüz yok'}</strong>
        </div>
      </div>

      <div class="m-card" style="border:1.5px solid ${isCloud ? '#16a34a' : '#ea580c'};">
        <div class="m-card-head" style="margin-bottom:6px;">
          <h3 style="margin:0;">☁️ Masaüstü & Bulut Bağlantısı</h3>
          <span class="m-pill ${isCloud ? 'ok' : 'warn'}">${isCloud ? 'Bağlı' : 'Kod Gerekli'}</span>
        </div>
        <p style="margin:0 0 8px; font-size:12px; color:var(--muted);">
          Bilgisayardaki <strong>Ayarlar → Bulut (Supabase) & HTTPS</strong> bölümündeki Arılık Eşitleme Kodunu girip <strong>Eşitle</strong>ye basın.
        </p>
        <div class="m-field" style="margin-bottom:8px;">
          <label for="mobCloudCodeInput">Arılık Eşitleme Kodu</label>
          <input type="text" id="mobCloudCodeInput" value="${esc(cloudCfg.syncCode || '')}" placeholder="ör: wqhm8xp43i" autocomplete="off" />
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="m-btn m-btn-primary m-btn-sm" id="btnMobSaveCloudCode">💾 Kodu Kaydet & Eşitle</button>
          <button type="button" class="m-btn m-btn-sm" id="btnMobScanSyncQr">📷 QR Okut</button>
        </div>
      </div>

      <div class="m-card" style="border:1.5px solid #f59e0b;">
        <h3 style="margin:0 0 8px;">🧤 Saha Modu & Önemli Ayarlar</h3>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <label style="display:flex; align-items:center; justify-content:space-between; gap:10px; font-weight:700; font-size:14px; cursor:pointer;">
            <span>🧤 Saha Modu (Eldiven Dostu & Büyük Yazı)</span>
            <input type="checkbox" id="mobSetBigUiChk" ${pref.bigUi ? 'checked' : ''} style="width:20px; height:20px;" />
          </label>
          ${pref.bigUi ? `
            <div class="m-field" style="margin:2px 0 0; padding:8px 10px; border-radius:10px; background:rgba(245,158,11,0.1); border:1px solid rgba(245,158,11,0.28);">
              <label style="display:flex; justify-content:space-between; align-items:center; font-size:13px; margin-bottom:4px;">
                <span>📏 Yazı Büyüklüğü</span>
                <strong id="mobBigFontSizeVal">${Math.min(24, Math.max(15, Number(pref.bigFontSize || 17)))} px</strong>
              </label>
              <input type="range" id="mobBigFontSizeRange" min="15" max="24" step="1" value="${Math.min(24, Math.max(15, Number(pref.bigFontSize || 17)))}" style="width:100%;" />
            </div>
          ` : ''}
          <label style="display:flex; align-items:center; justify-content:space-between; gap:10px; font-weight:700; font-size:14px; cursor:pointer;">
            <span>🌙 Gece / Karanlık Mod</span>
            <input type="checkbox" id="mobSetDarkChk" ${pref.dark ? 'checked' : ''} style="width:20px; height:20px;" />
          </label>
        </div>
      </div>

      <div class="m-card">
        <h3 style="margin:0 0 8px;">🔔 Bildirim & Ses Ayarları</h3>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <label style="display:flex; align-items:center; justify-content:space-between; gap:10px; font-weight:600; font-size:13.5px; cursor:pointer;">
            <span>🔊 Bildirim Sesi Açık</span>
            <input type="checkbox" id="mobSetBeepChk" ${pref.alertBeep !== false && !pref.vibrateOnly ? 'checked' : ''} style="width:19px; height:19px;" />
          </label>
          <label style="display:flex; align-items:center; justify-content:space-between; gap:10px; font-weight:600; font-size:13.5px; cursor:pointer;">
            <span>📳 Bildirimlerde Titreşim Açık</span>
            <input type="checkbox" id="mobSetVibrateChk" ${pref.vibrate !== false ? 'checked' : ''} style="width:19px; height:19px;" />
          </label>
          <label style="display:flex; align-items:center; justify-content:space-between; gap:10px; font-weight:600; font-size:13.5px; cursor:pointer;">
            <span>🔕 Sadece Titreşim (Sessiz)</span>
            <input type="checkbox" id="mobSetVibrateOnlyChk" ${pref.vibrateOnly ? 'checked' : ''} style="width:19px; height:19px;" />
          </label>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-top:10px; padding-top:8px; border-top:1px solid var(--border);">
          <span style="font-size:12px; color:var(--muted);">Arka plan: <strong>${esc(getPushStatusLabel())}</strong></span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="m-btn m-btn-sm" id="btnMobTestVibrate">📳 Titreşim Test</button>
            <button type="button" class="m-btn m-btn-sm" id="btnMobSettingsNotify">🔔 İzni Aç (${esc(notifPerm)})</button>
          </div>
        </div>
      </div>

      <div class="m-card">
        <h3 style="margin:0 0 8px;">🎨 Atmosfer Teması & Renk Skalası</h3>
        <div style="font-size:12px; font-weight:700; color:var(--muted); margin-bottom:6px;">Arka Plan Rengi</div>
        <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:8px; margin-bottom:10px;">
          ${colorScale.map((c) => `
            <button type="button" data-mob-solidbg="${c.hex}" title="${esc(c.name)}" style="background:${c.hex}; height:34px; border-radius:10px; border:2.5px solid ${pref.customBg === c.hex ? '#ea580c' : 'rgba(148,163,184,0.45)'}; cursor:pointer;"></button>
          `).join('')}
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:12px;">
          <input type="color" id="mobCustomBgPicker" value="${esc(pref.customBg || '#fef3c7')}" style="width:42px; height:34px; padding:2px; border-radius:8px; border:1px solid var(--border);" title="Özel Arka Plan Rengi Seç" />
          <button type="button" class="m-btn m-btn-sm" id="btnMobClearSolidBg">🔄 Varsayılan Arka Plan</button>
        </div>

        <div style="padding-top:10px; border-top:1px solid var(--border);">
          <div style="font-size:12px; font-weight:700; color:var(--muted); margin-bottom:6px;">🟥 Sabit Üst Çerçeve / Başlık Rengi</div>
          <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:8px; margin-bottom:10px;">
            ${[
              { hex: '#9a3412', name: 'Bal Kehribar' },
              { hex: '#14532d', name: 'Orman Yeşili' },
              { hex: '#6b21a8', name: 'Lavanta Moru' },
              { hex: '#9f1239', name: 'Gül Bordo' },
              { hex: '#0f172a', name: 'Gece Lacivert' },
              { hex: '#292524', name: 'Koyu Toprak' }
            ].map((c) => `
              <button type="button" data-mob-headerbg="${c.hex}" title="${esc(c.name)}" style="background:${c.hex}; height:32px; border-radius:10px; border:2.5px solid ${pref.customHeaderBg === c.hex ? '#fbbf24' : 'rgba(148,163,184,0.45)'}; cursor:pointer;"></button>
            `).join('')}
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:12px;">
            <input type="color" id="mobCustomHeaderPicker" value="${esc(pref.customHeaderBg || '#9a3412')}" style="width:42px; height:34px; padding:2px; border-radius:8px; border:1px solid var(--border);" title="Özel Üst Çerçeve Rengi Seç" />
            <button type="button" class="m-btn m-btn-sm" id="btnMobClearHeaderBg">🔄 Varsayılan Üst Çerçeve</button>
          </div>
        </div>

        <div style="padding-top:10px; border-top:1px solid var(--border);">
          <div style="font-size:12px; font-weight:700; color:var(--muted); margin-bottom:6px;">🪪 Kart İçi Zemin Rengi</div>
          <div style="display:grid; grid-template-columns:repeat(6, 1fr); gap:8px; margin-bottom:10px;">
            ${[
              { hex: '#fffcf6', name: 'Sıcak Krem' },
              { hex: '#ffffff', name: 'Saf Beyaz' },
              { hex: '#fef3c7', name: 'Bal Kehribar' },
              { hex: '#f0fdf4', name: 'Ferah Yeşil' },
              { hex: '#f0f9ff', name: 'Buz Mavi' },
              { hex: '#1e293b', name: 'Koyu Slate' }
            ].map((c) => `
              <button type="button" data-mob-cardbg="${c.hex}" title="${esc(c.name)}" style="background:${c.hex}; height:32px; border-radius:10px; border:2.5px solid ${pref.customCardBg === c.hex ? '#ea580c' : 'rgba(148,163,184,0.45)'}; cursor:pointer;"></button>
            `).join('')}
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <input type="color" id="mobCustomCardPicker" value="${esc(pref.customCardBg || '#fffcf6')}" style="width:42px; height:34px; padding:2px; border-radius:8px; border:1px solid var(--border);" title="Özel Çerçeve Rengi Seç" />
            <button type="button" class="m-btn m-btn-sm" id="btnMobClearCardBg">🔄 Varsayılan Çerçeve</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSyncTab() {
    return renderSettingsTab();
  }

  function compressMobImage(file, maxDim = 800) {
    return new Promise((resolve) => {
      if (!file) { resolve(''); return; }
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = () => resolve('');
        img.src = r.result;
      };
      r.onerror = () => resolve('');
      r.readAsDataURL(file);
    });
  }

  function openMobThemeModal() {
    const pref = mState.themePref || loadThemePref();
    openModal('🎨 Telefon Teması & Görünüm', `
      <div class="m-field">
        <label>Tema Kaynağı</label>
        <select id="mobThemeModeSel">
          <option value="sync" ${pref.mode === 'sync' ? 'selected' : ''}>🔄 Masaüstü Temasıyla Otomatik Eşle</option>
          <option value="custom" ${pref.mode === 'custom' ? 'selected' : ''}>📱 Telefonda Bağımsız Tema Seç</option>
        </select>
      </div>
      <div class="m-field">
        <label>Renk & Atmosfer Teması</label>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
          ${MOB_THEMES.map((t) => `
            <button type="button" class="m-btn m-btn-sm ${pref.theme === t.id && pref.mode === 'custom' ? 'm-btn-primary' : ''}" data-pick-mtheme="${t.id}">
              ${esc(t.label)}
            </button>
          `).join('')}
        </div>
      </div>
      <div class="m-field">
        <label>Tek Renk Arka Plan & Renk Skalası</label>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          ${['#fef3c7', '#ecfccb', '#e0f2fe', '#f3e8ff', '#ffe4e6', '#f1f5f9', '#1e293b'].map((c) => `
            <button type="button" class="m-btn m-btn-sm" data-mob-solidbg="${c}" style="background:${c}; width:28px; min-height:28px; padding:0; border:2px solid ${pref.customBg === c ? '#ea580c' : '#94a3b8'};" title="Düz Renk: ${c}"></button>
          `).join('')}
          <input type="color" id="mobCustomBgPicker" value="${esc(pref.customBg || '#fef3c7')}" style="width:36px; height:30px; padding:1px; border-radius:6px;" />
          <button type="button" class="m-btn m-btn-sm" id="btnMobClearSolidBg" style="background:#fffaf2; color:#5c2d0c; border:1px solid #d97706;">🔄 Temaya Dön</button>
        </div>
      </div>
      <div class="m-field">
        <label>🎨 Üst Başlık & Logo Alanı Rengi</label>
        <div style="display:flex; gap:6px; align-items:center;">
          <input type="color" id="mobLogoBgPicker" value="${esc(pref.logoBg || '#9a3412')}" style="width:36px; height:30px; padding:1px; border-radius:6px;" />
          <button type="button" class="m-btn m-btn-sm" id="btnMobClearLogoBg">Varsayılan</button>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px; margin:10px 0;">
        <label style="display:flex; align-items:center; gap:8px; font-weight:600;">
          <input type="checkbox" id="mobThemeDarkChk" ${pref.dark ? 'checked' : ''} />
          <span>🌙 Gece / Karanlık Saha Modu</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:600;">
          <input type="checkbox" id="mobThemeBigChk" ${pref.bigUi ? 'checked' : ''} />
          <span>🧤 Büyük Yazı & Eldiven Dostu Butonlar</span>
        </label>
        <label style="display:flex; align-items:center; gap:8px; font-weight:600;">
          <input type="checkbox" id="mobVoiceAlertsChk" ${pref.alertBeep !== false ? 'checked' : ''} />
          <span>🔔 Uyarı Bildirim Sesi (Bip Sesi)</span>
        </label>
      </div>
      <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnSaveMobTheme">✅ Uygula ve Kaydet</button>
    `);

    document.querySelectorAll('[data-pick-mtheme]').forEach((b) => {
      b.onclick = () => {
        const next = {
          mode: 'custom',
          theme: b.getAttribute('data-pick-mtheme'),
          customBg: '',
          dark: Boolean(document.getElementById('mobThemeDarkChk') && document.getElementById('mobThemeDarkChk').checked),
          bigUi: Boolean(document.getElementById('mobThemeBigChk') && document.getElementById('mobThemeBigChk').checked)
        };
        saveThemePref(next);
        openMobThemeModal();
      };
    });
    const modeSel = document.getElementById('mobThemeModeSel');
    if (modeSel) {
      modeSel.onchange = () => {
        saveThemePref({
          ...pref,
          mode: modeSel.value,
          dark: Boolean(document.getElementById('mobThemeDarkChk') && document.getElementById('mobThemeDarkChk').checked),
          bigUi: Boolean(document.getElementById('mobThemeBigChk') && document.getElementById('mobThemeBigChk').checked)
        });
      };
    }
    const saveBtn = document.getElementById('btnSaveMobTheme');
    if (saveBtn) {
      saveBtn.onclick = () => {
        const modeVal = (document.getElementById('mobThemeModeSel') && document.getElementById('mobThemeModeSel').value) || pref.mode;
        const darkVal = Boolean(document.getElementById('mobThemeDarkChk') && document.getElementById('mobThemeDarkChk').checked);
        const bigVal = Boolean(document.getElementById('mobThemeBigChk') && document.getElementById('mobThemeBigChk').checked);
        const beepVal = Boolean(document.getElementById('mobVoiceAlertsChk') && document.getElementById('mobVoiceAlertsChk').checked);
        const nextMode = (darkVal !== pref.dark && modeVal === 'sync') ? 'custom' : modeVal;
        saveThemePref({ ...pref, mode: nextMode, dark: darkVal, bigUi: bigVal, alertBeep: beepVal });
        closeModal();
        showToast('Telefon teması güncellendi!');
      };
    }
    document.querySelectorAll('[data-mob-solidbg]').forEach((b) => {
      b.onclick = () => {
        saveThemePref({ ...pref, mode: 'custom', customBg: b.getAttribute('data-mob-solidbg') });
        openMobThemeModal();
      };
    });
    const mobBgPicker = document.getElementById('mobCustomBgPicker');
    if (mobBgPicker) {
      mobBgPicker.oninput = (e) => saveThemePref({ ...pref, mode: 'custom', customBg: e.target.value });
    }
    const clrSolid = document.getElementById('btnMobClearSolidBg');
    if (clrSolid) {
      clrSolid.onclick = () => {
        saveThemePref({ ...pref, customBg: '' });
        openMobThemeModal();
      };
    }
    const mobLogoPicker = document.getElementById('mobLogoBgPicker');
    if (mobLogoPicker) {
      mobLogoPicker.oninput = (e) => saveThemePref({ ...pref, mode: 'custom', logoBg: e.target.value });
    }
    const clrLogo = document.getElementById('btnMobClearLogoBg');
    if (clrLogo) {
      clrLogo.onclick = () => {
        saveThemePref({ ...pref, logoBg: '' });
        openMobThemeModal();
      };
    }
  }

  function openMobBulkActionModal() {
    const hives = (mState.data && mState.data.hives) || [];
    const cloudCfgHome = loadCloudCfg();
    const isCloudHome = CS.isConfigured && CS.isConfigured(cloudCfgHome);
    if (hives.length === 0) {
      showToast('Önce kovan ekleyin veya masaüstünden eşitleyin.');
      return;
    }
    openModal('⚡ Toplu Kovan İşlemi', `
      <form id="mobBulkForm">
        <div class="m-field">
          <label>İşlem Türü</label>
          <select name="kind">
            <option value="feed_11">🍯 İlkbahar 1:1 Şurup Beslemesi</option>
            <option value="feed_21">🍯 Sonbahar 2:1 Stok Şurubu</option>
            <option value="feed_cake">🍰 Katı Arı Keki / Fondan</option>
            <option value="varroa">🌿 Varroa Esans Yağı / Doğal Mücadele</option>
          </select>
        </div>
        <div class="m-field">
          <label>Miktar / Yöntem (Örn: 500 ml veya Oksalik Asit)</label>
          <input type="text" name="detail" value="500 ml" required />
        </div>
        <div class="m-field">
          <label>Uygulanacak Kovanlar</label>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; max-height:170px; overflow-y:auto;">
            ${hives.map((h) => `
              <label style="display:flex; align-items:center; gap:6px; font-size:13px; background:rgba(234,88,12,0.08); padding:6px 8px; border-radius:8px;">
                <input type="checkbox" class="mob-bulk-chk" value="${esc(h.id)}" checked />
                <span>${esc(h.name)}</span>
              </label>
            `).join('')}
          </div>
        </div>
        <button type="submit" class="m-btn m-btn-primary m-btn-block">💾 Seçili Kovanlara Uygula</button>
      </form>
    `);
    document.getElementById('mobBulkForm').onsubmit = (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.target);
      const kind = fd.get('kind');
      const detail = String(fd.get('detail') || '').trim();
      const ids = Array.from(document.querySelectorAll('.mob-bulk-chk:checked')).map((el) => el.value);
      if (ids.length === 0) { showToast('En az 1 kovan seçin.'); return; }
      const date = todayIso();
      if (!Array.isArray(mState.data.feedings)) mState.data.feedings = [];
      if (!Array.isArray(mState.data.varroaLogs)) mState.data.varroaLogs = [];

      ids.forEach((hiveId, idx) => {
        if (kind === 'varroa') {
          const item = { id: `var-${Date.now()}-${idx}`, hiveId, date, method: detail || 'Varroa Uygulaması', fallenMites: 0, withdrawalDays: 0, notes: 'Mobil toplu işlem', updatedAt: new Date().toISOString() };
          mState.data.varroaLogs.push(item);
          queueMutation('varroaLogs', item);
        } else {
          const typeLabel = kind === 'feed_21' ? '2:1 Şurup' : kind === 'feed_cake' ? 'Arı Keki' : '1:1 Şurup';
          const item = { id: `feed-${Date.now()}-${idx}`, hiveId, date, type: typeLabel, amount: detail || '500 ml', seasonPurpose: 'Toplu Mobil İşlem', updatedAt: new Date().toISOString() };
          mState.data.feedings.push(item);
          queueMutation('feedings', item);
        }
      });
      saveLocal();
      closeModal();
      render();
      showToast(`${ids.length} kovana toplu kayıt eklendi!`);
    };
  }

  function openMobInspectionModal(hiveId) {
    const hive = (mState.data.hives || []).find((h) => h.id === hiveId);
    if (!hive) return;
    openModal(`${hive.name} — Hızlı Muayene & Fotoğraf`, `
      <form id="mobInspForm">
        <div class="m-field"><label>Tarih</label><input type="date" name="date" value="${todayIso()}" required /></div>
        <div class="m-field"><label>Ana Arı Görüldü mü?</label><select name="queenSeen"><option value="true">Evet</option><option value="false">Hayır</option></select></div>
        <div class="m-field"><label>Günlük Yumurta?</label><select name="freshEggs"><option value="true">Var</option><option value="false">Yok</option></select></div>
        <div class="m-field"><label>Oğul Memesi?</label><select name="swarmCells"><option value="false">Yok</option><option value="true">Var!</option></select></div>
        <div class="m-field">
          <label>📸 Çıta / Kovan Fotoğrafı (Kamera / Galeri)</label>
          <input type="file" id="mobInspPhoto" accept="image/*" />
        </div>
        <div class="m-field">
          <label>🩺 Görsel Hastalık Ön Tarama</label>
          <select name="diseaseSign" id="mobDiseaseCheck">
            <option value="Yok">✓ Sağlıklı Görünüm (Belirti Yok)</option>
            <option value="Delikli kapalı yavru / Kötü koku">⚠️ Delikli Kapalı Yavru / Kötü Koku (Yavru Çürüklüğü Şüphesi)</option>
            <option value="Kanatsız veya kıvrık kanatlı arılar">⚠️ Kanatsız / Kıvrık Kanatlı Arı (Varroa / Deforme Kanat)</option>
            <option value="Beyaz-gri taşlaşmış larva (mumya)">⚠️ Beyaz/Gri Mumyalaşmış Larva (Kireç Hastalığı)</option>
            <option value="Kovan önünde sürünen arılar">⚠️ Kovan Önünde Sürünen Arılar (Nosema / Virüs)</option>
          </select>
        </div>
        <div id="mobPreScreenHint" class="m-alert" style="display:none; margin-bottom:10px;"></div>
        <div class="m-field"><label>Yapılan İşlem / Not</label><input type="text" name="actionTaken" placeholder="Örn: Genel kontrol yapıldı" required /></div>
        <button type="submit" class="m-btn m-btn-primary m-btn-block">Kaydet</button>
      </form>
    `);
    const dSel = document.getElementById('mobDiseaseCheck');
    const hint = document.getElementById('mobPreScreenHint');
    if (dSel && hint) {
      dSel.onchange = () => {
        if (dSel.value === 'Yok') { hint.style.display = 'none'; return; }
        hint.style.display = 'block';
        hint.className = 'm-alert danger';
        hint.innerHTML = `<h4>Ön Tarama Uyarısı</h4><p>${esc(dSel.value)} tespit edildi. Başka kovana çıta aktarmayın; masaüstü Hastalık & Erken Uyarı sekmesinden kovanı bayraklayın.</p>`;
      };
    }
    document.getElementById('mobInspForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const photoInput = document.getElementById('mobInspPhoto');
      const photoFile = photoInput && photoInput.files && photoInput.files[0];
      const photoDataUrl = photoFile ? await compressMobImage(photoFile, 800) : '';
      const item = {
        id: `insp-${Date.now()}`,
        hiveId,
        date: String(fd.get('date')),
        queenSeen: fd.get('queenSeen') === 'true',
        freshEggs: fd.get('freshEggs') === 'true',
        swarmCells: fd.get('swarmCells') === 'true',
        foodStock: 'Yeterli',
        diseaseSign: String(fd.get('diseaseSign') || 'Yok'),
        actionTaken: String(fd.get('actionTaken')).trim(),
        notes: 'Mobil sahadan kaydedildi',
        photoDataUrl,
        updatedAt: new Date().toISOString()
      };
      mState.data.inspections.push(item);
      hive.lastInspection = item.date;
      saveLocal();
      queueMutation('inspections', item);
      closeModal();
      render();
      showToast('Muayene kaydedildi!');
    };
  }

  function openMobFlagModal(hiveId) {
    const hive = (mState.data.hives || []).find((h) => h.id === hiveId);
    if (!hive) return;
    openModal(`${hive.name} — Sağlık Bayrağı`, `
      <form id="mobFlagForm">
        <div class="m-field">
          <label>Durum Bayrağı</label>
          <select name="healthFlag">
            <option value="none" ${hive.healthFlag === 'none' ? 'selected' : ''}>✓ Sağlıklı (Bayrak Yok)</option>
            <option value="orange" ${hive.healthFlag === 'orange' ? 'selected' : ''}>🟧 Turuncu Bayrak (Risk / Gözlem)</option>
            <option value="red" ${hive.healthFlag === 'red' ? 'selected' : ''}>🚩 Kırmızı Bayrak (Tedavi / Karantina)</option>
          </select>
        </div>
        <div class="m-field"><label>Sebep / Not</label><input type="text" name="reason" value="${esc(hive.healthFlagReason || '')}" placeholder="Örn: Varroa şüphesi" /></div>
        <button type="submit" class="m-btn m-btn-primary m-btn-block">Bayrağı Güncelle</button>
      </form>
    `);
    document.getElementById('mobFlagForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      hive.healthFlag = String(fd.get('healthFlag'));
      hive.healthFlagReason = String(fd.get('reason')).trim();
      saveLocal();
      queueMutation('hivesPatch', { id: hive.id, healthFlag: hive.healthFlag, healthFlagReason: hive.healthFlagReason, updatedAt: new Date().toISOString() });
      closeModal();
      render();
      showToast('Sağlık bayrağı güncellendi.');
    };
  }

  let mediaRec = null;
  let audioChunks = [];
  let voiceRecObj = null;
  let liveVoiceTranscript = '';
  let interimVoiceTranscript = '';

  function updateFabMicState() {
    const fab = document.getElementById('btnHomeFabMic');
    const ico = document.getElementById('mFabMicIco');
    const status = document.getElementById('mFabMicStatus');
    if (!fab) return;
    const shouldShow = mState.tab === 'home' || mState.recording;
    fab.style.display = shouldShow ? 'flex' : 'none';
    fab.classList.toggle('recording', Boolean(mState.recording));
    if (ico) ico.textContent = mState.recording ? '⏹️' : '🎙️';
    fab.setAttribute('title', mState.recording ? 'Kaydı Bitir' : 'Sesli Not Kaydet');
    fab.setAttribute('aria-label', mState.recording ? 'Kaydı Bitir' : 'Sesli Not Kaydet');
    if (status) {
      status.style.display = mState.recording ? 'block' : 'none';
    }
  }

  async function toggleAudioRecording(opts = {}) {
    const btn = document.getElementById('btnToggleAudioRec');
    if (mState.recording && mediaRec) {
      if (voiceRecObj) { try { voiceRecObj.stop(); } catch (_e) {} }
      try { mediaRec.stop(); } catch (_e) {}
      mState.recording = false;
      if (btn) btn.textContent = '⏺️ Ses Kaydı Başlat';
      updateFabMicState();
      return;
    }
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Yerel ağda (HTTP) mikrofon erişimi tarayıcı tarafından kısıtlı. Notlar sekmesinden yazılı not ekleyebilirsiniz.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      liveVoiceTranscript = '';
      interimVoiceTranscript = '';
      mState._recordingSource = opts.source || 'notes';
      mediaRec = new MediaRecorder(stream);
      const typedText = (document.getElementById('voiceNoteText') && document.getElementById('voiceNoteText').value.trim()) || '';

      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        try {
          voiceRecObj = new SR();
          voiceRecObj.lang = 'tr-TR';
          voiceRecObj.continuous = true;
          voiceRecObj.interimResults = true;
          voiceRecObj.onresult = (ev) => {
            let interim = '';
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              const t = (ev.results[i][0] && ev.results[i][0].transcript) || '';
              if (ev.results[i].isFinal) {
                liveVoiceTranscript += (liveVoiceTranscript ? ' ' : '') + t;
              } else {
                interim += (interim ? ' ' : '') + t;
              }
            }
            interimVoiceTranscript = interim;
          };
          voiceRecObj.start();
        } catch (_e) { voiceRecObj = null; }
      }

      mediaRec.ondataavailable = (ev) => { if (ev.data.size > 0) audioChunks.push(ev.data); };
      mediaRec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunks, { type: mediaRec.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          if (voiceRecObj) {
            await new Promise((r) => setTimeout(r, 280));
            voiceRecObj = null;
          }
          const spokenLive = [liveVoiceTranscript, interimVoiceTranscript].filter(Boolean).join(' ').trim();
          let aiTrans = '';
          if (!spokenLive && !typedText && navigator.onLine) {
            try {
              const base = (mState.serverUrl || window.location.origin).replace(/\/+$/, '');
              const resp = await fetch(`${base}/api/transcribe-audio`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ dataUrl: reader.result })
              });
              const trJson = await resp.json();
              if (trJson && trJson.ok && trJson.transcript) aiTrans = trJson.transcript;
            } catch (_e) {}
          }
          const finalTranscript = (spokenLive || aiTrans || typedText || 'Sesli saha notu').trim();
          const hivesList = mState.data.hives || [];
          const detected = U && typeof U.detectHiveFromTranscript === 'function'
            ? U.detectHiveFromTranscript(finalTranscript, hivesList)
            : { hive: null, matched: false };
          const explicitSelect = document.getElementById('voiceHiveSelect') ? document.getElementById('voiceHiveSelect').value : '';
          const fromHomeFab = mState._recordingSource === 'home-fab';
          const targetHive = detected.matched
            ? detected.hive
            : (fromHomeFab
              ? null
              : (explicitSelect ? hivesList.find((x) => x.id === explicitSelect) : (mState.selectedHiveId ? hivesList.find((x) => x.id === mState.selectedHiveId) : null)));
          const resolvedHiveId = targetHive ? targetHive.id : '';
          const nowIso = new Date().toISOString();

          const item = {
            id: `voice-${Date.now()}`,
            hiveId: resolvedHiveId,
            createdAt: nowIso,
            transcript: finalTranscript,
            audioDataUrl: reader.result
          };
          if (!Array.isArray(mState.data.voiceNotes)) mState.data.voiceNotes = [];
          mState.data.voiceNotes.unshift(item);
          queueMutation('voiceNotes', item);

          if (targetHive) {
            if (!Array.isArray(mState.data.inspections)) mState.data.inspections = [];
            const inspItem = {
              id: `insp-v-${Date.now()}`,
              hiveId: targetHive.id,
              date: todayIso(),
              notes: `[Sesli Not] ${finalTranscript}`
            };
            mState.data.inspections.unshift(inspItem);
            queueMutation('inspections', inspItem);
          } else {
            if (!Array.isArray(mState.data.generalNotes)) mState.data.generalNotes = [];
            const gn = {
              id: `gn-${Date.now()}`,
              createdAt: nowIso,
              updatedAt: nowIso,
              category: 'Sesli Not Çevirisi',
              title: 'Sesli Not (Genel)',
              body: finalTranscript
            };
            mState.data.generalNotes.unshift(gn);
            queueMutation('generalNotes', gn);
          }

          saveLocal();
          render();
          if (targetHive) {
            showToast(`🎙️ "${targetHive.name}" kovanına kaydedildi!`);
          } else if (fromHomeFab || hivesList.length === 0) {
            showToast('🎙️ Genel notlara kaydedildi!');
          } else {
            openModal('🎙️ Kovan Seç veya Genel Not Olarak Bırak', `
              <p class="m-sub" style="margin-bottom:8px;">Metinde net bir kovan adı bulunamadı: <strong>"${esc(finalTranscript)}"</strong></p>
              <div class="m-field">
                <label>İlgili Kovanı Seçin (İsteğe Bağlı)</label>
                <select id="voicePickHiveSel">
                  <option value="">Genel Not Olarak Kalsın</option>
                  ${hivesList.map((h) => `<option value="${esc(h.id)}">${esc(h.name)}</option>`).join('')}
                </select>
              </div>
              <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnVoicePickSave">✓ Onayla</button>
            `);
            const pickBtn = document.getElementById('btnVoicePickSave');
            if (pickBtn) {
              pickBtn.onclick = () => {
                const pickedId = document.getElementById('voicePickHiveSel') ? document.getElementById('voicePickHiveSel').value : '';
                if (pickedId) {
                  item.hiveId = pickedId;
                  queueMutation('voiceNotes', item);
                  if (!Array.isArray(mState.data.inspections)) mState.data.inspections = [];
                  const insp = { id: `insp-v-${Date.now()}`, hiveId: pickedId, date: todayIso(), notes: `[Sesli Not] ${finalTranscript}` };
                  mState.data.inspections.unshift(insp);
                  queueMutation('inspections', insp);
                  saveLocal();
                  showToast('Sesli not seçilen kovana bağlandı!');
                }
                closeModal();
                render();
              };
            }
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRec.start();
      mState.recording = true;
      updateFabMicState();
      if (mState.tab === 'notes') render();
      showToast('🎙️ Ses kaydı başladı, bitirmek için tekrar dokunun...');
    } catch (err) {
      showToast('Mikrofon izni alınamadı: ' + err.message);
    }
  }

  function normalizeVoiceText(raw) {
    const trLower = String(raw || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/[.,!?;:'"()]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const folded = trLower
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ş/g, 's')
      .replace(/ü/g, 'u');
    return { trLower, folded };
  }

  function hasAnyVoicePhrase(folded, phrases) {
    return phrases.some((p) => folded.includes(p));
  }

  function openNotesScreenForWriting() {
    navigateMobileTab('notes');
    setTimeout(() => {
      const titleInput = document.getElementById('mobWrittenNoteTitle');
      const textInput = document.getElementById('mobWrittenNoteText');
      if (titleInput && titleInput.focus) titleInput.focus();
      else if (textInput && textInput.focus) textInput.focus();
    }, 60);
  }

  function openVoiceNoteAndStartRecording() {
    navigateMobileTab('notes');
    setTimeout(() => {
      const recBtn = document.getElementById('btnToggleAudioRec');
      if (recBtn && recBtn.scrollIntoView) {
        recBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (!mState.recording) toggleAudioRecording();
    }, 180);
  }

  function processVoiceCommand(text) {
    const { trLower, folded } = normalizeVoiceText(text);
    mState.lastTranscript = text;
    if (!trLower) {
      showToast('Komut algılanamadı.');
      return;
    }

    // 1. Sesli notlar & ses kaydı başlatma (öncelikli özel eylem)
    if (hasAnyVoicePhrase(folded, [
      'sesli not',
      'ses kayd',
      'ses kaydet',
      'sesimi kaydet',
      'sesli kayit',
      'sesli kayd'
    ])) {
      openVoiceNoteAndStartRecording();
      showToast('✅ Sesli not ekranı açıldı, ses kaydı başlatılıyor...');
      return;
    }

    // 2. Yazılı notlar / not yaz / not ekle
    const isNotesNavigation = hasAnyVoicePhrase(folded, [
      'notlar',
      'notlari',
      'not defteri',
      'yazili not',
      'not yaz',
      'not ekle',
      'not al'
    ]) || trLower.startsWith('not ');
    if (isNotesNavigation) {
      const navFillerRe = /^(notlar[a-zçğıöşü]*|not|yazılı|yazili|ekle|yaz|al|defteri[a-zçğıöşü]*|kısmı[a-zçğıöşü]*|kismi[a-zçğıöşü]*|bölümü[a-zçğıöşü]*|bolumu[a-zçğıöşü]*|ekranı[a-zçğıöşü]*|ekrani[a-zçğıöşü]*|sekmesi[a-zçğıöşü]*|sekmesi|sayfası[a-zçğıöşü]*|sayfasi[a-zçğıöşü]*|aç|ac|açar|acar|mısın|misin|göster|goster|git|lütfen|lutfen)$/i;
      const bodyWords = String(text || '')
        .replace(/[.,!?;:'"()]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter((w) => w && !navFillerRe.test(w.toLocaleLowerCase('tr-TR')));
      const cleanNote = bodyWords.join(' ').trim();
      if (cleanNote && (trLower.startsWith('not ') || folded.includes('not ekle') || folded.includes('not yaz')) && !hasAnyVoicePhrase(folded, ['notlar', 'notlari', 'kismini', 'bolumu', 'ekrani', 'sekmesi', 'sayfasi', 'defteri'])) {
        const targetHive = mState.selectedHiveId || (mState.data.hives[0] && mState.data.hives[0].id) || '';
        if (!Array.isArray(mState.data.voiceNotes)) mState.data.voiceNotes = [];
        const item = { id: `voice-${Date.now()}`, hiveId: targetHive, createdAt: new Date().toISOString(), transcript: cleanNote, audioDataUrl: '' };
        mState.data.voiceNotes.unshift(item);
        queueMutation('voiceNotes', item);
        if (!Array.isArray(mState.data.generalNotes)) mState.data.generalNotes = [];
        const gn = { id: `gn-${Date.now()}`, date: todayIso(), category: 'Sesli Not', title: 'Sesli Komut Notu', body: cleanNote, text: cleanNote };
        mState.data.generalNotes.unshift(gn);
        queueMutation('generalNotes', gn);
        saveLocal();
        navigateMobileTab('notes');
        showToast('✅ Sesli metin notu eklendi!');
        return;
      }
      openNotesScreenForWriting();
      showToast('✅ Komut uygulandı: Not yazma ekranı açıldı');
      return;
    }

    // 3. QR & Senkronizasyon
    if (hasAnyVoicePhrase(folded, ['qr', 'karekod', 'barkod'])) {
      navigateMobileTab('qr');
      showToast('✅ Komut uygulandı: QR sekmesi açıldı');
      return;
    }
    if (hasAnyVoicePhrase(folded, ['senkron', 'esitle'])) {
      syncWithDesktop(false);
      showToast('✅ Komut uygulandı: Senkronizasyon başlatıldı');
      return;
    }

    // 4. Numaralı kovan seçimi (ör. "Kovan 1 aç", "2. kovan muayene")
    const numMatch = folded.match(/(\d+)/);
    if (numMatch && (folded.includes('kovan') || /\d+\s*(numara|nolu|inci|uncu|nci|ncu|ac|muayene)/.test(folded) || /^\d+$/.test(folded))) {
      const idx = Number(numMatch[1]) - 1;
      const hive = (mState.data.hives || [])[idx] || (mState.data.hives || []).find((h) => h.name.toLocaleLowerCase('tr-TR').includes(numMatch[1]));
      if (hive) {
        navigateMobileTab('hives', hive.id);
        if (folded.includes('muayene')) openMobInspectionModal(hive.id);
        showToast(`✅ Komut uygulandı: ${hive.name}`);
        return;
      }
    }

    // 5. Tüm sekmeler için esnek Türkçe doğal konuşma eşleştirmesi
    const tabRoutes = [
      { tab: 'calendar', label: 'Takvim', keys: ['takvim', 'ajanda', 'etkinlik', 'program'] },
      { tab: 'analyze', label: 'Foto Analiz', keys: ['analiz', 'foto', 'hastalik', 'teshis', 'varroa', 'yapay zeka'] },
      { tab: 'alerts', label: 'Uyarılar', keys: ['uyari', 'hatirlat', 'bildirim', 'alarm'] },
      { tab: 'flora', label: 'Çiçekler', keys: ['cicek', 'flora', 'nektar', 'polen', 'mera', 'bitki'] },
      { tab: 'settings', label: 'Ayarlar', keys: ['ayar', 'secenek', 'tercih', 'tema', 'profil'] },
      { tab: 'location', label: 'Konum & Hava', keys: ['konum', 'hava', 'harita'] },
      { tab: 'hives', label: 'Kovanlar', keys: ['kovan'] }
    ];
    for (const route of tabRoutes) {
      if (hasAnyVoicePhrase(folded, route.keys)) {
        navigateMobileTab(route.tab);
        showToast(`✅ Komut uygulandı: ${route.label} açıldı`);
        return;
      }
    }

    // Ana sayfa (ana arı ile karışmaması için özel kontrol)
    if (
      hasAnyVoicePhrase(folded, ['ana sayfa', 'anasayfa', 'ana ekran', 'ana sekme', 'baslangic', 'ozet', 'genel bakis']) ||
      (!folded.includes('ana ari') && /\bana(ya|yi|da)?\b/.test(folded))
    ) {
      navigateMobileTab('home');
      showToast('✅ Komut uygulandı: Ana Sayfa açıldı');
      return;
    }

    render();
    showToast(`❓ Anlaşılamadı ("${text.slice(0, 30)}"). Örn: "Kovan 1 aç", "Notları aç", "Ses kaydı başlat"`);
  }

  function startVoiceCommand() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      const typed = prompt('Bu tarayıcıda ses tanıma desteklenmiyor. Komutunuzu yazın (ör. "Kovan 1 aç", "Notları aç"):');
      if (typed) processVoiceCommand(typed);
      return;
    }
    const rec = new SR();
    rec.lang = 'tr-TR';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    mState.listening = true;
    document.getElementById('btnTopVoice').classList.add('listening');
    rec.onresult = (ev) => {
      const spoken = ev.results[0][0].transcript;
      try { rec.stop(); } catch (_e) {}
      processVoiceCommand(spoken);
    };
    rec.onerror = () => { showToast('Ses anlaşılamadı, tekrar deneyin.'); };
    rec.onend = () => {
      mState.listening = false;
      document.getElementById('btnTopVoice').classList.remove('listening');
      if (mState.tab === 'voice') render();
    };
    try {
      rec.start();
    } catch (_err) {
      mState.listening = false;
      document.getElementById('btnTopVoice').classList.remove('listening');
      const typed = prompt('Ses tanıma başlatılamadı. Komutunuzu yazın (ör. "Kovan 1 aç"):');
      if (typed) processVoiceCommand(typed);
    }
  }

  function handleQrPayload(rawValue) {
    const val = String(rawValue || '').trim();
    if (!val) return;
    let hiveId = '';
    try {
      const u = new URL(val);
      const parsedCloud = CS.parseCloudConfigFromUrl ? CS.parseCloudConfigFromUrl(u.search, u.hash) : null;
      if (parsedCloud && parsedCloud.syncCode) {
        stopQrCamera();
        saveCloudCfg({
          syncCode: parsedCloud.syncCode,
          supabaseUrl: parsedCloud.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
          supabaseAnonKey: parsedCloud.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || ''
        });
        showToast(`☁️ Eşitleme kodu alındı (${parsedCloud.syncCode}), veriler çekiliyor...`);
        syncWithDesktop(false).then(() => {
          ensureWebPushSubscription(true);
          navigateMobileTab('hives');
        });
        return;
      }
      hiveId = u.searchParams.get('hive') || '';
    } catch (_e) {
      if (val.startsWith('kovan-')) hiveId = val;
    }
    const hive = (mState.data.hives || []).find((h) => h.id === hiveId || h.name.toLowerCase() === val.toLowerCase());
    if (hive) {
      stopQrCamera();
      mState.selectedHiveId = hive.id;
      mState.tab = 'hives';
      render();
      showToast(`${hive.name} açıldı!`);
    } else if (hiveId) {
      showToast(`QR okundu (${hiveId}), ancak kovan listede yok. Senkronize edin.`);
    }
  }

  function stopQrCamera() {
    mState.qrScanning = false;
    if (mState.qrStream) {
      mState.qrStream.getTracks().forEach((t) => t.stop());
      mState.qrStream = null;
    }
  }

  async function startQrCamera() {
    const wrap = document.getElementById('qrCamWrap');
    const video = document.getElementById('qrVideo');
    const stopBtn = document.getElementById('btnStopQrCam');
    if (!wrap || !video) return;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Yerel ağda (HTTP) kamera erişimi kısıtlı. Telefonun kendi Kamera uygulamasıyla QR okutabilirsiniz.');
        return;
      }
      mState.qrStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = mState.qrStream;
      wrap.style.display = 'block';
      if (stopBtn) stopBtn.style.display = 'inline-flex';
      mState.qrScanning = true;

      if ('BarcodeDetector' in window) {
        const detector = new BarcodeDetector({ formats: ['qr_code'] });
        const tick = async () => {
          if (!mState.qrScanning) return;
          try {
            const codes = await detector.detect(video);
            if (codes && codes.length > 0) {
              handleQrPayload(codes[0].rawValue);
              return;
            }
          } catch (_e) {}
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      } else {
        document.getElementById('qrScanHint').textContent = 'iPhone Safari dahili QR okuyucu olarak doğrudan iPhone Kamera uygulamasını da kullanabilirsiniz — QR okutunca Safari bu kovan kartını otomatik açar.';
      }
    } catch (err) {
      showToast('Kamera açılamadı: ' + err.message);
    }
  }

  function bindEvents() {
    document.querySelectorAll('[data-open-hive]').forEach((card) => {
      card.onclick = () => {
        navigateMobileTab('hives', card.getAttribute('data-open-hive'));
      };
    });
    document.querySelectorAll('[data-go-settings-sync]').forEach((el) => {
      el.onclick = () => { navigateMobileTab('settings'); };
    });
    document.querySelectorAll('[data-go-qr-sync]').forEach((el) => {
      el.onclick = () => { navigateMobileTab('qr'); };
    });
    document.querySelectorAll('[data-open-flora]').forEach((el) => {
      el.onclick = () => {
        navigateMobileTab('flora');
      };
    });
    const btnMobWxAutoLoc = document.getElementById('btnMobWxAutoLoc');
    if (btnMobWxAutoLoc) {
      btnMobWxAutoLoc.onclick = async (e) => {
        if (e && e.stopPropagation) e.stopPropagation();
        btnMobWxAutoLoc.disabled = true;
        btnMobWxAutoLoc.textContent = '📍 Bulunuyor...';
        try {
          let lat = null, lon = null, city = '', district = '';
          if (navigator.geolocation) {
            try {
              const pos = await new Promise((resolve, reject) =>
                navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 6000, maximumAge: 60000 })
              );
              lat = pos.coords.latitude;
              lon = pos.coords.longitude;
            } catch (_e) {}
          }
          if (lat == null || lon == null) {
            try {
              const w = await (await fetch('https://ipwho.is/')).json();
              if (w && w.success !== false && w.latitude != null) {
                lat = Number(w.latitude); lon = Number(w.longitude);
                city = w.region || w.city || ''; district = w.city || '';
              }
            } catch (_e) {}
          }
          if (lat == null || lon == null) throw new Error('Konum alınamadı.');
          try {
            const rev = await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=tr`)).json();
            const a = (rev && rev.address) || {};
            if (a.province || a.state) city = a.province || a.state;
            if (a.town || a.city_district || a.county || a.district) district = a.town || a.city_district || a.county || a.district;
          } catch (_e) {}
          if (!mState.data.settings) mState.data.settings = {};
          const label = [district, city].filter(Boolean).join(', ') || `${lat.toFixed(3)}, ${lon.toFixed(3)}`;
          const patch = { lat: Number(lat), lon: Number(lon), city: city || mState.data.settings.city, district: district || mState.data.settings.district, customLocationLabel: label, locationUpdatedAt: new Date().toISOString() };
          Object.assign(mState.data.settings, patch);
          saveLocal();
          queueMutation('settingsPatch', patch);
          await fetchMobileWeatherForAlerts();
          render();
          showToast(`📍 Konum güncellendi: ${label}`);
        } catch (err) {
          showToast('Konum alınamadı: ' + (err && err.message ? err.message : 'Hata'));
          btnMobWxAutoLoc.disabled = false;
          btnMobWxAutoLoc.textContent = '📍 Konum';
        }
      };
    }
    const mobWxHeroCard = document.getElementById('mobWxHeroCard');
    if (mobWxHeroCard) {
      mobWxHeroCard.onclick = () => {
        const s = (mState.data && mState.data.settings) || {};
        openModal('📍 Şehir & İlçe Seçimi', `
          <form id="mobQuickCityForm">
            <div class="m-field"><label>İl (Şehir)</label><input type="text" id="mobQuickCityInput" value="${esc(s.city || '')}" placeholder="Örn: Antalya, Bursa, Ordu" required /></div>
            <div class="m-field"><label>İlçe (İsteğe Bağlı)</label><input type="text" id="mobQuickDistrictInput" value="${esc(s.district || '')}" placeholder="Örn: Kaş, Silivri, Ünye" /></div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">
              ${['İstanbul / Silivri', 'Antalya / Kaş', 'Muğla / Marmaris', 'Ordu / Ünye', 'Bursa / Osmangazi', 'Ankara / Polatlı'].map((p) => `<button type="button" class="m-btn m-btn-sm" data-quick-city="${esc(p)}">${esc(p)}</button>`).join('')}
            </div>
            <button type="submit" class="m-btn m-btn-primary m-btn-block">💾 Konumu Uygula</button>
          </form>
        `);
        document.querySelectorAll('[data-quick-city]').forEach((qb) => {
          qb.onclick = () => {
            const parts = qb.getAttribute('data-quick-city').split('/').map((x) => x.trim());
            const cEl = document.getElementById('mobQuickCityInput');
            const dEl = document.getElementById('mobQuickDistrictInput');
            if (cEl) cEl.value = parts[0] || '';
            if (dEl) dEl.value = parts[1] || '';
          };
        });
        const qForm = document.getElementById('mobQuickCityForm');
        if (qForm) {
          qForm.onsubmit = async (ev) => {
            ev.preventDefault();
            const cityVal = (document.getElementById('mobQuickCityInput') && document.getElementById('mobQuickCityInput').value.trim()) || '';
            const distVal = (document.getElementById('mobQuickDistrictInput') && document.getElementById('mobQuickDistrictInput').value.trim()) || '';
            if (!cityVal) return;
            const query = [distVal, cityVal, 'Turkey'].filter(Boolean).join(', ');
            const patch = { city: cityVal, district: distVal, customLocationLabel: [distVal, cityVal].filter(Boolean).join(', '), locationUpdatedAt: new Date().toISOString() };
            try {
              const g = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(distVal || cityVal)}&count=3&language=tr&format=json`)).json();
              const hit = g && Array.isArray(g.results) && g.results[0];
              if (hit && hit.latitude != null) {
                patch.lat = Number(hit.latitude);
                patch.lon = Number(hit.longitude);
                if (hit.elevation != null) {
                  patch.realAltitudeMeters = Math.round(Number(hit.elevation));
                  patch.altitude = patch.realAltitudeMeters >= 900 ? 'yuksek' : patch.realAltitudeMeters >= 400 ? 'orta' : 'alcak';
                }
              }
            } catch (_e) {}
            if (!mState.data.settings) mState.data.settings = {};
            Object.assign(mState.data.settings, patch);
            saveLocal();
            queueMutation('settingsPatch', patch);
            closeModal();
            await fetchMobileWeatherForAlerts();
            render();
            showToast(`📍 ${patch.customLocationLabel} seçildi!`);
          };
        }
      };
    }
    const btnMobFloraLoc = document.getElementById('btnMobFloraLoc');
    if (btnMobFloraLoc) btnMobFloraLoc.onclick = () => navigateMobileTab('location');
    const btnMobResearchFlora = document.getElementById('btnMobResearchFlora');
    if (btnMobResearchFlora) btnMobResearchFlora.onclick = () => researchMobFloraWithAi(false);
    const btnMobAddFlower = document.getElementById('btnMobAddFlower');
    if (btnMobAddFlower) btnMobAddFlower.onclick = () => openMobFlowerEditModal('');
    const btnMobResetFlora = document.getElementById('btnMobResetFlora');
    if (btnMobResetFlora) {
      btnMobResetFlora.onclick = () => {
        if (!confirm('Özel / AI çiçek listeniz sıfırlanıp bölge varsayılanına dönülsün mü?')) return;
        saveMobCustomFlora(null);
        showToast('Bölge varsayılan çiçek listesine dönüldü.');
      };
    }
    document.querySelectorAll('[data-mob-edit-flower]').forEach((btn) => {
      btn.onclick = () => openMobFlowerEditModal(btn.getAttribute('data-mob-edit-flower'));
    });
    document.querySelectorAll('[data-mob-del-flower]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-mob-del-flower');
        const copy = getMobActiveFloraCopy();
        const target = copy.flowers.find((f) => f.id === id);
        if (!target) return;
        if (copy.flowers.length <= 1) {
          showToast('Listede en az 1 çiçek kalmalıdır.');
          return;
        }
        if (!confirm(`"${target.name}" listeden silinsin mi?`)) return;
        const s = (mState.data && mState.data.settings) || {};
        saveMobCustomFlora({
          profileLabel: (s.customFlora && s.customFlora.profileLabel) || copy.label,
          source: 'manual',
          locationKey: `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase(),
          updatedAt: new Date().toISOString(),
          flowers: copy.flowers.filter((f) => f.id !== id)
        });
        showToast(`"${target.name}" silindi.`);
      };
    });
    const back = document.getElementById('btnBackHives');
    if (back) back.onclick = () => { mState.selectedHiveId = null; render(); };

    const MOB_FRAME_ORDER = ['yavrulu', 'yavrulu_polenli', 'balli', 'polenli', 'balli_polenli', 'ham', 'bos'];
    const MOB_FRAME_NAMES = { yavrulu: 'Yavrulu', yavrulu_polenli: 'Yavrulu & Polenli', balli: 'Ballı', polenli: 'Polenli', balli_polenli: 'Ballı & Polenli', ham: 'Temel Petek', bos: 'Boş' };
    document.querySelectorAll('[data-mob-frame]').forEach((el) => {
      el.onclick = () => {
        const fk = el.getAttribute('data-mob-frame') || '';
        const parts = fk.split(':');
        if (parts.length !== 3) return;
        const [hiveId, boxKey, idxStr] = parts;
        const idx = Number(idxStr);
        const hive = (mState.data && mState.data.hives || []).find((h) => h.id === hiveId);
        if (!hive) return;
        const prop = boxKey === 'super' ? 'superLayout' : 'broodBoxLayout';
        const cap = Number((mState.data.settings && mState.data.settings.hiveFrameCapacity) || 10);
        const arr = Array.isArray(hive[prop]) ? [...hive[prop]] : [];
        while (arr.length < cap) arr.push('bos');
        const cur = arr[idx] || 'bos';
        const nextType = MOB_FRAME_ORDER[(MOB_FRAME_ORDER.indexOf(cur) + 1) % MOB_FRAME_ORDER.length];
        arr[idx] = nextType;
        hive[prop] = arr;
        const bArr = Array.isArray(hive.broodBoxLayout) ? hive.broodBoxLayout : [];
        const sArr = Array.isArray(hive.superLayout) ? hive.superLayout : [];
        hive.broodBoxFrames = bArr.filter((t) => t !== 'bos').length;
        hive.superFrames = sArr.filter((t) => t !== 'bos').length;
        hive.broodCount = [...bArr, ...sArr].filter((t) => t === 'yavrulu' || t === 'yavrulu_polenli').length;
        hive.honeyPollenCount = [...bArr, ...sArr].filter((t) => t === 'balli' || t === 'polenli' || t === 'balli_polenli' || t === 'yavrulu_polenli').length;
        mState.liftedMobFrame = fk;
        saveLocal();
        queueMutation('hivesPatch', hive);
        render();
        showToast(`${idx + 1}. çıta: ${MOB_FRAME_NAMES[nextType] || nextType}`);
      };
    });
    document.querySelectorAll('[data-mob-unlift]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        mState.liftedMobFrame = null;
        render();
      };
    });

    document.querySelectorAll('[data-mdel-voicenote]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-mdel-voicenote');
        mState.data.voiceNotes = (mState.data.voiceNotes || []).filter((v) => v.id !== id);
        queueMutation('deletedIds', id);
        saveLocal();
        render();
        showToast('Sesli not silindi.');
      };
    });

    document.querySelectorAll('[data-saha-action]').forEach((btn) => {
      btn.onclick = () => {
        const act = btn.getAttribute('data-saha-action');
        const hId = btn.getAttribute('data-saha-hive');
        const hive = (mState.data && mState.data.hives || []).find((h) => h.id === hId);
        if (!hive) return;
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const labels = {
          brood: 'Yavru Var',
          queen: 'Ana Görüldü',
          super: 'Bal / Kat Eklendi',
          varroa: 'Varroa İlacı Verildi',
          feed: 'Besleme Yapıldı'
        };
        const label = labels[act] || act;
        const today = todayIso();
        const insp = {
          id: `insp-saha-${Date.now()}`,
          hiveId: hive.id,
          date: today,
          timestamp: now.toISOString(),
          quickAction: act,
          freshEggs: act === 'brood',
          queenSeen: act === 'queen',
          notes: `[Saha Modu] ${label} (${formatTr(today)} ${timeStr})`
        };
        if (!Array.isArray(mState.data.inspections)) mState.data.inspections = [];
        mState.data.inspections.unshift(insp);
        queueMutation('inspections', insp);

        hive.lastInspection = today;
        if (act === 'super' && Number(hive.stories || 1) < 2) {
          hive.stories = 2;
        }
        queueMutation('hivesPatch', { id: hive.id, lastInspection: today, stories: hive.stories });

        if (act === 'varroa') {
          const vItem = {
            id: `var-saha-${Date.now()}`,
            hiveId: hive.id,
            date: today,
            method: 'Saha Hızlı Kayıt',
            withdrawalDays: 14,
            repeatDays: 0,
            notes: `Saha Modu ile kaydedildi (${timeStr})`
          };
          if (!Array.isArray(mState.data.varroaLogs)) mState.data.varroaLogs = [];
          mState.data.varroaLogs.unshift(vItem);
          queueMutation('varroaLogs', vItem);
        } else if (act === 'feed') {
          const fItem = {
            id: `feed-saha-${Date.now()}`,
            hiveId: hive.id,
            date: today,
            type: 'Hızlı Besleme',
            amount: '1 L',
            nextDays: 0
          };
          if (!Array.isArray(mState.data.feedings)) mState.data.feedings = [];
          mState.data.feedings.unshift(fItem);
          queueMutation('feedings', fItem);
        }

        saveLocal();
        render();
        showToast(`✅ ${hive.name}: ${label} (${timeStr}) kaydedildi!`);
      };
    });

    document.querySelectorAll('[data-read-alert]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-read-alert');
        const setObj = getReadAlertSet();
        setObj.add(key);
        saveReadAlertSet(setObj);
        render();
        showToast('Bildirim okunmuşlara taşındı.');
      };
    });
    document.querySelectorAll('[data-unread-alert]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-unread-alert');
        const setObj = getReadAlertSet();
        setObj.delete(key);
        saveReadAlertSet(setObj);
        render();
        showToast('Bildirim okunmamışlara geri alındı.');
      };
    });
    document.querySelectorAll('[data-delete-alert]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-delete-alert');
        const delSet = getDeletedAlertSet();
        delSet.add(key);
        saveDeletedAlertSet(delSet);
        const readSet = getReadAlertSet();
        if (readSet.has(key)) {
          readSet.delete(key);
          saveReadAlertSet(readSet);
        }
        render();
        showToast('Bildirim kalıcı olarak silindi.');
      };
    });
    document.querySelectorAll('[data-swipe-alert]').forEach((card) => {
      let startX = 0;
      let curX = 0;
      card.addEventListener('touchstart', (ev) => {
        if (ev.touches && ev.touches[0]) startX = ev.touches[0].clientX;
      }, { passive: true });
      card.addEventListener('touchmove', (ev) => {
        if (!ev.touches || !ev.touches[0]) return;
        curX = ev.touches[0].clientX - startX;
        if (Math.abs(curX) > 10) {
          card.style.transform = `translateX(${curX}px)`;
          card.style.opacity = String(Math.max(0.25, 1 - Math.abs(curX) / 180));
        }
      }, { passive: true });
      card.addEventListener('touchend', () => {
        if (Math.abs(curX) >= 70) {
          const key = card.getAttribute('data-swipe-alert');
          const setObj = getReadAlertSet();
          setObj.add(key);
          saveReadAlertSet(setObj);
          render();
          showToast('Bildirim okunmuşlara taşındı.');
        } else {
          card.style.transform = '';
          card.style.opacity = '';
        }
        curX = 0;
      });
    });
    const btnResetDis = document.getElementById('btnResetDismissedAlerts');
    if (btnResetDis) {
      btnResetDis.onclick = () => {
        localStorage.removeItem('aricilik_mob_dismissed_alerts');
        render();
      };
    }

    const btnYearToggle = document.getElementById('btnMobCalYearToggle');
    if (btnYearToggle) btnYearToggle.onclick = () => { mState.calYearView = !mState.calYearView; render(); };
    const btnPrevY = document.getElementById('btnMobCalPrevYear');
    if (btnPrevY) btnPrevY.onclick = () => { mState.calYear -= 1; render(); };
    const btnNextY = document.getElementById('btnMobCalNextYear');
    if (btnNextY) btnNextY.onclick = () => { mState.calYear += 1; render(); };

    const btnLocQuick = document.getElementById('btnMobLocationQuick');
    if (btnLocQuick) btnLocQuick.onclick = () => navigateMobileTab('location');
    const btnLocFromSync = document.getElementById('btnOpenLocationFromSync');
    if (btnLocFromSync) btnLocFromSync.onclick = () => navigateMobileTab('location');
    const btnBackLoc = document.getElementById('btnBackFromLoc');
    if (btnBackLoc) btnBackLoc.onclick = () => {
      if (mState.navStack.length > 1 && window.history && window.history.back) {
        window.history.back();
      } else {
        navigateMobileTab('home');
      }
    };

    async function applyMobileLocationUpdate({ lat, lon, city, district, label }) {
      const fUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,wind_speed_10m&timezone=Europe%2FIstanbul`;
      const eUrl = `https://api.open-meteo.com/v1/elevation?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}`;
      const [fRes, eRes] = await Promise.all([
        fetch(fUrl),
        fetch(eUrl).catch(() => null)
      ]);
      const fData = await fRes.json();
      const eData = eRes && eRes.ok ? await eRes.json().catch(() => null) : null;
      const rawElev = (eData && Array.isArray(eData.elevation) && eData.elevation[0] != null)
        ? eData.elevation[0]
        : ((fData && fData.elevation != null) ? fData.elevation : null);
      const elev = rawElev != null ? Math.round(Number(rawElev)) : null;
      if (fData && fData.current) {
        mState.mobWeather = {
          temp: Math.round(Number(fData.current.temperature_2m ?? 18)),
          windKmh: Math.round(Number(fData.current.wind_speed_10m || 0))
        };
      }
      if (!mState.data.settings) mState.data.settings = {};
      const prevLocKey = `${mState.data.settings.district || ''}|${mState.data.settings.city || ''}|${mState.data.settings.customLocationLabel || ''}`.toLowerCase();
      const patch = {
        customLocationLabel: label,
        lat: Number(lat),
        lon: Number(lon),
        locationUpdatedAt: new Date().toISOString()
      };
      if (city) patch.city = city;
      if (district) patch.district = district;
      if (elev != null && !Number.isNaN(elev)) {
        patch.realAltitudeMeters = elev;
        patch.altitude = elev >= 1000 ? 'yuksek' : elev >= 400 ? 'orta' : 'alcak';
      }
      Object.assign(mState.data.settings, patch);
      const newLocKey = `${mState.data.settings.district || ''}|${mState.data.settings.city || ''}|${mState.data.settings.customLocationLabel || ''}`.toLowerCase();
      saveLocal();
      queueMutation('settingsPatch', patch);
      render();
      showToast(`Konum kaydedildi${elev != null ? ` (${elev} m rakım)` : ''}!`);
      syncWithDesktop(true).catch(() => {});
      if (newLocKey !== prevLocKey) {
        researchMobFloraWithAi(true).catch(() => {});
      }
    }

    const btnAutoLoc = document.getElementById('btnMobAutoLocation');
    if (btnAutoLoc) {
      btnAutoLoc.onclick = async () => {
        const prev = btnAutoLoc.textContent;
        btnAutoLoc.disabled = true;
        btnAutoLoc.textContent = '📍 Konum bulunuyor...';
        try {
          let lat = null, lon = null, city = '', district = '', label = '';
          if (navigator.geolocation) {
            try {
              const pos = await new Promise((resolve, reject) =>
                navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 6000, maximumAge: 60000 })
              );
              lat = pos.coords.latitude;
              lon = pos.coords.longitude;
              label = `${lat.toFixed(3)}, ${lon.toFixed(3)}`;
            } catch (_geoErr) {}
          }
          if (lat == null || lon == null) {
            try {
              const wRes = await fetch('https://ipwho.is/');
              const w = await wRes.json();
              if (w && w.success !== false && w.latitude != null && w.longitude != null) {
                lat = Number(w.latitude);
                lon = Number(w.longitude);
                city = w.region || w.city || '';
                district = w.city || '';
              }
            } catch (_eW) {}
          }
          if (lat == null || lon == null) {
            try {
              const ipRes = await fetch('https://ipapi.co/json/');
              const ip = await ipRes.json();
              if (ip && !ip.error && ip.latitude != null && ip.longitude != null) {
                lat = Number(ip.latitude);
                lon = Number(ip.longitude);
                city = ip.region || ip.city || '';
                district = ip.city || '';
              }
            } catch (_eIp) {}
          }
          if (lat == null || lon == null) throw new Error('Konum alınamadı.');
          try {
            const revRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=tr`);
            const rev = await revRes.json();
            const a = (rev && rev.address) || {};
            if (a.province || a.state) city = a.province || a.state;
            if (a.town || a.city_district || a.county || a.district) district = a.town || a.city_district || a.county || a.district;
          } catch (_eRev) {}
          label = [district, city].filter(Boolean).join(', ') || `${lat.toFixed(3)}, ${lon.toFixed(3)}`;
          await applyMobileLocationUpdate({ lat, lon, city, district, label });
        } catch (err) {
          showToast('Otomatik konum alınamadı; elle yazıp deneyebilirsiniz.');
        } finally {
          btnAutoLoc.disabled = false;
          btnAutoLoc.textContent = prev;
        }
      };
    }

    const btnApplyLoc = document.getElementById('btnMobApplyLocation');
    if (btnApplyLoc) {
      btnApplyLoc.onclick = async () => {
        const inp = document.getElementById('mobManualLocInput');
        const q = inp ? inp.value.trim() : '';
        if (!q) { showToast('Lütfen bir konum adı yazın.'); return; }
        const prev = btnApplyLoc.textContent;
        btnApplyLoc.disabled = true;
        btnApplyLoc.textContent = '📍 Konum & rakım aranıyor...';
        try {
          const gUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=tr&format=json`;
          const gRes = await fetch(gUrl);
          const gData = await gRes.json();
          const hit = gData && Array.isArray(gData.results) && gData.results.length > 0
            ? (gData.results.find((r) => r.country_code === 'TR') || gData.results[0])
            : null;
          if (!hit) { showToast('Bu isimle konum bulunamadı.'); return; }
          const label = [hit.name, hit.admin1].filter(Boolean).join(', ') || q;
          await applyMobileLocationUpdate({
            lat: hit.latitude,
            lon: hit.longitude,
            city: hit.admin1 || q,
            district: hit.name || q,
            label
          });
        } catch (_err) {
          showToast('Konum araması için internet bağlantısı gerekiyor.');
        } finally {
          btnApplyLoc.disabled = false;
          btnApplyLoc.textContent = prev;
        }
      };
    }

    const btnBulk = document.getElementById('btnMobBulkAction');
    if (btnBulk) btnBulk.onclick = openMobBulkActionModal;
    const btnThemeSync = document.getElementById('btnOpenThemeFromSync');
    if (btnThemeSync) btnThemeSync.onclick = openMobThemeModal;
    const btnScanQuick = document.getElementById('btnMobScanQuick');
    if (btnScanQuick) btnScanQuick.onclick = () => navigateMobileTab('qr');
    const btnHivesPullNow = document.getElementById('btnMobHivesPullNow');
    if (btnHivesPullNow) btnHivesPullNow.onclick = () => syncWithDesktop(false);
    const btnQuickSyncConnect = document.getElementById('btnMobQuickSyncConnect');
    if (btnQuickSyncConnect) {
      btnQuickSyncConnect.onclick = async () => {
        const inp = document.getElementById('mobQuickSyncCode');
        const code = inp ? inp.value.trim() : '';
        if (!code) { showToast('Lütfen PC uygulamasındaki Eşitleme Kodunu girin.'); return; }
        const cur = loadCloudCfg();
        saveCloudCfg({
          supabaseUrl: cur.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
          supabaseAnonKey: cur.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || '',
          syncCode: code
        });
        await syncWithDesktop(false);
      };
    }
    const btnAnalyzeQuick = document.getElementById('btnMobAnalyzeQuick');
    if (btnAnalyzeQuick) btnAnalyzeQuick.onclick = () => { mState.tab = 'analyze'; render(); };

    const mobAnalyzePhoto = document.getElementById('mobAnalyzePhoto');
    const mobAnalyzeCamera = document.getElementById('mobAnalyzeCamera');
    const btnPickGallery = document.getElementById('btnPickGalleryPhoto');
    const btnPickCamera = document.getElementById('btnPickCameraPhoto');
    if (btnPickGallery && mobAnalyzePhoto) btnPickGallery.onclick = () => mobAnalyzePhoto.click();
    if (btnPickCamera && mobAnalyzeCamera) btnPickCamera.onclick = () => mobAnalyzeCamera.click();

    const handleAnalyzeFile = async (f) => {
      if (!f) return;
      const dataUrl = await compressMobImage(f, 800);
      mState.analyzePhotoDataUrl = dataUrl;
      mState.lastAiQueenBox = null;
      const wrap = document.getElementById('mobAnalyzePreviewWrap');
      const img = document.getElementById('mobAnalyzePreviewImg');
      const qBox = document.getElementById('mobQueenBoxOverlay');
      const noteEl = document.getElementById('mobAnalyzeColorNote');
      if (qBox) qBox.style.display = 'none';
      if (wrap && img) {
        img.src = dataUrl;
        wrap.style.display = 'block';
      }
      if (noteEl && dataUrl) {
        const probeImg = new Image();
        probeImg.onload = () => {
          const c = document.createElement('canvas');
          c.width = 64; c.height = 64;
          const ctx2 = c.getContext('2d');
          ctx2.drawImage(probeImg, 0, 0, 64, 64);
          const px = ctx2.getImageData(0, 0, 64, 64).data;
          let whitePx = 0, darkPx = 0, warmPx = 0;
          for (let i = 0; i < px.length; i += 4) {
            const r = px[i], g = px[i + 1], b = px[i + 2];
            if (r > 215 && g > 215 && b > 215) whitePx++;
            else if (r < 55 && g < 55 && b < 55) darkPx++;
            else if (r > g && g > b) warmPx++;
          }
          const total = 64 * 64;
          const wPct = Math.round((whitePx / total) * 100);
          const dPct = Math.round((darkPx / total) * 100);
          mState.analyzePixelStats = { wPct, dPct, warmPct: Math.round((warmPx / total) * 100) };
          noteEl.textContent = `Fotoğraf ön taraması: Parlak/beyaz alan %${wPct} · Koyu alan %${dPct}`;
        };
        probeImg.src = dataUrl;
      }
    };
    if (mobAnalyzePhoto) mobAnalyzePhoto.onchange = () => handleAnalyzeFile(mobAnalyzePhoto.files && mobAnalyzePhoto.files[0]);
    if (mobAnalyzeCamera) mobAnalyzeCamera.onchange = () => handleAnalyzeFile(mobAnalyzeCamera.files && mobAnalyzeCamera.files[0]);

    const previewImgEl = document.getElementById('mobAnalyzePreviewImg');
    if (previewImgEl) {
      previewImgEl.style.cursor = 'zoom-in';
      previewImgEl.onclick = () => {
        if (!mState.analyzePhotoDataUrl) return;
        const b = mState.lastAiQueenBox;
        const boxStyle = (Array.isArray(b) && b.length === 4)
          ? `display:block; top:${(b[0] / 10).toFixed(2)}%; left:${(b[1] / 10).toFixed(2)}%; height:${Math.max(4, (b[2] - b[0]) / 10).toFixed(2)}%; width:${Math.max(4, (b[3] - b[1]) / 10).toFixed(2)}%;`
          : 'display:none;';
        openModal('🔍 Yakınlaştırılmış Çıta İnceleme', `
          <div style="position:relative; display:inline-block; width:100%;">
            <img src="${esc(mState.analyzePhotoDataUrl)}" style="width:100%; border-radius:10px;" />
            <div style="position:absolute; border:3px solid #facc15; box-shadow:0 0 0 2px rgba(185,28,28,0.85); border-radius:6px; pointer-events:none; ${boxStyle}">
              <span style="position:absolute; top:-22px; left:-2px; background:#b91c1c; color:#fff; font-size:11px; font-weight:800; padding:2px 6px; border-radius:6px; white-space:nowrap;">👑 Ana Arı</span>
            </div>
          </div>
        `);
      };
    }

    const btnRunMobAnalysis = document.getElementById('btnRunMobAnalysis');
    if (btnRunMobAnalysis) {
      async function analyzePhotoDirectlyWithGemini(dataUrl, symptoms) {
        const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(String(dataUrl || ''));
        if (!m) throw new Error('Geçersiz fotoğraf verisi.');
        const symText = Array.isArray(symptoms) && symptoms.length > 0
          ? `Kullanicinin sahada isaretledigi ek belirtiler: ${symptoms.join(', ')}.`
          : 'Kullanici ek belirti isaretlemedi.';
        const prompt = [
          'Sen uzman bir aricilik ve ari sagligi danismanisin. Verilen petek/cita/kovan fotografini dikkatle incele.',
          symText,
          'Sadece gecerli JSON dondur (baska hicbir aciklama veya markdown yazma):',
          '{ "status": "healthy"|"warn"|"danger", "summary": "...", "findings": ["..."], "recommendations": ["..."], "queenFound": true|false, "queenConfidence": "yuksek"|"orta"|"dusuk", "queenBox": [ymin, xmin, ymax, xmax]|null, "queenNote": "..." }',
          'Kurallar: Hastalik riski varsa status "danger" veya "warn", saglikliysa "healthy" olsun. Fotografta ANA ARI secilebiliyorsa queenFound: true yap ve 0-1000 normalize [ymin, xmin, ymax, xmax] kutu koordinatini ver; emin degilsen queenFound: false ve queenBox: null dondur.'
        ].join('\n');
        const attempts = [
          { model: 'gemini-flash-latest', useThinkingZero: true, timeoutMs: 18000 },
          { model: 'gemini-flash-lite-latest', useThinkingZero: false, timeoutMs: 22000 }
        ];
        let lastErr = null;
        for (const att of attempts) {
          const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => ctrl.abort(), att.timeoutMs) : null;
          try {
            const generationConfig = { temperature: 0.2, responseMimeType: 'application/json' };
            if (att.useThinkingZero) generationConfig.thinkingConfig = { thinkingBudget: 0 };
            const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${att.model}:generateContent`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': getEffectiveMobGeminiKey()
              },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }, { inline_data: { mime_type: m[1], data: m[2] } }] }],
                generationConfig
              }),
              ...(ctrl ? { signal: ctrl.signal } : {})
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const parsed = await res.json();
            const text = (parsed.candidates && parsed.candidates[0] && parsed.candidates[0].content && parsed.candidates[0].content.parts && parsed.candidates[0].content.parts[0] && parsed.candidates[0].content.parts[0].text) || '';
            const clean = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
            const json = JSON.parse(clean);
            const box = Array.isArray(json.queenBox) && json.queenBox.length === 4
              ? json.queenBox.map((n) => Math.max(0, Math.min(1000, Number(n) || 0)))
              : null;
            return {
              status: ['healthy', 'warn', 'danger'].includes(json.status) ? json.status : 'warn',
              summary: String(json.summary || 'Görsel analiz tamamlandı.'),
              findings: Array.isArray(json.findings) ? json.findings.map(String) : [],
              recommendations: Array.isArray(json.recommendations) ? json.recommendations.map(String) : [],
              queenFound: Boolean(json.queenFound && box),
              queenConfidence: String(json.queenConfidence || 'orta'),
              queenBox: box,
              queenNote: String(json.queenNote || '')
            };
          } catch (err) {
            lastErr = err;
          } finally {
            if (timer) clearTimeout(timer);
          }
        }
        throw lastErr || new Error('Yapay zeka servisine ulaşılamadı.');
      }

      btnRunMobAnalysis.onclick = async () => {
        const hiveId = (document.getElementById('mobAnalyzeHive') && document.getElementById('mobAnalyzeHive').value) || 'kovan-1';
        const checked = Array.from(document.querySelectorAll('.mob-sym-chk:checked')).map((el) => el.value);
        const resCard = document.getElementById('mobAnalysisResultCard');
        const qBoxEl = document.getElementById('mobQueenBoxOverlay');
        if (!resCard) return;
        if (qBoxEl) qBoxEl.style.display = 'none';

        let aiResult = null;
        let aiFallbackNote = '';

        if (mState.analyzePhotoDataUrl && navigator.onLine) {
          const prevLabel = btnRunMobAnalysis.textContent;
          btnRunMobAnalysis.disabled = true;
          btnRunMobAnalysis.textContent = '🤖 Yapay zeka fotoğrafı inceliyor...';
          try {
            // 1. Masaüstü açıksa yerel sunucuyu dene (kısa zaman aşımıyla)
            try {
              const base = (mState.serverUrl || window.location.origin).replace(/\/+$/, '');
              const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
              const timer = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
              const res = await fetch(`${base}/api/analyze-photo`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ dataUrl: mState.analyzePhotoDataUrl, symptoms: checked }),
                ...(ctrl ? { signal: ctrl.signal } : {})
              });
              if (timer) clearTimeout(timer);
              const json = await res.json();
              if (json && json.ok && json.result) {
                aiResult = json.result;
              }
            } catch (_pcErr) {}

            // 2. Masaüstü kapalıysa/ulaşılamadıysa doğrudan telefonun kendi internetiyle Gemini'ye sor
            if (!aiResult) {
              aiResult = await analyzePhotoDirectlyWithGemini(mState.analyzePhotoDataUrl, checked);
            }
          } catch (_err) {
            aiFallbackNote = 'İnternet bağlantısı veya servis yanıt vermediği için çevrimdışı ön analiz gösteriliyor.';
          } finally {
            btnRunMobAnalysis.disabled = false;
            btnRunMobAnalysis.textContent = prevLabel;
          }
        }

        let riskLevel = 'healthy';
        let findings = [];
        let recommendations = [];
        let summaryText = '';
        let queenBlockHtml = '';

        if (aiResult) {
          riskLevel = aiResult.status || 'warn';
          summaryText = aiResult.summary || '';
          findings = aiResult.findings || [];
          recommendations = aiResult.recommendations || [];
          if (aiResult.queenFound && Array.isArray(aiResult.queenBox) && aiResult.queenBox.length === 4) {
            const [ymin, xmin, ymax, xmax] = aiResult.queenBox;
            mState.lastAiQueenBox = aiResult.queenBox;
            if (qBoxEl) {
              qBoxEl.style.top = `${(ymin / 10).toFixed(2)}%`;
              qBoxEl.style.left = `${(xmin / 10).toFixed(2)}%`;
              qBoxEl.style.height = `${Math.max(4, (ymax - ymin) / 10).toFixed(2)}%`;
              qBoxEl.style.width = `${Math.max(4, (xmax - xmin) / 10).toFixed(2)}%`;
              qBoxEl.style.display = 'block';
            }
            queenBlockHtml = `<div class="m-alert success" style="margin-top:8px;"><h4>👑 Ana Arı Tespit Edildi (${esc(aiResult.queenConfidence || 'orta')} güven)</h4><p>${esc(aiResult.queenNote || 'Fotoğraf üzerinde sarı/kırmızı çerçeve ile işaretlendi.')}</p></div>`;
          } else if (aiResult.queenNote) {
            queenBlockHtml = `<div class="m-alert" style="margin-top:8px;"><h4>👑 Ana Arı Taraması</h4><p>${esc(aiResult.queenNote)}</p></div>`;
          }
        } else {
          if (checked.includes('perforated_brood') || checked.includes('foul_smell')) {
            riskLevel = 'danger';
            findings.push('🔴 Amerikan / Avrupa Yavru Çürüklüğü Riski: Çökmüş/delikli kapalı yavru veya kötü koku kritik işarettir. Başka kovana kesinlikle çıta/malzeme aktarmayın, kürdan testi yapın ve veteriner/birliğe danışın.');
          }
          if (checked.includes('varroa_mite') || checked.includes('deformed_wing')) {
            if (riskLevel !== 'danger') riskLevel = 'warn';
            findings.push('🟠 Varroa & Deforme Kanat Virüsü Riski: Parazit veya kanatsız arı görüldü. Taban çekmecesi sayımı yapıp bal akımı dışındaysa uygun Varroa mücadelesi uygulayın.');
          }
          if (checked.includes('chalk_mummy')) {
            if (riskLevel !== 'danger') riskLevel = 'warn';
            findings.push('🟠 Kireç Hastalığı Şüphesi: Kovan nemini azaltın, kovanı güneş alan ve yerden yüksek sehpaya alın, küflü/mumyalı çıtaları değiştirin.');
          }
          if (checked.includes('crawling_bees') || checked.includes('dysentery')) {
            if (riskLevel !== 'danger') riskLevel = 'warn';
            findings.push('🟠 Nosema / Sindirim Stresi Şüphesi: Kovan önünde sürünen arılar ve ishal lekeleri görüldü. Kaliteli kek/şurup ve temiz su sağlayın.');
          }
          const ps = mState.analyzePixelStats;
          if (ps && ps.wPct > 28 && findings.length === 0) {
            summaryText = 'Fotoğrafta yüksek oranda beyaz/açık renkli alan görüldü (taze beyaz mum kabartma veya kireç mumyası olabilir; yakından kontrol edin).';
          }
        }

        const isHealthy = riskLevel === 'healthy' && findings.length === 0;
        resCard.style.display = 'block';
        resCard.innerHTML = `
          <div class="m-card">
            <h3>${aiResult ? '🤖 Yapay Zeka İncelemesi' : '🩺 Ön Analiz'}: ${isHealthy ? '✅ Sağlıklı Görünüm' : riskLevel === 'danger' ? '🚨 Yüksek Hastalık Riski!' : '⚠️ Dikkat / Takip'}</h3>
            ${aiFallbackNote ? `<p class="m-sub" style="margin-bottom:6px;">${esc(aiFallbackNote)}</p>` : ''}
            ${summaryText ? `<div class="m-alert ${isHealthy ? 'success' : ''}" style="margin-top:6px;"><p>${esc(summaryText)}</p></div>` : ''}
            ${findings.map((f) => `<div class="m-alert ${riskLevel === 'danger' ? 'danger' : ''}" style="margin-top:6px;"><p>${esc(f)}</p></div>`).join('')}
            ${recommendations.length > 0 ? `<div class="m-alert" style="margin-top:6px;"><h4>💡 Öneriler</h4><p>${recommendations.map(esc).join(' · ')}</p></div>` : ''}
            ${queenBlockHtml}
            <div class="m-actions-row" style="margin-top:10px;">
              <button type="button" class="m-btn m-btn-primary m-btn-block" id="btnSaveAnalysisToHive">💾 Fotoğrafı & Sonucu Kovana Kaydet</button>
            </div>
          </div>
        `;

        const btnSave = document.getElementById('btnSaveAnalysisToHive');
        if (btnSave) {
          btnSave.onclick = () => {
            const hive = (mState.data.hives || []).find((h) => h.id === hiveId);
            const item = {
              id: `insp-${Date.now()}`,
              hiveId,
              date: todayIso(),
              queenSeen: true,
              freshEggs: true,
              swarmCells: false,
              foodStock: 'Yeterli',
              diseaseSign: isHealthy ? 'Yok' : checked.join(', '),
              actionTaken: isHealthy ? 'Mobil Foto Analizi: Sağlıklı' : 'Mobil Foto Analizi: Risk Tespit Edildi',
              notes: findings.join(' | ') || 'Mobil foto analizinden kaydedildi',
              photoDataUrl: mState.analyzePhotoDataUrl || '',
              updatedAt: new Date().toISOString()
            };
            if (!Array.isArray(mState.data.inspections)) mState.data.inspections = [];
            mState.data.inspections.push(item);
            if (hive) {
              hive.lastInspection = item.date;
              if (!isHealthy) {
                hive.healthFlag = riskLevel === 'danger' ? 'red' : 'orange';
                hive.healthFlagReason = item.diseaseSign;
              }
            }
            saveLocal();
            queueMutation('inspections', item);
            if (hive && !isHealthy) {
              queueMutation('hivesPatch', { id: hive.id, healthFlag: hive.healthFlag, healthFlagReason: hive.healthFlagReason, updatedAt: new Date().toISOString() });
            }
            mState.analyzePhotoDataUrl = '';
            showToast('Fotoğraf ve analiz sonucu kovana kaydedildi!');
            mState.selectedHiveId = hiveId;
            mState.tab = 'hives';
            render();
          };
        }
      };
    }

    const btnInspect = document.getElementById('btnMobInspect');
    if (btnInspect) btnInspect.onclick = () => openMobInspectionModal(mState.selectedHiveId);

    const btnFlag = document.getElementById('btnMobFlag');
    if (btnFlag) btnFlag.onclick = () => openMobFlagModal(mState.selectedHiveId);

    const btnMobVoiceNote = document.getElementById('btnMobVoiceNote');
    if (btnMobVoiceNote) btnMobVoiceNote.onclick = () => navigateMobileTab('voice');

    const btnMobShowQr = document.getElementById('btnMobShowQr');
    if (btnMobShowQr) btnMobShowQr.onclick = () => navigateMobileTab('qr');

    const qrSel = document.getElementById('mobQrHiveSelect');
    if (qrSel) qrSel.onchange = () => { mState.selectedHiveId = qrSel.value; render(); };

    const startCam = document.getElementById('btnStartQrCam');
    if (startCam) startCam.onclick = startQrCamera;
    const stopCam = document.getElementById('btnStopQrCam');
    if (stopCam) stopCam.onclick = () => { stopQrCamera(); render(); };

    const btnNfc = document.getElementById('btnNfcWrite');
    if (btnNfc) {
      btnNfc.onclick = async () => {
        const hiveId = (document.getElementById('mobQrHiveSelect') && document.getElementById('mobQrHiveSelect').value) || 'kovan-1';
        const url = getHiveUrl(hiveId);
        if ('NDEFReader' in window) {
          try {
            const ndef = new NDEFReader();
            await ndef.write({ records: [{ recordType: 'url', data: url }] });
            showToast('NFC etikete yazıldı!');
          } catch (err) { showToast('NFC yazılamadı: ' + err.message); }
        } else {
          if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
          showToast('Bağlantı kopyalandı! iPhone Kestirmeler ile NFC etikete atayabilirsiniz.');
        }
      };
    }

    const btnVoiceCmd = document.getElementById('btnRunVoiceCommand');
    if (btnVoiceCmd) btnVoiceCmd.onclick = startVoiceCommand;
    const typedCmdForm = document.getElementById('mobTypedCmdForm');
    if (typedCmdForm) {
      typedCmdForm.onsubmit = (e) => {
        e.preventDefault();
        const inp = document.getElementById('mobTypedCmdInput');
        if (inp && inp.value.trim()) {
          processVoiceCommand(inp.value.trim());
          inp.value = '';
        }
      };
    }
    const writtenNoteForm = document.getElementById('mobWrittenNoteForm');
    if (writtenNoteForm) {
      writtenNoteForm.onsubmit = (e) => {
        e.preventDefault();
        const tInp = document.getElementById('mobWrittenNoteTitle');
        const xInp = document.getElementById('mobWrittenNoteText');
        const title = tInp ? tInp.value.trim() : '';
        const text = xInp ? xInp.value.trim() : '';
        if (!title || !text) return;
        if (!Array.isArray(mState.data.generalNotes)) mState.data.generalNotes = [];
        const nowIso = new Date().toISOString();
        const gn = { id: `gn-${Date.now()}`, createdAt: nowIso, updatedAt: nowIso, category: 'Mobil Not', title, body: text };
        mState.data.generalNotes.unshift(gn);
        queueMutation('generalNotes', gn);
        saveLocal();
        render();
        showToast('Yazılı not kaydedildi ve masaüstüne eşitlendi!');
      };
    }
    document.querySelectorAll('[data-edit-mob-note]').forEach((el) => {
      el.onclick = () => {
        const id = el.getAttribute('data-edit-mob-note');
        const gn = (mState.data.generalNotes || []).find((x) => x.id === id);
        if (!gn) return;
        openModal('📝 Notu Düzenle', `
          <form id="mobEditNoteForm">
            <div class="m-field" style="margin-bottom:8px;">
              <label>Not Başlığı</label>
              <input type="text" id="mobEditNoteTitle" value="${esc(gn.title || '')}" required />
            </div>
            <div class="m-field" style="margin-bottom:10px;">
              <label>Not İçeriği</label>
              <textarea id="mobEditNoteBody" rows="4" required>${esc(gn.body || gn.text || '')}</textarea>
            </div>
            <div class="m-actions-row">
              <button type="submit" class="m-btn m-btn-primary" style="flex:1;">💾 Güncelle</button>
              <button type="button" class="m-btn m-btn-red" id="btnMobDelNote">🗑️ Sil</button>
            </div>
          </form>
        `);
        const ef = document.getElementById('mobEditNoteForm');
        if (ef) {
          ef.onsubmit = (ev) => {
            ev.preventDefault();
            gn.title = document.getElementById('mobEditNoteTitle').value.trim();
            gn.body = document.getElementById('mobEditNoteBody').value.trim();
            gn.updatedAt = new Date().toISOString();
            queueMutation('generalNotes', gn);
            saveLocal();
            closeModal();
            render();
            showToast('Not güncellendi ve masaüstüne eşitlendi!');
          };
        }
        const delBtn = document.getElementById('btnMobDelNote');
        if (delBtn) {
          delBtn.onclick = () => {
            mState.data.generalNotes = (mState.data.generalNotes || []).filter((x) => x.id !== id);
            queueMutation('deletedIds', id);
            saveLocal();
            closeModal();
            render();
            showToast('Not silindi.');
          };
        }
      };
    });

    const btnRec = document.getElementById('btnToggleAudioRec');
    if (btnRec) btnRec.onclick = toggleAudioRecording;

    function requestNotifPermissionSafe() {
      return new Promise((resolve, reject) => {
        try {
          const maybePromise = Notification.requestPermission((result) => resolve(result));
          if (maybePromise && typeof maybePromise.then === 'function') {
            maybePromise.then(resolve).catch(reject);
          }
        } catch (err) {
          reject(err);
        }
      });
    }

    async function handleEnableNotificationsFlow() {
      const alerts = computeReminders();
      const summaryText = alerts.length > 0
        ? `${alerts.length} aktif hatırlatmanız var: ${alerts[0].title}`
        : 'Tüm biyolojik takvim ve kovan uyarıları takip ediliyor.';
      const cloudCfg = loadCloudCfg();
      const httpsUrl = CS.buildCloudMobileLink ? CS.buildCloudMobileLink(cloudCfg) : 'https://gulay24414-sys.github.io/aricilik-asistanim/';
      const isHttpsNow = Boolean(window.location && window.location.protocol === 'https:');
      const isSecureNow = Boolean(window.isSecureContext);

      const activateInAppAlerts = (reasonHtml, titleText = '🔔 Bildirim Durumu') => {
        localStorage.setItem('aricilik_inapp_alerts', '1');
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        openModal(
          titleText,
          `<div class="m-alert ${mState.pushStatus === 'active' ? 'success' : ''}">
             <h4>${mState.pushStatus === 'active' ? 'Arka Plan Bildirimleri Aktif' : 'Uygulama İçi Hatırlatma Açıldı'}</h4>
             <p>${esc(summaryText)}</p>
           </div>
           ${reasonHtml}
           ${!isHttpsNow ? `<a href="${esc(httpsUrl)}" class="m-btn m-btn-primary m-btn-block" style="margin-top:10px; text-decoration:none;">🔒 Güvenli HTTPS Uygulamasını Aç</a>` : ''}
           <button type="button" class="m-btn ${isHttpsNow ? 'm-btn-primary' : ''} m-btn-block" id="btnCloseNotifyInfo" style="margin-top:8px;">Tamam</button>`
        );
        const closeInfo = document.getElementById('btnCloseNotifyInfo');
        if (closeInfo) closeInfo.onclick = closeModal;
      };

      if (!isHttpsNow && !isSecureNow) {
        mState.pushStatus = 'unsupported';
        activateInAppAlerts(
          `<p class="m-sub" style="margin-top:8px;">Şu an eski yerel ağ adresindesiniz: <code>${esc(window.location.origin)}</code>.<br>Uygulama kapalıyken bildirim almak için aşağıdaki düğmeyle <b>HTTPS</b> uygulamasını açıp ana ekrana kurun.</p>`
        );
        render();
        return;
      }

      if (!('Notification' in window)) {
        mState.pushStatus = 'unsupported';
        activateInAppAlerts(
          `<p class="m-sub" style="margin-top:8px;">Bu tarayıcı penceresi bildirim API'sini desteklemiyor. iPhone'da sayfayı <b>Safari → Paylaş → Ana Ekrana Ekle</b> ile kurup ana ekrandan açın; Android'de Chrome ile kurun.</p>`
        );
        render();
        return;
      }

      try {
        const perm = Notification.permission === 'granted'
          ? 'granted'
          : await requestNotifPermissionSafe();

        if (perm === 'granted') {
          const pushRes = await ensureWebPushSubscription(false);
          const resNotif = await showSystemAlertNotification(
            '🐝 Arıcılık Asistanım — Bildirimler Açık',
            pushRes.ok ? `Uygulama kapalıyken de bildirim alacaksınız. ${summaryText}` : summaryText
          );
          if (pushRes.ok) {
            playAlertBeep();
            showToast('🔔 Arka plan bildirimleri aktif edildi!');
            render();
          } else {
            activateInAppAlerts(
              `<p class="m-sub" style="margin-top:8px;">Bildirim izni: <b>Açık (granted)</b><br>Arka plan kaydı başarısız: <b>${esc(pushRes.reason || 'Bilinmeyen hata')}</b><br>Test bildirimi: <b>${resNotif.ok ? 'Gönderildi' : esc(resNotif.reason || 'Gönderilemedi')}</b></p>`
            );
            render();
          }
        } else if (perm === 'denied') {
          activateInAppAlerts(
            `<p class="m-sub" style="margin-top:8px;">Telefon tarayıcısında bu site için bildirimler <b>Engellendi (denied)</b> durumda.<br><b>Adres çubuğu simgesi → İzinler → Bildirimler → İzin ver</b> yaparak açabilirsiniz.</p>
             <p class="m-sub" style="margin-top:6px;">Kaynak: <code>${esc(window.location.origin)}</code> · Güvenli Bağlantı: <b>${isSecureNow ? 'Açık' : 'Kapalı'}</b></p>`
          );
        } else {
          showToast('Bildirim izni onaylanmadı, tekrar deneyebilirsiniz.');
        }
      } catch (err) {
        const detail = err && err.message ? err.message : String(err);
        mState.pushStatus = 'error';
        mState.pushError = detail;
        activateInAppAlerts(
          `<p class="m-sub" style="margin-top:8px;"><b>Hata detayı:</b> ${esc(detail)}<br>Adres: <code>${esc(window.location.origin)}</code> · Güvenli Bağlantı: <b>${isSecureNow ? 'Açık' : 'Kapalı'}</b> · İzin: <b>${esc(Notification.permission)}</b></p>`
        );
        render();
      }
    }

    const btnNotify = document.getElementById('btnEnableMobNotify');
    if (btnNotify) {
      btnNotify.onclick = () => { handleEnableNotificationsFlow(); };
    }

    const btnDoSync = document.getElementById('btnDoSync');
    if (btnDoSync) {
      btnDoSync.onclick = () => {
        const inp = document.getElementById('mobServerUrlInput');
        if (inp && inp.value.trim()) {
          mState.serverUrl = inp.value.trim();
          localStorage.setItem(SERVER_URL_KEY, mState.serverUrl);
        }
        const codeInp = document.getElementById('mobCloudCodeInput');
        if (codeInp && codeInp.value.trim()) {
          const cur = loadCloudCfg();
          saveCloudCfg({
            syncCode: codeInp.value.trim(),
            supabaseUrl: cur.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
            supabaseAnonKey: cur.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || ''
          });
        }
        syncWithDesktop(false).then(() => ensureWebPushSubscription(true));
      };
    }
    const btnMobSaveCloudCode = document.getElementById('btnMobSaveCloudCode');
    if (btnMobSaveCloudCode) {
      btnMobSaveCloudCode.onclick = () => {
        const codeInp = document.getElementById('mobCloudCodeInput');
        const codeVal = codeInp ? codeInp.value.trim() : '';
        if (!codeVal) {
          showToast('Lütfen bilgisayardaki Arılık Eşitleme Kodunu girin.');
          return;
        }
        const cur = loadCloudCfg();
        saveCloudCfg({
          syncCode: codeVal,
          supabaseUrl: cur.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
          supabaseAnonKey: cur.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || ''
        });
        syncWithDesktop(false).then((ok) => {
          if (ok && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            ensureWebPushSubscription(true);
          }
        });
      };
    }
    const btnMobScanSyncQr = document.getElementById('btnMobScanSyncQr');
    if (btnMobScanSyncQr) {
      btnMobScanSyncQr.onclick = () => { navigateMobileTab('qr'); };
    }
    const btnMobSettingsNotify = document.getElementById('btnMobSettingsNotify');
    if (btnMobSettingsNotify) {
      // Kullanıcı tıklama jestini kaybetmemek için setTimeout kullanmadan doğrudan çağır
      btnMobSettingsNotify.onclick = () => { handleEnableNotificationsFlow(); };
    }
    const mobSetBigUiChk = document.getElementById('mobSetBigUiChk');
    if (mobSetBigUiChk) {
      mobSetBigUiChk.onchange = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, bigUi: Boolean(mobSetBigUiChk.checked), bigFontSize: pref.bigFontSize || 17 });
        render();
        showToast(mobSetBigUiChk.checked ? '🧤 Saha Modu (Büyük Yazı) açıldı!' : 'Saha Modu kapatıldı.');
      };
    }
    const mobBigFontSizeRange = document.getElementById('mobBigFontSizeRange');
    if (mobBigFontSizeRange) {
      mobBigFontSizeRange.oninput = (e) => {
        const px = Math.min(24, Math.max(15, Number(e.target.value || 17)));
        const valEl = document.getElementById('mobBigFontSizeVal');
        if (valEl) valEl.textContent = `${px} px`;
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, bigFontSize: px });
      };
    }
    const mobSetDarkChk = document.getElementById('mobSetDarkChk');
    if (mobSetDarkChk) {
      mobSetDarkChk.onchange = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, mode: 'custom', dark: Boolean(mobSetDarkChk.checked) });
        render();
      };
    }
    const mobSetBeepChk = document.getElementById('mobSetBeepChk');
    if (mobSetBeepChk) {
      mobSetBeepChk.onchange = () => {
        const pref = mState.themePref || loadThemePref();
        const beepOn = Boolean(mobSetBeepChk.checked);
        saveThemePref({ ...pref, alertBeep: beepOn, vibrateOnly: beepOn ? false : pref.vibrateOnly });
        render();
      };
    }
    const mobSetVibrateChk = document.getElementById('mobSetVibrateChk');
    if (mobSetVibrateChk) {
      mobSetVibrateChk.onchange = () => {
        const pref = mState.themePref || loadThemePref();
        const vibOn = Boolean(mobSetVibrateChk.checked);
        saveThemePref({ ...pref, vibrate: vibOn, vibrateOnly: vibOn ? pref.vibrateOnly : false });
        if (vibOn) triggerVibrate([120, 60, 120]);
        render();
      };
    }
    const mobSetVibrateOnlyChk = document.getElementById('mobSetVibrateOnlyChk');
    if (mobSetVibrateOnlyChk) {
      mobSetVibrateOnlyChk.onchange = () => {
        const pref = mState.themePref || loadThemePref();
        const vibOnly = Boolean(mobSetVibrateOnlyChk.checked);
        saveThemePref({ ...pref, vibrateOnly: vibOnly, vibrate: vibOnly ? true : pref.vibrate, alertBeep: vibOnly ? false : true });
        if (vibOnly) triggerVibrate([120, 60, 120]);
        render();
        showToast(vibOnly ? '🔕 Sadece titreşim modu aktif.' : '🔊 Sesli bildirim modu aktif.');
      };
    }
    const btnMobTestVibrate = document.getElementById('btnMobTestVibrate');
    if (btnMobTestVibrate) {
      btnMobTestVibrate.onclick = async () => {
        const hasApi = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
        const ok = triggerVibrate([250, 80, 250]);
        if (!hasApi) {
          showToast('Bu cihaz/tarayıcı web titreşimini desteklemiyor (iOS Safari kısıtlıdır).', 3600);
          return;
        }
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          await showSystemAlertNotification('📳 Titreşim Testi', 'Bildirim titreşimi test ediliyor.');
        }
        showToast(ok
          ? '📳 Titreşim gönderildi! Hissedilmiyorsa telefonun Sistem Titreşimi / Dokunma Geri Bildirimi ayarını kontrol edin.'
          : 'Titreşim engellendi. Telefonun sessiz/titreşim ayarlarını kontrol edin.', 3600);
      };
    }
    document.querySelectorAll('#mContent [data-mob-solidbg]').forEach((b) => {
      b.onclick = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, mode: 'custom', customBg: b.getAttribute('data-mob-solidbg') });
        render();
      };
    });
    const setBgPicker = document.getElementById('mobCustomBgPicker');
    if (setBgPicker) {
      setBgPicker.oninput = (e) => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, mode: 'custom', customBg: e.target.value });
      };
    }
    const setClrBg = document.getElementById('btnMobClearSolidBg');
    if (setClrBg) {
      setClrBg.onclick = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, customBg: '' });
        render();
      };
    }
    document.querySelectorAll('#mContent [data-mob-headerbg]').forEach((b) => {
      b.onclick = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, mode: 'custom', customHeaderBg: b.getAttribute('data-mob-headerbg') });
        render();
      };
    });
    const setHeaderPicker = document.getElementById('mobCustomHeaderPicker');
    if (setHeaderPicker) {
      setHeaderPicker.oninput = (e) => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, mode: 'custom', customHeaderBg: e.target.value });
      };
    }
    const setClrHeader = document.getElementById('btnMobClearHeaderBg');
    if (setClrHeader) {
      setClrHeader.onclick = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, customHeaderBg: '' });
        render();
      };
    }
    document.querySelectorAll('#mContent [data-mob-cardbg]').forEach((b) => {
      b.onclick = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, mode: 'custom', customCardBg: b.getAttribute('data-mob-cardbg') });
        render();
      };
    });
    const setCardPicker = document.getElementById('mobCustomCardPicker');
    if (setCardPicker) {
      setCardPicker.oninput = (e) => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, mode: 'custom', customCardBg: e.target.value });
      };
    }
    const setClrCard = document.getElementById('btnMobClearCardBg');
    if (setClrCard) {
      setClrCard.onclick = () => {
        const pref = mState.themePref || loadThemePref();
        saveThemePref({ ...pref, customCardBg: '' });
        render();
      };
    }
    const btnSaveMobGeminiKey = document.getElementById('btnSaveMobGeminiKey');
    if (btnSaveMobGeminiKey) {
      btnSaveMobGeminiKey.onclick = () => {
        const inp = document.getElementById('mobGeminiKeyInput');
        const val = inp ? inp.value.trim() : '';
        if (!val) { showToast('Lütfen bir Gemini API anahtarı girin.'); return; }
        saveStoredMobGeminiKey(val);
        showToast('Gemini API anahtarı bu telefona kaydedildi!');
        render();
      };
    }
    const btnClearMobGeminiKey = document.getElementById('btnClearMobGeminiKey');
    if (btnClearMobGeminiKey) {
      btnClearMobGeminiKey.onclick = () => {
        saveStoredMobGeminiKey('');
        showToast('Kayıtlı API anahtarı temizlendi.');
        render();
      };
    }

    const btnBannerInstall = document.getElementById('btnBannerInstall');
    if (btnBannerInstall) btnBannerInstall.onclick = triggerInstallOrGuide;

    const btnSyncTabInstall = document.getElementById('btnSyncTabInstall');
    if (btnSyncTabInstall) btnSyncTabInstall.onclick = triggerInstallOrGuide;

    const btnDismissInstallBanner = document.getElementById('btnDismissInstallBanner');
    if (btnDismissInstallBanner) {
      btnDismissInstallBanner.onclick = () => {
        mState.installDismissed = true;
        localStorage.setItem('aricilik_install_dismissed', '1');
        render();
      };
    }

    const btnMobCalPrev = document.getElementById('btnMobCalPrev');
    if (btnMobCalPrev) {
      btnMobCalPrev.onclick = () => {
        if (mState.calMonth === 0) { mState.calMonth = 11; mState.calYear -= 1; }
        else mState.calMonth -= 1;
        render();
      };
    }
    const btnMobCalNext = document.getElementById('btnMobCalNext');
    if (btnMobCalNext) {
      btnMobCalNext.onclick = () => {
        if (mState.calMonth === 11) { mState.calMonth = 0; mState.calYear += 1; }
        else mState.calMonth += 1;
        render();
      };
    }
    document.querySelectorAll('[data-mcal-month]').forEach((el) => {
      el.onclick = () => {
        mState.calMonth = Number(el.getAttribute('data-mcal-month'));
        render();
      };
    });
    document.querySelectorAll('[data-mcal-day]').forEach((el) => {
      el.onclick = () => {
        const iso = el.getAttribute('data-mcal-day');
        if (iso) openMobCalendarDayModal(iso);
      };
    });
    document.querySelectorAll('[data-mdel-calevent]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-mdel-calevent');
        mState.data.calendarEvents = (mState.data.calendarEvents || []).filter((e) => e.id !== id);
        saveLocal();
        pushChange({ calendarEvents: mState.data.calendarEvents });
        render();
        showToast('Takvim kaydı silindi.');
      };
    });

    const btnExportMobJson = document.getElementById('btnExportMobJson');
    if (btnExportMobJson) {
      btnExportMobJson.onclick = () => {
        const blob = new Blob([JSON.stringify(mState.data, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `aricilik-mobil-${todayIso()}.json`;
        a.click();
      };
    }
  }

  function navigateMobileTab(nextTab, nextHiveId = null) {
    stopQrCamera();
    closeMobDrawer();
    const hiveId = nextTab === 'hives' ? (nextHiveId || null) : null;
    const top = mState.navStack[mState.navStack.length - 1];
    if (!top || top.tab !== nextTab || top.hiveId !== hiveId) {
      mState.navStack.push({ tab: nextTab, hiveId });
      if (typeof window !== 'undefined' && window.history && window.history.pushState) {
        try { window.history.pushState({ stackIdx: mState.navStack.length - 1 }, ''); } catch (_e) {}
      }
    }
    mState.tab = nextTab;
    mState.selectedHiveId = hiveId;
    render();
    if (nextTab === 'voice') startVoiceCommand();
  }

  function render() {
    applyMobileTheme();
    updateHeaderBadges();
    updateFabMicState();
    document.querySelectorAll('[data-mtab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-mtab') === mState.tab);
    });
    const c = document.getElementById('mContent');
    if (c && c.classList) c.classList.toggle('m-home-bg', mState.tab === 'home');
    try {
      if (mState.tab === 'home') c.innerHTML = renderHomeTab();
      else if (mState.tab === 'flora') c.innerHTML = renderFloraTab();
      else if (mState.tab === 'hives') c.innerHTML = renderHivesTab();
      else if (mState.tab === 'calendar') c.innerHTML = renderCalendarTab();
      else if (mState.tab === 'analyze') c.innerHTML = renderAnalyzeTab();
      else if (mState.tab === 'qr') c.innerHTML = renderQrTab();
      else if (mState.tab === 'voice') c.innerHTML = renderVoiceTab();
      else if (mState.tab === 'notes') c.innerHTML = renderNotesTab();
      else if (mState.tab === 'alerts') c.innerHTML = renderAlertsTab();
      else if (mState.tab === 'location') c.innerHTML = renderLocationTab();
      else if (mState.tab === 'sync' || mState.tab === 'settings') c.innerHTML = renderSettingsTab();
      bindEvents();
    } catch (mobErr) {
      console.error('Mobile render error:', mobErr);
      if (c) {
        c.innerHTML = `<div class="m-card"><div class="m-alert danger"><h4>⚠️ Ekran Yüklenemedi</h4><p>${esc(mobErr && mobErr.message ? mobErr.message : String(mobErr))}</p></div><button type="button" class="m-btn m-btn-primary m-btn-block" id="btnMobErrReset">🏠 Kovanlara Dön</button></div>`;
        const rBtn = document.getElementById('btnMobErrReset');
        if (rBtn) rBtn.onclick = () => { mState.tab = 'hives'; render(); };
      }
    }
  }

  function triggerVibrate(pattern = [250, 80, 250]) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        const res = navigator.vibrate(pattern);
        if (res) return true;
        return Boolean(navigator.vibrate(250));
      }
    } catch (_e) {}
    return false;
  }

  function playAlertBeep() {
    try {
      const pref = mState.themePref || loadThemePref();
      if (pref.vibrate !== false || pref.vibrateOnly) {
        triggerVibrate([180, 80, 180]);
      }
      if (pref.vibrateOnly) return;
      if (pref.alertBeep === false) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const now = ctx.currentTime;
      const playTone = (freq, start, dur) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur);
      };
      playTone(880, now, 0.12);
      playTone(1175, now + 0.14, 0.16);
    } catch (_e) {}
  }

  async function showSystemAlertNotification(title, bodyText) {
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
        const readyReg = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((_, rej) => setTimeout(() => rej(new Error('SW zaman aşımı (Güvenli kaynak izni gerekli)')), 8000))
        ]);
        const targetReg = readyReg || reg;
        const pref = mState.themePref || loadThemePref();
        const vibPattern = (pref.vibrate !== false || pref.vibrateOnly) ? [200, 100, 200] : undefined;
        if (vibPattern) triggerVibrate(vibPattern);
        if (targetReg && targetReg.showNotification) {
          await targetReg.showNotification(title, {
            body: bodyText,
            icon: './icon-192.png',
            badge: './icon-192.png',
            tag: 'aricilik-uyari',
            renotify: true,
            requireInteraction: true,
            vibrate: vibPattern,
            silent: Boolean(pref.vibrateOnly),
            data: { tab: 'alerts' }
          });
          return { ok: true };
        }
      } catch (swE) {
        try {
          const n = new Notification(title, { body: bodyText });
          n.onclick = () => { window.focus(); mState.tab = 'alerts'; render(); };
          return { ok: true };
        } catch (_nE) {
          return { ok: false, reason: swE && swE.message ? swE.message : 'Service Worker hazır değil' };
        }
      }
    }
    try {
      const n = new Notification(title, { body: bodyText });
      n.onclick = () => { window.focus(); mState.tab = 'alerts'; render(); };
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: e && e.message ? e.message : 'Bildirim engellendi' };
    }
  }

  async function checkAndSendPhoneHomeAlerts() {
    try {
      const dismissed = getDismissedAlertSet();
      const alerts = computeReminders().filter((a) => !dismissed.has(a.title) && (a.level === 'danger' || a.level === 'amber'));
      if (alerts.length === 0) return;
      const todayKey = `aricilik_mob_sent_${todayIso()}`;
      let sentList = [];
      try { sentList = JSON.parse(localStorage.getItem(todayKey) || '[]'); } catch (_e) { sentList = []; }
      // Tüm uyarıları aynı anda yığma; en öncelikli sıradaki 1 uyarıyı gönder
      const prioritized = [...alerts].sort((a, b) => (a.level === 'danger' ? -1 : 1) - (b.level === 'danger' ? -1 : 1));
      const nextAlert = prioritized.find((a) => !sentList.includes(a.title));
      if (!nextAlert) return;
      playAlertBeep();
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const resNotif = await showSystemAlertNotification(nextAlert.title, nextAlert.text || 'Detaylar için Uyarılar ekranını açın.');
      if (resNotif.ok) {
        sentList.push(nextAlert.title);
        localStorage.setItem(todayKey, JSON.stringify(sentList));
      }
    } catch (_e) {}
  }

  async function fetchMobileWeatherForAlerts() {
    try {
      if (!navigator.onLine) return;
      const s = (mState.data && mState.data.settings) || {};
      const lat = Number(s.lat || 41.08);
      const lon = Number(s.lon || 28.25);
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code&timezone=Europe%2FIstanbul&forecast_days=7`;
      const r = await fetch(u);
      const j = await r.json();
      if (j && j.elevation != null && !Number.isNaN(Number(j.elevation)) && mState.data && mState.data.settings && mState.data.settings.realAltitudeMeters == null) {
        const elev = Math.round(Number(j.elevation));
        mState.data.settings.realAltitudeMeters = elev;
        mState.data.settings.altitude = elev >= 1000 ? 'yuksek' : elev >= 400 ? 'orta' : 'alcak';
        saveLocal();
      }
      if (j && j.current) {
        const cm = FL.weatherCodeToMeta ? FL.weatherCodeToMeta(j.current.weather_code) : { desc: 'Açık', icon: '☀️' };
        mState.weatherCurrent = {
          temp: j.current.temperature_2m,
          humidity: j.current.relative_humidity_2m,
          precipMm: j.current.precipitation ?? j.current.rain ?? 0,
          windKmh: j.current.wind_speed_10m ?? 0,
          weatherCode: j.current.weather_code ?? 0,
          desc: cm.desc,
          time: j.current.time || ''
        };
      }
      if (j && j.hourly && Array.isArray(j.hourly.time)) {
        const curTimePrefix = String((j.current && j.current.time) || '').slice(0, 13);
        let startIdx = curTimePrefix ? j.hourly.time.findIndex((t) => String(t).slice(0, 13) >= curTimePrefix) : 0;
        if (startIdx < 0) startIdx = 0;
        mState.weatherHourly = j.hourly.time.slice(startIdx, startIdx + 24).map((t, k) => {
          const idx = startIdx + k;
          return {
            time: t,
            label: t,
            temp: j.hourly.temperature_2m[idx],
            precipMm: j.hourly.precipitation[idx],
            windKmh: j.hourly.wind_speed_10m[idx],
            weatherCode: j.hourly.weather_code[idx]
          };
        });
      }
      if (j && j.daily && Array.isArray(j.daily.time)) {
        mState.weatherDaily = j.daily.time.map((dt, idx) => ({
          date: dt,
          tempMax: j.daily.temperature_2m_max[idx],
          tempMin: j.daily.temperature_2m_min[idx],
          precipMm: j.daily.precipitation_sum[idx],
          windMaxKmh: j.daily.wind_speed_10m_max[idx],
          weatherCode: Array.isArray(j.daily.weather_code) ? j.daily.weather_code[idx] : 1
        }));
      }

      // Gerçek Open-Meteo Archive ilkbahar sıcaklık farkı (Geçen Yılla Fark)
      try {
        const nowDate = new Date();
        const curYr = nowDate.getFullYear();
        const isAfterSpring = nowDate.getMonth() >= 5;
        const yCur = isAfterSpring ? curYr : curYr - 1;
        const yPrev = yCur - 1;
        const meanOf = async (yr) => {
          const au = `https://archive-api.open-meteo.com/v1/archive?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&start_date=${yr}-03-01&end_date=${yr}-05-31&daily=temperature_2m_mean&timezone=Europe%2FIstanbul`;
          const ar = await fetch(au);
          const aj = await ar.json();
          const vals = ((aj && aj.daily && aj.daily.temperature_2m_mean) || []).filter((v) => v != null && !Number.isNaN(Number(v)));
          if (vals.length === 0) return null;
          return vals.reduce((acc, v) => acc + Number(v), 0) / vals.length;
        };
        const [mPrev, mCur] = await Promise.all([meanOf(yPrev), meanOf(yCur)]);
        if (mPrev != null && mCur != null) {
          const shift = Math.max(-21, Math.min(21, Math.round((mPrev - mCur) * 4)));
          mState.climateShiftDays = shift;
          mState.climateShiftSource = `Open-Meteo Arşiv (Mar–May ort: ${yPrev} ${mPrev.toFixed(1)}°C → ${yCur} ${mCur.toFixed(1)}°C)`;
        }
      } catch (_archErr) {}

      updateHeaderBadges();
      if (mState.tab === 'home' || mState.tab === 'flora' || mState.tab === 'alerts') render();
    } catch (_e) {}
  }

  async function init() {
    if ('serviceWorker' in navigator) {
      let swRefreshing = false;
      const hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || swRefreshing) return;
        swRefreshing = true;
        window.location.reload();
      });
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
        if (reg && reg.update) reg.update().catch(() => {});
      }).catch(() => {});
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'OPEN_TAB') {
          mState.tab = event.data.tab || 'alerts';
          render();
        }
      });
    }
    const urlCloudCfg = CS.parseCloudConfigFromUrl
      ? CS.parseCloudConfigFromUrl(window.location ? window.location.search : '', window.location ? window.location.hash : '')
      : null;
    if (urlCloudCfg && urlCloudCfg.syncCode) {
      saveCloudCfg({
        syncCode: urlCloudCfg.syncCode,
        supabaseUrl: urlCloudCfg.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
        supabaseAnonKey: urlCloudCfg.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || ''
      });
      try {
        if (window.history && window.history.replaceState && window.location.hash) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      } catch (_e) {}
    }
    loadLocal();
    await restoreCloudCfgFromCache();
    const params = new URLSearchParams(window.location.search);
    const hiveParam = params.get('hive');
    if (hiveParam) {
      mState.selectedHiveId = hiveParam;
      mState.tab = 'hives';
    }
    const tabParam = params.get('tab');
    if (tabParam) mState.tab = tabParam;

    if (mState.tab !== 'home' || mState.selectedHiveId) {
      mState.navStack = [{ tab: 'home', hiveId: null }, { tab: mState.tab, hiveId: mState.selectedHiveId || null }];
    } else {
      mState.navStack = [{ tab: 'home', hiveId: null }];
    }

    if (window.history && window.history.replaceState) {
      try {
        window.history.replaceState({ stackIdx: 0 }, '');
        if (mState.navStack.length > 1) {
          window.history.pushState({ stackIdx: 1 }, '');
        }
      } catch (_e) {}
    }

    window.addEventListener('popstate', () => {
      const modalBd = document.getElementById('mModalBackdrop');
      if (modalBd && modalBd.classList.contains('open')) {
        closeModal();
        try { window.history.pushState({ stackIdx: mState.navStack.length - 1 }, ''); } catch (_e) {}
        return;
      }
      if (mState.navStack.length > 1) {
        mState.navStack.pop();
        const prev = mState.navStack[mState.navStack.length - 1] || { tab: 'home', hiveId: null };
        stopQrCamera();
        mState.tab = prev.tab;
        mState.selectedHiveId = prev.hiveId || null;
        render();
      }
    });

    // Yalnızca Anasayfa'da yukarıdan aşağı çekerek yenileme (Pull-to-Refresh)
    const contentEl = document.getElementById('mContent');
    if (contentEl) {
      let ptrStartY = 0;
      let ptrPulling = false;
      let ptrReady = false;
      contentEl.addEventListener('touchstart', (ev) => {
        if (mState.tab === 'home' && contentEl.scrollTop <= 0 && ev.touches && ev.touches.length === 1) {
          ptrStartY = ev.touches[0].clientY;
          ptrPulling = true;
          ptrReady = false;
        } else {
          ptrPulling = false;
        }
      }, { passive: true });
      contentEl.addEventListener('touchmove', (ev) => {
        if (!ptrPulling || mState.tab !== 'home' || contentEl.scrollTop > 0 || !ev.touches || ev.touches.length !== 1) return;
        const dy = ev.touches[0].clientY - ptrStartY;
        const banner = document.getElementById('mPtrBanner');
        if (dy > 65) {
          ptrReady = true;
          if (banner) {
            banner.style.display = 'block';
            banner.textContent = '🔄 Yenilemek için bırakın...';
          }
        } else if (dy > 20 && banner) {
          banner.style.display = 'block';
          banner.textContent = '⬇️ Yenilemek için aşağı çekin';
        }
      }, { passive: true });
      contentEl.addEventListener('touchend', async () => {
        const banner = document.getElementById('mPtrBanner');
        if (ptrPulling && ptrReady && mState.tab === 'home') {
          if (banner) {
            banner.style.display = 'block';
            banner.textContent = '🔄 Yenileniyor...';
          }
          await syncWithDesktop(false);
          await fetchMobileWeatherForAlerts();
        }
        ptrPulling = false;
        ptrReady = false;
        if (banner) banner.style.display = 'none';
      }, { passive: true });
    }

    document.querySelectorAll('[data-mtab]').forEach((b) => {
      b.onclick = () => {
        navigateMobileTab(b.getAttribute('data-mtab'));
      };
    });

    const btnMobMenu = document.getElementById('btnMobMenu');
    if (btnMobMenu) btnMobMenu.onclick = openMobDrawer;
    const btnMobDrawerClose = document.getElementById('btnMobDrawerClose');
    if (btnMobDrawerClose) btnMobDrawerClose.onclick = closeMobDrawer;
    const mDrawerBackdrop = document.getElementById('mDrawerBackdrop');
    if (mDrawerBackdrop) mDrawerBackdrop.onclick = closeMobDrawer;
    const btnDrawerThemeToggle = document.getElementById('btnDrawerThemeToggle');
    if (btnDrawerThemeToggle) btnDrawerThemeToggle.onclick = toggleDrawerDarkTheme;

    document.getElementById('mModalClose').onclick = closeModal;
    document.getElementById('mModalBackdrop').onclick = (e) => {
      if (e.target.id === 'mModalBackdrop') closeModal();
    };
    document.getElementById('btnTopSync').onclick = () => syncWithDesktop(false);
    document.getElementById('btnTopVoice').onclick = startVoiceCommand;
    const btnHomeFabMic = document.getElementById('btnHomeFabMic');
    if (btnHomeFabMic) btnHomeFabMic.onclick = () => toggleAudioRecording({ source: 'home-fab' });
    const btnTopTheme = document.getElementById('btnTopTheme');
    if (btnTopTheme) btnTopTheme.onclick = openMobThemeModal;
    const btnTopQr = document.getElementById('btnTopQr');
    if (btnTopQr) btnTopQr.onclick = () => navigateMobileTab('qr');
    const btnTopInstall = document.getElementById('btnTopInstall');
    if (btnTopInstall) btnTopInstall.onclick = triggerInstallOrGuide;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      mState.deferredInstallPrompt = e;
      render();
    });
    window.addEventListener('appinstalled', () => {
      mState.deferredInstallPrompt = null;
      showToast('Uygulama ana ekrana kuruldu!');
      render();
    });

    window.addEventListener('online', () => {
      updateHeaderBadges();
      syncWithDesktop(true);
    });
    window.addEventListener('offline', updateHeaderBadges);

    render();
    await syncWithDesktop(true);
    await fetchMobileWeatherForAlerts();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      ensureWebPushSubscription(true).then(() => {
        if (mState.tab === 'alerts' || mState.tab === 'settings') render();
      });
    }
    checkAndSendPhoneHomeAlerts();
    const tokenParam = params.get('t');
    const activeToken = mState.data && mState.data.settings && mState.data.settings.qrToken;
    if (tokenParam && activeToken && tokenParam !== activeToken) {
      showToast('Uyarı: Bu QR kod başka bir bilgisayara veya yenilenmiş eski bir koda ait.');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
