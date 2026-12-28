'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const url = require('url');
const zlib = require('zlib');
const crypto = require('crypto');
const webpush = require('web-push');

const ROOT = __dirname;
const CONFIG_PATH = path.join(ROOT, 'config.json');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'data');
const SUBS_PATH = path.join(DATA_DIR, 'subscriptions.json');
const UNREAD_PATH = path.join(DATA_DIR, 'unread.json');
const PAIR_DIR = path.join(ROOT, 'pairing');
const LOG_DIR = path.join(ROOT, 'logs');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(PAIR_DIR, { recursive: true });
fs.mkdirSync(LOG_DIR, { recursive: true });

if (!fs.existsSync(CONFIG_PATH)) {
  console.error('config.json not found. Run: node setup.js');
  process.exit(1);
}
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
if (!config.vapid || !config.vapid.publicKey || !config.vapid.privateKey) {
  const generated = webpush.generateVAPIDKeys();
  config.vapid = {
    publicKey: generated.publicKey,
    privateKey: generated.privateKey,
    subject: 'mailto:admin@example.com',
    ...(config.vapid || {})
  };
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');
}
webpush.setVapidDetails(
  config.vapid.subject || 'mailto:admin@example.com',
  config.vapid.publicKey,
  config.vapid.privateKey
);

const PORT = Number(config.port || 4310);
const HOST = '127.0.0.1';
const SESSION_LIMIT = Number(config.sessionLimit || 10);
const ALL_SESSION_LIMIT = Math.min(Math.max(Number(config.allSessionLimit || 200), 10), 200);
const TURN_LIMIT = Number(config.turnLimit || 3);
const MESSAGE_FETCH_LIMIT = Math.min(Number(config.messageFetchLimit || 200), 200);
const TOKEN = String(config.token || '');
const DEVICE_ID = crypto.createHash('sha256').update(TOKEN).digest('hex').slice(0, 12);
let DEVICE_NAME = String(config.deviceName || os.hostname() || 'ICODE PC');
const APP_NAME = String(config.appName || 'ICODE');

let serviceCache = null;

function log(...args) {
  const ts = new Date().toISOString();
  console.log(`[${ts}]`, ...args);
}

function readJsonFile(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; }
}

function writeJsonFile(p, data) {
  const tmp = p + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, p);
}

function resolveUpstream() {
  if (config.upstreamMode === 'standalone') {
    const u = new URL(config.standaloneUrl || 'http://127.0.0.1:4096');
    return {
      host: u.hostname,
      port: Number(u.port || (u.protocol === 'https:' ? 443 : 80)),
      password: config.standalonePassword || ''
    };
  }
  const candidates = [
    process.env.KKCODE_SERVICE_JSON,
    config.serviceJson,
    process.env.XDG_STATE_HOME && path.join(process.env.XDG_STATE_HOME, 'opencode', 'service.json'),
    path.join(os.homedir(), '.local', 'state', 'opencode', 'service.json')
  ].filter(Boolean);
  for (const p of candidates) {
    try {
      if (!fs.existsSync(p)) continue;
      const st = fs.statSync(p);
      if (!serviceCache || serviceCache.path !== p || serviceCache.mtimeMs !== st.mtimeMs) {
        const j = JSON.parse(fs.readFileSync(p, 'utf8'));
        const u = new URL(j.url);
        serviceCache = {
          path: p,
          mtimeMs: st.mtimeMs,
          host: u.hostname,
          port: Number(u.port || 80),
          password: String(j.password || '')
        };
        log('Upstream service:', `${serviceCache.host}:${serviceCache.port}`, 'via', p);
      }
      return serviceCache;
    } catch (e) {
      log('service.json read failed:', e.message);
    }
  }
  if (serviceCache) return serviceCache;
  throw new Error('OpenCode service.json not found');
}

function basicAuth(password) {
  return 'Basic ' + Buffer.from('opencode:' + password).toString('base64');
}

function upstreamRequest(method, reqPath, bodyBuf, extraHeaders = {}) {
  const up = resolveUpstream();
  return new Promise((resolve, reject) => {
    const headers = { ...extraHeaders };
    if (up.password) headers.Authorization = basicAuth(up.password);
    if (bodyBuf && bodyBuf.length) headers['Content-Length'] = bodyBuf.length;
    const req = http.request({
      host: up.host,
      port: up.port,
      method,
      path: reqPath,
      headers,
      timeout: 120000
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        resolve({ status: res.statusCode || 500, headers: res.headers, body: Buffer.concat(chunks) });
      });
    });
    req.on('timeout', () => req.destroy(new Error('upstream timeout')));
    req.on('error', reject);
    if (bodyBuf && bodyBuf.length) req.write(bodyBuf);
    req.end();
  });
}

async function upstreamJson(method, reqPath, bodyObj) {
  const body = bodyObj === undefined ? null : Buffer.from(JSON.stringify(bodyObj), 'utf8');
  const res = await upstreamRequest(method, reqPath, body, body ? { 'Content-Type': 'application/json' } : {});
  let json = null;
  try { json = JSON.parse(res.body.toString('utf8')); } catch {}
  return { ...res, json };
}

function checkAuth(req, urlObj) {
  const header = String(req.headers.authorization || '');
  if (header === 'Bearer ' + TOKEN) return true;
  if (urlObj && urlObj.searchParams.get('token') === TOKEN) return true;
  return false;
}

