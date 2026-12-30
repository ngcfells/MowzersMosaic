/** Save the Elephant Day: rings of footprints press into dry ground, and at the last the tiles are dust in the air; elephants find a shrinking pool, dig, and share the water with all who come. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

/** An elephant from the side, 130 x 100, facing right; the trunk is its own group and turns about 103, 44. */
const ELEPHANT = (skin: string, tusk = true) =>
  svg('0 0 130 100', `<path d="M10 46 C2 52 4 62 2 70" fill="none" stroke="#5a5450" stroke-width="3.400" stroke-linecap="round"/><path d="M62 94 V64 H76 V94 Z M22 94 V62 H36 V94 Z" fill="${skin}" stroke="#4a4440" stroke-width="2.200" stroke-linejoin="round" style="filter:brightness(0.86)"/><path d="M8 54 C6 26 30 16 56 18 C74 18 88 26 90 48 L88 94 H72 V70 C58 76 44 76 32 72 V94 H14 V68 C10 64 8 60 8 54 Z" fill="${skin}" stroke="#4a4440" stroke-width="2.400" stroke-linejoin="round"/><g class="trunk"><path d="M94 34 C110 34 114 46 113 60 C112 74 116 82 118 90 C119 95 110 97 108 91 C104 80 103 72 101 62 C100 56 97 54 93 54 Z" fill="${skin}" stroke="#4a4440" stroke-width="2.400" stroke-linejoin="round"/><path d="M104 62 h9 M104.500 70 h8.500 M106 78 h8" stroke="#4a4440" stroke-width="1.200" opacity="0.600"/></g>${tusk ? '<path d="M97 53 C102 60 110 60 116 54 C112 66 98 68 93 57 Z" fill="#fff6e0" stroke="#8a7a5c" stroke-width="1.600" stroke-linejoin="round"/>' : ''}<path d="M76 24 C88 12 108 22 107 40 C106 52 98 58 90 56 C80 54 72 40 76 24 Z" fill="${skin}" stroke="#4a4440" stroke-width="2.400" stroke-linejoin="round"/><path d="M84 22 C66 14 58 34 64 50 C68 60 80 60 85 48 C89 40 90 28 84 22 Z" fill="${skin}" stroke="#4a4440" stroke-width="2.200" stroke-linejoin="round"/><path d="M80 28 C70 26 66 38 70 48" fill="none" stroke="#c89a94" stroke-width="4" stroke-linecap="round" opacity="0.600"/><circle cx="97" cy="36" r="2.300" fill="#17120f"/><path d="M93 31 q4 -2 7 0" fill="none" stroke="#4a4440" stroke-width="1.500" stroke-linecap="round"/><path d="M16 91 h4 M23 91 h4 M74 91 h4 M81 91 h4" stroke="#e8dccc" stroke-width="3" stroke-linecap="round"/>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    // Somebody very heavy crosses it, whom one does not see: round prints, two and two.
    const step = Math.min(width * 0.3, height * 0.24);
    const steps = 7;
    const print = range(steps, (one) => ({ at: 700 + one * 440, x: left + width * (0.32 + (one % 2) * 0.36), y: top + height * (1 - (one + 0.5) / steps) }));
    for (const tile of b.tiles) {
      const dry = cover(tile, `inset:-3%;background:#d9b07c;box-shadow:inset 0 0 0 1px #b88a54`, `<svg viewBox="0 0 30 30" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="${['M2 8 L12 14 L10 28 M12 14 L28 10', 'M6 2 L10 16 L2 26 M10 16 L26 22', 'M28 4 L18 12 L22 28 M18 12 L4 8'][(tile.row * 2 + tile.col) % 3]}" fill="none" stroke="#a87840" stroke-width="1.500"/></svg>`);
      track(dry, [[300 + b.random() * 350, { o: 0 }], [680 + b.random() * 200, { o: 0.94 }]]);
      const keys: Key[] = [[680, { y: 0 }]];
      for (const { at, x, y } of print) {
        const far = Math.hypot(tile.x - x, tile.y - y);
        const deep = Math.max(0, 1 - far / (step * 0.62));
        const later = Math.min(120, far * 0.25);
        keys.push([at + later, {}, OUT], [at + later + 90, { y: deep ? b.size * 0.14 : -b.size * 0.1, s: deep ? 0.86 : 1 }], [at + later + 230, { y: deep ? b.size * 0.08 : 0 }]);
      }
      // By now it is all loose. One more, and it is in the air.
      const gone = 3900 + ((tile.x - left) / width) * 500 + b.random() * 150;
      const up = height * (0.1 + b.random() * 0.3);
      track(tile.el, [...keys, [gone, {}, OUT], [gone + 300, { y: -up * 0.4, s: 0.6, r: 40 }, SOFT], [gone + 1050, { x: b.view.width * (0.2 + b.random() * 0.5), y: -up, s: 0.12, r: 260, o: 0 }]]);
    }
    for (const { at, x, y } of print) {
      const mark = b.prop(svg('0 0 60 60', '<ellipse cx="30" cy="31" rx="26" ry="25" fill="#8a5c30" opacity="0.550"/><ellipse cx="30" cy="33" rx="22" ry="20" fill="#a87440" opacity="0.700"/><path d="M12 14 q4 -7 9 -7 M25 6 q5 -2 10 0 M39 7 q6 2 9 8" fill="none" stroke="#6a4420" stroke-width="4" stroke-linecap="round"/>'), x, y, step);
      mark.style.zIndex = '4';
      track(mark, [[at, { s: 1.2, o: 0 }, OUT], [at + 90, { s: 1, o: 1 }], [3900, {}], [4300, { o: 0 }]]);
      const ring = b.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="none" stroke="#f3dcb0" stroke-width="3"/></svg>', x, y, step);
      ring.style.zIndex = '4';
      track(ring, [[at + 60, { s: 0.9, o: 0 }], [at + 70, { o: 0.9 }, OUT], [at + 480, { s: 1.9, o: 0 }]]);
      b.say('stomp', at);
    }
    for (const index of range(14, (one) => one)) {
      const dust = b.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#e2bf90" opacity="0.600"/></svg>', left + ((index * 0.618) % 1) * width, top + ((index * 0.377) % 1) * height, width * 0.24);
      dust.style.zIndex = '4';
      const at = 3850 + ((index * 0.618) % 1) * 500;
      track(dust, [[at, { s: 0.2, o: 0 }], [at + 200, { o: 0.9 }, OUT], [at + 1050, { s: 1.9, x: width * 0.5, y: -height * 0.12, o: 0 }]]);
    }
    b.say('gust', 4000, 4700);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f3a868, #f8d898 60%)');
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    const sun = p.prop('<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#fff0b8" opacity="0.450"/><circle cx="40" cy="40" r="26" fill="#fff6d0"/></svg>', w * 0.78, h * 0.24, h * 0.24, p.floor - h * 0.62);
    sun.style.transformOrigin = '50% 50%';
    track(sun, range(7, (one): Key => [one * 1500, { s: one % 2 ? 1.08 : 1 }, SOFT]));
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V58 C50 50 80 30 130 34 C170 36 200 56 260 52 C320 48 350 36 400 46 V100 Z" fill="#c88a5c"/></svg>', w / 2, w, h * 0.42, p.floor - h * 0.22);
    // One flat-topped tree.
    p.prop(svg('0 0 100 90', '<path d="M50 90 C50 66 44 50 30 36 M50 66 C54 50 62 42 74 34" fill="none" stroke="#6a4424" stroke-width="5" stroke-linecap="round"/><path d="M4 36 C10 20 36 14 54 18 C74 14 94 22 97 34 C82 40 66 36 52 38 C36 42 14 42 4 36 Z" fill="#8a9a44" stroke="#4a5620" stroke-width="2"/>'), w * (phone ? 0.2 : 0.13), h * 0.38, h * 0.34, p.floor - h * 0.24);
    p.prop('', w / 2, w, h * 0.28).style.background = 'linear-gradient(#e0b070, #c08a4c)';
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M20 12 L70 20 L60 44 M70 20 L130 8 M250 14 L300 26 L290 50 M300 26 L370 14 M150 40 L200 50" fill="none" stroke="#a06c34" stroke-width="2"/></svg>', w / 2, w, h * 0.2, p.floor - h * 0.02);
    const poolX = w * (phone ? 0.68 : 0.62);
    const poolWide = Math.min(w * 0.56, h * 0.62);
    const poolFoot = p.floor - h * 0.035;
    p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="30" rx="99" ry="29" fill="#9a6a38"/><ellipse cx="100" cy="32" rx="88" ry="23" fill="#7a5028"/></svg>', poolX, poolWide, h * 0.13, poolFoot);
    const pool = p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="30" rx="98" ry="28" fill="#5ab4d4"/><path d="M50 22 H90 M110 34 H150 M66 44 H98" stroke="#d8f4fc" stroke-width="3" stroke-linecap="round"/></svg>', poolX, poolWide * 0.92, h * 0.1, poolFoot - h * 0.008);
    pool.style.transformOrigin = '50% 60%';
    const dug = [3100, 3700, 4300] as const;
    // It gets less and less, until somebody remembers what to do.
    track(pool, [[0, { s: 0.52 }, 'linear'], [2900, { s: 0.16 }], [dug[2] + 200, {}, SOFT], [6200, { s: 1 }]]);
    // Mother, aunt and calf, in a line, tail and trunk.
    const big = Math.min(h * 0.5, w * 0.52);
    const line = [{ size: big, skin: '#a8a09c', tusk: true }, { size: big * 0.86, skin: '#b4aca6', tusk: true }, { size: big * 0.46, skin: '#c0b8b2', tusk: false }];
    const stop = poolX - poolWide * 0.42;
    const walk = (goal: number, tall: number): Key[] => { const from = -big * 1.1 - (stop - goal); const steps = 9; return [[300, { x: from }], ...range(steps, (one): Key => [300 + ((one + 1) / steps) * 2100, { x: from + ((goal - from) * (one + 1)) / steps, y: one % 2 ? 0 : -tall * 0.018, r: one % 2 ? 0.8 : -0.8 }, SOFT]), [2550, { r: 0 }]]; };
    for (const [index, { size, skin, tusk }] of [...line.entries()].reverse()) {
      const goal = [stop - size * 0.42, stop - big * (phone ? 0.78 : 1.12), stop - big * (phone ? 0.42 : 0.7)][index]!;
      const foot = p.floor - h * [0.05, 0.1, 0.012][index]!;
      const one = p.prop(ELEPHANT(skin, tusk), 0, size, size * 0.77, foot);
      const mine = walk(goal, size);
      const last: Key[] = index === 0
        ? dug.flatMap((at): Key[] => [[at - 250, { r: 0 }, IN], [at, { r: 4, y: size * 0.01 }, OUT], [at + 250, { r: 0, y: 0 }]])
        : [[7000 + index * 200, {}, SOFT], [7300 + index * 200, { r: -2.500 }, SOFT], [7800 + index * 200, { r: 0 }]];
      track(one, [...mine, ...last]);
      const trunk = one.querySelector<SVGGElement>('.trunk')!;
      trunk.style.transformOrigin = '103px 42px';
      const swing = (at: number, ms: number, ...turns: number[]) => trunk.animate(turns.map((turn) => ({ transform: `rotate(${turn}deg)` })), { delay: at, duration: ms, fill: 'both', easing: 'ease-in-out' });
      if (index === 0) swing(dug[0] - 300, 1700, 0, 24, -26, 24, -26, 24, 0);
      else swing(2600 + index * 200, 2400, 0, -12, 10, -8, 0);
      // Then it is lifted high, and it rains a little on everyone.
      if (index < 2) trunk.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-118deg)', offset: 0.3 }, { transform: 'rotate(-112deg)', offset: 0.75 }, { transform: 'rotate(0deg)' }], { delay: 7000 + index * 600, duration: 2200, fill: 'forwards', easing: 'ease-in-out' });
      if (index < 2) for (const drop of range(9, (count) => count)) {
        const bead = p.prop('<svg viewBox="0 0 10 14" aria-hidden="true"><path d="M5 0 C8 6 10 8 10 10 C10 15 0 15 0 10 C0 8 2 6 5 0 Z" fill="#8ad8f0"/></svg>', goal + size * 0.36, h * 0.014, h * 0.02, foot - size * 0.92);
        const at = 7650 + index * 600 + drop * 60;
        const far = (drop - 3) * size * 0.1;
        track(bead, [[at, { o: 0 }], [at + 10, { o: 1 }, OUT], [at + 330, { x: far * 0.6, y: -size * 0.16 }, IN], [at + 850, { x: far * 1.3, y: size * 0.75 }], [at + 860, { o: 0 }]]);
      }
    }
    for (const [turn, at] of dug.entries()) {
      for (const index of range(8, (one) => one)) {
        const clod = p.prop(svg('0 0 12 10', '<path d="M1 6 C1 1 8 0 11 4 C12 9 3 11 1 6 Z" fill="#7a5028"/>'), poolX - poolWide * 0.18, h * 0.022, h * 0.018, poolFoot - h * 0.04);
        track(clod, [[at + index * 12, { o: 0 }], [at + index * 12 + 10, { o: 1 }, OUT], [at + 280, { x: (index - 2 + turn) * h * 0.026, y: -h * (0.08 + (index % 3) * 0.035) }, IN], [at + 620, { x: (index - 2 + turn) * h * 0.045, y: h * 0.01 }], [at + 900, { o: 0 }]]);
      }
      p.say('thud', at);
    }
    // Word gets round: a zebra, a bird, a tortoise, and a cat, on the far side.
    const zebra = svg('0 0 100 90', '<path d="M14 40 C8 46 10 56 8 62" fill="none" stroke="#2c2828" stroke-width="4" stroke-linecap="round"/><path d="M18 88 V58 C12 48 16 34 30 32 H56 C62 30 66 22 70 14 L74 4 L79 11 C88 14 96 26 97 32 C97 38 90 40 86 36 L78 32 C76 42 72 50 68 56 V88 H60 V62 H28 V88 Z" fill="#fff" stroke="#2c2828" stroke-width="2.200" stroke-linejoin="round"/><path d="M26 33 L24 56 M34 32 L34 61 M42 32 L43 61 M50 32 L53 61 M58 31 L63 58 M64 25 L73 44 M68 18 L77 30 M18 66 H28 M18 74 H28 M60 68 H68 M60 76 H68" stroke="#2c2828" stroke-width="3.200"/><path d="M58 28 C60 16 66 8 74 5" fill="none" stroke="#2c2828" stroke-width="4"/><circle cx="83" cy="23" r="1.900" fill="#17120f"/><path d="M91 28 C97 28 98 38 91 38 Z" fill="#3c3636"/>');
    const guests: readonly [html: string, x: number, wide: number, tall: number, foot: number, at: number][] = [
      [`<div style="transform:scaleX(-1);width:100%;height:100%">${zebra}</div>`, poolX + poolWide * (phone ? 0.36 : 0.62), big * 0.62, big * 0.56, p.floor - h * 0.11, 5200],
      [catSitSvg(0, 'happy'), poolX + poolWide * (phone ? 0.2 : 0.3), big * 0.24, big * 0.31, p.floor - h * 0.008, 5900],
      [svg('0 0 60 34', '<path d="M12 30 h8 M38 30 h8" stroke="#6a8a3c" stroke-width="7" stroke-linecap="round"/><path d="M46 24 C52 22 50 12 56 10 C62 10 62 18 58 20 C56 26 52 30 46 28 Z" fill="#8ab04c" stroke="#3a5420" stroke-width="1.800"/><path d="M4 28 C6 8 20 2 28 2 C38 2 50 10 50 28 Z" fill="#a87840" stroke="#4a3014" stroke-width="2"/><path d="M20 6 L18 18 L26 26 L38 20 L38 6" fill="none" stroke="#4a3014" stroke-width="1.500"/>').replace('<svg ', '<svg style="transform:scaleX(-1)" '), poolX + poolWide * (phone ? 0.42 : 0.5), big * 0.24, big * 0.136, p.floor - h * 0.006, 6100],
    ];
    for (const [index, [html, x, wide, tall, foot, at]] of guests.entries()) {
      const one = p.prop(html, x, wide, tall, foot);
      const from = w - x + wide;
      track(one, [[at, { x: from }], ...range(8, (step): Key => [at + (step + 1) * 170, { x: from * (1 - (step + 1) / 8), y: step % 2 ? 0 : -tall * 0.04 }]), [at + 1700, { r: 0 }, SOFT], [at + 2050, { r: index === 1 ? 6 : -7 }, SOFT], [at + 2700, { r: 0 }]]);
    }
    p.say('stomp', 700, 1200, 1700, 2200);
    p.say('stamp', 4700);
    p.say('elephant', 7100);
    p.voice('meow1', 8700);
  }],
  show: { shapes: ['drop', 'leaf', 'heart'], colors: ['#5ab4d4', '#e0b070', '#a8a09c', '#8a9a44'] },
};
export default day;
