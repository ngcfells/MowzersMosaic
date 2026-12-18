# Proposed level methods, tested at Medium (8x13) and Large (10x16), 100 boards per level

Every accepted board: unique (app solver and an independent DFS agreeing with the stored solution), all three audit cycles solved, no stall; overlap levels also need an overlap (not Simple-solvable).

## 8x13

| level | boards | bases tried | yield | seconds | clues | Simple | T1 avg | T2 avg | hidden extra | zeros | nines | openers | spec ranks (R/T/C/E) | Simple-solvable |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| relaxing | 100 | 100 | 100% | 0 | 43.35 | 43.35 | 0.00 | 0.00 | 0.00 | 1.20 | 0.39 | 2.65 | 100/0/0/0 | 100 |
| thoughtful | 100 | 132 | 76% | 1 | 41.97 | 40.06 | 1.74 | 0.00 | 1.51 | 1.40 | 0.37 | 2.65 | 0/100/0/0 | 0 |
| challenging | 100 | 212 | 47% | 2 | 41.99 | 37.38 | 4.23 | 0.22 | 3.16 | 1.33 | 0.20 | 2.57 | 0/0/100/0 | 0 |
| extreme | 100 | 359 | 28% | 5 | 41.53 | 34.32 | 6.82 | 0.21 | 4.43 | 1.20 | 0.20 | 2.14 | 0/0/0/100 | 0 |
| insane | 100 | 305 | 33% | 6 | 41.89 | 37.05 | 3.47 | 1.08 | 2.45 | 1.26 | 0.30 | 2.39 | 0/0/76/24 | 0 |

Rejections:
- relaxing: {}
- thoughtful: {"cycle Tier 1 outside 1-3 / Tier 2 used":13,"no overlap reachable":19}
- challenging: {"audit rank Thoughtful":78,"no overlap reachable":16,"audit rank Extreme":18}
- extreme: {"audit rank Thoughtful":123,"audit rank Challenging":120,"no overlap reachable":16}
- insane: {"no Tier 2 reachable":204,"a cycle outside 1-2 Tier 2":1}

## 10x16

| level | boards | bases tried | yield | seconds | clues | Simple | T1 avg | T2 avg | hidden extra | zeros | nines | openers | spec ranks (R/T/C/E) | Simple-solvable |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| relaxing | 100 | 100 | 100% | 1 | 67.95 | 67.95 | 0.00 | 0.00 | 0.00 | 1.75 | 0.51 | 3.31 | 100/0/0/0 | 100 |
| thoughtful | 100 | 141 | 71% | 2 | 66.09 | 64.06 | 1.77 | 0.00 | 1.52 | 1.56 | 0.46 | 3.06 | 0/100/0/0 | 0 |
| challenging | 100 | 158 | 63% | 241 | 65.23 | 60.33 | 4.41 | 0.20 | 3.37 | 1.42 | 0.39 | 3.07 | 0/0/100/0 | 0 |
| extreme | 100 | 154 | 65% | 40 | 63.62 | 55.28 | 7.84 | 0.23 | 6.05 | 1.51 | 0.49 | 2.92 | 0/0/0/100 | 0 |
| insane | 100 | 231 | 43% | 18 | 64.98 | 59.30 | 4.34 | 1.11 | 3.02 | 1.63 | 0.45 | 3.10 | 0/0/56/44 | 0 |

Rejections:
- relaxing: {}
- thoughtful: {"cycle Tier 1 outside 1-3 / Tier 2 used":31,"no overlap reachable":10}
- challenging: {"audit rank Thoughtful":20,"audit rank Extreme":35,"no overlap reachable":3}
- extreme: {"audit rank Challenging":28,"audit rank Thoughtful":24,"no overlap reachable":2}
- insane: {"no Tier 2 reachable":129,"a cycle outside 1-2 Tier 2":2}

## Per-cycle checks

| size | level | per-cycle Tier 1 range | per-cycle Tier 2 range | cycles disagree on T1 or T2 total |
|---|---|---|---|---|
| 8x13 | relaxing | 0-0 | 0-0 | 0 |
| 8x13 | thoughtful | 1-3 | 0-0 | 30 |
| 8x13 | challenging | 0-8 | 0-2 | 55 |
| 8x13 | extreme | 2-12 | 0-2 | 75 |
| 8x13 | insane | 0-9 | 1-2 | 37 |
| 10x16 | relaxing | 0-0 | 0-0 | 0 |
| 10x16 | thoughtful | 1-3 | 0-0 | 32 |
| 10x16 | challenging | 0-8 | 0-1 | 68 |
| 10x16 | extreme | 4-19 | 0-3 | 75 |
| 10x16 | insane | 0-13 | 1-2 | 51 |
