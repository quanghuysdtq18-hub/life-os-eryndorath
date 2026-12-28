/* ==========================================================================
   LIFE OS × ARCH-15 — M09: Skills Matrix & Evidence Log (C12/C14)
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var items = s.skills.items || [];
    var evidence = s.skills.evidence || [];

    var avgLevel = items.length ? u.avg(items.map(function (i) { return Number(i.level) || 0; })).toFixed(1) : '0.0';

    var html = LifeOS.ui.pageHeader({
      title: 'Skills Matrix & Evidence',
      badges: u.clusterBadge('C12/C14') + '<span class="badge badge-mono">' + items.length + ' Kỹ năng lõi · TB ' + avgLevel + '/10</span>',
      subtitle: 'Tự đánh giá theo bằng chứng thật (sản phẩm, debug log, điểm thi) — không chấm điểm cảm tính.',
      actions: '<button class="btn" id="btnAddEv">' + ic('award', 14) + ' Thêm bằng chứng</button>' +
        '<button class="btn btn-primary" id="btnAddSkill">' + ic('plus', 14) + ' Thêm kỹ năng</button>'
    });

    html += '<div class="grid-12">' +
      '<div class="card col-7"><div class="card-header"><span class="card-title">' + ic('award', 14) + ' 5 Nhóm kỹ năng lõi & Lộ trình</span></div>' +
        '<div class="stack-md">' + items.map(function (sk) {
          var pct = Math.min(100, Math.round(((Number(sk.level) || 0) / Math.max(1, sk.targetLevel || 10)) * 100));
          return '<div class="card card-compact card-elevated stack-sm">' +
            '<div class="row-between" style="flex-wrap:wrap;gap:6px;">' +
              '<div class="row" style="gap:6px;">' + u.clusterBadge(sk.cluster) + '<span class="badge">' + u.esc(sk.group) + '</span><strong class="fs-sm">' + u.esc(sk.name) + '</strong></div>' +
              '<div class="row"><span class="mono fs-xs fw-700">' + (sk.level || 0) + ' / ' + (sk.targetLevel || 10) + '</span>' +
              '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-sk="' + sk.id + '">' + ic('trash', 12) + '</button></div>' +
            '</div>' +
            '<div class="fs-xs text-secondary">' + u.esc(sk.roadmap || '') + '</div>' +
            '<div class="row" style="gap:10px;">' +
              '<input type="range" min="0" max="10" step="1" value="' + (sk.level || 0) + '" data-sk-range="' + sk.id + '" style="flex:1;accent-color:var(--accent-primary);"/>' +
              '<span class="mono fs-xs text-muted">' + pct + '%</span>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>' +
      '</div>' +

      '<div class="col-5 stack-lg">' +
        '<div class="card"><div class="card-header"><span class="card-title">' + ic('barChart', 14) + ' Biểu đồ năng lực tự đánh giá</span></div><div class="chart-box" id="skBarChart"></div></div>' +
        '<div class="card"><div class="card-header"><span class="card-title">' + ic('fileText', 14) + ' Bằng chứng năng lực (' + evidence.length + ')</span></div>' +
          (evidence.length
            ? '<div class="stack-sm">' + evidence.slice().reverse().map(function (ev) {
                var sk = items.find(function (x) { return x.id === ev.skillId; });
                return '<div style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-input);">' +
                  '<div class="row-between fs-xs"><span class="badge badge-primary">' + u.esc(sk ? sk.group : 'Skill') + '</span>' +
                    '<div class="row"><span class="mono text-muted">' + u.formatDateVN(ev.date) + '</span>' +
                    '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-ev="' + ev.id + '">' + ic('trash', 12) + '</button></div></div>' +
                  '<div class="fs-sm fw-600 mt-1">' + u.esc(ev.title) + '</div>' +
                  (ev.notes ? '<div class="fs-xs text-secondary">' + u.esc(ev.notes) + '</div>' : '') +
                  (u.isValidUrl(ev.url) ? '<a class="fs-xs" href="' + u.esc(ev.url) + '" target="_blank" rel="noopener noreferrer">Mở liên kết bằng chứng</a>' : '') +
                '</div>';
              }).join('') + '</div>'
            : LifeOS.ui.emptyState('award', 'Chưa có bằng chứng kỹ năng', 'Mỗi lần ra Template Web, Debug xong lỗi khó hoặc thi thử TOEIC, lưu lại làm bằng chứng thật.')) +
        '</div>' +
      '</div></div>';

    container.innerHTML = html;
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;

    LifeOS.core.charts.renderBarChart(document.getElementById('skBarChart'), {
      labels: s.skills.items.map(function (i) { return i.group.split(' ')[0]; }),
      height: 190, maxY: 10,
      formatValue: function (v) { return v + '/10'; },
      emptyMessage: 'Chưa có điểm tự đánh giá kỹ năng (mọi kỹ năng đang ở 0/10).',
      series: [
        { name: 'Hiện tại', color: '#3B82F6', data: s.skills.items.map(function (i) { return Number(i.level) || 0; }) },
        { name: 'Mục tiêu', color: '#10B981', data: s.skills.items.map(function (i) { return Number(i.targetLevel) || 7; }) }
      ]
    });

    container.querySelectorAll('[data-sk-range]').forEach(function (rng) {
      rng.onchange = function () {
        var id = rng.getAttribute('data-sk-range');
        LifeOS.core.store.mutate(function (st) {
          var sk = st.skills.items.find(function (x) { return x.id === id; });
          if (sk) sk.level = Number(rng.value);
        });
        LifeOS.core.router.refresh();
      };
    });

    document.getElementById('btnAddSkill').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Kỹ năng mới', icon: 'award', size: 'sm',
        body: '<div class="stack-md">' +
          '<div class="form-group"><label class="form-label">Nhóm kỹ năng</label><input class="input" id="sk_g" placeholder="VD: Dựng Video"/></div>' +
          '<div class="form-group"><label class="form-label">Tên kỹ năng *</label><input class="input" id="sk_n"/></div>' +
          '<div class="form-grid"><div class="form-group"><label class="form-label">Cụm</label><input class="input mono" id="sk_c" value="C14"/></div>' +
          '<div class="form-group"><label class="form-label">Mục tiêu (1–10)</label><input type="number" class="input mono" id="sk_t" value="7"/></div></div>' +
          '<div class="form-group"><label class="form-label">Lộ trình</label><textarea class="textarea" id="sk_r"></textarea></div></div>',
        footer: '<button class="btn" id="skC">Hủy</button><button class="btn btn-primary" id="skS">Lưu</button>',
        onMount: function () {
          document.getElementById('skC').onclick = LifeOS.ui.closeModal;
          document.getElementById('skS').onclick = function () {
            var n = document.getElementById('sk_n').value.trim();
            if (!n) return;
            LifeOS.core.store.mutate(function (st) {
              st.skills.items.push({ id: u.uuid('sk'), group: document.getElementById('sk_g').value.trim() || 'Chung', name: n, cluster: document.getElementById('sk_c').value.trim() || 'C14', level: 0, targetLevel: Number(document.getElementById('sk_t').value) || 7, roadmap: document.getElementById('sk_r').value.trim() });
            });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    document.getElementById('btnAddEv').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Bằng chứng năng lực', icon: 'fileText', size: 'sm',
        body: '<div class="stack-md">' +
          '<div class="form-group"><label class="form-label">Kỹ năng</label><select class="select" id="ev_sk">' + s.skills.items.map(function (i) { return '<option value="' + i.id + '">' + u.esc(i.name) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-group"><label class="form-label">Tiêu đề bằng chứng *</label><input class="input" id="ev_t" placeholder="VD: Hoàn thành bộ 1 HTML Template"/></div>' +
          '<div class="form-group"><label class="form-label">URL (tùy chọn, https://...)</label><input class="input" id="ev_u"/></div>' +
          '<div class="form-group"><label class="form-label">Ghi chú</label><textarea class="textarea" id="ev_n"></textarea></div></div>',
        footer: '<button class="btn" id="evC">Hủy</button><button class="btn btn-primary" id="evS">Lưu</button>',
        onMount: function () {
          document.getElementById('evC').onclick = LifeOS.ui.closeModal;
          document.getElementById('evS').onclick = function () {
            var title = document.getElementById('ev_t').value.trim();
            if (!title) return;
            LifeOS.core.store.mutate(function (st) {
              st.skills.evidence.push({ id: u.uuid('ev'), skillId: document.getElementById('ev_sk').value, date: u.todayStr(), title: title, url: document.getElementById('ev_u').value.trim(), notes: document.getElementById('ev_n').value.trim() });
            });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    container.querySelectorAll('[data-del-sk]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-sk'); LifeOS.core.store.mutate(function (st) { st.skills.items = st.skills.items.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-ev]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-ev'); LifeOS.core.store.mutate(function (st) { st.skills.evidence = st.skills.evidence.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m09 = { render: render, afterRender: afterRender };
})(window.LifeOS);
