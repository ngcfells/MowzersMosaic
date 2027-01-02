# Mowzer’s Mosaic: handoff (newest first; start with the next section)

## START HERE: state on 2027-01-01

**Bug fixes only** (owner, 2027-01-02: "no new features, no new animations"): the second wave of alpha testers is looking at the game, as released in `58fd6992`.
Nothing is half done. The testing mode (`FIRST_TIME_AT_EACH_OPENING`) is still on.

**From the first feedback of that wave, as TAF decided** (2027-01-02; the rest of that feedback stays as it is, on her word): the tour is the first button on the last page of the tutorial and leads back there; one slide is
enough on page 3; touch-hold "reverses order" (no more "next type"); and the first page has two boxes under the palettes (owner: "go both ways"): **Use my pick plus seasonal palettes** (`followFromFirstPage` in `app.ts`; the palette is not locked, so the colors of the season
take turns with it from the next puzzle on) and **Random everything!**, the switch of Settings. They have no strip of colors, which looked like one more palette (owner). The first tip says so then, and offers the lock (`following` in `tips.ts`). It also has the box for Random everything! (owner, 2027-01-02), which does what the switch in Settings does.
While Random everything! is on, no tip speaks of what it hides in Settings or has on already (`needs: 'ownColors'`).

**The way to the Play Store** (owner, 2027-01-02: "once alpha testers done we wrap this into an apk for pushing to the Play Store and then our Beta testing"): alpha wave 2 with
bug fixes only, then the Android package, then the Play Store, then the beta test there. Nothing of it begins before the owner says that the alpha is done. To do then, gathered from
the sections below (look for "Google Play" and "Android"):
- Capacitor; Google Play takes an AAB for a new app, and an APK is for trying it on our own phones. Target API 36; a signing key that is kept outside the repository.
- Testing mode off (`FIRST_TIME_AT_EACH_OPENING`); Developer View left out; no service worker and no Check for updates, since the store updates the app.
- Back up and restore, and every other download or share, through the Filesystem and Share plugins; the back button; the icon.
- Keep your game safe and Install or play offline (under More information) rewritten or taken out; the tip on Mowzer’s Meditation Music gets its link once both apps are in the store.
- Recipes g h j k never change from the first store release on.
- For the store page: a privacy policy, the data safety form, the target audience (13 and up: owner, 2027-01-02), pictures and texts.
- The developer account is approved, and it is a personal one (owner, 2027-01-02). A new personal account needs a closed test with 12 testers for 14 days before the public release; the beta can be that test. Check the rules again when it begins.

