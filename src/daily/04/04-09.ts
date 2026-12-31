/** Unicorn Day: a horn draws a shimmering door in the board, and the tiles trot through it; a muddy pony looks in a pool, sees a horn that it cannot find, and a ring of daisies hangs on nothing. */
import { IN, OUT, SOFT, held, range, svg, track, armOn, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const HORN = '<path d="M-5 0 L0 -40 L6 0 Z" fill="#fff3c8" stroke="#b08a3c" stroke-width="1.800" stroke-linejoin="round"/><path d="M-4 -7 L5 -11 M-3 -16 L4 -20 M-2 -25 L3 -28" stroke="#e0b04c" stroke-width="1.800" stroke-linecap="round"/>';

/** A pony from the front, its head only, 100 x 120: the brow is at 50, 26. */
const PONY = (fur: string, mane: string, more = '') =>
  `<path d="M24 34 L16 6 L38 20 Z M76 34 L84 6 L62 20 Z" fill="${fur}" stroke="#4a3440" stroke-width="2.600" stroke-linejoin="round"/><path d="M25 27 L22 14 L33 21 Z M75 27 L78 14 L67 21 Z" fill="#f0a8b4"/><path d="M50 14 C74 14 82 32 78 52 C76 66 72 78 72 94 C72 112 62 118 50 118 C38 118 28 112 28 94 C28 78 24 66 22 52 C18 32 26 14 50 14 Z" fill="${fur}" stroke="#4a3440" stroke-width="2.600" stroke-linejoin="round"/><path d="M50 80 C66 80 72 88 72 98 C72 112 62 117 50 117 C38 117 28 112 28 98 C28 88 34 80 50 80 Z" fill="#f0c8c0"/><ellipse cx="41" cy="97" rx="3" ry="4.400" fill="#7a4a50"/><ellipse cx="59" cy="97" rx="3" ry="4.400" fill="#7a4a50"/><path d="M42 108 Q50 113 58 108" fill="none" stroke="#7a4a50" stroke-width="2.200" stroke-linecap="round"/><ellipse cx="33" cy="54" rx="6" ry="8" fill="#2c1c28"/><ellipse cx="67" cy="54" rx="6" ry="8" fill="#2c1c28"/><circle cx="35" cy="51" r="2.400" fill="#fff"/><circle cx="69" cy="51" r="2.400" fill="#fff"/><path d="M36 10 C30 24 36 36 46 40 C44 32 48 28 50 36 C54 30 60 32 58 38 C68 32 70 18 62 8 C54 0 42 2 36 10 Z" fill="${mane}" stroke="#4a3440" stroke-width="2.200" stroke-linejoin="round"/>${more}`;
const MUD = '<g fill="#7a5434" stroke="#4a3018" stroke-width="1"><path d="M28 66 C24 60 34 56 38 62 C44 64 40 74 34 72 C28 74 26 70 28 66 Z M60 72 C62 64 74 66 72 74 C72 82 58 82 60 72 Z M66 30 C64 24 76 24 75 32 C74 38 66 36 66 30 Z"/><circle cx="46" cy="76" r="3"/><circle cx="26" cy="44" r="2.600"/></g>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const tall = Math.min(height * 0.66, width * 0.95);
    const wide = tall * 0.62;
    const foot = bottom - height * 0.12;
    const ARCH = 'M6 100 V38 C6 -4 56 -4 56 38 V100';
    const door = b.prop(`<svg viewBox="0 0 62 100" aria-hidden="true"><defs><linearGradient id="d0409" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9f4"/><stop offset="0.500" stop-color="#cfe6ff"/><stop offset="1" stop-color="#d8ffe8"/></linearGradient></defs><path class="in" d="${ARCH} Z" fill="url(#d0409)"/><path class="line" d="${ARCH}" fill="none" stroke="#b88af0" stroke-width="4.400" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/><path class="line" d="${ARCH}" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/></svg>`, b.mid.x, foot - tall / 2, wide, tall);
    door.style.zIndex = '3';
    const [draw, drawn] = [700, 1900];
    for (const line of door.querySelectorAll('.line')) line.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: draw, duration: drawn - draw, fill: 'both' });
    const inside = door.querySelector('.in')!;
    inside.animate([{ opacity: 0 }, { opacity: 0.96 }], { delay: drawn - 100, duration: 350, fill: 'both' });
    door.animate([{ filter: 'hue-rotate(0deg) drop-shadow(0 0 8px #fff)' }, { filter: 'hue-rotate(360deg) drop-shadow(0 0 14px #fff)' }], { delay: drawn, duration: 3200, fill: 'both' });
    track(door, [[4650, { sx: 1 }, IN], [5150, { sx: 0.02 }], [5200, { o: 0 }]]);
    // A door like this is drawn with a horn; the unicorn has lent it.
    const along = (part: number) => {
      // Up the left side, round the arch, down the right.
      const side = 0.36;
      const unit = wide / 62;
      const from = { x: -25 * unit, y: 0 };
      if (part < side) return { x: from.x, y: -(part / side) * 62 * unit };
      if (part > 1 - side) return { x: -from.x, y: -((1 - part) / side) * 62 * unit };
      const a = Math.PI * (1 - (part - side) / (1 - 2 * side));
      return { x: Math.cos(a) * 25 * unit, y: -62 * unit - Math.sin(a) * 31.500 * unit };
    };
    const long = tall * 0.3;
    const horn = b.prop(`<svg viewBox="-12 -40 24 44" aria-hidden="true">${HORN}</svg>`, b.mid.x, foot + long / 2, long * 0.55, long);
    horn.style.zIndex = '4';
    horn.style.filter = 'drop-shadow(0 0 6px #fff)';
    held(b, horn, 0, [0.5, 0.86], 0, [[250, { ...along(0), y: b.view.height }, OUT], [draw, along(0)], ...range(16, (one): Key => [draw + ((one + 1) / 16) * (drawn - draw), { ...along((one + 1) / 16), r: Math.sin(one) * 6 }]), [drawn + 100, {}, IN], [drawn + 550, { y: b.view.height }]], { thick: Math.max(armOn(b), long * 0.45) });
    const farthest = Math.hypot(width, height) / 2;
    for (const tile of b.tiles) {
      const goal = { x: b.mid.x - tile.x + (b.random() - 0.5) * wide * 0.3, y: foot - tall * 0.2 - tile.y };
      const far = Math.hypot(goal.x, goal.y) / farthest;
      const at = 2150 + far * 1100 + b.random() * 180;
      const hops = 4;
      track(tile.el, [[at, { y: 0 }], ...range(hops, (one): Key[] => { const [half, full] = [(one + 0.5) / hops, (one + 1) / hops]; return [[at + half * 1000, { x: goal.x * half, y: goal.y * half - b.size * 0.8, r: one % 2 ? 12 : -12, s: 1 - half * 0.5 }, IN], [at + full * 1000, { x: goal.x * full, y: goal.y * full, r: 0, s: 1 - full * 0.5 }, OUT]]; }).flat(), [at + 1160, { s: 0.15, o: 0 }]]);
    }
    b.say('jingle', draw, 4700);
    b.say('theremin', 1200);
    b.voice('gallop', 2300);
    b.voice('horse', 5000, 1.200, 0.35);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#c8b8f0, #f8d8e8 45%, #d8ecc0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A clearing, and in front the pool, seen from just above it.
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(17, (one) => `<path d="M${one * 25 - 2} 100 L${one * 25} 0 H${one * 25 + 5 + (one % 3) * 1.500} L${one * 25 + 8 + (one % 3) * 1.500} 100 Z" fill="${one % 2 ? '#9a88bc' : '#b0a0cc'}"/>`).join('')}${range(12, (one) => `<ellipse cx="${one * 37}" cy="${4 + (one % 3) * 6}" rx="30" ry="15" fill="${['#8a78b4', '#a08ec4', '#7c6aa8'][one % 3]}"/>`).join('')}</svg>`, mid, w, h * 0.66, p.floor - h * 0.3);
    p.prop('', mid, w, h * 0.44).style.background = 'linear-gradient(#a8d080, #74a854)';
    const poolWide = Math.min(w * 0.92, h * 1.06);
    const poolTall = h * 0.36;
    const poolFoot = p.floor - h * 0.01;
    const pool = p.prop('<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="40" rx="100" ry="40" fill="#7a9a5c"/><ellipse cx="100" cy="41" rx="95" ry="36" fill="#a8c8f0"/><ellipse cx="100" cy="46" rx="86" ry="29" fill="#8ab0e4"/></svg>', mid, poolWide, poolTall, poolFoot);
    pool.style.overflow = 'visible';
    const tall = Math.min(h * 0.6, w * 1.05);
    const head = tall * 0.68;
    const ponyFoot = p.floor - h * 0.335;
    // What the pool gives back: washed, and with a horn.
    const mirror = p.prop(`<svg viewBox="0 0 100 120" aria-hidden="true"><g transform="translate(0 120) scale(1 -1)">${PONY('#ffffff', '#f0a0d0', `<g transform="translate(50 18) scale(1.100)">${HORN}</g>`)}</g></svg>`, mid, head * 0.6, head * 0.5, poolFoot - poolTall * 0.05);
    const dull = p.prop(`<svg viewBox="0 0 100 120" aria-hidden="true"><g transform="translate(0 120) scale(1 -1)">${PONY('#b8a08a', '#7a6450', MUD)}</g></svg>`, mid, head * 0.6, head * 0.5, poolFoot - poolTall * 0.05);
    const water = `ellipse(${(poolWide * 0.475).toFixed(0)}px ${(poolTall * 0.44).toFixed(0)}px at 50% ${(head * 0.5 - poolTall * 0.44).toFixed(0)}px)`;
    const [come, drop] = [1700, 2700];
    for (const one of [mirror, dull]) one.style.clipPath = water;
    track(dull, [[come - 300, { o: 0 }], [come + 300, { o: 0.7 }], [drop + 200, {}, SOFT], [drop + 900, { o: 0 }]]);
    track(mirror, [[drop + 500, { o: 0 }], [drop + 1300, { o: 0.86 }], [5200, {}, SOFT], [5500, { sy: 0.95 }, SOFT], [6400, { sy: 1 }]]);
    for (const index of range(4, (one) => one)) {
      const ring = p.prop('<svg viewBox="0 0 100 40" aria-hidden="true"><ellipse cx="50" cy="20" rx="48" ry="18" fill="none" stroke="#fff" stroke-width="1.800"/></svg>', mid, poolWide * 0.8, poolTall * 0.8, poolFoot - poolTall * 0.1);
      const at = drop + index * 240;
      ring.style.transformOrigin = '50% 50%';
      track(ring, [[at, { s: 0.05, o: 0 }], [at + 20, { o: 0.95 }, OUT], [at + 1100, { s: 1, o: 0 }]]);
    }
    const bead = p.prop(svg('0 0 20 26', '<path d="M10 1 C14 10 18 13 18 18 C18 27 2 27 2 18 C2 13 6 10 10 1 Z" fill="#7a5434"/>'), mid, h * 0.022, h * 0.03, ponyFoot - tall * 0.32);
    track(bead, [[drop - 420, { o: 0 }], [drop - 400, { o: 1 }, IN], [drop, { y: tall * 0.32 + poolTall * 0.5 }], [drop + 20, { o: 0 }]]);
    // The pony itself: brown with mud, and there is nothing on its brow. It has looked.
    const LEGS = '<path d="M80 92 C96 104 94 134 88 150" fill="none" stroke="#4a3440" stroke-width="12" stroke-linecap="round"/><path d="M80 92 C96 104 94 134 88 150" fill="none" stroke="#7a6450" stroke-width="8" stroke-linecap="round"/><path d="M26 84 C16 104 18 132 25 146 L24 172 H42 L44 146 H56 L58 172 H76 L75 146 C82 132 84 104 74 84 Z" fill="#a8907a" stroke="#4a3440" stroke-width="2.600" stroke-linejoin="round"/><path d="M24 162 H42.500 V174 H23 Z M57.500 162 H76 L77 174 H57.500 Z" fill="#5c4438" stroke="#4a3440" stroke-width="2.200" stroke-linejoin="round"/><path d="M30 124 C36 118 44 124 40 132 C34 138 26 132 30 124 Z M62 134 C68 130 74 136 70 142 C64 146 58 140 62 134 Z" fill="#7a5434"/>';
    const pony = p.prop(svg('0 0 100 176', LEGS + PONY('#b8a08a', '#7a6450', MUD)), mid, tall * 0.57, tall, ponyFoot);
    const from = w / 2 + tall * 0.4;
    const hung = 7050;
    track(pony, [[400, { x: from }], ...range(8, (one): Key => [400 + ((one + 1) / 8) * (come - 500), { x: from * (1 - (one + 1) / 8), y: one % 2 ? 0 : -h * 0.02, r: one % 2 ? 2 : -2 }]), [come, { r: 0 }], [3900, { r: 0 }, SOFT], [4200, { r: -13 }, SOFT], [4600, { r: 12 }, SOFT], [5000, { r: -8 }, SOFT], [5300, { r: 0 }], [hung, {}, OUT], [hung + 90, { y: h * 0.012 }, SOFT], [hung + 260, { y: 0 }], [7900, {}, SOFT], [8250, { r: 6 }, SOFT], [8700, { r: -6 }, SOFT], [9200, { r: 0 }]]);
    const shine = p.prop(`<svg viewBox="-12 -40 24 44" aria-hidden="true">${HORN}</svg>`, mid, head * 0.14, head * 0.3, ponyFoot - tall * 0.877);
    // Only for the blink of an eye, and only when nobody looks at it.
    track(shine, [[hung - 1, { o: 0 }], [hung + 20, { o: 0.8 }], [hung + 260, { o: 0 }], [9000, { o: 0 }], [9100, { o: 0.7 }], [9400, { o: 0 }]]);
    const kitten = Math.min(h * 0.24, w * 0.25);
    const kx = phone ? w * 0.14 : mid - tall * 0.62;
    const cat = p.prop(catSitSvg(0, 'happy'), kx, kitten * 0.78, kitten, p.floor - h * 0.32);
    track(cat, [[4500, { x: -w * 0.5 }], ...range(6, (one): Key => [4500 + (one + 1) * 130, { x: -w * 0.5 * (1 - (one + 1) / 6), y: one % 2 ? 0 : -h * 0.03 }]), [6000, { r: 0 }, SOFT], [6200, { r: -10 }, OUT], [6350, { r: 12 }, SOFT], [6700, { r: 0 }], [7700, {}, OUT], [7850, { y: -h * 0.03 }, IN], [8000, { y: 0 }, OUT], [8150, { y: -h * 0.03 }, IN], [8300, { y: 0 }]]);
    const daisies = p.prop(`<svg viewBox="0 0 100 40" aria-hidden="true"><ellipse cx="50" cy="20" rx="40" ry="12" fill="none" stroke="#5ca04a" stroke-width="4"/>${range(10, (one) => { const a = (one / 10) * Math.PI * 2; return `<g transform="translate(${(50 + Math.cos(a) * 40).toFixed(1)} ${(20 + Math.sin(a) * 12).toFixed(1)})"><g fill="#fff" stroke="#a8a0b8" stroke-width="0.800"><ellipse cx="0" cy="-5" rx="3" ry="4"/><ellipse cx="5" cy="-1" rx="4" ry="3"/><ellipse cx="3" cy="4.500" rx="3" ry="4"/><ellipse cx="-3" cy="4.500" rx="3" ry="4"/><ellipse cx="-5" cy="-1" rx="4" ry="3"/></g><circle r="3" fill="#ffcf3c"/></g>`; }).join('')}</svg>`, mid, head * 0.36, head * 0.15, ponyFoot - tall * 0.9);
    const throwFrom = { x: kx - mid, y: tall * 0.9 - kitten * 0.45 };
    track(daisies, [[6340, { ...throwFrom, o: 0, s: 0.8 }], [6350, { o: 1 }, OUT], [6750, { x: throwFrom.x * 0.4, y: -h * 0.12, r: 200, s: 1 }, IN], [hung, { x: 0, y: 0, r: 360 }], ...range(5, (one): Key => [hung + 130 + one * 130, { r: 360 + (one % 2 ? -1 : 1) * (10 - one * 2) }, SOFT]), [8250, { x: tall * 0.094, r: 366 }, SOFT], [8700, { x: -tall * 0.094, r: 354 }, SOFT], [9200, { x: 0, r: 360 }]]);
    p.voice('gallop', 450, 0.9, 0.3);
    p.voice('horse', 1300, 1.150, 0.4);
    p.say('stamp', drop);
    p.say('jingle', drop + 600, hung);
    p.voice('trill1', 5400);
    p.say('swish', 6350);
    p.voice('meow1', 7700);
  }],
  show: { shapes: ['star', 'flower', 'heart'], colors: ['#f0a0d0', '#b88af0', '#fff3c8', '#a8d0ff'] },
};
export default day;
