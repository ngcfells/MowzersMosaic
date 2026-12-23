# Difficulty benchmark 4

> Benchmarks 1 to 3, their boards and the tests that led here are in git, at the tags `difficulty-benchmark-1` to `-4`.
> Their code and files were taken out on 2026-12-22 (owner: nobody has old games to keep). The overlap counts of
> benchmarks 2 and 3 in the CSV files here are kept as they were measured.

**Set by the owner on 2026-12-21, after benchmark 3.** These level rules and results are the
reference for all later difficulty work. Compare any proposed change with them, and change this file only when the owner
sets a new benchmark. A later benchmark gets the next number and files of its own.

Scope: 100 boards of each level at Small (6 × 10), Medium (8 × 13), Large (10 × 16) and Extra large (12 × 19), from the
same 100 start seeds as benchmarks 1 to 3. The Daily has its own locked maker and is not part of this.

## Why a fourth benchmark

Benchmark 3 graded a board by what three ordinary players in four finish within. The other one in four was left to luck:
a player who solves the way the hints do (the first overlap noticed) or picks at random met a board harder than its level
on up to 1 in 7 boards at Extra large. The tests behind this are in version-4-test.md:

- **Version 4** asked 15 players in 16 to stay within the level. The unlucky runs fell to about 1 in 60 at Thoughtful, but
  Challenging got easier: a third or more of its runs played like Thoughtful.
- **Version 4 with a floor** also asks that at least half the players need the level's fewest overlaps. That kept the
  unlucky runs low and cut the runs that play easier as well. The owner chose it as benchmark 4.

## The rules

The same **16 simulated ordinary players** as benchmark 3 (`src/game/typical.ts`, unchanged). A board fits a level when:

- **Ceiling:** 15 players in 16 finish within the level's most touching overlaps and its gap overlaps, and
- **Floor:** at least half the players need the level's fewest touching overlaps and its gap overlaps.

| Level | Recipe (seed letter) | Touching overlaps: half need at least, 15 in 16 within | Gap overlaps |
|---|---|---|---|
| Relaxing | none | 0 | 0 |
| Thoughtful | `glide` (g) | 1 to 2 | 0 |
| Challenging | `hike` (h) | 3 to 4 | 0 |
| Extreme | `jolt` (j) | 3 to 6 | 1 |
| Insane | `knot` (k) | 3 to 10 | 2 |

- The ranges are benchmark 3's; only who must stay inside them changed.
- The maker hides clues in a shuffled order while the ceiling holds, gap overlaps first, and keeps going after the ceiling
  is reached so that most players get the chance to reach the floor. A seed that misses the floor is skipped for the next.
- **Relaxing** keeps its rule from benchmark 1.
- **Boards smaller than Small** (under 60 squares): Extreme and Insane need no least number of touching overlaps, as before.
- The letters avoid a to f (hex digits) and x (the size), so a seed always reads one way.

In the code: `CEILING_SHARE`, `FLOOR_SHARE` and `carefulOverlaps` in `src/game/careful.ts`; `CAREFUL_RANGES`,
`fewestCarefulTouching`, `makeCarefulBoard` and `LEVEL_RECIPES` in `src/game/overlaps.ts`; the letters in
`src/game/seeds.ts`.

## Results

At every size, all 500 boards fit their level, have one answer, can be finished by logic without guessing, and are
different from each other. (One answer is counted directly at Small and Medium; at Large and up, logic finishing a board
proves it.)

### Overlaps the players need (averages; range in brackets)

| Level | Size | Touching, 15 in 16 within | Touching, half need | Gap, both |
|---|---|---|---|---|
| Thoughtful | Small / Medium / Large / XL | 1.63 / 1.70 / 1.82 / 1.80 (1 to 2) | 1.27 / 1.40 / 1.43 / 1.50 (1 to 2) | 0 |
| Challenging | Small / Medium / Large / XL | 3.68 / 3.80 / 3.86 / 3.87 (3 to 4) | 3.26 / 3.31 / 3.27 / 3.33 (3 to 4) | 0 |
| Extreme | Small / Medium / Large / XL | 4.27 / 5.05 / 5.48 / 5.64 (3 to 6) | 3.72 / 4.51 / 4.66 / 5.00 (3 to 6) | 1 |
| Insane | Small / Medium / Large / XL | 4.56 / 6.56 / 8.56 / 9.15 (3 to 10; XL 4 to 10) | 4.23 / 5.93 / 7.76 / 8.32 | 2 |

### How the players get on

From the floor test (the same seeds and the same maker, 16 hint-style random runs per board): the share of runs that stay
inside the level, benchmark 3 → benchmark 4.

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 95.6% → 98.5% | 90.9% → 97.9% | 89.8% → 98.0% | 88.0% → 98.3% |
| Challenging | 65.9% → 82.5% | 70.0% → 82.4% | 65.5% → 81.8% | 62.9% → 77.0% |
| Extreme | 89.7% → 95.2% | 92.8% → 97.2% | 86.3% → 93.9% | 85.7% → 94.7% |
| Insane | 70.2% → 88.9% | 74.9% → 90.2% | 69.6% → 87.5% | 66.2% → 86.8% |

