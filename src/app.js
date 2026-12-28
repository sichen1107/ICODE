'use strict';
import { renderMarkdown } from './markdown.js';

const $ = (id) => document.getElementById(id);

const LS_OLD_TOKEN = 'mykkcode.token';
const LS_DEVICES = 'mykkcode.devices.v1';
const LS_ACTIVE = 'mykkcode.activeDevice';
const CACHE_SESSIONS_PREFIX = 'mykkcode.sessions.v3.';
const CACHE_MSGS_PREFIX = 'mykkcode.msgs.v3.';
const CHAT_TURN_LIMIT = 3;

let pendingToken = localStorage.getItem(LS_OLD_TOKEN) || '';
let devices = [];
let activeDeviceId = '';
let pushPublicKey = '';
let syncKey = {};
let sessions = [];
let sessionQuery = '';
let listScope = 'recent';
let listSeq = 0;
let currentSessionId = '';
let currentSessionTitle = '';
let currentSessionBusy = false;
let chatShowAll = false;
let chatTimer = null;
let listTimer = null;
let refreshSeq = 0;
let loadingChat = false;
let lastChatSignature = '';
let sending = false;
let pendingForms = [];
let activeForm = null;
let formSubmitting = false;
let formPollSeq = 0;
let pushSyncOk = -1;
let lastPushSyncAt = 0;
const MAX_ATTACHMENTS = 6;
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_TOTAL_CHARS = 48 * 1024 * 1024;
let attachments = [];
let attachSeq = 0;
let attaching = false;
let cancellingTask = false;
let modelsData = null;
let modelsDeviceId = '';
let modelsLoading = null;
let currentSessionModel = null;
let newSessionDir = '';
let newSessionModel = null;
let modelPickerTarget = '';
let dirState = null;
let dirSeq = 0;
let creatingSession = false;
let goUsageLoading = false;
let petEnabled = true;
let petCharacter = 'robot';
let petPos = null;
let petDragState = null;
let petBubbleTimer = null;
let petDragBound = false;
const PET_KEY_ENABLED = 'mykkcode.pet.enabled';
const PET_KEY_CHAR = 'mykkcode.pet.character';
const PET_KEY_POS = 'mykkcode.pet.pos';

const THEME_KEY = 'mykkcode.theme';
const THEMES = [
  { id: 'auto', name: '跟随系统', desc: '自动浅色 / 深色', swatch: 'linear-gradient(135deg,#f3f5f9 0 49%,#0a1020 51% 100%)', dots: ['#0ea5e9', '#14b8a6', '#f3f5f9'], color: 'auto' },
  { id: 'aurora', name: '极光蓝', desc: '清爽明亮', swatch: 'linear-gradient(135deg,#e0f2fe,#ccfbf1)', dots: ['#0ea5e9', '#14b8a6', '#ffffff'], color: '#f1f7fc' },
  { id: 'midnight', name: '暗夜极光', desc: '深邃护眼', swatch: 'linear-gradient(135deg,#0a1020,#1e1b4b)', dots: ['#38bdf8', '#a78bfa', '#0a1020'], color: '#070c18' },
  { id: 'forest', name: '森屿绿', desc: '自然清新', swatch: 'linear-gradient(135deg,#dcfce7,#ccfbf1)', dots: ['#16a34a', '#0d9488', '#fbfefb'], color: '#eef5ef' },
  { id: 'amber', name: '暖阳琥珀', desc: '温暖舒适', swatch: 'linear-gradient(135deg,#ffedd5,#fef3c7)', dots: ['#ea580c', '#f59e0b', '#fffdf9'], color: '#faf3e8' },
  { id: 'violet', name: '暮光紫', desc: '梦幻紫调', swatch: 'linear-gradient(135deg,#ede9fe,#fae8ff)', dots: ['#7c3aed', '#d946ef', '#fefcff'], color: '#f5f2fc' },
  { id: 'sakura', name: '樱花粉', desc: '浪漫柔和', swatch: 'linear-gradient(135deg,#ffe4e6,#fce7f3)', dots: ['#e11d48', '#fb7185', '#fffafc'], color: '#fdf2f6' }
];
let currentTheme = 'auto';

// ---- pairing token bootstrap (supports /?token=xxx and /pair/xxx) ----
(function bootstrapToken() {
  const u = new URL(location.href);
  const pairMatch = location.pathname.match(/^\/pair\/([^/]+)\/?$/);
  const pathToken = pairMatch ? decodeURIComponent(pairMatch[1]) : '';
  const t = u.searchParams.get('token') || pathToken;
  if (t) {
    pendingToken = t;
    localStorage.setItem(LS_OLD_TOKEN, t);
  }
})();

