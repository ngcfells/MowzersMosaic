# Puzzle packs, reimagined: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pack boards become 10x16 surprise pictures with Relaxing clues, chosen by group and number, played in order with Next puzzle.

**Architecture:** The pictures stay as data files (`src/game/packs/*.ts`, rows of `#` and `.`). A new game-layer function makes a Relaxing board from a fixed picture with a seed from the picture's key, so every player gets the same board. The app learns "pack play" from the puzzle's `pack` and `picture` fields; the menu, level tag, board name, Next puzzle and win sheet read from that.

**Tech Stack:** TypeScript, Vite, Vitest, Playwright. No Bun on this machine (`npx vitest run`, `npm run build`).

**Spec:** `docs/superpowers/specs/2026-12-20-puzzle-packs-design.md`

## Global Constraints

- Never edit `src/game/daily-frozen.ts`; never change an existing recipe, seed letter or `LEVEL_RECIPES`.
- Storage keys keep the `mosaic-plus-` prefix. New progress key: `mosaic-plus-pack-progress-v2`.
- Pictures: 10 columns, 16 rows, filled share 25% to 65%, solved by `countToFinish` with every clue, Relaxing after hiding.
- No picture name anywhere before that picture is solved (menu, aria labels, announcements, board info, chip, tab).
- Words: "Next puzzle" on a pack board; "New puzzle" elsewhere; the menu stays "Puzzle packs".
- Commit after every task (owner, 2026-12-20: commit often). No push or deploy without the owner's word.
- Drawing is done by Fable sub-agents (owner exception to "no sub-agents"); everything else natively.

## Review Focus

