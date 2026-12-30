/** World Environment Day: litter pickers lift the tiles into the right bins, this one, that one, no, that one; a gray river runs clear from its spring downward, and fish come up it behind the clear water. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const BINS = [['#4c9c50', '<path d="M25 40 C14 34 14 20 30 14 C34 26 34 36 25 40 Z M25 40 C27 32 29 26 30 14" fill="#e4f8d4" stroke="#fff" stroke-width="2"/>'], ['#3c80c8', '<path d="M14 16 H32 V38 H14 Z M18 22 H28 M18 27 H28 M18 32 H25" fill="none" stroke="#fff" stroke-width="2.600"/>'], ['#e8b030', '<path d="M19 12 H27 V18 C31 22 31 24 31 27 V40 H15 V27 C15 24 15 22 19 18 Z" fill="none" stroke="#fff" stroke-width="2.600" stroke-linejoin="round"/>']] as const;
const FISH = ['#ff8c4c', '#ffcc3c', '#e85c7c', '#8c6cd8', '#3cb0a0'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height, bottom } = b.box;
    const binWide = Math.min(width * 0.260, height * 0.220);
    const binTall = binWide * 1.200;
    const foot = Math.min(bottom + binTall * 0.200, b.view.height - 6);
    const binX = (one: number) => left + width * (0.180 + one * 0.320);
    for (const [index, [color, sign]] of BINS.entries()) {
      const bin = b.prop(svg('0 0 50 60', `<path d="M4 14 H46 L42 58 H8 Z" fill="${color}" stroke="#24343c" stroke-width="2.200" stroke-linejoin="round"/><path d="M12 20 L14 54 M38 20 L36 54" stroke="#00000024" stroke-width="2.400" stroke-linecap="round"/><g transform="translate(5 13) scale(0.850)">${sign}</g>`), binX(index), foot - binTall / 2, binWide, binTall);
      bin.style.zIndex = '6';
      const lid = b.prop(svg('0 0 50 14', `<path d="M2 12 C4 4 14 2 25 2 C36 2 46 4 48 12 Z" fill="${color}" stroke="#24343c" stroke-width="2.200" stroke-linejoin="round"/>`), binX(index), foot - binTall * 0.830, binWide * 1.080, binWide * 0.300);
      lid.style.zIndex = '6';
      lid.style.transformOrigin = '4% 90%';
      const comes: Key[] = [[150 + index * 90, { y: b.view.height * 0.500 }, OUT], [520 + index * 90, { y: 0 }]];
      const goes: Key[] = [[4850, { y: 0 }, IN], [5450, { y: b.view.height * 0.600 }]];
      track(bin, [...comes, ...goes]);
      track(lid, [...comes, [700, { r: 0 }, OUT], [850, { r: -96 }], [4500, { r: -96 }, IN], [4700, { r: 0 }], ...goes]);
    }
    // Three pickers, and each goes back three times. What it holds is a square of the board, crushed to a ball.
    const parts = 3;
    const trips: { x: number; y: number; at: number; bins: readonly number[] }[][] = [[], [], []];
    const each = 1220;
    for (const row of range(parts, (one) => one)) for (const col of range(parts, (one) => one)) trips[col]!.push({ x: left + ((col + 0.500) / parts) * width, y: top + ((row + 0.500) / parts) * height, at: 720 + row * each + col * 130, bins: [[0, 1, 0], [2, 1], [1, 2, 1], [1, 0, 2], [0], [2, 0, 2], [0, 1, 2], [1], [2, 1, 0]][row * 3 + col]! });
    const rod = b.view.height * 0.900;
    const wide = Math.min(width * 0.140, 56);
    const drop = foot - binTall - wide * 0.500;
    for (const [index, list] of trips.entries()) {
      const picker = b.prop(`<div style="position:absolute;left:41%;top:0;width:18%;height:${(rod - wide).toFixed(0)}px;background:linear-gradient(90deg, #a8b0bc, #f0f4f8 40%, #8c94a4);border:1.500px solid #3c4450;box-sizing:border-box"></div><div style="position:absolute;left:0;bottom:0;width:100%;height:${wide * 1.250}px">${svg('0 0 40 50', '<g class="jaw one" style="transform-origin:18px 8px"><path d="M18 6 C4 14 4 30 14 46" fill="none" stroke="#3c4450" stroke-width="7" stroke-linecap="round"/><path d="M18 6 C4 14 4 30 14 46" fill="none" stroke="#f08030" stroke-width="4" stroke-linecap="round"/></g><g class="jaw two" style="transform-origin:22px 8px"><path d="M22 6 C36 14 36 30 26 46" fill="none" stroke="#3c4450" stroke-width="7" stroke-linecap="round"/><path d="M22 6 C36 14 36 30 26 46" fill="none" stroke="#f08030" stroke-width="4" stroke-linecap="round"/></g><path d="M12 0 H28 V10 H12 Z" fill="#3c4450"/>')}</div>`, 0, -rod / 2, wide, rod);
      picker.style.zIndex = '5';
      const keys: Key[] = [[list[0]!.at - 420, { x: list[0]!.x, y: 0 }, OUT]];
      const jaws: [number, number][] = [[0, 24]];
      for (const { x, y, at, bins } of list) {
        const grab = y + wide * 0.300;
        const step = (each - 560) / bins.length;
        keys.push([at, { x, y: grab, r: 0 }], [at + 110, {}, SOFT]);
        jaws.push([at, 24], [at + 100, 0]);
        // Over the first bin, and a doubt; over the next; and so to the one it was.
        for (const [turn, bin] of bins.entries()) keys.push([at + 110 + (turn + 0.600) * step, { x: binX(bin), y: drop - wide * 0.250, r: turn % 2 ? 4 : -4 }, SOFT], [at + 110 + (turn + 1) * step, { r: 0 }, SOFT]);
        const lets = at + 110 + bins.length * step + 60;
        keys.push([lets, { y: drop }, SOFT], [lets + 60, {}, SOFT]);
        jaws.push([lets, 0], [lets + 60, 24]);
        b.say('tok', at + 100);
        const col = index;
        const row = Math.min(parts - 1, Math.floor(((y - top) / height) * parts));
        for (const tile of b.tiles) {
          if (Math.min(parts - 1, Math.floor(((tile.x - left) / width) * parts)) !== col || Math.min(parts - 1, Math.floor(((tile.y - top) / height) * parts)) !== row) continue;
          const [jitterX, jitterY] = [(b.random() - 0.500) * wide * 0.500, (b.random() - 0.500) * wide * 0.500];
          const small = (wide * 0.420) / b.size;
          const spin = (b.random() - 0.500) * 160;
          const held = keys.filter(([when]) => when >= at + 110 && when <= lets);
          tile.el.style.zIndex = '4';
          track(tile.el, [[at - 40, { x: 0, y: 0, s: 1, r: 0 }, OUT], [at + 105, { x: x - tile.x + jitterX, y: y - tile.y + jitterY + wide * 0.150, s: small, r: spin }, SOFT], ...held.map(([when, pose, easing]): Key => [when, { ...(pose.x === undefined ? {} : { x: pose.x - tile.x + jitterX }), ...(pose.y === undefined ? {} : { y: pose.y - tile.y + jitterY - wide * 0.150 }) }, easing]), [lets + 30, {}, IN], [lets + 260, { y: foot - binTall * 0.500 - tile.y }], [lets + 270, { o: 0 }]]);
        }
        if (row === 1) b.say('clank', lets + 250);
      }
      const last = keys.at(-1)![0];
      track(picker, [...keys, [last + 40, {}, IN], [last + 460, { y: -20 }]]);
      for (const [name, way] of [['.one', 1], ['.two', -1]] as const) {
        const end = jaws.at(-1)![0];
        picker.querySelector(name)!.animate(jaws.map(([when, turn]) => ({ offset: when / end, transform: `rotate(${turn * way}deg)` })), { duration: end, fill: 'both' });
      }
    }
    b.say('thud', 520);
    b.voice('meow3', 1500, 1, 0.300);
    b.say('clank', 4700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#c0c4c8, #d8d4cc 70%)');
    const blue = p.sky('linear-gradient(#8cd4f4, #e8f8ec 70%)');
    track(blue, [[1500, { o: 0 }, SOFT], [6400, { o: 1 }]]);
    const tall = h * 0.780;
    const wide = Math.max(w, h * 0.900);
    // The river: from a spring between two hills, in bends, wider and wider, to our feet.
    const river = 'M197 40 C192 52 230 58 226 70 C222 84 142 84 140 104 C138 128 256 130 258 156 C260 184 150 184 120 240 H330 C334 200 346 180 340 154 C332 122 186 124 184 104 C184 92 258 88 254 70 C252 56 206 52 203 40 Z';
    const land = (near: string, far: string, water: string, line: string, extra: string) => `<svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true"><path d="M0 240 V60 C50 20 110 10 200 42 C280 8 350 16 400 56 V240 Z" fill="${far}"/><path d="M0 240 V120 C70 84 130 92 200 100 C280 86 340 96 400 116 V240 Z" fill="${near}"/><path d="${river}" fill="${water}" stroke="${line}" stroke-width="3" vector-effect="non-scaling-stroke"/>${extra}</svg>`;
    p.prop(land('#8c8c80', '#9c9c94', '#74706c', '#54504c', '<path d="M150 104 C160 112 190 112 210 120 M270 150 C280 168 240 176 210 190 M170 222 C210 206 250 214 290 200" fill="none" stroke="#5c5854" stroke-width="2"/>'), mid, wide, tall);
    const clear = p.prop(land('#74bc64', '#94cc84', '#4cb8e8', '#2c80b0', '<path d="M150 104 C160 112 190 112 210 120 M270 150 C280 168 240 176 210 190 M170 222 C210 206 250 214 290 200 M216 66 C226 72 236 70 244 72" fill="none" stroke="#d4f4ff" stroke-width="2.400" stroke-linecap="round"/>'), mid, wide, tall);
    const [springs, arrives] = [1300, 5600];
    clear.animate([{ clipPath: 'inset(16% 0 84% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: springs, duration: arrives - springs, easing: 'cubic-bezier(0.3, 0.2, 0.7, 1)', fill: 'both' });
    const X = (x: number) => mid + (x / 400 - 0.500) * wide;
    const Y = (y: number) => p.floor - tall + (y / 240) * tall;
    // Two stones at the spring; the first clear drops come out between them.
    p.prop(svg('0 0 80 40', '<path d="M4 38 C2 18 18 8 30 14 C36 20 36 32 34 38 Z" fill="#a8a49c" stroke="#4c4844" stroke-width="2.400"/><path d="M46 38 C42 22 52 6 64 12 C76 18 78 30 76 38 Z" fill="#b8b4ac" stroke="#4c4844" stroke-width="2.400"/>'), X(200), h * 0.160, h * 0.080, Y(46));
    // What floats there goes out as the water gets there: down it goes, and is not missed.
    const litter = ['<path d="M8 6 H26 L24 34 H10 Z" fill="#c8504c" stroke="#4c1c1c" stroke-width="2"/><ellipse cx="17" cy="6" rx="9" ry="3" fill="#e0dcd8" stroke="#4c1c1c" stroke-width="1.600"/>', '<circle cx="18" cy="20" r="15" fill="#3c3c44" stroke="#1c1c22" stroke-width="2"/><circle cx="18" cy="20" r="6.500" fill="#74706c" stroke="#1c1c22" stroke-width="2"/>', '<path d="M14 2 H22 V10 C27 14 27 18 27 20 V36 H9 V20 C9 18 9 14 14 10 Z" fill="#8cb494" stroke="#2c4434" stroke-width="2"/>', '<path d="M4 14 H20 C22 22 30 22 34 24 V32 H4 Z" fill="#7c5c3c" stroke="#3c2818" stroke-width="2"/>'];
    for (const [index, [x, y]] of [[222, 76], [160, 106], [300, 152], [200, 206]].entries()) {
      const at = springs + ((y! / 240 - 0.160) / 0.840) * (arrives - springs);
      const size = h * (0.050 + index * 0.016);
      const thing = p.prop(`<svg viewBox="0 0 36 40" aria-hidden="true">${litter[index]!}</svg>`, X(x!), size, size * 1.100, Y(y!) + size * 0.500);
      // A net on a pole, in a paw that reaches in from the bank, and it is gone.
      const side = index % 2 ? 1 : -1;
      const far = ((side > 0 ? w - X(x!) : X(x!)) / (size * 1.700)) * 60;
      const [grab, coat] = [Math.max(34, far * 0.550), catCoat([0, 1, 5, 2][index]!)];
      const arm = `M${grab} -8 L${grab + 1500} -${8 + 1500 * 0.280}`;
      const paw = `<path d="M22 24 L${grab + 9} -10" stroke="#5c3c18" stroke-width="7" stroke-linecap="round"/><path d="M22 24 L${grab + 9} -10" stroke="#a87840" stroke-width="4" stroke-linecap="round"/><path d="${arm}" stroke="${coat.line}" stroke-width="17"/><path d="${arm}" stroke="${coat.fur}" stroke-width="13"/><ellipse cx="${grab}" cy="-7" rx="11" ry="10" fill="${coat.muzzle ?? coat.fur}" stroke="${coat.line}" stroke-width="2.200"/><path d="M${grab - 9} -9 h5 M${grab - 9} -4 h5" stroke="${coat.line}" stroke-width="1.600" stroke-linecap="round"/>`;
      const net = p.prop(svg('0 0 60 60', `<g transform="translate(28 0) scale(${side} 1)">${paw}</g><path d="M6 26 C8 60 46 60 50 26 Z" fill="#ffffff90" stroke="#5c6474" stroke-width="1.500"/><path d="M14 28 L24 50 M24 28 L34 50 M34 28 L22 52 M44 28 L30 52" stroke="#5c6474" stroke-width="1.200"/><ellipse cx="28" cy="26" rx="22" ry="6" fill="none" stroke="#3c4450" stroke-width="3"/>`), X(x!), size * 1.700, size * 1.700, Y(y!) + size * 0.900);
      const bob: Key[] = [[300, { y: 0, r: -6 }, SOFT], [Math.max(500, at - 700), { y: size * 0.080, r: 6 }, SOFT]];
      track(thing, [...bob, [at - 150, { y: 0, r: 0 }, SOFT], [at + 100, { y: 0 }, SOFT], [at + 480, { y: -h * 0.160, x: side * h * 0.100 }, IN], [at + 900, { x: side * w * 1.150, y: -h * 0.260 }]]);
      track(net, [[at - 600, { x: side * w * 1.150, y: -h * 0.200 }, OUT], [at - 100, { x: 0, y: size * 0.200 }, SOFT], [at + 100, { y: 0 }, SOFT], [at + 480, { y: -h * 0.160, x: side * h * 0.100 }, IN], [at + 900, { x: side * w * 1.150, y: -h * 0.260 }]]);
      p.say('splash', at);
    }
    // Flowers stand up on the banks behind it.
    for (const one of range(phone ? 9 : 16, (each) => each)) {
      const [x, y] = [((one * 0.618 + 0.030) % 1) * 400, 126 + ((one * 53) % 96)];
      const inRiver = x > 105 && x < 350;
      const spot = inRiver ? (one % 2 ? 20 + ((one * 29) % 70) : 352 + ((one * 13) % 40)) : x;
      const at = springs + ((y / 240 - 0.160) / 0.840) * (arrives - springs) + 350;
      const size = h * (0.040 + (y / 240) * 0.060);
      const flower = p.prop(svg('0 0 30 44', `<path d="M15 42 V18" stroke="#2c7430" stroke-width="3" stroke-linecap="round"/><g fill="${FISH[one % 5]!}" stroke="#00000040" stroke-width="1">${range(5, (each) => `<circle cx="15" cy="7" r="5" transform="rotate(${each * 72} 15 13)"/>`).join('')}</g><circle cx="15" cy="13" r="4" fill="#fff4b0"/>`), X(spot), size * 0.680, size, Y(y));
      flower.style.transformOrigin = '50% 100%';
      track(flower, [[at, { s: 0 }, OUT], [at + 260, { s: 1.200 }, SOFT], [at + 380, { s: 1 }]]);
    }
    // And then they come: up the river, leap by leap, smaller as they go, home to where it is clear.
    const road = [[228, 238], [246, 196], [296, 150], [190, 108], [234, 72], [204, 48]] as const;
    for (const one of range(phone ? 6 : 8, (each) => each)) {
      const size = h * 0.150;
      const fish = p.prop(svg('0 0 60 36', `<path d="M14 18 L0 6 C4 14 4 22 0 31 Z" fill="${FISH[one % 5]!}" stroke="#24343c" stroke-width="2" stroke-linejoin="round"/><path d="M10 18 C18 2 44 0 57 17 C44 35 18 34 10 18 Z" fill="${FISH[one % 5]!}" stroke="#24343c" stroke-width="2.200" stroke-linejoin="round"/><path d="M26 6 C24 -2 34 -3 38 5 Z" fill="${FISH[(one + 2) % 5]!}" stroke="#24343c" stroke-width="1.800" stroke-linejoin="round"/><circle cx="46" cy="14" r="2.800" fill="#17120f"/><circle cx="47" cy="13" r="1" fill="#fff"/><path d="M49 22 q-4 3 -7 0" fill="none" stroke="#24343c" stroke-width="1.700" stroke-linecap="round"/>`), 0, size, size * 0.600, p.floor);
      fish.style.zIndex = '4';
      const start = 5700 + one * 270;
      const hop = 360;
      const wander = ((one * 37) % 10 - 5) * 3;
      const keys: Key[] = [[start, { x: X(road[0][0] + wander), y: h * 0.120, s: 1, r: -60, o: 1 }, OUT]];
      for (const [index, [x, y]] of road.entries()) {
        const scale = 0.200 + (y / 240) * 0.800;
        const next = road[index + 1];
        if (!next) { keys.push([start + index * hop + 60, { o: 0 }]); break; }
        const left = next[0] < x;
        keys.push([start + index * hop, { x: X(x + wander * scale), y: Y(y) - p.floor, s: scale, sx: left ? -1 : 1, r: left ? 40 : -40 }, OUT], [start + (index + 0.500) * hop, { x: X((x + next[0]) / 2), y: Y((y + next[1]) / 2) - p.floor - h * 0.110 * scale, r: 0 }, IN], [start + (index + 0.960) * hop, { x: X(next[0] + wander * scale), y: Y(next[1]) - p.floor, s: 0.200 + (next[1] / 240) * 0.800, r: left ? -40 : 40 }]);
      }
      track(fish, keys.filter(([when], index) => !index || when > keys[index - 1]![0]));
      if (one % 2 === 0) p.say('splash', start + 100, start + 460);
    }
    const sun = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff0a0" opacity="0.500"/><circle cx="50" cy="50" r="32" fill="#ffe070"/></svg>', w * 0.780, h * 0.240, h * 0.240, p.floor - h * 0.740);
    sun.style.zIndex = '1';
    track(sun, [[3200, { y: h * 0.160, o: 0 }, OUT], [5200, { y: 0, o: 1 }]]);
    p.say('bubble', 1300, 2300, 3400, 4500);
    p.say('cheep', 5000, 6300, 8300);
  }],
  show: { shapes: ['leaf', 'fish', 'drop', 'flower'], colors: ['#4c9c50', '#4cb8e8', '#ffcc3c', '#ff8c4c'] },
};
export default day;
