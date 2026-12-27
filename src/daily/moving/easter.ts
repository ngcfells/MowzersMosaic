/** Easter: a stone is rolled aside, light fills the squares, and the shadows are gone; a hen counts her eggs: one is striped, one is spotted, and one is a very embarrassed rabbit. */
import { IN, OUT, SOFT, cover, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const far = Math.max(...b.tiles.map(({ dx, dy }) => Math.hypot(dx, dy)));
    const size = Math.min(width * 0.6, height * 0.46);
    const [rolls, clear] = [1500, 2700];
    for (const tile of b.tiles) {
      const near = Math.hypot(tile.dx, tile.dy);
      const shade = cover(tile, 'background:#1c1a2c');
      const light = cover(tile, 'background:radial-gradient(circle, #fffbe0, #ffe08a)');
      // As dark as it gets, and then from the middle outward no more.
      const at = rolls + 450 + (near / far) * 1500;
      track(shade, [[300 + b.random() * 200, { o: 0 }], [1000, { o: 0.74 }], [at, {}, SOFT], [at + 450, { o: 0 }]]);
      track(light, [[at + 50, { o: 0 }, SOFT], [at + 600, { o: 1 }]]);
      const goes = 4200 + (near / far) * 500;
      track(tile.el, [[goes, { s: 1, o: 1 }, SOFT], [goes + 600, { s: 1.25, o: 0 }]]);
    }
    const mouth = b.prop('', b.mid.x, b.mid.y, size);
    mouth.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #ffffff 0 30%, #fff3b8 55%, #ffd86a);box-shadow:0 0 0 7px #6b645c';
    track(mouth, [[650, { s: 0, o: 0 }, OUT], [1050, { s: 0.94, o: 1 }], [4200, {}, SOFT], [5000, { s: 1.5, o: 0 }]]);
    const rays = b.prop(svg('0 0 100 100', range(12, (index) => `<path d="M50 50 L46 -40 H54 Z" transform="rotate(${index * 30} 50 50)" fill="#fff3b8" opacity="0.5"/>`).join('')), b.mid.x, b.mid.y, size);
    track(rays, [[rolls + 400, { s: 0, o: 0 }], [rolls + 600, { o: 1 }, OUT], [clear + 700, { s: 1.5, r: 14 }], [4300, { r: 24 }, SOFT], [5200, { s: 1.9, r: 34, o: 0 }]]);
    // It is heavy: it gives a little, and a little more, and then it goes.
    const stone = b.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="48" fill="#a8a29a" stroke="#4a443e" stroke-width="3"/><path d="M22 28 L34 34 L30 48 M66 18 L62 32 L76 40 M40 70 L54 66 L62 78 M80 60 L72 68" fill="none" stroke="#7a746c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 40 C18 20 34 9 52 8" fill="none" stroke="#d3cec6" stroke-width="5" stroke-linecap="round"/>'), b.mid.x, b.mid.y, size);
    const out = b.view.width / 2 + size;
    const turn = (x: number) => (x / (Math.PI * size)) * 360;
    track(stone, [[600, { s: 0, x: 0, r: 0 }, OUT], [1000, { s: 1 }], [rolls - 150, {}, SOFT], [rolls + 150, { x: size * 0.07, r: turn(size * 0.07) }, SOFT], [rolls + 380, { x: size * 0.03, r: turn(size * 0.03) }, IN], [clear + 500, { x: out, r: turn(out) }]]);
    b.say('rumble', rolls, rolls + 500, rolls + 1000);
    b.say('hum', 2500);
    b.say('cheep', 3300, 3900, 4500);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a8dcf4, #f0f9e0)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop(hills('#8accac', '#b0dcb8'), mid, w, h * 0.5);
    p.prop('', mid, w, h * 0.26).style.background = 'linear-gradient(#8ac85c, #6bb044)';
    const foot = p.floor - h * 0.09;
    const phone = w < h * 1.2;
    const egg = Math.min(h * 0.24, w * 0.19);
    const gap = Math.min(egg * 1.2, (w * 0.62) / 3);
    const first = mid - gap * 1.5 + (phone ? w * 0.08 : egg * 0.4);
    const spot = (index: number) => first + index * gap;
    const step = 1450;
    const looks = (index: number) => 1500 + index * step;
    // Crocus and daffodil along the bottom.
    const count = Math.max(6, Math.round(w / 80));
    for (const index of range(count, (one) => one)) {
      const flower = p.prop(svg('0 0 30 50', index % 2 ? '<path d="M15 50 V22 M15 44 C8 40 6 34 6 26 M15 44 C22 40 24 34 24 28" fill="none" stroke="#3f8a34" stroke-width="3" stroke-linecap="round"/><path d="M15 26 C4 20 5 8 8 3 L12 9 L15 1 L18 9 L22 3 C25 8 26 20 15 26 Z" fill="#a87ae0" stroke="#5c3a9a" stroke-width="1.8" stroke-linejoin="round"/>' : '<path d="M15 50 V20 M15 46 C8 40 6 34 7 24" fill="none" stroke="#3f8a34" stroke-width="3" stroke-linecap="round"/><g fill="#ffe25c" stroke="#c9941c" stroke-width="1.4"><ellipse cx="15" cy="6" rx="4" ry="7"/><ellipse cx="15" cy="6" rx="4" ry="7" transform="rotate(72 15 13)"/><ellipse cx="15" cy="6" rx="4" ry="7" transform="rotate(144 15 13)"/><ellipse cx="15" cy="6" rx="4" ry="7" transform="rotate(216 15 13)"/><ellipse cx="15" cy="6" rx="4" ry="7" transform="rotate(288 15 13)"/></g><circle cx="15" cy="13" r="4.6" fill="#ff9a2c" stroke="#a85c0c" stroke-width="1.4"/>'), ((index + 0.3 + (index % 3) * 0.14) / count) * w, h * 0.06, h * 0.1, p.floor - h * (index % 3) * 0.012 + h * 0.01);
      track(flower, range(8, (beat): Key => [beat * 1400, { r: (beat + index) % 2 ? 4 : -4 }, SOFT]));
    }
    const SHELL = 'M30 2 C46 2 57 30 57 48 C57 66 45 77 30 77 C15 77 3 66 3 48 C3 30 14 2 30 2 Z';
    const EGGS = [
      `<path d="${SHELL}" fill="#fdf3e0" stroke="#8a6a44" stroke-width="2.4"/>`,
      `<path d="${SHELL}" fill="#ffd45c" stroke="#8a5a14" stroke-width="2.4"/><path d="M10 26 Q30 36 50 26 M4 42 Q30 54 56 42 M5 60 Q30 71 55 60" fill="none" stroke="#e0507a" stroke-width="6"/>`,
      `<path d="${SHELL}" fill="#8ad0e8" stroke="#1f5a74" stroke-width="2.4"/><g fill="#ffffff"><circle cx="30" cy="16" r="5"/><circle cx="17" cy="34" r="6"/><circle cx="42" cy="36" r="6"/><circle cx="28" cy="52" r="6"/><circle cx="47" cy="58" r="4.6"/><circle cx="13" cy="58" r="4.6"/></g>`,
      `<path d="${SHELL}" fill="#f6ece4" stroke="#8a6a5c" stroke-width="2.4"/>`,
    ];
    const caught = looks(3) + 500;
    // Straw to sit on.
    p.prop(svg('0 0 300 40', `<path d="M6 16 C60 34 240 34 294 16 C290 40 230 40 150 40 C70 40 10 40 6 16 Z" fill="#e0b45c" stroke="#8a6420" stroke-width="2.4"/>${range(16, (index) => `<path d="M${14 + index * 18} ${20 + (index % 3) * 5} l${index % 2 ? 16 : -10} -9" stroke="#b5842c" stroke-width="2.6" stroke-linecap="round"/>`).join('')}`), spot(1.5), gap * 4.5, gap * 0.6, foot + egg * 0.16);
    // The rabbit: rolled up it was as good an egg as any.
    const rabbit = p.prop(svg('0 0 60 80', '<g class="ears"><path d="M20 26 C8 8 10 -14 17 -16 C26 -14 27 8 27 24 Z M40 26 C52 8 50 -14 43 -16 C34 -14 33 8 33 24 Z" fill="#f6ece4" stroke="#8a6a5c" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 18 C14 4 15 -8 18 -10 C23 -6 23 8 23 18 Z M40 18 C46 4 45 -8 42 -10 C37 -6 37 8 37 18 Z" fill="#f3b0b8"/></g>'), spot(3), egg * 0.75, egg, foot);
    const ears = rabbit.querySelector<SVGElement>('.ears')!;
    ears.style.transformOrigin = '30px 26px';
    track(ears, [[caught, { sy: 0 }, OUT], [caught + 180, { sy: 1.15 }], [caught + 320, { sy: 1 }], [caught + 1700, {}, SOFT], [caught + 2000, { sy: 0.7 }], [caught + 2600, {}, SOFT], [caught + 2850, { sy: 1 }]]);
    for (const [index, html] of EGGS.entries()) {
      const one = p.prop(svg('0 0 60 80', html), spot(index), egg * 0.75, egg, foot);
      const at = looks(index);
      track(one, index < 3 ? [[at + 380, { r: 0 }, OUT], [at + 460, { r: 9 }, SOFT], [at + 620, { r: -6 }, SOFT], [at + 780, { r: 0 }], [caught + 250 + index * 60, { y: 0 }, OUT], [caught + 400 + index * 60, { y: -h * 0.02 }, IN], [caught + 540 + index * 60, { y: 0 }]] : [[at + 380, { r: 0 }, OUT], [at + 440, { r: 9 }, SOFT], [caught, { r: 0, sy: 1 }, OUT], [caught + 150, { sy: 1.08 }], [caught + 300, { sy: 1 }], ...range(6, (beat): Key => [caught + 900 + beat * 90, { r: beat % 2 ? 1.5 : -1.5 }]), [caught + 1500, { r: 0 }]]);
      const n = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true"><text x="20" y="32" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#c23a5c" stroke="#ffffff" stroke-width="5" paint-order="stroke">${index < 3 ? index + 1 : '?'}</text></svg>`, spot(index), egg * 0.5, egg * 0.5, foot - egg * (index < 3 ? 1.1 : 1.32));
      track(n, [[at + 460, { s: 0 }, OUT], [at + 620, { s: 1.2 }], [at + 740, { s: 1 }], ...(index < 3 ? [[looks(3) + 200, {}, SOFT], [looks(3) + 400, { s: 0 }]] : [[caught + 1300, {}, SOFT], [caught + 1500, { s: 0 }]]) as Key[]]);
      p.say('tok', at + 400);
    }
    // Eyes to the side, then shut; and it goes as pink as it can.
    const face = p.prop(svg('0 0 60 80', '<g class="blush" fill="#ff7a94"><ellipse cx="14" cy="48" rx="7" ry="4.6"/><ellipse cx="46" cy="48" rx="7" ry="4.6"/></g><g class="open"><circle cx="20" cy="38" r="5" fill="#ffffff" stroke="#4a3430" stroke-width="1.8"/><circle cx="40" cy="38" r="5" fill="#ffffff" stroke="#4a3430" stroke-width="1.8"/><circle cx="17.6" cy="38" r="2.5" fill="#2c1c1a"/><circle cx="37.6" cy="38" r="2.5" fill="#2c1c1a"/></g><path class="shut" d="M15 38 q5 5 10 0 M35 38 q5 5 10 0" fill="none" stroke="#4a3430" stroke-width="2.6" stroke-linecap="round"/><path d="M27 46 H33 L30 50 Z" fill="#f08a9c" stroke="#4a3430" stroke-width="1.6" stroke-linejoin="round"/><path d="M30 50 V53 M25 56 Q30 53 35 56" fill="none" stroke="#4a3430" stroke-width="2" stroke-linecap="round"/><path d="M6 66 C10 58 22 60 22 68 M54 66 C50 58 38 60 38 68" fill="#f6ece4" stroke="#8a6a5c" stroke-width="2.4" stroke-linecap="round"/><path d="M12 77 C10 72 24 72 26 78 M48 77 C50 72 36 72 34 78" fill="#f6ece4" stroke="#8a6a5c" stroke-width="2.4" stroke-linecap="round"/>'), spot(3), egg * 0.75, egg, foot);
    track(face, [[caught, { o: 0 }], [caught + 60, { o: 1 }]]);
    track(face.querySelector('.open')!, [[caught + 1600, { o: 1 }], [caught + 1601, { o: 0 }]]);
    track(face.querySelector('.shut')!, [[caught + 1600, { o: 0 }], [caught + 1601, { o: 1 }]]);
    track(face.querySelector('.blush')!, [[caught + 500, { o: 0 }], [caught + 1500, { o: 1 }]]);
    const hen = Math.min(h * 0.34, w * 0.32);
    const mother = p.prop(svg('0 0 100 90', '<path d="M40 74 V88 M34 88 H46 M56 74 V88 M50 88 H62" stroke="#e0941c" stroke-width="4" stroke-linecap="round"/><path d="M10 26 C0 18 2 6 10 8 C10 2 20 2 22 10 C26 30 40 34 54 34 C58 26 60 18 66 12 C74 4 88 8 88 20 C90 38 88 56 74 68 C58 80 34 80 22 66 C12 54 12 38 10 26 Z" fill="#fff6ea" stroke="#6b4a34" stroke-width="2.6" stroke-linejoin="round"/><path d="M30 46 C42 40 60 44 62 54 C54 66 36 64 30 46 Z" fill="#f3dcc0" stroke="#6b4a34" stroke-width="2.2" stroke-linejoin="round"/><path d="M66 11 C62 2 70 -2 72 4 C74 -4 82 -3 81 5 C86 0 92 5 86 11 C80 7 72 7 66 11 Z" fill="#e0405c" stroke="#7a1428" stroke-width="2" stroke-linejoin="round"/><path d="M88 18 L99 23 L88 28 Z" fill="#ffb52c" stroke="#8a5a0c" stroke-width="2" stroke-linejoin="round"/><path d="M85 29 C92 32 90 42 84 40 C80 38 81 31 85 29 Z" fill="#e0405c" stroke="#7a1428" stroke-width="1.8"/><circle cx="79" cy="19" r="3" fill="#17120f"/>'), 0, hen, hen * 0.9, foot - egg * 0.12);
    p.scene.insertBefore(mother, rabbit);
    // She walks along behind them; at each a look and a tap.
    const by = (index: number) => spot(index) - hen * 0.62;
    const keys: Key[] = [[500, { x: -hen }]];
    let was = -hen;
    for (const index of range(4, (one) => one)) {
      const at = looks(index);
      keys.push(...range(4, (one): Key => [at - 640 + one * 150, { x: was + ((by(index) - was) * (one + 1)) / 4, y: one % 2 ? 0 : -h * 0.012, r: one % 2 ? 0 : 4 }]), [at + 220, { r: 0 }, IN], [at + 380, { r: 15 }, OUT], [at + 560, { r: 0 }]);
      was = by(index);
    }
    keys.push([caught + 60, {}, OUT], [caught + 260, { x: was - egg * 0.3, y: -h * 0.09, r: -14 }, IN], [caught + 480, { y: 0, r: 0 }], [caught + 1500, {}, SOFT], [caught + 1750, { r: -9 }, SOFT], [caught + 2200, {}, SOFT],
      // Well. Four is four. She sits down on the lot.
      [caught + 2450, { x: spot(1.5) - hen * 0.05, y: -egg * 1.3, r: 0 }, IN], [caught + 2750, { y: -egg * 0.62 }, OUT], [caught + 2850, { sy: 0.86 }], [caught + 3000, { sy: 1 }]);
    track(mother, keys);
    p.say('gobble', 900, caught + 80);
    p.say('squeak', caught + 100);
    p.say('cheep', 1200, 4200, 8800);
    p.voice('snicker', caught + 1300, 1.2);
    p.say('snow', caught + 2750);
  }],
  show: { shapes: ['egg', 'flower', 'petal'], colors: ['#ffd45c', '#e0507a', '#8ad0e8', '#a87ae0'] },
};
export default day;