function readJson(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? fallback : v; } catch { return fallback; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function loadDevices() {
  const saved = readJson(LS_DEVICES, []);
  devices = Array.isArray(saved) ? saved.filter((d) => d && d.baseUrl && d.token) : [];
  activeDeviceId = localStorage.getItem(LS_ACTIVE) || '';
}
function saveDevices() { writeJson(LS_DEVICES, devices); }
function saveActive() { try { localStorage.setItem(LS_ACTIVE, activeDeviceId || ''); } catch {} }

// ---------------- App icon badge (unread message count) ----------------

const BADGE_CACHE_KEY = 'mykkcode.badgeCounts.v1';

function applyWindowBadge(count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  try {
    if (n > 0) {
      if (typeof navigator.setAppBadge === 'function') {
        const p = navigator.setAppBadge(n);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } else if (typeof navigator.clearAppBadge === 'function') {
      const p = navigator.clearAppBadge();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch {}
}

function postSwMessage(msg) {
  try {
    if (!('serviceWorker' in navigator)) return;
    const sw = navigator.serviceWorker;
    const send = (worker) => { if (worker) { try { worker.postMessage(msg); } catch {} } };
    if (sw.controller) send(sw.controller);
    else if (sw.ready) sw.ready.then((reg) => send(reg.active || sw.controller)).catch(() => {});
  } catch {}
}

function syncBadgeCountsToSw(counts = {}) {
  const knownIds = devices.map((d) => d.id).filter(Boolean);
  const cached = readJson(BADGE_CACHE_KEY, {});
  const nextCache = {};
  for (const id of knownIds) {
    if (cached && Object.prototype.hasOwnProperty.call(cached, id)) {
      nextCache[id] = Math.max(0, Math.floor(Number(cached[id]) || 0));
    }
  }
  const fresh = {};
  for (const [id, val] of Object.entries(counts || {})) {
    if (!knownIds.includes(id)) continue;
    const n = Math.max(0, Math.floor(Number(val) || 0));
    nextCache[id] = n;
    fresh[id] = n;
  }
  writeJson(BADGE_CACHE_KEY, nextCache);
  const total = Object.values(nextCache).reduce((sum, n) => sum + n, 0);
  applyWindowBadge(total);
  postSwMessage({ type: 'badge-sync', counts: fresh, knownIds });
}

async function refreshDeviceBadge(dev) {
  if (!dev || !dev.id) return;
  try {
    const data = await deviceJson(dev, '/api/unread');
    const map = data && data.data && typeof data.data === 'object' ? data.data : {};
    syncBadgeCountsToSw({ [dev.id]: Object.keys(map).length });
  } catch {}
}

async function refreshAllDeviceBadges() {
  if (!devices.length) { applyWindowBadge(0); return; }
  const results = await Promise.all(devices.map(async (dev) => {
    try {
      const data = await deviceJson(dev, '/api/unread');
      const map = data && data.data && typeof data.data === 'object' ? data.data : {};
      return [dev.id, Object.keys(map).length];
    } catch { return null; }
  }));
  const counts = {};
  for (const r of results) if (r) counts[r[0]] = r[1];
  syncBadgeCountsToSw(counts);
}

function normBase(u) { return String(u || '').replace(/\/+$/, ''); }
function deviceHost(d) { try { return new URL(d.baseUrl).host; } catch { return d.baseUrl || ''; } }
function activeDevice() { return devices.find((d) => d.id === activeDeviceId) || null; }
function primaryDevice() { return devices.find((d) => normBase(d.baseUrl) === location.origin) || null; }

function toast(msg, ms = 2600) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('hidden'), ms);
}

// ---------------- Visual themes ----------------

function normalizeTheme(id) {
  return THEMES.some((t) => t.id === id) ? id : 'auto';
}

function systemPrefersDark() {
  try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch { return false; }
}

function updateThemeColor() {
  const meta = $('themeColorMeta');
  if (!meta) return;
  const t = THEMES.find((x) => x.id === currentTheme) || THEMES[0];
  const color = t.color === 'auto' ? (systemPrefersDark() ? '#0a1020' : '#f3f5f9') : t.color;
  meta.setAttribute('content', color);
}

function renderThemeGrid() {
  const grid = $('themeGrid');
  if (!grid) return;
  grid.innerHTML = THEMES.map((t) => {
    const active = t.id === currentTheme;
    return `<button class="theme-card${active ? ' is-active' : ''}" type="button" data-theme-id="${t.id}" aria-pressed="${active ? 'true' : 'false'}">
      <span class="theme-swatch" style="background:${t.swatch}"><i style="background:${t.dots[0]}"></i><i style="background:${t.dots[1]}"></i><i style="background:${t.dots[2]}"></i></span>
      <span class="theme-card-meta"><span class="theme-card-name">${esc(t.name)}</span><span class="theme-card-desc">${esc(t.desc)}</span></span>
      <span class="theme-card-check" aria-hidden="true">✓</span>
    </button>`;
  }).join('');
}

function applyTheme(id, opts = {}) {
  const theme = normalizeTheme(id);
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
  updateThemeColor();
  const grid = $('themeGrid');
  if (grid) {
    grid.querySelectorAll('[data-theme-id]').forEach((btn) => {
      const on = btn.dataset.themeId === theme;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  if (opts.toast) {
    const t = THEMES.find((x) => x.id === theme);
    toast('已切换风格：' + (t ? t.name : theme), 2000);
  }
}

async function deviceFetch(dev, path, options = {}) {
  if (!dev) throw new Error('未选择电脑');
  const headers = { ...(options.headers || {}), Authorization: 'Bearer ' + dev.token };
  if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const res = await fetch(normBase(dev.baseUrl) + path, { ...options, headers });
  if (res.status === 401) {
    if (normBase(dev.baseUrl) === location.origin) $('authOverlay').classList.remove('hidden');
    throw new Error('Token 无效或未配置');
  }
  return res;
}

async function deviceJson(dev, path, options = {}) {
  const res = await deviceFetch(dev, path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  return data;
}

function api(path, options = {}) {
  return deviceFetch(activeDevice(), path, options);
}
function apiJson(path, options = {}) {
  return deviceJson(activeDevice(), path, options);
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function formatRelative(ms) {
  if (!ms) return '';
  const diff = Date.now() - ms;
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
  const d = new Date(ms);
  const now = new Date();
  const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  if (d.getFullYear() === now.getFullYear()) return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + hm;
  return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
}
function formatClock(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function basename(p) {
  if (!p) return '';
  const parts = String(p).split(/[\\/]+/).filter(Boolean);
  return parts[parts.length - 1] || p;
}
function shortDir(p) {
  if (!p) return '';
  const parts = String(p).split(/[\\/]+/).filter(Boolean);
  if (parts.length <= 2) return p;
  return '…\\' + parts.slice(-2).join('\\');
}
function setConnection(ok, text) {
  const dot = $('connDot');
  dot.className = 'conn-dot ' + (ok ? 'ok' : 'err');
  $('connLabel').textContent = text;
  updatePetState();
}

// ---------------- Device management ----------------

function updateDeviceUI() {
  const d = activeDevice();
  $('activeDeviceName').textContent = d ? (d.name || '电脑') : '选择电脑';
  $('activeDeviceHost').textContent = d
    ? deviceHost(d) + (devices.length > 1 ? ` · 共 ${devices.length} 台` : '')
    : '';
  $('deviceInfo').textContent = d ? `${d.name || '电脑'} · ${deviceHost(d)}` : '未添加电脑';
  document.title = d ? `ICODE · ${d.name || '电脑'}` : 'ICODE';
  updatePetState();
}

function chatSubText(dir) {
  const dev = activeDevice();
  const prefix = dev && dev.name ? dev.name + ' · ' : '';
  return prefix + shortDir(dir || '');
}

function renderDeviceList() {
  const box = $('deviceList');
  if (!devices.length) {
    box.innerHTML = '<div class="setting-desc">还没有添加电脑</div>';
    return;
  }
  const primaryBase = location.origin;
  box.innerHTML = devices.map((d) => {
    const active = d.id === activeDeviceId;
    const isPrimary = normBase(d.baseUrl) === primaryBase;
    return `<div class="device-row${active ? ' active' : ''}" data-id="${esc(d.id)}">
      <div class="device-row-main">
        <div class="device-avatar">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>
        </div>
        <div class="device-meta">
          <div class="device-name-row"><span class="device-name">${esc(d.name || '电脑')}</span>${isPrimary ? '<span class="device-badge">本机</span>' : ''}</div>
          <div class="device-host">${esc(deviceHost(d))}</div>
        </div>
      </div>
      <div class="device-row-actions">
        ${active ? '<span class="device-check">✓</span>' : ''}
        <button class="device-edit" data-edit="${esc(d.id)}" type="button">改名</button>
        ${isPrimary ? '' : `<button class="device-del" data-del="${esc(d.id)}" type="button">删除</button>`}
      </div>
    </div>`;
  }).join('');
}

function openDeviceSheet() {
  renderDeviceList();
  $('newDeviceLink').value = '';
  $('deviceOverlay').classList.remove('hidden');
}
function closeDeviceSheet() { $('deviceOverlay').classList.add('hidden'); }

let renameTargetId = '';
function openRenameDialog(dev) {
  renameTargetId = dev.id;
  $('renameInput').value = dev.name || '';
  $('renameOverlay').classList.remove('hidden');
  setTimeout(() => {
    try { $('renameInput').focus(); $('renameInput').select(); } catch {}
  }, 120);
}
function closeRenameDialog() {
  $('renameOverlay').classList.add('hidden');
  renameTargetId = '';
}
async function saveRename() {
  const name = $('renameInput').value.trim();
  if (!name) return toast('请输入电脑名称');
  if (name.length > 40) return toast('名称最多 40 个字');
  const dev = devices.find((d) => d.id === renameTargetId);
  if (!dev) { closeRenameDialog(); return; }
  dev.name = name;
  dev.customName = true;
  saveDevices();
  updateDeviceUI();
  renderDeviceList();
  closeRenameDialog();
  let synced = false;
  try {
    await deviceJson(dev, '/api/device/name', { method: 'POST', body: JSON.stringify({ name }) });
    synced = true;
  } catch (e) {
    console.warn('sync device name failed:', e.message);
  }
  toast(synced ? '已修改为：' + name : '已在本机保存，电脑端同步失败', synced ? 2500 : 4000);
}

function resetDeviceScopedState() {
  clearChatTimer(); clearListTimer();
  closeForm();
  pendingForms = [];
  formPollSeq += 1;
  refreshSeq += 1; listSeq += 1;
  sessions = [];
  sessionQuery = '';
  listScope = 'recent';
  currentSessionId = '';
  currentSessionTitle = '';
  setTaskBusy(false);
  lastChatSignature = '';
  chatShowAll = false;
  currentSessionModel = null;
  modelsData = null;
  modelsDeviceId = '';
  modelsLoading = null;
  newSessionDir = '';
  newSessionModel = null;
  dirState = null;
  $('searchInput').value = '';
  document.querySelectorAll('.scope-tab').forEach((btn) => {
    const active = btn.dataset.scope === 'recent';
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  closeSessionOnly();
  updateChatModeUI();
}

function closeSessionOnly() {
  clearChatTimer();
  closeForm();
  pendingForms = [];
  formPollSeq += 1;
  currentSessionId = '';
  currentSessionTitle = '';
  lastChatSignature = '';
  currentSessionModel = null;
  updateChatModelUI();
}

function applyActiveDevice(id) {
  if (!devices.some((d) => d.id === id)) return false;
  activeDeviceId = id;
  saveActive();
  resetDeviceScopedState();
  updateDeviceUI();
  checkConnection();
  return true;
}

function selectDevice(id) {
  closeDeviceSheet();
  if (id === activeDeviceId) return;
  if (!applyActiveDevice(id)) return;
  toast('已切换到 ' + (activeDevice().name || '电脑'));
  if (location.hash === '#/' || location.hash === '') route();
  else location.hash = '#/';
}

async function removeDevice(id) {
  const d = devices.find((x) => x.id === id);
  if (!d || normBase(d.baseUrl) === location.origin) return;
  if (!confirm(`删除电脑「${d.name || deviceHost(d)}」？`)) return;
  devices = devices.filter((x) => x.id !== id);
  saveDevices();
  syncBadgeCountsToSw({});
  refreshAllDeviceBadges();
  if (activeDeviceId === id) {
    const primary = primaryDevice() || devices[0];
    if (primary) {
      applyActiveDevice(primary.id);
      route();
    } else {
      updateDeviceUI();
      renderDeviceList();
      $('authOverlay').classList.remove('hidden');
    }
  } else {
    renderDeviceList();
  }
  toast('已删除电脑');
}

async function syncVapidToDevice(dev) {
  if (normBase(dev.baseUrl) === location.origin) return;
  const primary = primaryDevice();
  if (!primary) return;
  const cacheKey = primary.id + '>' + dev.id;
  let keys = syncKey[cacheKey];
  if (!keys) {
    keys = await deviceJson(primary, '/api/vapid/export');
  }
  await deviceJson(dev, '/api/vapid/import', { method: 'POST', body: JSON.stringify(keys) });
  syncKey[cacheKey] = keys;
}

async function ensurePushSynced(options = {}) {
  const result = { ok: 0, total: devices.length, errors: [] };
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return result;
  if (!('Notification' in window) || Notification.permission !== 'granted') return result;
  let sub = null;
  try {
    const reg = await navigator.serviceWorker.ready;
    sub = await reg.pushManager.getSubscription();
  } catch (e) {
    result.errors.push({ name: '本机', message: e.message });
    return result;
  }
  if (!sub) return result;
  for (const d of devices) {
    try {
      await syncCurrentSubscriptionToDevice(d, sub);
      result.ok += 1;
    } catch (e) {
      result.errors.push({ name: d.name || deviceHost(d), message: e.message });
      console.warn('push sync failed:', d.name || deviceHost(d), e.message);
    }
  }
  pushSyncOk = result.ok;
  lastPushSyncAt = Date.now();
  if (options.toast) {
    if (!result.errors.length) toast(`通知已同步到全部 ${result.total} 台电脑`, 3000);
    else toast(`通知同步 ${result.ok}/${result.total} 台，失败：${result.errors.map((x) => x.name).join('、')}`, 4500);
  }
  return result;
}

async function syncCurrentSubscriptionToDevice(dev, sub) {
  if (sub) await syncVapidToDevice(dev);
  if (sub) {
    await deviceJson(dev, '/api/push/subscribe', {
      method: 'POST',
      body: JSON.stringify({ subscription: sub })
    });
  }
}

async function addDeviceFromLink() {
  const raw = $('newDeviceLink').value.trim();
  if (!raw) return toast('请粘贴另一台电脑的配对链接');
  let u;
  try { u = new URL(raw); } catch { return toast('配对链接格式不正确'); }
  let newToken = u.searchParams.get('token');
  if (!newToken) {
    const m = u.pathname.match(/\/pair\/([^/]+)/);
    if (m) newToken = decodeURIComponent(m[1]);
  }
  if (!newToken) return toast('配对链接中缺少 Token');
  const baseUrl = u.origin;
  if (location.protocol === 'https:' && u.protocol === 'http:') {
    return toast('电脑地址必须是 HTTPS（Tailscale Funnel）', 4000);
  }
  const btn = $('btnAddDevice');
  const restore = btn.textContent;
  btn.disabled = true;
  btn.textContent = '连接中…';
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    let res;
    try {
      res = await fetch(baseUrl + '/api/ping', {
        headers: { Authorization: 'Bearer ' + newToken },
        signal: ctrl.signal
      });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) throw new Error(res.status === 401 ? 'Token 无效' : ('HTTP ' + res.status));
    const info = await res.json();
    if (!info.ok) throw new Error('对方不是 ICODE Agent');
    const dev = {
      id: info.deviceId || ('device-' + Date.now()),
      name: info.deviceName || u.hostname,
      baseUrl,
      token: newToken
    };
    const idx = devices.findIndex((d) => d.id === dev.id || normBase(d.baseUrl) === baseUrl);
    if (idx >= 0) {
      if (devices[idx].customName && devices[idx].name) {
        dev.name = devices[idx].name;
        dev.customName = true;
      }
      devices[idx] = dev;
    } else devices.push(dev);
    saveDevices();
    refreshAllDeviceBadges();
    // If notifications are already enabled on this phone, register this phone's subscription on the new PC too.
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        const syncResult = await ensurePushSynced();
        const ownErr = syncResult.errors.find((x) => x.name === (dev.name || deviceHost(dev)));
        if (ownErr) toast('已添加电脑，但通知同步失败：' + ownErr.message, 4500);
      }
    } catch (e) {
      console.warn('push sync to new device failed:', e.message);
    }
    $('newDeviceLink').value = '';
    renderDeviceList();
    toast('已添加电脑：' + dev.name);
    closeDeviceSheet();
    applyActiveDevice(dev.id);
    if (location.hash === '#/' || location.hash === '') route();
    else location.hash = '#/';
  } catch (e) {
    const msg = e.name === 'AbortError' ? '连接超时，请检查另一台电脑和 Funnel' : e.message;
    toast('添加失败：' + msg, 4500);
  } finally {
    btn.disabled = false;
    btn.textContent = restore;
  }
}

// ---------------- Routing ----------------

function route() {
  const hash = location.hash || '';
  const dm = hash.match(/^#\/device\/([^/?#]+)\/session\/([^/?#]+)/);
  if (dm) {
    const did = decodeURIComponent(dm[1]);
    const sid = decodeURIComponent(dm[2]);
    if (did !== activeDeviceId && devices.some((d) => d.id === did)) applyActiveDevice(did);
    if (sid !== currentSessionId) openSession(sid);
    else showView('chat');
    return;
  }
  const dOnly = hash.match(/^#\/device\/([^/?#]+)/);
  if (dOnly) {
    const did = decodeURIComponent(dOnly[1]);
    if (did !== activeDeviceId && devices.some((d) => d.id === did)) applyActiveDevice(did);
    closeSessionOnly();
    showView('list');
    return;
  }
  const sm = hash.match(/^#\/session\/([^/?#]+)/);
  if (sm) {
    const sid = decodeURIComponent(sm[1]);
    if (sid !== currentSessionId) openSession(sid);
    else showView('chat');
    return;
  }
  closeSessionOnly();
  showView('list');
}

function showView(name) {
  for (const id of ['listView', 'chatView']) {
    $(id).classList.toggle('active', id === (name === 'list' ? 'listView' : 'chatView'));
  }
  if (name === 'list') {
    clearChatTimer();
    closeForm();
    pendingForms = [];
    formPollSeq += 1;
    loadSessions();
    scheduleListRefresh();
  } else {
    clearListTimer();
  }
}

function scheduleListRefresh() {
  clearListTimer();
  listTimer = setTimeout(async () => {
    if (document.visibilityState === 'visible') await loadSessions(true);
    if ($('listView').classList.contains('active')) scheduleListRefresh();
  }, 8000);
}
function clearListTimer() { if (listTimer) { clearTimeout(listTimer); listTimer = null; } }
function clearChatTimer() { if (chatTimer) { clearTimeout(chatTimer); chatTimer = null; } }

async function checkConnection() {
  const dev = activeDevice();
  if (!dev) { setConnection(false, '未配置电脑'); return false; }
  try {
    const info = await apiJson('/api/ping');
    if (dev.baseUrl === location.origin && info.deviceId && dev.id !== info.deviceId) {
      const oldId = dev.id;
      dev.id = info.deviceId;
      if (activeDeviceId === oldId) activeDeviceId = dev.id;
      saveDevices(); saveActive(); updateDeviceUI();
    }
    if (info.deviceName && !dev.customName && dev.name !== info.deviceName) {
      dev.name = info.deviceName;
      saveDevices();
    }
    setConnection(true, '已连接 · ' + (dev.name || '电脑'));
    return true;
  } catch (e) {
    setConnection(false, e.message || '连接失败');
    return false;
  }
}

// ---------------- Session list ----------------

function renderSessionSkeleton() {
  $('sessionList').innerHTML = Array.from({ length: 5 }).map(() => `
    <div class="session-card skeleton">
      <div class="sk-avatar"></div>
      <div class="sk-lines"><div class="sk-line w70"></div><div class="sk-line w45"></div></div>
    </div>`).join('');
}

function unreadLabel(type) {
  switch (type) {
    case 'session.execution.succeeded': return '任务完成 · 待查看';
    case 'session.execution.failed': return '任务失败 · 待查看';
    case 'permission.asked':
    case 'permission.v2.asked': return '需要权限确认';
    case 'form.created':
    case 'question.v2.asked': return '需要回答问题';
    default: return '待查看';
  }
}

function isSessionBusy(s) {
  const t = s && s.time;
  if (!t) return false;
  const busy = Number(t.busy);
  if (!Number.isFinite(busy) || busy <= 0) return false;
  const idle = Number(t.idle);
  return !Number.isFinite(idle) || idle <= 0 || busy > idle;
}

function renderSessions() {
  const box = $('sessionList');
  updatePetState();
  const q = sessionQuery.trim().toLowerCase();
  const rows = sessions.filter((s) => {
    if (!q) return true;
    const hay = [s.title || '', (s.location && s.location.directory) || '', s.id || ''].join(' ').toLowerCase();
    return hay.includes(q);
  });
  if (!rows.length) {
    if (q) {
      box.innerHTML = `<div class="empty-state"><div class="empty-icon">⌕</div><div class="empty-title">没有匹配的会话</div><div class="empty-sub">换个关键词试试</div></div>`;
    } else {
      box.innerHTML = `<div class="empty-state"><div class="empty-icon">✦</div><div class="empty-title">还没有会话</div><div class="empty-sub">点右下角 + 开始一个新任务</div></div>`;
    }
    return;
  }
  const unreadCount = rows.filter((s) => s.unread && s.unread.at).length;
  const html = [];
  html.push(`<div class="section-label">${listScope === 'all' ? '全部项目' : '最近 10 个'} <span class="section-count">${rows.length}</span>${unreadCount ? `<span class="unread-count">${unreadCount} 条待处理</span>` : ''}</div>`);
  for (const s of rows) {
    const title = s.title || '未命名任务';
    const dir = (s.location && s.location.directory) || '';
    const ts = (s.time && (s.time.updated || s.time.created)) || 0;
    const busy = isSessionBusy(s);
    const unread = s.unread && s.unread.at ? s.unread : null;
    html.push(`
      <div class="session-swipe" data-sid="${esc(s.id)}">
        <button class="swipe-delete" data-del="${esc(s.id)}" data-title="${esc(title)}" type="button">删除</button>
        <button class="session-card${busy ? ' is-busy' : ''}${unread ? ' is-unread' : ''}" data-sid="${esc(s.id)}">
          <span class="session-avatar">${busy ? '<span class="pulse-dot"></span>' : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 8h10M7 12h6" stroke-linecap="round"/><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/></svg>'}</span>
          <span class="session-body">
            <span class="session-title">${esc(title)}</span>
            <span class="session-meta">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
              <span class="session-dir">${esc(basename(dir) || s.id)}</span>
            </span>
          </span>
          <span class="session-side">
            ${unread ? `<span class="unread-pill">${esc(unreadLabel(unread.type))}</span>` : ''}
            <span class="session-time">${esc(formatRelative(ts))}</span>
          </span>
        </button>
      </div>`);
  }
  box.innerHTML = html.join('');
  box.querySelectorAll('.session-swipe').forEach((wrap) => {
    const card = wrap.querySelector('.session-card');
    const sid = wrap.dataset.sid;
    const title = wrap.querySelector('.session-title').textContent;
    setupSwipe(wrap, card, sid, title);
    const delBtn = wrap.querySelector('.swipe-delete');
    if (delBtn) delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTask(sid, title);
    });
  });
}

let swipeOpenWrap = null;
let swipeSuppressUntil = 0;
let confirmResolve = null;

function closeSwipeWrap(wrap) {
  if (!wrap) return;
  wrap.classList.remove('is-open');
  const card = wrap.querySelector('.session-card');
  if (card) card.style.transform = '';
  if (swipeOpenWrap === wrap) swipeOpenWrap = null;
}
function closeAllSwipes(except = null) {
  document.querySelectorAll('.session-swipe.is-open').forEach((w) => {
    if (w !== except) closeSwipeWrap(w);
  });
}

function setupSwipe(wrap, card, sid, title) {
  const ACTION_W = 92;
  let state = null;
  card.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const base = wrap.classList.contains('is-open') ? -ACTION_W : 0;
    state = { id: e.pointerId, x: e.clientX, y: e.clientY, base, cur: base, horiz: null, moved: false, captured: false };
    card.style.transition = 'none';
  });
  card.addEventListener('pointermove', (e) => {
    if (!state || e.pointerId !== state.id) return;
    const dx = e.clientX - state.x;
    const dy = e.clientY - state.y;
    if (state.horiz === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      state.horiz = Math.abs(dx) > Math.abs(dy) * 1.15;
      if (!state.horiz) {
        card.style.transition = '';
        state = null;
        return;
      }
      if (!state.captured) {
        try { card.setPointerCapture(e.pointerId); state.captured = true; } catch {}
      }
    }
    if (!state.horiz) return;
    state.moved = true;
    const nx = Math.max(-112, Math.min(0, state.base + dx));
    state.cur = nx;
    card.style.transition = 'none';
    card.style.transform = `translateX(${nx}px)`;
  });
  const finish = (e) => {
    if (!state) return;
    if (e && e.pointerId !== undefined && e.pointerId !== state.id) return;
    const st = state;
    state = null;
    card.style.transition = '';
    if (st.horiz) {
      if (st.moved) swipeSuppressUntil = Date.now() + 350;
      if (st.cur <= -ACTION_W * 0.45) {
        closeAllSwipes(wrap);
        wrap.classList.add('is-open');
        card.style.transform = `translateX(-${ACTION_W}px)`;
        swipeOpenWrap = wrap;
      } else {
        closeSwipeWrap(wrap);
      }
    } else {
      card.style.transform = st.base ? `translateX(-${ACTION_W}px)` : '';
    }
  };
  card.addEventListener('pointerup', finish);
  card.addEventListener('pointercancel', finish);
  card.addEventListener('click', (e) => {
    if (Date.now() < swipeSuppressUntil) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (wrap.classList.contains('is-open')) {
      e.preventDefault();
      e.stopPropagation();
      closeSwipeWrap(wrap);
      return;
    }
    closeAllSwipes();
    location.hash = '#/device/' + encodeURIComponent(activeDeviceId) + '/session/' + encodeURIComponent(sid);
  });
}

function askConfirm(title, desc, okText = '删除') {
  $('confirmTitle').textContent = title;
  $('confirmDesc').textContent = desc || '';
  $('btnConfirmOk').textContent = okText;
  $('confirmOverlay').classList.remove('hidden');
  return new Promise((resolve) => { confirmResolve = resolve; });
}
function settleConfirm(value) {
  $('confirmOverlay').classList.add('hidden');
  if (confirmResolve) {
    const fn = confirmResolve;
    confirmResolve = null;
    fn(value);
  }
}

async function deleteTask(sid, title) {
  closeAllSwipes();
  const ok = await askConfirm(
    '删除任务？',
    `确定删除「${title || sid}」吗？\n会同时从当前电脑的 OpenCode 中删除该会话，无法恢复。`,
    '删除'
  );
  if (!ok) return;
  try {
    await apiJson('/api/session/' + encodeURIComponent(sid), { method: 'DELETE' });
    const devId = activeDeviceId;
    sessions = sessions.filter((s) => s.id !== sid);
    for (const scope of ['recent', 'all']) {
      const key = CACHE_SESSIONS_PREFIX + devId + '.' + scope;
      const cached = readCache(key);
      if (Array.isArray(cached)) writeCache(key, cached.filter((s) => s.id !== sid));
    }
    for (const mode of ['recent', 'all']) {
      try { localStorage.removeItem(CACHE_MSGS_PREFIX + devId + '.' + sid + '.' + mode); } catch {}
    }
    writeCache(sessionsCacheKey(listScope), sessions);
    renderSessions();
    toast('任务已删除');
  } catch (e) {
    toast('删除失败：' + e.message, 4000);
  }
}

function deviceKey() { return activeDeviceId || 'nodevice'; }
function sessionsCacheKey(scope = listScope) { return CACHE_SESSIONS_PREFIX + deviceKey() + '.' + scope; }
function msgsCacheKey(sid, mode) { return CACHE_MSGS_PREFIX + deviceKey() + '.' + sid + '.' + (mode || 'recent'); }

function readCache(key) {
  try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
}
function writeCache(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
function pruneMessageCaches(keepKey) {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_MSGS_PREFIX) && k !== keepKey) keys.push(k);
    }
    for (const k of keys.slice(0, Math.max(0, keys.length - 11))) localStorage.removeItem(k);
  } catch {}
}

async function loadSessions(silent = false) {
  const seq = ++listSeq;
  const scope = listScope;
  const devId = activeDeviceId;
  if (!silent) {
    const cached = readCache(sessionsCacheKey(scope));
    if (Array.isArray(cached) && cached.length) {
      sessions = cached;
      renderSessions();
    } else {
      sessions = [];
      renderSessionSkeleton();
    }
  }
  try {
    const data = await apiJson('/api/session?scope=' + encodeURIComponent(scope));
    if (seq !== listSeq || scope !== listScope || devId !== activeDeviceId) return;
    sessions = Array.isArray(data.data) ? data.data : [];
    writeCache(sessionsCacheKey(scope), sessions);
    renderSessions();
    if (activeDeviceId === devId) refreshDeviceBadge(activeDevice());
  } catch (e) {
    if (seq !== listSeq || scope !== listScope || devId !== activeDeviceId) return;
    if (!silent) {
      sessions = [];
      $('sessionList').innerHTML = `<div class="empty-state"><div class="empty-icon">!</div><div class="empty-title">加载失败</div><div class="empty-sub">${esc(e.message)}</div><button class="retry-btn" onclick="location.reload()">重试</button></div>`;
    }
  }
}

let lastReadPostAt = 0;

async function markSessionRead(sid, force = false) {
  const dev = activeDevice();
  if (!dev || !sid) return;
  const now = Date.now();
  if (!force && now - lastReadPostAt < 3000) return;
  lastReadPostAt = now;
  const devId = dev.id;
  let readResult = null;
  try {
    readResult = await deviceJson(dev, '/api/unread/read', {
      method: 'POST',
      body: JSON.stringify({ sessionId: sid })
    });
  } catch {
    return;
  }
  if (readResult && typeof readResult.badgeCount === 'number') {
    syncBadgeCountsToSw({ [dev.id]: readResult.badgeCount });
  } else {
    refreshDeviceBadge(dev);
  }
  // Clear cached unread flags for this device so returning to the list is immediate.
  for (const scope of ['recent', 'all']) {
    const key = CACHE_SESSIONS_PREFIX + devId + '.' + scope;
    const cached = readCache(key);
    if (Array.isArray(cached)) {
      let changed = false;
      cached.forEach((s) => { if (s.id === sid && s.unread) { s.unread = null; changed = true; } });
      if (changed) writeCache(key, cached);
    }
  }
  if (activeDeviceId === devId) {
    let changed = false;
    sessions.forEach((s) => { if (s.id === sid && s.unread) { s.unread = null; changed = true; } });
    if (changed) {
      writeCache(sessionsCacheKey(listScope), sessions);
      if ($('listView').classList.contains('active')) renderSessions();
    }
  }
}

function setListScope(scope) {
  if (scope !== 'recent' && scope !== 'all') return;
  if (scope === listScope && sessions.length) return;
  listScope = scope;
  document.querySelectorAll('.scope-tab').forEach((btn) => {
    const active = btn.dataset.scope === scope;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  sessions = [];
  loadSessions(false);
}

// ---------------- Chat ----------------

function updateChatModeUI() {
  $('chatModeLabel').textContent = chatShowAll ? '已加载全部对话（最多最近 2000 条）' : '仅显示最近 3 轮对话';
  $('btnToggleTurns').textContent = chatShowAll ? '只看最近 3 轮' : '查看全部对话';
}

function openSession(sid) {
  closeForm();
  pendingForms = [];
  formPollSeq += 1;
  currentSessionId = sid;
  currentSessionTitle = '';
  setTaskBusy(false);
  chatShowAll = false;
  currentSessionModel = null;
  lastChatSignature = '';
  $('chatModelName').textContent = '加载中…';
  updateChatModeUI();
  showView('chat');
  const cachedMeta = sessions.find((x) => x.id === sid);
  if (cachedMeta) {
    currentSessionTitle = cachedMeta.title || '未命名任务';
    $('chatTitle').textContent = currentSessionTitle;
    $('chatSub').textContent = chatSubText((cachedMeta.location && cachedMeta.location.directory) || '');
  } else {
    $('chatTitle').textContent = '加载中…';
    $('chatSub').textContent = chatSubText('');
  }
  const cached = readCache(msgsCacheKey(sid, 'recent'));
  if (cached && Array.isArray(cached.rows)) {
    if (!cachedMeta && cached.title) {
      currentSessionTitle = cached.title;
      $('chatTitle').textContent = cached.title;
      $('chatSub').textContent = chatSubText(cached.dir || '');
    }
    lastChatSignature = '';
    renderMessages(cached.rows, true);
  } else {
    $('messageList').innerHTML = '<div class="chat-loading"><span class="spinner"></span><span>正在加载最近 3 轮…</span></div>';
  }
  markSessionRead(sid, true);
  refreshSession(true);
  if (!modelsData) loadModels().catch(() => {});
}

async function toggleChatTurns() {
  if (!currentSessionId) return;
  chatShowAll = !chatShowAll;
  updateChatModeUI();
  lastChatSignature = '';
  const sid = currentSessionId;
  const cached = readCache(msgsCacheKey(sid, chatShowAll ? 'all' : 'recent'));
  if (cached && Array.isArray(cached.rows)) {
    renderMessages(cached.rows, true);
  } else {
    $('messageList').innerHTML = `<div class="chat-loading"><span class="spinner"></span><span>${chatShowAll ? '正在加载全部对话…' : '正在加载最近 3 轮…'}</span></div>`;
  }
  refreshSession(true);
}

function scheduleChatRefresh() {
  clearChatTimer();
  if (!currentSessionId) return;
  const delay = currentSessionBusy ? (chatShowAll ? 2500 : 1500) : (chatShowAll ? 7000 : 4000);
  chatTimer = setTimeout(async () => {
    if (document.visibilityState === 'visible' && currentSessionId) await refreshSession(false);
    if (currentSessionId) scheduleChatRefresh();
  }, delay);
}

async function refreshSession(force) {
  const sid = currentSessionId;
  if (!sid) return;
  loadingChat = true;
  const seq = ++refreshSeq;
  const modeAll = chatShowAll;
  const devId = activeDeviceId;
  const cacheKey = msgsCacheKey(sid, modeAll ? 'all' : 'recent');
  try {
    const [msgData, sessionData] = await Promise.all([
      apiJson(`/api/session/${encodeURIComponent(sid)}/message?order=asc&turns=${modeAll ? 'all' : CHAT_TURN_LIMIT}`),
      apiJson(`/api/session/${encodeURIComponent(sid)}`).catch(() => null)
    ]);
    if (seq !== refreshSeq || sid !== currentSessionId || modeAll !== chatShowAll || devId !== activeDeviceId) return;
    if (sessionData && sessionData.data) {
      const s = sessionData.data;
      currentSessionTitle = s.title || '未命名任务';
      $('chatTitle').textContent = currentSessionTitle;
      const dir = (s.location && s.location.directory) || '';
      $('chatSub').textContent = chatSubText(dir);
      setTaskBusy(isSessionBusy(s));
      if (s.model && s.model.id) {
        currentSessionModel = { id: String(s.model.id), providerID: String(s.model.providerID || ''), variant: String(s.model.variant || '') };
      }
      updateChatModelUI();
    }
    const rows = Array.isArray(msgData.data) ? msgData.data : [];
    const sigParts = rows.map((m) => {
      const contentSig = Array.isArray(m.content)
        ? m.content.map((c) => c.type + ':' + ((c.text || '').length) + ':' + (c.name || '')).join(',')
        : '';
      return [m.id, m.type, m.time && (m.time.streamed || m.time.created), contentSig, m.text ? m.text.length : 0, m.outcome || ''].join('~');
    });
    const sig = sigParts.join('|');
    if (!force && sig === lastChatSignature) return;
    lastChatSignature = sig;
    renderMessages(rows, force);
    if (document.visibilityState === 'visible') markSessionRead(sid);
    const payload = { rows, title: currentSessionTitle, dir: (sessionData && sessionData.data && sessionData.data.location && sessionData.data.location.directory) || '', at: Date.now() };
    if (modeAll) {
      if (sig.length < 500000) writeCache(cacheKey, payload);
    } else {
      writeCache(cacheKey, payload);
    }
    pruneMessageCaches(cacheKey);
    scheduleChatRefresh();
  } catch (e) {
    if (seq !== refreshSeq || sid !== currentSessionId || devId !== activeDeviceId) return;
    if (force) {
      $('messageList').innerHTML = `<div class="empty-state"><div class="empty-icon">!</div><div class="empty-title">消息加载失败</div><div class="empty-sub">${esc(e.message)}</div></div>`;
    }
  } finally {
    if (sid === currentSessionId && devId === activeDeviceId) {
      await loadPendingForms();
    }
    loadingChat = false;
  }
}

function formVisible(field, values) {
  if (!Array.isArray(field.when) || !field.when.length) return true;
  return field.when.every((condition) => {
    const actual = values[condition.key];
    if (condition.op === 'neq') {
      return actual !== condition.value;
    }
    return actual === condition.value;
  });
}

function readFormValues() {
  const values = {};
  document
    .querySelectorAll('#formFields [data-form-key]')
    .forEach((element) => {
      const key = element.dataset.formKey;
      if (!key) return;
      if (element.type === 'checkbox') {
        values[key] = element.checked;
        return;
      }
      if (element.type === 'number') {
        values[key] = element.value === ''
          ? undefined
          : element.step === '1'
            ? Number.parseInt(element.value, 10)
            : Number(element.value);
        return;
      }
      values[key] = element.value;
    });
  return values;
}

function updateFormConditionalFields() {
  const values = readFormValues();
  document
    .querySelectorAll('#formFields [data-field-key]')
    .forEach((fieldElement) => {
      const key = fieldElement.dataset.fieldKey;
      const field = (activeForm && Array.isArray(activeForm.fields))
        ? activeForm.fields.find((item) => item.key === key)
        : null;
      if (!field) return;
      fieldElement.classList.toggle(
        'hidden',
        field.hidden || !formVisible(field, values)
      );
    });
}

function formFieldControl(field) {
  const type = field.type || 'string';
  const options = Array.isArray(field.options) ? field.options : [];
  const defaultValue = field.default;

  if (type === 'external') {
    return `
      <a
        class="secondary-btn"
        href="${esc(field.url || '')}"
        target="_blank"
        rel="noopener"
      >
        打开链接
      </a>
    `;
  }

  if (type === 'boolean') {
    return `
      <label class="form-check">
        <input
          data-form-key="${esc(field.key)}"
          type="checkbox"
          ${defaultValue ? 'checked' : ''}
        >
        <span>${esc(field.placeholder || '启用')}</span>
      </label>
    `;
  }

  let html = '';

  if (options.length && (type === 'string' || type === 'multiselect')) {
    html += `
      <div class="form-options">
        ${options.map((option) => `
          <button
            type="button"
            class="form-option"
            data-opt-key="${esc(field.key)}"
            data-opt-value="${esc(option.value)}"
          >
            ${esc(option.label || option.value)}
            ${option.description
              ? `<small>${esc(option.description)}</small>`
              : ''}
          </button>
        `).join('')}
      </div>
    `;
  }

  if (type === 'string' && options.length && !field.custom) {
    html += `
      <input
        type="hidden"
        data-form-key="${esc(field.key)}"
        value="${esc(defaultValue == null ? '' : defaultValue)}"
      >
    `;
    return html;
  }

  if (type === 'multiselect') {
    const initialValue = Array.isArray(defaultValue)
      ? defaultValue.join(', ')
      : defaultValue || '';
    html += `
      <input
        class="form-control"
        data-form-key="${esc(field.key)}"
        data-form-multi="true"
        type="text"
        value="${esc(initialValue)}"
        placeholder="${esc(field.placeholder || '可输入逗号分隔的值')}"
      >
    `;
    return html;
  }

  if (type === 'number' || type === 'integer') {
    html += `
      <input
        class="form-control"
        data-form-key="${esc(field.key)}"
        type="number"
        ${type === 'integer' ? 'step="1"' : ''}
        ${field.minimum != null ? `min="${esc(field.minimum)}"` : ''}
        ${field.maximum != null ? `max="${esc(field.maximum)}"` : ''}
        value="${esc(defaultValue == null ? '' : defaultValue)}"
        placeholder="${esc(field.placeholder || '')}"
      >
    `;
    return html;
  }

  html += `
    <input
      class="form-control"
      data-form-key="${esc(field.key)}"
      type="text"
      value="${esc(defaultValue == null ? '' : defaultValue)}"
      placeholder="${esc(field.placeholder || '')}"
      ${field.minLength != null ? `minlength="${esc(field.minLength)}"` : ''}
      ${field.maxLength != null ? `maxlength="${esc(field.maxLength)}"` : ''}
      ${field.pattern ? `pattern="${esc(field.pattern)}"` : ''}
    >
  `;

  return html;
}

function renderForm(form) {
  activeForm = form;
  $('formTitle').textContent = form.title || '需要回答问题';
  $('formDescription').textContent = form.description || '';

  const fields = Array.isArray(form.fields) ? form.fields : [];
  $('formFields').innerHTML = fields
    .filter((field) => !field.hidden)
    .map((field) => `
      <div
        class="form-field"
        data-field-key="${esc(field.key)}"
      >
        <div class="form-label">
          ${esc(field.title || field.key)}
          ${field.required ? ' *' : ''}
        </div>
        ${field.description
          ? `<div class="form-desc">${esc(field.description)}</div>`
          : ''}
        ${formFieldControl(field)}
      </div>
    `)
    .join('');

  $('formError').textContent = '';
  $('formError').classList.add('hidden');
  $('formOverlay').classList.remove('hidden');

  $('formFields')
    .querySelectorAll('[data-form-key]')
    .forEach((element) => {
      element.addEventListener('input', updateFormConditionalFields);
      element.addEventListener('change', updateFormConditionalFields);
    });

  $('formFields')
    .querySelectorAll('.form-option')
    .forEach((button) => {
      button.addEventListener('click', () => {
        const key = button.dataset.optKey;
        const field = fields.find((item) => item.key === key);
        if (!field) return;
        if (field.type === 'multiselect') {
          button.classList.toggle('selected');
        } else {
          button
            .parentElement
            .querySelectorAll('.form-option')
            .forEach((item) => item.classList.remove('selected'));
          button.classList.add('selected');
          const input = button.parentElement.nextElementSibling;
          if (input && input.dataset.formKey === key) {
            input.value = button.dataset.optValue;
          }
        }
        updateFormConditionalFields();
      });
    });

  updateFormConditionalFields();
}

function closeForm() {
  activeForm = null;
  formSubmitting = false;
  $('formOverlay').classList.add('hidden');
}

async function loadPendingForms() {
  if (!currentSessionId) return;
  const sid = currentSessionId;
  const deviceId = activeDeviceId;
  const seq = ++formPollSeq;
  try {
    const response = await apiJson(
      `/api/session/${encodeURIComponent(sid)}/form`
    );
    if (
      seq !== formPollSeq ||
      sid !== currentSessionId ||
      deviceId !== activeDeviceId
    ) {
      return;
    }
    const rows = Array.isArray(response.data)
      ? response.data
      : [];
    pendingForms = rows.filter((form) => {
      return !form.status || form.status === 'pending';
    });
    if (
      activeForm &&
      !pendingForms.some((form) => form.id === activeForm.id)
    ) {
      closeForm();
    }
    if (!activeForm && pendingForms.length) {
      renderForm(pendingForms[0]);
    }
  } catch {
    // 表单接口失败不应中断消息轮询
  }
}

function buildFormAnswer() {
  const values = readFormValues();
  const answer = {};
  const fields = Array.isArray(activeForm && activeForm.fields)
    ? activeForm.fields
    : [];
  for (const field of fields) {
    if (field.hidden || field.type === 'external') continue;
    if (!formVisible(field, values)) continue;
    let value = values[field.key];
    if (field.type === 'multiselect') {
      const selectedOptions = Array.from(
        document.querySelectorAll(
          `[data-opt-key="${CSS.escape(field.key)}"].selected`
        )
      ).map((element) => element.dataset.optValue);
      const typedValues = String(value || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      value = Array.from(new Set([
        ...typedValues,
        ...selectedOptions
      ]));
    }
    if (field.type === 'integer' && value !== undefined && value !== '') {
      value = Number.parseInt(value, 10);
    }
    if (field.type === 'number' && value !== undefined && value !== '') {
      value = Number(value);
    }
    const empty =
      value === undefined ||
      value === '' ||
      (Array.isArray(value) && value.length === 0);
    if (empty && field.required) {
      throw new Error(`请填写：${field.title || field.key}`);
    }
    if (!empty) {
      answer[field.key] = value;
    }
  }
  return answer;
}

async function submitForm() {
  if (!activeForm || formSubmitting) return;
  let answer;
  try {
    answer = buildFormAnswer();
  } catch (error) {
    $('formError').textContent = error.message;
    $('formError').classList.remove('hidden');
    return;
  }

  formSubmitting = true;
  $('btnSubmitForm').disabled = true;
  $('btnCancelForm').disabled = true;
  $('btnSubmitForm').textContent = '提交中…';

  try {
    const response = await api(
      `/api/session/${encodeURIComponent(currentSessionId)}/form/` +
      `${encodeURIComponent(activeForm.id)}/reply`,
      {
        method: 'POST',
        body: JSON.stringify({ answer })
      }
    );
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      if (response.status === 400) {
        throw new Error(body.message || body.error || '回答格式不正确');
      }
      if (response.status === 404) {
        throw new Error('表单不存在或已经失效');
      }
      if (response.status === 409) {
        throw new Error('表单已经被处理');
      }
      throw new Error(body.message || body.error || `HTTP ${response.status}`);
    }
    toast('回答已提交');
    closeForm();
    await refreshSession(true);
  } catch (error) {
    $('formError').textContent = `提交失败：${error.message}`;
    $('formError').classList.remove('hidden');
  } finally {
    formSubmitting = false;
    $('btnSubmitForm').disabled = false;
    $('btnCancelForm').disabled = false;
    $('btnSubmitForm').textContent = '提交回答';
  }
}

async function cancelForm() {
  if (!activeForm || formSubmitting) return;
  const confirmed = window.confirm('确定取消这个表单吗？');
  if (!confirmed) return;

  formSubmitting = true;
  $('btnCancelForm').disabled = true;
  $('btnSubmitForm').disabled = true;
  $('btnCancelForm').textContent = '取消中…';

  try {
    const response = await api(
      `/api/session/${encodeURIComponent(currentSessionId)}/form/` +
      `${encodeURIComponent(activeForm.id)}` +
      `?message=${encodeURIComponent('手机端用户取消')}`,
      {
        method: 'DELETE'
      }
    );
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      if (response.status === 404) {
        throw new Error('表单不存在或已经失效');
      }
      if (response.status === 409) {
        throw new Error('表单已经被处理');
      }
      throw new Error(body.message || body.error || `HTTP ${response.status}`);
    }
    toast('表单已取消');
    closeForm();
    await refreshSession(true);
  } catch (error) {
    toast(`取消失败：${error.message}`, 4000);
  } finally {
    formSubmitting = false;
    $('btnCancelForm').disabled = false;
    $('btnSubmitForm').disabled = false;
    $('btnCancelForm').textContent = '取消表单';
  }
}

function renderMessages(rows, forceBottom) {
  const box = $('messageList');
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 180;
  const blocks = [];
  for (const m of rows) {
    if (!m || typeof m !== 'object') continue;
    const ts = m.time && m.time.created;
    if (m.type === 'user') {
      const text = m.text || collectText(m.content);
      const files = Array.isArray(m.files) ? m.files.filter((f) => f && typeof f === 'object') : [];
      if (!text && !files.length) continue;
      const fileChips = files.length
        ? `<div class="msg-files">${files.map((f) => `<span class="msg-file-chip">📎 ${esc(f.name || f.filename || '附件')}</span>`).join('')}</div>`
        : '';
      blocks.push(`<div class="msg user"><div class="bubble user-bubble">${text ? `<div class="plain-text">${esc(text)}</div>` : ''}${fileChips}<div class="msg-time">${esc(formatClock(ts))}</div></div></div>`);
      continue;
    }
    if (m.type === 'assistant') {
      const texts = [];
      const tools = [];
      for (const part of (m.content || [])) {
        if (!part) continue;
        if (part.type === 'text' && part.text && part.text.trim()) texts.push(part.text);
        else if (part.type === 'tool' && part.name) tools.push(part.name);
      }
      const text = texts.join('\n\n').trim();
      if (!text && !tools.length) continue;
      const toolChips = tools.length
        ? `<div class="tool-row"><span class="tool-chip">工具 · ${esc([...new Set(tools)].join(' / '))}</span></div>`
        : '';
      const body = text
        ? `<div class="markdown">${renderMarkdown(text)}</div>`
        : `<div class="muted-line">正在调用工具…</div>`;
      blocks.push(`<div class="msg assistant"><div class="bubble assistant-bubble">${toolChips}${body}<div class="msg-time">${esc(formatClock(ts))}</div></div></div>`);
    }
  }
  if (!blocks.length) {
    box.innerHTML = `<div class="empty-state"><div class="empty-icon">✦</div><div class="empty-title">暂无消息</div><div class="empty-sub">在下方输入指令开始对话</div></div>`;
    return;
  }
  box.innerHTML = blocks.join('');
  if (forceBottom || nearBottom) {
    requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
  }
}

function collectText(content) {
  if (!Array.isArray(content)) return '';
  return content.filter((c) => c && c.type === 'text' && c.text).map((c) => c.text).join('\n');
}

function formatBytes(n) {
  const num = Number(n || 0);
  if (num < 1024) return num + ' B';
  if (num < 1024 * 1024) return (num / 1024).toFixed(1) + ' KB';
  return (num / 1024 / 1024).toFixed(1) + ' MB';
}

function readFileAsDataURL(blob) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result || ''));
    fr.onerror = () => reject(new Error('读取失败'));
    fr.readAsDataURL(blob);
  });
}

