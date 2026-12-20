# Difficulty benchmark 2

> **The levels now follow [benchmark 3](difficulty-benchmark-3.md)** (2026-12-20). This file is kept as it was set, as the
> way back and to compare with. Benchmark 3 says how to go back without breaking newer seeds; use those steps instead.

**Set by the owner on 2026-12-19, after [benchmark 1](difficulty-benchmark.md).** These level rules and results are the
reference for all later difficulty work. Compare any proposed change with them, and change this file only when the owner
sets a new benchmark. A later benchmark gets the next number and files of its own.

Scope: Small boards (6 × 10), 100 boards of each level, from the same 100 start seeds as benchmark 1. The Daily has its own
locked maker and is not part of this.

## The rules

A level is set by the **fewest overlaps anyone could finish the board with**, over every order of solving it. Steps that use
one clue alone are free. A solve uses as few gap overlaps as possible, and then as few touching ones as possible.

| Level | Recipe (seed letter) | Touching overlaps needed | Gap overlaps needed |
|---|---|---|---|
| Relaxing | none | 0 | 0 |
| Thoughtful | `near` (p) | 1 to 2 | 0 |
| Challenging | `chain` (q) | 3 to 4 | 0 |
| Extreme | `bridge` (r) | 3 to 6 | 1 |
| Insane | `span` (s) | 3 to 10 | 2 |

- **Touching overlap:** comparing two clues that touch. **Gap overlap:** comparing two clues with one square between them.
- **Relaxing** keeps its rule from benchmark 1: solved one clue at a time, and at least 12.5% of squares follow from one clue
  alone (on the 10 × 16 scale, adjusted for size).
- **Boards smaller than Small** (under 60 squares) seldom have room for both kinds, so there Extreme may need 0 to 6 touching
  overlaps and Insane 0 to 10. They still need their 1 or 2 gap overlaps.

In the code: `LEVEL_RECIPES`, `NEEDED_RANGES`, `fewestTouching` and `makeNeededBoard` in `src/game/overlaps.ts`, the count
itself in `src/game/needed.ts`, and `LEVEL_TARGETS` (Relaxing) in `src/game/premium.ts`.

## Results

### Does each name give its own difficulty?

Boards sorted by the overlaps they need. Every board is on the diagonal.

| Made as | Relaxing | Thoughtful | Challenging | Extreme | Insane |
|---|---|---|---|---|---|
| Relaxing | **100** | 0 | 0 | 0 | 0 |
| Thoughtful | 0 | **100** | 0 | 0 | 0 |
| Challenging | 0 | 0 | **100** | 0 | 0 |
| Extreme | 0 | 0 | 0 | **100** | 0 |
| Insane | 0 | 0 | 0 | 0 | **100** |

### Overlaps needed to finish a board (the main measure)

| Level | Touching overlaps needed | Range | Gap overlaps needed | Range | Boards that need a gap overlap |
|---|---|---|---|---|---|
| Relaxing | 0 | 0 | 0 | 0 | 0 of 100 |
| Thoughtful | 1.43 | 1 to 2 | 0 | 0 | 0 of 100 |
| Challenging | 3.36 | 3 to 4 | 0 | 0 | 0 of 100 |
| Extreme | 3.52 | 3 to 6 | 1 | 1 | 100 of 100 |
| Insane | 3.69 | 3 to 7 | 2 | 2 | 100 of 100 |

Boards by touching overlaps needed:

| Level | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Relaxing | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Thoughtful | 0 | 57 | 43 | 0 | 0 | 0 | 0 | 0 |
| Challenging | 0 | 0 | 0 | 64 | 36 | 0 | 0 | 0 |
| Extreme | 0 | 0 | 0 | 63 | 24 | 11 | 2 | 0 |
| Insane | 0 | 0 | 0 | 53 | 30 | 14 | 1 | 2 |

Boards by overlaps of any kind needed, when a gap overlap costs no more than a touching one:

| Level | Average | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Relaxing | 0 | 100 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Thoughtful | 1.43 | 0 | 57 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Challenging | 3.30 | 0 | 0 | 3 | 64 | 33 | 0 | 0 | 0 | 0 | 0 |
| Extreme | 4.49 | 0 | 0 | 0 | 1 | 63 | 24 | 10 | 2 | 0 | 0 |
| Insane | 5.60 | 0 | 0 | 0 | 1 | 2 | 53 | 29 | 12 | 1 | 2 |

These are minimums, so a real player usually uses more. Checked with separate code: it agreed on all 500 boards about whether
a gap overlap is needed, and 60 random solves of each board never used fewer overlaps than the minimum.

### Are the boards sound?

All 500 fit their level, have one answer, can be finished by logic without guessing, and are different from each other.

The Human Mimic audit of benchmark 1 no longer picks the boards. It looks at only part of the board at a time, so it gives up
on some boards that the overlaps do finish: 23 Thoughtful, 43 Challenging, 59 Extreme and 83 Insane of 100.

### What is on them (averages)

| Level | Clues | Squares filled | Easy starts | Starting moves | Comparisons |
|---|---|---|---|---|---|
| Relaxing | 23.6 | 51.7% | 30.5% | 3.3 | 0.0 |
| Thoughtful | 23.5 | 50.4% | 18.2% | 2.0 | 2.0 |
| Challenging | 23.7 | 51.3% | 13.8% | 1.6 | 4.2 |
| Extreme | 23.4 | 51.1% | 15.0% | 1.6 | 5.4 |
| Insane | 23.4 | 49.1% | 11.7% | 1.3 | 6.8 |

