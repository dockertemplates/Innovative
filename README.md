# Puzzle Walls

A daily brick-breaking puzzle game. Each day gives you three walls, and every wall hides seven puzzle bricks — one for each of seven different puzzles. Crack a brick open, solve what is inside, and the brick shatters. Smash all seven bricks to bring the wall down. Three walls a day means twenty-one puzzles, then fresh walls at midnight.

## Play

Open `index.html` in a browser, or press **Run** in FreeMilk. There is no build step and no dependencies.

- Tap a brick to reveal its hidden puzzle.
- Solve it to smash the brick. Closing a puzzle halfway keeps your progress for that visit.
- Break all seven bricks in a wall to topple it.
- Stuck? Every wall includes one free hint. Use the **Hint** button inside any puzzle on that wall; hints refresh with the walls at midnight.
- Three walls per day, 21 puzzles maximum. Progress, hints used, streak and sound preference are saved on the device.

## The seven hidden puzzles

| Brick | Puzzle | What you do |
| --- | --- | --- |
| Number Grid | Mini Sudoku | Fill a 4×4 grid so every row, column and 2×2 box holds 1–4. |
| Fuse Box | Lights Out | Flip switches to light all nine bulbs; each tap flips its neighbours too. |
| Crack the Code | Codebreaker | Deduce a secret 3-digit code from exact and misplaced clues. |
| Minefield | Minesweeper | Read the numbers and clear all 13 safe tiles with three hearts. |
| Domino Tiling | Dominoes | Cover every open tile with dominoes. |
| Slide Shift | 8-Puzzle | Slide the numbered tiles back into order, 1 to 8. |
| Live Wire | Pipe Puzzle | Rotate pipes to carry power from the power cell to the bulb cell. |

## How it works

- **Daily reset:** The local calendar date is the daily key. New walls appear at local midnight, and the countdown in the footer shows when.
- **Fair daily seeds:** Each wall's puzzle order and each puzzle's layout come from a seeded generator tied to the date, wall and brick. Reloading gives the same puzzles; nobody gets a dud hand.
- **Seven different puzzles per wall:** Every wall holds a shuffled set of all seven puzzle types, one each, so each day has 21 puzzles with every type appearing three times.
- **Guaranteed solvable:** Every generator builds from a solved state or verifies uniqueness/solvability before presenting the puzzle.
- **One hint per wall:** Hint use is stored per wall in the daily save. Each puzzle's hint gives one useful next step (such as filling a correct Sudoku digit, opening a safe mine tile, crossing an absent code digit off the keypad, marking a needed switch, tile, domino or pipe, or highlighting the next slide) and the wall's hint allowance resets at midnight.
- **Saving:** Progress is kept in `localStorage` under `puzzle-walls-v1`; streaks and all-time brick counts carry across days.
- **No network:** Icons, sounds (Web Audio) and visuals are made in the browser. Nothing is fetched.

## Files

- `index.html` — page shell and modals
- `styles.css` — brick wall, puzzle boards, animations and responsive layout
- `puzzles.js` — generators and interfaces for the seven puzzles
- `app.js` — daily state, wall/brick rendering, modal flow, sound and celebration

## Notes

- Best played on a phone; the layout also centres nicely on a desktop.
- `prefers-reduced-motion` is respected: confetti, debris and sliding transitions are skipped or shortened.
- Each puzzle works with touch, mouse and keyboard. Arrow keys switch walls; Escape closes an open sheet.
