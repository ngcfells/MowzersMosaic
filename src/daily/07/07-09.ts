/** Fashion Day: tiles are pinned, cut out along dotted lines, and hung on a rail that rolls away; a runway of cats in ever stranger coats, and the last one wears just its own. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const [dyes, pins, cuts, falls, hangs, goes] = [150, 800, 1400, 2700, 3300, 4400];
    // The pattern: a dress, as wide in every place as a dress is.
    const outline: readonly (readonly [number, number])[] = [[0.340, 0.100], [0.420, 0.100], [0.500, 0.170], [0.580, 0.100], [0.660, 0.100], [0.700, 0.280], [0.620, 0.420], [0.780, 0.700], [0.900, 0.920], [0.100, 0.920], [0.220, 0.700], [0.380, 0.420], [0.300, 0.280]];
    const inside = (x: number, y: number) => { let hit = false; for (let one = 0, two = outline.length - 1; one < outline.length; two = one++) { const [ax, ay] = outline[one]!; const [bx, by] = outline[two]!; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit; } return hit; };
    const point = (x: number, y: number) => `${(x * 100).toFixed(1)} ${((y * height * 100) / width).toFixed(1)}`;
    const deep = (height * 100) / width;
    const small = 0.620;
    for (const tile of b.tiles) {
      const [x, y] = [(tile.x - left) / width, (tile.y - top) / height];
      const keep = inside(x, y);
      const cloth = cover(tile, `inset:-1px;background:${(tile.row + tile.col) % 2 ? '#5cb8b0' : '#54aca4'}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="20" cy="20" r="7" fill="#fff4d8"/></svg>`);
      const at = dyes + x * 420 + b.random() * 120;
      track(cloth, [[at, { o: 0 }], [at + 220, { o: 1 }]]);
      if (keep) {
        // Up on the hanger, all of a piece.
        const up = { x: tile.dx * (small - 1), y: tile.dy * (small - 1), s: small };
        track(tile.el, [[falls, { x: 0, y: 0, s: 1 }, SOFT], [hangs, up, SOFT], [hangs + 250, { ...up, x: up.x + (y - 0.100) * b.size * 0.700 }, SOFT], [hangs + 600, { ...up, x: up.x - (y - 0.100) * b.size * 0.500 }, SOFT], [hangs + 900, up], [goes, up, IN], [5300, { x: up.x + b.view.width }]]);
      } else {
        const drop = falls - 150 + b.random() * 250;
        const side = x < 0.500 ? -1 : 1;
        track(tile.el, [[drop, { x: 0, y: 0, r: 0 }, IN], [drop + 900 + b.random() * 200, { x: side * b.size * (0.500 + b.random() * 2), y: b.view.height - tile.y + b.size, r: side * (90 + b.random() * 200) }]]);
      }
    }
    const lines = b.prop(`<svg viewBox="0 0 100 ${deep.toFixed(1)}" aria-hidden="true"><path class="cut" d="M${outline.map(([x, y]) => point(x, y)).join(' L')} Z" fill="none" stroke="#fff" stroke-width="1.400" stroke-dasharray="3 2.200"/></svg>`, b.mid.x, b.mid.y, width, height);
    lines.style.zIndex = '5';
    track(lines, [[pins - 200, { o: 0 }], [pins + 200, { o: 1 }], [falls - 100, { o: 1 }], [falls, { o: 0 }]]);
    for (const [index, [x, y]] of ([[0.360, 0.160], [0.640, 0.160], [0.500, 0.400], [0.260, 0.780], [0.740, 0.780], [0.500, 0.840]] as const).entries()) {
      const pin = b.prop(svg('0 0 30 30', '<path d="M4 26 L20 10" stroke="#5c6474" stroke-width="2.600" stroke-linecap="round"/><circle cx="22" cy="8" r="5.500" fill="#f04c6c" stroke="#5c1428" stroke-width="2"/>'), left + x * width, top + y * height, Math.max(18, width * 0.080), Math.max(18, width * 0.080));
      pin.style.zIndex = '6';
      track(pin, [[pins + index * 70 - 160, { x: 40, y: -50, o: 0 }], [pins + index * 70 - 150, { o: 1 }, IN], [pins + index * 70, { x: 0, y: 0 }], [falls - 200 + index * 30, {}, OUT], [falls + 100 + index * 30, { x: 50, y: -70, o: 0 }]]);
    }
    const blade = Math.min(width * 0.260, 100);
    const scissors = b.prop(`<svg viewBox="0 0 100 60" aria-hidden="true" overflow="visible"><g class="up" style="transform-origin:50px 30px"><path d="M50 30 L96 20 L50 36 Z" fill="#c4ccd8" stroke="#24283c" stroke-width="2.600" stroke-linejoin="round"/><path d="M50 30 C36 28 26 40 14 42 C2 44 0 58 12 58 C26 58 30 40 50 34 Z" fill="#e8504c" stroke="#5c1420" stroke-width="2.600" stroke-linejoin="round"/></g><g class="low" style="transform-origin:50px 30px"><path d="M50 30 L96 40 L50 24 Z" fill="#dce2ea" stroke="#24283c" stroke-width="2.600" stroke-linejoin="round"/><path d="M50 30 C36 32 26 20 14 18 C2 16 0 2 12 2 C26 2 30 20 50 26 Z" fill="#e8504c" stroke="#5c1420" stroke-width="2.600" stroke-linejoin="round"/></g><circle cx="50" cy="30" r="3" fill="#24283c"/></svg>`, 0, 0, blade, blade * 0.600);
    scissors.style.zIndex = '7';
    scissors.querySelector('.up')!.animate([{ transform: 'rotate(-20deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-20deg)' }], { duration: 200, iterations: Infinity });
    scissors.querySelector('.low')!.animate([{ transform: 'rotate(20deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(20deg)' }], { duration: 200, iterations: Infinity });
    const route = [...outline, outline[0]!].map(([x, y]) => ({ x: left + x * width, y: top + y * height }));
    const long = route.slice(1).reduce((sum, { x, y }, index) => sum + Math.hypot(x - route[index]!.x, y - route[index]!.y), 0);
    let gone = 0;
    let turn = 0;
    const way: Key[] = [[cuts - 300, { x: -blade, y: top, r: 20 }, OUT]];
    for (const [index, { x, y }] of route.entries()) {
      const next = route[index + 1];
      const when = cuts + (gone / long) * (falls - cuts - 100);
      if (next) { let to = (Math.atan2(next.y - y, next.x - x) * 180) / Math.PI; while (to - turn > 180) to -= 360; while (to - turn < -180) to += 360; way.push([when, { x, y, r: index ? turn : to }]); way.push([when + 12, { r: to }]); turn = to; gone += Math.hypot(next.x - x, next.y - y); } else way.push([when, { x, y }], [when + 400, { x: b.view.width + blade, y: y - 60 }]);
    }
    held(b, scissors, 4, [0.1, 0.5], 0, way, { follow: 0 });
    const railY = b.mid.y - height * 0.400 * small - b.size * 0.500;
    const rack = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M14 190 V10 H186 V190 M2 190 H40 M160 190 H198" fill="none" stroke="#24283c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M14 190 V10 H186 V190 M2 190 H40 M160 190 H198" fill="none" stroke="#b8c0cc" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, railY + height * 0.440, width * 0.960, height * 0.940, true);
    const hanger = b.prop(svg('0 0 100 50', '<path d="M50 22 C50 14 60 16 58 8 C56 0 44 2 45 9 M50 22 L8 42 H92 Z" fill="none" stroke="#4c3014" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 22 C50 14 60 16 58 8 C56 0 44 2 45 9 M50 22 L8 42 H92 Z" fill="none" stroke="#d8a060" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>'), b.mid.x, railY + width * 0.060, width * 0.320, width * 0.160);
    hanger.style.zIndex = '1';
    for (const thing of [rack, hanger]) track(thing, [[falls, { x: -b.view.width }, OUT], [hangs - 50, { x: 0 }], [goes, { x: 0 }, IN], [5300, { x: b.view.width }]]);
    b.say('tok', ...range(6, (one) => pins + one * 70));
    b.say('swish', cuts, cuts + 300, cuts + 600, cuts + 900);
    b.say('jingle', hangs);
    b.say('rattle', goes + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(ellipse at 50% 30%, #4c4468, #181428 80%)');
    const span = Math.min(w, h * 1.400);
    // The runway comes toward us. At its far end is a curtain, and behind that a great deal of shouting.
    const back = p.floor - h * 0.480;
    p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M42 0 H58 L92 100 H8 Z" fill="#f4f0f8"/><path d="M42 0 L8 100 M58 0 L92 100" stroke="#ffd87c" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, mid, span, p.floor - back, p.floor);
    p.prop(svg('0 0 120 110', '<path d="M4 0 H116 V108 H4 Z" fill="#2c2440"/><path d="M8 0 C10 40 4 80 12 108 H56 C50 70 56 40 54 0 Z M112 0 C110 40 116 80 108 108 H64 C70 70 64 40 66 0 Z" fill="#d84c8c" stroke="#4c1034" stroke-width="3"/><path d="M24 0 C26 40 20 80 26 108 M40 0 C42 40 38 80 42 108 M96 0 C94 40 100 80 94 108 M80 0 C78 40 82 80 78 108" fill="none" stroke="#a82c64" stroke-width="3"/>'), mid, h * 0.340, h * 0.312, back + h * 0.010);
    // Those who sit along it do not clap. They write something down.
    const heads = phone ? 3 : 6;
    for (const side of [-1, 1]) for (const one of range(heads, (each) => each)) {
      const part = (one + 1) / heads;
      const size = h * (0.090 + part * 0.090);
      const x = mid + side * (span * (0.120 + part * 0.330) + size * 0.560 + (phone ? 0 : one * h * 0.045));
      const who = p.prop(svg('0 0 50 60', `<path d="M6 60 C4 44 14 38 25 38 C36 38 46 44 44 60 Z" fill="#141020"/><circle cx="25" cy="24" r="16" fill="#241c38"/><path d="M12 14 L11 2 L21 9 M38 14 L39 2 L29 9" fill="#241c38" stroke="#241c38" stroke-width="3" stroke-linejoin="round"/>`), x, size, size * 1.200, back + (p.floor - back) * part * 0.980);
      who.style.zIndex = String(2 + one);
      track(who, range(5, (each): Key => [each * 2100 + one * 260, { r: each % 2 ? 4 : -4 }, SOFT]));
    }
    const gowns = [
      // A quilt, worn as one wears a quilt.
      [3, '<path d="M8 34 C-2 44 -8 56 -8 64 H58 C58 56 52 44 42 34 C34 40 16 40 8 34 Z" fill="#7cc0e8" stroke="#1c4464" stroke-width="2" stroke-linejoin="round"/><path d="M4 46 H46 M-4 56 H54 M14 38 V64 M25 40 V64 M36 38 V64" stroke="#fff" stroke-width="2"/><circle cx="25" cy="36" r="4" fill="#ffd84c" stroke="#6c4c04" stroke-width="1.600"/>'],
      // A lamp, and it is lit.
      [1, '<path d="M12 10 L18 -16 H32 L38 10 Z" fill="#ffe08c" stroke="#7c5404" stroke-width="2" stroke-linejoin="round"/><path d="M13 5 H37 M16 -8 H34" stroke="#e8a43c" stroke-width="2"/><path d="M10 34 H40 L46 63 H4 Z" fill="#e8a43c" stroke="#7c5404" stroke-width="2" stroke-linejoin="round"/><path d="M8 44 H42 M6 54 H44" stroke="#ffe08c" stroke-width="3"/><path d="M4 63 l4 -4 l4 4 l4 -4 l4 4 l5 -4 l5 4 l4 -4 l4 4 l4 -4 l4 4" fill="none" stroke="#7c5404" stroke-width="2"/>'],
      // Balloons. There is a safety regulation about this one.
      [2, `${range(9, (one) => { const a = Math.PI * (0.060 + (one / 8) * 0.880); return `<circle cx="${(25 + Math.cos(a) * 24).toFixed(1)}" cy="${(46 + Math.sin(a) * 13).toFixed(1)}" r="10" fill="${['#ff6c7c', '#ffd84c', '#6cd08c', '#6cb0f8', '#d08cf0'][one % 5]!}" stroke="#2c1c34" stroke-width="1.700"/>`; }).join('')}<circle cx="14" cy="42" r="10" fill="#6cb0f8" stroke="#2c1c34" stroke-width="1.700"/><circle cx="36" cy="42" r="10" fill="#ff6c7c" stroke="#2c1c34" stroke-width="1.700"/><circle cx="25" cy="47" r="10" fill="#ffd84c" stroke="#2c1c34" stroke-width="1.700"/><path d="M8 38 q2 -4 5 -4 M30 38 q2 -4 5 -4 M19 43 q2 -4 5 -4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`],
      // A tree. One of the branches is occupied.
      [5, '<path d="M12 34 H38 L42 63 H8 Z" fill="#8c6440" stroke="#3c2410" stroke-width="2"/><path d="M10 38 C-4 36 -8 28 -14 26 M40 38 C54 36 58 26 66 24 M-6 31 L-8 20 M56 30 L58 18" fill="none" stroke="#3c2410" stroke-width="6" stroke-linecap="round"/><path d="M10 38 C-4 36 -8 28 -14 26 M40 38 C54 36 58 26 66 24" fill="none" stroke="#8c6440" stroke-width="3" stroke-linecap="round"/><g fill="#6cb84c" stroke="#24501c" stroke-width="1.600"><circle cx="-14" cy="22" r="8"/><circle cx="-7" cy="15" r="7"/><circle cx="66" cy="20" r="8"/><circle cx="59" cy="13" r="7"/><circle cx="14" cy="4" r="7"/><circle cx="36" cy="4" r="7"/><circle cx="25" cy="-1" r="8"/></g><path d="M62 8 C58 2 66 -4 71 1 L77 2 L71 5 C70 9 65 10 62 8 Z" fill="#f04c4c" stroke="#4c1010" stroke-width="1.500" stroke-linejoin="round"/><circle cx="69" cy="2" r="1" fill="#17120f"/><path d="M18 46 q4 -3 7 0 M26 55 q4 -3 7 0" fill="none" stroke="#5c3c20" stroke-width="2"/>'],
      [0, ''],
    ] as const;
    const each = 1750;
    const tall = h * 0.560;
    const front = p.floor - h * 0.040;
    for (const [index, [paint, gown]] of gowns.entries()) {
      const at = 500 + index * each;
      const final = index === gowns.length - 1;
      const one = p.prop(catSitSvg(paint, final ? 'happy' : 'calm', 'up', { tail: final }).replace(/<\/svg>$/, `${gown}</svg>`).replace('<svg ', '<svg overflow="visible" '), mid, tall * 0.780, tall, front);
      one.style.zIndex = String(20 + index);
      const far = back - front + h * 0.020;
      const steps = 6;
      const walk: Key[] = range(steps + 1, (step): Key => { const part = (step / steps) ** 1.500; return [at + step * 190, { y: far * (1 - part), s: 0.300 + part * 0.700, x: (step % 2 ? 1 : -1) * h * 0.012 * (0.300 + part), r: step % 2 ? 3 : -3, sx: 1 }, SOFT]; });
      const there = at + steps * 190;
      // Turn, pause, look bored; and off, because the next one is coming.
      if (final) track(one, [[at - 1, { o: 0, y: far, s: 0.300 }], [at, { o: 1 }], ...walk, [there + 150, { x: 0, r: 0 }], [there + 700, { sy: 1 }, SOFT], [there + 1000, { sy: 1.040 }, SOFT], [Math.min(9950, there + 1300), { sy: 1 }]]);
      else track(one, [[at - 1, { o: 0, y: far, s: 0.300 }], [at, { o: 1 }], ...walk, [there + 90, { x: 0, r: 0, sx: 1 }, IN], [there + 200, { sx: 0.080 }, OUT], [there + 310, { sx: 1 }], [there + 560, { x: 0 }, IN], [there + 1050, { x: (index % 2 ? -1 : 1) * (w * 0.500 + tall) }]]);
      p.say('snare', at, at + 380, at + 760);
      p.say('shutter', there + 60, there + 330);
      for (const side of [-1, 1]) {
        const flash = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0 L57 43 L100 50 L57 57 L50 100 L43 57 L0 50 L43 43 Z" fill="#fff"/></svg>', mid + side * span * (0.400 + (index % 2) * 0.040), h * 0.180, h * 0.180, p.floor - h * (0.200 + ((index * 3) % 4) * 0.050));
        flash.style.zIndex = '30';
        flash.style.transformOrigin = '50% 50%';
        const when = there + (side > 0 ? 60 : 330);
        track(flash, [[when, { s: 0 }, OUT], [when + 80, { s: 1.200 }, IN], [when + 260, { s: 0, r: 40 }]]);
      }
    }
    // And only now they clap: hats go up.
    const end = 500 + 4 * each + 1250;
    for (const one of range(phone ? 7 : 13, (index) => index)) {
      const rose = p.prop(svg('0 0 30 50', '<path d="M15 20 V48" stroke="#3c8c3c" stroke-width="3.400" stroke-linecap="round"/><path d="M15 34 q8 -6 10 -2 q-2 6 -10 6" fill="#5cb04c"/><circle cx="15" cy="12" r="10" fill="#f0406c" stroke="#5c0c28" stroke-width="2.200"/><path d="M15 12 q5 -4 5 1 q-1 6 -7 4 q-6 -4 -1 -9 q7 -4 11 3" fill="none" stroke="#5c0c28" stroke-width="1.800"/>'), mid + ((one / (phone ? 6 : 12)) - 0.500) * span * 0.900, h * 0.070, h * 0.117, p.floor - h * (one % 2) * 0.030);
      rose.style.zIndex = '40';
      track(rose, [[end + one * 40 - 1, { y: -h * 1.100, r: -200, o: 0 }], [end + one * 40, { o: 1 }, IN], [end + 650 + one * 40, { y: 0, r: one % 2 ? 80 : -70 }]]);
    }
    p.say('trumpet', end);
    p.voice('meow4', end + 300);
    p.voice('purr', end + 800);
  }],
  show: { shapes: ['star', 'petal', 'heart'], colors: ['#d84c8c', '#5cb8b0', '#ffd87c', '#f4f0f8'] },
};
export default day;
