/** Festivus: the tiles are told, one by one, how they have disappointed everybody, and slink away; a plain pole, two wrestlers in slippers, and grandmother has him down before the soup is cold. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#34303c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const [wakes, tells, storms] = [80, 700, 3700];
    // Every square gets a face to be sorry with, and then something to be sorry for.
    const order = [...b.tiles].sort((one, two) => two.row - one.row || one.col - two.col);
    const cs = Math.min(width * 0.500, height * 0.440);
    const uncle = (mood: 'calm' | 'scared', points: boolean) => { const el = b.prop(catSitSvg(1, mood, points ? 'flat' : 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M13 32 C20 37 30 37 37 32 L38 39 C30 44 20 44 12 39 Z" fill="#a4444c" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/><path d="M14 13 L22 16 M36 13 L28 16" stroke="${L}" stroke-width="2.200" stroke-linecap="round"/>${catHold(catCoat(1), `<path d="M8 34 H20 V74 C16 78 12 72 8 76 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M10.500 39 h7 M10.500 44 h7 M10.500 49 h5 M10.500 54 h7 M10.500 59 h6 M10.500 64 h7" stroke="${L}" stroke-width="1.300"/>`, [[-1, [14, 40]], [1, points ? [46, 14] : [38, 42]]] as never)}${points ? `<ellipse cx="25" cy="28" rx="4" ry="3.600" fill="#8c2c3c" stroke="${L}" stroke-width="1.400"/>` : ''}</svg>`), b.mid.x, Math.min(b.view.height - cs * 0.500, bottom - cs * 0.250), cs * 0.780, cs); el.style.zIndex = '9'; return el; };
    const [reads, shouts] = [uncle('calm', false), uncle('calm', true)];
    const beats = 5;
    const each = (storms - tells) / beats;
    const enter: Key[] = [[200, { y: b.view.height * 0.600, o: 1 }, OUT], [560, { y: 0 }]];
    track(reads, [...enter, ...range(beats, (one): Key[] => [[tells + one * each, { o: 1 }], [tells + one * each + 1, { o: 0 }], [tells + one * each + each * 0.620, { o: 0 }], [tells + one * each + each * 0.620 + 1, { o: 1, r: 3 }]]).flat(), [storms, { o: 1, r: 0 }], [storms + 1, { o: 0 }]]);
    track(shouts, [[0, { o: 0 }], ...range(beats, (one): Key[] => [[tells + one * each, { o: 0, r: 0 }], [tells + one * each + 1, { o: 1 }, OUT], [tells + one * each + 90, { r: one % 2 ? 9 : -9, y: -cs * 0.050 }, SOFT], [tells + one * each + 260, { r: one % 2 ? 4 : -4, y: 0 }], [tells + one * each + each * 0.620, { o: 1 }], [tells + one * each + each * 0.620 + 1, { o: 0 }]]).flat(), [storms, { o: 0 }], [storms + 1, { o: 1, y: 0 }], ...range(8, (one): Key => [storms + 60 + one * 100, { r: one % 2 ? 10 : -10, y: one % 2 ? 0 : -cs * 0.050 }]), [5000, { r: 0, y: 0 }, IN], [5450, { y: b.view.height * 0.700 }]]);
    for (const one of range(beats + 2, (index) => index)) { const at = one < beats ? tells + one * each : storms + (one - beats) * 380; const size = Math.min(width * 0.340, 120); const word = b.prop(svg('0 0 120 80', `<path d="M10 14 L30 18 L38 4 L56 14 L76 4 L84 17 L110 12 L102 32 L116 44 L100 52 L104 70 L82 62 L66 76 L54 62 L30 72 L30 56 L8 54 L20 38 Z" fill="#fff" ${S}/><path d="${['M34 40 l8 -10 l8 18 l8 -18 l8 18 l8 -18 l8 10', 'M38 28 H82 M38 40 H74 M38 52 H80', 'M46 26 V44 M46 54 v1 M62 26 V44 M62 54 v1 M78 26 V44 M78 54 v1'][one % 3]!}" fill="none" stroke="#c4444c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`), b.mid.x + (one % 2 ? 1 : -1) * width * 0.240, bottom - cs * 1.050 - (one % 3) * height * 0.060, size, size * 0.667); word.style.zIndex = '8'; track(word, [[at, { o: 0, s: 0.200 }], [at + 1, { o: 1 }, OUT], [at + 130, { s: 1.150 }, SOFT], [at + 230, { s: 1 }], [at + 420, { s: 1, o: 1 }], [at + 560, { o: 0 }]]); }
    for (const [index, tile] of order.entries()) {
      const own = b.random();
      const part = index / order.length;
      const sad = cover(tile, `inset:2%;border-radius:18%;background:${['#8ca4c4', '#9cb0cc', '#7c98bc'][(tile.row + tile.col) % 3]!}`, `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M12 22 L22 18 M48 22 L38 18" stroke="${L}" stroke-width="4" stroke-linecap="round"/><circle cx="19" cy="29" r="4" fill="${L}"/><circle cx="41" cy="29" r="4" fill="${L}"/><path d="M22 46 q8 -9 16 0" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/></svg>`);
      const told = part < 0.550 ? tells + Math.floor((part / 0.550) * beats) * each + 80 + own * 180 : storms + 60 + own * 700;
      track(sad, [[told, { o: 0 }], [told + 90, { o: 1 }]]);
      const way = tile.x < b.mid.x ? -1 : 1;
      const go = told + 330 + own * 100;
      const out = way * (b.view.width * 0.550 + width * 0.300) - tile.dx * 0.300;
      track(tile.el, [[wakes, { x: 0, y: 0, r: 0 }], [told, { sy: 1 }, OUT], [told + 90, { sy: 0.720, y: b.size * 0.120, r: way * 5 }, SOFT], [go, { sy: 0.800, y: b.size * 0.120, r: way * 9 }, IN], ...range(5, (step): Key => [go + 150 + step * 150, { x: out * ((step + 1) / 6) ** 1.600, y: b.size * (step % 2 ? 0.120 : 0) + (b.view.height * 0.020 * step), r: way * (step % 2 ? 10 : 4) }, 'linear']), [go + 900, { x: out }]]);
      tile.el.style.zIndex = '4';
    }
    b.voice('meow3', tells, 0.700, 0.500);
    b.voice('meow4', tells + each * 2, 0.650, 0.500);
    b.voice('meow3', storms, 0.600, 0.600);
    b.say('stomp', ...range(beats, (one) => tells + one * each + 80));
    b.say('scuttle', tells + 500, tells + 1700, storms + 500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#dcc8a4, #ecdcc0 74%, #a87c54 74.200%, #94683f)');
    const [bows, grips, circles, throws, lands, counts, soup] = [600, 1500, 2100, 4700, 5300, 6000, 7900];
    const back = p.floor * 0.745;
    // One pole. It wants nothing hung on it, and it has said so.
    const ph = p.floor * 0.560;
    const px = phone ? w * 0.500 : mid;
    const pole = p.prop(`<div style="position:absolute;inset:0 0 2%;background:linear-gradient(90deg, #8c949c, #f4f8fc 38%, #a4acb4 70%, #747c84);border:2.500px solid ${L};border-radius:5px;box-sizing:border-box"></div>`, px, h * 0.030, ph, back + h * 0.040);
    pole.style.zIndex = '1';
    const stand = p.prop(svg('0 0 100 24', `<path d="M42 2 H58 L96 20 H4 Z" fill="#a4acb4" ${S}/>`), px, h * 0.160, h * 0.038, back + h * 0.045);
    stand.style.zIndex = '1';
    const shine = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 L23 17 L39 20 L23 23 L20 39 L17 23 L1 20 L17 17 Z" fill="#fff"/></svg>', px - h * 0.004, h * 0.070, h * 0.070, back - ph * 0.780);
    shine.style.zIndex = '1';
    shine.style.transformOrigin = '50% 50%';
    track(shine, [[0, { s: 0, r: 0 }], ...range(4, (one): Key[] => [[900 + one * 2300, { s: 0, r: 0 }, OUT], [1100 + one * 2300, { s: 1, r: 45 }, IN], [1350 + one * 2300, { s: 0, r: 90 }]]).flat()]);
    const rug = p.prop(svg('0 0 240 50', `<ellipse cx="120" cy="25" rx="116" ry="22" fill="#a4444c" ${S}/><ellipse cx="120" cy="25" rx="96" ry="16" fill="none" stroke="#fcdc8c" stroke-width="4"/>`), mid, phone ? w * 0.980 : h * 1.250, h * 0.170, p.floor - h * 0.010);
    rug.style.zIndex = '1';
    // Dinner, on a small table by the wall, giving off steam and a certain urgency.
    const tx = phone ? w * 0.160 : mid - h * 0.860;
    const tz = h * (phone ? 0.200 : 0.260);
    const table = p.prop(svg('0 0 120 110', `<path d="M20 58 V106 M100 58 V106" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M20 58 V106 M100 58 V106" stroke="#8c5834" stroke-width="6" stroke-linecap="round"/><path d="M4 48 H116 V60 H4 Z" fill="#b4784c" ${S}/><path d="M30 22 H90 C90 40 80 49 60 49 C40 49 30 40 30 22 Z" fill="#fff" ${S}/><ellipse cx="60" cy="22" rx="30" ry="6" fill="#e8843c" ${S}/><path d="M72 20 L92 4" stroke="#a4acb4" stroke-width="5" stroke-linecap="round"/>`), tx, tz, tz * 0.917, back + h * 0.030);
    table.style.zIndex = '1';
    for (const one of range(3, (index) => index)) { const steam = p.prop('<svg viewBox="0 0 30 60" aria-hidden="true"><path d="M15 57 C4 46 26 38 15 27 C5 18 22 12 16 3" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>', tx + (one - 1) * tz * 0.140, tz * 0.120, tz * 0.240, back + h * 0.030 - tz * 0.760); steam.style.zIndex = '1'; track(steam, range(6, (beat): Key[] => [[one * 420 + beat * 1500, { o: 0, y: h * 0.010 }], [one * 420 + beat * 1500 + 350, { o: 0.900 }, SOFT], [one * 420 + beat * 1500 + 1300, { o: 0, y: -h * 0.070 }]]).flat()); }
    const tall = h * (phone ? 0.330 : 0.410);
    const small = tall * 0.860;
    const ground = p.floor - h * 0.045;
    const SLIPPERS = (hue: string) => `<path d="M12 58 C12 52 24 52 25 60 L25 63 H11 Z M26 60 C27 52 38 52 39 58 L40 63 H26 Z" fill="${hue}" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><circle cx="16" cy="56.500" r="2.600" fill="#fff" stroke="${L}" stroke-width="1"/><circle cx="34" cy="56.500" r="2.600" fill="#fff" stroke="${L}" stroke-width="1"/>`;
    // She is as old as the pole. He has been to a gymnasium.
    const GRAN = `<circle cx="25" cy="3" r="5.500" fill="#dcdce4" stroke="${L}" stroke-width="1.500"/><g fill="none" stroke="${L}" stroke-width="1.500"><circle cx="19.500" cy="20" r="4.600"/><circle cx="30.500" cy="20" r="4.600"/><path d="M24 20 h2"/></g><path d="M12 33 C20 38 30 38 38 33 L42 44 C30 49 20 49 8 44 Z" fill="#b48cc4" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>${SLIPPERS('#f49cb4')}`;
    const LAD = `<path d="M11 13 C18 8 32 8 39 13 L39 17 C32 12 18 12 11 17 Z" fill="#e8543c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/>${SLIPPERS('#5c9cd4')}`;
    const make = (who: 'gran' | 'lad', mood: 'calm' | 'happy' | 'scared', paw?: [number, [number, number]]) => { const paint = who === 'gran' ? 4 : 0; const size = who === 'gran' ? small : tall; const el = p.prop(catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up', paw ? { front: paw[0] > 0 ? 'left' : 'right' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${who === 'gran' ? GRAN : LAD}${paw ? catHold(catCoat(paint), '', [paw] as never) : ''}</svg>`), mid, size * 0.780, size, ground); el.style.zIndex = who === 'gran' ? '6' : '5'; return el; };
    const wide = phone ? w * 0.300 : h * 0.420;
    const hold = tall * 0.330;
    const [granBows, granHolds, granWins] = [make('gran', 'calm'), make('gran', 'calm', [1, [50, 26]]), make('gran', 'happy', [-1, [4, 12]])];
    const [ladBows, ladHolds, ladFlies] = [make('lad', 'happy'), make('lad', 'calm', [-1, [0, 34]]), make('lad', 'scared')];
    track(granBows, [[0, { x: -wide }], [bows, { r: 0 }, SOFT], [bows + 250, { r: 12 }, SOFT], [bows + 550, { r: 0 }], [grips - 250, { x: -wide }, IN], [grips, { x: -hold, o: 1 }], [grips + 1, { o: 0 }]]);
    track(ladBows, [[0, { x: wide }], [bows, { r: 0 }, SOFT], [bows + 250, { r: -12 }, SOFT], [bows + 550, { r: 0 }], [grips - 250, { x: wide }, IN], [grips, { x: hold, o: 1 }], [grips + 1, { o: 0 }]]);
    // Round they go. There is a good deal of breathing. She looks at the soup.
    const shove = range(13, (one): readonly [number, number] => [circles + one * 200, Math.sin(one * 0.900) * wide * 0.350]);
    track(granHolds, [[grips, { o: 0, x: -hold }], [grips + 1, { o: 1 }], ...shove.map(([at, x], one): Key => [at, { x: x - hold, r: one % 2 ? 9 : 5 }, SOFT]), [throws - 100, { x: -hold, r: -10 }, IN], [throws + 180, { x: -hold * 0.600, r: 16 }, SOFT], [lands, { x: hold * 0.200, r: 0, o: 1 }], [lands + 1, { o: 0 }]]);
    track(ladHolds, [[grips, { o: 0, x: hold }], [grips + 1, { o: 1 }], ...shove.map(([at, x], one): Key => [at, { x: x + hold, r: one % 2 ? -5 : -9 }, SOFT]), [throws, { x: hold, r: -4, o: 1 }], [throws + 1, { o: 0 }]]);
    const lies = { x: phone ? w * 0.120 : h * 0.160, y: -tall * 0.160 };
    ladFlies.style.transformOrigin = '50% 60%';
    track(ladFlies, [[throws, { o: 0, x: hold, y: 0, r: -4 }], [throws + 1, { o: 1 }, OUT], [throws + 300, { x: -hold * 0.200, y: -h * 0.300, r: -190 }, IN], [lands, { x: lies.x, y: tall * 0.180, r: -450 }, OUT], [lands + 120, { y: tall * 0.120 }, IN], [lands + 240, { y: tall * 0.180 }], ...range(8, (one): Key => [counts + one * 200, { r: -450 + (one % 2 ? 3 : -3) }]), [counts + 1700, { r: -450 }]]);
    track(granWins, [[lands, { o: 0, x: hold * 0.200, y: 0 }], [lands + 1, { o: 1 }, OUT], [lands + 260, { x: lies.x * 0.600, y: -h * 0.200 }, IN], [lands + 520, { x: lies.x, y: -tall * 0.300 }, OUT], [lands + 640, { sy: 0.900 }, SOFT], [lands + 800, { sy: 1 }], ...range(12, (one): Key => [counts + 200 + one * 290, { r: one % 2 ? 4 : -4 }, SOFT])]);
    for (const one of range(3, (index) => index)) { const at = counts + one * 480; const star = p.prop(svg('0 0 60 60', `<path d="M30 3 L37 21 L57 22 L41 34 L47 54 L30 43 L13 54 L19 34 L3 22 L23 21 Z" fill="#fcdc5c" ${S}/>`), mid + lies.x + (one - 1) * h * 0.130, h * 0.090, h * 0.090, ground - tall * 0.300 - small * 1.030 - (one === 1 ? h * 0.030 : 0)); star.style.zIndex = '7'; star.style.transformOrigin = '50% 50%'; track(star, [[at, { s: 0, r: -90, o: 1 }, OUT], [at + 180, { s: 1.250, r: 10 }, SOFT], [at + 320, { s: 1, r: 0 }]]); }
    const bell = p.prop(svg('0 0 60 40', `<path d="M6 32 C6 4 54 4 54 32 Z" fill="#fcc43c" ${S}/><path d="M2 32 H58 V38 H2 Z" fill="#a4acb4" ${S}/><circle cx="30" cy="6" r="4" fill="#fcc43c" ${S}/>`), tx + tz * 0.360, tz * 0.240, tz * 0.160, back + h * 0.030 - tz * 0.460);
    bell.style.zIndex = '1';
    track(bell, [[soup, { r: 0 }], ...range(6, (one): Key => [soup + one * 60, { r: one % 2 ? 9 : -9 }]), [soup + 400, { r: 0 }]]);
    p.say('beam', 1000);
    p.say('stomp', grips, circles + 600, circles + 1400);
    p.voice('meow3', circles + 300, 0.750, 0.400);
    p.voice('trill1', circles + 1300, 0.800, 0.400);
    p.say('whoosh', throws + 50);
    p.say('thud', lands);
    p.say('drum-slap', counts, counts + 480, counts + 960);
    p.say('jingle', soup, soup + 200);
    p.voice('purr', soup + 500, 0.800, 0.600);
  }],
  show: { shapes: ['star', 'dot', 'spark'], colors: ['#d4dce4', '#a4444c', '#fcdc5c', '#5c9cd4'] },
};
export default day;
