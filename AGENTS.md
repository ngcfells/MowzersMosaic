# Mowzer's Mosaic: rules for every AI

Claude, Freebuff and any other agent follow this file. `CLAUDE.md` only imports it, so change rules here. Read `HANDOFF.md` first, from
"START HERE"; it is the source for the state of the work and for details. This repository is public: no personal names, e-mail
addresses, tokens or folder paths of anyone's machine in committed files.

## Bug fixes only (owner, 2027-01-02)

"We are now only in bug fix mode... no new features, no new animations." The second wave of alpha testers has the game now. This holds until the owner ends it.

## Working together

- Others work in this folder at the same time. Do not edit, move or commit files that another session is working on. Ask that session, or
  the owner. No answer means leave the files alone.
  What the owner typed in one session and that session passes on is the owner's word: act on it, do not verify it again (owner, 2026-12-30).
  The initial command must come from a prompt that the owner typed; one session does not order another around on its own, unless the owner
  has named it coordinator or program manager. When you pass on the owner's word, quote the prompt.
- When the owner makes a new standing rule, add it here or in `HANDOFF.md` in the same turn: other agents cannot read your own memory.
- No sub-agents unless the owner asks. Never suggest contacting GitHub Support.

## Checks and release

- There is no Bun on the owner's machine. Use `npx vitest run`, `npm run build` and
  `node node_modules/@playwright/test/cli.js test`, with at most 5 Playwright workers (owner, 2026-12-25), and 3 when the heat monitor warns. A release need not wait for music or
  painting on the graphics card, nor they for it (owner, 2026-12-30): `scripts/release.sh` sees that the card is at work and takes 4 workers at low priority, or 2 when the machine is warm. By hand, do the same.
- One test suite or build at a time on the whole machine; another project’s run counts too. The limit is heat, and the heat guards watch it: hold work back when they warn, not for fear of a crash (owner, 2026-12-30).
  Before heavy work begins, make sure that they are up: `node scripts/heat.mjs` says ok, or warm (fewer workers), or what is wrong (then start nothing). The release script asks it by itself.
- **Graphics card work: G-Helper in Boost first, back in Balanced after** (owner, 2026-12-31; every AI on this machine: Claude, Freebuff,
  Ollama, Copilot, Gemini, any other). Before a job that uses the graphics card (painting, music, local models, games):
  `powershell -NoProfile -ExecutionPolicy Bypass -File ~/.claude/tools/gpu-boost.ps1 on NAME`.
  When it is done, also when it failed: the same with `off NAME`. NAME is one word for your job. Boost is the mode that G-Helper calls
  Turbo. Balanced comes back when the last job is off, so never switch by hand while another job runs. If it exits with 1, say so; the heat guards come first, as always.
- **Turbo during any work at all** (owner, 2027-01-01: "if you are doing anything at all, be in Turbo"). Put your name on the list with `gpu-boost.ps1 on NAME` when you
  start working, heavy or not, and take it off when you are done and only wait for the owner.
- **Turbo for hot processor work too, and nobody takes it from another** (owner, 2026-12-31: "any work where the CPU starts getting close to our heat
  level warning, go ahead and move to Turbo"). The guard steps in at 90 C on the processor, so from about 80 C, and before work known to be heavy (test suites,
  builds, releases, models), run the same `gpu-boost.ps1 on NAME`, and `off NAME` when it is done. The names are the list of who needs Turbo: Balanced comes
  back only when it is empty. So put your name on it as soon as you know that heavy work is coming, also while you wait for your turn, and look with
  `gpu-boost.ps1 status`. Tell the other sessions what you need and when you are done with something they wait for.
- **Asked what something "costs" in an app, answer three things** (owner, 2026-12-31), each with a number, comparisons in percent and not as fractions:
  1. the AI's own effort to prepare it (its own working time and share of work), never a person's days or hours;
  2. the storage it takes and how much larger the app gets, beside a similar thing;
  3. the processing power it needs in the app, and how long it takes to run live there.
- Finished work goes live without asking once its checks pass: commit, then `bash scripts/release.sh`, which checks the commit, pushes,
  publishes and waits for the site. A failed check holds the release: say so.
- **Test only what a change could have affected** (owner, 2026-12-27): a change should be live within minutes, not a quarter of an hour.
  `scripts/affected.mjs` picks the browser tests by the files that changed; keep its list right when a part of the game or a spec file is new.
  Name more tests by hand where you know better: `bash scripts/release.sh "words of a test title"`. All of them only when the owner asks.
- **Never say that something is live before a device can get it** (owner, 2026-12-27): `scripts/live.mjs` fetches what a phone fetches and
  prints `LIVE`. Tested, pushed or published is not live.
- A push alone deploys nothing. Google Play builds wait for the owner's word.
- A layout that Safari may draw differently gets a test tagged `@iphone`.

## Words
- Whatever a text for players names has one look (owner, 2026-12-30), with the capitals it has on the screen. A thing to press or turn on (menu item, button, switch) is bold and italic; Settings and
  its areas are bold. In tips: `[Puzzle packs]`, `*Accessibility*`, `{menu}` (`src/ui/named.ts`); in HTML: `<strong class="thing">`, `<strong>`. What is not plain to see on the puzzle page also has
  a line in smaller print on where to find it. The title of an app in a tip is italic and a little bolder, with no quotes: `_Mowzer’s Mosaic_` (owner, 2026-12-31).
