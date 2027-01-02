/** Chocolate Covered Anything Day: a curtain of chocolate falls over the belt, and the tiles come out as mysteries; a cat dips a pretzel, a pickle and a boot, and the judges want the boot again. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c2018';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const LUMPS = [
  'M10 48 C4 34 14 14 30 14 C46 14 56 34 50 48 Z',
  'M6 48 C4 38 12 34 16 34 C14 18 24 8 32 14 C44 10 48 26 44 34 C54 34 58 42 54 48 Z',
  'M8 48 V22 C8 14 20 14 20 22 V28 H40 V22 C40 14 52 14 52 22 V48 Z',
  'M6 48 L24 14 C28 8 34 8 37 14 L54 48 Z',
];

const CUPS = ['#fc9cb4', '#fcd46c', '#9cd4dc'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [pours, moves, stops] = [150, 900, 4300];
    // The board goes by under it, and comes out all one colour. Something in there was a seven.
    const far = width * 1.300;
    const belt = b.prop(`<div style="position:absolute;inset:0;border-radius:12px;background:repeating-linear-gradient(90deg, #94a0ac 0 18px, #7c8894 18px 36px);border:4px solid ${L};box-sizing:border-box"></div>`, b.mid.x, b.mid.y, b.view.width * 1.200, height * 1.040, true);
    belt.style.zIndex = '1';
    track(belt, [[0, { o: 0 }], [350, { o: 1 }], [moves, { x: 0 }, 'linear'], [stops, { x: 36 * 2 }], [5050, { o: 1 }], [5500, { o: 0 }]]);
    const gate = b.mid.x;
    const curtain = b.prop(`<svg viewBox="0 0 100 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M8 0 C14 60 4 120 10 200 H92 C98 120 86 60 92 0 Z" fill="#7c4424" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M28 0 C32 70 24 130 30 200 M66 0 C62 70 72 130 66 200" fill="none" stroke="#a8683c" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>`, gate, b.mid.y, width * 0.160, height * 1.120);
    curtain.style.zIndex = '7';
    curtain.style.transformOrigin = '50% 0';
    track(curtain, [[pours + 200, { sy: 0, o: 1 }, IN], [moves - 100, { sy: 1 }], ...range(14, (one): Key => [moves + 100 + one * 240, { sx: one % 2 ? 1.080 : 0.940 }, SOFT]), [stops + 200, { o: 1, y: 0 }, IN], [stops + 560, { y: height * 1.200 }], [stops + 561, { o: 0 }]]);
    const pipe = b.prop(svg('0 0 120 50', `<path d="M4 6 H116 V28 H100 L94 46 H26 L20 28 H4 Z" fill="#c4ccd4" ${S}/><path d="M12 14 H108" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`), gate, b.box.top - height * 0.050, width * 0.300, width * 0.125);
    pipe.style.zIndex = '8';
    track(pipe, [[0, { y: -b.view.height * 0.500, o: 1 }, OUT], [pours + 200, { y: 0 }], [stops + 400, { y: 0 }, IN], [stops + 900, { y: -b.view.height * 0.600 }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      // First back to the left edge to queue; then all along to the right, under it, and out.
      const speed = (far * 1.250) / (stops - moves);
      const reach = moves + (gate - (tile.x - width * 0.620)) / speed;
      const lump = cover(tile, 'inset:0', svg('0 0 60 60', `<path d="${LUMPS[Math.floor(own * 4)]!}" fill="#6c3a20" ${S}/><path d="M18 30 C22 22 28 19 34 19" fill="none" stroke="#b87c50" stroke-width="5" stroke-linecap="round"/><path d="M16 38 L24 24 L30 38 L37 24 L44 38" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 40 L10 58 H50 L56 40 L49 45 L43 40 L36 45 L30 40 L24 45 L17 40 L11 45 Z" fill="${CUPS[tile.row % 3]!}" ${S}/>`));
      track(lump, [[reach, { o: 0, sy: 1.200 }], [reach + 50, { o: 1 }, OUT], [reach + 260, { sy: 0.900 }, SOFT], [reach + 420, { sy: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: reach, duration: 60, fill: 'forwards' });
      const end = stops + 1000;
      track(tile.el, [[pours, { x: 0 }, SOFT], [moves, { x: -width * 0.620 }, 'linear'], [end, { x: -width * 0.620 + speed * (end - moves), y: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('clank', pours);
    b.say('hum', moves);
    b.say('splash', moves - 200);
    b.say('bubble', moves + 600, moves + 1400, moves + 2200);
    b.say('rattle', moves + 1000, moves + 2400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fcd4bc, #fce8d4 72%, #c49070 72.200%, #b07c5c)');
    const ground = p.floor - h * 0.040;
    const dips = [600, 3000, 5400];
    const again = 8200;
    // Cook on the left with a pot; three judges behind a table, who have not been told anything.
    const cs = h * (phone ? 0.360 : 0.440);
    const cx = phone ? w * 0.220 : mid - h * 0.560;
    const potX = phone ? w * 0.440 : mid - h * 0.260;
    const potH = h * 0.180;
    const pot = p.prop(svg('0 0 100 70', `<path d="M8 14 H92 V58 C92 68 84 68 78 68 H22 C16 68 8 68 8 58 Z" fill="#5c84a4" ${S}/><path d="M4 8 H96 V18 H4 Z" fill="#7ca4c4" ${S}/><ellipse cx="50" cy="10" rx="42" ry="6" fill="#6c3a20" ${S}/><path d="M22 14 C22 34 30 34 30 14 M64 14 C64 28 72 28 72 14" fill="#6c3a20" ${S}/>`), potX, potH * 1.430, potH, ground);
    pot.style.zIndex = '6';
    const HAT = `<path d="M13 13 C6 4 16 -4 22 1 C26 -6 36 -3 36 3 C44 4 42 12 37 14 L36 17 H14 Z" fill="#fff" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`;
    const cook = (mood: 'calm' | 'happy', paw: [number, number]) => { const el = p.prop(catSitSvg(MOWZER, mood, 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${HAT}${catHold(catCoat(MOWZER), '', [[1, paw]] as never)}</svg>`), cx, cs * 0.780, cs, ground); el.style.zIndex = '5'; return el; };
    const [stands, dunks] = [cook('happy', [48, 24]), cook('calm', [50, 38])];
    const swaps = dips.flatMap((at) => [[at + 250, at + 900]] as const);
    track(stands, [[0, { o: 1 }], ...swaps.flatMap(([from, to]): Key[] => [[from, { o: 1 }], [from + 1, { o: 0 }], [to, { o: 0 }], [to + 1, { o: 1 }]]), ...range(6, (one): Key => [again + one * 230, { r: one % 2 ? 4 : -4 }, SOFT])]);
    track(dunks, [[0, { o: 0 }], ...swaps.flatMap(([from, to]): Key[] => [[from, { o: 0 }], [from + 1, { o: 1 }], [to, { o: 1 }], [to + 1, { o: 0 }]])]);
    const THINGS: readonly (readonly [string, string])[] = [
      [`<path d="M50 78 C20 76 6 50 16 30 C24 14 42 20 50 44 L62 74 M50 78 C80 76 94 50 84 30 C76 14 58 20 50 44 L38 74" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round"/><path d="M50 78 C20 76 6 50 16 30 C24 14 42 20 50 44 L62 74 M50 78 C80 76 94 50 84 30 C76 14 58 20 50 44 L38 74" fill="none" stroke="HUE" stroke-width="11" stroke-linecap="round"/>`, '#d8904c'],
      [`<path d="M14 66 C4 50 26 20 60 18 C86 16 98 32 86 46 C70 66 28 84 14 66 Z" fill="HUE" ${S}/><path d="M28 60 l3 -3 M40 48 l3 3 M54 40 l3 -3 M68 32 l3 3 M50 58 l3 -2 M70 46 l3 2" stroke="${L}" stroke-width="3.500" stroke-linecap="round"/>`, '#7cac44'],
      [`<path d="M28 8 H60 V48 C74 50 92 54 92 72 V82 H28 Z" fill="HUE" ${S}/><path d="M24 82 H94 V92 H24 Z" fill="#4c3830" ${S}/><path d="M46 20 H62 M46 32 H62 M46 44 H62" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M26 8 H62 V16 H26 Z" fill="HUE" ${S}/>`, '#d4a03c'],
    ];
    const ts = h * (phone ? 0.120 : 0.150);
    const start = { x: cx + ((48 - 25) / 50) * cs * 0.780, y: ground - cs * (40 / 64) + ts * 0.500 };
    const tableX = phone ? w * 0.760 : mid + h * 0.440;
    const tw = phone ? w * 0.480 : h * 0.940;
    const tableY = ground - h * 0.170;
    for (const [one, [shape, hue]] of THINGS.entries()) {
      const at = dips[one]!;
      const el = p.prop(`${svg('0 0 100 100', shape.replaceAll('HUE', hue)).replace('<svg ', '<svg style="position:absolute;inset:0;display:block;width:100%;height:100%" ')}<div class="d1216-c" style="position:absolute;inset:0">${svg('0 0 100 100', `${shape.replaceAll('HUE', '#6c3a20')}<path d="M${[24, 24, 36][one]!} ${[34, 58, 66][one]!} l8 -13 l8 13 l8 -13 l8 13 l8 -13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`, start.x, ts, ts, start.y);
      el.style.zIndex = '5';
      track(el.querySelector('.d1216-c')!, [[at + 650, { o: 0 }], [at + 651, { o: 1 }]]);
      const over = { x: potX - start.x, y: ground - potH - start.y };
      const plate = { x: tableX - start.x, y: tableY + h * 0.050 - start.y };
      const keys: Key[] = [[at - 200, { o: 0, s: 0.500 }], [at - 150, { o: 1 }, OUT], [at + 50, { s: 1 }], [at + 250, { x: 0, y: 0 }, SOFT], [at + 450, { x: over.x, y: over.y - ts * 0.300 }, IN], [at + 650, { y: over.y + ts * 0.850 }, OUT], [at + 900, { y: over.y - ts * 0.300 }, SOFT], [at + 1150, { x: (over.x + plate.x) / 2, y: plate.y - h * 0.220, r: one === 2 ? 360 : 0 }, IN], [at + 1400, { x: plate.x, y: plate.y }]];
      const bites = one === 2 ? 5 : 1;
      for (const bite of range(bites, (index) => index)) keys.push([at + 1700 + bite * 190, { r: (one === 2 ? 360 : 0) + (bite % 2 ? 6 : -6), s: 1 - (one === 2 ? (bite + 1) * 0.160 : 0.080) }, SOFT]);
      if (one === 2) keys.push([at + 2620, { o: 1 }], [at + 2621, { o: 0 }]);
      else keys.push([at + 2150, { r: 0 }, IN], [at + 2550, { x: plate.x + w * 0.500, y: plate.y - h * 0.300, r: 300 }]);
      track(el, keys);
    }
    const table = p.prop(`<svg viewBox="0 0 200 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M6 6 H194 V60 H6 Z" fill="#fff" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M0 2 H200 V22 C190 34 178 34 167 22 C156 34 144 34 133 22 C122 34 111 34 100 22 C89 34 78 34 67 22 C56 34 44 34 33 22 C22 34 11 34 0 22 Z" fill="#e8747c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, tableX, tw, ground - tableY, ground);
    table.style.zIndex = '4';
    const js = h * (phone ? 0.260 : 0.340);
    const judges = [1, 5, 2];
    for (const [one, paint] of judges.entries()) {
      const x = tableX + (one - 1) * tw * (phone ? 0.330 : 0.310);
      const make = (mood: 'calm' | 'happy' | 'scared') => { const el = p.prop(catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up').replace('<svg ', '<svg overflow="visible" '), x, js * 0.780, js, tableY + js * 0.380); el.style.zIndex = '3'; return el; };
      const [calm, sour, glad] = [make('calm'), make('scared'), make('happy')];
      const lag = one * 70;
      const states: [number, 'calm' | 'sour' | 'glad'][] = [[0, 'calm'], [dips[0]! + 1750 + lag, 'glad'], [dips[0]! + 2300, 'calm'], [dips[1]! + 1750 + lag, 'sour'], [dips[1]! + 2350, 'calm'], [dips[2]! + 1750 + lag, 'glad']];
      for (const [name, el] of [['calm', calm], ['sour', sour], ['glad', glad]] as const) { const keys: Key[] = [[0, { o: name === 'calm' ? 1 : 0 }]]; let on = name === 'calm'; for (const [at, state] of states.slice(1)) { const next = state === name; if (next !== on) { keys.push([at, { o: on ? 1 : 0 }], [at + 1, { o: next ? 1 : 0 }]); on = next; } if (next && state === 'sour') keys.push(...range(5, (step): Key => [at + 40 + step * 80, { x: step % 2 ? 2 : -2 }])); } if (name === 'glad') keys.push(...range(9, (beat): Key => [dips[2]! + 1900 + lag + beat * 280, { y: beat % 2 ? 0 : -h * 0.030 }, beat % 2 ? OUT : IN])); track(el, keys); }
      const sign = p.prop(svg('0 0 60 90', `<path d="M30 50 V88" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M4 4 H56 V54 H4 Z" fill="#fff" ${S}/><g transform="translate(9 9) scale(0.420)">${THINGS[2]![0].replaceAll('HUE', '#6c3a20')}</g>`), x, js * 0.360, js * 0.540, tableY + h * 0.030);
      sign.style.zIndex = '5';
      track(sign, [[again + lag * 2, { y: h * 0.200, o: 0 }], [again + 1 + lag * 2, { o: 1 }, OUT], [again + 260 + lag * 2, { y: 0 }], ...range(6, (beat): Key => [again + 400 + lag * 2 + beat * 220, { r: beat % 2 ? 7 : -7 }, SOFT])]);
    }
    p.say('splash', ...dips.map((at) => at + 600));
    p.say('tok', ...dips.map((at) => at + 1400));
    p.say('chomp', dips[0]! + 1700, dips[1]! + 1700, ...range(5, (one) => dips[2]! + 1700 + one * 190));
    p.voice('meow3', dips[1]! + 1800, 0.800, 0.400);
    p.voice('trill1', dips[0]! + 1850, 1, 0.400);
    p.say('whoosh', dips[0]! + 2300, dips[1]! + 2300);
    p.say('jingle', again + 100);
    p.voice('meow1', again + 300, 1, 0.450);
    p.voice('meow4', again + 650, 1.100, 0.450);
  }],
  show: { shapes: ['drop', 'heart', 'star'], colors: ['#6c3a20', '#fcd4bc', '#e8747c', '#d4a03c'] },
};
export default day;
