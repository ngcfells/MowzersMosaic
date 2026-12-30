/** Go Caroling Day: notes hang on the lines of the board as on a stave, are sung from left to right, and are spent; a choir on a doorstep, a door that opens, and with every house one more singer. */
import { beatOf } from '../../audio/tunes';
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c2840';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const NOTES = [
  '<ellipse cx="22" cy="46" rx="11" ry="8.500" transform="rotate(-18 22 46)" fill="HUE"/><path d="M32 43 V8" stroke="HUE" stroke-width="4.500" stroke-linecap="round"/>',
  '<ellipse cx="20" cy="46" rx="10" ry="8" transform="rotate(-18 20 46)" fill="HUE"/><path d="M29 43 V8 C34 18 48 18 44 32" fill="none" stroke="HUE" stroke-width="4.500" stroke-linecap="round"/>',
  '<ellipse cx="14" cy="48" rx="9" ry="7" transform="rotate(-18 14 48)" fill="HUE"/><ellipse cx="42" cy="43" rx="9" ry="7" transform="rotate(-18 42 43)" fill="HUE"/><path d="M22 46 V14 L50 9 V41" fill="none" stroke="HUE" stroke-width="4.500" stroke-linejoin="round"/>',
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [writes, sings] = [80, 1150];
    const page = b.prop('<div style="position:absolute;inset:0;border-radius:10px;background:#fff8e8;border:3px solid #d4b88c;box-sizing:border-box"></div>', b.mid.x, b.mid.y, width * 1.080, height * 1.050, true);
    page.style.zIndex = '1';
    track(page, [[0, { o: 0 }], [450, { o: 1 }], [5000, { o: 1 }], [5500, { o: 0 }]]);
    const systems = Math.max(2, Math.min(3, Math.round(height / width * 2)));
    const band = height / systems;
    const each = 3500 / systems;
    for (const one of range(systems, (index) => index)) {
      const stave = b.prop(`<svg viewBox="0 0 200 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 6 H200 M0 18 H200 M0 30 H200 M0 42 H200 M0 54 H200" stroke="${L}" stroke-width="1.500" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, top + band * (one + 0.500), width, band * 0.560);
      stave.style.zIndex = '2';
      stave.style.transformOrigin = '0 50%';
      track(stave, [[writes + one * 150, { sx: 0, o: 1 }, OUT], [writes + 500 + one * 150, { sx: 1 }], [4900, { o: 1 }], [5300, { o: 0 }]]);
      const ball = b.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="15" fill="#e8545c" ${S}/><circle cx="15" cy="14" r="4" fill="#fff"/>`), left, top + band * (one + 0.120), Math.max(14, band * 0.130));
      ball.style.zIndex = '7';
      // Follow the ball; it is always right, although it cannot sing.
      const hops = 7;
      const at = sings + one * each;
      track(ball, [[at - 200, { o: 0, x: -width * 0.050, y: -band * 0.200 }], [at - 199, { o: 1 }, IN], ...range(hops + 1, (hop): Key[] => [[at + (each * hop) / hops, { x: (width * hop) / hops, y: 0 }, OUT], ...(hop < hops ? [[at + (each * (hop + 0.500)) / hops, { x: (width * (hop + 0.500)) / hops, y: -band * 0.180 }, IN] as Key] : [])]).flat(), [at + each + 30, { o: 1 }], [at + each + 31, { o: 0 }]]);
      b.say('pluck', ...range(hops, (hop) => at + (each * hop) / hops));
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const hue = ['#3c3454', '#c4444c', '#3c7c5c', '#3c5c9c'][(tile.row + tile.col * 3) % 4]!;
      const note = cover(tile, 'inset:-6%', svg('0 0 60 60', NOTES[(tile.row * 2 + tile.col) % 3]!.replaceAll('HUE', hue)));
      const at = writes + 200 + ((tile.x - left) / width) * 400 + own * 200;
      track(note, [[at, { o: 0, y: -b.size * 0.300 }], [at + 200, { o: 1, y: 0 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 40, duration: 160, fill: 'forwards' });
      const one = Math.min(systems - 1, Math.floor((tile.y - top) / band));
      const part = (tile.x - left) / width;
      const spot = top + band * (one + 0.500) + (((tile.y - top) / band - one - 0.500) * 0.720 + Math.sin(part * 6 + one * 2) * 0.080) * band;
      const sung = sings + one * each + part * each;
      track(tile.el, [[at, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [at + 350, { y: spot - tile.y, s: 0.920 }], [Math.max(at + 351, sung), { y: spot - tile.y, s: 0.920, o: 1 }, OUT], [Math.max(at + 351, sung) + 140, { s: 1.450, r: own < 0.500 ? -14 : 14 }, SOFT], [Math.max(at + 351, sung) + 800, { x: (own - 0.300) * b.size * 2, y: spot - tile.y - band * 0.600, s: 0.700, o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('swish', writes, writes + 200);
    b.say('jingle', 4850);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#1c2450, #4c5890 74%, #e4ecfc 74.200%, #f8fcff)');
    for (const one of range(phone ? 18 : 40, (index) => index)) { const star = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.009, h * 0.009, p.floor * (0.030 + ((one * 0.570) % 1) * 0.380)); star.style.zIndex = '0'; }
    // The street goes by, and stops at every door. The choir stays where it is on the page, and grows.
    const houses = 3;
    const gap = phone ? w * 0.960 : h * 1.250;
    const arrive = [700, 3700, 6700];
    // The song goes on from door to door, and they sway on every half beat of it.
    const half = beatOf('carolers') / 2;
    const onBeat = (at: number) => arrive[0]! + Math.ceil((at - arrive[0]!) / half) * half;
    const opens = arrive.map((at) => at + 900);
    const doorX = phone ? w * 0.740 : mid + h * 0.500;
    const back = p.floor * 0.745 + h * 0.040;
    const hw = phone ? w * 0.800 : h * 1.050;
    const hh = h * 0.660;
    const guests = [[2, 0.780], [4, 0.700], [5, 0.900]] as const;
    const street = (el: HTMLElement) => track(el, [[0, { x: gap * 0.500 }, OUT], [arrive[0]!, { x: 0 }], [arrive[1]! - 1000, { x: 0 }, SOFT], [arrive[1]!, { x: -gap }], [arrive[2]! - 1000, { x: -gap }, SOFT], [arrive[2]!, { x: -gap * 2 }]]);
    const cs = h * (phone ? 0.240 : 0.300);
    for (const one of range(houses, (index) => index)) {
      const x = doorX + gap * one;
      const house = p.prop('', x, hw, hh, back);
      house.style.zIndex = '2';
      house.innerHTML = `<svg viewBox="0 0 200 ${Math.round((200 * hh) / hw)}" preserveAspectRatio="none" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"></svg>`;
      const skin = ['#a4544c', '#5c7894', '#7c8c5c'][one]!;
      house.innerHTML = `<div style="position:absolute;left:6%;right:6%;top:30%;bottom:0;background:${skin};border:3px solid ${L};box-sizing:border-box"></div><svg viewBox="0 0 200 60" preserveAspectRatio="none" style="position:absolute;left:0;top:0;display:block;width:100%;height:34%" aria-hidden="true"><path d="M2 54 L40 4 H160 L198 54 C184 46 176 60 160 52 C142 44 134 60 116 52 C98 44 88 60 70 52 C54 44 44 60 28 52 C18 48 10 58 2 54 Z" fill="#f4f8ff" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg><svg viewBox="0 0 60 60" style="position:absolute;left:12%;top:44%;width:21%" aria-hidden="true"><path d="M4 4 H56 V56 H4 Z" fill="#fce49c" ${S}/><path d="M30 4 V56 M4 30 H56" ${S}/></svg><svg viewBox="0 0 60 60" style="position:absolute;right:12%;top:44%;width:21%" aria-hidden="true"><path d="M4 4 H56 V56 H4 Z" fill="#fce49c" ${S}/><path d="M30 4 V56 M4 30 H56" ${S}/></svg>`;
      street(house);
      const dw = cs * 0.860;
      const dh = cs * 1.180;
      const frame = p.prop(`<div style="position:absolute;inset:-5px -5px 0;background:#fff;border:3px solid ${L};border-bottom:0;box-sizing:border-box"></div><div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 60%, #fff4bc, #f4b45c)"></div>`, x, dw, dh, back);
      frame.style.zIndex = '2';
      street(frame);
      const leaf = document.createElement('div');
      leaf.style.cssText = 'position:absolute;inset:0;transform-origin:100% 50%';
      leaf.innerHTML = `<svg viewBox="0 0 80 110" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H78 V108 H2 Z" fill="${['#3c7c5c', '#c4544c', '#5c5494'][one]!}" ${S}/><circle cx="40" cy="42" r="15" fill="none" stroke="${L}" stroke-width="12"/><circle cx="40" cy="42" r="15" fill="none" stroke="#6cac5c" stroke-width="7"/><path d="M40 57 L32 51 V63 Z M40 57 L48 51 V63 Z" fill="#e8545c" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="66" r="4" fill="#fcc43c" ${S}/></svg>`;
      frame.append(leaf);
      const at = opens[one]!;
      track(leaf, [[at, { sx: 1 }, SOFT], [at + 300, { sx: 0.120 }]]);
      const [paint, tall] = guests[one]!;
      const inside = p.prop(catSitSvg(paint, 'happy', 'up').replace('<svg ', '<svg overflow="visible" '), x, cs * tall * 0.780, cs * tall, back);
      inside.style.zIndex = '2';
      // Behind the door till it opens; then out over the step and into the row.
      const outAt = at + 1150;
      const base: Key[] = [[0, { o: 0, x: gap * 0.500 }], [arrive[0]!, { x: 0 }], ...(one > 0 ? [[arrive[1]! - 1000, { x: 0 }, SOFT], [arrive[1]!, { x: -gap }]] as Key[] : []), ...(one > 1 ? [[arrive[2]! - 1000, { x: -gap }, SOFT], [arrive[2]!, { x: -gap * 2 }]] as Key[] : [])];
      track(inside, [...base, [at + 80, { o: 0 }], [at + 81, { o: 1 }], [at + 500, { r: 5 }, SOFT], [at + 850, { r: -5 }, SOFT], [outAt, { r: 0, o: 1 }], [outAt + 1, { o: 0 }]]);
    }
    const SHEET = `<path d="M17 38 L25 41 L33 38 V50 L25 53 L17 50 Z" fill="#fff" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M25 41 V53" stroke="${L}" stroke-width="1.200"/>`;
    const SCARF = (hue: string) => `<path d="M13 32 C20 37 30 37 37 32 L38 37 C30 42 20 42 12 37 Z" fill="${hue}" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`;
    const row = phone ? [0.140, 0.340, 0.520, 0.680, 0.860] : [-0.720, -0.440, -0.160, 0.120, 0.400];
    const singers = [[0, 1, '#e8545c'], [1, 1.150, '#5cac74'], ...guests.map(([paint, tall], one) => [paint, tall, ['#fcc43c', '#5c9cd4', '#b46cc4'][one]!] as const)] as const;
    const front = p.floor - h * 0.030;
    for (const [one, [paint, tall, hue]] of singers.entries()) {
      const x = phone ? w * row[one]! : mid + h * row[one]!;
      const size = cs * tall * (phone ? 0.900 : 1);
      const joins = one < 2 ? 0 : opens[one - 2]! + 1150;
      const make = (sings: boolean) => { const el = p.prop(catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${SCARF(hue)}${catHold(catCoat(paint), SHEET, [[-1, [17, 45]], [1, [33, 45]]] as never)}${sings ? `<ellipse cx="25" cy="28" rx="3" ry="3.800" fill="#8c2c3c" stroke="${L}" stroke-width="1.300"/>` : ''}</svg>`), x, size * 0.780, size, front - (one % 2) * h * 0.045); el.style.zIndex = one % 2 ? '4' : '5'; return el; };
      const [shut, open] = [make(false), make(true)];
      const from = one < 2 ? 0 : doorX - x;
      const enter: Key[] = one < 2 ? [[0, { x: -w * 0.500, y: 0 }, OUT], [arrive[0]!, { x: 0, y: 0 }]] : [[joins, { x: from, y: back - front, s: 0.950 }, OUT], [joins + 250, { x: from * 0.500, y: (back - front) * 0.500 - h * 0.080 }, IN], [joins + 520, { x: 0, y: 0, s: 1 }]];
      const beats: Key[] = [];
      const songs = arrive.map((at, song) => [onBeat(at), song < 2 ? arrive[song + 1]! - 1050 : 9900] as const);
      const sing: [number, number][] = [];
      for (const [start, end] of songs) for (const beat of range(Math.floor((end - start) / half), (index) => index)) { const at = start + beat * half; if (at < joins + 560) continue; beats.push([at, { r: (beat + one) % 2 ? 4 : -4, y: 0 }, SOFT]); if ((beat + one) % 3) sing.push([at, at + 230]); }
      for (const at of arrive.slice(1)) if (at - 1000 > joins + 560) beats.push(...range(5, (stepped): Key => [at - 1000 + stepped * 200, { y: stepped % 2 ? -h * 0.020 : 0, r: 0 }, 'linear']));
      beats.sort((a, c) => a[0] - c[0]);
      const lead: Key[] = one < 2 ? [] : [[0, { o: 0 }], [joins, { o: 0 }]];
      const during = (el: HTMLElement, mouth: boolean) => { track(el, [...lead, ...enter.map(([at, pose, ease], index): Key => [at + (index ? 0 : 1), index ? pose : { ...pose, o: 1 }, ease as never]), ...beats]); const inner = el.querySelector('svg')!; track(inner, [[0, { o: mouth ? 0 : 1 }], ...sing.flatMap(([a, c]): Key[] => [[a, { o: mouth ? 0 : 1 }], [a + 1, { o: mouth ? 1 : 0 }], [c, { o: mouth ? 1 : 0 }], [c + 1, { o: mouth ? 0 : 1 }]])]); };
      during(shut, false);
      during(open, true);
    }
    for (const [song, at] of arrive.entries()) for (const one of range(4 + song * 2, (index) => index)) { const start = at + 200 + one * 230; const x = phone ? w * (0.120 + ((one * 0.330) % 0.600)) : mid + h * (-0.700 + ((one * 0.330) % 1)); const note = p.prop(svg('0 0 60 60', NOTES[one % 3]!.replaceAll('HUE', ['#fff4c4', '#fcc4cc', '#c4e4fc'][one % 3]!)), x, h * 0.060, h * 0.060, front - cs * 1.050); note.style.zIndex = '7'; track(note, [[start, { o: 0, s: 0.400 }], [start + 150, { o: 1, s: 1 }, OUT], [start + 1300, { x: h * 0.060, y: -h * 0.300, r: one % 2 ? 16 : -16, o: 0 }]]); }
    p.say('tok', ...arrive.map((at) => at + 620), ...arrive.map((at) => at + 760));
    p.tune('carolers', arrive[0]!);
    for (const at of arrive) p.voice('meow2', at + 300, 1, 0.300);
    p.say('jingle', ...opens.map((at) => at + 1200));
    p.say('snow', arrive[1]! - 900, arrive[1]! - 500, arrive[2]! - 900, arrive[2]! - 500);
  }],
  show: { shapes: ['star', 'flake', 'heart'], colors: ['#e8545c', '#fcc43c', '#5cac74', '#fff'] },
};
export default day;
