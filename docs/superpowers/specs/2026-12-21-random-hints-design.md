# Random hints: design (2026-12-21)

**Approved by the owner on 2026-12-21 and built:** `findHintChoices`, `pickHint` and `hintKey` in `src/game/hint.ts`;
`showHint` in `src/ui/app.ts`. A different hint is a new hint (+1 minute when timed); the same one again is free.
`findNextHint` (first in reading order) stays for the audit scripts. Benchmark 4 has since replaced benchmark 3.

## Why

Real players do not hunt for the best overlap: most need the hint to spot one at all, and those who spot one use the first
they notice. Today's hint always offers the first working step in reading order. On big boards that route is an unlucky
one: an Extra large Thoughtful board took 17 overlaps by hints, where a random pick takes 1 on a typical run
(`docs/hint-mode-tester-thoughtful.md`). Random picks match how the levels are already graded (benchmark 3's ordinary
players take a random working overlap), so hint users would meet the level the board was made for.

The owner also wants a second press of Hint to offer a **different** hint when there is one: people understand some
explanations better than others.

## What changes (owner's choices)

- Each press of Hint picks a hint **at random** from the working ones, not the first in reading order.
- Not fixed to the board or position: pressing Hint again gives another, different random hint, if one is available.

## Proposed details (my calls, for the owner to correct)

- **Easiest kind first, as now.** The random pick is among the hints of the simplest kind available: one-clue steps if
  any exist; else touching overlaps; else gap overlaps; else a what-if. A press never offers an overlap while a one-clue
  step exists, so hints do not get harder by being random.
- **Different on each press, until they run out.** The hints shown since the player last changed the board are not offered
  again until every one of that kind has been shown; then the round starts over. If only one hint is available, pressing
  again shows it again.
- **Cost:** a different hint is a new hint. It counts toward the hints used (and the Logic score), and adds 1 minute in a
  timed game, as each new hint does today. Showing the same hint again (when it is the only one) stays free.
- **Show me** marks the squares of the hint on screen, as now.
- **Everything else stays:** the hint texts, highlights, "Check your marks" when marks are wrong, the Daily, the boards,
  seeds and the levels (benchmark 3 is unchanged; it grades with random players already).

## Approaches considered

- **A. Random hint, fixed per board and position** (pressing again shows the same one). Rejected by the owner: people may
  need a different explanation.
- **A, not fixed (chosen):** random on every press, different from the ones just shown.
- **B. Tighten the generator** (15 of 16 ordinary players within the level). Left for later, to judge after real play with
  random hints.

## Checks

- The hint mode tester (`scripts/audit/hint-mode-tester.ts`) is switched to the game's new hint and rerun at all four sizes;
  results are expected close to the random-pick tester's (`hint-random-tester.ts`).
- Unit tests: a hint press picks among all working hints of the simplest kind; a second press differs when another exists;
  it repeats when only one exists; never an overlap while a one-clue step exists.
- Browser tests that expect a particular hint pin the random choice (as `pinWin` does for animations).
- Benchmark docs: a note that the "comparisons" column was the old first-pick hint.
