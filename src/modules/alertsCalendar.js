(function (root) {
  'use strict';

  const U = (root && root.ARICILIK_UTILS) || {};
  const escapeHtml = U.escapeHtml || ((v) => String(v == null ? '' : v));
  const todayIso = U.todayIso || (() => new Date().toISOString().slice(0, 10));
  const addDaysIso = U.addDaysIso || ((iso) => String(iso || ''));
  const daysBetween = U.daysBetween || (() => 0);
  const daysFromToday = U.daysFromToday || (() => 0);

  function getDesktopDismissedSet(data) {
    const arr = (data && Array.isArray(data.dismissedAlertKeys)) ? data.dismissedAlertKeys : [];
    return new Set(arr);
  }

  function syncAutoCalendarAndCleanup(data, weatherDaily) {
    if (!data) return false;
    const today = todayIso();
    let dirty = false;
    if (!Array.isArray(data.calendarEvents)) data.calendarEvents = [];

    // 1. Günü geçmiş hatırlatıcıları otomatik sil
    const beforeLen = data.calendarEvents.length;
    data.calendarEvents = data.calendarEvents.filter((ev) => {
      if (!ev || !ev.date) return false;
      if (ev.type === 'reminder' && ev.date < today) return false;
      return true;
    });
    if (data.calendarEvents.length !== beforeLen) dirty = true;

    const addAutoCal = (autoKey, date, title, text) => {
      if (!date || date < today) return;
      if (data.calendarEvents.some((c) => c.autoKey === autoKey)) return;
      data.calendarEvents.push({
        id: `cal-auto-${autoKey}`,
        autoKey,
        date,
        type: 'reminder',
        notify: true,
        title,
        text
      });
      dirty = true;
    };

    const hives = data.hives || [];
    // 2. 3-5-8 Ana Arı olaylarını takvime otomatik işle
    (data.queenEvents || []).forEach((qe) => {
      if (!qe.date || qe.done) return;
      const h = hives.find((x) => x.id === qe.hiveId);
      const hName = h ? h.name : 'Kovan';
      const off = qe.stage === 'larva' ? 4 : qe.stage === 'cell' ? 9 : 0;
      addAutoCal(`qe-emerge-${qe.id}`, addDaysIso(qe.date, 16 - off), `👑 ${hName}: Ana Arı Çıkışı (3-5-8)`, 'Genç ana arı gözden çıkar. Kovanı sarsmayın.');
      addAutoCal(`qe-egg-${qe.id}`, addDaysIso(qe.date, 29 - off), `🥚 ${hName}: Yumurta Kontrolü (3-5-8)`, 'Çiftleşme sonrası günlük yumurta kontrol günü.');
    });

    // 3. Varroa tekrar ve arınma bitiş tarihlerini takvime işle
    (data.varroaLogs || []).forEach((v) => {
      if (!v.date) return;
      const h = hives.find((x) => x.id === v.hiveId);
      const hName = h ? h.name : 'Arılık';
      if (Number(v.repeatDays) > 0) {
        addAutoCal(`varroa-rep-${v.id}`, addDaysIso(v.date, v.repeatDays), `🪲 ${hName}: Varroa Tekrar Dozu`, `${v.method} tekrar uygulama günü.`);
      }
      if (Number(v.withdrawalDays) > 0) {
        addAutoCal(`varroa-clr-${v.id}`, addDaysIso(v.date, v.withdrawalDays), `✅ ${hName}: Kalıntı Arınma Bitişi`, `${v.method} sonrası bal hasadı güvenli tarihi.`);
      }
    });

    // 4. Planlı besleme tekrarlarını takvime işle
    (data.feedings || []).forEach((f) => {
      if (!f.date || !(Number(f.nextDays) > 0)) return;
      const h = hives.find((x) => x.id === f.hiveId);
      addAutoCal(`feed-${f.id}`, addDaysIso(f.date, f.nextDays), `🍯 ${h ? h.name : 'Genel'}: Sonraki Besleme`, `${f.type} (${f.amount}) planlanan besleme günü.`);
    });

    // 5. Yaklaşan (30 gün içindeki) seçili konuma özel kritik mevsimsel tarihleri takvime işle
    const yr = new Date().getFullYear();
    const FL = (root && root.ARICILIK_FLORA) || null;
    const msList = FL && typeof FL.buildDynamicSeasonalMilestones === 'function'
      ? FL.buildDynamicSeasonalMilestones(data.settings || {})
      : [
          { md: '02-15', title: '🍰 Polenli / Proteinli Kek Başlangıcı' },
          { md: '03-01', title: '🌸 Erken İlkbahar Florası & 1:1 Teşvik' },
          { md: '10-25', title: '⛔ Sıvı Şurup Beslemesini Kes!' },
          { md: '11-15', title: '❄️ Kış Salkımı Öncesi Son Kontrol' }
        ];
    const s = data.settings || {};
    const curLocSig = `${s.city || ''}|${s.district || ''}|${s.customLocationLabel || ''}`.toLowerCase();
    if (data._lastCalLocSig !== curLocSig) {
      const beforeMs = data.calendarEvents.length;
      data.calendarEvents = data.calendarEvents.filter((ev) => !String(ev.autoKey || '').startsWith('ms-'));
      data._lastCalLocSig = curLocSig;
      if (data.calendarEvents.length !== beforeMs) dirty = true;
    }
    msList.forEach((ms) => {
      const targetIso = `${yr}-${ms.md}`;
      const diff = daysFromToday(targetIso);
      if (diff >= 0 && diff <= 30) {
        addAutoCal(`ms-${yr}-${ms.md}`, targetIso, ms.title || ms.t, ms.text || 'Bölgesel mevsimsel kritik arıcılık tarihi.');
      }
    });

    // 6. 3 gün içindeki kritik hava olaylarını takvime işle (günü geçenler üstteki filtreyle otomatik silinir)
    if (Array.isArray(weatherDaily) && weatherDaily.length > 0) {
      for (let i = 0; i <= Math.min(3, weatherDaily.length - 1); i++) {
        const wd = weatherDaily[i];
        if (!wd || !wd.date || wd.date < today) continue;
        if (Number(wd.tempMin) <= 3) {
          addAutoCal(`wx-frost-${wd.date}`, wd.date, `❄️ Soğuk / Don Riski (${wd.tempMin}°C)`, 'Kovanları açmayın, uçuş deliklerini daraltın.');
        }
        if (Number(wd.precipMm || 0) >= 5 || Number(wd.windMaxKmh || 0) >= 35) {
          addAutoCal(`wx-storm-${wd.date}`, wd.date, `🌧️ Yağış / Kuvvetli Rüzgar`, `${wd.precipMm || 0} mm yağış, ${wd.windMaxKmh || 0} km/s rüzgar bekleniyor.`);
        }
      }
    }

    return dirty;
  }

  function getActiveDesktopAlerts(state, extraMod) {
    const calDirty = syncAutoCalendarAndCleanup(state.data, state.weatherDaily);
    const rawAlerts = (extraMod && typeof extraMod.computeBiologicalReminders === 'function')
      ? extraMod.computeBiologicalReminders(state.data, state.weatherDaily)
      : [];
    const seenT = new Set();
    const alerts = rawAlerts.filter((a) => {
      if (!a || !a.title || a.category === 'Depo Stok') return false;
      if (seenT.has(a.title)) return false;
      seenT.add(a.title);
      return true;
    });

    const dismissed = getDesktopDismissedSet(state.data);
    if (!state.data.alertFirstSeen || typeof state.data.alertFirstSeen !== 'object') {
      state.data.alertFirstSeen = {};
    }
    const today = todayIso();
    let seenDirty = calDirty;
    const valid = [];
    const activeTitles = new Set();
    alerts.forEach((a) => {
      activeTitles.add(a.title);
      if (dismissed.has(a.title)) return;
      if (!state.data.alertFirstSeen[a.title]) {
        state.data.alertFirstSeen[a.title] = today;
        seenDirty = true;
      }
      const ageDays = Math.max(0, daysBetween(state.data.alertFirstSeen[a.title]));
      if (ageDays < 7) valid.push(a);
    });
    Object.keys(state.data.alertFirstSeen).forEach((k) => {
      if (!activeTitles.has(k)) {
        delete state.data.alertFirstSeen[k];
        seenDirty = true;
      }
    });
    // Günü geçmiş / artık aktif olmayan silinmiş uyarı anahtarlarını temizle
    if (Array.isArray(state.data.dismissedAlertKeys)) {
      const cleanedDismissed = state.data.dismissedAlertKeys.filter((k) => activeTitles.has(k));
      if (cleanedDismissed.length !== state.data.dismissedAlertKeys.length) {
        state.data.dismissedAlertKeys = cleanedDismissed;
        seenDirty = true;
      }
    }
    if (seenDirty && root && root.apiaryBridge && root.apiaryBridge.saveData) {
      root.apiaryBridge.saveData(state.data).catch(() => {});
    }
    return valid;
  }

  function renderAlertsTab(state, extraMod) {
    const dismissed = getDesktopDismissedSet(state.data);
    const visibleAlerts = getActiveDesktopAlerts(state, extraMod);
    const unreadActionCount = visibleAlerts.filter((a) => a.type === 'danger' || a.type === 'amber' || a.category).length;
    return `
      <div class="card card-soft" style="margin-bottom:14px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🔔 Tüm Biyolojik, Mevsimsel & Hava Durumu Uyarıları (${visibleAlerts.length})</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Hava tahminleri, Silivri/konum çiçeklenme takvimi, takvim hatırlatıcıları, 3-5-8 ana arı ve Varroa uyarıları</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge ${unreadActionCount > 0 ? 'badge-red' : 'badge-green'}">${unreadActionCount} Okunmamış Uyarı</span>
            ${dismissed.size > 0 ? `<button type="button" class="btn btn-sm" id="btnResetDesktopAlerts">↺ Silinenleri Geri Getir (${dismissed.size})</button>` : ''}
          </div>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${visibleAlerts.length === 0 ? '<div class="card"><p style="margin:0;">Şu an aktif risk veya uyarı bulunmuyor.</p></div>' : visibleAlerts.map((a) => `
          <div class="alert-box ${a.type === 'amber' ? '' : escapeHtml(a.type)}" style="margin:0;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
              <div>
                <h4>${escapeHtml(a.title)}</h4>
                <p>${escapeHtml(a.text)}</p>
              </div>
              <button type="button" class="btn btn-sm btn-danger" data-dismiss-desktop-alert="${escapeHtml(a.title)}" style="flex-shrink:0;">🗑️ Sil</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function triggerDesktopReminderNotifications(state, extraMod, onOpenAlerts) {
    try {
      if (typeof Notification === 'undefined' || !state.data) return;
      const active = getActiveDesktopAlerts(state, extraMod);
      const urgent = active.filter((a) => a.type === 'danger' || a.type === 'amber');
      if (urgent.length === 0) return;
      const sentKey = 'aricilik_desktop_sent_keys';
      let sentList = [];
      try { sentList = JSON.parse(localStorage.getItem(sentKey) || '[]'); } catch (_e) { sentList = []; }
      const activeTitlesSet = new Set(active.map((a) => a.title));
      sentList = sentList.filter((t) => activeTitlesSet.has(t));
      const nextAlert = urgent.find((a) => !sentList.includes(a.title));
      if (!nextAlert) {
        try { localStorage.setItem(sentKey, JSON.stringify(sentList)); } catch (_e) {}
        return;
      }
      const fire = () => {
        const n = new Notification(nextAlert.title, {
          body: nextAlert.text || 'Detaylar için Uyarılar ekranını açın.'
        });
        n.onclick = () => {
          if (root && root.focus) root.focus();
          if (typeof onOpenAlerts === 'function') onOpenAlerts();
        };
        sentList.push(nextAlert.title);
        localStorage.setItem(sentKey, JSON.stringify(sentList));
      };
      if (Notification.permission === 'granted') fire();
      else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((p) => { if (p === 'granted') fire(); }).catch(() => {});
      }
    } catch (_e) {}
  }

  const api = {
    getDesktopDismissedSet,
    syncAutoCalendarAndCleanup,
    getActiveDesktopAlerts,
    renderAlertsTab,
    triggerDesktopReminderNotifications
  };

  if (root && typeof root === 'object') {
    root.APIARY_ALERTS_CALENDAR = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
