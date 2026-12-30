/** Chopsticks Day: a pair of chopsticks drops its first tile, and then learns fast; one noodle, two cats, and it plays a tune. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key, type Tile } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';
import { animate } from '../../ui/scenes';

const STICK = (color: string): string => '<svg viewBox="0 0 12 300" preserveAspectRatio="none" aria-hidden="true"><path d="M4 298 L1 4 C1 0 11 0 11 4 L8 298 Z" fill="' + color + '" stroke="#3a1c10" stroke-width="1.6"/><path d="M1.5 26 H10.6 M1.6 36 H10.5" stroke="#f3cf6b" stroke-width="3.4"/></svg>';

const day: DayScene = {
  reload: [5400, (b) => {
    const middle = [...b.tiles].sort((one, two) => Math.hypot(one.dx, one.dy) - Math.hypot(two.dx, two.dy));
    const pick = middle[0]!;
    const rest = new Set(b.tiles.filter((tile) => tile !== pick));
    const take = (test: (tile: Tile) => boolean): Tile[] => {
      const found = [...rest].filter(test);
      for (const tile of found) rest.delete(tile);
      return found;
    };
    // One, dropped; the same again; then more and more, until what is left goes in one pinch.
    const near = (x: number, y: number, far: number) => (tile: Tile) => Math.abs(tile.x - x) < far && Math.abs(tile.y - y) < far;
    const grabs = [
      { at: 1700, tiles: [pick] },
      { at: 2350, tiles: take(near(b.box.left + b.box.width * 0.3, b.box.top + b.box.height * 0.3, b.size * 1.1)) },
      { at: 2900, tiles: take(near(b.box.left + b.box.width * 0.72, b.box.top + b.box.height * 0.66, b.size * 2.1)) },
      { at: 3400, tiles: take((tile) => tile.dy < 0) },
      { at: 3900, tiles: take(() => true) },
    ].filter((grab) => grab.tiles.length > 0);
    const long = b.view.height * 0.9;
    const sticks = [-1, 1].map((side) => {
      const box = b.prop(STICK('#a5372d'), b.mid.x, b.box.top - long / 2, Math.max(11, b.box.width * 0.035), long);
      box.style.transformOrigin = '50% 0';
      return { side, box, keys: [[200, { x: side * 30, y: -b.view.height, r: side * 5 }, OUT]] as Key[] };
    });
    /** The points at a place, so far apart. */
    const go = (at: number, x: number, y: number, open: number, easing?: string) => {
      for (const { side, keys } of sticks) keys.push([at, { x: x - b.mid.x + side * open, y: y - b.box.top + b.size * 0.3, r: side * -Math.min(9, 2 + open * 0.05) }, easing]);
    };
    // The first try.
    const up = b.box.height * 0.3;
    go(700, pick.x, pick.y, b.size, IN);
    go(850, pick.x, pick.y, b.size * 0.42, OUT);
    go(1180, pick.x, pick.y - up, b.size * 0.42);
    go(1240, pick.x, pick.y - up, b.size * 0.95);
    go(1500, pick.x, pick.y - b.size, b.size, IN);
    for (const [index, { at, tiles }] of grabs.entries()) {
      const x = tiles.reduce((sum, tile) => sum + tile.x, 0) / tiles.length;
      const y = tiles.reduce((sum, tile) => sum + tile.y, 0) / tiles.length;
      const half = Math.max(...tiles.map((tile) => Math.abs(tile.x - x))) + b.size * 0.5;
      const tight = Math.min(half, b.size * (0.5 + index * 0.5));
      go(at - 60, x, y, half + b.size * 0.3, IN);
      go(at + 70, x, y, tight, OUT);
      go(at + 330, x, y - b.view.height * 1.1, tight);
      if (index < grabs.length - 1) go(at + 345, x, y - b.view.height * 1.1, tight + b.size);
      for (const tile of tiles) {
        const squeeze = -(tile.x - x) * (1 - tight / half);
        const keys: Key[] = tile === pick
          ? [[850, {}, OUT], [1180, { y: -up }], [1240, {}, IN], [1480, { y: 0, r: 0 }], [1540, { y: -b.size * 0.25, r: 9 }], [1620, { y: 0, r: 0 }]]
          : [];
        track(tile.el, [...keys, [at, {}, OUT], [at + 70, { x: squeeze, r: (b.random() - 0.5) * index * 14 }, OUT], [at + 330, { y: -b.view.height * 1.1 }], [at + 340, { o: 0 }]]);
      }
      b.say('tok', at + 40);
      b.say('swish', at + 120);
    }
    for (const { box, keys } of sticks) track(box, keys);
    b.say('tok', 840, 1480);
    b.voice('meow3', 1250);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#2f5f66, #4a8488 78%, #a5553a 78%)');
    p.prop('', p.width / 2, p.width, p.room * 0.17).style.background = 'linear-gradient(#b8643f, #8c4229)';
    const high = Math.min(p.room * 0.54, p.width * 0.34);
    const foot = p.floor - p.room * 0.1;
    const apart = Math.min(p.width * 0.33, high * 1.5);
    const mid = p.width / 2;
    const unit = high / 64;
    // Each holds its pair out to the middle; the noodle goes from one to the other.
    for (const side of [-1, 1]) {
      const paint = side < 0 ? 0 : 1;
      const coat = catCoat(paint);
      const sticks = '<path d="M36 42 L62 25 M37 45 L62 29" stroke="#3a1c10" stroke-width="3.2" stroke-linecap="round"/><path d="M36 42 L62 25 M37 45 L62 29" stroke="#c8453d" stroke-width="1.8" stroke-linecap="round"/>';
      const drawing = catSitSvg(paint, 'happy', 'up', { front: 'left' }).replace(/<\/svg>$/, `${catHold(coat, sticks, [[1, [41, 41]]])}</svg>`);
      const cat = p.prop(side < 0 ? drawing : drawing.replace('<svg ', '<svg style="transform:scaleX(-1)" '), mid + side * apart, high * (50 / 64), high, foot);
      track(cat, [[100, { x: side * p.width * 0.6 }, OUT], [700, { x: 0 }], [2500, {}, SOFT], [2800, { r: side * 6 }], [3000, { r: side * 2 }, SOFT], [3300, { r: side * 9 }], ...range(12, (beat): Key => [3700 + beat * 300, { r: side * (beat % 2 ? 9 : 7) }, SOFT])]);
      const bowl = p.prop(svg('0 0 80 44', `<ellipse cx="40" cy="8" rx="37" ry="7" fill="#f3e3b0" stroke="#2b1a10" stroke-width="2"/><path d="M14 8 q8 -8 16 0 t16 0 t16 0" fill="none" stroke="#d9b45c" stroke-width="3"/><path d="M3 8 C6 34 20 40 24 42 H56 C60 40 74 34 77 8 C64 16 16 16 3 8 Z" fill="${side < 0 ? '#2f6f9e' : '#c8453d'}" stroke="#2b1a10" stroke-width="2.2"/><path d="M12 24 q7 -6 14 0 t14 0 t14 0 t14 0" fill="none" stroke="#ffffff" stroke-width="2.4"/>`), mid + side * apart * 0.36, high * 0.46, high * 0.25, foot + high * 0.04);
      track(bowl, [[300, { y: high }, OUT], [800, { y: 0 }]]);
    }
    const [from, to] = [mid - apart + (62 - 25) * unit, mid + apart - (62 - 25) * unit];
    const wide = to - from;
    const level = foot - high + 27 * unit;
    const passes = 900;
    const noodle = p.prop(`<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><g class="hang"><path d="M0 2 C25 74 75 74 100 2" fill="none" stroke="#b98a34" stroke-width="7" vector-effect="non-scaling-stroke"/><path d="M0 2 C25 74 75 74 100 2" fill="none" stroke="#ffe9a8" stroke-width="5" vector-effect="non-scaling-stroke"/></g></svg>`, mid, wide, high * 0.5, level + high * 0.5);
    animate(noodle, [{ clipPath: 'inset(-90% 100% -20% 0)' }, { clipPath: 'inset(-90% 0 -20% 0)' }], passes, 1200, SOFT);
    // It hangs, it is pulled tight, and every tug after that is a note.
    const plucks = [3500, 4100, 4700, 5100, 5500, 6300];
    // Its ends stay between the sticks, which lean back with the cats.
    const tip = (lean: number) => {
      const angle = (lean * Math.PI) / 180;
      return { sx: 1 + (2 * 37 * unit * (1 - Math.cos(angle) + Math.sin(angle))) / wide, y: -37 * unit * (Math.sin(angle) + Math.cos(angle) - 1) };
    };
    track(noodle, [[2500, tip(0), SOFT], [2800, tip(6)], [3000, tip(2), SOFT], [3300, tip(9)], ...range(12, (beat): Key => [3700 + beat * 300, tip(beat % 2 ? 9 : 7), SOFT])]);
    // (The curve is what is squeezed, not its picture: the noodle keeps its thickness.)
    track(noodle.querySelector('.hang')!, [[passes, { sy: 1 }], [2500, {}, SOFT], [2800, { sy: 0.4 }], [3000, { sy: 0.6 }, SOFT], [3300, { sy: 0.03 }], ...plucks.flatMap((at, index) => range(Math.min(6, Math.floor(((plucks[index + 1] ?? at + 700) - at - 20) / 60)), (beat): Key => [at + beat * 60, { sy: (beat % 2 ? -1 : 1) * 0.42 * (1 - beat / 6) + 0.03 }]))]);
    for (const [index, at] of plucks.entries()) {
      const note = p.prop(svg('0 0 30 44', index % 2 ? '<path d="M10 36 V6 L26 2 V32" fill="none" stroke="#ffe9a8" stroke-width="3.4"/><ellipse cx="6" cy="37" rx="6" ry="4.6" fill="#ffe9a8"/><ellipse cx="22" cy="33" rx="6" ry="4.6" fill="#ffe9a8"/>' : '<path d="M14 36 V4 C16 12 26 12 24 22" fill="none" stroke="#ffe9a8" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="9" cy="37" rx="6.4" ry="5" fill="#ffe9a8"/>'), mid, high * 0.17, high * 0.25, level);
      track(note, [[at, { s: 0, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 1300, { s: 1.3, x: (index - 2.5) * wide * 0.2, y: -p.room * (0.24 + (index % 3) * 0.07), r: index % 2 ? 14 : -14 }, SOFT], [at + 1900, { o: 0 }]]);
      p.say('pluck', at);
    }
    p.say('swish', passes, 1500);
    p.say('twang', 3300);
    p.voice('purr', 6700);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#ffe9a8', '#c8453d', '#2f6f9e', '#ffffff'], sounds: ['pluck'] },
};
export default day;
