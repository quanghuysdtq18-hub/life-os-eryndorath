/* ==========================================================================
   LIFE OS × ARCH-15 — UI Primitives
   Toast Stack | Custom Modal | 2-Layer Confirm | CmdK (Ctrl+K) |
   Quick Add (Alt+N, 8 tabs) | Evening 10-Min Check-in Wizard (Alt+E)
   ZERO native alert()/confirm()/prompt()
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(name, sz) { return LifeOS.core.icons.svg(name, sz || 16); }
  function esc(v) { return LifeOS.core.utils.esc(v); }

  // 1. Toast Stack
  function toast(title, desc, type, durationMs) {
    var root = document.getElementById('toastRoot');
    if (!root) return;
    var el = document.createElement('div');
    var kind = type || 'info';
    el.className = 'toast is-' + kind;
    var iconName = kind === 'success' ? 'check' : (kind === 'danger' ? 'alertTriangle' : (kind === 'warning' ? 'alertCircle' : 'info'));
    el.innerHTML = '<div style="margin-top:1px;flex-shrink:0;">' + ic(iconName, 16) + '</div>' +
      '<div class="toast-body"><div class="toast-title">' + esc(title) + '</div>' +
      (desc ? '<div class="toast-desc">' + esc(desc) + '</div>' : '') + '</div>' +
      '<button class="btn btn-ghost btn-icon btn-sm" aria-label="Đóng thông báo">' + ic('x', 14) + '</button>';
    el.querySelector('button').onclick = function () { el.remove(); };
    root.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, durationMs || 4200);
  }

  // 2. Modal Engine
  var activeModalClose = null;

  function closeModal() {
    var root = document.getElementById('modalRoot');
    if (root) root.innerHTML = '';
    if (typeof activeModalClose === 'function') {
      var cb = activeModalClose;
      activeModalClose = null;
      cb();
    }
  }

  function openModal(opts) {
    var root = document.getElementById('modalRoot');
    if (!root) return null;
    closeModal();
    activeModalClose = opts.onClose || null;
    var sizeCls = opts.size === 'lg' ? ' is-lg' : (opts.size === 'sm' ? ' is-sm' : '');
    root.innerHTML = '<div class="modal-backdrop" id="activeModalBackdrop" role="dialog" aria-modal="true" aria-labelledby="activeModalTitle">' +
      '<div class="modal-panel' + sizeCls + '">' +
        '<div class="modal-header">' +
          '<h3 class="modal-title" id="activeModalTitle">' + (opts.icon ? ic(opts.icon, 17) : '') + '<span>' + esc(opts.title || '') + '</span></h3>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" id="btnModalClose" aria-label="Đóng hộp thoại">' + ic('x', 16) + '</button>' +
        '</div>' +
        '<div class="modal-body" id="activeModalBody">' + (opts.body || '') + '</div>' +
        (opts.footer !== undefined ? '<div class="modal-footer" id="activeModalFooter">' + opts.footer + '</div>' : '') +
      '</div></div>';

    var backdrop = document.getElementById('activeModalBackdrop');
    document.getElementById('btnModalClose').onclick = closeModal;
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop && !opts.preventBackdropClose) closeModal();
    });
    if (typeof opts.onMount === 'function') {
      opts.onMount(backdrop);
    }
    return backdrop;
  }

  // 3. Confirmation Dialog (supports optional 2-layer phrase check)
  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var settled = false;
      function done(val) {
        if (settled) return;
        settled = true;
        closeModal();
        resolve(val);
      }
      var reqPhrase = opts.requireText || '';
      var body = '<div class="stack-md">' +
        '<p class="fs-sm text-secondary" style="line-height:1.55;">' + esc(opts.message || 'Xác nhận thao tác này?') + '</p>' +
        (reqPhrase
          ? '<div class="form-group"><label class="form-label">Nhập chính xác <code class="text-danger">' + esc(reqPhrase) + '</code> để xác nhận lớp 2:</label>' +
            '<input type="text" class="input mono" id="confirmPhraseInput" placeholder="' + esc(reqPhrase) + '" autocomplete="off"/></div>'
          : '') +
        '</div>';
      var footer = '<button type="button" class="btn" id="btnConfirmCancel">' + esc(opts.cancelText || 'Hủy') + '</button>' +
        '<button type="button" class="btn ' + (opts.danger ? 'btn-danger-solid' : 'btn-primary') + '" id="btnConfirmOk"' + (reqPhrase ? ' disabled' : '') + '>' +
        esc(opts.confirmText || 'Xác nhận') + '</button>';

      openModal({
        title: opts.title || 'Xác nhận hành động',
        icon: opts.danger ? 'alertTriangle' : 'info',
        size: 'sm',
        body: body,
        footer: footer,
        onClose: function () { if (!settled) { settled = true; resolve(false); } },
        onMount: function () {
          document.getElementById('btnConfirmCancel').onclick = function () { done(false); };
          var okBtn = document.getElementById('btnConfirmOk');
          okBtn.onclick = function () { done(true); };
          if (reqPhrase) {
            var inp = document.getElementById('confirmPhraseInput');
            inp.focus();
            inp.addEventListener('input', function () {
              okBtn.disabled = inp.value.trim() !== reqPhrase;
            });
          }
        }
      });
    });
  }

  // Helper: Offer 50/15/15/20 Allocation Modal after Self-Earned Income
  function promptIncomeAllocation(txId, amount) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var r = s.finance.allocationRule || { emergency: 50, hardware: 15, skills: 15, personal: 20 };
    var emAmt = Math.round(amount * r.emergency / 100);
    var hwAmt = Math.round(amount * r.hardware / 100);
    var skAmt = Math.round(amount * r.skills / 100);
    var psAmt = amount - emAmt - hwAmt - skAmt;

    confirmDialog({
      title: 'Áp dụng quy tắc chia 50/15/15/20',
      confirmText: 'Chia tự động ngay',
      cancelText: 'Để sau',
      message: 'Khoản thu nhập tự kiếm ' + u.formatVND(amount) + ' sẽ được tự động trích: ' +
        'Dự phòng/Exit (' + r.emergency + '%): ' + u.formatVND(emAmt) + ' | ' +
        'Phần cứng C01 (' + r.hardware + '%): ' + u.formatVND(hwAmt) + ' | ' +
        'Kỹ năng/Công cụ (' + r.skills + '%): ' + u.formatVND(skAmt) + ' | ' +
        'Cá nhân (' + r.personal + '%): ' + u.formatVND(psAmt) + '.'
    }).then(function (ok) {
      if (ok) {
        LifeOS.core.store.applyIncomeAllocation(txId);
        toast('Đã phân bổ 50/15/15/20', 'Cộng ' + u.formatVND(emAmt) + ' vào Quỹ Dự phòng & ' + u.formatVND(hwAmt) + ' vào Quỹ Phần cứng.', 'success');
        LifeOS.core.router.refresh();
      }
    });
  }

  // 4. Global Command Palette (Ctrl+K)
  function openCommandPalette() {
    var root = document.getElementById('cmdkRoot');
    if (!root) return;
    if (root.innerHTML.trim()) { closeCommandPalette(); return; }

    var s = LifeOS.core.store.getState();
    var reg = LifeOS.core.registry;
    var items = [];

    // Actions
    items.push({ group: 'Thao tác nhanh', title: 'Mở Evening 10-Min Check-in Wizard', sub: 'Alt+E', icon: 'sparkles', run: function () { openCheckinWizard(); } });
    items.push({ group: 'Thao tác nhanh', title: 'Mở Quick Add thống nhất (8 tab)', sub: 'Alt+N', icon: 'plus', run: function () { openQuickAdd('task'); } });

    // 20 Modules
    reg.MODULES.forEach(function (m) {
      items.push({
        group: '20 Phân hệ',
        title: m.title,
        sub: m.cluster + ' · #/' + m.route,
        icon: m.icon,
        run: function () { LifeOS.core.router.navigate(m.route); }
      });
    });

    // Dynamic records
    (s.tasks || []).forEach(function (t) {
      items.push({ group: 'Tasks', title: t.title, sub: t.status + ' · ' + (t.category || ''), icon: 'checkSquare', run: function () { LifeOS.core.router.navigate('tasks'); } });
    });
    (s.goals || []).forEach(function (g) {
      items.push({ group: 'Goals', title: g.title, sub: g.horizon + ' · ' + g.progress + '%', icon: 'target', run: function () { LifeOS.core.router.navigate('goals'); } });
    });
    (s.english.vocabCards || []).forEach(function (v) {
      items.push({ group: 'Từ vựng SRS', title: v.word + ' — ' + v.meaning, sub: 'Box ' + v.box, icon: 'languages', run: function () { LifeOS.core.router.navigate('english'); } });
    });
    (s.programming.debugLogs || []).forEach(function (d) {
      items.push({ group: 'Debug Logs', title: d.symptom, sub: d.date + ' · ' + d.fixMethod, icon: 'bug', run: function () { LifeOS.core.router.navigate('programming'); } });
    });
    (s.zettelkasten || []).forEach(function (z) {
      items.push({ group: 'Zettelkasten', title: z.code + ': ' + z.title, sub: z.cluster, icon: 'book', run: function () { LifeOS.core.router.navigate('knowledge', { note: z.code }); } });
    });
    (s.finance.transactions || []).slice(-30).forEach(function (tx) {
      items.push({ group: 'Giao dịch', title: (tx.note || tx.category) + ' (' + LifeOS.core.utils.formatVND(tx.amount) + ')', sub: tx.date + ' · ' + tx.type, icon: 'wallet', run: function () { LifeOS.core.router.navigate('finance'); } });
    });

    root.innerHTML = '<div class="cmdk-backdrop" id="cmdkBackdrop">' +
      '<div class="cmdk-panel" role="dialog" aria-label="Command Palette">' +
        '<div class="cmdk-input-wrap">' + ic('search', 18) +
          '<input type="text" class="cmdk-input" id="cmdkInput" placeholder="Tìm phân hệ, Task, Goal, Từ vựng, Debug Log, Note, Giao dịch..." autocomplete="off"/>' +
          '<button class="btn btn-ghost btn-icon btn-sm" id="cmdkClose">' + ic('x', 16) + '</button>' +
        '</div>' +
        '<div class="cmdk-results" id="cmdkResults"></div>' +
        '<div class="cmdk-footer"><span>↑↓ Di chuyển · Enter mở · Esc đóng</span><span class="mono">LIFE OS × ARCH-15</span></div>' +
      '</div></div>';

    var input = document.getElementById('cmdkInput');
    var resultsEl = document.getElementById('cmdkResults');
    var selectedIdx = 0;
    var filtered = [];

    function renderResults(q) {
      var query = (q || '').trim().toLowerCase();
      filtered = items.filter(function (it) {
        if (!query) return true;
        return (it.title + ' ' + it.sub + ' ' + it.group).toLowerCase().indexOf(query) !== -1;
      }).slice(0, 40);
      selectedIdx = 0;
      if (!filtered.length) {
        resultsEl.innerHTML = '<div class="empty-state" style="border:none;padding:24px;"><div class="empty-state-desc">Không tìm thấy kết quả cho "' + esc(q) + '".</div></div>';
        return;
      }
      var lastGroup = '';
      var html = '';
      filtered.forEach(function (it, idx) {
        if (it.group !== lastGroup) {
          html += '<div class="cmdk-group-title">' + esc(it.group) + '</div>';
          lastGroup = it.group;
        }
        html += '<button type="button" class="cmdk-item' + (idx === selectedIdx ? ' is-selected' : '') + '" data-cmdk-idx="' + idx + '">' +
          '<span class="cmdk-item-left">' + ic(it.icon, 15) + '<span class="cmdk-item-title">' + esc(it.title) + '</span></span>' +
          '<span class="mono fs-xs text-muted">' + esc(it.sub) + '</span></button>';
      });
      resultsEl.innerHTML = html;
      resultsEl.querySelectorAll('[data-cmdk-idx]').forEach(function (btn) {
        btn.onclick = function () {
          var i = Number(btn.getAttribute('data-cmdk-idx'));
          closeCommandPalette();
          filtered[i].run();
        };
      });
    }

    function updateHighlight() {
      resultsEl.querySelectorAll('.cmdk-item').forEach(function (el, idx) {
        el.classList.toggle('is-selected', idx === selectedIdx);
        if (idx === selectedIdx) el.scrollIntoView({ block: 'nearest' });
      });
    }

    input.addEventListener('input', function () { renderResults(input.value); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); selectedIdx = Math.min(filtered.length - 1, selectedIdx + 1); updateHighlight(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); selectedIdx = Math.max(0, selectedIdx - 1); updateHighlight(); }
      else if (e.key === 'Enter' && filtered[selectedIdx]) { e.preventDefault(); var fn = filtered[selectedIdx].run; closeCommandPalette(); fn(); }
      else if (e.key === 'Escape') { closeCommandPalette(); }
    });

    document.getElementById('cmdkClose').onclick = closeCommandPalette;
    document.getElementById('cmdkBackdrop').onclick = function (e) { if (e.target.id === 'cmdkBackdrop') closeCommandPalette(); };
    renderResults('');
    input.focus();
  }

  function closeCommandPalette() {
    var root = document.getElementById('cmdkRoot');
    if (root) root.innerHTML = '';
  }

  // 5. Unified Quick Add (Alt+N — 8 Tabs)
  var QA_TABS = [
    { key: 'task',  label: 'Task' },
    { key: 'tx',    label: 'Thu/Chi' },
    { key: 'habit', label: 'Habit' },
    { key: 'vocab', label: 'Vocab' },
    { key: 'debug', label: 'Debug Log' },
    { key: 'mood',  label: 'Stoic' },
    { key: 'time',  label: 'Time Log' },
    { key: 'zettel',label: 'Zettel' }
  ];

  function openQuickAdd(initialTab) {
    var tab = initialTab || 'task';
    var u = LifeOS.core.utils;
    var s = LifeOS.core.store.getState();

    function buildForm(active) {
      var today = u.todayStr();
      if (active === 'task') {
        return '<div class="form-grid">' +
          '<div class="form-group full"><label class="form-label">Tiêu đề Task *</label><input class="input" id="qa_title" placeholder="VD: Ôn xong chương 3 Lập trình C"/></div>' +
          '<div class="form-group"><label class="form-label">Phân loại</label><select class="select" id="qa_cat"><option value="EDU">EDU (ĐH Thủy Lợi)</option><option value="17c">17c (Sản phẩm số)</option><option value="C14">C14 (Tiếng Anh)</option><option value="C01">C01 (Sức khỏe)</option><option value="C12">C12 (Code/AI)</option><option value="SYS">Khác</option></select></div>' +
          '<div class="form-group"><label class="form-label">Ưu tiên</label><select class="select" id="qa_pri"><option value="medium">Trung bình</option><option value="high">Cao</option><option value="critical">Khẩn cấp</option><option value="low">Thấp</option></select></div>' +
          '<div class="form-group"><label class="form-label">Hạn hoàn thành</label><input type="date" class="input" id="qa_due" value="' + today + '"/></div>' +
          '<div class="form-group"><label class="form-label">Gắn Goal</label><select class="select" id="qa_goal"><option value="">— Không gắn —</option>' +
          s.goals.map(function (g) { return '<option value="' + g.id + '">' + esc(g.horizon + ' · ' + g.title.slice(0, 42)) + '</option>'; }).join('') + '</select></div>' +
          '</div>';
      }
      if (active === 'tx') {
        return '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Loại giao dịch</label><select class="select" id="qa_txType"><option value="expense">Chi tiêu</option><option value="income">Thu nhập</option></select></div>' +
          '<div class="form-group"><label class="form-label">Nguồn</label><select class="select" id="qa_txSrc"><option value="other">Chi thường / Khác</option><option value="family">Hỗ trợ gia đình (3.3tr)</option><option value="self_earned">Tự kiếm (17c — Auto 50/15/15/20)</option></select></div>' +
          '<div class="form-group"><label class="form-label">Số tiền (VNĐ) *</label><input type="number" class="input mono" id="qa_txAmt" min="1" placeholder="100000"/></div>' +
          '<div class="form-group"><label class="form-label">Danh mục</label><select class="select" id="qa_txCat"><option>Ăn uống</option><option>Trọ & Điện nước</option><option>Template Web 17c</option><option>Video / Affiliate</option><option>Upsell Web</option><option>Sức khỏe & Skincare</option><option>Học tập & Sách</option><option>Công cụ AI & Tên miền</option><option>Trang phục</option><option>Đi lại / Về quê</option><option>Khác</option></select></div>' +
          '<div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="qa_txDate" value="' + today + '"/></div>' +
          '<div class="form-group"><label class="form-label">Ghi chú</label><input class="input" id="qa_txNote" placeholder="Chi tiết khoản thu/chi"/></div>' +
          '</div>';
      }
      if (active === 'habit') {
        return '<div class="form-grid">' +
          '<div class="form-group full"><label class="form-label">Thói quen</label><select class="select" id="qa_hid">' +
          s.habits.map(function (h) { return '<option value="' + h.id + '">' + esc(h.code + ' [' + h.cluster + '] — ' + h.title) + '</option>'; }).join('') + '</select></div>' +
          '<div class="form-group"><label class="form-label">Ngày</label><input type="date" class="input" id="qa_hDate" value="' + today + '"/></div>' +
          '<div class="form-group"><label class="form-label">Trạng thái</label><select class="select" id="qa_hSt"><option value="completed">Hoàn thành</option><option value="missed">Bỏ lỡ</option><option value="skipped">Bỏ qua chủ động</option></select></div>' +
          '</div>';
      }
      if (active === 'vocab') {
        return '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Từ vựng *</label><input class="input" id="qa_word" placeholder="consistency"/></div>' +
          '<div class="form-group"><label class="form-label">IPA</label><input class="input mono" id="qa_ipa" placeholder="/kənˈsɪs.tən.si/"/></div>' +
          '<div class="form-group"><label class="form-label">Nghĩa tiếng Việt *</label><input class="input" id="qa_meaning" placeholder="sự nhất quán"/></div>' +
          '<div class="form-group"><label class="form-label">Loại từ / Chủ đề</label><input class="input" id="qa_pos" placeholder="n · Mindset"/></div>' +
          '<div class="form-group full"><label class="form-label">Câu ví dụ</label><input class="input" id="qa_ex" placeholder="Consistency compounds over time."/></div>' +
          '</div>';
      }
      if (active === 'debug') {
        return '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Công cụ</label><input class="input" id="qa_dTool" value="Antigravity"/></div>' +
          '<div class="form-group"><label class="form-label">Cách sửa (Luật 70/30)</label><select class="select" id="qa_dMethod"><option value="manual">Tự đọc & sửa (30%)</option><option value="ai_guided">Điều phối AI sửa (70%)</option></select></div>' +
          '<div class="form-group full"><label class="form-label">Triệu chứng lỗi *</label><input class="input" id="qa_dSym" placeholder="Mô tả lỗi cụ thể"/></div>' +
          '<div class="form-group full"><label class="form-label">Nguyên nhân gốc</label><input class="input" id="qa_dRoot" placeholder="Vì sao lỗi xảy ra?"/></div>' +
          '<div class="form-group full"><label class="form-label">Bài học rút ra</label><textarea class="textarea" id="qa_dLesson" placeholder="Cách phòng tránh lần sau"></textarea></div>' +
          '</div>';
      }
      if (active === 'mood') {
        return '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Tâm trạng (1–5)</label><input type="number" class="input mono" id="qa_mood" min="1" max="5" value="4"/></div>' +
          '<div class="form-group"><label class="form-label">Nhãn nhận thức</label><select class="select" id="qa_ep"><option value="verified">[Xác minh]</option><option value="estimated">[Ước lượng]</option><option value="hypothesis">[Giả thuyết]</option></select></div>' +
          '<div class="form-group full"><label class="form-label">Hôm nay làm tốt điều gì?</label><input class="input" id="qa_won"/></div>' +
          '<div class="form-group full"><label class="form-label">Lệch chuẩn / Sai sót ở đâu?</label><input class="input" id="qa_mistake"/></div>' +
          '<div class="form-group full"><label class="form-label">Ngày mai sửa thế nào?</label><input class="input" id="qa_fix"/></div>' +
          '</div>';
      }
      if (active === 'time') {
        return '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Số phút *</label><input type="number" class="input mono" id="qa_tMin" min="1" value="50"/></div>' +
          '<div class="form-group"><label class="form-label">Nhóm</label><select class="select" id="qa_tCat"><option value="english">Tiếng Anh (C14)</option><option value="deep_work">Deep Work Web/AI (C12)</option><option value="video_17c">Video ngắn 17c (C10)</option><option value="study_uni">Ôn ĐH Thủy Lợi (EDU)</option><option value="fitness">Tập luyện (C01)</option><option value="reading">Đọc Khắc kỷ (C06)</option></select></div>' +
          '<div class="form-group full"><label class="form-label">Ghi chú phiên</label><input class="input" id="qa_tNote" placeholder="Nội dung hoàn thành"/></div>' +
          '</div>';
      }
      var nextCode = 'ZK-' + String((s.zettelkasten.length || 0) + 1).padStart(3, '0');
      return '<div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Mã thẻ</label><input class="input mono" id="qa_zCode" value="' + nextCode + '"/></div>' +
        '<div class="form-group"><label class="form-label">Cụm ARCH-15</label><select class="select" id="qa_zCl"><option>C01</option><option>C04</option><option>C05</option><option>C06</option><option>C10</option><option>C11</option><option selected>C12</option><option>C14</option><option>C15</option></select></div>' +
        '<div class="form-group full"><label class="form-label">Tiêu đề *</label><input class="input" id="qa_zTitle"/></div>' +
        '<div class="form-group full"><label class="form-label">Nội dung (hỗ trợ [[ZK-001]])</label><textarea class="textarea" id="qa_zBody"></textarea></div>' +
        '</div>';
    }

    var bodyHtml = '<div class="tabs mb-4" id="qaTabs" style="display:flex;width:100%;">' +
      QA_TABS.map(function (t) {
        return '<button type="button" class="tab-btn' + (t.key === tab ? ' is-active' : '') + '" data-qa-tab="' + t.key + '">' + esc(t.label) + '</button>';
      }).join('') + '</div><div id="qaError" class="form-error mb-2"></div><div id="qaFormContainer">' + buildForm(tab) + '</div>';

    openModal({
      title: 'Quick Add Thống Nhất (Alt+N)',
      icon: 'plus',
      body: bodyHtml,
      footer: '<button type="button" class="btn" id="qaCancel">Hủy</button><button type="button" class="btn btn-primary" id="qaSave">Lưu ngay</button>',
      onMount: function (el) {
        el.querySelectorAll('[data-qa-tab]').forEach(function (btn) {
          btn.onclick = function () {
            tab = btn.getAttribute('data-qa-tab');
            el.querySelectorAll('[data-qa-tab]').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
            document.getElementById('qaError').textContent = '';
            document.getElementById('qaFormContainer').innerHTML = buildForm(tab);
          };
        });
        document.getElementById('qaCancel').onclick = closeModal;
        document.getElementById('qaSave').onclick = function () {
          var errEl = document.getElementById('qaError');
          errEl.textContent = '';
          var today = u.todayStr();
          var val = function (id) { var x = document.getElementById(id); return x ? x.value.trim() : ''; };

          if (tab === 'task') {
            if (!val('qa_title')) { errEl.textContent = 'Vui lòng nhập tiêu đề Task.'; return; }
            LifeOS.core.store.mutate(function (st) {
              st.tasks.push({ id: u.uuid('tk'), title: val('qa_title'), desc: '', category: val('qa_cat'), priority: val('qa_pri'), status: 'todo', dueDate: val('qa_due'), goalId: val('qa_goal'), milestoneId: '', projectId: '', completedAt: null });
            }, { recomputeGoals: true });
            toast('Đã thêm Task', val('qa_title'), 'success');
          } else if (tab === 'tx') {
            var amt = Number(val('qa_txAmt'));
            if (!amt || amt <= 0) { errEl.textContent = 'Số tiền phải lớn hơn 0.'; return; }
            var txId = u.uuid('tx');
            var tType = val('qa_txType');
            var tSrc = val('qa_txSrc');
            LifeOS.core.store.mutate(function (st) {
              st.finance.transactions.push({ id: txId, date: val('qa_txDate') || today, type: tType, sourceType: tSrc, category: val('qa_txCat'), amount: amt, confirmed: true, allocated: false, note: val('qa_txNote') });
            });
            closeModal();
            toast('Đã ghi giao dịch', u.formatVND(amt), 'success');
            if (tType === 'income' && tSrc === 'self_earned') {
              promptIncomeAllocation(txId, amt);
              return;
            }
            LifeOS.core.router.refresh();
            return;
          } else if (tab === 'habit') {
            LifeOS.core.store.setHabitLog(val('qa_hid'), val('qa_hDate') || today, val('qa_hSt'));
            toast('Đã cập nhật thói quen', val('qa_hDate') || today, 'success');
          } else if (tab === 'vocab') {
            if (!val('qa_word') || !val('qa_meaning')) { errEl.textContent = 'Vui lòng nhập từ vựng và nghĩa.'; return; }
            LifeOS.core.store.mutate(function (st) {
              st.english.vocabCards.push({ id: u.uuid('vc'), word: val('qa_word'), ipa: val('qa_ipa'), meaning: val('qa_meaning'), pos: val('qa_pos'), example: val('qa_ex'), topic: 'General', box: 1, nextReviewDate: today, reviewCount: 0, createdAt: today });
            });
            toast('Đã thêm thẻ SRS', val('qa_word'), 'success');
          } else if (tab === 'debug') {
            if (!val('qa_dSym')) { errEl.textContent = 'Vui lòng mô tả triệu chứng lỗi.'; return; }
            LifeOS.core.store.mutate(function (st) {
              st.programming.debugLogs.push({ id: u.uuid('db'), date: today, tool: val('qa_dTool') || 'Antigravity', symptom: val('qa_dSym'), rootCause: val('qa_dRoot'), fixMethod: val('qa_dMethod'), lessonLearned: val('qa_dLesson') });
            });
            toast('Đã lưu Debug Log', val('qa_dSym'), 'success');
          } else if (tab === 'mood') {
            LifeOS.core.store.mutate(function (st) {
              LifeOS.core.store.upsertByDate(st.mindset.moodLogs, today, { id: u.uuid('md'), date: today, mood: Number(val('qa_mood')) || 3, energy: Number(val('qa_mood')) || 3, stoicWon: val('qa_won'), stoicMistake: val('qa_mistake'), stoicFix: val('qa_fix'), gratitude: '', epistemicTag: val('qa_ep') });
            });
            toast('Đã lưu nhật ký Khắc kỷ', today, 'success');
          } else if (tab === 'time') {
            var tm = Number(val('qa_tMin'));
            if (!tm || tm <= 0) { errEl.textContent = 'Số phút phải lớn hơn 0.'; return; }
            LifeOS.core.store.recordFocusCompletion({ durationMin: tm, category: val('qa_tCat'), label: val('qa_tNote') || 'Ghi nhanh Quick Add' });
            toast('Đã ghi thời gian tập trung', tm + ' phút', 'success');
          } else if (tab === 'zettel') {
            if (!val('qa_zTitle')) { errEl.textContent = 'Vui lòng nhập tiêu đề thẻ tri thức.'; return; }
            var body = val('qa_zBody');
            LifeOS.core.store.mutate(function (st) {
              st.zettelkasten.push({ id: u.uuid('zk'), code: val('qa_zCode') || 'ZK-NEW', title: val('qa_zTitle'), body: body, cluster: val('qa_zCl'), tags: [], links: LifeOS.core.store.extractWikilinks(body), epistemicTag: 'estimated', createdAt: today, updatedAt: today });
            });
            toast('Đã thêm thẻ Zettelkasten', val('qa_zCode'), 'success');
          }
          closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  // 6. Evening 10-Min Check-in Wizard (4 Steps — Alt+E)
  function openCheckinWizard(presetDate) {
    var u = LifeOS.core.utils;
    var s = LifeOS.core.store.getState();
    var step = 1;
    var draft = {
      date: presetDate || u.todayStr(),
      sleepStart: '22:30', sleepEnd: '06:00', wakeEnergy: 4, caffeineAfter14: false,
      mealsCount: 3, skippedBreakfast: false, sugaryDrink: false, waterLiters: 2.2,
      didWorkout: false, workoutMin: 40, walkSun20m: true, stretchDone: true, weightKg: '',
      washAM: true, washPM: true, sunscreen: s.appearance.skincareOwned, moisturizer: s.appearance.skincareOwned,
      pillowClean: false, chewEven: true, backSleep: true, noChinRest: true,
      englishMinutes: 50, englishSkill: 'mixed',
      tiktokMinutes: 20, tiktokInsideWindow: true, tiktokNote: '',
      mood: 4, stoicWon: '', stoicMistake: '', stoicFix: '', epistemicTag: 'verified',
      txType: 'expense', txSourceType: 'other', txCategory: 'Ăn uống', txAmount: '', txNote: '',
      habitsStatus: { h1: 'completed', h2: 'completed', h3: 'completed', h4: 'completed', h5: 'completed', h6: 'completed', h7: 'completed', h8: 'completed' }
    };

    // Pre-fill from existing log for the date if present
    var exH = s.healthLogs.find(function (x) { return x.date === draft.date; });
    if (exH) Object.assign(draft, { sleepStart: exH.sleepStart, sleepEnd: exH.sleepEnd, wakeEnergy: exH.wakeEnergy, caffeineAfter14: exH.caffeineAfter14, mealsCount: exH.mealsCount, skippedBreakfast: exH.skippedBreakfast, sugaryDrink: exH.sugaryDrink, waterLiters: exH.waterLiters });

    function captureStepInputs() {
      var el = function (id) { return document.getElementById(id); };
      if (step === 1) {
        if (el('ck_date')) draft.date = el('ck_date').value || draft.date;
        if (el('ck_sStart')) draft.sleepStart = el('ck_sStart').value;
        if (el('ck_sEnd')) draft.sleepEnd = el('ck_sEnd').value;
        if (el('ck_energy')) draft.wakeEnergy = Number(el('ck_energy').value) || 3;
        if (el('ck_meals')) draft.mealsCount = Number(el('ck_meals').value) || 3;
        if (el('ck_water')) draft.waterLiters = Number(el('ck_water').value) || 0;
        if (el('ck_caf')) draft.caffeineAfter14 = el('ck_caf').checked;
        if (el('ck_skipB')) draft.skippedBreakfast = el('ck_skipB').checked;
        if (el('ck_sugar')) draft.sugaryDrink = el('ck_sugar').checked;
      } else if (step === 2) {
        if (el('ck_fit')) draft.didWorkout = el('ck_fit').checked;
        if (el('ck_fitMin')) draft.workoutMin = Number(el('ck_fitMin').value) || 40;
        if (el('ck_walk')) draft.walkSun20m = el('ck_walk').checked;
        if (el('ck_stretch')) draft.stretchDone = el('ck_stretch').checked;
        if (el('ck_weight')) draft.weightKg = el('ck_weight').value;
        if (el('ck_wAM')) draft.washAM = el('ck_wAM').checked;
        if (el('ck_wPM')) draft.washPM = el('ck_wPM').checked;
        if (el('ck_sun')) draft.sunscreen = el('ck_sun').checked;
        if (el('ck_moist')) draft.moisturizer = el('ck_moist').checked;
        if (el('ck_pillow')) draft.pillowClean = el('ck_pillow').checked;
        if (el('ck_chew')) draft.chewEven = el('ck_chew').checked;
        if (el('ck_back')) draft.backSleep = el('ck_back').checked;
        if (el('ck_chin')) draft.noChinRest = el('ck_chin').checked;
      } else if (step === 3) {
        if (el('ck_enMin')) draft.englishMinutes = Number(el('ck_enMin').value) || 0;
        if (el('ck_enSkill')) draft.englishSkill = el('ck_enSkill').value;
        if (el('ck_tkMin')) draft.tiktokMinutes = Number(el('ck_tkMin').value) || 0;
        if (el('ck_tkWin')) draft.tiktokInsideWindow = el('ck_tkWin').checked;
        if (el('ck_tkNote')) draft.tiktokNote = el('ck_tkNote').value;
        if (el('ck_mood')) draft.mood = Number(el('ck_mood').value) || 3;
        if (el('ck_won')) draft.stoicWon = el('ck_won').value;
        if (el('ck_mistake')) draft.stoicMistake = el('ck_mistake').value;
        if (el('ck_fix')) draft.stoicFix = el('ck_fix').value;
      } else if (step === 4) {
        if (el('ck_txType')) draft.txType = el('ck_txType').value;
        if (el('ck_txSrc')) draft.txSourceType = el('ck_txSrc').value;
        if (el('ck_txCat')) draft.txCategory = el('ck_txCat').value;
        if (el('ck_txAmt')) draft.txAmount = el('ck_txAmt').value;
        if (el('ck_txNote')) draft.txNote = el('ck_txNote').value;
        s.habits.forEach(function (h) {
          var sel = document.getElementById('ck_hb_' + h.id);
          if (sel) draft.habitsStatus[h.id] = sel.value;
        });
      }
    }

    function autoDeriveHabits() {
      draft.habitsStatus.h1 = u.isSleepLate(draft.sleepStart) ? 'missed' : 'completed';
      draft.habitsStatus.h2 = draft.caffeineAfter14 ? 'missed' : 'completed';
      draft.habitsStatus.h3 = (!draft.skippedBreakfast && draft.mealsCount >= 3 && draft.waterLiters >= 2 && !draft.sugaryDrink) ? 'completed' : 'missed';
      draft.habitsStatus.h4 = (draft.didWorkout || draft.walkSun20m) ? 'completed' : 'missed';
      draft.habitsStatus.h5 = (draft.washAM && draft.washPM && draft.chewEven && draft.backSleep && draft.noChinRest) ? 'completed' : 'missed';
      draft.habitsStatus.h6 = draft.englishMinutes >= (s.profile.targets.englishDailyMin || 50) ? 'completed' : 'missed';
      draft.habitsStatus.h7 = (draft.tiktokMinutes <= (s.profile.targets.tiktokLimitMin || 30) && draft.tiktokInsideWindow) ? 'completed' : 'missed';
      draft.habitsStatus.h8 = (draft.stoicWon || draft.stoicMistake || draft.stoicFix) ? 'completed' : 'completed';
    }

    function renderStepBody() {
      var names = ['1. Nhịp sinh học', '2. Thể chất & Da', '3. EN, TikTok & Khắc kỷ', '4. Thói quen & Tiền'];
      var stepper = '<div class="wizard-steps">' + names.map(function (n, idx) {
        var k = idx + 1;
        var cls = k < step ? 'is-done' : (k === step ? 'is-active' : '');
        return '<div class="wizard-step ' + cls + '"><div class="wizard-step-bar"></div><span>' + n + '</span></div>';
      }).join('') + '</div>';

      if (step === 1) {
        return stepper + '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Ngày ghi nhận</label><input type="date" class="input" id="ck_date" value="' + draft.date + '"/></div>' +
          '<div class="form-group"><label class="form-label">Năng lượng khi dậy (1–5)</label><input type="number" class="input mono" id="ck_energy" min="1" max="5" value="' + draft.wakeEnergy + '"/></div>' +
          '<div class="form-group"><label class="form-label">Giờ ngủ tối qua</label><input type="time" class="input mono" id="ck_sStart" value="' + draft.sleepStart + '"/></div>' +
          '<div class="form-group"><label class="form-label">Giờ dậy sáng nay</label><input type="time" class="input mono" id="ck_sEnd" value="' + draft.sleepEnd + '"/></div>' +
          '<div class="form-group"><label class="form-label">Số bữa ăn đủ hôm nay</label><input type="number" class="input mono" id="ck_meals" min="0" max="6" value="' + draft.mealsCount + '"/></div>' +
          '<div class="form-group"><label class="form-label">Nước lọc (Lít)</label><input type="number" step="0.1" class="input mono" id="ck_water" min="0" max="8" value="' + draft.waterLiters + '"/></div>' +
          '<div class="form-group full"><div class="row-wrap" style="gap:16px;padding-top:4px;">' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_caf"' + (draft.caffeineAfter14 ? ' checked' : '') + '/><span>Có uống cà phê sau 14:00</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_skipB"' + (draft.skippedBreakfast ? ' checked' : '') + '/><span>Bỏ bữa sáng</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_sugar"' + (draft.sugaryDrink ? ' checked' : '') + '/><span>Có uống nước ngọt</span></label>' +
          '</div></div></div>';
      }
      if (step === 2) {
        return stepper + '<div class="stack-md">' +
          '<div class="form-grid">' +
            '<div class="form-group"><label class="checkbox-row"><input type="checkbox" id="ck_fit"' + (draft.didWorkout ? ' checked' : '') + '/><span>Đã tập Calisthenics hôm nay</span></label></div>' +
            '<div class="form-group"><label class="form-label">Thời lượng tập (phút)</label><input type="number" class="input mono" id="ck_fitMin" value="' + draft.workoutMin + '"/></div>' +
            '<div class="form-group"><label class="checkbox-row"><input type="checkbox" id="ck_walk"' + (draft.walkSun20m ? ' checked' : '') + '/><span>Đi bộ nắng sáng 20p</span></label></div>' +
            '<div class="form-group"><label class="checkbox-row"><input type="checkbox" id="ck_stretch"' + (draft.stretchDone ? ' checked' : '') + '/><span>Giãn cơ / Giải nén cột sống</span></label></div>' +
            '<div class="form-group full"><label class="form-label">Cân nặng mới (kg — để trống nếu không cân)</label><input type="number" step="0.1" class="input mono" id="ck_weight" value="' + draft.weightKg + '" placeholder="52.0"/></div>' +
          '</div>' +
          '<div class="card card-compact"><div class="card-title mb-2">Chăm da & Tư thế khuôn mặt (C01)</div><div class="form-grid">' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_wAM"' + (draft.washAM ? ' checked' : '') + '/><span>Rửa mặt sáng</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_wPM"' + (draft.washPM ? ' checked' : '') + '/><span>Rửa mặt tối</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_sun"' + (draft.sunscreen ? ' checked' : '') + '/><span>Che nắng / Kem chống nắng</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_moist"' + (draft.moisturizer ? ' checked' : '') + '/><span>Dưỡng ẩm</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_pillow"' + (draft.pillowClean ? ' checked' : '') + '/><span>Đã giặt vỏ gối tuần này</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_chew"' + (draft.chewEven ? ' checked' : '') + '/><span>Nhai đều 2 bên</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_back"' + (draft.backSleep ? ' checked' : '') + '/><span>Tập nằm ngửa khi ngủ</span></label>' +
            '<label class="checkbox-row"><input type="checkbox" id="ck_chin"' + (draft.noChinRest ? ' checked' : '') + '/><span>Không chống cằm 1 bên</span></label>' +
          '</div></div></div>';
      }
      if (step === 3) {
        return stepper + '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Tiếng Anh hôm nay (phút, khóa <=60p)</label><input type="number" class="input mono" id="ck_enMin" min="0" max="180" value="' + draft.englishMinutes + '"/></div>' +
          '<div class="form-group"><label class="form-label">Kỹ năng EN trọng tâm</label><select class="select" id="ck_enSkill"><option value="mixed">SRS + Grammar + Dictation</option><option value="vocab">Từ vựng SRS</option><option value="grammar">Ngữ pháp 12 tuần</option><option value="listening">Nghe Dictation Part 1-2</option><option value="reading">Reading</option></select></div>' +
          '<div class="form-group"><label class="form-label">TikTok hôm nay (phút, trần 30p)</label><input type="number" class="input mono" id="ck_tkMin" min="0" max="600" value="' + draft.tiktokMinutes + '"/></div>' +
          '<div class="form-group" style="justify-content:flex-end;"><label class="checkbox-row" style="height:36px;"><input type="checkbox" id="ck_tkWin"' + (draft.tiktokInsideWindow ? ' checked' : '') + '/><span>Chỉ mở khung 19:30–20:00</span></label></div>' +
          '<div class="form-group full"><label class="form-label">Mục đích mở TikTok (nếu có)</label><input class="input" id="ck_tkNote" value="' + esc(draft.tiktokNote) + '" placeholder="Nghiên cứu kịch bản video web template..."/></div>' +
          '<div class="form-group"><label class="form-label">Tâm trạng chung (1–5)</label><input type="number" class="input mono" id="ck_mood" min="1" max="5" value="' + draft.mood + '"/></div>' +
          '<div class="form-group full"><label class="form-label">Stoic 1 — Điều gì làm tốt hôm nay?</label><input class="input" id="ck_won" value="' + esc(draft.stoicWon) + '" placeholder="Giữ kỷ luật phiên sáng..."/></div>' +
          '<div class="form-group full"><label class="form-label">Stoic 2 — Lệch chuẩn / Sai sót nào?</label><input class="input" id="ck_mistake" value="' + esc(draft.stoicMistake) + '" placeholder="Cơn trì hoãn hoặc rò rỉ giờ nào?"/></div>' +
          '<div class="form-group full"><label class="form-label">Stoic 3 — Cơ chế sửa cho ngày mai?</label><input class="input" id="ck_fix" value="' + esc(draft.stoicFix) + '" placeholder="Hành động cụ thể"/></div>' +
          '</div>';
      }
      autoDeriveHabits();
      return stepper + '<div class="stack-md">' +
        '<div class="card card-compact"><div class="card-title mb-2">Xác nhận 8 Thói quen lõi (tự động suy luận từ bước 1–3)</div><div class="stack-sm">' +
        s.habits.map(function (h) {
          var st = draft.habitsStatus[h.id] || 'completed';
          return '<div class="row-between" style="gap:8px;font-size:12.5px;">' +
            '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><span class="badge-cluster">' + esc(h.code) + '</span> ' + esc(h.title) + '</span>' +
            '<select class="select select-sm" style="width:128px;flex-shrink:0;" id="ck_hb_' + h.id + '">' +
              '<option value="completed"' + (st === 'completed' ? ' selected' : '') + '>Hoàn thành</option>' +
              '<option value="missed"' + (st === 'missed' ? ' selected' : '') + '>Bỏ lỡ</option>' +
              '<option value="skipped"' + (st === 'skipped' ? ' selected' : '') + '>Bỏ qua</option>' +
            '</select></div>';
        }).join('') + '</div></div>' +
        '<div class="card card-compact"><div class="card-title mb-2">Ghi nhanh 1 giao dịch phát sinh (tùy chọn)</div><div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Loại</label><select class="select select-sm" id="ck_txType"><option value="expense">Chi tiêu</option><option value="income">Thu nhập</option></select></div>' +
          '<div class="form-group"><label class="form-label">Nguồn</label><select class="select select-sm" id="ck_txSrc"><option value="other">Thường / Khác</option><option value="family">Hỗ trợ gia đình</option><option value="self_earned">Tự kiếm 17c</option></select></div>' +
          '<div class="form-group"><label class="form-label">Danh mục</label><input class="input input-sm" id="ck_txCat" value="' + esc(draft.txCategory) + '"/></div>' +
          '<div class="form-group"><label class="form-label">Số tiền (VNĐ)</label><input type="number" class="input input-sm mono" id="ck_txAmt" value="' + esc(draft.txAmount) + '" placeholder="Để trống nếu không có"/></div>' +
          '<div class="form-group full"><label class="form-label">Ghi chú</label><input class="input input-sm" id="ck_txNote" value="' + esc(draft.txNote) + '"/></div>' +
        '</div></div></div>';
    }

    function renderWizardModal() {
      var footer = (step > 1 ? '<button type="button" class="btn" id="ckBack">Quay lại</button>' : '<button type="button" class="btn" id="ckCancel">Đóng</button>') +
        '<div class="spacer"></div>' +
        (step < 4
          ? '<button type="button" class="btn btn-primary" id="ckNext">Tiếp theo ' + ic('arrowRight', 14) + '</button>'
          : '<button type="button" class="btn btn-success" id="ckCommit">' + ic('check', 15) + ' Lưu đồng bộ Ngày ' + u.formatDateShort(draft.date) + '</button>');

      openModal({
        title: 'Evening 10-Min Check-in (21:45–22:15)',
        icon: 'sparkles',
        size: 'lg',
        preventBackdropClose: true,
        body: renderStepBody(),
        footer: footer,
        onMount: function () {
          var cancel = document.getElementById('ckCancel');
          if (cancel) cancel.onclick = closeModal;
          var back = document.getElementById('ckBack');
          if (back) back.onclick = function () { captureStepInputs(); step -= 1; renderWizardModal(); };
          var next = document.getElementById('ckNext');
          if (next) next.onclick = function () { captureStepInputs(); step += 1; renderWizardModal(); };
          var commit = document.getElementById('ckCommit');
          if (commit) commit.onclick = function () {
            captureStepInputs();
            var res = LifeOS.core.store.commitEveningCheckin(draft);
            closeModal();
            toast('Đã lưu Evening Check-in', 'Ngày ' + u.formatDateVN(res.date) + ' · Đồng bộ 8 phân hệ · ' + res.alertsCount + ' cảnh báo hoạt động.', 'success', 5000);
            if (res.selfEarnedTxId) {
              promptIncomeAllocation(res.selfEarnedTxId, Number(draft.txAmount));
            }
            LifeOS.core.router.refresh();
          };
        }
      });
    }

    renderWizardModal();
  }

  // Reusable Page Header & Empty State builders
  function pageHeader(opts) {
    return '<div class="page-header">' +
      '<div class="page-header-info">' +
        '<div class="page-title-row"><h1 class="page-title">' + esc(opts.title) + '</h1>' + (opts.badges || '') + '</div>' +
        (opts.subtitle ? '<p class="page-subtitle">' + esc(opts.subtitle) + '</p>' : '') +
      '</div>' +
      (opts.actions ? '<div class="page-actions">' + opts.actions + '</div>' : '') +
    '</div>';
  }

  function emptyState(iconName, title, desc, ctaHtml) {
    return '<div class="empty-state">' +
      '<div class="empty-state-icon">' + ic(iconName || 'inbox', 20) + '</div>' +
      '<div class="empty-state-title">' + esc(title) + '</div>' +
      (desc ? '<div class="empty-state-desc">' + esc(desc) + '</div>' : '') +
      (ctaHtml ? '<div class="mt-2">' + ctaHtml + '</div>' : '') +
    '</div>';
  }

  function healthDisclaimer() {
    return '<div class="domain-disclaimer mt-4">' + ic('info', 14) +
      '<span>Lưu ý: Mọi chỉ số sức khỏe, giấc ngủ, da và chiều cao trong LIFE OS là dữ liệu tự theo dõi thói quen cá nhân, <strong>không phải</strong> tư vấn hay chẩn đoán y khoa.</span></div>';
  }

  LifeOS.ui = {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmDialog: confirmDialog,
    promptIncomeAllocation: promptIncomeAllocation,
    openCommandPalette: openCommandPalette,
    closeCommandPalette: closeCommandPalette,
    openQuickAdd: openQuickAdd,
    openCheckinWizard: openCheckinWizard,
    pageHeader: pageHeader,
    emptyState: emptyState,
    healthDisclaimer: healthDisclaimer
  };
})(window.LifeOS);
