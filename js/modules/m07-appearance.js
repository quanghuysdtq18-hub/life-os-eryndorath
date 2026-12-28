/* ==========================================================================
   LIFE OS × ARCH-15 — M07: Appearance, Skincare & Posture (C01)
   Stage 0đ → Stage 450k (Cleanser + Moisturizer + SPF50+) | 1m62 Fit Wardrobe
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  function ic(n, s) { return LifeOS.core.icons.svg(n, s || 16); }

  function render(container) {
    var s = LifeOS.core.store.getState();
    var u = LifeOS.core.utils;
    var ap = s.appearance;
    var today = u.todayStr();
    var todayLog = ap.logs.find(function (l) { return l.date === today; }) || {
      washAM: false, washPM: false, sunscreen: false, moisturizer: false,
      pillowClean: false, chewEven: false, backSleep: false, noChinRest: false
    };
    var weekDates = u.getLastNDates(7);
    var logs7 = ap.logs.filter(function (l) { return weekDates.indexOf(l.date) !== -1; });
    var washDays = logs7.filter(function (l) { return l.washAM && l.washPM; }).length;
    var postureDays = logs7.filter(function (l) { return l.backSleep && l.noChinRest && l.chewEven; }).length;

    var html = LifeOS.ui.pageHeader({
      title: 'Appearance, Skincare & Posture',
      badges: u.clusterBadge('C01') + (ap.skincareOwned ? '<span class="badge badge-success">Giai đoạn 2: Bộ 3 Skincare 450k</span>' : '<span class="badge badge-warning">Giai đoạn 1: 0đ</span>'),
      subtitle: 'Làm sáng da lành mạnh, giữ khuôn mặt cân đối (nhai đều, nằm ngửa, không chống cằm) và tủ đồ gọn vừa vóc dáng 1m62.',
      actions: '<label class="row fs-xs" style="gap:6px;padding:0 8px;border:1px solid var(--border-subtle);border-radius:6px;height:34px;">' +
        '<input type="checkbox" id="chkSkinOwned"' + (ap.skincareOwned ? ' checked' : '') + '/><span>Đã mua bộ 3 Skincare (450k)</span></label>' +
        '<button class="btn btn-primary" id="btnAddWardrobe">' + ic('plus', 14) + ' Thêm đồ / Sản phẩm</button>'
    });

    html += '<div class="grid-kpi-3 mb-4">' +
      '<div class="kpi-card accent-cyan"><div class="kpi-label">Rửa mặt sáng & tối (7d)</div><div class="kpi-value">' + washDays + ' / 7</div><div class="kpi-sub">Nước mát hoặc sữa rửa mặt dịu nhẹ</div></div>' +
      '<div class="kpi-card accent-green"><div class="kpi-label">Chuẩn tư thế & nhai đều (7d)</div><div class="kpi-value">' + postureDays + ' / 7</div><div class="kpi-sub">Nhai đều + nằm ngửa + không chống cằm</div></div>' +
      '<div class="kpi-card accent-indigo"><div class="kpi-label">Tủ đồ & Sản phẩm</div><div class="kpi-value">' + ap.wardrobe.length + ' / ' + ap.products.length + '</div><div class="kpi-sub">Mục tiêu gọn dáng vừa vặn 1m62</div></div>' +
    '</div>';

    html += '<div class="grid-12">' +
      '<div class="card col-6">' +
        '<div class="card-header"><span class="card-title">' + ic('sparkles', 14) + ' Checklist Chăm da & Mặt hôm nay (' + u.formatDateShort(today) + ')</span></div>' +
        '<div class="form-grid">' +
          [
            ['washAM', 'Rửa mặt sáng'],
            ['washPM', 'Rửa mặt tối'],
            ['sunscreen', ap.skincareOwned ? 'Kem chống nắng SPF 50+' : 'Che nắng khi đi bộ 20p'],
            ['moisturizer', ap.skincareOwned ? 'Kem dưỡng ẩm' : 'Giữ đủ 2–2.5L nước lọc'],
            ['pillowClean', 'Giặt vỏ gối tuần này'],
            ['chewEven', 'Nhai đều 2 bên'],
            ['backSleep', 'Tập nằm ngửa khi ngủ'],
            ['noChinRest', 'Không chống cằm 1 bên']
          ].map(function (pair) {
            return '<label class="checkbox-row" style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-input);">' +
              '<input type="checkbox" data-ap-chk="' + pair[0] + '"' + (todayLog[pair[0]] ? ' checked' : '') + '/><span>' + pair[1] + '</span></label>';
          }).join('') +
        '</div>' +
        '<div class="fs-xs text-muted mt-3">' + (ap.skincareOwned
          ? 'Bộ 3 cơ bản đã kích hoạt: Sữa rửa mặt dịu nhẹ → Kem dưỡng ẩm → Kem chống nắng SPF 50+ buổi sáng.'
          : 'Giai đoạn 0đ: tập trung ngủ sớm 22:30, bỏ đường, uống >=2L nước, rửa nước mát, giặt vỏ gối 1 lần/tuần và che nắng.') + '</div>' +
      '</div>' +

      '<div class="card col-6">' +
        '<div class="card-header"><span class="card-title">' + ic('layers', 14) + ' Sản phẩm Chăm da (' + ap.products.length + ')</span><button class="btn btn-sm" id="btnAddProd">' + ic('plus', 12) + ' Thêm SP</button></div>' +
        (ap.products.length
          ? '<div class="stack-sm">' + ap.products.map(function (pr) {
              return '<div class="row-between" style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;">' +
                '<div><strong class="fs-sm">' + u.esc(pr.name) + '</strong> <span class="badge badge-mono">' + u.esc(pr.routine) + '</span><div class="fs-xs text-muted">' + u.esc(pr.type + (pr.notes ? ' · ' + pr.notes : '')) + '</div></div>' +
                '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-prod="' + pr.id + '">' + ic('trash', 13) + '</button></div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('sparkles', 'Chưa thêm sản phẩm chăm da', 'Khi giải ngân 450k từ thu nhập 17c, thêm Bộ 3 cơ bản (Sữa rửa mặt, Dưỡng ẩm, SPF 50+) tại đây.')) +
      '</div>' +

      '<div class="card col-7">' +
        '<div class="card-header"><span class="card-title">' + ic('award', 14) + ' Tủ đồ vừa vặn 1m62 (' + ap.wardrobe.length + ')</span></div>' +
        (ap.wardrobe.length
          ? '<div class="table-wrap is-card-stack"><table class="data-table"><thead><tr><th>Món đồ</th><th>Loại</th><th>Ghi chú form</th><th>Trạng thái</th><th class="num">Giá</th><th class="num">Xóa</th></tr></thead><tbody>' +
            ap.wardrobe.map(function (w) {
              return '<tr><td data-label="Món đồ" class="fw-600">' + u.esc(w.item) + '</td>' +
                '<td data-label="Loại">' + u.esc(w.category) + '</td>' +
                '<td data-label="Form" class="fs-xs text-secondary">' + u.esc(w.fitNote || '—') + '</td>' +
                '<td data-label="Trạng thái"><span class="badge ' + (w.status === 'owned' ? 'badge-success' : 'badge-primary') + '">' + (w.status === 'owned' ? 'Đã có' : 'Wishlist') + '</span></td>' +
                '<td data-label="Giá" class="num">' + u.formatVND(w.price || 0) + '</td>' +
                '<td data-label="Xóa" class="num"><button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-wd="' + w.id + '">' + ic('trash', 13) + '</button></td></tr>';
            }).join('') + '</tbody></table></div>'
          : LifeOS.ui.emptyState('layers', 'Tủ đồ chưa có bản ghi', 'Lưu các món đồ basic form gọn vừa dáng 1m62 từ quỹ 20% thu nhập tự kiếm.')) +
      '</div>' +

      '<div class="card col-5">' +
        '<div class="card-header"><span class="card-title">' + ic('clock', 14) + ' Ghi chú Tóc & Ngoại hình (' + ap.hairAndCheckins.length + ')</span><button class="btn btn-sm" id="btnAddHair">' + ic('plus', 12) + ' Ghi chú</button></div>' +
        (ap.hairAndCheckins.length
          ? '<div class="stack-sm">' + ap.hairAndCheckins.slice().reverse().map(function (h) {
              return '<div style="padding:8px 10px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-input);">' +
                '<div class="row-between fs-xs"><span class="mono text-muted">' + u.formatDateVN(h.date) + ' · ' + u.esc(h.type) + '</span>' +
                '<button class="btn btn-ghost btn-icon btn-sm text-danger" data-del-hair="' + h.id + '">' + ic('trash', 12) + '</button></div>' +
                '<div class="fs-sm mt-1">' + u.esc(h.notes) + '</div></div>';
            }).join('') + '</div>'
          : LifeOS.ui.emptyState('eye', 'Chưa có check-in cắt tóc / ngoại hình', 'Ghi lại chu kỳ cắt tóc hoặc nhận xét độ sáng da định kỳ mỗi 2–4 tuần.')) +
      '</div>' +
    '</div>' + LifeOS.ui.healthDisclaimer();

    container.innerHTML = html;
  }

  function afterRender(container) {
    var u = LifeOS.core.utils;
    var today = u.todayStr();

    document.getElementById('chkSkinOwned').onchange = function (e) {
      LifeOS.core.store.mutate(function (st) { st.appearance.skincareOwned = e.target.checked; });
      LifeOS.core.router.refresh();
    };

    container.querySelectorAll('[data-ap-chk]').forEach(function (chk) {
      chk.onchange = function () {
        var key = chk.getAttribute('data-ap-chk');
        LifeOS.core.store.mutate(function (st) {
          var existing = st.appearance.logs.find(function (l) { return l.date === today; });
          if (!existing) {
            existing = { id: u.uuid('ap'), date: today, washAM: false, washPM: false, sunscreen: false, moisturizer: false, pillowClean: false, chewEven: false, backSleep: false, noChinRest: false, notes: '' };
            st.appearance.logs.push(existing);
          }
          existing[key] = chk.checked;
          var h5 = st.habits.find(function (h) { return h.code === 'H5'; });
          if (h5 && existing.washAM && existing.washPM && existing.chewEven && existing.backSleep && existing.noChinRest) {
            var idx = st.habitLogs.findIndex(function (l) { return l.habitId === h5.id && l.date === today; });
            if (idx >= 0) st.habitLogs[idx].status = 'completed';
            else st.habitLogs.push({ id: u.uuid('hb'), habitId: h5.id, date: today, status: 'completed' });
          }
        }, { recomputeStreaks: true });
        LifeOS.core.router.refresh();
      };
    });

    document.getElementById('btnAddProd').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm sản phẩm chăm da', icon: 'sparkles', size: 'sm',
        body: '<div class="stack-md">' +
          '<div class="form-group"><label class="form-label">Tên sản phẩm *</label><input class="input" id="pr_n" placeholder="VD: Sữa rửa mặt dịu nhẹ"/></div>' +
          '<div class="form-group"><label class="form-label">Loại</label><input class="input" id="pr_t" placeholder="Cleanser / Moisturizer / Sunscreen"/></div>' +
          '<div class="form-group"><label class="form-label">Thời điểm dùng</label><select class="select" id="pr_r"><option value="AM">Sáng (AM)</option><option value="PM">Tối (PM)</option><option value="BOTH">Cả ngày (AM/PM)</option></select></div>' +
          '<div class="form-group"><label class="form-label">Ghi chú</label><input class="input" id="pr_note"/></div></div>',
        footer: '<button class="btn" id="prC">Hủy</button><button class="btn btn-primary" id="prS">Lưu</button>',
        onMount: function () {
          document.getElementById('prC').onclick = LifeOS.ui.closeModal;
          document.getElementById('prS').onclick = function () {
            var name = document.getElementById('pr_n').value.trim();
            if (!name) return;
            LifeOS.core.store.mutate(function (st) {
              st.appearance.products.push({ id: u.uuid('sp'), name: name, type: document.getElementById('pr_t').value.trim(), routine: document.getElementById('pr_r').value, notes: document.getElementById('pr_note').value.trim() });
            });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    document.getElementById('btnAddWardrobe').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Thêm món đồ vào tủ đồ', icon: 'award', size: 'sm',
        body: '<div class="stack-md">' +
          '<div class="form-group"><label class="form-label">Tên món đồ *</label><input class="input" id="wd_i" placeholder="VD: Áo thun trơn form boxy đen"/></div>' +
          '<div class="form-group"><label class="form-label">Nhóm</label><select class="select" id="wd_c"><option>Áo</option><option>Quần</option><option>Giày</option><option>Phụ kiện</option></select></div>' +
          '<div class="form-group"><label class="form-label">Ghi chú vừa vặn (1m62)</label><input class="input" id="wd_f" placeholder="Size M ngắn vừa hông"/></div>' +
          '<div class="form-grid">' +
            '<div class="form-group"><label class="form-label">Trạng thái</label><select class="select" id="wd_s"><option value="wishlist">Wishlist</option><option value="owned">Đã có</option></select></div>' +
            '<div class="form-group"><label class="form-label">Giá (VNĐ)</label><input type="number" class="input mono" id="wd_p" value="0"/></div>' +
          '</div></div>',
        footer: '<button class="btn" id="wdC">Hủy</button><button class="btn btn-primary" id="wdS">Lưu</button>',
        onMount: function () {
          document.getElementById('wdC').onclick = LifeOS.ui.closeModal;
          document.getElementById('wdS').onclick = function () {
            var item = document.getElementById('wd_i').value.trim();
            if (!item) return;
            LifeOS.core.store.mutate(function (st) {
              st.appearance.wardrobe.push({ id: u.uuid('wd'), item: item, category: document.getElementById('wd_c').value, fitNote: document.getElementById('wd_f').value.trim(), occasion: 'Daily', status: document.getElementById('wd_s').value, price: Number(document.getElementById('wd_p').value) || 0 });
            });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    document.getElementById('btnAddHair').onclick = function () {
      LifeOS.ui.openModal({
        title: 'Ghi chú Tóc / Ngoại hình', icon: 'eye', size: 'sm',
        body: '<div class="stack-md"><div class="form-group"><label class="form-label">Loại</label><select class="select" id="hc_t"><option>Cắt tóc</option><option>Độ sáng da</option><option>Khuôn mặt cân đối</option></select></div>' +
          '<div class="form-group"><label class="form-label">Nội dung *</label><textarea class="textarea" id="hc_n"></textarea></div></div>',
        footer: '<button class="btn" id="hcC">Hủy</button><button class="btn btn-primary" id="hcS">Lưu</button>',
        onMount: function () {
          document.getElementById('hcC').onclick = LifeOS.ui.closeModal;
          document.getElementById('hcS').onclick = function () {
            var n = document.getElementById('hc_n').value.trim();
            if (!n) return;
            LifeOS.core.store.mutate(function (st) { st.appearance.hairAndCheckins.push({ id: u.uuid('hc'), date: today, type: document.getElementById('hc_t').value, notes: n, photoRef: '' }); });
            LifeOS.ui.closeModal();
            LifeOS.core.router.refresh();
          };
        }
      });
    };

    container.querySelectorAll('[data-del-prod]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-prod'); LifeOS.core.store.mutate(function (st) { st.appearance.products = st.appearance.products.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-wd]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-wd'); LifeOS.core.store.mutate(function (st) { st.appearance.wardrobe = st.appearance.wardrobe.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
    container.querySelectorAll('[data-del-hair]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-del-hair'); LifeOS.core.store.mutate(function (st) { st.appearance.hairAndCheckins = st.appearance.hairAndCheckins.filter(function (x) { return x.id !== id; }); }); LifeOS.core.router.refresh(); };
    });
  }

  LifeOS.modules.m07 = { render: render, afterRender: afterRender };
})(window.LifeOS);
