/** Dog Biscuit Appreciation Day: a dog buries the tiles and has no idea where; a biscuit machine jams, shudders, and then makes up for it. */
import { IN, OUT, SOFT, cover, dogSide, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { dogCoat, dogFace } from '../../ui/pets';

const BISCUIT = '<path d="M12 18 C4 18 2 28 9 31 C4 36 10 44 17 39 C19 37 20 35 21 33 H39 C40 35 41 37 43 39 C50 44 56 36 51 31 C58 28 56 18 48 18 C44 14 38 18 39 24 H21 C22 18 16 14 12 18 Z" fill="#d9a05c" stroke="#7a4a1c" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 28 h1 M33 28 h1 M13 27 h1 M46 27 h1" stroke="#7a4a1c" stroke-width="2.6" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const lawn = b.prop('', b.mid.x, b.mid.y, width, height, true);
    lawn.style.cssText += ';border-radius:6px;background:repeating-linear-gradient(115deg, #7ab35a 0 26px, #84bd63 26px 52px)';
    track(lawn, [[250, { o: 0 }], [700, { o: 1 }], [4900, {}, SOFT], [5400, { o: 0 }]]);
    const spots = [[0.26, 0.24], [0.74, 0.36], [0.28, 0.55], [0.72, 0.72], [0.3, 0.88], [0.72, 0.1]].map(([x, y], index) => ({ x: left + x! * width, y: top + y! * height, at: 1000 + index * 560 }));
    const digs = 400;
    for (const tile of b.tiles) {
      const spot = spots.reduce((one, two) => (Math.hypot(two.x - tile.x, two.y - tile.y) < Math.hypot(one.x - tile.x, one.y - tile.y) ? two : one));
      const biscuit = cover(tile, 'inset:-8%', `<svg viewBox="0 0 60 56" aria-hidden="true">${BISCUIT}</svg>`);
      const turn = 250 + b.random() * 450;
      track(biscuit, [[turn, { s: 0 }, OUT], [turn + 240, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[turn + 40, { o: 1 }], [turn + 220, { o: 0 }]]);
      const far = Math.hypot(spot.x - tile.x, spot.y - tile.y) / Math.hypot(width, height);
      const at = spot.at + 60 + far * 520;
      track(tile.el, [[at, { r: 0 }, OUT], [at + 130, { y: -b.size * 0.7, r: 50 }, IN], [at + 340, { x: spot.x - tile.x, y: spot.y - tile.y, s: 0.4, r: 240 }], [at + 350, { o: 0 }]]);
    }
    const size = Math.min(width * 0.52, 210);
    const mound = width * 0.34;
    for (const { x, y, at } of spots) {
      const heap = b.prop(svg('0 0 100 50', '<path d="M2 48 C10 20 28 6 48 6 C72 6 90 22 98 48 Z" fill="#8a5c38" stroke="#4a2e18" stroke-width="3" stroke-linejoin="round"/><path d="M22 34 l6 -5 M46 20 l7 3 M66 36 l6 -5 M40 40 h7" stroke="#b98658" stroke-width="3" stroke-linecap="round"/>'), x, y + mound * 0.12, mound, mound * 0.5);
      heap.style.transformOrigin = '50% 100%';
      track(heap, [[at + 80, { s: 0 }, OUT], [at + digs, { s: 1 }], [4900, {}, IN], [5300, { sy: 0, o: 0 }]]);
      range(6, (index) => {
        const clod = b.prop('', x, y, 9 + (index % 3) * 3);
        clod.style.cssText += ';border-radius:40%;background:#6b4526';
        const from = at + 40 + index * 45;
        track(clod, [[from, { o: 0 }], [from + 10, { o: 1 }, OUT], [from + 180, { x: -(18 + index * 9), y: -(30 + (index % 3) * 16) }, IN], [from + 420, { x: -(34 + index * 15), y: 12 }], [from + 430, { o: 0 }]]);
      });
      b.say('scuttle', at + 60);
    }
    const dog = b.prop(dogSide(0), b.mid.x, b.mid.y, size, size * 0.6);
    const place = ({ x, y }: { x: number; y: number }) => ({ x: x - b.mid.x - size * 0.3, y: y - b.mid.y - size * 0.2 });
    let facing = 1;
    const keys: Key[] = [[500, { x: -b.view.width, ...{ y: place(spots[0]!).y } }, OUT]];
    for (const [index, spot] of spots.entries()) {
      const here = place(spot);
      const flip = index % 2 ? -1 : 1;
      const x = flip > 0 ? here.x : here.x + size * 0.6;
      if (flip !== facing) keys.push([spot.at - 150, { sx: facing }], [spot.at - 149, { sx: flip }]);
      facing = flip;
      keys.push([spot.at, { x, y: here.y, r: 0 }], ...range(4, (beat): Key => [spot.at + 70 + beat * 70, { r: flip * (beat % 2 ? 16 : 8), y: here.y + (beat % 2 ? 5 : 0) }]), [spot.at + 360, { r: 0 }, SOFT]);
    }
    // So. Where was it?
    const end = spots.at(-1)!.at + 440;
    keys.push(...range(6, (beat): Key[] => [[end + beat * 130, { sx: beat % 2 ? 1 : -1, x: 0, y: beat % 2 ? -size * 0.1 : 0 }], [end + beat * 130 + 129, {}]]).flat(), [end + 860, { sx: 1, y: 0 }, IN], [end + 1500, { x: b.view.width }]);
    track(dog, keys);
    b.say('hop', end, end + 260, end + 520);
    b.say('squeak', end + 700);
  }],
  win: [9000, (p) => {
    p.sky('linear-gradient(#ffe9c4, #f3c99a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.13).style.background = '#a5714a';
    const size = Math.min(h * 0.62, w * 0.94);
    const unit = size / 200;
    const x = mid - size * 0.08;
    const foot = p.floor - h * 0.07;
    const jam = 3300;
    const burst = 4900;
    const works: Key[] = [[100, { y: size * 1.2 }, OUT], [600, { y: 0 }], ...range(10, (beat): Key => [1300 + beat * 200, { sy: beat % 2 ? 1.02 : 0.985 }, SOFT]), [jam, { sy: 1 }], [jam + 60, { r: 2 }], [jam + 120, { r: 0 }], [jam + 700, {}], ...range(20, (beat): Key => [jam + 750 + beat * 42, { x: (beat % 2 ? 1 : -1) * (1 + beat * 0.3), r: beat % 2 ? 1 : -1, sy: 1 - beat * 0.004 }]), [burst, { x: 0, r: 0, sy: 1.12 }, OUT], [burst + 200, { sy: 1 }], ...range(14, (beat): Key => [burst + 300 + beat * 180, { sy: beat % 2 ? 1.025 : 0.985 }, SOFT])];
    const machine = p.prop(svg('0 0 200 200', '<g stroke="#3a4a52" stroke-width="3" stroke-linejoin="round"><path d="M40 6 H104 L88 44 H56 Z" fill="#f0b04a"/><path d="M22 44 H122 V196 H22 Z" fill="#5cb0a8"/><path d="M122 96 H152 C166 96 172 104 172 118 V132 H144 V122 H122 Z" fill="#e0705c"/><circle cx="50" cy="78" r="18" fill="#fff8e6"/><path d="M34 128 H110 V176 H34 Z" fill="#3a4a52"/></g><path d="M50 78 L60 66" stroke="#d9342c" stroke-width="4" stroke-linecap="round"/><path d="M38 70 l3 2 M42 64 l2 3 M50 62 v4 M62 72 l-3 2" stroke="#3a4a52" stroke-width="2"/><circle cx="92" cy="70" r="6" fill="#ffe27a" stroke="#3a4a52" stroke-width="2.6"/><circle cx="108" cy="70" r="6" fill="#d9342c" stroke="#3a4a52" stroke-width="2.6"/><path d="M14 196 H40 M104 196 H130" stroke="#3a4a52" stroke-width="8" stroke-linecap="round"/>'), x, size, size, foot);
    track(machine, works);
    // Two wheels behind its window; they stop when it does.
    for (const [index, [gx, gy, gr]] of ([[56, 150, 17], [87, 154, 14]] as const).entries()) {
      const gear = document.createElement('div');
      gear.style.cssText = `position:absolute;left:${((gx - gr) / 2).toFixed(1)}%;top:${((gy - gr) / 2).toFixed(1)}%;width:${gr}%;height:${gr}%`;
      gear.innerHTML = svg('0 0 40 40', `${range(8, (tooth) => `<path d="M17 0 H23 V8 H17 Z" transform="rotate(${tooth * 45} 20 20)" fill="#f0d08a"/>`).join('')}<circle cx="20" cy="20" r="15" fill="#f0d08a"/><circle cx="20" cy="20" r="5" fill="#3a4a52"/>`);
      machine.append(gear);
      const way = index ? -1 : 1;
      track(gear, [[1200, { r: 0 }], [jam, { r: way * 500 }], [jam + 60, { r: way * 490 }], [jam + 700, {}], [burst, { r: way * 520 }], [8900, { r: way * 2900 }]]);
    }
    const cat = p.cat(1, x - size * 0.08, size * 0.3, foot - size * 0.985, '<path d="M10 9 C8 -6 20 -10 25 -5 C30 -10 42 -6 40 9 Z" fill="#ffffff" stroke="#8a94a0" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 9 H39" stroke="#8a94a0" stroke-width="3"/>', 'calm');
    // It sits on the funnel, leans over the edge to see, and gives it one good stamp.
    track(cat, [[100, { y: size * 1.2 }, OUT], [600, { y: 0 }], [jam + 200, {}, SOFT], [jam + 500, { r: 16 }], [jam + 700, {}, SOFT], [jam + 850, { r: 0 }], [burst - 420, {}, OUT], [burst - 200, { y: -size * 0.16 }, IN], [burst, { y: 0, sy: 0.8 }, OUT], [burst + 180, { sy: 1 }], ...range(10, (beat): Key => [burst + 400 + beat * 230, { y: beat % 2 ? -size * 0.03 : 0, r: beat % 2 ? 4 : -4 }, SOFT])]);
    const spout = { x: x + (158 - 100) * unit, y: foot - (200 - 128) * unit };
    const bone = size * 0.13;
    const drop = (at: number, toX: number, lift: number, turn: number, layer: number) => {
      const one = p.prop(svg('0 0 60 56', BISCUIT), spout.x, bone, bone * 0.93, spout.y + bone);
      one.style.transformOrigin = '50% 50%';
      const down = p.floor - h * 0.04 - layer - spout.y - bone;
      track(one, [[at, { s: 0.5, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 160, { x: toX * 0.35, y: -lift, s: 1, r: turn * 0.4 }, IN], [at + 560, { x: toX, y: down, r: turn }, OUT], [at + 640, { y: down - 8 }, IN], [at + 720, { y: down }]]);
    };
    drop(1500, size * 0.06, 0, 30, 0);
    drop(2200, size * 0.14, 0, -20, 0);
    drop(2900, -size * 0.02, 0, 200, 0);
    const plenty = Math.round(Math.min(70, 44 + w / 60));
    const room = { from: mid - w * 0.48 - spout.x, to: mid + w * 0.48 - spout.x };
    range(plenty, (index) => {
      const part = ((index * 0.618) % 1);
      const middle = 1 - Math.abs(part * 2 - 1);
      drop(burst + 20 + index * 38, room.from + part * (room.to - room.from), h * (0.06 + p.random() * 0.22), (p.random() - 0.5) * 700, Math.floor(index / 14) * bone * 0.36 * (0.4 + middle));
    });
    // And who comes up out of them?
    for (const [index, [part, paint]] of ([[0.16, 2], [0.84, 0], [0.5, 3]] as const).entries()) {
      const own = Math.min(size * 0.26, w * 0.2);
      const dog = p.prop(svg('0 0 60 60', dogFace(30, 30, 24, dogCoat(paint))), w * part, own, own, p.floor);
      const at = 7000 + index * 220;
      track(dog, [[at, { y: own * 1.1 }, OUT], [at + 260, { y: 0 }], ...range(6, (beat): Key => [at + 420 + beat * 170, { r: beat % 2 ? 9 : -9 }, SOFT])]);
    }
    p.say('clank', 650, jam);
    p.say('servo', 1200, 2000, 2700);
    p.say('tok', 2060, 2760, 3460);
    p.say('rattle', jam + 800, jam + 1150);
    p.say('stomp', burst);
    p.say('boom', burst + 40);
    p.say('hop', ...range(8, (index) => burst + 500 + index * 260));
    p.voice('meow3', jam + 350);
  }],
  show: { shapes: ['bone', 'heart', 'star'], colors: ['#d9a05c', '#5cb0a8', '#e0705c', '#ffffff'] },
};
export default day;