function sendJson(res, status, obj) {
  const raw = Buffer.from(JSON.stringify(obj), 'utf8');
  const accept = String((res.req && res.req.headers && res.req.headers['accept-encoding']) || '');
  const useGzip = raw.length > 512 && /\bgzip\b/i.test(accept);
  const data = useGzip ? zlib.gzipSync(raw, { level: 6 }) : raw;
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': data.length,
    'Cache-Control': 'no-store',
    'Vary': 'Accept-Encoding'
  };
  if (useGzip) headers['Content-Encoding'] = 'gzip';
  res.writeHead(status, headers);
  res.end(data);
}

function readBody(req, limit = 20 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('request body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const buf = await readBody(req);
  if (!buf.length) return {};
  return JSON.parse(buf.toString('utf8'));
}

function loadSubs() {
  const data = readJsonFile(SUBS_PATH, []);
  return Array.isArray(data) ? data : [];
}

function saveSubs(subs) {
  writeJsonFile(SUBS_PATH, subs);
}

function loadUnread() {
  const data = readJsonFile(UNREAD_PATH, {});
  return (data && typeof data === 'object' && !Array.isArray(data)) ? data : {};
}
function saveUnread(data) {
  try { writeJsonFile(UNREAD_PATH, data); } catch (e) { log('unread save failed:', e.message); }
}
function markUnread(sessionID, eventType) {
  if (!sessionID) return;
  const data = loadUnread();
  data[sessionID] = { at: Date.now(), type: String(eventType || '') };
  const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
  for (const [sid, info] of Object.entries(data)) {
    if (!info || !info.at || info.at < cutoff) delete data[sid];
  }
  saveUnread(data);
}

function unreadCountNow() {
  try { return Object.keys(loadUnread()).length; } catch { return 0; }
}

async function sendPushToAll(payload) {
  const subs = loadSubs();
  if (!subs.length) {
    log('push skipped: no subscriptions');
    return { sent: 0, total: 0 };
  }
  const body = JSON.stringify(payload);
  let sent = 0;
  const kept = [];
  for (const sub of subs) {
    try {
      const res = await webpush.sendNotification(sub, body, { TTL: 3600, urgency: 'high' });
      sent += 1;
      kept.push(sub);
      log('push accepted:', res && res.statusCode ? res.statusCode : 'ok', `${sent}/${subs.length}`, payload && payload.tag ? String(payload.tag) : '');
    } catch (e) {
      const code = e && e.statusCode;
      log('push failed:', code || '', e && e.message ? e.message : String(e));
      if (code === 404 || code === 410) {
        log('removing expired subscription');
      } else {
        kept.push(sub);
      }
    }
  }
  if (kept.length !== subs.length) saveSubs(kept);
  log('push result:', `${sent}/${subs.length}`, payload && payload.title ? String(payload.title) : '');
  return { sent, total: subs.length };
}

function shrinkNode(node, stats) {
  if (Array.isArray(node)) return node.map((x) => shrinkNode(x, stats));
  if (node && typeof node === 'object') {
    if (node.type === 'file' && typeof node.uri === 'string' && node.uri.length > 10000) {
      stats.files += 1;
      stats.saved += node.uri.length;
      return { type: 'text', text: '[图片/文件内容已省略]' };
    }
    const out = {};
    for (const [k, v] of Object.entries(node)) out[k] = shrinkNode(v, stats);
    return out;
  }
  if (typeof node === 'string' && node.length > 12000) {
    stats.texts += 1;
    stats.saved += node.length - 12000;
    return node.slice(0, 12000) + '\n...[内容过长已截断]';
  }
  return node;
}

async function proxyRaw(req, res, targetPath) {
  const up = resolveUpstream();
  const headers = {};
  const stripHeaders = ['host', 'connection', 'authorization', 'accept-encoding', 'content-length',
    'origin', 'referer', 'sec-fetch-site', 'sec-fetch-mode', 'sec-fetch-dest', 'sec-fetch-user'];
  for (const [k, v] of Object.entries(req.headers)) {
    if (stripHeaders.includes(k.toLowerCase())) continue;
    if (k.toLowerCase().startsWith('x-forwarded-') || k.toLowerCase().startsWith('tailscale-')) continue;
    headers[k] = v;
  }
  headers['accept-encoding'] = 'identity';
  if (up.password) headers.Authorization = basicAuth(up.password);

  const body = ['GET', 'HEAD'].includes(req.method) ? null : await readBody(req, 64 * 1024 * 1024);
  if (body && body.length) headers['Content-Length'] = body.length;

  const upReq = http.request({
    host: up.host,
    port: up.port,
    method: req.method,
    path: targetPath,
    headers
  }, (upRes) => {
    if (upRes.statusCode >= 400) {
      const dbg = {};
      for (const k of Object.keys(req.headers)) {
        if (k === 'authorization') continue;
        dbg[k] = req.headers[k];
      }
      log('proxy status', upRes.statusCode, req.method, targetPath, 'reqHeaders=', JSON.stringify(dbg));
    }
    const outHeaders = {};
    for (const [k, v] of Object.entries(upRes.headers)) {
      if (['connection', 'transfer-encoding', 'content-length', 'content-encoding'].includes(k.toLowerCase())) continue;
      outHeaders[k] = v;
    }
    res.writeHead(upRes.statusCode || 502, outHeaders);
    upRes.pipe(res);
    upRes.on('error', () => { try { res.end(); } catch {} });
  });
  upReq.on('error', (e) => {
    log('proxy error:', req.method, targetPath, e.message);
    if (!res.headersSent) sendJson(res, 502, { error: 'OpenCode upstream error: ' + e.message });
    else try { res.end(); } catch {}
  });
  if (body && body.length) upReq.write(body);
  upReq.end();
}

async function handleSessionList(req, res, urlObj) {
  const isAll = urlObj.searchParams.get('scope') === 'all';
  const limit = isAll ? ALL_SESSION_LIMIT : SESSION_LIMIT;
  const params = new URLSearchParams(urlObj.searchParams);
  params.delete('scope');
  params.delete('token');
  params.set('limit', String(limit));
  params.set('order', 'desc');
  if (!params.has('archived')) params.set('archived', 'false');
  const upstream = await upstreamJson('GET', `/api/session?${params.toString()}`);
  if (upstream.status !== 200 || !upstream.json || !Array.isArray(upstream.json.data)) {
    return sendJson(res, upstream.status || 502, upstream.json || { error: 'upstream error' });
  }
  const unreadMap = loadUnread();
  const data = upstream.json.data.slice(0, limit).map((s) => ({
    id: s.id,
    title: s.title || '未命名任务',
    time: s.time || {},
    location: s.location || {},
    unread: unreadMap[s.id] || null
  }));
  return sendJson(res, 200, { data, cursor: { previous: null, next: null } });
}

function clipText(s, limit = 12000) {
  const text = String(s || '');
  if (text.length <= limit) return text;
  return text.slice(0, limit) + '\n...[内容过长已截断]';
}

// Keep only what the mobile UI actually renders. Drop reasoning/tool payloads
// and large raw fields to keep responses small and fast over mobile tunnels.
function compactMessage(m) {
  if (!m || typeof m !== 'object' || !m.type) return null;
  const t = m.time || {};
  if (m.type === 'user') {
    const text = m.text || (Array.isArray(m.content) ? m.content.filter((c) => c && c.type === 'text').map((c) => c.text || '').join('\n') : '');
    const files = (Array.isArray(m.files) ? m.files : [])
      .map((f) => {
        if (!f || typeof f !== 'object') return null;
        const name = String(f.name || f.filename || '附件');
        const mime = String(f.mime || '');
        if (!name && !mime) return null;
        return { name, mime };
      })
      .filter(Boolean);
    if (!text && !files.length) return null;
    return {
      id: m.id,
      type: 'user',
      time: { created: t.created || 0 },
      text: clipText(text, 8000),
      ...(files.length ? { files } : {})
    };
  }
  if (m.type === 'assistant') {
    const content = [];
    for (const part of (m.content || [])) {
      if (!part) continue;
      if (part.type === 'text' && part.text && part.text.trim()) {
        content.push({ type: 'text', text: clipText(part.text, 12000) });
      } else if (part.type === 'tool' && part.name) {
        content.push({ type: 'tool', name: String(part.name) });
      }
    }
    if (!content.length) return null;
    return {
      id: m.id,
      type: 'assistant',
      time: { created: t.created || 0, streamed: t.streamed || 0, completed: t.completed || 0 },
      content
    };
  }
  if (m.type === 'idle') {
    return { id: m.id, type: 'idle', time: { created: t.created || 0 }, outcome: m.outcome || '' };
  }
  if (m.type === 'system') {
    if (!m.text) return null;
    return { id: m.id, type: 'system', time: { created: t.created || 0 }, text: clipText(m.text, 4000) };
  }
  return null;
}

async function fetchMessagePages(sessionID, includeAll) {
  // First page is newest-first and can pass order=desc; later pages must use cursor only.
  const first = await upstreamJson('GET', `/api/session/${encodeURIComponent(sessionID)}/message?limit=${MESSAGE_FETCH_LIMIT}&order=desc`);
  if (first.status !== 200 || !first.json || !Array.isArray(first.json.data)) {
    return { ok: false, status: first.status || 502, json: first.json || { error: 'upstream error' } };
  }
  const all = first.json.data.slice();
  let cursor = first.json.cursor && first.json.cursor.next;
  let pages = 1;
  const MAX_PAGES = 10; // cap full-history load at ~2000 messages to protect mobile/memory
  while (includeAll && cursor && pages < MAX_PAGES) {
    const nextPath = `/api/session/${encodeURIComponent(sessionID)}/message?limit=${MESSAGE_FETCH_LIMIT}&cursor=${encodeURIComponent(cursor)}`;
    const res = await upstreamJson('GET', nextPath);
    if (res.status !== 200 || !res.json || !Array.isArray(res.json.data) || !res.json.data.length) break;
    all.push(...res.json.data);
    cursor = res.json.cursor && res.json.cursor.next;
    pages += 1;
  }
  return { ok: true, all, pages };
}

async function handleMessageList(req, res, urlObj, sessionID) {
  const clientOrder = (urlObj.searchParams.get('order') || 'desc').toLowerCase();
  const turnsParam = String(urlObj.searchParams.get('turns') || '').toLowerCase();
  const includeAll = turnsParam === 'all';
  const fetched = await fetchMessagePages(sessionID, includeAll);
  if (!fetched.ok) {
    return sendJson(res, fetched.status, fetched.json);
  }
  const all = fetched.all;
  // 1) select only recent N user turns (default 3); or all history in on-demand full mode
  let selected = all;
  let userSeen = 0;
  if (!includeAll) {
    const limitTurns = Math.max(1, Number(TURN_LIMIT) || 3);
    let cutIndex = all.length;
    for (let i = 0; i < all.length; i++) {
      const item = all[i];
      const isUser = item && (item.type === 'user' || item.role === 'user');
      if (isUser) {
        userSeen += 1;
        if (userSeen === limitTurns) {
          cutIndex = i + 1;
          break;
        }
      }
    }
    selected = all.slice(0, cutIndex);
  } else {
    userSeen = all.filter((x) => x && (x.type === 'user' || x.role === 'user')).length;
  }
  // newest-first -> compact -> chronological
  let data = selected.map(compactMessage).filter(Boolean);
  data.reverse();
  const outBytes = Buffer.byteLength(JSON.stringify({ data }), 'utf8');
  log(`MSG ${sessionID} mode=${includeAll ? 'all' : 'recent' + TURN_LIMIT} pages=${fetched.pages} fetched=${all.length} kept=${data.length} users=${userSeen} outBytes=${outBytes}`);
  return sendJson(res, 200, { data, cursor: { previous: null, next: null } });
}

let modelsCache = { at: 0, payload: null };

async function getModelsPayload() {
  if (modelsCache.payload && Date.now() - modelsCache.at < 120000) return modelsCache.payload;
  let mres = await upstreamJson('GET', '/api/model?types=chat');
  if (!mres || mres.status !== 200 || !mres.json || !Array.isArray(mres.json.data) || !mres.json.data.length) {
    await new Promise((r) => setTimeout(r, 800));
    mres = await upstreamJson('GET', '/api/model?types=chat');
  }
  if (!mres || mres.status !== 200 || !mres.json || !Array.isArray(mres.json.data)) {
    const e = new Error((mres && mres.json && (mres.json.message || mres.json.error)) || '无法获取模型列表');
    e.status = (mres && mres.status >= 400) ? mres.status : 502;
    throw e;
  }
  const [pres, defres] = await Promise.all([
    upstreamJson('GET', '/api/provider').catch(() => null),
    upstreamJson('GET', '/api/model/default').catch(() => null)
  ]);
  const providerNames = {};
  if (pres && pres.status === 200 && pres.json && Array.isArray(pres.json.data)) {
    for (const p of pres.json.data) {
      if (p && p.id) providerNames[String(p.id)] = String(p.name || p.id);
    }
  }
  const seen = new Set();
  const models = [];
  for (const m of mres.json.data) {
    if (!m || m.enabled === false) continue;
    if (m.type && m.type !== 'chat') continue;
    const providerID = String(m.providerID || '');
    const id = String(m.id || '');
    if (!id || !providerID) continue;
    const key = providerID + '::' + id;
    if (seen.has(key)) continue;
    seen.add(key);
    const variants = Array.isArray(m.variants) ? m.variants.map((v) => v && v.id).filter(Boolean).map(String) : [];
    models.push({
      key,
      id,
      providerID,
      modelID: String(m.modelID || id),
      name: String(m.name || m.modelID || id),
      providerName: String(providerNames[providerID] || providerID),
      variants,
      context: m.limit && Number(m.limit.context) ? Number(m.limit.context) : 0
    });
  }
  models.sort((a, b) => a.providerName.localeCompare(b.providerName, 'zh-CN') || a.name.localeCompare(b.name, 'zh-CN', { numeric: true, sensitivity: 'base' }));
  let defaultModel = null;
  const dm = defres && defres.status === 200 && defres.json && defres.json.data;
  if (dm && typeof dm === 'object' && dm.id && dm.providerID) {
    const providerID = String(dm.providerID);
    defaultModel = {
      key: providerID + '::' + String(dm.id),
      id: String(dm.id),
      providerID,
      name: String(dm.name || dm.id),
      providerName: String(providerNames[providerID] || providerID)
    };
  }
  const payload = { models, defaultModel, updatedAt: Date.now() };
  modelsCache = { at: Date.now(), payload };
  return payload;
}

function listDirectoryPayload(rawPath) {
  const home = os.homedir();
  let input = String(rawPath || '').trim();
  if ((input.startsWith('"') && input.endsWith('"')) || (input.startsWith("'") && input.endsWith("'"))) {
    input = input.slice(1, -1).trim();
  }
  if (input === '~' || input === '~/' || input === '~\\') input = home;
  else if (input.startsWith('~/') || input.startsWith('~\\')) input = path.join(home, input.slice(2));
  if (/^[A-Za-z]:$/.test(input)) input += '\\';
  let resolved;
  if (!input) {
    resolved = config.defaultDirectory || home;
  } else {
    resolved = path.resolve(input);
  }
  let st;
  try { st = fs.statSync(resolved); } catch { const e = new Error('目录不存在：' + resolved); e.status = 404; throw e; }
  if (!st.isDirectory()) { const e = new Error('不是文件夹：' + resolved); e.status = 400; throw e; }
  let entries;
  try { entries = fs.readdirSync(resolved, { withFileTypes: true }); }
  catch (e) { const err = new Error('无法读取目录：' + e.message); err.status = 403; throw err; }
  const dirs = [];
  for (const ent of entries) {
    const full = path.join(resolved, ent.name);
    let isDir = ent.isDirectory();
    if (!isDir && ent.isSymbolicLink()) {
      try { isDir = fs.statSync(full).isDirectory(); } catch {}
    }
    if (isDir) dirs.push({ name: ent.name, path: full });
  }
  dirs.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN', { numeric: true, sensitivity: 'base' }));
  const total = dirs.length;
  const sliced = dirs.slice(0, 1000);
  const parentPath = path.dirname(resolved);
  const parent = parentPath && parentPath !== resolved ? parentPath : null;
  const quick = [];
  const seen = new Set();
  const addQuick = (name, p) => {
    if (!p) return;
    const k = String(p).toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    quick.push({ name, path: p });
  };
  if (process.platform === 'win32') {
    for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      const root = ch + ':\\';
      try { if (fs.existsSync(root)) addQuick(ch + ' 盘', root); } catch {}
    }
  } else {
    addQuick('根目录', '/');
  }
  addQuick('主目录', home);
  if (config.defaultDirectory) addQuick('默认目录', config.defaultDirectory);
  return {
    path: resolved,
    parent,
    dirs: sliced,
    total,
    truncated: total > sliced.length,
    quick,
    defaultDirectory: config.defaultDirectory || ''
  };
}

