# Human-Mimic audit: 100 boards per app level, 10x16

## Per app level (all boards)

| App level | n | fit band | clues | moves (S+T1+T2) | Simple | T1 | T2 | zeros | nines | opening moves | one-step % |
|---|---|---|---|---|---|---|---|---|---|---|---|
| relaxing | 100 | 100 | 67.47 (sd 4.15) | 67.47 (sd 4.15) | 67.47 (sd 4.15) | 0.00 (sd 0.00) | 0.00 (sd 0.00) | 2.46 (sd 1.50) | 0.63 (sd 0.86) | 4.41 (sd 1.07) | 16.90 (sd 3.38) |
| thoughtful | 100 | 100 | 68.40 (sd 4.62) | 68.40 (sd 4.62) | 68.40 (sd 4.62) | 0.00 (sd 0.00) | 0.00 (sd 0.00) | 1.18 (sd 1.01) | 0.53 (sd 0.73) | 2.63 (sd 0.54) | 10.05 (sd 1.19) |
| challenging | 100 | 100 | 69.28 (sd 5.07) | 69.28 (sd 5.07) | 69.28 (sd 5.07) | 0.00 (sd 0.00) | 0.00 (sd 0.00) | 0.88 (sd 0.80) | 0.14 (sd 0.35) | 1.77 (sd 0.51) | 6.49 (sd 0.89) |
| extreme | 100 | 100 | 70.19 (sd 4.21) | 70.19 (sd 4.21) | 70.19 (sd 4.21) | 0.00 (sd 0.00) | 0.00 (sd 0.00) | 0.51 (sd 0.50) | 0.00 (sd 0.00) | 1.00 (sd 0.00) | 3.55 (sd 0.51) |

## Spec rank by app level (count of boards)

| App level | Relaxing | Thoughtful | Challenging | Extreme | stalls | table-gap boards |
|---|---|---|---|---|---|---|
| relaxing | 100 | 0 | 0 | 0 | 0 | 0 |
| thoughtful | 100 | 0 | 0 | 0 | 0 | 0 |
| challenging | 100 | 0 | 0 | 0 | 0 | 0 |
| extreme | 100 | 0 | 0 | 0 | 0 | 0 |

## Overlap diagnostics (every board is solvable by single-clue counting)

| App level | boards with any overlap | total overlaps A+B+C | of which a Simple action still existed (avoidable) | worst board T1 sum / T2 sum |
|---|---|---|---|---|
| relaxing | 0 | 0 | 0 | 0 / 0 |
| thoughtful | 0 | 0 | 0 | 0 / 0 |
| challenging | 0 | 0 | 0 | 0 / 0 |
| extreme | 0 | 0 | 0 | 0 / 0 |

## Cycle comparison (mean Simple / T1 / T2 per cycle, all 400 boards)

| Cycle | Simple | T1 | T2 |
|---|---|---|---|
| A | 68.83 | 0.00 | 0.00 |
| B | 68.83 | 0.00 | 0.00 |
| C | 68.83 | 0.00 | 0.00 |

## Opening anchors by app level

| App level | boards with 0 zeros | boards with 0 nines | boards with 0 opening moves | corner 4s (mean) | edge 6s (mean) | min opening moves |
|---|---|---|---|---|---|---|
| relaxing | 6 | 58 | 0 | 0.16 | 1.16 | 3 |
| thoughtful | 30 | 59 | 0 | 0.22 | 0.70 | 2 |
| challenging | 38 | 86 | 0 | 0.16 | 0.59 | 1 |
| extreme | 49 | 100 | 0 | 0.10 | 0.39 | 1 |

## Generation

| App level | mean attempts | max attempts | mean ms | max ms | boards that missed the band |
|---|---|---|---|---|---|
| relaxing | 2.5 | 11 | 14 | 62 | 0 |
| thoughtful | 3.2 | 15 | 17 | 73 | 0 |
| challenging | 5.1 | 20 | 29 | 118 | 0 |
| extreme | 13.7 | 64 | 76 | 344 | 0 |

## Pooled correlations (400 boards)

| pair | r |
|---|---|
| oneShare vs openingMoves | 0.951 |
| oneShare vs clueCount | -0.228 |
| oneShare vs zeros | 0.637 |
| oneShare vs nines | 0.350 |
| oneShare vs sumT1 | 0.000 |
| clueCount vs sumT1 | 0.000 |
| openingMoves vs sumT1 | 0.000 |
