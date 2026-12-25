# Puzzle Walls

A daily brick-breaking puzzle game. Each day gives you three walls, and every wall hides seven puzzle bricks — one for each of seven different puzzles. Crack a brick open, solve what is inside, and the brick shatters. Smash all seven bricks to bring the wall down. Three walls a day means twenty-one puzzles, then fresh walls at midnight. Break daily walls during the week and a seventh-day bonus wall of harder puzzles unlocks on Sunday.

## Play

Open `index.html` in a browser, or press **Run** in FreeMilk. There is no build step and no dependencies.

- Tap a brick to reveal its hidden puzzle.
- Solve it to smash the brick. Closing a puzzle halfway keeps your progress for that visit.
- Break all seven bricks in a wall to topple it.
- Stuck? Every wall includes one free hint. Use the **Hint** button inside any puzzle on that wall; hints refresh with the walls at midnight.
- Three walls per day, 21 puzzles maximum. Progress, hints used, streak and sound preference are saved on the device.
- **Weekly bonus:** The app tracks how many daily walls you break during the Monday–Sunday week. On Sunday — the seventh day — a bonus wall unlocks with seven harder versions of the same puzzle types. It has its own save slot and does not count toward the daily 21.
- **Calendar practice:** The calendar button in the header shows the last fourteen days with three completion marks per day (one per wall broken). Tap any past day to replay its three walls as practice; practice uses that day's seeds and never changes today's progress, streak or all-time totals.
- **Wall themes:** Tap **Theme** in the footer to pick a look — Terracotta, Midnight Blue, Mossy Stone or Candy Shop. The choice restyles the wall frame, bricks, page glow and puzzle-sheet trim, and is saved on the device.

## The seven hidden puzzles

| Brick | Puzzle | What you do |
| --- | --- | --- |
| Number Grid | Sudoku | Fill a 6×6 grid so every row, column and 2×3 box holds 1–6. |
| Tower Stack | Tower of Hanoi | Move the whole stack of discs to the Goal peg, never putting a bigger disc on a smaller one. |
| Crack the Code | Codebreaker | Deduce a secret 3-digit code from exact and misplaced clues. |
| Minefield | Minesweeper | Read the numbers and clear all 13 safe tiles with three hearts. |
| Crown Guard | N Queens | Place one crown in each row so no two crowns share a column or diagonal. |
| Slide Shift | 8-Puzzle | Slide the numbered tiles back into order, 1 to 8. |
| Live Wire | Pipe Puzzle | Rotate pipes to carry power from the power cell to the bulb cell. |

## Weekly bonus wall

The weekly bonus bar shows how many daily walls have been broken this week (out of 21) and when the bonus unlocks. On Sunday the **Play bonus** button opens a special wall with seven harder puzzles:

| Puzzle | Bonus setting |
| --- | --- |
| Number Grid | 9×9 Sudoku with 3×3 boxes and digits 1–9 |
| Tower Stack | Five discs instead of four |
| Crack the Code | 4-digit code, no repeats |
| Minefield | 5×5 board with 5 mines |
| Crown Guard | 8×8 board with eight crowns |
| Slide Shift | 4×4 fifteen puzzle |
| Live Wire | 5×5 pipe grid with a longer route |

The bonus wall saves its own seven bricks, has its own free hint, and resets with the new week. Its bricks do not change the daily 21-puzzle count or the three-wall daily limit.

## How it works

- **Daily reset:** The local calendar date is the daily key. New walls appear at local midnight, and the countdown in the footer shows when.
- **Fair daily seeds:** Each wall's puzzle order and each puzzle's layout come from a seeded generator tied to the date, wall and brick. Reloading gives the same puzzles; nobody gets a dud hand.
- **Seven different puzzles per wall:** Every wall holds a shuffled set of all seven puzzle types, one each, so each day has 21 puzzles with every type appearing three times.
- **Guaranteed solvable:** Every generator builds from a solved state or verifies uniqueness/solvability before presenting the puzzle.
- **One hint per wall:** Hint use is stored per wall in the daily save. Each puzzle's hint gives one useful next step (such as filling a correct Sudoku digit, suggesting the next disc move, crossing an absent code digit off the keypad, marking a safe crown or pipe, or highlighting the next slide) and the wall's hint allowance resets at midnight.
- **Weekly tracking:** Daily wall completions increment the week's count. The week starts on Monday, the seventh day is Sunday, and the weekly record resets on Monday. Bonus progress and the bonus wall's free hint are stored in the same weekly record.
- **Daily history & practice:** A per-date history records how many daily walls were broken each day, feeding the calendar's completion marks. Practice runs in a temporary copy of the game using the chosen past date's seeds; time spent there is not written to the daily save, so today's progress, streak and totals stay as they were.
- **Saving:** Progress is kept in `localStorage` under `puzzle-walls-v1`; streaks, all-time brick counts, muted state and the chosen wall theme carry across days.
- **No network:** Icons, sound effects, music and visuals are made in the browser. Nothing is fetched. A tense cinematic theme plays in the background on the wall screen, each of the seven puzzles switches to its own tense soundtrack, and the cues for correct, wrong, hint, smash and victory moments are distinct.

## Files

- `index.html` — page shell and modals
- `styles.css` — brick wall, puzzle boards, animations and responsive layout
- `puzzles.js` — generators and interfaces for the seven puzzles
- `app.js` — daily state, wall/brick rendering, modal flow, sound and celebration

## Notes

- Best played on a phone; the layout also centres nicely on a desktop.
- `prefers-reduced-motion` is respected: confetti, debris and sliding transitions are skipped or shortened.
- Each puzzle works with touch, mouse and keyboard. Arrow keys switch walls; Escape closes an open sheet.
