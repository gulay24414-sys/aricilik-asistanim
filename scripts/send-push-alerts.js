'use strict';

const webpush = require('web-push');
const path = require('path');
const U = require(path.join(__dirname, '..', 'src', 'shared', 'utils.js'));
const CS = require(path.join(__dirname, '..', 'src', 'shared', 'cloudSync.js'));

const SUPABASE_URL = (process.env.SUPABASE_URL || CS.DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || CS.DEFAULT_SUPABASE_ANON_KEY;
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || CS.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:aricilik-asistanim@users.noreply.github.com';
const PUSH_PREFIX = CS.PUSH_KEY_PREFIX || '__push__:';
const FORCE_TEST = process.env.FORCE_TEST === '1' || process.env.FORCE_TEST === 'true';

function todayIsoTr() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
}

function diffDays(targetIso, todayIso) {
  if (!targetIso) return 999;
  const t1 = new Date(String(targetIso).slice(0, 10)).getTime();
  const t2 = new Date(String(todayIso).slice(0, 10)).getTime();
  if (Number.isNaN(t1) || Number.isNaN(t2)) return 999;
  return Math.round((t1 - t2) / 86400000);
}

function computePushAlerts(data, weatherDaily, today) {
  const d = data && typeof data === 'object' ? data : {};
  const hives = Array.isArray(d.hives) ? d.hives : [];
  const dismissed = new Set(Array.isArray(d.dismissedAlertKeys) ? d.dismissedAlertKeys : []);
  const alerts = [];

  // 1. Ana arı 3-5-8 kuralı
  (Array.isArray(d.queenEvents) ? d.queenEvents : []).forEach((ev) => {
    if (!ev || !ev.date || ev.done) return;
    const hive = hives.find((h) => h.id === ev.hiveId);
    const hName = hive ? hive.name : 'Kovan';
    const offset = ev.stage === 'larva' ? 4 : ev.stage === 'cell' ? 9 : 0;
    const emerge = U.addDaysIso(ev.date, 16 - offset);
    const eggCheck = U.addDaysIso(ev.date, 29 - offset);
    const dEmerge = diffDays(emerge, today);
    const dEgg = diffDays(eggCheck, today);
    if (dEmerge >= 0 && dEmerge <= 3) {
      alerts.push({
        level: dEmerge === 0 ? 'danger' : 'amber',
        title: `👑 ${hName}: Ana Arı Çıkışı (${U.formatDateTr(emerge)})`,
        text: dEmerge === 0 ? 'BUGÜN ana arı gözden çıkıyor! Kovanı açmayın.' : `${dEmerge} gün kaldı.`
      });
    }
    if (dEgg >= 0 && dEgg <= 3) {
      alerts.push({
        level: dEgg === 0 ? 'danger' : 'amber',
        title: `🥚 ${hName}: Yumurta Kontrolü (${U.formatDateTr(eggCheck)})`,
        text: dEgg === 0 ? 'BUGÜN kontrol günü!' : `${dEgg} gün sonra yumurta kontrolü.`
      });
    }
  });

  // 2. Takvimdeki kullanıcı hatırlatıcıları (2 gün önceden ve tam gününde)
  (Array.isArray(d.calendarEvents) ? d.calendarEvents : []).forEach((ev) => {
    if (!ev || ev.type !== 'reminder' || ev.notify === false || !ev.date || ev.autoKey) return;
    const diff = diffDays(ev.date, today);
    if (diff >= 0 && diff <= 2) {
      alerts.push({
        level: diff === 0 ? 'danger' : 'amber',
        title: `📅 Takvim (${U.formatDateTr(ev.date)}): ${ev.title}`,
        text: ev.text || (diff === 0 ? 'BUGÜN takvim hatırlatıcısı günü!' : diff === 1 ? 'YARIN (1 gün kaldı) hatırlatma günü.' : '2 gün sonra hatırlatma günü.')
      });
    }
  });

  // 3. Varroa tekrar dozu ve kalıntı arınma süresi
  (Array.isArray(d.varroaLogs) ? d.varroaLogs : []).forEach((v) => {
    if (!v || !v.date) return;
    const hive = hives.find((h) => h.id === v.hiveId);
    const hName = hive ? hive.name : 'Tüm Arılık';
    if (Number(v.repeatDays) > 0) {
      const nextDose = U.addDaysIso(v.date, v.repeatDays);
      const diff = diffDays(nextDose, today);
      if (diff >= 0 && diff <= 2) {
        alerts.push({
          level: diff === 0 ? 'danger' : 'amber',
          title: `🪲 ${hName}: Varroa Tekrar Dozu (${U.formatDateTr(nextDose)})`,
          text: `${v.method} için tekrar uygulama zamanı ${diff === 0 ? 'BUGÜN!' : `${diff} gün kaldı.`}`
        });
      }
    }
    if (Number(v.withdrawalDays) > 0) {
      const clearDate = U.addDaysIso(v.date, v.withdrawalDays);
      if (today < clearDate) {
        alerts.push({
          level: 'danger',
          title: `⛔ ${hName}: İlaç Kalıntı Süresi Sürüyor`,
          text: `${v.method} arınma tarihi: ${U.formatDateTr(clearDate)}. Bu tarihten önce bal hasadı yapmayın!`
        });
      }
    }
  });

  // 4. Planlı besleme takvimi
  (Array.isArray(d.feedings) ? d.feedings : []).forEach((f) => {
    if (!f || !f.date || !(Number(f.nextDays) > 0)) return;
    const nextDate = U.addDaysIso(f.date, f.nextDays);
    const diff = diffDays(nextDate, today);
    if (diff >= 0 && diff <= 2) {
      const hive = hives.find((h) => h.id === f.hiveId);
      alerts.push({
        level: diff === 0 ? 'danger' : 'amber',
        title: `🍯 ${hive ? hive.name : 'Genel'}: Sonraki Besleme (${U.formatDateTr(nextDate)})`,
        text: `${f.type} (${f.amount}) tekrarı ${diff === 0 ? 'BUGÜN!' : `${diff} gün kaldı.`}`
      });
    }
  });

  // 5. Bölgesel kritik mevsimsel tarihler (2 gün önceden ve tam gününde)
  const curYr = Number(today.slice(0, 4));
  const milestones = [
    { md: '02-15', title: '🍰 Polenli / Proteinli Kek Başlangıcı', text: 'Silivri kış çıkışında ılıman günlerde yavru gelişimi için polenli kek verilebilir.' },
    { md: '03-01', title: '🌸 Silivri Erken İlkbahar & 1:1 Teşvik', text: 'Polen akışı başlar; hava 12–14°C üstünde akşamüstü 1:1 teşvik başlanır.' },
    { md: '04-12', title: '⛔ Silivri Kanola Açılışı — Şurubu Kes!', text: 'Nisan ortası kanola nektarı başlar; şurup kesilir, kat ve oğul kontrolü yapılır.' },
    { md: '05-05', title: '⛔ Silivri Akasya & Oğul Zirvesi — Şurup Yasak', text: 'Mayıs boyunca akasya ve kır çiçekleri açar; haftalık yüksük kontrolü yapılır.' },
    { md: '06-01', title: '⛔ Silivri Kuzeyi Ihlamur & Kestane Akımı', text: 'Haziran boyunca ıhlamur ve kestane nektarı akar; şurup ve kek verilmez.' },
    { md: '06-25', title: '⛔ Silivri Ayçiçeği Ana Bal Akımı — Besleme Yasak', text: 'Ayçiçeği ana bal akımıdır; besleme yapılmaz, zirai ilaçlamalara dikkat edilir.' },
    { md: '08-15', title: '🍯 Ayçiçeği Hasat Sonrası Kış Arısı & Varroa', text: 'Sağım bittiyse kış arısı için hafif 1:1 teşvik ve Varroa mücadelesi yapılır.' },
    { md: '09-01', title: '🌸 Silivri Püren Dönemi & 2:1 Kışlık Stok', text: 'Püren merasında besleme yapılmaz; püren yoksa 2:1 kışlık stok şurubu başlar.' },
    { md: '10-25', title: '⛔ Sıvı Şurubu Kes!', text: 'Hava soğumadan sıvı şurup kesilir, gerekirse katı kış kekine geçilir.' },
    { md: '11-15', title: '❄️ Kış Salkımı Öncesi Son Kontrol', text: 'Kovan ağırlığı ve uçuş deliği daraltması kontrol edilir.' }
  ];
  milestones.forEach((ms) => {
    const targetIso = `${curYr}-${ms.md}`;
    const diff = diffDays(targetIso, today);
    if (diff >= 0 && diff <= 2) {
      alerts.push({
        level: diff === 0 ? 'danger' : 'amber',
        title: `${ms.title} (${U.formatDateTr(targetIso)})`,
        text: `${ms.text}${diff === 0 ? ' (BUGÜN!)' : ` (${diff} gün kaldı)`}`
      });
    }
  });

  // 6. Hava durumu entegreli 1–2 gün önceden uyarılar
  if (Array.isArray(weatherDaily)) {
    for (let i = 1; i <= Math.min(2, weatherDaily.length - 1); i++) {
      const wd = weatherDaily[i];
      if (!wd) continue;
      const dayLbl = i === 1 ? 'Yarın' : '2 Gün Sonra';
      if (Number(wd.tempMin) <= 3) {
        alerts.push({
          level: 'danger',
          title: `❄️ ${dayLbl} Soğuk / Don Riski (${Math.round(Number(wd.tempMin))}°C)`,
          text: 'Kovanları açmayın, uçuş deliklerini daraltın, sıvı şurup vermeyin!'
        });
      }
      if (Number(wd.precipMm || 0) >= 5 || Number(wd.windMaxKmh || 0) >= 35) {
        alerts.push({
          level: 'amber',
          title: `🌧️ ${dayLbl} Yağış / Rüzgar (${wd.precipMm || 0} mm · ${Math.round(Number(wd.windMaxKmh || 0))} km/s)`,
          text: 'Kovan kapaklarını kontrol edin, yağış öncesi bakım işlerini tamamlayın.'
        });
      }
      if (Number(wd.tempMax || 0) >= 34) {
        alerts.push({
          level: 'amber',
          title: `☀️ ${dayLbl} Aşırı Sıcak (${Math.round(Number(wd.tempMax))}°C)`,
          text: 'Arılıkta gölgede su bulundurun, havalandırmayı açın.'
        });
      }
    }
  }

  const seen = new Set();
  return alerts.filter((a) => {
    if (!a || !a.title || dismissed.has(a.title) || seen.has(a.title)) return false;
    seen.add(a.title);
    return true;
  });
}

