/** International Kite Day: kites tug the tiles off the board as their tails; two strings cross, and the kite cut loose finds a kitten. */
import { IN, OUT, SOFT, range, svg, sway, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catGrip, catHold, sitShoulder, type Spot } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const PAPERS = [['#e5404f', '#ffd23f'], ['#2f9e8f', '#fff3c4'], ['#7a4fc0', '#ff9f43'], ['#2f7fd0', '#ffd23f'], ['#e8772e', '#fff3c4']] as const;
/** The small square kite of Uttarayan, with a bow and a spine. */
const kite = (index: number): string => {
  const [paper, second] = PAPERS[index % PAPERS.length]!;
  return svg('0 0 100 110', `<path d="M50 2 L98 50 L50 98 L2 50 Z" fill="${paper}" stroke="#3b2a20" stroke-width="2" stroke-linejoin="round"/><path d="M50 2 L98 50 H2 Z" fill="${second}"/><circle cx="50" cy="50" r="13" fill="${paper}"/><path d="M50 2 V98 M4 50 C26 22 74 22 96 50" fill="none" stroke="#3b2a20" stroke-width="2.4"/><path d="M50 92 L36 110 H64 Z" fill="${second}" stroke="#3b2a20" stroke-width="2" stroke-linejoin="round"/>`);
};

/**
 * Who flies one: the paw on the side of the sky battle (`side`: 1 our right) is up and has the string, the other holds the
 * reel that it runs off. The string itself moves with the kite, so it begins at `HAND`, and the toes close over it (`grip`).
 */
const HAND = (side: 1 | -1): Spot => [25 + side * 19, 21];
const lift = (side: 1 | -1): { elbow: Spot } => ({ elbow: [25 + side * 19, 35] });
const flyer = (paint: number, side: 1 | -1): string => {
  const coat = catCoat(paint);
  const [handX, handY] = HAND(side);
  const reel: Spot = [25 - side * 10, 47];
  const spool = `<g transform="translate(${reel[0]} ${reel[1]}) rotate(${side * -18})" stroke="#3b2a20" stroke-width="1.2" stroke-linejoin="round"><path d="M-11 0 H11" stroke-width="3.4" stroke-linecap="round"/><path d="M-11 0 H11" stroke="#d9a35c" stroke-width="1.6" stroke-linecap="round"/><rect x="-5.500" y="-4.600" width="11" height="9.200" rx="1.600" fill="#ffffff"/><path d="M-5.500 -1.600 H5.500 M-5.500 1.600 H5.500" stroke="#c9ced6" stroke-width="0.900"/><path d="M-6.500 -6 V6 M6.500 -6 V6" stroke="#8a5530" stroke-width="2.400" stroke-linecap="round"/></g>`;
  const slack = `<path d="M${handX} ${handY} Q${25 + side * 13} 50 ${reel[0] + side * 4} ${reel[1] - 3}" fill="none" stroke="#ffffff" stroke-width="1"/>`;
  return dressedCat(paint, catArm(coat, sitShoulder(side), HAND(side), lift(side)) + slack + catHold(coat, spool, [[-side as 1 | -1, [reel[0] - side * 8.5, reel[1] + 2.5]]]), 'happy', 'up', { front: 'none', tail: false });
};
const grip = (paint: number, side: 1 | -1): string => svg('0 0 50 64', catGrip(catCoat(paint), sitShoulder(side), HAND(side), lift(side)));
/** The kitten that gets the kite: both front paws are up for it. */
const CATCHER = dressedCat(4, ([1, -1] as const).map((side) => catArm(catCoat(4), sitShoulder(side), [25 + side * 17, 6], { elbow: [25 + side * 19, 24] })).join(''), 'happy', 'up', { front: 'none', tail: false });

