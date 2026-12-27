/** Save the Florida Panther Day: headlights go by, a sign lights up, and the tiles wait and cross safely through a tunnel below; under a wide bridge a mother leads her cubs home. */
import { IN, OUT, SOFT, cover, range, svg, track, wildSide, type DayScene, type Key, type WildCoat } from '../season-kit-daily';

const COAT: WildCoat = { fur: '#c99a62', line: '#4a3018', mark: '#7a5630', pale: '#f6ead4' };
const CUB_SPOTS = [[34, 30], [46, 28], [58, 31], [70, 28], [82, 31], [40, 39], [54, 41], [68, 39], [80, 41]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.4" fill="#7a5630"/>`).join('');
/** A car from the side, 120 x 44, on its way to the right with its lights on. */
const car = (paint: string) => svg('0 0 120 44', `<path d="M112 22 L230 6 V44 L112 30 Z" fill="#fff3b0" opacity="0.4"/><path d="M4 34 V22 C6 16 22 16 28 14 L42 3 H76 L92 15 C108 16 116 20 116 26 V34 Z" fill="${paint}" stroke="#14141c" stroke-width="2.4" stroke-linejoin="round"/><path d="M36 14 L45 6 H57 V14 Z M62 6 H74 L84 14 H62 Z" fill="#bfe0f0"/><circle cx="28" cy="35" r="8" fill="#1c1c24" stroke="#8a94a0" stroke-width="3"/><circle cx="92" cy="35" r="8" fill="#1c1c24" stroke="#8a94a0" stroke-width="3"/><circle cx="113" cy="24" r="3.4" fill="#fff6c0"/>`);
/** The dark shape of the animal, small, for the sign: 60 x 34. */
const SHAPE = '<path d="M6 12 C2 18 4 24 -1 27 M6 12 C16 8 30 10 38 9 C40 3 44 2 46 4 L49 2 L51 6 C56 8 55 13 50 14 L47 16 V29 H43 L42 18 H20 L17 29 H13 L13 19 L9 28 H5 L7 16 Z" fill="#1c1c24" stroke="#1c1c24" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const road = height * 0.24;
    const [north, south] = [b.mid.y - road / 2, b.mid.y + road / 2];
    const land = b.prop('', b.mid.x, b.mid.y, width, height, true);
    land.style.cssText += ';border-radius:6px;background:linear-gradient(#1c3a34, #16302c)';
    track(land, [[300, { o: 0 }], [800, { o: 1 }], [4950, {}, SOFT], [5450, { o: 0 }]]);
    // The tunnel is dark at first, and lit when the sign is.
    const lane = Math.max(b.size * 2.2, width * 0.24);
    const path = b.prop('', b.mid.x, b.mid.y, lane, road * 1.5, true);
    b.layer.insertBefore(path, land.nextSibling);
    path.style.cssText += ';background:linear-gradient(#0c1a18, #c9a860 22%, #e0c078 50%, #c9a860 78%, #0c1a18);border-radius:8px';
    track(path, [[700, { o: 0 }], [900, { o: 0.35 }], [2150, {}], [2300, { o: 1 }], [4850, {}], [5250, { o: 0 }]]);
    const lamp = 2200;
    const across = (index: number, count: number) => lamp + 250 + (index / count) * 1750;
    for (const side of [-1, 1]) {
      const mine = b.tiles.filter((tile) => (tile.dy < 0 || (tile.dy === 0 && tile.dx < 0) ? -1 : 1) === side);
      // First those that are nearest to the way in.
      mine.sort((one, two) => Math.abs(one.dx) + Math.abs(one.dy) - Math.abs(two.dx) - Math.abs(two.dy));
      for (const [index, tile] of mine.entries()) {
        const edge = side < 0 ? north - b.size * 0.6 : south + b.size * 0.6;
        const depth = side < 0 ? (tile.y - top) / (b.mid.y - top) : (bottom - tile.y) / (bottom - b.mid.y);
        const field = height * 0.36;
        const wait = { x: -tile.dx * 0.1 + (b.random() - 0.5) * 6, y: edge + side * (1 - depth) * field - tile.y };
        const at = across(index, mine.length);
        const seat = (b.random() - 0.5) * lane * 0.6;
        const night = cover(tile, 'background:#0c1a2c;border-radius:4px');
        track(night, [[800, { o: 0 }], [1100, { o: 0.45 }], [at, {}], [at + 300, { o: 0 }]]);
        const beyond = side < 0 ? south : north;
        track(tile.el, [[450, { x: 0, y: 0, s: 1 }, SOFT], [950, { ...wait, s: 0.62 }], [at, {}, SOFT], [at + 260, { x: b.mid.x + seat - tile.x, y: edge - tile.y }], [at + 560, { y: beyond - side * b.size * 0.6 - tile.y }, IN], [at + 1050, { x: b.mid.x + seat * 5 - tile.x, y: (side < 0 ? b.view.height + b.size : -b.size * 2) - tile.y, s: 0.8, r: seat * 0.6 }]]);
      }
    }
    const top2 = b.prop('', b.mid.x, b.mid.y, b.view.width * 1.02, road);
    top2.style.cssText += `;background:repeating-linear-gradient(90deg, #f3d86a 0 30px, transparent 30px 60px) 0 50% / 100% 4px no-repeat, linear-gradient(#c8ccd4 0 4%, #3a3e4a 4% 96%, #c8ccd4 96%)`;
    top2.style.width = `${(b.view.width * 1.02).toFixed(0)}px`;
    track(top2, [[250, { x: -b.view.width * 1.05 }, OUT], [800, { x: 0 }], [4850, {}, IN], [5400, { x: b.view.width * 1.1 }]]);
    const long = Math.min(road * 1.5, width * 0.4);
    for (const [index, paint] of ['#c23a4a', '#3f78b8', '#8a94a0', '#e0a03a', '#5ca06a', '#a85ca0'].entries()) {
      const back = index % 2 === 1;
      const y = back ? b.mid.y - road * 0.22 : b.mid.y + road * 0.22;
      const one = b.prop(back ? car(paint).replace('<svg ', '<svg style="transform:scaleX(-1)" ') : car(paint), b.mid.x, y, long, long * 0.37);
      const far = b.view.width / 2 + long * 2.2;
      const at = 850 + index * 560;
      track(one, [[at, { x: back ? far : -far }], [at + 1150, { x: back ? -far : far }]]);
      b.say('whoosh', at + 350);
    }
    const size = Math.min(width * 0.27, height * 0.2);
    const sign = b.prop(svg('0 0 60 90', `<path d="M30 58 V90" stroke="#8a94a0" stroke-width="5"/><path d="M30 2 L58 30 L30 58 L2 30 Z" fill="#6b5c1c" stroke="#1c1c24" stroke-width="2.4" stroke-linejoin="round"/><path class="lit" d="M30 2 L58 30 L30 58 L2 30 Z" fill="#ffd83a" stroke="#1c1c24" stroke-width="2.4" stroke-linejoin="round"/><g transform="translate(8 17) scale(0.78)">${SHAPE}</g>`), left + (right - left) * 0.14, north - size * 0.52, size * 0.8, size * 1.2);
    sign.style.zIndex = '4';
    track(sign, [[900, { s: 0, y: size * 0.4 }, OUT], [1250, { s: 1, y: 0 }], [4800, {}, IN], [5200, { s: 0 }]]);
    track(sign.querySelector('.lit')!, [[lamp, { o: 0 }], [lamp + 50, { o: 1 }], [lamp + 130, { o: 0.2 }], [lamp + 200, { o: 1 }]]);
    b.say('jingle', lamp);
    b.say('scuttle', 2600, 3200, 3800);
    b.voice('trill1', 4600);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#101c3c, #2c4a6b 60%, #3f6b70)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const moon = h * 0.2;
    p.prop('', w * 0.2, moon, moon, p.floor - h * 0.74).style.cssText += ';border-radius:50%;background:#fbf4d4;box-shadow:0 0 60px #fbf4d466';
    for (const index of range(phone ? 12 : 22, (one) => one)) p.prop('', w * ((index * 0.618) % 1), 3, 3, p.floor - h * (0.7 + ((index * 0.37) % 0.28))).style.cssText += ';border-radius:50%;background:#fff';
    const PALM = svg('0 0 100 160', '<path d="M52 160 C56 110 54 80 48 44" fill="none" stroke="#1c2c2c" stroke-width="9"/><g fill="#1c3a30" stroke="#0c1c18" stroke-width="1.6" stroke-linejoin="round"><path d="M48 44 C30 24 10 26 -6 44 C14 38 32 40 48 44 Z M48 44 C66 24 88 26 104 46 C84 38 66 40 48 44 Z M48 44 C38 18 20 8 2 12 C20 20 36 30 48 44 Z M48 44 C58 16 78 6 96 12 C76 20 60 30 48 44 Z M48 44 C46 24 50 6 62 -6 C62 14 58 32 48 44 Z M48 44 C30 48 18 62 14 80 C28 68 40 58 48 44 Z M48 44 C68 48 80 64 84 82 C70 70 58 58 48 44 Z"/></g>');
    const deck = p.floor - h * 0.44;
    for (const [x, tall] of phone ? [[0.1, 0.42], [0.86, 0.5]] as const : [[0.06, 0.5], [0.34, 0.36], [0.72, 0.46], [0.94, 0.56]] as const) {
      const palm = p.prop(PALM, w * x, h * tall * 0.62, h * tall, deck + h * 0.04);
      track(palm, range(7, (beat): Key => [beat * 1600, { r: beat % 2 ? 1.6 : -1.6 }, SOFT]));
    }
    // Under the road: water, saw grass and a dry way through.
    p.prop('', mid, w, h * 0.4).style.background = 'linear-gradient(#1c3c44, #24504c 35%, #3a5c3c 70%, #2c4a30)';
    p.prop('', w * 0.24, w * 0.2, h * 0.05, p.floor - h * 0.3).style.cssText += ';background:repeating-linear-gradient(#fbf4d466 0 2px, transparent 2px 8px);border-radius:50%';
    const legs = phone ? [0.08, 0.92] : [0.1, 0.37, 0.63, 0.9];
    for (const x of legs) p.prop('', w * x, h * 0.075, h * 0.3, p.floor - h * 0.14).style.cssText += ';background:linear-gradient(90deg, #a8b0b4, #6b747c);box-shadow:0 0 0 2px #2c343c';
    p.prop('', mid, w * 1.02, h * 0.055, deck + h * 0.05).style.background = 'linear-gradient(#5c6670, #3a424c)';
    const traffic = Math.min(h * 0.3, w * 0.34);
    for (const [index, paint] of ['#c23a4a', '#3f78b8', '#e0a03a', '#8a94a0', '#5ca06a'].entries()) {
      const one = p.prop(car(paint), 0, traffic, traffic * 0.37, deck + h * 0.002);
      const at = 400 + index * 1750;
      track(one, [[at, { x: -traffic * 0.6 }], [at + 2300, { x: w + traffic * 2 }]]);
      p.say('whoosh', at + 700);
    }
    p.prop('', mid, w * 1.02, h * 0.03, deck + h * 0.006).style.background = 'repeating-linear-gradient(90deg, #aab4bc 0 6px, #7a848c 6px 60px)';
    const size = Math.min(h * 0.46, w * 0.5);
    const foot = p.floor - h * 0.05;
    const walk = (at: number, from: number, to: number, steps: number, lift: number, beat = 230): Key[] => range(steps + 1, (step): Key => [at + step * beat, { x: from + ((to - from) * step) / steps, y: step % 2 ? -lift : 0, r: step % 2 ? -1.6 : 1.2 }, SOFT]);
    const cub = size * 0.46;
    const gap = size * 0.52;
    // She goes first, stops in the middle, looks back and counts.
    const stop = mid + size * (phone ? 0.24 : 0.5);
    const home = w + size * 1.4;
    const waits = 1000 + 12 * 230;
    const goes = 7200;
    const mother = p.prop(wildSide(COAT), 0, size, size * 0.54, foot);
    track(mother, [...walk(1000, -size * 0.8, stop, 12, h * 0.008), [waits + 250, { y: 0, r: 0 }, SOFT], [waits + 600, { r: -4 }, SOFT], [goes - 100, { r: 0 }], ...walk(goes, stop, home, 9, h * 0.008)]);
    const row = [0, 1, 2].map((index) => ({ at: 1500 + index * 260, stands: stop - size * 0.5 - (index + 0.35) * gap * 0.82, foot: foot + h * (index % 2 ? 0.02 : 0.034) }));
    for (const [index, one] of row.entries()) {
      const small = p.prop(wildSide(COAT, CUB_SPOTS), 0, cub, cub * 0.54, one.foot);
      if (index < 2) track(small, [...walk(one.at, -size - index * gap, one.stands, 14, h * 0.016, 190), [one.at + 2800, { y: 0, r: 0 }, OUT], [5600 + index * 200, {}, OUT], [5750 + index * 200, { y: -h * 0.03 }, IN], [5900 + index * 200, { y: 0 }], ...walk(goes + 200 + index * 160, one.stands, home - size * 0.6 - index * gap * 0.4, 13, h * 0.016, 160)]);
      else {
        // The third found something that hops. It comes when it is called.
        const early = w * (phone ? 0.02 : 0.1);
        track(small, [...walk(1900, -size, early, 6, h * 0.016, 210), [3400, { y: 0, r: 0 }, OUT], [3650, { y: -h * 0.07, r: -14 }, IN], [3850, { y: 0, r: 8 }], [4300, { r: 0 }, OUT], [4550, { y: -h * 0.09, r: -14 }, IN], [4770, { y: 0, r: 8 }], [5300, { r: 0 }, SOFT], ...walk(5700, early, one.stands, 8, h * 0.03, 130), [6900, { y: 0, r: 0 }], ...walk(goes + 420, one.stands, home - size, 14, h * 0.016, 145)]);
        const hopper = p.prop(svg('0 0 40 24', '<path d="M4 20 C8 10 20 8 30 14 C34 16 34 20 30 21 H8 Z" fill="#8ac85c" stroke="#2c4a1c" stroke-width="2" stroke-linejoin="round"/><path d="M12 14 L20 2 L24 20" fill="none" stroke="#2c4a1c" stroke-width="2.4" stroke-linejoin="round"/><circle cx="29" cy="15" r="1.6" fill="#14200c"/>'), early + cub * 0.66, cub * 0.24, cub * 0.15, one.foot);
        track(hopper, [[1800, { y: 0 }], [3450, {}, OUT], [3650, { x: cub * 0.2, y: -h * 0.13 }, IN], [3850, { x: cub * 0.4, y: 0 }], [4350, {}, OUT], [4550, { x: cub * 0.1, y: -h * 0.15 }, IN], [4770, { x: -cub * 0.4, y: 0 }], [5150, {}, OUT], [5400, { x: -cub * 0.9, y: -h * 0.12 }, IN], [5650, { x: -cub * 1.8, y: 0 }]]);
      }
    }
    const blades = Math.round(w / 26);
    const grass = p.prop(`<svg viewBox="0 0 ${blades * 20} 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 ${range(blades, (index) => `L${index * 20 + 2} 26 L${index * 20 + 6} ${4 + ((index * 7) % 14)} L${index * 20 + 10} 27 L${index * 20 + 16} ${10 + ((index * 5) % 9)}`).join(' ')} L${blades * 20} 26 V40 Z" fill="#16302a"/></svg>`, mid, w, h * 0.075);
    grass.style.pointerEvents = 'none';
    // Small green lights along the last of the way.
    const lights = goes + 1000;
    for (const index of range(5, (one) => one)) {
      const firefly = p.prop('', w * (0.16 + index * 0.17), 7, 7, p.floor - h * (0.16 + (index % 2) * 0.07));
      firefly.style.cssText += ';border-radius:50%;background:#e6ffa0;box-shadow:0 0 12px 4px #d0ff7088';
      track(firefly, [[lights - 600 + index * 120, { o: 0 }], [lights + index * 120, { o: 1, y: -h * 0.03 }, SOFT], [lights + 900 + index * 120, { o: 0.3, y: 0 }, SOFT], [lights + 1500, { o: 1 }]]);
    }
    p.say('hop', 3450, 4350);
    p.voice('trill2', 5500, 0.75);
    p.voice('kitten1', 5900);
    p.voice('purr', 7300, 0.8);
  }],
  show: { shapes: ['paw', 'leaf', 'spark'], colors: ['#ffd83a', '#c99a62', '#8ac85c', '#fbf4d4'] },
};
export default day;
