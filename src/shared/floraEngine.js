(function (root) {
  'use strict';

  const MONTHS_SHORT = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const DAYS_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

  // Referans rakım: 150 m (Bursa/Silivri düzeyi). Her +100 m rakım çiçeklenmeyi yaklaşık +3 gün geciktirir.
  const FLORA_PROFILES = {
    bursa_east_marmara: {
      label: 'Güney & Doğu Marmara (Bursa / Yalova / Kocaeli)',
      flowers: [
        { id: 'meyve', icon: '🌸', name: 'Meyve Ağaçları (Erik, Badem, Kiraz)', start: '03-10', peak: '03-28', end: '04-22', nectar: 'Orta', pollen: 'Çok yüksek', note: 'Erken ilkbahar poleni ve nektarıyla kuluçkayı hızlandırır.' },
        { id: 'erguvan_bogurtlen', icon: '🫐', name: 'Erguvan & Böğürtlen', start: '04-12', peak: '05-05', end: '06-05', nectar: 'Orta', pollen: 'Yüksek', note: 'Bursa ve Güney Marmara vadilerinde güçlü bahar polen ve nektar desteği sağlar.' },
        { id: 'akasya', icon: '🌼', name: 'Akasya', start: '04-20', peak: '05-10', end: '06-02', nectar: 'Çok yüksek', pollen: 'Düşük', note: 'Açık renkli kaliteli akasya nektarı akar; oğul kontrolü şarttır.' },
        { id: 'dag_cicegi', icon: '🌸', name: 'Dağ & Kır Çiçeği', start: '05-12', peak: '06-02', end: '07-16', nectar: 'Orta', pollen: 'Yüksek', note: 'Uludağ etekleri ve yüksek meralarda zengin polen-nektar kaynağı.' },
        { id: 'ihlamur', icon: '🌿', name: 'Ihlamur', start: '05-24', peak: '06-14', end: '07-12', nectar: 'Çok yüksek', pollen: 'Orta', note: 'Nemli ve ılık sabahlarda en yoğun ıhlamur kokusu ve akımı görülür.' },
        { id: 'kestane', icon: '🌰', name: 'Kestane', start: '06-03', peak: '06-24', end: '07-26', nectar: 'Çok yüksek', pollen: 'Çok yüksek', note: 'Koyu renkli, yoğun aromalı kestane balı ve bol polen dönemi.' },
        { id: 'aycicegi', icon: '🌻', name: 'Ayçiçeği', start: '06-25', peak: '07-16', end: '08-10', nectar: 'Yüksek', pollen: 'Yüksek', note: 'Ova kesimlerinde ana yaz balı; zirai ilaçlamalara dikkat edilmelidir.' },
        { id: 'puren', icon: '🌺', name: 'Püren / Funda', start: '09-05', peak: '09-28', end: '10-30', nectar: 'Orta', pollen: 'Yüksek', note: 'Sonbahar kış stoğu için doğal nektar ve polen desteği.' }
      ]
    },
    trakya_silivri: {
      label: 'Trakya & İstanbul (Silivri / Çatalca / Tekirdağ)',
      flowers: [
        { id: 'erken_bahar', icon: '🌸', name: 'Erken İlkbahar (Erik, Badem, Hardal)', start: '03-01', peak: '03-22', end: '04-15', nectar: 'Az', pollen: 'Yüksek', note: 'Kış çıkışında ilk taze polen ve nektar uyanışı.' },
        { id: 'kanola', icon: '🌼', name: 'Kanola (Kolza)', start: '04-12', peak: '04-28', end: '05-18', nectar: 'Çok yüksek', pollen: 'Yüksek', note: 'Nisan ortasında teşvik şurubunu kesin; hızlı dolar.' },
        { id: 'akasya', icon: '🌼', name: 'Yalancı Akasya', start: '05-02', peak: '05-16', end: '06-04', nectar: 'Çok yüksek', pollen: 'Düşük', note: 'Oğul eğiliminin zirve yaptığı kısa ama verimli nektar dönemi.' },
        { id: 'ihlamur', icon: '🌿', name: 'Ihlamur', start: '06-01', peak: '06-18', end: '07-10', nectar: 'Yüksek', pollen: 'Orta', note: 'Kuzey orman hattında aromatik nektar akımı.' },
        { id: 'kestane', icon: '🌰', name: 'Kestane', start: '06-05', peak: '06-22', end: '07-18', nectar: 'Yüksek', pollen: 'Çok yüksek', note: 'Orman kesimlerinde güçlü polen ve koyu bal akımı.' },
        { id: 'aycicegi', icon: '🌻', name: 'Ayçiçeği', start: '06-25', peak: '07-16', end: '08-05', nectar: 'Çok yüksek', pollen: 'Yüksek', note: 'Silivri ve Trakya’nın ana bal akımı; besleme kesinlikle yapılmaz.' },
        { id: 'puren', icon: '🌺', name: 'Püren / Funda', start: '09-01', peak: '09-25', end: '10-30', nectar: 'Orta', pollen: 'Yüksek', note: 'Sonbahar doğal nektar ve kış arısı besleme kaynağı.' }
      ]
    },
    karadeniz: {
      label: 'Karadeniz Bölgesi',
      flowers: [
        { id: 'findik_meyve', icon: '🌸', name: 'Fındık & Meyve Çiçekleri', start: '03-05', peak: '03-25', end: '04-18', nectar: 'Az', pollen: 'Çok yüksek', note: 'Erken polenle kuluçka gelişimini başlatır.' },
        { id: 'akasya', icon: '🌼', name: 'Akasya', start: '04-28', peak: '05-15', end: '06-05', nectar: 'Yüksek', pollen: 'Düşük', note: 'Sahil kuşağında erken bal akımı ve oğul dönemi.' },
        { id: 'orman_gulu', icon: '🌺', name: 'Orman Gülü (Komar)', start: '05-10', peak: '05-28', end: '06-20', nectar: 'Yüksek', pollen: 'Orta', note: 'Yüksek kesimlerde karakteristik acı/deli bal kaynağı.' },
        { id: 'ihlamur', icon: '🌿', name: 'Ihlamur', start: '06-01', peak: '06-20', end: '07-14', nectar: 'Çok yüksek', pollen: 'Orta', note: 'Nemli havada yüksek verimli ıhlamur akımı.' },
        { id: 'kestane', icon: '🌰', name: 'Kestane', start: '06-08', peak: '06-28', end: '07-28', nectar: 'Çok yüksek', pollen: 'Çok yüksek', note: 'Karadeniz sahil kuşağının ana bal akımı.' },
        { id: 'yayla', icon: '🌸', name: 'Yayla Çiçekleri', start: '06-20', peak: '07-18', end: '08-20', nectar: 'Yüksek', pollen: 'Yüksek', note: 'Yüksek rakımlı meralarda çok çiçekli yayla balı.' }
      ]
    },
    ege: {
      label: 'Ege Bölgesi',
      flowers: [
        { id: 'badem', icon: '🌸', name: 'Badem & Meyve Ağaçları', start: '02-10', peak: '02-28', end: '03-22', nectar: 'Orta', pollen: 'Çok yüksek', note: 'Ege’de erken bahar uyanışı ve polen akışı.' },
        { id: 'narenciye', icon: '🍊', name: 'Narenciye (Portakal/Mandalina)', start: '03-20', peak: '04-10', end: '05-02', nectar: 'Çok yüksek', pollen: 'Orta', note: 'Yoğun kokulu narenciye balı ve hızlı kuluçka artışı.' },
        { id: 'kekik', icon: '🌿', name: 'Kekik & Püren', start: '05-10', peak: '06-08', end: '07-15', nectar: 'Yüksek', pollen: 'Yüksek', note: 'Kuru ve güneşli günlerde yoğun aromalı çiçek balı.' },
        { id: 'hayit', icon: '🌺', name: 'Hayıt', start: '06-15', peak: '07-10', end: '08-12', nectar: 'Yüksek', pollen: 'Orta', note: 'Sıcak yaz ortasında önemli nektar kaynağı.' },
        { id: 'cam_basra', icon: '🌲', name: 'Çam (Basra) Balı', start: '08-10', peak: '09-15', end: '10-25', nectar: 'Çok yüksek', pollen: 'Düşük', note: 'Ege çam ormanlarının ana salgı balı akımı.' }
      ]
    },
    akdeniz: {
      label: 'Akdeniz Bölgesi',
      flowers: [
        { id: 'badem_erik', icon: '🌸', name: 'Badem & Yenidünya', start: '02-01', peak: '02-20', end: '03-12', nectar: 'Orta', pollen: 'Yüksek', note: 'Sezonun en erken açıldığı bölgede ilk nektar ve polen.' },
        { id: 'narenciye', icon: '🍊', name: 'Narenciye', start: '03-10', peak: '04-02', end: '04-28', nectar: 'Çok yüksek', pollen: 'Orta', note: 'Sahilde ana narenciye balı; oğul kontrolü erken başlar.' },
        { id: 'kekik_yayla', icon: '🌿', name: 'Kekik & Toros Yayla Çiçekleri', start: '05-20', peak: '06-22', end: '07-28', nectar: 'Yüksek', pollen: 'Yüksek', note: 'Yayla konaklamasında yüksek aromalı bal.' },
        { id: 'okaliptus', icon: '🍃', name: 'Okaliptüs', start: '05-15', peak: '06-12', end: '07-20', nectar: 'Orta', pollen: 'Yüksek', note: 'Sahil kuşağında kesintisiz yaz nektarı ve polen.' },
        { id: 'keciboynuzu', icon: '🌰', name: 'Keçiboynuzu (Harnup)', start: '09-15', peak: '10-15', end: '11-18', nectar: 'Yüksek', pollen: 'Orta', note: 'Sonbahar döneminde değerli nektar ve kışlık stok.' }
      ]
    },
    ic_anadolu: {
      label: 'İç Anadolu Bölgesi',
      flowers: [
        { id: 'meyve_step', icon: '🌸', name: 'Meyve Ağaçları & Yabani Hardal', start: '04-01', peak: '04-22', end: '05-14', nectar: 'Orta', pollen: 'Yüksek', note: 'Gece donlarına karşı dikkat; gündüz polen desteği sağlar.' },
        { id: 'akasya_ic', icon: '🌼', name: 'Yalancı Akasya', start: '05-15', peak: '06-02', end: '06-18', nectar: 'Yüksek', pollen: 'Düşük', note: 'Kısa ama güçlü bahar nektar akımı.' },
        { id: 'korunga', icon: '🌸', name: 'Korunga & Yonca', start: '05-28', peak: '06-20', end: '07-22', nectar: 'Yüksek', pollen: 'Yüksek', note: 'İç Anadolu’nun temel kalite bal ve polen kaynağı.' },
        { id: 'geven_kekik', icon: '🌿', name: 'Geven & Kekik', start: '06-15', peak: '07-12', end: '08-12', nectar: 'Çok yüksek', pollen: 'Orta', note: 'Bozkırın yüksek kaliteli ana bal akımı.' },
        { id: 'aycicegi_ic', icon: '🌻', name: 'Ayçiçeği', start: '07-05', peak: '07-25', end: '08-18', nectar: 'Yüksek', pollen: 'Yüksek', note: 'Tarım ovalarında yaz ortası bal akımı.' }
      ]
    },
    dogu_anadolu: {
      label: 'Doğu Anadolu Bölgesi',
      flowers: [
        { id: 'erken_yayla', icon: '🌸', name: 'Erken Yayla & Söğüt', start: '04-18', peak: '05-10', end: '06-01', nectar: 'Az', pollen: 'Yüksek', note: 'Uzun kış sonrası ilk polen ve uyanış.' },
        { id: 'korunga_dogu', icon: '🌺', name: 'Korunga & Fiğ', start: '06-05', peak: '06-28', end: '07-28', nectar: 'Yüksek', pollen: 'Yüksek', note: 'Kısa ama yoğun nektar birikimi sağlar.' },
        { id: 'geven_dogu', icon: '🌿', name: 'Geven, Kekik & Yüksek Yayla', start: '06-20', peak: '07-20', end: '08-22', nectar: 'Çok yüksek', pollen: 'Yüksek', note: 'Doğu yaylalarının meşhur yüksek aromalı bal dönemi.' }
      ]
    },
    guneydogu: {
      label: 'Güneydoğu Anadolu Bölgesi',
      flowers: [
        { id: 'badem_gd', icon: '🌸', name: 'Badem & Fıstık / Meyve', start: '02-22', peak: '03-14', end: '04-06', nectar: 'Orta', pollen: 'Yüksek', note: 'Hızlı bahar çıkışı ve erken polen.' },
        { id: 'kir_gd', icon: '🌼', name: 'Kır Çiçekleri & Kekik', start: '04-20', peak: '05-15', end: '06-18', nectar: 'Yüksek', pollen: 'Yüksek', note: 'Yaz sıcağı bastırmadan ana çiçek balı dönemi.' },
        { id: 'pamuk_gd', icon: '🤍', name: 'Pamuk & Susam', start: '07-01', peak: '07-25', end: '08-28', nectar: 'Yüksek', pollen: 'Orta', note: 'Gölgelendirme, su ve ilaçlama takibi kritiktir.' }
      ]
    }
  };

  function sanitizeMmDd(val, fallback = '04-15') {
    const s = String(val || '').trim();
    const fullMatch = /^\d{4}-(\d{2})-(\d{2})$/.exec(s);
    const mdMatch = /^(\d{2})-(\d{2})$/.exec(s);
    const m = fullMatch ? Number(fullMatch[1]) : (mdMatch ? Number(mdMatch[1]) : 0);
    const d = fullMatch ? Number(fullMatch[2]) : (mdMatch ? Number(mdMatch[2]) : 0);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
    return fallback;
  }

  function slugifyFlowerId(name, idx = 0) {
    const base = String(name || 'cicek')
      .toLowerCase()
      .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i')
      .replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24);
    return base || `cicek_${idx + 1}`;
  }

  function sanitizeFlowerItem(raw, idx = 0) {
    if (!raw || typeof raw !== 'object') return null;
    const name = String(raw.name || '').trim().slice(0, 64);
    if (!name) return null;
    const icon = String(raw.icon || '🌸').trim().slice(0, 6) || '🌸';
    const start = sanitizeMmDd(raw.start, '04-01');
    const peak = sanitizeMmDd(raw.peak, start);
    const end = sanitizeMmDd(raw.end, peak);
    const validLevels = ['Düşük', 'Az', 'Orta', 'Yüksek', 'Çok yüksek'];
    const normLevel = (v, fb) => {
      const s = String(v || '').trim();
      const found = validLevels.find((lv) => lv.toLowerCase() === s.toLowerCase());
      return found || (s ? s.slice(0, 18) : fb);
    };
    const id = String(raw.id || '').trim().slice(0, 40) || slugifyFlowerId(name, idx);
    return {
      id,
      icon,
      name,
      start,
      peak,
      end,
      nectar: normLevel(raw.nectar, 'Orta'),
      pollen: normLevel(raw.pollen, 'Orta'),
      note: String(raw.note || '').trim().slice(0, 180)
    };
  }

  function resolveFloraProfile(settings) {
    const s = settings || {};
    const custom = s.customFlora;
    const curLocKey = `${s.district || ''}|${s.city || ''}|${s.customLocationLabel || ''}`.toLowerCase();
    const customMatchesLoc = !custom || !custom.locationKey || !curLocKey || custom.locationKey === curLocKey;
    if (custom && customMatchesLoc && Array.isArray(custom.flowers) && custom.flowers.length > 0) {
      const cleanFlowers = custom.flowers.map((f, i) => sanitizeFlowerItem(f, i)).filter(Boolean);
      if (cleanFlowers.length > 0) {
        return {
          label: custom.profileLabel || 'Özel Çiçek Takvimim',
          flowers: cleanFlowers,
          isCustom: true,
          customSource: custom.source === 'ai' ? 'ai' : 'manual',
          updatedAt: custom.updatedAt || '',
          locationKey: custom.locationKey || ''
        };
      }
    }
    const region = String(s.region || 'marmara').toLowerCase();
    const city = String(s.city || '').toLowerCase();
    const dist = String(s.district || '').toLowerCase();
    const label = String(s.customLocationLabel || '').toLowerCase();
    const combo = `${city} ${dist} ${label}`;

    if (region === 'marmara' || /bursa|yalova|kocaeli|sakarya|balıkesir|balikesir|bilecik|istanbul|silivri|tekirdağ|tekirdag|edirne|kırklareli|kirklareli/.test(combo)) {
      if (/bursa|yalova|kocaeli|sakarya|gölcük|golcuk|osmangazi|izmit|balıkesir|balikesir|bilecik/.test(combo)) {
        return { ...FLORA_PROFILES.bursa_east_marmara, isCustom: false, customSource: 'default', updatedAt: '' };
      }
      return { ...FLORA_PROFILES.trakya_silivri, isCustom: false, customSource: 'default', updatedAt: '' };
    }
    if (FLORA_PROFILES[region]) {
      return { ...FLORA_PROFILES[region], isCustom: false, customSource: 'default', updatedAt: '' };
    }
    return { ...FLORA_PROFILES.bursa_east_marmara, isCustom: false, customSource: 'default', updatedAt: '' };
  }

  function buildFloraResearchPrompt({ city = '', district = '', label = '', altitudeMeters = null, lat = null, lon = null } = {}) {
    const locParts = [district, city].filter(Boolean).join(', ');
    const locName = label || locParts || 'Bursa, Türkiye';
    const altLine = altitudeMeters != null ? `Rakım: yaklaşık ${Math.round(Number(altitudeMeters))} metre.` : '';
    const coordLine = (lat != null && lon != null) ? `Koordinat: ${Number(lat).toFixed(4)}, ${Number(lon).toFixed(4)}.` : '';
    return [
      `Sen Türkiye florası ve arıcılık konusunda uzman bir botanik danışmanısın.`,
      `Aşağıdaki konumda GERÇEKTEN yetişen ve arıların aktif olarak nektar/polen topladığı 7 ila 10 adet önemli bitki, ağaç veya kır çiçeğini kronolojik sırayla listele:`,
      `Konum: ${locName}`,
      altLine,
      coordLine,
      `Sadece geçerli JSON döndür (başka açıklama veya markdown ekleme). JSON şeması:`,
      `{`,
      `  "profileLabel": "${locName}${altitudeMeters != null ? ` (${Math.round(Number(altitudeMeters))} m)` : ''}",`,
      `  "flowers": [`,
      `    {`,
      `      "icon": "tek emoji",`,
      `      "name": "Bitki / Çiçek Türkçe adı",`,
      `      "start": "AA-GG (örn: 03-15)",`,
      `      "peak": "AA-GG (örn: 04-02)",`,
      `      "end": "AA-GG (örn: 04-20)",`,
      `      "nectar": "Düşük | Az | Orta | Yüksek | Çok yüksek",`,
      `      "pollen": "Düşük | Az | Orta | Yüksek | Çok yüksek",`,
      `      "note": "Bu bölge için 1 kısa pratik arıcılık notu (besleme/oğul/ilaçlama vb.)"`,
      `    }`,
      `  ]`,
      `}`,
      `Kurallar:`,
      `- Sadece bu iklim, ilçe ve rakımda gerçekten bulunan türleri yaz (örneğin Akdeniz olmayan yerde narenciye yazma; kestane/ıhlamur/ayçiçeği/püren/kekik/geven/çam salgı balı gibi gerçek yerel kaynakları seç).`,
      `- Tarihleri bu rakımı dikkate alarak gerçekçi AA-GG formatında ver.`
    ].filter(Boolean).join('\n');
  }

  function parseFloraResearchResponse(rawText, fallbackLabel = 'Yerel Flora') {
    const clean = String(rawText || '').replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    const json = JSON.parse(clean);
    const list = Array.isArray(json.flowers) ? json.flowers : [];
    const seenIds = new Set();
    const flowers = [];
    list.forEach((item, idx) => {
      const f = sanitizeFlowerItem(item, idx);
      if (!f) return;
      let uid = f.id;
      let n = 2;
      while (seenIds.has(uid)) { uid = `${f.id}_${n}`; n += 1; }
      seenIds.add(uid);
      flowers.push({ ...f, id: uid });
    });
    if (flowers.length === 0) {
      throw new Error('Yapay zeka geçerli çiçek listesi döndürmedi.');
    }
    flowers.sort((a, b) => a.start.localeCompare(b.start));
    return {
      profileLabel: String(json.profileLabel || fallbackLabel).trim().slice(0, 80) || fallbackLabel,
      flowers: flowers.slice(0, 14)
    };
  }

  function todayIsoLocal() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function parseIsoDate(iso) {
    const p = String(iso || '').slice(0, 10).split('-').map(Number);
    if (p.length !== 3 || p.some(Number.isNaN)) return null;
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function toIso(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysDate(iso, days) {
    const d = parseIsoDate(iso) || new Date();
    d.setDate(d.getDate() + Math.round(Number(days || 0)));
    return toIso(d);
  }

  function diffDaysIso(targetIso, fromIso) {
    const a = parseIsoDate(targetIso);
    const b = parseIsoDate(fromIso || todayIsoLocal());
    if (!a || !b) return 0;
    return Math.round((a.getTime() - b.getTime()) / 86400000);
  }

  function formatDayMonthTr(iso) {
    const d = parseIsoDate(iso);
    if (!d) return '—';
    return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  }

  function getDayShortTr(iso) {
    const d = parseIsoDate(iso);
    if (!d) return '—';
    return DAYS_SHORT[d.getDay()];
  }

  function weatherCodeToMeta(code) {
    const c = Number(code);
    if (c === 0) return { desc: 'Açık', icon: '☀️', rain: false };
    if (c === 1) return { desc: 'Az Bulutlu', icon: '🌤️', rain: false };
    if (c === 2) return { desc: 'Parçalı Bulutlu', icon: '⛅', rain: false };
    if (c === 3) return { desc: 'Bulutlu', icon: '☁️', rain: false };
    if (c === 45 || c === 48) return { desc: 'Sisli', icon: '🌫️', rain: false };
    if (c >= 51 && c <= 67) return { desc: 'Yağmurlu', icon: '🌧️', rain: true };
    if (c >= 71 && c <= 77) return { desc: 'Karlı', icon: '❄️', rain: true };
    if (c >= 80 && c <= 82) return { desc: 'Sağanak', icon: '🌦️', rain: true };
    if (c >= 95) return { desc: 'Fırtınalı', icon: '⛈️', rain: true };
    return { desc: 'Değişken', icon: '🌤️', rain: false };
  }

  function computeAltitudeShiftDays(settings) {
    const elev = settings && settings.realAltitudeMeters != null
      ? Number(settings.realAltitudeMeters)
      : (settings && settings.altitude === 'yuksek' ? 1050 : settings && settings.altitude === 'orta' ? 500 : 150);
    if (Number.isNaN(elev)) return 0;
    return Math.max(-9, Math.min(28, Math.round(((elev - 150) / 100) * 3)));
  }

  function computeFlowerTimeline(settings, todayOverride = null, climateShiftDays = 0) {
    const today = todayOverride || todayIsoLocal();
    const curYear = Number(today.slice(0, 4));
    const profile = resolveFloraProfile(settings);
    const altShift = profile.isCustom ? 0 : computeAltitudeShiftDays(settings);
    const curShift = Math.max(-18, Math.min(24, Number(climateShiftDays || 0)));

    const items = profile.flowers.map((fl) => {
      // Bu yıl için rakım + iklim farkı uygulanmış tarihler
      let startIso = addDaysDate(`${curYear}-${fl.start}`, altShift + curShift);
      let peakIso = addDaysDate(`${curYear}-${fl.peak}`, altShift + curShift);
      let endIso = addDaysDate(`${curYear}-${fl.end}`, altShift + curShift);

      // Geçen yılın aynı çiçeğinin referans zirve tarihi (iklim farkı öncesi)
      const prevPeakIso = addDaysDate(`${curYear - 1}-${fl.peak}`, altShift);
      let displayYear = curYear;

      // Çiçek dönemi bu yıl tamamen bittiyse bir sonraki sezon tarihini de göster
      if (diffDaysIso(endIso, today) < 0) {
        displayYear = curYear + 1;
        startIso = addDaysDate(`${curYear + 1}-${fl.start}`, altShift + curShift);
        peakIso = addDaysDate(`${curYear + 1}-${fl.peak}`, altShift + curShift);
        endIso = addDaysDate(`${curYear + 1}-${fl.end}`, altShift + curShift);
      }

      const dStart = diffDaysIso(startIso, today);
      const dPeak = diffDaysIso(peakIso, today);
      const dEnd = diffDaysIso(endIso, today);
      const totalSpan = Math.max(1, diffDaysIso(endIso, startIso));

      let state = 'upcoming';
      let badgeText = `${dStart} gün sonra`;
      let nectarStatus = 'Henüz yok';
      let progressPct = 0;

      if (dStart > 0) {
        state = 'upcoming';
        badgeText = `${dStart} gün sonra`;
        nectarStatus = dStart <= 10 ? 'Yaklaşıyor' : 'Henüz yok';
        progressPct = 0;
      } else if (dEnd >= 0) {
        progressPct = Math.max(6, Math.min(100, Math.round(((totalSpan - dEnd) / totalSpan) * 100)));
        if (Math.abs(dPeak) <= 5) {
          state = 'peak';
          badgeText = 'Zirvede ★';
          nectarStatus = 'Yoğun';
        } else if (dPeak > 5) {
          state = 'starting';
          badgeText = `Açıyor (${dEnd} g kaldı)`;
          nectarStatus = 'Orta';
        } else {
          state = 'ending';
          badgeText = `Bitiyor (${dEnd} g kaldı)`;
          nectarStatus = 'Az';
        }
      }

      return {
        ...fl,
        displayYear,
        startIso,
        peakIso,
        endIso,
        prevPeakIso,
        prevYear: curYear - 1,
        curPeakCompareIso: addDaysDate(`${curYear}-${fl.peak}`, altShift + curShift),
        curYear,
        shiftDays: curShift,
        dStart,
        dPeak,
        dEnd,
        state,
        badgeText,
        nectarStatus,
        progressPct
      };
    });

    items.sort((a, b) => a.dStart - b.dStart);

    const active = items.filter((i) => i.state === 'peak' || i.state === 'starting' || i.state === 'ending');
    const peakList = active.filter((i) => i.state === 'peak');
    const nextFlower = items.find((i) => i.state === 'upcoming') || items[0] || null;

    let overallStatus = 'açmadı';
    let overallDetail = nextFlower ? `${nextFlower.name}: ${nextFlower.dStart} gün sonra` : 'Sezon dışı';
    let overallIcon = '🌸';
    let overallTone = 'muted';

    if (peakList.length > 0) {
      overallStatus = 'zirvede';
      overallDetail = peakList.map((f) => f.name).slice(0, 2).join(', ');
      overallTone = 'ok';
    } else if (active.length > 0) {
      const hasStart = active.some((f) => f.state === 'starting');
      overallStatus = hasStart ? 'açıyor' : 'bitiyor';
      overallDetail = active.map((f) => f.name).slice(0, 2).join(', ');
      overallTone = hasStart ? 'amber' : 'muted';
    }

    return {
      profileLabel: profile.label,
      isCustom: Boolean(profile.isCustom),
      customSource: profile.customSource || 'default',
      updatedAt: profile.updatedAt || '',
      altShift,
      climateShiftDays: curShift,
      items,
      active,
      nextFlower,
      overallStatus,
      overallDetail,
      overallIcon,
      overallTone
    };
  }

  function evaluateBeeActivity({ tempC = 10, windKmh = 6, precipMm = 0, hour = null, desc = '' } = {}) {
    const t = Number(tempC);
    const w = Number(windKmh || 0);
    const p = Number(precipMm || 0);
    const isNight = hour != null && (Number(hour) < 7 || Number(hour) >= 19);
    const isHeavyRain = p >= 5 || /sağanak|fırtına/i.test(String(desc || ''));
    const isRainy = p >= 0.5 || /yağmur|sağanak|kar|fırtına/i.test(String(desc || ''));

    if (isRainy) {
      return {
        label: 'çalışmaz',
        short: 'çalışmaz',
        tone: 'danger',
        icon: '🐝',
        reason: isHeavyRain
          ? `Yoğun yağış (${p.toFixed(1)} mm) nedeniyle uçuş tamamen durur; kovanı açmayın.`
          : `Yağışlı hava (${p.toFixed(1)} mm) nedeniyle arılar kovanda kalır; kovanı açmayın.`
      };
    }
    if (w >= 32) {
      return {
        label: 'çalışmaz',
        short: 'çalışmaz',
        tone: 'danger',
        icon: '💨',
        reason: `Kuvvetli rüzgar (${Math.round(w)} km/s) uçuşu engeller; tarlacı arılar çıkamaz.`
      };
    }
    if (t < 8) {
      return {
        label: isNight ? 'dinleniyor' : 'çalışmaz',
        short: 'çalışmaz',
        tone: 'muted',
        icon: '🐝',
        reason: isNight
          ? `Hava ${Math.round(t)}°C (gece/serin): Arılar kovan içinde salkımda dinleniyor.`
          : `Hava ${Math.round(t)}°C (soğuk): 8°C altında uçuş durur, arılar ısıyı korur.`
      };
    }
    if (isNight) {
      return {
        label: 'dinleniyor',
        short: 'dinlenir',
        tone: 'muted',
        icon: '🐝',
        reason: `Gece saatleri (${Math.round(t)}°C): Arılar kovanda dinleniyor, gündüz uçuş beklenir.`
      };
    }
    if (w > 20) {
      return {
        label: 'kısıtlı',
        short: 'kısıtlı',
        tone: 'amber',
        icon: '💨',
        reason: `Rüzgar yüksek (${Math.round(w)} km/s > 20 km/s), arı uçuşu kısıtlı / verim düşük.`
      };
    }
    if (t >= 8 && t < 13) {
      return {
        label: 'az çalışır',
        short: 'az çalışır',
        tone: 'amber',
        icon: '🐝',
        reason: `Sıcaklık ${Math.round(t)}°C: Güneşli öğle saatlerinde kısa su/temizlik uçuşu olur.`
      };
    }
    if (t >= 13 && t < 16) {
      return {
        label: 'az çalışır',
        short: 'az çalışır',
        tone: 'amber',
        icon: '🐝',
        reason: `Sıcaklık ${Math.round(t)}°C, rüzgar ${Math.round(w)} km/s: Sınırlı polen/su uçuşu görülür; kısa kontrol yapılabilir.`
      };
    }
    if (t >= 16 && t < 22) {
      return {
        label: 'çalışıyor',
        short: 'çalışıyor',
        tone: 'ok',
        icon: '🐝',
        reason: `Sıcaklık ${Math.round(t)}°C: İyi uçuş havası; nektar ve polen toplama aktiftir.`
      };
    }
    if (t >= 22 && t <= 33) {
      return {
        label: 'yoğun çalışıyor',
        short: 'yoğun',
        tone: 'ok',
        icon: '🐝',
        reason: `Sıcaklık ${Math.round(t)}°C, sakin hava: Mükemmel tarlacılık ve bal akımı verimi!`
      };
    }
    return {
      label: 'az çalışır',
      short: 'az çalışır',
      tone: 'amber',
      icon: '🐝',
      reason: `Aşırı sıcak (${Math.round(t)}°C): Arılar kovanı soğutmak ve su taşımak için çalışır.`
    };
  }

  function evaluateDayForecast(day, settings, climateShiftDays = 0) {
    if (!day) return null;
    const tMax = Number(day.tempMax ?? day.temp ?? 10);
    const tMin = Number(day.tempMin ?? 4);
    const pMm = Number(day.precipMm || 0);
    const wKmh = Number(day.windMaxKmh || 0);
    const humidity = day.humidity != null ? Number(day.humidity) : null;
    const postRain = Boolean(day.postRain);
    const meta = day.weatherCode != null ? weatherCodeToMeta(day.weatherCode) : { desc: day.desc || 'Bulutlu', icon: '⛅', rain: pMm >= 0.5 };
    const bee = evaluateBeeActivity({ tempC: tMax, windKmh: wKmh, precipMm: pMm, hour: 13, desc: meta.desc });
    const flora = computeFlowerTimeline(settings, day.date, climateShiftDays);

    const diurnalDiff = tMax - tMin;
    const isColdNight = tMin < 10 || diurnalDiff >= 16;
    const isWindyRestricted = wKmh > 20 && !meta.rain;
    const isPostRainBoost = !meta.rain && wKmh <= 20 && tMax >= 16 && (postRain || (humidity != null && humidity >= 50 && humidity <= 82));

    let flowLevel = '—';
    let flowIcon = tMin <= 3 ? '❄️' : meta.rain ? '💧' : '🌼';
    const extraNotes = [];

    if (meta.rain) {
      flowLevel = '—';
      flowIcon = '🌧️';
    } else if (tMin <= 2) {
      flowLevel = '—';
      flowIcon = '❄️';
      extraNotes.push('Gece don riski nedeniyle nektar salgısı durur.');
    } else if (flora.active.length > 0) {
      if (bee.tone === 'ok') {
        flowLevel = flora.overallStatus === 'zirvede' ? 'yoğun' : 'orta';
        flowIcon = flora.overallStatus === 'zirvede' ? '🐝' : '🌼';
      } else if (bee.tone === 'amber') {
        flowLevel = 'az';
        flowIcon = isWindyRestricted ? '💨' : '🌸';
      }
      if (isColdNight) {
        if (flowLevel === 'yoğun') flowLevel = 'orta';
        else if (flowLevel === 'orta') flowLevel = 'az';
        extraNotes.push(`Gece soğuk (${Math.round(tMin)}°C${diurnalDiff >= 16 ? `, fark ${Math.round(diurnalDiff)}°C` : ''}), nektar salgısı düşük.`);
      }
      if (isPostRainBoost && !isColdNight && !isWindyRestricted) {
        if (flowLevel === 'az') flowLevel = 'orta';
        else if (flowLevel === 'orta') flowLevel = 'yoğun';
        flowIcon = flowLevel === 'yoğun' ? '🐝' : '🌼';
        extraNotes.push('Yağış sonrası nem ve sıcaklık uygun — nektar akışı artıyor.');
      }
      if (isWindyRestricted) {
        extraNotes.push(`Rüzgar yüksek (${Math.round(wKmh)} km/s), arı uçuşu kısıtlı.`);
      }
    }

    const explanation = `${bee.reason}${extraNotes.length ? ` ${extraNotes.join(' ')}` : ''} Çiçek durumu: ${flora.overallStatus}${flora.active.length > 0 ? ` (${flora.overallDetail})` : (flora.nextFlower ? ` — en yakın: ${flora.nextFlower.name} (${flora.nextFlower.dStart} gün sonra)` : '')}.`;

    return {
      date: day.date,
      dayShort: getDayShortTr(day.date),
      tempMin: Math.round(tMin),
      tempMax: Math.round(tMax),
      precipMm: Number(pMm.toFixed(1)),
      windMaxKmh: Math.round(wKmh),
      icon: meta.icon,
      desc: meta.desc,
      bee,
      floraStatus: flora.overallStatus,
      flowLevel,
      flowIcon,
      lowNightNectar: isColdNight,
      postRainBoost: isPostRainBoost,
      explanation
    };
  }

  function computeWeeklyFlowStrip(weatherDaily, settings, climateShiftDays = 0) {
    const today = todayIsoLocal();
    const list = [];
    const byDate = {};
    (Array.isArray(weatherDaily) ? weatherDaily : []).forEach((wd) => {
      if (wd && wd.date) byDate[wd.date] = wd;
    });

    // Bugünden itibaren 7 gün (hava tahmini verisi yalnızca bugün ve sonrası için var)
    for (let i = 0; i < 7; i++) {
      const iso = addDaysDate(today, i);
      const wd = byDate[iso];
      const prevWd = i > 0 ? byDate[addDaysDate(today, i - 1)] : null;
      const prevRain = Boolean(prevWd && Number(prevWd.precipMm || 0) >= 1);
      let evalDay = null;
      try { evalDay = wd ? evaluateDayForecast({ ...wd, postRain: prevRain }, settings, climateShiftDays) : null; } catch (_e) { evalDay = null; }
      const flora = computeFlowerTimeline(settings, iso, climateShiftDays);
      const hasFlora = flora.active.length > 0;
      let icon;
      let label;
      let hint;
      if (evalDay) {
        icon = evalDay.flowIcon;
        label = evalDay.flowLevel;
        hint = evalDay.explanation;
        if (label === '—') label = hasFlora ? 'az' : 'akım yok';
        if (!hasFlora && evalDay.flowLevel !== '—') label = 'akım yok';
      } else {
        icon = hasFlora ? '🌸' : '❄️';
        label = flora.overallStatus === 'zirvede' ? 'yoğun' : hasFlora ? 'az' : 'akım yok';
        hint = 'Hava tahmini yok; yalnızca çiçek takvimine göre.';
      }
      list.push({
        iso,
        dayShort: getDayShortTr(iso),
        isToday: iso === today,
        icon,
        label,
        temp: evalDay ? evalDay.tempMax : null,
        noFlow: !hasFlora,
        hint
      });
    }
    return list;
  }

  function getTodayActionItems({ tempC = 10, windKmh = 6, precipMm = 0, monthIdx = new Date().getMonth(), floraSummary = null, locLabel = '' } = {}) {
    const items = [];
    const loc = locLabel ? `(${locLabel}) ` : '';
    const isRain = Number(precipMm || 0) >= 0.5;
    const t = Number(tempC);

    if (monthIdx === 11 || monthIdx === 0) {
      items.push({ icon: '👉', text: `${loc}Kış salkımını bozmayın; kovanı yalnızca acil kek takviyesi için açın` });
      items.push({ icon: '👉', text: 'Uçuş deliklerinin kar veya ölü arıyla kapanmadığını dışarıdan kontrol edin' });
      items.push({ icon: '🔍', text: 'Zayıf ve hafif kovanların ağırlığını dışarıdan el ile yoklayın' });
      if (t >= 12 && !isRain && windKmh < 22) {
        items.push({ icon: '☀️', text: 'Hava ılıman — kısa uçuş gözlemi yapıp taban çekmecesini temizleyebilirsiniz' });
      }
      return items;
    }
    if (monthIdx === 1) {
      items.push({ icon: '👉', text: 'Kıştan çıkış kontrolü yap (ağırlık & kek stoğu)' });
      items.push({ icon: '👉', text: 'Zayıf kovanları katı/polenli kek ile destekle' });
      items.push({ icon: '👉', text: 'Ilıman günde kovan tabanını temizle' });
      items.push({ icon: '🔍', text: 'Yavru kontrolü yap — yavru alanı genişliyor mu bak' });
      return items;
    }
    if (floraSummary && floraSummary.overallStatus === 'zirvede') {
      items.push({ icon: '⛔', text: `${floraSummary.overallDetail} zirvede — şurup/kek beslemesi kesinlikle yapma` });
      items.push({ icon: '👉', text: 'Ballık / kat doluluk durumunu ve havalandırmayı kontrol et' });
      items.push({ icon: '🔍', text: 'Oğul memesi oluşumuna karşı 7–10 günde bir gözlem yap' });
      return items;
    }
    if (monthIdx >= 2 && monthIdx <= 4) {
      items.push({ icon: '👉', text: t >= 13 && !isRain ? '1:1 teşvik beslemesi ve polen stoğu kontrolü yap' : 'Soğuk/yağışlı havada kovanı açma; stok kontrolünü ertele' });
      items.push({ icon: '👉', text: 'Kuluçka gelişimi ve ana arı yumurta düzenine bak' });
      items.push({ icon: '🔍', text: 'Erken oğul yüksüklerini ve kat ihtiyacını izle' });
      return items;
    }
    if (monthIdx >= 5 && monthIdx <= 7) {
      items.push({ icon: '👉', text: 'Bal akımında besleme yapma; zirai ilaçlamalara dikkat et' });
      items.push({ icon: '💧', text: 'Arılıkta gölgede temiz su kaynağı bulundur' });
      items.push({ icon: '🔍', text: 'Çerçeve sırlanma oranını takip et; hasat planı yap' });
      return items;
    }
    items.push({ icon: '👉', text: 'Hasat sonrası kış arısı gelişimini ve stok ağırlığını kontrol et' });
    items.push({ icon: '👉', text: 'Yağmacılığı önlemek için uçuş deliklerini daralt' });
    items.push({ icon: '🔍', text: 'Varroa doğal mücadele takvimini kontrol et' });
    return items;
  }

  function getMonthFloraItems(settings, month1to12) {
    const prof = resolveFloraProfile(settings || {});
    const m = Number(month1to12 || 1);
    const items = (prof.flowers || []).filter((fl) => {
      const sm = Number(String(fl.start || '').split('-')[0] || 0);
      const em = Number(String(fl.end || '').split('-')[0] || 0);
      if (!sm || !em) return false;
      return sm <= em ? (m >= sm && m <= em) : (m >= sm || m <= em);
    });
    return { label: prof.label || 'Yerel Flora', items };
  }

  function buildDynamicSeasonalMilestones(settings) {
    const s = settings || {};
    const prof = resolveFloraProfile(s);
    const locName = s.customLocationLabel || [s.district, s.city].filter(Boolean).join(', ') || prof.label || 'Bölgeniz';
    const list = [
      { md: '02-15', title: `🍰 ${locName}: Polenli / Proteinli Kek Başlangıcı`, text: `${locName} kış çıkışında ılıman günlerde yavru gelişimini desteklemek için polenli kek verilebilir.` },
      { md: '03-01', title: `🌸 ${locName}: Erken İlkbahar & 1:1 Teşvik`, text: `Hava 12–14°C üzerine çıktığında akşamüstü 1:1 teşvik beslemesine başlanabilir.` }
    ];
    (prof.flowers || []).forEach((fl) => {
      if (!fl || !fl.start) return;
      const isHigh = /yüksek/i.test(String(fl.nectar || ''));
      list.push({
        md: fl.start,
        title: `${isHigh ? '⛔' : '🌸'} ${locName} — ${fl.name} Açılışı${isHigh ? ' (Şurubu Kes!)' : ''}`,
        text: `${fl.note || `${fl.name} çiçeklenmesi başlıyor.`} (Nektar: ${fl.nectar || 'Orta'}, Polen: ${fl.pollen || 'Orta'})`
      });
    });
    list.push(
      { md: '09-01', title: `🍯 ${locName}: Sonbahar 2:1 Kışlık Stok Dönemi`, text: 'Hasat ve Varroa sonrası kış arısı ve stok için 2:1 koyu şurup dönemi.' },
      { md: '10-25', title: '⛔ Sıvı Şurup Beslemesini Kes!', text: 'Hava soğumadan sıvı şurup kesilir; rutubet önlenir, gerekirse katı kış kekine geçilir.' },
      { md: '11-15', title: '❄️ Kış Salkımı Öncesi Son Stok & Uçuş Deliği Kontrolü', text: 'Kovan ağırlığı ve uçuş deliği daraltması kontrol edilir.' }
    );
    return list;
  }

  const api = {
    FLORA_PROFILES,
    sanitizeMmDd,
    sanitizeFlowerItem,
    buildFloraResearchPrompt,
    parseFloraResearchResponse,
    resolveFloraProfile,
    getMonthFloraItems,
    buildDynamicSeasonalMilestones,
    weatherCodeToMeta,
    formatDayMonthTr,
    getDayShortTr,
    computeAltitudeShiftDays,
    computeFlowerTimeline,
    evaluateBeeActivity,
    evaluateDayForecast,
    computeWeeklyFlowStrip,
    getTodayActionItems
  };

  if (root && typeof root === 'object') {
    root.ARICILIK_FLORA = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
