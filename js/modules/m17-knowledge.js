/* ==========================================================================
   LIFE OS × ARCH-15 — M17: Daily Journal & Zettelkasten (C14)
   [[wikilink]] parser | Auto Backlinks | Epistemic Badges
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var activeTab = 'zettel';
  var selectedNoteId = null;

  function renderWikilinkedBody(bodyText) {
    var u = LifeOS.core.utils;
    var escaped = u.esc(bodyText || '');
    return escaped.replace(/\[\[([^\[\]]+)\]\]/g, function (_, ref) {
      var trimmed = ref.trim();
      var found = LifeOS.core.store.findNoteByRef(trimmed);
      if (found) {
        return '<button type="button" class="wikilink" data-open-zref="' + u.esc(found.id) + '">[[' + u.esc(trimmed) + ']]</button>';
      }
      return '<span class="wikilink is-missing" title="Chưa tìm thấy thẻ đích">[[' + u.esc(trimmed) + ']]</span>';
    }).replace(/\n/g, '<br/>');
  }

  function render(container, params) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;

    if (params && params.note) {
      var target = LifeOS.core.store.findNoteByRef(params.note);
      if (target) { activeTab = 'zettel'; selectedNoteId = target.id; }
    }
    if (!selectedNoteId && s.zettelkasten.length > 0) {
      selectedNoteId = s.zettelkasten[0].id;
    }

    var html = LifeOS.ui.pageHeader({
      title: 'Journal & Zettelkasten',
      badges: u.clusterBadge('C14') + '<span class="badge badge-mono">' + s.zettelkasten.length + ' Zettel</span><span class="badge badge-mono">' + s.journals.length + ' Journal</span>',
      subtitle: 'Ghi chép gắn nhãn nhận thức [Xác minh]/[Ước lượng]/[Giả thuyết]/[Thiếu dữ liệu]/[Mâu thuẫn] & liên kết hai chiều [[wikilink]].',
      actions: '<button class="btn" id="btnAddJournal">' + ic('fileText', 14) + ' Nhật ký ngày</button>' +
        '<button class="btn btn-primary" id="btnAddZettel">' + ic('plus', 14) + ' Thẻ Zettelkasten</button>'
    });

    html += '<div class="tabs mb-4">' +
      '<button class="tab-btn' + (activeTab === 'zettel' ? ' is-active' : '') + '" data-k-tab="zettel">' + ic('link', 13) + ' Zettelkasten (' + s.zettelkasten.length + ')</button>' +
      '<button class="tab-btn' + (activeTab === 'journal' ? ' is-active' : '') + '" data-k-tab="journal">' + ic('book', 13) + ' Daily Journal (' + s.journals.length + ')</button>' +
    '</div>';

    if (activeTab === 'zettel') {
      if (!s.zettelkasten.length) {
        html += LifeOS.ui.emptyState('book', 'Kho Zettelkasten chưa có thẻ tri thức nào', 'Tạo thẻ đầu tiên với cú pháp [[ZK-001]] hoặc [[Tiêu đề]] để xây mạng lưới tri thức có Backlinks.',
          '<button class="btn btn-primary btn-sm" id="btnAddZEmp">' + ic('plus', 13) + ' Tạo thẻ ZK-001</button>');
      } else {
        var cur = s.zettelkasten.find(function (z) { return z.id === selectedNoteId; }) || s.zettelkasten[0];
        var backlinks = LifeOS.core.store.getBacklinksForNote(cur);
        html += '<div class="split-pane">' +
          '<div class="card card-compact stack-sm">' +
            '<div class="card-title mb-1">Danh mục thẻ (' + s.zettelkasten.length + ')</div>' +
            s.zettelkasten.map(function (z) {
              var isSel = z.id === cur.id;
              return '<button type="button" class="nav-item' + (isSel ? ' is-active' : '') + '" data-sel-zk="' + z.id + '" style="text-align:left;padding:8px 10px;">' +
                '<div style="min-width:0;flex:1;"><div class="row" style="gap:6px;"><span class="mono fs-xs fw-700">' + u.esc(z.code) + '</span>' + u.clusterBadge(z.cluster) + '</div>' +
                '<div class="fs-xs" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">' + u.esc(z.title) + '</div></div></button>';
            }).join('') +
          '</div>' +
          '<div class="card stack-md">' +
            '<div class="row-between" style="flex-wrap:wrap;gap:8px;">' +
              '<div class="row">' + '<span class="badge badge-primary badge-mono">' + u.esc(cur.code) + '</span>' + u.clusterBadge(cur.cluster) + u.epistemicBadge(cur.epistemicTag) + '</div>' +
              '<div class="row"><button class="btn btn-sm" data-edit-zk="' + cur.id + '">' + ic('edit', 12) + ' Sửa</button>' +
                '<button class="btn btn-sm btn-danger" data-del-zk="' + cur.id + '">' + ic('trash', 12) + '</button></div>' +
            '</div>' +
            '<h2 style="font-size:18px;font-weight:700;">' + u.esc(cur.title) + '</h2>' +
            '<div style="font-size:14px;line-height:1.65;padding:12px;border-radius:8px;background:var(--bg-input);border:1px solid var(--border-subtle);">' + renderWikilinkedBody(cur.body) + '</div>' +
            '<div class="card card-compact card-elevated">' +
              '<div class="card-title mb-2">' + ic('link', 13) + ' Backlinks tự động (' + backlinks.length + ')</div>' +
              (backlinks.length
                ? '<div class="row-wrap">' + backlinks.map(function (bl) {
                    return '<button type="button" class="wikilink" data-open-zref="' + bl.id + '">← ' + u.esc(bl.code + ': ' + bl.title) + '</button>';
                  }).join('') + '</div>'
                : '<div class="fs-xs text-muted">Chưa có thẻ nào khác liên kết tới [[' + u.esc(cur.code) + ']].</div>') +
            '</div>' +
          '</div></div>';
      }
    } else {
      if (!s.journals.length) {
        html += LifeOS.ui.emptyState('fileText', 'Chưa có Nhật ký ngày nào', 'Ghi lại những quan sát quan trọng kèm nhãn trạng thái nhận thức.');
      } else {
        html += '<div class="stack-sm">' + s.journals.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (j) {
          return '<div class="card">' +
            '<div class="row-between mb-2"><div class="row"><span class="mono fs-xs text-muted">' + u.formatDateVN(j.date) + '</span>' + u.epistemicBadge(j.epistemicTag) + '</div>' +
              '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-jn="' + j.id + '">' + ic('trash', 12) + '</button></div>' +
            '<h3 class="fs-sm fw-700 mb-1">' + u.esc(j.title) + '</h3>' +
            '<p class="fs-sm text-secondary" style="white-space:pre-wrap;line-height:1.55;">' + u.esc(j.content) + '</p>' +
          '</div>';
        }).join('') + '</div>';
      }
    }

    container.innerHTML = html;
  }

  function openZettelModal(existing) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var nextCode = 'ZK-' + String((s.zettelkasten.length || 0) + 1).padStart(3, '0');
    var epOpts = Object.keys(u.EPISTEMIC_META).map(function (k) {
      return '<option value="' + k + '"' + (existing && existing.epistemicTag === k ? ' selected' : '') + '>' + u.EPISTEMIC_META[k].label + '</option>';
    }).join('');
    LifeOS.ui.openModal({
      title: existing ? 'Sửa thẻ Zettelkasten' : 'Tạo thẻ Zettelkasten mới', icon: 'book',
      body: '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Mã thẻ</label><input class="input mono" id="zk_c" value="' + u.esc(existing ? existing.code : nextCode) + '"/></div>' +
        '<div class="form-group"><label class="form-label">Cụm ARCH-15</label><input class="input mono" id="zk_cl" value="' + u.esc(existing ? existing.cluster : 'C14') + '"/></div>' +
        '<div class="form-group full"><label class="form-label">Tiêu đề *</label><input class="input" id="zk_t" value="' + u.esc(existing ? existing.title : '') + '"/></div>' +
        '<div class="form-group"><label class="form-label">Nhãn nhận thức</label><select class="select" id="zk_ep">' + epOpts + '</select></div>' +
        '<div class="form-group"><label class="form-label">Tags (phẩy cách)</label><input class="input" id="zk_tags" value="' + u.esc(existing ? (existing.tags || []).join(', ') : '') + '"/></div>' +
        '<div class="form-group full"><label class="form-label">Nội dung (dùng [[ZK-001]] để liên kết)</label><textarea class="textarea" style="min-height:130px;" id="zk_b">' + u.esc(existing ? existing.body : '') + '</textarea></div>' +
      '</div>',
      footer: '<button class="btn" id="zkC">Hủy</button><button class="btn btn-primary" id="zkS">Lưu thẻ</button>',
      onMount: function () {
        document.getElementById('zkC').onclick = LifeOS.ui.closeModal;
        document.getElementById('zkS').onclick = function () {
          var title = document.getElementById('zk_t').value.trim();
          if (!title) return;
          var body = document.getElementById('zk_b').value.trim();
          var today = u.todayStr();
          var id = existing ? existing.id : u.uuid('zk');
          LifeOS.core.store.mutate(function (st) {
            var payload = {
              code: document.getElementById('zk_c').value.trim() || nextCode,
              title: title, body: body, cluster: document.getElementById('zk_cl').value.trim() || 'C14',
              epistemicTag: document.getElementById('zk_ep').value,
              tags: document.getElementById('zk_tags').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
              links: LifeOS.core.store.extractWikilinks(body), updatedAt: today
            };
            if (existing) {
              var found = st.zettelkasten.find(function (x) { return x.id === existing.id; });
              if (found) Object.assign(found, payload);
            } else {
              st.zettelkasten.push(Object.assign({ id: id, createdAt: today }, payload));
            }
          });
          selectedNoteId = id;
          activeTab = 'zettel';
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    container.querySelectorAll('[data-k-tab]').forEach(function (b) { b.onclick = function () { activeTab = b.getAttribute('data-k-tab'); LifeOS.core.router.refresh(); }; });
    document.getElementById('btnAddZettel').onclick = function () { openZettelModal(null); };
    var emp = document.getElementById('btnAddZEmp'); if (emp) emp.onclick = function () { openZettelModal(null); };

    document.getElementById('btnAddJournal').onclick = function () {
      var epOpts = Object.keys(u.EPISTEMIC_META).map(function (k) { return '<option value="' + k + '">' + u.EPISTEMIC_META[k].label + '</option>'; }).join('');
      LifeOS.ui.openModal({
        title: 'Ghi Nhật ký ngày', icon: 'fileText',
        body: '<div class="stack-md">' +
          '<div class="form-grid"><div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="jn_d" value="' + u.todayStr() + '"/></div>' +
          '<div class="form-group"><label class="form-label">Nhãn nhận thức</label><select class="select" id="jn_ep">' + epOpts + '</select></div></div>' +
          '<div class="form-group"><label class="form-label">Tiêu đề *</label><input class="input" id="jn_t"/></div>' +
          '<div class="form-group"><label class="form-label">Nội dung *</label><textarea class="textarea" style="min-height:120px;" id="jn_b"></textarea></div></div>',
        footer: '<button class="btn" id="jnC">Hủy</button><button class="btn btn-primary" id="jnS">Lưu</button>',
        onMount: function () {
          document.getElementById('jnC').onclick = LifeOS.ui.closeModal;
          document.getElementById('jnS').onclick = function () {
            var t = document.getElementById('jn_t').value.trim();
            var b = document.getElementById('jn_b').value.trim();
            if (!t || !b) return;
            LifeOS.core.store.mutate(function (st) { st.journals.push({ id: u.uuid('jn'), date: document.getElementById('jn_d').value || u.todayStr(), title: t, content: b, epistemicTag: document.getElementById('jn_ep').value, tags: [] }); });
            activeTab = 'journal';
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    container.querySelectorAll('[data-sel-zk]').forEach(function (b) { b.onclick = function () { selectedNoteId = b.getAttribute('data-sel-zk'); LifeOS.core.router.refresh(); }; });
    container.querySelectorAll('[data-open-zref]').forEach(function (b) { b.onclick = function () { selectedNoteId = b.getAttribute('data-open-zref'); LifeOS.core.router.refresh(); }; });
    container.querySelectorAll('[data-edit-zk]').forEach(function (b) {
      b.onclick = function () {
        var found = LifeOS.core.store.getState().zettelkasten.find(function (x) { return x.id === b.getAttribute('data-edit-zk'); });
        if (found) openZettelModal(found);
      };
    });
    container.querySelectorAll('[data-del-zk]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-del-zk');
        LifeOS.ui.confirmDialog({ title: 'Xóa thẻ Zettelkasten', message: 'Bạn chắc chắn muốn xóa thẻ này?', danger: true }).then(function (ok) {
          if (!ok) return;
          LifeOS.core.store.mutate(function (st) { st.zettelkasten = st.zettelkasten.filter(function (x) { return x.id !== id; }); });
          selectedNoteId = null;
          LifeOS.core.router.refresh();
        });
      };
    });
    container.querySelectorAll('[data-del-jn]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-jn'); LifeOS.core.store.mutate(function (st) { st.journals = st.journals.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m17 = { render: render, afterRender: afterRender };
})(window.LifeOS);
