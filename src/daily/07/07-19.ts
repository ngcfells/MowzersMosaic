/** Flight Attendant Day: arms point out the exits, and the tiles leave their seats row by row, from the back; a drinks cart, a bump, and every cup hangs in the air till the hand under it comes back. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

type Spot = readonly [number, number];
const HAT = '<path d="M15 9 C17 0 33 -1 36 7 L37 11 H14 Z" fill="#2c4c94" stroke="#101c3c" stroke-width="1.900" stroke-linejoin="round"/><path d="M30 3 l6 -3 M31 5 h7" stroke="#ffd84c" stroke-width="2" stroke-linecap="round"/>';
const SCARF = '<path d="M14 32 C20 37 30 37 36 32 L37 36 C30 41 20 41 13 36 Z" fill="#e8404c" stroke="#4c0c14" stroke-width="1.600" stroke-linejoin="round"/><path d="M33 37 L41 46 L35 47 L30 39 Z" fill="#e8404c" stroke="#4c0c14" stroke-width="1.600" stroke-linejoin="round"/>';
const crew = (paint: number, left: Spot, right: Spot, mood: 'calm' | 'happy' | 'scared' = 'calm') => catSitSvg(paint, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${SCARF}${HAT}${catHold(catCoat(paint), '', [[-1, left], [1, right]])}</svg>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [boards, points] = [150, 1000];
    const rows = b.rows;
    for (const tile of b.tiles) {
      const own = b.random();
      const at = boards + own * 300;
      const seat = cover(tile, `inset:2%;border-radius:22% 22% 12% 12%;background:${tile.row % 2 ? '#3c6cb8' : '#4478c4'};box-shadow:inset 0 0 0 2px #1c3868`, '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M10 6 H30 V15 H10 Z" fill="#fff" opacity="0.900"/><path d="M7 30 H33" stroke="#1c3868" stroke-width="2.600" stroke-linecap="round"/><path d="M17 27 H23 V33 H17 Z" fill="#c8d0dc" stroke="#1c3868" stroke-width="1.400"/></svg>');
      track(seat, [[at, { o: 0 }], [at + 250, { o: 1 }]]);
      // From the back, please. Those by the door first; and the bag, yes, the bag stays here.
      const side = tile.col < b.cols / 2 ? -1 : 1;
      const place = side < 0 ? tile.col : b.cols - 1 - tile.col;
      const goes = 1900 + (tile.row / rows) * 2300 + place * 55;
      const far = side < 0 ? tile.x : b.view.width - tile.x;
      const steps = 5;
      track(tile.el, [[goes, { x: 0, y: 0, r: 0 }, OUT], [goes + 90, { y: -b.size * 0.220, r: side * 6 }, IN], ...range(steps, (step): Key => [goes + 90 + ((step + 1) * 620) / steps, { x: (side * (far + b.size) * (step + 1)) / steps, y: step % 2 ? -b.size * 0.200 : 0, r: step % 2 ? side * 8 : -side * 4 }])]);
    }
    const size = Math.min(width * 0.560, height * 0.440, 190);
    const poses: readonly (readonly [Spot, Spot])[] = [[[12, 46], [38, 46]], [[-7, 33], [57, 33]], [[17, 22], [33, 22]], [[-7, 33], [57, 33]], [[4, 14], [46, 14]]];
    const beat = [0, points, points + 550, points + 1100, 4300, 99999];
    for (const [index, [one, two]] of poses.entries()) {
      const cat = b.prop(crew(3, one, two, index === 4 ? 'happy' : 'calm'), left + width / 2, bottom - size * 0.420, size * 0.780, size);
      cat.style.zIndex = '7';
      const [from, to] = [beat[index]!, beat[index + 1]!];
      track(cat, [[from, { o: index ? 0 : 1, y: index ? 0 : size * 2 }], [from + 1, { o: 1 }], ...(index ? [] : [[300, { y: size * 2 }, OUT] as Key, [700, { y: 0 }] as Key]), ...(index === 3 ? range(7, (step): Key => [from + 200 + step * 300, { r: step % 2 ? 3 : -3 }, SOFT]) : []), ...(index === 4 ? [[4950, { y: 0 }, IN] as Key, [5450, { y: size * 2.400 }] as Key] : [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key])]);
    }
    for (const side of [-1, 1]) {
      const wide = Math.min(width * 0.260, 84);
      const sign = b.prop(svg('0 0 80 50', `<path d="M6 4 H74 V46 H6 Z" fill="#2ca45c" stroke="#0c4424" stroke-width="3" stroke-linejoin="round"/><path d="${side < 0 ? 'M60 25 H24 M36 13 L22 25 L36 37' : 'M20 25 H56 M44 13 L58 25 L44 37'}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`), b.mid.x + side * (width / 2 - wide * 0.400), bottom - size * 0.560, wide, wide * 0.625);
      sign.style.zIndex = '6';
      track(sign, [[points, { s: 0 }, OUT], [points + 220, { s: 1.150 }, SOFT], [points + 340, { s: 1 }], ...range(5, (one): Key => [points + 800 + one * 560, { s: one % 2 ? 1 : 1.120 }, SOFT]), [4700, { s: 1 }, IN], [4950, { s: 0 }]]);
    }
    b.say('pluck', points - 300, points - 120);
    b.say('swish', points, points + 550, points + 1100);
    b.say('scuttle', 2000, 2900, 3800);
    b.voice('meow2', 4350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#f4f0e8, #dcd8d0)');
    const [rolls, stops, bump, lands] = [300, 2300, 4100, 7000];
    // The wall with the windows; behind them the clouds are in a hurry.
    const cabin: HTMLElement[] = [];
    const count = phone ? 2 : 5;
    const size = h * 0.250;
    for (const one of range(count, (index) => index)) {
      const x = mid + (one - (count - 1) / 2) * h * (phone ? 0.330 : 0.400);
      const pane = p.prop(`<div style="position:absolute;inset:0;border-radius:44%;overflow:hidden;background:linear-gradient(#58acf0,#c0e4fc)"><svg class="cloud" viewBox="0 0 200 60" aria-hidden="true" style="position:absolute;left:-60%;top:46%;width:260%"><path d="M10 50 C0 36 16 28 26 34 C30 18 54 18 58 34 C70 28 78 42 70 50 Z M120 40 C112 28 126 22 134 27 C138 14 158 15 160 28 C172 24 178 36 170 41 Z" fill="#fff"/></svg></div><div style="position:absolute;inset:-7%;border-radius:46%;border:${(size * 0.080).toFixed(1)}px solid #fff;box-shadow:0 0 0 2px #a8a498, inset 0 0 0 2px #a8a498"></div>`, x, size * 0.760, size, p.floor - h * 0.520);
      pane.querySelector('.cloud')!.animate([{ transform: 'translateX(45%)' }, { transform: 'translateX(-60%)' }], { duration: 2600, delay: one * -420, iterations: Infinity });
      cabin.push(pane);
    }
    p.prop('', mid, w * 1.200, h * 0.080, p.floor - h * 0.840).style.background = 'linear-gradient(#c8c4bc, #ece8e0)';
    const floor = p.prop('', mid, w * 1.200, h * 0.120, p.floor + h * 0.020);
    floor.style.background = 'repeating-linear-gradient(90deg, #4c5c84 0 30px, #546690 30px 60px)';
    cabin.push(floor);
    // The plane drops, and with it everything that is screwed on.
    for (const thing of cabin) track(thing, [[bump, { y: 0 }, IN], [bump + 170, { y: h * 0.040 }, OUT], [bump + 420, { y: -h * 0.012 }, SOFT], [bump + 650, { y: 0 }], [lands, { y: 0 }, OUT], [lands + 90, { y: -h * 0.012 }, SOFT], [lands + 220, { y: 0 }]]);
    const span = Math.min(w, h * 1.300);
    const seatArt = svg('0 0 80 110', '<path d="M12 104 V20 C12 8 20 4 40 4 C60 4 68 8 68 20 V104 Z" fill="#3c6cb8" stroke="#142c54" stroke-width="3" stroke-linejoin="round"/><path d="M20 14 H60 V34 H20 Z" fill="#fff" opacity="0.900"/><path d="M6 66 H20 V104 H6 Z M60 66 H74 V104 H60 Z" fill="#5484cc" stroke="#142c54" stroke-width="3" stroke-linejoin="round"/>');
    const guests = phone ? [-0.350] : [-0.440, 0.450];
    const cups: { x: number; y: number; at: number }[] = [];
    for (const [index, x] of guests.entries()) {
      const tall = h * 0.420;
      p.prop(seatArt, mid + span * x, tall * 0.730, tall, p.floor - h * 0.040).style.zIndex = '2';
      const guest = p.prop(catSitSvg([1, 5][index]!, 'calm'), mid + span * x, h * 0.230, h * 0.295, p.floor - h * 0.110);
      guest.style.zIndex = '3';
      track(guest, [[bump + 100, { y: 0 }, OUT], [bump + 700, { y: -h * 0.130, r: index ? 8 : -8 }, SOFT], [bump + 1600, { y: -h * 0.110, r: index ? -4 : 4 }, SOFT], [lands - 300, { y: -h * 0.130, r: 0 }, IN], [lands, { y: 0 }, OUT], [lands + 120, { sy: 0.880 }, SOFT], [lands + 300, { sy: 1 }]]);
    }
    const cartX = mid + span * (phone ? 0.260 : 0.130);
    const cartWide = h * (phone ? 0.260 : 0.320);
    const crewX = cartX - cartWide * (phone ? 0.860 : 0.900);
    const top = p.floor - h * 0.030 - cartWide * 1.055;
    const cart = p.prop(svg('0 0 100 110', '<path d="M8 8 H92 V94 H8 Z" fill="#c8d0dc" stroke="#2c3448" stroke-width="3" stroke-linejoin="round"/><path d="M4 3 H96 V13 H4 Z" fill="#e8ecf4" stroke="#2c3448" stroke-width="3" stroke-linejoin="round"/><path d="M16 22 H84 V50 H16 Z M16 58 H84 V86 H16 Z" fill="#dce2ec" stroke="#6c7890" stroke-width="2.600"/><path d="M42 34 H58 M42 70 H58" stroke="#2c3448" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="101" r="7" fill="#4c5468" stroke="#2c3448" stroke-width="2.600"/><circle cx="80" cy="101" r="7" fill="#4c5468" stroke="#2c3448" stroke-width="2.600"/>'), cartX, cartWide, cartWide * 1.100, p.floor - h * 0.030);
    cart.style.zIndex = '5';
    const roll = -w * 0.900;
    track(cart, [[rolls, { x: roll }, OUT], [stops, { x: 0, y: 0, r: 0 }], [bump, { y: 0 }, OUT], [bump + 350, { y: -h * 0.030, r: 3 }, SOFT], [bump + 900, { y: 0, r: 0 }]]);
    const tall = h * (phone ? 0.350 : 0.420);
    const poses: readonly (readonly [string, number, number, readonly Key[]])[] = [
      [crew(0, [10, 46], [56, 38]), 0, bump + 100, [[rolls, { x: roll }, OUT], [stops, { x: 0 }], ...range(5, (one): Key => [stops + 250 + one * 330, { r: one % 2 ? 3 : -3 }, SOFT]), [bump, { r: 0 }]]],
      [crew(0, [-6, 12], [56, 10], 'scared'), bump + 100, lands - 700, [[bump + 101, { y: 0 }, OUT], [bump + 650, { y: -h * 0.200, r: -14 }, SOFT], [bump + 1300, { y: -h * 0.160, r: 10 }, SOFT], [lands - 750, { y: -h * 0.180, r: 0 }]]],
      [crew(0, [2, 40], [52, 26]), lands - 700, 99999, [[lands - 699, { y: -h * 0.180 }, IN], [lands - 380, { y: 0 }, OUT], [lands - 280, { sy: 0.900 }, SOFT], [lands - 100, { sy: 1 }], ...range(7, (one): Key => [lands + 500 + one * 340, { r: one % 2 ? 4 : -4 }, SOFT])]],
    ];
    for (const [art, from, to, keys] of poses) { const cat = p.prop(art, crewX, tall * 0.780, tall, p.floor - h * 0.030); cat.style.zIndex = '6'; track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); }
    for (const one of range(4, (index) => index)) cups.push({ x: cartX + (one - 1.500) * cartWide * 0.230, y: top, at: stops + 200 + one * 330 });
    const colors = ['#ff9c3c', '#d8404c', '#f8e07c', '#7c4c2c'];
    for (const [index, { x, y, at }] of cups.entries()) {
      const wide = h * 0.062;
      const cup = p.prop(`<svg viewBox="0 0 40 48" aria-hidden="true" overflow="visible"><path d="M6 6 H34 L31 45 H9 Z" fill="#ffffffc0" stroke="#4c5468" stroke-width="2.600" stroke-linejoin="round"/><path d="M8.500 18 H31.500 L30 43 H10 Z" fill="${colors[index]!}"/></svg>`, x, wide, wide * 1.200, y);
      cup.style.zIndex = '7';
      cup.style.transformOrigin = '50% 50%';
      const high = h * (0.170 + ((index * 3) % 4) * 0.055);
      const land = lands + index * 70;
      track(cup, [[at, { s: 0, o: 1 }, OUT], [at + 180, { s: 1.150 }, SOFT], [at + 290, { s: 1 }], [bump, { y: 0 }, OUT], [bump + 600, { y: -high, r: index % 2 ? 30 : -30 }, SOFT], ...range(5, (step): Key => [bump + 1000 + step * 360, { y: -high + (step % 2 ? 1 : -1) * h * 0.012, r: (index % 2 ? 1 : -1) * (30 + step * 14) * (step < 4 ? 1 : 0) }, SOFT]), [land - 320, { r: 0, y: -high }, IN], [land, { y: 0 }, OUT], [land + 110, { sy: 0.820 }, SOFT], [land + 240, { sy: 1 }]]);
      // What was in it is up there too, in balls, taking its time.
      for (const ball of range(3, (each) => each)) {
        const bead = p.prop('', x, h * (0.018 + ball * 0.007), h * (0.018 + ball * 0.007), y - h * 0.030);
        bead.style.cssText += `;background:${colors[index]!};border-radius:50%;z-index:8`;
        track(bead, [[bump + 380, { o: 0, y: -high * 0.800 }], [bump + 390, { o: 1 }, OUT], [bump + 1000, { x: (ball - 1) * h * 0.050 + (index - 1.500) * h * 0.030, y: -high - h * (0.080 + ball * 0.035) }, SOFT], [land - 700, { y: -high - h * (0.100 + ball * 0.030), x: (ball - 1) * h * 0.030 }, IN], [land - 60, { x: 0, y: -h * 0.010 }], [land - 50, { o: 0 }]]);
      }
      p.say('tok', at, land);
    }
    const sign = p.prop(svg('0 0 90 50', '<path d="M4 4 H86 V46 H4 Z" fill="#24283c" stroke="#101420" stroke-width="3" stroke-linejoin="round"/><path d="M10 26 H34 M56 26 H80" stroke="#ffb84c" stroke-width="7" stroke-linecap="round"/><path d="M34 15 H56 V37 H34 Z" fill="none" stroke="#ffb84c" stroke-width="5" stroke-linejoin="round"/><path d="M45 21 V31" stroke="#ffb84c" stroke-width="4" stroke-linecap="round"/>'), mid - (phone ? w * 0.330 : span * 0.250), h * 0.140, h * 0.078, p.floor - h * 0.800);
    track(sign, [[bump - 1, { o: 0 }], [bump, { o: 1 }], [lands + 900, { o: 1 }], [lands + 1100, { o: 0 }]]);
    p.say('rattle', rolls, rolls + 700, rolls + 1400);
    p.say('pluck', bump + 30, bump + 260);
    p.say('gust', bump);
    p.voice('meow5', bump + 300);
    p.voice('meow4', lands + 600);
    p.say('snare', lands + 900);
  }],
  show: { shapes: ['star', 'dot', 'paper'], colors: ['#2c4c94', '#e8404c', '#ffd84c', '#c0e4fc'] },
};
export default day;
