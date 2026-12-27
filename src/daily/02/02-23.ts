/** Dog Biscuit Appreciation Day: one biscuit on the nose and a boardful around it, wait, wait, and then all of it is gone in a breath; a biscuit machine jams, shudders, and then makes up for it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg, dogCoat, dogFace } from '../../ui/pets';

const BISCUIT = '<path d="M12 18 C4 18 2 28 9 31 C4 36 10 44 17 39 C19 37 20 35 21 33 H39 C40 35 41 37 43 39 C50 44 56 36 51 31 C58 28 56 18 48 18 C44 14 38 18 39 24 H21 C22 18 16 14 12 18 Z" fill="#d9a05c" stroke="#7a4a1c" stroke-width="2.6" stroke-linejoin="round"/><path d="M26 28 h1 M33 28 h1 M13 27 h1 M46 27 h1" stroke="#7a4a1c" stroke-width="2.6" stroke-linecap="round"/>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    // Every square is a biscuit. One of them is on a nose, and somebody has said: wait.
    const [sits, says, okay, last] = [500, 1000, 3700, 4650];
    const tall = Math.min(height * 0.500, width * 0.720);
    const x = b.mid.x - width * 0.130;
    const foot = Math.min(b.view.height - tall * 0.080, bottom + tall * 0.060);
    const y = foot - tall / 2;
    const mouth = { x, y: foot - tall * 0.560 };
    for (const tile of b.tiles) {
      const own = b.random();
      const biscuit = cover(tile, 'inset:-8%', `<svg viewBox="0 0 60 56" aria-hidden="true">${BISCUIT}</svg>`);
      const turn = 200 + own * 450;
      track(biscuit, [[turn, { s: 0 }, OUT], [turn + 240, { s: 1 }]]);
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[turn + 40, { o: 1 }], [turn + 220, { o: 0 }]]);
      // The tail thumps on the floor, harder and harder. Then the whole board goes in one breath.
      const far = Math.hypot(mouth.x - tile.x, mouth.y - tile.y) / Math.hypot(width, height);
      const at = okay + 120 + far * 480 + own * 60;
      track(tile.el, [...range(9, (beat): Key[] => [[1400 + beat * 250, { y: 0 }, OUT], [1460 + beat * 250, { y: -b.size * 0.018 * (beat + 1), r: (own - 0.500) * beat * 1.200 }, IN], [1530 + beat * 250, { y: 0, r: 0 }]]).flat(), [at, { x: 0, y: 0, s: 1 }, IN], [at + 260, { x: mouth.x - tile.x, y: mouth.y - tile.y, s: 0.240, r: 200 }], [at + 261, { o: 0 }]]);
    }
    const coat = dogCoat(0);
    const s = `stroke="${coat.line}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"`;
    // It sits up straight: a chest, four paws, and a tail that is not good at waiting.
    const BODY = `<path d="M32 50 C18 70 14 96 20 112 H80 C86 96 82 70 68 50 Z" fill="${coat.fur}" ${s}/><path d="M22 90 C8 92 8 114 22 116 H36 C38 104 34 92 22 90 Z M78 90 C92 92 92 114 78 116 H64 C62 104 66 92 78 90 Z" fill="${coat.fur}" ${s}/><path d="M38 72 V108 C36 118 50 118 49 108 V80 M62 72 V108 C64 118 50 118 51 108 V80" fill="${coat.fur}" ${s}/><path d="M34 58 C44 66 56 66 66 58" fill="none" stroke="#5cb0a8" stroke-width="6" stroke-linecap="round"/>`;
    const GULP = '<path d="M36 47 C40 41 60 41 64 47 C66 62 58 68 50 68 C42 68 34 62 36 47 Z" fill="#7c2c34" stroke="#3a1a14" stroke-width="2.400"/><path d="M42 60 C46 54 54 54 58 60 C56 66 44 66 42 60 Z" fill="#f08a94"/>';
    const TONGUE = '<path d="M45 52 C44 64 56 64 55 52 Z" fill="#f08a94" stroke="#8c3a44" stroke-width="1.800" stroke-linejoin="round"/>';
    const dog = (extra: string) => { const el = b.prop(svg('0 0 100 120', `${BODY}${dogFace(50, 36, 24, coat)}${extra}`), x, y, tall * 0.833, tall); el.style.zIndex = '8'; return el; };
    const tail = b.prop(svg('0 0 60 40', `<path d="M4 34 C26 38 46 26 50 6" fill="none" stroke="${coat.line}" stroke-width="13" stroke-linecap="round"/><path d="M4 34 C26 38 46 26 50 6" fill="none" stroke="${coat.fur}" stroke-width="8" stroke-linecap="round"/>`), x + tall * 0.460, foot - tall * 0.150, tall * 0.400, tall * 0.267);
    tail.style.zIndex = '7';
    tail.style.transformOrigin = '6% 85%';
    const away = b.view.height - foot + tall * 1.300;
    const come: Key[] = [[sits - 300, { y: away, o: 1 }, OUT], [sits + 150, { y: 0 }]];
    const go: Key[] = [[5150, { y: 0 }, IN], [5550, { y: away }]];
    track(tail, [...come, ...range(9, (beat): Key[] => [[1400 + beat * 250, { r: 0 }, OUT], [1460 + beat * 250, { r: -10 - beat * 5 }, IN], [1530 + beat * 250, { r: 12 }]]).flat(), [okay, { r: 0 }], ...range(9, (beat): Key => [okay + 150 + beat * 130, { r: beat % 2 ? 14 : -40 }]), ...go]);
    const [waits, gulps, licks] = [dog(''), dog(GULP), dog(TONGUE)];
    track(waits, [...come, ...range(22, (beat): Key => [1500 + beat * 98, { x: (beat % 2 ? 1 : -1) * beat * 0.140 }]), [okay, { x: 0, o: 1 }], [okay + 1, { o: 0 }]]);
    track(gulps, [[okay, { o: 0 }], [okay + 1, { o: 1 }, OUT], [okay + 120, { s: 1.120 }], ...range(7, (beat): Key => [okay + 200 + beat * 90, { s: beat % 2 ? 1.160 : 1.080 }]), [last, { s: 1.140, o: 1 }], [last + 1, { o: 0 }]]);
    track(licks, [[last, { o: 0, sy: 1 }], [last + 1, { o: 1 }, OUT], [last + 130, { sx: 1.100, sy: 0.920 }, SOFT], [last + 300, { sx: 1, sy: 1 }], ...go]);
    // This one it has kept for the end.
    const crumb = b.prop(svg('0 0 60 56', BISCUIT), x, foot - tall * 0.638, tall * 0.200, tall * 0.187);
    crumb.style.zIndex = '9';
    crumb.style.transformOrigin = '50% 50%';
    track(crumb, [...come, ...range(22, (beat): Key => [1500 + beat * 98, { r: (beat % 2 ? 1 : -1) * beat * 0.340 }]), [okay, { r: 0 }, OUT], [okay + 420, { y: -tall * 0.750, r: 400 }, IN], [last - 20, { y: tall * 0.120, r: 720, s: 0.700 }], [last - 10, { s: 0 }]]);
    // The one who said it holds up a paw, and takes it down.
    const small = tall * 0.720;
    const keeper = (arm: boolean) => { const el = b.prop(catSitSvg(3, arm ? 'calm' : 'happy', 'up', { front: arm ? 'left' : 'both' }).replace(/<\/svg>$/, `${arm ? catHold(catCoat(3), '', [[1, [45, 9]]]) : ''}</svg>`), b.mid.x + width * 0.330, foot - small / 2, small * 0.780, small); el.style.zIndex = '8'; return el; };
    const [stops, lets] = [keeper(true), keeper(false)];
    track(stops, [[sits - 100, { y: away }, OUT], [sits + 350, { y: 0, r: 0 }], [says, { r: 0 }, SOFT], [says + 160, { r: -5 }, SOFT], [says + 340, { r: 0 }], [okay - 1, { o: 1 }], [okay, { o: 0 }]]);
    track(lets, [[okay - 1, { o: 0 }], [okay, { o: 1 }, OUT], [okay + 120, { sy: 0.900 }, SOFT], [okay + 280, { sy: 1 }], ...go]);
    b.voice('meow1', says, 0.900, 0.400);
    b.say('tok', ...range(9, (beat) => 1530 + beat * 250));
    b.voice('trill1', okay - 60, 1, 0.500);
    b.say('whoosh', okay + 120);
    b.say('chomp', okay + 400, okay + 640, last);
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