function opencodeDataDirs() {
  const dirs = [];
  const seen = new Set();
  const add = (p) => {
    if (!p) return;
    const resolved = path.resolve(String(p));
    const key = process.platform === 'win32' ? resolved.toLowerCase() : resolved;
    if (seen.has(key)) return;
    seen.add(key);
    dirs.push(resolved);
  };
  if (config.serviceJson) {
    const stateDir = path.dirname(path.resolve(config.serviceJson));
    const localRoot = path.resolve(stateDir, '..', '..');
    add(path.join(localRoot, 'share', 'opencode'));
  }
  if (process.env.XDG_DATA_HOME) add(path.join(process.env.XDG_DATA_HOME, 'opencode'));
  add(path.join(os.homedir(), '.local', 'share', 'opencode'));
  return dirs;
}

function readGoKeyFromDb(dbPath) {
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(dbPath, { readOnly: true });
    try {
      const row = db.prepare("select value from credential where integration_id = ? and active = 1 order by time_updated desc limit 1").get('opencode-go');
      if (row && row.value) {
        try {
          const parsed = JSON.parse(String(row.value));
          const key = parsed && (parsed.key || parsed.access) ? String(parsed.key || parsed.access) : '';
          if (key) return key;
        } catch {}
      }
    } finally {
      try { db.close(); } catch {}
    }
  } catch {}
  return '';
}

