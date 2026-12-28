(function () {
  const K = window.BEEKEEPING_KNOWLEDGE;
  const F = window.APIARY_FEATURES;
  const E = window.APIARY_EXTRA;
  const S = window.APIARY_SCENES;
  const M = window.APIARY_MUSIC;
  const U = window.ARICILIK_UTILS || {};
  const AC = window.APIARY_ALERTS_CALENDAR || {};
  const CG = window.APIARY_COLONY_GUIDE || {};
  const CS = window.ARICILIK_CLOUD_SYNC || {};
  const FL = window.ARICILIK_FLORA || {};

  const FRAME_TYPES = [
    { id: 'yavrulu', label: 'Yavrulu', short: 'YAV' },
    { id: 'yavrulu_polenli', label: 'Yavrulu & Polenli', short: 'Y/P' },
    { id: 'balli', label: 'Ballı', short: 'BAL' },
    { id: 'polenli', label: 'Polenli', short: 'POL' },
    { id: 'balli_polenli', label: 'Ballı & Polenli', short: 'B/P' },
    { id: 'ham', label: 'Temel Petekli', short: 'TEM' },
    { id: 'bos', label: 'Boş', short: 'BOŞ' }
  ];

  const state = {
    data: null,
    activeTab: 'dashboard',
    selectedMonth: new Date().getMonth(),
    calendarYear: new Date().getFullYear(),
    selectedDiseaseSymptoms: [],
    diseaseSearch: '',
    guideCategory: 'Tümü',
    guideSearch: '',
    queenCalcDate: getTodayIso(),
    queenCalcStage: 'egg',
    weatherTemp: 18,
    weatherWind: 'sakin',
    weatherRain: 'yok',
    weatherHumidity: null,
    weatherWindKmh: null,
    weatherDesc: '',
    weatherCode: 0,
    weatherPrecipMm: 0,
    weatherHourly: [],
    weatherDaily: [],
    climateShiftDays: 0,
    climateShiftSource: '',
    floraResearchLoading: false,
    internetTimeOffsetMs: 0,
    internetTimeSynced: false,
    internetTimeSource: '',
    newsItems: [],
    newsLoading: false,
    newsFetchedAt: '',
    newsCategoryFilter: 'Tümü',
    newsSearch: '',
    legalUpdates: [],
    legalLoading: false,
    legalFetchedAt: '',
    grantUpdates: [],
    grantsLoading: false,
    grantsFetchedAt: '',
    scienceItems: [],
    scienceLoading: false,
    scienceFetchedAt: '',
    scienceQuery: '',
    webSearchQuery: '',
    webSearchScope: 'all',
    webSearchResults: [],
    webSearchLoading: false,
    webSearchError: '',
    selectedHealthHiveId: null,
    selectedLocationId: null,
    currentDayPhase: 'day',
    mobileInfo: { ok: false, primaryUrl: '', ips: [], port: 47820 },
    appInfo: { version: '1.5.0', dataPath: '' },
    updateStatus: null
  };

  function escapeHtml(value) {
    if (U.escapeHtml) return U.escapeHtml(value);
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTodayIso() {
    if (U.todayIso) return U.todayIso();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatDateTr(iso) {
    if (U.formatDateTr) return U.formatDateTr(iso);
    if (!iso) return '—';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }

  function addDaysToIso(isoDate, days) {
    return U.addDaysIso ? U.addDaysIso(isoDate, days) : isoDate;
  }

  function daysBetween(isoDate) {
    if (U.daysBetween) return Math.max(0, U.daysBetween(isoDate));
    if (!isoDate) return 999;
    const t1 = new Date(isoDate).getTime();
    const t2 = new Date(getTodayIso()).getTime();
    if (Number.isNaN(t1)) return 999;
    return Math.max(0, Math.floor((t2 - t1) / (1000 * 60 * 60 * 24)));
  }

  function daysFromToday(isoDate) {
    if (U.daysFromToday) return U.daysFromToday(isoDate);
    if (!isoDate) return 999;
    const t1 = new Date(isoDate).getTime();
    const t2 = new Date(getTodayIso()).getTime();
    if (Number.isNaN(t1)) return 999;
    return Math.round((t1 - t2) / (1000 * 60 * 60 * 24));
  }

  function compressImageFileToDataUrl(file, maxDim = 900) {
    return new Promise((resolve) => {
      if (!file) { resolve(''); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const c = canvas.getContext('2d');
          c.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = () => resolve('');
        img.src = reader.result;
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  }

  function getQueenColor(year) {
    return CG.getQueenColor ? CG.getQueenColor(year) : { name: 'Mavi', hex: '#3b82f6' };
  }

  function getAdjustedPlanIndex(calendarMonthIndex) {
    const region = K.REGIONS[state.data.settings.region] || K.REGIONS.marmara;
    const alt = K.ALTITUDES[state.data.settings.altitude] || K.ALTITUDES.orta;
    const offset = -(region.shift + alt.shift);
    let idx = (calendarMonthIndex + offset) % 12;
    if (idx < 0) idx += 12;
    return idx;
  }

  function inferRegionFromCity(city) {
    const c = String(city || '').trim().toLocaleLowerCase('tr-TR');
    if (!c || !K.PROVINCES_BY_REGION) return '';
    for (const [regId, list] of Object.entries(K.PROVINCES_BY_REGION)) {
      if (Array.isArray(list) && list.some((p) => String(p).toLocaleLowerCase('tr-TR') === c)) {
        return regId;
      }
    }
    return '';
  }

  function getMonthlyPlan(calendarMonthIndex) {
    const base = K.MONTHLY_PLAN[getAdjustedPlanIndex(calendarMonthIndex)];
    const s = (state.data && state.data.settings) || {};
    const locKey = `${s.city || ''}-${s.district || ''}`.toLowerCase().trim();
    const custom = state.data && state.data.customLocationPlans && state.data.customLocationPlans[locKey];
    let plan = (custom && Array.isArray(custom) && custom[calendarMonthIndex])
      ? { ...base, ...custom[calendarMonthIndex] }
      : { ...base, tasks: Array.isArray(base.tasks) ? [...base.tasks] : [] };

    // Seçili şehir/bölgenin bitki örtüsüne göre besleme ve uyarıları otomatik uyarla
    if (FL && typeof FL.resolveFloraProfile === 'function') {
      const prof = FL.resolveFloraProfile(s);
      const mNum = calendarMonthIndex + 1;
      const monthFlowers = (prof.flowers || []).filter((fl) => {
        const sm = Number(String(fl.start || '').split('-')[0] || 0);
        const em = Number(String(fl.end || '').split('-')[0] || 0);
        if (!sm || !em) return false;
        return sm <= em ? (mNum >= sm && mNum <= em) : (mNum >= sm || mNum <= em);
      });
      const locName = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || prof.label;
      if (monthFlowers.length > 0) {
        const names = monthFlowers.map((f) => `${f.icon || '🌸'} ${f.name}`).join(', ');
        const hasHighNectar = monthFlowers.some((f) => /yüksek/i.test(String(f.nectar || '')));
        plan.honeyFlow = `${names} (${locName} florası). ${plan.honeyFlow || ''}`.trim();
        if (hasHighNectar) {
          plan.feedingDetail = `${locName} için bu ayda ${monthFlowers.map((f) => f.name).join(', ')} nektar akımı vardır; nektar akımı başladığında şeker şurubunu kesin. ${plan.feedingDetail || ''}`.trim();
        } else {
          plan.feedingDetail = `${locName} florası (${monthFlowers.map((f) => f.name).join(', ')}) polen/nektar desteği sağlar. ${plan.feedingDetail || ''}`.trim();
        }
        plan.tasks = [
          `${locName} bitkileri (${monthFlowers.map((f) => f.name).join(', ')}) için nektar ve polen durumunu takip edin.`,
          ...plan.tasks
        ];
      } else {
        plan.tasks = [
          `${locName} bölgesinde bu ay aktif ana çiçeklenme yok; stok ve salkım durumunu koruyun.`,
          ...plan.tasks
        ];
      }
    }
    return plan;
  }

  const THEMES = [
    { id: 'orange-honey', name: 'Turuncu Bal & Arı', desc: 'Sıcak turuncu ve klasik bal tonları', swatch: 'linear-gradient(135deg, #fb923c, #9a3412)' },
    { id: 'golden-nectar', name: 'Altın Çiçek Balı', desc: 'Parlak altın sarısı ve kehribar', swatch: 'linear-gradient(135deg, #fcd34d, #b45309)' },
    { id: 'chestnut-forest', name: 'Kestane & Orman Balı', desc: 'Koyu kestane ve sıcak bakır tonları', swatch: 'linear-gradient(135deg, #d8b48a, #5c280b)' },
    { id: 'lavender-meadow', name: 'Lavanta & Kır Çiçeği', desc: 'Lavanta moru ve kır balı uyumu', swatch: 'linear-gradient(135deg, #c084fc, #6b21a8)' },
    { id: 'pine-highland', name: 'Çam Balı & Yayla', desc: 'Doğal çam yeşili ve bal kremi', swatch: 'linear-gradient(135deg, #4ade80, #166534)' },
    { id: 'night-apiary', name: 'Gece Kovanı (Koyu)', desc: 'Göz yormayan koyu kehribar tema', swatch: 'linear-gradient(135deg, #3a2310, #120903)' },
    { id: 'sunflower-field', name: 'Ayçiçeği Tarlası', desc: 'Silivri ve Trakya ayçiçeği sarısı', swatch: 'linear-gradient(135deg, #fef08a, #ca8a04)' },
    { id: 'mediterranean-citrus', name: 'Akdeniz Narenciye', desc: 'Ferah gökyüzü mavisi ve narenciye', swatch: 'linear-gradient(135deg, #7dd3fc, #0369a1)' },
    { id: 'blacksea-mist', name: 'Karadeniz Sisli Orman', desc: 'Yeşil-arduvaz yayla ve kestane tonu', swatch: 'linear-gradient(135deg, #99f6e4, #134e4a)' },
    { id: 'winter-snow', name: 'Kış & Kar Beyazı', desc: 'Buz mavisi ve kar temizliği', swatch: 'linear-gradient(135deg, #e0f2fe, #1e40af)' },
    { id: 'newyear-pine', name: 'Yılbaşı Çam & Işık', desc: 'Kırmızı, çam yeşili ve altın uyumu', swatch: 'linear-gradient(135deg, #f87171, #14532d)' },
    { id: 'sunset-amber', name: 'Gün Batımı Arılığı', desc: 'Gül kurusu ve sıcak akşam güneşi', swatch: 'linear-gradient(135deg, #fda4af, #9f1239)' },
    { id: 'spring-cherry', name: 'Bahar Kiraz Çiçeği', desc: 'Pembe bahar çiçekleri ve canlı bal tonu', swatch: 'linear-gradient(135deg, #fbcfe8, #db2777)' },
    { id: 'alpine-sky', name: 'Yayla Gökyüzü', desc: 'Ferah mavi gökyüzü ve yayla yeşili', swatch: 'linear-gradient(135deg, #bae6fd, #0284c7)' },
    { id: 'plain-cream', name: 'Sade Krem (Düz Renk)', desc: 'Temasız, sade ve sıcak düz krem ekran', swatch: '#fbf5e8' },
    { id: 'plain-white', name: 'Sade Beyaz (Temasız)', desc: 'Tamamen sade, dikkat dağıtmayan beyaz', swatch: '#ffffff' },
    { id: 'plain-sage', name: 'Sade Adaçayı (Düz Renk)', desc: 'Yumuşak düz yeşil arka plan', swatch: '#e6f4ea' },
    { id: 'plain-slate', name: 'Sade Koyu (Düz Renk)', desc: 'Sade koyu antrasit çalışma modu', swatch: '#0f172a' }
  ];

  const ACCENT_OPTIONS = [
    { id: 'default', name: 'Tema Varsayılanı', hex: '#ea580c' },
    { id: 'orange', name: 'Turuncu', hex: '#f97316' },
    { id: 'gold', name: 'Bal Sarısı', hex: '#f59e0b' },
    { id: 'chestnut', name: 'Kestane', hex: '#b45309' },
    { id: 'copper', name: 'Bakır', hex: '#c2410c' },
    { id: 'mustard', name: 'Hardal', hex: '#ca8a04' },
    { id: 'forest', name: 'Orman Yeşili', hex: '#16a34a' },
    { id: 'sage', name: 'Adaçayı', hex: '#4d7c0f' },
    { id: 'emerald', name: 'Zümrüt', hex: '#059669' },
    { id: 'teal', name: 'Turkuaz', hex: '#0d9488' },
    { id: 'ocean', name: 'Akdeniz Mavisi', hex: '#0284c7' },
    { id: 'navy', name: 'Kraliyet Mavisi', hex: '#1d4ed8' },
    { id: 'indigo', name: 'Gece İndigo', hex: '#4f46e5' },
    { id: 'lavender', name: 'Lavanta Moru', hex: '#9333ea' },
    { id: 'rose', name: 'Çiçek Pembesi', hex: '#e11d48' },
    { id: 'bordeaux', name: 'Bordo', hex: '#9f1239' },
    { id: 'crimson', name: 'Yakut Kırmızısı', hex: '#dc2626' },
    { id: 'graphite', name: 'Grafit Gri', hex: '#475569' }
  ];

  function parseTimeMinutes(hhmm, fallbackMin) {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return fallbackMin;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function computeCurrentDayPhase(settings) {
    const s = settings || {};
    if (s.dayNightCycleEnabled === false) return 'day';
    if (s.dayNightOverride && s.dayNightOverride !== 'auto') return s.dayNightOverride;
    const now = getSyncedNow();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const dayStart = parseTimeMinutes(s.dayStartHour, 8 * 60);
    const sunsetStart = parseTimeMinutes(s.sunsetStartHour, 16 * 60);
    const nightStart = parseTimeMinutes(s.nightStartHour, 19 * 60);
    if (curMin >= dayStart && curMin < sunsetStart) return 'day';
    if (curMin >= sunsetStart && curMin < nightStart) return 'sunset';
    return 'night';
  }

  function hexLuminance(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    const f = (c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
  }

  // Özel yazı renkleri zemine göre yetersiz kontrastlıysa (koyu zeminde koyu yazı vb.) yok say
  function readableCustomColor(hex, darkSurface) {
    const lum = hexLuminance(hex);
    if (lum == null) return '';
    if (darkSurface && lum < 0.45) return '';
    if (!darkSurface && lum > 0.30) return '';
    return hex;
  }

  function applyTheme() {
    const s = (state.data && state.data.settings) || {};
    const theme = s.theme || 'plain-cream';
    const accent = s.accentColor || 'default';
    const bees = s.beeDensity || 'normal';
    const sceneId = s.backdropScene || 'nature';
    const panelOpacity = s.panelOpacity != null ? Number(s.panelOpacity) : 0.95;
    const panelBlur = s.panelBlur != null ? Number(s.panelBlur) : 12;
    const textOpacity = s.textOpacity != null ? Number(s.textOpacity) : 1.0;
    const speedMult = Number(s.beeSpeedMultiplier || 1.0);
    const tickerSec = Number(s.tickerSpeedSec || 78);
    const phase = computeCurrentDayPhase(s);
    state.currentDayPhase = phase;

    const root = document.documentElement;
    const darkSurface = phase === 'night' || theme === 'plain-slate' || theme === 'night-apiary';
    root.setAttribute('data-surface', darkSurface ? 'dark' : 'light');
    if (theme === 'orange-honey') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);

    if (accent === 'default') root.removeAttribute('data-accent');
    else root.setAttribute('data-accent', accent);

    root.setAttribute('data-bees', bees);
    root.setAttribute('data-phase', phase);
    root.style.setProperty('--panel-opacity', String(Math.min(0.96, Math.max(0.15, panelOpacity))));
    root.style.setProperty('--panel-blur', `${Math.min(20, Math.max(0, panelBlur))}px`);
    root.style.setProperty('--text-opacity', String(Math.min(1.0, Math.max(0.55, textOpacity))));
    root.style.setProperty('--ticker-duration', `${Math.min(150, Math.max(30, tickerSec))}s`);
    root.style.setProperty('--app-font', s.fontFamily || '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif');
    const fw = Number(s.fontWeight || 500);
    root.style.setProperty('--app-font-weight', String(fw));
    root.style.setProperty('--app-heading-weight', String(Math.min(900, fw + 200)));
    if (s.logoBgColor) root.style.setProperty('--logo-bg-color', s.logoBgColor);
    else root.style.removeProperty('--logo-bg-color');
    const appFontPx = Math.min(20, Math.max(12, Number(s.fontSize || 14)));
    root.style.setProperty('--app-font-size', `${appFontPx}px`);
    root.style.setProperty('--font-scale', (appFontPx / 14).toFixed(3));
    const safeFontColor = readableCustomColor(s.fontColor, darkSurface);
    const safeAlertColor = readableCustomColor(s.alertColor, darkSurface);
    if (safeFontColor) root.style.setProperty('--custom-text-color', safeFontColor);
    else root.style.removeProperty('--custom-text-color');
    if (safeAlertColor) root.style.setProperty('--alert-text-color', safeAlertColor);
    else root.style.removeProperty('--alert-text-color');
    if (s.customBgColor) {
      root.style.setProperty('--custom-bg-color', s.customBgColor);
      document.body.classList.add('has-custom-bg');
    } else {
      root.style.removeProperty('--custom-bg-color');
      document.body.classList.remove('has-custom-bg');
    }
    if (s.customCardColor && /^#[0-9a-f]{6}$/i.test(s.customCardColor.trim())) {
      const hex = s.customCardColor.trim().slice(1);
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      root.style.setProperty('--surface-rgb', `${r}, ${g}, ${b}`);
    } else {
      root.style.removeProperty('--surface-rgb');
    }

    if (S && typeof S.renderSceneBackdrop === 'function') {
      S.renderSceneBackdrop(sceneId, { phase, themeId: theme, beeDensity: bees, speedMult });
    }
    if (S && typeof S.renderSidebarThemeDecor === 'function') {
      S.renderSidebarThemeDecor(theme, sceneId, bees, phase, speedMult);
    }
    if (S && typeof S.renderTopbarBees === 'function') {
      S.renderTopbarBees(phase, speedMult, sceneId);
    }

    const phaseBtn = document.getElementById('btnDayPhasePill');
    if (phaseBtn) {
      phaseBtn.textContent = phase === 'night' ? '🌙 Gece Modu' : phase === 'sunset' ? '🌅 Akşamüstü' : '☀️ Gündüz';
    }
    if (M && typeof M.setNightCricketsActive === 'function') {
      M.setNightCricketsActive(phase === 'night' && s.nightCricketsSound !== false && s.dayNightCycleEnabled !== false);
    }

    const logoBtn = document.getElementById('brandLogoBtn');
    if (logoBtn && S && Array.isArray(S.BRAND_LOGOS)) {
      const found = S.BRAND_LOGOS.find((l) => l.id === (s.brandLogo || 'bee')) || S.BRAND_LOGOS[0];
      logoBtn.innerHTML = found.html;
    }
  }

  function getHiveStoriesList(hive) {
    const count = Math.min(4, Math.max(1, Number(hive.stories || 1)));
    const list = [
      { key: 'broodBox', layoutProp: 'broodBoxLayout', countProp: 'broodBoxFrames', label: '1. Kat (Kuluçkalık)' }
    ];
    if (count >= 2) list.push({ key: 'super', layoutProp: 'superLayout', countProp: 'superFrames', label: '2. Kat (1. Ballık)' });
    if (count >= 3) list.push({ key: 'super2', layoutProp: 'super2Layout', countProp: 'super2Frames', label: '3. Kat (2. Ballık)' });
    if (count >= 4) list.push({ key: 'super3', layoutProp: 'super3Layout', countProp: 'super3Frames', label: '4. Kat (3. Ballık)' });
    return list;
  }

  function resizeLayoutArray(arr, cap) {
    const base = Array.isArray(arr) ? arr : [];
    if (base.length === cap) return base;
    if (base.length > cap) return base.slice(0, cap);
    return [...base, ...Array(cap - base.length).fill('bos')];
  }

  function resizeAllHiveLayouts(newCap) {
    state.data.hives.forEach((h) => {
      h.broodBoxLayout = resizeLayoutArray(h.broodBoxLayout, newCap);
      h.superLayout = resizeLayoutArray(h.superLayout, newCap);
      h.super2Layout = resizeLayoutArray(h.super2Layout, newCap);
      h.super3Layout = resizeLayoutArray(h.super3Layout, newCap);
      syncHiveCountsFromLayouts(h);
    });
  }

  function syncHiveCountsFromLayouts(hive) {
    const isOccupied = (t) => t && t !== 'bos';
    const cap = Number((state.data && state.data.settings && state.data.settings.hiveFrameCapacity) || 10);
    hive.broodBoxLayout = resizeLayoutArray(hive.broodBoxLayout, cap);
    hive.superLayout = resizeLayoutArray(hive.superLayout, cap);
    hive.super2Layout = resizeLayoutArray(hive.super2Layout, cap);
    hive.super3Layout = resizeLayoutArray(hive.super3Layout, cap);

    const activeStories = getHiveStoriesList(hive);
    const all = [];
    activeStories.forEach((st) => {
      const arr = hive[st.layoutProp];
      hive[st.countProp] = arr.filter(isOccupied).length;
      all.push(...arr);
    });
    if (Number(hive.stories || 1) < 2) hive.superFrames = 0;
    if (Number(hive.stories || 1) < 3) hive.super2Frames = 0;
    if (Number(hive.stories || 1) < 4) hive.super3Frames = 0;

    hive.broodCount = all.filter((t) => t === 'yavrulu' || t === 'yavrulu_polenli').length;
    hive.honeyPollenCount = all.filter((t) => t === 'balli' || t === 'polenli' || t === 'balli_polenli' || t === 'yavrulu_polenli').length;
  }

  function getHiveTotalFrames(hive) {
    return getHiveStoriesList(hive).reduce((sum, st) => sum + Number(hive[st.countProp] || 0), 0);
  }

  function showToast(msg, opts = {}) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('toast-update', Boolean(opts && opts.clickable));
    el.onclick = (opts && typeof opts.onClick === 'function') ? opts.onClick : null;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    const ms = Number((opts && opts.duration) || 2600);
    if (ms > 0) {
      showToast._timer = setTimeout(() => {
        el.classList.remove('show', 'toast-update');
        el.onclick = null;
      }, ms);
    }
  }

  function getDesktopCloudCfg() {
    const s = (state.data && state.data.settings) || {};
    return {
      supabaseUrl: s.supabaseUrl || CS.DEFAULT_SUPABASE_URL || '',
      supabaseAnonKey: s.supabaseAnonKey || CS.DEFAULT_SUPABASE_ANON_KEY || '',
      syncCode: s.cloudSyncCode || s.qrToken || ''
    };
  }

  let _cloudPushTimer = null;
  let _cloudPushPending = false;
  let _cloudPullInFlight = false;
  let _lastCloudUpdatedAt = '';

  function isDesktopLocationChanged(prevS, nextS) {
    const a = prevS || {};
    const b = nextS || {};
    return (
      a.customLocationLabel !== b.customLocationLabel ||
      a.city !== b.city ||
      a.district !== b.district ||
      Number(a.lat || 0) !== Number(b.lat || 0) ||
      Number(a.lon || 0) !== Number(b.lon || 0) ||
      a.realAltitudeMeters !== b.realAltitudeMeters ||
      (a.locationUpdatedAt || '') !== (b.locationUpdatedAt || '')
    );
  }

  async function saveLocalDesktopOnly() {
    if (window.apiaryBridge) {
      await window.apiaryBridge.saveData(state.data);
    } else {
      localStorage.setItem('aricilik_data', JSON.stringify(state.data));
    }
  }

  async function persistData() {
    await saveLocalDesktopOnly();
    const cfg = getDesktopCloudCfg();
    if (CS.isConfigured && CS.isConfigured(cfg) && CS.pushToSupabase) {
      _cloudPushPending = true;
      clearTimeout(_cloudPushTimer);
      _cloudPushTimer = setTimeout(async () => {
        try {
          const r = await CS.pushToSupabase(cfg, state.data);
          if (r && r.ok && r.pushedAt) _lastCloudUpdatedAt = r.pushedAt;
        } catch (_e) {
        } finally {
          _cloudPushPending = false;
        }
      }, 600);
    }
  }

  async function pullCloudSyncIfNewer({ silent = true } = {}) {
    if (_cloudPushPending || _cloudPullInFlight) return false;
    const cfg = getDesktopCloudCfg();
    if (!CS.isConfigured || !CS.isConfigured(cfg) || !CS.pullFromSupabase) return false;
    _cloudPullInFlight = true;
    try {
      const r = await CS.pullFromSupabase(cfg);
      if (!r || !r.ok) return false;
      if (r.empty || !r.data || typeof r.data !== 'object') {
        if (Array.isArray(state.data && state.data.hives) && state.data.hives.length > 0 && CS.pushToSupabase) {
          const pr = await CS.pushToSupabase(cfg, state.data);
          if (pr && pr.ok && pr.pushedAt) _lastCloudUpdatedAt = pr.pushedAt;
        }
        return false;
      }
      if (_cloudPushPending) return false;
      const remoteHives = Array.isArray(r.data.hives) ? r.data.hives : [];
      const localHives = Array.isArray(state.data && state.data.hives) ? state.data.hives : [];
      if (remoteHives.length === 0 && localHives.length > 0) {
        if (CS.pushToSupabase) {
          const pr = await CS.pushToSupabase(cfg, state.data);
          if (pr && pr.ok && pr.pushedAt) _lastCloudUpdatedAt = pr.pushedAt;
        }
        return false;
      }
      const remoteTs = r.updatedAt || '';
      const prevS = (state.data && state.data.settings) || {};
      const nextS = (r.data && r.data.settings) || {};
      const locChanged = isDesktopLocationChanged(prevS, nextS);
      const remoteLocNewer = Boolean(
        nextS.locationUpdatedAt &&
        (!prevS.locationUpdatedAt || Date.parse(nextS.locationUpdatedAt) > Date.parse(prevS.locationUpdatedAt))
      );
      if (!remoteLocNewer && remoteTs && _lastCloudUpdatedAt) {
        const rMs = Date.parse(remoteTs);
        const lMs = Date.parse(_lastCloudUpdatedAt);
        if (!Number.isNaN(rMs) && !Number.isNaN(lMs) ? rMs <= lMs : remoteTs <= _lastCloudUpdatedAt) {
          return false;
        }
      }
      if (remoteTs) _lastCloudUpdatedAt = remoteTs;

      const changed = JSON.stringify(state.data) !== JSON.stringify(r.data);
      if (!changed) return false;

      state.data = r.data;
      await saveLocalDesktopOnly();
      render();
      if (locChanged) {
        syncWeatherFromInternet(true);
        showToast('☁️ Telefondan güncel konum senkronize edildi.');
      } else if (!silent) {
        showToast('☁️ Güncel veriler buluttan alındı!');
      }
      return true;
    } catch (_e) {
      return false;
    } finally {
      _cloudPullInFlight = false;
    }
  }

  function evaluateWeather() {
    const t = Number(state.weatherTemp);
    const wind = state.weatherWind;
    const rain = state.weatherRain;

    if (rain === 'var') {
      return {
        cls: 'danger',
        openVerdict: '⛔ Kovan Açılmaz',
        feedVerdict: 'Akşamüstü yağmur dinerse sadece kek/kapalı yemlik',
        detail: 'Yağışlı havada kovan açmak yavruları üşütür, arıları aşırı hırçınlaştırır ve yağmacılık riskini artırır.'
      };
    }
    if (t < 12) {
      return {
        cls: 'danger',
        openVerdict: '❄️ Kovan Kesinlikle Açılmaz',
        feedVerdict: 'Sıvı Şurup YOK (Çok acilse 10 sn katı arı keki)',
        detail: `${t}°C sıcaklıkta arılar salkım düzenindedir. Kuluçkalık açılırsa ısı kaçar ve yavru üşümesi yaşanır.`
      };
    }
    if (t < 15 || wind === 'siddetli') {
      return {
        cls: 'info',
        openVerdict: '⚠️ Sadece Acil Kısa Kontrol (1–2 dk)',
        feedVerdict: 'Şurup önerilmez, gerekirse katı kek veya çok az ılık şurup',
        detail: 'Serin veya şiddetli rüzgarlı havada kovanı uzun süre açık tutmayın; sadece üstten stok/durum kontrolü yapın.'
      };
    }
    return {
      cls: 'success',
      openVerdict: '✅ Kovan Açmak İçin Uygun Hava',
      feedVerdict: 'Mevsim uygunsa akşamüstü şurup verilebilir',
      detail: `${t}°C ve uygun hava koşulları genel muayene, çıta düzenleme, oğul memesi kontrolü ve kat işlemleri için idealdir.`
    };
  }

  function getSmartAlerts() {
    const alerts = [];
    const currentMonth = new Date().getMonth();
    const plan = getMonthlyPlan(currentMonth);
    const s = (state.data && state.data.settings) || {};
    const region = K.REGIONS[s.region] || K.REGIONS.marmara;
    const interval = Number(s.inspectionIntervalDays || 10);
    const locLabel = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || region.name;

    alerts.push({
      type: plan.feedingType === 'danger' ? 'danger' : plan.feedingType === 'warning' ? 'info' : 'success',
      title: `${K.MONTH_NAMES[currentMonth]} Dönemi (${locLabel} · ${region.name}): ${plan.phase}`,
      text: `Besleme: ${plan.feedingStatus}. ${plan.feedingDetail}`
    });

    if (FL && typeof FL.computeFlowerTimeline === 'function') {
      const flSummary = FL.computeFlowerTimeline(s, null, state.climateShiftDays || 0);
      const altTxt = s.realAltitudeMeters != null ? `${s.realAltitudeMeters} m rakım` : (K.ALTITUDES[s.altitude] ? K.ALTITUDES[s.altitude].name : '');
      if (flSummary.active && flSummary.active.length > 0) {
        alerts.push({
          type: 'success',
          title: `🌸 ${locLabel} Flora Uyarısı: ${flSummary.overallDetail} (${flSummary.overallStatus})`,
          text: `${altTxt ? altTxt + ' — ' : ''}Aktif çiçeklenme sürüyor; bal kalitesi için şurup beslemesini durdurup ballık/kat doluluğunu kontrol edin.`
        });
      } else if (flSummary.nextFlower) {
        alerts.push({
          type: 'info',
          title: `📍 ${locLabel} Konum & Flora Bilgisi${altTxt ? ` (${altTxt})` : ''}`,
          text: `Şu an aktif nektar akımı yok. En yakın çiçeklenme: ${flSummary.nextFlower.name} (${flSummary.nextFlower.dStart} gün sonra). ${s.realAltitudeMeters >= 1000 ? 'Yüksek rakım nedeniyle gece soğuklarına karşı daraltma ve stok kontrolünü sıkı tutun.' : ''}`
        });
      }
    }

    const activeHives = state.data.hives.filter((h) => h.status === 'Aktif');
    const adjustedIdx = getAdjustedPlanIndex(currentMonth);
    let actionCount = 0;

    activeHives.forEach((hive) => {
      const total = getHiveTotalFrames(hive);
      const daysSince = daysBetween(hive.lastInspection);

      if (hive.stories === 1 && hive.broodBoxFrames >= 8 && adjustedIdx >= 2 && adjustedIdx <= 5) {
        actionCount += 1;
        alerts.push({
          type: 'amber',
          title: `${hive.name}: 2. Kat (Ballık) Zamanı`,
          text: `${hive.name} tek katlı ve ${hive.broodBoxFrames} arılı çıtaya ulaşmış. Sıkışmayı ve oğulu önlemek için 2. katı verebilirsiniz.`
        });
      }

      if (hive.stories >= 2 && adjustedIdx >= 8 && adjustedIdx <= 11) {
        actionCount += 1;
        alerts.push({
          type: 'danger',
          title: `${hive.name}: Kışlatma — 2. Kat İndirme Kontrolü`,
          text: `Sonbahar/kış dönemindeyiz. ${hive.name} hâlâ ${hive.stories} katlı. Kış öncesi arı mevcuduna göre üst katı indirip sıkıştırma yapmayı kontrol edin.`
        });
      }

      if (adjustedIdx >= 3 && adjustedIdx <= 5 && total >= 8) {
        actionCount += 1;
        alerts.push({
          type: 'amber',
          title: `${hive.name}: Oğul & Çıta Kontrolü`,
          text: `${total} arılı çıtalı güçlü kolonide haftalık oğul memesi kontrolü veya yapay bölme planlaması önerilir.`
        });
      }

      if (daysSince >= interval && adjustedIdx >= 2 && adjustedIdx <= 9) {
        actionCount += 1;
        alerts.push({
          type: 'info',
          title: `${hive.name}: Kontrol Zamanı Geldi (${daysSince} gün geçti)`,
          text: `Ayarlı kontrol aralığınız (${interval} gün) doldu. Uygun sıcak bir günde kovan muayenesi yapabilirsiniz.`
        });
      }

      const currentYear = new Date().getFullYear();
      if (Number(hive.queenYear) && currentYear - Number(hive.queenYear) >= 2) {
        actionCount += 1;
        alerts.push({
          type: 'info',
          title: `${hive.name}: Ana Arı ${currentYear - Number(hive.queenYear)} Yaşında (${hive.queenYear})`,
          text: `2 yaşını dolduran ana arılarda yumurta verimi düşüp oğul eğilimi artabilir. Sezon içinde genç ana arı ile yenileme planlayabilirsiniz.`
        });
      }

      const hiveInsps = (state.data.inspections || [])
        .filter((i) => i.hiveId === hive.id)
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      const latestSwarmInsp = hiveInsps.find((i) => i.swarmCells);
      if (latestSwarmInsp && latestSwarmInsp.date) {
        const dSwarm = daysBetween(latestSwarmInsp.date);
        if (dSwarm >= 0 && dSwarm <= 10) {
          actionCount += 1;
          const remain = Math.max(0, 7 - dSwarm);
          alerts.push({
            type: 'danger',
            title: `🚨 ${hive.name}: Oğul Yüksüğü Sonrası Tekrar Oğul Tehlikesi (${dSwarm} gün geçti)`,
            text: `Yüksükler temizlense bile arılar 3 günlük larvadan 5–8 günde yeni yüksük kapatıp ${remain > 0 ? `yaklaşık ${remain} gün içinde` : 'her an'} oğula çıkabilir! Kovanı kontrol edin veya yapay bölme yapın.`
          });
        }
      } else if (Number(hive.swarmScore || 2) >= 4) {
        actionCount += 1;
        alerts.push({
          type: 'amber',
          title: `⚠️ ${hive.name}: Yüksek Oğul Eğilimi (${hive.swarmScore}/5)`,
          text: `Bu kovan yüksek oğul eğilimli işaretlenmiş. Bahar/yaz döneminde haftalık yüksük kontrolü ve gerekirse genç ana ile bölme önerilir.`
        });
      }
    });

    if (adjustedIdx >= 7 && adjustedIdx <= 9) {
      const recentVarroa = (state.data.varroaLogs || []).some((v) => daysBetween(v.date) <= 60);
      if (!recentVarroa) {
        actionCount += 1;
        alerts.push({
          type: 'danger',
          title: 'Sonbahar Varroa Mücadelesi Hatırlatması',
          text: 'Son 60 günde kayıtlı Varroa uygulaması görünmüyor. Kış arıları sağlıklı doğsun diye hasat sonrası mücadeleyi ihmal etmeyin.'
        });
      }
    }

    if (E && typeof E.computeBiologicalReminders === 'function') {
      const bioReminders = E.computeBiologicalReminders(state.data, state.weatherDaily);
      bioReminders.forEach((br) => {
        actionCount += 1;
        alerts.push(br);
      });
    }

    const seenAlertTitles = new Set();
    const uniqueAlerts = alerts.filter((a) => {
      const key = String((a && a.title) || '').trim();
      if (!key || seenAlertTitles.has(key)) return false;
      seenAlertTitles.add(key);
      return true;
    });

    return { alerts: uniqueAlerts, actionCount };
  }

  function openModal(title, htmlContent) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = htmlContent;
    document.getElementById('modalBackdrop').classList.add('open');
  }

  function closeModal() {
    document.getElementById('modalBackdrop').classList.remove('open');
  }

  function renderFrameSlots(layoutArr, hiveId, boxKey, capacity, interactive = true) {
    const cap = Number(capacity || 10);
    const arr = Array.isArray(layoutArr) ? layoutArr : [];
    let html = `<div class="frames-bar" style="--frame-cols:${cap};">`;
    for (let i = 0; i < cap; i++) {
      const typeId = arr[i] || 'bos';
      const meta = FRAME_TYPES.find((f) => f.id === typeId) || FRAME_TYPES[FRAME_TYPES.length - 1];
      const fKey = `${hiveId}:${boxKey}:${i}`;
      const isLifted = state.selectedFrameKey === fKey;
      const attrs = interactive
        ? `data-cycle-frame="${escapeHtml(fKey)}" title="${i + 1}. Çıta — ${meta.label} (Değiştirmek için tıklayın)"`
        : `title="${i + 1}. Çıta — ${meta.label}"`;
      html += `
        <div class="frame-slot ${escapeHtml(typeId)} ${isLifted ? 'lifted' : ''}" ${attrs}>
          <span>${i + 1}</span>
          <span class="frame-mini-tag">${escapeHtml(meta.short)}</span>
          ${interactive && isLifted ? `<button type="button" class="frame-unlift-ico" data-unlift-frames="1" title="Çıtayı İndir">⬇️</button>` : ''}
        </div>
      `;
    }
    html += '</div>';
    return html;
  }

  // Açılır-kapanır (details) bölümler her zaman KAPALI başlar; yalnızca kullanıcı tıklayınca açılır.
  // Aynı sekmede yeniden çizimde (render) kullanıcının açtıkları korunur, sekme değişince sıfırlanır.
  function applyDetailsState(main) {
    if (!main) return;
    if (state._detailsTab !== state.activeTab) {
      state._detailsTab = state.activeTab;
      state._openDetails = {};
    }
    const open = state._openDetails || (state._openDetails = {});
    const list = Array.from(main.querySelectorAll('details'));
    list.forEach((d, idx) => {
      d.removeAttribute('open');
      if (open[idx]) d.setAttribute('open', '');
    });
    list.forEach((d, idx) => {
      d.addEventListener('toggle', () => {
        if (d.open) {
          open[idx] = true;
          const grp = d.getAttribute('data-accordion');
          if (grp) {
            list.forEach((o, oi) => {
              if (o !== d && o.getAttribute('data-accordion') === grp && o.open) {
                o.removeAttribute('open');
                delete open[oi];
              }
            });
          }
        } else {
          delete open[idx];
        }
      });
    });
  }

  function renderWeatherWidget(opts) {
    return F.renderWeatherAndDailyCareWidget(state, evaluateWeather, false, opts || {});
  }

  // Sekme (tab) çubuğu yardımcısı: group, [{id,label}], aktif id
  function renderSubTabBar(group, tabs, activeId) {
    return `<div class="sub-tabs" role="tablist">${tabs.map((t) => `<button type="button" role="tab" class="sub-tab ${t.id === activeId ? 'active' : ''}" data-subtab-group="${group}" data-subtab="${t.id}">${t.label}</button>`).join('')}</div>`;
  }

  function getSubTab(group, def) {
    state.subTabs = state.subTabs || {};
    return state.subTabs[group] || def;
  }

  // --- Görünümler ---
  function computeHiveHealthScore(hive) {
    return CG.computeHiveHealthScore ? CG.computeHiveHealthScore(state, hive, getHiveTotalFrames) : 75;
  }

  function getFloraStatusParts() {
    const s = (state.data && state.data.settings) || {};
    const locTxt = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || 'Silivri, İstanbul';
    const todayD = (state.weatherDaily || [])[0] || null;
    const tempC = Math.round(Number(state.weatherTemp ?? (todayD && todayD.tempMax) ?? 12));
    const windKmh = Math.round(Number(state.weatherWindKmh ?? (todayD && todayD.windMaxKmh) ?? 6));
    const precipMm = Number(state.weatherPrecipMm ?? (state.weatherRain === 'var' ? 1.0 : 0));
    const nightLow = todayD && todayD.tempMin != null ? Math.round(Number(todayD.tempMin)) : Math.round(tempC - 3);
    const codeMeta = FL.weatherCodeToMeta ? FL.weatherCodeToMeta(state.weatherCode || (todayD && todayD.weatherCode) || 0) : { desc: state.weatherDesc || 'Açık', icon: '☀️' };
    const descTxt = state.weatherDesc || codeMeta.desc;
    const bee = FL.evaluateBeeActivity
      ? FL.evaluateBeeActivity({ tempC, windKmh, precipMm, hour: new Date().getHours(), desc: descTxt })
      : { label: 'dinleniyor', tone: 'muted', reason: '' };
    const flora = FL.computeFlowerTimeline
      ? FL.computeFlowerTimeline(s, null, state.climateShiftDays || 0)
      : { overallStatus: 'açmadı', overallDetail: 'Takvim hazır', overallTone: 'muted', items: [] };
    const hourly = Array.isArray(state.weatherHourly) ? state.weatherHourly : [];
    const nextDays = (Array.isArray(state.weatherDaily) ? state.weatherDaily : []).slice(1, 6);

    const heroHtml = `
      <div class="wx-hero-card">
        <div class="wx-hero-top">
          <div>
            <div style="font-size:12px; opacity:0.92; font-weight:700; margin-bottom:2px;">📍 ${escapeHtml(locTxt)}${s.realAltitudeMeters != null ? ` · ⛰️ ${escapeHtml(s.realAltitudeMeters)} m` : ''}</div>
            <div class="wx-temp">${tempC}°C</div>
            <div class="wx-desc">${escapeHtml(descTxt)}</div>
          </div>
          <div class="wx-ico">${codeMeta.icon}</div>
        </div>
        <div class="wx-meta">
          <div>🌧️ Yağmur<strong>${precipMm >= 0.5 ? `${precipMm.toFixed(1)} mm` : 'yok'}</strong></div>
          <div>💨 Rüzgar<strong>${windKmh} km/s</strong></div>
          <div>🌙 Gece<strong>${nightLow}°C</strong></div>
        </div>
      </div>`;
    const pairHtml = `
      <div class="status-pair">
        <div class="status-tile ${escapeHtml(bee.tone)}">
          <div class="st-ico">🐝</div>
          <div class="st-lbl">Arılar</div>
          <div class="st-val">${escapeHtml(bee.label)}</div>
          <div class="st-sub">${escapeHtml(bee.reason)}</div>
        </div>
        <div class="status-tile clickable ${escapeHtml(flora.overallTone || 'muted')}" data-open-flora="1" title="Bölgesel çiçek takvimini aç">
          <div class="st-ico">🌸</div>
          <div class="st-lbl">Çiçekler</div>
          <div class="st-val">${escapeHtml(flora.overallStatus)}</div>
          <div class="st-sub">${escapeHtml(flora.overallDetail)} →</div>
        </div>
      </div>`;
    const hourlyHtml = hourly.length > 0 ? `
      <div class="hour-strip">
        ${hourly.slice(0, 14).map((h, idx) => {
          const hm = FL.weatherCodeToMeta ? FL.weatherCodeToMeta(h.weatherCode) : { icon: '🌤️' };
          const lbl = idx === 0 ? 'Şimdi' : String(h.time || '').slice(11, 16);
          return `
            <div class="hour-pill ${idx === 0 ? 'now' : ''}">
              <span>${escapeHtml(lbl)}</span>
              <span class="hi">${hm.icon}</span>
              <span class="ht">${Math.round(Number(h.temp || 0))}°</span>
            </div>
          `;
        }).join('')}
      </div>` : '';
    const daysHtml = nextDays.length > 0 ? `
      <div class="card" style="margin-bottom:12px;">
        <div class="card-header" style="margin-bottom:6px;">
          <h3 class="card-title">📅 Sonraki Günler — Arı & Çiçek Tahmini</h3>
          <button type="button" class="btn btn-sm" data-open-flora="1">🌸 Tüm Çiçek Takvimi</button>
        </div>
        ${nextDays.map((day) => {
          const ev = FL.evaluateDayForecast ? FL.evaluateDayForecast(day, s, state.climateShiftDays || 0) : null;
          if (!ev) return '';
          return `
            <details class="day-forecast-item">
              <summary>
                <span>${escapeHtml(ev.dayShort)}</span>
                <span style="font-size:18px; text-align:center;">${ev.icon}</span>
                <span>${ev.tempMin}°–${ev.tempMax}°</span>
                <span class="day-col-st ${escapeHtml(ev.bee.tone)}">🐝 ${escapeHtml(ev.bee.short)}</span>
                <span class="day-col-st muted">🌸 ${escapeHtml(ev.floraStatus)}</span>
                <span style="text-align:right; color:var(--text-muted);">▾</span>
              </summary>
              <div class="day-detail">
                <strong>${escapeHtml(ev.desc)}</strong> · Yağış: ${ev.precipMm} mm · Rüzgar: ${ev.windMaxKmh} km/s — ${escapeHtml(ev.explanation)}
              </div>
            </details>
          `;
        }).join('')}
      </div>` : '';
    return { heroHtml, pairHtml, hourlyHtml, daysHtml };
  }

  function getActiveFloraListCopy() {
    const s = (state.data && state.data.settings) || {};
    const prof = FL.resolveFloraProfile ? FL.resolveFloraProfile(s) : { label: 'Yerel Flora', flowers: [] };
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

  function openFlowerEditModal(flowerId = '') {
    const copy = getActiveFloraListCopy();
    const existing = flowerId ? copy.flowers.find((f) => f.id === flowerId) : null;
    const isEdit = Boolean(existing);
    const val = existing || { icon: '🌸', name: '', start: '04-01', peak: '04-20', end: '05-10', nectar: 'Orta', pollen: 'Orta', note: '' };
    const levels = ['Düşük', 'Az', 'Orta', 'Yüksek', 'Çok yüksek'];
    openModal(isEdit ? `✏️ Çiçeği Düzenle: ${val.name}` : '➕ Yeni Çiçek / Bitki Ekle', `
      <form id="flowerEditForm" style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:grid; grid-template-columns:80px 1fr; gap:8px;">
          <label class="field-label">Simge
            <input type="text" name="icon" value="${escapeHtml(val.icon)}" maxlength="6" style="width:100%; padding:7px; border-radius:8px; border:1px solid var(--border); text-align:center; font-size:18px;" />
          </label>
          <label class="field-label">Çiçek / Bitki Adı
            <input type="text" name="name" value="${escapeHtml(val.name)}" placeholder="Örn: Kekik, Kestane, Çam Balı..." required style="width:100%; padding:7px 10px; border-radius:8px; border:1px solid var(--border);" />
          </label>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
          <label class="field-label">Başlar (AA-GG)
            <input type="text" name="start" value="${escapeHtml(val.start)}" placeholder="04-01" pattern="\\d{2}-\\d{2}" required style="width:100%; padding:7px 8px; border-radius:8px; border:1px solid var(--border);" />
          </label>
          <label class="field-label">Zirve (AA-GG)
            <input type="text" name="peak" value="${escapeHtml(val.peak)}" placeholder="04-20" pattern="\\d{2}-\\d{2}" required style="width:100%; padding:7px 8px; border-radius:8px; border:1px solid var(--border);" />
          </label>
          <label class="field-label">Biter (AA-GG)
            <input type="text" name="end" value="${escapeHtml(val.end)}" placeholder="05-10" pattern="\\d{2}-\\d{2}" required style="width:100%; padding:7px 8px; border-radius:8px; border:1px solid var(--border);" />
          </label>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <label class="field-label">Nektar Verimi
            <select name="nectar" style="width:100%; padding:7px 8px; border-radius:8px; border:1px solid var(--border);">
              ${levels.map((lv) => `<option value="${lv}" ${val.nectar === lv ? 'selected' : ''}>${lv}</option>`).join('')}
            </select>
          </label>
          <label class="field-label">Polen Verimi
            <select name="pollen" style="width:100%; padding:7px 8px; border-radius:8px; border:1px solid var(--border);">
              ${levels.map((lv) => `<option value="${lv}" ${val.pollen === lv ? 'selected' : ''}>${lv}</option>`).join('')}
            </select>
          </label>
        </div>
        <label class="field-label">Kısa Arıcılık Notu
          <input type="text" name="note" value="${escapeHtml(val.note)}" placeholder="Örn: Bu dönemde teşvik şurubu kesilir." style="width:100%; padding:7px 10px; border-radius:8px; border:1px solid var(--border);" />
        </label>
        <div style="font-size:11.5px; color:var(--text-muted);">Tarih biçimi <strong>AA-GG</strong> şeklindedir (ör. 15 Nisan için <code>04-15</code>, 28 Haziran için <code>06-28</code>).</div>
        <div style="display:flex; gap:8px; justify-content:flex-end; margin-top:4px;">
          <button type="button" class="btn" id="btnCancelFlowerEdit">İptal</button>
          <button type="submit" class="btn btn-primary">💾 ${isEdit ? 'Güncelle' : 'Listeye Ekle'}</button>
        </div>
      </form>
    `);
    const cancelBtn = document.getElementById('btnCancelFlowerEdit');
    if (cancelBtn) cancelBtn.onclick = closeModal;
    const form = document.getElementById('flowerEditForm');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const sanitized = FL.sanitizeFlowerItem({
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
        if (!sanitized) {
          showToast('Geçerli bir çiçek adı girin.');
          return;
        }
        const nextFlowers = isEdit
          ? copy.flowers.map((f) => (f.id === existing.id ? sanitized : f))
          : [...copy.flowers, sanitized];
        nextFlowers.sort((a, b) => a.start.localeCompare(b.start));
        const s = state.data.settings;
        const locLabel = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || copy.label;
        s.customFlora = {
          profileLabel: (s.customFlora && s.customFlora.profileLabel) || locLabel,
          source: 'manual',
          locationKey: `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase(),
          updatedAt: new Date().toISOString(),
          flowers: nextFlowers
        };
        await persistData();
        closeModal();
        render();
        showToast(isEdit ? `"${sanitized.name}" güncellendi.` : `"${sanitized.name}" listenize eklendi.`);
      };
    }
  }

  async function researchRegionalFlora(silent = false) {
    if (!window.apiaryBridge || !window.apiaryBridge.researchFlora) {
      if (!silent) showToast('Bu sürümde yapay zeka flora araştırması desteklenmiyor.');
      return false;
    }
    if (state.floraResearchLoading) return false;
    const s = (state.data && state.data.settings) || {};
    const locLabel = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || 'Bursa';
    state.floraResearchLoading = true;
    render();
    if (!silent) showToast(`🤖 "${locLabel}" için yerel çiçekler araştırılıyor...`);
    try {
      const res = await window.apiaryBridge.researchFlora({
        city: s.city || '',
        district: s.district || '',
        label: s.customLocationLabel || '',
        altitudeMeters: s.realAltitudeMeters != null ? Number(s.realAltitudeMeters) : null,
        lat: s.lat != null ? Number(s.lat) : null,
        lon: s.lon != null ? Number(s.lon) : null
      });
      if (res && res.ok && Array.isArray(res.flowers) && res.flowers.length > 0) {
        s.customFlora = {
          profileLabel: res.profileLabel || locLabel,
          source: 'ai',
          locationKey: `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase(),
          updatedAt: new Date().toISOString(),
          flowers: res.flowers
        };
        await persistData();
        if (!silent) showToast(`✅ "${res.profileLabel}" için ${res.flowers.length} yerel çiçek güncellendi!`);
        return true;
      }
      if (!silent) showToast((res && res.error) || 'Çiçek araştırması tamamlanamadı.');
      return false;
    } catch (err) {
      if (!silent) showToast('Araştırma hatası: ' + (err.message || err));
      return false;
    } finally {
      state.floraResearchLoading = false;
      render();
    }
  }

  function renderFloraTab() {
    const s = (state.data && state.data.settings) || {};
    const locTxt = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || 'Silivri, İstanbul';
    const altTxt = s.realAltitudeMeters != null ? ` · ⛰️ ${s.realAltitudeMeters} m` : '';
    const shiftDays = Number(state.climateShiftDays || 0);
    const flora = FL.computeFlowerTimeline
      ? FL.computeFlowerTimeline(s, null, shiftDays)
      : { profileLabel: 'Marmara', isCustom: false, customSource: 'default', altShift: 0, climateShiftDays: 0, items: [] };
    const weekStrip = FL.computeWeeklyFlowStrip
      ? FL.computeWeeklyFlowStrip(state.weatherDaily || [], s, shiftDays)
      : [];
    const todayD = (state.weatherDaily || [])[0] || null;
    const tempC = Math.round(Number(state.weatherTemp ?? (todayD && todayD.tempMax) ?? 12));
    const windKmh = Math.round(Number(state.weatherWindKmh ?? (todayD && todayD.windMaxKmh) ?? 6));
    const precipMm = Number(state.weatherPrecipMm ?? (state.weatherRain === 'var' ? 1.0 : 0));
    const actions = FL.getTodayActionItems
      ? FL.getTodayActionItems({ tempC, windKmh, precipMm, monthIdx: new Date().getMonth(), floraSummary: flora, locLabel: locTxt })
      : [];
    const fmtDm = FL.formatDayMonthTr || ((iso) => iso || '—');
    const nextFl = flora.nextFlower;
    const weekNoFlowMsg = nextFl
      ? `Bu hafta aktif nektar akışı yok. En yakın çiçeklenme: ${nextFl.name} (${nextFl.dStart} gün sonra).`
      : 'Bu hafta aktif nektar akışı görünmüyor (çiçeklenme dönemi dışı).';
    const diffBadgeCls = shiftDays > 0 ? '' : shiftDays < 0 ? 'early' : 'same';
    const diffBadgeTxt = shiftDays > 0 ? `${shiftDays} gün geç` : shiftDays < 0 ? `${Math.abs(shiftDays)} gün erken` : 'Geçen yılla aynı';
    const srcBadge = flora.isCustom
      ? (flora.customSource === 'ai'
          ? '<span class="flora-src-badge">🤖 Yapay Zeka Listesi</span>'
          : '<span class="flora-src-badge manual">✏️ Özel Liste</span>')
      : '<span class="flora-src-badge manual">📋 Bölge Şablonu</span>';

    const fParts = getFloraStatusParts();
    return `
      <div class="flora-top-row">
        <div class="flora-top-hero">${fParts.heroHtml}</div>
        <div class="flora-top-hours">
          <div class="flora-top-hours-title">🕒 Saatlik Hava Durumu</div>
          ${fParts.hourlyHtml || '<div style="font-size:12.5px; color:var(--text-muted); padding:8px 2px;">Saatlik veri için "Hava Güncelle"ye tıklayın.</div>'}
        </div>
      </div>
      ${fParts.daysHtml}

      <div class="card" style="margin-bottom:12px;">
        <div class="card-header" style="flex-wrap:wrap; gap:8px;">
          <div>
            <h3 class="card-title">🌸 Bölgesel Çiçeklenme Takvimi (${escapeHtml(flora.profileLabel)}) ${srcBadge}</h3>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">📍 ${escapeHtml(locTxt)}${escapeHtml(altTxt)}${flora.isCustom ? ' · Tarihler listenize göre özel' : ` · Rakım kayması: ${flora.altShift >= 0 ? '+' : ''}${flora.altShift} gün`}</div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <button type="button" class="btn btn-sm btn-primary" id="btnResearchFloraAi" ${state.floraResearchLoading ? 'disabled' : ''}>${state.floraResearchLoading ? '🤖 Araştırılıyor...' : '🤖 AI ile Araştır'}</button>
            <button type="button" class="btn btn-sm" id="btnAddCustomFlower">+ Çiçek Ekle</button>
            ${flora.isCustom ? '<button type="button" class="btn btn-sm" id="btnResetFloraDefault" title="Bölge varsayılan listesine dön">↺ Varsayılan</button>' : ''}
            <button type="button" class="btn btn-sm" id="btnRefreshFloraWeather">🔄 Hava Güncelle</button>
          </div>
        </div>
        <div class="flora-grid" style="margin-top:10px; margin-bottom:0;">
          ${flora.items.map((fl) => `
            <div class="flora-card">
              <div class="flora-top">
                <div class="flora-name">${fl.icon} ${escapeHtml(fl.name)}</div>
                <span class="flora-pill ${escapeHtml(fl.state)}">${escapeHtml(fl.badgeText)}</span>
              </div>
              <div class="flora-nec">
                <span>Çiçek nektarı</span>
                <span>${escapeHtml(fl.nectarStatus)}</span>
              </div>
              <div class="flora-bar"><i style="width:${fl.progressPct}%;"></i></div>
              <div class="flora-dates">
                <div>Başlar<strong>${escapeHtml(fmtDm(fl.startIso))}</strong></div>
                <span>→</span>
                <div class="peak-col">Zirve<strong>${escapeHtml(fmtDm(fl.peakIso))} ★</strong></div>
                <span>→</span>
                <div>Biter<strong>${escapeHtml(fmtDm(fl.endIso))}</strong></div>
              </div>
              <div style="margin-top:8px; font-size:11.5px; color:var(--text-muted);">${escapeHtml(fl.note)}</div>
              <div class="flora-card-actions">
                <button type="button" class="btn btn-sm" data-edit-flower="${escapeHtml(fl.id)}">✏️ Düzenle</button>
                <button type="button" class="btn btn-sm btn-danger" data-del-flower="${escapeHtml(fl.id)}">🗑️</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="grid-2" style="align-items:start; gap:12px;">
        <div class="card">
          <h3 class="card-title">📈 Bu Hafta Akım</h3>
          <p style="font-size:12px; color:var(--text-muted); margin:4px 0 0;">Günlük hava tahmini ve çiçeklenme durumuna göre nektar akışı</p>
          ${weekStrip.length === 0
            ? '<div class="alert-box info" style="margin:10px 0 0;"><p>Hava tahmini henüz alınmadı. Üstteki "Hava Güncelle" düğmesine tıklayın.</p></div>'
            : `<div class="wk-flow">
            ${weekStrip.map((w) => `
              <div class="wk-pill ${w.isToday ? 'today' : ''}" title="${escapeHtml(w.hint || '')}">
                <span>${escapeHtml(w.dayShort)}</span>
                <span class="wki">${w.icon}</span>
                <span>${escapeHtml(w.label)}</span>
                ${w.temp != null ? `<span class="wk-temp">${w.temp}°</span>` : ''}
              </div>
            `).join('')}
          </div>
          ${weekStrip.every((w) => w.noFlow) ? `<div class="alert-box info" style="margin:10px 0 0;"><p>${escapeHtml(weekNoFlowMsg)}</p></div>` : ''}`}
          <div style="margin-top:14px;">
            <strong style="font-size:13px;">🐝 Bugün Ne Yapayım?</strong>
            <ul class="clean-list" style="margin-top:6px;">
              ${actions.map((it) => `<li>${it.icon} ${escapeHtml(it.text)}</li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="card">
          <h3 class="card-title">📊 Geçen Yılla Fark</h3>
          <p style="font-size:12px; color:var(--text-muted); margin:4px 0 8px;">${escapeHtml(state.climateShiftSource ? `Open-Meteo Arşiv (Mar–May ort): ${state.climateShiftSource}` : 'Open-Meteo arşiv verisi için "Canlı Güncelle"ye tıklayın.')}</p>
          ${flora.items.slice(0, 6).map((fl) => `
            <div class="diff-row">
              <div>
                <div style="font-size:13.5px; font-weight:800; color:var(--heading);">${fl.icon} ${escapeHtml(fl.name)} zirve</div>
                <div style="font-size:11.5px; color:var(--text-muted);">${fl.prevYear}: ${escapeHtml(fmtDm(fl.prevPeakIso))} → ${fl.curYear}: ${escapeHtml(fmtDm(fl.curPeakCompareIso))}</div>
              </div>
              <span class="diff-badge ${diffBadgeCls}">${escapeHtml(diffBadgeTxt)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderDashboard() {
    const hives = state.data.hives;
    const activeHives = hives.filter((h) => h.status === 'Aktif');
    const twoStoryCount = activeHives.filter((h) => Number(h.stories) >= 2).length;
    const totalFrames = activeHives.reduce((sum, h) => sum + getHiveTotalFrames(h), 0);
    const totalHoneyKg = state.data.harvests.reduce((sum, item) => sum + Number(item.kg || 0), 0);

    const currentMonth = new Date().getMonth();
    const plan = getMonthlyPlan(currentMonth);
    const { alerts, actionCount } = getSmartAlerts();
    const interval = Number(state.data.settings.inspectionIntervalDays || 10);

    const totalStories = activeHives.reduce((s, h) => s + Number(h.stories || 1), 0);
    const pendingTasks = (state.data.tasks || []).filter((t) => !t.done);

    return `
      <div class="grid-4">
        <div class="card kpi-card">
          <span class="kpi-label">Aktif Kovan & Kat</span>
          <span class="kpi-value">${activeHives.length} Kovan</span>
          <span class="kpi-sub">${twoStoryCount} adet 2 katlı · Toplam ${totalStories} kat</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Toplam Arılı Çıta</span>
          <span class="kpi-value">${totalFrames}</span>
          <span class="kpi-sub">${totalStories} katta ort. ${(totalFrames / Math.max(1, totalStories)).toFixed(1)} çıta/kat</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Bekleyen Görev / Uyarı</span>
          <span class="kpi-value">${actionCount + pendingTasks.length}</span>
          <span class="kpi-sub">${escapeHtml(plan.feedingStatus)}</span>
        </div>
        <div class="card kpi-card">
          <span class="kpi-label">Kayıtlı Bal Hasadı</span>
          <span class="kpi-value">${totalHoneyKg.toFixed(1)} kg</span>
          <span class="kpi-sub">${state.data.harvests.length} hasat kaydı</span>
        </div>
      </div>

      ${(() => { const fp = getFloraStatusParts(); return `<div class="wx-dash-pair">${fp.pairHtml}</div>`; })()}

      <div class="grid-2" style="align-items:start; gap:10px;">
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${getFloraStatusParts().heroHtml}
          ${renderWeatherWidget({ dashboard: true })}
          <details class="card">
            <summary class="card-header" style="cursor:pointer; list-style:none;">
              <h3 class="card-title">🔔 Bugün / Bu Ay Ne Yapmalıyım?</h3>
              <span class="badge badge-amber">${escapeHtml(K.MONTH_NAMES[currentMonth])} · Aç/Kapat</span>
            </summary>
            <div style="margin-top:8px;">
              ${alerts.map((a) => `
                <div class="alert-box ${a.type === 'amber' ? '' : escapeHtml(a.type)}">
                  <h4>${escapeHtml(a.title)}</h4>
                  <p>${escapeHtml(a.text)}</p>
                </div>
              `).join('')}
              <div style="margin-top:10px;">
                <strong>Bu Ayın Öncelikli İşleri:</strong>
                <ul class="clean-list" style="margin-top:6px;">
                  ${plan.tasks.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
                </ul>
              </div>
            </div>
          </details>
          ${(() => {
            const scores = activeHives.map((h) => ({ h, score: computeHiveHealthScore(h) }));
            const weak = scores.filter((x) => x.score < 60);
            const avgScore = scores.length > 0 ? Math.round(scores.reduce((s, x) => s + x.score, 0) / scores.length) : 0;
            return `
              <details class="card">
                <summary class="card-header" style="cursor:pointer; list-style:none;">
                  <h3 class="card-title">🏅 Koloni Sağlık & Kışlama Puanı</h3>
                  <div style="display:flex; gap:6px; align-items:center;">
                    <span class="badge ${avgScore >= 75 ? 'badge-green' : 'badge-amber'}">Ort: ${avgScore}/100</span>
                    <button type="button" class="btn btn-sm btn-primary" id="btnOpenHealthEvalModal">🤖 Soru-Cevap Analiz</button>
                  </div>
                </summary>
                <p style="font-size:12px; color:var(--text-muted); margin:6px 0;">
                  <strong>Nasıl Hesaplanır?</strong> Baz 75 puan + Çıta gücü (+15 / -15) + Ana arı yaşı (+5 / -10) + Bal/Polen stoğu (+5) - Hastalık/Varroa bayrağı (-25).
                </p>
                ${weak.length === 0
                  ? '<div class="alert-box success" style="margin:0;"><h4>Tüm Aktif Kovanlar Güçlü</h4><p>Şu an zayıf veya birleştirme gerektiren koloni görünmüyor.</p></div>'
                  : `<div class="alert-box danger" style="margin:0;"><h4>⚠️ Takviye / Birleştirme Önerilen Kovanlar (${weak.length})</h4><p>${weak.map((w) => `${escapeHtml(w.h.name)} (${w.score}/100)`).join(', ')} — Yavrulu çıta takviyesi veya güçlü kovanla birleştirme değerlendirin.</p></div>`}
              </details>
            `;
          })()}
        </div>

        <div style="display:flex; flex-direction:column; gap:10px;">
          <details class="card">
            <summary class="card-header" style="cursor:pointer; list-style:none;">
              <h3 class="card-title">✅ Arılık Yapılacaklar Listesi</h3>
              <span class="badge badge-amber">${pendingTasks.length} bekliyor</span>
            </summary>
            <form id="quickTaskForm" style="display:flex; gap:8px; margin:8px 0 8px;">
              <input type="text" id="quickTaskInput" placeholder="Yeni görev ekle (ör. Ana ızgarası koy, 2. kat kontrolü)..." style="flex:1; padding:7px 10px; border-radius:8px; border:1px solid #e6be8a; background:#fff;" required />
              <button type="submit" class="btn btn-primary btn-sm">+ Ekle</button>
            </form>
            ${(state.data.tasks || []).length === 0 ? '<p style="margin:0; font-size:13px; color:var(--text-muted);">Henüz görev eklenmemiş.</p>' : `
              <div style="max-height:145px; overflow-y:auto;">
                ${(state.data.tasks || []).map((t) => `
                  <div class="timeline-row" style="${t.done ? 'opacity:0.65; background:#f0fdf4;' : ''}">
                    <label style="display:flex; align-items:center; gap:8px; cursor:pointer; flex:1;">
                      <input type="checkbox" data-toggle-task="${escapeHtml(t.id)}" ${t.done ? 'checked' : ''} />
                      <span style="${t.done ? 'text-decoration:line-through;' : ''}">${escapeHtml(t.title)}</span>
                    </label>
                    <button class="btn btn-sm btn-danger" data-del-task="${escapeHtml(t.id)}">✕</button>
                  </div>
                `).join('')}
              </div>
            `}
          </details>

          <div class="card">
            <div class="card-header" style="margin-bottom:6px;">
              <h3 class="card-title">🪵 Kovanlarımın Hızlı Durumu (${hives.length} Kovan)</h3>
            </div>
            <div class="hive-quick-list">
              ${hives.map((h) => {
                const total = getHiveTotalFrames(h);
                const daysSince = daysBetween(h.lastInspection);
                const due = daysSince >= interval;
                const hs = computeHiveHealthScore(h);
                const cls = hs >= 75 ? 'badge-green' : hs >= 55 ? 'badge-amber' : 'badge-red';
                return `
                  <div class="hive-quick-row">
                    <strong class="hq-name">${escapeHtml(h.name)}</strong>
                    <span class="badge badge-amber">${h.stories} Kat</span>
                    <span class="badge badge-green">${total} Çıta</span>
                    <span class="badge ${cls}" title="Koloni gücü">Güç %${hs}</span>
                    <span class="hq-status ${due ? 'due' : ''}">${due ? '⚠️ Kontrol zamanı' : `${daysSince} gün önce`}</span>
                    <button type="button" class="btn btn-sm" data-goto="hives">Çıtaları Düzenle →</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          ${(() => {
            const fins = state.data.finances || [];
            const totalInc = fins.filter((f) => f.kind === 'Gelir' || f.type === 'income').reduce((s, f) => s + Number(f.amount || 0), 0);
            const totalExp = fins.filter((f) => f.kind === 'Gider' || f.type === 'expense').reduce((s, f) => s + Number(f.amount || 0), 0);
            const net = totalInc - totalExp;
            const perHive = activeHives.length > 0 ? net / activeHives.length : 0;
            return `
              <details class="card">
                <summary class="card-header" style="cursor:pointer; list-style:none;">
                  <h3 class="card-title">💰 Kovan Başına Kâr–Zarar & PDF Rapor</h3>
                  <button type="button" class="btn btn-sm btn-primary" id="btnPrintApiaryReport">🖨️ Yazdırılabilir PDF Raporu</button>
                </summary>
                <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin:8px 0;">
                  <div class="hive-box-visual" style="margin:0; padding:8px; text-align:center;"><div style="font-size:11px; color:var(--text-muted);">Toplam Gelir</div><strong style="color:#15803d;">${totalInc.toFixed(0)} ₺</strong></div>
                  <div class="hive-box-visual" style="margin:0; padding:8px; text-align:center;"><div style="font-size:11px; color:var(--text-muted);">Toplam Gider</div><strong style="color:#b91c1c;">${totalExp.toFixed(0)} ₺</strong></div>
                  <div class="hive-box-visual" style="margin:0; padding:8px; text-align:center;"><div style="font-size:11px; color:var(--text-muted);">Kovan Başına Net</div><strong>${perHive >= 0 ? '+' : ''}${perHive.toFixed(0)} ₺</strong></div>
                </div>
                <div style="font-size:12px; color:var(--text-muted);">Toplam Net Durum: <strong>${net >= 0 ? '+' : ''}${net.toFixed(0)} ₺</strong> (${activeHives.length} aktif kovan üzerinden)</div>
              </details>
            `;
          })()}
        </div>
      </div>
    `;
  }

  function renderHives() {
    const cap = state.data.settings.hiveFrameCapacity || 10;
    const hives = state.data.hives;
    const interval = Number(state.data.settings.inspectionIntervalDays || 10);
    const recentInspections = [...state.data.inspections].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    return `
      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="stepper-bar" style="margin-bottom:12px;">
          <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
            <div class="stepper-pill">
              <span>Kovan Sayısı:</span>
              <button class="counter-btn" id="btnDecHiveCount" title="Son kovanı çıkar">-</button>
              <strong style="min-width:58px; text-align:center;">${hives.length} Kovan</strong>
              <button class="counter-btn" id="btnIncHiveCount" title="Yeni kovan ekle">+</button>
            </div>
            <div class="stepper-pill">
              <span>Kat Çıta Kapasitesi:</span>
              <button class="counter-btn" id="btnDecCap">-</button>
              <strong style="min-width:52px; text-align:center;">${cap} Çıta</strong>
              <button class="counter-btn" id="btnIncCap">+</button>
            </div>
            <button class="btn btn-sm" id="btnBulkConfigure">⚙️ Toplu Kovan/Kat/Çıta Ayarla</button>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn" id="btnTransferCheck">🔄 Malzeme Aktarım Kontrolü</button>
            <button class="btn" id="btnBatchQrHives">📷 Toplu QR Etiketler</button>
            <button class="btn" id="btnPrintHives">🖨️ Yazdır</button>
            <button class="btn btn-green" id="btnPdfHives">📄 PDF Rapor Kaydet</button>
            <button class="btn btn-primary" id="btnHivesAdd">+ Yeni Kovan / Bölme</button>
          </div>
        </div>
        <div>
          <strong style="font-size:12px;">Çıtaya Tıklayarak Tür Seçin:</strong>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:4px; font-size:11px; color:var(--text-muted); align-items:center;">
          <span><span class="queen-dot" style="background:#eab308;"></span>YAV=Yavrulu</span>
          <span><span class="queen-dot" style="background:linear-gradient(90deg,#facc15,#fb923c);"></span>Y/P=Yavru/Polen</span>
          <span><span class="queen-dot" style="background:#d97706;"></span>BAL=Ballı</span>
          <span><span class="queen-dot" style="background:#ea580c;"></span>POL=Polenli</span>
          <span><span class="queen-dot" style="background:#9333ea;"></span>B/P=Bal/Polen</span>
          <span><span class="queen-dot" style="background:#16a34a;"></span>TEM=Temel Petek</span>
          <span><span class="queen-dot" style="background:#94a3b8;"></span>BOŞ=Boş</span>
        </div>
      </div>

      <div class="hives-fixed-grid">
        ${hives.map((h) => {
          const q = getQueenColor(h.queenYear);
          const total = getHiveTotalFrames(h);
          const daysSince = daysBetween(h.lastInspection);
          const due = daysSince >= interval;
          return `
            <div class="card hive-fixed-card">
              <div class="card-header">
                <div>
                  <h3 class="card-title">${escapeHtml(h.name)}</h3>
                  ${h.title ? `<div style="font-size:12.5px; font-weight:700; color:var(--accent-strong);">${escapeHtml(h.title)}</div>` : ''}
                  <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">
                    ${escapeHtml(h.race)} · Güç: <strong>${escapeHtml(h.strength)}</strong> · Mizaç: ${escapeHtml(h.temperament)}
                  </div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  ${h.healthFlag === 'red' ? '<span class="badge flag-badge-red">🚩 Tedavi / Karantina</span>' : h.healthFlag === 'orange' ? '<span class="badge flag-badge-orange">🟧 Riskli / Gözlem</span>' : ''}
                  <span class="badge ${due ? 'badge-red' : 'badge-green'}">${due ? `⚠️ ${daysSince} gün (Kontrol Et!)` : `${daysSince === 0 ? 'Bugün kontrol edildi ✓' : `${daysSince} gün önce ✓`}`}</span>
                  <span class="badge badge-amber">${h.stories} Katlı · ${total} Çıta</span>
                </div>
              </div>

              <div style="display:flex; flex-wrap:wrap; gap:12px; font-size:12.5px; margin-bottom:10px;">
                <span><span class="queen-dot" style="background:${q.hex};"></span><strong>Ana Arı:</strong> ${escapeHtml(h.queenYear)} (${q.name})</span>
                <span><strong>Yavrulu:</strong> ${h.broodCount} çıta (Kapalı: ${Number(h.sealedBroodFrames || 0)} / Açık: ${Number(h.openBroodFrames || 0)})</span>
                <span><strong>Ballı/Polenli:</strong> ${h.honeyPollenCount} çıta</span>
                <span><strong>Uçuş Deliği:</strong> ${escapeHtml(h.entranceState || 'Tam Açık')}</span>
                <span><strong>Ana Izgarası:</strong> ${h.queenExcluder ? 'Takılı ✓' : 'Yok'}</span>
                <span><strong>Son Kontrol:</strong> ${formatDateTr(h.lastInspection)}</span>
              </div>

              <div class="hive-box-visual">
                <div class="hive-cabinet">
                  ${getHiveStoriesList(h).slice().reverse().map((st) => `
                    <div class="story-row">
                      <div class="story-label">
                        <span>${escapeHtml(st.label)} — Çıtaya tıkla</span>
                        <div class="counter-group">
                          <button class="counter-btn" data-frame-adj="${escapeHtml(h.id)}:${escapeHtml(st.key)}:-1">-</button>
                          <span>${Number(h[st.countProp] || 0)} / ${cap}</span>
                          <button class="counter-btn" data-frame-adj="${escapeHtml(h.id)}:${escapeHtml(st.key)}:1">+</button>
                        </div>
                      </div>
                      ${renderFrameSlots(h[st.layoutProp], h.id, st.key, cap, true)}
                    </div>
                  `).join('')}
                  <div class="hive-cabinet-entrance" title="Uçuş Deliği (Arı Giriş/Çıkış Kapağı) — Durum: ${escapeHtml(h.entranceState || 'Tam Açık')}"></div>
                </div>
              </div>

              <p style="font-size:13px; color:var(--text-muted); margin:10px 0 12px;">
                ${escapeHtml(h.notes || 'Not eklenmemiş.')}
              </p>

              <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                <div class="stepper-pill" style="padding:3px 8px;">
                  <span>Kat:</span>
                  <button class="counter-btn" data-story-adj="${escapeHtml(h.id)}:-1" title="Kat azalt">-</button>
                  <span>${h.stories} Kat</span>
                  <button class="counter-btn" data-story-adj="${escapeHtml(h.id)}:1" title="Kat artır">+</button>
                </div>
                <button class="btn btn-sm btn-primary" data-inspect-hive="${escapeHtml(h.id)}">+ Muayene Ekle</button>
                <button class="btn btn-sm" data-open-health="${escapeHtml(h.id)}">🪪 Karne</button>
                <button class="btn btn-sm" data-open-qr="${escapeHtml(h.id)}">📷 QR/NFC</button>
                <button class="btn btn-sm" data-toggle-excluder="${escapeHtml(h.id)}">${h.queenExcluder ? 'Izgarayı Kaldır' : 'Ana Izgarası Tak'}</button>
                <button class="btn btn-sm" data-cycle-entrance="${escapeHtml(h.id)}">Uçuş Deliği: ${escapeHtml(h.entranceState || 'Tam Açık')}</button>
                <button class="btn btn-sm" data-edit-hive="${escapeHtml(h.id)}">Düzenle</button>
                <button class="btn btn-sm btn-danger" data-delete-hive="${escapeHtml(h.id)}">Sil</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      ${E && typeof E.renderFrameArrangementGuide === 'function' ? E.renderFrameArrangementGuide() : ''}
      ${E && typeof E.renderScoringTable === 'function' ? E.renderScoringTable(state) : ''}

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📋 Kovan Muayene Geçmişi</h3>
          <button class="btn btn-sm btn-primary" id="btnAddInspectionInline">+ Yeni Muayene Kaydı</button>
        </div>
        ${recentInspections.length === 0 ? '<p>Henüz muayene kaydı bulunmuyor.</p>' : `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Kovan</th>
                  <th>Ana / Yumurta</th>
                  <th>Oğul Memesi</th>
                  <th>Stok</th>
                  <th>Hastalık Belirtisi</th>
                  <th>İşlem & Notlar</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${recentInspections.map((insp) => {
                  const hive = hives.find((x) => x.id === insp.hiveId);
                  return `
                    <tr>
                      <td>${formatDateTr(insp.date)}</td>
                      <td><strong>${escapeHtml(hive ? hive.name : 'Silinmiş Kovan')}</strong></td>
                      <td>${insp.queenSeen ? 'Ana ✓' : 'Ana ?'} / ${insp.freshEggs ? 'Yumurta ✓' : 'Yok'}</td>
                      <td>${insp.swarmCells ? '<span class="badge badge-red">Var!</span>' : '<span class="badge badge-green">Yok</span>'}</td>
                      <td>${escapeHtml(insp.foodStock)}</td>
                      <td>${escapeHtml(insp.diseaseSign)}</td>
                      <td><strong>${escapeHtml(insp.actionTaken)}</strong><br><span style="color:var(--text-muted)">${escapeHtml(insp.notes)}</span></td>
                      <td><button class="btn btn-sm btn-danger" data-del-inspection="${escapeHtml(insp.id)}">Sil</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  function getDesktopDismissedSet() {
    return AC.getDesktopDismissedSet ? AC.getDesktopDismissedSet(state.data) : new Set();
  }

  function todayIso() {
    return getTodayIso();
  }

  function addDaysIso(iso, days) {
    return U.addDaysIso ? U.addDaysIso(iso, days) : addDaysToIso(iso, days);
  }

  function syncAutoCalendarAndCleanup() {
    return AC.syncAutoCalendarAndCleanup ? AC.syncAutoCalendarAndCleanup(state.data, state.weatherDaily) : false;
  }

  function getActiveDesktopAlerts() {
    return AC.getActiveDesktopAlerts ? AC.getActiveDesktopAlerts(state, E) : [];
  }

  function renderAlertsTab() {
    return AC.renderAlertsTab ? AC.renderAlertsTab(state, E) : '';
  }

  function renderCalendar() {
    const currentMonth = new Date().getMonth();
    const sLoc = state.data.settings || {};
    const region = K.REGIONS[sLoc.region] || K.REGIONS.marmara;
    const alt = K.ALTITUDES[sLoc.altitude] || K.ALTITUDES.orta;
    const plan = getMonthlyPlan(state.selectedMonth);
    const floraProf = FL && typeof FL.resolveFloraProfile === 'function' ? FL.resolveFloraProfile(sLoc) : null;
    const floraSummaryTxt = floraProf && Array.isArray(floraProf.flowers) && floraProf.flowers.length > 0
      ? floraProf.flowers.map((f) => `${f.icon || '🌸'} ${f.name} (${f.start.slice(0, 2)}. ay)`).join(', ')
      : region.flora;

    const calYear = state.calendarYear || new Date().getFullYear();
    return `
      <div class="cal-top-grid">
        <div style="min-width:0;">
      <div class="card card-soft" style="margin-bottom:10px; padding:10px 14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <strong>Seçili Konum:</strong> ${escapeHtml(sLoc.city || 'İstanbul')} / ${escapeHtml(sLoc.district || 'Silivri')} (${escapeHtml(region.name)}) · <strong>Rakım:</strong> ${sLoc.realAltitudeMeters != null ? `${sLoc.realAltitudeMeters} m` : escapeHtml(alt.name)}
            <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">
              <strong>Bölge Florası (${escapeHtml((floraProf && floraProf.label) || region.name)}):</strong> ${escapeHtml(floraSummaryTxt)}
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm" id="btnCalChangeRegion">✏️ Bölgeyi Değiştir</button>
            <button type="button" class="btn btn-sm btn-primary" id="btnCalAutoLocate">📍 Gerçek Otomatik Konum</button>
            <button type="button" class="btn btn-sm btn-green" id="btnCalUpdateByLoc">🌐 Konuma Göre Takvimi Güncelle</button>
          </div>
        </div>
      </div>

      <div class="month-tabs">
        ${K.MONTH_NAMES.map((name, idx) => `
          <button class="month-pill ${idx === state.selectedMonth ? 'active' : ''} ${idx === currentMonth ? 'current' : ''}" data-month="${idx}">
            ${escapeHtml(name)} ${idx === currentMonth ? '•' : ''}
          </button>
        `).join('')}
      </div>

      <details class="card" style="padding:10px 14px; margin-bottom:10px;">
        <summary class="card-header" style="cursor:pointer; list-style:none; margin-bottom:0;">
          <div>
            <h3 class="card-title">${escapeHtml(K.MONTH_NAMES[state.selectedMonth])} — ${escapeHtml(plan.phase)} (Detayları Aç/Kapat)</h3>
            <span style="font-size:12px; color:var(--text-muted);">Bölge ve rakıma göre uyarlanmış aylık rehber</span>
          </div>
          <span class="badge ${plan.feedingType === 'danger' ? 'badge-red' : plan.feedingType === 'warning' ? 'badge-amber' : 'badge-green'}">
            ${escapeHtml(plan.feedingStatus)}
          </span>
        </summary>

        <div class="grid-2" style="margin-top:10px; margin-bottom:10px;">
          <div class="alert-box ${plan.feedingType === 'danger' ? 'danger' : plan.feedingType === 'info' ? 'info' : ''}">
            <h4>🍯 Besleme Durumu</h4>
            <p>${escapeHtml(plan.feedingDetail)}</p>
          </div>
          <div class="alert-box">
            <h4>🌿 Oğul & Bal Akımı</h4>
            <p><strong>Oğul Riski:</strong> ${escapeHtml(plan.swarmRisk)}<br><strong>Bal/Polen Akımı:</strong> ${escapeHtml(plan.honeyFlow)}</p>
          </div>
          <div class="alert-box info">
            <h4>🪵 Kat & Çıta Yönetimi</h4>
            <p>${escapeHtml(plan.superAdvice)}</p>
          </div>
          <div class="alert-box success">
            <h4>🩺 Sağlık & Varroa Odağı</h4>
            <p>${escapeHtml(plan.healthFocus)}</p>
          </div>
        </div>

        <h4 style="margin:8px 0;">Bu Ay Yapılacak İşler:</h4>
        <ul class="clean-list">
          ${plan.tasks.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
      </details>
        </div>
        ${E && typeof E.renderCalendarYearNotesHtml === 'function' ? E.renderCalendarYearNotesHtml(state.data, calYear) : ''}
      </div>

      ${E && typeof E.renderMonthlyDailyCalendarHtml === 'function'
        ? E.renderMonthlyDailyCalendarHtml(state.data, calYear, typeof state.dailyCalendarMonth === 'number' ? state.dailyCalendarMonth : state.selectedMonth, getMonthlyPlan, getAdjustedPlanIndex)
        : ''}
    `;
  }

  function renderFeeding() {
    const activeCount = Math.max(1, state.data.hives.filter((h) => h.status === 'Aktif').length);
    const feedings = [...state.data.feedings].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    return `
      <div class="alert-box danger" style="margin-bottom:16px;">
        <h4>⛔ Altın Kural: Şurup Ne Zaman Kesilmeli?</h4>
        <p>Ana bal akımı başlamadan <strong>en az 15–20 gün önce</strong> ve kovanlara <strong>2. kat (ballık)</strong> konulmadan hemen önce şeker şurubu kesinlikle durdurulmalıdır. Kışın soğuklarda ise sıvı şurup verilmez; yalnızca acil durumda katı arı keki kullanılır.</p>
      </div>

      <div class="feeding-weather-stack">
        ${renderWeatherWidget({ hideForecastStrip: true })}
        ${E && typeof E.render7DayPlannerCard === 'function' ? E.render7DayPlannerCard(state.weatherDaily, (state.data.settings && (state.data.settings.customLocationLabel || [state.data.settings.district, state.data.settings.city].filter(Boolean).join(', '))) || '') : ''}
      </div>

      <div class="grid-3">
        ${K.FEEDING_METHODS.map((m) => `
          <div class="card">
            <h3 class="card-title" style="margin-bottom:8px;">${escapeHtml(m.title)}</h3>
            <p style="font-size:13px; margin:0 0 6px;"><strong>Oran:</strong> ${escapeHtml(m.ratio)}</p>
            <p style="font-size:13px; margin:0 0 6px;"><strong>Ne Zaman Verilir:</strong> ${escapeHtml(m.when)}</p>
            <p style="font-size:13px; margin:0 0 6px;"><strong>Ne Zaman Kesilir:</strong> ${escapeHtml(m.stopWhen)}</p>
            <p style="font-size:13px; margin:0 0 8px;"><strong>Hazırlama:</strong> ${escapeHtml(m.how)}</p>
            <span class="badge badge-red" style="white-space:normal; line-height:1.3;">${escapeHtml(m.warning)}</span>
          </div>
        `).join('')}
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🧮 Pratik Şurup Ölçü Hesaplayıcısı</h3>
          </div>
          <div class="form-grid">
            <div class="field">
              <label>Beslenecek Kovan Sayısı</label>
              <input type="number" id="calcHives" min="1" max="500" value="${activeCount}" />
            </div>
            <div class="field">
              <label>Besleme Türü</label>
              <select id="calcRatio">
                <option value="1:1">İlkbahar Teşvik (1:1 — 1 Şeker : 1 Su)</option>
                <option value="2:1">Sonbahar Kışlık Stok (2:1 — 2 Şeker : 1 Su)</option>
              </select>
            </div>
            <div class="field">
              <label>Kovan Başı Şurup Miktarı (Litre)</label>
              <input type="number" id="calcPerHive" min="0.1" max="10" step="0.1" value="0.5" />
            </div>
          </div>
          <div class="alert-box success" id="calcResult" style="margin-top:8px;"></div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📒 Besleme Kayıt Defteri</h3>
            <button class="btn btn-sm btn-primary" id="btnFeedAdd">+ Besleme Ekle</button>
          </div>
          ${feedings.length === 0 ? '<p>Henüz besleme kaydı yok.</p>' : `
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Tarih</th><th>Kovan</th><th>Tür</th><th>Miktar</th><th></th></tr>
                </thead>
                <tbody>
                  ${feedings.map((f) => {
                    const hive = state.data.hives.find((h) => h.id === f.hiveId);
                    return `
                      <tr>
                        <td>${formatDateTr(f.date)}</td>
                        <td>${escapeHtml(hive ? hive.name : 'Tüm/Genel')}</td>
                        <td>${escapeHtml(f.type)}</td>
                        <td>${escapeHtml(f.amount)}</td>
                        <td><button class="btn btn-sm btn-danger" data-del-feeding="${escapeHtml(f.id)}">Sil</button></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function renderQueenTimelineCalculator() {
    const start = state.queenCalcDate || getTodayIso();
    const stage = state.queenCalcStage || 'egg';
    const dayOffset = stage === 'egg' ? 0 : stage === 'larva' ? 4 : 9;
    const capDate = addDaysToIso(start, 8 - dayOffset);
    const emergeDate = addDaysToIso(start, 16 - dayOffset);
    const mateStart = addDaysToIso(start, 21 - dayOffset);
    const mateEnd = addDaysToIso(start, 26 - dayOffset);
    const firstEggDate = addDaysToIso(start, 29 - dayOffset);

    return `
      <div class="card card-soft" style="margin-bottom:18px;">
        <div class="card-header">
          <h3 class="card-title">👑 Ana Arı Yetiştirme & Bölme Takvim Hesaplayıcısı (16 Gün Kuralı)</h3>
          <span class="badge badge-amber">Kritik Günleri Otomatik Hesaplar</span>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>Başlangıç Tarihi (Bölme / Meme Görülen Gün)</label>
            <input type="date" id="queenCalcDateInput" value="${escapeHtml(start)}" />
          </div>
          <div class="field">
            <label>Başlangıç Aşaması</label>
            <select id="queenCalcStageInput">
              <option value="egg" ${stage === 'egg' ? 'selected' : ''}>Günlük Taze Yumurta (0–1. gün)</option>
              <option value="larva" ${stage === 'larva' ? 'selected' : ''}>Genç Larva / Açık Yüksük (~4. gün)</option>
              <option value="cell" ${stage === 'cell' ? 'selected' : ''}>Kapalı Ana Memesi (~9. gün)</option>
            </select>
          </div>
        </div>
        <div class="grid-4" style="margin-bottom:10px;">
          <div class="alert-box" style="margin:0;">
            <h4>1. Meme Kapanması</h4>
            <p><strong>${formatDateTr(capDate)}</strong><br>Bu tarihten sonra kovanı sarsmayın.</p>
          </div>
          <div class="alert-box info" style="margin:0;">
            <h4>2. Ana Arı Çıkışı (16. Gün)</h4>
            <p><strong>${formatDateTr(emergeDate)}</strong><br>Genç bakire ana gözden çıkar.</p>
          </div>
          <div class="alert-box" style="margin:0;">
            <h4>3. Çiftleşme Uçuşu</h4>
            <p><strong>${formatDateTr(mateStart)} – ${formatDateTr(mateEnd)}</strong><br>Kovan önünde beklemeyin, açmayın.</p>
          </div>
          <div class="alert-box success" style="margin:0;">
            <h4>4. İlk Yumurta Kontrolü</h4>
            <p><strong>${formatDateTr(firstEggDate)}</strong><br>Günlük tek yumurta görülünce başarı kesinleşir.</p>
          </div>
        </div>
        <p style="margin:0 0 12px; font-size:12.5px; color:var(--text-muted);">
          <strong>İpucu (3-5-8 Kuralı):</strong> 3 gün yumurta + 5 gün larva = 8. günde meme kapanır; 16. günde ana arı çıkar; 21–26. günlerde çiftleşme uçuşu yapar ve ~29. günde yumurtaya başlar.
        </p>

        <form id="queenEventLogForm" style="display:flex; gap:8px; flex-wrap:wrap; align-items:flex-end; padding-top:10px; border-top:1px solid var(--border);">
          <div class="field" style="margin:0; min-width:160px;">
            <label>Kovana Otomatik Bildirim Kur</label>
            <select name="hiveId">
              ${(state.data.hives || []).map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin:0; min-width:170px;">
            <label>Tespit / İşlem</label>
            <select name="eventType">
              <option value="Kovan bölündü">Kovan bölündü</option>
              <option value="Ana memesi görüldü">Ana memesi görüldü</option>
              <option value="Larva transferi yapıldı">Larva transferi yapıldı</option>
            </select>
          </div>
          <div class="field" style="margin:0;">
            <label>Tarih</label>
            <input type="date" name="date" value="${escapeHtml(start)}" required />
          </div>
          <div class="field" style="margin:0;">
            <label>Aşama</label>
            <select name="stage">
              <option value="egg">Günlük Yumurta</option>
              <option value="larva">Açık Yüksük / Larva (~4. gün)</option>
              <option value="cell">Kapalı Ana Memesi (~9. gün)</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">🔔 3-5-8 Takibini Başlat</button>
        </form>
        ${(state.data.queenEvents || []).length > 0 ? `
          <div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--border);">
            <strong style="font-size:12.5px;">📋 Aktif 3-5-8 Takipleri (${state.data.queenEvents.length})</strong>
            <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
              ${state.data.queenEvents.map((qe) => {
                const h = (state.data.hives || []).find((x) => x.id === qe.hiveId);
                const off = qe.stage === 'larva' ? 4 : qe.stage === 'cell' ? 9 : 0;
                const em = addDaysIso(qe.date, 16 - off);
                const eg = addDaysIso(qe.date, 29 - off);
                return `
                  <div class="timeline-row" style="padding:7px 10px;">
                    <div style="font-size:12.5px;">
                      <strong>${escapeHtml(h ? h.name : 'Kovan')}</strong> · ${escapeHtml(qe.eventType)} (${formatDateTr(qe.date)})
                      <div style="font-size:11.5px; color:var(--text-muted);">👑 Ana Çıkışı: <b>${formatDateTr(em)}</b> · 🥚 Yumurta Kontrolü: <b>${formatDateTr(eg)}</b></div>
                    </div>
                    <button type="button" class="btn btn-sm btn-danger" data-del-queen-event="${escapeHtml(qe.id)}">Sil</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderSwarm() {
    const sg = K.SWARM_GUIDE;
    const activeHives = state.data.hives.filter((h) => h.status === 'Aktif');
    return `
      <div class="alert-box" style="margin-bottom:16px;">
        <h4>🪵 Koloni Çoğaltma, Bölme Önericisi & Soy Ağacı Yönetimi</h4>
        <p>Güçlü kolonilerde oğul riskini önlemenin en verimli yolu zamanında yapay bölme yapıp ana üretim zincirini (Soy Ağacı) kayıt altına almaktır.</p>
      </div>

      ${E && typeof E.renderSplitRecommenderAndLineage === 'function' ? E.renderSplitRecommenderAndLineage(state, { getHiveTotalFrames }) : ''}

      ${renderSubTabBar('swarm', [
        { id: 'queen', label: '👑 Ana Arı Yetiştirme & Takvim Hesaplayıcı' },
        { id: 'split', label: '🌱 Yapay Bölme & Çoğaltma Planlayıcı' }
      ], getSubTab('swarm', 'queen'))}

      <div class="sub-tab-panel ${getSubTab('swarm', 'queen') === 'queen' ? 'active' : ''}" data-subtab-panel-group="swarm" data-subtab-panel="queen">
        ${renderQueenTimelineCalculator()}
      </div>

      <div class="sub-tab-panel ${getSubTab('swarm', 'queen') === 'split' ? 'active' : ''}" data-subtab-panel-group="swarm" data-subtab-panel="split">
      <div class="card card-soft" style="margin-bottom:18px;">
        <div class="card-header">
          <h3 class="card-title">🌱 Yapay Bölme / Kovan Çoğaltma Planlayıcısı</h3>
          <span class="badge badge-amber">Soy Ağacına Otomatik İşlenir</span>
        </div>
        ${activeHives.length === 0 ? '<p>Bölme yapmak için en az 1 aktif kovan bulunmalıdır.</p>' : `
          <form id="splitForm">
            <div class="split-form-grid">
              <div class="field">
                <label>Kaynak Kovan (Yavru & Ana Kaynağı)</label>
                <select name="sourceHiveId" id="splitSourceSelect">
                  ${activeHives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)} (${getHiveTotalFrames(h)} çıta)${h.healthFlag && h.healthFlag !== 'none' ? ' [BAYRAKLI!]' : ''}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>Ana Memesi Besleyen Kovan (Opsiyonel)</label>
                <select name="rearingHiveId">
                  <option value="">Aynı Kovan (Doğal / Kendi İçinde)</option>
                  ${activeHives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>Yeni Bölme Kovan Adı</label>
                <input type="text" name="newHiveName" value="Kovan #${state.data.hives.length + 1} (Bölme)" required />
              </div>
              <div class="field">
                <label>Alınacak Yavrulu Çıta</label>
                <input type="number" name="takeBrood" id="splitBroodInput" min="1" max="5" value="2" />
              </div>
              <div class="field">
                <label>Alınacak Ballı/Polenli Çıta</label>
                <input type="number" name="takeFood" id="splitFoodInput" min="1" max="3" value="1" />
              </div>
              <div class="field">
                <label>Ana Arı Yöntemi</label>
                <select name="queenMethod" id="splitQueenMethod">
                  <option value="Hazır Çiftleşmiş Ana Arı">Hazır Çiftleşmiş Ana Arı (En hızlı gelişim)</option>
                  <option value="Olgun Ana Memesi">Olgun Ana Memesi Verme (3-5-8 Takibi Açar)</option>
                  <option value="Günlük Yumurtadan Ana">Günlük Yumurtadan Ana Çıkarma (3-5-8 Takibi Açar)</option>
                </select>
              </div>
            </div>
            <div class="alert-box info" id="splitPreviewBox" style="margin-bottom:12px;"></div>
            <button type="submit" class="btn btn-primary">🪵 Bölmeyi Oluştur ve Soy Ağacına Kaydet</button>
          </form>
        `}
      </div>
      </div>

      <div class="grid-2">
        <details class="card">
          <summary class="card-header" style="cursor:pointer; list-style:none;">
            <h3 class="card-title">🔍 Oğul Çıkacağının 4 Kesin Belirtisi (Aç/Kapat)</h3>
          </summary>
          <div style="margin-top:10px;">
            ${sg.signs.map((s) => `
              <div class="alert-box" style="margin-bottom:10px;">
                <h4>${escapeHtml(s.title)}</h4>
                <p>${escapeHtml(s.detail)}</p>
              </div>
            `).join('')}
          </div>
        </details>

        <details class="card">
          <summary class="card-header" style="cursor:pointer; list-style:none;">
            <h3 class="card-title">🛡️ Oğulu Önleme & Yakalama Rehberi (Aç/Kapat)</h3>
          </summary>
          <div style="margin-top:10px;">
            <ul class="clean-list">
              ${sg.preventionSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
            </ul>
            <hr style="border:none; border-top:1px solid var(--border); margin:16px 0;" />
            <h4 style="margin-bottom:8px;">🧺 Oğul Çıkarsa Nasıl Yakalanır?</h4>
            <ol class="clean-list">
              ${sg.captureSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
            </ol>
          </div>
        </details>
      </div>

      <details class="card" style="margin-top:14px;">
        <summary class="card-header" style="cursor:pointer; list-style:none;">
          <h3 class="card-title">📚 Kapsamlı Oğul Rehberi: Nedenleri, Erken Belirtileri, 5–9 Gün Kuralı & Engelleme (Aç/Kapat)</h3>
          <span class="badge badge-amber">Detaylı Teknik Bilgi</span>
        </summary>
        <div style="margin-top:12px;">
          <div class="grid-2" style="margin-bottom:10px;">
            <div>
              <h4 style="margin-bottom:6px;">🔥 Koloni Neden Oğula Yatar?</h4>
              <ul class="clean-list">
                ${(sg.causes || []).map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
              </ul>
            </div>
            <div>
              <h4 style="margin-bottom:6px;">👀 Oğulun Erken & İleri Belirtileri</h4>
              <ul class="clean-list">
                ${(sg.extraSigns || []).map((e) => `<li>${escapeHtml(e)}</li>`).join('')}
              </ul>
            </div>
          </div>
          <div class="alert-box info" style="margin-bottom:8px;">
            <h4>⏱️ Yüksük Temizliği Sonrası 5–9 Gün Kuralı</h4>
            <p>${escapeHtml(sg.postCleanupRule || '')}</p>
          </div>
          <div class="alert-box" style="margin-bottom:0;">
            <h4>⚠️ Oğul Memesi vs. Yalancı Ana / Kurtarma Memesi</h4>
            <p>${escapeHtml(sg.falseQueenVsSwarm || '')}</p>
          </div>
        </div>
      </details>
    `;
  }

  function renderDiseases() {
    return CG.renderDiseases ? CG.renderDiseases(state, K) : '';
  }

  function renderYieldAndWinter() {
    const checkedMap = state.data.winterChecklist || {};
    const doneCount = K.WINTER_CHECKLIST.filter((item) => Boolean(checkedMap[item.id])).length;
    const cmp = U && typeof U.computeYearlyComparison === 'function' ? U.computeYearlyComparison(state.data, FL) : null;
    const cmpCell = (v, unit = '') => (v == null || v === 0 ? '<span style="color:var(--text-muted);">Veri bekleniyor</span>' : `<strong>${escapeHtml(v)}${unit}</strong>`);

    return `
      ${cmp ? `
        <div class="card card-soft" style="margin-bottom:14px;">
          <div class="card-header">
            <div>
              <h3 class="card-title">📊 Geçen Yıl vs. Bu Yıl Karşılaştırması</h3>
              <span style="font-size:12px; color:var(--text-muted);">Aynı dönem (${escapeHtml(cmp.periodLabel)}) çiçeklenme, çıta, besleme ve bal verimi</span>
            </div>
          </div>
          <table class="data-table" style="width:100%; margin-top:6px;">
            <thead>
              <tr><th>Gösterge</th><th>${cmp.lastYear}</th><th>${cmp.thisYear}</th></tr>
            </thead>
            <tbody>
              <tr><td>🌸 Çiçeklenme Başlangıcı</td><td>${escapeHtml(cmp.floraStartPrevious)}</td><td><strong>${escapeHtml(cmp.floraStartCurrent)}</strong></td></tr>
              <tr><td>🪵 Ortalama Çıta Sayısı</td><td>${cmpCell(cmp.previous.avgFrames)}</td><td>${cmpCell(cmp.current.avgFrames)}</td></tr>
              <tr><td>🍯 Verilen Şurup / Besleme</td><td>${cmpCell(cmp.previous.totalFeedAmount, ' L/kg')}</td><td>${cmpCell(cmp.current.totalFeedAmount, ' L/kg')}</td></tr>
              <tr><td>🥇 Bal Verimi</td><td>${cmpCell(cmp.previous.totalHoneyKg, ' kg')}</td><td>${cmpCell(cmp.current.totalHoneyKg, ' kg')}</td></tr>
            </tbody>
          </table>
        </div>
      ` : ''}

      ${E && typeof E.renderHiveScaleCard === 'function' ? E.renderHiveScaleCard(state) : ''}

      <div class="grid-2">
        <details class="card">
          <summary class="card-header" style="cursor:pointer; list-style:none;">
            <h3 class="card-title">🏆 En Yüksek Bal Verimi İçin 8 Altın Kural (Aç/Kapat)</h3>
          </summary>
          <div style="margin-top:10px;">
            ${K.HIGH_YIELD_TIPS.map((tip) => `
              <div class="alert-box" style="margin-bottom:10px;">
                <h4>${escapeHtml(tip.title)}</h4>
                <p>${escapeHtml(tip.detail)}</p>
              </div>
            `).join('')}
          </div>
        </details>

        <details class="card">
          <summary class="card-header" style="cursor:pointer; list-style:none;">
            <h3 class="card-title">❄️ Kışa Hazırlık Kontrol Listesi (Aç/Kapat)</h3>
            <span class="badge ${doneCount === K.WINTER_CHECKLIST.length ? 'badge-green' : 'badge-amber'}">${doneCount} / ${K.WINTER_CHECKLIST.length} Tamamlandı</span>
          </summary>
          <p style="font-size:13px; color:var(--text-muted); margin-top:8px;">
            Sonbaharda (özellikle Eylül–Ekim) kovanlarınızı kışa hazırlarken her adımı tamamladıkça işaretleyebilirsiniz:
          </p>
          ${K.WINTER_CHECKLIST.map((item) => {
            const checked = Boolean(checkedMap[item.id]);
            return `
              <label class="checklist-item ${checked ? 'done' : ''}">
                <input type="checkbox" data-winter-check="${escapeHtml(item.id)}" ${checked ? 'checked' : ''} />
                <div>
                  <strong>${escapeHtml(item.title)}</strong>
                  <div style="font-size:12.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(item.detail)}</div>
                </div>
              </label>
            `;
          }).join('')}
        </details>
      </div>
    `;
  }

  function renderGuideSection(section) {
    return CG.renderGuideSection ? CG.renderGuideSection(state, K, F, section) : '';
  }

  function renderRecordsAndSettings() {
    const harvests = [...state.data.harvests].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const finances = [...state.data.finances].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const totalIncome = finances.filter((f) => f.kind === 'Gelir').reduce((s, f) => s + Number(f.amount || 0), 0);
    const totalExpense = finances.filter((f) => f.kind === 'Gider').reduce((s, f) => s + Number(f.amount || 0), 0);
    const netProfit = totalIncome - totalExpense;
    const totalHoney = harvests.reduce((s, h) => s + Number(h.kg || 0), 0);
    const totalPollen = harvests.reduce((s, h) => s + Number(h.pollenKg || 0), 0);
    const totalPropolis = harvests.reduce((s, h) => s + Number(h.propolisG || 0), 0);
    const totalRoyalJelly = harvests.reduce((s, h) => s + Number(h.royalJellyG || 0), 0);
    const activeCount = Math.max(1, state.data.hives.filter((h) => h.status === 'Aktif').length);

    const expCats = ['Şeker & Yem', 'İlaç & Varroa', 'Nakliye & Gezginci', 'Petek & Malzeme', 'Diğer Gider'];
    const expByCat = {};
    expCats.forEach((c) => { expByCat[c] = 0; });
    finances.filter((f) => f.kind === 'Gider').forEach((f) => {
      const cat = expCats.includes(f.category) ? f.category : 'Diğer Gider';
      expByCat[cat] += Number(f.amount || 0);
    });

    const inv = state.data.inventory || {};
    const thr = state.data.inventoryThresholds || {};
    const invItems = [
      { key: 'emptyBoxes', label: 'Boş Kovan / Kat', unit: 'adet' },
      { key: 'drawnCombs', label: 'Hazır Kabarmış Petek', unit: 'çıta' },
      { key: 'foundationSheets', label: 'Temel (Ham) Petek', unit: 'yaprak' },
      { key: 'emptyFrames', label: 'Boş Çıta (Telli/Telsiz)', unit: 'adet' },
      { key: 'fondantKg', label: 'Stok Arı Keki', unit: 'kg' },
      { key: 'syrupLiters', label: 'Stok Şurup / Şeker', unit: 'L/kg' },
      { key: 'medicationsCount', label: 'Varroa İlacı / Şerit', unit: 'adet' },
      { key: 'jarsCount', label: 'Boş Bal Kavanozu', unit: 'adet' }
    ];

    return `
      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📊 Sezon Sonu Net Kârlılık & Kovan Başı Verim Özeti</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Bal, polen, propolis, arı sütü hasadı ile şeker, ilaç, nakliye ve petek masraflarının net kâr karşılaştırması</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn" id="btnPrintReport">🖨️ Yazdır</button>
            <button class="btn btn-green" id="btnExportPdfReport">📄 PDF Rapor Kaydet</button>
          </div>
        </div>
        <div class="grid-4" style="margin-bottom:10px;">
          <div class="timeline-row" style="margin:0;"><span>🍯 Toplam Bal</span><strong>${totalHoney.toFixed(1)} kg</strong></div>
          <div class="timeline-row" style="margin:0;"><span>🌼 Polen</span><strong>${totalPollen.toFixed(2)} kg</strong></div>
          <div class="timeline-row" style="margin:0;"><span>🧪 Propolis / Arı Sütü</span><strong>${totalPropolis.toFixed(0)} g / ${totalRoyalJelly.toFixed(0)} g</strong></div>
          <div class="timeline-row" style="margin:0;"><span>💰 Net Kârlılık</span><strong style="color:${netProfit >= 0 ? 'var(--green)' : 'var(--red)'};">${netProfit.toFixed(0)} TL (${(netProfit / activeCount).toFixed(0)} TL/kovan)</strong></div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          ${expCats.map((c) => `<span class="badge badge-gray">${escapeHtml(c)}: ${expByCat[c].toFixed(0)} TL</span>`).join('')}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🍯 Kovan Başı Çoklu Ürün Hasadı</h3>
            <button class="btn btn-sm btn-primary" id="btnAddHarvest">+ Hasat Ekle</button>
          </div>
          ${harvests.length === 0 ? '<p>Henüz hasat kaydı bulunmuyor.</p>' : `
            <div class="table-wrap">
              <table>
                <thead><tr><th>Tarih</th><th>Kovan</th><th>Tür</th><th>Bal</th><th>Polen / Propolis / Arı Sütü</th><th></th></tr></thead>
                <tbody>
                  ${harvests.map((item) => {
                    const hive = state.data.hives.find((h) => h.id === item.hiveId);
                    return `
                      <tr>
                        <td>${formatDateTr(item.date)}</td>
                        <td><strong>${escapeHtml(hive ? hive.name : 'Genel')}</strong></td>
                        <td>${escapeHtml(item.honeyType)}</td>
                        <td><strong>${Number(item.kg || 0).toFixed(1)} kg</strong></td>
                        <td style="font-size:12px;">${Number(item.pollenKg || 0)} kg polen · ${Number(item.propolisG || 0)} g propolis · ${Number(item.royalJellyG || 0)} g arı sütü</td>
                        <td><button class="btn btn-sm btn-danger" data-del-harvest="${escapeHtml(item.id)}">Sil</button></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">💰 Gelir & Gider Defteri</h3>
            <button class="btn btn-sm btn-primary" id="btnAddFinance">+ Kayıt Ekle</button>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
            <span class="badge badge-green">Gelir: ${totalIncome.toFixed(0)} TL</span>
            <span class="badge badge-red">Gider: ${totalExpense.toFixed(0)} TL</span>
            <span class="badge badge-amber">Net: ${netProfit.toFixed(0)} TL</span>
          </div>
          ${finances.length === 0 ? '<p>Henüz gelir veya gider kaydı bulunmuyor.</p>' : `
            <div class="table-wrap">
              <table>
                <thead><tr><th>Tarih</th><th>Tür / Kategori</th><th>Açıklama</th><th>Tutar</th><th></th></tr></thead>
                <tbody>
                  ${finances.map((f) => `
                    <tr>
                      <td>${formatDateTr(f.date)}</td>
                      <td><span class="badge ${f.kind === 'Gelir' ? 'badge-green' : 'badge-red'}">${escapeHtml(f.kind)}</span><div style="font-size:11px; color:var(--text-muted);">${escapeHtml(f.category || '')}</div></td>
                      <td>${escapeHtml(f.title)}</td>
                      <td><strong>${Number(f.amount || 0).toFixed(0)} TL</strong></td>
                      <td><button class="btn btn-sm btn-danger" data-del-finance="${escapeHtml(f.id)}">Sil</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🧰 Depo Malzeme, Şurup, Kek & İlaç Stok Takibi</h3>
          <span style="font-size:12.5px; color:var(--text-muted);">Azalan stoklar için otomatik düşük stok uyarısı verilir</span>
        </div>
        <div class="grid-4" style="margin-bottom:0;">
          ${invItems.map((it) => {
            const val = Number(inv[it.key] || 0);
            const limit = Number(thr[it.key] != null ? thr[it.key] : 2);
            const low = val <= limit;
            return `
              <div class="timeline-row" style="margin-bottom:0; ${low ? 'border-color:var(--red);' : ''}">
                <div>
                  <strong>${escapeHtml(it.label)}</strong>
                  <div style="font-size:12px; color:${low ? 'var(--red)' : 'var(--text-muted)'};">${val} ${escapeHtml(it.unit)} ${low ? '⚠️ Az!' : ''}</div>
                </div>
                <div class="counter-group">
                  <button class="counter-btn" data-inv-adj="${escapeHtml(it.key)}:-1">-</button>
                  <input type="number" min="0" max="99999" value="${val}" data-inv-input="${escapeHtml(it.key)}" title="Elle stok sayısı girin" style="width:58px; text-align:center; font-weight:700; padding:3px 4px; border-radius:6px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);" />
                  <button class="counter-btn" data-inv-adj="${escapeHtml(it.key)}:1">+</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // --- Modallar ---
  function makeLayoutFromCounts(totalOcc, broodCnt, honeyPollenCnt, cap) {
    const arr = [];
    const b = Math.min(totalOcc, broodCnt);
    const hp = Math.min(totalOcc - b, honeyPollenCnt);
    const p = hp > 0 ? 1 : 0;
    const h = Math.max(0, hp - p);
    const rest = Math.max(0, totalOcc - b - p - h);
    for (let i = 0; i < cap; i++) {
      if (i < b) arr.push('yavrulu');
      else if (i < b + p) arr.push('polenli');
      else if (i < b + p + h) arr.push('balli');
      else if (i < b + p + h + rest) arr.push('ham');
      else arr.push('bos');
    }
    return arr;
  }

  function bindAppearanceControlEvents(prefix, onNeedReopen) {
    document.querySelectorAll(`[data-${prefix}-theme]`).forEach((btn) => {
      btn.onclick = async () => {
        state.data.settings.theme = btn.getAttribute(`data-${prefix}-theme`);
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    });
    document.querySelectorAll(`[data-${prefix}-accent]`).forEach((btn) => {
      btn.onclick = async () => {
        state.data.settings.accentColor = btn.getAttribute(`data-${prefix}-accent`);
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    });
    document.querySelectorAll(`[data-${prefix}-scene]`).forEach((btn) => {
      btn.onclick = async () => {
        state.data.settings.backdropScene = btn.getAttribute(`data-${prefix}-scene`);
        state.data.settings.customBgColor = '';
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    });
    document.querySelectorAll(`[data-${prefix}-logo]`).forEach((btn) => {
      btn.onclick = async () => {
        state.data.settings.brandLogo = btn.getAttribute(`data-${prefix}-logo`);
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    });

    document.querySelectorAll(`[data-${prefix}-solidbg]`).forEach((btn) => {
      btn.onclick = async () => {
        state.data.settings.customBgColor = btn.getAttribute(`data-${prefix}-solidbg`) || '';
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    });
    const customBgPicker = document.getElementById(`${prefix}CustomBgPicker`);
    if (customBgPicker) {
      customBgPicker.oninput = (e) => {
        state.data.settings.customBgColor = e.target.value;
        applyTheme();
      };
      customBgPicker.onchange = async () => {
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    }
    const clrSolidBtn = document.getElementById(`${prefix}ClearSolidBg`);
    if (clrSolidBtn) {
      clrSolidBtn.onclick = async () => {
        state.data.settings.customBgColor = '';
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    }

    document.querySelectorAll(`[data-${prefix}-cardbg]`).forEach((btn) => {
      btn.onclick = async () => {
        state.data.settings.customCardColor = btn.getAttribute(`data-${prefix}-cardbg`) || '';
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    });
    const customCardPicker = document.getElementById(`${prefix}CustomCardPicker`);
    if (customCardPicker) {
      customCardPicker.oninput = (e) => {
        state.data.settings.customCardColor = e.target.value;
        applyTheme();
      };
      customCardPicker.onchange = async () => {
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    }
    const clrCardBtn = document.getElementById(`${prefix}ClearCardBg`);
    if (clrCardBtn) {
      clrCardBtn.onclick = async () => {
        state.data.settings.customCardColor = '';
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    }

    const fontFamSel = document.getElementById(`${prefix}FontFamilySelect`);
    if (fontFamSel) {
      fontFamSel.onchange = async (e) => {
        state.data.settings.fontFamily = e.target.value;
        applyTheme();
        await persistData();
      };
    }
    const fontWtSel = document.getElementById(`${prefix}FontWeightSelect`);
    if (fontWtSel) {
      fontWtSel.onchange = async (e) => {
        state.data.settings.fontWeight = e.target.value;
        applyTheme();
        await persistData();
      };
    }
    const fontColPicker = document.getElementById(`${prefix}FontColorPicker`);
    if (fontColPicker) {
      fontColPicker.oninput = (e) => {
        state.data.settings.fontColor = e.target.value;
        applyTheme();
      };
      fontColPicker.onchange = async () => { await persistData(); };
    }
    const clrFontCol = document.getElementById(`${prefix}ClearFontColor`);
    if (clrFontCol) {
      clrFontCol.onclick = async () => {
        state.data.settings.fontColor = '';
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    }
    const logoBgPicker = document.getElementById(`${prefix}LogoBgPicker`);
    if (logoBgPicker) {
      logoBgPicker.oninput = (e) => {
        state.data.settings.logoBgColor = e.target.value;
        applyTheme();
      };
      logoBgPicker.onchange = async () => { await persistData(); };
    }
    const clrLogoBg = document.getElementById(`${prefix}ClearLogoBg`);
    if (clrLogoBg) {
      clrLogoBg.onclick = async () => {
        state.data.settings.logoBgColor = '';
        applyTheme();
        await persistData();
        render();
        if (onNeedReopen) onNeedReopen();
      };
    }

    const beeSel = document.getElementById(`${prefix}BeeDensitySelect`);
    if (beeSel) {
      beeSel.onchange = async (e) => {
        state.data.settings.beeDensity = e.target.value;
        applyTheme();
        await persistData();
      };
    }

    const panelRange = document.getElementById(`${prefix}PanelOpacityRange`);
    if (panelRange) {
      panelRange.oninput = (e) => {
        const val = Number(e.target.value) / 100;
        state.data.settings.panelOpacity = val;
        const lbl = document.getElementById(`${prefix}PanelOpacityVal`);
        if (lbl) lbl.textContent = `%${e.target.value}`;
        applyTheme();
      };
      panelRange.onchange = async () => { await persistData(); };
    }

    const blurRange = document.getElementById(`${prefix}PanelBlurRange`);
    if (blurRange) {
      blurRange.oninput = (e) => {
        const val = Number(e.target.value);
        state.data.settings.panelBlur = val;
        const lbl = document.getElementById(`${prefix}PanelBlurVal`);
        if (lbl) lbl.textContent = `${val} px`;
        applyTheme();
      };
      blurRange.onchange = async () => { await persistData(); };
    }

    const textRange = document.getElementById(`${prefix}TextOpacityRange`);
    if (textRange) {
      textRange.oninput = (e) => {
        const val = Number(e.target.value) / 100;
        state.data.settings.textOpacity = val;
        const lbl = document.getElementById(`${prefix}TextOpacityVal`);
        if (lbl) lbl.textContent = `%${e.target.value}`;
        applyTheme();
      };
      textRange.onchange = async () => { await persistData(); };
    }
  }

  function openThemeModal() {
    const s = state.data.settings;
    openModal('🎨 Tema, Renk, Sahne, Saydamlık & Logo', `
      <p style="font-size:13px; color:var(--text-muted); margin-top:0;">Temaları, hareketli arka plan sahnelerini (doğa, kovan, orman, yağmur, kar, yılbaşı), yazı/ekran saydamlığını ve logoyu anında özelleştirin:</p>
      ${F.renderAppearanceControlsHtml(s, THEMES, ACCENT_OPTIONS, 'modal')}
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" id="closeThemeModal">Tamam</button>
      </div>
    `);
    document.getElementById('closeThemeModal').onclick = closeModal;
    bindAppearanceControlEvents('modal', openThemeModal);
  }

  function openBulkConfigureModal() {
    const cap = Number(state.data.settings.hiveFrameCapacity || 10);
    const curCount = Math.max(1, state.data.hives.length);
    const first = state.data.hives[0] || { stories: 2, broodBoxFrames: 8, superFrames: 8 };
    openModal('⚙️ Toplu Kovan, Kat & Çıta Ayarla', `
      <form id="bulkForm">
        <p style="font-size:13px; color:var(--text-muted); margin-top:0;">
          Arılığınızdaki kovan sayısını, her kovandaki kat sayısını ve katlardaki çıta sayılarını tek seferde ayarlayabilirsiniz.
        </p>
        <div class="form-grid">
          <div class="field">
            <label>Toplam Kovan Sayısı</label>
            <input type="number" name="hiveCount" min="1" max="50" value="${curCount}" required />
          </div>
          <div class="field">
            <label>Her Kovandaki Kat Sayısı</label>
            <select name="stories">
              <option value="1" ${Number(first.stories) === 1 ? 'selected' : ''}>1 Katlı</option>
              <option value="2" ${Number(first.stories) === 2 ? 'selected' : ''}>2 Katlı</option>
              <option value="3" ${Number(first.stories) === 3 ? 'selected' : ''}>3 Katlı</option>
              <option value="4" ${Number(first.stories) === 4 ? 'selected' : ''}>4 Katlı</option>
            </select>
          </div>
          <div class="field">
            <label>Kat Başına Çıta Kapasitesi</label>
            <input type="number" name="capacity" min="8" max="12" value="${cap}" required />
          </div>
          <div class="field">
            <label>1. Kat (Kuluçkalık) Arılı Çıta</label>
            <input type="number" name="broodFrames" min="0" max="12" value="${Number(first.broodBoxFrames || 8)}" required />
          </div>
          <div class="field">
            <label>Üst Katlar (Ballık) Arılı Çıta</label>
            <input type="number" name="superFrames" min="0" max="12" value="${Number(first.superFrames || 8)}" required />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Uygula ve Kaydet</button>
        </div>
      </form>
    `);

    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('bulkForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const count = Math.min(50, Math.max(1, Number(fd.get('hiveCount'))));
      const stories = Math.min(4, Math.max(1, Number(fd.get('stories'))));
      const newCap = Math.min(12, Math.max(8, Number(fd.get('capacity'))));
      const broodFrames = Math.min(newCap, Math.max(0, Number(fd.get('broodFrames'))));
      const superFrames = stories >= 2 ? Math.min(newCap, Math.max(0, Number(fd.get('superFrames')))) : 0;

      state.data.settings.hiveFrameCapacity = newCap;
      const nextHives = [];
      for (let i = 0; i < count; i++) {
        const prev = state.data.hives[i];
        const hive = {
          id: prev ? prev.id : `kovan-${Date.now()}-${i + 1}`,
          name: prev ? prev.name : `Kovan #${i + 1}`,
          stories,
          broodBoxFrames: broodFrames,
          superFrames: stories >= 2 ? superFrames : 0,
          super2Frames: stories >= 3 ? superFrames : 0,
          super3Frames: stories >= 4 ? superFrames : 0,
          broodCount: 0,
          honeyPollenCount: 0,
          broodBoxLayout: makeLayoutFromCounts(broodFrames, Math.round(broodFrames * 0.65), broodFrames, newCap),
          superLayout: stories >= 2 ? makeLayoutFromCounts(superFrames, 0, superFrames, newCap) : makeLayoutFromCounts(0, 0, 0, newCap),
          super2Layout: stories >= 3 ? makeLayoutFromCounts(superFrames, 0, superFrames, newCap) : makeLayoutFromCounts(0, 0, 0, newCap),
          super3Layout: stories >= 4 ? makeLayoutFromCounts(superFrames, 0, superFrames, newCap) : makeLayoutFromCounts(0, 0, 0, newCap),
          queenYear: prev ? prev.queenYear : new Date().getFullYear(),
          queenMarked: prev ? prev.queenMarked : true,
          queenExcluder: prev ? Boolean(prev.queenExcluder) : false,
          entranceState: prev ? (prev.entranceState || 'Tam Açık') : 'Tam Açık',
          race: prev ? prev.race : 'Anadolu Arısı',
          strength: prev ? prev.strength : 'Güçlü',
          temperament: prev ? prev.temperament : 'Sakin',
          status: prev ? prev.status : 'Aktif',
          lastInspection: prev ? prev.lastInspection : getTodayIso(),
          notes: `${stories} katlı kovan · Alt kat ${broodFrames} çıta${stories >= 2 ? `, üst kat(lar) ${superFrames} çıta` : ''}.`
        };
        syncHiveCountsFromLayouts(hive);
        nextHives.push(hive);
      }
      state.data.hives = nextHives;
      await persistData();
      closeModal();
      render();
      showToast(`${count} kovan (${stories} katlı, ${newCap} kapasiteli) olarak güncellendi.`);
    };
  }

  function openHiveModal(existingHive) {
    const isEdit = Boolean(existingHive);
    const cap = Number(state.data.settings.hiveFrameCapacity || 10);
    const h = existingHive || {
      name: `Kovan #${state.data.hives.length + 1}`,
      title: '',
      stories: 2,
      broodBoxFrames: 8,
      superFrames: 8,
      broodCount: 5,
      honeyPollenCount: 11,
      sealedBroodFrames: 3,
      openBroodFrames: 2,
      queenYear: new Date().getFullYear(),
      queenExcluder: false,
      entranceState: 'Tam Açık',
      race: 'Anadolu Arısı',
      strength: 'Güçlü',
      temperament: 'Sakin',
      temperamentScore: 1,
      swarmScore: 2,
      yieldScore: 4,
      healthFlag: 'none',
      healthFlagReason: '',
      status: 'Aktif',
      lastInspection: getTodayIso(),
      notes: ''
    };

    openModal(isEdit ? `${h.name} Düzenle` : 'Yeni Kovan / Bölme Ekle', `
      <form id="hiveForm">
        <div class="form-grid">
          <div class="field">
            <label>Kovan Adı / No</label>
            <input type="text" name="name" required value="${escapeHtml(h.name)}" />
          </div>
          <div class="field">
            <label>Kovan Başlığı / Alt İsim</label>
            <input type="text" name="title" value="${escapeHtml(h.title || '')}" placeholder="Örn: Damızlık Hat #1 · Kestane" />
          </div>
          <div class="field">
            <label>Kat Durumu</label>
            <select name="stories">
              <option value="1" ${Number(h.stories) === 1 ? 'selected' : ''}>1 Katlı (Kuluçkalık)</option>
              <option value="2" ${Number(h.stories) === 2 ? 'selected' : ''}>2 Katlı (Kuluçkalık + 1 Ballık)</option>
              <option value="3" ${Number(h.stories) === 3 ? 'selected' : ''}>3 Katlı (Kuluçkalık + 2 Ballık)</option>
              <option value="4" ${Number(h.stories) === 4 ? 'selected' : ''}>4 Katlı (Kuluçkalık + 3 Ballık)</option>
            </select>
          </div>
          <div class="field">
            <label>1. Kat (Kuluçkalık) Arılı Çıta</label>
            <input type="number" name="broodBoxFrames" min="0" max="${cap}" value="${Number(h.broodBoxFrames || 0)}" />
          </div>
          <div class="field">
            <label>2. Kat (1. Ballık) Arılı Çıta</label>
            <input type="number" name="superFrames" min="0" max="${cap}" value="${Number(h.superFrames || 0)}" />
          </div>
          <div class="field">
            <label>3. Kat (2. Ballık) Arılı Çıta</label>
            <input type="number" name="super2Frames" min="0" max="${cap}" value="${Number(h.super2Frames || 0)}" />
          </div>
          <div class="field">
            <label>4. Kat (3. Ballık) Arılı Çıta</label>
            <input type="number" name="super3Frames" min="0" max="${cap}" value="${Number(h.super3Frames || 0)}" />
          </div>
          <div class="field">
            <label>Kapalı Yavru Çıta / Oran</label>
            <input type="number" name="sealedBroodFrames" min="0" max="15" step="0.5" value="${Number(h.sealedBroodFrames || 0)}" />
          </div>
          <div class="field">
            <label>Açık Yavru Çıta / Oran</label>
            <input type="number" name="openBroodFrames" min="0" max="15" step="0.5" value="${Number(h.openBroodFrames || 0)}" />
          </div>
          <div class="field">
            <label>Ana Arı Doğum Yılı</label>
            <input type="number" name="queenYear" min="2018" max="2035" value="${Number(h.queenYear)}" />
          </div>
          <div class="field">
            <label>Arı Irkı</label>
            <input type="text" name="race" value="${escapeHtml(h.race)}" />
          </div>
          <div class="field">
            <label>Koloni Gücü</label>
            <select name="strength">
              <option value="Güçlü" ${h.strength === 'Güçlü' ? 'selected' : ''}>Güçlü</option>
              <option value="Orta" ${h.strength === 'Orta' ? 'selected' : ''}>Orta</option>
              <option value="Zayıf" ${h.strength === 'Zayıf' ? 'selected' : ''}>Zayıf</option>
            </select>
          </div>
          <div class="field">
            <label>Durum</label>
            <select name="status">
              <option value="Aktif" ${h.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
              <option value="Bölme / Oğul" ${h.status === 'Bölme / Oğul' ? 'selected' : ''}>Bölme / Oğul</option>
              <option value="Pasif / Sönmüş" ${h.status === 'Pasif / Sönmüş' ? 'selected' : ''}>Pasif / Sönmüş</option>
            </select>
          </div>
          <div class="field">
            <label>Sağlık / Karantina Bayrağı</label>
            <select name="healthFlag">
              <option value="none" ${!h.healthFlag || h.healthFlag === 'none' ? 'selected' : ''}>✓ Sağlıklı (Bayraksız)</option>
              <option value="orange" ${h.healthFlag === 'orange' ? 'selected' : ''}>🟧 Turuncu Bayrak (Risk / Gözlem)</option>
              <option value="red" ${h.healthFlag === 'red' ? 'selected' : ''}>🚩 Kırmızı Bayrak (Tedavi Altında)</option>
            </select>
          </div>
          <div class="field">
            <label>Uçuş Deliği Durumu</label>
            <select name="entranceState">
              <option value="Tam Açık" ${(h.entranceState || 'Tam Açık') === 'Tam Açık' ? 'selected' : ''}>Tam Açık (Yaz/Bal Akımı)</option>
              <option value="Yarı Dar" ${h.entranceState === 'Yarı Dar' ? 'selected' : ''}>Yarı Dar (İlkbahar/Sonbahar)</option>
              <option value="Kışlık Dar" ${h.entranceState === 'Kışlık Dar' ? 'selected' : ''}>Kışlık Dar / Fare Izgaralı</option>
            </select>
          </div>
          <div class="field">
            <label>Ana Arı Izgarası</label>
            <select name="queenExcluder">
              <option value="false" ${!h.queenExcluder ? 'selected' : ''}>Yok</option>
              <option value="true" ${h.queenExcluder ? 'selected' : ''}>Takılı (Kat Arası)</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>Bayrak / Sağlık Sebebi (Opsiyonel)</label>
          <input type="text" name="healthFlagReason" value="${escapeHtml(h.healthFlagReason || '')}" placeholder="Örn: Formik asit tedavisi sürüyor" />
        </div>
        <div class="field">
          <label>Notlar</label>
          <textarea name="notes" rows="2">${escapeHtml(h.notes)}</textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Değişiklikleri Kaydet' : 'Kovanı Ekle'}</button>
        </div>
      </form>
    `);

    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('hiveForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const broodBoxFrames = Math.min(cap, Math.max(0, Number(fd.get('broodBoxFrames'))));
      const stories = Math.min(4, Math.max(1, Number(fd.get('stories'))));
      const superFrames = stories >= 2 ? Math.min(cap, Math.max(0, Number(fd.get('superFrames')))) : 0;
      const super2Frames = stories >= 3 ? Math.min(cap, Math.max(0, Number(fd.get('super2Frames')))) : 0;
      const super3Frames = stories >= 4 ? Math.min(cap, Math.max(0, Number(fd.get('super3Frames')))) : 0;

      const updated = {
        ...(isEdit ? h : {}),
        id: isEdit ? h.id : `kovan-${Date.now()}`,
        name: String(fd.get('name')).trim(),
        title: String(fd.get('title') || '').trim(),
        stories,
        broodBoxFrames,
        superFrames,
        super2Frames,
        super3Frames,
        sealedBroodFrames: Number(fd.get('sealedBroodFrames') || 0),
        openBroodFrames: Number(fd.get('openBroodFrames') || 0),
        broodCount: 0,
        honeyPollenCount: 0,
        broodBoxLayout: isEdit && Array.isArray(h.broodBoxLayout) && broodBoxFrames === h.broodBoxFrames
          ? h.broodBoxLayout
          : makeLayoutFromCounts(broodBoxFrames, Math.round(broodBoxFrames * 0.65), broodBoxFrames, cap),
        superLayout: isEdit && Array.isArray(h.superLayout) && superFrames === h.superFrames
          ? h.superLayout
          : makeLayoutFromCounts(superFrames, 0, superFrames, cap),
        super2Layout: isEdit && Array.isArray(h.super2Layout) && super2Frames === h.super2Frames
          ? h.super2Layout
          : makeLayoutFromCounts(super2Frames, 0, super2Frames, cap),
        super3Layout: isEdit && Array.isArray(h.super3Layout) && super3Frames === h.super3Frames
          ? h.super3Layout
          : makeLayoutFromCounts(super3Frames, 0, super3Frames, cap),
        queenYear: Number(fd.get('queenYear')),
        queenMarked: true,
        queenExcluder: fd.get('queenExcluder') === 'true',
        entranceState: String(fd.get('entranceState') || 'Tam Açık'),
        race: String(fd.get('race')).trim(),
        strength: String(fd.get('strength')),
        temperament: h.temperament || 'Sakin',
        temperamentScore: h.temperamentScore || 2,
        swarmScore: h.swarmScore || 2,
        yieldScore: h.yieldScore || 3,
        healthFlag: String(fd.get('healthFlag') || 'none'),
        healthFlagReason: String(fd.get('healthFlagReason') || '').trim(),
        status: String(fd.get('status')),
        lastInspection: isEdit ? h.lastInspection : getTodayIso(),
        notes: String(fd.get('notes')).trim()
      };
      syncHiveCountsFromLayouts(updated);

      if (isEdit) {
        const idx = state.data.hives.findIndex((item) => item.id === h.id);
        if (idx >= 0) state.data.hives[idx] = updated;
      } else {
        state.data.hives.push(updated);
      }
      await persistData();
      closeModal();
      render();
      showToast(isEdit ? 'Kovan güncellendi.' : 'Yeni kovan eklendi.');
    };
  }

  function openInspectionModal(preselectedHiveId) {
    const hives = state.data.hives;
    if (hives.length === 0) {
      showToast('Önce en az bir kovan ekleyin.');
      return;
    }
    openModal('Kovan Muayene Kaydı Ekle', `
      <form id="inspectionForm">
        <div class="form-grid">
          <div class="field">
            <label>Kovan</label>
            <select name="hiveId">
              ${hives.map((h) => `<option value="${escapeHtml(h.id)}" ${h.id === preselectedHiveId ? 'selected' : ''}>${escapeHtml(h.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Muayene Tarihi</label>
            <input type="date" name="date" required value="${getTodayIso()}" />
          </div>
          <div class="field">
            <label>Ana Arı Görüldü mü?</label>
            <select name="queenSeen">
              <option value="true">Evet, görüldü</option>
              <option value="false">Görülemedi</option>
            </select>
          </div>
          <div class="field">
            <label>Günlük Yumurta Var mı?</label>
            <select name="freshEggs">
              <option value="true">Evet, düzenli yumurta var</option>
              <option value="false">Yok / Görülmedi</option>
            </select>
          </div>
          <div class="field">
            <label>Oğul Memesi (Yüksük)?</label>
            <select name="swarmCells">
              <option value="false">Yok</option>
              <option value="true">Var! (Müdahale Gerekli)</option>
            </select>
          </div>
          <div class="field">
            <label>Kapalı Yavru (Çıta Sayısı)</label>
            <input type="number" name="sealedBroodFrames" min="0" max="15" step="0.5" value="3" />
          </div>
          <div class="field">
            <label>Açık Yavru (Çıta Sayısı)</label>
            <input type="number" name="openBroodFrames" min="0" max="15" step="0.5" value="2" />
          </div>
          <div class="field">
            <label>Bal / Polen Stoğu</label>
            <select name="foodStock">
              <option value="Yeterli">Yeterli</option>
              <option value="Azalıyor">Azalıyor (Takip et)</option>
              <option value="Kritik">Kritik (Besleme Gerekli!)</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>Hastalık / Zararlı Belirtisi</label>
          <input type="text" name="diseaseSign" value="Yok" />
        </div>
        <div class="field">
          <label>Yapılan İşlem</label>
          <input type="text" name="actionTaken" placeholder="Örn: Genel kontrol ve çıta düzeni yapıldı" required />
        </div>
        <div class="field">
          <label>Çıta / Kovan Fotoğrafı Ekle (İsteğe Bağlı)</label>
          <input type="file" id="inspPhotoInput" accept="image/*" />
        </div>
        <div class="field">
          <label>Notlar</label>
          <textarea name="notes" rows="2"></textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Muayeneyi Kaydet</button>
        </div>
      </form>
    `);

    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('inspectionForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const hiveId = String(fd.get('hiveId'));
      const date = String(fd.get('date'));
      const swarmCells = fd.get('swarmCells') === 'true';
      const sealedBroodFrames = Number(fd.get('sealedBroodFrames') || 0);
      const openBroodFrames = Number(fd.get('openBroodFrames') || 0);
      const photoInput = document.getElementById('inspPhotoInput');
      const photoFile = photoInput && photoInput.files && photoInput.files[0];
      const photoDataUrl = photoFile ? await compressImageFileToDataUrl(photoFile, 900) : '';
      state.data.inspections.push({
        id: `insp-${Date.now()}`,
        hiveId,
        date,
        queenSeen: fd.get('queenSeen') === 'true',
        freshEggs: fd.get('freshEggs') === 'true',
        swarmCells,
        sealedBroodFrames,
        openBroodFrames,
        foodStock: String(fd.get('foodStock')),
        diseaseSign: String(fd.get('diseaseSign')).trim() || 'Yok',
        actionTaken: String(fd.get('actionTaken')).trim(),
        notes: String(fd.get('notes')).trim(),
        photoDataUrl
      });

      const hive = state.data.hives.find((h) => h.id === hiveId);
      if (hive) {
        if (!hive.lastInspection || date >= hive.lastInspection) hive.lastInspection = date;
        hive.sealedBroodFrames = sealedBroodFrames;
        hive.openBroodFrames = openBroodFrames;
      }
      if (swarmCells) {
        if (!Array.isArray(state.data.queenEvents)) state.data.queenEvents = [];
        state.data.queenEvents.push({
          id: `qe-${Date.now()}`,
          hiveId,
          date,
          eventType: 'Ana memesi görüldü (Muayene)',
          stage: 'larva',
          note: 'Muayenede oğul/ana memesi işaretlendi -> 3-5-8 takibi başlatıldı.'
        });
      }

      await persistData();
      closeModal();
      render();
      showToast('Muayene kaydı eklendi.');
    };
  }

  function openFeedingModal() {
    openModal('Besleme Kaydı & Takvim Planı Ekle', `
      <form id="feedingForm">
        <div class="form-grid">
          <div class="field">
            <label>Tarih</label>
            <input type="date" name="date" required value="${getTodayIso()}" />
          </div>
          <div class="field">
            <label>Kovan</label>
            <select name="hiveId">
              <option value="all">Tüm Kovanlar</option>
              ${state.data.hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Besleme Amacı / Dönem</label>
            <select name="seasonPurpose">
              <option value="İlkbahar Teşvik Beslemesi">İlkbahar Teşvik Beslemesi</option>
              <option value="Sonbahar Stok Beslemesi">Sonbahar Stok Beslemesi</option>
              <option value="Acil Kış Keki Takviyesi">Acil Kış Keki Takviyesi</option>
              <option value="Yeni Bölme Desteği">Yeni Bölme Desteği</option>
            </select>
          </div>
          <div class="field">
            <label>Besleme Türü</label>
            <select name="type">
              <option value="1:1 Teşvik Şurubu">1:1 Teşvik Şurubu</option>
              <option value="2:1 Kışlık Stok Şurubu">2:1 Kışlık Stok Şurubu</option>
              <option value="Katı Arı Keki / Fondan">Katı Arı Keki / Fondan</option>
              <option value="Polen İkamesi">Polen İkamesi</option>
            </select>
          </div>
          <div class="field">
            <label>Miktar (Örn: 500 ml veya 1 kg)</label>
            <input type="text" name="amount" required placeholder="Örn: 500 ml" />
          </div>
          <div class="field">
            <label>Sonraki Besleme Hatırlatması (Gün Sonra)</label>
            <input type="number" name="nextDays" min="0" max="30" value="3" />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Kaydet & Hatırlatıcı Kur</button>
        </div>
      </form>
    `);

    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('feedingForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.data.feedings.push({
        id: `feed-${Date.now()}`,
        date: String(fd.get('date')),
        hiveId: String(fd.get('hiveId')),
        seasonPurpose: String(fd.get('seasonPurpose')),
        type: String(fd.get('type')),
        amount: String(fd.get('amount')).trim(),
        nextDays: Number(fd.get('nextDays') || 0)
      });
      await persistData();
      closeModal();
      render();
      showToast('Besleme ve sonraki hatırlatma kaydedildi.');
    };
  }

  function openVarroaModal() {
    const presets = K.VARROA_TREATMENT_PRESETS || [];
    openModal('🌿 Varroa Esans Yağları & Doğal Mücadele Kaydı', `
      <form id="varroaForm">
        <div class="form-grid">
          <div class="field">
            <label>Uygulama Tarihi</label>
            <input type="date" name="date" required value="${getTodayIso()}" />
          </div>
          <div class="field">
            <label>Kovan</label>
            <select name="hiveId">
              <option value="all">Tüm Kovanlar</option>
              ${state.data.hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Esans Yağı / Doğal Yöntem</label>
            <select name="method" id="varroaMethodSelect">
              ${presets.map((p) => `<option value="${escapeHtml(p.name)}" data-repeat="${p.repeatDays}" data-withdraw="${p.withdrawalDays}">${escapeHtml(p.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Tekrar Dozu Hatırlatması (Gün)</label>
            <input type="number" name="repeatDays" id="varroaRepeatDays" min="0" max="60" value="${presets[0] ? presets[0].repeatDays : 7}" />
          </div>
          <div class="field">
            <label>Bal Hasadı Arınma / Kalıntı Süresi (Gün)</label>
            <input type="number" name="withdrawalDays" id="varroaWithdrawDays" min="0" max="90" value="${presets[0] ? presets[0].withdrawalDays : 14}" />
          </div>
        </div>
        <div class="field">
          <label>Doz ve Gözlem Notu (Örn: Tabanda düşen akar sayısı)</label>
          <textarea name="notes" rows="2" placeholder="Örn: Ballık yokken akşamüstü uygulandı"></textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Kaydet</button>
        </div>
      </form>
    `);

    const mSel = document.getElementById('varroaMethodSelect');
    if (mSel) {
      mSel.onchange = () => {
        const opt = mSel.options[mSel.selectedIndex];
        if (opt) {
          document.getElementById('varroaRepeatDays').value = opt.getAttribute('data-repeat') || '0';
          document.getElementById('varroaWithdrawDays').value = opt.getAttribute('data-withdraw') || '0';
        }
      };
    }

    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('varroaForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (!Array.isArray(state.data.varroaLogs)) state.data.varroaLogs = [];
      state.data.varroaLogs.push({
        id: `varroa-${Date.now()}`,
        date: String(fd.get('date')),
        hiveId: String(fd.get('hiveId')),
        method: String(fd.get('method')),
        repeatDays: Number(fd.get('repeatDays') || 0),
        withdrawalDays: Number(fd.get('withdrawalDays') || 0),
        notes: String(fd.get('notes')).trim()
      });
      await persistData();
      closeModal();
      render();
      showToast('Varroa kaydı, tekrar ve kalıntı takibi eklendi.');
    };
  }

  function openHarvestModal() {
    // İlaç kalıntı arınma süresi kontrolü
    const today = getTodayIso();
    const activeWithdrawals = (state.data.varroaLogs || []).filter((v) => {
      if (!Number(v.withdrawalDays)) return false;
      const clearDate = addDaysToIso(v.date, v.withdrawalDays);
      return today < clearDate;
    });

    openModal('Hasat Kaydı Ekle (Bal, Polen, Propolis, Arı Sütü)', `
      ${activeWithdrawals.length > 0 ? `
        <div class="alert-box danger" style="margin-bottom:12px;">
          <h4>⛔ DİKKAT: İLAÇ ARINMA (KALINTI) SÜRESİ DOLMADI!</h4>
          <p>${activeWithdrawals.map((v) => `${v.method} (${formatDateTr(v.date)}) → Arınma: ${formatDateTr(addDaysToIso(v.date, v.withdrawalDays))}`).join(' · ')}. Arınma süresi dolmadan bal hasadı önerilmez!</p>
        </div>
      ` : ''}
      <form id="harvestForm">
        <div class="form-grid">
          <div class="field"><label>Hasat Tarihi</label><input type="date" name="date" required value="${today}" /></div>
          <div class="field">
            <label>Kovan</label>
            <select name="hiveId">
              <option value="all">Tüm Arılık</option>
              ${state.data.hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>Bal Türü</label><input type="text" name="honeyType" required placeholder="Örn: Kestane, Ayçiçeği, Çiçek" /></div>
          <div class="field"><label>Bal Miktarı (kg)</label><input type="number" name="kg" step="0.1" min="0" value="0" required /></div>
          <div class="field"><label>Polen (kg)</label><input type="number" name="pollenKg" step="0.05" min="0" value="0" /></div>
          <div class="field"><label>Propolis (gram)</label><input type="number" name="propolisG" step="1" min="0" value="0" /></div>
          <div class="field"><label>Arı Sütü (gram)</label><input type="number" name="royalJellyG" step="1" min="0" value="0" /></div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Hasadı Kaydet</button>
        </div>
      </form>
    `);

    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('harvestForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const hiveId = String(fd.get('hiveId'));
      const harvDate = String(fd.get('date'));
      const blocking = (state.data.varroaLogs || []).find((v) => {
        if (!Number(v.withdrawalDays)) return false;
        if (v.hiveId !== 'all' && hiveId !== 'all' && v.hiveId !== hiveId) return false;
        return harvDate < addDaysToIso(v.date, v.withdrawalDays);
      });
      if (blocking) {
        const clearD = formatDateTr(addDaysToIso(blocking.date, blocking.withdrawalDays));
        if (!confirm(`UYARI: Bu kovan için ${blocking.method} ilacının kalıntı arınma süresi (${clearD}) henüz dolmamış! Yine de hasat kaydedilsin mi?`)) return;
      }

      state.data.harvests.push({
        id: `harv-${Date.now()}`,
        date: harvDate,
        hiveId,
        honeyType: String(fd.get('honeyType')).trim(),
        kg: Number(fd.get('kg') || 0),
        pollenKg: Number(fd.get('pollenKg') || 0),
        propolisG: Number(fd.get('propolisG') || 0),
        royalJellyG: Number(fd.get('royalJellyG') || 0)
      });
      await persistData();
      closeModal();
      render();
      showToast('Hasat kaydı eklendi.');
    };
  }

  function openFinanceModal() {
    openModal('Gelir / Gider Kaydı Ekle', `
      <form id="financeForm">
        <div class="form-grid">
          <div class="field"><label>Tarih</label><input type="date" name="date" required value="${getTodayIso()}" /></div>
          <div class="field">
            <label>İşlem Türü</label>
            <select name="kind">
              <option value="Gider">Gider</option>
              <option value="Gelir">Gelir</option>
            </select>
          </div>
          <div class="field">
            <label>Masraf / Gelir Kategorisi</label>
            <select name="category">
              <option value="Şeker & Yem">Şeker & Yem</option>
              <option value="İlaç & Varroa">İlaç & Varroa</option>
              <option value="Nakliye & Gezginci">Nakliye & Gezginci</option>
              <option value="Petek & Malzeme">Petek & Malzeme</option>
              <option value="Bal / Ürün Satışı">Bal / Ürün Satışı</option>
              <option value="Hibe / Destek">Hibe / Destek</option>
              <option value="Diğer Gider">Diğer Gider / Gelir</option>
            </select>
          </div>
          <div class="field"><label>Açıklama</label><input type="text" name="title" required placeholder="Örn: 50 kg toz şeker, temel petek, bal satışı" /></div>
          <div class="field"><label>Tutar (TL)</label><input type="number" name="amount" min="1" step="1" required /></div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Kaydet</button>
        </div>
      </form>
    `);

    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('financeForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.data.finances.push({
        id: `fin-${Date.now()}`,
        date: String(fd.get('date')),
        kind: String(fd.get('kind')),
        category: String(fd.get('category')),
        title: String(fd.get('title')).trim(),
        amount: Number(fd.get('amount'))
      });
      await persistData();
      closeModal();
      render();
      showToast('Finans kaydı eklendi.');
    };
  }

  function ensureQrToken() {
    if (!state.data || !state.data.settings) return '';
    if (!state.data.settings.qrToken) {
      state.data.settings.qrToken = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
    }
    return state.data.settings.qrToken;
  }

  async function refreshQrCodes(reopenModalFn) {
    if (!state.data || !state.data.settings) return;
    state.data.settings.qrToken = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
    await persistData();
    render();
    if (typeof reopenModalFn === 'function') reopenModalFn();
    showToast('QR kodları yeni benzersiz anahtarla yenilendi.');
  }

  function openQrTagModal(hiveId) {
    const hive = state.data.hives.find((h) => h.id === hiveId);
    if (!hive) return;
    const base = (state.mobileInfo && state.mobileInfo.primaryUrl) || 'http://localhost:47820';
    const token = ensureQrToken();
    const url = `${base.replace(/\/+$/, '')}/?hive=${encodeURIComponent(hive.id)}&t=${encodeURIComponent(token)}`;
    const qrSvg = window.APIARY_QR ? window.APIARY_QR.toSvg(url, { size: 210 }) : '';
    openModal(`📷 ${hive.name} — QR & NFC Kovan Etiketi`, `
      <div style="text-align:center;">
        <div style="display:inline-block; background:#fff; padding:14px; border-radius:14px; border:2px solid var(--border);">
          ${qrSvg}
          <div style="margin-top:8px; font-weight:800; color:var(--heading); font-size:15px;">${escapeHtml(hive.name)}</div>
          ${hive.title ? `<div style="font-size:12px; color:var(--text-muted);">${escapeHtml(hive.title)}</div>` : ''}
        </div>
        <p style="font-size:12px; color:var(--text-muted); word-break:break-all; margin:10px 0;">Bağlantı / NFC URI: <code>${escapeHtml(url)}</code></p>
        <div class="alert-box info" style="text-align:left;">
          <h4>Nasıl Kullanılır?</h4>
          <p>Bu QR kodu yazdırıp kovana yapıştırdığınızda telefon kamerasıyla okutunca doğrudan bu kovanın kartı açılır. NFC etiketi için iPhone Kestirmeler veya Android NFC Tools uygulamasıyla yukarıdaki bağlantıyı etikete yazabilirsiniz.</p>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn" id="btnRefreshSingleQr">🔄 QR Yenile</button>
        <button type="button" class="btn" id="btnPrintSingleQr">🖨️ Yazdır</button>
        <button type="button" class="btn btn-primary" id="closeQrModal">Kapat</button>
      </div>
    `);
    document.getElementById('closeQrModal').onclick = closeModal;
    document.getElementById('btnPrintSingleQr').onclick = () => window.print();
    document.getElementById('btnRefreshSingleQr').onclick = () => refreshQrCodes(() => openQrTagModal(hiveId));
  }

  function openBatchQrModal() {
    const base = ((state.mobileInfo && state.mobileInfo.primaryUrl) || 'http://localhost:47820').replace(/\/+$/, '');
    const token = ensureQrToken();
    const hives = state.data.hives || [];
    openModal('🏷️ Tüm Kovanların Yazdırılabilir QR Etiketleri', `
      <p style="font-size:13px; color:var(--text-muted); margin-top:0;">Kovanlara yapıştırmak için tüm QR etiketleri tek sayfada yazdırabilirsiniz (Anahtar: <code>${escapeHtml(token)}</code>):</p>
      <div class="grid-3">
        ${hives.map((h) => {
          const url = `${base}/?hive=${encodeURIComponent(h.id)}&t=${encodeURIComponent(token)}`;
          const svg = window.APIARY_QR ? window.APIARY_QR.toSvg(url, { size: 130 }) : '';
          return `
            <div style="background:#fff; padding:10px; border-radius:10px; border:1px solid #d97706; text-align:center;">
              ${svg}
              <div style="font-weight:800; color:var(--heading); font-size:13px; margin-top:4px;">${escapeHtml(h.name)}</div>
              ${h.title ? `<div style="font-size:10.5px; color:var(--text-muted);">${escapeHtml(h.title)}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
      <div class="modal-footer">
        <button type="button" class="btn" id="btnRefreshBatchQr">🔄 QR Yenile</button>
        <button type="button" class="btn" id="btnPrintBatchQr">🖨️ Etiketleri Yazdır</button>
        <button type="button" class="btn btn-primary" id="closeBatchQr">Kapat</button>
      </div>
    `);
    document.getElementById('closeBatchQr').onclick = closeModal;
    document.getElementById('btnPrintBatchQr').onclick = () => window.print();
    document.getElementById('btnRefreshBatchQr').onclick = () => refreshQrCodes(openBatchQrModal);
  }

  function openCalendarDayModal(isoDate) {
    const parts = String(isoDate).split('-').map(Number);
    const y = parts[0] || new Date().getFullYear();
    const mIdx = (parts[1] || 1) - 1;
    const markers = (E && typeof E.getCalendarDayMarkers === 'function')
      ? (E.getCalendarDayMarkers(state.data, y, mIdx, getMonthlyPlan, getAdjustedPlanIndex)[isoDate] || [])
      : [];
    const userEvents = (state.data.calendarEvents || []).filter((ev) => ev.date === isoDate);

    openModal(`📅 ${formatDateTr(isoDate)} — Günlük Takvim, Not & Hatırlatıcı`, `
      <div style="margin-bottom:14px;">
        <strong style="font-size:13px;">🐝 Bu Günün Otomatik Arıcılık Bilgileri & Uyarıları</strong>
        ${markers.length === 0 ? '<p style="font-size:12.5px; color:var(--text-muted); margin:6px 0;">Bu güne ait özel otomatik kayıt yok.</p>' : `
          <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
            ${markers.map((mk) => `
              <div class="alert-box ${mk.kind === 'stop' ? 'danger' : mk.kind === 'brood' ? 'success' : mk.kind === 'reminder' ? 'info' : ''}" style="margin:0; padding:8px 10px;">
                <h4>${mk.icon} ${escapeHtml(mk.title)}</h4>
                ${mk.detail ? `<p>${escapeHtml(mk.detail)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        `}
      </div>

      ${userEvents.length > 0 ? `
        <div style="margin-bottom:14px;">
          <strong style="font-size:13px;">📌 Bu Güne Eklenen Notlar & Hatırlatıcılar</strong>
          <div style="margin-top:6px;">
            ${userEvents.map((ev) => `
              <div class="timeline-row">
                <span>${ev.type === 'reminder' ? '🔔' : '📝'} <strong>${escapeHtml(ev.title)}</strong>${ev.text ? ` — ${escapeHtml(ev.text)}` : ''}</span>
                <button type="button" class="btn btn-sm btn-danger" data-del-modal-calevent="${escapeHtml(ev.id)}">Sil</button>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <form id="calDayEventForm">
        <strong style="font-size:13px;">➕ Bu Güne Not veya Hatırlatıcı Ekle</strong>
        <div class="form-grid" style="margin-top:8px;">
          <div class="field">
            <label>Kayıt Türü</label>
            <select name="type">
              <option value="reminder">🔔 Hatırlatıcı (Bildirim Uyarısı Oluşturur)</option>
              <option value="note">📝 Günlük Not</option>
            </select>
          </div>
          <div class="field">
            <label>Başlık</label>
            <input type="text" name="title" placeholder="Örn: Kovan 1 şurup ver / Ana kontrolü" required />
          </div>
        </div>
        <div class="field">
          <label>Açıklama / Detay</label>
          <textarea name="text" rows="2" placeholder="İsteğe bağlı detay..."></textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" id="closeCalDayModal">Kapat</button>
          <button type="submit" class="btn btn-primary">💾 Takvime Kaydet</button>
        </div>
      </form>
    `);

    document.getElementById('closeCalDayModal').onclick = closeModal;
    document.querySelectorAll('[data-del-modal-calevent]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-modal-calevent');
        state.data.calendarEvents = (state.data.calendarEvents || []).filter((e) => e.id !== id);
        await persistData();
        render();
        openCalendarDayModal(isoDate);
      };
    });

    const form = document.getElementById('calDayEventForm');
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const type = String(fd.get('type') || 'reminder');
        const title = String(fd.get('title') || '').trim();
        const text = String(fd.get('text') || '').trim();
        if (!title) return;
        if (!Array.isArray(state.data.calendarEvents)) state.data.calendarEvents = [];
        state.data.calendarEvents.push({
          id: `cal-${Date.now()}`,
          date: isoDate,
          type,
          title,
          text,
          notify: type === 'reminder'
        });
        await persistData();
        render();
        openCalendarDayModal(isoDate);
        showToast(type === 'reminder' ? 'Hatırlatıcı ve bildirim uyarısı eklendi!' : 'Takvim notu kaydedildi.');
      };
    }
  }

  function openTransferCheckModal() {
    const hives = state.data.hives || [];
    if (hives.length < 2) {
      showToast('Aktarım kontrolü için en az 2 kovan olmalıdır.');
      return;
    }
    openModal('🔄 Çıta, Çerçeve & Polen Tuzağı Aktarım Güvenlik Kontrolü', `
      <form id="transferCheckForm">
        <div class="form-grid">
          <div class="field">
            <label>Malzemenin Alınacağı Kovan (Kaynak)</label>
            <select id="trSrcHive">
              ${hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)} ${h.healthFlag === 'red' ? '[🚩 KIRMIZI BAYRAK]' : h.healthFlag === 'orange' ? '[🟧 TURUNCU BAYRAK]' : '[✓ Sağlıklı]'}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Malzemenin Verileceği Kovan (Hedef)</label>
            <select id="trDstHive">
              ${hives.map((h, idx) => `<option value="${escapeHtml(h.id)}" ${idx === 1 ? 'selected' : ''}>${escapeHtml(h.name)} ${h.healthFlag === 'red' ? '[🚩 KIRMIZI BAYRAK]' : h.healthFlag === 'orange' ? '[🟧 TURUNCU BAYRAK]' : '[✓ Sağlıklı]'}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Aktarılacak Malzeme</label>
            <select id="trItemType">
              <option value="Yavrulu / Ballı Çıta">Yavrulu / Ballı Çıta</option>
              <option value="Boş Çerçeve / Kabarmış Petek">Boş Çerçeve / Kabarmış Petek</option>
              <option value="Polen Tuzağı / Örtü Bezi">Polen Tuzağı / Örtü Bezi</option>
            </select>
          </div>
        </div>
        <div id="trResultBox" style="margin:10px 0;"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-primary" id="closeTransferModal">Kapat</button>
        </div>
      </form>
    `);
    const updateCheck = () => {
      const sH = hives.find((h) => h.id === document.getElementById('trSrcHive').value);
      const dH = hives.find((h) => h.id === document.getElementById('trDstHive').value);
      const item = document.getElementById('trItemType').value;
      const box = document.getElementById('trResultBox');
      if (!sH || !dH || !box) return;
      const sFlag = sH.healthFlag && sH.healthFlag !== 'none';
      const dFlag = dH.healthFlag && dH.healthFlag !== 'none';
      if (sFlag || dFlag) {
        box.innerHTML = `
          <div class="alert-box danger">
            <h4>⛔ BULAŞMA & HASTALIK AKTARIM RİSKİ!</h4>
            <p>${sFlag ? `<strong>${escapeHtml(sH.name)}</strong> ${sH.healthFlag === 'red' ? 'KIRMIZI (Tedavi/Karantina)' : 'TURUNCU (Riskli)'} bayraklıdır. ` : ''}
            ${dFlag ? `<strong>${escapeHtml(dH.name)}</strong> ${dH.healthFlag === 'red' ? 'KIRMIZI' : 'TURUNCU'} bayraklıdır. ` : ''}
            <strong>${escapeHtml(item)}</strong> aktarımı Amerikan/Avrupa Yavru Çürüklüğü, Varroa veya Nosema sporlarını diğer kovana taşıyabilir. <strong>Aktarım KESİNLİKLE ÖNERİLMEZ!</strong></p>
          </div>
        `;
      } else {
        box.innerHTML = `<div class="alert-box success"><h4>✅ Güvenli Aktarım</h4><p>Her iki kovan da sağlıklı (bayraksız) görünmektedir. <strong>${escapeHtml(item)}</strong> aktarımı öncesi el demiri ve eldiven temizliğine dikkat ederek aktarım yapabilirsiniz.</p></div>`;
      }
    };
    ['trSrcHive', 'trDstHive', 'trItemType'].forEach((id) => {
      document.getElementById(id).onchange = updateCheck;
    });
    updateCheck();
    document.getElementById('closeTransferModal').onclick = closeModal;
  }

  function openAddLocationModal() {
    openModal('🗺️ Yeni Konaklama / Arılık Lokasyonu Ekle', `
      <form id="addLocForm">
        <div class="form-grid">
          <div class="field"><label>Lokasyon Adı</label><input type="text" name="name" required placeholder="Örn: Kazdağları Kestane Yaylası" /></div>
          <div class="field"><label>Bölge / İl</label><input type="text" name="regionName" required placeholder="Örn: Balıkesir / Ege" /></div>
          <div class="field"><label>Baskın Flora</label><input type="text" name="floraType" required placeholder="Örn: Kestane, Kekik, Çam" /></div>
          <div class="field"><label>Ortalama Verim (kg/kovan)</label><input type="number" name="avgYieldKgPerHive" min="1" max="100" value="20" /></div>
          <div class="field"><label>Harita Yatay Konum (% 10–90)</label><input type="number" name="mapX" min="8" max="92" value="35" /></div>
          <div class="field"><label>Harita Dikey Konum (% 15–85)</label><input type="number" name="mapY" min="15" max="85" value="45" /></div>
        </div>
        <div class="field"><label>Pik Çiçeklenme Ayları (1–12 virgülle, ör: 6,7)</label><input type="text" name="peakMonths" value="6,7" /></div>
        <div class="field"><label>Notlar</label><textarea name="notes" rows="2"></textarea></div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Lokasyonu Ekle</button>
        </div>
      </form>
    `);
    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('addLocForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const peaks = String(fd.get('peakMonths')).split(',').map((x) => Number(x.trim()) - 1).filter((n) => n >= 0 && n <= 11);
      const id = `loc-${Date.now()}`;
      if (!Array.isArray(state.data.apiaryLocations)) state.data.apiaryLocations = [];
      state.data.apiaryLocations.push({
        id,
        name: String(fd.get('name')).trim(),
        regionName: String(fd.get('regionName')).trim(),
        floraType: String(fd.get('floraType')).trim(),
        mapX: Number(fd.get('mapX') || 40),
        mapY: Number(fd.get('mapY') || 45),
        bloomMonths: peaks,
        peakMonths: peaks,
        avgYieldKgPerHive: Number(fd.get('avgYieldKgPerHive') || 20),
        yearlyYields: [{ year: new Date().getFullYear(), kgPerHive: Number(fd.get('avgYieldKgPerHive') || 20), note: 'İlk kayıt' }],
        notes: String(fd.get('notes')).trim()
      });
      state.selectedLocationId = id;
      await persistData();
      closeModal();
      render();
      showToast('Konaklama lokasyonu eklendi.');
    };
  }

  function openAddLineageModal() {
    const hives = state.data.hives || [];
    if (hives.length === 0) return;
    openModal('🧬 Yeni Soy / Ana Arı Üretim Kaydı Ekle', `
      <form id="lineageForm">
        <div class="form-grid">
          <div class="field"><label>Tarih</label><input type="date" name="date" value="${getTodayIso()}" required /></div>
          <div class="field">
            <label>Ana Kaynağı (Larva / Ana Memesi Alınan Kovan)</label>
            <select name="sourceHiveId">${hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}</select>
          </div>
          <div class="field">
            <label>Üreten / Besleyen Kovan (Başlatıcı/Bitirici)</label>
            <select name="rearingHiveId">
              <option value="">Doğrudan Kaynakta</option>
              ${hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Hedef / Yerleştirilen Kovan</label>
            <select name="targetHiveId">${hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Üretim Yöntemi</label><input type="text" name="method" value="Larva Transferi / Ana Memesi" required /></div>
        </div>
        <div class="field"><label>Soy Notu</label><input type="text" name="note" placeholder="Örn: Sakin huylu damızlıktan üretildi" /></div>
        <div class="modal-footer">
          <button type="button" class="btn" id="cancelModal">İptal</button>
          <button type="submit" class="btn btn-primary">Soy Zincirine Ekle</button>
        </div>
      </form>
    `);
    document.getElementById('cancelModal').onclick = closeModal;
    document.getElementById('lineageForm').onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const srcId = String(fd.get('sourceHiveId'));
      const rearId = String(fd.get('rearingHiveId'));
      const tgtId = String(fd.get('targetHiveId'));
      if (!Array.isArray(state.data.lineageRecords)) state.data.lineageRecords = [];
      state.data.lineageRecords.push({
        id: `lin-${Date.now()}`,
        date: String(fd.get('date')),
        sourceHiveId: srcId,
        rearingHiveId: rearId,
        targetHiveId: tgtId,
        method: String(fd.get('method')).trim(),
        note: String(fd.get('note')).trim()
      });
      const tgtHive = hives.find((h) => h.id === tgtId);
      if (tgtHive && tgtId !== srcId) {
        tgtHive.parentHiveId = srcId;
        tgtHive.rearingHiveId = rearId;
        tgtHive.lineageNote = String(fd.get('note')).trim() || `${(hives.find((x) => x.id === srcId) || {}).name || srcId} soyundan üretildi`;
      }
      await persistData();
      closeModal();
      render();
      showToast('Soy ağacı kaydı eklendi.');
    };
  }

  const TAB_META = {
    alerts: { title: 'Uyarılar & Bildirimler', sub: 'Hava tahminleri, çiçeklenme/kesme dönemleri, takvim hatırlatıcıları ve koloni uyarıları' },
    dashboard: { title: 'Genel Bakış', sub: 'Kovanlarınızın anlık özeti, canlı hava durumu, biyolojik hatırlatıcılar ve görevler' },
    hives: { title: 'Kovan, Kat & Çıta Yönetimi', sub: 'Kovan kat/çıta düzeni, kapalı/açık yavru oranları, doğru dizilim rehberi ve QR/NFC etiketleri' },
    health_card: { title: 'Kovan Sağlık Karnesi', sub: 'Her kovanın özel başlığı, tüm geçmişi, puanlaması ve sesli saha notları tek bakışta' },
    calendar: { title: 'Mevsimsel Arıcılık Takvimi', sub: 'Bölgenize göre besleme, oğul, bal akımı ve kışa hazırlık zamanları' },
    flora: { title: 'Çiçekler, Nektar Akımı & Arı Uçuşu', sub: 'Bölgenize özel çiçeklenme takvimi, saatlik/günlük arı çalışma durumu ve geçen yılla fark' },
    feeding: { title: 'Besleme Rehberi & Hava Kontrolü', sub: 'İnternetten 30 dakikada bir güncellenen hava durumu, besleme takvimi ve şurup hesabı' },
    swarm: { title: 'Oğul, Bölme & Koloni Soy Ağacı', sub: 'Bölme önericisi, 3-5-8 ana arı gelişim takibi ve çok kuşaklı soy ağacı' },
    diseases: { title: 'Hastalık Erken Uyarı & Bayraklar', sub: 'Belirti kontrol asistanı, fiziksel saha işaretleri, kırmızı/turuncu bayrak ve aktarım uyarısı' },
    locations: { title: 'Konaklama Lokasyonları & Flora Haritası', sub: 'Kestane, ayçiçeği, çam ve yayla konaklamaları, çiçeklenme takvimi ve geçmiş verim' },
    yield: { title: 'En Yüksek Verim & Kışa Hazırlık', sub: 'Maksimum bal verimi stratejileri ve adım adım kışlatma kontrolü' },
    records: { title: 'Hasat, Gelir-Gider & Depo Envanteri', sub: 'Bal/polen/propolis/arı sütü hasadı, net kârlılık analizi ve depo stok uyarıları' },
    websearch: { title: 'İnternet Arama Motoru', sub: 'Arıcılık mevzuatı, haberler, hibeler, bilimsel yayınlar ve genel arıcılıkta canlı web araması' },
    news: { title: 'Günlük Arıcılık Haberleri', sub: 'İnternetten günlük olarak çekilen Türkiye ve dünya arıcılık gündemi' },
    science: { title: 'Bilimsel Çalışmalar & Makaleler', sub: 'Günlük güncellenen akademik arıcılık araştırmaları, makale özetleri ve favoriler' },
    grants: { title: 'Arıcı Hibeleri & Desteklemeler (Yıllık)', sub: 'Arıcılar Birliği (TAB) üyeleri için yıllık kovan destekleri, TKDK/IPARD hibeleri ve canlı duyurular' },
    guide_basics: { title: 'Temel Arıcılık, Irklar & Kovan Ölçüleri', sub: '16–21–24 gelişim kuralı, 10 arı ırkı fayda/zarar analizi, Langstroth ölçüleri ve ilk yardım' },
    guide_management: { title: 'Ana Arı & Koloni Yönetimi', sub: 'Kovan birleştirme/ayırma, Doolittle ana üretimi, kafesle ana verme, organik varroa ve kışlama' },
    guide_products: { title: 'Bal Kalitesi & Arı Ürünleri', sub: 'Türk Gıda Kodeksi, sağım, arı sütü, polen, propolis, perga, apilarnil ve arı zehri üretimi' },
    guide_legal: { title: 'Yasal Mevzuat & Kayıt (AKS)', sub: 'Anlık güncellenen mevzuat takibi, Arıcılık Yönetmeliği, TÜRKVET/AKS, sarı plaka ve Bal Tebliği' },
    settings: { title: 'Ayarlar, Tema, Hız, Yazı Tipi & iPhone Mobil', sub: 'Gündüz/akşamüstü/gece modu, hız, yazı tipi/boyutu/rengi, tema, hava kontrolü ve iPhone PWA eşleştirme' },
    general_notes: { title: 'Genel Notlar', sub: 'Arılık genel notları, sezon planı ve malzeme defteri' }
  };

  function getSyncedNow() {
    return new Date(Date.now() + Number(state.internetTimeOffsetMs || 0));
  }

  function updateClockUi() {
    const now = getSyncedNow();
    const dateStr = now.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const todayEl = document.getElementById('sidebarToday');
    const timeEl = document.getElementById('sidebarTime');
    if (todayEl) todayEl.textContent = `Tarih: ${dateStr}`;
    if (timeEl) {
      timeEl.innerHTML = `Saat: ${escapeHtml(timeStr)} <span style="font-size:10px; opacity:0.85;" title="${escapeHtml(state.internetTimeSynced ? `İnternet saati senkron (${state.internetTimeSource})` : 'Sistem saati')}">${state.internetTimeSynced ? '🌐' : '🕒'}</span>`;
    }
  }

  async function syncInternetTime() {
    if (!window.apiaryBridge || !window.apiaryBridge.fetchInternetTime) return;
    try {
      const res = await window.apiaryBridge.fetchInternetTime();
      if (res && res.ok) {
        state.internetTimeOffsetMs = Number(res.offsetMs || 0);
        state.internetTimeSynced = true;
        state.internetTimeSource = res.source || 'İnternet';
        updateClockUi();
      }
    } catch (_e) {}
  }

  async function syncWeatherFromInternet(forceAuto = false, extraPayload = {}) {
    if (!window.apiaryBridge || !window.apiaryBridge.fetchWeather) {
      if (forceAuto) showToast('Hava durumu servisi bu sürümde kullanılamıyor.');
      return false;
    }
    const s = state.data.settings;
    if (s.weatherAutoSync === false && !forceAuto) return false;
    try {
      const hasExtraLoc = Boolean(extraPayload.autoLocate || extraPayload.customQuery);
      const res = await window.apiaryBridge.fetchWeather({
        city: s.city || 'İstanbul',
        district: s.district || 'Silivri',
        ...((!hasExtraLoc && s.lat != null && s.lon != null) ? { lat: s.lat, lon: s.lon } : {}),
        ...extraPayload
      });
      if (res && res.ok) {
        if (forceAuto) {
          s.weatherManualOverride = false;
        }
        if (res.lat != null && res.lon != null && (hasExtraLoc || s.lat == null || s.lon == null)) {
          s.lat = Number(res.lat);
          s.lon = Number(res.lon);
        }
        if (res.elevation != null && !Number.isNaN(Number(res.elevation))) {
          const elev = Math.round(Number(res.elevation));
          s.realAltitudeMeters = elev;
          s.altitude = elev >= 1000 ? 'yuksek' : elev >= 400 ? 'orta' : 'alcak';
        }
        const prevLocKey = `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase();
        if (extraPayload.autoLocate || extraPayload.customQuery) {
          if (res.detectedCity) {
            s.city = res.detectedCity;
            const inferredReg = inferRegionFromCity(res.detectedCity);
            if (inferredReg) s.region = inferredReg;
          }
          if (res.detectedDistrict) s.district = res.detectedDistrict;
          s.customLocationLabel = extraPayload.customQuery
            ? String(extraPayload.customQuery).trim()
            : (res.resolvedName || [res.detectedDistrict, res.detectedCity].filter(Boolean).join(', '));
          s.locationUpdatedAt = new Date().toISOString();
          state.selectedFloraZoneId = null;
        } else if (s.city) {
          const inferredReg = inferRegionFromCity(s.city);
          if (inferredReg) s.region = inferredReg;
        }
        const newLocKey = `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase();
        await persistData();
        if (!s.weatherManualOverride || forceAuto) {
          state.weatherTemp = res.temp;
          state.weatherWind = res.wind;
          state.weatherRain = res.rain;
        }
        state.weatherHumidity = res.humidity;
        state.weatherWindKmh = res.windKmh;
        state.weatherDesc = res.weatherDesc;
        state.weatherCode = res.weatherCode || 0;
        state.weatherPrecipMm = Number(res.precipMm || 0);
        state.weatherHourly = Array.isArray(res.hourly) ? res.hourly : [];
        state.weatherDaily = res.daily || [];
        if (res.climateShiftDays != null && !Number.isNaN(Number(res.climateShiftDays))) {
          state.climateShiftDays = Number(res.climateShiftDays);
        }
        if (res.climateShiftSource) state.climateShiftSource = res.climateShiftSource;
        state.weatherUpdatedAt = new Date().toISOString();
        render();
        if (!(extraPayload.autoLocate || extraPayload.customQuery) && forceAuto) {
          showToast('✅ Hava durumu güncellendi.');
        }
        if (extraPayload.autoLocate || extraPayload.customQuery) {
          showToast(`Konum güncellendi: ${res.resolvedName || ''} (${s.realAltitudeMeters != null ? s.realAltitudeMeters + ' m rakım' : ''})`);
          if (newLocKey !== prevLocKey) {
            researchRegionalFlora(true).catch(() => {});
          }
        }
        return true;
      }
      if (forceAuto || extraPayload.autoLocate || extraPayload.customQuery) {
        showToast((res && res.error) ? `Hava durumu alınamadı: ${res.error}` : 'Konum veya hava durumu alınamadı. İnternet bağlantısını kontrol edin.');
      }
      return false;
    } catch (e) {
      if (forceAuto) showToast('Hava durumu alınamadı: ' + ((e && e.message) || e));
      return false;
    }
  }

  function updateNewsTicker() {
    const bar = document.getElementById('newsTickerBar');
    const lbl = document.getElementById('newsTickerLabel');
    const track = document.getElementById('newsTickerTrack');
    if (!track || !bar) return;

    // Yalnızca doğrudan kovan sağlığını / güvenliğini tehdit eden kritik (danger) uyarılarda görünür
    const criticalAlerts = state.data ? getActiveDesktopAlerts().filter((a) => a.type === 'danger') : [];
    if (criticalAlerts.length === 0) {
      bar.classList.remove('has-alerts', 'ticker-visible');
      bar.style.display = 'none';
      track.innerHTML = '';
      state._lastTickerCriticalSig = '';
      return;
    }

    const sig = criticalAlerts.map((a) => a.title).join('|');
    if (sig === state._lastTickerCriticalSig) return;
    state._lastTickerCriticalSig = sig;

    bar.classList.add('has-alerts', 'ticker-visible');
    bar.style.display = 'flex';
    if (lbl) lbl.textContent = '🚨 KRİTİK UYARI';

    track.innerHTML = criticalAlerts.map((a, idx) => `
      <span class="ticker-item" data-ticker-idx="${idx}" data-ticker-tab="alerts">
        <span class="badge badge-red">🚨 KRİTİK</span>
        <span>${escapeHtml(a.title)} — ${escapeHtml(a.text || '')}</span>
      </span>
    `).join('');

    // 3 tur kaydıktan sonra kendiliğinden kapansın
    track.style.animation = 'none';
    void track.offsetWidth;
    track.style.animation = '';
    track.onanimationend = () => {
      bar.classList.remove('ticker-visible');
      bar.style.display = 'none';
    };

    track.querySelectorAll('.ticker-item').forEach((el) => {
      el.onclick = () => {
        state.activeTab = 'alerts';
        render();
      };
    });
  }

  async function syncNewsFromInternet(manualTrigger = false) {
    if (!window.apiaryBridge || !window.apiaryBridge.fetchNews) return;
    state.newsLoading = true;
    if (state.activeTab === 'news') render();
    try {
      const res = await window.apiaryBridge.fetchNews();
      if (res && res.ok) {
        state.newsItems = res.items || [];
        state.newsFetchedAt = res.fetchedAt || new Date().toISOString();
        if (manualTrigger) showToast(`📰 ${state.newsItems.length} güncel arıcılık haberi getirildi!`);
      } else if (manualTrigger) {
        showToast('Haberler alınamadı, internet bağlantısını kontrol edin.');
      }
    } finally {
      state.newsLoading = false;
      if (state.activeTab === 'news') render();
    }
  }

  async function syncLegalFromInternet(notifyOnNew = false) {
    if (!window.apiaryBridge || !window.apiaryBridge.fetchLegalUpdates) return;
    state.legalLoading = true;
    if (state.activeTab === 'guide_legal') render();
    try {
      const res = await window.apiaryBridge.fetchLegalUpdates();
      if (res && res.ok) {
        state.legalUpdates = res.items || [];
        state.legalFetchedAt = res.fetchedAt || new Date().toISOString();
        const seen = state.data.seenLegalIds || [];
        const unseen = state.legalUpdates.filter((u) => !seen.includes(u.id));
        if (notifyOnNew && unseen.length > 0) {
          showToast(`⚖️ Mevzuatta ${unseen.length} yeni gelişme bulundu!`);
        }
      }
    } finally {
      state.legalLoading = false;
      updateNewsTicker();
      render();
    }
  }

  async function syncGrantsFromInternet(notifyOnNew = false) {
    if (!window.apiaryBridge || !window.apiaryBridge.fetchGrants) return;
    state.grantsLoading = true;
    if (state.activeTab === 'grants') render();
    try {
      const res = await window.apiaryBridge.fetchGrants();
      if (res && res.ok) {
        state.grantUpdates = res.items || [];
        state.grantsFetchedAt = res.fetchedAt || new Date().toISOString();
        const seen = state.data.seenGrantIds || [];
        const unseen = state.grantUpdates.filter((g) => !seen.includes(g.id));
        if (notifyOnNew && unseen.length > 0) {
          showToast(`🏛️ ${unseen.length} yeni arıcılık hibe/destek duyurusu bulundu!`);
        } else if (notifyOnNew && state.activeTab === 'grants') {
          showToast(`🏛️ ${state.grantUpdates.length} güncel hibe/destek kaydı kontrol edildi.`);
        }
      }
    } finally {
      state.grantsLoading = false;
      updateNewsTicker();
      render();
    }
  }

  async function syncScienceFromInternet(query = '') {
    if (!window.apiaryBridge || !window.apiaryBridge.fetchScience) return;
    state.scienceLoading = true;
    if (state.activeTab === 'science') render();
    try {
      const res = await window.apiaryBridge.fetchScience(query);
      if (res && res.ok) {
        state.scienceItems = res.items || [];
        state.scienceFetchedAt = res.fetchedAt || new Date().toISOString();
      }
    } finally {
      state.scienceLoading = false;
      if (state.activeTab === 'science') render();
    }
  }

  async function runWebSearch(query, scope = 'all') {
    const q = String(query || '').trim();
    if (!q) return;
    state.webSearchQuery = q;
    state.webSearchScope = scope || 'all';
    state.webSearchLoading = true;
    state.webSearchError = '';
    render();
    if (!window.apiaryBridge || !window.apiaryBridge.searchWeb) {
      state.webSearchLoading = false;
      state.webSearchError = 'İnternet arama köprüsü kullanılamıyor.';
      render();
      return;
    }
    try {
      const res = await window.apiaryBridge.searchWeb({ query: q, scope: state.webSearchScope });
      if (res && res.ok) {
        state.webSearchResults = res.results || [];
      } else {
        state.webSearchResults = [];
        state.webSearchError = (res && res.error) || 'Arama sırasında bir hata oluştu.';
      }
    } catch (err) {
      state.webSearchError = err.message;
    } finally {
      state.webSearchLoading = false;
      render();
    }
  }

  function syncMusicUi() {
    const s = (state.data && state.data.settings) || {};
    if (M && typeof M.setCustomTracks === 'function') {
      M.setCustomTracks(s.customMusicFiles || []);
    }
    const allTracks = (M && M.getAllTracks) ? M.getAllTracks() : ((M && M.TRACKS) || []);
    const playing = M && M.isPlaying();
    const btnTop = document.getElementById('btnMusicToggle');
    const selTop = document.getElementById('selectMusicTrack');
    const volTop = document.getElementById('musicVolumeSlider');
    if (btnTop) {
      btnTop.textContent = playing ? '🔊 Çalıyor' : '🔇 Müzik';
      btnTop.classList.toggle('btn-green', Boolean(playing));
    }
    if (selTop && allTracks.length > 0) {
      selTop.innerHTML = allTracks.map((tr) => `<option value="${escapeHtml(tr.id)}">${escapeHtml(tr.name)}</option>`).join('');
    }
    const validTrack = allTracks.some((t) => t.id === s.musicTrack) ? s.musicTrack : (allTracks[0] ? allTracks[0].id : 'classical-canon');
    if (selTop) selTop.value = validTrack;
    if (volTop && s.musicVolume != null) volTop.value = String(Math.round(Number(s.musicVolume) * 100));
  }

  async function toggleMusicState() {
    const s = state.data.settings;
    const allTracks = M && M.getAllTracks ? M.getAllTracks() : ((M && M.TRACKS) || []);
    const track = allTracks.some((t) => t.id === s.musicTrack) ? s.musicTrack : 'classical-moonlight';
    const vol = s.musicVolume != null ? Number(s.musicVolume) : 0.35;
    if (M.isPlaying()) {
      M.setPlaying(false);
      s.musicEnabled = false;
      showToast('Müzik durduruldu.');
    } else {
      M.setTrack(track);
      M.setVolume(vol);
      M.setPlaying(true);
      s.musicEnabled = true;
      showToast('Müzik başlatıldı.');
    }
    syncMusicUi();
    await persistData();
    if (state.activeTab === 'settings') render();
  }

  async function stepMusicTrack(dir) {
    if (!M) return;
    const nextId = dir < 0 ? M.prevTrack() : M.nextTrack();
    state.data.settings.musicTrack = nextId;
    if (!M.isPlaying()) {
      M.setVolume(state.data.settings.musicVolume != null ? Number(state.data.settings.musicVolume) : 0.35);
      M.setPlaying(true);
      state.data.settings.musicEnabled = true;
    }
    syncMusicUi();
    await persistData();
    if (state.activeTab === 'settings') render();
    const tr = (M.getAllTracks ? M.getAllTracks() : (M.TRACKS || [])).find((t) => t.id === nextId);
    if (tr) showToast(`Çalınıyor: ${tr.name}`);
  }

  async function stopMusicState() {
    if (!M) return;
    M.setPlaying(false);
    state.data.settings.musicEnabled = false;
    syncMusicUi();
    await persistData();
    if (state.activeTab === 'settings') render();
    showToast('Müzik durduruldu.');
  }

  function updateCalculator() {
    const hivesEl = document.getElementById('calcHives');
    const ratioEl = document.getElementById('calcRatio');
    const perHiveEl = document.getElementById('calcPerHive');
    const resEl = document.getElementById('calcResult');
    if (!hivesEl || !ratioEl || !perHiveEl || !resEl) return;

    const count = Math.max(1, Number(hivesEl.value || 1));
    const perHive = Math.max(0.1, Number(perHiveEl.value || 0.5));
    const totalLiters = count * perHive;
    const ratio = ratioEl.value;

    const sugarKg = ratio === '1:1' ? totalLiters * 0.625 : totalLiters * 0.89;
    const waterL = ratio === '1:1' ? totalLiters * 0.625 : totalLiters * 0.445;

    resEl.innerHTML = `
      <h4>Toplam Hazırlanacak Şurup: ${totalLiters.toFixed(1)} Litre (${ratio})</h4>
      <p>Gereken Malzeme: <strong>${sugarKg.toFixed(2)} kg toz şeker</strong> + <strong>${waterL.toFixed(2)} litre temiz su</strong></p>
    `;
  }

  function updateSplitPreview() {
    const srcEl = document.getElementById('splitSourceSelect');
    const broodEl = document.getElementById('splitBroodInput');
    const foodEl = document.getElementById('splitFoodInput');
    const queenEl = document.getElementById('splitQueenMethod');
    const box = document.getElementById('splitPreviewBox');
    if (!srcEl || !broodEl || !foodEl || !queenEl || !box) return;

    const hive = state.data.hives.find((h) => h.id === srcEl.value);
    if (!hive) return;
    const takeTotal = Number(broodEl.value || 0) + Number(foodEl.value || 0);
    const currentTotal = getHiveTotalFrames(hive);
    const remaining = currentTotal - takeTotal;

    box.innerHTML = `
      <h4>Bölme Özeti: ${escapeHtml(hive.name)} → Yeni Kovan</h4>
      <p>
        Kaynak kovandan toplam <strong>${takeTotal} arılı çıta</strong> (${Number(broodEl.value)} yavrulu + ${Number(foodEl.value)} ballı/polenli) alınacak.
        Kaynak kovanda yaklaşık <strong>${Math.max(0, remaining)} arılı çıta</strong> kalacaktır.
        ${remaining < 8 ? ' <strong>Uyarı: Kaynak kovanda 8 çıtanın altına düşmemeniz önerilir.</strong>' : ' Kaynak kovan gücünü rahatça korur.'}
        Seçilen yöntem: <strong>${escapeHtml(queenEl.value)}</strong>.
      </p>
    `;
  }

  function bindTabEvents() {
    document.querySelectorAll('[data-subtab-group]').forEach((btn) => {
      btn.onclick = () => {
        const group = btn.getAttribute('data-subtab-group');
        const tab = btn.getAttribute('data-subtab');
        state.subTabs = state.subTabs || {};
        state.subTabs[group] = tab;
        document.querySelectorAll(`[data-subtab-group="${group}"]`).forEach((b) => b.classList.toggle('active', b === btn));
        document.querySelectorAll(`[data-subtab-panel-group="${group}"]`).forEach((p) => p.classList.toggle('active', p.getAttribute('data-subtab-panel') === tab));
      };
    });
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.onclick = () => {
        state.activeTab = btn.getAttribute('data-goto');
        render();
      };
    });
    document.querySelectorAll('[data-open-flora]').forEach((el) => {
      el.onclick = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        state.activeTab = 'flora';
        render();
        const mc = document.getElementById('mainContent');
        if (mc) mc.scrollTop = 0;
        if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
      };
    });
    const btnRefreshFloraWeather = document.getElementById('btnRefreshFloraWeather');
    if (btnRefreshFloraWeather) {
      btnRefreshFloraWeather.onclick = async () => {
        if (btnRefreshFloraWeather.disabled) return;
        btnRefreshFloraWeather.disabled = true;
        btnRefreshFloraWeather.textContent = '⏳ Güncelleniyor...';
        showToast('İnternetten güncel hava durumu alınıyor...');
        try {
          await syncWeatherFromInternet(true);
        } finally {
          const again = document.getElementById('btnRefreshFloraWeather');
          if (again) { again.disabled = false; again.textContent = '🔄 Hava Güncelle'; }
        }
      };
    }
    const btnResearchFloraAi = document.getElementById('btnResearchFloraAi');
    if (btnResearchFloraAi) {
      btnResearchFloraAi.onclick = () => researchRegionalFlora(false);
    }
    const btnAddCustomFlower = document.getElementById('btnAddCustomFlower');
    if (btnAddCustomFlower) {
      btnAddCustomFlower.onclick = () => openFlowerEditModal('');
    }
    const btnResetFloraDefault = document.getElementById('btnResetFloraDefault');
    if (btnResetFloraDefault) {
      btnResetFloraDefault.onclick = async () => {
        if (!confirm('Özel / AI çiçek listeniz silinip bölge varsayılan şablonuna dönülecek. Onaylıyor musunuz?')) return;
        delete state.data.settings.customFlora;
        await persistData();
        render();
        showToast('Bölge varsayılan çiçek listesine dönüldü.');
      };
    }
    document.querySelectorAll('[data-edit-flower]').forEach((btn) => {
      btn.onclick = () => openFlowerEditModal(btn.getAttribute('data-edit-flower'));
    });
    document.querySelectorAll('[data-del-flower]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-flower');
        const copy = getActiveFloraListCopy();
        const target = copy.flowers.find((f) => f.id === id);
        if (!target) return;
        if (copy.flowers.length <= 1) {
          showToast('Listede en az 1 çiçek kalmalıdır.');
          return;
        }
        if (!confirm(`"${target.name}" listeden silinsin mi?`)) return;
        const s = state.data.settings;
        const nextFlowers = copy.flowers.filter((f) => f.id !== id);
        s.customFlora = {
          profileLabel: (s.customFlora && s.customFlora.profileLabel) || copy.label,
          source: 'manual',
          locationKey: `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase(),
          updatedAt: new Date().toISOString(),
          flowers: nextFlowers
        };
        await persistData();
        render();
        showToast(`"${target.name}" silindi.`);
      };
    });

    // Tıklayarak çıta türü değiştirme (1-4 kat destekli)
    const getLayoutPropForBox = (boxKey) => {
      if (boxKey === 'broodBox') return 'broodBoxLayout';
      if (boxKey === 'super') return 'superLayout';
      if (boxKey === 'super2') return 'super2Layout';
      return 'super3Layout';
    };

    document.querySelectorAll('[data-cycle-frame]').forEach((slot) => {
      slot.onclick = async () => {
        const fKey = slot.getAttribute('data-cycle-frame');
        const [hiveId, boxKey, idxStr] = fKey.split(':');
        const hive = state.data.hives.find((h) => h.id === hiveId);
        if (!hive) return;
        state.selectedFrameKey = fKey;
        const idx = Number(idxStr);
        const prop = getLayoutPropForBox(boxKey);
        const arr = hive[prop];
        if (!Array.isArray(arr)) return;
        const current = arr[idx] || 'bos';
        const pos = FRAME_TYPES.findIndex((f) => f.id === current);
        const next = FRAME_TYPES[(pos + 1) % FRAME_TYPES.length].id;
        arr[idx] = next;
        syncHiveCountsFromLayouts(hive);
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-unlift-frames]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        state.selectedFrameKey = null;
        render();
      };
    });

    document.querySelectorAll('[data-frame-adj]').forEach((btn) => {
      btn.onclick = async () => {
        const [hiveId, boxKey, deltaStr] = btn.getAttribute('data-frame-adj').split(':');
        const hive = state.data.hives.find((h) => h.id === hiveId);
        if (!hive) return;
        const cap = state.data.settings.hiveFrameCapacity || 10;
        const delta = Number(deltaStr);
        const prop = getLayoutPropForBox(boxKey);
        const arr = hive[prop];
        if (!Array.isArray(arr)) return;
        if (delta > 0) {
          const emptyIdx = arr.findIndex((t) => t === 'bos');
          if (emptyIdx >= 0) arr[emptyIdx] = boxKey === 'broodBox' ? 'yavrulu' : 'balli';
        } else {
          for (let i = cap - 1; i >= 0; i--) {
            if (arr[i] !== 'bos') {
              arr[i] = 'bos';
              break;
            }
          }
        }
        syncHiveCountsFromLayouts(hive);
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-unlift-frames]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        state.selectedFrameKey = null;
        render();
      };
    });

    // Kovan başına kat sayısı artırma/azaltma (1-4 kat)
    document.querySelectorAll('[data-story-adj]').forEach((btn) => {
      btn.onclick = async () => {
        const [hiveId, deltaStr] = btn.getAttribute('data-story-adj').split(':');
        const hive = state.data.hives.find((h) => h.id === hiveId);
        if (!hive) return;
        const nextStories = Math.min(4, Math.max(1, Number(hive.stories || 1) + Number(deltaStr)));
        if (nextStories === Number(hive.stories)) return;
        hive.stories = nextStories;
        syncHiveCountsFromLayouts(hive);
        await persistData();
        render();
        showToast(`${hive.name}: ${nextStories} katlı olarak güncellendi.`);
      };
    });

    // Hızlı kovan sayısı +/- ve kapasite +/-
    const btnIncHiveCount = document.getElementById('btnIncHiveCount');
    if (btnIncHiveCount) {
      btnIncHiveCount.onclick = async () => {
        const cap = Number(state.data.settings.hiveFrameCapacity || 10);
        const idx = state.data.hives.length + 1;
        const newHive = {
          id: `kovan-${Date.now()}`,
          name: `Kovan #${idx}`,
          stories: 2,
          broodBoxFrames: Math.min(8, cap),
          superFrames: Math.min(8, cap),
          super2Frames: 0,
          super3Frames: 0,
          broodCount: 0,
          honeyPollenCount: 0,
          broodBoxLayout: makeLayoutFromCounts(Math.min(8, cap), 5, Math.min(8, cap), cap),
          superLayout: makeLayoutFromCounts(Math.min(8, cap), 0, Math.min(8, cap), cap),
          super2Layout: makeLayoutFromCounts(0, 0, 0, cap),
          super3Layout: makeLayoutFromCounts(0, 0, 0, cap),
          queenYear: new Date().getFullYear(),
          queenMarked: true,
          queenExcluder: false,
          entranceState: 'Tam Açık',
          race: 'Anadolu Arısı',
          strength: 'Güçlü',
          temperament: 'Sakin',
          status: 'Aktif',
          lastInspection: getTodayIso(),
          notes: '2 katlı yeni kovan.'
        };
        syncHiveCountsFromLayouts(newHive);
        state.data.hives.push(newHive);
        await persistData();
        render();
        showToast(`${newHive.name} eklendi.`);
      };
    }

    const btnDecHiveCount = document.getElementById('btnDecHiveCount');
    if (btnDecHiveCount) {
      btnDecHiveCount.onclick = async () => {
        if (state.data.hives.length <= 1) {
          showToast('En az 1 kovan kalmalıdır.');
          return;
        }
        const last = state.data.hives[state.data.hives.length - 1];
        if (!confirm(`Son kovan olan "${last.name}" silinsin mi?`)) return;
        state.data.hives.pop();
        await persistData();
        render();
        showToast(`${last.name} kaldırıldı.`);
      };
    }

    const btnIncCap = document.getElementById('btnIncCap');
    if (btnIncCap) {
      btnIncCap.onclick = async () => {
        const cur = Number(state.data.settings.hiveFrameCapacity || 10);
        if (cur >= 12) return;
        state.data.settings.hiveFrameCapacity = cur + 1;
        resizeAllHiveLayouts(cur + 1);
        await persistData();
        render();
        showToast(`Kat kapasitesi ${cur + 1} çıta oldu.`);
      };
    }

    const btnDecCap = document.getElementById('btnDecCap');
    if (btnDecCap) {
      btnDecCap.onclick = async () => {
        const cur = Number(state.data.settings.hiveFrameCapacity || 10);
        if (cur <= 8) return;
        state.data.settings.hiveFrameCapacity = cur - 1;
        resizeAllHiveLayouts(cur - 1);
        await persistData();
        render();
        showToast(`Kat kapasitesi ${cur - 1} çıta oldu.`);
      };
    }

    const btnBulkConfigure = document.getElementById('btnBulkConfigure');
    if (btnBulkConfigure) btnBulkConfigure.onclick = openBulkConfigureModal;

    document.querySelectorAll('[data-inspect-hive]').forEach((btn) => {
      btn.onclick = () => openInspectionModal(btn.getAttribute('data-inspect-hive'));
    });

    document.querySelectorAll('[data-edit-hive]').forEach((btn) => {
      btn.onclick = () => {
        const hive = state.data.hives.find((h) => h.id === btn.getAttribute('data-edit-hive'));
        if (hive) openHiveModal(hive);
      };
    });

    document.querySelectorAll('[data-delete-hive]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-delete-hive');
        const hive = state.data.hives.find((h) => h.id === id);
        if (!hive) return;
        if (!confirm(`"${hive.name}" kovanını silmek istediğinize emin misiniz?`)) return;
        state.data.hives = state.data.hives.filter((h) => h.id !== id);
        await persistData();
        render();
        showToast('Kovan silindi.');
      };
    });

    document.querySelectorAll('[data-toggle-story]').forEach((btn) => {
      btn.onclick = async () => {
        const hive = state.data.hives.find((h) => h.id === btn.getAttribute('data-toggle-story'));
        if (!hive) return;
        hive.stories = hive.stories >= 2 ? 1 : 2;
        if (hive.stories === 1) {
          hive.superLayout = hive.superLayout.map(() => 'bos');
        }
        syncHiveCountsFromLayouts(hive);
        await persistData();
        render();
        showToast(`${hive.name} kat durumu ${hive.stories} katlı olarak güncellendi.`);
      };
    });

    document.querySelectorAll('[data-toggle-excluder]').forEach((btn) => {
      btn.onclick = async () => {
        const hive = state.data.hives.find((h) => h.id === btn.getAttribute('data-toggle-excluder'));
        if (!hive) return;
        hive.queenExcluder = !hive.queenExcluder;
        await persistData();
        render();
        showToast(`${hive.name}: Ana arı ızgarası ${hive.queenExcluder ? 'takıldı' : 'kaldırıldı'}.`);
      };
    });

    document.querySelectorAll('[data-cycle-entrance]').forEach((btn) => {
      btn.onclick = async () => {
        const hive = state.data.hives.find((h) => h.id === btn.getAttribute('data-cycle-entrance'));
        if (!hive) return;
        const modes = ['Tam Açık', 'Yarı Dar', 'Kışlık Dar'];
        const nextIdx = (modes.indexOf(hive.entranceState || 'Tam Açık') + 1) % modes.length;
        hive.entranceState = modes[nextIdx];
        await persistData();
        render();
        showToast(`${hive.name} uçuş deliği: ${hive.entranceState}`);
      };
    });

    // Hızlı Görev Listesi
    const quickTaskForm = document.getElementById('quickTaskForm');
    if (quickTaskForm) {
      quickTaskForm.onsubmit = async (e) => {
        e.preventDefault();
        const input = document.getElementById('quickTaskInput');
        const title = input ? input.value.trim() : '';
        if (!title) return;
        if (!Array.isArray(state.data.tasks)) state.data.tasks = [];
        state.data.tasks.unshift({
          id: `task-${Date.now()}`,
          title,
          dueDate: getTodayIso(),
          hiveId: 'all',
          priority: 'Normal',
          done: false
        });
        await persistData();
        render();
        showToast('Görev eklendi.');
      };
    }

    document.querySelectorAll('[data-toggle-task]').forEach((cb) => {
      cb.onchange = async () => {
        const id = cb.getAttribute('data-toggle-task');
        const task = (state.data.tasks || []).find((t) => t.id === id);
        if (!task) return;
        task.done = cb.checked;
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-del-task]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-task');
        state.data.tasks = (state.data.tasks || []).filter((t) => t.id !== id);
        await persistData();
        render();
      };
    });

    // Ana arı yetiştirme hesaplayıcı
    const qDate = document.getElementById('queenCalcDateInput');
    const qStage = document.getElementById('queenCalcStageInput');
    if (qDate && qStage) {
      qDate.onchange = () => { state.queenCalcDate = qDate.value || getTodayIso(); render(); };
      qStage.onchange = () => { state.queenCalcStage = qStage.value; render(); };
    }

    // Arıcılık rehberi kategori ve arama
    document.querySelectorAll('[data-guide-cat]').forEach((btn) => {
      btn.onclick = () => {
        state.guideCategory = btn.getAttribute('data-guide-cat');
        render();
      };
    });

    const guideSearchInput = document.getElementById('guideSearchInput');
    if (guideSearchInput) {
      guideSearchInput.oninput = (e) => {
        state.guideSearch = e.target.value;
        const cursorPos = e.target.selectionStart;
        render();
        const fresh = document.getElementById('guideSearchInput');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(cursorPos, cursorPos);
        }
      };
    }

    // Malzeme envanteri sayaçları & elle sayı girişi
    document.querySelectorAll('[data-inv-adj]').forEach((btn) => {
      btn.onclick = async () => {
        const [key, deltaStr] = btn.getAttribute('data-inv-adj').split(':');
        if (!state.data.inventory) state.data.inventory = {};
        const cur = Number(state.data.inventory[key] || 0);
        state.data.inventory[key] = Math.max(0, cur + Number(deltaStr));
        await persistData();
        render();
      };
    });
    document.querySelectorAll('[data-inv-input]').forEach((inp) => {
      inp.onchange = async () => {
        const key = inp.getAttribute('data-inv-input');
        if (!state.data.inventory) state.data.inventory = {};
        state.data.inventory[key] = Math.max(0, Number(inp.value || 0));
        await persistData();
        render();
        showToast('Depo stoğu güncellendi.');
      };
    });

    // Hava kontrol aracı + Bölge / Şehir / İlçe + Günlük Bakım + Canlı Sekme Olayları
    const locReg = document.getElementById('locRegionSelect');
    const locCity = document.getElementById('locCitySelect');
    const locDist = document.getElementById('locDistrictSelect');
    if (locReg) {
      locReg.onchange = async () => {
        const reg = locReg.value;
        state.data.settings.region = reg;
        state.data.settings.customLocationLabel = '';
        delete state.data.settings.lat;
        delete state.data.settings.lon;
        state.selectedFloraZoneId = null;
        const cities = K.PROVINCES_BY_REGION[reg] || [];
        if (cities.length > 0 && !cities.includes(state.data.settings.city)) {
          state.data.settings.city = cities[0];
          const dists = K.DISTRICTS_BY_CITY[cities[0]] || ['Merkez'];
          state.data.settings.district = dists[0];
        }
        await persistData();
        render();
        syncWeatherFromInternet(true);
      };
    }
    if (locCity) {
      locCity.onchange = async () => {
        const city = locCity.value;
        state.data.settings.city = city;
        const inf = inferRegionFromCity(city);
        if (inf) state.data.settings.region = inf;
        state.data.settings.customLocationLabel = '';
        delete state.data.settings.lat;
        delete state.data.settings.lon;
        state.selectedFloraZoneId = null;
        const dists = K.DISTRICTS_BY_CITY[city] || ['Merkez'];
        state.data.settings.district = dists[0];
        await persistData();
        render();
        syncWeatherFromInternet(true);
      };
    }
    if (locDist) {
      locDist.onchange = async () => {
        let val = locDist.value;
        if (val === '__custom__') {
          const custom = prompt('Arıcılık yaptığınız ilçe veya belde adını yazın:', state.data.settings.district || '');
          if (!custom || !custom.trim()) {
            render();
            return;
          }
          val = custom.trim();
        }
        state.data.settings.district = val;
        state.data.settings.customLocationLabel = '';
        delete state.data.settings.lat;
        delete state.data.settings.lon;
        state.selectedFloraZoneId = null;
        await persistData();
        render();
        syncWeatherFromInternet(true);
      };
    }

    const btnRefreshWeather = document.getElementById('btnRefreshWeather');
    if (btnRefreshWeather) {
      btnRefreshWeather.onclick = () => {
        showToast('İnternetten güncel hava durumu ve rakım alınıyor...');
        syncWeatherFromInternet(true);
      };
    }

    const btnToggleLocPanel = document.getElementById('btnToggleLocPanel');
    if (btnToggleLocPanel) {
      btnToggleLocPanel.onclick = () => {
        const panel = document.getElementById('locChangePanel');
        if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      };
    }
    const btnAutoLoc = document.getElementById('btnAutoDetectLocation');
    if (btnAutoLoc) {
      btnAutoLoc.onclick = () => {
        showToast('Otomatik konum ve gerçek rakım tespit ediliyor...');
        syncWeatherFromInternet(true, { autoLocate: true });
      };
    }

    const btnManualLoc = document.getElementById('btnApplyManualLocation');
    if (btnManualLoc) {
      btnManualLoc.onclick = () => {
        const inp = document.getElementById('wManualLocationInput');
        const q = inp ? inp.value.trim() : '';
        if (!q) {
          showToast('Lütfen il, ilçe veya köy adını yazın.');
          return;
        }
        showToast(`"${q}" için hava durumu ve gerçek rakım alınıyor...`);
        syncWeatherFromInternet(true, { customQuery: q });
      };
    }

    const wTemp = document.getElementById('weatherTempInput');
    const wWind = document.getElementById('weatherWindInput');
    const wRain = document.getElementById('weatherRainInput');
    if (wTemp && wWind && wRain) {
      wTemp.onchange = async () => {
        state.weatherTemp = Number(wTemp.value || 15);
        state.data.settings.weatherManualOverride = true;
        await persistData();
        render();
      };
      wWind.onchange = async () => {
        state.weatherWind = wWind.value;
        state.data.settings.weatherManualOverride = true;
        await persistData();
        render();
      };
      wRain.onchange = async () => {
        state.weatherRain = wRain.value;
        state.data.settings.weatherManualOverride = true;
        await persistData();
        render();
      };
    }

    document.querySelectorAll('[data-toggle-care]').forEach((cb) => {
      cb.onchange = async () => {
        const id = cb.getAttribute('data-toggle-care');
        const todayKey = getTodayIso();
        if (!state.data.dailyCareCompleted) state.data.dailyCareCompleted = {};
        if (!state.data.dailyCareCompleted[todayKey]) state.data.dailyCareCompleted[todayKey] = {};
        state.data.dailyCareCompleted[todayKey][id] = cb.checked;
        await persistData();
        render();
      };
    });

    // Harici bağlantıları aç
    document.querySelectorAll('[data-open-url]').forEach((btn) => {
      btn.onclick = () => {
        const url = btn.getAttribute('data-open-url');
        if (url && window.apiaryBridge && window.apiaryBridge.openExternal) {
          window.apiaryBridge.openExternal(url);
        }
      };
    });

    // İnternet Arama Motoru
    const webSearchForm = document.getElementById('webSearchForm');
    if (webSearchForm) {
      webSearchForm.onsubmit = (e) => {
        e.preventDefault();
        const q = document.getElementById('webSearchInput').value;
        const sc = document.getElementById('webSearchScopeSelect').value;
        runWebSearch(q, sc);
      };
    }
    document.querySelectorAll('[data-quick-websearch]').forEach((btn) => {
      btn.onclick = () => {
        const [q, sc] = btn.getAttribute('data-quick-websearch').split('|');
        runWebSearch(q, sc);
      };
    });

    // Günlük Haberler
    const btnRefreshNews = document.getElementById('btnRefreshNews');
    if (btnRefreshNews) btnRefreshNews.onclick = () => syncNewsFromInternet(true);
    document.querySelectorAll('[data-news-cat]').forEach((btn) => {
      btn.onclick = () => {
        state.newsCategoryFilter = btn.getAttribute('data-news-cat');
        render();
      };
    });
    const newsSearchInput = document.getElementById('newsSearchInput');
    if (newsSearchInput) {
      newsSearchInput.oninput = (e) => {
        state.newsSearch = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const fresh = document.getElementById('newsSearchInput');
        if (fresh) { fresh.focus(); fresh.setSelectionRange(pos, pos); }
      };
    }

    // Bilimsel Çalışmalar
    const btnRefreshScience = document.getElementById('btnRefreshScience');
    if (btnRefreshScience) btnRefreshScience.onclick = () => syncScienceFromInternet(state.scienceQuery);
    const scienceSearchForm = document.getElementById('scienceSearchForm');
    if (scienceSearchForm) {
      scienceSearchForm.onsubmit = (e) => {
        e.preventDefault();
        state.scienceQuery = document.getElementById('scienceSearchInput').value.trim();
        const pv = document.getElementById('sciencePreviewBox');
        if (pv) pv.style.display = 'none';
        syncScienceFromInternet(state.scienceQuery);
      };
    }
    const scienceInput = document.getElementById('scienceSearchInput');
    const sciencePreviewBox = document.getElementById('sciencePreviewBox');
    if (scienceInput && sciencePreviewBox) {
      const SCIENCE_TOPIC_SUGGESTIONS = [
        { year: 'Konu', title: 'Varroa destructor doğal ve organik asit mücadelesi' },
        { year: 'Konu', title: 'Ana arı yetiştiriciliği ve çiftleşme başarısı' },
        { year: 'Konu', title: 'Propolis üretimi, hasadı ve antimikrobiyal özellikleri' },
        { year: 'Konu', title: 'Nosema apis ve Nosema ceranae teşhis ve tedavisi' },
        { year: 'Konu', title: 'Amerikan ve Avrupa yavru çürüklüğü önleme' },
        { year: 'Konu', title: 'Arı kolonilerinde kışlatma kayıpları ve besleme' },
        { year: 'Konu', title: 'Oğul eğilimi kontrolü ve yapay bölme yöntemleri' },
        { year: 'Konu', title: 'Arı sütü (Royal Jelly) üretimi ve kalite kriterleri' },
        { year: 'Konu', title: 'Pestisit ve neonikotinoidlerin bal arılarına etkisi' },
        { year: 'Konu', title: 'Okzalik asit ve formik asit buharlaştırma dozları' },
        { year: 'Konu', title: 'Ayçiçeği ve kanola florasında bal verimi' }
      ];
      const renderPreviewItems = (list, queryStr) => {
        if (!queryStr || queryStr.length < 2) {
          sciencePreviewBox.style.display = 'none';
          return;
        }
        const matched = (list || []).slice(0, 7);
        if (matched.length === 0) {
          sciencePreviewBox.innerHTML = `<div style="padding:8px 10px; font-size:12.5px; color:var(--text, #111827); background:var(--input-bg, #ffffff); border-radius:6px;">"${escapeHtml(queryStr)}" için Enter'a basın veya 🔍 Makale Ara düğmesine tıklayın...</div>`;
          sciencePreviewBox.style.display = 'block';
          return;
        }
        sciencePreviewBox.innerHTML = matched.map((m) => `
          <div class="timeline-row" data-pv-title="${escapeHtml(m.title)}" style="cursor:pointer; margin-bottom:4px; padding:8px 10px; font-size:12.5px; background:var(--input-bg, #ffffff) !important; color:var(--text, #111827) !important; opacity:1 !important; border:1px solid var(--border); border-radius:6px;">
            <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">🔬 <strong>${escapeHtml(m.year || '')}</strong> — ${escapeHtml(m.title)}</span>
          </div>
        `).join('');
        sciencePreviewBox.style.display = 'block';
        sciencePreviewBox.querySelectorAll('[data-pv-title]').forEach((row) => {
          row.onmousedown = (ev) => {
            ev.preventDefault();
            const t = row.getAttribute('data-pv-title');
            scienceInput.value = t;
            state.scienceQuery = t;
            sciencePreviewBox.style.display = 'none';
            syncScienceFromInternet(t);
          };
        });
      };
      scienceInput.oninput = () => {
        const val = scienceInput.value.trim();
        const low = val.toLowerCase();
        const localArticles = (state.scienceItems || []).filter((a) => `${a.title} ${a.summary}`.toLowerCase().includes(low));
        const topicMatches = SCIENCE_TOPIC_SUGGESTIONS.filter((t) => t.title.toLowerCase().includes(low));
        const combined = [...localArticles, ...topicMatches];
        renderPreviewItems(combined, val);
      };
      scienceInput.onblur = () => {
        setTimeout(() => {
          const box = document.getElementById('sciencePreviewBox');
          if (box) box.style.display = 'none';
        }, 180);
      };
    }
    const scienceLangSel = document.getElementById('scienceLangFilter');
    if (scienceLangSel) {
      scienceLangSel.onchange = () => { state.scienceLangFilter = scienceLangSel.value; render(); };
    }
    const scienceYearSel = document.getElementById('scienceYearFilter');
    if (scienceYearSel) {
      scienceYearSel.onchange = () => { state.scienceYearFilter = scienceYearSel.value; render(); };
    }
    const translateScienceArticle = async (art) => {
      if (!art || !window.apiaryBridge || !window.apiaryBridge.translateToTr) return false;
      const tRes = await window.apiaryBridge.translateToTr(art.title || '');
      const sRes = art.summary ? await window.apiaryBridge.translateToTr(art.summary) : { ok: true, translated: '' };
      if (tRes && tRes.ok && tRes.translated) art.translatedTitle = tRes.translated;
      if (sRes && sRes.ok && sRes.translated) art.translatedSummary = sRes.translated;
      return Boolean(art.translatedTitle || art.translatedSummary);
    };
    document.querySelectorAll('[data-translate-article]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-translate-article');
        const art = (state.scienceItems || []).find((a) => a.id === id);
        if (!art) return;
        if (art.translatedTitle) {
          delete art.translatedTitle;
          delete art.translatedSummary;
          render();
          return;
        }
        btn.disabled = true;
        btn.textContent = '🌐 Çevriliyor...';
        const ok = await translateScienceArticle(art);
        render();
        showToast(ok ? 'Çalışma Türkçeye çevrildi.' : 'Çeviri alınamadı, internet bağlantısını kontrol edin.');
      };
    });
    const btnTranslateAllScience = document.getElementById('btnTranslateAllScience');
    if (btnTranslateAllScience) {
      btnTranslateAllScience.onclick = async () => {
        const foreign = (state.scienceItems || []).filter((a) => a.lang !== 'TR' && !a.translatedTitle);
        if (foreign.length === 0) {
          showToast('Çevrilecek yabancı makale kalmadı.');
          return;
        }
        btnTranslateAllScience.disabled = true;
        btnTranslateAllScience.textContent = '🌐 Çevriliyor...';
        let okCount = 0;
        for (const a of foreign.slice(0, 8)) {
          if (await translateScienceArticle(a)) okCount += 1;
        }
        render();
        showToast(okCount > 0 ? `${okCount} yabancı çalışma Türkçeye çevrildi!` : 'Çeviri alınamadı, internet bağlantısını kontrol edin.');
      };
    }

    document.querySelectorAll('[data-bookmark-article]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-bookmark-article');
        const art = (state.scienceItems || []).find((a) => a.id === id);
        if (!art) return;
        if (!Array.isArray(state.data.bookmarkedArticles)) state.data.bookmarkedArticles = [];
        if (!state.data.bookmarkedArticles.some((b) => b.id === id)) {
          state.data.bookmarkedArticles.unshift({ id: art.id, title: art.title, journal: art.journal, year: art.year, url: art.url });
          await persistData();
          render();
          showToast('Makale favorilere kaydedildi.');
        }
      };
    });
    document.querySelectorAll('[data-unbookmark-article]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-unbookmark-article');
        state.data.bookmarkedArticles = (state.data.bookmarkedArticles || []).filter((b) => b.id !== id);
        await persistData();
        render();
      };
    });

    // Hibeler & Mevzuat Canlı Kontroller
    const btnRefreshGrants = document.getElementById('btnRefreshGrants');
    if (btnRefreshGrants) btnRefreshGrants.onclick = () => syncGrantsFromInternet(true);
    const btnMarkGrantsSeen = document.getElementById('btnMarkGrantsSeen');
    if (btnMarkGrantsSeen) {
      btnMarkGrantsSeen.onclick = async () => {
        const ids = (state.grantUpdates || []).map((g) => g.id);
        state.data.seenGrantIds = Array.from(new Set([...(state.data.seenGrantIds || []), ...ids]));
        await persistData();
        render();
        showToast('Hibe duyuruları okundu işaretlendi.');
      };
    }

    const btnRefreshLegal = document.getElementById('btnRefreshLegal');
    if (btnRefreshLegal) btnRefreshLegal.onclick = () => syncLegalFromInternet(true);
    const btnMarkLegalSeen = document.getElementById('btnMarkLegalSeen');
    if (btnMarkLegalSeen) {
      btnMarkLegalSeen.onclick = async () => {
        const ids = (state.legalUpdates || []).map((l) => l.id);
        state.data.seenLegalIds = Array.from(new Set([...(state.data.seenLegalIds || []), ...ids]));
        await persistData();
        render();
        showToast('Mevzuat güncellemeleri okundu işaretlendi.');
      };
    }

    // Yapay bölme planlayıcı
    ['splitSourceSelect', 'splitBroodInput', 'splitFoodInput', 'splitQueenMethod'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.oninput = updateSplitPreview;
    });
    updateSplitPreview();

    const splitForm = document.getElementById('splitForm');
    if (splitForm) {
      splitForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(splitForm);
        const sourceId = String(fd.get('sourceHiveId'));
        const source = state.data.hives.find((h) => h.id === sourceId);
        if (!source) return;

        const takeBrood = Number(fd.get('takeBrood'));
        const takeFood = Number(fd.get('takeFood'));
        const cap = Number(state.data.settings.hiveFrameCapacity || 10);

        if (getHiveTotalFrames(source) < takeBrood + takeFood + 3) {
          alert('Kaynak kovanda bölme sonrası yeterli arılı çıta kalmıyor!');
          return;
        }

        // Kaynak kovandan çıta düş
        let remB = takeBrood;
        let remF = takeFood;
        const deductFrom = (arr) => {
          for (let i = arr.length - 1; i >= 0; i--) {
            if (remB > 0 && arr[i] === 'yavrulu') { arr[i] = 'bos'; remB--; }
            else if (remF > 0 && (arr[i] === 'balli' || arr[i] === 'polenli')) { arr[i] = 'bos'; remF--; }
          }
        };
        deductFrom(source.superLayout);
        deductFrom(source.broodBoxLayout);
        while (remB + remF > 0) {
          const idx = source.broodBoxLayout.lastIndexOf('yavrulu');
          const idx2 = source.superLayout.findIndex((t) => t !== 'bos');
          if (idx >= 0 && remB > 0) { source.broodBoxLayout[idx] = 'bos'; remB--; }
          else if (idx2 >= 0) { source.superLayout[idx2] = 'bos'; if (remF > 0) remF--; else remB--; }
          else break;
        }
        syncHiveCountsFromLayouts(source);

        const newHive = {
          id: `kovan-${Date.now()}`,
          name: String(fd.get('newHiveName')).trim(),
          stories: 1,
          broodBoxFrames: takeBrood + takeFood,
          superFrames: 0,
          broodCount: takeBrood,
          honeyPollenCount: takeFood,
          broodBoxLayout: makeLayoutFromCounts(takeBrood + takeFood, takeBrood, takeFood, cap),
          superLayout: makeLayoutFromCounts(0, 0, 0, cap),
          queenYear: new Date().getFullYear(),
          queenMarked: false,
          race: source.race,
          strength: 'Orta',
          temperament: source.temperament || 'Sakin',
          status: 'Bölme / Oğul',
          lastInspection: getTodayIso(),
          notes: `${source.name} kovanından yapay bölme (${String(fd.get('queenMethod'))}).`
        };
        syncHiveCountsFromLayouts(newHive);
        state.data.hives.push(newHive);
        await persistData();
        state.activeTab = 'hives';
        render();
        showToast(`${newHive.name} oluşturuldu ve çıtalar aktarıldı.`);
      };
    }

    document.querySelectorAll('[data-del-inspection]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-inspection');
        state.data.inspections = state.data.inspections.filter((i) => i.id !== id);
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-del-varroa]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-varroa');
        state.data.varroaLogs = (state.data.varroaLogs || []).filter((v) => v.id !== id);
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-month]').forEach((btn) => {
      btn.onclick = () => {
        state.selectedMonth = Number(btn.getAttribute('data-month'));
        render();
      };
    });

    document.querySelectorAll('[data-symptom]').forEach((chip) => {
      chip.onclick = () => {
        const tag = chip.getAttribute('data-symptom');
        if (state.selectedDiseaseSymptoms.includes(tag)) {
          state.selectedDiseaseSymptoms = state.selectedDiseaseSymptoms.filter((x) => x !== tag);
        } else {
          state.selectedDiseaseSymptoms.push(tag);
        }
        render();
      };
    });

    const clearSym = document.getElementById('btnClearSymptoms');
    if (clearSym) {
      clearSym.onclick = () => {
        state.selectedDiseaseSymptoms = [];
        state.diseaseSearch = '';
        render();
      };
    }

    const searchInput = document.getElementById('diseaseSearchInput');
    if (searchInput) {
      searchInput.oninput = (e) => {
        state.diseaseSearch = e.target.value;
        const cursorPos = e.target.selectionStart;
        render();
        const fresh = document.getElementById('diseaseSearchInput');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(cursorPos, cursorPos);
        }
      };
    }

    document.querySelectorAll('[data-winter-check]').forEach((cb) => {
      cb.onchange = async () => {
        const id = cb.getAttribute('data-winter-check');
        state.data.winterChecklist[id] = cb.checked;
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-del-feeding]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-feeding');
        state.data.feedings = state.data.feedings.filter((f) => f.id !== id);
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-del-harvest]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-harvest');
        state.data.harvests = state.data.harvests.filter((h) => h.id !== id);
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-del-finance]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-finance');
        state.data.finances = state.data.finances.filter((f) => f.id !== id);
        await persistData();
        render();
      };
    });

    const btnHivesAdd = document.getElementById('btnHivesAdd');
    if (btnHivesAdd) btnHivesAdd.onclick = () => openHiveModal(null);

    const btnAddInspInline = document.getElementById('btnAddInspectionInline');
    if (btnAddInspInline) btnAddInspInline.onclick = () => openInspectionModal(null);

    const btnAddVarroaInline = document.getElementById('btnAddVarroaInline');
    if (btnAddVarroaInline) btnAddVarroaInline.onclick = openVarroaModal;

    const btnFeedAdd = document.getElementById('btnFeedAdd');
    if (btnFeedAdd) btnFeedAdd.onclick = openFeedingModal;

    const btnAddHarvest = document.getElementById('btnAddHarvest');
    if (btnAddHarvest) btnAddHarvest.onclick = openHarvestModal;

    const btnAddFinance = document.getElementById('btnAddFinance');
    if (btnAddFinance) btnAddFinance.onclick = openFinanceModal;

    const buildAnalyticalPdfHtml = () => {
      const s = state.data.settings || {};
      const hives = state.data.hives || [];
      const active = hives.filter((h) => h.status === 'Aktif');
      const totalFrames = hives.reduce((sum, h) => sum + getHiveTotalFrames(h), 0);
      const totalHoney = (state.data.harvests || []).reduce((sum, x) => sum + Number(x.amountKg || 0), 0);
      const fins = state.data.finances || [];
      const inc = fins.filter((f) => f.kind === 'Gelir' || f.type === 'income').reduce((a, b) => a + Number(b.amount || 0), 0);
      const exp = fins.filter((f) => f.kind === 'Gider' || f.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);
      const interval = Number(s.inspectionIntervalDays || 10);
      const weak = active.filter((h) => computeHiveHealthScore(h) < 60);
      const overdue = active.filter((h) => daysBetween(h.lastInspection) >= interval);
      const swarmRisk = active.filter((h) => Number(h.swarmTendencyScore || 0) >= 4 || getHiveTotalFrames(h) >= 16);

      const rowsHtml = hives.map((h) => {
        const hs = computeHiveHealthScore(h);
        const tot = getHiveTotalFrames(h);
        const ds = daysBetween(h.lastInspection);
        return `
          <tr>
            <td><strong>${escapeHtml(h.name)}</strong><br><small>${escapeHtml(h.status || 'Aktif')}</small></td>
            <td>${escapeHtml(h.race || '—')}</td>
            <td>${h.stories} Kat / <strong>${tot}</strong> Çıta</td>
            <td>Yavrulu: ${Number(h.broodCount || 0)} · Bal/Pol: ${Number(h.honeyPollenCount || 0)}</td>
            <td>${escapeHtml(h.queenYear || '—')}</td>
            <td><strong>${hs}/100</strong></td>
            <td>${ds} gün önce<br><small>${ds >= interval ? 'Kontrol Gecikti' : 'Güncel'}</small></td>
            <td>${escapeHtml(h.notes || '—')}</td>
          </tr>
        `;
      }).join('');

      return `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8" /><title>Arıcılık Analiz Raporu</title>
        <style>
          body { font-family: "Segoe UI", Arial, sans-serif; color: #1e293b; margin: 20px; font-size: 12px; }
          h1 { margin: 0 0 4px; color: #9a3412; font-size: 20px; }
          .meta { color: #64748b; margin-bottom: 14px; font-size: 11.5px; }
          .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
          .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 10px; background: #f8fafc; }
          .kpi b { display: block; font-size: 16px; color: #0f172a; margin-top: 2px; }
          h2 { font-size: 14px; color: #9a3412; border-bottom: 2px solid #fed7aa; padding-bottom: 4px; margin: 16px 0 8px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 11px; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 7px; text-align: left; vertical-align: top; }
          th { background: #fff7ed; color: #7c2d12; font-weight: 700; }
          .box { border: 1px solid #fed7aa; background: #fffbeb; border-radius: 8px; padding: 10px 12px; margin-bottom: 10px; }
          ul { margin: 4px 0 0 18px; padding: 0; }
        </style></head><body>
        <h1>🐝 ${escapeHtml(s.apiaryName || 'Arıcılık Asistanım')} — Kapsamlı Kovan & Arılık Analiz Raporu</h1>
        <div class="meta">Konum: ${escapeHtml(s.city || '')} / ${escapeHtml(s.district || '')} · Tarih: ${new Date().toLocaleDateString('tr-TR')} · Toplam ${hives.length} Kovan</div>
        <div class="kpis">
          <div class="kpi">Aktif Kovan<b>${active.length} / ${hives.length}</b></div>
          <div class="kpi">Toplam Arılı Çıta<b>${totalFrames} Çıta</b></div>
          <div class="kpi">Kayıtlı Bal Hasadı<b>${totalHoney.toFixed(1)} kg</b></div>
          <div class="kpi">Finansal Net<b>${(inc - exp) >= 0 ? '+' : ''}${(inc - exp).toFixed(0)} ₺</b></div>
        </div>
        <h2>📋 Kovanlarım Bilgi Tablosu</h2>
        <table>
          <thead><tr><th>Kovan</th><th>Irk</th><th>Kat & Çıta</th><th>İçerik</th><th>Ana Yılı</th><th>Sağlık Puanı</th><th>Son Muayene</th><th>Notlar</th></tr></thead>
          <tbody>${rowsHtml || '<tr><td colspan="8">Kayıtlı kovan bulunamadı.</td></tr>'}</tbody>
        </table>
        <h2>🔍 Analiz, Risk Tespiti & Öneriler</h2>
        <div class="box">
          <ul>
            <li><strong>Zayıf Koloni Analizi:</strong> ${weak.length === 0 ? 'Tüm aktif kovanlar güçlü (60+ puan).' : `${weak.map((w) => `${escapeHtml(w.h.name)} (${computeHiveHealthScore(w)}/100)`).join(', ')} — Yavrulu çıta takviyesi veya birleştirme önerilir.`}</li>
            <li><strong>Muayene Takibi:</strong> ${overdue.length === 0 ? 'Tüm kovanların muayeneleri güncel.' : `${overdue.map((o) => escapeHtml(o.name)).join(', ')} kovanlarında ${interval} günlük kontrol süresi dolmuş.`}</li>
            <li><strong>Oğul Eğilimi Riski:</strong> ${swarmRisk.length === 0 ? 'Acil oğul sıkışıklığı görünmüyor.' : `${swarmRisk.map((r) => escapeHtml(r.name)).join(', ')} — Kat/bölme veya boş petek ile alan açılması önerilir.`}</li>
            <li><strong>Finansal Özet:</strong> Toplam Gelir ${inc.toFixed(0)} ₺ · Toplam Gider ${exp.toFixed(0)} ₺ · Net ${(inc - exp).toFixed(0)} ₺.</li>
          </ul>
        </div>
      </body></html>`;
    };

    const handlePdf = async () => {
      if (window.apiaryBridge && window.apiaryBridge.exportPdfReport) {
        const htmlReport = buildAnalyticalPdfHtml();
        const res = await window.apiaryBridge.exportPdfReport(htmlReport);
        if (res && res.ok) showToast('Kapsamlı analiz PDF raporu kaydedildi.');
        else if (res && res.error) alert(res.error);
      }
    };
    const handlePrint = () => {
      if (window.apiaryBridge && window.apiaryBridge.printReport) {
        window.apiaryBridge.printReport();
      } else {
        window.print();
      }
    };

    ['btnExportPdfReport', 'btnPdfHives'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.onclick = handlePdf;
    });
    ['btnPrintReport', 'btnPrintHives'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.onclick = handlePrint;
    });

    ['calcHives', 'calcRatio', 'calcPerHive'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.oninput = updateCalculator;
    });
    updateCalculator();

    // Ayarlar sayfasından tema, vurgu, sahne, saydamlık, logo, müzik ve konum
    bindAppearanceControlEvents('set', null);

    // Kovan kartındaki Karne, QR/NFC ve Hastalık Bayrağı butonları
    document.querySelectorAll('[data-open-health]').forEach((btn) => {
      btn.onclick = () => {
        state.selectedHealthHiveId = btn.getAttribute('data-open-health');
        state.activeTab = 'health_card';
        render();
      };
    });

    document.querySelectorAll('[data-open-qr]').forEach((btn) => {
      btn.onclick = () => {
        const hiveId = btn.getAttribute('data-open-qr');
        if (hiveId) openQrTagModal(hiveId);
      };
    });

    document.querySelectorAll('[data-set-flag]').forEach((sel) => {
      sel.onchange = async (e) => {
        const hiveId = sel.getAttribute('data-set-flag');
        const hive = (state.data.hives || []).find((h) => h.id === hiveId);
        if (!hive) return;
        hive.healthFlag = e.target.value;
        await persistData();
        render();
        showToast('Kovan sağlık bayrağı güncellendi.');
      };
    });

    // Sağlık Karnesi kovan seçici & puanlama tablosu
    const healthCardHiveSelect = document.getElementById('healthCardHiveSelect');
    if (healthCardHiveSelect) {
      healthCardHiveSelect.onchange = (e) => {
        state.selectedHealthHiveId = e.target.value;
        render();
      };
    }

    document.querySelectorAll('[data-score-field]').forEach((sel) => {
      sel.onchange = async (e) => {
        const [hiveId, field] = (sel.getAttribute('data-score-field') || '').split(':');
        const hive = (state.data.hives || []).find((h) => h.id === hiveId);
        if (!hive || !field) return;
        hive[field] = Number(e.target.value);
        await persistData();
        render();
        showToast('Koloni puanı güncellendi.');
      };
    });

    // Soy Ağacı / Bölme kaydı modalı
    const btnAddLineageModal = document.getElementById('btnAddLineageModal');
    if (btnAddLineageModal) btnAddLineageModal.onclick = openAddLineageModal;

    // Konaklama & Flora Haritası olayları
    const btnAddLocationModal = document.getElementById('btnAddLocationModal');
    if (btnAddLocationModal) btnAddLocationModal.onclick = openAddLocationModal;

    document.querySelectorAll('[data-flora-zone]').forEach((pin) => {
      pin.onclick = () => {
        state.selectedFloraZoneId = pin.getAttribute('data-flora-zone');
        render();
      };
    });

    document.querySelectorAll('[data-select-loc]').forEach((btn) => {
      btn.onclick = () => {
        state.selectedLocationId = btn.getAttribute('data-select-loc');
        render();
      };
    });

    document.querySelectorAll('[data-del-loc]').forEach((btn) => {
      btn.onclick = async () => {
        const locId = btn.getAttribute('data-del-loc');
        if (!confirm('Bu konaklama lokasyonunu silmek istiyor musunuz?')) return;
        state.data.apiaryLocations = (state.data.apiaryLocations || []).filter((l) => l.id !== locId);
        if (state.selectedLocationId === locId) state.selectedLocationId = null;
        await persistData();
        render();
        showToast('Konaklama lokasyonu silindi.');
      };
    });

    const btnSaveLocNotes = document.getElementById('btnSaveLocNotes');
    if (btnSaveLocNotes) {
      btnSaveLocNotes.onclick = async () => {
        const locs = state.data.apiaryLocations || [];
        const activeLoc = locs.find((l) => l.id === state.selectedLocationId) || locs[0];
        const ta = document.getElementById('locNotesTextarea');
        if (activeLoc && ta) {
          activeLoc.notes = ta.value;
          await persistData();
          showToast('Lokasyon notu kaydedildi.');
        }
      };
    }

    const btnFetchFloraYield = document.getElementById('btnFetchFloraYield');
    if (btnFetchFloraYield) {
      btnFetchFloraYield.onclick = async () => {
        const locs = state.data.apiaryLocations || [];
        const activeLoc = locs.find((l) => l.id === state.selectedLocationId) || locs[0];
        if (!activeLoc) return;
        btnFetchFloraYield.disabled = true;
        btnFetchFloraYield.textContent = '🌐 Veriler Alınıyor...';
        try {
          const lat = Number(activeLoc.lat || state.data.settings.lat || 41.08);
          const lon = Number(activeLoc.lon || state.data.settings.lon || 28.25);
          const res = window.apiaryBridge && window.apiaryBridge.fetchFloraYield
            ? await window.apiaryBridge.fetchFloraYield({ lat, lon, floraName: activeLoc.flora || '', locationName: activeLoc.name || '' })
            : null;
          if (res && res.ok && Array.isArray(res.yields)) {
            activeLoc.yearlyYields = res.yields;
            await persistData();
            render();
            showToast(`${activeLoc.name} için geçmiş yıl verimlilikleri gerçek iklim verileriyle güncellendi!`);
          } else {
            throw new Error('Veri alınamadı');
          }
        } catch (err) {
          showToast('İnternet verisi alınamadı, bağlantıyı kontrol edin.');
        } finally {
          if (btnFetchFloraYield) {
            btnFetchFloraYield.disabled = false;
            btnFetchFloraYield.textContent = '🌐 Gerçek Verilerle Güncelle';
          }
        }
      };
    }

    const btnAddLocYield = document.getElementById('btnAddLocYield');
    if (btnAddLocYield) {
      btnAddLocYield.onclick = () => {
        const locs = state.data.apiaryLocations || [];
        const activeLoc = locs.find((l) => l.id === state.selectedLocationId) || locs[0];
        if (!activeLoc) return;
        openModal('📊 Yıllık Verim Ekle', `
          <form id="locYieldForm">
            <div class="form-grid">
              <div class="field">
                <label>Yıl</label>
                <input type="number" name="year" min="2000" max="2040" value="${new Date().getFullYear()}" required />
              </div>
              <div class="field">
                <label>Kovan Başı Verim (kg)</label>
                <input type="number" name="kgPerHive" min="0" max="200" step="0.5" value="20" required />
              </div>
            </div>
            <div class="field">
              <label>Gözlem Notu</label>
              <input type="text" name="note" placeholder="Örn: Nektar akımı güçlüydü, yağış dengeliydi" />
            </div>
            <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:12px;">
              <button type="button" class="btn" onclick="document.getElementById('modalCloseBtn').click()">İptal</button>
              <button type="submit" class="btn btn-primary">Kaydet</button>
            </div>
          </form>
        `);
        const yf = document.getElementById('locYieldForm');
        if (yf) {
          yf.onsubmit = async (e) => {
            e.preventDefault();
            const fd = new FormData(yf);
            if (!Array.isArray(activeLoc.yearlyYields)) activeLoc.yearlyYields = [];
            activeLoc.yearlyYields.push({
              year: Number(fd.get('year')),
              kgPerHive: Number(fd.get('kgPerHive') || 0),
              note: String(fd.get('note') || '').trim()
            });
            activeLoc.yearlyYields.sort((a, b) => a.year - b.year);
            const sum = activeLoc.yearlyYields.reduce((acc, y) => acc + Number(y.kgPerHive || 0), 0);
            activeLoc.avgYieldKgPerHive = Math.round((sum / activeLoc.yearlyYields.length) * 10) / 10;
            await persistData();
            closeModal();
            render();
            showToast('Yıllık verim kaydı eklendi.');
          };
        }
      };
    }

    // Günlük Takvim olayları
    document.querySelectorAll('[data-daily-month]').forEach((btn) => {
      btn.onclick = () => {
        state.dailyCalendarMonth = Number(btn.getAttribute('data-daily-month'));
        render();
      };
    });
    const btnCalPrevMonth = document.getElementById('btnCalPrevMonth');
    if (btnCalPrevMonth) {
      btnCalPrevMonth.onclick = () => {
        const cur = typeof state.dailyCalendarMonth === 'number' ? state.dailyCalendarMonth : state.selectedMonth;
        if (cur <= 0) {
          state.dailyCalendarMonth = 11;
          state.calendarYear = (state.calendarYear || new Date().getFullYear()) - 1;
        } else {
          state.dailyCalendarMonth = cur - 1;
        }
        render();
      };
    }
    const btnCalNextMonth = document.getElementById('btnCalNextMonth');
    if (btnCalNextMonth) {
      btnCalNextMonth.onclick = () => {
        const cur = typeof state.dailyCalendarMonth === 'number' ? state.dailyCalendarMonth : state.selectedMonth;
        if (cur >= 11) {
          state.dailyCalendarMonth = 0;
          state.calendarYear = (state.calendarYear || new Date().getFullYear()) + 1;
        } else {
          state.dailyCalendarMonth = cur + 1;
        }
        render();
      };
    }
    const queenEventLogForm = document.getElementById('queenEventLogForm');
    if (queenEventLogForm) {
      queenEventLogForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(queenEventLogForm);
        const hiveId = String(fd.get('hiveId') || '').trim();
        const eventType = String(fd.get('eventType') || 'Ana memesi görüldü').trim();
        const date = String(fd.get('date') || todayIso()).trim();
        const stage = String(fd.get('stage') || 'egg').trim();
        const qeId = `qe-${Date.now()}`;
        if (!Array.isArray(state.data.queenEvents)) state.data.queenEvents = [];
        state.data.queenEvents.push({
          id: qeId,
          hiveId,
          date,
          eventType,
          stage,
          note: '3-5-8 ana arı gelişim takibi başlatıldı.'
        });
        const hive = (state.data.hives || []).find((h) => h.id === hiveId);
        const hName = hive ? hive.name : 'Kovan';
        const offset = stage === 'larva' ? 4 : stage === 'cell' ? 9 : 0;
        const emergeDate = addDaysIso(date, 16 - offset);
        const eggDate = addDaysIso(date, 29 - offset);
        if (!Array.isArray(state.data.calendarEvents)) state.data.calendarEvents = [];
        const today = todayIso();
        if (emergeDate >= today && !state.data.calendarEvents.some((c) => c.autoKey === `qe-emerge-${qeId}`)) {
          state.data.calendarEvents.push({
            id: `cal-qe1-${Date.now()}`,
            autoKey: `qe-emerge-${qeId}`,
            date: emergeDate,
            type: 'reminder',
            notify: true,
            title: `👑 ${hName}: Ana Arı Çıkışı (3-5-8)`,
            text: `${eventType} sonrası genç ana arı gözden çıkar. Kovanı sarsmayın.`
          });
        }
        if (eggDate >= today && !state.data.calendarEvents.some((c) => c.autoKey === `qe-egg-${qeId}`)) {
          state.data.calendarEvents.push({
            id: `cal-qe2-${Date.now() + 1}`,
            autoKey: `qe-egg-${qeId}`,
            date: eggDate,
            type: 'reminder',
            notify: true,
            title: `🥚 ${hName}: Yumurta Kontrolü (3-5-8)`,
            text: 'Çiftleşme uçuşu sonrası günlük yumurta kontrol günü.'
          });
        }
        await persistData();
        render();
        showToast(`🔔 ${hName} için 3-5-8 takibi başlatıldı ve önemli tarihler takvime işlendi!`);
        openModal('🔔 3-5-8 Takibi Başlatıldı', `
          <div class="alert-box success" style="margin-bottom:10px;">
            <h4>${escapeHtml(hName)} — ${escapeHtml(eventType)}</h4>
            <p>Başlangıç Tarihi: <strong>${formatDateTr(date)}</strong></p>
          </div>
          <p style="font-size:13px; margin:0 0 8px;">Takvime otomatik işlenen kritik günler:</p>
          <ul class="clean-list" style="margin-bottom:12px;">
            <li>👑 <strong>Ana Arı Çıkış Günü:</strong> ${formatDateTr(emergeDate)}</li>
            <li>🥚 <strong>İlk Yumurta Kontrolü:</strong> ${formatDateTr(eggDate)}</li>
          </ul>
          <p style="font-size:12px; color:var(--text-muted); margin:0;">Bu tarihler yaklaştığında (2–3 gün kala ve tam gününde) Uyarılar & Hatırlatmalar ekranında otomatik bildirim verilecektir.</p>
        `);
      };
    }

    document.querySelectorAll('[data-del-queen-event]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-queen-event');
        state.data.queenEvents = (state.data.queenEvents || []).filter((x) => x.id !== id);
        state.data.calendarEvents = (state.data.calendarEvents || []).filter((c) => c.autoKey !== `qe-emerge-${id}` && c.autoKey !== `qe-egg-${id}`);
        await persistData();
        render();
        showToast('3-5-8 takibi silindi.');
      };
    });

    const btnAiSwarm = document.getElementById('btnAiSwarmAnalysis');
    if (btnAiSwarm) {
      btnAiSwarm.onclick = async () => {
        const box = document.getElementById('aiSwarmAnalysisResult');
        if (!box) return;
        const prev = btnAiSwarm.textContent;
        btnAiSwarm.disabled = true;
        btnAiSwarm.textContent = '🤖 Yapay zeka analiz ediyor...';
        try {
          const curYear = new Date().getFullYear();
          const summary = (state.data.hives || []).map((h) => {
            const insps = (state.data.inspections || []).filter((i) => i.hiveId === h.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
            const lastSwarm = insps.find((i) => i.swarmCells);
            return `${h.name}: ${h.stories} kat, ${getHiveTotalFrames(h)} çıta, ırk=${h.race}, anaYılı=${h.queenYear} (${curYear - Number(h.queenYear || curYear)} yaş), hırçınlık=${h.temperamentScore || 2}/5, oğulPuan=${h.swarmScore || 2}/5, balVerimi=${h.yieldScore != null ? h.yieldScore : 3}/5, sonYüksük=${lastSwarm ? lastSwarm.date : 'yok'}`;
          }).join('\n');
          const promptText = `Sen uzman bir arıcılık danışmanısın. Aşağıdaki kovan verilerine göre her kovan için:\n1) Oğul eğilimi derecesi (Az / Orta / Çok) ve nedeni,\n2) Yüksük temizlendiyse kaç gün içinde tekrar oğul yapabileceği uyarısı,\n3) Hangi kovanın damızlık adayı, hangisinin ana yenileme/bölme adayı olduğunu kısa ve net Türkçe maddelerle yaz:\n\n${summary}`;
          const res = window.apiaryBridge && window.apiaryBridge.askAiAdvice
            ? await window.apiaryBridge.askAiAdvice(promptText)
            : null;
          if (res && res.ok && res.text) {
            box.style.display = 'block';
            box.innerHTML = `<div class="alert-box info" style="margin:0;"><h4>🤖 Yapay Zeka Oğul & Damızlık Analizi</h4><div style="white-space:pre-line; font-size:12.5px; margin-top:6px;">${escapeHtml(res.text)}</div></div>`;
          } else {
            throw new Error('Yanıt alınamadı');
          }
        } catch (_err) {
          box.style.display = 'block';
          box.innerHTML = `<div class="alert-box warn" style="margin:0;"><h4>⚠️ Yapay Zeka Bağlanamadı</h4><p>İnternet bağlantısı olmadığında yukarıdaki otomatik Oğul Riski (Az / Orta / Çok) ve Damızlık değerlendirmesi geçerlidir.</p></div>`;
        } finally {
          btnAiSwarm.disabled = false;
          btnAiSwarm.textContent = prev;
        }
      };
    }

    const btnOpenHealthEval = document.getElementById('btnOpenHealthEvalModal');
    if (btnOpenHealthEval) {
      btnOpenHealthEval.onclick = () => {
        const hives = state.data.hives || [];
        if (hives.length === 0) return;
        const questions = [
          { id: 'pop', w: 16, label: '1. Arı salkımı / nüfus yoğunluğu güçlü mü? (En az 6+ arılı çıta)' },
          { id: 'honey', w: 18, label: '2. Kışlık bal stoğu yeterli mi? (En az 12–15 kg / 4–5 tam ballı çıta)' },
          { id: 'pollen', w: 10, label: '3. Polen kemeri ve protein rezervi yeterli mi?' },
          { id: 'brood', w: 14, label: '4. Yavru düzeni sıkışık, sağlam ve hastalıksız mı? (Delikli/çökmüş göz yok)' },
          { id: 'queen', w: 12, label: '5. Ana arı genç (1–2 yaş) ve yumurtlaması düzenli mi?' },
          { id: 'dry', w: 10, label: '6. Kovan içi kuru ve havalandırması iyi mi? (Küf, nem, ishal lekesi yok)' },
          { id: 'varroa', w: 12, label: '7. Varroa yükü kontrol altında mı? (Son bakım/esans yağ uygulaması yapıldı)' },
          { id: 'entrance', w: 8, label: '8. Uçuş deliği rüzgara/fareye karşı uygun daraltılmış mı?' }
        ];
        openModal('🏅 Koloni Sağlık & Kışlama Puanı — Soru-Cevap & Yapay Zeka Analizi', `
          <form id="healthEvalForm">
            <div class="field" style="margin-bottom:10px;">
              <label>Değerlendirilecek Kovan</label>
              <select id="healthEvalHiveSel">
                ${hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)} (${getHiveTotalFrames(h)} çıta)</option>`).join('')}
              </select>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:10px;">
              ${questions.map((q) => `
                <label style="display:flex; align-items:center; gap:8px; padding:6px 8px; border:1px solid var(--border); border-radius:8px; cursor:pointer; font-size:12.5px;">
                  <input type="checkbox" name="hq" value="${q.id}" data-weight="${q.w}" checked />
                  <span>${escapeHtml(q.label)} <strong>(+${q.w} puan)</strong></span>
                </label>
              `).join('')}
            </div>
            <div class="field" style="margin-bottom:10px;">
              <label>Ek Gözlem (İsteğe Bağlı)</label>
              <input type="text" id="healthEvalNote" placeholder="Örn: Kovan tabanında az varroa görüldü, hafif nem var..." />
            </div>
            <button type="submit" class="btn btn-primary" id="btnRunHealthEval">🤖 Yapay Zeka & Bilimsel Kaynaklarla Puanla</button>
          </form>
          <div id="healthEvalResult" style="margin-top:12px;"></div>
        `);
        const form = document.getElementById('healthEvalForm');
        if (form) {
          form.onsubmit = async (e) => {
            e.preventDefault();
            const hiveId = document.getElementById('healthEvalHiveSel').value;
            const hive = hives.find((x) => x.id === hiveId);
            const checks = [...form.querySelectorAll('input[name="hq"]')];
            const score = checks.filter((c) => c.checked).reduce((s, c) => s + Number(c.getAttribute('data-weight') || 0), 0);
            const missing = checks.filter((c) => !c.checked).map((c) => c.parentElement.textContent.trim());
            const note = (document.getElementById('healthEvalNote').value || '').trim();
            const resBox = document.getElementById('healthEvalResult');
            const btn = document.getElementById('btnRunHealthEval');
            btn.disabled = true;
            btn.textContent = '🤖 Analiz ediliyor...';
            let aiText = '';
            try {
              if (window.apiaryBridge && window.apiaryBridge.askAiAdvice) {
                const promptText = `Arıcılık koloni sağlığı ve kışlama değerlendirmesi yap.\nKovan: ${hive ? hive.name : 'Kovan'} (${hive ? getHiveTotalFrames(hive) : 0} çıta, ana yılı ${hive ? hive.queenYear : ''}).\nHesaplanan Anket Puanı: ${score}/100.\nEksik/Sorunlu Kriterler: ${missing.length ? missing.join('; ') : 'Yok'}.\nEk Gözlem: ${note || 'Yok'}.\nBilimsel arıcılık kaynaklarına göre bu koloninin kışlama başarısı şansını, risklerini ve acil yapılması gereken 3 adımı net Türkçe yaz.`;
                const aiRes = await window.apiaryBridge.askAiAdvice(promptText);
                if (aiRes && aiRes.ok && aiRes.text) aiText = aiRes.text;
              }
            } catch (_e) {}
            btn.disabled = false;
            btn.textContent = '🤖 Yapay Zeka & Bilimsel Kaynaklarla Puanla';
            resBox.innerHTML = `
              <div class="alert-box ${score >= 75 ? 'success' : score >= 55 ? 'info' : 'danger'}">
                <h4>🏅 Koloni Sağlık & Kışlama Puanı: ${score} / 100</h4>
                <p><strong>Durum:</strong> ${score >= 80 ? 'Kışlamaya Çok Hazır / Güçlü' : score >= 60 ? 'Orta — Eksikler Giderilmeli' : 'Riskli — Acil Takviye / Birleştirme Gerekebilir'}</p>
                ${aiText ? `<div style="white-space:pre-line; font-size:12.5px; margin-top:8px; border-top:1px solid rgba(0,0,0,0.1); padding-top:6px;">${escapeHtml(aiText)}</div>` : ''}
              </div>
            `;
          };
        }
      };
    }

    const btnOpenBreedingEval = document.getElementById('btnOpenBreedingEvalModal');
    if (btnOpenBreedingEval) {
      btnOpenBreedingEval.onclick = () => {
        const hives = state.data.hives || [];
        if (hives.length === 0) return;
        const bQuestions = [
          { id: 'egg', w: 12, label: '1. Yüksek ve dengeli yumurta verimi (sağlam, boşluksuz kuluçka deseni)' },
          { id: 'calm', w: 12, label: '2. Sakinlik ve uysallık (körüksüz/az dumanla petek üzerinde sakin durma)' },
          { id: 'hyg', w: 12, label: '3. Güçlü hijyenik davranış (ölü/hasta yavruyu hızlı temizleme)' },
          { id: 'noswarm', w: 12, label: '4. Düşük oğul eğilimi (alan verildiğinde kolay oğula yatmama)' },
          { id: 'varroa', w: 12, label: '5. Varroa ve hastalıklara doğal direnç (düşük akar, temiz petek)' },
          { id: 'purity', w: 8, label: '6. Irk saflığı ve morfolojik/renk uyumu' },
          { id: 'winter', w: 10, label: '7. İyi kışlama (kışı az kayıp ve düşük stok tüketimiyle geçirme)' },
          { id: 'spring', w: 8, label: '8. Hızlı ve dengeli ilkbahar çıkışı (erken bahar gelişimi)' },
          { id: 'yield', w: 10, label: '9. Yüksek bal ve polen toplama verimi (arılık ortalamasının üstünde)' },
          { id: 'comb', w: 4, label: '10. Düzgün petek örme, beyaz sırlama ve az propolis/köprüleme' }
        ];
        openModal('👑 Damızlık Ana Arı Belirleme Anketi & Yapay Zeka Değerlendirmesi', `
          <form id="breedingEvalForm">
            <div class="field" style="margin-bottom:10px;">
              <label>Değerlendirilecek Kovan</label>
              <select id="breedingEvalHiveSel">
                ${hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)} (${escapeHtml(h.race || '')})</option>`).join('')}
              </select>
            </div>
            <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:10px; max-height:280px; overflow-y:auto;">
              ${bQuestions.map((q) => `
                <label style="display:flex; align-items:center; gap:8px; padding:5px 8px; border:1px solid var(--border); border-radius:8px; cursor:pointer; font-size:12px;">
                  <input type="checkbox" name="bq" value="${q.id}" data-weight="${q.w}" checked />
                  <span>${escapeHtml(q.label)} <strong>(+${q.w} puan)</strong></span>
                </label>
              `).join('')}
            </div>
            <button type="submit" class="btn btn-green" id="btnRunBreedingEval">👑 Yapay Zeka ile Damızlık Puanı & Yorumu Al</button>
          </form>
          <div id="breedingEvalResult" style="margin-top:12px;"></div>
        `);
        const bForm = document.getElementById('breedingEvalForm');
        if (bForm) {
          bForm.onsubmit = async (e) => {
            e.preventDefault();
            const hiveId = document.getElementById('breedingEvalHiveSel').value;
            const hive = hives.find((x) => x.id === hiveId);
            const checks = [...bForm.querySelectorAll('input[name="bq"]')];
            const score = checks.filter((c) => c.checked).reduce((s, c) => s + Number(c.getAttribute('data-weight') || 0), 0);
            const passed = checks.filter((c) => c.checked).map((c) => c.parentElement.textContent.trim());
            const failed = checks.filter((c) => !c.checked).map((c) => c.parentElement.textContent.trim());
            const resBox = document.getElementById('breedingEvalResult');
            const btn = document.getElementById('btnRunBreedingEval');
            btn.disabled = true;
            btn.textContent = '🤖 Damızlık analizi yapılıyor...';
            let aiText = '';
            try {
              if (window.apiaryBridge && window.apiaryBridge.askAiAdvice) {
                const promptText = `Uzman ana arı yetiştiricisi olarak damızlık değerlendirmesi yap.\nKovan: ${hive ? hive.name : 'Kovan'}, Irk: ${hive ? hive.race : ''}, Ana Yılı: ${hive ? hive.queenYear : ''}.\nDamızlık Anket Puanı: ${score}/100.\nSağlanan Özellikler: ${passed.join(' | ') || 'Yok'}.\nZayıf/Eksik Özellikler: ${failed.join(' | ') || 'Yok'}.\nBilimsel ıslah kriterlerine göre bu koloninin DAMIZLIK ADAYI olup olmadığını, hangi özelliklerinden larva/ana üretilip üretilmeyeceğini net Türkçe yorumla.`;
                const aiRes = await window.apiaryBridge.askAiAdvice(promptText);
                if (aiRes && aiRes.ok && aiRes.text) aiText = aiRes.text;
              }
            } catch (_e) {}
            btn.disabled = false;
            btn.textContent = '👑 Yapay Zeka ile Damızlık Puanı & Yorumu Al';
            const verdict = score >= 82 ? '⭐ KESİN DAMIZLIK ADAYI (Larva / Ana Üretimine Uygun)' : score >= 65 ? '👍 ORTA — İkinci Kuşakta İyileştirilebilir' : '❌ DAMIZLIK İÇİN UYGUN DEĞİL (Ana Yenilenmeli)';
            resBox.innerHTML = `
              <div class="alert-box ${score >= 82 ? 'success' : score >= 65 ? 'info' : 'danger'}">
                <h4>👑 Damızlık Puanı: ${score} / 100 — ${verdict}</h4>
                ${aiText ? `<div style="white-space:pre-line; font-size:12.5px; margin-top:8px;">${escapeHtml(aiText)}</div>` : ''}
              </div>
            `;
          };
        }
      };
    }

    const btnPrintReport = document.getElementById('btnPrintApiaryReport');
    if (btnPrintReport) {
      btnPrintReport.onclick = () => {
        const s = state.data.settings || {};
        const hives = state.data.hives || [];
        const fins = state.data.finances || [];
        const totalInc = fins.filter((f) => f.type === 'income').reduce((sum, f) => sum + Number(f.amount || 0), 0);
        const totalExp = fins.filter((f) => f.type === 'expense').reduce((sum, f) => sum + Number(f.amount || 0), 0);
        const totalKg = (state.data.harvests || []).reduce((sum, x) => sum + Number(x.kg || 0), 0);
        const rows = hives.map((h) => `
          <tr>
            <td>${escapeHtml(h.name)}</td>
            <td>${h.stories} Kat</td>
            <td>${getHiveTotalFrames(h)} Çıta</td>
            <td>${escapeHtml(h.queenYear)} (${escapeHtml(h.race || '')})</td>
            <td>${computeHiveHealthScore(h)} / 100</td>
            <td>${escapeHtml(formatDateTr(h.lastInspection))}</td>
          </tr>
        `).join('');
        const w = window.open('', '_blank', 'width=860,height=700');
        if (!w) { window.print(); return; }
        w.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Arılık Raporu — ${escapeHtml(s.apiaryName || '')}</title>
          <style>body{font-family:Segoe UI,sans-serif;padding:24px;color:#1e293b}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:13px}th{background:#f1f5f9}.kpi{display:flex;gap:16px;margin:14px 0}.box{border:1px solid #cbd5e1;padding:10px 14px;border-radius:8px}</style>
          </head><body>
          <h1>🐝 ${escapeHtml(s.apiaryName || 'Arıcılık Asistanım')} — Yıllık Arılık & Kovan Raporu</h1>
          <div>Tarih: ${new Date().toLocaleDateString('tr-TR')} · Bölge: ${escapeHtml(s.city || '')} ${escapeHtml(s.district || '')}</div>
          <div class="kpi">
            <div class="box"><strong>Toplam Kovan:</strong> ${hives.length}</div>
            <div class="box"><strong>Bal Hasadı:</strong> ${totalKg.toFixed(1)} kg</div>
            <div class="box"><strong>Gelir:</strong> ${totalInc.toFixed(0)} ₺</div>
            <div class="box"><strong>Gider:</strong> ${totalExp.toFixed(0)} ₺</div>
            <div class="box"><strong>Net Kâr:</strong> ${(totalInc - totalExp).toFixed(0)} ₺</div>
          </div>
          <table><thead><tr><th>Kovan</th><th>Kat</th><th>Çıta</th><th>Ana Arı</th><th>Sağlık Puanı</th><th>Son Muayene</th></tr></thead><tbody>${rows}</tbody></table>
          </body></html>`);
        w.document.close();
        w.focus();
        setTimeout(() => w.print(), 250);
      };
    }

    const btnCalPrevYear = document.getElementById('btnCalPrevYear');
    if (btnCalPrevYear) {
      btnCalPrevYear.onclick = () => {
        state.calendarYear = (state.calendarYear || new Date().getFullYear()) - 1;
        render();
      };
    }
    const btnCalNextYear = document.getElementById('btnCalNextYear');
    if (btnCalNextYear) {
      btnCalNextYear.onclick = () => {
        state.calendarYear = (state.calendarYear || new Date().getFullYear()) + 1;
        render();
      };
    }
    document.querySelectorAll('[data-cal-day]').forEach((cell) => {
      cell.onclick = () => {
        const iso = cell.getAttribute('data-cal-day');
        if (iso) openCalendarDayModal(iso);
      };
    });
    document.querySelectorAll('[data-del-calevent]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-calevent');
        state.data.calendarEvents = (state.data.calendarEvents || []).filter((e) => e.id !== id);
        await persistData();
        render();
        showToast('Takvim kaydı silindi.');
      };
    });

    // Genel Notlar sekmesi olayları
    const generalNoteForm = document.getElementById('generalNoteForm');
    if (generalNoteForm) {
      generalNoteForm.onsubmit = async (e) => {
        e.preventDefault();
        const title = (document.getElementById('genNoteTitle')?.value || '').trim();
        const category = document.getElementById('genNoteCategory')?.value || 'Genel';
        const body = (document.getElementById('genNoteBody')?.value || '').trim();
        if (!title || !body) return;
        if (!Array.isArray(state.data.generalNotes)) state.data.generalNotes = [];
        state.data.generalNotes.push({
          id: `gn-${Date.now()}`,
          title,
          category,
          body,
          pinned: false,
          createdAt: getTodayIso(),
          updatedAt: getTodayIso()
        });
        await persistData();
        render();
        showToast('Genel not eklendi.');
      };
    }

    document.querySelectorAll('[data-pin-note]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-pin-note');
        const note = (state.data.generalNotes || []).find((n) => n.id === id);
        if (!note) return;
        note.pinned = !note.pinned;
        await persistData();
        render();
      };
    });

    document.querySelectorAll('[data-del-note]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-note');
        if (!confirm('Bu notu silmek istiyor musunuz?')) return;
        state.data.generalNotes = (state.data.generalNotes || []).filter((n) => n.id !== id);
        await persistData();
        render();
        showToast('Not silindi.');
      };
    });

    // Toplu QR Etiket yazdırma & QR Yenileme & Malzeme Aktarım Kontrolü
    const btnShowBatchQrSheet = document.getElementById('btnShowBatchQrSheet');
    if (btnShowBatchQrSheet) btnShowBatchQrSheet.onclick = openBatchQrModal;
    const btnRefreshQrCodes = document.getElementById('btnRefreshQrCodes');
    if (btnRefreshQrCodes) btnRefreshQrCodes.onclick = () => refreshQrCodes();
    const btnBatchQrHives = document.getElementById('btnBatchQrHives');
    if (btnBatchQrHives) btnBatchQrHives.onclick = openBatchQrModal;
    const btnTransferCheck = document.getElementById('btnTransferCheck');
    if (btnTransferCheck) btnTransferCheck.onclick = openTransferCheckModal;

    const setCloudSyncUrl = document.getElementById('setCloudSyncUrl');
    if (setCloudSyncUrl) {
      setCloudSyncUrl.onchange = async (e) => {
        state.data.settings.cloudSyncUrl = e.target.value.trim();
        await persistData();
      };
    }
    const setCloudSyncApiKey = document.getElementById('setCloudSyncApiKey');
    if (setCloudSyncApiKey) {
      setCloudSyncApiKey.onchange = async (e) => {
        state.data.settings.cloudSyncApiKey = e.target.value.trim();
        await persistData();
      };
    }
    const setCloudAutoSync = document.getElementById('setCloudAutoSync');
    if (setCloudAutoSync) {
      setCloudAutoSync.onchange = async (e) => {
        state.data.settings.cloudAutoSync = e.target.value === 'true';
        await persistData();
        showToast(state.data.settings.cloudAutoSync ? 'Otomatik bulut eşitleme açıldı.' : 'Otomatik bulut eşitleme kapatıldı.');
      };
    }

    const btnCloudPush = document.getElementById('btnCloudPush');
    if (btnCloudPush) {
      btnCloudPush.onclick = async () => {
        const urlEl = document.getElementById('setCloudSyncUrl');
        const keyEl = document.getElementById('setCloudSyncApiKey');
        const url = (urlEl ? urlEl.value : state.data.settings.cloudSyncUrl || '').trim();
        const apiKey = (keyEl ? keyEl.value : state.data.settings.cloudSyncApiKey || '').trim();
        state.data.settings.cloudSyncUrl = url;
        state.data.settings.cloudSyncApiKey = apiKey;
        await persistData();
        if (!url) { showToast('Lütfen önce Bulut Senkronizasyon URL girin.'); return; }
        if (window.apiaryBridge && window.apiaryBridge.cloudSync) {
          const res = await window.apiaryBridge.cloudSync({ url, apiKey, action: 'push', payload: state.data });
          if (res && res.ok) showToast('Veriler buluta başarıyla gönderildi.');
          else alert('Bulut gönderme hatası: ' + ((res && res.error) || 'Bilinmeyen hata'));
        }
      };
    }

    const btnCloudPull = document.getElementById('btnCloudPull');
    if (btnCloudPull) {
      btnCloudPull.onclick = async () => {
        const urlEl = document.getElementById('setCloudSyncUrl');
        const keyEl = document.getElementById('setCloudSyncApiKey');
        const url = (urlEl ? urlEl.value : state.data.settings.cloudSyncUrl || '').trim();
        const apiKey = (keyEl ? keyEl.value : state.data.settings.cloudSyncApiKey || '').trim();
        state.data.settings.cloudSyncUrl = url;
        state.data.settings.cloudSyncApiKey = apiKey;
        if (!url) { showToast('Lütfen önce Bulut Senkronizasyon URL girin.'); return; }
        if (window.apiaryBridge && window.apiaryBridge.cloudSync) {
          const res = await window.apiaryBridge.cloudSync({ url, apiKey, action: 'pull' });
          if (res && res.ok && res.data) {
            state.data = res.data;
            render();
            showToast('Buluttan veriler başarıyla alındı.');
          } else {
            alert('Buluttan alma hatası: ' + ((res && res.error) || 'Bilinmeyen hata'));
          }
        }
      };
    }

    // Kendi MP3 / Müzik Dosyaları & Otomatik Yedekleme & Tartı Sensörü & Fotoğraf Büyütme
    const btnPickCustomMusic = document.getElementById('btnPickCustomMusic');
    if (btnPickCustomMusic && window.apiaryBridge && window.apiaryBridge.pickMusicFiles) {
      btnPickCustomMusic.onclick = async () => {
        const res = await window.apiaryBridge.pickMusicFiles();
        if (res && res.ok && Array.isArray(res.files)) {
          const existing = Array.isArray(state.data.settings.customMusicFiles) ? state.data.settings.customMusicFiles : [];
          const merged = [...existing];
          res.files.forEach((f) => {
            if (!merged.some((x) => x.path === f.path)) merged.push(f);
          });
          state.data.settings.customMusicFiles = merged;
          if (res.files[0]) {
            state.data.settings.musicTrack = res.files[0].id;
            M.setCustomTracks(merged);
            M.setTrack(res.files[0].id);
          }
          await persistData();
          render();
          showToast(`${res.files.length} müzik dosyası eklendi.`);
        }
      };
    }
    const btnClearCustomMusic = document.getElementById('btnClearCustomMusic');
    if (btnClearCustomMusic) {
      btnClearCustomMusic.onclick = async () => {
        state.data.settings.customMusicFiles = [];
        state.data.settings.musicTrack = 'classical-canon';
        M.setCustomTracks([]);
        M.setTrack('classical-canon');
        await persistData();
        render();
        showToast('Özel müzik listesi temizlendi.');
      };
    }

    const setAutoBackupEnabled = document.getElementById('setAutoBackupEnabled');
    if (setAutoBackupEnabled) {
      setAutoBackupEnabled.onchange = async (e) => {
        state.data.settings.autoBackupEnabled = e.target.value === 'true';
        await persistData();
      };
    }
    const btnCalChangeRegion = document.getElementById('btnCalChangeRegion');
    if (btnCalChangeRegion) {
      btnCalChangeRegion.onclick = () => {
        const sCur = state.data.settings || {};
        openModal('📍 Bölge / Konum Elle Gir', `
          <form id="calCustomRegionForm">
            <div class="field" style="margin-bottom:10px;">
              <label>Bulunduğunuz Bölge, İl veya İlçe Adını Yazın</label>
              <input type="text" id="calCustomLocInput" value="${escapeHtml(sCur.customLocationLabel || `${sCur.district || 'Silivri'}, ${sCur.city || 'İstanbul'}`)}" placeholder="Örn: Silivri, İstanbul veya Ordu, Altınordu" required />
            </div>
            <button type="submit" class="btn btn-primary">📍 Konumu Uygula & Takvimi Güncelle</button>
          </form>
        `);
        const cf = document.getElementById('calCustomRegionForm');
        if (cf) {
          cf.onsubmit = async (e) => {
            e.preventDefault();
            const q = (document.getElementById('calCustomLocInput').value || '').trim();
            if (!q) return;
            closeModal();
            await syncWeatherFromInternet(true, { customQuery: q });
            await updateCalendarForCurrentLocation();
          };
        }
      };
    }
    document.querySelectorAll('[data-read-desktop-alert]').forEach((btn) => {
      btn.onclick = async () => {
        const key = btn.getAttribute('data-read-desktop-alert');
        if (!Array.isArray(state.data.readAlertKeys)) state.data.readAlertKeys = [];
        if (!state.data.readAlertKeys.includes(key)) state.data.readAlertKeys.push(key);
        await persistData();
        render();
        showToast('Bildirim okunmuşlara taşındı.');
      };
    });
    document.querySelectorAll('[data-unread-desktop-alert]').forEach((btn) => {
      btn.onclick = async () => {
        const key = btn.getAttribute('data-unread-desktop-alert');
        if (Array.isArray(state.data.readAlertKeys)) {
          state.data.readAlertKeys = state.data.readAlertKeys.filter((k) => k !== key);
        }
        await persistData();
        render();
        showToast('Bildirim okunmamışlara geri alındı.');
      };
    });
    document.querySelectorAll('[data-delete-desktop-alert]').forEach((btn) => {
      btn.onclick = async () => {
        const key = btn.getAttribute('data-delete-desktop-alert');
        if (!Array.isArray(state.data.deletedAlertKeys)) state.data.deletedAlertKeys = [];
        if (!state.data.deletedAlertKeys.includes(key)) state.data.deletedAlertKeys.push(key);
        if (Array.isArray(state.data.readAlertKeys)) {
          state.data.readAlertKeys = state.data.readAlertKeys.filter((k) => k !== key);
        }
        try {
          const cur = JSON.parse(localStorage.getItem('aricilik_desktop_deleted_alerts') || '[]');
          if (!cur.includes(key)) cur.push(key);
          localStorage.setItem('aricilik_desktop_deleted_alerts', JSON.stringify(cur.slice(-200)));
        } catch (_e) {}
        await persistData();
        render();
        showToast('Bildirim kalıcı olarak silindi.');
      };
    });
    const updateCalendarForCurrentLocation = async () => {
      const s = state.data.settings || {};
      const locName = `${s.city || 'İstanbul'} / ${s.district || 'Silivri'}`;
      if (!window.apiaryBridge || !window.apiaryBridge.askAiAdvice) return;
      showToast(`${locName} için 12 aylık flora ve besleme planı güncelleniyor...`);
      try {
        const promptText = `Konum: ${locName} (Rakım: ${s.realAltitudeMeters || 100} m). Bu bölgenin gerçek arıcılık florasına (çiçeklenme zamanları, nektar akımı, bal akımı öncesi besleme kesme) göre 12 ay (0=Ocak .. 11=Aralık) için SADECE JSON dizisi döndür. Her eleman: {"feedingStatus":"...","feedingDetail":"...","swarmRisk":"...","honeyFlow":"...","superAdvice":"...","healthFocus":"..."} şeklinde kısa Türkçe olsun.`;
        const res = await window.apiaryBridge.askAiAdvice(promptText);
        if (res && res.ok && res.text) {
          const m = res.text.match(/\[[\s\S]*\]/);
          if (m) {
            const parsed = JSON.parse(m[0]);
            if (Array.isArray(parsed) && parsed.length === 12) {
              if (!state.data.customLocationPlans) state.data.customLocationPlans = {};
              const locKey = `${s.city || ''}-${s.district || ''}`.toLowerCase().trim();
              state.data.customLocationPlans[locKey] = parsed;
              await persistData();
              render();
              showToast(`${locName} konumu için 12 aylık takvim güncellendi!`);
            }
          }
        }
      } catch (_e) {
        showToast('Konuma göre takvim güncellenemedi.');
      }
    };
    const btnCalAutoLocate = document.getElementById('btnCalAutoLocate');
    if (btnCalAutoLocate) {
      btnCalAutoLocate.onclick = async () => {
        await syncWeatherFromInternet(true, { autoLocate: true });
        await updateCalendarForCurrentLocation();
      };
    }
    const btnCalUpdateByLoc = document.getElementById('btnCalUpdateByLoc');
    if (btnCalUpdateByLoc) {
      btnCalUpdateByLoc.onclick = updateCalendarForCurrentLocation;
    }
    document.querySelectorAll('[data-del-voicenote]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-voicenote');
        state.data.voiceNotes = (state.data.voiceNotes || []).filter((v) => v.id !== id);
        await persistData();
        render();
        showToast('Sesli not silindi.');
      };
    });
    document.querySelectorAll('[data-transcribe-voicenote]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-transcribe-voicenote');
        const v = (state.data.voiceNotes || []).find((x) => x.id === id);
        if (!v || !v.audioDataUrl || !window.apiaryBridge || !window.apiaryBridge.transcribeAudio) return;
        btn.disabled = true;
        btn.textContent = 'Çevriliyor...';
        const res = await window.apiaryBridge.transcribeAudio(v.audioDataUrl);
        if (res && res.ok && res.transcript) {
          v.transcript = res.transcript;
          await persistData();
          render();
          showToast('Sesli not yazıya çevrildi!');
        } else {
          btn.disabled = false;
          btn.textContent = '📝 Yazıya Çevir';
          showToast((res && res.error) || 'Çevrilemedi.');
        }
      };
    });
    const btnRunAutoBackupNow = document.getElementById('btnRunAutoBackupNow');
    if (btnRunAutoBackupNow && window.apiaryBridge && window.apiaryBridge.runAutoBackupNow) {
      btnRunAutoBackupNow.onclick = async () => {
        const res = await window.apiaryBridge.runAutoBackupNow();
        if (res && res.ok) showToast('Otomatik yedek alındı!');
        else alert('Yedek alınamadı: ' + ((res && res.error) || ''));
      };
    }
    const btnOpenBackupFolder = document.getElementById('btnOpenBackupFolder');
    if (btnOpenBackupFolder && window.apiaryBridge && window.apiaryBridge.openBackupFolder) {
      btnOpenBackupFolder.onclick = () => window.apiaryBridge.openBackupFolder();
    }

    const btnCheckUpdates = document.getElementById('btnCheckUpdates');
    if (btnCheckUpdates && window.apiaryBridge && window.apiaryBridge.checkForUpdates) {
      btnCheckUpdates.onclick = async () => {
        state.updateStatus = { state: 'checking', text: 'Güncellemeler denetleniyor...' };
        render();
        const res = await window.apiaryBridge.checkForUpdates();
        if (res && !res.ok && res.error) {
          state.updateStatus = { state: 'error', text: res.error };
          render();
        }
      };
    }
    const btnInstallUpdate = document.getElementById('btnInstallUpdate');
    if (btnInstallUpdate && window.apiaryBridge && window.apiaryBridge.installUpdate) {
      btnInstallUpdate.onclick = () => window.apiaryBridge.installUpdate();
    }

    document.querySelectorAll('[data-zoom-photo]').forEach((img) => {
      img.onclick = () => {
        const src = img.getAttribute('data-zoom-photo');
        if (!src) return;
        openModal('📷 Muayene / Çıta Fotoğrafı', `<div style="text-align:center;"><img src="${escapeHtml(src)}" style="max-width:100%; max-height:70vh; border-radius:10px;" /></div>`);
      };
    });

    const btnAddScaleLog = document.getElementById('btnAddScaleLog');
    if (btnAddScaleLog) {
      btnAddScaleLog.onclick = () => {
        const hives = state.data.hives || [];
        openModal('⚖️ Kovan Tartımı & Sensör Kaydı Ekle', `
          <form id="scaleLogForm">
            <div class="form-grid">
              <div class="field"><label>Tarih</label><input type="date" name="date" value="${getTodayIso()}" required /></div>
              <div class="field">
                <label>Kovan</label>
                <select name="hiveId">
                  ${hives.map((h) => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label>Ağırlık (kg)</label><input type="number" name="weightKg" step="0.05" min="1" max="200" value="32.5" required /></div>
              <div class="field"><label>İç Sıcaklık (°C)</label><input type="number" name="tempC" step="0.1" value="34.5" /></div>
              <div class="field"><label>İç Nem (%)</label><input type="number" name="humidity" min="0" max="100" value="60" /></div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn" id="cancelScaleModal">İptal</button>
              <button type="submit" class="btn btn-primary">Kaydet</button>
            </div>
          </form>
        `);
        document.getElementById('cancelScaleModal').onclick = closeModal;
        document.getElementById('scaleLogForm').onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          if (!Array.isArray(state.data.hiveWeights)) state.data.hiveWeights = [];
          state.data.hiveWeights.push({
            id: `wt-${Date.now()}`,
            hiveId: String(fd.get('hiveId')),
            date: String(fd.get('date')),
            weightKg: Number(fd.get('weightKg') || 0),
            tempC: fd.get('tempC') !== '' ? Number(fd.get('tempC')) : null,
            humidity: fd.get('humidity') !== '' ? Number(fd.get('humidity')) : null
          });
          await persistData();
          closeModal();
          render();
          showToast('Tartım / sensör kaydı eklendi.');
        };
      };
    }

    const inputScaleCsv = document.getElementById('inputScaleCsv');
    if (inputScaleCsv) {
      inputScaleCsv.onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const text = await file.text();
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        const firstHive = (state.data.hives && state.data.hives[0] && state.data.hives[0].id) || 'kovan-1';
        if (!Array.isArray(state.data.hiveWeights)) state.data.hiveWeights = [];
        let added = 0;
        lines.forEach((line, idx) => {
          if (idx === 0 && /tarih|date|weight/i.test(line)) return;
          const cols = line.split(/[;,]/).map((c) => c.trim());
          const weightKg = Number(cols[1]);
          if (cols[0] && !Number.isNaN(weightKg) && weightKg > 0) {
            state.data.hiveWeights.push({
              id: `wt-${Date.now()}-${idx}`,
              hiveId: firstHive,
              date: cols[0].slice(0, 10),
              weightKg,
              tempC: cols[2] ? Number(cols[2]) : null,
              humidity: cols[3] ? Number(cols[3]) : null
            });
            added++;
          }
        });
        await persistData();
        render();
        showToast(`${added} tartım kaydı CSV dosyasından içe aktarıldı.`);
      };
    }

    document.querySelectorAll('[data-del-weight]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.getAttribute('data-del-weight');
        state.data.hiveWeights = (state.data.hiveWeights || []).filter((w) => w.id !== id);
        await persistData();
        render();
        showToast('Tartım kaydı silindi.');
      };
    });

    // Gündüz / Akşamüstü / Gece Döngüsü & Hız Kontrolleri
    const bindSettingChange = (id, key, transform = (v) => v, rerender = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = async (e) => {
        state.data.settings[key] = transform(e.target.value);
        applyTheme();
        await persistData();
        if (rerender) render();
      };
    };

    bindSettingChange('setDayNightEnabled', 'dayNightCycleEnabled', (v) => v === 'true', true);
    bindSettingChange('setDayNightOverride', 'dayNightOverride', (v) => v, true);
    bindSettingChange('setDayStart', 'dayStartHour', (v) => v || '08:00', false);
    bindSettingChange('setSunsetStart', 'sunsetStartHour', (v) => v || '16:00', false);
    bindSettingChange('setNightStart', 'nightStartHour', (v) => v || '19:00', false);
    bindSettingChange('setNightCrickets', 'nightCricketsSound', (v) => v === 'true', false);

    const setTickerSpeedRange = document.getElementById('setTickerSpeedRange');
    if (setTickerSpeedRange) {
      setTickerSpeedRange.oninput = (e) => {
        const v = Number(e.target.value);
        state.data.settings.tickerSpeedSec = v;
        const lbl = document.getElementById('setTickerSpeedVal');
        if (lbl) lbl.textContent = `${v} sn`;
        applyTheme();
      };
      setTickerSpeedRange.onchange = async () => { await persistData(); };
    }

    const setBeeSpeedRange = document.getElementById('setBeeSpeedRange');
    if (setBeeSpeedRange) {
      setBeeSpeedRange.oninput = (e) => {
        const v = Number(e.target.value);
        state.data.settings.beeSpeedMultiplier = v;
        const lbl = document.getElementById('setBeeSpeedVal');
        if (lbl) lbl.textContent = `${v.toFixed(1)}x`;
        applyTheme();
      };
      setBeeSpeedRange.onchange = async () => { await persistData(); };
    }

    // Yazı Tipi, Boyut & Renk Ayarları
    bindSettingChange('setFontFamily', 'fontFamily', (v) => v, false);
    const setFontSizeRange = document.getElementById('setFontSizeRange');
    if (setFontSizeRange) {
      setFontSizeRange.oninput = (e) => {
        const v = Number(e.target.value);
        state.data.settings.fontSize = v;
        const lbl = document.getElementById('setFontSizeVal');
        if (lbl) lbl.textContent = `${v} px`;
        applyTheme();
      };
      setFontSizeRange.onchange = async () => { await persistData(); };
    }
    const setFontColorPicker = document.getElementById('setFontColorPicker');
    if (setFontColorPicker) {
      setFontColorPicker.oninput = (e) => {
        state.data.settings.fontColor = e.target.value;
        applyTheme();
      };
      setFontColorPicker.onchange = async () => { await persistData(); };
    }
    const btnResetFontColor = document.getElementById('btnResetFontColor');
    if (btnResetFontColor) {
      btnResetFontColor.onclick = async () => {
        state.data.settings.fontColor = '';
        applyTheme();
        await persistData();
        render();
        showToast('Yazı rengi tema varsayılanına döndürüldü.');
      };
    }

    const setAlertColorPicker = document.getElementById('setAlertColorPicker');
    if (setAlertColorPicker) {
      setAlertColorPicker.oninput = (e) => {
        state.data.settings.alertColor = e.target.value;
        applyTheme();
      };
      setAlertColorPicker.onchange = async () => { await persistData(); };
    }
    const btnResetAlertColor = document.getElementById('btnResetAlertColor');
    if (btnResetAlertColor) {
      btnResetAlertColor.onclick = async () => {
        state.data.settings.alertColor = '';
        applyTheme();
        await persistData();
        render();
        showToast('Uyarı & Dikkat yazı rengi varsayılana döndürüldü.');
      };
    }

    // Ayarlar sayfasındaki Hava Durumu Otomatik / Manuel Kontrolü
    const applyManualWeatherSettings = async () => {
      const ovEl = document.getElementById('setWeatherManualOverride');
      const tEl = document.getElementById('setManualTemp');
      const wEl = document.getElementById('setManualWind');
      const rEl = document.getElementById('setManualRain');
      if (ovEl) state.data.settings.weatherManualOverride = ovEl.value === 'true';
      if (tEl) state.data.settings.weatherManualTemp = Number(tEl.value);
      if (wEl) state.data.settings.weatherManualWind = wEl.value;
      if (rEl) state.data.settings.weatherManualRain = rEl.value;
      if (state.data.settings.weatherManualOverride) {
        if (tEl) state.weatherTemp = Number(tEl.value);
        if (wEl) state.weatherWind = wEl.value;
        if (rEl) state.weatherRain = rEl.value;
      } else {
        syncWeatherFromInternet(true);
      }
      await persistData();
    };
    ['setWeatherManualOverride', 'setManualTemp', 'setManualWind', 'setManualRain'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.onchange = applyManualWeatherSettings;
    });

    const btnSetMusicToggle = document.getElementById('btnSetMusicToggle');
    if (btnSetMusicToggle) btnSetMusicToggle.onclick = toggleMusicState;
    const btnSetMusicPrev = document.getElementById('btnSetMusicPrev');
    if (btnSetMusicPrev) btnSetMusicPrev.onclick = () => stepMusicTrack(-1);
    const btnSetMusicStop = document.getElementById('btnSetMusicStop');
    if (btnSetMusicStop) btnSetMusicStop.onclick = stopMusicState;
    const btnSetMusicNext = document.getElementById('btnSetMusicNext');
    if (btnSetMusicNext) btnSetMusicNext.onclick = () => stepMusicTrack(1);

    const setMusicTrackSelect = document.getElementById('setMusicTrackSelect');
    if (setMusicTrackSelect) {
      setMusicTrackSelect.onchange = async (e) => {
        state.data.settings.musicTrack = e.target.value;
        M.setTrack(e.target.value);
        syncMusicUi();
        await persistData();
      };
    }

    const setMusicVolRange = document.getElementById('setMusicVolRange');
    if (setMusicVolRange) {
      setMusicVolRange.oninput = (e) => {
        const v = Number(e.target.value) / 100;
        state.data.settings.musicVolume = v;
        const lbl = document.getElementById('setMusicVolVal');
        if (lbl) lbl.textContent = `%${e.target.value}`;
        M.setVolume(v);
        syncMusicUi();
      };
      setMusicVolRange.onchange = async () => { await persistData(); };
    }

    const setRegionEl = document.getElementById('setRegion');
    const setCityEl = document.getElementById('setCity');
    if (setRegionEl) {
      setRegionEl.onchange = () => {
        const reg = setRegionEl.value;
        state.data.settings.region = reg;
        const cities = K.PROVINCES_BY_REGION[reg] || [];
        if (cities.length > 0 && !cities.includes(state.data.settings.city)) {
          state.data.settings.city = cities[0];
          const dists = K.DISTRICTS_BY_CITY[cities[0]] || ['Merkez'];
          state.data.settings.district = dists[0];
        }
        render();
      };
    }
    if (setCityEl) {
      setCityEl.onchange = () => {
        const c = setCityEl.value;
        state.data.settings.city = c;
        const dists = K.DISTRICTS_BY_CITY[c] || ['Merkez'];
        state.data.settings.district = dists[0];
        render();
      };
    }

    const btnSaveCloudSync = document.getElementById('btnSaveCloudSync');
    if (btnSaveCloudSync) {
      btnSaveCloudSync.onclick = async () => {
        state.data.settings.supabaseUrl = (document.getElementById('setSupabaseUrl') || {}).value?.trim() || '';
        state.data.settings.supabaseAnonKey = (document.getElementById('setSupabaseAnonKey') || {}).value?.trim() || '';
        state.data.settings.cloudSyncCode = (document.getElementById('setCloudSyncCode') || {}).value?.trim() || ensureQrToken();
        await persistData();
        const cfg = getDesktopCloudCfg();
        if (CS.isConfigured && CS.isConfigured(cfg)) {
          const r = await CS.pushToSupabase(cfg, state.data);
          showToast(r.ok ? '☁️ Bulut ayarları kaydedildi ve veriler eşitlendi!' : `☁️ Bağlantı hatası: ${r.error}`);
        } else {
          showToast('Bulut ayarları kaydedildi (URL, Anahtar ve Kod doldurulunca aktif olur).');
        }
        render();
      };
    }
    const btnPushCloudNow = document.getElementById('btnPushCloudNow');
    if (btnPushCloudNow) {
      btnPushCloudNow.onclick = async () => {
        const cfg = getDesktopCloudCfg();
        if (!CS.isConfigured || !CS.isConfigured(cfg)) {
          showToast('Önce Supabase URL, Anon Key ve Eşitleme Kodunu kaydedin.');
          return;
        }
        const r = await CS.pushToSupabase(cfg, state.data);
        showToast(r.ok ? '⬆️ Veriler buluta başarıyla gönderildi!' : `Bulut hatası: ${r.error}`);
      };
    }
    const btnPullCloudNow = document.getElementById('btnPullCloudNow');
    if (btnPullCloudNow) {
      btnPullCloudNow.onclick = async () => {
        const cfg = getDesktopCloudCfg();
        if (!CS.isConfigured || !CS.isConfigured(cfg)) {
          showToast('Önce Supabase URL, Anon Key ve Eşitleme Kodunu kaydedin.');
          return;
        }
        const r = await CS.pullFromSupabase(cfg);
        if (r.ok && r.data && typeof r.data === 'object') {
          state.data = r.data;
          await persistData();
          render();
          showToast('⬇️ Güncel veriler buluttan alındı!');
        } else if (r.ok && r.empty) {
          showToast('Bulutta henüz kayıtlı veri yok; önce Buluta Gönder yapın.');
        } else {
          showToast(`Bulut hatası: ${r.error || 'Veri alınamadı'}`);
        }
      };
    }
    const btnShowCloudQr = document.getElementById('btnShowCloudQr');
    if (btnShowCloudQr) {
      btnShowCloudQr.onclick = async () => {
        if (!state.data.settings.cloudSyncCode && !state.data.settings.qrToken) {
          state.data.settings.cloudSyncCode = ensureQrToken();
          await persistData();
        }
        const cfg = getDesktopCloudCfg();
        if (!cfg.syncCode) cfg.syncCode = ensureQrToken();
        const cloudUrl = CS.buildCloudMobileLink ? CS.buildCloudMobileLink(cfg) : 'https://gulay24414-sys.github.io/aricilik-asistanim/';
        const qrSvg = window.APIARY_QR && typeof window.APIARY_QR.toSvg === 'function' ? window.APIARY_QR.toSvg(cloudUrl, { size: 220 }) : '';
        openModal('📱 HTTPS Telefon Uygulaması & Bulut QR', `
          <p style="font-size:13px; margin:0 0 10px;">Telefonunuzun kamerasıyla bu QR kodu okutun. Bilgisayar kapalıyken bile çalışan <strong>HTTPS</strong> sürümü açılacaktır:</p>
          <div style="text-align:center; padding:12px; background:#fff; border-radius:12px; margin-bottom:10px;">${qrSvg}</div>
          <div style="font-size:12px; margin-bottom:8px;"><strong>Eşitleme Kodu:</strong> <code>${escapeHtml(cfg.syncCode)}</code> <span id="cloudQrSyncBadge" style="font-size:11px; color:var(--text-muted);">(Buluta gönderiliyor…)</span></div>
          <div style="font-size:11.5px; word-break:break-all; background:var(--surface-alt); padding:8px; border-radius:8px; border:1px solid var(--border);">${escapeHtml(cloudUrl)}</div>
        `);
        if (CS.isConfigured && CS.isConfigured(cfg) && CS.pushToSupabase) {
          const pr = await CS.pushToSupabase(cfg, state.data);
          const b = document.getElementById('cloudQrSyncBadge');
          if (b) {
            b.textContent = pr && pr.ok
              ? `✓ Buluta yüklendi (${(state.data.hives || []).length} kovan)`
              : `⚠️ Bulut hatası: ${(pr && pr.error) || 'Gönderilemedi'}`;
          }
          if (pr && pr.ok && pr.pushedAt) _lastCloudUpdatedAt = pr.pushedAt;
        }
      };
    }
    const btnCopySupabaseSql = document.getElementById('btnCopySupabaseSql');
    if (btnCopySupabaseSql) {
      btnCopySupabaseSql.onclick = () => {
        const sql = `create table if not exists apiary_sync (\n  sync_code text primary key,\n  data jsonb not null,\n  updated_at timestamptz default now()\n);\nalter table apiary_sync disable row level security;`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(sql).then(() => showToast('📋 Supabase SQL kodu panoya kopyalandı!')).catch(() => {});
        } else {
          openModal('📋 Supabase Tablo SQL', `<pre style="white-space:pre-wrap; font-size:12px;">${escapeHtml(sql)}</pre>`);
        }
      };
    }

    const btnSaveSettings = document.getElementById('btnSaveSettings');
    if (btnSaveSettings) {
      btnSaveSettings.onclick = async () => {
        state.data.settings.apiaryName = document.getElementById('setApiaryName').value.trim() || 'Benim Arılığım';
        const regEl = document.getElementById('setRegion');
        const cityEl = document.getElementById('setCity');
        const distEl = document.getElementById('setDistrict');
        const altEl = document.getElementById('setAltitude');
        const autoWeatherEl = document.getElementById('setWeatherAutoSync');
        const prevCity = state.data.settings.city;
        const prevDist = state.data.settings.district;
        if (regEl) state.data.settings.region = regEl.value;
        if (cityEl) state.data.settings.city = cityEl.value;
        if (distEl) state.data.settings.district = distEl.value.trim() || 'Merkez';
        if (state.data.settings.city !== prevCity || state.data.settings.district !== prevDist) {
          delete state.data.settings.lat;
          delete state.data.settings.lon;
        }
        if (autoWeatherEl) state.data.settings.weatherAutoSync = autoWeatherEl.value === 'true';
        if (altEl) state.data.settings.altitude = altEl.value;
        const newCap = Math.min(12, Math.max(8, Number(document.getElementById('setCapacity').value || 10)));
        state.data.settings.hiveFrameCapacity = newCap;
        resizeAllHiveLayouts(newCap);
        state.data.settings.inspectionIntervalDays = Math.min(45, Math.max(3, Number(document.getElementById('setIntervalDays').value || 10)));
        const geminiEl = document.getElementById('setGeminiApiKey');
        if (geminiEl) state.data.settings.geminiApiKey = geminiEl.value.trim();
        await persistData();
        render();
        showToast('Ayarlar kaydedildi.');
        if (state.data.settings.weatherAutoSync !== false) syncWeatherFromInternet(true);
      };
    }

    const btnExport = document.getElementById('btnExportBackup');
    if (btnExport && window.apiaryBridge) {
      btnExport.onclick = async () => {
        const res = await window.apiaryBridge.exportBackup(state.data);
        if (res && res.ok) showToast('Yedek dosyası kaydedildi.');
      };
    }

    const btnImport = document.getElementById('btnImportBackup');
    if (btnImport && window.apiaryBridge) {
      btnImport.onclick = async () => {
        const res = await window.apiaryBridge.importBackup();
        if (res && res.ok && res.data) {
          state.data = res.data;
          render();
          showToast('Yedek başarıyla geri yüklendi.');
        } else if (res && res.error) {
          alert(res.error);
        }
      };
    }

    const btnReset = document.getElementById('btnResetDefaults');
    if (btnReset && window.apiaryBridge) {
      btnReset.onclick = async () => {
        if (!confirm('Tüm kayıtlarınız silinip varsayılan 2 adet 2 katlı kovan düzenine dönülecek. Onaylıyor musunuz?')) return;
        state.data = await window.apiaryBridge.resetData();
        render();
        showToast('Varsayılan verilere sıfırlandı.');
      };
    }
  }

  function render() {
    applyTheme();
    syncMusicUi();
    const s = state.data.settings;
    const region = K.REGIONS[s.region] || K.REGIONS.marmara;
    document.getElementById('sidebarApiaryName').textContent = s.apiaryName;
    document.getElementById('sidebarRegion').textContent = region.name;
    const locDetail = document.getElementById('sidebarLocationDetail');
    if (locDetail) locDetail.textContent = `${s.city || 'İstanbul'} / ${s.district || 'Silivri'}`;
    updateClockUi();

    const unreadCnt = getActiveDesktopAlerts().filter((a) => a.type === 'danger' || a.type === 'amber' || a.category).length;
    const topAlertBadge = document.getElementById('navTopAlertBadge');
    if (topAlertBadge) {
      topAlertBadge.textContent = unreadCnt > 0 ? String(unreadCnt) : '';
      topAlertBadge.style.display = unreadCnt > 0 ? 'inline-block' : 'none';
    }
    if (window.apiaryBridge && window.apiaryBridge.setBadgeCount) {
      let dataUrl = '';
      if (unreadCnt > 0) {
        try {
          const cv = document.createElement('canvas');
          cv.width = 32; cv.height = 32;
          const cx = cv.getContext('2d');
          cx.fillStyle = '#dc2626';
          cx.beginPath();
          cx.arc(16, 16, 15, 0, Math.PI * 2);
          cx.fill();
          cx.strokeStyle = '#ffffff';
          cx.lineWidth = 2;
          cx.stroke();
          cx.fillStyle = '#ffffff';
          cx.font = 'bold 17px Arial';
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillText(unreadCnt > 99 ? '99+' : String(unreadCnt), 16, 17);
          dataUrl = cv.toDataURL('image/png');
        } catch (_cErr) {}
      }
      window.apiaryBridge.setBadgeCount({ count: unreadCnt, dataUrl });
    }

    const unseenLegal = (state.legalUpdates || []).filter((u) => !(state.data.seenLegalIds || []).includes(u.id)).length;
    const legalBadge = document.getElementById('navLegalBadge');
    if (legalBadge) {
      legalBadge.textContent = unseenLegal > 0 ? String(unseenLegal) : '';
      legalBadge.style.display = unseenLegal > 0 ? 'inline-block' : 'none';
    }

    const unseenGrants = (state.grantUpdates || []).filter((g) => !(state.data.seenGrantIds || []).includes(g.id)).length;
    const grantBadge = document.getElementById('navGrantBadge');
    if (grantBadge) {
      grantBadge.textContent = unseenGrants > 0 ? String(unseenGrants) : '';
      grantBadge.style.display = unseenGrants > 0 ? 'inline-block' : 'none';
    }

    document.querySelectorAll('#navList .nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === state.activeTab);
    });

    const meta = TAB_META[state.activeTab] || TAB_META.dashboard;
    document.getElementById('pageTitle').textContent = meta.title;
    document.getElementById('pageSubtitle').textContent = meta.sub;

    const extraHelpers = {
      THEMES,
      ACCENT_OPTIONS,
      getQueenColor,
      getHiveTotalFrames
    };

    const main = document.getElementById('mainContent');
    try {
      if (state.activeTab === 'alerts') main.innerHTML = renderAlertsTab();
      else if (state.activeTab === 'dashboard') main.innerHTML = renderDashboard();
      else if (state.activeTab === 'hives') main.innerHTML = renderHives();
      else if (state.activeTab === 'health_card') main.innerHTML = E ? E.renderHealthCardTab(state, extraHelpers) : '';
      else if (state.activeTab === 'calendar') main.innerHTML = renderCalendar();
      else if (state.activeTab === 'flora') main.innerHTML = renderFloraTab();
      else if (state.activeTab === 'feeding') main.innerHTML = renderFeeding();
      else if (state.activeTab === 'swarm') main.innerHTML = renderSwarm();
      else if (state.activeTab === 'diseases') main.innerHTML = renderDiseases();
      else if (state.activeTab === 'locations') main.innerHTML = E ? E.renderLocationsTab(state) : '';
      else if (state.activeTab === 'yield') main.innerHTML = renderYieldAndWinter();
      else if (state.activeTab === 'websearch') main.innerHTML = F.renderWebSearchTab(state);
      else if (state.activeTab === 'news') main.innerHTML = F.renderDailyNewsTab(state);
      else if (state.activeTab === 'science') main.innerHTML = F.renderScienceTab(state);
      else if (state.activeTab === 'grants') main.innerHTML = F.renderGrantsTab(state);
      else if (state.activeTab === 'guide_basics') main.innerHTML = renderGuideSection('basics');
      else if (state.activeTab === 'guide_management') main.innerHTML = renderGuideSection('management');
      else if (state.activeTab === 'guide_products') main.innerHTML = renderGuideSection('products');
      else if (state.activeTab === 'guide_legal') main.innerHTML = renderGuideSection('legal');
      else if (state.activeTab === 'records') main.innerHTML = renderRecordsAndSettings();
      else if (state.activeTab === 'general_notes') main.innerHTML = E ? E.renderGeneralNotesTab(state) : '';
      else if (state.activeTab === 'settings') main.innerHTML = E ? E.renderSettingsTab(state, extraHelpers) : '';

      bindTabEvents();
      applyDetailsState(main);
      updateNewsTicker();
    } catch (renderErr) {
      console.error('Render error in tab', state.activeTab, renderErr);
      if (main) {
        main.innerHTML = `
          <div class="card">
            <div class="alert-box danger" style="margin:0;">
              <h4>⚠️ Bu Sekme Yüklenirken Beklenmeyen Bir Hata Oluştu</h4>
              <p>${escapeHtml(renderErr && renderErr.message ? renderErr.message : String(renderErr))}</p>
            </div>
            <div style="margin-top:12px; display:flex; gap:8px;">
              <button type="button" class="btn btn-primary" id="btnErrRecoverHome">🏠 Genel Bakış'a Dön</button>
              <button type="button" class="btn" id="btnErrRetryTab">🔄 Tekrar Dene</button>
            </div>
          </div>
        `;
        const bHome = document.getElementById('btnErrRecoverHome');
        if (bHome) bHome.onclick = () => { state.activeTab = 'dashboard'; render(); };
        const bRetry = document.getElementById('btnErrRetryTab');
        if (bRetry) bRetry.onclick = () => render();
      }
    }
  }

  function triggerDesktopReminderNotifications() {
    if (AC.triggerDesktopReminderNotifications) {
      AC.triggerDesktopReminderNotifications(state, E, () => {
        state.activeTab = 'alerts';
        render();
      });
    }
  }

  let _transcribingVoice = false;
  async function autoTranscribePendingVoiceNotes() {
    if (_transcribingVoice || !state.data || !window.apiaryBridge || !window.apiaryBridge.transcribeAudio) return;
    const pending = (state.data.voiceNotes || []).filter((v) => v && v.audioDataUrl && (!v.transcript || v.transcript === 'Sesli saha notu'));
    if (pending.length === 0) return;
    _transcribingVoice = true;
    let changed = false;
    try {
      for (const v of pending.slice(0, 5)) {
        const res = await window.apiaryBridge.transcribeAudio(v.audioDataUrl);
        if (res && res.ok && res.transcript) {
          v.transcript = res.transcript;
          const hivesList = state.data.hives || [];
          let targetHive = hivesList.find((h) => h.id === v.hiveId) || null;
          if (!targetHive && U && typeof U.detectHiveFromTranscript === 'function') {
            const det = U.detectHiveFromTranscript(res.transcript, hivesList);
            if (det && det.matched && det.hive) {
              targetHive = det.hive;
              v.hiveId = targetHive.id;
            }
          }
          if (targetHive) {
            if (!Array.isArray(state.data.inspections)) state.data.inspections = [];
            state.data.inspections.unshift({
              id: `insp-v-tr-${v.id}`,
              hiveId: targetHive.id,
              date: (v.createdAt || '').slice(0, 10) || todayIso(),
              notes: `[Sesli Not] ${res.transcript}`
            });
          } else {
            if (!Array.isArray(state.data.generalNotes)) state.data.generalNotes = [];
            state.data.generalNotes.unshift({
              id: `gn-tr-${v.id}`,
              createdAt: v.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              category: 'Sesli Not Çevirisi',
              title: 'Sesli Not (Genel)',
              body: res.transcript
            });
          }
          changed = true;
        }
      }
      if (changed) {
        await persistData();
        render();
        showToast('Gelen sesli notlar yazıya çevrildi ve Genel Notlar’a eklendi!');
      }
    } catch (_e) {
    } finally {
      _transcribingVoice = false;
    }
  }

  async function init() {
    if (window.apiaryBridge) {
      state.data = await window.apiaryBridge.loadData();
      if (state.data && state.data.settings && !state.data.settings.qrToken) {
        ensureQrToken();
        await saveLocalDesktopOnly();
      }
      state.appInfo = await window.apiaryBridge.getAppInfo();
      if (window.apiaryBridge.getMobileInfo) {
        state.mobileInfo = await window.apiaryBridge.getMobileInfo();
      }
      setTimeout(() => {
        triggerDesktopReminderNotifications();
        autoTranscribePendingVoiceNotes();
        pullCloudSyncIfNewer({ silent: true });
      }, 1500);
      if (typeof window !== 'undefined' && window.addEventListener) {
        window.addEventListener('focus', () => {
          pullCloudSyncIfNewer({ silent: true });
        });
      }
      if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) pullCloudSyncIfNewer({ silent: true });
        });
      }
      setInterval(() => {
        pullCloudSyncIfNewer({ silent: true });
      }, 15000);
      if (window.apiaryBridge.onDataSynced) {
        window.apiaryBridge.onDataSynced(async (syncedData) => {
          if (syncedData && Array.isArray(syncedData.hives)) {
            const prevS = (state.data && state.data.settings) || {};
            const nextS = syncedData.settings || {};
            const locChanged = isDesktopLocationChanged(prevS, nextS);
            state.data = syncedData;
            render();
            showToast('Mobil cihazdan veriler senkronize edildi.');
            if (locChanged) syncWeatherFromInternet(true);
            const cfg = getDesktopCloudCfg();
            if (CS.isConfigured && CS.isConfigured(cfg) && CS.pushToSupabase) {
              CS.pushToSupabase(cfg, state.data).then((pr) => {
                if (pr && pr.ok && pr.pushedAt) _lastCloudUpdatedAt = pr.pushedAt;
              }).catch(() => {});
            }
            await autoTranscribePendingVoiceNotes();
            triggerDesktopReminderNotifications();
          }
        });
      }
      if (window.apiaryBridge.onUpdateStatus) {
        window.apiaryBridge.onUpdateStatus((status) => {
          state.updateStatus = status;
          if (status && status.state === 'downloaded') {
            showToast(`Yeni sürüm (${status.version || ''}) indirildi! Ayarlar'dan yükleyebilirsiniz.`);
          }
          if (state.activeTab === 'settings') render();
        });
      }
    } else {
      const saved = localStorage.getItem('aricilik_data');
      state.data = saved ? JSON.parse(saved) : { settings: { apiaryName: 'Benim Arılığım', region: 'marmara', city: 'İstanbul', district: 'Silivri', altitude: 'sahil', hiveFrameCapacity: 10, inspectionIntervalDays: 10, theme: 'orange-honey', accentColor: 'default', beeDensity: 'normal', backdropScene: 'honeycomb', panelOpacity: 0.82, textOpacity: 1.0, brandLogo: 'bee', weatherAutoSync: true, weatherManualOverride: false, musicEnabled: false, musicTrack: 'apiary-morning', musicVolume: 0.35 }, hives: [], inspections: [], feedings: [], varroaLogs: [], harvests: [], finances: [], winterChecklist: {}, tasks: [], dailyCareCompleted: {}, seenLegalIds: [], seenGrantIds: [], bookmarkedArticles: [], inventory: { emptyBoxes: 2, drawnCombs: 10, foundationSheets: 20, emptyFrames: 15, fondantKg: 4, jarsCount: 24 } };
    }

    if (state.data && state.data.settings && state.data.settings.weatherManualOverride) {
      const s = state.data.settings;
      if (s.weatherManualTemp != null) state.weatherTemp = Number(s.weatherManualTemp);
      if (s.weatherManualWind) state.weatherWind = s.weatherManualWind;
      if (s.weatherManualRain) state.weatherRain = s.weatherManualRain;
    }

    document.querySelectorAll('#navList .nav-btn').forEach((btn) => {
      btn.onclick = () => {
        const nextTab = btn.getAttribute('data-tab');
        state.activeTab = nextTab;
        state.guideSearch = '';
        render();
        if (nextTab === 'news' && state.newsItems.length === 0 && !state.newsLoading) syncNewsFromInternet();
        if (nextTab === 'science' && state.scienceItems.length === 0 && !state.scienceLoading) syncScienceFromInternet(state.scienceQuery);
        if (nextTab === 'grants' && state.grantUpdates.length === 0 && !state.grantsLoading) syncGrantsFromInternet(false);
        if (nextTab === 'guide_legal' && state.legalUpdates.length === 0 && !state.legalLoading) syncLegalFromInternet(false);
      };
    });

    document.getElementById('modalCloseBtn').onclick = closeModal;
    document.getElementById('modalBackdrop').onclick = (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    };
    const btnThemePickerEl = document.getElementById('btnThemePicker');
    if (btnThemePickerEl) btnThemePickerEl.onclick = openThemeModal;
    const brandLogoBtn = document.getElementById('brandLogoBtn');
    if (brandLogoBtn) brandLogoBtn.onclick = openThemeModal;

    const btnMobileQrQuick = document.getElementById('btnMobileQrQuick');
    if (btnMobileQrQuick) {
      btnMobileQrQuick.onclick = () => {
        state.activeTab = 'settings';
        render();
      };
    }

    const btnDayPhasePill = document.getElementById('btnDayPhasePill');
    if (btnDayPhasePill) {
      btnDayPhasePill.onclick = async () => {
        const order = ['auto', 'day', 'sunset', 'night'];
        const cur = state.data.settings.dayNightOverride || 'auto';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        state.data.settings.dayNightCycleEnabled = true;
        state.data.settings.dayNightOverride = next;
        applyTheme();
        await persistData();
        if (state.activeTab === 'settings') render();
        const labels = { auto: 'Otomatik Saat Döngüsü', day: 'Gündüz Modu', sunset: 'Akşamüstü (Gün Batımı)', night: 'Gece Modu' };
        showToast(`Görünüm: ${labels[next]}`);
      };
    }

    document.getElementById('btnQuickInspection').onclick = () => openInspectionModal(null);
    document.getElementById('btnQuickFeeding').onclick = openFeedingModal;
    document.getElementById('btnQuickVarroa').onclick = openVarroaModal;
    document.getElementById('btnAddHive').onclick = () => openHiveModal(null);

    // Üst Arama Çubuğu -> İnternet Arama Motoru
    const topbarSearchForm = document.getElementById('topbarSearchForm');
    if (topbarSearchForm) {
      topbarSearchForm.onsubmit = (e) => {
        e.preventDefault();
        const input = document.getElementById('topbarSearchInput');
        const q = input ? input.value.trim() : '';
        if (!q) return;
        state.activeTab = 'websearch';
        runWebSearch(q, 'all');
      };
    }

    // Müzik Kontrolleri (Üst Bar)
    const btnMusicToggle = document.getElementById('btnMusicToggle');
    if (btnMusicToggle) btnMusicToggle.onclick = toggleMusicState;
    const btnMusicPrev = document.getElementById('btnMusicPrev');
    if (btnMusicPrev) btnMusicPrev.onclick = () => stepMusicTrack(-1);
    const btnMusicStop = document.getElementById('btnMusicStop');
    if (btnMusicStop) btnMusicStop.onclick = stopMusicState;
    const btnMusicNext = document.getElementById('btnMusicNext');
    if (btnMusicNext) btnMusicNext.onclick = () => stepMusicTrack(1);
    const btnMusicPickTop = document.getElementById('btnMusicPickTop');
    if (btnMusicPickTop && window.apiaryBridge && window.apiaryBridge.pickMusicFiles) {
      btnMusicPickTop.onclick = async () => {
        const res = await window.apiaryBridge.pickMusicFiles();
        if (res && res.ok && Array.isArray(res.files) && res.files.length > 0) {
          const existing = Array.isArray(state.data.settings.customMusicFiles) ? state.data.settings.customMusicFiles : [];
          const merged = [...existing];
          res.files.forEach((f) => {
            if (!merged.some((x) => x.path === f.path)) merged.push(f);
          });
          state.data.settings.customMusicFiles = merged;
          state.data.settings.musicTrack = res.files[0].id;
          M.setCustomTracks(merged);
          M.setTrack(res.files[0].id);
          M.setVolume(state.data.settings.musicVolume != null ? Number(state.data.settings.musicVolume) : 0.35);
          M.setPlaying(true);
          state.data.settings.musicEnabled = true;
          syncMusicUi();
          await persistData();
          if (state.activeTab === 'settings') render();
          showToast(`Çalınıyor: ${res.files[0].name}`);
        }
      };
    }

    const btnYoutubeTop = document.getElementById('btnYoutubeTop');
    if (btnYoutubeTop) {
      btnYoutubeTop.onclick = async () => {
        if (window.apiaryBridge && window.apiaryBridge.toggleYoutubeWindow) {
          await window.apiaryBridge.toggleYoutubeWindow();
        } else {
          window.open('https://m.youtube.com', '_blank');
        }
      };
    }
    const selectMusicTrack = document.getElementById('selectMusicTrack');
    if (selectMusicTrack) {
      selectMusicTrack.onchange = async (e) => {
        state.data.settings.musicTrack = e.target.value;
        M.setTrack(e.target.value);
        syncMusicUi();
        await persistData();
        if (state.activeTab === 'records') render();
      };
    }
    const musicVolumeSlider = document.getElementById('musicVolumeSlider');
    if (musicVolumeSlider) {
      musicVolumeSlider.oninput = (e) => {
        const v = Number(e.target.value) / 100;
        state.data.settings.musicVolume = v;
        M.setVolume(v);
      };
      musicVolumeSlider.onchange = async () => {
        await persistData();
        if (state.activeTab === 'records') render();
      };
    }

    const btnRefreshTicker = document.getElementById('btnRefreshTicker');
    if (btnRefreshTicker) {
      btnRefreshTicker.onclick = () => {
        syncGrantsFromInternet(true);
        syncLegalFromInternet(true);
      };
    }

    window.addEventListener('error', (ev) => {
      console.error('Global error caught:', ev && (ev.error || ev.message));
    });
    window.addEventListener('unhandledrejection', (ev) => {
      console.error('Unhandled promise rejection:', ev && ev.reason);
    });

    render();
    updateNewsTicker();
    updateClockUi();
    setInterval(updateClockUi, 1000);

    // Başlangıçta internet servislerini paralel başlat (hibe/mevzuat açılışta sağ altta bildirim çıkarmaz)
    syncInternetTime();
    syncWeatherFromInternet(false);
    syncLegalFromInternet(false);
    syncGrantsFromInternet(false);
    syncNewsFromInternet();
    syncScienceFromInternet('');

    // Otomatik güncelleme bildirimi: sağ altta tıklanabilir sürüm uyarısı ve tek tıkla güncelleme/yeniden başlatma
    if (window.apiaryBridge && typeof window.apiaryBridge.onUpdateStatus === 'function') {
      window.apiaryBridge.onUpdateStatus((payload) => {
        if (!payload || !payload.state) return;
        if (payload.version) state._updateVersion = payload.version;
        const ver = state._updateVersion ? `v${state._updateVersion}` : 'yeni sürüm';
        const triggerInstallOrQueue = () => {
          if (state._updateDownloaded && window.apiaryBridge && window.apiaryBridge.installUpdate) {
            showToast(`🔄 ${ver} kuruluyor, uygulama yeniden başlatılıyor...`, { duration: 4000 });
            window.apiaryBridge.installUpdate();
          } else {
            state._pendingInstallOnDownload = true;
            showToast(`⏳ ${ver} indiriliyor... Tamamlanınca uygulama otomatik yeniden başlatılacak.`, { duration: 12000 });
          }
        };

        if (payload.state === 'available') {
          state._updateDownloaded = false;
          showToast(`🚀 Yeni güncelleme mevcut (${ver})! Güncellemek ve yeniden başlatmak için tıklayın.`, {
            clickable: true,
            duration: 20000,
            onClick: triggerInstallOrQueue
          });
        } else if (payload.state === 'progress' && state._pendingInstallOnDownload) {
          showToast(`⬇️ ${ver} indiriliyor (%${payload.percent || 0})... Bitince yeniden başlatılacak.`, {
            clickable: true,
            duration: 12000,
            onClick: triggerInstallOrQueue
          });
        } else if (payload.state === 'downloaded') {
          state._updateDownloaded = true;
          if (state._pendingInstallOnDownload && window.apiaryBridge && window.apiaryBridge.installUpdate) {
            window.apiaryBridge.installUpdate();
            return;
          }
          showToast(`🚀 Yeni güncelleme hazır (${ver})! Şimdi güncelle ve yeniden başlat.`, {
            clickable: true,
            duration: 30000,
            onClick: triggerInstallOrQueue
          });
        }
      });
    }

    // Periyodik otomatik güncelleme (30 dakikada bir)
    setInterval(() => {
      syncInternetTime();
      syncWeatherFromInternet(false);
      syncLegalFromInternet(true);
      syncGrantsFromInternet(true);
    }, 30 * 60 * 1000);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
