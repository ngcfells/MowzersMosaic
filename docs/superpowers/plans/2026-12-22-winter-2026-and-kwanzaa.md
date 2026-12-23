# Winter 2026 and Kwanzaa Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. The owner wants no sub-agents: work natively.

**Goal:** Holiday 2026 becomes the season Winter 2026 with a checkbox per holiday, loaded as its own piece, first with Christmas and then with Kwanzaa.

**Architecture:** `src/seasons/index.ts` is always loaded and holds names, holidays, colors and which kinds of animation belong to whom. `src/seasons/winter-2026/season-winter-2026.ts` is a dynamic import with the packs, scenes, wins and styles; it registers them with the main game. The service worker keeps a loaded season through updates.

**Tech Stack:** TypeScript, Vite dynamic import, Web Animations API, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-22-seasons-design.md` (approved 2026-12-22). Covers its order steps 1 and 2 only.

## Global Constraints

- Nothing of an unchecked holiday is met: music, animation, colors or pictures.
- A holiday shows in Settings only when it has its animations, music and pictures.
- The kinara is never a joke: no cat touches it, nothing knocks it.
- Candles: black (Umoja) in the center, lit first; three red on its left (Kujichagulia, Ujamaa, Kuumba, nearest first), three green on its right (Ujima, Nia, Imani, nearest first); lit in the order Umoja, Kujichagulia, Ujima, Ujamaa, Nia, Kuumba, Imani.
- "Standard" is the on-screen word for what is no season's. Standard animations off: all are the season's; on: a third (`HOLIDAY_SHARE`).
- The under-the-sea animations stay. The sea cast may be used in any season or holiday (owner).
- Never touch `daily-frozen.ts`, `worm-rock.ts`, the `music-mp3` branch or the benchmark tags. Tour numbers do not move: new stops go last.
- Until Winter itself is built (a later plan), its three pictures and Frosty Forest stay with Christmas.
- Every color set passes `themeIsAccessible`; every picture passes `tests/packs.test.ts`.

## Review Focus

1. A saved choice from before a holiday existed: the new holiday must come up checked, not off (Task 1).
2. A saved board from a season's pack opened with that season off, or offline with the season not saved: the board must open (Task 2).
3. A new puzzle pressed before the season has loaded: a standard animation, never an error (Task 2).
4. An update while a season is saved: it still works offline afterwards (Task 2).
5. The holiday whose track is playing is unchecked: the music moves on to an allowed track at once (Task 1).

---

### Task 1: Seasons in the settings, the colors and the music

**Files:** Create `src/seasons/index.ts`, `tests/seasons.test.ts`. Modify `src/ui/settings.ts`, `src/ui/color-rotation.ts`, `src/ui/theme.ts`, `src/audio/music.ts`, `src/ui/app.ts`, `index.html`, `src/styles.css`, `public/music/*`, `public/THIRD_PARTY_NOTICES.txt`, tests that name `holidayTheme`.

**Interfaces, produced:**
- `type HolidayId = 'christmas' | 'kwanzaa'`; `type SeasonId = 'winter-2026'`
- `interface Holiday { id: HolidayId; name: string; theme: Theme; shuffle: SeasonShuffle; win: SeasonWin; pack: string }`
- `interface Season { id: SeasonId; name: string; holidays: readonly Holiday[] }`; `SEASONS`, `findHoliday(id)`, `seasonOfPack(packId): SeasonId | null`
- `interface SeasonOn { id: SeasonId; on: HolidayId[]; off: HolidayId[] }`: `on` is in the order they were checked
- `turnSeasonOn(list, id)`, `turnSeasonOff(list, id)`, `setHoliday(list, id, holiday, checked)`: each returns a new list
- `activeHolidays(list): HolidayId[]` (last is newest), `sanitizeSeasons(raw): SeasonOn[]`
- `Settings.seasons: SeasonOn[]` replaces `holidayTheme`; default is Winter 2026 on
- `MusicTrack.holiday?: HolidayId`; `canPlayTrack(id, holidays, standardToo)`; `musicQueue(checked, holidays, standardToo)`; `holidayTrackIds(holidays)`
- Settings values `'sleigh'` (new puzzle) and `'holiday'` (win) become `'season'`

- [ ] Write `tests/seasons.test.ts`: turning on checks every holiday with the season's first-listed one last, so its colors show; unchecking the last holiday turns the season off; checking one moves it to the end; a saved entry without Kwanzaa in `on` or `off` comes back with it in `on` but not last; unknown ids are dropped; `undefined` gives the default.
- [ ] Write cases in `color-rotation.test.ts` and `music.test.ts`: the last holiday's colors show; rotation goes through each checked holiday, then the presets when `standardToo`; no track of an unchecked holiday is ever queued.
- [ ] Run them: they fail. Implement. Run `vitest run`: all pass.
- [ ] Settings page: the season's switch (`#season-winter-2026-toggle`), a checkbox per holiday (`#holiday-<id>-toggle`) built from `SEASONS`, hidden while there is one holiday only; note and help texts say Winter 2026. Music heading "Winter 2026 Music".
- [ ] Remove Christmas Spirit, Magic Of The Season, FeSTV FRLiX and Ding Dong: list, files, credits, notices, README counts.
- [ ] Update the browser tests that name the old switch; add one that unchecks a holiday whose track is playing (with Task 6, when there are two).

### Task 2: The season as its own piece

**Files:** Create `src/seasons/winter-2026/season-winter-2026.ts`, `winter-2026.css`, `packs.ts`, `src/seasons/load.ts`, `src/ui/shards.ts`. Move `src/ui/holiday.ts`, `ornaments.ts`, `light-cat.ts` and `src/game/packs/holiday.ts` into the folder (`git mv`). Modify `scene-list.ts`, `celebrations.ts`, `packs.ts`, `app.ts`, `public/sw.js`, `src/effects.css`.

**Interfaces, produced:**
- `interface SeasonPiece { packs: readonly PuzzlePack[]; scenes: Partial<Record<SeasonShuffle, SceneMaker>>; wins: Partial<Record<SeasonWin, WinBuilder>> }`
- `loadSeason(id: SeasonId): Promise<boolean>`: loads once, registers, remembers; false when it could not be fetched, and a later call tries again
- `isSeasonReady(id): boolean`; `registerPacks(packs)`, `shownPacks(holidays)`; `registerScenes(scenes)`; `registerWins(wins)`
- `shards.ts` takes `easeInOut`, `flyShards`, `Shard` from `ornaments.ts`, so the everyday cats do not pull the season in

- [ ] Tests: `packs.test.ts` runs over the season's packs too; `loadSeason` with a failing loader gives false, then true once it works; choosing an effect for a season that is not ready gives a standard one, or none when standard ones are off.
- [ ] Start-up: load each season that is on; wait for it first only when the saved board's pack belongs to a season, and open the board even if that fails.
- [ ] Service worker: message `{ type: 'SEASON', id }` saves every `assets/season-<id>-*` file named in the saved main script; `refreshCache` does the same for each season already in the live cache.
- [ ] Browser test (`tests/season.spec.ts`): the main script does not hold the season; with the service worker, reload offline after the season loaded and a season pack still opens; a season file that fails to load leaves the game playable.
- [ ] Full tests. Commit, release: Winter 2026 with Christmas.

### Task 3: Kwanzaa's eight pictures

**Files:** `src/seasons/winter-2026/packs.ts`; `tests/packs.test.ts` covers them.

- [ ] Draw 10 x 16: kinara, unity cup, ears of corn, basket of crops, woven mat, gift, djembe, Africa. Pack id `kwanzaa`, name "Kwanzaa", a blurb that names none of them. The Christmas pack already has a Present: name this one "Zawadi".
- [ ] `vitest run tests/packs.test.ts -t kwanzaa` passes; look at a contact sheet of all eight; redraw any that cannot be told at a glance.

### Task 4: The drums (new puzzle)

**Files:** Create `src/seasons/winter-2026/drums.ts`, `tests/drums.test.ts`. Modify `variants.ts` (`drums: ['pair', 'circle']`), `engine.ts` (sounds `drum-low`, `drum-slap`), `animation-tour.ts` (late stops), captions in `app.ts`.

**Interfaces, produced:** `planDrumScene(stage, random, variant): DrumPlan`; `playDrumScene(layer, plan, stage, cells)`; `DRUMS_MS`.

- [ ] Tests: cats and drums stay inside the table at phone and computer size; every beat has a sound; a tile hops on a beat and is taken once; pair has two drummers and circle three; the same seed gives the same plan; duration within 5 to 7 s.
- [ ] Cats sit behind djembes along the bottom of the board. Each beat sends a ring out from the drum; tiles in it bounce, and some hop off. Built on `catSitSvg`, `knockTile`, `claimNearest`, `sceneScale`.
- [ ] Look at it on a phone and a computer, on Small and Large, at four moments each.

### Task 5: Seven candles (win)

**Files:** Create `src/seasons/winter-2026/kinara.ts`, `tests/kinara.test.ts`. Modify `variants.ts` (`kinara: ['seven-candles']`), tour, labels.

**Interfaces, produced:** `CANDLES: readonly { principle: string; color: 'black' | 'red' | 'green'; place: number }[]` in lighting order, `place` from -3 (far left) to 3; `planKinara(view, sheetTop)`; `playKinara(ctx)`.

- [ ] Test the exact order, colors and places from the Global Constraints, and that the kinara fits over the win sheet at 320 x 640, 390 x 844 and 1366 x 768.
- [ ] Each candle is lit in turn and its principle's name shows under the kinara; at the end all seven burn with a warm glow. No cat.
- [ ] Look at it on a phone and a computer.

### Task 6: Kwanzaa's music, and release

**Files:** `src/audio/music.ts`, `public/music/`, credits and notices, `README.md`, `HANDOFF.md`, `index.html` (How to play, Credits), browser tests.

- [ ] Tracks: Karibu Watu Wangu (Patrick de Arteaga, patrickdearteaga.com) and Kumasi Groove (Kevin MacLeod, incompetech.com), CC BY 4.0, AAC 160 kbps like the others; MP3 copies on a new branch `music-mp3-seasons`. The owner hears both before the release.
- [ ] Add Kwanzaa to `SEASONS`: colors black, red, green and gold. It now shows in Settings.
- [ ] Browser tests on a phone and a computer: uncheck Christmas and only Kwanzaa's music, packs, colors and animations are met; the reverse; axe with Kwanzaa's colors.
- [ ] `animation-sizes.mjs` over the new animations; full unit and browser tests; memory over 30 plays of each.
- [ ] Commit, build, push, deploy, confirm the version; handoff.
