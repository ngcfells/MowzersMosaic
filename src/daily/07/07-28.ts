/** Nature Conservation Day: a fence is taken out post by post, and the meadow walks in over the tiles; animals step back into an empty picture, each bringing its own piece of landscape. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [builds, pulls, grows, goes] = [100, 1000, 1500, 4500];
    const posts = Math.max(4, Math.min(7, Math.round(width / 60)));
    const each = 1700 / posts;
    // Bare ground first, with a fence round nothing in particular.
    for (const tile of b.tiles) {
      const own = b.random();
      const earth = cover(tile, `inset:-1px;background:${own < 0.500 ? '#c4a47c' : '#bc9c74'}`);
      track(earth, [[builds + own * 300, { o: 0 }], [builds + 250 + own * 300, { o: 1 }]]);
      const part = (tile.x - left) / width;
      const at = grows + part * 1700 + own * 260 + Math.abs(tile.y - b.mid.y) * 0.300;
      const flower = own < 0.340 ? `<g transform="translate(${(12 + own * 40).toFixed(0)} 13)">${range(5, (one) => `<circle cx="${(Math.cos(one * 1.257) * 5).toFixed(1)}" cy="${(Math.sin(one * 1.257) * 5).toFixed(1)}" r="3.600" fill="${['#fff', '#ff8cb0', '#ffd84c', '#a08cf0'][Math.floor(own * 100) % 4]!}"/>`).join('')}<circle r="2.800" fill="#ffb02c"/></g>` : '';
      const meadow = cover(tile, `inset:-1px;background:${(tile.row + tile.col) % 2 ? '#74bc54' : '#68b04c'};overflow:visible`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M6 38 C5 26 4 20 1 14 M12 38 C12 26 13 18 15 10 M20 38 C20 28 18 20 17 14 M27 38 C27 26 30 20 33 13 M34 38 C34 30 36 26 39 21" fill="none" stroke="#3c8434" stroke-width="3.400" stroke-linecap="round"/>${flower}</svg>`);
      meadow.style.transformOrigin = '50% 100%';
      track(meadow, [[at, { sy: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 220, { sy: 1.250 }, SOFT], [at + 380, { sy: 1 }]]);
      // One wind goes over it, and it lies down, and is somewhere else.
      const wind = goes + part * 450 + own * 80;
      track(tile.el, [[at - 60, { y: 0 }, OUT], [at + 100, { y: -b.size * 0.140 }, SOFT], [at + 260, { y: 0, r: 0 }], [Math.max(at + 261, wind), { x: 0, r: 0, s: 1 }, SOFT], [wind + 160, { r: 14 }, IN], [wind + 560, { x: b.view.width * 0.400 + width * 0.500, y: -b.size * (1 + own * 3), r: 60, s: 0.500, o: 1 }], [wind + 570, { o: 0 }]]);
    }
    const tall = Math.min(height * 0.360, 180);
    const wide = Math.max(12, width * 0.050);
    const y = b.mid.y + height * 0.060;
    for (const one of range(posts, (index) => index)) {
      const x = left + ((one + 0.500) / posts) * width;
      const post = b.prop(svg('0 0 30 120', '<path d="M5 14 L15 3 L25 14 V117 H5 Z" fill="#a87c4c" stroke="#3c2410" stroke-width="3" stroke-linejoin="round"/><path d="M12 24 V60 M18 40 V96 M11 78 V106" stroke="#7c5430" stroke-width="2.600" stroke-linecap="round"/>'), x, y, tall * 0.250, tall);
      post.style.zIndex = '6';
      const out = pulls + one * each;
      track(post, [[builds, { y: -height, o: 1 }, IN], [builds + 350 + one * 40, { y: 0 }, OUT], [builds + 430 + one * 40, { sy: 0.940 }], [builds + 520 + one * 40, { sy: 1 }], [out, { r: 0 }, SOFT], [out + 90, { r: 6 }], [out + 180, { r: -6 }], [out + 270, { r: 0, y: 0 }, OUT], [out + 420, { y: -tall * 0.700 }, IN], [out + 950, { y: b.view.height * 0.800, x: one % 2 ? 60 : -60, r: one % 2 ? 160 : -160 }]]);
      if (one < posts - 1) for (const level of [-0.220, 0.120]) {
        const long = width / posts;
        const wire = b.prop('<svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 Q50 14 100 10" fill="none" stroke="#54585c" stroke-width="2.600" vector-effect="non-scaling-stroke"/><path d="M28 5 L34 17 M34 5 L28 17 M66 6 L72 18 M72 6 L66 18" stroke="#54585c" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>', x + long / 2, y + tall * level, long, wide);
        wire.style.zIndex = '5';
        wire.style.transformOrigin = '100% 50%';
        track(wire, [[builds + 500, { o: 0 }], [builds + 650, { o: 1 }], [out + 250, { r: 0, sx: 1 }, OUT], [out + 420, { sx: 0.300, r: 40 }, IN], [out + 600, { sx: 0.050, o: 0 }]]);
      }
      b.say('tok', builds + 350 + one * 40);
      b.say('pop', out + 280);
    }
    b.say('gust', goes, goes + 400);
    b.say('cheep', 2600, 3300, 3900);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // An empty picture in a frame. Whoever hung it up has gone.
    p.sky('#f8f4e8');
    const sky = p.sky('linear-gradient(#8cd0f0, #e4f4dc)');
    sky.style.isolation = 'isolate';
    const span = Math.min(w, h * 1.700);
    const L = '#3c2c20';
    const S = `stroke="${L}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"`;
    const legs = (color: string, d: string) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
    const deer = svg('0 0 120 130', `${legs('#b87c48', 'M34 82 V122 M46 84 V122 M74 84 V122 M86 82 V122')}<path d="M88 24 C80 18 80 8 84 2 M88 24 C94 14 92 8 96 2 M80 14 L72 8 M97 26 C102 16 110 14 116 6 M106 14 L104 4" fill="none" stroke="#7c5430" stroke-width="4" stroke-linecap="round"/><path d="M26 66 C22 56 36 52 52 53 C66 54 74 50 80 40 L86 28 C92 20 102 22 106 30 L116 38 C116 44 108 46 102 44 L96 62 C96 78 90 88 78 90 C60 92 44 92 34 88 C28 84 26 76 26 66 Z" fill="#c88c54" ${S}/><circle cx="42" cy="66" r="3" fill="#fff0d8"/><circle cx="54" cy="62" r="3" fill="#fff0d8"/><circle cx="52" cy="74" r="3" fill="#fff0d8"/><circle cx="66" cy="68" r="3" fill="#fff0d8"/><path d="M26 64 C18 60 18 70 24 74" fill="#fff" ${S}/><circle cx="101" cy="33" r="2.600" fill="#17120f"/>`);
    const heron = svg('0 0 90 130', `<path d="M38 84 V124 M48 84 V124 M38 124 H48 M48 124 H58" stroke="#c8903c" stroke-width="4" stroke-linecap="round"/><path d="M8 82 C14 58 40 50 54 58 C62 52 50 40 52 28 C54 14 68 12 74 20 L88 24 L74 28 C66 30 66 40 68 50 C72 72 58 90 38 90 C24 90 14 88 8 82 Z" fill="#a8b8c8" ${S}/><path d="M12 82 C22 68 40 64 52 70 C46 84 26 88 12 82 Z" fill="#6c7c94" ${S}/><path d="M73 20 L89 24 L74 28 Z" fill="#ffb03c" ${S}/><path d="M66 17 C58 12 50 14 44 10" fill="none" stroke="#24303c" stroke-width="4" stroke-linecap="round"/><circle cx="68" cy="21" r="2.400" fill="#17120f"/>`);
    const hedgehog = svg('0 0 80 50', `<path d="M8 42 C2 20 20 6 38 7 C54 8 62 20 64 32 C66 40 60 45 54 45 H14 C11 45 9 44 8 42 Z" fill="#7c5c44" ${S}/><path d="M14 34 L6 26 M18 24 L10 16 M28 18 L22 8 M38 16 L36 5 M48 20 L52 9 M24 34 L18 28 M34 30 L28 22 M44 32 L42 22" stroke="#4c3424" stroke-width="3" stroke-linecap="round"/><path d="M50 26 C60 24 70 32 77 38 C74 45 62 46 50 45 C46 38 46 30 50 26 Z" fill="#e8c8a0" ${S}/><circle cx="60" cy="34" r="2.400" fill="#17120f"/><circle cx="77" cy="38" r="3" fill="#17120f"/>`);
    const bear = svg('0 0 130 100', `${legs('#6c4c34', 'M30 74 V92 M48 76 V92 M80 76 V92 M98 74 V92').replaceAll('stroke-width="9"', 'stroke-width="18"').replaceAll('stroke-width="5"', 'stroke-width="13"')}<path d="M14 62 C10 36 36 24 60 28 C74 30 82 24 90 18 C88 10 98 6 102 13 C112 12 118 20 120 28 L127 34 C128 42 120 46 112 46 C108 66 100 80 80 82 H36 C22 82 16 74 14 62 Z" fill="#7c5840" ${S}/><circle cx="108" cy="26" r="2.800" fill="#17120f"/><ellipse cx="124" cy="34" rx="4" ry="3.400" fill="#17120f"/>`);
    const lynx = svg('0 0 60 50', `<path d="M8 40 C2 24 14 14 28 16 L32 8 L38 15 L46 8 L47 19 C54 24 54 34 46 38 L44 46 H12 C10 46 8 43 8 40 Z" fill="#d8743c" ${S}/><path d="M38 28 C44 24 52 28 53 33 C49 38 40 38 38 28 Z" fill="#fff" stroke="none"/><circle cx="41" cy="24" r="2.200" fill="#17120f"/><circle cx="53" cy="31" r="2.400" fill="#17120f"/><path d="M8 40 C-6 40 -4 20 4 18 C10 24 8 34 14 42 Z" fill="#d8743c" ${S}/><path d="M4 18 C0 20 -2 25 -1 29 C4 28 7 25 7 23 Z" fill="#fff"/>`).replace('<svg ', '<svg overflow="visible" ');
    // Who comes, with what, and what of it was missed most.
    const hillArt = (color: string, line: string) => `<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C30 20 70 4 104 4 C140 4 172 24 200 60 Z" fill="${color}" stroke="${line}" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg>`;
    const pine = (tall: number, tint: string) => `<path d="M0 0 V-${tall * 0.300}" stroke="#5c3c20" stroke-width="7"/><path d="M0 -${tall} L${tall * 0.260} -${tall * 0.520} H${tall * 0.140} L${tall * 0.340} -${tall * 0.180} H-${tall * 0.340} L-${tall * 0.140} -${tall * 0.520} H-${tall * 0.260} Z" fill="${tint}" stroke="#143c1c" stroke-width="2.600" stroke-linejoin="round"/>`;
    const woods = svg('0 0 200 130', `<g transform="translate(34 128)">${pine(96, '#3c8444')}</g><g transform="translate(78 126)">${pine(120, '#2c7038')}</g><g transform="translate(124 128)">${pine(104, '#3c8444')}</g><g transform="translate(166 126)">${pine(84, '#4c9450')}</g>`);
    const lake = svg('0 0 200 60', '<ellipse cx="100" cy="32" rx="96" ry="26" fill="#4ca8d8" stroke="#1c5c84" stroke-width="3"/><path d="M40 28 q8 -5 16 0 t16 0 M110 40 q8 -5 16 0 t16 0 M96 20 q8 -5 16 0" fill="none" stroke="#d4f0fc" stroke-width="3.400" stroke-linecap="round"/><path d="M178 34 C176 20 182 8 180 -2 M188 36 C190 24 186 16 192 6" fill="none" stroke="#3c7c34" stroke-width="4" stroke-linecap="round"/><path d="M180 -2 V12" stroke="#7c4c28" stroke-width="8" stroke-linecap="round"/>').replace('<svg ', '<svg overflow="visible" ');
    const berries = svg('0 0 100 60', `<path d="M8 56 C-4 40 10 24 22 28 C26 8 52 6 58 22 C74 12 92 26 86 40 C98 46 94 58 86 57 Z" fill="#5cac4c" stroke="#24541c" stroke-width="2.800"/>${[[24, 40], [40, 26], [52, 42], [70, 32], [76, 48], [36, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.600" fill="#e8405c" stroke="#6c0c20" stroke-width="1.600"/>`).join('')}`);
    const peaks = '<svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 L70 26 L112 78 L176 6 L300 120 Z" fill="#8c98b8" stroke="#3c4868" stroke-width="2.600" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M70 26 L50 52 L64 48 L74 58 L88 48 Z M176 6 L148 38 L166 34 L178 48 L194 32 L206 34 Z" fill="#fff"/></svg>';
    const [first, beat] = [700, 1500];
    const sceneries: readonly { art: string; size: readonly [number, number]; from: 1 | -1; x: number; foot: number; order: string; land: string; piece: readonly [number, number, number, number]; pieceOrder: string }[] = [
      { art: bear, size: [0.330, 0.254], from: -1, x: phone ? -0.200 : -0.290, foot: 0.190, order: '5', land: peaks, piece: [0, 1.150, 0.470, 0.330], pieceOrder: '1' },
      { art: deer, size: [0.277, 0.300], from: 1, x: phone ? 0.270 : 0.300, foot: 0.200, order: '5', land: woods, piece: [phone ? 0.250 : 0.330, 0.500, 0.325, 0.290], pieceOrder: '3' },
      { art: heron, size: [0.180, 0.260], from: -1, x: phone ? 0.020 : -0.040, foot: 0.115, order: '7', land: lake, piece: [phone ? 0.030 : 0.030, 0.460, 0.138, 0.050], pieceOrder: '6' },
      { art: hedgehog, size: [0.150, 0.094], from: -1, x: phone ? -0.330 : -0.330, foot: 0.040, order: '9', land: berries, piece: [phone ? -0.400 : -0.420, 0.190, 0.114, 0.050], pieceOrder: '8' },
      { art: lynx, size: [0.170, 0.142], from: 1, x: phone ? 0.350 : 0.250, foot: 0.030, order: '9', land: '', piece: [0, 0, 0, 0], pieceOrder: '8' },
    ];
    const ground = p.prop(hillArt('#8ccc6c', '#3c7c34'), mid, w * 1.500, h * 0.420, p.floor + h * 0.020);
    ground.style.zIndex = '2';
    track(ground, [[first - 200, { sy: 0 }, OUT], [first + 1000, { sy: 1 }]]);
    track(sky, [[first + 300, { o: 0 }, SOFT], [first + beat * 2, { o: 1 }]]);
    for (const [index, { art, size, from, x, foot, order, land, piece, pieceOrder }] of sceneries.entries()) {
      const at = first + index * beat * 0.920;
      const steps = 6;
      const one = p.prop(art, mid + span * x, h * size[0], h * size[1], p.floor - h * foot);
      one.style.zIndex = order;
      const start = from * (w * 0.500 + h * size[0]) - span * x;
      const flip = from > 0 ? -1 : 1;
      // It stops where the picture has a hole just its size, and what it has brought unrolls behind it.
      track(one, [[at, { x: start, sx: flip }], ...range(steps, (step): Key => [at + (step + 1) * 170, { x: start * (1 - (step + 1) / steps), y: step % 2 ? 0 : -h * 0.018, r: step % 2 ? 3 : -3 }, SOFT]), [at + 1150, { y: 0, r: 0 }], [at + 1300, { sx: flip }], ...(index === 0 ? [[at + 1450, { sx: 1 }] as Key] : []), [8300, { y: 0 }, OUT], [8450 + index * 60, { y: -h * 0.030 }, IN], [8600 + index * 60, { y: 0 }]]);
      if (land) {
        const thing = p.prop(land, piece[0] ? mid + span * piece[0] : mid, index === 0 ? w * piece[1] : h * piece[1], h * piece[2], p.floor - h * piece[3]);
        thing.style.zIndex = pieceOrder;
        track(thing, [[at + 550, { sy: 0, sx: 0.600, o: 0 }], [at + 551, { o: 1 }, OUT], [at + 900, { sy: 1.120, sx: 1.040 }, SOFT], [at + 1150, { sy: 1, sx: 1 }]]);
      }
      p.say('stomp', at + 200, at + 540);
      p.say('pop', at + 620);
    }
    // The last is the smallest. It has brought the bees.
    const bees = first + 4 * beat * 0.920 + 900;
    for (const one of range(phone ? 5 : 9, (index) => index)) { const bee = p.prop(svg('0 0 30 24', '<ellipse cx="13" cy="7" rx="6" ry="5" fill="#fff" stroke="#5c6c7c" stroke-width="1.400"/><ellipse cx="20" cy="7" rx="5" ry="4.500" fill="#fff" stroke="#5c6c7c" stroke-width="1.400"/><ellipse cx="16" cy="15" rx="10" ry="7" fill="#ffc82c" stroke="#3c2408" stroke-width="2"/><path d="M13 9 V21 M18 9 V21" stroke="#3c2408" stroke-width="2.600"/>'), mid + span * (0.250 - ((one * 0.755) % 1) * 0.600), h * 0.050, h * 0.040, p.floor - h * (0.180 + ((one * 0.570) % 1) * 0.260)); bee.style.zIndex = '10'; const at = bees + one * 90; track(bee, [[at, { x: span * 0.500, y: h * 0.100, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 700, { x: 0, y: 0 }, SOFT], ...range(4, (step): Key => [at + 950 + step * 260, { x: step % 2 ? h * 0.020 : -h * 0.020, y: step % 2 ? -h * 0.016 : h * 0.010 }, SOFT])]); }
    const sun = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffdc6c"/></svg>', mid - span * (phone ? 0.260 : 0.330), h * 0.150, h * 0.150, p.floor - h * 0.720);
    track(sun, [[bees, { y: h * 0.300, o: 0 }, OUT], [bees + 900, { y: 0, o: 1 }]]);
    p.say('cheep', 3600, 5200, 7400, 8800);
    p.say('splash', first + 2 * beat * 0.920 + 650);
    p.say('hum', bees + 200);
    p.say('fife', bees + 400);
  }],
  show: { shapes: ['leaf', 'flower', 'dot'], colors: ['#74bc54', '#ffd84c', '#4ca8d8', '#ff8cb0'] },
};
export default day;
