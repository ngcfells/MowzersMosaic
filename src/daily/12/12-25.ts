/** Fleas Navipaws: a bow is pulled on the board, and the paper is so good that the tiles inside are forgotten; then the cats in their Santa hats, with the fleas that go from one to the next (seasons/winter-2026/fleas.ts). */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { FLEAS_MS, drawFleas } from '../../seasons/winter-2026/fleas';
import { catCoat } from '../../ui/pets';

const L = '#4c1c24';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const [wraps, tugs, bursts, plays, sighs] = [60, 1000, 1500, 2100, 4200];
    const lid = b.prop(`<div style="position:absolute;inset:0;border-radius:8px;border:3px solid ${L};box-sizing:border-box;background:repeating-linear-gradient(45deg, #d3303c 0 22px, #fff4e4 22px 32px, #3c8c5c 32px 42px, #fff4e4 42px 52px)"></div>`, b.mid.x, b.mid.y, width * 1.040, height * 1.030);
    lid.style.zIndex = '5';
    track(lid, [[wraps, { o: 0, s: 1.060 }], [wraps + 260, { o: 1, s: 1 }], [tugs, { s: 1 }, SOFT], [tugs + 400, { s: 0.985 }], [bursts, { s: 1.030, o: 1 }], [bursts + 1, { o: 0 }]]);
    const bs = Math.min(width * 0.700, height * 0.500);
    const bow = b.prop(svg('0 0 160 100', `<path d="M80 50 L46 96 L62 92 L68 99 L84 54 Z M80 50 L114 96 L98 92 L92 99 L76 54 Z" fill="#dca42c" ${S}/><path d="M78 46 C50 4 8 4 8 34 C8 66 52 70 78 46 Z M82 46 C110 4 152 4 152 34 C152 66 108 70 82 46 Z" fill="#fcc43c" ${S}/><path d="M66 34 C72 28 88 28 94 34 V58 C88 64 72 64 66 58 Z" fill="#fcd46c" ${S}/>`), b.mid.x, b.mid.y, bs, bs * 0.625);
    bow.style.zIndex = '6';
    track(bow, [[wraps + 200, { s: 0, o: 1 }, OUT], [wraps + 430, { s: 1.120 }, SOFT], [wraps + 560, { s: 1 }], [tugs, { x: 0, s: 1, r: 0 }, SOFT], [tugs + 300, { x: width * 0.060, sx: 1.200, r: 6 }, IN], [bursts, { x: width * 0.120, sx: 1.350 }, IN], [bursts + 420, { x: b.view.width * 0.900, y: -height * 0.150, sx: 0.700, r: 60 }]]);
    // Torn, and flung, and at once the most interesting thing that has ever been in the house.
    const floor = Math.min(b.view.height - 4, bottom + height * 0.020);
    for (const one of range(26, (index) => index)) {
      const size = width * (0.150 + (one % 4) * 0.050);
      const from = { x: left + width * ((one * 0.755) % 1), y: top + height * ((one * 0.570) % 1) };
      const scrap = b.prop(svg('0 0 60 60', `<path d="${['M4 12 L22 4 L34 12 L56 8 L50 30 L57 50 L36 46 L20 56 L14 40 L3 34 Z', 'M8 6 L30 12 L52 4 L48 24 L56 40 L38 54 L26 46 L8 52 L12 32 Z'][one % 2]!}" fill="${['#d3303c', '#fff4e4', '#3c8c5c'][one % 3]!}" ${S}/><path d="M18 20 L40 24 M20 36 L42 36" stroke="${one % 3 === 1 ? '#d3303c' : '#fff4e4'}" stroke-width="5"/>`), from.x, from.y, size);
      scrap.style.zIndex = one % 2 ? '8' : '11';
      const heap = { x: left + width * (0.050 + 0.900 * ((one * 0.618) % 1)) - from.x, y: floor - size * 0.400 - (one % 5) * height * 0.035 - from.y };
      track(scrap, [[bursts, { o: 0, s: 1.500 }], [bursts + 1, { o: 1 }, OUT], [bursts + 260, { x: (from.x - b.mid.x) * 0.700, y: (from.y - b.mid.y) * 0.500 - height * 0.180, r: (one % 2 ? 1 : -1) * 90, s: 1.200 }, IN], [bursts + 700 + (one % 5) * 60, { x: heap.x, y: heap.y, r: (one % 2 ? 1 : -1) * 200, s: 1 }], ...range(7, (hop): Key => [plays + 400 + hop * 280 + (one % 3) * 40, { x: heap.x + (hop % 2 ? 1 : -1) * width * 0.030, y: heap.y - ((hop + one) % 3 ? 0 : height * 0.070), r: (one % 2 ? 1 : -1) * 200 + hop * 14 }, SOFT]), [4950, { o: 1 }], [5400, { o: 0, y: heap.y + height * 0.200 }]]);
    }
    const hs = width * 0.300;
    for (const one of range(3, (index) => index)) {
      const cat = b.prop(headSvg([0, 5, 2][one]!, 'happy'), left + width * (0.200 + one * 0.300), floor - hs * 0.500, hs, hs * 0.867);
      cat.style.zIndex = '10';
      const at = plays + one * 220;
      track(cat, [[at, { o: 0, y: hs * 0.900 }], [at + 1, { o: 1 }, OUT], ...range(4, (hop): Key[] => [[at + 220 + hop * 520, { y: -hs * 0.450, r: (hop + one) % 2 ? 14 : -14, x: 0 }, IN], [at + 460 + hop * 520, { y: hs * 0.250, r: 0, x: ((hop + one) % 2 ? 1 : -1) * hs * 0.200 }, OUT]]).flat(), [4900, { y: hs * 0.250 }, IN], [5350, { y: b.view.height * 0.500 }]]);
    }
    const coat = catCoat(0);
    const arm = b.prop(svg('0 0 120 60', `<path d="M400 74 C260 40 150 52 46 30" fill="none" stroke="${coat.line}" stroke-width="34"/><path d="M400 74 C260 40 150 52 46 30" fill="none" stroke="${coat.fur}" stroke-width="28"/><path d="M400 74 C260 40 150 52 46 30" fill="none" stroke="${coat.mark}" stroke-width="28" stroke-dasharray="7 24"/><path d="M50 10 C38 0 26 4 26 12 C14 8 6 16 12 24 C2 28 4 40 16 41 C18 52 36 56 46 48 C60 46 64 20 50 10 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/><path d="M27 13 L36 20 M13 25 L26 28 M17 41 L28 37" stroke="${coat.line}" stroke-width="2.800" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x + bs * 0.560, b.mid.y, bs * 0.620, bs * 0.310);
    arm.style.zIndex = '7';
    track(arm, [[tugs - 500, { o: 1, x: b.view.width }, OUT], [tugs - 80, { x: 0 }], [tugs, { x: 0 }, SOFT], [tugs + 300, { x: width * 0.080 }, IN], [bursts, { x: width * 0.160 }, IN], [bursts + 420, { x: b.view.width }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      // A present, after all. They wait a little. Then they go and see what is on in the kitchen.
      const go = sighs + (tile.row / b.rows) * 450 + own * 150;
      const way = tile.dx < 0 ? -1 : 1;
      track(tile.el, [[bursts, { s: 1, y: 0 }, OUT], [bursts + 140, { s: 1.060 }, SOFT], [bursts + 320, { s: 1 }], [3000 + own * 300, { y: 0, sy: 1, r: 0 }, SOFT], [3400 + own * 300, { y: b.size * 0.120, sy: 0.860, r: way * 5 }], [go, { x: 0, y: b.size * 0.120, r: way * 5 }, IN], [go + 700, { x: way * (b.view.width * 0.600 + width * 0.300), y: b.size * 0.300, r: way * 14 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('stamp', wraps + 250);
    b.say('swish', tugs, tugs + 250);
    b.say('snare', bursts);
    b.say('jingle', bursts + 200);
    b.say('scuttle', plays + 200, plays + 900, plays + 1600);
    b.voice('trill1', plays + 300, 1, 0.450);
    b.voice('snicker', plays + 1200, 1.200, 0.400);
    b.say('servo', sighs - 700);
  }],
  win: [FLEAS_MS, (p) => {
    p.sky('linear-gradient(#0f2a3f, #1f4a4a 58%, #7a2a2f)');
    const snow = p.prop('<div style="position:absolute;inset:0;border-radius:50% 50% 0 0 / 100% 100% 0 0;background:#f4f8ff"></div>', p.width / 2, p.width * 1.300, p.room * 0.070);
    snow.style.zIndex = '0';
    p.cues.push(...drawFleas(p.scene, { width: p.width, height: p.floor }, p.floor, p.random));
  }],
  show: { shapes: ['flake', 'star', 'paw'], colors: ['#d3202c', '#fff', '#3c8c5c', '#fcc43c'] },
};
export default day;
