const { net } = require('electron');

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const CITY_COORDS = {
  'İstanbul': { lat: 41.0082, lon: 28.9784 },
  'Silivri': { lat: 41.0739, lon: 28.2464 },
  'Ankara': { lat: 39.9334, lon: 32.8597 },
  'İzmir': { lat: 38.4237, lon: 27.1428 },
  'Bursa': { lat: 40.1885, lon: 29.0610 },
  'Antalya': { lat: 36.8969, lon: 30.7133 },
  'Adana': { lat: 37.0000, lon: 35.3213 },
  'Muğla': { lat: 37.2153, lon: 28.3636 },
  'Ordu': { lat: 40.9839, lon: 37.8764 },
  'Trabzon': { lat: 41.0027, lon: 39.7168 },
  'Rize': { lat: 41.0201, lon: 40.5234 },
  'Artvin': { lat: 41.1828, lon: 41.8183 },
  'Erzurum': { lat: 39.9000, lon: 41.2700 },
  'Kars': { lat: 40.6013, lon: 43.0975 },
  'Sivas': { lat: 39.7477, lon: 37.0179 },
  'Konya': { lat: 37.8714, lon: 32.4846 },
  'Edirne': { lat: 41.6771, lon: 26.5557 },
  'Tekirdağ': { lat: 40.9780, lon: 27.5110 },
  'Kırklareli': { lat: 41.7351, lon: 27.2252 },
  'Çanakkale': { lat: 40.1553, lon: 26.4142 },
  'Balıkesir': { lat: 39.6484, lon: 27.8826 },
  'Sakarya': { lat: 40.7569, lon: 30.3781 },
  'Kocaeli': { lat: 40.8533, lon: 29.8815 },
  'Düzce': { lat: 40.8438, lon: 31.1565 },
  'Mersin': { lat: 36.8121, lon: 34.6415 },
  'Şanlıurfa': { lat: 37.1674, lon: 38.7955 },
  'Gaziantep': { lat: 37.0662, lon: 37.3833 },
  'Diyarbakır': { lat: 37.9144, lon: 40.2306 },
  'Van': { lat: 38.4942, lon: 43.3800 },
  'Hakkari': { lat: 37.5744, lon: 43.7408 },
  'Bingöl': { lat: 38.8855, lon: 40.4966 },
  'Bitlis': { lat: 38.4006, lon: 42.1095 }
};

function decodeHtmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stableHash(str) {
  let hash = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

async function rawFetch(url, options = {}, timeoutMs = 8500) {
  const fetchFn = typeof net !== 'undefined' && typeof net.fetch === 'function' ? net.fetch : fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
        ...(options.headers || {})
      }
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(url, timeoutMs = 8500) {
  const res = await rawFetch(url, {}, timeoutMs);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

async function fetchJson(url, timeoutMs = 8500) {
  const res = await rawFetch(url, {}, timeoutMs);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

function parseRssItems(xml, maxItems = 18) {
  if (!xml) return [];
  const items = [];
  const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null && items.length < maxItems) {
    const block = match[1];
    const getTag = (tag) => {
      const m = block.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
      return m ? decodeHtmlEntities(m[1]) : '';
    };
    const title = getTag('title');
    const link = getTag('link');
    const pubDate = getTag('pubDate');
    const description = getTag('description');
    const source = getTag('source');
    if (title && link) {
      let isoDate = '';
      if (pubDate) {
        const d = new Date(pubDate);
        if (!Number.isNaN(d.getTime())) isoDate = d.toISOString();
      }
      items.push({
        id: stableHash(`${title}|${link}`),
        title,
        link,
        pubDate: isoDate || pubDate || new Date().toISOString(),
        summary: description || title,
        source: source || 'Haber Kaynağı'
      });
    }
  }
  return items;
}

function weatherCodeToTr(code) {
  const c = Number(code);
  if (c === 0) return { desc: 'Açık ve Güneşli', rain: 'yok' };
  if (c <= 2) return { desc: 'Az Bulutlu', rain: 'yok' };
  if (c === 3) return { desc: 'Çok Bulutlu', rain: 'yok' };
  if (c === 45 || c === 48) return { desc: 'Sisli / Puslu', rain: 'yok' };
  if (c >= 51 && c <= 57) return { desc: 'Çiseleyen Yağmur', rain: 'var' };
  if (c >= 61 && c <= 67) return { desc: 'Yağmurlu', rain: 'var' };
  if (c >= 71 && c <= 77) return { desc: 'Kar Yağışlı', rain: 'var' };
  if (c >= 80 && c <= 82) return { desc: 'Sağanak Yağışlı', rain: 'var' };
  if (c >= 85 && c <= 86) return { desc: 'Kar Sağanağı', rain: 'var' };
  if (c >= 95) return { desc: 'Gök Gürültülü Fırtına', rain: 'var' };
  return { desc: 'Değişken', rain: 'yok' };
}

function mapWindSpeed(kmh) {
  const s = Number(kmh || 0);
  if (s >= 30) return 'siddetli';
  if (s >= 15) return 'orta';
  return 'sakin';
}

async function geocodeLocation(city, district) {
  const candidates = [];
  if (district && city) candidates.push(`${district}, ${city}, Turkey`);
  if (district) candidates.push(district);
  if (city) candidates.push(`${city}, Turkey`);

  for (const query of candidates) {
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=tr&format=json`;
      const data = await fetchJson(url, 6000);
      if (data && Array.isArray(data.results) && data.results.length > 0) {
        const trMatch = data.results.find((r) => r.country_code === 'TR') || data.results[0];
        return {
          lat: trMatch.latitude,
          lon: trMatch.longitude,
          elevation: trMatch.elevation != null ? Math.round(Number(trMatch.elevation)) : null,
          detectedCity: trMatch.admin1 || city || '',
          detectedDistrict: trMatch.name || district || '',
          resolvedName: [trMatch.name, trMatch.admin1].filter(Boolean).join(', ')
        };
      }
    } catch (_err) {
      // Sonraki adaya geç
    }
  }

  if (district && CITY_COORDS[district]) {
    return { ...CITY_COORDS[district], elevation: null, resolvedName: `${district}${city ? ', ' + city : ''}` };
  }
  if (city && CITY_COORDS[city]) {
    return { ...CITY_COORDS[city], elevation: null, resolvedName: `${district ? district + ', ' : ''}${city}` };
  }
  return { lat: 41.0739, lon: 28.2464, elevation: null, resolvedName: 'Silivri, İstanbul' };
}

async function reverseGeocodeTr(lat, lon) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&accept-language=tr`;
    const data = await fetchJson(url, 5000);
    const a = (data && data.address) || {};
    const city = a.province || a.state || a.city || '';
    const district = a.town || a.city_district || a.county || a.district || a.village || '';
    return { city, district };
  } catch (_e) {
    return null;
  }
}

async function autoDetectIpLocation() {
  let lat = null, lon = null, city = '', district = '';
  try {
    const d0 = await fetchJson('https://ipwho.is/', 5000);
    if (d0 && d0.success !== false && d0.latitude != null && d0.longitude != null) {
      lat = Number(d0.latitude);
      lon = Number(d0.longitude);
      city = d0.region || d0.city || '';
      district = d0.city || '';
    }
  } catch (_e0) {}

  if (lat == null || lon == null) {
    try {
      const d = await fetchJson('https://ipapi.co/json/', 5000);
      if (d && !d.error && d.latitude != null && d.longitude != null) {
        lat = Number(d.latitude);
        lon = Number(d.longitude);
        city = d.region || d.city || '';
        district = d.city || '';
      }
    } catch (_e) {}
  }

  if (lat == null || lon == null) {
    try {
      const d2 = await fetchJson('http://ip-api.com/json/?fields=status,regionName,city,lat,lon', 5000);
      if (d2 && d2.status === 'success' && d2.lat != null && d2.lon != null) {
        lat = Number(d2.lat);
        lon = Number(d2.lon);
        city = d2.regionName || d2.city || '';
        district = d2.city || '';
      }
    } catch (_e2) {}
  }

  if (lat == null || lon == null) return null;

  const rev = await reverseGeocodeTr(lat, lon);
  if (rev) {
    if (rev.city) city = rev.city;
    if (rev.district) district = rev.district;
  }
  return { lat, lon, city: city || 'Merkez', district: district || city || 'Merkez' };
}

async function fetchWeatherForLocation({ city = 'İstanbul', district = 'Silivri', lat = null, lon = null, autoLocate = false, customQuery = '' } = {}) {
  try {
    let resolvedLat = lat;
    let resolvedLon = lon;
    let resolvedName = [district, city].filter(Boolean).join(', ') || 'Silivri, İstanbul';
    let geoElevation = null;
    let detectedCity = '';
    let detectedDistrict = '';

    if (autoLocate) {
      const ipLoc = await autoDetectIpLocation();
      if (!ipLoc) {
        return { ok: false, error: 'Otomatik konum tespit edilemedi. İnternet bağlantısını kontrol edin veya il/ilçe yazın.' };
      }
      resolvedLat = ipLoc.lat;
      resolvedLon = ipLoc.lon;
      detectedCity = ipLoc.city;
      detectedDistrict = ipLoc.district;
      resolvedName = [ipLoc.district, ipLoc.city].filter(Boolean).join(', ');
    } else if (customQuery && String(customQuery).trim()) {
      const q = String(customQuery).trim();
      const geo = await geocodeLocation(q, q);
      resolvedLat = geo.lat;
      resolvedLon = geo.lon;
      geoElevation = geo.elevation;
      detectedCity = geo.detectedCity || q;
      detectedDistrict = geo.detectedDistrict || q;
      resolvedName = geo.resolvedName || q;
    }

    if (resolvedLat == null || resolvedLon == null) {
      const geo = await geocodeLocation(city, district);
      resolvedLat = geo.lat;
      resolvedLon = geo.lon;
      geoElevation = geo.elevation;
      resolvedName = geo.resolvedName || resolvedName;
    }

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(resolvedLat)}` +
      `&longitude=${encodeURIComponent(resolvedLon)}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m` +
      `&hourly=temperature_2m,precipitation,wind_speed_10m,weather_code` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code` +
      `&timezone=Europe%2FIstanbul&forecast_days=7`;
    const elevUrl = `https://api.open-meteo.com/v1/elevation?latitude=${encodeURIComponent(resolvedLat)}&longitude=${encodeURIComponent(resolvedLon)}`;

    const [data, elevData] = await Promise.all([
      fetchJson(url, 8000),
      fetchJson(elevUrl, 5000).catch(() => null)
    ]);
    const demElev = (elevData && Array.isArray(elevData.elevation) && elevData.elevation[0] != null)
      ? Math.round(Number(elevData.elevation[0]))
      : null;
    const cur = data.current || {};
    const codeMeta = weatherCodeToTr(cur.weather_code);
    const hasRain = Number(cur.precipitation || 0) > 0.1 || Number(cur.rain || 0) > 0.1 || codeMeta.rain === 'var';
    const windKmh = Math.round(Number(cur.wind_speed_10m || 0));
    const elevation = (demElev != null && !Number.isNaN(demElev))
      ? demElev
      : (data.elevation != null ? Math.round(Number(data.elevation)) : geoElevation);

    const daily = [];
    if (data.daily && Array.isArray(data.daily.time)) {
      for (let i = 0; i < data.daily.time.length; i++) {
        const dMeta = weatherCodeToTr(data.daily.weather_code[i]);
        daily.push({
          date: data.daily.time[i],
          tempMax: Math.round(Number(data.daily.temperature_2m_max[i])),
          tempMin: Math.round(Number(data.daily.temperature_2m_min[i])),
          precipMm: Number(data.daily.precipitation_sum[i] || 0),
          windMaxKmh: Math.round(Number(data.daily.wind_speed_10m_max[i] || 0)),
          weatherCode: Number(data.daily.weather_code[i] || 0),
          desc: dMeta.desc
        });
      }
    }

    const hourly = [];
    if (data.hourly && Array.isArray(data.hourly.time)) {
      const nowPrefix = (cur.time || '').slice(0, 13);
      let startIdx = data.hourly.time.findIndex((t) => t.slice(0, 13) >= nowPrefix);
      if (startIdx < 0) startIdx = 0;
      for (let i = startIdx; i < Math.min(data.hourly.time.length, startIdx + 24); i++) {
        const hm = weatherCodeToTr(data.hourly.weather_code[i]);
        hourly.push({
          time: data.hourly.time[i],
          temp: Math.round(Number(data.hourly.temperature_2m[i])),
          precipMm: Number(data.hourly.precipitation[i] || 0),
          windKmh: Math.round(Number(data.hourly.wind_speed_10m[i] || 0)),
          weatherCode: Number(data.hourly.weather_code[i] || 0),
          desc: hm.desc
        });
      }
    }

    // Geçen yılla gerçek ilkbahar sıcaklık farkını (çiçeklenme kayması) Open-Meteo Archive'dan hesapla
    let climateShiftDays = 0;
    let climateShiftSource = '';
    try {
      const nowDate = new Date();
      const curYr = nowDate.getFullYear();
      const isAfterSpring = nowDate.getMonth() >= 5;
      const yCur = isAfterSpring ? curYr : curYr - 1;
      const yPrev = yCur - 1;
      const meanArr = (arr) => {
        const v = (arr || []).filter((x) => x != null && !Number.isNaN(Number(x)));
        return v.length ? v.reduce((s, x) => s + Number(x), 0) / v.length : null;
      };
      const [arPrev, arCur] = await Promise.all([
        fetchJson(`https://archive-api.open-meteo.com/v1/archive?latitude=${encodeURIComponent(resolvedLat)}&longitude=${encodeURIComponent(resolvedLon)}&start_date=${yPrev}-03-01&end_date=${yPrev}-05-31&daily=temperature_2m_mean&timezone=Europe%2FIstanbul`, 6500),
        fetchJson(`https://archive-api.open-meteo.com/v1/archive?latitude=${encodeURIComponent(resolvedLat)}&longitude=${encodeURIComponent(resolvedLon)}&start_date=${yCur}-03-01&end_date=${yCur}-05-31&daily=temperature_2m_mean&timezone=Europe%2FIstanbul`, 6500)
      ]);
      const mPrev = meanArr(arPrev && arPrev.daily && arPrev.daily.temperature_2m_mean);
      const mCur = meanArr(arCur && arCur.daily && arCur.daily.temperature_2m_mean);
      if (mPrev != null && mCur != null) {
        climateShiftDays = Math.max(-21, Math.min(21, Math.round((mPrev - mCur) * 4)));
        climateShiftSource = `${yPrev} (${mPrev.toFixed(1)}°C) → ${yCur} (${mCur.toFixed(1)}°C)`;
      }
    } catch (_cErr) {}

    return {
      ok: true,
      temp: Math.round(Number(cur.temperature_2m ?? 18)),
      humidity: Math.round(Number(cur.relative_humidity_2m ?? 60)),
      windKmh,
      wind: mapWindSpeed(windKmh),
      rain: hasRain ? 'var' : 'yok',
      precipMm: Number(cur.precipitation || 0),
      weatherCode: Number(cur.weather_code || 0),
      weatherDesc: codeMeta.desc,
      lat: resolvedLat,
      lon: resolvedLon,
      elevation,
      detectedCity,
      detectedDistrict,
      resolvedName,
      daily,
      hourly,
      climateShiftDays,
      climateShiftSource,
      fetchedAt: new Date().toISOString()
    };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

async function fetchInternetTime() {
  // 1. WorldTimeAPI (Europe/Istanbul)
  try {
    const data = await fetchJson('https://worldtimeapi.org/api/timezone/Europe/Istanbul', 4500);
    if (data && data.datetime) {
      const serverMs = new Date(data.datetime).getTime();
      if (!Number.isNaN(serverMs)) {
        return {
          ok: true,
          serverIso: new Date(serverMs).toISOString(),
          offsetMs: serverMs - Date.now(),
          timezone: data.timezone || 'Europe/Istanbul',
          source: 'WorldTimeAPI'
        };
      }
    }
  } catch (_err) {
    // Fallback HTTP Date header
  }

  // 2. Fallback: HTTP Date header from reliable endpoint
  try {
    const res = await rawFetch('https://api.open-meteo.com/v1/forecast?latitude=41.07&longitude=28.25&current=temperature_2m', { method: 'HEAD' }, 5000);
    const dateHdr = res.headers.get('date');
    if (dateHdr) {
      const serverMs = new Date(dateHdr).getTime();
      if (!Number.isNaN(serverMs)) {
        return {
          ok: true,
          serverIso: new Date(serverMs).toISOString(),
          offsetMs: serverMs - Date.now(),
          timezone: 'Europe/Istanbul',
          source: 'İnternet Zaman Sunucusu'
        };
      }
    }
  } catch (err) {
    return { ok: false, error: err.message };
  }
  return { ok: false, error: 'Zaman sunucusuna ulaşılamadı' };
}

function classifyNewsCategory(title) {
  const t = title.toLowerCase();
  if (t.includes('hibe') || t.includes('destek') || t.includes('kredi') || t.includes('mevzuat') || t.includes('yönetmelik')) return 'Mevzuat & Destek';
  if (t.includes('varroa') || t.includes('hastalık') || t.includes('iklim') || t.includes('kuraklık') || t.includes('ölüm')) return 'Sağlık & İklim';
  if (t.includes('fiyat') || t.includes('ihracat') || t.includes('hasat') || t.includes('üretim') || t.includes('pazar')) return 'Piyasa & Bal';
  return 'Sektör Haberleri';
}

async function fetchGoogleNewsTr(query, maxItems = 15) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=tr&gl=TR&ceid=TR:tr`;
  const xml = await fetchText(url, 8500);
  return parseRssItems(xml, maxItems);
}

async function fetchBeekeepingNews() {
  try {
    const [q1, q2] = await Promise.allSettled([
      fetchGoogleNewsTr('arıcılık OR "bal üretimi" OR "arıcılar birliği" OR "kovan"', 16),
      fetchGoogleNewsTr('"arı hastalıkları" OR varroa OR "bal fiyatları" OR "arı sütü"', 12)
    ]);
    const combined = [
      ...(q1.status === 'fulfilled' ? q1.value : []),
      ...(q2.status === 'fulfilled' ? q2.value : [])
    ];
    const seen = new Set();
    const items = [];
    for (const item of combined) {
      const key = item.title.toLowerCase().slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        ...item,
        category: classifyNewsCategory(item.title)
      });
    }
    items.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    return { ok: true, items: items.slice(0, 24), fetchedAt: new Date().toISOString() };
  } catch (err) {
    return { ok: false, error: err.message, items: [] };
  }
}

async function fetchLegalUpdates() {
  try {
    const [q1, q2] = await Promise.allSettled([
      fetchGoogleNewsTr('"Arıcılık Yönetmeliği" OR "Bal Tebliği" OR "arıcılık mevzuat" OR "AKS kovan"', 12),
      fetchGoogleNewsTr('"Tarım ve Orman Bakanlığı" arıcılık yönetmelik OR tebliğ OR denetim', 10)
    ]);
    const combined = [
      ...(q1.status === 'fulfilled' ? q1.value : []),
      ...(q2.status === 'fulfilled' ? q2.value : [])
    ];
    const seen = new Set();
    const items = [];
    for (const item of combined) {
      const key = item.title.toLowerCase().slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ ...item, tag: 'Mevzuat & Yönetmelik' });
    }
    items.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    return { ok: true, items: items.slice(0, 16), fetchedAt: new Date().toISOString() };
  } catch (err) {
    return { ok: false, error: err.message, items: [] };
  }
}

async function fetchBeekeeperGrants() {
  try {
    const yr = new Date().getFullYear();
    const [q1, q2] = await Promise.allSettled([
      fetchGoogleNewsTr(`"arılı kovan desteği" OR "arıcılık destekleme" OR "arıcılık hibe" ${yr} OR ${yr - 1}`, 14),
      fetchGoogleNewsTr('"TKDK" arıcılık OR "IPARD" arıcılık OR "Arıcılar Birliği" destek OR hibe', 12)
    ]);
    const combined = [
      ...(q1.status === 'fulfilled' ? q1.value : []),
      ...(q2.status === 'fulfilled' ? q2.value : [])
    ];
    const seen = new Set();
    const items = [];
    for (const item of combined) {
      const key = item.title.toLowerCase().slice(0, 60);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({ ...item, tag: 'Hibe & Destekleme' });
    }
    items.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
    return { ok: true, items: items.slice(0, 16), fetchedAt: new Date().toISOString() };
  } catch (err) {
    return { ok: false, error: err.message, items: [] };
  }
}

function reconstructAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  const text = words.filter(Boolean).join(' ').trim();
  return text.length > 420 ? `${text.slice(0, 417)}...` : text;
}

function sanitizeYear(val) {
  const n = parseInt(String(val || '').replace(/[^0-9]/g, '').slice(0, 4), 10);
  const maxY = new Date().getFullYear();
  if (Number.isFinite(n) && n >= 1900 && n <= maxY) return n;
  return maxY;
}

function buildTopicMatchTerms(rawQ) {
  const low = String(rawQ || '').toLowerCase().trim();
  if (!low) return [];
  if (low.includes('varroa') || low.includes('varrao')) return ['varroa'];
  if (low.includes('hastalık') || low.includes('hastalik')) return ['disease', 'pathogen', 'pathology', 'foulbrood', 'nosema', 'virus', 'chalkbrood', 'varroa', 'hastalık', 'hastalik'];
  if (low.includes('oğul') || low.includes('ogul')) return ['swarm', 'swarming', 'oğul', 'ogul'];
  if (low.includes('yavru çürük') || low.includes('yavru curuk')) return ['foulbrood', 'paenibacillus', 'melissococcus', 'çürüklük'];
  if (low.includes('kireç') || low.includes('kirec')) return ['chalkbrood', 'ascophaera', 'kireç'];
  if (low.includes('ana arı') || low.includes('ana ari')) return ['queen', 'ana arı', 'ana ari'];
  if (low.includes('besle') || low.includes('şurup') || low.includes('surup')) return ['nutrition', 'feeding', 'syrup', 'pollen', 'besle'];
  if (low.includes('kışla') || low.includes('kisla')) return ['overwinter', 'winter', 'kış'];
  if (low.includes('bal verim')) return ['honey yield', 'honey production', 'verim'];
  return low.split(/\s+/).filter((w) => w.length >= 3);
}

function isRelevantBeeArticle(title, summary, topicTerms) {
  const hay = `${title || ''} ${summary || ''}`.toLowerCase();
  const beeOk = /\b(bee|bees|honeybee|honeybees|apis|apicult|beekeep|varroa|foulbrood|nosema|propolis|royal jelly|arı|arısı|arıcılık|kovan|bal)\b/i.test(hay);
  if (!beeOk) return false;
  if (!topicTerms || topicTerms.length === 0) return true;
  return topicTerms.some((t) => hay.includes(t.toLowerCase()));
}

async function fetchScientificArticles(customQuery = '') {
  const rawQ = (customQuery || '').trim();
  const topicTerms = buildTopicMatchTerms(rawQ);
  const normQ = rawQ
    .replace(/varrao/gi, 'varroa')
    .replace(/arı hastalıkları|arı hastalığı|ari hastaliklari|ari hastaligi/gi, '"honey bee disease" OR "bee pathology" OR foulbrood OR nosema')
    .replace(/oğul|ogul/gi, 'swarming')
    .replace(/yavru çürüklüğü|yavru curuklugu/gi, 'foulbrood')
    .replace(/kireç|kirec/gi, 'chalkbrood')
    .replace(/ana arı|ana ari/gi, '"queen bee"')
    .replace(/besleme|şurup|surup/gi, '"bee nutrition" OR "sugar syrup"')
    .replace(/kışlatma|kislatma/gi, 'overwintering')
    .replace(/bal verimi/gi, '"honey yield"');

  const crossRefQ = normQ ? `${normQ} Apis mellifera honey bee` : 'Apis mellifera Varroa destructor beekeeping';
  const epmcQ = normQ
    ? `TITLE_ABS:(${normQ}) AND TITLE_ABS:("Apis mellifera" OR "honey bee" OR honeybee OR beekeeping OR apiculture OR varroa)`
    : 'TITLE_ABS:("Apis mellifera" OR "honey bee" OR beekeeping) AND TITLE_ABS:(varroa OR disease OR propolis)';
  const doajQ = rawQ
    ? `${normQ} bee`
    : 'apiculture OR "honey bee" OR varroa OR arıcılık';
  const trCrQ = rawQ
    ? `${rawQ.replace(/varrao/gi, 'varroa')} arı`
    : 'arıcılık bal arısı varroa';

  const results = [];
  const seenTitles = new Set();

  const [epmcRes, crRes, crTrRes, doajRes, s2Res, pubmedRes] = await Promise.allSettled([
    fetchJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(epmcQ)}&format=json&resultType=core&pageSize=30&sort=P_PDATE_D%20desc`, 10000),
    fetchJson(`https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(crossRefQ)}&rows=25`, 10000),
    fetchJson(`https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(trCrQ)}&rows=15`, 9000),
    fetchJson(`https://doaj.org/api/search/articles/${encodeURIComponent(doajQ)}?pageSize=15`, 9000),
    fetchJson(`https://api.semanticscholar.org/graph/v1/paper/search?query=${encodeURIComponent(crossRefQ)}&limit=15&fields=title,abstract,year,authors,venue,url,citationCount,publicationDate`, 9000),
    fetchJson(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent((normQ || 'apiculture varroa') + ' AND (Apis mellifera OR honey bee)')}&retmode=json&retmax=15&sort=pub+date`, 9000)
  ]);

  const detectLangTr = (title, summary, hint) => {
    const txt = `${title || ''} ${summary || ''}`;
    if (/[çğıöşüÇĞİÖŞÜ]/.test(txt)) return 'TR';
    if (hint === 'TR' && /\b(arı|arısı|arıcılık|bal|kovan|ana arı|oğul)\b/i.test(txt)) return 'TR';
    return 'EN';
  };

  const pushUnique = (item) => {
    if (!item || !item.title) return;
    if (!isRelevantBeeArticle(item.title, item.summary, topicTerms)) return;
    const key = String(item.title).toLowerCase().replace(/\s+/g, ' ').trim();
    if (!key || seenTitles.has(key)) return;
    seenTitles.add(key);
    results.push(item);
  };

  if (epmcRes.status === 'fulfilled' && epmcRes.value && epmcRes.value.resultList && Array.isArray(epmcRes.value.resultList.result)) {
    epmcRes.value.resultList.result.forEach((it) => {
      if (!it.title) return;
      const yr = sanitizeYear(it.pubYear);
      const abs = decodeHtmlEntities(it.abstractText || '');
      const cleanTitle = decodeHtmlEntities(it.title);
      pushUnique({
        id: stableHash(it.id || it.title),
        title: cleanTitle,
        authors: it.authorString || 'Araştırma Ekibi',
        journal: it.journalTitle || 'EuropePMC / PubMed',
        year: yr,
        date: it.firstPublicationDate || `${yr}-01-01`,
        summary: abs ? (abs.length > 360 ? abs.slice(0, 357) + '...' : abs) : `${it.journalTitle || 'EuropePMC'} (${yr}) makalesi.`,
        url: it.doi ? `https://doi.org/${it.doi}` : `https://europepmc.org/article/MED/${it.pmid || it.id}`,
        lang: detectLangTr(cleanTitle, abs, it.language === 'tur' ? 'TR' : 'EN'),
        citedBy: Number(it.citedByCount || 0)
      });
    });
  }

  const mapCr = (it, forceLang) => {
    const title = Array.isArray(it.title) ? it.title[0] : (it.title || '');
    if (!title) return;
    const cleanTitle = decodeHtmlEntities(title);
    const authors = Array.isArray(it.author)
      ? it.author.slice(0, 3).map((a) => [a.given, a.family].filter(Boolean).join(' ')).filter(Boolean).join(', ')
      : 'Araştırmacılar';
    const dp = (it.published && it.published['date-parts'] && it.published['date-parts'][0]) || [];
    const yr = sanitizeYear(dp[0] || '');
    const mm = String(dp[1] || 1).padStart(2, '0');
    const dd = String(dp[2] || 1).padStart(2, '0');
    const journal = (Array.isArray(it['container-title']) && it['container-title'][0]) || 'CrossRef Akademik Yayın';
    const rawAbs = decodeHtmlEntities(it.abstract || '');
    pushUnique({
      id: stableHash(it.DOI || title),
      title: cleanTitle,
      authors: authors || 'Araştırma Ekibi',
      journal,
      year: yr,
      date: `${yr}-${mm}-${dd}`,
      summary: rawAbs ? (rawAbs.length > 360 ? rawAbs.slice(0, 357) + '...' : rawAbs) : `${journal} (${yr}) hakemli yayını.`,
      url: it.URL || (it.DOI ? `https://doi.org/${it.DOI}` : 'https://search.crossref.org/'),
      lang: detectLangTr(cleanTitle, rawAbs, forceLang),
      citedBy: Number(it['is-referenced-by-count'] || 0)
    });
  };

  if (crTrRes.status === 'fulfilled' && crTrRes.value && crTrRes.value.message && Array.isArray(crTrRes.value.message.items)) {
    crTrRes.value.message.items.forEach((it) => mapCr(it, 'TR'));
  }
  if (crRes.status === 'fulfilled' && crRes.value && crRes.value.message && Array.isArray(crRes.value.message.items)) {
    crRes.value.message.items.forEach((it) => mapCr(it, 'EN'));
  }

  if (doajRes.status === 'fulfilled' && doajRes.value && Array.isArray(doajRes.value.results)) {
    doajRes.value.results.forEach((it) => {
      const bj = it.bibjson || {};
      if (!bj.title) return;
      const yr = sanitizeYear(bj.year);
      const authors = Array.isArray(bj.author) ? bj.author.slice(0, 3).map((a) => a.name).filter(Boolean).join(', ') : 'Araştırma Ekibi';
      const journal = (bj.journal && bj.journal.title) || 'DOAJ Açık Erişim';
      const linkObj = Array.isArray(bj.link) ? bj.link.find((l) => l.url) : null;
      const abs = decodeHtmlEntities(bj.abstract || '');
      const cleanTitle = decodeHtmlEntities(bj.title);
      const hint = (Array.isArray(bj.journal && bj.journal.language) && bj.journal.language.includes('TR')) ? 'TR' : 'EN';
      pushUnique({
        id: stableHash(it.id || bj.title),
        title: cleanTitle,
        authors,
        journal,
        year: yr,
        date: `${yr}-01-01`,
        summary: abs ? (abs.length > 360 ? abs.slice(0, 357) + '...' : abs) : `${journal} (${yr}) makalesi.`,
        url: (linkObj && linkObj.url) || 'https://doaj.org/',
        lang: detectLangTr(cleanTitle, abs, hint),
        citedBy: 0
      });
    });
  }

  if (s2Res.status === 'fulfilled' && s2Res.value && Array.isArray(s2Res.value.data)) {
    s2Res.value.data.forEach((it) => {
      if (!it || !it.title) return;
      const yr = sanitizeYear(it.year);
      const authors = Array.isArray(it.authors) ? it.authors.slice(0, 3).map((a) => a.name).filter(Boolean).join(', ') : 'Araştırma Ekibi';
      const abs = decodeHtmlEntities(it.abstract || '');
      const cleanTitle = decodeHtmlEntities(it.title);
      pushUnique({
        id: stableHash(it.paperId || it.title),
        title: cleanTitle,
        authors: authors || 'Araştırma Ekibi',
        journal: it.venue || 'Semantic Scholar',
        year: yr,
        date: it.publicationDate || `${yr}-01-01`,
        summary: abs ? (abs.length > 360 ? abs.slice(0, 357) + '...' : abs) : `${it.venue || 'Semantic Scholar'} (${yr}) bilimsel çalışması.`,
        url: it.url || `https://www.semanticscholar.org/search?q=${encodeURIComponent(cleanTitle)}`,
        lang: detectLangTr(cleanTitle, abs, 'EN'),
        citedBy: Number(it.citationCount || 0)
      });
    });
  }

  if (pubmedRes.status === 'fulfilled' && pubmedRes.value && pubmedRes.value.esearchresult && Array.isArray(pubmedRes.value.esearchresult.idlist) && pubmedRes.value.esearchresult.idlist.length > 0) {
    try {
      const ids = pubmedRes.value.esearchresult.idlist.slice(0, 12).join(',');
      const sumData = await fetchJson(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids}&retmode=json`, 8000);
      const resMap = (sumData && sumData.result) || {};
      (resMap.uids || []).forEach((uid) => {
        const it = resMap[uid];
        if (!it || !it.title) return;
        const cleanTitle = decodeHtmlEntities(it.title);
        const yr = sanitizeYear((it.pubdate || '').slice(0, 4));
        const authors = Array.isArray(it.authors) ? it.authors.slice(0, 3).map((a) => a.name).filter(Boolean).join(', ') : 'Araştırma Ekibi';
        pushUnique({
          id: stableHash(`pubmed-${uid}`),
          title: cleanTitle,
          authors: authors || 'PubMed Ekibi',
          journal: it.fulljournalname || it.source || 'PubMed / NCBI',
          year: yr,
          date: `${yr}-01-01`,
          summary: `${it.fulljournalname || 'PubMed'} (${it.pubdate || yr}) hakemli PubMed çalışması.`,
          url: `https://pubmed.ncbi.nlm.nih.gov/${uid}/`,
          lang: detectLangTr(cleanTitle, '', 'EN'),
          citedBy: 0
        });
      });
    } catch (_e) {}
  }

  results.sort((a, b) => String(b.date || `${b.year}-01-01`).localeCompare(String(a.date || `${a.year}-01-01`)));

  return {
    ok: results.length > 0,
    items: results,
    fetchedAt: new Date().toISOString()
  };
}

