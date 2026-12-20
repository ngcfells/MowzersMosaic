# Puzzle packs, reimagined (design, 2026-12-20)

## Why

The hidden picture is the point of a pack board: it should come out slowly as the player works, and be shown in full at
the end. Today the pack menu shows every picture and its name before play, so the surprise is gone. The pictures are also
small (10x10) and rough. The owner asked for the whole area to be rebuilt.

## Goals (owner)

1. The player chooses a group (Nature, Animals, ...), never a known picture. Nothing in the menu gives a picture away
   before it is solved.
2. While a pack board is in play, the group name and the puzzle's number show where "Daily" or the level shows now.
3. In a pack, "New puzzle" reads "Next puzzle" and moves through the pack until every picture is solved and shown, or
   the player chooses another kind of board.
4. New pictures, drawn for the Large board (10 wide, 16 tall), clearer and better than today's.
5. The ten current groups, ten pictures each, made so more pictures and more groups can be added easily.
6. Clues are hidden as on a Relaxing board (owner, 2026-12-20), not all shown as today.

## Non-goals

- No change to the daily (`daily-frozen.ts` stays untouched) or to the normal board maker's levels and recipes.
- No pack sizes other than 10x16 for now (the data keeps width and height from the rows, so later packs may differ).
- No new groups in this round.

## Anti-goals (a failure even if it works)

- A picture or its name visible anywhere before it is solved: menu, tile labels, screen-reader text, board info, the
  tab title, a share link's preview.
- A pack board that counting cannot finish, or that has more than one answer.
- A picture that reads as a blob: the player should say "oh, a fox" at the end.

## Approaches considered (for the pictures)

1. **Drawn by hand as grids of `#` and `.`** (picked by the owner). Planned for 10x16, outlines and inner detail
   over solid masses. Cheap, no heavy machine jobs, easy to fix a picture counting cannot solve.
2. Generated on the machine (OllamaDiffuser), shrunk to 10x16. Rejected: a heavy GPU job on a machine with a RAM fault
   under investigation, and 160 squares of shrunk art come out muddy and need redrawing anyway.
3. Open pixel-art icon sets. Rejected: licences to check per set, and most icons are square.

**Who draws (owner, 2026-12-20):** the model best suited, Fable included if it is the right one. My call: drawing is
the one part where quality depends on the model's eye, so the drawing goes to the strongest model available (Fable),
one pack first as a sample; the owner judges that sample's contact sheet before the other nine packs are drawn. The
code work (menu, Next puzzle, tests) stays with the session's model. This is an owner-approved exception to the
standing "no sub-agents" rule, for the drawing only.

## How it plays (my calls unless marked; correct any)

- **Pack menu.** One card per group with its progress, "3 of 10". The group's blurb stays general ("Things that grow
  outdoors"), never a list of what is inside. Inside a group: ten numbered tiles. An unsolved tile shows its number and
  a question mark, and its label says "Puzzle 4, not solved". A solved tile shows the drawn picture and its name.
  A button starts the next unsolved puzzle; a player may also tap any tile (solved ones replay).
- **While playing.** The level tag reads "Nature · 3" (owner: group, and maybe the number; I include it). Board info
  shows "Nature, puzzle 3 of 10" and never the name until solved.
- **Next puzzle.** On a pack board the bottom button and the win sheet's button read "Next puzzle" and open the next
  unsolved picture in pack order, wrapping past the end. When all ten are solved, the win sheet says the pack is
  complete and the button goes back to "New puzzle" (the size and level in the settings). Choosing another board
  (Choose puzzle, the daily, a seed) leaves pack play.
- **The reveal.** The win sheet names the picture ("It was a fox"). The picture-reveal win effect already exists and
  suits these boards.
- **Clues.** Each picture's board is made once from a fixed seed (pack id plus picture id): every clue first, then
  clues hidden while plain counting still finishes the board, kept inside the Relaxing band. Same board for every
  player and every replay.
- **Progress.** Kept under a new storage key; the old 10x10 progress is dropped, so every pack starts at 0 of 10.
  A saved game in progress on an old 10x10 picture still loads and plays (the board is stored whole); it just has no
  pack number.

## Pictures

- 10 columns, 16 rows; `#` filled, `.` clear. The subject fills the frame; the tall shape suits tall subjects (tree,
  lighthouse, giraffe) and stacked scenes (a cat on a cushion).
- Filled share between about 25% and 65%, so clues vary and the board is neither empty nor solid.
- Each picture must, with every clue shown, be finished by plain counting (`countToFinish`), and must reach the
  Relaxing band after hiding. A unit test checks all of them; a picture that fails is redrawn, never forced.
- No trademarked characters or logos. Names one or two plain words.
- Groups stay as today: Nature, Animals, Food, Home, Travel, Spooky, Space, Sports, Music, Weather.
- A contact sheet (all pictures of a pack, drawn as squares, with names) is made for the owner's review before release.

## What the builder decides

- Markup and CSS of the new menu, within the fit and accessibility tests (`fit.spec.ts`, `a11y.spec.ts`).
- Where "next unsolved" lives (likely `pack-progress.ts`), and how the app knows it is in pack play.
- The exact hiding routine, reusing `hideClues` and `countToFinish` from `mosaic-maker.ts` and the band check
  from `premium.ts`.
- Test updates: `tests/packs.test.ts` (10x16, solvable, Relaxing, no names in unsolved tiles) and the pack parts of
  `features.spec.ts` and `fit.spec.ts`.

## Constraints

- Owner commits, pushes and deploys only on their word; small batches.
- While the RAM test runs and another session works: no builds or browser runs; one heavy job at a time.
- Storage keys keep the old `mosaic-plus-` prefix.
