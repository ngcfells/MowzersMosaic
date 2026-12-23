# Seasons: Winter 2026 and Spring 2027 (design, 2026-12-22)

Status: approved by the owner 2026-12-22. Built so far: all of Winter 2026; the Add button, and Ramadan and Eid in Spring 2027.

"Owner" marks what the owner asked for or decided. "Call" marks a choice made while writing this, open to correction.

## Why

Holiday 2026 is Christmas and little else. The owner wants the season to belong to more people (Hanukkah, Kwanzaa, Yule
and winter itself beside Christmas), and a pattern that later seasons follow, starting with Spring 2027.

## Goals (owner)

1. Holiday 2026 is renamed **Winter 2026** and holds five holidays: Winter, Christmas, Hanukkah, Kwanzaa, Yule.
2. Each has animations, pictures and music of its own. One or two tracks each; Christmas is cut from six to two.
3. The player picks holidays inside a season with a checkbox each, all checked at first.
4. **Spring 2027** (Ramadan and Eid, Valentine's Day, Presidents' Day, St. Patrick's Day, Easter) is a free add-on.
5. A season is its own piece, downloaded when it is added and then playable offline.
6. Kept from before: one box, "Also play standard music and animations", for all seasons; more than one season can be on;
   without rotation the colors are those switched on last.

## Non-goals

- No payments, accounts or store. Add-ons are free.
- No change to the board maker, the daily, or the everyday packs, tracks and animations.
- No release of a season apart from a game update.

## Anti-goals (a failure even if it works)

- Someone who unchecks a holiday still meets it: its music, animation, colors or pictures.
- A menorah or a kinara used as a joke, knocked over, or drawn or lit wrongly.
- A holiday listed in Settings before it has its animations, music and pictures.
- A game that worked offline yesterday and has lost its season after an update.
- A picture's name shown before it is solved.

## Approaches considered

1. Everything built in. Least work, but the first download grows with every season for everybody.
2. **Each season its own piece** (picked by the owner). Some setup first; then a season is content on a pattern.
3. Seasons apart from the game, in an online list. Most flexible and most work; old versions could meet seasons they do
   not understand, and Google Play is strict about downloading new code.

## What the player sees

```
Holiday themes
  Winter 2026                              [on]
  Festive colors, music, and animations.
    [x] Winter     [x] Christmas   [x] Hanukkah
    [x] Kwanzaa    [x] Yule
  Spring 2027                              [Add]
  Ramadan and Eid, Valentine's Day, ... Free.
[x] Also play standard music and animations
```

- **Add** downloads the season and turns it on. From then on it has a switch like Winter's. If the download fails, the
  row says so and the button stays.
- Unchecking a season's last holiday turns the season off. Turning it on again brings them all back (call).
- Winter is on for new players until the end of February 2027, and off for those who start later (call).
- Sound lists each season's tracks under its own heading ("Winter 2026 Music"), only for checked holidays.
- Puzzle packs lists the packs of checked holidays first, one pack per holiday, under the season's name (call).
- The win effect and new puzzle menus keep one entry per season ("Winter 2026") in place of the sleigh entries (call).

## How it plays

- With standard ones too, a third of new puzzles and wins are the season's, as now. One of the checked holidays is picked
  evenly, then one of its variants. Without standard ones, all of them are.
- A picture from a holiday's pack gets that holiday's win.
- **Colors**: each holiday has a set. The one checked last shows, which is the owner's rule for seasons used one level
  down; at first that is Winter's. **Rotate colors** goes through every checked holiday's set, then the presets.

## Winter 2026

| | New puzzle animation | Win animation | Colors | Music |
|---|---|---|---|---|
| Winter | **Snowball fight**: cats behind snow forts knock tiles off with snowballs | **Northern lights** over falling snow, a cat skating by | ice blue, navy, silver | Frosty Forest (have it); Winter Chimes |
| Christmas | The **sleigh**, as now | Sleigh, ornaments, lights, sea tree, carols, as now | pine, cranberry, cream, as now | Merry Christmas; March of The Elves (have both) |
| Hanukkah | **Dreidels** spin across the board and bump tiles off; now and then a kitten bats one | **Eight nights**: the menorah's helper candle is lit, then the eight others one by one | deep blue, white, gold | Lachaim |
| Kwanzaa | **Drums**: cats play djembes and each beat bounces tiles until they hop off | **Seven candles**: the kinara is lit candle by candle, each with the name of its principle | black, red, green, with gold | Karibu Watu Wangu; Kumasi Groove |
| Yule | **Yule log**: cats roll a decorated log across the board and the tiles go before it | **The sun returns**: the log burns through the longest night and the sun comes up behind evergreens | forest green, bark, gold | Deck the Halls; Folk Round |

Pictures, 10 x 16 and rated Relaxing like the other packs. Nine existing ones stay with Christmas and three move to Winter;
32 are new.

- **Winter (10)**, as built: snowman, mitten, snow globe (had them); polar bear, hot cocoa, fireplace, winter hat, igloo, snow
  shovel, cardinal. (Other packs have a snowflake, an ice skate and a penguin.)
- **Christmas (10)**: the nine there are; Santa's sleigh.
- **Hanukkah (8)**, as built: dreidel, frying pan (latkes), jug of oil, Star of David, jelly doughnut, bag of coins, grater,
  chocolate coins. (Nine lights do not fit in ten squares, so no menorah; Christmas has a candle already.)
- **Kwanzaa (8)**, as built: red candle, unity cup, fruit basket, woven mat, djembe, storybook, Africa, mask. (Seven
  candles do not fit in ten squares, so no kinara; Food has a corn cob already.)
- **Yule (8)**, as built: Yule log, holly, stag, lantern, mistletoe, wassail bowl, straw goat, sunrise. (There are a pine
  tree and a Christmas tree already.)

A picture that cannot be told at a glance in 160 squares is swapped for another of the same holiday (call). The rest of
Christmas, `worm-rock.ts` included, stays as it is.

**Getting it right.** Before drawing, check against Jewish and Kwanzaa organizations' own pages: the order in which
candles are placed and lit, the height of the helper candle, the letters on a dreidel, the order of the kinara's colors, and
the spelling and order of the seven principles. Write the sources in the handoff.

## Spring 2027

Ready before February 14, 2027. Presidents' Day is February 15, St. Patrick's Day is March 17 and Easter is March 28.

| | New puzzle animation | Win animation | Colors | Music |
|---|---|---|---|---|
| Valentine's Day | **Cupid cat** shoots heart arrows that carry tiles away | **Bouquet**: roses open along the page | rose, blush, wine | There Is Romance |
| Presidents' Day | **Crossing the river**: cats in three-cornered hats row across the board, and their bow wave pushes the tiles off | **Fife and drum**: a small band of cats marches along the page under red, white and blue bunting | navy, brick red, cream | Fife and Drum; Americana |
| St. Patrick's Day | **Pot of gold** tips over and its coins roll the tiles off | **Rainbow** arcs over the page with a cat in a green hat at the end | shamrock, cream, gold | Galway; Fiddles McGinty |
| Easter | **Egg hunt**: a bunny hops across and rolls painted eggs through the tiles | **Hatching**: eggs crack open, and chicks come out | pastel yellow, lilac, mint | The Cutest Bunny (stays a standard track too) |

Presidents' Day was added by the owner on 2026-12-22. It stays with Washington and Lincoln and their time: no president
since, no party, no slogans, and no likeness of anybody (call).

Eight pictures each. No name may be used already in another pack; one that cannot be told at a glance is swapped (call).

- **Ramadan and Eid**, as built: Ramadan lantern, night window, dates, coffee pot, tea glass, star tile, Eid envelope, gift bag.
- **Valentine's Day**, as built: heart, box of chocolates, love letter, ring, teddy bear, heart balloon, locket, swan (a
  bouquet could not be told at a glance).
