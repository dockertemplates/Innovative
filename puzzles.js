/* ==========================================================================
   Puzzle Walls — the seven hidden puzzles
   Each puzzle is generated from a seed, so a brick always holds the same
   puzzle for the whole day. No dependencies, no network, no build step.
   ========================================================================== */

(function () {
  'use strict';

  const PW = (window.PW = window.PW || {});

  /* ------------------------------------------------------------------------
     Icons (24 × 24 line icons, drawn inline so the game works offline)
     ------------------------------------------------------------------------ */

  const ICONS = {
    sudoku: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',
    bulb: '<path d="M9 18h6M10.2 21.5h3.6M12 2.4a6.6 6.6 0 0 0-3.9 11.9c.7.5 1.1 1.2 1.1 2v.2h5.6v-.2c0-.8.4-1.5 1.1-2A6.6 6.6 0 0 0 12 2.4Z"/>',
    key: '<circle cx="8" cy="15.5" r="4.2"/><path d="M11.2 12.4 19.5 4M16.2 7.3l2.6 2.6M13.8 9.7l2.1 2.1"/>',
    mine: '<circle cx="11" cy="14" r="6.7"/><path d="M15.8 9.2 19 6M17.2 3.1v3M20.9 7.8h-3M8.6 10.8l1.7 1.7"/>',
    domino: '<rect x="4.5" y="2.5" width="15" height="19" rx="3"/><path d="M4.5 12h15"/><circle cx="12" cy="7.3" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none"/>',
    nonogram: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><rect x="3.4" y="3.4" width="5.2" height="5.2" rx="1" fill="currentColor" stroke="none"/><rect x="9.4" y="9.4" width="5.2" height="5.2" rx="1" fill="currentColor" stroke="none"/><rect x="15.4" y="15.4" width="5.2" height="5.2" rx="1" fill="currentColor" stroke="none"/>',
    crown: '<path d="M3.5 8.5 7 12l5-7 5 7 3.5-3.5-1.8 10H5.3L3.5 8.5Z"/><path d="M5.3 18.5h13.4"/>',
    tower: '<path d="M3.5 20.5h17"/><path d="M6.5 20.5V8M12 20.5V8M17.5 20.5V8"/><rect x="4" y="15.5" width="5" height="2.4" rx="1.2" fill="currentColor" stroke="none"/><rect x="4.8" y="12.2" width="3.4" height="2.4" rx="1.2" fill="currentColor" stroke="none"/><rect x="5.6" y="8.9" width="1.8" height="2.4" rx="0.9" fill="currentColor" stroke="none"/>',
    slide: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><path d="M13.5 17.2h7.3M18.4 14.6l2.6 2.6-2.6 2.6"/>',
    pipes: '<path d="M3 7h5.5A2.5 2.5 0 0 1 11 9.5v5a2.5 2.5 0 0 0 2.5 2.5H21"/><circle cx="3" cy="7" r="1.6" fill="currentColor" stroke="none"/><circle cx="21" cy="17" r="1.6" fill="currentColor" stroke="none"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    soundOn: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.4a8 8 0 0 1 0 11.2"/>',
    soundOff: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.8"/><circle cx="12" cy="16.9" r="0.9" fill="currentColor" stroke="none"/>',
    wall: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9.3h18M3 14.6h18M9 4v5.3M15 4v5.3M6 9.3v5.3M12 9.3v5.3M18 9.3v5.3M9 14.6V20M15 14.6V20"/>',
    chest: '<rect x="3.5" y="10" width="17" height="10" rx="2"/><path d="M4 10a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3M3.5 13h17"/><rect x="10.3" y="11.2" width="3.4" height="3.4" rx="0.8"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>',
    roller: '<rect x="3.5" y="3.5" width="14" height="6.5" rx="2"/><path d="M17.5 7h2A1.5 1.5 0 0 1 21 8.5v2a1.5 1.5 0 0 1-1.5 1.5H12a1.5 1.5 0 0 0-1.5 1.5V15"/><rect x="8.5" y="14.5" width="4" height="7" rx="1.5"/>',
    share: '<path d="M12 15V3.5M8 7.5l4-4 4 4"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/>',
    reset: '<path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3"/><path d="M3.5 4.2v5h5"/>',
    check: '<path d="M4.5 12.6l4.8 4.8L19.5 7"/>',
    arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    heart: '<path d="M12 20.3S4 15.2 4 9.4A4.2 4.2 0 0 1 12 7.1a4.2 4.2 0 0 1 8 2.3c0 5.8-8 10.9-8 10.9Z" fill="currentColor" stroke="none"/>',
    bolt: '<path d="M13.4 2.2 4.8 13.4h6.3l-1 8.4 9.1-12.1h-6.6l.8-7.5Z" fill="currentColor" stroke="none"/>',
    erase: '<path d="M9 6h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-6-6 6-6Z"/><path d="M12.5 10l5 4M17.5 10l-5 4"/>'
  };

  function icon(name, extraClass) {
    const body = ICONS[name] || ICONS.help;
    return '<svg class="icon' + (extraClass ? ' ' + extraClass : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  PW.icon = icon;

  /* ------------------------------------------------------------------------
     Seeded randomness
     ------------------------------------------------------------------------ */

  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return h >>> 0;
    };
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  PW.rngFromSeed = function (seed) {
    return mulberry32(xmur3(String(seed))());
  };

  PW.shuffle = function (array, rng) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  PW.randInt = function (rng, n) {
    return Math.floor(rng() * n);
  };

  /* ------------------------------------------------------------------------
     Small shared helpers
     ------------------------------------------------------------------------ */

  function makeRoot(className) {
    const root = document.createElement('div');
    root.className = 'pz-root ' + className;
    return root;
  }

  function setStatus(el, text, tone) {
    if (!el) return;
    el.textContent = text;
    el.classList.remove('good', 'bad');
    if (tone) el.classList.add(tone);
  }

  function cue(api, name) {
    if (api && typeof api.sfx === 'function') {
      try {
        api.sfx(name);
      } catch (err) {
        /* sound is a nice-to-have */
      }
    }
  }

  function declareWin(api) {
    if (api && typeof api.win === 'function') api.win();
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

  /* ========================================================================
     1. Mini Sudoku — "Number Grid"
     ======================================================================== */

  function countBits4(mask) {
    let c = 0;
    for (let i = 0; i < 4; i++) if (mask & (1 << i)) c++;
    return c;
  }

  function sudokuCount(grid, limit) {
    const work = grid.map(function (row) { return row.slice(); });
    let count = 0;

    function candidateMask(r, c) {
      let used = 0;
      for (let i = 0; i < 4; i++) {
        if (work[r][i]) used |= 1 << (work[r][i] - 1);
        if (work[i][c]) used |= 1 << (work[i][c] - 1);
      }
      const br = (r >> 1) << 1;
      const bc = (c >> 1) << 1;
      for (let rr = br; rr < br + 2; rr++) {
        for (let cc = bc; cc < bc + 2; cc++) {
          if (work[rr][cc]) used |= 1 << (work[rr][cc] - 1);
        }
      }
      return used;
    }

    function search() {
      let bestR = -1;
      let bestC = -1;
      let bestMask = 0;
      let bestCount = 9;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (work[r][c]) continue;
          const mask = candidateMask(r, c);
          const n = 4 - countBits4(mask);
          if (n === 0) return false;
          if (n < bestCount) {
            bestCount = n;
            bestR = r;
            bestC = c;
            bestMask = mask;
          }
        }
      }
      if (bestR === -1) {
        count++;
        return count >= limit;
      }
      for (let v = 1; v <= 4; v++) {
        if (bestMask & (1 << (v - 1))) continue;
        work[bestR][bestC] = v;
        if (search()) return true;
        work[bestR][bestC] = 0;
      }
      return false;
    }

    search();
    return count;
  }

  function sudokuGenerate(rng) {
    const base = [
      [1, 2, 3, 4],
      [3, 4, 1, 2],
      [2, 1, 4, 3],
      [4, 3, 2, 1]
    ];

    const digits = PW.shuffle([1, 2, 3, 4], rng);
    const full = base.map(function (row) {
      return row.map(function (v) { return digits[v - 1]; });
    });

    const rowOrder = [];
    const bands = rng() < 0.5 ? [[0, 1], [2, 3]] : [[2, 3], [0, 1]];
    bands.forEach(function (band) {
      const pair = rng() < 0.5 ? band : [band[1], band[0]];
      rowOrder.push(pair[0], pair[1]);
    });

    const colOrder = [];
    const stacks = rng() < 0.5 ? [[0, 1], [2, 3]] : [[2, 3], [0, 1]];
    stacks.forEach(function (stack) {
      const pair = rng() < 0.5 ? stack : [stack[1], stack[0]];
      colOrder.push(pair[0], pair[1]);
    });

    const grid = rowOrder.map(function (r) {
      return colOrder.map(function (c) { return full[r][c]; });
    });

    const puzzle = grid.map(function (row) { return row.slice(); });
    const cells = PW.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], rng);
    let givens = 16;

    for (let k = 0; k < cells.length; k++) {
      if (givens <= 7) break;
      const idx = cells[k];
      const r = idx >> 2;
      const c = idx & 3;
      const saved = puzzle[r][c];
      puzzle[r][c] = 0;
      if (sudokuCount(puzzle, 2) !== 1) {
        puzzle[r][c] = saved;
      } else {
        givens--;
      }
    }

    return { puzzle: puzzle, solution: grid };
  }

  function createSudoku(seed, api) {
    const rng = PW.rngFromSeed(seed);
    const generated = sudokuGenerate(rng);
    const puzzle = generated.puzzle;
    const solution = generated.solution;

    const root = makeRoot('sudoku-root');
    root.innerHTML =
      '<div class="sudoku-grid" role="group" aria-label="Mini Sudoku grid"></div>' +
      '<div class="pz-status" data-status></div>' +
      '<div class="sd-pad" role="group" aria-label="Number pad">' +
        '<button type="button" class="sd-key" data-digit="1">1</button>' +
        '<button type="button" class="sd-key" data-digit="2">2</button>' +
        '<button type="button" class="sd-key" data-digit="3">3</button>' +
        '<button type="button" class="sd-key" data-digit="4">4</button>' +
        '<button type="button" class="sd-key sd-erase" data-digit="0" aria-label="Erase selected tile">' + icon('erase') + '</button>' +
      '</div>';

    const gridEl = root.querySelector('.sudoku-grid');
    const statusEl = root.querySelector('[data-status]');
    const cells = [
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null],
      [null, null, null, null]
    ];

    for (let br = 0; br < 2; br++) {
      for (let bc = 0; bc < 2; bc++) {
        const box = document.createElement('div');
        box.className = 'sd-box';
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 2; c++) {
            const rr = br * 2 + r;
            const cc = bc * 2 + c;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'sd-cell';
            b.dataset.r = String(rr);
            b.dataset.c = String(cc);
            if (puzzle[rr][cc]) {
              b.classList.add('given');
              b.textContent = String(puzzle[rr][cc]);
              b.disabled = true;
            }
            cells[rr][cc] = b;
            box.appendChild(b);
          }
        }
        gridEl.appendChild(box);
      }
    }

    let user = puzzle.map(function (row) { return row.slice(); });
    let selected = null;
    let hintCell = null;
    let done = false;

    function firstEmpty() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (!puzzle[r][c] && !user[r][c]) return { r: r, c: c };
        }
      }
      return null;
    }

    function nextEmptyAfter(r, c) {
      const start = r * 4 + c;
      for (let k = 1; k < 16; k++) {
        const idx = (start + k) % 16;
        const rr = idx >> 2;
        const cc = idx & 3;
        if (!puzzle[rr][cc] && !user[rr][cc]) return { r: rr, c: cc };
      }
      return null;
    }

    function conflictMap() {
      const bad = [
        [false, false, false, false],
        [false, false, false, false],
        [false, false, false, false],
        [false, false, false, false]
      ];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const v = user[r][c];
          if (!v) continue;
          for (let cc = 0; cc < 4; cc++) {
            if (cc !== c && user[r][cc] === v) {
              bad[r][c] = true;
              bad[r][cc] = true;
            }
          }
          for (let rr = 0; rr < 4; rr++) {
            if (rr !== r && user[rr][c] === v) {
              bad[r][c] = true;
              bad[rr][c] = true;
            }
          }
          const br = (r >> 1) << 1;
          const bc = (c >> 1) << 1;
          for (let rr = br; rr < br + 2; rr++) {
            for (let cc = bc; cc < bc + 2; cc++) {
              if ((rr !== r || cc !== c) && user[rr][cc] === v) {
                bad[r][c] = true;
                bad[rr][cc] = true;
              }
            }
          }
        }
      }
      return bad;
    }

    function hasConflict(bad) {
      return bad.some(function (row) { return row.some(Boolean); });
    }

    function render() {
      const bad = conflictMap();
      const anyBad = hasConflict(bad);
      let remaining = 0;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const b = cells[r][c];
          const given = !!puzzle[r][c];
          const v = user[r][c];
          if (!given) {
            b.textContent = v ? String(v) : '';
            b.disabled = done;
            b.classList.toggle('selected', !done && !!selected && selected.r === r && selected.c === c);
            b.classList.toggle('hinted', !!hintCell && hintCell.r === r && hintCell.c === c && v === solution[r][c]);
            if (!v) remaining++;
          }
          b.classList.toggle('conflict', !!bad[r][c]);
          b.classList.toggle('solved', done);
          b.setAttribute('aria-label',
            'Row ' + (r + 1) + ', column ' + (c + 1) + ', ' +
            (given ? 'given ' + v : v ? 'your ' + v : 'empty')
          );
        }
      }
      if (!done) {
        if (anyBad) setStatus(statusEl, 'Red numbers clash — try another digit.', 'bad');
        else setStatus(statusEl, remaining === 1 ? 'One tile left.' : remaining + ' tiles left.', '');
      }
      return { bad: bad, anyBad: anyBad, remaining: remaining };
    }

    function completeIfSolved(state) {
      if (done || !state || state.remaining !== 0 || state.anyBad) return false;
      done = true;
      selected = null;
      render();
      setStatus(statusEl, 'Solved! Every row, column and box checks out.', 'good');
      cue(api, 'good');
      declareWin(api);
      return true;
    }

    function place(digit) {
      if (done) return;
      if (!selected) {
        setStatus(statusEl, 'Tap an empty tile first.', '');
        cue(api, 'fail');
        return;
      }
      const r = selected.r;
      const c = selected.c;
      if (puzzle[r][c]) return;
      if (digit === 0 && !user[r][c]) return;

      user[r][c] = digit;
      cue(api, digit === 0 ? 'erase' : 'tap');
      if (digit !== 0) flashClass(cells[r][c], 'pop', 240);

      const state = render();
      if (completeIfSolved(state)) return;

      if (digit !== 0 && state.remaining > 0 && !state.anyBad) {
        const next = nextEmptyAfter(r, c);
        if (next) {
          selected = next;
          render();
        }
      }
    }

    root.addEventListener('click', function (event) {
      const key = event.target.closest('.sd-key');
      if (key) {
        place(Number(key.dataset.digit));
        return;
      }
      const cell = event.target.closest('.sd-cell');
      if (!cell || cell.classList.contains('given') || done) return;
      selected = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
      cue(api, 'select');
      render();
    });

    root.addEventListener('keydown', function (event) {
      if (done) return;
      if (event.key >= '1' && event.key <= '4') {
        place(Number(event.key));
        event.preventDefault();
      } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
        place(0);
        event.preventDefault();
      }
    });

    function hint() {
      if (done) return { ok: false, message: 'This grid is already solved.' };
      let target = null;
      for (let r = 0; r < 4 && !target; r++) {
        for (let c = 0; c < 4; c++) {
          if (puzzle[r][c]) continue;
          if (user[r][c] !== solution[r][c]) {
            target = { r: r, c: c, value: solution[r][c] };
            break;
          }
        }
      }
      if (!target) return { ok: false, message: 'Nothing left to reveal.' };

      user[target.r][target.c] = target.value;
      hintCell = { r: target.r, c: target.c };
      selected = nextEmptyAfter(target.r, target.c) || { r: target.r, c: target.c };
      const state = render();
      flashClass(cells[target.r][target.c], 'pop', 240);
      const where = 'Row ' + (target.r + 1) + ', column ' + (target.c + 1) + ' is ' + target.value + '.';
      if (completeIfSolved(state)) {
        return { ok: true, message: where + ' That fills the grid!' };
      }
      return { ok: true, message: where + ' Filled it in for you.' };
    }

    function reset() {
      user = puzzle.map(function (row) { return row.slice(); });
      selected = firstEmpty();
      hintCell = null;
      done = false;
      render();
    }

    selected = firstEmpty();
    render();

    return { el: root, reset: reset, hint: hint };
  }

  /* ---------- Bonus Number Grid: 6 × 6 Mini Sudoku ---------- */

  function countBits(mask) {
    let c = 0;
    while (mask) {
      c += mask & 1;
      mask >>>= 1;
    }
    return c;
  }

  function sudokuCountSix(grid, limit) {
    const size = 6;
    const boxRows = 2;
    const boxCols = 3;
    const boxesPerRow = size / boxCols;
    const work = grid.map(function (row) { return row.slice(); });
    const rowMask = new Array(size).fill(0);
    const colMask = new Array(size).fill(0);
    const boxMask = new Array(size).fill(0);

    function boxAt(r, c) {
      return Math.floor(r / boxRows) * boxesPerRow + Math.floor(c / boxCols);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const v = work[r][c];
        if (!v) continue;
        const bit = 1 << (v - 1);
        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[boxAt(r, c)] |= bit;
      }
    }
    const fullMask = (1 << size) - 1;
    let count = 0;

    function search() {
      let bestR = -1;
      let bestC = -1;
      let bestBox = -1;
      let bestAvail = 0;
      let bestCount = size + 1;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (work[r][c]) continue;
          const bi = boxAt(r, c);
          const avail = fullMask & ~(rowMask[r] | colMask[c] | boxMask[bi]);
          const n = countBits(avail);
          if (n === 0) return false;
          if (n < bestCount) {
            bestCount = n;
            bestR = r;
            bestC = c;
            bestBox = bi;
            bestAvail = avail;
          }
        }
      }
      if (bestR === -1) {
        count++;
        return count >= limit;
      }
      let bits = bestAvail;
      while (bits) {
        const bit = bits & -bits;
        bits -= bit;
        const v = 32 - Math.clz32(bit);
        work[bestR][bestC] = v;
        rowMask[bestR] |= bit;
        colMask[bestC] |= bit;
        boxMask[bestBox] |= bit;
        if (search()) return true;
        work[bestR][bestC] = 0;
        rowMask[bestR] &= ~bit;
        colMask[bestC] &= ~bit;
        boxMask[bestBox] &= ~bit;
      }
      return false;
    }

    search();
    return count;
  }

  function sudokuGenerateSix(rng) {
    const size = 6;
    const boxRows = 2;
    const boxCols = 3;
    const bands = size / boxRows;
    const stacks = size / boxCols;
    const digits = PW.shuffle([1, 2, 3, 4, 5, 6], rng);
    const base = [];

    for (let r = 0; r < size; r++) {
      const shift = (r % boxRows) * boxCols + Math.floor(r / boxRows);
      const row = [];
      for (let c = 0; c < size; c++) row.push(digits[(shift + c) % size]);
      base.push(row);
    }

    const bandOrder = PW.shuffle([0, 1, 2], rng);
    const rowOrder = [];
    bandOrder.forEach(function (band) {
      const rows = PW.shuffle([band * boxRows, band * boxRows + 1], rng);
      rowOrder.push(rows[0], rows[1]);
    });
    const stackOrder = PW.shuffle([0, 1], rng);
    const colOrder = [];
    stackOrder.forEach(function (stack) {
      const cols = PW.shuffle([stack * boxCols, stack * boxCols + 1, stack * boxCols + 2], rng);
      colOrder.push(cols[0], cols[1], cols[2]);
    });

    const grid = rowOrder.map(function (r) {
      return colOrder.map(function (c) { return base[r][c]; });
    });
    const puzzle = grid.map(function (row) { return row.slice(); });
    const indices = [];
    for (let i = 0; i < 36; i++) indices.push(i);
    const cells = PW.shuffle(indices, rng);
    let givens = 36;
    const target = 17;

    for (let k = 0; k < cells.length; k++) {
      if (givens <= target) break;
      const idx = cells[k];
      const r = Math.floor(idx / size);
      const c = idx % size;
      const saved = puzzle[r][c];
      puzzle[r][c] = 0;
      if (sudokuCountSix(puzzle, 2) !== 1) {
        puzzle[r][c] = saved;
      } else {
        givens--;
      }
    }

    return { puzzle: puzzle, solution: grid };
  }

  function createSudokuSix(seed, api) {
    const rng = PW.rngFromSeed(seed);
    const generated = sudokuGenerateSix(rng);
    const puzzle = generated.puzzle;
    const solution = generated.solution;
    const size = 6;
    const boxRows = 2;
    const boxCols = 3;
    const bands = size / boxRows;
    const stacks = size / boxCols;

    const root = makeRoot('sudoku-root hard');
    let pad = '';
    for (let d = 1; d <= size; d++) {
      pad += '<button type="button" class="sd-key" data-digit="' + d + '">' + d + '</button>';
    }
    pad += '<button type="button" class="sd-key sd-erase" data-digit="0" aria-label="Erase selected tile">' + icon('erase') + '</button>';
    root.innerHTML =
      '<div class="sudoku-grid" role="group" aria-label="Six by six Sudoku grid"></div>' +
      '<div class="pz-status" data-status></div>' +
      '<div class="sd-pad" role="group" aria-label="Number pad">' + pad + '</div>';

    const gridEl = root.querySelector('.sudoku-grid');
    const statusEl = root.querySelector('[data-status]');
    const cells = [];
    for (let r = 0; r < size; r++) cells.push(new Array(size).fill(null));

    for (let band = 0; band < bands; band++) {
      for (let stack = 0; stack < stacks; stack++) {
        const box = document.createElement('div');
        box.className = 'sd-box';
        for (let r = 0; r < boxRows; r++) {
          for (let c = 0; c < boxCols; c++) {
            const rr = band * boxRows + r;
            const cc = stack * boxCols + c;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'sd-cell';
            b.dataset.r = String(rr);
            b.dataset.c = String(cc);
            if (puzzle[rr][cc]) {
              b.classList.add('given');
              b.textContent = String(puzzle[rr][cc]);
              b.disabled = true;
            }
            cells[rr][cc] = b;
            box.appendChild(b);
          }
        }
        gridEl.appendChild(box);
      }
    }

    let user = puzzle.map(function (row) { return row.slice(); });
    let selected = null;
    let hintCell = null;
    let done = false;

    function firstEmpty() {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!puzzle[r][c] && !user[r][c]) return { r: r, c: c };
        }
      }
      return null;
    }

    function nextEmptyAfter(r, c) {
      const start = r * size + c;
      for (let k = 1; k < size * size; k++) {
        const idx = (start + k) % (size * size);
        const rr = Math.floor(idx / size);
        const cc = idx % size;
        if (!puzzle[rr][cc] && !user[rr][cc]) return { r: rr, c: cc };
      }
      return null;
    }

    function conflictMap() {
      const bad = [];
      for (let r = 0; r < size; r++) bad.push(new Array(size).fill(false));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const v = user[r][c];
          if (!v) continue;
          for (let cc = 0; cc < size; cc++) {
            if (cc !== c && user[r][cc] === v) {
              bad[r][c] = true;
              bad[r][cc] = true;
            }
          }
          for (let rr = 0; rr < size; rr++) {
            if (rr !== r && user[rr][c] === v) {
              bad[r][c] = true;
              bad[rr][c] = true;
            }
          }
          const br = Math.floor(r / boxRows) * boxRows;
          const bc = Math.floor(c / boxCols) * boxCols;
          for (let rr = br; rr < br + boxRows; rr++) {
            for (let cc = bc; cc < bc + boxCols; cc++) {
              if ((rr !== r || cc !== c) && user[rr][cc] === v) {
                bad[r][c] = true;
                bad[rr][cc] = true;
              }
            }
          }
        }
      }
      return bad;
    }

    function hasConflict(bad) {
      return bad.some(function (row) { return row.some(Boolean); });
    }

    function render() {
      const bad = conflictMap();
      const anyBad = hasConflict(bad);
      let remaining = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const b = cells[r][c];
          const given = !!puzzle[r][c];
          const v = user[r][c];
          if (!given) {
            b.textContent = v ? String(v) : '';
            b.disabled = done;
            b.classList.toggle('selected', !done && !!selected && selected.r === r && selected.c === c);
            b.classList.toggle('hinted', !!hintCell && hintCell.r === r && hintCell.c === c && v === solution[r][c]);
            if (!v) remaining++;
          }
          b.classList.toggle('conflict', !!bad[r][c]);
          b.classList.toggle('solved', done);
          b.setAttribute('aria-label',
            'Row ' + (r + 1) + ', column ' + (c + 1) + ', ' +
            (given ? 'given ' + v : v ? 'your ' + v : 'empty')
          );
        }
      }
      if (!done) {
        if (anyBad) setStatus(statusEl, 'Red numbers clash — try another digit.', 'bad');
        else setStatus(statusEl, remaining === 1 ? 'One tile left.' : remaining + ' tiles left.', '');
      }
      return { bad: bad, anyBad: anyBad, remaining: remaining };
    }

    function completeIfSolved(state) {
      if (done || !state || state.remaining !== 0 || state.anyBad) return false;
      done = true;
      selected = null;
      render();
      setStatus(statusEl, 'Solved! Every row, column and box checks out.', 'good');
      cue(api, 'good');
      declareWin(api);
      return true;
    }

    function place(digit) {
      if (done) return;
      if (!selected) {
        setStatus(statusEl, 'Tap an empty tile first.', '');
        cue(api, 'fail');
        return;
      }
      const r = selected.r;
      const c = selected.c;
      if (puzzle[r][c]) return;
      if (digit === 0 && !user[r][c]) return;

      user[r][c] = digit;
      cue(api, digit === 0 ? 'erase' : 'tap');
      if (digit !== 0) flashClass(cells[r][c], 'pop', 240);

      const state = render();
      if (completeIfSolved(state)) return;

      if (digit !== 0 && state.remaining > 0 && !state.anyBad) {
        const next = nextEmptyAfter(r, c);
        if (next) {
          selected = next;
          render();
        }
      }
    }

    root.addEventListener('click', function (event) {
      const key = event.target.closest('.sd-key');
      if (key) {
        place(Number(key.dataset.digit));
        return;
      }
      const cell = event.target.closest('.sd-cell');
      if (!cell || cell.classList.contains('given') || done) return;
      selected = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
      cue(api, 'select');
      render();
    });

    root.addEventListener('keydown', function (event) {
      if (done) return;
      const n = Number(event.key);
      if (event.key.length === 1 && Number.isInteger(n) && n >= 1 && n <= size) {
        place(n);
        event.preventDefault();
      } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
        place(0);
        event.preventDefault();
      }
    });

    function hint() {
      if (done) return { ok: false, message: 'This grid is already solved.' };
      let target = null;
      for (let r = 0; r < size && !target; r++) {
        for (let c = 0; c < size; c++) {
          if (puzzle[r][c]) continue;
          if (user[r][c] !== solution[r][c]) {
            target = { r: r, c: c, value: solution[r][c] };
            break;
          }
        }
      }
      if (!target) return { ok: false, message: 'Nothing left to reveal.' };

      user[target.r][target.c] = target.value;
      hintCell = { r: target.r, c: target.c };
      selected = nextEmptyAfter(target.r, target.c) || { r: target.r, c: target.c };
      const state = render();
      flashClass(cells[target.r][target.c], 'pop', 240);
      const where = 'Row ' + (target.r + 1) + ', column ' + (target.c + 1) + ' is ' + target.value + '.';
      if (completeIfSolved(state)) {
        return { ok: true, message: where + ' That fills the grid!' };
      }
      return { ok: true, message: where + ' Filled it in for you.' };
    }

    function reset() {
      user = puzzle.map(function (row) { return row.slice(); });
      selected = firstEmpty();
      hintCell = null;
      done = false;
      render();
    }

    selected = firstEmpty();
    render();

    return { el: root, reset: reset, hint: hint };
  }

  /* ---------- Full-sized Sudoku (6 × 6 daily, 9 × 9 bonus) ---------- */

  function sudokuCountGrid(grid, cfg, limit) {
    const size = cfg.size;
    const boxRows = cfg.boxRows;
    const boxCols = cfg.boxCols;
    const boxesPerRow = size / boxCols;
    const work = grid.map(function (row) { return row.slice(); });
    const rowMask = new Array(size).fill(0);
    const colMask = new Array(size).fill(0);
    const boxMask = new Array(size).fill(0);

    function boxAt(r, c) {
      return Math.floor(r / boxRows) * boxesPerRow + Math.floor(c / boxCols);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const v = work[r][c];
        if (!v) continue;
        const bit = 1 << (v - 1);
        rowMask[r] |= bit;
        colMask[c] |= bit;
        boxMask[boxAt(r, c)] |= bit;
      }
    }
    const fullMask = (1 << size) - 1;
    let count = 0;

    function search() {
      let bestR = -1;
      let bestC = -1;
      let bestBox = -1;
      let bestAvail = 0;
      let bestCount = size + 1;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (work[r][c]) continue;
          const bi = boxAt(r, c);
          const avail = fullMask & ~(rowMask[r] | colMask[c] | boxMask[bi]);
          const n = countBits(avail);
          if (n === 0) return false;
          if (n < bestCount) {
            bestCount = n;
            bestR = r;
            bestC = c;
            bestBox = bi;
            bestAvail = avail;
          }
        }
      }
      if (bestR === -1) {
        count++;
        return count >= limit;
      }
      let bits = bestAvail;
      while (bits) {
        const bit = bits & -bits;
        bits -= bit;
        const v = 32 - Math.clz32(bit);
        work[bestR][bestC] = v;
        rowMask[bestR] |= bit;
        colMask[bestC] |= bit;
        boxMask[bestBox] |= bit;
        if (search()) return true;
        work[bestR][bestC] = 0;
        rowMask[bestR] &= ~bit;
        colMask[bestC] &= ~bit;
        boxMask[bestBox] &= ~bit;
      }
      return false;
    }

    search();
    return count;
  }

  function sudokuGenerateGrid(rng, cfg) {
    const size = cfg.size;
    const boxRows = cfg.boxRows;
    const boxCols = cfg.boxCols;
    const bands = size / boxRows;
    const stacks = size / boxCols;
    const digits = PW.shuffle(Array.from({ length: size }, function (_, i) { return i + 1; }), rng);
    const base = [];

    for (let r = 0; r < size; r++) {
      const shift = (r % boxRows) * boxCols + Math.floor(r / boxRows);
      const row = [];
      for (let c = 0; c < size; c++) row.push(digits[(shift + c) % size]);
      base.push(row);
    }

    const bandList = [];
    for (let i = 0; i < bands; i++) bandList.push(i);
    const bandOrder = PW.shuffle(bandList, rng);
    const rowOrder = [];
    bandOrder.forEach(function (band) {
      const rowsInBand = [];
      for (let i = 0; i < boxRows; i++) rowsInBand.push(band * boxRows + i);
      const rows = PW.shuffle(rowsInBand, rng);
      for (let i = 0; i < rows.length; i++) rowOrder.push(rows[i]);
    });

    const stackList = [];
    for (let i = 0; i < stacks; i++) stackList.push(i);
    const stackOrder = PW.shuffle(stackList, rng);
    const colOrder = [];
    stackOrder.forEach(function (stack) {
      const colsInStack = [];
      for (let i = 0; i < boxCols; i++) colsInStack.push(stack * boxCols + i);
      const cols = PW.shuffle(colsInStack, rng);
      for (let i = 0; i < cols.length; i++) colOrder.push(cols[i]);
    });

    const grid = rowOrder.map(function (r) {
      return colOrder.map(function (c) { return base[r][c]; });
    });
    const puzzle = grid.map(function (row) { return row.slice(); });
    const indices = [];
    for (let i = 0; i < size * size; i++) indices.push(i);
    const cells = PW.shuffle(indices, rng);
    let givens = size * size;
    const target = size === 6 ? 17 : 30;

    for (let k = 0; k < cells.length; k++) {
      if (givens <= target) break;
      const idx = cells[k];
      const r = Math.floor(idx / size);
      const c = idx % size;
      const saved = puzzle[r][c];
      puzzle[r][c] = 0;
      if (sudokuCountGrid(puzzle, cfg, 2) !== 1) {
        puzzle[r][c] = saved;
      } else {
        givens--;
      }
    }

    return { puzzle: puzzle, solution: grid };
  }

  function createSudokuGrid(seed, api, cfg) {
    const rng = PW.rngFromSeed(seed);
    const generated = sudokuGenerateGrid(rng, cfg);
    const puzzle = generated.puzzle;
    const solution = generated.solution;
    const size = cfg.size;
    const boxRows = cfg.boxRows;
    const boxCols = cfg.boxCols;
    const bands = size / boxRows;
    const stacks = size / boxCols;

    const root = makeRoot('sudoku-root sudoku-' + size);
    let pad = '';
    for (let d = 1; d <= size; d++) {
      pad += '<button type="button" class="sd-key" data-digit="' + d + '">' + d + '</button>';
    }
    pad += '<button type="button" class="sd-key sd-erase" data-digit="0" aria-label="Erase selected tile">' + icon('erase') + '</button>';
    root.innerHTML =
      '<div class="sudoku-grid" role="group" aria-label="' + size + ' by ' + size + ' Sudoku grid"></div>' +
      '<div class="pz-status" data-status></div>' +
      '<div class="sd-pad" role="group" aria-label="Number pad">' + pad + '</div>';

    const gridEl = root.querySelector('.sudoku-grid');
    const statusEl = root.querySelector('[data-status]');
    const cells = [];
    for (let r = 0; r < size; r++) cells.push(new Array(size).fill(null));

    for (let band = 0; band < bands; band++) {
      for (let stack = 0; stack < stacks; stack++) {
        const box = document.createElement('div');
        box.className = 'sd-box';
        for (let r = 0; r < boxRows; r++) {
          for (let c = 0; c < boxCols; c++) {
            const rr = band * boxRows + r;
            const cc = stack * boxCols + c;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'sd-cell';
            b.dataset.r = String(rr);
            b.dataset.c = String(cc);
            if (puzzle[rr][cc]) {
              b.classList.add('given');
              b.textContent = String(puzzle[rr][cc]);
              b.disabled = true;
            }
            cells[rr][cc] = b;
            box.appendChild(b);
          }
        }
        gridEl.appendChild(box);
      }
    }

    let user = puzzle.map(function (row) { return row.slice(); });
    let selected = null;
    let hintCell = null;
    let done = false;

    function firstEmpty() {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!puzzle[r][c] && !user[r][c]) return { r: r, c: c };
        }
      }
      return null;
    }

    function nextEmptyAfter(r, c) {
      const start = r * size + c;
      for (let k = 1; k < size * size; k++) {
        const idx = (start + k) % (size * size);
        const rr = Math.floor(idx / size);
        const cc = idx % size;
        if (!puzzle[rr][cc] && !user[rr][cc]) return { r: rr, c: cc };
      }
      return null;
    }

    function conflictMap() {
      const bad = [];
      for (let r = 0; r < size; r++) bad.push(new Array(size).fill(false));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const v = user[r][c];
          if (!v) continue;
          for (let cc = 0; cc < size; cc++) {
            if (cc !== c && user[r][cc] === v) {
              bad[r][c] = true;
              bad[r][cc] = true;
            }
          }
          for (let rr = 0; rr < size; rr++) {
            if (rr !== r && user[rr][c] === v) {
              bad[r][c] = true;
              bad[rr][c] = true;
            }
          }
          const br = Math.floor(r / boxRows) * boxRows;
          const bc = Math.floor(c / boxCols) * boxCols;
          for (let rr = br; rr < br + boxRows; rr++) {
            for (let cc = bc; cc < bc + boxCols; cc++) {
              if ((rr !== r || cc !== c) && user[rr][cc] === v) {
                bad[r][c] = true;
                bad[rr][cc] = true;
              }
            }
          }
        }
      }
      return bad;
    }

    function hasConflict(bad) {
      return bad.some(function (row) { return row.some(Boolean); });
    }

    function render() {
      const bad = conflictMap();
      const anyBad = hasConflict(bad);
      let remaining = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const b = cells[r][c];
          const given = !!puzzle[r][c];
          const v = user[r][c];
          if (!given) {
            b.textContent = v ? String(v) : '';
            b.disabled = done;
            b.classList.toggle('selected', !done && !!selected && selected.r === r && selected.c === c);
            b.classList.toggle('hinted', !!hintCell && hintCell.r === r && hintCell.c === c && v === solution[r][c]);
            if (!v) remaining++;
          }
          b.classList.toggle('conflict', !!bad[r][c]);
          b.classList.toggle('solved', done);
          b.setAttribute('aria-label',
            'Row ' + (r + 1) + ', column ' + (c + 1) + ', ' +
            (given ? 'given ' + v : v ? 'your ' + v : 'empty')
          );
        }
      }
      if (!done) {
        if (anyBad) setStatus(statusEl, 'Red numbers clash — try another digit.', 'bad');
        else setStatus(statusEl, remaining === 1 ? 'One tile left.' : remaining + ' tiles left.', '');
      }
      return { bad: bad, anyBad: anyBad, remaining: remaining };
    }

    function completeIfSolved(state) {
      if (done || !state || state.remaining !== 0 || state.anyBad) return false;
      done = true;
      selected = null;
      render();
      setStatus(statusEl, 'Solved! Every row, column and box checks out.', 'good');
      cue(api, 'good');
      declareWin(api);
      return true;
    }

    function place(digit) {
      if (done) return;
      if (!selected) {
        setStatus(statusEl, 'Tap an empty tile first.', '');
        cue(api, 'fail');
        return;
      }
      const r = selected.r;
      const c = selected.c;
      if (puzzle[r][c]) return;
      if (digit === 0 && !user[r][c]) return;

      user[r][c] = digit;
      cue(api, digit === 0 ? 'erase' : 'tap');
      if (digit !== 0) flashClass(cells[r][c], 'pop', 240);

      const state = render();
      if (completeIfSolved(state)) return;

      if (digit !== 0 && state.remaining > 0 && !state.anyBad) {
        const next = nextEmptyAfter(r, c);
        if (next) {
          selected = next;
          render();
        }
      }
    }

    root.addEventListener('click', function (event) {
      const key = event.target.closest('.sd-key');
      if (key) {
        place(Number(key.dataset.digit));
        return;
      }
      const cell = event.target.closest('.sd-cell');
      if (!cell || cell.classList.contains('given') || done) return;
      selected = { r: Number(cell.dataset.r), c: Number(cell.dataset.c) };
      cue(api, 'select');
      render();
    });

    root.addEventListener('keydown', function (event) {
      if (done) return;
      const n = Number(event.key);
      if (event.key.length === 1 && Number.isInteger(n) && n >= 1 && n <= size) {
        place(n);
        event.preventDefault();
      } else if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
        place(0);
        event.preventDefault();
      }
    });

    function hint() {
      if (done) return { ok: false, message: 'This grid is already solved.' };
      let target = null;
      for (let r = 0; r < size && !target; r++) {
        for (let c = 0; c < size; c++) {
          if (puzzle[r][c]) continue;
          if (user[r][c] !== solution[r][c]) {
            target = { r: r, c: c, value: solution[r][c] };
            break;
          }
        }
      }
      if (!target) return { ok: false, message: 'Nothing left to reveal.' };

      user[target.r][target.c] = target.value;
      hintCell = { r: target.r, c: target.c };
      selected = nextEmptyAfter(target.r, target.c) || { r: target.r, c: target.c };
      const state = render();
      flashClass(cells[target.r][target.c], 'pop', 240);
      const where = 'Row ' + (target.r + 1) + ', column ' + (target.c + 1) + ' is ' + target.value + '.';
      if (completeIfSolved(state)) {
        return { ok: true, message: where + ' That fills the grid!' };
      }
      return { ok: true, message: where + ' Filled it in for you.' };
    }

    function reset() {
      user = puzzle.map(function (row) { return row.slice(); });
      selected = firstEmpty();
      hintCell = null;
      done = false;
      render();
    }

    selected = firstEmpty();
    render();

    return { el: root, reset: reset, hint: hint };
  }

  function createSudokuDispatch(seed, api, options) {
    if (options && options.hard) return createSudokuGrid(seed, api, { size: 9, boxRows: 3, boxCols: 3 });
    return createSudokuGrid(seed, api, { size: 6, boxRows: 2, boxCols: 3 });
  }

  /* ========================================================================
     2. Lights Out — "Fuse Box"
     ======================================================================== */

  const LIGHT_DIRS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];

  function pressLight(arr, idx, side) {
    const r = Math.floor(idx / side);
    const c = idx % side;
    for (let k = 0; k < LIGHT_DIRS.length; k++) {
      const nr = r + LIGHT_DIRS[k][0];
      const nc = c + LIGHT_DIRS[k][1];
      if (nr >= 0 && nr < side && nc >= 0 && nc < side) arr[nr * side + nc] = !arr[nr * side + nc];
    }
  }

  function affectedLights(idx, side) {
    const r = Math.floor(idx / side);
    const c = idx % side;
    const out = [];
    for (let k = 0; k < LIGHT_DIRS.length; k++) {
      const nr = r + LIGHT_DIRS[k][0];
      const nc = c + LIGHT_DIRS[k][1];
      if (nr >= 0 && nr < side && nc >= 0 && nc < side) out.push(nr * side + nc);
    }
    return out;
  }

  function createLights(seed, api, options) {
    const hard = !!(options && options.hard);
    const side = hard ? 4 : 3;
    const count = side * side;
    const rng = PW.rngFromSeed(seed);
    const initial = new Array(count).fill(true);

    const pressCount = hard ? 5 + PW.randInt(rng, 3) : 2 + PW.randInt(rng, 3);
    let last = -1;
    for (let i = 0; i < pressCount; i++) {
      let idx;
      do {
        idx = PW.randInt(rng, count);
      } while (idx === last);
      last = idx;
      pressLight(initial, idx, side);
    }

    const minLit = hard ? 4 : 2;
    const maxLit = hard ? 11 : 6;
    for (let guard = 0; guard < 30; guard++) {
      const lit = initial.filter(Boolean).length;
      if (lit >= minLit && lit <= maxLit) break;
      pressLight(initial, PW.randInt(rng, count), side);
    }
    if (initial.every(Boolean)) pressLight(initial, Math.floor(count / 2), side);

    let lights = initial.slice();
    let hinted = -1;
    let done = false;

    const root = makeRoot('lights-root' + (hard ? ' hard' : ''));
    root.innerHTML =
      '<div class="lights-tip">' +
        '<span class="lights-tip-plus" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' +
        '<span>Each tap flips the lamp you tap plus the ones directly above, below, left and right.</span>' +
      '</div>' +
      '<div class="lights-grid" role="group" aria-label="' + (hard ? 'Sixteen' : 'Nine') + ' lights"></div>' +
      '<div class="pz-status" data-status></div>';

    const gridEl = root.querySelector('.lights-grid');
    const statusEl = root.querySelector('[data-status]');
    const buttons = [];

    for (let i = 0; i < count; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'light';
      b.dataset.i = String(i);
      b.addEventListener('click', function () { toggle(i); });
      buttons.push(b);
      gridEl.appendChild(b);
    }

    function cellCoords(i) {
      return 'row ' + (Math.floor(i / side) + 1) + ', column ' + ((i % side) + 1);
    }

    function paint(justLit) {
      for (let i = 0; i < count; i++) {
        const on = lights[i];
        buttons[i].classList.toggle('on', on);
        buttons[i].classList.toggle('hint-glow', i === hinted);
        buttons[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        buttons[i].setAttribute('aria-label',
          'Lamp at ' + cellCoords(i) + ', ' + (on ? 'lit' : 'off') +
          '. Flips this lamp and its nearest neighbours.'
        );
      }
      if (justLit !== undefined && lights[justLit]) flashClass(buttons[justLit], 'just-on', 280);
    }

    function updateOffStatus() {
      const out = lights.filter(function (v) { return !v; }).length;
      if (out === 0) return;
      setStatus(statusEl, out === 1
        ? '1 lamp still off — light them all.'
        : out + ' lamps still off — light them all.', '');
    }

    function toggle(idx) {
      if (done) return;
      hinted = -1;
      const flipped = affectedLights(idx, side);
      pressLight(lights, idx, side);
      cue(api, 'tap');
      paint();
      for (let k = 0; k < flipped.length; k++) {
        flashClass(buttons[flipped[k]], 'flipped', 280);
        if (lights[flipped[k]]) flashClass(buttons[flipped[k]], 'just-on', 280);
      }
      if (lights.every(Boolean)) {
        done = true;
        setStatus(statusEl, hard ? 'All sixteen lit — fuse restored!' : 'All nine lit — fuse restored!', 'good');
        cue(api, 'good');
        declareWin(api);
      } else {
        updateOffStatus();
      }
    }

    function hint() {
      if (done) return { ok: false, message: 'The fuse box is already lit.' };
      const limit = 1 << count;
      const goalText = hard ? 'all sixteen lamps lit' : 'all nine lamps lit';
      for (let mask = 1; mask < limit; mask++) {
        const arr = lights.slice();
        for (let i = 0; i < count; i++) {
          if (mask & (1 << i)) pressLight(arr, i, side);
        }
        if (!arr.every(Boolean)) continue;
        for (let i = 0; i < count; i++) {
          if (mask & (1 << i)) {
            hinted = i;
            paint();
            return { ok: true, message: 'Tap the lamp at ' + cellCoords(i) + ' next — it flips the right group on the way to ' + goalText + '.' };
          }
        }
      }
      return { ok: false, message: 'No hint found for this board.' };
    }

    function reset() {
      lights = initial.slice();
      hinted = -1;
      done = false;
      buttons.forEach(function (b) { b.classList.remove('just-on', 'flipped'); });
      paint();
      updateOffStatus();
    }

    paint();
    updateOffStatus();

    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     3. Codebreaker — "Crack the Code"
     ======================================================================== */

  function scoreCode(guess, secret) {
    let exact = 0;
    const s = secret.slice();
    const g = guess.slice();
    const len = g.length;
    for (let i = 0; i < len; i++) {
      if (g[i] === s[i]) {
        exact++;
        g[i] = 0;
        s[i] = 0;
      }
    }
    let misplaced = 0;
    for (let i = 0; i < len; i++) {
      if (g[i] === 0) continue;
      const j = s.indexOf(g[i]);
      if (j !== -1) {
        misplaced++;
        s[j] = 0;
      }
    }
    return { exact: exact, misplaced: misplaced };
  }

  function createCode(seed, api, options) {
    const hard = !!(options && options.hard);
    const LENGTH = hard ? 4 : 3;
    const rng = PW.rngFromSeed(seed);
    const secret = PW.shuffle([1, 2, 3, 4, 5, 6], rng).slice(0, LENGTH);
    const MAX_TRIES = 8;

    let current = [];
    let triesLeft = MAX_TRIES;
    let history = [];
    const ruledOut = new Set();
    let done = false;

    const root = makeRoot('code-root' + (hard ? ' hard' : ''));
    let slotMarkup = '';
    for (let i = 0; i < LENGTH; i++) slotMarkup += '<div class="code-slot"></div>';
    root.innerHTML =
      '<div class="code-slots" aria-label="Your ' + (hard ? 'four' : 'three') + '-digit guess">' +
        slotMarkup +
      '</div>' +
      '<div class="pz-status" data-status></div>' +
      '<div class="code-pad" role="group" aria-label="Number keys 1 to 6">' +
        [1, 2, 3, 4, 5, 6].map(function (d) {
          return '<button type="button" class="code-key" data-digit="' + d + '">' + d + '</button>';
        }).join('') +
      '</div>' +
      '<div class="code-actions">' +
        '<button type="button" class="btn btn-ghost code-del" aria-label="Delete last digit">' + icon('erase') + '</button>' +
        '<button type="button" class="btn btn-primary code-check" disabled>Check code</button>' +
      '</div>' +
      '<div class="code-history" aria-label="Your guesses" aria-live="polite"></div>';

    const slots = Array.prototype.slice.call(root.querySelectorAll('.code-slot'));
    const keys = Array.prototype.slice.call(root.querySelectorAll('.code-key'));
    const statusEl = root.querySelector('[data-status]');
    const historyEl = root.querySelector('.code-history');
    const delBtn = root.querySelector('.code-del');
    const checkBtn = root.querySelector('.code-check');

    function renderSlots() {
      slots.forEach(function (slot, i) {
        const has = i < current.length;
        slot.textContent = has ? String(current[i]) : '';
        slot.classList.toggle('filled', has);
        slot.setAttribute('aria-label', has ? 'Digit ' + current[i] : 'Empty');
      });
    }

    function renderKeys() {
      const blocked = done || triesLeft <= 0;
      keys.forEach(function (key) {
        const d = Number(key.dataset.digit);
        const isOut = ruledOut.has(d);
        key.disabled = blocked || isOut;
        key.classList.toggle('used', current.indexOf(d) !== -1);
        key.classList.toggle('ruled-out', isOut);
        key.setAttribute('aria-label', isOut ? 'Digit ' + d + ', not in the code' : 'Digit ' + d);
      });
      delBtn.disabled = blocked || current.length === 0;
      checkBtn.disabled = blocked || current.length !== LENGTH;
    }

    function renderHistory() {
      historyEl.innerHTML = history.map(function (row) {
        const exact = row.exact;
        const misplaced = row.misplaced;
        const rest = LENGTH - exact - misplaced;
        const pips =
          '<i class="pip exact"></i>'.repeat(exact) +
          '<i class="pip misplaced"></i>'.repeat(misplaced) +
          '<i class="pip"></i>'.repeat(rest);
        const text = exact === LENGTH ? 'Cracked!' : exact + ' exact · ' + misplaced + ' misplaced';
        return (
          '<div class="code-row' + (exact === LENGTH ? ' win' : '') + '">' +
            '<div class="code-guess">' +
              row.guess.map(function (d) { return '<span class="code-chip">' + d + '</span>'; }).join('') +
            '</div>' +
            '<div class="code-feedback">' +
              '<span class="code-pips" aria-hidden="true">' + pips + '</span>' +
              '<span class="code-feedback-text">' + text + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    function updateStatus() {
      if (done) return;
      if (triesLeft <= 0) {
        setStatus(statusEl, 'Out of tries — the code was ' + secret.join(' · ') + '. Restart to try again.', 'bad');
      } else {
        setStatus(statusEl, triesLeft + (triesLeft === 1 ? ' try' : ' tries') + ' left · ' + LENGTH + ' digits, no repeats.', '');
      }
    }

    function refresh() {
      renderSlots();
      renderKeys();
      renderHistory();
    }

    function addDigit(d) {
      if (done || triesLeft <= 0) return;
      if (ruledOut.has(d)) return;
      if (current.length >= LENGTH || current.indexOf(d) !== -1) return;
      current.push(d);
      cue(api, 'tap');
      renderSlots();
      renderKeys();
      flashClass(slots[current.length - 1], 'pop', 220);
    }

    function deleteDigit() {
      if (done || triesLeft <= 0 || current.length === 0) return;
      current.pop();
      cue(api, 'erase');
      renderSlots();
      renderKeys();
    }

    function checkCode() {
      if (done || triesLeft <= 0 || current.length !== LENGTH) return;
      const guess = current.slice();
      const result = scoreCode(guess, secret);
      history.unshift({ guess: guess, exact: result.exact, misplaced: result.misplaced });
      triesLeft--;
      current = [];

      if (result.exact === LENGTH) {
        done = true;
        refresh();
        setStatus(statusEl, 'Code cracked! Every digit is in the right place.', 'good');
        cue(api, 'good');
        declareWin(api);
        return;
      }

      cue(api, triesLeft <= 0 ? 'fail' : 'select');
      refresh();
      updateStatus();
    }

    root.addEventListener('click', function (event) {
      const key = event.target.closest('.code-key');
      if (key) {
        addDigit(Number(key.dataset.digit));
        return;
      }
      if (event.target.closest('.code-del')) deleteDigit();
      else if (event.target.closest('.code-check')) checkCode();
    });

    root.addEventListener('keydown', function (event) {
      if (event.key === 'Backspace') {
        deleteDigit();
        event.preventDefault();
      } else if (event.key === 'Enter') {
        if (event.target && event.target.closest && event.target.closest('button')) return;
        if (current.length === LENGTH) {
          checkCode();
          event.preventDefault();
        }
      } else if (event.key >= '1' && event.key <= '6') {
        addDigit(Number(event.key));
        event.preventDefault();
      }
    });

    function hint() {
      if (done) return { ok: false, message: 'The code is already cracked.' };
      let absent = -1;
      for (let d = 1; d <= 6; d++) {
        if (secret.indexOf(d) === -1 && !ruledOut.has(d)) {
          absent = d;
          break;
        }
      }
      if (absent === -1) return { ok: false, message: 'No more digits to rule out.' };

      ruledOut.add(absent);
      const removed = current.indexOf(absent) !== -1;
      if (removed) current = current.filter(function (d) { return d !== absent; });
      refresh();
      return {
        ok: true,
        message: absent + ' is not in the code — I crossed it off the keypad.' + (removed ? ' It was removed from your current guess.' : '')
      };
    }

    function reset() {
      current = [];
      triesLeft = MAX_TRIES;
      history = [];
      done = false;
      refresh();
      updateStatus();
    }

    refresh();
    updateStatus();

    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     4. Minesweeper — "Minefield"
     ======================================================================== */

  function createMines(seed, api, options) {
    const hard = !!(options && options.hard);
    const SIDE = hard ? 5 : 4;
    const TOTAL = SIDE * SIDE;
    const MINE_COUNT = hard ? 5 : 3;
    const HEARTS = 3;
    const SAFE = TOTAL - MINE_COUNT;
    const rng = PW.rngFromSeed(seed);

    const neighbours = [];
    for (let i = 0; i < TOTAL; i++) {
      const r = Math.floor(i / SIDE);
      const c = i % SIDE;
      const list = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < SIDE && nc >= 0 && nc < SIDE) list.push(nr * SIDE + nc);
        }
      }
      neighbours.push(list);
    }

    let mines = null;
    let revealed = new Array(TOTAL).fill(false);
    let exploded = new Array(TOTAL).fill(false);
    let hearts = HEARTS;
    let revealedSafe = 0;
    let done = false;
    let locked = false;
    let resetTimer = null;

    const root = makeRoot('mines-root' + (hard ? ' hard' : ''));
    root.innerHTML =
      '<div class="mines-top">' +
        '<div class="hearts" aria-label="3 hearts left"></div>' +
        '<span class="mines-left">' + MINE_COUNT + ' mines · ' + SAFE + ' safe</span>' +
      '</div>' +
      '<div class="mines-grid" role="group" aria-label="' + SIDE + ' by ' + SIDE + ' minefield"></div>' +
      '<div class="pz-status" data-status></div>';

    const heartsEl = root.querySelector('.hearts');
    const gridEl = root.querySelector('.mines-grid');
    const statusEl = root.querySelector('[data-status]');
    const cells = [];

    for (let h = 0; h < HEARTS; h++) {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.innerHTML = icon('heart');
      heartsEl.appendChild(heart);
    }

    for (let i = 0; i < TOTAL; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mine-cell covered';
      b.dataset.i = String(i);
      b.addEventListener('click', function () { dig(i); });
      cells.push(b);
      gridEl.appendChild(b);
    }

    function rowCol(i) {
      return 'Row ' + (Math.floor(i / SIDE) + 1) + ', column ' + ((i % SIDE) + 1);
    }

    function adjacentMines(i) {
      let count = 0;
      const list = neighbours[i];
      for (let k = 0; k < list.length; k++) if (mines && mines.has(list[k])) count++;
      return count;
    }

    function updateHearts() {
      heartsEl.setAttribute('aria-label', hearts + (hearts === 1 ? ' heart left' : ' hearts left'));
      Array.prototype.forEach.call(heartsEl.children, function (heart, idx) {
        heart.classList.toggle('lost', idx >= hearts);
      });
    }

    function paintCell(i) {
      const b = cells[i];
      b.className = 'mine-cell';
      b.innerHTML = '';
      b.textContent = '';
      if (exploded[i]) {
        b.classList.add('boom');
        b.innerHTML = icon('mine');
        b.setAttribute('aria-label', rowCol(i) + ', exploded mine');
        return;
      }
      if (revealed[i]) {
        const n = adjacentMines(i);
        b.classList.add('open');
        if (n > 0) {
          b.classList.add('n' + n);
          b.textContent = String(n);
        }
        b.setAttribute('aria-label', rowCol(i) + ', ' + (n === 0 ? 'empty' : n + ' neighbouring mines'));
        return;
      }
      b.classList.add('covered');
      b.setAttribute('aria-label', rowCol(i) + ', covered');
    }

    function placeMines(firstIdx) {
      const avoid = new Set([firstIdx].concat(neighbours[firstIdx]));
      let pool = [];
      for (let i = 0; i < TOTAL; i++) if (!avoid.has(i)) pool.push(i);
      if (pool.length < MINE_COUNT) {
        pool = [];
        for (let i = 0; i < TOTAL; i++) if (i !== firstIdx) pool.push(i);
      }
      mines = new Set(PW.shuffle(pool, rng).slice(0, MINE_COUNT));
    }

    function winNow() {
      if (done) return;
      done = true;
      locked = true;
      setStatus(statusEl, 'Minefield cleared — every safe tile is open!', 'good');
      cue(api, 'good');
      declareWin(api);
    }

    function resetBoard(auto) {
      if (resetTimer) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
      }
      mines = null;
      revealed = new Array(TOTAL).fill(false);
      exploded = new Array(TOTAL).fill(false);
      hearts = HEARTS;
      revealedSafe = 0;
      done = false;
      locked = false;
      for (let i = 0; i < TOTAL; i++) paintCell(i);
      updateHearts();
      setStatus(
        statusEl,
        auto ? 'Fresh board — your first tap is always safe.' : 'Tap a tile to dig. Your first tap is always safe.',
        ''
      );
    }

    function hitMine(idx) {
      exploded[idx] = true;
      hearts--;
      updateHearts();
      paintCell(idx);
      flashClass(cells[idx], 'pop', 330);
      cue(api, 'fail');

      if (revealedSafe >= SAFE) {
        winNow();
        return;
      }
      if (hearts <= 0) {
        locked = true;
        setStatus(statusEl, 'Three booms! Resetting the minefield…', 'bad');
        resetTimer = window.setTimeout(function () {
          resetTimer = null;
          resetBoard(true);
        }, 1000);
        return;
      }
      setStatus(statusEl, hearts === 1 ? 'One heart left — step carefully.' : hearts + ' hearts left — step carefully.', 'bad');
    }

    function revealSafe(idx) {
      const stack = [idx];
      let newly = 0;
      while (stack.length) {
        const cur = stack.pop();
        if (revealed[cur] || exploded[cur] || mines.has(cur)) continue;
        revealed[cur] = true;
        revealedSafe++;
        newly++;
        paintCell(cur);
        if (adjacentMines(cur) === 0) {
          const list = neighbours[cur];
          for (let k = 0; k < list.length; k++) {
            const nb = list[k];
            if (!revealed[nb] && !exploded[nb] && !mines.has(nb)) stack.push(nb);
          }
        }
      }
      if (newly > 0) {
        flashClass(cells[idx], 'just-open', 230);
        cue(api, 'tap');
      }
      if (revealedSafe >= SAFE) {
        winNow();
        return;
      }
      const left = SAFE - revealedSafe;
      setStatus(
        statusEl,
        left + (left === 1 ? ' safe tile left' : ' safe tiles left') + ' · ' + hearts + (hearts === 1 ? ' heart left' : ' hearts left'),
        ''
      );
    }

    function dig(idx) {
      if (done || locked) return;
      if (revealed[idx] || exploded[idx]) return;
      if (!mines) placeMines(idx);
      if (mines.has(idx)) hitMine(idx);
      else revealSafe(idx);
    }

    resetBoard(false);

    function hint() {
      if (done) return { ok: false, message: 'The minefield is already cleared.' };
      if (locked) return { ok: false, message: 'Hold on — the board is resetting.' };

      let idx = -1;
      if (!mines) {
        idx = hard ? Math.floor(TOTAL / 2) : 5;
        placeMines(idx);
      } else {
        let bestScore = -1;
        for (let i = 0; i < TOTAL; i++) {
          if (revealed[i] || exploded[i] || mines.has(i)) continue;
          const n = adjacentMines(i);
          const score = n > 0 ? 100 + n : 0;
          if (score > bestScore) {
            bestScore = score;
            idx = i;
          }
        }
        if (idx === -1) return { ok: false, message: 'No covered safe tiles left.' };
      }

      const before = revealedSafe;
      revealSafe(idx);
      const gained = revealedSafe - before;
      if (gained <= 0) return { ok: false, message: 'No safe tile could be opened.' };

      const where = rowCol(idx).toLowerCase();
      return {
        ok: true,
        message: gained > 1
          ? 'Opened a safe patch around ' + where + ' — ' + gained + ' tiles revealed.'
          : 'Opened a safe tile at ' + where + '.'
      };
    }

    function reset() {
      resetBoard(false);
    }

    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     5. Domino Tiling — "Dominoes"
     ======================================================================== */

  function dominoTiling(rng) {
    const occupied = new Array(16).fill(false);
    const pairs = [];

    function search() {
      let first = -1;
      for (let i = 0; i < 16; i++) {
        if (!occupied[i]) {
          first = i;
          break;
        }
      }
      if (first === -1) return true;

      const r = first >> 2;
      const c = first & 3;
      const options = [];
      if (c < 3 && !occupied[first + 1]) options.push([first, first + 1]);
      if (r < 3 && !occupied[first + 4]) options.push([first, first + 4]);
      for (let i = options.length - 1; i > 0; i--) {
        const j = PW.randInt(rng, i + 1);
        const tmp = options[i];
        options[i] = options[j];
        options[j] = tmp;
      }
      for (let k = 0; k < options.length; k++) {
        const a = options[k][0];
        const b = options[k][1];
        occupied[a] = true;
        occupied[b] = true;
        pairs.push([a, b]);
        if (search()) return true;
        pairs.pop();
        occupied[a] = false;
        occupied[b] = false;
      }
      return false;
    }

    search();
    return pairs;
  }

  function createDomino(seed, api, options) {
    const hard = !!(options && options.hard);
    const rng = PW.rngFromSeed(seed);
    const tiling = dominoTiling(rng);
    const blockedPairs = hard ? [] : PW.shuffle(tiling, rng).slice(0, 2);
    const blocked = new Set();
    blockedPairs.forEach(function (pair) {
      blocked.add(pair[0]);
      blocked.add(pair[1]);
    });

    const openSet = new Set();
    for (let i = 0; i < 16; i++) if (!blocked.has(i)) openSet.add(i);
    const openList = Array.from(openSet);
    const dominoesNeeded = openSet.size / 2;

    const root = makeRoot('domino-root');
    root.innerHTML =
      '<div class="pz-status" data-status></div>' +
      '<div class="domino-board" role="group" aria-label="Domino tiling board"></div>';

    const board = root.querySelector('.domino-board');
    const statusEl = root.querySelector('[data-status]');
    const slots = new Array(16).fill(null);

    for (let i = 0; i < 16; i++) {
      const r = i >> 2;
      const c = i & 3;
      if (blocked.has(i)) {
        const hole = document.createElement('div');
        hole.className = 'domino-slot blocked';
        hole.setAttribute('aria-hidden', 'true');
        hole.style.left = (c * 25) + '%';
        hole.style.top = (r * 25) + '%';
        hole.style.width = '25%';
        hole.style.height = '25%';
        board.appendChild(hole);
      } else {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'domino-slot';
        b.dataset.cell = String(i);
        b.style.left = (c * 25) + '%';
        b.style.top = (r * 25) + '%';
        b.style.width = '25%';
        b.style.height = '25%';
        b.setAttribute('aria-label', 'Empty tile, row ' + (r + 1) + ' column ' + (c + 1) + '. Tap to select.');
        b.addEventListener('click', function () { onSlot(i); });
        slots[i] = b;
        board.appendChild(b);
      }
    }

    let placed = [];
    let selected = null;
    let done = false;
    let colorSeq = 0;

    function adjacentCells(a, b) {
      const ar = a >> 2;
      const ac = a & 3;
      const br = b >> 2;
      const bc = b & 3;
      return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
    }

    function isOccupied(i) {
      return placed.some(function (p) { return p.a === i || p.b === i; });
    }

    function tileRemaining(usedCells) {
      const used = new Set(usedCells);
      const pairs = [];
      function search() {
        let first = -1;
        for (let k = 0; k < openList.length; k++) {
          if (!used.has(openList[k])) {
            first = openList[k];
            break;
          }
        }
        if (first === -1) return true;
        const r = first >> 2;
        const c = first & 3;
        const candidates = [];
        if (c < 3 && openSet.has(first + 1) && !used.has(first + 1)) candidates.push(first + 1);
        if (r < 3 && openSet.has(first + 4) && !used.has(first + 4)) candidates.push(first + 4);
        for (let k = 0; k < candidates.length; k++) {
          const nb = candidates[k];
          used.add(first);
          used.add(nb);
          pairs.push([first, nb]);
          if (search()) return true;
          pairs.pop();
          used.delete(first);
          used.delete(nb);
        }
        return false;
      }
      return search() ? pairs : null;
    }

    function clearHintMarks() {
      for (let i = 0; i < 16; i++) {
        if (slots[i]) slots[i].classList.remove('hint-target');
      }
      placed.forEach(function (p) {
        if (p.el) p.el.classList.remove('hint-lift');
      });
    }

    function cellName(i) {
      return 'row ' + ((i >> 2) + 1) + ', column ' + ((i & 3) + 1);
    }

    function hint() {
      if (done) return { ok: false, message: 'The board is already tiled.' };
      clearHintMarks();

      const usedNow = [];
      placed.forEach(function (p) {
        usedNow.push(p.a, p.b);
      });
      const completion = tileRemaining(usedNow);
      if (completion && completion.length > 0) {
        const pair = completion[0];
        if (slots[pair[0]]) slots[pair[0]].classList.add('hint-target');
        if (slots[pair[1]]) slots[pair[1]].classList.add('hint-target');
        return { ok: true, message: 'Try pairing ' + cellName(pair[0]) + ' with ' + cellName(pair[1]) + '.' };
      }

      if (placed.length === 0) return { ok: false, message: 'No tiling found from here.' };

      const count = placed.length;
      let best = null;
      for (let mask = 1; mask < (1 << count); mask++) {
        const lifted = [];
        const kept = [];
        for (let i = 0; i < count; i++) {
          if (mask & (1 << i)) lifted.push(i);
          else kept.push(placed[i].a, placed[i].b);
        }
        if (best && lifted.length >= best.length) continue;
        if (tileRemaining(kept)) best = lifted;
      }
      if (!best) return { ok: false, message: 'Lift a domino or two and try again.' };

      best.forEach(function (index) {
        const el = placed[index].el;
        if (el) el.classList.add('hint-lift');
      });
      return {
        ok: true,
        message: best.length === 1
          ? 'Lift the highlighted domino — the rest can be tiled from there.'
          : 'Lift the ' + best.length + ' highlighted dominoes — the rest can be tiled after that.'
      };
    }

    function refreshSlots() {
      for (let i = 0; i < 16; i++) {
        const b = slots[i];
        if (!b) continue;
        const isSelected = !done && selected === i;
        b.classList.toggle('selected', isSelected);
        b.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        b.disabled = done || isOccupied(i);
        const r = i >> 2;
        const c = i & 3;
        b.setAttribute('aria-label', isSelected
          ? 'Selected tile, row ' + (r + 1) + ' column ' + (c + 1) + '. Tap a neighbour to place a domino.'
          : 'Empty tile, row ' + (r + 1) + ' column ' + (c + 1) + '. Tap to select.');
      }
    }

    function updateStatus() {
      if (done) return;
      const left = (openSet.size - placed.length * 2) / 2;
      if (selected !== null) {
        setStatus(statusEl, 'Now tap an open neighbour to place the domino.', '');
      } else {
        setStatus(statusEl, left === 1 ? 'One domino left.' : left + ' dominoes left.', '');
      }
    }

    function liftDomino(tile) {
      if (done) return;
      clearHintMarks();
      const index = placed.findIndex(function (p) { return p.el === tile; });
      if (index === -1) return;
      placed[index].el.remove();
      placed.splice(index, 1);
      selected = null;
      cue(api, 'erase');
      refreshSlots();
      updateStatus();
    }

    function placeDomino(a, b) {
      const ra = a >> 2;
      const ca = a & 3;
      const rb = b >> 2;
      const cb = b & 3;
      const horizontal = ra === rb;
      const row = Math.min(ra, rb);
      const col = Math.min(ca, cb);

      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'domino-tile ' + (horizontal ? 'horizontal' : 'vertical') + ' tile-c' + (colorSeq % 6);
      colorSeq++;
      tile.style.left = (col * 25) + '%';
      tile.style.top = (row * 25) + '%';
      tile.style.width = horizontal ? '50%' : '25%';
      tile.style.height = horizontal ? '25%' : '50%';
      tile.setAttribute('aria-label',
        'Domino covering row ' + (ra + 1) + ' column ' + (ca + 1) +
        ' and row ' + (rb + 1) + ' column ' + (cb + 1) + '. Tap to lift.'
      );
      tile.innerHTML = '<span class="domino-seam"></span><span class="domino-pip p1"></span><span class="domino-pip p2"></span>';
      tile.addEventListener('click', function (event) {
        event.stopPropagation();
        liftDomino(tile);
      });
      board.appendChild(tile);
      placed.push({ a: a, b: b, el: tile });
      selected = null;
      cue(api, 'tap');

      if (placed.length === dominoesNeeded) {
        done = true;
        refreshSlots();
        setStatus(statusEl, 'No gaps left — perfectly tiled!', 'good');
        cue(api, 'good');
        declareWin(api);
        return;
      }
      refreshSlots();
      updateStatus();
    }

    function onSlot(idx) {
      if (done) return;
      clearHintMarks();
      if (!openSet.has(idx) || isOccupied(idx)) return;
      if (selected === null) {
        selected = idx;
        cue(api, 'select');
        refreshSlots();
        updateStatus();
        return;
      }
      if (selected === idx) {
        selected = null;
        cue(api, 'select');
        refreshSlots();
        updateStatus();
        return;
      }
      if (adjacentCells(selected, idx)) {
        placeDomino(selected, idx);
        return;
      }
      selected = idx;
      cue(api, 'select');
      refreshSlots();
      updateStatus();
    }

    function reset() {
      clearHintMarks();
      placed.forEach(function (p) { p.el.remove(); });
      placed = [];
      selected = null;
      done = false;
      colorSeq = 0;
      refreshSlots();
      updateStatus();
    }

    refreshSlots();
    updateStatus();

    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     5b. Nonogram — "Pixel Logic"
     ======================================================================== */

  function nonoLineKey(mask, n) {
    let key = '';
    let run = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        run++;
      } else if (run) {
        key += (key ? ',' : '') + run;
        run = 0;
      }
    }
    if (run) key += (key ? ',' : '') + run;
    return key || '0';
  }

  function nonoCluesForMask(mask, n) {
    const key = nonoLineKey(mask, n);
    return key === '0' ? [0] : key.split(',').map(Number);
  }

  const nonoLineTables = {};

  function nonoLineTable(n) {
    if (nonoLineTables[n]) return nonoLineTables[n];
    const table = new Map();
    for (let mask = 0; mask < (1 << n); mask++) {
      const key = nonoLineKey(mask, n);
      if (!table.has(key)) table.set(key, []);
      table.get(key).push(mask);
    }
    nonoLineTables[n] = table;
    return table;
  }

  function nonoCountSolutions(rowKeys, colKeys, n, limit) {
    const table = nonoLineTable(n);
    const full = (1 << n) - 1;
    const rows = rowKeys.map(function (key) { return (table.get(key) || []).slice(); });
    const cols = colKeys.map(function (key) { return (table.get(key) || []).slice(); });
    if (rows.some(function (d) { return !d.length; }) || cols.some(function (d) { return !d.length; })) return 0;
    let count = 0;

    function propagate(rs, cs) {
      let changed = true;
      while (changed) {
        changed = false;
        for (let c = 0; c < n; c++) {
          let on = full;
          let off = full;
          for (let k = 0; k < cs[c].length; k++) {
            on &= cs[c][k];
            off &= (~cs[c][k]) & full;
          }
          for (let r = 0; r < n; r++) {
            const forceOn = (on >> r) & 1;
            const forceOff = (off >> r) & 1;
            if (!forceOn && !forceOff) continue;
            const before = rs[r].length;
            const filtered = rs[r].filter(function (mask) {
              const bit = (mask >> c) & 1;
              if (forceOn && !bit) return false;
              if (forceOff && bit) return false;
              return true;
            });
            if (!filtered.length) return false;
            if (filtered.length !== before) {
              rs[r] = filtered;
              changed = true;
            }
          }
        }
        for (let r = 0; r < n; r++) {
          let on = full;
          let off = full;
          for (let k = 0; k < rs[r].length; k++) {
            on &= rs[r][k];
            off &= (~rs[r][k]) & full;
          }
          for (let c = 0; c < n; c++) {
            const forceOn = (on >> c) & 1;
            const forceOff = (off >> c) & 1;
            if (!forceOn && !forceOff) continue;
            const before = cs[c].length;
            const filtered = cs[c].filter(function (mask) {
              const bit = (mask >> r) & 1;
              if (forceOn && !bit) return false;
              if (forceOff && bit) return false;
              return true;
            });
            if (!filtered.length) return false;
            if (filtered.length !== before) {
              cs[c] = filtered;
              changed = true;
            }
          }
        }
      }
      return true;
    }

    function search(rs, cs) {
      if (count >= limit) return;
      if (!propagate(rs, cs)) return;
      if (rs.every(function (d) { return d.length === 1; }) && cs.every(function (d) { return d.length === 1; })) {
        count++;
        return;
      }
      let target = null;
      let rowIndex = -1;
      let colIndex = -1;
      for (let r = 0; r < n; r++) {
        if (rs[r].length > 1 && (!target || rs[r].length < target.length)) {
          target = rs[r];
          rowIndex = r;
          colIndex = -1;
        }
      }
      for (let c = 0; c < n; c++) {
        if (cs[c].length > 1 && (!target || cs[c].length < target.length)) {
          target = cs[c];
          colIndex = c;
          rowIndex = -1;
        }
      }
      if (!target) {
        count++;
        return;
      }
      for (let k = 0; k < target.length; k++) {
        if (count >= limit) return;
        const nextRows = rs.map(function (d) { return d.slice(); });
        const nextCols = cs.map(function (d) { return d.slice(); });
        if (rowIndex !== -1) nextRows[rowIndex] = [target[k]];
        else nextCols[colIndex] = [target[k]];
        search(nextRows, nextCols);
      }
    }

    search(rows, cols);
    return count;
  }

  function nonoGenerate(rng, n) {
    const minFill = Math.floor(n * n * 0.38);
    const maxFill = Math.ceil(n * n * 0.68);
    let last = null;
    for (let attempt = 0; attempt < 500; attempt++) {
      const grid = [];
      let filled = 0;
      let good = true;
      const colCounts = new Array(n).fill(0);
      for (let r = 0; r < n; r++) {
        const row = new Array(n);
        let rowCount = 0;
        for (let c = 0; c < n; c++) {
          const v = rng() < 0.55;
          row[c] = v;
          if (v) {
            rowCount++;
            filled++;
            colCounts[c]++;
          }
        }
        if (rowCount === 0 || rowCount === n) good = false;
        grid.push(row);
      }
      if (!good || filled < minFill || filled > maxFill) continue;
      if (colCounts.some(function (v) { return v === 0 || v === n; })) continue;

      const rowMasks = [];
      const colMasks = [];
      for (let r = 0; r < n; r++) {
        let mask = 0;
        for (let c = 0; c < n; c++) if (grid[r][c]) mask |= 1 << c;
        rowMasks.push(mask);
      }
      for (let c = 0; c < n; c++) {
        let mask = 0;
        for (let r = 0; r < n; r++) if (grid[r][c]) mask |= 1 << r;
        colMasks.push(mask);
      }
      const rowKeys = rowMasks.map(function (mask) { return nonoLineKey(mask, n); });
      const colKeys = colMasks.map(function (mask) { return nonoLineKey(mask, n); });
      last = {
        grid: grid,
        rowClues: rowMasks.map(function (mask) { return nonoCluesForMask(mask, n); }),
        colClues: colMasks.map(function (mask) { return nonoCluesForMask(mask, n); })
      };
      if (nonoCountSolutions(rowKeys, colKeys, n, 2) === 1) return last;
    }
    if (last) return last;
    const grid = [];
    for (let r = 0; r < n; r++) {
      const row = new Array(n);
      for (let c = 0; c < n; c++) row[c] = c === r || c === (r + 1) % n;
      grid.push(row);
    }
    const rowMasks = [];
    const colMasks = [];
    for (let r = 0; r < n; r++) {
      let mask = 0;
      for (let c = 0; c < n; c++) if (grid[r][c]) mask |= 1 << c;
      rowMasks.push(mask);
    }
    for (let c = 0; c < n; c++) {
      let mask = 0;
      for (let r = 0; r < n; r++) if (grid[r][c]) mask |= 1 << r;
      colMasks.push(mask);
    }
    return {
      grid: grid,
      rowClues: rowMasks.map(function (mask) { return nonoCluesForMask(mask, n); }),
      colClues: colMasks.map(function (mask) { return nonoCluesForMask(mask, n); })
    };
  }

  function createNonogram(seed, api, options) {
    const hard = !!(options && options.hard);
    const rng = PW.rngFromSeed(seed);
    const n = hard ? 8 : (rng() < 0.5 ? 7 : 6);
    const puzzle = nonoGenerate(rng, n);
    const solution = puzzle.grid;
    const rowClues = puzzle.rowClues;
    const colClues = puzzle.colClues;
    let totalFilled = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (solution[r][c]) totalFilled++;
      }
    }
    const rowSums = rowClues.map(function (clue) { return clue.reduce(function (a, b) { return a + b; }, 0); });
    const colSums = colClues.map(function (clue) { return clue.reduce(function (a, b) { return a + b; }, 0); });

    const root = makeRoot('nonogram-root' + (hard ? ' hard' : ''));
    root.style.setProperty('--nono-n', String(n));
    root.style.setProperty('--nono-color', '#58dcc2');
    root.innerHTML =
      '<div class="nonogram-toolbar" role="group" aria-label="Cell marking mode">' +
        '<button type="button" class="nono-mode is-active" data-nono-mode="fill" aria-pressed="true">' +
          icon('check') + '<span>Fill</span>' +
        '</button>' +
        '<button type="button" class="nono-mode" data-nono-mode="mark" aria-pressed="false">' +
          icon('close') + '<span>Mark ×</span>' +
        '</button>' +
      '</div>' +
      '<div class="nonogram-board" role="group" aria-label="Nonogram ' + n + ' by ' + n + ' board">' +
        '<div class="nono-corner" aria-hidden="true"></div>' +
        '<div class="nono-col-clues" aria-hidden="true"></div>' +
        '<div class="nono-row-clues" aria-hidden="true"></div>' +
        '<div class="nono-cells"></div>' +
      '</div>' +
      '<div class="pz-status" data-status></div>';

    const colCluesEl = root.querySelector('.nono-col-clues');
    const rowCluesEl = root.querySelector('.nono-row-clues');
    const cellsEl = root.querySelector('.nono-cells');
    const statusEl = root.querySelector('[data-status]');
    const modeBtns = Array.prototype.slice.call(root.querySelectorAll('[data-nono-mode]'));
    const colClueEls = [];
    const rowClueEls = [];
    const cells = [];
    const state = new Array(n * n).fill(0);
    let mode = 'fill';
    let hinted = -1;
    let done = false;
    let overLines = 0;

    for (let c = 0; c < n; c++) {
      const d = document.createElement('div');
      d.className = 'nono-clue nono-col-clue';
      colClues[c].forEach(function (num) {
        const span = document.createElement('span');
        span.textContent = String(num);
        d.appendChild(span);
      });
      colCluesEl.appendChild(d);
      colClueEls.push(d);
    }
    for (let r = 0; r < n; r++) {
      const d = document.createElement('div');
      d.className = 'nono-clue nono-row-clue';
      rowClues[r].forEach(function (num) {
        const span = document.createElement('span');
        span.textContent = String(num);
        d.appendChild(span);
      });
      rowCluesEl.appendChild(d);
      rowClueEls.push(d);
    }
    for (let i = 0; i < n * n; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nonogram-cell';
      b.dataset.i = String(i);
      b.addEventListener('click', function () { onCell(i); });
      cells.push(b);
      cellsEl.appendChild(b);
    }

    function maskRuns(mask) {
      const out = [];
      let run = 0;
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) run++;
        else if (run) {
          out.push(run);
          run = 0;
        }
      }
      if (run) out.push(run);
      return out;
    }

    function runsEqual(runs, clue) {
      if (!runs.length) return clue.length === 1 && clue[0] === 0;
      if (runs.length !== clue.length) return false;
      for (let i = 0; i < runs.length; i++) {
        if (runs[i] !== clue[i]) return false;
      }
      return true;
    }

    function rowMask(r) {
      let mask = 0;
      for (let c = 0; c < n; c++) if (state[r * n + c] === 1) mask |= 1 << c;
      return mask;
    }

    function colMask(c) {
      let mask = 0;
      for (let r = 0; r < n; r++) if (state[r * n + c] === 1) mask |= 1 << r;
      return mask;
    }

    function clueTone(runs, clue, sum) {
      if (runsEqual(runs, clue)) return 'done';
      let filled = 0;
      let maxClue = 0;
      for (let i = 0; i < runs.length; i++) filled += runs[i];
      for (let i = 0; i < clue.length; i++) if (clue[i] > maxClue) maxClue = clue[i];
      if (filled > sum) return 'over';
      for (let i = 0; i < runs.length; i++) if (runs[i] > maxClue) return 'over';
      return '';
    }

    function refreshClues() {
      overLines = 0;
      for (let r = 0; r < n; r++) {
        const tone = clueTone(maskRuns(rowMask(r)), rowClues[r], rowSums[r]);
        rowClueEls[r].classList.toggle('done', tone === 'done');
        rowClueEls[r].classList.toggle('over', tone === 'over');
        if (tone === 'over') overLines++;
      }
      for (let c = 0; c < n; c++) {
        const tone = clueTone(maskRuns(colMask(c)), colClues[c], colSums[c]);
        colClueEls[c].classList.toggle('done', tone === 'done');
        colClueEls[c].classList.toggle('over', tone === 'over');
        if (tone === 'over') overLines++;
      }
    }

    function paintCell(i) {
      const b = cells[i];
      const s = state[i];
      const r = Math.floor(i / n);
      const c = i % n;
      b.classList.toggle('is-filled', s === 1);
      b.classList.toggle('is-marked', s === 2);
      b.classList.toggle('hinted', i === hinted);
      b.setAttribute('aria-label',
        'Row ' + (r + 1) + ', column ' + (c + 1) + ', ' +
        (s === 1 ? 'filled' : s === 2 ? 'marked empty' : 'empty') + '.'
      );
    }

    function paintAll() {
      for (let i = 0; i < n * n; i++) paintCell(i);
    }

    function updateStatus() {
      if (done) return;
      let filled = 0;
      for (let i = 0; i < n * n; i++) if (state[i] === 1) filled++;
      if (overLines > 0) {
        setStatus(statusEl, filled + ' of ' + totalFilled + ' filled — a line has too many filled cells.', 'bad');
      } else {
        setStatus(statusEl, filled + ' of ' + totalFilled + ' cells filled.', '');
      }
    }

    function isSolved() {
      for (let r = 0; r < n; r++) {
        if (!runsEqual(maskRuns(rowMask(r)), rowClues[r])) return false;
      }
      for (let c = 0; c < n; c++) {
        if (!runsEqual(maskRuns(colMask(c)), colClues[c])) return false;
      }
      return true;
    }

    function completeIfSolved() {
      if (done || !isSolved()) return false;
      done = true;
      for (let i = 0; i < n * n; i++) cells[i].disabled = true;
      modeBtns.forEach(function (b) { b.disabled = true; });
      setStatus(statusEl, 'Picture revealed — pixel perfect!', 'good');
      cue(api, 'good');
      declareWin(api);
      return true;
    }

    function applyModeUI() {
      modeBtns.forEach(function (btn) {
        const active = btn.dataset.nonoMode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function setMode(next) {
      if (done || next === mode) return;
      mode = next;
      applyModeUI();
      cue(api, 'select');
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { setMode(btn.dataset.nonoMode); });
    });

    function clearHintMark() {
      if (hinted === -1) return;
      const old = hinted;
      hinted = -1;
      paintCell(old);
    }

    function onCell(i) {
      if (done) return;
      clearHintMark();
      const cur = state[i];
      if (mode === 'fill') {
        state[i] = cur === 1 ? 0 : 1;
        cue(api, cur === 1 ? 'erase' : 'tap');
      } else {
        state[i] = cur === 2 ? 0 : 2;
        cue(api, cur === 2 ? 'erase' : 'tap');
      }
      paintCell(i);
      flashClass(cells[i], 'pop', 220);
      refreshClues();
      if (completeIfSolved()) return;
      updateStatus();
    }

    function hint() {
      if (done) return { ok: false, message: 'The picture is already complete.' };
      clearHintMark();
      let target = -1;
      let fillIt = false;
      for (let i = 0; i < n * n; i++) {
        const r = Math.floor(i / n);
        const c = i % n;
        if (solution[r][c] && state[i] !== 1) {
          target = i;
          fillIt = true;
          break;
        }
      }
      if (target === -1) {
        for (let i = 0; i < n * n; i++) {
          const r = Math.floor(i / n);
          const c = i % n;
          if (!solution[r][c] && state[i] === 1) {
            target = i;
            fillIt = false;
            break;
          }
        }
      }
      if (target === -1) {
        for (let i = 0; i < n * n; i++) {
          const r = Math.floor(i / n);
          const c = i % n;
          if (!solution[r][c] && state[i] === 0) {
            target = i;
            fillIt = false;
            break;
          }
        }
      }
      if (target === -1) return { ok: false, message: 'Nothing left to reveal.' };

      state[target] = fillIt ? 1 : 2;
      hinted = target;
      paintCell(target);
      flashClass(cells[target], 'pop', 220);
      refreshClues();
      const r = Math.floor(target / n);
      const c = target % n;
      const where = 'Row ' + (r + 1) + ', column ' + (c + 1);
      const message = fillIt
        ? where + ' belongs in the picture — filled in for you.'
        : where + ' stays empty — marked with ×.';
      if (completeIfSolved()) return { ok: true, message: message + ' That reveals the picture!' };
      updateStatus();
      return { ok: true, message: message };
    }

    function reset() {
      state.fill(0);
      hinted = -1;
      done = false;
      mode = 'fill';
      for (let i = 0; i < n * n; i++) {
        cells[i].disabled = false;
        cells[i].classList.remove('pop');
      }
      modeBtns.forEach(function (b) { b.disabled = false; });
      applyModeUI();
      paintAll();
      refreshClues();
      updateStatus();
    }

    applyModeUI();
    paintAll();
    refreshClues();
    updateStatus();

    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     6. 8-Puzzle — "Slide Shift"
     ======================================================================== */

  function slideNeighbours(index) {
    const r = Math.floor(index / 3);
    const c = index % 3;
    const list = [];
    if (r > 0) list.push(index - 3);
    if (r < 2) list.push(index + 3);
    if (c > 0) list.push(index - 1);
    if (c < 2) list.push(index + 1);
    return list;
  }

  const SLIDE_SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0];

  function slideScramble(rng) {
    const arr = SLIDE_SOLVED.slice();
    let blank = 8;
    let previousBlank = -1;
    for (let step = 0; step < 80; step++) {
      const options = slideNeighbours(blank).filter(function (x) { return x !== previousBlank; });
      const pool = options.length ? options : slideNeighbours(blank);
      const pick = pool[PW.randInt(rng, pool.length)];
      arr[blank] = arr[pick];
      arr[pick] = 0;
      previousBlank = blank;
      blank = pick;
    }
    if (arr.every(function (v, i) { return v === SLIDE_SOLVED[i]; })) {
      const options = slideNeighbours(blank);
      const pick = options[PW.randInt(rng, options.length)];
      arr[blank] = arr[pick];
      arr[pick] = 0;
    }
    return arr;
  }

  function slideNextMove(startArray) {
    const goalKey = SLIDE_SOLVED.join('');
    const start = startArray.slice();
    const startKey = start.join('');
    if (startKey === goalKey) return 0;

    function heur(a) {
      let sum = 0;
      for (let i = 0; i < 9; i++) {
        const v = a[i];
        if (!v) continue;
        const t = v - 1;
        sum += Math.abs(Math.floor(i / 3) - Math.floor(t / 3)) + Math.abs((i % 3) - (t % 3));
      }
      return sum;
    }

    const heap = [];
    function heapPush(node) {
      heap.push(node);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p].f <= heap[i].f) break;
        const tmp = heap[p];
        heap[p] = heap[i];
        heap[i] = tmp;
        i = p;
      }
    }
    function heapPop() {
      const top = heap[0];
      const last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        while (true) {
          const l = 2 * i + 1;
          const r = l + 1;
          let small = i;
          if (l < heap.length && heap[l].f < heap[small].f) small = l;
          if (r < heap.length && heap[r].f < heap[small].f) small = r;
          if (small === i) break;
          const tmp = heap[small];
          heap[small] = heap[i];
          heap[i] = tmp;
          i = small;
        }
      }
      return top;
    }

    const gScore = new Map();
    const parent = new Map();
    const closed = new Set();
    gScore.set(startKey, 0);
    heapPush({ f: heur(start), g: 0, state: start, blank: start.indexOf(0) });

    while (heap.length) {
      const node = heapPop();
      const key = node.state.join('');
      if (closed.has(key)) continue;
      closed.add(key);
      if (key === goalKey) {
        let cur = key;
        let firstTile = 0;
        while (cur !== startKey) {
          const p = parent.get(cur);
          if (!p) return 0;
          firstTile = p.tile;
          cur = p.prev;
        }
        return firstTile;
      }
      const neighbours = slideNeighbours(node.blank);
      for (let k = 0; k < neighbours.length; k++) {
        const nb = neighbours[k];
        const next = node.state.slice();
        const moved = next[nb];
        next[node.blank] = moved;
        next[nb] = 0;
        const nk = next.join('');
        const ng = node.g + 1;
        if (gScore.has(nk) && gScore.get(nk) <= ng) continue;
        gScore.set(nk, ng);
        parent.set(nk, { prev: key, tile: moved });
        heapPush({ f: ng + heur(next), g: ng, state: next, blank: nb });
      }
    }
    return 0;
  }

  function createSlide(seed, api) {
    const rng = PW.rngFromSeed(seed);
    const initial = slideScramble(rng);
    let tiles = initial.slice();
    let moves = 0;
    let hintedTile = 0;
    let done = false;

    const root = makeRoot('slide-root');
    root.innerHTML =
      '<div class="pz-status" data-moves></div>' +
      '<div class="slide-board" role="group" aria-label="Sliding tile puzzle"></div>' +
      '<div class="pz-status" data-hint></div>';

    const board = root.querySelector('.slide-board');
    const movesEl = root.querySelector('[data-moves]');
    const hintEl = root.querySelector('[data-hint]');
    const tileEls = [];

    for (let num = 1; num <= 8; num++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slide-tile';
      b.dataset.num = String(num);
      b.innerHTML = '<span>' + num + '</span>';
      b.style.width = '33.3333%';
      b.style.height = '33.3333%';
      b.addEventListener('click', function () { slide(num); });
      tileEls[num] = b;
      board.appendChild(b);
    }

    function layout(animate) {
      if (!animate) tileEls.forEach(function (b) { b.style.transition = 'none'; });
      for (let num = 1; num <= 8; num++) {
        const idx = tiles.indexOf(num);
        const r = Math.floor(idx / 3);
        const c = idx % 3;
        const b = tileEls[num];
        b.style.left = (c * 100 / 3) + '%';
        b.style.top = (r * 100 / 3) + '%';
        b.setAttribute('aria-label', 'Tile ' + num + ', row ' + (r + 1) + ' column ' + (c + 1));
      }
      if (!animate) {
        void board.offsetWidth;
        window.requestAnimationFrame(function () {
          tileEls.forEach(function (b) { b.style.transition = ''; });
        });
      }
    }

    function updateMoves() {
      movesEl.textContent = 'Moves: ' + moves;
    }

    function clearHint() {
      if (hintedTile && tileEls[hintedTile]) tileEls[hintedTile].classList.remove('hint-target');
      hintedTile = 0;
    }

    function hint() {
      if (done) return { ok: false, message: 'The tiles are already in order.' };
      const next = slideNextMove(tiles);
      if (!next) return { ok: false, message: 'No next move found.' };
      clearHint();
      hintedTile = next;
      tileEls[next].classList.add('hint-target');
      return { ok: true, message: 'Slide tile ' + next + ' next.' };
    }

    function slide(num) {
      if (done) return;
      const idx = tiles.indexOf(num);
      const blank = tiles.indexOf(0);
      const distance = Math.abs(Math.floor(idx / 3) - Math.floor(blank / 3)) + Math.abs((idx % 3) - (blank % 3));
      if (distance !== 1) return;
      clearHint();
      tiles[blank] = num;
      tiles[idx] = 0;
      moves++;
      cue(api, 'tap');
      layout(true);
      updateMoves();
      if (tiles.every(function (v, i) { return v === SLIDE_SOLVED[i]; })) {
        done = true;
        setStatus(hintEl, '1 to 8 in order — beautifully shifted!', 'good');
        cue(api, 'good');
        declareWin(api);
      }
    }

    function reset() {
      tiles = initial.slice();
      moves = 0;
      done = false;
      clearHint();
      layout(false);
      updateMoves();
      setStatus(hintEl, 'Tap a tile next to the gap to slide it.', '');
    }

    layout(false);
    updateMoves();
    setStatus(hintEl, 'Tap a tile next to the gap to slide it.', '');

    return { el: root, reset: reset, hint: hint };
  }

  function createSlideHard(seed, api) {
    const rng = PW.rngFromSeed(seed);
    const SIZE = 4;
    const COUNT = SIZE * SIZE;
    const goal = [];
    for (let n = 1; n < COUNT; n++) goal.push(n);
    goal.push(0);

    const DIRS = [
      { name: 'U', dr: -1, dc: 0, opposite: 'D' },
      { name: 'D', dr: 1, dc: 0, opposite: 'U' },
      { name: 'L', dr: 0, dc: -1, opposite: 'R' },
      { name: 'R', dr: 0, dc: 1, opposite: 'L' }
    ];
    const BY_NAME = {};
    DIRS.forEach(function (d) { BY_NAME[d.name] = d; });

    function neighbourOf(blank, dirName) {
      const r = Math.floor(blank / SIZE);
      const c = blank % SIZE;
      const d = BY_NAME[dirName];
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE) return -1;
      return nr * SIZE + nc;
    }

    function legalDirs(blank, avoidName) {
      return DIRS.filter(function (d) {
        if (avoidName && d.name === avoidName) return false;
        return neighbourOf(blank, d.name) !== -1;
      });
    }

    const tiles = goal.slice();
    let blank = COUNT - 1;
    const scrambleDirs = [];
    let lastDir = null;
    for (let step = 0; step < 60; step++) {
      let options = legalDirs(blank, lastDir ? lastDir.opposite : null);
      if (!options.length) options = legalDirs(blank, null);
      const dir = options[PW.randInt(rng, options.length)];
      const nb = neighbourOf(blank, dir.name);
      tiles[blank] = tiles[nb];
      tiles[nb] = 0;
      blank = nb;
      scrambleDirs.push(dir.name);
      lastDir = dir;
    }
    if (tiles.every(function (v, i) { return v === goal[i]; })) {
      const options = legalDirs(blank, null);
      const dir = options[PW.randInt(rng, options.length)];
      const nb = neighbourOf(blank, dir.name);
      tiles[blank] = tiles[nb];
      tiles[nb] = 0;
      blank = nb;
      scrambleDirs.push(dir.name);
    }

    const initial = tiles.slice();
    const initialQueue = [];
    for (let i = scrambleDirs.length - 1; i >= 0; i--) {
      initialQueue.push(BY_NAME[scrambleDirs[i]].opposite);
    }
    let state = initial.slice();
    let solutionQueue = initialQueue.slice();
    let moves = 0;
    let hintedTile = 0;
    let done = false;

    const root = makeRoot('slide-root hard');
    root.innerHTML =
      '<div class="pz-status" data-moves></div>' +
      '<div class="slide-board" role="group" aria-label="Fifteen tile sliding puzzle"></div>' +
      '<div class="pz-status" data-hint></div>';

    const board = root.querySelector('.slide-board');
    const movesEl = root.querySelector('[data-moves]');
    const hintEl = root.querySelector('[data-hint]');
    const tileEls = [];
    const pct = 100 / SIZE;

    for (let num = 1; num < COUNT; num++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slide-tile';
      b.dataset.num = String(num);
      b.innerHTML = '<span>' + num + '</span>';
      b.style.width = pct + '%';
      b.style.height = pct + '%';
      b.addEventListener('click', function () { slide(num); });
      tileEls[num] = b;
      board.appendChild(b);
    }

    function layout(animate) {
      if (!animate) tileEls.forEach(function (b) { if (b) b.style.transition = 'none'; });
      for (let num = 1; num < COUNT; num++) {
        const idx = state.indexOf(num);
        const r = Math.floor(idx / SIZE);
        const c = idx % SIZE;
        const b = tileEls[num];
        b.style.left = (c * pct) + '%';
        b.style.top = (r * pct) + '%';
        b.setAttribute('aria-label', 'Tile ' + num + ', row ' + (r + 1) + ' column ' + (c + 1));
      }
      if (!animate) {
        void board.offsetWidth;
        window.requestAnimationFrame(function () {
          tileEls.forEach(function (b) { if (b) b.style.transition = ''; });
        });
      }
    }

    function updateMoves() {
      movesEl.textContent = 'Moves: ' + moves;
    }

    function clearHint() {
      if (hintedTile && tileEls[hintedTile]) tileEls[hintedTile].classList.remove('hint-target');
      hintedTile = 0;
    }

    function hint() {
      if (done) return { ok: false, message: 'The tiles are already in order.' };
      if (!solutionQueue.length) return { ok: false, message: 'The tiles are already in order.' };
      const blankNow = state.indexOf(0);
      const nb = neighbourOf(blankNow, solutionQueue[0]);
      if (nb === -1) return { ok: false, message: 'No next move found.' };
      const tile = state[nb];
      clearHint();
      hintedTile = tile;
      tileEls[tile].classList.add('hint-target');
      return { ok: true, message: 'Slide tile ' + tile + ' next.' };
    }

    function slide(num) {
      if (done) return;
      const idx = state.indexOf(num);
      const blankNow = state.indexOf(0);
      const dr = Math.floor(idx / SIZE) - Math.floor(blankNow / SIZE);
      const dc = (idx % SIZE) - (blankNow % SIZE);
      let dirName = null;
      if (dr === -1 && dc === 0) dirName = 'U';
      else if (dr === 1 && dc === 0) dirName = 'D';
      else if (dr === 0 && dc === -1) dirName = 'L';
      else if (dr === 0 && dc === 1) dirName = 'R';
      if (!dirName) return;

      clearHint();
      state[blankNow] = num;
      state[idx] = 0;
      moves++;
      const opposite = BY_NAME[dirName].opposite;
      if (solutionQueue.length && solutionQueue[0] === dirName) {
        solutionQueue.shift();
      } else {
        solutionQueue.unshift(opposite);
      }
      cue(api, 'tap');
      layout(true);
      updateMoves();
      if (state.every(function (v, i) { return v === goal[i]; })) {
        done = true;
        solutionQueue = [];
        setStatus(hintEl, '1 to 15 in order — beautifully shifted!', 'good');
        cue(api, 'good');
        declareWin(api);
      }
    }

    function reset() {
      state = initial.slice();
      solutionQueue = initialQueue.slice();
      moves = 0;
      done = false;
      clearHint();
      layout(false);
      updateMoves();
      setStatus(hintEl, 'Tap a tile next to the gap to slide it.', '');
    }

    layout(false);
    updateMoves();
    setStatus(hintEl, 'Tap a tile next to the gap to slide it.', '');

    return { el: root, reset: reset, hint: hint };
  }

  function createSlideDispatch(seed, api, options) {
    if (options && options.hard) return createSlideHard(seed, api);
    return createSlide(seed, api);
  }

  /* ========================================================================
     7. Pipe Puzzle — "Live Wire"
     ======================================================================== */

  const PIPE_N = 1;
  const PIPE_E = 2;
  const PIPE_S = 4;
  const PIPE_W = 8;
  const PIPE_DIRS = [
    { bit: PIPE_N, dr: -1, dc: 0, opposite: PIPE_S },
    { bit: PIPE_E, dr: 0, dc: 1, opposite: PIPE_W },
    { bit: PIPE_S, dr: 1, dc: 0, opposite: PIPE_N },
    { bit: PIPE_W, dr: 0, dc: -1, opposite: PIPE_E }
  ];

  function rotatePipe(mask) {
    return ((mask << 1) & 15) | ((mask >> 3) & 1);
  }

  function directionBit(dr, dc) {
    if (dr === -1) return PIPE_N;
    if (dr === 1) return PIPE_S;
    if (dc === 1) return PIPE_E;
    return PIPE_W;
  }

  function generatePipePath(rng, side, minLength) {
    const fallbackFour = [[3, 0], [3, 1], [2, 1], [2, 2], [1, 2], [1, 3]];
    const fallbackFive = [[4, 0], [4, 1], [4, 2], [3, 2], [3, 1], [2, 1], [2, 2], [2, 3], [1, 3], [1, 4]];
    const last = side - 1;
    for (let attempt = 0; attempt < 90; attempt++) {
      const startRow = PW.randInt(rng, side);
      const visited = new Set();
      const path = [];
      let found = null;
      visited.add(startRow * side);
      path.push([startRow, 0]);

      function dfs(r, c) {
        if (c === last && path.length >= minLength) {
          found = path.map(function (p) { return p.slice(); });
          return true;
        }
        const moves = PW.shuffle([[-1, 0], [1, 0], [0, 1], [0, -1]], rng);
        for (let k = 0; k < moves.length; k++) {
          const nr = r + moves[k][0];
          const nc = c + moves[k][1];
          if (nr < 0 || nr > last || nc < 0 || nc > last) continue;
          const key = nr * side + nc;
          if (visited.has(key)) continue;
          visited.add(key);
          path.push([nr, nc]);
          if (dfs(nr, nc)) return true;
          path.pop();
          visited.delete(key);
        }
        return false;
      }

      if (dfs(startRow, 0) && found) return found;
    }
    return side === 5 ? fallbackFive : fallbackFour;
  }

  function pipeMarkup(mask) {
    let d = '';
    if (mask & PIPE_N) d += 'M32 32V0 ';
    if (mask & PIPE_E) d += 'M32 32H64 ';
    if (mask & PIPE_S) d += 'M32 32V64 ';
    if (mask & PIPE_W) d += 'M32 32H0 ';
    d = d.trim();
    return (
      '<path d="' + d + '" fill="none" stroke="#0f0b09" stroke-width="17" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="#55d6c2" stroke-width="10" stroke-linecap="round"/>' +
      '<circle cx="32" cy="32" r="10.5" fill="#0f0b09"/>' +
      '<circle cx="32" cy="32" r="6.4" fill="#7fe6d4"/>'
    );
  }

  function createPipes(seed, api, options) {
    const hard = !!(options && options.hard);
    const SIDE = hard ? 5 : 4;
    const COUNT = SIDE * SIDE;
    const rng = PW.rngFromSeed(seed);
    const path = generatePipePath(rng, SIDE, hard ? 10 : 6);
    const solvedOnPath = new Map();

    for (let i = 0; i < path.length; i++) {
      const r = path[i][0];
      const c = path[i][1];
      let mask = 0;
      if (i === 0) mask |= PIPE_W;
      else mask |= directionBit(path[i - 1][0] - r, path[i - 1][1] - c);
      if (i === path.length - 1) mask |= PIPE_E;
      else mask |= directionBit(path[i + 1][0] - r, path[i + 1][1] - c);
      solvedOnPath.set(r * SIDE + c, mask);
    }

    const startIdx = path[0][0] * SIDE + path[0][1];
    const endIdx = path[path.length - 1][0] * SIDE + path[path.length - 1][1];
    const initialMasks = new Array(COUNT).fill(0);

    for (let i = 0; i < COUNT; i++) {
      let base;
      if (solvedOnPath.has(i)) {
        base = solvedOnPath.get(i);
      } else {
        base = rng() < 0.5 ? (PIPE_N | PIPE_S) : (PIPE_N | PIPE_E);
        const warm = PW.randInt(rng, 4);
        for (let k = 0; k < warm; k++) base = rotatePipe(base);
      }
      const turns = PW.randInt(rng, 4);
      let mask = base;
      for (let k = 0; k < turns; k++) mask = rotatePipe(mask);
      initialMasks[i] = mask;
    }

    let masks = initialMasks.slice();
    let hintedIdx = -1;
    let done = false;

    function connectedSet() {
      const seen = new Set();
      if (!(masks[startIdx] & PIPE_W)) return seen;
      const queue = [startIdx];
      seen.add(startIdx);
      while (queue.length) {
        const cur = queue.shift();
        const r = Math.floor(cur / SIDE);
        const c = cur % SIDE;
        const mask = masks[cur];
        for (let k = 0; k < PIPE_DIRS.length; k++) {
          const dir = PIPE_DIRS[k];
          if (!(mask & dir.bit)) continue;
          const nr = r + dir.dr;
          const nc = c + dir.dc;
          if (nr < 0 || nr >= SIDE || nc < 0 || nc >= SIDE) continue;
          const next = nr * SIDE + nc;
          if (seen.has(next)) continue;
          if (masks[next] & dir.opposite) {
            seen.add(next);
            queue.push(next);
          }
        }
      }
      return seen;
    }

    function isConnected() {
      const seen = connectedSet();
      return seen.has(endIdx) && !!(masks[endIdx] & PIPE_E);
    }

    // Make sure the board never opens already solved.
    for (let guard = 0; guard < 8 && isConnected(); guard++) {
      const turned = rotatePipe(initialMasks[startIdx]);
      initialMasks[startIdx] = turned;
      masks[startIdx] = turned;
    }
    masks = initialMasks.slice();

    const root = makeRoot('pipes-root' + (hard ? ' hard' : ''));
    root.innerHTML =
      '<div class="pipes-board" role="group" aria-label="Pipe grid"></div>' +
      '<div class="pz-status" data-status></div>';

    const board = root.querySelector('.pipes-board');
    const statusEl = root.querySelector('[data-status]');
    const cells = [];
    const svgs = [];

    for (let i = 0; i < COUNT; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pipe-cell';
      if (i === startIdx) b.classList.add('is-start');
      if (i === endIdx) b.classList.add('is-end');

      const r = Math.floor(i / SIDE);
      const c = i % SIDE;
      const where = 'row ' + (r + 1) + ', column ' + (c + 1);
      const label = i === startIdx ? 'Power cell, ' + where : i === endIdx ? 'Bulb cell, ' + where : 'Pipe, ' + where;
      b.setAttribute('aria-label', label + '. Tap to rotate.');
      b.dataset.i = String(i);
      b.addEventListener('click', function () { turnPipe(i); });

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'pipe-svg');
      svg.setAttribute('viewBox', '0 0 64 64');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      b.appendChild(svg);
      svgs.push(svg);

      if (i === startIdx) {
        const badge = document.createElement('span');
        badge.className = 'pipe-badge';
        badge.innerHTML = icon('bolt');
        b.appendChild(badge);
      } else if (i === endIdx) {
        const badge = document.createElement('span');
        badge.className = 'pipe-badge';
        badge.innerHTML = icon('bulb');
        b.appendChild(badge);
      }

      cells.push(b);
      board.appendChild(b);
    }

    function paintCell(i) {
      svgs[i].innerHTML = pipeMarkup(masks[i]);
    }

    function paintLive() {
      const live = connectedSet();
      for (let i = 0; i < COUNT; i++) cells[i].classList.toggle('is-live', live.has(i));
    }

    function paintHint() {
      for (let i = 0; i < COUNT; i++) cells[i].classList.toggle('hint-glow', i === hintedIdx);
    }

    function paintAll() {
      for (let i = 0; i < COUNT; i++) paintCell(i);
      paintLive();
      paintHint();
    }

    function turnPipe(idx) {
      if (done) return;
      if (hintedIdx !== -1) {
        hintedIdx = -1;
        paintHint();
      }
      masks[idx] = rotatePipe(masks[idx]);
      paintCell(idx);
      flashClass(cells[idx], 'spin', 200);
      paintLive();
      cue(api, 'tap');
      if (isConnected()) {
        done = true;
        setStatus(statusEl, 'Circuit complete — power is flowing!', 'good');
        cue(api, 'good');
        declareWin(api);
      } else {
        setStatus(statusEl, 'Not connected yet — keep rotating.', '');
      }
    }

    function hint() {
      if (done) return { ok: false, message: 'The circuit is already complete.' };

      const masksFor = masks.map(function (m) {
        const arr = [m];
        for (let k = 1; k < 4; k++) arr.push(rotatePipe(arr[k - 1]));
        return arr;
      });
      let solution = null;

      function walk(cur, curDelta, visited, path) {
        if (cur === endIdx) {
          if (masksFor[cur][curDelta] & PIPE_E) {
            solution = path.slice();
            return true;
          }
          return false;
        }
        const r = Math.floor(cur / SIDE);
        const c = cur % SIDE;
        const mask = masksFor[cur][curDelta];
        for (let k = 0; k < PIPE_DIRS.length; k++) {
          const dir = PIPE_DIRS[k];
          if (!(mask & dir.bit)) continue;
          const nr = r + dir.dr;
          const nc = c + dir.dc;
          if (nr < 0 || nr >= SIDE || nc < 0 || nc >= SIDE) continue;
          const next = nr * SIDE + nc;
          if (visited.has(next)) continue;
          for (let dnext = 0; dnext < 4; dnext++) {
            if (!(masksFor[next][dnext] & dir.opposite)) continue;
            visited.add(next);
            path.push([next, dnext]);
            if (walk(next, dnext, visited, path)) return true;
            path.pop();
            visited.delete(next);
          }
        }
        return false;
      }

      for (let ds = 0; ds < 4 && !solution; ds++) {
        if (!(masksFor[startIdx][ds] & PIPE_W)) continue;
        const visited = new Set([startIdx]);
        const path = [[startIdx, ds]];
        walk(startIdx, ds, visited, path);
      }

      if (!solution) return { ok: false, message: 'No connecting route found from here.' };

      for (let k = 0; k < solution.length; k++) {
        const idx = solution[k][0];
        const taps = solution[k][1];
        if (taps > 0) {
          hintedIdx = idx;
          paintHint();
          const times = taps === 1 ? 'once' : taps === 2 ? 'twice' : 'three times';
          return { ok: true, message: 'Rotate the highlighted pipe ' + times + ' to link the circuit.' };
        }
      }
      return { ok: false, message: 'No pipe needs turning right now.' };
    }

    function reset() {
      masks = initialMasks.slice();
      hintedIdx = -1;
      done = false;
      paintAll();
      setStatus(statusEl, 'Power is not connected yet. Rotate the pipes.', '');
    }

    paintAll();
    setStatus(statusEl, 'Power is not connected yet. Rotate the pipes.', '');

    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     Tower of Hanoi — "Tower Stack"
     ======================================================================== */

  const TOWER_LABELS = ['Start', 'Helper', 'Goal'];

  function towerPosFromPegs(pegs, n) {
    const pos = new Array(n);
    for (let p = 0; p < 3; p++) {
      for (let i = 0; i < pegs[p].length; i++) {
        pos[pegs[p][i] - 1] = p;
      }
    }
    return pos;
  }

  function towerShortestPath(startPos, n) {
    const goalKey = new Array(n).fill(2).join('');
    const startKey = startPos.join('');
    if (startKey === goalKey) return [];
    const queue = [{ pos: startPos.slice(), path: [] }];
    const seen = new Set([startKey]);
    for (let head = 0; head < queue.length; head++) {
      const cur = queue[head];
      const p = cur.pos;
      for (let d = 0; d < n; d++) {
        const from = p[d];
        let top = true;
        for (let k = 0; k < d; k++) {
          if (p[k] === from) {
            top = false;
            break;
          }
        }
        if (!top) continue;
        for (let to = 0; to < 3; to++) {
          if (to === from) continue;
          let legal = true;
          for (let k = 0; k < d; k++) {
            if (p[k] === to) {
              legal = false;
              break;
            }
          }
          if (!legal) continue;
          const np = p.slice();
          np[d] = to;
          const key = np.join('');
          if (seen.has(key)) continue;
          const path = cur.path.concat([{ disc: d + 1, from: from, to: to }]);
          if (key === goalKey) return path;
          seen.add(key);
          queue.push({ pos: np, path: path });
        }
      }
    }
    return null;
  }

  function towerGenerateInitial(rng, n) {
    const minDist = n >= 5 ? 10 : 6;
    let last = null;
    for (let attempt = 0; attempt < 80; attempt++) {
      const pegs = [[], [], []];
      for (let d = n; d >= 1; d--) {
        pegs[PW.randInt(rng, 3)].push(d);
      }
      if (pegs[2].length === n) continue;
      last = pegs;
      const pos = towerPosFromPegs(pegs, n);
      const path = towerShortestPath(pos, n);
      if (path && path.length >= minDist) return pegs;
    }
    if (last) return last;
    const fallback = [[], [], []];
    for (let d = n; d >= 1; d--) fallback[0].push(d);
    return fallback;
  }

  function createTowers(seed, api, options) {
    const hard = !!(options && options.hard);
    const n = hard ? 5 : 4;
    const rng = PW.rngFromSeed(seed);
    const initial = towerGenerateInitial(rng, n);
    let pegs = initial.map(function (p) { return p.slice(); });
    let selected = -1;
    let hintedFrom = -1;
    let hintedTo = -1;
    let moves = 0;
    let done = false;

    const root = makeRoot('tower-root' + (hard ? ' hard' : ''));
    root.innerHTML =
      '<div class="tower-tip">Move the whole stack to the Goal peg. Lift a top disc, tap a peg to drop it — a bigger disc can never sit on a smaller one.</div>' +
      '<div class="tower-board" role="group" aria-label="Three pegs"></div>' +
      '<div class="pz-status" data-status></div>';
    const boardEl = root.querySelector('.tower-board');
    const statusEl = root.querySelector('[data-status]');
    const pegBtns = [];

    for (let p = 0; p < 3; p++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tower-peg' + (p === 2 ? ' is-goal' : '');
      btn.dataset.peg = String(p);
      btn.innerHTML = '<span class="tower-stack"></span><span class="tower-label">' + TOWER_LABELS[p] + '</span>';
      btn.addEventListener('click', function () { onPeg(p); });
      pegBtns.push(btn);
      boardEl.appendChild(btn);
    }

    function pegName(p) {
      return TOWER_LABELS[p];
    }

    function paint() {
      for (let p = 0; p < 3; p++) {
        const btn = pegBtns[p];
        const stack = btn.querySelector('.tower-stack');
        stack.replaceChildren();
        for (let i = 0; i < pegs[p].length; i++) {
          const disc = pegs[p][i];
          const el = document.createElement('span');
          el.className = 'tower-disc d' + disc;
          el.style.width = (34 + (disc / n) * 58) + '%';
          stack.appendChild(el);
        }
        const topDisc = pegs[p].length ? pegs[p][pegs[p].length - 1] : 0;
        btn.classList.toggle('is-selected', selected === p);
        btn.classList.toggle('hint-from', hintedFrom === p);
        btn.classList.toggle('hint-to', hintedTo === p);
        const count = pegs[p].length;
        btn.setAttribute('aria-label',
          TOWER_LABELS[p] + ' peg, ' +
          (count === 0 ? 'empty' : count + (count === 1 ? ' disc, top disc ' : ' discs, top disc ') + topDisc) +
          (selected === p
            ? '. Selected — tap another peg to move its top disc.'
            : '. Tap to ' + (selected === -1 ? 'lift its top disc.' : 'drop the lifted disc here.'))
        );
      }
    }

    function updateStatus() {
      if (done) return;
      setStatus(statusEl, 'Moves: ' + moves + ' · discs on Goal: ' + pegs[2].length + ' / ' + n, '');
    }

    function onPeg(p) {
      if (done) return;
      hintedFrom = -1;
      hintedTo = -1;
      if (selected === -1) {
        if (!pegs[p].length) {
          cue(api, 'fail');
          setStatus(statusEl, 'That peg is empty — pick a peg with a disc on top.', 'bad');
          return;
        }
        selected = p;
        cue(api, 'select');
        paint();
        updateStatus();
        return;
      }
      if (selected === p) {
        selected = -1;
        cue(api, 'select');
        paint();
        updateStatus();
        return;
      }
      const from = selected;
      const disc = pegs[from][pegs[from].length - 1];
      const dest = pegs[p].length ? pegs[p][pegs[p].length - 1] : 0;
      if (dest && disc > dest) {
        cue(api, 'fail');
        setStatus(statusEl, 'Too big — disc ' + disc + ' cannot sit on disc ' + dest + '.', 'bad');
        paint();
        return;
      }
      pegs[from].pop();
      pegs[p].push(disc);
      selected = -1;
      moves++;
      cue(api, 'tap');
      paint();
      if (pegs[2].length === n) {
        done = true;
        setStatus(statusEl, 'Stack complete in ' + moves + ' moves!', 'good');
        cue(api, 'good');
        declareWin(api);
        return;
      }
      updateStatus();
    }

    function hint() {
      if (done) return { ok: false, message: 'The tower is already stacked on the Goal peg.' };
      const pos = towerPosFromPegs(pegs, n);
      const path = towerShortestPath(pos, n);
      if (!path || !path.length) return { ok: false, message: 'Nothing left to move.' };
      const move = path[0];
      hintedFrom = move.from;
      hintedTo = move.to;
      paint();
      return { ok: true, message: 'Move disc ' + move.disc + ' from the ' + pegName(move.from) + ' peg to the ' + pegName(move.to) + ' peg.' };
    }

    function reset() {
      pegs = initial.map(function (p) { return p.slice(); });
      selected = -1;
      hintedFrom = -1;
      hintedTo = -1;
      moves = 0;
      done = false;
      paint();
      updateStatus();
    }

    paint();
    updateStatus();
    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     N Queens — "Crown Guard"
     ======================================================================== */

  function queensSolve(size, blocked, placed) {
    const rowUsed = new Array(size).fill(-1);
    const colUsed = new Array(size).fill(false);
    const diagA = new Array(size * 2).fill(false);
    const diagB = new Array(size * 2).fill(false);
    for (let i = 0; i < placed.length; i++) {
      const q = placed[i];
      rowUsed[q.r] = q.c;
      colUsed[q.c] = true;
      diagA[q.r - q.c + size - 1] = true;
      diagB[q.r + q.c] = true;
    }
    const result = new Array(size).fill(-1);
    function placeRow(r) {
      if (r === size) return true;
      if (rowUsed[r] !== -1) {
        result[r] = rowUsed[r];
        return placeRow(r + 1);
      }
      for (let c = 0; c < size; c++) {
        if (blocked.has(r * size + c)) continue;
        if (colUsed[c]) continue;
        const da = r - c + size - 1;
        const db = r + c;
        if (diagA[da] || diagB[db]) continue;
        colUsed[c] = true;
        diagA[da] = true;
        diagB[db] = true;
        result[r] = c;
        if (placeRow(r + 1)) return true;
        result[r] = -1;
        colUsed[c] = false;
        diagA[da] = false;
        diagB[db] = false;
      }
      return false;
    }
    return placeRow(0) ? result.slice() : null;
  }

  function queensGenerate(rng, size, hard) {
    const blockCount = hard ? 4 : 2;
    for (let attempt = 0; attempt < 160; attempt++) {
      const blocked = new Set();
      while (blocked.size < blockCount) blocked.add(PW.randInt(rng, size * size));
      if (queensSolve(size, blocked, [])) return blocked;
    }
    return new Set();
  }

  function createQueens(seed, api, options) {
    const hard = !!(options && options.hard);
    const rng = PW.rngFromSeed(seed);
    const size = hard ? 8 : (rng() < 0.55 ? 7 : 6);
    const blocked = queensGenerate(rng, size, hard);
    let queens = [];
    let hinted = -1;
    let hintRemove = [];
    let done = false;

    const root = makeRoot('queens-root' + (hard ? ' hard' : ''));
    root.style.setProperty('--queen-n', String(size));
    root.innerHTML =
      '<div class="queens-tip">Place ' + size + ' crowns so no two share a row, column or diagonal. Hatched squares are blocked.</div>' +
      '<div class="queens-board" role="group" aria-label="' + size + ' by ' + size + ' queens board"></div>' +
      '<div class="pz-status" data-status></div>';
    const boardEl = root.querySelector('.queens-board');
    const statusEl = root.querySelector('[data-status]');
    const cells = [];

    for (let i = 0; i < size * size; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'queen-cell' + (blocked.has(i) ? ' is-blocked' : '');
      b.dataset.i = String(i);
      if (blocked.has(i)) b.disabled = true;
      b.addEventListener('click', function () { onCell(i); });
      cells.push(b);
      boardEl.appendChild(b);
    }

    function cellRow(i) {
      return Math.floor(i / size);
    }
    function cellCol(i) {
      return i % size;
    }
    function isAttacked(r, c) {
      for (let k = 0; k < queens.length; k++) {
        const q = queens[k];
        const qr = cellRow(q);
        const qc = cellCol(q);
        if (qr === r || qc === c || Math.abs(qr - r) === Math.abs(qc - c)) return true;
      }
      return false;
    }

    function clearHints() {
      hinted = -1;
      hintRemove = [];
    }

    function paint() {
      const queenSet = new Set(queens);
      for (let i = 0; i < size * size; i++) {
        const b = cells[i];
        const r = cellRow(i);
        const c = cellCol(i);
        const isBlocked = blocked.has(i);
        const isQueen = queenSet.has(i);
        const attacked = !isBlocked && !isQueen && isAttacked(r, c);
        b.classList.toggle('is-queen', isQueen);
        b.classList.toggle('is-attacked', attacked);
        b.classList.toggle('hint-target', i === hinted);
        b.classList.toggle('hint-remove', hintRemove.indexOf(i) !== -1);
        b.disabled = isBlocked || done;
        b.innerHTML = isQueen ? icon('crown') : '';
        let stateText = 'empty square';
        if (isBlocked) stateText = 'blocked square';
        else if (isQueen) stateText = 'crown';
        else if (attacked) stateText = 'attacked square';
        b.setAttribute('aria-label', 'Row ' + (r + 1) + ', column ' + (c + 1) + ', ' + stateText + '.');
      }
    }

    function updateStatus() {
      if (done) return;
      setStatus(statusEl, 'Crowns placed: ' + queens.length + ' / ' + size, '');
    }

    function onCell(i) {
      if (done || blocked.has(i)) return;
      clearHints();
      const r = cellRow(i);
      const c = cellCol(i);
      const index = queens.indexOf(i);
      if (index !== -1) {
        queens.splice(index, 1);
        cue(api, 'erase');
        paint();
        updateStatus();
        return;
      }
      if (isAttacked(r, c)) {
        cue(api, 'fail');
        flashClass(cells[i], 'nope', 240);
        setStatus(statusEl, 'Attacked — crowns cannot share a row, column or diagonal.', 'bad');
        paint();
        return;
      }
      queens.push(i);
      cue(api, 'tap');
      paint();
      flashClass(cells[i], 'pop', 220);
      if (queens.length === size) {
        done = true;
        paint();
        setStatus(statusEl, 'All ' + size + ' crowns are safe — board solved!', 'good');
        cue(api, 'good');
        declareWin(api);
        return;
      }
      updateStatus();
    }

    function hint() {
      if (done) return { ok: false, message: 'All crowns are already placed.' };
      clearHints();
      const placed = queens.map(function (i) { return { r: cellRow(i), c: cellCol(i) }; });
      const solution = queensSolve(size, blocked, placed);
      if (solution) {
        const occupiedRows = new Set(placed.map(function (q) { return q.r; }));
        for (let r = 0; r < size; r++) {
          if (occupiedRows.has(r)) continue;
          hinted = r * size + solution[r];
          paint();
          return { ok: true, message: 'Row ' + (r + 1) + ', column ' + (solution[r] + 1) + ' is safe and still lets you finish.' };
        }
        return { ok: false, message: 'No crowns left to place.' };
      }
      let bestRemove = null;
      const k = queens.length;
      const total = 1 << k;
      for (let count = 1; count <= k && !bestRemove; count++) {
        for (let mask = 1; mask < total && !bestRemove; mask++) {
          if (countBits(mask) !== count) continue;
          const remaining = [];
          for (let j = 0; j < k; j++) {
            if (!(mask & (1 << j))) remaining.push(placed[j]);
          }
          if (queensSolve(size, blocked, remaining)) {
            bestRemove = [];
            for (let j = 0; j < k; j++) {
              if (mask & (1 << j)) bestRemove.push(queens[j]);
            }
          }
        }
      }
      if (!bestRemove) return { ok: false, message: 'Try removing a crown or two.' };
      hintRemove = bestRemove;
      paint();
      return {
        ok: true,
        message: bestRemove.length === 1
          ? 'Remove the highlighted crown — it leaves no way to finish.'
          : 'Remove the highlighted crowns — they leave no way to finish.'
      };
    }

    function reset() {
      queens = [];
      clearHints();
      done = false;
      for (let i = 0; i < size * size; i++) cells[i].classList.remove('pop', 'nope');
      paint();
      updateStatus();
    }

    paint();
    updateStatus();
    return { el: root, reset: reset, hint: hint };
  }

  /* ========================================================================
     Registry
     ======================================================================== */

  PW.PUZZLE_ORDER = ['sudoku', 'towers', 'code', 'mines', 'queens', 'slide', 'pipes'];

  PW.PUZZLES = {
    sudoku: {
      title: 'Number Grid',
      kind: 'Sudoku',
      icon: 'sudoku',
      accent: '#f3b95f',
      how: 'Fill a 6×6 grid so every row, column and 2×3 box holds 1–6.',
      instruction: 'Fill the 6×6 grid so every row, column and 2×3 box contains 1–6. Tap a tile, then pick a number.',
      hardInstruction: 'Bonus size: fill the 9×9 grid so every row, column and 3×3 box contains 1–9. Tap a tile, then pick a number.',
      create: createSudokuDispatch
    },
    towers: {
      title: 'Tower Stack',
      kind: 'Tower of Hanoi',
      icon: 'tower',
      accent: '#ffc07a',
      how: 'Move the whole stack of discs to the Goal peg without placing a bigger disc on a smaller one.',
      instruction: 'Move every disc to the Goal peg. Tap a peg to lift its top disc, then tap another peg to drop it. A bigger disc can never sit on a smaller one.',
      hardInstruction: 'Bonus size: five discs. Move the whole stack to the Goal peg, one disc at a time, without placing a bigger disc on a smaller one.',
      create: createTowers
    },
    code: {
      title: 'Crack the Code',
      kind: 'Codebreaker',
      icon: 'key',
      accent: '#ff9b7f',
      how: 'Deduce a secret 3-digit code from exact and misplaced clues.',
      instruction: 'Guess the secret 3-digit code. Filled pip = right digit, right spot. Hollow pip = right digit, wrong spot. No repeats.',
      hardInstruction: 'Bonus size: guess the secret 4-digit code. Filled pip = right digit, right spot. Hollow pip = right digit, wrong spot. No repeats.',
      create: createCode
    },
    mines: {
      title: 'Minefield',
      kind: 'Minesweeper',
      icon: 'mine',
      accent: '#ff7a6e',
      how: 'Read the numbers and uncover every safe tile without losing all three hearts.',
      instruction: 'A number tells you how many mines touch that tile. Reveal all 13 safe tiles. Your first tap is safe; three booms reset the board.',
      hardInstruction: 'Bonus size: a 5×5 minefield with 5 mines. Reveal all 20 safe tiles. Your first tap is safe; three booms reset the board.',
      create: createMines
    },
    queens: {
      title: 'Crown Guard',
      kind: 'N Queens',
      icon: 'crown',
      accent: '#c9a7ff',
      how: 'Place one crown in every row so no two crowns share a column or diagonal.',
      instruction: 'Place a crown in each row so no two crowns share the same row, column or diagonal. Tap an empty safe square to place a crown; tap a crown to remove it.',
      hardInstruction: 'Bonus size: an 8×8 board. Place eight crowns so no two share a row, column or diagonal.',
      create: createQueens
    },
    slide: {
      title: 'Slide Shift',
      kind: '8-Puzzle',
      icon: 'slide',
      accent: '#93aaff',
      how: 'Slide the eight numbered tiles back into order, 1 through 8.',
      instruction: 'Slide the numbered tiles into order, 1 through 8, with the gap at the bottom right. You can only move a tile next to the gap.',
      hardInstruction: 'Bonus size: a 4×4 fifteen puzzle. Slide the numbered tiles into order, 1 through 15, with the gap at the bottom right.',
      create: createSlideDispatch
    },
    pipes: {
      title: 'Live Wire',
      kind: 'Pipe Puzzle',
      icon: 'pipes',
      accent: '#66d9e8',
      how: 'Rotate pipe tiles to carry power from the power cell to the bulb cell.',
      instruction: 'Tap pipes to rotate them. Link the power cell (bolt badge) to the bulb cell so the live glow reaches it.',
      hardInstruction: 'Bonus size: a 5×5 pipe grid. Rotate pipes to carry power from the power cell (bolt badge) to the bulb cell.',
      create: createPipes
    }
  };
})();
