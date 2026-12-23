const https = require('https');

// Buraya ucretsiz Google AI Studio (aistudio.google.com) Gemini API anahtarinizi yazabilirsiniz.
// Bos birakilirsa Ayarlar -> Yapay Zeka Anahtari alanindan girilen kod kullanilir.
const EMBEDDED_GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const GEMINI_ATTEMPTS = [
  { model: 'gemini-flash-latest', useThinkingZero: true, timeoutMs: 18000 },
  { model: 'gemini-flash-lite-latest', useThinkingZero: false, timeoutMs: 22000 }
];

function getEffectiveApiKey(data) {
  const fromSettings = data && data.settings && typeof data.settings.geminiApiKey === 'string'
    ? data.settings.geminiApiKey.trim()
    : '';
  return fromSettings || (EMBEDDED_GEMINI_API_KEY || '').trim();
}

function parseDataUrl(dataUrl) {
  const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) return null;
  return { mimeType: m[1], base64: m[2] };
}

function requestSingleModel({ model, useThinkingZero, timeoutMs, mimeType, base64, prompt, apiKey }) {
  return new Promise((resolve, reject) => {
    const generationConfig = {
      temperature: 0.2,
      responseMimeType: 'application/json'
    };
    if (useThinkingZero) {
      generationConfig.thinkingConfig = { thinkingBudget: 0 };
    }
    const body = JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            { inline_data: { mime_type: mimeType, data: base64 } }
          ]
        }
      ],
      generationConfig
    });

    const req = https.request(
      {
        hostname: 'generativelanguage.googleapis.com',
        path: `/v1beta/models/${model}:generateContent`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
          'Content-Length': Buffer.byteLength(body)
        },
        timeout: timeoutMs
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => { raw += chunk; });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(raw || '{}');
            if (res.statusCode < 200 || res.statusCode >= 300) {
              const msg = (parsed.error && parsed.error.message) || `Gemini HTTP ${res.statusCode}`;
              const err = new Error(msg);
              err.statusCode = res.statusCode;
              return reject(err);
            }
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
            const clean = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
            const json = JSON.parse(clean);
            const box = Array.isArray(json.queenBox) && json.queenBox.length === 4
              ? json.queenBox.map((n) => Math.max(0, Math.min(1000, Number(n) || 0)))
              : null;
            resolve({
              status: ['healthy', 'warn', 'danger'].includes(json.status) ? json.status : 'warn',
              summary: String(json.summary || 'Görsel analiz tamamlandı.'),
              findings: Array.isArray(json.findings) ? json.findings.map(String) : [],
              recommendations: Array.isArray(json.recommendations) ? json.recommendations.map(String) : [],
              queenFound: Boolean(json.queenFound && box),
              queenConfidence: String(json.queenConfidence || 'orta'),
              queenBox: box,
              queenNote: String(json.queenNote || '')
            });
          } catch (err) {
            reject(new Error('Yapay zeka yanıtı çözümlenemedi: ' + err.message));
          }
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Yapay zeka sunucusu zaman aşımına uğradı.'));
    });
    req.on('error', (err) => reject(err));
    req.write(body);
    req.end();
  });
}

