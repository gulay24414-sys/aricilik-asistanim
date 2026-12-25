(function () {
  const U = (typeof window !== 'undefined' && window.ARICILIK_UTILS) || {};
  function esc(value) {
    if (U.escapeHtml) return U.escapeHtml(value);
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    if (U.todayIso) return U.todayIso();
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function addDaysIso(iso, days) {
    if (U.addDaysIso) return U.addDaysIso(iso, days);
    if (!iso) return '—';
    const p = String(iso).slice(0, 10).split('-').map(Number);
    if (p.length !== 3) return iso;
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

  function daysFromToday(iso) {
    if (U.daysFromToday) return U.daysFromToday(iso);
    if (!iso) return 999;
    const tTarget = new Date(String(iso).slice(0, 10)).getTime();
    const tNow = new Date(todayIso()).getTime();
    if (Number.isNaN(tTarget)) return 999;
    return Math.round((tTarget - tNow) / 86400000);
  }

  function computeBiologicalReminders(data, weatherDaily = null) {
    const reminders = [];
    const hives = data.hives || [];
    const today = todayIso();

    // 1. Ana Arı Gelişim Takvimi (3-5-8 Kuralı: 3 yumurta + 5 larva = 8. gün kapanma, 16. gün çıkış, 21-26 çiftleşme, 29 yumurtlama)
    (data.queenEvents || []).forEach((ev) => {
      if (ev.done) return;
      const hive = hives.find((h) => h.id === ev.hiveId);
      const hName = hive ? hive.name : 'Kovan';
      const offset = ev.stage === 'larva' ? 4 : ev.stage === 'cell' ? 9 : 0;
      const capDate = addDaysIso(ev.date, 8 - offset);
      const emergeDate = addDaysIso(ev.date, 16 - offset);
      const mateStart = addDaysIso(ev.date, 21 - offset);
      const mateEnd = addDaysIso(ev.date, 26 - offset);
      const eggDate = addDaysIso(ev.date, 29 - offset);

      const dEmerge = daysFromToday(emergeDate);
      const dEgg = daysFromToday(eggDate);

      if (dEmerge >= 0 && dEmerge <= 3) {
        reminders.push({
          type: dEmerge === 0 ? 'danger' : 'amber',
          category: '3-5-8 Ana Arı',
          title: `👑 ${hName}: Ana Arı Çıkışı — ${formatTr(emergeDate)}`,
          text: `${ev.eventType} (${formatTr(ev.date)}). ${dEmerge === 0 ? 'BUGÜN ana arı gözden çıkıyor! Kovanı sarsmayın.' : `${dEmerge} gün kaldı (Kapanma: ${formatTr(capDate)}).`}`
        });
      }
      if (dEgg >= 0 && dEgg <= 3) {
        reminders.push({
          type: dEgg === 0 ? 'danger' : 'info',
          category: '3-5-8 Çiftleşme & Yumurta',
          title: `🥚 ${hName}: Çiftleşme (${formatTr(mateStart)}–${formatTr(mateEnd)}) & Yumurta Kontrolü (${formatTr(eggDate)})`,
          text: dEgg === 0
            ? 'BUGÜN genç ana arının yumurtaya başlamış olması gerekir! Günlük yumurta kontrolü yapın.'
            : `Yumurtlama kontrolüne ${dEgg} gün kaldı. Çiftleşme uçuşu günlerinde kovan yerini değiştirmeyin.`
        });
      }
    });

    // 2. İlaçlama ve Kalıntı Süresi Takibi
    (data.varroaLogs || []).forEach((v) => {
      const hive = hives.find((h) => h.id === v.hiveId);
      const hName = hive ? hive.name : 'Tüm Arılık';
      if (Number(v.repeatDays) > 0) {
        const nextDose = addDaysIso(v.date, v.repeatDays);
        const diff = daysFromToday(nextDose);
        if (diff >= 0 && diff <= 2) {
          reminders.push({
            type: diff === 0 ? 'danger' : 'amber',
            category: 'İlaç Tekrarı',
            title: `🪲 ${hName}: Varroa Tekrar Dozu (${formatTr(nextDose)})`,
            text: `${v.method} uygulamasının ${v.repeatDays}. gün tekrar zamanı ${diff === 0 ? 'BUGÜN!' : diff + ' gün kaldı.'}`
          });
        }
      }
      if (Number(v.withdrawalDays) > 0) {
        const clearDate = addDaysIso(v.date, v.withdrawalDays);
        if (today < clearDate) {
          const left = daysFromToday(clearDate);
          reminders.push({
            type: 'danger',
            category: 'Kalıntı Arınma',
            title: `⛔ ${hName}: Bal Hasadı Yasağı (Kalıntı Süresi: ${left} gün kaldı)`,
            text: `${v.method} (${formatTr(v.date)}) için ${v.withdrawalDays} günlük arınma süresi ${formatTr(clearDate)} tarihinde dolacaktır. Öncesinde bal sağımı yapmayın!`
          });
        }
      }
    });

    // 2B. Takvimdeki Kullanıcı Hatırlatıcıları (Tam 2 gün önceden ve tam gününde; günü geçince otomatik silinir; autoKey olanlar zaten kendi kaynağından üretildiği için tekrarlanmaz)
    (data.calendarEvents || []).forEach((ev) => {
      if (ev.type !== 'reminder' || ev.notify === false || !ev.date || ev.autoKey) return;
      const diff = daysFromToday(ev.date);
      if (diff >= 0 && diff <= 2) {
        reminders.push({
          type: diff === 0 ? 'danger' : 'amber',
          category: 'Takvim Hatırlatıcı',
          title: `📅 Takvim (${formatTr(ev.date)}): ${ev.title}`,
          text: ev.text || (diff === 0 ? 'BUGÜN takvimde işaretlediğiniz hatırlatıcı günü!' : diff === 1 ? 'YARIN (1 gün kaldı) hatırlatma günü.' : '2 gün sonra hatırlatma günü.')
        });
      }
    });

    // 2C. Seçili Konuma Göre Dinamik Flora & Arıcılık Kritik Tarihleri
    const yr = new Date().getFullYear();
    const FL = (typeof window !== 'undefined' && window.ARICILIK_FLORA) || null;
    const seasonalMilestones = FL && typeof FL.buildDynamicSeasonalMilestones === 'function'
      ? FL.buildDynamicSeasonalMilestones(data.settings)
      : [
          { md: '02-15', title: '🍰 Polenli / Proteinli Kek Başlangıcı', text: 'Ilıman günlerde yavru gelişimini desteklemek için polenli kek verilebilir.' },
          { md: '03-01', title: '🌸 Erken İlkbahar Florası & 1:1 Teşvik', text: 'Hava 12–14°C üzerine çıktığında akşamüstü 1:1 teşvik beslemesine başlanabilir.' },
          { md: '10-25', title: '⛔ Sıvı Şurup Beslemesini Kes!', text: 'Hava soğumadan sıvı şurup kesilir; rutubet önlenir.' },
          { md: '11-15', title: '❄️ Kış Salkımı Öncesi Son Kontrol', text: 'Kovan ağırlığı ve uçuş deliği daraltması kontrol edilir.' }
        ];
    seasonalMilestones.forEach((ms) => {
      const targetIso = `${yr}-${ms.md}`;
      const diff = daysFromToday(targetIso);
      if (diff >= 0 && diff <= 2) {
        reminders.push({
          type: diff === 0 ? 'danger' : 'amber',
          category: 'Mevsimsel Kritik Tarih',
          title: `${ms.title} (${formatTr(targetIso)})`,
          text: `${ms.text}${diff === 0 ? ' (BUGÜN!)' : ` (${diff} gün kaldı)`}`
        });
      }
    });

    // 2D. Hava Durumu Entegreli: 3 Gün Sonrasına Kadar Riskli Durumlar + 1 Hafta İçinde Önemli Doğa Olayı
    if (Array.isArray(weatherDaily) && weatherDaily.length > 0) {
      const snowCodes = new Set([71, 73, 75, 77, 85, 86]);
      const stormCodes = new Set([95, 96, 99]);
      for (let i = 0; i <= Math.min(3, weatherDaily.length - 1); i++) {
        const wd = weatherDaily[i];
        if (!wd || (wd.date && wd.date < today)) continue;
        const dStr = wd.date ? formatTr(wd.date) : (i === 0 ? 'Bugün' : `${i} Gün Sonra`);
        if (Number(wd.tempMin) <= 3) {
          reminders.push({
            type: 'danger',
            category: 'Hava Durumu Uyarısı',
            title: `❄️ Soğuk / Don Riski (${dStr}: ${wd.tempMin}°C)`,
            text: 'Kovanları açmayın, uçuş deliklerini daraltın, zayıf kovanları sıkıştırın ve sıvı şurup vermeyin!'
          });
        }
        if (Number(wd.precipMm || 0) >= 5 || Number(wd.windMaxKmh || 0) >= 35) {
          reminders.push({
            type: 'amber',
            category: 'Hava Durumu Uyarısı',
            title: `🌧️ Yağış / Kuvvetli Rüzgar Riski (${dStr}: ${wd.precipMm || 0} mm · ${wd.windMaxKmh || 0} km/s)`,
            text: 'Kovan kapaklarına ağırlık/taş koyun, rüzgar ve yağış öncesi açık bakım işlerini tamamlayın.'
          });
        }
        if (Number(wd.tempMax || 0) >= 34) {
          reminders.push({
            type: 'amber',
            category: 'Hava Durumu Uyarısı',
            title: `☀️ Aşırı Sıcak Riski (${dStr}: ${wd.tempMax}°C)`,
            text: 'Arılıkta gölgede temiz su bulundurun, kovan üst havalandırmasını ve uçuş deliğini tamamen açın.'
          });
        }
      }

      // 1 hafta (7 gün) içinde önemli / olağan dışı doğa olayı tahmini
      for (let i = 0; i <= Math.min(6, weatherDaily.length - 1); i++) {
        const wd = weatherDaily[i];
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
          reminders.push({
            type: 'danger',
            category: 'Önemli Doğa Olayı (7 Gün)',
            title: `🌪️ 1 Hafta İçinde Önemli Doğa Olayı (${dStr}): ${events.join(' · ')}`,
            text: 'Önden tedbir alın: kovan kapaklarını sabitleyin, uçuş deliklerini koruyun, su baskınına karşı kovan ayaklarını kontrol edin.'
          });
        }
      }
    }

    // 3. Besleme Takvimi
    (data.feedings || []).forEach((f) => {
      if (Number(f.nextDays) > 0) {
        const nextFeed = addDaysIso(f.date, f.nextDays);
        const diff = daysFromToday(nextFeed);
        if (diff >= -1 && diff <= 3) {
          const hive = hives.find((h) => h.id === f.hiveId);
          reminders.push({
            type: diff <= 0 ? 'amber' : 'info',
            category: 'Besleme Takvimi',
            title: `🍯 ${hive ? hive.name : 'Genel Arılık'}: Sonraki Besleme (${formatTr(nextFeed)})`,
            text: `${f.seasonPurpose || f.type} (${f.amount}) için planlanan sonraki besleme günü ${diff === 0 ? 'BUGÜN!' : diff < 0 ? Math.abs(diff) + ' gün gecikti.' : diff + ' gün sonra.'}`
          });
        }
      }
    });

    // 4. Depo Stok Azalma Uyarıları
    if (U && typeof U.computeHistorySmartAlerts === 'function') {
      U.computeHistorySmartAlerts(data).forEach((sa) => reminders.push(sa));
    }
    (data.inventoryThresholds && Object.keys(data.inventoryThresholds).length >= 0 ? [] : []);

    const inv = data.inventory || {};
    const thr = data.inventoryThresholds || {};
    const invLabels = {
      emptyBoxes: 'Boş Kovan / Kat',
      drawnCombs: 'Kabarmış Petek',
      foundationSheets: 'Temel (Ham) Petek',
      emptyFrames: 'Boş Çıta',
      fondantKg: 'Stok Arı Keki (kg)',
      syrupLiters: 'Şurup / Şeker Stoğu (L)',
      medicationsCount: 'Varroa İlacı / Şerit',
      jarsCount: 'Bal Kavanozu'
    };
    Object.keys(invLabels).forEach((key) => {
      const limit = Number(thr[key] != null ? thr[key] : 0);
      const cur = Number(inv[key] || 0);
      if (limit > 0 && cur <= limit) {
        reminders.push({
          type: 'amber',
          category: 'Depo Stok',
          title: `📦 Azalan Depo Stoğu: ${invLabels[key]} (${cur} adet/birim)`,
          text: `Stok kritik seviyenin (${limit}) altına düştü. Sezon akışı aksamadan temin ediniz.`
        });
      }
    });

    // 5. Kırmızı / Turuncu Sağlık Bayrağı Uyarıları
    hives.forEach((h) => {
      if (h.healthFlag === 'red') {
        reminders.push({
          type: 'danger',
          category: 'Karantina Bayrağı',
          title: `🚩 KIRMIZI BAYRAK: ${h.name} Tedavi / Karantina Altında`,
          text: `${h.healthFlagReason || 'Hastalık/tedavi takibi.'} Bu kovandan başka kovanlara kesinlikle çıta, çerçeve veya polen tuzağı aktarmayın!`
        });
      } else if (h.healthFlag === 'orange') {
        reminders.push({
          type: 'amber',
          category: 'Risk Bayrağı',
          title: `🟧 TURUNCU BAYRAK: ${h.name} Gözetim Altında`,
          text: `${h.healthFlagReason || 'Risk belirtisi gözlendi.'} Malzeme aktarımından kaçının ve yakın takip yapın.`
        });
      }
    });

    return reminders;
  }

  function renderFrameArrangementGuide() {
    const K = window.BEEKEEPING_KNOWLEDGE;
    const guides = K.FRAME_ARRANGEMENT_GUIDES || [];
    const yazGuides = guides.filter((g) => g.season !== 'kislik');
    const kisGuides = guides.filter((g) => g.season === 'kislik');
    const shortMap = { balli: 'B', polenli: 'P', balli_polenli: 'B/P', yavrulu: 'Y', yavrulu_polenli: 'Y/P', ham: 'H', tahta: '║', bos: '·' };
    const nameMap = { balli: 'Ballı', polenli: 'Polenli', balli_polenli: 'Ballı & Polenli', yavrulu: 'Yavrulu', yavrulu_polenli: 'Yavrulu & Polenli', ham: 'Ham Petek', tahta: 'Bölme Tahtası', bos: 'Boş' };

    const renderGroup = (list) => `
      <div class="grid-2" style="margin-bottom:0;">
        ${list.map((g) => `
          <div class="card" style="margin-bottom:0; padding:14px;">
            <h4 style="margin:0 0 3px; color:var(--heading);">${esc(g.title)}</h4>
            <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;">${esc(g.subtitle)}</div>
            <div class="frames-bar" style="--frame-cols:10; margin-bottom:10px;">
              ${g.slots.map((t, idx) => `
                <div class="frame-slot ${esc(t)}" title="${idx + 1}. Sıra: ${esc(nameMap[t] || t)}">
                  <span>${idx + 1}</span>
                  <span class="frame-mini-tag">${esc(shortMap[t] || '·')}</span>
                </div>
              `).join('')}
            </div>
            <ul class="clean-list" style="font-size:12px; margin:0;">
              ${g.tips.map((tp) => `<li>${esc(tp)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    `;

    return `
      <details class="card card-soft" style="margin-bottom:16px;">
        <summary class="card-header" style="cursor:pointer; list-style:none;">
          <div>
            <h3 class="card-title">📐 Mevsime & Çıta Sayısına Göre Yazlık / Kışlık Kovan Dizilim Rehberi (Açmak için tıklayın)</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">T.C. Tarım ve Orman Bakanlığı Arıcılık Enstitüleri & DOKAP teknik rehberleri esas alınmıştır</span>
          </div>
          <span class="badge badge-blue">Enstitü & DOKAP Esaslı</span>
        </summary>

        <h4 style="margin:12px 0 8px; color:var(--heading);">☀️ Yazlık Düzenler (İlkbahar Gelişim & Bal Akımı)</h4>
        ${renderGroup(yazGuides)}

        <h4 style="margin:16px 0 8px; color:var(--heading);">❄️ Kışlık Düzenler (Sonbahar Hazırlık & Kışlatma)</h4>
        ${renderGroup(kisGuides)}

        <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap; font-size:12px;">
          <span class="badge badge-amber" style="background:#9a3412; color:#fff;">Y = Yavrulu</span>
          <span class="badge badge-amber" style="background:#c2410c; color:#fff;">Y/P = Yavrulu & Polenli</span>
          <span class="badge badge-amber" style="background:#d97706; color:#fff;">B = Ballı</span>
          <span class="badge badge-amber" style="background:#f97316; color:#fff;">P = Polenli</span>
          <span class="badge badge-amber" style="background:#b45309; color:#fff;">B/P = Ballı & Polenli</span>
          <span class="badge badge-amber">H = Ham Petek</span>
          <span class="badge badge-gray" style="background:#78350f; color:#fff;">║ = Bölme Tahtası</span>
          <span class="badge badge-gray">· = Boş Alan</span>
        </div>
      </details>
    `;
  }

  function renderScoringTable(state) {
    const hives = state.data.hives || [];
    const insps = state.data.inspections || [];
    const curYear = new Date().getFullYear();
    const scoreOpts = (cur) => [1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${Number(cur || 3) === n ? 'selected' : ''}>${n} / 5</option>`).join('');
    const scoreOptsZero = (cur) => [0, 1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${Number(cur != null ? cur : 3) === n ? 'selected' : ''}>${n} / 5${n === 0 ? ' (Yok)' : ''}</option>`).join('');
    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🏆 Koloni Hırçınlık, Oğul Eğilimi & Bal Verimi Puanlama + Damızlık / Oğul Analizi</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Hırçınlık: 1=Çok Sakin .. 5=Çok Hırçın | Oğul Eğilimi: 1=Az .. 5=Çok Yüksek | Bal Verimi: 0=Verimsiz .. 5=Rekortmen</span>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" id="btnAiSwarmAnalysis">🤖 Yapay Zeka ile Oğul & Damızlık Analizi</button>
            <button type="button" class="btn btn-sm btn-green" id="btnOpenBreedingEvalModal">👑 Damızlık Arı Belirleme Anketi (AI)</button>
          </div>
        </div>

        <details style="margin-bottom:12px; background:rgba(234,88,12,0.06); border:1px solid var(--border); border-radius:10px; padding:10px 12px;">
          <summary style="cursor:pointer; font-weight:700; color:var(--heading);">📖 Puanlama Kılavuzu: Hangi Durumda Kaç Puan Verilir? (Tıklayıp Açın)</summary>
          <div class="grid-3" style="margin-top:10px; margin-bottom:0; font-size:12px;">
            <div class="alert-box info" style="margin:0;">
              <h4>🐝 Hırçınlık Puanı (1–5)</h4>
              <p><strong>1–2 (Sakin):</strong> Körüksüz veya az dumanla çıta üzerinde sakin durur, ele saldırmaz.<br><strong>3 (Orta):</strong> Kapak açılınca hafif uçuşur, rüzgarda huysuzlaşır.<br><strong>4–5 (Hırçın):</strong> Peçeye saldırır, uzun süre takip eder (ana değişimi önerilir).</p>
            </div>
            <div class="alert-box" style="margin:0;">
              <h4>👑 Oğul Eğilimi Puanı (1–5) — Nelere Bakılır?</h4>
              <p><strong>1 Puan:</strong> Hiç oğul memesi dikmez.<br>
                 <strong>2 Puan (Az):</strong> Kat/alan verilince yüksük başlatmayı tamamen durdurur.<br>
                 <strong>3 Puan (Orta):</strong> Bahar sıkışmasında 1–3 kenar yüksüğü yapar, alan açılınca vazgeçer.<br>
                 <strong>4 Puan (Yüksek):</strong> Yer varken bile 4–8 yüksük diker, sık kontrol ister.<br>
                 <strong>5 Puan (Çok Yüksek):</strong> Yüksükler temizlense bile 5–9 günde tekrar onlarca meme diker; hemen bölünmeli veya ana yenilenmelidir.</p>
            </div>
            <div class="alert-box success" style="margin:0;">
              <h4>🍯 Bal Verimi Puanı (0–5)</h4>
              <p><strong>0 (Verimsiz):</strong> Hiç bal fazlası vermez / stok yapmaz.<br><strong>1–2 (Düşük):</strong> Kendi kış stoğunu zor tamamlar.<br><strong>3 (Standart):</strong> Arılık ortalaması kadar hasat verir.<br><strong>4–5 (Rekortmen):</strong> Hastalıksız, güçlü kuluçkalı ve ortalamanın üstünde bal toplar.</p>
            </div>
          </div>
        </details>

        <div id="aiSwarmAnalysisResult" style="display:none; margin-bottom:12px;"></div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kovan & Başlık</th>
                <th>Irk</th>
                <th>Hırçınlık (1–5)</th>
                <th>Oğul Eğilimi (1–5)</th>
                <th>Bal Verimi (0–5)</th>
                <th>Oğul Riski & Damızlık Durumu</th>
              </tr>
            </thead>
            <tbody>
              ${hives.map((h) => {
                const temp = Number(h.temperamentScore || 2);
                const swm = Number(h.swarmScore || 2);
                const yld = Number(h.yieldScore != null ? h.yieldScore : 3);
                const totalFrames = Number(h.broodBoxFrames || 0) + Number(h.superFrames || 0);
                const hiveInsps = insps.filter((i) => i.hiveId === h.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
                const hadSwarmCell = hiveInsps.length > 0 && hiveInsps[0].swarmCells;
                const oldQueen = Number(h.queenYear) && (curYear - Number(h.queenYear) >= 2);

                let riskScore = swm;
                if (hadSwarmCell) riskScore += 2;
                if (Number(h.stories || 1) === 1 && Number(h.broodBoxFrames || 0) >= 8) riskScore += 1;
                if (oldQueen) riskScore += 1;

                const swarmLevel = riskScore >= 5 ? '🔴 ÇOK' : riskScore >= 3 ? '🟠 ORTA' : '🟢 AZ';
                const swarmCls = riskScore >= 5 ? 'badge-red' : riskScore >= 3 ? 'badge-amber' : 'badge-green';
                const isBreeder = temp <= 2 && swm <= 2 && yld >= 4 && !hadSwarmCell;
                const warn = temp >= 4 || swm >= 4;
                return `
                  <tr>
                    <td><strong>${esc(h.name)}</strong>${h.title ? `<div style="font-size:11.5px; color:var(--text-muted);">${esc(h.title)}</div>` : ''}</td>
                    <td>${esc(h.race)}</td>
                    <td><select data-score-field="${esc(h.id)}:temperamentScore" class="score-select">${scoreOpts(temp)}</select></td>
                    <td><select data-score-field="${esc(h.id)}:swarmScore" class="score-select">${scoreOpts(swm)}</select></td>
                    <td><select data-score-field="${esc(h.id)}:yieldScore" class="score-select">${scoreOptsZero(yld)}</select></td>
                    <td>
                      <span class="badge ${swarmCls}" style="margin-right:4px;">Oğul: ${swarmLevel}</span>
                      ${isBreeder
                        ? '<span class="badge badge-green">⭐ Damızlık Adayı</span>'
                        : warn
                          ? '<span class="badge badge-red">⚠️ Ana Yenile / Böl</span>'
                          : '<span class="badge badge-gray">Standart</span>'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderHealthCardTab(state, helpers) {
    const hives = state.data.hives || [];
    if (hives.length === 0) return '<div class="card"><p>Henüz kovan kaydı bulunmuyor.</p></div>';
    const selId = state.selectedHealthHiveId && hives.some((h) => h.id === state.selectedHealthHiveId)
      ? state.selectedHealthHiveId
      : hives[0].id;
    const h = hives.find((x) => x.id === selId) || hives[0];
    const q = helpers.getQueenColor(h.queenYear);
    const total = helpers.getHiveTotalFrames(h);

    const timeline = [];
    (state.data.inspections || []).filter((i) => i.hiveId === h.id).forEach((i) => {
      timeline.push({ date: i.date, icon: '🔍', title: `Muayene (${i.queenSeen ? 'Ana ✓' : 'Ana ?'} · ${i.freshEggs ? 'Yumurta ✓' : 'Yumurta Yok'})`, detail: `${i.actionTaken} ${i.notes || ''}`, photoDataUrl: i.photoDataUrl || '', cls: i.swarmCells ? 'danger' : '' });
    });
    (state.data.varroaLogs || []).filter((v) => v.hiveId === h.id || v.hiveId === 'all').forEach((v) => {
      timeline.push({ date: v.date, icon: '🩺', title: `Varroa / İlaçlama: ${v.method}`, detail: `${v.notes || ''} ${v.withdrawalDays ? `(Arınma: ${v.withdrawalDays} gün → ${formatTr(addDaysIso(v.date, v.withdrawalDays))})` : ''}`, cls: 'info' });
    });
    (state.data.feedings || []).filter((f) => f.hiveId === h.id || f.hiveId === 'all').forEach((f) => {
      timeline.push({ date: f.date, icon: '🍯', title: `Besleme: ${f.type} (${f.amount})`, detail: f.seasonPurpose || '', cls: '' });
    });
    (state.data.harvests || []).filter((hv) => hv.hiveId === h.id || hv.hiveId === 'all').forEach((hv) => {
      timeline.push({ date: hv.date, icon: '🌾', title: `Hasat: ${Number(hv.kg || 0)} kg ${hv.honeyType}`, detail: `Polen: ${Number(hv.pollenKg || 0)} kg · Propolis: ${Number(hv.propolisG || 0)} g · Arı Sütü: ${Number(hv.royalJellyG || 0)} g`, cls: 'success' });
    });
    (state.data.queenEvents || []).filter((qe) => qe.hiveId === h.id).forEach((qe) => {
      timeline.push({ date: qe.date, icon: '👑', title: `Ana Arı Olayı: ${qe.eventType}`, detail: qe.note || '', cls: '' });
    });
    timeline.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    const voices = (state.data.voiceNotes || []).filter((vn) => vn.hiveId === h.id);
    const parent = hives.find((x) => x.id === h.parentHiveId);
    const rearing = hives.find((x) => x.id === h.rearingHiveId);

    return `
      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <h3 class="card-title">🪪 Kovan Sağlık Karnesi & Tek Bakışta Geçmiş</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Kovan seçerek tüm muayene, ilaçlama, besleme, hasat, soy ve sesli not geçmişini inceleyin</span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <select id="healthCardHiveSelect" style="padding:7px 12px; border-radius:9px; border:1px solid var(--border); background:var(--input-bg); color:var(--text); font-weight:700;">
              ${hives.map((hv) => `<option value="${esc(hv.id)}" ${hv.id === h.id ? 'selected' : ''}>${esc(hv.name)}${hv.title ? ' — ' + esc(hv.title) : ''}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm" data-edit-hive="${esc(h.id)}">✏️ İsim/Başlık Düzenle</button>
            <button type="button" class="btn btn-sm" data-open-qr="${esc(h.id)}">📷 QR / NFC Etiket</button>
            <button type="button" class="btn btn-sm btn-primary" id="btnPrintHives">🖨️ Karneyi Yazdır</button>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h2 style="margin:0; color:var(--heading);">${esc(h.name)}</h2>
            <div style="font-size:14px; font-weight:700; color:var(--accent-strong); margin-top:2px;">${esc(h.title || 'Başlık eklenmemiş')}</div>
            <div style="font-size:12.5px; color:var(--text-muted); margin-top:3px;">Irk: ${esc(h.race)} · Durum: ${esc(h.status)} · Güç: ${esc(h.strength)}</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="badge ${h.healthFlag === 'red' ? 'flag-badge-red' : h.healthFlag === 'orange' ? 'flag-badge-orange' : 'flag-badge-ok'}">
              ${h.healthFlag === 'red' ? '🚩 KIRMIZI BAYRAK (Tedavi/Karantina)' : h.healthFlag === 'orange' ? '🟧 TURUNCU BAYRAK (Risk/Gözlem)' : '✓ Sağlıklı Koloni'}
            </span>
            <select data-set-flag="${esc(h.id)}" style="padding:5px 8px; border-radius:8px; border:1px solid var(--border); background:var(--input-bg); color:var(--text); font-size:12px;">
              <option value="none" ${h.healthFlag === 'none' || !h.healthFlag ? 'selected' : ''}>✓ Normal (Bayraksız)</option>
              <option value="orange" ${h.healthFlag === 'orange' ? 'selected' : ''}>🟧 Turuncu Bayrak (Riskli)</option>
              <option value="red" ${h.healthFlag === 'red' ? 'selected' : ''}>🚩 Kırmızı Bayrak (Tedavide)</option>
            </select>
          </div>
        </div>

        <div class="grid-4" style="margin-bottom:12px;">
          <div class="timeline-row" style="margin:0;"><span><span class="queen-dot" style="background:${q.hex};"></span>Ana Arı</span><strong>${h.queenYear} (${q.name})</strong></div>
          <div class="timeline-row" style="margin:0;"><span>Toplam Arılı Çıta</span><strong>${total} Çıta (${h.stories} Kat)</strong></div>
          <div class="timeline-row" style="margin:0;"><span>Kapalı / Açık Yavru</span><strong>${Number(h.sealedBroodFrames || 0)} Kapalı · ${Number(h.openBroodFrames || 0)} Açık</strong></div>
          <div class="timeline-row" style="margin:0;"><span>Soy Kökeni</span><strong>${parent ? esc(parent.name) : 'Kurucu'}${rearing ? ` (${esc(rearing.name)} besledi)` : ''}</strong></div>
        </div>

        ${h.healthFlagReason ? `<div class="alert-box danger"><h4>Bayrak / Sağlık Notu</h4><p>${esc(h.healthFlagReason)}</p></div>` : ''}
      </div>

      ${renderScoringTable(state)}

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📜 Kronolojik Sağlık & İşlem Geçmişi (${timeline.length})</h3>
            <button type="button" class="btn btn-sm btn-primary" data-inspect-hive="${esc(h.id)}">+ Muayene Ekle</button>
          </div>
          ${timeline.length === 0 ? '<p style="color:var(--text-muted);">Bu kovan için henüz geçmiş kaydı yok.</p>' : timeline.map((t) => `
            <div class="alert-box ${esc(t.cls)}" style="margin-bottom:8px;">
              <div style="display:flex; justify-content:space-between; gap:8px;">
                <h4>${t.icon} ${esc(t.title)}</h4>
                <span style="font-size:11.5px; color:var(--text-muted);">${formatTr(t.date)}</span>
              </div>
              <p>${esc(t.detail)}</p>
              ${t.photoDataUrl ? `<div style="margin-top:6px;"><img src="${esc(t.photoDataUrl)}" alt="Çıta fotoğrafı" data-zoom-photo="${esc(t.photoDataUrl)}" style="max-width:160px; max-height:110px; border-radius:8px; border:1px solid var(--border); cursor:pointer; object-fit:cover;" /></div>` : ''}
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎙️ Kovana Ait Sesli Saha Notları (${voices.length})</h3>
          </div>
          ${voices.length === 0 ? '<p style="color:var(--text-muted);">Telefon uygulamasından bu kovana sesli not kaydedip senkronize ettiğinizde burada dinleyebilirsiniz.</p>' : voices.map((v) => {
            const dtStr = v.createdAt ? `${formatTr(v.createdAt)} ${new Date(v.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}` : '';
            return `
            <div class="timeline-row" style="flex-direction:column; align-items:stretch; gap:6px;">
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; color:var(--text-muted);">
                <span>🕒 ${esc(dtStr)}</span>
                <div style="display:flex; gap:6px;">
                  ${v.audioDataUrl ? `<button type="button" class="btn btn-sm" data-transcribe-voicenote="${esc(v.id)}">📝 Yazıya Çevir</button>` : ''}
                  <button type="button" class="btn btn-sm btn-danger" data-del-voicenote="${esc(v.id)}">Sil</button>
                </div>
              </div>
              ${v.transcript ? `<div style="font-size:13px; font-weight:600;">"${esc(v.transcript)}"</div>` : ''}
              ${v.audioDataUrl ? `<audio controls src="${esc(v.audioDataUrl)}" style="width:100%; height:34px;"></audio>` : ''}
            </div>
          `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderLocationsTab(state) {
    const K = window.BEEKEEPING_KNOWLEDGE;
    const locs = state.data.apiaryLocations || [];
    const selId = state.selectedLocationId && locs.some((l) => l.id === state.selectedLocationId)
      ? state.selectedLocationId
      : (locs[0] && locs[0].id);
    const activeLoc = locs.find((l) => l.id === selId) || locs[0];

    return `
      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🗺️ Gezginci Arılık Lokasyonları, Çiçeklenme Takvimi & Verim Haritası</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Kestane, ayçiçeği, çam ve yayla konaklama noktalarınızı harita üzerinde inceleyin, çiçeklenme dönemlerini ve geçmiş verimleri karşılaştırın</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btnAddLocationModal">+ Yeni Konaklama Noktası</button>
        </div>

        <div class="turkey-map-wrap">
          <svg viewBox="70 30 910 400" style="width:100%; height:auto; display:block;">
            <defs>
              <linearGradient id="anatoliaTerrain" x1="0" y1="0" x2="1" y2="0.4">
                <stop offset="0%" stop-color="#d9f99d" />
                <stop offset="28%" stop-color="#fef08a" />
                <stop offset="62%" stop-color="#fde68a" />
                <stop offset="100%" stop-color="#fed7aa" />
              </linearGradient>
              <radialGradient id="highlandRelief" cx="76%" cy="46%" r="36%">
                <stop offset="0%" stop-color="rgba(180, 83, 9, 0.22)" />
                <stop offset="100%" stop-color="rgba(180, 83, 9, 0)" />
              </radialGradient>
              <filter id="landShadow" x="-4%" y="-4%" width="108%" height="108%">
                <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="rgba(120, 53, 15, 0.22)" />
              </filter>
            </defs>

            <!-- Coğrafi Koordinat Izgarası (Mavi Deniz Arka Planı Kaldırıldı) -->
            <g stroke="rgba(148, 163, 184, 0.22)" stroke-width="1" stroke-dasharray="4 6">
              <line x1="70" y1="120" x2="980" y2="120" />
              <line x1="70" y1="240" x2="980" y2="240" />
              <line x1="70" y1="360" x2="980" y2="360" />
              <line x1="260" y1="30" x2="260" y2="430" />
              <line x1="520" y1="30" x2="520" y2="430" />
              <line x1="780" y1="30" x2="780" y2="430" />
            </g>

            <!-- Pusula -->
            <g transform="translate(948, 62)" opacity="0.8">
              <circle r="16" fill="rgba(255,255,255,0.85)" stroke="#78350f" stroke-width="1.2" />
              <polygon points="0,-12 3.5,-2 0,-4 -3.5,-2" fill="#dc2626" />
              <polygon points="0,12 3.5,2 0,4 -3.5,2" fill="#78350f" />
              <text y="-18" text-anchor="middle" font-size="9" font-weight="800" fill="#78350f">K</text>
            </g>

            <!-- Yüksek Detaylı Türkiye Coğrafi Haritası (Trakya + Anadolu + Adalar) -->
            <g filter="url(#landShadow)">
              <!-- Trakya & Gelibolu Yarımadası -->
              <path d="M92,72 L118,54 L148,50 L172,56 L195,72 L214,88 L208,98 L188,100 L168,108 L146,112 L124,126 L112,134 L106,126 L114,114 L98,106 L88,92 Z"
                fill="url(#anatoliaTerrain)" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round" />
              <!-- Gökçeada & Bozcaada -->
              <ellipse cx="90" cy="138" rx="6" ry="3" fill="#fef08a" stroke="#78350f" stroke-width="1" />
              <ellipse cx="96" cy="152" rx="4" ry="2.5" fill="#fef08a" stroke="#78350f" stroke-width="1" />
              <!-- Anadolu Yarımadası -->
              <path d="M218,86 L246,84 L282,80 L314,76 L342,84 L368,84 L394,70 L422,56 L450,52 L472,62 L498,74 L526,64 L554,70 L586,88 L624,94 L662,92 L702,88 L744,78 L782,66 L816,54 L848,58 L874,76 L892,102 L904,132 L898,162 L918,194 L928,224 L922,256 L936,284 L922,306 L884,316 L836,318 L784,320 L734,324 L682,330 L632,332 L584,344 L564,360 L548,392 L532,394 L524,368 L528,348 L512,336 L478,328 L442,330 L414,344 L392,368 L374,376 L352,364 L322,354 L290,352 L256,364 L224,372 L192,364 L168,354 L142,350 L128,334 L144,322 L122,312 L116,294 L126,274 L104,264 L112,246 L94,234 L106,214 L118,200 L102,182 L104,158 L118,142 L138,132 L156,126 L178,128 L202,120 L216,104 Z"
                fill="url(#anatoliaTerrain)" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round" />
              <!-- Doğu Anadolu Yükselti Gölgesi -->
              <path d="M218,86 L450,52 L848,58 L928,224 L922,306 L548,392 L374,376 L142,350 L104,158 Z" fill="url(#highlandRelief)" opacity="0.7" pointer-events="none" />
            </g>

            <!-- Dağ Sıradağları (Kuzey Anadolu & Toroslar) ve Büyük Akarsular -->
            <g stroke="rgba(120, 53, 15, 0.16)" stroke-width="1.4" fill="none" pointer-events="none">
              <path d="M310,98 Q460,86 630,104 T850,92" stroke-dasharray="3 4" />
              <path d="M240,336 Q380,318 520,312 T730,294" stroke-dasharray="3 4" />
            </g>
            <g stroke="rgba(2, 132, 199, 0.36)" stroke-width="1.4" fill="none" pointer-events="none">
              <path d="M524,72 Q545,125 510,165 T585,195" /> <!-- Kızılırmak -->
              <path d="M745,180 Q715,245 675,326" /> <!-- Fırat -->
            </g>

            <!-- Marmara Denizi & Başlıca Göller -->
            <path d="M128,126 Q168,104 214,108 Q206,128 166,128 Z" fill="#93c5fd" stroke="#0284c7" stroke-width="1.2" />
            <text x="172" y="121" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0c4a6e">Marmara</text>
            <ellipse cx="446" cy="214" rx="17" ry="23" fill="#93c5fd" stroke="#0284c7" stroke-width="1" />
            <text x="446" y="217" text-anchor="middle" font-size="8" font-weight="700" fill="#0c4a6e">Tuz G.</text>
            <ellipse cx="322" cy="296" rx="14" ry="9" fill="#93c5fd" stroke="#0284c7" stroke-width="1" />
            <ellipse cx="844" cy="224" rx="28" ry="17" fill="#93c5fd" stroke="#0284c7" stroke-width="1.2" />
            <text x="844" y="227" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0c4a6e">Van G.</text>

            <!-- Doğrulanmış Türkiye Bal Çeşitleri & Üretim Merkezleri (Tıklanabilir) -->
            ${(() => {
              const ZONES = [
                {
                  id: 'silivri-trakya', x: 158, y: 82, label: 'Silivri & Trakya', honey: '🌼 Kanola & 🌻 Ayçiçeği', color: '#ca8a04',
                  weather: 'Rüzgarlı Marmara/Trakya geçiş iklimi · İlkbahar 10–18°C, Yaz 26–33°C',
                  flora: 'Kanola (Nisan–Mayıs erken nektar/polen), Ayçiçeği (Temmuz–Ağustos ana akım), kır çiçekleri, tıbbi aromatik bitkiler',
                  bees: 'Trakya Ekotipi, Karniyol Melezleri, Kafkas Melezleri',
                  honeys: 'Kanola Balı (hızlı kristalize açık sarı), Ayçiçeği Balı (parlak altın sarısı), Çiçek Balı'
                },
                {
                  id: 'marmara-kestane', x: 236, y: 140, label: 'Yalova-Bursa-Sakarya', honey: '🌰 Kestane & Ihlamur', color: '#9a3412',
                  weather: 'Ilıman nemli Marmara iklimi · İlkbahar yağışlı, Yaz 24–30°C',
                  flora: 'Kestane (Haziran), Ihlamur (Haziran sonu), böğürtlen, orman altı çiçekleri',
                  bees: 'Kafkas, Anadolu Arısı, Karniyol Melezleri',
                  honeys: 'Kestane Balı (koyu renk, yüksek antioksidan), Ihlamur Balı, Çiçek Balı'
                },
                {
                  id: 'ege-cam', x: 158, y: 318, label: 'Muğla-Aydın (Ege)', honey: '🌲 Çam Balı (%90)', color: '#15803d',
                  weather: 'Akdeniz iklimi · Kışlar ılık (8–15°C), Yaz kurak ve sıcak (30–38°C)',
                  flora: 'Kızılçam (Basra böceği salgısı Ağustos–Kasım), hayıt, kekik, püren',
                  bees: 'Muğla Ekotipi (kışlamadan hızlı çıkan Ege arısı), İtalyan Melezleri',
                  honeys: 'Çam Balı (salgı balı, geç kristalize olur), Hayıt & Kekik Balı'
                },
                {
                  id: 'isparta-lavanta', x: 304, y: 274, label: 'Isparta (Kuyucak)', honey: '💜 Lavanta Balı', color: '#7e22ce',
                  weather: 'Göller Yöresi karasal-Akdeniz geçişi · Yaz gündüz sıcak, gece serin',
                  flora: 'Lavanta (Temmuz), kekik, adaçayı, badem ve meyve çiçekleri',
                  bees: 'Anadolu Arısı, Karniyol',
                  honeys: 'Lavanta Balı (aromatik), Kekik & Yayla Çiçek Balı'
                },
                {
                  id: 'akdeniz-narenciye', x: 486, y: 316, label: 'Adana-Mersin-Antalya', honey: '🍊 Narenciye & Harnup', color: '#ea580c',
                  weather: 'Sıcak Akdeniz iklimi · Erken bahar (Şubat–Mart 18–24°C), Yaz çok sıcak',
                  flora: 'Portakal, limon, mandalina (Mart–Nisan), keçiboynuzu (harnup), okaliptüs',
                  bees: 'Akdeniz/Gökçeada/İtalyan Melezleri (erken yavru yapan hatlar)',
                  honeys: 'Narenciye Balı (açık renk, turunç aromalı), Harnup (Keçiboynuzu) Balı'
                },
                {
                  id: 'orta-karadeniz', x: 582, y: 98, label: 'Ordu-Giresun-Kastamonu', honey: '🌰 Kestane & Yayla', color: '#7c2d12',
                  weather: 'Yağışlı Karadeniz iklimi · Yüksek nem, yaylalarda serin yaz (16–24°C)',
                  flora: 'Kestane, orman gülü (komar), beyaz üçgül, yayla kır çiçekleri',
                  bees: 'Kafkas, Yığılca Ekotipi, Karadeniz Arısı',
                  honeys: 'Kestane Balı, Orman Çiçek Balı, Yayla Çiçek Balı'
                },
                {
                  id: 'dogu-karadeniz', x: 780, y: 80, label: 'Rize (Anzer)-Artvin', honey: '🏔️ Anzer & Kestane', color: '#6b21a8',
                  weather: 'Yüksek dağ & yağışlı iklim · 1800–2500m yaylalarda kısa ve serin yaz',
                  flora: 'Endemik Anzer kır çiçekleri, kafkas gülü, kestane, ıhlamur',
                  bees: 'Saf Kafkas Arısı (uzun dilli, soğuğa dayanıklı)',
                  honeys: 'Anzer Yayla Balı, Artvin Kestane Balı, Komar Balı'
                },
                {
                  id: 'ic-anadolu', x: 588, y: 190, label: 'Sivas-Erzincan-Konya', honey: '🌼 Geven & Bozkır', color: '#b45309',
                  weather: 'Karasal iklim · Kış sert, Yaz gündüz sıcak-kuru, gece serin',
                  flora: 'Geven, kekik, korunga, yonca, ayçiçeği (Konya)',
                  bees: 'Anadolu Arısı (kışa ve kuraklığa dayanıklı)',
                  honeys: 'Geven Balı, Süzme Bozkır Çiçek Balı, Karakovan Balı'
                },
                {
                  id: 'dogu-yayla', x: 794, y: 154, label: 'Erzurum-Kars-Ardahan', honey: '🌾 Yüksek Yayla & Kekik', color: '#0f766e',
                  weather: 'Sert karasal yüksek rakım (1700–2200m) · Kısa nektar sezonu (Haziran–Ağustos)',
                  flora: 'Korunga, yonca, kekik, geven, yüksek çayır çiçekleri',
                  bees: 'Ardahan/Kafkas Arısı (kış salkımı güçlü)',
                  honeys: 'Kars-Ardahan Yüksek Yayla Çiçek Balı, Karakovan Balı'
                },
                {
                  id: 'guneydogu-van', x: 856, y: 282, label: 'Van-Bitlis-Hakkari', honey: '🍯 Karakovan & Geven', color: '#854d0e',
                  weather: 'Yüksek dağ step iklimi · Kuru yazlar, soğuk kışlar',
                  flora: 'Geven, yabani kekik, nane, dağ sümbülü, çörek otu',
                  bees: 'Doğu Anadolu / Hakkari & Kafkas Melezleri',
                  honeys: 'Bitlis-Pervari-Hakkari Karakovan Balı, Geven Balı'
                }
              ];
              const resolveZoneIdForSettings = (st) => {
                const txt = `${(st && st.city) || ''} ${(st && st.district) || ''} ${(st && st.customLocationLabel) || ''}`.toLocaleLowerCase('tr-TR');
                const reg = (st && st.region) || '';
                if (/rize|artvin|trabzon|gümüşhane|bayburt/.test(txt)) return 'dogu-karadeniz';
                if (/ordu|giresun|kastamonu|sinop|samsun|bartın|zonguldak|karabük/.test(txt)) return 'orta-karadeniz';
                if (/bursa|yalova|sakarya|kocaeli|balıkesir|bilecik|düzce|bolu/.test(txt)) return 'marmara-kestane';
                if (/muğla|aydın|izmir|manisa|denizli/.test(txt) || reg === 'ege') return 'ege-cam';
                if (/isparta|burdur/.test(txt)) return 'isparta-lavanta';
                if (/adana|mersin|antalya|hatay|osmaniye/.test(txt) || reg === 'akdeniz') return 'akdeniz-narenciye';
                if (/erzurum|kars|ardahan|ağrı|ığdır/.test(txt)) return 'dogu-yayla';
                if (/van|bitlis|hakkari|muş|şırnak|siirt|batman|mardin|diyarbakır|şanlıurfa|gaziantep/.test(txt) || reg === 'guneydogu') return 'guneydogu-van';
                if (reg === 'ic_anadolu' || /ankara|konya|sivas|kayseri|erzincan|malatya|elazığ|eskişehir|afyon|nevşehir/.test(txt)) return 'ic-anadolu';
                if (reg === 'karadeniz') return 'orta-karadeniz';
                if (reg === 'dogu_anadolu') return 'dogu-yayla';
                return 'silivri-trakya';
              };
              const autoZoneId = resolveZoneIdForSettings(state.data && state.data.settings);
              const selZone = ZONES.find((z) => z.id === state.selectedFloraZoneId) || ZONES.find((z) => z.id === autoZoneId) || ZONES[0];
              state._lastFloraZones = ZONES;
              state._selFloraZone = selZone;
              return ZONES.map((z) => {
                const isSelZ = selZone && selZone.id === z.id;
                return `
                  <g class="map-pin-btn" data-flora-zone="${esc(z.id)}" transform="translate(${z.x},${z.y})">
                    <circle r="${isSelZ ? 8.5 : 6}" fill="${z.color}" stroke="#fff" stroke-width="${isSelZ ? 2.5 : 1.8}" />
                    <rect x="-71" y="7" width="142" height="29" rx="6" fill="${isSelZ ? z.color : '#ffffff'}" stroke="${z.color}" stroke-width="1.4" />
                    <text y="19" text-anchor="middle" font-size="9.2" font-weight="800" fill="${isSelZ ? '#fff' : '#111827'}">${z.label}</text>
                    <text y="31" text-anchor="middle" font-size="9.2" font-weight="800" fill="${isSelZ ? '#fef08a' : z.color}">${z.honey}</text>
                  </g>
                `;
              }).join('');
            })()}

            <!-- Kullanıcının Tıklanabilir Konaklama Noktaları -->
            ${locs.map((loc) => {
              const x = Math.round((Number(loc.mapX || 50) / 100) * 1040);
              const y = Math.round((Number(loc.mapY || 50) / 100) * 480);
              const isSel = activeLoc && loc.id === activeLoc.id;
              return `
                <g class="map-pin-btn" data-select-loc="${esc(loc.id)}" transform="translate(${x},${y})">
                  <circle r="${isSel ? 17 : 13}" fill="${isSel ? '#dc2626' : '#ea580c'}" stroke="#fff" stroke-width="2.5" />
                  <text y="4" text-anchor="middle" font-size="12" fill="#fff">📍</text>
                  <rect x="-64" y="-34" width="128" height="19" rx="6" fill="${isSel ? '#7c2d12' : 'rgba(255,255,255,0.95)'}" stroke="#7c2d12" stroke-width="1.1" />
                  <text y="-21" text-anchor="middle" font-size="10" font-weight="800" fill="${isSel ? '#fff' : '#7c2d12'}">${esc(loc.name.slice(0, 20))}</text>
                </g>
              `;
            }).join('')}
          </svg>
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:10px; align-items:center;">
          <span style="font-size:12px; font-weight:700; color:var(--text-muted);">Konaklama Noktaları:</span>
          ${locs.map((loc) => `
            <button type="button" class="btn btn-sm ${activeLoc && loc.id === activeLoc.id ? 'btn-primary' : ''}" data-select-loc="${esc(loc.id)}">
              📍 ${esc(loc.name)}
            </button>
          `).join('')}
        </div>

        ${state._selFloraZone ? `
          <div class="alert-box info" style="margin-top:12px; margin-bottom:0;">
            <h4>🗺️ Seçili Bölge Detayı: ${esc(state._selFloraZone.label)} — ${esc(state._selFloraZone.honey)}</h4>
            <p style="margin:4px 0 0; font-size:12.5px; line-height:1.5;">
              <strong>🌤️ Hava Koşulları:</strong> ${esc(state._selFloraZone.weather)}<br>
              <strong>🌸 Çiçek / Flora Türleri:</strong> ${esc(state._selFloraZone.flora)}<br>
              <strong>🐝 Uygun Arı Irkları:</strong> ${esc(state._selFloraZone.bees)}<br>
              <strong>🍯 Üretilen Bal Çeşitleri:</strong> ${esc(state._selFloraZone.honeys)}
            </p>
          </div>
        ` : ''}
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🍯 Türkiye Bal Çeşitleri & Bölgesel Üretim Atlası</h3>
          <span class="badge badge-amber">Doğrulanmış Flora Verileri</span>
        </div>
        <div class="grid-3">
          <div class="alert-box success" style="margin:0;">
            <h4>🌲 Çam Balı (Salgı Balı)</h4>
            <p><strong>Bölge:</strong> Muğla (Marmaris, Fethiye), Aydın, İzmir, Antalya.<br>Çam pamuklu koşnili (basra) salgısından üretilir; koyu renkli ve geç kristalize olur.</p>
          </div>
          <div class="alert-box" style="margin:0;">
            <h4>🌰 Kestane & Orman Gülü Balı</h4>
            <p><strong>Bölge:</strong> Artvin, Rize, Ordu, Giresun, Kastamonu, Zonguldak, Bursa, Yalova.<br>Haziran çiçeklenmesinde üretilir; koyu renkli, buruk aromalı ve yüksek antioksidanlıdır.</p>
          </div>
          <div class="alert-box" style="margin:0;">
            <h4>🌻 Ayçiçeği Balı</h4>
            <p><strong>Bölge:</strong> Edirne, Tekirdağ, Kırklareli (Trakya), Silivri, Konya, Aksaray, Tokat.<br>Parlak altın sarısı renkli, yumuşak tatlı ve hızlı kristalize olan tarımsal baldır.</p>
          </div>
          <div class="alert-box info" style="margin:0;">
            <h4>🏔️ Anzer & Yüksek Yayla Balı</h4>
            <p><strong>Bölge:</strong> Rize (İkizdere - Anzer Yaylası), Erzurum, Kars, Ardahan.<br>Endemik alpin kır çiçekleri, kekik ve korunga florasından elde edilir.</p>
          </div>
          <div class="alert-box" style="margin:0;">
            <h4>🌼 Geven & Karakovan Balı</h4>
            <p><strong>Bölge:</strong> Sivas, Erzincan, Kayseri, Van, Ağrı, Bitlis, Hakkâri.<br>Yüksek rakımlı bozkır ve yaylalarda geven çalısı ile kır çiçeklerinden üretilir.</p>
          </div>
          <div class="alert-box" style="margin:0;">
            <h4>🍊 Narenciye & 💜 Lavanta Balı</h4>
            <p><strong>Bölge:</strong> Adana, Mersin, Hatay, Antalya (Narenciye); Isparta-Kuyucak (Lavanta).<br>İlkbahar narenciye çiçekleri ve yaz lavanta tarlalarından üretilen aromatik ballardır.</p>
          </div>
        </div>
      </div>

      ${activeLoc ? `
        <div class="grid-2">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">📍 ${esc(activeLoc.name)}</h3>
                <span style="font-size:12.5px; color:var(--text-muted);">${esc(activeLoc.regionName)} · Baskın Flora: <strong>${esc(activeLoc.floraType)}</strong></span>
              </div>
              <div style="display:flex; gap:6px;">
                <span class="badge badge-amber">Ort. ${Number(activeLoc.avgYieldKgPerHive || 0)} kg/kovan</span>
                <button type="button" class="btn btn-sm btn-danger" data-del-loc="${esc(activeLoc.id)}">Sil</button>
              </div>
            </div>

            <div style="margin-bottom:14px;">
              <strong style="font-size:13px;">🌼 Bölge Çiçeklenme & Nektar Akımı Takvimi</strong>
              <div class="bloom-grid">
                ${K.MONTH_NAMES.map((mName, mIdx) => {
                  const isPeak = (activeLoc.peakMonths || []).includes(mIdx);
                  const isBloom = (activeLoc.bloomMonths || []).includes(mIdx);
                  return `<div class="bloom-cell ${isPeak ? 'peak' : isBloom ? 'active' : ''}">${esc(mName.slice(0, 3))}</div>`;
                }).join('')}
              </div>
              <div style="font-size:11px; color:var(--text-muted); margin-top:4px;">Turuncu = Pik Nektar Akımı · Sarı = Çiçeklenme Başlangıcı/Sonu</div>
            </div>

            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px; flex-wrap:wrap;">
                <strong style="font-size:13px;">📊 Geçmiş Yıllardaki Verimlilik</strong>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-sm btn-primary" id="btnFetchFloraYield">🌐 Gerçek Verilerle Güncelle</button>
                  <button type="button" class="btn btn-sm" id="btnAddLocYield">+ Yıl Verimi Ekle</button>
                </div>
              </div>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Yıl</th><th>Kovan Başı Verim</th><th>Gözlem Notu</th></tr></thead>
                  <tbody>
                    ${(activeLoc.yearlyYields || []).map((yy) => `
                      <tr>
                        <td><strong>${esc(yy.year)}</strong></td>
                        <td><span class="badge badge-green">${Number(yy.kgPerHive || 0)} kg/kovan</span></td>
                        <td style="font-size:12px;">${esc(yy.note || '—')}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">📝 Konaklama & Saha Notları</h3>
            </div>
            <div class="field">
              <label>Seçili Lokasyon Notları (${esc(activeLoc.name)})</label>
              <textarea id="locNotesTextarea" rows="8" placeholder="Konaklama izni, su kaynağı, çiftçi iletişimi, rüzgar yönü ve nektar notları...">${esc(activeLoc.notes || '')}</textarea>
            </div>
            <button type="button" class="btn btn-primary" id="btnSaveLocNotes">💾 Lokasyon Notunu Kaydet</button>
          </div>
        </div>
      ` : ''}
    `;
  }

  function renderSplitRecommenderAndLineage(state, helpers) {
    const hives = state.data.hives || [];
    const active = hives.filter((h) => h.status === 'Aktif');
    const candidates = active.map((h) => {
      const total = helpers.getHiveTotalFrames(h);
      const sealed = Number(h.sealedBroodFrames != null ? h.sealedBroodFrames : Math.round(Number(h.broodCount || 0) * 0.6));
      const brood = Number(h.broodCount || 0);
      const hasFlag = h.healthFlag === 'red' || h.healthFlag === 'orange';
      const ready = !hasFlag && total >= 9 && (brood >= 4 || sealed >= 3) && h.strength === 'Güçlü';
      let reason = '';
      if (hasFlag) reason = 'Sağlık bayrağı var (Bölmeye uygun değil!)';
      else if (ready) reason = `${total} arılı çıta, ${sealed} kapalı yavru ile bölmeye TAM HAZIR!`;
      else reason = `Şu an ${total} arılı çıta / ${sealed} kapalı yavru (Öneri: 9+ çıta ve 3+ kapalı yavru).`;
      return { hive: h, total, sealed, ready, reason };
    }).sort((a, b) => Number(b.ready) - Number(a.ready) || b.total - a.total);

    const lineage = state.data.lineageRecords || [];
    const renderTreeBranch = (parentId, depth = 0) => {
      const children = hives.filter((h) => h.parentHiveId === parentId);
      if (children.length === 0) return '';
      return `<div class="lineage-children">${children.map((ch) => {
        const rear = hives.find((r) => r.id === ch.rearingHiveId);
        const temp = Number(ch.temperamentScore || 2);
        const swm = Number(ch.swarmScore || 2);
        return `
          <div class="lineage-node">
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
              <div>
                <strong>${esc(ch.name)}</strong> (${esc(ch.race)} · Ana ${ch.queenYear})
                ${rear ? `<span class="badge badge-blue">Besleyen: ${esc(rear.name)}</span>` : ''}
              </div>
              <div style="display:flex; gap:6px;">
                <span class="badge ${temp >= 4 ? 'badge-red' : 'badge-green'}">Hırçınlık: ${temp}/5</span>
                <span class="badge ${swm >= 4 ? 'badge-red' : 'badge-amber'}">Oğul: ${swm}/5</span>
                <span class="badge badge-green">Verim: ${ch.yieldScore || 3}/5</span>
              </div>
            </div>
            ${ch.lineageNote ? `<div style="font-size:12px; color:var(--text-muted); margin-top:4px;">${esc(ch.lineageNote)}</div>` : ''}
            ${depth < 4 ? renderTreeBranch(ch.id, depth + 1) : ''}
          </div>
        `;
      }).join('')}</div>`;
    };
    const roots = hives.filter((h) => !h.parentHiveId || !hives.some((p) => p.id === h.parentHiveId));

    return `
      <div class="card card-soft" style="margin-bottom:18px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🤖 Bölme Kovan Önericisi (Muayene & Yavru Analizi)</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Kapalı yavru ve arı yoğunluğuna göre bölmeye hazır kovanlar otomatik sıralanır</span>
          </div>
        </div>
        <div class="grid-2" style="margin-bottom:0;">
          ${candidates.map((c) => `
            <div class="alert-box ${c.ready ? 'success' : c.hive.healthFlag !== 'none' && c.hive.healthFlag ? 'danger' : ''}" style="margin:0;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <h4>${c.ready ? '✅' : '⏳'} ${esc(c.hive.name)}</h4>
                <span class="badge ${c.ready ? 'badge-green' : 'badge-gray'}">${c.total} Çıta · ${c.sealed} Kapalı Yavru</span>
              </div>
              <p>${esc(c.reason)}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🧬 Koloni Soy Ağacı (Soyağacı / Lineage) & Kalıtsal Mizaç Takibi</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">"X kovandan alınan ana memesi/larvasıyla Y kovanda üretildi" zinciri ve hırçınlık/oğul eğilimi kökeni</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btnAddLineageModal">+ Soy Kaydı Ekle</button>
        </div>
        ${roots.map((r) => `
          <div class="lineage-node" style="border-color:var(--accent);">
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
              <div><strong>🌳 ${esc(r.name)}</strong> (Kurucu Hat · ${esc(r.race)} · Ana ${r.queenYear})</div>
              <div style="display:flex; gap:6px;">
                <span class="badge ${Number(r.temperamentScore || 2) >= 4 ? 'badge-red' : 'badge-green'}">Hırçınlık: ${r.temperamentScore || 2}/5</span>
                <span class="badge ${Number(r.swarmScore || 2) >= 4 ? 'badge-red' : 'badge-amber'}">Oğul: ${r.swarmScore || 2}/5</span>
                <span class="badge badge-green">Verim: ${r.yieldScore || 4}/5</span>
              </div>
            </div>
            ${renderTreeBranch(r.id, 1)}
          </div>
        `).join('')}

        ${lineage.length > 0 ? `
          <div class="table-wrap" style="margin-top:12px;">
            <table>
              <thead><tr><th>Tarih</th><th>Ana Kaynağı (Larva/Meme)</th><th>Üreten / Besleyen</th><th>Hedef Kovan</th><th>Yöntem & Not</th></tr></thead>
              <tbody>
                ${lineage.map((lr) => {
                  const sH = hives.find((x) => x.id === lr.sourceHiveId);
                  const rH = hives.find((x) => x.id === lr.rearingHiveId);
                  const tH = hives.find((x) => x.id === lr.targetHiveId);
                  return `<tr><td>${formatTr(lr.date)}</td><td><strong>${esc(sH ? sH.name : lr.sourceHiveId)}</strong></td><td>${esc(rH ? rH.name : (lr.rearingHiveId || '—'))}</td><td><strong>${esc(tH ? tH.name : lr.targetHiveId)}</strong></td><td>${esc(lr.method)} ${lr.note ? '— ' + esc(lr.note) : ''}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderSettingsTab(state, helpers) {
    const activeSet = (state.subTabs && state.subTabs.settings) || 'general';
    const s = state.data.settings;
    const K = window.BEEKEEPING_KNOWLEDGE;
    const M = window.APIARY_MUSIC;
    const mob = state.mobileInfo || { ok: false, primaryUrl: '', ips: [], port: 47820 };
    const basePairUrl = (mob.primaryUrl || `http://localhost:${mob.port || 47820}`).replace(/\/+$/, '');
    const qrToken = s.qrToken || '';
    const pairUrl = qrToken ? `${basePairUrl}/?t=${encodeURIComponent(qrToken)}` : basePairUrl;
    const pairQrSvg = window.APIARY_QR ? window.APIARY_QR.toSvg(pairUrl, { size: 170 }) : '';

    const fonts = [
      { id: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif', name: 'Segoe UI (Modern Varsayılan)' },
      { id: 'Arial, Helvetica, sans-serif', name: 'Arial (Klasik Net)' },
      { id: 'Verdana, Geneva, sans-serif', name: 'Verdana (Geniş Okunaklı)' },
      { id: 'Tahoma, Geneva, sans-serif', name: 'Tahoma' },
      { id: 'Georgia, "Times New Roman", serif', name: 'Georgia (Kitap / Klasik)' },
      { id: '"Trebuchet MS", sans-serif', name: 'Trebuchet MS' },
      { id: '"Courier New", monospace', name: 'Monospace (Teknik)' }
    ];

    return `
      <div class="sub-tabs" role="tablist">
        ${[
          { id: 'general', label: '⚙️ Genel & Arılık' },
          { id: 'theme', label: '🎨 Tema & Arka Plan' },
          { id: 'font', label: '🔤 Yazı & Logo' },
          { id: 'sound', label: '🎵 Ses & Müzik' }
        ].map((tb) => `<button type="button" role="tab" class="sub-tab ${tb.id === activeSet ? 'active' : ''}" data-subtab-group="settings" data-subtab="${tb.id}">${tb.label}</button>`).join('')}
      </div>

      <div class="sub-tab-panel ${activeSet === 'general' ? 'active' : ''}" data-subtab-panel-group="settings" data-subtab-panel="general">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">📍 Arılık Bilgileri, Bölge & Veri Yedekleme</h3>
          <span class="badge badge-gray">Sürüm ${esc(state.appInfo.version)}</span>
        </div>
        <div class="form-grid">
          <div class="field"><label>Arılık Adı</label><input type="text" id="setApiaryName" value="${esc(s.apiaryName)}" /></div>
          <div class="field"><label>Çıta Kapasitesi</label><input type="number" id="setCapacity" min="8" max="12" value="${Number(s.hiveFrameCapacity || 10)}" /></div>
          <div class="field"><label>Muayene Hatırlatma (Gün)</label><input type="number" id="setIntervalDays" min="3" max="45" value="${Number(s.inspectionIntervalDays || 10)}" /></div>
          <div class="field">
            <label>Kapanışta Otomatik Yedekleme</label>
            <select id="setAutoBackupEnabled">
              <option value="true" ${s.autoBackupEnabled !== false ? 'selected' : ''}>Açık (Son 10 yedeği saklar)</option>
              <option value="false" ${s.autoBackupEnabled === false ? 'selected' : ''}>Kapalı</option>
            </select>
          </div>
          <div class="field" style="grid-column:1 / -1;">
            <label>🤖 Ücretsiz Yapay Zeka Foto Analiz Anahtarı (Gemini API Key)</label>
            <input type="password" id="setGeminiApiKey" value="${esc(s.geminiApiKey || '')}" placeholder="Yerleşik anahtar aktif (Değiştirmek isterseniz yeni AIza... / AQ... kodunu yazın)" />
            <div style="font-size:11.5px; opacity:0.9; margin-top:4px; color:#15803d; font-weight:600;">
              ${s.geminiApiKey ? '✅ Özel API anahtarınız aktif.' : '✅ Yerleşik Gemini Yapay Zeka anahtarı aktif! Ekstra kod girmeden hem masaüstü hem telefon uygulamasında çalışır.'}
            </div>
          </div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:10px;">
          <button class="btn btn-primary" id="btnSaveSettings">💾 Tüm Ayarları Kaydet</button>
          <button class="btn btn-green" id="btnExportBackup">💾 Yedek İndir (.json)</button>
          <button class="btn" id="btnImportBackup">📂 Yedekten Geri Yükle</button>
          <button class="btn" id="btnRunAutoBackupNow">🛡️ Şimdi Otomatik Yedek Al</button>
          <button class="btn" id="btnOpenBackupFolder">📁 Yedek Klasörünü Aç</button>
          <button class="btn btn-danger" id="btnResetDefaults">🔄 Varsayılanlara Sıfırla</button>
        </div>
        ${state.appInfo.dataPath ? `<p style="font-size:12px; color:var(--text-muted); margin-top:12px;">Veri dosyası: <code>${esc(state.appInfo.dataPath)}</code></p>` : ''}
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🌅 Gündüz / Akşamüstü / Gece Döngüsü & Hız Kontrolleri</h3>
          <span class="badge badge-amber">Canlı Saat: ${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>Gündüz / Akşam / Gece Döngüsü</label>
            <select id="setDayNightEnabled">
              <option value="true" ${s.dayNightCycleEnabled !== false ? 'selected' : ''}>Açık (Otomatik Gün Döngüsü)</option>
              <option value="false" ${s.dayNightCycleEnabled === false ? 'selected' : ''}>Kapalı</option>
            </select>
          </div>
          <div class="field">
            <label>Mod Seçimi / Önizleme</label>
            <select id="setDayNightOverride">
              <option value="auto" ${(s.dayNightOverride || 'auto') === 'auto' ? 'selected' : ''}>🕒 Saate Göre Otomatik</option>
              <option value="day" ${s.dayNightOverride === 'day' ? 'selected' : ''}>☀️ Gündüz Modu</option>
              <option value="sunset" ${s.dayNightOverride === 'sunset' ? 'selected' : ''}>🌅 Akşamüstü</option>
              <option value="night" ${s.dayNightOverride === 'night' ? 'selected' : ''}>🌙 Gece Modu</option>
            </select>
          </div>
          <div class="field">
            <label>Gündüz Başlangıcı</label>
            <input type="time" id="setDayStart" value="${esc(s.dayStartHour || '08:00')}" />
          </div>
          <div class="field">
            <label>Akşamüstü (Gün Batımı) Başlangıcı</label>
            <input type="time" id="setSunsetStart" value="${esc(s.sunsetStartHour || '16:00')}" />
          </div>
          <div class="field">
            <label>Gece Modu Başlangıcı</label>
            <input type="time" id="setNightStart" value="${esc(s.nightStartHour || '19:00')}" />
          </div>
          <div class="field">
            <label>Gece Cırcır Böceği Sesi</label>
            <select id="setNightCrickets">
              <option value="true" ${s.nightCricketsSound !== false ? 'selected' : ''}>Açık (Gece Modunda Çalar)</option>
              <option value="false" ${s.nightCricketsSound === false ? 'selected' : ''}>Kapalı</option>
            </select>
          </div>
          <div class="field">
            <label>Alt Yazı (Haber Bandı) Hızı: <strong id="setTickerSpeedVal">${Number(s.tickerSpeedSec || 78)} sn</strong></label>
            <input type="range" id="setTickerSpeedRange" min="30" max="150" step="4" value="${Number(s.tickerSpeedSec || 78)}" />
          </div>
          <div class="field">
            <label>Arı & Doğa Hareket Hızı: <strong id="setBeeSpeedVal">${Number(s.beeSpeedMultiplier || 1).toFixed(1)}x</strong></label>
            <input type="range" id="setBeeSpeedRange" min="0.4" max="2.2" step="0.1" value="${Number(s.beeSpeedMultiplier || 1)}" />
          </div>
        </div>
      </div>

      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📱 Telefon Uygulaması (iPhone PWA) & Çevrimdışı/Çevrimiçi Senkronizasyon</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">iPhone Safari ile QR kodu okutup "Ana Ekrana Ekle" diyerek sahada internetsiz kullanabilirsiniz</span>
          </div>
          <span class="badge ${mob.ok ? 'badge-green' : 'badge-amber'}">${mob.ok ? '🟢 Yerel Sunucu Aktif' : '⚪ Sunucu Kapalı'}</span>
        </div>
        <div style="display:flex; gap:18px; flex-wrap:wrap; align-items:center;">
          <div style="background:#fff; padding:10px; border-radius:12px; border:1px solid var(--border);">
            ${pairQrSvg}
          </div>
          <div style="flex:1; min-width:260px;">
            <p style="margin:0 0 8px;"><strong>iPhone / Mobil Bağlantı Adresi:</strong> <code>${esc(pairUrl)}</code> ${qrToken ? `<span class="badge badge-gray" style="margin-left:6px;">QR Anahtarı: ${esc(qrToken)}</span>` : ''}</p>
            <ol class="clean-list" style="font-size:12.5px; margin-bottom:10px;">
              <li>iPhone'unuzun bilgisayar ile aynı Wi-Fi ağında olduğundan emin olun.</li>
              <li>iPhone Kamerası ile soldaki QR kodu okutun ve <strong>Safari</strong>'de açın.</li>
              <li>Safari'de <strong>Paylaş → Ana Ekrana Ekle</strong> seçin. Artık çevrimdışı da çalışır!</li>
            </ol>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-primary" id="btnShowBatchQrSheet">🏷️ Tüm Kovanların QR Etiketlerini Yazdır</button>
              <button type="button" class="btn btn-sm" id="btnRefreshQrCodes" title="Bu bilgisayara özel QR kodlarını yenile">🔄 QR Yenile</button>
            </div>
          </div>
        </div>
        <div class="form-grid" style="margin-top:12px;">
          <div class="field">
            <label>Bulut Senkronizasyon URL (JSONBin / Supabase / Özel Uç Nokta)</label>
            <input type="url" id="setCloudSyncUrl" value="${esc(s.cloudSyncUrl || '')}" placeholder="https://..." />
          </div>
          <div class="field">
            <label>Bulut API Anahtarı / Bearer Token (İsteğe Bağlı)</label>
            <input type="password" id="setCloudSyncApiKey" value="${esc(s.cloudSyncApiKey || '')}" placeholder="X-Master-Key veya API Key..." />
          </div>
          <div class="field">
            <label>Otomatik Bulut Eşitleme</label>
            <select id="setCloudAutoSync">
              <option value="false" ${!s.cloudAutoSync ? 'selected' : ''}>Manuel (Butonla Eşitle)</option>
              <option value="true" ${s.cloudAutoSync ? 'selected' : ''}>Açık (Açılışta & Değişiklikte Otomatik)</option>
            </select>
          </div>
          <div class="field" style="justify-content:flex-end;">
            <div style="display:flex; gap:8px;">
              <button type="button" class="btn btn-sm" id="btnCloudPush">☁️ Buluta Gönder</button>
              <button type="button" class="btn btn-sm" id="btnCloudPull">⬇️ Buluttan Al</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🔄 Sürüm & Otomatik Güncelleme (GitHub)</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Yeni sürüm yayınlandığında eski kayıtlarınız silinmeden otomatik indirilir ve kurulur</span>
          </div>
          <span class="badge badge-amber">Sürüm ${esc(state.appInfo.version)}</span>
        </div>
        <p id="updaterStatusText" style="margin:0 0 10px; font-size:13px;">
          ${esc((state.updateStatus && state.updateStatus.text) || 'GitHub deposu bağlı: gulay24414-sys/aricilik-asistanim')}
        </p>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-primary" id="btnCheckUpdates">🔄 Güncellemeleri Denetle</button>
          ${state.updateStatus && state.updateStatus.state === 'downloaded' ? '<button type="button" class="btn btn-sm btn-green" id="btnInstallUpdate">⚡ Yeniden Başlat ve Güncelle</button>' : ''}
        </div>
      </div>

      <div class="card" style="margin-top:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">☁️ Bulut Senkronizasyonu (Supabase) & HTTPS Telefon Uygulaması</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Bilgisayar kapalıyken bile telefonun eşitlenmesi ve gerçek HTTPS bildirimleri için</span>
          </div>
          <span class="badge ${s.supabaseUrl && s.supabaseAnonKey && s.cloudSyncCode ? 'badge-green' : 'badge-gray'}">
            ${s.supabaseUrl && s.supabaseAnonKey && s.cloudSyncCode ? '☁️ Bulut Aktif' : 'Yerel Ağ Modu'}
          </span>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>Supabase Project URL</label>
            <input type="url" id="setSupabaseUrl" value="${esc(s.supabaseUrl || '')}" placeholder="https://xxxxxx.supabase.co" />
          </div>
          <div class="field">
            <label>Supabase Anon Public Key</label>
            <input type="password" id="setSupabaseAnonKey" value="${esc(s.supabaseAnonKey || '')}" placeholder="eyJhbGciOi..." />
          </div>
          <div class="field">
            <label>Arılık Eşitleme Kodu (Benzersiz)</label>
            <input type="text" id="setCloudSyncCode" value="${esc(s.cloudSyncCode || s.qrToken || '')}" placeholder="ör: arilik-ezgi-2026" />
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
          <button type="button" class="btn btn-sm btn-primary" id="btnSaveCloudSync">💾 Bulutu Kaydet & Test Et</button>
          <button type="button" class="btn btn-sm" id="btnPushCloudNow">⬆️ Buluta Gönder</button>
          <button type="button" class="btn btn-sm" id="btnPullCloudNow">⬇️ Buluttan Çek</button>
          <button type="button" class="btn btn-sm btn-green" id="btnShowCloudQr">📱 HTTPS Telefon Linki & QR</button>
          <button type="button" class="btn btn-sm" id="btnCopySupabaseSql">📋 Tablo SQL Kopyala</button>
        </div>
        <p style="font-size:11.5px; color:var(--text-muted); margin:10px 0 0;">
          HTTPS Telefon Adresi: <code>https://gulay24414-sys.github.io/aricilik-asistanim/</code>
        </p>
      </div>
      </div>

      <div class="sub-tab-panel ${activeSet === 'theme' ? 'active' : ''}" data-subtab-panel-group="settings" data-subtab-panel="theme">
      <div style="margin-bottom:16px;">
        ${window.APIARY_FEATURES.renderAppearanceControlsHtml(s, helpers.THEMES, helpers.ACCENT_OPTIONS, 'set', 'theme')}
      </div>
      </div>

      <div class="sub-tab-panel ${activeSet === 'font' ? 'active' : ''}" data-subtab-panel-group="settings" data-subtab-panel="font">
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🔤 Yazı Boyutu & Renk Ayarları</h3>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>Yazı Boyutu: <strong id="setFontSizeVal">${Number(s.fontSize || 14)} px</strong></label>
            <input type="range" id="setFontSizeRange" min="12" max="20" step="1" value="${Number(s.fontSize || 14)}" />
          </div>
          <div class="field">
            <label>Genel Yazı Rengi (Özel Seçim veya Tema Varsayılanı)</label>
            <div style="display:flex; gap:8px; align-items:center;">
              <input type="color" id="setFontColorPicker" value="${esc(s.fontColor || '#2a1808')}" style="width:52px; height:36px; padding:2px;" />
              <button type="button" class="btn btn-sm" id="btnResetFontColor">Tema Varsayılanı</button>
            </div>
          </div>
          <div class="field">
            <label>Uyarı & Dikkat Yazı Rengi</label>
            <div style="display:flex; gap:8px; align-items:center;">
              <input type="color" id="setAlertColorPicker" value="${esc(s.alertColor || '#2a1808')}" style="width:52px; height:36px; padding:2px;" />
              <button type="button" class="btn btn-sm" id="btnResetAlertColor">Varsayılana Dön</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🔤 Yazı Karakteri, Kalınlık, Yazı Rengi & Logo / İkon Seçimi</h3>
        </div>
        ${window.APIARY_FEATURES.renderAppearanceControlsHtml(s, helpers.THEMES, helpers.ACCENT_OPTIONS, 'set', 'font')}
      </div>
      </div>

      <div class="sub-tab-panel ${activeSet === 'sound' ? 'active' : ''}" data-subtab-panel-group="settings" data-subtab-panel="sound">
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🎵 Doğa İle Uyumlu Gerçekçi Müzik Seçenekleri</h3>
        </div>
        <div class="form-grid" style="margin-bottom:0;">
          <div class="field">
            <label>Müzik Kontrolleri</label>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm" id="btnSetMusicPrev" title="Önceki">⏮️ Önceki</button>
              <button type="button" class="btn btn-sm ${s.musicEnabled ? 'btn-green' : 'btn-primary'}" id="btnSetMusicToggle">
                ${s.musicEnabled ? '🔊 Çalıyor' : '▶️ Başlat'}
              </button>
              <button type="button" class="btn btn-sm" id="btnSetMusicStop" title="Durdur">⏹️ Durdur</button>
              <button type="button" class="btn btn-sm" id="btnSetMusicNext" title="Sonraki">⏭️ Sonraki</button>
            </div>
          </div>
          <div class="field">
            <label>Müzik Seçimi (${(M.getAllTracks ? M.getAllTracks() : M.TRACKS).length} Parça)</label>
            <select id="setMusicTrackSelect">
              ${(M.getAllTracks ? M.getAllTracks() : M.TRACKS).map((tr) => `<option value="${esc(tr.id)}" ${(s.musicTrack || 'classical-canon') === tr.id ? 'selected' : ''}>${esc(tr.name)}${tr.desc ? ' — ' + esc(tr.desc) : ''}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Ses Seviyesi: <strong id="setMusicVolVal">%${Math.round((s.musicVolume != null ? Number(s.musicVolume) : 0.35) * 100)}</strong></label>
            <input type="range" id="setMusicVolRange" min="0" max="100" value="${Math.round((s.musicVolume != null ? Number(s.musicVolume) : 0.35) * 100)}" />
          </div>
          <div class="field">
            <label>Kendi MP3 / Müzik Dosyalarım (${(s.customMusicFiles || []).length} özel dosya)</label>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-primary" id="btnPickCustomMusic">📂 Bilgisayardan MP3 Seç</button>
              ${(s.customMusicFiles || []).length > 0 ? '<button type="button" class="btn btn-sm btn-danger" id="btnClearCustomMusic">Listeyi Temizle</button>' : ''}
            </div>
          </div>
        </div>
      </div>
      </div>
    `;
  }

  function getCalendarDayMarkers(data, year, monthIdx, getMonthlyPlanFn, getAdjustedPlanIndexFn) {
    const map = {};
    const addMarker = (iso, marker) => {
      if (!iso) return;
      if (!map[iso]) map[iso] = [];
      map[iso].push(marker);
    };
    const toIso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
    const adjIdx = typeof getAdjustedPlanIndexFn === 'function' ? getAdjustedPlanIndexFn(monthIdx) : monthIdx;
    const plan = typeof getMonthlyPlanFn === 'function' ? getMonthlyPlanFn(monthIdx) : null;

    const FL = (typeof window !== 'undefined' && window.ARICILIK_FLORA) || null;
    const calSettings = (data && data.settings) || {};
    const calLocName = calSettings.customLocationLabel || [calSettings.district, calSettings.city].filter(Boolean).join(', ') || 'Bölgeniz';
    const monthFlora = FL && typeof FL.getMonthFloraItems === 'function' ? FL.getMonthFloraItems(calSettings, monthIdx + 1) : { items: [] };
    const monthFloraNames = (monthFlora.items || []).map((f) => f.name).join(', ');
    const highNectarFlow = (monthFlora.items || []).find((f) => /yüksek/i.test(String(f.nectar || '')));

    // 1. Mevsimsel Beslenme Aralığı, Başlangıç, Kesilme, Ana Arı ve Yavrulama Dönemleri (12 Ay Tam Kapsam)
    if (adjIdx === 0) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', short: 'Kış Keki Kontrol', title: 'Ocak: Katı Kış Keki / Fondan Kontrolü (Sıvı Şurup Verilmez)', detail: 'Kış salkımında sıvı şurup verilmez; yalnızca stoğu azalan kovanlara üstten katı arı keki/fondan konur.' });
      addMarker(toIso(year, monthIdx, 15), { kind: 'feed', icon: '🍰', short: 'Acil Kek Takviye', title: 'Ocak Ortası Acil Besin Kontrolü', detail: 'Kovan ağırlığı hafifse açlık riskine karşı katı kek takviyesi yapılır.' });
    } else if (adjIdx === 1) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', short: 'Kış Keki Devam', title: 'Şubat: Katı Kış Keki Devam (Sıvı Şurup Yasak)', detail: 'Yavrulama başladığı için tüketim artar; hava soğukken yalnızca katı kek verilir.' });
      addMarker(toIso(year, monthIdx, 15), { kind: 'feed', icon: '🌾', short: 'Polenli Kek Başla', title: 'Şubat Ortası: Polenli Kek Başlangıcı', detail: 'Ilıman günlerde yavru gelişimini desteklemek için polenli/proteinli kek başlanabilir.' });
      addMarker(toIso(year, monthIdx, 28), { kind: 'stop', icon: '🍰', short: 'Kış Keki Bitiş', title: 'Kış Keki Dönemi Sonu — Şuruba Geçiş Hazırlığı', detail: 'Havalar 12°C üzerine çıktığında Mart başında 1:1 şuruba geçilir.' });
    } else if (adjIdx === 2) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍯', short: '1:1 Şurup Başla', title: 'İlkbahar 1:1 Teşvik Beslemesi Başlangıcı', detail: 'Hava 12°C üzerindeyse akşamüstü 1:1 şeker şurubu ile teşvik beslemesine başlanır.' });
      addMarker(toIso(year, monthIdx, 10), { kind: 'feed', icon: '🌾', short: 'Polen/Kek Destek', title: 'Polenli Kek Desteği', detail: 'Doğadan polen gelişi yetersizse proteinli kek ile yavru alanı desteklenir.' });
      for (let d = 5; d <= daysInMonth; d += 7) {
        addMarker(toIso(year, monthIdx, d), { kind: 'feed', icon: '🍯', short: '1:1 Şurup Günü', title: 'İlkbahar Teşvik Beslemesi (1:1 Şurup)', detail: 'Haftalık 1:1 teşvik şurubu kontrol günü.' });
      }
    } else if (adjIdx === 3) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍯', short: 'Son 1:1 Teşvik', title: `Nisan Başı (${calLocName}): 1:1 Teşvik Beslemesi`, detail: monthFloraNames ? `${calLocName} florası (${monthFloraNames}) açmadan önce yalnızca zayıf kolonilere hafif teşvik verilir.` : 'Yalnızca zayıf kolonilere hafif teşvik verilir.' });
      if (highNectarFlow && highNectarFlow.start) {
        const stopDay = Math.min(daysInMonth, Math.max(1, Number(String(highNectarFlow.start).split('-')[1] || 12)));
        addMarker(toIso(year, monthIdx, stopDay), { kind: 'stop', icon: '⛔', short: `${highNectarFlow.name} — Şurubu Kes!`, title: `${calLocName}: ${highNectarFlow.name} Başlangıcı — Şurubu Kes!`, detail: `${calLocName} bölgesinde ${highNectarFlow.name} açtığı için şeker şurubu kesinlikle kesilir; bala şurup karışmaz.` });
      }
    } else if (adjIdx === 4) {
      const mLabel = monthFloraNames || 'İlkbahar Florası';
      addMarker(toIso(year, monthIdx, 1), { kind: 'stop', icon: '🌼', short: `${(monthFlora.items[0] && monthFlora.items[0].name) || 'Flora'} (Şurup Yok)`, title: `Mayıs (${calLocName}): ${mLabel} — Şurup Verilmez`, detail: `${calLocName} için doğal nektar akımı (${mLabel}) sürdüğü için şurup beslemesi kapalıdır; kat ve oğul kontrolü yapılır.` });
      addMarker(toIso(year, monthIdx, 15), { kind: 'stop', icon: '⛔', short: 'Besleme Kapalı', title: 'Mayıs Ortası — Doğal Nektar Dönemi', detail: 'Şeker şurubu verilmez.' });
    } else if (adjIdx === 5 || adjIdx === 6) {
      const mLabel = monthFloraNames || 'Ana Bal Akımı';
      addMarker(toIso(year, monthIdx, 1), { kind: 'stop', icon: '⛔', short: 'Şurup Yasak', title: `${calLocName}: ${mLabel} — Tüm Besleme Kesildi`, detail: `Saf bal kalitesi için (${mLabel}) şeker şurubu ve kek kesinlikle verilmez.` });
      addMarker(toIso(year, monthIdx, 15), { kind: 'stop', icon: '⛔', short: 'Besleme Yapılmaz', title: 'Bal Akımı Ortası (Besleme Kapalı)', detail: 'Doğal nektar akımı devam etmektedir.' });
    } else if (adjIdx === 7) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'stop', icon: '⛔', short: 'Hasat (Şurup Yok)', title: 'Ağustos Hasat Dönemi — Şurup Verilmez', detail: 'Bal sağımı tamamlanana kadar besleme yapılmaz.' });
      addMarker(toIso(year, monthIdx, 18), { kind: 'feed', icon: '🍯', short: 'Hasat Sonu 1:1 Başla', title: 'Hasat Sonrası 1:1 Teşvik Beslemesi Başlangıcı', detail: 'Sağım bittiyse kış arısı yetiştirmek için akşamüstü hafif 1:1 şurup başlanabilir.' });
      addMarker(toIso(year, monthIdx, 25), { kind: 'feed', icon: '🍯', short: '1:1 Teşvik Günü', title: 'Sonbahar Yavru Teşvik Beslemesi (1:1)', detail: 'Ana arının sonbahar yavrusu atmasını destekler.' });
    } else if (adjIdx === 8) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍯', short: '2:1 Şurup Başla', title: 'Sonbahar Kışlık Stok Beslemesi Başlangıcı (2:1)', detail: 'Hasat ve Varroa sonrası koyu (2:1) şurup ile kış stoğu doldurulmaya başlanır.' });
      for (let d = 4; d <= daysInMonth; d += 6) {
        addMarker(toIso(year, monthIdx, d), { kind: 'feed', icon: '🍯', short: '2:1 Stok Şurubu', title: 'Sonbahar Stok Beslemesi Aralığı (2:1)', detail: 'Kış stoğu tamamlama günü.' });
      }
    } else if (adjIdx === 9) {
      for (let d = 4; d <= 22; d += 6) {
        addMarker(toIso(year, monthIdx, d), { kind: 'feed', icon: '🍯', short: '2:1 Son Stoklar', title: 'Ekim: 2:1 Kışlık Stok Tamamlama', detail: 'Soğuklar bastırmadan kışlık bal stoğu tamamlanır.' });
      }
      addMarker(toIso(year, monthIdx, 25), { kind: 'stop', icon: '⛔', short: 'Sıvı Şurubu Kes!', title: 'Sıvı Şurup Beslemesini Kesme Tarihi (Bitiş)', detail: 'Hava soğumadan tüm sıvı şurup kesilir; rutubet ve ishal önlenir.' });
      addMarker(toIso(year, monthIdx, 28), { kind: 'feed', icon: '🍰', short: 'Kış Keki Hazırlık', title: 'Katı Kış Kekine Geçiş', detail: 'Sıvı şurup bittikten sonra gerekirse sadece katı kek kullanılır.' });
    } else if (adjIdx === 10) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', short: 'Katı Kek (Sıvı Yok)', title: 'Kasım: Sadece Katı Kış Keki (Sıvı Şurup Yasak)', detail: 'Sıvı şurup tamamen kapalıdır; stoğu eksik kovana sadece katı kek/fondan konur.' });
      addMarker(toIso(year, monthIdx, 15), { kind: 'stop', icon: '❄️', short: 'Kışlık Stok Kontrol', title: 'Kış Salkımı Öncesi Son Stok Kontrolü', detail: 'Kovan ağırlığı elle yoklanır.' });
    } else if (adjIdx === 11) {
      addMarker(toIso(year, monthIdx, 1), { kind: 'feed', icon: '🍰', short: 'Acil Kış Keki', title: 'Aralık: Sadece Acil Durumda Katı Kek', detail: 'Sıvı besleme kesinlikle yapılmaz; kovan gereksiz açılmaz.' });
      addMarker(toIso(year, monthIdx, 20), { kind: 'stop', icon: '❄️', short: 'Kış Salkımı', title: 'Tam Kış Salkımı Dönemi', detail: 'Sadece dışarıdan ses/giriş deliği kontrolü yapılır.' });
    }

    if (adjIdx >= 3 && adjIdx <= 5) {
      addMarker(toIso(year, monthIdx, 10), { kind: 'queen', icon: '👑', short: 'Ana Arı Dönemi', title: 'Doğal Ana Arı Çıkma & Oğul Dönemi', detail: 'Koloni güçlenmesine bağlı ana memesi, bölme ve genç ana çiftleşme uçuşu dönemi.' });
    }
    if (adjIdx >= 1 && adjIdx <= 8) {
      addMarker(toIso(year, monthIdx, 2), { kind: 'brood', icon: '🥚', short: 'Yavrulama', title: adjIdx >= 2 && adjIdx <= 5 ? 'Yoğun Yavrulama Dönemi' : 'Aktif Yavrulama Dönemi', detail: plan ? plan.summary : 'Kuluçka gelişimi aktif; yavru alanı ve polen stoğu takip edilmelidir.' });
    }

    // 1B. Seçili konuma özel çiçeklenme başlangıç & nektar kesim tarihleri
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
        if (existing.some((m) => m.short && m.short.includes(fl.name))) return;
        addMarker(fIso, {
          kind: isHigh ? 'stop' : 'feed',
          icon: isHigh ? '⛔' : (fl.icon || '🌸'),
          short: `${fl.name}${isHigh ? ' — Şurubu Kes!' : ' Açılışı'}`,
          title: `${calLocName} — ${fl.name} Açılışı${isHigh ? ' (Şurubu Kes!)' : ''}`,
          detail: `${fl.note || `${fl.name} çiçeklenmesi başlıyor.`} (Nektar: ${fl.nectar || 'Orta'}, Polen: ${fl.pollen || 'Orta'})`
        });
      });
    }

    // 2. Kayıtlı Beslemeler & Sonraki Besleme Günü
    (data.feedings || []).forEach((f) => {
      if (!f.date) return;
      addMarker(f.date, { kind: 'feed', icon: '🍯', short: 'Besleme', title: `Besleme Yapıldı (${f.type || ''})`, detail: `${f.amount || ''} ${f.seasonPurpose || ''}` });
      addMarker(addDaysIso(f.date, 7), { kind: 'feed', icon: '🔔', short: 'Sonraki Besleme', title: 'Önerilen Sonraki Besleme Günü', detail: `${formatTr(f.date)} tarihli beslemenin +7 gün sonrası.` });
    });

    // 3. Kayıtlı Ana Arı Olayları (3-5-8 Kuralı)
    (data.queenEvents || []).forEach((qe) => {
      if (!qe.date) return;
      const hive = (data.hives || []).find((h) => h.id === qe.hiveId);
      const hName = hive ? hive.name : 'Kovan';
      addMarker(qe.date, { kind: 'queen', icon: '👑', short: 'Ana Olayı', title: `${hName}: ${qe.eventType}`, detail: qe.note || '' });
      if (qe.eventType === 'queen_cell') {
        addMarker(addDaysIso(qe.date, 6), { kind: 'queen', icon: '👑', short: 'Ana Çıkışı', title: `${hName}: Ana Arı Çıkış Dönemi`, detail: 'Ana memesinden genç ana arının çıkması beklenir.' });
        addMarker(addDaysIso(qe.date, 18), { kind: 'queen', icon: '👑', short: 'Yumurtlama', title: `${hName}: Çiftleşme & Yumurtlama Kontrolü`, detail: 'Genç ana arının yumurtaya başlamış olması gerekir.' });
      } else if (qe.eventType === 'split') {
        addMarker(addDaysIso(qe.date, 11), { kind: 'queen', icon: '👑', short: 'Ana Çıkışı', title: `${hName}: Bölme Ana Arı Çıkışı`, detail: 'Bölmeden çıkan genç ana arının gözden geçirilmesi önerilir.' });
        addMarker(addDaysIso(qe.date, 22), { kind: 'queen', icon: '👑', short: 'Yumurtlama', title: `${hName}: Bölme Yumurtlama Kontrolü`, detail: 'Günlük yumurta kontrolü yapın.' });
      } else if (qe.eventType === 'fresh_egg') {
        addMarker(addDaysIso(qe.date, 16), { kind: 'queen', icon: '👑', short: 'Ana Çıkışı', title: `${hName}: Ana Arı Çıkış Günü`, detail: '3+5+8 kuralına göre yumurtadan 16. gün ana arı çıkar.' });
        addMarker(addDaysIso(qe.date, 21), { kind: 'brood', icon: '🥚', short: 'Yavru Çıkışı', title: `${hName}: İşçi Arı Çıkışı (21. Gün)`, detail: 'Yavrulama döngüsü tamamlanır.' });
      }
    });

    // 4. Muayenelerden Yavrulama Döngüsü (+21 gün)
    (data.inspections || []).forEach((ins) => {
      if (ins.date && ins.freshEggs) {
        const hive = (data.hives || []).find((h) => h.id === ins.hiveId);
        addMarker(addDaysIso(ins.date, 21), { kind: 'brood', icon: '🥚', short: 'Yavru Çıkışı', title: `${hive ? hive.name : 'Kovan'}: 21. Gün İşçi Arı Çıkışı`, detail: 'Günlük yumurtadan çıkan yeni işçi arı nesli.' });
      }
    });

    // 5. Varroa İlaçlama & Kalıntı Süresi
    (data.varroaLogs || []).forEach((v) => {
      if (!v.date) return;
      addMarker(v.date, { kind: 'stop', icon: '🩺', short: 'Varroa İlaç', title: `Varroa Uygulaması (${v.method})`, detail: v.notes || '' });
      if (v.nextDoseDate) addMarker(v.nextDoseDate, { kind: 'stop', icon: '🔔', short: 'Tekrar Doz', title: `Varroa Tekrar Dozu (${v.method})`, detail: 'Planlanan tekrar uygulama günü.' });
      if (v.withdrawalDays > 0) addMarker(addDaysIso(v.date, Number(v.withdrawalDays)), { kind: 'brood', icon: '✅', short: 'Arınma Bitişi', title: `Kalıntı Arınma Süresi Bitişi (${v.method})`, detail: 'Bu tarihten itibaren bal hasadı güvenlidir.' });
    });

    // 6. Kullanıcı Notları & Hatırlatıcılar
    (data.calendarEvents || []).forEach((ev) => {
      if (!ev.date) return;
      addMarker(ev.date, {
        kind: ev.type === 'reminder' ? 'reminder' : 'note',
        icon: ev.type === 'reminder' ? '🔔' : '📝',
        short: ev.title,
        title: `${ev.type === 'reminder' ? 'Hatırlatıcı' : 'Not'}: ${ev.title}`,
        detail: ev.text || '',
        eventId: ev.id
      });
    });

    return map;
  }

  function renderMonthlyDailyCalendarHtml(data, year, monthIdx, getMonthlyPlanFn, getAdjustedPlanIndexFn) {
    const K = window.BEEKEEPING_KNOWLEDGE;
    const today = todayIso();
    const curM = new Date().getMonth();
    const monthColors = ['#eab308', '#f97316', '#3b82f6', '#10b981', '#14b8a6', '#2563eb', '#f59e0b', '#ef4444', '#ea580c', '#d97706', '#059669', '#0284c7'];

    const monthCards = K.MONTH_NAMES.map((mName, mIdx) => {
      const markers = getCalendarDayMarkers(data, year, mIdx, getMonthlyPlanFn, getAdjustedPlanIndexFn);
      const firstDay = new Date(year, mIdx, 1).getDay();
      const offset = (firstDay + 6) % 7; // Pzt=0..Paz=6
      const daysInMonth = new Date(year, mIdx + 1, 0).getDate();
      const color = monthColors[mIdx % monthColors.length];

      const dayCells = [];
      for (let i = 0; i < offset; i++) dayCells.push('<div></div>');
      for (let d = 1; d <= daysInMonth; d++) {
        const iso = `${year}-${String(mIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const list = markers[iso] || [];
        const isSun = (offset + d - 1) % 7 === 6;
        const hasRem = list.some((m) => m.kind === 'reminder' || m.kind === 'note');
        const hasStop = list.some((m) => m.kind === 'stop');
        const hasMark = list.length > 0;
        const firstIcon = list.length > 0 ? list[0].icon : '';
        const tip = list.length > 0 ? list.map((m) => `${m.icon} ${m.short}`).join(' | ') : 'Not / hatırlatıcı eklemek için tıklayın';
        dayCells.push(`
          <div class="yr-d-cell ${iso === today ? 'today' : ''} ${isSun ? 'sun' : ''} ${hasStop ? 'has-stop' : (hasMark ? 'has-mark' : '')} ${hasRem ? 'has-rem' : ''}" data-cal-day="${iso}" title="${esc(tip)}">
            <span>${d}</span>
            ${firstIcon ? `<span class="yr-d-ico">${firstIcon}</span>` : ''}
          </div>
        `);
      }

      return `
        <div class="yr-month-box ${mIdx === monthIdx ? 'active-month' : ''}" style="--m-color:${color};">
          <div class="yr-month-title" data-daily-month="${mIdx}" title="${esc(mName)} ayı özetini görmek için tıklayın">
            ${esc(mName.toUpperCase())} ${mIdx === curM && year === new Date().getFullYear() ? '•' : ''}
          </div>
          <div class="yr-wk-row">
            <span>P</span><span>S</span><span>Ç</span><span>P</span><span>C</span><span>C</span><span class="wk-sun">P</span>
          </div>
          <div class="yr-days-grid">
            ${dayCells.join('')}
          </div>
        </div>
      `;
    }).join('');

    const FL = (typeof window !== 'undefined' && window.ARICILIK_FLORA) || null;
    const calS = (data && data.settings) || {};
    const calLoc = calS.customLocationLabel || [calS.district, calS.city].filter(Boolean).join(', ') || 'Bölgeniz';
    const curMFlora = FL && typeof FL.getMonthFloraItems === 'function' ? FL.getMonthFloraItems(calS, monthIdx + 1) : { items: [] };
    const curFloraText = (curMFlora.items || []).map((f) => f.name).join(', ');
    const adjIdx = typeof getAdjustedPlanIndexFn === 'function' ? getAdjustedPlanIndexFn(monthIdx) : monthIdx;
    const feedGuideByAdj = {
      0: '🍰 Ocak: Sıvı şurup verilmez. Yalnızca stoğu azalan kovanlara üstten katı kış keki/fondan konur.',
      1: '🍰🌾 Şubat: Kış keki devam eder; 15 Şubat sonrası polenli kek başlanabilir, 28 Şubat kek dönemi sonudur.',
      2: `🍯 Mart (${calLoc}): 1 Mart’ta 1:1 ilkbahar teşvik şurubu başlar (12°C üzeri akşamüstü)${curFloraText ? ` · Flora: ${curFloraText}` : ''}.`,
      3: `⛔ Nisan (${calLoc}): ${curFloraText ? `Aktif flora (${curFloraText}) açtığında şurup beslemesi KESİLİR!` : '1–10 Nisan hafif teşvik; nektar açılınca şurup kesilir.'}`,
      4: `⛔ Mayıs (${calLoc}): ${curFloraText || 'Doğal nektar'} akımı — Şurup beslemesi YAPILMAZ; kat verme ve oğul kontrolü yapılır.`,
      5: `⛔ Haziran (${calLoc}): ${curFloraText || 'Yaz florası'} bal akımı — Şurup ve kek beslemesi tamamen KESİKTİR.`,
      6: `⛔ Temmuz (${calLoc}): ${curFloraText || 'Ana bal akımı'} — Şurup beslemesi YAPILMAZ, Temmuz sonu sağım başlar.`,
      7: '🍯 Ağustos: Hasat bitene kadar besleme yapılmaz; 18 Ağustos sonrası sağım bittiyse kış arısı için 1:1 teşvik başlar.',
      8: '🍯 Eylül: 1 Eylül’de 2:1 koyu sonbahar kışlık stok şurubu BAŞLAR.',
      9: '⛔ Ekim: 2:1 stok şurubu 22 Ekim’e kadar sürer; 25 Ekim’de tüm sıvı şurup KESİLİR, katı keke geçilir.',
      10: '🍰 Kasım: Sıvı şurup kapalıdır; stoğu eksik kovana sadece katı kış keki verilir.',
      11: '🍰❄️ Aralık: Kış salkımı — Sıvı şurup yasaktır, yalnızca acil açlık riskinde katı kek konur.'
    };
    const allYearEvents = (data.calendarEvents || []).filter((e) => (e.date || '').startsWith(`${year}-`)).sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    return `
      <div class="card yr-cal-card">
        <div class="yr-cal-header">
          <button type="button" class="btn btn-sm" id="btnCalPrevYear">« ${year - 1}</button>
          <div class="yr-cal-year-title">${year}</div>
          <button type="button" class="btn btn-sm" id="btnCalNextYear">${year + 1} »</button>
        </div>

        <div class="alert-box info" style="margin-bottom:8px; padding:7px 11px; font-size:12.5px;">
          <strong>🍯 ${esc(K.MONTH_NAMES[monthIdx])} Özeti:</strong> ${esc(feedGuideByAdj[adjIdx] || '')}
          <span style="display:block; font-size:11px; color:var(--text-muted); margin-top:2px;">Güne tıklayarak not/hatırlatıcı ekleyebilir veya o günün besleme/ana arı uyarısını görebilirsiniz.</span>
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px; font-size:11px; justify-content:center;">
          <span class="badge badge-amber">🍯 Şurup / 🍰 Kek</span>
          <span class="badge badge-red">⛔ Besleme Kes / Varroa</span>
          <span class="badge badge-amber">👑 Ana Arı Dönemi</span>
          <span class="badge badge-green">🥚 Yavrulama</span>
          <span class="badge badge-blue">🔔 Hatırlatıcı / 📝 Not</span>
        </div>

        <div class="yr-cal-grid">
          ${monthCards}
        </div>

        ${allYearEvents.length > 0 ? `
          <div style="margin-top:12px;">
            <strong style="font-size:12.5px;">📌 ${year} Yılı Notlarım & Hatırlatıcılarım (${allYearEvents.length})</strong>
            <div style="margin-top:6px;">
              ${allYearEvents.slice(0, 8).map((ev) => `
                <div class="timeline-row">
                  <span>${ev.type === 'reminder' ? '🔔' : '📝'} <strong>${formatTr(ev.date)}</strong> — ${esc(ev.title)} ${ev.text ? `<span style="color:var(--text-muted);">(${esc(ev.text)})</span>` : ''}</span>
                  <button type="button" class="btn btn-sm btn-danger" data-del-calevent="${esc(ev.id)}">Sil</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function render7DayPlannerCard(weatherDaily, locationLabel = '') {
    const days = Array.isArray(weatherDaily) ? weatherDaily.slice(0, 7) : [];
    const locLine = locationLabel ? `📍 ${esc(locationLabel)} — ` : '';
    if (days.length === 0) {
      return `
        <div class="card" style="margin-bottom:16px;">
          <div class="card-header"><h3 class="card-title">📆 7 Günlük Hava Tabanlı Bakım Planlayıcı</h3></div>
          <p style="margin:0; font-size:13px; color:var(--text-muted);">${locLine}İnternet hava durumu verisi alındığında önümüzdeki 7 günün kovan açma uygunluğu burada planlanır.</p>
        </div>
      `;
    }
    const evaluated = days.map((d) => {
      const tmax = Number(d.tempMax || 18);
      const rain = Number(d.precipMm || 0);
      const wind = Number(d.windMaxKmh || 0);
      let status = 'ok', badge = '✅ Kovan Açmaya Uygun', cls = 'badge-green';
      if (rain >= 1.5 || tmax < 12 || wind >= 38) {
        status = 'stop'; badge = '⛔ Kovan Açılmaz'; cls = 'badge-red';
      } else if (tmax < 15 || wind >= 24 || rain > 0.2) {
        status = 'warn'; badge = '⚠️ Kısa Üst Bakım'; cls = 'badge-amber';
      }
      return { ...d, status, badge, cls };
    });
    const bestDays = evaluated.filter((x) => x.status === 'ok').map((x) => formatTr(x.date));

    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📆 7 Günlük Hava Tahmini & Bakım Planlayıcı ${locationLabel ? `<span class="badge badge-amber" style="margin-left:6px;">📍 ${esc(locationLabel)}</span>` : ''}</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">${locLine}${bestDays.length > 0 ? `Bu hafta kovan açmak için en uygun günler: ${bestDays.join(', ')}` : 'Bu hafta kovan açmak için tam uygun gün görünmüyor; acil olmayan bakımları erteleyin.'}</span>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:8px;">
          ${evaluated.map((d) => `
            <div class="hive-box-visual" style="margin:0; padding:10px; text-align:center;">
              <div style="font-weight:800; font-size:12.5px;">${formatTr(d.date)}</div>
              <div style="font-size:11.5px; color:var(--text-muted); margin:2px 0;">${esc(d.desc || '')}</div>
              <div style="font-size:15px; font-weight:800; margin:4px 0;">${d.tempMin}° / ${d.tempMax}°C</div>
              <div style="font-size:11px; color:var(--text-muted); margin-bottom:6px;">💨 ${d.windMaxKmh} km/s · 💧 ${d.precipMm.toFixed(1)} mm</div>
              <span class="badge ${d.cls}" style="font-size:10.5px;">${d.badge}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderHiveScaleCard(state) {
    const hives = state.data.hives || [];
    const weights = [...(state.data.hiveWeights || [])].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const recent = [...weights].reverse().slice(0, 8);

    // Basit SVG ağırlık grafiği
    let chartHtml = '<p style="font-size:12.5px; color:var(--text-muted);">En az 2 tartım kaydı eklendiğinde nektar akımı ağırlık grafiği burada çizilir.</p>';
    if (weights.length >= 2) {
      const pts = weights.slice(-14);
      const minW = Math.min(...pts.map((p) => Number(p.weightKg || 0))) - 1;
      const maxW = Math.max(...pts.map((p) => Number(p.weightKg || 0))) + 1;
      const span = Math.max(1, maxW - minW);
      const poly = pts.map((p, idx) => {
        const x = Math.round(30 + (idx / Math.max(1, pts.length - 1)) * 540);
        const y = Math.round(115 - ((Number(p.weightKg || 0) - minW) / span) * 95);
        return `${x},${y}`;
      }).join(' ');
      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const deltaG = Math.round((Number(last.weightKg || 0) - Number(prev.weightKg || 0)) * 1000);
      chartHtml = `
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:8px;">
          <span class="badge badge-amber">Son Tartım: <strong>${Number(last.weightKg).toFixed(2)} kg</strong></span>
          <span class="badge ${deltaG >= 0 ? 'badge-green' : 'badge-red'}">Günlük Nektar Farkı: <strong>${deltaG >= 0 ? '+' : ''}${deltaG} g</strong></span>
          ${last.tempC != null ? `<span class="badge badge-blue">İç Sıcaklık: ${last.tempC}°C · Nem: %${last.humidity ?? '—'}</span>` : ''}
        </div>
        <svg viewBox="0 0 600 135" style="width:100%; height:135px; background:rgba(255,255,255,0.45); border-radius:10px; border:1px solid var(--border);">
          <polyline fill="none" stroke="#ea580c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />
          ${pts.map((p, idx) => {
            const x = Math.round(30 + (idx / Math.max(1, pts.length - 1)) * 540);
            const y = Math.round(115 - ((Number(p.weightKg || 0) - minW) / span) * 95);
            return `<circle cx="${x}" cy="${y}" r="4.5" fill="#7c2d12" stroke="#fff" stroke-width="1.5" /><text x="${x}" y="130" text-anchor="middle" font-size="9" fill="#57534e">${formatTr(p.date).slice(0, 5)}</text>`;
          }).join('')}
        </svg>
      `;
    }

    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">⚖️ Akıllı Kovan Tartısı & Sıcaklık/Nem Sensörü (Nektar Akımı)</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Kovan ağırlık artışı (g/gün) ve kovan içi sıcaklık-nem verilerini manuel veya CSV ile takip edin</span>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-primary" id="btnAddScaleLog">+ Tartım / Sensör Ekle</button>
            <label class="btn btn-sm" style="cursor:pointer;">📥 CSV Yükle<input type="file" id="inputScaleCsv" accept=".csv,.txt" style="display:none;" /></label>
          </div>
        </div>
        ${chartHtml}
        ${recent.length > 0 ? `
          <div class="table-wrap" style="margin-top:10px;">
            <table>
              <thead><tr><th>Tarih</th><th>Kovan</th><th>Ağırlık (kg)</th><th>Sıcaklık / Nem</th><th></th></tr></thead>
              <tbody>
                ${recent.map((w) => {
                  const hv = hives.find((h) => h.id === w.hiveId);
                  return `
                    <tr>
                      <td>${formatTr(w.date)}</td>
                      <td>${esc(hv ? hv.name : 'Genel')}</td>
                      <td><strong>${Number(w.weightKg).toFixed(2)} kg</strong></td>
                      <td>${w.tempC != null ? `${w.tempC}°C` : '—'} / ${w.humidity != null ? `%${w.humidity}` : '—'}</td>
                      <td><button type="button" class="btn btn-sm btn-danger" data-del-weight="${esc(w.id)}">Sil</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderGeneralNotesTab(state) {
    const notes = [...(state.data.generalNotes || [])].sort((a, b) => {
      if (Boolean(b.pinned) !== Boolean(a.pinned)) return b.pinned ? 1 : -1;
      return (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '');
    });

    return `
      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📝 Genel Arıcılık Notları & Saha Defteri</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Sezon planları, malzeme listeleri, ana arı gözlemleri ve genel hatırlatma notlarınızı burada saklayın</span>
          </div>
          <span class="badge badge-amber">${notes.length} Not</span>
        </div>
        <form id="generalNoteForm">
          <div class="form-grid">
            <div class="field">
              <label>Not Başlığı</label>
              <input type="text" id="genNoteTitle" placeholder="Örn: Bahar bakım malzeme listesi" required />
            </div>
            <div class="field">
              <label>Kategori</label>
              <select id="genNoteCategory">
                <option value="Genel">Genel</option>
                <option value="Sezon Planı">Sezon Planı</option>
                <option value="Kovan & Ana Arı">Kovan & Ana Arı</option>
                <option value="Malzeme & Alışveriş">Malzeme & Alışveriş</option>
                <option value="Konaklama & Flora">Konaklama & Flora</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>Not İçeriği</label>
            <textarea id="genNoteBody" rows="3" placeholder="Notunuzu buraya yazın..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">+ Not Ekle</button>
        </form>
      </div>

      ${notes.length === 0 ? '<div class="card" style="margin-bottom:16px;"><p>Henüz genel not eklenmemiş. Yukarıdaki formdan ilk notunuzu ekleyebilirsiniz.</p></div>' : `
        <div class="grid-2" style="margin-bottom:16px;">
          ${notes.map((n) => `
            <div class="card" style="${n.pinned ? 'border:1.5px solid var(--accent);' : ''}">
              <div class="card-header" style="margin-bottom:8px;">
                <div>
                  <h3 class="card-title">${n.pinned ? '📌 ' : ''}${esc(n.title)}</h3>
                  <span style="font-size:11.5px; color:var(--text-muted);">🕒 ${formatTr(n.updatedAt || n.createdAt)} ${n.updatedAt || n.createdAt ? new Date(n.updatedAt || n.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : ''} · <strong>${esc(n.category || 'Genel')}</strong></span>
                </div>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-sm" data-pin-note="${esc(n.id)}" title="Sabitle / Kaldır">${n.pinned ? '📌' : '📍'}</button>
                  <button type="button" class="btn btn-sm btn-danger" data-del-note="${esc(n.id)}">Sil</button>
                </div>
              </div>
              <p style="margin:0; white-space:pre-wrap;">${esc(n.body || n.text || '')}</p>
            </div>
          `).join('')}
        </div>
      `}

      ${(() => {
        const allVoices = [...(state.data.voiceNotes || [])].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        const hives = state.data.hives || [];
        return `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">🎙️ Telefondan Gelen Sesli Notlar & Yazı Çevirileri (${allVoices.length})</h3>
              <span class="badge badge-amber">Tarih & Saatli</span>
            </div>
            ${allVoices.length === 0 ? '<p style="margin:0; font-size:13px; color:var(--text-muted);">Henüz sesli not kaydedilmedi.</p>' : allVoices.map((v) => {
              const hv = hives.find((h) => h.id === v.hiveId);
              const dtStr = v.createdAt ? `${formatTr(v.createdAt)} ${new Date(v.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}` : '';
              return `
                <div class="timeline-row" style="flex-direction:column; align-items:stretch; gap:6px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                    <span><strong>${esc(hv ? hv.name : 'Genel')}</strong> · <span style="font-size:12px; color:var(--text-muted);">🕒 ${esc(dtStr)}</span></span>
                    <div style="display:flex; gap:6px;">
                      ${v.audioDataUrl ? `<button type="button" class="btn btn-sm" data-transcribe-voicenote="${esc(v.id)}">📝 Yazıya Çevir</button>` : ''}
                      <button type="button" class="btn btn-sm btn-danger" data-del-voicenote="${esc(v.id)}">Sil</button>
                    </div>
                  </div>
                  ${v.transcript ? `<div style="font-size:13px;">${esc(v.transcript)}</div>` : ''}
                  ${v.audioDataUrl ? `<audio controls src="${esc(v.audioDataUrl)}" style="width:100%; height:34px;"></audio>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `;
      })()}
    `;
  }

  window.APIARY_EXTRA = {
    computeBiologicalReminders,
    renderFrameArrangementGuide,
    renderScoringTable,
    renderHealthCardTab,
    renderLocationsTab,
    renderSplitRecommenderAndLineage,
    renderSettingsTab,
    renderGeneralNotesTab,
    getCalendarDayMarkers,
    renderMonthlyDailyCalendarHtml,
    render7DayPlannerCard,
    renderHiveScaleCard
  };
})();
