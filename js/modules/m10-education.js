/* ==========================================================================
   LIFE OS × ARCH-15 — M10: ĐH Thủy Lợi — Software Engineering (HK1 Jan 2027)
   Courses | 4-Day Schedule | Exam Tracker | Assignments | GPA Calculator
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var edu = s.education;
    var courses = edu.courses || [];
    var exams = (edu.exams || []).slice().sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); });
    var assigns = edu.assignments || [];

    var totalCredits = u.sum(courses.map(function (c) { return c.credits; }));
    var passed = courses.filter(function (c) { return c.status === 'passed'; }).length;
    var graded = courses.filter(function (c) { return c.grade !== null && c.grade !== undefined && c.grade !== ''; });
    var weightedSum = u.sum(graded.map(function (c) { return (Number(c.grade) || 0) * (Number(c.credits) || 1); }));
    var gradedCredits = u.sum(graded.map(function (c) { return Number(c.credits) || 1; }));
    var curGPA = gradedCredits > 0 ? (weightedSum / gradedCredits).toFixed(2) : '—';

    var html = LifeOS.ui.pageHeader({
      title: 'ĐH Thủy Lợi — ' + edu.semester,
      badges: u.clusterBadge('EDU') + '<span class="badge badge-danger">Rào chắn HK1: Qua sạch 100% môn</span>',
      subtitle: 'Kỹ thuật Phần mềm (Năm nhất) · Lịch lên lớp trung bình 4 buổi/tuần (3–6h/buổi) · Kỳ thi HK1 tháng 1/2027.',
      actions: '<button class="btn" id="btnAddExam">' + ic('calendar', 14) + ' Lịch thi</button>' +
        '<button class="btn" id="btnAddAssign">' + ic('checkSquare', 14) + ' Bài tập</button>' +
        '<button class="btn btn-primary" id="btnAddCourse">' + ic('plus', 14) + ' Thêm môn học</button>'
    });

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">Số môn / Tín chỉ</div><div class="kpi-value">' + courses.length + ' / ' + totalCredits + '</div><div class="kpi-sub">Đã qua: ' + passed + '/' + courses.length + ' môn</div></div>' +
      '<div class="kpi-card accent-green"><div class="kpi-label">GPA hiện tại (hệ 4)</div><div class="kpi-value">' + curGPA + '</div><div class="kpi-sub">Mục tiêu: ' + edu.targetGPA + '</div></div>' +
      '<div class="kpi-card accent-red"><div class="kpi-label">Kỳ thi sắp tới</div><div class="kpi-value">' + exams.filter(function (e) { return e.status !== 'done'; }).length + '</div><div class="kpi-sub">Rào chắn bắt buộc T1/2027</div></div>' +
      '<div class="kpi-card accent-amber"><div class="kpi-label">Bài tập chưa xong</div><div class="kpi-value">' + assigns.filter(function (a) { return !a.done; }).length + '</div><div class="kpi-sub">Tổng: ' + assigns.length + ' bài tập</div></div>' +
    '</div>';

    html += '<div class="grid-12">' +
      '<div class="card col-12"><div class="card-header"><span class="card-title">' + ic('graduation', 14) + ' Danh sách Môn học HK1 (' + courses.length + ')</span></div>' +
        (courses.length
          ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Mã</th><th>Tên môn</th><th class="num">TC</th><th>Lịch học</th><th>Trạng thái</th><th class="num">Điểm (hệ 4)</th><th class="num">Thao tác</th></tr></thead><tbody>' +
            courses.map(function (c) {
              return '<tr><td data-label="Mã" class="mono">' + u.esc(c.code) + '</td>' +
                '<td data-label="Tên môn" class="fw-600">' + u.esc(c.name) + '</td>' +
                '<td data-label="TC" class="num">' + (c.credits || 3) + '</td>' +
                '<td data-label="Lịch học" class="fs-xs text-secondary">' + u.esc(c.schedule || '—') + '</td>' +
                '<td data-label="Trạng thái"><select class="select select-sm" style="width:120px;" data-cr-status="' + c.id + '">' +
                  '<option value="active"' + (c.status === 'active' ? ' selected' : '') + '>Đang học</option>' +
                  '<option value="passed"' + (c.status === 'passed' ? ' selected' : '') + '>Đã qua</option>' +
                  '<option value="retake"' + (c.status === 'retake' ? ' selected' : '') + '>Thi lại</option></select></td>' +
                '<td data-label="Điểm" class="num"><input type="number" step="0.1" min="0" max="4" class="input input-sm mono text-right" style="width:68px;display:inline-block;" data-cr-grade="' + c.id + '" value="' + (c.grade !== null && c.grade !== undefined ? c.grade : '') + '" placeholder="—"/></td>' +
                '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-cr="' + c.id + '">' + ic('trash', 13) + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
          : LifeOS.ui.emptyState('graduation', 'Chưa nhập danh sách môn học HK1', 'Thêm các môn học thật của bạn tại ĐH Thủy Lợi để quản lý lịch học, lịch thi và GPA.',
            '<button class="btn btn-primary btn-sm" id="btnAddCourseEmp">' + ic('plus', 13) + ' Thêm môn đầu tiên</button>')) +
      '</div>' +

      '<div class="card col-6"><div class="card-header"><span class="card-title">' + ic('calendar', 14) + ' Lịch thi HK1 (' + exams.length + ')</span></div>' +
        (exams.length
          ? '<div class="stack-sm">' + exams.map(function (ex) {
              return '<div class="row-between" style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-input);">' +
                '<div><div class="fw-600 fs-sm">' + u.esc(ex.title) + '</div><div class="mono fs-xs text-muted">' + u.formatDateVN(ex.date) + ' · ' + u.esc(ex.time || '') + (ex.room ? ' · Phòng ' + u.esc(ex.room) : '') + '</div></div>' +
                '<div class="row"><button class="btn btn-sm ' + (ex.status === 'done' ? 'btn-success' : '') + '" data-toggle-ex="' + ex.id + '">' + (ex.status === 'done' ? 'Đã thi' : 'Sắp thi') + '</button>' +
                '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-ex="' + ex.id + '">' + ic('trash', 12) + '</button></div></div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('calendar', 'Chưa có lịch thi nào', 'Thêm ngày thi HK1 tháng 1/2027 để hiện tự động lên Calendar hợp nhất.')) +
      '</div>' +

      '<div class="card col-6"><div class="card-header"><span class="card-title">' + ic('checkSquare', 14) + ' Bài tập / Deadline (' + assigns.length + ')</span></div>' +
        (assigns.length
          ? '<div class="stack-sm">' + assigns.map(function (a) {
              return '<div class="row-between" style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;">' +
                '<label class="checkbox-row"><input type="checkbox" data-toggle-as="' + a.id + '"' + (a.done ? ' checked' : '') + '/>' +
                '<span class="fs-sm" style="' + (a.done ? 'text-decoration:line-through;color:var(--text-muted);' : '') + '">' + u.esc(a.title) + '</span></label>' +
                '<div class="row"><span class="mono fs-xs text-muted">' + u.formatDateShort(a.dueDate) + '</span>' +
                '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-as="' + a.id + '">' + ic('trash', 12) + '</button></div></div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('checkSquare', 'Chưa có bài tập nào', 'Ghi lại bài tập lớn, lab hoặc đề cương ôn thi cần hoàn thành.')) +
      '</div>' +
    '</div>';

    container.innerHTML = html;
  }

  function openCourseModal() {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: 'Thêm Môn học HK1', icon: 'graduation', size: 'sm',
      body: '<div class="stack-md">' +
        '<div class="form-grid"><div class="form-group"><label class="form-label">Mã môn</label><input class="input mono" id="cr_code" placeholder="CSE101"/></div>' +
        '<div class="form-group"><label class="form-label">Số tín chỉ</label><input type="number" class="input mono" id="cr_tc" value="3"/></div></div>' +
        '<div class="form-group"><label class="form-label">Tên môn *</label><input class="input" id="cr_name" placeholder="Nhập môn Lập trình C"/></div>' +
        '<div class="form-group"><label class="form-label">Lịch học</label><input class="input" id="cr_sch" placeholder="T2, T5 chiều"/></div></div>',
      footer: '<button class="btn" id="crC">Hủy</button><button class="btn btn-primary" id="crS">Lưu môn</button>',
      onMount: function () {
        document.getElementById('crC').onclick = LifeOS.ui.closeModal;
        document.getElementById('crS').onclick = function () {
          var name = document.getElementById('cr_name').value.trim();
          if (!name) return;
          LifeOS.core.store.mutate(function (st) {
            st.education.courses.push({ id: u.uuid('cr'), code: document.getElementById('cr_code').value.trim() || 'MON', name: name, credits: Number(document.getElementById('cr_tc').value) || 3, schedule: document.getElementById('cr_sch').value.trim(), instructor: '', status: 'active', grade: null });
          });
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    document.getElementById('btnAddCourse').onclick = openCourseModal;
    var emp = document.getElementById('btnAddCourseEmp');
    if (emp) emp.onclick = openCourseModal;

    document.getElementById('btnAddExam').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Lịch thi HK1', icon: 'calendar', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Môn / Tiêu đề thi *</label><input class="input" id="ex_t" placeholder="Thi cuối kỳ Giải tích 1"/></div>' +
          '<div class="form-grid"><div class="form-group"><label class="form-label">Ngày thi</label><input type="date" class="input" id="ex_d" value="2027-01-18"/></div>' +
          '<div class="form-group"><label class="form-label">Giờ thi</label><input type="time" class="input mono" id="ex_tm" value="08:00"/></div></div>' +
          '<div class="form-group"><label class="form-label">Phòng thi</label><input class="input" id="ex_r" placeholder="A2-301"/></div></div>',
        footer: '<button class="btn" id="exC">Hủy</button><button class="btn btn-primary" id="exS">Lưu</button>',
        onMount: function () {
          document.getElementById('exC').onclick = LifeOS.ui.closeModal;
          document.getElementById('exS').onclick = function () {
            var t = document.getElementById('ex_t').value.trim();
            if (!t) return;
            LifeOS.core.store.mutate(function (st) { st.education.exams.push({ id: u.uuid('ex'), courseId: '', title: t, date: document.getElementById('ex_d').value, time: document.getElementById('ex_tm').value, room: document.getElementById('ex_r').value.trim(), status: 'upcoming', score: null }); });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    document.getElementById('btnAddAssign').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Bài tập / Deadline', icon: 'checkSquare', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Tên bài tập *</label><input class="input" id="as_t"/></div>' +
          '<div class="form-group"><label class="form-label">Hạn nộp</label><input type="date" class="input" id="as_d" value="' + u.addDays(u.todayStr(), 5) + '"/></div></div>',
        footer: '<button class="btn" id="asC">Hủy</button><button class="btn btn-primary" id="asS">Lưu</button>',
        onMount: function () {
          document.getElementById('asC').onclick = LifeOS.ui.closeModal;
          document.getElementById('asS').onclick = function () {
            var t = document.getElementById('as_t').value.trim();
            if (!t) return;
            LifeOS.core.store.mutate(function (st) { st.education.assignments.push({ id: u.uuid('as'), title: t, dueDate: document.getElementById('as_d').value, done: false }); });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    container.querySelectorAll('[data-cr-status]').forEach(function (sel) {
      sel.onchange = function () {
        var id = sel.getAttribute('data-cr-status');
        LifeOS.core.store.mutate(function (st) { var c = st.education.courses.find(function (x) { return x.id === id; }); if (c) c.status = sel.value; });
        LifeOS.core.router.refresh();
      };
    });
    container.querySelectorAll('[data-cr-grade]').forEach(function (inp) {
      inp.onchange = function () {
        var id = inp.getAttribute('data-cr-grade');
        LifeOS.core.store.mutate(function (st) { var c = st.education.courses.find(function (x) { return x.id === id; }); if (c) c.grade = inp.value === '' ? null : Number(inp.value); });
        LifeOS.core.router.refresh();
      };
    });
    container.querySelectorAll('[data-del-cr]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-cr'); LifeOS.core.store.mutate(function (st) { st.education.courses = st.education.courses.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-toggle-ex]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-toggle-ex'); LifeOS.core.store.mutate(function (st) { var ex = st.education.exams.find(function (x) { return x.id === id; }); if (ex) ex.status = ex.status === 'done' ? 'upcoming' : 'done'; }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-ex]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-ex'); LifeOS.core.store.mutate(function (st) { st.education.exams = st.education.exams.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-toggle-as]').forEach(function (c) {
      c.onchange = function () { var id = c.getAttribute('data-toggle-as'); LifeOS.core.store.mutate(function (st) { var a = st.education.assignments.find(function (x) { return x.id === id; }); if (a) a.done = c.checked; }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-as]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-as'); LifeOS.core.store.mutate(function (st) { st.education.assignments = st.education.assignments.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m10 = { render: render, afterRender: afterRender };
})(window.LifeOS);
