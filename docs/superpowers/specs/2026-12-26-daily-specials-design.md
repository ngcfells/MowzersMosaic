# Daily specials: a day for every daily

Status: waiting for the owner's approval. Nothing is built yet.

## What and why

Every Daily Puzzle gets its own new-puzzle animation and its own win animation, made for what that calendar day is: Polar Bear Day,
Pi Day, International Cat Day. The day is named on screen, so players learn what it is, and there is a reason to come back tomorrow.

## What the owner decided (2026-12-26)

- All 366 dates get a new-puzzle and a win animation.
- A cat day comes before anything else. Where there is none, the most widely kept day is used.
- The day is named on screen.
- Daily specials play only on Daily Puzzles.
- A day of high significance (Christmas, Thanksgiving, Festivus) may also have separate, different animations in the Seasonal or
  Non-Seasonal Holiday groups.
- Fleas Navipaws is one for Christmas Day.
- **Reuse anything that can be reused, but never the same scene with different actors.**

## The main rule: what may be shared

| Shared freely | Never shared between two days |
|---|---|
| Drawings: cats, props, plants, furniture, backgrounds | What happens: the little story of the scene |
| How things move: walking, falling, swinging, floating | How the tiles leave the board, together with why |
| Sounds, tunes, fireworks, the name card, page colors | The way the win builds up and ends |

**The test:** describe the scene without naming who or what is in it. If that sentence also fits another day, one of the two changes.
"Things cross the board and push the tiles off" may be used once, not once for bears and again for ducks.

This also holds within a day (its win is not its new-puzzle scene again), against the holiday groups, and against the everyday
animations. Days that return get a new story each time: there are three black cat days and several for tea, chocolate and pizza.

## Approaches considered

- **A. About 25 kinds of scene, with each day's own props.** Smallest sensible job, but days would repeat with other actors. The owner
  ruled that out.
- **B. Every day wholly handmade.** Richest, but draws and moves the same things again and again; about 5 MB.
- **C. Today's animations with the day's name.** Quick, soon stale.
- **Chosen: between A and B.** A shared box of parts, and a story of its own for every day. Estimate: 2.5 to 3 MB in all, about a
  quarter of a megabyte a month.

## What the player sees

```
 New puzzle                          Solved
 +----------------------------+      +----------------------------+
 |  Today is                  |      |  Happy Polar Bear Day!     |
 |  Polar Bear Day            |      |  (the scene plays)         |
 |  (the scene plays)         |      +----------------------------+
 +----------------------------+      | You cleared the mosaic.    |
                                     | Polar Bear Day: a day for  |
                                     | the bears and their ice.   |
                                     +----------------------------+
```

- The new-puzzle scene shows "Today is" and the day's name. The win names it again, and the win sheet adds one short, true sentence.
- "Today is" is said only on the day itself. An older daily, opened by its date, plays that date's special and says the date instead.
- Quiet days (Anzac Day, Memorial Day, Veterans Day and the like) are calm, with no joke, no "Happy" and no fireworks. Days of faith
  are never a joke. Their scenes end without words, so only the win sheet names them at the win.
- With reduced motion, or the effects set to None, nothing moves, but the win sheet still names the day.
- With any other effect chosen in Settings, the daily still plays its special.

## A sample week

| Date | Day | New puzzle | Win |
|---|---|---|---|
| Feb 21 | Card Reading Day | Tiles turn over like cards; a cat peeks at each and keeps the best | A cat opens a pop-up card and a whole paper town unfolds from it |
| Feb 22 | Cat Day (Japan, 2/22) | The tiles are a paper screen; paws poke holes until it falls | Cats bow in a row, and every "nyan" raises the next lantern |
| Feb 23 | Dog Biscuit Appreciation Day | A dog buries the tiles one by one and forgets where | The cat runs the biscuit machine, which jams, then pours |
| Feb 24 | Tortilla Chip Day | Tiles snap into triangles and are dipped off the board | A tower of nachos grows until one cat takes the bottom chip |
| Feb 25 | Let's All Eat Right Day | Tiles are weighed on a scale that tips them into two baskets | A garden is planted, watered and harvested in one breath |
| Feb 26 | Tell a Fairy Tale Day | A beanstalk grows up through the board and lifts the tiles away | A pile of mattresses; the cat on top still feels the tile |
| Feb 27 | Polar Bear Day | The board freezes, cracks into floes and drifts apart | Bears lie down in the snow, and the northern lights draw them in the sky |

