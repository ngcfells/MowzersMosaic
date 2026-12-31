/**
 * The other seven of fall's holidays under the sea, each with a story of its own (docs/superpowers/specs/2026-12-27-sea-stories-design.md):
 * Navratri, First Responders Day, Halloween, Día de los Muertos, Diwali, Veterans Day and Loy Krathong. Those of a faith end without
 * words, and nobody wears a hat in them.
 */
import { clamp, lerp } from '../../math';
import type { CelebrationContext } from '../../ui/celebrations';
import { artWide, glowingGrowth, paintedHat, seaArt, seaGlow, seaGrowth, seaPile, seaThing } from '../../ui/sea-art';
import { animate } from '../../ui/scenes';
import type { Random } from '../../ui/season-kit';
import { playSeaStory, type Actor } from '../../ui/sea-story';
import { IN, OUT, SOFT, type Key } from '../../ui/track';
import { faced } from './fall-sea';
import { HALLOWEEN_GREETING } from './halloween';
import { SEA_MARIGOLDS } from './muertos';
import { RESPONDER_THANKS } from './responders';
import { VETERAN_THANKS } from './veterans';

const range = <T>(count: number, make: (index: number) => T): T[] => Array.from({ length: count }, (_, index) => make(index));
const FOLK = ['grumpy', 'snail', 'pearl'] as const;

/* ---------- Navratri: two rings ---------- */

export function playNavratriSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 8800 }, (sea) => {
    sea.dark('26 8 48', 0.5, 3);
    const [start, stop] = [1500, 7500];
    const middle = { x: sea.x(0.5), y: sea.floor - sea.room * 0.24 };
    const reach = Math.min(sea.width * 0.41, sea.room);
    const deep = sea.room * 0.22;
    const tall = sea.unit * 0.56;
    // The light in the middle, which they dance around.
    sea.stand(seaThing('sea-pillar', 0.5, 0.36));
    const flame = { x: middle.x, y: sea.floor - sea.room * 0.44 };
    sea.light(sea.room * 1.1, '255 190 90', 0.7, 4).go([300, { ...flame, o: 0 }], [1300, { o: 1 }], [9400, {}]).does([{ transform: 'none' }, { transform: 'scale(1.1)' }, { transform: 'none' }], 0, 760, 12, 'ease-in-out');
    sea.art('jelly-gold', sea.room * 0.13, 'middle', '', 5).go([300, { ...flame, o: 0 }], [1300, { o: 1 }], [9400, {}]).breathe(900);
    // How far the rings have turned against each other: slow at first, then quicker with each round.
    const turned = (at: number) => {
      const share = clamp((at - start) / (stop - start), 0, 1);
      return Math.PI * (0.9 * share + 3.1 * share ** 2.1);
    };
    const inner: Actor[] = [sea.folk('grumpy', 0.54, 6), sea.art('octopus', tall, 'foot', '', 6), sea.folk('pearl', 0.52, 6), sea.art('hermit', tall, 'foot', '', 6)];
    const outer: Actor[] = [sea.folk('snail', 0.46, 6), sea.art('shrimp', tall * 0.86, 'foot', '', 6), sea.art('cowfish', tall * 0.7, 'foot', '', 6), sea.art('turtle', tall * 0.62, 'foot', '', 6)];
    const moments = range(73, (step) => lerp(start, stop, step / 72));
    const spot = (ring: 0 | 1, index: number, at: number) => {
      const angle = (index / 4) * Math.PI * 2 + (ring ? -Math.PI / 4 - turned(at) / 2 : turned(at) / 2);
      const far = ring ? 1 : 0.56;
      const near = (Math.sin(angle) * far + 1) / 2;
      return { angle, near, x: middle.x + Math.cos(angle) * reach * far, y: middle.y + Math.sin(angle) * deep * far, s: lerp(0.68, 1.06, near) };
    };
    for (const [ring, dancers] of ([inner, outer] as const).entries()) {
      for (const [index, who] of dancers.entries()) {
        const at = (when: number) => spot(ring as 0 | 1, index, when);
        const pose = (when: number) => {
          const { x, y, s } = at(when);
          return { x, y, s };
        };
        who.go([300 + index * 90, { ...pose(start), o: 0 }], [900 + index * 90, { o: 1 }], ...moments.map((when): Key => [when, pose(when)]), [9400, {}]);
        animate(who.box, moments.map((when) => ({ zIndex: 4 + Math.round(at(when).near * 4), easing: 'step-end' })), start, stop - start);
        who.face(who === outer[2] ? -1 : 1);
        who.does([{ transform: 'none' }, { transform: 'translateY(-8%) rotate(4deg)' }, { transform: 'none' }, { transform: 'translateY(-8%) rotate(-4deg)' }, { transform: 'none' }], start, 620, Math.floor((stop - start) / 620));
      }
    }
    // Each time the rings stand face to face, all of them clap their shells: a spark between every two.
    for (let step = 0; step < moments.length * 6; step += 1) {
      const [from, to] = [lerp(start, stop, step / (moments.length * 6)), lerp(start, stop, (step + 1) / (moments.length * 6))];
      const quarter = (at: number) => Math.floor((turned(at) + Math.PI / 4) / (Math.PI / 2));
      if (quarter(to) === quarter(from)) continue;
      sea.say('tok', from);
      sea.say('candle', from + 40);
      for (const index of range(4, (one) => one)) {
        const one = spot(0, index, from);
        const place = { x: middle.x + Math.cos(one.angle) * reach * 0.78, y: middle.y + Math.sin(one.angle) * deep * 0.78 - tall * 0.5 };
        const light = ['255 226 120', '255 150 190', '150 240 220', '255 180 90'][(index + quarter(from)) % 4]!;
        sea.light(tall * 1.1, light, 1, 8).go([from - 30, { ...place, s: 0.2, o: 0 }], [from + 40, { s: 0.8, o: 1 }, OUT], [from + 420, { s: 1.3, o: 0 }]);
        const shell = sea.art('shell-candy', tall * 0.26, 'middle', 'filter:sepia(0.7) saturate(1.8)', 8);
        const twin = sea.art('shell-candy', tall * 0.26, 'middle', 'filter:sepia(0.7) saturate(1.8)', 8);
        for (const [side, clap] of [[-1, shell], [1, twin]] as const) {
          clap.go([from - 200, { x: place.x + side * tall * 0.32, y: place.y, r: side * 40, o: 0 }], [from - 120, { o: 1 }, IN], [from, { x: place.x + side * tall * 0.07 }, OUT], [from + 220, { x: place.x + side * tall * 0.3 }], [from + 320, { o: 0 }]);
        }
      }
    }
    // Then they stand. The shrimp polishes the shell that it clapped with.
    const [polisher, stands] = [outer[1]!, spot(1, 1, stop)];
    const held = { x: stands.x + polisher.width * stands.s * 0.36, y: stands.y - polisher.height * stands.s * 0.24 };
    sea.art('shell-candy', tall * 0.36, 'middle', 'filter:sepia(0.7) saturate(1.8)', 8).go([stop, { ...held, o: 0 }], [stop + 150, { o: 1 }], [9400, {}]);
    sea.scrub(polisher, held.x, held.y, tall * 0.3, stop + 200, 800, false);
    // Small lights go up from the middle, one for each of the nine nights.
    for (const index of range(9, (one) => one)) {
      const from = stop + 100 + index * 60;
      sea.light(sea.unit * 0.22, ['255 206 90', '255 150 190', '170 230 255'][index % 3]!, 1, 6).go([from, { ...flame, o: 0 }], [from + 150, { o: 1 }, OUT], [9400, { x: sea.x(0.1 + index * 0.1), y: sea.y(0.86 + Math.sin((index / 8) * Math.PI) * 0.1 + random() * 0.02) }]);
    }
  }, random);
}

