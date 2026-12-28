/* ==========================================================================
   LIFE OS × ARCH-15 — Lightweight Responsive SVG Chart Engine
   Zero external libraries | Crisp viewBox | Interactive Hover Tooltips
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  var tooltipEl = null;

  function ensureTooltip() {
    if (tooltipEl && document.body.contains(tooltipEl)) return tooltipEl;
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'chart-tooltip';
    document.body.appendChild(tooltipEl);
    return tooltipEl;
  }

  function showTip(evt, html) {
    var el = ensureTooltip();
    el.innerHTML = html;
    el.style.display = 'block';
    var x = evt.clientX + 12;
    var y = evt.clientY - 34;
    if (x + 190 > window.innerWidth) x = evt.clientX - 180;
    if (y < 8) y = evt.clientY + 14;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  }

  function hideTip() {
    if (tooltipEl) tooltipEl.style.display = 'none';
  }

  function bindChartTooltips(rootEl) {
    if (!rootEl) return;
    var nodes = rootEl.querySelectorAll('[data-chart-tip]');
    nodes.forEach(function (node) {
      node.addEventListener('mouseenter', function (e) { showTip(e, node.getAttribute('data-chart-tip')); });
      node.addEventListener('mousemove', function (e) { showTip(e, node.getAttribute('data-chart-tip')); });
      node.addEventListener('mouseleave', hideTip);
    });
  }

  function emptyChart(msg, height) {
    var u = LifeOS.core.utils;
    var h = height || 160;
    return '<div class="empty-state" style="min-height:' + h + 'px;padding:20px 12px;">' +
      '<div class="empty-state-icon">' + LifeOS.core.icons.svg('barChart', 18) + '</div>' +
      '<div class="empty-state-desc">' + u.esc(msg || 'Chưa có dữ liệu thực để vẽ biểu đồ.') + '</div></div>';
  }

  // 1. Line Chart
  function renderLineChart(container, config) {
    if (!container) return;
    var u = LifeOS.core.utils;
    var labels = config.labels || [];
    var series = (config.series || []).filter(function (s) { return s.data && s.data.length; });
    var hasData = series.some(function (s) { return s.data.some(function (v) { return v !== null && v !== undefined && !isNaN(v); }); });
    if (!labels.length || !hasData) {
      container.innerHTML = emptyChart(config.emptyMessage, config.height || 190);
      return;
    }

    var w = 560, h = config.height || 200;
    var pad = { top: 18, right: 16, bottom: 28, left: 46 };
    var pw = w - pad.left - pad.right;
    var ph = h - pad.top - pad.bottom;

    var allVals = [];
    series.forEach(function (s) {
      s.data.forEach(function (v) { if (v !== null && v !== undefined && !isNaN(v)) allVals.push(Number(v)); });
    });
    if (typeof config.targetLine === 'number') allVals.push(config.targetLine);
    var minY = config.minY !== undefined ? config.minY : Math.min.apply(null, allVals);
    var maxY = config.maxY !== undefined ? config.maxY : Math.max.apply(null, allVals);
    if (minY === maxY) { minY -= 1; maxY += 1; }
    var span = maxY - minY;
    var fmt = config.formatValue || function (v) { return String(Math.round(v * 10) / 10); };

    function xAt(i) { return pad.left + (labels.length === 1 ? pw / 2 : (i / (labels.length - 1)) * pw); }
    function yAt(v) { return pad.top + ph - ((v - minY) / span) * ph; }

    var svg = '<svg class="chart-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + u.esc(config.title || 'Biểu đồ đường') + '">';
    // Grid lines
    for (var g = 0; g <= 4; g++) {
      var gv = minY + (span * g / 4);
      var gy = yAt(gv);
      svg += '<line x1="' + pad.left + '" y1="' + gy + '" x2="' + (w - pad.right) + '" y2="' + gy + '" stroke="rgba(148,163,184,0.14)" stroke-width="1"/>';
      svg += '<text x="' + (pad.left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" fill="#64748B" font-size="10.5" font-family="JetBrains Mono, monospace">' + u.esc(fmt(gv)) + '</text>';
    }

    // Optional target line
    if (typeof config.targetLine === 'number') {
      var ty = yAt(config.targetLine);
      svg += '<line x1="' + pad.left + '" y1="' + ty + '" x2="' + (w - pad.right) + '" y2="' + ty + '" stroke="#F59E0B" stroke-width="1.2" stroke-dasharray="4 4"/>';
      if (config.targetLabel) {
        svg += '<text x="' + (w - pad.right) + '" y="' + (ty - 4) + '" text-anchor="end" fill="#F59E0B" font-size="10" font-family="JetBrains Mono, monospace">' + u.esc(config.targetLabel) + '</text>';
      }
    }

    // X Labels
    var step = Math.max(1, Math.ceil(labels.length / 7));
    labels.forEach(function (lbl, i) {
      if (i % step === 0 || i === labels.length - 1) {
        svg += '<text x="' + xAt(i) + '" y="' + (h - 8) + '" text-anchor="middle" fill="#64748B" font-size="10.5" font-family="JetBrains Mono, monospace">' + u.esc(lbl) + '</text>';
      }
    });

    // Series paths & dots
    series.forEach(function (s) {
      var color = s.color || '#3B82F6';
      var pts = [];
      s.data.forEach(function (v, i) {
        if (v !== null && v !== undefined && !isNaN(v)) {
          pts.push({ x: xAt(i), y: yAt(Number(v)), v: Number(v), lbl: labels[i] });
        }
      });
      if (pts.length > 1) {
        var d = pts.map(function (p, idx) { return (idx === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
        svg += '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
      }
      pts.forEach(function (p) {
        var tip = u.esc(s.name + ' · ' + p.lbl + ': ' + fmt(p.v));
        svg += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.8" fill="' + color + '" stroke="#090B10" stroke-width="1.5" style="cursor:pointer" data-chart-tip="' + tip + '"/>';
      });
    });

    svg += '</svg>';
    if (series.length > 1) {
      svg += '<div class="chart-legend">' + series.map(function (s) {
        return '<span class="chart-legend-item"><span class="chart-legend-dot" style="background:' + (s.color || '#3B82F6') + '"></span>' + u.esc(s.name) + '</span>';
      }).join('') + '</div>';
    }
    container.innerHTML = svg;
    bindChartTooltips(container);
  }

  // 2. Area Chart
  function renderAreaChart(container, config) {
    if (!container) return;
    var u = LifeOS.core.utils;
    var labels = config.labels || [];
    var data = config.data || [];
    var valid = data.some(function (v) { return v !== null && v !== undefined && !isNaN(v); });
    if (!labels.length || !valid) {
      container.innerHTML = emptyChart(config.emptyMessage, config.height || 190);
      return;
    }

    var w = 560, h = config.height || 200;
    var pad = { top: 18, right: 16, bottom: 28, left: 48 };
    var pw = w - pad.left - pad.right;
    var ph = h - pad.top - pad.bottom;
    var color = config.color || '#06B6D4';
    var gradId = 'grad_' + u.uuid('a');
    var nums = data.map(function (v) { return Number(v) || 0; });
    var minY = config.minY !== undefined ? config.minY : 0;
    var maxY = config.maxY !== undefined ? config.maxY : Math.max.apply(null, nums.concat([1]));
    if (maxY <= minY) maxY = minY + 1;
    var span = maxY - minY;
    var fmt = config.formatValue || function (v) { return String(Math.round(v)); };

    function xAt(i) { return pad.left + (labels.length === 1 ? pw / 2 : (i / (labels.length - 1)) * pw); }
    function yAt(v) { return pad.top + ph - ((v - minY) / span) * ph; }

    var svg = '<svg class="chart-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + u.esc(config.title || 'Biểu đồ miền') + '">';
    svg += '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + color + '" stop-opacity="0.32"/><stop offset="100%" stop-color="' + color + '" stop-opacity="0.02"/></linearGradient></defs>';

    for (var g = 0; g <= 4; g++) {
      var gv = minY + (span * g / 4);
      var gy = yAt(gv);
      svg += '<line x1="' + pad.left + '" y1="' + gy + '" x2="' + (w - pad.right) + '" y2="' + gy + '" stroke="rgba(148,163,184,0.14)"/>';
      svg += '<text x="' + (pad.left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" fill="#64748B" font-size="10.5" font-family="JetBrains Mono, monospace">' + u.esc(fmt(gv)) + '</text>';
    }

    var pts = nums.map(function (v, i) { return { x: xAt(i), y: yAt(v), v: v, lbl: labels[i] }; });
    var lineD = pts.map(function (p, i) { return (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    var areaD = lineD + ' L' + pts[pts.length - 1].x.toFixed(1) + ' ' + (pad.top + ph) + ' L' + pts[0].x.toFixed(1) + ' ' + (pad.top + ph) + ' Z';
    svg += '<path d="' + areaD + '" fill="url(#' + gradId + ')"/>';
    svg += '<path d="' + lineD + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round"/>';

    var step = Math.max(1, Math.ceil(labels.length / 7));
    pts.forEach(function (p, i) {
      if (i % step === 0 || i === pts.length - 1) {
        svg += '<text x="' + p.x.toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" fill="#64748B" font-size="10.5" font-family="JetBrains Mono, monospace">' + u.esc(p.lbl) + '</text>';
      }
      var tip = u.esc((config.name || 'Giá trị') + ' · ' + p.lbl + ': ' + fmt(p.v));
      svg += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.6" fill="' + color + '" stroke="#090B10" stroke-width="1.5" style="cursor:pointer" data-chart-tip="' + tip + '"/>';
    });

    svg += '</svg>';
    container.innerHTML = svg;
    bindChartTooltips(container);
  }

  // 3. Bar Chart (Supports single or grouped series)
  function renderBarChart(container, config) {
    if (!container) return;
    var u = LifeOS.core.utils;
    var labels = config.labels || [];
    var series = config.series || (config.data ? [{ name: config.name || 'Giá trị', color: config.color || '#3B82F6', data: config.data }] : []);
    var hasAny = series.some(function (s) { return (s.data || []).some(function (v) { return Number(v) > 0; }); });
    if (!labels.length || !hasAny) {
      container.innerHTML = emptyChart(config.emptyMessage, config.height || 190);
      return;
    }

    var w = 560, h = config.height || 200;
    var pad = { top: 18, right: 16, bottom: 28, left: 48 };
    var pw = w - pad.left - pad.right;
    var ph = h - pad.top - pad.bottom;

    var maxV = 0;
    series.forEach(function (s) {
      s.data.forEach(function (v) { if (Number(v) > maxV) maxV = Number(v); });
    });
    if (typeof config.targetLine === 'number' && config.targetLine > maxV) maxV = config.targetLine;
    maxV = config.maxY || Math.max(maxV * 1.15, 1);
    var fmt = config.formatValue || function (v) { return String(Math.round(v)); };

    var svg = '<svg class="chart-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + u.esc(config.title || 'Biểu đồ cột') + '">';
    for (var g = 0; g <= 4; g++) {
      var gv = (maxV * g / 4);
      var gy = pad.top + ph - (gv / maxV) * ph;
      svg += '<line x1="' + pad.left + '" y1="' + gy + '" x2="' + (w - pad.right) + '" y2="' + gy + '" stroke="rgba(148,163,184,0.14)"/>';
      svg += '<text x="' + (pad.left - 8) + '" y="' + (gy + 4) + '" text-anchor="end" fill="#64748B" font-size="10.5" font-family="JetBrains Mono, monospace">' + u.esc(fmt(gv)) + '</text>';
    }

    var groupW = pw / labels.length;
    var barAreaW = Math.min(groupW * 0.72, 48 * series.length);
    var barW = Math.max(4, barAreaW / series.length - (series.length > 1 ? 2 : 0));

    labels.forEach(function (lbl, i) {
      var gx = pad.left + i * groupW + (groupW - barAreaW) / 2;
      series.forEach(function (s, si) {
        var val = Math.max(0, Number(s.data[i]) || 0);
        var bh = (val / maxV) * ph;
        var bx = gx + si * (barW + (series.length > 1 ? 2 : 0));
        var by = pad.top + ph - bh;
        var color = typeof s.colorFn === 'function' ? s.colorFn(val, i) : (s.color || '#3B82F6');
        var tip = u.esc(s.name + ' · ' + lbl + ': ' + fmt(val));
        svg += '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(bh, 0).toFixed(1) + '" rx="3" fill="' + color + '" style="cursor:pointer" data-chart-tip="' + tip + '"/>';
      });
      var step = Math.max(1, Math.ceil(labels.length / 8));
      if (i % step === 0 || i === labels.length - 1) {
        svg += '<text x="' + (pad.left + i * groupW + groupW / 2).toFixed(1) + '" y="' + (h - 8) + '" text-anchor="middle" fill="#64748B" font-size="10.5" font-family="JetBrains Mono, monospace">' + u.esc(lbl) + '</text>';
      }
    });

    if (typeof config.targetLine === 'number') {
      var ty = pad.top + ph - (config.targetLine / maxV) * ph;
      svg += '<line x1="' + pad.left + '" y1="' + ty + '" x2="' + (w - pad.right) + '" y2="' + ty + '" stroke="#EF4444" stroke-width="1.2" stroke-dasharray="4 4"/>';
      if (config.targetLabel) {
        svg += '<text x="' + (w - pad.right) + '" y="' + (ty - 4) + '" text-anchor="end" fill="#EF4444" font-size="10" font-family="JetBrains Mono, monospace">' + u.esc(config.targetLabel) + '</text>';
      }
    }

    svg += '</svg>';
    if (series.length > 1) {
      svg += '<div class="chart-legend">' + series.map(function (s) {
        return '<span class="chart-legend-item"><span class="chart-legend-dot" style="background:' + (s.color || '#3B82F6') + '"></span>' + u.esc(s.name) + '</span>';
      }).join('') + '</div>';
    }
    container.innerHTML = svg;
    bindChartTooltips(container);
  }

  // 4. Donut Chart
  function renderDonutChart(container, config) {
    if (!container) return;
    var u = LifeOS.core.utils;
    var items = (config.items || []).filter(function (it) { return (Number(it.value) || 0) > 0; });
    var total = u.sum(items.map(function (it) { return it.value; }));
    if (!items.length || total <= 0) {
      container.innerHTML = emptyChart(config.emptyMessage, config.height || 170);
      return;
    }

    var size = config.size || 168;
    var stroke = config.strokeWidth || 22;
    var r = (size - stroke) / 2;
    var cx = size / 2, cy = size / 2;
    var circ = 2 * Math.PI * r;
    var offset = 0;
    var fmt = config.formatValue || function (v) { return String(v); };

    var svg = '<div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center;">';
    svg += '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + u.esc(config.title || 'Biểu đồ tròn') + '">';
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="' + stroke + '"/>';

    items.forEach(function (it) {
      var val = Number(it.value) || 0;
      var frac = val / total;
      var len = frac * circ;
      var tip = u.esc(it.label + ': ' + fmt(val) + ' (' + Math.round(frac * 100) + '%)');
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + (it.color || '#3B82F6') + '" stroke-width="' + stroke + '" ' +
        'stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" ' +
        'transform="rotate(-90 ' + cx + ' ' + cy + ')" style="cursor:pointer" data-chart-tip="' + tip + '"/>';
      offset += len;
    });

    svg += '<text x="' + cx + '" y="' + (cy - 3) + '" text-anchor="middle" fill="var(--text-primary)" font-size="14" font-weight="700" font-family="JetBrains Mono, monospace">' + u.esc(config.centerValue || fmt(total)) + '</text>';
    svg += '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" fill="#64748B" font-size="10">' + u.esc(config.centerLabel || 'Tổng') + '</text>';
    svg += '</svg>';

    svg += '<div style="display:flex;flex-direction:column;gap:6px;min-width:140px;flex:1;max-width:240px;">';
    items.forEach(function (it) {
      var pct = Math.round(((Number(it.value) || 0) / total) * 100);
      svg += '<div class="row-between" style="font-size:12px;">' +
        '<span class="row" style="gap:6px;min-width:0;"><span class="chart-legend-dot" style="background:' + (it.color || '#3B82F6') + '"></span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + u.esc(it.label) + '</span></span>' +
        '<span class="tabular text-secondary">' + pct + '%</span></div>';
    });
    svg += '</div></div>';

    container.innerHTML = svg;
    bindChartTooltips(container);
  }

  // 5. 90-Day Calendar Heatmap (GitHub-style)
  function renderCalendarHeatmap(container, config) {
    if (!container) return;
    var u = LifeOS.core.utils;
    var days = config.days || 90;
    var valuesMap = config.valuesMap || {};
    var dates = u.getLastNDates(days, config.endDate || u.todayStr());
    var maxVal = config.maxValue || 1;
    Object.keys(valuesMap).forEach(function (k) {
      if (valuesMap[k] > maxVal) maxVal = valuesMap[k];
    });

    var cell = 13, gap = 3, cols = Math.ceil(dates.length / 7);
    var w = cols * (cell + gap) + 12;
    var h = 7 * (cell + gap) + 22;

    function colorFor(val) {
      if (!val || val <= 0) return 'rgba(148,163,184,0.12)';
      var ratio = val / maxVal;
      if (ratio < 0.34) return 'rgba(16,185,129,0.32)';
      if (ratio < 0.67) return 'rgba(16,185,129,0.62)';
      return '#10B981';
    }

    var svg = '<div style="overflow-x:auto;"><svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Heatmap 90 ngày">';
    dates.forEach(function (d, i) {
      var col = Math.floor(i / 7);
      var row = i % 7;
      var x = col * (cell + gap) + 4;
      var y = row * (cell + gap) + 4;
      var val = Number(valuesMap[d]) || 0;
      var tip = u.esc(u.formatDateVN(d) + ': ' + (config.formatTip ? config.formatTip(val) : (val + ' mục')));
      svg += '<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" rx="2.5" fill="' + colorFor(val) + '" style="cursor:pointer" data-chart-tip="' + tip + '"/>';
    });
    svg += '<text x="4" y="' + (h - 3) + '" fill="#64748B" font-size="10" font-family="JetBrains Mono, monospace">' + u.esc(u.formatDateShort(dates[0])) + ' → ' + u.esc(u.formatDateShort(dates[dates.length - 1])) + '</text>';
    svg += '</svg></div>';
    svg += '<div class="row" style="gap:6px;margin-top:6px;font-size:11px;color:var(--text-muted);">' +
      '<span>Ít</span>' +
      '<span style="width:10px;height:10px;border-radius:2px;background:rgba(148,163,184,0.12);display:inline-block;"></span>' +
      '<span style="width:10px;height:10px;border-radius:2px;background:rgba(16,185,129,0.32);display:inline-block;"></span>' +
      '<span style="width:10px;height:10px;border-radius:2px;background:rgba(16,185,129,0.62);display:inline-block;"></span>' +
      '<span style="width:10px;height:10px;border-radius:2px;background:#10B981;display:inline-block;"></span>' +
      '<span>Nhiều</span></div>';
    container.innerHTML = svg;
    bindChartTooltips(container);
  }

  // 6. Progress Ring
  function renderProgressRing(containerOrNull, percent, options) {
    var opts = options || {};
    var p = Math.max(0, Math.min(100, Number(percent) || 0));
    var size = opts.size || 72;
    var stroke = opts.stroke || 6;
    var r = (size - stroke) / 2;
    var circ = 2 * Math.PI * r;
    var dash = (p / 100) * circ;
    var color = opts.color || (p >= 80 ? '#10B981' : (p >= 40 ? '#3B82F6' : '#F59E0B'));
    var label = opts.label !== undefined ? opts.label : (Math.round(p) + '%');

    var html = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-label="' + Math.round(p) + '%">' +
      '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + (size / 2) + '" cy="' + (size / 2) + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" ' +
      'stroke-linecap="round" stroke-dasharray="' + dash.toFixed(2) + ' ' + circ.toFixed(2) + '" transform="rotate(-90 ' + (size / 2) + ' ' + (size / 2) + ')"/>' +
      '<text x="' + (size / 2) + '" y="' + (size / 2 + 4) + '" text-anchor="middle" fill="var(--text-primary)" font-size="' + (opts.fontSize || 14) + '" font-weight="700" font-family="JetBrains Mono, monospace">' + LifeOS.core.utils.esc(label) + '</text>' +
      '</svg>';

    if (containerOrNull) {
      containerOrNull.innerHTML = html;
    }
    return html;
  }

  LifeOS.core.charts = {
    renderLineChart: renderLineChart,
    renderAreaChart: renderAreaChart,
    renderBarChart: renderBarChart,
    renderDonutChart: renderDonutChart,
    renderCalendarHeatmap: renderCalendarHeatmap,
    renderProgressRing: renderProgressRing
  };
})(window.LifeOS);
