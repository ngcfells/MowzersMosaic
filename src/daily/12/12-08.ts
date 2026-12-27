/** Pretend to Be a Time Traveler Day: the board runs back to stone, to stars, to a dot, and forward again past itself; a cat in goggles meets itself coming back, and they argue over who left the door open. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#242444';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [stone, stars, dot, bang, neon, gone] = [500, 1500, 2350, 2900, 3500, 4600];
    const dark = b.prop('<div style="position:absolute;inset:0;border-radius:14px;background:radial-gradient(circle, #342c6c, #100c2c)"></div>', b.mid.x, b.mid.y, width * 1.060, height * 1.050, true);
    dark.style.zIndex = '1';
    track(dark, [[stars - 200, { o: 0 }], [stars + 300, { o: 1 }], [gone + 200, { o: 1 }], [5500, { o: 0 }]]);
    const cs = Math.min(width, height) * 0.560;
    const dial = b.prop(svg('0 0 200 200', `<circle cx="100" cy="100" r="92" fill="#fff" fill-opacity="0.400" stroke="${L}" stroke-width="9"/><circle cx="100" cy="100" r="92" fill="none" stroke="#fcc43c" stroke-width="4"/>${range(12, (one) => `<path d="M100 18 V${one % 3 ? 28 : 36}" transform="rotate(${one * 30} 100 100)" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`).join('')}<circle cx="100" cy="100" r="8" fill="${L}"/>`), b.mid.x, b.mid.y, cs);
    dial.style.zIndex = '8';
    track(dial, [[0, { o: 0, s: 0.600 }], [260, { o: 0.850, s: 1 }], [dot, { s: 1, o: 0.850 }, IN], [bang - 60, { s: 0.100, o: 0.850 }], [bang, { o: 0 }]]);
    // Backwards is slow to begin with. Everything that has ever stood still will tell you so.
    for (const [long, rounds, thick] of [[0.300, 1, 0.050], [0.400, 7, 0.034]] as const) { const hand = document.createElement('div'); hand.style.cssText = `position:absolute;left:${50 - thick * 50}%;top:${50 - long * 100}%;width:${thick * 100}%;height:${long * 100}%;background:${L};border-radius:99px;transform-origin:50% 100%`; dial.append(hand); track(hand, [[150, { r: 0 }, IN], [dot, { r: -360 * rounds }, 'linear'], [bang, { r: -360 * rounds * 1.400 }]]); }
    for (const tile of b.tiles) {
      const own = b.random();
      const far = Math.hypot(tile.dx / width, tile.dy / height);
      const rock = cover(tile, 'inset:0', svg('0 0 60 60', `<path d="M4 10 L14 2 L48 4 L58 14 L56 48 L46 58 L12 56 L2 44 Z" fill="${['#a4a09c', '#b4aca4', '#94948c'][(tile.row + tile.col * 2) % 3]!}" stroke="${L}" stroke-width="2.500" stroke-linejoin="round"/>${(tile.row * 5 + tile.col * 3) % 7 === 0 ? '<path d="M16 40 C16 24 34 20 42 30 M18 40 V46 M28 38 V46 M42 30 L46 24 M42 30 L48 32" fill="none" stroke="#5c5450" stroke-width="3" stroke-linecap="round"/>' : (tile.row * 5 + tile.col * 3) % 7 === 3 ? '<path d="M30 30 m0 -3 c6 0 6 8 0 8 c-9 0 -9 -14 1 -14 c13 0 13 20 -1 20" fill="none" stroke="#5c5450" stroke-width="3" stroke-linecap="round"/>' : '<path d="M14 20 L24 26 L22 36" fill="none" stroke="#7c7870" stroke-width="2.500" stroke-linecap="round"/>'}`));
      const star = cover(tile, 'inset:0', '<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M30 4 L36 24 L56 30 L36 36 L30 56 L24 36 L4 30 L24 24 Z" fill="#fff4c4"/></svg>');
      const line = cover(tile, `inset:5%;border-radius:22%;border:2.500px solid ${['#5cfcec', '#fc6cdc', '#9c8cfc'][(tile.row + tile.col) % 3]!};background:${['#5cfcec', '#fc6cdc', '#9c8cfc'][(tile.row + tile.col) % 3]!}33;box-sizing:border-box`);
      const [at, off] = [stone + own * 450, stars + own * 350];
      track(rock, [[at, { o: 0, s: 1.200 }], [at + 160, { o: 1, s: 1 }], [off, { o: 1 }], [off + 180, { o: 0, s: 0.700 }]]);
      track(star, [[off, { o: 0, s: 0.300 }], [off + 180, { o: 1, s: 0.450 + own * 0.550 }], [neon, { o: 1 }], [neon + 150, { o: 0 }]]);
      track(line, [[neon - 1, { o: 0, s: 0.500 }], [neon + 150, { o: 1 }, OUT], [neon + 320, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 120, duration: 120, fill: 'forwards' });
      const lift = { x: tile.dx * 0.060, y: tile.dy * 0.060 };
      const leave = gone + (1 - far) * 420;
      track(tile.el, [[off, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [off + 420, { ...lift, r: 30 }, IN], [dot + far * 200, { ...lift, r: 60 }, IN], [bang - 60, { x: -tile.dx, y: -tile.dy, r: 360, s: 0.060 }, 'linear'], [bang + 60, { x: -tile.dx, y: -tile.dy }, OUT], [neon - 60, { x: tile.dx * 0.120, y: tile.dy * 0.120, r: 720, s: 1.050 }, SOFT], [neon + 300, { x: 0, y: 0, r: 720, s: 1 }], [leave, { x: 0, y: 0, s: 1, o: 1 }, IN], [leave + 420, { x: tile.dx * 2.600, y: tile.dy * 2.600, s: 2.200, o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    const flash = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff 0 15%, #fcec9c 35%, #fcec9c00 70%)"></div>', b.mid.x, b.mid.y, Math.max(width, height) * 1.200);
    flash.style.zIndex = '7';
    track(flash, [[bang - 20, { s: 0.050, o: 0 }], [bang, { o: 1 }, OUT], [bang + 260, { s: 1 }], [bang + 600, { o: 0 }]]);
    b.say('tok', 200, 400, 560, 690, 800, 890);
    b.say('thud', stone + 200);
    b.say('theremin', stars);
    b.say('boom', bang);
    b.say('beam', neon + 100);
    b.say('whoosh', gone + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c4c94, #b484b4 78%, #6c4c7c 78.200%, #54406c)');
    const [first, second, notices, argues, third, shuts, leaves] = [600, 1900, 2900, 3400, 6500, 7500, 8300];
    // Behind the open door it is some other time; it is not clear which, and there is a draught.
    const dh = h * (phone ? 0.500 : 0.620);
    const dw = dh * 0.560;
    const ground = p.floor - h * 0.050;
    const door = p.prop('', mid, dw, dh, ground - h * 0.060);
    door.style.zIndex = '2';
    door.innerHTML = `<div style="position:absolute;inset:0;overflow:hidden;border:6px solid ${L};border-bottom-width:3px;background:#241c5c;box-sizing:border-box;outline:7px solid #8c5c3c;border-radius:4px 4px 0 0"><div class="d1208-swirl" style="position:absolute;left:-60%;top:-12%;width:220%;aspect-ratio:1"><svg viewBox="0 0 200 200" style="display:block;width:100%;height:100%" aria-hidden="true">${range(5, (one) => `<path d="M100 100 C130 90 140 50 100 20 C60 0 10 40 4 90" transform="rotate(${one * 72} 100 100)" fill="none" stroke="${['#5cfcec', '#fc9cdc', '#fcec9c', '#9c8cfc', '#fff'][one]!}" stroke-width="9" stroke-linecap="round" opacity="0.800"/>`).join('')}</svg></div></div>`;
    track(door.querySelector<HTMLElement>('.d1208-swirl')!, [[0, { r: 0 }, 'linear'], [10000, { r: -900 }]]);
    const leaf = p.prop(svg('0 0 100 180', `<path d="M3 3 H97 V177 H3 Z" fill="#c4844c" ${S}/><path d="M16 16 H84 V78 H16 Z M16 94 H84 V164 H16 Z" fill="#d49c64" ${S}/><circle cx="50" cy="47" r="20" fill="#fff" ${S}/><path d="M50 47 V34 M50 47 L60 52" ${S}/><circle cx="87" cy="86" r="5" fill="#fcc43c" ${S}/>`).replace('<svg ', '<svg preserveAspectRatio="none" '), mid, dw, dh, ground - h * 0.060);
    leaf.style.zIndex = '3';
    leaf.style.transformOrigin = '0 50%';
    track(leaf, [[0, { sx: 1 }], [first - 250, { sx: 1 }, IN], [first, { sx: -0.450 }, SOFT], ...range(12, (one): Key => [first + 400 + one * 480, { sx: one % 2 ? -0.450 : -0.380 }, SOFT]), [shuts, { sx: -0.420 }, IN], [shuts + 260, { sx: 1 }]]);
    const size = h * (phone ? 0.320 : 0.400);
    const spread = phone ? w * 0.265 : h * 0.460;
    const coat = catCoat(0);
    const GEAR = (up: boolean) => `<g transform="translate(0 ${up ? -9 : 0})"><path d="M12 19 H38" stroke="#6c4830" stroke-width="3.400"/><circle cx="19.500" cy="20" r="5.200" fill="#b4ecf4" stroke="#b8862c" stroke-width="2.200"/><circle cx="30.500" cy="20" r="5.200" fill="#b4ecf4" stroke="#b8862c" stroke-width="2.200"/><path d="M17 19 l3 -2 M28 19 l3 -2" stroke="#fff" stroke-width="1.500" stroke-linecap="round"/></g><path d="M13 33 C20 37 30 37 37 33 L38 38 C30 42 20 42 12 38 Z" fill="#c4443c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>`;
    const pose = (side: number, mood: 'calm' | 'happy' | 'scared', up: boolean, paw?: [number, [number, number]], z = '6') => { const el = p.prop(catSitSvg(0, mood, mood === 'scared' ? 'flat' : 'up', paw ? { front: paw[0] > 0 ? 'left' : 'right' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${GEAR(up)}${paw ? catHold(coat, '', [paw] as never) : ''}</svg>`), mid + side * spread, size * 0.780, size, ground); el.style.zIndex = z; return el; };
    const inside = (el: HTMLElement, at: number, side: number, until: number, more: Key[] = []) => track(el, [[at, { o: 0, x: -side * spread, y: -h * 0.050, s: 0.350 }], [at + 1, { o: 1 }, OUT], [at + 350, { x: -side * spread * 0.450, y: -h * 0.130, s: 0.800 }, IN], [at + 650, { x: 0, y: 0, s: 1 }, OUT], [at + 740, { sy: 0.930 }, SOFT], [at + 880, { sy: 1 }], ...more, [until, { o: 1 }], [until + 1, { o: 0 }]]);
    const [one, two] = [pose(-1, 'happy', false), pose(1, 'happy', false)];
    inside(one, first, -1, notices);
    inside(two, second, 1, notices);
    const shocked = [-1, 1].map((side) => pose(side, 'scared', true));
    for (const el of shocked) track(el, [[notices, { o: 0, y: 0 }], [notices + 1, { o: 1 }, OUT], [notices + 140, { y: -h * 0.050 }, IN], [notices + 280, { y: 0 }], [argues, { o: 1 }], [argues + 1, { o: 0 }]]);
    // You did. No, you did. No: you will.
    const beat = 520;
    for (const side of [-1, 1]) {
      const point = pose(side, 'calm', true, side < 0 ? [1, [51, 30]] : [-1, [-1, 30]]);
      const sulk = pose(side, 'calm', true);
      const turns: [number, boolean][] = range(6, (index) => [argues + index * beat, (index % 2 === 0) === (side < 0)]);
      const keys = (mine: boolean): Key[] => [[argues, { o: 0, r: 0 }], ...turns.flatMap(([at, points]): Key[] => { const on = points === mine; return [[at + 1, { o: on ? 1 : 0 }], ...(on && mine ? [[at + 90, { r: side * -8 }, SOFT], [at + 300, { r: side * -3 }]] as Key[] : []), [at + beat, { o: on ? 1 : 0, r: 0 }]]; })];
      track(sulk, [...keys(false), [third + 120, { o: 1 }], [third + 121, { o: 0 }]]);
      const stare = pose(side, 'scared', true);
      track(point, [...keys(true), [third + 121, { o: 0 }]]);
      track(stare, [[third + 120, { o: 0 }], [third + 121, { o: 1 }], [third + 260, { y: -h * 0.030 }, IN], [third + 380, { y: 0 }], [leaves + 300, { o: 1 }], [leaves + 301, { o: 0 }]]);
      const friends = pose(side, 'happy', true, side < 0 ? [-1, [2, 16]] : [1, [48, 16]]);
      track(friends, [[leaves + 300, { o: 0 }], [leaves + 301, { o: 1 }], ...range(6, (index): Key => [leaves + 400 + index * 210, { r: index % 2 ? 4 : -4 }, SOFT])]);
    }
    const bw = h * (phone ? 0.170 : 0.200);
    for (const index of range(6, (value) => value)) {
      const side = index % 2 ? 1 : -1;
      const at = argues + index * beat;
      const other = index % 2 ? -1 : 1;
      const bubble = p.prop(svg('0 0 100 90', `<path d="M16 4 H84 C94 4 97 10 97 18 V52 C97 62 92 66 84 66 H${side < 0 ? 46 : 74} L${side < 0 ? 24 : 76} 86 L${side < 0 ? 28 : 54} 66 H16 C7 66 3 62 3 52 V18 C3 10 7 4 16 4 Z" fill="#fff" ${S}/><path d="M22 14 H46 V58 H22 Z" fill="#241c5c" ${S}/><path d="M22 14 L12 20 V60 L22 58 Z" fill="#c4844c" ${S}/><path d="${other > 0 ? 'M54 36 H82 M72 26 L83 36 L72 46' : 'M84 36 H56 M66 26 L55 36 L66 46'}" fill="none" stroke="#c4443c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`), mid + side * spread, bw, bw * 0.900, ground - size * 1.030);
      bubble.style.zIndex = '8';
      track(bubble, [[at, { s: 0, o: 1 }, OUT], [at + 130, { s: 1.120 }, SOFT], [at + 230, { s: 1 }], [at + beat * 1.500, { s: 1 }, IN], [at + beat * 1.500 + 110, { s: 0 }]]);
    }
    // The third one is from later on, and has had this conversation twice already.
    const wise = pose(0, 'calm', true, undefined, '5');
    track(wise, [[third, { o: 0, y: -h * 0.060, s: 0.350 }], [third + 1, { o: 1 }, OUT], [third + 400, { y: -h * 0.060, s: 0.800 }, IN], [third + 650, { y: h * 0.010, s: 0.950 }, OUT], [third + 740, { sy: 0.940 }, SOFT], [third + 860, { sy: 1 }], [shuts - 120, { r: 0 }, IN], [shuts + 100, { r: -9 }, SOFT], [shuts + 500, { r: 0 }]]);
    p.say('beam', first, second, third);
    p.say('thud', first + 650, second + 650, third + 650);
    p.voice('meow3', notices, 1, 0.450);
    p.voice('meow3', notices + 80, 1.040, 0.450);
    for (const index of range(6, (value) => value)) p.voice(index % 2 ? 'meow2' : 'meow4', argues + index * beat, 1 + index * 0.040, 0.450);
    p.say('stomp', shuts + 260);
    p.voice('chitter', leaves + 300, 1, 0.450);
  }],
  show: { shapes: ['star', 'dot', 'spark'], colors: ['#5cfcec', '#fc9cdc', '#fcc43c', '#9c8cfc'] },
};
export default day;