- **A clue's own number stands in quotes, a count or a place does not** (owner, 2026-12-31): Row 8, column 3 has a clue of ‘4’. That clue already has 4 filled tiles.
- **An explanation never begins with the words of its own title** (owner, 2026-12-31).

## Never

- Never edit `src/game/daily-frozen.ts`, a difficulty benchmark or an existing recipe. Compare any change in difficulty with
  `docs/difficulty-benchmark-4.md`. Only the owner sets a new benchmark.
- Never move or delete the tags `difficulty-benchmark-*` or the branches `music-mp3`, `music-mp3-seasons` and `music-aac`. Never push the
  local branch `may-the-fourth`.
- Add new pack pictures and tour animations at the end, never in between: links and tour numbers go by place.

## Pictures and seasons

- No ordinary cats under water: only the snail cat, cat-faced fish and other sea creatures. Things on the sea floor are true to the sea.
- The two crabs and the snail cat stay. Never remove or replace them.
- **Sea folk are painted in the style of the grumpy crab, the pearl crab and the snail cat** (owner, 2026-12-27; `public/sprites/*.webp`): the same family,
  whoever or whatever paints them. Put a new picture beside those three before it goes in.
- **Two ways of drawing in the whole game** (owner, 2026-12-31): the regular one (the flat cats and dogs in code) and the painted one of the sea folk: inked, weathered, a little grim. No third, glossy one.
- **The cleaner shrimp is clean, and cleans** (owner, 2026-12-31): it keeps its bright picture among the weathered sea folk, and wherever it shows up it scrubs something near it (sea.scrub in sea-story.ts).
- **May the Fourth is all painted, on land too, "gritty noir"** (owner, 2026-12-31): the seedy lower levels of a space port, with dirty armor, frayed robes, patched rusty ships and a smoky bar. "Not the shiny, new, pretty." No wind-up keys. The dogs are the troopers: their armor is bright white, only scuffed, and their weapons are ball launchers (owner, 2026-12-31).
- **Paws Pause is the same in Mowzer’s Mosaic and Mowzer’s Meditation Music** (owner, 2026-12-31). Whoever changes it in one app tells the session of the other app in the same turn, with the commit and the files, and the other app takes it over.
- **Nothing already built is lost** (owner, 2026-12-31): a picture or animation piece that is replaced goes to `art/` (not in the app) with its name and size, for other packs and scenes. The first painted set is in `art/first-set`.
- Holidays of faith are never a joke, and they end without words.
- **May the Fourth shows on May 4 and 5 only**, or while Developer View is on (owner, 2026-12-31, and for the Fifth 2027-01-01): its colors, scenes, wins, pack, switch in Settings and
  the special of the 5/4 daily. `holidayOpen` in `src/seasons/index.ts` decides; ask it wherever holidays are listed. What a player checked or solved stays saved.
- **On May 4 its animations play in lieu of all others**, for new puzzles and wins, but not for the daily, which keeps its own (owner, 2027-01-01). On May 5 they take turns with Cinco de Mayo.
  `rulingHolidays` in `src/seasons/index.ts`. Who unchecked it, or chose None, is left alone.
- May the Fourth: no film names, quotes, logos or music. The dogs and aliens come into its existing scenes by chance
  (odds in `src/seasons/spring-2027/fourth-casts.ts`); dogs are on land only. No new scene until the owner asks for one.
- Daily specials (owner, 2026-12-26): only on Daily Puzzles, the day named on screen, a cat day before anything else. Reuse drawings,
  movement and sounds, but never the same scene with different actors. Design: `docs/superpowers/specs/2026-12-26-daily-specials-design.md`.
- Under the sea (owner, 2026-12-27): each win there has a story of its own, never the same scene with other sprites. The stories are listed in
  `docs/superpowers/specs/2026-12-27-sea-stories-design.md`. New sea animals are painted by Fable, or by the local drawing model if it does as
  well and the graphics card is free.
- No samples in the music we create, not even public domain or CC0 ones (owner, 2026-12-29). A sample may be fed to the model so that it learns how
  to do something itself, but must not be heard in the track. The music is unlicensed or under our own license, never something we have to credit someone else for.
- All that is ours (music, artwork, text and code) is CC BY-NC-SA 4.0, with "For commercial use, contact us through https://mountainmowzer.com" (owner, 2026-12-30; CC BY-SA 4.0 until then). Nothing
  adapted from a CC BY-SA work of someone else can go in. Who uses the music must credit Mowzer’s Mosaic with a link to https://mountainmowzer.com (owner, 2026-12-29). `for_game.py` in the music lab writes that into every file.
- Always give the owner a preview listen before any music goes to the app: new, remade or moved in from the music lab (owner, 2026-12-29). Compare every new track with known tunes first (`compare_ours.py` in the music lab; owner, 2026-12-29). A new holiday or music track needs the owner's approval. Look at every new picture for shapes that could look rude.