async function fetchWeatherDaily(lat, lon) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=Europe%2FIstanbul&forecast_days=4`;
  const res = await fetch(u);
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const j = await res.json();
  if (!j || !j.daily || !Array.isArray(j.daily.time)) return [];
  return j.daily.time.map((dt, idx) => ({
    date: dt,
    tempMax: j.daily.temperature_2m_max[idx],
    tempMin: j.daily.temperature_2m_min[idx],
    precipMm: j.daily.precipitation_sum[idx],
    windMaxKmh: j.daily.wind_speed_10m_max[idx]
  }));
}

async function main() {
  if (!VAPID_PRIVATE_KEY) {
    throw new Error('VAPID_PRIVATE_KEY environment variable is missing.');
  }
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

  const today = todayIsoTr();
  const res = await fetch(`${SUPABASE_URL}/rest/v1/apiary_sync?select=sync_code,data,updated_at`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` }
  });
  if (!res.ok) throw new Error(`Supabase fetch failed: HTTP ${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    console.log('No rows in apiary_sync.');
    return;
  }

  const dataRows = new Map();
  const pushRows = [];
  for (const row of rows) {
    if (!row || !row.sync_code) continue;
    if (row.sync_code.startsWith(PUSH_PREFIX)) pushRows.push(row);
    else dataRows.set(row.sync_code, row);
  }

  console.log(`Found ${dataRows.size} apiary data rows and ${pushRows.length} push subscription groups (${today}).`);

  let totalSent = 0;
  for (const pushRow of pushRows) {
    const baseCode = pushRow.sync_code.slice(PUSH_PREFIX.length);
    const dataRow = dataRows.get(baseCode);
    const meta = (pushRow.data && typeof pushRow.data === 'object') ? pushRow.data : {};
    const subs = Array.isArray(meta.subscriptions) ? meta.subscriptions : [];
    if (!dataRow || !dataRow.data || subs.length === 0) continue;

    const settings = dataRow.data.settings || {};
    const lat = Number(settings.lat || 41.08);
    const lon = Number(settings.lon || 28.25);
    let weatherDaily = [];
    try {
      weatherDaily = await fetchWeatherDaily(lat, lon);
    } catch (wErr) {
      console.warn(`Weather fetch failed for ${baseCode}:`, wErr.message);
    }

    const alerts = computePushAlerts(dataRow.data, weatherDaily, today);
    let nextAlert = null;
    if (FORCE_TEST) {
      nextAlert = alerts[0] || {
        level: 'amber',
        title: '🐝 Arıcılık Asistanım — Arka Plan Bildirim Testi',
        text: 'Tebrikler! Uygulama kapalıyken bile bildirimler telefonunuza sorunsuz ulaşıyor.'
      };
    } else {
      if (alerts.length === 0) {
        console.log(`[${baseCode}] No active alerts.`);
        continue;
      }
      const prevSent = (meta.lastSent && typeof meta.lastSent === 'object') ? meta.lastSent : {};
      const todaySent = Array.isArray(prevSent[today]) ? [...prevSent[today]] : [];
      const prioritized = [...alerts].sort((a, b) => (a.level === 'danger' ? -1 : 1) - (b.level === 'danger' ? -1 : 1));
      nextAlert = prioritized.find((a) => !todaySent.includes(a.title));
      if (!nextAlert) {
        console.log(`[${baseCode}] All ${alerts.length} alerts already sent today.`);
        continue;
      }
    }

    const prevSent = (meta.lastSent && typeof meta.lastSent === 'object') ? meta.lastSent : {};
    const todaySent = Array.isArray(prevSent[today]) ? [...prevSent[today]] : [];

    const payload = JSON.stringify({
      title: nextAlert.title,
      body: nextAlert.text || 'Detaylar için Uyarılar ekranını açın.',
      level: nextAlert.level,
      tab: 'alerts',
      url: './?tab=alerts',
      tag: 'aricilik-uyari',
      badgeCount: alerts.length
    });

    const surviving = [];
    let anySent = false;
    let dirty = false;
    for (const sub of subs) {
      if (!sub || !sub.endpoint) { dirty = true; continue; }
      try {
        await webpush.sendNotification(sub, payload);
        surviving.push(sub);
        anySent = true;
        totalSent += 1;
      } catch (err) {
        const status = err && err.statusCode;
        if (status === 404 || status === 410) {
          console.log(`[${baseCode}] Removed expired subscription (${status}).`);
          dirty = true;
        } else {
          console.warn(`[${baseCode}] Push failed (${status || err.message})`);
          surviving.push(sub);
        }
      }
    }

    if (anySent && !FORCE_TEST) {
      todaySent.push(nextAlert.title);
      dirty = true;
      console.log(`[${baseCode}] Sent: ${nextAlert.title}`);
    } else if (anySent && FORCE_TEST) {
      console.log(`[${baseCode}] Test sent: ${nextAlert.title}`);
    }

    if (dirty) {
      const nextMeta = {
        syncCode: baseCode,
        subscriptions: surviving,
        lastSent: { [today]: todaySent },
        updatedAt: new Date().toISOString()
      };
      await CS.pushToSupabase(
        { supabaseUrl: SUPABASE_URL, supabaseAnonKey: SUPABASE_ANON_KEY, syncCode: pushRow.sync_code },
        nextMeta
      );
    }
  }

  console.log(`Done. Total push notifications sent: ${totalSent}`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error('PUSH_SENDER_ERROR:', err && err.stack ? err.stack : err);
    process.exit(1);
  });
}

module.exports = { computePushAlerts, todayIsoTr };
