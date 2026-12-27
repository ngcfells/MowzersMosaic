/** Coloring Day: crayons fill the squares, go over the edges, and there is nothing left but color; a drawing of a gray street is colored in by a kitten: a blue dog, a green sun, a pink rain. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c3848';
const WAX = ['#f0605c', '#f8a43c', '#f8d84c', '#5cb86c', '#4c9ce0', '#a470d0'];
const CRAYON = (tone: string) => svg('0 0 40 130', `<path d="M14 26 L18 4 H22 L26 26 Z" fill="${tone}" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M8 26 H32 V126 H8 Z" fill="${tone}" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M8 40 H32 M8 112 H32" stroke="${L}" stroke-width="2.600"/><path d="M8 48 C16 54 24 42 32 48 V60 C24 54 16 66 8 60 Z" fill="#fff" opacity="0.700"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [starts, wipes] = [150, 4500];
    // Six crayons, six fields. Each keeps very nearly inside its lines.
    const lanes = 6;
    const each = 640;
    const tall = height / lanes;
    const over = Math.min(b.view.width * 0.060, width * 0.110);
    const wide = width + over * 2;
    for (const lane of range(lanes, (index) => index)) {
      const at = starts + lane * each;
      const y = b.box.top + (lane + 0.500) * tall;
      const zigs = 11;
      const points = range(zigs + 1, (one) => ({ x: (one / zigs) * 200, y: one % 2 ? 4 + ((one * 7) % 5) : 94 - ((one * 5) % 7) }));
      const d = points.map(({ x, y: py }, one) => `${one ? 'L' : 'M'}${x.toFixed(1)} ${py}`).join(' ');
      const back = [...points].reverse().map(({ x, y: py }) => `L${(x * 0.985 + 2).toFixed(1)} ${98 - py}`).join(' ');
      const tone = WAX[lane]!;
      const thick = (wide / zigs) * 0.900;
      const scribble = b.prop(`<svg viewBox="0 0 200 98" preserveAspectRatio="none" aria-hidden="true" style="overflow:visible"><path d="${d} ${back}" pathLength="100" fill="none" stroke="${tone}" stroke-width="${((thick / wide) * 200).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`, b.mid.x, y, wide, tall * 1.100);
      scribble.style.zIndex = '5';
      const ms = each + 260;
      scribble.querySelector('path')!.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 99.900, opacity: 1, offset: 0.001 }, { strokeDashoffset: 0, opacity: 1 }], { delay: at, duration: ms, fill: 'both' });
      track(scribble, [[wipes + lane * 70, { x: 0, o: 1 }, IN], [wipes + 520 + lane * 70, { x: (lane % 2 ? -1 : 1) * (b.view.width * 0.500 + wide * 0.600) }]]);
      const cw = Math.min(56, width * 0.150);
      const crayon = b.prop(CRAYON(tone), b.mid.x - wide / 2 + cw * 0.500, y + cw * 1.350, cw, cw * 3.250);
      crayon.style.zIndex = '7';
      crayon.style.transformOrigin = '50% 3%';
      const steps = [...points.map(({ x, y: py }) => ({ x, y: py })), ...[...points].reverse().map(({ x, y: py }) => ({ x: x * 0.985 + 2, y: 98 - py }))];
      const lengths = steps.map((point, one) => (one ? Math.hypot(point.x - steps[one - 1]!.x, point.y - steps[one - 1]!.y) : 0));
      const all = lengths.reduce((sum, one) => sum + one, 0);
      let gone = 0;
      const moves = steps.map((point, one): Key => { gone += lengths[one]!; return [at + (gone / all) * ms, { x: (point.x / 200) * wide, y: (point.y / 98 - 0.500) * tall * 1.100, r: 26 }]; });
      track(crayon, [[Math.max(0, at - 140), { x: 0, y: -b.view.height * 0.300, r: 26, o: 0 }], [at - 1, { o: 1 }], ...moves, [at + ms + 220, { x: wide * 0.300, y: b.view.height * 0.900, r: 90 }], [at + ms + 221, { o: 0 }]]);
      b.say('swish', at + 100, at + 420);
    }
    for (const tile of b.tiles) { const lane = Math.min(lanes - 1, Math.floor((tile.y - b.box.top) / tall)); const at = starts + lane * each + each + 280; track(tile.el, [[at, { o: 1 }], [at + 120, { o: 0 }]]); }
    b.say('whoosh', wipes, wipes + 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.sky('#fbf8f0');
    const wash = '#e4e2e4';
    // Each thing twice: as it is said to be, and as it is.
    const both = (make: (tone: (color: string) => string) => string, x: number, wide: number, tall: number, foot: number, z: string, at: number, from = '50% 60%') => {
      const gray = p.prop(make(() => wash), x, wide, tall, foot);
      const bright = p.prop(make((color) => color), x, wide, tall, foot);
      gray.style.zIndex = z;
      bright.style.zIndex = z;
      bright.animate([{ clipPath: `circle(0% at ${from})` }, { clipPath: `circle(150% at ${from})` }], { delay: at, duration: 700, easing: 'ease-out', fill: 'both' });
      p.say('swish', at);
      return [gray, bright] as const;
    };
    const base = p.floor - h * 0.170;
    const turns = [900, 1900, 2900, 3900, 4900, 5900];
    both((tone) => `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 H400 V100 H0 Z" fill="${tone('#ffe47c')}" ${S} vector-effect="non-scaling-stroke"/><path d="M10 54 H60 M100 54 H150 M190 54 H240 M280 54 H330 M365 54 H398" ${S} vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.040, h * 0.190, p.floor, '1', turns[4]!);
    const houses = phone ? [{ x: 0.230, s: 1 }, { x: 0.770, s: 1 }] : [{ x: 0.130, s: 1 }, { x: 0.340, s: 1.150 }, { x: 0.660, s: 1 }, { x: 0.870, s: 1.150 }];
    const tones = [['#c88cf0', '#ffa43c'], ['#ff8ca4', '#4cb8c8'], ['#8ce07c', '#f0605c'], ['#7cb4f8', '#ffd84c']] as const;
    for (const [index, { x, s }] of houses.entries()) both((tone) => svg('0 0 120 150', `<path d="M12 148 V56 H108 V148 Z" fill="${tone(tones[index]![0])}" ${S}/><path d="M2 60 L60 12 L118 60 Z" fill="${tone(tones[index]![1])}" ${S}/><path d="M24 72 H50 V96 H24 Z M70 72 H96 V96 H70 Z" fill="${tone('#fff4a4')}" ${S}/><path d="M48 106 H74 V148 H48 Z" fill="${tone('#f0605c')}" ${S}/>`), w * x, h * 0.420 * s * (phone ? 0.780 : 1), h * 0.525 * s * (phone ? 0.780 : 1), base, '1', turns[3]! + index * 140);
    // The sun is green because the yellow one was already used for the road.
    const sunRays = range(10, (one) => { const a = (one / 10) * Math.PI * 2; return `<path d="M${(50 + Math.cos(a) * 32).toFixed(1)} ${(50 + Math.sin(a) * 32).toFixed(1)} L${(50 + Math.cos(a) * 45).toFixed(1)} ${(50 + Math.sin(a) * 45).toFixed(1)}" ${S}/>`; }).join('');
    const suns = both((tone) => svg('0 0 100 100', `${sunRays}<circle cx="50" cy="50" r="25" fill="${tone('#5cc86c')}" ${S}/><path d="M42 46 h1 M57 46 h1" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M42 56 q8 7 16 0" fill="none" ${S}/>`), w * (phone ? 0.200 : 0.140), h * 0.240, h * 0.240, p.floor - h * 0.700, '1', turns[1]!);
    for (const sun of suns) { sun.style.transformOrigin = '50% 50%'; track(sun, [[turns[1]! + 700, { r: 0 }, SOFT], [9900, { r: 60 }]]); }
    both((tone) => svg('0 0 160 70', `<path d="M16 60 C-4 60 0 34 20 36 C22 10 54 6 66 24 C82 0 126 6 126 34 C152 30 156 60 134 60 Z" fill="${tone('#ff9cc8')}" ${S}/>`), w * (phone ? 0.680 : 0.640), h * 0.440, h * 0.192, p.floor - h * 0.720, '3', turns[2]!);
    // It falls pink. It has always wanted to.
    const drops = phone ? 18 : 30;
    for (const one of range(drops, (index) => index)) {
      const at = 700 + ((one * 0.570) % 1) * 800;
      const x = w * (phone ? 0.680 : 0.640) + (((one * 0.755) % 1) - 0.500) * h * 0.380;
      for (const color of [false, true]) {
        const drop = p.prop(`<svg viewBox="0 0 14 22" aria-hidden="true"><path d="M7 2 C13 11 13 20 7 20 C1 20 1 11 7 2 Z" fill="${color ? '#ff6cac' : '#c8c4cc'}" stroke="${L}" stroke-width="1.600"/></svg>`, x, h * 0.024, h * 0.038, p.floor - h * 0.690);
        drop.style.zIndex = '2';
        const cycle = 900;
        const loops = Math.floor((9800 - at) / cycle);
        track(drop, range(loops, (loop): Key[] => { const from = at + loop * cycle; const mine = from < turns[2]! + 300 ? !color : color; return [[from, { y: 0, o: 0 }], [from + 30, { o: mine ? 1 : 0 }, IN], [from + 700, { y: h * 0.560 }], [from + 760, { o: 0 }]]; }).flat());
      }
    }
    const dogs = both((tone) => svg('0 0 130 90', `<path d="M24 40 C8 34 8 18 16 8" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M24 40 C8 34 8 18 16 8" fill="none" stroke="${tone('#4c9ce0')}" stroke-width="5.600" stroke-linecap="round"/><path d="M24 48 V84 H36 V60 H78 V84 H90 V46 Z" fill="${tone('#4c9ce0')}" ${S}/><path d="M20 46 C20 30 60 34 92 34 V58 H30 C22 58 20 54 20 46 Z" fill="${tone('#4c9ce0')}" ${S}/><path d="M80 40 C76 14 88 6 102 8 C116 10 126 22 124 34 C122 46 90 52 80 40 Z" fill="${tone('#4c9ce0')}" ${S}/><path d="M88 12 C74 10 72 30 80 40 C88 38 92 24 88 12 Z" fill="${tone('#2c6cb0')}" ${S}/><circle cx="104" cy="23" r="3" fill="${L}"/><ellipse cx="122" cy="28" rx="5" ry="4" fill="${L}"/><path d="M108 38 q6 3 11 -1" fill="none" ${S}/>`), w * (phone ? 0.750 : 0.760), h * 0.330, h * 0.228, p.floor - h * 0.050, '5', turns[0]!);
    for (const dog of dogs) track(dog, [[turns[0]! + 700, { y: 0 }], ...range(6, (one): Key => [turns[0]! + 850 + one * 170, { y: one % 2 ? 0 : -h * 0.040 }, one % 2 ? OUT : IN]), ...range(8, (one): Key => [6800 + one * 300, { y: one % 2 ? 0 : -h * 0.024, r: one % 2 ? 0 : -3 }, SOFT])]);
    // The artist. The box says "from three years"; that leaves a while yet.
    const tall = h * 0.420;
    const catX = w * (phone ? 0.270 : 0.440);
    const colors = ['#4c9ce0', '#5cc86c', '#ff6cac', '#c88cf0', '#ffe47c', '#f0605c'];
    const paws: readonly (readonly [number, number])[] = phone ? [[49, 42], [40, 12], [50, 20], [48, 30], [46, 48], [48, 26]] : [[50, 40], [44, 12], [50, 22], [49, 30], [47, 48], [48, 26]];
    for (const [index, color] of colors.entries()) {
      const from = index ? turns[index]! - 300 : 0;
      const to = index < 5 ? turns[index + 1]! - 300 : 10000;
      const [px, py] = paws[index]!;
      const crayon = `<g transform="translate(${px} ${py}) rotate(38)"><path d="M-2.600 -8 L-0.600 -13 H0.600 L2.600 -8 V9 H-2.600 Z" fill="${color}" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/></g>`;
      const kitten = p.prop(catSitSvg(0, index === 5 ? 'happy' : 'calm', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M14 24 l3 2 M33 22 l3 -1" stroke="${colors[(index + 5) % 6]!}" stroke-width="2.600" stroke-linecap="round"/>${catHold(catCoat(0), crayon, [[1, [px, py]]])}</svg>`), catX, tall * 0.780, tall, p.floor - h * 0.020);
      kitten.style.zIndex = '6';
      const wag: Key[] = index < 5 ? range(5, (one): Key => [turns[index]! - 60 + one * 120, { r: one % 2 ? 3 : -3 }]) : range(8, (one): Key => [turns[5]! + one * 280, { r: one % 2 ? 4 : -4 }, SOFT]);
      track(kitten, [[from, { o: from ? 0 : 1, r: 0 }], [from + 1, { o: 1 }], ...wag, ...(to < 10000 ? [[to, { o: 1, r: 0 }] as Key, [to + 1, { o: 0 }] as Key] : [])]);
    }
    p.say('squeak', turns[0]! + 760, turns[0]! + 1100);
    p.voice('kitten1', turns[1]! + 400, 1.100);
    p.voice('kitten2', turns[5]! + 200, 1.100);
    p.say('drum-slap', turns[2]! + 700);
    p.voice('purr', 8300, 1.200);
  }],
  show: { shapes: ['star', 'heart', 'drop'], colors: ['#4c9ce0', '#5cc86c', '#ff6cac', '#ffe47c'] },
};
export default day;
