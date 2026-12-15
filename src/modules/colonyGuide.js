(function (root) {
  'use strict';

  const U = (root && root.ARICILIK_UTILS) || {};
  const escapeHtml = U.escapeHtml || ((v) => String(v == null ? '' : v));
  const todayIso = U.todayIso || (() => new Date().toISOString().slice(0, 10));
  const addDaysIso = U.addDaysIso || ((iso) => String(iso || ''));
  const formatDateTr = U.formatDateTr || ((iso) => String(iso || '—'));

  function getQueenColor(year) {
    const digit = Number(year) % 10;
    if (digit === 1 || digit === 6) return { name: 'Beyaz', hex: '#f8fafc', border: '#94a3b8' };
    if (digit === 2 || digit === 7) return { name: 'Sarı', hex: '#facc15', border: '#ca8a04' };
    if (digit === 3 || digit === 8) return { name: 'Kırmızı', hex: '#ef4444', border: '#b91c1c' };
    if (digit === 4 || digit === 9) return { name: 'Yeşil', hex: '#22c55e', border: '#15803d' };
    return { name: 'Mavi', hex: '#3b82f6', border: '#1d4ed8' };
  }

  function computeHiveHealthScore(state, hive, getHiveTotalFramesFn) {
    let score = 75;
    const total = typeof getHiveTotalFramesFn === 'function' ? getHiveTotalFramesFn(hive) : 0;
    if (total >= 8) score += 15;
    else if (total >= 5) score += 8;
    else if (total <= 3) score -= 18;

    const latestInsp = ((state.data && state.data.inspections) || [])
      .filter((i) => i.hiveId === hive.id)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
    if (latestInsp) {
      if (latestInsp.queenSeen) score += 5;
      if (latestInsp.freshEggs) score += 5;
      if (latestInsp.foodStock === 'Yetersiz') score -= 15;
      if (latestInsp.swarmCells) score -= 8;
      if (latestInsp.diseaseSign && latestInsp.diseaseSign !== 'Yok') score -= 20;
    }
    if (hive.healthFlag === 'red') score -= 25;
    else if (hive.healthFlag === 'orange') score -= 12;
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  function renderDiseases(state, K) {
    const selected = state.selectedDiseaseSymptoms;
    const search = state.diseaseSearch.trim().toLowerCase();
    const varroaLogs = [...(state.data.varroaLogs || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const hives = state.data.hives || [];
    const flaggedHives = hives.filter((h) => h.healthFlag === 'red' || h.healthFlag === 'orange');

    const filtered = K.DISEASES.map((d) => {
      const matchCount = selected.filter((tag) => d.symptomsTags.includes(tag)).length;
      return { d, matchCount };
    }).filter(({ d, matchCount }) => {
      const matchesSearch =
        !search ||
        d.name.toLowerCase().includes(search) ||
        d.symptoms.toLowerCase().includes(search) ||
        d.action.toLowerCase().includes(search);
      const matchesTag = selected.length === 0 || matchCount > 0;
      return matchesSearch && matchesTag;
    }).sort((a, b) => b.matchCount - a.matchCount).map((x) => x.d);

    return `
      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h3 class="card-title">🚩 Kovan Sağlık Bayrakları & Malzeme Aktarım Güvenliği</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Tedavi altındaki veya riskli kovanları Kırmızı/Turuncu bayrakla işaretleyin; çıta/polen tuzağı aktarımında bulaşma uyarısı alın</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary" id="btnTransferCheck">🔄 Çıta / Malzeme Aktarım Kontrolü</button>
        </div>
        ${flaggedHives.length > 0 ? `
          <div class="alert-box danger" style="margin-bottom:10px;">
            <h4>⛔ Bayraklı Kovanlar Mevcut (${flaggedHives.length} Kovan) — Malzeme Aktarmayın!</h4>
            <p>${flaggedHives.map((fh) => `${fh.name} (${fh.healthFlag === 'red' ? '🚩 Kırmızı' : '🟧 Turuncu'}${fh.healthFlagReason ? ': ' + fh.healthFlagReason : ''})`).join(' · ')}</p>
          </div>
        ` : ''}
        <div class="grid-3" style="margin-bottom:0;">
          ${hives.map((h) => `
            <div class="timeline-row" style="margin-bottom:0;">
              <div>
                <strong>${escapeHtml(h.name)}</strong>
                <div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(h.healthFlagReason || 'Sağlık durumu normal')}</div>
              </div>
              <select data-set-flag="${escapeHtml(h.id)}" style="padding:4px 6px; border-radius:7px; border:1px solid var(--border); background:var(--input-bg); color:var(--text); font-size:12px;">
                <option value="none" ${!h.healthFlag || h.healthFlag === 'none' ? 'selected' : ''}>✓ Normal</option>
                <option value="orange" ${h.healthFlag === 'orange' ? 'selected' : ''}>🟧 Turuncu (Risk)</option>
                <option value="red" ${h.healthFlag === 'red' ? 'selected' : ''}>🚩 Kırmızı (Tedavi)</option>
              </select>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🌿 Varroa Esans Yağları & Doğal Mücadele Takibi</h3>
          <button class="btn btn-sm btn-primary" id="btnAddVarroaInline">+ Esans Yağı / Doğal Uygulama</button>
        </div>
        <div class="alert-box info" style="margin-bottom:12px;">
          <h4>🌿 İlaçsız Doğal Mücadele & Kalıntı Kontrolü</h4>
          <p>Kekik, nane, okaliptüs gibi esans yağları ve pudra şekeri/biyoteknik yöntemler balda kalıntı bırakmaz. Uygulama girildiğinde sistem tekrar gününü otomatik hatırlatır.</p>
        </div>
        <details style="margin-bottom:12px; background:rgba(21,128,61,0.06); border:1px solid rgba(21,128,61,0.25); border-radius:10px; padding:10px 12px;">
          <summary style="cursor:pointer; font-weight:700; color:var(--heading);">📖 Doğal Varroa Mücadele Yöntemleri Rehberi (Açmak için tıklayın)</summary>
          <div style="margin-top:10px; display:grid; gap:8px;">
            ${(K.NATURAL_VARROA_METHODS || []).map((nm) => `
              <div class="alert-box success" style="margin:0;">
                <h4>${escapeHtml(nm.title)}</h4>
                <p>${escapeHtml(nm.detail)}</p>
              </div>
            `).join('')}
          </div>
        </details>
        ${varroaLogs.length === 0 ? '<p style="margin:0;">Henüz kayıtlı Varroa uygulaması yok.</p>' : `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Tarih</th><th>Kovan</th><th>Yöntem / Ürün</th><th>Tekrar Dozu</th><th>Bal Arınma Tarihi</th><th>Notlar</th><th></th></tr></thead>
              <tbody>
                ${varroaLogs.map((v) => {
                  const hive = state.data.hives.find((h) => h.id === v.hiveId);
                  const nextDose = Number(v.repeatDays) > 0 ? formatDateTr(addDaysIso(v.date, v.repeatDays)) : '—';
                  const clearIso = Number(v.withdrawalDays) > 0 ? addDaysIso(v.date, v.withdrawalDays) : '';
                  const isClear = !clearIso || todayIso() >= clearIso;
                  return `
                    <tr>
                      <td>${formatDateTr(v.date)}</td>
                      <td><strong>${escapeHtml(hive ? hive.name : 'Tüm Arılık')}</strong></td>
                      <td>${escapeHtml(v.method)}</td>
                      <td>${nextDose}</td>
                      <td>${clearIso ? `<span class="badge ${isClear ? 'badge-green' : 'badge-red'}">${formatDateTr(clearIso)} ${isClear ? '✓ Doldu' : '⛔ Bekle'}</span>` : '<span class="badge badge-green">Kalıntısız</span>'}</td>
                      <td>${escapeHtml(v.notes || '—')}</td>
                      <td><button class="btn btn-sm btn-danger" data-del-varroa="${escapeHtml(v.id)}">Sil</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header">
          <h3 class="card-title">🔎 Erken Uyarı: Sahada Belirti Kontrol Asistanı</h3>
          ${selected.length > 0 || state.diseaseSearch ? '<button class="btn btn-sm" id="btnClearSymptoms">Seçimleri Temizle</button>' : ''}
        </div>
        <p style="margin:0 0 10px; font-size:13px; color:var(--text-muted);">
          Sahada gördüğünüz belirtileri seçin; olası hastalık tabloları eşleşme sırasına göre sıralansın ve ilk bakılacak fiziksel işaretler gösterilsin:
        </p>
        <div class="chip-list">
          ${K.SYMPTOM_TAGS.map((tag) => `
            <div class="chip ${selected.includes(tag.id) ? 'selected' : ''}" data-symptom="${escapeHtml(tag.id)}">
              ${escapeHtml(tag.label)}
            </div>
          `).join('')}
        </div>
        <div class="field" style="max-width:360px; margin-bottom:0;">
          <input type="text" id="diseaseSearchInput" placeholder="Hastalık veya belirti ara (ör. çürük yavru, varroa, ishal)..." value="${escapeHtml(state.diseaseSearch)}" />
        </div>
      </div>

      <div class="grid-2">
        ${filtered.length === 0 ? '<div class="card"><p>Eşleşen hastalık kaydı bulunamadı.</p></div>' : filtered.map((d) => `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">${escapeHtml(d.name)}</h3>
              <span class="badge ${d.severity.includes('Acil') || d.severity.includes('Çok') ? 'badge-red' : 'badge-amber'}">${escapeHtml(d.severity)}</span>
            </div>
            <p style="font-size:12.5px; color:var(--text-muted); margin:0 0 8px;"><strong>Kategori:</strong> ${escapeHtml(d.category)}</p>
            <p style="font-size:13px; margin:0 0 8px;"><strong>Belirtileri:</strong> ${escapeHtml(d.symptoms)}</p>
            ${Array.isArray(d.fieldChecks) && d.fieldChecks.length > 0 ? `
              <div class="alert-box info" style="margin:8px 0;">
                <h4>🔍 Sahada İlk Bakmanız Gereken Fiziksel İşaretler</h4>
                <ul class="clean-list" style="font-size:12.5px; margin-top:4px;">
                  ${d.fieldChecks.map((fc) => `<li>${escapeHtml(fc)}</li>`).join('')}
                </ul>
              </div>
            ` : ''}
            <div class="alert-box success" style="margin:8px 0;">
              <h4>Ne Yapmalı?</h4>
              <p>${escapeHtml(d.action)}</p>
            </div>
            <div class="alert-box danger" style="margin:0;">
              <h4>Dikkat!</h4>
              <p>${escapeHtml(d.warning)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderGuideSection(state, K, F, section) {
    const q = (state.guideSearch || '').trim().toLowerCase();
    const currentYear = new Date().getFullYear();
    const currentColor = getQueenColor(currentYear);

    const items = K.ENCYCLOPEDIA.filter((item) => {
      const secOk = item.section === section;
      const textOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.points.some((p) => p.toLowerCase().includes(q));
      return secOk && textOk;
    });

    let topHtml = '';
    if (section === 'basics') {
      topHtml = `
        <div class="grid-2" style="margin-bottom:18px;">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">🐝 Arı Bireyleri & Gelişim Takvimi (16–21–24 Kuralı)</h3>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Birey</th><th>Yumurta</th><th>Larva</th><th>Kapalı</th><th>Toplam</th><th>Ömür & Görev</th></tr>
                </thead>
                <tbody>
                  ${K.BROOD_DEVELOPMENT.map((b) => `
                    <tr>
                      <td><strong>${escapeHtml(b.caste)}</strong></td>
                      <td>${b.eggDays} g</td>
                      <td>${b.larvaDays} g</td>
                      <td>${b.cappedDays} g</td>
                      <td><span class="badge badge-amber">${b.totalDays} gün</span></td>
                      <td style="font-size:12px;"><strong>${escapeHtml(b.lifespan)}</strong><br><span style="color:var(--text-muted);">${escapeHtml(b.role)}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">📏 Langstroth & Dadant Kovan / Çıta Ölçüleri</h3>
            </div>
            ${K.HIVE_SPECS.map((sp) => `
              <div class="timeline-row">
                <div><strong>${escapeHtml(sp.label)}</strong><div style="font-size:12px; color:var(--text-muted);">${escapeHtml(sp.value)}</div></div>
              </div>
            `).join('')}
          </div>
        </div>

        ${F.renderDetailedBeeRaces()}
      `;
    } else if (section === 'management') {
      topHtml = `
        <div class="card" style="margin-bottom:18px;">
          <div class="card-header">
            <h3 class="card-title">🎨 Uluslararası Ana Arı Boyama Renk Kodları (5 Yıllık Sistem)</h3>
            <span class="badge badge-amber">${currentYear} Yılı Rengi: ${escapeHtml(currentColor.name)}</span>
          </div>
          <div class="grid-3" style="margin-bottom:0;">
            ${K.QUEEN_COLORS.map((c) => `
              <div class="timeline-row" style="margin-bottom:0;">
                <div>
                  <span class="queen-dot" style="background:${c.hex}; width:14px; height:14px; vertical-align:middle;"></span>
                  <strong>${escapeHtml(c.color)}</strong> — ${escapeHtml(c.digits)}
                </div>
                <span class="badge badge-gray">${escapeHtml(c.example)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (section === 'products') {
      topHtml = `
        <div class="card" style="margin-bottom:18px;">
          <div class="card-header">
            <h3 class="card-title">🧪 Türk Gıda Kodeksi Bal Tebliği — Resmi Kalite Sınırları</h3>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Parametre</th><th>Yasal Sınır</th><th>Arıcı İçin Anlamı</th></tr></thead>
              <tbody>
                ${K.HONEY_STANDARDS.map((st) => `
                  <tr>
                    <td><strong>${escapeHtml(st.param)}</strong></td>
                    <td><span class="badge badge-amber">${escapeHtml(st.limit)}</span></td>
                    <td style="font-size:12.5px; color:var(--text-muted);">${escapeHtml(st.note)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (section === 'legal') {
      topHtml = `
        ${F.renderLegalUpdatesBlock(state)}
        <div class="alert-box danger" style="margin-bottom:18px;">
          <h4>⚖️ Hatırlatma: Yasal Kayıt (AKS) ve Hastalık Bildirimi</h4>
          <p>Türkiye’de Arıcılık Yönetmeliği gereği kovanların <strong>TÜRKVET / AKS</strong> sistemine kayıtlı, sarı plastik kovan plakalı (55×95 mm) olması ve <strong>Amerikan Yavru Çürüklüğü / Küçük Kovan Böceği</strong> gibi bulaşıcı hastalıkların derhal Tarım ve Orman İl/İlçe Müdürlüklerine bildirilmesi zorunludur.</p>
        </div>
      `;
    }

    return `
      <div class="card card-soft" style="margin-bottom:16px;">
        <div class="card-header" style="margin-bottom:0;">
          <div>
            <h3 class="card-title">🔎 Bu Bölümde Ara</h3>
            <span style="font-size:12.5px; color:var(--text-muted);">Tarım Bakanlığı rehberleri, arıcılık teknikleri ve kodeks standartlarından derlenen pratik bilgiler</span>
          </div>
          <div class="field" style="min-width:270px; margin-bottom:0;">
            <input type="text" id="guideSearchInput" placeholder="Bu sekmede ara..." value="${escapeHtml(state.guideSearch)}" />
          </div>
        </div>
      </div>

      ${topHtml}

      <div class="grid-2">
        ${items.length === 0 ? '<div class="card"><p>Aradığınız kelimeyle eşleşen madde bulunamadı.</p></div>' : items.map((item) => `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">${escapeHtml(item.title)}</h3>
              <span class="badge badge-amber">${escapeHtml(item.category)}</span>
            </div>
            <p style="font-size:13px; color:var(--text-muted); margin:0 0 10px;">${escapeHtml(item.summary)}</p>
            <ul class="clean-list" style="font-size:13px;">
              ${item.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    `;
  }

  const api = {
    getQueenColor,
    computeHiveHealthScore,
    renderDiseases,
    renderGuideSection
  };

  if (root && typeof root === 'object') {
    root.APIARY_COLONY_GUIDE = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
