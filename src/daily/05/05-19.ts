/** May Ray Day: a patch of sun moves over the board, and what it touches melts like butter; cats lie in a window's light, and move over, all together, whenever it does. */
import { IN, OUT, SOFT, cover, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const strips = Math.max(3, Math.min(4, Math.round(b.rows / 4)));
    const band = height / strips;
    const [start, end] = [500, 3900];
    const each = (end - start) / strips;
    const big = Math.min(band * 1.5, width * 0.6);
    // The light of a window with four panes, as it falls on a floor.
    const sun = b.prop(svg('0 0 100 100', '<g fill="#fff0a0" fill-opacity="0.620" stroke="#ffd860" stroke-width="1.500" stroke-linejoin="round"><path d="M22 6 L52 6 L46 46 L14 46 Z M57 6 L90 6 L84 46 L51 46 Z M13 52 L45 52 L38 94 L4 94 Z M50 52 L83 52 L76 94 L43 94 Z"/></g>'), 0, 0, big);
    sun.style.zIndex = '7';
    const keys: Key[] = [[start - 400, { x: left - big, y: top + band * 0.5, o: 0 }, SOFT]];
    for (const index of range(strips, (one) => one)) {
      const [from, to] = index % 2 ? [right, left] : [left, right];
      const y = top + (index + 0.5) * band;
      keys.push([start + index * each + each * 0.080, { x: from, y, o: 1 }], [start + (index + 1) * each - each * 0.080, { x: to, y }, SOFT]);
    }
    const lastSide = strips % 2 ? 1 : -1;
    track(sun, [...keys, [end + 500, { x: b.mid.x + lastSide * (b.view.width / 2 + big), o: 0 }]]);
    for (const tile of b.tiles) {
      const index = Math.min(strips - 1, Math.floor((tile.y - top) / band));
      const part = index % 2 ? (right - tile.x) / width : (tile.x - left) / width;
      const at = start + index * each + each * (0.080 + part * 0.840);
      const butter = cover(tile, 'inset:-2%;border-radius:10%;background:linear-gradient(#fff0a0, #ffd860);box-shadow:inset 0 -3px 0 #e0a830');
      track(butter, [[at - 60, { o: 0 }], [at + 160, { o: 1 }]]);
      butter.animate([{ borderRadius: '10%' }, { borderRadius: '45% 45% 30% 30%' }], { delay: at + 100, duration: 500, fill: 'both' });
      // Soft first, then wide, and then it runs.
      const drop = b.random() * 240;
      tile.el.style.transformOrigin = '50% 100%';
      track(tile.el, [[at, { sx: 1, sy: 1 }, SOFT], [at + 330, { sx: 1.180, sy: 0.720 }, SOFT], [at + 560 + drop, { sx: 0.620, sy: 1.500, y: b.size * 0.6 }, IN], [at + 1150 + drop, { sx: 0.420, sy: 1.900, y: b.view.height - tile.y + b.size * 2 }]]);
    }
    b.say('bubble', 900, 1700, 2500, 3300, 4100);
    b.voice('purr', 700, 0.800);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#d8c4b0, #c8ac94)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const floorTall = h * 0.46;
    const span = Math.min(w, h * 1.8);
    const wallFoot = p.floor - floorTall;
    // The window: behind it the sun goes over, and that is what moves the light.
    const winWide = Math.min(w * 0.5, h * 0.48);
    const winTall = Math.min(h * 0.36, winWide * 0.8);
    const pane = p.prop('', mid, winWide, winTall, wallFoot - h * 0.070);
    pane.style.background = 'linear-gradient(#8cccf0, #d8f0f8)';
    pane.style.overflow = 'hidden';
    const disc = document.createElement('div');
    disc.style.cssText = `position:absolute;left:50%;top:0;width:${winTall * 0.32}px;height:${winTall * 0.32}px;margin:${winTall * 0.1}px 0 0 ${-winTall * 0.16}px;border-radius:50%;background:#fff0a0;box-shadow:0 0 ${winTall * 0.2}px #fff0a0`;
    const evening = document.createElement('div');
    evening.style.cssText = 'position:absolute;inset:0;background:linear-gradient(#8a7ac0, #ffb07c)';
    pane.append(evening, disc);
    p.prop(svg('0 0 100 80', '<path d="M2 2 H98 V78 H2 Z M50 2 V78 M2 40 H98" fill="none" stroke="#fff8ec" stroke-width="5"/><path d="M-4 76 H104 V84 H-4 Z" fill="#fff8ec" stroke="#a88c70" stroke-width="1.500"/>'), mid, winWide * 1.040, winWide * 0.832 * (winTall / (winWide * 0.8)), wallFoot - h * 0.060);
    const floor = p.prop('', mid, w, floorTall);
    floor.style.background = 'repeating-linear-gradient(90deg, #00000012 0 2px, transparent 2px 64px), linear-gradient(#b48458, #98683f)';
    p.prop('', mid, w, h * 0.024, wallFoot + h * 0.012).style.background = '#fff8ec';
    // As the sun goes to the left the light goes to the right, five times, a little each time.
    const patch = Math.min(span * 0.52, h * 0.8);
    const stops = range(5, (one) => (one / 4 - 0.5) * (span - patch) * (phone ? 1 : 0.900));
    const moves = range(4, (one) => 1900 + one * 1750);
    const takes = 700;
    const light = p.prop(`<svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true"><g fill="#fff2b0" fill-opacity="0.780"><path d="M18 3 H58 L54 28 H11 Z M63 3 H103 L109 28 H59 Z M10 32 H54 L50 57 H3 Z M59 32 H110 L117 57 H55 Z"/></g></svg>`, mid, patch, floorTall * 0.700, p.floor - floorTall * 0.130);
    const lightKeys: Key[] = [[400, { x: stops[0]!, o: 0 }, SOFT], [1000, { o: 1 }]];
    for (const [index, at] of moves.entries()) lightKeys.push([at, { x: stops[index]! }, SOFT], [at + takes, { x: stops[index + 1]! }]);
    track(light, [...lightKeys, [9000, { o: 1 }, SOFT], [9850, { o: 0.750 }]]);
    track(evening, [[5400, { o: 0 }, SOFT], [9400, { o: 1 }]]);
    track(disc, [[400, { x: winWide * 0.4, y: winTall * 0.200 }, SOFT], ...moves.flatMap((at, index): Key[] => [[at, {}, SOFT], [at + takes, { x: winWide * (0.4 - (index + 1) * 0.200), y: winTall * [0.050, 0, 0.180, 0.420][index]! }]])]);
    // They do not wake up for it. One end first, then the other, like caterpillars, and all of them are in it again.
    const paints = [0, 1, 5, 2, 4];
    const count = phone ? 4 : 5;
    const long = patch * (phone ? 0.400 : 0.360);
    const spots = [[-0.270, 0.62], [0.230, 0.700], [-0.040, 0.420], [-0.290, 0.300], [0.280, 0.360]] as const;
    const order = range(count, (one) => one).sort((one, two) => spots[two]![1] - spots[one]![1]);
    for (const index of order) {
      const [px, py] = spots[index]!;
      const cat = p.prop(curledCat(paints[index]!), mid + px * patch, long, long / 2, p.floor - floorTall * (0.080 + py * 0.700));
      cat.style.transformOrigin = '50% 100%';
      const keys: Key[] = [[300, { x: stops[0]!, sy: 1 }, SOFT]];
      for (const [turn, at] of moves.entries()) {
        const wake = at + takes * 0.700 + index * 55;
        const [from, to] = [stops[turn]!, stops[turn + 1]!];
        const before = keys.at(-1)![0];
        // Breath, while it is warm.
        for (let beat = before + 420; beat < wake - 420; beat += 420) keys.push([beat, { sy: Math.round((beat - before) / 420) % 2 ? 1.050 : 1 }, SOFT]);
        keys.push([wake, { x: from, sy: 1, sx: 1 }, SOFT]);
        for (const step of range(3, (one) => one)) keys.push([wake + step * 190 + 95, { x: from + ((to - from) * (step + 0.5)) / 3, sx: 0.820, sy: 1.180 }, SOFT], [wake + (step + 1) * 190, { x: from + ((to - from) * (step + 1)) / 3, sx: 1, sy: 1 }, SOFT]);
      }
      const last = keys.at(-1)![0];
      for (let beat = 1; last + beat * 430 < 9800; beat += 1) keys.push([last + beat * 430, { sy: beat % 2 ? 1.050 : 1 }, SOFT]);
      track(cat, keys);
    }
    for (const at of moves) p.say('scuttle', at + takes * 0.800);
    p.voice('purr', 900, 0.800, 0.600);
    p.voice('purr', 4500, 0.700, 0.600);
    p.voice('purr', 8000, 0.600, 0.600);
    p.voice('meow1', moves[0]! + 500, 0.900, 0.300);
    const dust = range(10, (one) => one);
    for (const index of dust) {
      const mote = p.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#fff8d0"/></svg>', mid + (((index * 0.618) % 1) - 0.5) * patch * 0.8, 5, 5, p.floor - floorTall * 0.5);
      const at = 800 + index * 300;
      track(mote, [[at, { y: 0, o: 0 }, OUT], [at + 900, { o: 0.900, y: -h * 0.080 }, SOFT], [at + 3500, { y: -h * 0.24, x: h * 0.080, o: 0 }]]);
    }
  }],
  show: { shapes: ['spark', 'dot'], colors: ['#fff0a0', '#ffd860', '#ffb07c'] },
};
export default day;
