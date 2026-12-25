const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { analyzeBeehivePhoto, getEffectiveApiKey } = require('./aiVision');

function getLanIps() {
  const nets = os.networkInterfaces();
  const candidates = [];
  const virtualRe = /vethernet|virtualbox|vmware|hyper-v|wsl|loopback|tap|tun|zerotier|tailscale|hamachi|bluetooth|npcap/i;
  for (const name of Object.keys(nets)) {
    const isVirtual = virtualRe.test(name);
    const isWifi = /wi-?fi|wlan|wireless|kablosuz/i.test(name);
    const isEth = /ethernet|yerel/i.test(name);
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        const addr = net.address;
        if (addr.startsWith('169.254.')) continue; // link-local APIPA
        let score = 0;
        if (!isVirtual) score += 100;
        if (isWifi) score += 50;
        else if (isEth) score += 30;
        if (addr.startsWith('192.168.')) score += 20;
        else if (addr.startsWith('10.')) score += 10;
        candidates.push({ addr, score });
      }
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates.map((c) => c.addr);
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.html') return 'text/html; charset=utf-8';
  if (ext === '.js') return 'application/javascript; charset=utf-8';
  if (ext === '.css') return 'text/css; charset=utf-8';
  if (ext === '.json') return 'application/json; charset=utf-8';
  if (ext === '.png') return 'image/png';
  if (ext === '.svg') return 'image/svg+xml; charset=utf-8';
  if (ext === '.ico') return 'image/x-icon';
  return 'application/octet-stream';
}

function mergeById(existingArr = [], incomingArr = []) {
  const map = new Map();
  for (const item of existingArr) {
    if (item && item.id) map.set(item.id, item);
  }
  for (const item of incomingArr) {
    if (item && item.id) {
      const prev = map.get(item.id);
      if (!prev || (item.updatedAt || '') >= (prev.updatedAt || '')) {
        map.set(item.id, item);
      }
    }
  }
  return Array.from(map.values());
}

function applyMobileSyncPayload(currentData, payload) {
  const next = JSON.parse(JSON.stringify(currentData));
  const nowIso = new Date().toISOString();

  if (Array.isArray(payload.inspections)) {
    next.inspections = mergeById(next.inspections, payload.inspections);
    payload.inspections.forEach((insp) => {
      const hive = next.hives.find((h) => h.id === insp.hiveId);
      if (hive && insp.date && (!hive.lastInspection || insp.date >= hive.lastInspection)) {
        hive.lastInspection = insp.date;
      }
    });
  }
  if (Array.isArray(payload.feedings)) {
    next.feedings = mergeById(next.feedings, payload.feedings);
  }
  if (Array.isArray(payload.varroaLogs)) {
    next.varroaLogs = mergeById(next.varroaLogs, payload.varroaLogs);
  }
  if (Array.isArray(payload.harvests)) {
    next.harvests = mergeById(next.harvests, payload.harvests);
  }
  if (Array.isArray(payload.finances)) {
    next.finances = mergeById(next.finances, payload.finances);
  }
  if (Array.isArray(payload.tasks)) {
    next.tasks = mergeById(next.tasks, payload.tasks);
  }
  if (Array.isArray(payload.queenEvents)) {
    next.queenEvents = mergeById(next.queenEvents, payload.queenEvents);
  }
  if (Array.isArray(payload.calendarEvents)) {
    next.calendarEvents = mergeById(next.calendarEvents, payload.calendarEvents);
  }
  if (Array.isArray(payload.voiceNotes)) {
    next.voiceNotes = mergeById(next.voiceNotes, payload.voiceNotes);
  }
  if (Array.isArray(payload.generalNotes)) {
    next.generalNotes = mergeById(next.generalNotes, payload.generalNotes);
  }
  if (Array.isArray(payload.lineageRecords)) {
    next.lineageRecords = mergeById(next.lineageRecords, payload.lineageRecords);
  }
  if (payload.settingsPatch && typeof payload.settingsPatch === 'object') {
    next.settings = { ...(next.settings || {}), ...payload.settingsPatch };
  }
  if (Array.isArray(payload.hivesPatch)) {
    for (const patch of payload.hivesPatch) {
      if (!patch || !patch.id) continue;
      const idx = next.hives.findIndex((h) => h.id === patch.id);
      if (idx >= 0) {
        next.hives[idx] = { ...next.hives[idx], ...patch };
      } else if (patch.name) {
        next.hives.push(patch);
      }
    }
  }
  if (Array.isArray(payload.deletedIds)) {
    const delSet = new Set(payload.deletedIds);
    next.inspections = (next.inspections || []).filter((x) => !delSet.has(x.id));
    next.feedings = (next.feedings || []).filter((x) => !delSet.has(x.id));
    next.varroaLogs = (next.varroaLogs || []).filter((x) => !delSet.has(x.id));
    next.voiceNotes = (next.voiceNotes || []).filter((x) => !delSet.has(x.id));
    next.generalNotes = (next.generalNotes || []).filter((x) => !delSet.has(x.id));
    next.tasks = (next.tasks || []).filter((x) => !delSet.has(x.id));
    next.queenEvents = (next.queenEvents || []).filter((x) => !delSet.has(x.id));
  }

  next.lastSyncedAt = nowIso;
  return next;
}

