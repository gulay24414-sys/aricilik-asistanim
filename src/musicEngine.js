(function () {
  const TRACKS = [
    { id: 'classical-canon', name: '🎻 Pachelbel — Re Majör Kanon (Tam Eser)', desc: 'Tam çok bölümlü Re Majör Kanon — tema, 8lik, 16lık ve yaylı varyasyonları' },
    { id: 'classical-moonlight', name: '🌙 Beethoven — Ay Işığı Sonatı (Tam Bölüm)', desc: 'Tam gelişimli C# minör arpejler ve ana tema melodisi' },
    { id: 'classical-clairdelune', name: '✨ Debussy — Clair de Lune (Tam Eser)', desc: 'Giriş, ana tema ve arpejli orta bölüm dahil tam düzenleme' },
    { id: 'classical-jesu', name: '🎼 J.S. Bach — Jesu, Joy of Man\'s Desiring', desc: 'Akıcı üçlemeli yaylılar ve huzurlu barok koral melodisi' },
    { id: 'classical-bach', name: '🎹 J.S. Bach — Do Majör Prelüd (Tam Eser)', desc: 'BWV 846 — Baştan sona tam akor ilerleyişi ve kadans' },
    { id: 'classical-air', name: '🎻 J.S. Bach — Air on the G String (Tam)', desc: 'Re Majör orkestral süitten tam yaylı ve çello aryası' },
    { id: 'classical-gymnopedie', name: '🎹 Erik Satie — Gymnopédie No. 1 (Tam)', desc: 'A ve B bölümleriyle tam sakin piyano valsi' },
    { id: 'classical-gnossienne', name: '🕯️ Erik Satie — Gnossienne No. 1 (Tam)', desc: 'Tam gelişimli meditatif piyano düzenlemesi' },
    { id: 'classical-chopin', name: '🌃 Chopin — Noktürn Op. 9 No. 2 (Tam)', desc: 'Ana tema, süslemeli tekrar ve romantik final bölümü' },
    { id: 'classical-raindrop', name: '🌧️ Chopin — Yağmur Damlası Prelüdü (Tam)', desc: 'Aydınlık Db majör ve dramatik C# minör orta bölümüyle' },
    { id: 'classical-vivaldi', name: '🌸 Vivaldi — İlkbahar (Tam Tema)', desc: 'Keman ve yaylılarla neşeli barok konçerto bölümleri' },
    { id: 'classical-largo', name: '❄️ Vivaldi — Kış Largo (Tam)', desc: 'Pizzicato yağmur eşliğinde tam keman solosu' },
    { id: 'classical-mozart', name: '☀️ Mozart — Küçük Bir Gece Müziği (Tam)', desc: 'Ana tema, köprü ve ikinci temasıyla tam serenat' },
    { id: 'classical-elise', name: '🍂 Beethoven — Für Elise (Tam Rondo)', desc: 'A-B-A-C-A bölümleriyle tam piyano düzenlemesi' },
    { id: 'classical-swan', name: '🦢 Saint-Saëns — Kuğu (Le Cygne Tam)', desc: 'Arp dalgaları üzerinde tam çello solosu' },
    { id: 'classical-schubert', name: '🕊️ Schubert — Ave Maria (Tam)', desc: 'Tam arp eşliği ve yaylı melodisi' },
    { id: 'classical-brahms', name: '🌟 Brahms — Ninni (Tam)', desc: 'İki kıtalık tam sakin piyano ve arp ninnisi' },
    { id: 'classical-handel', name: '👑 Handel — Su Müziği (Air in F)', desc: 'Saray yaylılarıyla görkemli ve huzurlu barok eser' },
    { id: 'classical-albinoni', name: '🎻 Albinoni — Sol Minör Adagio', desc: 'Derin çello basları üzerinde dokunaklı yaylı melodisi' },
    { id: 'snowglobe-castle', name: '🔮 Kar Küresi — Castle In The Sky', desc: 'Müzik kutusu (Kar Küresi) tınısıyla tam Carrying You melodisi' },
    { id: 'snowglobe-wedding', name: '🔮 Kar Küresi — Wedding Of Love', desc: 'Müzik kutusu (Kar Küresi) tınısıyla Mariage d\'Amour tam aranjmanı' },
    { id: 'snowglobe-river', name: '🔮 Kar Küresi — River Flows In You', desc: 'Müzik kutusu tınısıyla Yiruma — River Flows In You melodisi' },
    { id: 'snowglobe-kissrain', name: '🔮 Kar Küresi — Kiss The Rain', desc: 'Müzik kutusu tınısıyla Yiruma — Kiss The Rain melodisi' },
    { id: 'snowglobe-lovestory', name: '🔮 Kar Küresi — Love Story', desc: 'Müzik kutusu tınısıyla klasik Love Story nostaljisi' },
    { id: 'snowglobe-amour', name: '🔮 Kar Küresi — A Comme Amour', desc: 'Müzik kutusu tınısıyla Richard Clayderman — A Comme Amour' },
    { id: 'snowglobe-edelweiss', name: '🔮 Kar Küresi — Edelweiss', desc: 'Müzik kutusu tınısıyla sakin Edelweiss valsi' },
    { id: 'apiary-morning', name: '🐝 Arılık Sabahı & Kuşlar (Doğa)', desc: 'Sabah esintisi ve gerçekçi kuş cıvıltıları' },
    { id: 'stream-rain', name: '💧 Dere & Yağmur Huzuru (Doğa)', desc: 'Akarsu şırıltısı ve yumuşak yağmur sesi' },
    { id: 'night-crickets', name: '🦗 Gece Cırcırları (Doğa)', desc: 'Gece doğasında sakin cırcır böceği korosu' }
  ];

  let ctx = null;
  let masterGain = null;
  let reverbNode = null;
  let isPlaying = false;
  let currentTrack = 'classical-canon';
  let volume = 0.35;
  let activeNodes = [];
  let timers = [];
  let pendingTimeouts = [];
  let switchTimer = null;
  let trackSessionId = 0;
  let trackGain = null;

  let cricketTimer = null;
  let cricketGain = null;
  let cricketsActive = false;
  let customTracks = [];
  let customAudioEl = null;

  function getAllTracks() {
    return [...TRACKS, ...customTracks];
  }

  function toFileUrl(filePath) {
    const norm = String(filePath || '').replace(/\\/g, '/');
    return norm.startsWith('file://') ? norm : encodeURI('file:///' + norm.replace(/^\/+/, ''));
  }

  function stopCustomAudio() {
    if (customAudioEl) {
      try {
        customAudioEl.pause();
        customAudioEl.src = '';
      } catch (_e) {}
    }
  }

  const NOTE_MAP = {
    C2: 65.41, 'C#2': 69.30, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, 'F#2': 92.50, G2: 98.00, 'G#2': 103.83, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, 'C#3': 138.59, Db3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, 'F#3': 185.00, Gb3: 185.00, G3: 196.00, 'G#3': 207.65, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, 'C#4': 277.18, Db4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, 'F#4': 369.99, Gb4: 369.99, G4: 392.00, 'G#4': 415.30, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, 'C#5': 554.37, Db5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, 'F#5': 739.99, Gb5: 739.99, G5: 783.99, 'G#5': 830.61, Ab5: 830.61, A5: 880.00, Bb5: 932.33, B5: 987.77,
    C6: 1046.50, D6: 1174.66, Eb6: 1244.51, E6: 1318.51, F6: 1396.91, G6: 1567.98
  };

  function freqOf(note) {
    return typeof note === 'number' ? note : (NOTE_MAP[note] || 0);
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0;

      const masterWarmth = ctx.createBiquadFilter();
      masterWarmth.type = 'lowpass';
      masterWarmth.frequency.value = 3400;
      masterGain.connect(masterWarmth);
      masterWarmth.connect(ctx.destination);

      const delay = ctx.createDelay(1.2);
      delay.delayTime.value = 0.29;
      const fb = ctx.createGain();
      fb.gain.value = 0.34;
      const damp = ctx.createBiquadFilter();
      damp.type = 'lowpass';
      damp.frequency.value = 1650;
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      damp.connect(masterWarmth);
      reverbNode = delay;

      cricketGain = ctx.createGain();
      cricketGain.gain.value = 0.16;
      cricketGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function clearActive() {
    trackSessionId += 1;
    if (switchTimer) {
      clearTimeout(switchTimer);
      switchTimer = null;
    }
    timers.forEach((t) => clearInterval(t));
    timers = [];
    pendingTimeouts.forEach((t) => clearTimeout(t));
    pendingTimeouts = [];
    activeNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch (_e) {}
    });
    activeNodes = [];
    if (trackGain) {
      try { trackGain.disconnect(); } catch (_e) {}
      trackGain = null;
    }
    stopCustomAudio();
  }

  function scheduleLater(fn, delayMs, sid = trackSessionId) {
    const id = setTimeout(() => {
      pendingTimeouts = pendingTimeouts.filter((x) => x !== id);
      if (isPlaying && sid === trackSessionId) fn();
    }, delayMs);
    pendingTimeouts.push(id);
    return id;
  }

  function playInstrumentNote(audioCtx, dest, note, duration = 0.9, gainPeak = 0.10, instrument = 'piano') {
    if (!isPlaying || !note) return;
    const f = freqOf(note);
    if (!f) return;
    const now = audioCtx.currentTime + (Math.random() * 0.01);

    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const osc3 = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    if (instrument === 'strings' || instrument === 'cello') {
      const isCello = instrument === 'cello';
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(f, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(f * 1.0022, now);
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(f * 0.9982, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isCello ? Math.min(1400, f * 3.8) : Math.min(2400, f * 4.2), now);
      const att = Math.min(0.22, duration * 0.25);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + att);
      gain.gain.setValueAtTime(gainPeak * 0.85, now + Math.max(att + 0.05, duration * 0.72));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.22);
    } else if (instrument === 'harp' || instrument === 'guitar') {
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(f, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(f * 2, now);
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(f * 3, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2900, f * 4.8), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.25), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.15);
    } else if (instrument === 'pizzicato') {
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(f, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(f * 2, now);
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(f, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2000, f * 4), now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.min(0.45, duration));
    } else if (instrument === 'musicbox') {
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(f, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(f * 2, now);
      osc3.type = 'triangle';
      osc3.frequency.setValueAtTime(f * 4, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(6200, f * 6.5), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(900, f * 1.8), now + duration + 0.35);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.45);
    } else {
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(f, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(f * 2, now);
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(f * 1.0012, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(2800, f * 5.2), now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(240, f * 1.25), now + duration + 0.2);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.25);
    }

    const g2 = audioCtx.createGain();
    g2.gain.value = instrument === 'strings' || instrument === 'cello' ? 0.55 : 0.24;
    const g3 = audioCtx.createGain();
    g3.gain.value = instrument === 'harp' ? 0.08 : 0.22;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc3.connect(g3);
    g3.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    const stopAt = now + duration + 0.35;
    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  function startStepSequencer(audioCtx, dest, stepMs, steps, onStep) {
    let step = 0;
    let lastRunAt = Date.now();
    const run = () => {
      if (!isPlaying) return;
      const nowMs = Date.now();
      // Pencere simge durumundan geri açıldığında biriken/geciken adımları atla (titremeyi önler)
      if (nowMs - lastRunAt > stepMs * 2.2) {
        lastRunAt = nowMs;
        return;
      }
      lastRunAt = nowMs;
      onStep(steps[step % steps.length], step);
      step++;
    };
    run();
    const id = setInterval(run, stepMs);
    timers.push(id);
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !masterGain || !isPlaying) return;
    if (document.hidden) {
      masterGain.gain.setTargetAtTime(volume * 0.85, ctx.currentTime, 0.05);
    } else {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.08);
    }
  });

  // --- DOĞA SESLERİ ---
  function createNoiseBuffer(audioCtx, seconds = 5, color = 'pink') {
    const bufferSize = audioCtx.sampleRate * seconds;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (color === 'brown') {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.5;
      } else {
        b0 = 0.99765 * b0 + white * 0.0990460;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }
    }
    return buffer;
  }

  function addDynamicWind(audioCtx, dest, { color = 'pink', baseFreq = 450, lfoRate = 0.11, gainVal = 0.09 }) {
    const src = audioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(audioCtx, 5, color);
    src.loop = true;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = baseFreq;
    filter.Q.value = 0.85;

    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = lfoRate;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = baseFreq * 0.45;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = audioCtx.createGain();
    gain.gain.value = gainVal;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
    lfo.start();
    activeNodes.push(src, filter, lfo, lfoGain, gain);
  }

  function playBirdChirp(audioCtx, dest) {
    if (!isPlaying) return;
    const now = audioCtx.currentTime;
    const syllables = 2 + Math.floor(Math.random() * 3);
    for (let s = 0; s < syllables; s++) {
      const t0 = now + s * 0.13;
      const base = 2200 + Math.random() * 1400;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base, t0);
      osc.frequency.exponentialRampToValueAtTime(base * (1.28 + Math.random() * 0.2), t0 + 0.055);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, t0 + 0.10);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      osc.connect(g);
      g.connect(dest);
      if (reverbNode) g.connect(reverbNode);
      osc.start(t0);
      osc.stop(t0 + 0.12);
    }
  }

  function playSingleCricketChirp(audioCtx, dest, vol = 0.04) {
    const now = audioCtx.currentTime;
    const pulses = 3 + Math.floor(Math.random() * 2);
    const freq = 4150 + Math.random() * 260;
    for (let i = 0; i < pulses; i++) {
      const t = now + i * 0.042;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
      osc.connect(g);
      g.connect(dest);
      osc.start(t);
      osc.stop(t + 0.032);
    }
  }

  // Yardımcı: nota dizisinden adım listesi üret
  function expandSequence(bars, stepPerChord = 4) {
    const out = [];
    bars.forEach((b) => {
      for (let i = 0; i < stepPerChord; i++) {
        out.push({
          bass: i === 0 ? b.bass : null,
          arp: b.arp ? b.arp[i % b.arp.length] : null,
          mel: b.mel ? b.mel[i] : null,
          mel2: b.mel2 ? b.mel2[i] : null,
          d: b.d || 0.7
        });
      }
    });
    return out;
  }

  function buildTrack(trackId) {
    clearActive();
    const custom = customTracks.find((t) => t.id === trackId);
    if (custom) {
      if (!customAudioEl) {
        customAudioEl = new Audio();
        customAudioEl.loop = true;
      }
      customAudioEl.src = toFileUrl(custom.path);
      customAudioEl.volume = volume;
      customAudioEl.play().catch(() => {});
      return;
    }
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    trackGain = audioCtx.createGain();
    trackGain.gain.value = 1;
    trackGain.connect(masterGain);
    if (reverbNode) trackGain.connect(reverbNode);

    if (trackId === 'classical-canon') {
      // PACHELBEL - RE MAJÖR KANON (TAM ÇOK BÖLÜMLÜ ESER ~90 sn döngü)
      // 8 ölçülük temel bas yürüyüşü: D3 - A2 - B2 - F#2 - G2 - D3 - G2 - A2
      const bassWalk = ['D3', 'A2', 'B2', 'F#2', 'G2', 'D3', 'G2', 'A2'];
      const arps = [
        ['D4', 'F#4', 'A4', 'F#4'], ['A3', 'E4', 'A4', 'E4'],
        ['B3', 'D4', 'F#4', 'D4'], ['F#3', 'C#4', 'F#4', 'C#4'],
        ['G3', 'B3', 'D4', 'B3'], ['D4', 'F#4', 'A4', 'F#4'],
        ['G3', 'B3', 'D4', 'B3'], ['A3', 'C#4', 'E4', 'C#4']
      ];

      // 6 farklı varyasyon (Bölüm 1: Sakin Arp -> Bölüm 2: Ana Tema -> Bölüm 3: İkili Keman -> Bölüm 4: Akıcı 8'lik -> Bölüm 5: Zirve 16'lık -> Bölüm 6: Huzurlu Kapanış)
      const variations = [
        // V1: Çello + Arp girişi
        [
          [null, null, null, null], [null, null, null, null],
          [null, null, null, null], [null, null, null, null],
          [null, null, null, null], [null, null, null, null],
          [null, null, null, null], [null, null, null, null]
        ],
        // V2: Klasik yarım notalı ana tema
        [
          ['F#5', null, null, null], ['E5', null, null, null],
          ['D5', null, null, null], ['C#5', null, null, null],
          ['B4', null, null, null], ['A4', null, null, null],
          ['B4', null, null, null], ['C#5', null, null, null]
        ],
        // V3: Dörtlük akıcı tema
        [
          ['D5', 'F#5', 'A5', 'G5'], ['F#5', 'E5', 'D5', 'C#5'],
          ['D5', 'B4', 'D5', 'F#5'], ['E5', 'C#5', 'A4', 'C#5'],
          ['B4', 'D5', 'G5', 'F#5'], ['E5', 'D5', 'C#5', 'D5'],
          ['B4', 'G4', 'B4', 'D5'], ['C#5', 'E5', 'A4', 'C#5']
        ],
        // V4: Ünlü 8'lik yükselen/inen kanon varyasyonu
        [
          ['F#5', 'D5', 'E5', 'F#5'], ['E5', 'C#5', 'D5', 'E5'],
          ['D5', 'B4', 'C#5', 'D5'], ['C#5', 'A4', 'B4', 'C#5'],
          ['B4', 'G4', 'A4', 'B4'], ['A4', 'F#4', 'G4', 'A4'],
          ['G4', 'B4', 'A4', 'G4'], ['A4', 'E5', 'C#5', 'A4']
        ],
        // V5: Parlak yüksek oktav varyasyonu
        [
          ['A5', 'F#5', 'G5', 'A5'], ['E5', 'C#5', 'E5', 'A5'],
          ['F#5', 'D5', 'F#5', 'B5'], ['C#5', 'A4', 'C#5', 'F#5'],
          ['D5', 'B4', 'G5', 'D5'], ['F#5', 'D5', 'A5', 'F#5'],
          ['G5', 'D5', 'B5', 'G5'], ['E5', 'C#5', 'A5', 'E5']
        ],
        // V6: Sakin kapanış teması
        [
          ['F#5', null, 'D5', null], ['E5', null, 'C#5', null],
          ['D5', null, 'B4', null], ['C#5', null, 'A4', null],
          ['B4', null, 'G4', null], ['A4', null, 'F#4', null],
          ['G4', null, 'B4', null], ['A4', null, 'D5', null]
        ]
      ];

      const steps = [];
      variations.forEach((v, vIdx) => {
        for (let m = 0; m < 8; m++) {
          for (let s = 0; s < 4; s++) {
            steps.push({
              bass: s === 0 ? bassWalk[m] : null,
              arp: arps[m][s],
              mel: v[m][s],
              mel2: vIdx >= 2 && s === 0 ? variations[1][m][0] : null,
              vIdx
            });
          }
        }
      });

      startStepSequencer(audioCtx, trackGain, 360, steps, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.45, 0.095, 'cello');
        if (st.arp) playInstrumentNote(audioCtx, trackGain, st.arp, 0.75, 0.048, 'harp');
        if (st.mel2) playInstrumentNote(audioCtx, trackGain, st.mel2, 1.3, 0.05, 'strings');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, st.vIdx === 1 || st.vIdx === 5 ? 1.35 : 0.65, 0.095, 'strings');
      });
    } else if (trackId === 'classical-moonlight') {
      // Beethoven - Ay Işığı Sonatı (Tam 1. Bölüm gelişimi)
      const bars = [
        { bass: 'C#3', arp: ['G#3', 'C#4', 'E4'], mel: null },
        { bass: 'C#3', arp: ['G#3', 'C#4', 'E4'], mel: null },
        { bass: 'B2', arp: ['G#3', 'C#4', 'E4'], mel: null },
        { bass: 'A2', arp: ['A3', 'C#4', 'E4'], mel: null },
        { bass: 'F#2', arp: ['A3', 'D4', 'F#4'], mel: 'G#4' },
        { bass: 'G#2', arp: ['G#3', 'C#4', 'E4'], mel: 'G#4' },
        { bass: 'G#2', arp: ['G#3', 'D4', 'F#4'], mel: 'A4' },
        { bass: 'C#3', arp: ['G#3', 'C#4', 'E4'], mel: 'G#4' },
        { bass: 'E3', arp: ['G#3', 'B3', 'E4'], mel: 'B4' },
        { bass: 'E3', arp: ['A3', 'C#4', 'E4'], mel: 'C#5' },
        { bass: 'B2', arp: ['A3', 'D4', 'F#4'], mel: 'B4' },
        { bass: 'E3', arp: ['G#3', 'B3', 'E4'], mel: 'G#4' },
        { bass: 'A2', arp: ['A3', 'C#4', 'E4'], mel: 'A4' },
        { bass: 'D3', arp: ['A3', 'D4', 'F#4'], mel: 'F#4' },
        { bass: 'G#2', arp: ['G#3', 'C#4', 'E4'], mel: 'E4' },
        { bass: 'G#2', arp: ['G#3', 'D4', 'F#4'], mel: 'D#4' },
        { bass: 'C#3', arp: ['G#3', 'C#4', 'E4'], mel: 'C#4' },
        { bass: 'C#3', arp: ['G#3', 'C#4', 'E4'], mel: null }
      ];
      const steps = [];
      bars.forEach((b) => {
        for (let rep = 0; rep < 4; rep++) {
          b.arp.forEach((n, idx) => steps.push({ bass: rep === 0 && idx === 0 ? b.bass : null, mel: rep === 0 && idx === 0 ? b.mel : null, note: n }));
        }
      });
      startStepSequencer(audioCtx, trackGain, 340, steps, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 3.2, 0.11, 'piano');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 2.4, 0.12, 'piano');
        playInstrumentNote(audioCtx, trackGain, st.note, 1.0, 0.072, 'piano');
      });
    } else if (trackId === 'classical-clairdelune') {
      // Debussy - Clair de Lune (Giriş + Ana Tema + Arpejli Orta Bölüm)
      const partA = [
        { bass: 'Db3', mel: ['F4', 'Ab4'], d: 1.5 }, { bass: null, mel: ['F5', 'Db5'], d: 1.6 },
        { bass: null, mel: ['Eb5', 'C5'], d: 1.1 }, { bass: 'Bb2', mel: ['Db5', 'Bb4'], d: 1.5 },
        { bass: null, mel: ['Eb5', 'C5'], d: 1.0 }, { bass: null, mel: ['Db5', 'Bb4'], d: 1.0 },
        { bass: 'Ab2', mel: ['C5', 'Ab4'], d: 1.6 }, { bass: null, mel: ['Db5', 'Bb4'], d: 1.0 },
        { bass: 'Gb2', mel: ['Bb4', 'Gb4'], d: 1.7 }, { bass: 'Ab2', mel: ['Ab4', 'F4'], d: 1.9 },
        { bass: 'Db3', mel: ['F4', 'Ab4'], d: 1.4 }, { bass: 'Gb2', mel: ['Bb4', 'Eb5'], d: 1.5 },
        { bass: 'Ab2', mel: ['Ab4', 'C5'], d: 1.5 }, { bass: 'Db3', mel: ['F4', 'Ab4'], d: 2.0 }
      ];
      const partB = [
        { bass: 'Db3', mel: ['Ab4', 'Db5', 'F5'], d: 1.2 },
        { bass: 'Gb2', mel: ['Bb4', 'Eb5', 'Gb5'], d: 1.2 },
        { bass: 'Ab2', mel: ['C5', 'Eb5', 'Ab5'], d: 1.3 },
        { bass: 'F2', mel: ['A4', 'C5', 'F5'], d: 1.3 },
        { bass: 'Bb2', mel: ['Bb4', 'Db5', 'F5'], d: 1.4 },
        { bass: 'Eb3', mel: ['G4', 'Bb4', 'Eb5'], d: 1.4 },
        { bass: 'Ab2', mel: ['Ab4', 'C5', 'Eb5'], d: 1.6 },
        { bass: 'Db3', mel: ['F4', 'Ab4', 'Db5'], d: 2.2 }
      ];
      const seq = [...partA, ...partB, ...partA];
      startStepSequencer(audioCtx, trackGain, 640, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 2.8, 0.10, 'piano');
        st.mel.forEach((m, idx) => playInstrumentNote(audioCtx, trackGain, m, st.d, idx === 0 ? 0.095 : 0.072, 'piano'));
      });
    } else if (trackId === 'classical-jesu') {
      // Bach - Jesu, Joy of Man's Desiring (G Majör 9/8 üçlemeli akış)
      const bars = [
        { bass: 'G2', arp: ['G4', 'A4', 'B4', 'D5', 'C5', 'C5', 'E5', 'D5', 'D5'], mel: 'B4' },
        { bass: 'D3', arp: ['G5', 'F#5', 'G5', 'B4', 'D5', 'G4', 'A4', 'B4', 'C5'], mel: 'A4' },
        { bass: 'E3', arp: ['D5', 'E5', 'D5', 'C5', 'B4', 'A4', 'B4', 'G4', 'F#4'], mel: 'G4' },
        { bass: 'C3', arp: ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'D5', 'C5', 'B4'], mel: 'E4' },
        { bass: 'D3', arp: ['A4', 'B4', 'C5', 'D5', 'E5', 'F#5', 'G5', 'F#5', 'D5'], mel: 'F#4' },
        { bass: 'G2', arp: ['B4', 'G4', 'D4', 'G4', 'B4', 'D5', 'G5', 'D5', 'B4'], mel: 'G4' },
        { bass: 'C3', arp: ['E4', 'G4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4', 'G4'], mel: 'C5' },
        { bass: 'D3', arp: ['F#4', 'A4', 'D5', 'F#5', 'E5', 'D5', 'C5', 'B4', 'A4'], mel: 'D5' },
        { bass: 'G2', arp: ['G4', 'B4', 'D5', 'G5', 'D5', 'B4', 'G4', 'D4', 'G4'], mel: 'B4' }
      ];
      const steps = expandSequence(bars, 9);
      startStepSequencer(audioCtx, trackGain, 260, steps, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 2.2, 0.095, 'cello');
        if (st.arp) playInstrumentNote(audioCtx, trackGain, st.arp, 0.65, 0.075, 'strings');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 1.8, 0.07, 'harp');
      });
    } else if (trackId === 'classical-bach') {
      // Bach BWV 846 - Tam 16 ölçülük akor ilerleyişi
      const bars = [
        ['C4', 'E4', 'G4', 'C5', 'E5', 'G4', 'C5', 'E5'],
        ['C4', 'D4', 'A4', 'D5', 'F5', 'A4', 'D5', 'F5'],
        ['B3', 'D4', 'G4', 'D5', 'F5', 'G4', 'D5', 'F5'],
        ['C4', 'E4', 'G4', 'C5', 'E5', 'G4', 'C5', 'E5'],
        ['C4', 'E4', 'A4', 'E5', 'A5', 'A4', 'E5', 'A5'],
        ['C4', 'D4', 'F#4', 'A4', 'D5', 'F#4', 'A4', 'D5'],
        ['B3', 'D4', 'G4', 'D5', 'G5', 'G4', 'D5', 'G5'],
        ['B3', 'C4', 'E4', 'G4', 'C5', 'E4', 'G4', 'C5'],
        ['A3', 'C4', 'E4', 'G4', 'C5', 'E4', 'G4', 'C5'],
        ['D3', 'A3', 'D4', 'F#4', 'C5', 'D4', 'F#4', 'C5'],
        ['G3', 'B3', 'D4', 'G4', 'B4', 'D4', 'G4', 'B4'],
        ['G3', 'Bb3', 'E4', 'G4', 'C#5', 'E4', 'G4', 'C#5'],
        ['F3', 'A3', 'D4', 'A4', 'D5', 'D4', 'A4', 'D5'],
        ['F3', 'Ab3', 'D4', 'F4', 'B4', 'D4', 'F4', 'B4'],
        ['E3', 'G3', 'C4', 'G4', 'C5', 'C4', 'G4', 'C5'],
        ['C3', 'G3', 'C4', 'E4', 'C5', 'E4', 'G4', 'C5']
      ];
      const steps = [];
      bars.forEach((b) => {
        for (let rep = 0; rep < 2; rep++) b.forEach((n, idx) => steps.push({ note: n, accent: idx === 0 }));
      });
      startStepSequencer(audioCtx, trackGain, 225, steps, (st) => {
        playInstrumentNote(audioCtx, trackGain, st.note, st.accent ? 1.6 : 0.78, st.accent ? 0.11 : 0.08, 'piano');
      });
    } else if (trackId === 'classical-air') {
      const seq = [
        { bass: 'D3', mel: 'F#5', d: 1.8 }, { bass: 'C#3', mel: 'G5', d: 0.75 },
        { bass: 'B2', mel: 'F#5', d: 0.95 }, { bass: 'A2', mel: 'E5', d: 0.95 },
        { bass: 'G2', mel: 'D5', d: 1.5 }, { bass: 'F#2', mel: 'B4', d: 1.0 },
        { bass: 'E2', mel: 'C#5', d: 1.0 }, { bass: 'A2', mel: 'D5', d: 1.8 },
        { bass: 'D3', mel: 'A5', d: 1.5 }, { bass: 'B2', mel: 'G5', d: 1.0 },
        { bass: 'E3', mel: 'F#5', d: 1.1 }, { bass: 'A2', mel: 'E5', d: 1.2 },
        { bass: 'D3', mel: 'F#5', d: 1.1 }, { bass: 'G2', mel: 'B4', d: 1.1 },
        { bass: 'A2', mel: 'C#5', d: 1.1 }, { bass: 'D3', mel: 'D5', d: 2.2 }
      ];
      startStepSequencer(audioCtx, trackGain, 740, seq, (st) => {
        playInstrumentNote(audioCtx, trackGain, st.bass, 1.4, 0.09, 'cello');
        playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.095, 'strings');
      });
    } else if (trackId === 'classical-gymnopedie') {
      const partA = [
        { bass: 'G2', chord: ['B3', 'D4', 'F#4'], mel: null }, { bass: null, chord: null, mel: 'F#5' }, { bass: null, chord: null, mel: 'A5' },
        { bass: 'D3', chord: ['A3', 'C#4', 'F#4'], mel: 'G5' }, { bass: null, chord: null, mel: 'F#5' }, { bass: null, chord: null, mel: 'C#5' },
        { bass: 'G2', chord: ['B3', 'D4', 'F#4'], mel: 'B4' }, { bass: null, chord: null, mel: 'C#5' }, { bass: null, chord: null, mel: 'D5' },
        { bass: 'D3', chord: ['A3', 'C#4', 'F#4'], mel: 'A4' }, { bass: null, chord: null, mel: null }, { bass: null, chord: null, mel: null }
      ];
      const partB = [
        { bass: 'E2', chord: ['G3', 'B3', 'D4'], mel: 'E5' }, { bass: null, chord: null, mel: 'F#5' }, { bass: null, chord: null, mel: 'G5' },
        { bass: 'A2', chord: ['C#4', 'E4', 'G4'], mel: 'A5' }, { bass: null, chord: null, mel: 'E5' }, { bass: null, chord: null, mel: 'C#5' },
        { bass: 'D3', chord: ['F#3', 'A3', 'C#4'], mel: 'D5' }, { bass: null, chord: null, mel: 'E5' }, { bass: null, chord: null, mel: 'F#5' },
        { bass: 'G2', chord: ['B3', 'D4', 'F#4'], mel: 'D5' }, { bass: null, chord: null, mel: null }, { bass: null, chord: null, mel: null }
      ];
      const steps = [...partA, ...partA, ...partB, ...partA];
      startStepSequencer(audioCtx, trackGain, 660, steps, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 2.2, 0.10, 'piano');
        if (st.chord) st.chord.forEach((c) => playInstrumentNote(audioCtx, trackGain, c, 1.6, 0.042, 'piano'));
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 1.4, 0.10, 'piano');
      });
    } else if (trackId === 'classical-gnossienne') {
      const a = [
        { bass: 'F2', chord: ['Ab3', 'C4'], mel: 'C5' }, { bass: null, chord: null, mel: 'Eb5' }, { bass: null, chord: ['Ab3', 'C4'], mel: 'D5' },
        { bass: 'F2', chord: ['Ab3', 'C4'], mel: 'C5' }, { bass: null, chord: null, mel: 'Ab4' }, { bass: null, chord: ['Ab3', 'C4'], mel: 'G4' },
        { bass: 'Bb2', chord: ['Db4', 'F4'], mel: 'Bb4' }, { bass: null, chord: null, mel: 'C5' },
        { bass: 'C3', chord: ['E3', 'G3', 'Bb3'], mel: 'G4' }, { bass: 'F2', chord: ['Ab3', 'C4'], mel: 'F4' }
      ];
      const b = [
        { bass: 'C3', chord: ['Eb4', 'G4'], mel: 'G5' }, { bass: null, chord: null, mel: 'F5' },
        { bass: 'Bb2', chord: ['Db4', 'F4'], mel: 'Eb5' }, { bass: null, chord: null, mel: 'Db5' },
        { bass: 'Ab2', chord: ['C4', 'Eb4'], mel: 'C5' }, { bass: 'G2', chord: ['B3', 'D4'], mel: 'B4' },
        { bass: 'C3', chord: ['E3', 'G3', 'Bb3'], mel: 'C5' }, { bass: 'F2', chord: ['Ab3', 'C4'], mel: 'F4' }
      ];
      const seq = [...a, ...b, ...a];
      startStepSequencer(audioCtx, trackGain, 540, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.8, 0.10, 'piano');
        if (st.chord) st.chord.forEach((c) => playInstrumentNote(audioCtx, trackGain, c, 1.0, 0.04, 'piano'));
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 1.2, 0.105, 'piano');
      });
    } else if (trackId === 'classical-chopin') {
      const a = [
        { bass: 'Eb3', mel: 'Bb4' }, { bass: 'G3', mel: 'G5' }, { bass: 'Bb3', mel: 'F5' },
        { bass: 'Eb3', mel: 'G5' }, { bass: 'G3', mel: 'F5' }, { bass: 'Bb3', mel: 'Eb5' },
        { bass: 'Bb2', mel: 'D5' }, { bass: 'F3', mel: 'Eb5' }, { bass: 'Bb3', mel: 'C5' },
        { bass: 'C3', mel: 'Bb4' }, { bass: 'G3', mel: 'Eb5' }, { bass: 'Bb3', mel: 'G4' }
      ];
      const b = [
        { bass: 'Ab2', mel: 'C5' }, { bass: 'Eb3', mel: 'Eb5' }, { bass: 'Ab3', mel: 'Ab5' },
        { bass: 'Bb2', mel: 'G5' }, { bass: 'F3', mel: 'F5' }, { bass: 'Bb3', mel: 'D5' },
        { bass: 'Eb3', mel: 'Eb5' }, { bass: 'G3', mel: 'Bb4' }, { bass: 'Bb3', mel: 'G4' },
        { bass: 'Bb2', mel: 'F4' }, { bass: 'F3', mel: 'D4' }, { bass: 'Eb3', mel: 'Eb4' }
      ];
      const seq = [...a, ...b, ...a];
      startStepSequencer(audioCtx, trackGain, 450, seq, (st) => {
        playInstrumentNote(audioCtx, trackGain, st.bass, 1.2, 0.08, 'piano');
        playInstrumentNote(audioCtx, trackGain, st.mel, 1.3, 0.11, 'piano');
      });
    } else if (trackId === 'classical-raindrop') {
      const a = [
        { bass: 'Db3', pulse: 'Ab4', mel: 'F5' }, { bass: null, pulse: 'Ab4', mel: null }, { bass: null, pulse: 'Ab4', mel: 'Db5' },
        { bass: 'Ab2', pulse: 'Ab4', mel: 'Eb5' }, { bass: null, pulse: 'Ab4', mel: 'F5' }, { bass: null, pulse: 'Ab4', mel: 'Eb5' },
        { bass: 'Gb2', pulse: 'Ab4', mel: 'Db5' }, { bass: 'Ab2', pulse: 'Ab4', mel: 'C5' }
      ];
      const b = [
        { bass: 'C#3', pulse: 'G#4', mel: 'E4' }, { bass: null, pulse: 'G#4', mel: 'F#4' },
        { bass: 'B2', pulse: 'G#4', mel: 'G#4' }, { bass: 'A2', pulse: 'G#4', mel: 'A4' },
        { bass: 'G#2', pulse: 'G#4', mel: 'B4' }, { bass: 'C#3', pulse: 'G#4', mel: 'C#5' },
        { bass: 'F#2', pulse: 'G#4', mel: 'A4' }, { bass: 'G#2', pulse: 'G#4', mel: 'G#4' }
      ];
      const seq = [...a, ...a, ...b, ...b, ...a];
      startStepSequencer(audioCtx, trackGain, 420, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.8, 0.09, 'piano');
        playInstrumentNote(audioCtx, trackGain, st.pulse, 0.55, 0.055, 'piano');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 1.2, 0.11, 'piano');
      });
    } else if (trackId === 'classical-vivaldi') {
      const a = [
        { mel: 'E4', bass: 'E3', d: 0.32 }, { mel: 'G#4', bass: null, d: 0.32 },
        { mel: 'G#4', bass: null, d: 0.32 }, { mel: 'G#4', bass: 'E3', d: 0.32 },
        { mel: 'F#4', bass: null, d: 0.22 }, { mel: 'E4', bass: null, d: 0.22 },
        { mel: 'B4', bass: 'B2', d: 0.75 }, { mel: 'B4', bass: null, d: 0.25 },
        { mel: 'A4', bass: null, d: 0.25 }, { mel: 'G#4', bass: 'E3', d: 0.32 },
        { mel: 'G#4', bass: null, d: 0.32 }, { mel: 'G#4', bass: null, d: 0.32 },
        { mel: 'F#4', bass: 'B2', d: 0.32 }, { mel: 'E4', bass: null, d: 0.25 },
        { mel: 'B4', bass: null, d: 0.65 }, { mel: 'G#4', bass: 'E3', d: 0.55 }
      ];
      const b = [
        { mel: 'B4', bass: 'E3', d: 0.32 }, { mel: 'C#5', bass: null, d: 0.32 },
        { mel: 'D#5', bass: 'B2', d: 0.32 }, { mel: 'E5', bass: 'E3', d: 0.5 },
        { mel: 'B4', bass: null, d: 0.32 }, { mel: 'A4', bass: 'A2', d: 0.32 },
        { mel: 'G#4', bass: 'E3', d: 0.32 }, { mel: 'F#4', bass: 'B2', d: 0.55 },
        { mel: 'E4', bass: 'E3', d: 0.75 }
      ];
      const seq = [...a, ...b, ...a];
      startStepSequencer(audioCtx, trackGain, 260, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 0.7, 0.085, 'harp');
        playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.095, 'strings');
      });
    } else if (trackId === 'classical-largo') {
      const seq = [
        { pizz: 'Eb3', mel: 'G5' }, { pizz: 'G3', mel: null }, { pizz: 'Bb3', mel: 'F5' }, { pizz: 'G3', mel: null },
        { pizz: 'Ab2', mel: 'Eb5' }, { pizz: 'C3', mel: null }, { pizz: 'Eb3', mel: 'D5' }, { pizz: 'C3', mel: null },
        { pizz: 'Bb2', mel: 'C5' }, { pizz: 'D3', mel: null }, { pizz: 'F3', mel: 'Bb4' }, { pizz: 'D3', mel: null },
        { pizz: 'Eb3', mel: 'G4' }, { pizz: 'G3', mel: 'Bb4' }, { pizz: 'Bb3', mel: 'Eb5' }, { pizz: 'G3', mel: null },
        { pizz: 'C3', mel: 'F5' }, { pizz: 'Eb3', mel: 'Eb5' }, { pizz: 'Ab3', mel: 'D5' }, { pizz: 'Eb3', mel: 'C5' },
        { pizz: 'Bb2', mel: 'Bb4' }, { pizz: 'D3', mel: 'Ab4' }, { pizz: 'F3', mel: 'G4' }, { pizz: 'Eb3', mel: 'Eb4' }
      ];
      startStepSequencer(audioCtx, trackGain, 340, seq, (st) => {
        playInstrumentNote(audioCtx, trackGain, st.pizz, 0.35, 0.075, 'pizzicato');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 0.95, 0.095, 'strings');
      });
    } else if (trackId === 'classical-mozart') {
      const a = [
        { mel: 'G4', bass: 'G3', d: 0.45 }, { mel: null, bass: null, d: 0.2 }, { mel: 'D4', bass: null, d: 0.25 },
        { mel: 'G4', bass: 'G3', d: 0.45 }, { mel: null, bass: null, d: 0.2 }, { mel: 'D4', bass: null, d: 0.25 },
        { mel: 'G4', bass: 'G3', d: 0.22 }, { mel: 'D4', bass: null, d: 0.22 }, { mel: 'G4', bass: null, d: 0.22 },
        { mel: 'B4', bass: null, d: 0.22 }, { mel: 'D5', bass: 'G3', d: 0.65 }, { mel: null, bass: null, d: 0.2 },
        { mel: 'C5', bass: 'D3', d: 0.45 }, { mel: 'A4', bass: null, d: 0.25 }, { mel: 'C5', bass: 'D3', d: 0.45 },
        { mel: 'A4', bass: null, d: 0.25 }, { mel: 'C5', bass: 'D3', d: 0.22 }, { mel: 'A4', bass: null, d: 0.22 },
        { mel: 'F#4', bass: null, d: 0.22 }, { mel: 'A4', bass: null, d: 0.22 }, { mel: 'D4', bass: 'G3', d: 0.65 }
      ];
      const b = [
        { mel: 'D5', bass: 'D3', d: 0.45 }, { mel: 'B4', bass: null, d: 0.35 }, { mel: 'G4', bass: 'G3', d: 0.45 },
        { mel: 'A4', bass: 'D3', d: 0.35 }, { mel: 'B4', bass: 'G3', d: 0.35 }, { mel: 'C5', bass: 'C3', d: 0.35 },
        { mel: 'D5', bass: 'D3', d: 0.5 }, { mel: 'G4', bass: 'G3', d: 0.7 }
      ];
      const seq = [...a, ...b, ...a];
      startStepSequencer(audioCtx, trackGain, 225, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 0.55, 0.085, 'cello');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.095, 'strings');
      });
    } else if (trackId === 'classical-elise') {
      const a = [
        { mel: 'E5', bass: null }, { mel: 'Eb5', bass: null }, { mel: 'E5', bass: null }, { mel: 'Eb5', bass: null },
        { mel: 'E5', bass: null }, { mel: 'B4', bass: null }, { mel: 'D5', bass: null }, { mel: 'C5', bass: null },
        { mel: 'A4', bass: 'A2' }, { mel: null, bass: 'E3' }, { mel: 'C4', bass: 'A3' }, { mel: 'E4', bass: null },
        { mel: 'A4', bass: null }, { mel: 'B4', bass: 'E2' }, { mel: null, bass: 'E3' }, { mel: 'E4', bass: 'G#3' },
        { mel: 'G#4', bass: null }, { mel: 'B4', bass: null }, { mel: 'C5', bass: 'A2' }, { mel: null, bass: 'E3' }
      ];
      const b = [
        { mel: 'B4', bass: 'G2' }, { mel: 'C5', bass: 'G3' }, { mel: 'D5', bass: 'B3' }, { mel: 'E5', bass: 'C3' },
        { mel: 'G4', bass: 'G3' }, { mel: 'F5', bass: null }, { mel: 'E5', bass: null }, { mel: 'D5', bass: 'G2' },
        { mel: 'F4', bass: 'G3' }, { mel: 'E5', bass: null }, { mel: 'D5', bass: null }, { mel: 'C5', bass: 'A2' }
      ];
      const seq = [...a, ...b, ...a];
      startStepSequencer(audioCtx, trackGain, 270, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.1, 0.08, 'piano');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 0.65, 0.105, 'piano');
      });
    } else if (trackId === 'classical-swan') {
      const seq = [
        { arp: ['G3', 'B3', 'D4'], mel: 'D5' }, { arp: ['G3', 'B3', 'D4'], mel: 'C5' },
        { arp: ['C3', 'E3', 'G3'], mel: 'B4' }, { arp: ['D3', 'F#3', 'A3'], mel: 'A4' },
        { arp: ['G3', 'B3', 'D4'], mel: 'G4' }, { arp: ['E3', 'G3', 'B3'], mel: 'B4' },
        { arp: ['A3', 'C4', 'E4'], mel: 'A4' }, { arp: ['D3', 'F#3', 'A3'], mel: 'D4' },
        { arp: ['G3', 'B3', 'D4'], mel: 'D5' }, { arp: ['B3', 'D4', 'F#4'], mel: 'F#5' },
        { arp: ['E3', 'G3', 'B3'], mel: 'E5' }, { arp: ['A3', 'C#4', 'E4'], mel: 'C#5' },
        { arp: ['D3', 'F#3', 'A3'], mel: 'D5' }, { arp: ['C3', 'E3', 'G3'], mel: 'B4' },
        { arp: ['D3', 'F#3', 'A3'], mel: 'A4' }, { arp: ['G3', 'B3', 'D4'], mel: 'G4' }
      ];
      startStepSequencer(audioCtx, trackGain, 700, seq, (st) => {
        st.arp.forEach((a, i) => scheduleLater(() => playInstrumentNote(audioCtx, trackGain, a, 0.9, 0.048, 'harp'), i * 140));
        playInstrumentNote(audioCtx, trackGain, st.mel, 1.35, 0.105, 'cello');
      });
    } else if (trackId === 'classical-schubert') {
      const seq = [
        { arp: ['Bb3', 'D4', 'F4'], mel: 'Bb4' }, { arp: ['Bb3', 'D4', 'F4'], mel: 'A4' },
        { arp: ['Eb3', 'G3', 'Bb3'], mel: 'Bb4' }, { arp: ['F3', 'A3', 'C4'], mel: 'D5' },
        { arp: ['Bb3', 'D4', 'F4'], mel: 'C5' }, { arp: ['G3', 'Bb3', 'D4'], mel: 'Bb4' },
        { arp: ['Eb3', 'G3', 'C4'], mel: 'A4' }, { arp: ['F3', 'A3', 'C4'], mel: 'Bb4' },
        { arp: ['D3', 'F#3', 'A3'], mel: 'D5' }, { arp: ['G3', 'Bb3', 'D4'], mel: 'C5' },
        { arp: ['C3', 'Eb3', 'G3'], mel: 'Bb4' }, { arp: ['F3', 'A3', 'C4'], mel: 'A4' },
        { arp: ['Bb3', 'D4', 'F4'], mel: 'Bb4' }
      ];
      startStepSequencer(audioCtx, trackGain, 680, seq, (st) => {
        st.arp.forEach((a, i) => scheduleLater(() => playInstrumentNote(audioCtx, trackGain, a, 0.85, 0.05, 'harp'), i * 150));
        playInstrumentNote(audioCtx, trackGain, st.mel, 1.35, 0.095, 'strings');
      });
    } else if (trackId === 'classical-brahms') {
      const seq = [
        { bass: 'F3', mel: 'A4' }, { bass: null, mel: 'A4' }, { bass: 'C4', mel: 'C5' },
        { bass: 'F3', mel: 'A4' }, { bass: null, mel: 'A4' }, { bass: 'C4', mel: 'C5' },
        { bass: 'F3', mel: 'A4' }, { bass: null, mel: 'C5' }, { bass: 'Bb3', mel: 'F5' },
        { bass: 'C4', mel: 'E5' }, { bass: null, mel: 'D5' }, { bass: 'F3', mel: 'C5' },
        { bass: 'C3', mel: 'G4' }, { bass: null, mel: 'A4' }, { bass: 'Bb3', mel: 'Bb4' },
        { bass: 'C3', mel: 'G4' }, { bass: null, mel: 'G4' }, { bass: 'A3', mel: 'A4' },
        { bass: 'F3', mel: 'F4' }, { bass: null, mel: 'C5' }, { bass: 'Bb3', mel: 'D5' },
        { bass: 'C4', mel: 'C5' }, { bass: null, mel: 'A4' }, { bass: 'F3', mel: 'F4' }
      ];
      startStepSequencer(audioCtx, trackGain, 520, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.2, 0.075, 'harp');
        playInstrumentNote(audioCtx, trackGain, st.mel, 0.95, 0.10, 'piano');
      });
    } else if (trackId === 'classical-handel') {
      // Handel - Water Music Air in F Major
      const seq = [
        { bass: 'F3', mel: 'A4' }, { bass: 'C3', mel: 'C5' }, { bass: 'F3', mel: 'F5' },
        { bass: 'Bb2', mel: 'D5' }, { bass: 'C3', mel: 'C5' }, { bass: 'F3', mel: 'A4' },
        { bass: 'G3', mel: 'Bb4' }, { bass: 'C3', mel: 'G4' }, { bass: 'F3', mel: 'A4' },
        { bass: 'D3', mel: 'F4' }, { bass: 'G3', mel: 'B4' }, { bass: 'C3', mel: 'C5' },
        { bass: 'F3', mel: 'A5' }, { bass: 'Bb2', mel: 'G5' }, { bass: 'C3', mel: 'F5' },
        { bass: 'F3', mel: 'F4' }
      ];
      startStepSequencer(audioCtx, trackGain, 480, seq, (st) => {
        playInstrumentNote(audioCtx, trackGain, st.bass, 1.1, 0.085, 'cello');
        playInstrumentNote(audioCtx, trackGain, st.mel, 1.0, 0.095, 'strings');
      });
    } else if (trackId === 'classical-albinoni') {
      // Albinoni - Adagio in G Minor (Deep cello + poignant strings)
      const seq = [
        { bass: 'G2', mel: 'Bb4', d: 1.5 }, { bass: 'F2', mel: 'A4', d: 1.3 },
        { bass: 'Eb2', mel: 'G4', d: 1.5 }, { bass: 'D2', mel: 'F#4', d: 1.6 },
        { bass: 'G2', mel: 'D5', d: 1.4 }, { bass: 'C3', mel: 'Eb5', d: 1.4 },
        { bass: 'D3', mel: 'D5', d: 1.4 }, { bass: 'G2', mel: 'Bb4', d: 1.5 },
        { bass: 'Eb2', mel: 'C5', d: 1.4 }, { bass: 'F2', mel: 'Bb4', d: 1.3 },
        { bass: 'Bb2', mel: 'A4', d: 1.4 }, { bass: 'D2', mel: 'G4', d: 1.8 }
      ];
      startStepSequencer(audioCtx, trackGain, 760, seq, (st) => {
        playInstrumentNote(audioCtx, trackGain, st.bass, 1.6, 0.095, 'cello');
        playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.095, 'strings');
      });
    } else if (trackId === 'snowglobe-castle') {
      // Kar Küresi — Castle In The Sky (Carrying You): Belirgin yükselen motif + uzun beklemeli yaylı/müzik kutusu
      const seq = [
        { bass: 'A3', mel: 'A4', d: 0.5 }, { bass: null, mel: 'B4', d: 0.5 },
        { bass: 'A3', mel: 'C5', d: 1.3 }, { bass: null, mel: 'B4', d: 0.5 }, { bass: null, mel: 'C5', d: 0.6 }, { bass: null, mel: 'E5', d: 1.2 },
        { bass: 'C4', mel: 'B4', d: 1.5 }, { bass: null, mel: null, d: 0.4 }, { bass: null, mel: 'E4', d: 0.7 },
        { bass: 'F3', mel: 'A4', d: 1.3 }, { bass: null, mel: 'G4', d: 0.5 }, { bass: null, mel: 'A4', d: 0.6 }, { bass: null, mel: 'C5', d: 1.2 },
        { bass: 'G3', mel: 'G4', d: 1.5 }, { bass: null, mel: null, d: 0.5 },
        { bass: 'F3', mel: 'F4', d: 1.0 }, { bass: null, mel: 'G4', d: 0.5 }, { bass: null, mel: 'A4', d: 1.0 }, { bass: 'G3', mel: 'B4', d: 1.0 },
        { bass: 'C4', mel: 'C5', d: 1.4 }, { bass: null, mel: 'D5', d: 0.6 }, { bass: 'E3', mel: 'E5', d: 1.4 }
      ];
      startStepSequencer(audioCtx, trackGain, 340, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.3, 0.065, 'strings');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.105, 'musicbox');
      });
    } else if (trackId === 'snowglobe-wedding') {
      // Kar Küresi — Wedding Of Love (Mariage d'Amour): Hızlı akan 16'lık arpej + senkoplu melodi
      const seq = [
        { bass: 'G3', arp: 'Bb3', mel: 'D5' }, { bass: null, arp: 'D4', mel: null }, { bass: null, arp: 'G4', mel: 'Eb5' }, { bass: null, arp: 'D4', mel: 'D5' },
        { bass: 'G3', arp: 'Bb3', mel: 'D5' }, { bass: null, arp: 'D4', mel: 'C5' }, { bass: null, arp: 'G4', mel: null }, { bass: null, arp: 'D4', mel: null },
        { bass: 'C3', arp: 'G3', mel: 'Eb5' }, { bass: null, arp: 'C4', mel: null }, { bass: null, arp: 'Eb4', mel: 'F5' }, { bass: null, arp: 'C4', mel: 'Eb5' },
        { bass: 'C3', arp: 'G3', mel: 'Eb5' }, { bass: null, arp: 'C4', mel: 'D5' }, { bass: null, arp: 'Eb4', mel: null }, { bass: null, arp: 'C4', mel: null },
        { bass: 'F3', arp: 'A3', mel: 'C5' }, { bass: null, arp: 'C4', mel: 'D5' }, { bass: null, arp: 'F4', mel: 'Eb5' }, { bass: null, arp: 'C4', mel: 'D5' },
        { bass: 'Bb2', arp: 'F3', mel: 'D5' }, { bass: null, arp: 'Bb3', mel: 'C5' }, { bass: null, arp: 'D4', mel: 'Bb4' }, { bass: null, arp: 'Bb3', mel: null },
        { bass: 'D3', arp: 'F#3', mel: 'A4' }, { bass: null, arp: 'A3', mel: 'C5' }, { bass: null, arp: 'D4', mel: 'D5' }, { bass: null, arp: 'A3', mel: null }
      ];
      startStepSequencer(audioCtx, trackGain, 200, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.1, 0.06, 'piano');
        if (st.arp) playInstrumentNote(audioCtx, trackGain, st.arp, 0.45, 0.04, 'musicbox');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 0.85, 0.105, 'musicbox');
      });
    } else if (trackId === 'snowglobe-river') {
      // Kar Küresi — River Flows In You: Hızlı piyano + kristal müzik kutusu koşuları (La Majör)
      const seq = [
        { bass: 'F#3', mel: 'A5' }, { bass: null, mel: 'G#5' }, { bass: null, mel: 'A5' }, { bass: null, mel: 'G#5' },
        { bass: 'D3', mel: 'A5' }, { bass: null, mel: 'E5' }, { bass: null, mel: 'A5' }, { bass: null, mel: 'D5' },
        { bass: 'A3', mel: 'C#5' }, { bass: null, mel: 'E5' }, { bass: null, mel: 'A5' }, { bass: null, mel: 'B5' },
        { bass: 'E3', mel: 'G#5' }, { bass: null, mel: null }, { bass: null, mel: 'E5' }, { bass: null, mel: null },
        { bass: 'F#3', mel: 'A5' }, { bass: null, mel: 'B5' }, { bass: null, mel: 'C#6' }, { bass: null, mel: 'B5' },
        { bass: 'D3', mel: 'A5' }, { bass: null, mel: 'G#5' }, { bass: null, mel: 'F#5' }, { bass: null, mel: 'E5' },
        { bass: 'A3', mel: 'D5' }, { bass: null, mel: 'C#5' }, { bass: 'E3', mel: 'B4' }, { bass: null, mel: 'A4' }
      ];
      startStepSequencer(audioCtx, trackGain, 185, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.2, 0.065, 'piano');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 0.65, 0.095, 'musicbox');
      });
    } else if (trackId === 'snowglobe-kissrain') {
      // Kar Küresi — Kiss The Rain: Yavaş, geniş aralıklı yağmur & piyano duygusal teması (Do Majör)
      const seq = [
        { bass: 'C3', mel: 'G4', d: 0.7 }, { bass: null, mel: 'C5', d: 0.7 }, { bass: null, mel: 'E5', d: 0.9 }, { bass: null, mel: 'G5', d: 1.5 },
        { bass: 'G2', mel: 'D5', d: 0.9 }, { bass: null, mel: 'B4', d: 0.9 }, { bass: null, mel: 'G4', d: 1.5 },
        { bass: 'A2', mel: 'E5', d: 0.8 }, { bass: null, mel: 'A5', d: 0.9 }, { bass: null, mel: 'C6', d: 1.5 }, { bass: null, mel: 'B5', d: 0.9 },
        { bass: 'E3', mel: 'G5', d: 1.6 }, { bass: null, mel: null, d: 0.6 },
        { bass: 'F3', mel: 'A5', d: 1.0 }, { bass: null, mel: 'G5', d: 0.8 }, { bass: 'C3', mel: 'E5', d: 1.4 },
        { bass: 'D3', mel: 'F5', d: 1.0 }, { bass: null, mel: 'D5', d: 0.9 }, { bass: 'G2', mel: 'C5', d: 1.8 }
      ];
      startStepSequencer(audioCtx, trackGain, 430, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.7, 0.075, 'piano');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.10, 'musicbox');
      });
    } else if (trackId === 'snowglobe-lovestory') {
      // Kar Küresi — Love Story: İkonik oktav düşüşlü derin çello + müzik kutusu teması
      const seq = [
        { bass: 'A2', mel: 'E5', d: 1.2 }, { bass: null, mel: 'A4', d: 0.6 }, { bass: null, mel: 'A4', d: 0.6 }, { bass: null, mel: 'E5', d: 1.2 },
        { bass: 'D3', mel: 'F5', d: 0.8 }, { bass: null, mel: 'E5', d: 0.7 }, { bass: null, mel: 'D5', d: 0.8 }, { bass: null, mel: 'C5', d: 1.2 },
        { bass: 'G2', mel: 'D5', d: 1.2 }, { bass: null, mel: 'G4', d: 0.6 }, { bass: null, mel: 'G4', d: 0.6 }, { bass: null, mel: 'D5', d: 1.2 },
        { bass: 'C3', mel: 'E5', d: 0.8 }, { bass: null, mel: 'D5', d: 0.7 }, { bass: null, mel: 'C5', d: 0.8 }, { bass: null, mel: 'B4', d: 1.2 },
        { bass: 'F2', mel: 'C5', d: 1.1 }, { bass: null, mel: 'A4', d: 0.8 }, { bass: 'E2', mel: 'G#4', d: 1.1 }, { bass: null, mel: 'B4', d: 1.3 }
      ];
      startStepSequencer(audioCtx, trackGain, 370, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.4, 0.08, 'cello');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.095, 'musicbox');
      });
    } else if (trackId === 'snowglobe-amour') {
      // Kar Küresi — A Comme Amour: Sıcak gitar/arp eşlikli romantik melodi
      const seq = [
        { bass: 'A3', arp: ['C4', 'E4'], mel: 'E5' }, { bass: null, arp: [], mel: 'F5' },
        { bass: 'D3', arp: ['A3', 'F4'], mel: 'E5' }, { bass: null, arp: [], mel: 'D5' },
        { bass: 'G3', arp: ['B3', 'F4'], mel: 'D5' }, { bass: null, arp: [], mel: 'E5' },
        { bass: 'C3', arp: ['G3', 'E4'], mel: 'C5' }, { bass: null, arp: [], mel: 'B4' },
        { bass: 'F3', arp: ['A3', 'C4'], mel: 'C5' }, { bass: null, arp: [], mel: 'D5' },
        { bass: 'E3', arp: ['G#3', 'E4'], mel: 'B4' }, { bass: null, arp: [], mel: 'A4' }
      ];
      startStepSequencer(audioCtx, trackGain, 410, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.3, 0.07, 'guitar');
        (st.arp || []).forEach((a, i) => scheduleLater(() => playInstrumentNote(audioCtx, trackGain, a, 0.75, 0.05, 'harp'), (i + 1) * 120));
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, 1.0, 0.095, 'musicbox');
      });
    } else if (trackId === 'snowglobe-edelweiss') {
      // Kar Küresi — Edelweiss: Çok sakin 3/4'lük ağır vals (Do Majör)
      const seq = [
        { bass: 'C3', mel: 'E4', d: 1.5 }, { bass: null, mel: 'G4', d: 0.8 }, { bass: 'G3', mel: 'D5', d: 2.0 },
        { bass: 'F3', mel: 'C5', d: 1.5 }, { bass: null, mel: 'G4', d: 0.8 }, { bass: 'C3', mel: 'F4', d: 2.0 },
        { bass: 'C3', mel: 'E4', d: 1.5 }, { bass: null, mel: 'E4', d: 0.7 }, { bass: null, mel: 'F4', d: 0.7 }, { bass: 'F3', mel: 'G4', d: 0.9 }, { bass: null, mel: 'A4', d: 1.5 },
        { bass: 'G3', mel: 'G4', d: 2.2 }, { bass: null, mel: null, d: 0.5 },
        { bass: 'G3', mel: 'D5', d: 1.3 }, { bass: null, mel: 'B4', d: 0.8 }, { bass: 'C3', mel: 'C5', d: 2.2 }
      ];
      startStepSequencer(audioCtx, trackGain, 510, seq, (st) => {
        if (st.bass) playInstrumentNote(audioCtx, trackGain, st.bass, 1.9, 0.07, 'harp');
        if (st.mel) playInstrumentNote(audioCtx, trackGain, st.mel, st.d, 0.095, 'musicbox');
      });
    } else if (trackId === 'apiary-morning') {
      addDynamicWind(audioCtx, trackGain, { color: 'pink', baseFreq: 360, lfoRate: 0.08, gainVal: 0.07 });
      playBirdChirp(audioCtx, trackGain);
      const t1 = setInterval(() => { if (Math.random() > 0.3) playBirdChirp(audioCtx, trackGain); }, 2800);
      timers.push(t1);
    } else if (trackId === 'stream-rain') {
      addDynamicWind(audioCtx, trackGain, { color: 'pink', baseFreq: 860, lfoRate: 0.14, gainVal: 0.14 });
      addDynamicWind(audioCtx, trackGain, { color: 'brown', baseFreq: 260, lfoRate: 0.06, gainVal: 0.12 });
    } else if (trackId === 'night-crickets') {
      addDynamicWind(audioCtx, trackGain, { color: 'brown', baseFreq: 220, lfoRate: 0.05, gainVal: 0.05 });
      const t1 = setInterval(() => { if (Math.random() > 0.25) playSingleCricketChirp(audioCtx, trackGain, 0.05); }, 950);
      timers.push(t1);
    }
  }

  function setPlaying(shouldPlay) {
    isPlaying = Boolean(shouldPlay);
    const isCustom = customTracks.some((t) => t.id === currentTrack);
    if (isCustom) {
      if (isPlaying) buildTrack(currentTrack);
      else stopCustomAudio();
      return isPlaying;
    }
    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    if (isPlaying) {
      buildTrack(currentTrack);
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(volume, audioCtx.currentTime + 0.5);
    } else {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
      setTimeout(() => { if (!isPlaying) clearActive(); }, 350);
    }
    return isPlaying;
  }

  function setTrack(trackId) {
    if (!getAllTracks().some((t) => t.id === trackId)) return;
    currentTrack = trackId;
    if (isPlaying) {
      clearActive();
      const sid = trackSessionId;
      switchTimer = setTimeout(() => {
        switchTimer = null;
        if (isPlaying && sid === trackSessionId) buildTrack(trackId);
      }, 1000);
    }
  }

  function setVolume(vol) {
    volume = Math.min(1, Math.max(0, Number(vol) || 0));
    if (customAudioEl) customAudioEl.volume = volume;
    if (ctx && masterGain && isPlaying) {
      masterGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.08);
    }
  }

  function setCustomTracks(list) {
    customTracks = Array.isArray(list) ? list : [];
  }

  function setNightCricketsActive(active, vol = 0.25) {
    if (active === cricketsActive) return;
    cricketsActive = Boolean(active);
    if (cricketTimer) {
      clearInterval(cricketTimer);
      cricketTimer = null;
    }
    if (cricketsActive) {
      const audioCtx = ensureContext();
      if (!audioCtx || !cricketGain) return;
      cricketGain.gain.value = Math.min(0.4, Math.max(0.04, vol * 0.25));
      cricketTimer = setInterval(() => {
        if (cricketsActive && ctx && ctx.state === 'running' && Math.random() > 0.25) {
          playSingleCricketChirp(ctx, cricketGain, 0.045);
        }
      }, 1300);
    }
  }

  function prevTrack() {
    const all = getAllTracks();
    const idx = all.findIndex((t) => t.id === currentTrack);
    const prevIdx = (idx <= 0 ? all.length - 1 : idx - 1);
    setTrack(all[prevIdx].id);
    return all[prevIdx].id;
  }

  function nextTrack() {
    const all = getAllTracks();
    const idx = all.findIndex((t) => t.id === currentTrack);
    const nextIdx = (idx + 1) % all.length;
    setTrack(all[nextIdx].id);
    return all[nextIdx].id;
  }

  window.APIARY_MUSIC = {
    TRACKS,
    getAllTracks,
    setCustomTracks,
    setPlaying,
    setTrack,
    setVolume,
    prevTrack,
    nextTrack,
    start: (trackId, vol) => {
      if (trackId) setTrack(trackId);
      if (vol != null) setVolume(vol);
      return setPlaying(true);
    },
    stop: () => setPlaying(false),
    isPlaying: () => isPlaying,
    getCurrentTrack: () => currentTrack,
    setNightCricketsActive
  };
})();