async function callGeminiVision({ mimeType, base64, symptoms = [], apiKey }) {
  const symText = Array.isArray(symptoms) && symptoms.length > 0
    ? `Kullanicinin sahada isaretledigi ek belirtiler: ${symptoms.join(', ')}.`
    : 'Kullanici ek belirti isaretlemedi.';

  const prompt = [
    'Sen uzman bir aricilik ve ari sagligi danismanisin. Verilen petek/cita/kovan fotografini dikkatle incele.',
    symText,
    'Sadece gecerli JSON dondur (baska hicbir aciklama veya markdown yazma). JSON alani su sekilde olsun:',
    '{',
    '  "status": "healthy" | "warn" | "danger",',
    '  "summary": "Fotografta gorulen durumun kisa Turkce ozeti (1-2 cumle)",',
    '  "findings": ["Gorsel bulgu 1", "Gorsel bulgu 2"],',
    '  "recommendations": ["Uygulanabilir oneri 1", "Uygulanabilir oneri 2"],',
    '  "queenFound": true | false,',
    '  "queenConfidence": "yuksek" | "orta" | "dusuk",',
    '  "queenBox": [ymin, xmin, ymax, xmax] | null,',
    '  "queenNote": "Ana ari goruluyorsa citadaki yerini tarif et, yoksa neden gorulmedigini veya bulunamadigini kisaca yaz"',
    '}',
    'Kurallar:',
    '- Eger Amerikan/Avrupa yavru curuklugu, yogun Varroa, deforme kanat, kirec hastaligi veya mum guvesi gibi net riskler varsa status "danger" veya "warn" olsun.',
    '- Eger fotograf net bir sekilde saglikli yavru/bal/polen duzeni gosteriyorsa status "healthy" olsun.',
    '- Eger fotografta gercekten ANA ARI (uzun karinli, iri govdeli kralice ari) secilebiliyorsa queenFound: true yap ve 0-1000 arasi normalize [ymin, xmin, ymax, xmax] koordinatini ver. Emin degilsen uydurma, queenFound: false ve queenBox: null dondur.'
  ].join('\n');

  let lastErr = null;
  for (const attempt of GEMINI_ATTEMPTS) {
    try {
      return await requestSingleModel({ ...attempt, mimeType, base64, prompt, apiKey });
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Yapay zeka analizi tamamlanamadı.');
}

async function analyzeBeehivePhoto({ dataUrl, symptoms = [], apiKey = '' }) {
  const key = (apiKey || EMBEDDED_GEMINI_API_KEY || '').trim();
  if (!key) {
    const err = new Error('Yapay zeka API anahtarı henüz tanımlanmamış.');
    err.noKey = true;
    throw err;
  }
  const parsedImg = parseDataUrl(dataUrl);
  if (!parsedImg) {
    throw new Error('Geçersiz fotoğraf verisi. Lütfen JPEG veya PNG yükleyin.');
  }
  return callGeminiVision({
    mimeType: parsedImg.mimeType,
    base64: parsedImg.base64,
    symptoms,
    apiKey: key
  });
}

async function askGeminiBeekeepingAdvice({ promptText, apiKey = '' }) {
  const key = (apiKey || EMBEDDED_GEMINI_API_KEY || '').trim();
  if (!key) throw new Error('Yapay zeka API anahtarı bulunamadı.');
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: String(promptText || '') }] }],
      generationConfig: { temperature: 0.25 }
    });
    const req = https.request(
      {
        hostname: 'generativelanguage.googleapis.com',
        path: '/v1beta/models/gemini-flash-lite-latest:generateContent',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
          'Content-Length': Buffer.byteLength(body)
        },
        timeout: 20000
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => { raw += c; });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(raw || '{}');
            if (res.statusCode < 200 || res.statusCode >= 300) {
              return reject(new Error((parsed.error && parsed.error.message) || `HTTP ${res.statusCode}`));
            }
            const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
            resolve({ ok: true, text: text.trim() });
          } catch (err) { reject(err); }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Zaman aşımı.')));
    req.on('error', (err) => reject(err));
    req.write(body);
    req.end();
  });
}

