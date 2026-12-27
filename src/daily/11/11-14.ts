/** American Teddy Bear Day: teddy bears sit up, link arms, and slide off the bed with the blanket and the board; the bears have a picnic at midnight, and at dawn each lies as it was, with crumbs. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#443028';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const FURS = [['#c89058', '#f0d0a4'], ['#8c6448', '#d4b08c'], ['#e8c8a0', '#fff0d8'], ['#a4a0b4', '#e0dce8'], ['#d88c8c', '#f8d4cc']] as const;
type Look = 'awake' | 'glad' | 'asleep';
/** A teddy's head, 60 x 52. */
const HEAD = (one: number, look: Look) => { const [fur, pale] = FURS[one % 5]!; return `<circle cx="13" cy="12" r="9" fill="${fur}" ${S}/><circle cx="47" cy="12" r="9" fill="${fur}" ${S}/><circle cx="13" cy="12" r="4.500" fill="${pale}"/><circle cx="47" cy="12" r="4.500" fill="${pale}"/><path d="M30 6 C14 6 7 18 8 29 C9 43 20 49 30 49 C40 49 51 43 52 29 C53 18 46 6 30 6 Z" fill="${fur}" ${S}/><ellipse cx="30" cy="36" rx="12" ry="9" fill="${pale}" ${S}/><path d="M26 31 H34 L30 36 Z" fill="${L}" ${S}/>${look === 'awake' ? `<circle cx="20" cy="25" r="3.400" fill="${L}"/><circle cx="40" cy="25" r="3.400" fill="${L}"/><path d="M26 40 q4 3 8 0" fill="none" ${S}/>` : look === 'glad' ? `<path d="M15 26 q5 -6 9 0 M36 26 q5 -6 9 0 M24 39 q6 6 12 0" fill="none" ${S}/>` : `<path d="M15 24 q5 4 9 0 M36 24 q5 4 9 0 M27 41 h6" fill="none" ${S}/>`}`; };
/** The rest of it, sitting, 80 x 100 with the head on; two arms and two legs. */
const BEAR = (one: number, look: Look, arms = 'M20 58 C6 62 2 74 6 82 M60 58 C74 62 78 74 74 82', extra = '') => { const [fur, pale] = FURS[one % 5]!; return svg('0 0 80 100', `<path d="${arms}" fill="none" stroke="${L}" stroke-width="17" stroke-linecap="round"/><path d="${arms}" fill="none" stroke="${fur}" stroke-width="11" stroke-linecap="round"/><path d="M40 46 C20 46 14 66 16 82 C18 96 62 96 64 82 C66 66 60 46 40 46 Z" fill="${fur}" ${S}/><ellipse cx="40" cy="74" rx="13" ry="14" fill="${pale}"/><ellipse cx="18" cy="88" rx="13" ry="10" fill="${fur}" ${S}/><ellipse cx="62" cy="88" rx="13" ry="10" fill="${fur}" ${S}/><circle cx="16" cy="88" r="5" fill="${pale}"/><circle cx="64" cy="88" r="5" fill="${pale}"/><g transform="translate(10 0)">${HEAD(one, look)}</g><path d="M40 50 L28 44 V58 Z M40 50 L52 44 V58 Z" fill="${['#e8545c', '#5c9cd4', '#5cb47c', '#fcb43c', '#a474d4'][one % 5]!}" ${S}/>${extra}`).replace('<svg ', '<svg overflow="visible" '); };

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [quilts, sits, links, slides] = [80, 1300, 2150, 3100];
    const patches = ['#e8949c', '#94bce4', '#f4dc94', '#a4d0a4', '#c8a8e0', '#fcf4e8'];
    for (const tile of b.tiles) {
      const own = b.random();
      const tone = patches[(tile.row * 2 + tile.col * 3) % 6]!;
      const patch = cover(tile, `inset:0;background:${tone}`, `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M5 5 H55 V55 H5 Z" fill="none" stroke="#fff" stroke-width="2.400" stroke-dasharray="6 5"/>${(tile.row + tile.col) % 3 ? '' : '<path d="M30 44 C16 34 16 22 23 21 C27 21 29 24 30 26 C31 24 33 21 37 21 C44 22 44 34 30 44 Z" fill="#fff" opacity="0.800"/>'}</svg>`);
      const at = quilts + (tile.row / b.rows) * 650 + own * 120;
      track(patch, [[at, { o: 0, sy: 0.300 }], [at + 30, { o: 1 }, OUT], [at + 260, { sy: 1 }]]);
      const wave = Math.sin((tile.col / b.cols) * Math.PI);
      const lag = (tile.row / b.rows) * 260;
      track(tile.el, [[links + 200 + lag, { x: 0, y: 0 }, SOFT], [slides - 200 + lag, { y: -b.size * 0.180 * wave }, SOFT], [slides + lag, { y: 0 }, IN], [slides + 700 + lag, { y: height * 0.300 + wave * b.size, x: -tile.dx * 0.060 }, 'linear'], [slides + 1500 + lag, { y: b.view.height + b.size * 2 + wave * b.size * 2, x: -tile.dx * 0.220, r: (own - 0.500) * 24 }]]);
      tile.el.style.zIndex = '4';
    }
    const count = 4;
    const size = Math.min((width * 1.040) / count, height * 0.340);
    const base = top + size * 0.900;
    for (const one of range(count, (index) => index)) {
      const x = left + (width * (one + 0.500)) / count;
      const pillow = b.prop(svg('0 0 100 60', `<path d="M10 8 C30 2 70 2 90 8 C96 20 96 42 90 54 C70 60 30 60 10 54 C4 42 4 20 10 8 Z" fill="#fff" ${S}/>`), x, base - size * 0.420, size * 1.050, size * 0.630);
      pillow.style.zIndex = '5';
      track(pillow, [[sits - 700, { s: 0, o: 1 }, OUT], [sits - 450, { s: 1.080 }, SOFT], [sits - 330, { s: 1 }], [slides + 200, { y: 0 }, IN], [slides + 1300, { y: b.view.height }]]);
      const linked = `M20 58 C8 62 0 64 -${(size * 0.060).toFixed(0)} 60 M60 58 C72 62 80 64 ${(80 + size * 0.060).toFixed(0)} 60`;
      const [lies, wakes, joined] = [b.prop(svg('0 0 60 52', HEAD(one, 'asleep')), x, base - size * 0.420, size * 0.750, size * 0.650), b.prop(BEAR(one, 'awake'), x, base - size * 0.420, size * 0.800, size), b.prop(BEAR(one, 'glad', linked), x, base - size * 0.420, size * 0.800, size)];
      for (const el of [lies, wakes, joined]) el.style.zIndex = '6';
      const at = sits + one * 130;
      track(lies, [[sits - 500 + one * 60, { s: 0, o: 1 }, OUT], [sits - 280 + one * 60, { s: 1 }], [at, { o: 1 }], [at + 1, { o: 0 }]]);
      track(wakes, [[at, { o: 0, sy: 0.600, y: size * 0.160 }], [at + 1, { o: 1 }, OUT], [at + 200, { sy: 1.120, y: -size * 0.050 }, SOFT], [at + 340, { sy: 1, y: 0 }], [links, { o: 1 }], [links + 1, { o: 0 }]]);
      track(joined, [[links, { o: 0 }], [links + 1, { o: 1 }], ...range(4, (beat): Key => [links + 200 + beat * 200, { y: beat % 2 ? 0 : -size * 0.070, r: (beat + one) % 2 ? 4 : -4 }, SOFT]), [slides, { y: -size * 0.080, r: 0 }, IN], [slides + 700, { y: height * 0.340 + Math.sin(((one + 0.500) / count) * Math.PI) * size * 0.200, r: (one - 1.500) * -5 }, 'linear'], [slides + 1550, { y: b.view.height + size, r: (one - 1.500) * -9 }]]);
    }
    b.say('swish', quilts + 100, quilts + 400);
    b.say('squeak', ...range(4, (one) => sits + 100 + one * 130));
    b.say('hop', links + 200, links + 600);
    b.say('whoosh', slides + 200);
    b.say('thud', slides + 1500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#34386c, #5c5488 80%)');
    const dawn = p.sky('linear-gradient(#f8c8b4, #fce8c8 80%)');
    const [strikes, stirs, feast, alarm, down] = [250, 900, 2200, 6600, 7400];
    track(dawn, [[alarm - 700, { o: 0 }], [alarm + 900, { o: 1 }]]);
    p.prop('', mid, w * 1.020, h * 0.200).style.cssText += `;background:#a07c6c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const px = phone ? w * 0.260 : mid - h * 0.500;
    const pane = p.prop(`<div style="position:absolute;inset:0;overflow:hidden;border:5px solid ${L};border-radius:8px;box-sizing:border-box;background:#242858"><div class="day" style="position:absolute;inset:0;background:linear-gradient(#f8a48c, #fce0a4)"></div><svg class="moon" viewBox="0 0 100 100" style="position:absolute;left:26%;top:12%;width:48%" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#fcf0c4"/><circle cx="36" cy="40" r="8" fill="#ecdc9c"/><circle cx="62" cy="62" r="10" fill="#ecdc9c"/></svg><svg class="sun" viewBox="0 0 100 100" style="position:absolute;left:22%;top:48%;width:56%" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="#fff0a4"/></svg></div><svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M50 0 V100 M0 50 H100" stroke="${L}" stroke-width="4"/></svg>`, px, h * 0.300, h * 0.300, p.floor - h * 0.560);
    pane.style.zIndex = '1';
    track(pane.querySelector('.day')!, [[alarm - 600, { o: 0 }], [alarm + 700, { o: 1 }]]);
    track(pane.querySelector('.moon')!, [[0, { y: 0 }], [alarm - 800, { y: h * 0.060 }, IN], [alarm, { y: h * 0.300 }]]);
    track(pane.querySelector('.sun')!, [[alarm - 100, { y: h * 0.200 }, OUT], [alarm + 1400, { y: 0 }]]);
    const clock = p.prop(svg('0 0 80 80', `<circle cx="40" cy="40" r="36" fill="#fff8ec" ${S}/>${range(12, (one) => `<circle cx="${(40 + Math.sin(one * 0.5236) * 28).toFixed(1)}" cy="${(40 - Math.cos(one * 0.5236) * 28).toFixed(1)}" r="1.800" fill="${L}"/>`).join('')}<path class="hour" d="M40 40 V24" stroke="${L}" stroke-width="4.600" stroke-linecap="round" style="transform-origin:40px 40px"/><path class="minute" d="M40 40 V16" stroke="#e8545c" stroke-width="3" stroke-linecap="round" style="transform-origin:40px 40px"/>`), phone ? w * 0.780 : mid + h * 0.500, h * 0.190, h * 0.190, p.floor - h * 0.660);
    clock.style.zIndex = '1';
    clock.querySelector('.minute')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(2160deg)' }], { delay: feast, duration: alarm - feast, fill: 'both' });
    clock.querySelector('.hour')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], { delay: feast, duration: alarm - feast, fill: 'both' });
    const ground = p.floor - h * 0.090;
    const cw = phone ? w * 0.960 : h * 1.350;
    const rug = p.prop(`<svg viewBox="0 0 300 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><defs><pattern id="d1114-check" width="24" height="16" patternUnits="userSpaceOnUse"><path d="M0 0 H24 V16 H0 Z" fill="#fff"/><path d="M0 0 H12 V8 H0 Z M12 8 H24 V16 H12 Z" fill="#e8747c"/></pattern></defs><path d="M40 3 H260 L297 57 H3 Z" fill="url(#d1114-check)" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, cw, h * 0.160, p.floor - h * 0.012);
    rug.style.zIndex = '2';
    track(rug, [[stirs + 200, { sx: 0, o: 1 }, OUT], [stirs + 700, { sx: 1 }], [alarm + 100, { sx: 1 }, IN], [alarm + 500, { sx: 0 }]]);
    const food = (inner: string, dx: number, big: number, at: number, bites: boolean) => { const el = p.prop(svg('0 0 80 70', inner), mid + dx, h * big, h * big * 0.875, p.floor - h * 0.060); el.style.zIndex = '6'; track(el, [[at, { s: 0, o: 1 }, OUT], [at + 200, { s: 1.150 }, SOFT], [at + 330, { s: 1 }], ...(bites ? range(3, (one): Key[] => [[feast + 1000 + one * 950, { s: 1 - one * 0.260 }], [feast + 1060 + one * 950, { s: 0.740 - one * 0.260 }]]).flat() : [[alarm, { s: 1 }] as Key]), [alarm + 60, { o: 1 }], [alarm + 160, { o: 0 }]]); };
    food(`<path d="M10 40 C10 30 70 30 70 40 V60 C70 68 10 68 10 60 Z" fill="#f0c48c" ${S}/><path d="M10 42 C10 28 70 28 70 42 C66 52 60 42 54 48 C48 54 42 44 36 50 C30 54 22 44 18 48 C14 50 10 48 10 42 Z" fill="#f8a4b4" ${S}/><circle cx="40" cy="26" r="8" fill="#e8445c" ${S}/><path d="M40 19 q2 -8 10 -10" fill="none" ${S}/>`, 0, phone ? 0.150 : 0.180, stirs + 750, true);
    food(`<path d="M16 32 H64 L60 66 H20 Z" fill="#fcc43c" ${S}/><path d="M12 22 H68 V34 H12 Z" fill="#fff4d4" ${S}/><path d="M24 44 C34 36 46 36 56 44 C50 54 30 54 24 44 Z" fill="#dc8c1c"/>`, phone ? -w * 0.220 : -h * 0.260, phone ? 0.090 : 0.120, stirs + 900, false);
    food(`<path d="M18 30 H54 V56 C54 66 18 66 18 56 Z" fill="#94bce4" ${S}/><path d="M54 36 C70 34 70 54 54 52 M28 22 q-5 -7 0 -13 M42 22 q-5 -7 0 -13" fill="none" ${S}/>`, phone ? w * 0.220 : h * 0.260, phone ? 0.090 : 0.120, stirs + 1000, false);
    // They lie where they were dropped at half past seven. It is not a uncomfortable place, if one is stuffed.
    const count = phone ? 4 : 5;
    const size = h * (phone ? 0.270 : 0.330);
    const HOLD = 'M20 58 C10 66 16 74 28 70 M60 58 C70 66 64 74 52 70';
    const SNACK = `<path d="M32 62 H48 L46 76 H34 Z" fill="#f0c48c" ${S}/><path d="M30 62 C30 54 50 54 50 62 Z" fill="#f8a4b4" ${S}/>`;
    for (const one of range(count, (index) => index)) {
      const side = one - (count - 1) / 2;
      const x = mid + side * (phone ? w * 0.200 : h * 0.330);
      const back = phone ? (one === 1 || one === 2 ? h * 0.150 : 0) : (2 - Math.abs(side)) * h * 0.045;
      const foot = ground - back + h * 0.040;
      const lie = (phone === side < 0 ? 1 : -1) * (78 + (one % 2) * 14);
      const [flop, wake, eat] = [p.prop(BEAR(one, 'asleep'), x, size * 0.800, size, foot), p.prop(BEAR(one, 'glad'), x, size * 0.800, size, foot), p.prop(BEAR(one, 'glad', HOLD, SNACK), x, size * 0.800, size, foot)];
      for (const el of [flop, wake, eat]) el.style.zIndex = back > 0.010 ? '3' : '5';
      const at = stirs + one * 110;
      const drop = down + ((one * 0.618) % 1) * 350;
      track(flop, [[0, { r: lie, o: 1, y: -size * 0.080 }], [strikes + 200, { r: lie }], [at, { o: 1 }], [at + 1, { o: 0 }], [drop + 330, { o: 0, y: -size * 0.080 }], [drop + 331, { o: 1 }], [drop + 400, { y: -size * 0.120 }, SOFT], [drop + 500, { y: -size * 0.080 }]]);
      track(wake, [[at, { o: 0, r: lie, y: -size * 0.080 }], [at + 1, { o: 1 }, OUT], [at + 260, { r: -lie * 0.120, y: 0 }, SOFT], [at + 420, { r: 0 }], ...range(3, (beat): Key => [at + 500 + beat * 150, { y: beat % 2 ? 0 : -h * 0.020 }, SOFT]), [feast, { o: 1, y: 0 }], [feast + 1, { o: 0 }], [alarm, { o: 0, r: 0 }], [alarm + 1, { o: 1 }, OUT], [alarm + 130, { y: -h * 0.050 }, IN], [alarm + 260, { y: 0 }], [drop, { r: 0 }, IN], [drop + 330, { r: lie, y: -size * 0.080, o: 1 }], [drop + 331, { o: 0 }]]);
      track(eat, [[feast, { o: 0 }], [feast + 1, { o: 1 }], ...range(13, (beat): Key => [feast + 60 + beat * 330 + one * 25, { r: beat % 2 ? 5 : -5, y: beat % 2 ? 0 : -h * 0.012 }, SOFT]), [alarm, { o: 1, r: 0, y: 0 }], [alarm + 1, { o: 0 }]]);
      const crumbs = p.prop(svg('0 0 60 20', range(7, (dot) => `<circle cx="${6 + dot * 8}" cy="${8 + ((dot * 5) % 9)}" r="${2 + (dot % 3)}" fill="#e8b478" stroke="${L}" stroke-width="1.200"/>`).join('')), x + (side < 0 ? -1 : 1) * size * 0.120, size * 0.460, size * 0.153, foot + h * 0.022);
      crumbs.style.zIndex = '7';
      track(crumbs, [[feast + 900 + one * 200, { o: 0 }], [feast + 1300 + one * 200, { o: 1 }]]);
    }
    p.say('clank', strikes, strikes + 350);
    p.say('squeak', ...range(count, (one) => stirs + 50 + one * 110));
    p.say('chomp', ...range(6, (one) => feast + 400 + one * 660));
    p.say('fiddle', feast + 200, feast + 1700, feast + 3200);
    p.say('spook', alarm);
    p.say('thud', ...range(count, (one) => down + ((one * 0.618) % 1) * 350 + 330));
    p.say('cheep', down + 1100, down + 1500);
  }],
  show: { shapes: ['heart', 'star', 'dot'], colors: ['#c89058', '#e8747c', '#94bce4', '#fcc43c'] },
};
export default day;
