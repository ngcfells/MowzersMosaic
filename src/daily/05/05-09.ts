/** Lost Sock Memorial Day: a dryer door swings open, and one tile of every pair is missing, then the other; lost socks live on in a land behind the dryer, on a line in the sun, two by two. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const YARNS = [['#e0506c', '#ffe9c8'], ['#3c8ab8', '#ffd45c'], ['#5ca868', '#f6f0dc'], ['#e8943c', '#6a4a8c'], ['#8a68c0', '#b8f0e0']] as const;
/** A sock that hangs by its top, 40 x 56. */
const SOCK = (one: string, two: string, face = '') => `<path d="M10 2 H28 V30 C36 33 40 39 38 46 C36 52 28 52 20 52 C11 52 9 44 10 36 Z" fill="${one}" stroke="#2c2420" stroke-width="2" stroke-linejoin="round"/><path d="M10 2 H28 V10 H10 Z" fill="${two}" stroke="#2c2420" stroke-width="1.8"/><path d="M10 16 H28 M10 22 H28" stroke="${two}" stroke-width="3"/><path d="M38 46 C36 52 31 52 27 52 C27 45 32 41 38 43 Z" fill="${two}"/>${face}`;

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    // The board is the drum's load; the door is in the middle of it.
    const across = Math.min(width * 0.72, height * 0.6);
    const ring = b.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="48" fill="#e4e8ee" stroke="#4a5464" stroke-width="2.4"/><circle cx="50" cy="50" r="38" fill="#1c2230" stroke="#4a5464" stroke-width="2.4"/><g class="drum"><path d="M50 14 V28 M50 72 V86 M14 50 H28 M72 50 H86" stroke="#4a5670" stroke-width="5" stroke-linecap="round"/><g fill="#3a4458"><circle cx="34" cy="34" r="2.4"/><circle cx="66" cy="34" r="2.4"/><circle cx="34" cy="66" r="2.4"/><circle cx="66" cy="66" r="2.4"/><circle cx="50" cy="50" r="2.4"/></g></g>'), b.mid.x, b.mid.y, across);
    ring.style.zIndex = '4';
    const drum = ring.querySelector<SVGGElement>('.drum')!;
    drum.style.transformOrigin = '50px 50px';
    const [first, second] = [1650, 3150];
    track(ring, [[500, { s: 0, o: 0 }], [510, { o: 1 }, OUT], [850, { s: 1.05 }, SOFT], [1000, { s: 1 }], [4700, {}, IN], [5200, { s: 0 }]]);
    track(drum, [[1300, { r: 0 }], [5200, { r: 1300 }]]);
    const door = b.prop(svg('0 0 100 100', '<circle cx="50" cy="50" r="43" fill="#c4d8e8" fill-opacity="0.75" stroke="#4a5464" stroke-width="7"/><path d="M26 36 C32 24 42 20 52 20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M84 42 V58" stroke="#8a94a4" stroke-width="7" stroke-linecap="round"/>'), b.mid.x, b.mid.y, across * 0.92);
    door.style.zIndex = '7';
    door.style.transformOrigin = '4% 50%';
    track(door, [[500, { s: 0, o: 0 }], [510, { o: 1 }, OUT], [850, { s: 1 }], [1150, { ry: 0 }, OUT], [1500, { ry: -115 }], [4300, {}, IN], [4560, { ry: 0 }], [4700, {}, IN], [5200, { s: 0 }]]);
    for (const tile of b.tiles) {
      const pair = Math.floor(tile.col / 2) + tile.row * 3;
      const [one, two] = YARNS[pair % 5]!;
      const odd = (tile.col + tile.row) % 2 === 1;
      const sock = cover(tile, 'inset:-6%;z-index:6', `<svg viewBox="0 0 42 56" aria-hidden="true" style="width:100%;height:100%;display:block">${SOCK(one, two)}</svg>`);
      const on = 300 + b.random() * 600;
      track(sock, [[on, { o: 0, r: -90 }, OUT], [on + 260, { o: 1, r: 0 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[on + 100, { o: 1 }], [on + 260, { o: 0 }]]);
      const far = Math.hypot(tile.dx, tile.dy) / Math.hypot(width / 2, height / 2);
      const at = (odd ? first : second) + far * 800;
      const turn = 2.4;
      // Round and in, as water goes down a drain.
      const swirl = range(6, (step): Key => {
        const part = (step + 1) / 6;
        const angle = part * turn;
        const near = 1 - part;
        return [at + part * 620, { x: (tile.dx * Math.cos(angle) - tile.dy * Math.sin(angle)) * near - tile.dx, y: (tile.dx * Math.sin(angle) + tile.dy * Math.cos(angle)) * near - tile.dy, r: part * 300, s: 1 - part * 0.7 }];
      });
      const looks: Key[] = odd ? [] : [[first + 1000 + b.random() * 200, { r: 0 }, SOFT], [first + 1250, { r: -16 }, SOFT], [first + 1420, { r: 14 }, SOFT], [first + 1490, { r: 0 }]];
      track(tile.el, [...looks, [Math.max(at, 1), { x: 0, y: 0, r: 0 }], ...swirl, [at + 621, { o: 0 }]]);
      if (tile.row * 2 > b.rows) tile.el.style.zIndex = '6';
      else tile.el.style.zIndex = '5';
    }
    b.say('clank', 1150, 4560);
    b.say('hum', 1300, 2900);
    b.say('swish', first + 100, first + 500, second + 100, second + 500);
    b.say('pop', 5150);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#5c6478, #788298)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // A dark corner with the machine in it: and through its window, one sees daylight.
    const room = p.sky('transparent');
    const into = (html: string, x: number, wide: number, tall: number, foot: number) => { const one = p.prop(html, x, wide, tall, foot); room.append(one); return one; };
    into('', mid, w, h * 0.18, p.floor).style.background = 'repeating-linear-gradient(90deg, #00000026 0 2px, transparent 2px 60px), #4a5264';
    const machine = Math.min(h * 0.62, w * 0.76);
    const base = p.floor - h * 0.1;
    into(svg('0 0 100 110', '<path d="M4 4 H96 V108 H4 Z" fill="#e8ecf2" stroke="#3a4454" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 22 H96" stroke="#3a4454" stroke-width="1.8"/><circle cx="82" cy="13" r="5" fill="#b8c0cc" stroke="#3a4454" stroke-width="1.6"/><path d="M82 13 V9" stroke="#3a4454" stroke-width="1.8"/><path d="M12 9 H36 V17 H12 Z" fill="#b8c0cc"/><circle cx="50" cy="64" r="33" fill="#c4ccd8" stroke="#3a4454" stroke-width="2.4"/>'), mid, machine, machine * 1.1, base);
    const eye = { x: mid, y: base - machine * 0.46 };
    room.style.transformOrigin = `${eye.x.toFixed(0)}px ${eye.y.toFixed(0)}px`;
    const [go, there] = [1500, 3000];
    track(room, [[go, { s: 1 }, IN], [there, { s: 7 }], [there + 1, { o: 0 }]]);
    // The land is there from the start, seen through the round window; the window gets as big as the page.
    const land = p.sky('linear-gradient(#7ccaf4, #dff4f0 62%)');
    const small = machine * 0.27;
    const big = Math.hypot(w, h) * 1.1;
    land.animate([{ clipPath: `circle(${small.toFixed(0)}px at ${eye.x.toFixed(0)}px ${eye.y.toFixed(0)}px)` }, { clipPath: `circle(${big.toFixed(0)}px at ${eye.x.toFixed(0)}px ${eye.y.toFixed(0)}px)` }], { delay: go, duration: there - go, easing: IN, fill: 'both' });
    const put = (html: string, x: number, wide: number, tall: number, foot: number) => { const one = p.prop(html, x, wide, tall, foot); land.append(one); return one; };
    put('<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#fff6c0" opacity="0.5"/><circle cx="40" cy="40" r="26" fill="#ffe27a"/></svg>', w * 0.2, h * 0.26, h * 0.26, p.floor - h * 0.62);
    put('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V44 C70 10 150 40 210 30 C290 14 340 50 400 34 V100 Z" fill="#9cd88c"/><path d="M0 100 V68 C90 46 190 74 270 60 C330 50 370 64 400 58 V100 Z" fill="#7cc46c"/></svg>', mid, w, h * 0.46, p.floor);
    const lineY = p.floor - h * 0.58;
    const span = Math.min(w * 0.94, h * 1.5);
    const sag = h * 0.05;
    for (const side of [-1, 1]) put(svg('0 0 30 200', '<path d="M12 200 V6 H18 V200 Z" fill="#b8804c" stroke="#5c3818" stroke-width="2"/><path d="M4 12 H26" stroke="#5c3818" stroke-width="5" stroke-linecap="round"/>'), mid + (side * span) / 2, h * 0.08, h * 0.533, p.floor - h * 0.08);
    put('<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 Q50 34 100 2" fill="none" stroke="#fffaf0" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>', mid, span * 0.98, sag * 1.22, lineY + sag * 1.1);
    // Two by two they come over the hill, and up they go.
    const pairs = phone ? 3 : 5;
    const tall = Math.min(h * 0.24, (span / pairs) * 0.62);
    const wide = tall * 0.714;
    for (const index of range(pairs, (one) => one)) {
      const [one, two] = YARNS[index]!;
      const x = mid + ((index + 0.5) / pairs - 0.5) * span * 0.92;
      for (const half of [-1, 1]) {
        const awake = '<circle cx="15" cy="29" r="1.9" fill="#17120f"/><circle cx="23" cy="29" r="1.9" fill="#17120f"/><path d="M15.500 34 q3.500 4 7 0" fill="none" stroke="#17120f" stroke-width="1.7" stroke-linecap="round"/>';
        const at = x + half * wide * 0.4;
        const part = (at - (mid - span / 2)) / span;
        const top = lineY + 4 * sag * part * (1 - part);
        const sock = put(svg('0 0 42 56', `${SOCK(one, two, awake)}<path class="peg" d="M16 -5 H22 V7 H16 Z" fill="#f0c878" stroke="#6a4010" stroke-width="1.4"/>`), at, wide, tall, top + tall);
        const peg = sock.querySelector<SVGPathElement>('.peg')!;
        const start = there - 300 + index * 480 + (half > 0 ? 130 : 0);
        const ground = p.floor - h * (0.04 + (index % 2) * 0.03) - (top + tall);
        const from = (index % 2 ? 1 : -1) * w * 0.5;
        const hang = start + 1500;
        track(sock, [[start, { x: from + half * 4, y: ground, o: 0 }], [start + 10, { o: 1 }], ...range(6, (step): Key => [start + ((step + 1) / 6) * 1050, { x: from * (1 - (step + 1) / 6), y: ground - (step % 2 ? 0 : h * 0.035), r: step % 2 ? 5 : -5 }]), [start + 1150, { sy: 0.8, r: 0 }, OUT], [hang, { sy: 1, y: 0 }], ...range(Math.max(2, Math.floor((9800 - hang) / 620)), (step): Key => [hang + 300 + step * 620, { r: ((step + index) % 2 ? 1 : -1) * 6 }, SOFT])]);
        sock.style.transformOrigin = '45% 0';
        track(peg, [[hang - 60, { y: -14, o: 0 }], [hang, { o: 1 }], [hang + 90, { y: 0 }]]);
        p.say('hop', start + 200);
        p.say('tok', hang + 80);
      }
      // Long lost: a heart between the two.
      const love = put(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff7a90" stroke="#8a2c44" stroke-width="1.8"/>'), x, tall * 0.26, tall * 0.24, lineY + tall * 0.3);
      const when = there + 1500 + index * 480;
      track(love, [[when, { s: 0, o: 0 }], [when + 10, { o: 1 }, OUT], [when + 300, { s: 1.1, y: -tall * 0.3 }, SOFT], [when + 1100, { y: -tall * 0.75, s: 0.8, o: 0 }]]);
    }
    const fly = put(svg('0 0 40 30', '<g stroke="#4a2c60" stroke-width="1.6" stroke-linejoin="round"><path d="M20 14 C10 -4 -2 4 4 14 C-2 24 10 30 20 16 Z M20 14 C30 -4 42 4 36 14 C42 24 30 30 20 16 Z" fill="#ffb84c"/><path d="M20 8 V24" stroke-width="3" stroke-linecap="round"/></g>'), mid, h * 0.06, h * 0.045, p.floor - h * 0.24);
    track(fly, range(14, (one): Key => [there + one * 480, { x: Math.sin(one * 1.1) * w * 0.34, y: Math.cos(one * 1.7) * h * 0.08, sx: one % 2 ? 0.5 : 1, r: one % 3 ? 14 : -14 }, SOFT]));
    p.say('hum', 300);
    p.say('whoosh', go + 900);
    p.say('cheep', there + 500, 7600);
    p.say('gust', 5200);
  }],
  show: { shapes: ['heart', 'star', 'dot'], colors: ['#e0506c', '#3c8ab8', '#ffd45c', '#5ca868', '#8a68c0'] },
};
export default day;
