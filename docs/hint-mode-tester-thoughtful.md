# Hint mode tester: Thoughtful at every size (2026-12-21)

**Asked by the owner on 2026-12-21:** solve Thoughtful boards with the hint creator alone and see how that measures up
against the defined difficulty levels ([benchmark 3](difficulty-benchmark-3.md)). Medium first, then Large, Small and
Extra large by the same method.

## The method

The **hint mode tester** presses Hint, then "Show me", until the board is done. It uses the game's own hint creator
(`findNextHint` in `src/game/hint.ts`, as the Hint button calls it), so overlaps come before any what-if. Every hint is
counted by kind: a clue already met (clear the rest), a clue that needs every square left (fill them), touching overlap, gap
overlap ("one square between them") and what-if. It checks that no hint marks a square wrongly. The hint solve is then
graded with benchmark 3's ranges, and set against the level's own measure on the same board: what 3 of 16 simulated
ordinary players in 4 finish within.

At each size, two sets of 100 Thoughtful boards:

- **Set A:** benchmark 3's own boards, rebuilt from its start seeds. At every size all 100 seeds matched the benchmark's, and
  the ordinary-player counts recomputed here matched it on all 100.
- **Set B:** 100 new boards from seeds the benchmark never used (start 5,000,000).

Script: `scripts/audit/hint-mode-tester.ts`. Per-board CSV and summary JSON for each size and set: `scripts/audit/out/hint-mode-*`.
All 800 boards take about 20 seconds.

Thoughtful is defined as **1 to 2 touching overlaps and no gap overlaps**. Challenging is 3 to 4 touching, no gap.

## Results (both sets, 200 boards a size)

| | Small 6 × 10 | Medium 8 × 13 | Large 10 × 16 | Extra large 12 × 19 |
|---|---|---|---|---|
| Solved by hints alone | 200 | 200 | 200 | 200 |
| Wrong squares marked by a hint | 0 | 0 | 0 | 0 |
| Gap overlaps, what-ifs | 0 | 0 | 0 | 0 |
| Hints per board | 23.7 | 42.9 | 67.4 | 97.2 |
| Touching overlaps with hints, average | 1.60 | 1.79 | 1.99 | 2.28 |
| Ordinary players, average | 1.67 | 1.78 | 1.86 | 1.88 |
| Cleverest solve, average (Set A) | 1.19 | 1.27 | 1.27 | 1.30 |

Set A and Set B agree at every size (touching with hints, A then B: Small 1.58, 1.62; Medium 1.75, 1.83; Large 1.89, 2.09;
Extra large 2.14, 2.42).

### Which level the hint solve reads as

| Reads as | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful (1 to 2) | 183 (91.5%) | 175 (87.5%) | 166 (83%) | 149 (74.5%) |
| Challenging (3 to 4) | 15 (7.5%) | 21 (10.5%) | 25 (12.5%) | 39 (19.5%) |
| Above Challenging (5 or more) | 2 (1%) | 4 (2%) | 9 (4.5%) | 12 (6%) |

By the ordinary-player measure every one of the 800 boards is Thoughtful, as the maker guarantees.

### Touching overlaps the hints took, boards

| Overlaps | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 13 | 17 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Small | 104 | 79 | 12 | 3 | 2 | | | | | | |
| Medium | 81 | 94 | 17 | 4 | 3 | | 1 | | | | |
| Large | 71 | 95 | 17 | 8 | 4 | 3 | | 2 | | | |
| Extra large | 58 | 91 | 28 | 11 | 5 | 4 | | | 1 | 1 | 1 |

### Board by board: hints against ordinary players

| Hints took | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| One fewer | 41 | 41 | 44 | 40 |
| The same | 138 | 131 | 121 | 104 |
| More | 21 | 28 | 35 | 56 |
| of those, two or more | 5 | 9 | 17 | 23 |

### The boards hints found hardest

| Seed | Hint overlaps | Ordinary players |
|---|---|---|
| `12x19u#9ee3d99d2c42ff40eae83cf69137ac` | 17 | 2 |
| `12x19u#3c908a9aab5a45e12b1a31a1bff647` | 13 | 1 |
| `12x19u#8f31428a6ed7f78b06f3b2a8da77ff` | 9 | 2 |
| `10x16u#d82335e02132d6dc4f121af84539e3` | 8 | 2 |
| `10x16u#5141814edc63f9669506ab50985bc3` | 8 | 2 |
| `8x13u#9f4db3ff0cb5827d803137eda64613` | 7 | 1 |
| `6x10u#3e040f9fa3eacf7dc8ee393ce86e9c` | 5 | 2 |
| `6x10u#89bc6a6a18bcff3c623ba9f783f777` | 5 | 2 |

## What it says

1. **Hints are sound at every size.** 800 boards solved, no wrong square, no what-if and no gap overlap needed.
2. **At Small and Medium, hint mode agrees with the level on average** (1.60 and 1.79 against the 1 to 2 range), and about
   9 boards in 10 read as Thoughtful.
3. **The bigger the board, the more often hints play harder than the level.** Thoughtful by hints falls from 91.5% at Small
   to 74.5% at Extra large, where 1 board in 4 reads as Challenging or harder, and the average (2.28) is just above the
   range. Ordinary players barely change with size (1.67 to 1.88).
