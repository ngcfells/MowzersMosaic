/** Polar Bear Day: the board freezes, cracks and drifts apart as floes; bears lie down in the snow, and the northern lights draw them in the sky. */
import { animate } from '../../ui/scenes';
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** A polar bear that walks to the right, 124 x 74, in one line. */
const BEAR = 'M8 44 C8 26 22 16 42 16 C56 15 66 20 76 18 C78 12 84 8 89 10 C91 5 98 6 98 11 C107 13 111 20 118 25 C120 30 115 33 108 33 C102 35 98 37 95 41 C94 50 95 60 98 70 H82 C81 62 79 56 76 52 C66 55 54 55 44 52 C43 58 43 64 45 70 H28 C27 64 26 60 22 56 C13 56 8 52 8 44 Z';
const bear = svg('0 0 124 74', `<path d="M34 50 H50 L54 70 H38 Z M70 48 H86 L90 70 H74 Z" fill="#cfd9e0" stroke="#5c7080" stroke-width="2" stroke-linejoin="round"/><path d="${BEAR}" fill="#fbfaf2" stroke="#5c7080" stroke-width="2.2" stroke-linejoin="round"/><circle cx="101" cy="20" r="1.9" fill="#1c242c"/><path d="M113 23 C116 22 120 25 118 28 C115 29 112 27 113 23 Z" fill="#1c242c"/><path d="M108 30 q3 1 5 0" stroke="#5c7080" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const sea = b.prop('', b.mid.x, b.mid.y, width, height, true);
    sea.style.cssText += ';border-radius:6px;background:linear-gradient(#2f7aa5, #1c4f7a)';
    track(sea, [[1300, { o: 0 }], [1800, { o: 1 }], [4900, {}, SOFT], [5450, { o: 0 }]]);
    const centers = [[0.2, 0.12], [0.72, 0.16], [0.4, 0.36], [0.86, 0.44], [0.16, 0.58], [0.6, 0.64], [0.26, 0.86], [0.8, 0.88]].map(([x, y], index) => ({ x: left + x! * width, y: top + y! * height, turn: (index % 2 ? 1 : -1) * (14 + index * 3) }));
    const crack = 1900;
    const floe = (tile: { x: number; y: number }) => centers.reduce((one, two) => (Math.hypot(two.x - tile.x, two.y - tile.y) < Math.hypot(one.x - tile.x, one.y - tile.y) ? two : one));
    // One floe is one piece of ice: all of its tiles turn about the same middle.
    const drift = (point: { x: number; y: number }, { x, y, turn }: (typeof centers)[number]): Key[] => {
      const [gx, gy] = [x - b.mid.x, y - b.mid.y];
      const far = b.view.width * 0.9;
      const long = Math.hypot(gx, gy) || 1;
      const pose = (move: number, out: number, angle: number, bob: number) => {
        const a = (angle * Math.PI) / 180;
        const [px, py] = [point.x - x, point.y - y];
        return { x: px * Math.cos(a) - py * Math.sin(a) - px + gx * move + (gx / long) * out, y: px * Math.sin(a) + py * Math.cos(a) - py + gy * move + (gy / long) * out * 0.5 + bob, r: angle };
      };
      return [[crack, pose(0, 0, 0, 0), OUT], [crack + 260, pose(0.05, 0, turn * 0.06, 3), SOFT], [crack + 800, pose(0.09, 0, turn * 0.16, -4), SOFT], [crack + 1400, pose(0.15, 0, turn * 0.34, 4), IN], [crack + 2300, pose(0.3, far * 0.35, turn * 0.7, -3)], [crack + 3150, pose(0.4, far * 1.25, turn * 1.2, 0)]];
    };
    for (const tile of b.tiles) {
      const own = floe(tile);
      const cold = 200 + (Math.hypot(tile.dx, tile.dy) / Math.hypot(width / 2, height / 2)) * 900 + b.random() * 120;
      const edge = (dx: number, dy: number) => floe({ x: tile.x + dx * b.size, y: tile.y + dy * b.size }) !== own;
      const rim = `border-style:solid;border-color:#9fd0e6;border-width:${edge(0, -1) ? 3 : 0}px ${edge(1, 0) ? 3 : 0}px ${edge(0, 1) ? 5 : 0}px ${edge(-1, 0) ? 3 : 0}px`;
      const ice = cover(tile, `inset:-0.7px;background:linear-gradient(135deg, #f4fbff, ${(tile.row * 5 + tile.col * 3) % 4 ? '#dff1fa' : '#cfe8f5'})`);
      track(ice, [[cold, { o: 0 }], [cold + 260, { o: 1 }]]);
      const broken = cover(tile, `inset:-0.7px;box-sizing:border-box;${rim}`);
      track(broken, [[crack - 260 + b.random() * 200, { o: 0 }], [crack, { o: 1 }]]);
      track(tile.el, drift(tile, own));
    }
    // Two of them have somebody on board.
    for (const [index, size] of [[2, 0.42], [5, 0.3]] as const) {
      const own = centers[index]!;
      const wide = width * size;
      const at = { x: own.x, y: own.y };
      const rider = b.prop(index === 5 ? bear.replace('<svg ', '<svg style="transform:scaleX(-1)" ') : bear, at.x, at.y, wide, wide * 0.6);
      track(rider, [[1150, { y: -b.view.height, o: 1 }, IN], [1650, { y: 0, sy: 0.85 }, OUT], [1780, { sy: 1 }], ...drift(at, own).map(([time, pose, easing]): Key => [time, { ...pose, r: pose.r! * 0.5 }, easing])]);
    }
    b.say('crackle', 400, 800, crack - 150, crack + 100);
    b.say('thud', 1650);
    b.say('boom', crack);
    b.say('splash', crack + 300, crack + 1200);
    b.say('gust', crack + 1700);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#0a1230, #1c2f5c 65%, #3a5a86)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    range(46, () => {
      const star = p.prop('', p.random() * w, 2 + p.random() * 2, 2 + p.random() * 2, p.floor - h * (0.3 + p.random() * 0.75));
      star.style.cssText += ';background:#ffffff;border-radius:50%;opacity:0.8';
    });
    const lights = 3000;
    for (const [index, [x, color, high]] of ([[0.2, '#5cf0a5', 0.5], [0.48, '#7ae8d0', 0.6], [0.78, '#a58af0', 0.48], [0.64, '#5cf0a5', 0.44]] as const).entries()) {
      const band = p.prop('', w * x, w * 0.42, h * high, p.floor - h * 0.4);
      band.style.cssText += `;background:linear-gradient(to top, transparent, ${color}66 30%, ${color}22 70%, transparent);filter:blur(${Math.round(h * 0.022)}px);border-radius:50% 50% 30% 30%`;
      const at = lights + index * 280;
      track(band, [[at, { o: 0, sy: 0.3 }, OUT], [at + 900, { o: 1, sy: 1 }], ...range(7, (beat): Key => [at + 1500 + beat * 620, { x: (beat % 2 ? -1 : 1) * w * 0.05, sx: beat % 2 ? 0.8 : 1.18, r: beat % 2 ? 4 : -4 }, SOFT])]);
    }
    // The lights go over the bears again, line by line: two big ones and a small one.
    const big = Math.min(w * 0.37, h * 0.52);
    const base = p.floor - h * 0.56;
    for (const [index, [x, scale]] of ([[-0.56, 1], [0.5, 0.9], [1.2, 0.46]] as const).entries()) {
      const wide = big * scale;
      const shape = p.prop(svg('0 0 124 74', `<path d="${BEAR}" fill="#8af5c4" fill-opacity="0.14" stroke="#b8ffe0" stroke-width="${(1.7 / scale).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="1 2"/>`), mid + x * big - big * 0.16, wide, wide * 0.6, base);
      shape.style.filter = `drop-shadow(0 0 ${Math.round(h * 0.014)}px #5cf0a5)`;
      const at = 4300 + index * 650;
      track(shape, [[at, { o: 0 }], [at + 120, { o: 1 }], [at + 1500, {}, SOFT], ...range(4, (beat): Key => [at + 1900 + beat * 500, { y: beat % 2 ? 0 : -h * 0.015, o: beat % 2 ? 1 : 0.75 }, SOFT])]);
      animate(shape.querySelector('path')!, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], at, 1500, SOFT);
    }
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 L40 28 L70 46 L120 14 L160 44 L220 24 L270 48 L320 18 L360 40 L400 26 V100 Z" fill="#8fb4d4"/><path d="M120 14 L132 24 L122 30 L110 26 Z M320 18 L334 28 L320 34 L308 28 Z" fill="#dcebf5"/></svg>', mid, w, h * 0.28, p.floor - h * 0.12);
    p.prop('', mid, w, h * 0.25).style.background = 'linear-gradient(#dcebf5, #b4cfe4)';
    const real = Math.min(w * 0.33, h * 0.38);
    const foot = p.floor - h * 0.09;
    for (const [index, [x, scale]] of ([[-0.56, 1], [0.5, 0.9], [1.2, 0.46]] as const).entries()) {
      const wide = real * scale;
      const own = p.prop(bear, mid + x * real - real * 0.16, wide, wide * 0.6, foot);
      const from = 300 + index * 120;
      const steps = 9;
      // They come in from the left, and lie down where the snow is deep.
      track(own, [...range(steps, (step): Key => [from + step * 200, { x: -w * 0.9 * (1 - step / (steps - 1)), y: step % 2 ? -wide * 0.025 : 0, r: step % 2 ? 1.5 : -1.5 }]), [from + steps * 200 + 100, { y: 0, r: 0 }, SOFT], [from + steps * 200 + 700, { y: wide * 0.21 }], [4300 + index * 650, {}, SOFT], [4800 + index * 650, { r: -7 }], ...range(4, (beat): Key => [6300 + index * 300 + beat * 500, { sy: beat % 2 ? 1 : 1.03 }, SOFT])]);
    }
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V16 C40 4 80 10 120 10 C170 10 200 2 250 8 C300 14 350 4 400 12 V60 Z" fill="#f4faff"/><path d="M20 30 C60 22 90 30 130 28 M210 34 C260 26 300 34 360 28" fill="none" stroke="#cfe0ee" stroke-width="3" stroke-linecap="round"/></svg>', mid, w, h * 0.145);
    p.say('snow', 500, 900, 1300, 1700);
    p.say('gust', 2300);
    p.say('theremin', lights + 100);
    p.say('beam', 4300, 4950, 5600);
  }],
  show: { shapes: ['flake', 'star', 'spark'], colors: ['#ffffff', '#5cf0a5', '#7ae8d0', '#a58af0'] },
};
export default day;
