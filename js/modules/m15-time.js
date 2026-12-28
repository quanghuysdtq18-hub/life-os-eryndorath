/* ==========================================================================
   LIFE OS × ARCH-15 — M15: Real Focus Timer & Time Analytics
   Auto-Syncs English 50p -> timeLogs + english.studySessions + H6 + Premack
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  var PRESETS = [
    { key: 'english50', label: '50p Tiếng Anh (Premack Key)', min: 50, cat: 'english', mod: 'm12' },
    { key: 'deep90',    label: '90p Deep Work Web/AI',        min: 90, cat: 'deep_work', mod: 'm11' },
    { key: 'video45',   label: '45p Quay/Dựng Video 17c',     min: 45, cat: 'video_17c', mod: 'm11' },
    { key: 'fit40',     label: '40p Calisthenics tại nhà',    min: 40, cat: 'fitness', mod: 'm06' },
    { key: 'read20',    label: '20p Đọc sách Khắc kỷ',        min: 20, cat: 'reading', mod: 'm13' },
    { key: 'uni60',     label: '60p Ôn thi HK1 ĐH Thủy Lợi',  min: 60, cat: 'study_uni', mod: 'm10' }
  ];

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var t = LifeOS.runtime.timer;
    var weekDates = u.getLastNDates(7);
    var logs7 = s.timeLogs.filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var totalMin7 = u.sum(logs7.map(function (l) { return l.durationMin; }));
    var enMin7 = u.sum(logs7.filter(function (l) { return l.category === 'english'; }).map(function (l) { return l.durationMin; }));
    var deepMin7 = u.sum(logs7.filter(function (l) { return l.category === 'deep_work' || l.category === 'programming'; }).map(function (l) { return l.durationMin; }));
    var tkMin7 = u.sum(s.mindset.tiktokLogs.filter(function (l) { return weekDates.indexOf(l.date) !== -1; }).map(function (l) { return l.minutes; }));

    var html = LifeOS.ui.pageHeader({
      title: 'Focus Timer & Time Analytics',
      badges: '<span class="badge badge-cyan badge-mono">Chạy nền liên tục xuyên suốt 20 trang</span>',
      subtitle: 'Hoàn thành 50p Tiếng Anh tự động ghi vào Time Logs, English Study Sessions, tick H6 & mở khóa Premack.',
      actions: '<button class="btn" id="btnManualTime">' + ic('plus', 14) + ' Ghi log thủ công</button>'
    });

    html += '<div class="grid-12 mb-4">' +
      '<div class="card col-7">' +
        '<div class="card-header"><span class="card-title">' + ic('timer', 14) + ' Đồng hồ Tập trung</span><span class="badge badge-primary">' + u.esc(t.label) + '</span></div>' +
        '<div class="timer-face">' +
          '<div id="focusTimerRing"></div>' +
          '<div class="row-wrap mt-2" style="justify-content:center;gap:8px;">' +
            (t.running
              ? '<button class="btn btn-lg" id="tmPause">' + ic('pause', 16) + ' Tạm dừng</button>'
              : '<button class="btn btn-primary btn-lg" id="tmStart">' + ic('play', 16) + (t.paused ? ' Tiếp tục' : ' Bắt đầu') + '</button>') +
            '<button class="btn btn-lg" id="tmReset">' + ic('rotateCcw', 16) + ' Đặt lại</button>' +
            '<button class="btn btn-success btn-lg" id="tmFinish">' + ic('check', 16) + ' Hoàn thành &amp; Sync</button>' +
          '</div>' +
          '<div class="fs-xs text-muted mt-1">Khi đồng hồ chạy, bạn có thể chuyển sang bất kỳ phân hệ nào — Mini Timer luôn hiển thị trên Topbar.</div>' +
        '</div>' +
      '</div>' +

      '<div class="card col-5">' +
        '<div class="card-header"><span class="card-title">' + ic('zap', 14) + ' Chế độ Preset</span></div>' +
        '<div class="stack-sm mb-3">' + PRESETS.map(function (p) {
          var active = t.presetKey === p.key;
          return '<button type="button" class="btn ' + (active ? 'btn-primary' : '') + '" style="justify-content:space-between;height:38px;" data-tm-preset="' + p.key + '">' +
            '<span>' + u.esc(p.label) + '</span><span class="mono fs-xs">' + p.min + 'p</span></button>';
        }).join('') + '</div>' +
        '<div class="row" style="gap:8px;">' +
          '<input type="number" class="input input-sm mono" id="tmCustomMin" min="1" max="240" placeholder="Số phút tùy chỉnh"/>' +
          '<button class="btn btn-sm" id="btnSetCustomTm">Đặt</button>' +
        '</div>' +
      '</div>' +
    '</div>';

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">Tổng tập trung (7d)</div><div class="kpi-value">' + u.formatMinutes(totalMin7) + '</div><div class="kpi-sub">' + logs7.length + ' phiên đã ghi</div></div>' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Tiếng Anh (7d)</div><div class="kpi-value">' + u.formatMinutes(enMin7) + '</div><div class="kpi-sub">Chuẩn 350p/tuần</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Deep Work Web/AI (7d)</div><div class="kpi-value">' + u.formatMinutes(deepMin7) + '</div><div class="kpi-sub">Sản phẩm 17c & Code</div></div>' +
      '<div class="kpi-card ' + (tkMin7 > 210 ? 'accent-red' : 'accent-cyan') + '"><div class="kpi-label">Rò rỉ TikTok (7d)</div><div class="kpi-value">' + u.formatMinutes(tkMin7) + '</div><div class="kpi-sub">Trần 210p/tuần (30p/ngày)</div></div>' +
    '</div>';

    html += '<div class="grid-12">' +
      '<div class="card col-5"><div class="card-header"><span class="card-title">Phân bổ thời gian tập trung (7d)</span></div><div class="chart-box" id="tmDonutChart"></div></div>' +
      '<div class="card col-7"><div class="card-header"><span class="card-title">Lịch sử phiên tập trung (' + s.timeLogs.length + ')</span></div>' +
        (s.timeLogs.length
          ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Ngày</th><th>Nhóm</th><th>Nội dung</th><th class="num">Thời lượng</th><th class="num">Xóa</th></tr></thead><tbody>' +
            s.timeLogs.slice().reverse().slice(0, 30).map(function (l) {
              return '<tr><td data-label="Ngày" class="mono fs-xs">' + u.formatDateVN(l.date) + '</td>' +
                '<td data-label="Nhóm"><span class="badge">' + u.esc(l.category) + '</span></td>' +
                '<td data-label="Nội dung" class="fs-xs">' + u.esc(l.note) + '</td>' +
                '<td data-label="Phút" class="num">' + l.durationMin + 'p</td>' +
                '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-tl="' + l.id + '">' + ic('trash', 12) + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
          : LifeOS.ui.emptyState('timer', 'Chưa có phiên tập trung nào', 'Chọn preset 50p Tiếng Anh và nhấn Bắt đầu để đồng hồ đo thời gian thật.')) +
      '</div></div>';

    container.innerHTML = html;
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    LifeOS.timer.updateUI();

    var weekDates = u.getLastNDates(7);
    var logs7 = s.timeLogs.filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var byCat = {};
    logs7.forEach(function (l) { byCat[l.category] = (byCat[l.category] || 0) + l.durationMin; });
    var colors = ['#10B981', '#3B82F6', '#06B6D4', '#6366F1', '#F59E0B', '#EF4444'];
    LifeOS.core.charts.renderDonutChart(document.getElementById('tmDonutChart'), {
      size: 160, strokeWidth: 20, centerLabel: 'Tập trung', formatValue: u.formatMinutes,
      emptyMessage: 'Chưa có dữ liệu phiên tập trung trong 7 ngày.',
      items: Object.keys(byCat).map(function (k, idx) { return { label: k, value: byCat[k], color: colors[idx % colors.length] }; })
    });

    var startBtn = document.getElementById('tmStart');
    if (startBtn) startBtn.onclick = function () { LifeOS.timer.start(); LifeOS.core.router.refresh(); };
    var pauseBtn = document.getElementById('tmPause');
    if (pauseBtn) pauseBtn.onclick = function () { LifeOS.timer.pause(); LifeOS.core.router.refresh(); };
    document.getElementById('tmReset').onclick = function () { LifeOS.timer.reset(); LifeOS.core.router.refresh(); };
    document.getElementById('tmFinish').onclick = function () {
      LifeOS.ui.confirmDialog({
        title: 'Hoàn thành & Đồng bộ ngay',
        message: 'Ghi nhận hoàn thành preset "' + LifeOS.runtime.timer.label + '" (' + Math.round(LifeOS.runtime.timer.durationSec / 60) + ' phút) vào hệ thống?',
        confirmText: 'Hoàn thành & Sync'
      }).then(function (ok) { if (ok) LifeOS.timer.completeNow(); });
    };

    container.querySelectorAll('[data-tm-preset]').forEach(function (b) {
      b.onclick = function () {
        var key = b.getAttribute('data-tm-preset');
        var p = PRESETS.find(function (x) { return x.key === key; });
        if (p) { LifeOS.timer.setPreset(p.key, p.label, p.min, p.cat, p.mod); LifeOS.core.router.refresh(); }
      };
    });
    document.getElementById('btnSetCustomTm').onclick = function () {
      var m = Number(document.getElementById('tmCustomMin').value);
      if (!m || m <= 0) return;
      LifeOS.timer.setPreset('custom', 'Tùy chỉnh ' + m + 'p', m, 'deep_work', 'm15');
      LifeOS.core.router.refresh();
    };
    document.getElementById('btnManualTime').onclick = function () { LifeOS.ui.openQuickAdd('time'); };
    container.querySelectorAll('[data-del-tl]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-tl'); LifeOS.core.store.mutate(function (st) { st.timeLogs = st.timeLogs.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m15 = { render: render, afterRender: afterRender };
})(window.LifeOS);