- **Presidents' Day**, as built: stovepipe hat, three-cornered hat, White House, log cabin, flag, eagle, quill pen, Washington Monument.
- **St. Patrick's Day**, as built: shamrock, pot of gold, leprechaun hat, horseshoe, fiddle, buckled shoe, Celtic knot, sheep.
- **Easter**, as built: painted egg, egg basket, chick, lily, lamb, hot cross bun, butterfly, egg cup.

Winter has a set for the season itself. Spring could too (rain, blossom, the track
Rainbows), but the owner did not name it, so it is left out unless asked for (call).

### Ramadan and Eid (added by the owner, 2026-12-22)
 Expected February 8 to March 9, 2027, with Eid al-Fitr on March 9 or 10,
depending on the moon: inside Spring 2027. A fourth holiday of the season, **Ramadan and Eid**.

- New puzzle: **lanterns** drift up over the board and take tiles with them. Win: **the new moon** rises, and lanterns
  light one by one. Colors: night blue, gold, green.
- Calm and kind: no Quran verses, no mosque as decoration, no joke about fasting, and no food in the animations.
- Music: nothing fitting was found. The free "Arabian" tracks are film clichés, and some people keep from music in this
  month. So it comes without a track of its own, and the everyday ones play.
- It should be ready by February 8, the earliest date of the season.
- As built: `lanterns.ts` (`rising`, `strings`) and `moon-wins.ts` (`new-moon`, "Ramadan Mubarak!"; `eid`, "Eid Mubarak!", with two
  cats sitting by). When no checked holiday has a track of its own, the standard music plays even with the standard ones off.