Runs harder than the level: 0.1% to 7.3% (benchmark 3: up to 15%). Runs easier than the level: Challenging 13% to 16%
(20% to 29%), Insane about 1 in 10 (about 1 in 4). The full tables are in version-4-test.md.

### Each level harder than the one below

How often a board of the higher level takes more effort than one of the lower (50% would be no difference):

| Step | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Relaxing to Thoughtful | 82% | 76% | 73% | 70% |
| Thoughtful to Challenging | 70% | 68% | 62% | 61% |
| Challenging to Extreme | 79% | 75% | 73% | 73% |
| Extreme to Insane | 73% | 74% | 79% | 73% |

### Effort (average looks a player needs)

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Relaxing | 95 | 268 | 586 | 1105 |
| Thoughtful | 138 | 344 | 720 | 1313 |
| Challenging | 167 | 403 | 794 | 1438 |
| Extreme | 224 | 497 | 949 | 1741 |
| Insane | 281 | 612 | 1213 | 2095 |

### How long they take to make (this computer, desktop)

Average (slowest), and seeds tried on average:

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 4 ms (17), 1.6 | 12 ms (43), 1.3 | 33 ms (77), 1.1 | 81 ms (196), 1.1 |
| Challenging | 12 ms (57), 4.6 | 22 ms (80), 2.0 | 57 ms (174), 1.7 | 115 ms (306), 1.4 |
| Extreme | 95 ms (458), 19.9 | 146 ms (549), 6.5 | 263 ms (1.5 s), 3.7 | 445 ms (1.9 s), 2.5 |
| Insane | 524 ms (2.7 s), 102.5 | 599 ms (3.3 s), 22.3 | 988 ms (4.8 s), 10.6 | 1.3 s (6.3 s), 4.8 |

Insane takes about half as long again as benchmark 3. A phone is slower; the game asks the player to try again when the
search runs out of time (12 s at Large, scaled by size).

## Getting back here

The whole project at this benchmark is the git tag **`difficulty-benchmark-4`**, on GitHub and GitLab. Never move or delete
it. To undo a later experiment and keep everything else:

```
git checkout difficulty-benchmark-4 -- src/game/overlaps.ts src/game/careful.ts src/game/typical.ts src/game/needed.ts src/game/premium.ts src/game/taf-levels.ts src/game/seeds.ts
npx tsc --noEmit
npx vitest run tests/difficulty-benchmark.test.ts
```

### Going back to benchmark 3

Benchmark 3's recipes are all still here. In `LEVEL_RECIPES` (`src/game/overlaps.ts`) set:

```
thoughtful: 'ease', challenging: 'climb', extreme: 'stride', insane: 'summit'
```

The levels then make the boards of benchmark 3 again, and seeds of every benchmark keep opening. The guard test has to
follow; the tag `difficulty-benchmark-3` has it as it was. Do not check out the old `overlaps.ts` and `seeds.ts` whole:
seeds with the letters g, h, j and k would stop opening.

## Rules for experiments

- Never edit a recipe that players have had, or its seed letter: `light` t, `steady` c, `heavy` e, `gap` i, `near` p,
  `chain` q, `bridge` r, `span` s, `ease` u, `climb` v, `stride` w, `summit` y, `glide` g, `hike` h, `jolt` j, `knot` k.
  That includes `NEEDED_RANGES`, `TYPICAL_RANGES`, `CAREFUL_RANGES` and everything in `typical.ts`, `careful.ts` and
  `needed.ts`: a change would change the boards their seeds rebuild. Add a new recipe with a new letter, and point the level
  at it in `LEVEL_RECIPES`. Letters still free: l, m, n, o, z.
- The guard test fails as soon as a level changes. That is expected during an experiment, so leave the benchmark files alone
  and compare with them.

## Run it again

```
node_modules/.bin/rolldown scripts/audit/benchmark.ts --file test-results/benchmark.mjs --format esm --platform node
node test-results/benchmark.mjs 6 10 100 test-results/benchmark.csv
```

Run it with nothing else busy, since it also times the maker.

- `docs/difficulty-benchmark-4-small.csv`, `-8x13.csv`, `-10x16.csv` and `-12x19.csv` hold every board with its seed and
  measurements: the last columns before the board are what 15 players in 16 and half the players need. Typing a seed into
  the game opens that exact board.
- `tests/difficulty-benchmark.test.ts` rebuilds the Small boards of all four benchmarks from their seeds, checks what each
  needs, and checks that each level still picks the boards of benchmark 4.
- The tests behind the choice: `scripts/audit/hint-mode-tester.ts`, `hint-random-tester.ts` and `v4-levels.ts`
  (hint-mode-tester-thoughtful.md, version-4-test.md).
