/** Ides of March: a laurel wreath rolls over a mosaic floor that crumbles behind it; a soothsayer cat warns everyone, and everyone goes another way round the banana peel but it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';
import { dressedCat } from '../../ui/season-kit';

const leafRing = (count: number) => range(count, (index) => `<path d="M50 1 C58 5 58 15 50 21 C43 15 43 6 50 1 Z" transform="rotate(${((index * 360) / count).toFixed(1)} 50 50) rotate(28 50 11)" fill="${index % 2 ? '#5c9a3c' : '#7cb84a'}" stroke="#2c5a1c" stroke-width="1.6"/>`).join('');
const WREATH = svg('0 0 100 100', `<circle cx="50" cy="50" r="38" fill="none" stroke="#4a7a2c" stroke-width="4"/>${leafRing(18)}<path d="M42 86 L30 99 M50 88 L50 102 M58 86 L70 99" stroke="#c23a3a" stroke-width="5" stroke-linecap="round"/>`);
const STONES = [['#c9573c', '#e8d8b8', '#4a6a8a', '#e8d8b8'], ['#e8d8b8', '#d9a23a', '#e8d8b8', '#c9573c'], ['#4a6a8a', '#e8d8b8', '#e8d8b8', '#d9a23a']] as const;

const TOGA = '<path d="M13 33 C20 38 31 37 37 32 L42 59 H8 Z" fill="#fffdf6" stroke="#8a8478" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 34 C20 44 30 52 41 54" fill="none" stroke="#a02c4a" stroke-width="3.4"/>';
const BAND = '<path d="M11 13 C16 5 34 5 39 13" fill="none" stroke="#5c9a3c" stroke-width="3.6" stroke-dasharray="4 2.4"/>';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, top, height } = b.box;
    const lanes = 3;
    const wide = Math.min((height / lanes) * 1.1, b.view.width * 0.5);
    const [from, pass] = [900, 1080];
    const away = wide * 0.7;
    const run = right - left + away * 2;
    for (const tile of b.tiles) {
      const lane = Math.min(lanes - 1, Math.floor(((tile.y - top) / height) * lanes));
      const part = lane % 2 ? right - tile.x : tile.x - left;
      const hit = from + lane * pass + ((part + away - wide * 0.1) / run) * pass;
      const paints = STONES[(tile.row + tile.col) % 3]!;
      // Four small stones a square; behind the wreath they are only stones.
      const floor = cover(tile, 'background:#8a7a60', `<svg viewBox="0 0 40 40" aria-hidden="true">${paints.map((paint, index) => `<path d="M${index % 2 ? 21 : 2} ${index > 1 ? 21 : 2} h17 v17 h-17 Z" fill="${paint}"/>`).join('')}</svg>`);
      const rubble = cover(tile, '', `<svg viewBox="0 0 40 40" aria-hidden="true">${paints.map((paint, index) => `<path d="M${[8, 27, 6, 24][index]} ${[6, 3, 25, 27][index]} l9 -2 l3 7 l-6 6 l-8 -4 Z" fill="${paint}" stroke="#5c5040" stroke-width="1.4"/>`).join('')}</svg>`);
      track(floor, [[250 + b.random() * 250, { o: 0 }], [700, { o: 1 }], [hit, {}], [hit + 40, { o: 0 }]]);
      track(rubble, [[hit, { o: 0, s: 0.95 }], [hit + 30, { o: 1 }, OUT], [hit + 220, { s: 1.12 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[hit - 30, { o: 1 }], [hit, { o: 0 }]]);
      const toss = b.size * (0.5 + b.random() * 0.8);
      track(tile.el, [[hit, { x: 0, y: 0, r: 0 }, OUT], [hit + 180, { y: -toss, x: (b.random() - 0.5) * b.size, r: (b.random() - 0.5) * 90 }, IN], [hit + 900, { y: b.view.height * 0.95, r: (b.random() - 0.5) * 500 }]]);
    }
    const wreath = b.prop(WREATH, left, top + (height / lanes) / 2, wide);
    wreath.style.zIndex = '4';
    const keys: Key[] = [[from - 1, { o: 0 }], [from, { o: 1 }]];
    let turn = 0;
    for (const lane of range(lanes, (one) => one)) {
      const [begin, end] = lane % 2 ? [right - left + away, -away] : [-away, right - left + away];
      const at = from + lane * pass;
      const y = lane * (height / lanes);
      const last = lane === lanes - 1;
      keys.push([at + (lane ? 1 : 2), { x: begin, y, r: turn }]);
      turn += ((end - begin) / (Math.PI * wide)) * 360;
      keys.push([at + pass - (last ? 0 : 60), { x: last ? end + b.view.width * 0.5 : end, r: turn }]);
    }
    track(wreath, keys);
    b.say('rumble', from, from + pass, from + pass * 2);
    b.say('crackle', from + 300, from + 700, from + pass + 300, from + pass + 700, from + pass * 2 + 300);
    b.say('fife', from + pass * lanes);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#8fc4e8, #f6ecd0)');
    const [w, h] = [p.width, p.room];
    const foot = p.floor - h * 0.1;
    p.prop('', w / 2, w, h * 0.2).style.background = 'repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 60px), linear-gradient(#e3d3b0, #c4ae84)';
    // A temple as wide as there is room for.
    const temple = Math.min(w * 1.02, h * 1.7);
    const pillars = Math.max(5, Math.round(temple / (h * 0.2)));
    p.prop('<svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 L100 2 L200 50 Z" fill="#f3ead4" stroke="#a89a7a" stroke-width="2"/><path d="M34 42 L100 11 L166 42 Z" fill="#e0d2b0"/></svg>', w / 2, temple, h * 0.14, p.floor - h * 0.64);
    p.prop('', w / 2, temple, h * 0.05, p.floor - h * 0.595).style.cssText += ';background:#efe4c8;box-shadow:0 0 0 2px #a89a7a';
    for (const index of range(pillars, (one) => one)) p.prop('<svg viewBox="0 0 30 120" preserveAspectRatio="none" aria-hidden="true"><path d="M2 0 H28 V8 H2 Z M1 112 H29 V120 H1 Z" fill="#fffaf0" stroke="#a89a7a" stroke-width="1.6"/><path d="M5 8 H25 V112 H5 Z" fill="#f6eedc" stroke="#a89a7a" stroke-width="1.6"/><path d="M10 10 V110 M15 10 V110 M20 10 V110" stroke="#d3c6a4" stroke-width="1.6"/></svg>', w / 2 + ((index + 0.5) / pillars - 0.5) * temple * 0.96, h * 0.07, h * 0.42, p.floor - h * 0.18);
    const tall = Math.min(h * 0.26, w * 0.23);
    const peelX = w * 0.5;
    const peel = p.prop(svg('0 0 60 34', '<path d="M30 6 C20 10 8 18 3 32 C12 30 20 24 27 18 C26 24 25 29 27 33 C32 30 34 24 34 18 C42 24 50 30 58 31 C52 18 42 10 32 6 L33 1 H28 Z" fill="#ffd83a" stroke="#8a6a10" stroke-width="2.2" stroke-linejoin="round"/>'), peelX, tall * 0.5, tall * 0.28, foot + h * 0.02);
    const slip = 6900;
    // The soothsayer, who has seen it all before.
    const seerX = peelX + Math.min(w * 0.25, h * 0.32);
    const seer = p.prop(catSitSvg(2, 'calm').replace(/<\/svg>$/, '<path d="M4 58 C6 40 10 34 13 30 C3 16 14 -8 25 -8 C36 -8 47 16 37 30 C41 36 44 42 46 58 C36 63 14 63 4 58 Z M25 2 C14 4 12 22 18 28 H32 C38 22 36 4 25 2 Z" fill="#6b4a9a" fill-rule="evenodd" stroke="#2f1c4a" stroke-width="1.8" stroke-linejoin="round"/><g fill="#ffd45c"><path d="M12 48 l1.4 3 3 .4 -2.2 2 .6 3 -2.8 -1.5 -2.8 1.5 .6 -3 -2.2 -2 3 -.4 Z M36 42 l1.2 2.4 2.6 .4 -1.9 1.8 .5 2.6 -2.4 -1.3 -2.4 1.3 .5 -2.6 -1.9 -1.8 2.6 -.4 Z"/></g></svg>'), seerX, tall * 0.78, tall, foot);
    const guests = [1100, 2700, 4300];
    const warns = guests.flatMap((at): Key[] => [[at + 200, { r: 0 }, OUT], [at + 330, { r: -13 }, SOFT], [at + 520, { r: -4 }, SOFT], [at + 700, { r: -13 }, SOFT], [at + 900, { r: 0 }]]);
    const back = peelX - seerX;
    // All of them are safe. It bows, turns to go home, and does not look down.
    track(seer, [[500, { y: 0 }], ...warns, [5900, { r: 0 }, SOFT], [6100, { r: 8 }, SOFT], [6350, { r: 0 }], [6500, { x: 0 }, OUT], [6620, { x: back * 0.33, y: -h * 0.025 }, IN], [6700, { x: back * 0.5, y: 0 }, OUT], [6820, { x: back * 0.8, y: -h * 0.025 }, IN], [slip, { x: back, y: 0, r: 0 }, OUT], [slip + 450, { x: back * 1.2, y: -h * 0.34, r: -200 }, IN], [slip + 850, { x: back * 1.5, y: 0, r: -360 }, OUT], [slip + 950, { sy: 0.78 }], [slip + 1080, { sy: 1 }], [slip + 1500, {}, SOFT], [slip + 1700, { r: -352 }, SOFT], [slip + 1900, { r: -366 }, SOFT], [slip + 2100, { r: -360 }]]);
    track(peel, [[slip, { x: 0 }, OUT], [slip + 400, { x: w * 0.3, y: -h * 0.36, r: 400 }, IN], [slip + 900, { x: w * 0.7, y: h * 0.1, r: 800 }]]);
    const sign = p.prop(svg('0 0 60 50', '<path d="M4 4 H56 V36 H34 L30 47 L25 36 H4 Z" fill="#ffffff" stroke="#3a3040" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 9 V23" stroke="#d9343a" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="30.5" r="3.2" fill="#d9343a"/>'), seerX, tall * 0.62, tall * 0.52, foot - tall * 1.14);
    track(sign, [...guests.flatMap((at): Key[] => [[at + 180, { s: 0 }, OUT], [at + 330, { s: 1.1 }], [at + 1000, { s: 1 }], [at + 1120, { s: 0 }]]), [slip + 1100, { s: 0, x: back * 1.5 }, OUT], [slip + 1250, { s: 1.1 }], [slip + 2300, { s: 1 }], [slip + 2450, { s: 0 }]]);
    const hop = (at: number, points: readonly (readonly [number, number, number?])[]): Key[] => points.map(([x, y, r = 0], index): Key => [at + index * 170, { x: x * w, y: y * h, r }, index % 2 ? IN : OUT]);
    // The first goes over it, the second round behind it, the third has people for that.
    const first = p.prop(catSitSvg(0, 'happy').replace(/<\/svg>$/, `${TOGA}${BAND}</svg>`), 0, tall * 0.78, tall, foot);
    track(first, [...hop(guests[0]!, [[-0.12, 0], [-0.02, -0.03], [0.08, 0], [0.16, -0.03], [0.24, 0], [0.31, 0], [0.32, 0.005], [0.5, -0.27, 15], [0.68, 0], [0.78, -0.03], [0.88, 0], [0.98, -0.03], [1.12, 0]])]);
    const second = p.prop(catSitSvg(4, 'happy').replace(/<\/svg>$/, `${TOGA}</svg>`), 0, tall * 0.78, tall, foot);
    p.scene.insertBefore(second, peel);
    track(second, [...hop(guests[1]!, [[-0.12, 0], [-0.02, -0.03], [0.08, 0], [0.2, -0.04], [0.28, -0.03], [0.36, -0.11], [0.44, -0.08], [0.52, -0.12], [0.6, -0.08], [0.7, -0.1], [0.8, -0.05], [0.94, -0.05], [1.12, 0]])]);
    const litter = Math.min(tall * 2, w * 0.46);
    const carried = p.prop(`<svg viewBox="0 0 160 110" aria-hidden="true"><path d="M0 68 H160" stroke="#6b3a1c" stroke-width="5" stroke-linecap="round"/><path d="M42 12 H118 V70 H42 Z" fill="#a02c4a" opacity="0.25"/><path d="M38 14 L80 -4 L122 14 Z" fill="#d9a23a" stroke="#6b4a10" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 14 V70 M118 14 V70" stroke="#d9a23a" stroke-width="4"/><path d="M42 14 C54 34 48 54 42 66 Z M118 14 C106 34 112 54 118 66 Z" fill="#c23a5c"/><path d="M38 66 H122 V74 H38 Z" fill="#d9a23a" stroke="#6b4a10" stroke-width="2"/></svg>`, 0, litter, litter * 0.69, foot);
    const rider = document.createElement('div');
    rider.style.cssText = 'position:absolute;left:35%;top:12%;width:30%;height:52%';
    rider.innerHTML = catSitSvg(5, 'happy').replace(/<\/svg>$/, `${TOGA}${BAND}</svg>`);
    const bearers = range(2, (index) => {
      const one = document.createElement('div');
      one.style.cssText = `position:absolute;left:${index ? 82 : -10}%;bottom:0;width:29%;height:54%`;
      // A paw up on the pole.
      const paint = index ? 1 : 3;
      one.innerHTML = dressedCat(paint, catHold(catCoat(paint), '', [[index ? -1 : 1, [index ? 5 : 45, 18]]]), 'calm', 'up', { front: index ? 'right' : 'left' });
      carried.append(one);
      return one;
    });
    carried.append(rider);
    carried.style.transformOrigin = '50% 100%';
    const go = guests[2]!;
    // The front one lifts its end over the peel, then the back one.
    track(carried, [[go, { x: -litter }], ...range(5, (step): Key => [go + 150 + step * 150, { x: -litter + (step + 1) * ((w * 0.3 + litter) / 5), y: step % 2 ? 0 : -h * 0.015 }]), [go + 900, { r: 0 }, OUT], [go + 1080, { x: w * 0.4, r: -12, y: -h * 0.07 }, SOFT], [go + 1350, { x: w * 0.56, r: 10, y: -h * 0.09 }, SOFT], [go + 1550, { x: w * 0.7, r: 0, y: 0 }], ...range(4, (step): Key => [go + 1700 + step * 150, { x: w * (0.7 + (step + 1) * 0.15) + (litter * (step + 1)) / 4, y: step % 2 ? 0 : -h * 0.015 }])]);
    for (const [index, bearer] of bearers.entries()) track(bearer, [[go, { r: 0 }], ...range(12, (beat): Key => [go + 100 + beat * 170, { r: (beat + index) % 2 ? 4 : -4 }])]);
    p.voice('meow4', 1350);
    p.voice('meow2', 2950, 0.9);
    p.voice('meow4', 4550, 0.9);
    p.say('hop', guests[0]! + 1100, go + 950);
    p.say('fife', go + 100);
    p.say('squeak', slip);
    p.say('whoosh', slip + 60);
    p.say('thud', slip + 850);
    p.voice('snicker', slip + 1300);
  }],
  show: { shapes: ['leaf', 'coin', 'star'], colors: ['#7cb84a', '#ffd83a', '#c23a5c', '#fffaf0'] },
};
export default day;