function loadImageElement(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('图片解码失败'));
    img.src = url;
  });
}

async function compressImageFile(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(url);
    let w = img.naturalWidth || img.width || 0;
    let h = img.naturalHeight || img.height || 0;
    if (!w || !h) throw new Error('图片尺寸无效');
    const maxDim = 2048;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('画布不可用');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
    if (!blob) throw new Error('图片压缩失败');
    return blob;
  } finally {
    try { URL.revokeObjectURL(url); } catch {}
  }
}

async function prepareAttachment(file) {
  const originalName = String((file && file.name) || '附件');
  const type = String((file && file.type) || '');
  const isImage = /^image\//i.test(type) || /\.(heic|heif|jpe?g|png|gif|webp|bmp|avif)$/i.test(originalName);
  let blob = file;
  let name = originalName;
  if (isImage) {
    const keepOriginal = /^image\/(jpeg|png|gif|webp|avif)$/i.test(type) && file.size <= 2.5 * 1024 * 1024;
    if (!keepOriginal) {
      try {
        const out = await compressImageFile(file);
        if (out && out.size > 0) {
          blob = out;
          name = originalName.replace(/\.[^.]+$/, '') + '.jpg';
        }
      } catch (e) {
        // Keep the original image if this browser cannot decode/compress it.
      }
    }
  }
  if (blob.size > MAX_FILE_BYTES) {
    throw new Error(`文件过大（${formatBytes(blob.size)}），单文件最大约 15MB`);
  }
  const dataUrl = await readFileAsDataURL(blob);
  if (dataUrl.length > 20 * 1024 * 1024) throw new Error('转换后的文件超过 20MB 上限');
  const mime = String(blob.type || type || 'application/octet-stream');
  const previewable = /^image\/(jpeg|png|gif|webp|avif|bmp)$/i.test(mime);
  return {
    id: 'att-' + (++attachSeq),
    name,
    mime,
    size: blob.size,
    dataUrl,
    isImage: isImage || /^image\//i.test(mime),
    previewUrl: previewable ? dataUrl : ''
  };
}

