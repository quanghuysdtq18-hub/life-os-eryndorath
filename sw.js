/* ==========================================================================
   LIFE OS × ARCH-15 — Offline Service Worker (PWA Mode)
   Registered only on HTTP/HTTPS origins; skipped safely on file://
   ========================================================================== */
var CACHE_NAME = 'life-os-eryndorath-v4-0-2';
var ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './css/responsive.css',
  './js/core/namespace.js',
  './js/core/icons.js',
  './js/core/utils.js',
  './js/core/blueprint.js',
  './js/core/store.js',
  './js/core/sync.js',
  './js/core/alerts.js',
  './js/core/charts.js',
  './js/core/audit-exporter.js',
  './js/core/registry.js',
  './js/core/router.js',
  './js/core/ui.js',
  './js/modules/m01-dashboard.js',
  './js/modules/m02-profile.js',
  './js/modules/m03-goals.js',
  './js/modules/m04-tasks.js',
  './js/modules/m05-health.js',
  './js/modules/m06-fitness.js',
  './js/modules/m07-appearance.js',
  './js/modules/m08-finance.js',
  './js/modules/m09-skills.js',
  './js/modules/m10-education.js',
  './js/modules/m11-programming.js',
  './js/modules/m12-english.js',
  './js/modules/m13-mindset.js',
  './js/modules/m14-habits.js',
  './js/modules/m15-time.js',
  './js/modules/m16-calendar.js',
  './js/modules/m17-knowledge.js',
  './js/modules/m18-analytics.js',
  './js/modules/m19-audit.js',
  './js/modules/m20-settings.js',
  './js/app.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k !== CACHE_NAME ? caches.delete(k) : Promise.resolve();
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, clone); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
