/* ==========================================================================
   LIFE OS × ARCH-15 — M12: English TOEIC 650+ & HSK Auto-Lock (C14)
   50p/day Protocol | SRS 5-Box Leitner | 12-Wk Grammar | ETS Mock -> HSK Unlock
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }
  var activeTab = 'srs';
  var flipped = false;

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var en = s.english;
    var today = u.todayStr();
    var weekDates = u.getLastNDates(7);

    var dueCards = en.vocabCards.filter(function (c) { return !c.nextReviewDate || c.nextReviewDate <= today; });
    var enMinToday = u.sum(en.studySessions.filter(function (x) { return x.date === today; }).map(function (x) { return x.durationMin; }));
    var enMinWeek = u.sum(en.studySessions.filter(function (x) { return weekDates.indexOf(x.date) !== -1; }).map(function (x) { return x.durationMin; }));
    var grammarDone = en.grammarTopics.filter(function (g) { return g.status === 'completed'; }).length;
    var bestMock = en.mockExams.length ? Math.max.apply(null, en.mockExams.map(function (m) { return Number(m.totalScore) || 0; })) : null;

    var html = LifeOS.ui.pageHeader({
      title: 'English TOEIC 650+',
      badges: u.clusterBadge('C14') +
        '<span class="badge badge-mono">Khóa cứng 50p/ngày (06:30–07:20)</span>' +
        (en.hskUnlocked
          ? '<span class="badge badge-success">' + ic('unlock', 12) + ' HSK UNLOCKED</span>'
          : '<span class="badge badge-warning">' + ic('lock', 12) + ' HSK LOCKED (mở ở >=650)</span>'),
      subtitle: '15p Từ vựng SRS (10 từ/ngày) + 20p Ngữ pháp 12 tuần + 15p Dictation Part 1–2 [PREMACK KEY].',
      actions: '<button class="btn" id="btnLogEnSession">' + ic('clock', 14) + ' Ghi phiên học</button>' +
        '<button class="btn" id="btnAddMock">' + ic('award', 14) + ' Điểm Mock ETS</button>' +
        '<button class="btn btn-primary" id="btnAddVocab">' + ic('plus', 14) + ' Thêm thẻ SRS</button>'
    });

    html += '<div class="grid-kpi-4 mb-4">' +
      '<div class="kpi-card accent-blue"><div class="kpi-label">Phiên hôm nay / tuần</div><div class="kpi-value">' + enMinToday + 'p<span class="fs-xs text-muted"> / ' + enMinWeek + 'p</span></div><div class="kpi-sub">Chuẩn 50p/ngày · 350p/tuần</div></div>' +
      '<div class="kpi-card accent-cyan"><div class="kpi-label">Thẻ SRS đến hạn ôn</div><div class="kpi-value">' + dueCards.length + '<span class="fs-xs text-muted"> / ' + en.vocabCards.length + '</span></div><div class="kpi-sub">Thuật toán Leitner 5 hộp</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Ngữ pháp 12 tuần</div><div class="kpi-value">' + grammarDone + '<span class="fs-xs text-muted"> / ' + en.grammarTopics.length + '</span></div><div class="kpi-sub">Mục tiêu hoàn tất 90 ngày</div></div>' +
      '<div class="kpi-card ' + (en.hskUnlocked ? 'accent-green' : 'accent-amber') + '"><div class="kpi-label">Điểm ETS cao nhất</div><div class="kpi-value">' + (bestMock !== null ? bestMock : '—') + '<span class="fs-xs text-muted"> / 990</span></div><div class="kpi-sub">HSK: ' + (en.hskUnlocked ? 'Đã mở khóa' : 'Khóa (0p/ngày)') + '</div></div>' +
    '</div>';

    // HSK Gate Banner
    html += '<div class="premack-banner' + (en.hskUnlocked ? ' is-unlocked' : '') + ' mb-4">' +
      '<div class="row" style="gap:10px;">' + ic(en.hskUnlocked ? 'unlock' : 'lock', 17) +
      '<span>' + (en.hskUnlocked
        ? '<strong>HSK (Tiếng Trung) đã được TỰ ĐỘNG MỞ KHÓA!</strong> Bạn đã đạt mốc TOEIC >= ' + s.profile.targets.toeicTarget + '.'
        : '<strong>HSK (Tiếng Trung): LOCKED (0p/ngày).</strong> Hệ thống chỉ tự động mở khóa khi bạn nhập bản ghi thi thử ETS/thật đạt >= ' + s.profile.targets.toeicTarget + ' điểm.') + '</span></div>' +
    '</div>';

    html += '<div class="tabs mb-4">' +
      '<button class="tab-btn' + (activeTab === 'srs' ? ' is-active' : '') + '" data-en-tab="srs">' + ic('layers', 13) + ' Ôn SRS (' + dueCards.length + ' đến hạn)</button>' +
      '<button class="tab-btn' + (activeTab === 'grammar' ? ' is-active' : '') + '" data-en-tab="grammar">' + ic('book', 13) + ' Ngữ pháp 12 tuần</button>' +
      '<button class="tab-btn' + (activeTab === 'mock' ? ' is-active' : '') + '" data-en-tab="mock">' + ic('trendingUp', 13) + ' Thi thử ETS (' + en.mockExams.length + ')</button>' +
      '<button class="tab-btn' + (activeTab === 'sessions' ? ' is-active' : '') + '" data-en-tab="sessions">' + ic('clock', 13) + ' Lịch sử phiên (' + en.studySessions.length + ')</button>' +
    '</div>';

    if (activeTab === 'srs') {
      if (dueCards.length > 0) {
        var cur = dueCards[0];
        html += '<div class="card mb-4"><div class="card-header"><span class="card-title">Ôn tập tương tác Leitner 5-Box (còn ' + dueCards.length + ' thẻ)</span><span class="badge badge-primary badge-mono">Box ' + cur.box + '/5</span></div>' +
          '<div class="flashcard-stage">' +
            '<div class="flashcard-box" id="srsFlipBox" role="button" tabindex="0">' +
              (!flipped
                ? '<div class="flashcard-word">' + u.esc(cur.word) + '</div>' +
                  (cur.ipa ? '<div class="flashcard-ipa">' + u.esc(cur.ipa) + '</div>' : '') +
                  '<div class="fs-xs text-muted mt-2">Bấm vào thẻ để lật xem nghĩa tiếng Việt</div>'
                : '<div class="badge badge-cyan">' + u.esc(cur.pos || cur.topic || 'Vocab') + '</div>' +
                  '<div style="font-size:22px;font-weight:700;">' + u.esc(cur.meaning) + '</div>' +
                  (cur.example ? '<div class="fs-sm text-secondary" style="font-style:italic;">"' + u.esc(cur.example) + '"</div>' : '')) +
            '</div>' +
            '<div class="row mt-4" style="justify-content:center;gap:12px;">' +
              '<button class="btn btn-danger" id="srsWrong">' + ic('x', 14) + ' Quên (về Box 1)</button>' +
              '<button class="btn" id="srsFlipBtn">' + ic('rotateCcw', 14) + ' Lật thẻ</button>' +
              '<button class="btn btn-success" id="srsRight">' + ic('check', 14) + ' Nhớ (lên Box ' + Math.min(5, (cur.box || 1) + 1) + ')</button>' +
            '</div>' +
          '</div></div>';
      } else {
        html += '<div class="mb-4">' + LifeOS.ui.emptyState('languages', en.vocabCards.length ? 'Hoàn thành ôn tập SRS hôm nay!' : 'Chưa có thẻ từ vựng SRS nào',
          en.vocabCards.length ? 'Tất cả thẻ đều đã được lên lịch ôn lại trong tương lai.' : 'Bắt đầu thêm 10 từ mới mỗi ngày để hướng tới 900 thẻ sau 90 ngày.',
          '<button class="btn btn-primary btn-sm" id="btnAddVocabEmp">' + ic('plus', 13) + ' Thêm thẻ từ vựng</button>') + '</div>';
      }

      if (en.vocabCards.length) {
        html += '<div class="card"><div class="card-header"><span class="card-title">Kho từ vựng (' + en.vocabCards.length + ' thẻ)</span></div>' +
          '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Từ</th><th>IPA</th><th>Nghĩa</th><th>Box</th><th>Ôn kế tiếp</th><th class="num">Xóa</th></tr></thead><tbody>' +
          en.vocabCards.map(function (c) {
            return '<tr><td data-label="Từ" class="fw-600">' + u.esc(c.word) + '</td>' +
              '<td data-label="IPA" class="mono fs-xs text-cyan">' + u.esc(c.ipa || '—') + '</td>' +
              '<td data-label="Nghĩa">' + u.esc(c.meaning) + '</td>' +
              '<td data-label="Box"><span class="badge badge-mono">Box ' + (c.box || 1) + '</span></td>' +
              '<td data-label="Ôn kế tiếp" class="mono fs-xs">' + u.formatDateVN(c.nextReviewDate) + '</td>' +
              '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-vc="' + c.id + '">' + ic('trash', 12) + '</button></td></tr>';
          }).join('') + '</tbody></table></div></div>';
      }
    } else if (activeTab === 'grammar') {
      html += '<div class="stack-sm">' + en.grammarTopics.map(function (g) {
        var stCls = g.status === 'completed' ? 'badge-success' : (g.status === 'in_progress' ? 'badge-primary' : '');
        return '<div class="card card-compact row-between" style="flex-wrap:wrap;gap:10px;">' +
          '<div style="flex:1;min-width:220px;">' +
            '<div class="row mb-1"><span class="badge badge-mono ' + stCls + '">' + u.esc(g.weekRange) + '</span><strong class="fs-sm">' + u.esc(g.title) + '</strong></div>' +
            (g.notes ? '<div class="fs-xs text-secondary">' + u.esc(g.notes) + '</div>' : '') +
          '</div>' +
          '<div class="row">' +
            '<input type="number" min="0" max="100" class="input input-sm mono" style="width:74px;" placeholder="Điểm%" data-gr-score="' + g.id + '" value="' + (g.practiceScore !== null && g.practiceScore !== undefined ? g.practiceScore : '') + '"/>' +
            '<select class="select select-sm" style="width:130px;" data-gr-st="' + g.id + '">' +
              '<option value="not_started"' + (g.status === 'not_started' ? ' selected' : '') + '>Chưa bắt đầu</option>' +
              '<option value="in_progress"' + (g.status === 'in_progress' ? ' selected' : '') + '>Đang học</option>' +
              '<option value="completed"' + (g.status === 'completed' ? ' selected' : '') + '>Hoàn thành</option>' +
            '</select>' +
          '</div></div>';
      }).join('') + '</div>';
    } else if (activeTab === 'mock') {
      html += '<div class="grid-12">' +
        '<div class="card col-5"><div class="card-header"><span class="card-title">Xu hướng điểm TOEIC (Mốc HSK: 650)</span></div><div class="chart-box" id="enMockChart"></div></div>' +
        '<div class="card col-7"><div class="card-header"><span class="card-title">Lịch sử bài thi thử ETS</span></div>' +
          (en.mockExams.length
            ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Ngày</th><th>Đề thi</th><th class="num">L</th><th class="num">R</th><th class="num">Tổng</th><th>Part yếu</th><th class="num">Xóa</th></tr></thead><tbody>' +
              en.mockExams.slice().reverse().map(function (m) {
                return '<tr><td data-label="Ngày" class="mono fs-xs">' + u.formatDateVN(m.date) + '</td>' +
                  '<td data-label="Đề" class="fw-600">' + u.esc(m.testName) + '</td>' +
                  '<td data-label="L" class="num">' + m.listeningScore + '</td>' +
                  '<td data-label="R" class="num">' + m.readingScore + '</td>' +
                  '<td data-label="Tổng" class="num fw-700 ' + (m.totalScore >= 650 ? 'text-success' : '') + '">' + m.totalScore + '</td>' +
                  '<td data-label="Part yếu" class="fs-xs text-secondary">' + u.esc(m.weakParts || '—') + '</td>' +
                  '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-mx="' + m.id + '">' + ic('trash', 12) + '</button></td></tr>';
              }).join('') + '</tbody></table></div>'
            : LifeOS.ui.emptyState('award', 'Chưa có bài thi thử nào', 'Nhập điểm ETS đầu tiên để biết mốc nền. Khi đạt >= 650, HSK sẽ tự động mở khóa!')) +
        '</div></div>';
    } else {
      html += '<div class="card"><div class="card-header"><span class="card-title">Lịch sử học Tiếng Anh (' + en.studySessions.length + ' phiên)</span></div>' +
        (en.studySessions.length
          ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Ngày</th><th>Kỹ năng</th><th>Phương pháp</th><th class="num">Phút</th><th>Ghi chú</th><th class="num">Xóa</th></tr></thead><tbody>' +
            en.studySessions.slice().reverse().map(function (ss) {
              return '<tr><td data-label="Ngày" class="mono fs-xs">' + u.formatDateVN(ss.date) + '</td>' +
                '<td data-label="Kỹ năng"><span class="badge">' + u.esc(ss.skill) + '</span></td>' +
                '<td data-label="Phương pháp" class="fs-xs">' + u.esc(ss.method) + '</td>' +
                '<td data-label="Phút" class="num">' + ss.durationMin + 'p</td>' +
                '<td data-label="Ghi chú" class="fs-xs text-secondary">' + u.esc(ss.notes || '—') + '</td>' +
                '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-es="' + ss.id + '">' + ic('trash', 12) + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
          : LifeOS.ui.emptyState('clock', 'Chưa có phiên học Tiếng Anh nào', 'Chạy đồng hồ Focus 50p EN từ Dashboard hoặc bấm "Ghi phiên học" để đồng bộ H6 & mở Premack.')) +
      '</div>';
    }

    container.innerHTML = html;
  }

  function openVocabModal() {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: 'Thêm thẻ từ vựng SRS', icon: 'languages', size: 'sm',
      body: '<div class="stack-md">' +
        '<div class="form-grid"><div class="form-group"><label class="form-label">Từ vựng *</label><input class="input" id="vc_w"/></div>' +
        '<div class="form-group"><label class="form-label">IPA</label><input class="input mono" id="vc_i" placeholder="/.../"/></div></div>' +
        '<div class="form-group"><label class="form-label">Nghĩa tiếng Việt *</label><input class="input" id="vc_m"/></div>' +
        '<div class="form-grid"><div class="form-group"><label class="form-label">Loại từ</label><input class="input" id="vc_p" placeholder="n / v / adj"/></div>' +
        '<div class="form-group"><label class="form-label">Chủ đề</label><input class="input" id="vc_t" placeholder="TOEIC / Office"/></div></div>' +
        '<div class="form-group"><label class="form-label">Câu ví dụ</label><input class="input" id="vc_e"/></div></div>',
      footer: '<button class="btn" id="vcC">Hủy</button><button class="btn btn-primary" id="vcS">Thêm thẻ</button>',
      onMount: function () {
        document.getElementById('vcC').onclick = LifeOS.ui.closeModal;
        document.getElementById('vcS').onclick = function () {
          var w = document.getElementById('vc_w').value.trim();
          var m = document.getElementById('vc_m').value.trim();
          if (!w || !m) { LifeOS.ui.toast('Thiếu thông tin', 'Cần nhập từ vựng và nghĩa tiếng Việt.', 'warning'); return; }
          LifeOS.core.store.mutate(function (st) {
            st.english.vocabCards.push({ id: u.uuid('vc'), word: w, ipa: document.getElementById('vc_i').value.trim(), meaning: m, pos: document.getElementById('vc_p').value.trim(), topic: document.getElementById('vc_t').value.trim() || 'TOEIC', example: document.getElementById('vc_e').value.trim(), box: 1, nextReviewDate: u.todayStr(), reviewCount: 0, createdAt: u.todayStr() });
          });
          LifeOS.ui.closeModal();
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function openMockModal() {
    var u = LifeOS.core.utils;
    LifeOS.ui.openModal({
      title: 'Nhập điểm thi thử TOEIC / ETS', icon: 'award', size: 'sm',
      body: '<div class="stack-md">' +
        '<div class="form-group"><label class="form-label">Tên đề thi</label><input class="input" id="mx_n" value="ETS Full Test"/></div>' +
        '<div class="form-group"><label class="form-label">Ngày thi</label><input type="date" class="input" id="mx_d" value="' + u.todayStr() + '"/></div>' +
        '<div class="form-grid">' +
          '<div class="form-group"><label class="form-label">Listening (0–495)</label><input type="number" class="input mono" id="mx_l" min="0" max="495" value="0"/></div>' +
          '<div class="form-group"><label class="form-label">Reading (0–495)</label><input type="number" class="input mono" id="mx_r" min="0" max="495" value="0"/></div>' +
        '</div>' +
        '<div class="form-group"><label class="form-label">Tổng điểm (tự cộng nếu để trống)</label><input type="number" class="input mono" id="mx_tot" min="0" max="990" placeholder="VD: 660"/></div>' +
        '<div class="form-group"><label class="form-label">Part còn yếu</label><input class="input" id="mx_w" placeholder="Part 2, Part 7..."/></div></div>',
      footer: '<button class="btn" id="mxC">Hủy</button><button class="btn btn-primary" id="mxS">Lưu điểm</button>',
      onMount: function () {
        document.getElementById('mxC').onclick = LifeOS.ui.closeModal;
        document.getElementById('mxS').onclick = function () {
          var l = Number(document.getElementById('mx_l').value) || 0;
          var r = Number(document.getElementById('mx_r').value) || 0;
          var totRaw = document.getElementById('mx_tot').value.trim();
          var tot = totRaw !== '' ? Number(totRaw) : (l + r);
          var res = LifeOS.core.store.addMockExam({
            date: document.getElementById('mx_d').value || u.todayStr(),
            testName: document.getElementById('mx_n').value.trim() || 'ETS Test',
            listeningScore: l, readingScore: r, totalScore: tot,
            weakParts: document.getElementById('mx_w').value.trim(), notes: ''
          });
          activeTab = 'mock';
          LifeOS.ui.closeModal();
          if (res.justUnlocked) {
            LifeOS.ui.toast('CHÚC MỪNG! ĐÃ MỞ KHÓA HSK!', 'Điểm TOEIC ' + tot + ' >= 650. Lộ trình Tiếng Trung (HSK) đã tự động mở khóa.', 'success', 7000);
          } else {
            LifeOS.ui.toast('Đã lưu điểm thi thử', 'Tổng: ' + tot + '/990', 'success');
          }
          LifeOS.core.router.refresh();
        };
      }
    });
  }

  function afterRender(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var today = u.todayStr();
    var dueCards = s.english.vocabCards.filter(function (c) { return !c.nextReviewDate || c.nextReviewDate <= today; });

    container.querySelectorAll('[data-en-tab]').forEach(function (b) {
      b.onclick = function () { activeTab = b.getAttribute('data-en-tab'); flipped = false; LifeOS.core.router.refresh(); };
    });
    document.getElementById('btnAddVocab').onclick = openVocabModal;
    var ve = document.getElementById('btnAddVocabEmp'); if (ve) ve.onclick = openVocabModal;
    document.getElementById('btnAddMock').onclick = openMockModal;
    document.getElementById('btnLogEnSession').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Ghi phiên học Tiếng Anh', icon: 'clock', size: 'sm',
        body: '<div class="stack-md"><div class="form-grid"><div class="form-group"><label class="form-label">Phút học</label><input type="number" class="input mono" id="es_m" value="50"/></div>' +
          '<div class="form-group"><label class="form-label">Kỹ năng</label><select class="select" id="es_s"><option value="mixed">SRS+Grammar+Dictation</option><option value="vocab">Vocab SRS</option><option value="grammar">Grammar</option><option value="listening">Dictation</option><option value="reading">Reading</option></select></div></div>' +
          '<div class="form-group"><label class="form-label">Ghi chú</label><input class="input" id="es_n"/></div></div>',
        footer: '<button class="btn" id="esC">Hủy</button><button class="btn btn-primary" id="esS">Lưu &amp; Đồng bộ H6</button>',
        onMount: function () {
          document.getElementById('esC').onclick = LifeOS.ui.closeModal;
          document.getElementById('esS').onclick = function () {
            var mins = Number(document.getElementById('es_m').value) || 0;
            if (mins <= 0) return;
            var res = LifeOS.core.store.recordFocusCompletion({ durationMin: mins, category: 'english', linkedModule: 'm12', label: document.getElementById('es_n').value.trim() || 'Học Tiếng Anh (' + document.getElementById('es_s').value + ')' });
            LifeOS.ui.closeModal();
            LifeOS.ui.toast('Đã ghi phiên học', mins + 'p' + (res.unlockedPremack ? ' · Đã mở khóa Premack!' : ''), 'success');
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    var flipBox = document.getElementById('srsFlipBox');
    var flipBtn = document.getElementById('srsFlipBtn');
    if (flipBox) flipBox.onclick = function () { flipped = !flipped; LifeOS.core.router.refresh(); };
    if (flipBtn) flipBtn.onclick = function () { flipped = !flipped; LifeOS.core.router.refresh(); };
    var wrongBtn = document.getElementById('srsWrong');
    if (wrongBtn && dueCards[0]) wrongBtn.onclick = function () {
      LifeOS.core.store.reviewVocabCard(dueCards[0].id, false);
      flipped = false;
      LifeOS.ui.toast('Đã đưa về Box 1', 'Sẽ ôn lại vào ngày mai.', 'warning', 2000);
      LifeOS.core.router.refresh();
    };
    var rightBtn = document.getElementById('srsRight');
    if (rightBtn && dueCards[0]) rightBtn.onclick = function () {
      var up = LifeOS.core.store.reviewVocabCard(dueCards[0].id, true);
      flipped = false;
      LifeOS.ui.toast('Chính xác! Lên Box ' + up.box, 'Ôn lại vào ' + u.formatDateVN(up.nextReviewDate), 'success', 2000);
      LifeOS.core.router.refresh();
    };

    container.querySelectorAll('[data-gr-st]').forEach(function (sel) {
      sel.onchange = function () { var id = sel.getAttribute('data-gr-st'); LifeOS.core.store.mutate(function (st) { var g = st.english.grammarTopics.find(function (x) { return x.id === id; }); if (g) g.status = sel.value; }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-gr-score]').forEach(function (inp) {
      inp.onchange = function () { var id = inp.getAttribute('data-gr-score'); LifeOS.core.store.mutate(function (st) { var g = st.english.grammarTopics.find(function (x) { return x.id === id; }); if (g) g.practiceScore = inp.value === '' ? null : Number(inp.value); }); };
    });
    container.querySelectorAll('[data-del-vc]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-vc'); LifeOS.core.store.mutate(function (st) { st.english.vocabCards = st.english.vocabCards.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-mx]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-mx'); LifeOS.core.store.mutate(function (st) { st.english.mockExams = st.english.mockExams.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-es]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-es'); LifeOS.core.store.mutate(function (st) { st.english.studySessions = st.english.studySessions.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });

    if (activeTab === 'mock') {
      var mocks = s.english.mockExams.slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
      LifeOS.core.charts.renderLineChart(document.getElementById('enMockChart'), {
        labels: mocks.map(function (m) { return u.formatDateShort(m.date); }),
        height: 195, minY: 0, maxY: 990, targetLine: 650, targetLabel: 'HSK 650',
        formatValue: function (v) { return Math.round(v) + 'đ'; },
        emptyMessage: 'Chưa có bài thi thử ETS nào.',
        series: [{ name: 'TOEIC Total', color: '#10B981', data: mocks.map(function (m) { return Number(m.totalScore); }) }]
      });
    }
  }

  LifeOS.modules.m12 = { render: render, afterRender: afterRender };
})(window.LifeOS);
