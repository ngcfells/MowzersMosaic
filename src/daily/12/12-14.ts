/** Monkey Day: monkeys swing from line to line, take tiles, try them as hats and throw them back at each other; one sees nothing, one hears nothing, one says nothing, and the fourth cannot stop laughing. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#3c2420';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
type Fur = readonly [string, string];
const FURS: Fur[] = [['#a4643c', '#f4c89c'], ['#6c5448', '#ecc4a4'], ['#d0904c', '#fce0b4'], ['#8c6c5c', '#f4d4b8']];
const LIMB = (d: string, hue: string, thick = 9) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="${thick + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${hue}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A monkey's face about 0 0, some 60 wide with its ears. */
const FACE = ([fur, skin]: Fur, look: 'open' | 'laugh' | 'calm') => `<circle cx="-24" cy="-2" r="10" fill="${fur}" ${S}/><circle cx="24" cy="-2" r="10" fill="${fur}" ${S}/><circle cx="-24" cy="-2" r="4.500" fill="${skin}"/><circle cx="24" cy="-2" r="4.500" fill="${skin}"/><path d="M-23 0 C-24 -28 24 -28 23 0 C23 26 -23 26 -23 0 Z" fill="${fur}" ${S}/><path d="M0 -10 C6 -18 20 -14 17 -2 C24 6 16 20 0 20 C-16 20 -24 6 -17 -2 C-20 -14 -6 -18 0 -10 Z" fill="${skin}"/>${look === 'laugh' ? `<path d="M-13 -3 q4 -6 8 0 M5 -3 q4 -6 8 0" fill="none" ${S}/><path d="M-11 5 H11 C10 17 -10 17 -11 5 Z" fill="#a43444" ${S}/>` : `<circle cx="-8" cy="-3" r="3.200" fill="${L}"/><circle cx="8" cy="-3" r="3.200" fill="${L}"/>${look === 'open' ? `<path d="M-9 8 C-4 15 4 15 9 8" fill="none" ${S}/>` : `<path d="M-6 11 H6" ${S}/>`}`}<path d="M-3 3 h1 M2 3 h1" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/>`;
/** One that hangs by its left hand; the hand is at 60 8 in a box of 120 x 170. */
const HANG = (fur: Fur) => `<path d="M62 122 C84 132 100 116 92 98 C88 90 78 96 84 102" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M62 122 C84 132 100 116 92 98 C88 90 78 96 84 102" fill="none" stroke="${fur[0]}" stroke-width="5.500" stroke-linecap="round"/>${LIMB('M50 124 C42 136 48 146 38 156', fur[0])}${LIMB('M66 126 C72 138 66 150 76 158', fur[0])}${LIMB('M50 88 C40 60 48 30 60 12', fur[0])}<path d="M40 100 C40 78 78 78 78 100 C80 128 72 134 58 134 C46 134 38 128 40 100 Z" fill="${fur[0]}" ${S}/><path d="M48 106 C48 92 70 92 70 106 C70 124 64 128 58 128 C52 128 48 124 48 106 Z" fill="${fur[1]}"/><g transform="translate(62 72)">${FACE(fur, 'open')}</g>${LIMB('M74 96 C92 100 100 88 104 76', fur[0])}<circle cx="60" cy="10" r="7" fill="${fur[1]}" ${S}/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [lines, swings, throws, last] = [80, 500, 3000, 4500];
    // Ropes where the lines of the board were. It was always going to be used for this.
    const ropes = 3;
    const ms = Math.min(height / 2.600, width * 0.420);
    const ropeY = (one: number) => top + height * (0.040 + one * 0.310);
    for (const one of range(ropes, (index) => index)) { const rope = b.prop(`<svg viewBox="0 0 200 20" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 4 Q100 18 200 4" fill="none" stroke="${L}" stroke-width="8" vector-effect="non-scaling-stroke"/><path d="M0 4 Q100 18 200 4" fill="none" stroke="#a4c45c" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, ropeY(one), b.view.width * 1.020, ms * 0.100); rope.style.zIndex = '5'; track(rope, [[lines + one * 100, { o: 0, sy: 0 }], [lines + 1 + one * 100, { o: 1 }, OUT], [lines + 250 + one * 100, { sy: 1.400 }, SOFT], [lines + 400 + one * 100, { sy: 1 }], [last + 300, { o: 1 }], [last + 700, { o: 0 }]]); }
    const each = 420;
    const mw = ms * 0.720;
    const paths = range(ropes, (one) => { const way = one % 2 ? -1 : 1; const spots = 5; return { way, y: ropeY(one), at: swings + one * 230, spot: (hop: number) => (way > 0 ? left + width * ((hop + 0.200) / (spots - 0.600)) : left + width * (1 - (hop + 0.200) / (spots - 0.600))), spots }; });
    for (const [one, { way, y, at, spot, spots }] of paths.entries()) {
      const monkey = b.prop(svg('0 0 120 170', HANG(FURS[one]!)), b.mid.x, y + ms * 0.440, mw, ms);
      monkey.style.zIndex = '7';
      monkey.style.transformOrigin = '50% 6%';
      monkey.style.scale = `${way} 1`;
      const keys: Key[] = [[at - 300, { x: way * -b.view.width - b.mid.x * 0, y: -ms * 0.200, r: way * 40 }, 'linear']];
      for (const hop of range(spots, (index) => index)) { const time = at + hop * each; keys.push([time, { x: spot(hop) - b.mid.x, y: 0, r: 38 }, SOFT], [time + each * 0.620, { r: -40 }, OUT]); if (hop < spots - 1) keys.push([time + each * 0.810, { x: (spot(hop) + spot(hop + 1)) / 2 - b.mid.x, y: -ms * 0.090, r: 0 }, IN]); }
      const rest = at + (spots - 1) * each + each * 0.620;
      for (const beat of range(Math.floor((last - rest) / 260), (index) => index)) keys.push([rest + 260 + beat * 260, { r: beat % 2 ? -26 : 26 }, SOFT]);
      keys.push([last + one * 120, { x: spot(spots - 1) - b.mid.x, y: 0 }, IN], [last + 550 + one * 120, { x: way * b.view.width, y: -ms * 0.500, r: -50 }]);
      track(monkey, keys);
      b.say('swish', ...range(3, (hop) => at + hop * each * 1.600));
    }
    // Everything within reach is taken along, worn for a moment, and thrown.
    for (const tile of b.tiles) {
      const own = b.random();
      const one = Math.min(ropes - 1, Math.max(0, Math.floor(((tile.y - top) / height) * ropes)));
      const { way, at, spot, spots, y } = paths[one]!;
      const part = way > 0 ? (tile.x - left) / width : 1 - (tile.x - left) / width;
      const taken = at + Math.min(spots - 1, part * (spots - 1)) * each + 120 + own * 160;
      const stack = { x: spot(spots - 1) + way * mw * 0.120 + (own - 0.500) * mw * 0.900 - tile.x, y: y + ms * (0.200 - ((own * 7) % 1) * 0.340) - tile.y };
      const wears = Math.min(at + (spots - 1) * each + 200, throws - 200) + own * 150;
      const other = paths[(one + 1 + Math.floor(own * 2)) % ropes]!;
      const goal = { x: other.spot(spots - 1) - tile.x + (own - 0.500) * mw * 0.500, y: other.y + ms * 0.420 - tile.y };
      const thrown = throws + own * 1200;
      const off = goal.x + tile.x < b.mid.x ? 1 : -1;
      track(tile.el, [[taken, { x: 0, y: 0, r: 0, s: 1 }, OUT], [taken + 160, { y: -b.size * 0.500, r: way * 30 }, SOFT], [Math.max(taken + 420, wears), { x: stack.x, y: stack.y, r: (own - 0.500) * 50, s: 0.800 }], [Math.max(taken + 440, thrown), { x: stack.x, y: stack.y }, 'linear'], [Math.max(taken + 440, thrown) + 230, { x: (stack.x + goal.x) / 2, y: Math.min(stack.y, goal.y) - ms * 0.200, r: 260 }, 'linear'], [Math.max(taken + 440, thrown) + 460, { x: goal.x, y: goal.y, r: 520 }, OUT], [Math.max(taken + 440, thrown) + 620, { x: goal.x + off * mw * 0.350, y: goal.y - ms * 0.180, r: 600 }, IN], [Math.max(taken + 440, thrown) + 1000, { x: goal.x + off * mw * 0.800, y: b.view.height - tile.y + b.size, r: 760 }]]);
      tile.el.style.zIndex = '8';
    }
    b.voice('chitter', swings + 300, 0.800, 0.450);
    b.voice('chitter', throws, 0.700, 0.500);
    b.say('pop', throws + 460, throws + 800, throws + 1150);
    b.say('twang', last + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#7cc4a4, #dcf0bc 78%)');
    const [starts, step, snorts, laughs, spreads] = [500, 850, 3200, 4000, 6200];
    for (const one of range(phone ? 5 : 9, (index) => index)) { const size = h * (0.500 + (one % 3) * 0.120); const leaf = p.prop(svg('0 0 100 140', '<path d="M50 138 C48 96 48 60 50 6 M50 40 C30 30 14 34 4 50 C24 56 40 54 50 48 M50 40 C70 30 86 34 96 50 C76 56 60 54 50 48 M50 74 C28 62 12 70 2 88 C24 92 40 90 50 82 M50 74 C72 62 88 70 98 88 C76 92 60 90 50 82" fill="#5cac74" stroke="#3c8454" stroke-width="3" stroke-linejoin="round"/>'), (w * (one + 0.500)) / (phone ? 5 : 9), size * 0.714, size, p.floor - h * 0.060); leaf.style.zIndex = '1'; track(leaf, range(6, (beat): Key => [beat * 1900, { r: ((beat + one) % 2 ? 2 : -2) }, SOFT])); }
    const bough = p.floor - h * 0.130;
    const wood = p.prop(`<svg viewBox="0 0 600 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M-10 14 C120 4 240 22 360 12 C460 4 540 18 610 10 V46 C500 56 420 40 300 50 C180 58 90 42 -10 52 Z" fill="#a47448" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M40 28 C120 20 180 36 260 28 M340 30 C420 22 480 36 560 26" fill="none" stroke="#7c5434" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.020, h * 0.110, bough + h * 0.095);
    wood.style.zIndex = '3';
    const size = phone ? Math.min(w * 0.420, h * 0.330) : h * 0.480;
    const gap = phone ? w * 0.235 : size * 0.780;
    // The old three, very sure of it, and one more who was asked to be the fourth and had promised.
    const ARMS: Record<string, readonly [string, string]> = {
      see: ['M36 92 C22 84 28 60 49 51', 'M84 92 C98 84 92 60 71 51'],
      hear: ['M36 92 C16 84 18 64 36 53', 'M84 92 C104 84 102 64 84 53'],
      say: ['M36 92 C22 92 34 74 54 66', 'M84 92 C98 92 86 74 66 66'],
      down: ['M36 92 C26 102 30 112 40 116', 'M84 92 C94 102 90 112 80 116'],
      belly: ['M36 92 C22 100 34 112 52 108', 'M84 92 C98 100 86 112 68 108'],
      up: ['M36 92 C20 84 14 66 12 50', 'M84 92 C100 84 106 66 108 50'],
    };
    const SIT = (fur: Fur, arms: string, look: 'open' | 'laugh' | 'calm') => { const [a, c] = ARMS[arms]!; const paws = [a, c].map((d) => { const nums = d.split(' ').slice(-2).map(Number); return `<circle cx="${nums[0]}" cy="${nums[1]}" r="7.500" fill="${fur[1]}" ${S}/>`; }).join(''); return `<path d="M78 128 C104 134 112 112 100 104 C92 100 90 110 97 111" fill="none" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M78 128 C104 134 112 112 100 104 C92 100 90 110 97 111" fill="none" stroke="${fur[0]}" stroke-width="6" stroke-linecap="round"/><path d="M36 100 C36 74 84 74 84 100 C88 130 78 138 60 138 C42 138 32 130 36 100 Z" fill="${fur[0]}" ${S}/><path d="M46 106 C46 90 74 90 74 106 C74 126 68 132 60 132 C52 132 46 126 46 106 Z" fill="${fur[1]}"/>${LIMB('M44 130 C26 124 22 138 34 141', fur[0], 11)}${LIMB('M76 130 C94 124 98 138 86 141', fur[0], 11)}<g transform="translate(60 54)">${FACE(fur, look)}</g>${LIMB(a, fur[0])}${LIMB(c, fur[0])}${paws}`; };
    const seat = (one: number) => mid + (one - 1.500) * gap;
    const sit = (one: number, arms: string, look: 'open' | 'laugh' | 'calm') => { const el = p.prop(svg('0 0 120 146', SIT(FURS[one]!, arms, look)).replace('<svg ', '<svg overflow="visible" '), seat(one), size * 0.822, size, bough + h * 0.030); el.style.zIndex = String(4 + (one % 2)); return el; };
    const during = (el: HTMLElement, from: number, to: number, moves: Key[]) => track(el, [...(from ? [[from, { o: 0 }], [from + 1, { o: 1 }]] as Key[] : [[0, { o: 1 }]] as Key[]), ...moves, ...(to < 10000 ? [[to, { o: 1 }], [to + 1, { o: 0 }]] as Key[] : [])]);
    for (const [one, arms] of ['see', 'hear', 'say'].entries()) {
      const at = starts + one * step;
      const gives = spreads + one * 380;
      during(sit(one, 'down', 'calm'), 0, at, [[at - 200, { r: 0 }]]);
      const holds = sit(one, arms, 'calm');
      during(holds, at, gives, [[at + 90, { sy: 0.950 }, SOFT], [at + 220, { sy: 1 }], ...range(Math.max(0, Math.floor((gives - snorts - 500) / 110)), (beat): Key => { const part = Math.min(1, (beat * 110) / (gives - snorts - 500)); return [snorts + 400 + beat * 110, { x: (beat % 2 ? 1 : -1) * size * 0.012 * part * 2 }]; })]);
      during(sit(one, one === 1 ? 'up' : 'belly', 'laugh'), gives, 10000, [[gives + 100, { sy: 1.080 }, SOFT], ...range(Math.floor((9800 - gives) / 170), (beat): Key => [gives + 200 + beat * 170, { sy: beat % 2 ? 1 : 0.940, r: Math.sin(beat * 0.900 + one) * 6 }, SOFT])]);
    }
    during(sit(3, 'down', 'calm'), 0, snorts, [[2600, { r: 0 }, SOFT], [2900, { r: -5 }]]);
    during(sit(3, 'say', 'open'), snorts, laughs, range(7, (beat): Key => [snorts + 60 + beat * 110, { x: (beat % 2 ? 1 : -1) * size * 0.014, sy: 1 + beat * 0.008 }]));
    during(sit(3, 'belly', 'laugh'), laughs, 10000, [[laughs + 100, { sy: 1.100 }, SOFT], ...range(33, (beat): Key => [laughs + 220 + beat * 160, { sy: beat % 2 ? 1 : 0.920, r: Math.sin(beat * 0.600) * 11 }, SOFT])]);
    for (const one of range(9, (index) => index)) { const side = one % 2 ? 1 : -1; const tear = p.prop('<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M10 2 C17 13 18 18 17 22 C14 30 6 30 3 22 C2 18 3 13 10 2 Z" fill="#8cd4f8" stroke="#3c2420" stroke-width="2"/></svg>', seat(3) + side * size * 0.110, h * 0.022, h * 0.034, bough - size * 0.600); tear.style.zIndex = '7'; const at = laughs + 300 + one * 560; track(tear, [[at, { o: 0 }], [at + 1, { o: 1 }, OUT], [at + 220, { x: side * size * 0.180, y: -h * 0.050 }, IN], [at + 650, { x: side * size * 0.300, y: h * 0.220, r: side * 40 }], [at + 651, { o: 0 }]]); }
    p.say('tok', starts, starts + step, starts + step * 2);
    p.say('squeak', snorts, snorts + 350);
    p.voice('chitter', laughs, 0.700, 0.600);
    p.voice('chitter', laughs + 1100, 0.800, 0.600);
    p.voice('snicker', spreads, 1.100, 0.500);
    p.voice('chitter', spreads + 500, 0.750, 0.600);
    p.voice('snicker', spreads + 1300, 1.300, 0.500);
    p.say('drum-slap', spreads + 760);
  }],
  show: { shapes: ['leaf', 'star', 'dot'], colors: ['#fcd43c', '#5cac74', '#d0904c', '#fce0b4'] },
};
export default day;
