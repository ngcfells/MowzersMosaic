/** Gorgeous Grandma Day: knitting needles take up the tiles, stitch by stitch, and turn them out as a shawl; a grandmother takes off her glasses, puts on her skates, and the whole park stops. */
import { IN, OUT, SOFT, cover, held, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

type Spot = readonly [number, number];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [starts, done, wraps] = [350, 3700, 4300];
    const wool = ['#c84c8c', '#c84c8c', '#f8e4c8', '#7c4ca4', '#7c4ca4', '#f8e4c8'];
    const each = (done - starts) / b.rows;
    for (const tile of b.tiles) {
      const own = b.random();
      const part = (tile.x - left) / width;
      const at = starts + (tile.row + (tile.row % 2 ? 1 - part : part)) * each;
      const stitch = cover(tile, 'inset:-1px', `<svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><rect width="40" height="40" fill="#5c1c44"/>${[[0, 0], [20, 0], [0, 20], [20, 20]].map(([x, y]) => `<path d="M${x! + 1} ${y! + 1} C${x! + 2} ${y! + 10} ${x! + 6} ${y! + 15} ${x! + 10} ${y! + 19} C${x! + 14} ${y! + 15} ${x! + 18} ${y! + 10} ${x! + 19} ${y! + 1} C${x! + 14} ${y! + 1} ${x! + 11} ${y! + 5} ${x! + 10} ${y! + 9} C${x! + 9} ${y! + 5} ${x! + 6} ${y! + 1} ${x! + 1} ${y! + 1} Z" fill="${wool[tile.row % wool.length]!}"/>`).join('')}</svg>`);
      track(stitch, [[at, { o: 0 }], [at + 40, { o: 1 }]]);
      // Up on the needle, round, through, off. And the whole shawl is on somebody's shoulders before it is cold.
      const middle = (tile.x - b.mid.x) / width;
      const go = wraps + Math.abs(middle) * 200;
      track(tile.el, [[at - 70, { y: 0, s: 1 }, OUT], [at, { y: -b.size * 0.450, s: 1.080 }, IN], [at + 90, { y: 0, s: 1 }], [Math.max(at + 100, done + 100), { x: 0, y: 0, r: 0 }, SOFT], [Math.max(at + 101, done + 320), { x: Math.sin(tile.row * 0.900) * b.size * 0.220 }, SOFT], [go, { x: 0, y: 0 }, IN], [5500, { x: -middle * width * 0.500, y: -b.view.height * 0.600 - tile.y + middle * middle * height * 1.200, r: middle * -70 + own * 4 }]]);
    }
    const long = Math.max(b.size * 5, width * 0.420);
    for (const side of [-1, 1]) {
      const needle = b.prop(svg('0 0 200 24', `<path d="M4 12 L20 8 H184 V16 H20 Z" fill="#e8c078" stroke="#6c4814" stroke-width="2.600" stroke-linejoin="round"/><circle cx="189" cy="12" r="9" fill="#e8504c" stroke="#5c1418" stroke-width="2.600"/>`), 0, 0, long, long * 0.120);
      needle.style.zIndex = side > 0 ? '7' : '6';
      needle.style.transformOrigin = '0 50%';
      const beats = Math.min(44, b.rows * 3);
      const keys: Key[] = [[starts - 300, { x: side > 0 ? b.view.width + long : left, y: top - height * 0.300, r: side > 0 ? -35 : -145 }, OUT]];
      for (const one of range(beats + 1, (index) => index)) { const rows = (one / beats) * b.rows; const row = Math.min(b.rows - 1, Math.floor(rows)); const part = Math.min(1, rows - row); const x = left + (row % 2 ? 1 - part : part) * width; keys.push([starts + (one / beats) * (done - starts), { x: x + long / 2 + (one % 2 ? side * b.size * 0.200 : 0), y: top + (row + 0.300) * (height / b.rows), r: (side > 0 ? -35 : -145) + (one % 2 ? side * 14 : 0) }]); }
      held(b, needle, 1, [0.94, 0.5], side > 0 ? -90 : 140, [...keys, [done + 60, {}, IN], [done + 500, { x: side > 0 ? b.view.width + long : -long, y: -long }]]);
    }
    // The thread comes from a ball, and the ball has company.
    const size = Math.max(34, Math.min(width * 0.200, 72));
    const ball = b.prop(svg('0 0 60 60', '<circle cx="30" cy="30" r="26" fill="#c84c8c" stroke="#5c1c44" stroke-width="3"/><path d="M8 22 C24 14 42 22 52 40 M6 34 C22 24 38 34 44 52 M20 8 C36 12 50 24 54 36 M14 46 C22 34 40 30 54 24" fill="none" stroke="#f0a0c8" stroke-width="2.800"/>'), right - size * 0.500, bottom + size * 0.200, size, size);
    ball.style.zIndex = '8';
    track(ball, [[starts - 300, { x: b.view.width * 0.500, r: 0, s: 1 }, OUT], [starts, { x: 0 }], ...range(8, (one): Key => [starts + ((one + 1) * (done - starts)) / 8, { x: one % 2 ? 0 : -size * 0.800, r: one % 2 ? 0 : -160, s: 1 - (one + 1) * 0.085 }, SOFT]), [done + 200, { s: 0 }]]);
    b.say('tok', ...range(14, (one) => starts + one * ((done - starts) / 14)));
    b.say('swish', wraps + 200);
    b.voice('purr', 1200, 0.850, 0.350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#9cdcf4, #f8f4d4)');
    p.prop(hills('#68b45c', '#98cc7c'), mid, w, h * 0.420);
    p.prop('', mid, w, h * 0.220).style.background = 'linear-gradient(#e4d4b8, #ccb890)';
    const [offs, laces, rolls, stops, jumps, ends] = [1000, 1700, 2700, 4300, 5700, 8200];
    const tree = svg('0 0 100 140', '<path d="M44 138 L46 80 H56 L58 138 Z" fill="#8c6440" stroke="#3c2410" stroke-width="3"/><path d="M14 80 C-4 64 8 40 24 42 C22 14 50 2 62 20 C84 12 98 34 86 50 C100 66 86 88 68 82 C54 94 28 94 14 80 Z" fill="#4c9c4c" stroke="#1c4c20" stroke-width="3"/>');
    for (const x of phone ? [0.080, 0.930] : [0.060, 0.300, 0.720, 0.940]) p.prop(tree, w * x, h * 0.300, h * 0.420, p.floor - h * 0.200);
    const span = Math.min(w, h * 1.500);
    const benchX = mid - span * (phone ? 0.180 : 0.300);
    p.prop(svg('0 0 140 90', '<path d="M20 46 V86 M120 46 V86" stroke="#34383c" stroke-width="7" stroke-linecap="round"/><path d="M8 8 H132 V18 H8 Z M8 24 H132 V34 H8 Z M4 46 H136 V57 H4 Z" fill="#a86c3c" stroke="#3c2010" stroke-width="3" stroke-linejoin="round"/>'), benchX, h * 0.420, h * 0.270, p.floor - h * 0.090).style.zIndex = '3';
    // Everybody has something to do in the park. For the moment.
    const KITE_CAT = catSitSvg(3, 'calm', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(3), '<g class="kite" style="transform-origin:44px 17px"><path d="M44 17 C54 -10 38 -40 50 -72" fill="none" stroke="#5c5c6c" stroke-width="1"/><g transform="translate(50 -90) rotate(8) scale(0.600) translate(-30 -32)"><path d="M30 2 L54 28 L30 62 L6 28 Z" fill="#ffd84c" stroke="#7c5404" stroke-width="2.600" stroke-linejoin="round"/><path d="M30 2 V62 M6 28 H54" stroke="#7c5404" stroke-width="2"/></g></g>', [[1, [44, 17], [44, 32]]])}</svg>`);
    const crowd: readonly (readonly [string, number, number, number, number, number])[] = [
      [KITE_CAT, 0.300, 0.170, 0.190, 1, 0.780],
      [svg('0 0 60 50', '<path d="M8 30 C2 24 2 18 6 16 C12 24 22 22 30 20 C30 8 46 4 50 14 L58 18 L50 21 C50 38 38 46 24 44 C14 42 8 38 8 30 Z" fill="#fff" stroke="#4c5460" stroke-width="2.600" stroke-linejoin="round"/><path d="M50 14 L59 18 L50 21 Z" fill="#ffa42c" stroke="#7c4404" stroke-width="2"/><circle cx="43" cy="14" r="2.400" fill="#17120f"/><path d="M22 44 V49 M32 44 V49" stroke="#ffa42c" stroke-width="3.400" stroke-linecap="round"/>'), 0.440, 0.120, 0.100, -1, 1.200],
      ...(phone ? [] : [[catSitSvg(5, 'calm'), 0.430, 0.230, 0.180, -1, 0.780], [catSitSvg(1, 'calm'), -0.480, 0.190, 0.190, 1, 0.780]] as [string, number, number, number, number, number][]),
    ];
    for (const [index, [art, x, y, size, way, wide]] of crowd.entries()) {
      const one = p.prop(art, mid + span * x, h * size * wide, h * size, p.floor - h * y);
      one.style.zIndex = '3';
      const kite = one.querySelector<SVGElement>('.kite');
      if (kite) track(kite, [...range(8, (step): Key => [step * 540, { r: step % 2 ? 7 : -7 }, SOFT]), [stops, { r: 0 }], [ends, {}, SOFT], [ends + 500, { r: 8 }, SOFT], [ends + 1100, { r: -6 }]]);
      track(one, [...range(9, (step): Key => [step * 480, { x: way * (step % 4 < 2 ? step % 4 : 4 - (step % 4)) * h * 0.050, y: step % 2 ? -h * 0.012 : 0, r: step % 2 ? 4 : -4 }, SOFT]), [stops + index * 60, { y: 0, r: 0 }, OUT], [stops + 200 + index * 60, { y: -h * 0.040 }, IN], [stops + 340 + index * 60, { y: 0 }], [ends + 200, { y: 0 }, OUT], ...range(6, (step): Key => [ends + 350 + step * 190 + index * 20, { y: step % 2 ? 0 : -h * 0.045 }, step % 2 ? OUT : IN])]);
      const wow = p.prop(svg('0 0 20 40', '<path d="M10 4 V24" stroke="#e8404c" stroke-width="6" stroke-linecap="round"/><circle cx="10" cy="34" r="3.600" fill="#e8404c"/>'), mid + span * x + way * h * 0.050, h * 0.040, h * 0.080, p.floor - h * (y + size + 0.010));
      wow.style.zIndex = '6';
      track(wow, [[stops + 150 + index * 60, { s: 0 }, OUT], [stops + 320 + index * 60, { s: 1.200 }, SOFT], [stops + 420 + index * 60, { s: 1 }], [stops + 1300, { s: 1 }, IN], [stops + 1450, { s: 0 }]]);
    }
    const tall = h * (phone ? 0.360 : 0.400);
    const coat = catCoat(4);
    const bun = '<circle cx="25" cy="4" r="6.500" fill="#f4f4f8" stroke="#6c6c7c" stroke-width="1.800"/><path d="M13 14 C14 5 20 7 25 8 C30 7 36 5 37 14 C32 11 30 12 25 12 C20 12 18 11 13 14 Z" fill="#f4f4f8" stroke="#6c6c7c" stroke-width="1.700" stroke-linejoin="round"/>';
    const shawl = '<path d="M12 31 C19 37 31 37 38 31 L46 41 L31 44 L25 41 L19 44 L4 41 Z" fill="#c84c8c" stroke="#5c1c44" stroke-width="1.800" stroke-linejoin="round"/><path d="M9 38 C17 42 33 42 41 38" fill="none" stroke="#f8e4c8" stroke-width="2"/><path d="M24 41 L20 51 M26 41 L30 51 M6 42 l-1 4 M10 43 l-1 4 M14 43.500 l0 4 M44 42 l1 4 M40 43 l1 4 M36 43.500 l0 4" stroke="#c84c8c" stroke-width="2.400" stroke-linecap="round"/><circle cx="25" cy="41" r="3" fill="#e87cb0" stroke="#5c1c44" stroke-width="1.400"/>';
    const glasses = '<g fill="#e4f4ff" fill-opacity="0.450" stroke="#5c3c14" stroke-width="1.700"><circle cx="19.500" cy="20" r="5.400"/><circle cx="30.500" cy="20" r="5.400"/></g>';
    const skates = '<g stroke="#24283c" stroke-width="1.700" stroke-linejoin="round"><path d="M7 58 H22 V64 H7 Z M28 58 H43 V64 H28 Z" fill="#e8404c"/><circle cx="10" cy="67" r="3" fill="#ffd84c"/><circle cx="19" cy="67" r="3" fill="#ffd84c"/><circle cx="31" cy="67" r="3" fill="#ffd84c"/><circle cx="40" cy="67" r="3" fill="#ffd84c"/></g>';
    const granny = (mood: 'calm' | 'happy', left: Spot, right: Spot, extra: string) => catSitSvg(4, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${shawl}${bun}${extra}${catHold(coat, '', [[-1, left], [1, right]])}</svg>`);
    const at = (art: string, x: number, foot: number, from: number, to: number, keys: readonly Key[]) => { const cat = p.prop(art, x, tall * 0.780, tall, foot); cat.style.zIndex = '5'; track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); return cat; };
    const seat = p.floor - h * 0.190;
    at(granny('calm', [14, 48], [36, 48], glasses), benchX, seat, 0, offs, range(4, (one): Key => [200 + one * 260, { r: one % 2 ? 2 : -2 }, SOFT]));
    at(granny('calm', [14, 48], [38, 22], glasses), benchX, seat, offs, offs + 350, []);
    at(granny('happy', [14, 48], [52, 32], '<g transform="translate(26 12)">' + glasses + '</g>'), benchX, seat, offs + 350, laces, []);
    at(granny('happy', [12, 54], [38, 54], skates), benchX, seat, laces, rolls, [[laces + 1, { sy: 1 }, OUT], [laces + 160, { sy: 0.900 }, SOFT], [laces + 340, { sy: 1 }], [laces + 600, { r: -5 }, SOFT], [laces + 800, { r: 5 }, SOFT], [rolls - 40, { r: 0 }]]);
    // Off the bench, once along the front, one turn on one foot; and then she shows them what 1962 was like.
    const ground = p.floor - h * 0.055;
    at(granny('happy', [-6, 26], [56, 26], skates), mid, ground, rolls, jumps, [[rolls + 1, { x: benchX - mid, y: seat - ground, r: 0 }, OUT], [rolls + 260, { x: benchX - mid + h * 0.050, y: seat - ground - h * 0.070 }, IN], [rolls + 480, { x: benchX - mid + h * 0.120, y: 0 }, SOFT], [rolls + 1150, { x: span * 0.260, r: 9 }, SOFT], [rolls + 1350, { r: 0 }, SOFT], [rolls + 2100, { x: -span * 0.260, r: -9 }, SOFT], [rolls + 2300, { r: 0 }, IN], [jumps - 250, { x: -span * 0.020, r: 6, sy: 1 }, SOFT], [jumps, { x: 0, r: 0, sy: 0.850 }]]);
    const spins = p.prop(granny('happy', [17, 4], [33, 4], skates), mid, tall * 0.780, tall, ground);
    spins.style.zIndex = '5';
    const turns = 9;
    track(spins, [[jumps, { o: 0, sx: 1, sy: 0.850 }], [jumps + 1, { o: 1 }, OUT], ...range(turns * 2, (one): Key => { const part = (one + 1) / (turns * 2); return [jumps + 1 + part * 1900, { sx: one % 2 ? 1 : -1, sy: 1, y: -Math.sin(part * Math.PI) * h * (phone ? 0.260 : 0.300) }, 'linear']; }), [jumps + 1950, { sx: 1, y: 0, sy: 0.880 }, SOFT], [jumps + 2150, { sy: 1, o: 1 }], [jumps + 2151, { o: 0 }]]);
    at(granny('happy', [-6, 26], [44, 2], skates), mid, ground, jumps + 2150, 99999, range(5, (one): Key => [jumps + 2250 + one * 400, { r: one % 2 ? 5 : -3, x: one % 2 ? h * 0.020 : -h * 0.020 }, SOFT]));
    for (const one of range(12, (index) => index)) { const angle = (one / 12) * Math.PI * 2; const star = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12.400 7.600 L20 10 L12.400 12.400 L10 20 L7.600 12.400 L0 10 L7.600 7.600 Z" fill="#fff" stroke="#e8a43c" stroke-width="1.200"/></svg>', mid, h * 0.060, h * 0.060, p.floor - h * 0.450); star.style.zIndex = '6'; star.style.transformOrigin = '50% 50%'; const from = jumps + 300 + one * 110; track(star, [[from, { s: 0 }, OUT], [from + 350, { s: 1.200, x: Math.cos(angle) * h * 0.300, y: Math.sin(angle) * h * 0.240, r: 90 }, IN], [from + 700, { s: 0 }]]); }
    p.say('tok', offs + 350, laces + 100, laces + 350);
    p.say('skate', rolls + 480, rolls + 1350, rolls + 2300);
    p.say('gobble', stops + 250);
    p.say('spin', jumps + 100, jumps + 900);
    p.say('trumpet', jumps + 1950);
    p.voice('meow4', jumps + 2300, 0.850);
    p.voice('trill1', ends + 500);
  }],
  show: { shapes: ['heart', 'flower', 'star'], colors: ['#c84c8c', '#f8e4c8', '#7c4ca4', '#ffd84c'] },
};
export default day;
