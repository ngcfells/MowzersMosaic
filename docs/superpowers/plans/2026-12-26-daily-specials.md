# Daily specials: implementation plan

> Built in one session by the agent itself (superpowers:executing-plans): this repository allows no sub-agents unless the owner asks.
> The owner said "approved and do it" on 2026-12-26, so the plan is not held for another review.

**Goal:** every Daily Puzzle plays its own new-puzzle and win animation for what that day is, and names the day on screen.

**Architecture:** one text list (`docs/daily/*.txt`) is the source for every day's name, sentence and two story lines; a script
turns it into a small module that is always loaded. The scenes are in monthly pieces, fetched as the seasons are. The app asks for a
special by the puzzle's own daily date and falls back to the usual animation when there is none.

**Tech stack:** TypeScript, Vite, Web Animations, SVG strings, Vitest, Playwright. No new dependency.

**Spec:** `docs/superpowers/specs/2026-12-26-daily-specials-design.md`

## Global constraints

- Specials play only on Daily Puzzles. A cat day comes before anything else.
- Never the same scene with different actors: no two story lines tell the same thing once the actors are taken out.
- Quiet days: no joke, no "Happy", no fireworks. Days of faith: never a joke, and the scene ends without words.
- No ordinary cats under water. No names, quotes, logos or music of films, shows or brands. No new music.
- `src/game/daily-frozen.ts` and the tour's numbers do not change.
- Offline: this month's piece and the next month's.

## Review focus

- A daily left open over midnight and won the next day: it celebrates the day it was made for. (Task 2)
- An old daily opened by its date: never says "Today is". (Task 2)
- The month's piece cannot be fetched: the usual animation plays, the day is still named, the board comes. (Task 3)
- A scene throws: the board comes all the same. (Task 3)
- A long name on a 320 px phone: the card wraps and stays on the page. (Task 3)

## Files

| File | What it is for |
|---|---|
| `docs/daily/*.txt` | The list: date, tone, name, sentence, new-puzzle story, win story |
| `scripts/daily-days.mjs` | Makes `src/daily/days.ts` from the list |
| `src/daily/days.ts` | Made by the script: names, sentences, tones |
| `src/daily/index.ts` | Which day a date gets; the words for the card and the sheet |
| `src/daily/load.ts` | Fetches a month's piece, keeps two offline |
| `src/daily/season-kit-daily.ts` | Shared parts. The name keeps the service worker's rule for `season-kit-` files |
| `src/daily/<month>/season-daily-<mm>.ts` | A month's piece; one file a day beside it |

### Task 1: the story list

- [ ] Write all 366 dates and the moving days in `docs/daily/*.txt`, `MM-DD | tone | name | sentence | new puzzle | win`.
- [ ] `tests/daily-list.test.ts`: every date of a leap year is there once; every field is filled; no two story lines are equal; names
  fit in 44 characters and sentences in 110.
- [ ] Read all story lines against each other and against the scenes in the game; change the ones that repeat.

### Task 2: which day it is

- [ ] `tests/daily-special.test.ts`, failing first: `specialOf(new Date(2027, 1, 22)).name` is the cat day; March 28, 2027 is Respect
  Your Cat Day with `also: 'Easter'`; November 25, 2027 is Thanksgiving; December 25 is Fleas Navipaws in every year; February 29,
  2028 has its own; every date from 2027 to 2036 gives a day; `dayWords(special, isToday)` says "Today is" only when `isToday`.
- [ ] `src/daily/index.ts`: `specialOf(date: Date): Special`, `Special = { key, name, line, tone, month, also? }`,
  `dayWords(special, isToday, label): { over: string; title: string }`.

### Task 3: into the game

- [ ] `src/daily/load.ts`: `loadDaily(month): Promise<boolean>`, `sceneOf(key)`, `winOf(key)`, `keepDailyOffline(now)`.
- [ ] `app.ts`: `playShuffle` and `buildCelebration` ask for the special when `puzzle.daily` is set; the sheet names the day in
  `greetWin`; reduced motion and "None" keep the sentence. Developer View gets a date field.
- [ ] Unit tests for loading and failure; browser tests: a daily shows its name, a normal board does not, a failing piece still gives a
  board, the card fits at 320 px.

### Task 4: the scenes, in calendar order from December 27

For each batch: write the scenes from their story lines; run them all on a phone and a wide page (`tests/daily-scenes.spec.ts` plays
every scene that exists and fails on an error); look at pictures of the batch side by side; full checks; commit, push, deploy.

### Task 5: Festivus in the holiday groups

- [x] Two animations of its own in the Non-Seasonal group, after the rules for a new holiday in `HANDOFF.md`, different from the daily's.

### Task 6: hand over

- [ ] `HANDOFF.md`: how the list, the pieces and the scenes work, and which dates are live.