/* ---------- First Responders Day: the little one in the weed ---------- */

export function playRespondersSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: RESPONDER_THANKS, words: 'is-responders', wordsAt: 6000, ms: 8800 }, (sea) => {
    const [seen, comes, cuts, free] = [900, 1900, 3700, 5100];
    // Murk over all of it, which lifts when it is over.
    const murk = sea.dark('24 44 40', 0.72, 4);
    animate(murk, [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0.12 }], 0, 9000);
    const at = { x: sea.x(0.5), y: sea.y(0.42) };
    const long = sea.unit * 0.42;
    const little = sea.fish(5, long, 6);
    // In a color of its own: others of its kind swim by.
    little.box.style.filter = 'hue-rotate(70deg) saturate(1.7) brightness(1.1)';
    little.face(-1, free + 1100).go([200, { ...at, o: 0 }], [700, { o: 1 }], [free, {}, OUT], [free + 500, { y: at.y - sea.room * 0.24 }, SOFT],
      ...range(17, (step): Key => {
        const angle = -Math.PI / 2 + (step / 16) * Math.PI * 2;
        return [free + 700 + step * 120, { x: at.x + Math.cos(angle) * sea.width * 0.26, y: sea.y(0.62) + Math.sin(angle) * sea.room * 0.1 }];
      }), [9400, {}]);
    little.does([{ transform: 'none' }, { transform: 'translateX(-9%) rotate(-10deg)' }, { transform: 'translateX(9%) rotate(9deg)' }, { transform: 'none' }], seen, 330, Math.round((cuts - seen) / 330));
    for (const call of [seen, seen + 800]) {
      sea.bubbles(at.x, at.y - long * 0.3, call, 4, 9);
      sea.ring(at.x, at.y, call, long * 3, '255 226 190', 1000);
    }
    // Five strands about it, each in two parts: the upper one goes when it is cut.
    const tall = sea.room * 0.66;
    for (const index of range(5, (one) => one)) {
      const x = at.x + (index - 2) * long * 0.3;
      const lean = (index % 2 ? 1 : -1) * 9;
      const cut = cuts + index * 260;
      const weed = (part: string, d: string) => `<svg viewBox="0 0 40 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="${d}" fill="none" stroke="#173f2a" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${part}" stroke-width="8" stroke-linecap="round"/></svg>`;
      const color = ['#3f8a4c', '#5aa352', '#2f7a50'][index % 3]!;
      const half = tall * 0.5;
      sea.add(weed(color, 'M20 198 C2 150 38 110 18 60 C12 40 26 20 20 2'), long * 0.36, half, 'foot', index % 2 ? 7 : 5).go([100, { x, y: sea.floor, r: lean * 0.3, o: 0 }], [500, { o: 1 }], [cut, {}, OUT], [cut + 500, { r: lean, sy: 0.72 }], [9400, {}]);
      sea.add(weed(color, 'M20 198 C38 160 0 120 22 80 C36 50 8 30 20 2'), long * 0.36, half, 'foot', index % 2 ? 7 : 5).go([100, { x, y: sea.floor - half, r: lean * 0.3, o: 0 }], [500, { o: 1 }], [cut, {}, OUT], [cut + 300, { r: lean * 4 }, IN], [cut + 1300, { x: x + lean * 6, y: sea.floor, r: lean * 9.5 }], [cut + 2100, { o: 0 }]);
      sea.say('shutter', cut);
    }
    // Three helpers: one holds the light, one cuts, one lifts it out.
    const cap = paintedHat('hat-cap');
    const reach = Math.max(sea.unit * 0.74, long * 1.4);
    const lamp = sea.folk('pearl', 0.78, 7, cap);
    const stands = Math.min(sea.width - sea.unit * 0.42, at.x + reach * 1.25);
    lamp.face(-1).go([comes, { x: sea.width + sea.unit, y: sea.floor }], [cuts - 600, { x: stands }, OUT], [9400, {}]).walk(comes, cuts - comes - 600).lookUp(cuts - 400, free + 900, 6);
    const hand = lamp.height * 0.82;
    const bright = sea.size(0.24, artWide('jelly-lantern'), 0.2);
    const lantern = sea.art('jelly-lantern', bright, 'middle', '', 8);
    lantern.wear(seaGlow('255 226 140', 'inset:-60%', 0.8), false);
    const shift = lamp.width * 0.42;
    lantern.go([comes, { x: sea.width + sea.unit - shift, y: sea.floor - hand }], [cuts - 600, { x: stands - shift }, OUT], [9400, {}]).breathe(1300);
    sea.light(sea.room * 1.1, '255 236 170', 0.62, 4).go([comes, { x: sea.width + sea.unit, y: at.y, o: 0.9 }], [cuts - 600, { x: at.x + long * 0.6 }, OUT], [free + 600, {}], [free + 1600, { o: 0 }]);
    const cutter = sea.folk('grumpy', 0.82, 8, cap);
    const near = Math.max(sea.unit * 0.42, at.x - reach);
    cutter.face(1).go([comes + 400, { x: -sea.unit, y: sea.floor }], [cuts - 200, { x: near }, OUT], [9400, {}]).walk(comes + 400, cuts - comes - 700);
    cutter.does([{ transform: 'none' }, { transform: 'translate(7%, -3%) rotate(9deg)' }, { transform: 'none' }], cuts - 100, 260, 5);
    const lifter = sea.art('turtle', sea.size(0.24, artWide('turtle'), 0.4), 'middle', '', 7);
    lifter.wear(`<div style="position:absolute;left:72%;top:-14%;width:30%;height:${(30 * artWide('turtle') * (52 / 60)).toFixed(1)}%;transform:rotate(8deg)">${cap}</div>`);
    lifter.face(1).swim(1200).go([comes + 700, { x: -sea.unit, y: sea.y(0.86) }], [cuts + 500, { x: at.x - lifter.width * 0.62, y: at.y - long * 0.2 }, SOFT], [free, {}, OUT], [free + 500, { y: at.y - sea.room * 0.22, r: -8 }, SOFT], [free + 1300, { x: sea.x(0.2), y: sea.y(0.88), r: 0 }], [9400, {}]);
    for (const [index, who] of [cutter, lamp].entries()) who.hop(free + 700 + index * 130, 4, 12);
    sea.say('horn', comes);
    sea.say('jingle', free + 200);
  }, random);
}

