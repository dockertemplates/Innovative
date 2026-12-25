/* ==========================================================================
   Puzzle Walls — daily wall, puzzle bricks, progress and celebration
   ========================================================================== */

(function () {
  'use strict';

  const PW = window.PW;
  if (!PW || !PW.PUZZLES) return;

  const STORAGE_KEY = 'puzzle-walls-v1';
  const WALL_COUNT = 3;
  const BONUS_WALL_INDEX = WALL_COUNT;
  const BRICKS_PER_WALL = 7;
  const TOTAL_PER_DAY = WALL_COUNT * BRICKS_PER_WALL;
  const HINTS_PER_WALL = 1;
  const THEMES = [
    {
      id: 'terracotta',
      name: 'Terracotta',
      blurb: 'Warm clay bricks and sun-baked mortar.',
      preview: { wallA: '#3d2a20', wallB: '#1f140f', brickA: '#e37a4d', brickB: '#a94322', trim: '#f5c15c' }
    },
    {
      id: 'midnight',
      name: 'Midnight Blue',
      blurb: 'Cool steel bricks under a moonlit sky.',
      preview: { wallA: '#233a5c', wallB: '#101c31', brickA: '#5a8bc9', brickB: '#294b7d', trim: '#8fd3ff' }
    },
    {
      id: 'moss',
      name: 'Mossy Stone',
      blurb: 'Quiet forest greens and old garden stone.',
      preview: { wallA: '#34452a', wallB: '#182114', brickA: '#7d9a5c', brickB: '#465c33', trim: '#b9d38b' }
    },
    {
      id: 'candy',
      name: 'Candy Shop',
      blurb: 'Bubblegum bricks with sweet berry trim.',
      preview: { wallA: '#5a2c4f', wallB: '#2c152b', brickA: '#ff8fc7', brickB: '#c9448a', trim: '#ffb6e2' }
    }
  ];
  const DEFAULT_THEME = 'terracotta';
  const TYPES = PW.PUZZLE_ORDER.slice();
  const REDUCED_MOTION = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener: null };

  let prefersReduced = !!REDUCED_MOTION.matches;
  if (REDUCED_MOTION.addEventListener) {
    REDUCED_MOTION.addEventListener('change', function (event) {
      prefersReduced = event.matches;
    });
  }

  // Brick positions inside the 6-column, 3-row wall: 2 bricks, 3 bricks, 2 bricks.
  const BRICK_SLOTS = [
    { row: 1, col: 2 }, { row: 1, col: 4 },
    { row: 2, col: 1 }, { row: 2, col: 3 }, { row: 2, col: 5 },
    { row: 3, col: 2 }, { row: 3, col: 4 }
  ];
  const RECESS_SLOTS = [
    { row: 1, col: 1 }, { row: 1, col: 6 },
    { row: 3, col: 1 }, { row: 3, col: 6 }
  ];

  /* ------------------------------------------------------------------------
     Dates, storage & state
     ------------------------------------------------------------------------ */

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function dateKeyFor(date) {
    return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  }

  function todayKey() {
    return dateKeyFor(new Date());
  }

  function currentWeekStart() {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    const offset = (d.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
    d.setDate(d.getDate() - offset);
    return dateKeyFor(d);
  }

  function weekDayIndex(date) {
    return (date.getDay() + 6) % 7;
  }

  function isSeventhDay(date) {
    return weekDayIndex(date) === 6; // Sunday, the seventh day of the Monday–Sunday week
  }

  function yesterdayKey() {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - 1);
    return dateKeyFor(d);
  }

  function msUntilMidnight() {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    return next.getTime() - now.getTime();
  }

  function formatCountdown(ms) {
    let total = Math.max(0, Math.floor(ms / 1000));
    const hours = Math.floor(total / 3600);
    total -= hours * 3600;
    const minutes = Math.floor(total / 60);
    const seconds = total - minutes * 60;
    return pad2(hours) + ':' + pad2(minutes) + ':' + pad2(seconds);
  }

  function longDateLabel() {
    try {
      return new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      });
    } catch (err) {
      return todayKey();
    }
  }

  function dateFromKey(key) {
    const parts = String(key).split('-').map(Number);
    return new Date(parts[0] || 1970, (parts[1] || 1) - 1, parts[2] || 1, 12, 0, 0);
  }

  function dateLabelFromKey(key) {
    try {
      return dateFromKey(key).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      });
    } catch (err) {
      return key;
    }
  }

  function formatDayRange(first, last) {
    try {
      const sameYear = first.getFullYear() === last.getFullYear();
      const firstStr = first.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: sameYear ? undefined : 'numeric'
      });
      const lastStr = last.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      return firstStr + ' – ' + lastStr;
    } catch (err) {
      return dateKeyFor(first) + ' – ' + dateKeyFor(last);
    }
  }

  function defaultWalls() {
    const walls = [];
    for (let w = 0; w < WALL_COUNT; w++) walls.push(new Array(BRICKS_PER_WALL).fill(false));
    return walls;
  }

  function defaultStats() {
    return { totalSolved: 0, streak: 0, lastSolvedDate: null };
  }

  function validThemeId(id) {
    return THEMES.some(function (theme) { return theme.id === id; });
  }

  function themeById(id) {
    for (let i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[i];
    }
    return THEMES[0];
  }

  function countBrokenWalls(walls) {
    if (!Array.isArray(walls)) return 0;
    let count = 0;
    for (let w = 0; w < WALL_COUNT; w++) {
      const row = walls[w];
      if (!Array.isArray(row)) continue;
      let allDone = true;
      for (let b = 0; b < BRICKS_PER_WALL; b++) {
        if (!row[b]) {
          allDone = false;
          break;
        }
      }
      if (allDone) count++;
    }
    return count;
  }

  function sanitizeHistory(data) {
    const out = {};
    if (!data || typeof data !== 'object') return out;
    Object.keys(data).forEach(function (key) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      const n = Number(data[key]);
      if (Number.isFinite(n)) out[key] = Math.min(WALL_COUNT, Math.max(0, Math.floor(n)));
    });
    return out;
  }

  function recordHistory(target) {
    if (!target || !target.date) return;
    if (!target.history || typeof target.history !== 'object') target.history = {};
    const count = countBrokenWalls(target.walls);
    const prev = Number(target.history[target.date]);
    target.history[target.date] = Math.min(WALL_COUNT, Math.max(Number.isFinite(prev) ? prev : 0, count));
  }

  function freshWeekly() {
    return {
      weekStart: currentWeekStart(),
      wallsBroken: 0,
      unlocked: isSeventhDay(new Date()),
      bonusBricks: new Array(BRICKS_PER_WALL).fill(false)
    };
  }

  function sanitizeWeekly(data, weekStart, seventhDay) {
    const fresh = {
      weekStart: weekStart,
      wallsBroken: 0,
      unlocked: !!seventhDay,
      bonusBricks: new Array(BRICKS_PER_WALL).fill(false)
    };
    if (!data || typeof data !== 'object' || data.weekStart !== weekStart) return fresh;

    const count = Number(data.wallsBroken);
    fresh.wallsBroken = Number.isFinite(count) ? Math.min(TOTAL_PER_DAY, Math.max(0, Math.floor(count))) : 0;
    fresh.unlocked = !!data.unlocked || !!seventhDay;
    if (Array.isArray(data.bonusBricks)) {
      for (let b = 0; b < BRICKS_PER_WALL; b++) fresh.bonusBricks[b] = !!data.bonusBricks[b];
    }
    return fresh;
  }

  function freshDay(date) {
    return {
      date: date,
      walls: defaultWalls(),
      activeWall: 0,
      stats: defaultStats(),
      hintsUsed: new Array(WALL_COUNT + 1).fill(0),
      weekly: freshWeekly(),
      history: {},
      theme: DEFAULT_THEME,
      muted: false
    };
  }

  function sanitizeState(data, today) {
    const base = freshDay(today);
    const weekStart = currentWeekStart();
    const seventhDay = isSeventhDay(new Date());
    base.weekly = sanitizeWeekly(data && data.weekly, weekStart, seventhDay);
    base.history = sanitizeHistory(data && data.history);
    base.theme = validThemeId(data && data.theme) ? data.theme : DEFAULT_THEME;
    if (!data || typeof data !== 'object') return base;

    const statsIn = data.stats && typeof data.stats === 'object' ? data.stats : {};
    const total = Number(statsIn.totalSolved);
    const streak = Number(statsIn.streak);
    base.stats = {
      totalSolved: Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0,
      streak: Number.isFinite(streak) ? Math.max(0, Math.floor(streak)) : 0,
      lastSolvedDate: typeof statsIn.lastSolvedDate === 'string' ? statsIn.lastSolvedDate : null
    };
    base.muted = !!data.muted;

    if (data.date !== today) {
      base.activeWall = 0;
      return base;
    }

    const walls = defaultWalls();
    if (Array.isArray(data.walls)) {
      for (let w = 0; w < WALL_COUNT; w++) {
        if (!Array.isArray(data.walls[w])) continue;
        for (let b = 0; b < BRICKS_PER_WALL; b++) walls[w][b] = !!data.walls[w][b];
      }
    }

    const hadCurrentWeek = !!(data.weekly && data.weekly.weekStart === weekStart);
    if (!hadCurrentWeek) {
      let brokenToday = 0;
      for (let w = 0; w < WALL_COUNT; w++) {
        let allDone = true;
        for (let b = 0; b < BRICKS_PER_WALL; b++) {
          if (!walls[w][b]) {
            allDone = false;
            break;
          }
        }
        if (allDone) brokenToday++;
      }
      base.weekly.wallsBroken = Math.min(TOTAL_PER_DAY, Math.max(base.weekly.wallsBroken, brokenToday));
    }

    base.history[today] = Math.min(WALL_COUNT, Math.max(Number(base.history[today]) || 0, countBrokenWalls(walls)));

    let activeWall = Number(data.activeWall);
    if (!Number.isInteger(activeWall) || activeWall < 0 || activeWall > BONUS_WALL_INDEX) activeWall = 0;
    if (activeWall === BONUS_WALL_INDEX && !base.weekly.unlocked) activeWall = 0;

    const hintsUsed = new Array(WALL_COUNT + 1).fill(0);
    if (Array.isArray(data.hintsUsed)) {
      for (let w = 0; w < WALL_COUNT + 1; w++) {
        const used = Number(data.hintsUsed[w]);
        hintsUsed[w] = Number.isFinite(used)
          ? Math.min(HINTS_PER_WALL, Math.max(0, Math.floor(used)))
          : 0;
      }
    }

    return {
      date: today,
      walls: walls,
      activeWall: activeWall,
      stats: base.stats,
      hintsUsed: hintsUsed,
      weekly: base.weekly,
      history: base.history,
      theme: base.theme,
      muted: base.muted
    };
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshDay(todayKey());
      return sanitizeState(JSON.parse(raw), todayKey());
    } catch (err) {
      return freshDay(todayKey());
    }
  }

  function saveState() {
    const target = practiceMode && savedDailyState ? savedDailyState : state;
    recordHistory(target);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
    } catch (err) {
      /* private mode or full storage: the game still works for this visit */
    }
  }

  let state = loadState();

  /* ------------------------------------------------------------------------
     Elements
     ------------------------------------------------------------------------ */

  function $(id) {
    return document.getElementById(id);
  }

  const dailyBar = $('dailyBar');
  const weeklyBar = $('weeklyBar');
  const gameArea = $('gameArea');
  const statsRow = $('statsRow');
  const soundBtn = $('soundBtn');
  const helpBtn = $('helpBtn');
  const calendarBtn = $('calendarBtn');
  const themeBtn = $('themeBtn');
  const themeBtnIcon = $('themeBtnIcon');
  const themeBtnSwatch = $('themeBtnSwatch');

  const puzzleModal = $('puzzleModal');
  const puzzleSheet = $('puzzleSheet');
  const pzIcon = $('pzIcon');
  const pzKind = $('pzKind');
  const pzTitle = $('pzTitle');
  const pzInstruction = $('pzInstruction');
  const pzStage = $('pzStage');
  const pzBody = $('pzBody');
  const pzSuccess = $('pzSuccess');
  const pzSuccessBadge = $('pzSuccessBadge');
  const pzSuccessTitle = $('pzSuccessTitle');
  const pzSuccessText = $('pzSuccessText');
  const pzClose = $('pzClose');
  const pzHint = $('pzHint');
  const pzHintIcon = $('pzHintIcon');
  const pzHintCount = $('pzHintCount');
  const pzHintNote = $('pzHintNote');
  const pzHintNoteIcon = $('pzHintNoteIcon');
  const pzHintText = $('pzHintText');
  const pzReset = $('pzReset');
  const pzDone = $('pzDone');

  const helpModal = $('helpModal');
  const helpTypes = $('helpTypes');
  const helpClose = $('helpClose');
  const helpDone = $('helpDone');
  const helpSheet = helpModal.querySelector('.help-sheet');

  const calendarModal = $('calendarModal');
  const calendarSheet = calendarModal.querySelector('.calendar-sheet');
  const calRange = $('calRange');
  const calGrid = $('calGrid');
  const calClose = $('calClose');
  const calDone = $('calDone');

  const themeModal = $('themeModal');
  const themeSheet = themeModal.querySelector('.theme-sheet');
  const themeList = $('themeList');
  const themeClose = $('themeClose');
  const themeDone = $('themeDone');

  const wallComplete = $('wallComplete');
  const wcIcon = $('wcIcon');
  const wcEyebrow = $('wcEyebrow');
  const wcTitle = $('wcTitle');
  const wcText = $('wcText');
  const wcPrimary = $('wcPrimary');
  const wcSecondary = $('wcSecondary');
  const wcShare = $('wcShare');
  const wcShareIcon = $('wcShareIcon');
  const celebrateSheet = wallComplete.querySelector('.celebrate-sheet');

  const toastEl = $('toast');
  const confettiLayer = $('confetti');
  const srAnnounce = $('srAnnounce');

  /* ------------------------------------------------------------------------
     Session variables
     ------------------------------------------------------------------------ */

  const puzzleCache = new Map();
  let currentBrick = null;
  let activeModal = null;
  let lastFocusBeforeModal = null;
  let wallBusy = false;
  let winTimer = null;
  let smashTimer = null;
  let toastTimer = null;
  let audioCtx = null;
  let practiceMode = false;
  let savedDailyState = null;

  /* ------------------------------------------------------------------------
     Small UI helpers
     ------------------------------------------------------------------------ */

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('show');
    }, 2800);
  }

  function announce(message) {
    srAnnounce.textContent = '';
    window.setTimeout(function () {
      srAnnounce.textContent = message;
    }, 30);
  }

  function flashClass(el, className, ms) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
    window.setTimeout(function () {
      el.classList.remove(className);
    }, ms);
  }

  function spawnDebris(rect) {
    if (prefersReduced || !rect) return;
    const count = 9;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('span');
      bit.className = 'debris-bit';
      const size = 6 + Math.random() * 9;
      bit.style.setProperty('--s', size.toFixed(1) + 'px');
      bit.style.left = (rect.left + Math.random() * rect.width) + 'px';
      bit.style.top = (rect.top + Math.random() * rect.height) + 'px';
      bit.style.setProperty('--dx', ((Math.random() - 0.5) * 150).toFixed(0) + 'px');
      bit.style.setProperty('--dy', (45 + Math.random() * 115).toFixed(0) + 'px');
      bit.style.setProperty('--rot', (Math.random() * 540 - 270).toFixed(0) + 'deg');
      confettiLayer.appendChild(bit);
      window.setTimeout(function () {
        bit.remove();
      }, 720);
    }
  }

  function launchConfetti() {
    if (prefersReduced) return;
    const colors = ['#f5c15c', '#e37a4d', '#58dcc2', '#93aaff', '#ff9b7f', '#fff0d2', '#ffd985'];
    const count = 72;
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('span');
      bit.className = 'confetti-bit';
      bit.style.left = (Math.random() * 100) + 'vw';
      bit.style.background = colors[Math.floor(Math.random() * colors.length)];
      bit.style.width = (6 + Math.random() * 5).toFixed(1) + 'px';
      bit.style.height = (10 + Math.random() * 8).toFixed(1) + 'px';
      if (Math.random() < 0.3) bit.style.borderRadius = '50%';
      bit.style.setProperty('--dur', (2 + Math.random() * 1.6).toFixed(2) + 's');
      bit.style.setProperty('--delay', (Math.random() * 0.5).toFixed(2) + 's');
      bit.style.setProperty('--drift', ((Math.random() - 0.5) * 230).toFixed(0) + 'px');
      bit.style.setProperty('--spin', (Math.random() * 900 - 450).toFixed(0) + 'deg');
      confettiLayer.appendChild(bit);
      window.setTimeout(function () {
        bit.remove();
      }, 4300);
    }
  }

  /* ------------------------------------------------------------------------
     Sound: tiny Web Audio synth, no audio files
     ------------------------------------------------------------------------ */

  // One tense procedural soundtrack per puzzle type. Patterns are 16-step
  // loops written in groups of four: digits are scale degrees, '.' is a rest,
  // and percussion uses k (heartbeat thump), t (tick), s (brush) and m (ping).
  const MUSIC_TRACKS = {
    wall: {
      bpm: 84,
      root: 82.41,
      scale: [0, 1, 3, 5, 7, 8, 10],
      bass: '0..0 .... 0..1 0...',
      bassType: 'sawtooth', bassVol: 0.022, bassLen: 1.4, bassFilter: 300, bassQ: 2.5,
      lead: '.... 4... .... 3.2.',
      leadType: 'sine', leadVol: 0.026, leadLen: 2.8,
      arp: '..2. .... ..4. ....',
      arpType: 'triangle', arpVol: 0.012, arpLen: 1.0,
      perc: 'k... ..t. k.k. ..t.',
      percVol: 0.036,
      pad: [0, 1], padType: 'sawtooth', padVol: 0.014, padFilter: 380
    },
    sudoku: {
      bpm: 96,
      root: 130.81,
      scale: [0, 2, 3, 5, 7, 8, 10],
      bass: '0..0 0..0 0..3 0.0.',
      bassType: 'triangle', bassVol: 0.03, bassLen: 1.1,
      lead: '.... 4... 3... 2...',
      leadType: 'sine', leadVol: 0.028, leadLen: 2.4,
      arp: '..2. ..4. ..6. ..4.',
      arpType: 'triangle', arpVol: 0.012, arpLen: 0.9,
      perc: 't.t. t.t. t.t. t.t.',
      percVol: 0.03,
      pad: [0], padType: 'sine', padVol: 0.016
    },
    lights: {
      bpm: 88,
      root: 110,
      scale: [0, 1, 3, 5, 6, 8, 10],
      bass: '0... 0.0. 0... 0.1.',
      bassType: 'sawtooth', bassVol: 0.024, bassLen: 0.8, bassFilter: 340, bassQ: 3,
      lead: '..4. ..3. ..5. ..4.',
      leadType: 'triangle', leadVol: 0.024, leadLen: 2.0,
      arp: '.6.. ..2. .... 6..4',
      arpType: 'sine', arpVol: 0.015, arpLen: 0.7,
      perc: 't..t t... t.t. ..t.',
      percVol: 0.028,
      pad: [0, 4], padType: 'sawtooth', padVol: 0.016, padFilter: 420
    },
    code: {
      bpm: 112,
      root: 98,
      scale: [0, 2, 3, 5, 7, 8, 11],
      bass: '0..0 3..2 0..0 4..3',
      bassType: 'triangle', bassVol: 0.034, bassLen: 0.85,
      lead: '.... 4.3. .... 5.4.',
      leadType: 'triangle', leadVol: 0.024, leadLen: 1.5,
      arp: '.1.. ..3. .2.. ..4.',
      arpType: 'sine', arpVol: 0.012, arpLen: 0.7,
      perc: 'k.t. t.t. t.t. t.t.',
      percVol: 0.03,
      pad: [0, 2], padType: 'sine', padVol: 0.014
    },
    mines: {
      bpm: 76,
      root: 82.41,
      scale: [0, 1, 3, 5, 7, 8, 10],
      bass: '0... .... 0... ..1.',
      bassType: 'sine', bassVol: 0.045, bassLen: 2.5,
      lead: '.... ..6. .... ..4.',
      leadType: 'sine', leadVol: 0.022, leadLen: 3.0,
      arp: '.... .2.. .... .1..',
      arpType: 'sine', arpVol: 0.012, arpLen: 1.0,
      perc: 'k.k. .... k.k. ....',
      percVol: 0.04,
      pad: [0, 1], padType: 'sine', padVol: 0.014
    },
    nonogram: {
      bpm: 100,
      root: 146.83,
      scale: [0, 2, 3, 5, 7, 9, 10],
      bass: '..0. ..0. ..3. ..2.',
      bassType: 'triangle', bassVol: 0.03, bassLen: 0.9,
      lead: '.... 4... 5... 4...',
      leadType: 'sine', leadVol: 0.022, leadLen: 1.8,
      arp: '2.4. 6.4. 2.4. 5.4.',
      arpType: 'triangle', arpVol: 0.016, arpLen: 0.95,
      perc: 't.t. .t.. t.t. .t..',
      percVol: 0.026,
      pad: [0, 2], padType: 'sine', padVol: 0.013
    },
    slide: {
      bpm: 104,
      root: 123.47,
      scale: [0, 1, 3, 5, 6, 8, 9],
      bass: '0.0. ..0. 0.0. ..4.',
      bassType: 'square', bassVol: 0.02, bassLen: 0.75, bassFilter: 260, bassQ: 2,
      lead: '.5.. ..4. .3.. ..5.',
      leadType: 'sine', leadVol: 0.024, leadLen: 2.0,
      arp: '.6.4 .6.4 .5.3 .5.3',
      arpType: 'sine', arpVol: 0.016, arpLen: 0.65,
      perc: '..t. t... ..t. t...',
      percVol: 0.028,
      pad: [0, 4], padType: 'sine', padVol: 0.015
    },
    pipes: {
      bpm: 104,
      root: 103.83,
      scale: [0, 2, 3, 5, 7, 8, 10],
      bass: '0.0. 0.0. 0.3. 0.1.',
      bassType: 'sawtooth', bassVol: 0.024, bassLen: 0.7, bassFilter: 380, bassQ: 3,
      lead: '4... ..5. 4... ..2.',
      leadType: 'triangle', leadVol: 0.024, leadLen: 1.7,
      arp: '..6. 2... ..6. 4...',
      arpType: 'square', arpVol: 0.009, arpLen: 0.55,
      perc: 't.t. t.t. t.t. tt..',
      percVol: 0.03,
      pad: [0, 4], padType: 'sawtooth', padVol: 0.014, padFilter: 460
    }
  };

  Object.keys(MUSIC_TRACKS).forEach(function (key) {
    const track = MUSIC_TRACKS[key];
    ['bass', 'lead', 'arp', 'perc'].forEach(function (layer) {
      if (track[layer]) track[layer] = track[layer].replace(/\s+/g, '');
    });
  });

  let musicSession = null;
  let musicNoiseBuffer = null;

  function getAudio() {
    if (state.muted) return null;
    try {
      if (!audioCtx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        audioCtx = new AudioCtor();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    } catch (err) {
      return null;
    }
  }

  function playSfx(name) {
    if (state.muted) return;
    const ctx = getAudio();
    if (!ctx) return;

    function tone(freq, delay, duration, type, volume, endFreq) {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), start + duration);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume || 0.04), start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.03);
    }

    function noise(duration, volume, delay, filterFreq, filterType) {
      const start = ctx.currentTime + (delay || 0);
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume || 0.04), start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      let tail = src;
      if (filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = filterType || 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, start);
        filter.Q.setValueAtTime(0.7, start);
        src.connect(filter);
        tail = filter;
      }
      tail.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
    }

    try {
      switch (name) {
        case 'tap':
          tone(230, 0, 0.05, 'triangle', 0.03, 150);
          noise(0.025, 0.012, 0, 1800, 'highpass');
          break;
        case 'select':
          tone(420, 0, 0.05, 'sine', 0.024, 500);
          break;
        case 'open':
          noise(0.18, 0.018, 0, 700, 'bandpass');
          tone(185, 0, 0.16, 'sawtooth', 0.016, 250);
          tone(261.63, 0.07, 0.24, 'sine', 0.022, 329.63);
          break;
        case 'erase':
          tone(210, 0, 0.055, 'triangle', 0.026, 150);
          noise(0.03, 0.01, 0, 1200, 'highpass');
          break;
        case 'hint':
          tone(440, 0, 0.15, 'sine', 0.03);
          tone(622.25, 0.09, 0.26, 'sine', 0.028);
          tone(880, 0.18, 0.32, 'sine', 0.014);
          break;
        case 'good':
          tone(523.25, 0, 0.1, 'sine', 0.042);
          tone(622.25, 0.065, 0.14, 'sine', 0.04);
          break;
        case 'solve':
          [392, 523.25, 659.25, 783.99].forEach(function (freq, i) {
            tone(freq, i * 0.07, 0.22, 'triangle', 0.044);
          });
          tone(98, 0, 0.22, 'sine', 0.035, 65);
          break;
        case 'fail':
          tone(155.56, 0, 0.19, 'sawtooth', 0.028, 110);
          tone(146.83, 0, 0.17, 'square', 0.012);
          noise(0.13, 0.018, 0, 420, 'lowpass');
          break;
        case 'break':
          noise(0.24, 0.05, 0, 1300, 'lowpass');
          noise(0.09, 0.018, 0.02, 2800, 'highpass');
          tone(105, 0, 0.2, 'triangle', 0.055, 46);
          break;
        case 'wall':
          tone(55, 0, 0.3, 'sine', 0.05, 36);
          noise(0.3, 0.03, 0, 900, 'lowpass');
          [220, 261.63, 329.63, 440].forEach(function (freq, i) {
            tone(freq, i * 0.085, 0.3, 'triangle', 0.046);
          });
          break;
        case 'victory':
          tone(55, 0, 0.36, 'sine', 0.05, 36);
          noise(0.34, 0.028, 0, 900, 'lowpass');
          [293.66, 349.23, 440, 587.33, 698.46].forEach(function (freq, i) {
            tone(freq, i * 0.09, 0.36, 'triangle', 0.046);
          });
          break;
        default:
          break;
      }
    } catch (err) {
      /* sound is optional */
    }
  }

  /* ------------------------------------------------------------------------
     Puzzle music: a tense procedural loop per puzzle type
     ------------------------------------------------------------------------ */

  function getMusicNoise(ctx) {
    if (musicNoiseBuffer && musicNoiseBuffer.sampleRate === ctx.sampleRate) return musicNoiseBuffer;
    const length = Math.max(1, Math.floor(ctx.sampleRate));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    musicNoiseBuffer = buffer;
    return buffer;
  }

  function trackPatternChar(pattern, step) {
    if (!pattern) return '.';
    return pattern.charAt(step % pattern.length);
  }

  function trackNoteFreq(track, degreeToken, octaveMul) {
    const degree = parseInt(degreeToken, 10);
    if (!Number.isFinite(degree)) return 0;
    const scale = track.scale || [0, 2, 3, 5, 7, 8, 10];
    const semis = scale[((degree % scale.length) + scale.length) % scale.length];
    return track.root * Math.pow(2, semis / 12) * octaveMul;
  }

  function trackSource(session, source) {
    session.sources.push(source);
    source.onended = function () {
      const index = session.sources.indexOf(source);
      if (index !== -1) session.sources.splice(index, 1);
    };
  }

  function musicVoice(session, ctx, opts) {
    const start = Math.max(opts.time, ctx.currentTime + 0.004);
    const dur = Math.max(0.04, opts.dur);
    const osc = ctx.createOscillator();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(1, opts.freq), start);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.endFreq), start + dur);
    }
    if (opts.detune) osc.detune.setValueAtTime(opts.detune, start);

    const gain = ctx.createGain();
    const peak = Math.max(0.0002, opts.vol || 0.02);
    const attack = Math.min(opts.attack == null ? 0.012 : opts.attack, dur * 0.4);
    const release = Math.min(opts.release == null ? 0.05 : opts.release, dur * 0.5);
    try {
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + Math.max(0.005, attack));
      if (opts.sustain) {
        const holdEnd = start + Math.max(attack + 0.01, dur - release);
        gain.gain.setValueAtTime(peak, holdEnd);
        gain.gain.exponentialRampToValueAtTime(0.0001, holdEnd + release);
      } else {
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      }
    } catch (err) {
      gain.gain.value = peak;
    }

    let tail = osc;
    if (opts.filter) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(opts.filter, start);
      filter.Q.setValueAtTime(opts.q || 1, start);
      osc.connect(filter);
      tail = filter;
    }
    tail.connect(gain);
    gain.connect(session.gain);
    trackSource(session, osc);
    osc.start(start);
    osc.stop(start + dur + 0.08);
  }

  function musicNoise(session, ctx, opts) {
    const start = Math.max(opts.time, ctx.currentTime + 0.004);
    const dur = Math.max(0.02, opts.dur);
    const src = ctx.createBufferSource();
    src.buffer = getMusicNoise(ctx);
    const gain = ctx.createGain();
    const peak = Math.max(0.0002, opts.vol || 0.02);
    try {
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    } catch (err) {
      gain.gain.value = peak;
    }
    let tail = src;
    if (opts.filter) {
      const filter = ctx.createBiquadFilter();
      filter.type = opts.filterType || 'bandpass';
      filter.frequency.setValueAtTime(opts.filter, start);
      filter.Q.setValueAtTime(opts.q || 0.8, start);
      src.connect(filter);
      tail = filter;
    }
    tail.connect(gain);
    gain.connect(session.gain);
    trackSource(session, src);
    src.start(start, Math.random() * 0.4);
    src.stop(start + dur + 0.05);
  }

  function scheduleMusicStep(session, ctx, step, time, stepDur) {
    const track = session.track;

    const bassChar = trackPatternChar(track.bass, step);
    if (bassChar !== '.') {
      const freq = trackNoteFreq(track, bassChar, 1);
      if (freq) {
        musicVoice(session, ctx, {
          freq: freq,
          time: time,
          dur: stepDur * (track.bassLen || 1),
          type: track.bassType || 'triangle',
          vol: track.bassVol || 0.03,
          attack: 0.012,
          release: 0.04,
          filter: track.bassFilter,
          q: track.bassQ || 2.5
        });
      }
    }

    const leadChar = trackPatternChar(track.lead, step);
    if (leadChar !== '.') {
      const freq = trackNoteFreq(track, leadChar, 2);
      if (freq) {
        musicVoice(session, ctx, {
          freq: freq,
          time: time,
          dur: stepDur * (track.leadLen || 2),
          type: track.leadType || 'sine',
          vol: track.leadVol || 0.024,
          attack: 0.02,
          release: 0.08
        });
      }
    }

    const arpChar = trackPatternChar(track.arp, step);
    if (arpChar !== '.') {
      const freq = trackNoteFreq(track, arpChar, 4);
      if (freq) {
        musicVoice(session, ctx, {
          freq: freq,
          time: time,
          dur: stepDur * (track.arpLen || 0.8),
          type: track.arpType || 'sine',
          vol: track.arpVol || 0.014,
          attack: 0.008,
          release: 0.05
        });
      }
    }

    const percChar = trackPatternChar(track.perc, step);
    const percVol = track.percVol || 0.03;
    if (percChar === 'k') {
      musicVoice(session, ctx, {
        freq: 115,
        endFreq: 44,
        time: time,
        dur: 0.26,
        type: 'sine',
        vol: percVol,
        attack: 0.004,
        release: 0.05
      });
    } else if (percChar === 't') {
      musicNoise(session, ctx, {
        time: time,
        dur: 0.032,
        vol: percVol * 0.5,
        filter: 2200,
        filterType: 'highpass',
        q: 0.7
      });
      musicVoice(session, ctx, {
        freq: 1700,
        time: time,
        dur: 0.028,
        type: 'square',
        vol: percVol * 0.3,
        attack: 0.004,
        release: 0.02
      });
    } else if (percChar === 's') {
      musicNoise(session, ctx, {
        time: time,
        dur: 0.12,
        vol: percVol * 0.85,
        filter: 1700,
        filterType: 'bandpass',
        q: 0.9
      });
    } else if (percChar === 'm') {
      musicVoice(session, ctx, {
        freq: 1320,
        time: time,
        dur: 0.22,
        type: 'sine',
        vol: percVol * 0.6,
        attack: 0.006,
        release: 0.06
      });
      musicVoice(session, ctx, {
        freq: 1975,
        time: time,
        dur: 0.15,
        type: 'sine',
        vol: percVol * 0.3,
        attack: 0.006,
        release: 0.05
      });
    }

    if (step % 16 === 0 && track.pad && track.pad.length) {
      const padDur = stepDur * 16 * (track.padBars || 1);
      const padAttack = Math.min(0.85, padDur * 0.25);
      const padRelease = Math.min(0.9, padDur * 0.3);
      const split = Math.max(1, track.pad.length);
      track.pad.forEach(function (degree, i) {
        const freq = trackNoteFreq(track, String(degree), 1);
        if (!freq) return;
        musicVoice(session, ctx, {
          freq: freq,
          time: time,
          dur: padDur,
          type: track.padType || 'sine',
          vol: (track.padVol || 0.015) / Math.sqrt(split),
          attack: padAttack,
          release: padRelease,
          sustain: true,
          filter: track.padFilter,
          q: 1.2,
          detune: i === 0 ? -5 : 6
        });
      });
    }
  }

  function pumpMusic(session) {
    if (!audioCtx || musicSession !== session) return;
    const ctx = audioCtx;
    const now = ctx.currentTime;
    if (session.nextTime < now - 0.08) session.nextTime = now + 0.04;
    const stepDur = 60 / session.track.bpm / 4;
    let guard = 0;
    while (session.nextTime < now + 0.24 && guard < 8) {
      scheduleMusicStep(session, ctx, session.step, session.nextTime, stepDur);
      session.step = (session.step + 1) % 16;
      session.nextTime += stepDur;
      guard++;
    }
  }

  function stopPuzzleMusic(fade) {
    const session = musicSession;
    if (!session) return;
    musicSession = null;
    if (session.timer) {
      window.clearInterval(session.timer);
      session.timer = null;
    }
    const wait = typeof fade === 'number' ? fade : 0.25;
    const ctx = audioCtx;
    if (ctx) {
      const now = ctx.currentTime;
      try {
        session.gain.gain.cancelScheduledValues(now);
        session.gain.gain.setValueAtTime(Math.max(0.0001, session.gain.gain.value), now);
        session.gain.gain.exponentialRampToValueAtTime(0.0001, now + wait);
      } catch (err) {
        /* gain fade is optional */
      }
    }
    window.setTimeout(function () {
      session.sources.slice().forEach(function (node) {
        try { node.stop(); } catch (err) { /* already ended */ }
        try { node.disconnect(); } catch (err) { /* already gone */ }
      });
      session.sources = [];
      try { session.gain.disconnect(); } catch (err) { /* already gone */ }
    }, Math.ceil((wait + 0.18) * 1000));
  }

  function startMusicTrack(type) {
    if (state.muted) return;
    const track = MUSIC_TRACKS[type];
    if (!track) return;
    if (musicSession && musicSession.type === type) return;
    stopPuzzleMusic(0.18);
    const ctx = getAudio();
    if (!ctx) return;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    try {
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.75, now + 0.9);
    } catch (err) {
      gain.gain.value = 0.75;
    }
    gain.connect(ctx.destination);
    const session = {
      type: type,
      track: track,
      gain: gain,
      step: 0,
      nextTime: now + 0.06,
      timer: null,
      sources: []
    };
    musicSession = session;
    session.timer = window.setInterval(function () { pumpMusic(session); }, 60);
    pumpMusic(session);
  }

  function startPuzzleMusic(type) {
    if (!MUSIC_TRACKS[type] || type === 'wall') return;
    startMusicTrack(type);
  }

  function startWallMusic() {
    startMusicTrack('wall');
  }

  function returnToWallMusic() {
    if (state.muted) {
      stopPuzzleMusic(0.22);
      return;
    }
    if (musicSession && musicSession.type === 'wall') return;
    stopPuzzleMusic(0.22);
    startWallMusic();
  }

  /* ------------------------------------------------------------------------
     Daily puzzle data
     ------------------------------------------------------------------------ */

  function isBonusWall(wallIndex) {
    return wallIndex === BONUS_WALL_INDEX;
  }

  function bonusUnlocked() {
    return !!(state.weekly && state.weekly.unlocked);
  }

  function getWallTypes(wallIndex) {
    if (isBonusWall(wallIndex)) {
      const rng = PW.rngFromSeed('bonus|' + state.weekly.weekStart + '|wall|' + wallIndex + '|types|v1');
      return PW.shuffle(TYPES, rng);
    }
    const rng = PW.rngFromSeed(state.date + '|wall|' + wallIndex + '|types|v1');
    return PW.shuffle(TYPES, rng);
  }

  function getBrickSeed(wallIndex, brickIndex, type) {
    if (isBonusWall(wallIndex)) {
      return 'bonus|' + state.weekly.weekStart + '|brick|' + brickIndex + '|' + type + '|v1';
    }
    return state.date + '|wall|' + wallIndex + '|brick|' + brickIndex + '|' + type + '|v1';
  }

  function wallBricks(wallIndex) {
    return isBonusWall(wallIndex) ? state.weekly.bonusBricks : state.walls[wallIndex];
  }

  function solvedInWall(wallIndex) {
    return wallBricks(wallIndex).filter(Boolean).length;
  }

  function wallIsBroken(wallIndex) {
    return wallBricks(wallIndex).every(Boolean);
  }

  function bonusCleared() {
    return bonusUnlocked() && wallIsBroken(BONUS_WALL_INDEX);
  }

  function preferredDailyWall() {
    for (let w = 0; w < WALL_COUNT; w++) {
      if (!wallIsBroken(w)) return w;
    }
    return 0;
  }

  function totalSolvedToday() {
    let total = 0;
    for (let w = 0; w < WALL_COUNT; w++) {
      for (let b = 0; b < BRICKS_PER_WALL; b++) {
        if (state.walls[w][b]) total++;
      }
    }
    return total;
  }

  function wallsBrokenToday() {
    return countBrokenWalls(state.walls);
  }

  function nextIncompleteWall(afterWall) {
    for (let step = 1; step <= WALL_COUNT; step++) {
      const w = (afterWall + step) % WALL_COUNT;
      if (!wallIsBroken(w)) return w;
    }
    return -1;
  }

  function displayedStreak() {
    const last = state.stats.lastSolvedDate;
    if (!last) return 0;
    const today = todayKey();
    if (last === today || last === yesterdayKey()) return state.stats.streak || 0;
    return 0;
  }

  function registerSolve() {
    const today = todayKey();
    const last = state.stats.lastSolvedDate;
    if (last !== today) {
      if (last && last === yesterdayKey()) {
        state.stats.streak = Math.max(1, (state.stats.streak || 0) + 1);
      } else {
        state.stats.streak = 1;
      }
      state.stats.lastSolvedDate = today;
    }
    state.stats.totalSolved = (state.stats.totalSolved || 0) + 1;
  }

  /* ------------------------------------------------------------------------
     Rendering: daily bar, wall, stats, complete card
     ------------------------------------------------------------------------ */

  function renderSoundButton() {
    soundBtn.innerHTML = PW.icon(state.muted ? 'soundOff' : 'soundOn');
    soundBtn.classList.toggle('is-muted', state.muted);
    soundBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
    soundBtn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    soundBtn.setAttribute('title', state.muted ? 'Sound is off' : 'Sound is on');
  }

  function renderPracticeBar() {
    dailyBar.classList.add('practice-bar');
    const solved = totalSolvedToday();
    dailyBar.innerHTML =
      '<div class="daily-copy">' +
        '<p class="eyebrow">Practice day</p>' +
        '<p class="daily-title">' + dateLabelFromKey(state.date) + ' · ' + solved + ' / ' + TOTAL_PER_DAY + ' puzzles · today is untouched</p>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost btn-small practice-exit" data-exit-practice>Exit practice</button>';
  }

  function renderDailyBar() {
    if (practiceMode) {
      renderPracticeBar();
      return;
    }
    dailyBar.classList.remove('practice-bar');
    const solved = totalSolvedToday();
    const broken = wallsBrokenToday();
    const percent = Math.round((solved / TOTAL_PER_DAY) * 100);
    dailyBar.innerHTML =
      '<div class="daily-copy">' +
        '<p class="eyebrow">' + longDateLabel() + '</p>' +
        '<p class="daily-title">Daily walls · ' + broken + ' of ' + WALL_COUNT + ' broken</p>' +
      '</div>' +
      '<div class="daily-progress">' +
        '<span class="daily-count">' + solved + ' / ' + TOTAL_PER_DAY + '</span>' +
        '<div class="daily-meter" role="progressbar" aria-valuemin="0" aria-valuemax="' + TOTAL_PER_DAY + '" aria-valuenow="' + solved + '" aria-label="Puzzles solved today">' +
          '<span style="width:' + percent + '%"></span>' +
        '</div>' +
      '</div>';
  }

  function renderWeeklyBar() {
    if (practiceMode) return;
    const count = (state.weekly && state.weekly.wallsBroken) || 0;
    const max = TOTAL_PER_DAY;
    const percent = Math.round((count / max) * 100);
    const unlocked = bonusUnlocked();
    const cleared = bonusCleared();
    const viewingBonus = state.activeWall === BONUS_WALL_INDEX && unlocked;
    const tomorrow = !unlocked && weekDayIndex(new Date()) === 5; // Saturday

    let action;
    if (unlocked) {
      const label = viewingBonus ? 'Daily walls' : (cleared ? 'View bonus' : 'Play bonus');
      const cls = viewingBonus || cleared ? 'btn-ghost' : 'btn-primary';
      const aria = viewingBonus
        ? 'Back to daily walls'
        : (cleared ? 'View the cleared weekly bonus wall' : 'Play the weekly bonus wall');
      action =
        '<button type="button" class="btn ' + cls + ' btn-small weekly-bonus-btn" data-bonus-toggle aria-label="' + aria + '">' +
          PW.icon('chest') + '<span>' + label + '</span>' +
        '</button>';
    } else {
      action = '<span class="weekly-lock">' + (tomorrow ? 'Unlocks tomorrow' : 'Unlocks Sunday') + '</span>';
    }

    const title =
      '<span>Weekly bonus wall</span>' +
      (cleared ? '<span class="weekly-done">' + PW.icon('check') + 'Cleared</span>' : '');

    weeklyBar.innerHTML =
      '<div class="weekly-top">' +
        '<span class="weekly-icon" aria-hidden="true">' + PW.icon('chest') + '</span>' +
        '<div class="weekly-copy">' +
          '<p class="weekly-title">' + title + '</p>' +
          '<p class="weekly-sub">Walls broken this week: ' + count + ' / ' + max + '</p>' +
        '</div>' +
        '<div class="weekly-action">' + action + '</div>' +
      '</div>' +
      '<div class="weekly-meter" role="progressbar" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + count + '" aria-label="Daily walls broken this week">' +
        '<span style="width:' + percent + '%"></span>' +
      '</div>';
  }

  function renderStats() {
    if (practiceMode) return;
    const streak = displayedStreak();
    const total = state.stats.totalSolved || 0;
    const broken = wallsBrokenToday();
    statsRow.innerHTML =
      '<div class="stat-card"><span class="stat-value">' + streak + '</span><span class="stat-label">Day streak</span></div>' +
      '<div class="stat-card"><span class="stat-value">' + total + '</span><span class="stat-label">Bricks smashed</span></div>' +
      '<div class="stat-card"><span class="stat-value">' + broken + '/' + WALL_COUNT + '</span><span class="stat-label">Walls broken</span></div>';
  }

  function updateCountdowns() {
    const text = formatCountdown(msUntilMidnight());
    const nodes = document.querySelectorAll('.js-countdown');
    for (let i = 0; i < nodes.length; i++) nodes[i].textContent = text;
  }

  function renderDailyComplete() {
    if (practiceMode) {
      gameArea.innerHTML =
        '<section class="complete-card" aria-label="Practice day complete">' +
          '<div class="complete-art">' + PW.icon('calendar') + '</div>' +
          '<p class="eyebrow">Practice complete</p>' +
          '<h2>This day is cleared.</h2>' +
          '<p>You replayed all ' + TOTAL_PER_DAY + ' puzzles from ' + dateLabelFromKey(state.date) + '. Today\'s progress, streak and totals are untouched.</p>' +
          '<button type="button" class="btn btn-primary btn-wide practice-complete-btn" data-exit-practice>Back to today</button>' +
        '</section>';
      return;
    }
    const solved = totalSolvedToday();
    const streak = displayedStreak();
    const total = state.stats.totalSolved || 0;
    gameArea.innerHTML =
      '<section class="complete-card" aria-label="Daily challenge complete">' +
        '<div class="complete-art">' + PW.icon('wall') + '</div>' +
        '<p class="eyebrow">Daily cleared</p>' +
        '<h2>All three walls are rubble.</h2>' +
        '<p>You smashed all ' + solved + ' puzzles today. Fresh walls arrive at midnight.</p>' +
        '<div class="complete-countdown">' +
          '<strong class="js-countdown">' + formatCountdown(msUntilMidnight()) + '</strong>' +
          '<small>Until fresh walls</small>' +
        '</div>' +
        '<div class="complete-chips">' +
          '<span class="complete-chip">' + streak + '-day streak</span>' +
          '<span class="complete-chip">' + total + ' bricks smashed all-time</span>' +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-wide complete-share" data-share-score>' +
          PW.icon('share') + '<span>Share score card</span>' +
        '</button>' +
      '</section>';
  }

  function buildBoardMarkup(wallIndex, types, solvedArr) {
    let board = '';
    for (let r = 0; r < RECESS_SLOTS.length; r++) {
      const slot = RECESS_SLOTS[r];
      board += '<div class="brick-recess" style="grid-row:' + slot.row + ';grid-column:' + slot.col + '" aria-hidden="true"></div>';
    }
    const bonus = isBonusWall(wallIndex);
    for (let b = 0; b < BRICKS_PER_WALL; b++) {
      const slot = BRICK_SLOTS[b];
      const type = types[b];
      const meta = PW.PUZZLES[type];
      if (!meta) continue;
      const placement = 'grid-row:' + slot.row + ';grid-column:' + slot.col + ' / span 2;';
      if (solvedArr[b]) {
        board +=
          '<div class="brick-gap" style="' + placement + '--type-color:' + meta.accent + '" aria-label="Brick ' + (b + 1) + ', ' + meta.title + ' solved">' +
            '<span class="gap-icon">' + PW.icon(meta.icon) + '</span>' +
          '</div>';
      } else {
        board +=
          '<button type="button" class="brick" data-wall="' + wallIndex + '" data-brick="' + b + '" style="' + placement + '"' +
            ' aria-label="Hidden puzzle brick ' + (b + 1) + ' of ' + BRICKS_PER_WALL + ' on ' + (bonus ? 'the bonus wall' : 'wall ' + (wallIndex + 1)) + '">' +
          '</button>';
      }
    }
    return board;
  }

  function buildPipsMarkup(types, solvedArr) {
    let pips = '';
    for (let b = 0; b < BRICKS_PER_WALL; b++) {
      if (solvedArr[b]) {
        const meta = PW.PUZZLES[types[b]];
        pips += '<span class="progress-pip done" style="--type-color:' + (meta ? meta.accent : 'var(--gold)') + '" title="' + (meta ? meta.title + ' solved' : 'Solved') + '">' + (meta ? PW.icon(meta.icon) : PW.icon('check')) + '</span>';
      } else {
        pips += '<span class="progress-pip" aria-hidden="true"></span>';
      }
    }
    return pips;
  }

  function renderBonusWall() {
    const wallIndex = BONUS_WALL_INDEX;
    const types = getWallTypes(wallIndex);
    const solved = state.weekly.bonusBricks;
    const solvedCount = solvedInWall(wallIndex);
    const wallDone = solvedCount === BRICKS_PER_WALL;
    const board = buildBoardMarkup(wallIndex, types, solved);
    const pips = buildPipsMarkup(types, solved);

    let brokenBar = '';
    if (wallDone) {
      brokenBar =
        '<div class="wall-broken-bar">' +
          '<span class="broken-label">' + PW.icon('check') + ' Bonus wall cleared</span>' +
          '<button type="button" class="btn btn-ghost btn-small" data-bonus-toggle>Daily walls</button>' +
        '</div>';
    }

    const hint = wallDone
      ? 'Bonus wall cleared — seven harder puzzles, zero survivors, and none of them counted toward today\'s 21.'
      : 'A special wall of seven harder puzzles. <strong>Clear all seven — it does not count toward today\'s 21.</strong>';

    gameArea.innerHTML =
      '<section class="wall-wrap bonus-wrap" aria-label="Weekly bonus wall, 7 harder puzzles">' +
        '<div class="wall-card bonus">' +
          '<div class="wall-card-top">' +
            '<span class="wall-plaque">' + PW.icon('chest') + ' ' + (wallDone ? 'Bonus wall · cleared' : 'Bonus wall · 7 harder puzzles') + '</span>' +
            '<span class="wall-count">' + solvedCount + ' of ' + BRICKS_PER_WALL + ' smashed</span>' +
          '</div>' +
          '<div class="wall-frame">' +
            '<div class="brick-board">' + board + '</div>' +
          '</div>' +
          brokenBar +
        '</div>' +
        '<div class="wall-under">' +
          '<div class="brick-progress" role="img" aria-label="' + solvedCount + ' of ' + BRICKS_PER_WALL + ' bonus bricks solved">' + pips + '</div>' +
          '<p class="hint-line">' + hint + '</p>' +
        '</div>' +
        '<button type="button" class="btn btn-ghost btn-wide bonus-back" data-bonus-toggle>' + PW.icon('wall') + '<span>Back to daily walls</span></button>' +
      '</section>';
  }

  function renderGameArea() {
    if (!practiceMode && state.activeWall === BONUS_WALL_INDEX && bonusUnlocked()) {
      renderBonusWall();
      return;
    }
    if (totalSolvedToday() >= TOTAL_PER_DAY) {
      renderDailyComplete();
      return;
    }

    const wallIndex = state.activeWall === BONUS_WALL_INDEX ? 0 : state.activeWall;
    const types = getWallTypes(wallIndex);
    const solved = state.walls[wallIndex];
    const solvedCount = solvedInWall(wallIndex);
    const wallDone = solvedCount === BRICKS_PER_WALL;

    const tabs = [];
    for (let w = 0; w < WALL_COUNT; w++) {
      const wSolved = solvedInWall(w);
      const wDone = wSolved === BRICKS_PER_WALL;
      const isActive = w === wallIndex;
      tabs.push(
        '<button type="button" class="wall-tab' + (isActive ? ' active' : '') + (wDone ? ' done' : '') + '"' +
          ' data-wall-tab="' + w + '"' +
          ' aria-pressed="' + (isActive ? 'true' : 'false') + '"' +
          ' aria-label="Wall ' + (w + 1) + ', ' + (wDone ? 'broken' : wSolved + ' of ' + BRICKS_PER_WALL + ' puzzles solved') + '">' +
          '<span class="tab-top">' +
            '<span class="tab-name">Wall ' + (w + 1) + '</span>' +
            (wDone ? '<span class="tab-check">' + PW.icon('check') + '</span>' : '') +
          '</span>' +
          '<span class="tab-mini">' + (wDone ? 'Broken' : wSolved + ' / ' + BRICKS_PER_WALL) + '</span>' +
          '<span class="tab-progress"><span style="width:' + ((wSolved / BRICKS_PER_WALL) * 100) + '%"></span></span>' +
        '</button>'
      );
    }

    const board = buildBoardMarkup(wallIndex, types, solved);

    let brokenBar = '';
    if (wallDone) {
      const next = nextIncompleteWall(wallIndex);
      brokenBar =
        '<div class="wall-broken-bar">' +
          '<span class="broken-label">' + PW.icon('check') + ' Wall ' + (wallIndex + 1) + ' is rubble</span>' +
          (next !== -1
            ? '<button type="button" class="btn btn-primary btn-small" data-next-wall="' + next + '">Take on Wall ' + (next + 1) + ' ' + PW.icon('arrowRight') + '</button>'
            : '') +
        '</div>';
    }

    const pips = buildPipsMarkup(types, solved);
    const hint = wallDone
      ? 'This wall is history. Pick another wall above, or take on the next one.'
      : 'Tap a brick to reveal its hidden puzzle. <strong>Solve it to smash the brick.</strong>';

    gameArea.innerHTML =
      '<section class="wall-wrap" aria-label="Wall ' + (wallIndex + 1) + ' of ' + WALL_COUNT + '">' +
        '<div class="wall-tabs" role="group" aria-label="Choose a wall">' + tabs.join('') + '</div>' +
        '<div class="wall-card">' +
          '<div class="wall-card-top">' +
            '<span class="wall-plaque">' + PW.icon('wall') + ' ' + (wallDone ? 'Wall ' + (wallIndex + 1) + ' · broken' : 'Wall ' + (wallIndex + 1) + ' · 7 hidden puzzles') + '</span>' +
            '<span class="wall-count">' + solvedCount + ' of ' + BRICKS_PER_WALL + ' smashed</span>' +
          '</div>' +
          '<div class="wall-frame">' +
            '<div class="brick-board">' + board + '</div>' +
          '</div>' +
          brokenBar +
        '</div>' +
        '<div class="wall-under">' +
          '<div class="brick-progress" role="img" aria-label="' + solvedCount + ' of ' + BRICKS_PER_WALL + ' bricks solved on wall ' + (wallIndex + 1) + '">' + pips + '</div>' +
          '<p class="hint-line">' + hint + '</p>' +
        '</div>' +
      '</section>';
  }

  function renderAll() {
    applyTheme();
    renderThemeButton();
    renderSoundButton();
    if (practiceMode) {
      weeklyBar.hidden = true;
      statsRow.hidden = true;
      dailyBar.hidden = false;
      renderPracticeBar();
      renderGameArea();
      updateCountdowns();
      document.body.classList.toggle('modal-open', !!activeModal);
      return;
    }
    weeklyBar.hidden = false;
    statsRow.hidden = false;
    dailyBar.hidden = false;
    renderDailyBar();
    renderWeeklyBar();
    renderGameArea();
    renderStats();
    updateCountdowns();
    document.body.classList.toggle('modal-open', !!activeModal);
  }

  function focusWallTab(wallIndex) {
    const tab = gameArea.querySelector('[data-wall-tab="' + wallIndex + '"]');
    if (tab) tab.focus({ preventScroll: true });
  }

  function focusWallControl(wallIndex) {
    if (practiceMode) {
      focusWallTab(wallIndex);
      return;
    }
    if (wallIndex === BONUS_WALL_INDEX) {
      const bonusBtn = weeklyBar.querySelector('[data-bonus-toggle]');
      if (bonusBtn) bonusBtn.focus({ preventScroll: true });
      return;
    }
    focusWallTab(wallIndex);
  }

  /* ------------------------------------------------------------------------
     Calendar & practice mode
     ------------------------------------------------------------------------ */

  function renderCalendar() {
    const base = practiceMode && savedDailyState ? savedDailyState : state;
    const now = new Date();
    const today = dateKeyFor(now);
    const history = base.history && typeof base.history === 'object' ? base.history : {};
    const todayCount = base.date === today
      ? countBrokenWalls(base.walls)
      : Math.min(WALL_COUNT, Math.max(0, Number(history[today]) || 0));

    const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 13, 12, 0, 0);
    const last = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
    const gridStart = new Date(first.getFullYear(), first.getMonth(), first.getDate(), 12, 0, 0);
    gridStart.setDate(gridStart.getDate() - ((gridStart.getDay() + 6) % 7)); // Monday of that week

    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let html = weekdays.map(function (name) {
      return '<span class="cal-weekday" aria-hidden="true">' + name + '</span>';
    }).join('');

    const cursor = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate(), 12, 0, 0);
    const endTime = last.getTime();
    const firstTime = first.getTime();
    let guard = 0;

    while (cursor.getTime() <= endTime && guard < 60) {
      guard++;
      const key = dateKeyFor(cursor);
      if (cursor.getTime() < firstTime) {
        html += '<span class="cal-day is-empty" aria-hidden="true"></span>';
      } else {
        const isToday = key === today;
        const count = isToday ? todayCount : Math.min(WALL_COUNT, Math.max(0, Number(history[key]) || 0));
        let marks = '<span class="cal-marks' + (count >= WALL_COUNT ? ' full' : '') + '" aria-hidden="true">';
        for (let i = 0; i < WALL_COUNT; i++) marks += '<i' + (i < count ? ' class="on"' : '') + '></i>';
        marks += '</span>';
        const tag = isToday ? 'Today' : cursor.toLocaleDateString(undefined, { month: 'short' });
        const dayNum = String(cursor.getDate());

        if (isToday) {
          html +=
            '<div class="cal-day is-today" role="group" aria-current="date" aria-label="Today, ' + count + ' of ' + WALL_COUNT + ' walls broken">' +
              '<span class="cal-tag">' + tag + '</span>' +
              '<span class="cal-num">' + dayNum + '</span>' +
              marks +
            '</div>';
        } else {
          const practicing = practiceMode && state.date === key;
          const longLabel = cursor.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
          const aria = longLabel + ', ' + count + ' of ' + WALL_COUNT + ' walls broken. ' +
            (practicing ? 'Currently practicing. Tap to restart this practice day.' : 'Replay as practice.');
          html +=
            '<button type="button" class="cal-day' + (practicing ? ' is-practicing' : '') + '" data-practice-date="' + key + '" aria-label="' + aria + '">' +
              '<span class="cal-tag">' + tag + '</span>' +
              '<span class="cal-num">' + dayNum + '</span>' +
              marks +
            '</button>';
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }

    calRange.textContent = formatDayRange(first, last);
    calGrid.innerHTML = html;
  }

  function startPractice(dateKey) {
    if (!dateKey || dateKey >= todayKey()) return;
    if (practiceMode) {
      state = savedDailyState;
      savedDailyState = null;
      practiceMode = false;
    }

    savedDailyState = state;
    practiceMode = true;
    puzzleCache.clear();
    state = {
      date: dateKey,
      walls: defaultWalls(),
      activeWall: 0,
      stats: Object.assign({}, savedDailyState.stats),
      hintsUsed: new Array(WALL_COUNT + 1).fill(0),
      weekly: {
        weekStart: currentWeekStart(),
        wallsBroken: 0,
        unlocked: false,
        bonusBricks: new Array(BRICKS_PER_WALL).fill(false)
      },
      history: {},
      theme: validThemeId(savedDailyState.theme) ? savedDailyState.theme : DEFAULT_THEME,
      muted: savedDailyState.muted
    };

    renderAll();
    focusWallTab(0);
    announce('Practice mode. Replaying ' + dateLabelFromKey(dateKey) + '. Today\'s progress is untouched.');
  }

  function exitPractice() {
    if (!practiceMode || !savedDailyState) return;
    closeAllModals();
    state = savedDailyState;
    savedDailyState = null;
    practiceMode = false;
    puzzleCache.clear();
    renderAll();
    focusWallControl(state.activeWall === BONUS_WALL_INDEX ? BONUS_WALL_INDEX : state.activeWall);
    announce('Back to today.');
  }

  function openCalendar() {
    if (activeModal) return;
    renderCalendar();
    openModal(calendarModal, 'calendar', calendarBtn);
  }

  function closeCalendar() {
    if (!activeModal || activeModal.name !== 'calendar') return;
    closeActiveModal(true);
  }

  function choosePracticeDay(dateKey) {
    if (!dateKey || dateKey >= todayKey()) return;
    if (activeModal && activeModal.name === 'calendar') closeActiveModal(false);
    startPractice(dateKey);
  }

  /* ------------------------------------------------------------------------
     Wall themes
     ------------------------------------------------------------------------ */

  function applyTheme() {
    const id = validThemeId(state.theme) ? state.theme : DEFAULT_THEME;
    document.documentElement.setAttribute('data-theme', id);
  }

  function renderThemeButton() {
    const theme = themeById(validThemeId(state.theme) ? state.theme : DEFAULT_THEME);
    if (themeBtnSwatch) {
      themeBtnSwatch.style.background = 'linear-gradient(145deg, ' + theme.preview.brickA + ', ' + theme.preview.brickB + ')';
      themeBtnSwatch.style.boxShadow = 'inset 0 0 0 1px ' + theme.preview.trim + ', 0 2px 5px rgba(0, 0, 0, 0.3)';
    }
    themeBtn.setAttribute('aria-label', 'Choose wall theme. Current: ' + theme.name);
    themeBtn.setAttribute('title', 'Wall theme: ' + theme.name);
  }

  function renderThemePicker() {
    const current = validThemeId(state.theme) ? state.theme : DEFAULT_THEME;
    themeList.innerHTML = THEMES.map(function (theme) {
      const selected = theme.id === current;
      const p = theme.preview;
      return (
        '<button type="button" class="theme-option' + (selected ? ' selected' : '') + '" data-theme-option="' + theme.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
          '<span class="theme-preview" style="--p-wall-a:' + p.wallA + ';--p-wall-b:' + p.wallB + ';--p-brick-a:' + p.brickA + ';--p-brick-b:' + p.brickB + ';--p-trim:' + p.trim + ';" aria-hidden="true">' +
            '<i></i><i></i><i></i><i></i>' +
          '</span>' +
          '<span class="theme-copy">' +
            '<strong>' + theme.name + '</strong>' +
            '<span>' + theme.blurb + '</span>' +
          '</span>' +
          '<span class="theme-check" aria-hidden="true">' + PW.icon('check') + '</span>' +
        '</button>'
      );
    }).join('');
  }

  function updateThemeSelection() {
    const current = validThemeId(state.theme) ? state.theme : DEFAULT_THEME;
    const options = themeList.querySelectorAll('[data-theme-option]');
    for (let i = 0; i < options.length; i++) {
      const selected = options[i].dataset.themeOption === current;
      options[i].classList.toggle('selected', selected);
      options[i].setAttribute('aria-pressed', selected ? 'true' : 'false');
    }
  }

  function setTheme(id) {
    if (!validThemeId(id)) return;
    state.theme = id;
    if (practiceMode && savedDailyState) savedDailyState.theme = id;
    saveState();
    applyTheme();
    renderThemeButton();
    updateThemeSelection();
    playSfx('select');
    announce('Wall theme set to ' + themeById(id).name + '.');
  }

  function openThemePicker() {
    if (activeModal) return;
    renderThemePicker();
    openModal(themeModal, 'theme', themeBtn);
  }

  function closeThemePicker() {
    if (!activeModal || activeModal.name !== 'theme') return;
    closeActiveModal(true);
  }

  /* ------------------------------------------------------------------------
     Modal plumbing
     ------------------------------------------------------------------------ */

  function openModal(el, name, returnFocusEl) {
    lastFocusBeforeModal = returnFocusEl || document.activeElement;
    activeModal = {
      el: el,
      name: name,
      sheet: el.querySelector('[role="dialog"]')
    };
    el.hidden = false;
    document.body.classList.add('modal-open');
    window.requestAnimationFrame(function () {
      if (!activeModal || activeModal.el !== el) return;
      const sheet = activeModal.sheet;
      if (sheet) sheet.focus({ preventScroll: true });
    });
  }

  function closeActiveModal(restoreFocus) {
    if (!activeModal) return;
    const info = activeModal;
    const returnEl = lastFocusBeforeModal;
    info.el.hidden = true;
    activeModal = null;

    if (info.name === 'puzzle') {
      returnToWallMusic();
      currentBrick = null;
      pzBody.replaceChildren();
      pzStage.classList.remove('is-won');
      pzStage.style.minHeight = '';
      pzBody.hidden = false;
      pzSuccess.hidden = true;
      pzClose.disabled = false;
      pzHint.disabled = true;
      pzHintNote.hidden = true;
      pzHintText.textContent = '';
      pzReset.disabled = false;
      pzDone.disabled = false;
      pzDone.textContent = 'Back to wall';
    }

    lastFocusBeforeModal = null;
    document.body.classList.toggle('modal-open', false);

    if (restoreFocus && returnEl && document.contains(returnEl)) {
      returnEl.focus({ preventScroll: true });
    }
  }

  function focusableIn(container) {
    const selector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const nodes = Array.prototype.slice.call(container.querySelectorAll(selector));
    return nodes.filter(function (el) {
      return el.offsetParent !== null || el === document.activeElement;
    });
  }

  /* ------------------------------------------------------------------------
     Puzzle modal
     ------------------------------------------------------------------------ */

  function findBrickEl(wallIndex, brickIndex) {
    return gameArea.querySelector('.brick[data-wall="' + wallIndex + '"][data-brick="' + brickIndex + '"]');
  }

  function hintsLeftForWall(wallIndex) {
    const used = state.hintsUsed && state.hintsUsed[wallIndex] ? state.hintsUsed[wallIndex] : 0;
    return Math.max(0, HINTS_PER_WALL - used);
  }

  function updatePuzzleHintButton() {
    const cb = currentBrick;
    const left = cb ? hintsLeftForWall(cb.wallIndex) : 0;
    const canHint = !!cb && !cb.won && left > 0 && cb.instance && typeof cb.instance.hint === 'function';
    pzHint.disabled = !canHint;
    pzHint.classList.toggle('is-empty', left <= 0);
    pzHintCount.textContent = String(left);
    if (left > 0) {
      pzHint.setAttribute('aria-label', 'Use this wall\'s free hint, ' + left + ' left');
      pzHint.setAttribute('title', 'One free hint per wall');
    } else {
      pzHint.setAttribute('aria-label', 'No hints left on this wall');
      pzHint.setAttribute('title', 'Hint already used on this wall');
    }
  }

  function useHint() {
    const cb = currentBrick;
    if (!cb || cb.won || !cb.instance || typeof cb.instance.hint !== 'function') return;
    const wall = cb.wallIndex;
    if (hintsLeftForWall(wall) <= 0) {
      updatePuzzleHintButton();
      return;
    }

    // Reserve the wall's hint first: a hint can finish the puzzle and save state immediately.
    if (!Array.isArray(state.hintsUsed)) state.hintsUsed = new Array(WALL_COUNT + 1).fill(0);
    state.hintsUsed[wall] = (state.hintsUsed[wall] || 0) + 1;

    let result = null;
    try {
      result = cb.instance.hint();
    } catch (err) {
      console.error('Hint failed:', err);
      result = null;
    }

    if (!result || result.ok === false) {
      state.hintsUsed[wall] = Math.max(0, (state.hintsUsed[wall] || 1) - 1);
      saveState();
      pzHintText.textContent = (result && result.message) ? result.message : 'No hint available right now.';
      pzHintNote.hidden = false;
      updatePuzzleHintButton();
      return;
    }

    const message = result.message || 'Hint applied.';
    cb.instance.hintMessage = message;
    saveState();
    pzHintText.textContent = message;
    pzHintNote.hidden = false;
    updatePuzzleHintButton();
    if (!cb.won) playSfx('hint');
  }

  function openBrick(wallIndex, brickIndex) {
    if (wallBusy || activeModal) return;
    const hard = isBonusWall(wallIndex);
    if (hard) {
      if (!bonusUnlocked()) return;
      if (!state.weekly || !Array.isArray(state.weekly.bonusBricks) || state.weekly.bonusBricks[brickIndex]) return;
    } else if (!state.walls[wallIndex] || state.walls[wallIndex][brickIndex]) {
      return;
    }

    const types = getWallTypes(wallIndex);
    const type = types[brickIndex];
    const meta = PW.PUZZLES[type];
    if (!meta) return;

    const cacheKey = (hard ? 'bonus|' + state.weekly.weekStart : state.date) + '|' + wallIndex + '|' + brickIndex + '|' + type;
    let instance = puzzleCache.get(cacheKey);
    if (!instance) {
      try {
        instance = meta.create(getBrickSeed(wallIndex, brickIndex, type), {
          sfx: playSfx,
          win: function () { handlePuzzleWin(); }
        }, { hard: hard });
      } catch (err) {
        console.error('Puzzle failed to start:', err);
        toast('That brick is stuck. Try another one.');
        return;
      }
      puzzleCache.set(cacheKey, instance);
    }

    currentBrick = {
      wallIndex: wallIndex,
      brickIndex: brickIndex,
      type: type,
      instance: instance,
      cacheKey: cacheKey,
      won: false
    };

    pzIcon.innerHTML = PW.icon(meta.icon);
    pzIcon.style.setProperty('--accent', meta.accent);
    pzKind.textContent = meta.kind + ' · ' + (hard ? 'Bonus wall' : 'Wall ' + (wallIndex + 1)) + ', brick ' + (brickIndex + 1);
    pzTitle.textContent = meta.title;
    pzInstruction.textContent = hard && meta.hardInstruction ? meta.hardInstruction : meta.instruction;

    pzStage.classList.remove('is-won');
    pzStage.style.minHeight = '';
    pzBody.hidden = false;
    pzSuccess.hidden = true;
    pzClose.disabled = false;
    pzReset.disabled = false;
    pzDone.disabled = false;
    pzDone.textContent = 'Back to wall';
    pzHintNote.hidden = true;
    pzHintText.textContent = '';
    pzBody.replaceChildren(instance.el);
    updatePuzzleHintButton();
    if (instance.hintMessage) {
      pzHintText.textContent = instance.hintMessage;
      pzHintNote.hidden = false;
    }

    openModal(puzzleModal, 'puzzle', findBrickEl(wallIndex, brickIndex));
    playSfx('open');
    startPuzzleMusic(type);
  }

  function closePuzzleModal(fromWin) {
    if (!activeModal || activeModal.name !== 'puzzle') return;
    if (currentBrick && currentBrick.won && !fromWin) return;
    const restoreEl = fromWin ? null : lastFocusBeforeModal;
    closeActiveModal(false);
    if (restoreEl && document.contains(restoreEl)) restoreEl.focus({ preventScroll: true });
  }

  function showPuzzleSuccess(meta, solvedNow) {
    pzStage.style.minHeight = pzStage.getBoundingClientRect().height + 'px';
    pzStage.classList.add('is-won');
    pzBody.hidden = true;
    pzSuccess.hidden = false;
    pzSuccessBadge.innerHTML = PW.icon('check');
    pzSuccessTitle.textContent = meta.title + ' solved!';
    if (solvedNow >= BRICKS_PER_WALL) {
      pzSuccessText.textContent = 'That was the last brick. The whole wall is coming down.';
    } else if (solvedNow === BRICKS_PER_WALL - 1) {
      pzSuccessText.textContent = 'Six bricks down — one more and the wall falls.';
    } else {
      pzSuccessText.textContent = 'Brick smashed. ' + (BRICKS_PER_WALL - solvedNow) + ' bricks still standing on this wall.';
    }
    pzClose.disabled = true;
    pzHint.disabled = true;
    pzReset.disabled = true;
    pzDone.disabled = true;
    pzDone.textContent = 'Shattering brick…';
  }

  function handlePuzzleWin() {
    const cb = currentBrick;
    if (!cb || cb.won) return;

    const hard = isBonusWall(cb.wallIndex);
    if (hard) {
      if (!bonusUnlocked() || !state.weekly || !Array.isArray(state.weekly.bonusBricks)) return;
      if (state.weekly.bonusBricks[cb.brickIndex]) return;
      cb.won = true;
      state.weekly.bonusBricks[cb.brickIndex] = true;
    } else {
      if (!state.walls[cb.wallIndex] || state.walls[cb.wallIndex][cb.brickIndex]) return;
      cb.won = true;
      state.walls[cb.wallIndex][cb.brickIndex] = true;
      if (solvedInWall(cb.wallIndex) === BRICKS_PER_WALL) {
        state.weekly.wallsBroken = Math.min(TOTAL_PER_DAY, (state.weekly.wallsBroken || 0) + 1);
      }
    }

    state.activeWall = cb.wallIndex;
    registerSolve();
    saveState();

    const meta = PW.PUZZLES[cb.type];
    const solvedNow = solvedInWall(cb.wallIndex);
    showPuzzleSuccess(meta, solvedNow);
    stopPuzzleMusic(0.35);
    playSfx('solve');
    renderDailyBar();
    renderWeeklyBar();
    renderStats();
    announce('Brick smashed. ' + meta.title + ' solved.');

    window.clearTimeout(winTimer);
    winTimer = window.setTimeout(function () {
      winTimer = null;
      const captured = currentBrick;
      if (!captured) return;
      const w = captured.wallIndex;
      const b = captured.brickIndex;
      const type = captured.type;
      const cacheKey = captured.cacheKey;
      closePuzzleModal(true);
      puzzleCache.delete(cacheKey);
      finishBrickSmash(w, b, type);
    }, prefersReduced ? 650 : 1150);
  }

  function finishBrickSmash(wallIndex, brickIndex, type) {
    wallBusy = true;
    const brickEl = findBrickEl(wallIndex, brickIndex);
    const rect = brickEl ? brickEl.getBoundingClientRect() : null;
    if (rect) spawnDebris(rect);
    if (brickEl) brickEl.classList.add('shattering');
    playSfx('break');

    window.clearTimeout(smashTimer);
    smashTimer = window.setTimeout(function () {
      smashTimer = null;
      wallBusy = false;
      const wallDone = wallIsBroken(wallIndex);
      renderAll();
      if (wallDone) {
        openWallComplete(wallIndex);
      } else {
        focusWallControl(wallIndex);
      }
    }, prefersReduced ? 60 : 450);
  }

  /* ------------------------------------------------------------------------
     Shareable daily score card
     ------------------------------------------------------------------------ */

  function buildShareCard() {
    const broken = wallsBrokenToday();
    const bricks = totalSolvedToday();
    const streak = displayedStreak();
    return [
      'Puzzle Walls · ' + longDateLabel(),
      'Walls broken: ' + broken + '/' + WALL_COUNT,
      'Bricks smashed: ' + bricks + '/' + TOTAL_PER_DAY,
      'Streak: ' + streak + (streak === 1 ? ' day' : ' days')
    ].join('\n');
  }

  function fallbackCopyText(text) {
    const previous = document.activeElement;
    let ok = false;
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus();
      area.select();
      ok = document.execCommand('copy');
      document.body.removeChild(area);
    } catch (err) {
      ok = false;
    }
    if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
      previous.focus({ preventScroll: true });
    }
    return ok;
  }

  function copyShareCard(text) {
    function finish(ok) {
      if (ok) {
        toast('Score card copied — paste it anywhere.');
        announce('Score card copied to clipboard.');
      } else {
        toast('Could not copy the score card.');
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        finish(true);
      }).catch(function () {
        finish(fallbackCopyText(text));
      });
      return;
    }
    finish(fallbackCopyText(text));
  }

  function shareScoreCard() {
    const text = buildShareCard();
    if (navigator.share) {
      try {
        const result = navigator.share({
          title: 'Puzzle Walls score card',
          text: text
        });
        if (result && typeof result.then === 'function') {
          result.then(function () {
            announce('Score card shared.');
          }).catch(function (err) {
            if (err && err.name === 'AbortError') return;
            copyShareCard(text);
          });
        }
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    copyShareCard(text);
  }

  /* ------------------------------------------------------------------------
     Wall complete celebration
     ------------------------------------------------------------------------ */

  function openWallComplete(wallIndex) {
    wcShare.hidden = practiceMode;

    if (isBonusWall(wallIndex)) {
      wcEyebrow.textContent = 'Bonus wall cleared';
      wcIcon.innerHTML = PW.icon('chest');
      wcTitle.textContent = 'Seven harder bricks, zero survivors.';
      wcText.textContent = 'Weekly bonus wall demolished — and it does not count toward today\'s 21 daily puzzles.';
      wcPrimary.textContent = 'Back to the wall';
      wcSecondary.hidden = true;
      wcPrimary.dataset.nextWall = '';
      wcPrimary.dataset.allDone = 'false';
      wcPrimary.dataset.bonusDone = 'true';
      wcPrimary.dataset.exitPractice = 'false';

      openModal(wallComplete, 'celebrate', null);
      if (!prefersReduced) launchConfetti();
      playSfx('victory');
      return;
    }

    if (practiceMode) {
      const pNext = nextIncompleteWall(wallIndex);
      const pAllDone = totalSolvedToday() >= TOTAL_PER_DAY;
      wcEyebrow.textContent = pAllDone ? 'Practice day cleared' : 'Practice wall ' + (wallIndex + 1) + ' broken';
      wcIcon.innerHTML = PW.icon(pAllDone ? 'wall' : 'check');
      if (pAllDone) {
        wcTitle.textContent = 'You cleared this practice day.';
        wcText.textContent = 'All 21 puzzles replayed. Today\'s progress, streak and totals are untouched.';
        wcPrimary.textContent = 'Back to today';
        wcSecondary.hidden = true;
        wcPrimary.dataset.nextWall = '';
        wcPrimary.dataset.allDone = 'false';
        wcPrimary.dataset.exitPractice = 'true';
      } else {
        wcTitle.textContent = 'Seven bricks, zero survivors.';
        wcText.textContent = 'Practice Wall ' + (wallIndex + 1) + ' is rubble.' +
          (pNext !== -1 ? ' Practice Wall ' + (pNext + 1) + ' is waiting.' : '');
        wcPrimary.textContent = pNext !== -1 ? 'Take on Wall ' + (pNext + 1) : 'Done';
        wcSecondary.hidden = false;
        wcSecondary.textContent = 'Stay on this wall';
        wcPrimary.dataset.nextWall = pNext !== -1 ? String(pNext) : '';
        wcPrimary.dataset.allDone = 'false';
        wcPrimary.dataset.exitPractice = 'false';
      }
      wcPrimary.dataset.bonusDone = 'false';

      openModal(wallComplete, 'celebrate', null);
      if (!prefersReduced) launchConfetti();
      playSfx(pAllDone ? 'victory' : 'wall');
      return;
    }

    const next = nextIncompleteWall(wallIndex);
    const allDone = totalSolvedToday() >= TOTAL_PER_DAY;
    const wallNo = wallIndex + 1;

    wcEyebrow.textContent = 'Wall ' + wallNo + ' broken';
    wcIcon.innerHTML = PW.icon(allDone ? 'wall' : 'check');

    if (allDone) {
      wcTitle.textContent = 'All three walls are rubble.';
      wcText.textContent = 'Twenty-one puzzles, twenty-one smashed bricks. That is today\'s limit — come back after midnight for three fresh walls.';
      wcPrimary.textContent = 'See today\'s tally';
      wcSecondary.hidden = true;
    } else {
      wcTitle.textContent = 'Seven bricks, zero survivors.';
      wcText.textContent = 'Wall ' + wallNo + ' is officially rubble — seven puzzles solved. ' +
        (next !== -1 ? 'Wall ' + (next + 1) + ' is waiting.' : '');
      wcPrimary.textContent = next !== -1 ? 'Take on Wall ' + (next + 1) : 'Done for now';
      wcSecondary.hidden = false;
      wcSecondary.textContent = next !== -1 ? 'Stay on this wall' : 'Close';
    }

    wcPrimary.dataset.nextWall = next !== -1 ? String(next) : '';
    wcPrimary.dataset.allDone = allDone ? 'true' : 'false';
    wcPrimary.dataset.bonusDone = 'false';
    wcPrimary.dataset.exitPractice = 'false';

    openModal(wallComplete, 'celebrate', null);
    if (!prefersReduced) launchConfetti();
    playSfx(allDone ? 'victory' : 'wall');
  }

  function dismissCelebration() {
    if (!activeModal || activeModal.name !== 'celebrate') return;
    closeActiveModal(false);
    focusWallControl(state.activeWall);
  }

  /* ------------------------------------------------------------------------
     Wall selection & event handlers
     ------------------------------------------------------------------------ */

  function selectWall(index) {
    if (wallBusy) return;
    if (!Number.isInteger(index) || index < 0 || index > BONUS_WALL_INDEX) return;
    if (index === BONUS_WALL_INDEX && !bonusUnlocked()) return;
    if (state.activeWall === index) return;
    state.activeWall = index;
    saveState();
    playSfx('tap');
    renderWeeklyBar();
    renderGameArea();
    focusWallControl(index);
  }

  function toggleBonusWall() {
    if (wallBusy) return;
    if (state.activeWall === BONUS_WALL_INDEX) {
      selectWall(preferredDailyWall());
    } else if (bonusUnlocked()) {
      selectWall(BONUS_WALL_INDEX);
    }
  }

  gameArea.addEventListener('click', function (event) {
    if (event.target.closest('[data-share-score]')) {
      shareScoreCard();
      return;
    }
    if (event.target.closest('[data-exit-practice]')) {
      exitPractice();
      return;
    }
    if (event.target.closest('[data-bonus-toggle]')) {
      toggleBonusWall();
      return;
    }
    const next = event.target.closest('[data-next-wall]');
    if (next) {
      selectWall(Number(next.dataset.nextWall));
      return;
    }
    const tab = event.target.closest('[data-wall-tab]');
    if (tab) {
      selectWall(Number(tab.dataset.wallTab));
      return;
    }
    const brick = event.target.closest('.brick');
    if (brick) {
      openBrick(Number(brick.dataset.wall), Number(brick.dataset.brick));
    }
  });

  weeklyBar.addEventListener('click', function (event) {
    if (event.target.closest('[data-bonus-toggle]')) toggleBonusWall();
  });

  gameArea.addEventListener('keydown', function (event) {
    const tab = event.target.closest('[data-wall-tab]');
    if (!tab) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const current = Number(tab.dataset.wallTab);
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    selectWall((current + direction + WALL_COUNT) % WALL_COUNT);
  });

  // Puzzle modal buttons and backdrop.
  pzClose.addEventListener('click', function () { closePuzzleModal(false); });
  pzDone.addEventListener('click', function () { closePuzzleModal(false); });
  pzHint.addEventListener('click', useHint);
  pzReset.addEventListener('click', function () {
    if (!currentBrick || currentBrick.won) return;
    currentBrick.instance.reset();
    currentBrick.instance.hintMessage = '';
    pzHintNote.hidden = true;
    pzHintText.textContent = '';
    updatePuzzleHintButton();
    playSfx('select');
  });
  puzzleModal.querySelector('.modal-backdrop').addEventListener('click', function () {
    closePuzzleModal(false);
  });

  // Celebration buttons and backdrop.
  wcPrimary.addEventListener('click', function () {
    if (wcPrimary.dataset.exitPractice === 'true') {
      closeActiveModal(false);
      exitPractice();
      return;
    }
    if (wcPrimary.dataset.bonusDone === 'true') {
      closeActiveModal(false);
      renderAll();
      focusWallControl(state.activeWall === BONUS_WALL_INDEX ? BONUS_WALL_INDEX : preferredDailyWall());
      return;
    }
    const allDone = wcPrimary.dataset.allDone === 'true';
    const next = wcPrimary.dataset.nextWall === '' ? -1 : Number(wcPrimary.dataset.nextWall);
    closeActiveModal(false);
    if (allDone) return;
    if (next !== -1) {
      state.activeWall = next;
      saveState();
      renderAll();
      focusWallTab(next);
      playSfx('tap');
    }
  });
  wcSecondary.addEventListener('click', dismissCelebration);
  wcShare.addEventListener('click', shareScoreCard);
  wallComplete.querySelector('.modal-backdrop').addEventListener('click', dismissCelebration);

  // Help modal.
  function openHelp() {
    if (activeModal) return;
    openModal(helpModal, 'help', helpBtn);
  }
  function closeHelp() {
    if (!activeModal || activeModal.name !== 'help') return;
    closeActiveModal(true);
  }
  helpBtn.addEventListener('click', openHelp);
  helpClose.addEventListener('click', closeHelp);
  helpDone.addEventListener('click', closeHelp);
  helpModal.querySelector('.modal-backdrop').addEventListener('click', closeHelp);

  // Calendar modal.
  calendarBtn.addEventListener('click', openCalendar);
  calClose.addEventListener('click', closeCalendar);
  calDone.addEventListener('click', closeCalendar);
  calendarModal.querySelector('.modal-backdrop').addEventListener('click', closeCalendar);
  calGrid.addEventListener('click', function (event) {
    const dayBtn = event.target.closest('[data-practice-date]');
    if (dayBtn) choosePracticeDay(dayBtn.dataset.practiceDate);
  });

  // Theme picker modal.
  themeBtn.addEventListener('click', openThemePicker);
  themeClose.addEventListener('click', closeThemePicker);
  themeDone.addEventListener('click', closeThemePicker);
  themeModal.querySelector('.modal-backdrop').addEventListener('click', closeThemePicker);
  themeList.addEventListener('click', function (event) {
    const option = event.target.closest('[data-theme-option]');
    if (option) setTheme(option.dataset.themeOption);
  });

  dailyBar.addEventListener('click', function (event) {
    if (event.target.closest('[data-exit-practice]')) exitPractice();
  });

  // Sound toggle.
  soundBtn.addEventListener('click', function () {
    const muted = !state.muted;
    state.muted = muted;
    if (practiceMode && savedDailyState) savedDailyState.muted = muted;
    saveState();
    renderSoundButton();
    if (muted) {
      stopPuzzleMusic(0.1);
    } else {
      getAudio();
      playSfx('good');
      if (activeModal && activeModal.name === 'puzzle' && currentBrick) {
        startPuzzleMusic(currentBrick.type);
      } else {
        startWallMusic();
      }
    }
  });

  // Global keyboard: Escape closes the top modal; Tab stays inside it.
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && activeModal) {
      event.preventDefault();
      if (activeModal.name === 'puzzle') closePuzzleModal(false);
      else if (activeModal.name === 'help') closeHelp();
      else if (activeModal.name === 'calendar') closeCalendar();
      else if (activeModal.name === 'theme') closeThemePicker();
      else if (activeModal.name === 'celebrate') dismissCelebration();
      return;
    }

    if (event.key !== 'Tab' || !activeModal) return;
    const modal = activeModal.el;
    const focusables = focusableIn(modal);
    if (!focusables.length) {
      event.preventDefault();
      if (activeModal.sheet) activeModal.sheet.focus({ preventScroll: true });
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const sheet = activeModal.sheet;
    const inside = modal.contains(document.activeElement);
    if (!inside || document.activeElement === sheet) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus({ preventScroll: true });
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  });

  /* ------------------------------------------------------------------------
     Day rollover
     ------------------------------------------------------------------------ */

  function closeAllModals() {
    if (!activeModal) return;
    closeActiveModal(false);
  }

  function startNewDay(newKey) {
    window.clearTimeout(winTimer);
    winTimer = null;
    window.clearTimeout(smashTimer);
    smashTimer = null;
    wallBusy = false;

    closeAllModals();

    const stats = state.stats;
    const muted = state.muted;
    const theme = validThemeId(state.theme) ? state.theme : DEFAULT_THEME;
    const history = sanitizeHistory(state.history);
    if (state.date) {
      history[state.date] = Math.min(WALL_COUNT, Math.max(Number(history[state.date]) || 0, countBrokenWalls(state.walls)));
    }
    const oldWeekly = state.weekly;
    const weekStart = currentWeekStart();
    const sameWeek = !!(oldWeekly && oldWeekly.weekStart === weekStart);
    const weekly = sameWeek ? oldWeekly : freshWeekly();
    if (isSeventhDay(new Date())) weekly.unlocked = true;
    const bonusJustUnlocked = weekly.unlocked && (!sameWeek || !oldWeekly.unlocked);

    state = freshDay(newKey);
    state.stats = stats;
    state.muted = muted;
    state.theme = theme;
    state.weekly = weekly;
    state.history = history;
    puzzleCache.clear();

    saveState();
    renderAll();
    if (bonusJustUnlocked) {
      toast('Fresh walls are here — the weekly bonus wall is unlocked!');
      announce('A new day. Three fresh walls, twenty-one new puzzles, and the weekly bonus wall is unlocked.');
    } else {
      toast('Fresh walls just arrived — 21 new puzzles await.');
      announce('A new day. Three fresh walls and twenty-one new puzzles.');
    }
  }

  function tick() {
    const key = todayKey();
    const baseDate = practiceMode && savedDailyState ? savedDailyState.date : state.date;
    if (key !== baseDate) {
      if (practiceMode) {
        closeAllModals();
        state = savedDailyState;
        savedDailyState = null;
        practiceMode = false;
        puzzleCache.clear();
      }
      startNewDay(key);
      return;
    }
    updateCountdowns();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopPuzzleMusic(0.15);
    } else {
      tick();
      if (activeModal && activeModal.name === 'puzzle' && currentBrick) {
        startPuzzleMusic(currentBrick.type);
      } else {
        startWallMusic();
      }
    }
  });

  window.addEventListener('pagehide', function () {
    stopPuzzleMusic(0.05);
  });

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  function init() {
    calendarBtn.innerHTML = PW.icon('calendar');
    calClose.innerHTML = PW.icon('close');
    themeBtnIcon.innerHTML = PW.icon('roller');
    themeClose.innerHTML = PW.icon('close');
    helpBtn.innerHTML = PW.icon('help');
    pzClose.innerHTML = PW.icon('close');
    helpClose.innerHTML = PW.icon('close');
    pzHintIcon.innerHTML = PW.icon('bulb');
    pzHintNoteIcon.innerHTML = PW.icon('bulb');
    pzReset.innerHTML = PW.icon('reset') + '<span>Restart</span>';
    pzReset.setAttribute('aria-label', 'Restart this puzzle');
    pzDone.setAttribute('aria-label', 'Close puzzle and go back to the wall');
    pzSuccessBadge.innerHTML = PW.icon('check');
    wcIcon.innerHTML = PW.icon('check');
    wcShareIcon.innerHTML = PW.icon('share');

    helpTypes.innerHTML = TYPES.map(function (type) {
      const meta = PW.PUZZLES[type];
      return (
        '<li class="help-type" style="--accent:' + meta.accent + '">' +
          '<span class="help-type-icon">' + PW.icon(meta.icon) + '</span>' +
          '<div class="help-type-copy">' +
            '<strong>' + meta.title + ' · ' + meta.kind + '</strong>' +
            '<span>' + meta.how + '</span>' +
          '</div>' +
        '</li>'
      );
    }).join('');

    renderAll();

    if (state.date !== todayKey()) {
      // Extremely unlikely, but keeps midnight rollover honest.
      startNewDay(todayKey());
    }

    startWallMusic();
    unlockAudioOnFirstGesture();
    window.setInterval(tick, 1000);
  }

  function unlockAudioOnFirstGesture() {
    function unlock() {
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      if (state.muted) return;
      getAudio();
      if (activeModal && activeModal.name === 'puzzle' && currentBrick) {
        startPuzzleMusic(currentBrick.type);
      } else {
        startWallMusic();
      }
    }
    document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    document.addEventListener('keydown', unlock, { capture: true });
  }

  init();
})();
