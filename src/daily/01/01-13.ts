/** Rubber Ducky Day: the plug is pulled and the board goes round and down; a small duck is followed by larger and larger ones. */
import { catSitSvg } from '../../ui/pets';
import { SITTING } from '../../ui/season-kit';
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const DUCK = '<path d="M14 58 C2 52 2 40 8 36 C18 46 34 42 42 36 C30 28 32 6 52 4 C70 2 80 18 74 32 C92 40 92 70 70 78 C48 84 24 80 14 58 Z" fill="#ffd433" stroke="#a87408" stroke-width="2.6" stroke-linejoin="round"/><path d="M34 56 C40 48 58 48 62 56 C58 68 40 70 34 56 Z" fill="#ffc21a" stroke="#a87408" stroke-width="2"/><path d="M73 17 C84 12 94 16 96 20 C90 26 82 28 74 26 Z" fill="#f58a2c" stroke="#9a4a0c" stroke-width="2.2" stroke-linejoin="round"/><circle cx="62" cy="17" r="3.6" fill="#1b1410"/><circle cx="63.2" cy="15.8" r="1.2" fill="#fff"/>';
const duck = svg('0 0 100 84', DUCK);
const PLUG = svg('0 0 40 40', '<ellipse cx="20" cy="26" rx="18" ry="9" fill="#3a3f45" stroke="#17191c" stroke-width="2"/><ellipse cx="20" cy="21" rx="18" ry="9" fill="#565d65" stroke="#17191c" stroke-width="2"/><circle cx="20" cy="14" r="5" fill="none" stroke="#c4ccd2" stroke-width="3"/>');

