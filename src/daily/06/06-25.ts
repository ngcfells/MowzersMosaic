/** Day of the Seafarer: a crane lifts the tiles as containers and stacks them on a ship that sinks lower and sails; a lighthouse, a buoy and a ship blink to each other through the fog, and the fog lifts. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [acrossCount, downCount] = [3, 4];
    const colors = ['#e05c44', '#3c8cc8', '#f0b03c', '#4ca474', '#8c64b0', '#e08c54'];
    const count = acrossCount * downCount;
    const [paints, first, each, sails] = [150, 700, 300, 4550];
    // The ship lies along the quay, which is the foot of the page.
    const hullWide = Math.min(width * 1.120, b.view.width * 0.960);
    const hullTall = Math.min(height * 0.200, hullWide * 0.260);
    const boxWide = (hullWide * 0.620) / 4;
    const boxTall = boxWide * 0.480;
    const water = Math.min(b.view.height, top + height) - hullTall * 0.200;
    const high = hullTall * 0.300;
    const low = (loaded: number) => -high + (loaded / count) * high;
    const leaves = b.view.width / 2 + hullWide;
    const deck = water - hullTall * 0.420;
    const target = (slot: number) => ({ x: b.mid.x + hullWide * 0.120 + ((slot % 4) - 1.500) * boxWide * 1.030, y: deck - boxTall * (0.500 + Math.floor(slot / 4) * 1.020) });
    const place = (block: number) => ({ x: left + ((block % acrossCount) + 0.500) * (width / acrossCount), y: top + (Math.floor(block / acrossCount) + 0.500) * (height / downCount) });
    const [cellWide, cellTall] = [width / acrossCount, height / downCount];
    // Ship and boxes share one motion from the moment a box is on board.
    const aboard = (from: number, loaded: number): Key[] => [...range(count - loaded, (one): Key[] => [[Math.max(from, first + (loaded + one) * each + 250), { y: low(loaded + one) }, SOFT], [Math.max(from + 1, first + (loaded + one) * each + 330), { y: low(loaded + one + 1) }]]).flat()];
    for (const tile of b.tiles) {
      const col = Math.min(acrossCount - 1, Math.floor((tile.x - left) / cellWide));
      const row = Math.min(downCount - 1, Math.floor((tile.y - top) / cellTall));
      const block = row * acrossCount + col;
      const color = colors[(block * 5 + row) % colors.length]!;
      const steel = cover(tile, `inset:-1px;background:repeating-linear-gradient(90deg, #00000026 0 ${(b.size * 0.120).toFixed(1)}px, transparent ${(b.size * 0.120).toFixed(1)}px ${(b.size * 0.330).toFixed(1)}px), ${color}`);
      const hue = paints + block * 30 + b.random() * 150;
      track(steel, [[hue, { o: 0 }], [hue + 220, { o: 1 }]]);
      const at = first + block * each;
      const from = place(block);
      const to = target(block);
      const [sx, sy] = [boxWide / cellWide, boxTall / cellTall];
      const [x, y] = [to.x + (tile.x - from.x) * sx - tile.x, to.y + (tile.y - from.y) * sy - tile.y];
      const keys: Key[] = [[at, { x: 0, y: 0, sx: 1, sy: 1 }, SOFT], [at + 90, { x: (tile.x - from.x) * (sx * 1.300 - 1), y: (tile.y - from.y) * (sy * 1.300 - 1) - b.size * 0.300, sx: sx * 1.300, sy: sy * 1.300 }, SOFT], [at + 250, { x, y: y + low(block), sx, sy }]];
      for (const [when, pose, easing] of aboard(at + 251, block)) keys.push([when, { y: y + (pose.y ?? 0) }, easing]);
      keys.push([sails, { x, y }, IN], [5560, { x: x + leaves }]);
      track(tile.el, keys);
    }
    const ship = b.prop(svg('0 0 240 70', '<path d="M196 20 H226 V46 H196 Z M202 6 H220 V20 H202 Z" fill="#fff" stroke="#24304c" stroke-width="2.600"/><path d="M200 26 h22 M206 12 h10" stroke="#5cacd8" stroke-width="5"/><path d="M224 8 h8 v12 h-8 Z" fill="#e05c44" stroke="#24304c" stroke-width="2.200"/><path d="M4 28 H240 L228 66 H24 Z" fill="#34486c" stroke="#141c30" stroke-width="3" stroke-linejoin="round"/><path d="M14 50 H233 L228 66 H24 Z" fill="#c8443c"/><path d="M18 36 H60" stroke="#fff" stroke-width="3" stroke-linecap="round"/>').replace('<svg ', '<svg style="transform:scaleX(-1)" '), b.mid.x, water - hullTall * 0.300, hullWide, hullTall);
    ship.style.zIndex = '2';
    track(ship, [[150, { x: -leaves, y: low(0) }, OUT], [first - 60, { x: 0 }], ...aboard(first, 0), [sails, { x: 0 }, IN], [5560, { x: leaves }]]);
    const sea = b.prop('<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 V8 C20 0 40 14 60 8 C80 2 100 14 120 8 C140 2 160 14 180 8 C200 2 220 14 240 8 C260 2 280 14 300 8 C320 2 340 14 360 8 C380 2 390 10 400 8 V40 Z" fill="#3c8cb8" stroke="#c4ecfc" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>', b.mid.x, water + hullTall * 0.340, Math.max(b.view.width, width) * 1.200, hullTall * 0.900);
    sea.style.zIndex = '6';
    track(sea, [[50, { y: hullTall * 2 }, OUT], [450, { y: 0, x: 0 }, SOFT], ...range(6, (one): Key => [1000 + one * 700, { x: one % 2 ? 12 : -12 }, SOFT]), [5100, {}, IN], [5580, { y: hullTall * 2 }]]);
    // The hook: down, up, across, down; three hundred and thirty tons before breakfast.
    const hookTall = b.view.height;
    const hook = b.prop(`<div style="position:absolute;left:50%;top:0;bottom:26px;width:3px;margin-left:-1.500px;background:#3c4458"></div><svg viewBox="0 0 60 30" aria-hidden="true" style="position:absolute;left:0;bottom:0;width:100%;height:30px"><path d="M30 0 L8 18 M30 0 L52 18" stroke="#3c4458" stroke-width="3"/><path d="M2 18 H58 V26 H2 Z" fill="#f0b03c" stroke="#4c3404" stroke-width="2.600"/></svg>`, 0, -hookTall / 2, 60, hookTall);
    hook.style.zIndex = '7';
    track(hook, [[first - 400, { x: b.mid.x, y: -40 }, SOFT], ...range(count, (block): Key[] => { const at = first + block * each; const from = place(block); const to = target(block); const rise = boxTall * 0.650; return [[at, { x: from.x, y: from.y - cellTall * 0.450 }, SOFT], [at + 90, { x: from.x, y: from.y - rise * 1.300 - b.size * 0.300 }, SOFT], [at + 250, { x: to.x, y: to.y - rise + low(block) }, OUT]]; }).flat(), [first + count * each + 200, { x: b.mid.x, y: -60 }]]);
    b.say('servo', first, first + 900, first + 1800, first + 2700);
    b.say('clank', ...range(count, (one) => first + one * each + 250));
    b.say('horn', sails - 50);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8cc4e8, #fce4c0 62%)');
    const [lifts, seen] = [6300, 7600];
    const span = Math.min(w, h * 1.800);
    const line = p.floor - h * 0.300;
    p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff0b0"/></svg>', mid + span * 0.080, h * 0.190, h * 0.190, line - h * 0.040);
    p.prop('', mid, w, p.floor - line).style.background = 'linear-gradient(#4ca0c0, #2c7098)';
    // A harbor was here all the time, with a light in each window and a band on the pier.
    const townX = mid - span * (phone ? 0.180 : 0.220);
    p.prop(svg('0 0 200 80', `${range(6, (one) => `<path d="M${4 + one * 32} 78 V${34 - (one % 3) * 7} L${19 + one * 32} ${18 - (one % 3) * 7} L${34 + one * 32} ${34 - (one % 3) * 7} V78 Z" fill="${['#e8a08c', '#f0d08c', '#a8c8d8', '#c8dca8', '#f0c0c8', '#d8c0e0'][one]!}" stroke="#4c3c4c" stroke-width="2.400" stroke-linejoin="round"/><path d="M${14 + one * 32} 46 h9 v12 h-9 Z" fill="#fff4b0" stroke="#4c3c4c" stroke-width="1.800"/>`).join('')}`), townX + span * 0.100, h * 0.520, h * 0.208, line + h * 0.010);
    const rock = p.prop('<svg viewBox="0 0 160 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50 C4 20 30 24 44 10 C70 2 104 6 118 20 C140 22 156 34 160 50 Z" fill="#7c7880" stroke="#34303c" stroke-width="3" stroke-linejoin="round"/></svg>', mid - span * 0.340, h * 0.360, h * 0.130, line + h * 0.080);
    rock.style.zIndex = '2';
    const lamp = p.prop(svg('0 0 70 160', '<path d="M22 50 H48 L56 156 H14 Z" fill="#fff" stroke="#34303c" stroke-width="3" stroke-linejoin="round"/><path d="M20 72 H50 L52 96 H18 Z M17 118 H53.500 L55 140 H15 Z" fill="#e04c4c"/><path d="M14 44 H56 V52 H14 Z" fill="#34303c"/><path d="M22 22 H48 V44 H22 Z" fill="#6c7484" stroke="#34303c" stroke-width="2.600"/><path class="glow" d="M22 22 H48 V44 H22 Z" fill="#fff08c"/><path d="M16 22 L35 4 L54 22 Z" fill="#e04c4c" stroke="#34303c" stroke-width="2.800" stroke-linejoin="round"/>'), mid - span * 0.340, h * 0.230, h * 0.526, line - h * 0.010);
    lamp.style.zIndex = '2';
    const buoyX = mid + span * (phone ? 0.040 : 0.020);
    const buoy = p.prop(svg('0 0 60 90', '<path d="M22 60 L26 24 H34 L38 60 Z" fill="none" stroke="#7c1c14" stroke-width="4" stroke-linejoin="round"/><path d="M8 60 H52 L46 82 H14 Z" fill="#e04c4c" stroke="#5c140c" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="16" r="9" fill="#6c7484" stroke="#34303c" stroke-width="2.600"/><circle class="glow" cx="30" cy="16" r="9" fill="#8cf0a4"/>'), buoyX, h * 0.120, h * 0.180, line + h * 0.170);
    buoy.style.zIndex = '4';
    const shipX = mid + span * (phone ? 0.310 : 0.320);
    const ship = p.prop(svg('0 0 200 130', '<path d="M62 18 H92 V54 H62 Z" fill="#e04c4c" stroke="#24304c" stroke-width="3"/><path d="M62 26 H92" stroke="#fff" stroke-width="6"/><path d="M40 52 H150 V84 H40 Z" fill="#fff" stroke="#24304c" stroke-width="3"/><path d="M4 82 H190 C186 106 172 124 160 126 H36 C20 118 8 100 4 82 Z" fill="#34486c" stroke="#141c30" stroke-width="3" stroke-linejoin="round"/><g fill="#8cd0f0" stroke="#24304c" stroke-width="2"><circle cx="56" cy="68" r="6"/><circle cx="78" cy="68" r="6"/><circle cx="100" cy="68" r="6"/><circle cx="122" cy="68" r="6"/></g><path d="M24 82 V38" stroke="#24304c" stroke-width="4"/><circle cx="24" cy="34" r="9" fill="#6c7484" stroke="#24304c" stroke-width="2.600"/><circle class="glow" cx="24" cy="34" r="9" fill="#ffb04c"/>'), shipX, h * 0.480, h * 0.312, line + h * 0.110);
    ship.style.zIndex = '3';
    for (const [index, thing] of [buoy, ship].entries()) track(thing, range(9, (one): Key => [one * 1150 + index * 300, { r: one % 2 ? 4 - index * 2.500 : -4 + index * 2.500, y: one % 2 ? 0 : -h * 0.012 }, SOFT]));
    // The crew, once there is somebody to wave to; and those on the pier who have been waiting.
    const waver = (paint: number, side: 1 | -1) => { const coat = catCoat(paint); const paw: readonly [number, number] = [25 + side * 19, 10]; return catSitSvg(paint, 'happy', 'up', { front: side > 0 ? 'left' : 'right' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(side), paw)}${catGrip(coat, sitShoulder(side), paw)}</svg>`).replace('<svg ', '<svg overflow="visible" '); };
    const pier = p.prop('<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M20 10 V40 M70 10 V40 M120 10 V40 M170 10 V40" stroke="#5c3c20" stroke-width="8" vector-effect="non-scaling-stroke"/><path d="M0 2 H200 V14 H0 Z" fill="#b8844c" stroke="#5c3c20" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg>', mid - span * 0.260, span * 0.480, h * 0.110, p.floor);
    pier.style.zIndex = '5';
    const folk = phone ? [[-0.360, 0, 0.190], [-0.160, 5, 0.170]] : [[-0.420, 0, 0.220], [-0.300, 1, 0.200], [-0.180, 5, 0.220], [-0.080, 3, 0.150]];
    for (const [index, [x, paint, size]] of (folk as [number, number, number][]).entries()) {
      const one = p.prop(waver(paint, index % 2 ? -1 : 1), mid + x * span, h * size * 0.780, h * size, p.floor - h * 0.095);
      one.style.zIndex = '5';
      track(one, range(8, (step): Key => [seen - 200 + step * 330 + index * 60, { r: step % 2 ? 6 : -6, y: step % 2 ? 0 : -h * 0.020 }, SOFT]));
    }
    const mate = p.prop(waver(6, -1), shipX + h * 0.060, h * 0.130, h * 0.167, line - h * 0.075);
    mate.style.zIndex = '2';
    track(mate, range(9, (step): Key => [seen - 100 + step * 290, { r: step % 2 ? 7 : -5, y: step % 2 ? 0 : -h * 0.015 }, SOFT]));
    // Fog, in banks. Only what shines comes through it.
    const veil = p.sky('linear-gradient(#a4acb8, #c0c8d0)');
    veil.style.zIndex = '6';
    track(veil, [[0, { o: 0.930 }], [lifts, { o: 0.930 }, SOFT], [lifts + 1500, { o: 0 }]]);
    for (const one of range(6, (each) => each)) {
      const bank = p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M10 50 C-6 40 14 24 34 30 C44 8 84 8 94 24 C114 6 150 12 156 28 C180 20 204 38 190 50 Z" fill="#e4e8ec"/></svg>', mid + (one % 2 ? 1 : -1) * w * 0.220, w * 0.900, h * 0.260, p.floor - h * (one * 0.150 - 0.040));
      bank.style.zIndex = one % 2 ? '7' : '6';
      const way = one % 2 ? 1 : -1;
      track(bank, [[0, { x: -way * w * 0.080, o: 0.550 }, SOFT], [3200, { x: way * w * 0.080 }, SOFT], [lifts, { x: -way * w * 0.020 }, IN], [lifts + 1500 + one * 60, { x: way * w * 1.300, o: 0.300 }]]);
    }
    // First one asks. Then the next. Then they answer as they were asked: long, short, short.
    const halo = (color: string) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${color}" opacity="0.300"/><circle cx="50" cy="50" r="30" fill="${color}" opacity="0.500"/><circle cx="50" cy="50" r="13" fill="#fffce8"/></svg>`;
    const lights = [
      [mid - span * 0.340, line - h * 0.426, 0.400, '#ffe85c', lamp, [700, 3400, 5000]],
      [buoyX, line + h * 0.022, 0.240, '#6cf08c', buoy, [1600, 3900, 5250]],
      [shipX - h * 0.182, line - h * 0.120, 0.300, '#ff9c3c', ship, [2500, 4400, 5500]],
    ] as const;
    for (const [index, [x, y, size, color, thing, times]] of lights.entries()) {
      const glow = p.prop(halo(color), x, h * size, h * size, y + (h * size) / 2);
      glow.style.zIndex = '8';
      glow.style.transformOrigin = '50% 50%';
      const flashes = times.flatMap((at, round) => (round === 2 ? [[at, 200]] : [[at, 340], [at + 480, 130], [at + 700, 130]])).concat(range(3, (one) => [seen + index * 160 + one * 620, 260]));
      const keys: Key[] = [[0, { s: 0.200, o: 0 }]];
      for (const [at, long] of flashes) keys.push([at!, { o: 0, s: 0.300 }, OUT], [at! + 60, { o: 1, s: 1 }], [at! + long!, { o: 1 }], [at! + long! + 80, { o: 0, s: 0.500 }]);
      track(glow, keys);
      const bulb = thing.querySelector('.glow')!;
      bulb.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 10, fill: 'both' });
      for (const [at, long] of flashes) bulb.animate([{ opacity: 1 }, { opacity: 1 }], { delay: at!, duration: long! + 40 });
      for (const at of times.slice(0, 2)) p.say((['beam', 'coin', 'hum'] as const)[index]!, at);
    }
    p.say('horn', 5500, seen + 300);
    p.say('gust', lifts + 200);
    p.say('trumpet', seen + 700);
    p.voice('meow2', seen + 200);
    p.voice('meow4', seen + 1100);
  }],
  show: { shapes: ['star', 'drop', 'fish'], colors: ['#ffe85c', '#4ca0c0', '#e04c4c', '#fff'] },
};
export default day;