function attachmentChars() {
  return attachments.reduce((sum, a) => sum + (a.dataUrl ? a.dataUrl.length : 0), 0);
}

function renderAttachments() {
  const tray = $('attachTray');
  if (!tray) return;
  if (!attachments.length) {
    tray.innerHTML = '';
    tray.classList.add('hidden');
    return;
  }
  tray.classList.remove('hidden');
  tray.innerHTML = attachments.map((a) => {
    const thumb = a.previewUrl
      ? `<img class="attach-thumb" src="${esc(a.previewUrl)}" alt="">`
      : `<span class="attach-file-ico"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg></span>`;
    return `<div class="attach-item">${thumb}<div class="attach-meta"><span class="attach-name">${esc(a.name)}</span><span class="attach-size">${esc(formatBytes(a.size))}</span></div><button class="attach-remove" type="button" data-remove="${esc(a.id)}" aria-label="移除附件">×</button></div>`;
  }).join('');
}

function clearAttachments() {
  if (!attachments.length) return;
  attachments = [];
  renderAttachments();
}

async function addAttachmentFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;
  if (attaching) {
    toast('附件正在处理中，请稍候', 2200);
    return;
  }
  attaching = true;
  const btn = $('btnAttach');
  if (btn) btn.disabled = true;
  const failed = [];
  let added = 0;
  try {
    for (const file of files) {
      if (attachments.length >= MAX_ATTACHMENTS) {
        failed.push(`最多 ${MAX_ATTACHMENTS} 个附件`);
        break;
      }
      try {
        const item = await prepareAttachment(file);
        if (attachmentChars() + item.dataUrl.length > MAX_TOTAL_CHARS) {
          throw new Error('附件总大小过大，请减少文件');
        }
        attachments.push(item);
        added += 1;
        renderAttachments();
      } catch (e) {
        failed.push((file.name || '文件') + '：' + e.message);
      }
    }
  } finally {
    attaching = false;
    if (btn) btn.disabled = false;
  }
  if (failed.length) toast('部分附件未添加：' + failed.slice(0, 2).join('；'), 4500);
  else if (added > 1) toast(`已添加 ${added} 个附件`, 1800);
}

function setCancelButtonState(cancelling) {
  const btn = $('btnCancelTask');
  if (!btn) return;
  btn.disabled = !!cancelling;
  btn.innerHTML = cancelling
    ? '<span class="mini-spinner" aria-hidden="true"></span>正在取消…'
    : '<span class="stop-square" aria-hidden="true"></span>取消任务';
}

function setTaskBusy(busy) {
  currentSessionBusy = !!busy;
  const bar = $('typingBar');
  if (bar) bar.classList.toggle('hidden', !currentSessionBusy);
  if (!currentSessionBusy) {
    cancellingTask = false;
    setCancelButtonState(false);
  }
  updatePetState();
}

async function cancelCurrentTask() {
  if (!currentSessionId || cancellingTask) return;
  const sid = currentSessionId;
  cancellingTask = true;
  setCancelButtonState(true);
  try {
    const j = await apiJson(`/api/session/${encodeURIComponent(sid)}/interrupt`, { method: 'POST' });
    if (sid !== currentSessionId) return;
    if (j && j.interrupted) toast('已取消当前任务', 2800);
    else toast('当前没有正在运行的任务', 2800);
    setTaskBusy(false);
    scheduleChatRefresh();
    setTimeout(() => { if (sid === currentSessionId) refreshSession(false); }, 400);
  } catch (e) {
    toast('取消失败：' + e.message, 4000);
  } finally {
    if (sid === currentSessionId) {
      cancellingTask = false;
      setCancelButtonState(false);
    }
  }
}

async function sendPrompt() {
  if (sending || !currentSessionId) return;
  if (attaching) {
    toast('附件正在处理中，请稍候', 2400);
    return;
  }
  const input = $('promptInput');
  const text = input.value.trim();
  const pending = attachments.slice();
  if (!text && !pending.length) return;
  const fallback = pending.some((a) => a.isImage) ? '请查看图片。' : '请查看附件。';
  sending = true;
  $('btnSend').disabled = true;
  try {
    const payload = { text: text || fallback };
    if (pending.length) payload.files = pending.map((a) => ({ uri: a.dataUrl, name: a.name }));
    await apiJson(`/api/session/${encodeURIComponent(currentSessionId)}/prompt`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    input.value = '';
    if (pending.length) clearAttachments();
    autoGrow();
    setTaskBusy(true);
    scheduleChatRefresh();
    setTimeout(() => refreshSession(false), 250);
  } catch (e) {
    toast('发送失败：' + e.message, 4000);
  } finally {
    sending = false;
    $('btnSend').disabled = false;
  }
}

function savedModelKey() { return 'mykkcode.newModel.' + (activeDeviceId || 'default'); }
function savedDirKey() { return 'mykkcode.newDir.' + (activeDeviceId || 'default'); }

function readSavedModel() {
  try {
    const v = JSON.parse(localStorage.getItem(savedModelKey()) || 'null');
    return v && v.id && v.providerID ? v : null;
  } catch { return null; }
}
function writeSavedModel(m) {
  try {
    if (m && m.id && m.providerID) {
      localStorage.setItem(savedModelKey(), JSON.stringify({
        id: m.id, providerID: m.providerID, name: m.name || '', providerName: m.providerName || ''
      }));
    }
  } catch {}
}
function readSavedDir() {
  try { return localStorage.getItem(savedDirKey()) || ''; } catch { return ''; }
}
function writeSavedDir(p) {
  try { if (p) localStorage.setItem(savedDirKey(), p); } catch {}
}

function ensureModelsForDevice() {
  if (modelsDeviceId !== activeDeviceId) {
    modelsData = null;
    modelsDeviceId = activeDeviceId;
    modelsLoading = null;
  }
}

async function loadModels(force = false) {
  ensureModelsForDevice();
  if (!force && modelsData && Array.isArray(modelsData.models) && modelsData.models.length) return modelsData;
  if (!force && modelsLoading) return modelsLoading;
  const dev = activeDeviceId;
  const req = (async () => {
    const j = await apiJson('/api/models');
    const data = {
      models: Array.isArray(j.models) ? j.models : [],
      defaultModel: j.defaultModel || null,
      updatedAt: j.updatedAt || Date.now()
    };
    if (dev === activeDeviceId) {
      modelsData = data;
      modelsDeviceId = dev;
      updateChatModelUI();
      if (!$('newSessionOverlay').classList.contains('hidden')) updateNewSessionUI();
    }
    return data;
  })();
  modelsLoading = req;
  try { return await req; }
  finally { if (modelsLoading === req) modelsLoading = null; }
}

function resolveSavedModel(m) {
  if (!m || !m.id || !m.providerID) return null;
  const list = (modelsData && Array.isArray(modelsData.models)) ? modelsData.models : [];
  if (list.length) {
    return list.find((x) => x && x.id === m.id && x.providerID === m.providerID) || null;
  }
  return m;
}

function modelDisplay(m) {
  if (!m) return '';
  const list = (modelsData && Array.isArray(modelsData.models)) ? modelsData.models : [];
  const x = list.find((item) => item && item.id === m.id && item.providerID === m.providerID) || m;
  const name = x.name || m.name || x.id || m.id || '';
  const prov = x.providerName || m.providerName || x.providerID || m.providerID || '';
  return name + (prov ? ' · ' + prov : '');
}

function updateChatModelUI() {
  const el = $('chatModelName');
  if (!el) return;
  if (currentSessionModel && currentSessionModel.id) {
    el.textContent = modelDisplay(currentSessionModel);
  } else {
    el.textContent = '点击选择模型';
  }
}

async function applySessionModel(model) {
  if (!currentSessionId || !model || !model.id || !model.providerID) return;
  const sid = currentSessionId;
  try {
    const ref = { id: model.id, providerID: model.providerID };
    await apiJson(`/api/session/${encodeURIComponent(sid)}/model`, {
      method: 'POST',
      body: JSON.stringify({ model: ref })
    });
    if (currentSessionId !== sid) return;
    currentSessionModel = { ...ref, variant: '' };
    newSessionModel = { id: model.id, providerID: model.providerID, name: model.name || '', providerName: model.providerName || '' };
    writeSavedModel(newSessionModel);
    updateChatModelUI();
    updateNewSessionUI();
    toast('已切换模型：' + (model.name || model.id), 3000);
  } catch (e) {
    toast('切换模型失败：' + e.message, 4000);
  }
}

function renderModelList(query, selected) {
  const box = $('modelList');
  const count = $('modelCount');
  if (!box) return;
  const list = (modelsData && Array.isArray(modelsData.models)) ? modelsData.models : [];
  if (!list.length) {
    box.innerHTML = '<div class="model-empty">暂无可用模型</div>';
    if (count) count.textContent = '';
    return;
  }
  const q = String(query || '').trim().toLowerCase();
  const filtered = !q ? list : list.filter((m) => [m.name, m.id, m.modelID, m.providerID, m.providerName]
    .some((v) => String(v || '').toLowerCase().includes(q)));
  const cap = 200;
  const shown = filtered.slice(0, cap);
  if (!shown.length) {
    box.innerHTML = '<div class="model-empty">没有匹配的模型</div>';
    if (count) count.textContent = `共 ${list.length} 个模型`;
    return;
  }
  box.innerHTML = shown.map((m) => {
    const idx = list.indexOf(m);
    const isCur = selected && m.id === selected.id && m.providerID === selected.providerID;
    const ctx = m.context
      ? (m.context >= 1048576 ? (Math.round(m.context / 104857.6) / 10) + 'M' : Math.round(m.context / 1024) + 'K')
      : '';
    const sub = [m.providerName || m.providerID, m.id, ctx ? ctx + ' 上下文' : ''].filter(Boolean).join(' · ');
    return `<button class="model-row${isCur ? ' is-current' : ''}" type="button" data-model-idx="${idx}"><div class="model-row-main"><div class="model-row-name">${esc(m.name || m.id)}</div><div class="model-row-sub">${esc(sub)}</div></div>${isCur ? '<span class="model-row-check">✓</span>' : ''}</button>`;
  }).join('');
  if (count) {
    count.textContent = filtered.length > shown.length
      ? `显示前 ${shown.length}/${filtered.length} 个，请输入关键词搜索`
      : `共 ${filtered.length} 个模型`;
  }
}

function openModelPicker(target) {
  modelPickerTarget = target;
  $('modelSearchInput').value = '';
  $('modelPickerOverlay').classList.remove('hidden');
  $('modelList').innerHTML = '<div class="model-empty">正在加载模型列表…</div>';
  $('modelCount').textContent = '';
  ensureModelsForDevice();
  const render = () => {
    if (modelsData && Array.isArray(modelsData.models) && modelsData.models.length) {
      renderModelList($('modelSearchInput').value, target === 'new' ? newSessionModel : currentSessionModel);
    }
  };
  if (modelsData && modelsData.models) render();
  loadModels().then((data) => {
    if ($('modelPickerOverlay').classList.contains('hidden')) return;
    if (target === 'new') {
      if (!newSessionModel) {
        newSessionModel = resolveSavedModel(readSavedModel()) || data.defaultModel || data.models[0] || null;
      } else {
        newSessionModel = resolveSavedModel(newSessionModel) || data.defaultModel || data.models[0] || newSessionModel;
      }
      if (newSessionModel) writeSavedModel(newSessionModel);
      updateNewSessionUI();
    }
    renderModelList($('modelSearchInput').value, target === 'new' ? newSessionModel : currentSessionModel);
  }).catch((e) => {
    $('modelList').innerHTML = `<div class="model-empty">模型列表加载失败：${esc(e.message)}</div>`;
    $('modelCount').textContent = '';
  });
}

function closeModelPicker() {
  $('modelPickerOverlay').classList.add('hidden');
  modelPickerTarget = '';
}

async function loadDirList(target) {
  const seq = ++dirSeq;
  $('dirList').innerHTML = '<div class="dir-empty">正在读取目录…</div>';
  $('btnDirChoose').disabled = true;
  try {
    const q = target ? ('?path=' + encodeURIComponent(target)) : '';
    const j = await apiJson('/api/fs/list' + q);
    if (seq !== dirSeq) return;
    dirState = j;
    $('dirPathInput').value = j.path || '';
    $('dirCurrentLabel').textContent = j.path || '';
    $('btnDirUp').disabled = !j.parent;
    $('dirQuick').innerHTML = (Array.isArray(j.quick) ? j.quick : []).map((x) => `<button type="button" class="dir-quick-chip" data-dir-quick="${esc(x.path)}">${esc(x.name)}</button>`).join('');
    const dirs = Array.isArray(j.dirs) ? j.dirs : [];
    if (dirs.length) {
      $('dirList').innerHTML = dirs.map((d) => `<button type="button" class="dir-row" data-dir-open="${esc(d.path)}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><span class="dir-row-name">${esc(d.name)}</span></button>`).join('')
        + (j.truncated ? '<div class="dir-empty">子文件夹较多，仅显示前 1000 个，可手动输入路径</div>' : '');
    } else {
      $('dirList').innerHTML = '<div class="dir-empty">当前目录没有子文件夹，可直接选择此文件夹</div>';
    }
    $('btnDirChoose').disabled = false;
  } catch (e) {
    if (seq !== dirSeq) return;
    dirState = null;
    $('dirList').innerHTML = `<div class="dir-empty">${esc(e.message)}</div>`;
    $('dirCurrentLabel').textContent = target || '无法读取目录';
    $('btnDirChoose').disabled = true;
    toast(e.message, 3200);
  }
}

function openDirPicker() {
  $('dirPickerOverlay').classList.remove('hidden');
  $('dirQuick').innerHTML = '';
  $('dirPathInput').value = newSessionDir || '';
  loadDirList(newSessionDir || '');
}

function closeDirPicker() {
  dirSeq += 1;
  $('dirPickerOverlay').classList.add('hidden');
}

function updateNewSessionUI() {
  const d = $('newDirText');
  if (d) d.textContent = newSessionDir || '使用电脑默认目录';
  const mt = $('newModelText');
  if (mt) {
    if (newSessionModel) mt.textContent = modelDisplay(newSessionModel);
    else if (modelsLoading) mt.textContent = '加载模型列表…';
    else mt.textContent = '使用电脑默认模型';
  }
}

async function openNewSessionSheet() {
  if (!activeDeviceId) return toast('请先选择电脑');
  ensureModelsForDevice();
  creatingSession = false;
  newSessionDir = '';
  newSessionModel = readSavedModel();
  $('newSessionTitle').value = '';
  $('newDirText').textContent = '加载默认目录…';
  $('newModelText').textContent = newSessionModel ? modelDisplay(newSessionModel) : '加载模型列表…';
  $('newSessionOverlay').classList.remove('hidden');
  const dev = activeDeviceId;
  (async () => {
    const saved = readSavedDir();
    try {
      let j;
      try {
        j = await apiJson('/api/fs/list' + (saved ? '?path=' + encodeURIComponent(saved) : ''));
      } catch (e) {
        if (saved) j = await apiJson('/api/fs/list');
        else throw e;
      }
      if (dev !== activeDeviceId) return;
      newSessionDir = j.path || '';
      if (newSessionDir) writeSavedDir(newSessionDir);
      updateNewSessionUI();
    } catch (e) {
      if (dev !== activeDeviceId) return;
      newSessionDir = '';
      $('newDirText').textContent = '默认目录读取失败，点击选择';
    }
  })();
  (async () => {
    try {
      const data = await loadModels();
      if (dev !== activeDeviceId) return;
      newSessionModel = resolveSavedModel(newSessionModel) || data.defaultModel || data.models[0] || newSessionModel;
      if (newSessionModel) writeSavedModel(newSessionModel);
      updateNewSessionUI();
    } catch (e) {
      if (dev !== activeDeviceId) return;
      $('newModelText').textContent = '模型加载失败，点击选择重试';
    }
  })();
}

function closeNewSessionSheet() {
  dirSeq += 1;
  $('newSessionOverlay').classList.add('hidden');
  $('dirPickerOverlay').classList.add('hidden');
  $('modelPickerOverlay').classList.add('hidden');
  modelPickerTarget = '';
}

async function createSession() {
  if (creatingSession) return;
  const btn = $('btnCreateSession');
  creatingSession = true;
  if (btn) { btn.disabled = true; btn.textContent = '创建中…'; }
  const dev = activeDeviceId;
  try {
    const title = String($('newSessionTitle').value || '').trim() || '手机新任务';
    const body = { title };
    if (newSessionDir) body.location = { directory: newSessionDir };
    if (newSessionModel && newSessionModel.id && newSessionModel.providerID) {
      body.model = { id: newSessionModel.id, providerID: newSessionModel.providerID };
    }
    const res = await apiJson('/api/session', {
      method: 'POST',
      body: JSON.stringify(body)
    });
    const sid = res.data && res.data.id;
    if (!sid) throw new Error('未返回会话 ID');
    if (newSessionDir) writeSavedDir(newSessionDir);
    if (newSessionModel) writeSavedModel(newSessionModel);
    closeNewSessionSheet();
    if (dev !== activeDeviceId) return;
    location.hash = '#/device/' + encodeURIComponent(activeDeviceId) + '/session/' + encodeURIComponent(sid);
  } catch (e) {
    toast('创建失败：' + e.message, 4000);
  } finally {
    creatingSession = false;
    if (btn) { btn.disabled = false; btn.textContent = '创建并进入会话'; }
  }
}

function autoGrow() {
  const el = $('promptInput');
  el.style.height = 'auto';
  el.style.height = Math.min(130, Math.max(42, el.scrollHeight)) + 'px';
}

// ---------------- Push ----------------

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function loadPushKey() {
  try {
    const r = await fetch(location.origin + '/api/push/public-key');
    const j = await r.json();
    pushPublicKey = j.key || '';
  } catch {}
}

function standaloneMode() {
  return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
}

async function updateNotifyStatus() {
  const status = $('notifyStatus');
  const btn = $('btnTogglePush');
  const standalone = standaloneMode();
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    status.textContent = standalone ? '当前系统不支持 Web Push' : 'iOS 请先“添加到主屏幕”，再从主屏幕打开（需 iOS 16.4+）';
    btn.disabled = true;
    return;
  }
  if (!standalone && /iPhone|iPad|iPod/.test(navigator.userAgent)) {
    status.textContent = '请先从主屏幕图标打开 App，再开启通知';
    btn.disabled = true;
    return;
  }
  if (Notification.permission === 'denied') {
    status.textContent = '通知权限已被拒绝，请到 iPhone 设置 → 通知中允许';
    btn.textContent = '已拒绝';
    btn.disabled = true;
    return;
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub && Notification.permission === 'granted') {
      const syncText = pushSyncOk >= 0
        ? `已同步 ${pushSyncOk}/${devices.length} 台电脑`
        : `待同步到 ${devices.length} 台电脑`;
      status.textContent = `已开启 · ${syncText}`;
      btn.textContent = '关闭通知';
    } else {
      status.textContent = '未开启（点击右侧按钮授权）';
      btn.textContent = '开启通知';
    }
    btn.disabled = false;
  } catch (e) {
    status.textContent = '检测失败：' + e.message;
    btn.disabled = false;
    btn.textContent = '开启通知';
  }
}

