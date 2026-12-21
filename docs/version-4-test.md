# Version 4 test: 15 of 16 players (2026-12-21)

**Asked by the owner on 2026-12-21** ("go for test on version 4"): approach B from
[hint-mode-tester-thoughtful.md](hint-mode-tester-thoughtful.md). A board passes its level only when **15 of the 16**
simulated ordinary players finish within the level's range, instead of 12 of 16 (benchmark 3). Ranges unchanged. Tested
in the scripts only; nothing in the game changed.

## Method

- `scripts/audit/v4-levels.ts`: a copy of the game's maker (`makeTypicalBoard`) with the share as a setting. With the
  share at 3 in 4 it rebuilds benchmark 3's boards exactly (checked: 100 of 100 Thoughtful, 10 of 10 Insane), so the
  only difference is the share.
- Every level at every size, 200 boards each (benchmark 3's 100 start seeds and 100 new ones): 3,200 version 4 boards, and
  the benchmark 3 board from the same start seed beside each.
- Each board is solved by the game's hint as it is today (first in reading order) and 16 times by the proposed random
  hint (`docs/superpowers/specs/2026-12-21-random-hints-design.md`).
- Every board was made, and every solve finished with no wrong square and no what-if. Per-board CSVs and summaries:
  `scripts/audit/out/v4-*`.

**Harder** means a solve needs more overlaps than the level's range (more touching, or more gap overlaps). **Easier**
means fewer than the range: it plays like the level below.

## Random-hint runs harder than their level (the unlucky ones)

Today (benchmark 3) → version 4:

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 4.4% → 1.5% | 9.1% → 1.8% | 10.2% → 1.5% | 12.0% → 1.6% |
| Challenging | 5.3% → 1.3% | 9.7% → 2.8% | 14.8% → 3.8% | 14.9% → 4.7% |
| Extreme | 1.5% → 0.5% | 5.2% → 1.5% | 10.9% → 3.8% | 13.6% → 3.6% |
| Insane | 1.1% → 0.0% | 1.8% → 0.5% | 5.9% → 2.0% | 13.4% → 4.2% |

Boards where today's hint (first in reading order) is harder than the level:

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 8.5% → 4.0% | 12.5% → 3.0% | 17.0% → 6.0% | 25.5% → 8.5% |
| Challenging | 8.5% → 4.0% | 16.5% → 11.0% | 26.5% → 12.5% | 26.5% → 11.0% |
| Extreme | 3.0% → 2.5% | 7.0% → 2.0% | 18.5% → 11.5% | 24.5% → 10.5% |
| Insane | 1.5% → 0.5% | 4.0% → 1.0% | 8.0% → 4.5% | 29.0% → 15.0% |

## Random-hint runs easier than their level (they play like the level below)

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 0% → 0% | 0% → 0% | 0% → 0% | 0% → 0% |
| Challenging | 28.8% → 44.3% | 20.3% → 35.3% | 19.7% → 36.0% | 22.2% → 31.6% |
| Extreme | 8.8% → 11.5% | 2.0% → 4.3% | 2.8% → 4.2% | 0.7% → 2.9% |
| Insane | 28.7% → 32.0% | 23.3% → 26.1% | 24.5% → 25.8% | 20.4% → 20.3% |

Touching overlaps a random-hint run takes, average (Extreme and Insane also take about 1 and 1.8 gap overlaps):

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 1.46 → 1.37 | 1.66 → 1.48 | 1.72 → 1.49 | 1.78 → 1.54 |
| Challenging | 3.02 → 2.63 | 3.29 → 2.85 | 3.46 → 2.86 | 3.44 → 2.99 |
| Extreme | 3.75 → 3.64 | 4.71 → 4.46 | 5.08 → 4.69 | 5.44 → 4.91 |
| Insane | 4.10 → 4.05 | 5.86 → 5.79 | 7.64 → 7.41 | 8.89 → 8.30 |

## Time to make a board

The same as today at every level and size (average, slowest): Thoughtful Extra large 53 ms (341 ms); Insane Small 413 ms
(2.3 s) against 433 ms (2.8 s); Insane Extra large 1.15 s (5.6 s) against 1.16 s (5.4 s). Clue counts are the same too.

## What it says

1. **Version 4 does what it was for.** The unlucky runs fall to about 1 in 60 at Thoughtful at every size, and to 1 in 20 to
   1 in 25 at the worst elsewhere (Challenging and Insane at Extra large), from 1 in 7 to 1 in 8 today.
2. **It costs nothing to make.** Same time, same clue counts, no failed boards.
3. **But Challenging gets easier, and it already overlapped Thoughtful.** A third or more of Challenging runs now need only
   1 or 2 overlaps, so they play like Thoughtful (20% to 29% today). Version 4 only caps the top: the maker stops hiding clues
   once the 15th player reaches the cap, so most players need fewer. Extreme and Insane change little at the bottom
   (Insane's "easier" runs are mostly ones that use only one gap overlap, today as well).
4. **Suggested next test:** add a floor as well as the ceiling, for example "at least half the players need the level's
   lowest count" (3 for Challenging), and check that the easier share falls without the harder share rising or the make time
   growing.

## Follow-up: version 4 with a floor (2026-12-21)

**Asked by the owner:** run the floor test as described. Rule: 15 of 16 players finish within the level's range (the
ceiling, as above) **and at least half the players need the level's lowest count**: touching overlaps, and for Extreme and
Insane the gap overlaps too (1 and 2). The maker keeps hiding clues while the ceiling holds, instead of stopping as soon as
the cap is reached; a seed that misses the floor is skipped for the next one. `FLOOR=0.5` in `scripts/audit/v4-levels.ts`.
The same 3,200 boards' start seeds; every board made and solved, no wrong square, no what-if. Results:
`scripts/audit/out/v4f-*`.

Random-hint runs **in the level** (neither harder nor easier), today → version 4 → version 4 with floor:

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 95.6% → 98.5% → 98.5% | 90.9% → 98.2% → 97.9% | 89.8% → 98.5% → 98.0% | 88.0% → 98.4% → 98.3% |
| Challenging | 65.9% → 54.4% → 82.5% | 70.0% → 61.9% → 82.4% | 65.5% → 60.2% → 81.8% | 62.9% → 63.7% → 77.0% |
| Extreme | 89.7% → 88.0% → 95.2% | 92.8% → 94.2% → 97.2% | 86.3% → 92.0% → 93.9% | 85.7% → 93.5% → 94.7% |
| Insane | 70.2% → 68.0% → 88.9% | 74.9% → 73.4% → 90.2% | 69.6% → 72.2% → 87.5% | 66.2% → 75.5% → 86.8% |

Harder than the level (today → version 4 with floor):

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 4.4% → 1.5% | 9.1% → 2.1% | 10.2% → 2.0% | 12.0% → 1.7% |
| Challenging | 5.3% → 2.0% | 9.7% → 4.5% | 14.8% → 5.1% | 14.9% → 7.3% |
| Extreme | 1.5% → 0.4% | 5.2% → 1.3% | 10.9% → 4.4% | 13.6% → 4.7% |
| Insane | 1.1% → 0.1% | 1.8% → 0.1% | 5.9% → 1.7% | 13.4% → 3.8% |

Easier than the level (today → version 4 with floor):

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Challenging | 28.8% → 15.5% | 20.3% → 13.1% | 19.7% → 13.1% | 22.2% → 15.7% |
| Extreme | 8.8% → 4.4% | 2.0% → 1.5% | 2.8% → 1.7% | 0.7% → 0.6% |
| Insane | 28.7% → 11.0% | 23.3% → 9.7% | 24.5% → 10.8% | 20.4% → 9.4% |

Boards where today's hint (first in reading order) is harder than the level: Thoughtful 3.5% to 7.5% (today 8.5% to 25.5%),
Challenging 4.5% to 13% (8.5% to 26.5%), Extreme 1.5% to 13.5% (3% to 24.5%), Insane 0% to 10.5% (1.5% to 29%).

Time to make a board, average (slowest), version 4 with floor against today, timed in the same run:

| Level | Small | Medium | Large | Extra large |
|---|---|---|---|---|
| Thoughtful | 4 ms (14) / 3 ms (30) | 12 ms (42) / 8 ms (43) | 33 ms (92) / 20 ms (73) | 84 ms (203) / 47 ms (168) |
| Challenging | 13 ms (69) / 8 ms (43) | 22 ms (91) / 13 ms (74) | 58 ms (178) / 25 ms (120) | 239 ms (1.3 s) / 100 ms (695) |
| Extreme | 231 ms (1.7 s) / 201 ms (1.6 s) | 310 ms (1.4 s) / 298 ms (1.7 s) | 336 ms (2.7 s) / 308 ms (2.3 s) | 520 ms (3.6 s) / 477 ms (2.7 s) |
| Insane | 605 ms (3.6 s) / 393 ms (2.0 s) | 587 ms (3.2 s) / 397 ms (2.0 s) | 914 ms (4.8 s) / 575 ms (4.1 s) | 1.3 s (6.2 s) / 982 ms (5.1 s) |

These are desktop times; a phone is slower. Insane Small now tries 109 seeds on average (67 without the floor).

### What the floor says

1. **The floor fixes what version 4 broke, and more.** Challenging runs that play like Thoughtful fall to 13% to 16% (today
   20% to 29%, version 4 alone 32% to 44%). Insane runs that play easier fall from about 1 in 4 to about 1 in 10.
2. **The unlucky runs stay low.** Harder than the level: 0.1% to 7.3% (today up to 15%). Challenging at Extra large is the
   one that gives back a little (4.7% without the floor, 7.3% with it).
3. **Every level is more often itself:** in-level runs rise at every level and size, most for Challenging (63% to 70% today,
   77% to 83% now) and Insane (66% to 75% today, 87% to 90% now).
4. **The cost is make time, mostly at Insane:** about half as long again on average, slowest 6.2 s at Extra large (5.1 s
   today) on this computer. Worth timing on a phone before release; the game asks the player to try again when a search runs
   out of time.
5. **Thoughtful barely moves** with the floor (it cannot be easier than 1), so the floor matters for Challenging and up.
