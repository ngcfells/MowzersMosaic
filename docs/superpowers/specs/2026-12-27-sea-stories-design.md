# A story of its own for every win under the sea

Status: approved by the owner on 2026-12-27. Winter is drawn; the other seasons follow, one season at a time.

**Why** (owner, 2026-12-27): elements may be reused, "the animations, particularly the under the sea ones should not be the same thing over and
over just with different sprites/dolls".

**What is wrong today.** 56 holiday wins go through `playUnderSea` (`src/ui/season-kit.ts`). In all of them the crabs and the snail cat walk in, hop five
times on their spots and walk out (`cheerPaths`), while other things stand on the floor or drift by. Only 3 change who comes. The hats and the props differ, the story does not.

**What stays.** The painted sea art, the water, the words, the sea folk with their looks and gait, and what the owner settled: only the snail cat,
cat-faced fish and other sea creatures; no menorah, kinara or ofrenda in the water; no hats on holidays of faith; the cowfish of Setsubun, the
moon jellies of Obon, the pulsing Xenia of Hanami, the sinking pearl of New Year's.

**How.** `playUnderSea` keeps the water, the props and the words, and takes a `story` that moves the sea folk with `track`, as the dailies do.
`cheerPaths` stays only for the everyday reef win. Shared movements go in one parts box (swim a path, carry, ride, dig, peek out of a shell, hand
over, ride a current, a school that forms a shape). A story ends in its own picture, never in a row of three that hops.

**The rule for a story:** told in one sentence without naming the holiday, it must not fit another row of this list. A test keeps the count: no win under the sea uses `cheerPaths`, apart from the everyday one.

## Winter

| Holiday | Story |
|---|---|
| Winter | The snail cat's shell slides down a slope of white sand like a sled, faster and faster, and stops in a soft pile with only its eyes out |
| Hanukkah | A painted dreidel spins down through the water, slower and slower; all wait to see how it falls, and its coins sink to each of them in turn |
| Kwanzaa | A drum calls and is answered: each beat sends a ring through the water, and a new animal comes in with each answer |
| Chinese New Year | Many fish swim in one line under a long cloth and become a dragon that winds over the whole page after a pearl |
| Boxing Day | A hermit crab gives its old shell on to a smaller one, which gives its own on, down to the smallest, who had none |
| Lantern Festival | Dark water; one jelly lights, touches the next, and the light goes from jelly to jelly until the page glows |
| Saint Lucia's Day | The pearl crab walks slowly out of a dark cave with a crown of light, and the cave lights up behind her as she passes |
| New Year's | The great pearl sinks notch by notch as all look up; it lands in an open shell, and the feather stars burst open |
| Setsubun | Horned cowfish sneak in; the crabs throw beans that sink far too slowly, so the cowfish stroll away and eat them |
| Día de los Tres Reyes | Three seahorses follow a starfish over hills and valleys of the sea floor, and leave something small beside a sleeping shell |

## Spring

| Holiday | Story |
|---|---|
| Valentine's Day | The two crabs walk toward each other from both edges with a rose anemone each, too shy to look, and bump into each other backwards |
| Mardi Gras | A float drawn by a turtle comes by, and the folk on it toss beads that the anemones on the floor catch on their arms |
| Presidents' Day | A school of fish tries to pose as a face in profile; one small fish is always out of place, then becomes the nose |
| Holi | Clouds of color puff up from the floor one by one; who swims through a cloud comes out in that color |
| St. Patrick's Day | The grumpy crab follows a trail of coins, picks up each one, and the last is the shell of the snail cat, who walks off with it |
| Nowruz | The folk leap in turn over a row of glowing red corals, each in its own way, and leave the pale color of winter behind |
| Hanami | Everyone lies on their back under the pulsing Xenia and only looks up, while petals come down; one lands on the grumpy crab, who lets it |
| April Fools | A rock gets up and walks: an octopus. So does the next rock, and then the sea floor itself |
| Passover | The water parts to both sides and leaves a dry path; the folk cross it quietly, with fish looking in from both walls |
| Easter | An egg hunt: eggs look just like the pebbles, and the last one hatches into a tiny seahorse |
| Songkran | Fish that spit arch water at each other through one big bubble of air, until it bursts and all are wet anyway |
| Earth Day | A bare broken reef is planted piece by piece, grows, and fish come to live in it |
| May the Fourth | As it is, its scene being a story already, but its folk get parts in it instead of a row |
| Cinco de Mayo | A band: each plays a shell instrument in turn, and the sea fans on the floor sweep like wide skirts |
| Mother's Day | A mother octopus counts her little ones; one is missing, and it sits on her head |
| Vesak | Lotus lights open slowly on the surface above, seen from below, and their light comes down in still beams. No joke |
| Memorial Day | A small boat's wreath of flowers rests on the surface; one animal after the other comes, stops, and stays in silence |