async function togglePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    toast('当前环境不支持 Web Push');
    return;
  }
  const btn = $('btnTogglePush');
  btn.disabled = true;
  try {
    const reg = await navigator.serviceWorker.ready;
    const existing = await reg.pushManager.getSubscription();
    if (existing) {
      for (const d of devices) {
        await deviceJson(d, '/api/push/unsubscribe', {
          method: 'POST',
          body: JSON.stringify({ endpoint: existing.endpoint })
        }).catch(() => {});
      }
      await existing.unsubscribe();
      pushSyncOk = -1;
      toast('已关闭通知');
    } else {
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          toast('未获得通知权限');
          return;
        }
      }
      if (Notification.permission !== 'granted') {
        toast('通知权限不可用');
        return;
      }
      if (!pushPublicKey) await loadPushKey();
      if (!pushPublicKey) throw new Error('未获取到 VAPID 公钥');
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(pushPublicKey)
      });
      const syncResult = await ensurePushSynced();
      if (syncResult.ok === 0) {
        await sub.unsubscribe().catch(() => {});
        throw new Error((syncResult.errors[0] && syncResult.errors[0].message) || '无法连接任何电脑');
      }
      toast(`通知已开启（${syncResult.ok}/${devices.length} 台电脑）`, 3200);
    }
  } catch (e) {
    toast('通知设置失败：' + e.message, 4000);
  } finally {
    btn.disabled = false;
    await updateNotifyStatus();
  }
}

async function testPush() {
  const btn = $('btnTestPush');
  if (!btn) return;
  const restore = btn.textContent;
  btn.disabled = true;
  btn.textContent = '发送中…';
  try {
    let sent = 0;
    let total = 0;
    let okDevices = 0;
    const failed = [];
    const act = activeDevice();
    for (const d of devices) {
      const label = d.name || deviceHost(d);
      try {
        const body = (act && d.id === act.id && currentSessionId)
          ? { sessionId: currentSessionId }
          : {};
        const j = await deviceJson(d, '/api/push/test', {
          method: 'POST',
          body: JSON.stringify(body)
        });
        sent += Number(j.sent || 0);
        total += Number(j.total || 0);
        if (Number(j.sent || 0) > 0) okDevices += 1;
        else failed.push(label + '(未订阅)');
      } catch (e) {
        failed.push(label + '：' + e.message);
      }
    }
    if (!okDevices) {
      toast('没有电脑订阅通知，请先开启通知再点「重新同步」', 4000);
    } else {
      const extra = failed.length ? `；异常：${failed.join('、')}` : '';
      toast(`测试已发送：${okDevices}/${devices.length} 台电脑，共 ${sent} 条${extra}`, 4500);
    }
  } catch (e) {
    toast('测试通知失败：' + e.message, 4000);
  } finally {
    btn.disabled = false;
    btn.textContent = restore;
  }
}

async function resyncPush() {
  const btn = $('btnResyncPush');
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    toast('请先开启手机通知权限', 3200);
    return;
  }
  if (btn) { btn.disabled = true; btn.textContent = '同步中…'; }
  try {
    const r = await ensurePushSynced();
    await updateNotifyStatus();
    if (!r.total) toast('还没有添加任何电脑', 2800);
    else if (r.ok === r.total) toast(`通知已同步到全部 ${r.total} 台电脑`, 3000);
    else if (!r.ok) toast('同步失败：未获取到手机推送订阅，请关闭后再开启通知', 4200);
    else toast(`同步完成 ${r.ok}/${r.total} 台，失败：${r.errors.map((x) => x.name).join('、')}`, 4500);
  } catch (e) {
    toast('同步失败：' + e.message, 4000);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '重新同步'; }
  }
}

// ---------------- Desktop pet ----------------

