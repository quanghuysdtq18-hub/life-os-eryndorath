/* ==========================================================================
   LIFE OS × ARCH-15 — M05: Health & Sleep Tracker (C01)
   Shift 02:00 → 22:30 (30m/2d) | Caffeine Cutoff 14:00 | 3 Meals | 2-2.5L Water
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var logs = (s.healthLogs || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    var recent7 = logs.filter(function (l) { return u.getLastNDates(7).indexOf(l.date) !== -1; });

    var avgDur = recent7.length ? u.avg(recent7.map(function (x) { return Number(x.durationHours) || 0; })).toFixed(1) : '—';
    var lateDays = recent7.filter(function (x) { return u.isSleepLate(x.sleepStart); }).length;
    var cafDays = recent7.filter(function (x) { return x.caffeineAfter14; }).length;
    var avgWater = recent7.length ? u.avg(recent7.map(function (x) { return Number(x.waterLiters) || 0; })).toFixed(1) : '—';

    var html = LifeOS.ui.pageHeader({
      title: 'Health & Sleep Tracker',
      badges: u.clusterBadge('C01') + '<span class="badge badge-mono">Mục tiêu 22:30 – 06:00 (7.5h)</span>',
      subtitle: 'Lộ trình dịch nhịp ngủ từ 02:00 về 22:30 (sớm 30p mỗi 2 ngày). Cắt 100% cà phê sau 14:00, đủ 3 bữa, 2–2.5L nước lọc.',
      actions: '<button class="btn btn-primary" id="btnAddHealthLog">' + ic('plus', 14) + ' Ghi ngày hôm nay</button>'
    });

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">TB Giờ ngủ (7 ngày)</div><div class="kpi-value">' + avgDur + (avgDur !== '—' ? 'h' : '') + '</div><div class="kpi-sub">Ngưỡng cảnh báo: &lt; 7.0h</div></div>' +
      '<div class="kpi-card ' + (lateDays >= 2 ? 'accent-red' : 'accent-green') + '"><div class="kpi-label">Ngày ngủ muộn (&gt;23:30)</div><div class="kpi-value">' + lateDays + '</div><div class="kpi-sub">Trên ' + recent7.length + ' ngày đã log</div></div>' +
      '<div class="kpi-card ' + (cafDays >= 1 ? 'accent-amber' : 'accent-green') + '"><div class="kpi-label">Cà phê sau 14:00</div><div class="kpi-value">' + cafDays + '</div><div class="kpi-sub">Mục tiêu cứng: 0 ngày/tuần</div></div>' +
      '<div class="kpi-card accent-cyan"><div class="kpi-label">TB Nước lọc</div><div class="kpi-value">' + avgWater + (avgWater !== '—' ? 'L' : '') + '</div><div class="kpi-sub">Mục tiêu: 2.0 – 2.5 L/ngày</div></div>' +
    '</div>';

    html += '<div class="grid-2 mb-4">' +
      '<div class="card"><div class="card-header"><span class="card-title">' + ic('moon', 14) + ' Thời lượng ngủ 14 ngày (giờ)</span></div><div class="chart-box" id="hlDurChart"></div></div>' +
      '<div class="card"><div class="card-header"><span class="card-title">' + ic('droplet', 14) + ' Lượng nước lọc 14 ngày (Lít)</span></div><div class="chart-box" id="hlWaterChart"></div></div>' +
    '</div>';

    html += '<div class="card"><div class="card-header"><span class="card-title">' + ic('list', 14) + ' Nhật ký Sức khỏe (' + logs.length + ' bản ghi)</span></div>';
    if (!logs.length) {
      html += LifeOS.ui.emptyState('heartPulse', 'Chưa có nhật ký sức khỏe nào', 'Ghi lại giờ ngủ, cà phê, bữa sáng và nước lọc để hệ thống tự động theo dõi nhịp sinh học C01.',
        '<button class="btn btn-primary btn-sm" id="btnAddHealthEmpty">' + ic('plus', 13) + ' Ghi ngày đầu tiên</button>');
    } else {
      html += '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr>' +
        '<th>Ngày</th><th>Ngủ → Dậy</th><th class="num">Thời lượng</th><th>Cà phê &gt;14h</th><th>Bữa ăn</th><th class="num">Nước</th><th>Năng lượng</th><th class="num">Thao tác</th>' +
      '</tr></thead><tbody>' + logs.map(function (l) {
        var late = u.isSleepLate(l.sleepStart);
        return '<tr>' +
          '<td data-label="Ngày" class="mono">' + u.formatDateVN(l.date) + '</td>' +
          '<td data-label="Ngủ → Dậy" class="mono ' + (late ? 'text-danger' : 'text-success') + '">' + u.esc(l.sleepStart + ' → ' + l.sleepEnd) + '</td>' +
          '<td data-label="Thời lượng" class="num">' + Number(l.durationHours).toFixed(1) + 'h</td>' +
          '<td data-label="Cà phê >14h">' + (l.caffeineAfter14 ? '<span class="badge badge-danger">Vi phạm</span>' : '<span class="badge badge-success">Sạch</span>') + '</td>' +
          '<td data-label="Bữa ăn">' + l.mealsCount + ' bữa' + (l.skippedBreakfast ? ' <span class="badge badge-warning">Bỏ sáng</span>' : '') + (l.sugaryDrink ? ' <span class="badge badge-danger">Đường</span>' : '') + '</td>' +
          '<td data-label="Nước" class="num">' + Number(l.waterLiters || 0).toFixed(1) + 'L</td>' +
          '<td data-label="Năng lượng" class="mono">' + (l.wakeEnergy || 3) + '/5</td>' +
          '<td data-label="Thao tác" class="num"><button class="btn btn-ghost btn-icon btn-sm" data-edit-hl="' + l.id + '">' + ic('edit', 13) + '</button>' +
            '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-hl="' + l.id + '">' + ic('trash', 13) + '</button></td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
    }
    html += '</div>' + LifeOS.ui.healthDisclaimer();

    container.innerHTML = html;
  }

  function openHealthModal(existing) {
    var u = LifeOS.core.utils;
    var d = existing || {
      date: u.todayStr(), sleepStart: '22:30', sleepEnd: '06:00', wakeEnergy: 4,
      caffeineAfter14: false, mealsCount: 3, skippedBreakfast: false, sugaryDrink: false, waterLiters: 2.2, notes: ''
    };
    LifeOS.ui.openModal({
      title: existing ? 'Sửa nhật ký Sức khỏe' : 'Ghi nhật ký Sức khỏe & Giấc ngủ',
      icon: 'heartPulse',
      body: '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="hm_date" value="' + d.date + '"/></div>' +
        '<div class="form-group"><label class="form-label">Năng lượng khi dậy (1–5)</label><input type="number" class="input mono" id="hm_en" min="1" max="5" value="' + d.wakeEnergy + '"/></div>' +
        '<div class="form-group"><label class="form-label">Giờ đi ngủ</label><input type="time" class="input mono" id="hm_st" value="' + d.sleepStart + '"/></div>' +
        '<div class="form-group"><label class="form-label">Giờ thức dậy</label><input type="time" class="input mono" id="hm_ed" value="' + d.sleepEnd + '"/></div>' +
        '<div class="form-group"><label class="form-label">Số bữa ăn</label><input type="number" class="input mono" id="hm_meals" min="0" max="6" value="' + d.mealsCount + '"/></div>' +
        '<div class="form-group"><label class="form-label">Nước lọc (Lít)</label><input type="number" step="0.1" class="input mono" id="hm_water" value="' + d.waterLiters + '"/></div>' +
        '<div class="form-group full"><div class="row-wrap" style="gap:14px;">' +
          '<label class="checkbox-row"><input type="checkbox" id="hm_caf"' + (d.caffeineAfter14 ? ' checked' : '') + '/><span>Có uống cà phê sau 14:00</span></label>' +
          '<label class="checkbox-row"><input type="checkbox" id="hm_skip"' + (d.skippedBreakfast ? ' checked' : '') + '/><span>Bỏ bữa sáng</span></label>' +
          '<label class="checkbox-row"><input type="checkbox" id="hm_sug"' + (d.sugaryDrink ? ' checked' : '') + '/><span>Uống nước ngọt</span></label>' +
        '</div></div>' +
        '<div class="form-group full"><label class="form-label">Ghi chú</label><textarea class="textarea" id="hm_notes">' + u.esc(d.notes || '') + '</textarea></div>' +
      '</div>',
      footer: '<button class="btn" id="hmCancel">Hủy</button><button class="btn btn-primary" id="hmSave">Lưu nhật ký</button>',
      onMount: function () {
        document.getElementById('hmCancel').onclick = LifeOS.ui.closeModal;
        document.getElementById('hmSave').onclick = function () {
          var date = document.getElementById('hm_date').value || u.todayStr();
          var st = document.getElementById('hm_st').value || '22:30';
          var ed = document.getElementById('hm_ed').value || '06:00';
          var item = {
            id: existing ? existing.id : u.uuid('hl'),
            date: date, sleepStart: st, sleepEnd: ed, durationHours: u.calcSleepDuration(st, ed),
            wakeEnergy: Number(document.getElementById('hm_en').value) || 3,
            caffeineAfter14: document.getElementById('hm_caf').checked,
            mealsCount: Number(document.getElementById('hm_meals').value) || 3,
            skippedBreakfast: document.getElementById('hm_skip').checked,
            sugaryDrink: document.getElementById('hm_sug').checked,
            waterLiters: Number(document.getElementById('hm_water').value) || 0,
            notes: document.getElementById('hm_notes').value.trim()
          };
          LifeOS.core.store.mutate(function (storeState) {
            LifeOS.core.store.upsertByDate(storeState.healthLogs, date, item);
          });
          LifeOS.ui.closeModal();
          LifeOS.ui.toast('Đã lưu Sức khỏe', date + ' · ' + item.durationHours.toFixed(1) + 'h ngủ', 'success');
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var dates14 = u.getLastNDates(14);
    var labels = dates14.map(function (d) { return u.formatDateShort(d); });

    LifeOS.core.charts.renderLineChart(document.getElementById('hlDurChart'), {
      labels: labels, height: 190, minY: 4, maxY: 10, targetLine: 7.5, targetLabel: '7.5h',
      formatValue: function (v) { return v.toFixed(1) + 'h'; },
      emptyMessage: 'Chưa có dữ liệu giấc ngủ.',
      series: [{ name: 'Thời lượng ngủ', color: '#3B82F6', data: dates14.map(function (d) {
        var f = s.healthLogs.find(function (x) { return x.date === d; });
        return f ? Number(f.durationHours) : null;
      }) }]
    });

    LifeOS.core.charts.renderBarChart(document.getElementById('hlWaterChart'), {
      labels: labels, height: 190, targetLine: 2.2, targetLabel: '2.2L',
      formatValue: function (v) { return v.toFixed(1) + 'L'; },
      emptyMessage: 'Chưa có dữ liệu nước lọc.',
      series: [{ name: 'Nước lọc (L)', color: '#06B6D4', data: dates14.map(function (d) {
        var f = s.healthLogs.find(function (x) { return x.date === d; });
        return f ? Number(f.waterLiters) : 0;
      }) }]
    });

    document.getElementById('btnAddHealthLog').onclick = function () { openHealthModal(null); };
    var emp = document.getElementById('btnAddHealthEmpty');
    if (emp) emp.onclick = function () { openHealthModal(null); };
    container.querySelectorAll('[data-edit-hl]').forEach(function (b) {
      b.onclick = function () {
        var found = s.healthLogs.find(function (x) { return x.id === b.getAttribute('data-edit-hl'); });
        if (found) openHealthModal(found);
      };
    });
    container.querySelectorAll('[data-del-hl]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-del-hl');
        LifeOS.core.store.mutate(function (st) { st.healthLogs = st.healthLogs.filter(function (x) { return x.id !== id; }); });
        LifeOS.core.router.refresh();
      };
    });
  }

  LifeOS.modules.m05 = { render: render, afterRender: afterRender };
})(window.LifeOS);
