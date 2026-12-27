/** Camera Day: a flash, and the board is a photo; it is shaken, and it develops into an empty one; a camera on ten seconds, a cat that runs to be in it, nine blurs and one tail. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5400, (b) => {
    const { width, height } = b.box;
    const [shot, shakes, clears, falls] = [650, 1400, 2600, 4500];
    // Whatever the photo does, the board does with it: one turn about one middle.
    const moves: readonly (readonly [number, number, number, number, string])[] = [
      [shot, 0, 0, 0, SOFT], [shot + 350, 0, 0, -4, SOFT],
      ...range(8, (one) => [shakes + one * 150, (one % 2 ? 1 : -1) * width * 0.060, (one % 2 ? -1 : 1) * height * 0.015, one % 2 ? 8 : -9, SOFT] as const),
      [shakes + 1250, 0, 0, -3, SOFT],
      ...range(6, (one) => [3000 + one * 150, (one % 2 ? 1 : -1) * width * 0.050, 0, one % 2 ? 7 : -8, SOFT] as const),
      [4000, 0, 0, 3, SOFT], [falls, 0, 0, 3, IN], [5300, width * 0.200, b.view.height * 1.100, 24, IN],
    ];
    const small = 0.860;
    const [wide, tall] = [width * small, height * small];
    const rim = Math.min(width, height) * 0.050;
    const foot = rim * 2.600;
    // It comes with a white rim, wider below, where one can write what it was.
    const paper = b.prop(`<div style="position:absolute;inset:0;background:#fffefa;border:2px solid #b0a898;border-radius:4px;box-shadow:0 6px 18px #0000004d;box-sizing:border-box"></div><svg viewBox="0 0 100 20" aria-hidden="true" style="position:absolute;left:12%;bottom:${(rim * 0.500).toFixed(1)}px;width:76%;height:${(rim * 1.600).toFixed(1)}px"><path class="ink" pathLength="100" d="M34 13 C38 5 44 5 46 9 C48 5 54 5 58 13 C52 19 40 19 34 13 M30 7 v0.500 M39 2 v0.500 M53 2 v0.500 M62 7 v0.500" fill="none" stroke="#5c6c9c" stroke-width="2.200" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`, b.mid.x, b.mid.y + (foot - rim) / 2, wide + rim * 2, tall + rim + foot, true);
    paper.style.transformOrigin = `50% ${(((tall / 2 + rim) / (tall + rim + foot)) * 100).toFixed(1)}%`;
    const inside = b.prop('<div style="position:absolute;inset:0;background:linear-gradient(160deg, #e4e8e4, #c8d0cc)"></div>', b.mid.x, b.mid.y, wide, tall, true);
    const whole = (thing: HTMLElement) => track(thing, [[shot - 1, { o: 0, x: 0, y: 0, r: 0 }], [shot, { o: 1 }], ...moves.slice(1).map(([at, x, y, r, ease]): Key => [at, { x, y, r }, ease])]);
    whole(paper);
    whole(inside);
    paper.querySelector('.ink')!.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { delay: 4000, duration: 450, fill: 'both' });
    for (const tile of b.tiles) {
      const keys = moves.map(([at, x, y, r, ease], index): Key => {
        const turn = (r * Math.PI) / 180;
        const s = index ? small : 1;
        return [at, { x: x + (tile.dx * Math.cos(turn) - tile.dy * Math.sin(turn)) * s - tile.dx, y: y + (tile.dx * Math.sin(turn) + tile.dy * Math.cos(turn)) * s - tile.dy, r, s }, ease];
      });
      track(tile.el, keys);
      // Others come out of the bath with more and more on them. This one with less.
      const at = clears + b.random() * 1000;
      tile.el.animate([{ opacity: 1, filter: 'sepia(0)' }, { opacity: 0.600, filter: 'sepia(1)', offset: 0.500 }, { opacity: 0, filter: 'sepia(1)' }], { delay: at, duration: 700, fill: 'forwards' });
    }
    const flash = b.prop('<div style="position:absolute;inset:0;background:#fff"></div>', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height);
    flash.style.zIndex = '9';
    track(flash, [[shot - 90, { o: 0 }], [shot, { o: 1 }, OUT], [shot + 420, { o: 0 }]]);
    b.say('tok', 100, 350);
    b.say('shutter', shot - 40);
    b.say('swish', shakes, shakes + 300, shakes + 600, shakes + 900, 3000, 3300, 3600);
    b.say('squeak', 4050);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#c8dce0, #e8e4d4)');
    const span = Math.min(w, h * 1.700);
    p.prop('', mid, w, h * 0.180).style.background = 'repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 60px), #b88c64';
    // The place to sit: a cloth, a stool, a palm. Everything is ready.
    const setX = mid + span * (phone ? 0.240 : 0.270);
    p.prop(svg('0 0 120 140', '<path d="M4 4 H116" stroke="#4c3c30" stroke-width="6" stroke-linecap="round"/><path d="M8 6 H112 V110 C112 126 118 134 118 138 H2 C2 134 8 126 8 110 Z" fill="#6c94b8" stroke="#2c4460" stroke-width="3" stroke-linejoin="round"/><path d="M30 8 C34 50 26 90 30 134 M62 8 C58 50 66 90 60 134 M92 8 C96 50 88 90 92 134" fill="none" stroke="#4c7498" stroke-width="3"/>'), setX, h * 0.360, h * 0.420, p.floor - h * 0.060);
    p.prop(svg('0 0 60 50', '<path d="M12 14 L6 48 M48 14 L54 48 M10 32 H50" stroke="#4c2c14" stroke-width="5" stroke-linecap="round"/><ellipse cx="30" cy="11" rx="27" ry="8" fill="#c84c54" stroke="#4c1420" stroke-width="2.600"/>'), setX, h * 0.150, h * 0.125, p.floor - h * 0.070);
    const camX = mid - span * (phone ? 0.330 : 0.330);
    const camera = p.prop(svg('0 0 80 130', '<path d="M40 56 L14 126 M40 56 L66 126 M40 56 V122" stroke="#4c3c30" stroke-width="5" stroke-linecap="round"/><path d="M12 18 H26 L30 8 H48 L52 18 H62 V54 H12 Z" fill="#3c3c48" stroke="#14141c" stroke-width="3" stroke-linejoin="round"/><path d="M60 24 H74 V48 H60 Z" fill="#8c94a8" stroke="#14141c" stroke-width="3"/><path d="M74 26 C78 32 78 40 74 46" fill="#a8d8f0" stroke="#14141c" stroke-width="2.600"/><circle class="light" cx="20" cy="26" r="4" fill="#ff4c4c"/>'), camX, h * 0.230, h * 0.374, p.floor - h * 0.050);
    camera.querySelector('.light')!.animate([{ opacity: 1 }, { opacity: 0.100 }, { opacity: 1 }], { duration: 300, iterations: 26 });
    const flash = p.sky('#fff');
    flash.style.zIndex = '7';
    // Ten numbers. They seemed plenty.
    const [begins, first, step] = [500, 2700, 560];
    const count = 10;
    for (const one of range(10, (each) => each)) {
      const digit = p.prop(`<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M8 2 H52 C58 2 58 8 58 12 V26 C58 32 56 34 50 34 H30 L20 43 L20 34 H10 C4 34 2 32 2 26 V10 C2 4 4 2 8 2 Z" fill="#fff" stroke="#24243c" stroke-width="3" stroke-linejoin="round"/><text x="30" y="27" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="24" fill="#24243c">${10 - one}</text></svg>`, camX + h * 0.070, h * 0.170, h * 0.125, p.floor - h * 0.430);
      const at = begins + one * 210;
      track(digit, [[at, { o: 0, s: 0.700 }], [at + 1, { o: 1 }, OUT], [at + 90, { s: 1.080 }, SOFT], [at + 209, { s: 1 }], [at + 210, { o: 0 }]]);
      if (one % 2 === 0) p.say('tok', at);
    }
    const shots = range(count, (one) => first + one * step);
    const strobe: Key[] = [[0, { o: 0 }]];
    for (const at of shots) strobe.push([at - 40, { o: 0 }], [at, { o: 0.900 }, OUT], [at + 190, { o: 0 }]);
    track(flash, strobe);
    // There, not yet there, back to press it again, not yet there.
    const cat = h * 0.250;
    const runner = p.prop(sideSvg(0), mid, cat, cat * 0.600, p.floor - h * 0.060);
    runner.style.zIndex = '3';
    const at = (x: number) => x - mid;
    const run: Key[] = [[0, { x: at(camX + h * 0.150), sx: 1, y: 0 }], [begins + 500, { x: at(camX + h * 0.150), sx: 1 }, IN]];
    const hop = (from: number, to: number, start: number, end: number, steps: number) => { for (const one of range(steps, (each) => each + 1)) run.push([start + ((end - start) * one) / steps, { x: from + ((to - from) * one) / steps, y: one % 2 && one < steps ? -h * 0.040 : 0, r: one % 2 ? -7 : 5 }]); };
    const [home, seat] = [at(camX + h * 0.150), at(setX)];
    const reaches = home + (seat - home) * 0.620;
    hop(home, reaches, begins + 700, first, 8);
    for (const [index, shot] of shots.entries()) {
      if (index === count - 1) break;
      const next = shots[index + 1]!;
      run.push([shot + 30, { sx: -1, r: 0, y: 0 }]);
      hop(reaches, home, shot + 40, shot + 250, 2);
      run.push([shot + 260, { sx: 1 }]);
      hop(home, index === count - 2 ? seat + h * 0.300 : reaches + (seat - reaches) * ((index + 1) / 14), shot + 270, next, 3);
    }
    // The last time it ran so well that it was past it.
    const end = shots.at(-1)!;
    run.push([end + 60, { r: 0, y: 0 }], [end + 300, { x: Math.max(seat + h * 0.300, w - mid + cat * 0.700) }]);
    track(runner, run);
    // What came of it, each on a peg.
    const cols = 5;
    const wide = Math.min((span * 0.940) / cols, h * 0.240);
    const tall = wide * 0.860;
    const fur = '#f0943c';
    // The cat itself, as fast as it was: only sideways, and never twice at the same place.
    const smear = (index: number) => {
      const [x, y, wide, turn, far] = ([[2, 26, 44, 0, 4], [30, 22, 50, -14, 6], [-16, 24, 56, 6, 5], [14, 12, 52, 12, 7], [44, 26, 60, 0, 4], [6, 30, 40, -20, 6], [24, -2, 90, 0, 6], [-6, 16, 64, 10, 8], [38, 20, 48, -8, 5]] as const)[index % 9]!;
      const cat = sideSvg(0).replace('<svg ', `<svg x="${x}" y="${y}" width="${wide}" height="${wide * 0.600}" overflow="visible" `);
      return `<filter id="blur-${index}" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="${far} 0.500"/></filter><clipPath id="film-${index}"><path d="M8 8 H82 V60 H8 Z"/></clipPath><g clip-path="url(#film-${index})"><g filter="url(#blur-${index})" transform="rotate(${turn} 45 34)">${cat}</g><g opacity="0.450" transform="translate(${far * 0.700} 0) rotate(${turn} 45 34)">${cat}</g></g>`;
    };
    for (const [index, shot] of shots.entries()) {
      const last = index === count - 1;
      const row = Math.floor(index / cols);
      const x = mid + ((index % cols) - (cols - 1) / 2) * (span * 0.940) / cols;
      const foot = p.floor - h * (phone ? 0.700 : 0.620) + row * tall * 1.120 - (phone ? 0 : h * 0.020);
      const photo = svg('0 0 90 77', `<path d="M2 2 H88 V75 H2 Z" fill="#fffefa" stroke="#8c8478" stroke-width="2"/><path d="M8 8 H82 V60 H8 Z" fill="#6c94b8"/><path d="M8 50 H82 V60 H8 Z" fill="#b88c64"/><path d="M42 44 h18 l3 14 M42 44 l-3 14" fill="none" stroke="#4c2c14" stroke-width="3"/><ellipse cx="51" cy="42" rx="12" ry="4" fill="#c84c54"/>${last ? `<path d="M82 52 C70 54 66 44 70 36 C74 28 66 22 60 24" fill="none" stroke="#7a3c08" stroke-width="8.500" stroke-linecap="round"/><path d="M82 52 C70 54 66 44 70 36 C74 28 66 22 60 24" fill="none" stroke="${fur}" stroke-width="5.500" stroke-linecap="round"/>` : smear(index)}`);
      const card = p.prop(photo, x, wide * 0.940, tall * 0.940, foot);
      card.style.zIndex = last ? '8' : '4';
      card.style.transformOrigin = '50% 0';
      const from = { x: camX - x, y: p.floor - h * 0.260 - foot };
      track(card, [[shot + 60, { ...from, s: 0.150, o: 0 }], [shot + 70, { o: 1 }, OUT], [shot + 420, { x: 0, y: 0, s: 1, r: index % 2 ? 9 : -9 }, SOFT], [shot + 640, { r: index % 2 ? -5 : 5 }, SOFT], [shot + 850, { r: index % 2 ? 2 : -2 }], ...(last ? [[8900, {}, SOFT] as Key, [9400, { x: mid - x, y: p.floor - h * 0.180 - foot, s: Math.min(3.200, (span * 0.700) / wide), r: 0 }, SOFT] as Key, [9950, { r: 2 }] as Key] : [])]);
      p.say('shutter', shot);
    }
    for (const row of [0, 1]) {
      const rope = p.prop('<svg viewBox="0 0 400 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 C100 8 300 8 400 2" fill="none" stroke="#6c5c4c" stroke-width="2.400" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.020, p.floor - h * (phone ? 0.700 : 0.620) + row * tall * 1.120 - tall * 0.940 + h * 0.012 - (phone ? 0 : h * 0.020));
      rope.style.zIndex = '3';
    }
    p.say('scuttle', begins + 800, begins + 1400);
    p.voice('meow3', first + step * 4 + 200, 1.200);
    p.voice('meow1', end + 500);
    p.say('trumpet', 9000);
  }],
  show: { shapes: ['paper', 'spark', 'paw'], colors: ['#f0943c', '#6c94b8', '#fffefa', '#c84c54'] },
};
export default day;
