(function () {
  const BRAND_LOGOS = [
    { id: 'bee', name: 'Bal Arısı', html: '🐝' },
    { id: 'honey', name: 'Bal Kavanozu', html: '🍯' },
    { id: 'crown', name: 'Ana Arı Tacı', html: '👑' },
    { id: 'sunflower', name: 'Ayçiçeği', html: '🌻' },
    { id: 'pine', name: 'Çam Ormanı', html: '🌲' },
    { id: 'mountain', name: 'Yayla Dağı', html: '🏔️' },
    { id: 'blossom', name: 'Bahar Çiçeği', html: '🌸' },
    { id: 'cabin', name: 'Orman Evi', html: '🏡' },
    { id: 'snowflake', name: 'Kış & Kar', html: '❄️' },
    { id: 'tree', name: 'Yılbaşı Çamı', html: '🎄' },
    {
      id: 'hex-svg',
      name: 'Altın Petek Arma',
      html: '<svg viewBox="0 0 32 32" width="24" height="24"><polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="#fde047" stroke="#fff" stroke-width="2"/><polygon points="16,7 23,11 23,21 16,25 9,21 9,11" fill="#ea580c"/></svg>'
    },
    {
      id: 'hive-svg',
      name: 'Kovan Silueti',
      html: '<svg viewBox="0 0 32 32" width="24" height="24"><rect x="6" y="7" width="20" height="5" rx="2" fill="#fff"/><rect x="7" y="13" width="18" height="7" rx="1.5" fill="#fde047"/><rect x="7" y="21" width="18" height="7" rx="1.5" fill="#fed7aa"/><rect x="13" y="25" width="6" height="3" fill="#7c2d12"/></svg>'
    }
  ];

  const BACKDROP_SCENES = [
    { id: 'nature', name: 'Çiçek Tarlası & Kovanlar (Fotoğraf)', desc: 'Gerçek kır çiçekleri tarlası ve ahşap kovanlar fotoğrafı' },
    { id: 'sunflower', name: 'Ayçiçeği Tarlası & Kovanlar (Fotoğraf)', desc: 'Altın ayçiçeği tarlası kenarında ahşap kovanlar fotoğrafı' },
    { id: 'lavender', name: 'Lavanta Tarlası & Kovanlar (Fotoğraf)', desc: 'Gün batımında mor lavanta tarlası ve ahşap kovanlar fotoğrafı' },
    { id: 'citrus', name: 'Akdeniz Narenciye Bahçesi (Fotoğraf)', desc: 'Bahar çiçekli portakal/limon bahçesinde kovanlar fotoğrafı' },
    { id: 'honeycomb', name: 'Gerçek Bal Peteği (Makro Fotoğraf)', desc: 'Doğal bal damlalı gerçek bal peteği makro fotoğrafı' },
    { id: 'hives', name: 'Gerçekçi Arılık & Kovanlar (Fotoğraf)', desc: 'Yeşil çayırda çok katlı gerçek ahşap kovanlar fotoğrafı' },
    { id: 'forest', name: 'Derin Çam Ormanı & Işık (Fotoğraf)', desc: 'Sabah güneş ışınlarıyla gerçek çam ormanı fotoğrafı' },
    { id: 'cabins', name: 'Yayla Orman Evi & Kovanlar (Fotoğraf)', desc: 'Dağ eteğinde taş bacalı ahşap ev ve kovanlar fotoğrafı' },
    { id: 'rain', name: 'Yağmurlu Doğa (Fotoğraf + Yağmur)', desc: 'Sisli dağ çayırında yağmur damlaları animasyonu' },
    { id: 'snow', name: 'Kış & Kar Yağışı (Fotoğraf + Kar)', desc: 'Kar kaplı kovanlar, çamlar ve yağan kar taneleri' },
    { id: 'newyear', name: 'Yılbaşı Teması (Fotoğraf + Işık)', desc: 'Işıklı yılbaşı çam ağacı, karlı arılık ve kar yağışı' },
    { id: 'autumn', name: 'Sonbahar Kestane Ormanı (Fotoğraf)', desc: 'Kestane yaprakları ve süzülen sonbahar yaprakları' },
    { id: 'sunset', name: 'Gün Batımı & Altın Ufuk (Fotoğraf)', desc: 'Kızıl gün batımı, tepeler ve kovanlar fotoğrafı' },
    { id: 'spring-blossom', name: 'Bahar Kiraz Çiçekleri (Fotoğraf)', desc: 'Bahar çiçekleri ve uçuşan taç yapraklar' },
    { id: 'windy-meadow', name: 'Rüzgarlı Yayla & Bulutlar (Fotoğraf)', desc: 'Yayla çiçekleri ve esinti efekti' },
    { id: 'starry-night', name: 'Yıldızlı Gece & Ateş Böceği (Fotoğraf)', desc: 'Ay ışığı, fener aydınlatmalı kovanlar ve ateş böcekleri' },
    { id: 'house-hives-1', name: 'Ahşap Arılık Evi & Kovanlar 1', desc: 'Yeşil çayırda ahşap arı evi ve kovanların bir arada olduğu gerçek fotoğraf' },
    { id: 'house-hives-3', name: 'Bahçe Arılık Evi & Kovanlar 3', desc: 'Doğal bahçe içinde ahşap arılık kulübesi ve kovanlar fotoğrafı' },
    { id: 'house-hives-4', name: 'Yayla Arılık Evi & Kovanlar 4', desc: 'Doğa manzaralı arılık ve ahşap yapı fotoğrafı' },
    { id: 'house-hives-6', name: 'Kır Evi & Kovanlar 6', desc: 'Yeşillikler içinde arılık evi ve kovanlar fotoğrafı' },
    { id: 'real-cabin-1', name: 'Dağ Evi & Dağ Manzarası 1', desc: 'Yüksek dağ manzarasına karşı ahşap dağ evi fotoğrafı' },
    { id: 'real-cabin-2', name: 'Dağ Evi & Dağ Manzarası 2', desc: 'Yeşil yaylada dağ eteklerinde dağ evi fotoğrafı' },
    { id: 'real-cabin-3', name: 'Dağ Evi & Dağ Manzarası 3', desc: 'Alpler tarzı doğa içinde gerçek dağ evi fotoğrafı' },
    { id: 'real-cabin-4', name: 'Dağ Evi & Dağ Manzarası 4', desc: 'Zirvelere bakan huzurlu dağ kulübesi fotoğrafı' },
    { id: 'real-mountain-cabin-2', name: 'Dağ Eteklerinde Ahşap Ev', desc: 'Dağ manzaralı ahşap yayla evleri fotoğrafı' },
    { id: 'real-mountain-cabin-4', name: 'Orman İçi Ahşap Dağ Evi', desc: 'Ağaçlar arasında taş/ahşap dağ evi fotoğrafı' },
    { id: 'real-garden-1', name: 'Yemyeşil Bahçe Evi 1', desc: 'Çiçekli yemyeşil çimler içinde kır evi fotoğrafı' },
    { id: 'real-garden-2', name: 'Yemyeşil Bahçe Evi 2', desc: 'Doğal bahçe ve çiçekler arasında ev fotoğrafı' },
    { id: 'real-garden-4', name: 'Yemyeşil Bahçe Evi 4', desc: 'Kır bahçesi ve doğa içinde ev fotoğrafı' },
    { id: 'real-garden-house-2', name: 'Yeşil Bahçe Konağı', desc: 'Geniş yeşil bahçe ve ağaçlar içinde ev fotoğrafı' },
    { id: 'real-garden-house-3', name: 'Çim Bahçeli Yazlık Kır Evi', desc: 'Yemyeşil çimlerin içinde bahçe evi fotoğrafı' },
    { id: 'none', name: 'Temasız / Sade Arka Plan', desc: 'Dikkat dağıtmayan temiz, düz renk arka plan görünümü' }
  ];

  const SCENE_PHOTO_MAP = {
    nature: '../assets/scenes/nature.jpg',
    sunflower: '../assets/scenes/sunflower.jpg',
    lavender: '../assets/scenes/lavender.jpg',
    citrus: '../assets/scenes/citrus.jpg',
    honeycomb: '../assets/scenes/honeycomb.jpg',
    hives: '../assets/scenes/hives.jpg',
    forest: '../assets/scenes/forest.jpg',
    cabins: '../assets/scenes/cabins.jpg',
    rain: '../assets/scenes/rain.jpg',
    snow: '../assets/scenes/snow.jpg',
    newyear: '../assets/scenes/newyear.jpg',
    autumn: '../assets/scenes/autumn.jpg',
    sunset: '../assets/scenes/sunset.jpg',
    'spring-blossom': '../assets/scenes/spring-blossom.jpg',
    'windy-meadow': '../assets/scenes/nature.jpg',
    'starry-night': '../assets/scenes/night.jpg',
    'house-hives-1': '../assets/scenes/house_hives_1.jpg',
    'house-hives-3': '../assets/scenes/house_hives_3.jpg',
    'house-hives-4': '../assets/scenes/house_hives_4.jpg',
    'house-hives-6': '../assets/scenes/house_hives_6.jpg',
    'real-cabin-1': '../assets/scenes/real_cabin_1.jpg',
    'real-cabin-2': '../assets/scenes/real_cabin_2.jpg',
    'real-cabin-3': '../assets/scenes/real_cabin_3.jpg',
    'real-cabin-4': '../assets/scenes/real_cabin_4.jpg',
    'real-mountain-cabin-2': '../assets/scenes/real_mountain_cabin_2.jpg',
    'real-mountain-cabin-4': '../assets/scenes/real_mountain_cabin_4.jpg',
    'real-garden-1': '../assets/scenes/real_garden_1.jpg',
    'real-garden-2': '../assets/scenes/real_garden_2.jpg',
    'real-garden-4': '../assets/scenes/real_garden_4.jpg',
    'real-garden-house-2': '../assets/scenes/real_garden_house_2.jpg',
    'real-garden-house-3': '../assets/scenes/real_garden_house_3.jpg'
  };

  const THEME_PHOTO_MAP = {
    'orange-honey': '../assets/scenes/hives.jpg',
    'golden-nectar': '../assets/scenes/honeycomb.jpg',
    'chestnut-forest': '../assets/scenes/autumn.jpg',
    'lavender-meadow': '../assets/scenes/spring-blossom.jpg',
    'pine-highland': '../assets/scenes/forest.jpg',
    'night-apiary': '../assets/scenes/night.jpg',
    'sunflower-field': '../assets/scenes/nature.jpg',
    'mediterranean-citrus': '../assets/scenes/nature.jpg',
    'blacksea-mist': '../assets/scenes/rain.jpg',
    'winter-snow': '../assets/scenes/snow.jpg',
    'newyear-pine': '../assets/scenes/newyear.jpg',
    'sunset-amber': '../assets/scenes/sunset.jpg',
    'spring-cherry': '../assets/scenes/spring-blossom.jpg',
    'alpine-sky': '../assets/scenes/cabins.jpg'
  };

  function makeParticles(count, fn) {
    let out = '';
    for (let i = 0; i < count; i++) out += fn(i);
    return out;
  }

  function buildRealisticBeeSvg({ scale = 1, hasPollen = false, hasHoneyDrip = false, darkMode = false, idSuffix = '' }) {
    const strokeCol = darkMode ? '#fef3c7' : '#431407';
    const bodyGrad = darkMode ? '#f59e0b' : '#fbbf24';
    return `
      <svg class="realistic-bee-svg" viewBox="-40 -32 82 66" width="${Math.round(52 * scale)}" height="${Math.round(42 * scale)}">
        <defs>
          <radialGradient id="beeAb${idSuffix}" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fde047"/>
            <stop offset="60%" stop-color="${bodyGrad}"/>
            <stop offset="100%" stop-color="#b45309"/>
          </radialGradient>
        </defs>
        <g class="bee-wing-back">
          <ellipse cx="-8" cy="-14" rx="14" ry="8" transform="rotate(-28 -8 -14)" fill="rgba(255,255,255,0.72)" stroke="rgba(180,130,80,0.45)" stroke-width="1"/>
        </g>
        <g class="bee-wing-front">
          <ellipse cx="4" cy="-16" rx="15" ry="8.5" transform="rotate(18 4 -16)" fill="rgba(255,255,255,0.85)" stroke="rgba(180,130,80,0.5)" stroke-width="1"/>
        </g>
        <polygon points="-24,3 -31,4 -23,7" fill="#431407"/>
        <path d="M-10,12 L-14,21 M-2,13 L-4,22 M7,12 L9,21" stroke="${strokeCol}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        ${hasPollen ? `
          <circle cx="-14" cy="20" r="3.8" fill="#facc15" stroke="#ea580c" stroke-width="0.9"/>
          <circle cx="-4" cy="21" r="3.4" fill="#fb923c" stroke="#c2410c" stroke-width="0.9"/>
        ` : ''}
        <ellipse cx="-6" cy="4" rx="17" ry="12" fill="url(#beeAb${idSuffix})" stroke="#78350f" stroke-width="1.2"/>
        <path d="M-15,-4 Q-12,4 -15,12" stroke="#291506" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path d="M-6,-7 Q-3,4 -6,15" stroke="#291506" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M3,-6 Q5,4 3,14" stroke="#291506" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <circle cx="11" cy="3" r="8.5" fill="#78350f" stroke="#431407" stroke-width="1"/>
        <ellipse cx="10" cy="1" rx="5.5" ry="4" fill="rgba(217,119,6,0.45)"/>
        <circle cx="20" cy="1" r="7" fill="#431407"/>
        <ellipse cx="22" cy="-0.5" rx="2.3" ry="3.1" fill="#1c1917"/>
        <circle cx="22.8" cy="-1.3" r="0.9" fill="#ffffff"/>
        <path d="M21,-5 Q25,-14 31,-12 M18,-6 Q20,-15 26,-15" stroke="#431407" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <circle cx="31.5" cy="-12" r="1.4" fill="#f59e0b"/>
        ${hasHoneyDrip ? `
          <path d="M25,5 Q28,11 26,16" stroke="#f59e0b" stroke-width="2" fill="none" stroke-linecap="round" class="honey-drip-stream"/>
          <path d="M26,13 C28.5,16 28.5,20 26,20 C23.5,20 23.5,16 26,13 Z" fill="#fbbf24" stroke="#d97706" stroke-width="0.7" class="honey-drip-drop"/>
        ` : ''}
      </svg>
    `;
  }

  // Üst Çubuk (Topbar) Doğal Uçan Arılar (Gece modunda ateş böcekleri)
  function renderTopbarBees(phase = 'day', speedMult = 1, sceneId = 'nature') {
    const container = document.getElementById('topbarFlyingBees');
    if (!container) return;

    if (sceneId === 'none') {
      container.innerHTML = '';
      return;
    }

    const dur = (base) => (base / Math.max(0.4, Math.min(2.2, Number(speedMult || 1)))).toFixed(1);

    if (phase === 'night') {
      const fireflies = makeParticles(9, (i) => `
        <div class="topbar-firefly" style="left:${8 + i * 10}%; top:${14 + (i % 3) * 18}px; animation-delay:-${i * 0.6}s;"></div>
      `);
      container.innerHTML = fireflies;
      return;
    }

    const bees = [
      { cls: 'tb-bee-1', anim: 'flyNaturalA', sec: dur(17), delay: 0, pollen: true, honey: false, scale: 0.68 },
      { cls: 'tb-bee-2', anim: 'flyNaturalFlower', sec: dur(21), delay: -5, pollen: true, honey: true, scale: 0.64 },
      { cls: 'tb-bee-3', anim: 'flyNaturalHive', sec: dur(19), delay: -9, pollen: false, honey: true, scale: 0.70 },
      { cls: 'tb-bee-4', anim: 'flyNaturalB', sec: dur(23), delay: -13, pollen: true, honey: false, scale: 0.60 }
    ];

    container.innerHTML = bees.map((b, idx) => `
      <div class="flying-bee-svg-wrap ${b.cls}" style="animation: ${b.anim} ${b.sec}s ease-in-out infinite ${b.delay}s;">
        ${buildRealisticBeeSvg({ scale: b.scale, hasPollen: b.pollen, hasHoneyDrip: b.honey, idSuffix: `tb${idx}` })}
      </div>
    `).join('');
  }

  // Sol Bölüm (Sidebar) — Ayrı görsel yok, tam ekran arka fon fotoğrafının devamı görünür
  function renderSidebarThemeDecor() {
    const container = document.getElementById('sidebarBees');
    if (container) container.innerHTML = '';
  }

  function renderSceneBackdrop(sceneId, opts = {}) {
    const container = document.getElementById('sceneBackdrop');
    const beeBackdrop = document.getElementById('beeBackdrop');
    if (!container) return;

    // Eski çizimli arı/petek SVG katmanını tamamen gizle
    if (beeBackdrop) beeBackdrop.style.display = 'none';

    const id = sceneId || 'nature';
    const phase = opts.phase || 'day';
    const speedMult = Number(opts.speedMult || 1);
    const dur = (b) => (b / Math.max(0.4, Math.min(2.2, speedMult))).toFixed(1);

    // Temasız / sade seçenek
    if (id === 'none' || (opts.themeId && opts.themeId.startsWith('plain-'))) {
      document.documentElement.removeAttribute('data-scene-photo');
      container.innerHTML = '';
      return;
    }
    document.documentElement.setAttribute('data-scene-photo', 'true');

    let photoSrc = SCENE_PHOTO_MAP[id] || '../assets/scenes/nature.jpg';
    let photoClass = 'scene-photo';
    let scrimStyle = 'background: linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.10) 100%);';

    if (phase === 'night') {
      photoClass = 'scene-photo night-filter';
      scrimStyle = 'background: linear-gradient(180deg, rgba(15, 23, 42, 0.52) 0%, rgba(15, 23, 42, 0.30) 100%);';
    } else if (phase === 'sunset') {
      scrimStyle = 'background: linear-gradient(180deg, rgba(234, 88, 12, 0.18) 0%, rgba(124, 45, 18, 0.14) 100%);';
    }

    let overlayHtml = '';

    if (phase === 'night' || id === 'starry-night') {
      overlayHtml += makeParticles(18, (i) => `
        <div class="firefly-dot" style="left:${(i * 19 + 6) % 94}%; top:${(i * 13 + 28) % 66}%; animation-duration:${dur(5 + (i % 4))}s; animation-delay:-${(i * 0.45).toFixed(1)}s;"></div>
      `);
    }

    if (id === 'rain') {
      overlayHtml += makeParticles(38, (i) => `
        <div class="rain-drop" style="left:${(i * 13 + 3) % 99}%; animation-duration:${(0.75 + (i % 5) * 0.14) / Math.max(0.6, speedMult)}s; animation-delay:-${(i * 0.18).toFixed(2)}s;"></div>
      `);
    } else if (id === 'snow' || id === 'newyear') {
      overlayHtml += makeParticles(30, (i) => `
        <div class="snow-flake" style="left:${(i * 17 + 4) % 98}%; font-size:${10 + (i % 3) * 4}px; animation-duration:${dur(6 + (i % 5))}s; animation-delay:-${(i * 0.4).toFixed(1)}s;">❄</div>
      `);
    } else if (id === 'autumn' && phase !== 'night') {
      const leaves = ['🍂', '🍁', '🍃'];
      overlayHtml += makeParticles(16, (i) => `
        <div class="autumn-leaf" style="left:${(i * 19 + 5) % 95}%; font-size:${15 + (i % 3) * 4}px; animation-duration:${dur(7 + (i % 4))}s; animation-delay:-${(i * 0.6).toFixed(1)}s;">${leaves[i % 3]}</div>
      `);
    } else if (id === 'spring-blossom' && phase !== 'night') {
      overlayHtml += makeParticles(18, (i) => `
        <div class="blossom-petal" style="left:${(i * 17 + 5) % 96}%; animation-duration:${dur(7 + (i % 4))}s; animation-delay:-${(i * 0.5).toFixed(1)}s;">🌸</div>
      `);
    }

    if (phase !== 'night' && (id === 'nature' || id === 'hives' || id === 'honeycomb' || id === 'sunset')) {
      overlayHtml += [
        { cls: 'bg-bee-1', dur: dur(22), delay: 0, pollen: true, honey: true, scale: 0.72 },
        { cls: 'bg-bee-2', dur: dur(26), delay: -8, pollen: true, honey: false, scale: 0.66 },
        { cls: 'bg-bee-3', dur: dur(24), delay: -14, pollen: false, honey: true, scale: 0.68 }
      ].map((b, i) => `
        <div class="scene-flying-bee ${b.cls}" style="animation-duration:${b.dur}s; animation-delay:${b.delay}s;">
          ${buildRealisticBeeSvg({ scale: b.scale, hasPollen: b.pollen, hasHoneyDrip: b.honey, idSuffix: `sc${i}` })}
        </div>
      `).join('');
    }

    container.innerHTML = `
      <img class="${photoClass}" src="${photoSrc}" alt="" />
      <div class="scene-photo-scrim" style="${scrimStyle}"></div>
      ${overlayHtml}
    `;
  }

  window.APIARY_SCENES = {
    BRAND_LOGOS,
    BACKDROP_SCENES,
    renderSceneBackdrop,
    renderSidebarThemeDecor,
    renderTopbarBees
  };
})();
