# Difficulty benchmark 3

> **Replaced by [benchmark 4](difficulty-benchmark-4.md) on 2026-12-21.** Its recipes (ease, climb, stride, summit) stay
> in the code so their seeds keep opening; benchmark 4 explains how to point the levels back at them.

**Set by the owner on 2026-12-20, after [benchmark 2](difficulty-benchmark-2.md).** These level rules and results are the
reference for all later difficulty work. Compare any proposed change with them, and change this file only when the owner
sets a new benchmark. A later benchmark gets the next number and files of its own.

Scope: Small boards (6 × 10), 100 boards of each level, from the same 100 start seeds as benchmarks 1 and 2, plus 100
boards of each level at Medium, Large and Extra large. The Daily has its own locked maker and is not part of this.

## Why a third benchmark

Benchmark 2 set a level by the fewest overlaps **anyone** could finish a board with, over every order of solving it. That
is the cleverest possible solve, and people are not that clever. A Large Thoughtful board the owner reported
(`10x16p#ab32d2203e9214028ed0ff78f3a18e`) needed 2 touching overlaps at the cleverest, but:

- 3,000 simulated ordinary players needed 4 to 5 touching overlaps as a rule (2 to 11; only 1 in 9 managed with 2).
- Solved with the hint system alone, it took 11 overlaps.

So boards played harder than their level said. Benchmark 3 grades a board by how ordinary players get on.

## The rules

Each board is played by **16 simulated ordinary players**. A player takes every step one clue gives. When no clue gives
one, they compare two clues and use any comparison that works, touching pairs before pairs one square apart, without
looking for the best one. A board's count is what **three players in four** finish within, for touching and for gap
overlaps apart. The players' choices come from a stream seeded by the board itself, so a board always measures the same.

| Level | Recipe (seed letter) | Touching overlaps, 3 players in 4 | Gap overlaps, 3 players in 4 |
|---|---|---|---|
| Relaxing | none | 0 | 0 |
| Thoughtful | `ease` (u) | 1 to 2 | 0 |
| Challenging | `climb` (v) | 3 to 4 | 0 |
| Extreme | `stride` (w) | 3 to 6 | 1 |
| Insane | `summit` (y) | 3 to 10 | 2 |

- **Touching overlap:** comparing two clues that touch. **Gap overlap:** comparing two clues with one square between them.
- The ranges are benchmark 2's, now counted for ordinary players instead of the cleverest one.
- **Relaxing** keeps its rule from benchmark 1: solved one clue at a time, and at least 12.5% of squares follow from one clue
  alone (on the 10 × 16 scale, adjusted for size).
- **Boards smaller than Small** (under 60 squares): Extreme may need 0 to 6 touching overlaps and Insane 0 to 10, as before.
- The new letters avoid a to f (hex digits) and x (the size), so a seed always reads one way.

In the code: `PLAYERS`, `PLAYER_SHARE` and `typicalOverlaps` in `src/game/typical.ts`; `TYPICAL_RANGES`,
`fewestTypicalTouching`, `makeTypicalBoard` and `LEVEL_RECIPES` in `src/game/overlaps.ts`; the letters in `src/game/seeds.ts`.

## Results at Small (6 × 10)

### Does each name give its own difficulty?

All 500 boards fit their level, have one answer, can be finished by logic without guessing, and are different from each
other. Every board sits in its own level's range for ordinary players.

### Overlaps three players in four finish within (the main measure)

| Level | Touching | Range | Gap | Range |
|---|---|---|---|---|
| Relaxing | 0 | 0 | 0 | 0 |
| Thoughtful | 1.69 | 1 to 2 | 0 | 0 |
| Challenging | 3.47 | 3 to 4 | 0 | 0 |
| Extreme | 3.89 | 3 to 6 | 1 | 1 |
| Insane | 4.41 | 3 to 8 | 2 | 2 |

Boards by touching overlaps, three players in four:

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Thoughtful | 31 | 69 | 0 | 0 | 0 | 0 | 0 | 0 |
| Challenging | 0 | 0 | 53 | 47 | 0 | 0 | 0 | 0 |
| Extreme | 0 | 0 | 45 | 31 | 14 | 10 | 0 | 0 |
| Insane | 0 | 0 | 32 | 32 | 13 | 13 | 6 | 4 |

