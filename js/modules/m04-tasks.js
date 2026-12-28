/* ==========================================================================
   LIFE OS × ARCH-15 — M04: Tasks & Projects
   5 Views: List | Kanban (Drag+Tap) | Priority | Calendar | Completed
   Auto-Rollup into Milestone & Goal when Task marked completed
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  var viewMode = 'list';
  var searchQuery = '';
  var filterCat = 'ALL';

  var COLS = [
    { key: 'todo',        label: 'Cần làm' },
    { key: 'in_progress', label: 'Đang làm' },
    { key: 'blocked',     label: 'Chờ / Khóa' },
    { key: 'completed',   label: 'Hoàn thành' }
  ];

  var PRI_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

  function priBadge(pri) {
    var cls = pri === 'critical' ? 'badge-danger' : (pri === 'high' ? 'badge-warning' : (pri === 'low' ? '' : 'badge-primary'));
    return '<span class="badge ' + cls + '">' + LifeOS.core.utils.esc(pri) + '</span>';
  }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;

    var openCount = s.tasks.filter(function (t) { return t.status !== 'completed'; }).length;
    var doneCount = s.tasks.filter(function (t) { return t.status === 'completed'; }).length;

    var filtered = s.tasks.filter(function (t) {
      if (filterCat !== 'ALL' && t.category !== filterCat) return false;
      if (searchQuery && (t.title + ' ' + (t.desc || '')).toLowerCase().indexOf(searchQuery.toLowerCase()) === -1) return false;
      return true;
    });

    var header = LifeOS.ui.pageHeader({
      title: 'Tasks & Projects',
      badges: '<span class="badge badge-mono">' + openCount + ' mở</span><span class="badge badge-success badge-mono">' + doneCount + ' xong</span><span class="badge badge-mono">' + s.projects.length + ' Projects</span>',
      subtitle: 'Đánh dấu hoàn thành Task sẽ tự động tính lại tiến độ % cho Milestone & Goal cha.',
      actions: '<button class="btn" id="btnAddProject">' + ic('layers', 14) + ' Project</button>' +
        '<button class="btn btn-primary" id="btnAddTask">' + ic('plus', 14) + ' Thêm Task</button>'
    });

    var toolbar = '<div class="row-between mb-4" style="flex-wrap:wrap;gap:10px;">' +
      '<div class="tabs">' +
        '<button class="tab-btn' + (viewMode === 'list' ? ' is-active' : '') + '" data-tk-view="list">' + ic('list', 13) + ' List</button>' +
        '<button class="tab-btn' + (viewMode === 'kanban' ? ' is-active' : '') + '" data-tk-view="kanban">' + ic('columns', 13) + ' Kanban</button>' +
        '<button class="tab-btn' + (viewMode === 'priority' ? ' is-active' : '') + '" data-tk-view="priority">' + ic('zap', 13) + ' Priority</button>' +
        '<button class="tab-btn' + (viewMode === 'calendar' ? ' is-active' : '') + '" data-tk-view="calendar">' + ic('calendar', 13) + ' Calendar</button>' +
        '<button class="tab-btn' + (viewMode === 'completed' ? ' is-active' : '') + '" data-tk-view="completed">' + ic('check', 13) + ' Completed</button>' +
      '</div>' +
      '<div class="row" style="gap:8px;">' +
        '<input class="input input-sm" style="width:180px;" id="tkSearch" placeholder="Tìm task..." value="' + u.esc(searchQuery) + '"/>' +
        '<select class="select select-sm" style="width:130px;" id="tkCatFilter">' +
          '<option value="ALL"' + (filterCat === 'ALL' ? ' selected' : '') + '>Mọi nhóm</option>' +
          ['EDU','17c','C14','C01','C12','GOAL','SYS'].map(function (c) {
            return '<option value="' + c + '"' + (filterCat === c ? ' selected' : '') + '>' + c + '</option>';
          }).join('') +
        '</select>' +
      '</div></div>';

    // Projects Strip
    var projHtml = s.projects.length ? '<div class="card card-compact mb-4"><div class="row-between mb-2"><span class="card-title">Projects (' + s.projects.length + ')</span></div>' +
      '<div class="row-wrap">' + s.projects.map(function (pr) {
        return '<div class="badge badge-primary" style="padding:5px 10px;">' + u.esc(pr.name) + ' · ' + u.esc(pr.status) +
          ' <button type="button" style="background:none;border:none;color:inherit;cursor:pointer;padding:0 0 0 4px;" data-del-proj="' + pr.id + '" title="Xóa project">×</button></div>';
      }).join('') + '</div></div>' : '';

    var body = '';
    if (viewMode === 'list' || viewMode === 'completed') {
      var list = viewMode === 'completed'
        ? filtered.filter(function (t) { return t.status === 'completed'; })
        : filtered.filter(function (t) { return t.status !== 'completed'; });
      if (!list.length) {
        body = LifeOS.ui.emptyState('checkSquare', viewMode === 'completed' ? 'Chưa có Task hoàn thành' : 'Không có Task nào đang mở',
          'Bấm "Thêm Task" để tạo việc đầu tiên và gắn vào Milestone/Goal.');
      } else {
        body = '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr>' +
          '<th>Task</th><th>Nhóm</th><th>Ưu tiên</th><th>Trạng thái</th><th>Hạn</th><th class="num">Thao tác</th>' +
        '</tr></thead><tbody>' + list.map(function (tk) {
          var g = s.goals.find(function (x) { return x.id === tk.goalId; });
          return '<tr>' +
            '<td data-label="Task"><label class="checkbox-row"><input type="checkbox" data-tk-done="' + tk.id + '"' + (tk.status === 'completed' ? ' checked' : '') + '/>' +
              '<div><div class="fw-600" style="' + (tk.status === 'completed' ? 'text-decoration:line-through;color:var(--text-muted);' : '') + '">' + u.esc(tk.title) + '</div>' +
              (g ? '<div class="fs-xs text-muted">Goal: ' + u.esc(g.horizon) + '</div>' : '') + '</div></label></td>' +
            '<td data-label="Nhóm">' + u.clusterBadge(tk.category) + '</td>' +
            '<td data-label="Ưu tiên">' + priBadge(tk.priority) + '</td>' +
            '<td data-label="Trạng thái"><select class="select select-sm" style="width:120px;" data-tk-status="' + tk.id + '">' +
              COLS.map(function (c) { return '<option value="' + c.key + '"' + (tk.status === c.key ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') +
            '</select></td>' +
            '<td data-label="Hạn" class="mono fs-xs">' + u.formatDateVN(tk.dueDate) + '</td>' +
            '<td data-label="Thao tác" class="num"><button class="btn btn-ghost btn-icon btn-sm" data-edit-tk="' + tk.id + '">' + ic('edit', 13) + '</button>' +
              '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-tk="' + tk.id + '">' + ic('trash', 13) + '</button></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>';
      }
    } else if (viewMode === 'kanban') {
      body = '<div class="kanban-board">' + COLS.map(function (col) {
        var colTasks = filtered.filter(function (t) { return t.status === col.key; });
        return '<div class="kanban-col" data-kb-col="' + col.key + '">' +
          '<div class="kanban-col-header"><span>' + col.label + '</span><span class="mono">' + colTasks.length + '</span></div>' +
          (colTasks.length ? colTasks.map(function (tk) {
            return '<div class="kanban-card" draggable="true" data-kb-card="' + tk.id + '">' +
              '<div class="row-between">' + u.clusterBadge(tk.category) + priBadge(tk.priority) + '</div>' +
              '<div class="fs-sm fw-600">' + u.esc(tk.title) + '</div>' +
              '<div class="row-between fs-xs text-muted"><span class="mono">' + u.formatDateShort(tk.dueDate) + '</span>' +
                '<div class="row" style="gap:2px;">' +
                  '<button class="btn btn-ghost btn-icon btn-sm" data-edit-tk="' + tk.id + '">' + ic('edit', 11) + '</button>' +
                  '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-tk="' + tk.id + '">' + ic('trash', 11) + '</button>' +
                '</div></div>' +
              '<select class="select select-sm" data-tk-status="' + tk.id + '">' +
                COLS.map(function (c) { return '<option value="' + c.key + '"' + (tk.status === c.key ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') +
              '</select>' +
            '</div>';
          }).join('') : '<div class="fs-xs text-muted text-center" style="padding:18px 8px;">Thả thẻ vào đây</div>') +
        '</div>';
      }).join('') + '</div>';
    } else if (viewMode === 'priority') {
      var sorted = filtered.filter(function (t) { return t.status !== 'completed'; }).sort(function (a, b) {
        return (PRI_ORDER[a.priority] || 9) - (PRI_ORDER[b.priority] || 9);
      });
      body = sorted.length
        ? '<div class="stack-sm">' + sorted.map(function (tk) {
            return '<div class="card card-compact row-between" style="flex-wrap:wrap;gap:8px;">' +
              '<div class="row" style="gap:10px;min-width:0;flex:1;">' + priBadge(tk.priority) + u.clusterBadge(tk.category) + '<span class="fw-600 fs-sm">' + u.esc(tk.title) + '</span></div>' +
              '<div class="row"><span class="mono fs-xs text-muted">' + u.formatDateVN(tk.dueDate) + '</span>' +
                '<button class="btn btn-sm btn-success" data-tk-quickdone="' + tk.id + '">Xong</button></div></div>';
          }).join('') + '</div>'
        : LifeOS.ui.emptyState('zap', 'Không có Task đang mở theo mức ưu tiên', 'Mọi việc đều đã xong hoặc chưa tạo mới.');
    } else if (viewMode === 'calendar') {
      var month = u.currentMonthStr();
      var byDay = {};
      filtered.forEach(function (t) {
        if (!t.dueDate) return;
        byDay[t.dueDate] = byDay[t.dueDate] || [];
        byDay[t.dueDate].push(t);
      });
      var y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7)) - 1;
      var firstDow = new Date(Date.UTC(y, m, 1)).getUTCDay();
      var offset = (firstDow + 6) % 7;
      var daysInM = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      var cells = ['T2','T3','T4','T5','T6','T7','CN'].map(function (d) { return '<div class="calendar-dow">' + d + '</div>'; }).join('');
      for (var p = 0; p < offset; p++) cells += '<div class="calendar-cell is-outside"></div>';
      for (var d = 1; d <= daysInM; d++) {
        var ds = month + '-' + u.pad2(d);
        var listD = byDay[ds] || [];
        cells += '<div class="calendar-cell' + (ds === u.todayStr() ? ' is-today' : '') + '">' +
          '<span class="calendar-cell-num">' + d + '</span>' +
          listD.slice(0, 3).map(function (x) { return '<span class="calendar-chip is-task">' + u.esc(x.title) + '</span>'; }).join('') +
        '</div>';
      }
      body = '<div class="calendar-grid">' + cells + '</div>';
    }

    container.innerHTML = header + toolbar + projHtml + body;
  }

  function openTaskModal(existing) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: existing ? 'Sửa Task' : 'Thêm Task mới',
      icon: 'checkSquare',
      body: '<div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Tiêu đề *</label><input class="input" id="tk_title" value="' + u.esc(existing ? existing.title : '') + '"/></div>' +
        '<div class="form-group full"><label class="form-label">Mô tả</label><textarea class="textarea" id="tk_desc">' + u.esc(existing ? existing.desc : '') + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">Nhóm</label><select class="select" id="tk_cat">' +
          ['EDU','17c','C14','C01','C12','GOAL','SYS'].map(function (c) { return '<option value="' + c + '"' + (existing && existing.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Ưu tiên</label><select class="select" id="tk_pri">' +
          ['critical','high','medium','low'].map(function (p) { return '<option value="' + p + '"' + (existing && existing.priority === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Trạng thái</label><select class="select" id="tk_st">' +
          COLS.map(function (c) { return '<option value="' + c.key + '"' + (existing && existing.status === c.key ? ' selected' : '') + '>' + c.label + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Hạn</label><input type="date" class="input" id="tk_due" value="' + u.esc(existing ? existing.dueDate : u.todayStr()) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Gắn Goal</label><select class="select" id="tk_goal"><option value="">— Không —</option>' +
          s.goals.map(function (g) { return '<option value="' + g.id + '"' + (existing && existing.goalId === g.id ? ' selected' : '') + '>' + u.esc(g.horizon + ' · ' + g.title.slice(0, 36)) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label class="form-label">Gắn Milestone</label><select class="select" id="tk_ms"><option value="">— Không —</option>' +
          s.milestones.map(function (m) { return '<option value="' + m.id + '"' + (existing && existing.milestoneId === m.id ? ' selected' : '') + '>' + u.esc(m.title.slice(0, 42)) + '</option>'; }).join('') + '</select></div>' +
      '</div>',
      footer: '<button class="btn" id="tkCancel">Hủy</button><button class="btn btn-primary" id="tkSave">Lưu Task</button>',
      onMount: function () {
        document.getElementById('tkCancel').onclick = LifeOS.ui.closeModal;
        document.getElementById('tkSave').onclick = function () {
          var title = document.getElementById('tk_title').value.trim();
          if (!title) { LifeOS.ui.toast('Thiếu tiêu đề', 'Vui lòng nhập tiêu đề Task.', 'warning'); return; }
          var stVal = document.getElementById('tk_st').value;
          LifeOS.core.store.mutate(function (st) {
            var payload = {
              title: title, desc: document.getElementById('tk_desc').value.trim(),
              category: document.getElementById('tk_cat').value, priority: document.getElementById('tk_pri').value,
              status: stVal, dueDate: document.getElementById('tk_due').value,
              goalId: document.getElementById('tk_goal').value, milestoneId: document.getElementById('tk_ms').value,
              completedAt: stVal === 'completed' ? new Date().toISOString() : null
            };
            if (existing) {
              var found = st.tasks.find(function (x) { return x.id === existing.id; });
              if (found) Object.assign(found, payload);
            } else {
              st.tasks.push(Object.assign({ id: u.uuid('tk'), projectId: '' }, payload));
            }
          }, { recomputeGoals: true });
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    container.querySelectorAll('[data-tk-view]').forEach(function (b) {
      b.onclick = function () { viewMode = b.getAttribute('data-tk-view'); LifeOS.core.router.refresh(); };
    });
    document.getElementById('btnAddTask').onclick = function () { openTaskModal(null); };
    document.getElementById('btnAddProject').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm Project mới', icon: 'layers', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Tên Project *</label><input class="input" id="pj_name"/></div>' +
          '<div class="form-group"><label class="form-label">Loại</label><select class="select" id="pj_type"><option value="17c">Sản phẩm số 17c</option><option value="uni">Đại học</option><option value="personal">Cá nhân</option></select></div></div>',
        footer: '<button class="btn" id="pjCancel">Hủy</button><button class="btn btn-primary" id="pjSave">Tạo</button>',
        onMount: function () {
          document.getElementById('pjCancel').onclick = LifeOS.ui.closeModal;
          document.getElementById('pjSave').onclick = function () {
            var n = document.getElementById('pj_name').value.trim();
            if (!n) return;
            LifeOS.core.store.mutate(function (s) { s.projects.push({ id: u.uuid('pj'), name: n, type: document.getElementById('pj_type').value, goalId: '', status: 'active', techStack: '', repoUrl: '', liveUrl: '', notes: '' }); });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    var sInput = document.getElementById('tkSearch');
    if (sInput) sInput.oninput = u.debounce(function () { searchQuery = sInput.value; LifeOS.core.router.refresh(); }, 220);
    var cSel = document.getElementById('tkCatFilter');
    if (cSel) cSel.onchange = function () { filterCat = cSel.value; LifeOS.core.router.refresh(); };

    function updateStatus(tid, newSt) {
      LifeOS.core.store.mutate(function (s) {
        var t = s.tasks.find(function (x) { return x.id === tid; });
        if (t) { t.status = newSt; t.completedAt = newSt === 'completed' ? new Date().toISOString() : null; }
      }, { recomputeGoals: true });
      LifeOS.core.router.refresh();
    }

    container.querySelectorAll('[data-tk-done]').forEach(function (chk) {
      chk.onchange = function () { updateStatus(chk.getAttribute('data-tk-done'), chk.checked ? 'completed' : 'todo'); };
    });
    container.querySelectorAll('[data-tk-quickdone]').forEach(function (b) {
      b.onclick = function () { updateStatus(b.getAttribute('data-tk-quickdone'), 'completed'); };
    });
    container.querySelectorAll('[data-tk-status]').forEach(function (sel) {
      sel.onchange = function () { updateStatus(sel.getAttribute('data-tk-status'), sel.value); };
    });
    container.querySelectorAll('[data-edit-tk]').forEach(function (b) {
      b.onclick = function () {
        var tk = LifeOS.core.store.getState().tasks.find(function (x) { return x.id === b.getAttribute('data-edit-tk'); });
        if (tk) openTaskModal(tk);
      };
    });
    container.querySelectorAll('[data-del-tk]').forEach(function (b) {
      b.onclick = function () {
        var tid = b.getAttribute('data-del-tk');
        LifeOS.core.store.mutate(function (s) { s.tasks = s.tasks.filter(function (x) { return x.id !== tid; }); }, { recomputeGoals: true });
        LifeOS.core.router.refresh();
      };
    });
    container.querySelectorAll('[data-del-proj]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-del-proj');
        LifeOS.core.store.mutate(function (s) { s.projects = s.projects.filter(function (x) { return x.id !== pid; }); });
        LifeOS.core.router.refresh();
      };
    });

    // Kanban Drag & Drop
    var draggedId = null;
    container.querySelectorAll('[data-kb-card]').forEach(function (card) {
      card.addEventListener('dragstart', function () {
        draggedId = card.getAttribute('data-kb-card');
        card.classList.add('is-dragging');
      });
      card.addEventListener('dragend', function () { card.classList.remove('is-dragging'); });
    });
    container.querySelectorAll('[data-kb-col]').forEach(function (col) {
      col.addEventListener('dragover', function (e) { e.preventDefault(); col.classList.add('is-drag-over'); });
      col.addEventListener('dragleave', function () { col.classList.remove('is-drag-over'); });
      col.addEventListener('drop', function (e) {
        e.preventDefault();
        col.classList.remove('is-drag-over');
        if (draggedId) {
          var st = col.getAttribute('data-kb-col');
          updateStatus(draggedId, st);
          draggedId = null;
        }
      });
    });
  }

  LifeOS.modules.m04 = { render: render, afterRender: afterRender };
})(window.LifeOS);
