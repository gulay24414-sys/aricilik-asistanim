'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');

function collectJsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectJsFiles(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

function testSyntax() {
  const files = [
    path.join(rootDir, 'main.js'),
    path.join(rootDir, 'preload.js'),
    ...collectJsFiles(path.join(rootDir, 'src'))
  ];
  for (const f of files) {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  }
  console.log(`PASS syntax check (${files.length} files)`);
}

function testSharedUtils() {
  const U = require(path.join(rootDir, 'src', 'shared', 'utils.js'));
  const CS = require(path.join(rootDir, 'src', 'shared', 'cloudSync.js'));
  assert.strictEqual(U.formatDateTr('2026-12-15'), '15.12.2026');
  assert.strictEqual(U.formatDateTr(''), '—');
  assert.strictEqual(U.addDaysIso('2026-12-15', 16), '2026-12-31');
  assert.strictEqual(U.addDaysIso('2026-12-30', 3), '2027-01-02');
  assert.strictEqual(U.escapeHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
  const today = U.todayIso();
  assert.strictEqual(U.daysBetween(today), 0);
  assert.strictEqual(U.daysFromToday(today), 0);
  assert.strictEqual(U.daysFromToday(U.addDaysIso(today, 2)), 2);
  assert.strictEqual(U.daysBetween(U.addDaysIso(today, -2)), 2);

  assert.strictEqual(CS.isConfigured({ supabaseUrl: 'https://abc.supabase.co', supabaseAnonKey: 'key', syncCode: 'c1' }), true);
  assert.strictEqual(CS.isConfigured({ supabaseUrl: '', supabaseAnonKey: 'key', syncCode: 'c1' }), false);

  // Test detectHiveFromTranscript, computeHistorySmartAlerts, computeYearlyComparison
  const sampleHives = [{ id: 'h1', name: 'Kovan #1' }, { id: 'h2', name: 'Kovan #2' }];
  assert.strictEqual(U.detectHiveFromTranscript('1 numaralı kovan çok güçlü', sampleHives).hive.id, 'h1');
  assert.strictEqual(U.detectHiveFromTranscript('Kovan #2 kontrol edildi', sampleHives).hive.id, 'h2');
  assert.strictEqual(U.detectHiveFromTranscript('Bugün hava çok güzel', sampleHives).matched, false);

  const smart = U.computeHistorySmartAlerts({
    hives: sampleHives,
    inspections: [
      { id: 'i1', hiveId: 'h1', date: today, notes: 'Ana arı yüksüğü görüldü' },
      { id: 'i2', hiveId: 'h2', date: today, notes: 'Bölme yapıldı' }
    ],
    varroaLogs: [{ id: 'v1', hiveId: 'h1', date: today, method: 'Oksalik', withdrawalDays: 14 }]
  });
  assert.ok(smart.some((a) => a.title.includes('Oğul Kontrolü')), 'Smart alerts must detect yüksük -> Oğul Kontrolü');
  assert.ok(smart.some((a) => a.title.includes('Ana Arı Yumurta Kontrolü')), 'Smart alerts must detect bölme -> Yumurta Kontrolü');
  assert.ok(smart.some((a) => a.title.includes('Bal Hasadı Öncesi Güvenli Tarih')), 'Smart alerts must detect varroa -> Güvenli Tarih');

  const cmp = U.computeYearlyComparison({ hives: sampleHives, inspections: [], feedings: [], harvests: [] });
  assert.strictEqual(cmp.previous.totalHoneyKg, 0);
  assert.strictEqual(cmp.floraStartPrevious, 'Veri bekleniyor');
  const shortLink = CS.buildCloudMobileLink({ supabaseUrl: CS.DEFAULT_SUPABASE_URL, supabaseAnonKey: CS.DEFAULT_SUPABASE_ANON_KEY, syncCode: 'arilik1' });
  assert.strictEqual(shortLink, `${CS.CLOUD_MOBILE_BASE_URL}?cloud=arilik1`);
  const link = CS.buildCloudMobileLink({ supabaseUrl: 'https://abc.supabase.co', supabaseAnonKey: 'mykey', syncCode: 'arilik1' });
  const parsed = CS.parseCloudConfigFromUrl(link.split('?')[1].split('#')[0], '#' + link.split('#')[1]);
  assert.deepStrictEqual(parsed, { syncCode: 'arilik1', supabaseUrl: 'https://abc.supabase.co', supabaseAnonKey: 'mykey' });

  console.log('PASS shared utils & cloudSync unit tests');
}

function createDomSandbox(extra = {}) {
  const els = {};
  const makeEl = (id, attrs = {}) => {
    if (id && els[id]) return els[id];
    const o = {
      id: id || '',
      style: { setProperty() {}, removeProperty() {} },
      classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
      _attrs: { ...attrs },
      getAttribute(k) { return this._attrs[k] || ''; },
      setAttribute(k, v) { this._attrs[k] = String(v); },
      removeAttribute(k) { delete this._attrs[k]; },
      querySelectorAll: () => [],
      querySelector: () => null,
      addEventListener() {},
      _innerHTML: '',
      get innerHTML() { return this._innerHTML; },
      set innerHTML(v) { this._innerHTML = String(v || ''); },
      textContent: '',
      value: '',
      checked: false,
      disabled: false,
      getContext: () => ({ fillRect() {}, beginPath() {}, arc() {}, fill() {}, stroke() {}, fillText() {} }),
      toDataURL: () => ''
    };
    if (id) els[id] = o;
    return o;
  };
  const docListeners = {};
  const winListeners = {};
  const sandbox = {
    window: null,
    document: {
      getElementById: (id) => makeEl(id),
      querySelectorAll: () => [],
      querySelector: () => makeEl(),
      documentElement: makeEl('__html'),
      body: makeEl('__body'),
      addEventListener: (e, fn) => { docListeners[e] = fn; },
      createElement: () => makeEl()
    },
    localStorage: {
      _map: new Map(),
      getItem(k) { return this._map.has(k) ? this._map.get(k) : null; },
      setItem(k, v) { this._map.set(k, String(v)); },
      removeItem(k) { this._map.delete(k); }
    },
    navigator: { onLine: true, userAgent: 'node-test' },
    location: { search: '', origin: 'http://127.0.0.1:47820' },
    URLSearchParams,
    Notification: undefined,
    AudioContext: undefined,
    matchMedia: () => ({ matches: false }),
    FormData: function () {
      return {
        get: (k) => (k === 'hiveId' ? 'k1' : k === 'eventType' ? 'Kovan bölündü' : k === 'date' ? '2026-12-15' : 'egg')
      };
    },
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval: () => {},
    console,
    addEventListener: (e, fn) => { winListeners[e] = fn; },
    ...extra
  };
  sandbox.window = sandbox;
  return { sandbox, els, makeEl, docListeners };
}

async function testDesktopApp() {
  let savedData = null;
  const U = require(path.join(rootDir, 'src', 'shared', 'utils.js'));
  const today = U.todayIso();
  const sampleData = {
    settings: {
      apiaryName: 'Test Arılık',
      region: 'marmara',
      locationName: 'Silivri',
      lat: 41.08,
      lon: 28.25,
      inspectionIntervalDays: 10
    },
    hives: [
      { id: 'k1', name: 'Kovan #1', status: 'Aktif', stories: 1, broodBoxFrames: 6, broodBoxLayout: ['yavrulu'], queenYear: 2025, race: 'Anadolu', lastInspection: today }
    ],
    inspections: [],
    feedings: [],
    harvests: [],
    finances: [],
    tasks: [],
    varroaLogs: [],
    queenEvents: [],
    calendarEvents: [
      { id: 'c1', date: U.addDaysIso(today, 2), type: 'reminder', notify: true, title: '2 Gün Sonra İş', text: 'Test' },
      { id: 'c2', date: U.addDaysIso(today, -3), type: 'reminder', notify: true, title: 'Geçmiş İş', text: 'Silinmeli' },
      { id: 'c3', autoKey: 'wx-frost-test', date: today, type: 'reminder', notify: true, title: 'Otomatik Don', text: 'Tekrarlanmamalı' }
    ],
    voiceNotes: [],
    generalNotes: [],
    apiaryLocations: [{ id: 'loc-silivri', name: 'Silivri', lat: 41.08, lon: 28.25, flora: 'Kanola, Ayçiçeği', yearlyYields: [] }]
  };

  const { sandbox, els, makeEl, docListeners } = createDomSandbox({
    apiaryBridge: {
      loadData: async () => JSON.parse(JSON.stringify(sampleData)),
      saveData: async (d) => { savedData = d; return { ok: true }; },
      getAppInfo: async () => ({ version: '1.6.0' }),
      getMobileInfo: async () => ({ ok: false }),
      setBadgeCount: async () => ({ ok: true })
    }
  });

  const scripts = ['shared/utils.js', 'shared/cloudSync.js', 'shared/floraEngine.js', 'qr.js', 'knowledge.js', 'scenes.js', 'features.js', 'featuresExtra.js', 'musicEngine.js', 'modules/alertsCalendar.js', 'modules/colonyGuide.js', 'app.js'];
  for (const rel of scripts) {
    vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'src', rel), 'utf8'), sandbox, { filename: rel });
  }

  assert.strictEqual(typeof docListeners.DOMContentLoaded, 'function');
  await docListeners.DOMContentLoaded();
  await new Promise((r) => setTimeout(r, 80));

  const main = makeEl('mainContent');
  assert.ok(main.innerHTML.length > 100, 'Dashboard should render non-empty HTML');

  // Verify expired calendarEvents were cleaned up automatically
  assert.ok(!savedData || savedData.calendarEvents.every((c) => c.id !== 'c2'), 'Expired calendar reminders must be auto-deleted');

  // Test 3-5-8 form submission
  const qForm = makeEl('queenEventLogForm');
  assert.strictEqual(typeof qForm.onsubmit, 'function', 'queenEventLogForm.onsubmit must be bound');
  await qForm.onsubmit({ preventDefault() {} });
  assert.ok(savedData && savedData.queenEvents.length === 1, '3-5-8 submit must add queenEvent');
  assert.ok(savedData.calendarEvents.some((c) => String(c.autoKey || '').startsWith('qe-emerge-')), '3-5-8 submit must add emerge event to calendar');
  assert.strictEqual(makeEl('modalTitle').textContent, '🔔 3-5-8 Takibi Başlatıldı');

  // Test computeBiologicalReminders deduplication & 2-day rule
  const bio = sandbox.APIARY_EXTRA.computeBiologicalReminders(savedData, [{ date: today, tempMin: 10 }, { date: U.addDaysIso(today, 1), tempMin: 0, precipMm: 0, windMaxKmh: 10 }]);
  assert.ok(bio.some((b) => b.title.includes('2 Gün Sonra İş')), '2-day calendar reminder should be active');
  assert.ok(!bio.some((b) => b.title.includes('Geçmiş İş')), 'Expired reminder must not appear');
  assert.ok(!bio.some((b) => b.title.includes('Otomatik Don')), 'autoKey calendar entry must not duplicate in reminders');

  // Test extracted modules directly
  assert.strictEqual(typeof sandbox.APIARY_ALERTS_CALENDAR, 'object', 'APIARY_ALERTS_CALENDAR must be loaded');
  assert.strictEqual(typeof sandbox.APIARY_COLONY_GUIDE, 'object', 'APIARY_COLONY_GUIDE must be loaded');
  assert.strictEqual(sandbox.APIARY_COLONY_GUIDE.getQueenColor(2026).name, 'Beyaz');
  const diseasesHtml = sandbox.APIARY_COLONY_GUIDE.renderDiseases({ selectedDiseaseSymptoms: [], diseaseSearch: '', data: savedData }, sandbox.BEEKEEPING_KNOWLEDGE);
  assert.ok(diseasesHtml.includes('Varroa'), 'renderDiseases module output should include Varroa');
  const guideHtml = sandbox.APIARY_COLONY_GUIDE.renderGuideSection({ guideSearch: '' }, sandbox.BEEKEEPING_KNOWLEDGE, sandbox.APIARY_FEATURES, 'basics');
  assert.ok(guideHtml.includes('Langstroth'), 'renderGuideSection module output should include Langstroth');
  assert.ok(sandbox.APIARY_QR && typeof sandbox.APIARY_QR.toSvg === 'function', 'APIARY_QR.toSvg must be available');
  assert.ok(sandbox.APIARY_QR.toSvg('https://example.com', { size: 120 }).includes('<svg'), 'APIARY_QR.toSvg must render SVG');
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'index.html'), 'utf8').includes('https://*.supabase.co'), 'CSP must allow Supabase connect-src');
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'index.html'), 'utf8').includes('https://archive-api.open-meteo.com'), 'CSP must allow Open-Meteo Archive connect-src');

  // Test ARICILIK_FLORA unit rules
  const FL = sandbox.ARICILIK_FLORA;
  assert.ok(FL && typeof FL.computeFlowerTimeline === 'function', 'ARICILIK_FLORA must be loaded');
  const bursaProfile = FL.resolveFloraProfile({ region: 'marmara', city: 'Bursa', district: 'Osmangazi' });
  assert.ok(bursaProfile.flowers.some((f) => f.id === 'kestane') && bursaProfile.flowers.some((f) => f.id === 'dag_cicegi'), 'Bursa profile must include Kestane and Dağ Çiçeği');
  const silivriProfile = FL.resolveFloraProfile({ region: 'marmara', city: 'İstanbul', district: 'Silivri' });
  assert.ok(silivriProfile.label.includes('Trakya') && silivriProfile.flowers.some((f) => f.id === 'aycicegi'), 'Silivri profile must resolve to Trakya & include Ayçiçeği');
  assert.strictEqual(FL.evaluateBeeActivity({ tempC: 5, windKmh: 6, precipMm: 0, hour: 22 }).label, 'dinleniyor');
  assert.strictEqual(FL.evaluateBeeActivity({ tempC: 5, windKmh: 6, precipMm: 0, hour: 12 }).label, 'çalışmaz');
  assert.strictEqual(FL.evaluateBeeActivity({ tempC: 11, windKmh: 6, precipMm: 0, hour: 12 }).label, 'az çalışır');
  assert.strictEqual(FL.evaluateBeeActivity({ tempC: 19, windKmh: 6, precipMm: 0, hour: 12 }).label, 'çalışıyor');
  assert.strictEqual(FL.evaluateBeeActivity({ tempC: 25, windKmh: 6, precipMm: 0, hour: 12 }).label, 'yoğun çalışıyor');
  assert.strictEqual(FL.evaluateBeeActivity({ tempC: 25, windKmh: 24, precipMm: 0, hour: 12 }).label, 'kısıtlı');
  const coldNightEval = FL.evaluateDayForecast({ date: '2026-04-15', tempMax: 22, tempMin: 6, windMaxKmh: 8, precipMm: 0 }, { region: 'marmara', city: 'İstanbul', district: 'Silivri' });
  assert.strictEqual(coldNightEval.lowNightNectar, true);
  assert.ok(coldNightEval.explanation.includes('Gece soğuk'), 'Cold night must be noted in day forecast explanation');
  assert.ok(main.innerHTML.includes('Arılar') && main.innerHTML.includes('Çiçekler'), 'Desktop dashboard should include Arılar and Çiçekler status tiles');

  // Test customFlora override & AI prompt/parser helpers
  const promptText = FL.buildFloraResearchPrompt({ city: 'Bursa', district: 'Osmangazi', altitudeMeters: 146 });
  assert.ok(promptText.includes('Osmangazi') && promptText.includes('146'), 'buildFloraResearchPrompt must include location and altitude');
  const parsedFlora = FL.parseFloraResearchResponse('```json\n{"profileLabel":"Osmangazi Özel","flowers":[{"icon":"🌿","name":"Kekik","start":"05-10","peak":"06-01","end":"06-25","nectar":"Yüksek","pollen":"Orta","note":"Dağ eteği"}]}\n```');
  assert.strictEqual(parsedFlora.profileLabel, 'Osmangazi Özel');
  assert.strictEqual(parsedFlora.flowers.length, 1);
  const customProf = FL.resolveFloraProfile({ region: 'marmara', city: 'Bursa', customFlora: { profileLabel: 'Benim Listem', source: 'manual', flowers: parsedFlora.flowers } });
  assert.strictEqual(customProf.isCustom, true);
  assert.strictEqual(customProf.label, 'Benim Listem');
  assert.strictEqual(customProf.flowers[0].name, 'Kekik');

  const aiVision = require(path.join(rootDir, 'src', 'aiVision.js'));
  assert.strictEqual(typeof aiVision.researchRegionalFloraWithGemini, 'function', 'aiVision must export researchRegionalFloraWithGemini');

  // Test desktop flora tab render
  const floraNav = sandbox.document.getElementById('__flora_check');
  assert.ok(fs.readFileSync(path.join(rootDir, 'src', 'index.html'), 'utf8').includes('data-tab="flora"'), 'Desktop sidebar must include flora tab');
  assert.ok(floraNav !== null);

  // Test desktop getCalendarDayMarkers reflects location-specific flora
  const antalyaData = {
    ...savedData,
    settings: { ...savedData.settings, region: 'akdeniz', city: 'Antalya', district: 'Kaş', altitude: 'sahil' }
  };
  const antalyaMarchMarkers = sandbox.APIARY_EXTRA.getCalendarDayMarkers(antalyaData, 2026, 2, null, (m) => m);
  const allMarchTitles = Object.values(antalyaMarchMarkers).flat().map((x) => `${x.short || ''} ${x.title || ''}`).join(' | ');
  assert.ok(allMarchTitles.includes('Narenciye') && allMarchTitles.includes('Kaş'), 'Desktop calendar markers must include location-specific flower openings');

  console.log('PASS desktop app init, extracted modules, 3-5-8 submit, and reminder rules');
}