## Summer

| Holiday | Story |
|---|---|
| Summer | A beach day upside down: the folk bathe in the sun on the floor, and a wave of air rolls over their towels |
| Dragon Boat | A race of two long sea slugs with a drummer on each; a third crosses the line first, asleep |
| Pride | Garden eels rise from the sand one after the other, each in its color, until the row waves as one flag |
| Juneteenth | A whale's song is heard far off and grows; the folk stop to listen, and the whale passes over all of them, free |
| Father's Day | A father seahorse opens his pouch, and out come far more little ones than could fit |
| Midsummer | They wind weed around a tall coral and dance about it, in front of it and behind it |
| Independence Day | Lights shoot up from tube worms and open as jellies, which sink again as sparks |
| Tanabata | Two starfish on two cliffs; little fish line up between them as a bridge, and they meet halfway |
| International Cat Day | A cat-faced fish is seen in every dark hole in the rock, two eyes at a time; then all come out for one shrimp |
| Obon | Moon jellies come up from the deep, dance once around in a ring, and go slowly back down into the dark |

## Fall

| Holiday | Story |
|---|---|
| Fall | Leaves sink from above; a current gathers them into a heap, and the snail cat goes through it and comes out wearing one |
| Labor Day | A cleaning shop: a queue of big fish, and shrimps that scrub them one by one; then the shop shuts and the shrimps lie down |
| Rosh Hashanah | A conch is blown; its sound goes out as slow rings, and each ring opens the flowers of the floor a little further away |
| Mid-Autumn Festival | The moon shines on the surface as a wobbling disc; all rise to it, touch it, and it breaks into rings and comes together again |
| Chuseok | Hand in hand in a big ring that turns, closes in and opens, and little fish slip in under the arms |
| Navratri | Two rings that turn against each other and clap shells each time they meet, quicker with each round |
| First Responders Day | A little fish is caught in weed; a light comes through the murk, and three helpers free it, each with its own tool |
| Halloween | Something huge with glowing eyes comes near in the dark; it is one tiny shrimp in front of a lamp fish |
| Día de los Muertos | Rays glide in over a path of orange petals to their waiting family, circle once with them, and settle beside them |
| Diwali | Lamps go down the steps of a rock one after another, and each lights up a small home with someone in it |
| Veterans Day | A row stands still as a flag of weed is raised; an old turtle goes slowly by, and each bows as it passes |
| Loy Krathong | Seen from below: little baskets with lights float over the surface, and their light wanders over the floor |
| Thanksgiving | Everyone brings something to a flat rock, there is no room for the last one, and all move up |

## Holidays of no season

| Holiday | Story |
|---|---|
| Ramadan and Eid | The new moon is seen through the surface by the smallest one first; one after the other looks up to where it points |
| Eid al-Adha | What there is is shared out in three equal parts, and each part is carried another way: home, to friends, to one in need |
| Galungan | Tall bowed sea whips rise on both sides and make a road, and a quiet procession goes along it |
| Friday the 13th | Thirteen black cat-faced fish swim by, one drops a coin, and it sinks onto the sleeping grumpy crab: heads |
| Birthday | A puffer fish is to blow out the candles, takes a breath, grows, and drifts up and away like a balloon |
| Festivus | Arm wrestling at a flat rock: crab after crab loses to a small shrimp |

## Batches

Six batches by season, each shown in pictures on phone and wide page, tested and released on its own. The checks are those of every scene: pictures looked
at for rude shapes, `daily-moments`-like test of the key times for sea stories too, reduced motion unchanged.
