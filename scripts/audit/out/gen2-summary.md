# Generating Thoughtful, Challenging, Extreme overlap boards (prototype, 10x16, 100 each)

Every board: unique solution, not solvable by Simple alone, all 3 audit cycles solve it (no stall), audit rank = target.

Cells: mean (sd; min-max).

| metric | Thoughtful | Challenging | Extreme |
|---|---|---|---|
| clues | 66.80 (4.72; 56.0-80.0) | 65.27 (4.54; 57.0-79.0) | 63.49 (4.42; 54.0-77.0) |
| moves (S+T1+T2) | 66.57 (4.65; 56.0-79.0) | 65.03 (4.43; 56.3-78.0) | 63.21 (4.25; 54.0-76.0) |
| Simple | 64.54 (4.76; 53.7-77.7) | 60.45 (4.46; 51.7-74.0) | 54.95 (4.19; 45.3-64.3) |
| Tier 1 (3-cycle avg) | 2.03 (0.80; 1.0-3.3) | 4.44 (0.63; 1.7-5.3) | 8.01 (1.69; 4.3-13.7) |
| Tier 2 (3-cycle avg) | 0.00 (0.00; 0.0-0.0) | 0.14 (0.35; 0.0-1.0) | 0.25 (0.58; 0.0-2.3) |
| extra clues hidden vs Simple-minimum | 1.54 (0.77; 1.0-4.0) | 3.53 (1.57; 1.0-9.0) | 5.90 (2.15; 1.0-12.0) |
| zeros | 1.57 (1.21; 0.0-5.0) | 1.32 (1.05; 0.0-4.0) | 1.46 (1.14; 0.0-5.0) |
| nines | 0.40 (0.66; 0.0-3.0) | 0.41 (0.69; 0.0-3.0) | 0.43 (0.84; 0.0-4.0) |
| opening moves | 2.96 (1.42; 1.0-7.0) | 2.76 (1.39; 1.0-7.0) | 2.79 (1.42; 1.0-6.0) |
| app one-step % | 11.33 (5.34; 2.5-26.9) | 10.56 (5.07; 2.5-26.3) | 10.51 (5.20; 2.5-26.3) |

## Variant mix and what drove the rank

| rank | variant A (Tier 1 only) | variant B (Tier 2 aimed) | boards with any Tier 2 | boards with 0 Tier 2 |
|---|---|---|---|---|
| thoughtful | 100 | 0 | 0 | 100 |
| challenging | 48 | 52 | 14 | 86 |
| extreme | 50 | 50 | 17 | 83 |

## What made each Extreme board Extreme

- by Tier 1 alone (avg >= 5.7, Tier 2 under 1.7): 93
- by Tier 2 alone (avg >= 1.7, Tier 1 under 5.7): 2
- both: 5

## Cycle behaviour

| rank | boards where the 3 cycles disagree on Tier 1 or Tier 2 total | avoidable overlaps (Simple still existed) | Cycle B minus Cycle A, mean overlaps |
|---|---|---|---|
| thoughtful | 55 | 0 | 0.56 |
| challenging | 60 | 0 | 0.12 |
| extreme | 70 | 0 | 0.63 |

## The app’s own depth bands for these boards (percent of squares by step cost)

| rank | 1 step | 2 | 3 | 4+ (incl. never settled by single clues) |
|---|---|---|---|---|
| thoughtful | 11.3 | 0.4 | 1.3 | 87.0 |
| challenging | 10.6 | 0.4 | 1.3 | 87.8 |
| extreme | 10.5 | 0.3 | 0.9 | 88.3 |
