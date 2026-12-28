/* ==========================================================================
   LIFE OS × ARCH-15 — Global Namespace Bootstrap
   Zero-build Classic Script Architecture (CORS-free on file:// & PWA)
   ========================================================================== */
(function (global) {
  'use strict';

  var existing = global.LifeOS || {};
  global.LifeOS = {
    version: '4.0.0',
    owner: 'eryndorath',
    officialDay1: '2026-12-29',
    timezone: 'Asia/Ho_Chi_Minh',
    core: existing.core || {},
    modules: existing.modules || {},
    ui: existing.ui || {},
    state: existing.state || null,
    runtime: {
      activeRoute: 'dashboard',
      timer: {
        running: false,
        paused: false,
        presetKey: 'english50',
        label: '50p Tiếng Anh (Premack Key)',
        category: 'english',
        linkedModule: 'm12',
        durationSec: 50 * 60,
        remainingSec: 50 * 60,
        startedAtMs: null,
        endAtMs: null,
        intervalId: null,
        autoSyncPremack: true
      }
    }
  };
})(window);
