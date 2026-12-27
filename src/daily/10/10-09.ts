/** World Post Day: envelopes swallow the tiles, a pneumatic tube sucks them in, and they rattle off along the pipes; a bottle with a letter bobs over the sea, past a whale, and a paw takes out the cork. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3448';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [packs, sucks, ends] = [80, 1250, 4500];
    const stamps = ['#e8545c', '#4c9ce0', '#f0a43c', '#5cac7c'];
    const wide = Math.min(width * 0.190, 74);
    const mouth = { x: b.mid.x, y: top + height * 0.330 };
    const count = b.tiles.length;
    const near = b.tiles.map((tile) => ({ tile, far: Math.hypot(tile.x - mouth.x, tile.y - mouth.y) })).sort((one, two) => one.far - two.far);
    for (const [index, { tile }] of near.entries()) {
      const own = b.random();
      const at = packs + own * 450;
      const letter = cover(tile, 'inset:1%', `<svg viewBox="0 0 40 40" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M2 5 H38 V35 H2 Z" fill="#fff8e8" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M2 35 L16 20 M38 35 L24 20" stroke="${L}" stroke-width="1.400"/><path d="M28 24 H35 V32 H28 Z" fill="${stamps[index % 4]!}"/><path class="flap" d="M2 5 L20 23 L38 5 Z" fill="#f4e4c4" stroke="${L}" stroke-width="1.800" stroke-linejoin="round" style="transform-origin:20px 5px"/></svg>`);
      track(letter, [[at, { y: b.size * 0.700, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 260, { y: 0 }]]);
      letter.querySelector('.flap')!.animate([{ transform: 'scaleY(-0.700)' }, { transform: 'scaleY(1)' }], { delay: at + 260, duration: 170, easing: 'ease-in', fill: 'both' });
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 240, duration: 60, fill: 'both' }));
      const go = sucks + (index / count) ** 0.800 * (ends - sucks - 700);
      // The nearer it is, the more it wants to go. Then it is a rattle in the wall.
      track(tile.el, [[go - 200, { x: 0, y: 0, r: 0, s: 1 }], [go - 130, { r: 7 }], [go - 60, { r: -7 }], [go, { r: 0 }, IN], [go + 380, { x: mouth.x - tile.x, y: mouth.y - tile.y + wide * 0.350, s: 0.620, r: 90 * (own < 0.500 ? -1 : 1) }], [go + 385, { s: Math.min(0.620, (wide * 0.550) / b.size) }], [go + 640, { y: -b.view.height * 0.550 - tile.dy }], [go + 645, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    // Glass and brass, from the ceiling; it comes down as far as it is needed.
    const long = mouth.y - top + b.view.height * 0.550;
    const pipe = b.prop(`<svg viewBox="0 0 80 ${Math.round((long / wide) * 80 + 50)}" preserveAspectRatio="xMidYMax meet" overflow="visible" aria-hidden="true">${(() => { const end = Math.round((long / wide) * 80 + 50); return `<path d="M12 0 H68 V${end - 46} H12 Z" fill="#a4dcec" fill-opacity="0.550" ${S}/><path d="M23 0 V${end - 50}" stroke="#fff" stroke-width="5" opacity="0.800"/>${range(Math.ceil(end / 170), (one) => `<path d="M6 ${end - 130 - one * 170} H74 V${end - 108 - one * 170} H6 Z" fill="#e0a43c" ${S}/>`).join('')}<path d="M6 ${end - 50} H74 L88 ${end - 4} H-8 Z" fill="#e0a43c" ${S}/><path d="M12 ${end - 38} L4 ${end - 12}" stroke="#fce4a4" stroke-width="5" stroke-linecap="round"/>`; })()}</svg>`, mouth.x, mouth.y + wide * 0.300 - (long + wide * 0.625) / 2, wide, long + wide * 0.625);
    pipe.style.zIndex = '5';
    track(pipe, [[packs + 300, { y: -long * 1.050 }, OUT], [sucks - 200, { y: 0 }], ...range(28, (one): Key => [sucks + one * ((ends - sucks) / 28), { x: one % 2 ? wide * 0.030 : -wide * 0.030, sx: one % 4 < 2 ? 1.040 : 0.980 }]), [ends + 50, { x: 0, sx: 1 }, IN], [5500, { y: -long * 1.100 }]]);
    // And away they go, round two corners, to wherever it says on them.
    const y = bottom - height * 0.070;
    const trunk = b.prop(`<div style="position:absolute;inset:0;box-sizing:border-box;border:3px solid ${L};border-width:3px 0;background:linear-gradient(#ffffffb0 0 22%, #a4dcec90 22%)"></div>${range(4, (one) => `<div style="position:absolute;top:-10%;height:120%;width:${(wide * 0.200).toFixed(0)}px;left:${10 + one * 26}%;background:#e0a43c;border:3px solid ${L};box-sizing:border-box;border-radius:3px"></div>`).join('')}`, b.mid.x, y, b.view.width * 1.040, wide * 0.640);
    trunk.style.zIndex = '4';
    track(trunk, [[sucks + 200, { y: height * 0.200 + b.view.height * 0.300 }, OUT], [sucks + 700, { y: 0 }], [ends + 300, { y: 0 }, IN], [5550, { y: height * 0.200 + b.view.height * 0.400 }]]);
    for (const one of range(14, (index) => index)) {
      const at = sucks + 800 + one * 190;
      const pod = b.prop(svg('0 0 60 30', `<path d="M10 3 H50 C60 3 60 27 50 27 H10 C0 27 0 3 10 3 Z" fill="${stamps[one % 4]!}" ${S}/><path d="M22 5 V25 M38 5 V25" stroke="#fff" stroke-width="4"/>`), left - (b.view.width - width) / 2 - wide, y, wide * 0.960, wide * 0.480);
      pod.style.zIndex = '4';
      track(pod, [[at, { x: 0 }], ...range(8, (beat): Key => [at + (beat + 1) * 85, { x: ((beat + 1) / 8) * (b.view.width + wide * 2), y: beat % 2 ? wide * 0.020 : -wide * 0.030, r: beat % 2 ? 2 : -2 }])]);
    }
    b.say('stamp', packs + 350, packs + 650);
    b.say('gust', sucks, sucks + 1100, sucks + 2200);
    b.say('pop', ...range(8, (one) => sucks + 400 + one * 330));
    b.say('rattle', sucks + 900, sucks + 1700, sucks + 2500);
    b.say('clank', sucks - 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4d8f0, #fcecc4 68%)');
    const sun = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="25" fill="#fff4b4"/></svg>', w * 0.220, h * 0.170, h * 0.170, p.floor - h * 0.640);
    sun.style.zIndex = '1';
    const sea = p.floor - h * 0.250;
    const swell = (z: string, tone: string, up: number, beat: number, far: number) => { const waves = Math.max(3, Math.round((w * 1.300) / (h * 0.300))); const el = p.prop(`<svg viewBox="0 0 ${waves * 60} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 ${range(waves, (one) => `Q${one * 60 + 15} 0 ${one * 60 + 30} 10 T${one * 60 + 60} 12`).join(' ')} V60 H0 Z" fill="${tone}"/></svg>`, mid, w * 1.300, h * up); el.style.zIndex = z; track(el, range(Math.floor(10000 / beat) + 1, (one): Key => [one * beat, { x: one % 2 ? far : -far, y: one % 2 ? 0 : h * 0.010 }, SOFT])); };
    swell('2', '#5cb4d4', 0.330, 1300, h * 0.050);
    swell('5', '#3c94c0', 0.230, 1000, h * 0.040);
    // The beach comes to the bottle, or the bottle to the beach; at sea one cannot tell.
    const [whale, blows, lands, beach, opens, reads] = [900, 2500, 4300, 5300, 6900, 7800];
    const start = phone ? w * 0.260 : mid - h * 0.500;
    const over = phone ? w * 0.560 : mid + h * 0.050;
    const bh = h * 0.250;
    const PAPER = '<path d="M-4 -1 H5 V17 H-4 Z" fill="#fff8e0" stroke="#2c3448" stroke-width="1"/><path d="M-4 7 H5" stroke="#e8545c" stroke-width="2"/>';
    /** A flask with round shoulders, 40 x 50 about its middle: wide, with a short neck. */
    const FLASK = (cork: boolean, paper = true) => `<g>${paper ? PAPER : ''}<path d="M-6 -20 H6 V-12 C16 -8 17 0 17 6 V18 C17 23 -17 23 -17 18 V6 C-17 0 -16 -8 -6 -12 Z" fill="#8cd8b4" fill-opacity="0.620" stroke="#2c3448" stroke-width="2" stroke-linejoin="round"/><path d="M-11 2 V13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${cork ? '<path d="M-5 -26 H5 L4 -18 H-4 Z" fill="#c8945c" stroke="#2c3448" stroke-width="1.600" stroke-linejoin="round"/>' : ''}</g>`;
    const bottle = p.prop(svg('-24 -30 48 56', FLASK(true)), start, bh * 0.857, bh, sea + h * 0.100);
    bottle.style.zIndex = '4';
    bottle.style.transformOrigin = '50% 60%';
    const jet = h * 0.340;
    const catX = phone ? w * 0.720 : mid + h * 0.560;
    const tall = h * (phone ? 0.440 : 0.500);
    const found = catX - tall * 0.360;
    track(bottle, [[0, { x: -start - bh, r: -30 }, SOFT], [700, { x: -bh * 0.300, r: 22, y: h * 0.010 }, SOFT], [1400, { x: 0, r: -20, y: -h * 0.010 }, SOFT], [2000, { x: (over - start) * 0.600, r: 16, y: h * 0.010 }, SOFT], [blows, { x: over - start, r: -8, y: 0 }, OUT], [blows + 450, { y: -jet, r: 20 }, SOFT], [blows + 750, { y: -jet * 0.900, r: -20 }, SOFT], [blows + 1050, { y: -jet, r: 20 }, SOFT], [blows + 1350, { y: -jet * 0.900, r: -10 }, IN], [lands, { y: h * 0.020, r: 30 }, SOFT], [beach, { r: -20, y: -h * 0.010 }, SOFT], [beach + 700, { x: (over + found) / 2 - start, r: 16, y: 0 }, SOFT], [opens - 300, { x: found - start, r: 10, y: h * 0.040 }], [opens - 299, { o: 0 }]]);
    const body = p.prop(svg('0 0 260 120', `<path d="M214 66 C228 50 222 30 208 22 C228 20 240 32 240 44 C246 32 256 28 260 32 C258 52 244 68 232 84 Z" fill="#4c6cac" ${S}/><path d="M6 78 C6 34 60 14 116 22 C168 28 196 52 224 66 L232 84 C190 112 80 124 40 112 C18 106 6 94 6 78 Z" fill="#5c7cbc" ${S}/><path d="M8 84 C40 98 96 98 128 90 C120 112 78 118 44 112 C24 108 10 98 8 84 Z" fill="#dce8f8" ${S}/><circle cx="52" cy="70" r="6" fill="#fff" ${S}/><circle cx="51" cy="70" r="2.600" fill="${L}"/><path d="M64 94 v14 M80 95 v16 M96 94 v15" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/><path d="M128 88 C140 98 160 108 168 104 C166 92 152 84 138 82 Z" fill="#4c6cac" ${S}/>`), over + h * 0.060, h * 0.660, h * 0.305, sea + h * 0.190);
    body.style.zIndex = '3';
    track(body, [[whale, { y: h * 0.340, r: 4 }, OUT], [blows - 300, { y: 0, r: 0 }, SOFT], [blows - 60, { y: h * 0.015 }, OUT], [blows + 100, { y: -h * 0.010 }], [blows + 1300, { y: 0 }, IN], [lands + 200, { y: h * 0.070, x: -h * 0.060, r: -5 }, IN], [lands + 1100, { y: h * 0.420, x: -h * 0.200, r: -14 }], [lands + 1101, { o: 0 }]]);
    const water = p.prop(svg('0 0 100 150', '<path d="M42 150 C44 100 40 70 20 52 C4 38 10 22 24 24 C30 8 46 10 50 22 C54 10 70 8 76 24 C90 22 96 38 80 52 C60 70 56 100 58 150 Z" fill="#dcf4fc" stroke="#5cb4d4" stroke-width="3" stroke-linejoin="round"/><path d="M50 140 V40 M42 80 C40 62 34 52 28 44 M58 80 C60 62 66 52 72 44" fill="none" stroke="#8cd4ec" stroke-width="3.400" stroke-linecap="round"/>'), over, jet * 0.700, jet * 1.050, sea - h * 0.030);
    water.style.zIndex = '3';
    track(water, [[blows, { sy: 0, o: 1 }, OUT], [blows + 450, { sy: 1 }], ...range(6, (one): Key => [blows + 550 + one * 130, { sy: one % 2 ? 1 : 0.900, sx: one % 2 ? 1 : 1.080 }]), [blows + 1350, { sy: 0.900, sx: 1 }, IN], [lands - 60, { sy: 0 }]]);
    const sandW = phone ? w * 0.900 : w / 2 + h * 0.060;
    const sandX = w - sandW / 2 + 4;
    const sand = p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C20 34 60 14 110 12 C150 10 180 6 200 4 V60 Z" fill="#f4dca4" stroke="#2c3448" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>', sandX, sandW, h * 0.300);
    sand.style.zIndex = '6';
    const comes = sandW + h * 0.050;
    track(sand, [[beach - 700, { x: comes }, OUT], [beach + 500, { x: 0 }]]);
    // It walks here each morning, in case. One would think that one time it is worth it.
    const coat = catCoat(6);
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const small = (html: string, x: number, y: number, r: number, s = 0.560) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${html}</g>`;
    const pose = (mood: 'calm' | 'happy', front: 'left' | 'right' | 'none', arms: Arms, thing = '') => { const cat = p.prop(catSitSvg(6, mood, 'up', { front }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${arms.length ? catHold(coat, thing, arms as never) : ''}</svg>`), catX, tall * 0.780, tall, p.floor - h * 0.100); cat.style.zIndex = '7'; return cat; };
    const LETTER = '<path d="M-17 -12 H17 V13 H-17 Z" fill="#fff8e0" stroke="#2c3448" stroke-width="1.600" stroke-linejoin="round"/><path d="M-12 -6 H4 M-12 -1 H10 M-12 4 H0" stroke="#8c94a8" stroke-width="1.600" stroke-linecap="round"/><path d="M9 11 C4 7 5 3 7.500 3.500 C8.500 3.500 9 5 9 5 C9 5 9.500 3.500 10.500 3.500 C13 3 14 7 9 11 Z" fill="#e8545c"/>';
    const [waits, holds, pulls, glad] = [pose('calm', 'right', [[-1, [16, 50]]]), pose('calm', 'none', [[-1, [16, 44]], [1, [33, 42]]], small(FLASK(true), 25, 44, 8, 0.680)), pose('calm', 'none', [[-1, [15, 46]], [1, [39, 24]]], small(FLASK(false), 21, 46, -10, 0.680) + '<path d="M36 19 H43 L42 26 H37 Z" fill="#c8945c" stroke="#2c3448" stroke-width="1.300" stroke-linejoin="round"/>'), pose('happy', 'none', [[-1, [10, 40]], [1, [40, 40]]], small(LETTER, 25, 42, -3, 0.900))];
    track(waits!, [[beach - 700, { x: comes }, OUT], [beach + 500, { x: 0 }], [opens - 299, { o: 1 }], [opens - 298, { o: 0 }]]);
    track(holds!, [[opens - 299, { o: 0 }], [opens - 298, { o: 1 }, OUT], [opens - 160, { y: -h * 0.020 }, IN], [opens, { y: 0 }], [opens + 120, { r: -3 }], [opens + 220, { r: 3 }], [opens + 320, { r: -3 }], [opens + 400, { r: 0, o: 1 }], [opens + 401, { o: 0 }]]);
    track(pulls!, [[opens + 400, { o: 0 }], [opens + 401, { o: 1 }, OUT], [opens + 500, { r: 6 }, SOFT], [opens + 700, { r: 0 }], [reads, { o: 1 }], [reads + 1, { o: 0 }]]);
    track(glad!, [[reads, { o: 0 }], [reads + 1, { o: 1 }], ...range(5, (one): Key => [reads + 300 + one * 380, { r: one % 2 ? 3 : -3 }, SOFT])]);
    // What it says. It was written for whoever finds it, which makes it for them.
    const pw = Math.min(w * 0.560, h * 0.520);
    const page = p.prop(svg('0 0 120 90', `<path d="M4 8 C30 2 90 14 116 6 V82 C90 90 30 78 4 86 Z" fill="#fff8e0" ${S}/><path d="M18 24 h40 M18 34 h56 M18 44 h34" stroke="#8c94a8" stroke-width="3.400" stroke-linecap="round"/><g transform="translate(88 54)" fill="#5c7cbc"><ellipse cx="0" cy="8" rx="11" ry="9"/><circle cx="-13" cy="-3" r="4.600"/><circle cx="-5" cy="-9" r="4.800"/><circle cx="5" cy="-9" r="4.800"/><circle cx="13" cy="-3" r="4.600"/></g><path d="M34 76 C20 67 22 57 28 58 C32 58 34 62 34 62 C34 62 36 58 40 58 C46 57 48 67 34 76 Z" fill="#e8545c"/>`), phone ? w * 0.380 : mid - h * 0.200, pw, pw * 0.750, p.floor - h * 0.400);
    page.style.zIndex = '8';
    track(page, [[reads + 100, { s: 0, x: (catX - (phone ? w * 0.380 : mid - h * 0.200)) * 0.800, y: h * 0.200, r: 20 }, OUT], [reads + 550, { s: 1, x: 0, y: 0, r: -4 }, SOFT], [reads + 1200, { r: 2 }, SOFT], [9800, { r: -3 }]]);
    p.say('splash', 200, lands, whale + 500);
    p.say('gust', blows);
    p.say('oar', 1200, beach);
    p.say('squeak', opens + 120, opens + 260);
    p.say('pop', opens + 400);
    p.voice('cow', whale + 700, 0.450, 0.300);
    p.voice('meow4', opens - 250, 1, 0.450);
    p.voice('purr', reads + 700);
  }],
  show: { shapes: ['paper', 'heart', 'bubble'], colors: ['#e8545c', '#5c7cbc', '#f4dca4', '#8cd8b4'] },
};
export default day;
