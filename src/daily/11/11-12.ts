/** Fancy Rat and Mouse Day: mice in tailcoats roll away the tiles as cheeses, and leave a card; a tiny theater behind the baseboard, a red curtain, and a mouse sings to a hushed cat. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const L = '#38283c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A mouse from the side in a tailcoat, 90 x 80, going right, both arms out in front. */
const FOOTMAN = (fur: string, coat: string) => `<path d="M24 58 C8 62 0 48 6 36" fill="none" stroke="#f0a4b4" stroke-width="4" stroke-linecap="round"/><path class="foot1" d="M36 66 L34 77 H42" fill="none" ${S} style="transform-origin:36px 64px"/><path class="foot2" d="M46 66 L48 77 H56" fill="none" ${S} style="transform-origin:46px 64px"/><path d="M30 38 C38 32 54 34 56 44 L54 66 H34 L18 72 C22 58 24 46 30 38 Z" fill="${coat}" ${S}/><path d="M50 38 C56 42 57 52 54 62 L48 60 Z" fill="#fff" ${S}/><path d="M42 46 L66 48 M46 52 L66 56" stroke="${L}" stroke-width="8" stroke-linecap="round"/><path d="M42 46 L64 48 M46 52 L64 56" stroke="${coat}" stroke-width="4" stroke-linecap="round"/><circle cx="68" cy="48" r="4" fill="${fur}" ${S}/><circle cx="68" cy="57" r="4" fill="${fur}" ${S}/><path d="M36 26 C36 12 56 10 66 20 L78 28 C80 32 76 35 70 36 C58 42 38 40 36 26 Z" fill="${fur}" ${S}/><circle cx="39" cy="15" r="10" fill="${fur}" ${S}/><circle cx="39" cy="15" r="5" fill="#f0a4b4"/><circle cx="62" cy="24" r="2.800" fill="${L}"/><circle cx="78" cy="29" r="3" fill="#f0748c"/><path d="M48 36 l10 6 l1 -9 Z" fill="#fcc43c" ${S}/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width } = b.box;
    const [turns, rolls] = [80, 1100];
    // By the servants' stair, one floor at a time, and not a word about it downstairs.
    for (const tile of b.tiles) {
      const own = b.random();
      const wheel = cover(tile, 'inset:4%', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="${(tile.row + tile.col) % 3 ? '#fcc83c' : '#e8543c'}" ${S}/><circle cx="30" cy="30" r="21" fill="#fcdc74"/><path d="M30 30 L48 18 A22 22 0 0 1 51 33 Z" fill="#fff4cc" ${S}/><circle cx="20" cy="24" r="4" fill="#e8a42c"/><circle cx="27" cy="42" r="5" fill="#e8a42c"/><circle cx="38" cy="16" r="2.600" fill="#e8a42c"/></svg>`);
      const at = turns + ((tile.col + tile.row) / (b.cols + b.rows)) * 500 + own * 150;
      track(wheel, [[at, { s: 0, o: 1 }, OUT], [at + 230, { s: 1.120 }, SOFT], [at + 340, { s: 1 }]]);
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 90, duration: 150, fill: 'both' }));
      tile.el.style.zIndex = '4';
    }
    const ms = Math.max(b.size * 2, 40);
    const walk = 1900;
    for (const row of range(b.rows, (index) => index)) {
      const way = row % 2 ? -1 : 1;
      const at = rolls + ((row * 0.618) % 1) * 1300;
      const y = top + (row + 0.500) * b.size;
      const start = way > 0 ? left - ms * 0.700 : right + ms * 0.700;
      const enter = way > 0 ? -(left + ms) : b.view.width - right + ms;
      const tiles = b.tiles.filter((tile) => tile.row === row).sort((one, two) => way * (one.x - two.x));
      const far = Math.abs(enter) + width + ms * 2 + b.size * tiles.length;
      const mouse = b.prop(svg('0 0 90 80', FOOTMAN(['#b4acb8', '#fff', '#a47c5c'][row % 3]!, ['#38283c', '#4c5c9c', '#8c344c'][row % 3]!)), start, y - ms * 0.100, ms, ms * 0.889);
      mouse.style.zIndex = '6';
      const begin = at + 300;
      const gait: Key[] = range(12, (one): Key => [begin + (walk * (one + 1)) / 12, { x: way * far * (((one + 1) / 12) ** 1.250), y: one % 2 ? 0 : -ms * 0.050 }]);
      track(mouse, [[at - 250, { x: enter, ry: way > 0 ? 0 : 180 }, OUT], [begin, { x: 0, y: 0 }], ...gait]);
      for (const name of ['.foot1', '.foot2']) mouse.querySelector(name)!.animate([{ transform: 'rotate(-26deg)' }, { transform: 'rotate(26deg)' }], { delay: at - 250, duration: 110, iterations: 24, direction: name === '.foot1' ? 'alternate' : 'alternate-reverse' });
      for (const [one, tile] of tiles.entries()) {
        // Pushed one against the other: the first moves the second, and so on to the end of the row.
        const go = begin + one * 12;
        track(tile.el, [[go, { x: 0, r: 0 }], ...range(12, (step): Key => { const x = way * far * (((step + 1) / 12) ** 1.250); return [begin + (walk * (step + 1)) / 12 + one * 12, { x, r: (x / (b.size * Math.PI * 0.920)) * 360 }]; })]);
      }
    }
    const cs = Math.min(width * 0.700, 210);
    const card = b.prop(svg('0 0 140 90', `<path d="M5 5 H135 V85 H5 Z" fill="#fffaf0" ${S}/><path d="M12 12 H128 V78 H12 Z" fill="none" stroke="#dcac3c" stroke-width="2.400"/><path d="M34 34 C44 24 52 42 62 32 C70 24 80 40 90 30 L104 34" fill="none" ${S}/><path d="M44 52 H96" stroke="#b4a8b4" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="68" r="5" fill="#b4acb8" stroke="${L}" stroke-width="1.800"/><circle cx="64.500" cy="62.500" r="3.400" fill="#b4acb8" stroke="${L}" stroke-width="1.800"/><circle cx="75.500" cy="62.500" r="3.400" fill="#b4acb8" stroke="${L}" stroke-width="1.800"/>`), b.mid.x, b.mid.y, cs, cs * 0.643, true);
    card.style.zIndex = '2';
    track(card, [[rolls + 1200, { o: 0, s: 0.700, r: -9 }], [rolls + 2000, { o: 1, s: 1 }], [4700, { r: -9, y: 0 }, IN], [5450, { y: b.view.height * 0.800, r: 25 }]]);
    b.say('pop', turns + 200, turns + 450);
    b.say('scuttle', rolls, rolls + 700, rolls + 1400, rolls + 2100);
    b.say('rumble', rolls + 600, rolls + 1700);
    b.say('swish', 4750);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky(`repeating-linear-gradient(90deg, #7c8cb4 0 ${(h * 0.110).toFixed(0)}px, #8494bc ${(h * 0.110).toFixed(0)}px ${(h * 0.220).toFixed(0)}px)`);
    const [lights, opens, sings, high, bows, claps] = [400, 900, 1900, 5200, 7200, 8000];
    const base = p.prop('', mid, w * 1.020, h * 0.640);
    base.style.cssText += `;background:linear-gradient(#f4ece0 0 8%, #e4d8c8 8% 11%, #f4ece0 11% 88%, #e4d8c8 88%);border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    p.prop('', mid, w * 1.020, h * 0.100).style.cssText += `;background:#a47c5c;border-top:4px solid ${L};box-sizing:border-box;z-index:6`;
    const hw = phone ? w * 0.640 : h * 0.760;
    const hh = h * 0.500;
    const hx = phone ? w * 0.360 : mid - h * 0.180;
    const foot = p.floor - h * 0.098;
    const hole = p.prop(`<svg viewBox="0 0 200 160" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M4 160 V84 C4 -22 196 -22 196 84 V160 Z" fill="#2c1c34" stroke="${L}" stroke-width="6" vector-effect="non-scaling-stroke"/></svg>`, hx, hw, hh, foot);
    hole.style.zIndex = '2';
    // Forty seats, all taken; the scenery is a stamp from Venice.
    const stage = p.prop(`<div style="position:absolute;inset:0;border-radius:${(hw / 2).toFixed(0)}px ${(hw / 2).toFixed(0)}px 0 0;overflow:hidden"><svg viewBox="0 0 200 160" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M0 0 H200 V160 H0 Z" fill="#5c4c8c"/><circle cx="148" cy="40" r="13" fill="#fcecb0"/><path d="M0 118 C40 104 70 112 100 104 S170 108 200 98 V160 H0 Z" fill="#3c6c94"/><path d="M20 112 V70 H34 V60 L41 50 L48 60 V70 H62 V108 Z" fill="#dca47c" ${S}/><path d="M0 134 H200 V160 H0 Z" fill="#b4845c" ${S}/></svg><div class="left" style="position:absolute;top:0;bottom:15%;left:0;width:52%;background:repeating-linear-gradient(90deg, #c42c3c 0 9%, #a41c30 9% 14%);border-right:3px solid ${L};transform-origin:0 0"></div><div class="right" style="position:absolute;top:0;bottom:15%;right:0;width:52%;background:repeating-linear-gradient(90deg, #c42c3c 0 9%, #a41c30 9% 14%);border-left:3px solid ${L};transform-origin:100% 0"></div><svg viewBox="0 0 200 40" preserveAspectRatio="none" style="position:absolute;left:0;right:0;top:0;width:100%;height:28%" aria-hidden="true"><path d="M0 0 H200 V22 q-12 16 -25 0 q-12 16 -25 0 q-12 16 -25 0 q-12 16 -25 0 q-12 16 -25 0 q-12 16 -25 0 q-12 16 -25 0 q-12 16 -25 0 Z" fill="#d83c4c" stroke="#fcc43c" stroke-width="2.400"/></svg></div>`, hx, hw * 0.930, hh * 0.950, foot);
    stage.style.zIndex = '3';
    for (const name of ['.left', '.right']) track(stage.querySelector(name)!, [[opens, { sx: 1 }, SOFT], [opens + 900, { sx: 0.260 }]]);
    const spot = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M44 0 H56 L84 88 C84 100 16 100 16 88 Z" fill="#fff4b4" opacity="0.380"/></svg>', hx, hw * 0.520, hh * 0.840, foot - hh * 0.030);
    spot.style.zIndex = '4';
    track(spot, [[lights, { o: 0 }], [opens + 700, { o: 0 }], [opens + 900, { o: 1 }], ...range(4, (one): Key => [sings + 700 + one * 1500, { r: one % 2 ? 3 : -3 }, SOFT])]);
    for (const one of range(5, (index) => index)) { const lamp = p.prop(svg('0 0 30 24', `<path d="M3 22 C3 2 27 2 27 22 Z" fill="#fce48c" ${S}/>`), hx + (one - 2) * hw * 0.150, h * 0.036, h * 0.029, foot + h * 0.004); lamp.style.zIndex = '5'; track(lamp, [[lights + one * 70, { o: 0.350 }], [lights + one * 70 + 60, { o: 1 }]]); }
    const ms = h * (phone ? 0.250 : 0.290);
    const SINGER = (open: boolean, eyes: boolean) => `<path d="M70 108 C92 108 92 84 80 80" fill="none" stroke="#f0a4b4" stroke-width="4" stroke-linecap="round"/><path d="M36 56 H64 C70 78 82 100 86 116 C66 124 34 124 14 116 C18 100 30 78 36 56 Z" fill="#4cac9c" ${S}/><path d="M22 100 C40 108 60 108 78 100" fill="none" stroke="#fcd46c" stroke-width="4"/><path d="M38 62 L20 ${open ? 48 : 74} M62 62 L80 ${open ? 48 : 74}" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M38 62 L20 ${open ? 48 : 74} M62 62 L80 ${open ? 48 : 74}" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="18" r="15" fill="#d4ccd8" ${S}/><circle cx="76" cy="18" r="15" fill="#d4ccd8" ${S}/><circle cx="24" cy="18" r="8.500" fill="#f0a4b4"/><circle cx="76" cy="18" r="8.500" fill="#f0a4b4"/><path d="M50 14 C32 14 26 28 28 38 C30 50 42 58 50 58 C58 58 70 50 72 38 C74 28 68 14 50 14 Z" fill="#d4ccd8" ${S}/>${eyes ? `<circle cx="41" cy="33" r="3.400" fill="${L}"/><circle cx="59" cy="33" r="3.400" fill="${L}"/>` : '<path d="M36 34 q5 -5 9 0 M55 34 q5 -5 9 0" fill="none" ' + S + '/>'}<circle cx="50" cy="41" r="3.600" fill="#f0748c" ${S}/>${open ? `<ellipse cx="50" cy="50" rx="5" ry="5.500" fill="#8c2c44" ${S}/>` : `<path d="M45 48 q5 4 10 0" fill="none" ${S}/>`}<path d="M40 14 l4 -9 l6 6 l6 -6 l4 9 Z" fill="#fcc43c" ${S}/><path d="M38 58 q12 7 24 0" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 5" stroke-linecap="round"/>`;
    const singer = (open: boolean, eyes: boolean) => { const el = p.prop(svg('0 0 100 124', SINGER(open, eyes)), hx, ms * 0.806, ms, foot - hh * 0.050); el.style.zIndex = '4'; return el; };
    const [stands, la, rests] = [singer(false, true), singer(true, false), singer(false, false)];
    const phrase: [number, number][] = [[sings, 700], [sings + 900, 500], [sings + 1600, 900], [sings + 2700, 400], [high, 1700]];
    const mouth: Key[] = [[0, { o: 0 }]];
    const hush: Key[] = [[0, { o: 0 }], [sings, { o: 0 }]];
    for (const [one, [at, ms1]] of phrase.entries()) { const until = phrase[one + 1]?.[0] ?? bows; mouth.push([at, { o: 0, y: 0, r: 0 }], [at + 1, { o: 1 }, OUT], [at + 200, { y: -h * (one === 4 ? 0.028 : 0.010), r: one % 2 ? 4 : -4 }, SOFT], [at + ms1 - 20, { y: 0, r: 0, o: 1 }], [at + ms1, { o: 0 }]); hush.push([at + ms1 - 1, { o: 0 }], [at + ms1, { o: 1 }], [until, { o: 1 }], [until + 1, { o: 0 }]); }
    hush.push([bows + 2, { o: 1 }, SOFT], [bows + 350, { sy: 0.820 }, SOFT], [bows + 750, { sy: 0.820 }, SOFT], [bows + 1050, { sy: 1 }], ...range(4, (one): Key => [claps + 400 + one * 330, { r: one % 2 ? 4 : -4 }, SOFT]));
    track(stands, [[opens, { o: 1 }], [sings - 1, { o: 1 }], [sings, { o: 0 }]]);
    track(la, mouth);
    track(rests, hush);
    for (const one of range(15, (index) => index)) { const note = p.prop(`<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M10 29 V6 L25 3 V25" fill="none" stroke="${L}" stroke-width="3.400" stroke-linejoin="round"/><ellipse cx="6.500" cy="29.500" rx="5" ry="4" fill="${L}"/><ellipse cx="21.500" cy="25.500" rx="5" ry="4" fill="${L}"/></svg>`, hx + ms * 0.200, h * 0.042, h * 0.050, foot - hh * 0.550); note.style.zIndex = '7'; const at = one < 9 ? sings + one * 360 : high + (one - 9) * 240; track(note, [[at, { o: 0, s: 0.400 }], [at + 150, { o: 1, s: 1 }, SOFT], [at + 700, { x: h * 0.160, y: -h * 0.100 - (one % 3) * h * 0.030, r: one % 2 ? 12 : -12 }, SOFT], [at + 1500, { x: h * 0.360, y: -h * 0.060 - (one % 3) * h * 0.050, r: 0, o: 0 }]]); }
    // The cat had come about something else. It has forgotten what.
    const cs = h * (phone ? 0.440 : 0.520);
    const coat = catCoat(0);
    const cx = phone ? w * 0.830 : mid + h * 0.560;
    const FACE = (mood: 'calm' | 'happy') => svg('0 0 120 130', `<path d="M16 134 C10 96 30 78 60 78 C90 78 110 96 104 134 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="4"/><path d="M22 112 h14 M21 122 h12 M84 112 h14 M87 122 h12" stroke="${coat.mark}" stroke-width="6" stroke-linecap="round"/>${catFace(60, 54, 42, coat, mood)}`);
    const [listens, moved] = [p.prop(FACE('calm'), cx, cs * 0.923, cs, p.floor + h * 0.010), p.prop(FACE('happy'), cx, cs * 0.923, cs, p.floor + h * 0.010)];
    for (const el of [listens, moved]) el.style.zIndex = '7';
    track(listens, [[0, { x: w * 0.450, o: 1 }], [lights, { x: w * 0.450 }, OUT], [opens + 300, { x: 0 }], [sings + 600, { r: 0 }, SOFT], [sings + 1600, { r: -6 }, SOFT], [high, { r: -4 }, SOFT], [high + 700, { r: -9, y: h * 0.010 }], [bows - 200, { o: 1 }], [bows - 199, { o: 0 }]]);
    track(moved, [[bows - 200, { o: 0, r: -9, y: h * 0.010 }], [bows - 199, { o: 1 }, SOFT], [bows + 500, { r: -4, y: 0 }], ...range(6, (one): Key => [claps + one * 230, { y: one % 2 ? 0 : -h * 0.016 }, SOFT])]);
    const tear = p.prop(svg('0 0 20 30', `<path d="M10 2 C18 14 18 28 10 28 C2 28 2 14 10 2 Z" fill="#a4dcfc" stroke="#4c8cc4" stroke-width="2.400"/>`), cx - cs * 0.150, h * 0.026, h * 0.039, p.floor - cs * 0.480);
    tear.style.zIndex = '8';
    track(tear, [[high + 900, { s: 0, o: 1 }, OUT], [high + 1300, { s: 1 }, IN], [bows + 200, { y: h * 0.090 }], [bows + 300, { o: 0 }]]);
    for (const one of range(8, (index) => index)) { const rose = p.prop(svg('0 0 40 50', `<path d="M20 24 V48 M20 38 l9 -6" fill="none" stroke="#4c8c44" stroke-width="4" stroke-linecap="round"/><circle cx="20" cy="15" r="12" fill="#e8445c" ${S}/><path d="M14 16 C16 8 26 10 24 16 C22 20 17 18 19 14" fill="none" ${S}/>`), hx + (((one * 0.618) % 1) - 0.500) * hw * 0.600, h * 0.056, h * 0.070, foot + h * 0.006); rose.style.zIndex = '7'; const at = claps + one * 130; const x = cx - cs * 0.350 - hx - (((one * 0.618) % 1) - 0.500) * hw * 0.600; track(rose, [[at, { o: 0, x, y: -h * 0.150, r: 0 }], [at + 1, { o: 1 }, OUT], [at + 320, { x: x * 0.500, y: -h * 0.400, r: -160 }, IN], [at + 650, { x: 0, y: 0, r: -280 }]]); }
    p.say('candle', lights);
    p.say('swish', opens + 100);
    p.say('squeak', ...phrase.map(([at]) => at));
    p.say('theremin', high);
    p.say('fiddle', sings, sings + 1600, high);
    p.say('tok', ...range(7, (one) => claps + one * 170));
    p.voice('purr', high + 400, 0.900, 0.400);
    p.voice('trill1', claps + 200, 1, 0.500);
  }],
  show: { shapes: ['heart', 'petal', 'star'], colors: ['#e8445c', '#fcc43c', '#4cac9c', '#fff'] },
};
export default day;
