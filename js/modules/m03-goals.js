/* ==========================================================================
   LIFE OS × ARCH-15 — M03: Goals Tree (Goal → Milestone → Task) & 48h Exp
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var activeTab = 'goals';

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var today = u.todayStr();

    var header = LifeOS.ui.pageHeader({
      title: 'Goals & 48h Experiments',
      badges: '<span class="badge badge-mono">' + s.goals.length + ' Goals</span><span class="badge badge-mono">' + s.milestones.length + ' Milestones</span><span class="badge badge-cyan badge-mono">' + s.experiments48h.length + ' Thực nghiệm</span>',
      subtitle: 'Cây mục tiêu liên kết tự động Task → Milestone → Goal (%) và bộ theo dõi Thực nghiệm 48 giờ.',
      actions: '<button class="btn" id="btnAddExp48">' + ic('flask', 14) + ' Thực nghiệm 48h</button>' +
        '<button class="btn btn-primary" id="btnAddGoal">' + ic('plus', 14) + ' Thêm Goal</button>'
    });

    var tabs = '<div class="tabs mb-4">' +
      '<button class="tab-btn' + (activeTab === 'goals' ? ' is-active' : '') + '" data-g-tab="goals">' + ic('target', 14) + ' Cây Mục tiêu</button>' +
      '<button class="tab-btn' + (activeTab === 'exp' ? ' is-active' : '') + '" data-g-tab="exp">' + ic('flask', 14) + ' Thực nghiệm 48 giờ (' + s.experiments48h.length + ')</button>' +
    '</div>';

    var body = '';
    if (activeTab === 'goals') {
      if (!s.goals.length) {
        body = LifeOS.ui.emptyState('target', 'Chưa có mục tiêu nào', 'Thêm mục tiêu 30 ngày / 90 ngày / 1 năm / 5 năm để bắt đầu.');
      } else {
        body = '<div class="stack-lg">' + s.goals.map(function (g) {
          var msList = s.milestones.filter(function (m) { return m.goalId === g.id; });
          var looseTasks = s.tasks.filter(function (t) { return t.goalId === g.id && !t.milestoneId; });
          var priCls = g.priority === 'critical' ? 'badge-danger' : (g.priority === 'high' ? 'badge-warning' : '');
          return '<div class="card">' +
            '<div class="row-between" style="flex-wrap:wrap;gap:10px;">' +
              '<div style="min-width:0;flex:1;">' +
                '<div class="row-wrap mb-1">' +
                  '<span class="badge badge-primary badge-mono">' + u.esc(g.horizon) + '</span>' +
                  u.clusterBadge(g.cluster) +
                  '<span class="badge ' + priCls + '">' + u.esc(g.priority) + '</span>' +
                  '<span class="mono fs-xs text-muted">Hạn: ' + u.formatDateVN(g.dueDate) + '</span>' +
                '</div>' +
                '<h3 style="font-size:15px;font-weight:700;margin-top:4px;">' + u.esc(g.title) + '</h3>' +
                '<p class="fs-xs text-secondary mt-2">' + u.esc(g.criteria || '') + '</p>' +
              '</div>' +
              '<div class="row" style="gap:10px;">' +
                LifeOS.core.charts.renderProgressRing(null, g.progress || 0, { size: 54, stroke: 5, fontSize: 12 }) +
                '<div class="stack-sm" style="gap:4px;">' +
                  '<button class="btn btn-sm" data-add-ms="' + g.id + '">' + ic('plus', 12) + ' Milestone</button>' +
                  '<div class="row" style="gap:4px;">' +
                    '<button class="btn btn-sm btn-icon" data-edit-goal="' + g.id + '" title="Sửa Goal">' + ic('edit', 12) + '</button>' +
                    '<button class="btn btn-sm btn-icon btn-danger" data-del-goal="' + g.id + '" title="Xóa Goal">' + ic('trash', 12) + '</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="tree-branch">' +
              msList.map(function (ms) {
                var msTasks = s.tasks.filter(function (t) { return t.milestoneId === ms.id; });
                return '<div style="padding:8px 10px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--bg-input);">' +
                  '<div class="row-between" style="flex-wrap:wrap;gap:6px;">' +
                    '<label class="checkbox-row" style="flex:1;min-width:180px;">' +
                      '<input type="checkbox" data-toggle-ms="' + ms.id + '"' + (ms.status === 'completed' ? ' checked' : '') + '/>' +
                      '<span class="fs-sm fw-600" style="' + (ms.status === 'completed' ? 'text-decoration:line-through;color:var(--text-muted);' : '') + '">' + u.esc(ms.title) + '</span>' +
                    '</label>' +
                    '<div class="row">' +
                      '<span class="mono fs-xs text-muted">' + u.formatDateShort(ms.dueDate) + '</span>' +
                      '<span class="badge badge-mono">' + (ms.progress || 0) + '%</span>' +
                      '<button class="btn btn-ghost btn-icon btn-sm" data-add-task-ms="' + g.id + '|' + ms.id + '" title="Thêm Task vào Milestone">' + ic('plus', 12) + '</button>' +
                      '<button class="btn btn-ghost btn-icon btn-sm" data-del-ms="' + ms.id + '" title="Xóa Milestone">' + ic('trash', 12) + '</button>' +
                    '</div>' +
                  '</div>' +
                  (msTasks.length ? '<div class="tree-branch">' + msTasks.map(function (tk) {
                    return '<div class="row-between" style="font-size:12px;">' +
                      '<label class="checkbox-row"><input type="checkbox" data-toggle-task="' + tk.id + '"' + (tk.status === 'completed' ? ' checked' : '') + '/>' +
                      '<span style="' + (tk.status === 'completed' ? 'text-decoration:line-through;color:var(--text-muted);' : '') + '">' + u.esc(tk.title) + '</span></label>' +
                      '<span class="mono fs-xs text-muted">' + u.formatDateShort(tk.dueDate) + '</span></div>';
                  }).join('') + '</div>' : '') +
                '</div>';
              }).join('') +
              (looseTasks.length ? '<div class="fs-xs text-muted">Tasks gắn trực tiếp Goal:</div>' + looseTasks.map(function (tk) {
                return '<div class="row-between" style="font-size:12px;padding:4px 8px;border:1px dashed var(--border-subtle);border-radius:6px;">' +
                  '<label class="checkbox-row"><input type="checkbox" data-toggle-task="' + tk.id + '"' + (tk.status === 'completed' ? ' checked' : '') + '/><span>' + u.esc(tk.title) + '</span></label>' +
                  '<span class="mono fs-xs text-muted">' + u.formatDateShort(tk.dueDate) + '</span></div>';
              }).join('') : '') +
            '</div>' +
          '</div>';
        }).join('') + '</div>';
      }
    } else {
      if (!s.experiments48h.length) {
        body = LifeOS.ui.emptyState('flask', 'Chưa có thực nghiệm 48 giờ nào', 'Kiểm chứng nhanh một giả thuyết hành vi (Giả thuyết → Hành động → Tiêu chí Đạt/Hỏng → Kết quả) trước khi áp dụng dài hạn.',
          '<button class="btn btn-primary btn-sm" id="btnAddExpEmpty">' + ic('plus', 13) + ' Tạo thực nghiệm 48h đầu tiên</button>');
      } else {
        body = '<div class="grid-2">' + s.experiments48h.map(function (ep) {
          var isOver = ep.status === 'running' && ep.endDate && ep.endDate < today;
          var stBadge = ep.status === 'passed' ? 'badge-success' : (ep.status === 'failed' ? 'badge-danger' : (isOver ? 'badge-warning' : 'badge-primary'));
          return '<div class="card stack-sm">' +
            '<div class="row-between">' +
              '<div class="row">' + u.clusterBadge(ep.cluster) + '<span class="badge ' + stBadge + '">' + (isOver ? 'QUÁ HẠN' : u.esc(ep.status.toUpperCase())) + '</span></div>' +
              '<span class="mono fs-xs text-muted">' + u.formatDateShort(ep.startDate) + ' → ' + u.formatDateShort(ep.endDate) + '</span>' +
            '</div>' +
            '<h3 style="font-size:14.5px;font-weight:700;">' + u.esc(ep.title) + '</h3>' +
            '<div class="fs-xs text-secondary"><strong>Giả thuyết:</strong> ' + u.esc(ep.hypothesis) + '</div>' +
            '<div class="fs-xs text-secondary"><strong>Hành động:</strong> ' + u.esc(ep.action) + '</div>' +
            '<div class="grid-2" style="gap:8px;">' +
              '<div class="card card-compact" style="background:var(--success-soft);border-color:var(--success-border);"><div class="fs-xs fw-600 text-success">Đạt khi:</div><div class="fs-xs">' + u.esc(ep.passCriteria) + '</div></div>' +
              '<div class="card card-compact" style="background:var(--danger-soft);border-color:var(--danger-border);"><div class="fs-xs fw-600 text-danger">Hỏng khi:</div><div class="fs-xs">' + u.esc(ep.failCriteria) + '</div></div>' +
            '</div>' +
            (ep.result ? '<div class="fs-xs"><strong>Kết quả:</strong> ' + u.esc(ep.result) + '</div>' : '') +
            '<div class="row" style="justify-content:flex-end;margin-top:4px;">' +
              (ep.status === 'running'
                ? '<button class="btn btn-sm btn-success" data-exp-resolve="' + ep.id + '|passed">Chốt Đạt</button><button class="btn btn-sm btn-danger" data-exp-resolve="' + ep.id + '|failed">Chốt Hỏng</button>'
                : '') +
              '<button class="btn btn-sm btn-ghost btn-icon" data-del-exp="' + ep.id + '">' + ic('trash', 13) + '</button>' +
            '</div>' +
          '</div>';
        }).join('') + '</div>';
      }
    }

    container.innerHTML = header + tabs + body;
  }

  function openGoalModal(existing) {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: existing ? 'Sửa Mục tiêu' : 'Thêm Mục tiêu mới',
      icon: 'target',
      body: '<div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Tiêu đề Goal *</label><input class="input" id="gm_title" value="' + u.esc(existing ? existing.title : '') + '"/></div>' +
        '<div class="form-group"><label class="form-label">Tầm nhìn</label><select class="select" id="gm_horizon"><option value="30 ngày">30 ngày</option><option value="90 ngày">90 ngày</option><option value="1 năm">1 năm</option><option value="5 năm">5 năm</option></select></div>' +
        '<div class="form-group"><label class="form-label">Cụm ARCH-15</label><input class="input mono" id="gm_cluster" value="' + u.esc(existing ? existing.cluster : 'C12') + '"/></div>' +
        '<div class="form-group"><label class="form-label">Ưu tiên</label><select class="select" id="gm_pri"><option value="critical">critical</option><option value="high">high</option><option value="medium">medium</option><option value="low">low</option></select></div>' +
        '<div class="form-group"><label class="form-label">Hạn chót</label><input type="date" class="input" id="gm_due" value="' + u.esc(existing ? existing.dueDate : '2027-01-28') + '"/></div>' +
        '<div class="form-group full"><label class="form-label">Tiêu chí hoàn thành</label><textarea class="textarea" id="gm_crit">' + u.esc(existing ? existing.criteria : '') + '</textarea></div>' +
      '</div>',
      footer: '<button class="btn" id="gmCancel">Hủy</button><button class="btn btn-primary" id="gmSave">Lưu Goal</button>',
      onMount: function () {
        if (existing) {
          document.getElementById('gm_horizon').value = existing.horizon;
          document.getElementById('gm_pri').value = existing.priority;
        }
        document.getElementById('gmCancel').onclick = LifeOS.ui.closeModal;
        document.getElementById('gmSave').onclick = function () {
          var title = document.getElementById('gm_title').value.trim();
          if (!title) { LifeOS.ui.toast('Thiếu tiêu đề', 'Vui lòng nhập tiêu đề mục tiêu.', 'warning'); return; }
          LifeOS.core.store.mutate(function (s) {
            if (existing) {
              var g = s.goals.find(function (x) { return x.id === existing.id; });
              if (g) Object.assign(g, { title: title, horizon: document.getElementById('gm_horizon').value, cluster: document.getElementById('gm_cluster').value.trim(), priority: document.getElementById('gm_pri').value, dueDate: document.getElementById('gm_due').value, criteria: document.getElementById('gm_crit').value.trim() });
            } else {
              s.goals.push({ id: u.uuid('g'), title: title, category: 'Custom', cluster: document.getElementById('gm_cluster').value.trim() || 'C09', horizon: document.getElementById('gm_horizon').value, startDate: u.todayStr(), dueDate: document.getElementById('gm_due').value, priority: document.getElementById('gm_pri').value, criteria: document.getElementById('gm_crit').value.trim(), status: 'active', progress: 0 });
            }
          });
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function openExpModal() {
    var u = LifeOS.core.utils;
    var today = u.todayStr();
    LifeOS.ui.openModal({
      title: 'Tạo Thực nghiệm 48 giờ',
      icon: 'flask',
      body: '<div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Tên thực nghiệm *</label><input class="input" id="ep_title" placeholder="VD: Bỏ điện thoại ở bàn học trước 22:00"/></div>' +
        '<div class="form-group"><label class="form-label">Cụm</label><input class="input mono" id="ep_cluster" value="C01"/></div>' +
        '<div class="form-group"><label class="form-label">Ngày bắt đầu</label><input type="date" class="input" id="ep_start" value="' + today + '"/></div>' +
        '<div class="form-group full"><label class="form-label">Giả thuyết</label><input class="input" id="ep_hyp" placeholder="Nếu làm X thì Y sẽ xảy ra..."/></div>' +
        '<div class="form-group full"><label class="form-label">Hành động 48h</label><input class="input" id="ep_act"/></div>' +
        '<div class="form-group"><label class="form-label">Tiêu chí Đạt</label><input class="input" id="ep_pass"/></div>' +
        '<div class="form-group"><label class="form-label">Tiêu chí Hỏng</label><input class="input" id="ep_fail"/></div>' +
      '</div>',
      footer: '<button class="btn" id="epCancel">Hủy</button><button class="btn btn-primary" id="epSave">Bắt đầu 48h</button>',
      onMount: function () {
        document.getElementById('epCancel').onclick = LifeOS.ui.closeModal;
        document.getElementById('epSave').onclick = function () {
          var title = document.getElementById('ep_title').value.trim();
          if (!title) { LifeOS.ui.toast('Thiếu tên', 'Vui lòng nhập tên thực nghiệm.', 'warning'); return; }
          var start = document.getElementById('ep_start').value || today;
          LifeOS.core.store.mutate(function (s) {
            s.experiments48h.push({
              id: u.uuid('ep'), title: title, cluster: document.getElementById('ep_cluster').value.trim() || 'C04',
              hypothesis: document.getElementById('ep_hyp').value.trim(), action: document.getElementById('ep_act').value.trim(),
              passCriteria: document.getElementById('ep_pass').value.trim(), failCriteria: document.getElementById('ep_fail').value.trim(),
              startDate: start, endDate: u.addDays(start, 2), status: 'running', result: ''
            });
          });
          activeTab = 'exp';
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    container.querySelectorAll('[data-g-tab]').forEach(function (b) {
      b.onclick = function () { activeTab = b.getAttribute('data-g-tab'); LifeOS.core.router.refresh(); };
    });
    document.getElementById('btnAddGoal').onclick = function () { openGoalModal(null); };
    document.getElementById('btnAddExp48').onclick = openExpModal;
    var emptyExp = document.getElementById('btnAddExpEmpty');
    if (emptyExp) emptyExp.onclick = openExpModal;

    container.querySelectorAll('[data-edit-goal]').forEach(function (b) {
      b.onclick = function () {
        var g = LifeOS.core.store.getState().goals.find(function (x) { return x.id === b.getAttribute('data-edit-goal'); });
        if (g) openGoalModal(g);
      };
    });
    container.querySelectorAll('[data-del-goal]').forEach(function (b) {
      b.onclick = function () {
        var gid = b.getAttribute('data-del-goal');
        LifeOS.ui.confirmDialog({ title: 'Xóa Goal', message: 'Sẽ xóa Goal và toàn bộ Milestones trực thuộc.', danger: true }).then(function (ok) {
          if (!ok) return;
          LifeOS.core.store.mutate(function (s) {
            s.goals = s.goals.filter(function (x) { return x.id !== gid; });
            s.milestones = s.milestones.filter(function (x) { return x.goalId !== gid; });
          });
          LifeOS.core.router.refresh();
        });
      };
    });

    container.querySelectorAll('[data-add-ms]').forEach(function (b) {
      b.onclick = function () {
        var gid = b.getAttribute('data-add-ms');
        LifeOS.ui.openModal({
          title: 'Thêm Milestone', icon: 'target', size: 'sm',
          body: '<div class="stack-md"><div class="form-group"><label class="form-label">Tên Milestone *</label><input class="input" id="ms_title"/></div>' +
            '<div class="form-group"><label class="form-label">Hạn</label><input type="date" class="input" id="ms_due" value="' + u.addDays(u.todayStr(), 14) + '"/></div></div>',
          footer: '<button class="btn" id="msCancel">Hủy</button><button class="btn btn-primary" id="msSave">Thêm</button>',
          onMount: function () {
            document.getElementById('msCancel').onclick = LifeOS.ui.closeModal;
            document.getElementById('msSave').onclick = function () {
              var title = document.getElementById('ms_title').value.trim();
              if (!title) return;
              LifeOS.core.store.mutate(function (s) {
                s.milestones.push({ id: u.uuid('ms'), goalId: gid, title: title, dueDate: document.getElementById('ms_due').value, status: 'pending', progress: 0 });
              }, { recomputeGoals: true });
              LifeOS.ui.closeModal();
              LifeOS.core.router.refresh();
            };
          }
        });
      };
    });

    container.querySelectorAll('[data-toggle-ms]').forEach(function (chk) {
      chk.onchange = function () {
        var mid = chk.getAttribute('data-toggle-ms');
        LifeOS.core.store.mutate(function (s) {
          var m = s.milestones.find(function (x) { return x.id === mid; });
          if (m) { m.status = chk.checked ? 'completed' : 'pending'; m.progress = chk.checked ? 100 : 0; }
        }, { recomputeGoals: true });
        LifeOS.core.router.refresh();
      };
    });

    container.querySelectorAll('[data-del-ms]').forEach(function (b) {
      b.onclick = function () {
        var mid = b.getAttribute('data-del-ms');
        LifeOS.core.store.mutate(function (s) { s.milestones = s.milestones.filter(function (x) { return x.id !== mid; }); }, { recomputeGoals: true });
        LifeOS.core.router.refresh();
      };
    });

    container.querySelectorAll('[data-add-task-ms]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-add-task-ms').split('|');
        LifeOS.ui.openModal({
          title: 'Thêm Task vào Milestone', icon: 'checkSquare', size: 'sm',
          body: '<div class="stack-md"><div class="form-group"><label class="form-label">Tiêu đề Task *</label><input class="input" id="mt_title"/></div>' +
            '<div class="form-group"><label class="form-label">Hạn</label><input type="date" class="input" id="mt_due" value="' + u.todayStr() + '"/></div></div>',
          footer: '<button class="btn" id="mtCancel">Hủy</button><button class="btn btn-primary" id="mtSave">Thêm</button>',
          onMount: function () {
            document.getElementById('mtCancel').onclick = LifeOS.ui.closeModal;
            document.getElementById('mtSave').onclick = function () {
              var title = document.getElementById('mt_title').value.trim();
              if (!title) return;
              LifeOS.core.store.mutate(function (s) {
                s.tasks.push({ id: u.uuid('tk'), title: title, desc: '', category: 'GOAL', priority: 'high', status: 'todo', dueDate: document.getElementById('mt_due').value, goalId: parts[0], milestoneId: parts[1], projectId: '', completedAt: null });
              }, { recomputeGoals: true });
              LifeOS.ui.closeModal();
              LifeOS.core.router.refresh();
            };
          }
        });
      };
    });

    container.querySelectorAll('[data-toggle-task]').forEach(function (chk) {
      chk.onchange = function () {
        var tid = chk.getAttribute('data-toggle-task');
        LifeOS.core.store.mutate(function (s) {
          var t = s.tasks.find(function (x) { return x.id === tid; });
          if (t) {
            t.status = chk.checked ? 'completed' : 'todo';
            t.completedAt = chk.checked ? new Date().toISOString() : null;
          }
        }, { recomputeGoals: true });
        LifeOS.core.router.refresh();
      };
    });

    container.querySelectorAll('[data-exp-resolve]').forEach(function (b) {
      b.onclick = function () {
        var parts = b.getAttribute('data-exp-resolve').split('|');
        LifeOS.ui.openModal({
          title: 'Chốt kết quả Thực nghiệm 48h (' + (parts[1] === 'passed' ? 'Đạt' : 'Hỏng') + ')',
          icon: 'flask', size: 'sm',
          body: '<div class="form-group"><label class="form-label">Bài học / Dữ liệu thu được</label><textarea class="textarea" id="ep_res"></textarea></div>',
          footer: '<button class="btn" id="eprCancel">Hủy</button><button class="btn btn-primary" id="eprSave">Chốt</button>',
          onMount: function () {
            document.getElementById('eprCancel').onclick = LifeOS.ui.closeModal;
            document.getElementById('eprSave').onclick = function () {
              LifeOS.core.store.mutate(function (s) {
                var ep = s.experiments48h.find(function (x) { return x.id === parts[0]; });
                if (ep) { ep.status = parts[1]; ep.result = document.getElementById('ep_res').value.trim(); }
              });
              LifeOS.ui.closeModal();
              LifeOS.core.router.refresh();
            };
          }
        });
      };
    });

    container.querySelectorAll('[data-del-exp]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-del-exp');
        LifeOS.core.store.mutate(function (s) { s.experiments48h = s.experiments48h.filter(function (x) { return x.id !== id; }); });
        LifeOS.core.router.refresh();
      };
    });
  }

  LifeOS.modules.m03 = { render: render, afterRender: afterRender };
})(window.LifeOS);