const PET_CHARACTERS = {
  robot: {
    id: 'robot', name: '小 I 机器人', desc: 'IC 星环小机器人',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <rect x="38" y="91" width="17" height="17" rx="8.5" fill="#0f172a"/>
      <rect x="65" y="91" width="17" height="17" rx="8.5" fill="#0f172a"/>
      <rect x="30" y="66" width="60" height="38" rx="18" fill="#bae6fd"/>
      <rect x="42" y="77" width="36" height="15" rx="7.5" fill="#0ea5e9" opacity=".55"/>
      <rect x="12" y="35" width="13" height="24" rx="6.5" fill="#0ea5e9"/>
      <rect x="95" y="35" width="13" height="24" rx="6.5" fill="#0ea5e9"/>
      <rect x="23" y="18" width="74" height="56" rx="25" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2.5"/>
      <rect x="33" y="30" width="54" height="31" rx="15.5" fill="#0f172a"/>
      <g class="pet-eye"><circle cx="48" cy="45.5" r="5.5" fill="#38bdf8"/><circle cx="46.5" cy="43.8" r="1.8" fill="#e0f2fe"/></g>
      <g class="pet-eye"><circle cx="72" cy="45.5" r="5.5" fill="#38bdf8"/><circle cx="70.5" cy="43.8" r="1.8" fill="#e0f2fe"/></g>
      <path class="pet-mouth" d="M53 54 q7 5 14 0" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M60 18V9" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="8" r="5.5" fill="#fbbf24"/>
    </svg>`
  },
  doraemon: {
    id: 'doraemon',
    name: '哆啦爱梦',
    desc: '竹蜻蜓启动！陪你飞过每一个任务',
    svg: `<svg
      class="pet-doraemon pet-v2"
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g class="pet-ground">
        <ellipse cx="60" cy="113" rx="34" ry="4.5" fill="#172C46" opacity=".07"/>
        <ellipse cx="60" cy="112.5" rx="25" ry="3" fill="#172C46" opacity=".12"/>
      </g>
      <g class="pet-body">
        <g class="pet-react">
          <path d="M29 99 C25 102 25 108 30 110 C36 113 49 112 54 109 C58 106 55 100 50 98 Z" fill="#FFFEF9" stroke="#23618D" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M29 106 Q42 111 54 106 Q54 112 40 112 Q29 112 29 106" fill="#CDE5F1"/>
          <path d="M70 98 C65 100 62 106 66 109 C71 112 84 113 90 110 C95 108 95 102 91 99 Z" fill="#FFFEF9" stroke="#23618D" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M66 106 Q78 111 91 106 Q91 112 80 112 Q66 112 66 106" fill="#CDE5F1"/>
          <path d="M36 67 C28 75 27 88 32 99 C39 109 81 109 88 99 C93 88 92 75 84 67 Z" fill="#159CE6" stroke="#23618D" stroke-width="2"/>
          <path d="M32 91 C43 103 77 103 88 91 L88 99 C80 109 40 109 32 99 Z" fill="#087FC5"/>
          <ellipse cx="60" cy="87" rx="23.5" ry="18" fill="#D7EAF3"/>
          <ellipse cx="60" cy="85.5" rx="22" ry="16.5" fill="#FFFEF9"/>
          <path d="M44 86 H76 C75 97 69 101 60 101 C51 101 45 97 44 86 Z" fill="#E1EEF5" stroke="#7CACC8" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M46 86 H74 C72 94 68 98 60 98 C52 98 48 94 46 86 Z" fill="#FFFFFF"/>
          <path d="M44 86 H76" fill="none" stroke="#719CB8" stroke-width="1.8" stroke-linecap="round"/>
          <g class="dora-arm dora-arm-l">
            <path d="M34 73 C23 71 15 78 17 87 C20 95 30 94 36 85 Z" fill="#29B6F6" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="20" cy="87" r="9" fill="#D4E7F1" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="19" cy="85" r="7.2" fill="#FFFEF9"/>
            <ellipse cx="16.5" cy="82.5" rx="2.8" ry="1.8" fill="#FFFFFF"/>
          </g>
          <g class="dora-arm dora-arm-r">
            <path d="M86 73 C97 71 105 78 103 87 C100 95 90 94 84 85 Z" fill="#29B6F6" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="100" cy="87" r="9" fill="#D4E7F1" stroke="#23618D" stroke-width="1.8"/>
            <circle cx="99" cy="85" r="7.2" fill="#FFFEF9"/>
            <ellipse cx="96.5" cy="82.5" rx="2.8" ry="1.8" fill="#FFFFFF"/>
          </g>
          <path d="M60 18 C34 18 18 33 18 52 C18 72 35 81 60 81 C85 81 102 72 102 52 C102 33 86 18 60 18 Z" fill="#087FC5" stroke="#205C88" stroke-width="2.2"/>
          <path d="M60 19 C36 19 20 33 20 51 C20 68 37 76 60 76 C83 76 100 68 100 51 C100 33 84 19 60 19 Z" fill="#29B6F6"/>
          <path d="M26 40 C31 27 45 21 60 22 C69 22 77 24 82 28 C59 22 39 30 26 40 Z" fill="#8CDEFF" opacity=".8"/>
          <ellipse cx="34" cy="32" rx="5.5" ry="2.5" transform="rotate(-35 34 32)" fill="#D0F2FF" opacity=".75"/>
          <path d="M60 37 C44 27 26 40 26 56 C26 70 40 77 60 77 C80 77 94 70 94 56 C94 40 76 27 60 37 Z" fill="#D4E8F2"/>
          <path d="M60 37 C45 28 28 40 28 55 C28 67 41 73.5 60 73.5 C79 73.5 92 67 92 55 C92 40 75 28 60 37 Z" fill="#FFFEF9"/>
          <g fill="#FF9BAA">
            <ellipse cx="37" cy="59" rx="7" ry="4" opacity=".32"/>
            <ellipse cx="83" cy="59" rx="7" ry="4" opacity=".32"/>
          </g>
          <g class="pet-eye">
            <ellipse cx="51.5" cy="39" rx="10.2" ry="13" fill="#FFFFFF" stroke="#28516C" stroke-width="1.7"/>
            <ellipse cx="54" cy="41.5" rx="4.5" ry="6.3" fill="#18364C"/>
            <ellipse cx="52.7" cy="39.3" rx="1.9" ry="2.4" fill="#FFFFFF"/>
            <circle cx="55.5" cy="44.5" r="1" fill="#85D9F8"/>
          </g>
          <g class="pet-eye">
            <ellipse cx="68.5" cy="39" rx="10.2" ry="13" fill="#FFFFFF" stroke="#28516C" stroke-width="1.7"/>
            <ellipse cx="66" cy="41.5" rx="4.5" ry="6.3" fill="#18364C"/>
            <ellipse cx="64.7" cy="39.3" rx="1.9" ry="2.4" fill="#FFFFFF"/>
            <circle cx="67.5" cy="44.5" r="1" fill="#85D9F8"/>
          </g>
          <g class="pet-happy-eyes" fill="none" stroke="#25475E" stroke-width="3.2" stroke-linecap="round">
            <path d="M44 42 Q51 33 58 42"/>
            <path d="M62 42 Q69 33 76 42"/>
          </g>
          <g class="pet-sleep-eyes" fill="none" stroke="#42647A" stroke-width="2.8" stroke-linecap="round">
            <path d="M44 40 Q51 45 58 40"/>
            <path d="M62 40 Q69 45 76 40"/>
          </g>
          <circle cx="60" cy="50" r="6.6" fill="#C72D45" stroke="#A82C40" stroke-width="1.2"/>
          <circle cx="59.5" cy="48.5" r="5.5" fill="#F04455"/>
          <ellipse cx="57.7" cy="46.7" rx="2.5" ry="1.8" fill="#FFC5CA"/>
          <g class="pet-mouth pet-mouth-idle" fill="none" stroke="#294B62" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M60 56 V61"/>
            <path d="M43 59 Q60 77 77 59"/>
          </g>
          <g class="pet-mouth pet-mouth-happy">
            <path d="M43 59 Q60 65 77 59 Q74 72 60 72 Q46 72 43 59 Z" fill="#783746" stroke="#51374B" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M51 68 Q60 62 69 68 Q66 72 60 72 Q54 72 51 68 Z" fill="#FF91A1"/>
            <path d="M60 56 V61" stroke="#294B62" stroke-width="1.8" stroke-linecap="round"/>
          </g>
          <g class="pet-mouth pet-mouth-sleep">
            <path d="M60 56 V59" stroke="#42647A" stroke-width="1.8" stroke-linecap="round"/>
            <ellipse cx="60" cy="63" rx="3.8" ry="2.8" fill="#BD8290"/>
          </g>
          <g fill="none" stroke="#35576D" stroke-width="1.7" stroke-linecap="round">
            <path d="M25 49 L38 52"/>
            <path d="M24 55 L37 56"/>
            <path d="M27 62 L39 60"/>
            <path d="M95 49 L82 52"/>
            <path d="M96 55 L83 56"/>
            <path d="M93 62 L81 60"/>
          </g>
          <path d="M34 73 Q60 82 86 73 L85 80 Q60 89 35 80 Z" fill="#C62E43" stroke="#A82C40" stroke-width="1.3" stroke-linejoin="round"/>
          <path d="M35 74 Q60 82 85 74 L84 77 Q60 85 36 77 Z" fill="#F04455"/>
          <path d="M40 76 Q60 82 80 76" fill="none" stroke="#FF8D95" stroke-width="1.5" stroke-linecap="round"/>
          <g class="dora-bell">
            <circle cx="60" cy="83" r="7.5" fill="#D58A24" stroke="#A46B23" stroke-width="1.3"/>
            <circle cx="59.5" cy="81.5" r="6.5" fill="#FFD45C"/>
            <ellipse cx="57.5" cy="78.5" rx="3.2" ry="1.8" fill="#FFF2B1"/>
            <path d="M53.5 82 H66.5" stroke="#B77825" stroke-width="1.7" stroke-linecap="round"/>
            <circle cx="60" cy="85" r="1.7" fill="#875320"/>
            <path d="M60 86 V89" stroke="#875320" stroke-width="1.5" stroke-linecap="round"/>
          </g>
          <g class="copter">
            <ellipse cx="60" cy="19" rx="7" ry="3.2" fill="#C18B32"/>
            <ellipse cx="60" cy="18" rx="6.2" ry="2.6" fill="#FFE08A"/>
            <path d="M60 18 V8" stroke="#AC772B" stroke-width="5" stroke-linecap="round"/>
            <path d="M59 17 V8" stroke="#FFE29A" stroke-width="2" stroke-linecap="round"/>
            <g class="copter-trail">
              <ellipse cx="60" cy="8" rx="27" ry="4.5" fill="#FFE38C" opacity=".22"/>
              <path d="M35 7 Q60 1 85 7" fill="none" stroke="#F6C34E" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>
              <path d="M40 11 Q60 15 80 11" fill="none" stroke="#F6C34E" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
            </g>
            <g class="copter-blades">
              <path d="M60 8 C53 3 40 2 34 5 C30 8 36 11 43 11 Q52 11 60 8 Z" fill="#EAB64B" stroke="#A97729" stroke-width="1.2" stroke-linejoin="round"/>
              <path d="M36 5.8 Q46 4 56 8 Q45 8 36 7.5 Z" fill="#FFF0A9"/>
              <path d="M60 8 C67 3 80 2 86 5 C90 8 84 11 77 11 Q68 11 60 8 Z" fill="#EAB64B" stroke="#A97729" stroke-width="1.2" stroke-linejoin="round"/>
              <path d="M84 5.8 Q74 4 64 8 Q75 8 84 7.5 Z" fill="#FFF0A9"/>
            </g>
            <circle cx="60" cy="8" r="3.3" fill="#B9822E"/>
            <circle cx="59.5" cy="7.2" r="2.4" fill="#FFE69A"/>
          </g>
        </g>
      </g>
    </svg>`
  },
  bully: {
    id: 'bully',
    name: '恶霸犬',
    desc: '一身小肌肉，满心都是你',
    svg: `<svg class="pet-bully pet-v2" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g class="pet-ground">
      <ellipse cx="60" cy="109" rx="43" ry="7" fill="#35445D" opacity=".10"/>
      <ellipse cx="60" cy="109" rx="34" ry="4.5" fill="#35445D" opacity=".13"/>
    </g>
    <g class="pet-body">
      <g class="pet-react" stroke-linecap="round" stroke-linejoin="round">
        <g class="bully-tail">
          <path d="M86 87C98 88 104 83 105 76C106 71 111 70 113 75C117 86 109 98 94 99L86 96Z" fill="#8495AD" stroke="#35445D" stroke-width="2.8"/>
          <path d="M93 94C104 94 111 87 112 80C113 90 106 97 95 97Z" fill="#4B5C74"/>
          <path d="M104 84Q108 81 108 76" fill="none" stroke="#B4C1D1" stroke-width="2.5"/>
        </g>
        <g fill="#8495AD" stroke="#35445D" stroke-width="2.8">
          <path d="M35 72C23 71 13 80 13 92C13 101 19 107 30 107H43L47 88Z"/>
          <path d="M85 72C97 71 107 80 107 92C107 101 101 107 90 107H77L73 88Z"/>
        </g>
        <g fill="#4B5C74">
          <path d="M16 91Q20 101 32 98L40 89L39 105H28Q16 104 16 91Z"/>
          <path d="M104 91Q100 101 88 98L80 89L81 105H92Q104 104 104 91Z"/>
        </g>
        <g fill="#FFF1DF" stroke="#35445D" stroke-width="2.4">
          <path d="M16 98C20 94 30 95 35 99L36 106H23C17 106 14 103 16 98Z"/>
          <path d="M104 98C100 94 90 95 85 99L84 106H97C103 106 106 103 104 98Z"/>
        </g>
        <path d="M32 59C21 64 17 74 20 84C23 94 34 101 44 104Q60 109 76 104C86 101 97 94 100 84C103 74 99 64 88 59Z" fill="#8495AD" stroke="#35445D" stroke-width="2.8"/>
        <path d="M24 78C25 89 33 94 44 95H76C87 94 95 89 96 78L96 88Q88 105 60 106Q32 105 24 88Z" fill="#4B5C74"/>
        <g class="bully-chest">
          <path d="M39 67Q48 72 60 70Q72 72 81 67L78 83Q76 95 66 101Q60 105 54 101Q44 95 42 83Z" fill="#FFF1DF"/>
          <path d="M45 79Q51 85 60 82Q69 85 75 79Q73 89 66 94L60 99L54 94Q47 89 45 79Z" fill="#FFFAF2"/>
          <path d="M47 86Q54 91 60 89Q66 91 73 86" fill="none" stroke="#E6D3BD" stroke-width="1.8"/>
        </g>
        <g stroke="#35445D" stroke-width="2.8">
          <path d="M35 67C24 67 18 76 21 84Q23 90 26 93L24 101C22 108 27 112 36 112H43C51 112 55 108 53 101L50 94Q51 83 47 77" fill="#8495AD"/>
          <path d="M85 67C96 67 102 76 99 84Q97 90 94 93L96 101C98 108 93 112 84 112H77C69 112 65 108 67 101L70 94Q69 83 73 77" fill="#8495AD"/>
        </g>
        <g fill="#4B5C74">
          <path d="M43 81Q50 85 48 94L51 102L45 102Q41 95 43 89Z"/>
          <path d="M77 81Q70 85 72 94L69 102L75 102Q79 95 77 89Z"/>
        </g>
        <g fill="#B4C1D1">
          <path d="M25 81Q25 73 34 72Q39 72 40 76Q31 75 28 84Z"/>
          <path d="M95 81Q95 73 86 72Q81 72 80 76Q89 75 92 84Z"/>
        </g>
        <g fill="none" stroke="#4B5C74" stroke-width="2.2">
          <path d="M27 87Q34 91 40 87"/>
          <path d="M93 87Q86 91 80 87"/>
        </g>
        <g fill="#FFF1DF" stroke="#35445D" stroke-width="2.6">
          <path d="M25 100Q28 96 35 97Q40 94 45 98Q52 98 53 104Q54 112 44 112H34Q20 112 25 100Z"/>
          <path d="M95 100Q92 96 85 97Q80 94 75 98Q68 98 67 104Q66 112 76 112H86Q100 112 95 100Z"/>
        </g>
        <g fill="none" stroke="#C9B5A5" stroke-width="2.1">
          <path d="M33 105Q31 108 33 110M42 105Q40 108 42 110"/>
          <path d="M87 105Q89 108 87 110M78 105Q80 108 78 110"/>
        </g>
        <g class="bully-chain">
          <path d="M25 62Q60 86 95 62L92 72Q60 94 28 72Z" fill="#35445D"/>
          <g fill="none" stroke="#35445D" stroke-width="6.6">
            <ellipse cx="29" cy="68" rx="7" ry="4.3" transform="rotate(32 29 68)"/>
            <ellipse cx="39" cy="73.5" rx="7" ry="4.3" transform="rotate(22 39 73.5)"/>
            <ellipse cx="49.5" cy="77" rx="7" ry="4.3" transform="rotate(12 49.5 77)"/>
            <ellipse cx="60" cy="78.5" rx="7" ry="4.5"/>
            <ellipse cx="70.5" cy="77" rx="7" ry="4.3" transform="rotate(-12 70.5 77)"/>
            <ellipse cx="81" cy="73.5" rx="7" ry="4.3" transform="rotate(-22 81 73.5)"/>
            <ellipse cx="91" cy="68" rx="7" ry="4.3" transform="rotate(-32 91 68)"/>
          </g>
          <g fill="none" stroke="#C5CFDC" stroke-width="3.8">
            <ellipse cx="29" cy="68" rx="7" ry="4.3" transform="rotate(32 29 68)"/>
            <ellipse cx="49.5" cy="77" rx="7" ry="4.3" transform="rotate(12 49.5 77)"/>
            <ellipse cx="70.5" cy="77" rx="7" ry="4.3" transform="rotate(-12 70.5 77)"/>
            <ellipse cx="91" cy="68" rx="7" ry="4.3" transform="rotate(-32 91 68)"/>
          </g>
          <g fill="none" stroke="#35445D" stroke-width="6.2">
            <ellipse cx="39" cy="73.5" rx="7" ry="4.3" transform="rotate(22 39 73.5)"/>
            <ellipse cx="60" cy="78.5" rx="7" ry="4.5"/>
            <ellipse cx="81" cy="73.5" rx="7" ry="4.3" transform="rotate(-22 81 73.5)"/>
          </g>
          <g fill="none" stroke="#E1E7EF" stroke-width="3.8">
            <ellipse cx="39" cy="73.5" rx="7" ry="4.3" transform="rotate(22 39 73.5)"/>
            <ellipse cx="60" cy="78.5" rx="7" ry="4.5"/>
            <ellipse cx="81" cy="73.5" rx="7" ry="4.3" transform="rotate(-22 81 73.5)"/>
          </g>
          <g fill="none" stroke="#C5CFDC" stroke-width="3.8">
            <path d="M32 73Q36 74 36 70"/>
            <path d="M44 79Q47 82 51 81"/>
            <path d="M69 81Q73 82 76 79"/>
            <path d="M84 70Q84 74 88 73"/>
          </g>
          <g fill="none" stroke="#FFFFFF" stroke-width="1.5">
            <path d="M25 63L30 65M36 69L40 70M47 73L51 73.5M57 74.5H63M69 73.5L73 73M80 70L84 69M90 65L95 63"/>
          </g>
        </g>
        <g class="bully-ear">
          <path d="M36 24C32 14 24 8 15 10Q9 11 11 19L15 33Q17 39 24 35Z" fill="#8495AD" stroke="#35445D" stroke-width="3"/>
          <path d="M84 24C88 14 96 8 105 10Q111 11 109 19L105 33Q103 39 96 35Z" fill="#8495AD" stroke="#35445D" stroke-width="3"/>
          <path d="M16 15Q26 16 29 25L20 32Q17 27 16 15Z" fill="#4B5C74"/>
          <path d="M104 15Q94 16 91 25L100 32Q103 27 104 15Z" fill="#4B5C74"/>
          <path d="M18 18Q25 19 26 25L21 28Z" fill="#C98691"/>
          <path d="M102 18Q95 19 94 25L99 28Z" fill="#C98691"/>
          <path d="M14 14Q22 10 29 18" fill="none" stroke="#B4C1D1" stroke-width="2.5"/>
          <path d="M106 14Q98 10 91 18" fill="none" stroke="#B4C1D1" stroke-width="2.5"/>
        </g>
        <path d="M60 13C47 10 34 13 25 21C18 27 16 35 16 43C11 49 12 59 18 65C25 73 37 75 48 74Q60 78 72 74C83 75 95 73 102 65C108 59 109 49 104 43C104 35 102 27 95 21C86 13 73 10 60 13Z" fill="#8495AD" stroke="#35445D" stroke-width="3.2"/>
        <path d="M17 46C16 58 25 66 39 66L49 72Q34 74 23 67Q12 60 17 46Z" fill="#4B5C74"/>
        <path d="M103 46C104 58 95 66 81 66L71 72Q86 74 97 67Q108 60 103 46Z" fill="#4B5C74"/>
        <path d="M25 31C30 19 45 15 55 17Q39 19 32 30Q29 34 25 31Z" fill="#B4C1D1"/>
        <path d="M65 17Q84 15 94 29Q88 25 84 25Q76 19 65 17Z" fill="#B4C1D1"/>
        <path d="M56 15Q60 17 64 15Q61 23 64 30L69 43L60 49L51 43L56 30Q59 23 56 15Z" fill="#B4C1D1"/>
        <path d="M57 19Q60 21 63 19L62 28Q61 35 66 43L60 47L54 43Q59 35 58 28Z" fill="#FFF1DF"/>
        <g fill="none" stroke="#4B5C74" stroke-width="2.2">
          <path d="M48 25Q52 23 55 26"/>
          <path d="M65 26Q68 23 72 25"/>
        </g>
        <g fill="#B4C1D1">
          <path d="M25 34Q30 27 40 28Q45 28 46 32Q37 30 30 35Q26 37 25 34Z"/>
          <path d="M95 34Q90 27 80 28Q75 28 74 32Q83 30 90 35Q94 37 95 34Z"/>
        </g>
        <g class="pet-eye">
          <ellipse cx="37" cy="42.5" rx="10.5" ry="10.8" fill="#35445D"/>
          <ellipse cx="37.5" cy="43" rx="8.2" ry="8.7" fill="#D99A39"/>
          <path d="M30 44Q37 52 45 44Q44 51 37.5 51.5Q31 51 30 44Z" fill="#F6C66B"/>
          <ellipse cx="38.5" cy="41.8" rx="5.9" ry="7.1" fill="#252C3C"/>
          <circle cx="34.8" cy="38.5" r="3.2" fill="#FFFFFF"/>
          <circle cx="41.5" cy="45.5" r="1.55" fill="#FFFFFF"/>
        </g>
        <g class="pet-eye">
          <ellipse cx="83" cy="42.5" rx="10.5" ry="10.8" fill="#35445D"/>
          <ellipse cx="82.5" cy="43" rx="8.2" ry="8.7" fill="#D99A39"/>
          <path d="M75 44Q83 52 90 44Q89 51 82.5 51.5Q76 51 75 44Z" fill="#F6C66B"/>
          <ellipse cx="81.5" cy="41.8" rx="5.9" ry="7.1" fill="#252C3C"/>
          <circle cx="78.2" cy="38.5" r="3.2" fill="#FFFFFF"/>
          <circle cx="84.5" cy="45.5" r="1.55" fill="#FFFFFF"/>
        </g>
        <g fill="#E5A3A7" opacity=".72">
          <ellipse cx="25" cy="54" rx="6" ry="3.3"/>
          <ellipse cx="95" cy="54" rx="6" ry="3.3"/>
        </g>
        <path d="M35 56C34 48 41 44 49 44Q60 40 71 44C79 44 86 48 85 56C88 65 79 72 69 71Q60 76 51 71C41 72 32 65 35 56Z" fill="#FFF1DF" stroke="#4B5C74" stroke-width="2.4"/>
        <path d="M38 59Q40 68 51 68Q60 72 69 68Q80 68 82 59Q84 69 69 70Q60 74 51 70Q36 69 38 59Z" fill="#E9D6C0"/>
        <g class="pet-mouth">
          <path d="M46 58Q53 61 60 57Q67 61 74 58C73 66 67 70 60 70C53 70 47 66 46 58Z" fill="#493748" stroke="#35445D" stroke-width="2.1"/>
          <path d="M53 66Q60 61 67 66Q65 69 60 69Q55 69 53 66Z" fill="#E6939F"/>
          <path d="M60 65V67.5" fill="none" stroke="#B9697B" stroke-width="1.3"/>
          <path d="M47 58L53 59Q53 63 50 65Q48 64 47 58Z" fill="#FFFFFF" stroke="#35445D" stroke-width="1.4"/>
          <path d="M73 58L67 59Q67 63 70 65Q72 64 73 58Z" fill="#FFFFFF" stroke="#35445D" stroke-width="1.4"/>
          <path d="M60 53V57C56 62 48 62 43 57M60 57C64 62 72 62 77 57" fill="none" stroke="#35445D" stroke-width="2.5"/>
        </g>
        <g fill="#B9A494">
          <circle cx="42" cy="53" r="1.15"/>
          <circle cx="46" cy="50.5" r="1.05"/>
          <circle cx="47.5" cy="54.5" r="1"/>
          <circle cx="78" cy="53" r="1.15"/>
          <circle cx="74" cy="50.5" r="1.05"/>
          <circle cx="72.5" cy="54.5" r="1"/>
        </g>
        <path d="M49 46C49 42 54 41 60 41C66 41 71 42 71 46Q71 51 64 54Q60 56 56 54Q49 51 49 46Z" fill="#C98691" stroke="#35445D" stroke-width="2.5"/>
        <path d="M51 47Q54 51 60 51Q66 51 69 47Q68 52 60 54Q52 52 51 47Z" fill="#A75F72"/>
        <path d="M53 47Q56 46 57 49M67 47Q64 46 63 49" fill="none" stroke="#754557" stroke-width="2.2"/>
        <path d="M54 44.5Q59 43 63 44" fill="none" stroke="#F4C2C8" stroke-width="2.2"/>
        <g class="bully-steam" fill="none" stroke="#DCE7F1" stroke-linecap="round">
          <path d="M12 54Q8 55 6 52M13 59Q9 62 6 60" stroke-width="2.5"/>
          <path d="M108 54Q112 55 114 52M107 59Q111 62 114 60" stroke-width="2.5"/>
        </g>
      </g>
    </g>
  </svg>`
  },
  cat: {
    id: 'cat', name: '奶油猫', desc: '软乎乎的奶油猫',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <path d="M86 86 q18 -2 14 -18" fill="none" stroke="#f2c38c" stroke-width="9" stroke-linecap="round"/>
      <rect x="31" y="64" width="58" height="42" rx="21" fill="#f6d4a6"/>
      <ellipse cx="60" cy="83" rx="17" ry="18" fill="#fff4e3"/>
      <ellipse cx="42" cy="103" rx="9" ry="5" fill="#f6d4a6"/>
      <ellipse cx="78" cy="103" rx="9" ry="5" fill="#f6d4a6"/>
      <path d="M28 35 L31 12 L48 27 Z" fill="#f2c38c"/><path d="M31.5 29 L33 18.5 L42 26.5 Z" fill="#f9a8b8"/>
      <path d="M92 35 L89 12 L72 27 Z" fill="#f2c38c"/><path d="M88.5 29 L87 18.5 L78 26.5 Z" fill="#f9a8b8"/>
      <ellipse cx="60" cy="46" rx="34" ry="30" fill="#f6d4a6"/>
      <path d="M52 25 l4 7 M60 22 v8 M68 25 l-4 7" stroke="#df9a56" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      <g class="pet-eye"><ellipse cx="47" cy="46" rx="4.8" ry="6" fill="#3b2412"/><circle cx="45.5" cy="43.8" r="1.6" fill="#fff"/></g>
      <g class="pet-eye"><ellipse cx="73" cy="46" rx="4.8" ry="6" fill="#3b2412"/><circle cx="71.5" cy="43.8" r="1.6" fill="#fff"/></g>
      <path d="M57 53 L63 53 L60 57 Z" fill="#f472b6"/>
      <path class="pet-mouth" d="M60 57 q-4 5 -8 2 M60 57 q4 5 8 2" fill="none" stroke="#7c4a2d" stroke-width="2" stroke-linecap="round"/>
      <path d="M25 49 l10 2 M24 57 l11 -1 M95 49 l-10 2 M96 57 l-11 -1" stroke="#b8865c" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="38" cy="56" rx="5" ry="3" fill="#fb7185" opacity=".33"/><ellipse cx="82" cy="56" rx="5" ry="3" fill="#fb7185" opacity=".33"/>
      <path d="M32 65 q28 10 56 0" stroke="#0ea5e9" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="69" r="3.2" fill="#fbbf24"/>
    </svg>`
  },
  dog: {
    id: 'dog', name: '柴犬', desc: '元气满满的小柴',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <rect x="30" y="65" width="60" height="41" rx="20" fill="#f59e0b"/>
      <ellipse cx="60" cy="84" rx="19" ry="18" fill="#fff7ed"/>
      <ellipse cx="41" cy="103" rx="9" ry="5" fill="#fbbf24"/>
      <ellipse cx="79" cy="103" rx="9" ry="5" fill="#fbbf24"/>
      <path d="M28 38 L31 10 L50 27 Z" fill="#d97706"/><path d="M92 38 L89 10 L70 27 Z" fill="#d97706"/>
      <path d="M32 30 L34 18 L44 27 Z" fill="#fcd34d"/><path d="M88 30 L86 18 L76 27 Z" fill="#fcd34d"/>
      <ellipse cx="60" cy="46" rx="34" ry="29" fill="#fbbf24"/>
      <ellipse cx="60" cy="56" rx="21" ry="15" fill="#fff7ed"/>
      <ellipse cx="47" cy="49" rx="4.5" ry="3" fill="#fff7ed"/><ellipse cx="73" cy="49" rx="4.5" ry="3" fill="#fff7ed"/>
      <g class="pet-eye"><circle cx="47" cy="43" r="4.6" fill="#3b2412"/><circle cx="45.6" cy="41.6" r="1.5" fill="#fff"/></g>
      <g class="pet-eye"><circle cx="73" cy="43" r="4.6" fill="#3b2412"/><circle cx="71.6" cy="41.6" r="1.5" fill="#fff"/></g>
      <ellipse cx="60" cy="51" rx="5.5" ry="4" fill="#3b2412"/>
      <path class="pet-mouth" d="M60 55 v4 M60 59 q-6 5 -11 1 M60 59 q6 5 11 1" fill="none" stroke="#5b3a1f" stroke-width="2" stroke-linecap="round"/>
      <path d="M57 64 q3 6 6 0 v-5 h-6 z" fill="#fb7185"/>
      <ellipse cx="35" cy="55" rx="5" ry="3" fill="#fb7185" opacity=".3"/><ellipse cx="85" cy="55" rx="5" ry="3" fill="#fb7185" opacity=".3"/>
    </svg>`
  },
  dino: {
    id: 'dino', name: '小恐龙', desc: '奶凶奶凶的小恐龙',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <path d="M88 86 q19 0 19 -17 q0 -8 -8 -8" fill="none" stroke="#34d399" stroke-width="11" stroke-linecap="round"/>
      <path d="M28 58 l7 -15 l7 15 Z M43 44 l8 -16 l8 16 Z M60 42 l8 -17 l8 17 Z M78 48 l7 -15 l7 15 Z" fill="#059669"/>
      <ellipse cx="60" cy="78" rx="31" ry="31" fill="#34d399"/>
      <ellipse cx="60" cy="84" rx="19" ry="21" fill="#d1fae5"/>
      <ellipse cx="60" cy="45" rx="32" ry="28" fill="#6ee7b7"/>
      <g class="pet-eye"><circle cx="47" cy="44" r="5" fill="#064e3b"/><circle cx="45.5" cy="42.5" r="1.7" fill="#ecfdf5"/></g>
      <g class="pet-eye"><circle cx="73" cy="44" r="5" fill="#064e3b"/><circle cx="71.5" cy="42.5" r="1.7" fill="#ecfdf5"/></g>
      <circle cx="56" cy="53" r="1.6" fill="#047857"/><circle cx="64" cy="53" r="1.6" fill="#047857"/>
      <path class="pet-mouth" d="M53 58 q7 6 14 0" fill="none" stroke="#047857" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="36" cy="53" r="4" fill="#fb7185" opacity=".3"/><circle cx="84" cy="53" r="4" fill="#fb7185" opacity=".3"/>
      <ellipse cx="43" cy="104" rx="9" ry="5" fill="#10b981"/><ellipse cx="77" cy="104" rx="9" ry="5" fill="#10b981"/>
    </svg>`
  },
  star: {
    id: 'star', name: '星灵', desc: '会发光的小星灵',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="23" ry="5" fill="rgba(2,6,23,.14)"/>
      <path d="M60 12 L72 39 L101 42 L79 62 L86 91 L60 77 L34 91 L41 62 L19 42 L48 39 Z" fill="#8b5cf6" stroke="#8b5cf6" stroke-width="10" stroke-linejoin="round"/>
      <path d="M60 20 L69 42 L93 44 L75 60 L80 82 L60 72 L40 82 L45 60 L27 44 L51 42 Z" fill="#a78bfa"/>
      <g class="pet-eye"><ellipse cx="50" cy="53" rx="4.5" ry="6" fill="#1e1b4b"/><circle cx="48.7" cy="51.2" r="1.6" fill="#fff"/></g>
      <g class="pet-eye"><ellipse cx="70" cy="53" rx="4.5" ry="6" fill="#1e1b4b"/><circle cx="68.7" cy="51.2" r="1.6" fill="#fff"/></g>
      <path class="pet-mouth" d="M55 62 q5 5 10 0" fill="none" stroke="#1e1b4b" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="40" cy="59" r="3.5" fill="#f0abfc" opacity=".65"/><circle cx="80" cy="59" r="3.5" fill="#f0abfc" opacity=".65"/>
      <path d="M97 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" fill="#fde68a"/>
      <circle cx="18" cy="72" r="2.5" fill="#fef3c7"/><circle cx="103" cy="70" r="2" fill="#fef3c7"/>
    </svg>`
  },
  penguin: {
    id: 'penguin', name: '小企鹅', desc: '圆滚滚的小企鹅',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="111" rx="27" ry="5.5" fill="rgba(2,6,23,.16)"/>
      <ellipse cx="46" cy="104" rx="10" ry="5" fill="#f59e0b"/>
      <ellipse cx="74" cy="104" rx="10" ry="5" fill="#f59e0b"/>
      <ellipse cx="60" cy="72" rx="31" ry="37" fill="#1e293b"/>
      <ellipse cx="60" cy="79" rx="20" ry="27" fill="#f8fafc"/>
      <path d="M30 65 q-15 8 -6 24 q6 4 12 -6" fill="#1e293b"/>
      <path d="M90 65 q15 8 6 24 q-6 4 -12 -6" fill="#1e293b"/>
      <ellipse cx="60" cy="44" rx="27" ry="24" fill="#1e293b"/>
      <ellipse cx="60" cy="53" rx="20" ry="17" fill="#f8fafc"/>
      <path d="M60 21 q-6 -9 2 -11 q3 3 0 8 q5 -6 8 0 q1 4 -7 8" fill="#1e293b"/>
      <g class="pet-eye"><circle cx="50" cy="50" r="4.3" fill="#0f172a"/><circle cx="48.8" cy="48.6" r="1.5" fill="#fff"/></g>
      <g class="pet-eye"><circle cx="70" cy="50" r="4.3" fill="#0f172a"/><circle cx="68.8" cy="48.6" r="1.5" fill="#fff"/></g>
      <path d="M54 55 L66 55 L60 63 Z" fill="#f59e0b"/>
      <path class="pet-mouth" d="M60 63 q0 3 0 3" stroke="#b45309" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="42" cy="58" r="3.5" fill="#fb7185" opacity=".35"/><circle cx="78" cy="58" r="3.5" fill="#fb7185" opacity=".35"/>
    </svg>`
  }
};

