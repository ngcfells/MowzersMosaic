/** Squirrel Appreciation Day: a squirrel buries the board and forgets where; the forgotten nuts come up as a wood, with somebody at each window. */
import { IN, OUT, SOFT, range, svg, sway, track, type DayScene, type Key } from '../season-kit-daily';

const FUR = 'fill="#b5652c" stroke="#5a2c0c" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
/** From the side, 90 x 70, it runs to the right. */
const RUNNER = svg('0 0 90 70', `<g class="tail" style="transform-origin:26px 56px"><path d="M26 58 C2 60 -6 34 4 18 C12 4 30 4 32 16 C34 26 22 26 24 36 C26 44 34 48 34 54 Z" ${FUR}/><path d="M22 50 C8 46 4 30 14 18" fill="none" stroke="#e8a566" stroke-width="4" stroke-linecap="round"/></g><path d="M22 58 C20 40 38 34 52 36 C60 38 64 46 62 56 C54 64 30 66 22 58 Z" ${FUR}/><path d="M56 40 C52 26 60 18 72 20 C84 22 88 32 86 38 C80 46 66 48 56 40 Z" ${FUR}/><path d="M64 22 L62 8 L72 18 Z M72 20 L75 9 L80 22 Z" ${FUR}/><path d="M80 36 C78 42 72 45 66 44 C60 50 48 62 40 60 C48 52 58 46 64 40 C70 36 76 36 80 36 Z" fill="#f6dcb8"/><circle cx="76" cy="29" r="2.6" fill="#17120f"/><circle cx="87" cy="34" r="2" fill="#17120f"/><path d="M34 62 C28 68 40 69 46 67 M56 58 C60 64 68 66 70 64" fill="none" stroke="#5a2c0c" stroke-width="5" stroke-linecap="round"/>`);
/** The head from the front, 44 x 44. */
const FACE = `<path d="M8 16 L7 0 L19 9 Z M36 16 L37 0 L25 9 Z" ${FUR}/><path d="M22 6 C36 6 41 18 39 28 C36 40 29 43 22 43 C15 43 8 40 5 28 C3 18 8 6 22 6 Z" ${FUR}/><ellipse cx="22" cy="32" rx="11" ry="9" fill="#f6dcb8"/><circle cx="14" cy="21" r="3" fill="#17120f"/><circle cx="30" cy="21" r="3" fill="#17120f"/><circle cx="15" cy="20" r="1" fill="#fff"/><circle cx="31" cy="20" r="1" fill="#fff"/><path d="M19 27 h6 l-3 3 Z" fill="#17120f"/><path d="M20 33 h4 v5 h-4 Z" fill="#fff" stroke="#5a2c0c" stroke-width="0.9"/>`;
const MOUND = svg('0 0 40 24', '<path d="M2 24 C4 8 14 2 20 2 C28 2 36 8 38 24 Z" fill="#8a5a33" stroke="#4d2f17" stroke-width="2"/><path d="M12 14 l3 -3 M22 10 l4 2 M18 18 h4" stroke="#c08a55" stroke-width="2" stroke-linecap="round"/>');
/** A tree with a round window in its trunk, 100 x 160. */
const tree = (index: number): string => {
  const [leaf, dark] = [['#6f9a3c', '#3f6120'], ['#d98a2b', '#8a4e10'], ['#4f8a4a', '#2a5427'], ['#c25a35', '#742c14']][index % 4]!;
  return svg('0 0 100 160', `<path d="M30 160 C36 130 34 100 32 74 H68 C66 100 64 130 70 160 Z" fill="#8a5f3a" stroke="#4d2f17" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 4 C74 -2 92 14 88 32 C104 46 94 72 76 72 C66 84 34 84 24 72 C6 72 -4 46 12 32 C8 14 26 -2 50 4 Z" fill="${leaf}" stroke="${dark}" stroke-width="2.4"/><path d="M28 30 q8 -9 16 0 M56 24 q8 -9 16 0 M36 54 q8 -9 16 0" fill="none" stroke="${dark}" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/><circle cx="50" cy="108" r="17" fill="#3a2212" stroke="#4d2f17" stroke-width="4"/>`);
};

