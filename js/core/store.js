/* ==========================================================================
   LIFE OS × ARCH-15 — Central Store & Auto-Cascade Hooks (v4.0)
   All reads/writes flow exclusively through LifeOS.core.store
   ========================================================================== */
(function (LifeOS) {
  'use strict';

  var STORAGE_KEY = 'LIFE_OS_V4_STATE';
  var REAL_BACKUP_KEY = 'LIFE_OS_V4_REAL_BACKUP';
  var PRE_IMPORT_KEY = 'LIFE_OS_V4_PRE_IMPORT_SNAPSHOT';
  var LEITNER_DAYS = [1, 3, 7, 14, 30];

  var listeners = [];

  function u() { return LifeOS.core.utils; }

  function ensureSchema(raw) {
    var base = LifeOS.core.blueprint.createBlueprintState();
    if (!raw || typeof raw !== 'object') return base;

    function mergeObject(target, src) {
      Object.keys(src || {}).forEach(function (k) {
        if (src[k] !== undefined && src[k] !== null) {
          if (typeof target[k] === 'object' && target[k] !== null && !Array.isArray(target[k]) && typeof src[k] === 'object' && !Array.isArray(src[k])) {
            mergeObject(target[k], src[k]);
          } else {
            target[k] = src[k];
          }
        }
      });
      return target;
    }

    var merged = mergeObject(base, raw);
    merged.schemaVersion = '4.0.0';
    if (!Array.isArray(merged.settings.enabledModules) || merged.settings.enabledModules.length === 0) {
      merged.settings.enabledModules = LifeOS.core.blueprint.ALL_MODULE_IDS.slice();
    }
    if (merged.settings.enabledModules.indexOf('m20') === -1) {
      merged.settings.enabledModules.push('m20'); // Keep settings reachable
    }
    recomputeAllStreaks(merged);
    recomputeAllGoalRollups(merged);
    return merged;
  }

  function load() {
    try {
      var text = localStorage.getItem(STORAGE_KEY);
      if (!text) {
        LifeOS.state = LifeOS.core.blueprint.createBlueprintState();
        persist(LifeOS.state, true);
        return LifeOS.state;
      }
      var parsed = JSON.parse(text);
      LifeOS.state = ensureSchema(parsed);
      return LifeOS.state;
    } catch (err) {
      console.error('[LifeOS.store] Load error:', err);
      LifeOS.state = LifeOS.core.blueprint.createBlueprintState();
      return LifeOS.state;
    }
  }

  function persist(stateObj, silent) {
    var s = stateObj || LifeOS.state;
    s.lastUpdated = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (err) {
      var msg = (err && err.name === 'QuotaExceededError')
        ? 'Bộ nhớ trình duyệt đã đầy (QuotaExceededError). Hãy xuất JSON backup và dọn bớt dữ liệu.'
        : 'Không thể lưu dữ liệu vào localStorage: ' + (err.message || err);
      console.error('[LifeOS.store] Save error:', err);
      if (LifeOS.ui && LifeOS.ui.toast) {
        LifeOS.ui.toast('Lỗi lưu trữ cục bộ', msg, 'danger');
      }
      return false;
    }
    if (!silent) {
      emit('change', s);
    }
    return true;
  }

  function getState() {
    if (!LifeOS.state) load();
    return LifeOS.state;
  }

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (item) { return item !== fn; });
    };
  }

  function emit(eventName, payload) {
    listeners.forEach(function (fn) {
      try { fn(eventName, payload); } catch (e) { console.error('[LifeOS.store] listener error:', e); }
    });
  }

  function mutate(mutatorFn, options) {
    var s = getState();
    var res = mutatorFn(s);
    if (options && options.recomputeStreaks) recomputeAllStreaks(s);
    if (options && options.recomputeGoals) recomputeAllGoalRollups(s);
    persist(s, options && options.silent);
    return res;
  }

  // Upsert helper by date inside an array
  function upsertByDate(arr, date, item) {
    var idx = arr.findIndex(function (x) { return x.date === date; });
    if (idx >= 0) {
      arr[idx] = Object.assign({}, arr[idx], item, { id: arr[idx].id || item.id });
      return arr[idx];
    }
    arr.push(item);
    return item;
  }

  // HOOK 1: Task -> Milestone -> Goal Rollup
  function recomputeAllGoalRollups(stateObj) {
    var s = stateObj || getState();
    var tasks = s.tasks || [];
    var milestones = s.milestones || [];
    var goals = s.goals || [];

    milestones.forEach(function (ms) {
      var msTasks = tasks.filter(function (t) { return t.milestoneId === ms.id; });
      if (msTasks.length > 0) {
        var done = msTasks.filter(function (t) { return t.status === 'completed'; }).length;
        ms.progress = Math.round((done / msTasks.length) * 100);
        if (ms.progress === 100) ms.status = 'completed';
        else if (ms.progress > 0 && ms.status === 'pending') ms.status = 'in_progress';
      } else if (ms.status === 'completed') {
        ms.progress = 100;
      }
    });

    goals.forEach(function (g) {
      var gMilestones = milestones.filter(function (m) { return m.goalId === g.id; });
      var gTasks = tasks.filter(function (t) { return t.goalId === g.id; });
      if (gMilestones.length > 0) {
        var sumMs = gMilestones.reduce(function (acc, m) {
          return acc + (m.status === 'completed' ? 100 : (Number(m.progress) || 0));
        }, 0);
        g.progress = Math.round(sumMs / gMilestones.length);
      } else if (gTasks.length > 0) {
        var doneT = gTasks.filter(function (t) { return t.status === 'completed'; }).length;
        g.progress = Math.round((doneT / gTasks.length) * 100);
      }
      if (g.progress === 100) g.status = 'completed';
      else if (g.status === 'completed' && g.progress < 100) g.status = 'active';
    });
  }

  // Habit Streaks Engine
  function recomputeAllStreaks(stateObj) {
    var s = stateObj || getState();
    var today = u().todayStr();
    (s.habits || []).forEach(function (h) {
      var logs = (s.habitLogs || []).filter(function (l) { return l.habitId === h.id && l.status === 'completed'; });
      var doneSet = {};
      logs.forEach(function (l) { doneSet[l.date] = true; });
      var dates = Object.keys(doneSet).sort();

      // Best streak
      var best = 0;
      var run = 0;
      var prev = null;
      dates.forEach(function (d) {
        if (prev && u().diffDays(prev, d) === 1) run += 1;
        else run = 1;
        if (run > best) best = run;
        prev = d;
      });

      // Current streak (counting back from today; if today not logged yet, allow yesterday)
      var current = 0;
      var cursor = doneSet[today] ? today : u().addDays(today, -1);
      while (doneSet[cursor]) {
        current += 1;
        cursor = u().addDays(cursor, -1);
      }

      h.streak = current;
      h.bestStreak = Math.max(h.bestStreak || 0, best);
    });
  }

  function setHabitLog(habitId, date, status) {
    return mutate(function (s) {
      var idx = s.habitLogs.findIndex(function (l) { return l.habitId === habitId && l.date === date; });
      if (!status) {
        if (idx >= 0) s.habitLogs.splice(idx, 1);
      } else if (idx >= 0) {
        s.habitLogs[idx].status = status;
      } else {
        s.habitLogs.push({ id: u().uuid('hb'), habitId: habitId, date: date, status: status });
      }
    }, { recomputeStreaks: true });
  }

  function isPremackUnlocked(date) {
    var s = getState();
    var d = date || u().todayStr();
    var keyHabits = (s.habits || []).filter(function (h) { return h.premackKey; });
    if (!keyHabits.length) return true;
    var keyDone = keyHabits.some(function (h) {
      return (s.habitLogs || []).some(function (l) {
        return l.habitId === h.id && l.date === d && l.status === 'completed';
      });
    });
    if (keyDone) return true;
    var enMins = u().sum((s.english.studySessions || [])
      .filter(function (es) { return es.date === d; })
      .map(function (es) { return es.durationMin; }));
    return enMins >= (s.profile.targets.englishDailyMin || 50);
  }

  // HOOK 2: Focus Timer -> Multi-Module Sync
  function recordFocusCompletion(payload) {
    var today = u().todayStr();
    var mins = Math.max(1, Math.round(payload.durationMin || 0));
    var startT = payload.startTime || u().currentTimeStr();
    var endT = payload.endTime || u().currentTimeStr();
    var unlocked = false;

    mutate(function (s) {
      s.timeLogs.push({
        id: u().uuid('tl'),
        date: today,
        startTime: startT,
        endTime: endT,
        durationMin: mins,
        category: payload.category || 'deep_work',
        linkedModule: payload.linkedModule || 'm15',
        note: payload.label || 'Phiên tập trung'
      });

      if (payload.category === 'english') {
        s.english.studySessions.push({
          id: u().uuid('es'),
          date: today,
          durationMin: mins,
          skill: 'mixed',
          method: 'Focus Timer',
          notes: payload.label || 'Phiên 50p Tiếng Anh'
        });
        var totalEn = u().sum(s.english.studySessions.filter(function (x) { return x.date === today; }).map(function (x) { return x.durationMin; }));
        if (totalEn >= (s.profile.targets.englishDailyMin || 50)) {
          var h6 = s.habits.find(function (h) { return h.premackKey || h.code === 'H6'; });
          if (h6) {
            var idx = s.habitLogs.findIndex(function (l) { return l.habitId === h6.id && l.date === today; });
            if (idx >= 0) s.habitLogs[idx].status = 'completed';
            else s.habitLogs.push({ id: u().uuid('hb'), habitId: h6.id, date: today, status: 'completed' });
            unlocked = true;
          }
        }
      } else if (payload.category === 'fitness') {
        s.fitness.logs.push({
          id: u().uuid('ft'),
          date: today,
          templateId: '',
          durationMin: mins,
          exercisesDone: ['Phiên Focus Timer ' + mins + 'p'],
          walkSun20m: false,
          stretchDone: true,
          weightKg: null,
          heightCm: null,
          feeling: 'Hoàn thành qua Timer'
        });
        var h4 = s.habits.find(function (h) { return h.code === 'H4'; });
        if (h4) {
          var idx4 = s.habitLogs.findIndex(function (l) { return l.habitId === h4.id && l.date === today; });
          if (idx4 >= 0) s.habitLogs[idx4].status = 'completed';
          else s.habitLogs.push({ id: u().uuid('hb'), habitId: h4.id, date: today, status: 'completed' });
        }
      }
    }, { recomputeStreaks: true });

    return { unlockedPremack: unlocked };
  }

  // HOOK 3: Self-Earned Income -> Auto 50/15/15/20 Allocator
  function applyIncomeAllocation(txId) {
    var result = null;
    mutate(function (s) {
      var tx = s.finance.transactions.find(function (t) { return t.id === txId; });
      if (!tx || tx.type !== 'income' || tx.sourceType !== 'self_earned' || tx.allocated) return;
      var rule = s.finance.allocationRule || { emergency: 50, hardware: 15, skills: 15, personal: 20 };
      var emAmt = Math.round(tx.amount * (rule.emergency / 100));
      var hwAmt = Math.round(tx.amount * (rule.hardware / 100));
      var skAmt = Math.round(tx.amount * (rule.skills / 100));
      var psAmt = tx.amount - emAmt - hwAmt - skAmt;

      var emGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'emergency3m' || g.id === 'sg_emergency3m'; });
      var exitGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'exit6m' || g.id === 'sg_exit6m'; });
      var hwGoal = s.finance.savingsGoals.find(function (g) { return g.key === 'hardware' || g.id === 'sg_hardware1'; });

      var targetEm = emGoal;
      if (emGoal && emGoal.currentAmount >= emGoal.targetAmount && exitGoal) {
        targetEm = exitGoal;
      }

      if (targetEm && emAmt > 0) {
        targetEm.currentAmount = (Number(targetEm.currentAmount) || 0) + emAmt;
        targetEm.contributions = targetEm.contributions || [];
        targetEm.contributions.push({
          id: u().uuid('ct'), date: tx.date, amount: emAmt,
          note: 'Auto-split ' + rule.emergency + '% từ "' + (tx.note || tx.category) + '"'
        });
      }
      if (hwGoal && hwAmt > 0) {
        hwGoal.currentAmount = (Number(hwGoal.currentAmount) || 0) + hwAmt;
        hwGoal.contributions = hwGoal.contributions || [];
        hwGoal.contributions.push({
          id: u().uuid('ct'), date: tx.date, amount: hwAmt,
          note: 'Auto-split ' + rule.hardware + '% từ "' + (tx.note || tx.category) + '"'
        });
      }
      tx.allocated = true;
      tx.allocationBreakdown = { emergency: emAmt, hardware: hwAmt, skills: skAmt, personal: psAmt, emergencyTarget: targetEm ? targetEm.name : '' };
      result = tx.allocationBreakdown;
    });
    return result;
  }

  // HOOK 4: TOEIC >= 650 -> Auto Unlock HSK
  function addMockExam(exam) {
    var justUnlocked = false;
    mutate(function (s) {
      var total = Number(exam.totalScore);
      if (isNaN(total) || total === 0) {
        total = (Number(exam.listeningScore) || 0) + (Number(exam.readingScore) || 0);
      }
      var entry = {
        id: u().uuid('mx'),
        date: exam.date || u().todayStr(),
        testName: exam.testName || 'ETS Full Test',
        listeningScore: Number(exam.listeningScore) || 0,
        readingScore: Number(exam.readingScore) || 0,
        totalScore: total,
        weakParts: exam.weakParts || '',
        notes: exam.notes || ''
      };
      s.english.mockExams.push(entry);
      if (total >= (s.profile.targets.toeicTarget || 650) && !s.english.hskUnlocked) {
        s.english.hskUnlocked = true;
        justUnlocked = true;
      }
    });
    return { justUnlocked: justUnlocked };
  }

  // HOOK 5: SRS Leitner 5-Box Algorithm
  function reviewVocabCard(cardId, isCorrect) {
    var updated = null;
    mutate(function (s) {
      var card = s.english.vocabCards.find(function (c) { return c.id === cardId; });
      if (!card) return;
      var curBox = Number(card.box) || 1;
      if (isCorrect) {
        card.box = Math.min(5, curBox + 1);
      } else {
        card.box = 1;
      }
      var days = isCorrect ? LEITNER_DAYS[Math.max(0, card.box - 1)] : 1;
      card.nextReviewDate = u().addDays(u().todayStr(), days);
      card.reviewCount = (Number(card.reviewCount) || 0) + 1;
      card.lastReviewedAt = u().todayStr();
      updated = card;
    });
    return updated;
  }

  // HOOK 6: C04 Brier Score Auto-Math
  function resolveCalibration(calId, outcome) {
    var updated = null;
    mutate(function (s) {
      var c = s.mindset.calibrationsC04.find(function (x) { return x.id === calId; });
      if (!c) return;
      c.outcome = outcome === 1 ? 1 : 0;
      c.brierScore = u().calcBrierScore(c.probabilityPct, c.outcome);
      c.resolvedAt = u().todayStr();
      updated = c;
    });
    return updated;
  }

  // HOOK 7: Zettelkasten [[wikilink]] Parser & Backlinks
  function extractWikilinks(text) {
    if (!text) return [];
    var re = /\[\[([^\[\]]+)\]\]/g;
    var out = [];
    var m;
    while ((m = re.exec(text)) !== null) {
      var target = m[1].trim();
      if (target && out.indexOf(target) === -1) out.push(target);
    }
    return out;
  }

  function findNoteByRef(ref) {
    var s = getState();
    var needle = String(ref || '').trim().toLowerCase();
    return (s.zettelkasten || []).find(function (n) {
      return (n.code && n.code.toLowerCase() === needle) || (n.title && n.title.toLowerCase() === needle);
    }) || null;
  }

  function getBacklinksForNote(note) {
    var s = getState();
    if (!note) return [];
    var codeLower = (note.code || '').toLowerCase();
    var titleLower = (note.title || '').toLowerCase();
    return (s.zettelkasten || []).filter(function (other) {
      if (other.id === note.id) return false;
      var links = extractWikilinks(other.body);
      return links.some(function (l) {
        var ll = l.toLowerCase();
        return ll === codeLower || ll === titleLower;
      });
    });
  }

  // HOOK 8: Evening 10-Min Check-in Atomic Commit
  function commitEveningCheckin(payload) {
    var date = payload.date || u().todayStr();
    var selfEarnedTxId = null;

    mutate(function (s) {
      // 1. Health Log
      var dur = u().calcSleepDuration(payload.sleepStart, payload.sleepEnd);
      upsertByDate(s.healthLogs, date, {
        id: u().uuid('hl'),
        date: date,
        sleepStart: payload.sleepStart,
        sleepEnd: payload.sleepEnd,
        durationHours: dur,
        wakeEnergy: Number(payload.wakeEnergy) || 3,
        caffeineAfter14: Boolean(payload.caffeineAfter14),
        mealsCount: Number(payload.mealsCount) || 3,
        skippedBreakfast: Boolean(payload.skippedBreakfast),
        sugaryDrink: Boolean(payload.sugaryDrink),
        waterLiters: Number(payload.waterLiters) || 0,
        notes: payload.healthNotes || ''
      });

      // 2. Fitness Log (optional)
      if (payload.didWorkout || payload.walkSun20m || (payload.weightKg && Number(payload.weightKg) > 0)) {
        upsertByDate(s.fitness.logs, date, {
          id: u().uuid('ft'),
          date: date,
          templateId: payload.templateId || '',
          durationMin: payload.didWorkout ? (Number(payload.workoutMin) || 40) : (payload.walkSun20m ? 20 : 0),
          exercisesDone: payload.didWorkout ? ['Hoàn thành buổi tập qua Check-in'] : [],
          walkSun20m: Boolean(payload.walkSun20m),
          stretchDone: Boolean(payload.stretchDone),
          weightKg: payload.weightKg ? Number(payload.weightKg) : null,
          heightCm: payload.heightCm ? Number(payload.heightCm) : null,
          feeling: payload.workoutFeeling || ''
        });
      }

      // 3. Appearance Log
      upsertByDate(s.appearance.logs, date, {
        id: u().uuid('ap'),
        date: date,
        washAM: Boolean(payload.washAM),
        washPM: Boolean(payload.washPM),
        sunscreen: Boolean(payload.sunscreen),
        moisturizer: Boolean(payload.moisturizer),
        pillowClean: Boolean(payload.pillowClean),
        chewEven: Boolean(payload.chewEven),
        backSleep: Boolean(payload.backSleep),
        noChinRest: Boolean(payload.noChinRest),
        notes: ''
      });

      // 4. English Session (optional)
      var enMin = Number(payload.englishMinutes) || 0;
      if (enMin > 0) {
        s.english.studySessions.push({
          id: u().uuid('es'),
          date: date,
          durationMin: enMin,
          skill: payload.englishSkill || 'mixed',
          method: 'Evening Check-in',
          notes: payload.englishNotes || ''
        });
      }

      // 5. TikTok Log
      var tkMin = Number(payload.tiktokMinutes);
      if (!isNaN(tkMin) && tkMin >= 0) {
        upsertByDate(s.mindset.tiktokLogs, date, {
          id: u().uuid('tk'),
          date: date,
          minutes: tkMin,
          insideAllowedWindow: Boolean(payload.tiktokInsideWindow),
          purposeNote: payload.tiktokNote || ''
        });
      }

      // 6. Mindset / Stoic Reflection
      upsertByDate(s.mindset.moodLogs, date, {
        id: u().uuid('md'),
        date: date,
        mood: Number(payload.mood) || 3,
        energy: Number(payload.wakeEnergy) || 3,
        stoicWon: payload.stoicWon || '',
        stoicMistake: payload.stoicMistake || '',
        stoicFix: payload.stoicFix || '',
        gratitude: payload.gratitude || '',
        epistemicTag: payload.epistemicTag || 'verified'
      });

      // 7. Auto-sync Habits from Check-in fields
      var hMap = payload.habitsStatus || {};
      Object.keys(hMap).forEach(function (hid) {
        var st = hMap[hid];
        if (!st) return;
        var idx = s.habitLogs.findIndex(function (l) { return l.habitId === hid && l.date === date; });
        if (idx >= 0) s.habitLogs[idx].status = st;
        else s.habitLogs.push({ id: u().uuid('hb'), habitId: hid, date: date, status: st });
      });

      // 8. Optional Finance Transaction
      var txAmt = Number(payload.txAmount) || 0;
      if (txAmt > 0) {
        var tx = {
          id: u().uuid('tx'),
          date: date,
          type: payload.txType || 'expense',
          sourceType: payload.txSourceType || 'other',
          category: payload.txCategory || 'Ăn uống',
          amount: txAmt,
          confirmed: true,
          allocated: false,
          note: payload.txNote || 'Nhập qua Evening Check-in'
        };
        s.finance.transactions.push(tx);
        if (tx.type === 'income' && tx.sourceType === 'self_earned') {
          selfEarnedTxId = tx.id;
        }
      }
    }, { recomputeStreaks: true });

    // Trigger alert re-evaluation
    var alerts = LifeOS.core.alerts ? LifeOS.core.alerts.evaluate() : [];
    return { date: date, alertsCount: alerts.length, selfEarnedTxId: selfEarnedTxId };
  }

  // Demo Mode Isolation (Backup real state before enabling demo)
  function enableDemoMode() {
    var current = getState();
    if (!current.isDemoMode) {
      try {
        localStorage.setItem(REAL_BACKUP_KEY, JSON.stringify(current));
      } catch (e) {
        console.error('[LifeOS.store] Real backup failed:', e);
      }
    }
    var demoState = LifeOS.core.blueprint.createDemoOverlay(LifeOS.core.blueprint.createBlueprintState());
    LifeOS.state = demoState;
    persist(demoState);
    emit('demo-toggled', true);
    return demoState;
  }

  function exitAndClearDemoMode() {
    var restored = null;
    try {
      var rawBackup = localStorage.getItem(REAL_BACKUP_KEY);
      if (rawBackup) {
        restored = ensureSchema(JSON.parse(rawBackup));
        restored.isDemoMode = false;
        localStorage.removeItem(REAL_BACKUP_KEY);
      }
    } catch (e) {
      console.error('[LifeOS.store] Restore real backup error:', e);
    }
    LifeOS.state = restored || LifeOS.core.blueprint.createBlueprintState();
    LifeOS.state.isDemoMode = false;
    persist(LifeOS.state);
    emit('demo-toggled', false);
    return LifeOS.state;
  }

  // Backup / Restore / Reset
  function exportJSON() {
    return JSON.stringify(getState(), null, 2);
  }

  function validateImportJSON(jsonText) {
    try {
      var obj = JSON.parse(jsonText);
      if (!obj || typeof obj !== 'object') return { ok: false, error: 'Tệp không phải JSON object hợp lệ.' };
      if (!obj.schemaVersion || !obj.profile || !obj.finance || !obj.habits) {
        return { ok: false, error: 'Thiếu trường bắt buộc của schema LIFE OS v4.0 (schemaVersion, profile, finance, habits).' };
      }
      return {
        ok: true,
        data: obj,
        preview: {
          schemaVersion: obj.schemaVersion,
          owner: obj.profile.handle || 'eryndorath',
          isDemoMode: Boolean(obj.isDemoMode),
          lastUpdated: obj.lastUpdated || 'N/A',
          counts: {
            tasks: (obj.tasks || []).length,
            healthLogs: (obj.healthLogs || []).length,
            transactions: ((obj.finance || {}).transactions || []).length,
            habitLogs: (obj.habitLogs || []).length,
            vocabCards: ((obj.english || {}).vocabCards || []).length,
            debugLogs: ((obj.programming || {}).debugLogs || []).length,
            notes: (obj.zettelkasten || []).length
          }
        }
      };
    } catch (e) {
      return { ok: false, error: 'Lỗi cú pháp JSON: ' + e.message };
    }
  }

  function commitImportJSON(obj) {
    try {
      localStorage.setItem(PRE_IMPORT_KEY, JSON.stringify(getState()));
    } catch (e) {
      console.warn('[LifeOS.store] preImportSnapshot warning:', e);
    }
    LifeOS.state = ensureSchema(obj);
    persist(LifeOS.state);
    emit('imported', LifeOS.state);
    return LifeOS.state;
  }

  function resetToBlueprint() {
    try {
      localStorage.setItem(PRE_IMPORT_KEY, JSON.stringify(getState()));
      localStorage.removeItem(REAL_BACKUP_KEY);
    } catch (e) { /* ignore */ }
    LifeOS.state = LifeOS.core.blueprint.createBlueprintState();
    persist(LifeOS.state);
    emit('reset', LifeOS.state);
    return LifeOS.state;
  }

  function restorePreImportSnapshot() {
    try {
      var raw = localStorage.getItem(PRE_IMPORT_KEY);
      if (!raw) return false;
      LifeOS.state = ensureSchema(JSON.parse(raw));
      persist(LifeOS.state);
      emit('restored', LifeOS.state);
      return true;
    } catch (e) {
      return false;
    }
  }

  function hasPreImportSnapshot() {
    try { return Boolean(localStorage.getItem(PRE_IMPORT_KEY)); } catch (e) { return false; }
  }

  function getStorageUsageBytes() {
    try {
      var t = localStorage.getItem(STORAGE_KEY) || '';
      return new Blob([t]).size;
    } catch (e) {
      return 0;
    }
  }

  LifeOS.core.store = {
    STORAGE_KEY: STORAGE_KEY,
    load: load,
    persist: persist,
    getState: getState,
    subscribe: subscribe,
    emit: emit,
    mutate: mutate,
    upsertByDate: upsertByDate,
    recomputeAllGoalRollups: recomputeAllGoalRollups,
    recomputeAllStreaks: recomputeAllStreaks,
    setHabitLog: setHabitLog,
    isPremackUnlocked: isPremackUnlocked,
    recordFocusCompletion: recordFocusCompletion,
    applyIncomeAllocation: applyIncomeAllocation,
    addMockExam: addMockExam,
    reviewVocabCard: reviewVocabCard,
    resolveCalibration: resolveCalibration,
    extractWikilinks: extractWikilinks,
    findNoteByRef: findNoteByRef,
    getBacklinksForNote: getBacklinksForNote,
    commitEveningCheckin: commitEveningCheckin,
    enableDemoMode: enableDemoMode,
    exitAndClearDemoMode: exitAndClearDemoMode,
    exportJSON: exportJSON,
    validateImportJSON: validateImportJSON,
    commitImportJSON: commitImportJSON,
    resetToBlueprint: resetToBlueprint,
    restorePreImportSnapshot: restorePreImportSnapshot,
    hasPreImportSnapshot: hasPreImportSnapshot,
    getStorageUsageBytes: getStorageUsageBytes
  };
})(window.LifeOS);
