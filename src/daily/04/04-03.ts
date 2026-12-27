/** Find a Rainbow Day: rain washes the color out of the tiles, and it runs together in the gutter as seven stripes; a cat follows one end of a rainbow into the ground and out again, for it is a whole circle. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const SEVEN = ['#e8404c', '#f58a2c', '#f7d038', '#58b84c', '#3aa0d8', '#4a5cc0', '#8a4cb0'];

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const gutter = Math.min(b.size * 1.2, height * 0.13);
    const wash = (x: number, y: number) => 900 + ((y - top) / height) * 1100 + ((x - left) / width) * 260;
    for (const tile of b.tiles) {
      const at = wash(tile.x, tile.y) + b.random() * 260;
      tile.el.animate([{ filter: 'none', opacity: 1 }, { filter: 'grayscale(1) brightness(1.5) contrast(0.5)', opacity: 0.75, offset: 0.55 }, { filter: 'grayscale(1) brightness(2.2) contrast(0.2)', opacity: 0 }], { delay: at, duration: 1500, fill: 'both', easing: 'ease-in' });
      // What is washed off runs down to the gutter.
      const drip = b.prop('', tile.x + (b.random() - 0.5) * b.size * 0.6, tile.y, b.size * 0.2, b.size * 0.7);
      drip.style.cssText += `;background:${SEVEN[(tile.col + tile.row) % 7]};border-radius:${b.size}px`;
      const run = 350 + ((bottom - tile.y) / height) * 900;
      track(drip, [[at + 150, { o: 0, sy: 0.2 }], [at + 240, { o: 0.95 }, IN], [at + 240 + run, { y: bottom - tile.y, sy: 1.5 }], [at + 300 + run, { o: 0 }]]);
    }
    for (const index of range(46, (one) => one)) {
      const drop = b.prop('', left + ((index * 0.618) % 1) * width, top, 2.4, height * 0.08);
      drop.style.background = 'linear-gradient(transparent, #7fb8e0)';
      const at = 300 + ((index * 389) % 2300);
      track(drop, [[at, { y: -height * 0.12, o: 0 }], [at + 30, { o: 0.9 }], [at + 420, { y: height * 0.95 }], [at + 440, { o: 0 }]]);
    }
    // Seven streams in the gutter, one beside the other, and off to the right.
    for (const [index, color] of SEVEN.entries()) {
      const thick = gutter / 7;
      const stream = b.prop('', b.mid.x, bottom - gutter + (index + 0.5) * thick, width * 1.02, thick * 1.06);
      stream.style.cssText += `;background:${color};transform-origin:0 50%`;
      const at = 1500 + index * 130;
      track(stream, [[at, { sx: 0 }, SOFT], [at + 1500, { sx: 1 }], [4000 + index * 60, {}, IN], [4850 + index * 60, { x: b.view.width }]]);
    }
    b.say('splash', 500, 1500);
    b.say('stamp', 3700);
    b.say('bubble', 1900, 2300, 2700, 3100);
    b.say('swish', 4100);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#7fb0cc, #d6ecf2 55%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const R = Math.min(w * 0.4, h * 0.38);
    const thick = R * 0.036;
    const centre = p.floor - h * 0.45;
    const size = R * 0.52;
    // Cut through like a cake: grass, soil, stones, and somebody at home.
    const soil = p.floor - centre;
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V100 H0 Z" fill="#8a5c38"/><path d="M0 46 C80 38 160 54 240 46 C310 40 360 50 400 44 V100 H0 Z" fill="#74492a"/><path d="M0 76 C100 70 200 84 400 74 V100 H0 Z" fill="#5c381e"/><path d="M0 0 H400 V7 H0 Z" fill="#6ab04c"/></svg>`, mid, w, soil);
    for (const index of range(12, (one) => one)) {
      p.prop(svg('0 0 30 20', `<path d="M2 14 C2 4 12 0 20 3 C30 6 30 18 20 19 C10 20 3 19 2 14 Z" fill="${index % 2 ? '#a89a8a' : '#c0b09c'}" opacity="0.7"/>`), w * (((index * 0.618) % 1) * 0.96 + 0.02), h * 0.035, h * 0.024, centre + soil * (0.25 + ((index * 0.37) % 0.7)));
    }
    const den = p.prop(svg('0 0 100 50', '<path d="M4 46 C0 14 24 2 50 2 C78 2 100 14 96 46 Z" fill="#3d2412"/><path d="M66 46 V30 H88 V46 M66 38 H88" fill="none" stroke="#c9a06a" stroke-width="3"/><g><path d="M22 46 C20 28 26 20 36 20 C46 20 52 28 50 46 Z" fill="#4a4456" stroke="#1c1826" stroke-width="2"/><path d="M31 30 q2 2 4 0 M38 30 q2 2 4 0" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="36.500" cy="34" rx="4" ry="2.600" fill="#f0a0b0"/><path d="M20 42 l-6 -3 M52 42 l6 -3" stroke="#f0a0b0" stroke-width="4" stroke-linecap="round"/></g><path d="M76 30 v-6" stroke="#fff3c0" stroke-width="3"/><circle cx="76" cy="21" r="3" fill="#ffd45c"/>'), mid, R * 0.86, R * 0.43, centre + R * 0.62);
    track(den, [[0, { y: 0 }]]);
    // The sky part is there from the start. The part underground is only seen once it is dug.
    const box = (R + thick * 4) * 2;
    const ring = (part: 'top' | 'low') =>
      `<svg viewBox="0 0 200 200" aria-hidden="true">${SEVEN.map((color, index) => { const r = 96 - index * 3.5; return `<path class="arc" d="M${part === 'top' ? `${100 - r} 100 A${r} ${r} 0 0 1 ${100 + r} 100` : `${100 + r} 100 A${r} ${r} 0 0 1 ${100 - r} 100`}" fill="none" stroke="${color}" stroke-width="3.7" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/>`; }).join('')}</svg>`;
    const unit = box / 200;
    const sky = p.prop(ring('top'), mid, box, box, centre + box / 2);
    track(sky, [[300, { o: 0 }, SOFT], [1100, { o: 0.92 }]]);
    const dig = [2900, 5700] as const;
    const tunnel = p.prop(`<svg viewBox="0 0 200 200" aria-hidden="true"><path class="arc" d="M188 100 A88 88 0 0 1 12 100" fill="none" stroke="#2e1a0c" stroke-width="44" pathLength="100" stroke-dasharray="100 200" stroke-dashoffset="100"/></svg>`, mid, box, box, centre + box / 2);
    const under = p.prop(ring('low'), mid, box, box, centre + box / 2);
    for (const one of [tunnel, under]) {
      for (const arc of one.querySelectorAll('.arc')) {
        arc.setAttribute('stroke-dasharray', '100 200');
        arc.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: dig[0], duration: dig[1] - dig[0], fill: 'both' });
      }
    }
    // The cat walks on the outside of it, over the top, down, under, and up again.
    const outer = 98 * unit;
    const cat = p.prop(sideSvg(0), mid, size, size * 0.6, centre);
    const at = (turn: number, inside = false) => { const a = (turn * Math.PI) / 180; const r = inside ? outer - size * 0.02 : outer; return { x: Math.sin(a) * r, y: -Math.cos(a) * r, r: turn }; };
    const walk = (from: number, to: number, start: number, end: number): Key[] => { const steps = Math.max(4, Math.round((end - start) / 90)); return range(steps, (one): Key => { const part = (one + 1) / steps; const spot = at(from + (to - from) * part); const hop = one % 2 ? 0 : R * 0.03; const a = (spot.r * Math.PI) / 180; return [start + part * (end - start), { x: spot.x + Math.sin(a) * hop, y: spot.y - Math.cos(a) * hop, r: spot.r }]; }); };
    track(cat, [[1000, { ...at(-62), o: 0 }], [1050, { o: 1 }], ...walk(-62, 88, 1100, dig[0]), ...walk(88, 272, dig[0], dig[1]), ...walk(272, 360, dig[1], 6800), ...walk(360, 540, 6800, 8000), ...walk(540, 720, 8000, 9000), [9250, { sy: 0.86, sx: 1.06 }, SOFT], [9600, { sy: 1, sx: 1 }]]);
    // It digs with both paws, and it comes up on the other side.
    const clods = (x: number, from: number, count: number) => {
      for (const index of range(count, (one) => one)) {
        const clod = p.prop(svg('0 0 12 10', `<path d="M1 6 C1 1 8 0 11 4 C12 9 3 11 1 6 Z" fill="${index % 3 ? '#74492a' : '#6ab04c'}"/>`), x, R * 0.07, R * 0.06, centre);
        const start = from + index * 55;
        const far = (index % 2 ? 1 : -1) * R * (0.1 + (index % 4) * 0.07);
        track(clod, [[start, { o: 0 }], [start + 10, { o: 1 }, OUT], [start + 240, { x: far * 0.6, y: -R * (0.22 + (index % 3) * 0.08), r: 120 }, IN], [start + 540, { x: far, y: 0, r: 260 }], [start + 900, { o: 0 }]]);
      }
    };
    clods(mid + 88 * unit, dig[0] - 60, 10);
    clods(mid - 88 * unit, dig[1] - 150, 9);
    // Where everyone says that the pot is, there is only a cat that goes by again.
    const mole = p.prop(svg('0 0 40 34', '<path d="M4 34 C2 12 10 4 20 4 C30 4 38 12 36 34 Z" fill="#4a4456" stroke="#1c1826" stroke-width="2"/><circle cx="14" cy="15" r="1.800" fill="#fff"/><circle cx="26" cy="15" r="1.800" fill="#fff"/><ellipse cx="20" cy="20" rx="5" ry="3.200" fill="#f0a0b0"/>'), mid, R * 0.2, R * 0.17, centre + 1);
    mole.style.clipPath = 'inset(-20% -20% 0 -20%)';
    const inner = p.prop('', mid, R * 0.3, R * 0.06, centre + R * 0.03);
    inner.style.cssText += ';background:#74492a;border-radius:50% 50% 0 0';
    track(mole, [[6700, { sy: 0, o: 0 }], [6720, { o: 1 }, OUT], [6950, { sy: 1 }], [7300, { r: -14 }, SOFT], [7900, { r: 14 }, SOFT], [8450, { r: -14 }, SOFT], [9000, { r: 0 }]]);
    track(inner, [[6600, { sy: 0 }, OUT], [6800, { sy: 1 }]]);
    p.voice('trill1', 1300);
    p.say('scuttle', 1500, 6900, 8100);
    p.say('crackle', dig[0], dig[1] - 100);
    p.say('rumble', 3600);
    p.say('pop', dig[1]);
    p.voice('meow2', 9200);
  }],
  show: { shapes: ['drop', 'star', 'paper'], colors: SEVEN },
};
export default day;