async function testMobileApp() {
  const U = require(path.join(rootDir, 'src', 'shared', 'utils.js'));
  const today = U.todayIso();
  const { sandbox, makeEl, docListeners } = createDomSandbox({
    fetch: async () => ({
      ok: true,
      json: async () => ({
        ok: true,
        data: {
          settings: { apiaryName: 'Mobil Test' },
          hives: [{ id: 'k1', name: 'Kovan #1', status: 'Aktif', stories: 1, broodBoxFrames: 5 }],
          calendarEvents: [{ id: 'm1', date: U.addDaysIso(today, 2), type: 'reminder', notify: true, title: 'Mobil Hatırlatma' }],
          queenEvents: [],
          varroaLogs: [],
          feedings: [],
          generalNotes: [],
          voiceNotes: []
        }
      })
    })
  });
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'src', 'shared', 'utils.js'), 'utf8'), sandbox, { filename: 'shared/utils.js' });
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'src', 'shared', 'cloudSync.js'), 'utf8'), sandbox, { filename: 'shared/cloudSync.js' });
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'src', 'shared', 'floraEngine.js'), 'utf8'), sandbox, { filename: 'shared/floraEngine.js' });
  vm.runInNewContext(fs.readFileSync(path.join(rootDir, 'src', 'mobile', 'mobile.js'), 'utf8'), sandbox, { filename: 'mobile/mobile.js' });
  assert.strictEqual(typeof docListeners.DOMContentLoaded, 'function');
  await docListeners.DOMContentLoaded();
  await new Promise((r) => setTimeout(r, 80));
  assert.ok(makeEl('mContent').innerHTML.length > 50, 'Mobile app should render non-empty HTML');
  assert.ok(makeEl('mContent').innerHTML.includes('Arılık Özeti'), 'Mobile home should include Hero Summary card');
  assert.ok(makeEl('mContent').innerHTML.includes('Bugün Ne Yapayım?'), 'Mobile home should include Bugün Ne Yapayım section');
  assert.ok(makeEl('mContent').innerHTML.includes('v1.7.16'), 'Mobile home should display version v1.7.16');
  const manifestRaw = JSON.parse(fs.readFileSync(path.join(rootDir, 'src', 'mobile', 'manifest.json'), 'utf8'));
  assert.strictEqual(manifestRaw.id, './', 'manifest.json must define id for WebAPK');
  assert.ok(manifestRaw.icons.every((ic) => ic.purpose === 'any' || ic.purpose === 'maskable'), 'manifest icons should have separate any/maskable purpose');
  const swRaw = fs.readFileSync(path.join(rootDir, 'src', 'mobile', 'sw.js'), 'utf8');
  assert.ok(swRaw.includes("addEventListener('push'"), 'sw.js must handle background push events');
  assert.ok(swRaw.includes('url.origin !== self.location.origin'), 'sw.js must bypass cache for cross-origin API calls');
  const mobRaw = fs.readFileSync(path.join(rootDir, 'src', 'mobile', 'mobile.js'), 'utf8');
  assert.ok(!mobRaw.includes("setTimeout(() => {\n          const b = document.getElementById('btnEnableMobNotify');"), 'btnMobSettingsNotify must not drop user gesture via setTimeout');
  assert.ok(mobRaw.includes('handleEnableNotificationsFlow'), 'mobile.js must invoke handleEnableNotificationsFlow directly');
  const initIdx = mobRaw.indexOf('async function init() {');
  assert.ok(mobRaw.indexOf('async function showSystemAlertNotification(') < initIdx, 'showSystemAlertNotification must be defined outside init()');
  assert.ok(mobRaw.indexOf('function playAlertBeep(') < initIdx, 'playAlertBeep must be defined outside init()');
  assert.ok(mobRaw.indexOf('async function fetchMobileWeatherForAlerts(') < initIdx, 'fetchMobileWeatherForAlerts must be defined outside init()');
  assert.ok(sandbox.ARICILIK_CLOUD_SYNC.VAPID_PUBLIC_KEY && sandbox.ARICILIK_CLOUD_SYNC.VAPID_PUBLIC_KEY.length > 60, 'cloudSync must export VAPID_PUBLIC_KEY');
  const mobHtml = fs.readFileSync(path.join(rootDir, 'src', 'mobile', 'index.html'), 'utf8');
  assert.ok(!mobHtml.includes('class="m-tabbar"'), 'Mobile index.html must not contain bottom m-tabbar');
  assert.ok(mobHtml.includes('id="btnMobMenu"'), 'Mobile index.html must contain hamburger menu button');
  assert.ok(mobHtml.includes('id="mDrawer"'), 'Mobile index.html must contain left sidebar drawer');
  assert.ok(mobHtml.includes('id="btnDrawerThemeToggle"'), 'Mobile drawer must contain light/dark theme toggle button');
  for (const tabName of ['home', 'flora', 'hives', 'calendar', 'analyze', 'alerts', 'notes', 'settings']) {
    assert.ok(mobHtml.includes(`data-mtab="${tabName}"`), `Mobile drawer must include tab ${tabName}`);
  }
  // Test all mobile tabs render without throwing ("Ekran Yüklenemedi")
  for (const navEl of sandbox.document.querySelectorAll('[data-mtab]')) {
    if (typeof navEl.onclick === 'function') {
      navEl.onclick();
      assert.ok(!makeEl('mContent').innerHTML.includes('Ekran Yüklenemedi'), `Mobile tab ${navEl.getAttribute('data-mtab')} must render without error`);
    }
  }
  assert.ok(mobRaw.includes('openVoiceNoteAndStartRecording'), 'mobile.js must support voice note recording command');
  assert.ok(mobRaw.includes('openNotesScreenForWriting'), 'mobile.js must support opening notes writing screen');
  assert.ok(mobRaw.includes('toggleDrawerDarkTheme'), 'mobile.js must support drawer theme toggle');
  assert.ok(!mobRaw.includes('Nisan (Silivri/Marmara)'), 'mobile.js calendar guide must not hardcode Silivri/Marmara');
  assert.ok(mobRaw.includes('getMobAdjustedPlanIndex') && mobRaw.includes('getMonthFloraItems'), 'mobile.js calendar must use dynamic region/altitude and floraEngine');
  assert.ok(mobRaw.includes('data-saha-action') && mobRaw.includes('data-read-alert') && mobRaw.includes('data-delete-alert'), 'mobile.js must include Saha Modu and separate read/delete alert buttons');
  assert.ok(mobRaw.includes('btnMobWxAutoLoc') && !mobRaw.includes('data-open-bee-info') && mobRaw.includes('mobSetBigUiChk') && mobRaw.includes('mobBigFontSizeRange') && mobRaw.includes('mobCustomHeaderPicker') && mobRaw.includes('mobCustomCardPicker') && mobRaw.includes('mobSetVibrateOnlyChk'), 'mobile.js must include weather loc button, inline bee reason, field mode with manual font size, header/card color and vibrate-only settings');
  assert.ok(!mobRaw.includes('YAV=Yavrulu'), 'mobile.js must not show cluttered frame type legend above frames');
  const cssRaw = fs.readFileSync(path.join(rootDir, 'src', 'styles.css'), 'utf8');
  assert.ok(cssRaw.includes('linear 3;') && cssRaw.includes('.news-ticker-bar.has-alerts.ticker-visible'), 'Desktop ticker must be hidden by default and run 3 turns on critical alerts');
  assert.ok(cssRaw.includes('.toast.toast-update') && cssRaw.includes('pointer-events: auto'), 'Update toast must be clickable');
  const appRaw = fs.readFileSync(path.join(rootDir, 'src', 'app.js'), 'utf8');
  assert.ok(appRaw.includes('syncGrantsFromInternet(false)') && appRaw.includes('onUpdateStatus'), 'Desktop startup must not show grant toast and must listen to onUpdateStatus');

  // Test push alerts script uses dynamic location milestones instead of hardcoded Silivri
  const { computePushAlerts } = require(path.join(rootDir, 'scripts', 'send-push-alerts.js'));
  const pushAntalya = computePushAlerts({
    settings: { region: 'akdeniz', city: 'Antalya', district: 'Kaş' },
    hives: [],
    calendarEvents: [],
    queenEvents: [],
    varroaLogs: [],
    feedings: []
  }, [], '2026-03-09');
  assert.ok(pushAntalya.some((a) => a.title.includes('Kaş') && a.title.includes('Narenciye')), 'Push alerts must use selected location flora milestones');
  assert.ok(!pushAntalya.some((a) => a.title.includes('Silivri')), 'Push alerts must not hardcode Silivri for Antalya location');

  console.log('PASS mobile app init & render');
}

(async () => {
  testSyntax();
  testSharedUtils();
  await testDesktopApp();
  await testMobileApp();
  console.log('ALL_TESTS_PASSED');
  process.exit(0);
})().catch((err) => {
  console.error('TEST_FAILED:', err && err.stack ? err.stack : err);
  process.exit(1);
});
