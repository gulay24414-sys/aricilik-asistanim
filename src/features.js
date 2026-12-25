(function () {
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateShort(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) {
      const p = String(iso).split('-');
      return p.length === 3 ? `${p[2]}.${p[1]}.${p[0]}` : String(iso);
    }
    return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function getTodayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDailyCareOptions(weather, monthIdx) {
    const t = Number(weather.temp);
    const wind = weather.wind;
    const rain = weather.rain;
    const isWarm = t >= 15 && rain === 'yok' && wind !== 'siddetli';
    const isMild = t >= 12 && t < 15 && rain === 'yok';
    const isCold = t < 12;
    const isSummerFlow = monthIdx >= 4 && monthIdx <= 7;
    const isWinter = monthIdx === 11 || monthIdx <= 1;

    return [
      {
        id: 'care-feeding',
        title: '🍯 Besleme Seçeneği',
        status: rain === 'var' || isCold ? 'warn' : isSummerFlow ? 'warn' : 'ok',
        badge: isCold ? 'Yalnızca Katı Kek' : rain === 'var' ? 'Yağış Sonrası Kek' : isSummerFlow ? 'Bal Akımında Kes' : 'Akşamüstü Uygun',
        badgeCls: isCold || rain === 'var' || isSummerFlow ? 'badge-amber' : 'badge-green',
        action: isCold
          ? 'Sıvı şurup kesinlikle vermeyin; stok azsa kovanı açmadan 5–10 saniyede çıta üstüne katı arı keki koyun.'
          : isSummerFlow
            ? 'Ana bal akımı veya ballık dönemi ise şeker şurubunu kesin; sadece yeni bölmelere kontrollü verin.'
            : rain === 'var'
              ? 'Yağmur dinince güneş batımına yakın kapalı yemlikle azar azar verin; dışarı damlatmayın.'
              : t >= 15
                ? 'İlkbaharda 1:1 teşvik, sonbaharda 2:1 kışlık şurup akşamüstü serinliğinde verilebilir.'
                : 'Serin hava nedeniyle sadece ılık ve az miktarda iç yemlikle verin veya kek tercih edin.',
        warning: 'DİKKAT: Gündüz şurup vermek yağmacılığı başlatır; kovan çevresine tek damla dökmeyin.'
      },
      {
        id: 'care-inspection',
        title: '🪵 Kovan Kontrolü & Çıta Muayenesi',
        status: isWarm ? 'ok' : isMild ? 'warn' : 'stop',
        badge: isWarm ? 'Muayeneye Uygun' : isMild ? 'Sadece Üstten Kısa' : 'Kovan Açılmaz',
        badgeCls: isWarm ? 'badge-green' : isMild ? 'badge-amber' : 'badge-red',
        action: isWarm
          ? '11:00–16:00 arası günlük yumurta, ana arı, yavru düzeni, bal/polen stoğu ve oğul memesi kontrolü yapabilirsiniz.'
          : isMild
            ? 'Kuluçkalık çıtalarını uzun süre dışarı çıkarmayın; sadece örtü altından arı mevcudu ve stok kontrolü yapın.'
            : 'Yavru üşümesi ve salkım bozulması riski nedeniyle kovan kesinlikle açılmamalıdır.',
        warning: wind === 'siddetli'
          ? 'DİKKAT: Şiddetli rüzgar arıları hırçınlaştırır ve kuluçkayı hızla soğutur; rüzgara siper olmadan açmayın.'
          : 'DİKKAT: Her kovanı açarken önce uçuş deliğini ve arıların sakinliğini gözlemleyin.'
      },
      {
        id: 'care-box',
        title: '🧰 Sandık & Kovan Dış Bakımı',
        status: rain === 'var' ? 'warn' : 'ok',
        badge: rain === 'var' ? 'Sızıntı & Taban Kontrolü' : 'Dış Bakım Uygun',
        badgeCls: rain === 'var' ? 'badge-amber' : 'badge-green',
        action: rain === 'var'
          ? 'Kovan kapaklarının su sızdırıp sızdırmadığını, uçuş tahtasında su birikmesini ve sehpa dengesini dışarıdan kontrol edin.'
          : isWinter
            ? 'Uçuş deliğini fare ızgarası/daraltma çıtasıyla 1–2 cm bırakacak şekilde kontrol edin; taban havalandırmasını açık tutun.'
            : 'Alt taban tahtasını (varroa çekmecesini) temizleyin, kovan önündeki otları biçin ve boş sandık/çıtaları güveye karşı havalandırın.',
        warning: 'DİKKAT: Kovanı öne doğru 1–2° hafif eğimli koymak yağmur ve iç nemin dışarı akmasını sağlar.'
      },
      {
        id: 'care-varroa',
        title: '🩺 Varroa & Sağlık Kontrolü',
        status: t >= 12 && t <= 26 && rain === 'yok' ? 'ok' : t > 28 ? 'stop' : 'warn',
        badge: t >= 12 && t <= 26 ? 'Organik Asit Aralığı' : t > 28 ? 'Yüksek Sıcaklık Riski' : 'Taban Sayımı',
        badgeCls: t >= 12 && t <= 26 ? 'badge-green' : t > 28 ? 'badge-red' : 'badge-amber',
        action: t >= 12 && t <= 26
          ? 'Sıcaklık formik asit veya timol uygulamaları için güvenli aralıktadır; bal akımı yoksa Varroa düşüm sayımı yapıp uygulama planlayın.'
          : t > 28
            ? '28°C üzerinde formik asit veya timol kesinlikle kullanmayın (ana arı ve yavru kaybı yapar); yalnızca taban çekmecesi sayımı yapın.'
            : 'Soğukta sadece yağlı kağıt/çekmece ile doğal Varroa düşümünü sayabilirsiniz.',
        warning: 'DİKKAT: Bal akımı sırasında hiçbir kimyasal/organik varroa ilacı kullanmayın.'
      },
      {
        id: 'care-super',
        title: '📦 Kat / Ballık & Ham Petek',
        status: isWarm && monthIdx >= 3 && monthIdx <= 6 ? 'ok' : 'warn',
        badge: isWarm && monthIdx >= 3 && monthIdx <= 6 ? 'Kat & Petek Uygun' : 'İhtiyaca Bağlı',
        badgeCls: isWarm && monthIdx >= 3 && monthIdx <= 6 ? 'badge-green' : 'badge-amber',
        action: monthIdx >= 3 && monthIdx <= 6
          ? 'Kuluçkalıkta 8+ arılı çıta dolduysa ve taze beyaz mum örmesi (ağartma) görülüyorsa 2. katı veya temel peteği son yavrulu yanına verin.'
          : monthIdx >= 8
            ? 'Üst kattaki boş/az arılı çıtaları alıp koloniyi kış salkımı düzenine sıkıştırma zamanıdır.'
            : 'Soğuk veya nektarsız günde boşuna hacim büyütmeyin; temel petek sadece nektar akımında kabartılır.',
        warning: 'DİKKAT: İki yavrulu çıtanın tam ortasına ham petek koyup kuluçkayı üşütmeyin.'
      },
      {
        id: 'care-swarm',
        title: '👑 Oğul & Ana Arı Uçuş Kontrolü',
        status: isWarm && wind !== 'siddetli' ? 'ok' : 'warn',
        badge: isWarm ? 'Uçuş İçin Elverişli' : 'Uçuş Kısıtlı',
        badgeCls: isWarm ? 'badge-green' : 'badge-amber',
        action: isWarm
          ? 'Genç ana arıların çiftleşme uçuşu ve tarlacıların polen gelişi için idealdir; öğle saatlerinde uçuş deliği yoğunluğunu izleyin.'
          : 'Serin, yağışlı veya şiddetli rüzgarlı havalarda genç ana arı çiftleşme uçuşuna çıkamaz; bölme kovanların yumurtlama takvimine +3 gün ekleyin.',
        warning: 'DİKKAT: Öğleden sonra kovan önünde sakallanma ve erkek arı yoğunluğu varsa oğul memesi kontrolü yapın.'
      },
      {
        id: 'care-water',
        title: '💧 Su Kaynağı & Yağmacılık Önlemi',
        status: t >= 22 ? 'warn' : 'ok',
        badge: t >= 22 ? 'Su & Gölge Kritik' : 'Düzenli Kontrol',
        badgeCls: t >= 22 ? 'badge-amber' : 'badge-green',
        action: t >= 22
          ? 'Arılık yakınına içinde yüzer mantar/çakıl taşı bulunan temiz suluk koyun. Sıcakta kovan üstüne hafif gölgelik yerleştirin.'
          : 'Suluk suyunu taze tutun; nektar akımı zayıfsa zayıf kovanların uçuş deliklerini 2–3 cm daraltın.',
        warning: 'DİKKAT: Arıların boğulmaması için su kabının içine mutlaka tahta parçası veya taş yerleştirin.'
      }
    ];
  }

  function getDailyWeatherAdvice(weather, monthIdx, locationLabel) {
    const t = Number(weather.temp);
    const wind = weather.wind;
    const rain = weather.rain;
    const advice = [];

    if (rain === 'var') {
      advice.push('Bugün yağışlı olduğu için kovan kapaklarını açmayın; uçuş deliği önündeki yağmur sıçramasını ve olası su birikintisini kontrol edin.');
    } else if (t < 12) {
      advice.push(`${t}°C soğukta arılar salkımda kuluçkayı ısıtır; kovanı açmak ani ısı kaybıyla yavru çürüklüğüne davetiye çıkarır.`);
    } else if (t >= 12 && t < 15) {
      advice.push(`${t}°C sınır sıcaklıktır; yalnızca güneşli öğle saatlerinde çok acil durumlarda 1–2 dakikalık üstten bakış yapın.`);
    } else if (t >= 15 && t <= 28) {
      advice.push(`${t}°C kovan içi çalışma için altın sıcaklıktır; çıta düzenleme, ana arı kontrolü ve bölme işlerini bugün rahatça yapabilirsiniz.`);
    } else {
      advice.push(`${t}°C yüksek sıcaklıkta öğle sıcağında kovanı uzun açık tutmayın; sabah erken veya ikindi saatlerini tercih edin.`);
    }

    if (wind === 'siddetli') {
      advice.push('Rüzgar şiddetli esiyor: Kovan kapaklarının üzerine ağır taş koyun ve tarlacıların uçuşta savrulmaması için rüzgar siperi kontrolü yapın.');
    } else if (wind === 'orta') {
      advice.push('Orta şiddette rüzgar var: Kovanı rüzgara sırtınızı vererek açın ve örtü bezini rüzgara kaptırmayın.');
    }

    if (monthIdx >= 2 && monthIdx <= 4) {
      advice.push(`${locationLabel} için bahar gelişim dönemi: Yavru alanı genişlediği için kovan içi sıcaklık ve polen stoğu hayati önem taşır.`);
    } else if (monthIdx >= 5 && monthIdx <= 7) {
      advice.push(`${locationLabel} yaz akımı/hasat dönemi: Nektar yoğunluğuna göre ballık kontrolü yapın, su kaynağını eksik etmeyin.`);
    } else if (monthIdx >= 8 && monthIdx <= 10) {
      advice.push(`${locationLabel} sonbahar hazırlığı: Yağmacılığa karşı uçuş deliklerini daraltın ve Varroa mücadelesini tamamlayın.`);
    } else {
      advice.push(`${locationLabel} kışlama dönemi: Kovanların sessizliğini koruyun, kar veya fırtına sonrası uçuş deliklerinin açık olduğunu dışarıdan gözlemleyin.`);
    }

    return advice;
  }

  function renderLocationSelectorsHtml(settings) {
    const K = window.BEEKEEPING_KNOWLEDGE;
    const regionId = settings.region || 'marmara';
    const provinces = K.PROVINCES_BY_REGION[regionId] || K.PROVINCES_BY_REGION.marmara;
    const currentCity = provinces.includes(settings.city) ? settings.city : provinces[0];
    const districts = K.DISTRICTS_BY_CITY[currentCity] || ['Merkez'];
    const currentDistrict = settings.district || districts[0];
    const hasDistrictOption = districts.includes(currentDistrict);

    return `
      <div class="field">
        <label>Bölge</label>
        <select id="locRegionSelect">
          ${Object.values(K.REGIONS).map((r) => `<option value="${esc(r.id)}" ${regionId === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label>Şehir (İl)</label>
        <select id="locCitySelect">
          ${provinces.map((p) => `<option value="${esc(p)}" ${currentCity === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label>İlçe</label>
        <select id="locDistrictSelect">
          ${districts.map((d) => `<option value="${esc(d)}" ${currentDistrict === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}
          ${!hasDistrictOption ? `<option value="${esc(currentDistrict)}" selected>${esc(currentDistrict)}</option>` : ''}
          <option value="__custom__">✏️ Diğer / Elle Yaz...</option>
        </select>
      </div>
      <div class="field">
        <label>⛰️ Gerçek Rakım (Otomatik)</label>
        <input type="text" id="locElevationReadonly" readonly value="${settings.realAltitudeMeters != null ? `${esc(settings.realAltitudeMeters)} m` : 'Konumdan bekleniyor'}" style="font-weight:700;" />
      </div>
    `;
  }

  function renderWeatherAndDailyCareWidget(state, evaluateWeatherFn, compact = false, opts = {}) {
    const s = state.data.settings;
    const ev = evaluateWeatherFn();
    const monthIdx = new Date().getMonth();
    const locLabel = `${s.city || 'İstanbul'} / ${s.district || 'Silivri'}`;
    const weatherObj = {
      temp: state.weatherTemp,
      wind: state.weatherWind,
      rain: state.weatherRain,
      humidity: state.weatherHumidity,
      desc: state.weatherDesc
    };
    const careOptions = getDailyCareOptions(weatherObj, monthIdx);
    const advices = getDailyWeatherAdvice(weatherObj, monthIdx, locLabel);
    const todayKey = getTodayIso();
    const doneMap = (state.data.dailyCareCompleted && state.data.dailyCareCompleted[todayKey]) || {};
    const isManual = Boolean(s.weatherManualOverride);

    const extraBlocks = `
        <details class="alert-box info" style="margin-top:12px; margin-bottom:0;">
          <summary style="cursor:pointer; font-weight:700; color:var(--heading);">💡 Günün Hava Durumuna Göre Arıcılık Tavsiyeleri (${esc(locLabel)}) — Aç/Kapat</summary>
          <ul class="clean-list" style="margin-top:8px; font-size:12.5px;">
            ${advices.map((a) => `<li>${esc(a)}</li>`).join('')}
          </ul>
        </details>

        ${!compact ? `
          <details style="margin-top:12px; background:rgba(234,88,12,0.06); border:1px solid var(--border); border-radius:10px; padding:10px 12px;">
            <summary style="display:flex; justify-content:space-between; align-items:center; cursor:pointer; list-style:none;">
              <strong style="color:var(--heading);">📋 Bugünkü Hava Durumuna Göre Arı Bakımı Seçenekleri & Uyarılar (Tıklayıp Açın)</strong>
              <span class="badge badge-amber">${Object.values(doneMap).filter(Boolean).length} / ${careOptions.length} tamamlandı</span>
            </summary>
            <div class="grid-2" style="margin-top:10px; margin-bottom:0;">
              ${careOptions.map((c) => {
                const isDone = Boolean(doneMap[c.id]);
                const cls = c.status === 'ok' ? 'status-ok' : c.status === 'stop' ? 'status-stop' : 'status-warn';
                return `
                  <div class="care-option-card ${cls}" style="${isDone ? 'opacity:0.72;' : ''}">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                      <label style="display:flex; align-items:center; gap:7px; cursor:pointer; font-weight:700; color:var(--heading);">
                        <input type="checkbox" data-toggle-care="${esc(c.id)}" ${isDone ? 'checked' : ''} />
                        <span style="${isDone ? 'text-decoration:line-through;' : ''}">${esc(c.title)}</span>
                      </label>
                      <span class="badge ${c.badgeCls}">${esc(c.badge)}</span>
                    </div>
                    <p style="margin:0; font-size:12.5px;">${esc(c.action)}</p>
                    <div class="care-warning-text">⚠️ ${esc(c.warning)}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </details>
        ` : ''}
      `;

    if (opts.dashboard) {
      const dailyList = Array.isArray(state.weatherDaily) ? state.weatherDaily.slice(0, 7) : [];
      return `
        <div class="wx-dash-actions">
          <button type="button" class="btn btn-sm" id="btnAutoDetectLocation" title="İnternet üzerinden otomatik konum ve gerçek rakım bul">📍 Otomatik Konum</button>
          <button type="button" class="btn btn-sm" id="btnToggleLocPanel">✏️ Konum Değiştir</button>
        </div>
        <div class="card" id="locChangePanel" style="display:none; margin:0;">
          <div class="form-grid" style="margin-bottom:12px;">
            ${renderLocationSelectorsHtml(s)}
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
            <input type="text" id="wManualLocationInput" class="location-manual-input" value="${esc(s.customLocationLabel || '')}" placeholder="✏️ Elle konum yazın (örn: Artvin Borçka, Yalova Termal...)" />
            <button type="button" class="btn btn-sm btn-primary" id="btnApplyManualLocation">📍 Konum & Rakım Getir</button>
          </div>
        </div>
        <div class="alert-box ${ev.cls}" style="margin:0;">
          <h4>${esc(ev.openVerdict)} · ${esc(ev.feedVerdict)}</h4>
          <p>${esc(ev.detail)}</p>
        </div>
        ${dailyList.length > 0 ? `
          <div class="card" style="margin:0;">
            <h3 class="card-title" style="margin-bottom:4px;">📅 7 Günlük Hava Tahmini</h3>
            <div class="forecast-strip">
              ${dailyList.map((d) => `
                <div class="forecast-day">
                  <div style="font-weight:700; color:var(--heading);">${formatDateShort(d.date)}</div>
                  <div style="font-size:13px; font-weight:800;">${d.tempMin}° / ${d.tempMax}°C</div>
                  <div style="color:var(--text-muted); font-size:11px;">${esc(d.desc)}</div>
                  <div style="color:var(--text-muted); font-size:10.5px;">💨 ${d.windMaxKmh} km/s · 💧 ${d.precipMm} mm</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${extraBlocks}
      `;
    }

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🌤️ Günlük Hava Durumu & Kovan Açma Kontrolü</h3>
            <div style="font-size:12px; color:var(--text-muted);">
              Konum: <strong>${esc(s.customLocationLabel || locLabel)}</strong>
              ${s.realAltitudeMeters != null ? ` · ⛰️ Rakım: <strong>${esc(s.realAltitudeMeters)} m</strong>` : ''}
              ${state.weatherDesc ? ` · ${esc(state.weatherDesc)}` : ''}
              ${state.weatherHumidity != null ? ` · Nem %${esc(state.weatherHumidity)}` : ''}
              ${state.weatherWindKmh != null ? ` · Rüzgar ${esc(state.weatherWindKmh)} km/s` : ''}
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span class="badge ${isManual ? 'badge-amber' : 'badge-green'}">
              ${isManual ? '✏️ Manuel Mod (Ayarlarda)' : '🌐 Otomatik (30 dk aralık)'}
            </span>
            <button type="button" class="btn btn-sm" id="btnAutoDetectLocation" title="İnternet üzerinden otomatik konum ve gerçek rakım bul">📍 Otomatik Konum</button>
            <button type="button" class="btn btn-sm" id="btnRefreshWeather">🔄 Şimdi Güncelle</button>
          </div>
        </div>

        <details class="location-accordion location-accordion-compact">
          <summary class="btn btn-sm">📍 Konum Değiştir</summary>
          <div class="location-accordion-body location-accordion-body-compact">
            <div class="loc-compact-grid">
              ${renderLocationSelectorsHtml(s)}
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:6px;">
              <input type="text" id="wManualLocationInput" class="location-manual-input" style="max-width:260px; padding:4px 8px; font-size:12px;" value="${esc(s.customLocationLabel || '')}" placeholder="✏️ Elle konum (örn: Artvin Borçka)" />
              <button type="button" class="btn btn-sm btn-primary" id="btnApplyManualLocation">📍 Getir</button>
            </div>
          </div>
        </details>

        <div class="grid-3" style="margin-bottom:10px;">
          <div class="timeline-row" style="margin-bottom:0;">
            <span>🌡️ Gündüz Sıcaklığı</span>
            <strong style="font-size:15px; color:var(--heading);">${Number(state.weatherTemp)} °C</strong>
          </div>
          <div class="timeline-row" style="margin-bottom:0;">
            <span>💨 Rüzgar Durumu</span>
            <strong style="color:var(--heading);">${state.weatherWind === 'siddetli' ? 'Şiddetli' : state.weatherWind === 'orta' ? 'Orta' : 'Sakin / Hafif'}</strong>
          </div>
          <div class="timeline-row" style="margin-bottom:0;">
            <span>🌧️ Yağış Durumu</span>
            <strong style="color:var(--heading);">${state.weatherRain === 'var' ? 'Yağışlı' : 'Yok (Açık/Bulutlu)'}</strong>
          </div>
        </div>

        <div class="alert-box ${ev.cls}" style="margin-bottom:10px;">
          <h4>${esc(ev.openVerdict)} · ${esc(ev.feedVerdict)}</h4>
          <p>${esc(ev.detail)}</p>
        </div>

        ${!opts.hideForecastStrip && Array.isArray(state.weatherDaily) && state.weatherDaily.length > 0 ? `
          <div class="forecast-strip">
            ${state.weatherDaily.slice(0, 5).map((d) => `
              <div class="forecast-day">
                <div style="font-weight:700; color:var(--heading);">${formatDateShort(d.date)}</div>
                <div style="font-size:13px; font-weight:800;">${d.tempMin}° / ${d.tempMax}°C</div>
                <div style="color:var(--text-muted); font-size:11px;">${esc(d.desc)}</div>
                <div style="color:var(--text-muted); font-size:10.5px;">💨 ${d.windMaxKmh} km/s · 💧 ${d.precipMm} mm</div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${extraBlocks}
      </div>
    `;
  }

  function renderWebSearchTab(state) {
    const scope = state.webSearchScope || 'all';
    const q = state.webSearchQuery || '';
    const loading = state.webSearchLoading;
    const results = state.webSearchResults || [];
    const err = state.webSearchError || '';

    const quickTopics = [
      { label: 'Arıcılık Yönetmeliği 2026', scope: 'mevzuat' },
      { label: 'Arılı Kovan Desteği Başvuru', scope: 'hibe' },
      { label: 'Silivri Ayçiçeği Bal Akımı', scope: 'genel' },
      { label: 'Varroa Formik Asit Uygulaması', scope: 'bilim' },
      { label: 'Türk Gıda Kodeksi Bal Tebliği', scope: 'mevzuat' },
      { label: 'Arı Sütü Üretimi Araştırma', scope: 'bilim' }
    ];

    return `
      <div class="card card-soft" style="margin-bottom:16px; position:relative; z-index:60;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🌐 İnternet İle Entegre Arıcılık Arama Motoru</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Mevzuat, güncel haberler, arıcı hibeleri, bilimsel çalışmalar ve teknik arıcılık bilgilerini internetten anında arayın</span>
          </div>
        </div>
        <form id="webSearchForm" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
          <input type="text" id="webSearchInput" value="${esc(q)}" placeholder="Örn: Arıcılık yönetmeliği, arılı kovan desteği, varroa formik asit..." style="flex:1; min-width:240px; padding:9px 12px; border-radius:10px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);" />
          <select id="webSearchScopeSelect" style="padding:9px 12px; border-radius:10px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);">
            <option value="all" ${scope === 'all' ? 'selected' : ''}>Tüm Kaynaklar</option>
            <option value="mevzuat" ${scope === 'mevzuat' ? 'selected' : ''}>⚖️ Mevzuat & Yönetmelik</option>
            <option value="hibe" ${scope === 'hibe' ? 'selected' : ''}>🏛️ Hibe & Destekler</option>
            <option value="haber" ${scope === 'haber' ? 'selected' : ''}>📰 Güncel Haberler</option>
            <option value="bilim" ${scope === 'bilim' ? 'selected' : ''}>🔬 Bilimsel Makaleler</option>
            <option value="genel" ${scope === 'genel' ? 'selected' : ''}>📚 Genel Arıcılık Bilgisi</option>
          </select>
          <button type="submit" class="btn btn-primary">🔍 İnternette Ara</button>
        </form>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <span style="font-size:12px; color:var(--text-muted); font-weight:600;">Hızlı Aramalar:</span>
          ${quickTopics.map((qt) => `
            <button type="button" class="btn btn-sm" data-quick-websearch="${esc(qt.label)}|${esc(qt.scope)}">${esc(qt.label)}</button>
          `).join('')}
        </div>
      </div>

      ${loading ? '<div class="card"><p>🌐 İnternetten sonuçlar getiriliyor, lütfen bekleyin...</p></div>' : ''}
      ${err ? `<div class="alert-box danger"><h4>Arama Uyarısı</h4><p>${esc(err)}</p></div>` : ''}

      ${!loading && results.length === 0 && q ? `
        <div class="card"><p>Sonuç bulunamadı. Farklı anahtar kelimeler deneyebilir veya internet bağlantınızı kontrol edebilirsiniz.</p></div>
      ` : ''}

      ${results.map((r) => `
        <div class="search-result-card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
            <h4>${esc(r.title)}</h4>
            <div style="display:flex; gap:6px; align-items:center;">
              <span class="badge badge-amber">${esc(r.category || 'Web')}</span>
              <span class="badge badge-gray">${esc(r.source || 'Kaynak')}</span>
            </div>
          </div>
          <p>${esc(r.snippet)}</p>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <span style="font-size:11.5px; color:var(--text-muted);">${esc(r.url.slice(0, 72))}${r.url.length > 72 ? '...' : ''}</span>
            <button type="button" class="btn btn-sm btn-primary" data-open-url="${esc(r.url)}">🌐 Kaynağı Aç</button>
          </div>
        </div>
      `).join('')}
    `;
  }

  function renderDailyNewsTab(state) {
    const items = state.newsItems || [];
    const filter = state.newsCategoryFilter || 'Tümü';
    const q = (state.newsSearch || '').trim().toLowerCase();
    const cats = ['Tümü', 'Piyasa & Bal', 'Mevzuat & Destek', 'Sağlık & İklim', 'Sektör Haberleri'];

    const filtered = items.filter((item) => {
      const catOk = filter === 'Tümü' || item.category === filter;
      const textOk = !q || item.title.toLowerCase().includes(q) || (item.summary || '').toLowerCase().includes(q);
      return catOk && textOk;
    });

    return `
      <div class="card card-soft" style="margin-bottom:16px; position:relative; z-index:60;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📰 Günlük Arıcılık Haberleri & Sektör Gelişmeleri</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">
              İnternetten günlük olarak çekilen Türkiye ve dünya arıcılık haberleri
              ${state.newsFetchedAt ? ` · Son güncelleme: ${new Date(state.newsFetchedAt).toLocaleTimeString('tr-TR')}` : ''}
            </span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnRefreshNews">🔄 Haberleri Güncelle</button>
        </div>
        <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap; align-items:center;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${cats.map((c) => `
              <button type="button" class="guide-pill ${filter === c ? 'active' : ''}" data-news-cat="${esc(c)}">${esc(c)}</button>
            `).join('')}
          </div>
          <input type="text" id="newsSearchInput" value="${esc(state.newsSearch || '')}" placeholder="Haberlerde ara..." style="padding:7px 10px; border-radius:8px; border:1px solid var(--border); background:var(--input-bg); color:var(--text); min-width:210px;" />
        </div>
      </div>

      ${state.newsLoading ? '<div class="card"><p>📰 Güncel arıcılık haberleri internetten çekiliyor...</p></div>' : ''}
      ${!state.newsLoading && filtered.length === 0 ? `
        <div class="card">
          <p>Henüz haber yüklenmedi veya arama kriterine uyan haber yok. İnternet bağlantınız varken <strong>Haberleri Güncelle</strong> butonuna basabilirsiniz.</p>
        </div>
      ` : `
        <div class="grid-2">
          ${filtered.map((n) => `
            <div class="card">
              <div class="card-header">
                <span class="badge badge-amber">${esc(n.category || 'Haber')}</span>
                <span style="font-size:11.5px; color:var(--text-muted);">${formatDateShort(n.pubDate)} · ${esc(n.source)}</span>
              </div>
              <h3 class="card-title" style="margin-bottom:8px; font-size:15px;">${esc(n.title)}</h3>
              <p style="font-size:12.5px; color:var(--text-muted); margin:0 0 12px;">${esc(n.summary || '')}</p>
              <button type="button" class="btn btn-sm btn-primary" data-open-url="${esc(n.link)}">Haberi Oku →</button>
            </div>
          `).join('')}
        </div>
      `}
    `;
  }

  function renderScienceTab(state) {
    const rawItems = state.scienceItems || [];
    const q = state.scienceQuery || '';
    const yearFilter = state.scienceYearFilter || 'all';
    const langFilter = state.scienceLangFilter || 'all';
    const saved = state.data.bookmarkedArticles || [];

    const items = rawItems.filter((a) => {
      if (langFilter === 'TR' && a.lang !== 'TR') return false;
      if (langFilter === 'EN' && a.lang === 'TR') return false;
      const y = Number(a.year || 0);
      if (yearFilter === '2024' && y < 2024) return false;
      if (yearFilter === '2020' && y < 2020) return false;
      return true;
    }).sort((a, b) => String(b.date || `${b.year}-01-01`).localeCompare(String(a.date || `${a.year}-01-01`)));

    return `
      <div class="card card-soft" style="margin-bottom:16px; position:relative; z-index:60;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🔬 Bilimsel Arıcılık Çalışmaları & Akademik Makaleler</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">
              Yıl sınırlaması olmadan Türkçe ve yabancı akademik çalışmalar (OpenAlex, CrossRef, EuropePMC) yıllara göre sıralanır
              ${state.scienceFetchedAt ? ` · Güncellendi: ${new Date(state.scienceFetchedAt).toLocaleTimeString('tr-TR')}` : ''}
            </span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btnRefreshScience">🔄 Çalışmaları Yenile</button>
        </div>
        <form id="scienceSearchForm" style="display:flex; gap:8px; flex-wrap:wrap; position:relative;">
          <div style="flex:1; min-width:220px; position:relative;">
            <input type="text" id="scienceSearchInput" value="${esc(q)}" autocomplete="off" placeholder="Konu ara (ör: varroa, propolis, ana arı, nosema, arı sütü)..." style="width:100%; padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);" />
            <div id="sciencePreviewBox" style="display:none; position:absolute; left:0; right:0; top:100%; margin-top:4px; background:var(--input-bg, #ffffff) !important; color:var(--text, #111827) !important; opacity:1 !important; border:2px solid var(--border); border-radius:10px; box-shadow:0 14px 34px rgba(0,0,0,0.45); z-index:999; max-height:260px; overflow-y:auto; padding:6px;"></div>
          </div>
          <select id="scienceLangFilter" style="padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);">
            <option value="all" ${langFilter === 'all' ? 'selected' : ''}>🌐 Tüm Kaynaklar (TR + Yabancı)</option>
            <option value="TR" ${langFilter === 'TR' ? 'selected' : ''}>🇹🇷 Sadece Türkçe Kaynaklar</option>
            <option value="EN" ${langFilter === 'EN' ? 'selected' : ''}>🌍 Sadece Yabancı Kaynaklar</option>
          </select>
          <select id="scienceYearFilter" style="padding:8px 10px; border-radius:8px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);">
            <option value="all" ${yearFilter === 'all' ? 'selected' : ''}>📅 Tüm Yıllar (Sınırsız)</option>
            <option value="2024" ${yearFilter === '2024' ? 'selected' : ''}>2024 ve Sonrası</option>
            <option value="2020" ${yearFilter === '2020' ? 'selected' : ''}>2020 ve Sonrası</option>
          </select>
          <button type="submit" class="btn btn-primary btn-sm">🔍 Makale Ara</button>
        </form>
      </div>

      ${saved.length > 0 ? `
        <div class="card" style="margin-bottom:16px;">
          <div class="card-header">
            <h3 class="card-title">⭐ Kayıtlı / Favori Makalelerim (${saved.length})</h3>
          </div>
          ${saved.map((b) => `
            <div class="timeline-row">
              <div>
                <strong>${esc(b.title)}</strong>
                <div style="font-size:11.5px; color:var(--text-muted);">${esc(b.journal)} (${esc(b.year)})</div>
              </div>
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-sm" data-open-url="${esc(b.url)}">Aç</button>
                <button type="button" class="btn btn-sm btn-danger" data-unbookmark-article="${esc(b.id)}">Kaldır</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${state.scienceLoading ? '<div class="card"><p>🔬 Bilimsel makaleler ve çalışmalar internetten getiriliyor...</p></div>' : ''}
      ${!state.scienceLoading && items.length === 0 ? '<div class="card"><p>Seçilen filtreye uygun makale bulunamadı. Konuyu değiştirip tekrar arayabilirsiniz.</p></div>' : `
        <div class="grid-2">
          ${items.map((a) => {
            const isSaved = saved.some((b) => b.id === a.id);
            const showTitle = a.translatedTitle || a.title;
            const showSummary = a.translatedSummary || a.summary;
            return `
              <div class="card">
                <div class="card-header">
                  <span class="badge ${a.lang === 'TR' ? 'badge-green' : 'badge-blue'}">${esc(a.lang)} · ${esc(a.year)}${a.translatedTitle ? ' · 🇹🇷 Çevrildi' : ''}</span>
                  <span style="font-size:11.5px; color:var(--text-muted);">${esc(a.journal)}${a.citedBy != null ? ` · Atıf: ${a.citedBy}` : ''}</span>
                </div>
                <h3 class="card-title" style="font-size:15px; margin-bottom:6px;">${esc(showTitle)}</h3>
                <div style="font-size:12px; color:var(--text-muted); margin-bottom:8px;"><strong>Yazarlar / Kaynak:</strong> ${esc(a.authors)}</div>
                <p style="font-size:12.5px; margin:0 0 12px;">${esc(showSummary)}</p>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm btn-primary" data-open-url="${esc(a.url)}">📄 Çalışmayı İncele</button>
                  ${(a.lang !== 'TR' || !/[çğıöşü]/i.test(a.title || '')) ? `<button type="button" class="btn btn-sm" data-translate-article="${esc(a.id)}">${a.translatedTitle ? '🔄 Orijinal / Çeviri' : '🌐 Türkçeye Çevir'}</button>` : ''}
                  <button type="button" class="btn btn-sm" data-bookmark-article="${esc(a.id)}">${isSaved ? '⭐ Kayıtlı' : '☆ Kaydet'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    `;
  }

  function renderGrantsTab(state) {
    const K = window.BEEKEEPING_KNOWLEDGE;
    const liveGrants = state.grantUpdates || [];
    const seen = state.data.seenGrantIds || [];
    const newCount = liveGrants.filter((g) => !seen.includes(g.id)).length;

    return `
      <div class="card card-soft" style="margin-bottom:16px; position:relative; z-index:60;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🏛️ Arıcılar Birliği Üyelerine Yönelik Yıllık Hibeler & Desteklemeler</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">
              Tarım ve Orman Bakanlığı arılı kovan destekleri, TKDK/IPARD, KKYDP ve birlik üyelerine özel yıllık destekler
              ${state.grantsFetchedAt ? ` · Canlı kontrol: ${new Date(state.grantsFetchedAt).toLocaleTimeString('tr-TR')}` : ''}
            </span>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${newCount > 0 ? `<button type="button" class="btn btn-sm btn-green" id="btnMarkGrantsSeen">✓ ${newCount} Yeni Duyuruyu Okundu İşaretle</button>` : ''}
            <button type="button" class="btn btn-primary btn-sm" id="btnRefreshGrants">🔄 Hibeleri İnternetten Güncelle</button>
          </div>
        </div>
      </div>

      ${newCount > 0 ? `
        <div class="alert-box success" style="margin-bottom:16px;">
          <h4>📢 Yeni Hibe / Destekleme Gelişmesi Tespit Edildi (${newCount} yeni duyuru)</h4>
          <p>İnternet üzerinden güncel arıcılık desteklemeleri ile ilgili yeni duyurular bulundu. Aşağıdaki canlı hibe akışından inceleyebilirsiniz.</p>
        </div>
      ` : ''}

      <div class="card" style="margin-bottom:18px;">
        <div class="card-header">
          <h3 class="card-title">🌐 İnternetten Çekilen Güncel Hibe & Destek Duyuruları</h3>
          <span class="badge badge-amber">${liveGrants.length} kayıt</span>
        </div>
        ${state.grantsLoading ? '<p>Güncel hibe duyuruları internetten kontrol ediliyor...</p>' : liveGrants.length === 0 ? '<p style="color:var(--text-muted);">Henüz canlı duyuru alınamadı; internet bağlantısıyla güncelleme yapabilirsiniz.</p>' : `
          <div class="grid-2" style="margin-bottom:0;">
            ${liveGrants.slice(0, 8).map((g) => {
              const isNew = !seen.includes(g.id);
              return `
                <div class="alert-box ${isNew ? 'success' : 'info'}" style="margin-bottom:0;">
                  <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
                    <span class="badge ${isNew ? 'badge-green' : 'badge-gray'}">${isNew ? '🆕 YENİ' : formatDateShort(g.pubDate)}</span>
                    <span style="font-size:11px; color:var(--text-muted);">${esc(g.source)}</span>
                  </div>
                  <h4 style="margin-bottom:6px;">${esc(g.title)}</h4>
                  <button type="button" class="btn btn-sm" data-open-url="${esc(g.link)}">Duyuruyu Aç →</button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      ${K.ANNUAL_GRANTS_DATA.map((yr) => `
        <div class="card" style="margin-bottom:16px;">
          <div class="card-header">
            <div>
              <h3 class="card-title">📅 ${esc(yr.year)} — ${esc(yr.title)}</h3>
              <span style="font-size:12.5px; color:var(--text-muted);">${esc(yr.summary)}</span>
            </div>
            <span class="badge ${yr.year >= new Date().getFullYear() ? 'badge-green' : 'badge-gray'}">${esc(yr.status)}</span>
          </div>
          <div class="table-wrap" style="margin-bottom:12px;">
            <table>
              <thead><tr><th>Destek / Hibe Kalemi</th><th>Tutar / Oran</th><th>Açıklama & Birlik Şartı</th></tr></thead>
              <tbody>
                ${yr.items.map((it) => `
                  <tr>
                    <td><strong>${esc(it.name)}</strong></td>
                    <td><span class="badge badge-amber">${esc(it.amount)}</span></td>
                    <td style="font-size:12.5px;">${esc(it.note)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="alert-box" style="margin-bottom:0;">
            <h4>Başvuru Şartları & Gerekli Belgeler (${esc(yr.year)})</h4>
            <ul class="clean-list" style="font-size:12.5px; margin-top:4px;">
              ${yr.requirements.map((rq) => `<li>${esc(rq)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `).join('')}
    `;
  }

  function renderLegalUpdatesBlock(state) {
    const updates = state.legalUpdates || [];
    const seen = state.data.seenLegalIds || [];
    const unseen = updates.filter((u) => !seen.includes(u.id));

    return `
      ${unseen.length > 0 ? `
        <div class="alert-box danger" style="margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
            <div>
              <h4>⚖️ Mevzuat ve Yönetmelikte ${unseen.length} Yeni Değişiklik / Duyuru Tespit Edildi!</h4>
              <p>İnternet üzerinden otomatik taramada arıcılık mevzuatı, yönetmelik veya Bal Tebliği ile ilgili yeni gelişmeler algılandı.</p>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="btnMarkLegalSeen">✓ Değişiklikleri Okundu İşaretle</button>
          </div>
        </div>
      ` : ''}

      <div class="card" style="margin-bottom:18px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">📡 Canlı Mevzuat & Yönetmelik Takibi (Otomatik Güncelleme)</h3>
            <span style="font-size:12px; color:var(--text-muted);">
              Arıcılık Yönetmeliği, AKS/TÜRKVET, Bal Tebliği ve Resmi Gazete duyuruları anlık takip edilir
              ${state.legalFetchedAt ? ` · Son kontrol: ${new Date(state.legalFetchedAt).toLocaleTimeString('tr-TR')}` : ''}
            </span>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btnRefreshLegal">🔄 Mevzuatı Kontrol Et</button>
        </div>
        ${state.legalLoading ? '<p>Mevzuat güncellemeleri internetten kontrol ediliyor...</p>' : updates.length === 0 ? '<p style="color:var(--text-muted);">Şu an internetten yeni mevzuat akışı alınamadı; aşağıdaki temel yasal mevzuat maddeleri çevrimdışı olarak her zaman kullanılabilir.</p>' : `
          <div class="grid-2" style="margin-bottom:0;">
            ${updates.slice(0, 6).map((u) => {
              const isNew = !seen.includes(u.id);
              return `
                <div class="alert-box ${isNew ? 'danger' : 'info'}" style="margin-bottom:0;">
                  <div style="display:flex; justify-content:space-between; gap:8px; margin-bottom:4px;">
                    <span class="badge ${isNew ? 'badge-red' : 'badge-gray'}">${isNew ? '🔔 YENİ DEĞİŞİKLİK' : formatDateShort(u.pubDate)}</span>
                    <span style="font-size:11px; color:var(--text-muted);">${esc(u.source)}</span>
                  </div>
                  <h4 style="margin-bottom:6px;">${esc(u.title)}</h4>
                  <button type="button" class="btn btn-sm" data-open-url="${esc(u.link)}">Resmi / Haber Kaynağını Aç →</button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  }

  function renderDetailedBeeRaces() {
    const K = window.BEEKEEPING_KNOWLEDGE;
    return `
      <details class="card" style="margin-bottom:18px;">
        <summary class="card-header" style="cursor:pointer; list-style:none;">
          <div>
            <h3 class="card-title">🧬 Bal Arısı Irkları & Ekotipleri — Ayrıntılı Fayda ve Zarar Analizi (Açmak için tıklayın)</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Türkiye ve dünyada öne çıkan ${K.BEE_RACES.length} arı ırkının özellikleri, avantajları, dezavantajları ve bölge uyumu</span>
          </div>
          <span class="badge badge-amber">${K.BEE_RACES.length} Irk / Ekotip</span>
        </summary>
        <div class="grid-2" style="margin-top:12px; margin-bottom:0;">
          ${K.BEE_RACES.map((r) => `
            <div class="alert-box" style="margin:0;">
              <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                <h4 style="margin:0;">${esc(r.name)}</h4>
                <span class="badge badge-gray">${esc(r.origin)}</span>
              </div>
              ${r.traits ? `<div style="font-size:11.5px; color:var(--text-muted); margin-bottom:4px;"><strong>Özellikler:</strong> ${esc(r.traits)}</div>` : ''}
              ${r.bestFor ? `<div style="font-size:11.5px; color:var(--blue); font-weight:600; margin-bottom:6px;">📍 En Uygun: ${esc(r.bestFor)}</div>` : ''}
              <div style="font-size:12.5px; font-weight:700; color:var(--green);">✅ Faydaları (Artıları):</div>
              <ul class="race-list-box">
                ${(r.prosList || [r.pros]).map((p) => `<li>${esc(p)}</li>`).join('')}
              </ul>
              <div style="font-size:12.5px; font-weight:700; color:var(--red); margin-top:6px;">⚠️ Zararları / Dezavantajları (Eksileri):</div>
              <ul class="race-list-box">
                ${(r.consList || [r.cons]).map((c) => `<li>${esc(c)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      </details>
    `;
  }

  function renderAppearanceControlsHtml(s, themes, accents, prefix = 'set', section = 'all') {
    const scenes = (window.APIARY_SCENES && window.APIARY_SCENES.BACKDROP_SCENES) || [];
    const logos = (window.APIARY_SCENES && window.APIARY_SCENES.BRAND_LOGOS) || [];
    const panelPct = Math.round((s.panelOpacity != null ? Number(s.panelOpacity) : 0.95) * 100);
    const textPct = Math.round((s.textOpacity != null ? Number(s.textOpacity) : 1.0) * 100);
    const panelBlur = s.panelBlur != null ? Number(s.panelBlur) : 12;

    const curTheme = themes.find((t) => t.id === (s.theme || 'plain-cream')) || themes[0] || { name: '' };
    const curAccent = accents.find((ac) => ac.id === (s.accentColor || 'default')) || accents[0] || { hex: '#ea580c', name: '' };
    const acc = (title, badge, body) => `
      <details class="theme-accordion" data-accordion="theme-${prefix}">
        <summary class="theme-accordion-sum"><span>${title}</span><span class="theme-accordion-badge">${badge || ''}</span></summary>
        <div class="theme-accordion-body">${body}</div>
      </details>`;
    const solidColors = [
      { hex: '#fff7ed', name: 'Sıcak Krem' },
      { hex: '#f0fdf4', name: 'Ferah Yeşil' },
      { hex: '#eff6ff', name: 'Buz Mavisi' },
      { hex: '#faf5ff', name: 'Lavanta' },
      { hex: '#f8fafc', name: 'Sade Beyaz' },
      { hex: '#1e293b', name: 'Antrasit Koyu' },
      { hex: '#0f172a', name: 'Gece Laciverti' },
      { hex: '#292524', name: 'Toprak Kahve' }
    ];

    const themePart = `
      <div class="theme-accordion-list">
        ${acc('🎨 Hazır Temalar', esc(curTheme.name), `
          <div class="theme-grid">
            ${themes.map((t) => `
              <button type="button" class="theme-option ${(s.theme || 'plain-cream') === t.id ? 'active' : ''}" data-${prefix}-theme="${esc(t.id)}">
                <div class="theme-swatch" style="background:${t.swatch};"></div>
                <div>${esc(t.name)}</div>
              </button>
            `).join('')}
          </div>`)}
        ${acc(`🌈 Vurgu Rengi - ${accents.length} Seçenek`, `<span class="queen-dot" style="background:${curAccent.hex};" title="${esc(curAccent.name)}"></span>`, `
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${accents.map((ac) => `
              <button type="button" class="btn btn-sm ${(s.accentColor || 'default') === ac.id ? 'btn-primary' : ''}" data-${prefix}-accent="${esc(ac.id)}">
                <span class="queen-dot" style="background:${ac.hex};"></span>${esc(ac.name)}
              </button>
            `).join('')}
          </div>`)}
        ${acc('🖌️ Tek Renk Arka Plan & Özel Renk', s.customBgColor ? `<span class="queen-dot" style="background:${esc(s.customBgColor)}; border:1px solid #64748b;"></span>` : '', `
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${solidColors.map((c) => `
              <button type="button" class="btn btn-sm ${s.customBgColor === c.hex ? 'btn-primary' : ''}" data-${prefix}-solidbg="${c.hex}">
                <span class="queen-dot" style="background:${c.hex}; border:1px solid #64748b;"></span>${c.name}
              </button>
            `).join('')}
            <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:700; margin-left:4px;">
              <span>Renk Seç:</span>
              <input type="color" id="${prefix}CustomBgPicker" value="${esc(s.customBgColor || '#fff7ed')}" style="width:36px; height:28px; padding:0; border:1px solid var(--border); border-radius:6px; cursor:pointer;" />
            </label>
            <button type="button" class="btn btn-sm" id="${prefix}ClearSolidBg">🔄 Fotoğraflı Temaya Dön</button>
          </div>`)}
        ${acc('🪪 Sabit Çerçeve / Kart Rengi', s.customCardColor ? `<span class="queen-dot" style="background:${esc(s.customCardColor)}; border:1px solid #64748b;"></span>` : '', `
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${solidColors.map((c) => `
              <button type="button" class="btn btn-sm ${s.customCardColor === c.hex ? 'btn-primary' : ''}" data-${prefix}-cardbg="${c.hex}">
                <span class="queen-dot" style="background:${c.hex}; border:1px solid #64748b;"></span>${c.name}
              </button>
            `).join('')}
            <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:700; margin-left:4px;">
              <span>Çerçeve Rengi:</span>
              <input type="color" id="${prefix}CustomCardPicker" value="${esc(s.customCardColor || '#fffaf2')}" style="width:36px; height:28px; padding:0; border:1px solid var(--border); border-radius:6px; cursor:pointer;" />
            </label>
            <button type="button" class="btn btn-sm" id="${prefix}ClearCardBg">🔄 Varsayılan Çerçeve</button>
          </div>`)}
        ${acc(`🏞️ Arka Plan Sahneleri - ${scenes.length} Seçenek`, '', `
          <div class="theme-grid">
            ${scenes.map((sc) => `
              <button type="button" class="theme-option ${(s.backdropScene || 'nature') === sc.id ? 'active' : ''}" data-${prefix}-scene="${esc(sc.id)}">
                <div style="font-size:12.5px;">${esc(sc.name)}</div>
              </button>
            `).join('')}
          </div>`)}
        ${acc('🔆 Saydamlık, Bulanıklık & Gölgeleme Ayarları', '', `
          <div class="form-grid">
            <div class="field">
              <label>Ekran / Kart Saydamlığı: <strong id="${prefix}PanelOpacityVal">%${panelPct}</strong></label>
              <input type="range" id="${prefix}PanelOpacityRange" min="15" max="96" value="${panelPct}" />
            </div>
            <div class="field">
              <label>Arka Plan Bulanıklık (Blur): <strong id="${prefix}PanelBlurVal">${panelBlur} px</strong></label>
              <input type="range" id="${prefix}PanelBlurRange" min="0" max="20" step="1" value="${panelBlur}" />
            </div>
            <div class="field">
              <label>Yazıların Saydamlığı: <strong id="${prefix}TextOpacityVal">%${textPct}</strong></label>
              <input type="range" id="${prefix}TextOpacityRange" min="55" max="100" value="${textPct}" />
            </div>
            <div class="field">
              <label>Arı & Gölgeleme Yoğunluğu</label>
              <select id="${prefix}BeeDensitySelect">
                <option value="low" ${s.beeDensity === 'low' ? 'selected' : ''}>Sade (Hafif Gölge)</option>
                <option value="normal" ${(s.beeDensity || 'normal') === 'normal' ? 'selected' : ''}>Normal (Önerilen)</option>
                <option value="high" ${s.beeDensity === 'high' ? 'selected' : ''}>Bol Görselli (Belirgin)</option>
              </select>
            </div>
          </div>`)}
      </div>
    `;
    const fontPart = `
      <div class="field" style="margin-bottom:12px;">
        <label>🔤 Yazı Karakteri, Kalınlık & Bağımsız Yazı Rengi</label>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:4px;">
          <select id="${prefix}FontFamilySelect" style="padding:5px 8px; border-radius:8px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);">
            <option value='"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif' ${!s.fontFamily || String(s.fontFamily).includes('Segoe') ? 'selected' : ''}>Segoe UI (Modern)</option>
            <option value="Arial, Helvetica, sans-serif" ${String(s.fontFamily || '').includes('Arial') ? 'selected' : ''}>Arial (Klasik Net)</option>
            <option value="Verdana, Geneva, sans-serif" ${String(s.fontFamily || '').includes('Verdana') ? 'selected' : ''}>Verdana (Geniş)</option>
            <option value='Georgia, "Times New Roman", serif' ${String(s.fontFamily || '').includes('Georgia') ? 'selected' : ''}>Georgia (Kitap Serif)</option>
            <option value='"Trebuchet MS", sans-serif' ${String(s.fontFamily || '').includes('Trebuchet') ? 'selected' : ''}>Trebuchet MS</option>
            <option value='"Courier New", monospace' ${String(s.fontFamily || '').includes('Courier') ? 'selected' : ''}>Monospace (Teknik)</option>
          </select>
          <select id="${prefix}FontWeightSelect" style="padding:5px 8px; border-radius:8px; border:1px solid var(--border); background:var(--input-bg); color:var(--text);">
            <option value="300" ${String(s.fontWeight || '500') === '300' ? 'selected' : ''}>İnce Yazı</option>
            <option value="500" ${String(s.fontWeight || '500') === '500' ? 'selected' : ''}>Normal Yazı</option>
            <option value="700" ${String(s.fontWeight || '500') === '700' ? 'selected' : ''}>Kalın Yazı</option>
            <option value="800" ${String(s.fontWeight || '500') === '800' ? 'selected' : ''}>Çok Kalın</option>
          </select>
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:700;">
            <span>Yazı Rengi:</span>
            <input type="color" id="${prefix}FontColorPicker" value="${esc(s.fontColor || '#3b1f0b')}" style="width:34px; height:26px; padding:0; border:1px solid var(--border); border-radius:6px; cursor:pointer;" />
          </label>
          <button type="button" class="btn btn-sm" id="${prefix}ClearFontColor">Varsayılan Renk</button>
        </div>
      </div>

      <div class="field" style="margin-bottom:0;">
        <label>"Arıcılık Asistanım" Yanındaki Logo & Logo Alanı Rengi</label>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-top:4px; margin-bottom:6px;">
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; font-weight:700;">
            <span>🎨 Logo & Sol Üst Alan Rengi:</span>
            <input type="color" id="${prefix}LogoBgPicker" value="${esc(s.logoBgColor || '#ea580c')}" style="width:34px; height:26px; padding:0; border:1px solid var(--border); border-radius:6px; cursor:pointer;" />
          </label>
          <button type="button" class="btn btn-sm" id="${prefix}ClearLogoBg">Varsayılan Logo Rengi</button>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
          ${logos.map((lg) => `
            <button type="button" class="btn btn-sm ${(s.brandLogo || 'bee') === lg.id ? 'btn-primary' : ''}" data-${prefix}-logo="${esc(lg.id)}" title="${esc(lg.name)}">
              <span style="display:inline-flex; align-items:center; font-size:16px;">${lg.html}</span> ${esc(lg.name)}
            </button>
          `).join('')}
        </div>
      </div>
    `;
    if (section === 'theme') return themePart;
    if (section === 'font') return fontPart;
    return themePart + fontPart;
  }

  window.APIARY_FEATURES = {
    getDailyCareOptions,
    getDailyWeatherAdvice,
    renderLocationSelectorsHtml,
    renderWeatherAndDailyCareWidget,
    renderWebSearchTab,
    renderDailyNewsTab,
    renderScienceTab,
    renderGrantsTab,
    renderLegalUpdatesBlock,
    renderDetailedBeeRaces,
    renderAppearanceControlsHtml
  };
})();
