/* ==========================================================================
   LIFE OS × ARCH-15 — M18: Cross-Domain Analytics
   Period Comparison (7d vs prev 7d) | All 6 Live SVG Charts
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var today = u.todayStr();
    var cur7 = u.getLastNDates(7, today);
    var prev7 = u.getLastNDates(7, u.addDays(today, -7));

    function statForRange(dates) {
      var hl = s.healthLogs.filter(function (x) { return dates.indexOf(x.date) !== -1; });
      var enMin = u.sum(s.english.studySessions.filter(function (x) { return dates.indexOf(x.date) !== -1; }).map(function (x) { return x.durationMin; }));
      var tkMin = u.sum(s.mindset.tiktokLogs.filter(function (x) { return dates.indexOf(x.date) !== -1; }).map(function (x) { return x.minutes; }));
      var hbDone = s.habitLogs.filter(function (x) { return dates.indexOf(x.date) !== -1 && x.status === 'completed'; }).length;
      return {
        avgSleep: hl.length ? u.avg(hl.map(function (x) { return x.durationHours; })) : 0,
        hasSleep: hl.length > 0,
        enMin: enMin,
        tkMin: tkMin,
        hbDone: hbDone
      };
    }

    var a = statForRange(cur7);
    var b = statForRange(prev7);
    function deltaStr(valA, valB, unit) {
      if (valB === 0 && valA === 0) return 'Chưa có dữ liệu so sánh';
      var diff = valA - valB;
      var sign = diff > 0 ? '+' : '';
      return 'Kỳ trước: ' + valB.toFixed(unit === 'h' ? 1 : 0) + unit + ' (' + sign + diff.toFixed(unit === 'h' ? 1 : 0) + unit + ')';
    }

    var goalAvg = s.goals.length ? Math.round(u.avg(s.goals.map(function (g) { return g.progress || 0; }))) : 0;
    var emGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'emergency3m'; });
    var emPct = emGoal ? Math.min(100, Math.round(emGoal.currentAmount / Math.max(1, emGoal.targetAmount) * 100)) : 0;
    var enTargetPct = Math.min(100, Math.round(a.enMin / 350 * 100));

    var html = LifeOS.ui.pageHeader({
      title: 'Cross-Domain Analytics',
      badges: '<span class="badge badge-mono">6 Biểu đồ SVG Live</span>',
      subtitle: 'So sánh 7 ngày hiện tại vs 7 ngày liền trước. 100% tính toán trực tiếp từ dữ liệu thật trong Store.',
      actions: '<button class="btn" id="anGoAudit">' + ic('shieldCheck', 14) + ' Sang Weekly Audit</button>'
    });

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">Giấc ngủ TB (7d)</div><div class="kpi-value">' + (a.hasSleep ? a.avgSleep.toFixed(1) + 'h' : '—') + '</div><div class="kpi-sub">' + deltaStr(a.avgSleep, b.avgSleep, 'h') + '</div></div>' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Tiếng Anh (7d)</div><div class="kpi-value">' + a.enMin + 'p</div><div class="kpi-sub">' + deltaStr(a.enMin, b.enMin, 'p') + '</div></div>' +
      '<div class="kpi-card accent-red"><div class="kpi-label">TikTok (7d)</div><div class="kpi-value">' + a.tkMin + 'p</div><div class="kpi-sub">' + deltaStr(a.tkMin, b.tkMin, 'p') + '</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Lượt Thói quen Xong (7d)</div><div class="kpi-value">' + a.hbDone + '</div><div class="kpi-sub">' + deltaStr(a.hbDone, b.hbDone, '') + '</div></div>' +
    '</div>';

    // Progress Rings (Chart type 6)
    html += '<div class="card mb-4"><div class="card-header"><span class="card-title">Vòng tiến độ tổng quan (Progress Rings)</span></div>' +
      '<div class="grid-3 text-center" style="justify-items:center;">' +
        '<div><div id="anRingGoal"></div><div class="fs-xs text-secondary mt-2">Tiến độ TB 5 Goals (' + goalAvg + '%)</div></div>' +
        '<div><div id="anRingEn"></div><div class="fs-xs text-secondary mt-2">Tiếng Anh tuần (' + a.enMin + '/350p)</div></div>' +
        '<div><div id="anRingEm"></div><div class="fs-xs text-secondary mt-2">Quỹ Dự phòng 3 tháng (' + emPct + '%)</div></div>' +
      '</div></div>';

    html += '<div class="grid-2 mb-4">' +
      '<div class="card"><div class="card-header"><span class="card-title">1. Line — Giấc ngủ & Năng lượng (14d)</span></div><div class="chart-box" id="anLineSleep"></div></div>' +
      '<div class="card"><div class="card-header"><span class="card-title">2. Bar — Tiếng Anh vs TikTok (14d)</span></div><div class="chart-box" id="anBarEnTk"></div></div>' +
      '<div class="card"><div class="card-header"><span class="card-title">3. Donut — Cơ cấu thời gian tập trung</span></div><div class="chart-box" id="anDonutTime"></div></div>' +
      '<div class="card"><div class="card-header"><span class="card-title">4. Area — Tích lũy 3 Quỹ Tài chính</span></div><div class="chart-box" id="anAreaFin"></div></div>' +
    '</div>';

    html += '<div class="card"><div class="card-header"><span class="card-title">5. Calendar Heatmap — Mật độ kỷ luật 90 ngày</span></div><div id="anHeatmap90"></div></div>';

    container.innerHTML = html;
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var dates14 = u.getLastNDates(14);
    var labels14 = dates14.map(function (d) { return u.formatDateShort(d); });

    // Rings
    var goalAvg = s.goals.length ? Math.round(u.avg(s.goals.map(function (g) { return g.progress || 0; }))) : 0;
    var enMin7 = u.sum(s.english.studySessions.filter(function (x) { return u.getLastNDates(7).indexOf(x.date) !== -1; }).map(function (x) { return x.durationMin; }));
    var emGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'emergency3m'; });
    var emPct = emGoal ? Math.min(100, Math.round(emGoal.currentAmount / Math.max(1, emGoal.targetAmount) * 100)) : 0;

    LifeOS.core.charts.renderProgressRing(document.getElementById('anRingGoal'), goalAvg, { size: 92, stroke: 8, color: '#3B82F6' });
    LifeOS.core.charts.renderProgressRing(document.getElementById('anRingEn'), Math.min(100, Math.round(enMin7 / 350 * 100)), { size: 92, stroke: 8, color: '#10B981' });
    LifeOS.core.charts.renderProgressRing(document.getElementById('anRingEm'), emPct, { size: 92, stroke: 8, color: '#06B6D4' });

    // 1. Line
    LifeOS.core.charts.renderLineChart(document.getElementById('anLineSleep'), {
      labels: labels14, height: 195, minY: 0, maxY: 10, targetLine: 7.5, targetLabel: '7.5h',
      formatValue: function (v) { return v.toFixed(1); },
      emptyMessage: 'Chưa có dữ liệu giấc ngủ / năng lượng.',
      series: [
        { name: 'Giờ ngủ', color: '#3B82F6', data: dates14.map(function (d) { var x = s.healthLogs.find(function (l) { return l.date === d; }); return x ? Number(x.durationHours) : null; }) },
        { name: 'Năng lượng (1–5)', color: '#F59E0B', data: dates14.map(function (d) { var x = s.healthLogs.find(function (l) { return l.date === d; }); return x ? Number(x.wakeEnergy) : null; }) }
      ]
    });

    // 2. Bar
    LifeOS.core.charts.renderBarChart(document.getElementById('anBarEnTk'), {
      labels: labels14, height: 195, targetLine: 30, targetLabel: 'Trần TK 30p',
      formatValue: function (v) { return Math.round(v) + 'p'; },
      emptyMessage: 'Chưa có dữ liệu Tiếng Anh / TikTok.',
      series: [
        { name: 'Tiếng Anh', color: '#10B981', data: dates14.map(function (d) { return u.sum(s.english.studySessions.filter(function (x) { return x.date === d; }).map(function (x) { return x.durationMin; })); }) },
        { name: 'TikTok', color: '#EF4444', data: dates14.map(function (d) { var x = s.mindset.tiktokLogs.find(function (l) { return l.date === d; }); return x ? Number(x.minutes) : 0; }) }
      ]
    });

    // 3. Donut
    var byCat = {};
    s.timeLogs.forEach(function (l) { byCat[l.category] = (byCat[l.category] || 0) + l.durationMin; });
    var pal = ['#10B981', '#3B82F6', '#06B6D4', '#6366F1', '#F59E0B', '#EF4444'];
    LifeOS.core.charts.renderDonutChart(document.getElementById('anDonutTime'), {
      size: 160, strokeWidth: 22, centerLabel: 'Time Logs', formatValue: u.formatMinutes,
      emptyMessage: 'Chưa có Time Logs để phân tích.',
      items: Object.keys(byCat).map(function (k, idx) { return { label: k, value: byCat[k], color: pal[idx % pal.length] }; })
    });

    // 4. Area
    var contribs = [];
    s.finance.savingsGoals.forEach(function (g) { (g.contributions || []).forEach(function (c) { contribs.push({ date: c.date, amount: Number(c.amount) || 0 }); }); });
    contribs.sort(function (x, y) { return x.date.localeCompare(y.date); });
    var run = 0, aLabels = [], aVals = [];
    contribs.forEach(function (c) { run += c.amount; aLabels.push(u.formatDateShort(c.date)); aVals.push(run); });
    LifeOS.core.charts.renderAreaChart(document.getElementById('anAreaFin'), {
      labels: aLabels, data: aVals, name: 'Tổng Quỹ', color: '#06B6D4', height: 195,
      formatValue: u.formatVNDCompact, emptyMessage: 'Chưa có giao dịch góp quỹ.'
    });

    // 5. Heatmap
    var hmap = {};
    s.habitLogs.forEach(function (l) { if (l.status === 'completed') hmap[l.date] = (hmap[l.date] || 0) + 1; });
    LifeOS.core.charts.renderCalendarHeatmap(document.getElementById('anHeatmap90'), {
      days: 90, valuesMap: hmap, maxValue: Math.max(1, s.habits.length),
      formatTip: function (v) { return v + '/' + s.habits.length + ' thói quen'; }
    });

    var go = document.getElementById('anGoAudit');
    if (go) go.onclick = function () { LifeOS.core.router.navigate('audit'); };
  }

  LifeOS.modules.m18 = { render: render, afterRender: afterRender };
})(window.LifeOS);