## Which day a date gets

1. A cat day, fixed or moving (Hairball Awareness Day is the last Friday of April).
2. A moving holiday that falls on the date (Easter, Thanksgiving, Diwali).
3. The date's own first choice.

One day gets both animations. When a cat day and a big holiday meet, as Respect Your Cat Day and Easter do on March 28, 2027, the cat
day plays and the card adds "Also Easter".

First choices come from the calendars collected on 2026-12-26: the holiday already in the game, then the day most calendars list, then
the more international one. That count often ties. Where the winner is little known, awkward or a brand, the date's next choice or a
general name is used (building bricks, science fiction). February 29 gets its own special too.

Moving days are worked out from their rule where there is one. Those that follow the moon or another calendar come from a checked
table for 2027 to 2036; past its end, the date's own day plays.

## Big days

- The daily's scenes differ from the holiday group's. Christmas Day's daily win is Fleas Navipaws, the one exception, with a new
  new-puzzle scene of its own.
- Festivus joins the holiday groups with two animations of its own, and the daily on December 23 gets two others. The pole, the feats
  of strength and the grievances (the cats have many) are drawn our own way: no show names, quotes or faces.
- Other days may join the groups later, each when the owner asks.

## How it fits the game

- `src/daily/index.ts`: the small list that is always loaded: date, name, sentence, tone (merry, quiet, faith), and the rule that picks
  the day.
- `src/daily/<month>/`: the scenes, one file a day, using `season-kit.ts`, `pets.ts` and the other shared drawings. A part that a second
  day needs moves to the shared box.
- Each month is a piece fetched when needed, as the seasons are. File names follow the season pattern, so the service worker keeps them.
  Offline copies are kept for this month and the next, not for the whole year.
- The app asks for the special by the puzzle's own daily date in `buildCelebration` and before `playShuffle`. If the month cannot be
  fetched, or a scene fails, the usual animation plays and the day is still named. The board always comes.
- The specials are not in the effect menus or the random picks.
- Developer View gets a date field that plays any date's two animations. The tour's numbers stay as they are.
- The daily puzzles themselves do not change: `daily-frozen.ts` is not touched.
- Standing picture rules hold: no ordinary cats under water, the crabs and the snail cat stay as they are, no names, quotes, logos or
  music from films and shows, every picture looked at for shapes that could look rude. No new music without the owner's ear.

## Order of work

1. **The story list:** both scenes of all 366 dates and the moving days, one line each, in `docs/daily-specials.md`. It is compared line
   by line with the test above before any drawing starts. The owner can read it and strike or change anything.
2. **The frame and the first two weeks:** naming, picking the day, monthly pieces, offline, Developer View. Live once checks pass.
3. **The rest in calendar order,** each batch live before its dates come round. If a date is not ready, the usual animation plays and
   the day is named.

## Checks

- Every date of a normal and a leap year has a day, a name, a sentence and two scenes; no two story lines are the same.
- Cat days win every clash; moving days are right for 2027 to 2036.
- A daily plays its special; no other puzzle does. Old dailies go by their own date.
- Every scene plays to its end on a phone and a wide page without an error, and the board follows.
- A person's look at pictures of each batch side by side, for repeats, rude shapes and unreadable names. Automatic tests cannot judge
  whether two stories feel alike.

## Not part of this

Notifications, badges for collecting days, a calendar page of all the days, translations, new music, and any change to the puzzles.
