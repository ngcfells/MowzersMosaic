/** Tolkien Reading Day: a round green door opens in the board and the tiles go out of it single file; a cat reads by the fire, and its shadow on the wall is each character in turn. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const size = Math.min(width * 0.6, height * 0.46);
    const door = { x: b.mid.x, y: b.mid.y - height * 0.06 };
    // Behind it: a morning, hills, and a road that goes on.
    const view = b.prop(svg('0 0 100 100', '<clipPath id="round-door"><circle cx="50" cy="50" r="44"/></clipPath><circle cx="50" cy="50" r="49" fill="#b5803c" stroke="#5c3a14" stroke-width="2"/><g clip-path="url(#round-door)"><path d="M0 0 H100 V100 H0 Z" fill="#bfe8fa"/><circle cx="70" cy="28" r="9" fill="#ffe08a"/><path d="M0 56 C24 40 44 48 62 52 C80 40 92 44 100 48 V100 H0 Z" fill="#8ac86a"/><path d="M0 74 C30 60 60 70 100 62 V100 H0 Z" fill="#6bb04c"/><path d="M34 100 C40 84 62 80 56 70 C50 62 66 58 64 51 L67 51 C72 60 58 64 64 71 C72 82 60 88 64 100 Z" fill="#f0d9a0"/></g>'), door.x, door.y, size);
    const leaf = b.prop(svg('0 0 100 100', `<circle cx="50" cy="50" r="44" fill="#3f8a4a" stroke="#174a20" stroke-width="2.4"/>${range(5, (index) => `<path d="M${18 + index * 16} ${[22, 10, 6, 10, 22][index]} V${[78, 90, 94, 90, 78][index]}" stroke="#2c6b36" stroke-width="2.4"/>`).join('')}<circle cx="50" cy="50" r="5.4" fill="#ffd45c" stroke="#8a6414" stroke-width="2"/>`), door.x, door.y, size);
    view.style.zIndex = '4';
    leaf.style.zIndex = '4';
    leaf.style.transformOrigin = '6% 50%';
    const opens = 1050;
    track(view, [[300, { s: 0 }, OUT], [650, { s: 1.05 }], [780, { s: 1 }], [5050, {}, IN], [5450, { s: 0 }]]);
    track(leaf, [[300, { s: 0, ry: 0 }, OUT], [650, { s: 1.05 }], [780, { s: 1 }], [opens, {}, SOFT], [opens + 500, { ry: -104 }], [4550, {}, SOFT], [4900, { ry: 0 }], [5050, {}, IN], [5450, { s: 0 }]]);
    // The nearest go first, down to the path before the door and then over the sill, one by one.
    const order = [...b.tiles].sort((one, two) => Math.hypot(one.x - door.x, one.y - bottom) - Math.hypot(two.x - door.x, two.y - bottom));
    const gate = { x: door.x, y: Math.min(bottom - b.size * 0.5, door.y + size * 0.72) };
    for (const [index, tile] of order.entries()) {
      const at = opens + 350 + (index / order.length) * 2700;
      const long = Math.hypot(tile.x - gate.x, tile.y - gate.y);
      const joins = at + Math.min(420, 120 + long * 0.7);
      const small = Math.min(0.7, (size * 0.13) / b.size);
      const hop = b.size * 0.22;
      const road = (part: number) => ({ x: door.x + [0, 0.02, 0.1, 0.06, 0.15][part]! * size - tile.x, y: gate.y + (door.y + [0.44, 0.34, 0.2, 0.1, 0.02][part]! * size - gate.y) - tile.y });
      track(tile.el, [[at, { x: 0, y: 0, s: 1 }, SOFT], [joins, { x: gate.x - tile.x, y: gate.y - tile.y, s: small }], ...range(5, (part): Key => { const spot = road(part); return [joins + (part + 1) * 95, { x: spot.x, y: spot.y - (part % 2 ? hop * 0.4 : 0), s: small * (1 - part * 0.19), r: part % 2 ? 9 : -9 }]; }), [joins + 520, { o: 0 }]]);
      // Behind the door until it is its turn to go in front of it.
      tile.el.animate([{ zIndex: 3 }, { zIndex: 5 }], { delay: at, duration: 1, fill: 'both' });
    }
    b.say('tok', 780);
    b.say('servo', opens);
    b.say('fife', opens + 400, opens + 1900);
    b.say('scuttle', 1900, 2700, 3500);
    b.say('thud', 4900);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    p.sky('linear-gradient(#4a2c24, #6b4030)');
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.16).style.background = 'repeating-linear-gradient(90deg, #00000030 0 2px, transparent 2px 70px), linear-gradient(#5c3a24, #3f2818)';
    // The light on the wall, and what stands in it.
    const lit = Math.min(w * 0.94, h * 1.1);
    const wallX = phone ? w * 0.58 : w * 0.6;
    const glow = p.prop('', wallX, lit, h * 0.84, p.floor - h * 0.1);
    glow.style.cssText += ';background:radial-gradient(closest-side, #f0a04a 0 62%, #f0a04a00);transform-origin:50% 60%';
    const flicker = (from: number, until: number, deep: number): Key[] => range(Math.floor((until - from) / 130), (one): Key => [from + one * 130, { o: 1 - ((one * 7) % 5) * deep, s: 1 + ((one * 3) % 4) * 0.008 }]);
    track(glow, flicker(200, 9900, 0.05));
    const foot = p.floor - h * 0.06;
    const tall = Math.min(h * 0.62, w * 0.92);
    // Small folk with packs, a wizard, a dragon, a king: any book has some of them.
    const SHADES = [
      '<path d="M50 34 C58 34 63 40 62 47 C61 53 57 56 52 56 C60 58 64 68 64 80 L68 118 H56 L52 94 L46 118 H34 L38 84 C36 70 40 60 46 56 C41 54 39 49 39 45 C39 38 44 34 50 34 Z"/><path d="M34 60 C20 58 16 72 20 92 C24 98 36 96 38 90 Z M18 60 H40 V50 H18 Z"/><path d="M66 74 L82 86 L80 90 L62 82 Z M82 62 L87 63 L78 119 L73 118 Z"/><path d="M32 40 C44 34 58 32 70 38 L62 36 C60 26 44 24 40 36 Z"/>',
      '<path d="M22 42 L48 34 C50 20 54 8 66 -4 C64 12 68 24 70 34 L92 42 C76 46 38 47 22 42 Z"/><path d="M46 42 H72 C74 56 68 70 62 82 C70 90 78 104 80 119 H32 C34 98 38 84 46 74 C44 62 44 52 46 42 Z"/><path d="M68 74 L98 62 L100 68 L72 86 Z M97 20 L103 20 L101 119 H95 Z"/><circle cx="100" cy="16" r="8"/>',
      '<path d="M-6 96 L-16 84 L-14 100 L-26 104 L-10 108 C10 124 34 118 46 106 L44 118 H58 L62 104 H82 L86 118 H100 L94 96 C98 84 90 72 88 60 C86 48 88 38 94 32 C100 38 110 40 124 38 L118 33 L126 30 C118 22 108 16 98 16 L84 4 L88 18 L72 12 L80 24 L68 26 L76 33 L64 40 L72 46 L60 54 L66 60 C52 62 42 72 36 86 C30 100 8 108 -6 96 Z M100 40 L122 43 C116 50 104 50 98 44 Z"/><path d="M70 66 C62 40 44 14 6 2 C16 14 16 24 12 36 C22 32 28 38 28 48 C36 44 42 50 42 60 C50 58 54 64 56 74 Z"/>',
      '<path d="M40 28 L36 8 L46 18 L54 4 L62 18 L72 8 L68 28 Z"/><path d="M42 30 H66 C68 42 64 52 54 54 C44 52 40 42 42 30 Z"/><path d="M36 58 C44 54 64 54 72 58 C80 74 86 96 90 119 H18 C22 96 28 74 36 58 Z"/><path d="M80 66 L100 54 L104 60 L82 78 Z M99 12 L105 12 L104 70 H100 Z M93 52 H111 V57 H93 Z"/>',
    ];
    const first = 1400;
    const each = 1750;
    for (const [index, shape] of SHADES.entries()) {
      const shade = p.prop(svg('0 0 120 120', `<g fill="#3a1c18">${shape}</g>`), wallX + lit * 0.04, tall, tall, foot);
      shade.style.opacity = '0';
      const at = first + index * each;
      const until = at + each - 120;
      track(shade, [[at - 200, { o: 0, sx: 0.8, x: -tall * 0.05 }], [at + 160, { o: 0.86, sx: 1 }, SOFT], ...range(8, (one): Key => [at + 280 + one * 150, { x: (one % 2 ? 1 : -1) * tall * 0.008, sy: one % 2 ? 1.02 : 0.99 }, SOFT]), [until, { o: 0.86, x: 0 }], [until + 250, { o: 0, sx: 1.15 }]]);
    }
    const small = Math.min(h * 0.32, w * 0.34);
    const catX = phone ? w * 0.52 : w * 0.46;
    // At the end it is only its own.
    const own = p.prop(catSitSvg(2, 'calm'), wallX + lit * 0.04, tall * 0.7, tall * 0.9, foot);
    own.style.filter = 'brightness(0)';
    const end = first + SHADES.length * each;
    track(own, [[end - 100, { o: 0 }], [end + 300, { o: 0.62 }], [end + 1000, {}]]);
    // The fire in its hearth.
    const hearth = Math.min(h * 0.46, w * 0.42);
    const fireX = phone ? w * 0.14 : w * 0.18;
    p.prop(svg('0 0 100 100', '<path d="M0 100 V24 H-4 V10 H104 V24 H100 V100 Z" fill="#8a8078" stroke="#3a322c" stroke-width="2.6"/><path d="M0 42 H24 M76 42 H100 M0 62 H20 M80 62 H100 M0 82 H20 M80 82 H100 M34 24 V34 M66 24 V34" stroke="#5c544c" stroke-width="2"/><path d="M20 100 V60 C20 36 80 36 80 60 V100 Z" fill="#241410"/><path d="M28 95 H72 M34 88 L66 97" stroke="#6b4024" stroke-width="8" stroke-linecap="round"/>'), fireX, hearth, hearth, p.floor - h * 0.05);
    const flame = p.prop(svg('0 0 60 60', '<path d="M30 2 C36 16 52 22 50 40 C49 52 40 58 30 58 C20 58 11 52 10 40 C9 30 18 28 18 16 C24 20 28 14 30 2 Z" fill="#ff8a2c"/><path d="M31 20 C34 30 42 34 41 44 C40 53 36 57 30 57 C24 57 19 52 19 45 C20 38 28 34 31 20 Z" fill="#ffd84a"/>'), fireX, hearth * 0.42, hearth * 0.42, p.floor - h * 0.05 - hearth * 0.1);
    track(flame, range(70, (one): Key => [200 + one * 140, { sy: 0.88 + ((one * 7) % 5) * 0.06, sx: 1.04 - ((one * 3) % 4) * 0.03 }, SOFT]));
    const BOOK = '<path d="M4 42 L25 47 L46 42 L46 58 L25 63 L4 58 Z" fill="#a83a34" stroke="#4a1410" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 41 C14 39 21 41 25 45 C29 41 36 39 43 41 V43 L25 47.4 L7 43 Z" fill="#fff6e0" stroke="#8a7a5c" stroke-width="1"/>';
    const reader = p.prop(dressedCat(MOWZER, `${catHold(catCoat(MOWZER), BOOK, [[-1, [6, 50]], [1, [44, 50]]])}<g fill="none" stroke="#2c2434" stroke-width="1.5"><circle cx="20.5" cy="19.5" r="4.6"/><circle cx="29.5" cy="19.5" r="4.6"/></g>`, 'calm', 'up', { front: 'none' }), catX, small * SITTING, small, foot + h * 0.02);
    track(reader, [[1000, { r: 0 }, SOFT], ...SHADES.flatMap((_, index): Key[] => [[first + index * each - 150, { r: 0, sy: 1 }, OUT], [first + index * each + 100, { r: index % 2 ? 4 : -4, sy: index === 2 ? 1.07 : 1.02 }, SOFT], [first + index * each + 900, { r: 0, sy: 1 }]]), [end + 500, {}, SOFT], [end + 900, { sy: 0.96 }]]);
    p.say('crackle', 400, 2200, 4600, 7000);
    p.say('swish', first - 150, first + each - 150, first + each * 2 - 150, first + each * 3 - 150);
    p.say('fife', first + 100);
    p.say('zap', first + each + 200);
    p.say('burner', first + each * 2 + 200);
    p.say('trumpet', first + each * 3 + 100);
    p.voice('purr', end + 200);
  }],
  show: { shapes: ['leaf', 'star', 'spark'], colors: ['#ffd84a', '#ff8a2c', '#3f8a4a', '#fff6e0'] },
};
export default day;
