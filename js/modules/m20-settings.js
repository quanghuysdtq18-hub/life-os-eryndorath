/* ==========================================================================
   LIFE OS × ARCH-15 — M20: Settings, Module Manager, Backup/Restore & Demo Mode
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var reg = LifeOS.core.registry;
    var bytes = LifeOS.core.store.getStorageUsageBytes();
    var kb = (bytes / 1024).toFixed(1);
    var hasSnap = LifeOS.core.store.hasPreImportSnapshot();
    var syncCfg = LifeOS.core.sync ? LifeOS.core.sync.loadConfig() : { token: '', gistId: '', autoSync: false, lastSyncAt: null, lastStatus: '' };
    var syncReady = Boolean(syncCfg.token && syncCfg.gistId);

    var html = LifeOS.ui.pageHeader({
      title: 'Settings & Data Control',
      badges: '<span class="badge badge-mono">v' + s.schemaVersion + '</span><span class="badge badge-mono">localStorage: ' + kb + ' KB</span>' +
        (s.isDemoMode ? '<span class="badge badge-danger">DEMO MODE</span>' : '<span class="badge badge-success">PRODUCTION</span>'),
      subtitle: 'Quản lý giao diện, bật/tắt từng phân hệ, sao lưu/khôi phục JSON có xem trước, xuất CSV và chế độ Demo cách ly.'
    });

    html += '<div class="grid-12">' +
      // Cloud Sync (GitHub Private Gist)
      '<div class="card col-12 stack-md">' +
        '<div class="card-header"><span class="card-title">' + ic('refresh', 14) + ' Đồng bộ đám mây (GitHub Private Gist)</span>' +
          '<span class="badge ' + (syncReady ? 'badge-success' : 'badge-warning') + '">' + (syncReady ? 'ĐÃ KẾT NỐI' : 'CHƯA CẤU HÌNH') + '</span></div>' +
        '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">GitHub Token (chỉ cần quyền <code>gist</code>)</label>' +
            '<input type="password" class="input mono" id="syncToken" placeholder="ghp_xxxxxxxxxxxx" value="' + u.esc(syncCfg.token) + '" autocomplete="off"/></div>' +
          '<div class="form-group"><label class="form-label">Gist ID (bí mật)</label>' +
            '<input type="text" class="input mono" id="syncGistId" placeholder="Để trống nếu bấm Tạo Gist mới" value="' + u.esc(syncCfg.gistId) + '" autocomplete="off"/></div>' +
        '</div>' +
        '<div class="row-between" style="flex-wrap:wrap;gap:10px;">' +
          '<label class="checkbox-row"><input type="checkbox" id="syncAutoChk"' + (syncCfg.autoSync ? ' checked' : '') + '/><span>Tự động Push lên Gist sau 2.5s mỗi khi có thay đổi (tắt khi đang Demo Mode)</span></label>' +
          '<span class="fs-xs text-muted mono">' + (syncCfg.lastSyncAt ? ('Lần cuối: ' + new Date(syncCfg.lastSyncAt).toLocaleString('vi-VN')) : 'Chưa đồng bộ lần nào') + (syncCfg.lastStatus ? (' · ' + u.esc(syncCfg.lastStatus)) : '') + '</span>' +
        '</div>' +
        '<div class="row-wrap">' +
          '<button class="btn btn-primary" id="btnSyncSave">' + ic('check', 14) + ' Lưu cấu hình</button>' +
          '<button class="btn" id="btnSyncCreateGist">' + ic('plus', 14) + ' Tạo Gist bí mật mới</button>' +
          '<button class="btn" id="btnSyncPull"' + (syncReady ? '' : ' disabled') + '>' + ic('download', 14) + ' Pull (Kéo về máy này)</button>' +
          '<button class="btn" id="btnSyncPush"' + (syncReady ? '' : ' disabled') + '>' + ic('upload', 14) + ' Push (Đẩy lên cloud)</button>' +
          (syncReady ? '<button class="btn btn-danger" id="btnSyncClear">' + ic('trash', 14) + ' Ngắt kết nối</button>' : '') +
        '</div>' +
        '<div class="domain-disclaimer">' + ic('info', 14) +
          '<span><strong>Bảo mật:</strong> Token chỉ lưu cục bộ trong <code>localStorage</code> của từng thiết bị, <strong>không</strong> xuất vào file JSON backup và <strong>không</strong> đẩy lên repo Public. Mỗi máy (Laptop &amp; Điện thoại) chỉ cần dán cùng <strong>Token + Gist ID</strong> một lần duy nhất.</span></div>' +
      '</div>' +

      // Appearance & Behavior
      '<div class="card col-5 stack-md">' +
        '<div class="card-header"><span class="card-title">' + ic('settings', 14) + ' Giao diện & Cấu hình</span></div>' +
        '<div class="row-between"><span class="fs-sm">Chế độ màu</span><div class="tabs">' +
          '<button class="tab-btn' + (s.settings.theme === 'dark' ? ' is-active' : '') + '" data-set-theme="dark">' + ic('moon', 13) + ' Dark</button>' +
          '<button class="tab-btn' + (s.settings.theme === 'light' ? ' is-active' : '') + '" data-set-theme="light">' + ic('sun', 13) + ' Light</button>' +
        '</div></div>' +
        '<div class="row-between"><span class="fs-sm">Chế độ lịch 24h mặc định</span><div class="tabs">' +
          '<button class="tab-btn' + (s.settings.scheduleMode === 'schoolDay' ? ' is-active' : '') + '" data-set-sch="schoolDay">Đi học</button>' +
          '<button class="tab-btn' + (s.settings.scheduleMode === 'freeDay' ? ' is-active' : '') + '" data-set-sch="freeDay">Ngày nghỉ</button>' +
        '</div></div>' +
        '<div class="row-between"><span class="fs-sm">Quy tắc chia thu nhập 17c (%)</span><span class="mono fs-xs">50 / 15 / 15 / 20</span></div>' +
        '<div class="domain-disclaimer">' + ic('info', 14) +
          '<span><strong>Giới hạn lưu trữ trung thực:</strong> Toàn bộ dữ liệu được lưu cục bộ tại <code>localStorage</code> trên trình duyệt này (chưa có cloud sync tự động). Khuyến nghị bấm <strong>Export JSON</strong> mỗi Chủ nhật sau Weekly Audit.</span></div>' +
      '</div>' +

      // Backup / Restore / CSV
      '<div class="card col-7 stack-md">' +
        '<div class="card-header"><span class="card-title">' + ic('database', 14) + ' Sao lưu, Khôi phục & Xuất CSV</span></div>' +
        '<div class="row-wrap">' +
          '<button class="btn btn-primary" id="btnExportJson">' + ic('download', 14) + ' Export JSON Backup</button>' +
          '<label class="btn" style="cursor:pointer;">' + ic('upload', 14) + ' Import JSON (có Preview)<input type="file" id="inpImportJson" accept=".json,application/json" style="display:none;"/></label>' +
          (hasSnap ? '<button class="btn" id="btnRollbackSnap">' + ic('rotateCcw', 14) + ' Khôi phục bản trước Import</button>' : '') +
        '</div>' +
        '<div class="card card-compact card-elevated">' +
          '<div class="card-title mb-2">Xuất bảng dữ liệu CSV (UTF-8 BOM cho Excel)</div>' +
          '<div class="row-wrap">' +
            '<button class="btn btn-sm" data-csv="finance">Giao dịch Tài chính (' + s.finance.transactions.length + ')</button>' +
            '<button class="btn btn-sm" data-csv="health">Nhật ký Sức khỏe (' + s.healthLogs.length + ')</button>' +
            '<button class="btn btn-sm" data-csv="habits">Nhật ký Thói quen (' + s.habitLogs.length + ')</button>' +
            '<button class="btn btn-sm" data-csv="vocab">Từ vựng SRS (' + s.english.vocabCards.length + ')</button>' +
            '<button class="btn btn-sm" data-csv="debug">AI Debug Logs (' + s.programming.debugLogs.length + ')</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // Demo Mode & Reset
      '<div class="card col-12">' +
        '<div class="card-header"><span class="card-title">' + ic('alertTriangle', 14) + ' Demo Mode & Reset Hệ thống (Cách ly an toàn)</span></div>' +
        '<div class="grid-2">' +
          '<div class="card card-compact card-elevated stack-sm">' +
            '<strong>Chế độ Demo (Khảo sát tính năng)</strong>' +
            '<p class="fs-xs text-secondary">Nạp 7 ngày dữ liệu mô phỏng để xem thử biểu đồ, cảnh báo đỏ và Weekly Audit. Dữ liệu thật của bạn được sao lưu cách ly ở khóa riêng.</p>' +
            '<div class="row">' +
              (s.isDemoMode
                ? '<button class="btn btn-danger-solid" id="btnExitDemoSet">Exit &amp; Clear Demo Data</button>'
                : '<button class="btn" id="btnLoadDemo">' + ic('flask', 14) + ' Load Demo Data</button>') +
            '</div>' +
          '</div>' +
          '<div class="card card-compact" style="border-color:var(--danger-border);background:var(--danger-soft);">' +
            '<strong class="text-danger">Reset về Blueprint gốc (2 lớp xác nhận)</strong>' +
            '<p class="fs-xs text-secondary mt-1">Xóa toàn bộ log thực thi Lớp B và khôi phục kế hoạch Blueprint Lớp A của eryndorath về trạng thái ban đầu (Day 1 = 29/12/2026).</p>' +
            '<button class="btn btn-danger mt-2" id="btnResetBlueprint">' + ic('trash', 14) + ' Reset to Blueprint</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // Module Toggle Manager
      '<div class="card col-12">' +
        '<div class="card-header"><span class="card-title">' + ic('grid', 14) + ' Module Toggle Manager (Bật/tắt 20 phân hệ)</span>' +
          '<button class="btn btn-sm" id="btnEnableAllMods">Bật tất cả</button></div>' +
        '<div class="grid-3">' + reg.MODULES.map(function (m) {
          var enabled = reg.isEnabled(m.id);
          var isLocked = m.id === 'm20';
          return '<div class="row-between" style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-input);">' +
            '<div style="min-width:0;"><div class="row" style="gap:6px;">' + ic(m.icon, 14) + '<strong class="fs-xs">' + u.esc(m.title) + '</strong></div>' +
            '<div class="fs-xs text-muted mono">' + u.esc(m.id + ' · ' + m.cluster) + '</div></div>' +
            '<label class="switch"><input type="checkbox" data-mod-toggle="' + m.id + '"' + (enabled ? ' checked' : '') + (isLocked ? ' disabled' : '') + '/><span class="switch-slider"></span></label>' +
          '</div>';
        }).join('') + '</div>' +
      '</div>' +
    '</div>';

    container.innerHTML = html;
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    var s = LifeOS.core.store.getState();

    // Cloud Sync handlers
    var btnSyncSave = document.getElementById('btnSyncSave');
    if (btnSyncSave && LifeOS.core.sync) {
      btnSyncSave.onclick = function () {
        var cur = LifeOS.core.sync.loadConfig();
        cur.token = document.getElementById('syncToken').value.trim();
        cur.gistId = document.getElementById('syncGistId').value.trim();
        cur.autoSync = document.getElementById('syncAutoChk').checked;
        LifeOS.core.sync.saveConfig(cur);
        LifeOS.ui.toast('Đã lưu cấu hình Cloud Sync', cur.gistId ? ('Gist ID: ' + cur.gistId.slice(0, 10) + '...') : 'Hãy bấm "Tạo Gist bí mật mới" nếu chưa có Gist ID.', 'success');
        LifeOS.core.router.refresh();
      };
    }
    var btnSyncCreate = document.getElementById('btnSyncCreateGist');
    if (btnSyncCreate && LifeOS.core.sync) {
      btnSyncCreate.onclick = function () {
        var token = document.getElementById('syncToken').value.trim();
        if (!token) { LifeOS.ui.toast('Thiếu Token', 'Nhập GitHub Personal Access Token (quyền gist) trước.', 'warning'); return; }
        btnSyncCreate.disabled = true;
        LifeOS.core.sync.createSecretGist(token).then(function (res) {
          LifeOS.ui.toast('Đã tạo Gist bí mật!', 'Gist ID: ' + res.gistId + ' — hãy copy ID này dán sang thiết bị kia.', 'success', 7000);
          LifeOS.core.router.refresh();
        }).catch(function (err) {
          btnSyncCreate.disabled = false;
          LifeOS.ui.toast('Tạo Gist thất bại', err.message, 'danger', 6000);
        });
      };
    }
    var btnSyncPull = document.getElementById('btnSyncPull');
    if (btnSyncPull && LifeOS.core.sync) {
      btnSyncPull.onclick = function () {
        LifeOS.ui.confirmDialog({
          title: 'Pull dữ liệu từ Cloud',
          message: 'Dữ liệu trên máy này sẽ được thay bằng bản mới nhất trên GitHub Private Gist (hệ thống tự tạo preImportSnapshot trước khi ghi đè).',
          confirmText: 'Pull ngay'
        }).then(function (ok) {
          if (!ok) return;
          btnSyncPull.disabled = true;
          LifeOS.core.sync.pullNow().then(function () {
            LifeOS.ui.toast('Pull thành công!', 'Đã đồng bộ dữ liệu mới nhất từ Gist.', 'success');
            LifeOS.core.router.refresh();
          }).catch(function (err) {
            btnSyncPull.disabled = false;
            LifeOS.ui.toast('Pull thất bại', err.message, 'danger', 6000);
          });
        });
      };
    }
    var btnSyncPush = document.getElementById('btnSyncPush');
    if (btnSyncPush && LifeOS.core.sync) {
      btnSyncPush.onclick = function () {
        if (LifeOS.core.store.getState().isDemoMode) {
          LifeOS.ui.toast('Đang bật Demo Mode', 'Hãy thoát Demo Mode trước khi Push lên dữ liệu thật trên Gist.', 'warning');
          return;
        }
        btnSyncPush.disabled = true;
        LifeOS.core.sync.pushNow({ auto: false }).then(function () {
          LifeOS.ui.toast('Push thành công!', 'Đã lưu bản mới nhất lên GitHub Private Gist.', 'success');
          LifeOS.core.router.refresh();
        }).catch(function (err) {
          btnSyncPush.disabled = false;
          LifeOS.ui.toast('Push thất bại', err.message, 'danger', 6000);
        });
      };
    }
    var btnSyncClear = document.getElementById('btnSyncClear');
    if (btnSyncClear && LifeOS.core.sync) {
      btnSyncClear.onclick = function () {
        LifeOS.ui.confirmDialog({ title: 'Ngắt kết nối Cloud Sync', message: 'Xóa Token & Gist ID khỏi thiết bị này? (Dữ liệu trên Gist vẫn giữ nguyên.)', danger: true }).then(function (ok) {
          if (!ok) return;
          LifeOS.core.sync.clearConfig();
          LifeOS.core.router.refresh();
        });
      };
    }

    container.querySelectorAll('[data-set-theme]').forEach(function (b) {
      b.onclick = function () {
        var t = b.getAttribute('data-set-theme');
        LifeOS.core.store.mutate(function (st) { st.settings.theme = t; }, { silent: true });
        document.documentElement.setAttribute('data-theme', t);
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', t === 'dark' ? '#090B10' : '#F8FAFC');
        LifeOS.core.router.refresh();
      };
    });
    container.querySelectorAll('[data-set-sch]').forEach(function (b) {
      b.onclick = function () {
        var mode = b.getAttribute('data-set-sch');
        LifeOS.core.store.mutate(function (st) { st.settings.scheduleMode = mode; });
        LifeOS.core.router.refresh();
      };
    });

    document.getElementById('btnExportJson').onclick = function () {
      var json = LifeOS.core.store.exportJSON();
      var fname = 'LIFE_OS_BACKUP_' + s.profile.handle + '_' + u.todayStr() + '.json';
      u.downloadFile(fname, json, 'application/json;charset=utf-8');
      LifeOS.ui.toast('Đã xuất JSON Backup', fname, 'success');
    };

    document.getElementById('inpImportJson').onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var check = LifeOS.core.store.validateImportJSON(String(reader.result || ''));
        if (!check.ok) {
          LifeOS.ui.toast('Import JSON thất bại', check.error, 'danger', 6000);
          return;
        }
        var pv = check.preview;
        LifeOS.ui.openModal({
          title: 'Xem trước bản Backup JSON', icon: 'upload', size: 'sm',
          body: '<div class="stack-sm fs-sm">' +
            '<div><strong>Chủ sở hữu:</strong> ' + u.esc(pv.owner) + ' · Schema v' + u.esc(pv.schemaVersion) + '</div>' +
            '<div><strong>Chế độ:</strong> ' + (pv.isDemoMode ? '<span class="badge badge-danger">Demo</span>' : '<span class="badge badge-success">Production</span>') + '</div>' +
            '<div class="card card-compact card-elevated mono fs-xs">' +
              'Tasks: ' + pv.counts.tasks + ' · Health: ' + pv.counts.healthLogs + '<br/>' +
              'Transactions: ' + pv.counts.transactions + ' · HabitLogs: ' + pv.counts.habitLogs + '<br/>' +
              'Vocab: ' + pv.counts.vocabCards + ' · Debug: ' + pv.counts.debugLogs + ' · Zettel: ' + pv.counts.notes +
            '</div>' +
            '<p class="fs-xs text-muted">Hệ thống sẽ tự động tạo <code>preImportSnapshot</code> trước khi ghi đè.</p></div>',
          footer: '<button class="btn" id="impC">Hủy</button><button class="btn btn-primary" id="impOk">Xác nhận ghi đè</button>',
          onMount: function () {
            document.getElementById('impC').onclick = LifeOS.ui.closeModal;
            document.getElementById('impOk').onclick = function () {
              LifeOS.core.store.commitImportJSON(check.data);
              LifeOS.ui.closeModal();
              LifeOS.ui.toast('Import thành công!', 'Đã khôi phục dữ liệu từ file JSON.', 'success');
              LifeOS.core.router.refresh();
            };
          }
        });
      };
      reader.readAsText(file);
      e.target.value = '';
    };

    var rb = document.getElementById('btnRollbackSnap');
    if (rb) rb.onclick = function () {
      LifeOS.ui.confirmDialog({ title: 'Khôi phục bản trước Import', message: 'Quay lại trạng thái ngay trước lần Import / Reset gần nhất?', confirmText: 'Khôi phục' }).then(function (ok) {
        if (!ok) return;
        var done = LifeOS.core.store.restorePreImportSnapshot();
        LifeOS.ui.toast(done ? 'Đã khôi phục snapshot' : 'Không có snapshot', '', done ? 'success' : 'warning');
        LifeOS.core.router.refresh();
      });
    };

    container.querySelectorAll('[data-csv]').forEach(function (b) {
      b.onclick = function () {
        var kind = b.getAttribute('data-csv');
        var cur = LifeOS.core.store.getState();
        var csv = '', fname = 'LIFE_OS_' + kind + '_' + u.todayStr() + '.csv';
        if (kind === 'finance') csv = u.toCSV(['Date','Type','Source','Category','Amount','Allocated','Note'], cur.finance.transactions.map(function (t) { return [t.date, t.type, t.sourceType, t.category, t.amount, t.allocated, t.note]; }));
        else if (kind === 'health') csv = u.toCSV(['Date','SleepStart','SleepEnd','DurationH','CaffeineAfter14','Meals','SkippedBreakfast','WaterL','Energy'], cur.healthLogs.map(function (h) { return [h.date, h.sleepStart, h.sleepEnd, h.durationHours, h.caffeineAfter14, h.mealsCount, h.skippedBreakfast, h.waterLiters, h.wakeEnergy]; }));
        else if (kind === 'habits') csv = u.toCSV(['Date','HabitID','Status'], cur.habitLogs.map(function (h) { return [h.date, h.habitId, h.status]; }));
        else if (kind === 'vocab') csv = u.toCSV(['Word','IPA','Meaning','Box','NextReview'], cur.english.vocabCards.map(function (v) { return [v.word, v.ipa, v.meaning, v.box, v.nextReviewDate]; }));
        else if (kind === 'debug') csv = u.toCSV(['Date','Tool','FixMethod','Symptom','RootCause','Lesson'], cur.programming.debugLogs.map(function (d) { return [d.date, d.tool, d.fixMethod, d.symptom, d.rootCause, d.lessonLearned]; }));
        u.downloadFile(fname, csv, 'text/csv;charset=utf-8');
        LifeOS.ui.toast('Đã xuất CSV', fname, 'success');
      };
    });

    var loadDemo = document.getElementById('btnLoadDemo');
    if (loadDemo) loadDemo.onclick = function () {
      LifeOS.ui.confirmDialog({
        title: 'Bật Chế độ Demo',
        message: 'Dữ liệu thật của bạn sẽ được sao lưu cách ly an toàn. Hệ thống sẽ hiển thị dải banner đỏ [DEMO MODE] và nạp 7 ngày dữ liệu mô phỏng.',
        confirmText: 'Load Demo Data'
      }).then(function (ok) {
        if (!ok) return;
        LifeOS.core.store.enableDemoMode();
        LifeOS.ui.toast('Đã bật [DEMO MODE]', 'Bấm "Exit & Clear Demo Data" trên banner đỏ bất kỳ lúc nào để về dữ liệu thật.', 'warning', 5000);
        LifeOS.core.router.refresh();
      });
    };

    var exitDemo = document.getElementById('btnExitDemoSet');
    if (exitDemo) exitDemo.onclick = function () {
      LifeOS.core.store.exitAndClearDemoMode();
      LifeOS.ui.toast('Đã thoát Demo Mode', 'Dữ liệu thật đã được khôi phục nguyên vẹn.', 'success');
      LifeOS.core.router.refresh();
    };

    document.getElementById('btnResetBlueprint').onclick = function () {
      LifeOS.ui.confirmDialog({
        title: 'Reset về Blueprint gốc',
        message: 'Mọi log thực thi Lớp B (giao dịch, thói quen, giấc ngủ, từ vựng, debug log, ghi chú...) sẽ bị xóa về 0. Một bản preImportSnapshot sẽ được giữ lại phòng khi cần khôi phục.',
        requireText: 'RESET',
        confirmText: 'Xác nhận Reset',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        LifeOS.core.store.resetToBlueprint();
        LifeOS.ui.toast('Đã Reset về Blueprint', 'Hệ thống sạch 100%, sẵn sàng cho Ngày 1 (29/12/2026).', 'success');
        LifeOS.core.router.refresh();
      });
    };

    container.querySelectorAll('[data-mod-toggle]').forEach(function (chk) {
      chk.onchange = function () {
        var mid = chk.getAttribute('data-mod-toggle');
        LifeOS.core.store.mutate(function (st) {
          var list = st.settings.enabledModules || [];
          var idx = list.indexOf(mid);
          if (chk.checked && idx === -1) list.push(mid);
          if (!chk.checked && idx >= 0 && mid !== 'm20') list.splice(idx, 1);
          st.settings.enabledModules = list;
        });
        LifeOS.ui.toast(chk.checked ? 'Đã bật phân hệ ' + mid : 'Đã tắt phân hệ ' + mid, 'Sidebar đã cập nhật ngay.', 'info', 2000);
      };
    });

    document.getElementById('btnEnableAllMods').onclick = function () {
      LifeOS.core.store.mutate(function (st) { st.settings.enabledModules = LifeOS.core.blueprint.ALL_MODULE_IDS.slice(); });
      LifeOS.core.router.refresh();
    };
  }

  LifeOS.modules.m20 = { render: render, afterRender: afterRender };
})(window.LifeOS);
