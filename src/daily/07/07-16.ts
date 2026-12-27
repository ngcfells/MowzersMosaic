/** World Snake Day: a snake eats a tile, is longer, eats the next, turns, and must not bite itself; a snake sheds its skin like a sleeping bag, and steps out in new colors. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

type Point = readonly [number, number];

/** A way to crawl along: how long it is, and where on it one is after so many pixels. */
const wayOf = (points: readonly Point[]) => {
  const sums = [0];
  for (const [index, [x, y]] of points.slice(1).entries()) sums.push(sums[index]! + Math.hypot(x - points[index]![0], y - points[index]![1]));
  const long = sums.at(-1)!;
  const at = (far: number) => {
    const want = Math.max(0, Math.min(long, far));
    let one = 1;
    while (one < sums.length - 1 && sums[one]! < want) one++;
    const [a, b] = [points[one - 1]!, points[one]!];
    const part = (want - sums[one - 1]!) / Math.max(0.001, sums[one]! - sums[one - 1]!);
    return { x: a[0] + (b[0] - a[0]) * part, y: a[1] + (b[1] - a[1]) * part, r: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI };
  };
  return { long, at, sums };
};
/** Angles that never jump from 179 to -179. */
const smooth = (angles: readonly number[]) => { let last = angles[0] ?? 0; return angles.map((angle) => { let next = angle; while (next - last > 180) next -= 360; while (next - last < -180) next += 360; last = next; return next; }); };
const head = (fur: string, line: string, tongue = true) => svg('0 0 60 40', `${tongue ? '<path d="M48 20 H58 M58 20 l5 -4 M58 20 l5 4" stroke="#e8304c" stroke-width="2.600" stroke-linecap="round"/>' : ''}<path d="M4 20 C4 8 18 3 32 5 C46 7 54 13 54 20 C54 27 46 33 32 35 C18 37 4 32 4 20 Z" fill="${fur}" stroke="${line}" stroke-width="3"/><circle cx="34" cy="10" r="6" fill="#fff" stroke="${line}" stroke-width="2"/><circle cx="34" cy="30" r="6" fill="#fff" stroke="${line}" stroke-width="2"/><circle cx="36" cy="10" r="3" fill="#17120f"/><circle cx="36" cy="30" r="3" fill="#17120f"/>`).replace('<svg ', '<svg overflow="visible" ');
const bead = (color: string) => `<div style="position:absolute;inset:0;border-radius:50%;background:${color}"></div>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, height } = b.box;
    const lanes = Math.max(4, Math.min(8, Math.round(height / Math.max(b.size * 2, 46))));
    const lane = height / lanes;
    const bend = lane / 2;
    const points: Point[] = [[left - lane * 2, top + lane / 2]];
    for (const row of range(lanes, (one) => one)) {
      const y = top + (row + 0.500) * lane;
      const way = row % 2 ? -1 : 1;
      const from = way > 0 ? left : right;
      const to = way > 0 ? right : left;
      points.push([from + way * bend, y], [to - way * bend, y]);
      if (row < lanes - 1) for (const step of range(5, (one) => one + 1)) { const angle = -Math.PI / 2 + (step / 6) * Math.PI; points.push([to - way * bend + way * Math.cos(angle) * bend, y + bend + Math.sin(angle) * bend]); }
    }
    // Last it turns up, toward something long and green that looks good to eat. It is itself.
    const way = (lanes - 1) % 2 ? -1 : 1;
    const endX = way > 0 ? right - bend : left + bend;
    const lowY = bottom - lane / 2;
    points.push([endX + way * bend * 0.700, lowY - bend * 0.200], [endX + way * bend, lowY - bend * 0.900]);
    const path = wayOf(points);
    const [starts, stops, goes] = [250, 4000, 4550];
    const time = (far: number) => starts + (far / path.long) * (stops - starts);
    const thick = Math.min(lane * 0.620, 40);
    const count = 22;
    const gap = thick * 0.480;
    const gone = b.view.height - lowY + thick * 2 + gap * count;
    const samples = path.sums.map((far) => far).slice(1);
    const most = count - 1;
    for (const link of range(count, (one) => one)) {
      const lag = (link + 1) * gap;
      const size = thick * (link > most - 5 ? 0.550 + ((most - link) / 5) * 0.400 : 1);
      const grows = link < 5 ? 0 : time(((link - 4) / (count - 4)) * path.long * 0.850);
      for (const layer of [0, 1]) {
        const wide = size - layer * Math.max(4, thick * 0.170);
        const part = b.prop(bead(layer ? (link % 4 < 2 ? '#5cc84c' : '#f8d83c') : '#1c4418'), 0, 0, wide, wide);
        part.style.zIndex = layer ? '6' : '5';
        const keys: Key[] = [[0, { ...path.at(-lag), r: 0, o: 1, s: 1 }], [starts, { ...path.at(-lag), r: 0 }]];
        const steps = samples.map((far) => far + lag).filter((far) => far <= path.long);
        for (const far of steps) { const spot = path.at(far - lag); keys.push([time(far), { x: spot.x, y: spot.y }]); }
        const rest = path.at(path.long - lag);
        keys.push([stops, { x: rest.x, y: rest.y }], [goes, { x: rest.x, y: rest.y }, IN]);
        // Then off to the side, round itself, with the air of having meant to.
        const leave = goes + link * 14;
        keys.push([leave, { x: rest.x, y: rest.y }, IN], [Math.max(leave + 200, 5520), { x: rest.x, y: rest.y + gone }]);
        track(part, keys);
        if (link >= 5) part.firstElementChild!.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { delay: grows, duration: 160, fill: 'both' });
      }
    }
    const face = b.prop(head('#5cc84c', '#1c4418'), 0, 0, thick * 1.700, thick * 1.130);
    face.style.zIndex = '7';
    const turns = smooth(samples.map((far) => path.at(far - 1).r));
    const stop = path.at(path.long);
    track(face, [[0, { ...path.at(0), r: 0 }], [starts, { ...path.at(0), r: 0 }], ...samples.map((far, index): Key => { const spot = path.at(far); return [time(far), { x: spot.x, y: spot.y, r: turns[index]! }]; }), [stops + 90, { s: 1.250 }, OUT], [stops + 180, { s: 1, x: stop.x - way * 3 }], [stops + 260, { x: stop.x + way * 3 }], [stops + 340, { x: stop.x }], [goes, { y: stop.y }, IN], [5520, { y: stop.y + gone }]]);
    for (const tile of b.tiles) {
      const row = Math.max(0, Math.min(lanes - 1, Math.floor((tile.y - top) / lane)));
      const y = top + (row + 0.500) * lane;
      let far = 0;
      for (const [index, sum] of path.sums.entries()) { const next = points[index + 1]; const here = points[index]!; if (next && Math.abs(here[1] - y) < 0.500 && Math.abs(next[1] - y) < 0.500) { const part = Math.max(0, Math.min(1, (tile.x - here[0]) / (next[0] - here[0] || 1))); far = sum + part * (next[0] - here[0]) * Math.sign(next[0] - here[0]); break; } }
      const at = Math.max(60, time(far) - 60);
      const spot = path.at(far);
      track(tile.el, [[at, { x: 0, y: 0, s: 1, o: 1 }, IN], [at + 130, { x: (spot.x - tile.x) * 0.800, y: (spot.y - tile.y) * 0.800, s: 0.250 }], [at + 140, { o: 0 }]]);
    }
    b.say('chomp', ...range(8, (one) => starts + 250 + one * 440));
    b.say('squeak', stops + 60);
    b.say('swish', goes + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#ffd89c, #fff0cc 60%)');
    p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#ff9c3c"/></svg>', mid + w * 0.250, h * 0.220, h * 0.220, p.floor - h * 0.520);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V60 H40 L52 26 H108 L120 60 H210 L220 40 H262 L272 60 H330 L338 14 H378 L388 60 H400 V100 Z" fill="#d8784c"/></svg>', mid, w, h * 0.260, p.floor - h * 0.300);
    p.prop('', mid, w, h * 0.320).style.background = 'linear-gradient(#f4c87c, #e8a85c)';
    p.prop(hills('#e8a85c', '#f0b86c'), mid, w, h * 0.180);
    const cactus = svg('0 0 60 100', '<path d="M24 98 V18 C24 4 38 4 38 18 V98 Z M24 62 H14 C8 62 6 58 6 52 V38 C6 32 14 32 14 38 V50 H24 Z M38 52 H46 V34 C46 28 54 28 54 34 V54 C54 62 50 64 44 64 H38 Z" fill="#4c9c5c" stroke="#1c4c2c" stroke-width="3" stroke-linejoin="round"/><path d="M31 18 V94" stroke="#8cd08c" stroke-width="2.400" stroke-dasharray="4 6"/>');
    for (const [x, size] of (phone ? [[-0.400, 0.300]] : [[-0.420, 0.360], [0.440, 0.300]]) as [number, number][]) p.prop(cactus, mid + w * x, h * size * 0.600, h * size, p.floor - h * 0.220);
    const span = Math.min(w * 0.900, h * 1.550);
    const thick = h * (phone ? 0.075 : 0.095);
    const low = p.floor - h * 0.110;
    // The bag lies on the left half of the way. The other half is where one gets up.
    const wave = (part: number): Point => part < 0.500
      ? [mid - span * 0.480 + part * 2 * span * 0.500, low + Math.sin(part * 2 * Math.PI * 3) * h * 0.050]
      : [mid + span * 0.020 + (part - 0.500) * 2 * span * 0.420, low - Math.max(0, part - 0.800) * 5 * h * (phone ? 0.190 : 0.260) * (part - 0.500) * 2 + Math.sin(part * 2 * Math.PI * 3) * h * 0.050 * (part < 0.850 ? 1 : (1 - part) / 0.150)];
    const path = wayOf(range(121, (one) => wave(one / 120)));
    const half = wayOf(range(61, (one) => wave(one / 120))).long;
    const count = phone ? 26 : 34;
    const gap = half / count;
    const [itches, out, done] = [700, 2700, 6600];
    const slide = path.long - half;
    // A push, a rest, a push: who has ever got out of a sleeping bag any other way.
    const pushes = 7;
    const far = (at: number) => { const part = Math.max(0, Math.min(1, (at - out) / (done - out))) * pushes; const whole = Math.floor(part); const rest = part - whole; return (slide * (whole + Math.min(1, rest * 1.600) ** 2 * (3 - 2 * Math.min(1, rest * 1.600)))) / pushes; };
    const times = range(43, (one) => out + (one * (done - out)) / 42);
    const paint = ['#28b8c8', '#ff6c8c', '#ffd84c'];
    const wiggle = (from: number, lag: number): Key[] => range(6, (one): Key => [from + one * 300, { r: 0, sx: 1, sy: 1 + (one % 2 ? 0.120 : 0) * (lag % 3 ? 1 : -1) }, SOFT]);
    for (const link of range(count, (one) => one)) {
      const base = half - (link + 0.600) * gap;
      const size = thick * (link > count - 9 ? 0.350 + ((count - 1 - link) / 9) * 0.650 : 1);
      for (const layer of [0, 1]) {
        const wide = size - layer * thick * 0.160;
        const spot = path.at(base);
        const fresh = p.prop(bead(layer ? paint[Math.floor(link / 2) % 3]! : '#14343c'), 0, wide, wide, 0);
        fresh.style.zIndex = layer ? '4' : '3';
        track(fresh, [[0, { x: spot.x, y: spot.y + wide / 2, o: 0 }], [out - 300, { o: 0 }], [out - 200, { o: 1 }], ...times.map((at): Key => { const next = path.at(base + far(at)); return [at, { x: next.x, y: next.y + wide / 2 }]; }), ...range(5, (one): Key => { const next = path.at(base + slide); return [done + 400 + one * 600, { x: next.x + (one % 2 ? 1 : -1) * h * 0.012 * (1 - link / count), y: next.y + wide / 2 }, SOFT]; })]);
        const old = p.prop(bead(layer ? (link % 4 < 2 ? '#a8a084' : '#948c70') : '#4c4838'), spot.x, wide * 1.060, wide * 1.060, spot.y + wide * 0.530);
        old.style.zIndex = layer ? '6' : '5';
        old.style.transformOrigin = '50% 100%';
        // The old one goes pale, and thin as paper; and when nobody is in it, flat.
        track(old, [...wiggle(itches, link), [out - 300, { o: 1 }, SOFT], [out + 400, { o: layer ? 0.620 : 0.350 }], [out + 900 + ((count - link) / count) * 0 + (link / count) * 2600, { sy: 1 }, SOFT], [out + 1700 + (link / count) * 2600, { sy: 0.450 }]]);
      }
    }
    const size = thick * 1.900;
    const place = path.at(half);
    const oldFace = p.prop(head('#a8a084', '#4c4838', false), place.x + size * 0.180, size, size * 0.667, place.y + size * 0.333);
    oldFace.style.zIndex = '7';
    track(oldFace, [[itches, { r: 0 }, SOFT], ...range(6, (one): Key => [itches + 150 + one * 280, { r: one % 2 ? 12 : -12 }, SOFT]), [out - 200, { r: 0, o: 1 }], [out + 300, { o: 0.450 }], [out + 1500, { r: 10, sy: 0.700 }]]);
    const face = p.prop(head('#28b8c8', '#14343c'), 0, size, size * 0.667, 0);
    face.style.zIndex = '8';
    face.style.transformOrigin = '50% 50%';
    const turns = smooth(times.map((at) => path.at(half + far(at) - 1).r));
    const last = path.at(path.long);
    track(face, [[out - 60, { x: place.x, y: place.y + size * 0.333, o: 0, s: 0.700 }], [out, { o: 1, r: turns[0]! }], ...times.slice(1).map((at, index): Key => { const next = path.at(half + far(at)); return [at, { x: next.x, y: next.y + size * 0.333, r: turns[index + 1]!, s: Math.min(1.150, 0.700 + (at - out) / 1200) }]; }), [done + 300, { r: 0 }, SOFT], ...range(5, (one): Key => [done + 700 + one * 560, { x: last.x + (one % 2 ? 1 : -1) * h * 0.014, r: one % 2 ? 9 : -9 }, SOFT])]);
    // It looks itself over. It had forgotten about the pink.
    for (const one of range(8, (index) => index)) { const at = done + 200 + one * 260; const spot = path.at(slide + half * ((one * 0.618 + 0.300) % 1)); const spark = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12.400 7.600 L20 10 L12.400 12.400 L10 20 L7.600 12.400 L0 10 L7.600 7.600 Z" fill="#fff" stroke="#ff9c3c" stroke-width="1"/></svg>', spot.x, h * 0.070, h * 0.070, spot.y + h * 0.010); spark.style.zIndex = '9'; spark.style.transformOrigin = '50% 50%'; track(spark, [[at, { s: 0 }, OUT], [at + 220, { s: 1.100, r: 45 }, IN], [at + 520, { s: 0, r: 90 }]]); }
    p.say('rattle', itches, itches + 900);
    p.say('squeak', ...range(pushes, (one) => out + 100 + (one * (done - out)) / pushes));
    p.say('pop', done - 100);
    p.say('swish', done);
    p.say('trumpet', done + 500);
  }],
  show: { shapes: ['dot', 'star', 'leaf'], colors: ['#28b8c8', '#ff6c8c', '#ffd84c', '#5cc84c'] },
};
export default day;
