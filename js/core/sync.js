/* ==========================================================================
   LIFE OS × ARCH-15 — Cloud Sync Engine (GitHub Private Gist)
   Stores token ONLY in localStorage under a separate key (never in JSON export
   or public repo). Uses secret gist (public: false) for single-user sync.
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  var SYNC_KEY = 'LIFE_OS_V4_SYNC_CONFIG';
  var GIST_FILENAME = 'life-os-eryndorath-state.json';
  var API_BASE = 'https://api.github.com';
  var autoSyncTimer = null;
  var isSyncing = false;
  var suppressNextAutoPush = false;

  function loadConfig() {
    try {
      var raw = localStorage.getItem(SYNC_KEY);
      if (!raw) return { token: '', gistId: '', autoSync: false, lastSyncAt: null, lastStatus: '' };
      var parsed = JSON.parse(raw);
      return {
        token: String(parsed.token || '').trim(),
        gistId: String(parsed.gistId || '').trim(),
        autoSync: Boolean(parsed.autoSync),
        lastSyncAt: parsed.lastSyncAt || null,
        lastStatus: parsed.lastStatus || ''
      };
    } catch (e) {
      return { token: '', gistId: '', autoSync: false, lastSyncAt: null, lastStatus: '' };
    }
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(SYNC_KEY, JSON.stringify({
        token: String(cfg.token || '').trim(),
        gistId: String(cfg.gistId || '').trim(),
        autoSync: Boolean(cfg.autoSync),
        lastSyncAt: cfg.lastSyncAt || null,
        lastStatus: cfg.lastStatus || ''
      }));
      return true;
    } catch (e) {
      console.error('[LifeOS.sync] saveConfig error:', e);
      return false;
    }
  }

  function clearConfig() {
    try { localStorage.removeItem(SYNC_KEY); } catch (e) { /* ignore */ }
  }

  function isConfigured(cfg) {
    var c = cfg || loadConfig();
    return Boolean(c.token && c.gistId);
  }

  function apiHeaders(token) {
    return {
      'Accept': 'application/vnd.github+json',
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    };
  }

  function createSecretGist(token) {
    var t = String(token || '').trim();
    if (!t) return Promise.reject(new Error('Chưa nhập GitHub Personal Access Token (quyền gist).'));
    var stateJson = LifeOS.core.store.exportJSON();
    var body = {
      description: 'LIFE OS x ARCH-15 (eryndorath) — Private Sync Backup',
      public: false,
      files: {}
    };
    body.files[GIST_FILENAME] = { content: stateJson };

    return fetch(API_BASE + '/gists', {
      method: 'POST',
      headers: apiHeaders(t),
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.json().catch(function () { return {}; }).then(function (j) {
          throw new Error(j.message || ('HTTP ' + res.status));
        });
      }
      return res.json();
    }).then(function (data) {
      var now = new Date().toISOString();
      var cfg = loadConfig();
      cfg.token = t;
      cfg.gistId = data.id;
      cfg.lastSyncAt = now;
      cfg.lastStatus = 'Đã tạo Gist bí mật & đẩy dữ liệu lên';
      saveConfig(cfg);
      return { gistId: data.id, lastSyncAt: now };
    });
  }

  function pushNow(opts) {
    var cfg = loadConfig();
    if (!cfg.token || !cfg.gistId) {
      return Promise.reject(new Error('Chưa cấu hình Token hoặc Gist ID.'));
    }
    if (isSyncing) return Promise.resolve({ skipped: true });
    isSyncing = true;

    var state = LifeOS.core.store.getState();
    var body = {
      files: {}
    };
    body.files[GIST_FILENAME] = { content: JSON.stringify(state, null, 2) };

    return fetch(API_BASE + '/gists/' + encodeURIComponent(cfg.gistId), {
      method: 'PATCH',
      headers: apiHeaders(cfg.token),
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) {
        return res.json().catch(function () { return {}; }).then(function (j) {
          throw new Error(j.message || ('HTTP ' + res.status));
        });
      }
      return res.json();
    }).then(function () {
      var now = new Date().toISOString();
      var fresh = loadConfig();
      fresh.lastSyncAt = now;
      fresh.lastStatus = (opts && opts.auto ? 'Auto-sync đẩy thành công' : 'Push thành công');
      saveConfig(fresh);
      return { ok: true, lastSyncAt: now };
    }).catch(function (err) {
      var fresh = loadConfig();
      fresh.lastStatus = 'Lỗi Push: ' + err.message;
      saveConfig(fresh);
      throw err;
    }).finally(function () {
      isSyncing = false;
    });
  }

  function pullNow() {
    var cfg = loadConfig();
    if (!cfg.token || !cfg.gistId) {
      return Promise.reject(new Error('Chưa cấu hình Token hoặc Gist ID.'));
    }
    if (isSyncing) return Promise.resolve({ skipped: true });
    isSyncing = true;

    return fetch(API_BASE + '/gists/' + encodeURIComponent(cfg.gistId), {
      method: 'GET',
      headers: {
        'Accept': 'application/vnd.github+json',
        'Authorization': 'Bearer ' + cfg.token
      },
      cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) {
        return res.json().catch(function () { return {}; }).then(function (j) {
          throw new Error(j.message || ('HTTP ' + res.status));
        });
      }
      return res.json();
    }).then(function (data) {
      var file = data.files && data.files[GIST_FILENAME];
      if (!file || !file.content) {
        throw new Error('Không tìm thấy tệp ' + GIST_FILENAME + ' trong Gist.');
      }
      var check = LifeOS.core.store.validateImportJSON(file.content);
      if (!check.ok) {
        throw new Error('Dữ liệu trên Gist không hợp lệ: ' + check.error);
      }
      suppressNextAutoPush = true;
      LifeOS.core.store.commitImportJSON(check.data);
      var now = new Date().toISOString();
      var fresh = loadConfig();
      fresh.lastSyncAt = now;
      fresh.lastStatus = 'Pull thành công';
      saveConfig(fresh);
      return { ok: true, lastSyncAt: now, preview: check.preview };
    }).catch(function (err) {
      var fresh = loadConfig();
      fresh.lastStatus = 'Lỗi Pull: ' + err.message;
      saveConfig(fresh);
      throw err;
    }).finally(function () {
      isSyncing = false;
    });
  }

  function scheduleAutoPush() {
    if (suppressNextAutoPush) {
      suppressNextAutoPush = false;
      return;
    }
    var cfg = loadConfig();
    if (!cfg.autoSync || !isConfigured(cfg)) return;
    if (LifeOS.core.store.getState().isDemoMode) return; // Never push demo data to cloud!
    clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(function () {
      pushNow({ auto: true }).catch(function (err) {
        if (LifeOS.ui && LifeOS.ui.toast) {
          LifeOS.ui.toast('Auto-sync thất bại', err.message, 'warning', 4000);
        }
      });
    }, 2500);
  }

  function initAutoSyncListener() {
    if (!LifeOS.core.store || !LifeOS.core.store.subscribe) return;
    LifeOS.core.store.subscribe(function (evt) {
      if (evt === 'change' || evt === 'imported' || evt === 'reset' || evt === 'restored') {
        scheduleAutoPush();
      }
    });
  }

  LifeOS.core.sync = {
    GIST_FILENAME: GIST_FILENAME,
    loadConfig: loadConfig,
    saveConfig: saveConfig,
    clearConfig: clearConfig,
    isConfigured: isConfigured,
    createSecretGist: createSecretGist,
    pushNow: pushNow,
    pullNow: pullNow,
    initAutoSyncListener: initAutoSyncListener
  };
})(window.LifeOS);