### The hint system on these boards

"Comparisons" is how many overlaps a solve with the hint system's order takes (the first working pair in reading order,
touching first). This is what a player who leans on hints sees.

| Level | Benchmark 2 | Benchmark 3 |
|---|---|---|
| Thoughtful | 2.0 | 1.6 |
| Challenging | 4.2 | 3.1 |
| Extreme | 5.4 | 4.7 |
| Insane | 6.8 | 6.0 |

### The cleverest solve (benchmark 2's measure), for comparison

| Level | Touching needed | Range | Gap needed | Range |
|---|---|---|---|---|
| Thoughtful | 1.19 | 1 to 2 | 0 | 0 |
| Challenging | 2.33 | 1 to 4 | 0 | 0 |
| Extreme | 2.42 | 0 to 5 | 1 | 1 |
| Insane | 2.63 | 0 to 7 | 1.57 | 1 to 2 |

A clever player can now finish some Challenging boards with one touching overlap, and 43 Insane boards with one gap overlap.
That is expected: the level is what most players meet, not the least anyone could get away with.

### What is on them (averages)

| Level | Clues | Squares filled | Easy starts | Starting moves | Comparisons |
|---|---|---|---|---|---|
| Relaxing | 23.6 | 51.7% | 30.5% | 3.3 | 0.0 |
| Thoughtful | 23.9 | 50.3% | 18.6% | 2.0 | 1.6 |
| Challenging | 23.7 | 50.0% | 15.9% | 1.8 | 3.1 |
| Extreme | 23.3 | 50.1% | 15.9% | 1.7 | 4.7 |
| Insane | 23.4 | 49.0% | 14.8% | 1.6 | 6.0 |

[Benchmark 1](difficulty-benchmark.md) explains these columns, and the effort measure below.

### How much work they are

| Level | Effort | Easiest tenth | Middle board | Hardest tenth | Effort, comparisons × 3 | Benchmark 2 |
|---|---|---|---|---|---|---|
| Relaxing | 95 | 66 | 93 | 131 | 95 | 95 |
| Thoughtful | 141 | 92 | 139 | 195 | 153 | 147 |
| Challenging | 170 | 117 | 167 | 228 | 201 | 192 |
| Extreme | 219 | 151 | 208 | 305 | 316 | 240 |
| Insane | 270 | 193 | 268 | 370 | 425 | 307 |

| Step | Higher level is harder | With comparisons × 3 | In benchmark 2 |
|---|---|---|---|
| Relaxing to Thoughtful | 84% | 87% | 84% |
| Thoughtful to Challenging | 69% | 75% | 76% |
| Challenging to Extreme | 75% | 84% | 73% |
| Extreme to Insane | 71% | 73% | 74% |

### How long they take to make

| Level | Seeds tried | Average | Slowest |
|---|---|---|---|
| Relaxing | 2.8 | 2 ms | 11 ms |
| Thoughtful | 1.5 | 3 ms | 13 ms |
| Challenging | 3.1 | 8 ms | 38 ms |
| Extreme | 15.9 | 77 ms | 439 ms |
| Insane | 72.5 | 365 ms | 1.7 s |

Times depend on the computer; everything else here repeats exactly. Not timed on a phone. A search that runs out of time
asks the player to try again; it never gives a board of another level.

## Bigger boards

100 boards of each level at each size. Every board fits its level and is solved by logic. (The check for a second answer is
too slow at Large and above and was skipped there, as in benchmark 2: a board that overlaps finish has only one answer.)

Overlaps three players in four finish within (touching, then gap), averages:

| Level | Medium 8 × 13 | Large 10 × 16 | Extra large 12 × 19 |
|---|---|---|---|
| Thoughtful | 1.74, 0 | 1.87, 0 | 1.90, 0 |
| Challenging | 3.74, 0 | 3.90, 0 | 3.89, 0 |
| Extreme | 5.10, 1 | 5.52, 1 | 5.85, 1 |
| Insane | 6.17, 2 | 8.32, 2 | 9.26, 2 |

