(function (root) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysIso(iso, days) {
    if (!iso) return todayIso();
    const p = String(iso).slice(0, 10).split('-').map(Number);
    if (p.length !== 3 || p.some(Number.isNaN)) return String(iso);
    const d = new Date(p[0], p[1] - 1, p[2]);
    d.setDate(d.getDate() + Number(days || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // Bugünden geçmişe kaç gün geçtiği (> 0: geçmiş tarih, 0: bugün, < 0: gelecek tarih)
  function daysBetween(isoDate) {
    if (!isoDate) return 999;
    const t = new Date(String(isoDate).slice(0, 10)).getTime();
    const now = new Date(todayIso()).getTime();
    if (Number.isNaN(t)) return 999;
    return Math.round((now - t) / 86400000);
  }

  // Bugünden geleceğe kaç gün kaldığı (> 0: gelecek tarih, 0: bugün, < 0: geçmiş tarih)
  function daysFromToday(isoDate) {
    if (!isoDate) return 999;
    const t = new Date(String(isoDate).slice(0, 10)).getTime();
    const now = new Date(todayIso()).getTime();
    if (Number.isNaN(t)) return 999;
    return Math.round((t - now) / 86400000);
  }

  function formatDateTr(iso) {
    if (!iso) return '—';
    const p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : String(iso);
  }

  function detectHiveFromTranscript(transcript, hives) {
    const list = Array.isArray(hives) ? hives : [];
    const text = String(transcript || '').trim();
    if (!text || list.length === 0) return { hive: null, matched: false };
    const low = text.toLocaleLowerCase('tr-TR');

    const foldTr = (s) => String(s || '')
      .toLocaleLowerCase('tr-TR')
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ş/g, 's')
      .replace(/ü/g, 'u');
    const folded = foldTr(low);

    // 1. Tam kovan adı eşleşmesi (uzundan kısaya)
    const sorted = [...list].sort((a, b) => String(b.name || '').length - String(a.name || '').length);
    for (const h of sorted) {
      const hName = String(h.name || '').trim().toLocaleLowerCase('tr-TR');
      if (hName && (low.includes(hName) || folded.includes(foldTr(hName)))) return { hive: h, matched: true };
    }

    // 2. "Kovan 1", "Kovan #2", "1 numaralı kovan", "2 nolu kovan", "3. kovan" kalıpları
    const patterns = [
      /kovan\s*#?\s*(\d+)/i,
      /(\d+)\s*(?:numaralı|numarali|nolu|no\.?|\.)\s*kovan/i
    ];
    for (const re of patterns) {
      const m = low.match(re);
      if (m && m[1]) {
        const num = m[1];
        const byNum = list.find((h) => {
          const hn = String(h.name || '').match(/(\d+)/);
          return hn && hn[1] === num;
        }) || list[Number(num) - 1];
        if (byNum) return { hive: byNum, matched: true };
      }
    }
    return { hive: null, matched: false };
  }

  function computeHistorySmartAlerts(data) {
    const d = data && typeof data === 'object' ? data : {};
    const hives = Array.isArray(d.hives) ? d.hives : [];
    const out = [];
    const seen = new Set();

    const pushAlert = (a) => {
      if (!a || !a.title || seen.has(a.title)) return;
      seen.add(a.title);
      out.push(a);
    };

    const records = [];
    (Array.isArray(d.inspections) ? d.inspections : []).forEach((ins) => {
      if (!ins || !ins.date) return;
      const h = hives.find((x) => x.id === ins.hiveId);
      records.push({
        date: String(ins.date).slice(0, 10),
        hiveName: h ? h.name : 'Kovan',
        text: `${ins.notes || ''} ${ins.quickAction || ''}`
      });
    });
    (Array.isArray(d.generalNotes) ? d.generalNotes : []).forEach((gn) => {
      if (!gn) return;
      const dt = String(gn.createdAt || gn.updatedAt || '').slice(0, 10);
      if (!dt) return;
      records.push({
        date: dt,
        hiveName: 'Not',
        text: `${gn.title || ''} ${gn.body || ''}`
      });
    });
    (Array.isArray(d.voiceNotes) ? d.voiceNotes : []).forEach((vn) => {
      if (!vn) return;
      const dt = String(vn.createdAt || '').slice(0, 10);
      if (!dt) return;
      const h = hives.find((x) => x.id === vn.hiveId);
      records.push({
        date: dt,
        hiveName: h ? h.name : 'Sesli Not',
        text: String(vn.transcript || '')
      });
    });

    records.forEach((rec) => {
      const low = rec.text.toLocaleLowerCase('tr-TR');
      // 1. "Ana arı yüksüğü görüldü" -> 5-7 gün sonrası için Oğul Kontrolü
      if (/yüksü[kğ]|yuksu[kg]|ana memesi|oğul memesi|ogul memesi/i.test(low)) {
        const targetStart = addDaysIso(rec.date, 5);
        const targetEnd = addDaysIso(rec.date, 7);
        const left = daysFromToday(targetStart);
        if (left >= -2 && left <= 7) {
          pushAlert({
            type: left <= 0 ? 'danger' : 'amber',
            level: left <= 0 ? 'danger' : 'amber',
            category: 'Akıllı Kovan Takibi',
            title: `🐝 ${rec.hiveName}: Oğul Kontrolü (${formatDateTr(targetStart)}–${formatDateTr(targetEnd)})`,
            text: `${formatDateTr(rec.date)} tarihli yüksük kaydına göre 5–7 gün sonraki oğul kontrolü ${left <= 0 ? 'ZAMANI GELDİ!' : `${left} gün sonra.`}`
          });
        }
      }
      // 2. "Bölme yapıldı" -> 10-14 gün sonrası için Ana Arı Yumurta Kontrolü
      if (/bölme yap|bolme yap|bölündü|bolundu|split/i.test(low)) {
        const targetStart = addDaysIso(rec.date, 10);
        const targetEnd = addDaysIso(rec.date, 14);
        const left = daysFromToday(targetStart);
        if (left >= -4 && left <= 14) {
          pushAlert({
            type: left <= 0 ? 'danger' : 'amber',
            level: left <= 0 ? 'danger' : 'amber',
            category: 'Akıllı Kovan Takibi',
            title: `🥚 ${rec.hiveName}: Ana Arı Yumurta Kontrolü (${formatDateTr(targetStart)}–${formatDateTr(targetEnd)})`,
            text: `${formatDateTr(rec.date)} tarihli bölme kaydına göre 10–14 gün sonrası yumurta kontrolü ${left <= 0 ? 'ZAMANI GELDİ!' : `${left} gün sonra.`}`
          });
        }
      }
    });

    // Queen events içindeki bölme kayıtları için de 10-14 gün yumurta kontrolü
    (Array.isArray(d.queenEvents) ? d.queenEvents : []).forEach((qe) => {
      if (!qe || qe.done || !qe.date) return;
      const evLow = String(qe.eventType || '').toLocaleLowerCase('tr-TR');
      if (evLow.includes('böl') || evLow.includes('split')) {
        const h = hives.find((x) => x.id === qe.hiveId);
        const hName = h ? h.name : 'Kovan';
        const targetStart = addDaysIso(qe.date, 10);
        const targetEnd = addDaysIso(qe.date, 14);
        const left = daysFromToday(targetStart);
        if (left >= -4 && left <= 14) {
          pushAlert({
            type: left <= 0 ? 'danger' : 'amber',
            level: left <= 0 ? 'danger' : 'amber',
            category: 'Akıllı Kovan Takibi',
            title: `🥚 ${hName}: Ana Arı Yumurta Kontrolü (${formatDateTr(targetStart)}–${formatDateTr(targetEnd)})`,
            text: `${formatDateTr(qe.date)} tarihli bölme kaydına göre 10–14 gün sonrası yumurta kontrolü ${left <= 0 ? 'ZAMANI GELDİ!' : `${left} gün sonra.`}`
          });
        }
      }
    });

    // Varroa ilaçlamalarında Bal Hasadı Öncesi Güvenli Tarih
    const today = todayIso();
    (Array.isArray(d.varroaLogs) ? d.varroaLogs : []).forEach((v) => {
      if (!v || !v.date) return;
      const waitDays = Number(v.withdrawalDays || 0);
      if (waitDays <= 0) return;
      const safeDate = addDaysIso(v.date, waitDays);
      if (today <= safeDate) {
        const h = hives.find((x) => x.id === v.hiveId);
        const hName = h ? h.name : 'Tüm Arılık';
        const left = daysFromToday(safeDate);
        pushAlert({
          type: 'danger',
          level: 'danger',
          category: 'Bal Hasadı Güvenliği',
          title: `🍯 ${hName}: Bal Hasadı Öncesi Güvenli Tarih (${formatDateTr(safeDate)})`,
          text: `${v.method || 'Varroa ilacı'} (${formatDateTr(v.date)}) sonrası ${waitDays} günlük bekleme süresi ${formatDateTr(safeDate)} tarihinde biter (${left} gün kaldı).`
        });
      }
    });

    return out;
  }

  function computeYearlyComparison(data, floraApi = null) {
    const d = data && typeof data === 'object' ? data : {};
    const now = new Date();
    const thisYear = now.getFullYear();
    const lastYear = thisYear - 1;
    const curMonth = now.getMonth() + 1;
    const curMmDd = `${String(curMonth).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const inSamePeriod = (iso, yr) => {
      if (!iso) return false;
      const s = String(iso).slice(0, 10);
      return s.startsWith(`${yr}-`) && s.slice(5, 10) <= curMmDd;
    };

    const calcStatsForYear = (yr) => {
      const insps = (Array.isArray(d.inspections) ? d.inspections : []).filter((i) => inSamePeriod(i.date, yr));
      const feedings = (Array.isArray(d.feedings) ? d.feedings : []).filter((f) => inSamePeriod(f.date, yr));
      const harvests = (Array.isArray(d.harvests) ? d.harvests : []).filter((h) => inSamePeriod(h.date, yr));

      const frameVals = insps
        .map((i) => Number(i.broodBoxFrames || 0) + Number(i.superFrames || 0))
        .filter((n) => n > 0);
      let avgFrames = frameVals.length > 0 ? Number((frameVals.reduce((a, b) => a + b, 0) / frameVals.length).toFixed(1)) : null;
      if (avgFrames == null && yr === thisYear && Array.isArray(d.hives) && d.hives.length > 0) {
        const hiveFrames = d.hives.map((h) => Number(h.broodBoxFrames || 0) + Number(h.superFrames || 0)).filter((n) => n > 0);
        if (hiveFrames.length > 0) avgFrames = Number((hiveFrames.reduce((a, b) => a + b, 0) / hiveFrames.length).toFixed(1));
      }

      const totalFeedAmount = feedings.reduce((sum, f) => {
        const m = String(f.amount || '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
        return sum + (m ? Number(m[1]) : 0);
      }, 0);

      const totalHoneyKg = harvests.reduce((sum, h) => sum + Number(h.honeyKg || h.kg || h.amount || 0), 0);

      return {
        year: yr,
        inspectionCount: insps.length,
        avgFrames,
        feedingCount: feedings.length,
        totalFeedAmount: Number(totalFeedAmount.toFixed(1)),
        harvestCount: harvests.length,
        totalHoneyKg: Number(totalHoneyKg.toFixed(1))
      };
    };

    const current = calcStatsForYear(thisYear);
    const previous = calcStatsForYear(lastYear);

    const prof = floraApi && typeof floraApi.resolveFloraProfile === 'function' ? floraApi.resolveFloraProfile(d.settings || {}) : null;
    const firstFlower = prof && Array.isArray(prof.flowers) && prof.flowers[0] ? `${prof.flowers[0].name} (${prof.flowers[0].start})` : null;
    const prevFloraHist = d.yearlyFloraHistory && d.yearlyFloraHistory[String(lastYear)] ? d.yearlyFloraHistory[String(lastYear)] : null;

    return {
      periodLabel: `01.01 – ${String(now.getDate()).padStart(2, '0')}.${String(curMonth).padStart(2, '0')}`,
      thisYear,
      lastYear,
      current,
      previous,
      floraStartCurrent: firstFlower || 'Veri bekleniyor',
      floraStartPrevious: prevFloraHist || 'Veri bekleniyor'
    };
  }

  const api = {
    escapeHtml,
    esc: escapeHtml,
    todayIso,
    addDaysIso,
    daysBetween,
    daysFromToday,
    formatDateTr,
    formatTr: formatDateTr,
    detectHiveFromTranscript,
    computeHistorySmartAlerts,
    computeYearlyComparison
  };

  if (root && typeof root === 'object') {
    root.ARICILIK_UTILS = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
