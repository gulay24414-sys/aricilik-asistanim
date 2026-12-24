const { app, BrowserWindow, ipcMain, dialog, Menu, shell, net, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
let autoUpdater = null;
try {
  ({ autoUpdater } = require('electron-updater'));
} catch (_e) {}

function generateQrToken() {
  return crypto.randomBytes(5).toString('hex');
}
const internetService = require('./src/internetService');
const { createMobileServer } = require('./src/mobileServer');

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (typeof mainWindow !== 'undefined' && mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createFrameLayout(brood, honey, pollen, foundation, capacity = 10) {
  const layout = [];
  for (let i = 0; i < capacity; i++) {
    if (i < brood) layout.push('yavrulu');
    else if (i < brood + pollen) layout.push('polenli');
    else if (i < brood + pollen + honey) layout.push('balli');
    else if (i < brood + pollen + honey + foundation) layout.push('ham');
    else layout.push('bos');
  }
  return layout;
}

function createDefaultLocations() {
  return [
    {
      id: 'loc-silivri',
      name: 'Silivri Ayçiçeği Konaklaması',
      regionName: 'Marmara / Trakya',
      floraType: 'Ayçiçeği & Kır Çiçekleri',
      lat: 41.0739,
      lon: 28.2464,
      mapX: 21,
      mapY: 19,
      bloomMonths: [5, 6, 7],
      peakMonths: [6, 7],
      avgYieldKgPerHive: 24,
      yearlyYields: [
        { year: 2023, kgPerHive: 21, note: 'Temmuz kurak geçti' },
        { year: 2024, kgPerHive: 25, note: 'İyi yağış, güçlü nektar akımı' },
        { year: 2025, kgPerHive: 26, note: 'Erken ayçiçeği verimli oldu' }
      ],
      notes: 'Temmuz başında ayçiçeği açmadan 1 hafta önce yerleşim yapılmalı; gündüz ilaçlamalarına karşı çevredeki çiftçilerle iletişim kurulmalı.'
    },
    {
      id: 'loc-kestane',
      name: 'Yalova / Bursa Kestane Ormanı',
      regionName: 'Marmara / Güney Marmara',
      floraType: 'Kestane & Ihlamur',
      lat: 40.5833,
      lon: 29.15,
      mapX: 25,
      mapY: 28,
      bloomMonths: [4, 5, 6],
      peakMonths: [5],
      avgYieldKgPerHive: 19,
      yearlyYields: [
        { year: 2023, kgPerHive: 15, note: 'Haziran yağışları akımı kısalttı' },
        { year: 2024, kgPerHive: 22, note: 'Kestane ve ıhlamur üst üste geldi' },
        { year: 2025, kgPerHive: 20, note: 'Polen ve bal dengesi çok iyiydi' }
      ],
      notes: 'Kestane akımında nektar keskin kokuludur; arı yoğunluğu hızlı artar, ballık havalandırması açık tutulmalı.'
    },
    {
      id: 'loc-cam',
      name: 'Muğla Çam Balı Konaklaması',
      regionName: 'Ege Bölgesi',
      floraType: 'Kızılçam (Basra / Çam Pamuklu Koşnili)',
      lat: 37.2153,
      lon: 28.3636,
      mapX: 19,
      mapY: 70,
      bloomMonths: [7, 8, 9, 10],
      peakMonths: [8, 9],
      avgYieldKgPerHive: 28,
      yearlyYields: [
        { year: 2023, kgPerHive: 24, note: '2. basra dönemi verimli' },
        { year: 2024, kgPerHive: 31, note: 'Eylül yağışsız ve sıcak geçti' },
        { year: 2025, kgPerHive: 29, note: 'Sonbahar basra akımı güçlüydü' }
      ],
      notes: 'Polen kıtlığı yaşanabileceği için öncesinde güçlü yavrulu kadro ile gidilmeli ve gölgeleme sağlanmalı.'
    },
    {
      id: 'loc-yayla',
      name: 'Erzurum / Kars Yüksek Yayla',
      regionName: 'Doğu Anadolu Bölgesi',
      floraType: 'Geven, Kekik, Korunga & Yayla Çiçekleri',
      lat: 40.35,
      lon: 42.1,
      mapX: 77,
      mapY: 32,
      bloomMonths: [5, 6, 7],
      peakMonths: [6, 7],
      avgYieldKgPerHive: 22,
      yearlyYields: [
        { year: 2023, kgPerHive: 20, note: 'Kısa ama yoğun nektar' },
        { year: 2024, kgPerHive: 24, note: 'Kekik ve geven baskın' },
        { year: 2025, kgPerHive: 22, note: 'Gece serinliği bal koyuluğunu artırdı' }
      ],
      notes: 'Gece-gündüz sıcaklık farkı yüksek olduğundan örtü bezi yalıtımı korunmalı.'
    },
    {
      id: 'loc-karadeniz',
      name: 'Ordu / Rize Kestane & Orman Gülü',
      regionName: 'Karadeniz Bölgesi',
      floraType: 'Kestane, Komar & Yayla Florası',
      lat: 40.9839,
      lon: 37.8764,
      mapX: 60,
      mapY: 18,
      bloomMonths: [4, 5, 6, 7],
      peakMonths: [5, 6],
      avgYieldKgPerHive: 17,
      yearlyYields: [
        { year: 2023, kgPerHive: 14, note: 'Sis ve yağmur yüksekti' },
        { year: 2024, kgPerHive: 19, note: 'Sahilden yaylaya kademeli çıkış' },
        { year: 2025, kgPerHive: 18, note: 'Nem kontrolü ile verim korundu' }
      ],
      notes: 'Yüksek nem nedeniyle kireç hastalığına karşı kovan ayakları yerden yüksekte tutulmalı.'
    }
  ];
}

function createDefaultData() {
  const today = getTodayIso();
  // Her 2 katlı kovanın alt kuluçkalığında 8-9, üst ballığında 8-9 arılı çıta (toplam 4 katta her birinde 8-9 çıta)
  const hive1BroodLayout = createFrameLayout(6, 2, 1, 0, 10); // 9 arılı çıta
  const hive1SuperLayout = createFrameLayout(1, 7, 0, 0, 10); // 8 arılı çıta
  const hive2BroodLayout = createFrameLayout(5, 2, 1, 0, 10); // 8 arılı çıta
  const hive2SuperLayout = createFrameLayout(1, 7, 0, 0, 10); // 8 arılı çıta

  return {
    version: 6,
    settings: {
      apiaryName: 'Benim Arılığım',
      beekeeperName: '',
      qrToken: generateQrToken(),
      region: 'marmara',
      city: 'İstanbul',
      district: 'Silivri',
      latitude: 41.0739,
      longitude: 28.2464,
      altitude: 'sahil',
      hiveFrameCapacity: 10,
      inspectionIntervalDays: 10,
      theme: 'plain-cream',
      accentColor: 'default',
      beeDensity: 'normal',
      backdropScene: 'nature',
      panelOpacity: 0.95,
      panelBlur: 12,
      textOpacity: 1.0,
      brandLogo: 'bee',
      tickerSpeedSec: 78,
      beeSpeedMultiplier: 1.0,
      dayNightCycleEnabled: true,
      dayNightOverride: 'auto',
      dayStartHour: '08:00',
      sunsetStartHour: '16:00',
      nightStartHour: '19:00',
      nightCricketsSound: true,
      fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
      fontSize: 14,
      fontColor: '',
      weatherAutoSync: true,
      weatherManualOverride: false,
      weatherManualTemp: 18,
      weatherManualWind: 'sakin',
      weatherManualRain: 'yok',
      musicEnabled: false,
      musicTrack: 'classical-canon',
      musicVolume: 0.35,
      customMusicFiles: [],
      autoBackupEnabled: true,
      cloudSyncApiKey: '',
      cloudAutoSync: false,
      mobileServerEnabled: true,
      mobilePort: 47820,
      cloudSyncUrl: ''
    },
    dailyCareCompleted: {},
    seenLegalIds: [],
    seenGrantIds: [],
    bookmarkedArticles: [],
    generalNotes: [],
    calendarEvents: [],
    hiveWeights: [],
    hives: [
      {
        id: 'kovan-1',
        name: 'Kovan #1',
        title: 'Damızlık Karniyol Hattı · Ana Koloni',
        stories: 2,
        broodBoxFrames: 9,
        superFrames: 8,
        broodCount: 7,
        honeyPollenCount: 10,
        sealedBroodFrames: 5,
        openBroodFrames: 2,
        broodBoxLayout: hive1BroodLayout,
        superLayout: hive1SuperLayout,
        super2Layout: createFrameLayout(0, 0, 0, 0, 10),
        super3Layout: createFrameLayout(0, 0, 0, 0, 10),
        queenYear: 2025,
        queenMarked: true,
        queenExcluder: false,
        entranceState: 'Tam Açık',
        race: 'Karniyol Melezi',
        strength: 'Güçlü',
        temperament: 'Sakin',
        temperamentScore: 1,
        swarmScore: 2,
        yieldScore: 5,
        healthFlag: 'none',
        healthFlagReason: '',
        parentHiveId: '',
        rearingHiveId: '',
        lineageNote: 'Temel ana koloni (Kurucu hat)',
        status: 'Aktif',
        lastInspection: today,
        notes: '2 katlı güçlü kovan. Alt kuluçkalık 9 çıta, üst ballık 8 çıta (toplam 17 arılı çıta).'
      },
      {
        id: 'kovan-2',
        name: 'Kovan #2',
        title: 'Anadolu Ekotipi · Bal Üretim Kolonisi',
        stories: 2,
        broodBoxFrames: 8,
        superFrames: 8,
        broodCount: 6,
        honeyPollenCount: 10,
        sealedBroodFrames: 4,
        openBroodFrames: 2,
        broodBoxLayout: hive2BroodLayout,
        superLayout: hive2SuperLayout,
        super2Layout: createFrameLayout(0, 0, 0, 0, 10),
        super3Layout: createFrameLayout(0, 0, 0, 0, 10),
        queenYear: 2025,
        queenMarked: true,
        queenExcluder: false,
        entranceState: 'Tam Açık',
        race: 'Anadolu Arısı',
        strength: 'Güçlü',
        temperament: 'Orta',
        temperamentScore: 2,
        swarmScore: 2,
        yieldScore: 4,
        healthFlag: 'none',
        healthFlagReason: '',
        parentHiveId: '',
        rearingHiveId: '',
        lineageNote: 'Temel üretim kolonisi',
        status: 'Aktif',
        lastInspection: today,
        notes: '2 katlı güçlü kovan. Alt kuluçkalık 8 çıta, üst ballık 8 çıta (toplam 16 arılı çıta).'
      }
    ],
    inspections: [
      {
        id: 'insp-1',
        hiveId: 'kovan-1',
        date: today,
        queenSeen: true,
        freshEggs: true,
        swarmCells: false,
        sealedBroodFrames: 5,
        openBroodFrames: 2,
        foodStock: 'Yeterli',
        diseaseSign: 'Yok',
        actionTaken: 'Alt kat 9, üst kat 8 arılı çıta olarak kontrol edildi.',
        notes: 'Koloni güçlü ve sakin.'
      },
      {
        id: 'insp-2',
        hiveId: 'kovan-2',
        date: today,
        queenSeen: true,
        freshEggs: true,
        swarmCells: false,
        sealedBroodFrames: 4,
        openBroodFrames: 2,
        foodStock: 'Yeterli',
        diseaseSign: 'Yok',
        actionTaken: 'Alt kat 8, üst kat 8 arılı çıta olarak kontrol edildi.',
        notes: '2. kat çalışması düzenli.'
      }
    ],
    feedings: [],
    varroaLogs: [],
    harvests: [],
    finances: [],
    queenEvents: [],
    lineageRecords: [],
    voiceNotes: [],
    apiaryLocations: createDefaultLocations(),
    winterChecklist: {},
    tasks: [
      {
        id: 'task-1',
        title: 'Kovan önü uçuş deliği ve kışlık durum kontrolü',
        dueDate: today,
        hiveId: 'all',
        priority: 'Normal',
        done: false
      },
      {
        id: 'task-2',
        title: 'Yedek temel petek ve boş çıta stoklarını gözden geçir',
        dueDate: today,
        hiveId: 'all',
        priority: 'Normal',
        done: false
      }
    ],
    inventory: {
      emptyBoxes: 2,
      drawnCombs: 10,
      foundationSheets: 20,
      emptyFrames: 15,
      fondantKg: 4,
      syrupLiters: 10,
      medicationsCount: 4,
      jarsCount: 24
    },
    inventoryThresholds: {
      emptyBoxes: 1,
      drawnCombs: 5,
      foundationSheets: 10,
      emptyFrames: 10,
      fondantKg: 3,
      syrupLiters: 5,
      medicationsCount: 2,
      jarsCount: 10
    },
    lastSyncedAt: null
  };
}

function getDataFilePath() {
  return path.join(app.getPath('userData'), 'aricilik-verileri.json');
}

function normalizeLayout(arr, fallbackOccupied, isBroodBox, capacity = 10) {
  if (Array.isArray(arr)) {
    if (arr.length === capacity) return arr;
    if (arr.length > capacity) return arr.slice(0, capacity);
    return [...arr, ...Array(capacity - arr.length).fill('bos')];
  }
  if (isBroodBox) {
    const brood = Math.max(0, Math.min(fallbackOccupied, Math.round(fallbackOccupied * 0.6)));
    const pollen = fallbackOccupied > brood ? 1 : 0;
    const honey = Math.max(0, fallbackOccupied - brood - pollen);
    return createFrameLayout(brood, honey, pollen, 0, capacity);
  }
  return createFrameLayout(0, fallbackOccupied, 0, 0, capacity);
}

function isUntouchedV1Default(parsed) {
  if (parsed.version && Number(parsed.version) >= 2) return false;
  if (!Array.isArray(parsed.hives) || parsed.hives.length !== 2) return false;
  const ids = parsed.hives.map((h) => h.id);
  const sameIds = ids.includes('kovan-1') && ids.includes('kovan-2');
  const noUserLogs =
    (!Array.isArray(parsed.harvests) || parsed.harvests.length === 0) &&
    (!Array.isArray(parsed.feedings) || parsed.feedings.length === 0) &&
    (!Array.isArray(parsed.finances) || parsed.finances.length === 0) &&
    (!Array.isArray(parsed.inspections) || parsed.inspections.length <= 2);
  return sameIds && noUserLogs;
}

function mergeWithDefaults(parsed) {
  const defaults = createDefaultData();
  const cap = Number((parsed.settings && parsed.settings.hiveFrameCapacity) || 10);
  const migrateV1 = isUntouchedV1Default(parsed);

  const hives = migrateV1
    ? defaults.hives
    : Array.isArray(parsed.hives)
      ? parsed.hives.map((h) => ({
          title: '',
          queenExcluder: false,
          entranceState: 'Tam Açık',
          sealedBroodFrames: Math.max(0, Math.round(Number(h.broodCount || 0) * 0.65)),
          openBroodFrames: Math.max(0, Math.round(Number(h.broodCount || 0) * 0.35)),
          temperamentScore: h.temperament === 'Hırçın' ? 4 : h.temperament === 'Orta' ? 2 : 1,
          swarmScore: 2,
          yieldScore: h.strength === 'Güçlü' ? 4 : 3,
          healthFlag: 'none',
          healthFlagReason: '',
          parentHiveId: '',
          rearingHiveId: '',
          lineageNote: '',
          ...h,
          broodBoxLayout: normalizeLayout(h.broodBoxLayout, Number(h.broodBoxFrames || 0), true, cap),
          superLayout: normalizeLayout(h.superLayout, Number(h.superFrames || 0), false, cap),
          super2Layout: normalizeLayout(h.super2Layout, Number(h.super2Frames || 0), false, cap),
          super3Layout: normalizeLayout(h.super3Layout, Number(h.super3Frames || 0), false, cap)
        }))
      : defaults.hives;

  const mergedSettings = {
    ...defaults.settings,
    ...(parsed.settings || {})
  };
  if (Number(parsed.version || 0) < 5) {
    if (mergedSettings.panelOpacity === 0.82) mergedSettings.panelOpacity = 0.60;
    if (mergedSettings.panelBlur == null) mergedSettings.panelBlur = 2;
    if (mergedSettings.backdropScene === 'honeycomb') mergedSettings.backdropScene = 'nature';
  }
  if (Number(parsed.version || 0) < 6) {
    // Göz dostu varsayılan görünüm (Sade Krem, %95 kart, 12px blur)
    mergedSettings.theme = 'plain-cream';
    mergedSettings.panelOpacity = 0.95;
    mergedSettings.panelBlur = 12;
    mergedSettings.customBgColor = '';
  }
  if (!mergedSettings.city) mergedSettings.city = 'İstanbul';
  if (!mergedSettings.district) mergedSettings.district = 'Silivri';

  return {
    ...defaults,
    ...parsed,
    version: 6,
    settings: mergedSettings,
    hives,
    dailyCareCompleted:
      parsed.dailyCareCompleted && typeof parsed.dailyCareCompleted === 'object'
        ? parsed.dailyCareCompleted
        : {},
    seenLegalIds: Array.isArray(parsed.seenLegalIds) ? parsed.seenLegalIds : [],
    seenGrantIds: Array.isArray(parsed.seenGrantIds) ? parsed.seenGrantIds : [],
    bookmarkedArticles: Array.isArray(parsed.bookmarkedArticles) ? parsed.bookmarkedArticles : [],
    generalNotes: Array.isArray(parsed.generalNotes) ? parsed.generalNotes : [],
    calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : [],
    hiveWeights: Array.isArray(parsed.hiveWeights) ? parsed.hiveWeights : [],
    inspections: migrateV1
      ? defaults.inspections
      : Array.isArray(parsed.inspections)
        ? parsed.inspections
        : defaults.inspections,
    feedings: Array.isArray(parsed.feedings) ? parsed.feedings : [],
    varroaLogs: Array.isArray(parsed.varroaLogs) ? parsed.varroaLogs : [],
    harvests: Array.isArray(parsed.harvests) ? parsed.harvests : [],
    finances: Array.isArray(parsed.finances) ? parsed.finances : [],
    queenEvents: Array.isArray(parsed.queenEvents) ? parsed.queenEvents : [],
    lineageRecords: Array.isArray(parsed.lineageRecords) ? parsed.lineageRecords : [],
    voiceNotes: Array.isArray(parsed.voiceNotes) ? parsed.voiceNotes : [],
    apiaryLocations: Array.isArray(parsed.apiaryLocations) && parsed.apiaryLocations.length > 0
      ? parsed.apiaryLocations
      : defaults.apiaryLocations,
    winterChecklist:
      parsed.winterChecklist && typeof parsed.winterChecklist === 'object'
        ? parsed.winterChecklist
        : {},
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks,
    inventory: {
      ...defaults.inventory,
      ...(parsed.inventory && typeof parsed.inventory === 'object' ? parsed.inventory : {})
    },
    inventoryThresholds: {
      ...defaults.inventoryThresholds,
      ...(parsed.inventoryThresholds && typeof parsed.inventoryThresholds === 'object' ? parsed.inventoryThresholds : {})
    }
  };
}

function loadData() {
  const filePath = getDataFilePath();
  try {
    if (!fs.existsSync(filePath)) {
      const defaults = createDefaultData();
      saveData(defaults);
      return defaults;
    }
    const raw = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(raw);
    return mergeWithDefaults(parsed);
  } catch (err) {
    console.error('Veri yükleme hatası:', err);
    return createDefaultData();
  }
}

function saveData(data) {
  const filePath = getDataFilePath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
  return true;
}

let mainWindow = null;
let mobileServer = null;

function createWindow() {
  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    width: 1340,
    height: 860,
    minWidth: 1020,
    minHeight: 700,
    title: 'Arıcılık Asistanım — Kovan Takip ve Rehber',
    backgroundColor: '#FFE5BD',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(() => {
  ipcMain.handle('data:load', () => loadData());

  ipcMain.handle('data:save', (_event, payload) => {
    saveData(payload);
    return { ok: true };
  });

  ipcMain.handle('data:reset', () => {
    const defaults = createDefaultData();
    saveData(defaults);
    return defaults;
  });

  ipcMain.handle('data:export', async (_event, payload) => {
    const today = getTodayIso();
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Arıcılık Yedeğini Kaydet',
      defaultPath: `aricilik-yedek-${today}.json`,
      filters: [{ name: 'JSON Yedek Dosyası', extensions: ['json'] }]
    });
    if (canceled || !filePath) return { ok: false, canceled: true };
    fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), 'utf-8');
    return { ok: true, filePath };
  });

  ipcMain.handle('data:import', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Arıcılık Yedeğini Geri Yükle',
      properties: ['openFile'],
      filters: [{ name: 'JSON Yedek Dosyası', extensions: ['json'] }]
    });
    if (canceled || !filePaths || filePaths.length === 0) return { ok: false, canceled: true };
    try {
      const raw = fs.readFileSync(filePaths[0], 'utf-8');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.hives)) {
        return { ok: false, error: 'Geçersiz yedek dosyası biçimi.' };
      }
      const merged = mergeWithDefaults(parsed);
      saveData(merged);
      return { ok: true, data: merged };
    } catch (err) {
      return { ok: false, error: `Dosya okunamadı: ${err.message}` };
    }
  });

  ipcMain.handle('report:pdf', async (_event, htmlContent) => {
    const today = getTodayIso();
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Kovan ve Arılık Analiz Raporunu PDF Kaydet',
      defaultPath: `aricilik-analiz-raporu-${today}.pdf`,
      filters: [{ name: 'PDF Belgesi', extensions: ['pdf'] }]
    });
    if (canceled || !filePath) return { ok: false, canceled: true };
    try {
      if (htmlContent && typeof htmlContent === 'string') {
        const pdfWin = new BrowserWindow({
          show: false,
          width: 900,
          height: 1200,
          webPreferences: { sandbox: true }
        });
        await pdfWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);
        const pdfBuffer = await pdfWin.webContents.printToPDF({
          printBackground: true,
          pageSize: 'A4',
          margins: { top: 0.4, bottom: 0.4, left: 0.4, right: 0.4 }
        });
        pdfWin.close();
        fs.writeFileSync(filePath, pdfBuffer);
        return { ok: true, filePath };
      }
      const pdfBuffer = await mainWindow.webContents.printToPDF({
        printBackground: true,
        pageSize: 'A4',
        margins: { top: 0.4, bottom: 0.4, left: 0.4, right: 0.4 }
      });
      fs.writeFileSync(filePath, pdfBuffer);
      return { ok: true, filePath };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('report:print', () => {
    mainWindow.webContents.print({ silent: false, printBackground: true });
    return { ok: true };
  });

  ipcMain.handle('app:info', () => ({
    version: app.getVersion(),
    dataPath: getDataFilePath()
  }));

  ipcMain.handle('app:setBadgeCount', (_event, payload) => {
    try {
      const count = Number((payload && payload.count) || 0);
      const dataUrl = payload && payload.dataUrl;
      if (mainWindow && !mainWindow.isDestroyed()) {
        if (count > 0 && dataUrl) {
          mainWindow.setOverlayIcon(nativeImage.createFromDataURL(dataUrl), `${count} okunmamış uyarı`);
        } else {
          mainWindow.setOverlayIcon(null, '');
        }
      }
      if (typeof app.setBadgeCount === 'function') {
        app.setBadgeCount(count > 0 ? count : 0);
      }
    } catch (_e) {}
    return { ok: true };
  });

  ipcMain.handle('mobile:info', () => {
    return mobileServer ? mobileServer.getInfo() : { ok: false, ips: [], port: 47820 };
  });

  ipcMain.handle('mobile:cloudSync', async (_event, { url, action, payload, apiKey }) => {
    try {
      const targetUrl = String(url || '').trim();
      if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
        return { ok: false, error: 'Geçerli bir HTTP/HTTPS bulut senkronizasyon adresi girin.' };
      }
      const fetchFn = typeof net !== 'undefined' && typeof net.fetch === 'function' ? net.fetch : fetch;
      const headers = { 'Content-Type': 'application/json' };
      const cleanKey = String(apiKey || '').trim();
      if (cleanKey) {
        headers['X-Master-Key'] = cleanKey;
        headers['apikey'] = cleanKey;
        headers['Authorization'] = `Bearer ${cleanKey}`;
      }
      if (action === 'push') {
        const res = await fetchFn(targetUrl, {
          method: 'PUT',
          headers,
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return { ok: true, syncedAt: new Date().toISOString() };
      } else {
        const res = await fetchFn(targetUrl, { method: 'GET', headers });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const remote = (json && json.record && Array.isArray(json.record.hives)) ? json.record : (Array.isArray(json) && json[0] && json[0].data ? json[0].data : json);
        if (!remote || !Array.isArray(remote.hives)) throw new Error('Bulut verisi geçersiz biçimde.');
        const merged = mergeWithDefaults(remote);
        saveData(merged);
        return { ok: true, data: merged };
      }
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('music:pickFiles', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Bilgisayardan Müzik / MP3 Dosyaları Seç',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'Ses Dosyaları', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac'] }]
    });
    if (canceled || !filePaths || filePaths.length === 0) return { ok: false, canceled: true };
    return {
      ok: true,
      files: filePaths.map((fp) => ({
        id: `custom-${Buffer.from(fp).toString('base64').replace(/[^a-zA-Z0-9]/g, '').slice(-12)}`,
        name: `🎵 ${path.basename(fp, path.extname(fp))}`,
        path: fp
      }))
    };
  });

  function runAutoBackup() {
    try {
      const data = loadData();
      if (data.settings && data.settings.autoBackupEnabled === false) return { ok: false, disabled: true };
      const backupDir = path.join(app.getPath('userData'), 'backups');
      if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
      const file = path.join(backupDir, `aricilik-auto-${getTodayIso()}.json`);
      fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
      const all = fs.readdirSync(backupDir)
        .filter((f) => f.startsWith('aricilik-auto-') && f.endsWith('.json'))
        .sort()
        .reverse();
      all.slice(10).forEach((old) => {
        try { fs.unlinkSync(path.join(backupDir, old)); } catch (_e) {}
      });
      return { ok: true, path: file, dir: backupDir };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  ipcMain.handle('backup:runNow', () => runAutoBackup());
  ipcMain.handle('backup:openFolder', () => {
    const backupDir = path.join(app.getPath('userData'), 'backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
    shell.openPath(backupDir);
    return { ok: true, dir: backupDir };
  });

  ipcMain.handle('net:weather', (_event, payload) => internetService.fetchWeatherForLocation(payload));
  ipcMain.handle('net:time', () => internetService.fetchInternetTime());
  ipcMain.handle('net:news', () => internetService.fetchBeekeepingNews());
  ipcMain.handle('net:legal', () => internetService.fetchLegalUpdates());
  ipcMain.handle('net:grants', () => internetService.fetchBeekeeperGrants());
  ipcMain.handle('net:science', (_event, query) => internetService.fetchScientificArticles(query));
  ipcMain.handle('net:translate', (_event, text) => internetService.translateTextToTr(text));
  ipcMain.handle('net:ai-advice', async (_event, promptText) => {
    const { askGeminiBeekeepingAdvice, getEffectiveApiKey } = require('./src/aiVision');
    const data = loadData();
    return askGeminiBeekeepingAdvice({ promptText, apiKey: getEffectiveApiKey(data) });
  });

  ipcMain.handle('net:transcribe-audio', async (_event, dataUrl) => {
    try {
      const { transcribeAudioWithGemini, getEffectiveApiKey } = require('./src/aiVision');
      const data = loadData();
      return await transcribeAudioWithGemini({ dataUrl, apiKey: getEffectiveApiKey(data) });
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });
  ipcMain.handle('net:search', (_event, payload) => internetService.searchWebBeekeeping(payload));
  ipcMain.handle('net:flora-yield', (_event, payload) => internetService.fetchFloraYieldHistory(payload));
  ipcMain.handle('net:research-flora', async (_event, payload) => {
    try {
      const { researchRegionalFloraWithGemini, getEffectiveApiKey } = require('./src/aiVision');
      const data = loadData();
      return await researchRegionalFloraWithGemini({
        ...(payload || {}),
        apiKey: getEffectiveApiKey(data)
      });
    } catch (err) {
      return { ok: false, noKey: Boolean(err.noKey), error: err.message || 'Bölgesel flora araştırılamadı.' };
    }
  });
  ipcMain.handle('net:openExternal', async (_event, url) => {
    try {
      const parsedUrl = new URL(String(url || ''));
      if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
        await shell.openExternal(parsedUrl.toString());
        return { ok: true };
      }
      return { ok: false, error: 'Geçersiz bağlantı protokolü.' };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  const initialData = loadData();
  const mobilePort = Number((initialData.settings && initialData.settings.mobilePort) || 47820);
  if (!initialData.settings || initialData.settings.mobileServerEnabled !== false) {
    mobileServer = createMobileServer({
      getData: loadData,
      saveData,
      mergeWithDefaults,
      onDataUpdated: (updated) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('mobile:data-updated', updated);
        }
      },
      rootDir: __dirname,
      port: mobilePort
    });
    mobileServer.start().then(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('mobile:info-updated', mobileServer.getInfo());
      }
    });
  }

  createWindow();

  if (autoUpdater) {
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    const sendUpdaterStatus = (payload) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('updater:status', payload);
      }
    };
    autoUpdater.on('checking-for-update', () => sendUpdaterStatus({ state: 'checking', text: 'Güncellemeler denetleniyor...' }));
    autoUpdater.on('update-available', (info) => sendUpdaterStatus({ state: 'available', version: info.version, text: `Yeni sürüm (${info.version}) bulundu, indiriliyor...` }));
    autoUpdater.on('update-not-available', () => sendUpdaterStatus({ state: 'none', text: 'Programınız en güncel sürümde.' }));
    autoUpdater.on('download-progress', (p) => sendUpdaterStatus({ state: 'progress', percent: Math.round(p.percent || 0), text: `Güncelleme indiriliyor: %${Math.round(p.percent || 0)}` }));
    autoUpdater.on('update-downloaded', (info) => sendUpdaterStatus({ state: 'downloaded', version: info.version, text: `Sürüm ${info.version} indirildi! Yeniden başlatıp güncelleyebilirsiniz.` }));
    autoUpdater.on('error', (err) => sendUpdaterStatus({ state: 'error', text: `Güncelleme kontrolü: ${err ? err.message : 'Bağlantı hatası'}` }));

    if (app.isPackaged) {
      setTimeout(() => {
        autoUpdater.checkForUpdates().catch(() => {});
      }, 6000);
    }
  }

  ipcMain.handle('updater:check', async () => {
    if (!autoUpdater) return { ok: false, error: 'Güncelleyici modülü yüklü değil.' };
    if (!app.isPackaged) return { ok: false, error: 'Otomatik güncelleme kurulu (.exe) sürümde çalışır.' };
    try {
      const res = await autoUpdater.checkForUpdates();
      return { ok: true, version: res && res.updateInfo ? res.updateInfo.version : null };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  });

  ipcMain.handle('updater:install', () => {
    if (autoUpdater) autoUpdater.quitAndInstall(true, true);
  });

  let ytWindow = null;
  ipcMain.handle('youtube:toggle', () => {
    if (ytWindow && !ytWindow.isDestroyed()) {
      if (ytWindow.isVisible()) {
        ytWindow.close();
        return { open: false };
      }
      ytWindow.show();
      ytWindow.focus();
      return { open: true };
    }
    const b = mainWindow ? mainWindow.getBounds() : { x: 100, y: 100, width: 1200, height: 800 };
    const w = 400;
    const h = 320;
    const x = Math.max(0, b.x + b.width - w - 18);
    const y = Math.max(0, b.y + b.height - h - 42);
    ytWindow = new BrowserWindow({
      width: w,
      height: h,
      x,
      y,
      minWidth: 320,
      minHeight: 240,
      parent: mainWindow || undefined,
      title: 'YouTube — Arıcılık Asistanım',
      autoHideMenuBar: true,
      icon: path.join(__dirname, 'assets', 'icon.png'),
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        backgroundThrottling: false
      }
    });
    ytWindow.setMenuBarVisibility(false);
    ytWindow.loadURL('https://m.youtube.com');
    ytWindow.on('closed', () => {
      ytWindow = null;
    });
    return { open: true };
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  try {
    const data = loadData();
    if (!data.settings || data.settings.autoBackupEnabled !== false) {
      const backupDir = path.join(app.getPath('userData'), 'backups');
      if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
      const file = path.join(backupDir, `aricilik-auto-${getTodayIso()}.json`);
      fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
    }
  } catch (_e) {}
  if (mobileServer) mobileServer.stop();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