Overlaps with the hint system's order (comparisons), averages:

| Level | Medium | Large | Extra large |
|---|---|---|---|
| Thoughtful | 1.8 | 1.9 | 2.1 |
| Challenging | 3.5 | 3.9 | 4.1 |
| Extreme | 5.9 | 6.3 | 7.0 |
| Insane | 7.8 | 9.7 | 11.0 |

The higher level is harder:

| Step | Medium | Large | Extra large |
|---|---|---|---|
| Relaxing to Thoughtful | 79% | 78% | 75% |
| Thoughtful to Challenging | 69% | 63% | 61% |
| Challenging to Extreme | 74% | 71% | 68% |
| Extreme to Insane | 68% | 76% | 69% |

Making them, average and slowest: Medium Insane 374 ms (1.7 s), Large Insane 586 ms (3.9 s), Extra large Insane 979 ms (5.3 s).

## What it says

1. Every level now means what most players meet. The reported Large Thoughtful board took 11 overlaps with hints; Large
   Thoughtful boards now take 1.9 on average.
2. Each level is still harder than the one below at least 3 times in 5 at every size, and at Small about as often as
   in benchmark 2.
3. Boards are quicker to make: a Small Insane board averages 365 ms against 784 ms in benchmark 2, because the cheap
   simulation replaces the exact search.

## Getting back here

The whole project at this benchmark is the git tag **`difficulty-benchmark-3`**, on GitHub and GitLab. Never move or delete
it. To undo a later experiment and keep everything else:

```
git checkout difficulty-benchmark-3 -- src/game/overlaps.ts src/game/typical.ts src/game/needed.ts src/game/premium.ts src/game/taf-levels.ts src/game/seeds.ts
npx tsc --noEmit
npx vitest run tests/difficulty-benchmark.test.ts
```

Look at what else changed in those files since the tag before committing, and then run every test.

### Going back to benchmark 2

Benchmark 2's recipes are all still here. In `LEVEL_RECIPES` (`src/game/overlaps.ts`) set:

```
thoughtful: 'near', challenging: 'chain', extreme: 'bridge', insane: 'span'
```

The levels then make the boards of benchmark 2 again, and seeds of all three benchmarks keep opening. The guard test has to
follow; the tag `difficulty-benchmark-2` has it as it was. Do not check out the old `overlaps.ts` and `seeds.ts` whole:
seeds with the letters u, v, w and y would stop opening. Benchmark 2 explains going back to benchmark 1 the same way.

## Rules for experiments

- Never edit a recipe that players have had, or its seed letter: `light` t, `steady` c, `heavy` e, `gap` i, `near` p,
  `chain` q, `bridge` r, `span` s, `ease` u, `climb` v, `stride` w, `summit` y. That includes `NEEDED_RANGES`,
  `TYPICAL_RANGES`, `PLAYERS`, `PLAYER_SHARE` and everything in `typical.ts` and `needed.ts`: a change would change the
  boards their seeds rebuild. Add a new recipe with a new letter, and point the level at it in `LEVEL_RECIPES`.
- The guard test fails as soon as a level changes. That is expected during an experiment, so leave the benchmark files alone
  and compare with them.

## Run it again

```
node_modules/.bin/rolldown scripts/audit/benchmark.ts --file test-results/benchmark.mjs --format esm --platform node
node test-results/benchmark.mjs 6 10 100 test-results/benchmark.csv
```

Run it with nothing else busy, since it also times the maker.

- `docs/difficulty-benchmark-3-small.csv` holds all 500 Small boards with their seeds and measurements, and
  `docs/difficulty-benchmark-3-8x13.csv`, `-10x16.csv` and `-12x19.csv` the bigger ones. Typing a seed into the game opens
  that exact board.
- `tests/difficulty-benchmark.test.ts` rebuilds the boards of all three benchmarks from their seeds, checks the overlaps each
  one needs (and, for benchmark 3, what ordinary players need), and checks that each level still picks the boards of
  benchmark 3.
