# Mowzer’s Mosaic

A calm, accessible fill-a-pix puzzle. Mark every tile filled or clear, meet the clues, and reveal the mosaic. It is built from scratch with public fill-a-pix rules. Inspired by Mosaic in [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/mosaic.html), contributed by Didi Kohen with colour design by Michal Shomer, and by Fill-a-Pix, invented by Trevor Truran and developed by Conceptis Ltd. Mowzer’s Mosaic is independent and is not affiliated with or endorsed by them. It uses no code, art or text from another fill-a-pix game.

## License

Original code, text and artwork in Mowzer’s Mosaic are © 2026 Chris Fells and licensed under [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/). The full license is in [LICENSE](LICENSE).

Third-party assets keep their own licenses. The music, icons and font are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Run it

```sh
bun install
bun run dev
```

Open `http://127.0.0.1:5173`.

```sh
bun run build      # typecheck and production build
bun run test       # Vitest unit tests
bun run a11y       # Playwright, axe, offline and control checks
bun run icons      # regenerate the PNG app icons
```

The browser tests and the icon script need Chromium:

```sh
bun x playwright install chromium
```

## Install or play offline

This is an installable single-page web app (PWA), not a Play Store APK or an App Store app. After the first visit online, it saves itself and works without a connection. You can also add it to a home screen or desktop.

- **Android:** In Chrome, open the menu and choose **Install app** or **Add to Home screen**.
- **iPhone or iPad:** In Safari, press **Share**, then **Add to Home Screen**.
- **Computer:** In Chrome or Edge, use the install icon in the address bar or the browser menu. On a Mac, Safari 17 or later can use **File > Add to Dock**. In other browsers, bookmark the page; it still works offline after the first visit.

Installed on an Android phone or tablet, the game stays upright when the device is turned. In a browser's tab and on an iPhone or iPad a web page cannot ask for that.

The Settings screen shows the offline status and the install steps for the current device. The **Install app** button appears when the browser offers its install prompt.

The game stays on the version a device has until **Check for updates** is pressed, on iPhones as on Android and computers: the saved copy does that, and where a browser has not saved it, the site still has the pages of the last 40 versions. **Check for updates** in Settings asks the live site on GitHub Pages for its `version.json`, past every cache. If the site has a newer build, the service worker downloads it and the app restarts into it; the current puzzle is saved first and comes back. The result is bold green when you have the latest build, and bold amber while a new build downloads. Each build is stamped with its commit (`versionStamp()` in `vite.config.ts`), which also goes into `sw.js` so every deploy installs a new worker.

**Developer View**, under Check for updates, is for looking the game over. It asks for a code (in `src/ui/developer-view.ts`). While it is on, the corner icon plays every animation by number instead of opening About (type a number to go to it, or pick one from the list), and the puzzle packs show all their pictures, solved or not.

To install on a phone, tablet or another computer, serve the built `dist/` folder over HTTPS. Service workers and PWA installation require HTTPS; localhost is the exception for testing. Any static host works, because the app has no server code, and all paths are relative, so it runs at a site root or in a sub-folder.

The live copy is at <https://ngcfells.github.io/MowzersMosaic/>. GitHub Pages serves the built site from the `gh-pages` branch. Run `bun run deploy` from `main` with every change committed and pushed. It runs the unit tests, builds the site and pushes that branch from this machine. The repo has no deploy workflow; GitHub's own Pages builder publishes the branch. Run the browser tests with `bun run a11y`.

Offline and install features are in the production build. Run `bun run build && bun run preview` to test them; the Vite dev server does not register the service worker.

A native wrapper is a later step. There is no Android SDK, Gradle or adb on the build machine used for this version.

## How to play

