/** Serval Day: a serval listens and pounces straight down where the grass rustles, tile after tile; big ears turn like dishes, and each sound of the savanna is drawn where it comes from. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const [FUR, LINE, SPOT, PALE] = ['#e8b05c', '#4a2c10', '#2c1c10', '#fbf0dc'];
const EDGE = `stroke="${LINE}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
/** One ear, 40 x 60, its root at the bottom: long, round and very good. */
const ear = (left: boolean) => `<g${left ? '' : ' transform="translate(40 0) scale(-1 1)"'}><path d="M8 60 C-4 34 0 8 14 1 C30 4 38 30 36 58 Z" fill="${FUR}" ${EDGE}/><path d="M13 56 C5 36 7 16 15 9 C25 14 31 34 30 55 Z" fill="${PALE}"/><path d="M12 48 L20 42 M11 38 L18 33" stroke="${FUR}" stroke-width="2.4" stroke-linecap="round"/></g>`;
/** The face without ears, 60 x 56. */
const FACE = `<path d="M30 2 C46 2 54 14 53 27 C52 42 42 54 30 54 C18 54 8 42 7 27 C6 14 14 2 30 2 Z" fill="${FUR}" ${EDGE}/><path d="M30 28 C39 28 45 36 43 43 C41 50 36 53 30 53 C24 53 19 50 17 43 C15 36 21 28 30 28 Z" fill="${PALE}"/><path d="M24 4 L22 15 M36 4 L38 15 M30 3 V13 M10 30 L16 32 M50 30 L44 32 M12 38 L17 38 M48 38 L43 38" stroke="${SPOT}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="20" cy="24" rx="5" ry="5.6" fill="#b8c84a" ${EDGE}/><ellipse cx="40" cy="24" rx="5" ry="5.6" fill="#b8c84a" ${EDGE}/><circle cx="20" cy="24" r="2.5" fill="#17120f"/><circle cx="40" cy="24" r="2.5" fill="#17120f"/><path d="M16 30 L18 40 M44 30 L42 40" stroke="${SPOT}" stroke-width="1.8" stroke-linecap="round"/><path d="M25.5 35 H34.5 L30 40 Z" fill="#c9737a" stroke="${LINE}" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 40 V43 M30 43 Q26 47 23 44 M30 43 Q34 47 37 44" fill="none" stroke="${LINE}" stroke-width="1.7" stroke-linecap="round"/>`;
const dots = (points: readonly (readonly [number, number])[]) => points.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="2" fill="${SPOT}"/>`).join('');
const limb = (d: string) => `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${FUR}" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const HEAD = `<g transform="translate(62 -4) scale(0.62)"><g transform="translate(4 -28) scale(0.72) rotate(-8 20 60)">${ear(true)}</g><g transform="translate(28 -28) scale(0.72) rotate(8 20 60)">${ear(false)}</g>${FACE}</g>`;
const BODY = `<path d="M16 34 C14 20 34 22 52 22 C70 22 80 18 84 28 C87 41 74 45 54 44 C34 46 17 47 16 34 Z" fill="${FUR}" ${EDGE}/>${dots([[26, 29], [34, 34], [42, 28], [50, 35], [58, 28], [66, 34], [28, 38], [44, 40], [60, 40]])}`;
/** All legs under it, 100 x 90: it stands and listens. */
const STANDS = svg('0 0 100 90', `${limb('M18 32 C6 32 6 44 2 48')}${limb('M30 38 L34 60 L29 84')}${limb('M68 38 L70 62 L68 84')}${BODY}${limb('M23 38 L22 60 L18 84')}${limb('M76 36 L79 60 L78 84')}${HEAD}`);
/** High up and folded, front paws down first. */
const LEAPS = svg('0 0 100 90', `<g transform="rotate(38 50 40)">${limb('M18 32 C6 30 2 20 -6 20')}${limb('M28 38 L20 54 L34 62')}${limb('M70 38 L88 50 L96 60')}${BODY}${limb('M24 38 L12 50 L24 62')}${limb('M76 34 L96 42 L106 50')}${HEAD}</g>`);