/* ---------- Halloween: what came out of the dark ---------- */

export function playHalloweenSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: HALLOWEEN_GREETING, words: 'is-halloween', wordsAt: 5700, ms: 8600 }, (sea) => {
    const [comes, near, shrinks, small] = [1300, 4000, 4500, 5000];
    sea.dark('6 6 22', 0.74, 3);
    sea.stand(
      seaPile([{ name: 'sea-pillar', scale: 0.66 }, faced('pumpkin-sponge', 0.92)], 0.07, 0.46),
      seaPile([faced('pumpkin-brain'), faced('pumpkin-urchin', 0.66)], 0.93, 0.36),
    );
    // Its lamp hangs far at our right, and it is so near the lamp that its shadow fills the sea.
    const spot = { x: sea.x(sea.width > 700 ? 0.7 : 0.72), y: sea.floor - sea.room * 0.02 };
    const tiny = sea.unit * 0.52;
    const huge = Math.min(sea.room * 0.98, sea.width * 0.95);
    const lampSize = sea.room * 0.24;
    const lamp = { x: spot.x + tiny * 0.3, y: spot.y - tiny * 1.35 };
    const lit = sea.light(sea.room * 1.5, '190 255 170', 0.6, 4);
    lit.go([comes - 500, { x: spot.x, y: sea.y(0.42), o: 0 }], [comes + 600, { o: 0.85 }], [small + 500, { o: 1 }], [9200, {}]);
    const shadow = sea.add(seaArt('shrimp', 'filter:brightness(0) opacity(0.9)'), huge * artWide('shrimp'), huge, 'foot', 5);
    // Two eyes burn in it.
    shadow.wear(range(2, (eye) => `<i style="position:absolute;left:${62 + eye * 10}%;top:${55 + eye * 3}%;width:6.5%;height:9%;border-radius:50%;background:radial-gradient(circle,#fffbd0 0 25%,#ffd23c 45%,#ff7a1a 75%);box-shadow:0 0 ${(huge * 0.05).toFixed(0)}px #ff9a2a"></i>`).join(''));
    const mid = sea.x(sea.width > 700 ? 0.6 : 0.56);
    shadow.face(-1);
    shadow.go([comes, { x: sea.width + huge * 0.7, y: sea.floor, s: 0.86, o: 0 }], [comes + 500, { o: 0.92 }], [near, { x: mid, s: 1 }, OUT], [shrinks, {}, IN], [small, { x: spot.x, y: spot.y, s: tiny / huge }], [small + 60, { o: 0 }]);
    shadow.does([{ transform: 'none' }, { transform: 'translateY(-2%) rotate(-2deg)' }, { transform: 'none' }, { transform: 'translateY(-2%) rotate(2deg)' }, { transform: 'none' }], comes, 900, 3);
    // They go together into the corner, as small as they can, and shake.
    for (const [index, folk] of FOLK.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.62 : 0.7, 7 - index, paintedHat('hat-witch'));
      const first = sea.x([0.2, 0.44, 0.7][index]!);
      const corner = Math.max(sea.unit * 0.36, sea.x(0.1)) + index * sea.unit * 0.36;
      const flees = 2300 + (2 - index) * 230;
      who.go([200 + index * 100, { x: first, y: sea.floor, o: 0 }], [800, { o: 1 }], [flees, {}, SOFT], [flees + 700, { x: corner }], [near - 200, {}, OUT], [near + 100, { sy: 0.72, sx: 1.08 }], [small + 500, {}, OUT], [small + 800, { sy: 1, sx: 1 }], [small + 1000, {}, SOFT], [small + 1900, { x: corner + sea.unit * (0.1 + index * 0.16) }], [9200, {}]);
      who.face(index === 0 ? -1 : 1, ...(index === 0 ? [1700] : [])).walk(flees, 700);
      who.does([{ transform: 'none' }, { transform: 'translateX(-3%)' }, { transform: 'translateX(3%)' }, { transform: 'none' }], flees + 800, 130, Math.floor((small - flees - 800) / 130));
      who.fright(flees - 260, small + 900).hop(small + 2000 + index * 90, 4, 14, 380);
    }
    // There it is.
    const shrimp = sea.art('shrimp', tiny, 'foot', '', 8);
    // It only wanted to clean the pumpkins.
    const pumpkin = sea.x(0.93) - sea.room * 0.1;
    const cleans = Math.max(spot.x, pumpkin - shrimp.width * 0.42);
    shrimp.face(-1, small + 1650).go([small - 40, { ...spot, o: 0 }], [small + 40, { o: 1 }], [small + 1900, {}, SOFT], [small + 2250, { x: cleans }], [9200, {}]).hop(small + 700, 2, 26, 460);
    sea.scrub(shrimp, cleans + shrimp.width * 0.42, spot.y - tiny * 0.3, tiny * 0.6, small + 2280, 1000);
    const lantern = sea.art('jelly-lantern', lampSize, 'middle', 'filter:hue-rotate(80deg) brightness(1.1)', 5);
    lantern.go([small - 300, { x: lamp.x + sea.unit * 0.42, y: lamp.y, o: 0 }], [small + 200, { o: 1 }], [9200, {}]).breathe(1500);
    sea.ring(spot.x, spot.y - tiny * 0.4, small, sea.unit * 1.6, '210 255 190', 900);
    for (const index of range(8, (one) => one)) {
      const x = sea.x((index + random()) / 8);
      sea.bubbles(x, sea.y(random() * 0.5), 600 + index * 700, 2, 8);
    }
    sea.say('spook', comes + 200, 3000);
    sea.say('rumble', 2400);
    sea.say('pop', small);
    sea.say('squeak', small + 700, small + 1200);
  }, random);
}