1. A saved game on an old 10x10 picture (`pack: 'space', picture: 'rocket'`, ids that no longer exist) must load and play, read as "Space" with no number, and Next puzzle must still work (goes to the pack's first unsolved). Test in Task 4.
2. Screen readers: an unsolved tile's label and the new-board announcement must not hold the name. Test in Task 5 (`aria-label` has no picture name) and Task 6 (announcement).
3. All ten solved, then Next puzzle from the win sheet: label is "New puzzle" and it follows the settings. Test in Task 6.
4. Leaving pack play: Choose puzzle or the daily after a pack board, then New puzzle, must give a settings board, not a pack picture. Covered by `paramsForCurrentGame` returning null for pack boards plus a unit-level check in Task 6's browser test.
5. Phone fit: the new pack menu at 360x640 and the "Nature · 10" tag must fit (`fit.spec.ts`). Task 7.

---

### Task 1: A Relaxing board from a fixed picture

**Files:**
- Modify: `src/game/mosaic-maker.ts` (export a picture variant of `makeBoard`)
- Modify: `src/game/packs.ts` (`buildPackPuzzle` uses it)
- Test: `tests/packs.test.ts`

**Interfaces:**
- Produces: `makeBoardFromPicture(filled: number[], width: number, height: number, random: Random, aggressive: boolean, neighborhoods?): MadeBoard | null` in `mosaic-maker.ts` (null when counting cannot finish the picture with every clue).
- Produces: `pictureBoard(packId: string, picture: PackPicture): { clues: number[]; clueCount: number } | null` in `packs.ts`. Tries attempts 0..39 with `makeBoardFromSeedText`-style streams from seed text `${packId}/${picture.id}#${attempt}` (`seedWords` + `sfc32`), aggressive hiding; keeps the first whose `measureDepth` report passes `mixFitsLevel(report, LEVEL_TARGETS.relaxing)`; if none, one non-aggressive pass (only unused clues dropped) if that is Relaxing; else null.
- Produces: `buildPackPuzzle(pack, picture)` unchanged signature; returns `tafLevel: 'relaxing'` is NOT set (pack boards are not menu boards); `clueRatio` = shown / total.

- [ ] Step 1: test `every picture makes a Relaxing board that counting finishes` loops all pictures: `pictureBoard` not null; `countToFinish(clues).solved` true; `levelForReport(measureDepth(clues)) === 'relaxing'`; same clues on a second call.
- [ ] Step 2: run `npx vitest run tests/packs.test.ts`; expect FAIL (function missing).
- [ ] Step 3: implement both functions; `buildPackPuzzle` throws if `pictureBoard` is null (tests guarantee it is not).
- [ ] Step 4: run again; old 10x10 pictures that fail are listed (they are replaced in Task 3, so mark the test `.skip` only if needed until then; prefer leaving it red only inside this branch of work, never in a commit).
- [ ] Step 5: commit.

### Task 2: Picture rules in tests, and a contact sheet

**Files:**
- Modify: `tests/packs.test.ts` (10x16 rows, filled 40..104 of 160, unique ids and names, blurbs name no picture)
- Create: `scripts/pack-sheet.mjs` (reads `src/game/packs/*.ts` rows by regex, writes `scratch` HTML of every pack, numbered, names under each; `--png` screenshots it with Playwright's chromium to a given path)

- [ ] Step 1: change the shape test to 16 rows of `/^[.#]{10}$/`, filled 40..104; add `no blurb contains a picture name` (case-insensitive word match).
- [ ] Step 2: write the sheet script; run on the current packs to check it renders.
- [ ] Step 3: commit (test red until Task 3 is done is acceptable only uncommitted: commit the script now, the test change with Task 3's first pack).

### Task 3: Draw the pictures (Fable)

**Files:** `src/game/packs/<group>.ts`, one per group; `src/game/packs/types.ts` doc comment (16 rows).

- [ ] Step 1: Fable draws Nature (10 pictures, new general blurb). It runs `npx vitest run tests/packs.test.ts -t nature`-style checks through a small check script `scripts/check-pack.mjs <id>` that reports per picture: shape, filled share, counting-solvable, Relaxing. Redraw until all pass.
- [ ] Step 2: render the Nature contact sheet; judge it; send it to the owner.
- [ ] Step 3: commit Nature.
- [ ] Step 4: the other nine groups, a few agents at a time, each committed on its own when its checks pass and its sheet reads well.
- [ ] Step 5: full `npx vitest run tests/packs.test.ts` green; commit.

### Task 4: Pack progress v2 and the next picture

**Files:**
- Modify: `src/game/pack-progress.ts`
- Test: `tests/packs.test.ts`

**Interfaces:**
- Produces: `PROGRESS_KEY = 'mosaic-plus-pack-progress-v2'`; existing functions keep their names.
- Produces: `nextUnsolved(pack: PuzzlePack, afterId?: string, saved?): PackPicture | null` (in `packs.ts`, uses progress): the first unsolved picture after `afterId` in pack order, wrapping; null when all ten are solved; an unknown `afterId` starts from the beginning.
- Produces: `pictureNumber(pack, pictureId): number | null` (1-based).

- [ ] Step 1: tests: next after 3 with 4 solved gives 5; wraps from 10 to 1; all solved gives null; unknown id gives the first unsolved; v1 progress is ignored.
- [ ] Step 2: fail, implement, pass, commit.

### Task 5: The pack menu without spoilers

**Files:** `index.html` (packs dialog), `src/ui/app.ts` (`renderPackList`, `showPack`, `startPackPicture`), `src/layout.css` or `styles.css` (pack tiles), `tests/features.spec.ts`.

- Group cards keep "n/10". Detail: title, general blurb, "3 of 10 solved", a "Play next" primary button (`#pack-next`, starts `nextUnsolved`, hidden when all solved), ten tiles `[data-picture]`.
- Unsolved tile: number and "?", `aria-label="Puzzle N, not solved. Start it."`, no name in any attribute or text. Solved: drawn picture (existing `pictureMark`, now 10x16), name, `aria-label="Puzzle N, NAME, solved. Play it again."`.
- Dialog subtitle: "Ten pictures in each pack, hidden until you solve them."
- Confirm title when replacing progress: "Open puzzle N?", button "Open puzzle".
- [ ] Step 1: update the browser test: tiles show "?" and no picture names before solving (`#pack-pictures` text has none of the pack's names), `#pack-next` starts puzzle 1 with 160 cells.
- [ ] Step 2: implement; run the test against a fresh build when the machine allows; commit.

### Task 6: Playing a pack

**Files:** `src/ui/app.ts`, `index.html` (none expected), `tests/features.spec.ts`.

- `boardName(puzzle)`: pack board -> `"Nature · 3"` (no number for an unknown picture id); its picture name only after the board is complete (win sheet, gallery).
- `updateLevelTag`: pack board shows `boardName`.
- `renderBoardInfo`: `Puzzle` row = `Nature, puzzle 3 of 10`; the picture name only once solved.
- `paramsForCurrentGame`: returns null for pack boards (unchanged behaviour, keep).
- `requestNewPuzzle` and `newGame`: on a pack board, start `nextUnsolved(pack, picture)`; if null, fall through to settings.
- Labels: a `refreshNewPuzzleLabels()` sets `#new-puzzle-button` text and `#win-new-game-button` text to "Next puzzle" when the board is a pack board and the pack has another unsolved picture, else "New puzzle". Called when a board starts and after a win is recorded.
- Win sheet: on a pack board `setWinDetail` leads with `It was ${article(name)} ${name}` style text ("It was a fox": lower-case name with "a"/"an"); when the pack is now complete, add "Nature pack complete." Next puzzle is the primary button.
- [ ] Step 1: browser test: start Nature 1 via `#pack-next`, tag reads "Nature · 1", bottom button reads "Next puzzle", solve, win detail contains "It was", press Next puzzle, tag reads "Nature · 2".
- [ ] Step 2: implement, run, commit.

### Task 7: Checks and handoff

- [ ] `node node_modules/typescript/bin/tsc --noEmit`; `npx vitest run`; `npm run build`; preview server; `fit.spec.ts`, then the whole browser suite with `--workers=3`. Stop the preview server after.
- [ ] Update README if it describes packs; HANDOFF.md top section; commit.

## Self-review notes

- Spec coverage: goals 1 (T5), 2 (T6), 3 (T6), 4 (T3), 5 (T3, data stays per-file so groups can be added), 6 (T1). Progress reset (T4). Old saves (Review Focus 1, T4/T6).
- Names used across tasks: `pictureBoard`, `makeBoardFromPicture`, `nextUnsolved`, `pictureNumber`, `refreshNewPuzzleLabels`, `#pack-next`.
