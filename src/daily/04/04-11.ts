/** Pet Day: a leash goes round the board and takes it for a walk, with the tiles trotting at heel; a photo of all pets is taken again and again, and one always moves. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg, dogCoat, dogFace } from '../../ui/pets';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, top, width, height, bottom } = b.box;
    // A leash comes in from the right, goes once round the board, and clicks shut.
    const [w, h] = [b.view.width, b.view.height];
    const pad = b.size * 0.2;
    const [x0, x1, y0, y1] = [left - pad, right + pad, top - pad, bottom + pad];
    const leash = b.prop(`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="lead" d="M${w + 40} ${b.mid.y} H${x1} V${y1 - 14} Q${x1} ${y1} ${x1 - 14} ${y1} H${x0 + 14} Q${x0} ${y1} ${x0} ${y1 - 14} V${y0 + 14} Q${x0} ${y0} ${x0 + 14} ${y0} H${x1 - 14} Q${x1} ${y0} ${x1} ${y0 + 14} V${b.mid.y}" fill="none" stroke="#e0405c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/></svg>`, w / 2, h / 2, w, h);
    leash.style.zIndex = '4';
    leash.querySelector('.lead')!.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: 400, duration: 1300, fill: 'both', easing: 'ease-in-out' });
    const clasp = b.prop(svg('0 0 30 30', '<circle cx="15" cy="15" r="11" fill="none" stroke="#8a6414" stroke-width="7"/><circle cx="15" cy="15" r="11" fill="none" stroke="#ffd45c" stroke-width="4"/>'), x1, b.mid.y, 28);
    clasp.style.zIndex = '4';
    // Tugs, a sniff at the corner where it will not go on, and then off at a run.
    const go = [2050, 2450, 2850] as const;
    const pull = width * 0.05;
    const together: Key[] = [[go[0], { x: 0 }, OUT], [go[0] + 200, { x: pull }, SOFT], [go[1], { x: pull * 0.6 }, OUT], [go[1] + 200, { x: pull * 1.7 }], [go[2], {}, SOFT], [3500, { x: pull * 1.5 }], ...range(12, (one): Key => [3500 + ((one + 1) / 12) * 1700, { x: pull * 1.5 + ((one + 1) / 12) ** 1.9 * (w * 1.05 - pull * 1.5) }])];
    track(leash, together);
    track(clasp, [[1690, { s: 0 }, OUT], [1800, { s: 1.3 }], [1900, { s: 1 }], ...together]);
    for (const tile of b.tiles) {
      const lag = ((right - tile.x) / width) * 130;
      const keys: Key[] = [[1700, { y: 0, r: 0 }], [1760, { sx: 0.96, sy: 0.96 }], [1860, { sx: 1, sy: 1 }], [go[0] + lag, { x: 0 }, OUT], [go[0] + 200 + lag, { x: pull, r: 7 }, SOFT], [go[1] + lag, { x: pull * 0.6, r: 0 }, OUT], [go[1] + 200 + lag, { x: pull * 1.7, r: 7 }], [go[2] + lag, { r: 0 }, SOFT], [3500, { x: pull * 1.5 }]];
      // Little trotting steps, every other one up.
      const steps = 12;
      for (const one of range(steps, (index) => index)) {
        const part = (one + 1) / steps;
        const at = 3500 + part * 1700;
        const ease = part ** 1.9;
        keys.push([at, { x: pull * 1.5 + ease * (w * 1.05 - pull * 1.5), y: (one + tile.row + tile.col) % 2 && one < steps - 1 ? -b.size * 0.34 : 0, r: (one + tile.col) % 2 ? 6 : -4 }]);
      }
      track(tile.el, keys);
    }
    // Whoever holds the other end is never seen; whoever comes along is.
    const pup = Math.min(height * 0.2, 90);
    const tag = b.prop(svg('0 0 40 40', `${dogFace(20, 20, 15, dogCoat(1))}`), left - pup * 0.2, bottom - pup * 0.4, pup);
    tag.style.zIndex = '4';
    track(tag, [[3500, { x: -w * 0.6 }], ...range(14, (one): Key => [3500 + (one + 1) * 125, { x: -w * 0.6 + ((one + 1) / 14) ** 1.5 * w * 1.8, y: one % 2 ? 0 : -pup * 0.2, r: one % 2 ? 7 : -7 }])]);
    b.say('swish', 500, 1100);
    b.say('clank', 1750);
    b.say('scuttle', 2100, 3600, 4200, 4700);
    b.say('jingle', 3500);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#5c4a6a, #8a6a7a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A photographer's cloth, and a bench on it.
    const wide = Math.min(w * 0.96, h * 1.3);
    p.prop('<svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0 H194 V84 C194 96 200 108 200 120 H0 C0 108 6 96 6 84 Z" fill="#8ac0c8"/><path d="M6 0 H194 V4 H6 Z" fill="#4a3a4a"/><path d="M50 4 C46 40 54 70 48 96 M150 4 C156 40 144 70 152 96" fill="none" stroke="#6aa0ac" stroke-width="3"/></svg>', mid, wide, h * 0.94);
    const benchFoot = p.floor - h * 0.07;
    const bench = h * 0.16;
    p.prop('<svg viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H200 V10 H0 Z" fill="#c89058" stroke="#5c3820" stroke-width="2"/><path d="M10 10 H24 V30 H10 Z M176 10 H190 V30 H176 Z" fill="#a87444" stroke="#5c3820" stroke-width="2"/></svg>', mid, wide * 0.86, bench, benchFoot);
    const seat = benchFoot - bench;
    const floor = p.floor - h * 0.025;
    const size = Math.min(h * 0.27, wide * 0.21);
    const span = wide * 0.86;
    // Everyone, and even the stick insect.
    const parrot = svg('0 0 50 70', '<path d="M26 46 C28 58 26 66 22 70 L18 48 Z" fill="#3a70c0" stroke="#1c2c5c" stroke-width="1.800"/><path d="M12 24 C12 6 38 4 40 22 C44 44 34 58 24 58 C12 54 10 40 12 24 Z" fill="#e8404c" stroke="#7a1420" stroke-width="2"/><path d="M32 28 C44 34 42 52 28 58 C24 46 26 34 32 28 Z" fill="#f7c83c" stroke="#7a1420" stroke-width="1.800"/><circle cx="21" cy="20" r="6" fill="#fff"/><circle cx="20" cy="20" r="2.400" fill="#17120f"/><path d="M13 18 C2 18 2 30 8 34 C10 28 14 28 15 26 Z" fill="#4a4038" stroke="#1c1410" stroke-width="1.600"/><path d="M20 58 v6 M28 57 v7" stroke="#4a4038" stroke-width="2.600"/>');
    const rabbit = svg('0 0 50 70', '<path d="M17 28 C8 14 10 0 16 0 C22 2 22 16 22 26 Z M33 28 C42 14 40 0 34 0 C28 2 28 16 28 26 Z" fill="#fff" stroke="#6a5a5a" stroke-width="2"/><path d="M16 6 C16 12 17 18 19 22 M34 6 C34 12 33 18 31 22" stroke="#f0a8b4" stroke-width="3.400" stroke-linecap="round"/><path d="M10 68 C4 48 14 42 25 42 C36 42 46 48 40 68 Z" fill="#fff" stroke="#6a5a5a" stroke-width="2"/><ellipse cx="25" cy="34" rx="14" ry="12.500" fill="#fff" stroke="#6a5a5a" stroke-width="2"/><circle cx="19" cy="32" r="2.200" fill="#2c1a20"/><circle cx="31" cy="32" r="2.200" fill="#2c1a20"/><path d="M23 37 h4 l-2 2.600 Z" fill="#f08a9a"/><path d="M25 40 v2 M16 38 l-9 -1 M34 38 l9 -1" stroke="#6a5a5a" stroke-width="1.200"/><path d="M18 66 v-8 M32 66 v-8" stroke="#6a5a5a" stroke-width="1.800" stroke-linecap="round"/>');
    const tortoise = svg('0 0 80 44', '<path d="M14 38 h12 M50 38 h12" stroke="#6a8a3c" stroke-width="9" stroke-linecap="round"/><path d="M58 30 C66 30 64 14 72 12 C80 12 82 22 76 26 C72 34 66 38 58 36 Z" fill="#8ab04c" stroke="#3a5420" stroke-width="2"/><circle cx="74" cy="18" r="1.900" fill="#17120f"/><path d="M4 36 C6 12 24 4 36 4 C50 4 64 14 64 36 Z" fill="#a87840" stroke="#4a3014" stroke-width="2.200" stroke-linejoin="round"/><path d="M26 8 L22 22 L32 32 L46 28 L48 12 M22 22 L8 26 M46 28 L62 28" fill="none" stroke="#4a3014" stroke-width="1.800"/>');
    const fish = svg('0 0 50 56', '<path d="M12 8 H38 C38 14 48 18 48 32 C48 48 38 54 25 54 C12 54 2 48 2 32 C2 18 12 14 12 8 Z" fill="#c8ecf8" opacity="0.800" stroke="#5c8aa0" stroke-width="2"/><path d="M4 24 H46 C52 44 40 53 25 53 C10 53 -2 44 4 24 Z" fill="#6ac0e4" opacity="0.700"/><path d="M13 32 L20 37 L13 42 Z" fill="#f58a2c"/><ellipse cx="27" cy="37" rx="9" ry="6" fill="#f59a3c" stroke="#9a4c0c" stroke-width="1.200"/><circle cx="32" cy="36" r="1.500" fill="#17120f"/>');
    const hamster = svg('0 0 50 44', '<circle cx="13" cy="10" r="6" fill="#e0a868" stroke="#6a4420" stroke-width="1.800"/><circle cx="37" cy="10" r="6" fill="#e0a868" stroke="#6a4420" stroke-width="1.800"/><path d="M25 6 C42 6 48 20 46 32 C44 44 6 44 4 32 C2 20 8 6 25 6 Z" fill="#e0a868" stroke="#6a4420" stroke-width="2"/><ellipse cx="25" cy="30" rx="13" ry="11" fill="#fff3dc"/><circle cx="17" cy="19" r="2.300" fill="#17120f"/><circle cx="33" cy="19" r="2.300" fill="#17120f"/><path d="M23 24 h4 l-2 2.400 Z" fill="#e0708a"/><path d="M18 34 l4 2 M32 34 l-4 2" stroke="#6a4420" stroke-width="2.400" stroke-linecap="round"/>');
    const stick = svg('0 0 60 60', '<g fill="none" stroke="#6a7a2c" stroke-linecap="round"><path d="M14 52 L46 12" stroke-width="4"/><path d="M20 45 L8 38 L4 44 M20 45 L28 54 L24 59 M29 33 L16 24 L10 28 M29 33 L42 42 L44 50 M39 21 L28 10 L22 12 M39 21 L52 28 L58 25" stroke-width="2"/><path d="M46 12 L48 0 M46 12 L57 5" stroke-width="1.400"/></g><circle cx="47" cy="11" r="3" fill="#8a9a3c" stroke="#4a5620" stroke-width="1"/><circle cx="48" cy="10" r="0.900" fill="#17120f"/>');
    const dog = svg('0 0 60 80', `<path d="M14 78 C6 50 16 38 30 38 C44 38 54 50 46 78 Z" fill="${dogCoat(0).fur}" stroke="${dogCoat(0).line}" stroke-width="2.200"/><path d="M24 78 V62 M36 78 V62" stroke="${dogCoat(0).line}" stroke-width="2" stroke-linecap="round"/>${dogFace(30, 24, 19, dogCoat(0))}<path d="M20 43 Q30 49 40 43" fill="none" stroke="#e0405c" stroke-width="4" stroke-linecap="round"/>`);
    const at = (part: number) => mid - span / 2 + part * span;
    type One = { el: HTMLElement; move: (from: number, to: number) => Key[]; still: Key };
    const jump = (high: number, turn: number) => (from: number, to: number): Key[] => { const count = Math.max(2, Math.round((to - from) / 130)); return range(count, (one): Key => [from + ((one + 1) / count) * (to - from), { y: one % 2 || one === count - 1 ? 0 : -high, r: one === count - 1 ? 0 : one % 2 ? turn : -turn }]); };
    const put = (html: string, x: number, wide2: number, tall: number, foot: number, move: One['move']): One => ({ el: p.prop(html, x, wide2, tall, foot), move, still: [0, {}] });
    const all: One[] = [
      put(dog, at(0.13), size * 0.9, size * 1.2, seat, jump(h * 0.02, 9)),
      put(catSitSvg(3, 'calm'), at(0.36), size * 0.78, size, seat, jump(h * 0.05, 6)),
      put(rabbit, at(0.56), size * 0.66, size * 0.92, seat, jump(h * 0.09, 3)),
      put(parrot, at(0.78), size * 0.6, size * 0.84, seat, jump(h * 0.03, 22)),
      put(fish, at(0.93), size * 0.5, size * 0.56, seat, jump(0, 5)),
      put(tortoise, at(phone ? 0.2 : 0.24), size * 0.96, size * 0.53, floor, (from, to) => [[from, { x: 0 }, SOFT], [to, { x: size * 0.42 }]]),
      put(hamster, at(0.55), size * 0.44, size * 0.39, floor, jump(h * 0.045, 10)),
      put(stick, at(0.8), size * 0.5, size * 0.5, floor, (from, to) => [[from, { r: 0 }, SOFT], [(from + to) / 2, { r: 26, y: -h * 0.012 }, SOFT], [to, { r: 0, y: 0 }]]),
    ];
    // Six photographs, and who moved in each. The one thing nobody blames is the insect.
    const shots = [1700, 2900, 4000, 5000, 5900, 7100];
    const guilty = [0, 2, 3, 6, 5, 7];
    for (const [index, one] of all.entries()) {
      const keys: Key[] = [[200 + index * 90, { s: 0 }, OUT], [420 + index * 90, { s: 1.1 }], [540 + index * 90, { s: 1 }]];
      const shot = guilty.indexOf(index);
      if (shot >= 0) keys.push([Math.max(shots[shot]! - 420, 1200), {}], ...one.move(Math.max(shots[shot]! - 420, 1200) + 1, shots[shot]! + 260));
      keys.push([8300 + index * 40, {}, OUT], [8480 + index * 40, { y: -h * 0.035 }, IN], [8660 + index * 40, { y: 0 }]);
      track(one.el, keys);
    }
    // The camera on its three legs, and a cat under the cloth.
    const cam = Math.min(h * 0.3, w * 0.26);
    const camX = phone ? w * 0.86 : mid + wide * 0.47;
    const camera = p.prop(svg('0 0 60 100', '<path d="M28 44 L12 98 M32 44 L30 98 M34 44 L52 98" stroke="#5c3820" stroke-width="4" stroke-linecap="round"/><path d="M24 14 H52 V44 H24 Z" fill="#7a4a2c" stroke="#2c1810" stroke-width="2.400"/><path d="M24 18 L8 14 V44 L24 40 Z" fill="#3c3a44" stroke="#17161c" stroke-width="2"/><circle cx="7" cy="29" r="8" fill="#c8a040" stroke="#5c4010" stroke-width="2"/><circle cx="7" cy="29" r="4.600" fill="#2c4a6a"/><path d="M44 6 C62 6 66 30 60 62 L42 58 V14 Z" fill="#2c2a38" stroke="#17161c" stroke-width="2"/>'), camX, cam * 0.6, cam, p.floor);
    track(camera, [[300, { r: 0 }], ...shots.flatMap((shot): Key[] => [[shot, {}, OUT], [shot + 60, { r: 3 }, SOFT], [shot + 220, { r: 0 }]])]);
    for (const [index, shot] of shots.entries()) {
      const flash = p.sky('#fff');
      track(flash, [[shot, { o: 0 }], [shot + 30, { o: 0.55 }, OUT], [shot + 260, { o: 0 }]]);
      // Each picture falls on the pile: a smear where somebody was.
      const print = p.prop(svg('0 0 60 52', `<path d="M1 1 H59 V51 H1 Z" fill="#fff" stroke="#6a5a5a" stroke-width="1.400"/><path d="M5 5 H55 V41 H5 Z" fill="#8ac0c8"/><g fill="#5c4a6a">${range(5, (one) => `<circle cx="${11 + one * 9.500}" cy="28" r="4"/><path d="M${7 + one * 9.500} 41 v-6 q4 -5 8 0 v6 Z"/>`).join('')}</g>${index === 5 ? '<path d="M44 40 L50 34" stroke="#6a7a2c" stroke-width="2"/>' : `<path d="M${8 + index * 9.500} 14 q4 8 0 14 q-3 6 2 12 M${13 + index * 9.500} 12 q4 8 0 16 q-3 6 2 12" stroke="#fff" stroke-width="3.400" fill="none" opacity="0.900"/>`}`), mid + (index - 2.500) * Math.min(w * 0.15, h * 0.17), Math.min(w * 0.15, h * 0.17), Math.min(w * 0.13, h * 0.147), p.floor - h * 0.76);
      track(print, [[shot + 200, { x: camX - mid - (index - 2.500) * Math.min(w * 0.15, h * 0.17), y: h * 0.4, s: 0.2, o: 0 }], [shot + 210, { o: 1 }, OUT], [shot + 700, { x: 0, y: 0, s: 1.1, r: 14 }, SOFT], [shot + 850, { s: 1, r: (index % 2 ? 1 : -1) * 4 }]]);
      p.say('shutter', shot);
    }
    p.say('scuttle', 1400);
    p.voice('meow1', 6500);
    p.say('cheep', 3700);
    p.voice('purr', 8500);
  }],
  show: { shapes: ['paw', 'bone', 'heart'], colors: ['#8ac0c8', '#e8404c', '#f7c83c', '#8ab04c'] },
};
export default day;
