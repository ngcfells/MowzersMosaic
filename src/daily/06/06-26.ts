/** International Canoe Day: paddle strokes turn the board into rapids and tiles shoot between the rocks; a canoe glides over a lake that mirrors the stars, so that it paddles through the sky. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const PADDLE = '<path d="M20 6 V80" stroke="#5c3410" stroke-width="7" stroke-linecap="round"/><path d="M20 6 V80" stroke="#d8a060" stroke-width="3.600" stroke-linecap="round"/><path d="M14 4 H26" stroke="#5c3410" stroke-width="7" stroke-linecap="round"/><path d="M12 80 C8 96 10 112 20 116 C30 112 32 96 28 80 C24 76 16 76 12 80 Z" fill="#e8503c" stroke="#5c1c10" stroke-width="3"/><path d="M13 92 H27" stroke="#fff4e0" stroke-width="4"/>';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const [wets, rushes] = [250, 1750];
    const rockSize = Math.min(width * 0.210, 84);
    const rocks = ([[0.260, 0.160], [0.760, 0.270], [0.420, 0.440], [0.140, 0.620], [0.700, 0.680], [0.380, 0.880]] as const).map(([x, y]) => ({ x: left + x * width, y: top + y * height }));
    for (const tile of b.tiles) {
      const side = tile.row % 2 ? 1 : -1;
      const blue = ['#3c98cc', '#54b0dc', '#2c84bc'][(tile.row * 2 + tile.col) % 3]!;
      const water = cover(tile, `inset:-1px;border-radius:${b.random() < 0.500 ? '40% 12% 40% 12%' : '12% 40% 12% 40%'};background:radial-gradient(ellipse at 40% 20%, #ffffffa0 0 14%, transparent 26%), ${blue}`);
      const hue = wets + ((tile.y - top) / height) * 700 + b.random() * 120;
      track(water, [[hue, { o: 0 }], [hue + 260, { o: 1 }]]);
      // At first it only rocks. Then the river remembers which way is down.
      const goes = Math.max(hue + 700, rushes + (1 - (tile.y - top) / height) * 1500 + b.random() * 260);
      const keys: Key[] = [[hue + 100, { x: 0, y: 0 }, SOFT], [hue + 350, { x: side * b.size * 0.140, y: -b.size * 0.080 }, SOFT], [hue + 600, { x: -side * b.size * 0.140, y: b.size * 0.060 }, SOFT], [goes, { x: 0, y: 0, r: 0 }, IN]];
      const steps = 9;
      const far = b.view.height + b.size * 2 - tile.y;
      let x = tile.x;
      let time = goes;
      for (const step of range(steps, (one) => one + 1)) {
        const y = tile.y + far * (step / steps) ** 1.150;
        const near = rocks.find((rock) => Math.abs(rock.y - y) < rockSize * 0.700 && Math.abs(rock.x - x) < rockSize * 0.680);
        if (near) x = near.x + (x < near.x ? -1 : 1) * rockSize * (0.700 + b.random() * 0.160);
        else x += (b.random() - 0.500) * b.size * 0.500;
        time += 150 - step * 7;
        keys.push([time, { x: x - tile.x, y: y - tile.y, r: (b.random() - 0.500) * 50, s: 0.820 }]);
      }
      track(tile.el, keys);
    }
    for (const [index, { x, y }] of rocks.entries()) {
      const rock = b.prop(svg('0 0 80 70', '<path d="M4 60 C-2 40 14 14 34 8 C54 2 74 22 76 46 C78 60 60 66 40 66 C22 66 8 68 4 60 Z" fill="#7c8490" stroke="#2c3440" stroke-width="3" stroke-linejoin="round"/><path d="M20 28 C26 18 36 14 44 16 M50 30 L62 44" fill="none" stroke="#b8c0cc" stroke-width="4" stroke-linecap="round"/><path d="M-2 60 C10 70 24 62 38 68 C52 74 66 62 82 62" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>').replace('<svg ', '<svg overflow="visible" '), x, y, rockSize, rockSize * 0.875);
      rock.style.zIndex = '5';
      const at = 900 + index * 110;
      track(rock, [[at, { s: 0 }, OUT], [at + 260, { s: 1.150 }, SOFT], [at + 380, { s: 1 }], [4900, { s: 1 }, IN], [5300 + index * 25, { s: 0 }]]);
    }
    // Left, right, left, right.
    const tall = Math.min(height * 0.460, 250);
    for (const side of [-1, 1] as const) {
      const paddle = b.prop(svg('0 0 40 120', PADDLE), b.mid.x + side * width * 0.440, top + height * 0.360, tall / 3, tall);
      paddle.style.zIndex = '6';
      paddle.style.transformOrigin = '50% 10%';
      const out = { y: -b.view.height, r: side * -30 };
      held(b, paddle, 0, [0.5, 0.05], 180, [[300, out, OUT], ...range(5, (one): Key[] => { const at = 700 + one * 760 + (side > 0 ? 380 : 0); return [[at, { y: -tall * 0.300, r: side * -34 }, SOFT], [at + 200, { y: 0, r: side * -12 }, SOFT], [at + 480, { y: tall * 0.060, r: side * 30 }, OUT], [at + 620, { y: -tall * 0.250, r: side * 24 }, SOFT]]; }).flat(), [5300, out]]);
      for (const one of range(5, (each) => each)) b.say('oar', 900 + one * 760 + (side > 0 ? 380 : 0));
    }
    b.say('splash', rushes + 300, rushes + 1200, rushes + 2100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c1444, #34407c 48%, #5c5c94 50%, #0c1848)');
    const line = p.floor - h * 0.470;
    const leaves = 4300;
    // All of it twice: the lake has it too.
    const count = phone ? 34 : 70;
    const star = (color: string) => `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0 L6.200 3.800 L10 5 L6.200 6.200 L5 10 L3.800 6.200 L0 5 L3.800 3.800 Z" fill="${color}"/></svg>`;
    for (const one of range(count, (each) => each)) {
      const x = ((one * 0.755 + 0.050) % 1) * w;
      const up = ((one * 0.570) % 1) * h * 0.500 + h * 0.030;
      const size = h * (0.012 + (one % 4) * 0.006);
      const color = ['#fffbe0', '#c4e0ff', '#ffe4b0'][one % 3]!;
      for (const way of [1, -1] as const) {
        const light = p.prop(star(color), x, size, size, line - way * up + size / 2);
        track(light, range(6, (each): Key => [each * 1900 + (one % 5) * 60, { s: (each + one) % 2 ? 1.200 : 0.700, x: way < 0 ? ((each + one) % 2 ? h * 0.004 : -h * 0.004) : 0, o: way < 0 ? 0.750 : 1 }, SOFT]));
      }
    }
    const shore = '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 L20 26 L34 50 L50 18 L68 52 L90 34 C140 60 190 40 240 58 L262 30 L280 58 L300 22 L322 56 L346 34 L370 58 L386 40 L400 54 V100 Z" fill="#101838"/></svg>';
    for (const way of [1, -1] as const) {
      const land = p.prop(shore, mid, w, h * 0.180, way > 0 ? line : line + h * 0.180);
      land.style.transformOrigin = '50% 100%';
      if (way < 0) land.firstElementChild!.setAttribute('style', 'transform:scaleY(-1);opacity:0.600');
      // The shore stays behind. There is nothing now to say which half is which.
      track(land, [[leaves - 400, { y: 0, o: 1 }, SOFT], [leaves + 1300, { y: way * h * 0.140, o: 0 }]]);
      const moon = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff4c4"/><circle cx="36" cy="38" r="9" fill="#e8d89c"/><circle cx="62" cy="62" r="11" fill="#e8d89c"/></svg>', phone ? w * 0.780 : mid + h * 0.560, h * 0.150, h * 0.150, line - way * h * 0.300 + h * 0.075);
      if (way < 0) moon.style.opacity = '0.500';
    }
    const milky = p.sky('linear-gradient(115deg, transparent 30%, #7c8ce050 44%, #e0b8f060 50%, #7ce0e040 56%, transparent 70%), #060a28');
    milky.style.isolation = 'isolate';
    milky.style.mixBlendMode = 'screen';
    track(milky, [[leaves, { o: 0 }, SOFT], [leaves + 1600, { o: 1 }]]);
    // Whoever lives in deep water of this kind.
    const fish = svg('0 0 120 60', '<path d="M8 30 L34 12 L66 10 L92 28 L114 10 M92 28 L114 48 M92 28 L66 48 L34 46 L8 30 M34 12 L34 46 M66 10 L66 48" fill="none" stroke="#a8d8ff" stroke-width="1.800" stroke-dasharray="4 4"/><g fill="#fffbe0"><circle cx="8" cy="30" r="4"/><circle cx="34" cy="12" r="3.400"/><circle cx="66" cy="10" r="3.400"/><circle cx="92" cy="28" r="4"/><circle cx="114" cy="10" r="3"/><circle cx="114" cy="48" r="3"/><circle cx="66" cy="48" r="3.400"/><circle cx="34" cy="46" r="3.400"/><circle cx="24" cy="26" r="2.600"/></g>');
    for (const [at, x, size] of [[5200, phone ? 0.240 : 0.200, 0.260], [6500, phone ? 0.760 : 0.800, 0.340], [7700, phone ? 0.260 : 0.280, 0.220]] as const) {
      const one = p.prop(fish, x * w, h * size, h * size * 0.500, line + h * 0.160);
      const high = h * (0.340 + size * 0.300);
      track(one, [[at, { x: h * 0.180, y: h * 0.240, r: 50, o: 0 }], [at + 150, { o: 1 }, OUT], [at + 750, { x: 0, y: -high, r: 0 }, IN], [at + 1400, { x: -h * 0.180, y: h * 0.240, r: -55, o: 1 }], [at + 1500, { o: 0 }]]);
      p.say('coin', at + 100);
    }
    const coat = catCoat(MOWZER);
    const oar = '<g transform="rotate(38 26 42)"><path d="M26 4 V66" stroke="#5c3410" stroke-width="4" stroke-linecap="round"/><path d="M26 4 V66" stroke="#d8a060" stroke-width="2" stroke-linecap="round"/><path d="M22 64 C20 76 22 84 26 86 C30 84 32 76 30 64 Z" fill="#e8503c" stroke="#5c1c10" stroke-width="1.800"/></g>';
    const sitter = catSitSvg(MOWZER, 'happy', 'up', { front: 'none', tail: false }).replace(/<\/svg>$/, `${catHold(coat, oar, [[-1, [36, 30]], [1, [22, 47]]])}</svg>`).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const boat = svg('0 0 220 120', `<g transform="translate(76 4) scale(1.340)">${sitter}</g><path d="M4 66 C20 82 30 84 40 84 H180 C190 84 200 82 216 66 C214 96 196 112 176 114 H44 C24 112 6 96 4 66 Z" fill="#c8743c" stroke="#4c2408" stroke-width="3" stroke-linejoin="round"/><path d="M14 90 C60 98 160 98 206 90" fill="none" stroke="#ffe0a8" stroke-width="3"/><path d="M60 100 l8 -6 l8 6 M96 102 l8 -6 l8 6 M132 100 l8 -6 l8 6" fill="none" stroke="#ffe0a8" stroke-width="2.600"/>`).replace('<svg ', '<svg overflow="visible" ');
    const wide = Math.min(h * 0.560, w * 0.720);
    const tall = wide * 0.545;
    const water = line + h * 0.110;
    for (const way of [-1, 1] as const) {
      const one = p.prop(boat, mid, wide, tall, way > 0 ? water : water + tall * 0.920);
      one.style.zIndex = way > 0 ? '4' : '3';
      if (way < 0) one.firstElementChild!.setAttribute('style', 'transform:scaleY(-1);opacity:0.300');
      const rise = h * 0.080;
      // Each stroke gives a push, and between two pushes it glides.
      track(one, [[0, { x: -w * 0.900, y: 0, r: 0 }, OUT], ...range(4, (stroke): Key[] => [[900 + stroke * 1000, { x: -w * (0.560 - stroke * 0.187), r: way * -2 }, OUT], [1300 + stroke * 1000, { r: way * 2 }, SOFT]]).flat(), [leaves + 100, { x: 0, y: 0 }, SOFT], ...range(5, (stroke): Key => [leaves + 1200 + stroke * 1050, { y: -rise * ((stroke + 1) / 5) + (stroke % 2 ? h * 0.008 : -h * 0.008), x: stroke % 2 ? h * 0.020 : -h * 0.020, r: stroke % 2 ? 2.500 : -2.500, o: 1 }, SOFT])]);
      if (way < 0) one.animate([{ opacity: 1 }, { opacity: 0.300 }], { delay: leaves, duration: 1600, fill: 'both' });
    }
    // Rings on the water, and later rings on nothing.
    for (const one of range(8, (each) => each)) {
      const at = 1000 + one * 1050;
      const ring = p.prop('<svg viewBox="0 0 100 24" aria-hidden="true"><ellipse cx="50" cy="12" rx="47" ry="10" fill="none" stroke="#c4e4ff" stroke-width="2.400" stroke-dasharray="7 5"/></svg>', one < 4 ? mid - w * (0.560 - one * 0.187) + wide * 0.200 : mid + wide * 0.200, h * 0.240, h * 0.058, water + h * 0.020 - (one < 4 ? 0 : h * 0.016 * (one - 3)));
      ring.style.zIndex = '3';
      ring.style.transformOrigin = '50% 50%';
      track(ring, [[at, { s: 0.100, o: 0 }], [at + 40, { o: 1 }, OUT], [at + 1100, { s: 1.600, o: 0 }]]);
      p.say('oar', at);
    }
    p.say('pluck', 300, 2300, leaves + 200, leaves + 2200);
    p.say('theremin', leaves + 400);
    p.voice('purr', 8200);
  }],
  show: { shapes: ['star', 'fish', 'drop'], colors: ['#fffbe0', '#a8d8ff', '#e8503c', '#c8743c'] },
};
export default day;