[Benchmark 1](difficulty-benchmark.md) explains these columns, and the effort measure below.

### How much work they are

| Level | Effort | Easiest tenth | Middle board | Hardest tenth | Effort, comparisons × 3 | Effort in benchmark 1 |
|---|---|---|---|---|---|---|
| Relaxing | 95 | 66 | 93 | 131 | 95 | 95 |
| Thoughtful | 147 | 95 | 143 | 206 | 165 | 136 |
| Challenging | 192 | 141 | 190 | 254 | 239 | 188 |
| Extreme | 240 | 169 | 225 | 331 | 356 | 253 |
| Insane | 307 | 208 | 288 | 438 | 511 | 187 |

| Step | Higher level is harder | With comparisons × 3 | In benchmark 1 |
|---|---|---|---|
| Relaxing to Thoughtful | 84% | 88% | 81% |
| Thoughtful to Challenging | 76% | 81% | 81% |
| Challenging to Extreme | 73% | 81% | 82% |
| Extreme to Insane | **74%** | 77% | **22%** |

### How long they take to make

| Level | Seeds tried | Average | Slowest |
|---|---|---|---|
| Relaxing | 2.8 | 2 ms | 11 ms |
| Thoughtful | 1.4 | 3 ms | 17 ms |
| Challenging | 4.4 | 10 ms | 44 ms |
| Extreme | 21.7 | 76 ms | 406 ms |
| Insane | 171.8 | 784 ms | 4.4 s |

Times depend on the computer; everything else here repeats exactly. Not timed on a phone. A search that runs out of time
(12 s at Small) asks the player to try again; it never gives a board of another level.

### Bigger boards

100 boards of each level at each size, all of which fit their level. The higher level is harder:

| Step | Medium 8 × 13 | Large 10 × 16 | Extra large 12 × 19 |
|---|---|---|---|
| Relaxing to Thoughtful | 84% | 87% | 86% |
| Thoughtful to Challenging | 72% | 67% | 62% |
| Challenging to Extreme | 75% | 69% | 74% |
| Extreme to Insane | 66% | 67% | 65% |

The slowest board was an Extra large Insane, at 5.8 s. The benchmark script's check for a second answer is too slow at Large
and above, so it was skipped there: a board that overlaps finish has only one answer.

## What it says

1. Every name gives boards of its own range only. In benchmark 1, 100, 99, 51, 12 and 6 boards of 100 did.
2. Insane is now the hardest level, and every Insane board needs two gap overlaps.
3. Each level is harder than the one below about 3 times in 4 or more at Small.

Tried first: Extreme from 0 to 6 touching and Insane from 0 to 10. At Small, 74 of 100 Extreme boards then needed two touching
overlaps or fewer, and Extreme was harder than Challenging only 48% of the time. The minimum of 3 fixed that.

## Getting back here

The whole project at this benchmark is the git tag **`difficulty-benchmark-2`**, on GitHub and GitLab. Never move or delete
it. To undo a later experiment and keep everything else:

```
git checkout difficulty-benchmark-2 -- src/game/overlaps.ts src/game/needed.ts src/game/premium.ts src/game/taf-levels.ts src/game/seeds.ts
npx tsc --noEmit
npx vitest run tests/difficulty-benchmark.test.ts
```

Look at what else changed in those files since the tag before committing, and then run every test. A recipe added after this
benchmark must stay in `overlaps.ts` and `seeds.ts` if players have had boards from it, or their seeds stop opening.

### Going back to benchmark 1

The old recipes are all still here, so nothing needs to be removed. In `LEVEL_RECIPES` (`src/game/overlaps.ts`) set:

```
thoughtful: 'light', challenging: 'steady', extreme: 'heavy', insane: 'gap'
```

The levels then make the boards of benchmark 1 again, and seeds of both benchmarks keep opening. The level tests and the
descriptions in `src/game/taf-levels.ts` have to follow; the tag `difficulty-benchmark-1` has them as they were. Do not check
out the old `overlaps.ts` and `seeds.ts` whole: seeds with the letters p, q, r and s would stop opening.

## Rules for experiments

- Never edit a recipe that players have had, or its seed letter: `light` t, `steady` c, `heavy` e, `gap` i, `near` p, `chain` q,
  `bridge` r, `span` s. That includes the numbers in `NEEDED_RANGES`, the count in `needed.ts` and its search limit. Add a new
  recipe with a new letter, and point the level at it in `LEVEL_RECIPES`.
- The guard test fails as soon as a level changes. That is expected during an experiment, so leave the benchmark files alone
  and compare with them.

## Run it again

```
node_modules/.bin/rolldown scripts/audit/benchmark.ts --file test-results/benchmark.mjs --format esm --platform node
node test-results/benchmark.mjs 6 10 100 test-results/benchmark.csv
```

Run it with nothing else busy, since it also times the maker.

- `docs/difficulty-benchmark-2-small.csv` holds all 500 boards with their seeds and measurements. Typing a seed into the game
  opens that exact board.
- `tests/difficulty-benchmark.test.ts` rebuilds the boards of both benchmarks from their seeds, checks the overlaps each one
  needs, and checks that each level still picks the boards of benchmark 2.
