/** Reel Film Day: the columns are strips of film that run through the gate, faster and faster, and run out; a paw in the beam is the monster. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const day: DayScene = {
  reload: [5400, (b) => {
    const { height, top, bottom } = b.box;
    const { fur, line } = catCoat(0);
    // One picture after another of a cat that jumps: on film, each tile is the next.
    const frame = (index: number): string => {
      const lift = [0, 3, 6, 7, 6, 3][index % 6]!;
      return `<svg viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" fill="#1c1a20"/><g fill="#f3ecd9">${range(3, (hole) => `<rect x="1.5" y="${3 + hole * 10}" width="3.4" height="4.6" rx="0.8"/><rect x="25.1" y="${3 + hole * 10}" width="3.4" height="4.6" rx="0.8"/>`).join('')}</g><rect x="6.5" y="1.5" width="17" height="27" rx="1.5" fill="#e8dcc0"/><path d="M7 25 H23" stroke="#8a7a5c" stroke-width="1.4"/><ellipse cx="15" cy="${21 - lift}" rx="5" ry="3.6" fill="${fur}" stroke="${line}" stroke-width="0.9"/><circle cx="15" cy="${15 - lift}" r="3.2" fill="${fur}" stroke="${line}" stroke-width="0.9"/><path d="M12.2 ${13.5 - lift} l0.500 -3 l2 1.6 M17.8 ${13.5 - lift} l-0.5 -3 l-2 1.6" fill="${fur}" stroke="${line}" stroke-width="0.9"/></svg>`;
    };
    const run = 1300;
    const span = height + b.size * 2;
    for (const tile of b.tiles) {
      const at = 200 + (tile.row / b.rows) * 500 + (tile.col % 3) * 60;
      const film = cover(tile, 'inset:-1px 1px', frame(tile.row + tile.col * 2));
      track(film, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
      const down = tile.col % 2 === 0;
      // It jerks from picture to picture, then runs, then races, and the end of it flies off.
      const jerks = range(6, (index): Key[] => [[run + index * 200, { y: (down ? 1 : -1) * index * b.size, r: 0 }, OUT], [run + index * 200 + 90, { y: (down ? 1 : -1) * (index + 1) * b.size }]]).flat();
      const left = down ? bottom - tile.y : tile.y - top;
      const gone = 2700 + (left / span) * 1100 + tile.col * 40;
      track(tile.el, [...jerks, [2600, {}, IN], [gone, { y: (down ? 1 : -1) * (6 * b.size + left * 0.3) }], [gone + 420, { y: (down ? 1 : -1) * (b.view.height), x: (b.random() - 0.5) * b.size * 2 }], [gone + 430, { o: 0 }]]);
    }
    // The light of the gate, a bar over the middle; and what is left at the end is white, with a hair on it.
    const gate = b.prop('', b.mid.x, b.mid.y, b.box.width + 16, b.size * 1.9);
    gate.style.cssText += ';border:5px solid #3a3640;border-radius:8px;box-sizing:border-box;background:#fff3b844;box-shadow:0 0 26px #fff3b8';
    track(gate, [[700, { sx: 0, o: 0 }, OUT], [1100, { sx: 1, o: 1 }], ...range(18, (index): Key => [1300 + index * 170, { o: index % 2 ? 1 : 0.75 }]), [4500, { o: 1 }, IN], [4900, { sx: 0 }]]);
    const tail = b.prop('<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M30 0 C60 40 0 70 34 110 C60 140 10 160 26 200" fill="none" stroke="#1c1a20" stroke-width="12"/><path d="M30 0 C60 40 0 70 34 110 C60 140 10 160 26 200" fill="none" stroke="#f3ecd9" stroke-width="7" stroke-dasharray="4 6"/></svg>', b.mid.x, b.mid.y, b.size * 1.6, height * 0.5);
    track(tail, [[3950, { y: -b.view.height, o: 1 }], [4350, { y: -height * 0.15, r: 12 }], ...range(4, (index): Key => [4480 + index * 100, { r: index % 2 ? 16 : -16 }]), [5250, { y: b.view.height }]]);
    b.say('rattle', 1300, 1900, 2500, 3000, 3500);
    b.say('tok', ...range(6, (index) => run + index * 200));
    b.say('whoosh', 3600);
    b.say('drum-slap', 4400, 4500, 4600, 4700);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#17141f, #2c2433)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const wide = Math.min(w * 0.92, h * 1.15);
    const high = Math.min(h * 0.56, wide * 0.72);
    const base = p.floor - h * 0.33;
    const on = 900;
    // The screen and the film: a town at night, in gray, with somebody small in it.
    const screen = p.prop('', mid, wide, high, base);
    screen.style.cssText += ';background:#6b6660;border:6px solid #0d0b12;box-sizing:border-box';
    const film = p.prop(`<div style="position:absolute;inset:6px;overflow:hidden;background:linear-gradient(#cfc9b8, #f3ecd9)"><svg viewBox="0 0 200 144" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><circle cx="160" cy="28" r="12" fill="#ffffff"/><path d="M0 144 V96 H16 V78 H34 V92 H48 V66 H66 V98 H84 V84 H102 V100 H118 V72 H134 V94 H150 V82 H170 V98 H184 V88 H200 V144 Z" fill="#7a746a"/><g fill="#f3ecd9"><path d="M20 84 h4 v5 h-4 Z M52 74 h4 v5 h-4 Z M58 84 h4 v5 h-4 Z M88 90 h4 v5 h-4 Z M122 80 h4 v5 h-4 Z M156 88 h4 v5 h-4 Z"/></g><path d="M0 144 V122 H200 V144 Z" fill="#4a463e"/></svg></div>`, mid, wide, high, base);
    const flicker: Key[] = [[on, { o: 0 }], [on + 60, { o: 1 }], [on + 140, { o: 0.3 }], [on + 240, { o: 1 }], ...range(28, (index): Key => [on + 400 + index * 280, { o: index % 2 ? 1 : 0.9 }])];
    track(film, flicker);
    const actor = high * 0.26;
    const extras = [0.3, 0.44, 0.68].map((x, index) => {
      const one = p.prop(svg('0 0 40 44', `<path d="M10 42 C8 28 32 28 30 42 Z" fill="#8a847a" stroke="#2c2a26" stroke-width="2"/>${catFace(20, 18, 12, catCoat(1), 'calm')}`), mid + (x - 0.5) * wide, actor, actor * 1.1, base - high * 0.05);
      one.style.filter = 'grayscale(1)';
      return { one, x: (x - 0.5) * wide, index };
    });
    const [comes, grabs, end] = [2900, 5200, 6700];
    for (const { one, x, index } of extras) {
      track(one, [[on, { o: 0 }], [on + 250, { o: 1 }], ...range(4, (step): Key => [on + 500 + index * 90 + step * 380, { y: step % 2 ? -actor * 0.08 : 0, x: step * wide * 0.012 }]), [comes + 500, { y: 0 }, OUT], [comes + 620, { y: -actor * 0.4 }, IN], [comes + 760, { y: 0 }], ...range(8, (step): Key => [comes + 900 + step * 160, { x: (index - 1) * wide * 0.04 * (step % 2 ? 1 : -1), y: step % 2 ? -actor * 0.12 : 0 }]), [grabs + 100, { x: 0 }, IN], [grabs + 700, { x: (x < 0 ? -1 : 1) * wide * 0.5 - x + (x < 0 ? actor * 0.5 : -actor * 0.5) }], [grabs + 760, { o: 0 }]]);
    }
    // What is in the beam: five fingers high as a house, and it is only a paw.
    const box = p.prop('<div style="position:absolute;inset:6px;overflow:hidden"></div>', mid, wide, high, base);
    const shade = document.createElement('div');
    const pawW = high * 0.78;
    shade.style.cssText = `position:absolute;left:50%;top:0;width:${pawW}px;height:${high * 2}px;margin-left:${-pawW / 2}px;opacity:0.86`;
    shade.innerHTML = '<svg viewBox="0 0 80 200" preserveAspectRatio="none" aria-hidden="true"><path d="M20 200 V60 C4 50 6 34 16 30 C14 14 28 8 33 20 C34 4 50 4 50 20 C56 8 68 14 64 30 C76 34 76 50 60 60 V200 Z" fill="#17141f"/><path d="M14 31 L9 16 L20 22 M31 16 L30 1 L38 10 M50 14 L55 0 L57 14 M66 30 L76 18 L72 34" fill="#17141f"/></svg>';
    box.firstElementChild!.append(shade);
    track(shade, [[comes, { y: high * 1.1, x: wide * 0.3 }, OUT], [comes + 900, { y: high * 0.25, x: wide * 0.1, r: -8 }, SOFT], [comes + 1500, { x: -wide * 0.16, r: 8 }, SOFT], [comes + 2000, { x: 0, y: high * 0.05, r: 0, s: 1.15 }, IN], [grabs + 100, { y: high * 0.42, s: 1.3 }, OUT], [grabs + 500, { y: high * 0.2 }], [end, {}, SOFT], [end + 500, { y: high * 1.2 }]]);
    const finis = p.prop(svg('0 0 100 60', `<rect x="3" y="3" width="94" height="54" fill="#17141f" stroke="#f3ecd9" stroke-width="2"/><path d="M8 8 H92 V52 H8 Z" fill="none" stroke="#f3ecd9" stroke-width="1"/>${catFace(50, 31, 17, catCoat(1), 'happy')}`), mid, wide * 0.56, wide * 0.336, base - high * 0.14);
    finis.style.filter = 'grayscale(1)';
    track(finis, [[end + 450, { o: 0 }], [end + 750, { o: 1 }]]);
    // The house: the beam, the projector, and who is standing in front of it.
    const beam = p.prop('<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M100 100 L0 0 H200 Z" fill="#fff8d9" opacity="0.17"/></svg>', mid, wide, h * 0.25, p.floor - h * 0.1);
    track(beam, flicker);
    const machine = Math.min(w * 0.3, h * 0.3);
    p.prop(svg('0 0 100 80', '<g stroke="#0d0b12" stroke-width="2.6" stroke-linejoin="round"><path d="M20 34 H80 V72 H20 Z" fill="#5c5a70"/><path d="M42 24 H58 V36 H42 Z" fill="#8a88a0"/><circle cx="50" cy="52" r="10" fill="#fff3b8"/><path d="M28 72 L20 80 M72 72 L80 80" stroke-width="5"/></g>'), mid, machine, machine * 0.8, p.floor);
    for (const side of [-1, 1]) {
      const reel = p.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="18" fill="#8a88a0" stroke="#0d0b12" stroke-width="2.4"/>${range(5, (index) => `<circle cx="${(20 + Math.cos(index * 1.257) * 10).toFixed(1)}" cy="${(20 + Math.sin(index * 1.257) * 10).toFixed(1)}" r="4" fill="#17141f"/>`).join('')}<circle cx="20" cy="20" r="3" fill="#17141f"/>`), mid + side * machine * 0.34, machine * 0.4, machine * 0.4, p.floor - machine * 0.42);
      reel.style.transformOrigin = '50% 50%';
      track(reel, [[on, { r: 0 }], [end + 700, { r: 1500 }, OUT], [end + 1300, { r: 1600 }]]);
    }
    const size = Math.min(h * 0.26, w * 0.26);
    const cat = p.cat(2, mid + machine * 0.95, size, p.floor + size * 0.06);
    track(cat, [[300, { y: size * 1.2 }, OUT], [700, { y: 0 }], [comes - 200, {}, SOFT], [comes + 200, { r: -14, x: -size * 0.1 }], ...range(7, (index): Key => [comes + 600 + index * 330, { r: index % 2 ? -18 : -9 }, SOFT]), [end, { r: -12 }, SOFT], [end + 400, { r: 0, x: 0 }], ...range(6, (index): Key => [end + 900 + index * 230, { y: index % 2 ? 0 : -size * 0.05 }, SOFT])]);
    const small = p.prop(svg('0 0 60 30', '<path d="M58 22 C44 28 28 28 16 25 C4 26 0 16 6 11 C8 4 16 4 20 8 C32 6 46 8 58 8 Z" fill="#2f2d33" stroke="#0d0b12" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 14 h6 M9 8 l5 4" stroke="#0d0b12" stroke-width="1.8" stroke-linecap="round"/>'), mid + machine * 0.48, machine * 0.56, machine * 0.28, p.floor - machine * 0.76);
    small.style.transformOrigin = '100% 50%';
    track(small, [[comes - 200, { x: machine * 0.5, o: 0 }], [comes, { o: 1 }, OUT], [comes + 300, { x: 0 }], ...range(7, (index): Key => [comes + 600 + index * 330, { r: index % 2 ? 14 : -10 }, SOFT]), [end, { r: 0 }, IN], [end + 350, { x: machine * 0.5 }], [end + 360, { o: 0 }]]);
    p.say('tok', on);
    p.say('rattle', ...range(10, (index) => on + 300 + index * 620));
    p.say('theremin', comes + 200);
    p.say('spook', comes + 1500);
    p.voice('kitten2', comes + 600, 1.2);
    p.say('stomp', grabs + 100);
    p.voice('snicker', end + 500);
  }],
  show: { shapes: ['star', 'spark', 'paper'], colors: ['#fff3b8', '#f3ecd9', '#8a88a0', '#d9342c'] },
};
export default day;
