/* ==========================================================================
   LIFE OS × ARCH-15 — Deviation Alert Engine (8 Mathematical Rules)
   Evaluates ONLY on days with actual logged data in the last 7 days
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function evaluate(endDate) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var today = endDate || u.todayStr();
    var weekDates = u.getLastNDates(7, today);
    var month = today.slice(0, 7);
    var alerts = [];
    var t = s.profile.targets || {};

    // Filter 7-day logs
    var health7 = (s.healthLogs || []).filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var tiktok7 = (s.mindset.tiktokLogs || []).filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var eng7 = (s.english.studySessions || []).filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var fit7 = (s.fitness.logs || []).filter(function (l) { return weekDates.indexOf(l.date) !== -1 && (l.durationMin > 0 || (l.exercisesDone && l.exercisesDone.length)); });
    var time7 = (s.timeLogs || []).filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var dbg7 = (s.programming.debugLogs || []).filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var prod7 = (s.programming.products17c || []).filter(function (p) { return p.publishedAt && weekDates.indexOf(p.publishedAt) !== -1; });

    // Rule 1: [CRITICAL | C01 Sleep Drift]
    if (health7.length > 0) {
      var lateDays = health7.filter(function (l) { return u.isSleepLate(l.sleepStart); }).length;
      var avgDur = u.avg(health7.map(function (l) { return Number(l.durationHours) || 0; }));
      if (lateDays >= 2 || avgDur < 7.0) {
        alerts.push({
          id: 'al_c01_sleep',
          severity: 'critical',
          cluster: 'C01',
          title: 'Sleep Drift — Lệch nhịp sinh học',
          actualVsTarget: 'Ngủ muộn (>23:30): ' + lateDays + '/' + health7.length + ' ngày | TB: ' + avgDur.toFixed(1) + 'h / 7.5h',
          actionRoute: 'health',
          recommendation: 'Cắm sạc điện thoại cách giường 2m từ 22:00 và kéo giờ ngủ sớm hơn 30 phút mỗi 2 ngày về mốc 22:30.'
        });
      }
    }

    // Rule 2: [WARNING | C01 Caffeine & Breakfast]
    if (health7.length > 0) {
      var cafDays = health7.filter(function (l) { return l.caffeineAfter14 === true; }).length;
      var skipBDays = health7.filter(function (l) { return l.skippedBreakfast === true; }).length;
      if (cafDays >= 1 || skipBDays >= 2) {
        alerts.push({
          id: 'al_c01_caf_bf',
          severity: 'warning',
          cluster: 'C01',
          title: 'Caffeine sau 14:00 hoặc Bỏ bữa sáng',
          actualVsTarget: 'Cà phê >14h: ' + cafDays + ' ngày | Bỏ bữa sáng: ' + skipBDays + ' ngày',
          actionRoute: 'health',
          recommendation: 'Cắt 100% cà phê sau ' + (t.caffeineCutoff || '14:00') + ' để bảo vệ giấc ngủ sâu; ăn sáng đủ đạm ngay khung 06:00–06:30.'
        });
      }
    }

    // Rule 3: [CRITICAL | C05 TikTok Breach]
    if (tiktok7.length > 0) {
      var over30 = tiktok7.filter(function (l) { return (Number(l.minutes) || 0) > (t.tiktokLimitMin || 30); }).length;
      var outsideWin = tiktok7.filter(function (l) { return l.insideAllowedWindow === false; }).length;
      if (over30 >= 2 || outsideWin >= 2) {
        alerts.push({
          id: 'al_c05_tiktok',
          severity: 'critical',
          cluster: 'C05',
          title: 'TikTok Breach — Vượt rào chắn chú ý',
          actualVsTarget: 'Vượt 30p: ' + over30 + ' ngày | Mở ngoài khung 19:30–20:00: ' + outsideWin + ' lần',
          actionRoute: 'mindset',
          recommendation: 'Khuyến nghị kích hoạt khóa/xóa app TikTok 14 ngày ngay lập tức và chuyển sang nạp Khắc kỷ từ sách gốc 20p/tối.'
        });
      }
    }

    // Distinct logged days across core execution trackers
    var loggedDaysSet = {};
    health7.forEach(function (l) { loggedDaysSet[l.date] = true; });
    tiktok7.forEach(function (l) { loggedDaysSet[l.date] = true; });
    eng7.forEach(function (l) { loggedDaysSet[l.date] = true; });
    (s.habitLogs || []).forEach(function (l) { if (weekDates.indexOf(l.date) !== -1) loggedDaysSet[l.date] = true; });
    var loggedDaysList = weekDates.filter(function (d) { return loggedDaysSet[d]; });
    var totalLoggedDays = loggedDaysList.length;

    // Rule 4: [CRITICAL | C14 English Risk]
    if (totalLoggedDays >= 2) {
      var engByDate = {};
      eng7.forEach(function (e) { engByDate[e.date] = (engByDate[e.date] || 0) + (Number(e.durationMin) || 0); });
      var totalEngMin = u.sum(Object.keys(engByDate).map(function (k) { return engByDate[k]; }));
      var maxConsecMiss = 0;
      var curMiss = 0;
      loggedDaysList.forEach(function (d) {
        if ((engByDate[d] || 0) <= 0) {
          curMiss += 1;
          if (curMiss > maxConsecMiss) maxConsecMiss = curMiss;
        } else {
          curMiss = 0;
        }
      });
      if (maxConsecMiss >= 2 || (totalLoggedDays >= 5 && totalEngMin < 250)) {
        alerts.push({
          id: 'al_c14_english',
          severity: 'critical',
          cluster: 'C14',
          title: 'English Risk — Đứt chuỗi TOEIC 650+',
          actualVsTarget: 'Bỏ liên tiếp: ' + maxConsecMiss + ' ngày | Tổng tuần: ' + totalEngMin + 'p / 250p+',
          actionRoute: 'english',
          recommendation: 'Áp lại Luật Premack: KHÓA dự án Web/AI cho tới khi chạy xong đồng hồ 50p Tiếng Anh (15p SRS + 20p Grammar + 15p Dictation).'
        });
      }
    }

    // Rule 5: [WARNING | C01 Fitness Consistency]
    if (totalLoggedDays >= 5 && fit7.length < 3) {
      alerts.push({
        id: 'al_c01_fitness',
        severity: 'warning',
        cluster: 'C01',
        title: 'Fitness Consistency — Thiếu buổi tập',
        actualVsTarget: 'Đã tập: ' + fit7.length + ' / ' + (t.fitnessWeeklyTarget || 4) + ' buổi (trong ' + totalLoggedDays + ' ngày có log)',
        actionRoute: 'fitness',
        recommendation: 'Chốt tối thiểu 1 buổi Calisthenics 40p ngay khung 07:20–08:05 để duy trì giải nén cột sống và vóc dáng gọn.'
      });
    }

    // Rule 6: [CRITICAL | C11 Finance & Veto Guard]
    var monthTx = (s.finance.transactions || []).filter(function (tx) { return tx.date && tx.date.slice(0, 7) === month; });
    var monthExpense = u.sum(monthTx.filter(function (tx) { return tx.type === 'expense'; }).map(function (tx) { return tx.amount; }));
    var monthSelfEarned = u.sum(monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'self_earned'; }).map(function (tx) { return tx.amount; }));
    var unallocatedSelf = monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'self_earned' && !tx.allocated; });
    var emGoal = (s.finance.savingsGoals || []).find(function (g) { return g.key === 'emergency3m' || g.id === 'sg_emergency3m'; });
    var emContribFromRule = emGoal ? u.sum((emGoal.contributions || []).filter(function (c) { return c.date && c.date.slice(0, 7) === month; }).map(function (c) { return c.amount; })) : 0;

    if (monthExpense > (t.monthlyLivingCost || 3300000)) {
      alerts.push({
        id: 'al_c11_overbudget',
        severity: 'critical',
        cluster: 'C11',
        title: '[VETO — C11] Vượt trần chi tiêu sinh hoạt tháng',
        actualVsTarget: u.formatVND(monthExpense) + ' / ' + u.formatVND(t.monthlyLivingCost || 3300000),
        actionRoute: 'finance',
        recommendation: 'Dừng ngay mọi khoản chi không thiết yếu, rà soát lại danh mục Ăn uống & Khác trong tháng ' + month + '.'
      });
    } else if (unallocatedSelf.length > 0 || (monthSelfEarned > 0 && emContribFromRule < Math.round(monthSelfEarned * 0.5) - 1000)) {
      alerts.push({
        id: 'al_c11_alloc',
        severity: 'critical',
        cluster: 'C11',
        title: '[VETO — C11] Thu nhập tự kiếm chưa trích đủ 50% Quỹ dự phòng',
        actualVsTarget: 'Đã trích tháng này: ' + u.formatVND(emContribFromRule) + ' / ' + u.formatVND(Math.round(monthSelfEarned * 0.5)),
        actionRoute: 'finance',
        recommendation: 'Vào Tài chính và bấm áp dụng bộ chia tự động 50/15/15/20 cho khoản thu nhập tự kiếm chưa phân bổ.'
      });
    }

    // Rule 7: [WARNING | C12 Pseudo-Productivity]
    var devMins = u.sum(time7.filter(function (l) {
      return l.category === 'programming' || l.category === 'deep_work' || l.linkedModule === 'm11';
    }).map(function (l) { return l.durationMin; }));
    if (devMins >= 240 && dbg7.length < 2 && prod7.length === 0) {
      alerts.push({
        id: 'al_c12_pseudo',
        severity: 'warning',
        cluster: 'C12',
        title: 'Pseudo-Productivity — Tối ưu trong vùng an toàn',
        actualVsTarget: 'Deep Work: ' + (devMins / 60).toFixed(1) + 'h | Debug Logs: ' + dbg7.length + '/2 | Đầu ra 17c mới: ' + prod7.length,
        actionRoute: 'programming',
        recommendation: 'Thiếu đầu ra thực địa. Đóng gói ngay 1 Template Web hoặc đăng 1 video ngắn, và ghi >= 2 Debug Logs.'
      });
    }

    // Rule 8: [INFO/WARN | C04 Calibration & 48h Exp Overdue]
    var overdueCal = (s.mindset.calibrationsC04 || []).filter(function (c) {
      return (c.outcome === null || c.outcome === undefined) && c.verifyByDate && c.verifyByDate < today;
    });
    var overdueExp = (s.experiments48h || []).filter(function (ep) {
      return ep.status === 'running' && ep.endDate && ep.endDate < today;
    });
    if (overdueCal.length > 0 || overdueExp.length > 0) {
      alerts.push({
        id: 'al_c04_overdue',
        severity: 'info',
        cluster: 'C04',
        title: 'Có dự báo C04 / Thực nghiệm 48h quá hạn chưa chốt',
        actualVsTarget: 'Dự báo quá hạn: ' + overdueCal.length + ' | Thực nghiệm quá hạn: ' + overdueExp.length,
        actionRoute: overdueCal.length >= overdueExp.length ? 'mindset' : 'goals',
        recommendation: 'Đóng kết quả thật (Đạt/Hỏng) để hệ thống tự tính Brier Score và cập nhật vòng lặp phản hồi.'
      });
    }

    // Sort: critical -> warning -> info
    var rank = { critical: 0, warning: 1, info: 2 };
    alerts.sort(function (a, b) { return rank[a.severity] - rank[b.severity]; });
    return alerts;
  }

  LifeOS.core.alerts = {
    evaluate: evaluate
  };
})(window.LifeOS);
