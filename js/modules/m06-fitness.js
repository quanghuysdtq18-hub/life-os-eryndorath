/* ==========================================================================
   LIFE OS × ARCH-15 — M06: Fitness & Calisthenics 4-Day Split (C01)
   Decompression / Lean V-Taper 55–57kg | Morning Walk 20p | Pull-up Unlock
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var logs = (s.fitness.logs || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    var weekDates = u.getLastNDates(7);
    var workouts7 = logs.filter(function (l) { return weekDates.indexOf(l.date) !== -1 && (l.exercisesDone || []).length > 0; }).length;
    var walks7 = logs.filter(function (l) { return weekDates.indexOf(l.date) !== -1 && l.walkSun20m; }).length;
    var latestW = logs.find(function (l) { return l.weightKg; });
    var latestH = logs.find(function (l) { return l.heightCm; });
    var wVal = latestW ? Number(latestW.weightKg) : s.profile.baselineStats.weightKg;
    var hVal = latestH ? Number(latestH.heightCm) : s.profile.baselineStats.heightCm;
    var bmi = u.calcBMI(wVal, hVal);

    var html = LifeOS.ui.pageHeader({
      title: 'Fitness & Calisthenics',
      badges: u.clusterBadge('C01') + '<span class="badge badge-mono">Mục tiêu Lean 55–57kg</span>',
      subtitle: 'Tối ưu giải nén cột sống, mở vai chữ V, vóc dáng gọn mặc đồ đẹp tại phòng trọ (4 buổi/tuần + đi bộ nắng sáng).',
      actions: '<label class="row fs-xs" style="gap:6px;padding:0 8px;border:1px solid var(--border-subtle);border-radius:6px;height:34px;">' +
        '<input type="checkbox" id="chkPullupBar"' + (s.fitness.pullupBarOwned ? ' checked' : '') + '/><span>Đã mua xà đơn (300k)</span></label>' +
        '<button class="btn btn-primary" id="btnLogWorkout">' + ic('plus', 14) + ' Ghi buổi tập</button>'
    });

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Buổi tập (7 ngày)</div><div class="kpi-value">' + workouts7 + '<span class="fs-xs text-muted"> / 4</span></div><div class="kpi-sub">T2 / T3 / T5 / T6</div></div>' +
      '<div class="kpi-card accent-cyan"><div class="kpi-label">Đi bộ nắng sáng 20p</div><div class="kpi-value">' + walks7 + ' ngày</div><div class="kpi-sub">Trước 9h lấy Vitamin D</div></div>' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">Cân nặng hiện tại</div><div class="kpi-value">' + wVal.toFixed(1) + ' kg</div><div class="kpi-sub">Nền: 52.0kg → Mục tiêu: 55–57kg</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Chiều cao / BMI</div><div class="kpi-value">' + hVal + ' cm</div><div class="kpi-sub">BMI tự theo dõi: ' + bmi + '</div></div>' +
    '</div>';

    // 4-Day Split Templates
    html += '<div class="grid-3 mb-4">' + s.fitness.templates.map(function (tpl) {
      return '<div class="card stack-sm">' +
        '<div class="row-between"><span class="badge badge-primary badge-mono">' + u.esc((tpl.days || []).join(' · ')) + '</span><span class="mono fs-xs text-muted">' + tpl.durationMin + 'p</span></div>' +
        '<h3 class="fs-sm fw-700">' + u.esc(tpl.name) + '</h3>' +
        '<div class="stack-sm" style="gap:5px;flex:1;">' + tpl.exercises.map(function (ex) {
          var locked = ex.unlockWhen && !s.fitness.pullupBarOwned;
          return '<div class="row-between fs-xs" style="padding:5px 8px;border-radius:6px;background:var(--bg-input);border:1px solid var(--border-subtle);' + (locked ? 'opacity:0.6;' : '') + '">' +
            '<span>' + (locked ? ic('lock', 11) + ' ' : '') + u.esc(ex.name) + (locked ? ' <span class="text-warning">(Mở khi có xà đơn)</span>' : '') + '</span>' +
            '<span class="mono text-secondary">' + u.esc(ex.target) + '</span></div>';
        }).join('') + '</div>' +
        '<button class="btn btn-sm mt-2" data-start-tpl="' + tpl.id + '">' + ic('check', 13) + ' Log hoàn thành buổi này</button>' +
      '</div>';
    }).join('') + '</div>';

    html += '<div class="grid-12">' +
      '<div class="card col-5"><div class="card-header"><span class="card-title">' + ic('trendingUp', 14) + ' Biến thiên cân nặng (kg)</span></div><div class="chart-box" id="fitWeightChart"></div></div>' +
      '<div class="card col-7"><div class="card-header"><span class="card-title">' + ic('list', 14) + ' Lịch sử tập luyện (' + logs.length + ')</span></div>' +
        (logs.length
          ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Ngày</th><th class="num">Thời lượng</th><th>Đi bộ 20p</th><th class="num">Cân nặng</th><th>Bài tập / Cảm giác</th><th class="num">Xóa</th></tr></thead><tbody>' +
            logs.map(function (l) {
              return '<tr><td data-label="Ngày" class="mono">' + u.formatDateVN(l.date) + '</td>' +
                '<td data-label="Thời lượng" class="num">' + (l.durationMin || 0) + 'p</td>' +
                '<td data-label="Đi bộ">' + (l.walkSun20m ? '<span class="badge badge-success">Có</span>' : '<span class="badge">Không</span>') + '</td>' +
                '<td data-label="Cân nặng" class="num">' + (l.weightKg ? Number(l.weightKg).toFixed(1) + 'kg' : '—') + '</td>' +
                '<td data-label="Ghi chú" class="fs-xs text-secondary">' + u.esc((l.exercisesDone || []).join(', ') || l.feeling || '—') + '</td>' +
                '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-fit="' + l.id + '">' + ic('trash', 13) + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
          : LifeOS.ui.emptyState('dumbbell', 'Chưa có buổi tập nào được ghi', 'Chọn một mẫu lịch phía trên hoặc bấm "Ghi buổi tập" sau khi xong phiên 07:20–08:05.')) +
      '</div></div>' + LifeOS.ui.healthDisclaimer();

    container.innerHTML = html;
  }

  function openWorkoutModal(templateId) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var tpl = s.fitness.templates.find(function (t) { return t.id === templateId; });
    LifeOS.ui.openModal({
      title: tpl ? ('Log: ' + tpl.name) : 'Ghi buổi tập & Chỉ số cơ thể',
      icon: 'dumbbell',
      body: '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="fm_date" value="' + u.todayStr() + '"/></div>' +
        '<div class="form-group"><label class="form-label">Thời lượng (phút)</label><input type="number" class="input mono" id="fm_dur" value="' + (tpl ? tpl.durationMin : 40) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Cân nặng (kg — tùy chọn)</label><input type="number" step="0.1" class="input mono" id="fm_w" placeholder="52.5"/></div>' +
        '<div class="form-group"><label class="form-label">Chiều cao (cm — tùy chọn)</label><input type="number" step="0.5" class="input mono" id="fm_h" placeholder="162"/></div>' +
        '<div class="form-group full"><div class="row-wrap" style="gap:16px;">' +
          '<label class="checkbox-row"><input type="checkbox" id="fm_walk"/><span>Đi bộ nắng sáng 20p</span></label>' +
          '<label class="checkbox-row"><input type="checkbox" id="fm_str" checked/><span>Giãn cơ / Giải nén cột sống</span></label>' +
        '</div></div>' +
        '<div class="form-group full"><label class="form-label">Bài tập đã thực hiện</label><textarea class="textarea" id="fm_ex">' + u.esc(tpl ? tpl.exercises.filter(function (e) { return !e.unlockWhen || s.fitness.pullupBarOwned; }).map(function (e) { return e.name; }).join(', ') : '') + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Cảm giác / Reps nổi bật</label><input class="input" id="fm_feel" placeholder="Chống đẩy 4x12, vai mở thoáng..."/></div>' +
      '</div>',
      footer: '<button class="btn" id="fmCancel">Hủy</button><button class="btn btn-primary" id="fmSave">Lưu buổi tập</button>',
      onMount: function () {
        document.getElementById('fmCancel').onclick = LifeOS.ui.closeModal;
        document.getElementById('fmSave').onclick = function () {
          var date = document.getElementById('fm_date').value || u.todayStr();
          var exRaw = document.getElementById('fm_ex').value.trim();
          var exArr = exRaw ? exRaw.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
          LifeOS.core.store.mutate(function (st) {
            LifeOS.core.store.upsertByDate(st.fitness.logs, date, {
              id: u.uuid('ft'), date: date, templateId: templateId || '',
              durationMin: Number(document.getElementById('fm_dur').value) || 0,
              exercisesDone: exArr,
              walkSun20m: document.getElementById('fm_walk').checked,
              stretchDone: document.getElementById('fm_str').checked,
              weightKg: document.getElementById('fm_w').value ? Number(document.getElementById('fm_w').value) : null,
              heightCm: document.getElementById('fm_h').value ? Number(document.getElementById('fm_h').value) : null,
              feeling: document.getElementById('fm_feel').value.trim()
            });
            var h4 = st.habits.find(function (h) { return h.code === 'H4'; });
            if (h4 && (exArr.length || document.getElementById('fm_walk').checked)) {
              var idx = st.habitLogs.findIndex(function (l) { return l.habitId === h4.id && l.date === date; });
              if (idx >= 0) st.habitLogs[idx].status = 'completed';
              else st.habitLogs.push({ id: u.uuid('hb'), habitId: h4.id, date: date, status: 'completed' });
            }
          }, { recomputeStreaks: true });
          LifeOS.ui.closeModal();
          LifeOS.ui.toast('Đã lưu buổi tập', 'Đồng bộ hoàn thành thói quen H4 hôm nay.', 'success');
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var wLogs = s.fitness.logs.filter(function (l) { return l.weightKg; }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    LifeOS.core.charts.renderLineChart(document.getElementById('fitWeightChart'), {
      labels: wLogs.map(function (l) { return u.formatDateShort(l.date); }),
      height: 195, targetLine: 56, targetLabel: '56kg',
      formatValue: function (v) { return v.toFixed(1) + 'kg'; },
      emptyMessage: 'Chưa có mốc cân nặng mới nào được nhập (nền: 52kg).',
      series: [{ name: 'Cân nặng (kg)', color: '#10B981', data: wLogs.map(function (l) { return Number(l.weightKg); }) }]
    });

    document.getElementById('chkPullupBar').onchange = function (e) {
      LifeOS.core.store.mutate(function (st) { st.fitness.pullupBarOwned = e.target.checked; });
      LifeOS.ui.toast(e.target.checked ? 'Đã mở khóa bài Treo xà đơn 3×45s' : 'Đã đánh dấu chưa có xà đơn', 'Lịch tập T2 & T5 đã cập nhật.', 'info');
      LifeOS.core.router.refresh();
    };
    document.getElementById('btnLogWorkout').onclick = function () { openWorkoutModal(''); };
    container.querySelectorAll('[data-start-tpl]').forEach(function (b) {
      b.onclick = function () { openWorkoutModal(b.getAttribute('data-start-tpl')); };
    });
    container.querySelectorAll('[data-del-fit]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-del-fit');
        LifeOS.core.store.mutate(function (st) { st.fitness.logs = st.fitness.logs.filter(function (x) { return x.id !== id; }); });
        LifeOS.core.router.refresh();
      };
    });
  }

  LifeOS.modules.m06 = { render: render, afterRender: afterRender };
})(window.LifeOS);
