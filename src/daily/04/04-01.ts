/** April Fools' Day: the board falls to bits, a broom sweeps it back up into place, and it was all painted on a sheet that drops; the cup goes to somebody else, and it is chocolate. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const MOUSE = (mood: 'up' | 'wide') =>
  svg('0 0 50 60', `<path d="M36 54 C52 58 52 40 46 34" fill="none" stroke="#7a5a62" stroke-width="2.6" stroke-linecap="round"/><path d="M12 58 C6 40 14 28 25 28 C36 28 44 40 38 58 Z" fill="#b9b4c2" stroke="#4a4456" stroke-width="2" stroke-linejoin="round"/><path d="M19 58 C16 46 20 38 25 38 C30 38 34 46 31 58 Z" fill="#ece8f0"/><circle cx="11" cy="11" r="9" fill="#b9b4c2" stroke="#4a4456" stroke-width="2"/><circle cx="39" cy="11" r="9" fill="#b9b4c2" stroke="#4a4456" stroke-width="2"/><circle cx="11" cy="11" r="5" fill="#f0a8b4"/><circle cx="39" cy="11" r="5" fill="#f0a8b4"/><ellipse cx="25" cy="21" rx="14" ry="12.5" fill="#b9b4c2" stroke="#4a4456" stroke-width="2"/>${mood === 'wide' ? '<circle cx="19" cy="19" r="4" fill="#fff" stroke="#4a4456" stroke-width="1.2"/><circle cx="31" cy="19" r="4" fill="#fff" stroke="#4a4456" stroke-width="1.2"/><circle cx="19" cy="19" r="1.8" fill="#1c1826"/><circle cx="31" cy="19" r="1.8" fill="#1c1826"/>' : '<path d="M16 20 q3 -4 6 0 M28 20 q3 -4 6 0" fill="none" stroke="#1c1826" stroke-width="1.8" stroke-linecap="round"/>'}<ellipse cx="25" cy="26" rx="2.6" ry="2" fill="#e0607a"/><path d="M21 29 q4 4 8 0" fill="none" stroke="#4a4456" stroke-width="1.6" stroke-linecap="round"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const sheet = '#efe4c8';
    // The first crash, then the broom from left to right, then the pins.
    const swept = (x: number) => 2150 + ((x - left) / width) * 1300;
    const pinLeft = 4000;
    const pinRight = 4450;
    for (const tile of b.tiles) {
      const at = 550 + (1 - (tile.y - top) / height) * 420 + b.random() * 260;
      const down = bottom - tile.y - b.size * (0.3 + b.random() * 1.1);
      const heap = { x: (b.random() - 0.5) * b.size * 1.6, y: down, r: (b.random() - 0.5) * 220 };
      const home = swept(tile.x + heap.x) + b.random() * 90;
      // The sheet hangs by one pin for a moment, and the free corner swings down.
      const free = 1 - (tile.x - left) / width;
      const sag = free * free * height * 0.42;
      const drop = b.view.height - top + b.size;
      track(tile.el, [[at - 160, { r: 0 }], [at - 90, { r: 5 }], [at - 30, { r: -6 }], [at, { r: 3 }, IN], [at + 430, heap, OUT], [at + 520, { y: heap.y - b.size * 0.35 }, IN], [at + 610, { y: heap.y }],
        [home, {}, OUT], [home + 260, { x: 0, y: -b.size * 0.25, r: 0 }, IN], [home + 340, { y: 0 }],
        [pinLeft, {}, IN], [pinLeft + 330, { y: sag, r: -14 * free, x: free * b.size * 0.8 }, OUT], [pinRight, { y: sag * 0.86 }, IN], [pinRight + 620, { y: drop + sag * 0.5, r: -26 * free }]]);
      // From here on it has the cloth behind it.
      tile.el.animate([{ background: 'transparent' }, { background: sheet }], { delay: 3700, duration: 140, fill: 'both' });
    }
    const cloth = b.prop('', b.mid.x, b.mid.y, width * 1.03, height * 1.03, true);
    cloth.style.background = sheet;
    track(cloth, [[3700, { o: 0 }], [3840, { o: 1 }], [pinLeft, {}], [pinLeft + 1, { o: 0 }]]);
    for (const [x, at] of [[left + b.size * 0.3, pinLeft], [b.box.right - b.size * 0.3, pinRight]] as const) {
      const pin = b.prop(svg('0 0 20 20', '<circle cx="10" cy="10" r="8" fill="#e0405c" stroke="#7a1426" stroke-width="2"/><circle cx="7" cy="7" r="2.4" fill="#ffc0cb"/>'), x, top + b.size * 0.12, Math.min(26, b.size * 0.7));
      track(pin, [[3560, { s: 0 }, OUT], [3700, { s: 1 }], [at - 60, {}, OUT], [at + 160, { y: -b.size, x: b.size * 0.4 }, IN], [at + 640, { y: height, r: 300, o: 0 }]]);
    }
    const tall = Math.min(height * 0.62, 260);
    const broom = b.prop(svg('0 0 60 140', '<path d="M30 0 V92" stroke="#6b4014" stroke-width="7" stroke-linecap="round"/><path d="M30 2 V92" stroke="#d9a05c" stroke-width="3.4" stroke-linecap="round"/><path d="M20 88 H40 L54 138 H6 Z" fill="#f0c860" stroke="#7a5210" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 134 L24 98 M30 136 V98 M42 134 L36 98" stroke="#b88a28" stroke-width="2"/><path d="M19 92 H41" stroke="#c03a4a" stroke-width="5"/>'), left, bottom - tall * 0.5, tall * 0.43, tall);
    broom.style.zIndex = '4';
    const strokes = 6;
    held(b, broom, 1, [0.5, 0.2], 160, [[1750, { x: -width * 0.3 - tall, r: 12 }], ...range(strokes * 2, (one): Key => { const part = (one + 1) / (strokes * 2); return [1950 + part * 1550, { x: -b.size + part * (width + b.size), r: one % 2 ? 16 : -18 }, SOFT]; }), [3800, { x: b.view.width - left + tall, r: 20 }]]);
    b.say('crackle', 520);
    b.say('clank', 1000, 1250);
    b.say('stomp', 1120);
    b.say('swish', 2100, 2400, 2680, 2950, 3220);
    b.say('pop', pinLeft, pinRight);
    b.say('whoosh', pinRight + 80);
    b.voice('snicker', 4600);
  }],
  win: [9900, (p) => {
    p.sky('radial-gradient(circle at 50% 30%, #5a4a9a, #2c2458 75%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const size = Math.min(h * 0.3, w * 0.27);
    const floor = p.floor - h * 0.04;
    p.prop('', mid, w, h * 0.14).style.background = 'linear-gradient(#8a5a3c, #5c3822)';
    // Curtains.
    for (const side of [-1, 1]) {
      p.prop(`<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true" style="transform:scaleX(${side})"><path d="M60 0 V200 H18 C34 150 30 60 0 0 Z" fill="#a82440"/><path d="M50 0 V200 M36 0 C46 60 44 150 34 200 M20 0 C36 60 34 140 24 200" fill="none" stroke="#74142a" stroke-width="3"/></svg>`, mid + side * w * 0.42, w * 0.18, h * 1.05, p.floor - h * 0.05);
    }
    const [wide, step] = [size * 0.94, size * 0.36];
    const stand = (index: number) => mid + (index - 1) * wide;
    const tops = [step * 1.35, step * 2.1, step];
    for (const [index, colour] of ['#c9cfe0', '#ffd045', '#d99a62'].entries()) {
      p.prop(svg(`0 0 100 ${Math.round((tops[index]! / wide) * 100)}`, `<path d="M0 0 H100 V200 H0 Z" fill="${colour}" stroke="#2c2040" stroke-width="2.4"/><path d="M0 0 H100 V9 H0 Z" fill="#fff" opacity="0.45"/><text x="50" y="34" font-size="26" font-weight="800" font-family="system-ui, sans-serif" text-anchor="middle" fill="#2c2040">${[2, 1, 3][index]}</text>`), stand(index), wide, tops[index]!, floor).style.overflow = 'hidden';
    }
    const topFoot = floor - tops[1]!;
    const lowFoot = floor - tops[2]!;
    // The light has the cat, then thinks again.
    const beam = p.prop('<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M44 0 H56 L98 194 C80 202 20 202 2 194 Z" fill="#fff6c0" opacity="0.3"/></svg>', mid, wide * 1.25, h * 0.98, topFoot + size * 0.06);
    beam.style.transformOrigin = '50% 0';
    track(beam, [[500, { o: 0 }], [560, { o: 1 }], [2300, {}, SOFT], [2500, { r: 3 }, SOFT], [2700, { r: -2 }, SOFT], [3150, { r: -(Math.atan(wide / (h * 0.86)) * 180) / Math.PI, sy: 1.06 }]]);
    const cat = p.cat(0, mid, size, topFoot, '', 'happy');
    const doubt = p.cat(0, mid, size, topFoot, '', 'scared');
    const sly = p.prop(catSitSvg(0, 'calm').replace(/<\/svg>$/, '<path d="M19 26 Q26 32 32 25" fill="none" stroke="#5c2a10" stroke-width="1.6" stroke-linecap="round"/></svg>'), mid, size * 0.78, size, topFoot);
    track(cat, [[500, { y: 0 }, OUT], [700, { y: -h * 0.03 }, IN], [900, { y: 0 }, OUT], [1100, { y: -h * 0.03 }, IN], [1300, { y: 0 }], [2990, { o: 1 }], [3000, { o: 0 }]]);
    track(doubt, [[2990, { o: 0 }], [3000, { o: 1 }], [4590, { o: 1 }], [4600, { o: 0 }]]);
    track(sly, [[4590, { o: 0 }], [4600, { o: 1 }], [7600, { y: 0, r: 0 }], ...range(12, (one): Key => [7700 + one * 130, { y: one % 2 ? 0 : -h * 0.008, r: one % 2 ? 2 : -2 }]), [9400, { y: 0, r: 0 }]]);
    const small = size * 0.62;
    const glad = p.prop(MOUSE('up'), stand(2), small * 0.83, small, lowFoot);
    const winces = p.prop(MOUSE('wide'), stand(2), small * 0.83, small, lowFoot);
    track(glad, [[3200, { y: 0 }, OUT], ...range(6, (one): Key => [3350 + one * 170, { y: one % 2 ? 0 : -h * 0.035 }, one % 2 ? OUT : IN]), [6890, { o: 1 }], [6900, { o: 0 }]]);
    track(winces, [[6890, { o: 0 }], [6900, { o: 1, s: 1 }, OUT], [7000, { s: 1.1 }], [7200, { s: 1 }]]);
    p.cat(2, stand(0), size * 0.82, floor - tops[0]!, '', 'calm');
    // A banner comes down with the wrong face on it.
    const flag = p.prop(svg('0 0 80 60', `<path d="M4 0 H76 V50 L40 60 L4 50 Z" fill="#fff3d0" stroke="#2c2040" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 0 H76 V7 H4 Z" fill="#e0405c"/><g transform="translate(25 13) scale(0.6)">${MOUSE('up').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><path d="M14 24 l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6 Z M66 24 l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6 Z" fill="#ffb930" transform="translate(0 -4)"/>`), stand(2) - wide * 0.05, size * 0.82, size * 0.62, p.floor - h * 0.62);
    flag.style.transformOrigin = '50% 0';
    track(flag, [[2100, { sy: 0, o: 0 }], [2110, { o: 1 }, OUT], [2450, { sy: 1.12 }, SOFT], [2600, { sy: 1 }]]);
    // The cup goes over. Gold on the outside.
    const cupSize = size * 0.46;
    const cup = p.prop(svg('0 0 50 54', '<path d="M10 8 C-2 6 0 26 15 26 M40 8 C52 6 50 26 35 26" fill="none" stroke="#8a6414" stroke-width="4"/><path d="M9 3 H41 C41 24 34 33 25 33 C16 33 9 24 9 3 Z" fill="#ffd045" stroke="#8a6414" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 32 H28 V42 H22 Z M14 42 H36 V51 H14 Z" fill="#ffd045" stroke="#8a6414" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 8 C15 18 18 24 21 27" fill="none" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/>'), mid, cupSize, cupSize * 1.08, topFoot + size * 0.02);
    const to = { x: stand(2) - mid - small * 0.4, y: lowFoot - topFoot };
    track(cup, [[500, { x: size * 0.4 }], [4700, {}, OUT], [5050, { x: size * 0.62, y: -h * 0.07, r: 10 }, IN], [5500, { ...to, r: 0 }, OUT], [5560, { sy: 0.9 }], [5680, { sy: 1 }], [6590, { o: 1 }], [6600, { o: 0 }]]);
    const bitten = p.prop(svg('0 0 50 54', '<path d="M10 8 C-2 6 0 26 15 26" fill="none" stroke="#8a6414" stroke-width="4"/><path d="M9 3 H24 C21 7 27 9 25 13 C30 12 31 18 36 16 L38 20 C35 29 31 33 25 33 C16 33 9 24 9 3 Z" fill="#6b3a1c" stroke="#3d1e0c" stroke-width="2.4" stroke-linejoin="round"/><path d="M9 3 H16 C17 14 20 24 26 33 C16 33 9 24 9 3 Z" fill="#ffd045" stroke="#8a6414" stroke-width="2" stroke-linejoin="round"/><path d="M22 32 H28 V42 H22 Z M14 42 H36 V51 H14 Z" fill="#ffd045" stroke="#8a6414" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 4 L20 0 L22 6 M18 16 L24 14" fill="none" stroke="#fff3b0" stroke-width="1.8"/>'), mid + to.x, cupSize, cupSize * 1.08, lowFoot + size * 0.02);
    track(bitten, [[6590, { o: 0, s: 1 }], [6600, { o: 1 }, OUT], [6680, { s: 1.12 }], [6850, { s: 1 }]]);
    for (const index of range(8, (one) => one)) {
      const crumb = p.prop(svg('0 0 10 10', '<path d="M1 3 L6 0 L10 5 L6 10 L1 8 Z" fill="#6b3a1c"/>'), mid + to.x + cupSize * 0.25, size * 0.05, size * 0.05, lowFoot - cupSize * 0.7);
      track(crumb, [[6590, { o: 0 }], [6600, { o: 1 }, OUT], [6850, { x: (index - 3) * size * 0.05, y: -size * 0.12 }, IN], [7200, { x: (index - 3) * size * 0.09, y: cupSize * 0.7 }], [7500, { o: 0 }]]);
    }
    p.say('trumpet', 600);
    p.say('snare', 1900);
    p.say('swish', 2150);
    p.voice('meow3', 3050);
    p.say('chomp', 6600);
    p.voice('snicker', 7700);
  }],
  show: { shapes: ['coin', 'star', 'paper'], colors: ['#ffd045', '#6b3a1c', '#e0405c', '#7d6bf2'] },
};
export default day;
