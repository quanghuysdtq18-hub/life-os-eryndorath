/* ==========================================================================
   LIFE OS × ARCH-15 — Utility Engine
   VND Formatting, UTC+7 Dates, XSS Escaping, Brier Math, Downloads
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  var TZ_OFFSET_MIN = 7 * 60; // Asia/Ho_Chi_Minh (UTC+7)

  function esc(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uuid(prefix) {
    var rand = '';
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      var arr = new Uint32Array(2);
      crypto.getRandomValues(arr);
      rand = arr[0].toString(36) + arr[1].toString(36);
    } else {
      rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    }
    return (prefix ? prefix + '_' : '') + rand.slice(0, 14);
  }

  function nowUTC7DateObj(dateInput) {
    var d = dateInput ? new Date(dateInput) : new Date();
    var utcMs = d.getTime() + d.getTimezoneOffset() * 60000;
    return new Date(utcMs + TZ_OFFSET_MIN * 60000);
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + Math.floor(n);
  }

  function todayStr() {
    var d = nowUTC7DateObj();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function currentMonthStr() {
    return todayStr().slice(0, 7);
  }

  function currentTimeStr() {
    var d = nowUTC7DateObj();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function currentTimeMinutes() {
    var d = nowUTC7DateObj();
    return d.getHours() * 60 + d.getMinutes();
  }

  function parseDateYMD(ymd) {
    if (!ymd || typeof ymd !== 'string') return null;
    var parts = ymd.slice(0, 10).split('-');
    if (parts.length !== 3) return null;
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10) - 1;
    var day = parseInt(parts[2], 10);
    return new Date(Date.UTC(y, m, day));
  }

  function formatDateYMD(dateObj) {
    return dateObj.getUTCFullYear() + '-' + pad2(dateObj.getUTCMonth() + 1) + '-' + pad2(dateObj.getUTCDate());
  }

  function addDays(ymd, delta) {
    var d = parseDateYMD(ymd || todayStr());
    if (!d) return todayStr();
    d.setUTCDate(d.getUTCDate() + delta);
    return formatDateYMD(d);
  }

  function diffDays(fromYMD, toYMD) {
    var a = parseDateYMD(fromYMD);
    var b = parseDateYMD(toYMD);
    if (!a || !b) return 0;
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function formatDateVN(ymd) {
    if (!ymd) return '—';
    var p = ymd.slice(0, 10).split('-');
    if (p.length !== 3) return esc(ymd);
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function formatDateShort(ymd) {
    if (!ymd) return '—';
    var p = ymd.slice(0, 10).split('-');
    if (p.length !== 3) return esc(ymd);
    return p[2] + '/' + p[1];
  }

  function getDayOfWeekLabel(ymd) {
    var d = parseDateYMD(ymd || todayStr());
    if (!d) return '';
    var labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return labels[d.getUTCDay()];
  }

  function getDayNumber(startDate, targetDate) {
    var start = startDate || LifeOS.officialDay1 || '2026-12-29';
    var target = targetDate || todayStr();
    var diff = diffDays(start, target);
    if (diff < 0) {
      return { day: diff, label: 'T' + diff + ' ngày', isPreLaunch: true };
    }
    return { day: diff + 1, label: 'Day ' + (diff + 1), isPreLaunch: false };
  }

  function getLastNDates(n, endDate) {
    var end = endDate || todayStr();
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      out.push(addDays(end, -i));
    }
    return out;
  }

  function formatVND(amount, showSymbol) {
    var num = Number(amount) || 0;
    var formatted = Math.round(num).toLocaleString('vi-VN');
    return showSymbol === false ? formatted : formatted + '₫';
  }

  function formatVNDCompact(amount) {
    var n = Number(amount) || 0;
    var abs = Math.abs(n);
    var sign = n < 0 ? '-' : '';
    if (abs >= 1000000) return sign + (abs / 1000000).toFixed(abs % 1000000 === 0 ? 0 : 1) + 'tr';
    if (abs >= 1000) return sign + Math.round(abs / 1000) + 'k';
    return sign + Math.round(abs) + '₫';
  }

  function formatMinutes(mins) {
    var m = Math.max(0, Math.round(Number(mins) || 0));
    var h = Math.floor(m / 60);
    var r = m % 60;
    if (h === 0) return r + 'p';
    if (r === 0) return h + 'h';
    return h + 'h' + pad2(r) + 'p';
  }

  function formatTimerSec(totalSec) {
    var s = Math.max(0, Math.floor(Number(totalSec) || 0));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    if (h > 0) return pad2(h) + ':' + pad2(m) + ':' + pad2(sec);
    return pad2(m) + ':' + pad2(sec);
  }

  function timeToMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string' || hhmm.indexOf(':') === -1) return null;
    var p = hhmm.split(':');
    var h = parseInt(p[0], 10);
    var m = parseInt(p[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    return h * 60 + m;
  }

  function calcSleepDuration(sleepStart, sleepEnd) {
    var s = timeToMinutes(sleepStart);
    var e = timeToMinutes(sleepEnd);
    if (s === null || e === null) return 0;
    var diff = e - s;
    if (diff <= 0) diff += 1440;
    return Math.round((diff / 60) * 100) / 100;
  }

  // Late sleep check: > 23:30 or 00:00–05:59
  function isSleepLate(sleepStart) {
    var m = timeToMinutes(sleepStart);
    if (m === null) return false;
    return m > 23 * 60 + 30 || m < 6 * 60;
  }

  // Normalize sleep start for trending charts (18:00..23:59 -> -6..0, 00:00..06:00 -> 0..6 relative to midnight)
  function sleepStartToPlotHour(sleepStart) {
    var m = timeToMinutes(sleepStart);
    if (m === null) return null;
    var h = m / 60;
    return h >= 12 ? h - 24 : h; // e.g., 22:30 -> -1.5, 02:00 -> +2.0
  }

  function calcBrierScore(probabilityPct, outcome) {
    var p = Math.max(0, Math.min(100, Number(probabilityPct) || 0)) / 100;
    var o = outcome === 1 || outcome === true ? 1 : 0;
    return Math.round(Math.pow(p - o, 2) * 10000) / 10000;
  }

  function calcAvgBrier(calibrations) {
    var closed = (calibrations || []).filter(function (c) {
      return c.outcome === 0 || c.outcome === 1;
    });
    if (!closed.length) return null;
    var sum = closed.reduce(function (acc, c) {
      return acc + (typeof c.brierScore === 'number' ? c.brierScore : calcBrierScore(c.probabilityPct, c.outcome));
    }, 0);
    return Math.round((sum / closed.length) * 10000) / 10000;
  }

  function calcBMI(weightKg, heightCm) {
    var w = Number(weightKg) || 0;
    var h = (Number(heightCm) || 0) / 100;
    if (w <= 0 || h <= 0) return 0;
    return Math.round((w / (h * h)) * 10) / 10;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function sum(arr) {
    return (arr || []).reduce(function (a, b) { return a + (Number(b) || 0); }, 0);
  }

  function avg(arr) {
    if (!arr || !arr.length) return 0;
    return sum(arr) / arr.length;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  function toCSV(headers, rows) {
    function cell(v) {
      var s = v === null || v === undefined ? '' : String(v);
      return '"' + s.replace(/"/g, '""') + '"';
    }
    var lines = [headers.map(cell).join(',')];
    rows.forEach(function (r) { lines.push(r.map(cell).join(',')); });
    return '\uFEFF' + lines.join('\r\n');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function debounce(fn, delay) {
    var t = null;
    return function () {
      var ctx = this;
      var args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, delay || 180);
    };
  }

  var EPISTEMIC_META = {
    verified:      { label: '[Xác minh]',     short: 'Xác minh' },
    estimated:     { label: '[Ước lượng]',    short: 'Ước lượng' },
    hypothesis:    { label: '[Giả thuyết]',   short: 'Giả thuyết' },
    missing_data:  { label: '[Thiếu dữ liệu]',short: 'Thiếu dữ liệu' },
    contradiction: { label: '[Mâu thuẫn]',    short: 'Mâu thuẫn' }
  };

  function epistemicBadge(key) {
    var k = EPISTEMIC_META[key] ? key : 'estimated';
    return '<span class="badge badge-epistemic" data-ep="' + k + '">' + esc(EPISTEMIC_META[k].label) + '</span>';
  }

  function clusterBadge(cluster) {
    if (!cluster) return '';
    return '<span class="badge-cluster">' + esc(cluster) + '</span>';
  }

  function isValidUrl(url) {
    if (!url) return false;
    return /^https?:\/\//i.test(String(url).trim());
  }

  LifeOS.core.utils = {
    esc: esc,
    uuid: uuid,
    todayStr: todayStr,
    currentMonthStr: currentMonthStr,
    currentTimeStr: currentTimeStr,
    currentTimeMinutes: currentTimeMinutes,
    addDays: addDays,
    diffDays: diffDays,
    formatDateVN: formatDateVN,
    formatDateShort: formatDateShort,
    getDayOfWeekLabel: getDayOfWeekLabel,
    getDayNumber: getDayNumber,
    getLastNDates: getLastNDates,
    formatVND: formatVND,
    formatVNDCompact: formatVNDCompact,
    formatMinutes: formatMinutes,
    formatTimerSec: formatTimerSec,
    timeToMinutes: timeToMinutes,
    calcSleepDuration: calcSleepDuration,
    isSleepLate: isSleepLate,
    sleepStartToPlotHour: sleepStartToPlotHour,
    calcBrierScore: calcBrierScore,
    calcAvgBrier: calcAvgBrier,
    calcBMI: calcBMI,
    clamp: clamp,
    sum: sum,
    avg: avg,
    deepClone: deepClone,
    downloadFile: downloadFile,
    toCSV: toCSV,
    copyText: copyText,
    debounce: debounce,
    EPISTEMIC_META: EPISTEMIC_META,
    epistemicBadge: epistemicBadge,
    clusterBadge: clusterBadge,
    isValidUrl: isValidUrl,
    pad2: pad2
  };
})(window.LifeOS);
