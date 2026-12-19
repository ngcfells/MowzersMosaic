# Difficulty benchmark

**Set by the owner on 2026-12-19.** These level rules and results are the reference for all later difficulty work.
Compare any proposed change with them, and change this file only when the owner sets a new benchmark.

Scope: Small boards (6 × 10), 100 boards of each level. The Daily has its own locked maker and is not part of this.

## The rules

| Level | Recipe (seed letter) | What a board must be |
|---|---|---|
| Relaxing | none | Solved one clue at a time, and at least 12.5% of squares follow from one clue alone (on the 10 × 16 scale, adjusted for size) |
| Thoughtful | `light` (t) | 1 to 3 Tier 1 steps in every scan cycle, no Tier 2 |
| Challenging | `steady` (c) | The audit ranks it Challenging: over the three scan cycles together, 11 to 16 Tier 1 steps, or 2 to 4 Tier 2 steps with at most 16 Tier 1 |
| Extreme | `heavy` (e) | The audit ranks it Extreme: over the three cycles together, 17 or more Tier 1 steps, or 5 or more Tier 2 steps |
| Insane | `gap` (i) | 1 to 2 Tier 2 steps in every scan cycle; Tier 1 steps allowed |

- **Tier 1 step:** comparing two clues that touch. **Tier 2 step:** comparing two clues with one square between them.
- **Scan cycle:** the audit solves each board three times, reading it in three different orders.
- A board is also rejected if any cycle gets stuck, so every board can be finished by logic without guessing.

In the code: `LEVEL_RECIPES`, `planFor`, `auditMisses` and `rankFromSums` in `src/game/overlaps.ts`, and `LEVEL_TARGETS`
in `src/game/premium.ts`.

## Results

### Are the boards sound?

| Level | Fit its level | One answer | Solved by logic | Different boards |
|---|---|---|---|---|
| Relaxing | 100 | 100 | 100 | 100 |
| Thoughtful | 100 | 100 | 100 | 100 |
| Challenging | 100 | 100 | 100 | 100 |
| Extreme | 100 | 100 | 100 | 100 |
| Insane | 100 | 100 | 100 | 100 |

### What is on them (averages)

| Level | Clues | Squares filled | Easy starts | Starting moves | Comparisons | Tier 1 (audit) | Tier 2 (audit) |
|---|---|---|---|---|---|---|---|
| Relaxing | 23.6 | 51.7% | 30.5% | 3.3 | 0.0 | 0.00 | 0.00 |
| Thoughtful | 23.7 | 49.6% | 19.5% | 2.1 | 1.5 | 1.42 | 0.00 |
| Challenging | 23.8 | 51.6% | 16.6% | 1.9 | 3.9 | 3.40 | 0.35 |
| Extreme | 24.6 | 50.4% | 16.4% | 1.7 | 6.2 | 5.83 | 0.30 |
| Insane | 23.6 | 50.0% | 18.2% | 2.0 | 3.3 | 1.99 | 1.09 |

- **Easy starts:** squares that follow from one clue alone on the empty board.
- **Starting moves:** clues that give a move on the empty board.
- **Comparisons:** times the effort player below had to compare two clues. The audit columns are per scan cycle, so they
  differ a little from it.

### How much work they are

| Level | Effort | Easiest tenth | Middle board | Hardest tenth | Effort, comparisons × 3 |
|---|---|---|---|---|---|
| Relaxing | 95 | 66 | 93 | 131 | 95 |
| Thoughtful | 136 | 89 | 132 | 187 | 147 |
| Challenging | 188 | 131 | 188 | 239 | 236 |
| Extreme | 253 | 184 | 244 | 338 | 344 |
| Insane | 187 | 111 | 172 | 292 | 250 |

| Step | Higher level is harder | With comparisons × 3 |
|---|---|---|
| Relaxing to Thoughtful | 81% | 85% |
| Thoughtful to Challenging | 81% | 87% |
| Challenging to Extreme | 82% | 82% |
| **Extreme to Insane** | **22%** | **25%** |

- **Effort:** an estimate of how many looks around the board a player needs to finish it. It does not use the level rules,
  so it can judge them. It is a model, not a measurement of real players.
- **Comparisons × 3:** the same, with each look at a pair of clues counted as three, because comparing is harder than
  reading one clue.
- **Higher level is harder:** how often a random board of the higher level takes more effort than a random board of the
  level below. 50% means no difference.

### How long they take to make

| Level | Seeds tried | Average | Slowest |
|---|---|---|---|
| Relaxing | 2.8 | 2 ms | 13 ms |
| Thoughtful | 1.9 | 3 ms | 12 ms |
| Challenging | 6.5 | 11 ms | 48 ms |
| Extreme | 38.2 | 62 ms | 248 ms |
| Insane | 9.2 | 23 ms | 82 ms |

Times depend on the computer; everything else here repeats exactly.

## What it says

1. Relaxing, Thoughtful, Challenging and Extreme are even, clear steps: each is harder than the one below about 8 times in 10.
2. Insane is out of place by effort. It needs the hardest kind of step (Tier 2) every time, but takes about as much work
   as Challenging, and Extreme is harder than it about 3 times in 4.

## Tried and undone

On 2026-12-19 the levels were moved up one step for part of the day (commit `0225c2e`): `light` became Challenging, `steady`
became Extreme, `heavy` was dropped, and Thoughtful became a counting board with few easy starts. With the same seeds,
Thoughtful then took as much effort as Challenging (142 against 136), and Insane as much as Extreme (187 against 188).
The owner undid it and set the rules above as the benchmark.

## Run it again

```
node_modules/.bin/rolldown scripts/audit/benchmark.ts --file test-results/benchmark.mjs --format esm --platform node
node test-results/benchmark.mjs 6 10 100 test-results/benchmark.csv
```

The arguments are width, height, boards per level and an optional file for the boards. Run it with nothing else busy, since
it also times the maker.

- `docs/difficulty-benchmark-small.csv` holds all 500 boards with their seeds and measurements. Typing a seed into the game
  opens that exact board.
- `tests/difficulty-benchmark.test.ts` rebuilds all 500 boards and checks that each level still picks the same ones. It
  fails if the rules change.
