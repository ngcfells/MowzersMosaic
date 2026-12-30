/** Songkran: scented water is poured from silver bowls, and dust and tiles run off in clean streams; the young pour water over the hands of the old, and flowers open where the drops fall. */
import { IN, OUT, SOFT, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

/** A silver bowl with a pattern round it, 60 x 40; its lip on the right is at 57, 6. */
const BOWL = '<path d="M3 6 H57 C56 26 44 34 30 34 C16 34 4 26 3 6 Z" fill="#dfe6ee" stroke="#5c6a7c" stroke-width="2.200" stroke-linejoin="round"/><ellipse cx="30" cy="6" rx="27" ry="5" fill="#a8d8ec" stroke="#5c6a7c" stroke-width="2"/><path d="M8 17 q5 6 10 0 q5 6 10 0 q5 6 10 0 q5 6 10 0" fill="none" stroke="#8a98aa" stroke-width="2"/><path d="M20 34 H40 L43 39 H17 Z" fill="#c4ced8" stroke="#5c6a7c" stroke-width="2" stroke-linejoin="round"/>';
const PETALS = '<g fill="#f8a0c0"><ellipse cx="20" cy="5" rx="4" ry="2"/><ellipse cx="38" cy="6" rx="4" ry="2"/></g><ellipse cx="29" cy="5" rx="4" ry="2" fill="#fff"/>';
/** Five petals, white and yellow. */
const FLOWER = (edge: string, heart: string) => svg('0 0 40 40', `${range(5, (one) => `<path d="M20 20 C12 14 13 3 20 2 C27 3 28 14 20 20 Z" fill="${edge}" stroke="#b8708a" stroke-width="1" transform="rotate(${one * 72} 20 20)"/><path d="M20 20 C16 16 17 10 20 9 C23 10 24 16 20 20 Z" fill="${heart}" transform="rotate(${one * 72} 20 20)"/>`).join('')}`);
const BLOOMS = [FLOWER('#ffffff', '#ffd45c'), FLOWER('#f8a0c0', '#ffe08a'), FLOWER('#ffd45c', '#f58a2c')];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const bowls = Math.max(2, Math.min(4, Math.round(width / 170)));
    const each = width / bowls;
    const size = Math.min(each * 0.62, 120);
    // Under the name of the day, so that both are seen.
    const lip = Math.max(top + size * 0.3, 160 + size * 0.36);
    for (const tile of b.tiles) {
      const home = Math.min(bowls - 1, Math.floor((tile.x - left) / each));
      const middle = left + (home + 0.5) * each;
      const aside = Math.abs(tile.x - middle) / (each / 2);
      const poured = 1150 + home * 230;
      // First the dust goes, and it shines; then the water takes it along.
      const wet = poured + ((tile.y - top) / height) * 600 + aside * 260;
      tile.el.animate([{ filter: 'sepia(0.6) brightness(0.8)' }, { filter: 'none' }], { delay: wet, duration: 350, fill: 'both' });
      const go = 2500 + home * 160 + aside * 600 + (1 - (tile.y - top) / height) * 500 + b.random() * 120;
      track(tile.el, [[wet, { y: 0 }, OUT], [wet + 140, { y: b.size * 0.08 }, SOFT], [wet + 320, { y: 0 }], [go, {}, IN], [go + 420, { x: (middle - tile.x) * 0.45, y: (bottom - tile.y) * 0.5, r: (b.random() - 0.5) * 30 }], [go + 900, { x: (middle - tile.x) * 0.8, y: b.view.height - tile.y + b.size, r: (b.random() - 0.5) * 80 }]]);
    }
    for (const index of range(bowls, (one) => one)) {
      const middle = left + (index + 0.5) * each;
      const poured = 1150 + index * 230;
      const fall = b.view.height - lip + 20;
      const stream = b.prop('<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M25 0 H35 C38 24 33 44 38 66 C42 86 37 104 43 126 C49 148 44 172 54 200 H6 C16 172 11 148 17 126 C23 104 18 86 22 66 C27 44 22 24 25 0 Z" fill="#8ad2f0" opacity="0.820"/><path d="M29 6 C32 40 26 70 27 100 C28 140 20 170 18 200 M33 24 C32 60 36 90 35 120 C36 150 40 176 42 200" fill="none" stroke="#fff" stroke-width="2.400" opacity="0.850"/></svg>', middle, lip + fall / 2 - size * 0.24, each * 0.8, fall);
      stream.style.transformOrigin = '50% 0';
      track(stream, [[poured, { sy: 0, o: 1 }, IN], [poured + 620, { sy: 1 }], ...range(6, (one): Key => [poured + 1000 + one * 330, { sx: one % 2 ? 1.06 : 0.95 }, SOFT]), [4200 + index * 100, { y: 0 }, IN], [4900 + index * 100, { y: fall }]]);
      const bowl = b.prop(svg('0 0 60 40', BOWL + PETALS), middle - size * 0.42, lip, size, size * 0.67);
      bowl.style.zIndex = '4';
      bowl.style.transformOrigin = '95% 15%';
      held(b, bowl, 6, [0.1, 0.35], 150, [[350 + index * 120, { y: -lip - size, r: 0 }, OUT], [850 + index * 120, { y: 0 }], [poured - 150, {}, SOFT], [poured + 120, { r: 48 }], [4150 + index * 100, {}, SOFT], [4450 + index * 100, { r: 0 }, IN], [5100 + index * 100, { y: -lip - size }]]);
      for (const one of range(5, (count) => count)) {
        const bloom = b.prop(BLOOMS[(index + one) % 3]!, middle, lip, Math.max(16, b.size * 0.55));
        const at = poured + 250 + one * 480;
        track(bloom, [[at, { o: 0, s: 0.5 }], [at + 30, { o: 1 }, IN], [at + 1000, { x: (one % 2 ? 1 : -1) * each * 0.28, y: fall, r: 300, s: 1.1 }]]);
      }
    }
    b.say('splash', 1300, 1900);
    b.say('stamp', 2700, 3500);
    b.say('jingle', 700);
    b.say('bubble', 4500);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#ffe0a8, #fff3d8 60%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A courtyard with paper flags on strings.
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V52 C60 40 100 56 160 46 C230 34 300 56 400 42 V100 Z" fill="#a8cc88"/></svg>`, mid, w, h * 0.5, p.floor - h * 0.2);
    p.prop('', mid, w, h * 0.27).style.background = 'repeating-linear-gradient(90deg, #0000000d 0 2px, transparent 2px 46px), linear-gradient(#e8c8a0, #c89c70)';
    const flags = phone ? 7 : 12;
    for (const row of [0, 1]) {
      const y = p.floor - h * (0.84 - row * 0.1);
      p.prop('<svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 Q200 22 400 2" fill="none" stroke="#a87c5c" stroke-width="1.400"/></svg>', mid, w, h * 0.05, y);
      for (const index of range(flags, (one) => one)) {
        const part = (index + 0.5 + row * 0.3) / flags;
        const sag = 4 * part * (1 - part);
        const flag = p.prop(`<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M1 0 H19 V22 L10 16 L1 22 Z" fill="${['#e8506a', '#ffc83c', '#4aa8c8', '#7ac06a', '#c878c0'][(index + row * 2) % 5]}"/></svg>`, w * part, h * 0.042, h * 0.05, y - h * 0.05 + sag * h * 0.026 + h * 0.052);
        flag.style.transformOrigin = '50% 0';
        track(flag, range(8, (one): Key => [one * 1300, { r: (one + index) % 2 ? 8 : -8 }, SOFT]));
      }
    }
    // The old ones sit on a mat and hold out their paws over a wide bowl.
    const size = Math.min(h * 0.33, w * 0.27);
    const foot = p.floor - h * 0.075;
    p.prop('<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M14 2 H186 L198 28 H2 Z" fill="#d05a6a" stroke="#7a2436" stroke-width="2"/><path d="M24 7 H176 L184 23 H16 Z" fill="none" stroke="#ffd45c" stroke-width="2"/></svg>', mid, Math.min(w * 0.7, size * 2.9), h * 0.12, p.floor - h * 0.03);
    const garland = '<path d="M14 33 Q25 50 36 33" fill="none" stroke="#fff" stroke-width="4.600" stroke-linecap="round" stroke-dasharray="0.100 4.600"/><path d="M25 42 V49" stroke="#e8506a" stroke-width="3.600" stroke-linecap="round"/>';
    const old = '<path d="M17 26.500 q-5 0 -8 2.500 M17 28 q-4 2 -6 5 M33 26.500 q5 0 8 2.500 M33 28 q4 2 6 5" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/><path d="M18 13.500 q3 -2 5 0 M27 13.500 q2 -2 5 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>';
    const elders = [-1, 1] as const;
    const spots = elders.map((side) => ({ side, x: mid + side * size * 0.5 }));
    for (const { side, x } of spots) {
      const paint = side < 0 ? 1 : 0;
      const coat = catCoat(paint);
      const hands = `<path d="M${25 + side * 7} 38 L${25 + side * 22} 42" stroke="${coat.line}" stroke-width="8.600" stroke-linecap="round"/><path d="M${25 + side * 7} 38 L${25 + side * 22} 42" stroke="${coat.fur}" stroke-width="5.400" stroke-linecap="round"/>`;
      const elder = p.prop(catSitSvg(paint, 'happy').replace(/<\/svg>$/, `${old}${garland}${hands}</svg>`), x, size * 0.78, size, foot);
      const nod = side < 0 ? 4700 : 6600;
      track(elder, [[nod, { r: 0 }, SOFT], [nod + 400, { r: side * 6 }, SOFT], [nod + 900, { r: 0 }], [8300, {}, SOFT], [8700, { r: side * 5 }, SOFT], [9200, { r: 0 }]]);
      const basin = p.prop(svg('0 0 60 40', BOWL.replace('#a8d8ec', '#8acce8')), x + side * size * 0.42, size * 0.4, size * 0.27, p.floor - h * 0.045);
      track(basin, [[0, { y: 0 }]]);
    }
    // The young come with small silver bowls, bow first, and pour. No haste.
    const small = size * 0.72;
    for (const { side, x } of spots) {
      const start = side < 0 ? 700 : 2300;
      const paint = side < 0 ? 5 : 3;
      const coat = catCoat(paint);
      const goal = x + side * size * 0.88;
      const from = side * (w * 0.5);
      const young = p.prop(catSitSvg(paint, 'happy', 'up', {}).replace(/<\/svg>$/, `${garland}</svg>`), goal, small * 0.78, small, p.floor - h * 0.05);
      const steps = 8;
      const there = start + 1300;
      track(young, [[start, { x: from }], ...range(steps, (one): Key => [start + ((one + 1) / steps) * 1300, { x: from * (1 - (one + 1) / steps), y: one % 2 ? 0 : -h * 0.012 }]), [there + 150, { r: 0 }, SOFT], [there + 550, { r: -side * 15 }], [there + 850, {}, SOFT], [there + 1200, { r: 0 }]]);
      // Its arm with the bowl, up to the old one's paws.
      const arm = p.prop(`<svg viewBox="0 0 60 50" aria-hidden="true" ${side > 0 ? 'style="transform:scaleX(-1)"' : ''}><path d="M4 46 L30 24" stroke="${coat.line}" stroke-width="9" stroke-linecap="round"/><path d="M4 46 L30 24" stroke="${coat.fur}" stroke-width="5.600" stroke-linecap="round"/><g class="cup"><g transform="translate(20 0) scale(0.640)">${BOWL}${PETALS}</g></g></svg>`, goal - side * small * 0.42, small * 0.7, small * 0.58, p.floor - h * 0.05 - small * 0.36);
      const pour = there + 1500;
      const off = pour + 1500;
      track(arm, [[there + 1200, { o: 0, y: small * 0.1 }], [there + 1300, { o: 1 }, OUT], [there + 1450, { y: 0 }], [off + 200, {}, SOFT], [off + 500, { o: 0, y: small * 0.1 }]]);
      track(young.querySelector(side < 0 ? '.pet-paw' : '.pet-leg-left')!, [[there + 1290, { o: 1 }], [there + 1300, { o: 0 }], [off + 400, {}], [off + 500, { o: 1 }]]);
      const cup = arm.querySelector<SVGGElement>('.cup')!;
      cup.style.transformOrigin = '56px 4px';
      cup.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(42deg)' }], { delay: pour - 50, duration: 260, fill: 'both', easing: SOFT });
      const waterX = x + side * size * 0.38;
      const waterTop = p.floor - h * 0.05 - small * 0.9;
      const tall = p.floor - h * 0.1 - waterTop;
      const water = p.prop('<svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M8 0 H12 C13 40 15 70 16 100 H4 C5 70 7 40 8 0 Z" fill="#8ad4f0" opacity="0.850"/><path d="M10 4 V96" stroke="#fff" stroke-width="1.600" opacity="0.900"/></svg>', waterX, size * 0.11, tall, waterTop + tall);
      water.style.transformOrigin = '50% 0';
      track(water, [[pour + 120, { sy: 0, o: 1 }, IN], [pour + 420, { sy: 1 }], [off - 100, { y: 0 }, IN], [off + 200, { y: tall * 0.5, sy: 0.1, o: 0 }]]);
      p.say('stamp', pour + 250);
      p.say('bubble', pour + 800);
      // Where the drops fall, something opens.
      const count = phone ? 7 : 10;
      for (const index of range(count, (one) => one)) {
        const far = ((index * 0.618) % 1) * 2 - 1;
        const wide = h * (0.05 + (index % 3) * 0.012);
        const at = pour + 500 + index * 190;
        const place = { x: Math.max(wide * 0.6, Math.min(w - wide * 0.6, waterX + far * size * 0.95 + side * size * 0.3)), foot: p.floor - h * (0.004 + (index % 2) * 0.02) };
        const drop = p.prop(svg('0 0 10 14', '<path d="M5 0 C8 6 10 8 10 10 C10 15 0 15 0 10 C0 8 2 6 5 0 Z" fill="#6ac4e8"/>'), place.x, h * 0.013, h * 0.018, place.foot - wide * 0.3);
        track(drop, [[at - 420, { x: waterX - place.x, y: -h * 0.1, o: 0 }], [at - 400, { o: 1 }, OUT], [at - 220, { x: (waterX - place.x) * 0.45, y: -h * 0.15 }, IN], [at, { x: 0, y: 0 }], [at + 10, { o: 0 }]]);
        const bloom = p.prop(BLOOMS[index % 3]!, place.x, wide, wide * 0.8, place.foot);
        track(bloom, [[at, { s: 0, r: -70 }, OUT], [at + 420, { s: 1.150, r: 8 }, SOFT], [at + 620, { s: 1, r: 0 }]]);
      }
    }
    p.voice('trill1', 1900);
    p.voice('purr', 5000);
    p.voice('meow1', 8300, 0.850);
    p.say('jingle', 8500);
  }],
  show: { shapes: ['flower', 'drop', 'petal'], colors: ['#f8a0c0', '#ffd45c', '#8ad4f0', '#ffffff'] },
};
export default day;