## How it is built

- **A season** is a module in `src/seasons/<id>/`, imported only when needed, holding its packs, animations, their styles
  and variants. A small list in the main game (`src/seasons/index.ts`) holds what is needed before it loads: id, name,
  holidays, colors and tracks. So the right colors are there from the first moment.
- **Settings**: a list of the seasons that are on, each with its checked holidays, in the order they were switched on. It
  replaces `holidayTheme`. `standardToo`, `rotateColors` and `rotatedTo` stay. Settings and solved Holiday pictures from
  before are not converted (owner, 2026-12-22: nothing kept for old games).
- **Starting up**: the game does not wait for a season. Until it has loaded, new puzzles and wins use standard animations,
  or none when standard ones are off. The exception is a saved board from a season's pack, which waits for its season.
- **Offline**: the service worker clears files that a new version does not name, which would delete a season. On an update
  it fetches the new version of each season already saved on the device. Music is kept as now.
- **Tests to add**: checkbox rules; nothing of an unchecked holiday is ever picked; a season loads on Add, works offline and
  survives an update; a failed download; every new picture through `tests/packs.test.ts`; axe with each color set; each
  animation at phone and computer size through the tour and `animation-sizes.mjs`; memory over repeated plays.
- **Music**: every track is CC BY 4.0: Shane Ivers, Kevin MacLeod, and Patrick de Arteaga (Karibu Watu Wangu). Each gets
  its credit in Credits and `CREDITS.txt`. They are converted to AAC like the others and the four Christmas tracks that go
  are deleted from the app. The `music-mp3` branch is never touched, so MP3 copies of new tracks go on a new branch,
  `music-mp3-seasons` (call). The owner hears every new track before it goes live.
- **Google Play**: in a packaged build all seasons are inside the package, so nothing new is downloaded as code. "Free"
  stays true: no purchase anywhere.

## Order

Each step goes live by itself once checks pass. A holiday shows in Settings only when it is complete.

1. The season pattern, Winter 2026 with Christmas alone, and the Christmas tracks cut to two.
2. Kwanzaa, aiming for December 26.
3. Winter itself, with its three pictures moved over.
4. Hanukkah and Yule. Their days have passed this year, so they come after what is still current.
5. Spring 2027, with a short design of its own pictures first.

## Left to the builder

Timings, drawing style within the game's own look, sounds, exact colors (every set must pass the game's contrast checks),
and how many variants an animation gets, from one to three.
