# Mosaic Plus: handoff (2026-12-17, unlimited hints with a time cost)

Live: https://ngcfells.github.io/MosaicPlus/ (checked live at `6c11b78` on 2026-12-17; a deploy shows in
one to five minutes, see `/version.json`). `git push origin main` pushes to GitHub and the GitLab mirror together (origin has
both push URLs).
Deploy: `bun run deploy` from `main` with every change committed and pushed runs the unit tests,
builds the site and force-pushes one commit to `gh-pages`. The repo has no deploy workflow; GitHub's
Pages builder publishes the branch. No Bun on this machine: `npx vitest run`, `npm run build`, then
`node scripts/deploy-pages.mjs`.

Check: `node node_modules/typescript/bin/tsc --noEmit`, `npx vitest run` (273, 60 to 90 s; runs in
TZ=America/New_York), `npm run build` then `npx playwright test --workers=3 --reporter=line` (242: 225 run,
17 fit checks skipped on desktop; 6 to 10 min). The build also typechecks the tests: a type error there leaves
`dist` stale and the browser tests run the old site. The config starts `bun run preview`; with no Bun, start
`npx vite preview --host 127.0.0.1 --port 4173 --strictPort` first and stop it after (two node processes).
A Bash hook rejects heredocs containing an apostrophe: write files with the Write tool.
`npx playwright test -g "a|b"` can run nothing on Windows with no error; call
`node node_modules/@playwright/test/cli.js test` and check the passed count.

## Session 2026-12-17 in short

One commit, `6c11b78`, pushed to both remotes and deployed. Details are at the top of State.

1. Owner's request: no limit on hints; timed games show "+1 min" at the Hint button and each new hint costs a minute.
2. Old "UTC day" wording fixed in Help, the tour and the README.
3. Intermittent contrast failure in the win dialog test explained and fixed (test only, no change to the game).

Tests: 273 unit passed. The full browser run had 224 passes and that one failure; after the fix the whole
`a11y.spec.ts` passed (76). The full browser suite was not run again, as only that test changed.

## Session 2026-12-16 in short

Feedback from Tally (a player) and the owner, each fixed, tested and committed separately, then pushed and
deployed together:

1. Daily on the player's own midnight, not UTC; an open page moves to the new day by itself. (Tally saw the
   daily "done" next morning: the board was the 16th's both times because UTC rolled over at 7 pm Eastern.)
2. Custom size: no frame (its inset shadow crossed the legend). Guard test for drawn lines over legends.
3. Difficulty cards: names only (no Easiest/Easy/Hard/Hardest).
4. Replay a seed: down chevron. Shown timer appears at 0:00 with the board, counts from the first move.
5. Owner's mockup layout: board right under the top bar; the status (clue count, timer, Enter score) in the
   bottom bar; phones get a 2x2 bottom grid. Win sheet fits on phones. `tests/fit.spec.ts` sweeps every screen.
6. Credits open with the About note, then Made for, Game, License.
7. Checked the dailies for 13-26 December: all different (about half the squares alike, as chance gives).
8. Scene messages ("Fish are swimming…") no longer take the status line. New Accessibility switch Describe
   animations (`sceneCaptions`, off by default): when on, the message shows in a caption floating over the top
   of the board (`#scene-caption`, role=status, wraps inside the board frame) and hides when the board lands.
   Owner confirmed the fanfare and moo sound good on a real device (item closed).

## Open items

1. Look at the new bottom bar on desktop and tablet widths by eye: tests pass there, but only phones were
   reviewed on screen. The 2x2 grid applies at 560px and below; wider screens keep one row with the status in it.
2. One-time effect of the daily change: a player who finished the daily on the live site between 7 pm and
   midnight Eastern before the update has it credited to the next date, so the next day shows done once.
3. Tally has more items coming; the owner relays them.

## State

- 2026-12-17, latest: hints are unlimited (was 3 a board). In a timed game (high scores on) the Hint button shows
  "+1 min" and each new hint adds one minute to the clock, the finish time, the saved score and the gallery time.
  Opening the same hint again and "Check your marks" stay free. The save keeps the time spent and `hintsUsed`
  apart and the penalty is worked out from them (`hintPenaltyMs` in `src/ui/app.ts`), so it survives a reload and
  hints taken before high scores are turned on still count. The Logic score uses the time without the penalty,
  since it already counts hints. The note shows even when the timer is hidden, because the time still counts.
- 2026-12-17: the intermittent axe contrast failure in the win dialog test was the random win effect: the rubber
  stamp's ink read mid-fade. The test now waits for the effect to finish.
- 2026-12-16: the daily runs on the player's own calendar day (was UTC, which rolled over at 7 pm Eastern),
  from Tally's report that the daily stayed "done" the next morning. Same board for everyone on the same date
  (seed hashes the date string, so old dates keep their boards). A page left open or woken from the background
  redraws the daily date and check mark when the day changes (60 s interval, focus, pageshow, visibilitychange).
  Unit tests run with TZ=America/New_York (vite.config.ts) so evening cases differ from UTC. 273 unit and 202
  browser tests pass. Pushed and deployed with the rest of the session.
- 2026-12-16: Custom size section has no frame (Tally: the selected inset shadow ran through the legend text;
  axe does not look at drawn lines over text). Guard test in a11y.spec.ts: no fieldset in the puzzle menu has an
  inset shadow or outline; the custom options hide again when another size is picked. f5487d9.
- 2026-12-16: Difficulty cards show only their names (Tally: "Easiest / Easy / Hard / Hardest" added nothing);
  `choiceOption` takes a null meta line. Size cards keep their dimensions. 273 unit, 202 browser tests pass.
