/** Chocolate Fondue Day: long forks take the rows on, dip them and carry them off; at the fountain, cats go down on ropes with the strawberries. */
import { IN, OUT, SOFT, cover, range, svg, sway, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const BERRY = '<path d="M20 44 C4 34 0 16 8 10 C14 6 26 6 32 10 C40 16 36 34 20 44 Z" fill="#e0304a" stroke="#7a1022" stroke-width="2.4"/><path d="M20 10 L8 4 L14 12 L6 14 L18 16 L20 20 L22 16 L34 14 L26 12 L32 4 Z" fill="#5c9a3c" stroke="#2f5a1c" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 22 v2 M21 24 v2 M28 21 v2 M17 31 v2 M24 32 v2" stroke="#ffe3a0" stroke-width="2.4" stroke-linecap="round"/>';
const BROWN = '#6b3a1e';

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height, bottom } = b.box;
    const pool = height * 0.17;
    const top = bottom - pool;
    const choc = b.prop(`<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5 Q6 0 12 4 T25 4 T38 4 T50 4 T62 4 T75 4 T88 4 T100 5 V30 H0 Z" fill="${BROWN}"/><path d="M4 10 Q20 6 34 10 M52 14 Q70 9 90 13" fill="none" stroke="#a8683a" stroke-width="1.6" stroke-linecap="round"/></svg>`, b.mid.x, bottom - pool / 2 + 4, width * 1.04, pool + 8);
    track(choc, [[200, { y: b.view.height - top }, OUT], [750, { y: 0 }], [4850, {}, IN], [5300, { y: b.view.height - top }]]);
    const first = 800;
    const each = 2700 / b.rows;
    // The lowest row first: a fork goes right through it, down it goes, and up again, brown.
    range(b.rows, (turn) => {
      const row = b.rows - 1 - turn;
      const tiles = b.tiles.filter((tile) => tile.row === row);
      const y = tiles[0]!.y;
      const at = first + turn * each;
      const way = turn % 2 ? -1 : 1;
      const [dip, up] = [top - y + pool * 0.45, -(y + b.size * 3)];
      const ride: Key[] = [[at + 260, { y: 0 }, IN], [at + 560, { y: dip }], [at + 700, {}, OUT], [at + 960, { y: dip - height * 0.3 }, IN], [at + 1500, { y: up }]];
      for (const tile of tiles) {
        const coat = cover(tile, `background:linear-gradient(#8a5230, ${BROWN} 60%, #54290f);border-radius:22% 22% 30% 30%`);
        track(coat, [[at + 560, { o: 0 }], [at + 610, { o: 1 }]]);
        const drip = cover(tile, `inset:auto 30% -${(20 + b.random() * 40).toFixed(0)}% 30%;height:50%;background:${BROWN};border-radius:0 0 50% 50%`);
        drip.style.transformOrigin = '50% 0';
        track(drip, [[at + 690, { sy: 0, o: 0 }], [at + 700, { o: 1 }], [at + 1200, { sy: 1 }]]);
        const nudge = ((way > 0 ? tile.col : b.cols - tile.col) / b.cols) * 66;
        track(tile.el, [[at + 90 + nudge, {}], [at + 130 + nudge, { x: way * 3 }], [at + 190 + nudge, { x: 0 }], ...ride]);
      }
      const long = width * 1.7;
      const fork = b.prop(`<svg viewBox="0 0 170 10" preserveAspectRatio="none" aria-hidden="true"${way < 0 ? ' style="transform:scaleX(-1)"' : ''}><path d="M30 5 H140 M140 5 L148 2 H164 M140 5 L148 8 H164" fill="none" stroke="#b4c0c8" stroke-width="1.8"/><path d="M2 5 H32" stroke="${['#c8372d', '#2f7fae', '#d9a52c', '#4c9a5b'][turn % 4]}" stroke-width="7" stroke-linecap="round"/></svg>`, b.mid.x - way * width * 0.26, y, long, Math.max(9, b.size * 0.36), true);
      fork.style.zIndex = '4';
      track(fork, [[at - 160, { x: -way * (b.view.width / 2 + long), o: 0 }], [at - 150, { o: 1 }, OUT], [at + 200, { x: 0 }], ...ride]);
      if (turn % 2 === 0) b.say('pew', at);
      if (turn % 3 === 1) b.say('splash', at + 540);
    });
    b.say('bubble', 700, 2000, 3300);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#ffe6c9, #f7c6a0)');
    const x = p.width / 2;
    const high = p.room * 0.86;
    const wide = Math.min(p.width * 0.74, high * 0.95);
    const tiers = [{ y: 0.96, w: 1 }, { y: 0.64, w: 0.68 }, { y: 0.35, w: 0.42 }, { y: 0.1, w: 0.18 }];
    const flow = 1000;
    p.prop('', x, wide * 0.09, high * 0.9, p.floor).style.background = 'linear-gradient(90deg, #8a939a, #e8eef2, #8a939a)';
    // From the top basin the chocolate falls round the next, like a curtain round a table.
    for (const [index, tier] of tiers.entries()) {
      const foot = p.floor - high * (1 - tier.y);
      const across = wide * tier.w;
      if (index > 0) {
        const below = tiers[index - 1]!;
        const fall = high * (below.y - tier.y) - high * 0.02;
        const veil = p.prop(`<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 C97 20 98 40 100 60 H0 C2 40 3 20 0 0 Z" fill="${BROWN}"/>${range(9, (fold) => `<path d="M${8 + fold * 10.5} 0 C${6 + fold * 10.5} 20 ${10 + fold * 10.5} 40 ${8 + fold * 10.5} 60" stroke="${fold % 2 ? '#8a5230' : '#a8683a'}" stroke-width="2.6" fill="none"/>`).join('')}</svg>`, x, across * 0.94, fall, foot + fall);
        veil.style.transformOrigin = '50% 0';
        const at = flow + (3 - index) * 480;
        track(veil, [[at, { sy: 0 }, IN], [at + 480, { sy: 1 }], ...range(12, (beat): Key => [at + 700 + beat * 380, { sx: beat % 2 ? 1.03 : 0.98 }, SOFT])]);
      }
      p.prop(svg('0 0 200 26', `<path d="M2 8 C20 30 180 30 198 8 Z" fill="#c4ced4" stroke="#5d6b72" stroke-width="2.4"/><ellipse cx="100" cy="9" rx="98" ry="8" fill="${BROWN}" stroke="#5d6b72" stroke-width="2.4"/><path d="M40 8 C70 4 120 4 150 8" fill="none" stroke="#a8683a" stroke-width="2.4" stroke-linecap="round"/>`), x, across, across * 0.13, foot + across * 0.02);
    }
    const top = p.prop(svg('0 0 40 30', `<path d="M2 28 C6 10 12 14 14 4 C18 -4 24 -4 27 4 C29 14 34 10 38 28 Z" fill="${BROWN}"/>`), x, wide * 0.12, wide * 0.09, p.floor - high * 0.9);
    track(top, range(18, (beat): Key => [flow - 200 + beat * 330, { sy: beat % 2 ? 1.25 : 0.9, s: beat ? 1 : 0 }, SOFT]));
    // Down they go, one after another, and up again with something nice.
    const size = Math.min(p.width * 0.17, p.room * 0.28);
    // Two at the lowest fall and, where there is room, two at the one above it.
    const places = p.width > p.room * 1.4 ? [-1, 1, -2, 2] : [-1, 1];
    for (const [index, place] of places.entries()) {
      const side = Math.sign(place);
      const upper = Math.abs(place) > 1;
      const cx = x + side * (upper ? wide * 0.2 + size * 0.72 : wide * 0.32 + size * 0.85);
      const at = 1900 + index * 420;
      const foot = p.floor - high * (upper ? 0.42 : 0.1);
      const line = p.prop('', cx, 3, p.room * 1.4, foot - size * 1.12);
      line.style.background = '#8a6240';
      // It holds a fork out to the chocolate, a strawberry at the end.
      const grip = foot - size * 0.3;
      const fork = p.prop('', cx - side * size * 0.32, size * 0.5, 4, grip);
      fork.style.cssText += ';border-radius:2px;background:#8a949c';
      // It sits on a swing at the end of its rope, with the fork in a paw.
      const paint = [0, 3, 1, 5][index]!;
      const paw = catHold(catCoat(paint), '', [[side < 0 ? 1 : -1, [25 - side * 17, 45]]]);
      const seat = '<path d="M-3 63 H53" stroke="#4b2f1a" stroke-width="5.500" stroke-linecap="round"/><path d="M-3 63 H53" stroke="#a8702c" stroke-width="3" stroke-linecap="round"/>';
      const ropes = '<path d="M-2 63 L25 -8 L52 63" fill="none" stroke="#8a6240" stroke-width="2" stroke-linejoin="round"/>';
      const drawing = dressedCat(paint, seat + paw, 'happy', 'up', { front: side < 0 ? 'left' : 'right' }).replace(/^<svg[^>]*>/, (opening) => opening + ropes);
      const cat = p.prop(drawing, cx, size * SITTING, size, foot);
      const berryAt = cx - side * size * 0.6;
      const berry = p.prop(svg('0 0 40 46', BERRY), berryAt, size * 0.4, size * 0.46, grip + size * 0.24);
      const dipped = p.prop(svg('0 0 40 46', `${BERRY}<path d="M20 45 C4 35 0 24 5 19 C12 24 17 17 22 21 C27 25 31 18 35.5 20 C40 25 36 35 20 45 Z" fill="${BROWN}" stroke="#3a1c0c" stroke-width="2.2"/><path d="M11 27 C13 33 16 36 19 38" fill="none" stroke="#b97a4a" stroke-width="2.6" stroke-linecap="round"/>`), berryAt, size * 0.4, size * 0.46, grip + size * 0.24);
      const dip = at + 1600;
      const swing = -side * size * 0.5;
      const ride: Key[] = [[at, { x: 0, y: -p.room * 1.3 }, OUT], [at + 900, { y: 0 }, SOFT], [at + 1250, { x: side * size * 0.12 }, SOFT], [dip, { x: swing }], [dip + 350, {}, SOFT], [dip + 850, { x: side * size * 0.06 }], ...range(8, (beat): Key => [dip + 1100 + beat * 220, { y: beat % 2 ? -size * 0.07 : 0 }, SOFT])];
      const whole: Key[] = ride.map(([time, pose, easing]) => [time, { x: 0, y: 0, ...pose }, easing]);
      let last = { x: 0, y: 0 };
      for (const key of whole) {
        const own = ride[whole.indexOf(key)]![1];
        last = { x: own.x ?? last.x, y: own.y ?? last.y };
        Object.assign(key[1], last);
      }
      for (const part of [line, cat, fork]) track(part, whole);
      track(berry, whole.flatMap(([time, pose, easing]): Key[] => (time === dip ? [[time, pose], [time + 1, { ...pose, o: 0 }, easing]] : [[time, pose, easing]])));
      track(dipped, whole.flatMap(([time, pose, easing]): Key[] => (time === dip ? [[time, pose], [time + 1, { ...pose, o: 1 }, easing]] : [[time, time < dip ? { ...pose, o: 0 } : pose, easing]])));
      p.say('servo', at + 100);
      p.say('splash', dip);
    }
    sway(top, 500, 7000, 2, 600);
    p.say('bubble', flow, flow + 900, flow + 1800);
    p.voice('smack', 5600);
  }],
  show: { shapes: ['heart', 'drop', 'star'], colors: [BROWN, '#e0304a', '#ffe6c9', '#ffffff'] },
};
export default day;
