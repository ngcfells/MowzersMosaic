# Old Extreme generator, Human-Mimic audit (100 boards, 10x16)

Called as the old routing did: 10x16, clueRatio 0.4, difficulty custom, 2.5 s budget, fixed seeds. No source changed.

## Spec rank

| Rank | boards |
|---|---|
| Relaxing | 0 |
| Thoughtful | 1 |
| Challenging | 1 |
| Extreme | 98 |

Boards where at least one cycle stalled: 76. Boards that all three cycles solved: 24.
Boards that single-clue counting alone solves (app's own test): 0.
Table-gap boards: 0.

### All boards (stalled ones count only the cells they resolved) (n=100)

| metric | mean (sd, min, max) |
|---|---|
| clues | 71.96 (sd 3.83, min 64.00, max 82.00) |
| moves (S+T1+T2, 3-cycle mean) | 41.56 (sd 25.08, min 1.00, max 79.67) |
| Simple | 31.96 (sd 20.51, min 1.00, max 72.70) |
| Tier 1 | 9.21 (sd 6.02, min 0.00, max 22.70) |
| Tier 2 | 0.38 (sd 0.68, min 0.00, max 3.00) |
| zeros | 1.59 (sd 0.91, min 0.00, max 5.00) |
| nines | 0.04 (sd 0.20, min 0.00, max 1.00) |
| opening moves | 1.87 (sd 1.02, min 1.00, max 7.00) |
| corner 4s | 0.07 (sd 0.26, min 0.00, max 1.00) |
| edge 6s | 0.17 (sd 0.43, min 0.00, max 2.00) |
| app one-step % | 7.52 (sd 3.81, min 2.50, max 23.10) |

### Boards all three cycles solved (n=24)

| metric | mean (sd, min, max) |
|---|---|
| clues | 71.71 (sd 4.41, min 64.00, max 82.00) |
| moves (S+T1+T2, 3-cycle mean) | 70.21 (sd 4.12, min 63.00, max 79.67) |
| Simple | 55.42 (sd 6.00, min 46.70, max 72.70) |
| Tier 1 | 14.14 (sd 4.73, min 2.00, max 22.70) |
| Tier 2 | 0.65 (sd 0.87, min 0.00, max 3.00) |
| zeros | 1.96 (sd 1.10, min 1.00, max 5.00) |
| nines | 0.04 (sd 0.20, min 0.00, max 1.00) |
| opening moves | 2.42 (sd 1.35, min 1.00, max 7.00) |
| corner 4s | 0.17 (sd 0.37, min 0.00, max 1.00) |
| edge 6s | 0.25 (sd 0.52, min 0.00, max 2.00) |
| app one-step % | 9.34 (sd 4.74, min 2.50, max 23.10) |

### Boards with a stall (n=76)

| metric | mean (sd, min, max) |
|---|---|
| clues | 72.04 (sd 3.62, min 64.00, max 79.00) |
| moves (S+T1+T2, 3-cycle mean) | 32.51 (sd 21.94, min 1.00, max 69.00) |
| Simple | 24.56 (sd 17.71, min 1.00, max 60.00) |
| Tier 1 | 7.66 (sd 5.52, min 0.00, max 18.30) |
| Tier 2 | 0.29 (sd 0.58, min 0.00, max 3.00) |
| zeros | 1.47 (sd 0.80, min 0.00, max 4.00) |
| nines | 0.04 (sd 0.19, min 0.00, max 1.00) |
| opening moves | 1.70 (sd 0.81, min 1.00, max 4.00) |
| corner 4s | 0.04 (sd 0.19, min 0.00, max 1.00) |
| edge 6s | 0.14 (sd 0.39, min 0.00, max 2.00) |
| app one-step % | 6.94 (sd 3.27, min 2.50, max 17.50) |

## Stall detail

| | mean cells resolved of 160 at the stall (worst cycle) | min | max |
|---|---|---|---|
| stalled boards | 81.5 | 6 | 153 |

## Cycles on boards all three solved

| Cycle | Simple | T1 | T2 | avoidable overlaps (Simple still existed) |
|---|---|---|---|---|
| A | 55.42 | 13.96 | 0.67 | 0.00 |
| B | 55.42 | 14.50 | 0.63 | 0.00 |
| C | 55.42 | 13.96 | 0.67 | 0.00 |

## Stalls per cycle (all boards)

- Cycle A: 76 stalled
- Cycle B: 76 stalled
- Cycle C: 76 stalled

## Cycle divergence

Boards where the three cycles used different overlap totals: 17 of 24 solved.
Cycle C had the lowest overlap total (ties included) on 16 of 24.

## Distribution of 3-cycle sum T1 and T2 (solved boards)

sumT1 -> 6:1  15:1  25:1  30:1  31:1  33:1  36:1  39:1  40:1  41:1  43:1  44:1  45:2  47:1  48:2  49:1  51:1  52:1  57:1  59:1  66:1  68:1
sumT2 -> 0:13  3:8  6:1  8:1  9:1

## Correlations (all boards)

| pair | r |
|---|---|
| openingMoves vs resolvedMin | 0.301 |
| openingMoves vs sumT1 | 0.033 |
| zeros vs resolvedMin | 0.286 |
| clueCount vs resolvedMin | -0.116 |
| oneShare vs sumT1 | 0.049 |
| oneShare vs resolvedMin | 0.328 |

Generation time: mean 2594 ms, max 3548 ms.
