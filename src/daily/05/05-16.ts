/** Love a Tree Day: rings spread from the center like a tree's years, and the bark peels off with the tiles; a cat puts its arms round a trunk, and the tree's branches come down and hug back. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catSitSvg } from '../../ui/pets';

const LEAF = (tint: string) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 36 C2 16 14 4 36 4 C38 26 24 38 4 36 Z" fill="${tint}" stroke="#1f4a24" stroke-width="2.200" stroke-linejoin="round"/><path d="M4 36 L26 14" stroke="#1f4a24" stroke-width="1.800" stroke-linecap="round"/></svg>`;
const GREENS = ['#6ab04c', '#8cc85c', '#4c9444'];

const day: DayScene = {
  reload: [5600, (b) => {
    // A year is a ring: a wide pale one for spring and a thin dark one for the winter after it.
    const far = Math.max(...b.tiles.map(({ dx, dy }) => Math.hypot(dx, dy))) / b.size;
    const rings = Math.max(4, Math.ceil(far));
    const year = 1500 / rings;
    const peel = 2700;
    for (const tile of b.tiles) {
      const ring = Math.min(rings, Math.round(Math.hypot(tile.dx, tile.dy) / b.size));
      const at = 350 + ring * year;
      const bark = ring >= rings - 1;
      const tint = bark ? ['#6a4a30', '#5c3e28'][(tile.row + tile.col) % 2] : ring === 0 ? '#c88c50' : ring % 2 ? '#ecc890' : '#cc9858';
      const grain = bark
        ? '<path d="M8 2 C14 14 4 24 10 38 M22 0 C16 12 28 22 20 40 M34 4 C30 16 38 26 32 38" fill="none" stroke="#3c2616" stroke-width="3" stroke-linecap="round"/>'
        : '<path d="M4 12 C14 8 26 16 36 10 M4 28 C16 24 24 32 36 27" fill="none" stroke="#a87438" stroke-width="1.600" opacity="0.550"/>';
      const wood = cover(tile, `inset:-3%;background:${tint}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block">${grain}</svg>`);
      track(wood, [[at, { o: 0, s: 0.4 }, OUT], [at + 260, { o: 1, s: 1.080 }], [at + 380, { s: 1 }]]);
      // Off it comes from the outside in, in curls that go round the trunk.
      const angle = Math.atan2(tile.dy, tile.dx);
      const part = (angle + Math.PI) / (Math.PI * 2);
      const go = peel + ((rings - ring) / rings) * 1400 + part * 420;
      const away = Math.max(b.view.width, b.view.height) * 0.75;
      const spot = (turn: number, reach: number): Key[1] => ({ x: Math.cos(angle + turn) * (Math.hypot(tile.dx, tile.dy) + reach) - tile.dx, y: Math.sin(angle + turn) * (Math.hypot(tile.dx, tile.dy) + reach) - tile.dy });
      tile.el.style.zIndex = String(4 + (ring >= rings - 1 ? 1 : 0));
      if (ring > 0) track(tile.el, [[go, { x: 0, y: 0 }, OUT], [go + 180, { ...spot(0.120, b.size * 0.8), r: 50, sx: 0.700 }], [go + 420, { ...spot(0.420, away * 0.300), r: 220 }], [go + 780, { ...spot(0.800, away * 1.150), r: 480, s: 0.700 }]]);
      else track(tile.el, [[4700, { s: 1 }, IN], [4900, { s: 0 }]]);
    }
    // At the heart of it is what it was: a seedling.
    const small = Math.min(b.box.width * 0.4, b.box.height * 0.34);
    const sprout = b.prop(svg('0 0 100 100', '<path d="M50 98 C50 80 48 66 50 46" fill="none" stroke="#4c8a3c" stroke-width="6" stroke-linecap="round"/><path d="M50 60 C30 62 14 48 12 26 C34 24 50 38 50 60 Z" fill="#7ac058" stroke="#1f4a24" stroke-width="3" stroke-linejoin="round"/><path d="M50 48 C52 26 68 12 90 12 C90 36 74 50 50 48 Z" fill="#96d46c" stroke="#1f4a24" stroke-width="3" stroke-linejoin="round"/>'), b.mid.x, b.mid.y - small * 0.4, small);
    sprout.style.transformOrigin = '50% 98%';
    sprout.style.zIndex = '7';
    track(sprout, [[4150, { s: 0, o: 0 }], [4160, { o: 1 }, OUT], [4600, { s: 1.100, r: -6 }, SOFT], [4850, { s: 1, r: 5 }, SOFT], [5150, { r: 0 }, IN], [5500, { y: -b.view.height * 0.9 }]]);
    b.say('tok', ...range(7, (one) => 380 + one * 220));
    b.say('rattle', peel + 80, peel + 900);
    b.say('pop', 4200);
  }],
  win: [9800, (p) => {
    p.sky('linear-gradient(#a8dcf4, #e8f6d8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V40 C90 14 180 44 270 24 C320 14 370 26 400 20 V100 Z" fill="#b0dc90"/><path d="M0 100 V66 C120 48 280 70 400 54 V100 Z" fill="#8cc870"/></svg>', mid, w, h * 0.36);
    const foot = p.floor - h * 0.08;
    const tall = h * 0.46;
    const thick = tall * 0.5;
    const [near, tight, hug] = [1300, 2300, 3900];
    const coat = catCoat(MOWZER);
    // Behind the trunk, its head out at the side; the arms are drawn in front of the bark.
    const peeks = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'none' }), mid - thick * 0.8, tall * 0.78, tall, foot);
    track(peeks, [[near - 900, { x: -w * 0.5 - tall, r: 0 }, SOFT], [near, { x: -thick * 0.45, r: 0 }, SOFT], [tight, { x: 0, r: 7 }, SOFT], [hug, { r: 7 }, SOFT], [hug + 700, { r: 11 }, SOFT], [6300, { r: 8 }, SOFT], [7500, { r: 11 }, SOFT], [8700, { r: 8 }]]);
    const trunk = p.prop(svg('0 0 100 220', '<path d="M4 218 C18 204 22 170 21 120 C20 70 22 40 18 0 H82 C78 40 80 70 79 120 C78 170 82 204 96 218 C84 212 76 216 66 219 C58 212 46 212 38 219 C28 214 16 214 4 218 Z" fill="#9a6c44" stroke="#4a2c14" stroke-width="3" stroke-linejoin="round"/><path d="M30 14 C27 40 32 60 29 82 M70 10 C74 40 68 60 71 82 M30 126 C28 140 32 150 30 164 M70 126 C73 140 68 150 71 164 M50 150 C46 170 52 190 48 206" fill="none" stroke="#7a5030" stroke-width="3" stroke-linecap="round"/><path d="M34 98 q7 -7 13 0 M55 98 q7 -7 13 0" fill="none" stroke="#3c2010" stroke-width="3" stroke-linecap="round" class="lids"/><path d="M41 110 q10 10 20 0" fill="none" stroke="#3c2010" stroke-width="3" stroke-linecap="round" class="smile"/>'), mid, thick * 1.35, h * 1.02, foot + h * 0.02);
    for (const name of ['.lids', '.smile']) trunk.querySelector(name)!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: hug - 200, duration: 500, fill: 'both' });
    const arms = p.prop(svg('0 0 120 60', `<g class="one"><path d="M-2 34 C20 48 40 46 58 36" fill="none" stroke="${coat.line}" stroke-width="19" stroke-linecap="round"/><path d="M-2 34 C20 48 40 46 58 36" fill="none" stroke="${coat.fur}" stroke-width="15" stroke-linecap="round"/><path d="M58 32 l6 -1 M59 38 l6 0" stroke="${coat.line}" stroke-width="1.700" stroke-linecap="round"/></g><g class="two"><path d="M122 22 C100 34 82 32 66 22" fill="none" stroke="${coat.line}" stroke-width="19" stroke-linecap="round"/><path d="M122 22 C100 34 82 32 66 22" fill="none" stroke="${coat.fur}" stroke-width="15" stroke-linecap="round"/><path d="M66 18 l-6 -1 M65 24 l-6 0" stroke="${coat.line}" stroke-width="1.700" stroke-linecap="round"/></g>`), mid, thick * 0.98, thick * 0.49, foot - tall * 0.2);
    // Cut off at both edges of the trunk, as they come round from behind it.
    arms.style.clipPath = 'inset(-20% 5% -20% 5%)';
    for (const [name, side] of [['.one', -1], ['.two', 1]] as const) arms.querySelector(name)!.animate([{ transform: `translateX(${side * 80}px)` }, { transform: 'translateX(0)' }], { delay: near + 200, duration: tight - near, easing: 'ease-in-out', fill: 'both' });
    // The crown, and under it two boughs that have never done this before.
    const crownWide = Math.min(w * 1.1, h * 1.2);
    p.prop(svg('0 0 300 130', `<g stroke="#1f4a24" stroke-width="3">${[[60, 70, 52], [112, 44, 50], [168, 40, 54], [226, 64, 54], [150, 84, 52], [92, 92, 34], [204, 96, 34]].map(([x, y, r], index) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GREENS[index % 2]}"/>`).join('')}</g><g fill="#7abc54">${[[60, 70, 49], [112, 44, 47], [168, 40, 51], [226, 64, 51], [150, 84, 49], [92, 92, 31], [204, 96, 31]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="none" stroke="#4c9444" stroke-width="3" stroke-linecap="round"><path d="M50 60 q10 -12 20 0 M100 40 q10 -12 20 0 M170 34 q10 -12 20 0 M218 62 q10 -12 20 0 M130 86 q10 -12 20 0"/></g>`), mid, crownWide, crownWide * 0.433, foot - h * 0.66);
    for (const side of [-1, 1] as const) {
      const long = h * 0.52;
      const bough = p.prop(`<div style="position:absolute;inset:0;transform:scaleX(${side})">${svg('0 0 100 200', `<path d="M4 6 C44 14 66 50 62 96 C60 128 44 150 16 158" fill="none" stroke="#4a2c14" stroke-width="17" stroke-linecap="round"/><path d="M4 6 C44 14 66 50 62 96 C60 128 44 150 16 158" fill="none" stroke="#9a6c44" stroke-width="11.500" stroke-linecap="round"/>${[[18, 158, 200], [10, 150, 240], [24, 166, 160], [60, 110, 20], [58, 70, 50], [64, 90, -10], [44, 144, 100]].map(([x, y, turn], index) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(0.620)"><path d="M0 0 C-4 -20 10 -34 32 -34 C34 -12 20 2 0 0 Z" fill="${GREENS[index % 3]}" stroke="#1f4a24" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}`)}</div>`, mid + side * (thick * 0.3 + long * 0.25), long * 0.5, long, foot - h * 0.1);
      bough.style.transformOrigin = side > 0 ? '4% 3%' : '96% 3%';
      track(bough, [[hug - 900, { r: -side * 105 }, SOFT], [hug - 300, { r: -side * 88 }, SOFT], [hug + 700, { r: side * 6 }, SOFT], [hug + 1100, { r: 0 }, SOFT], [6600, { r: side * 4 }, SOFT], [7600, { r: 0 }, SOFT], [8600, { r: side * 4 }]]);
    }
    for (const index of range(9, (one) => one)) {
      const at = hug + 500 + index * 430;
      const size = h * 0.05;
      const falls = p.prop(LEAF(GREENS[index % 3]!), mid + (((index * 0.618) % 1) - 0.5) * crownWide * 0.8, size, size, foot);
      track(falls, [[at, { y: -h * 0.62, o: 0 }], [at + 100, { o: 1 }, SOFT], ...range(3, (step): Key => [at + 100 + (step + 1) * 480, { x: (step % 2 ? -1 : 1) * h * 0.050, y: -h * 0.62 * (1 - (step + 1) / 3), r: step % 2 ? 60 : -50 }, SOFT])]);
    }
    const heart = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff7a90" stroke="#8a2c44" stroke-width="1.800"/>'), mid - thick * 1.1, h * 0.09, h * 0.084, foot - tall * 0.98);
    track(heart, [[hug + 1200, { s: 0, o: 0 }], [hug + 1210, { o: 1 }, OUT], [hug + 1500, { s: 1.150 }, SOFT], [hug + 1700, { s: 1 }, SOFT], [hug + 3200, { y: -h * 0.12, o: 0 }]]);
    p.voice('trill1', near);
    p.voice('purr', tight, 0.900, 0.600);
    p.say('gust', hug - 600);
    p.voice('meow2', hug + 300, 1.100);
    p.voice('purr', hug + 1600, 0.700, 0.700);
  }],
  show: { shapes: ['leaf', 'heart'], colors: [...GREENS, '#ff7a90'] },
};
export default day;