function loadPetPrefs() {
  try { petEnabled = localStorage.getItem(PET_KEY_ENABLED) !== '0'; } catch { petEnabled = true; }
  try {
    const c = localStorage.getItem(PET_KEY_CHAR);
    if (c && PET_CHARACTERS[c]) petCharacter = c;
    else {
      petCharacter = 'robot';
      if (c) { try { localStorage.removeItem(PET_KEY_CHAR); } catch {} }
    }
  } catch {}
  try {
    const p = JSON.parse(localStorage.getItem(PET_KEY_POS) || 'null');
    if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) petPos = { x: p.x, y: p.y };
  } catch {}
}

function defaultPetPos() {
  return { x: 12, y: Math.max(96, window.innerHeight - 275) };
}

function clampPetPos(x, y) {
  const vw = window.innerWidth || 390;
  const vh = window.innerHeight || 844;
  const w = 80;
  const h = 98;
  return {
    x: Math.round(Math.max(6, Math.min(Math.max(6, vw - w - 6), x))),
    y: Math.round(Math.max(46, Math.min(Math.max(46, vh - h - 8), y)))
  };
}

function savePetPos() {
  try {
    if (petPos) localStorage.setItem(PET_KEY_POS, JSON.stringify(petPos));
  } catch {}
}

function applyPetPosition() {
  const el = $('petWidget');
  if (!el) return;
  if (!petPos) petPos = defaultPetPos();
  petPos = clampPetPos(petPos.x, petPos.y);
  el.style.left = petPos.x + 'px';
  el.style.top = petPos.y + 'px';
  el.classList.toggle('bubble-below', petPos.y < 155);
  el.classList.toggle('bubble-right', petPos.x + 235 > (window.innerWidth || 390));
}

function petStatusInfo() {
  const dev = activeDevice();
  const name = dev ? (dev.name || deviceHost(dev) || '电脑') : '电脑';
  const dot = $('connDot');
  const offline = !!(dot && dot.classList.contains('err'));
  if (offline) return { state: 'offline', emoji: '💤', title: '打盹中', text: name + ' 暂时连不上，我先睡一会儿…' };
  if (sending || currentSessionBusy) return { state: 'busy', emoji: '⚡', title: '处理中', text: name + ' 正在处理任务，我在旁边加油！' };
  const unread = sessions.filter((s) => s && s.unread && s.unread.at).length;
  if (unread > 0) return { state: 'happy', emoji: '✨', title: '有新结果', text: name + ' 有 ' + unread + ' 个新结果待查看，点开看看吧～' };
  return { state: 'idle', emoji: '🌟', title: '在线待命', text: name + ' 在线，随时可以开始新任务。' };
}

function renderPetBubble() {
  const b = $('petBubble');
  if (!b) return;
  const info = petStatusInfo();
  b.innerHTML = `<div class="pet-bubble-title">${info.emoji} ${esc(info.title)}</div>
    <div class="pet-bubble-text">${esc(info.text)}</div>
    <div class="pet-bubble-actions">
      <button type="button" class="pet-action" data-pet-action="usage">Go 额度</button>
      <button type="button" class="pet-action" data-pet-action="refresh">刷新</button>
      <button type="button" class="pet-action" data-pet-action="settings">换宠物</button>
    </div>`;
}

function togglePetBubble(force) {
  const b = $('petBubble');
  if (!b) return;
  const show = force !== undefined ? force : b.classList.contains('hidden');
  clearTimeout(petBubbleTimer);
  if (!show) { b.classList.add('hidden'); return; }
  renderPetBubble();
  b.classList.remove('hidden');
  petBubbleTimer = setTimeout(() => b.classList.add('hidden'), 7500);
}

function updatePetState() {
  const widget = $('petWidget');
  if (!widget) return;
  const info = petStatusInfo();
  widget.classList.remove('is-idle', 'is-busy', 'is-happy', 'is-offline');
  widget.classList.add('is-' + info.state);
  const unread = sessions.filter((s) => s && s.unread && s.unread.at).length;
  const badge = $('petBadge');
  if (badge) {
    badge.textContent = unread > 9 ? '9+' : String(unread);
    badge.classList.toggle('hidden', !unread);
  }
  const b = $('petBubble');
  if (b && !b.classList.contains('hidden')) renderPetBubble();
}

async function refreshFromPet() {
  const inChat = !!(currentSessionId && $('chatView').classList.contains('active'));
  if (inChat) {
    await refreshSession(true);
    toast('已刷新当前会话', 2200);
  } else {
    const ok = await checkConnection();
    if (ok) await loadSessions(true);
    toast(ok ? '已刷新电脑和会话列表' : '连接失败，请检查电脑', 2600);
  }
  updatePetState();
}

function renderPetWidget() {
  const widget = $('petWidget');
  if (!widget) return;
  widget.classList.toggle('hidden', !petEnabled);
  if (!petEnabled) { togglePetBubble(false); return; }
  const pet = PET_CHARACTERS[petCharacter] || PET_CHARACTERS.robot;
  widget.classList.toggle('is-v2', /pet-v2/.test(pet.svg));
  $('petCharacter').innerHTML = pet.svg;
  widget.setAttribute('aria-label', 'ICODE 桌面宠物：' + pet.name);
  applyPetPosition();
  updatePetState();
}

function renderPetGrid() {
  const grid = $('petGrid');
  const toggle = $('btnTogglePet');
  if (toggle) toggle.textContent = petEnabled ? '隐藏' : '显示';
  if (!grid) return;
  grid.innerHTML = Object.values(PET_CHARACTERS).map((p) => `<button class="pet-card${p.id === petCharacter ? ' is-active' : ''}" type="button" data-pet-id="${p.id}" title="${esc(p.name)}" aria-pressed="${p.id === petCharacter ? 'true' : 'false'}"><span class="pet-card-art">${p.svg}</span><span class="pet-card-name">${esc(p.name)}</span></button>`).join('');
}

function setPetEnabled(enabled, opts = {}) {
  petEnabled = !!enabled;
  try { localStorage.setItem(PET_KEY_ENABLED, petEnabled ? '1' : '0'); } catch {}
  renderPetWidget();
  renderPetGrid();
  if (opts.toast) toast(petEnabled ? '桌面宠物已显示' : '桌面宠物已隐藏', 2000);
}

function setPetCharacter(id, opts = {}) {
  if (!PET_CHARACTERS[id]) return;
  petCharacter = id;
  try { localStorage.setItem(PET_KEY_CHAR, petCharacter); } catch {}
  renderPetWidget();
  renderPetGrid();
  if (opts.toast) toast('已切换宠物：' + PET_CHARACTERS[id].name, 2000);
  if (petEnabled) togglePetBubble(true);
}

