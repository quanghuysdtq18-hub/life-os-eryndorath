/* ==========================================================================
   LIFE OS × ARCH-15 — Hash Router (#/dashboard ... #/settings)
   Supports route params (#/knowledge?note=ZK-001) & Module Guard
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  var currentParams = {};

  function parseHash() {
    var raw = (window.location.hash || '#/dashboard').replace(/^#\/?/, '');
    var qIdx = raw.indexOf('?');
    var route = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    var params = {};
    if (qIdx >= 0) {
      raw.slice(qIdx + 1).split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
      });
    }
    route = (route || 'dashboard').toLowerCase().trim();
    return { route: route, params: params };
  }

  function navigate(route, params) {
    var hash = '#/' + route;
    if (params && Object.keys(params).length > 0) {
      var qs = Object.keys(params).map(function (k) {
        return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
      }).join('&');
      hash += '?' + qs;
    }
    if (window.location.hash === hash) {
      renderCurrent();
    } else {
      window.location.hash = hash;
    }
    document.body.classList.remove('sidebar-mobile-open');
    var bd = document.getElementById('drawerBackdrop');
    if (bd) bd.classList.remove('is-open');
  }

  function renderCurrent() {
    var parsed = parseHash();
    var reg = LifeOS.core.registry;
    var meta = reg.MODULES.find(function (m) { return m.route === parsed.route; }) || reg.MODULES[0];
    currentParams = parsed.params;
    LifeOS.runtime.activeRoute = meta.route;

    var container = document.getElementById('pageRoot');
    if (!container) return;

    // Update topbar & title
    var grpEl = document.getElementById('topbarGroupLabel');
    var titleEl = document.getElementById('topbarPageTitle');
    if (grpEl) grpEl.textContent = reg.getGroup(meta.group).label;
    if (titleEl) titleEl.textContent = meta.title;
    document.title = meta.title + ' — LIFE OS × ARCH-15';

    // Update active navigation states
    document.querySelectorAll('[data-nav-route]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-nav-route') === meta.route);
    });

    // Module Guard
    if (!reg.isEnabled(meta.id)) {
      var u = LifeOS.core.utils;
      container.innerHTML = '<div class="empty-state" style="margin-top:32px;">' +
        '<div class="empty-state-icon">' + LifeOS.core.icons.svg('lock', 20) + '</div>' +
        '<div class="empty-state-title">Phân hệ "' + u.esc(meta.title) + '" đang bị tắt</div>' +
        '<div class="empty-state-desc">Bạn đã tắt mô-đun này trong Settings → Module Toggle Manager. Bật lại để tiếp tục sử dụng mà không mất dữ liệu.</div>' +
        '<div class="row mt-2">' +
          '<button class="btn btn-primary" id="btnReenableMod">Bật lại phân hệ này</button>' +
          '<button class="btn" id="btnGoHomeMod">Về Dashboard</button>' +
        '</div></div>';
      document.getElementById('btnReenableMod').onclick = function () {
        LifeOS.core.store.mutate(function (s) {
          if (s.settings.enabledModules.indexOf(meta.id) === -1) {
            s.settings.enabledModules.push(meta.id);
          }
        });
        renderCurrent();
      };
      document.getElementById('btnGoHomeMod').onclick = function () { navigate('dashboard'); };
      return;
    }

    var mod = LifeOS.modules[meta.id];
    if (!mod || typeof mod.render !== 'function') {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-title">Không tìm thấy mô-đun: ' + LifeOS.core.utils.esc(meta.id) + '</div></div>';
      return;
    }

    try {
      mod.render(container, currentParams);
      if (typeof mod.afterRender === 'function') {
        mod.afterRender(container, currentParams);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      console.error('[LifeOS.router] Render error in ' + meta.id + ':', err);
      container.innerHTML = '<div class="alert-item is-critical"><div class="alert-item-body">' +
        '<div class="alert-item-icon">' + LifeOS.core.icons.svg('alertTriangle', 18) + '</div>' +
        '<div><div class="alert-item-title">Lỗi hiển thị phân hệ ' + LifeOS.core.utils.esc(meta.title) + '</div>' +
        '<div class="alert-item-detail mono">' + LifeOS.core.utils.esc(err && err.message ? err.message : String(err)) + '</div></div></div></div>';
    }
  }

  function start() {
    window.addEventListener('hashchange', renderCurrent);
    if (!window.location.hash) {
      window.location.hash = '#/dashboard';
    }
    renderCurrent();
  }

  LifeOS.core.router = {
    start: start,
    navigate: navigate,
    refresh: renderCurrent,
    getParams: function () { return currentParams; },
    parseHash: parseHash
  };
})(window.LifeOS);
