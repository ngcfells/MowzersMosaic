# Mosaic Plus: handoff (2026-12-15, code review)

Live: https://ngcfells.github.io/MosaicPlus/ . Push main to GitHub. The GitLab mirror is separate; the deploy script does not update it.
Deploy: `bun run deploy` from `main` with every change committed and pushed runs the unit tests,
builds the site and force-pushes one commit to `gh-pages`. The repo has no deploy workflow; GitHub's
Pages builder publishes the branch.

Check: `node node_modules/typescript/bin/tsc --noEmit`, `npx vitest run` (266, about 62 s), `npm run build` then
`npx playwright test --workers=3 --reporter=line` (198, about 5 min). The config starts `bun run preview`; with no Bun on
the machine, start `npx vite preview --host 127.0.0.1 --port 4173 --strictPort` first and stop it after.
A Bash hook rejects heredocs containing an apostrophe: write files with the Write tool.

## State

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

1. Listen to the win fanfare and the cow moo on a real device; raise the gain if the moo is faint.
