/** Train Your Brain Day: the pieces slide in a frame with one gap, till the picture is a door, and it opens; a thought runs through the maze in a cat's head, and at the end of it is a light switch. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const L = '#2c2c4c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A door in a wall, 160 x 160, that will be cut in sixteen. */
const DOOR = (open: boolean) => `<path d="M0 0 H160 V160 H0 Z" fill="#f4b45c"/><path d="M0 40 H160 M0 80 H160 M0 120 H160 M40 0 V40 M120 0 V40 M20 40 V80 M140 40 V80 M20 120 V160 M140 120 V160" stroke="#d8903c" stroke-width="3"/><path d="M30 160 V62 C30 6 130 6 130 62 V160 Z" fill="#fff4dc" ${S}/><path d="M40 160 V64 C40 18 120 18 120 64 V160 Z" fill="${open ? '#fffbe0' : '#4c8cc4'}" ${S}/>${open ? '' : `<path d="M80 30 V160 M40 92 H120" stroke="${L}" stroke-width="3"/><path d="M50 70 C50 48 62 40 72 38 V82 H50 Z M88 38 C98 40 110 48 110 70 V82 H88 Z M50 102 H72 V150 H50 Z M88 102 H110 V150 H88 Z" fill="#6cacdc" ${S}/><circle cx="112" cy="94" r="5" fill="#fcd048" ${S}/>`}`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [covers, slides, solved, opens] = [100, 750, 3700, 4150];
    const [cw, ch] = [width / 4, height / 4];
    // Mixed by going backwards from the end; so there is a way, whatever it looks like.
    const cells = range(16, (index) => index);
    let gap = 15;
    let came = -1;
    const moves: { piece: number; from: number; to: number }[] = [];
    while (moves.length < 13) {
      const [col, row] = [gap % 4, Math.floor(gap / 4)];
      const next = [col > 0 ? gap - 1 : -1, col < 3 ? gap + 1 : -1, row > 0 ? gap - 4 : -1, row < 3 ? gap + 4 : -1].filter((spot) => spot >= 0 && spot !== came);
      const from = next[Math.floor(b.random() * next.length)]!;
      moves.unshift({ piece: cells[from]!, from: gap, to: from });
      cells[gap] = cells[from]!;
      came = gap;
      gap = from;
      cells[gap] = 15;
    }
    const beat = (solved - slides) / moves.length;
    const spot = (index: number) => ({ x: (index % 4) * cw, y: Math.floor(index / 4) * ch });
    const paths = range(16, (piece): Key[] => {
      const first = cells.indexOf(piece);
      const base = spot(first);
      const keys: Key[] = [[slides - 100, { x: 0, y: 0 }]];
      for (const [one, move] of moves.entries()) if (move.piece === piece) { const [from, to] = [spot(move.from), spot(move.to)]; const at = slides + one * beat; keys.push([at, { x: from.x - base.x, y: from.y - base.y }, OUT], [at + beat * 0.720, { x: to.x - base.x, y: to.y - base.y }]); }
      return keys;
    });
    for (const piece of range(15, (index) => index)) {
      const at = spot(cells.indexOf(piece));
      const own = spot(piece);
      const plate = b.prop(`<div style="position:absolute;inset:1.5%;overflow:hidden;border-radius:8px;border:2px solid ${L};box-sizing:border-box;box-shadow:inset 0 0 0 2px #ffffff70"><svg viewBox="${(own.x / width) * 160 + 0.500} ${(own.y / height) * 160 + 0.500} 39 39" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${DOOR(false)}</svg></div>`, left + at.x + cw / 2, top + at.y + ch / 2, cw, ch);
      plate.style.zIndex = '4';
      const late = covers + ((piece * 0.618) % 1) * 350;
      track(plate, [[late, { o: 0 }], [late + 200, { o: 1 }], ...paths[piece]!, [opens, { o: 1 }], [opens + 1, { o: 0 }]]);
    }
    for (const tile of b.tiles) {
      const cell = Math.min(3, Math.floor((tile.x - left) / cw)) + 4 * Math.min(3, Math.floor((tile.y - top) / ch));
      const late = covers + ((cells[cell]! * 0.618) % 1) * 350;
      // The one in the gap has to go, or nobody can move. It is not told why.
      if (cells[cell] === 15) track(tile.el, [[covers, { y: 0, s: 1 }, IN], [covers + 450, { s: 0, r: 90 }]]);
      else track(tile.el, [[late + 200, { o: 1 }], [late + 260, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    const frame = b.prop('', b.mid.x, b.mid.y, width + 22, height + 22, true);
    frame.style.cssText += `;background:${L};border-radius:12px;box-shadow:inset 0 0 0 6px #8c94c4`;
    track(frame, [[covers, { o: 0 }], [covers + 250, { o: 1 }], [5150, { s: 1, o: 1 }, IN], [5500, { s: 0.900, o: 0 }]]);
    const last = spot(15);
    const lastPlate = b.prop(`<div style="position:absolute;inset:1.5%;overflow:hidden;border-radius:8px;border:2px solid ${L};box-sizing:border-box"><svg viewBox="120.500 120.500 39 39" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${DOOR(false)}</svg></div>`, left + last.x + cw / 2, top + last.y + ch / 2, cw, ch);
    lastPlate.style.zIndex = '5';
    track(lastPlate, [[solved, { o: 0, s: 1.700 }], [solved + 1, { o: 1 }, IN], [solved + 220, { s: 1 }], [opens, { o: 1 }], [opens + 1, { o: 0 }]]);
    const whole = (html: string, z: string) => { const el = b.prop(`<svg viewBox="0 0 160 160" preserveAspectRatio="none" aria-hidden="true">${html}</svg>`, b.mid.x, b.mid.y, width, height); el.style.zIndex = z; return el; };
    const wall = whole(DOOR(true), '4');
    const light = whole('<path d="M41.500 159 V64 C41.500 20 118.500 20 118.500 64 V159 Z" fill="#fff"/>', '5');
    const leaves = ([-1, 1] as const).map((side) => { const leaf = b.prop(`<svg viewBox="${side < 0 ? 40 : 80} 0 40 160" preserveAspectRatio="none" aria-hidden="true"><clipPath id="d1013-leaf${side < 0 ? 'a' : 'b'}"><path d="M40 160 V64 C40 18 120 18 120 64 V160 Z"/></clipPath><g clip-path="url(#d1013-leaf${side < 0 ? 'a' : 'b'})">${DOOR(false)}</g></svg>`, b.mid.x + side * width * 0.125, b.mid.y, width * 0.250, height); leaf.style.zIndex = '6'; leaf.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%'; return leaf; });
    track(wall, [[opens - 1, { o: 0 }], [opens, { o: 1 }], [5150, { s: 1 }, IN], [5500, { s: 0.900, o: 0 }]]);
    track(light, [[opens - 1, { o: 0 }], [opens, { o: 1 }], [opens + 800, { s: 1 }, IN], [5300, { s: 4 }], [5550, { o: 0 }]]);
    for (const [one, leaf] of leaves.entries()) track(leaf, [[opens - 1, { o: 0, sx: 1 }], [opens, { o: 1 }, SOFT], [opens + 750, { sx: 0.120 }], [5000, { o: 1 }], [5150 + one, { o: 0 }]]);
    b.say('tok', ...range(moves.length, (one) => slides + one * beat + beat * 0.600));
    b.say('stamp', solved + 220);
    b.say('clank', opens - 100);
    b.say('servo', opens + 100);
    b.say('beam', opens + 650);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#38386c, #5c5494)');
    const bright = p.sky('linear-gradient(#fce89c, #fcf8dc 75%)');
    const [starts, switches] = [900, 7000];
    track(bright, [[switches + 60, { o: 0 }], [switches + 160, { o: 1 }]]);
    // A maze is a place where one knows exactly where one is, and it does not help.
    const [cols, rows] = [9, 5];
    let seed = 20261013;
    const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const open = new Set<string>();
    const parent = new Map<number, number>([[0, -1]]);
    const key = (one: number, two: number) => (one < two ? `${one} ${two}` : `${two} ${one}`);
    const stack = [0];
    while (stack.length) {
      const now = stack.at(-1)!;
      const [col, row] = [now % cols, Math.floor(now / cols)];
      const next = [col > 0 ? now - 1 : -1, col < cols - 1 ? now + 1 : -1, row > 0 ? now - cols : -1, row < rows - 1 ? now + cols : -1].filter((cell) => cell >= 0 && !parent.has(cell));
      if (!next.length) { stack.pop(); continue; }
      const to = next[Math.floor(chance() * next.length)]!;
      parent.set(to, now);
      open.add(key(now, to));
      stack.push(to);
    }
    const goal = cols * rows - 1;
    const solution: number[] = [];
    for (let now = goal; now >= 0; now = parent.get(now)!) solution.unshift(now);
    // And once the wrong way, with great confidence.
    const walk: number[] = [];
    let strayed = false;
    for (const cell of solution) {
      walk.push(cell);
      if (strayed || walk.length < 5) continue;
      const wrong = [...parent].find(([child, from]) => from === cell && !solution.includes(child))?.[0];
      if (wrong === undefined) continue;
      strayed = true;
      const deeper = [...parent].find(([, from]) => from === wrong)?.[0];
      walk.push(wrong, ...(deeper === undefined ? [] : [deeper, deeper, wrong]), cell);
    }
    const size = Math.min(w * 0.940, h * 0.980);
    const tall = size * 0.800;
    const foot = p.floor - h * 0.020;
    const coat = catCoat(1);
    const [mx, my, mw, mh] = [50, 58, 140, 78];
    const [cw, ch] = [mw / cols, mh / rows];
    const walls = [`M${mx} ${my} H${mx + mw} V${my + mh} H${mx} Z`];
    for (const row of range(rows, (index) => index)) for (const col of range(cols, (index) => index)) {
      const now = row * cols + col;
      if (col < cols - 1 && !open.has(key(now, now + 1))) walls.push(`M${(mx + (col + 1) * cw).toFixed(1)} ${(my + row * ch).toFixed(1)} v${ch.toFixed(1)}`);
      if (row < rows - 1 && !open.has(key(now, now + cols))) walls.push(`M${(mx + col * cw).toFixed(1)} ${(my + (row + 1) * ch).toFixed(1)} h${cw.toFixed(1)}`);
    }
    const eye = (name: string, inner: string) => `<g class="${name}">${inner}</g>`;
    const head = p.prop(svg('0 0 240 192', `<path d="M36 74 L22 6 L88 34 M204 74 L218 6 L152 34" fill="${coat.fur}" stroke="${coat.line}" stroke-width="4" stroke-linejoin="round"/><path d="M40 52 L35 24 L62 36 Z M200 52 L205 24 L178 36 Z" fill="#f4a8b4"/><path d="M120 26 C192 26 232 64 232 116 C232 168 188 190 120 190 C52 190 8 168 8 116 C8 64 48 26 120 26 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="4"/><path d="M${mx - 9} ${my - 9} H${mx + mw + 9} V${my + mh + 9} H${mx - 9} Z" fill="#fff4dc" stroke="${coat.line}" stroke-width="3.400" stroke-linejoin="round"/><path d="${walls.join(' ')}" fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>${eye('think', `<path d="M72 158 q10 -7 20 0 M148 158 q10 -7 20 0" fill="none" stroke="${L}" stroke-width="4.400" stroke-linecap="round"/>`)}${eye('know', `<circle cx="82" cy="157" r="8" fill="#fff" stroke="${L}" stroke-width="3"/><circle cx="158" cy="157" r="8" fill="#fff" stroke="${L}" stroke-width="3"/><circle cx="82" cy="156" r="4.400" fill="${L}"/><circle cx="158" cy="156" r="4.400" fill="${L}"/>`)}<path d="M112 164 H128 L120 172 Z" fill="#f08ca0" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><path d="M120 172 C116 183 104 181 102 176 M120 172 C124 183 136 181 138 176" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/><path d="M46 166 L14 162 M46 174 L18 178 M194 166 L226 162 M194 174 L222 178" stroke="${coat.line}" stroke-width="2.600" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), mid, size, tall, foot);
    head.style.zIndex = '3';
    const knows = [{ opacity: 0, offset: 0 }, { opacity: 0, offset: switches / 10000 }, { opacity: 1, offset: (switches + 1) / 10000 }, { opacity: 1, offset: 1 }];
    head.querySelector('.know')!.animate(knows, { duration: 10000, fill: 'both' });
    head.querySelector('.think')!.animate(knows.map((frame) => ({ ...frame, opacity: 1 - frame.opacity })), { duration: 10000, fill: 'both' });
    track(head, [[starts, { r: 0 }, SOFT], ...range(7, (one): Key => [starts + 700 + one * 750, { r: one % 2 ? 1.500 : -1.500 }, SOFT]), [switches - 100, { r: 0, sy: 1 }], [switches, { sy: 0.960 }, OUT], [switches + 160, { sy: 1.050, y: -h * 0.020 }, IN], [switches + 320, { sy: 1, y: 0 }], ...range(4, (one): Key => [switches + 900 + one * 500, { r: one % 2 ? 2 : -2 }, SOFT])]);
    const px = (x: number) => mid - size / 2 + (x / 240) * size;
    const py = (y: number) => foot - tall + (y / 192) * tall;
    const at = (cell: number) => ({ x: px(mx + ((cell % cols) + 0.500) * cw), y: py(my + (Math.floor(cell / cols) + 0.500) * ch) });
    const start = at(0);
    const step = (switches - 250 - starts) / Math.max(1, walk.length - 1);
    const moves = walk.map((cell, one) => ({ time: starts + one * step, ...at(cell) }));
    const trail = p.prop(`<svg viewBox="0 0 240 192" aria-hidden="true"><path pathLength="100" d="M${solution.map((cell) => `${(mx + ((cell % cols) + 0.500) * cw).toFixed(1)} ${(my + (Math.floor(cell / cols) + 0.500) * ch).toFixed(1)}`).join(' L')}" fill="none" stroke="#fcb43c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="100 100"/></svg>`, mid, size, tall, foot);
    trail.style.zIndex = '4';
    trail.querySelector('path')!.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 99, opacity: 1, offset: 0.010 }, { strokeDashoffset: 0, opacity: 1 }], { delay: switches + 150, duration: 700, fill: 'both' });
    // Thoughts are round, and have a small tail, and are out of breath.
    const ts = (ch / 192) * tall * 0.820;
    const thought = p.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="18" fill="#fcd048" ${S}/><circle cx="14" cy="17" r="2.800" fill="${L}"/><circle cx="26" cy="17" r="2.800" fill="${L}"/><path d="M13 25 q7 7 14 0" fill="none" ${S}/>`), start.x, ts, ts, start.y + ts / 2);
    thought.style.zIndex = '5';
    thought.style.transformOrigin = '50% 50%';
    track(thought, [[starts - 400, { s: 0 }, OUT], [starts - 150, { s: 1.200 }], ...moves.map(({ time, x, y }, one): Key => [Math.max(time, starts - 100), { x: x - start.x, y: y - start.y, s: one % 2 ? 0.920 : 1.060 }]), [switches - 150, { s: 1 }, OUT], [switches, { s: 1.250 }, SOFT], [switches + 200, { s: 1 }]]);
    const plate = at(goal);
    const knob = p.prop(svg('0 0 40 50', `<path d="M4 3 H36 V47 H4 Z" fill="#fff" ${S}/><g class="off"><path d="M14 25 H26 V38 H14 Z" fill="#8c94c4" ${S}/></g><g class="on"><path d="M14 12 H26 V25 H14 Z" fill="#5cc47c" ${S}/></g>`), px(mx + mw + 19), ts * 1.050, ts * 1.310, plate.y + ts * 0.650);
    knob.style.zIndex = '6';
    knob.querySelector('.on')!.animate(knows, { duration: 10000, fill: 'both' });
    knob.querySelector('.off')!.animate(knows.map((frame) => ({ ...frame, opacity: 1 - frame.opacity })), { duration: 10000, fill: 'both' });
    const bs = h * 0.220;
    const bulb = (lit: boolean) => svg('0 0 100 100', `${lit ? '<path d="M50 -4 V-18 M10 14 L-1 4 M90 14 L101 4 M-2 46 H-18 M102 46 H118" stroke="#f0943c" stroke-width="6" stroke-linecap="round"/>' : ''}<path d="M50 6 C76 6 90 24 88 44 C86 60 70 64 68 78 H32 C30 64 14 60 12 44 C10 24 24 6 50 6 Z" fill="${lit ? '#fcdc3c' : '#a4a8c4'}" ${S}/><path d="M38 78 V52 L50 60 L62 52 V78" fill="none" ${S}/><path d="M32 78 H68 V88 H32 Z M40 88 H60 V96 H40 Z" fill="#8c94a8" ${S}/>`).replace('<svg ', '<svg overflow="visible" ');
    const bulbs = [false, true].map((lit) => { const el = p.prop(bulb(lit), mid, bs, bs, foot - tall * 0.880); el.style.zIndex = '2'; return el; });
    track(bulbs[0]!, [[0, { o: 1 }], [switches + 60, { o: 1 }], [switches + 61, { o: 0 }]]);
    track(bulbs[1]!, [[switches + 60, { o: 0, s: 1 }], [switches + 61, { o: 1 }, OUT], [switches + 220, { s: 1.200 }, SOFT], [switches + 400, { s: 1 }], ...range(4, (one): Key => [switches + 800 + one * 450, { s: one % 2 ? 1 : 1.060 }, SOFT])]);
    p.say('scuttle', ...range(7, (one) => starts + one * 820));
    p.say('squeak', starts + 6 * step);
    p.say('tok', switches);
    p.say('beam', switches + 80);
    p.say('jingle', switches + 300);
    p.voice('meow2', 2600, 0.800, 0.350);
    p.voice('trill1', switches + 250, 1, 0.550);
  }],
  show: { shapes: ['star', 'spark', 'dot'], colors: ['#fcdc3c', '#4c8cc4', '#f4b45c', '#5cc47c'] },
};
export default day;