const day: DayScene = {
  reload: [5500, (b) => {
    const passes = Math.min(5, b.rows);
    const band = b.box.height / passes;
    const [first, run] = [350, 780];
    const size = Math.min(band * 1.1, b.box.width * 0.34);
    for (const tile of b.tiles) {
      const pass = Math.min(passes - 1, Math.floor((tile.y - b.box.top) / band));
      const part = (tile.x - b.box.left) / b.box.width;
      const at = first + pass * run + (pass % 2 ? 1 - part : part) * run * 0.86 + 40;
      const hole = b.prop('', tile.x, tile.y, b.size * 0.98, b.size * 0.8, true);
      hole.style.cssText += ';border-radius:50%;background:#3a2212';
      track(hole, [[at - 10, { s: 0, o: 0 }], [at, { o: 1 }], [at + 60, { s: 1 }], [at + 330, {}], [at + 340, { o: 0 }]]);
      track(tile.el, [[at, {}, OUT], [at + 90, { y: -b.size * 0.4, r: 20 }, IN], [at + 260, { y: b.size * 0.1, s: 0.2, r: 90 }], [at + 270, { o: 0 }]]);
      const mound = b.prop(MOUND, tile.x, tile.y, b.size * 0.92, b.size * 0.56);
      const gone = 4650 + b.random() * 350;
      track(mound, [[at + 200, { s: 0, o: 0 }], [at + 210, { o: 1 }, OUT], [at + 330, { s: 1.15 }], [at + 390, { sy: 0.7 }], [at + 460, { s: 1, sy: 0.9 }], [gone, {}, IN], [gone + 350, { sy: 0 }]]);
    }
    const one = b.prop(RUNNER, b.mid.x, b.box.top, size, size * 0.78);
    const keys: Key[] = [];
    range(passes, (pass) => {
      const way = pass % 2 ? -1 : 1;
      const y = band * (pass + 0.5) - size * 0.1;
      const half = b.box.width / 2;
      range(7, (step) => keys.push([first + pass * run + (step / 6) * run * 0.86, { x: way * (-half + (step / 6) * half * 2), y: y - (step % 2 ? size * 0.16 : 0), sx: way }]));
      b.say('scuttle', first + pass * run);
    });
    // Where was it again?
    const end = first + passes * run;
    const last = passes % 2 ? 1 : -1;
    track(one, [[first - 340, { x: -b.view.width * 0.7, y: band * 0.5, sx: 1 }], ...keys, [end + 100, { x: 0, y: b.box.height * 0.55, sx: last }], [end + 330, { sx: -last }], [end + 600, { sx: last }], [end + 700, {}, IN], [end + 1050, { x: last * b.view.width * 0.75, y: b.box.height * 0.6 }]]);
    const ask = b.prop(svg('0 0 30 44', '<path d="M6 14 C6 0 26 0 25 14 C24 22 15 22 15 30" fill="none" stroke="#fff8e2" stroke-width="11" stroke-linecap="round"/><path d="M6 14 C6 0 26 0 25 14 C24 22 15 22 15 30" fill="none" stroke="#a5484a" stroke-width="6" stroke-linecap="round"/><circle cx="15" cy="40" r="4.5" fill="#a5484a" stroke="#fff8e2" stroke-width="2"/>'), b.mid.x, b.box.top + b.box.height * 0.55 - size * 0.75, size * 0.42, size * 0.62);
    track(ask, [[end + 150, { s: 0 }, OUT], [end + 330, { s: 1 }], [end + 650, {}, IN], [end + 780, { s: 0 }]]);
    b.say('pop', end + 180);
  }],
  win: [8000, (p) => {
    p.sky('linear-gradient(#ffe2b0, #fff4dc 70%)');
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18 C80 2 150 22 220 12 C290 2 350 20 400 10 V60 H0 Z" fill="#94ad4f"/></svg>', p.width / 2, p.width, p.room * 0.2);
    const count = Math.max(4, Math.min(9, Math.round(p.width / 135)));
    const sprout = 1500;
    const rows = [{ back: true, scale: 0.74, foot: p.floor - p.room * 0.13 }, { back: false, scale: 1, foot: p.floor - p.room * 0.02 }];
    const high = Math.min(p.room * 0.82, (p.width / count) * 1.75);
    for (const { back, scale, foot } of rows) {
      range(back ? count + 1 : count, (index) => {
        const x = (p.width * (index + (back ? 0 : 0.5))) / count;
        const tall = high * scale * (0.92 + ((index * 7) % 3) * 0.07);
        const at = sprout + ((index * 5) % 7) * 70 + (back ? 0 : 160);
        const nut = p.prop(svg('0 0 20 24', '<path d="M3 9 C3 22 8 24 10 24 C12 24 17 22 17 9 Z" fill="#c98a4a" stroke="#5a2c0c" stroke-width="1.6"/><path d="M1 10 C1 1 19 1 19 10 Z" fill="#7a4a22" stroke="#5a2c0c" stroke-width="1.6"/>'), x, 15, 18, foot);
        track(nut, [[300, { y: -4 }], [at - 260, { r: 0 }], [at - 200, { r: 14 }], [at - 140, { r: -14 }], [at - 60, { r: 0 }], [at + 60, { s: 0 }]]);
        const wood = p.prop(tree(index + (back ? 2 : 0)), x, tall * 0.625, tall, foot);
        track(wood, [[at, { s: 0 }, OUT], [at + 200, { s: 0.25, sx: 0.7 }, 'cubic-bezier(0.2, 1.4, 0.4, 1)'], [at + 1100, { s: 1, sx: 1 }]]);
        if (back) wood.style.filter = 'brightness(0.88)';
        // The window is at 108 of 160. The one inside comes up from under its edge.
        const wide = tall * 0.2;
        const window = p.prop('', x, wide, wide, foot - tall * (52 / 160) + wide / 2);
        window.style.cssText += ';overflow:hidden;border-radius:50%';
        window.innerHTML = `<svg viewBox="-2 -4 48 48" aria-hidden="true">${FACE}</svg>`;
        const face = window.firstElementChild!;
        const peek = 3500 + ((index * 3 + (back ? 1 : 0)) % 6) * 330;
        track(face, [[peek, { y: wide * 1.1 }, OUT], [peek + 260, { y: wide * 0.08 }], [peek + 700, {}, SOFT], [peek + 800, { x: wide * 0.1 }], [peek + 1100, {}, SOFT], [peek + 1220, { x: -wide * 0.1 }], [peek + 1500, { x: 0 }]]);
        p.say('squeak', peek + 100);
      });
    }
    // The one who buried them looks up at all of it.
    const size = Math.min(p.width * 0.26, p.room * 0.34);
    const runner = p.prop(RUNNER, p.width * 0.5, size, size * 0.78);
    track(runner, [[150, { x: -p.width * 0.7 }], ...range(6, (step): Key => [300 + step * 130, { x: -p.width * 0.7 * (1 - step / 5), y: step % 2 ? -size * 0.16 : 0 }]), [sprout + 300, {}, OUT], [sprout + 420, { y: -size * 0.3 }, IN], [sprout + 600, { y: 0 }], [6200, {}, OUT], [6350, { y: -size * 0.25 }, IN], [6500, { y: 0 }]]);
    sway(runner.querySelector('.tail')!, 1200, 6000, 7, 500);
    p.say('scuttle', 300);
    p.say('twang', sprout + 200);
    p.say('gust', sprout + 500);
  }],
  show: { shapes: ['leaf', 'star', 'dot'], colors: ['#d98a2b', '#6f9a3c', '#c25a35', '#ffe2b0'], sounds: ['squeak'] },
};
export default day;
