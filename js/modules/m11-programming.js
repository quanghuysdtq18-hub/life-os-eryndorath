/* ==========================================================================
   LIFE OS × ARCH-15 — M11: Programming, AI Orchestration (70/30) & 17c Pipeline
   Premack-gated notice | Debug Log (>=3/wk) | Digital Templates & Short Videos
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var activeTab = 'pipeline';

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var pr = s.programming;
    var unlocked = LifeOS.core.store.isPremackUnlocked();
    var weekDates = u.getLastNDates(7);
    var dbg7 = pr.debugLogs.filter(function (d) { return weekDates.indexOf(d.date) !== -1; });
    var manualCount = pr.debugLogs.filter(function (d) { return d.fixMethod === 'manual'; }).length;
    var manualPct = pr.debugLogs.length ? Math.round((manualCount / pr.debugLogs.length) * 100) : 0;
    var rev17c = u.sum(pr.products17c.map(function (p) { return Number(p.revenueVnd) || 0; }));
    var pubCount = pr.products17c.filter(function (p) { return p.status === 'published'; }).length;

    var html = LifeOS.ui.pageHeader({
      title: 'Code, AI & 17c Pipeline',
      badges: u.clusterBadge('C12') + '<span class="badge badge-mono">Luật 70/30 · Debug ' + dbg7.length + '/3 tuần</span>',
      subtitle: 'Điều phối Antigravity tạo Template Web (99k–249k), dựng Video ngắn (3–5/tuần), Upsell & Affiliate 0đ vốn.',
      actions: '<button class="btn" id="btnAddDebug">' + ic('bug', 14) + ' Debug Log</button>' +
        '<button class="btn btn-primary" id="btnAdd17c">' + ic('plus', 14) + ' Sản phẩm / Video 17c</button>'
    });

    // Premack Reminder
    html += '<div class="premack-banner' + (unlocked ? ' is-unlocked' : '') + ' mb-4">' +
      '<div class="row" style="gap:10px;">' + ic(unlocked ? 'unlock' : 'lock', 17) +
      '<span>' + (unlocked
        ? '<strong>Premack đã mở khóa hôm nay:</strong> Đã hoàn tất 50p Tiếng Anh (H6). Toàn quyền xây sản phẩm số & video.'
        : '<strong>Nhắc nhở Luật Premack:</strong> Bạn chưa hoàn thành 50p Tiếng Anh hôm nay (H6). Ưu tiên xong Tiếng Anh trước khi mở phiên Deep Work Web/AI.') + '</span></div>' +
      (!unlocked ? '<button class="btn btn-sm btn-primary" id="m11GoEn">Đi học Tiếng Anh</button>' : '') +
    '</div>';

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card ' + (dbg7.length >= 3 ? 'accent-green' : 'accent-amber') + '"><div class="kpi-label">Debug Logs (7 ngày)</div><div class="kpi-value">' + dbg7.length + '<span class="fs-xs text-muted"> / 3</span></div><div class="kpi-sub">Tổng tích lũy: ' + pr.debugLogs.length + ' log</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Tỷ lệ tự đọc-sửa (30%)</div><div class="kpi-value">' + manualPct + '%</div><div class="kpi-sub">Tự sửa: ' + manualCount + ' / ' + pr.debugLogs.length + ' log</div></div>' +
      '<div class="kpi-card accent-cyan"><div class="kpi-label">Đầu ra 17c đã xuất bản</div><div class="kpi-value">' + pubCount + '</div><div class="kpi-sub">Tổng pipeline: ' + pr.products17c.length + ' mục</div></div>' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Doanh thu ghi nhận 17c</div><div class="kpi-value">' + u.formatVNDCompact(rev17c) + '</div><div class="kpi-sub">Mục tiêu tháng 1: 5tr₫</div></div>' +
    '</div>';

    html += '<div class="tabs mb-4">' +
      '<button class="tab-btn' + (activeTab === 'pipeline' ? ' is-active' : '') + '" data-p-tab="pipeline">' + ic('video', 13) + ' Pipeline 17c (' + pr.products17c.length + ')</button>' +
      '<button class="tab-btn' + (activeTab === 'debug' ? ' is-active' : '') + '" data-p-tab="debug">' + ic('bug', 13) + ' AI Debug Log 70/30 (' + pr.debugLogs.length + ')</button>' +
      '<button class="tab-btn' + (activeTab === 'stack' ? ' is-active' : '') + '" data-p-tab="stack">' + ic('code', 13) + ' Tech Stack & Chủ đề</button>' +
    '</div>';

    if (activeTab === 'pipeline') {
      if (!pr.products17c.length) {
        html += LifeOS.ui.emptyState('video', 'Pipeline 17c đang trống', 'Bắt đầu với 3 bộ Template Web HTML/App (99k–249k) và 3–5 video ngắn CapCut mỗi tuần.',
          '<button class="btn btn-primary btn-sm" id="btnAdd17cEmp">' + ic('plus', 13) + ' Thêm mục 17c đầu tiên</button>');
      } else {
        html += '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Tên sản phẩm / Video</th><th>Loại</th><th>Trạng thái</th><th class="num">Lượt xem</th><th class="num">Đơn</th><th class="num">Doanh thu</th><th class="num">Thao tác</th></tr></thead><tbody>' +
          pr.products17c.slice().reverse().map(function (p) {
            return '<tr><td data-label="Tên"><div class="fw-600">' + u.esc(p.name) + '</div><div class="fs-xs text-muted">' + (p.publishedAt ? u.formatDateVN(p.publishedAt) : 'Chưa xuất bản') + (p.notes ? ' · ' + u.esc(p.notes) : '') + '</div></td>' +
              '<td data-label="Loại"><span class="badge badge-primary">' + u.esc(p.type) + '</span></td>' +
              '<td data-label="Trạng thái"><select class="select select-sm" style="width:118px;" data-p17-st="' + p.id + '">' +
                ['idea','building','published','paused'].map(function (st) { return '<option value="' + st + '"' + (p.status === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') +
              '</select></td>' +
              '<td data-label="Views" class="num">' + (Number(p.views) || 0).toLocaleString('vi-VN') + '</td>' +
              '<td data-label="Đơn" class="num">' + (Number(p.salesCount) || 0) + '</td>' +
              '<td data-label="Doanh thu" class="num text-success">' + u.formatVND(p.revenueVnd || 0) + '</td>' +
              '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-p17="' + p.id + '">' + ic('trash', 13) + '</button></td></tr>';
          }).join('') + '</tbody></table></div>';
      }
    } else if (activeTab === 'debug') {
      if (!pr.debugLogs.length) {
        html += LifeOS.ui.emptyState('bug', 'Chưa có Debug Log nào', 'Mục tiêu >= 3 Debug Logs/tuần để chống ảo giác năng suất (Pseudo-Productivity) và rèn kỹ năng đọc ngược mã nguồn 30%.',
          '<button class="btn btn-primary btn-sm" id="btnAddDebugEmp">' + ic('plus', 13) + ' Ghi Debug Log đầu tiên</button>');
      } else {
        html += '<div class="stack-sm">' + pr.debugLogs.slice().reverse().map(function (d) {
          return '<div class="card card-compact">' +
            '<div class="row-between mb-2" style="flex-wrap:wrap;gap:6px;">' +
              '<div class="row"><span class="badge ' + (d.fixMethod === 'manual' ? 'badge-success' : 'badge-indigo') + '">' + (d.fixMethod === 'manual' ? 'Tự sửa (30%)' : 'AI guided (70%)') + '</span>' +
              '<span class="badge badge-mono">' + u.esc(d.tool) + '</span><span class="mono fs-xs text-muted">' + u.formatDateVN(d.date) + '</span></div>' +
              '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-dbg="' + d.id + '">' + ic('trash', 12) + '</button>' +
            '</div>' +
            '<div class="fs-sm fw-600">' + u.esc(d.symptom) + '</div>' +
            (d.rootCause ? '<div class="fs-xs text-secondary mt-1"><strong>Nguyên nhân gốc:</strong> ' + u.esc(d.rootCause) + '</div>' : '') +
            (d.lessonLearned ? '<div class="fs-xs text-success mt-1"><strong>Bài học:</strong> ' + u.esc(d.lessonLearned) + '</div>' : '') +
          '</div>';
        }).join('') + '</div>';
      }
    } else {
      html += '<div class="grid-2">' +
        '<div class="card"><div class="card-header"><span class="card-title">Tech Stack lõi</span></div><div class="stack-md">' +
          pr.languages.map(function (lg) {
            return '<div class="stack-sm" style="gap:4px;"><div class="row-between"><strong class="fs-sm">' + u.esc(lg.name) + '</strong><span class="mono fs-xs">' + (lg.proficiency || 0) + '/10</span></div>' +
              '<input type="range" min="0" max="10" value="' + (lg.proficiency || 0) + '" data-lang-rng="' + lg.id + '" style="width:100%;accent-color:var(--accent-cyan);"/>' +
              (lg.notes ? '<div class="fs-xs text-muted">' + u.esc(lg.notes) + '</div>' : '') + '</div>';
          }).join('') + '</div></div>' +
        '<div class="card"><div class="card-header"><span class="card-title">Chủ đề kiến thức (' + pr.knowledgeTopics.length + ')</span><button class="btn btn-sm" id="btnAddTopic">' + ic('plus', 12) + ' Thêm</button></div>' +
          (pr.knowledgeTopics.length
            ? '<div class="stack-sm">' + pr.knowledgeTopics.map(function (tp) {
                return '<div class="row-between" style="padding:7px 9px;border:1px solid var(--border-subtle);border-radius:6px;">' +
                  '<div><span class="badge badge-mono">' + u.esc(tp.lang) + '</span> <strong class="fs-xs">' + u.esc(tp.topic) + '</strong></div>' +
                  '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-tp="' + tp.id + '">' + ic('trash', 12) + '</button></div>';
              }).join('') + '</div>'
            : LifeOS.ui.emptyState('code', 'Chưa thêm chủ đề ôn tập code', 'Ghi lại những khái niệm vừa đọc ngược hiểu từ mã nguồn Antigravity tạo ra.')) +
        '</div></div>';
    }

    container.innerHTML = html;
  }

  function open17cModal() {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: 'Thêm Sản phẩm số / Video 17c', icon: 'video',
      body: '<div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Tên sản phẩm / Video *</label><input class="input" id="p17_n" placeholder="VD: SaaS Dark Dashboard Template #1"/></div>' +
        '<div class="form-group"><label class="form-label">Loại</label><select class="select" id="p17_t"><option value="template">Template Web (99k–249k)</option><option value="video">Video Ngắn (CapCut)</option><option value="upsell">Upsell Tùy biến (500k–1tr)</option><option value="affiliate">Affiliate</option></select></div>' +
        '<div class="form-group"><label class="form-label">Trạng thái</label><select class="select" id="p17_s"><option value="idea">idea</option><option value="building">building</option><option value="published">published</option></select></div>' +
        '<div class="form-group"><label class="form-label">Lượt xem</label><input type="number" class="input mono" id="p17_v" value="0"/></div>' +
        '<div class="form-group"><label class="form-label">Số đơn bán</label><input type="number" class="input mono" id="p17_sc" value="0"/></div>' +
        '<div class="form-group"><label class="form-label">Doanh thu (VNĐ)</label><input type="number" class="input mono" id="p17_r" value="0"/></div>' +
        '<div class="form-group"><label class="form-label">Ngày xuất bản</label><input type="date" class="input" id="p17_d" value="' + u.todayStr() + '"/></div>' +
        '<div class="form-group full"><label class="form-label">Ghi chú</label><input class="input" id="p17_note"/></div></div>',
      footer: '<button class="btn" id="p17C">Hủy</button><button class="btn btn-primary" id="p17S">Lưu</button>',
      onMount: function () {
        document.getElementById('p17C').onclick = LifeOS.ui.closeModal;
        document.getElementById('p17S').onclick = function () {
          var name = document.getElementById('p17_n').value.trim();
          if (!name) return;
          var stVal = document.getElementById('p17_s').value;
          LifeOS.core.store.mutate(function (st) {
            st.programming.products17c.push({
              id: u.uuid('p17'), name: name, type: document.getElementById('p17_t').value,
              status: stVal, publishedAt: stVal === 'published' ? document.getElementById('p17_d').value : '',
              url: '', views: Number(document.getElementById('p17_v').value) || 0,
              salesCount: Number(document.getElementById('p17_sc').value) || 0,
              revenueVnd: Number(document.getElementById('p17_r').value) || 0,
              notes: document.getElementById('p17_note').value.trim()
            });
          });
          activeTab = 'pipeline';
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function openDebugModal() {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: 'Ghi AI Debug Log (Luật 70/30)', icon: 'bug',
      body: '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Công cụ</label><input class="input" id="db_tool" value="Antigravity"/></div>' +
        '<div class="form-group"><label class="form-label">Phương thức sửa</label><select class="select" id="db_m"><option value="manual">Tự đọc ngược & sửa (30%)</option><option value="ai_guided">Điều phối AI sửa (70%)</option></select></div>' +
        '<div class="form-group full"><label class="form-label">Triệu chứng lỗi *</label><input class="input" id="db_sym"/></div>' +
        '<div class="form-group full"><label class="form-label">Nguyên nhân gốc</label><input class="input" id="db_root"/></div>' +
        '<div class="form-group full"><label class="form-label">Bài học kỹ thuật rút ra</label><textarea class="textarea" id="db_les"></textarea></div></div>',
      footer: '<button class="btn" id="dbC">Hủy</button><button class="btn btn-primary" id="dbS">Lưu Debug Log</button>',
      onMount: function () {
        document.getElementById('dbC').onclick = LifeOS.ui.closeModal;
        document.getElementById('dbS').onclick = function () {
          var sym = document.getElementById('db_sym').value.trim();
          if (!sym) return;
          LifeOS.core.store.mutate(function (st) {
            st.programming.debugLogs.push({ id: u.uuid('db'), date: u.todayStr(), tool: document.getElementById('db_tool').value.trim() || 'Antigravity', symptom: sym, rootCause: document.getElementById('db_root').value.trim(), fixMethod: document.getElementById('db_m').value, lessonLearned: document.getElementById('db_les').value.trim() });
          });
          activeTab = 'debug';
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    container.querySelectorAll('[data-p-tab]').forEach(function (b) { b.onclick = function () { activeTab = b.getAttribute('data-p-tab'); LifeOS.core.router.refresh(); }; });
    document.getElementById('btnAdd17c').onclick = open17cModal;
    document.getElementById('btnAddDebug').onclick = openDebugModal;
    var emp17 = document.getElementById('btnAdd17cEmp'); if (emp17) emp17.onclick = open17cModal;
    var empDb = document.getElementById('btnAddDebugEmp'); if (empDb) empDb.onclick = openDebugModal;
    var goEn = document.getElementById('m11GoEn'); if (goEn) goEn.onclick = function () { LifeOS.core.router.navigate('english'); };

    container.querySelectorAll('[data-p17-st]').forEach(function (sel) {
      sel.onchange = function () {
        var id = sel.getAttribute('data-p17-st');
        LifeOS.core.store.mutate(function (st) {
          var p = st.programming.products17c.find(function (x) { return x.id === id; });
          if (p) { p.status = sel.value; if (sel.value === 'published' && !p.publishedAt) p.publishedAt = u.todayStr(); }
        });
        LifeOS.core.router.refresh();
      };
    });
    container.querySelectorAll('[data-del-p17]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-p17'); LifeOS.core.store.mutate(function (st) { st.programming.products17c = st.programming.products17c.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-dbg]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-dbg'); LifeOS.core.store.mutate(function (st) { st.programming.debugLogs = st.programming.debugLogs.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-lang-rng]').forEach(function (rng) {
      rng.onchange = function () {
        var id = rng.getAttribute('data-lang-rng');
        LifeOS.core.store.mutate(function (st) { var l = st.programming.languages.find(function (x) { return x.id === id; }); if (l) l.proficiency = Number(rng.value); });
        LifeOS.core.router.refresh();
      };
    });
    var btnTp = document.getElementById('btnAddTopic');
    if (btnTp) btnTp.onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm chủ đề kiến thức code', icon: 'code', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Ngôn ngữ</label><select class="select" id="tp_l"><option>JavaScript</option><option>HTML</option><option>CSS</option><option>C/C++</option><option>Git</option></select></div>' +
          '<div class="form-group"><label class="form-label">Chủ đề *</label><input class="input" id="tp_t" placeholder="Event delegation / Flexbox"/></div></div>',
        footer: '<button class="btn" id="tpC">Hủy</button><button class="btn btn-primary" id="tpS">Lưu</button>',
        onMount: function () {
          document.getElementById('tpC').onclick = LifeOS.ui.closeModal;
          document.getElementById('tpS').onclick = function () {
            var t = document.getElementById('tp_t').value.trim();
            if (!t) return;
            LifeOS.core.store.mutate(function (st) { st.programming.knowledgeTopics.push({ id: u.uuid('kt'), lang: document.getElementById('tp_l').value, topic: t, status: 'learning', explanation: '', example: '', nextReview: u.todayStr() }); });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };
    container.querySelectorAll('[data-del-tp]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-tp'); LifeOS.core.store.mutate(function (st) { st.programming.knowledgeTopics = st.programming.knowledgeTopics.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m11 = { render: render, afterRender: afterRender };
})(window.LifeOS);
