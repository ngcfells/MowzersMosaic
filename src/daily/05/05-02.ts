/** Play Your Ukulele Day: the grid lines are strings, plucked one at a time, and the tiles bounce off as notes; a cat on a small island strums, and palm trees, moon and crabs sway to its beat. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

const INKS = ['#c0486c', '#2f7fae', '#d9902c', '#4c9a5b'];
const NOTE = (ink: string, two: boolean) => svg('0 0 40 40', two
  ? `<path d="M13 30 V8 L33 4 V26" fill="none" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="8.500" cy="31" rx="6.500" ry="5" fill="${ink}"/><ellipse cx="28.500" cy="27" rx="6.500" ry="5" fill="${ink}"/>`
  : `<path d="M22 31 V5 C24 12 33 12 32 21" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="16.500" cy="32" rx="7" ry="5.400" fill="${ink}"/>`);

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const strings = 4;
    const lane = width / strings;
    const pluck = [1100, 1800, 2500, 3200];
    for (const index of range(strings, (one) => one)) {
      const x = left + (index + 0.5) * lane;
      const at = pluck[index]!;
      // A string bows out to one side: turned over and over it hums.
      const string = b.prop(`<svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><path d="M10 0 Q18 50 10 100" fill="none" stroke="#7a4a1c" stroke-width="${3.200 - index * 0.5}" vector-effect="non-scaling-stroke"/></svg>`, x, b.mid.y, lane * 0.9, height * 1.040);
      string.style.zIndex = '4';
      string.style.transformOrigin = '50% 50%';
      track(string, [[300 + index * 90, { sx: 0, o: 0 }], [600 + index * 90, { o: 1 }], [at - 220, { sx: 0 }, OUT], [at, { sx: 1.500 }], ...range(12, (one): Key => [at + 45 + one * 45, { sx: (one % 2 ? 1 : -1) * 1.300 * (1 - one / 13) }]), [at + 640, { sx: 0 }], [4500, {}], [4800, { o: 0 }]]);
      b.say('pluck', at);
    }
    // One paw with one pick, from string to string.
    const pick = b.prop('<svg viewBox="0 0 30 34" aria-hidden="true"><path d="M15 32 C4 20 1 10 3 5 C6 0 24 0 27 5 C29 10 26 20 15 32 Z" fill="#e8a050" stroke="#5c2c0c" stroke-width="2.400"/><path d="M9 8 C13 6 17 6 21 8" fill="none" stroke="#fff" stroke-width="2" opacity="0.700"/></svg>', left, b.mid.y, Math.min(lane * 0.5, 44));
    pick.style.zIndex = '5';
    held(b, pick, 1, [0.5, 0.35], -25, [[pluck[0]! - 700, { y: b.view.height }, OUT], ...pluck.slice(0, strings).flatMap((at, index): Key[] => { const x = (index + 0.5) * lane; return [[at - 220, { x: x - lane * 0.35, y: -height * 0.05, r: 0 }, IN], [at, { x: x + lane * 0.32, y: 0, r: 20 }, OUT], [at + 200, { x: x + lane * 0.42, y: height * 0.05 }, SOFT]]; }), [4000, {}, IN], [4500, { y: b.view.height }]]);
    b.say('pluck', 3700, 3850, 4000);
    for (const [index, tile] of b.tiles.entries()) {
      const string = Math.min(strings - 1, Math.floor((tile.x - left) / lane));
      const from = (tile.x - left) / lane - string - 0.5;
      const at = pluck[string]! + (Math.abs(tile.dy) / height) * 260 + 30;
      const ink = INKS[(string + index) % 4]!;
      const note = cover(tile, 'inset:-6%;z-index:6', NOTE(ink, (tile.row + tile.col) % 3 === 0));
      track(note, [[at, { s: 0.4, o: 0 }], [at + 90, { o: 1, s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at, { o: 1 }], [at + 110, { o: 0 }]]);
      const side = from + (b.random() - 0.5) * 0.6 < 0 ? -1 : 1;
      const high = height * (0.1 + b.random() * 0.16);
      const down = bottom - tile.y;
      const far = side * width * (0.1 + b.random() * 0.24);
      // Off the string, down on the frame of the board, and off again.
      track(tile.el, [[at, { x: 0, y: 0 }, OUT], [at + 260, { x: far * 0.4, y: -high, r: side * 14 }, IN], [at + 640, { x: far, y: down, r: -side * 8, sy: 0.850 }, OUT], [at + 860, { x: far * 1.500, y: down - height * 0.2, sy: 1, r: side * 12 }, IN], [at + 1120, { x: far * 2, y: down + 4 }, OUT], [at + 1500, { x: far * 2.600, y: -(tile.y - top) - top - b.size * 3, r: side * 60 }]]);
    }
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#26285c, #7a4a80 58%, #f0906c)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const beat = 520;
    const beats = 18;
    const swayed = (far: number, shift = 0): Key[] => range(beats, (one): Key => [600 + shift + one * beat, { r: (one % 2 ? 1 : -1) * far }, SOFT]);
    const stars = p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${range(34, (one) => `<circle cx="${((one * 0.618) % 1) * 400}" cy="${((one * 0.377) % 1) * 170}" r="${0.800 + (one % 3) * 0.500}" fill="#fff3d0"/>`).join('')}</svg>`, mid, w, h * 0.7, p.floor - h * 0.4);
    track(stars, range(beats, (one): Key => [600 + one * beat, { o: one % 2 ? 1 : 0.550 }, SOFT]));
    // The moon hangs a little loose tonight.
    const moon = p.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="48" fill="#fff0c0" opacity="0.250"/><circle cx="50" cy="50" r="36" fill="#fff3cc"/><circle cx="38" cy="42" r="6" fill="#ecd8a0"/><circle cx="60" cy="60" r="8" fill="#ecd8a0"/><circle cx="60" cy="36" r="4" fill="#ecd8a0"/>'), mid + Math.min(w * 0.24, h * 0.5), h * 0.3, h * 0.3, p.floor - h * 0.56);
    moon.style.transformOrigin = '50% -60%';
    track(moon, swayed(7));
    const sea = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V6 H400 V100 Z" fill="#2c3c7c"/><path d="M0 100 V6 ${range(w > h * 1.200 ? 20 : 8, (one) => { const step = 400 / (w > h * 1.200 ? 20 : 8); return `Q${(one + 0.5) * step} ${one % 2 ? 10 : 0} ${(one + 1) * step} 6`; }).join(' ')} V100 Z" fill="#3a4c94"/></svg>`, mid, w * 1.060, h * 0.3);
    track(sea, range(beats, (one): Key => [600 + one * beat, { x: one % 2 ? w * 0.012 : -w * 0.012 }, SOFT]));
    const glint = p.prop(`<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">${range(7, (one) => `<path d="M${50 - 8 - one * 3} ${4 + one * 8} h${16 + one * 6}" stroke="#ffe9b0" stroke-width="3" stroke-linecap="round" opacity="${0.8 - one * 0.090}"/>`).join('')}</svg>`, mid + Math.min(w * 0.24, h * 0.5), h * 0.34, h * 0.2, p.floor - h * 0.05);
    track(glint, range(beats, (one): Key => [600 + one * beat, { sx: one % 2 ? 1.150 : 0.800 }, SOFT]));
    const isle = Math.min(w * 0.92, h * 1.1);
    const ground = p.floor - h * 0.15;
    p.prop(svg('0 0 200 50', '<path d="M0 50 C20 14 60 4 100 4 C140 4 180 14 200 50 Z" fill="#f0cf8c" stroke="#a87c3c" stroke-width="2"/><path d="M40 22 q6 -3 12 0 M140 20 q8 -3 14 1 M90 34 q8 -3 14 0 M60 40 q6 -2 10 0" fill="none" stroke="#c89c54" stroke-width="2" stroke-linecap="round"/>'), mid, isle, isle * 0.25, p.floor - h * 0.01);
    // Two palms, one each side, and they know the song.
    for (const side of [-1, 1]) {
      const high = h * (side < 0 ? 0.62 : 0.5);
      const palm = p.prop(`<svg viewBox="0 0 100 120" aria-hidden="true" style="transform:scaleX(${side})"><path d="M44 120 C50 90 44 60 34 36 L42 32 C54 58 60 90 58 120 Z" fill="#8a6038" stroke="#3c2414" stroke-width="2"/><path d="M46 104 h11 M47 90 h10 M46 76 h9 M43 62 h9 M39 48 h9" stroke="#3c2414" stroke-width="1.600"/><g fill="#3f9058" stroke="#16402c" stroke-width="1.800" stroke-linejoin="round"><path d="M38 34 C20 16 0 20 -10 38 C6 30 22 32 38 34 Z M38 34 C30 10 14 0 -2 4 C14 10 28 22 38 34 Z M38 34 C40 10 56 -4 74 0 C58 8 46 20 38 34 Z M38 34 C56 16 78 20 88 38 C72 30 56 32 38 34 Z M38 34 C54 36 70 50 72 66 C62 52 50 42 38 34 Z M38 34 C22 38 10 52 8 66 C18 52 28 42 38 34 Z"/></g><circle cx="34" cy="38" r="5" fill="#6a4424" stroke="#2c180a" stroke-width="1.600"/><circle cx="44" cy="39" r="5" fill="#6a4424" stroke="#2c180a" stroke-width="1.600"/></svg>`, mid + side * isle * 0.34, high * 0.830, high, ground + h * 0.05);
      track(palm, swayed(4.500));
    }
    const size = Math.min(h * 0.4, w * 0.42);
    const coat = catCoat(MOWZER);
    const UKE = '<g transform="rotate(-24 24 46)"><path d="M30 43.500 H52 V48.500 H30 Z" fill="#7a4a24" stroke="#3a1e0c" stroke-width="1.300"/><path d="M51 42 H58 V50 H51 Z" fill="#a8683c" stroke="#3a1e0c" stroke-width="1.300"/><path d="M8 46 C8 36 18 36 22 40 C26 37 34 38 34 46 C34 54 26 55 22 52 C18 56 8 56 8 46 Z" fill="#e0984c" stroke="#3a1e0c" stroke-width="1.600"/><circle cx="24" cy="46" r="3.200" fill="#3a1e0c"/><path d="M13 44.800 H56 M13 47.200 H56" stroke="#fff6dc" stroke-width="0.600"/><path d="M13 42.500 V49.500" stroke="#3a1e0c" stroke-width="1.600"/></g>';
    const LEI = [[15, 33, '#ff8aa8'], [19, 36.500, '#ffd45c'], [25, 38, '#ffffff'], [31, 36.500, '#ff8aa8'], [35, 33, '#ffd45c']].map(([x, y, tint]) => `<circle cx="${x}" cy="${y}" r="3" fill="${tint}" stroke="#7a2c48" stroke-width="0.900"/>`).join('');
    const cat = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${LEI}${UKE}${catArm(coat, sitShoulder(1), [44, 37])}<g class="strum">${catArm(coat, sitShoulder(-1), [23, 46])}</g></svg>`), mid, size * 0.780, size, ground);
    track(cat, swayed(3.500));
    const strum = cat.querySelector<SVGGElement>('.strum')!;
    strum.style.transformOrigin = '16px 35px';
    strum.animate([{ transform: 'rotate(-9deg)' }, { transform: 'rotate(11deg)' }, { transform: 'rotate(-9deg)' }], { delay: 600, duration: beat, iterations: beats, easing: 'ease-in-out' });
    // The crabs do it sideways, as they do all things.
    for (const [index, x] of [-0.29, 0.27].entries()) {
      const crab = p.prop(svg('0 0 60 40', '<g fill="none" stroke="#7a1c14" stroke-width="3" stroke-linecap="round"><path d="M14 28 L4 34 M16 32 L8 39 M46 28 L56 34 M44 32 L52 39"/><path d="M14 20 C6 18 4 12 6 8 M46 20 C54 18 56 12 54 8"/></g><path d="M2 8 C0 0 10 -2 12 6 L7 8 Z M58 8 C60 0 50 -2 48 6 L53 8 Z" fill="#f0583c" stroke="#7a1c14" stroke-width="1.800" stroke-linejoin="round"/><path d="M10 26 C10 12 50 12 50 26 C50 38 10 38 10 26 Z" fill="#f0583c" stroke="#7a1c14" stroke-width="2.200"/><path d="M24 15 V8 M36 15 V8" stroke="#7a1c14" stroke-width="2.400"/><circle cx="24" cy="7" r="3.400" fill="#fff"/><circle cx="36" cy="7" r="3.400" fill="#fff"/><circle cx="24.600" cy="7" r="1.600" fill="#17120f"/><circle cx="36.600" cy="7" r="1.600" fill="#17120f"/><path d="M24 27 q6 5 12 0" fill="none" stroke="#7a1c14" stroke-width="2" stroke-linecap="round"/>'), mid + x * isle, h * 0.13, h * 0.087, p.floor - h * (0.035 + index * 0.015));
      track(crab, range(beats, (one): Key => [600 + one * beat, { x: (one % 2 ? 1 : -1) * h * 0.030, r: one % 2 ? 8 : -8, y: one % 4 === 3 ? -h * 0.020 : 0 }, SOFT]));
    }
    for (const index of range(6, (one) => one)) {
      const at = 1100 + index * 1300;
      const note = p.prop(NOTE(['#ffe27a', '#ffb0c4', '#a8e0ff'][index % 3]!, index % 2 === 0), mid + size * 0.3, h * 0.09, h * 0.09, ground - size * 0.6);
      const way = index % 2 ? 1 : -1;
      track(note, [[at, { s: 0.3, o: 0 }], [at + 80, { o: 1 }, OUT], [at + 700, { x: way * size * 0.2, y: -h * 0.16, s: 1, r: 12 }, SOFT], [at + 1400, { x: way * size * 0.05, y: -h * 0.3, r: -12, o: 0 }]]);
    }
    p.say('pluck', ...range(beats - 2, (one) => 620 + one * beat));
    p.say('snare', ...range(4, (one) => 620 + beat + one * beat * 4));
  }],
  show: { shapes: ['flower', 'star', 'dot'], colors: ['#ffe27a', '#ff8aa8', '#a8e0ff', '#f0906c'] },
};
export default day;
