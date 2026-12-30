/** Cable Car Day: the rows tilt into steep streets and the tiles slide to the bay; a car climbs, and cats hop on at every corner. */
import { catSitSvg } from '../../ui/pets';
import { IN, OUT, SOFT, headSvg, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const CAR = `<path d="M8 26 H192 L184 12 H16 Z" fill="#7a2b22" stroke="#33100c" stroke-width="2.4" stroke-linejoin="round"/><path d="M34 12 L42 3 H158 L166 12 Z" fill="#8f3a2e" stroke="#33100c" stroke-width="2"/><rect x="14" y="26" width="172" height="40" fill="#ffe9b8" stroke="#33100c" stroke-width="2.4"/><rect x="62" y="28" width="76" height="36" fill="#a9d2e6" stroke="#33100c" stroke-width="2"/><path d="M87 28 V64 M113 28 V64 M34 26 V66 M52 26 V66 M148 26 V66 M166 26 V66" stroke="#7a4a1c" stroke-width="3.4"/><path d="M8 66 H192 V84 H8 Z" fill="#b5402f" stroke="#33100c" stroke-width="2.4"/><path d="M20 75 H180" stroke="#ffd86b" stroke-width="3"/><path d="M2 84 H198 V90 H2 Z" fill="#4b2f1a"/><g fill="#3a3f45" stroke="#17191c" stroke-width="2"><circle cx="46" cy="94" r="8"/><circle cx="154" cy="94" r="8"/></g><g class="bell" style="transform-origin:100px -4px"><path d="M93 3 C93 -9 107 -9 107 3 Z" fill="#f4c542" stroke="#7d5a10" stroke-width="1.8"/></g>`;
const HOUSES = ['#e8a9b0', '#a9cbe0', '#f2d58c', '#b5d6a4', '#d2b4e0'];

const day: DayScene = {
  reload: [5300, (b) => {
    const sea = b.prop(`<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 ${range(10, () => 'q5 -10 10 0 t10 0').join(' ')} V60 H0 Z" fill="#4f9cc4"/><path d="M0 32 ${range(10, () => 'q5 -8 10 0 t10 0').join(' ')}" fill="none" stroke="#d5eefa" stroke-width="2"/></svg>`, b.mid.x, b.box.bottom - b.box.height * 0.04, b.box.width * 1.06, b.box.height * 0.2);
    track(sea, [[300, { y: b.box.height * 0.3, o: 0 }], [320, { o: 1 }, OUT], [900, { y: 0 }], [4700, {}, IN], [5200, { y: b.box.height * 0.3, o: 0 }]]);
    // Every row is a street of its own, and each next one is as steep the other way.
    const angle = 17;
    const tan = Math.tan((angle * Math.PI) / 180);
    for (const tile of b.tiles) {
      const way = tile.row % 2 ? 1 : -1;
      const tilt = 500 + (tile.row / b.rows) * 560;
      const slope = way * tile.dx * tan;
      const down = way > 0 ? b.box.right - tile.x : tile.x - b.box.left;
      const start = 1650 + ((b.rows - 1 - tile.row) / b.rows) * 1500 + (down / b.box.width) * 330;
      const slide = down + b.size * 0.9;
      const fall = b.box.bottom - tile.y;
      track(tile.el, [
        [tilt, {}, SOFT], [tilt + 520, { y: slope, r: way * angle }],
        [start, {}, IN], [start + 480, { x: way * slide, y: slope + slide * tan }, IN],
        [start + 480 + 420 * Math.sqrt(Math.max(0.08, fall / b.box.height)), { x: way * slide * 1.06, y: fall + b.size * 0.4, r: way * 80 }], [start + 500 + 420 * Math.sqrt(Math.max(0.08, fall / b.box.height)), { o: 0 }],
      ]);
    }
    range(12, (index) => {
      const at = 2250 + index * 190;
      const side = (index % 4) < 2 ? (index % 2 ? 1 : -1) : (index % 2 ? 0.86 : -0.86);
      const drop = b.prop(svg('0 0 60 40', '<path d="M4 40 C2 24 10 16 8 4 C18 12 20 22 24 26 C26 14 30 8 30 0 C32 10 36 16 38 26 C42 20 44 10 54 4 C50 16 58 24 56 40 Z" fill="#d5eefa" stroke="#4f9cc4" stroke-width="2"/>'), b.mid.x + side * b.box.width * 0.5, b.box.bottom - b.box.height * 0.13, b.size * 1.8, b.size * 1.2);
      drop.style.transformOrigin = '50% 100%';
      track(drop, [[at, { sy: 0 }, OUT], [at + 160, { sy: 1.2 }], [at + 380, { sy: 0 }]]);
    });
    b.say('swish', 1700, 2300, 2900);
    b.say('splash', 2350, 3000, 3700);
    b.say('clank', 900);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#8ec5e6, #f6e6c8)');
    const width = p.width;
    const [low, top] = [p.room * 0.08, p.room * 0.5];
    // The hill goes up in steps, as those streets do: a slope, a corner, and a slope.
    const corners = 4;
    const ground = (x: number) => {
      const part = Math.max(0, Math.min(1, x / width)) * corners;
      const step = Math.min(corners - 1, Math.floor(part));
      const within = part - step;
      return low + ((step + (within < 0.24 ? 0 : (within - 0.24) / 0.76)) / corners) * (top - low);
    };
    const line = range(61, (index) => `${((index / 60) * 400).toFixed(1)} ${(200 - (ground((index / 60) * width) / p.room) * 200).toFixed(1)}`).join('L');
    const houses = Math.max(5, Math.round(width / 88));
    const each = width / houses;
    range(houses, (index) => {
      const x = (index + 0.5) * each;
      const high = Math.min(p.room * 0.42, each * 1.3) * (0.86 + 0.14 * (index % 3));
      p.prop(`<svg viewBox="0 0 60 90" preserveAspectRatio="none" aria-hidden="true"><path d="M4 90 V28 L30 6 L56 28 V90 Z" fill="${HOUSES[index % 5]}" stroke="#5a4636" stroke-width="2" stroke-linejoin="round"/><path d="M1 30 L30 4 L59 30" fill="none" stroke="#fffaf0" stroke-width="4"/><g fill="#fffaf0" stroke="#5a4636" stroke-width="1.4"><path d="M12 36 H26 V54 H12 Z M34 36 H48 V54 H34 Z"/><circle cx="30" cy="23" r="4.6"/></g></svg>`, x, each * 0.96, high + each * 0.4, p.floor - ground(x) + each * 0.4);
    });
    p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200 L${line} L400 200 Z" fill="#8b8f94"/><path d="M${line}" fill="none" stroke="#5a5e63" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, width / 2, width, p.room);
    const wide = Math.min(width * 0.4, p.room * 0.72);
    const high = wide * 0.52;
    // Car and riders are one drawing, so that nobody is left behind.
    const cat = 34;
    const seats = [[24, 63], [176, 63], [4, 86], [196, 86], [44, 66], [156, 66], [70, 5], [130, 5]] as const;
    // Those on the steps and on the roof are seen whole; of the others, once they are in, only the face at the window.
    const outside = [2, 3, 6, 7];
    const whole = 40;
    const riders = seats.map(([sx, sy], index) => `<g class="rider"><g class="hops"><svg x="${sx - (whole * 25) / 64}" y="${sy - whole}" width="${(whole * 50) / 64}" height="${whole}" overflow="visible">${catSitSvg(index, 'happy')}</svg></g>${outside.includes(index) ? '' : `<g class="in"><svg x="${sx - cat / 2}" y="${sy - cat * 0.82}" width="${cat}" height="${cat * 0.87}" overflow="visible">${headSvg(index)}</svg></g>`}</g>`).join('');
    const car = p.prop(svg('0 -8 200 110', CAR + riders), 0, wide, high + wide * 0.03, p.floor);
    const [from, to] = [-wide * 0.7, width * 0.63];
    const [start, end] = [300, 6200];
    const stops = [0.16, 0.36, 0.54, 0.7];
    const place = (part: number, at: number, easing?: string): Key => {
      const x = from + (to - from) * part;
      const slope = (ground(x + wide * 0.28) - ground(x - wide * 0.28)) / (wide * 0.56);
      return [at, { x, y: -(ground(x - wide * 0.2) + ground(x + wide * 0.2)) / 2 - 2, r: (-Math.atan(slope) * 180) / Math.PI }, easing];
    };
    const keys: Key[] = [];
    const legs = [0, ...stops, 1];
    const time = (end - start) / (legs.length - 1);
    const arrivals: number[] = [];
    for (let leg = 1; leg < legs.length; leg += 1) {
      const begin = start + (leg - 1) * time;
      const run = time * 0.68;
      for (let step = 0; step <= 10; step += 1) {
        const share = step / 10;
        keys.push(place(legs[leg - 1]! + (legs[leg]! - legs[leg - 1]!) * (share * share * (3 - 2 * share)), begin + run * share));
      }
      arrivals.push(begin + run);
    }
    track(car, keys);
    for (const [index, rider] of [...car.querySelectorAll<SVGElement>('.rider')].entries()) {
      const at = arrivals[Math.floor(index / 2)]! + (index % 2) * 110;
      const side = index % 2 ? 1 : -1;
      track(rider, [[at - 1, { x: side * 46, y: 40, o: 0 }], [at, { o: 1 }, OUT], [at + 160, { x: side * 22, y: -24 }, IN], [at + 320, { x: 0, y: 0 }]]);
      const face = rider.querySelector('.in');
      if (face) {
        track(face, [[at + 318, { o: 0 }], [at + 320, { o: 1 }]]);
        track(rider.querySelector('.hops')!, [[at + 318, { o: 1 }], [at + 320, { o: 0 }]]);
      }
      p.say('hop', at);
    }
    const bell = car.querySelector('.bell')!;
    track(bell, [[0, { r: 0 }], ...arrivals.flatMap((at) => range(5, (ring) => [at + ring * 70, { r: ring === 4 ? 0 : ring % 2 ? 24 : -24 }] as const))]);
    p.say('clank', ...arrivals.slice(0, 4), ...arrivals.slice(0, 4).map((at) => at + 170), end - 300);
    // The one who missed it runs behind.
    const small = high * 0.42;
    const late = p.prop(sideSvg(3), 0, small * 1.66, small, p.floor);
    track(late, range(19, (step) => {
      const x = -small * 2 + (width * 0.63 - wide * 0.5 - small * 0.8 + small * 2) * (step / 18);
      return [2400 + step * 230, { x, y: -ground(x) - (step % 2 ? small * 0.24 : 0), r: -14 }, SOFT] as const;
    }));
    p.voice('meow', 6300);
  }],
  show: { shapes: ['star', 'paper', 'coin'], colors: ['#b5402f', '#ffd86b', '#a9d2e6', '#ffffff'], sounds: ['clank'] },
};
export default day;