**#313, the yarn moon: the first pictures of the ball and of space are back** (owner, 2027-01-01: the ball "is brand new", so it is not
weathered, and the newer background looked badly painted). Do not install the inked ones again; they are in `art/inked-set/fourth`.
**The hall of medals (#317) and the deep city (#322, and #318 behind the sea folk) are clean and festive** (owner, 2027-01-01: "it is an awards
ceremony after all"; both pictures approved), newly painted. The tavern (#314) and the throne room (#316) stay gritty, on the owner's word.

**Board games (owner, 2027-01-01; tour #429 to #435).** `src/ui/parlor-games.ts`, kind `parlor`, in the group Board games, on every
board size. Own games in the manner of the classics, with names and looks of our own: no trademark names, tokens or logos.
Everything is data in units of a game 400 wide (`MAT`): a `Game` collects pieces with keys for `track()`, sounds and the looks of
the cats that watch; one player shows them all. To add a game: a function for the mat, a function for the play, a line in `GAMES`, in
`SHUFFLE_VARIANTS.parlor` and in `VARIANT_STATUS`. Arms start and end at `game.west`, `game.east` or `game.south`, which are off the
screen at any width. What falls off a table ends at `game.south`. `tests/parlor-games.test.ts` holds the rules. The paw that pulls the game away at
the end belongs to the cat that lost.

**The New puzzle animation menu has groups** (owner, 2027-01-01: "tidy this up a bit by grouping things more"): `SHUFFLE_GROUPS` in `src/ui/settings.ts`. One animation cannot be chosen by itself any more;
a saved one becomes its group. A new animation goes into a group (a test sees to it). Random is as it was.
**Clean sweep is gone** (owner, 2027-01-02: "We are trying to reduce the number of categories"). The leaf gust (#5, #7 to #9) plays with Fall only, in turn with the rake and the geese, and its petals (#6) with Hanami in
Spring: `WINDS` and `withWind` in `src/ui/variants.ts`. Neither is in the everyday Random any more. The cats on robot vacuums are in Cats, and so is the robot arm (it has a cat paw badge; owner, 2027-01-02: "Cats is good for the
robot arm"). A saved Clean sweep becomes Cats. The numbers of the tour are as they were.

**The Maine Coon is in 5% of the animations, however many cats they have** (owner, 2027-01-01: "The chance of the Maine Coon appearing in any animation is only 5%"; by its share of the
cats it was in most crowds). `castAnimation` in `src/ui/pets.ts` rolls once as an animation begins, and `catCoat` then gives it the place of one cat, or of none. So a scene draws its cats
with `catCoat` and a number, never from `CAT_FACES`; one that shows a cat twice at once (a kitten like its mother, a player and its piece) calls `withoutGreat` first. Browser tests set `window.mowzerGreat` to 0 or 1. Outside the animations (pause, hints) it takes its turn like the others.

**Paws Pause in the animation tour** (owner, 2027-01-01): the third row of the bar in Developer View picks what the pause cat does (`PAUSE_NAMES`, or all in turn) and which cat does it (`CAT_NAMES`).
`previewPause` in `app.ts` opens the pause beside the page (`show`, not `showModal`), so that the bar stays in reach. A new thing that the cat does needs a name there.

**The ribbon is batted from the shoulder** (owner, 2027-01-01: the arm "appears attached to the chest as opposed to the shoulder"): `BAT` in `src/ui/ribbon-pose.ts` has the shoulder behind the cheek, at
the front of the body, with the elbow low. What is drawn on a leg belongs in its `pet-leg` group, or it stays behind when the leg swings (the Maine Coon's stripes did).

**Thirty-five cats, in every scene** (owner, 2027-01-01: common colors and markings, as plain as the average cat; then "push those new approved cats to all of our other animations too"): `CAT_FACES` in `src/ui/pets.ts` has them all, and every scene that picks by number, the helper cats, the arms and the pause take from it. The first nine keep their places, since the dailies name them by number; the others are `LATER_COATS` in `src/ui/more-coats.ts`, in an order where no two alike are neighbors. The calico (5) and the Siamese (6) have their true markings everywhere. A pattern in `src/ui/coat-marks.ts` (calico, tortie, pied, van, points, spotted) takes its colors from the coat and has its shapes for the lying, standing and sitting cat, the one seen from above and the head (`marks` of a `FaceCoat`); `patchedBack` is the back of a head. A new cat is one line in `MORE_COATS`, its name in `LATER_COATS`, an arm in `CAT_COATS` and its id in `HELPER_ARMS`. A drawing of its own in a scene has to use `marks?.tail` and `patched`, not only `mark`, which cats with patches do not have. The parade and the family portrait show nine of them. To see one in the pause: `window.mowzerPause = { coat: 15, act: 'ribbon', wait: 400 }` before it opens. **Very short fur, long fur and the Maine Coon** (approved by the owner on 2027-01-01): three coats with `hair: 'sleek'`, seven with `hair: 'long'`, and one with `great`, outlines in `src/ui/hair.ts`. Long fur: soft outlines with few tufts, a small ruff, none on a cat that lies or from behind, and the arm of the short-haired cat of its color. The Maine Coon is 1.22 times as large through its frame (`frameOf`), so what it wears grows with it. No cat without fur. **How often** (owner, 2027-01-01): very short fur under 10%, long fur under 20%, the Maine Coon up to 3% and one at most in a scene, one Mowzer at most in a scene. `CAT_FACES` is a ring of forty places with those shares, so `Math.floor(random() * CAT_FACES.length)` and `paint + index` keep the rule by themselves; several cats picked apart from each other come from `castOf`. **Mowzer is the hero** of a scene that has one, as long as it is a good part: he has it, and the others start at `besideMowzer(count, random)`, which leaves him out of the row. So it is in about sixty wins of the dailies and twenty-five scenes of the seasons. Not his: a fool, a loser, a culprit, somebody who is taken by a saucer, a mother or a child, and days that are about another kind of cat. Scenes where one cat after another goes by overlap for a moment: `leadOf(paint, turn)` has Mowzer first and then others, and other passes add their `turn`, or a cat is there twice. A crowd longer than the ring takes `inLongRow`.

**Crowd and board games, second round** (owner, 2027-01-01): the crowd has all the coats of `CAT_FACES` as they are from behind (`FROM_BEHIND` in `tourney-crowd.ts`); the turkey leg is a drumstick held by its bone. The cats that look on at a board game are the usual sitting cat (`catSitSvg`), never a body of their own. In Pop and Hop the cat whose turn it is presses the dome with its own paw. **Open:** an intro and a farewell of trumpets for the salute, recorded from `music-lab/scenes` (`salute`, `saluteown`), which need the owner's marks before they go in.

**A knight salutes a crowd** (owner, 2027-01-01): `joust:salute` (#428), `planSalute` in `src/ui/joust.ts` and the crowd in `src/ui/tourney-crowd.ts` (cats from behind). Some have brought
a smoked turkey leg or a grilled fish on a stick: in three of four salutes somebody has, **two of each at most** (owner, 2027-01-01; `TREAT_COUNTS`), half of them with a bite or two out of them (`bitten`). In about a
third of the salutes one hits its neighbor with it, who takes it, has a bite and waves it (`squabble`, `playSquabble`; the two sit `REACH` apart, so that it is in both paws as it changes hands). All ten knights have their turn before any comes again. The crowd can be used in other scenes.
Its music is its own (owner, 2027-01-01: "one stanza coming in and another when leaving... basically an intro and a farewell"): `salute-in` closes as the knight halts, `salute-out`
begins as it leaves, and the scene lasts until that is over. The times in `planSalute` follow the two recordings.
The banner unrolls while the knight salutes, and the knight sets off when two thirds of it are down, as the roll gets to its helm (owner, 2027-01-01): `UNROLL_MS`, `unrollBanner`; the banner is hung
by the height of the helm. The banners of the other jousts still drop all at once. The brush of the vacuum is one run of keyframes: a second animation with fill 'both' held it still from the start.
`joust:vacuum-salute` (#436) is the same scene on a robot vacuum (owner, 2027-01-01): it sucks the tiles up, and idles with its brush still while the knight salutes.

**Turkey legs and grilled fish elsewhere** (owner, 2027-01-01: "build all five"): `src/ui/treats.ts` has both, whole or with one bite or two, and the paw of a sitting cat that leans its treat to its mouth (`treatInPaw`, `eatTreat`,
`bitesHeard`). They are in the Midsummer cookout (off the grill and into the paws at the table), at the Midsummer bonfire (two fish on a stick, held to the fire), on Eat Outside Day (on the grill, on two plates, and with two guests), at the
Thanksgiving table (a leg for the cats at both ends, where no dish hides it), and in the crowd that now watches every joust (`crowdUnder` in `joust.ts`; the tourney is too short for the squabble). Not at Obon, Juneteenth or other days
of remembrance or faith.

**A win has no setting** (owner, 2027-01-01: "remove the options... it is always random... plus whatever seasonal theming they have checked"): no Win effect menu, no `winEffect` in the settings, and nothing about it in
Game Information. With "Also play standard music and animations" off only the seasons' own play, and Reduce Motion still stops them all. Older notes below about choosing a win effect no longer hold. Browser tests ask for
one animation or effect with `choosePlay` (`window.mowzerPlay`).

**A cat waits in the window of a finished pack** (owner, 2027-01-01): `src/ui/waiting-cat.ts`. It sits beside the buttons, looks at them one after the other, about, or at us with its head to one side,
and washes its face with the pose of the pause (`WASH`, so a change to that one shows here too). Another cat each time. With motion reduced it only sits.

**Nobody is in a vehicle that is lost** (owner, 2027-01-01: "have the driver jump out of the vehicle just before it's disable and run off screen with his group (unharmed)"): `planBail` and `bailOut` in `src/ui/battle.ts`.
Dogs hop out of tanks and mechs and run home the way their side goes. Cats leave planes and helicopters under a parachute, and drift slowly off the screen without landing, all with one wind: to their own side, or the other way once they have flown past the middle
(owner: "slow down the parachutes and have them drift off screen"); `DRIFT` has the pace, and the scene lasts up to 1.7 s longer for it. A saucer
beams its pilot down (`BEAM_AT`), who runs home.
The craft fall from the speed and the angle they have when hit (`crashPath`; owner: "helicopters go down immediately ... planes should probably go off screen ... the saucers will depend"): a helicopter
like a brick, a plane on along its way and off the screen, a saucer like a thrown disc or like a leaf.
When the cats win with a saucer, it takes a tank up in its light and turns it over one time in five (`FLIP`; slow, and with the saucer all on the screen), the cats lose 8% of battles (`CATS_WIN`), and a crew of two runs (owner: "beam a dog's tank and flip it ... The dog crew runs away"). A new battle scene with something wrecked does the same.

**Whoever a saucer takes calls as the beam starts to pull** (owner, 2027-01-01), not just before it is aboard: `cowLift` and `riderVoiceCues` in `src/ui/scenes.ts`, and the cow toss in `sky-shows.ts`.

**May 4 belongs to May the Fourth** (owner, 2027-01-01: "used for anything in lieu of all the other animations for the day except its specific daily ones. Maybe even go into the Fifth"): `rulingHolidays` in `src/seasons/index.ts`, used by `holidayTurn` in `settings.ts`.
On May 5 it takes turns with Cinco de Mayo. The laughing mice stay away on both days.

**May the Fourth on its days only** (owner, 2026-12-31; May 5 too since 2027-01-01): `holidayOpen`, `openSeasons` and `activeHolidays` in `src/seasons/index.ts`; Developer View shows it all year. A shared board of its pack still
opens, in ordinary colors and with an ordinary win. The notice about it in Credits stays all year. Test: `season.spec.ts`, "May the Fourth shows on May 4 alone".

**The new paintings are in** (owner, 2026-12-31: "all approved"): the sea animals and the whole cast of May the Fourth, with its ships and places, in the inked and weathered way. The dogs have bright white
armor and tennis ball launchers. The old pictures are in `art/first-set`. The cleaner shrimp keeps its clean picture. The sea props (hats, jellies, shells, drums ...),
the seaweed and the corals are painted the same way (owner, 2026-12-31: "all props approved"). **The xenia stays as it is** (owner: "We already worked on it getting to where it is now").
The 28 new faces of the sea cast and the May the Fourth cast ("paint the whole list of expressions") are in: see the next part. The owner approved them ("all faces approved").

**Other faces for the painted animals** (owner, 2026-12-31): `src/ui/moods.ts` has the table: the picture a face lies on, its file (`mood-NAME.webp` in `sprites/sea` or `sprites/fourth`, only the face with
soft edges) and its place. `showMood(root, mood, from, to)` lays it over for a while; in a sea story `who.mood(mood, from, to)`, `who.shutEyes(from, to)` for the quiet days, and `who.fright(from, to)`. All three sea folk
now get a fright, also in the crab waves. A color or a cut of the animal's own picture goes for the face too. Smiles are for a reason only: the crabs stay grumpy by nature. In the tavern and the throne room of May
the Fourth a tennis ball bounces by, and the troopers forget everything over it (`bounceBall`).

**Pride plays one of three jazzy show tunes** (owner, 2026-12-31): the march (#303), whose cats step to the one that plays, the giant flag and the couples (`showTune` in `pride.ts`). The parade (#305, 9 s) has a longer cut of one of the
two mambos, which the owner heard and loved, and the cats on the float bounce to its beat. The brass is now Juneteenth's alone. A band that marches plays only what a band can carry: see `docs/music-to-make.md`.

**Check with several wrong tiles** (owner, 2026-12-31): one wrong tile is as before, with Show me. With more, "Oops! There are several problems here.", all of them flash gently (`is-one-of-many`), and there are
two buttons. **Roll back** (`rollBack` in `app.ts`, `wayBack` in `state.ts`): the paw taps the moves away, last first, to just before the first mistake, whose tiles are then red for 3 s; past 16 moves a few go with each tap.
It is not there when the saved moves do not go back that far. **Fix tiles here** (`fixTiles`, `big-paw.ts`): a large paw smacks the middle of the screen, and the wrong tiles turn over to unknown, as one Undo. A press ends
either at once with all of it done. Hint still puts one wrong mark right at a time.

To see what is live: `version.json` on the site.

**TESTING MODE IS ON** (owner, 2026-12-28, "only for testing, so we will go back to the normal way of operation afterward"): each time the installed game opens, it is as on the
very first time. It works with an empty memory; the saves of the device are not read and not changed. A browser's tab is as ever, and so is
a device with **Developer View on** (owner, 2026-12-31): the switch is kept by the device itself (`developerRemembered`), through updates and new openings, and the first page and the
tutorial do not come by themselves while it is on. When the owner says so, and in any case before the Play
Store: set `FIRST_TIME_AT_EACH_OPENING` in `src/game/first-time.ts` to false (the tests in `tests/first-time.*` then skip themselves).

**The work in hand is the mobile tutorial** (`src/ui/tutorial*.ts`; its rules are further down, under "The words for the hand" and what follows). The owner goes through it page by
page on a phone and sends screenshots; do not get ahead of them. Tutorial changes ship as soon as they are ready; all other work is background and must not hold them up.

**Releases** (owner, 2026-12-27: "why is it taking so long"): commit, then `bash scripts/release.sh`. One run of Playwright plays everything that is needed, each test once;
a style change that only touches rules with `.tutorial-` in their names plays the tutorial's tests alone; the site goes up to the branch `pages-next` while the tests run, and becomes
`gh-pages` when they have passed. A failed test costs a whole new release: before one, run a new or changed test a few times with 5 workers, with no painting model running beside it
(a browser page crashed that way). The timers run four times as fast, so whatever is seen for under 2 s in the game must be looked for in every frame (`page.waitForFunction`), not with
`expect`.

Done on 2026-12-29 (owner):
- **Robot vacuums hum** (owner, 2026-12-30: "add a vacuuming noise like a roomba makes for their mounts"): `src/audio/vacuum.ts` makes the sound, `src/ui/vacuum-motor.ts` lets it follow each vacuum, for the
  knights and for the cats that ride one. It is an `EngineCue`, as the planes' engines are.
- **The bands, players and dancers of the animations play real little pieces** (owner, 2026-12-30: "we want to have the sound match the animations"): 29 tunes in `src/audio/tunes.ts`, picked by the owner,
  each with its beat; the steps follow it (`beatOf`). `docs/music-to-make.md`, "In the queue", says which goes where. A new tune goes in only when the owner has heard it.
  The trumpet call is a recording too (`sounds/fanfare.mp3`), one at a time and never across a tune; what is no herald (elephants, a saxophone, a factory whistle) has `elephant` or `horn`.
- **The pictures in the tips use the buttons of the game** (owner, 2026-12-30: "make sure any tips match the actual game icons and actions"): `Stage.button` puts the game's own classes on
  the stage, and `smack` lets a cat touch it once, as a player would. A changed button in the game thus changes in the tips; a new one there takes the real one too.
  In the bookmark tip the cat smacks the bookmark itself, between **Undo** and **Redo**, and that brings **Set Bookmark**, as in the game (owner, 2026-12-30).
  **What takes two presses in the game takes two smacks in its tip** (owner, 2026-12-31, on Start Over): the cat smacks the bookmark, jumps over to **Start Over** and smacks that, and only then the board clears. So do Set Bookmark and
  Go to Bookmark, and See the mosaic before Replay my moves and Watch the cats solve (`visit`, `bookmarkChoices` and `afterWin` in `tip-scenes.ts`). A new tip follows this.
  In the music tip the cat holds its paw down until a ring is full, the button lights up as in the game, and another title plays (owner, 2026-12-31).
  A smack in a tip has the comic strip star of the game's own smacks (`smackStarSvg`). A cat that thinks about two clues and then smacks **Hint** goes with "Every board is crafted with care…" (`logic`, owner, 2026-12-30).
  A line in `withHints` is added to a tip only while hints are on (owner, 2026-12-30).
- **How to play is now called Game Information** (owner, 2026-12-30). **It was cut short by the owner** (2026-12-30): Hint, Check, Bookmark, Zoom, Choosing a puzzle, High scores, Music and sound, Colors and seasons, Make it comfortable, and Winning say only what is left there now; do not add the details again.
  Starting the same board again, the packs of the holidays, new music with each puzzle and what the cats do after a win are tips instead (`again`, `holidays`, `tracks`, `replay`, `solve`), and so is all of Looking back (`gallery`, `stats`, `about`); Keep your game safe and Install or play offline are folded under More information until the Play Store version changes them.
- **How to Play (Text version)** (owner, 2026-12-30): The goal, Marking tiles and Computer/desktop (folded, last) are on a page of their own (`#rules-dialog`) over Game Information. Its button is right under "How to Play Quick Interactive Tutorial", with the tour under both.
- **Names of places are links** (owner, 2026-12-30: "direct links to take you to that page and area", then "basically anywhere appropriate"), in the look they had: `wayTo` in `app.ts` says where a name leads,
  `writeNamed(…, this.wayTo)` and `linkNames` make the links, in the tips, Game Information, the tour, Your mosaics and Settings. A new page or setting gets a line in `wayTo`. What only does something (Undo, Hint) has no link,
  nor has a name inside a `<label>`, where a touch works the switch. A tip stays open under the page that its link opens; a puzzle that is started there puts the tip away (`leaveTip`). Tests: `links.spec.ts`.
- **The license is CC BY-NC-SA 4.0** for all that is ours: music, artwork, text and code, with "For commercial use, contact us through https://mountainmowzer.com" (owner, 2026-12-30).
  What was handed out before stays under CC BY-SA 4.0 for who has it. The tags in the music files say so too, also on the branches `music-aac` and `music-mp3-seasons`.
- **A release runs beside music on the graphics card** (owner, 2026-12-30), with fewer workers at low priority, and first asks `scripts/heat.mjs` whether the heat guards are up.
- **Tips** (owner, 2026-12-30: "short, simple, and cute... Not annoying"): a small window before the animation of a new puzzle, with one tip and a little animation. The list and how often are in `src/ui/tips.ts`:
  while the testing mode is on (`FIRST_TIME_AT_EACH_OPENING`) before every new puzzle, after that once in every 4 to 8. The first asks whether the colors should follow the seasons, with the two boxes of Settings; the others come
  at random, and none comes back before all have been there, the animations in `src/ui/tip-scenes.ts`. A new tip is a line in `TIPS` with a scene. Settings, Play, turns them off; when every tip has been there twice, the small line at the bottom of a tip becomes a box that does it too, no larger than the line, so that nobody feels asked to (owner, 2027-01-02; `tipsShownEnough`). The X is top left. "Next tip >" at the
  lower left loads another at once, and Close is at the lower right (owner); `window.mowzerTip = 'hint'` brings one at each new puzzle. The tip on Mowzer’s Meditation Music gets a link when both apps are in the Play Store (owner).
- **A custom size takes a level like every other board** (owner, 2026-12-29); the choice of a clue amount is gone, with its maker (tests use `tests/plain-board.ts`). It gets two and a half times as
  long (`customTimeBudgetFor`). After 4 s the card says what is looked for, how long that can take, how many boards were tried and the time; if none is found it offers a size that
  works better (`betterSize` in `taf-levels.ts`: the same shape with half the tiles).
- **Nothing typed, pasted or restored can run as code** (owner, 2026-12-29): `tests/input-fuzz.spec.ts` puts hostile text into every field on the page, the developer PIN too, and into
  links and a backup file. It finds the fields by itself, so a new one is tried without a change to the test. Text in a saved puzzle is cleaned when read (`cleanPuzzleWords`).
- **The words About Mowzer’s Mosaic name no makers of the puzzle** (owner, 2026-12-30), on the About page and at the top of Credits: the credit lines lower in Credits do that, and stay.
- **The buttons of a simple hint shine in turn** (owner, 2026-12-30; `waitForPlayer` in `src/ui/cat-hint.ts`): 5 s after the hint has ended with nothing pressed, the slow shine of the Hint button goes over Close, 5 s later over More..., 5 s later over Show me again, and round again. A press, key or wheel starts the 5 s anew, at Close. Not with motion reduced.
- **No "Play random" button** (owner, 2026-12-30): press and hold on a music button does it. Space and Enter hold as a finger does (`wireMusicButton`).
- **A dog from the side has the legs of the cat** (owner, 2026-12-30; `dogSideSvg` in `pets.ts`): thigh, hock and paws, no line over their tops. `walk` in `season-kit-daily.ts` moves them; an animal that goes anywhere walks.
- **A dog's tail grows out of its body like a cat's** (2026-12-30): `dogSide` and the dogs drawn from the side use `tailRoot`. A dog that faces us has its tail behind it.
- **"Music and sound"** (owner, 2026-12-30; "Sound and music" until then) starts with the bar that says what plays (`#music-now-playing`), directly under the heading.
- **"Change color palette"** (owner, 2026-12-30) is a fold of its own at the top of Color palette and themes, over the lock: the palettes and "Customize color palette" are in it. Random everything! hides it.
- **"Use my pick plus seasonal palettes"** (until 2027-01-02 "Follow seasonal theme colors as well as my chosen palette"; the same name on the first page, in the first tip and in Settings) is the other side of the color lock: one of the two is always checked (`lockedColors`, no setting of its own).
  The player's own palette keeps its turn with the standard music and animations off too.
- **Random everything! goes over both** (owner, 2026-12-29; until then the lock held) and grays them out; a touch on either turns Random everything! off, and both are as they were.
- **The stats page is always in the menu** (owner, 2026-12-29: "no reason to remove"): it has no switch.
- **The order of Settings** (owner, 2026-12-31): Play, Music and sound, Color palette and themes, Extras, Accessibility, (on a computer: Computer,) About and updates. **Back up and restore** is a fold at the end of About and updates.
- **The level name is never cut off beside the timer** (owner, 2026-12-31): on phones there is little space about the timer (`layout.css`), and with an hour on it it is a little smaller (`has-hours`). "Challenging" fits from 312 px.
- **Settings say less** (owner, 2026-12-29): no list of holidays in the rows of the seasons (their boxes show once a season is on), no help under Win effect, New puzzle animation and Clue feedback,
  no opening line under Extras and the palettes. A row of a season has words only when the season could not be downloaded.
- **The kitten that lifts the bar in #426 is always Mowzer** (owner, 2026-12-31), and none of the other cats there is.
- **The arm wrestling (#427) is played with whole painted pictures** (owner, 2026-12-31: "Grumpy's arm is approved, build 427"): each crab with the shrimp in three moments (`wrestle-<crab>-hold`, `-lean`, `-slam`, and
  `wrestle-shrimp-<crab>-…`), cut from paintings of both on one rock (FLUX 3 over a layout of the animal's own limbs), one shared `wrestle-rock`, `sulk-<crab>` for afterward, and `wrestle-shrimp-wins`. `BOUTS` in `any-day-sea.ts` has
  the place of each, in the paintings' pixels from the rock's corner, and `touch`, where claw and pincer hold each other: both strain about that point. Pictures follow each other as on film; no arm is hung on a body anymore.
- **All 366 dailies were looked at once for loose things** (2026-12-29): some 40 wins were put right. No cat's head without a body, unless something in front hides the body; nothing hangs, pours or is carried by itself. Then all of the new-puzzle scenes, the holidays that move too: some 55 were put right. A tool is moved with `held` in `season-kit-daily.ts` (as `track`, but in a paw whose arm goes along to the edge of the page), and a cat on the board is `sitAt`, all of it and not only its head. The 210 new-puzzle scenes of every day and of the seasons were looked at too, and nine put right: there a paw brings, holds and takes away a thing with `pawBox` in `src/ui/season-kit.ts`.
- **An arm that comes in from off the page is always the game's own cat arm, and never a thin one** (owner, 2026-12-31, on January 26): `reach`, `held` and `pawBox` all draw
  `catArmUp` (`cat-arm.ts`), as thick as `armOn(board)` says. Its far end stays off the page. A cat that juggles moves its paws, and each ball lands in one (January 25).
- **What a cat holds is held by a paw, and things that touch do touch** (owner, 2026-12-29, on the dailies of January 4, 12, 14 and 15): strings run to a paw (`catHold` in `pets.ts`), a stream runs from the spout
  into the cup, a stack has no gaps. The other dailies have been gone through for this.
- **The game has title music of its own:** it has the name of the game, Mowzer’s Mosaic and Mowzer’s Mosaic 2, and in the seasons Mowzer’s Mosaic Summer and Mowzer’s Mosaic Summer 2 and so on (owner, 2026-12-29; the ids and file names stay `main-title`, `alternate-title`, `summer-title`...; the notices, the credits and the tags in the files have the new titles; `ours()` in `music.ts`), made on this machine with ACE Music V1 Flash. Who has played before gets the title tracks in place of what they had.
- **How the music plays** (owner's rules, 2026-12-29): the game opens with the title music ready, and nothing plays until the music is on. It stops for a win and for a new puzzle
  animation (`hush` in `music-player.ts`), stays quiet on the win sheet, and fades in with the next puzzle (`fadeIn`): another track at random, which loops until that puzzle ends or
  the player changes it. Press and hold plays another track at random. The pick is among the standard tracks and those of the seasons that are on, but for what the player
  unchecked. A press of the music button always wins over the quiet.
- **The season goes on by the date of the device** (owner, 2026-12-29), as the daily does: `followTheYear` in `src/seasons/index.ts`, at each opening and, in a game left open, with
  the next puzzle. The season of the day gives its place to the next one, with all its holidays; who turned it off gets no other, and seasons the player turned on stay.
- **Music in Settings** (owner, 2026-12-29): the music button, the volume, "Start new music for each puzzle" (`newMusicEach`, on), "Play all available music, including other seasons
  and themes" (`allMusic`, off), and the folded list "Select Tracks" with only what may play now, to uncheck what one does not like. Every track loops until the next puzzle.
  With the music off a new puzzle changes nothing, so the first music a player hears stays the title music. New music should not lean on the clarinet alone: other instruments too (owner). The choice of a track and "When a track ends" are gone.
- **All licensed music is out of the game** (owner, 2026-12-29), the two marches inside animations too. `docs/music-to-make.md` lists every track with where and why it played, what is
  still to make, and the music the game makes itself, which stays and is marked for review. The seasons have no tracks until theirs are made: the title music plays. The rules for
  tracks of a holiday (`holiday`, `also`, `canPlayTrack`) stay for them. What older notes below say about tracks by Shane Ivers, Kevin MacLeod and Patrick de Arteaga is history; never
  touch their branches, older copies of the game play from them. A new track goes in only after the owner has heard it. Next come both titles for Spring, Summer,
  Fall and Winter with instruments of the season; the owner sees the list of instruments before anything is made. A version a fourth lower exists and is **not to ship** for now.
- **The seasons have title music** (owner's marks, 2026-12-29: 4 or 5 of 5 goes in): both titles of all four seasons. `season` on a track in `music.ts`: it plays
  while any holiday of that season is checked, as Spring has no holiday of its own name. No sleigh bells in the winter music, not even real ones: they sound
  forced (owner). WI1-c is stored in the music lab and not to ship.
- **Fifteen tracks from nine ideas of the owner** (heard and marked, 2026-12-29). Spring: Fairies Waking Up, Spring Morning, Morning Dew, Forest Path. Summer: Tropical Beach, Exploring the Ocean, Italian Sunset (2.5 dB quieter, as asked).
  Fall: Sweeping the Path, Autumn Night, A Hint of Spooky, Leaves Falling. Winter: Snowfall by the Fire, Warm Living Room, Country Winter, Holiday Shopping. Names that the owner did not give: Fairies Waking Up, Morning Dew, Tropical Beach, Sweeping the Path,
  A Hint of Spooky, Snowfall by the Fire, Warm Living Room. Summer also has Summer Bells, the title music by a bell choir (4). A second
  set, truly all bells, sounded electronic (2, 2, 2), and the owner dropped the idea on 2026-12-29: no more bell versions, and no training for them.
- **Four more tracks** (owner, 2026-12-29): Fireside Nap and Window Seat belong to Winter, Lazy Afternoon to Summer, and Quiet Paws is a standard track, on low piano only.
  Its other three versions are pulled from the game. **Music never goes to the app before the owner has had a preview listen** (rule in `AGENTS.md`).
- **Snailcat Garden** (owner, 2026-12-29: 5 of 5) is in Spring: harp and alto flute, from the ice castle takes.
- **Ice Castle** (owner, 2026-12-29: 5 of 5) is in Winter: French horn and piano, with four wind chime runs that are only hinted, 25 dB under the music. Louder ones got 4, 2 and 1: an accent stays in the background.
- **Brass Bounce** (owner, 2026-12-29: 5 of 5) is a standard track: flugelhorn, trumpet and French horns over low brass. The horn trio N18b is stored in the music lab and does not ship.
- **Tracks with East Asian instruments** (owner, 2026-12-29): Cherry Blossom Walk (Spring), Lotus Pond (Summer) and Mid-Autumn Moon (Fall) got 5 of 5, once their trills and loud places were brought down (`soften.py` in the music lab); **Seoul Snow** (Winter, daegeum and gayageum, 4 of 5) and **The Little Teahouse** (standard, bamboo flute and pipa, 5 of 5; name ours) are played from tunes we wrote in the five notes of each style (`east_scores.py`): left to itself the model writes Western chords under the instruments. All but the first play 2 dB under the other tracks. The Japanese winter tune (N29) got 2, 1 and, quicker, 1: dropped, and no more East Asian tracks for now (owner).
- **Every new track is compared with known tunes** before it goes in (owner, 2026-12-29): `compare_ours.py` in the music lab, against 86,000 popular, folk and classical pieces on this machine. All tracks so far share only common scales and
  broken chords with them, no more than the same tunes played backward do. It lowers the risk; it is no legal clearance, and a song that is not in the collections is not found.
- **Nine more ideas of the owner** are in the music lab (`ideas.json`): fairies in a spring garden, dew, beach with a hint of calypso, slow tango, falling leaves, a party with a hint of spooky, ice crystals,
  snow by the fire, a family gathering. They go in after the owner has heard them.
- **Every track made with Flash gets its score written too** (owner, 2026-12-29), kept beside the recording to refer to later; how is in the README of the music lab.
- **A file that loops starts and ends in a quiet moment just before a note**, for a browser leaves 10 to 50 ms of silence between two rounds.
- **Tabby is what a new player starts with**, and the palettes stand in the order the owner numbered (`THEME_PRESETS`, the one list for the first page and Settings). The game icon has the colors of Tabby.
  Who has played before keeps their own palette.
- Five more things for the pause cat. No cat scratches its head with a hind foot any more: Mechanical Pencil Day (07-05) and Animation Day (10-28) have other jokes instead.

Done on 2026-12-28: the pause with the napping cat and its things (see "A press on the time pauses"), another cat each time everywhere but in the tutorial, and the first page as the
owner wants it. Nothing is half done.

Done on 2026-12-27:
- A press sends the cat away at once and counts; pages go on by themselves one second after they are done; the cat on the board pages waits until the words can have been read;
  "should be" in the texts on what a clue tells, quotes around “unknown” on page 2.
- What clues are and the lesson of the 9 are one page now (page 4): its texts come one under another.
- Pages 9 to 16 solve the rest of the board as the hint would, with a win animation at the end; page 17 asks what to do next; "Play another tutorial puzzle" gives one of the other
  Training Seeds, with the cat's help after five seconds. The tutorial has 17 screens; the player sees 6 pages, for screens 5 to 16 count as one (`samePage`; owner, 2026-12-27).
  In this file and in the tests (`data-page`) a page number is that of the screen.
- **Name the unknown tiles again** (owner, 2026-12-27): in the tutorial, the hints and Game Information, say "the ‘unknown’ tile must be ‘filled’", never "it", "both", "they" or "them" for tiles, though it repeats.
- **Texts leave out the obvious** (owner, 2026-12-27): no "on by default" or "off by default", and nothing a player can see for themselves. Ask the owner before a change of text that is not clear-cut.
- **A number on the board is a "clue" or a "clue number"** (owner, 2026-12-27), never just "the number" or "a 6": "a clue of 6".
- **The 3 × 3 tiles of a clue are its "area"** (owner, 2026-12-27), never its "block": a block is what Shift and the arrow keys select.
- **"Timer", not "time", for the clock of High scores** (owner, 2026-12-31): "Touch the timer", "adds 1 minute to your timer". "Your time" is only what a board took.
- **"Tile", never "square"** (owner, 2026-12-27), in every text a player reads: page, hints, tour, themes, announcements, README. Names in the code may still say square.
- Page 4: only the numbers glow gold and flash, with a slight halo; the one clue in focus on the later pages has the same glow, steady, and the number is the same gold on unknown, filled and clear tiles. No spot or ring behind a clue.
- Pages 4 to 7: the cat does an area in one touch and one unbroken slide, around the outside and into the middle last (`strokesOf`, `planPathPaw`). The player may do it in any way that
  ends right (`any mix of touches, slides and corrections` in `welcome.spec.ts`). Page 8 has one tile left: one touch.
- "Touch" in place of "tap", bursts right by the paw, Exit game exits at once and closes the installed game (the owner saw it on a phone, 2026-12-27), nothing special for phones held sideways, all 56 sea stories drawn.
- An upload sends only what is new (1 to 2 MB in place of 111 MB: `.git/shallow` in `deploy-pages.mjs`), and a connection that drops for a moment is tried again.

**Waiting for the owner:**
1. On the phones: the pace of the hints, the music through the tutorial on an iPhone, the back button on Android, and the fifteen things of the pause cat.
2. Whether the back button should stop at the empty board instead of leaving the puzzle.
3. The word that testing is over (testing mode off, see above). After the phones comes the computer tutorial, made from what is final there (local branch `computer-tutorial`, on hold).

**Settled by the owner on 2026-12-31:** the vacuums, the elephant and the trumpet call sound right; the zoom is right on a phone; the order of Game Information stays until other testers say
something; testing mode stays on; the tip on Mowzer’s Meditation Music stays; no more music for seasons or holidays for now. The Dragon Boat Festival, Obon and Setsubun have
recorded drums (owner: 5 of 5), and sticks, paddles, dancers and ogres keep to their beat (`docs/music-to-make.md`, D1 to D5).

**Background, when nothing above is open:**
- Sea pictures that no scene shows yet, kept for later days (about 130 kB): ball-beach, drum-star, duster-fan, envelope-red, feather-star-perch, hat-bunny, hat-horns, hat-tricorn, heart-urchin, jelly-bone, jelly-pinata, jelly-skull, shell-parcel.
- The image model on this machine paints sea characters well enough, from a rough sketch or an earlier picture as its reference and one or two at a time (the card gets hot). The owner
  has approved a puffer, a turtle, a seahorse and a hermit crab in the style of the crab family. The hermit crab has no shell on purpose, for its scenes give it one, and a face of its own:
  like the grumpy crab's is fine, the same is not. An octopus and a catfish are approved too. **All six are in the game** and were looked at in their 21 scenes;
  the originals are in `shots/sea-new/` (this machine only). In `src/ui/sea-art.ts` the hermit crab has free room over it for its shells, `turtle-body` is the turtle without its near
  flipper, for a scene that paddles it (`turtle-flipper`), and `octo-rock` has the octopus's own eyes. The cowfish, ray and clam are in the weathered style too (2026-12-31); the shrimp keeps its clean picture (owner).

**On hold:** the computer tutorial (local branch `computer-tutorial`, not pushed) until the mobile one is finished; it is then made from the mobile one.

**To look at tutorial pages:** build with `--outDir shots/dist --emptyOutDir`, serve that folder with `vite preview --port 4191 --strictPort`, then `node shots/tut.mjs 375 812` (every burst) or
`node shots/film.mjs` (the paw's motion on the pages of the 9, the 0 and the first 6; look at its page numbers first, there are 17 pages now); `node shots/solve.mjs` has pages 9 to 17 and another puzzle. These scripts are on this machine only; `shots/` is not in git. Stop the preview afterwards.

## Latest on 2026-12-27, night: daily specials, all dates and all moving days (owner: "approved and do it")

- **Every Daily Puzzle gets its own new-puzzle and win animation for what its day is, and the day is named** on a card over the board and on the
  win sheet. Only dailies have them. Design: `docs/superpowers/specs/2026-12-26-daily-specials-design.md`; plan beside it in `plans`.
- **Everything is drawn: all 366 dates and all the days that move.** The names, sentences and stories are in `docs/daily/*.txt`. Nothing is left open.
- **Festivus is a holiday of Winter** (owner, 2026-12-31; `src/seasons/winter-2026/festivus.ts`, `festivus-sea.ts`, `festivus-pack.ts` with eight pictures), with other animations than its daily:
  tour #424 `mind-the-pole`, #425 `warm-up`, #426 `feat-of-strength`, #427 `under-the-sea`. No name, quote or music of any show, and no music track of its own.
- **All stories were read side by side for repeats.** Two were too close to another day and have new ones: the new puzzle of 02-23 and the win of 05-15.
- **The browser test of the shooting stars (`a11y.spec.ts`) now waits for them:** it counted once, too early, and failed now and then. The same for the long hint in `features.spec.ts`.
- **To look at stops of the animation tour:** build, then `node shots/stops.mjs 424 425` (the script is on this machine only, `shots/` is not in git).
- The browser tests quicken every timer under 15 s (`tests/fixtures.ts`): the grumpy crab can last just over 10 s, and with the old limit of 10 s
  one test failed now and then. A key time in `track` must never be earlier than the one before it, or the whole scene does not play.
- **A new day:** write `src/daily/<mm>/<mm-dd>.ts` (a `DayScene`: `reload`, `win`, `show`) from its two stories, then run
  `node scripts/daily-pieces.mjs`: it writes the lists (`season-daily-<mm>.ts`) anew. A new month needs its line in `LOADERS` (`src/daily/load.ts`). Moving days go in `src/daily/moving/`.
  After a change of a list: `node scripts/daily-days.mjs`.
- **The parts box** is `src/daily/season-kit-daily.ts`: `track` moves anything through poses, `Board` has the tiles as pieces, `Page` is the win.
  Drawings and movements are shared, a story never is. One `track` per element. What waits for its turn off to the side is seen on a wide page:
  start it with `o: 0`. Tiles and props are on layer 3, later ones over earlier ones: a `zIndex` below 3 puts a prop behind the tiles. What hides a tile's own square is a `cover(tile, css, html)`. A line that draws itself (`pathLength`) must not also be `non-scaling-stroke`: it breaks on a wide page. A drawing stretched over the page
  (`preserveAspectRatio="none"`) needs more waves or bumps on a wide page than on a phone. `wildFace` draws the wild cats, `wildSide` one that walks. A copy of a tile (`cloneNode`) needs `position: absolute` on its squares. An arm must reach past the page's edge (`reach` takes a length).
- **Before the pictures, run `npx vitest run tests/daily-moments` (three files, under a minute):** it plays every drawn day without a browser on four sizes of board and two
  of page, and names each moment that comes before the one ahead of it (a browser then plays nothing at all). Pictures show one size of board only.
- **A sitting cat that gets arms** (`catSitSvg`) must lose as many front legs: the `front` of its pose, or, for arms that come and go, its groups
  `.pet-paw` (on our right) and `.pet-leg-left` (there only with a pose, `{}` will do). Four limbs, never six.
- **Props put inside a `p.sky()`** lie over everything that comes later, unless that sky has `isolation: isolate` or is itself moved.
- **To look at new days before a release:** build, then `node scripts/daily-shots.mjs 04-16 2028-03-11` (a day that moves needs its year). It serves
  `dist/` itself and puts contact sheets, phone and wide, and every frame in `shots/daily/` (not in git). It ends with an error if a scene does not play.
- **Dailies are dailies and only dailies** (owner, 2027-01-02): their animations play on their own day, for the daily alone, and otherwise only in Developer View. No random choice has them, Random everything! neither; an older daily from a seed gets everyday ones (`specialOfPuzzle`).
- **To look at a day in the game:** Developer View, press the icon, and type a date such as `1/7` in the field of the animation bar. That is the date's own day; with the
  year (`2027-1-13`) it is what that very date has, which is how to see a day that moves.
- Tests: `daily-special.test.ts` (lists, which day, loading) and `daily-scenes.spec.ts` (plays every drawn day; it finds new ones by itself).
- Holi after 2033 and Navratri after 2030 are reckoned, not looked up (`GIVEN` in the script).
- Christmas: its win is Fleas Navipaws, with a new-puzzle scene of its own.

## Earlier on 2026-12-26: three more songs, and new songs come checked (owner: "add the three songs")

- **In Your Arms** (New Year’s), **With Regards** (Memorial Day) and **Crossing the Divide** (Veterans Day), all by Kevin MacLeod: 54 tracks now. La Pompe
  du Trompe stays with New Year’s too. Crossing the Divide is 5 dB louder in the Opus and AAC copies.
- **A new song comes checked, once, for people who already play** (`tracksMet` in settings, `newcomerTrackIds` in `music.ts`). Before, a
  song added to a holiday the game already had stayed unchecked for them. A new track needs nothing more than its line in `MUSIC_TRACKS`.
- **The iPhone blur is settled** (owner, 2026-12-26): at 22 px it is "99% gone and good enough". Leave `--safe-top` as it is.

## Earlier on 2026-12-26: whole cats solve the board, real marches, all holidays in the menus, Fleas Navipaws (owner)

- **Replay my moves is the paw's; Watch the cat solve is for whole cats** (`src/ui/cat-play.ts`, `who`; owner: "we somehow lost the paw on the
  replay of my moves"). One cat on a small board, two on the others (`crewFor`), never more; they leap from square to square, and a square
  changes as one lands on it. On boards of several hundred squares a square may change with no cat on it.
- **The daily has a check mark** in Choose puzzle (`#daily-done`) once today's is solved, with the one on the calendar.
- **Both animation menus have one Seasonal** (owner, 2026-12-29; it takes the place of the list of every holiday's own): it plays the holidays that are
  checked under Color palette and themes, for that menu alone, and turns nothing on or off. With none checked an everyday one plays. A holiday that was
  chosen by name before becomes Seasonal (`normalizeWinEffect`, `normalizeShuffleEffect`).
- **Real marches for the bands:** `tuneCue` in `engine.ts` plays a cut of Waunobe March (Juneteenth: the brass band and the party in the park) or
  of Fife and Drum (Presidents' Day), both already in the game's music. The cats step to its beat (`TUNE_BEATS`), and the background music stands
  still meanwhile (`MusicPlayer.setWaiting`; an iPhone has no volume to turn down). It follows the sound effects switch.
- **Fleas Navipaws!**, a Christmas win (`src/seasons/winter-2026/fleas.ts`; `holiday:fleas-navipaws`, tour #423).

## Earlier on 2026-12-25: the cat plays your game, the clock waits, only the board zooms, and browser tests are quick (owner)

- **The cat plays the finished board** (`src/ui/cat-play.ts`; `startCatPlay` in `app.ts`), from **See the mosaic** on the win sheet: **Replay my
  moves** shows the player's own game with every undo, redo and wrong mark, and **Watch the cat solve** reasons it out clue by clue with the hint
  engine. It draws a second `GameState` (`catBoard`); the finished board itself never changes.
- `GameState.trail` has everything that happened, saved with the board (`trail` in `storage.ts`, 3000 steps at most). Boards saved before this
  have only their undo steps, so their replay leaves out what was undone.
- **The clock stands still** while Settings, any other window or the tour of the game is open (`clockWaits`), and while the game is hidden. Always: the switch **Pause the timer** is gone (owner, 2026-12-27).
- **A pinch anywhere on the game screen zooms the board, never the page** (owner, 2026-12-31; `board-zoom.ts`): two fingers or a trackpad. In windows and the
  menu it does nothing. A page that is zoomed all the same can be pinched back out. For accessibility (WCAG 1.4.4) this is allowed only because words can grow another way:
  keep **Text size** up to 200%, and never block the browser's own zoom (Ctrl and + or the wheel).
- **Developer View:** the bar of the animation tour has a field to type a number or a date in, and two lists: **Number**, all animations, and **Daily**, every daily special by month and then the days that move. From a daily
  special the buttons (one back, one on) and the corner icon go day by day (owner, 2026-12-31).
- **Hint puts a wrong mark right first** (`firstWrongMark`, the same search as Check, also with Mistake help off), before any next step. It counts
  as a hint. "Check your marks" is left only for a board where no mark is wrong and yet no step is found.
- **Browser tests** all start from `tests/fixtures.ts`: no offline copy (tag `@offline` for tests that need it), animations four times as fast (tag
  `@realtime` for tests about timing or something halfway through). Import `test` and `expect` from there, never from Playwright.
  Themes are checked for contrast only; names and roles have their full check once.
  Five at a time (owner, 2026-12-25; `playwright.config.ts`), one queue, never fixed parts: 4 min 33 s for all 379 (5.4 min beside another heavy job), where it was 10 to 20 min.

## Also on 2026-12-25: a driver for the fire engine, and paws on the wheelbarrow (owner)

- Tour #353 (First Responders): a dog and a cat take turns in the driver's seat (`atTheWheel` in `responders.ts`), besides the cat of the crew.
- Tour #368 (Labor Day): the handles came out of the cats' faces. The cat now walks upright behind the wheelbarrow with a paw round each
  handle (`crewSvg` in `labor.ts`). A cat that pushes or carries stands up and holds the thing with `catHold`; the cat on all fours cannot.

- Settings, Play, **Puzzle** shows the player's own size and difficulty, also while a daily or a picture is in play. The button in the top bar
  still names the board in play.

## Also on 2026-12-25: Día de los Tres Reyes and Boxing Day, the last two of the sixteen

- `tres-reyes.ts` and `boxing-day.ts` in `src/seasons/winter-2026/`, eight pictures each; tour #413 to #422: `star-road`, `tres-reyes`, `crackers`,
  `boxing-day`; `tests/winter-days.test.ts`. No music of their own: the standard tracks play.
- Tres Reyes is a holiday of faith: calm, no joke, no greeting in words. The three are cats in crowns, as in the parades; no child, no stable.
- Boxing Day says "Happy Boxing Day!". Its new puzzle is crackers, not cats in boxes: that is Cat Day's (`boxes`).

## Also on 2026-12-25: every win is a bigger show (owner)

- "More pizzaz... on the same level as the new puzzle animations or more", and a little longer. All in `src/ui/win-show.ts`:
  - **Opening** (`OPENING_MS`, before the win sheet opens): the tiles leap and flip in a wave from the last square played. Boards
    of more than 420 squares only light up.
  - **Scene:** each win as it was, and confetti, stars, fireworks, balloons and sparkles have more in them. A season scene stands
    `FINALE_MS` less `FINALE_LEAD` longer.
  - **Finale:** sunburst, jumping cats, two cannons in three salvos, rings, and fireworks where `fire` is set.
- **A new win needs an entry in `WIN_SHOWS`** (shapes, colors, sounds). `calm` is for holidays of faith and for responders: glow
  and slow lights, no bang, no jump. `still` is for Memorial Day and Veterans Day: only light. Sea variants get bubbles, pearls and
  fish by themselves. Which holidays are quiet was Claude's choice; the owner has been told.
- Reduced motion and "no win effect" skip it all, as before.

## Also on 2026-12-25: the blur at the top of the iPhone app (owner's screenshots, iOS 27.3.1)

- **Cause:** from iOS 26, a Home Screen app gets a blur over its top that reaches about 30 px below the clock's bar (WebKit bugs
  301994 and 329103, no switch for it). WebKit leaves it out where it finds a solid box fixed to the top edge, at least 90% wide
  and taller than 10 px. Found by others on devices: <https://github.com/rexdotsh/ios-pwa-top-blur>.
- **Fix:** `.top-strip` is that box, and `--safe-top` (use it, not `env(safe-area-inset-top)`) moves the page down (32 px at first), below
  where the blur ends. Only with the class `ios-app` (`src/ui/ios-app.ts`), upright, on Safari 26 or later.
- **Seen by the owner on their iPhone (2026-12-25):** 32 px, no blur; 12 px, blur back by a decent amount, so the strip alone
  does not keep it away. Now 22 px, half of it given back: good enough (owner, 2026-12-26). It is `--safe-top`
  (`src/styles.css`).
- "Daily" lost the end of its y: the slanted letter leans out of a box that cuts. And no "clues…" any more: that count takes no dots.

## Also on 2026-12-25: the daily is a choice like the others (owner)

- **Leap Day keeps February 29** (2026-12-31): Mardi Gras is on it in 2028, and the card then says "Also Mardi Gras". Every other holiday that moves still goes before the day of its date (`specialOf`).
- Choose puzzle: `#daily-choice` is a radio button in a `.choice-option` card. Picking it grays Size and Difficulty
  (`.is-set-aside`), picking one of those grays the daily, and only **Start puzzle** starts a board. One button is on
  at a time; a press on a gray one picks that side again. The gray is a color and not opacity, so the words keep their
  contrast. The dialog opens on the daily while a daily is in play. The calendar button in the top bar still opens the
  daily by itself.
- **Developer View's code shows as hashes** (owner): a password field with clear text, and `#developer-hashes` over it.
- Browser checks on another port than 4173 need their own copy of `tests/storage-state.json` with that port in it, or
  the welcome screen covers the board and every press times out.

## Also on 2026-12-25: the daily mosaic is always there (owner)

- No switch for it in Settings any more (`dailyEnabled` is gone; an old saved one is ignored), and no text about it in Game Information.

## Earlier on 2026-12-25: no update by itself on iPhones (owner)

- **Cause, seen in Safari's engine:** the service worker holds the version only once all of its 230 files are saved. Closed before that, the next
  open saved the newest version and the one after showed it; a browser with no service worker loaded the newest every time.
- **Fix:** the page notes its version (`src/ui/own-version.ts`); the first script of `index.html` goes to `version-<version>.html` when the site is
  newer and nothing is saved; the worker's first save takes that page (`ownPage` in `sw.js`). `scripts/keep-seasons.mjs` keeps pages, main files
  and season files of the last 40 versions (it was 15, season files only). Only Check for updates lets the version go (`letVersionGo`).
- It holds from the first release that has it: a device without a saved copy gets that one by itself, for the last time. When iOS deletes all the
  data of a site (Safari, not the Home Screen app, after weeks unused), the version goes with it, as the puzzles do.

## Earlier on 2026-12-25: Rosh Hashanah, Eid al-Adha, Navratri and Chuseok

- `rosh-hashanah.ts`, `navratri.ts`, `chuseok.ts` in `src/seasons/fall/`, `eid-al-adha.ts` in `src/seasons/ramadan/` (the row of no season); eight
  pictures each; tour #393 to #412: `sweet-year`, `rosh-hashanah`, `sharing`, `eid-al-adha`, `garba`, `navratri`, `songpyeon`, `chuseok`.
- Rosh Hashanah, Eid al-Adha and Navratri are holidays of faith: calm, no joke, no greeting in words. In Eid al-Adha no animal is led or offered,
  the Kaaba is not drawn, and the moon is ten days old. In Navratri no goddess is drawn. Chuseok says "Happy Chuseok!".
- Two new sounds, made by the game: `shofar` and `shofar-short`. No music of their own: the standard tracks play.

## Earlier on 2026-12-25: the help for mouse and keyboard is folded on touch screens

- Replaced on 2026-12-27 (owner): all that is not for a phone or a touch screen (mouse, trackpad, keys, the Computer settings, installing on a computer) is in one
  `<details id="help-computer">`, "Computer/desktop", the last part of How to Play (Text version), folded everywhere. Add nothing for a computer to the parts above it.

## Earlier on 2026-12-25: April Fools, Passover, Earth Day and Vesak

- All in Spring: `april.ts`, `passover.ts`, `earth-day.ts`, `vesak.ts` in `src/seasons/spring-2027/`; eight pictures each; tour #373 to #392:
  `pranks`, `april`, `parting`, `passover`, `growing`, `earth-day`, `vesak-lights`, `vesak`. No music of their own: the standard tracks play.
- Passover and Vesak are holidays of faith: calm, no joke, no greeting in words (`tests/season-rules.test.ts` has their names). The Buddha is not drawn.
- April Fools has harmless jokes only. Its sea folk wear the hats of other holidays on purpose.

## Earlier on 2026-12-25: Mother’s Day, Father’s Day and Labor Day

- `spring-2027/mothers.ts`, `summer/fathers.ts`, `fall/labor.ts` in `src/seasons/`; eight pictures each; tour #358 to #372: `bouquets`, `mothers`,
  `paper-planes`, `fathers`, `at-work`, `labor`. No music of their own: the standard tracks play.
- The blurbs are for everyone who mothers, fathers or works. Hats and coats of the trades are in `labor.ts`, on the coats of `caps.ts`.

## Earlier on 2026-12-25: Memorial Day, Veterans Day and First Responders Day, the first three of the sixteen

- **Memorial Day** (Spring; `src/seasons/spring-2027/memorial.ts`), **Veterans Day** and **First Responders Day** (Fall;
  `src/seasons/fall/veterans.ts`, `responders.ts`; caps, coats and salutes in `caps.ts`). Eight pictures each.
- Tour #343 to #357: `remembrance`, `memorial`, `yellow-ribbon`, `veterans`, `to-the-rescue`, `responders`.
- **The flag** is `STARS_AND_STRIPES`, `planFlagPole`, `flagTop` and `flagPole` in `src/ui/season-kit.ts`: use these for any flag on a pole.
  It is on a pole in two scenes only. Memorial Day at noon: half-staff until the clock says twelve, then up to the top. Veterans Day at sunrise:
  hoisted from over the caps to the top. `tests/days-of-thanks.test.ts` holds stars, stripes, the places on the pole and that nothing reaches into it.
- No red cross on the ambulance or anywhere in the scenes (it is the protected sign of the Red Cross): a heart with a heartbeat. The lamps
  of the cars come and go once a second, for eyes that cannot bear flashes; keep them slow.
- **No music of their own:** the standard tracks play. A quiet piece for Memorial Day and Veterans Day needs the owner's ear first.

## The sixteen holidays, all built (owner, 2026-12-25)

- **Built:** Memorial Day, Veterans Day, First Responders Day, Mother’s Day, Father’s Day, Labor Day, April Fools, Passover, Earth Day, Vesak, Rosh Hashanah, Eid al-Adha, Navratri, Chuseok, Día de los Tres Reyes, Boxing Day (above). All sixteen and the bigger wins are live since 2026-12-25; `/version.json` on the site says which commit is.

- **Winter:** Boxing Day, Día de los Tres Reyes. **Spring:** Passover, April Fools, Earth Day, Vesak, Mother’s Day, Memorial Day. **Summer:** Father’s Day.
  **Fall:** Labor Day, Rosh Hashanah, Chuseok, Navratri, First Responders Day (October 28), Veterans Day. **No season:** Eid al-Adha.
- **Memorial Day and Veterans Day say "Thank you for your service"** (owner’s words). Respectful: no joke, no party, no "Happy".
  Memorial Day has a second line under it: **"We remember you"** (owner, 2026-12-25).
- **Flags on those days are right** (owner, 2026-12-25), by the U.S. Flag Code (4 U.S.C. 7 and 8). Memorial Day: at half-staff until noon, then
  raised to the top; a flag goes up to the peak for a moment before it is lowered to half-staff, and never starts from half-way. Veterans Day and
  First Responders Day: at the top. The flag of today with fifty stars, the stars at the top by the pole; it never touches the ground, nothing lies on it, no cat
  wears it, and no tile, petal or paper hits it. Small flags on sticks are not half-staffed. A test holds these for each scene with a pole.
- **First Responders Day** thanks fire, police, emergency medical technicians and paramedics, paid and volunteer, in words too.
- Rosh Hashanah, Passover, Eid al-Adha, Vesak, Navratri and Tres Reyes are holidays of faith: never a joke, and no greeting in words. No animal
  is led or offered in Eid al-Adha.
- Offered and not chosen, so not built: Martin Luther King Jr. Day, Purim, Sukkot, Tết, Indigenous Peoples’ Day, Raksha Bandhan, Vaisakhi, Groundhog Day,
  Oktoberfest, Canada Day, Bastille Day.
- New music only after the owner has heard it. Every picture is judged by its shape alone before it goes in: drawn large, without its name, looking at the
  filled shape AND at the empty shape inside it (owner, 2026-12-25: one looked rude). Out for that reason: an upright rounded column in an opening, a rounded head
  on a stem, an oval with a slit, a circle with a dot, two rounds above one, anything like a pair of legs. All packs were gone through this way on 2026-12-25; fifteen pictures were redrawn or replaced.

## Latest on 2026-12-25: three more holidays of no season (owner: "get two or three others in there, so we are not segregating those")

- In the row Non Season-Specific Holidays beside Ramadan and Eid, all in `src/seasons/ramadan/` (id and folder keep that name for saved settings):
  **Galungan** (`galungan.ts`; Bali, every 210 days by the Pawukon calendar, so it goes through all the seasons as Ramadan does), **Friday the 13th**
  (`friday-13.ts`; a lucky day, black cats bring luck; nothing from any film) and **Birthday** (`birthday.ts`; no date asked, no age). Eight pictures each.
- Tour #328 to #342: `penjors`, `galungan`, `luck`, `friday-13`, `presents`, `birthday`. Galungan is a holiday of faith: calm, no joke, no greeting.
- **No music of their own**, as Ramadan: the standard tracks play. A track for any of them needs the owner's word first.
- Who has the row on gets the three new ones checked, as with every new holiday; the colors that show stay the same.
- Every picture was judged by its shape alone, without its name, before it went in (owner: no suggestive pictures in the packs). In the New Year’s pack
  the party popper was redrawn, a city skyline came in place of the party horn, and the firework lost its tail. Do this for every new pack.
- Holidays that could still be added were listed for the owner on 2026-12-25; none is built without a yes.

## Earlier on 2026-12-25: New Year’s, a holiday of Winter (owner: "Start a New Year's set... we missed that somehow")

- `new-year.ts` and `new-year-pack.ts` in `src/seasons/winter-2026/`; id `new-year`, listed after Yule. No year number or date anywhere.
  In CSS and code `is-new-year` and `playNewYearSea` are **Chinese** New Year’s; this one has `is-first-night`, `is-midnight`, `is-ballroom`.
- New puzzle (`party`): #323 party poppers, #324 a line of cats in party hats with party horns. Win (`new-year`): #325 a glittering ball
  of yarn comes down its pole with three, two, one; #326 a ballroom clock strikes twelve and balloons fall (the glasses have milk in
  them); #327 under the sea a great pearl sinks and feather stars open as fireworks. Eight pictures.
- **Music:** La Pompe du Trompe, a standard track, is its own as well (`also`), and since 2026-12-26 In Your Arms
  by Kevin MacLeod, 2:49, a slow big band piece.
- Seen as still moments on a phone and a desktop page, never moving, never heard and never on a real phone.

## State on 2026-12-24, evening: nothing is half done

- Live: `27c8c3b` (read from the live version.json). Later commits on `main` are this handoff only.
- Checked on that build: 1641 unit tests passed; full browser run 327 passed, 18 skipped, none failed (three shards at once with one
  worker each, about 14 minutes; the machine managed that well).
- Released today after the drive was planned: hints on iPhones, Show me beside a wrong mark, dogs and aliens by chance (all below).
- **Nobody has checked yet:** the hint panel on a real iPhone, and the seven scenes with guests in motion.
- **Waits for the owner:** other odds or touch-ups if wanted; the Google Play build (ask again before it has May the Fourth in it).

## Latest on 2026-12-24: dogs and aliens in May the Fourth, by chance (owner)

- The owner: "roll with it, add them into the appropriate animations", then "using the same backgrounds make some percentage based
  alterations as to how they show". Read as chance: seven scenes keep their background, and the dice say who comes along.

| Scene | Who comes along, out of 100 |
|---|---|
| Cat tree walker | beagle and corgi 45, captain and bulldog 30, nobody 25 |
| Manta squadron | the cuttlefish spy 60, nobody 40 |
| Tavern (the octopus always keeps the bar) | sea horse and puffer fish 45, the spy at the bar 30, beagle and corgi off duty 25 |
| Two suns | the spy behind the dune 45, a patrol of four dogs 30, nobody 25 |
| Throne room | captain and bulldog 40, beagle and corgi 25, mantis shrimp and captain 20, nobody 15 |
| Under the sea | puffer fish 45, the spy 35, nobody 20 |
| Urchin moon | the mantis shrimp breaks it 65, the ships alone 35 |

- The odds are in `CASTS` of `src/seasons/spring-2027/fourth-casts.ts`; a test holds each scene to a hundred. For stills and tests set
  `window.mowzerCast` to a cast (`'patrol'`, `'spy'`...) before the scene starts. The tour plays by the same dice:
  #314, #315, #316, #318 and #322 are the wins, #319 and #321 the new-puzzle scenes; replay a number for its other casts.
- Every cast was looked at as still moments on a phone and a desktop page, never moving and never on a real phone. On a phone the
  bulldog, the corgi and the mantis shrimp of the throne room are partly behind the cats in front.
- Open: the owner may want other odds, or touch-ups of the cuttlefish and the octopus.

## Latest on 2026-12-24: Show me beside a wrong mark (owner)

- When Check finds a wrong mark, its message has a **Show me** button: the hint paw taps the clue that the mark breaks (when one clue
  does show it), then the wrong square, which looks wrong until then and is right after it. One square a check, one Undo, no extra minute
  (the check has cost one already), and it can win the board.
- `correctionStep` in `src/game/hint.ts` makes it a hint step of the kind `correction`; `showStep` in `app.ts` plays hints and corrections alike.
- `#check-status` is a box now, with the words in `#check-message` and the button `#check-show-button`.
- Hint on a board with wrong marks still only says "Check your marks": it costs nothing, so it does not give the wrong square away.

## Latest on 2026-12-24: hints without words on iPhones (player's screenshots, iOS 27.3.1, home-screen app)

- The hint panel showed only its buttons on phones with Safari's engine. In a flex column WebKit counts words that scroll as
  no height at all in `max-content`, which is the panel's `max-height`. Up to 560 px the panel is a grid now (`styles.css`). A
  percentage in place of `max-content` is wrong: it counts the toolbar too, so a hint takes more than its half.
- All browser tests ran in Chromium only, so none could see it. New Playwright project `iphone` (WebKit, 393 x 852) runs the
  features tests tagged `@iphone`. Tag any test of a layout that Safari may draw differently.
- Live as `f1c0644`. The full browser tests that the earlier releases of the day skipped ran on it: 323 passed, 18 skipped, none
  failed; 1634 unit tests passed. Not yet seen on a real iPhone.

## Parked on 2026-12-24 about 13:00 (for the Christmas drive; the state at the top is newer)

Released on 2026-12-24: black cat faces, ten recorded cat sounds, clear limbs, painted hats of the sea folk, beans from off the page
(#296), viewing platform (#278), cats that ride on a Songkran elephant (#246), What a Wonderful Day in place of Merry Christmas (it has
sung words), **May the Fourth with all fifteen animations (#308 to #322)**, the pulsing Xenia of Hanami under the sea (#294), and flags that the sea folk hold (#307).
`git log` and version.json say which build is live.

**Fast updates (2026-12-24):** the build writes `files.json` (a fingerprint of each file; plugin `fileList` in `vite.config.ts`) and `public/sw.js`
fetches only files that differ from the saved list. About 2 s in a test with 120 ms per answer; it was all of the nearly 200 files before, twice when
`sw.js` itself had changed. The browser tests for updates and offline play passed with it (28 passed, 1 skipped).

**The full browser tests: DONE on 2026-12-24 with `f1c0644` (see above).** Before that, the owner asked for these releases without them ("release all when done sans
test"). The last full run, before the elephants, May the Fourth and the Xenia, had 318 passed and 4 failed: three checks did not know a track
that is everyday and Christmas's own (`also`), one ran out of time on a busy machine. All four checks were corrected but NOT run again
(`season.spec.ts`, `music.spec.ts`, `features.spec.ts`). The unit tests all passed (1634). #246, #294, #307 and #308 to #322 were seen as still moments
on phone and desktop, never moving and never heard.

**Open, in this order:**

1. **May the Fourth is complete as designed.** Every picture is painted; `kitten-sit`, `paw-banner`, `angler` and `tavern-window` are not in a scene
   (`parked/may4/art/out/report-2.txt` has ideas). `fourth-art.ts`, the table of the pictures, is made by `parked/may4/make-art.py ROOT NAMES`.
   **Dogs and aliens are painted and in seven scenes (2026-12-24, see the top).** Their sources are on the local branch
   `may-the-fourth` in `parked/may4/art/out/` (`sheet-3.png`, `report-3.txt`, `anchors.json`). The final, larger eels of #320 are in
   (from `parked/eels/`; `make-art.py` would bring the OLD ones back, so copy the eels again after it).
   The paws that hold a pointer (#308, #315, #316, #317) were painted backwards and are repainted, released and seen as still moments. Not looked at
   for the same fault: the paws of the band (horn, fiddle, bow).
   Ask the owner again before a Play build has the set in it.
2. **The Xenia (#294)** is Fable's version 3, with the stronger pulse the owner asked for (34 hands; `REACH` in `src/ui/xenia.ts` opens them a
   little wider still). A newer one goes in with `parked/may4/wire-xenia.py ROOT again` (`parked/xenia/REMAINING.md` has the painter's notes).
3. Google Play waits for the owner's word.

**Where the parked work is:** the LOCAL branch `may-the-fourth` (not pushed: it has paths of this machine in it; push it nowhere public). In its folder
`parked/`: `may4/` (art and its sources, briefs, scripts), `xenia/`, and `tools/` (release.sh, release-quick.sh, look.sh, sheet.sh,
limbs.mjs and others; they name the old scratchpad in `S=`, so set that to a new folder first). Take files out of it; do not merge it.

## Latest on 2026-12-22: the very hungry crab eats less (owner)

- Animation 21 (Crab feast, `hungry`) visits four or five tiles, not 8 to 14, at 600 ms a stop (was 460).

## Seasons have no year; Summer, Fall and Chinese New Year (owner approved all of it, music too, 2026-12-23)

- Plan: `docs/superpowers/specs/2026-12-23-summer-fall-design.md`. Order: Chinese New Year, Summer, Fall. **Approved, so build and
  deploy as you go.** Done so far: the names, the season of the day, Ramadan and Eid in a row of its own, Chinese New Year, Summer, Fall, and
  an under-the-sea win for every holiday. All the added holidays below too.
- **Asked for since, the same day:** an **under-the-sea** win for every holiday, that fits it (at first one shared scene in `season-kit.ts`,
  variant `under-the-sea`; Christmas and Yule had theirs already; done, tour #221 to #229 for the older ones, in `winter-sea.ts`,
  `spring-sea.ts` and `ramadan-sea.ts`). And twelve more holidays: **Mardi Gras** and **Cinco de Mayo**,
  "the Thai water festival, the Indian color festival, other holidays like that too from around the world". The others were
  picked here: Nowruz, Dragon Boat Festival, Tanabata, Mid-Autumn Festival, Loy Krathong, Saint Lucia's Day, and, when the owner asked for
  Japanese ones and floating lanterns, Obon (river lanterns) and the Lantern Festival (sky lanterns). Offered, no answer yet: Hanami,
  Setsubun. Each goes in the season
  it is kept in. **Their music is settled (below).** Day of the Dead is called
  **Día de los Muertos**.
- **The wins under the sea are stories now** (owner, 2026-12-27; `src/ui/sea-story.ts`, movement in `src/ui/track.ts`): winter (10, `winter-sea.ts`),
  spring (17, `spring-sea.ts`, `fair-sea.ts`, `calm-sea.ts` and `fourth.ts`), summer (10, `summer-sea.ts` and `night-sea.ts`), fall (13, `harvest-sea.ts` and
  `lamp-sea.ts`) and the holidays of no season (6, `any-day-sea.ts`): all 56 are done, and the old shared scene (`playUnderSea`) is gone.
  `tests/sea-stories.spec.ts` plays them all. To look at one: `node shots/stops.mjs <tour number>` after a build (that script is only on this machine).
- Under the sea stays respectful: no menorah, kinara or ofrenda in the water, and no hats on the sea folk for Hanukkah, Kwanzaa,
  Ramadan, Día de los Muertos and Diwali.
- The ids `winter-2026` and `spring-2027` keep their years: saved settings, folders and offline files go by them.
- `src/seasons/index.ts`: each season has `months`. A first start has the season of the day on (`seasonOfMonth`). `inOrder` lists the
  present season first and Ramadan and Eid last.
- **Every season has its switch from the start; there is no Add button any more** (owner, 2026-12-23). The section is called
  **Seasonal themes** (owner). `ownSeasons` and `addedSeasons` are gone from the settings. Four seconds after the start the service
  worker is asked to keep every season (`keepAllOffline` in `load.ts`, a third of a megabyte in all).
- **Old versions and season files:** the app stays on the version it has until Check for updates, so it can ask for season files that
  a later release replaced. `scripts/keep-seasons.mjs`, run by the deploy, keeps those of the last 40 versions on the site
  (`kept-seasons.json` lists them). When a file is gone all the same, the season's row and the animation tour ask for an update.
- **"The screen locked up"** (TAF, 2026-12-23) was two things. The animation tour could not get past a season it could not fetch; it
  does now, and plays it by itself when it comes late. And New puzzle was deaf while its animation played, 6 to 9 seconds; pressed
  then, it now says that the next puzzle is coming (`setBusy`, `showBusy`, `#busy-dialog`), and the message closes by itself. It
  is `aria-disabled` and not `disabled`, to take that press. An animation that throws no longer locks the board for good
  (`showPuzzle`). Pressing back in the tour 200 times a second, with a processor four times slower, froze nothing.
- **Ramadan and Eid** is `src/seasons/ramadan/`, the folder and the id of the holidays of no season (four of them since 2026-12-25). Who had it checked in Spring
  keeps it (`sanitizeSeasons`).
- **`src/ui/season-kit.ts`** has what holidays share: crossings in lanes, spots, how tiles go, the stage of a win, falling
  things, fireworks, the cat with a hat. The build makes it a file of its own; `public/sw.js` keeps it with every season. Any
  other file that only seasons share would not be kept: check `dist/assets` after a build.
- `tests/scene-stages.ts` has the boards, the pages and the rules every new-puzzle scene is held to (`holdsForTiles`).
- **Chinese New Year** (done): `winter-2026/lion.ts` (new puzzle: `lion-dance`, `firecrackers`; win: `festival`, `red-envelope`),
  tour #168 to #171, Shenyang. No animal of the year, no number and no Chinese writing in it. Customs checked (through a
  search) against <https://www.westernunion.com/blog/en/chinese-new-year-traditions/> and
  <https://www.horniman.ac.uk/story/celebrating-lunar-new-year>.
- **Summer** (done): `src/seasons/summer/`: `beach.ts`, `juneteenth.ts`, `midsummer.ts`, `independence.ts`, `cat-day.ts`, tour #172 to
  #195. Outdoors in Summer plays for it too. Juneteenth: no chains and no scene of slavery, no watermelon (that one is in the
  Summer pack); the star and the red food checked, through a search, against
  <https://news.wttw.com/2025/06/18/guide-what-juneteenth-holiday-and-how-celebrate-it> and
  <https://www.yahoo.com/lifestyle/significance-behind-juneteenth-flag-colors-194250207.html>.
- **Pride** (owner, 2026-12-23: "Add a Pride set... With an Ally flag"; the plan was approved with "Build it"): in Summer, between Dragon Boat and
  Juneteenth. `pride.ts` (new puzzle: `march`, `giant-flag`; win: `parade`, `couples`, `under-the-sea`), `pride-flags.ts` (all nine
  flags, the billowing one and those of seaweed), `pride-pack.ts`; tour #303 to #307. No slogans, no joke at anybody's cost; words on
  the two land wins only. The Ally flag is in the first row of the march, on the float, over the middle cat of `couples` and under the
  sea. Its track is Disco con Tutti (heard and approved by the owner, 2026-12-24). Design: `docs/superpowers/specs/2026-12-23-pride-design.md`.
  A picture that must be wider than its box needs `max-width: none`: the rule in `styles.css` for every picture made the giant flag jump.
- **Pack pictures reviewed for suggestive shapes** (owner, 2026-12-24): all 435 looked at; nine redrawn and approved (Banana bunch, Crescent
  boat, Wooden sandal, Hyacinth, Bowl of dates, House plant, Lotus, Dango skewer, Crossed paddles). Ids are unchanged. Look at every new
  picture for this too: no lone upright rounded shaft, no oval with a slit.
- **The tour shows the screen as it is in play** (owner, 2026-12-28; `setTouring` in `app.ts`): on a finished board, with the top bar hidden or with Hint or Check switched off,
  everything it speaks of is there while it runs, and the screen is as it was afterwards.
  Its order (owner, 2026-12-28): the top bar from left to right, the puzzle board, then what is under it, with a step for the puzzle's details (`#board-info-button`) and one for the timer.
  An X in the corner of its card leaves it, on every step; there is no Skip (owner, 2026-12-28).
  Its second step is the game icon and title, in the owner's words; About got a Credits button for it.
- **The tutorial's tiles and boards have a gray edge** outside the grid's own (owner, 2026-12-28; `--tile-edge` in `theme.ts`): 3 to 1 against the page in every palette, for a clear
  tile was nearly the color of the page. An outline, so it takes no room.
- **Since 2026-12-28 the tutorial has 18 screens and the player sees 7 pages**: what clues are is screen 4, the 9 is screen 5, and every later screen that this file names is one further on.
- **Notes on pages 2 and 3** (owner, 2026-12-28; `tip` in `tutorial.ts`): who does the other half's way twice, a hold for a touch or a touch for a hold, gets a short note until it is done right once.
- **Check marks go up and to the right of the tiles** (owner, 2026-12-28; `besideHand`): a right hand hides what is beside or under the finger. At the right edge of a board they go to the left.
- **Text size of the device** (owner, 2026-12-29): Text size starts at Same as my device (`textSize: 'device'`; a saved 100 from before `textSizeMet` follows the device too). Chrome does it by `<meta name="text-scale">` (planned for 146), so nothing may set the root size in percent or read the device a second way; iPhones and iPads by the size of `-apple-system-body` (`appleTextScale`); at most 200%. A size chosen in the game is in pixels, so that the two never multiply. Tests: `text-size.spec.ts`. Not yet seen on a real phone.
- **Accessibility of the tutorial** (owner, 2026-12-28): borders of tiles and buttons 3 to 1 in every palette (`theme.test.ts`), the words read to screen readers as they come (`tellReader`).
  Page 4 goes on by itself when its texts can have been read (`readingTime`, 180 words a minute): 5.3 seconds for the first, 7.8 for the second (owner, 2026-12-28); Previous and Show me again bring the words back.
  Only the very edge of a tile group or board has the gray edge, never the single tiles (owner, 2026-12-28): the rules do not ask for more.
- **Simple hints look like the tutorial** (owner, 2026-12-28; `src/ui/cat-hint.ts`, `hint-fade.ts`, `cat-strokes.ts`): for one clue and its area (`isSimple`), in the owner's order: the paw tap-taps the clue, which wiggles, glows and has a ring while the paw is there; the paw leaves, the ring goes and all but the area is gray and out of focus; the cat marks the tiles, with no
  "Your Turn". The board does not move and the hint panel stays shut: Show me again, More... and Close lie over Hint, Check and the time; Close is the highlighted button, and New puzzle, Undo, Bookmark, Redo and the zoom buttons are gray and blurred but still work (owner, 2026-12-28). A press outside the area, Escape or any other button ends it; the marks stay.
  **More...** opens the panel in words with its own paw, which the owner likes and which must stay; the marks are off the board meanwhile (`GameState.takeBack`, no trace in Undo or Watch my moves), and Close puts them back. The paw comes 0.7 s after Hint, and the cat 1.6 s after the area stands out (owner, 2026-12-28: 0.9 s was too short). Show me again starts from the beginning, with the paw at the clue (owner, 2026-12-28).
  Overlaps, gap overlaps, what-ifs and wrong marks open the panel at once, with the same fade for all tiles outside the areas of their clues. The fade is one gray copy of the board (`.hint-fade`, inside `#board`) with holes at the hint; `#board .cell` finds the copy's tiles too while it is there. A filter on every tile was far too slow, and sheets with a `backdrop-filter` failed (Chrome leaves it out of one partly scrolled out of view, and Safari's engine showed none).
- **The paw rests on the last tile of a slide** before it moves off (owner, 2026-12-28; `SLIDE_PAW.rest`), and pauses beside the board as before: without the rest the way off looked like part of the slide.
- **Words in every text a player reads** (owner, 2026-12-28): "press" for buttons, "touch" for tiles; a clue "has in its area", never "touches", a tile; "color palette" for colors, "theme" only for
  the seasonal ones; "About this puzzle" for the window that the bottom bar opens and for its step in the tour. `plain-words.test.ts` guards some of these.
- **The Hint button reminds** (owner, 2026-12-29; `src/ui/hint-remind.ts`, `remindPlace` in `app.ts`): on a board left alone, minute by minute: a slow shine; a cat's head from behind the button; the head with a wind-up mouse, which it drops at the foot of the button, where it stays; the mouse races round the button and off the screen; the cat sleeps on the button's top edge; then every minute the shine, and its paws wiggle. Any tap, key or wheel ends it. **No other animations are to be added to it** (owner): those are for Paws Pause. Not over a dialog, a solved board, with motion reduced or New puzzle animation at None. The cat that sleeps beside the board after three minutes (`cat-nap.ts`) comes only when there is no Hint button in view. `window.mowzerRemindMs` shortens the step; `tests/hint-remind.spec.ts`.
- **Mowzer looks like the photos of him** (owner approved the drawing, 2026-12-29): `tabby.own` in `pets.ts` turns on his marks in `tabby-marks.ts` (`mowzerFace`: dark striped cap, pale eye rims, tan nose, white cheeks, a small white smudge on the forehead a little to our right), broken stripes, a dark streak down his back in every pose, which lets the fur show through (`STREAK`; `napBack` when he lies), a darker tail, a silver tag that always hangs straight down (`tabbyTag`; owner, 2026-12-29), white legs (`legs`, `legCoat`) and a white chest (`napBib`). The snail cat is drawn after him too.
- **The brown tabby he was before is the ninth cat** (owner, 2026-12-29): the last of `CAT_FACES`, `brown-tabby` in `cat-arm.ts`, no collar, a red ribbon; in every scene that picks a cat. Pictures of all his old poses are in `docs/cats/brown-tabby/`.
- **Mowzer is a brown tabby** (owner, 2026-12-29; `MOWZER` in `pets.ts`, `mowzer` in `cat-arm.ts`, the same fur in both): the blue collar with the tag is his alone, and none of the other large cats (tutorial, Paws Pause, the sleeping cat) has a collar. Cats in the daily, win and new-puzzle animations keep what they wear, as long as it is not a blue collar with a tag.
- **A press on the time pauses** (owner, 2026-12-28; `openPause` in `app.ts`, `src/ui/pause-cat.ts`): the clock stops, the puzzle fades out, and a cat naps in its place, as large as on page 1 of the tutorial, until the next press anywhere (or Escape, or the back button). All buttons and texts but the time are gray meanwhile. It is half an Easter egg: the only word of it is the line in italics under the Timer step of the screen tour, "Press to activate Paws Pause" (`aside` in `tour.ts`). Add no other text about it. Its poses are checked against real cats: a paw washes its own side of the face. **It does not scratch its head with a hind foot** (owner, 2026-12-29: taken out for good after several tries; do not draw it again). `#pause-dialog` is a modal dialog with no color of its own over the board's frame, so the clock, the keys and the back button do as under any dialog. Every 10 to 20 seconds the cat does one of sixteen things (`PAUSE_ACTS`; since 2026-12-29 also a blep, a flick of the tail, a look left and right, a shake of the head, and a toy mouse that zooms by; the washing of the face is a drawing of its own, `src/ui/pause-poses.ts`, and so is the teasing with a ribbon, `src/ui/ribbon-pose.ts`: the eyes go full on black, and **the pink ribbon belongs only to the brown tabby**, his absolute favorite; the other cats have other colors, wherever a ribbon is drawn), each once before any comes again. With motion reduced it only sleeps. No timer (High scores off), no pause. Tests set `window.mowzerPause = { wait, act }`.
- **The pause cat lies either way** (owner, 2026-12-31): left or right by chance, `is-mirrored` on `.pause-cat` turns the one scene round, with no second drawing. Write each act for the cat that looks to the left, and take distances to the edges from `out()`. The z's are turned back, and so is what is `one-sided` (the white spot on Mowzer's forehead). In the act `about` it gets up, turns round and lies down the other way, and stays so.
- **Another cat each time** (owner, 2026-12-28; `helperCats` in `helper-cat.ts`, `nextHelper` in `app.ts`): each hint, check, replay, nap beside the board and pause has another cat, and all nine come before any comes again. Within one hint it stays the same. Mowzer, the cat of the tutorial, is the eighth of `CAT_FACES`, and so in every scene that picks a cat. The tutorial has only that one, also in the win animations there (`allowOnlyCat`). The sleeping cat (`catAsleepSvg`) has the measure of the same cat standing and sitting: keep it so.
- **The back button of a phone is Undo** during a puzzle, while there is something to undo (owner, 2026-12-28; `syncBack` in `app.ts`): one press, one step. The menu, a hint and the tour close first. With nothing left to undo it leads to the tutorial for who came from it, and else leaves the game as in any app. Only where the browser has `CloseWatcher` (Chrome on Android); an iPhone has no back button. Escape on a computer undoes nothing.
- **First page** (owner, 2026-12-28): before the tutorial, at each opening until the tutorial was finished or left (`hasBegunWelcome`), `#first-dialog` has the music switch and the standard palettes, closer together
  than in Settings so that all are in view. No X, and Escape does nothing: only Next leads on (`wireFirstPage` in `app.ts`). It is no page of the tutorial and is not counted.
  The palette lock is on for a new player (`lockedColors: 'tabby'` in `defaultSettings()`), so the palette picked there stays; who has played before keeps what was saved.
- **First start** (owner, 2026-12-24): the tutorial opens by itself (owner, 2026-12-27; before that Game Information), over a small board at Relaxing (owner, 2026-12-28; New puzzle still makes a Medium one), with
  High scores and Mistake help on, music off (owner, 2026-12-27; no music while the tutorial is open from Game Information: `setWaiting(true, 'tutorial')`; but music turned on on the first page plays on through the tutorial, owner, 2026-12-28: `fromFirstPage`, from the standard pack only and with no season on, since nobody has chosen one yet: `noSeasonsYet`), music at 50 %, sound at 100 %, and the season of the day beside the standard music and animations.
  `defaultSettings()` is only for a first start; `sanitizeSettings()` keeps what a player had. The first board does not turn the colors on.
- **Every board shares a seed** (owner, 2026-12-24): `named-seeds.ts` has `daily#<date>` and `<pack id>#<number>`, so pictures must keep their
  places in a pack: add new ones at the end. Old links still open. A daily of a later day is refused.
- **Lock my color palette** (owner, 2026-12-24): `lockedColors` in the settings holds the id of the colors to keep; `color-rotation.ts`
  has them win over the seasons, not over Random everything! (owner, 2026-12-29). A preset or mix chosen while locked becomes the locked one.
- **Fall** (done): `src/seasons/fall/`: `autumn.ts`, `halloween.ts`, `muertos.ts`, `diwali.ts`, `thanksgiving.ts`, `drawings.ts`, tour #196
  to #220. Halloween and Día de los Muertos stay apart: nothing scary in the second, no cat on the ofrenda (a paw print is in its
  frame), nothing knocked. Diwali: no gods, no Om; nothing touches a lit lamp and no cat walks on a rangoli. Thanksgiving: food and
  a parade, no Pilgrims. Checked, through a search, against
  <https://artsandculture.google.com/story/the-meaning-of-the-altar-uslatinomuseum/_QUBc67lRPvBIQ> (the ofrenda and the paper banners) and
  <https://www.aljazeera.com/news/2023/11/11/diwali-2023-the-festival-of-lights-explained-through-rituals> (who keeps Diwali, lamps, rangoli). Marigolds,
  monarchs and marigold garlands were not in what the search returned: they are from general knowledge.
- **Show me: the paw taps the clues** (TAF's idea, 2026-12-23): `src/ui/hint-paw.ts` plans it (`planHintPaw`) and plays it. It tap-taps the
  clues the hint comes from, leaves, passes over the squares that are filled, leaves, and passes over those that are cleared; each
  square changes as it is tapped. The marks are in the game at once; only their look waits. Any press or key ends it, and there is
  none with reduced motion.
- **A win is on top of everything but the menu bar, until a tap or a key** (TAF, 2026-12-23). The win layer starts under the menu
  bar (`placeUnderBar`, `--win-top`; on screens lower than 500 px it still has the bar's room too) and is over the sheet's
  buttons while it plays (`is-playing`). `stopCelebration` ends it: on `pointerup`, so a scroll ends nothing; the tap still
  reaches the button under it, so nobody presses twice; any key does it too, so the focus is in sight; the first second does
  not count, for the last taps on the board. Checked against WCAG 2.2.2, 2.4.11 and 2.5.2. Every win measures the layer and gets the sheet's
  place from `whenSheetOpens`, in the layer's own coordinates (`onLayer`): never use `getBoundingClientRect` in a win.
- **Spring's added holidays** (done): Mardi Gras, Nowruz, Holi, Songkran, Cinco de Mayo in `src/seasons/spring-2027/` (`mardi-gras.ts`,
  `nowruz.ts`, `holi.ts`, `songkran.ts`, `cinco.ts`), tour #230 to #254, `tests/spring-world.test.ts`. The owner left the choice of music to
  the model ("chose 1 track each and go with it"): DarxieLand and Peppy Pepe, and the one proposed for each of the others. All
  twelve are on the music branches already, and as Opus in the scratchpad (`music/world-new`) until their holiday is built; Peppy Pepe was 6 dB
  louder and Frozen Star 14 dB (since 2026-12-28 every track is at one loudness, and the credits say that instead). A new holiday joins a season only for players who have something of that
  season checked (`sanitizeSeasons`). Checked, through a search, against
  <https://www.history.com/articles/from-king-cake-to-zulu-coconuts-the-history-of-6-mardi-gras-traditions>,
  <https://www.aljazeera.com/news/2025/3/20/nowruz-2025-traditions-haft-sin-and-celebrations-of-the-persian-new-year>,
  <https://www.nationalgeographic.com/culture/article/facts-hindu-holi-festival>,
  <https://www.nationalgeographic.com/culture/article/songkran-new-year-water-fight> and <https://www.history.com/articles/cinco-de-mayo>.
- **The last seven** (done): Summer: Dragon Boat Festival, Tanabata, Obon (`dragon-boat.ts`, `tanabata.ts`, `obon.ts`). Fall: Mid-Autumn
  Festival, Loy Krathong (`mid-autumn.ts`, `krathong.ts`). Winter: Saint Lucia's Day, Lantern Festival (`lucia.ts`, `lantern-festival.ts`).
  Tour #255 to #289, `tests/world.test.ts`. Lights on a river and lanterns in the sky are in `season-kit.ts` (`playRiver`, `lanternSky`,
  `skyLantern`), for Obon, Loy Krathong and the Lantern Festival. Obon has the care of Día de los Muertos: nothing is knocked over and
  the sea folk have nothing on their heads. No Buddha images, no monks, and no writing in another language: wishes and riddles
  are only lines and a question mark. Checked, through a search, against
  <https://festival.si.edu/blog/2014/commemoration-and-competition-celebrating-dragon-boat-festival-in-china/>,
  <https://www.nippon.com/en/features/jg00097/tanabata-star-festival.html>, <https://nippon.com/en/features/jg00098>,
  <https://english.beijing.gov.cn/beijinginfo/culture/beijingfolklore/festivals/202110/t20211018_2514762.html>,
  <https://en.wikipedia.org/wiki/Yi_Peng_festival>, <https://www.nordiskamuseet.se/en/traditions-celebrations/lucia/> and
  <https://festival.si.edu/blog/2014/light-the-lantern-for-lantern-festival/>. From general knowledge, not in what the searches returned: the
  tower of the Bon dance, incense pouches, and the greetings.
- **Hanami and Setsubun** (done; the owner said yes to both and to their tracks, Finding Movement and Mountain Emperor):
  `spring-2027/hanami.ts` and `winter-2026/setsubun.ts`, tour #290 to #299, `tests/japan.test.ts`. The ogres are cats in paper masks and nobody
  is hurt. Checked, through a search, against <https://www.nippon.com/en/features/jg00010/> and <https://nippon.com/en/features/jg00013>.
  **Every holiday asked for is built.**
- **One press of Check for updates is enough** (owner, 2026-12-23). A changed `sw.js` waits with the files of the day it came; the old
  `installUpdate` let it in and reloaded, so with two updates out the first press gave the older one. It now lets the worker in and
  then refreshes the files, and `finishUpdate` goes on by itself when the page came back as something else. Tried with three
  versions on a server of its own: before B, after C.
- **The hint paw is slower and rests on the clue** (owner, 2026-12-23): `REST_MS`, `STEP_MS`, `PAUSE_MS` in `hint-paw.ts`. A hint that finishes the
  board shows all of it first; the win comes half a second later (`winAfterPaw`), with the clock stopped.
- **The first page** (owner, 2026-12-28), all centered: the game icon, "Welcome to Mowzer's Mosaic" large, three lines on music ("Music and sound On / Off", in bold what a hold does now, "(More music options available in settings.)") with the one music button to the right of them all (struck through while off; music starts with Mowzer’s Mosaic), the palettes, all of one height, and last the line on the settings menu. All palettes stay in view at 320 x 568 (four in a row on phones).
- **The clues of the tutorial's boards turn gray and red as in the game** (owner, 2026-12-28; `showClue` in `tutorial-board.ts`, `clueStatus` in `state.ts`), by what is on the screen, so also while the cat marks.
- **A finger that is down as the clue lights up** in another tutorial puzzle is a move of the player (`takeTurn`; owner, 2026-12-28): without it the cat was sent away, the move was not looked at, and the page stood still.
- **The rings of a hint are thinner on small tiles**, and a clue that is a tile to act on too has no ring in the color of its number: it ran into the number (owner, 2026-12-28).
- **The clues of a hint are bigger and bolder** (TAF, 2026-12-23): `.hint-clue` and `.paw-clue` in `styles.css`, with a thin ring in the number's own
  color inside the accent border, because the accent can be close to a filled square's color. No colors are compared.
- **Never put `rotate` on a box that `transform: translate` moves far:** the move is turned too. The Easter eggs flew off the board from
  the day they were made because of it (the owner saw no egg). Turn the drawing inside the box. `season.spec.ts` looks where the
  bunny's egg is.
- **The sea is painted** (owner, 2026-12-23; art by Fable): the Yule log and anemone of #147 (`seaLog` in `yule-wins.ts`: one log, one foot, ten
  arms from three pictures) and the six fish of every sea scene (`FISH` in `reef.ts`, all drawn facing right) are pictures in
  `public/sprites/`, kept offline by `sw.js`. The board's fish tank keeps its drawn fish.
- **The snail cat faces the way it goes** (owner, 2026-12-23): `turnsOf` and `facingAt` in `reef.ts`; whoever rides it turns along.
- **A cat on the Yule log stands on top** (owner, 2026-12-23): `logTop` in `yule-log.ts` is the middle of the log's length, and the cat is drawn over
  the log, so all four feet show. The cats at the cookout (#179) stand behind the table and higher, so the food hides no face.
- **Holidays of faith end without words** (owner, 2026-12-23: who knows it sees it, and nobody else is bothered; Christmas never had any): Hanukkah,
  Kwanzaa, Ramadan, Eid, Easter, Saint Lucia, Diwali, Obon, Loy Krathong, Songkran, Yule, Día de los Muertos, Holi, Nowruz and Setsubun. The
  others keep their greeting. The names of the principles over the kinara went on 2026-12-24. "Gimel: take all!" stays.
- **No ordinary cats under water** (owner, 2026-12-23): the snail cat, a cat-faced fish and their like only. In #195 the snail cat has the box.
  `tests/season-rules.test.ts` holds both rules.
- **The cats of Nowruz leap over the fire** (#235, owner, 2026-12-23): `leapingCat` and `leapsOf` in `nowruz.ts`. They run, duck, fly over it stretched out
  and land; a narrow board has fewer fires.
- **The list of packs fills in** when a season's file arrives while it is open (`openPacks` in `app.ts`); a slow start left the pack out.
- **Non Season-Specific Holidays** (owner, 2026-12-23) is the name of the last section of Seasonal themes; its id is still `ramadan`, and Ramadan and Eid
  was the only holiday in it until Galungan, Friday the 13th and Birthday joined it on 2026-12-25.
- **Colors and seasons** (owner, 2026-12-23; replaces Rotate colors, which is gone): the player's own colors can always be chosen, also with a
  season on. With one on, every checked holiday and the player's choice take turns, one with each new puzzle; with "Also play standard music
  and animations" unchecked only the holidays do. `color-rotation.ts` has the rule; `rotatedTo` is what shows now.
- **Random everything!** (`randomAll`, owner, 2026-12-23), first in Colors and theme: closes the rest of the section and takes colors, animations
  and music from all there is, every season and holiday too. `playedSettings` in `settings.ts` lays it over the player's choices without changing
  them; read `this.playing` in `app.ts` for what plays, `this.settings` for what was chosen. Reduced motion and music on or off stay the player's.
  High Contrast in Accessibility turns it off, and the seasons too.
- **Upright only** (owner, 2026-12-27): the game does not turn with a phone or tablet, and there is no setting for it. The manifest says `portrait`, and `src/ui/upright.ts` locks
  the screen of a copy that is installed already. A web page may not lock the screen in a browser's tab, nor on an iPhone; it still turns there,
  and that is the player's own choice (owner, 2026-12-27): no notice that asks to turn the phone back, and no layouts or tests made for a phone on its side.
- **Quick Interactive Tutorial** (owner, 2026-12-27; `src/ui/tutorial.ts`): full screen, title and X at the top, Previous, Show me again and Next at the bottom, 17 pages. Its button is in the head of Game Information, which does not scroll (owner, 2026-12-27). The X goes to the last page from any other, and from the last to the board (owner, 2026-12-28). **Do not get ahead of the owner**: fill a page only when told what is on it, and go on only when the owner is happy with the one before.
  Page 1 (owner, 2026-12-27; `src/ui/tutorial-welcome.ts`): what the game is, in the owner's words, a cat asleep (since 2026-12-28 always `FIRST_CAT` of `src/ui/first-cat.ts`, a brown tabby with white, asked for by the owner; its paw does the showing on the later tutorial pages, and games keep the helper cat) and one button, "Let's get
  started!". The cat wakes, stretches and leaps off the right side, then page 2 comes; at once with motion reduced. No Previous, Show me again or Next there (`ownButton`).
  Pages 2 and 3 have two parts each (owner, 2026-12-27): one in the upper half, and when that is done the next one in the lower half.
  The upper one stays there to play with, so that the two ways can be compared. The words fade in under the tiles, and "Your Turn" comes in their place.
  Page 2: one tile the size of a Small board's square, in the theme's colors. Upper half: the helper cat's paw taps it filled, clear and unknown and leaves, then "Your Turn".
  Lower half: the same with touch and hold: clear, filled, unknown. A hold is a finger that stays, the right button of a mouse or X.
  Page 3: five tiles in a row. Upper half "touch+slide", lower half "touch-hold... slide"; a part is done after sliding along the whole row once (`SLIDE_TIMES`; TAF, 2027-01-02; before that three times, as on page 2).
  A page with `task` shows Next plain and without its color until the player has done both parts, then in color and bold. The pages come from `tilePage` in
  `src/ui/tutorial-tiles.ts` (a `Part` is one half); the tiles take strokes as the board does (finger, mouse buttons, Space, Enter or X with the arrows).
  **What the owner asked for on these pages** (2026-12-27): a comic burst by the paw says what it does ("touch!", "touch-hold!", "touch+slide!", "touch-hold... slide!") and fades, in the tutorial
  only; under "Your Turn" a line says what to do; the tiles do all that squares do in the game, whatever the page is about, and only what it asks counts; a green check
  flashes for each action done right and a big one for each full set of three, again every time; Next has no color before that.
  **The words for the hand** (owner, 2026-12-27, and in every text a player reads since 2026-12-28): "touch", never "tap"; "touch-hold", never "press and hold". One motion is one word, "touch+slide"; of two motions "touch-hold" comes first, and
  "... slide" is added as the paw begins to slide. The bursts are always close to where the paw first touches, right over it when in doubt, never under the words.
  Pages 4 to 16 (owner, 2026-12-27; `src/ui/tutorial-board.ts`, the steps in `src/ui/tutorial-steps.ts`): the board of the Training Seed `6x6#a9ee10ef6e7292e61f82a788d08a6a`, always in the same place with the
  words under it. Page 4 tells what clues are (`ABOUT_CLUES`, `CluesPage`), in two texts that come one under another, and goes on by itself; the 9 is page 5 (owner, 2026-12-28). With the first, the numbers of all the clues glow gold with a slight halo and flash slowly; never a spot or ring behind a clue, which looks as if clues get circled later (owner, 2026-12-27). With the second, only the 9 glows, and all but its area is gray and out of focus. A press meanwhile brings the next text, and marks nothing.
  All of them are `LESSONS`: the 9, the 0, the corner 4, the last 6 on the edge, then the other 6, in the owner's words; from there `nextStep` works out what the game's hint would show, up to the last tile. The cat does all of the area in one touch and one unbroken slide, around the outside and into the middle last (owner, 2026-12-27; `strokesOf`, `planPathPaw`); it goes back to how it was, and the
  player does it; only the tiles of the area answer, and any way of getting them right counts. A later page has the earlier areas done on its board. The last lesson
  ends with a win animation of the game (`playTutorialWin`: the player's own choice of win, over the dialog; a press ends it), and a second later page 17 comes.
  Page 17 (owner, 2026-12-27; `src/ui/tutorial-end.ts`): the tour (first and in color since 2027-01-02, TAF; it leads back to this page however it ends, `tourFromTutorial` in `app.ts`), another tutorial puzzle, a puzzle, size and difficulty, About, Credits. The last two open over the tutorial.
  "Get started with a puzzle" opens a small Relaxing board with no animation (owner, 2026-12-27) and leaves the saved size and difficulty alone; a partly played board is asked about first, as always.
  **The back button leads from each of these back to page 17** (owner, 2026-12-27). Size and difficulty, About and Credits open over it. The tour and a puzzle leave it (`leaveTutorial` in
  `app.ts`), and the back button, after it has undone the moves, opens page 17 again, also after the tour is over, until the player starts another board. The board in play stays as it is. Browsers without `CloseWatcher` do not do this for the tour and a puzzle.
  **Another tutorial puzzle** (owner, 2026-12-27; `PRACTICE`): one of the other nine boards of `src/ui/tutorial-seeds.ts`, each once before one comes again. All tiles answer. The cat shows
  the next step only when nothing was marked for a while after "Do you see the next move?" (see the pace below), always worked out from the board as it is, and a wrong mark is put right first. Previous takes back the last move there, a touch or a whole slide (owner, 2026-12-27), and goes to page 17 only when nothing is marked; Exit puzzle, in the place of Next, and the back button of a phone go there at once. After the win it goes back to page 17.
  **Nothing goes wildly wrong there** (owner, 2026-12-29): while a clue stands out, the tiles outside its area are locked from the moment they begin to turn gray (`faded`; a stroke that begins on one does nothing). After every mark all tiles are compared with the solution, so also a mark that fits the clues but is in the wrong place counts. What is still wrong 3 seconds after the first wrong mark (`MISTAKE_FOR`) brings
  a comic "Oops!" and the game's own undo block (bookmark and redo gray) in the place of the words; the paw taps Undo until no tile is wrong, both fade, and the step that was there goes on. No press sends the cat away then. The parts that the tile pages and the board pages
  share are in `src/ui/tutorial-kit.ts`.
  **The player need not wait for the cat** (owner, 2026-12-27): a press anywhere on the page while the words or the cat are at it sends them away at once and is the player's
  own first press already (`skip`). Only the half of a page that is done already may be played with without that. **Pages go on by themselves** one second after they are done;
  pages 1 and 17 have buttons of their own. **The pace of the cat on the board pages** (owner, 2026-12-28; `src/ui/tutorial-pace.ts`): at first it comes
  almost at once, with just time to read (240 words a minute), and then a little later with each lesson, up to 3 seconds more. Another tutorial puzzle starts at the pace the first one ends with (owner, 2026-12-28): the clue stands out after 3 seconds at first and 8 at the end, and the cat
  comes 3 to 4.5 seconds after the text is read; who is marking tiles alone always has 5 seconds. A page begins anew each time it opens, also after Previous.
  **The back button of a phone is Previous** (owner, 2026-12-27) and leaves the tutorial only from page 1, to the very first page for who came from it (owner, 2026-12-28; `backToStart`). One `CloseWatcher` does it, a new one after each step back, because pages come without a press and a browser would close several at once; only a browser without one
  (Safari, Firefox) gets an entry in its history for each page. **Exit game exits at once** (owner, 2026-12-27; no page in between), and Android closes the window of an
  installed game only while its history has one entry: never push entries there. A plain link adds one too, so the skip link only moves the focus (`app.ts`), and the name in the top bar opens About as the icon does (owner, 2026-12-27; it used to load the game again, which left the board too tall for the owner's phone). A browser's tab that may not be closed goes to an empty page; on an iPhone's Home Screen
  there is no Exit game, for no app can close itself there. The dialogs have
  `closedby="none"` meanwhile, or Android would close a dialog in place of going back; Escape is handled by the tutorial itself.
  **Show me again** plays only the cat (owner, 2026-12-27): the words are there from the start then, and fade in only when a page is opened. It shows the half that the
  player is at, and when both are done the one and then the other.
  The cat's three slides go left to right, then from the middle to the left and back to the right, then right to left (`SLIDE_WAYS`; owner, 2026-12-27): any way works.
  The word over a row of tiles is there only while all of them are of one kind (owner, 2026-12-27).
  **Mobile first** (owner, 2026-12-27): the words are for touch only, with nothing about a mouse, until the mobile tutorial is finished. A computer then gets a tutorial of
  its own, based on the mobile one. A first draft of it (seven pages, mouse and keyboard) is paused on the local branch `computer-tutorial`; two of its tests need work: they
  look for a button or key that is lit for only 270 ms, and the keyboard test must not run on the phone project. Do not go on with it before the owner says so.
  `docs/training-seeds.md` has ten 6x6 boards for training pages, the owner's "Training Seeds".
- **Settings** (owner, 2026-12-23): Play begins with Puzzle, High scores, Hints, Mistake help and Keep screen on. The next puzzle is always prepared while one is played: that switch is gone too (owner, 2026-12-27). There is no Tap action
  (owner, 2026-12-27): a tap fills and a hold clears. What needs a mouse or keys goes in **Computer**, which shows on a computer only (`COMPUTER_SCREEN`). "Also play
  standard music and animations" is the first line under Seasonal themes; it is grey and checked while no season is on, so nothing moves.
- **The broomstick cat** (#202) leans as its stick does, with four paws on it.
- **Cats that hold things have four limbs** (owner, 2026-12-23; drawn by Fable): `catHold`, `catArm` and the `pose` of `catSitSvg` in `pets.ts` leave out a front
  leg and draw it as an arm with the paw round the thing; `march` in `season-kit.ts` steps the hind paws; `fiddle.ts` has the fiddler. Use these
  for any new cat that holds something. `catBentArm` and `strokeSwings` are for paddles, oars and other tools that move.
- **What is in the sea is the sea's** (owner, 2026-12-23; art by Fable): `src/ui/sea-art.ts` has the painted animals (`public/sprites/sea/`, listed in `sw.js`) and how
  they move; `fall-sea.ts` what Fall, Halloween and Thanksgiving share.
- **Shared season code is always `season-kit-*.js`** (`chunkFileNames` in `vite.config.ts`), because `sw.js` and `keep-seasons.mjs` go by names. From `1c25e09` to
  `bd2d229` a file called `sea-art-*.js` was not kept, so Fall and Summer failed offline. `season.spec.ts` now follows the imports of all saved scripts.
- **Hungry cats with marbles or mice** (#47, #49; owner, 2026-12-23): 15 on the board in place of 28. Each cat gets three (`MARBLES_EACH`) and three get away
  over a corner at the end (`MARBLES_OVER`), so each bite is seen.
  **Cupid's arrows leave from the bow** (owner, 2026-12-24): the cat hangs still at each shot with its bow on the row
  (`alongRows` in `cupid.ts`), and the arrow starts as the small one on the string and grows as it goes.
  **Never animate `visibility`** (owner, 2026-12-24: "when the cats eat the marbles or mice, they do not disappear"): Chrome and Safari
  applied it seconds late, though a paused animation (as in our pictures) looked right. Things go by `transform`, `opacity` or
  `vanishAt` in `scenes.ts`; `variants.test.ts` holds it, and a browser test plays the marbles as they run.
- **Juneteenth is a big public celebration, with cats of every color** (owner, 2026-12-23): `june-fair.ts` has the street market (#179) and the party in the
  park (#300), `june-crowd.ts` the crowd and the Juneteenth flag, which the star over the horizon (#178) has too. The cookout went to Midsummer
  (#301, `cookout.ts`) and has no words. The sea scene is fine as it is. #179 is the only number that changed its scene.
- **#302: a big cat pulls a wagon of kittens** (owner, 2026-12-23; `kitten-wagon` of `rockets`, `kittenWagonSvg` in `independence.ts`). The parade of #187 stays.
- **Four limbs that can be counted** (owner, 2026-12-24): a sitting cat that holds something up takes the pose `BEARING` with `bearing()` or
  `waving()` (`season-kit.ts`): two feet, two arms, no tail. Never an arm up with three paws on the ground (`flag-bearers.test.ts`).
- **Thrown things come from somewhere real:** the beans of #296 start at one place off the page, behind the cat (`beanThrows`).
- **Settled by the owner on 2026-12-23:** under the sea Setsubun keeps the horned cowfish and Obon the moon jellies. The Opus music plays fine on the
  owner's iPhone. Nothing is open for Fable. Google Play still waits for the owner's word.
- **Every sea scene is painted now** (Fable, 2026-12-23): plants, flowers, food and lanterns became animals of the sea; what people made and what IS
  the holiday (dreidels, drums, flags, envelopes, pots of gold) stayed and was painted. 88 pictures, 792 KB on disk, all offline; the ten hats of the sea folk are painted too (`paintedHat`). White plankton stars
  look like snow: only for winter. A yellow by `hue-rotate` from red needs `brightness(1.75)` or it is brown.
- **Save score** (TAF, 2026-12-23): once saved, "Score saved on this device." stands where the name and its button were, just as high, so
  nothing on the sheet or the board moves (`showScoreSaved` in `app.ts`).
- The AAC and MP3 copies of all 13 approved tracks are on their branches already.

## Music is Opus (owner, 2026-12-23: the smaller codec, even if older iPhones cannot play it)

- The app has Opus in MP4 files, `music/<name>-opus.m4a`: 27 MB for 17 tracks, where AAC was 60 MB. MP4 because Apple's player takes
  Opus in it from iOS 17 (<https://developer.apple.com/forums/thread/722399>), and because GitHub Pages serves .m4a as audio.
- Always encode from the original MP3 (branches `music-mp3`, `music-mp3-seasons`), never from the AAC:
  `ffmpeg -i X.mp3 -map 0:a -map_metadata -1 -metadata title=... -metadata artist=... -c:a libopus -b:a 64k -vbr on -ar 48000 -movflags +faststart -f mp4 X-opus.m4a`
- **All tracks are equally loud** (owner, 2026-12-28, who found Mountain Emperor much quieter than Streetlight Serenade): `node scripts/level-music.mjs <folder with the MP3s> [words of a name]` makes the Opus copy from the MP3 at -13 LUFS; they were from -22.5 to -8.2. At the level of Streetlight Serenade (-8.7) the quiet pieces would be squashed; the player is louder instead (`loudnessOf`). When files change, raise `MUSIC_VERSION` in `sw.js`, or devices keep the ones they saved. The AAC and MP3 copies are not levelled.
- **The music button has three steps** (owner, 2027-01-02, from an alpha tester's wish): all on, music off (crossed-out notes), all sound off (crossed-out speaker), all on again (`src/audio/sound-steps.ts`); a few words show under it for a moment. Sound effects that the player turned off with their own switch stay off (`soundMuted` tells the two apart), and until the music was on once the first press starts it (`musicTried`). A hold while no music plays opens **Sound menu** (`#sound-dialog`): two switches and, last, **All sound settings**.
- **Press and hold on the music note** goes to the next song while music is on (owner, 2026-12-28; `wireMusicButton`). When the song has changed the button takes the color of the main buttons and fades back (owner, 2026-12-29; `showSongChanged`). Sound in Settings starts with the same words and button as the first page, in place of a switch (owner, 2026-12-29). Both music buttons are 52 px wide, for a small triangle after the note that says there is more to it than on and off; the first page, the tour and Game Information say it in bold (owner, 2026-12-29).
- **A tail grows out of its body: nothing closes it off at its base** (owner, 2026-12-29, for all cats). `tailRoot` (a tail behind the body) and `tailOnBody` (one that lies on it) in `tabby-marks.ts`; use them for every new cat with a tail.
- **The cat has round shoulders** (`SIT_BODY` in `pets.ts`: every sitting cat) **and a round lower left corner where it lies** (`NAP_BODY` in `quiet-cats.ts`: asleep, and with its ribbon), for the moves that show them (owner, 2026-12-29). The crowd seen from behind has them too (`BODY` in `tourney-crowd.ts`; owner, 2027-01-01).
- A track made for the game is made equally loud from its own WAV, not with `level-music.mjs`, whose limiter does not know that it loops.
- **A new track needs three copies:** Opus in `public/music/`, AAC (160k) on the branch `music-aac`, MP3 on `music-mp3-seasons`.
- **Music format** in Settings is folded at the very end of **Music and sound**, its heading smaller and not bold so that it does not look like a section of its own (owner, 2026-12-29: almost no one will look at it; `musicFormat`: opus, aac, mp3) replaced Use the MP3 music. A device that cannot play Opus goes to AAC,
  and to MP3 when it cannot play that either (`playableFormat`). AAC and MP3 play from GitHub, so not offline.
- The service worker drops the AAC files that older versions saved at an update (`refreshCache` in `sw.js`).

## Seasons: Spring 2027, complete (owner: "start the spring 2027 set", with Presidents' Day in it)

- **Done:** the Add button, and **Ramadan and Eid** (`src/seasons/spring-2027/`: `lanterns.ts`, `moon-wins.ts`, `ramadan-pack.ts`),
  tour #148 to #151. Calm on purpose: nothing is knocked, no mosque, verses, food or fasting jokes in the animations. The
  crescent is the first evening's: lit on its right and from below, seen after sunset, no star in it. How the month begins, the
  greetings and the lanterns were checked against
  <https://www.aljazeera.com/news/2025/2/26/when-is-ramadan-2025-and-how-is-the-moon-sighted> and
  <https://www.aljazeera.com/news//2025/2/28/ramadan-mubarak-2025-hear-greetings-in-different-languages-2> (through a search).
- **Add:** a season with `addOn` in `seasons/index.ts` shows Add until it is downloaded; `settings.addedSeasons` then keeps its
  switch, also while it is off. A failed download says so in the row.
- **Ramadan and Eid has no track**, so with only Ramadan checked the standard music plays (`canPlayTrack`), and "Spring 2027 Music" is hidden.
- **Valentine's Day** (done): `cupid.ts` (new puzzle: `one-cupid`, `two-cupids`), `valentine-wins.ts` (`roses`, `sweethearts`),
  `valentine-pack.ts`, tour #152 to #155, There is Romance (USUAN1100044). That track is far quieter than the rest, so its AAC
  copy is 6 dB louder (`volume=6dB,alimiter=limit=0.89:level=false`), which the credits say. A bouquet could not be told at a
  glance in ten squares: a swan is there instead. `win-stage.ts` opens the scene of every win of this season.
- **Presidents' Day** (done): `crossing.ts` (new puzzle: `long-boat`, `two-boats`), `presidents-wins.ts` (`fife-and-drum`,
  `monument`), `presidents-pack.ts`, `hats.ts` (hats for the sitting cat), `flag.ts` (thirteen stars and stripes), tour #156 to
  #159, Fife and Drum (USUAN1600025) and Americana (USUAN1200092). Hats, not faces: no likeness of anybody.
- **St. Patrick's Day** (done): `gold.ts` (new puzzle: `one-pot`, `two-pots`), `patrick-wins.ts` (`rainbow`, `jig`),
  `patrick-pack.ts`, tour #160 to #163, Galway (USUAN1700016) and Fiddles McGinty (USUAN1400051).
- **Easter** (done): `eggs.ts` (new puzzle: `bunny-hop`, `egg-roll`), `easter-wins.ts` (`hatching`, `parade`), `easter-pack.ts`,
  tour #164 to #167. Its track is The Cutest Bunny, which stays a standard one too (`also` in `music.ts`).
- **Spring 2027 is complete.** The owner approved all its music on 2026-12-23. Tracks came from
  `https://incompetech.com/music/royalty-free/mp3-royaltyfree/<Title>.mp3`.

## Seasons: Winter 2026 (approved by the owner 2026-12-22; all five holidays are in)

- Design: `docs/superpowers/specs/2026-12-22-seasons-design.md`. Plan: `docs/superpowers/plans/2026-12-22-winter-2026-and-kwanzaa.md`.
- `src/seasons/index.ts` (always there): seasons, holidays, colors, which animation and pack is whose. `settings.seasons`
  replaced `holidayTheme`: seasons in the order switched on, each with `on` (last checked = colors shown) and `off`. A
  holiday in neither list is new since, and comes checked.
- `src/seasons/winter-2026/` is a piece of its own, fetched by `src/seasons/load.ts` when the season is on. Nothing in the
  main game may import from it (what both need, like `ui/shards.ts`, stays in `ui/`). It registers its packs, scenes and
  wins. Until it is here: standard animations, or none when those are off.
- Offline: the page tells the service worker (`SEASON`) what to keep, and an update brings the saved season along. Both
  find the files by the name `season-<id>-<hash>`, so keep the module's name. Tests: `season.spec.ts`, `season-load.test.ts`.
- Christmas has March of The Elves and What a Wonderful Day, a Christmas song and since 2026-12-28 no standard track (owner). Merry Christmas, the same
  recording with sung words, went on 2026-12-24 for the words. Its MP3 and AAC stay on their branches for older versions. A holiday is listed only when it has animations, music and pictures.
- **Kwanzaa** (the owner has heard and approved both tracks): `drums.ts` (new puzzle: `pair`, `circle`; win: `drum-circle`),
  `kinara.ts` (win: `seven-candles`), `kwanzaa-pack.ts`, tour #132 to #135. The kinara is never a joke: no cat, nothing
  touches it. Black (Umoja) in the middle and lit first, red on its left, green on its right, taking turns outwards;
  from what officialkwanzaawebsite.org and history.com say (read through a search: the site blocks scripts). No picture of it:
  ten squares have no room for seven candles.
- **Winter itself** (the owner approved Winter Chimes): `snowballs.ts` (new puzzle: `two-forts`, `three-forts`),
  `winter-wins.ts` (`northern-lights`, `skating`), `winter-pack.ts`, tour #136 to #139. It is the first holiday listed, so its
  colors show when the season is switched on. Someone who had the season on keeps their colors: a new holiday comes
  checked, but not on top.
- To look at a scene, do not pin it: `pinShuffle` holds Math.random while the scene is planned, and every snowball then has
  the same target. Hold it for the first two calls only.
- Tracks by others go through `guest()` in `music.ts`; their MP3 copies are on the branch `music-mp3-seasons`.
- New animations: add them to `ADDED_LATER` in `animation-tour.ts`, at the end, so the numbers given out hold.
- **Hanukkah** (the owner approved Lachaim): `dreidels.ts` (new puzzle: `three-tops`, `kittens`; win: `gimel`), `menorah.ts`
  (win: `menorah`), `hanukkah-pack.ts`, tour #140 to #143. The menorah, like the kinara, is never a joke: no cat, nothing
  touches it but its own helper candle, which stands higher, is lit first, lights the eight from our left to our right
  (the newest first) and goes back. Letters: nun, gimel, hey, shin, drawn as strokes, so no font is needed. Checked
  against <https://www.chabad.org/holidays/chanukah/article_cdo/aid/103868/jewish/How-to-Light-the-Menorah.htm>,
  <https://www.myjewishlearning.com/article/hanukkah-candle-lighting-ceremony/>, <https://reformjudaism.org/beliefs-practices/prayers-blessings/hanukkah-blessings>
  and <https://reformjudaism.org/learning/answers-jewish-questions/what-dreidel> (through a search). No picture of it: nine
  lights do not fit in ten squares.
- **Yule** (the owner approved both tracks): `yule-log.ts` (new puzzle: `there-and-back`, `two-logs`), `yule-wins.ts`
  (`sun-returns`; `sea-log`, with the sea cast), `yule-pack.ts`, tour #144 to #147.
- The menus' entry "Winter 2026" (`season`) is not a choice that is kept: it switches the season on and standard ones off.
- The under-the-sea animations stay, and the sea cast may be used in any season and holiday (owner).

## Latest on 2026-12-22: the very hungry crab eats less (owner)

- Animation 21 (Crab feast, `hungry`) visits four or five tiles, not 8 to 14, at 600 ms a stop (was 460).

## Latest on 2026-12-22: nothing kept for old games, and no memory leaks (owner: only we play it so far)

- **Out:** the recipes of benchmarks 1 to 3 (seed letters t c e i p q r s u v w y no longer open), `needed.ts`, the audit in
  `overlaps.ts` (803 lines to 211), the bands of the counting levels (only `isRelaxing` is left), the old difficulty names,
  the conversions of old saves, scores and settings, untimed games, their tests, documents, scripts and data. Sections
  below that name them are history. The tags `difficulty-benchmark-1` to `-4` have it all: never move or delete them.
- **From the Play Store release on, this is over:** players will have saves and seeds, so recipes g h j k never change.
- `daily-frozen.ts` stays locked. The 500 boards of benchmark 4 still rebuild (`tests/difficulty-benchmark.test.ts`).
- **Memory, measured** after forced collections: over a thousand animations, dozens of wins, 60 rounds of every dialog and
  4,000 moves leave the page's elements, listeners, timers, workers and sounds where they were. The heap creeps up only by
  the browser's own compiled code (snapshots compared), slower and slower.

## Latest on 2026-12-22: code review (owner asked: dead code, reuse, inefficiencies)

- **Out:** the old Extreme generator (`extreme-generator.ts`, `isLogicallySolvable`, `methodForLevel`, its tests) and 23
  one-off analysis scripts with their output. Kept in `scripts/audit`: what the benchmark docs and tests use.
- **Shared:** `cluePairs` and `within` live in `typical.ts`; `svgNumberFine` in `math.ts`; `generateTafBoard` returns the puzzle.
- **Faster:** squares are looked up by index (`cellElements`), the sound engine makes its echo just after the first tap.
- **Measured** (375 x 812, processor slowed 4 times): about 13 ms a move on Large, 15 ms at 30 x 30; under 2% busy at rest.
- **Left:** `app.ts` is 6,000 lines. Splitting it is a job of its own, with no gain for players.
- **The order of Game Information** (owner, 2026-12-29): in the head the Tutorial button, How to Play (Text version) with The goal, Marking tiles and Computer/desktop, and the Tour button. Below them, since 2026-12-31, the order that a new player on a phone would want (the owner asked for it; TAF reviews it): Choosing a puzzle, Zoom, "never be forced to guess", Hint, Check, Bookmark, Music and sound, Colors and seasons, Make it comfortable, High scores, Winning, Sharing, and More information last. When something in the game is moved, renamed or gets a new default, its text here changes in the same commit.
- Game Information is checked against the real names by `tests/help-text.test.ts`. Credits has "Made with AI" (owner's words).
- "Happy Holidays!" in About and Credits shows only from Thanksgiving through New Year's Day (`isHolidaySeason` in
  `src/game/dates.ts`, read at each opening); the note and the signature always stay (owner, 2026-12-24).

- Puzzle packs on a phone (up to 700 px): a drop-down (`#pack-select`, seasons as its groups) in place of the row that
  scrolled sideways; wider screens keep the side list, titled "Winter holidays" and "All-year packs" (owner, 2026-12-24).

- Your mosaics keeps the last 24 (default), 50, 100, 500, 1000 or all finished boards (`galleryLimit`, 0 for all; Extras in
  Settings). They live in IndexedDB (`src/game/mosaic-store.ts`), and those of older versions move over at the first use;
  without a database the local store holds the last 100, as before (owner, 2026-12-24).
- **Back up and restore** in Settings: one JSON file with the whole game (`src/game/backup.ts`). A new saved key that belongs
  to the player must be added to `BACKUP_KEYS`. A restore replaces everything and reloads the page. In the Android app
  (Capacitor) a web download does not work: it will need the Filesystem and Share plugins there, and Android's own backup.

## Google Play submission: decided so far (owner, 2026-12-22; nothing built or submitted, wait for their word)

- **Developer View** is left out of the store build and stays on the web version.
- **Links to Mowzer's Instagram and webpage** ("Who is Mowzer?" in About and Credits) stay in the store build as they are.
  Known small risk: MountainMowzer.com has a GoFundMe link, and the Payments policy (answer/9858738) bars leading users to
  other payment methods. If a reviewer objects, take the webpage link out of the store build and keep Instagram.
- **Target audience: 13 and up** (owner, 2027-01-02; younger brings in the Families rules).

## Latest on 2026-12-22: a hint takes at most half of the room (owner's screenshot)

- The hint panel and the board share the room between the two bars (`.hint-panel` in `layout.css`): what the hint needs, at
  most half. Longer words scroll in `#hint-copy`, fading at the bottom while there is more; the buttons stay in sight.
- The board is refitted before the hinted squares are brought into view, and the clues the hint names are brought in too.

## Latest on 2026-12-22: a list of holiday themes, and standard music (owner)

- Settings, Colors and theme: the **Holiday themes** list, and under it, while one is on, **Also play standard music and
  animations** (`standardToo`, checked at first). "Standard" is the word on screen for what is no season's; the everyday
  tracks are headed **Standard Music**. Do not bring back "Random play can choose".
- With both: `HOLIDAY_SHARE` (a third) of new puzzles and wins are a holiday's and the rest the player's own choice
  (None stays None); the music takes both lists, and goes on with a track of the holiday just switched on.
- **Next theme** (owner's picture of it): **Spring 2027** covers Valentine's Day, St. Patrick's Day and Easter together,
  and stands under Holiday 2026 in the list. More than one theme can be selected, and `standardToo` is one box for all
  of them. It gets an Add button that downloads it.
  **Colors with two or more on** (owner, 2026-12-22): those of the theme switched on last, so the list of themes keeps
  the order they were switched on in; `chosenColors` in `color-rotation.ts` is the place.
- **Rotate colors** (`rotateColors`, off at first; owner, 2026-12-22): each new board gets the next colors, in order:
  the holiday theme that is on, every preset, then the player's own mix. With a holiday theme on, the standard ones
  take part only while `standardToo`, so with two themes on and that box cleared, the themes alternate. `rotatedTo` is
  where it has got to; the player's own choice (`theme`) is never overwritten and comes back when it is turned off.
  High Contrast in Accessibility turns it off.
- Game Information has, right above Hint, a note that no board needs a guess (the owner's pick of words).

## Latest on 2026-12-22: loose tiles too small after a win (owner's screenshot)

- The board is smaller while the win sheet (or a hint) is open. New puzzle closed the sheet and measured the board at
  once, before the resize observers had grown it back: every animation after a win was sized and placed for the smaller
  board. `playShuffle` now settles the layout first (`makeWinRoom`, `fitBoard`).
- The animation audit plays them with no win sheet, so it cannot see this. Test: "after a win the animation plays on the
  board as it is drawn" (both screen sizes).
- **Google Play (owner chose):** Developer View is left out of the store build; it stays on the web version.

## Latest on 2026-12-22: pack pictures checked for shapes that look rude (owner)

- The owner looked through all 147. Changed: Toadstool
  (foot), Snow globe (a house, not a tree), Rainbow (low and wide), Thermometer became Icicles, Avocado became
  Hamburger. Judge every new picture by its silhouette alone, small and with no title.
- Weakest: the snow globe (its house is a lump at thumbnail size) and the rainbow (a little like a Wi-Fi sign). The owner
  leaves redraws to the testers: do not redraw any picture until they ask for it.
- `countPackComplete` takes the pack and counts only pictures it still has: a replaced or moved picture left its key.

## Latest on 2026-12-22: every animation measured against the squares (owner asked for a review)

- `scripts/audit/animation-sizes.mjs` plays all 131 through the animation tour at each board size, phone and computer,
  and writes sizes and pictures (2 minutes). Run it after adding or resizing an animation.
- **Small boards are a tenth smaller** than the plain rule (owner: a bit too large): `sceneScale` is 1.5 at 6 columns
  (was 1.67), 1.36 at 7; sizes taken straight from the squares use `smallTrim`.
- Were not scaled, and are now: cat arms (all five), leaves and petals, the crab feast's catfish, the reef's small fish,
  the saucers' flak. Checkers and chess fill the board and stay as they are; the sleigh is screen-wide on a phone on
  purpose; water, weed, coral and smoke are scenery, sized to the board's frame.
- The owner's wife loves the Christmas tree rock with the worms (`worm-rock.ts`): leave it as it is.

## Latest on 2026-12-22: a finished puzzle stays on its win sheet (owner)

- The win sheet opens with `show()`, not `showModal()`: it is part of the finished screen. A tap elsewhere or Escape no
  longer puts it away; only a new board does (`prepareForNewBoard`). The top bar and the menu work beside it, and
  Choose puzzle, the packs and the pack-done question open over it. **See the mosaic** still folds it.
- `keepWinSheet` brings it back after a reload and after a canceled new puzzle. The Enter score button is gone: it was
  only for a sheet that had been closed.
- The name box and Save score are one joined control with one outline (`.score-form-row`).
- Test: "a finished puzzle keeps its win sheet until another puzzle starts" (both screen sizes).

## Latest on 2026-12-22: Developer View (owner)

- Settings, About and updates, under Check for updates: a "Developer View" box that asks for a four-digit code.
  Kept in `mosaic-plus-developer-view-v1`; off again needs no code. All in `src/ui/developer-view.ts`; the owner will add
  more to it: ask `this.developerView.isOn()` in app.ts. The page holds only a scrambled form of the code
  (`DEVELOPER_HASH`; never write the code itself in this repo), but four digits can be tried out: a latch, not a lock.
- So far it moves the animation tour onto the corner icon (About for everyone else) and shows every pack picture with
  its name. Solved counts stay the player's own.
- **Google Play:** keep the row visible. Hiding it behind taps on the version was looked at and dropped: the Deceptive
  Behavior policy says "don't include any hidden, dormant, or undocumented features within your app"
  (support.google.com/googleplay/android-developer/answer/9888077, read 2026-12-22). At submission name it in the
  listing and give reviewers the code in the access instructions, or leave it out of the store build.
- Test: "Developer View asks for its code" (both screen sizes).

## Latest on 2026-12-22: the win sheet in two columns (owner's sketch)

- Every win sheet (regular, daily, pack, finished pack) keeps to one grid, `.win-report` in `index.html` and
  `styles.css`: the times | Play Again; the name box | Save score; (finished pack: Select another pack | Play pack
  again); Choose puzzle | New puzzle. Only the words differ (Play daily again, Next puzzle). With High scores off, the
  board's own line stands beside Play Again.
- "Every clue is met" is gone from the sheet. "Name or handle" is the box's placeholder (and its `aria-label`), so it
  goes once there is a name; a saved name is filled in as before. Choose puzzle now shows on every win.
- Test: "the win sheet keeps its buttons in two columns" (both screen sizes).

## Latest on 2026-12-22: a bigger sleigh on phones (owner: it was tiny)

- On a phone the sleigh team is about as wide as the screen: 394 px (was 219) on a 375 px phone for a new puzzle, 319
  each when two cross, 380 (was 190) in the holiday win. On a computer the new-puzzle one is unchanged (420) and the
  holiday win (tour 125) grows with the screen: 538 at 1280 x 960, 640 at most (was 380; owner, later that day). `NARROW_TEAM`,
  `NARROW_CROSSING_TEAM` and `holidayTeamWidth` in `src/ui/holiday.ts`.
- The new-puzzle flight takes longer on a phone so that it flies no faster (about 5 s, was 3.9): `plan.duration`, no
  longer always `SLEIGH_MS`.

## Latest on 2026-12-22: twelve pictures a pack, and a question after a finished pack

- **Packs:** every pack (Holiday too) has twelve pictures; the two new ones of each are appended so saved progress
  and numbering keep. Tiles show six to a row, three or four on a phone (six broke the names of solved pictures there). New: Oak tree, Cattail; Turtle, Horse; Apple, Avocado; Padlock,
  Television; Hot air balloon, Eiffel Tower; Jersey, Bow and arrow; Metronome, Gramophone; Weather vane, Kite; Moon
  lander, Stars; Coffin, Haunted house; Walking cat, Fishbowl; Mitten, Snow globe. Weakest by the drawers' eye:
  Cattail, Turtle, Horse (reads like a chess knight), Haunted house, Moon lander. Later the same day (owner): Zombie hand went
  into Spooky and Tuning fork into Music (13 each), and Kite moved from Weather to Sports (Sports 13); Weather got Partly cloudy to stay at 12.
  The cap in `tests/packs.test.ts` is 13.
- **Pack done question (owner):** New puzzle on a board from a finished pack (win sheet or bottom bar) opens
  `#pack-done-dialog` (Another pack, Regular puzzle, Choose puzzle, Not now) instead of starting a regular board
  (`askAfterPackDone` in app.ts). Test: "New puzzle after a finished pack asks what to play next".

## Latest on 2026-12-21: cats everywhere (owner approved all twelve ideas)

- **Win sheet and wins:** ornaments cat (one win in four; gentle, playful or wild; may break a ball), the same sheet
  cat on year-round wins (balloons, fireworks, confetti/streamers: `src/ui/sheet-cat.ts`, `cat-visits.ts`), a cat
  in the holiday lights, a paw-print stamp variant (tour stop), a cat head and a changing friendly line on the win
  sheet, and a parade of all seven coats when a pack is finished (`cat-parade.ts`).
- **Quiet places and helpers:** cats on the empty gallery and scores, paw prints while a board is built, a hint paw on
  Show me, a cat face beside the Check message, and an idle nap cat after 3 minutes (`cat-nap.ts`).
- **Pack, sound, themes:** Cats pack (ten 10x16 pictures, last in the list), a soft mew made in the audio engine
  (recordings since 2026-12-24), and the Tabby, Tuxedo, Calico and Siamese colour themes.
- **Test hooks:** `window.mowzerCat` (`pinCat` in `tests/helpers.ts`): true, false, or `{ comes, temper, coat, breaks,
  parade }`. `window.mowzerNapMs` shortens the nap wait. Pinned wins get no cat unless asked.
- **Seen by eye** (desktop screenshots): balloons wild cat, ornaments playful cat, parade, paw-print stamp, nap cat,
  Check face, empty gallery cat. Not seen: the hint paw in motion and the mew (made, never heard by a person).
- **Open:** Cats pack sits last, off-screen in the phone pack row; weakest pictures Cat face, Clockwork mouse, Cat loaf.
  The nap cat needs free room beside the board, so a Large board on a phone rarely gets one.

## Earlier, 2026-12-21: browser tests in 7 to 9 minutes (quicker since 2026-12-25, see the top)

- 3 workers, `fullyParallel`, phone project only for layout files; features tests run at phone size only when tagged
  `@phone`. The old 30 minutes came from running one test at a time.


## Latest on 2026-12-21: difficulty benchmark 4 (owner set it)

- **Rule now:** the same 16 ordinary players (`typical.ts`, unchanged); a board fits when 15 in 16 finish within the
  level's most overlaps **and** at least half need its fewest (`src/game/careful.ts`: `CEILING_SHARE`, `FLOOR_SHARE`,
  `carefulOverlaps`). Same ranges (`CAREFUL_RANGES`). New recipes `glide` g, `hike` h, `jolt` j, `knot` k
  (`makeCarefulBoard`) are what the levels use; every older recipe and seed still opens unchanged. Add the new recipes,
  `CAREFUL_RANGES` and `careful.ts` to the never-change list. Letters still free: l, m, n, o, z.
- **Record:** `docs/difficulty-benchmark-4.md` (all four sizes, CSVs beside it), tag `difficulty-benchmark-4`. Going back
  to benchmark 3 = point `LEVEL_RECIPES` at ease/climb/stride/summit.
- **Cost:** Insane takes about 1.5 times as long to make (desktop: 1.3 s average, 6.3 s slowest at Extra large). Not yet
  timed on a phone; worth doing.
- **Random hints (owner approved, built):** each Hint press picks at random among the simplest hints there are (one-clue
  steps, else touching comparisons, else gap ones, else a what-if), and a different one from those shown since the board
  last changed while there is one. A different hint counts as a new hint (+1 min when timed); the only hint shown again
  is free. `findHintChoices`, `pickHint`, `hintKey` in `hint.ts`; `findNextHint` stays for the audit scripts.
- **Animation scaling per board size (owner approved, all sizes, built):** the new-puzzle scenes sized their characters
  from board width with px limits tuned on Large, so on Small and Medium they looked small against the squares. Now the
  stage carries `scale` = `sceneScale(columns)` = 10 / columns (Large 1, Medium 1.25, Small 1.67 then and 1.5 since 2026-12-22, Extra large 0.83;
  custom held to 0.5-1.8). Every actor size and its px limits are multiplied by it, and actor counts tied to width are
  divided by it (`scaledCount`), with caps so nothing outgrows the board. Large is unchanged exactly. Done in
  sky-scenes (hot-air, sandbags, biplanes, helicopters), scenes (saucers, riders, tanks, mechs, blasts), hippos, crab,
  cat-scenes, cat-toys, holiday sleigh, reef, battle, robot-arm, joust, leaf-gust cat, fish tank. Win effects (no
  squares to match) are not scaled. Guard: `tests/scene-scale.test.ts` (each main actor stays within 0.8-1.25 of its
  Large size per square at all four sizes). Checked by eye at all four sizes on a phone (hot-air, saucer, hippos, roomba).
- **Picture packs finished (owner, 2026-12-21):** every pack has ten 10x16 pictures, drawn one group at a time by Fable
  agents in git worktrees and cherry-picked: Home +5, Travel +5, Sports +3, Music +4, Weather +2; Space and Spooky
  redrawn whole and back in the menu (11 packs with Cats, 12 with Holiday). Weakest pictures by the drawers' own account: Light
  bulb, Bus, Shuttlecock, Harp, Snowflake, Ringed planet, Satellite, Bat. Contact sheets: `node scripts/pack-sheet.mjs`.
- **No Logic score (owner, 2026-12-21):** removed with its setting and `src/game/difficulty.ts`; the win sheet shows
  "Hints: N · Checks: N" under the time (`#win-help`). An old saved `ratingEnabled` is ignored.
- **Standard for new animations:** anything that touches the board is sized with `scaleOf(stage)` (px limits too) and
  counts with `scaledCount`; win effects stay sized to the screen; add the scene to `tests/scene-scale.test.ts`.

## Also on 2026-12-21: cats on the win sheet (branch `cats-group-a`, not yet seen in a browser)

- **The sheet cat is shared** (`src/ui/sheet-cat.ts`: coats, tempers, the perch on the win sheet, pleased and startled
  endings, `playSheetCat`). Ornaments use it as before (same plans for the same dice). It also visits, about one win in
  four: balloons (pats, may pop one), fireworks (ears flat, may bolt), confetti rain and streamers (swats) in
  `cat-visits.ts`; the holiday lights (bats a loose strand, may walk off with it) in `light-cat.ts`. Rubber stamp has a
  fourth variant `paw-print` (`paw-stamp.ts`, tour stop 131). The win sheet has a cat head by the trophy and a line
  that changes (`win-greeting.ts`, shown with effects None too). The last picture of a pack brings a parade of all
  seven coats (`cat-parade.ts`, `playPackParade` in app.ts; not under reduced motion).
- **Hook: `window.mowzerCat`** (read by `readCatPin`/`catPinOf` in sheet-cat.ts, at each win and each tour stop).
  Not set: the usual one in four. `false` or `0`: never. `true` or `1`: at every win that can have one. An object says
  more, and what it leaves out is rolled: `{ comes, temper: 'gentle' | 'playful' | 'wild', coat: 0-6, breaks, parade }`
  (`breaks: true` = pops, bolts, pulls an ornament or the lights down; a gentle cat never does). `parade: true` plays
  the parade at the next win, whatever was won (`{ comes: false, parade: true }` for the parade alone). In tests:
  `pinCat(page, ...)` in `tests/helpers.ts`. `pinWin` alone still means no cat (its held `Math.random` never rolls one).
- **To see one:** set the hook in the console, then win, or step to the effect in the animation tour. Balloons: use
  `big-and-small`; a plain bunch is past before the cat is up when the variant is pinned or in the tour preview
  (no sheet to stand on there, so it plays along the bottom of the screen).

## Earlier on 2026-12-21 (owner)

- **Hint mode tester** (owner's name for it): `scripts/audit/hint-mode-tester.ts` solves boards with `findNextHint` alone
  and grades them against benchmark 3. Results for 200 Thoughtful boards at each size: `docs/hint-mode-tester-thoughtful.md`.
  Thoughtful by hints: Small 91.5%, Medium 87.5%, Large 83%, Extra large 74.5% (worst board 17 overlaps where ordinary
  players need 2). Cause: hints offer the first working overlap, not the best (the parked smarter-hint idea).
  Not committed yet; nothing in `src` changed.
- **Random hints** designed (`docs/superpowers/specs/2026-12-21-random-hints-design.md`), not approved or built: tested,
  they fix the hint's own bad routes but not the unlucky quarter (`hint-random-tester.ts`, MODE=design).
- **Version 4 test** (15 of 16 players within the level, `scripts/audit/v4-levels.ts`, results `docs/version-4-test.md`):
  unlucky runs fall to 1.5% to 4.7% from up to 15%, at no cost in make time, but Challenging gets easier (a third of runs
  play like Thoughtful). **With a floor** (half the players need the level's lowest count, `FLOOR=0.5`): every level is
  more often itself (Challenging 77% to 83% of runs in level, from 63% to 70%; Insane 87% to 90%, from 66% to 75%), unlucky
  runs 0.1% to 7.3%; Insane takes about 1.5 times as long to make (slowest 6.2 s on the desktop). The owner chose it:
  it is now benchmark 4 (above).

- **New puzzle is the highlighted button on every win sheet**, never Play Again (set in `index.html`; `updateWinActions`
  no longer swaps them). Select another pack is secondary too. The win sheet is the only screen with both buttons.
- **The picture reveal is for pack pictures only**: not in Settings, not in the random pool (`RANDOM_WIN_EFFECTS`);
  `WIN_EFFECTS` still holds `reveal` for the pack code, and a saved choice of it becomes Random (`normalizeWinEffect`).
  The animation tour still has its reveal stops, so the tour numbers did not move.

## Earlier on 2026-12-20: pack wins reveal the picture; finished packs (owner)

- **Every pack win plays the picture reveal** (drawing plus its name), whatever win effect is set, three times slower
  (`buildPackCelebration` in `app.ts`). The win sheet waits until the reveal ends (`packRevealWait`, at most 15 s).
  The celebration layer lives in the win sheet, so during the reveal it is moved to `body` with class `is-loose`
  (z-index 45) and put back by `endPackReveal` (also on any new board). Reduced motion: no reveal, sheet at once.
- **Holiday pack**: the slow reveal first, then the holiday win at normal speed, as the sheet opens.
- **Finished pack**: the win sheet shows "Nature pack complete!" (`#win-pack-done`) and adds Select another pack
  (primary), Play pack again (`clearPackProgress`, then puzzle 1) and Choose puzzle, beside Play Again and New puzzle.
  With the notice showing, the buttons take their own line under the words (`:has` rule in `styles.css`).
  The "pack complete." words left `#win-detail`.
- Tests: `solveBoard(page, { waitForSheet: false })` for tests that watch the reveal; pack boards wait 25 s for the sheet.
- No agents file for Claude exists in the repo or in `~/.claude/agents` (looked 2026-12-20).

## Earlier on 2026-12-20: difficulty benchmark 3 (owner set it)

- **Why:** a Large Thoughtful board (`10x16p#ab32d2203e9214028ed0ff78f3a18e`) needed 2 overlaps at the cleverest, but
  ordinary players needed 4-5 and the hint system 11. Benchmark 2 graded by the cleverest solve only.
- **Rule now:** 16 simulated ordinary players per board (`src/game/typical.ts`: every one-clue step, then any working
  overlap, touching first); a board's count is what 3 in 4 finish within. Same ranges as benchmark 2 (`TYPICAL_RANGES`).
  New recipes `ease` u, `climb` v, `stride` w, `summit` y are what the levels use (`LEVEL_RECIPES`); old recipes and seeds
  still open unchanged. Add the new ones, `PLAYERS`, `PLAYER_SHARE` and `typical.ts` to the never-change list.
- **Record:** `docs/difficulty-benchmark-3.md` (all four sizes, CSVs beside it), tag `difficulty-benchmark-3`. Large
  Thoughtful now averages 1.9 overlaps with the hint system. Going back to benchmark 2 = point `LEVEL_RECIPES` at
  near/chain/bridge/span (in the doc).
- Hint system unchanged on purpose (tester's wish); the smarter-hint idea stays parked.


## Earlier on 2026-12-20 (later): puzzle packs, the menu and Share (TAF’s posts)

- **Puzzle packs reimagined** (design `docs/superpowers/specs/2026-12-20-puzzle-packs-design.md`, plan
  `docs/superpowers/plans/2026-12-20-puzzle-packs.md`). 100 new pictures, 10x16, drawn by Fable sub-agents (owner allowed
  sub-agents for the drawing only) from `scratchpad` brief; subject lists per pack keep names unique. Boards hide clues
  as Relaxing does (`pictureBoard` in `packs.ts`, `makeBoardFromPicture` in `mosaic-maker.ts`), fixed per picture.
  The menu shows numbered "?" tiles until a picture is solved; the board tag reads "Nature · 3"; New puzzle reads
  **Next puzzle** and goes to the next unsolved picture (`nextUnsolved`), back to New puzzle once the pack is done; the
  win sheet says "It was a fox." and "Nature pack complete." Names never show before solving (`boardName`).
  Progress key is now `mosaic-plus-pack-progress-v2` (everyone starts at 0). `tests/packs.test.ts` checks every picture
  (10x16, 25-65% filled, counting finishes it, Relaxing); `scripts/pack-sheet.mjs out.png [pack]` draws a contact sheet.
- **Menu** (TAF): Restart this puzzle first, always there, but gray until a board is partly played; pressed while gray, a note with a waiting cat says that nothing is started (owner, 2027-01-02: testers looked for it in vain while it was hidden); Share above Credits; Hide top bar in the
  normal colour with a box after it (`aria-pressed`); Take a tour moved to the top of Game Information (closes that page).
- **Packs in the release** (owner stopped all drawing 2026-12-20): Nature, Animals, Food 10 each; Home 5, Travel 5,
  Sports 7, Music 6, Weather 8 (only finished pictures that pass); Space and Spooky were paused then (since redrawn, see top; old 10x10 files, commented
  out in `packs.ts`). **Holiday** pack (10) shows first only with Holiday 2026 Theming on (`HOLIDAY_PACKS`, `shownPacks`).
  At most two Fable agents at once (owner).
- **Idea, not to do now:** smarter overlap hints (offer the overlap that unlocks the most). The tester wants the hint
  system as it is (owner, 2026-12-20).
- **Share** (TAF): the board’s seed with Copy seed, and "Got a seed from someone?" to paste one and open it. The daily and
  pack pictures have no seed, so they still show the link and say why. Old `?p=` links still open.

## Earlier on 2026-12-20: start here

**First job: the bottom buttons hide after an update** (open bug, below). Nothing else is half done.

`c8d65de` is live (2026-12-20, checked in `/version.json` and on the page): "Daily" over the clue count, New puzzle after the daily
from the settings, the win sheet's highlight, the words "Choose puzzle", "New puzzle" and "Start puzzle", and the old name out of the
Credits. The full browser run (306 passed, 18 skipped) was on the same code just before the Credits sentence changed; on the release
build all unit tests and the screen-fit, accessibility and welcome browser tests ran again. The commits after `c8d65de` only change
this file and are not pushed (they go with the next release). No server was left running.

**OPEN BUG: the bottom buttons hide after an update.** On the owner's phone the bottom bar (Hint, Check, New puzzle, Undo, bookmark,
Redo) goes under Android's navigation buttons after Check for updates reloads the app. Closing and opening the app brings it back.
First reported 2026-12-19; again 2026-12-20, after the update from `14c585b` to `c8d65de`.

- Phone: Samsung Galaxy S23 Ultra, Android 17, Chrome 159.0.8154.58, the app installed on the home screen (it runs as an installed
  web app, not a browser tab).
- **The fix in `ac0f377` failed.** `src/ui/bottom-room.ts` notes the room in use before the update reload and keeps it after, as
  `--safe-bottom` in `styles.css`. `14c585b` already had it, so it was in force for this update. The cause it was built on was only
  inferred, and only simulated in Chrome on the desktop.
- Likely: after the reload the phone reports the same sizes as before (or wrong ones), so the code cannot see the missing room.
  Do not guess again. First get real numbers from the phone before and after an update: `innerHeight`, `visualViewport.height` and
  `offsetTop`, `screen.height`, `env(safe-area-inset-bottom)` as measured, the noted room, `display-mode`, and where the bottom bar
  ends. A small readout the owner can open and screenshot (for example in Settings or About) is one way; the owner checks it on
  the phone, then presses Check for updates and checks it again. Remove the readout once the bug is fixed.
- Then compare with a fresh open (close and reopen), which is the state that works.
- Keep using `--safe-bottom`, never `env(safe-area-inset-bottom)` directly. Any change needs a release and an update on the phone to
  test, so ship the readout on its own first.

**Waiting for the owner:**

1. **Green T clue numbers**: the owner did pick a colour of their own (2026-12-20), but has not said which. The preset uses Auto, and
   their screenshots look like Auto (black on green and clear squares, light on filled ones). Ask for the hex value under Theme,
   Clue numbers, then set `numberMode: 'custom'` and `numberColor` in the preset.
2. **The icon on the owner's home screen**: copies installed before the rename (2026-12-18) may still show the old icon or name. If so,
   ask which phone it is first; removing the app can delete its saves.
3. Google Play approval: there (owner, 2027-01-02). The Android package waits for the end of the alpha (see START HERE).

**The bookmark button** (owner, 2026-12-25): with none set it asks Start Over or Set Bookmark; once set, Start Over, Go to Bookmark or Set New
Bookmark. Start Over is the same reset as Restart this puzzle (marks, undo, clock, hints, bookmark) and asks "Are you sure?" first. Neither plays a new-puzzle
animation: the board fades out and in again, in the same colors (owner, 2026-12-27; `restart` in `app.ts`). Play Again on the win sheet does the same (owner, 2026-12-28). A new board has no
bookmark; the one that earlier versions put on every empty board is read as none.

**Screenshots from an older version:** a normal open keeps the saved version until Check for updates, so the owner may report things
already fixed. Compare the screenshot with the release (the bookmark's size is a quick sign) before changing anything.

**Closed 2026-12-20 (owner, on the phone):** the worm rock is smooth and its sounds fit.

**Closed 2026-12-19:** the owner tried the Insane levels on a phone and the waits seemed fine.

**The animation tour is in Developer View** (owner, 2026-12-22; it was on for everyone until then): the corner icon opens
About for players. `TOUR_ON` and `window.mowzerTour` are gone.

**Worm rock** (2026-12-19, `src/ui/worm-rock.ts`, holiday win `reef-tree`): the coral tree is now a tree-shaped coral rock with 12
Christmas tree worms that duck as the starfish passes and lands, then bloom. It runs 8 s (`REEF_TREE_MS`). `planWormRock` and
`starFlight` are pure and tested. The owner approved it on a phone.

**Green T** (2026-12-19): a theme preset with the owner's own colours, after Meadow in `THEME_PRESETS`.

**New puzzle after the daily** (owner, released 2026-12-20) uses the size and level in the settings, from the
play screen and from the daily's win sheet; it never copies the daily (`paramsForCurrentGame` in `app.ts`). This replaces the
2026-12-19 rule of remembering the board played before. A board with no level that is not a custom size (an older version made
those after the daily) also gives the saved size and level. The owner's screenshots of 2026-12-20 came from versions without these.

**Old name** (owner, released 2026-12-20): the Credits still said "Mosaic Plus" (the name ran over a line end, so
searches missed it). Fixed, and `tests/name.test.ts` now looks for it, also over line ends. The storage keys keep the old name on
purpose. All icon files are the new M and paw, and the live ones are the same files.

**Words** (owner, released 2026-12-20): whatever opens the puzzle menu says "Choose puzzle", also the menu's
title; whatever starts a board says "New puzzle"; only the button inside that menu says "Start puzzle". A test in
`features.spec.ts` holds them.

**Win sheet** (owner, released 2026-12-20): after the daily, New puzzle is the highlighted button and not Play
daily again (`updateWinActions` in `app.ts`); other boards still highlight Play Again. The text "New Game" is "New puzzle" everywhere.

**"Daily" over the clue count** (released 2026-12-20): the daily shows "Daily" where other boards show their
level (`updateLevelTag` in `app.ts`). Picture boards still show nothing there.

**Bookmark size** (2026-12-19): the drawn ribbon, star or flag is as tall as the Undo and Redo buttons. Each picture has its own
`--grow` and `--lift` in `layout.css`; a new picture needs its own, and a test in `features.spec.ts` measures them.

**Worth telling the owner if they ask:** best times set before benchmark 2 stay under the same level names, so old Insane times
were set on easier boards.

**How to work here:**

- Commit, push and deploy only when the owner says so. Small batches: fix and test one item, then ship.
- Release order that worked: commit, `npm run build` (the version label is the commit), all unit tests, all browser tests on that
  build (after any layout change run `fit.spec.ts` first, it takes about two minutes), `git push origin main`, `node scripts/deploy-pages.mjs`, then read `/version.json` until it changes. About 16 minutes. (Old way; now `bash scripts/release.sh`.)
  The deploy script refuses uncommitted changes, so commit a change to this file too. Do not edit `src` while it builds.
- Work natively, no sub-agents unless the owner asks, one heavy job at a time. Port 5173 may be another project's server.
- Never touch `src/game/daily-frozen.ts`, the `music-mp3` branch, or the tags `difficulty-benchmark-1` and `-2`.
- Dead code goes. The old Extreme generator went too (owner, 2026-12-22): it is in git before that day. Old recipes, seed
  letters and `daily-frozen.ts` are not dead: saved boards, shared links and the daily need them.
- If an animation is reported, ask for its tour number, or turn on Describe animations (Settings, Accessibility). Pin it in a test
  with `pinShuffle` or `pinWin`. Start puzzle animates, so a test that measures tiles must wait for `#board` to lose `is-settling`.

## The project

**Renamed 2026-12-18: the game is now Mowzer’s Mosaic** (was Mosaic Plus, a possible trademark clash). GitHub and GitLab repos are
`MowzersMosaic`; the local folder is still `C:\repo\MosiacPlus` until the owner renames it to `C:\repo\MowzersMosaic`. The old GitHub repo URL is now the forwarding repo, and the
Pages address changed to https://ngcfells.github.io/MowzersMosaic/ (the old one, /MosaicPlus/,
forwards there from a small separate public repo, `ngcfells/MosaicPlus`, Pages from `main`: its `sw.js` replaces the worker of copies installed from the
old address, `bcbca22` or older, and moves them on their next open or Check for updates. It must never delete caches: both addresses share one
origin, so also the saves, except that an iPhone home-screen app keeps its own storage. Delete that repo once no old copies are left). Storage keys keep the old `mosaic-plus-…` names on purpose, so saves on the same address survive;
`src/game/daily-frozen.ts` is untouched. Also fixed: the Daily card help text lost contrast on hover.

**Difficulty benchmark 2 (owner, 2026-12-19): `docs/difficulty-benchmark-2.md`.** Levels go by the fewest overlaps a board needs
(touching, gap): Thoughtful 1-2, 0; Challenging 3-4, 0; Extreme 3-6, 1; Insane 3-10, 2. Measure any level change against it; a test
guards it. Tags `difficulty-benchmark-2` and `-1` are the ways back (steps in that file); add new recipes, never edit the old ones.
A level search that runs out of time asks the player to try again and never gives a board of another level (`BoardTookTooLong` in
`premium.ts`, the `too-long` worker reply, `tests/too-long.spec.ts`). The owner found the waits on a phone fine.

Live: https://ngcfells.github.io/MowzersMosaic/ (last deployed 2026-12-20; a deploy
shows in one to five minutes, see `/version.json`). `git push origin main` pushes to GitHub and the GitLab mirror together (origin has
both push URLs).
Deploy: `bun run deploy` from `main` with every change committed and pushed runs the unit tests,
builds the site and force-pushes one commit to `gh-pages`. The repo has no deploy workflow; GitHub's
Pages builder publishes the branch. No Bun on this machine: `npx vitest run`, `npm run build`, then
(Old way; now `bash scripts/release.sh`.) `node scripts/deploy-pages.mjs`. Build AFTER the commit: the version label is stamped at build time, and the script does not build.

Check: `node node_modules/typescript/bin/tsc --noEmit`, `npx vitest run` (about 380, 20 to 90 s; runs in
TZ=America/New_York), `npm run build` then `node node_modules/@playwright/test/cli.js test --reporter=line` (3 workers, fully parallel, 247 run: desktop everything, phone only fit/layout files plus features tests tagged @phone; about 9 min,
plus 18 skipped). Tag a features test `{ tag: '@phone' }` when it checks something phone-sized. The build also typechecks the tests: a type error there leaves
`dist` stale and the browser tests run the old site. The config starts `bun run preview`; with no Bun, start
`npx vite preview --host 127.0.0.1 --port 4173 --strictPort` first and stop it after (two node processes).
A Bash hook rejects heredocs containing an apostrophe: write files with the Write tool.
`npx playwright test -g "a|b"` can run nothing on Windows with no error; call
`node node_modules/@playwright/test/cli.js test` and check the passed count.

## 2026-12-19: difficulty levels moved one step, calmer joust, quieter planes

- **Later the same day the levels moved to benchmark 2** (recipes `near`, `chain`, `bridge`, `span`; letters p, q, r, s; the count is
  in `needed.ts`). The next points tell what came before.
- **Levels: the move was undone the same day** (owner: go forward from the day's starting point). Thoughtful `light`,
  Challenging `steady`, Extreme `heavy`, Insane `gap`, Relaxing the only counting level, as in ebaa964. Measured at 6x10,
  100 boards a level: while moved, Thoughtful took as many looks as Challenging; in the restored levels Insane is easier
  than Extreme (it beats it 22% of the time), which benchmark 2 fixed (74%). The Daily was never touched.
- The maker works by **recipe** (in `overlaps.ts`), and `LEVEL_RECIPES` says which level uses
  which. A recipe and its seed letter (t, c, e, i, and now p, q, r, s) must never change: old seeds rebuild from them (`OLD_SEEDS` in
  `tests/overlap-levels.test.ts`). To move the levels again, change only `LEVEL_RECIPES` and `RECIPE_LEVELS`.
- Best times saved while moved (`bands: 2`) get their names back on load (`undoMovedLevels` in `scores.ts`), and saved games
  take the level of their seed's recipe.
- Fixed: a typed seed lost its recipe letter and opened a different board.
- **Win stamp**: rings and letters in the ink furthest from the theme's hues, the rest see-through (the owner found a solid badge sticker-like) (`stampInk` in `theme.ts`,
  `--stamp-ink`), up for 5 s (was 1.4).
- **Corner slide fixed**: a path that ended before its animation slid to the top left corner at the end (vacuums, walking
  cats, sea folk, toy cats, the tossed cow). Wrap such frames in `heldFrames` (`scenes.ts`).
- **Joust**: no fence, rides take 3.6 s (were 3.0). On a vacuum the knight sits on its haunches straight on the shell
  (`catKnightSvg(livery, 'shell')`), and the vacuum's brush (`vacuum-brush`, black bristles) spins; on a capybara it rides astride. The yarn arms have knitting needles, not claws. **Biplane engines** about 8 dB quieter (`ENGINE_LEVEL` in `plane-engine.ts`).
- **Cat legs** redrawn (`catLeg` in `pets.ts`): thigh, hock and round paw, walking in diagonal pairs.
- **All animations checked** for the corner slide and for shooting across the screen, on phone and computer: only the chess
  and checkers pieces did (they flew in from off screen); they now fade in from 2.5 squares away (`ENTRY_CELLS`).
- **Fireworks** have a bigger rocket with a white-hot head, and each burst a white halo (`.firework-halo`).
- **Air show heart** (`heartFlight` in `sky-shows.ts`): one line flown at an even speed; it used to stop at the notch and the point.
- **Holiday music** plays only with Holiday 2026 Theming on, and then alone; the Sound switch "Play normal music too"
  (`everydayMusic`, off by default) adds the everyday tracks. `canPlayTrack` in `music.ts` is the one rule; tracks that may not play are hidden.
- **Paint splash win removed** (a saved choice becomes Random), so the tour has 130 stops and the wins after the stamp
  moved down by three: the sneaky paw is #130.

## 2026-12-19: top bar, cats, joust, crabs and the icon (live)

- **Phone top bar** (up to 560 px): the name stands on two lines (`.brand-second`) so the icons stay on the same line, down
  to 320 px and with 200% text. A test in `features.spec.ts` holds it there.
- **Hungry cats** (hippos `kitties`): `catTopSvg` is now a cat seen from above, built like `hippoSvg` with the same
  `hippo-snout`, so the hippos' moves drive it. The old one had a face-on face and raised paws and looked belly-up.
- **Removed**: the Tile wave win and the Flying tiles animation. A saved choice of either becomes Random, and a board too small for
  checkers or chess now gets a random everyday animation. The gust and the fish still use the wave of nudged tiles.
- **Joust** is all cat knights: `two-passes`, `unseated` and `tourney` on capybaras, and the same three as `vacuum-…` on robot
  vacuums (`joustVacuumSvg`), which suck the tiles up (`suckTile` in `scenes.ts`, shared with the vacuum scene). The horses, the
  human knights and the splinter sound are gone.
- **Crab feast** uses the grumpy and pearl crab pictures (`seaFolkElement` and `gait` from `reef.ts`): `grumpy`, `pearl`, `pair`, `hungry`.
- **Battles** (`battle.ts`): at `ROUT_AT` each beaten unit gets a `fate` (retreat, wreck or crash); the winners give chase at `PURSUE_AT`, planes at once.
- **Catfish**: one fish with a cat's head in every fish tank (`catfishBody`).
- **Cat balloons**: every other hot-air balloon is one of six cat designs (`CAT_ENVELOPES` in `critters.ts`), in the new-puzzle scene and the win.
- **Cat toys** (new-puzzle kind `toys`, `src/ui/cat-toys.ts`): `mouse`, `laser`, `ball`. One planner for all three: the toy stops at
  four places and the cat meets it at each. Last in `SHUFFLE_VARIANTS`, so only the mice and the wins moved in the tour.
- **Leaves** in the gust are drawn maple, oak and beech leaves (`LEAF_PATHS`), about 1.7 times the old size; blossom is unchanged.
- **Holiday reef tree** (tour #131): `treeRow` in `reef.ts` lays out the crab, snail cat, tree and pearl crab so all fit at 320 px.
- **Fish tank**: on a computer (shorter side 600 px or more) the fish of #10, #11 and #13 are 1.3 times as large.
- **Robot arm**: a cat paw badge on the motor under the shoulder, in every variant.
- **Crab feast, again**: a lone crab visits 4 to 6 tiles, then a catfish crosses the water. Every walk ends near the middle with the legs
  inside the water (`withinWave`), and 4 times in 10 a crab runs off the top before the wave (`escapeAt`).
- **The pearl crab's picture looks left**, the others right: `SEA_FOLK.looks`. `facing` is always the way it should look on screen.
- **Hungry cats**: every variant of the old hippo feast is played by cats (`catTopSvg`); the hippo drawing is gone. The id is still
  `hippos`, so saved settings keep working.
- **Saucers**: in `landing` a cow is rare (`LANDING_COW_CHANCE`), and the pilot ducks, climbs out, meows and goes back (`landingTimes`), so it is never
  in two places. In `cows`, `goats`, `horses` and `people` each saucer takes one to three (`HERD_KINDS`).
- **The crab on the shell** sits still, and at the three-way cheer the sea folk stand with even gaps, so nobody hops on anybody.
- **Animation tour** (`TOUR_ON` in `src/ui/animation-tour.ts`): when on, the corner icon plays the next animation over the board, with its
  number in a label over the name. The owner reviews animations by these numbers; they are places in `variants.ts`, so adding or
  removing a variant shifts the ones after it. While it is on, the icon does not open About (nor its Exit game). The
  file's header says how to take it out.
- **Icon**: the corner and the welcome sheet show `icon.svg` itself, not four plain tiles. The tab, home-screen and manifest
  links carry `?v=` and the first 8 digits of the picture's own SHA-256, so a new picture has a new address, which is what makes Chrome look at it; `tests/app-icon.test.ts` fails and
  gives the digits when they do not match (owner, 2026-12-31: "the app icons need to be updated automatically with the code updates"). `sw.js` asks the site first for the manifest. An icon that
  looks clearly different still needs the player's yes in Chrome, or a new install. Seen right on a Galaxy S23 Ultra after a new install (2026-12-31). Do not rename the icon files: `sw.js` in installed copies lists them, and a missing one makes Check for updates fail.
- **Android**: the owner's Play developer account is waiting for approval; testers come after that.

## Later on 2026-12-18: paw badges (deployed, `19a646f`), then a clean-up

- **Paw badges**: `pawBadge()` in `pets.ts`, cat on saucers, biplanes and helicopters, dog on tanks and mechs. Helicopter
  cats sit in the cockpit.
- **One list of scenes** (`src/ui/scene-list.ts`): every new-puzzle scene is one entry (plan, play, extras), and
  `playScene` in `app.ts` runs them all the same way. To add a scene, add its variants and one entry.
- **Shared effects** in `scenes.ts`: `burst`, `blastAt`, `fireRay`, `jolt`, and `knockTile` with a lift and a length. Use
  them instead of writing the keyframes again.
- **Dead code removed**: `ratePuzzle`, `difficultyBlurb`, `updateTheme`, two unused `GameState` methods and 23 unused CSS
  rules. (`extreme-generator.ts`, kept then, was removed on 2026-12-22.)
- (History: it is Opus since 2026-12-23.) **Music is AAC now** (160 kbps `.m4a`, 47 MB; it was 91.5 MB of 320 kbps MP3). The original MP3s are on the branch
  `music-mp3` (no game history; README, credits and licence with them): do not delete or rename it, `mp3Url` in `music.ts` and the
  download link in Settings point there. `musicMp3` in the settings turns them on, and turns itself on where AAC cannot play.
  `dropOldMusic()` in `updates.ts` removes MP3s older versions saved. A copy of the app from before the change gets a 404 for a
  track it has not saved yet, until Check for updates.
- **Android** (researched, nothing built yet): Capacitor is the pick over a Trusted Web Activity. SDK, build tools and Gradle are
  on the machine; a hello-world APK built. Play needs target API 36, an AAB, a privacy policy, the data safety form and, for a
  new personal account, 12 testers for 14 days. Hide Check for updates and skip the service worker in the packaged app.

## Session 2026-12-18: cats everywhere, the sea folk, no dog tail (committed, deployed)

Owner asked for more cat-themed animations, trimming of near-duplicates, an abandoned-game animation, an underwater set
from three supplied pictures, a paw in the bookmark icons, and the dog tail gone.

- **Pilots**: cats fly saucers (`ufoSvg(paint)`, face in the dome), biplanes and helicopters; dogs drive tanks and mechs
  (`tankSvg`, `mechSvg`). Each vehicle wears its crew's paw (`pawBadge`). All face art is in `src/ui/pets.ts` (`catFace`, `dogFace`, coats, and the full drawings).
- **Battles** cut from 8 pairings to 4 (`helicopters-and-tanks`, `biplanes-and-mechs`, `tanks-and-mechs`, `everyone`).
  Where cats meet dogs the cats win 95% (`CATS_WIN`, `beatenTeam`); dog against dog is 50/50.
- **Wins**: Sparkles merged into Stars ("Stars and sparkles", six variants); a saved `sparkles` becomes `stars`.
- **New variants**: saucers `kitty` (a yowling cat beamed up; it and the pilot pop up and purr), gust `pounce` (a cat
  chasing the leaves), hippos `kitties` (cats and clockwork mice), joust `cat-knights` (capybaras, feather-toy lances).
- **New scenes** (`src/ui/cat-scenes.ts`): `roomba` (solo, pair, swap) and `perch` (one, two, kitten).
- **Laughing mice** (`snicker`, not a setting): when a board with progress, not solved, is replaced, 25% of the time
  (`SNICKER_CHANCE`; `prepareForNewBoard` records `leftUnfinished` before it resets `winShown`). Off under the Holiday
  theme. Tests set `window.mowzerMice` (0 or 1); `pinShuffle`/`pinWin` set it to 0.
- **Under the sea** (`src/ui/reef.ts`, sprites in `public/sprites/*.webp`, cut from the owner's pictures with
  `scratchpad/cutout.py`, not in the repo): the grumpy crab, the pearl crab, the snail cat. New-puzzle effect `reef`
  and win effect `reef`, each with 7 variants (each alone, each pair, all three). Water, light beams, seaweed, coral,
  fish, bubbles (`addSea`). Tiles float up. The win waits for the win sheet to open and fills the screen above it
  (`aboveSheet`). Holiday: sleigh variant `reef-sleigh` (Santa hats, presents on the snail's shell, marine snow), holiday
  win variants `reef-tree` (coral tree, starfish topper) and `reef-carols` (notes rising).
- **Dog tail removed** (module, CSS, tests, setting; a saved `dog` becomes Random).
- **Bookmark icons**: a paw is masked out of the ribbon and the flag (the flag's notice says so).
- Sounds added (CC0/public domain, in `public/sounds/CREDITS.txt`): `cat-yowl`, `cat-purr`, `mice-snicker`.
- Checked by stills (pause-and-seek capture scripts in the session scratchpad); every new scene and win had no page errors.

## Locked: the daily mosaic

Owner's rule (2026-12-17): the daily's generation method is locked in amber. Never edit
`src/game/daily-frozen.ts`, and no change to puzzle generation applies to the daily. That file is a private
copy of the whole maker (date seed, random stream, clue hiding) and imports only types.
`tests/daily-frozen.test.ts` holds its boards, every day of 2027 included: if it fails, undo the change;
never record new values.

## Session 2026-12-17, fourth part: polish (committed, deployed)

- Overlap levels were committed in ebaa964. Custom size minimum is 6x6 (`clampCustomSize`); board games only on exactly 8x8.
- Cat arms: opposite-side paws use different coats; three paws are two on one side plus one opposite, in another coat.
- Level tag (name only, no pips or border) over the clue count; both are `#board-info-button`, which opens the This puzzle dialog; hidden for Daily and picture boards, hidden (visibility) when Enter score shows.
- Timer is two lines. Hide-the-timer setting removed: timer shows exactly when High scores are on.
- Undo/redo are large inline SVG arrows. Meadow theme uses the owner palette (flax, olive, brown), adjusted to pass contrast checks.
- About text (owner, 2026-12-22): My wife wanted the ability to select harder levels and had some features she wanted to add.
- Not reviewed: cat-arm animation frames for jumps (robot arm was).

## Session 2026-12-17, third part: overlap difficulty levels

Owner asked for the audited "Human Mimic" difficulty method in `src/`, all levels on all sizes, Daily untouched.
Committed and deployed in ebaa964.

- `src/game/overlaps.ts` (new): audit (`auditBoard`, `auditMisses`, three scan cycles, Simple / Tier 1 / Tier 2),
  `compareClues`, `findOverlapStep`, and `makeOverlapBoard`. It starts from the Simple-only minimum board and hides
  more clues while Simple + Tier 1 + Tier 2 closure still finishes it, inside a per-level budget. The closure is the
  uniqueness proof (a DFS / `countSolutions` can take minutes on 10x16 and up, so do not use it as a gate).
- Levels: Relaxing (unchanged, one-step band), Thoughtful (1-3 Tier 1, 0 Tier 2 every cycle), Challenging, Extreme
  (audit rank), **Insane** (new: 1-2 Tier 2 every cycle, Tier 1 cap 8). `TAF_LEVELS` has five; `difficulty.ts` bonus 4.
- Seeds: a level letter after the size, `10x16e#...` (t c e i). Seeds without it replay as before.
  `replayPremiumBoard` rebuilds overlap boards from the letter.
- Hints: new `overlap` kind between direct counting and what-if; highlights both clues. `findNextHint` options
  `{ allowTrial, allowOverlap }`.
- (Until 2026-12-19; now the player is asked to try again.) When no overlap board is found in time, `generatePremiumBoard` falls back to a plain counting board with
  `fits:false` (never `fits:true` for an overlap level; this was fixed after a 5x5 Extreme case).
- Checks: tsc clean; vitest 318/318; real-generator matrix at 6x10, 8x13, 10x16, 12x19, 5x12, 7x7, 12x8, 20x20,
  30x30: every level fits, replays identically, passes the audit. Hint-only playthroughs finish 5/5 per level and
  size. Ceiling: 5x5 Extreme is the one thin spot (about 8000 seeds, 6 s average, 12 s budget; 3 of 4 made, the
  other falls back honestly). 30x30 Challenging max 29 s.
- Prototype scripts and results: `scripts/audit/` (untracked), results in `scripts/audit/out/`.
- Playwright: 249 passed, 17 skipped (desktop). The what-if hint test in `features.spec.ts` now expects the overlap
  hint ("... together", two clues lit) because that comes first on its 5x5 board. Old Extreme generator stays unused.
- Level cards are built from `TAF_LEVELS`, so Insane shows up on its own; `#taf-level-list` is now 5 columns on wide
  screens. README and the tour text updated.

## Session 2026-12-17, second half: animations

The owner's batch, all in one release:

1. The new-puzzle animation also plays from the calendar button, Start puzzle and Replay a seed.
2. A finished daily can be played again: the calendar asks "Play the daily again?" (Yes, play again / No, thanks).
3. Every animation, new-puzzle and win, has variants (`src/ui/variants.ts`). `VariantPicker` never repeats the one
   that animation played last. The layers carry `data-variant`.
4. Fish are slower (no crossing under 3 s), and some come in staggered.
5. New new-puzzle animations: Hippo feast, Hot-air balloons, Biplanes, Helicopters, Battles (seven pairings of
   helicopters, biplanes, saucers, tanks and mechs, or everyone), Knights jousting. Saucers also beam up herds of
   cows, goats, horses and people. New wins: Saucer dance, Air show, hot-air balloons under Rising balloons.
6. Real recordings for the goat, horse, gallop and yell (public domain or CC0; `public/sounds/CREDITS.txt`).

Things to know:

- Scenes are a pure planner (stage, random, variant) and a play function using Web Animations. Shared parts:
  `flight.ts` (paths, smoke, blasts), `critters.ts` (drawings). Keyframe offsets must never run backwards: the
  browser throws and the scene stops half way.
- `stage.board` is the visible board, `stage.table` the whole play area, much wider on a desktop. Aim at the board.
- "Hippo feast" is named and drawn by us because the toy's name is a trademark.
- Holiday 2026 Theming (on by default) still forces the sleigh and the holiday win, so the rest shows only with it off.
- Browser tests fix a variant with `pinShuffle` and `pinWin` in `tests/helpers.ts`.
- Two old faults fixed on the way: Black castled through a knight still on g8 in the chess animation, and a slow
  leaf could be cut off when the gust ended.

Tests: typecheck clean, 292 unit passed. The full browser run had 246 passes and 3 failures, tests that measured
tiles while the new board was still settling after Start puzzle; after that test-only fix all of `a11y.spec.ts`
passed (76), and the rest was not run again. The new scenes were looked at on desktop and
phone; nobody has listened to the new sounds yet.

## Session 2026-12-17, first half: hints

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

Planes (2026-12-19): `src/ui/plane-engine.ts` turns each plane's path into pitch, level and pan, and
`AudioEngine.playEngine` plays the looped recording with them; `stopEngines` cuts them when a scene is cleared.
Ropes: `lineSwing` and `ropeAt` in `sky-scenes.ts` work out one swinging line, and the rope and its tile are both drawn from it.
Joust art: `knights.ts` (ten `LIVERIES`, capybara, cat knight, shields, banners); `joust.ts` hangs the winners' banners.
Sneaky paw: `planSneakyPaw` in `cat-arm.ts` (paws variant `sneak`); it is last in the tour (#130) so the owner's numbers hold.
Crew badges are `crewBadge` in `pets.ts`, one of three pictures for each crew. Sides that fight each wear one badge, never the
same (`sideBadges`); other machines pick one each time they are drawn.

## Open items

1. What waits for the owner: see the top of this file.
2. Listen to the new sounds on a real device (goat, horses, yell, biplane engines, trumpet): only their levels were measured.
3. Not looked at on screen: the variants of Flying tiles, and of the Tile wave and Picture reveal wins (tests only).

Closed by the owner on 2026-12-17: the bottom bar on desktop and tablet widths is good, and the one-time
daily effect of the midnight change needs nothing.

## State

- 2026-12-19: the grumpy crab sprite was retouched by hand (claw outline, see-through gaps).
- 2026-12-19: What a Wonderful Day removed (the same recording as Merry Christmas), the AAC here and the MP3 on the
  `music-mp3` branch. Fourteen tracks: seven everyday, seven holiday.
- 2026-12-19: Check costs one minute in a timed game, like Hint (`helpPenaltyMs` counts `hintsUsed` and
  `checksUsed`; the same marks checked again, or an empty board, are free). The wrong square flashes red, Hint and
  Check are the same size, and only one of the two panels is open at a time. The bookmark icon is 38 px,
  (until later that day, see Bookmark size at the top) and every way of pressing it opens one dialog: Set Bookmark, Go to Bookmark, Cancel.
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
  - Extreme now uses the Taf board search (the old generator was removed on 2026-12-22).
    Measured on 15 boards at 10x16: all unique and solvable by counting and by the hint; one-step share
    3.5% against Challenging 6.7%. Taf Extreme needs no what-if guess, which the old one sometimes did.
  - Opening a shared link over a board in progress now asks first; redo charges a refunded move again;
    the offline cache drops old version files (keeps saved music); CI checks types and pins Bun 1.4.5.
  - Shared helpers: difficulty list, storage, dates, hashes, seeds, solver steps, math, worker protocol.
    app.ts lost the win effects (src/ui/celebrations.ts), the tour (src/ui/tour.ts), board zoom and pinch
    (src/ui/board-zoom.ts) and the custom colors dialog (src/ui/theme-editor.ts); about 5200 lines remain.
  - (Old way; now `bash scripts/release.sh`.) No Bun on this machine: deploy is `npx vitest run`, `npm run build`, then `node scripts/deploy-pages.mjs`.
  - Three browser tests were stale since 0d9a8fb (Large preset is the default first board; Random may pick
    checkers or chess; the crab scene takes about 11 s): updated, plus a test for the shared-link prompt.
- Pushed and deployed 3c479b9. Pages serves the `gh-pages` branch (build 39ef37b, success; live
  version 3c479b9). `bun run deploy` runs the unit tests, builds, requires main to match origin, and
  force-pushes one commit. GitHub's Pages builder publishes it; the repo has no deploy workflow, so a
  push to main starts no deploy run. Pages takes about five minutes.
- Pushed and deployed 685a477 (Pages run 49153401213, success; live at
  https://ngcfells.github.io/MowzersMosaic/). It does the six items that were open: the Tatham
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