const GRASS = '<svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 V22 L4 6 L8 24 L13 0 L17 22 L22 7 L26 25 L31 2 L35 22 L40 9 V40 Z" fill="#c9a83c"/><path d="M0 40 V30 L5 17 L9 32 L15 14 L20 31 L26 18 L30 33 L36 15 L40 30 V40 Z" fill="#a8842a"/></svg>';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const size = Math.min(width * 0.44, height * 0.34);
    const spots = [[0.26, 0.24], [0.76, 0.4], [0.3, 0.56], [0.72, 0.12], [0.2, 0.86], [0.76, 0.72], [0.5, 0.96]].map(([x, y]) => ({ x: left + width * x!, y: top + height * y! }));
    const hits = [1500, 2010, 2510, 3000, 3480, 3950, 4420];
    for (const tile of b.tiles) {
      const grass = cover(tile, 'inset:-22% -3% 0;transform-origin:50% 100%', GRASS);
      const grows = 350 + b.random() * 450;
      let nearest = 0;
      for (const index of range(spots.length, (one) => one)) if (Math.hypot(spots[index]!.x - tile.x, spots[index]!.y - tile.y) < Math.hypot(spots[nearest]!.x - tile.x, spots[nearest]!.y - tile.y)) nearest = index;
      const spot = spots[nearest]!;
      const hit = hits[nearest]!;
      const far = Math.hypot(tile.x - spot.x, tile.y - spot.y);
      // It rustles just before.
      const rustle = Math.max(900, hit - 480);
      track(grass, [[grows, { sy: 0 }, OUT], [grows + 120, { sy: 1 }], [rustle, { r: 0 }], [rustle + 60, { r: 7 }], [rustle + 130, { r: -7 }], [rustle + 200, { r: 6 }], [rustle + 270, { r: -5 }], [rustle + 340, { r: 0 }]]);
      const at = hit + far * 0.35;
      const angle = Math.atan2(tile.y - spot.y, tile.x - spot.x + 0.1);
      const push = size * (0.45 + b.random() * 0.3);
      track(tile.el, [[at, { x: 0, y: 0, s: 1 }, OUT], [at + 240, { x: Math.cos(angle) * push, y: Math.sin(angle) * push * 0.5 - size * 0.45, r: Math.cos(angle) * 160, s: 0.8 }, IN], [at + 560, { x: Math.cos(angle) * push * 1.7, y: size * 0.5, r: Math.cos(angle) * 320, s: 0.3, o: 0 }]]);
    }
    const cat = b.prop('', spots[0]!.x, spots[0]!.y, size, size * 0.9);
    cat.style.zIndex = '4';
    cat.innerHTML = `<div style="position:absolute;inset:0">${STANDS}</div><div style="position:absolute;inset:0">${LEAPS}</div>`;
    const [stands, leaps] = [...cat.children] as HTMLElement[];
    const start = spots[0]!;
    const keys: Key[] = [[600, { x: left - start.x - b.view.width * 0.5, y: 0, o: 1 }, OUT], [960, { x: -size * 0.55, y: 0 }, SOFT]];
    const still: Key[] = [[600, { o: 1 }]];
    const air: Key[] = [[600, { o: 0 }]];
    for (const [index, hit] of hits.entries()) {
      const goal = { x: spots[index]!.x - start.x, y: spots[index]!.y - start.y - size * 0.3 };
      const leaves = hit - 330;
      // Up in a high arch, and straight down with both paws.
      keys.push([leaves, { sy: 1 }, OUT], [hit - 130, { x: goal.x, y: goal.y - size * 0.85 }, IN], [hit, { y: goal.y }, OUT], [hit + 60, { sy: 0.8 }], [hit + 130, { sy: 1 }]);
      still.push([leaves, { o: 1 }], [leaves + 20, { o: 0 }], [hit - 10, { o: 0 }], [hit, { o: 1 }]);
      air.push([leaves, { o: 0 }], [leaves + 20, { o: 1 }], [hit - 10, { o: 1 }], [hit, { o: 0 }]);
      b.say('hop', leaves);
      b.say('thud', hit);
      b.say('crackle', hit - 460);
    }
    keys.push([4800, { sy: 1 }, IN], [5350, { x: b.view.width * 0.9, y: spots.at(-1)!.y - start.y - size }]);
    still.push([4800, { o: 1 }], [4820, { o: 0 }]);
    air.push([4800, { o: 0 }], [4820, { o: 1 }]);
    track(cat, keys);
    track(stands!, still);
    track(leaps!, air);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#2c2450, #a8486a 46%, #f0924a 74%, #f8c46a)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const sun = Math.min(h * 0.4, w * 0.5);
    p.prop('', mid, sun, sun, p.floor - h * 0.12).style.cssText += ';border-radius:50%;background:#ffd98a';
    p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V24 C80 16 160 28 240 20 C300 14 350 24 400 18 V60 Z" fill="#5c2c3c"/></svg>`, mid, w, h * 0.22);
    const tree = Math.min(h * 0.34, w * 0.36);
    p.prop(svg('0 0 100 80', '<path d="M48 80 C48 60 40 48 24 34 M49 62 C54 50 66 44 78 34" fill="none" stroke="#3a1c2c" stroke-width="5" stroke-linecap="round"/><path d="M2 32 C8 18 34 20 44 24 C56 14 88 18 98 32 C80 38 20 38 2 32 Z" fill="#3a1c2c"/>'), w * (w < h ? 0.84 : 0.8), tree, tree * 0.8, p.floor - h * 0.16);
    const size = Math.min(h * 0.44, w * 0.5);
    const headTop = p.floor - size * 0.8;
    // Six voices, each from its own side. A line picture, made of nothing but what it hears.
    const voices: { x: number; y: number; at: number; art: string }[] = [
      // A cricket, a frog, an elephant, a bird, a zebra, and very near, a mouse.
      { x: 0.16, y: 0.22, at: 1300, art: 'M20 60 C30 46 60 44 82 52 C88 56 84 64 76 64 H30 C24 64 20 62 20 60 M40 50 L28 30 L20 62 M50 48 L44 26 L34 64 M80 52 C88 40 92 30 98 26 M76 52 C80 40 82 30 86 22' },
      { x: 0.84, y: 0.5, at: 2300, art: 'M20 72 C14 50 30 34 40 34 C38 22 54 22 54 33 C60 30 66 32 66 38 C82 42 88 56 84 72 Z M30 72 C24 60 34 54 42 62 M70 72 C78 62 70 54 62 62 M44 48 q10 8 24 0' },
      { x: 0.2, y: 0.62, at: 3300, art: 'M88 78 V52 C88 34 70 26 52 28 C38 24 22 28 20 44 C18 60 26 66 18 78 C14 82 8 78 10 74 M30 50 V78 H40 V64 C50 68 62 68 70 64 V78 H88 M36 30 C48 32 50 50 40 56 C34 54 30 48 30 44 M26 42 v1' },
      { x: 0.8, y: 0.78, at: 4300, art: 'M16 40 C30 38 34 52 48 56 C60 58 74 50 78 40 C84 36 92 40 94 44 L84 48 C80 66 60 74 44 70 C32 66 24 50 16 40 M50 56 C46 40 56 24 72 18 C74 34 70 48 62 56' },
      { x: 0.5, y: 0.9, at: 5300, art: 'M10 60 C24 48 40 60 54 48 S82 44 92 34 M22 46 C34 36 46 44 58 34 S78 30 86 22 M26 72 C40 62 54 70 66 60 S84 58 92 50' },
    ];
    const art = Math.min(h * 0.24, w * 0.27);
    const face = { x: mid, y: headTop + size * 0.3 };
    const angles: number[] = [];
    for (const { x, y, at, art: line } of voices) {
      const place = { x: w * x, y: p.floor - h * y + art / 2 };
      angles.push(Math.max(-34, Math.min(34, (Math.atan2(place.x - face.x, Math.abs(face.y - place.y) + size * 0.25) * 180) / Math.PI * 0.6)));
      const drawn = p.prop(`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${line}" fill="none" stroke="#fff6dc" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100 200"/></svg>`, place.x, art, art, place.y + art / 2);
      drawn.querySelector('path')!.animate([{ strokeDashoffset: 101 }, { strokeDashoffset: 0 }], { delay: at + 350, duration: 900, easing: SOFT, fill: 'both' });
      track(drawn, [[at + 340, { o: 0 }], [at + 350, { o: 1 }], [at + 1500, { s: 1 }, SOFT], [at + 1800, { s: 1.06 }, SOFT], [at + 2100, { s: 1 }], [8700, { o: 1 }], [9400, { o: 0.5 }]]);
      // Rings run from where the sound is made.
      for (const ring of range(3, (one) => one)) {
        const wave = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="#ffe9b0" stroke-width="2.4"/></svg>', place.x, art * 1.5, art * 1.5, place.y + art * 0.75);
        wave.style.transformOrigin = '50% 50%';
        track(wave, [[at + ring * 170, { s: 0.1, o: 0 }], [at + ring * 170 + 40, { o: 0.9 }, OUT], [at + ring * 170 + 800, { s: 1.3, o: 0 }]]);
      }
    }
    // Only the ears move.
    const listens = (lag: number): Key[] => [[700, { r: 0 }], ...voices.flatMap(({ at }, index): Key[] => [[at + lag, {}, OUT], [at + lag + 260, { r: angles[index]! }]]), [6900, {}, OUT], [7150, { r: 0 }], [7600, {}, OUT], [7700, { r: lag ? 16 : -16 }, OUT], [7850, { r: 0 }]];
    for (const [index, side] of [-1, 1].entries()) {
      const one = p.prop(svg('0 0 40 60', ear(side < 0)), mid + side * size * 0.25, size * 0.42, size * 0.63, headTop + size * 0.2);
      one.style.transformOrigin = '50% 92%';
      track(one, listens(index * 110));
    }
    const head = p.prop(svg('0 0 60 56', FACE), mid, size, size * 0.93, p.floor + size * 0.12);
    track(head, [[600, { r: 0 }], [6900, {}, SOFT], [7300, { r: 5 }, SOFT], [8000, { r: -5 }, SOFT], [8700, { r: 3 }]]);
    const reeds = Math.round(w / 34);
    p.prop(`<svg viewBox="0 0 ${reeds * 20} 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 ${range(reeds, (index) => `L${index * 20 + 2} 22 L${index * 20 + 7} ${2 + ((index * 7) % 12)} L${index * 20 + 11} 24 L${index * 20 + 16} ${8 + ((index * 5) % 9)}`).join(' ')} L${reeds * 20} 24 V40 Z" fill="#7a3a34"/></svg>`, mid, w, h * 0.12);
    p.say('cheep', 1300, 1500, 1700);
    p.say('gobble', 2300);
    p.say('trumpet', 3300);
    p.say('gust', 4300);
    p.say('whoosh', 5300);
    p.voice('purr', 7200, 0.8);
  }],
  show: { shapes: ['leaf', 'spark', 'paw'], colors: ['#ffd98a', '#e8b05c', '#a8486a', '#fff6dc'] },
};
export default day;
