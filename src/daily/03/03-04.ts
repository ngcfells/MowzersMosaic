/** Toy Soldier Day: the tiles drill left, right, about face, and march off the edge by mistake; toy soldiers climb a bookshelf to put a star back. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

/** A toy soldier with a cat's face, 40 x 80. */
const soldier = (paint: number, coat = '#d9342c'): string => svg('0 0 40 80', `<path d="M10 76 V54 H30 V76 Z" fill="#2f4a8a" stroke="#1c2036" stroke-width="1.8"/><path d="M20 56 V76 M6 77 H18 M22 77 H34" stroke="#1c2036" stroke-width="3" stroke-linecap="round"/><path d="M8 38 H32 L34 58 H6 Z" fill="${coat}" stroke="#1c2036" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 40 L28 56 M28 40 L12 56" stroke="#ffffff" stroke-width="2.6"/><circle cx="20" cy="48" r="2.6" fill="#ffd45c" stroke="#8a5c14" stroke-width="0.9"/><path d="M7 40 C2 44 3 54 6 58 M33 40 C38 44 37 54 34 58" fill="none" stroke="#1c2036" stroke-width="5.4" stroke-linecap="round"/><path d="M7 40 C2 44 3 54 6 58 M33 40 C38 44 37 54 34 58" fill="none" stroke="${coat}" stroke-width="3" stroke-linecap="round"/>${catFace(20, 29, 10, catCoat(paint), 'calm')}<path d="M10 21 V6 C10 0 30 0 30 6 V21 Z" fill="#1c2036"/><path d="M10 20 H30" stroke="#ffd45c" stroke-width="2.6"/><path d="M20 3 V12" stroke="#d9342c" stroke-width="3.4" stroke-linecap="round"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width } = b.box;
    const step = b.size * 0.45;
    // Left turn, right turn, about face; and forward, march.
    const drill = [1000, 1500, 2000, 2600];
    const coat = '#d9342c';
    const march = 2900;
    for (const tile of b.tiles) {
      const dress = 200 + (tile.col / b.cols) * 450;
      const front = cover(tile, `inset:0 14%;background:linear-gradient(#1c2036 0 26%, #ffd45c 26% 32%, #ffe3c4 32% 52%, ${coat} 52% 82%, #2f4a8a 82%);border-radius:12%`, '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="11.5" cy="12" r="1.5" fill="#1c2036"/><circle cx="18.5" cy="12" r="1.5" fill="#1c2036"/><path d="M9 16 L21 24 M21 16 L9 24" stroke="#fff" stroke-width="2"/></svg>');
      track(front, [[dress, { sy: 0 }, OUT], [dress + 220, { sy: 1 }]]);
      const late = tile.row * 5;
      const pace = 190;
      const count = 9;
      const rows = tile.row % 2 ? -1 : 1;
      const edge = (rows > 0 ? b.box.right - tile.x : tile.x - b.box.left) + b.size * 0.3;
      const paces = Math.max(1, Math.ceil(edge / (step * 2.2)));
      const quick = Math.min(pace, 1900 / Math.max(count, paces));
      const walk = range(paces, (index): Key => [march + late + (index + 1) * quick, { x: rows * Math.min(edge, (index + 1) * step * 2.2), y: index % 2 ? 0 : -b.size * 0.14, r: index % 2 ? 4 : -4 }]);
      const end = march + late + paces * quick;
      // Nobody has said halt.
      track(tile.el, [[drill[0]! + late, { ry: 0 }, OUT], [drill[0]! + late + 160, { ry: -50 }], [drill[1]! + late, {}, OUT], [drill[1]! + late + 180, { ry: 50 }], [drill[2]! + late, {}, OUT], [drill[2]! + late + 260, { ry: 360, y: 0 }], [drill[3]! + late, {}, OUT], [drill[3]! + late + 90, { y: -b.size * 0.2 }, IN], [drill[3]! + late + 180, { y: 0 }], ...walk, [end + 60, { r: rows * 20 }, IN], [end + 620, { x: rows * (edge + b.size), y: b.view.height * 0.7, r: rows * 260 }], [end + 630, { o: 0 }]]);
    }
    const tall = Math.min(width * 0.34, b.box.height * 0.3) * 1.3;
    const chief = b.prop(soldier(3, '#2f8a5c'), b.mid.x, b.box.bottom - tall * 0.42, tall / 2, tall);
    chief.style.zIndex = '5';
    track(chief, [[350, { y: tall * 1.6 }, OUT], [700, { y: 0 }], ...drill.flatMap((at): Key[] => [[at - 120, {}, OUT], [at - 20, { y: -tall * 0.06, r: 0 }, IN], [at + 80, { y: 0 }]]), [march + 100, {}, SOFT], ...range(6, (beat): Key => [march + 300 + beat * 190, { sy: beat % 2 ? 1 : 0.96 }]), [4600, { sy: 1 }], [4700, { sy: 0.82 }, SOFT], [4950, {}, IN], [5350, { y: tall * 1.7 }]]);
    b.say('snare', 300, ...drill);
    b.say('stomp', ...drill.map((at) => at + 170));
    b.say('drum-slap', ...range(6, (index) => march + 190 + index * 380));
    b.say('fife', 2700);
    b.say('rattle', 4500);
  }],
  win: [9800, (p) => {
    p.sky('linear-gradient(#1c2250, #3a3a70)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.07).style.background = '#4a3040';
    const foot = p.floor - h * 0.05;
    const phone = w < h * 1.2;
    // The shelf, and beside it the bed under the place where the star was.
    const shelf = { wide: phone ? w * 0.48 : Math.min(w * 0.4, h * 0.8), tall: h * 0.64 };
    const sx = phone ? w * 0.26 : mid - shelf.wide * 0.7;
    const levels = 3;
    const gap = shelf.tall / levels;
    const book = (index: number) => { const high = 34 + ((index * 7) % 5) * 3; return `<rect x="${8 + index * 12}" y="${52 - high}" width="11" height="${high}" rx="1.5" fill="${['#c9525c', '#5c8ab8', '#e0b04a', '#6b9a5c', '#8f6bb0'][index % 5]}" stroke="#2c1c28" stroke-width="1.2"/><path d="M${9 + index * 12} ${60 - high} h9" stroke="#fff3dc" stroke-width="1.6"/>`; };
    for (const level of range(levels, (one) => one)) {
      p.prop(`<svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true"><rect width="120" height="60" fill="#5c3a34"/><rect x="4" y="2" width="112" height="51" fill="#3a2428"/>${range(level === 1 ? 4 : 6, (index) => book(index + level)).join('')}<path d="M0 53 H120 V60 H0 Z" fill="#8a5a48" stroke="#2c1c28" stroke-width="1"/></svg>`, sx, shelf.wide, gap + 1, foot - level * gap);
    }
    const bedX = phone ? w * 0.77 : mid + shelf.wide * 0.7;
    const bedW = Math.min(phone ? w * 0.44 : h * 0.9, w * 0.46);
    p.prop(svg('0 0 120 60', '<path d="M4 58 V14 H12 V58 M108 58 V26 H116 V58" fill="#8a5a48" stroke="#2c1c28" stroke-width="2"/><path d="M10 34 H110 V50 H10 Z" fill="#fff3dc" stroke="#2c1c28" stroke-width="2"/><path d="M14 34 C14 22 38 22 40 34 Z" fill="#ffffff" stroke="#2c1c28" stroke-width="2"/><path d="M36 36 C50 18 96 20 110 34 V52 H36 Z" fill="#5c8ad4" stroke="#2c1c28" stroke-width="2" stroke-linejoin="round"/><path d="M52 30 l3 6 M70 26 l2 6 M88 28 l-1 6" stroke="#ffe27a" stroke-width="3" stroke-linecap="round"/>'), bedX, bedW, bedW / 2, foot);
    const child = p.prop(svg('0 0 40 36', catFace(20, 20, 13, catCoat(4), 'happy')), bedX - bedW * 0.27, bedW * 0.26, bedW * 0.234, foot - bedW * 0.2);
    child.style.transformOrigin = '50% 80%';
    track(child, [[500, { r: -8 }], ...range(8, (beat): Key => [900 + beat * 900, { r: beat % 2 ? -8 : -12 }, SOFT])]);
    const stars: readonly [number, number, number][] = [[-0.34, 0.7, 0.7], [0.02, 0.82, 0.8], [0.34, 0.68, 0.65]];
    const STAR = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L25 15 L38 16 L28 24 L31 37 L20 30 L9 37 L12 24 L2 16 L15 15 Z" fill="#ffe27a" stroke="#b5862a" stroke-width="2" stroke-linejoin="round"/></svg>';
    const piece = Math.min(bedW * 0.24, h * 0.13);
    for (const [x, y, s] of stars) {
      const hung = p.prop(STAR, bedX + x * bedW, piece * s, piece * s, foot - h * y);
      const string = p.prop('', bedX + x * bedW, 1.5, h * 1.2 - h * y, foot - h * y - piece * s);
      string.style.background = '#8a90b8';
      hung.style.opacity = '0.85';
    }
    // The place that is empty: over the pillow.
    const place = { x: bedX - bedW * 0.17, y: foot - h * 0.56 };
    p.prop('', place.x, 1.5, h * 0.6, place.y - piece).style.background = '#8a90b8';
    const top = foot - shelf.tall;
    const team = 5;
    const tall = Math.min(gap * 0.56, h * 0.17);
    const wide = tall / 2;
    const reachUp = 5100;
    const start = 900;
    const edge = sx + shelf.wide / 2 - wide * 0.5;
    const lift = Math.max(0, top - place.y - tall * 0.95) / team;
    for (const index of range(team, (one) => one)) {
      const leader = index === team - 1;
      const own = p.prop(soldier([0, 1, 5, 2, 3][index]!), 0, wide, tall, foot);
      const from = start + (team - 1 - index) * 260;
      const spot = sx - shelf.wide * 0.3 + index * wide * 0.9;
      const climb: Key[] = [[from - 500, { x: -wide * 2, y: 0 }]];
      // Over the floor to the foot of the shelf, then up from board to board.
      climb.push(...range(4, (one): Key => [from + one * 120, { x: spot * ((one + 1) / 4) - wide * 0.5 * (1 - (one + 1) / 4), y: one % 2 ? 0 : -tall * 0.05, r: one % 2 ? 4 : -4 }]), [from + 480, { x: spot, r: 0, y: 0 }]);
      for (const level of range(levels, (one) => one)) {
        const at = from + 520 + level * 560;
        climb.push([at, { y: -level * gap }, OUT], [at + 300, { y: -(level + 1) * gap - tall * 0.12, r: level % 2 ? 7 : -7 }, IN], [at + 420, { y: -(level + 1) * gap, r: 0 }]);
      }
      // On the top they stand on one another, out to the edge.
      const order = index;
      climb.push([reachUp - 900 + order * 130, {}, OUT], [reachUp - 760 + order * 130, { x: (spot + edge) / 2, y: -shelf.tall - order * lift - tall * 0.35 }, IN], [reachUp - 600 + order * 130, { x: edge, y: -shelf.tall - order * lift, r: 0 }], [reachUp + 300, {}, SOFT], [reachUp + 900, { x: edge + order * wide * 0.22, r: order * 3 }], [6700, {}, SOFT], [7200, { x: edge, r: 0 }], ...range(5, (beat): Key => [7500 + beat * 220 + order * 30, { sy: beat % 2 ? 0.95 : 1 }, SOFT]));
      track(own, climb);
      if (leader) {
        const star = p.prop(STAR, 0, piece, piece, foot);
        const top5 = { x: edge + order * wide * 0.22 + tall * 0.12, y: -shelf.tall - order * lift - tall * 0.98 };
        const carry = climb.map(([at, pose, easing]): Key => [at, { ...pose, r: 0, ...(pose.y === undefined ? {} : { y: pose.y - tall * 0.92 }) }, easing]).filter(([at]) => at <= reachUp + 300);
        track(star, [...carry, [reachUp + 900, top5, SOFT], [reachUp + 1150, {}, OUT], [reachUp + 1500, { x: place.x, y: place.y - foot, s: 1.25 }, SOFT], [reachUp + 1700, { s: 1 }], ...range(6, (beat): Key => [reachUp + 2000 + beat * 420, { s: beat % 2 ? 1 : 1.12, r: beat % 2 ? 5 : -5 }, SOFT])]);
      }
    }
    const glow = p.prop('', place.x, piece * 4, piece * 4, place.y + piece * 1.5);
    glow.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #ffe27a88, transparent 65%)';
    track(glow, [[reachUp + 1500, { s: 0.2, o: 0 }, OUT], [reachUp + 2100, { s: 1, o: 1 }]]);
    p.say('snare', start + 200, start + 1400);
    p.say('drum-slap', ...range(8, (index) => start + 700 + index * 280));
    p.say('fife', 2300);
    p.say('servo', reachUp + 400);
    p.say('jingle', reachUp + 1500);
    p.voice('purr', reachUp + 2300);
  }],
  show: { shapes: ['star', 'spark', 'dot'], colors: ['#ffe27a', '#d9342c', '#5c8ad4', '#ffffff'] },
};
export default day;
