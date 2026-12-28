/* ==========================================================================
   LIFE OS × ARCH-15 — Weekly Audit Exporter & Living Ledger (C15)
   Generates exact Markdown + YAML snapshot ready for AI Coach every Sunday
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function buildReport(endDate) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var end = endDate || u.todayStr();
    var start = u.addDays(end, -6);
    var dates = u.getLastNDates(7, end);
    var month = end.slice(0, 7);

    var dStart = u.getDayNumber(s.profile.startDate, start);
    var dEnd = u.getDayNumber(s.profile.startDate, end);

    var health7 = s.healthLogs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var fit7 = s.fitness.logs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var app7 = s.appearance.logs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var tk7 = s.mindset.tiktokLogs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var proc7 = s.mindset.procrastinationLogs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var mood7 = s.mindset.moodLogs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var eng7 = s.english.studySessions.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var dbg7 = s.programming.debugLogs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var time7 = s.timeLogs.filter(function (l) { return dates.indexOf(l.date) !== -1; });
    var prod7 = s.programming.products17c.filter(function (p) { return p.publishedAt && dates.indexOf(p.publishedAt) !== -1; });

    var loggedSet = {};
    health7.forEach(function (x) { loggedSet[x.date] = true; });
    tk7.forEach(function (x) { loggedSet[x.date] = true; });
    eng7.forEach(function (x) { loggedSet[x.date] = true; });
    mood7.forEach(function (x) { loggedSet[x.date] = true; });
    s.habitLogs.forEach(function (x) { if (dates.indexOf(x.date) !== -1) loggedSet[x.date] = true; });
    var daysLogged = Object.keys(loggedSet).length;

    // C01 Metrics
    var avgSleep = health7.length ? u.avg(health7.map(function (x) { return Number(x.durationHours) || 0; })).toFixed(1) : 'N/A';
    var lateDays = health7.filter(function (x) { return u.isSleepLate(x.sleepStart); }).length;
    var cafDays = health7.filter(function (x) { return x.caffeineAfter14; }).length;
    var skipB = health7.filter(function (x) { return x.skippedBreakfast; }).length;
    var workouts = fit7.filter(function (x) { return (Number(x.durationMin) || 0) >= 20 && (x.exercisesDone || []).length > 0; }).length;
    var walkDays = fit7.filter(function (x) { return x.walkSun20m; }).length;
    var washDays = app7.filter(function (x) { return x.washAM || x.washPM; }).length;
    var postureDays = app7.filter(function (x) { return x.backSleep && x.noChinRest; }).length;
    var latestWeightObj = s.fitness.logs.slice().filter(function (x) { return x.weightKg; }).sort(function (a, b) { return a.date.localeCompare(b.date); }).pop();
    var latestWeight = latestWeightObj ? latestWeightObj.weightKg : s.profile.baselineStats.weightKg;

    // C05 TikTok
    var tkAvg = tk7.length ? Math.round(u.avg(tk7.map(function (x) { return Number(x.minutes) || 0; }))) : 0;
    var tkOver = tk7.filter(function (x) { return (Number(x.minutes) || 0) > (s.profile.targets.tiktokLimitMin || 30); }).length;
    var tkOut = tk7.filter(function (x) { return x.insideAllowedWindow === false; }).length;

    // C14 English
    var engTotal = u.sum(eng7.map(function (x) { return x.durationMin; }));
    var engDaySet = {};
    eng7.forEach(function (x) { engDaySet[x.date] = true; });
    var engDaysCount = Object.keys(engDaySet).length;
    var newVocab = s.english.vocabCards.filter(function (v) { return v.createdAt ? dates.indexOf(v.createdAt) !== -1 : true; }).length;
    var grammarDone = s.english.grammarTopics.filter(function (g) { return g.status === 'completed'; }).length;
    var lastMock = s.english.mockExams.slice().sort(function (a, b) { return a.date.localeCompare(b.date); }).pop();
    var mockScore = lastMock ? (lastMock.totalScore + '/990 (' + lastMock.date + ')') : 'N/A';

    // C12 Tech & 17c
    var deepMin = u.sum(time7.filter(function (t) { return t.category === 'deep_work' || t.category === 'programming' || t.category === 'video_17c'; }).map(function (t) { return t.durationMin; }));
    var templates7 = prod7.filter(function (p) { return p.type === 'template' || p.type === 'upsell'; }).length;
    var videos7 = prod7.filter(function (p) { return p.type === 'video'; }).length;
    var tasksDone7 = s.tasks.filter(function (tk) { return tk.completedAt && dates.indexOf(tk.completedAt.slice(0, 10)) !== -1; }).length;

    // C10/C11 Finance MTD
    var monthTx = s.finance.transactions.filter(function (tx) { return tx.date && tx.date.slice(0, 7) === month; });
    var familyMtd = u.sum(monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'family'; }).map(function (tx) { return tx.amount; }));
    var selfMtd = u.sum(monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'self_earned'; }).map(function (tx) { return tx.amount; }));
    var expMtd = u.sum(monthTx.filter(function (tx) { return tx.type === 'expense'; }).map(function (tx) { return tx.amount; }));
    var emGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'emergency3m'; });
    var exitGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'exit6m'; });
    var emAmt = emGoal ? Number(emGoal.currentAmount) || 0 : 0;
    var exitAmt = exitGoal ? Number(exitGoal.currentAmount) || 0 : 0;

    // Deviation Alerts
    var activeAlerts = LifeOS.core.alerts.evaluate(end);
    var alertLines = activeAlerts.length
      ? activeAlerts.map(function (a) {
          return '- [' + a.severity.toUpperCase() + ' | ' + a.cluster + '] ' + a.title + ' (' + a.actualVsTarget + ') → ' + a.recommendation;
        }).join('\n')
      : '- Không có cảnh báo lệch pha nào trong 7 ngày qua.';

    // Procrastination patterns & Stoic highlights
    var trigCounts = {};
    proc7.forEach(function (p) {
      var k = (p.trigger || 'Không rõ').trim();
      trigCounts[k] = (trigCounts[k] || 0) + 1;
    });
    var topTriggers = Object.keys(trigCounts).sort(function (a, b) { return trigCounts[b] - trigCounts[a]; }).slice(0, 3);
    var trigLines = topTriggers.length
      ? topTriggers.map(function (k) { return '- Trì hoãn: "' + k + '" (' + trigCounts[k] + ' lần)'; })
      : ['- Chưa ghi nhận cơn trì hoãn nào trong tuần.'];

    var stoicHighlights = mood7.filter(function (m) { return m.stoicWon || m.stoicFix; }).slice(-3).map(function (m) {
      return '- [' + m.date + '] ' + (m.stoicWon ? 'Thắng: ' + m.stoicWon + ' | ' : '') + (m.stoicFix ? 'Sửa: ' + m.stoicFix : '');
    });
    if (!stoicHighlights.length) stoicHighlights.push('- Chưa có bản ghi Khắc kỷ trong tuần.');

    // YAML Living Ledger fields
    var focusGoal = (s.goals || []).find(function (g) { return g.priority === 'critical' && g.status !== 'completed'; }) || s.goals[0];
    var avgBrier = u.calcAvgBrier(s.mindset.calibrationsC04);
    var activeCals = s.mindset.calibrationsC04.filter(function (c) { return c.outcome === null || c.outcome === undefined; }).length;
    var openCrit = activeAlerts.filter(function (a) { return a.severity === 'critical'; });
    var openCommitments = s.tasks.filter(function (t) { return t.status !== 'completed' && (t.priority === 'critical' || t.priority === 'high'); }).slice(0, 5)
      .map(function (t) { return '  - "Task: ' + t.title.replace(/"/g, "'") + '"'; });
    s.experiments48h.filter(function (e) { return e.status === 'running'; }).forEach(function (e) {
      openCommitments.push('  - "48h Exp: ' + e.title.replace(/"/g, "'") + '"');
    });
    var overturned = (s.profile.overturnedBeliefs || []).map(function (b) { return '  - "' + String(b).replace(/"/g, "'") + '"'; });
    var uniCoursesDone = s.education.courses.filter(function (c) { return c.status === 'passed'; }).length;

    var md = [
      '# WEEKLY AUDIT REPORT — ERYNDORATH (LIFE OS × ARCH-15)',
      '- Period: ' + start + ' -> ' + end + ' (' + dStart.label + ' -> ' + dEnd.label + ')',
      '- Days Logged: ' + daysLogged + '/7',
      s.isDemoMode ? '- Mode: [DEMO MODE — DỮ LIỆU MÔ PHỎNG]' : '- Mode: PRODUCTION (Dữ liệu thật)',
      '',
      '## 1. METRICS SNAPSHOT (7 DAYS REAL DATA)',
      '- [C01] Sleep: Avg ' + avgSleep + 'h | Late (>23:30): ' + lateDays + ' days | Caffeine >14h: ' + cafDays + ' days | Skipped Breakfast: ' + skipB + ' days | Workouts: ' + workouts + '/4 | Morning Walk: ' + walkDays + ' days',
      '- [C01] Appearance: Skincare/Wash: ' + washDays + '/7 | Back-Sleep & Posture: ' + postureDays + '/7 | Weight: ' + latestWeight + ' kg',
      '- [C05] TikTok Guard: Avg ' + tkAvg + ' min/day | Days >30m: ' + tkOver + ' | Out-of-window: ' + tkOut + ' | Procrastination Triggers Logged: ' + proc7.length,
      '- [C14] English (TOEIC 650+): Total ' + engTotal + ' min (' + engDaysCount + '/7 days) | New SRS Cards: ' + newVocab + ' | Grammar Completed: ' + grammarDone + ' | Mock Score: ' + mockScore,
      '- [C12] Tech & 17c Output: Debug Logs: ' + dbg7.length + '/3 | Deep Work: ' + (deepMin / 60).toFixed(1) + 'h | Templates/Updates: ' + templates7 + ' | Short Videos Published: ' + videos7 + ' | Uni Exams/Tasks Done: ' + tasksDone7,
      '- [C10/C11] Finance (Month-to-Date ' + month + '): Family Support: ' + u.formatVND(familyMtd) + ' | Self-Earned (17c): ' + u.formatVND(selfMtd) + ' / ' + u.formatVND(s.profile.targets.monthlyIncomeTarget) + ' | Expenses: ' + u.formatVND(expMtd) + ' / ' + u.formatVND(s.profile.targets.monthlyLivingCost) + ' | Emergency Fund: ' + u.formatVND(emAmt) + ' / ' + u.formatVND(s.profile.targets.emergency3mTarget),
      '',
      '## 2. ACTIVE DEVIATION ALERTS',
      alertLines,
      '',
      '## 3. TOP PROCRASTINATION PATTERNS & STOIC HIGHLIGHTS',
      trigLines.join('\n'),
      stoicHighlights.join('\n'),
      '',
      '## 4. AUTO-GENERATED LIVING LEDGER (C15)',
      '```yaml',
      'ledger_version: "4.0"',
      'owner_handle: "' + s.profile.handle + '"',
      'updated_at: "' + end + '"',
      'core_focus_crux_C09: "' + (focusGoal ? focusGoal.title.replace(/"/g, "'") : 'Chưa thiết lập') + '"',
      'explicit_exclusions_C09:',
      '  - "TikTok > 30p/ngày hoặc ngoài khung 19:30-20:00"',
      '  - "Cà phê sau 14:00 & bỏ bữa sáng"',
      '  - "Học HSK trước khi đạt TOEIC 650+"',
      '  - "Cờ bạc, vùng xám, nợ/đòn bẩy, ôm hàng [C11]"',
      'metrics_snapshot:',
      '  C01_hardware_load: "Sleep Avg ' + avgSleep + 'h, Late ' + lateDays + 'd, Workouts ' + workouts + '/4, Weight ' + latestWeight + 'kg [' + (health7.length ? 'Xác minh' : 'Thiếu dữ liệu') + ']"',
      '  C04_calibration_log: "Active: ' + activeCals + ' | Avg Brier: ' + (avgBrier === null ? 'N/A' : avgBrier.toFixed(4)) + '"',
      '  C05_C07_behavior_gap: "TikTok >30m: ' + tkOver + 'd | Top trigger: ' + (topTriggers[0] || 'None').replace(/"/g, "'") + '"',
      '  C10_value_vs_cost: "Self-Earned MTD ' + u.formatVND(selfMtd) + ' / 5.000.000₫ | Expenses ' + u.formatVND(expMtd) + ' / 3.300.000₫"',
      '  C11_ruin_barriers: "Emergency ' + u.formatVND(emAmt) + ' / 9.900.000₫ | Exit ' + u.formatVND(exitAmt) + ' / 19.800.000₫ | Debt = 0"',
      '  C12_C13_moat_exit: "DebugLogs ' + dbg7.length + '/3 | 17c Published ' + prod7.length + ' | Uni Passed ' + uniCoursesDone + '/' + s.education.courses.length + '"',
      '  C14_deliberate_practice: "EN ' + engTotal + 'm | SRS total ' + s.english.vocabCards.length + ' | Zettelkasten ' + s.zettelkasten.length + '"',
      'open_contradictions:',
      openCrit.length ? openCrit.map(function (c) { return '  - "[' + c.cluster + '] ' + c.title.replace(/"/g, "'") + '"'; }).join('\n') : '  - "Không có mâu thuẫn nghiêm trọng đang mở"',
      'active_commitments:',
      openCommitments.length ? openCommitments.join('\n') : '  - "Chưa có cam kết ưu tiên cao mở"',
      'overturned_beliefs:',
      overturned.length ? overturned.join('\n') : '  - "Chưa ghi nhận"',
      '```'
    ].join('\n');

    return {
      start: start,
      end: end,
      daysLogged: daysLogged,
      alertsCount: activeAlerts.length,
      markdown: md
    };
  }

  LifeOS.core.auditExporter = {
    buildReport: buildReport
  };
})(window.LifeOS);