function createMobileServer({ getData, saveData, mergeWithDefaults, onDataUpdated, rootDir, port = 47820 }) {
  let server = null;
  let actualPort = port;
  let lastClientSync = null;

  const mobileDir = path.join(rootDir, 'src', 'mobile');
  const assetsDir = path.join(rootDir, 'assets');
  const qrFile = path.join(rootDir, 'src', 'qr.js');
  const utilsFile = path.join(rootDir, 'src', 'shared', 'utils.js');
  const cloudSyncFile = path.join(rootDir, 'src', 'shared', 'cloudSync.js');
  const floraFile = path.join(rootDir, 'src', 'shared', 'floraEngine.js');

  function sendJson(res, status, obj) {
    const body = JSON.stringify(obj);
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'no-store'
    });
    res.end(body);
  }

  function serveFile(res, filePath) {
    fs.readFile(filePath, (err, buf) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': getContentType(filePath),
        'Cache-Control': 'no-cache'
      });
      res.end(buf);
    });
  }

  function handleRequest(req, res) {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      res.end();
      return;
    }

    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;

    if (pathname === '/api/ping' && req.method === 'GET') {
      const data = getData();
      return sendJson(res, 200, {
        ok: true,
        apiaryName: (data.settings && data.settings.apiaryName) || 'Arıcılık Asistanım',
        version: '1.3.0',
        serverTime: new Date().toISOString(),
        lastSyncedAt: data.lastSyncedAt || null
      });
    }

    if (pathname === '/api/data' && req.method === 'GET') {
      const data = getData();
      return sendJson(res, 200, { ok: true, data, serverTime: new Date().toISOString() });
    }

    if (pathname === '/api/sync' && req.method === 'POST') {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
        if (raw.length > 15 * 1024 * 1024) {
          req.destroy();
        }
      });
      req.on('end', () => {
        try {
          const payload = raw ? JSON.parse(raw) : {};
          const current = getData();
          const merged = mergeWithDefaults(applyMobileSyncPayload(current, payload));
          saveData(merged);
          lastClientSync = new Date().toISOString();
          if (typeof onDataUpdated === 'function') onDataUpdated(merged);
          sendJson(res, 200, { ok: true, data: merged, syncedAt: lastClientSync });
        } catch (err) {
          sendJson(res, 400, { ok: false, error: err.message });
        }
      });
      return;
    }

    if (pathname === '/api/analyze-photo' && req.method === 'POST') {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
        if (raw.length > 12 * 1024 * 1024) {
          req.destroy();
        }
      });
      req.on('end', async () => {
        try {
          const payload = raw ? JSON.parse(raw) : {};
          const current = getData();
          const apiKey = getEffectiveApiKey(current);
          const result = await analyzeBeehivePhoto({
            dataUrl: payload.dataUrl,
            symptoms: payload.symptoms || [],
            apiKey
          });
          sendJson(res, 200, { ok: true, result });
        } catch (err) {
          sendJson(res, err.noKey ? 400 : 500, {
            ok: false,
            noKey: Boolean(err.noKey),
            error: err.message || 'Fotoğraf analizi başarısız.'
          });
        }
      });
      return;
    }

    if (pathname === '/api/transcribe-audio' && req.method === 'POST') {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
        if (raw.length > 12 * 1024 * 1024) {
          req.destroy();
        }
      });
      req.on('end', async () => {
        try {
          const payload = raw ? JSON.parse(raw) : {};
          const { transcribeAudioWithGemini, getEffectiveApiKey } = require('./aiVision');
          const current = mergeWithDefaults(getData());
          const result = await transcribeAudioWithGemini({
            dataUrl: payload && payload.dataUrl,
            apiKey: getEffectiveApiKey(current)
          });
          sendJson(res, 200, result);
        } catch (err) {
          sendJson(res, 500, { ok: false, error: err.message || 'Ses metne çevrilemedi.' });
        }
      });
      return;
    }

    if (pathname === '/api/research-flora' && req.method === 'POST') {
      let raw = '';
      req.on('data', (chunk) => {
        raw += chunk;
        if (raw.length > 256 * 1024) req.destroy();
      });
      req.on('end', async () => {
        try {
          const payload = raw ? JSON.parse(raw) : {};
          const { researchRegionalFloraWithGemini, getEffectiveApiKey } = require('./aiVision');
          const current = mergeWithDefaults(getData());
          const result = await researchRegionalFloraWithGemini({
            ...(payload || {}),
            apiKey: getEffectiveApiKey(current)
          });
          sendJson(res, 200, result);
        } catch (err) {
          sendJson(res, err.noKey ? 400 : 500, {
            ok: false,
            noKey: Boolean(err.noKey),
            error: err.message || 'Bölgesel flora araştırılamadı.'
          });
        }
      });
      return;
    }

    if (pathname === '/offline.html') {
      try {
        const htmlRaw = fs.readFileSync(path.join(mobileDir, 'index.html'), 'utf8');
        const cssRaw = fs.readFileSync(path.join(mobileDir, 'mobile.css'), 'utf8');
        const qrRaw = fs.readFileSync(qrFile, 'utf8');
        const utilsRaw = fs.existsSync(utilsFile) ? fs.readFileSync(utilsFile, 'utf8') : '';
        const cloudRaw = fs.existsSync(cloudSyncFile) ? fs.readFileSync(cloudSyncFile, 'utf8') : '';
        const floraRaw = fs.existsSync(floraFile) ? fs.readFileSync(floraFile, 'utf8') : '';
        const jsRaw = fs.readFileSync(path.join(mobileDir, 'mobile.js'), 'utf8');
        const dataSnap = JSON.stringify(mergeWithDefaults(getData())).replace(/<\/script/gi, '<\\/script');
        const bundle = htmlRaw
          .replace('<link rel="stylesheet" href="./mobile.css" />', `<style>${cssRaw}</style>`)
          .replace('<script src="./utils.js"></script>', `<script>${utilsRaw}</script>`)
          .replace('<script src="./cloudSync.js"></script>', `<script>${cloudRaw}</script>`)
          .replace('<script src="./floraEngine.js"></script>', `<script>${floraRaw}</script>`)
          .replace('<script src="./qr.js"></script>', `<script>window.__OFFLINE_SNAPSHOT__=${dataSnap};</script><script>${qrRaw}</script>`)
          .replace('<script src="./mobile.js"></script>', `<script>${jsRaw}</script>`);
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Disposition': 'attachment; filename="aricilik-cevrimdisi.html"',
          'Cache-Control': 'no-store'
        });
        res.end(bundle, 'utf8');
      } catch (e) {
        sendText(res, 500, 'Offline paketi olusturulamadi: ' + e.message);
      }
      return;
    }

    if (pathname === '/utils.js') return serveFile(res, utilsFile);
    if (pathname === '/cloudSync.js') return serveFile(res, cloudSyncFile);
    if (pathname === '/floraEngine.js') return serveFile(res, floraFile);
    if (pathname === '/qr.js') return serveFile(res, qrFile);
    if (pathname === '/apple-touch-icon.png') {
      return serveFile(res, path.join(assetsDir, 'icon-192.png'));
    }
    if (pathname === '/icon-192.png') {
      return serveFile(res, path.join(assetsDir, 'icon-192.png'));
    }
    if (pathname === '/icon-512.png') {
      return serveFile(res, path.join(assetsDir, 'icon-512.png'));
    }
    if (pathname === '/newyear.jpg') {
      return serveFile(res, path.join(assetsDir, 'scenes', 'newyear.jpg'));
    }

    const safeRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    if (safeRel.includes('..')) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    const target = path.join(mobileDir, safeRel);
    if (fs.existsSync(target) && fs.statSync(target).isFile()) {
      return serveFile(res, target);
    }
    return serveFile(res, path.join(mobileDir, 'index.html'));
  }

  function start() {
    return new Promise((resolve) => {
      server = http.createServer(handleRequest);
      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE' && actualPort < port + 10) {
          actualPort += 1;
          server.listen(actualPort, '0.0.0.0');
        } else {
          resolve({ ok: false, error: err.message });
        }
      });
      server.listen(actualPort, '0.0.0.0', () => {
        resolve(getInfo());
      });
    });
  }

  function stop() {
    if (server) {
      server.close();
      server = null;
    }
  }

  function getInfo() {
    const ips = getLanIps();
    const primaryIp = ips[0] || 'localhost';
    return {
      ok: Boolean(server && server.listening),
      port: actualPort,
      ips,
      primaryUrl: `http://${primaryIp}:${actualPort}`,
      localUrl: `http://localhost:${actualPort}`,
      lastClientSync
    };
  }

  return { start, stop, getInfo };
}

module.exports = { createMobileServer };