4. **The spread is the problem, not the average.** About 1 board in 5 is a little easier with hints at every size. The
   harder ones grow with size: at Extra large 23 boards in 200 took two or more extra overlaps, and the worst took 17 where
   ordinary players need 2.
5. **Why:** the hint creator offers the first comparison that works, in reading order (touching first), not the one that
   settles the most. A big board has more working comparisons, so there are more chances to pick one that settles a square or
   two and leaves more comparisons for later. The parked "smarter overlap hints" idea (offer the overlap that unlocks the most)
   is the fix if wanted; the hint system is unchanged on purpose for now.
6. **Benchmark 3's "comparisons" column is the hint system.** At every size the tester's overlap count equals that column on
   all 100 benchmark boards, so the benchmark's hint figures for the other levels can be read as hint mode results.

## Follow-up: the hint picks a random working overlap (2026-12-21)

**Asked by the owner:** have the hint resolver choose an overlap at random, and test that before changing any boards.
Script: `scripts/audit/hint-random-tester.ts` (only the test player changes; the game's hint is untouched). When the hint
would be an overlap, the player takes one of the working overlaps at random (touching before gap, as the real hint). Each
board is played 16 times, seeded by the board so the results repeat. Same 800 boards as above (both sets at each size).

| 200 boards a size | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Overlaps on offer when one is needed, average | 2.4 | 3.0 | 3.3 | 3.7 |
| Touching overlaps, first-pick hint (today) | 1.60 | 1.79 | 1.99 | 2.28 |
| Touching overlaps, random-pick hint, average run | 1.49 | 1.67 | 1.73 | 1.81 |
| Ordinary players (level measure) | 1.67 | 1.78 | 1.86 | 1.88 |
| Random runs that read as Thoughtful | 94.4% | 91.0% | 89.5% | 87.7% |
| Random runs that read as Challenging | 5.2% | 8.0% | 10.0% | 11.0% |
| Random runs above Challenging | 0.4% | 0.9% | 0.5% | 1.2% |

Boards that read as Thoughtful:

| Measured by | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| First-pick hint (today) | 91.5% | 87.5% | 83% | 74.5% |
| Random pick, typical run (median of 16) | 99.5% | 98.5% | 97.5% | 97.5% |
| Random pick, unlucky run (3 runs in 4 finish within) | 94% | 88% | 84.5% | 81% |
| Random pick, every one of 16 runs | 73% | 62% | 56% | 54% |

No run marked a wrong square, needed a gap overlap or a what-if.

The boards the first-pick hint found hardest are easy with random picks: `12x19u#9ee3d99d2c42ff40eae83cf69137ac` took 17 with
the first-pick hint and 1 on a typical random run (worst 3); `12x19u#3c908a9aab5a45e12b1a31a1bff647` 13 and 1;
`8x13u#9f4db3ff0cb5827d803137eda64613` 7 and 1 (worst 2).

What it says:

1. **Reading order is an unlucky route, not a typical one.** With random picks the hint player does as well as the level's
   ordinary players, or slightly better, at every size, and the extreme boards disappear (17 becomes 1).
2. **Random picking matches benchmark 3's ordinary players**, which also take a random working overlap. The level measure
   already models "the first one you notice"; the reading-order hint is the odd one out.
3. **Random picks still have a tail:** about 1 run in 10 (1 in 18 at Small, 1 in 8 at Extra large) needs 3 or more
   overlaps, and about half the boards at Large and up have at least one such run in 16. That tail is what the generator
   would have to tighten if levels must hold for nearly every player, not 3 in 4.

## Follow-up: the proposed random hint, tested before building (2026-12-21)

**Asked by the owner:** does the proposed hint (`docs/superpowers/specs/2026-12-21-random-hints-design.md`) improve the
unlucky quarter? Tested with `MODE=design` in `hint-random-tester.ts`: random one-clue steps as well as random overlaps,
easiest kind first. Asking for a different hint changes which explanation the player reads, not how many overlaps the
board takes, so it needs no separate test. For comparison, `MODE=most`: a hint that offers the overlap settling the most
squares. Same 800 boards, 16 runs each.

Runs that need more than Thoughtful's 2 overlaps:

| Hint | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| First pick (today), boards | 8.5% | 12.5% | 17% | 25.5% |
| Random overlaps (first test), runs | 5.6% | 9.0% | 10.5% | 12.3% |
| Proposed random hint, runs | 5.5% | 9.3% | 10.9% | 12.6% |
| Overlap that settles most, runs | 3.9% | 8.6% | 8.6% | 12.8% |

Boards whose unlucky run (3 runs in 4 finish within) reads as Thoughtful: proposed hint 94.5%, 86%, 82%, 80%; random
overlaps 94%, 88%, 84.5%, 81%. No run marked a wrong square or needed a gap overlap or a what-if.

What it says:

1. **The proposed hint is the random test, as expected:** same averages and the same unlucky quarter. It still removes
   the hint's own bad routes (17 overlaps becomes 1 to 3), which is what it is for.
2. **It does not shrink the leftover unlucky runs.** About 1 run in 8 at Extra large still needs 3 or more.
3. **Not even a cleverer hint does.** Offering the overlap that settles the most makes each board play more alike
   (all 16 runs in the level on 82% to 94.5% of boards) but leaves as many runs over the level at Extra large (12.8%).
   That share is in the boards: some Thoughtful boards need 3 overlaps for many routes. Shrinking it means changing what
   the generator accepts (approach B), not the hint.