/* ---------- Día de los Muertos: the way of petals ---------- */

/** Its lower wing is a picture of its own, so that it can beat. */
const RAY = `<div style="position:relative;width:100%;height:100%">${seaArt('ray', 'position:absolute;inset:0;width:100%;height:100%')}<div class="ray-wing" style="position:absolute;inset:0;transform-origin:59% 48%">${seaArt('ray-wing', 'width:100%;height:100%')}</div></div>`;

export function playMuertosSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 9400 }, (sea) => {
    sea.dark('28 10 34', 0.55, 3);
    sea.stand(...SEA_MARIGOLDS.filter(([, at]) => at > 0.5 || sea.width > 700).map(([name, at, height, head, tint], index) => glowingGrowth(name, at, height, index, '255 196 104', head, 1.05, tint)));
    const home = sea.x(sea.width > 700 ? 0.68 : 0.66);
    const [petals, comes, rings, settles] = [500, 1900, 3900, 6700];
    // The petals light up one after the other, from the edge of the page to those who wait.
    const count = clamp(Math.round(sea.width / 11), 30, 90);
    for (const index of range(count, (one) => one)) {
      const share = index / (count - 1);
      const at = petals + share * 1500;
      const x = lerp(-10, home - sea.unit * 0.5, share);
      const y = sea.floor - sea.room * (0.035 + Math.sin(share * Math.PI * 2) * 0.02) + (random() - 0.5) * sea.room * 0.07;
      const wide = sea.unit * lerp(0.07, 0.11, random());
      sea.add(`<i style="position:absolute;inset:0;border-radius:60% 40% 60% 40%;background:${['#ffa51f', '#ff8412', '#ffc23d'][index % 3]};box-shadow:0 0 9px rgb(255 170 60 / 0.75)"></i>`, wide, wide * 0.62, 'middle', 5).go([at, { x, y: y - 26, r: random() * 180, o: 0 }], [at + 420, { y, o: 1 }, OUT], [10000, {}]);
    }
    const waits = FOLK.map((folk, index) => {
      const who = sea.folk(folk, folk === 'snail' ? 0.5 : 0.58, 6);
      const x = home + (index - 1) * sea.unit * 0.5;
      who.go([200, { x, y: sea.floor, o: 0 }], [900, { o: 1 }], [10000, {}]).face(-1).breathe(2300 + index * 160);
      who.lookUp(rings - 300, settles - 200, 8);
      return x;
    });
    // Three come: two large and one small. They go once around their own, and lie down beside them.
    const middle = { x: home, y: sea.y(0.5) };
    const reach = Math.min(sea.width * 0.3, sea.room * 0.6);
    const beds = [waits[0]! - sea.unit * 0.86, Math.min(waits[2]! + sea.unit * 0.8, sea.width - sea.unit * 0.4), waits[0]! - sea.unit * 1.5];
    for (const index of range(3, (one) => one)) {
      const tall = sea.size(0.34, artWide('ray'), 0.46) * [1, 0.88, 0.56][index]!;
      const late = index * 330;
      const ray = sea.add(RAY, tall * artWide('ray'), tall, 'middle', 7);
      ray.wear(seaGlow('255 200 120', 'inset:-10% 0', 0.5), false);
      const turn = (share: number) => {
        const angle = Math.PI + share * Math.PI * 2;
        return { x: middle.x + Math.cos(angle) * reach, y: middle.y + Math.sin(angle) * sea.room * 0.24, r: Math.sin(share * Math.PI * 2) * -14, s: lerp(1, 0.8, (1 - Math.sin(angle)) / 2) };
      };
      // Nose first: to our right over the top of the ring, and back along its near side.
      const first = turn(0);
      const left = rings + late;
      const ends = settles + late;
      const bed = { x: Math.max(beds[index]!, tall * 0.6), y: sea.floor - tall * 0.2 };
      ray.go([comes + late, { x: -tall * 1.4, y: sea.y(0.3), r: -6 }], [left, first, SOFT], ...range(24, (step): Key => [lerp(left, ends, (step + 1) / 24), turn((step + 1) / 24)]), [ends + 1100, { ...bed, r: 0, s: 0.86 }, SOFT], [10000, {}]);
      ray.face(1, left + (ends - left) / 2 - 130, ends - 130);
      const wings = 900 + index * 120;
      animate(ray.box.querySelector('.ray-wing')!, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.42)' }, { transform: 'scaleY(1)' }], comes + late, wings, 'ease-in-out', Math.floor((ends - comes - late + 700) / wings));
      ray.does([{ transform: 'none' }, { transform: 'scaleY(0.94)' }, { transform: 'none' }], ends + 1100, 1500, 2, 'ease-in-out');
    }
    sea.light(sea.room * 1.3, '255 196 110', 0.6, 4).go([settles, { x: home, y: sea.y(0.2), s: 0.6, o: 0 }], [settles + 1500, { s: 1, o: 1 }], [10000, {}]);
    sea.say('candle', ...range(5, (index) => petals + index * 330));
    sea.say('hum', comes + 400, rings + 900);
  }, random);
}