async function transcribeAudioWithGemini({ dataUrl, apiKey = '' }) {
  const key = (apiKey || EMBEDDED_GEMINI_API_KEY || '').trim();
  if (!key) throw new Error('Yapay zeka API anahtarı bulunamadı.');
  const m = /^data:((?:audio|video|application)\/[a-zA-Z0-9.+_-]+)(?:;[^,]*)?;base64,(.+)$/.exec(String(dataUrl || ''));
  if (!m) throw new Error('Geçersiz ses kaydı formatı.');
  const mimeType = m[1].startsWith('audio/') ? m[1] : 'audio/webm';
  const base64 = m[2];
  const modelsToTry = ['gemini-flash-lite-latest', 'gemini-flash-latest'];
  let lastErr = null;
  for (const mdl of modelsToTry) {
    try {
      const res = await new Promise((resolve, reject) => {
        const body = JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                { text: 'Bu ses kaydındaki Türkçe arıcılık saha notunu kelimesi kelimesine yazılı metne çevir. Sadece konuşulan metni yaz, ekstra yorum veya başlık ekleme.' },
                { inline_data: { mime_type: mimeType, data: base64 } }
              ]
            }
          ],
          generationConfig: { temperature: 0.1 }
        });
        const req = https.request(
          {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/${mdl}:generateContent`,
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': key,
              'Content-Length': Buffer.byteLength(body)
            },
            timeout: 24000
          },
          (res) => {
            let raw = '';
            res.on('data', (c) => { raw += c; });
            res.on('end', () => {
              try {
                const parsed = JSON.parse(raw || '{}');
                if (res.statusCode < 200 || res.statusCode >= 300) {
                  return reject(new Error((parsed.error && parsed.error.message) || `HTTP ${res.statusCode}`));
                }
                const text = (parsed.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
                resolve({ ok: Boolean(text), transcript: text });
              } catch (err) { reject(err); }
            });
          }
        );
        req.on('timeout', () => req.destroy(new Error('Ses çevirme zaman aşımı.')));
        req.on('error', (err) => reject(err));
        req.write(body);
        req.end();
      });
      if (res && res.ok) return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Ses metne çevrilemedi.');
}

async function researchRegionalFloraWithGemini({ city = '', district = '', label = '', altitudeMeters = null, lat = null, lon = null, apiKey = '' } = {}) {
  const key = (apiKey || EMBEDDED_GEMINI_API_KEY || '').trim();
  if (!key) {
    const err = new Error('Yapay zeka API anahtarı bulunamadı. Ayarlar bölümünden Gemini API anahtarı ekleyin.');
    err.noKey = true;
    throw err;
  }
  const floraEngine = require('./shared/floraEngine');
  const prompt = floraEngine.buildFloraResearchPrompt({ city, district, label, altitudeMeters, lat, lon });
  const fallbackLabel = label || [district, city].filter(Boolean).join(', ') || 'Yerel Flora';
  const attempts = [
    { model: 'gemini-flash-latest', useThinkingZero: true, timeoutMs: 22000 },
    { model: 'gemini-flash-lite-latest', useThinkingZero: false, timeoutMs: 24000 }
  ];
  let lastErr = null;
  for (const att of attempts) {
    try {
      const res = await new Promise((resolve, reject) => {
        const generationConfig = {
          temperature: 0.2,
          responseMimeType: 'application/json'
        };
        if (att.useThinkingZero) generationConfig.thinkingConfig = { thinkingBudget: 0 };
        const body = JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig
        });
        const req = https.request(
          {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/${att.model}:generateContent`,
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': key,
              'Content-Length': Buffer.byteLength(body)
            },
            timeout: att.timeoutMs
          },
          (res) => {
            let raw = '';
            res.on('data', (c) => { raw += c; });
            res.on('end', () => {
              try {
                const parsed = JSON.parse(raw || '{}');
                if (res.statusCode < 200 || res.statusCode >= 300) {
                  return reject(new Error((parsed.error && parsed.error.message) || `Gemini HTTP ${res.statusCode}`));
                }
                const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
                const result = floraEngine.parseFloraResearchResponse(text, fallbackLabel);
                resolve({ ok: true, ...result });
              } catch (err) {
                reject(err);
              }
            });
          }
        );
        req.on('timeout', () => req.destroy(new Error('Flora araştırması zaman aşımına uğradı.')));
        req.on('error', (err) => reject(err));
        req.write(body);
        req.end();
      });
      if (res && res.ok) return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Bölgesel flora araştırılamadı.');
}

module.exports = {
  EMBEDDED_GEMINI_API_KEY,
  getEffectiveApiKey,
  analyzeBeehivePhoto,
  askGeminiBeekeepingAdvice,
  transcribeAudioWithGemini,
  researchRegionalFloraWithGemini
};
