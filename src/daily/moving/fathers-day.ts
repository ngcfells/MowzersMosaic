/** Father's Day: a toolbox is opened, the tiles are fixed until they are broken, and swept under the rug; shoulders to see a parade from, bigger shoulders under those, and a view over the world. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const HAMMER = svg('0 0 60 100', '<path d="M27 26 H37 L39 96 H25 Z" fill="#d89c54" stroke="#4c2c10" stroke-width="3" stroke-linejoin="round"/><path d="M12 6 H46 C54 6 56 14 52 24 H12 C6 24 6 6 12 6 Z" fill="#8c94a8" stroke="#24283c" stroke-width="3" stroke-linejoin="round"/>');
const WRENCH = svg('0 0 60 100', '<path d="M24 38 L24 92 C24 98 36 98 36 92 L36 38 C48 32 50 16 42 6 L36 12 V22 H24 V12 L18 6 C10 16 12 32 24 38 Z" fill="#a8b0c0" stroke="#24283c" stroke-width="3" stroke-linejoin="round"/>');
const DRIVER = svg('0 0 60 100', '<path d="M27 4 H33 V52 H27 Z" fill="#c4ccd8" stroke="#24283c" stroke-width="2.600"/><path d="M21 52 H39 C44 66 44 84 38 96 H22 C16 84 16 66 21 52 Z" fill="#e8503c" stroke="#5c1410" stroke-width="3" stroke-linejoin="round"/><path d="M27 60 V88 M33 60 V88" stroke="#ff9c8c" stroke-width="2.600" stroke-linecap="round"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [works, each, breaks, sweeps, lies] = [900, 230, 3100, 3650, 4600];
    const tool = Math.min(width * 0.260, 100);
    // Three tools, and between them eleven improvements.
    const jobs = range(9, (one) => ({ at: works + one * each, x: left + width * [0.220, 0.720, 0.480, 0.820, 0.240, 0.620, 0.360, 0.780, 0.500][one]!, y: top + height * [0.220, 0.300, 0.520, 0.620, 0.720, 0.160, 0.400, 0.840, 0.700][one]! }));
    const heap = { x: left + width * 0.260, y: bottom - b.size * 0.600 };
    const under = { x: right - width * 0.200, y: bottom - b.size * 0.300 };
    for (const tile of b.tiles) {
      const near = jobs.map((job) => ({ job, far: Math.hypot(tile.x - job.x, tile.y - job.y) })).sort((one, two) => one.far - two.far);
      const [one, two] = [near[0]!, near[1]!].sort((a, z) => a.job.at - z.job.at) as [(typeof near)[number], (typeof near)[number]];
      const turn = () => (b.random() - 0.500) * 44;
      const nudge = () => (b.random() - 0.500) * b.size * 0.420;
      const hit = one.job.at + 110;
      const more = Math.max(hit + 120, two.job.at + 110);
      const falls = breaks + (1 - (tile.y - top) / height) * 180 + b.random() * 60;
      const spread = Math.sqrt(b.random()) * width * 0.230;
      const angle = b.random() * Math.PI;
      const pile = { x: heap.x + Math.cos(angle) * spread - tile.x, y: heap.y - Math.sin(angle) * spread * 0.620 - tile.y };
      const swept = sweeps + 160 + b.random() * 140;
      track(tile.el, [[hit, { x: 0, y: 0, r: 0, s: 1 }, OUT], [hit + 90, { x: nudge(), y: nudge(), r: turn() }], [more, {}, OUT], [more + 90, { x: nudge() * 1.500, y: nudge() * 1.500, r: turn() * 1.500 }], [falls, {}, IN], [falls + 330, { ...pile, s: 0.660, r: turn() * 5 }, OUT], [swept, {}, SOFT], [swept + 620, { x: under.x + (b.random() - 0.500) * width * 0.180 - tile.x, y: under.y - b.random() * b.size * 0.600 - tile.y, s: 0.500, r: turn() * 9 }], [lies, { o: 1 }], [lies + 1, { o: 0 }]]);
    }
    // The box they came in, with a lid that is never quite shut.
    const wide = Math.min(width * 0.460, 190);
    const chest = b.prop(svg('0 0 120 90', '<path class="lid" style="transform-origin:10px 40px" d="M8 40 V22 C8 14 14 12 20 12 H100 C106 12 112 14 112 22 V40 Z M44 12 V4 H76 V12" fill="#e8503c" stroke="#5c1410" stroke-width="3.400" stroke-linejoin="round"/><path d="M6 40 H114 V86 H6 Z" fill="#d03c2c" stroke="#5c1410" stroke-width="3.400" stroke-linejoin="round"/><path d="M50 36 H70 V52 H50 Z" fill="#ffd84c" stroke="#5c3c04" stroke-width="2.600"/>').replace('<svg ', '<svg overflow="visible" '), b.mid.x, bottom - wide * 0.360, wide, wide * 0.750);
    chest.style.zIndex = '7';
    const away = b.view.width / 2 + width / 2 + wide;
    track(chest, [[50, { x: -away }, OUT], [500, { x: 0, r: 0 }, SOFT], [breaks - 100, { x: 0 }, IN], [breaks + 400, { x: -away }]]);
    chest.querySelector('.lid')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-70deg)' }], { delay: 520, duration: 200, fill: 'both', easing: OUT });
    for (const [index, art] of [HAMMER, DRIVER, WRENCH].entries()) {
      const one = b.prop(art, b.mid.x, bottom - wide * 0.500, tool * 0.600, tool);
      one.style.zIndex = '8';
      one.style.transformOrigin = '50% 90%';
      const from = { x: b.mid.x, y: bottom - wide * 0.500 };
      const mine = jobs.filter((_, job) => job % 3 === index);
      track(one, [[600, { x: 0, y: 0, s: 0.300, o: 0 }], [610, { o: 1 }, OUT], ...mine.map(({ at, x, y }): Key[] => { const there = { x: x - from.x + tool * 0.180, y: y - from.y - tool * 0.200 }; return [[Math.max(at - 150, 780), { ...there, s: 1.100, r: 36 }, IN], [at + 110, { ...there, r: -34 }, OUT], [at + 220, { ...there, r: 10 }, SOFT]]; }).flat(), [breaks + index * 40, {}, IN], [breaks + 500, { y: -b.view.height, r: 90 }]]);
    }
    // Nobody saw that. There is a rug, and there is a broom.
    const rugTall = Math.max(b.size * 1.500, height * 0.110);
    const rug = b.prop('<svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path class="rug" d="M6 42 C40 42 60 42 100 42 C140 42 160 42 194 42 V48 H6 Z" fill="#4c7cb0" stroke="#1c3458" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path class="rug" d="M6 42 C40 40 40 8 100 8 C160 8 160 40 194 42 V48 H6 Z" fill="#4c7cb0" stroke="#1c3458" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/><path d="M60 40 L72 14 M100 46 V9 M140 40 L128 14" stroke="#ffd87c" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>', under.x, bottom - rugTall * 0.440, width * 0.480, rugTall);
    rug.style.zIndex = '6';
    const [flat, lump] = [...rug.children] as [SVGElement, SVGElement];
    for (const art of [flat, lump]) Object.assign(art.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
    lump.style.transformOrigin = '50% 94%';
    lump.animate([{ transform: 'scaleY(0.050)', opacity: 0 }, { transform: 'scaleY(0.100)', opacity: 1, offset: 0.050 }, { transform: 'scaleY(1.150)', opacity: 1, offset: 0.800 }, { transform: 'scaleY(1)', opacity: 1 }], { delay: sweeps + 500, duration: 550, fill: 'both' });
    track(rug, [[breaks, { x: away }, OUT], [breaks + 450, { x: 0 }], [lies + 100, { s: 1, r: 0 }, SOFT], [lies + 230, { sy: 0.800 }, SOFT], [lies + 360, { sy: 1.060 }, SOFT], [lies + 480, { sy: 1 }, IN], [5570, { x: away }]]);
    const broom = b.prop(svg('0 0 60 160', '<path d="M30 4 V108" stroke="#5c3410" stroke-width="9" stroke-linecap="round"/><path d="M30 4 V108" stroke="#d8a060" stroke-width="4.500" stroke-linecap="round"/><path d="M18 106 H42 L56 154 H4 Z" fill="#f0cc64" stroke="#6c4c0c" stroke-width="3" stroke-linejoin="round"/><path d="M20 118 H42 M18 124 H44 M20 134 L16 152 M30 132 V152 M40 134 L44 152" stroke="#b0882c" stroke-width="3" stroke-linecap="round"/>'), heap.x, bottom - height * 0.200, height * 0.170, height * 0.450);
    broom.style.zIndex = '7';
    track(broom, [[breaks + 100, { x: -away, r: 14 }, OUT], [sweeps + 60, { x: -width * 0.330, r: 22 }, SOFT], [sweeps + 780, { x: width * 0.400, r: -16 }, OUT], [sweeps + 960, { x: width * 0.360, y: -height * 0.050, r: 8 }, SOFT], [lies + 200, { y: 0, r: 0 }, IN], [5400, { x: -away }]]);
    b.say('clank', 560, breaks + 200);
    for (const [index, { at }] of jobs.entries()) b.say((['tok', 'squeak', 'servo'] as const)[index % 3]!, at + 100);
    b.say('boom', breaks + 150);
    b.say('swish', sweeps + 150, sweeps + 500);
    b.say('thud', lies + 230);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4dcf8, #f4f4dc)');
    p.sky('linear-gradient(#3c78c8, #a8dcf8 70%)', 5200, 2000);
    const [first, second, third, fourth, end] = [2100, 3700, 5200, 6600, 7900];
    // The street sinks away under them, once there are enough of them.
    const sinks = (thing: HTMLElement, more: Key[] = []) => track(thing, [...more, [second, { y: 0 }, SOFT], [second + 900, { y: h * 0.200 }, SOFT], [third, {}, SOFT], [third + 900, { y: h * 0.900 }]]);
    sinks(p.prop(hills('#8cc474', '#b0dc94'), mid, w, h * 0.420));
    const town = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">${range(phone ? 5 : 11, (one) => { const wide = 400 / (phone ? 5 : 11); const high = 40 + ((one * 7) % 4) * 11; return `<path d="M${one * wide + 2} 100 V${100 - high} L${(one + 0.500) * wide} ${84 - high} L${(one + 1) * wide - 2} ${100 - high} V100 Z" fill="${['#f0b8a0', '#f0dc9c', '#b0d0e0', '#d0b8e0', '#b8dcb0'][one % 5]!}" stroke="#4c3c4c" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }).join('')}</svg>`, mid, w, h * 0.420, p.floor - h * 0.170);
    sinks(town);
    const street = p.prop('', mid, w, h * 0.240);
    street.style.background = 'linear-gradient(#8c8894, #a8a4ac)';
    sinks(street);
    // The parade: a drum, a horn, a wagon with a very large fish. From down there one sees hats.
    const march = (art: string, x: number, wide: number, tall: number, index: number) => {
      const box = p.prop('', mid, w, h * 0.500, p.floor - h * 0.170);
      box.innerHTML = `<div style="position:absolute;left:${(w / 2 - wide / 2).toFixed(1)}px;bottom:0;width:${wide.toFixed(1)}px;height:${tall.toFixed(1)}px">${art}</div>`;
      const inner = box.firstElementChild as HTMLElement;
      inner.querySelector('svg')!.setAttribute('style', 'display:block;width:100%;height:100%');
      box.style.zIndex = '2';
      sinks(box);
      const from = mid + x;
      track(inner, range(27, (one): Key => [one * 260, { x: from - one * h * 0.075, y: one % 2 ? -h * 0.010 * ((index % 2) + 1) : 0, r: one % 2 ? 2 : -2 }]));
    };
    const player = (paint: number, thing: string) => catSitSvg(paint, 'happy').replace(/<\/svg>$/, `<path d="M15 8 H35 L37 -12 C30 -16 20 -16 13 -12 Z" fill="#c83c4c" stroke="#4c0c18" stroke-width="2" stroke-linejoin="round"/><path d="M12 9 H38" stroke="#241018" stroke-width="3.600" stroke-linecap="round"/><path d="M25 -13 V-22" stroke="#ffd84c" stroke-width="4" stroke-linecap="round"/>${thing}</svg>`).replace('<svg ', '<svg overflow="visible" ');
    const drum = '<path d="M10 44 H40 V60 H10 Z" fill="#4c8cd0" stroke="#14305c" stroke-width="2"/><ellipse cx="25" cy="44" rx="15" ry="4.500" fill="#fff" stroke="#14305c" stroke-width="2"/><path d="M10 48 L17 58 L25 48 L33 58 L40 48" fill="none" stroke="#ffd84c" stroke-width="1.800"/>';
    const flag = '<path d="M44 64 V-10" stroke="#5c3410" stroke-width="3" stroke-linecap="round"/><path d="M45 -10 C54 -15 60 -5 70 -10 V8 C60 13 54 3 45 8 Z" fill="#ffd84c" stroke="#5c3c04" stroke-width="2" stroke-linejoin="round"/>';
    const size = h * 0.200;
    for (const one of range(6, (each) => each)) march(player([3, 1, 5, 2, 4, 6][one]!, one % 2 ? flag : drum), h * (0.300 + one * 0.210 + (one > 2 ? 0.520 : 0)), size * 0.780, size, one);
    march(svg('0 0 200 110', '<path d="M30 50 C60 14 124 14 146 48 C124 80 60 84 30 50 Z M142 48 L176 22 V76 Z" fill="#5cc0c8" stroke="#14505c" stroke-width="3.400" stroke-linejoin="round"/><circle cx="56" cy="44" r="6" fill="#fff" stroke="#14505c" stroke-width="2.400"/><circle cx="55" cy="45" r="2.800" fill="#14303c"/><path d="M82 30 q10 18 0 38 M104 28 q10 20 0 42" fill="none" stroke="#14505c" stroke-width="3"/><path d="M14 76 H186 V96 H14 Z" fill="#ff9cb8" stroke="#6c1c3c" stroke-width="3"/><path d="M14 80 q10 12 21 0 q11 12 22 0 q11 12 22 0 q11 12 21 0 q11 12 22 0 q11 12 21 0 q11 12 22 0 q11 12 21 0" fill="none" stroke="#fff" stroke-width="3"/><circle cx="46" cy="98" r="10" fill="#5c5468" stroke="#241c30" stroke-width="3"/><circle cx="154" cy="98" r="10" fill="#5c5468" stroke="#241c30" stroke-width="3"/>'), h * 1.060, h * 0.460, h * 0.253, 7);
    // Everybody else came early. These are their backs.
    const count = phone ? 5 : 12;
    for (const one of range(count, (each) => each)) {
      const { fur, line } = catCoat([2, 5, 1, 4, 0, 6][one % 6]!);
      const tall = h * (0.250 + ((one * 5) % 3) * 0.018);
      const back = p.prop(svg('0 0 60 80', `<path d="M10 80 C4 60 12 44 30 44 C48 44 56 60 50 80 Z" fill="${fur}" stroke="${line}" stroke-width="2.600"/><path d="M14 26 L12 4 L25 12 H35 L48 4 L46 26 C50 40 42 50 30 50 C18 50 10 40 14 26 Z" fill="${fur}" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/>${one % 3 === 1 ? '<path d="M8 20 H52 M16 19 V2 H44 V19 Z" fill="#6c4c8c" stroke="#24143c" stroke-width="3" stroke-linejoin="round"/>' : ''}<path d="M24 60 q6 4 12 0" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/>`), ((one + 0.500) / count) * w, tall * 0.750, tall, p.floor + h * 0.050);
      back.style.zIndex = '5';
      sinks(back, range(7, (each): Key => [each * 500 + (one % 3) * 60, { r: each % 2 ? 3 : -3 }, SOFT]));
    }
    // Small, bigger, bigger still. Each sits on the shoulders of the one who once sat on the next one's.
    const sizes = [0.170, 0.260, 0.350, 0.450, 0.560].map((part) => part * h);
    const coats = [0, 0, 5, 0, 1];
    const sit = (index: number) => sizes[index]! * 0.780;
    const beard = '<path d="M17 27 C16 38 21 44 25 46 C29 44 34 38 33 27 C30 31 20 31 17 27 Z" fill="#fff" stroke="#8c8884" stroke-width="1.400" stroke-linejoin="round"/>';
    const specs = '<circle cx="19.500" cy="19" r="5" fill="#ffffff50" stroke="#34303c" stroke-width="1.500"/><circle cx="30.500" cy="19" r="5" fill="#ffffff50" stroke="#34303c" stroke-width="1.500"/><path d="M24.500 19 h1" stroke="#34303c" stroke-width="1.500"/>';
    const tie = '<path d="M22 34 H28 L26.500 38 L29 50 L25 55 L21 50 L23.500 38 Z" fill="#3c6cb8" stroke="#142c54" stroke-width="1.400" stroke-linejoin="round"/>';
    const lifts = [first, second, third, fourth];
    const footOf = p.floor - h * 0.060;
    // How far the top one has come up when the n-th is under it, and how far the page has had to follow.
    const highest = h * 0.560;
    const follow = (total: number) => Math.max(0, total - highest);
    for (const index of range(sizes.length, (each) => each)) {
      const tall = sizes[index]!;
      const extra = [``, tie, specs, `${beard}`, `${specs}${beard}`][index]!;
      const one = p.prop(catSitSvg(coats[index]!, index ? 'happy' : 'calm').replace(/<\/svg>$/, `${extra}</svg>`), mid, tall * 0.780, tall, footOf);
      one.style.zIndex = '3';
      const keys: Key[] = [];
      let up = 0;
      const total = (stage: number) => range(stage, (below) => sit(below + 1)).reduce((sum, each) => sum + each, 0);
      if (index === 0) keys.push([300, { y: 0 }, SOFT], ...range(4, (hop): Key[] => [[500 + hop * 380, { y: -h * 0.050 }, IN], [690 + hop * 380, { y: 0 }, OUT]]).flat());
      for (const [stage, at] of lifts.entries()) {
        const under = stage + 1;
        if (index > under) continue;
        if (index === under) { keys.push([at - 60, { y: tall * 1.300, o: 1 }, OUT], [at + 420, { y: follow(total(under)) }, SOFT]); up = 0; continue; }
        const before = -up + follow(total(stage));
        up += sit(under);
        keys.push([at, { y: before }, SOFT], [at + 420, { y: -up + follow(total(under)) - h * 0.020 }, SOFT], [at + 560, { y: -up + follow(total(under)) }]);
      }
      // A little sway goes through all of them, from the lowest up.
      for (const step of range(5, (each) => each)) keys.push([end + step * 420 + (4 - index) * 40, { r: step % 2 ? 1.500 : -1.500, x: (step % 2 ? 1 : -1) * (4 - index) * h * 0.006 }, SOFT]);
      track(one, keys);
    }
    for (const one of range(phone ? 5 : 9, (each) => each)) {
      const cloud = p.prop('<svg viewBox="0 0 100 40" aria-hidden="true"><path d="M14 36 C0 36 0 20 14 20 C16 6 38 4 44 16 C54 4 76 8 78 22 C94 20 98 36 84 36 Z" fill="#fff"/></svg>', ((one * 0.755 + 0.120) % 1) * w, h * 0.240, h * 0.096, p.floor - h * (0.300 + ((one * 0.570) % 1) * 0.500));
      cloud.style.zIndex = one % 3 === 0 ? '4' : '1';
      track(cloud, [[third - 200, { y: -h * 1.100 }, SOFT], [third + 1000, { y: -h * 0.300 }, SOFT], [fourth + 700, { y: h * 0.050 * (one % 4) }, SOFT], [9950, { x: h * 0.100 }]]);
    }
    // And there it is, all of it: round, with the sea on the one side, and the parade still going, very small.
    const world = p.prop(svg('0 0 400 100', `<path d="M0 100 V60 C100 10 300 10 400 60 V100 Z" fill="#4ca4d4" stroke="#1c5480" stroke-width="2"/><path d="M60 100 V38 C130 14 240 14 300 30 C280 50 330 60 310 100 Z" fill="#8cc474"/><g>${range(9, (one) => `<path d="M${112 + one * 19} ${36 - Math.sin((one / 8) * Math.PI) * 9} v-7 l5 -5 l5 5 v7 Z" fill="${['#f0b8a0', '#f0dc9c', '#d0b8e0'][one % 3]!}" stroke="#4c3c4c" stroke-width="1.200"/>`).join('')}</g><path class="line" d="M96 56 C150 40 240 40 292 52" fill="none" stroke="#c83c4c" stroke-width="4" stroke-dasharray="3 5"/><path d="M96 60 C150 44 240 44 292 56" fill="none" stroke="#fff" stroke-width="1.600"/><path d="M26 66 l12 -3 l-3 6 h-8 Z M350 62 l12 3 l-4 4 h-7 Z" fill="#fff" stroke="#1c3c5c" stroke-width="1"/>`).replace('<svg ', '<svg preserveAspectRatio="none" '), mid, w * 1.040, h * 0.360);
    world.style.zIndex = '4';
    track(world, [[fourth, { y: h * 0.420 }, OUT], [fourth + 1300, { y: h * 0.020 }]]);
    world.querySelector('.line')!.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -80 }], { duration: 2500, iterations: Infinity });
    p.say('snare', 300, 1300, 2300, 3300);
    p.say('drum-low', 700, 1700, 2700, 3700);
    p.say('trumpet', 1100, 3000);
    p.voice('kitten1', 900);
    p.say('hop', ...lifts);
    p.voice('kitten2', first + 600);
    p.voice('meow2', second + 500, 0.900);
    p.voice('meow4', third + 500, 0.800);
    p.say('gust', fourth + 300);
    p.voice('purr', end + 300, 0.700, 0.800);
  }],
  show: { shapes: ['heart', 'star', 'paw'], colors: ['#3c6cb8', '#f0943c', '#ffd84c', '#8cc474'] },
};
export default day;