/* ---------- Diwali: down the steps ---------- */

/** A lamp of clay with a flame, 60 x 50. */
const LAMP = '<svg viewBox="0 0 60 50" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M30 2 C41 14 39 26 30 27 C21 26 20 14 30 2 Z" fill="#ffb02e"/><path d="M30 11 C35 18 34 25 30 25 C26 25 25 18 30 11 Z" fill="#fff4b8"/><path d="M3 27 C12 31 48 31 57 27 C56 41 45 48 30 48 C15 48 4 41 3 27 Z" fill="#b4552d" stroke="#4a1f10" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 36 H48" stroke="#ffd27a" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/></svg>';

export function playDiwaliSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 9000 }, (sea) => {
    sea.dark('5 6 30', 0.74, 3);
    const steps = sea.width > 700 ? 7 : 5;
    const high = (step: number) => lerp(0.76, 0.3, step / (steps - 1));
    const stairs = sea.width > 700 ? 0.8 : 1;
    const wide = (sea.width * stairs) / steps;
    // Steps of rock from our left down to our right. On a wide page there is room beside them for who looks on.
    sea.land((share) => {
      const at = Math.min(share / stairs, 1.2) * steps;
      if (at >= steps) return 0.01;
      const step = Math.floor(at);
      const edge = at - step;
      return edge > 0.94 && step < steps - 1 ? lerp(high(step), high(step + 1), (edge - 0.94) / 0.06) : edge > 0.94 ? lerp(high(step), 0.01, (edge - 0.94) / 0.06) : high(step);
    }, '#4a4560', '#8d86ad', 4, 420);
    const first = 900;
    const hop = 300;
    const between = 520;
    const lampWide = Math.min(wide * 0.4, sea.room * 0.13);
    const lampTall = (lampWide * 50) / 60;
    const middle = (step: number) => ({ x: wide * (step + 0.47), y: sea.y(high(step)) + 2 });
    const door = Math.min(wide * 0.72, sea.room * 0.24);
    // Who is at home, step by step.
    const homes = [
      { name: 'octopus', looks: 1 }, { name: 'hermit', looks: 1 }, { name: 'shrimp', looks: 1 }, { name: 'catfish', looks: 1 }, { name: 'cowfish', looks: -1 }, { name: 'turtle', looks: 1 }, { name: 'catfish-black', looks: 1 },
    ] as const;
    // The lamp for the lowest step sets out first, so that none has to go around another.
    for (const step of range(steps, (one) => one)) {
      const sets = first + (steps - 1 - step) * between;
      const arrives = sets + 300 + step * hop;
      const lamp = sea.add(LAMP, lampWide, lampTall, 'foot', 7);
      lamp.wear(seaGlow('255 200 100', 'left:-90%;top:-130%;width:280%;height:300%', 0.75), false);
      const way = range(step, (one): Key[] => {
        const at = sets + 300 + one * hop;
        const [from, to] = [middle(one), middle(one + 1)];
        return [[at, { ...from }, OUT], [at + hop * 0.45, { x: lerp(from.x, to.x, 0.6), y: from.y - sea.room * 0.055 }, IN]];
      }).flat();
      lamp.go([sets, { x: -lampWide, y: middle(0).y }], ...way, [arrives, middle(step), OUT], [9600, {}]);
      lamp.does([{ transform: 'none' }, { transform: 'scale(1.03, 0.98)' }, { transform: 'none' }], arrives, 520, 9, 'ease-in-out');
      // A dark hole in the rock. It gets light, and there is somebody in it.
      const { x } = middle(step);
      const y = sea.y(high(step) / 2) + sea.room * 0.02;
      const tall = Math.min(door, sea.room * high(step) * 0.72);
      const { name, looks } = homes[step % homes.length]!;
      const size = Math.min(tall * 0.72, (tall * 0.86) / artWide(name));
      const home = sea.add(
        `<div style="position:absolute;inset:0;border-radius:48% 48% 14% 14%;background:#120f26;border:3px solid #2b2742;overflow:hidden"><div class="home-light" style="position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 78%,#ffe9a8,#f3a53a 60%,#a84f22)"></div><div class="home-who" style="position:absolute;left:50%;bottom:3%;width:${(size * artWide(name)).toFixed(1)}px;height:${size.toFixed(1)}px;margin-left:${((-size * artWide(name)) / 2).toFixed(1)}px;opacity:0">${seaArt(name, 'width:100%;height:100%')}</div></div>`,
        tall, tall, 'middle', 5,
      );
      home.go([200, { x, y, o: 0 }], [700, { o: 1 }], [9600, {}]);
      animate(home.box.querySelector('.home-light')!, [{ opacity: 0 }, { opacity: 1 }], arrives + 60, 500);
      const flip = `scaleX(${looks})`;
      animate(home.box.querySelector('.home-who')!, [{ opacity: 0, transform: `translateY(60%) ${flip}` }, { opacity: 1, transform: `translateY(-8%) ${flip}`, offset: 0.7 }, { opacity: 1, transform: `translateY(0) ${flip}` }], arrives + 250, 620, 'ease-out');
      sea.light(tall * 2.1, '255 196 96', 0.55, 6).go([arrives, { x, y, s: 0.3, o: 0 }], [arrives + 600, { s: 1, o: 1 }, OUT], [9600, { o: 0.85 }]);
      sea.say('candle', arrives);
      if (name !== 'shrimp') continue;
      // The doorstep is swept as soon as there is light to see it by.
      const sweeps = arrives + 950;
      animate(home.box.querySelector('.home-who')!, [{ transform: flip }, { transform: `translateX(5%) rotate(5deg) ${flip}` }, { transform: `translateX(-3%) ${flip}` }, { transform: flip }], sweeps, 200, 'linear', 6, 'none');
      sea.grime(x + tall * 0.3, y - tall * 0.12, tall * 0.34, sweeps, 1200);
    }
    // They look at it from below.
    const look = sea.width > 700 ? [0.79, 0.86, 0.94] : [0.62, 0.78, 0.93];
    for (const [index, folk] of FOLK.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.44 : 0.5, 8);
      who.go([300, { x: sea.x(look[index]!), y: sea.floor, o: 0 }], [1000, { o: 1 }], [9600, {}]).face(-1).lookUp(1500, 8600, 8).breathe(2200 + index * 180);
    }
    // Then the water over the steps is full of small lights.
    const all = first + (steps - 1) * between + 900;
    for (const index of range(26, (one) => one)) {
      const from = all + index * 70;
      const x = random();
      sea.light(lerp(7, 18, random()), ['255 214 120', '255 170 120', '255 240 200'][index % 3]!, 1, 6).go([from, { x: sea.x(x), y: sea.y(lerp(0.3, 0.8, random())), o: 0 }], [from + 500, { o: 1 }], [9600, { y: sea.y(lerp(0.85, 1.02, random())), o: 0.7 }]);
    }
  }, random);
}

