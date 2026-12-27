/** Do Something Nice Day: someone holds the door, and the tiles go through, each holding it for the next, forever; a coin is put in another's meter, and the kindness goes round the block and comes back as cake. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#38303c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [opens, goes, ends] = [100, 800, 4650];
    // The door has stood here since this morning. So has the one who holds it.
    const dh = Math.min(height * 0.520, width * 0.860);
    const dw = dh * 0.560;
    const foot = bottom - height * 0.020;
    const frame = b.prop(svg('0 0 100 170', `<path d="M4 168 V4 H96 V168 Z" fill="#c8744c" ${S}/><path d="M14 168 V14 H86 V168 Z" fill="#fff0b4" ${S}/><path d="M14 168 L40 120 H60 L86 168 Z" fill="#f8dc84"/>`), b.mid.x, foot - dh / 2, dw, dh);
    frame.style.zIndex = '3';
    const leaf = b.prop(`<svg viewBox="0 0 72 156" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H70 V154 H2 Z" fill="#4c8c7c" ${S}/><path d="M12 14 H60 V66 H12 Z M12 82 H60 V142 H12 Z" fill="#5ca48c" ${S}/><circle cx="60" cy="75" r="5" fill="#f8d45c" ${S}/></svg>`, b.mid.x, foot - dh * 0.460, dw * 0.720, dh * 0.916);
    leaf.style.zIndex = '6';
    leaf.style.transformOrigin = '0 50%';
    for (const el of [frame]) track(el, [[opens, { s: 0, o: 1 }, OUT], [opens + 350, { s: 1 }], [ends + 350, { s: 1 }, IN], [5450, { s: 0 }]]);
    frame.style.transformOrigin = '50% 100%';
    const waves = 11;
    const each = (ends - goes) / waves;
    track(leaf, [[opens, { s: 0, sx: 1 }, OUT], [opens + 350, { s: 1, sx: 1 }], [goes - 250, { sx: 1 }, SOFT], [goes, { sx: 0.180 }], ...range(waves, (one): Key[] => [[goes + one * each + each * 0.350, { sx: 0.340 }, SOFT], [goes + one * each + each * 0.700, { sx: 0.160 }, SOFT]]).flat(), [ends + 60, { sx: 0.200 }, IN], [ends + 330, { sx: 1 }], [ends + 350, { s: 1 }, IN], [5450, { s: 0 }]]);
    // "After you." "No, after you." It goes surprisingly fast like that.
    const count = b.tiles.length;
    const sorted = b.tiles.map((tile) => ({ tile, far: Math.hypot(tile.dx, foot - dh * 0.300 - tile.y) })).sort((one, two) => one.far - two.far);
    const gate = { x: b.mid.x, y: foot - b.size * 0.600 };
    for (const [index, { tile }] of sorted.entries()) {
      const wave = Math.min(waves - 1, Math.floor((index / count) * waves));
      const holder = index % Math.ceil(count / waves) === 0;
      const go = goes + wave * each + ((index * 0.618) % 1) * each * 0.350;
      const side = tile.dx < 0 ? -1 : 1;
      const wait = { x: gate.x - tile.x + side * dw * 0.660, y: gate.y - tile.y };
      const through: Key[] = [[go + 520, { x: gate.x - tile.x, y: gate.y - tile.y, s: 0.850 }, SOFT], [go + 700, { y: gate.y - tile.y - dh * 0.180, s: 0.350 }], [go + 740, { o: 0 }]];
      // Every so often one stops beside the door, nods, and is only then let go.
      track(tile.el, [[go, { x: 0, y: 0, s: 1, r: 0 }, IN], [go + 300, { ...wait, r: side * 10 }], ...(holder ? [[go + 360, { ...wait, r: side * -12 }] as Key, [go + 440, { ...wait, r: side * 10 }] as Key] : []), ...through]);
      tile.el.style.zIndex = '5';
    }
    b.say('squeak', goes - 200, goes + 1300, goes + 2600);
    b.say('hop', ...range(waves, (one) => goes + one * each + 300));
    b.say('stamp', ends + 330);
    b.voice('meow4', 1900, 1.100, 0.350);
    b.voice('trill1', 3300, 1.100, 0.350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#b4dcf0, #fcecd0 72%)');
    const houses = phone ? 4 : 9;
    for (const one of range(houses, (index) => index)) {
      const hw = (w / houses) * 1.010;
      const tall = h * (0.440 + ((one * 0.618) % 1) * 0.120);
      p.prop(`<svg viewBox="0 0 100 130" preserveAspectRatio="none" aria-hidden="true"><path d="M2 130 V${one % 2 ? 22 : 10} ${one % 2 ? 'L50 2 L98 22' : 'H98'} V130 Z" fill="${['#f4b48c', '#c4d8a4', '#a4c8dc', '#f0ccdc', '#ecd48c'][one % 5]!}" ${S}/><path d="M18 40 H42 V62 H18 Z M58 40 H82 V62 H58 Z" fill="#fff" ${S}/><path d="M14 82 H86 V126 H14 Z" fill="#fff4cc" ${S}/><path d="M10 74 H90 L94 88 H6 Z" fill="${['#e8545c', '#4c9c7c', '#f0a43c', '#5c7cc4', '#a45c9c'][one % 5]!}" ${S}/></svg>`, (one + 0.500) * (w / houses), hw, tall, p.floor - h * 0.190).style.zIndex = '1';
    }
    p.prop('', mid, w * 1.020, h * 0.200).style.cssText += `;background:linear-gradient(#e4dcd4 0 38%, #8c8894 38%);border-top:3px solid ${L};box-sizing:border-box;z-index:2`;
    // Four of a street; they know each other by sight.
    const cast = phone ? [0, 1, 3] : [0, 1, 3, 4];
    const tall = h * (phone ? 0.300 : 0.360);
    const step = phone ? w * 0.310 : Math.min(w * 0.235, h * 0.560);
    const foot = p.floor - h * 0.110;
    const x = (one: number) => mid + (one - (cast.length - 1) / 2) * step + (phone ? w * 0.020 : 0);
    const starts = 700;
    const each = phone ? 1750 : 1350;
    const home = starts + cast.length * each;
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const COIN = '<circle cx="0" cy="0" r="5" fill="#fcd048" stroke="#38303c" stroke-width="1.500"/><path d="M0 -2.400 V2.400" stroke="#a8741c" stroke-width="1.400"/>';
    const FLOWER = '<path d="M0 12 V0" stroke="#4c9c4c" stroke-width="2.400" stroke-linecap="round"/><circle cx="0" cy="-4" r="6" fill="#f07ca4" stroke="#38303c" stroke-width="1.400"/><circle cx="0" cy="-4" r="2.400" fill="#fcd048"/>';
    const BROLLY = '<path d="M0 8 V-16" stroke="#38303c" stroke-width="2"/><path d="M-19 -13 C-15 -29 15 -29 19 -13 C14 -16 10 -16 6.500 -13 C3 -16 -3 -16 -6.500 -13 C-10 -16 -14 -16 -19 -13 Z" fill="#5c8cd8" stroke="#38303c" stroke-width="1.500" stroke-linejoin="round"/>';
    const CAKE = '<path d="M-12 6 H12 L10 9 H-10 Z" fill="#fff" stroke="#38303c" stroke-width="1.300" stroke-linejoin="round"/><path d="M-10 -6 H10 V6 H-10 Z" fill="#8c5438" stroke="#38303c" stroke-width="1.500"/><path d="M-10.500 -7 C-6 -11 6 -11 10.500 -7 V-2 C7 2 5 -3 2 -1 C-1 2 -4 -3 -6 -1 C-8 1 -10.500 -1 -10.500 -2 Z" fill="#ffd4dc" stroke="#38303c" stroke-width="1.300" stroke-linejoin="round"/><path d="M0 -10 V-17" stroke="#4c9ce0" stroke-width="2.400" stroke-linecap="round"/><path d="M0 -22 C3 -19 2 -17 0 -17 C-2 -17 -3 -19 0 -22 Z" fill="#fcb43c"/>';
    const gifts = phone ? [COIN, FLOWER, CAKE] : [COIN, FLOWER, BROLLY, CAKE];
    const heart = (at: number, from: number, till: number, up = 0) => { const el = p.prop('<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 33 C4 22 2 12 6 6 C11 0 18 3 20 9 C22 3 29 0 34 6 C38 12 36 22 20 33 Z" fill="#f0547c" stroke="#38303c" stroke-width="2.400" stroke-linejoin="round"/></svg>', from, h * 0.055, h * 0.050, foot - tall * 1.080 - up); el.style.zIndex = '8'; track(el, [[at, { s: 0, o: 1 }, OUT], [at + 150, { s: 1.200 }], ...range(6, (one): Key => { const part = (one + 1) / 6; return [at + 150 + part * 500, { x: (till - from) * part, y: -4 * part * (1 - part) * h * 0.070, s: 1 }]; }), [at + 760, { s: 0 }]]); };
    for (const [one, paint] of cast.entries()) {
      const coat = catCoat(paint);
      const at = starts + one * each;
      const gives = at + each * 0.450;
      const pose = (mood: 'calm' | 'happy', arms: Arms, thing = '') => { const cat = p.prop(catSitSvg(paint, mood, 'up', { front: arms.length > 1 ? 'none' : 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${arms.length ? catHold(coat, thing, arms as never) : ''}</svg>`), x(one), tall * 0.780, tall, foot); cat.style.zIndex = '5'; return cat; };
      const hold = (html: string, dx: number, dy: number) => `<g transform="translate(${dx} ${dy})">${html}</g>`;
      const gift = gifts[one]!;
      const [rest, has, offers, glad] = [pose('calm', [[1, [35, 50]]]), pose('happy', [[-1, [18, 40]], [1, [32, 40]]], hold(gift, 25, 34)), pose('happy', [[1, [47, 28]]], hold(gift, 48, 22)), pose('happy', [[1, [35, 50]]])];
      const got = one ? at - 80 : 0;
      track(rest, one ? [[0, { o: 1 }], [got, { o: 1 }], [got + 1, { o: 0 }]] : [[0, { o: 0 }]]);
      track(has, [...(one ? [[got, { o: 0 }] as Key, [got + 1, { o: 1 }, OUT] as Key, [got + 140, { y: -h * 0.030 }, IN] as Key, [got + 280, { y: 0 }] as Key] : [[0, { o: 1 }] as Key]), [gives, { o: 1, r: 0 }], [gives + 1, { o: 0 }]]);
      track(offers, [[gives, { o: 0 }], [gives + 1, { o: 1 }], [gives + 200, { r: 5 }, SOFT], [at + each - 90, { r: 5, o: 1 }], [at + each - 89, { o: 0 }]]);
      const from = at + each - 90;
      // What is given is not less for having been given. It is the only thing like that.
      if (one) track(glad, [[from, { o: 0 }], [from + 1, { o: 1 }], ...range(Math.max(0, Math.floor((9850 - from) / 330)), (beat): Key => [from + 200 + beat * 330, { r: beat % 2 ? 3 : -3 }, SOFT])]);
      else {
        track(glad, [[from, { o: 0 }], [from + 1, { o: 1 }], [home + 650, { o: 1 }], [home + 651, { o: 0 }]]);
        const cake = pose('happy', [[-1, [15, 44]], [1, [35, 44]]], hold(CAKE, 25, 37));
        track(cake, [[home + 650, { o: 0 }], [home + 651, { o: 1 }, OUT], [home + 800, { y: -h * 0.050 }, IN], [home + 960, { y: 0 }], ...range(5, (beat): Key => [home + 1200 + beat * 300, { r: beat % 2 ? 4 : -4 }, SOFT])]);
      }
      if (one < cast.length - 1) heart(at + each - 700, x(one) + tall * 0.200, x(one + 1));
      p.say('pop', at + each - 80);
      p.voice(['meow4', 'trill1', 'meow1', 'trill2'][one] as never, at + each + 60, 1, 0.350);
    }
    // The meter is not even theirs. It had two minutes left.
    const meter = p.prop(svg('0 0 50 130', `<path d="M20 128 V52 H30 V128 Z" fill="#8c98a8" ${S}/><path d="M6 52 V24 C6 0 44 0 44 24 V52 Z" fill="#5c7c9c" ${S}/><path d="M13 26 C13 10 37 10 37 26 Z" fill="#fff" ${S}/><path class="hand" d="M25 25 L16 20" stroke="#e8443c" stroke-width="3" stroke-linecap="round" style="transform-origin:25px 25px"/><path d="M20 38 h10" stroke="#fcd048" stroke-width="5" stroke-linecap="round"/>`), x(0) + tall * (phone ? 0.480 : 0.560), tall * 0.290, tall * 0.754, foot - h * 0.010);
    meter.style.zIndex = '4';
    meter.querySelector('.hand')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(120deg)' }], { delay: starts + each - 300, duration: 400, easing: 'ease-out', fill: 'both' });
    // Out at the right, round the block, and in again at the left.
    const last = cast.length - 1;
    heart(home - 700, x(last) + tall * 0.200, w + h * 0.100);
    heart(home, -h * 0.060, x(0));
    const bell = home + 700;
    p.say('coin', starts + each - 320);
    p.say('jingle', bell);
    p.voice('purr', bell + 700);
  }],
  show: { shapes: ['heart', 'flower', 'coin'], colors: ['#f0547c', '#fcd048', '#5c8cd8', '#ffd4dc'] },
};
export default day;
