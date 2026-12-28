/* ==========================================================================
   LIFE OS × ARCH-15 — M14: Habits & Interactive Matrix (H1–H8)
   Streaks | Best Streak | Premack Lock Key (H6) | 7-Day & 14-Day Toggle Grid
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var rangeDays = 7;

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var today = u.todayStr();
    var dates = u.getLastNDates(rangeDays, today);
    var unlocked = LifeOS.core.store.isPremackUnlocked(today);

    var doneToday = s.habits.filter(function (h) {
      return s.habitLogs.some(function (l) { return l.habitId === h.id && l.date === today && l.status === 'completed'; });
    }).length;
    var bestOverall = Math.max.apply(null, s.habits.map(function (h) { return h.bestStreak || 0; }).concat([0]));

    var html = LifeOS.ui.pageHeader({
      title: 'Habits & Matrix',
      badges: '<span class="badge badge-mono">Hôm nay ' + doneToday + '/' + s.habits.length + '</span>' +
        '<span class="badge ' + (unlocked ? 'badge-success' : 'badge-warning') + '">' + (unlocked ? 'Premack Mở' : 'Premack Khóa (H6)') + '</span>',
      subtitle: 'Bấm trực tiếp vào từng ô ngày để xoay vòng: Trống → Hoàn thành → Bỏ lỡ → Bỏ qua chủ động.',
      actions: '<div class="tabs">' +
          '<button class="tab-btn' + (rangeDays === 7 ? ' is-active' : '') + '" data-hb-range="7">7 ngày</button>' +
          '<button class="tab-btn' + (rangeDays === 14 ? ' is-active' : '') + '" data-hb-range="14">14 ngày</button>' +
        '</div>' +
        '<button class="btn btn-primary" id="btnAddHabit">' + ic('plus', 14) + ' Thêm thói quen</button>'
    });

    html += '<div class="grid-kpi-3 mb-4">' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Hoàn thành hôm nay</div><div class="kpi-value">' + doneToday + ' / ' + s.habits.length + '</div><div class="kpi-sub">Tỷ lệ: ' + (s.habits.length ? Math.round(doneToday / s.habits.length * 100) : 0) + '%</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Kỷ lục Streak cao nhất</div><div class="kpi-value">' + bestOverall + ' ngày</div><div class="kpi-sub">Tính trên 8 thói quen lõi</div></div>' +
      '<div class="kpi-card ' + (unlocked ? 'accent-green' : 'accent-amber') + '"><div class="kpi-label">Khóa Premack (H6)</div><div class="kpi-value">' + (unlocked ? 'MỞ' : 'KHÓA') + '</div><div class="kpi-sub">50p Tiếng Anh đầu sáng</div></div>' +
    '</div>';

    // Interactive Matrix Table
    html += '<div class="card mb-4"><div class="card-header"><span class="card-title">' + ic('flame', 14) + ' Ma trận Thói quen (' + rangeDays + ' ngày)</span></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr>' +
        '<th style="min-width:250px;">Thói quen</th>' +
        dates.map(function (d) {
          return '<th class="text-center mono" style="padding:6px 4px;font-size:10px;">' + u.getDayOfWeekLabel(d) + '<br/>' + d.slice(8) + '</th>';
        }).join('') +
        '<th class="num">Streak</th><th class="num">Best</th>' +
      '</tr></thead><tbody>' +
      s.habits.map(function (h) {
        return '<tr>' +
          '<td><div class="row" style="gap:6px;">' + u.clusterBadge(h.cluster) +
            '<span class="mono fs-xs fw-700">' + u.esc(h.code) + '</span>' +
            (h.premackKey ? '<span class="badge badge-warning fs-xs">PREMACK</span>' : '') +
            '<span class="fs-xs">' + u.esc(h.title) + '</span></div></td>' +
          dates.map(function (d) {
            var log = s.habitLogs.find(function (l) { return l.habitId === h.id && l.date === d; });
            var st = log ? log.status : '';
            var cls = st === 'completed' ? 'is-completed' : (st === 'missed' ? 'is-missed' : (st === 'skipped' ? 'is-skipped' : ''));
            var sym = st === 'completed' ? ic('check', 13) : (st === 'missed' ? ic('x', 13) : (st === 'skipped' ? '−' : ''));
            return '<td class="text-center" style="padding:4px;"><button type="button" class="habit-matrix-cell ' + cls + '" data-hb-cell="' + h.id + '|' + d + '|' + st + '" aria-label="' + u.esc(h.code + ' ' + d) + '">' + sym + '</button></td>';
          }).join('') +
          '<td class="num ' + (h.streak > 0 ? 'text-success fw-700' : 'text-muted') + '">' + (h.streak || 0) + 'd</td>' +
          '<td class="num text-secondary">' + (h.bestStreak || 0) + 'd</td>' +
        '</tr>';
      }).join('') +
      '</tbody></table></div></div>';

    // 90-Day Heatmap
    html += '<div class="card"><div class="card-header"><span class="card-title">' + ic('calendar', 14) + ' Heatmap Kỷ luật 90 ngày</span></div><div id="hbHeatmap"></div></div>';

    container.innerHTML = html;
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;

    var map = {};
    s.habitLogs.forEach(function (l) {
      if (l.status === 'completed') map[l.date] = (map[l.date] || 0) + 1;
    });
    LifeOS.core.charts.renderCalendarHeatmap(document.getElementById('hbHeatmap'), {
      days: 90, valuesMap: map, maxValue: Math.max(1, s.habits.length),
      formatTip: function (v) { return v + '/' + s.habits.length + ' thói quen hoàn thành'; }
    });

    container.querySelectorAll('[data-hb-range]').forEach(function (b) {
      b.onclick = function () { rangeDays = Number(b.getAttribute('data-hb-range')); LifeOS.core.router.refresh(); };
    });

    container.querySelectorAll('[data-hb-cell]').forEach(function (btn) {
      btn.onclick = function () {
        var parts = btn.getAttribute('data-hb-cell').split('|');
        var cur = parts[2];
        var next = cur === '' ? 'completed' : (cur === 'completed' ? 'missed' : (cur === 'missed' ? 'skipped' : null));
        LifeOS.core.store.setHabitLog(parts[0], parts[1], next);
        LifeOS.core.router.refresh();
      };
    });

    document.getElementById('btnAddHabit').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Thói quen mới', icon: 'flame', size: 'sm',
        body: '<div class="stack-md"><div class="form-grid"><div class="form-group"><label class="form-label">Mã</label><input class="input mono" id="hb_c" value="H' + (s.habits.length + 1) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Cụm</label><input class="input mono" id="hb_cl" value="C01"/></div></div>' +
          '<div class="form-group"><label class="form-label">Nội dung thói quen *</label><input class="input" id="hb_t"/></div>' +
          '<label class="checkbox-row"><input type="checkbox" id="hb_pk"/><span>Đánh dấu là khóa Premack</span></label></div>',
        footer: '<button class="btn" id="hbC">Hủy</button><button class="btn btn-primary" id="hbS">Thêm</button>',
        onMount: function () {
          document.getElementById('hbC').onclick = LifeOS.ui.closeModal;
          document.getElementById('hbS').onclick = function () {
            var title = document.getElementById('hb_t').value.trim();
            if (!title) return;
            LifeOS.core.store.mutate(function (st) {
              st.habits.push({ id: u.uuid('h'), code: document.getElementById('hb_c').value.trim() || 'HX', cluster: document.getElementById('hb_cl').value.trim() || 'C01', title: title, premackKey: document.getElementById('hb_pk').checked, streak: 0, bestStreak: 0 });
            });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };
  }

  LifeOS.modules.m14 = { render: render, afterRender: afterRender };
})(window.LifeOS);