- 2026-12-16: "Replay a seed" has a down chevron that turns up when open (same look as Settings sections). A
  shown timer appears with the board at 0:00 and still starts counting at the first move. The Restart test was
  flaky (it clicked two random squares; a wrong mark makes Hint say "Check your marks" without spending one);
  it now lets the hint place the mark. 273 unit and 202 browser tests pass (Restart test 10 of 10 repeated).
- 2026-12-16: owner's mockup layout. The board sits right under the top bar (top-aligned on phones). The clue
  count, timer and Enter score moved from the header into the bottom bar (`.play-status`, fixed height, two status
  lines reserved). Phones: the bar is a 2x2 grid, Hint/Check over New puzzle on the left, status over
  Undo/bookmark/Redo on the right, zoom row above when on. After a win, Enter score takes the timer's place
  (a wider cell made the page wider than the phone and the browser zoomed out). Warning status shortened
  ("4 of 64 met · 3 need attention"). Win sheet: a flex column so its content stays inside (it hung out of
  the bottom with high scores on), compact spacing on phones, cap 56dvh. New `tests/fit.spec.ts` (phone only,
  375x812 and 360x640, default settings and every visible extra on): every screen, dialog, tour step, hint,
  Check, win sheets (plain, daily, saved, folded, closed) must keep parts inside their boxes and the page
  must not scroll. Credits open with the About note, then Made for, Game, License. Dailies Dec 13-26 checked:
  all different (about 50% of squares alike, as chance gives). 273 unit, 221 browser (17 fit skipped on desktop).
- 2026-12-15, latest: 39c95fc, 2ee2fae and 43c0f43, all pushed and deployed. Typecheck clean, 271 unit and 200 browser
  tests pass (desktop 1280x960 and phone 375x812).
  - Puzzle menu: pick a Size (Small, Medium, Large, Extra large, Custom) and a Difficulty (Relaxing, Thoughtful,
    Challenging, Extreme) for any board; one generator (the Taf level search, `premium.ts`). New players start on
    Large · Relaxing; best times are kept per size + level; Custom keeps the clue slider as an extra override.
    Boards are named "Small · Extreme" or "Custom 12×8 · Relaxing" (`src/game/board-title.ts`).
  - Phone fit: Size and Difficulty are radio groups (`.choice-group`, `.choice-option`) with a one-line help above
    each; the daily date sits on the "Daily mosaic" title line; the seed box folds into "Replay a seed…". At 375x812
    everything up to Start puzzle shows without scrolling; at 360x640 only the seed row is below the fold. Settings
    shows the puzzle as one compact row with a Change button. Puzzle packs on a phone use a flex column (the old grid
    row collapsed to 4 px and the detail pane covered the pack buttons).
  - ☰ menu has "Restart this puzzle": asks first (when there is progress), then starts the same board over with marks,
    timer and hints reset (`requestRestart` in `src/ui/app.ts`).
- 2026-12-15, code review and fixes: commits be501fa onward, pushed and deployed (see the last commit on main).
  Typecheck clean, 266 unit and 198 browser tests pass.
  - Share links for Small, Large and Extra-large now decode (they returned nothing before).
  - Extreme now uses the Taf board search (the isolated extreme-generator.ts call is commented out, file kept).
    Measured on 15 boards at 10x16: all unique and solvable by counting and by the hint; one-step share
    3.5% against Challenging 6.7%. Taf Extreme needs no what-if guess, which the old one sometimes did.
  - Opening a shared link over a board in progress now asks first; redo charges a refunded move again;
    the offline cache drops old version files (keeps saved music); CI checks types and pins Bun 1.4.5.
  - Shared helpers: difficulty list, storage, dates, hashes, seeds, solver steps, math, worker protocol.
    app.ts lost the win effects (src/ui/celebrations.ts), the tour (src/ui/tour.ts), board zoom and pinch
    (src/ui/board-zoom.ts) and the custom colors dialog (src/ui/theme-editor.ts); about 5200 lines remain.
  - No Bun on this machine: deploy is `npx vitest run`, `npm run build`, then `node scripts/deploy-pages.mjs`.
  - Three browser tests were stale since 0d9a8fb (Large preset is the default first board; Random may pick
    checkers or chess; the crab scene takes about 11 s): updated, plus a test for the shared-link prompt.
- Pushed and deployed 3c479b9. Pages serves the `gh-pages` branch (build 39ef37b, success; live
  version 3c479b9). `bun run deploy` runs the unit tests, builds, requires main to match origin, and
  force-pushes one commit. GitHub's Pages builder publishes it; the repo has no deploy workflow, so a
  push to main starts no deploy run. Pages takes about five minutes.
- Pushed and deployed 685a477 (Pages run 49153401213, success; live at
  https://ngcfells.github.io/MosaicPlus/). It does the six items that were open: the Tatham
  credit; random win, reset and music defaults with faded clues; folding Settings sections; the
  Play again animation; the new win fanfare; the distressed moo. Typecheck, build, 156 unit tests
  and 120 browser tests pass.
- Pushed, 1eef19a: win report has a "See the mosaic" drop-down; Undo jumping back to the bookmark fixed
  (a held-key stroke could stay open and absorb later moves; found by reading code, covered by tests/report.spec.ts).
- Pushed, e2a0e9a (all 116 browser tests passed): daily is 10x16 at 40%; scrambled daily seed; a later board no longer keeps
  the Daily label; the daily card is highlighted only while a daily is in play (was always accent-bordered,
  likely the "always selected" complaint). Check the Pages deploy with `gh run list`.

## Owner wants

Small batches, commit between sections, then test, push and deploy. Budget is very tight. Keep the machine
usable, no strays.

## Still open

See "Open items" at the top.
