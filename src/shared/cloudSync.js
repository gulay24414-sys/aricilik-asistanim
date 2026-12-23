(function (root) {
  'use strict';

  const CLOUD_MOBILE_BASE_URL = 'https://gulay24414-sys.github.io/aricilik-asistanim/';
  const DEFAULT_SUPABASE_URL = 'https://xqhizgzgoqofygwslnpx.supabase.co';
  const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhxaGl6Z3pnb3FvZnlnd3NsbnB4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNjMzMjUsImV4cCI6MjExMjkzOTMyNX0.-dIaq4rPR2Ky6AhGhg3maLO5YZx7jzLPCcFoR4OMuRg';
  const VAPID_PUBLIC_KEY = 'BD1grtPB6upwaHujqcpuPhAe6aiOnRsCP-rQGMU5l0dFab0ILJT2MWmlo-lljk4rvqEwTPD1r9UhAQLr-bRreHc';
  const PUSH_KEY_PREFIX = '__push__:';

  function normalizeBaseUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '');
  }

  function isConfigured(cfg) {
    return Boolean(
      cfg &&
      normalizeBaseUrl(cfg.supabaseUrl) &&
      String(cfg.supabaseAnonKey || '').trim() &&
      String(cfg.syncCode || '').trim()
    );
  }

  async function pushToSupabase(cfg, data) {
    if (!isConfigured(cfg)) return { ok: false, skipped: true, error: 'Bulut eşitleme ayarları eksik.' };
    const base = normalizeBaseUrl(cfg.supabaseUrl);
    const key = String(cfg.supabaseAnonKey).trim();
    const code = String(cfg.syncCode).trim();
    try {
      const res = await fetch(`${base}/rest/v1/apiary_sync`, {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({
          sync_code: code,
          data,
          updated_at: new Date().toISOString()
        })
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        return { ok: false, error: `HTTP ${res.status}${errText ? ': ' + errText.slice(0, 140) : ''}` };
      }
      return { ok: true, pushedAt: new Date().toISOString() };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Bulut gönderim hatası' };
    }
  }

  async function pullFromSupabase(cfg) {
    if (!isConfigured(cfg)) return { ok: false, skipped: true, error: 'Bulut eşitleme ayarları eksik.' };
    const base = normalizeBaseUrl(cfg.supabaseUrl);
    const key = String(cfg.supabaseAnonKey).trim();
    const code = String(cfg.syncCode).trim();
    try {
      const res = await fetch(
        `${base}/rest/v1/apiary_sync?sync_code=eq.${encodeURIComponent(code)}&select=data,updated_at&limit=1`,
        {
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`
          }
        }
      );
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        return { ok: false, error: `HTTP ${res.status}${errText ? ': ' + errText.slice(0, 140) : ''}` };
      }
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0 || !rows[0].data) {
        return { ok: true, empty: true, data: null, updatedAt: null };
      }
      return { ok: true, data: rows[0].data, updatedAt: rows[0].updated_at || null };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Bulut çekme hatası' };
    }
  }

  function buildCloudMobileLink(cfg) {
    if (!cfg || !cfg.syncCode) return CLOUD_MOBILE_BASE_URL;
    const code = String(cfg.syncCode).trim();
    const u = normalizeBaseUrl(cfg.supabaseUrl || '');
    const k = String(cfg.supabaseAnonKey || '').trim();
    // Varsayılan Supabase projesi kullanılıyorsa QR kodunu kısa ve kolay okunur tut
    if ((!u || u === DEFAULT_SUPABASE_URL) && (!k || k === DEFAULT_SUPABASE_ANON_KEY)) {
      return `${CLOUD_MOBILE_BASE_URL}?cloud=${encodeURIComponent(code)}`;
    }
    const payload = { c: code, u, k };
    let encoded = '';
    try {
      encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    } catch (_e) {
      encoded = '';
    }
    return encoded
      ? `${CLOUD_MOBILE_BASE_URL}?cloud=${encodeURIComponent(code)}#cfg=${encodeURIComponent(encoded)}`
      : `${CLOUD_MOBILE_BASE_URL}?cloud=${encodeURIComponent(code)}`;
  }

  function parseCloudConfigFromUrl(searchStr, hashStr) {
    try {
      const h = String(hashStr || '');
      const m = /cfg=([^&]+)/.exec(h);
      if (m && m[1]) {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
        if (decoded && decoded.c && decoded.u && decoded.k) {
          return { syncCode: decoded.c, supabaseUrl: decoded.u, supabaseAnonKey: decoded.k };
        }
      }
      const p = new URLSearchParams(String(searchStr || ''));
      const c = p.get('cloud');
      if (c) return { syncCode: c };
    } catch (_e) {}
    return null;
  }

  async function loadPushMeta(cfg) {
    if (!isConfigured(cfg)) return { ok: false, skipped: true, error: 'Bulut eşitleme ayarları eksik.' };
    const pushCfg = { ...cfg, syncCode: `${PUSH_KEY_PREFIX}${String(cfg.syncCode).trim()}` };
    const res = await pullFromSupabase(pushCfg);
    if (!res.ok) return res;
    const meta = (res.data && typeof res.data === 'object') ? res.data : {};
    return {
      ok: true,
      meta: {
        syncCode: String(cfg.syncCode).trim(),
        subscriptions: Array.isArray(meta.subscriptions) ? meta.subscriptions : [],
        lastSent: (meta.lastSent && typeof meta.lastSent === 'object') ? meta.lastSent : {},
        updatedAt: meta.updatedAt || null
      }
    };
  }

  async function savePushSubscription(cfg, subscriptionJson) {
    if (!isConfigured(cfg)) return { ok: false, skipped: true, error: 'Arılık Eşitleme Kodu ayarlı değil.' };
    if (!subscriptionJson || !subscriptionJson.endpoint) {
      return { ok: false, error: 'Geçersiz push aboneliği.' };
    }
    const baseCode = String(cfg.syncCode).trim();
    const existing = await loadPushMeta(cfg);
    if (!existing.ok) return existing;
    const subs = existing.meta.subscriptions.filter((s) => s && s.endpoint && s.endpoint !== subscriptionJson.endpoint);
    subs.push({
      endpoint: subscriptionJson.endpoint,
      expirationTime: subscriptionJson.expirationTime || null,
      keys: subscriptionJson.keys || {},
      updatedAt: new Date().toISOString()
    });
    const nextMeta = {
      syncCode: baseCode,
      subscriptions: subs.slice(-10),
      lastSent: existing.meta.lastSent || {},
      updatedAt: new Date().toISOString()
    };
    const pushCfg = { ...cfg, syncCode: `${PUSH_KEY_PREFIX}${baseCode}` };
    const saveRes = await pushToSupabase(pushCfg, nextMeta);
    if (!saveRes.ok) return saveRes;
    return { ok: true, count: nextMeta.subscriptions.length };
  }

  const api = {
    CLOUD_MOBILE_BASE_URL,
    DEFAULT_SUPABASE_URL,
    DEFAULT_SUPABASE_ANON_KEY,
    VAPID_PUBLIC_KEY,
    PUSH_KEY_PREFIX,
    isConfigured,
    pushToSupabase,
    pullFromSupabase,
    loadPushMeta,
    savePushSubscription,
    buildCloudMobileLink,
    parseCloudConfigFromUrl
  };

  if (root && typeof root === 'object') {
    root.ARICILIK_CLOUD_SYNC = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
