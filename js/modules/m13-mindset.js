/* ==========================================================================
   LIFE OS × ARCH-15 — M13: Mindset, TikTok Guard, Stoicism & C04 Calibration
   TikTok <=30p (19:30–20:00) | Procrastination Dissector | Brier Score Math
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var activeTab = 'tiktok';

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var m = s.mindset;
    var weekDates = u.getLastNDates(7);
    var tk7 = m.tiktokLogs.filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var tkOver = tk7.filter(function (l) { return l.minutes > (s.profile.targets.tiktokLimitMin || 30); }).length;
    var tkOut = tk7.filter(function (l) { return l.insideAllowedWindow === false; }).length;
    var tkAvg = tk7.length ? Math.round(u.avg(tk7.map(function (l) { return l.minutes; }))) : null;
    var avgBrier = u.calcAvgBrier(m.calibrationsC04);
    var breachRed = tkOver >= 2 || tkOut >= 2;

    var html = LifeOS.ui.pageHeader({
      title: 'Mindset, TikTok Guard & C04',
      badges: u.clusterBadge('C04-C07') + (breachRed ? '<span class="badge badge-danger">ĐỀ XUẤT XÓA TIKTOK 14 NGÀY</span>' : '<span class="badge badge-success">Guard OK</span>'),
      subtitle: 'Trần TikTok <=30p/ngày (khung 19:30–20:00) · Đọc Khắc kỷ gốc 20p/tối · Phân tích trì hoãn · Sổ Hiệu chỉnh Brier Score (C04).',
      actions: '<button class="btn" id="btnAddCal">' + ic('target', 14) + ' Dự báo C04</button>' +
        '<button class="btn" id="btnAddProc">' + ic('alertCircle', 14) + ' Log trì hoãn</button>' +
        '<button class="btn btn-primary" id="btnAddTiktok">' + ic('shieldCheck', 14) + ' Log TikTok</button>'
    });

    if (breachRed) {
      html += '<div class="alert-strip"><div class="alert-item is-critical"><div class="alert-item-body">' +
        '<span class="alert-item-icon">' + ic('alertTriangle', 18) + '</span>' +
        '<div><div class="alert-item-title">CẢNH BÁO ĐỎ [C05]: Vượt trần TikTok ' + tkOver + ' ngày / Ngoài khung ' + tkOut + ' lần</div>' +
        '<div class="alert-item-detail">Khuyến nghị cứng: Kích hoạt xóa/khóa app TikTok trong 14 ngày. Chỉ nạp Khắc kỷ từ sách gốc (Meditations, Letters from a Stoic).</div></div>' +
      '</div></div></div>';
    }

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card ' + (breachRed ? 'accent-red' : 'accent-cyan') + '"><div class="kpi-label">TikTok TB 7 ngày</div><div class="kpi-value">' + (tkAvg !== null ? tkAvg + 'p' : '—') + '</div><div class="kpi-sub">Trần: 30p · Ngoài khung: ' + tkOut + '</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Cơn trì hoãn đã mổ xẻ</div><div class="kpi-value">' + m.procrastinationLogs.length + '</div><div class="kpi-sub">Biến cảm xúc thành cơ chế sửa</div></div>' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Brier Score TB (C04)</div><div class="kpi-value">' + (avgBrier !== null ? avgBrier.toFixed(3) : '—') + '</div><div class="kpi-sub">Càng gần 0.00 càng sắc bén</div></div>' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">Nhật ký Khắc kỷ</div><div class="kpi-value">' + m.moodLogs.length + '</div><div class="kpi-sub">3 câu hỏi mỗi tối (21:45)</div></div>' +
    '</div>';

    html += '<div class="tabs mb-4">' +
      '<button class="tab-btn' + (activeTab === 'tiktok' ? ' is-active' : '') + '" data-m-tab="tiktok">TikTok Guard</button>' +
      '<button class="tab-btn' + (activeTab === 'stoic' ? ' is-active' : '') + '" data-m-tab="stoic">Khắc kỷ (3 câu)</button>' +
      '<button class="tab-btn' + (activeTab === 'proc' ? ' is-active' : '') + '" data-m-tab="proc">Mổ xẻ trì hoãn</button>' +
      '<button class="tab-btn' + (activeTab === 'c04' ? ' is-active' : '') + '" data-m-tab="c04">Hiệu chỉnh C04 (Brier)</button>' +
    '</div>';

    if (activeTab === 'tiktok') {
      html += '<div class="grid-12">' +
        '<div class="card col-5"><div class="card-header"><span class="card-title">Thời lượng TikTok 14 ngày (Trần 30p)</span></div><div class="chart-box" id="tkBarChart"></div></div>' +
        '<div class="card col-7"><div class="card-header"><span class="card-title">Lịch sử TikTok Guard (' + m.tiktokLogs.length + ')</span></div>' +
          (m.tiktokLogs.length
            ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Ngày</th><th class="num">Phút</th><th>Khung 19:30–20:00</th><th>Mục đích</th><th class="num">Xóa</th></tr></thead><tbody>' +
              m.tiktokLogs.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (t) {
                return '<tr><td data-label="Ngày" class="mono">' + u.formatDateVN(t.date) + '</td>' +
                  '<td data-label="Phút" class="num ' + (t.minutes > 30 ? 'text-danger fw-700' : 'text-success') + '">' + t.minutes + 'p</td>' +
                  '<td data-label="Khung">' + (t.insideAllowedWindow ? '<span class="badge badge-success">Đúng khung</span>' : '<span class="badge badge-danger">Ngoài khung</span>') + '</td>' +
                  '<td data-label="Mục đích" class="fs-xs text-secondary">' + u.esc(t.purposeNote || '—') + '</td>' +
                  '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-tklog="' + t.id + '">' + ic('trash', 12) + '</button></td></tr>';
              }).join('') + '</tbody></table></div>'
            : LifeOS.ui.emptyState('shieldCheck', 'Chưa ghi log TikTok nào', 'Theo dõi trung thực số phút và khung giờ mở TikTok mỗi ngày để giữ quyền kiểm soát chú ý.')) +
        '</div></div>';
    } else if (activeTab === 'stoic') {
      html += '<div class="card"><div class="card-header"><span class="card-title">Nhật ký Phản tư Khắc kỷ (' + m.moodLogs.length + ')</span><button class="btn btn-sm btn-primary" id="btnAddStoic">' + ic('plus', 12) + ' Ghi tối nay</button></div>' +
        (m.moodLogs.length
          ? '<div class="stack-sm">' + m.moodLogs.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (md) {
              return '<div class="card card-compact card-elevated">' +
                '<div class="row-between mb-2"><div class="row"><span class="mono fs-xs text-muted">' + u.formatDateVN(md.date) + '</span>' +
                  '<span class="badge badge-mono">Mood ' + md.mood + '/5</span>' + u.epistemicBadge(md.epistemicTag || 'verified') + '</div>' +
                  '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-md="' + md.id + '">' + ic('trash', 12) + '</button></div>' +
                '<div class="fs-xs"><strong>1. Thắng:</strong> ' + u.esc(md.stoicWon || '—') + '</div>' +
                '<div class="fs-xs mt-1"><strong>2. Sai sót:</strong> ' + u.esc(md.stoicMistake || '—') + '</div>' +
                '<div class="fs-xs mt-1 text-success"><strong>3. Cơ chế sửa:</strong> ' + u.esc(md.stoicFix || '—') + '</div>' +
              '</div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('book', 'Chưa có bản ghi Khắc kỷ nào', 'Mỗi tối 21:45 đọc 20p Meditations / Seneca rồi ghi 3 câu: Thắng — Sai sót — Cơ chế sửa.')) +
      '</div>';
    } else if (activeTab === 'proc') {
      html += '<div class="card"><div class="card-header"><span class="card-title">Mổ xẻ Trì hoãn (Procrastination Dissector)</span></div>' +
        (m.procrastinationLogs.length
          ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Ngày</th><th>Việc né tránh</th><th>Kích hoạt (Trigger)</th><th>Cảm xúc</th><th>Biện pháp cắt đứt</th><th class="num">Xóa</th></tr></thead><tbody>' +
            m.procrastinationLogs.slice().reverse().map(function (p) {
              return '<tr><td data-label="Ngày" class="mono fs-xs">' + u.formatDateVN(p.date) + '</td>' +
                '<td data-label="Việc" class="fw-600">' + u.esc(p.targetTask) + '</td>' +
                '<td data-label="Trigger" class="fs-xs text-warning">' + u.esc(p.trigger) + '</td>' +
                '<td data-label="Cảm xúc" class="fs-xs">' + u.esc(p.emotion) + '</td>' +
                '<td data-label="Cắt đứt" class="fs-xs text-success">' + u.esc(p.counterMeasure) + '</td>' +
                '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-prlog="' + p.id + '">' + ic('trash', 12) + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
          : LifeOS.ui.emptyState('alertCircle', 'Chưa mổ xẻ cơn trì hoãn nào', 'Mỗi khi thấy chán Tiếng Anh và muốn mở TikTok, ghi lại đúng Trigger để khóa vĩnh viễn.')) +
      '</div>';
    } else {
      html += '<div class="card"><div class="card-header"><span class="card-title">Sổ Hiệu chỉnh Dự báo C04 — BS = (p - o)²</span>' +
        '<span class="badge badge-mono badge-primary">Avg Brier: ' + (avgBrier !== null ? avgBrier.toFixed(4) : 'N/A') + '</span></div>' +
        (m.calibrationsC04.length
          ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Dự báo</th><th>Cụm</th><th class="num">Xác suất</th><th>Hạn kiểm</th><th class="num">Brier</th><th class="num">Chốt kết quả</th></tr></thead><tbody>' +
            m.calibrationsC04.slice().reverse().map(function (c) {
              var resolved = c.outcome === 0 || c.outcome === 1;
              return '<tr><td data-label="Dự báo" class="fw-600">' + u.esc(c.claim) + '</td>' +
                '<td data-label="Cụm">' + u.clusterBadge(c.cluster) + '</td>' +
                '<td data-label="Xác suất" class="num">' + c.probabilityPct + '%</td>' +
                '<td data-label="Hạn" class="mono fs-xs">' + u.formatDateVN(c.verifyByDate) + '</td>' +
                '<td data-label="Brier" class="num">' + (resolved ? Number(c.brierScore).toFixed(4) : '—') + '</td>' +
                '<td data-label="Chốt" class="num">' +
                  (resolved
                    ? '<span class="badge ' + (c.outcome === 1 ? 'badge-success' : 'badge-danger') + '">' + (c.outcome === 1 ? 'ĐÚNG (1)' : 'SAI (0)') + '</span>'
                    : '<button class="btn btn-sm btn-success" data-cal-res="' + c.id + '|1">Đúng</button> <button class="btn btn-sm btn-danger" data-cal-res="' + c.id + '|0">Sai</button>') +
                  ' <button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-cal="' + c.id + '">' + ic('trash', 12) + '</button>' +
                '</td></tr>';
            }).join('') + '</tbody></table></div>'
          : LifeOS.ui.emptyState('target', 'Chưa có dự báo C04 nào', 'Đặt xác suất 0–100% cho các cam kết thật để đo độ chính xác nhận thức bằng Brier Score.')) +
      '</div>';
    }

    container.innerHTML = html;
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    container.querySelectorAll('[data-m-tab]').forEach(function (b) { b.onclick = function () { activeTab = b.getAttribute('data-m-tab'); LifeOS.core.router.refresh(); }; });

    if (activeTab === 'tiktok') {
      var dates14 = u.getLastNDates(14);
      LifeOS.core.charts.renderBarChart(document.getElementById('tkBarChart'), {
        labels: dates14.map(function (d) { return u.formatDateShort(d); }),
        height: 195, targetLine: 30, targetLabel: 'Trần 30p',
        formatValue: function (v) { return Math.round(v) + 'p'; },
        emptyMessage: 'Chưa có log TikTok trong 14 ngày.',
        series: [{ name: 'TikTok (p)', colorFn: function (v) { return v > 30 ? '#EF4444' : '#06B6D4'; }, data: dates14.map(function (d) {
          var l = s.mindset.tiktokLogs.find(function (x) { return x.date === d; });
          return l ? Number(l.minutes) : 0;
        }) }]
      });
    }

    document.getElementById('btnAddTiktok').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Ghi thời lượng TikTok hôm nay', icon: 'shieldCheck', size: 'sm',
        body: '<div class="stack-md"><div class="form-grid"><div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="tk_d" value="' + u.todayStr() + '"/></div>' +
          '<div class="form-group"><label class="form-label">Số phút (trần 30p)</label><input type="number" class="input mono" id="tk_m" value="20"/></div></div>' +
          '<label class="checkbox-row"><input type="checkbox" id="tk_win" checked/><span>Chỉ mở trong khung 19:30–20:00</span></label>' +
          '<div class="form-group"><label class="form-label">Mục đích nghiên cứu</label><input class="input" id="tk_p" placeholder="Ý tưởng video web template"/></div></div>',
        footer: '<button class="btn" id="tkC">Hủy</button><button class="btn btn-primary" id="tkS">Lưu</button>',
        onMount: function () {
          document.getElementById('tkC').onclick = LifeOS.ui.closeModal;
          document.getElementById('tkS').onclick = function () {
            var date = document.getElementById('tk_d').value || u.todayStr();
            var mins = Number(document.getElementById('tk_m').value) || 0;
            var inWin = document.getElementById('tk_win').checked;
            LifeOS.core.store.mutate(function (st) {
              LifeOS.core.store.upsertByDate(st.mindset.tiktokLogs, date, { id: u.uuid('tk'), date: date, minutes: mins, insideAllowedWindow: inWin, purposeNote: document.getElementById('tk_p').value.trim() });
              var h7 = st.habits.find(function (h) { return h.code === 'H7'; });
              if (h7) {
                var idx = st.habitLogs.findIndex(function (l) { return l.habitId === h7.id && l.date === date; });
                var status = (mins <= (st.profile.targets.tiktokLimitMin || 30) && inWin) ? 'completed' : 'missed';
                if (idx >= 0) st.habitLogs[idx].status = status;
                else st.habitLogs.push({ id: u.uuid('hb'), habitId: h7.id, date: date, status: status });
              }
            }, { recomputeStreaks: true });
            activeTab = 'tiktok';
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    document.getElementById('btnAddProc').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Mổ xẻ cơn trì hoãn', icon: 'alertCircle', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Việc đang né tránh *</label><input class="input" id="pc_t" placeholder="VD: Học Dictation Tiếng Anh"/></div>' +
          '<div class="form-group"><label class="form-label">Trigger kích hoạt *</label><input class="input" id="pc_tr" placeholder="VD: Thấy chán, điện thoại cạnh tay"/></div>' +
          '<div class="form-group"><label class="form-label">Cảm xúc lúc đó</label><input class="input" id="pc_e" placeholder="Ngại khó, chán nản"/></div>' +
          '<div class="form-group"><label class="form-label">Hành động thoát ly</label><input class="input" id="pc_es" placeholder="Mở TikTok"/></div>' +
          '<div class="form-group"><label class="form-label">Cơ chế cắt đứt lần sau</label><input class="input" id="pc_cm" placeholder="Cất máy ngoài bàn, bấm Timer 15p"/></div></div>',
        footer: '<button class="btn" id="pcC">Hủy</button><button class="btn btn-primary" id="pcS">Lưu</button>',
        onMount: function () {
          document.getElementById('pcC').onclick = LifeOS.ui.closeModal;
          document.getElementById('pcS').onclick = function () {
            var t = document.getElementById('pc_t').value.trim();
            if (!t) return;
            LifeOS.core.store.mutate(function (st) {
              st.mindset.procrastinationLogs.push({ id: u.uuid('pr'), date: u.todayStr(), targetTask: t, trigger: document.getElementById('pc_tr').value.trim(), emotion: document.getElementById('pc_e').value.trim(), escapeAction: document.getElementById('pc_es').value.trim(), counterMeasure: document.getElementById('pc_cm').value.trim() });
            });
            activeTab = 'proc';
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    document.getElementById('btnAddCal').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Dự báo Hiệu chỉnh C04', icon: 'target', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Phát biểu dự báo *</label><input class="input" id="c4_cl" placeholder="VD: Bán được >= 2 bộ Template tuần này"/></div>' +
          '<div class="form-grid"><div class="form-group"><label class="form-label">Cụm</label><input class="input mono" id="c4_cu" value="C10"/></div>' +
          '<div class="form-group"><label class="form-label">Xác suất tin (0–100%)</label><input type="number" class="input mono" id="c4_p" min="0" max="100" value="70"/></div></div>' +
          '<div class="form-group"><label class="form-label">Hạn kiểm chứng</label><input type="date" class="input" id="c4_v" value="' + u.addDays(u.todayStr(), 7) + '"/></div></div>',
        footer: '<button class="btn" id="c4C">Hủy</button><button class="btn btn-primary" id="c4S">Ghi dự báo</button>',
        onMount: function () {
          document.getElementById('c4C').onclick = LifeOS.ui.closeModal;
          document.getElementById('c4S').onclick = function () {
            var cl = document.getElementById('c4_cl').value.trim();
            if (!cl) return;
            LifeOS.core.store.mutate(function (st) {
              st.mindset.calibrationsC04.push({ id: u.uuid('c4'), date: u.todayStr(), claim: cl, cluster: document.getElementById('c4_cu').value.trim() || 'C04', probabilityPct: u.clamp(Number(document.getElementById('c4_p').value) || 50, 0, 100), verifyByDate: document.getElementById('c4_v').value, outcome: null, brierScore: null });
            });
            activeTab = 'c04';
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    var stBtn = document.getElementById('btnAddStoic');
    if (stBtn) stBtn.onclick = function () { LifeOS.ui.openQuickAdd('mood'); };

    container.querySelectorAll('[data-cal-res]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-cal-res').split('|');
        var res = LifeOS.core.store.resolveCalibration(parts[0], Number(parts[1]));
        if (res) LifeOS.ui.toast('Đã chốt kết quả C04', 'Brier Score: ' + res.brierScore.toFixed(4), 'success');
        LifeOS.core.router.refresh();
      };
    });
    container.querySelectorAll('[data-del-tklog]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-tklog'); LifeOS.core.store.mutate(function (st) { st.mindset.tiktokLogs = st.mindset.tiktokLogs.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-md]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-md'); LifeOS.core.store.mutate(function (st) { st.mindset.moodLogs = st.mindset.moodLogs.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-prlog]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-prlog'); LifeOS.core.store.mutate(function (st) { st.mindset.procrastinationLogs = st.mindset.procrastinationLogs.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-cal]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-cal'); LifeOS.core.store.mutate(function (st) { st.mindset.calibrationsC04 = st.mindset.calibrationsC04.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m13 = { render: render, afterRender: afterRender };
})(window.LifeOS);