const day: DayScene = {
  reload: [5300, (b) => {
    const water = b.prop('', b.mid.x, b.mid.y, b.box.width, b.box.height, true);
    water.style.background = 'radial-gradient(circle, #2f7fae, #8fd0ee 70%)';
    track(water, [[200, { o: 0 }], [900, { o: 1 }], [4300, {}], [4900, { o: 0 }]]);
    const hole = b.prop('', b.mid.x, b.mid.y, b.size * 1.5, b.size * 1.5, true);
    hole.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #0c1a24 40%, #1c4c6b 70%, transparent)';
    track(hole, [[1250, { s: 0 }, OUT], [1600, { s: 1 }], [4600, {}], [4900, { s: 0 }]]);
    // Whirls that turn with it, faster toward the middle.
    range(3, (index) => {
      const size = Math.min(b.box.width, b.box.height) * (0.4 + index * 0.27);
      const ring = b.prop(svg('0 0 100 100', '<path d="M50 6 A44 44 0 0 1 94 50 M50 94 A44 44 0 0 1 6 50 M22 22 A40 40 0 0 1 40 11 M78 78 A40 40 0 0 1 60 89" fill="none" stroke="#e4f6ff" stroke-width="2.4" stroke-linecap="round"/>'), b.mid.x, b.mid.y, size, size, true);
      track(ring, [[1500, { r: 0, o: 0 }, IN], [2200, { r: 120, o: 0.9 }], [4300, { r: 120 + 1000 / (index + 1), s: 0.7 }], [4600, { o: 0 }]]);
    });
    const plug = b.prop(PLUG, b.mid.x, b.mid.y, b.size * 1.7, b.size * 1.7);
    const chain = b.view.height;
    track(plug, [[250, { o: 0 }], [600, { o: 1 }], [1000, {}, IN], [1150, { y: 4 }], [1700, { y: -chain, r: 40 }]]);
    const most = Math.max(...b.tiles.map((tile) => Math.hypot(tile.dx, tile.dy)));
    const spin = (x: number, y: number, start: number, end: number, turns: number, size: number): Key[] => {
      const [far, from] = [Math.hypot(x, y), Math.atan2(y, x)];
      return range(19, (step) => {
        const part = step / 18;
        const turn = from + turns * Math.PI * 2 * part ** 1.7;
        const now = far * (1 - part ** 1.5);
        return [start + (end - start) * part, { x: Math.cos(turn) * now - x, y: Math.sin(turn) * now - y, r: turns * 360 * part ** 1.7, s: 1 - size * part ** 2 }] as const;
      });
    };
    for (const tile of b.tiles) {
      const near = Math.hypot(tile.dx, tile.dy) / most;
      const end = 2500 + near * 2100;
      track(tile.el, [...spin(tile.dx, tile.dy, 1350, end, 1 + near * 0.9, 0.85), [end + 20, { o: 0 }]]);
    }
    // One stays on top for as long as it can.
    const wide = b.size * 2.6;
    const [dx, dy] = [b.box.width * 0.3, -b.box.height * 0.24];
    const float = b.prop(duck, b.mid.x + dx, b.mid.y + dy, wide, wide * 0.84);
    track(float, [[300, { s: 0 }, OUT], [700, { s: 1 }], [1000, { r: -6 }, SOFT], ...spin(dx, dy, 1400, 4500, 2, 0.8).map(([at, pose, easing]) => [at, { ...pose, r: Math.sin(at / 160) * 14 }, easing] as Key), [4700, { s: 0 }]]);
    b.say('pop', 1200);
    b.say('bubble', 1700, 2300, 2900, 3500, 4100);
    b.say('squeak', 4650);
  }],
  win: [8000, (p) => {
    p.sky('linear-gradient(#fbe3ea 0 58%, #b8e2f2 58%, #6fb8d8)');
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V100 H0 Z" fill="none"/><g stroke="#ffffff" stroke-width="1.6" opacity="0.7">${range(9, (index) => `<path d="M${index * 50} 0 V100"/>`).join('')}<path d="M0 33 H400 M0 66 H400"/></g></svg>`, p.width / 2, p.width, p.floor * 0.58, p.floor * 0.58);
    const crests = Math.max(3, Math.round(p.width / (p.room * 0.26)));
    const wave = (foot: number, color: string, beat: number) => {
      const strip = p.prop(`<svg viewBox="0 0 ${crests * 40} 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 ${range(crests, () => 'q10 -12 20 0 t20 0').join(' ')} V40 H0 Z" fill="${color}"/></svg>`, p.width / 2, p.width * 1.24, p.room * 0.3, foot);
      track(strip, range(11, (index) => [index * beat, { x: index % 2 ? p.width * 0.05 : -p.width * 0.05 }, SOFT] as const));
      return strip;
    };
    const high = p.room * 0.98;
    const biggest = Math.min(high * 1.05, p.width * 1.15);
    const sizes = [0.11, 0.19, 0.31, 0.48];
    const across = 2100;
    wave(p.floor - p.room * 0.16, '#a5dbf0', 900);
    for (const [index, part] of sizes.entries()) {
      const wide = biggest * part * 1.15;
      const at = 300 + index * 1050;
      const one = p.prop(duck, p.width / 2, wide, wide * 0.84, p.floor - p.room * 0.14 + wide * 0.05);
      const [from, to] = [-p.width / 2 - wide, p.width / 2 + wide];
      track(one, range(9, (step) => [at + (step / 8) * (across + index * 250), { x: from + ((to - from) * step) / 8, y: step % 2 ? -wide * 0.05 : 0, r: step % 2 ? 5 : -5 }, SOFT] as const));
      p.say('squeak', at + 500);
    }
    // And then the light goes, because of the next one. A cat steers it.
    const at = 4700;
    // It sits on the far side of the duck's back, so its paws are out of sight.
    const head = biggest * 0.36;
    const rider = p.prop(catSitSvg(1, 'happy'), p.width / 2 - biggest * 0.24, head * SITTING, head, p.floor - biggest * 0.3);
    const giant = p.prop(svg('0 0 100 84', DUCK), p.width / 2, biggest, biggest * 0.84, p.floor + biggest * 0.02);
    track(giant, [[at, { x: -p.width / 2 - biggest * 0.6, r: -4 }, OUT], [at + 1400, { x: 0, r: 3 }, SOFT], [at + 2000, { r: -3 }, SOFT], [at + 2700, { r: 2 }, SOFT], [at + 3300, { r: 0 }]]);
    track(rider, [[at, { x: -p.width / 2 - biggest * 0.6 }, OUT], [at + 1400, { x: 0 }], [at + 1600, { y: -head * 0.2 }, IN], [at + 1800, { y: 0 }]]);
    wave(p.floor, '#6fb8d8', 760);
    p.say('honk', at + 700);
    p.say('splash', at + 300);
    p.voice('meow', at + 1650);
  }],
  show: { shapes: ['bubble', 'drop', 'star'], colors: ['#ffd433', '#8fd0ee', '#ffffff', '#f58a2c'], sounds: ['squeak'] },
};
export default day;
