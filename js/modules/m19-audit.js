/* ==========================================================================
   LIFE OS × ARCH-15 — M19: Weekly Audit Hub & AI Coach Exporter (C15)
   1-Click Copy Markdown + YAML Living Ledger | Alert Breakdown | Archive
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var selectedEndDate = '';

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    if (!selectedEndDate) selectedEndDate = u.todayStr();

    var report = LifeOS.core.auditExporter.buildReport(selectedEndDate);
    var alerts = LifeOS.core.alerts.evaluate(selectedEndDate);

    var html = LifeOS.ui.pageHeader({
      title: 'Weekly Audit Hub (C15)',
      badges: '<span class="badge badge-primary badge-mono">Ngày đã log: ' + report.daysLogged + '/7</span>' +
        '<span class="badge ' + (alerts.some(function (a) { return a.severity === 'critical'; }) ? 'badge-danger' : 'badge-success') + '">' + alerts.length + ' Cảnh báo</span>',
      subtitle: 'Mỗi Chủ nhật lúc 21:45: chọn tuần → Copy Weekly Audit → dán trực tiếp cho AI Coach phản biện.',
      actions: '<input type="date" class="input input-sm mono" style="width:152px;" id="audEndDate" value="' + selectedEndDate + '"/>' +
        '<button class="btn" id="btnDownloadAudit">' + ic('download', 14) + ' Tải .md</button>' +
        '<button class="btn" id="btnSaveAudit">' + ic('database', 14) + ' Lưu Archive</button>' +
        '<button class="btn btn-primary" id="btnCopyAudit">' + ic('copy', 14) + ' Copy Weekly Audit for AI Coach</button>'
    });

    // Deviation Alerts Panel
    html += '<div class="card mb-4"><div class="card-header"><span class="card-title">' + ic('alertTriangle', 14) + ' Deviation Alert Engine (8 quy tắc toán học — ' + report.start + ' → ' + report.end + ')</span></div>';
    if (!alerts.length) {
      html += LifeOS.ui.emptyState('shieldCheck', 'Không có cảnh báo lệch pha nào', 'Mọi dữ liệu đã ghi trong 7 ngày đều nằm trong ngưỡng an toàn (hoặc chưa có log mới).');
    } else {
      html += '<div class="stack-sm">' + alerts.map(function (a) {
        return '<div class="alert-item is-' + a.severity + '">' +
          '<div class="alert-item-body"><span class="alert-item-icon">' + ic(a.severity === 'critical' ? 'alertTriangle' : 'alertCircle', 16) + '</span>' +
          '<div><div class="alert-item-title">' + u.clusterBadge(a.cluster) + '<span>[' + a.severity.toUpperCase() + '] ' + u.esc(a.title) + '</span></div>' +
          '<div class="mono fs-xs text-primary mt-1">' + u.esc(a.actualVsTarget) + '</div>' +
          '<div class="alert-item-detail">' + u.esc(a.recommendation) + '</div></div></div>' +
          '<button class="btn btn-sm" data-aud-go="' + u.esc(a.actionRoute) + '">Mở</button></div>';
      }).join('') + '</div>';
    }
    html += '</div>';

    // Markdown + YAML Preview
    html += '<div class="grid-12">' +
      '<div class="card col-8"><div class="card-header"><span class="card-title">' + ic('fileText', 14) + ' Bản xem trước Markdown + YAML Living Ledger</span></div>' +
        '<pre class="code-preview" id="auditPreviewText">' + u.esc(report.markdown) + '</pre></div>' +
      '<div class="card col-4"><div class="card-header"><span class="card-title">' + ic('clock', 14) + ' Lịch sử Audit Archive (' + s.weeklyAudits.length + ')</span></div>' +
        (s.weeklyAudits.length
          ? '<div class="stack-sm">' + s.weeklyAudits.slice().reverse().map(function (aw) {
              return '<div class="card card-compact card-elevated">' +
                '<div class="row-between fs-xs"><span class="mono fw-700">' + u.formatDateShort(aw.start) + ' → ' + u.formatDateShort(aw.end) + '</span>' +
                '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-aud="' + aw.id + '">' + ic('trash', 12) + '</button></div>' +
                '<div class="fs-xs text-muted mt-1">Logged: ' + aw.daysLogged + '/7 · Alerts: ' + aw.alertsCount + '</div>' +
                '<button class="btn btn-sm mt-2" style="width:100%;" data-copy-aud="' + aw.id + '">' + ic('copy', 12) + ' Copy lại bản này</button></div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('database', 'Chưa lưu tuần kiểm toán nào', 'Bấm "Lưu Archive" vào mỗi tối Chủ nhật để đóng băng lịch sử 52 tuần/năm.')) +
      '</div></div>';

    container.innerHTML = html;
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    var report = LifeOS.core.auditExporter.buildReport(selectedEndDate);

    document.getElementById('audEndDate').onchange = function (e) {
      selectedEndDate = e.target.value || u.todayStr();
      LifeOS.core.router.refresh();
    };
    document.getElementById('btnCopyAudit').onclick = function () {
      u.copyText(report.markdown).then(function (ok) {
        LifeOS.ui.toast(ok ? 'Đã copy Weekly Audit!' : 'Không copy tự động được', ok ? 'Dán trực tiếp vào AI Coach để nhận phản biện.' : 'Hãy bôi đen khung Markdown và nhấn Ctrl+C.', ok ? 'success' : 'warning');
      });
    };
    document.getElementById('btnDownloadAudit').onclick = function () {
      u.downloadFile('LIFE_OS_AUDIT_' + report.end + '.md', report.markdown, 'text/markdown;charset=utf-8');
      LifeOS.ui.toast('Đã tải báo cáo .md', 'LIFE_OS_AUDIT_' + report.end + '.md', 'success');
    };
    document.getElementById('btnSaveAudit').onclick = function () {
      LifeOS.core.store.mutate(function (st) {
        st.weeklyAudits.push({ id: u.uuid('aud'), createdAt: new Date().toISOString(), start: report.start, end: report.end, daysLogged: report.daysLogged, alertsCount: report.alertsCount, markdown: report.markdown });
      });
      LifeOS.ui.toast('Đã lưu vào Archive', report.start + ' → ' + report.end, 'success');
      LifeOS.core.router.refresh();
    };

    container.querySelectorAll('[data-aud-go]').forEach(function (b) { b.onclick = function () { LifeOS.core.router.navigate(b.getAttribute('data-aud-go')); }; });
    container.querySelectorAll('[data-copy-aud]').forEach(function (b) {
      b.onclick = function () {
        var found = LifeOS.core.store.getState().weeklyAudits.find(function (x) { return x.id === b.getAttribute('data-copy-aud'); });
        if (found) u.copyText(found.markdown).then(function () { LifeOS.ui.toast('Đã copy bản lưu trữ', found.start + ' → ' + found.end, 'success'); });
      };
    });
    container.querySelectorAll('[data-del-aud]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-aud'); LifeOS.core.store.mutate(function (st) { st.weeklyAudits = st.weeklyAudits.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m19 = { render: render, afterRender: afterRender };
})(window.LifeOS);
