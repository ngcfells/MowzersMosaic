/** World Sea Turtle Day: sand heaves, small flippers dig out from under the tiles, and all run for the water; a tiny turtle swims off one side of the page and comes in on the other, huge and old. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** Just hatched, from above, its head down: 40 x 46. */
const HATCHLING = svg('0 0 40 46', '<g fill="#7c9c6c" stroke="#24382c" stroke-width="1.800" stroke-linejoin="round"><g class="flap one" style="transform-origin:11px 26px"><path d="M12 24 C4 24 -2 32 -2 38 C6 38 12 34 14 30 Z"/></g><g class="flap two" style="transform-origin:29px 26px"><path d="M28 24 C36 24 42 32 42 38 C34 38 28 34 26 30 Z"/></g><path d="M12 10 C8 6 4 6 2 8 C4 12 8 14 13 14 Z M28 10 C32 6 36 6 38 8 C36 12 32 14 27 14 Z"/><path d="M14 32 C14 44 26 44 26 32 Z"/></g><path d="M20 4 C30 4 32 16 30 24 C28 32 24 35 20 35 C16 35 12 32 10 24 C8 16 10 4 20 4 Z" fill="#4c7c5c" stroke="#24382c" stroke-width="2"/><path d="M20 8 L26 14 L24 24 L20 28 L16 24 L14 14 Z" fill="none" stroke="#a4c48c" stroke-width="1.600" stroke-linejoin="round"/><circle cx="16.500" cy="38" r="1.500" fill="#17120f"/><circle cx="23.500" cy="38" r="1.500" fill="#17120f"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [heaves, wave] = [900, 3700];
    // First it is only a beach.
    for (const tile of b.tiles) {
      const at = 200 + (tile.row / Math.max(1, b.rows)) * 350 + b.random() * 150;
      const sand = cover(tile, `inset:-1.500px;background:radial-gradient(circle at ${(b.random() * 80 + 10).toFixed(0)}% ${(b.random() * 80 + 10).toFixed(0)}%, #dcbc84 0 2px, transparent 3px), radial-gradient(circle at ${(b.random() * 80 + 10).toFixed(0)}% ${(b.random() * 80 + 10).toFixed(0)}%, #fff0c8 0 2px, transparent 3px), #f0d8a4`);
      track(sand, [[at, { o: 0 }], [at + 280, { o: 1 }]]);
      // It heaves, here and there and then everywhere; and what the water takes it takes from below.
      const beat = heaves + b.random() * 900;
      const gone = wave + 250 + (1 - (tile.y - top) / height) * 750;
      track(tile.el, [[beat, { y: 0, s: 1 }, SOFT], [beat + 180, { y: -b.size * 0.160, s: 1.080, r: 5 }, SOFT], [beat + 360, { y: 0, r: -4 }, SOFT], [beat + 540, { y: -b.size * 0.120, r: 3 }, SOFT], [beat + 700, { y: 0, s: 1, r: 0 }], [Math.max(gone, beat + 720), { o: 1 }], [Math.max(gone, beat + 720) + 200, { y: b.size * 0.500, o: 0 }]]);
    }
    const count = Math.min(26, b.tiles.length);
    const size = Math.min(width * 0.150, 58);
    for (const one of range(count, (each) => each)) {
      const x = left + width * (0.060 + ((one * 0.755 + 0.200) % 1) * 0.880);
      const y = top + height * (0.060 + ((one * 0.570 + 0.080) % 1) * 0.700);
      const at = 1500 + ((one * 7) % 13) * 85;
      const hole = b.prop('<svg viewBox="0 0 60 50" aria-hidden="true"><ellipse cx="30" cy="25" rx="27" ry="21" fill="#fbe8bc"/><ellipse cx="30" cy="25" rx="19" ry="14" fill="#a8804c"/></svg>', x, y, size * 1.150, size * 0.960);
      hole.style.zIndex = '4';
      track(hole, [[at - 150, { s: 0 }, OUT], [at + 100, { s: 1 }], [wave + 400, { o: 1 }], [wave + 800, { o: 0 }]]);
      const turtle = b.prop(HATCHLING, x, y, size * 0.800, size * 0.920);
      turtle.style.zIndex = '5';
      const goes = at + 500;
      const far = top + height - y;
      // All of them know which way, though not all of them know it straight.
      const steps = 8;
      const ms = 900 + far * 1.700;
      track(turtle, [[at, { s: 0, y: 0, r: (one % 5) * 22 - 44 }, OUT], [at + 260, { s: 1.100 }, SOFT], [at + 380, { s: 1 }], [goes, { y: 0 }, SOFT], ...range(steps, (step): Key => [goes + ((step + 1) / steps) * ms, { y: far * ((step + 1) / steps), x: (step % 2 ? 1 : -1) * size * 0.120, r: step % 2 ? 11 : -11 }]), [goes + ms + 1, { o: 0 }]]);
      turtle.querySelector('.one')!.animate([{ transform: 'rotate(-26deg)' }, { transform: 'rotate(30deg)' }, { transform: 'rotate(-26deg)' }], { duration: 240, iterations: Infinity });
      turtle.querySelector('.two')!.animate([{ transform: 'rotate(-30deg)' }, { transform: 'rotate(26deg)' }, { transform: 'rotate(-30deg)' }], { duration: 240, iterations: Infinity });
    }
    const sea = b.prop('<div style="position:absolute;inset:0;background:linear-gradient(#6cc8e0, #3c9cc8)"></div><svg viewBox="0 0 400 30" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;left:0;top:-22px;width:100%;height:26px"><path d="M0 30 V14 C30 2 60 24 100 12 C140 0 170 24 210 14 C250 2 290 26 330 12 C360 4 380 16 400 10 V30 Z" fill="#fff"/><path d="M0 30 V22 C30 10 60 30 100 20 C140 10 170 30 210 22 C250 12 290 32 330 20 C360 14 380 24 400 18 V30 Z" fill="#6cc8e0"/></svg>', left + width / 2, top + height / 2, width * 1.040, height * 1.020);
    sea.style.zIndex = '6';
    track(sea, [[2300, { y: b.view.height }, SOFT], [3000, { y: height * 0.900 }, SOFT], [wave - 200, { y: height * 0.960 }, SOFT], [wave + 1050, { y: 0 }, SOFT], [wave + 1200, {}, IN], [5580, { y: b.view.height * 1.020 }]]);
    b.say('scuttle', 1000, 1800, 2400, 3000);
    b.say('pop', 1500, 1750, 2000, 2300);
    b.say('splash', wave + 100, wave + 900);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8ce4f0, #3cb0d0 45%, #2478a8)');
    // Every crossing is some years. The light says so.
    const passes = [900, 2500, 4300, 6500];
    const tints = ['linear-gradient(#ffd8a8, #5cb0c0 45%, #2c7098)', 'linear-gradient(#8c94d8, #3c64a8 45%, #1c3870)', 'linear-gradient(#b8f0e4, #48b8c8 45%, #24809c)'];
    for (const [index, tint] of tints.entries()) p.sky(tint, passes[index + 1]! - 500, 900);
    p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">${[30, 110, 200, 290, 360].map((x, one) => `<path d="M${x} 0 H${x + 26} L${x + 80 - one * 14} 200 H${x - 50 - one * 6} Z" fill="#fff" opacity="${one % 2 ? 0.100 : 0.170}"/>`).join('')}</svg>`, mid, w, h * 1.200);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 C60 30 120 60 190 46 C260 34 320 62 400 40 V100 Z" fill="#f0dcb0"/><path d="M0 100 V74 C90 60 170 82 260 70 C320 62 370 76 400 70 V100 Z" fill="#e0c48c"/></svg>', mid, w, h * 0.180);
    for (const one of range(phone ? 5 : 10, (each) => each)) {
      const weed = p.prop(svg('0 0 40 100', `<path d="M20 100 C10 80 30 66 18 48 C10 32 28 20 20 2" fill="none" stroke="#1c5c4c" stroke-width="9" stroke-linecap="round"/><path d="M20 100 C10 80 30 66 18 48 C10 32 28 20 20 2" fill="none" stroke="${one % 2 ? '#3c9c74' : '#5cb084'}" stroke-width="5.500" stroke-linecap="round"/>`), ((one + 0.300 + (one % 3) * 0.200) / (phone ? 5 : 10)) * w, h * 0.080, h * (0.140 + (one % 3) * 0.050), p.floor - h * 0.040);
      // It has grown too, a little, by the last time.
      track(weed, range(7, (each): Key => [each * 1600, { r: (each + one) % 2 ? 5 : -5, s: 0.800 + each * 0.090 }, SOFT]));
    }
    /** A turtle at sea, 160 x 100, to the right. Old ones have what the years leave on a shell. */
    const turtle = (skin: string, shell: string, old: number) => svg('0 0 160 100', `<g stroke="#1c3428" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"><path d="M22 58 L4 66 L20 68 Z" fill="${skin}"/><g class="hind" style="transform-origin:36px 64px"><path d="M40 60 C26 66 18 78 20 88 C34 88 46 78 50 68 Z" fill="${skin}"/></g><path d="M112 50 C120 40 132 36 142 40 C152 44 152 56 144 60 C134 64 122 62 112 60 Z" fill="${skin}"/><path d="M20 58 C26 28 58 14 84 20 C106 24 118 42 118 58 C90 70 44 70 20 58 Z" fill="${shell}"/><path d="M20 58 C44 70 90 70 118 58 C104 76 36 76 20 58 Z" fill="#f0e0b0"/><path d="M50 24 L58 40 L46 62 M58 40 H84 L94 26 M84 40 L94 62 M20 58 L34 44 L46 26 M34 44 L46 62 M106 34 L100 46 L118 58" fill="none" stroke-width="2"/><g class="fore" style="transform-origin:98px 60px"><path d="M104 56 C108 74 98 92 80 98 C74 88 82 68 92 58 Z" fill="${skin}"/><path d="M98 68 l-6 4 M94 78 l-6 4" fill="none" stroke-width="1.800"/></g></g><circle cx="138" cy="47" r="${old > 2 ? 3 : 4}" fill="#17120f"/><circle cx="139.500" cy="45.500" r="1.300" fill="#fff"/><path d="M150 53 q-5 4 -11 2" fill="none" stroke="#1c3428" stroke-width="2" stroke-linecap="round"/>${old > 1 ? '<g fill="#e8e0d0" stroke="#6c6454" stroke-width="1.200"><circle cx="66" cy="27" r="3.600"/><circle cx="73" cy="31" r="2.600"/><circle cx="100" cy="38" r="3"/><circle cx="38" cy="50" r="2.800"/></g>' : ''}${old > 2 ? '<path d="M34 34 C30 22 36 18 32 8 M44 26 C40 14 48 12 44 2 M56 20 C54 10 60 8 58 -4" fill="none" stroke="#3c8c5c" stroke-width="4" stroke-linecap="round"/><path d="M132 40 q6 -5 12 -1 M134 54 q4 3 8 2 M124 44 v10 M120 46 v8" fill="none" stroke="#1c3428" stroke-width="1.600" stroke-linecap="round"/><g fill="#ffb8a0" stroke="#8c4c3c" stroke-width="1.200"><path d="M84 20 l3 -8 l3 8 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 Z"/></g>' : ''}`);
    const most = Math.min(w * 1.150, h * 1.250);
    const sizes = [h * 0.090, h * 0.240, h * 0.520, most];
    const looks = [['#8cac74', '#4c7c5c'], ['#84a870', '#4c8060'], ['#7c9c74', '#547c58'], ['#8c9c80', '#5c7c5c']] as const;
    for (const [index, at] of passes.entries()) {
      const wide = sizes[index]!;
      const tall = wide * 0.625;
      const one = p.prop(turtle(looks[index]![0], looks[index]![1], index), mid, wide, tall, p.floor - h * [0.560, 0.480, 0.320, 0.170][index]!);
      const reach = w / 2 + wide * 0.620;
      const last = index === 3;
      const ms = [1900, 2100, 2500, 0][index]!;
      const swing = h * 0.020 * (index + 1);
      if (last) track(one, [[at, { x: -reach }, OUT], [at + 1500, { x: 0, y: 0 }, SOFT], ...range(4, (each): Key => [at + 2000 + each * 480, { x: h * 0.020 * (each + 1), y: each % 2 ? 0 : -swing * 0.400, r: each % 2 ? 0 : -1.500 }, SOFT])]);
      else track(one, [[at, { x: -reach }], ...range(6, (each): Key => [at + ((each + 1) / 6) * ms, { x: -reach + reach * 2 * ((each + 1) / 6), y: each % 2 ? 0 : -swing, r: each % 2 ? 4 : -4 }, SOFT])]);
      const beat = 520 + index * 330;
      one.querySelector('.fore')!.animate([{ transform: 'rotate(-34deg)' }, { transform: 'rotate(38deg)' }, { transform: 'rotate(-34deg)' }], { duration: beat, iterations: Infinity, easing: 'ease-in-out' });
      one.querySelector('.hind')!.animate([{ transform: 'rotate(14deg)' }, { transform: 'rotate(-16deg)' }, { transform: 'rotate(14deg)' }], { duration: beat, iterations: Infinity, easing: 'ease-in-out' });
      p.say('bubble', at + 500);
    }
    // And there is somebody just hatched, going the same way. The old one makes room.
    const child = p.prop(turtle('#8cac74', '#4c7c5c', 0), mid, h * 0.090, h * 0.056, p.floor - h * 0.100);
    child.querySelector('.fore')!.animate([{ transform: 'rotate(-34deg)' }, { transform: 'rotate(38deg)' }, { transform: 'rotate(-34deg)' }], { duration: 360, iterations: Infinity, easing: 'ease-in-out' });
    track(child, [[7900, { x: -w / 2 - h * 0.080 }], ...range(8, (each): Key => [7900 + (each + 1) * 250, { x: -w / 2 + (w * 0.780) * ((each + 1) / 8), y: each % 2 ? 0 : -h * 0.014 }, SOFT])]);
    for (const one of range(12, (each) => each)) {
      const size = h * (0.016 + (one % 4) * 0.008);
      const bubble = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.500" fill="#ffffff40" stroke="#e4faff" stroke-width="1.600"/></svg>', ((one * 0.618) % 1) * w, size, size, p.floor - h * 0.080);
      track(bubble, [[500 + one * 700, { y: 0, o: 0 }], [600 + one * 700, { o: 1 }], [2500 + one * 700, { y: -h, x: h * 0.040 }]]);
    }
    p.say('hum', 6700);
    p.say('squeak', 8300);
  }],
  show: { shapes: ['bubble', 'drop', 'leaf'], colors: ['#4c7c5c', '#8ce4f0', '#f0dcb0', '#ffb8a0'] },
};
export default day;