const day: DayScene = {
  reload: [5400, (b) => {
    const count = Math.min(b.cols, 10);
    const size = Math.min(b.box.width / 4.2, 92);
    const lanes = range(count, (index) => ({ at: 700 + ((index * 7) % count) * 290, x: b.box.left + ((index + 0.5) / count) * b.box.width }));
    for (const tile of b.tiles) {
      const lane = lanes[Math.min(count - 1, Math.floor((tile.col / b.cols) * count))]!;
      // The knot at the top goes first and the rest of the string after it, swinging.
      const at = lane.at + tile.row * 34;
      const up = tile.y - b.box.top + b.box.height * 1.2 + b.view.height * 0.2;
      const swing = b.size * 1.1;
      track(tile.el, [
        [lane.at - 160, {}, OUT], [lane.at - 90, { y: -3 }], [at, { y: 0 }, IN],
        [at + 260, { y: -up * 0.16, x: swing * 0.5, r: 10 }, SOFT], [at + 520, { y: -up * 0.4, x: -swing, r: -14 }, SOFT],
        [at + 780, { y: -up * 0.7, x: swing, r: 14 }, SOFT], [at + 1060, { y: -up, x: -swing, r: -10 }], [at + 1070, { o: 0 }],
      ]);
    }
    for (const [index, { at, x }] of lanes.entries()) {
      const one = b.prop(kite(index), x, b.box.top - size * 0.2, size, size * 1.1);
      const up = b.box.top + size * 2 + b.box.height * 0.3;
      track(one, [[at - 620, { y: -b.box.top - size, x: (index % 2 ? 1 : -1) * size, r: 20 }, OUT], [at - 160, { y: 0, x: 0, r: 0 }], [at - 90, { y: -6 }], [at, { y: 0 }, IN], [at + 330, { y: -up * 0.5, x: size * 0.3, r: 8 }, SOFT], [at + 700, { y: -up, x: -size * 0.3, r: -8 }]]);
      if (index % 2 === 0) b.say('swish', at);
      else b.say('twang', at);
    }
  }],
  win: [8300, (p) => {
    p.sky('linear-gradient(#58a6dc, #cfe9f5 72%, #ffe3b0)');
    // Roofs, and on them the ones who fly.
    const roof = p.room * 0.2;
    p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V30 H50 V18 H120 V34 H170 V24 H238 V36 H290 V16 H360 V28 H400 V60 Z" fill="#c98a5a"/><path d="M0 30 H50 M50 18 H120 M120 34 H170 M170 24 H238 M238 36 H290 M290 16 H360 M360 28 H400" stroke="#8a5530" stroke-width="3"/><g fill="#7a4526"><rect x="14" y="40" width="10" height="13"/><rect x="74" y="32" width="10" height="13"/><rect x="96" y="32" width="10" height="13"/><rect x="196" y="38" width="10" height="13"/><rect x="314" y="30" width="10" height="13"/><rect x="336" y="30" width="10" height="13"/></g></svg>`, p.width / 2, p.width, roof);
    const size = Math.min(p.room * 0.27, p.width * 0.2);
    const top = p.floor - p.room * 0.93;
    range(5, (index) => {
      const small = size * 0.38;
      const far = p.prop(kite(index + 2), p.width * (0.1 + index * 0.2), small, small * 1.1, top + p.room * (0.16 + 0.12 * (index % 3)));
      sway(far, 0, 8300, 12, 900 + index * 130);
    });
    const high = Math.min(p.room * 0.36, p.width * 0.25);
    const flyers = [-1, 1].map((side) => ({ side, x: p.width / 2 + side * Math.min(p.width * 0.35, p.room * 0.9) }));
    const meet = { x: p.width / 2, y: top + size * 1.1 };
    const cut = 4100;
    // Where each kite is, moment by moment: they circle, cross, and cross again.
    const ways = flyers.map(({ side }) => [
      [300, side * p.width * 0.3, size * 0.6], [1100, side * p.width * 0.2, 0], [1800, -side * size * 0.3, size * 0.45], [2500, side * size * 0.7, size * 0.1], [3200, -side * size * 0.45, size * 0.6], [cut, side * size * 0.15, size * 0.3],
    ] as const);
    for (const [index, { side, x }] of flyers.entries()) {
      const inner = side < 0 ? 1 : -1;
      const [paint, stands] = [index ? 3 : 0, p.floor - roof * 0.42];
      p.prop(flyer(paint, inner), x, high * SITTING, high, stands);
      const [handX, handY] = HAND(inner);
      const hand = { x: x + ((handX - 25) / 64) * high, y: stands - ((64 - handY) / 64) * high };
      const one = p.prop(kite(index ? 3 : 0), meet.x, size, size * 1.1, meet.y + size * 0.55);
      one.style.transformOrigin = '50% 50%';
      const line = p.prop('', hand.x, 2, 100, hand.y);
      line.style.cssText += ';transform-origin:50% 100%;background:#ffffff';
      p.prop(grip(paint, inner), x, high * SITTING, high, stands);
      const flight: Key[] = [];
      const strings: Key[] = [];
      const point = (at: number, kx: number, ky: number, easing = SOFT) => {
        const [dx, dy] = [meet.x + kx - hand.x, hand.y - (meet.y + ky)];
        flight.push([at, { x: kx, y: ky, r: (dx / Math.hypot(dx, dy)) * 30 }, easing]);
        strings.push([at, { r: (Math.atan2(dx, dy) * 180) / Math.PI, sy: Math.hypot(dx, dy) / 100 }, easing]);
      };
      const way = ways[index]!;
      for (const [step, [at, kx, ky]] of way.entries()) {
        point(at, kx, ky);
        // Between two places the string is reckoned again, or it would leave the kite.
        const next = way[step + 1];
        if (next) for (const part of [0.25, 0.5, 0.75]) point(at + (next[0] - at) * part, kx + (next[1] - kx) * part, ky + (next[2] - ky) * part);
      }
      if (index === 0) {
        for (const [at, kx, ky] of [[4900, -size * 0.7, 0], [5900, -size * 0.2, size * 0.2], [7000, -size * 0.8, 0], [8300, -size * 0.4, size * 0.1]] as const) point(at, kx, ky);
      } else {
        strings.push([cut + 30, { o: 1 }], [cut + 420, { sy: 0.3, r: 70, o: 0 }]);
        // On the kitten's two paws, over its head.
        const paws = p.floor - high * 0.8 * (58 / 64) - size * 0.8 * 0.42 - meet.y;
        flight.push([4600, { x: size * 0.5, y: -size * 0.1, r: 50 }, SOFT], [5150, { x: -size * 0.6, y: paws * 0.3, r: -40 }, SOFT], [5700, { x: size * 0.45, y: paws * 0.62, r: 34 }, SOFT], [6300, { x: 0, y: paws, r: 0, s: 0.8 }]);
      }
      track(line, strings);
      track(one, flight);
    }
    const kitten = p.prop(CATCHER, p.width / 2, high * 0.8 * SITTING, high * 0.8, p.floor);
    track(kitten, [[4300, { y: high }, OUT], [4800, { y: 0 }], [5150, { r: 7 }, SOFT], [5700, { r: -7 }, SOFT], [6200, { r: 0, y: -high * 0.12 }, IN], [6380, { y: 0 }], [6700, { y: -high * 0.12 }, IN], [6900, { y: 0 }]]);
    p.say('swish', 500, 1800, 2500, 3200);
    p.say('twang', cut);
    p.voice('kitten1', 6350);
  }],
  show: { shapes: ['paper', 'star', 'petal'], colors: ['#e5404f', '#ffd23f', '#2f9e8f', '#7a4fc0'], sounds: ['swish'] },
};
export default day;
