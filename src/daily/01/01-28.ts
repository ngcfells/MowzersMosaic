/** Geoffroy's Cat Day: spots spread over the board until it proves to have been a cat; it stands up in the tall grass to look round. */
import { IN, OUT, SOFT, range, svg, sway, track, wildFace, type DayScene, type Key, type WildCoat } from '../season-kit-daily';

const COAT: WildCoat = { fur: '#cfa56c', line: '#4a3014', mark: '#2b1c0e', pale: '#fbf0dc' };
const LINE = `stroke="${COAT.line}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const spots = (places: readonly (readonly [number, number])[]) => places.map(([x, y], index) => `<ellipse cx="${x}" cy="${y}" rx="${2.6 + (index % 3) * 0.5}" ry="2" transform="rotate(${index * 40} ${x} ${y})" fill="${COAT.mark}"/>`).join('');
/** Up on its hind legs, from the front, 70 x 130. */
const STANDING = `<path d="M50 112 C70 112 72 92 64 80" fill="none" stroke="${COAT.line}" stroke-width="10" stroke-linecap="round"/><path d="M50 112 C70 112 72 92 64 80" fill="none" stroke="${COAT.fur}" stroke-width="6" stroke-linecap="round"/><path d="M61 104 l6 4 M64 95 l7 1 M63 86 l6 -3" stroke="${COAT.mark}" stroke-width="3"/><path d="M22 44 C14 66 14 96 18 122 C18 130 32 130 32 122 L35 108 L38 122 C38 130 52 130 52 122 C56 96 56 66 48 44 Z" fill="${COAT.fur}" ${LINE}/><path d="M28 50 C24 70 26 92 35 102 C44 92 46 70 42 50 Z" fill="${COAT.pale}"/>${spots([[20, 62], [18, 74], [20, 86], [22, 100], [24, 112], [50, 62], [52, 74], [50, 86], [48, 100], [46, 112], [24, 70], [46, 70], [24, 92], [46, 92]])}<path d="M22 50 C16 58 18 72 26 76 C31 76 32 71 29 68 C27 64 28 58 30 54 Z M48 50 C54 58 52 72 44 76 C39 76 38 71 41 68 C43 64 42 58 40 54 Z" fill="${COAT.fur}" ${LINE}/><g transform="translate(5 0)">${wildFace(COAT)}</g>`;
const BLADES = (count: number, color: string, dark: string, seed: number): string =>
  `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${range(count, (index) => {
    const x = ((index + 0.5) / count) * 100;
    const tall = 58 + ((index * 37 + seed * 13) % 42);
    const lean = ((index * 29 + seed * 7) % 17) - 8;
    return `<path d="M${x - 2.4} 100 Q${x - 1} ${100 - tall * 0.5} ${x + lean} ${100 - tall} Q${x + 2.4} ${100 - tall * 0.5} ${x + 2.6} 100 Z" fill="${index % 2 ? color : dark}"/>`;
  }).join('')}</svg>`;

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height } = b.box;
    const [cx, cy] = [b.box.left + width * 0.3, b.box.top + height * 0.65];
    const far = Math.hypot(width, height);
    const [eyes, leap] = [2700, 4300];
    const small = 0.86;
    /** It sits a little smaller than the board was, so that its ears are on the page. */
    const sit = (dx: number, dy: number) => ({ x: -dx * (1 - small), y: (height / 2 - dy) * (1 - small), s: small });
    const crouch: Key[] = [[leap - 300, {}, SOFT]];
    /** All of it is one body from here on: it draws itself together and is off. */
    const go = (dx: number, dy: number): Key[] => [...crouch, [leap, { y: (height / 2 - dy) * 0.38, sy: 0.72 }, OUT], [leap + 330, { x: b.view.width * 0.3 - dx * 0.2, y: -height * 0.45 - dy * 0.2, sy: 1 }, IN], [leap + 800, { x: b.view.width * 1.1, y: -height * 0.1 - dy * 0.2 }]];
    for (const tile of b.tiles) {
      const fur = document.createElement('div');
      fur.style.cssText = `position:absolute;inset:-1px;z-index:5;background:${COAT.fur}`;
      if ((tile.row + tile.col) % 2 === 0) fur.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M8 13 C9 7 19 6 22 12 C25 18 19 24 13 22 C8 21 7 17 8 13 Z" fill="${COAT.mark}" transform="rotate(${(tile.row * 50 + tile.col * 80) % 360} 15 15)"/></svg>`;
      tile.el.append(fur);
      const at = 400 + (Math.hypot(tile.x - cx, tile.y - cy) / far) * 2100;
      track(fur, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 260, { s: 1 }]]);
      track(tile.el, [[eyes - 750, {}, SOFT], [eyes - 400, sit(tile.dx, tile.dy)], ...go(tile.dx, tile.dy)]);
    }
    // Two ears over the edge, a tail at the side, and it opens its eyes.
    const size = width * 0.3;
    for (const side of [-1, 1]) {
      const ear = b.prop(svg('0 0 40 34', `<path d="M2 36 C0 10 10 0 20 0 C30 0 40 10 38 36 Z" fill="${COAT.fur}" ${LINE}/><path d="M11 34 C10 18 14 10 20 10 C26 10 30 18 29 34 Z" fill="${COAT.mark}"/>`), b.mid.x + side * width * 0.32, b.box.top - size * 0.3, size, size * 0.85, true);
      ear.style.transformOrigin = '50% 100%';
      track(ear, [[eyes - 450, { ...sit(side * width * 0.32, -height / 2), sy: 0 }, 'cubic-bezier(0.2, 1.7, 0.4, 1)'], [eyes - 150, { sy: 1 }], ...go(side * width * 0.32, -height / 2)]);
      const eye = b.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="18" fill="#f3d36b" stroke="${COAT.line}" stroke-width="3.4"/><circle cx="20" cy="20" r="9" fill="#17120f"/><circle cx="24" cy="15" r="3.4" fill="#fff"/>`), b.mid.x + side * width * 0.22, b.box.top + height * 0.3, size * 0.62);
      track(eye, [[eyes, { ...sit(side * width * 0.22, -height * 0.2), sy: 0 }, OUT], [eyes + 140, { sy: 1 }], [eyes + 420, {}], [eyes + 500, { sy: 0.05 }], [eyes + 580, { sy: 1 }], ...go(side * width * 0.22, -height * 0.2)]);
    }
    const nose = b.prop(svg('0 0 60 40', `<path d="M20 4 H40 L30 16 Z" fill="#c9737a" stroke="${COAT.line}" stroke-width="2.4" stroke-linejoin="round"/><path d="M30 16 V24 M30 24 Q20 34 12 26 M30 24 Q40 34 48 26" fill="none" ${LINE}/>`), b.mid.x, b.box.top + height * 0.45, size * 0.9, size * 0.6);
    track(nose, [[eyes + 100, { ...sit(0, -height * 0.05), s: 0 }, OUT], [eyes + 300, { s: small }], ...go(0, -height * 0.05)]);
    const tail = b.prop(svg('0 0 60 100', `<path d="M4 90 C40 96 50 60 34 14" fill="none" stroke="${COAT.line}" stroke-width="20" stroke-linecap="round"/><path d="M4 90 C40 96 50 60 34 14" fill="none" stroke="${COAT.fur}" stroke-width="14" stroke-linecap="round"/><path d="M28 82 l9 9 M35 66 l13 4 M35 48 l12 0 M32 32 l12 -4 M28 18 l12 -5" stroke="${COAT.mark}" stroke-width="5"/>`), b.box.right + width * 0.1, b.box.bottom - width * 0.34, width * 0.34, width * 0.56, true);
    tail.style.transformOrigin = '0 90%';
    track(tail, [[eyes - 300, { ...sit(width / 2, height * 0.3), s: 0, r: 60 }, OUT], [eyes, { s: small, r: 0 }], [eyes + 300, { r: 16 }, SOFT], [eyes + 480, { r: -6 }, SOFT], ...go(width / 2, height * 0.3)]);
    b.say('swish', 500, 1300);
    b.say('pop', eyes);
    b.voice('trill2', eyes + 250);
    b.say('whoosh', leap + 60);
  }],
  win: [8300, (p) => {
    p.sky('linear-gradient(#f7c98a, #fbe7bd 55%, #e8d08c)');
    const sun = Math.min(p.width * 0.3, p.room * 0.4);
    p.prop('', p.width * 0.78, sun, sun, p.floor - p.room * 0.42).style.cssText += ';border-radius:50%;background:radial-gradient(circle, #fff3c4 50%, #ffdf8a)';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 L60 40 L110 58 L190 18 L250 50 L320 30 L400 62 V100 H0 Z" fill="#b99a74"/><path d="M182 22 L190 18 L202 25 L194 29 Z" fill="#ffffff"/></svg>', p.width / 2, p.width, p.room * 0.36, p.floor - p.room * 0.26);
    const strip = (tall: number, color: string, dark: string, seed: number, blow: number) => {
      // In tufts, so that the wind can go through them one after another.
      const tufts = Math.max(5, Math.round(p.width / 90));
      range(tufts, (index) => {
        const x = ((index + 0.5) / tufts) * p.width;
        const tuft = p.prop(BLADES(9, color, dark, seed + index), x, (p.width / tufts) * 1.35, tall * (0.92 + ((index * 5 + seed) % 4) * 0.05));
        // Before it stands, the grass only stirs; then it bows away from it to both sides.
        const near = 1 - Math.min(1, Math.abs(x - p.width / 2) / (p.width * 0.42));
        const away = (x < p.width / 2 ? -1 : 1) * near * blow;
        track(tuft, [...range(5, (beat): Key => [(index / tufts) * 800 + beat * 420, { r: beat % 2 ? 4 : -3 }, SOFT]), [2500, { r: 0 }, OUT], [3000, { r: away }], ...range(8, (beat): Key => [3500 + beat * 520 + index * 40, { r: away * 0.85 + (beat % 2 ? 4 : -4) }, SOFT])]);
      });
    };
    strip(p.room * 0.62, '#c9a84a', '#b08c34', 1, 16);
    const high = Math.min(p.room * 0.9, p.width * 0.95);
    const cat = p.prop(svg('0 0 70 130', STANDING), p.width / 2, high * (70 / 130), high, p.floor);
    // Two ears go through the grass, and then the rest comes up.
    const hidden = high * 0.66;
    track(cat, [[300, { x: -p.width * 0.55, y: hidden }], ...range(6, (step): Key => [500 + step * 260, { x: -p.width * 0.55 * (1 - (step + 1) / 6), y: hidden + (step % 2 ? 6 : -4) }, SOFT]), [2300, { x: 0, y: hidden + 8 }, OUT], [2800, { y: -high * 0.03 }], [2950, { y: 0 }], [3500, {}, SOFT], [3800, { r: -7 }], [4500, {}, SOFT], [4900, { r: 7 }], [5600, {}, SOFT], [5900, { r: 0 }], [6500, {}, SOFT], [6700, { sy: 0.96 }, SOFT], [6950, { sy: 1 }]]);
    strip(p.room * 0.46, '#dcbc5c', '#c4a040', 4, 30);
    strip(p.room * 0.2, '#b8953c', '#9c7c2a', 7, 34);
    // Somebody was sitting in there.
    range(3, (index) => {
      const bird = p.prop(svg('0 0 40 24', '<g class="wing" style="transform-origin:20px 14px"><path d="M20 14 C10 0 2 0 0 6 C8 6 12 12 20 16 C28 12 32 6 40 6 C38 0 30 0 20 14 Z" fill="#5c4632"/></g><ellipse cx="20" cy="15" rx="6" ry="4" fill="#5c4632"/>'), p.width * (0.36 + index * 0.13), 30, 18, p.floor - p.room * 0.4);
      const at = 2700 + index * 130;
      track(bird, [[at, { o: 0 }], [at + 20, { o: 1 }, OUT], [at + 1900, { x: (index - 0.6) * p.width * 0.4, y: -p.room * 0.75, s: 0.6 }]]);
      sway(bird.querySelector('.wing')!, at, 1900, 14, 160);
    });
    p.say('gust', 200, 2500, 4600);
    p.say('cheep', 2750, 2900);
    p.voice('trill2', 3900);
  }],
  show: { shapes: ['leaf', 'paw', 'star'], colors: ['#cfa56c', '#2b1c0e', '#dcbc5c', '#ffffff'] },
};
export default day;