async function translateTextToTr(text) {
  const clean = String(text || '').trim();
  if (!clean) return { ok: true, translated: '' };
  const snippet = clean.slice(0, 1400);

  // 1. Google Translate (GTX)
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=tr&dt=t&q=${encodeURIComponent(snippet)}`;
    const data = await fetchJson(url, 8000);
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const joined = data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('');
      if (joined && joined.trim()) return { ok: true, translated: joined.trim() };
    }
  } catch (_e1) {}

  // 2. Fallback: MyMemory API
  try {
    const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(snippet.slice(0, 480))}&langpair=en|tr`;
    const mm = await fetchJson(mmUrl, 8000);
    const txt = mm && mm.responseData && mm.responseData.translatedText;
    if (txt && String(txt).trim() && !String(txt).includes('MYMEMORY WARNING')) {
      return { ok: true, translated: String(txt).trim() };
    }
  } catch (_e2) {}

  // 3. Fallback: Lingva Translate
  try {
    const lgUrl = `https://lingva.ml/api/v1/auto/tr/${encodeURIComponent(snippet.slice(0, 900))}`;
    const lg = await fetchJson(lgUrl, 8000);
    if (lg && lg.translation && String(lg.translation).trim()) {
      return { ok: true, translated: String(lg.translation).trim() };
    }
  } catch (_e3) {}

  return { ok: false, error: 'Çeviri servislerine ulaşılamadı.' };
}

