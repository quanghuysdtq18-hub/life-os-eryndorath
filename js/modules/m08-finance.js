/* ==========================================================================
   LIFE OS × ARCH-15 — M08: Finance Command (C10 / C11 / C13)
   50/15/15/20 Auto-Splitter | 3 Savings Funds | Budgets 3.3M | 4 Live SVG Charts
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var filterMonth = '';
  var filterType = 'ALL';

  var CATEGORIES = [
    'Ăn uống', 'Trọ & Điện nước', 'Đi lại / Về quê', 'Sức khỏe & Skincare',
    'Học tập & Sách', 'Công cụ AI & Tên miền', 'Trang phục',
    'Template Web 17c', 'Video / Affiliate', 'Upsell Web', 'Hỗ trợ gia đình', 'Khác'
  ];

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    if (!filterMonth) filterMonth = u.currentMonthStr();

    var allTx = s.finance.transactions || [];
    var monthTx = allTx.filter(function (tx) { return tx.date && tx.date.slice(0, 7) === filterMonth; });
    var filtered = monthTx.filter(function (tx) {
      return filterType === 'ALL' ? true : tx.type === filterType;
    }).sort(function (a, b) { return b.date.localeCompare(a.date); });

    var familyIn = u.sum(monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'family'; }).map(function (tx) { return tx.amount; }));
    var selfIn = u.sum(monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'self_earned'; }).map(function (tx) { return tx.amount; }));
    var totalIn = u.sum(monthTx.filter(function (tx) { return tx.type === 'income'; }).map(function (tx) { return tx.amount; }));
    var totalExp = u.sum(monthTx.filter(function (tx) { return tx.type === 'expense'; }).map(function (tx) { return tx.amount; }));
    var netFlow = totalIn - totalExp;
    var unallocated = monthTx.filter(function (tx) { return tx.type === 'income' && tx.sourceType === 'self_earned' && !tx.allocated; });
    var rule = s.finance.allocationRule || { emergency: 50, hardware: 15, skills: 15, personal: 20 };

    var html = LifeOS.ui.pageHeader({
      title: 'Finance Command',
      badges: u.clusterBadge('C10/C11') + '<span class="badge badge-mono">Quy tắc ' + rule.emergency + '/' + rule.hardware + '/' + rule.skills + '/' + rule.personal + '</span>',
      subtitle: 'Hỗ trợ gia đình: 3.300.000₫/tháng · Mục tiêu tự kiếm 17c: 5.000.000₫/tháng · Rào chắn VETO-C11: 0 nợ, 0 cờ bạc/vùng xám.',
      actions: '<input type="month" class="input input-sm mono" style="width:148px;" id="finMonthPick" value="' + filterMonth + '"/>' +
        '<button class="btn btn-primary" id="btnAddTx">' + ic('plus', 14) + ' Ghi Thu / Chi</button>'
    });

    if (totalExp > s.profile.targets.monthlyLivingCost || unallocated.length > 0) {
      html += '<div class="alert-strip">' +
        (totalExp > s.profile.targets.monthlyLivingCost
          ? '<div class="alert-item is-critical"><div class="alert-item-body"><span class="alert-item-icon">' + ic('alertTriangle', 16) + '</span><div><div class="alert-item-title">[VETO — C11] Chi tiêu vượt trần sinh hoạt 3.300.000₫</div><div class="alert-item-detail">Hiện chi ' + u.formatVND(totalExp) + ' trong tháng ' + filterMonth + '.</div></div></div></div>' : '') +
        (unallocated.length > 0
          ? '<div class="alert-item is-warning"><div class="alert-item-body"><span class="alert-item-icon">' + ic('zap', 16) + '</span><div><div class="alert-item-title">Có ' + unallocated.length + ' khoản thu nhập tự kiếm chưa phân bổ 50/15/15/20</div><div class="alert-item-detail">Nhấn nút "Chia ngay" trong bảng giao dịch bên dưới để tự động cộng vào Quỹ Dự phòng & Quỹ Phần cứng.</div></div></div></div>' : '') +
      '</div>';
    }

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Tự kiếm 17c (' + filterMonth + ')</div><div class="kpi-value">' + u.formatVNDCompact(selfIn) + '</div><div class="kpi-sub">Mục tiêu: ' + u.formatVND(s.profile.targets.monthlyIncomeTarget) + '</div></div>' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">Tổng thu (gồm gia đình)</div><div class="kpi-value">' + u.formatVNDCompact(totalIn) + '</div><div class="kpi-sub">Gia đình: ' + u.formatVNDCompact(familyIn) + '</div></div>' +
      '<div class="kpi-card ' + (totalExp > s.profile.targets.monthlyLivingCost ? 'accent-red' : 'accent-amber') + '"><div class="kpi-label">Chi tiêu tháng</div><div class="kpi-value">' + u.formatVNDCompact(totalExp) + '</div><div class="kpi-sub">Trần sinh hoạt: 3.3tr</div></div>' +
      '<div class="kpi-card ' + (netFlow < 0 ? 'accent-red' : 'accent-cyan') + '"><div class="kpi-label">Dòng tiền ròng</div><div class="kpi-value">' + u.formatVNDCompact(netFlow) + '</div><div class="kpi-sub">Nợ hiện tại: 0₫ [C11]</div></div>' +
    '</div>';

    // 3 Savings Goals
    html += '<div class="grid-3 mb-4">' + s.finance.savingsGoals.map(function (sg) {
      var pct = Math.min(100, Math.round((Number(sg.currentAmount) || 0) / Math.max(1, sg.targetAmount) * 100));
      return '<div class="card stack-sm">' +
        '<div class="row-between"><span class="fs-xs fw-600 text-secondary" style="min-width:0;">' + u.esc(sg.name) + '</span><span class="badge badge-mono">' + pct + '%</span></div>' +
        '<div class="tabular" style="font-size:18px;font-weight:700;">' + u.formatVND(sg.currentAmount || 0) + '</div>' +
        '<div class="fs-xs text-muted">Mục tiêu: ' + u.formatVND(sg.targetAmount) + ' · Hạn: ' + u.formatDateVN(sg.deadline) + '</div>' +
        '<div class="progress progress-lg"><div class="progress-fill is-success" style="width:' + pct + '%"></div></div>' +
        '<div class="row-between mt-1"><span class="fs-xs text-muted">' + (sg.contributions || []).length + ' lần góp</span>' +
          '<button class="btn btn-sm" data-contrib-sg="' + sg.id + '">' + ic('plus', 12) + ' Nạp / Rút</button></div>' +
      '</div>';
    }).join('') + '</div>';

    // 4 Live SVG Charts
    html += '<div class="grid-2 mb-4">' +
      '<div class="card"><div class="card-header"><span class="card-title">' + ic('barChart', 14) + ' Thu vs Chi (6 tháng gần nhất)</span></div><div class="chart-box" id="finInOutChart"></div></div>' +
      '<div class="card"><div class="card-header"><span class="card-title">' + ic('trendingUp', 14) + ' Cơ cấu Chi tiêu (' + filterMonth + ')</span></div><div class="chart-box" id="finDonutChart"></div></div>' +
      '<div class="card"><div class="card-header"><span class="card-title">' + ic('shieldCheck', 14) + ' Tích lũy Quỹ Dự Phòng & Exit</span></div><div class="chart-box" id="finFundArea"></div></div>' +
      '<div class="card"><div class="card-header"><span class="card-title">' + ic('layers', 14) + ' Ngân sách thực tế vs Hạn mức (' + filterMonth + ')</span></div><div class="chart-box" id="finBudgetBar"></div></div>' +
    '</div>';

    // Budgets Editor + Transactions Table
    html += '<div class="grid-12">' +
      '<div class="card col-4"><div class="card-header"><span class="card-title">' + ic('wallet', 14) + ' Hạn mức Ngân sách</span><button class="btn btn-sm" id="btnSaveBudgets">Lưu</button></div>' +
        '<div class="stack-sm">' + s.finance.budgets.map(function (b) {
          var spent = u.sum(monthTx.filter(function (tx) { return tx.type === 'expense' && tx.category === b.category; }).map(function (tx) { return tx.amount; }));
          return '<div style="display:flex;flex-direction:column;gap:3px;">' +
            '<div class="row-between fs-xs"><span>' + u.esc(b.category) + '</span><span class="tabular ' + (b.limit > 0 && spent > b.limit ? 'text-danger' : 'text-muted') + '">' + u.formatVNDCompact(spent) + ' / ' + u.formatVNDCompact(b.limit) + '</span></div>' +
            '<input type="number" class="input input-sm mono" data-budget-id="' + b.id + '" value="' + (b.limit || 0) + '"/>' +
          '</div>';
        }).join('') + '</div></div>' +

      '<div class="card col-8"><div class="card-header">' +
        '<span class="card-title">' + ic('list', 14) + ' Sổ Giao dịch ' + filterMonth + ' (' + filtered.length + ')</span>' +
        '<div class="tabs">' +
          '<button class="tab-btn' + (filterType === 'ALL' ? ' is-active' : '') + '" data-fin-type="ALL">Tất cả</button>' +
          '<button class="tab-btn' + (filterType === 'income' ? ' is-active' : '') + '" data-fin-type="income">Thu</button>' +
          '<button class="tab-btn' + (filterType === 'expense' ? ' is-active' : '') + '" data-fin-type="expense">Chi</button>' +
        '</div></div>';

    if (!filtered.length) {
      html += LifeOS.ui.emptyState('wallet', 'Chưa có giao dịch nào trong tháng ' + filterMonth, 'Bấm "Ghi Thu / Chi" để bắt đầu theo dõi tiền sinh hoạt hoặc doanh thu 17c (tự chia 50/15/15/20).');
    } else {
      html += '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr>' +
        '<th>Ngày</th><th>Loại</th><th>Danh mục</th><th>Ghi chú</th><th class="num">Số tiền</th><th class="num">Thao tác</th>' +
      '</tr></thead><tbody>' + filtered.map(function (tx) {
        var canSplit = tx.type === 'income' && tx.sourceType === 'self_earned' && !tx.allocated;
        return '<tr>' +
          '<td data-label="Ngày" class="mono fs-xs">' + u.formatDateVN(tx.date) + '</td>' +
          '<td data-label="Loại"><span class="badge ' + (tx.type === 'income' ? 'badge-success' : 'badge-danger') + '">' + (tx.type === 'income' ? (tx.sourceType === 'self_earned' ? 'Tự kiếm 17c' : 'Thu') : 'Chi') + '</span></td>' +
          '<td data-label="Danh mục">' + u.esc(tx.category) + '</td>' +
          '<td data-label="Ghi chú" class="fs-xs text-secondary">' + u.esc(tx.note || '—') + (tx.allocated ? ' <span class="badge badge-cyan">Đã chia</span>' : '') + '</td>' +
          '<td data-label="Số tiền" class="num ' + (tx.type === 'income' ? 'text-success' : 'text-danger') + '">' + (tx.type === 'income' ? '+' : '-') + u.formatVND(tx.amount) + '</td>' +
          '<td data-label="Thao tác" class="num">' +
            (canSplit ? '<button class="btn btn-sm btn-primary" data-split-tx="' + tx.id + '|' + tx.amount + '">Chia 50/15/15/20</button> ' : '') +
            '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-tx="' + tx.id + '">' + ic('trash', 13) + '</button>' +
          '</td></tr>';
      }).join('') + '</tbody></table></div>';
    }
    html += '</div></div>';
    container.innerHTML = html;
  }

  function openTxModal() {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: 'Ghi Giao dịch Thu / Chi',
      icon: 'wallet',
      body: '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Loại</label><select class="select" id="tx_type"><option value="expense">Chi tiêu</option><option value="income">Thu nhập</option></select></div>' +
        '<div class="form-group"><label class="form-label">Nguồn</label><select class="select" id="tx_src"><option value="other">Chi thường / Khác</option><option value="family">Hỗ trợ gia đình (3.3tr)</option><option value="self_earned">Tự kiếm (17c — Auto 50/15/15/20)</option></select></div>' +
        '<div class="form-group"><label class="form-label">Số tiền (VNĐ) *</label><input type="number" class="input mono" id="tx_amt" min="1" placeholder="1000000"/></div>' +
        '<div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="tx_date" value="' + u.todayStr() + '"/></div>' +
        '<div class="form-group"><label class="form-label">Danh mục</label><select class="select" id="tx_cat">' + CATEGORIES.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Ghi chú</label><input class="input" id="tx_note" placeholder="Bán template web / Tiền ăn..."/></div>' +
      '</div>',
      footer: '<button class="btn" id="txCancel">Hủy</button><button class="btn btn-primary" id="txSave">Lưu giao dịch</button>',
      onMount: function () {
        document.getElementById('txCancel').onclick = LifeOS.ui.closeModal;
        document.getElementById('txSave').onclick = function () {
          var amt = Number(document.getElementById('tx_amt').value);
          if (!amt || amt <= 0) { LifeOS.ui.toast('Số tiền không hợp lệ', 'Vui lòng nhập số tiền > 0.', 'warning'); return; }
          var type = document.getElementById('tx_type').value;
          var src = document.getElementById('tx_src').value;
          var txId = u.uuid('tx');
          LifeOS.core.store.mutate(function (st) {
            st.finance.transactions.push({
              id: txId, date: document.getElementById('tx_date').value || u.todayStr(),
              type: type, sourceType: src, category: document.getElementById('tx_cat').value,
              amount: amt, confirmed: true, allocated: false, note: document.getElementById('tx_note').value.trim()
            });
          });
          LifeOS.ui.closeModal();
          LifeOS.ui.toast('Đã lưu giao dịch', u.formatVND(amt), 'success');
          if (type === 'income' && src === 'self_earned') {
            LifeOS.ui.promptIncomeAllocation(txId, amt);
          } else {
            LifeOS.core.router.refresh();
          }
        };
      }
    });
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var monthTx = s.finance.transactions.filter(function (tx) { return tx.date && tx.date.slice(0, 7) === filterMonth; });

    // Chart 1: 6-Month Income vs Expense
    var months = [];
    var nowD = new Date(filterMonth + '-01T00:00:00Z');
    for (var i = 5; i >= 0; i--) {
      var d = new Date(Date.UTC(nowD.getUTCFullYear(), nowD.getUTCMonth() - i, 1));
      months.push(d.getUTCFullYear() + '-' + u.pad2(d.getUTCMonth() + 1));
    }
    LifeOS.core.charts.renderBarChart(document.getElementById('finInOutChart'), {
      labels: months.map(function (m) { return m.slice(5); }),
      height: 190,
      formatValue: u.formatVNDCompact,
      emptyMessage: 'Chưa có giao dịch thu/chi.',
      series: [
        { name: 'Thu nhập', color: '#10B981', data: months.map(function (m) { return u.sum(s.finance.transactions.filter(function (t) { return t.type === 'income' && t.date.slice(0, 7) === m; }).map(function (t) { return t.amount; })); }) },
        { name: 'Chi tiêu', color: '#EF4444', data: months.map(function (m) { return u.sum(s.finance.transactions.filter(function (t) { return t.type === 'expense' && t.date.slice(0, 7) === m; }).map(function (t) { return t.amount; })); }) }
      ]
    });

    // Chart 2: Donut Expense Breakdown
    var expByCat = {};
    monthTx.filter(function (t) { return t.type === 'expense'; }).forEach(function (t) {
      expByCat[t.category] = (expByCat[t.category] || 0) + Number(t.amount);
    });
    var palette = ['#3B82F6', '#06B6D4', '#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
    LifeOS.core.charts.renderDonutChart(document.getElementById('finDonutChart'), {
      size: 160, strokeWidth: 20, centerLabel: 'Chi tiêu', formatValue: u.formatVNDCompact,
      emptyMessage: 'Chưa có khoản chi nào trong tháng ' + filterMonth + '.',
      items: Object.keys(expByCat).map(function (k, idx) { return { label: k, value: expByCat[k], color: palette[idx % palette.length] }; })
    });

    // Chart 3: Savings Cumulative Area
    var contribs = [];
    s.finance.savingsGoals.forEach(function (g) {
      (g.contributions || []).forEach(function (c) { contribs.push({ date: c.date, amount: Number(c.amount) || 0 }); });
    });
    contribs.sort(function (a, b) { return a.date.localeCompare(b.date); });
    var running = 0;
    var cumLabels = [], cumVals = [];
    contribs.forEach(function (c) {
      running += c.amount;
      cumLabels.push(u.formatDateShort(c.date));
      cumVals.push(running);
    });
    LifeOS.core.charts.renderAreaChart(document.getElementById('finFundArea'), {
      labels: cumLabels, data: cumVals, name: 'Tổng 3 Quỹ', color: '#10B981', height: 190,
      formatValue: u.formatVNDCompact, emptyMessage: 'Chưa có lần nạp nào vào 3 Quỹ tiết kiệm.'
    });

    // Chart 4: Budget vs Actual
    var bItems = s.finance.budgets.filter(function (b) {
      var spent = u.sum(monthTx.filter(function (t) { return t.type === 'expense' && t.category === b.category; }).map(function (t) { return t.amount; }));
      return b.limit > 0 || spent > 0;
    });
    LifeOS.core.charts.renderBarChart(document.getElementById('finBudgetBar'), {
      labels: bItems.map(function (b) { return b.category.split(' ')[0]; }),
      height: 190, formatValue: u.formatVNDCompact, emptyMessage: 'Chưa có chi tiêu so với hạn mức.',
      series: [
        { name: 'Hạn mức', color: '#64748B', data: bItems.map(function (b) { return b.limit; }) },
        { name: 'Thực chi', color: '#06B6D4', data: bItems.map(function (b) { return u.sum(monthTx.filter(function (t) { return t.type === 'expense' && t.category === b.category; }).map(function (t) { return t.amount; })); }) }
      ]
    });

    // Bind events
    document.getElementById('finMonthPick').onchange = function (e) { filterMonth = e.target.value || u.currentMonthStr(); LifeOS.core.router.refresh(); };
    document.getElementById('btnAddTx').onclick = openTxModal;
    container.querySelectorAll('[data-fin-type]').forEach(function (b) {
      b.onclick = function () { filterType = b.getAttribute('data-fin-type'); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-split-tx]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-split-tx').split('|');
        LifeOS.ui.promptIncomeAllocation(parts[0], Number(parts[1]));
      };
    });
    container.querySelectorAll('[data-del-tx]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-del-tx');
        LifeOS.ui.confirmDialog({ title: 'Xóa giao dịch', message: 'Bạn chắc chắn muốn xóa giao dịch này?', danger: true }).then(function (ok) {
          if (!ok) return;
          LifeOS.core.store.mutate(function (st) { st.finance.transactions = st.finance.transactions.filter(function (x) { return x.id !== id; }); });
          LifeOS.core.router.refresh();
        });
      };
    });
    document.getElementById('btnSaveBudgets').onclick = function () {
      LifeOS.core.store.mutate(function (st) {
        container.querySelectorAll('[data-budget-id]').forEach(function (inp) {
          var b = st.finance.budgets.find(function (x) { return x.id === inp.getAttribute('data-budget-id'); });
          if (b) b.limit = Math.max(0, Number(inp.value) || 0);
        });
      });
      LifeOS.ui.toast('Đã lưu hạn mức ngân sách', 'Các cảnh báo vượt trần đã đồng bộ.', 'success');
      LifeOS.core.router.refresh();
    };
    container.querySelectorAll('[data-contrib-sg]').forEach(function (b) {
      b.onclick = function () {
        var sgId = b.getAttribute('data-contrib-sg');
        var sg = s.finance.savingsGoals.find(function (x) { return x.id === sgId; });
        if (!sg) return;
        LifeOS.ui.openModal({
          title: 'Cập nhật ' + sg.name, icon: 'wallet', size: 'sm',
          body: '<div class="stack-md"><div class="form-group"><label class="form-label">Số tiền (+ nạp, - rút)</label><input type="number" class="input mono" id="sg_amt" placeholder="500000"/></div>' +
            '<div class="form-group"><label class="form-label">Ghi chú</label><input class="input" id="sg_note" placeholder="Trích thủ công từ 17c"/></div></div>',
          footer: '<button class="btn" id="sgC">Hủy</button><button class="btn btn-primary" id="sgS">Cập nhật</button>',
          onMount: function () {
            document.getElementById('sgC').onclick = LifeOS.ui.closeModal;
            document.getElementById('sgS').onclick = function () {
              var amt = Number(document.getElementById('sg_amt').value);
              if (!amt) return;
              LifeOS.core.store.mutate(function (st) {
                var target = st.finance.savingsGoals.find(function (x) { return x.id === sgId; });
                if (target) {
                  target.currentAmount = Math.max(0, (Number(target.currentAmount) || 0) + amt);
                  target.contributions.push({ id: u.uuid('ct'), date: u.todayStr(), amount: amt, note: document.getElementById('sg_note').value.trim() || 'Cập nhật thủ công' });
                }
              });
              LifeOS.ui.closeModal();
              LifeOS.core.router.refresh();
            };
          }
        });
      };
    });
  }

  LifeOS.modules.m08 = { render: render, afterRender: afterRender };
})(window.LifeOS);