function bindPetDrag() {
  if (petDragBound) return;
  petDragBound = true;
  const el = $('petWidget');
  if (!el) return;
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest && e.target.closest('.pet-bubble')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const p = clampPetPos((petPos || defaultPetPos()).x, (petPos || defaultPetPos()).y);
    petDragState = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, moved: false };
    try { el.setPointerCapture(e.pointerId); } catch {}
  });
  el.addEventListener('pointermove', (e) => {
    if (!petDragState || e.pointerId !== petDragState.id) return;
    const dx = e.clientX - petDragState.sx;
    const dy = e.clientY - petDragState.sy;
    if (!petDragState.moved && Math.hypot(dx, dy) > 5) {
      petDragState.moved = true;
      togglePetBubble(false);
    }
    if (!petDragState.moved) return;
    e.preventDefault();
    petPos = clampPetPos(petDragState.ox + dx, petDragState.oy + dy);
    el.style.left = petPos.x + 'px';
    el.style.top = petPos.y + 'px';
    el.classList.toggle('bubble-below', petPos.y < 155);
    el.classList.toggle('bubble-right', petPos.x + 235 > (window.innerWidth || 390));
  });
  const end = (e) => {
    if (!petDragState || e.pointerId !== petDragState.id) return;
    const moved = petDragState.moved;
    petDragState = null;
    try { el.releasePointerCapture(e.pointerId); } catch {}
    if (moved) savePetPos();
    else {
      el.classList.remove('is-poked');
      void el.offsetWidth;
      el.classList.add('is-poked');
      setTimeout(() => el.classList.remove('is-poked'), 650);
      updatePetState();
      togglePetBubble();
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

// ---------------- OpenCode Go usage ----------------

const GO_USAGE_WINDOWS = [
  { key: 'rolling', label: '滚动额度', hint: '约 5 小时' },
  { key: 'weekly', label: '每周额度', hint: '每周' },
  { key: 'monthly', label: '每月额度', hint: '每月' }
];

function goUsageTone(percent, limited) {
  if (limited || percent >= 95) return 'danger';
  if (percent >= 75) return 'warn';
  return 'ok';
}

function formatGoReset(value) {
  if (!value) return '重置时间未知';
  const t = new Date(value);
  if (Number.isNaN(t.getTime())) return String(value);
  const now = new Date();
  const diff = t.getTime() - now.getTime();
  let rel = '';
  if (diff <= 0) {
    rel = '即将重置';
  } else {
    const mins = Math.floor(diff / 60000);
    if (mins < 60) rel = Math.max(1, mins) + ' 分钟后重置';
    else if (mins < 1440) rel = Math.floor(mins / 60) + ' 小时 ' + (mins % 60) + ' 分钟后重置';
    else rel = Math.floor(mins / 1440) + ' 天 ' + Math.floor((mins % 1440) / 60) + ' 小时后重置';
  }
  const hm = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
  let dateLabel;
  if (t.toDateString() === now.toDateString()) dateLabel = '今天 ' + hm;
  else if (t.getFullYear() === now.getFullYear()) dateLabel = (t.getMonth() + 1) + '月' + t.getDate() + '日 ' + hm;
  else dateLabel = t.getFullYear() + '/' + (t.getMonth() + 1) + '/' + t.getDate() + ' ' + hm;
  return dateLabel + ' · ' + rel;
}

function renderGoUsage(data) {
  const usage = (data && data.usage) || {};
  const rows = GO_USAGE_WINDOWS.map((w) => {
    const m = usage[w.key] || {};
    const pct = Math.max(0, Math.min(100, Math.round(Number(m.percent) || 0)));
    const limited = !!m.limited;
    const tone = goUsageTone(pct, limited);
    const status = limited ? '已限流' : (pct >= 95 ? '接近上限' : (pct >= 75 ? '注意用量' : '额度充足'));
    const reset = formatGoReset(m.resetsAt);
    return `<div class="go-meter-row tone-${tone}">
      <div class="go-ring" style="--pct:${pct}%"><span class="go-ring-val">${pct}%</span></div>
      <div class="go-meter-info">
        <div class="go-meter-head"><span class="go-meter-name">${esc(w.label)}</span><span class="go-meter-status">${esc(status)}</span></div>
        <div class="go-progress"><i style="width:${pct}%"></i></div>
        <div class="go-meter-reset">${esc(reset)}</div>
      </div>
    </div>`;
  }).join('');
  $('goUsageBody').innerHTML = `<div class="go-meters">${rows}</div>`;
  $('goUsageUpdated').textContent = '更新于 ' + formatClock((data && data.fetchedAt) || Date.now());
}

async function loadGoUsage(force = false) {
  if (goUsageLoading) return;
  goUsageLoading = true;
  const btn = $('btnGoUsageRefresh');
  if (btn) { btn.disabled = true; btn.textContent = force ? '刷新中…' : '读取中…'; }
  if (force || !$('goUsageBody').querySelector('.go-meter-row')) {
    $('goUsageBody').innerHTML = '<div class="go-usage-loading"><span class="spinner"></span><span>正在读取 OpenCode Go 额度…</span></div>';
    $('goUsageUpdated').textContent = '';
  }
  try {
    const data = await apiJson('/api/usage/go' + (force ? '?refresh=1' : ''));
    renderGoUsage(data);
  } catch (e) {
    $('goUsageBody').innerHTML = `<div class="go-usage-empty">
      <div class="go-empty-icon">!</div>
      <div class="go-empty-title">读取额度失败</div>
      <div class="go-empty-sub">${esc(e.message)}</div>
      <button id="btnGoUsageRetry" class="secondary-btn go-retry-btn" type="button">重试</button>
    </div>`;
    $('goUsageUpdated').textContent = '';
    const retry = $('btnGoUsageRetry');
    if (retry) retry.addEventListener('click', () => loadGoUsage(true));
  } finally {
    goUsageLoading = false;
    if (btn) { btn.disabled = false; btn.textContent = '刷新额度'; }
  }
}

function openGoUsage() {
  $('goUsageOverlay').classList.remove('hidden');
  loadGoUsage(false);
}

function closeGoUsage() {
  $('goUsageOverlay').classList.add('hidden');
}

// ---------------- UI bindings ----------------

function openSettings() {
  renderThemeGrid();
  renderPetGrid();
  updateThemeColor();
  $('settingsOverlay').classList.remove('hidden');
  updateDeviceUI();
  updateNotifyStatus();
  if ('Notification' in window && Notification.permission === 'granted') {
    ensurePushSynced().then(() => updateNotifyStatus()).catch(() => {});
  }
}
function closeSettings() { $('settingsOverlay').classList.add('hidden'); }

$('btnConfirmCancel').addEventListener('click', () => settleConfirm(false));
$('btnConfirmOk').addEventListener('click', () => settleConfirm(true));
$('confirmOverlay').addEventListener('click', (e) => {
  if (e.target === $('confirmOverlay')) settleConfirm(false);
});
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest && !e.target.closest('.session-swipe')) closeAllSwipes();
}, true);

$('btnRefresh').addEventListener('click', async () => {
  const ok = await checkConnection();
  if (ok) await loadSessions();
});
$('btnSettings').addEventListener('click', openSettings);
$('btnGoUsage').addEventListener('click', openGoUsage);
$('btnGoUsageSettings').addEventListener('click', openGoUsage);
$('btnCloseGoUsage').addEventListener('click', closeGoUsage);
$('goUsageOverlay').addEventListener('click', (e) => { if (e.target === $('goUsageOverlay')) closeGoUsage(); });
$('btnGoUsageRefresh').addEventListener('click', () => loadGoUsage(true));
$('btnTogglePet').addEventListener('click', () => setPetEnabled(!petEnabled, { toast: true }));
$('petGrid').addEventListener('click', (e) => {
  const card = e.target.closest('[data-pet-id]');
  if (!card) return;
  setPetCharacter(card.dataset.petId, { toast: true });
});
$('petBubble').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-pet-action]');
  if (!btn) return;
  e.stopPropagation();
  const action = btn.dataset.petAction;
  togglePetBubble(false);
  if (action === 'usage') openGoUsage();
  else if (action === 'settings') {
    openSettings();
    setTimeout(() => {
      const el = $('petGrid');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 160);
  } else if (action === 'refresh') refreshFromPet().catch(() => {});
});
$('themeGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-theme-id]');
  if (!btn) return;
  applyTheme(btn.dataset.themeId, { toast: true });
});
$('btnCloseSettings').addEventListener('click', closeSettings);
$('settingsOverlay').addEventListener('click', (e) => { if (e.target === $('settingsOverlay')) closeSettings(); });
$('btnDevices').addEventListener('click', openDeviceSheet);
$('btnCloseDevices').addEventListener('click', closeDeviceSheet);
$('btnManageDevices').addEventListener('click', () => { closeSettings(); openDeviceSheet(); });
$('deviceOverlay').addEventListener('click', (e) => { if (e.target === $('deviceOverlay')) closeDeviceSheet(); });
$('btnAddDevice').addEventListener('click', addDeviceFromLink);
$('deviceList').addEventListener('click', (e) => {
  const edit = e.target.closest('[data-edit]');
  if (edit) {
    e.stopPropagation();
    const d = devices.find((x) => x.id === edit.dataset.edit);
    if (d) openRenameDialog(d);
    return;
  }
  const del = e.target.closest('[data-del]');
  if (del) {
    e.stopPropagation();
    removeDevice(del.dataset.del);
    return;
  }
  const row = e.target.closest('.device-row');
  if (!row) return;
  selectDevice(row.dataset.id);
});
$('btnRenameCancel').addEventListener('click', closeRenameDialog);
$('btnRenameSave').addEventListener('click', saveRename);
$('renameOverlay').addEventListener('click', (e) => { if (e.target === $('renameOverlay')) closeRenameDialog(); });
$('renameInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); saveRename(); }
});
$('btnNewSession').addEventListener('click', openNewSessionSheet);
$('btnChatModel').addEventListener('click', () => openModelPicker('chat'));
$('btnCloseNewSession').addEventListener('click', closeNewSessionSheet);
$('newSessionOverlay').addEventListener('click', (e) => { if (e.target === $('newSessionOverlay')) closeNewSessionSheet(); });
$('btnNewDir').addEventListener('click', openDirPicker);
$('btnNewModel').addEventListener('click', () => openModelPicker('new'));
$('btnCreateSession').addEventListener('click', createSession);
$('newSessionTitle').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); createSession(); }
});
$('btnCloseDirPicker').addEventListener('click', closeDirPicker);
$('btnDirCancel').addEventListener('click', closeDirPicker);
$('dirPickerOverlay').addEventListener('click', (e) => { if (e.target === $('dirPickerOverlay')) closeDirPicker(); });
$('btnDirGo').addEventListener('click', () => loadDirList($('dirPathInput').value.trim()));
$('dirPathInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); loadDirList($('dirPathInput').value.trim()); }
});
$('btnDirUp').addEventListener('click', () => {
  if (dirState && dirState.parent) loadDirList(dirState.parent);
});
$('dirList').addEventListener('click', (e) => {
  const row = e.target.closest('[data-dir-open]');
  if (row) loadDirList(row.dataset.dirOpen);
});
$('dirQuick').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-dir-quick]');
  if (chip) loadDirList(chip.dataset.dirQuick);
});
$('btnDirChoose').addEventListener('click', () => {
  if (!dirState || !dirState.path) return;
  newSessionDir = dirState.path;
  writeSavedDir(newSessionDir);
  updateNewSessionUI();
  closeDirPicker();
  toast('已选择目录：' + newSessionDir, 2400);
});
$('btnCloseModelPicker').addEventListener('click', closeModelPicker);
$('btnModelCancel').addEventListener('click', closeModelPicker);
$('modelPickerOverlay').addEventListener('click', (e) => { if (e.target === $('modelPickerOverlay')) closeModelPicker(); });
$('modelSearchInput').addEventListener('input', (e) => {
  renderModelList(e.target.value, modelPickerTarget === 'new' ? newSessionModel : currentSessionModel);
});
$('modelList').addEventListener('click', (e) => {
  const row = e.target.closest('[data-model-idx]');
  if (!row) return;
  const idx = Number(row.dataset.modelIdx);
  const model = modelsData && Array.isArray(modelsData.models) ? modelsData.models[idx] : null;
  if (!model) return;
  if (modelPickerTarget === 'new') {
    newSessionModel = { id: model.id, providerID: model.providerID, name: model.name || '', providerName: model.providerName || '' };
    writeSavedModel(newSessionModel);
    updateNewSessionUI();
    closeModelPicker();
    toast('已选择模型：' + (model.name || model.id), 2200);
  } else {
    closeModelPicker();
    applySessionModel(model);
  }
});
$('btnBack').addEventListener('click', () => { location.hash = '#/device/' + encodeURIComponent(activeDeviceId); });
$('btnChatRefresh').addEventListener('click', () => refreshSession(true));
$('btnToggleTurns').addEventListener('click', toggleChatTurns);
$('btnSend').addEventListener('click', sendPrompt);
$('btnSubmitForm').addEventListener('click', submitForm);
$('btnCancelForm').addEventListener('click', cancelForm);
$('btnCancelTask').addEventListener('click', cancelCurrentTask);
$('btnAttach').addEventListener('click', () => $('fileInput').click());
$('fileInput').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  e.target.value = '';
  await addAttachmentFiles(files);
});
$('attachTray').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-remove]');
  if (!btn) return;
  attachments = attachments.filter((a) => a.id !== btn.dataset.remove);
  renderAttachments();
});
$('promptInput').addEventListener('paste', (e) => {
  const files = Array.from((e.clipboardData && e.clipboardData.files) || []);
  if (!files.length) return;
  e.preventDefault();
  addAttachmentFiles(files);
});
$('btnResyncPush').addEventListener('click', resyncPush);
$('scopeTabs').addEventListener('click', (e) => {
  const btn = e.target.closest('.scope-tab');
  if (!btn) return;
  setListScope(btn.dataset.scope);
});
$('btnTogglePush').addEventListener('click', togglePush);
$('btnTestPush').addEventListener('click', testPush);
$('promptInput').addEventListener('input', autoGrow);
$('promptInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    sendPrompt();
  }
});
$('searchInput').addEventListener('input', (e) => {
  sessionQuery = e.target.value;
  renderSessions();
});
$('btnSaveToken').addEventListener('click', async () => {
  const t = $('tokenInput').value.trim();
  if (!t) return toast('请输入 Token');
  pendingToken = t;
  localStorage.setItem(LS_OLD_TOKEN, t);
  $('authOverlay').classList.add('hidden');
  await init();
});

window.addEventListener('hashchange', () => {
  clearAttachments();
  route();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') return;
  if (currentSessionId) refreshSession(false);
  else if ($('listView').classList.contains('active')) loadSessions(true);
  refreshAllDeviceBadges();
  if ('Notification' in window && Notification.permission === 'granted' && Date.now() - lastPushSyncAt > 60000) {
    ensurePushSynced().then(() => updateNotifyStatus()).catch(() => {});
  }
});

let swRefreshing = false;
let vvHoldUntil = 0;
let vvHoldRaf = 0;

function isTypingTarget(el) {
  return !!(el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable));
}

function syncVisualViewport() {
  const vv = window.visualViewport;
  const root = document.documentElement;
  const height = Math.max(260, Math.round(vv && vv.height ? vv.height : window.innerHeight));
  const top = Math.max(0, Math.round((vv && vv.offsetTop) || 0));
  root.style.setProperty('--app-height', height + 'px');
  root.style.setProperty('--app-top', top + 'px');
  const app = $('app');
  if (app) {
    app.style.removeProperty('height');
    app.style.removeProperty('transform');
  }
}

function scrollTypingFieldIntoView() {
  const el = document.activeElement;
  if (!isTypingTarget(el)) return;
  const vv = window.visualViewport;
  const vTop = (vv && vv.offsetTop) || 0;
  const vBottom = vTop + ((vv && vv.height) || window.innerHeight);
  let rect;
  try { rect = el.getBoundingClientRect(); } catch { return; }
  if (rect.bottom > vBottom - 10) {
    const container = el.closest('.sheet, .dir-list, .model-list, .message-list');
    if (container && container.scrollHeight > container.clientHeight + 2) {
      container.scrollTop += Math.min(140, rect.bottom - vBottom + 24);
    }
  }
  if (el.id === 'promptInput') {
    const box = $('messageList');
    if (box) box.scrollTop = box.scrollHeight;
  }
}

function vvHoldTick() {
  vvHoldRaf = 0;
  syncVisualViewport();
  if (Date.now() < vvHoldUntil) {
    vvHoldRaf = requestAnimationFrame(vvHoldTick);
  }
}

function holdViewportSync(ms = 900) {
  vvHoldUntil = Math.max(vvHoldUntil, Date.now() + ms);
  if (!vvHoldRaf) vvHoldRaf = requestAnimationFrame(vvHoldTick);
}

function snapTypingField() {
  syncVisualViewport();
  scrollTypingFieldIntoView();
}

document.addEventListener('focusin', (e) => {
  if (!isTypingTarget(e.target)) return;
  document.body.classList.add('kb-open');
  holdViewportSync(1600);
  [50, 180, 360, 620, 950, 1300].forEach((ms) => setTimeout(snapTypingField, ms));
});

document.addEventListener('focusout', () => {
  setTimeout(() => {
    if (!isTypingTarget(document.activeElement)) {
      document.body.classList.remove('kb-open');
      holdViewportSync(650);
    }
  }, 100);
});

if (window.visualViewport) {
  const onVVChange = () => {
    syncVisualViewport();
    if (isTypingTarget(document.activeElement)) {
      holdViewportSync(420);
      requestAnimationFrame(scrollTypingFieldIntoView);
    }
  };
  window.visualViewport.addEventListener('resize', onVVChange);
  window.visualViewport.addEventListener('scroll', onVVChange);
}
window.addEventListener('resize', () => {
  syncVisualViewport();
  if (petEnabled) applyPetPosition();
});
window.addEventListener('orientationchange', () => {
  holdViewportSync(800);
  if (petEnabled) setTimeout(applyPetPosition, 320);
});
syncVisualViewport();
document.addEventListener('gesturestart', (e) => e.preventDefault());

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swRefreshing) return;
    swRefreshing = true;
    location.reload();
  });
  navigator.serviceWorker.addEventListener('message', (event) => {
    const data = event.data || {};
    if (data.type === 'navigate' && data.url) {
      const hashIdx = String(data.url).indexOf('#');
      const newHash = hashIdx >= 0 ? String(data.url).slice(hashIdx) : '#/';
      if (location.hash !== newHash) location.hash = newHash;
      else route();
    } else if (data.type === 'badge-count') {
      applyWindowBadge(Number(data.count) || 0);
    }
  });
}

async function bootstrapPrimaryDevice(tok) {
  const baseUrl = location.origin;
  let existing = devices.find((d) => normBase(d.baseUrl) === baseUrl);
  if (existing && existing.token === tok && existing.id !== 'local') {
    return;
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    let info;
    try {
      const res = await fetch(baseUrl + '/api/ping', { headers: { Authorization: 'Bearer ' + tok }, signal: ctrl.signal });
      if (!res.ok) throw new Error(res.status === 401 ? 'Token 无效' : ('HTTP ' + res.status));
      info = await res.json();
    } finally {
      clearTimeout(timer);
    }
    const oldId = existing && existing.id;
    const dev = {
      id: info.deviceId || oldId || ('local-' + Date.now()),
      name: info.deviceName || (existing && existing.name) || '本机电脑',
      baseUrl,
      token: tok
    };
    if (existing) Object.assign(existing, dev); else devices.push(dev);
    if (!activeDeviceId || !devices.some((d) => d.id === activeDeviceId) || activeDeviceId === oldId) {
      if (!activeDeviceId || activeDeviceId === oldId) activeDeviceId = dev.id;
    }
    saveDevices(); saveActive();
  } catch (e) {
    if (!existing) {
      const dev = { id: 'local-' + Date.now(), name: '本机电脑', baseUrl, token: tok };
      devices.push(dev);
      activeDeviceId = activeDeviceId || dev.id;
      saveDevices(); saveActive();
    }
    console.warn('primary bootstrap ping failed:', e.message);
  }
}

async function init() {
  renderThemeGrid();
  applyTheme(localStorage.getItem(THEME_KEY) || document.documentElement.dataset.theme || 'auto');
  loadPetPrefs();
  bindPetDrag();
  renderPetGrid();
  renderPetWidget();
  $('authOverlay').classList.add('hidden');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then((reg) => { try { reg.update(); } catch {} })
      .catch((e) => console.warn('SW register failed', e));
  }
  loadDevices();
  if (pendingToken) {
    await bootstrapPrimaryDevice(pendingToken);
    localStorage.removeItem(LS_OLD_TOKEN);
    pendingToken = '';
  }
  if (!devices.length) {
    $('authOverlay').classList.remove('hidden');
    return;
  }
  if (!activeDeviceId || !devices.some((d) => d.id === activeDeviceId)) {
    const primary = primaryDevice();
    activeDeviceId = primary ? primary.id : devices[0].id;
    saveActive();
  }
  updateDeviceUI();
  loadPushKey();
  ensurePushSynced().then(() => updateNotifyStatus()).catch(() => {});
  checkConnection();
  route();
  refreshAllDeviceBadges();
}

try {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq && mq.addEventListener) mq.addEventListener('change', updateThemeColor);
} catch {}

init();
