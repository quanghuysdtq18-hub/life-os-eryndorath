/* ==========================================================================
   LIFE OS × ARCH-15 — M01: Executive Dashboard
   Alert Strip | 5 KPIs | Premack Status | Today 24h | Habits | Goals | Finance
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function isSlotCurrent(start, end, nowMin) {
    var u = LifeOS.core.utils;
    var s = u.timeToMinutes(start);
    var e = u.timeToMinutes(end);
    if (s === null || e === null) return false;
    return nowMin >= s && nowMin < e;
  }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var today = u.todayStr();
    var month = today.slice(0, 7);
    var dayInfo = u.getDayNumber(s.profile.startDate, today);
    var alerts = LifeOS.core.alerts.evaluate(today);
    var unlocked = LifeOS.core.store.isPremackUnlocked(today);
    var nowMin = u.currentTimeMinutes();
    var mode = s.settings.scheduleMode === 'freeDay' ? 'freeDay' : 'schoolDay';
    var schedule = (s.schedules && s.schedules[mode]) || [];

    // 7-day / MTD Real Stats
    var weekDates = u.getLastNDates(7, today);
    var health7 = s.healthLogs.filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var avgSleep = health7.length ? u.avg(health7.map(function (x) { return x.durationHours; })) : null;
    var todaySleep = s.healthLogs.find(function (l) { return l.date === today; });

    var todayEn = u.sum(s.english.studySessions.filter(function (e) { return e.date === today; }).map(function (e) { return e.durationMin; }));
    var weekEn = u.sum(s.english.studySessions.filter(function (e) { return weekDates.indexOf(e.date) !== -1; }).map(function (e) { return e.durationMin; }));

    var todayTk = s.mindset.tiktokLogs.find(function (t) { return t.date === today; });
    var tk7 = s.mindset.tiktokLogs.filter(function (t) { return weekDates.indexOf(t.date) !== -1; });
    var tkOver = tk7.filter(function (t) { return t.minutes > (s.profile.targets.tiktokLimitMin || 30); }).length;

    var monthTx = s.finance.transactions.filter(function (tx) { return tx.date && tx.date.slice(0, 7) === month; });
    var selfMtd = u.sum(monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'self_earned'; }).map(function (tx) { return tx.amount; }));
    var expMtd = u.sum(monthTx.filter(function (tx) { return tx.type === 'expense'; }).map(function (tx) { return tx.amount; }));
    var emGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'emergency3m'; });
    var emAmt = emGoal ? emGoal.currentAmount : 0;

    var habitsDoneToday = s.habits.filter(function (h) {
      return s.habitLogs.some(function (l) { return l.habitId === h.id && l.date === today && l.status === 'completed'; });
    }).length;
    var maxStreak = Math.max.apply(null, s.habits.map(function (h) { return h.streak || 0; }).concat([0]));

    var dueTasks = s.tasks.filter(function (t) { return t.status !== 'completed'; }).sort(function (a, b) {
      return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
    }).slice(0, 5);

    var headerHtml = LifeOS.ui.pageHeader({
      title: 'Command Center — ' + s.profile.handle,
      badges: '<span class="badge badge-primary badge-mono">' + u.esc(dayInfo.label) + '</span>' +
        '<span class="badge badge-mono">' + u.esc(u.formatDateVN(today)) + ' · ' + u.esc(u.getDayOfWeekLabel(today)) + '</span>' +
        (s.english.hskUnlocked ? '<span class="badge badge-success">HSK UNLOCKED</span>' : '<span class="badge">HSK LOCKED</span>'),
      subtitle: 'Khởi điểm chính thức: 29/12/2026 · Múi giờ Asia/Ho_Chi_Minh (UTC+7) · ' + s.profile.university,
      actions: '<button class="btn" id="dashBtnTimer">' + ic('timer', 14) + ' Focus 50p EN</button>' +
        '<button class="btn btn-primary" id="dashBtnCheckin">' + ic('sparkles', 14) + ' Evening Check-in</button>'
    });

    // Alert Strip
    var alertHtml = '';
    if (alerts.length > 0) {
      alertHtml = '<div class="alert-strip">' + alerts.slice(0, 4).map(function (a) {
        return '<div class="alert-item is-' + a.severity + '">' +
          '<div class="alert-item-body">' +
            '<span class="alert-item-icon">' + ic(a.severity === 'critical' ? 'alertTriangle' : (a.severity === 'warning' ? 'alertCircle' : 'info'), 16) + '</span>' +
            '<div>' +
              '<div class="alert-item-title">' + u.clusterBadge(a.cluster) + '<span>' + u.esc(a.title) + '</span>' +
                '<span class="mono fs-xs text-secondary">' + u.esc(a.actualVsTarget) + '</span></div>' +
              '<div class="alert-item-detail">' + u.esc(a.recommendation) + '</div>' +
            '</div>' +
          '</div>' +
          '<button class="btn btn-sm" data-goto-route="' + u.esc(a.actionRoute) + '">Xử lý</button>' +
        '</div>';
      }).join('') +
      (alerts.length > 4 ? '<div class="text-right"><button class="btn btn-ghost btn-sm" data-goto-route="audit">Xem toàn bộ ' + alerts.length + ' cảnh báo ' + ic('arrowRight', 13) + '</button></div>' : '') +
      '</div>';
    }

    // 5 KPIs
    var kpiHtml = '<div class="grid-kpi-5 mb-4">' +
      '<div class="kpi-card accent-blue">' +
        '<div class="kpi-top"><span class="kpi-label">Giấc ngủ (C01)</span>' + ic('heartPulse', 14) + '</div>' +
        '<div class="kpi-value">' + (avgSleep !== null ? avgSleep.toFixed(1) + 'h' : '—') + '</div>' +
        '<div class="kpi-sub">' + (todaySleep ? 'Hôm nay: ' + u.esc(todaySleep.sleepStart) + '→' + u.esc(todaySleep.sleepEnd) : 'Chưa log · Mục tiêu 22:30–06:00') + '</div>' +
      '</div>' +
      '<div class="kpi-card ' + (unlocked ? 'accent-green' : 'accent-amber') + '">' +
        '<div class="kpi-top"><span class="kpi-label">Tiếng Anh (C14)</span>' + ic('languages', 14) + '</div>' +
        '<div class="kpi-value">' + todayEn + 'p<span class="fs-xs text-muted"> / 50p</span></div>' +
        '<div class="kpi-sub">Tuần: ' + weekEn + 'p · ' + (unlocked ? '<span class="text-success">Premack Mở</span>' : '<span class="text-warning">Premack Khóa</span>') + '</div>' +
      '</div>' +
      '<div class="kpi-card ' + (tkOver >= 2 ? 'accent-red' : 'accent-cyan') + '">' +
        '<div class="kpi-top"><span class="kpi-label">TikTok Guard (C05)</span>' + ic('shieldCheck', 14) + '</div>' +
        '<div class="kpi-value">' + (todayTk ? todayTk.minutes + 'p' : '—') + '<span class="fs-xs text-muted"> / 30p</span></div>' +
        '<div class="kpi-sub">Vượt trần 7d: ' + tkOver + ' ngày · 19:30–20:00</div>' +
      '</div>' +
      '<div class="kpi-card accent-green">' +
        '<div class="kpi-top"><span class="kpi-label">17c & Dự phòng (C10)</span>' + ic('wallet', 14) + '</div>' +
        '<div class="kpi-value">' + u.formatVNDCompact(selfMtd) + '<span class="fs-xs text-muted"> / 5tr</span></div>' +
        '<div class="kpi-sub">Quỹ DP: ' + u.formatVNDCompact(emAmt) + ' / 9.9tr</div>' +
      '</div>' +
      '<div class="kpi-card accent-indigo">' +
        '<div class="kpi-top"><span class="kpi-label">Thói quen (H1–H8)</span>' + ic('flame', 14) + '</div>' +
        '<div class="kpi-value">' + habitsDoneToday + '<span class="fs-xs text-muted"> / ' + s.habits.length + '</span></div>' +
        '<div class="kpi-sub">Chuỗi cao nhất: ' + maxStreak + ' ngày</div>' +
      '</div>' +
    '</div>';

    // Premack Lock Banner
    var premackHtml = '<div class="premack-banner' + (unlocked ? ' is-unlocked' : '') + ' mb-4">' +
      '<div class="row" style="gap:10px;min-width:0;">' +
        '<span style="color:' + (unlocked ? 'var(--success)' : 'var(--warning)') + '">' + ic(unlocked ? 'unlock' : 'lock', 18) + '</span>' +
        '<div><strong>' + (unlocked ? 'LUẬT PREMACK: ĐÃ MỞ KHÓA' : 'LUẬT PREMACK: ĐANG KHÓA DỰ ÁN WEB/AI') + '</strong>' +
          '<div class="fs-xs text-secondary">' + (unlocked
            ? 'Đã hoàn thành nhiệm vụ Tiếng Anh đầu sáng (H6). Toàn quyền triển khai Deep Work Web/AI & 17c.'
            : 'Hoàn tất 50p Tiếng Anh (06:30–07:20) qua Focus Timer hoặc tick H6 để mở khóa các tác vụ Web/AI.') + '</div></div>' +
      '</div>' +
      '<div class="row">' +
        (unlocked ? '<button class="btn btn-sm" data-goto-route="programming">Mở Dev &amp; 17c</button>'
          : '<button class="btn btn-sm btn-primary" id="dashStartEnNow">' + ic('play', 13) + ' Chạy 50p EN</button>') +
      '</div></div>';

    // Today 24h Schedule Column
    var schedHtml = '<div class="card col-7">' +
      '<div class="card-header">' +
        '<span class="card-title">' + ic('clock', 14) + ' Lịch 24H — ' + (mode === 'schoolDay' ? 'Ngày đi học (4 buổi/tuần)' : 'Ngày nghỉ (3 ngày/tuần)') + '</span>' +
        '<div class="tabs">' +
          '<button class="tab-btn' + (mode === 'schoolDay' ? ' is-active' : '') + '" data-sched-mode="schoolDay">Đi học</button>' +
          '<button class="tab-btn' + (mode === 'freeDay' ? ' is-active' : '') + '" data-sched-mode="freeDay">Ngày nghỉ</button>' +
        '</div>' +
      '</div>' +
      '<div class="schedule-list">' +
      schedule.map(function (slot) {
        var nowHit = isSlotCurrent(slot.start, slot.end, nowMin);
        return '<div class="schedule-row' + (nowHit ? ' is-now' : '') + (slot.locked ? ' is-locked' : '') + '">' +
          '<span class="schedule-time">' + u.esc(slot.start + '–' + slot.end) + '</span>' +
          '<span class="schedule-cluster-cell">' + u.clusterBadge(slot.cluster) + '</span>' +
          '<span style="min-width:0;">' + (nowHit ? '<span class="badge badge-primary mr-1" style="margin-right:6px;">NOW</span>' : '') + u.esc(slot.title) + '</span>' +
        '</div>';
      }).join('') +
      '</div></div>';

    // Quick Habits Today Column
    var habitsHtml = '<div class="card col-5">' +
      '<div class="card-header">' +
        '<span class="card-title">' + ic('flame', 14) + ' 8 Thói quen hôm nay</span>' +
        '<button class="btn btn-ghost btn-sm" data-goto-route="habits">Ma trận ' + ic('arrowRight', 12) + '</button>' +
      '</div>' +
      '<div class="stack-sm">' +
      s.habits.map(function (h) {
        var log = s.habitLogs.find(function (l) { return l.habitId === h.id && l.date === today; });
        var done = log && log.status === 'completed';
        return '<div class="row-between" style="padding:7px 9px;border-radius:6px;border:1px solid var(--border-subtle);background:var(--bg-input);gap:8px;">' +
          '<label class="checkbox-row" style="min-width:0;flex:1;">' +
            '<input type="checkbox" data-dash-habit="' + h.id + '"' + (done ? ' checked' : '') + '/>' +
            '<span style="font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' + (done ? 'text-decoration:line-through;color:var(--text-muted);' : '') + '">' +
              '<strong class="mono">' + u.esc(h.code) + '</strong> ' + u.esc(h.title) +
            '</span>' +
          '</label>' +
          '<span class="mono fs-xs ' + (h.streak > 0 ? 'text-success' : 'text-muted') + '">' + (h.streak || 0) + 'd</span>' +
        '</div>';
      }).join('') +
      '</div></div>';

    // Goals Overview
    var goalsHtml = '<div class="card col-6">' +
      '<div class="card-header">' +
        '<span class="card-title">' + ic('target', 14) + ' 5 Mục tiêu chiến lược</span>' +
        '<button class="btn btn-ghost btn-sm" data-goto-route="goals">Chi tiết ' + ic('arrowRight', 12) + '</button>' +
      '</div>' +
      '<div class="stack-md">' +
      s.goals.map(function (g) {
        return '<div class="stack-sm" style="gap:4px;">' +
          '<div class="row-between" style="font-size:12.5px;">' +
            '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><span class="badge-cluster" style="margin-right:6px;">' + u.esc(g.horizon) + '</span>' + u.esc(g.title) + '</span>' +
            '<span class="tabular fw-600">' + (g.progress || 0) + '%</span>' +
          '</div>' +
          '<div class="progress"><div class="progress-fill' + (g.progress >= 80 ? ' is-success' : '') + '" style="width:' + (g.progress || 0) + '%"></div></div>' +
        '</div>';
      }).join('') +
      '</div></div>';

    // Finance & Quỹ + Upcoming Tasks
    var rightBottomHtml = '<div class="col-6 stack-lg">' +
      '<div class="card">' +
        '<div class="card-header">' +
          '<span class="card-title">' + ic('wallet', 14) + ' Tình hình Ngân sách & 3 Quỹ (' + month + ')</span>' +
          '<button class="btn btn-ghost btn-sm" data-goto-route="finance">Mở ' + ic('arrowRight', 12) + '</button>' +
        '</div>' +
        '<div class="stack-md">' +
          '<div class="row-between fs-sm"><span class="text-secondary">Chi sinh hoạt tháng này</span><span class="tabular ' + (expMtd > s.profile.targets.monthlyLivingCost ? 'text-danger' : '') + '">' + u.formatVND(expMtd) + ' / ' + u.formatVND(s.profile.targets.monthlyLivingCost) + '</span></div>' +
          '<div class="progress"><div class="progress-fill ' + (expMtd > s.profile.targets.monthlyLivingCost ? 'is-danger' : 'is-cyan') + '" style="width:' + Math.min(100, Math.round(expMtd / Math.max(1, s.profile.targets.monthlyLivingCost) * 100)) + '%"></div></div>' +
          s.finance.savingsGoals.map(function (sg) {
            var pct = Math.min(100, Math.round((sg.currentAmount / Math.max(1, sg.targetAmount)) * 100));
            return '<div style="display:flex;flex-direction:column;gap:3px;">' +
              '<div class="row-between fs-xs"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + u.esc(sg.name) + '</span><span class="tabular">' + u.formatVNDCompact(sg.currentAmount) + ' / ' + u.formatVNDCompact(sg.targetAmount) + ' (' + pct + '%)</span></div>' +
              '<div class="progress"><div class="progress-fill is-success" style="width:' + pct + '%"></div></div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-header">' +
          '<span class="card-title">' + ic('checkSquare', 14) + ' Tasks sắp đến hạn</span>' +
          '<button class="btn btn-ghost btn-sm" data-goto-route="tasks">Quản lý ' + ic('arrowRight', 12) + '</button>' +
        '</div>' +
        (dueTasks.length
          ? '<div class="stack-sm">' + dueTasks.map(function (tk) {
              return '<div class="row-between" style="font-size:12.5px;padding:6px 8px;border:1px solid var(--border-subtle);border-radius:6px;">' +
                '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + u.clusterBadge(tk.category) + ' ' + u.esc(tk.title) + '</span>' +
                '<span class="mono fs-xs text-muted">' + u.formatDateShort(tk.dueDate) + '</span></div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('checkSquare', 'Chưa có Task thực thi nào', 'Bấm Quick Add (Alt+N) hoặc vào phân hệ Tasks để thêm việc đầu tiên cho Ngày 1.', '<button class="btn btn-sm btn-primary" id="dashAddTaskBtn">' + ic('plus', 13) + ' Thêm Task</button>')) +
      '</div>' +
    '</div>';

    // Mini Sleep/English Chart Row
    var chartRowHtml = '<div class="card col-12">' +
      '<div class="card-header">' +
        '<span class="card-title">' + ic('barChart', 14) + ' Xu hướng thực thi 7 ngày gần nhất (Dữ liệu thật)</span>' +
        '<button class="btn btn-ghost btn-sm" data-goto-route="analytics">Phân tích sâu ' + ic('arrowRight', 12) + '</button>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div><div class="fs-xs text-muted mb-2">Thời lượng giấc ngủ (giờ) · Đường mục tiêu 7.5h</div><div class="chart-box" id="dashSleepChart"></div></div>' +
        '<div><div class="fs-xs text-muted mb-2">Phút học Tiếng Anh vs Trần TikTok (30p)</div><div class="chart-box" id="dashEnTkChart"></div></div>' +
      '</div>' +
    '</div>';

    container.innerHTML = headerHtml + alertHtml + kpiHtml + premackHtml +
      '<div class="grid-12">' + schedHtml + habitsHtml + goalsHtml + rightBottomHtml + chartRowHtml + '</div>' +
      '<div class="card mt-4">' +
        '<div class="card-header"><span class="card-title">' + ic('shieldCheck', 14) + ' 3 Nguyên tắc Sống bất di bất dịch</span>' +
        '<button class="btn btn-ghost btn-sm" data-goto-route="profile">Chỉnh sửa ' + ic('arrowRight', 12) + '</button></div>' +
        '<div class="grid-3">' + s.profile.principles.map(function (p) {
          return '<div class="card card-compact card-elevated">' +
            '<div class="row-between mb-2"><strong class="fs-sm">' + u.esc(p.title) + '</strong>' + u.clusterBadge(p.cluster) + '</div>' +
            '<p class="fs-xs text-secondary" style="line-height:1.5;">' + u.esc(p.detail) + '</p></div>';
        }).join('') + '</div></div>';
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    var s = LifeOS.core.store.getState();
    var dates = u.getLastNDates(7);
    var labels = dates.map(function (d) { return u.formatDateShort(d); });

    // Charts
    LifeOS.core.charts.renderLineChart(document.getElementById('dashSleepChart'), {
      labels: labels,
      height: 170,
      minY: 4,
      maxY: 10,
      targetLine: 7.5,
      targetLabel: '7.5h',
      formatValue: function (v) { return v.toFixed(1) + 'h'; },
      emptyMessage: 'Chưa có log giấc ngủ trong 7 ngày qua. Dùng Evening Check-in để bắt đầu.',
      series: [{
        name: 'Giờ ngủ',
        color: '#3B82F6',
        data: dates.map(function (d) {
          var l = s.healthLogs.find(function (x) { return x.date === d; });
          return l ? Number(l.durationHours) : null;
        })
      }]
    });

    LifeOS.core.charts.renderBarChart(document.getElementById('dashEnTkChart'), {
      labels: labels,
      height: 170,
      targetLine: 30,
      targetLabel: 'Trần TK 30p',
      formatValue: function (v) { return Math.round(v) + 'p'; },
      emptyMessage: 'Chưa có log Tiếng Anh / TikTok trong 7 ngày qua.',
      series: [
        {
          name: 'Tiếng Anh (p)',
          color: '#10B981',
          data: dates.map(function (d) {
            return u.sum(s.english.studySessions.filter(function (x) { return x.date === d; }).map(function (x) { return x.durationMin; }));
          })
        },
        {
          name: 'TikTok (p)',
          color: '#EF4444',
          data: dates.map(function (d) {
            var tk = s.mindset.tiktokLogs.find(function (x) { return x.date === d; });
            return tk ? Number(tk.minutes) : 0;
          })
        }
      ]
    });

    // Events
    container.querySelectorAll('[data-goto-route]').forEach(function (el) {
      el.onclick = function () { LifeOS.core.router.navigate(el.getAttribute('data-goto-route')); };
    });
    container.querySelectorAll('[data-sched-mode]').forEach(function (btn) {
      btn.onclick = function () {
        var nextMode = btn.getAttribute('data-sched-mode');
        LifeOS.core.store.mutate(function (st) { st.settings.scheduleMode = nextMode; });
        LifeOS.core.router.refresh();
      };
    });
    container.querySelectorAll('[data-dash-habit]').forEach(function (chk) {
      chk.onchange = function () {
        var hid = chk.getAttribute('data-dash-habit');
        LifeOS.core.store.setHabitLog(hid, u.todayStr(), chk.checked ? 'completed' : null);
        LifeOS.core.router.refresh();
      };
    });

    var btnCk = document.getElementById('dashBtnCheckin');
    if (btnCk) btnCk.onclick = function () { LifeOS.ui.openCheckinWizard(); };
    var btnTm = document.getElementById('dashBtnTimer');
    if (btnTm) btnTm.onclick = function () {
      LifeOS.timer.setPreset('english50', '50p Tiếng Anh (Premack Key)', 50, 'english', 'm12');
      LifeOS.timer.start();
      LifeOS.core.router.navigate('time');
    };
    var btnEn = document.getElementById('dashStartEnNow');
    if (btnEn) btnEn.onclick = function () {
      LifeOS.timer.setPreset('english50', '50p Tiếng Anh (Premack Key)', 50, 'english', 'm12');
      LifeOS.timer.start();
      LifeOS.core.router.navigate('time');
    };
    var btnAddT = document.getElementById('dashAddTaskBtn');
    if (btnAddT) btnAddT.onclick = function () { LifeOS.ui.openQuickAdd('task'); };
  }

  LifeOS.modules.m01 = { render: render, afterRender: afterRender };
})(window.LifeOS);
