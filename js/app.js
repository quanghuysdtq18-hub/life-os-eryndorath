/* ==========================================================================
   LIFE OS × ARCH-15 — Application Bootstrap & Global Runtime
   Handles Sidebar, Theme, Demo Banner, Focus Timer Daemon & Keyboard Shortcuts
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(name, sz) { return LifeOS.core.icons.svg(name, sz || 16); }

  function applyTheme(theme) {
    var t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#090B10' : '#F8FAFC');
    var btn = document.getElementById('btnThemeToggle');
    if (btn) btn.innerHTML = ic(t === 'dark' ? 'sun' : 'moon', 17);
  }

  function applySidebarCollapsed(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', Boolean(collapsed));
    var btn = document.getElementById('btnCollapseSidebar');
    if (btn) btn.innerHTML = ic(collapsed ? 'chevronRight' : 'chevronLeft', 15);
  }

  function syncDemoBanner() {
    var s = LifeOS.core.store.getState();
    document.body.classList.toggle('is-demo-mode', Boolean(s.isDemoMode));
  }

  function renderSidebar() {
    var s = LifeOS.core.store.getState();
    var reg = LifeOS.core.registry;
    var u = LifeOS.core.utils;
    var nav = document.getElementById('sidebarNav');
    if (!nav) return;

    var alerts = LifeOS.core.alerts.evaluate();
    var critCount = alerts.filter(function (a) { return a.severity === 'critical'; }).length;
    var openTasks = s.tasks.filter(function (t) { return t.status !== 'completed'; }).length;
    var collapsedGroups = s.settings.collapsedGroups || [];
    var dueVocab = s.english.vocabCards.filter(function (c) { return !c.nextReviewDate || c.nextReviewDate <= u.todayStr(); }).length;

    var html = '';
    reg.GROUPS.forEach(function (g) {
      var mods = reg.MODULES.filter(function (m) {
        return m.group === g.id && reg.isEnabled(m.id);
      });
      if (!mods.length) return;
      var isCol = collapsedGroups.indexOf(g.id) !== -1;
      html += '<div class="nav-group' + (isCol ? ' is-collapsed' : '') + '" data-group-id="' + g.id + '">' +
        '<button type="button" class="nav-group-header" data-toggle-group="' + g.id + '">' +
          '<span>' + u.esc(g.label) + '</span>' +
          '<span class="nav-group-chevron">' + ic('chevronDown', 12) + '</span>' +
        '</button>' +
        '<div class="nav-group-items">' +
        mods.map(function (m) {
          var badge = '';
          if (m.route === 'dashboard' && critCount > 0) {
            badge = '<span class="nav-item-badge is-danger">' + critCount + '</span>';
          } else if (m.route === 'tasks' && openTasks > 0) {
            badge = '<span class="nav-item-badge">' + openTasks + '</span>';
          } else if (m.route === 'english' && dueVocab > 0) {
            badge = '<span class="nav-item-badge is-warning">' + dueVocab + '</span>';
          } else if (m.route === 'audit' && alerts.length > 0) {
            badge = '<span class="nav-item-badge ' + (critCount > 0 ? 'is-danger' : 'is-warning') + '">' + alerts.length + '</span>';
          } else if (m.route === 'english' && s.english.hskUnlocked) {
            badge = '<span class="nav-item-badge is-success">HSK</span>';
          }
          var activeCls = LifeOS.runtime.activeRoute === m.route ? ' is-active' : '';
          return '<a href="#/' + m.route + '" class="nav-item' + activeCls + '" data-nav-route="' + m.route + '" data-tooltip="' + u.esc(m.title) + '">' +
            '<span class="nav-item-icon">' + ic(m.icon, 16) + '</span>' +
            '<span class="nav-item-label">' + u.esc(m.shortTitle) + '</span>' +
            badge +
          '</a>';
        }).join('') +
        '</div></div>';
    });
    nav.innerHTML = html;

    nav.querySelectorAll('[data-toggle-group]').forEach(function (btn) {
      btn.onclick = function () {
        var gid = btn.getAttribute('data-toggle-group');
        LifeOS.core.store.mutate(function (st) {
          var list = st.settings.collapsedGroups || [];
          var idx = list.indexOf(gid);
          if (idx >= 0) list.splice(idx, 1);
          else list.push(gid);
          st.settings.collapsedGroups = list;
        }, { silent: true });
        btn.parentElement.classList.toggle('is-collapsed');
      };
    });

    // Sidebar Footer status card
    var footer = document.getElementById('sidebarFooter');
    if (footer) {
      var dayInfo = u.getDayNumber(s.profile.startDate, u.todayStr());
      var unlocked = LifeOS.core.store.isPremackUnlocked();
      footer.innerHTML = '<div class="sidebar-status-card">' +
        '<div class="sidebar-status-main">' +
          '<span class="sidebar-status-label">' + u.esc(s.profile.handle) + ' · ' + u.esc(dayInfo.label) + '</span>' +
          '<span class="sidebar-status-value ' + (unlocked ? 'text-success' : 'text-warning') + '">' +
            (unlocked ? 'PREMACK UNLOCKED' : 'PREMACK LOCKED') +
          '</span>' +
        '</div>' +
        '<span style="color:' + (unlocked ? 'var(--success)' : 'var(--warning)') + '">' + ic(unlocked ? 'unlock' : 'lock', 16) + '</span>' +
      '</div>';
    }
  }

  // Global Focus Timer Engine (survives route navigation)
  function formatMiniLabel(t) {
    if (t.category === 'english') return 'EN';
    if (t.category === 'fitness') return 'FIT';
    if (t.category === 'reading') return 'READ';
    if (t.category === 'video_17c') return '17c';
    return 'DEEP';
  }

  function updateMiniTimerUI() {
    var t = LifeOS.runtime.timer;
    var pill = document.getElementById('miniTimerPill');
    var txt = document.getElementById('miniTimerText');
    var lbl = document.getElementById('miniTimerLabel');
    if (!pill) return;
    var visible = t.running || t.paused;
    pill.classList.toggle('is-visible', visible);
    if (txt) txt.textContent = LifeOS.core.utils.formatTimerSec(t.remainingSec);
    if (lbl) lbl.textContent = formatMiniLabel(t);

    // Also update main timer display if user is currently on #/time
    var big = document.getElementById('focusTimerDigits');
    if (big) big.textContent = LifeOS.core.utils.formatTimerSec(t.remainingSec);
    var ringEl = document.getElementById('focusTimerRing');
    if (ringEl && LifeOS.core.charts) {
      var pct = t.durationSec > 0 ? ((t.durationSec - t.remainingSec) / t.durationSec) * 100 : 0;
      LifeOS.core.charts.renderProgressRing(ringEl, pct, { size: 170, stroke: 8, label: LifeOS.core.utils.formatTimerSec(t.remainingSec), fontSize: 22, color: t.running ? '#06B6D4' : '#3B82F6' });
    }
  }

  function stopTimerInterval() {
    var t = LifeOS.runtime.timer;
    if (t.intervalId) {
      clearInterval(t.intervalId);
      t.intervalId = null;
    }
  }

  function startTimer() {
    var t = LifeOS.runtime.timer;
    if (t.running) return;
    if (t.remainingSec <= 0) t.remainingSec = t.durationSec;
    t.running = true;
    t.paused = false;
    t.startedAtMs = t.startedAtMs || Date.now();
    t.endAtMs = Date.now() + t.remainingSec * 1000;
    stopTimerInterval();
    t.intervalId = setInterval(function () {
      var left = Math.max(0, Math.round((t.endAtMs - Date.now()) / 1000));
      t.remainingSec = left;
      updateMiniTimerUI();
      if (left <= 0) {
        completeTimer(true);
      }
    }, 500);
    updateMiniTimerUI();
  }

  function pauseTimer() {
    var t = LifeOS.runtime.timer;
    if (!t.running) return;
    t.running = false;
    t.paused = true;
    stopTimerInterval();
    updateMiniTimerUI();
  }

  function resetTimer() {
    var t = LifeOS.runtime.timer;
    stopTimerInterval();
    t.running = false;
    t.paused = false;
    t.startedAtMs = null;
    t.endAtMs = null;
    t.remainingSec = t.durationSec;
    updateMiniTimerUI();
  }

  function completeTimer(isFullPreset) {
    var t = LifeOS.runtime.timer;
    var u = LifeOS.core.utils;
    stopTimerInterval();
    var elapsedSec = isFullPreset ? t.durationSec : Math.max(60, t.durationSec - t.remainingSec);
    var mins = Math.max(1, Math.round(elapsedSec / 60));
    var endStr = u.currentTimeStr();
    var startDateObj = new Date(Date.now() - elapsedSec * 1000);
    var startStr = u.pad2(startDateObj.getHours()) + ':' + u.pad2(startDateObj.getMinutes());

    t.running = false;
    t.paused = false;
    t.startedAtMs = null;
    t.endAtMs = null;
    t.remainingSec = t.durationSec;
    updateMiniTimerUI();

    var res = LifeOS.core.store.recordFocusCompletion({
      durationMin: mins,
      startTime: startStr,
      endTime: endStr,
      category: t.category,
      linkedModule: t.linkedModule,
      label: t.label
    });

    if (res.unlockedPremack) {
      LifeOS.ui.toast('Hoàn thành ' + mins + 'p — Đã mở khóa Premack!', 'H6 đã được tick hoàn thành, timeLogs & English session đã đồng bộ.', 'success', 6000);
    } else {
      LifeOS.ui.toast('Đã ghi nhận phiên tập trung', t.label + ' (' + mins + ' phút) đã lưu vào Time Logs.', 'success', 5000);
    }
    LifeOS.core.router.refresh();
  }

  function setTimerPreset(presetKey, label, minutes, category, linkedModule) {
    stopTimerInterval();
    var t = LifeOS.runtime.timer;
    t.presetKey = presetKey;
    t.label = label;
    t.category = category;
    t.linkedModule = linkedModule || 'm15';
    t.durationSec = Math.round(minutes * 60);
    t.remainingSec = t.durationSec;
    t.running = false;
    t.paused = false;
    t.startedAtMs = null;
    t.endAtMs = null;
    updateMiniTimerUI();
  }

  LifeOS.timer = {
    start: startTimer,
    pause: pauseTimer,
    reset: resetTimer,
    completeNow: function () { completeTimer(true); },
    logElapsed: function () { completeTimer(false); },
    setPreset: setTimerPreset,
    updateUI: updateMiniTimerUI
  };

  function toggleMobileDrawer(open) {
    var shouldOpen = typeof open === 'boolean' ? open : !document.body.classList.contains('sidebar-mobile-open');
    document.body.classList.toggle('sidebar-mobile-open', shouldOpen);
    var bd = document.getElementById('drawerBackdrop');
    if (bd) bd.classList.toggle('is-open', shouldOpen);
  }

  function mountStaticIcons() {
    document.getElementById('demoBannerIcon').innerHTML = ic('alertTriangle', 15);
    document.getElementById('btnMobileMenu').innerHTML = ic('menu', 18);
    document.getElementById('cmdkIconSlot').innerHTML = ic('search', 14);
    document.getElementById('qaIconSlot').innerHTML = ic('plus', 14);
    document.getElementById('ckIconSlot').innerHTML = ic('sparkles', 14);
    document.querySelectorAll('[data-mnav-icon]').forEach(function (el) {
      el.innerHTML = ic(el.getAttribute('data-mnav-icon'), el.parentElement.classList.contains('mobile-nav-fab-circle') ? 22 : 19);
    });
  }

  function bindGlobalEvents() {
    document.getElementById('btnBrandHome').onclick = function () { LifeOS.core.router.navigate('dashboard'); };
    document.getElementById('btnCollapseSidebar').onclick = function () {
      var next = !LifeOS.core.store.getState().settings.sidebarCollapsed;
      LifeOS.core.store.mutate(function (s) { s.settings.sidebarCollapsed = next; }, { silent: true });
      applySidebarCollapsed(next);
    };
    document.getElementById('btnMobileMenu').onclick = function () { toggleMobileDrawer(); };
    document.getElementById('btnMobileAllModules').onclick = function () { toggleMobileDrawer(true); };
    document.getElementById('drawerBackdrop').onclick = function () { toggleMobileDrawer(false); };
    document.getElementById('btnCmdk').onclick = function () { LifeOS.ui.openCommandPalette(); };
    document.getElementById('btnQuickAdd').onclick = function () { LifeOS.ui.openQuickAdd('task'); };
    document.getElementById('btnEveningCheckin').onclick = function () { LifeOS.ui.openCheckinWizard(); };
    document.getElementById('btnMobileFab').onclick = function () { LifeOS.ui.openCheckinWizard(); };
    document.getElementById('miniTimerPill').onclick = function () { LifeOS.core.router.navigate('time'); };

    document.getElementById('btnThemeToggle').onclick = function () {
      var cur = LifeOS.core.store.getState().settings.theme;
      var next = cur === 'light' ? 'dark' : 'light';
      LifeOS.core.store.mutate(function (s) { s.settings.theme = next; }, { silent: true });
      applyTheme(next);
      LifeOS.ui.toast('Đã chuyển giao diện', next === 'dark' ? 'Dark Mode (mặc định)' : 'Light Mode', 'info', 2200);
    };

    document.getElementById('btnExitDemoGlobal').onclick = function () {
      LifeOS.ui.confirmDialog({
        title: 'Thoát & Xóa Demo Mode',
        message: 'Hệ thống sẽ xóa toàn bộ dữ liệu mô phỏng và khôi phục chính xác bản dữ liệu thật của bạn.',
        confirmText: 'Thoát & Khôi phục',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        LifeOS.core.store.exitAndClearDemoMode();
        syncDemoBanner();
        renderSidebar();
        LifeOS.core.router.refresh();
        LifeOS.ui.toast('Đã thoát Demo Mode', 'Dữ liệu thật đã được khôi phục nguyên vẹn.', 'success');
      });
    };

    // Keyboard shortcuts: Ctrl/Cmd+K, Alt+N, Alt+E, Escape
    window.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        LifeOS.ui.openCommandPalette();
      } else if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        LifeOS.ui.openQuickAdd('task');
      } else if (e.altKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        LifeOS.ui.openCheckinWizard();
      } else if (e.key === 'Escape') {
        LifeOS.ui.closeCommandPalette();
        LifeOS.ui.closeModal();
        toggleMobileDrawer(false);
      }
    });

    // React to store changes
    LifeOS.core.store.subscribe(function () {
      syncDemoBanner();
      renderSidebar();
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* offline/preview safe */ });
    }
  }

  function boot() {
    var state = LifeOS.core.store.load();
    mountStaticIcons();
    applyTheme(state.settings.theme);
    applySidebarCollapsed(state.settings.sidebarCollapsed);
    syncDemoBanner();
    bindGlobalEvents();
    LifeOS.core.router.start();
    if (LifeOS.core.sync && LifeOS.core.sync.initAutoSyncListener) {
      LifeOS.core.sync.initAutoSyncListener();
    }
    renderSidebar();
    updateMiniTimerUI();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.LifeOS);
