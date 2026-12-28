/* ==========================================================================
   LIFE OS × ARCH-15 — M02: Profile, 3 Living Principles & System Targets
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var p = s.profile;
    var t = p.targets;
    var dayInfo = u.getDayNumber(p.startDate, u.todayStr());
    var bmi = u.calcBMI(p.baselineStats.weightKg, p.baselineStats.heightCm);

    var html = LifeOS.ui.pageHeader({
      title: 'Profile & Principles — ' + p.handle,
      badges: '<span class="badge badge-primary badge-mono">' + u.esc(dayInfo.label) + '</span><span class="badge badge-mono">BMI nền ' + bmi + '</span>',
      subtitle: 'Hồ sơ định danh, 3 nguyên tắc sống bất di bất dịch, ngưỡng hệ thống & niềm tin đã bị lật đổ (C15).',
      actions: '<button class="btn" id="profAddPrinciple">' + ic('plus', 14) + ' Thêm nguyên tắc</button>' +
        '<button class="btn btn-primary" id="profSaveAll">' + ic('check', 14) + ' Lưu hồ sơ &amp; ngưỡng</button>'
    });

    html += '<div class="grid-12">' +
      // Identity Form
      '<div class="card col-7">' +
        '<div class="card-header"><span class="card-title">' + ic('user', 14) + ' Định danh & Bối cảnh</span></div>' +
        '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Handle chủ sở hữu</label><input class="input mono" id="pf_handle" value="' + u.esc(p.handle) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Ngày bắt đầu chính thức (Day 1)</label><input type="date" class="input mono" id="pf_start" value="' + u.esc(p.startDate) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Tuổi</label><input type="number" class="input mono" id="pf_age" value="' + u.esc(p.age) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Nơi ở</label><input class="input" id="pf_loc" value="' + u.esc(p.location) + '"/></div>' +
          '<div class="form-group full"><label class="form-label">Trường & Ngành học</label><input class="input" id="pf_uni" value="' + u.esc(p.university) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Chiều cao nền (cm)</label><input type="number" class="input mono" id="pf_h" value="' + u.esc(p.baselineStats.heightCm) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Cân nặng nền (kg)</label><input type="number" step="0.1" class="input mono" id="pf_w" value="' + u.esc(p.baselineStats.weightKg) + '"/></div>' +
          '<div class="form-group full"><label class="form-label">Ghi chú Da (C01)</label><textarea class="textarea" id="pf_skin">' + u.esc(p.skinNote || '') + '</textarea></div>' +
          '<div class="form-group full"><label class="form-label">Ghi chú Khuôn mặt & Tư thế</label><textarea class="textarea" id="pf_face">' + u.esc(p.facePostureNote || '') + '</textarea></div>' +
        '</div>' +
      '</div>' +

      // Editable System Targets
      '<div class="card col-5">' +
        '<div class="card-header"><span class="card-title">' + ic('target', 14) + ' Ngưỡng & Mục tiêu Hệ thống</span></div>' +
        '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Giờ ngủ mục tiêu</label><input type="time" class="input mono" id="tg_sleep" value="' + u.esc(t.sleepTime) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Giờ dậy mục tiêu</label><input type="time" class="input mono" id="tg_wake" value="' + u.esc(t.wakeTime) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Cắt cà phê sau</label><input type="time" class="input mono" id="tg_caf" value="' + u.esc(t.caffeineCutoff) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Trần TikTok (phút/ngày)</label><input type="number" class="input mono" id="tg_tk" value="' + u.esc(t.tiktokLimitMin) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Khung giờ TikTok</label><input class="input mono" id="tg_tkWin" value="' + u.esc(t.tiktokWindow) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Tiếng Anh / ngày (phút)</label><input type="number" class="input mono" id="tg_en" value="' + u.esc(t.englishDailyMin) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Buổi tập / tuần</label><input type="number" class="input mono" id="tg_fit" value="' + u.esc(t.fitnessWeeklyTarget) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Debug Log / tuần</label><input type="number" class="input mono" id="tg_dbg" value="' + u.esc(t.debugLogsWeeklyTarget) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Chi phí sống / tháng</label><input type="number" class="input mono" id="tg_cost" value="' + u.esc(t.monthlyLivingCost) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Thu nhập tự kiếm / tháng</label><input type="number" class="input mono" id="tg_inc" value="' + u.esc(t.monthlyIncomeTarget) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Quỹ Dự phòng 3 tháng</label><input type="number" class="input mono" id="tg_em" value="' + u.esc(t.emergency3mTarget) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Quỹ Exit 6 tháng</label><input type="number" class="input mono" id="tg_exit" value="' + u.esc(t.exit6mTarget) + '"/></div>' +
          '<div class="form-group full"><label class="form-label">Mốc TOEIC mở khóa HSK</label><input type="number" class="input mono" id="tg_toeic" value="' + u.esc(t.toeicTarget) + '"/></div>' +
        '</div>' +
      '</div>' +

      // 3 Core Principles
      '<div class="card col-12">' +
        '<div class="card-header"><span class="card-title">' + ic('shieldCheck', 14) + ' 3 Nguyên tắc Sống bất di bất dịch</span></div>' +
        '<div class="grid-3">' +
        p.principles.map(function (pr) {
          return '<div class="card card-elevated stack-sm">' +
            '<div class="row-between"><strong>' + u.esc(pr.title) + '</strong>' + u.clusterBadge(pr.cluster) + '</div>' +
            '<p class="fs-sm text-secondary" style="line-height:1.5;flex:1;">' + u.esc(pr.detail) + '</p>' +
            '<div class="row" style="justify-content:flex-end;">' +
              '<button class="btn btn-sm" data-edit-pr="' + pr.id + '">' + ic('edit', 12) + ' Sửa</button>' +
              '<button class="btn btn-sm btn-danger" data-del-pr="' + pr.id + '">' + ic('trash', 12) + '</button>' +
            '</div>' +
          '</div>';
        }).join('') +
        '</div>' +
      '</div>' +

      // Overturned Beliefs Archive
      '<div class="card col-12">' +
        '<div class="card-header"><span class="card-title">' + ic('rotateCcw', 14) + ' Niềm tin cũ đã bị lật đổ (Overturned Beliefs — C15)</span>' +
          '<button class="btn btn-sm" id="btnAddBelief">' + ic('plus', 13) + ' Ghi niềm tin mới</button></div>' +
        ((p.overturnedBeliefs || []).length
          ? '<div class="stack-sm">' + p.overturnedBeliefs.map(function (b, idx) {
              return '<div class="row-between" style="padding:8px 12px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-input);">' +
                '<span class="fs-sm">' + u.esc(b) + '</span>' +
                '<button class="btn btn-ghost btn-icon btn-sm" data-del-belief="' + idx + '">' + ic('trash', 13) + '</button></div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('rotateCcw', 'Chưa ghi nhận niềm tin nào bị lật đổ', 'Mỗi khi thực nghiệm 48h hoặc kiểm toán Chủ nhật bác bỏ một giả định cũ, lưu lại tại đây để đổ vào YAML Ledger.')) +
      '</div>' +
    '</div>' + LifeOS.ui.healthDisclaimer();

    container.innerHTML = html;
  }

  function openPrincipleModal(existing) {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: existing ? 'Sửa nguyên tắc sống' : 'Thêm nguyên tắc sống',
      icon: 'shieldCheck',
      body: '<div class="stack-md">' +
        '<div class="form-group"><label class="form-label">Tiêu đề *</label><input class="input" id="pr_title" value="' + u.esc(existing ? existing.title : '') + '"/></div>' +
        '<div class="form-group"><label class="form-label">Cụm ARCH-15</label><input class="input mono" id="pr_cluster" value="' + u.esc(existing ? existing.cluster : 'C06') + '"/></div>' +
        '<div class="form-group"><label class="form-label">Diễn giải thực thi</label><textarea class="textarea" id="pr_detail">' + u.esc(existing ? existing.detail : '') + '</textarea></div>' +
      '</div>',
      footer: '<button class="btn" id="prCancel">Hủy</button><button class="btn btn-primary" id="prSave">Lưu</button>',
      onMount: function () {
        document.getElementById('prCancel').onclick = LifeOS.ui.closeModal;
        document.getElementById('prSave').onclick = function () {
          var title = document.getElementById('pr_title').value.trim();
          if (!title) { LifeOS.ui.toast('Thiếu tiêu đề', 'Vui lòng nhập tiêu đề nguyên tắc.', 'warning'); return; }
          var cluster = document.getElementById('pr_cluster').value.trim() || 'C06';
          var detail = document.getElementById('pr_detail').value.trim();
          LifeOS.core.store.mutate(function (s) {
            if (existing) {
              var it = s.profile.principles.find(function (x) { return x.id === existing.id; });
              if (it) { it.title = title; it.cluster = cluster; it.detail = detail; }
            } else {
              s.profile.principles.push({ id: u.uuid('pr'), title: title, cluster: cluster, detail: detail });
            }
          });
          LifeOS.ui.closeModal();
          LifeOS.ui.toast('Đã lưu nguyên tắc', title, 'success');
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    var val = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };

    document.getElementById('profSaveAll').onclick = function () {
      LifeOS.core.store.mutate(function (s) {
        s.profile.handle = val('pf_handle') || 'eryndorath';
        s.profile.startDate = val('pf_start') || '2026-12-29';
        s.profile.age = Number(val('pf_age')) || 18;
        s.profile.location = val('pf_loc');
        s.profile.university = val('pf_uni');
        s.profile.baselineStats.heightCm = Number(val('pf_h')) || 162;
        s.profile.baselineStats.weightKg = Number(val('pf_w')) || 52;
        s.profile.skinNote = val('pf_skin');
        s.profile.facePostureNote = val('pf_face');

        s.profile.targets.sleepTime = val('tg_sleep') || '22:30';
        s.profile.targets.wakeTime = val('tg_wake') || '06:00';
        s.profile.targets.caffeineCutoff = val('tg_caf') || '14:00';
        s.profile.targets.tiktokLimitMin = Number(val('tg_tk')) || 30;
        s.profile.targets.tiktokWindow = val('tg_tkWin') || '19:30-20:00';
        s.profile.targets.englishDailyMin = Number(val('tg_en')) || 50;
        s.profile.targets.fitnessWeeklyTarget = Number(val('tg_fit')) || 4;
        s.profile.targets.debugLogsWeeklyTarget = Number(val('tg_dbg')) || 3;
        s.profile.targets.monthlyLivingCost = Number(val('tg_cost')) || 3300000;
        s.profile.targets.monthlyIncomeTarget = Number(val('tg_inc')) || 5000000;
        s.profile.targets.emergency3mTarget = Number(val('tg_em')) || 9900000;
        s.profile.targets.exit6mTarget = Number(val('tg_exit')) || 19800000;
        s.profile.targets.toeicTarget = Number(val('tg_toeic')) || 650;
      });
      LifeOS.ui.toast('Đã lưu hồ sơ & ngưỡng', 'Các công thức cảnh báo & KPI đã cập nhật theo cấu hình mới.', 'success');
      LifeOS.core.router.refresh();
    };

    document.getElementById('profAddPrinciple').onclick = function () { openPrincipleModal(null); };
    container.querySelectorAll('[data-edit-pr]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-edit-pr');
        var pr = LifeOS.core.store.getState().profile.principles.find(function (x) { return x.id === id; });
        if (pr) openPrincipleModal(pr);
      };
    });
    container.querySelectorAll('[data-del-pr]').forEach(function (btn) {
      btn.onclick = function () {
        var id = btn.getAttribute('data-del-pr');
        LifeOS.ui.confirmDialog({ title: 'Xóa nguyên tắc sống', message: 'Bạn chắc chắn muốn xóa nguyên tắc này?', danger: true }).then(function (ok) {
          if (!ok) return;
          LifeOS.core.store.mutate(function (s) {
            s.profile.principles = s.profile.principles.filter(function (x) { return x.id !== id; });
          });
          LifeOS.core.router.refresh();
        });
      };
    });

    document.getElementById('btnAddBelief').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Ghi nhận niềm tin đã bị lật đổ',
        icon: 'rotateCcw',
        size: 'sm',
        body: '<div class="form-group"><label class="form-label">Mô tả niềm tin cũ → bằng chứng thực tế mới</label><textarea class="textarea" id="bel_input" placeholder="VD: Tưởng học 2h EN/ngày nhanh giỏi → thực tế 50p đều mỗi sáng bền hơn."></textarea></div>',
        footer: '<button class="btn" id="belCancel">Hủy</button><button class="btn btn-primary" id="belSave">Lưu</button>',
        onMount: function () {
          document.getElementById('belCancel').onclick = LifeOS.ui.closeModal;
          document.getElementById('belSave').onclick = function () {
            var txt = document.getElementById('bel_input').value.trim();
            if (!txt) return;
            LifeOS.core.store.mutate(function (s) {
              s.profile.overturnedBeliefs = s.profile.overturnedBeliefs || [];
              s.profile.overturnedBeliefs.push(txt + ' (' + u.todayStr() + ')');
            });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    container.querySelectorAll('[data-del-belief]').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.getAttribute('data-del-belief'));
        LifeOS.core.store.mutate(function (s) { s.profile.overturnedBeliefs.splice(idx, 1); });
        LifeOS.core.router.refresh();
      };
    });
  }

  LifeOS.modules.m02 = { render: render, afterRender: afterRender };
})(window.LifeOS);