- The board has a grid of tiles. Every tile ends filled or clear.
- Each clue counts the filled tiles in the 3 × 3 area around it. The clue tile itself counts.
- A touch turns an unknown tile filled, a filled tile clear, and a clear tile unknown again. Touch-hold goes the other way: unknown to clear, clear to filled, filled to unknown.
- Touch+slide, or touch-hold... slide, goes on into the next tiles: each tile you pass over gets the mark the first tile just got. One Undo removes the whole stroke.
- On a computer, a click is a touch and a right-click is a touch-hold; drag with either.
- The icon between Undo and Redo is a bookmark of the board. Settings can make it a star, ribbon or flag. Press it (a click, double-click, right-click or touch-hold all do the same) to choose **Start Over** or **Set Bookmark**; once a bookmark is set, **Start Over**, **Go to Bookmark** or **Set New Bookmark**. **Start Over** clears the whole board, the timer, your hints and the bookmark; the board only fades out and in again, without a new-puzzle animation. The icon is the accent colour while you are at the bookmark, the text colour of your color palette once you have played past it, and gray when Undo has taken you to before it. The bookmark and your Undo history are saved with the game.
- The tile icon beside the name opens **About Mowzer’s Mosaic**: a note on why the game was made, an **Exit game** button (it saves the game and closes it) and **Close**.
- The music note in the top bar turns music on or off straight away; a line through the note means music is off. It uses the same switch as the **Music** control in Settings.
- **Share this puzzle** shows the board’s seed to copy, and has a box to paste a seed someone sent (a daily is `daily#2026-12-24`, a pack picture `cats#5`; only a board with a clue amount of your own keeps a link).
- The ☰ menu holds Restart this puzzle (once a board is partly played), Choose puzzle, Puzzle packs, High scores, Your mosaics, Share this puzzle, Credits and **Hide top bar** (tick its box), which folds the top bar away for a bigger board (a small tab brings it back). On phones the puzzle size is also in Settings.
- The first visit opens **How to play** over a Medium board at Relaxing, with the timer, the Check button, music and the season of the day on. **Tour the puzzle screen and options** in it highlights each main control with an arrow and a short note.
- **Hint** shows the next step. When one clue settles tiles alone, the clue glows, everything outside its area is gray and out of focus, and a cat's paw marks the tiles, as in the tutorial; the board does not move, and **Show me again**, **More...** and **Close** lie over Hint, Check and the time meanwhile. **More...**, and any hint that compares clues or tries a what-if, has the words: it names the clue, explains the count, borders the clue in red and flashes a green border on every tile it settles, and **Show me** marks them. It looks first for areas where one count settles tiles; if there are none, for two touching clues to compare, then two clues one tile apart, and last one short what-if step that names the area that fails. Among the hints of that simplest kind it picks one at random, the way a player happens to notice one. Pressing Hint again shows a different one while there is another (it counts as a new hint); when it is the only one, it shows it again for free. If a mark is wrong, the hint is that one first, in red, the way **Check** finds it, and **Show me** puts it right. Otherwise **Show me** marks all of those tiles, and a cat's paw reaches in from the nearer edge of the board to show what changed: it touches the clues the hint comes from, goes over the tiles that are filled, and then over those that are cleared, each changing as the paw comes down on it. Any press or key ends it at once (it takes no touches itself and stays inside the board's frame; not with **Reduce Motion/Animations** on). One Undo takes them back. Hints are unlimited; with high scores on, each new hint adds 1 minute to your time.
- **Mistake help** (on by default, in Settings) adds a **Check** button. It flashes your first wrong tile in red and says what the tile should be; **Show me** beside the message puts that one tile right, with the same cat's paw as a hint, and one Undo takes it back. A tiny cat face sits beside the message: pleased when no mark is wrong, ears back when one is, calm when there is nothing to check yet. The words are still the whole message, and screen readers are given only the words. With high scores on, each check adds 1 minute to your time; checking the same marks again is free. It never marks a tile you left unknown.
- The difficulty and the clue count in the bottom bar are a button. Press it to see **About this puzzle**: size, difficulty, clues met, tiles marked, time, help used and seed.
- **Daily mosaic** builds a 10 × 16 board from today's date. Open it with the calendar button in the top bar, or pick it in Choose puzzle, where it is a choice like the sizes and difficulties: the side you did not pick turns gray, and nothing starts before **Start puzzle**. After you finish it, the calendar gets a check mark and turns gray until midnight; open it again and the game asks whether to play the daily again. The win sheet offers **Play daily again**, **Choose puzzle** and **New puzzle**. **Share this puzzle** gives its seed. **Your mosaics** keeps a small picture of each finished board on this device.
- **Puzzle packs** in the ☰ menu: Nature, Animals, Food, Home, Travel, Sports, Music, Weather, Space, Spooky and Cats (twelve or thirteen pictures each), and a pack of eight or ten for each checked holiday of the seasons that are on (Winter: Winter, Saint Lucia’s Day, Christmas, Boxing Day, Hanukkah, Kwanzaa, Yule, New Year’s, Día de los Tres Reyes, Setsubun, Chinese New Year and the Lantern Festival; Spring: Valentine’s Day, Mardi Gras, Presidents’ Day, Holi, St. Patrick’s Day, Nowruz, Hanami, April Fools, Passover, Easter, Songkran, Earth Day, May the Fourth, Cinco de Mayo, Mother’s Day, Vesak and Memorial Day; Summer: Summer, the Dragon Boat Festival, Pride, Juneteenth, Father’s Day, Midsummer, Independence Day, Tanabata, International Cat Day and Obon; Fall: Fall, Labor Day, Rosh Hashanah, the Mid-Autumn Festival, Chuseok, Navratri, First Responders Day, Halloween, Día de los Muertos, Diwali, Veterans Day, Loy Krathong and Thanksgiving; and, in a row of their own because they move through the year or belong to no time of it, Ramadan and Eid, Eid al-Adha, Galungan, Friday the 13th, Festivus and Birthday). A new player starts with the season of the day; the others have their switch under **Seasonal themes** in Settings. Each picture is a 10×16 board with Relaxing clues, hidden until it is solved: the pack shows only numbered tiles, the board shows "Nature · 3", and **Next puzzle** moves through the pack. A pack win plays the picture reveal three times slower, showing the drawing and its name, and the win sheet opens once it ends; a Holiday picture then gets the holiday win at normal speed. The win sheet names the picture, and solved pictures show in the pack on this device. Once every picture of a pack is solved, the win sheet says so ("Nature pack complete!") and adds Select another pack and Play pack again (which starts the pack over). That win also brings a parade: cats in all seven coats jump up onto the win sheet one after another, sit side by side along it for a moment, and trot off the other end (left out under reduced motion). New puzzle on a finished pack, from the win sheet or the bottom bar, first says the pack is done and asks what to play next: Another pack, Regular puzzle, Choose puzzle or Not now. Add a picture or a pack in `src/game/packs/`; `tests/packs.test.ts` checks that each one solves by counting at Relaxing.
- Also in How to play: **Tour the puzzle screen and options** at the top.
- A clue stays unmarked while any tile in its 3 × 3 area is still unknown. The only exception is a warning when too many tiles are filled.
- Once all tiles in the area are filled or clear, a check mark means the clue is exact and a warning means it cannot be met. With **Faded clue numbers and red warnings**, exact clue numbers fade to a muted colour and impossible clues get a high-contrast red border and number.
- When every clue is met, the last unknown tiles fill from the solution and the mosaic is complete. The win celebration can be confetti, stars and sparkles (shooting stars or soft sparkles), fireworks, a rubber stamp that lands on the board with a thump (in one variant a cat's arm comes down after it and presses an inked paw print beside the Solved stamp), rising balloons that float past the board, flying saucers that waltz, fly in formation or toss a cow from beam to beam, a biplane air show (smoke loops, a heart, a Solved! banner), **Under the sea** (the sea fills the screen above the win sheet, with bubbles, fish and beams of light from the surface for sparkles, and the grumpy crab, the pearl crab and the snail cat come out to cheer, alone, in pairs or all three), a random pick each win, or none. The picture reveal, which develops the finished mosaic into a framed print, plays only on pack pictures. Every effect has at least three variants and never shows the same one twice in a row. About one win in four a cat jumps up onto the win sheet while the confetti or streamers fall, the fireworks go off or the balloons rise (its coat and its temper change from win to win): it swats paper out of the air, sits watching the fireworks and lays its ears flat at every bang (a nervous one has soon had enough and bolts), or pats the balloons as they pass, and a rough one gets its claws into one, which pops and sends it off with its fur on end. **Winter** adds a holiday sleigh flying through falling snow, falling ornaments (about one time in four a cat jumps up onto the win sheet to play with them: its coat and its temper change from win to win, a gentle one only pats, and a rougher one may knock a ball down to shatter), strings of lights (about one time in four a loose end of the lower string comes down over the win sheet and a cat jumps up to bat the bulb at the end of it, so that the strand swings and every light flickers; a rougher cat pulls the strand down, which puts the strings out, and strolls off with the fallen lights trailing from a loop round its tail), or, under the sea in Santa hats, the three sea folk trimming a coral Christmas tree or singing carols. The win sheet itself has a small happy cat beside the trophy (after the title on a phone), in a different coat each win, and under the title a friendly line that changes from win to win ("Take a quiet bow." is one of them); both are part of the sheet, so they show with the celebration set to none and under reduced motion.
- Every win is a show in three parts: the solved tiles leap and flip in a wave, the win effect plays, and a finale closes it with a turning sunburst, jumping cats, two cannons and rings or fireworks in the holiday's own shapes and colors. Holidays of faith and of remembrance have a quiet one of glow and slow lights; under the sea it is bubbles, pearls and small fish.
- A dot on filled tiles and an × on clear tiles are optional. **Pattern fills**, **Tile marks** and **Clue feedback** are in the Accessibility section of Settings; tile marks are off by default.
- An animation plays whenever a board is replaced: **New puzzle**, **Start puzzle** in Choose puzzle, the daily from the calendar button, a replayed seed and a picture pack. **Play Again**, **Start Over** and **Restart this puzzle** only fade the board out and in. Each animation has two to ten variants, picked at random and never the same one twice in a row:
  - **Cat arms** (nine coats; now and then one paw sneaks up on a tile, very slowly, until another cat smacks it away), **Leaf gust** (maple, oak and beech leaves, or blossom, or a cat pouncing on the leaves), **Fish tank** (slow enough to watch; staggered, a school, a parade, both ways, or a shark chase, each with one catfish that has a cat's head), **Robot arm** and **Crab feast** (the grumpy crab, the pearl crab, both, or a very hungry one; a wave ends it, and now and then a crab outruns the water).
  - **Flying saucers**, flown by cats, beam tiles up, sometimes with a cow, or beam up a herd of cows, goats, horses, people or a whole farm, each with its own call, or one very upset cat who purrs once it meets the pilot. Tanks shell them, they fight each other, one lands and its alien steps out, or a fleet of three comes.
  - **Mech battle**, and **Battles**: cats fly the helicopters, biplanes and saucers, dogs drive the tanks and mechs, each with a badge on its side (a paw print, red claw marks or a snarling panther for cats; a paw print, a bone or a pile of poo for dogs); cats in helicopters against dogs in tanks, cats in biplanes against dogs in mechs, tanks against mechs, or everyone at once. Where cats meet dogs, the cats win 19 times in 20. The beaten side turns tail, is left as smoking wrecks or is shot down, and the winners give chase.
  - **Hungry cats**: four of them seen from above, two big ones, one giant, or four snapping at tiles that have turned into marbles or clockwork mice.
  - **Cats on robot vacuums** clean the tiles off the board: one, two, or two that bump and swap rides. **Cats on the board** sit down and knock the tiles off, one cat, two, or a cat and its kitten, which mews softly each time it sits down. **Cat toys**: a cat chases a wind-up mouse, a red laser dot it can never catch, or a jingle ball it bats around the board.
  - **Under the sea**: the board sinks to the sea floor, with seaweed, coral, fish and light from the surface, and the tiles float away as the grumpy crab, the pearl crab and the snail cat come by, alone, in pairs, or all three.
  - **Hot-air balloons**, half of them cat balloons (a cat's head, the cats' badge, tabby or calico fur, a ball of yarn), carry tiles off on ropes, race, or drop sandbags. **Biplanes** buzz the board, dogfight or tow a banner. **Helicopters** winch tiles away or blow them off.
  - **Cat knights jousting** with feather-toy lances: two passes, a cat knocked off (it lands on its feet), or a tourney of four, each on armoured capybaras or on robot vacuums that suck up the tiles. Every knight bears one of ten coats of arms on its shield and its steed's cloth, and the winner's banner is hung over the board at the end (both banners after a draw).
  - **Checkers** and **chess** on a board at least 8 × 8: three checkers games, and the Queen's Gambit, castling, the Sicilian, Scholar's Mate or Fool's Mate.
  - **Holiday sleigh**: there and back, two sleighs crossing, a blizzard, or the sea folk in Santa hats pulling a load of presents across the sea floor.
  - **Snowball fight** (Winter): cats behind two or three snow walls pop up and throw, and the snowballs knock the tiles off. Its win is the northern lights over a watching cat, or cats skating on the win sheet.
  - **Dreidels** (Hanukkah): three dreidels spin over the board and bump the tiles off, or two kittens bat them to each other. Its win lights the menorah, the helper candle first and then the eight from left to right, or spins a dreidel that stops at gimel and brings chocolate coins.
  - **Yule log**: cats roll a log with ribbon and holly on it across the board. Its win is the longest night, with the log burning until the sun comes up behind the evergreens, or the sea folk singing around a log at the bottom of the sea.
  - **Lion dance** (Chinese New Year): two cats in a lion costume dance over the board and toss the tiles, or strings of firecrackers go off and the tiles hop away. Its win is red lanterns and fireworks, or the lion jumping for a red envelope.
  - **Summer**: the tide washes the tiles off, or two cats bat a beach ball over the board; its win is a sunset at the beach. **Juneteenth**: a brass band goes by and the tiles dance after it, or stars burst over the board; its win is a star over the horizon with the whole town looking on, a street market of makers, or a party in the park with the band. **Pride**: cats march by with the flags of Pride, the Ally flag among them, or four cats run with a giant rainbow flag over the board; its win is a parade with a float, or two couples and an ally under a rainbow of confetti. **Midsummer**: a maypole draws the tiles in, or fireflies carry them off; its win is the midnight sun, a bonfire, or a cookout under a string of lights. **Independence Day**: skyrockets, a small parade, or a big cat that pulls a wagon of kittens; its win is fireworks over the Statue of Liberty, or cats with sparklers on a porch. **International Cat Day**: cats in boxes, or the zoomies; its win is a cat tower that fills up, or a portrait of everyone. Each of them can also be won **under the sea**, where the crabs and the snail cat keep the same holiday; so can every other holiday.
  - **Mardi Gras**: a float rolls by and its cats throw beads, or strings of beads carry the tiles off; its win is masked cats on a balcony, or a king cake with a crown for the cat that finds the figurine. **Holi**: clouds of colored powder, or cats with water squirters; its win is a throng that starts out white, or a rainbow of powder. **Nowruz**: cats leap over small fires, or goldfish swim by; its win is the haft-sin table, laid thing by thing, or a spring garden. **Songkran**: buckets of water, or an elephant that sprays the tiles away; its win is arches of water, or sand towers with paper flags. **May the Fourth**: a space saga of our own, played by cats, the two crabs and the snail cat, with eight ways to clear the board (a duel with laser pointers, tiles lifted by a raised paw, the crab’s lightning, star ships, a robot butler, a walking cat tree, a duel with glowing eels, and manta rays in formation) and seven wins (the yarn moon, a tavern, two suns, the throne room, medals, and two under the sea). In seven of them the dice say who comes along: dogs in white armor, a cuttlefish spy, a mantis shrimp, a sea horse and a puffer fish. It is an unofficial tribute; the trademark notice is in Credits and `public/THIRD_PARTY_NOTICES.txt`. **Cinco de Mayo**: star piñatas, or dancers with swirling skirts; its win is a house front in Puebla under cut-paper banners, or a mariachi of three.
  - **Dragon Boat Festival**: dragon boats race, or great drums are beaten; its win is the finish, or a steamer of rice parcels. **Tanabata**: wishes on paper rise with the tiles, or shooting stars; its win is the two stars that meet on a bridge of magpies, or bamboo hung with wishes. **Obon**: paper lanterns float by, or dancers; its win is lanterns on the river, or the Bon dance. **Mid-Autumn Festival**: rabbits with lanterns, or the full moon rolls by; its win is a lantern walk, or mooncakes and tea. **Loy Krathong**: baskets with candles, or sky lanterns; its win is a river of lights, or a sky of lanterns. **Saint Lucia’s Day**: a procession with lights, or stars on wands; its win is the crown of candles, lit one by one, or saffron buns. **Lantern Festival**: sky lanterns, or lanterns with riddles; its win is a sky of lanterns, or a bowl of rice balls.
  - **New Year’s**: party poppers burst over the board, or a line of cats in party hats goes by blowing party horns; its win is a glittering ball of yarn that comes down over the rooftops at midnight, or a ballroom clock that strikes twelve as the balloons fall.
  - **Día de los Tres Reyes**: three cats in crowns ride by on camels, or guiding stars rise; its win is the road under the star, or shoes with hay at the window and a present in each. A holiday of faith: calm, with no words. **Boxing Day**: Christmas crackers go off, or a toboggan races by; its win is a fort of cardboard boxes with a cat in every one, or the leftovers with paper crowns for all.
  - **Hanami**: a wind full of petals, or a great stick of dumplings; its win is a picnic under the cherry trees, or the blossom by lantern light. **Setsubun**: handfuls of beans, or a cat in an ogre’s mask on the run; its win is the ogres chased from the house, or a row of cats with lucky rolls.
  - **Fall**: a cat rakes the tiles into a pile of leaves, or geese fly over with them; its win is a harvest moon over a field, or a family of hedgehogs. **Halloween**: cats in costume at doors in the board, or cats on broomsticks; its win is a haunted house whose windows light up one by one, or a costume parade. **Día de los Muertos**: marigolds open and lift the tiles gently away, or monarch butterflies carry them; its win is an ofrenda whose candles are lit step by step, or a path of petals and candles. **Diwali**: a rangoli grows from the middle of the board, or rows of lamps are lit; its win is lamps round a rangoli, or fireworks over lit rooftops. **Thanksgiving**: a cat clears the table with a cart, or a turkey is on the run; its win is a long table that fills up, or a balloon parade.
  - **Lanterns** (Ramadan and Eid): lanterns drift up over the board with the tiles below them, or strings of lanterns are lit and lift the tiles away. Its win is the new moon at dusk with lanterns lit one by one, or Eid under a string of lanterns.
  - **Rosh Hashanah**: honey runs over apples and the tiles lift away, or honeybees fly by; its win is a shofar blown on a hill at dawn, or crumbs cast on a river under the thin new moon. **Eid al-Adha**: cats carry food to their neighbors, or eight-pointed stars open on the board; its win is a long table that all share, or rows of white tents whose lamps are lit at dusk. **Navratri**: dancers with sticks, or clay lamp pots; its win is a night of dandiya, or steps full of dolls with nine lamps in nine colors. **Chuseok**: rice cakes on pine needles, or cats in hanbok; its win is the circle dance under the full moon, or a tiled house where everybody makes rice cakes. Rosh Hashanah, Eid al-Adha and Navratri are holidays of faith: calm, and they greet nobody with words.
  - **April Fools**: cats with paper fish on their backs, or boxes with a cat on a spring; its win is a present that shakes, or a room with everybody on the ceiling until it turns over. **Passover**: the sea parts, or cats carry matzah, seder plate and cup to the table; its win is a family at the seder, or the door that is opened for Elijah. **Earth Day**: seedlings, or cats on bicycles; its win is a bare hill that is planted, or the Earth that turns with everybody on it. **Vesak**: lotus lamps, or lanterns on poles; its win is a street of paper lanterns under the full moon, or lamps before a stupa and the bodhi tree. Passover and Vesak are holidays of faith: calm, and they greet nobody with words.
  - **Mother’s Day**: bouquets open on the board, or a mother cat goes by with three kittens; its win is breakfast in bed, or a garden that comes into flower round her. **Father’s Day**: paper planes, or a kitten on a big cat’s back; its win is fishing from a dock, where the kitten pulls up an old boot, or marshmallows at a camp fire. **Labor Day**: a crew with wheelbarrows, or hammers that knock the tiles loose; its win is a builder, a cook, a farmer, a nurse and a mechanic in front of what is being built, or a hammock by the lake with the hats hung up.
  - **Memorial Day**: poppies open and lift the tiles, or white doves fly over; its win is the flag at half-staff in the morning and raised to the top at noon, or lights in a field at dusk round a wreath of poppies. **Veterans Day**: yellow ribbons are tied on the board, or two who served ride by in a jeep; its win is someone who comes home to a tree with a yellow ribbon, or the flag raised at sunrise. Both say "Thank you for your service". **First Responders Day** (October 28): a fire engine, or an ambulance and a police car; its win is a firefighter who brings a kitten down from a tree, or firefighter, paramedic, police officer, dispatcher and volunteer in front of the station, with thanks.
  - **Galungan** (Bali, every 210 days): penjors, the tall bowed bamboo poles, spring up and lift the tiles, or cats carry towers of fruit to the temple; its win is a village road under its penjors, or the sun coming up in a split temple gate. **Friday the 13th**, a lucky day here: black cats cross the board, or horseshoes land on it; its win is thirteen black cats that come to a fence under the moon, or a black cat walking under a ladder while clovers rain. **Festivus** (December 23): a cat with a long pole is called from all sides and sweeps the tiles away as it turns, or cats in sweatbands warm up; its win is a feat of strength that the smallest kitten wins with one paw, or a scene under the sea. **Birthday**: presents pop open, or a cake is carried by; its win is a wish and five candles blown out, or a dark room and a surprise. The game never asks for a date of birth.
  - **Cupid’s cat** (Valentine’s Day): a cat with small wings flies past the board, or one on each side, and its heart arrows carry the tiles off. Its win is a row of roses that open one after another, or two cats that meet nose to nose under a big heart.
  - **Crossing the river** (Presidents’ Day): cats in three-cornered hats row across the board, and the bow wave pushes the tiles off. Its win is a fife and drum band of cats under bunting, or an evening at the Washington Monument with the cherry trees in flower.
  - **Pot of gold** (St. Patrick’s Day): a cat in a green hat tips a pot of gold, or two cats tip one each, and the coins bounce down the board. Its win is a rainbow with the pot at its end, or a fiddler and two dancing cats.
  - **Egg hunt** (Easter): a bunny pushes a painted egg across the board, or cats with bunny ears roll eggs down it. Its win is a row of eggs that hatch chicks and one kitten, or a parade of a bunny, chicks and a cat among daffodils.
  - **Kwanzaa drums**: two cats, or a circle of three, play djembes, and the tiles hop to the beat until they hop off. Its win lights the seven candles of the kinara in order, or brings three drummers to the win sheet.
- The animations have sound effects too: swishes, pew-pew lasers, whooshing missiles, booms, saucer hums, sleigh bells, rising bubbles, real biplane engines that rise and fall as the planes roll and dive, trumpets, real animals and more, all under the **Sound effects** switch. Tiles jump where they are hit, a few fall off the table, and the new mosaic settles in. Leave a game unfinished for a new one and, now and then (one time in four), mice pop out of the clues like little doors and laugh at you instead. On very large boards whole rows sway so the effect stays smooth. Choose the animation in Settings, pick Random to let the game choose an everyday animation plus checkers or chess on a large board, or turn it off. **Winter** adds the sleigh: a third of new puzzles and wins get the holiday animation and the rest get the player's own choice, or all of them with **Also play standard music and animations** unchecked. **Reduce Motion/Animations** also turns it off. **Stats page** is on by default and adds **Your stats** to the menu, with your totals and a five-week calendar of the daily mosaics you have finished. The timer waits when you do: time away from the app does not count, nor does time in Settings or another window over the board. The timer shows while you play only when **High scores** are on, and the final time shows on the win sheet. The next board is built in the background while you play, so **New puzzle** starts faster. On a finished puzzle, **Play Again** reloads the exact same board with the animation, and **New puzzle** starts a new board of the same size.
- Cats keep the quiet screens company: one curled up asleep beside an empty **Your mosaics**, one sitting and waiting beside an empty **High scores** (a different coat each time), and a trail of paw prints in place of a spinner while a slow board is built. They are decoration: screen readers skip them, the words beside them are unchanged, and with **Reduce Motion/Animations** on they are still pictures. The drawings are in `src/ui/quiet-cats.ts`.
- Leave an unsolved board alone for three minutes and the same cat that shows the hints pads in from under the edge of the board's frame and curls up asleep in the room the board leaves free: at its side on a wide screen, under it on a phone. It never lies or walks over a tile, and where the board fills its frame, or is zoomed in, no cat comes. At the next touch or key it stretches and walks out the way it came; it takes no touches itself, so that touch still marks its tile. It stays away while a dialog or the tour is open, on a solved board, with **Reduce Motion/Animations** on, and with **New puzzle animation** set to None. After about six minutes asleep it is a still picture. The cat is in `src/ui/cat-nap.ts`.
- **Quick Interactive Tutorial**, at the top of How to play, opens over the whole screen, with Previous, Show me again and Next. It has seven pages, and the back button of a phone goes to the page before: the first says what the game is, beside a cat asleep, and has one button, which wakes the cat: it leaps off the right side of the screen and the second page comes; the second and the third have two parts, one in each half of the page, and the second part comes when the first is done, which stays there to play with; on the second a cat’s paw touches a tile from unknown to filled, to clear and back, and then it is the player's turn, and under it the same with touch and hold (a right-click with a mouse, X on a keyboard), which goes the other way round; the third slides along a row of five tiles, at once and after a hold; the others have the 6 × 6 board of a Training Seed (`docs/training-seeds.md`): the fourth lights its clues, and then the area of the 9 alone, and goes on by itself when there was time to read; on the fifth and the sixth the cat and then the player fill or clear the area of one clue after another until the board is solved, and the seventh asks what to do next. Who does the other half's way twice on the second or the third page gets a short note. A comic burst beside the paw says what it does (touch!), the tiles answer to every press as in the game, a green check mark flashes for each action done as the page asks and a big one for three, and only then does Next take its color. It is in `src/ui/tutorial.ts`, `src/ui/tutorial-welcome.ts`, `src/ui/tutorial-tiles.ts`, `src/ui/tutorial-board.ts` and `src/ui/tutorial-kit.ts`.
- **Text size** in Settings scales the words and buttons around the board from 85% to 200% in seven steps; the layout rearranges itself to stay tidy at every size. Standard (100%) follows the device's own text size.
- **Keep screen on** (on by default) holds the screen awake while the game is open, so a phone does not dim or lock while you think. It lets go when you switch away and comes back when you return. Browsers without the Screen Wake Lock API leave it to the device's own settings.
- Every optional extra can be turned off in Settings: hints, the stats page, sharing, saving finished mosaics (the last 24, 50, 100, 500, 1000 or all of them) and Keyboard block select (under **Computer**, which shows on a computer only). The game stays playable with all of them off.

## High scores

High scores are on by default: they show the timer and score prompts. Turn them off in Settings. Your time starts when you mark your first tile and stops when every clue is met. Time pauses while the page is hidden. The fastest 10 times for each recent board are kept on this device. After a win, add a name or handle to join the list. The High scores button in the header shows the saved boards. The win sheet stays with a finished board, after a reload too, until another puzzle starts; only **See the mosaic** folds it. There, **Replay my moves** has a cat play your game over, move for move with every undo, and **Watch the cats solve** has it reason the board out clue by clue. Turn High scores off in Settings to hide the timer, score prompts and High scores button. Saved scores stay on this device. There are no accounts or servers.

Touch: touch or touch-hold a tile as above, then slide to mark more tiles the same way. Pinch two fingers on the board to zoom, and slide two fingers to move a large board. Zoom buttons are off by default on touch screens. Turn on **Zoom buttons** in Settings to show them too. Devices without a touch screen always show the zoom buttons.

Keyboard: arrow keys move, Home/End jump. Enter or Space does what a touch does, X what a touch-hold does, F fills, C clears and Backspace resets; hold one of these keys and press arrows to mark a line. Shift with an arrow selects a block of tiles for the same keys. B opens the bookmark choices. Ctrl+Z and Ctrl+Shift+Z undo and redo. Escape clears the block, or closes a dialog. In How to play, **Mouse and trackpad** and **Keyboard** start folded on a phone or tablet; a touch opens them.

## Puzzle making

The puzzle maker runs in a background worker so the screen does not freeze. Relaxing boards use the hexadecimal Mosaic method. Thoughtful, Challenging, Extreme and Insane boards use the overlap method. Both run at any board size from 5 to 30 tiles each way.

### Hexadecimal Mosaic method

This is the method used for Relaxing, the daily mosaic and the clue-amount option. A fresh board gets 30 hex characters from the device's secure random source, and those characters drive a random stream. The daily mosaic uses this hexadecimal method with a fixed seed from the player's own calendar date, so the same date always gives the same board for everyone on that day, in every time zone.

1. Every tile is filled or clear by one coin toss, so about half the tiles are filled.
2. It writes a clue in every tile: the count of filled tiles in its 3 × 3 area.
3. It keeps a picture only when plain counting can finish it and at least one clue can be read at once.
4. It hides clues that did no work. It then hides more clues one at a time, in a random order, while plain counting still finishes the board. When a clue amount is set, hiding stops near that amount.
5. It checks the finished board again.

### Overlap method (Thoughtful, Challenging, Extreme, Insane)

Plain counting finishes every Relaxing board. The higher levels need the player to compare two clues whose 3 x 3 areas overlap. A Tier 1 step compares two clues side by side; a Tier 2 step compares clues two tiles apart. The rule: if clue A needs N more filled tiles than clue B and A has exactly N unknown tiles of its own, A's own tiles are filled and B's own are clear.

1. It starts from the smallest board plain counting can finish, then hides more clues in random order.
2. A hide is kept only while plain counting plus Tier 1 and Tier 2 steps still finish the board, so the answer stays unique, and only while the board stays inside its level's range.
3. The range is measured by 16 simulated ordinary players, who use any comparison that works rather than the best one (difficulty benchmark 4, `docs/difficulty-benchmark-4.md`). 15 players in 16 must finish within the level's most overlaps, and at least half must need its fewest. Thoughtful: 1 to 2 Tier 1 steps. Challenging: 3 to 4 Tier 1 steps. Extreme: 1 Tier 2 step and 3 to 6 Tier 1. Insane: 2 Tier 2 steps and 3 to 10 Tier 1. Boards smaller than Small (under 60 tiles) have little room, so there Extreme and Insane may need fewer than 3 Tier 1 steps.
4. Seeds carry a letter after the size (`10x16j#...`: g, h, j, k for the four levels), so a seed replays the same board. The hint button offers an overlap hint (it highlights both clues) before the what-if hint.

After a win, the sheet shows your time (with high scores on) and how many hints and checks you used.

The puzzle menu picks a size and a level. The sizes follow the 10:16 phone ratio: Small 6×10, Medium 8×13, Large 10×16 and Extra large 12×19 (odd heights are rounded to the nearest whole tile), plus Custom, 6 to 30 tiles wide and 6 to 30 tiles high in any rectangle. The levels are Relaxing, Thoughtful, Challenging, Extreme and Insane, and any size works at any level (a Small Extreme, an Extra large Relaxing). Relaxing is set by the board's measured step mix; the other four by how many clue-comparison (overlap) steps the board needs, not by its clue count. A new device starts on Large · Relaxing. Custom can also **Set the clue amount myself** (40% to 65%), which turns the levels off for that board. The app saves the last size, level and custom values; New puzzle keeps the size and level. Best times are kept per size and level. Large boards can need a moment; a progress panel with Cancel appears if generation is slow.

## Accessibility

Target: WCAG 2.2 AA.

- Atkinson Hyperlegible and large, bold tabular clue numbers.
- Color palette roles for page, unknown, filled, clear, grid, accent and numbers. With a season on, its colors and your own take turns, one with each new puzzle. **Lock my color palette** keeps the colors that show now, whatever the themes bring. **Random everything!** picks colors, animations and music from all the game has. Sixteen presets: green (Garden, Meadow, Green T, Pine), blue (Ocean, Nord, Fjord) and mixed teal palettes (Tide, Reef), four cat coats on a light page (Tabby with green eyes, Tuxedo with a red bow tie, Calico, and Siamese with blue eyes), plus Paper, Night and High Contrast.
- 19 contrast ratio checks, including faded clue text on filled, clear and unknown tiles, and warning numbers and borders on each of those states. They use **Clear** / **Not clear** labels. A color palette with a failing essential pair cannot be saved. Auto-fix adjusts colors; High Contrast is the fallback.
- Color is the main state cue. Screen-reader labels always state filled or clear. Optional **Tile marks** add a dot or × for sighted players, and the optional pattern adds texture.
- Full keyboard play, a screen-reader grid with row and column counts, live cell announcements, focus return from dialogs, **Reduce Motion/Animations**, 44px controls, stable board tools, pinch zoom on touch screens, optional zoom buttons, zoom and pan. Pointer multi-select announces the number of tiles changed. The decorative New puzzle animations are skipped when motion is reduced.
- Axe scans cover the game, Settings, the color palette editor, the green, blue and cat-coat presets, Help, High scores, the Win dialog, the share dialog and the mosaic gallery at phone and desktop widths.

A real TalkBack check needs a phone. That was not possible on this machine. It is worth doing after installing the preview.

## PWA and privacy

The app manifest and service worker make the game installable and offline-capable. The current puzzle, settings and high scores stay in local storage on the device, and the finished mosaics in its database (IndexedDB), which has room for thousands. **Back up and restore** in Settings puts the whole game in one file, to keep or to open on another device. There are no accounts, ads, analytics, servers or external requests at runtime, with one exception: **Use the MP3 music** plays the MP3 files from GitHub.

Most sound effects are generated with the Web Audio API. The animals and the yell are real recordings, all public domain or CC0 1.0, trimmed to one call each (see Sound effects). Background music plays from fifty-four local Opus files in `public/music/`: eight everyday tracks and two for Christmas and winter by Shane Ivers, and the rest for the other holidays by Patrick de Arteaga and Kevin MacLeod. **Winter** is the first of the **Holiday themes** in Settings, on at first: it applies a festive pine, cranberry and cream palette, and adds the Christmas tracks, the holiday win effect and the sleigh new-puzzle animation to the standard ones. Uncheck **Also play standard music and animations**, under the list, to leave the standard ones out. Turn it off to return to your saved theme and the standard music and effects. The service worker saves each track the first time it plays, so the first install stays small on a phone connection. After that, the track works offline. Music is off by default and starts only after you turn it on. You can check the tracks that random play may choose, loop the current track, or play a random checked track. Track, volume and playback choices stay on this device.

## Music

Background music is by Shane Ivers (<https://www.silvermansound.com>), used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The audio was converted from the original MP3 files to Opus (about 80 kbps, in `-opus.m4a` files), about a fifth of their size, and the files were renamed. AAC copies are in the [`music-aac` branch](https://github.com/ngcfells/MowzersMosaic/tree/music-aac), and the MP3 files in [`music-mp3`](https://github.com/ngcfells/MowzersMosaic/tree/music-mp3) and [`music-mp3-seasons`](https://github.com/ngcfells/MowzersMosaic/tree/music-mp3-seasons). A device that cannot play Opus, such as an iPhone before iOS 17, uses the AAC ones on its own, from the web; any player can choose either with **Music format** in Settings, or download them all from there.

- **Happy Clappy Ukulele** — Shane Ivers
- **The Cutest Bunny** — Shane Ivers
- **Outdoors in Summer** — Shane Ivers
- **Le Croissant** — Shane Ivers
- **Rendezvous** — Shane Ivers
- **La Pompe du Trompe** — Shane Ivers
- **Streetlight Serenade** — Shane Ivers
- **What a Wonderful Day** — Shane Ivers (every day, and Christmas)
- **Frosty Forest** — Shane Ivers (holiday)
- **March of The Elves** — Shane Ivers (holiday)
- **Karibu Watu Wangu** — Patrick de Arteaga, <https://patrickdearteaga.com> (Kwanzaa)
- **Kumasi Groove** — Kevin MacLeod, <https://incompetech.com> (Kwanzaa)
- **Winter Chimes** — Kevin MacLeod, <https://incompetech.com> (Winter)
- **Lachaim** — Kevin MacLeod, <https://incompetech.com> (Hanukkah)
- **Deck the Halls B**, **Folk Round** — Kevin MacLeod, <https://incompetech.com> (Yule)
- **There is Romance** — Kevin MacLeod, <https://incompetech.com> (Valentine’s Day)
- **Fife and Drum**, **Americana** — Kevin MacLeod, <https://incompetech.com> (Presidents’ Day)
- **Galway**, **Fiddles McGinty** — Kevin MacLeod, <https://incompetech.com> (St. Patrick’s Day)
- **Shenyang** — Kevin MacLeod, <https://incompetech.com> (Chinese New Year)
- **Island Meet and Greet** — Kevin MacLeod, <https://incompetech.com> (Summer)
- **Disco con Tutti** — Kevin MacLeod, <https://incompetech.com> (Pride)
- **Fig Leaf Rag** — Kevin MacLeod, <https://incompetech.com> (Juneteenth)
- **Minstrel Guild** — Kevin MacLeod, <https://incompetech.com> (Midsummer)
- **Waunobe March** — Kevin MacLeod, <https://incompetech.com> (Independence Day)
- **Fireflies and Stardust** — Kevin MacLeod, <https://incompetech.com> (Independence Day)
- **Hep Cats** — Kevin MacLeod, <https://incompetech.com> (International Cat Day)
- **Autumn Day** — Kevin MacLeod, <https://incompetech.com> (Fall)
- **Monster Promenade** — Kevin MacLeod, <https://incompetech.com> (Halloween)
- **Graveyard Shift** — Kevin MacLeod, <https://incompetech.com> (Halloween)
- **Del Rio Bravo** — Kevin MacLeod, <https://incompetech.com> (Día de los Muertos)
- **Vadodora** — Kevin MacLeod, <https://incompetech.com> (Diwali)
- **Cattails** — Kevin MacLeod, <https://incompetech.com> (Thanksgiving)
- **DarxieLand** — Kevin MacLeod, <https://incompetech.com> (Mardi Gras)
- **Desert City** — Kevin MacLeod, <https://incompetech.com> (Nowruz)
- **Naraina** — Kevin MacLeod, <https://incompetech.com> (Holi)
- **Journey To Ascend** — Kevin MacLeod, <https://incompetech.com> (Songkran)
- **Cortosis** — Kevin MacLeod, <https://incompetech.com> (May the Fourth)
- **Space Jazz** — Kevin MacLeod, <https://incompetech.com> (May the Fourth)
- **Peppy Pepe** — Kevin MacLeod, <https://incompetech.com> (Cinco de Mayo)
- **Guzheng City** — Kevin MacLeod, <https://incompetech.com> (Dragon Boat Festival)
- **Senbazuru** — Kevin MacLeod, <https://incompetech.com> (Tanabata)
- **Ishikari Lore** — Kevin MacLeod, <https://incompetech.com> (Obon)
- **Ripples** — Kevin MacLeod, <https://incompetech.com> (Mid-Autumn Festival)
- **Enchanted Journey** — Kevin MacLeod, <https://incompetech.com> (Loy Krathong)
- **Frozen Star** — Kevin MacLeod, <https://incompetech.com> (Saint Lucia’s Day)
- **Nu Flute** — Kevin MacLeod, <https://incompetech.com> (Lantern Festival)
- **Finding Movement** — Kevin MacLeod, <https://incompetech.com> (Hanami)
- **Mountain Emperor** — Kevin MacLeod, <https://incompetech.com> (Setsubun)
- **In Your Arms** — Kevin MacLeod, <https://incompetech.com> (New Year’s)
- **With Regards** — Kevin MacLeod, <https://incompetech.com> (Memorial Day)
- **Crossing the Divide** — Kevin MacLeod, <https://incompetech.com> (Veterans Day)

Attribution: Music by Shane Ivers - <https://www.silvermansound.com> (CC BY 4.0). The license text is in `public/music/CC-BY-4.0.txt`, and the sources and per-track credits are in `public/music/CREDITS.txt`.

## Sound effects

Twenty recordings, all public domain or [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): the cow by **spurioustransients**, the goat by **stephan**, the neigh by **Hü**, the gallop by **Bruno Auzet**, the yell by **Sheb Wooley** from the Sunset Editorial library (University of Southern California), the biplane by **craigsmith**, the slap by **olehenriksen**, the mice by **sagetyrtle**, the frightened cat by **Heismark**, the purr by **Mysid**, and the happy cats and kittens by **alizardguy**, **steffcaffrey**, **MBPL**, **Sadiquecat**, **jsbarrett**, **dreamstobecome**, **Breviceps**, **fthgurdy** and **CatPhony**. Each is trimmed to one call, levelled and converted to mono MP3; the app varies the pitch so a herd does not sound like one animal. Sources and changes are in `public/sounds/CREDITS.txt`, and the license text is in `public/sounds/CC0-1.0.txt`. The other sound effects are generated with the Web Audio API. Cats that are glad meow, trill or chatter, with the recordings of a kind in turn (`VOICE_TURNS` in `src/audio/engine.ts`); the frightened yowl is only for a cat that is startled, falls or is carried off.

## Credits

Icons are from [game-icons.net](https://game-icons.net), used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/):

- Musical notes, Sound on, Palette, Settings knobs, Check mark — Delapouite
- Hearing disabled — Skoll
- Trophy, Cross mark and Flag — Lorc
- Help — sbed

The SVG colors and accessibility attributes were changed; the artwork paths are unchanged.

Atkinson Hyperlegible is by the Braille Institute of America, used under the SIL Open Font License 1.1. The license is in `public/fonts/OFL.txt`.

## Made with AI

AI, through agentic engineering, was used in creating this app and its assets. The music, the recorded sounds, the icons and the fonts are by the people credited above.

## Inspiration

Mosaic is a puzzle in [Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/mosaic.html), contributed by Didi Kohen with colour design by Michal Shomer. Fill-a-Pix, also called Mosaic, was invented by Trevor Truran and developed by Conceptis Ltd. Mowzer’s Mosaic is an independent implementation inspired by their work. It is not affiliated with or endorsed by Simon Tatham, Didi Kohen, Michal Shomer, Trevor Truran, Conceptis Ltd. or Puzzler Media.

- [Mosaic in Simon Tatham's Portable Puzzle Collection](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/mosaic.html)
- [Conceptis Fill-a-Pix history](https://www.conceptispuzzles.com/index.aspx?uri=puzzle/fill-a-pix/history)
- [Conceptis Fill-a-Pix rules](https://www.conceptispuzzles.com/index.aspx?uri=puzzle/fill-a-pix/rules)
- [Puzzler Mosaic puzzle guide](https://www.puzzler.com/puzzles-a-z/mosaic)

No code, artwork or text from Fill-a-Pix or another fill-a-pix app is included. The name and rules are credited to their creators.