/* ---------- Veterans Day: the old one goes by ---------- */

export function playVeteransSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { greeting: VETERAN_THANKS, words: 'is-veterans', wordsAt: 5600, ms: 9000 }, (sea) => {
    const [raises, up, enters, leaves] = [900, 2700, 2900, 8300];
    const cap = `<div style="position:absolute;inset:0;filter:hue-rotate(222deg)">${paintedHat('hat-cap')}</div>`;
    // A stalk of kelp is the pole, and the flag is woven of weed, with a shell on it: the flag of no country, and no star (a gold one is for the fallen).
    const pole = sea.x(sea.width > 700 ? 0.12 : 0.13);
    const tall = sea.room * 0.86;
    sea.stand(seaGrowth('sea-lily', 0.95, 0.4, 2, 'filter:hue-rotate(32deg) saturate(1.4) brightness(1.15)'));
    sea.add('<svg viewBox="0 0 20 400" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="M10 398 C7 280 13 140 10 12" fill="none" stroke="#4a3514" stroke-width="13" stroke-linecap="round"/><path d="M10 398 C7 280 13 140 10 12" fill="none" stroke="#b98d3c" stroke-width="7" stroke-linecap="round"/><circle cx="10" cy="9" r="9" fill="#ffd766" stroke="#4a3514" stroke-width="2.5"/></svg>', Math.max(12, tall * 0.045), tall, 'foot', 4).go([100, { x: pole, y: sea.floor + 3, o: 0 }], [600, { o: 1 }], [9600, {}]);
    const wide = Math.min(sea.width * 0.34, sea.room * 0.46);
    const high = wide * 0.6;
    // In strips, so that the current runs through it.
    const strips = 9;
    const flag = sea.add(
      range(strips, (index) => `<i class="weed-flag" style="position:absolute;top:0;bottom:0;left:${((index / strips) * 100).toFixed(2)}%;width:${(100 / strips + 0.6).toFixed(2)}%;overflow:hidden"><svg viewBox="0 0 180 108" preserveAspectRatio="none" style="position:absolute;top:0;left:${-index * 100}%;width:${strips * 100}%;max-width:none;height:100%" aria-hidden="true"><path d="M0 4 C40 0 90 8 176 4 C170 34 180 66 174 104 C110 100 60 108 0 104 Z" fill="#2f7d5b"/><path d="M0 22 H178 M0 86 H178" stroke="#1f5a43" stroke-width="5"/><g fill="none" stroke="#3f9470" stroke-width="2"><path d="M30 5 V104 M60 6 V105 M120 6 V102 M150 5 V103"/></g><path d="M81 82 L99 82 L96 74 C116 68 122 48 112 36 C104 26 98 27 90 24 C82 27 76 26 68 36 C58 48 64 68 84 74 Z" fill="#fbf4e2" stroke="#8a7a5c" stroke-width="2.5" stroke-linejoin="round"/><path d="M90 74 V27 M87 74 L74 32 M93 74 L106 32 M85 73 L64 48 M95 73 L116 48" fill="none" stroke="#c9b48a" stroke-width="2"/></svg></i>`).join(''),
      wide, high, 'middle', 4,
    );
    const top = sea.floor - tall * 0.95 + high / 2;
    flag.go([raises - 100, { x: pole + wide / 2 + 3, y: sea.floor - high * 0.9, o: 0 }], [raises, { o: 1 }], [up, { y: top }, SOFT], [9600, {}]);
    for (const [index, strip] of [...flag.box.querySelectorAll('.weed-flag')].entries()) {
      const far = (index / strips) * 7;
      animate(strip, [{ transform: `translateY(${far}%)` }, { transform: `translateY(${-far}%)` }, { transform: `translateY(${far}%)` }], -index * 140, 1500, 'ease-in-out', 8);
    }
    // The row. Nobody in it moves, until the old one is before them: then each bows.
    const row = [
      { make: () => sea.folk('grumpy', 0.66, 5, cap), at: 0.36 }, { make: () => sea.folk('snail', 0.58, 5, cap), at: 0.53 },
      { make: () => sea.folk('pearl', 0.64, 5, cap), at: 0.7 }, { make: () => sea.art('hermit', sea.unit * 0.66, 'foot', '', 5), at: 0.86 },
    ];
    const long = sea.size(0.3, artWide('turtle'), 0.42) * artWide('turtle');
    const path = (at: number) => lerp(sea.width + long * 0.7, -long * 0.7, (at - enters) / (leaves - enters));
    const when = (x: number) => enters + ((sea.width + long * 0.7 - x) / (sea.width + long * 1.4)) * (leaves - enters);
    for (const { make, at } of row) {
      const who = make();
      const x = sea.x(at);
      const passes = when(x);
      who.face(-1).go([200, { x, y: sea.floor, o: 0 }], [700, { o: 1 }], [9600, {}]);
      who.lookUp(raises, up, 5).shutEyes(passes - 700, passes + 900);
      who.does([{ transform: 'none' }, { transform: 'translateX(-4%) rotate(-23deg)', offset: 0.3 }, { transform: 'translateX(-4%) rotate(-23deg)', offset: 0.7 }, { transform: 'none' }], passes - 750, 1700, 1, 'ease-in-out');
    }
    // It is old: gray at the edges, slow, with weed on its shell. It stops for nobody, but it nods.
    const turtle = sea.add(seaArt('turtle', 'filter:saturate(0.55) brightness(0.96)'), long, long / artWide('turtle'), 'middle', 7);
    turtle.wear(`<div style="position:absolute;left:34%;top:-22%;width:20%;height:42%">${seaArt('seagrass-tuft', 'width:100%;height:100%;filter:hue-rotate(20deg) saturate(0.7)')}</div>`, false);
    turtle.face(-1).go([enters, { x: path(enters), y: sea.y(0.6) }], ...range(9, (step): Key => {
      const at = lerp(enters, leaves, (step + 1) / 9);
      return [at, { x: path(at), y: sea.y(0.6 + Math.sin(step * 1.3) * 0.025), r: Math.sin(step * 1.3 + 0.6) * 3 }];
    }));
    turtle.does([{ transform: 'none' }, { transform: 'scale(1.02, 0.96) rotate(-2deg)' }, { transform: 'none' }], enters, 1350, 4, 'ease-in-out');
    sea.light(long * 1.5, '255 232 170', 0.45, 4).go([enters, { x: path(enters), y: sea.y(0.6) }], [leaves, { x: path(leaves) }]);
    sea.say('fife', up - 900, up - 450, up);
    sea.say('snare', enters, enters + 1350, enters + 2700, enters + 4050);
  }, random);
}

