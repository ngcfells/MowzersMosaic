/** Red Planet Day: red dust rises, the horizon goes, and the tiles are buried in dunes; a small rover draws a cat in the sand with its wheels. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#4c2420';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [blows, buries, clears] = [100, 900, 4300];
    const [vw, vh] = [b.view.width, b.view.height];
    // The wind has been coming for a week. When it gets here one cannot see one's own wheels.
    const haze = b.prop('<div style="position:absolute;inset:0;background:linear-gradient(#e8a474, #c4603c)"></div>', vw / 2, vh / 2, vw * 1.020, vh * 1.020);
    haze.style.zIndex = '3';
    track(haze, [[blows, { o: 0 }], [buries + 600, { o: 0.550 }], [2900, { o: 0.850 }], [clears, { o: 0.850 }], [5300, { o: 0 }]]);
    const lines = 5;
    const tones = ['#e0906c', '#d47c54', '#c86844', '#b85838', '#a84c30'];
    for (const line of range(lines, (index) => index)) {
      const high = height * 0.420 + vh * 0.300;
      const dune = b.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 200 V${40 + (line % 2) * 20} C50 ${line % 2 ? 60 : 4} 110 ${line % 2 ? 6 : 50} 160 ${line % 2 ? 14 : 44} C210 ${line % 2 ? 24 : 36} 250 ${line % 2 ? 60 : 4} 300 ${line % 2 ? 50 : 12} C340 ${line % 2 ? 42 : 20} 370 26 400 ${40 + (line % 2) * 20} V200 Z" fill="${tones[line]!}" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M40 ${line % 2 ? 78 : 60} C100 ${line % 2 ? 40 : 84} 140 ${line % 2 ? 44 : 74} 180 ${line % 2 ? 56 : 66} M230 ${line % 2 ? 86 : 60} C270 ${line % 2 ? 92 : 36} 310 ${line % 2 ? 82 : 40} 350 ${line % 2 ? 70 : 58}" fill="none" stroke="#fff" stroke-opacity="0.250" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, vw / 2, top + height * ((line + 0.250) / lines) + high / 2, vw * 1.400, high);
      dune.style.zIndex = String(5 + line * 2);
      const at = buries + (lines - 1 - line) * 420;
      const way = line % 2 ? 1 : -1;
      track(dune, [[at, { x: way * vw * 0.180, y: vh * 1.150, o: 1 }, OUT], [at + 1100, { x: 0, y: 0 }, SOFT], [clears + line * 60, { x: -way * vw * 0.050, y: 0 }, IN], [clears + 800 + line * 60, { x: -way * vw * 0.120, y: vh * 1.150 }]]);
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const line = Math.min(lines - 1, Math.floor(((tile.y - top) / height) * lines));
      const at = buries + (lines - 1 - line) * 420;
      tile.el.style.zIndex = String(4 + line * 2);
      track(tile.el, [...range(5, (one): Key => [blows + 300 + one * 110, { x: one % 2 ? -b.size * 0.050 : b.size * 0.050, r: 0 }]), [at, { x: 0, y: 0, r: 0 }, SOFT], [at + 500 + own * 300, { y: b.size * (0.200 + own * 0.500), r: (own - 0.500) * 36, x: b.size * 0.200 }, SOFT], [at + 1200, { y: b.size * (1.200 + own), r: (own - 0.500) * 60 }], [3800, { o: 1 }], [3950, { o: 0 }]]);
    }
    for (const one of range(34, (index) => index)) {
      const own = (one * 0.755) % 1;
      const gust = b.prop('<svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%"><path d="M4 10 C60 2 120 18 196 8" fill="none" stroke="#fce0c4" stroke-width="5" stroke-linecap="round" opacity="0.850"/></svg>', left + width / 2, vh * ((one * 0.570) % 1), vw * (0.160 + own * 0.180), 10);
      gust.style.zIndex = '20';
      const at = blows + one * 105;
      track(gust, [[at, { o: 0, x: -vw * 0.800 }], [at + 20, { o: 0.900 }, 'linear'], [at + 650, { x: vw * 0.850 }], [at + 660, { o: 0 }]]);
    }
    b.say('gust', blows, blows + 1000, blows + 2000, blows + 3000);
    b.say('rumble', buries + 200, buries + 1400);
    b.say('snow', clears - 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#d49070, #f0c8a0 22%, #c86c48 22.200%, #b45838)');
    const [starts, drives, faces, done] = [300, 900, 6200, 8000];
    const line = p.floor * 0.220;
    p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 60 V38 L50 14 L84 32 L120 22 L160 44 L220 30 L262 8 L300 34 L350 24 L400 40 V60 Z" fill="#b4603f"/></svg>`, mid, w * 1.020, h * 0.120, line + h * 0.010).style.zIndex = '1';
    for (const [x, size, tone] of [[0.140, 0.050, '#fff4dc'], [0.840, 0.034, '#f4dcc8']] as const) { const moon = p.prop(`<div style="position:absolute;inset:0;border-radius:50%;background:${tone}"></div>`, w * x, h * size, h * size, p.floor * 0.150); moon.style.zIndex = '1'; }
    for (const one of range(phone ? 7 : 15, (index) => index)) { const s = h * (0.030 + (one % 3) * 0.016); const stone = p.prop(svg('0 0 60 40', `<path d="M4 36 C2 20 14 6 30 6 C48 4 60 22 56 36 Z" fill="#94482f" ${S}/><path d="M16 22 q6 -8 14 -8" fill="none" stroke="#dc8c64" stroke-width="4" stroke-linecap="round"/>`), w * ((one * 0.755 + 0.020) % 1), s * 1.500, s, p.floor * (0.300 + ((one * 0.570) % 1) * 0.680)); stone.style.zIndex = '2'; const px = Math.abs(((one * 0.755 + 0.020) % 1) - 0.500) * w; if (px < h * (phone ? 0.300 : 0.420)) stone.style.display = 'none'; }
    // The picture, from above: one line out of the left ear, round the head, down the back, and home by the tail.
    const size = Math.min(w * 0.900, h * 0.720);
    const cx = mid;
    const cy = p.floor * 0.630;
    const spots: [number, number][] = [[-34, -6], [-36, -44], [-17, -29], [0, -31], [17, -29], [36, -44], [34, -6], [27, 10], [33, 26], [36, 42], [58, 40], [60, 18], [68, 22], [66, 46], [38, 52], [-34, 52], [-34, 28], [-27, 10], [-34, -6]];
    const sharp = new Set([1, 5]);
    const pointAt = (k: number, t: number): [number, number] => {
      const [p0, p1, p2, p3] = [spots[Math.max(0, k - 1)]!, spots[k]!, spots[k + 1]!, spots[Math.min(spots.length - 1, k + 2)]!];
      const [bend1, bend2] = [sharp.has(k) ? 0 : 0.500, sharp.has(k + 1) ? 0 : 0.500];
      const mixed = [0, 1].map((axis) => { const m1 = (p2[axis]! - p0[axis]!) * bend1; const m2 = (p3[axis]! - p1[axis]!) * bend2; const [t2, t3] = [t * t, t * t * t]; return (2 * t3 - 3 * t2 + 1) * p1[axis]! + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[axis]! + (t3 - t2) * m2; });
      return [mixed[0]!, mixed[1]!];
    };
    const points = range(spots.length - 1, (k) => range(8, (one) => pointAt(k, one / 8))).flat().concat([spots.at(-1)!]);
    const far = [0];
    for (const one of range(points.length - 1, (index) => index)) far.push(far[one]! + Math.hypot(points[one + 1]![0] - points[one]![0], points[one + 1]![1] - points[one]![1]));
    const total = far.at(-1)!;
    const path = points.map(([x, y], one) => `${one ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const TRACK = (d: string, id: string) => `<g class="${id}"><path d="${d}" fill="none" stroke="#8c3c28" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#e8a07c" stroke-width="8" stroke-dasharray="1.200 2.200" stroke-opacity="0.550" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#b45838" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const board = p.prop(`<svg viewBox="-70 -60 140 120" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><defs><mask id="d1128-drawn" maskUnits="userSpaceOnUse" x="-90" y="-80" width="180" height="160"><path class="pen" d="${path}" pathLength="100" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="butt" stroke-linejoin="round" stroke-dasharray="100 200" stroke-dashoffset="100"/></mask></defs><g mask="url(#d1128-drawn)">${TRACK(path, 'tracks')}</g></svg>`, cx, size, size * 0.857, cy + size * 0.428);
    board.style.zIndex = '3';
    // The pen follows the wheels, not the clock: the same few moments steer both.
    const moments = range(points.length, (one) => ({ at: drives + (far[one]! / total) * (faces - drives), part: far[one]! / total }));
    board.querySelector('.pen')!.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: drives, duration: faces - drives, fill: 'both' });
    const unit = size / 140;
    const at = ([x, y]: readonly [number, number]) => ({ x: x * unit, y: y * unit });
    const rs = size * 0.200;
    const rover = p.prop('', cx, rs, rs, cy + rs / 2);
    rover.style.zIndex = '6';
    rover.style.transformOrigin = '50% 50%';
    rover.innerHTML = svg('0 0 100 100', `${[14, 41, 68].map((y) => `<rect x="4" y="${y}" width="18" height="20" rx="5" fill="#3c3c4c" stroke="${L}" stroke-width="3"/><rect x="78" y="${y}" width="18" height="20" rx="5" fill="#3c3c4c" stroke="${L}" stroke-width="3"/>`).join('')}<path d="M22 24 H78 M22 51 H78 M22 78 H78" stroke="#8c94a4" stroke-width="6"/><path d="M26 18 H74 V86 H26 Z" fill="#fff" ${S}/><path d="M31 46 H69 V80 H31 Z" fill="#3c6cac" ${S}/><path d="M44 46 V80 M57 46 V80 M31 63 H69" stroke="#a4c8f0" stroke-width="2"/><path d="M36 10 H64 V32 H36 Z" fill="#e4e8f0" ${S}/><circle cx="44" cy="19" r="5" fill="#34c4e4" stroke="${L}" stroke-width="2.400"/><circle cx="57" cy="19" r="5" fill="#34c4e4" stroke="${L}" stroke-width="2.400"/><circle cx="68" cy="38" r="6" fill="#fcc43c" ${S}/>`);
    const heading = (one: number) => { const [a, z] = [points[Math.max(0, one - 1)]!, points[Math.min(points.length - 1, one + 1)]!]; return (Math.atan2(z[1] - a[1], z[0] - a[0]) * 180) / Math.PI + 90; };
    let was = heading(0);
    const turns = points.map((_, one) => { let next = heading(one); while (next - was > 180) next -= 360; while (next - was < -180) next += 360; was = next; return next; });
    const drive: Key[] = [[starts, { x: -w * 0.650, y: at(points[0]!).y + h * 0.120, r: 80 }, OUT], [drives - 120, { ...at(points[0]!), r: 40 }, SOFT], ...points.map((spot, one): Key => [Math.max(drives, moments[one]!.at), { ...at(spot), r: turns[one]! }, 'linear'])];
    // Then the face: two short stops for the eyes, a turn on the spot for the nose, and out by the whiskers.
    const last = turns.at(-1)!;
    const stops: [number, number][] = [[-14, -8], [14, -8], [0, 4], [52, 6]];
    const straight = Math.round(last / 360) * 360;
    for (const [one, spot] of stops.entries()) drive.push([faces + 250 + one * 380, { ...at(spot), r: straight + (one === 2 ? 180 : one === 3 ? 90 : 90) }, SOFT], [faces + 370 + one * 380, { ...at(spot) }, SOFT]);
    const park = phone ? { x: w * 0.340, y: h * 0.300 } : { x: h * 0.720, y: h * 0.200 };
    drive.push([done, { ...park, r: straight + 60 }, OUT]);
    for (const one of range(7, (index) => index)) drive.push([done + 250 + one * 230, { r: straight + 60 + (one % 2 ? 10 : -10) }, SOFT]);
    track(rover, drive);
    const marks = p.prop(`<svg viewBox="-70 -60 140 120" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${[[-14, -8], [14, -8]].map(([x, y]) => `<ellipse class="mark" cx="${x}" cy="${y}" rx="5" ry="7" fill="#7c3022"/>`).join('')}<path class="mark" d="M-4 2 H4 L0 7 Z M0 7 V10 M0 10 Q-5 15 -9 10 M0 10 Q5 15 9 10" fill="#7c3022" stroke="#7c3022" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path class="mark" d="M20 4 L46 -1 M20 9 L46 11 M-20 4 L-46 -1 M-20 9 L-46 11" fill="none" stroke="#7c3022" stroke-width="2.800" stroke-linecap="round"/></svg>`, cx, size, size * 0.857, cy + size * 0.428);
    marks.style.zIndex = '4';
    for (const [one, mark] of [...marks.querySelectorAll('.mark')].entries()) mark.animate([{ opacity: 0 }, { opacity: 1 }], { delay: faces + 300 + one * 380, duration: 160, fill: 'both' });
    for (const one of range(18, (index) => index)) { const when = drives + one * 290; const spot = points[Math.min(points.length - 1, Math.max(0, moments.findIndex((moment) => moment.at >= when)))]!; const puff = p.prop('<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M6 24 C0 14 10 8 15 12 C18 2 32 6 30 14 C40 16 38 26 30 26 Z" fill="#f0b494"/></svg>', cx + at(spot).x, h * 0.070, h * 0.053, cy + at(spot).y); puff.style.zIndex = '5'; track(puff, [[when, { o: 0, s: 0.400 }], [when + 60, { o: 0.900 }, OUT], [when + 700, { s: 1.500, y: -h * 0.040, o: 0 }]]); }
    p.say('servo', starts + 200, drives + 700, drives + 2200, drives + 3700);
    p.say('rattle', drives, drives + 1500, drives + 3000, drives + 4400);
    p.say('stamp', ...range(4, (one) => faces + 280 + one * 380));
    p.say('beam', done + 200);
    p.voice('meow3', done + 700, 1.300, 0.350);
  }],
  show: { shapes: ['star', 'dot', 'paw'], colors: ['#e0906c', '#c86844', '#34c4e4', '#fcc43c'] },
};
export default day;
