/** Sour Candy Day: the tiles pucker, shrink in on themselves, and fizz away; a cat tries a sour drop, and its face goes through the whole alphabet. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const SWEETS = ['#b4e83c', '#ffe03c', '#ff8cb4', '#ffa83c', '#7cdcf0'];

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height } = b.box;
    const [turns, first] = [150, 1300];
    // The sourness begins somewhere in the middle and comes for everyone.
    const start = { x: left + width * 0.400, y: top + height * 0.450 };
    const reach = Math.hypot(width * 0.600, height * 0.550);
    for (const tile of b.tiles) {
      const own = b.random();
      const at = turns + own * 450;
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at, duration: 250, fill: 'both' }));
      const color = SWEETS[(tile.row * 2 + tile.col) % 5]!;
      const sugar = range(9, (one) => `<circle cx="${(6 + ((one * 0.755 + own) % 1) * 28).toFixed(1)}" cy="${(6 + ((one * 0.570 + own) % 1) * 28).toFixed(1)}" r="1.300" fill="#fff"/>`).join('');
      const sweet = cover(tile, 'inset:0', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><rect x="2" y="2" width="36" height="36" rx="11" fill="${color}" stroke="#00000030" stroke-width="1.600"/><path d="M8 14 C9 9 12 7 17 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.800"/>${sugar}</svg>`);
      track(sweet, [[at, { o: 0, s: 0.700 }, OUT], [at + 260, { o: 1, s: 1 }]]);
      // Lips together; and in; and in; and then there is only the noise.
      const face = cover(tile, 'inset:0', '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M9 13 L16 17 L9 20 M31 13 L24 17 L31 20" fill="none" stroke="#4c1c34" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 24 V32 M16 25 L24 31 M24 25 L16 31" stroke="#4c1c34" stroke-width="2.600" stroke-linecap="round"/></svg>');
      const when = first + (Math.hypot(tile.x - start.x, tile.y - start.y) / reach) * 2300 + own * 150;
      track(face, [[when - 30, { o: 0 }], [when, { o: 1 }]]);
      track(tile.el, [[when, { sx: 1, sy: 1, r: 0 }, OUT], [when + 120, { sx: 0.620, sy: 1.120 }, SOFT], [when + 260, { sx: 1.050, sy: 0.620 }, SOFT], [when + 400, { sx: 0.660, sy: 0.760, r: 12 }], [when + 480, { r: -12 }], [when + 560, { r: 12 }], [when + 640, { sx: 0.560, sy: 0.560, r: -12 }], [when + 720, { r: 10 }, IN], [when + 900, { sx: 0.150, sy: 0.150, r: 0 }], [when + 920, { o: 0 }]]);
    }
    const some = b.tiles.filter((_, index) => index % Math.max(1, Math.floor(b.tiles.length / 44)) === 0);
    for (const [index, tile] of some.entries()) {
      const when = first + (Math.hypot(tile.x - start.x, tile.y - start.y) / reach) * 2300 + 900;
      const size = Math.max(10, b.size * 0.500);
      const fizz = b.prop(svg('0 0 40 60', `<g fill="none" stroke="${SWEETS[index % 5]!}" stroke-width="3"><circle cx="12" cy="44" r="5"/><circle cx="27" cy="34" r="7"/><circle cx="14" cy="18" r="6"/><circle cx="28" cy="10" r="4"/></g>`), tile.x, tile.y, size, size * 1.500);
      fizz.style.zIndex = '6';
      track(fizz, [[when - 1, { o: 0, s: 0.400 }], [when, { o: 1 }, OUT], [Math.min(5380, when + 600), { y: -b.size * 1.800, s: 1.300, o: 0 }]]);
    }
    b.say('squeak', first + 100, first + 700, first + 1300, first + 1900);
    b.say('candle', first + 900, first + 1700, first + 2500);
    b.voice('meow3', first + 400, 1.400, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 50% 55%, #fffcc8, #d4f07c)');
    const rays = p.prop(`<svg viewBox="0 0 200 200" aria-hidden="true">${range(12, (one) => `<path d="M100 100 L${(100 + Math.cos((one * Math.PI) / 6) * 140).toFixed(1)} ${(100 + Math.sin((one * Math.PI) / 6) * 140).toFixed(1)} L${(100 + Math.cos((one * Math.PI) / 6 + 0.260) * 140).toFixed(1)} ${(100 + Math.sin((one * Math.PI) / 6 + 0.260) * 140).toFixed(1)} Z" fill="#b4e83c"/>`).join('')}</svg>`, mid, Math.max(w, h) * 1.700, Math.max(w, h) * 1.700, p.floor - h * 0.450 + Math.max(w, h) * 0.850);
    rays.style.transformOrigin = '50% 50%';
    const [comes, tastes, each] = [500, 2100, 390];
    const { fur, line, mark } = catCoat(0);
    const ink = '#24140c';
    const tall = Math.min(h * 0.780, w * 0.860);
    const headAt = p.floor - h * 0.040;
    const base = `<path d="M50 200 C50 176 70 168 100 168 C130 168 150 176 150 200 Z" fill="${fur}" stroke="${line}" stroke-width="4"/><path d="M34 84 L32 14 C34 6 42 6 50 14 L82 42 Z M166 84 L168 14 C166 6 158 6 150 14 L118 42 Z" fill="${fur}" stroke="${line}" stroke-width="4" stroke-linejoin="round"/><path d="M44 62 L43 28 L66 46 Z M156 62 L157 28 L134 46 Z" fill="#f4a8a8"/><path d="M100 34 C154 34 184 66 184 108 C184 152 148 180 100 180 C52 180 16 152 16 108 C16 66 46 34 100 34 Z" fill="${fur}" stroke="${line}" stroke-width="4"/><path d="M100 38 V62 M82 42 L85 60 M118 42 L115 60 M20 98 L42 102 M20 118 L42 116 M180 98 L158 102 M180 118 L158 116" stroke="${mark ?? line}" stroke-width="8" stroke-linecap="round"/><path d="M46 132 L4 124 M46 140 L6 146 M154 132 L196 124 M154 140 L194 146" stroke="${line}" stroke-width="2.600" stroke-linecap="round"/><path d="M92 118 H108 L100 127 Z" fill="#f08c98" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/>`;
    const wide = (x: number, y = 0, r = 6) => `<ellipse cx="${x}" cy="98" rx="17" ry="20" fill="#fff" stroke="${ink}" stroke-width="3"/><circle cx="${x + y}" cy="98" r="${r}" fill="${ink}"/>`;
    const round = (x: number) => `<ellipse cx="${x}" cy="98" rx="14" ry="17" fill="#b8e05c" stroke="${ink}" stroke-width="3"/><ellipse cx="${x}" cy="98" rx="5" ry="13" fill="${ink}"/><circle cx="${x - 5}" cy="90" r="4" fill="#fff"/>`;
    const stroke = (d: string, thick = 5) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const shut = stroke('M50 88 L76 98 L50 108 M150 88 L124 98 L150 108');
    const arcs = stroke('M50 102 Q63 86 76 102 M124 102 Q137 86 150 102');
    const maw = (d: string) => `<path d="${d}" fill="#7c1c34" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>`;
    const tongue = '<path d="M86 160 C88 148 112 148 114 160 C112 170 88 170 86 160 Z" fill="#ff8ca0"/>';
    // Every letter is in it, if one looks: A, an O, a W, an X on each side, and once, it is believed, a Q.
    const faces: readonly (readonly [string, number, number])[] = [
      [`${shut}${stroke('M88 146 Q100 138 112 146')}`, 0.940, 1.040],
      [`${wide(63)}${wide(137)}${maw('M86 150 C86 134 114 134 114 150 C114 166 86 166 86 150 Z')}`, 1, 1.080],
      [`${shut}${stroke('M80 148 L88 140 L96 150 L104 140 L112 150 L120 142')}`, 1.120, 0.860],
      [`${wide(63, 8, 4)}${wide(137, -8, 4)}${maw('M100 134 L122 168 H78 Z')}${tongue}`, 0.880, 1.120],
      [`${stroke('M52 86 L74 110 M74 86 L52 110 M126 86 L148 110 M148 86 L126 110')}${stroke('M100 138 V158 M90 142 L110 154 M110 142 L90 154')}`, 0.820, 0.820],
      [`${round(63).replace('ry="17"', 'ry="9"').replace('ry="13"', 'ry="7"')}${wide(137, 0, 9)}${stroke('M78 154 Q92 136 104 148 T126 138')}`, 1.060, 0.960],
      [`${stroke('M48 98 H78 M122 98 H152')}${maw('M72 142 H128 V160 H72 Z')}<path d="M72 151 H128 M86 142 V160 M100 142 V160 M114 142 V160" stroke="#fff" stroke-width="4"/>`, 1.160, 0.880],
      [`${arcs.replace('stroke-width="5"', 'stroke-width="5" transform="rotate(180 100 96)"')}${maw('M84 138 H116 V166 C112 178 88 178 84 166 Z')}<path d="M88 152 C90 146 110 146 112 152 V178 C110 192 90 192 88 178 Z" fill="#ff8ca0" stroke="${ink}" stroke-width="3.400"/>`, 0.940, 1.060],
      [`${wide(63, 0, 3)}${wide(137, 0, 3)}${stroke('M94 146 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0')}`, 0.780, 1.140],
      [`${shut}${stroke('M76 156 Q100 128 124 156')}<path d="M44 114 C36 128 50 130 44 114 Z M156 114 C148 128 162 130 156 114 Z" fill="#5cc0f8" stroke="#1c6ca8" stroke-width="2.400"/>`, 1.060, 0.900],
    ];
    const end = tastes + faces.length * each;
    const show = (art: string, from: number, to: number, keys: readonly Key[]) => { const head = p.prop(svg('0 0 200 200', base + art), mid, tall, tall, headAt); head.style.zIndex = '3'; track(head, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); };
    show(`${round(63)}${round(137)}${stroke('M100 127 V136 Q88 150 78 140 M100 136 Q112 150 122 140')}`, 0, comes + 800, [[200, { r: 0 }, SOFT], [comes + 300, { r: -5 }, SOFT], [comes + 700, { r: 0 }]]);
    show(`${round(63)}${round(137)}${maw('M80 142 C82 132 118 132 120 142 C118 168 82 168 80 142 Z')}${tongue}`, comes + 800, comes + 1150, []);
    show(`${arcs}${stroke('M84 146 Q100 156 116 146')}`, comes + 1150, tastes, [[comes + 1300, { sy: 1 }, SOFT], [comes + 1400, { sy: 0.960, sx: 1.030 }, SOFT], [tastes - 20, { sy: 1, sx: 1 }]]);
    for (const [index, [art, sx, sy]] of faces.entries()) {
      const at = tastes + index * each;
      show(art, at, at + each, [[at + 2, { sx: 1, sy: 1 }, OUT], [at + 110, { sx, sy, r: index % 2 ? 6 : -6 }], ...range(4, (one): Key => [at + 160 + one * 50, { x: one % 2 ? h * 0.008 : -h * 0.008 }]), [at + each - 20, { x: 0 }]]);
      p.say('squeak', at);
    }
    // Then nothing for a moment. Then: is there another one?
    show(`${wide(63, 0, 10)}${wide(137, 0, 10)}${stroke('M90 146 H110')}`, end, end + 900, [[end + 2, { sy: 1 }], [end + 700, { sy: 1 }, SOFT], [end + 860, { sy: 1.030 }]]);
    show(`${arcs}${maw('M72 136 H128 C126 172 74 172 72 136 Z')}${tongue}<circle cx="44" cy="124" r="10" fill="#ff8c8c" opacity="0.600"/><circle cx="156" cy="124" r="10" fill="#ff8c8c" opacity="0.600"/>`, end + 900, 99999, range(7, (one): Key => [end + 950 + one * 260, { r: one % 2 ? 5 : -5, y: one % 2 ? 0 : -h * 0.020 }, SOFT]));
    const drop = (color: string) => svg('0 0 60 60', `<circle cx="30" cy="30" r="25" fill="${color}" stroke="#4c5c0c" stroke-width="3"/><path d="M14 24 C17 15 24 11 32 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.900"/>${range(12, (one) => `<circle cx="${(12 + ((one * 0.755) % 1) * 36).toFixed(1)}" cy="${(12 + ((one * 0.570) % 1) * 36).toFixed(1)}" r="1.900" fill="#fff"/>`).join('')}`);
    const size = tall * 0.170;
    const mouth = headAt - tall * 0.250;
    const candy = p.prop(drop('#b4e83c'), mid, size, size, mouth + size / 2);
    candy.style.zIndex = '5';
    candy.style.transformOrigin = '50% 50%';
    track(candy, [[comes - 300, { x: -w * 0.600, y: h * 0.100, r: -300 }, OUT], [comes + 200, { x: -tall * 0.300, y: -tall * 0.500, r: -60 }, SOFT], [comes + 650, { x: 0, y: -tall * 0.620, r: 0 }, IN], [comes + 1000, { y: 0, s: 1 }], [comes + 1080, { s: 0.300 }], [comes + 1090, { o: 0 }]]);
    for (const one of range(phone ? 8 : 14, (index) => index)) {
      const more = p.prop(drop(SWEETS[one % 5]!), w * ((one + 0.500) / (phone ? 8 : 14)), size * 0.900, size * 0.900, p.floor - h * (one % 2 ? 0.010 : 0.050));
      more.style.zIndex = '6';
      more.style.transformOrigin = '50% 50%';
      const at = end + 1000 + ((one * 5) % 8) * 60;
      track(more, [[at - 1, { y: -h * 1.200, o: 0 }], [at, { o: 1, r: 0 }, IN], [at + 480, { y: 0, r: 160 }, OUT], [at + 620, { y: -h * 0.060, r: 190 }, IN], [at + 760, { y: 0, r: 215 }]]);
    }
    track(rays, [[0, { r: 0, o: 0.450 }], [tastes, { r: 6 }], ...faces.map((_, index): Key => [tastes + index * each + 60, { r: 6 + (index % 2 ? 0 : 16) }, 'steps(1, end)']), [end, { r: 20 }, SOFT], [9900, { r: 50 }]]);
    p.voice('meow1', 300);
    p.say('chomp', comes + 1000);
    p.voice('meow3', tastes + each);
    p.voice('meow5', tastes + each * 5);
    p.say('twang', tastes + each * 3, tastes + each * 8);
    p.voice('meow4', end + 950);
    p.say('tok', ...range(6, (one) => end + 1480 + one * 60));
  }],
  show: { shapes: ['dot', 'drop', 'star'], colors: SWEETS },
};
export default day;