/* ---------- Loy Krathong: seen from below ---------- */

/** A basket from below: the leaves of its rim, the round slice of stem it floats on, and the light through it. 120 x 60. */
const BASKET = (petals: string) => `<svg viewBox="0 0 120 60" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true">${range(12, (index) => {
  const angle = (index / 12) * Math.PI * 2;
  const [x, y] = [60 + Math.cos(angle) * 46, 30 + Math.sin(angle) * 21];
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="13" ry="7.5" transform="rotate(${((Math.atan2(Math.sin(angle) * 0.46, Math.cos(angle)) * 180) / Math.PI).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${index % 2 ? '#3f8a4c' : petals}" stroke="#1c3f2a" stroke-width="1.5"/>`;
}).join('')}<ellipse cx="60" cy="30" rx="40" ry="18" fill="#e8d9a4" stroke="#6b5426" stroke-width="2.5"/><ellipse cx="60" cy="30" rx="28" ry="12" fill="none" stroke="#c9b06c" stroke-width="2"/><ellipse cx="60" cy="30" rx="14" ry="6.5" fill="#ffcf6b"/></svg>`;

export function playKrathongSea(ctx: CelebrationContext, random: Random = Math.random): void {
  playSeaStory(ctx, { ms: 9200 }, (sea) => {
    sea.dark('4 10 38', 0.68, 3);
    const top = sea.y(0.98);
    // The surface, with the night over it.
    const wave = (drop: number) => `M0 ${20 + drop} ${range(16, (index) => `Q${index * 50 + 25} ${(index % 2 ? 34 : 6) + drop} ${index * 50 + 50} ${20 + drop}`).join(' ')}`;
    sea.add(`<svg viewBox="0 0 800 44" preserveAspectRatio="none" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true"><path d="${wave(0)}" fill="none" stroke="#bfe4ff" stroke-opacity="0.55" stroke-width="3"/><path d="${wave(9)}" fill="none" stroke="#bfe4ff" stroke-opacity="0.22" stroke-width="6"/></svg>`, sea.width * 1.3, sea.room * 0.1, 'middle', 5)
      .go([0, { x: sea.x(0.44), y: top - sea.room * 0.02, o: 0 }], [700, { o: 1 }], [9800, { x: sea.x(0.56) }]);
    const wide = Math.min(sea.width * 0.24, sea.room * 0.34);
    const ms = 9000;
    // So far apart that none covers another; as many as come into the page in time.
    const gap = (wide * 1.35 * ms) / ((sea.width + wide * 2) * 1.25);
    const count = Math.floor(6400 / gap) + 1;
    const spots = [0.2, 0.5, 0.8].map((at) => sea.x(at));
    for (const index of range(count, (one) => one)) {
      // They come in from our left with the river, one after the other, and each has its light on the floor right under it.
      const from = 300 + index * gap;
      const until = Math.min(9800, from + ms);
      const x = (at: number) => lerp(-wide, sea.width + wide, ((at - from) / ms) * 1.25);
      const color = ['#ff8fb8', '#ffffff', '#c48cff', '#ffb35c'][index % 4]!;
      const light = ['255 206 130', '255 226 170', '255 190 150', '255 214 120'][index % 4]!;
      const size = wide * (index % 2 ? 0.84 : 1);
      const basket = sea.add(BASKET(color), size, size / 2, 'middle', 6);
      basket.wear(seaGlow(light, 'left:-30%;top:-70%;width:160%;height:240%', 0.8));
      const y = top + (index % 3) * sea.room * 0.02;
      basket.go([from, { x: x(from), y }], [until, { x: x(until) }]);
      basket.does([{ transform: 'translateY(-5%) rotate(-2.5deg)' }, { transform: 'translateY(6%) rotate(2.5deg)' }, { transform: 'translateY(-5%) rotate(-2.5deg)' }], from, 1500 + index * 90, 6, 'ease-in-out');
      const beam = sea.add(`<i style="position:absolute;inset:0;background:linear-gradient(rgb(${light} / 0.42),rgb(${light} / 0.1) 75%,transparent);clip-path:polygon(43% 0,57% 0,100% 100%,0 100%)"></i>`, size * 1.7, sea.floor - y, 'middle', 4);
      beam.go([from, { x: x(from), y: (sea.floor + y) / 2 }], [until, { x: x(until) }]);
      beam.does([{ transform: 'skewX(-2deg)', opacity: 0.8 }, { transform: 'skewX(2deg)', opacity: 1 }, { transform: 'skewX(-2deg)', opacity: 0.8 }], from, 1700, 6, 'ease-in-out');
      sea.add(`<i style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side,rgb(${light} / 0.75),rgb(${light} / 0.25) 55%,transparent)"></i>`, size * 2, sea.room * 0.17, 'middle', 4).go([from, { x: x(from), y: sea.floor - sea.room * 0.05 }], [until, { x: x(until) }]);
      if (index < 5) sea.say('candle', from + 700);
    }
    // Who is below stands still, and follows the first light with a slow turn of the head.
    for (const [index, folk] of FOLK.entries()) {
      const who = sea.folk(folk, folk === 'snail' ? 0.62 : 0.7, 6);
      const passes = 300 + ((spots[index]! + wide) / (sea.width + wide * 2) / 1.25) * ms;
      who.go([200, { x: spots[index]!, y: sea.floor, o: 0 }], [900, { o: 1 }], [9800, {}]).face(-1, passes).breathe(2500 + index * 170);
      who.lookUp(Math.max(1000, passes - 900), 8800, 8);
      // A wish is made with closed eyes.
      who.shutEyes(passes + 1100, passes + 2700);
    }
    sea.stand(seaGrowth('sea-lily', 0.04, 0.34, 0), seaGrowth('sea-pen', 0.96, 0.36, 1));
    // The rays of the moon jellies' slow kin: small gold ones rise a little way towards the lights.
    for (const index of range(6, (one) => one)) {
      const from = 1500 + index * 500;
      sea.art('jelly-gold', sea.unit * 0.2, 'middle', '', 5).go([from, { x: sea.x((index + 0.5) / 6), y: sea.y(0.1), o: 0 }], [from + 700, { o: 0.9 }], [9800, { x: sea.x((index + 0.5) / 6 + (random() - 0.5) * 0.1), y: sea.y(lerp(0.45, 0.7, random())) }]).breathe(1400);
    }
    sea.say('pluck', 2200, 3400, 4600);
  }, random);
}