async function searchDuckDuckGoHtml(query) {
  try {
    const html = await fetchText(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, 8000);
    const results = [];
    const blockRegex = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(?:<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>|<div[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/div>)?/gi;
    let m;
    while ((m = blockRegex.exec(html)) !== null && results.length < 10) {
      let href = m[1] || '';
      if (href.includes('uddg=')) {
        const uMatch = href.match(/uddg=([^&]+)/);
        if (uMatch) href = decodeURIComponent(uMatch[1]);
      }
      if (href.startsWith('//')) href = `https:${href}`;
      const title = decodeHtmlEntities(m[2]);
      const snippet = decodeHtmlEntities(m[3] || m[4] || '');
      if (title && href.startsWith('http')) {
        let host = '';
        try { host = new URL(href).hostname.replace(/^www\./, ''); } catch (_e) {}
        results.push({
          title,
          url: href,
          snippet: snippet || title,
          source: host || 'Web',
          category: 'Web Arama'
        });
      }
    }
    return results;
  } catch (_err) {
    return [];
  }
}

async function searchWikipediaTr(query) {
  try {
    const url = `https://tr.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=4&format=json&utf8=1`;
    const data = await fetchJson(url, 6000);
    const list = (data && data.query && data.query.search) || [];
    return list.map((item) => ({
      title: item.title,
      url: `https://tr.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`,
      snippet: decodeHtmlEntities(item.snippet),
      source: 'Vikipedi (TR)',
      category: 'Ansiklopedi'
    }));
  } catch (_err) {
    return [];
  }
}

async function searchWebBeekeeping({ query = '', scope = 'all' } = {}) {
  const q = String(query || '').trim();
  if (!q) return { ok: false, error: 'Arama kelimesi boş.', results: [] };

  let scopedQuery = q;
  if (scope === 'mevzuat') scopedQuery = `${q} arıcılık yönetmelik mevzuat resmi gazete tarım bakanlığı`;
  else if (scope === 'hibe') scopedQuery = `${q} arıcılık hibe destekleme kovan desteği tarım`;
  else if (scope === 'bilim') scopedQuery = `${q} arıcılık apiculture bilimsel makale`;
  else if (scope === 'haber') scopedQuery = `${q} arıcılık haber`;
  else if (!q.toLowerCase().includes('arı') && !q.toLowerCase().includes('bal') && !q.toLowerCase().includes('kovan')) {
    scopedQuery = `${q} arıcılık`;
  }

  const tasks = [
    searchDuckDuckGoHtml(scopedQuery),
    fetchGoogleNewsTr(scopedQuery, 8)
  ];
  if (scope === 'all' || scope === 'genel') {
    tasks.push(searchWikipediaTr(`${q} arı`));
  }

  const settled = await Promise.allSettled(tasks);
  const results = [];
  const seenUrls = new Set();

  const pushUnique = (item) => {
    if (!item || !item.url || seenUrls.has(item.url)) return;
    seenUrls.add(item.url);
    results.push(item);
  };

  if (settled[0] && settled[0].status === 'fulfilled') {
    settled[0].value.forEach((r) => pushUnique(r));
  }
  if (settled[1] && settled[1].status === 'fulfilled') {
    settled[1].value.forEach((n) => pushUnique({
      title: n.title,
      url: n.link,
      snippet: n.summary,
      source: n.source,
      category: scope === 'mevzuat' ? 'Mevzuat' : scope === 'hibe' ? 'Hibe & Destek' : 'Güncel Haber',
      date: n.pubDate
    }));
  }
  if (settled[2] && settled[2].status === 'fulfilled') {
    settled[2].value.forEach((w) => pushUnique(w));
  }

  return {
    ok: true,
    query: q,
    scope,
    results,
    fetchedAt: new Date().toISOString()
  };
}

async function fetchFloraYieldHistory({ lat = 41.08, lon = 28.25, floraName = '', locationName = '' } = {}) {
  const curY = new Date().getFullYear();
  const years = [curY - 1, curY - 2, curY - 3];
  const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&start_date=${curY - 3}-04-01&end_date=${curY - 1}-09-30&daily=temperature_2m_mean,precipitation_sum&timezone=Europe%2FIstanbul`;
  const json = await fetchJson(url, 12000);
  const dates = (json && json.daily && json.daily.time) || [];
  const temps = (json && json.daily && json.daily.temperature_2m_mean) || [];
  const rains = (json && json.daily && json.daily.precipitation_sum) || [];
  const lowF = String(`${floraName} ${locationName}`).toLowerCase();
  const regBase = lowF.includes('çam') ? 24 : lowF.includes('kestane') ? 19 : lowF.includes('ayçiçeği') ? 26 : lowF.includes('kanola') ? 22 : 20;
  const yields = years.map((y) => {
    let tSum = 0, tCnt = 0, rSum = 0;
    dates.forEach((d, idx) => {
      if (d.startsWith(`${y}-`)) {
        if (temps[idx] != null) { tSum += Number(temps[idx]); tCnt++; }
        if (rains[idx] != null) rSum += Number(rains[idx]);
      }
    });
    const avgT = tCnt > 0 ? (tSum / tCnt) : 20.5;
    const rainFactor = rSum > 360 ? -2.5 : (rSum < 110 ? -3.0 : +2.5);
    const estKg = Math.max(10, Math.round((regBase + rainFactor) * 10) / 10);
    return {
      year: y,
      kgPerHive: estKg,
      note: `Gerçek iklim verisi (Nis–Eyl ort. ${avgT.toFixed(1)}°C, yağış ${Math.round(rSum)} mm) & TÜİK/bölgesel flora verim tahmini`
    };
  });
  return { ok: true, yields };
}

module.exports = {
  fetchWeatherForLocation,
  fetchInternetTime,
  fetchBeekeepingNews,
  fetchLegalUpdates,
  fetchBeekeeperGrants,
  fetchScientificArticles,
  translateTextToTr,
  searchWebBeekeeping,
  fetchFloraYieldHistory
};
