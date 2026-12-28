/* ==========================================================================
   LIFE OS × ARCH-15 — M16: Unified Calendar
   Merges Custom Events + Tasks + ĐH Thủy Lợi Exams + Finance Transactions
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var activeMonth = '';
  var selectedDate = '';

  function collectItemsByDate(s) {
    var u = LifeOS.core.utils;
    var map = {};
    function push(date, obj) {
      if (!date) return;
      var k = date.slice(0, 10);
      map[k] = map[k] || [];
      map[k].push(obj);
    }
    (s.calendarEvents || []).forEach(function (ev) { push(ev.date, { id: ev.id, kind: 'event', label: (ev.startTime ? ev.startTime + ' ' : '') + ev.title, raw: ev }); });
    (s.tasks || []).forEach(function (tk) { push(tk.dueDate, { id: tk.id, kind: 'task', label: tk.title, raw: tk }); });
    (s.education.exams || []).forEach(function (ex) { push(ex.date, { id: ex.id, kind: 'exam', label: 'THI: ' + ex.title, raw: ex }); });
    (s.finance.transactions || []).forEach(function (tx) { push(tx.date, { id: tx.id, kind: 'fin', label: (tx.type === 'income' ? '+' : '-') + u.formatVNDCompact(tx.amount), raw: tx }); });
    return map;
  }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    if (!activeMonth) activeMonth = u.currentMonthStr();
    if (!selectedDate) selectedDate = u.todayStr();

    var byDate = collectItemsByDate(s);
    var y = Number(activeMonth.slice(0, 4));
    var m = Number(activeMonth.slice(5, 7)) - 1;
    var firstDow = new Date(Date.UTC(y, m, 1)).getUTCDay();
    var offset = (firstDow + 6) % 7;
    var daysInM = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

    var cells = ['T2','T3','T4','T5','T6','T7','CN'].map(function (d) { return '<div class="calendar-dow">' + d + '</div>'; }).join('');
    for (var p = 0; p < offset; p++) cells += '<div class="calendar-cell is-outside"></div>';
    for (var d = 1; d <= daysInM; d++) {
      var ds = activeMonth + '-' + u.pad2(d);
      var list = byDate[ds] || [];
      var isToday = ds === u.todayStr();
      var isSel = ds === selectedDate;
      cells += '<div class="calendar-cell' + (isToday ? ' is-today' : '') + '" style="' + (isSel ? 'background:var(--bg-active);' : '') + '" data-cal-day="' + ds + '">' +
        '<span class="calendar-cell-num">' + d + '</span>' +
        list.slice(0, 3).map(function (it) {
          var cls = it.kind === 'exam' ? 'is-exam' : (it.kind === 'task' ? 'is-task' : (it.kind === 'fin' ? 'is-fin' : ''));
          return '<span class="calendar-chip ' + cls + '">' + u.esc(it.label) + '</span>';
        }).join('') +
        (list.length > 3 ? '<span class="fs-xs text-muted">+' + (list.length - 3) + '</span>' : '') +
      '</div>';
    }

    var dayItems = byDate[selectedDate] || [];

    var html = LifeOS.ui.pageHeader({
      title: 'Unified Calendar',
      badges: '<span class="badge badge-mono">Tháng ' + activeMonth + '</span>',
      subtitle: 'Hợp nhất Sự kiện riêng + Tasks + Lịch thi ĐH Thủy Lợi + Giao dịch Tài chính.',
      actions: '<button class="btn btn-icon" id="calPrev" aria-label="Tháng trước">' + ic('chevronLeft', 15) + '</button>' +
        '<button class="btn btn-sm" id="calToday">Hôm nay</button>' +
        '<button class="btn btn-icon" id="calNext" aria-label="Tháng sau">' + ic('chevronRight', 15) + '</button>' +
        '<button class="btn btn-primary" id="btnAddCalEv">' + ic('plus', 14) + ' Sự kiện</button>'
    });

    html += '<div class="grid-12">' +
      '<div class="col-8"><div class="calendar-grid">' + cells + '</div>' +
        '<div class="row-wrap mt-2 fs-xs text-muted" style="gap:12px;">' +
          '<span><span class="calendar-chip">Sự kiện</span></span>' +
          '<span><span class="calendar-chip is-task">Task</span></span>' +
          '<span><span class="calendar-chip is-exam">Lịch thi</span></span>' +
          '<span><span class="calendar-chip is-fin">Tài chính</span></span>' +
        '</div></div>' +
      '<div class="card col-4"><div class="card-header"><span class="card-title">' + ic('calendar', 14) + ' Chi tiết ' + u.formatDateVN(selectedDate) + '</span></div>' +
        (dayItems.length
          ? '<div class="stack-sm">' + dayItems.map(function (it) {
              return '<div class="row-between" style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-input);">' +
                '<div style="min-width:0;"><span class="badge badge-mono">' + u.esc(it.kind.toUpperCase()) + '</span> <span class="fs-xs fw-600">' + u.esc(it.label) + '</span></div>' +
                (it.kind === 'event' ? '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-evcal="' + it.id + '">' + ic('trash', 12) + '</button>' : '') +
              '</div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('calendar', 'Ngày trống', 'Không có lịch thi, task, sự kiện hoặc giao dịch nào trong ngày ' + u.formatDateVN(selectedDate) + '.')) +
      '</div></div>';

    container.innerHTML = html;
  }

  function shiftMonth(delta) {
    var y = Number(activeMonth.slice(0, 4)), m = Number(activeMonth.slice(5, 7)) - 1;
    var d = new Date(Date.UTC(y, m + delta, 1));
    activeMonth = d.getUTCFullYear() + '-' + LifeOS.core.utils.pad2(d.getUTCMonth() + 1);
    LifeOS.core.router.refresh();
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    document.getElementById('calPrev').onclick = function () { shiftMonth(-1); };
    document.getElementById('calNext').onclick = function () { shiftMonth(1); };
    document.getElementById('calToday').onclick = function () { activeMonth = u.currentMonthStr(); selectedDate = u.todayStr(); LifeOS.core.router.refresh(); };

    container.querySelectorAll('[data-cal-day]').forEach(function (cell) {
      cell.onclick = function () { selectedDate = cell.getAttribute('data-cal-day'); LifeOS.core.router.refresh(); };
    });

    document.getElementById('btnAddCalEv').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Sự kiện mới', icon: 'calendar', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Tiêu đề *</label><input class="input" id="ce_t" placeholder="VD: Về quê / Họp nhóm đồ án"/></div>' +
          '<div class="form-grid"><div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="ce_d" value="' + selectedDate + '"/></div>' +
          '<div class="form-group"><label class="form-label">Giờ bắt đầu</label><input type="time" class="input mono" id="ce_tm" value="08:00"/></div></div></div>',
        footer: '<button class="btn" id="ceC">Hủy</button><button class="btn btn-primary" id="ceS">Lưu</button>',
        onMount: function () {
          document.getElementById('ceC').onclick = LifeOS.ui.closeModal;
          document.getElementById('ceS').onclick = function () {
            var title = document.getElementById('ce_t').value.trim();
            if (!title) return;
            LifeOS.core.store.mutate(function (st) {
              st.calendarEvents.push({ id: u.uuid('ev'), date: document.getElementById('ce_d').value || selectedDate, startTime: document.getElementById('ce_tm').value, title: title, type: 'custom', linkedId: '' });
            });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    container.querySelectorAll('[data-del-evcal]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-evcal'); LifeOS.core.store.mutate(function (st) { st.calendarEvents = st.calendarEvents.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m16 = { render: render, afterRender: afterRender };
})(window.LifeOS);
