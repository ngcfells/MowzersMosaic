/** World Octopus Day: eight arms do eight things with the tiles, all at once; an octopus matches a rock, a plaid, and the page itself, and winks from inside the words. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#4c2038';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** The mantle, from the front, 120 x 100. */
const HEAD = 'M60 6 C94 6 108 32 104 58 C102 74 92 86 88 94 H32 C28 86 18 74 16 58 C12 32 26 6 60 6 Z';
const FACE = `<ellipse cx="42" cy="62" rx="12" ry="13" fill="#fffbe8" ${S}/><ellipse cx="78" cy="62" rx="12" ry="13" fill="#fffbe8" ${S}/><path d="M34 63 H50 V67 H34 Z M70 63 H86 V67 H70 Z" fill="${L}"/><path d="M53 82 q7 6 14 0" fill="none" ${S}/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [comes, works, ends] = [80, 900, 4300];
    const reachX = width * 0.250;
    const reachY = height * 0.125;
    const size = Math.min(width * 0.340, height * 0.300);
    // Eight places, eight arms, and each has its own idea of what one does with a tile.
    const places = range(8, (one) => ({ x: b.mid.x + (one % 2 ? 1 : -1) * reachX, y: b.box.top + (Math.floor(one / 2) * 2 + 1) * reachY, side: one % 2 ? 1 : -1 }));
    const groups = range(8, () => [] as (typeof b.tiles)[number][]);
    for (const tile of b.tiles) groups[Math.min(3, Math.floor(((tile.y - b.box.top) / height) * 4)) * 2 + (tile.dx > 0 ? 1 : 0)]!.push(tile);
    const gone = (tile: (typeof b.tiles)[number], one: number): Key[] => [[ends + one * 30, {}, IN], [ends + 420 + one * 30, { x: b.mid.x - tile.x, y: b.mid.y - tile.y, r: 180, s: 0.250 }], [ends + 440 + one * 30, { o: 0 }]];
    for (const [one, group] of groups.entries()) {
      const place = places[one]!;
      const n = Math.max(1, group.length);
      for (const [index, tile] of group.entries()) {
        const at = works + (index / n) * 500;
        const to = (x: number, y: number) => ({ x: place.x + x - tile.x, y: place.y + y - tile.y });
        const turn = (index / n) * Math.PI * 2;
        const ring = Math.min(reachX, reachY) * 0.750;
        const until = ends - 100;
        const keys: Key[] = [[at, { x: 0, y: 0 }, SOFT]];
        const spread = (count: number, pose: (beat: number) => Key[1], from = at + 350) => range(count, (beat): Key => [from + ((beat + 1) / count) * (until - from), pose(beat), SOFT]);
        if (one === 0) keys.push([at + 350, { ...to(Math.cos(turn) * ring, Math.sin(turn) * ring), s: 0.700 }], ...spread(16, (beat) => { const angle = turn + ((beat + 1) / 16) * Math.PI * 4; return { ...to(Math.cos(angle) * ring, Math.sin(angle) * ring), r: (beat + 1) * 45 }; }));
        else if (one === 1) keys.push([at + 350, { ...to(((index * 0.618) % 1 - 0.500) * b.size * 0.500, reachY * 0.800 - (index / n) * reachY * 1.700), s: 0.800, r: ((index * 0.381) % 1) * 24 - 12 }], ...spread(6, (beat) => ({ r: (beat % 2 ? 1 : -1) * (index / n) * 14 })));
        else if (one === 2) keys.push([at + 350, { ...to(0, reachY * 0.500), s: 0.700 }], ...spread(12, (beat) => ({ ...to(((beat + index) % 2 ? 1 : -1) * reachX * 0.450 * ((index % 3) + 1) / 3, (beat + index) % 2 ? reachY * 0.500 : -reachY * (0.300 + (index % 4) * 0.200)), r: beat * 60 })));
        else if (one === 3) keys.push([at + 350, { ...to((index / n - 0.500) * reachX * 1.300, Math.abs(index / n - 0.500) * reachY), r: (index / n - 0.500) * 70, s: 0.850 }], ...spread(8, (beat) => (beat % 2 ? { ...to((index / n - 0.500) * reachX * 1.300, Math.abs(index / n - 0.500) * reachY), r: (index / n - 0.500) * 70 } : { ...to((index / n - 0.500) * 6, 0), r: 0 })));
        else if (one === 4) keys.push([at + 350 + (index / n) * 1500, { ...to(0, 0), s: 0.800 }, IN], [at + 750 + (index / n) * 1500, { ...to(-b.view.width * 0.600 - reachX, -reachY * (1 + index % 3)), r: -500 }]);
        else if (one === 5) keys.push([at + 350, { ...to(Math.cos(turn * 3) * ring * 0.350, Math.sin(turn * 3) * ring * 0.350), s: 0.600, r: index * 47 }], ...spread(10, (beat) => ({ ...to(Math.cos(turn * 3) * ring * 0.350, Math.sin(turn * 3) * ring * 0.350 + (beat % 2 ? reachY * 0.500 : -reachY * 0.700)) })));
        else if (one === 6) keys.push(...spread(8, (beat) => ({ sx: (beat + index) % 2 ? 0.150 : 1, y: beat % 2 ? 0 : -2 }), at));
        else keys.push([at + 350, { ...to(((index % 3) - 1) * b.size * 0.720, (Math.floor(index / 3) - n / 6) * b.size * 0.640), s: 0.700 }], ...spread(8, (beat) => ({ ...to(((index % 3) - 1) * b.size * 0.720 + (beat % 2 ? reachX * 0.250 : -reachX * 0.150), (Math.floor(index / 3) - n / 6) * b.size * 0.640), r: beat % 2 ? 10 : -10 })));
        if (one !== 4) keys.push(...gone(tile, one));
        track(tile.el, keys);
        tile.el.style.zIndex = '4';
      }
    }
    // It does not look at any of it. It is thinking about something else, with a ninth.
    const [arms, tips] = [range(8, (one) => { const { side } = places[one]!; const row = Math.floor(one / 2); const dx = side * reachX * 1.080; const dy = places[one]!.y - b.mid.y; return `<g class="arm" style="transform-origin:0 0"><path d="M${side * size * 0.180} ${size * 0.280} C${(dx * 1.900).toFixed(0)} ${(size * 0.300 + dy * 0.150).toFixed(0)} ${(-dx * 0.150).toFixed(0)} ${(dy * 0.750 + (row < 2 ? 1 : -1) * reachY * 0.300).toFixed(0)} ${dx.toFixed(0)} ${dy.toFixed(0)}" fill="none" stroke="LINE" stroke-width="WIDE" stroke-linecap="round"/></g>`; }), size * 0.190];
    const drawn = [['LINE', L, tips + 5], ['LINE', '#e8705c', tips], ['LINE', '#ffb49c', tips * 0.180]] as const;
    const web = b.prop(`<svg viewBox="${-width / 2} ${-height / 2} ${width} ${height}" overflow="visible" aria-hidden="true">${arms.map((arm) => drawn.map(([name, tone, wide]) => arm.replace(name, tone).replace('WIDE', wide.toFixed(1))).join('')).join('')}</svg>`, b.mid.x, b.mid.y, width, height);
    web.style.zIndex = '3';
    track(web, [[comes, { s: 0 }, OUT], [works - 100, { s: 1 }], [ends + 200, { s: 1 }, IN], [ends + 700, { s: 0.200 }], [ends + 701, { o: 0 }]]);
    web.querySelectorAll('.arm').forEach((arm, index) => { const one = Math.floor(index / 3); arm.animate([{ transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }], { delay: works + one * 60, duration: 330 + one * 24, iterations: 10, direction: 'alternate', easing: 'ease-in-out' }); });
    const head = b.prop(svg('0 0 120 100', `<path d="${HEAD}" fill="#e8705c" ${S}/><circle cx="36" cy="30" r="5" fill="#ffb49c"/><circle cx="54" cy="20" r="4" fill="#ffb49c"/><circle cx="82" cy="28" r="6" fill="#ffb49c"/>${FACE}`), b.mid.x, b.mid.y, size, size * 0.833);
    head.style.zIndex = '6';
    track(head, [[comes, { s: 0 }, OUT], [comes + 350, { s: 1.100 }, SOFT], [comes + 480, { s: 1 }], ...range(8, (beat): Key => [works + beat * 400, { sy: beat % 2 ? 1 : 1.060, y: beat % 2 ? 0 : -size * 0.030 }, SOFT]), [ends + 500, { s: 1, sy: 1 }, OUT], [ends + 660, { s: 1.250 }, IN], [5380, { y: -b.view.height * 0.700 - height * 0.300, sy: 1.500, sx: 0.750 }]]);
    for (const one of range(9, (index) => index)) { const angle = (one / 9) * Math.PI * 2; const ink = b.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M12 42 C-2 38 4 18 16 22 C16 6 38 2 42 18 C58 14 62 36 48 42 C46 56 18 58 12 42 Z" fill="#4c4c78"/></svg>', b.mid.x, b.mid.y, size * 0.700); ink.style.zIndex = '5'; track(ink, [[ends + 640, { s: 0 }, OUT], [ends + 900, { x: Math.cos(angle) * width * 0.260, y: Math.sin(angle) * height * 0.180, s: 1.200, o: 0.900 }, SOFT], [5560, { x: Math.cos(angle) * width * 0.420, y: Math.sin(angle) * height * 0.260, s: 1.700, o: 0 }]]); }
    b.say('bubble', comes + 100, works, works + 900, works + 1900);
    b.say('fiddle', works + 300);
    b.say('rattle', works + 1100, works + 2300);
    b.say('whoosh', works + 700, works + 1500);
    b.say('splash', ends + 640);
    b.say('squeak', works + 1700, works + 2700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5cc4d8, #2c7ca8 80%)');
    const size = Math.min(w * 0.480, h * 0.520);
    const tall = size * 0.900;
    const foot = p.floor - h * 0.070;
    for (const one of range(phone ? 4 : 8, (index) => index)) { const ray = p.prop('', ((one + 0.500) * w) / (phone ? 4 : 8), w * 0.050, h * 1.100, p.floor); ray.style.cssText += ';background:linear-gradient(#ffffff40, #fff0);rotate:12deg;z-index:1'; }
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C50 6 120 24 200 14 C280 4 350 22 400 10 V60 H0 Z" fill="#f4dca4"/></svg>', mid, w * 1.020, h * 0.190).style.zIndex = '2';
    const xs = phone ? [mid - w * 0.170, mid + w * 0.180, mid] : [mid - h * 0.620, mid, mid + h * 0.560];
    // A rock, and a blanket that somebody lost on a picnic and that has been down here since.
    const STONE = '<pattern id="d1008-stone" width="34" height="30" patternUnits="userSpaceOnUse"><path d="M0 0 H34 V30 H0 Z" fill="#8c94a0"/><circle cx="7" cy="8" r="3.600" fill="#74808c"/><circle cx="23" cy="5" r="2.400" fill="#a8b0bc"/><circle cx="18" cy="20" r="4.400" fill="#74808c"/><circle cx="30" cy="24" r="2.800" fill="#a8b0bc"/><circle cx="5" cy="25" r="2.200" fill="#64707c"/></pattern>';
    const PLAID = '<pattern id="d1008-plaid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 0 H30 V30 H0 Z" fill="#fff4e4"/><path d="M0 0 H15 V30 H0 Z" fill="#d8344c" opacity="0.600"/><path d="M0 0 H30 V15 H0 Z" fill="#d8344c" opacity="0.600"/><path d="M22 0 V30 M0 22 H30" stroke="#3c7c6c" stroke-width="2"/></pattern>';
    const boulder = p.prop(svg('0 0 200 170', `<defs>${STONE}</defs><path d="M6 168 C-2 118 20 60 62 40 C92 8 142 14 160 50 C196 74 204 130 194 168 Z" fill="url(#d1008-stone)" ${S}/><path d="M20 166 c-4 -14 4 -22 0 -34 M30 166 c4 -12 -4 -18 0 -28" fill="none" stroke="#3c9c6c" stroke-width="5" stroke-linecap="round"/>`), xs[0]!, size * 1.240, size * 1.050, foot + h * 0.020);
    boulder.style.zIndex = '3';
    const rug = p.prop(svg('0 0 200 170', `<defs>${PLAID.replace('d1008-plaid', 'd1008-rug')}</defs><path d="M8 164 L4 40 C30 28 50 48 76 38 C104 26 128 50 154 36 C170 30 184 36 196 30 L192 164 C160 172 130 158 100 166 C70 172 40 158 8 164 Z" fill="url(#d1008-rug)" ${S}/>`), xs[1]!, size * 1.240, size * 1.050, foot + h * 0.020);
    rug.style.zIndex = phone ? '4' : '3';
    // On a phone there is room for one of them at a time: the rug comes along with a current.
    if (phone) { track(boulder, [[3600, { x: 0 }, SOFT], [4300, { x: -w }]]); track(rug, [[0, { x: w }], [3500, { x: w }, SOFT], [4200, { x: 0 }], [6500, { x: 0 }, SOFT], [7200, { x: -w * 1.300 }]]); }
    // The octopus: one outline, and four ways to fill it.
    const LEGS = 'M32 90 C22 112 4 108 6 124 C8 136 26 132 28 122 C30 132 44 136 48 122 C52 136 68 136 72 122 C76 136 90 132 92 122 C94 132 112 136 114 124 C116 108 98 112 88 90 Z';
    const outline = (fill: string, line: string) => `<path d="${LEGS}" fill="${fill}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="${HEAD}" fill="${fill}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M34 91 H86" stroke="${fill}" stroke-width="6"/>`;
    const [x0, x1, x2] = [xs[0]!, xs[1]!, xs[2]!];
    const EYES = `<g class="eyes"><ellipse cx="42" cy="62" rx="12" ry="13" fill="#fffbe8" ${S}/><ellipse cx="78" cy="62" rx="12" ry="13" fill="#fffbe8" ${S}/><g class="look"><path d="M34 63 H50 V67 H34 Z M70 63 H86 V67 H70 Z" fill="${L}"/></g></g>`;
    const octo = p.prop(svg('0 0 120 136', `<defs>${STONE.replace('d1008-stone', 'd1008-stone-b')}${PLAID.replace('d1008-plaid', 'd1008-plaid-b')}</defs><g class="skin red">${outline('#e8705c', L)}<circle cx="36" cy="30" r="5" fill="#ffb49c"/><circle cx="54" cy="20" r="4" fill="#ffb49c"/><circle cx="82" cy="28" r="6" fill="#ffb49c"/></g><g class="skin stone">${outline('url(#d1008-stone-b)', '#74808c')}</g><g class="skin plaid">${outline('url(#d1008-plaid-b)', '#c46c74')}</g><g class="skin page">${outline('#ffffff14', '#ffffff50')}</g>${EYES}`).replace('<svg ', '<svg overflow="visible" '), x0, tall * 0.882, tall, foot);
    octo.style.zIndex = '5';
    const [toRock, offRock, toRug, offRug, toPage, away] = [1200, 3100, 4400, 5900, 6900, 7700];
    const far = [0, x1 - x0, x2 - x0];
    track(octo, [[0, { x: -x0 - size, y: -h * 0.200 }, SOFT], [900, { x: far[0]!, y: -h * 0.050 }, SOFT], [toRock, { y: 0 }], [toRock + 300, { sy: 0.960 }], [offRock, { sy: 1 }, SOFT], [offRock + 250, { sy: 0.800, sx: 1.100 }, OUT], [offRock + 650, { x: far[1]! * 0.500, y: -h * 0.160, sy: 1.120, sx: 0.900 }, SOFT], [toRug, { x: far[1]!, y: 0, sy: 1, sx: 1 }], [offRug, { sy: 1 }, SOFT], [offRug + 250, { sy: 0.800, sx: 1.100 }, OUT], [offRug + 600, { x: (far[1]! + far[2]!) / 2, y: -h * 0.160, sy: 1.120, sx: 0.900 }, SOFT], [toPage, { x: far[2]!, y: -h * 0.020, sy: 1, sx: 1 }], [away, { o: 1 }], [away + 250, { o: 0 }]]);
    const skins: Readonly<Record<string, readonly (readonly [number, number])[]>> = { red: [[0, 1], [toRock + 100, 1], [toRock + 500, 0], [offRock, 0], [offRock + 250, 1], [toRug + 100, 1], [toRug + 500, 0], [offRug, 0], [offRug + 250, 1], [toPage + 50, 1], [toPage + 500, 0]], stone: [[0, 0], [toRock + 100, 0], [toRock + 500, 1], [offRock, 1], [offRock + 250, 0]], plaid: [[0, 0], [toRug + 100, 0], [toRug + 500, 1], [offRug, 1], [offRug + 250, 0]], page: [[0, 0], [toPage + 50, 0], [toPage + 500, 1]] };
    for (const [name, moments] of Object.entries(skins)) octo.querySelector(`.${name}`)!.animate([...moments.map(([at, opacity]) => ({ opacity, offset: at / 10000 })), { opacity: moments.at(-1)![1], offset: 1 }], { duration: 10000, fill: 'both' });
    // Only the eyes cannot be made to look like a rock. So it shuts them.
    octo.querySelector('.eyes')!.animate([[0, 1], [toRock + 550, 1], [toRock + 600, 0], [toRock + 1250, 0], [toRock + 1300, 1], [offRock + 100, 1], [toRug + 550, 1], [toRug + 600, 0], [offRug - 350, 0], [offRug - 300, 1], [toPage + 550, 1], [toPage + 600, 0], [10000, 0]].map(([at, opacity]) => ({ opacity: opacity!, offset: at! / 10000 })), { duration: 10000, fill: 'both' });
    octo.querySelector('.look')!.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }], { duration: 450, iterations: 22, direction: 'alternate', easing: 'ease-in-out' });
    // Somebody comes by to look for it, and does not find it either time.
    const fish = p.prop(svg('0 0 90 60', `<path d="M66 30 L88 12 V48 Z" fill="#f8c43c" ${S}/><path d="M4 32 C14 8 50 6 70 30 C50 54 14 54 4 32 Z" fill="#fcdc5c" ${S}/><circle cx="22" cy="26" r="6" fill="#fff" ${S}/><circle cx="20" cy="26" r="2.600" fill="${L}"/><path d="M40 14 C46 24 46 38 40 48" fill="none" ${S}/>`), mid, h * 0.150, h * 0.100, foot - h * 0.340);
    fish.style.zIndex = '6';
    const side = w / 2 + h * 0.200;
    track(fish, [[toRock + 500, { x: side, y: h * 0.040 }, SOFT], [offRock, { x: -side, y: -h * 0.020 }], [offRock + 1, { x: side, y: h * 0.060 }], [toRug + 400, { x: side }, SOFT], [offRug + 200, { x: -side, y: 0 }]]);
    const words = (p.floor - p.room) / 2;
    const eyes = Math.min(w * 0.300, h * 0.300);
    const peek = p.prop(svg('0 0 100 44', `<ellipse cx="28" cy="22" rx="17" ry="19" fill="#fffbe8" ${S}/><path d="M16 23 H40 V29 H16 Z" fill="${L}"/><g class="wide"><ellipse cx="72" cy="22" rx="17" ry="19" fill="#fffbe8" ${S}/><path d="M60 23 H84 V29 H60 Z" fill="${L}"/></g><g class="wink"><path d="M55 25 Q72 12 89 25" fill="none" stroke="#fffbe8" stroke-width="9" stroke-linecap="round"/><path d="M55 25 Q72 12 89 25" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/></g>`), mid, eyes, eyes * 0.440, words + eyes * 0.300);
    peek.style.zIndex = '12';
    track(peek, [[away + 500, { sy: 0, o: 0 }], [away + 501, { o: 1 }, OUT], [away + 700, { sy: 1 }]]);
    for (const [name, inside] of [['.wide', 0], ['.wink', 1]] as const) peek.querySelector(name)!.animate([[0, 1 - inside], [0.550, 1 - inside], [0.560, inside], [0.850, inside], [0.860, 1 - inside], [1, 1 - inside]].map(([offset, opacity]) => ({ opacity: opacity!, offset: offset! })), { delay: away + 700, duration: 1400, fill: 'both' });
    p.say('bubble', 300, offRock + 200, offRug + 200, toPage);
    p.say('swish', offRock + 250, offRug + 250);
    p.say('spook', toRock + 200, toRug + 200);
    p.say('pop', away + 560);
    p.voice('trill2', away + 1450, 1.100, 0.500);
  }],
  show: { shapes: ['bubble', 'pearl', 'fish'], colors: ['#e8705c', '#fcdc5c', '#5cc4d8', '#fffbe8'] },
};
export default day;