function findGoUsageKey() {
  for (const dir of opencodeDataDirs()) {
    const dbPath = path.join(dir, 'opencode.db');
    if (fs.existsSync(dbPath)) {
      const key = readGoKeyFromDb(dbPath);
      if (key) return { key, source: 'opencode.db' };
    }
  }
  for (const dir of opencodeDataDirs()) {
    const authPath = path.join(dir, 'auth.json');
    try {
      if (!fs.existsSync(authPath)) continue;
      const j = JSON.parse(fs.readFileSync(authPath, 'utf8'));
      const entry = j && j['opencode-go'];
      const key = entry && (entry.key || entry.access) ? String(entry.key || entry.access) : '';
      if (key) return { key, source: 'auth.json' };
    } catch {}
  }
  return null;
}

let goUsageCache = { at: 0, fp: '', payload: null };

async function fetchGoUsage(force = false) {
  const found = findGoUsageKey();
  if (!found) {
    const e = new Error('未找到 OpenCode Go 凭据，请先在 OpenCode 中登录或配置 OpenCode Go API Key');
    e.status = 404;
    throw e;
  }
  const fp = crypto.createHash('sha256').update(found.key).digest('hex').slice(0, 12);
  if (!force && goUsageCache.payload && goUsageCache.fp === fp && Date.now() - goUsageCache.at < 30000) {
    return goUsageCache.payload;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch('https://opencode.ai/zen/go/v1/usage', {
      method: 'GET',
      signal: ctrl.signal,
      headers: {
        'Authorization': 'Bearer ' + found.key,
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Origin': 'https://opencode.ai',
        'Referer': 'https://opencode.ai/'
      }
    });
    const text = await res.text();
    let body = null;
    try { body = JSON.parse(text); } catch {}
    if (!res.ok) {
      let msg = (body && body.error && (body.error.message || body.error.type)) || (body && (body.message || body.detail)) || ('HTTP ' + res.status);
      if (res.status === 401 || res.status === 403) {
        msg = res.status === 401 ? 'OpenCode Go 凭据无效或已过期，请在 OpenCode 中重新登录/更新 API Key' : ('OpenCode Go 接口拒绝访问：' + msg);
      }
      const e = new Error(msg);
      e.status = res.status >= 400 && res.status < 600 ? res.status : 502;
      throw e;
    }
    const raw = (body && body.usage) || body || {};
    const meter = (m) => ({
      percent: Math.max(0, Math.min(100, Number(m && m.percent) || 0)),
      limited: !!(m && (m.limited === true || m.status === 'rate-limited')),
      status: String((m && m.status) || ''),
      resetsAt: m && m.resetsAt ? String(m.resetsAt) : ''
    });
    const payload = {
      ok: true,
      source: found.source,
      usage: {
        rolling: meter(raw.rolling),
        weekly: meter(raw.weekly),
        monthly: meter(raw.monthly)
      },
      fetchedAt: Date.now()
    };
    goUsageCache = { at: Date.now(), fp, payload };
    return payload;
  } catch (e) {
    if (e && e.name === 'AbortError') {
      const err = new Error('读取 OpenCode Go 额度超时，请检查网络后重试');
      err.status = 504;
      throw err;
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  if (pathname === '/api/push/public-key' && req.method === 'GET') {
    return sendJson(res, 200, { key: config.vapid.publicKey });
  }
  if (!checkAuth(req, urlObj)) {
    return sendJson(res, 401, { error: 'unauthorized' });
  }

  if (pathname === '/api/ping') {
    return sendJson(res, 200, {
      ok: true,
      app: APP_NAME,
      deviceId: DEVICE_ID,
      deviceName: DEVICE_NAME,
      time: Date.now()
    });
  }

  if (pathname === '/api/models' && req.method === 'GET') {
    try {
      return sendJson(res, 200, { ok: true, ...(await getModelsPayload()) });
    } catch (e) {
      return sendJson(res, e.status || 502, { error: e.message });
    }
  }

  if (pathname === '/api/fs/list' && req.method === 'GET') {
    try {
      return sendJson(res, 200, { ok: true, ...listDirectoryPayload(urlObj.searchParams.get('path') || '') });
    } catch (e) {
      return sendJson(res, e.status || 400, { error: e.message });
    }
  }

  if (pathname === '/api/usage/go' && req.method === 'GET') {
    try {
      return sendJson(res, 200, await fetchGoUsage(urlObj.searchParams.get('refresh') === '1'));
    } catch (e) {
      return sendJson(res, e.status || 502, { error: e.message });
    }
  }

  if (pathname === '/api/device/name' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      if (!name) return sendJson(res, 400, { error: 'missing name' });
      if (name.length > 40) return sendJson(res, 400, { error: '名称过长（最多 40 字）' });
      DEVICE_NAME = name;
      config.deviceName = name;
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');
      log('device renamed:', name);
      return sendJson(res, 200, { ok: true, deviceName: name });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (pathname === '/api/vapid/export' && req.method === 'GET') {
    return sendJson(res, 200, {
      publicKey: config.vapid.publicKey,
      privateKey: config.vapid.privateKey,
      subject: config.vapid.subject || 'mailto:admin@example.com'
    });
  }

  if (pathname === '/api/vapid/import' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const publicKey = String(body.publicKey || '').trim();
      const privateKey = String(body.privateKey || '').trim();
      const subject = String(body.subject || 'mailto:admin@example.com').trim();
      if (!publicKey || !privateKey) return sendJson(res, 400, { error: 'missing vapid keys' });
      config.vapid = { publicKey, privateKey, subject };
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');
      webpush.setVapidDetails(subject, publicKey, privateKey);
      log('VAPID keys imported for multi-device push');
      return sendJson(res, 200, { ok: true });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (pathname === '/api/push/subscribe' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const sub = body.subscription || body;
      if (!sub || !sub.endpoint || !sub.keys) return sendJson(res, 400, { error: 'invalid subscription' });
      const subs = loadSubs();
      const idx = subs.findIndex((s) => s.endpoint === sub.endpoint);
      if (idx >= 0) subs[idx] = sub; else subs.push(sub);
      saveSubs(subs);
      log('push subscription saved, total=', subs.length);
      return sendJson(res, 200, { ok: true, total: subs.length });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (pathname === '/api/push/status' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      deviceId: DEVICE_ID,
      deviceName: DEVICE_NAME,
      subscriptions: loadSubs().length,
      publicKey: config.vapid.publicKey
    });
  }

  if (pathname === '/api/push/unsubscribe' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const endpoint = body.endpoint || (body.subscription && body.subscription.endpoint);
      const subs = loadSubs().filter((s) => s.endpoint !== endpoint);
      saveSubs(subs);
      return sendJson(res, 200, { ok: true, total: subs.length });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (pathname === '/api/push/test' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const sid = body.sessionId || '';
      const target = sid
        ? `/#/device/${DEVICE_ID}/session/${encodeURIComponent(sid)}`
        : `/#/device/${DEVICE_ID}`;
      const result = await sendPushToAll({
        title: 'ICODE 测试通知',
        body: (sid ? '点击通知进入指定会话' : '通知链路测试成功') + ' · ' + DEVICE_NAME,
        url: target,
        tag: 'test-' + Date.now(),
        sessionId: sid || undefined,
        deviceId: DEVICE_ID,
        badgeCount: unreadCountNow()
      });
      return sendJson(res, 200, { ok: true, deviceId: DEVICE_ID, ...result });
    } catch (e) {
      return sendJson(res, 500, { error: e.message });
    }
  }

  if (pathname === '/api/unread' && req.method === 'GET') {
    return sendJson(res, 200, { data: loadUnread() });
  }
  if (pathname === '/api/unread/read' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const sid = String(body.sessionId || body.sessionID || '').trim();
      if (!sid) return sendJson(res, 400, { error: 'missing sessionId' });
      const data = loadUnread();
      if (data[sid]) {
        delete data[sid];
        saveUnread(data);
      }
      return sendJson(res, 200, { ok: true, badgeCount: Object.keys(data).length });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (pathname === '/api/session' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (!body.location && config.defaultDirectory) {
        body.location = { directory: config.defaultDirectory };
      }
      const upstream = await upstreamJson('POST', '/api/session', body);
      return sendJson(res, upstream.status === 200 ? 200 : upstream.status || 502, upstream.json || { error: 'upstream error' });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (pathname === '/api/session' && req.method === 'GET') {
    try { return await handleSessionList(req, res, urlObj); }
    catch (e) { return sendJson(res, 502, { error: e.message }); }
  }

  const deleteMatch = pathname.match(/^\/api\/session\/([^/]+)$/);
  if (deleteMatch && req.method === 'DELETE') {
    try {
      const sid = decodeURIComponent(deleteMatch[1]);
      const upstream = await upstreamRequest('DELETE', req.url, null);
      if (upstream.status >= 200 && upstream.status < 300) {
        const u = loadUnread();
        if (u[sid]) { delete u[sid]; saveUnread(u); }
      }
      const body = upstream.body || Buffer.alloc(0);
      res.writeHead(upstream.status || 204, {
        'Content-Type': upstream.headers['content-type'] || 'application/json; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store'
      });
      res.end(body);
      return;
    } catch (e) {
      return sendJson(res, 502, { error: e.message });
    }
  }

  const msgMatch = pathname.match(/^\/api\/session\/([^/]+)\/message$/);
  if (msgMatch && req.method === 'GET') {
    try { return await handleMessageList(req, res, urlObj, decodeURIComponent(msgMatch[1])); }
    catch (e) { return sendJson(res, 502, { error: e.message }); }
  }

  // Everything else under /api is forwarded as-is to OpenCode.
  try { return await proxyRaw(req, res, req.url); }
  catch (e) { return sendJson(res, 502, { error: e.message }); }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function sendBuffer(req, res, status, buf, contentType, cacheControl) {
  const accept = String(req.headers['accept-encoding'] || '');
  const canGzip = buf.length > 512 && /^(text|application\/(javascript|json|manifest)|image\/svg)/i.test(contentType);
  const useGzip = canGzip && /\bgzip\b/i.test(accept);
  const data = useGzip ? zlib.gzipSync(buf, { level: 6 }) : buf;
  const headers = {
    'Content-Type': contentType,
    'Content-Length': data.length,
    'Cache-Control': cacheControl,
    'Vary': 'Accept-Encoding'
  };
  if (useGzip) headers['Content-Encoding'] = 'gzip';
  res.writeHead(status, headers);
  res.end(data);
}

function serveStatic(req, res, urlObj) {
  // Dynamic manifest: only when the request carries the valid pairing token, embed
  // start_url with token so an iOS Home Screen install receives its token on first launch.
  if (urlObj.pathname === '/manifest.webmanifest') {
    const manifestPath = path.join(PUBLIC_DIR, 'manifest.webmanifest');
    try {
      let text = fs.readFileSync(manifestPath, 'utf8');
      if (urlObj.searchParams.get('token') === TOKEN && TOKEN) {
        const m = JSON.parse(text);
        m.start_url = '/pair/' + encodeURIComponent(TOKEN);
        text = JSON.stringify(m, null, 2) + '\n';
      }
      sendBuffer(req, res, 200, Buffer.from(text, 'utf8'), 'application/manifest+json; charset=utf-8', 'no-store');
    } catch (e) {
      res.writeHead(500); res.end('manifest error');
    }
    return;
  }

  let rel = decodeURIComponent(urlObj.pathname);
  let injectTokenManifest = urlObj.searchParams.get('token') === TOKEN && !!TOKEN;
  const pairMatch = urlObj.pathname.match(/^\/pair\/([^/]+)\/?$/);
  if (pairMatch) {
    rel = '/index.html';
    try {
      if (decodeURIComponent(pairMatch[1]) === TOKEN) injectTokenManifest = true;
    } catch {}
  } else if (rel === '/') {
    rel = '/index.html';
  }
  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!filePath.startsWith(PUBLIC_DIR + path.sep) && filePath !== PUBLIC_DIR) {
    res.writeHead(403); res.end('forbidden'); return;
  }
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    if (rel === '/index.html' && injectTokenManifest) {
      try {
        let html = fs.readFileSync(filePath, 'utf8');
        html = html.replace(
          'href="/manifest.webmanifest"',
          'href="/manifest.webmanifest?token=' + encodeURIComponent(TOKEN) + '"'
        );
        sendBuffer(req, res, 200, Buffer.from(html, 'utf8'), 'text/html; charset=utf-8', 'no-store');
        return;
      } catch (e) {}
    }
    const cacheControl = rel.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : ((rel === '/index.html' || rel === '/sw.js') ? 'no-cache' : 'public, max-age=86400');
    if (rel === '/sw.js') res.setHeader('Service-Worker-Allowed', '/');
    try {
      const buf = fs.readFileSync(filePath);
      sendBuffer(req, res, 200, buf, contentType, cacheControl);
    } catch (e) {
      res.writeHead(500); res.end('read error');
    }
  });
}

// ---------------- Event listener + notifications ----------------

const seenEvents = new Set();
let sessionTitleCache = new Map();

function rememberSeen(key) {
  if (!key) return false;
  if (seenEvents.has(key)) return true;
  seenEvents.add(key);
  if (seenEvents.size > 1000) {
    const first = seenEvents.values().next().value;
    seenEvents.delete(first);
  }
  return false;
}

async function getSessionTitle(sessionID) {
  const cached = sessionTitleCache.get(sessionID);
  if (cached && Date.now() - cached.at < 60000) return cached.title;
  try {
    const res = await upstreamJson('GET', `/api/session/${encodeURIComponent(sessionID)}`);
    const title = res.json && res.json.data && res.json.data.title;
    if (title) {
      sessionTitleCache.set(sessionID, { title, at: Date.now() });
      return title;
    }
  } catch {}
  return '';
}

async function handleOpenCodeEvent(ev) {
  if (!ev || typeof ev !== 'object') return;
  const type = ev.type || '';
  const data = ev.data || {};
  const eventKey = ev.id ? `${ev.id}:${type}` : '';
  if (eventKey && rememberSeen(eventKey)) return;

  const sessionID = data.sessionID
    || (data.form && (data.form.sessionID || data.form.sessionId))
    || (data.permission && data.permission.sessionID)
    || '';
  const baseUrl = sessionID
    ? `/#/device/${DEVICE_ID}/session/${encodeURIComponent(sessionID)}`
    : `/#/device/${DEVICE_ID}`;

  if (type === 'session.execution.succeeded') {
    if (!sessionID) return;
    const title = await getSessionTitle(sessionID);
    log('EVENT succeeded', sessionID, title);
    markUnread(sessionID, type);
    await sendPushToAll({
      title: '任务完成',
      body: title || sessionID,
      url: baseUrl,
      tag: 'done-' + DEVICE_ID + '-' + sessionID,
      sessionId: sessionID,
      deviceId: DEVICE_ID,
      badgeCount: unreadCountNow()
    });
    return;
  }
  if (type === 'session.execution.failed') {
    if (!sessionID) return;
    const title = await getSessionTitle(sessionID);
    const msg = data.error && (data.error.message || data.error.name) || '';
    log('EVENT failed', sessionID, title, msg);
    markUnread(sessionID, type);
    await sendPushToAll({
      title: '任务失败',
      body: (title ? title + '：' : '') + String(msg || 'OpenCode 任务失败').slice(0, 200),
      url: baseUrl,
      tag: 'fail-' + DEVICE_ID + '-' + sessionID,
      sessionId: sessionID,
      deviceId: DEVICE_ID,
      badgeCount: unreadCountNow()
    });
    return;
  }
  if (type === 'permission.asked' || type === 'permission.v2.asked') {
    if (!sessionID) return;
    const action = String(data.action || data.permission || '操作').slice(0, 80);
    const resources = Array.isArray(data.resources) ? data.resources.slice(0, 3).join(', ').slice(0, 160) : '';
    log('EVENT permission', sessionID, action);
    markUnread(sessionID, type);
    await sendPushToAll({
      title: '需要权限确认',
      body: [action, resources].filter(Boolean).join(' · ').slice(0, 240),
      url: baseUrl,
      tag: 'permission-' + DEVICE_ID + '-' + sessionID + '-' + (data.id || ev.id || Date.now()),
      sessionId: sessionID,
      deviceId: DEVICE_ID,
      badgeCount: unreadCountNow()
    });
    return;
  }
  if (type === 'form.created') {
    const form = data.form || {};
    const sid = form.sessionID || form.sessionId || sessionID;
    if (!sid) return;
    const title = form.title || '需要回答问题';
    log('EVENT form.created', sid, title);
    markUnread(sid, type);
    await sendPushToAll({
      title: '需要回答问题',
      body: String(title).slice(0, 240),
      url: `/#/device/${DEVICE_ID}/session/${encodeURIComponent(sid)}`,
      tag: 'form-' + DEVICE_ID + '-' + sid + '-' + (form.id || ev.id || Date.now()),
      sessionId: sid,
      deviceId: DEVICE_ID,
      badgeCount: unreadCountNow()
    });
    return;
  }
  if (type === 'question.v2.asked') {
    const sid = data.sessionID || sessionID;
    if (!sid) return;
    const qs = Array.isArray(data.questions) ? data.questions : [];
    const q = qs[0] && (qs[0].question || qs[0].header) || 'OpenCode 需要你的回答';
    log('EVENT question', sid);
    markUnread(sid, type);
    await sendPushToAll({
      title: '需要回答问题',
      body: String(q).slice(0, 240),
      url: `/#/device/${DEVICE_ID}/session/${encodeURIComponent(sid)}`,
      tag: 'question-' + DEVICE_ID + '-' + sid + '-' + (ev.id || Date.now()),
      sessionId: sid,
      deviceId: DEVICE_ID,
      badgeCount: unreadCountNow()
    });
  }
}

function startEventLoop() {
  let retryTimer = null;
  const schedule = (delay, reason) => {
    if (retryTimer) return;
    if (reason) log('event stream reconnecting in', delay + 'ms:', reason);
    retryTimer = setTimeout(() => {
      retryTimer = null;
      startEventLoop();
    }, delay);
  };

  let up;
  try { up = resolveUpstream(); }
  catch (e) { schedule(5000, e.message); return; }

  const headers = {
    Accept: 'text/event-stream',
    'Cache-Control': 'no-cache'
  };
  if (up.password) headers.Authorization = basicAuth(up.password);

  const req = http.request({
    host: up.host,
    port: up.port,
    path: '/api/event',
    method: 'GET',
    headers
  }, (res) => {
    if (res.statusCode !== 200) {
      res.resume();
      schedule(5000, 'HTTP ' + res.statusCode);
      return;
    }
    log('event stream connected');
    res.setEncoding('utf8');
    let buffer = '';
    let dataLines = [];
    const flush = () => {
      if (!dataLines.length) return;
      const raw = dataLines.join('\n');
      dataLines = [];
      let ev;
      try { ev = JSON.parse(raw); } catch (e) { log('bad event JSON:', raw.slice(0, 200)); return; }
      if (ev && ev.data && typeof ev.data === 'string') {
        try { ev.data = JSON.parse(ev.data); } catch {}
      }
      handleOpenCodeEvent(ev).catch((e) => log('event handler error:', e.message));
    };
    res.on('data', (chunk) => {
      buffer += chunk;
      let idx;
      while ((idx = buffer.indexOf('\n')) >= 0) {
        let line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        if (line.endsWith('\r')) line = line.slice(0, -1);
        if (line === '') {
          flush();
        } else if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trimStart());
        }
      }
    });
    res.on('end', () => schedule(3000, 'stream ended'));
    res.on('error', (e) => schedule(3000, e.message));
  });
  req.on('error', (e) => schedule(5000, e.message));
  req.end();
}

// ---------------- HTTP server ----------------

const server = http.createServer((req, res) => {
  let urlObj;
  try { urlObj = new URL(req.url, 'http://127.0.0.1'); }
  catch { res.writeHead(400); res.end('bad url'); return; }

  if (urlObj.pathname.startsWith('/api/')) {
    // Multi-device PWA may run on another PC's Funnel origin; token is still required.
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      res.setHeader('Access-Control-Max-Age', '86400');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }
    handleApi(req, res, urlObj).catch((e) => {
      log('API error:', req.method, urlObj.pathname, e.message);
      if (!res.headersSent) sendJson(res, 500, { error: e.message });
      else try { res.end(); } catch {}
    });
    return;
  }
  serveStatic(req, res, urlObj);
});

server.listen(PORT, HOST, () => {
  log(`${APP_NAME} agent listening on http://${HOST}:${PORT}`);
  log('Auth token configured:', TOKEN ? 'yes' : 'NO');
  try {
    const up = resolveUpstream();
    log('OpenCode upstream:', `${up.host}:${up.port}`);
  } catch (e) {
    log('WARN upstream not available yet:', e.message);
  }
  startEventLoop();
});

process.on('SIGINT', () => { log('SIGINT'); server.close(() => process.exit(0)); });
process.on('SIGTERM', () => { log('SIGTERM'); server.close(() => process.exit(0)); });
