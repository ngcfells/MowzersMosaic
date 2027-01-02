/** Neither Snow nor Rain Day: stamps are licked and thumped on, and the tiles are sorted into pigeonholes; a mail cat goes through sun, rain, hail and a very small dog, and the letter says hello. */
import { IN, OUT, SOFT, cover, dogSide, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c3044';
const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const [stamps, holes, sorts, leaves] = [200, 1900, 2400, 4600];
    const [cols, rows] = [4, 3];
    const rack = { w: width * 1.020, h: height * 0.460, y: bottom - height * 0.230 };
    const cell = { w: rack.w / cols, h: rack.h / rows };
    const thumps = 8;
    for (const tile of b.tiles) {
      const own = b.random();
      const strip = Math.floor(own * 799.900) % thumps;
      const at = stamps + 120 + strip * 190;
      const tone = ['#c8443c', '#3c74b8', '#4c9c5c', '#c88c2c'][Math.floor(own * 97) % 4]!;
      const letter = cover(tile, `inset:4%;background:#fffaf0;border:1px solid ${L};border-radius:2px;box-sizing:border-box`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M22 4 H37 V20 H22 Z" fill="${tone}" stroke="${L}" stroke-width="1"/><g fill="#fff" transform="translate(29.500 12.500) scale(0.080)"><path d="M0 -4 C-30 -4 -50 24 -44 44 C-39 60 -20 62 0 54 C20 62 39 60 44 44 C50 24 30 -4 0 -4 Z"/><circle cx="-34" cy="-24" r="16"/><circle cx="34" cy="-24" r="16"/><circle cx="0" cy="-44" r="16"/></g><path d="M5 26 H26 M5 33 H20" stroke="#7c84a4" stroke-width="2.600" stroke-linecap="round"/><path d="M8 5 A9 9 0 1 0 8.100 5 M17 9 H25 M17 14 H25" fill="none" stroke="#5c647c" stroke-width="1.300"/></svg>`);
      track(letter, [[at, { o: 0, s: 1.200 }], [at + 1, { o: 1 }, OUT], [at + 120, { s: 1 }]]);
      const [col, row] = [Math.floor(own * 4096) % cols, Math.floor(own * 32768) % rows];
      const spot = { x: b.mid.x - rack.w / 2 + (col + 0.500) * cell.w + (own - 0.500) * cell.w * 0.340, y: rack.y - rack.h / 2 + (row + 0.620) * cell.h };
      const go = sorts + (tile.row / b.rows) * 1200 + own * 350;
      track(tile.el, [[at, { y: 0 }, OUT], [at + 60, { y: b.size * 0.080 }], [at + 160, { y: 0 }], [go, { x: 0, y: 0, r: 0 }, SOFT], [go + 220, { x: (spot.x - tile.x) * 0.550, y: (spot.y - tile.y) * 0.550 - height * 0.080, r: own * 60 - 30, s: 0.900 }, IN], [go + 420, { x: spot.x - tile.x, y: spot.y - tile.y, s: Math.min(0.700, (cell.h * 0.600) / b.size), r: own * 30 - 15 }], [leaves, {}, IN], [5500, { x: spot.x - tile.x + b.view.width * 0.600 + width * 0.500 }]]);
      tile.el.style.zIndex = '4';
    }
    const box = b.prop(`<svg viewBox="0 0 ${cols * 50} ${rows * 50}" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 H${cols * 50 - 1} V${rows * 50 - 1} H1 Z" fill="#8c5c38" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/>${range(cols * rows, (one) => `<path d="M${(one % cols) * 50 + 4} ${Math.floor(one / cols) * 50 + 4} h42 v42 h-42 Z" fill="#4c2c1c" stroke="${L}" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}</svg>`, b.mid.x, rack.y, rack.w, rack.h);
    box.style.zIndex = '3';
    track(box, [[holes, { y: b.view.height * 0.700 }, OUT], [holes + 450, { y: 0 }], [leaves, { x: 0 }, IN], [5500, { x: b.view.width * 0.600 + width * 0.500 }]]);
    // Lick, thump. Lick, thump. Only one of the two is audible.
    const size = Math.min(width * 0.360, 170);
    const block = b.prop(svg('0 0 80 110', `<path d="M32 8 C24 -4 56 -4 48 8 L50 60 H30 Z" fill="#a86c3c" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M12 60 H68 V86 H12 Z" fill="#8c5830" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M10 86 H70 V98 H10 Z" fill="#c8443c" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`), b.mid.x, b.mid.y, size, size * 1.375);
    block.style.zIndex = '7';
    const spots = range(thumps, (one) => ({ x: (((one * 0.618 + 0.200) % 1) - 0.500) * width * 0.760, y: (((one * 0.755 + 0.300) % 1) - 0.450) * height * 0.720 }));
    track(block, [[stamps - 100, { x: 0, y: -b.view.height * 0.700, o: 1 }], ...spots.flatMap(({ x, y }, one): Key[] => { const at = stamps + 120 + one * 190; return [[at - 60, { x, y: y - size * 0.700 }, IN], [at, { x, y: y - size * 0.500, sy: 0.920 }, OUT], [at + 60, { y: y - size * 0.750, sy: 1 }]]; }), [stamps + 120 + thumps * 190 + 250, { y: -b.view.height * 0.800 }]]);
    b.say('stamp', ...range(thumps, (one) => stamps + 120 + one * 190));
    b.say('clank', holes + 420);
    b.say('swish', sorts + 200, sorts + 700, sorts + 1200);
    b.say('rumble', leaves);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const [rain, hail, dog, clear, there, reads] = [1700, 3200, 4700, 5700, 6400, 7400];
    p.sky('linear-gradient(#6cc0f0, #f4f8d8 75%)');
    for (const [at, to, tone] of [[rain, hail, 'linear-gradient(#5c7494, #a4b4c4 75%)'], [hail, dog, 'linear-gradient(#54607c, #ccd8e4 75%)']] as const) { const sky = p.sky(tone); track(sky, [[at, { o: 0 }], [at + 350, { o: 1 }], [to + 100, { o: 1 }], [to + 500, { o: 0 }]]); }
    const ends = there;
    const far = h * 4.200;
    const goes = (el: HTMLElement, depth = 1) => track(el, [[100, { x: 0 }], [ends - 500, { x: -far * depth * 0.950 }, OUT], [ends, { x: -far * depth }]]);
    p.prop('', mid, w, h * 0.200).style.cssText += `;background:#94c86c;border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    p.prop('', mid, w, h * 0.090, p.floor - h * 0.020).style.cssText += ';background:#e4d4b4;z-index:1';
    const house = (tone: string, roof: string) => svg('0 0 120 120', `<path d="M12 118 V54 H108 V118 Z" fill="${tone}" ${S}/><path d="M2 58 L60 8 L118 58 Z" fill="${roof}" ${S}/><path d="M24 68 H52 V92 H24 Z" fill="#fff4b4" ${S}/><path d="M68 72 H92 V118 H68 Z" fill="#7c5440" ${S}/>`);
    for (const one of range(Math.ceil((far + w) / (h * 0.700)), (index) => index)) { const x = h * 0.300 + one * h * 0.700; if (x > far + w * 0.560 - h * 0.500) continue; const home = p.prop(house(['#fff0dc', '#dce8f4', '#f8dcdc'][one % 3]!, ['#c8504c', '#5c7ca8', '#6c9c5c'][one % 3]!), x, h * 0.420, h * 0.420, p.floor - h * 0.190); home.style.zIndex = '1'; goes(home); }
    // The last house of the round, the one on the hill road.
    const doorX = mid + (phone ? w * 0.200 : h * 0.420);
    const last = p.prop(house('#fff8e4', '#c8743c'), doorX + far, h * 0.560, h * 0.560, p.floor - h * 0.180);
    last.style.zIndex = '1';
    goes(last);
    // Twenty-three pounds of other people's news.
    const cap = `<path d="M66 12 C66 -4 92 -4 92 12 Z" fill="#3c5c9c" stroke="${L}" stroke-width="2"/><path d="M84 12 H102" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M66 12 H92" stroke="#ffd84c" stroke-width="3"/>`;
    const bag = `<path d="M54 20 C44 24 34 26 28 30" fill="none" stroke="${L}" stroke-width="4"/><path d="M18 26 H48 L46 50 H20 Z" fill="#a4683c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><path d="M18 26 H48 L46 36 C38 41 28 41 20 36 Z" fill="#c08450" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><path d="M24 26 L26 16 H40 L38 26" fill="#fff" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/>`;
    const size = h * 0.460;
    const mail = p.prop(sideSvg(MOWZER).replace('<svg ', '<svg overflow="visible" style="display:block;width:100%;height:100%" ').replace(/<\/svg>$/, `${bag}${cap}</svg>`), mid - (phone ? w * 0.080 : h * 0.100), size, size * 0.600, p.floor - h * 0.040);
    mail.style.zIndex = '4';
    const steps = Math.floor((there - 500) / 210);
    track(mail, [[0, { x: -w * 0.650 }], ...range(steps, (one): Key => { const time = 500 + (one + 1) * 210; const wet = time > rain && time < dog; const chased = time > dog && time < clear; return [time, { x: chased ? h * 0.080 : wet ? -h * 0.040 : 0, y: one % 2 ? 0 : -h * (chased ? 0.050 : 0.014), r: (wet ? 5 : 0) + (one % 2 ? 2 : -2) * (chased ? 3 : 1) }]; }), [there + 200, { x: h * 0.040, y: 0, r: 0 }, SOFT], [there + 500, { r: 0, sx: 1 }], [there + 700, { sx: 0.050 }], [there + 900, { sx: -1 }, IN], [there + 2300, { x: -w * 0.700 }]]);
    // Sun, and then everything else that there is.
    p.prop(svg('0 0 60 60', '<circle cx="30" cy="30" r="25" fill="#ffd84c" stroke="#e8a83c" stroke-width="3"/>'), mid - w * 0.300, h * 0.190, h * 0.190, p.floor - h * 0.690).style.zIndex = '0';
    const drops = phone ? 26 : 56;
    for (const one of range(drops, (index) => index)) {
      const wet = p.prop('<svg viewBox="0 0 12 40" aria-hidden="true"><path d="M9 2 L3 38" stroke="#d4ecfc" stroke-width="4" stroke-linecap="round"/></svg>', w * ((one * 0.755) % 1), h * 0.024, h * 0.080, p.floor);
      wet.style.zIndex = '5';
      const at = rain + 100 + ((one * 0.570) % 1) * (hail - rain - 200);
      track(wet, [[at, { x: h * 0.120, y: -h * 1.050, o: 0 }], [at + 1, { o: 1 }], [at + 420, { x: 0, y: -h * 0.040 }], [at + 421, { o: 0 }]]);
      if (one % 2) continue;
      const ice = p.prop(`<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 L18 6 L17 15 L9 19 L2 13 L3 5 Z" fill="#fff" stroke="#8ca4c4" stroke-width="2"/></svg>`, w * ((one * 0.755 + 0.300) % 1), h * 0.040, h * 0.040, p.floor);
      ice.style.zIndex = '5';
      const from = hail + 100 + ((one * 0.570) % 1) * (dog - hail - 300);
      track(ice, [[from, { y: -h * 1.050, o: 0 }], [from + 1, { o: 1 }, IN], [from + 380, { y: -h * 0.060 }, OUT], [from + 540, { y: -h * 0.130, x: h * 0.030 }, IN], [from + 700, { y: -h * 0.050, x: h * 0.050 }], [from + 900, { o: 0 }]]);
    }
    // Weather is one thing.
    const small = h * 0.170;
    const bark = p.prop(dogSide(3).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '), mid - (phone ? w * 0.080 : h * 0.100) - size * 0.560, small, small * 0.600, p.floor - h * 0.030);
    bark.style.zIndex = '5';
    track(bark, [[dog - 100, { x: -w * 0.600 }, OUT], [dog + 300, { x: -h * 0.030 }], ...range(7, (one): Key => [dog + 380 + one * 90, { x: h * 0.010 * one, y: one % 2 ? 0 : -h * 0.030, r: one % 2 ? 5 : -10 }]), [clear + 100, { y: 0, r: 0 }, IN], [clear + 900, { x: -w * 0.700 }]]);
    // A letter in the door, and somebody behind it.
    const tall = h * 0.420;
    const friendX = doorX - (phone ? w * 0.020 : 0);
    const envelope = (extra: string) => svg('0 0 60 44', `<path d="M3 3 H57 V41 H3 Z" fill="#fff" ${S}/>${extra}`);
    const letter = p.prop(envelope(`<path d="M3 4 L30 26 L57 4" fill="none" ${S}/><circle cx="30" cy="25" r="5" fill="#d8443c" stroke="${L}" stroke-width="2"/>`), doorX + h * 0.090, h * 0.120, h * 0.088, p.floor - h * 0.270);
    letter.style.zIndex = '4';
    track(letter, [[there + 100, { x: -h * 0.300, y: h * 0.060, o: 0 }], [there + 101, { o: 1 }, OUT], [there + 450, { x: 0, y: 0, r: 360 }], [there + 700, { o: 1 }], [there + 850, { o: 0 }]]);
    const friend = p.prop(catSitSvg(1, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(1), `<path d="M9 40 H41 V60 H9 Z" fill="#fff" stroke="${L}" stroke-width="1.800"/><path d="M14 46 H28 M14 51 H34 M14 55.500 H24" stroke="#7c84a4" stroke-width="1.700" stroke-linecap="round"/>`, [[-1, [9, 50]], [1, [41, 50]]])}</svg>`), friendX, tall * 0.780, tall, p.floor - h * 0.040);
    friend.style.zIndex = '3';
    track(friend, [[reads - 300, { s: 0.300, o: 0 }], [reads - 299, { o: 1 }, OUT], [reads, { s: 1.050 }, SOFT], [reads + 200, { s: 1 }], ...range(5, (one): Key => [reads + 900 + one * 300, { r: one % 2 ? 4 : -4 }, SOFT])]);
    // It says what all letters say, when one has read the rest.
    const words = p.prop(`<svg viewBox="0 0 170 84" aria-hidden="true"><path d="M8 6 H162 Q167 6 167 11 V56 Q167 61 162 61 H100 L84 80 L78 61 H8 Q3 61 3 56 V11 Q3 6 8 6 Z" fill="#fff" ${S}/><text x="78" y="46" text-anchor="middle" font-family="inherit" font-weight="800" font-size="36" fill="${L}">Hello!</text><g transform="translate(146 36)"><path d="M0 12 C-16 2 -14 -10 -7 -10 C-3 -10 0 -7 0 -4 C0 -7 3 -10 7 -10 C14 -10 16 2 0 12 Z" fill="#e8506c"/></g></svg>`, Math.min(w - h * 0.230, friendX), h * 0.420, h * 0.207, p.floor - h * 0.040 - tall * 1.030);
    words.style.zIndex = '6';
    track(words, [[reads + 500, { s: 0, o: 0 }], [reads + 501, { o: 1 }, OUT], [reads + 800, { s: 1.080 }, SOFT], [reads + 950, { s: 1 }]]);
    p.say('cheep', 600, 1100);
    p.say('gust', rain);
    p.say('drum-slap', rain + 500);
    p.say('rattle', hail + 200, hail + 800);
    p.say('squeak', dog + 200, dog + 420, dog + 640);
    p.voice('meow5', dog + 350, 1.200, 0.500);
    p.say('swish', there + 150);
    p.say('jingle', there + 450);
    p.voice('trill1', reads + 550);
    p.voice('purr', 8700);
  }],
  show: { shapes: ['paper', 'heart', 'paw'], colors: ['#c8443c', '#3c74b8', '#ffd84c', '#fff'] },
};
export default day;
