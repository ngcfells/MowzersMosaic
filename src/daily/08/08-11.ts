/** Play in the Sand Day: tiles run through an hourglass, and when it is turned they are a beach; a cat builds a castle with a cat flap, and the tide politely goes round. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [glass, runs, turns, pours] = [100, 700, 3400, 4100];
    const wide = Math.min(width, height * 0.620);
    const tall = Math.min(height, wide * 1.620);
    // The top half holds all of them; the neck lets a few through at a time.
    const frame = b.prop(svg('0 0 100 162', '<path d="M14 10 H86 C86 50 58 66 56 81 C58 96 86 112 86 152 H14 C14 112 42 96 44 81 C42 66 14 50 14 10 Z" fill="#dff4fc" fill-opacity="0.350" stroke="#5c84a0" stroke-width="3"/><path d="M6 2 H94 V12 H6 Z M6 150 H94 V160 H6 Z" fill="#b87c4c" stroke="#3c2410" stroke-width="2.600"/><path d="M22 20 C24 40 34 52 42 62" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'), b.mid.x, b.mid.y, tall * (100 / 162), tall);
    frame.style.zIndex = '6';
    track(frame, [[glass, { s: 0.600, o: 0 }, OUT], [glass + 400, { s: 1, o: 1 }], [turns, { r: 0 }, SOFT], [turns + 550, { r: 180 }], [pours + 500, { o: 1 }, OUT], [pours + 800, { o: 0, s: 1.150 }]]);
    const half = tall * 0.500;
    // How wide the glass is, at this far from the neck.
    const bulge = (far: number) => (wideAt: number) => wideAt * Math.pow(Math.min(1, Math.max(0.060, far)), 0.750);
    const order = [...b.tiles].sort((one, two) => two.dy - one.dy || Math.abs(one.dx) - Math.abs(two.dx));
    const many = order.length;
    const inside = tall * (72 / 162) * 0.440;
    for (const [index, tile] of order.entries()) {
      const own = b.random();
      const rank = index / many;
      const sand = cover(tile, 'inset:-1px;background:#f0cc84;border-radius:22%', '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="11" cy="12" r="2.600" fill="#d4a454"/><circle cx="27" cy="18" r="2.600" fill="#fce8bc"/><circle cx="16" cy="29" r="2.600" fill="#d4a454"/></svg>');
      track(sand, [[glass + own * 300, { o: 0 }], [glass + own * 300 + 250, { o: 1 }]]);
      // In the upper half: low ones first, at the neck.
      const upFar = 0.120 + rank * 0.780;
      const spread = (((index * 0.618) % 1) - 0.500) * 2;
      const up = { x: spread * bulge(upFar)(inside), y: -upFar * half * 0.880 };
      const through = runs + 250 + rank * 2080;
      // And below, the first at the bottom, in a heap.
      const lowFar = 0.900 - rank * 0.560;
      const low = { x: spread * bulge(lowFar)(inside) * (1 - rank * 0.350), y: lowFar * half * 0.960 };
      const small = 0.300 + own * 0.080;
      // Turned over, they are at the top again; and this time nobody holds them back: out they go, flat, as a beach.
      const beach = { x: spread * b.view.width * 0.600, y: height / 2 - b.size * (0.200 + own * 1.600) };
      track(tile.el, [
        [glass + 100, { x: 0, y: 0, s: 1 }, SOFT], [runs, { x: up.x - tile.dx, y: up.y - tile.dy, s: small, r: own * 90 }],
        [through - 60, {}, IN], [through + 60, { x: spread * 2 - tile.dx, y: -tile.dy }, IN], [through + 330, { x: low.x - tile.dx, y: low.y - tile.dy, r: own * 200 }],
        [turns, {}, SOFT],
        ...range(5, (step): Key => { const a = ((step + 1) / 5) * Math.PI; return [turns + (step + 1) * 110, { x: low.x * Math.cos(a) - low.y * Math.sin(a) - tile.dx, y: low.x * Math.sin(a) + low.y * Math.cos(a) - tile.dy }]; }),
        [pours + (1 - rank) * 300, {}, IN], [pours + (1 - rank) * 300 + 500, { x: beach.x - tile.dx, y: beach.y - tile.dy, s: 0.800 }], [5200, {}, IN], [5560, { y: beach.y - tile.dy + b.view.height * 0.500 }],
      ]);
    }
    b.say('swish', turns + 100);
    b.say('snow', runs + 300, runs + 1000, runs + 1700);
    b.say('splash', pours + 500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#7cd0f4, #e0f6fc 60%)');
    const L = '#5c3c14';
    const S = `stroke="${L}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"`;
    const sea = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 ${range(10, () => 'q10 -8 20 0 t20 0').join(' ')} V60 H0 Z" fill="#3ca4d4"/><path d="M0 24 ${range(10, () => 'q10 -6 20 0 t20 0').join(' ')}" fill="none" stroke="#b4e8f8" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.300, h * 0.300, p.floor - h * 0.200);
    track(sea, range(14, (one): Key => [one * 750, { x: one % 2 ? h * 0.030 : -h * 0.030 }, SOFT]));
    const sand = p.prop('', mid, w, h * 0.260);
    sand.style.background = 'linear-gradient(#f8dca0, #ecc47c)';
    const k = phone ? 0.840 : 1;
    const x = mid + (phone ? h * 0.110 : h * 0.140);
    const foot = p.floor - h * 0.090;
    const [digs, each] = [500, 760];
    const [tide, naps] = [5900, 7700];
    // Bucket by bucket. The builder knows exactly what it is to be, and for whom.
    const tower = (tall: number, flag: string) => svg(`0 0 60 ${tall}`, `<path d="M6 ${tall - 2} L10 22 H50 L54 ${tall - 2} Z" fill="#f0c880" ${S}/><path d="M6 24 V6 H16 V13 H25 V6 H35 V13 H44 V6 H54 V24 Z" fill="#f4d498" ${S}/><path d="M26 40 C26 32 34 32 34 40 V48 H26 Z" fill="#a87c3c"/><path d="M14 ${tall - 14} h8 M36 ${tall - 24} h9" stroke="#d0a050" stroke-width="3" stroke-linecap="round"/>${flag ? `<path d="M30 8 V-24" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path d="M30 -24 L50 -17 L30 -10 Z" fill="${flag}" ${S}/>` : ''}`).replace('<svg ', '<svg overflow="visible" ');
    const wall = svg('0 0 120 66', `<path d="M4 64 V16 H4 V6 H16 V14 H28 V6 H40 V14 H52 V6 H66 V14 H78 V6 H90 V14 H102 V6 H116 V64 Z" fill="#f4d090" ${S}/><path d="M34 64 V42 C34 18 86 18 86 42 V64 Z" fill="#7c5424" ${S}/><path d="M12 26 h12 M96 30 h12 M10 48 h14 M98 50 h10" stroke="#d0a050" stroke-width="3" stroke-linecap="round"/>`);
    const parts = [
      { art: tower(90, ''), dx: -0.190, wide: 0.130, tall: 0.195, order: '4' }, { art: tower(90, ''), dx: 0.190, wide: 0.130, tall: 0.195, order: '4' },
      { art: tower(130, '#e8504c'), dx: -0.075, wide: 0.120, tall: 0.300, order: '3' }, { art: tower(130, '#3c8cd0'), dx: 0.075, wide: 0.120, tall: 0.300, order: '3' },
      { art: wall, dx: 0, wide: 0.300, tall: 0.165, order: '5' },
    ];
    for (const [index, { art, dx, wide, tall, order }] of parts.entries()) {
      const at = digs + 380 + index * each;
      const part = p.prop(art, x + h * dx * k, h * wide * k, h * tall * k, foot);
      part.style.zIndex = order;
      track(part, [[at, { sy: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 170, { sy: 1.120, sx: 0.950 }, SOFT], [at + 310, { sy: 1, sx: 1 }]]);
      p.say('thud', at);
      const bucket = p.prop(svg('0 0 50 50', `<path d="M10 4 H40 L46 40 H4 Z" fill="#e8504c" ${S}/><path d="M4 40 H46 V46 H4 Z" fill="#ff8c84" ${S}/><path d="M19 18 h12 M18 28 h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`), x + h * dx * k, h * 0.130 * k, h * 0.130 * k, foot);
      bucket.style.zIndex = '7';
      track(bucket, [[at - 330, { x: -h * 0.160, y: -h * 0.050, r: -150, o: 0 }], [at - 329, { o: 1 }, OUT], [at - 120, { x: 0, y: -h * 0.120, r: 0 }, IN], [at, { y: 0 }, OUT], [at + 160, { y: -h * tall * 1.050 }], [at + 230, { y: -h * tall * 1.150, o: 1 }], [at + 280, { o: 0 }]]);
    }
    // The flap is the last thing. It swings. It is tried out at once.
    const flapAt = digs + 380 + 5 * each;
    const flap = p.prop(svg('0 0 52 46', `<path d="M3 44 V22 C3 -4 49 -4 49 22 V44 Z" fill="#fff4e0" ${S}/><path d="M26 34 C32 34 34 29 31 27 C28 25 24 25 21 27 C18 29 20 34 26 34 Z M17 22 a2.600 3.400 0 1 0 0.100 0 M26 18 a2.600 3.400 0 1 0 0.100 0 M35 22 a2.600 3.400 0 1 0 0.100 0" fill="#e8504c"/>`), x, h * 0.128 * k, h * 0.113 * k, foot);
    flap.style.zIndex = '6';
    flap.style.transformOrigin = '50% 4%';
    track(flap, [[flapAt - 200, { y: -h * 0.300, o: 0 }], [flapAt - 199, { o: 1 }, IN], [flapAt, { y: 0 }, OUT], [flapAt + 120, { sy: 0.700 }, SOFT], [flapAt + 300, { sy: 1 }], [naps - 300, { sy: 1 }, SOFT], [naps - 100, { sy: 0.200 }], [naps + 250, { sy: 0.200 }, SOFT], [naps + 400, { sy: 1 }, SOFT], [naps + 520, { sy: 0.750 }, SOFT], [naps + 660, { sy: 1 }]]);
    const tall = h * 0.300 * (phone ? 0.900 : 1);
    const coat = catCoat(MOWZER);
    const spade = '<path d="M46 42 L56 14" stroke="#5c3c14" stroke-width="5" stroke-linecap="round"/><path d="M46 42 L56 14" stroke="#ffd84c" stroke-width="2.600" stroke-linecap="round"/><path d="M40 38 L52 43 L46 58 C40 60 34 56 35 51 Z" fill="#3c8cd0" stroke="#143454" stroke-width="1.800" stroke-linejoin="round"/>';
    const hat = '<path d="M3 11 C10 5 40 5 47 11 C40 16 10 16 3 11 Z M13 9 C13 -4 37 -4 37 9 Z" fill="#fff0b0" stroke="#6c4c14" stroke-width="1.700" stroke-linejoin="round"/><path d="M13 7 C20 10 30 10 37 7" fill="none" stroke="#e8504c" stroke-width="2.600"/>';
    const builder = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${hat}${catHold(coat, spade, [[1, [51, 28]]])}</svg>`), x - h * (phone ? 0.310 : 0.440), tall * 0.780, tall, p.floor - h * 0.050);
    builder.style.zIndex = '6';
    track(builder, [...range(5, (one): Key[] => { const at = digs + 380 + one * each; return [[at - 330, { r: 0 }, OUT], [at - 200, { r: -7 }, IN], [at, { r: 9 }, SOFT], [at + 200, { r: 0 }]]; }).flat(), [tide + 300, { r: 0 }, SOFT], [tide + 700, { r: 0 }], [naps - 900, { r: 0 }], [naps - 899, { o: 1 }, OUT], ...range(4, (step): Key => [naps - 780 + step * 110, { x: ((step + 1) / 4) * h * (phone ? 0.150 : 0.260), y: step % 2 ? 0 : -h * 0.020 }, SOFT]), [naps - 330, { sx: 0.700, sy: 0.700, x: h * (phone ? 0.290 : 0.410) }], [naps - 300, { o: 0 }]]);
    const inhabitant = p.prop(`<svg viewBox="0 0 50 34" aria-hidden="true" overflow="hidden" style="display:block;width:100%;height:100%">${catSitSvg(0, 'happy').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`, x, h * 0.120 * k, h * 0.082 * k, foot);
    inhabitant.style.zIndex = '6';
    track(inhabitant, [[naps + 250, { y: h * 0.030, o: 0 }], [naps + 260, { o: 0 }], [naps + 900, { o: 0 }], [naps + 901, { o: 1 }, OUT], [naps + 1150, { y: 0 }, SOFT], [9400, { r: 0 }, SOFT], [9650, { r: 6 }]]);
    track(flap.firstElementChild!, [[naps + 880, { sy: 1 }], [naps + 960, { sy: 0 }]]);
    // In comes the sea; sees; lifts its hem; excuse me.
    const wave = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path class="water" fill="#5cbce4" stroke="#fff" stroke-width="7" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.040, h * 0.260, p.floor + h * 0.010);
    wave.style.zIndex = '2';
    const cx = 200 + ((x - mid) / (w * 1.040)) * 400;
    const gap = ((h * 0.360) / (w * 1.040)) * 400;
    const shape = (level: number, open: number) => `M-10 110 V${level} C${cx - gap * 1.500} ${level - 6} ${cx - gap * 1.200} ${level} ${cx - gap * (0.200 + open * 0.800)} ${level} C${cx - gap * open} ${level + 60 * open} ${cx - gap * 0.500 * open} ${level + 86 * open} ${cx} ${level + 86 * open} C${cx + gap * 0.500 * open} ${level + 86 * open} ${cx + gap * open} ${level + 60 * open} ${cx + gap * (0.200 + open * 0.800)} ${level} C${cx + gap * 1.200} ${level} ${cx + gap * 1.500} ${level - 6} 410 ${level} V110 Z`;
    const css = (level: number, open: number) => `path("${shape(level, open)}")`;
    const water = wave.querySelector<SVGPathElement>('.water')!;
    water.setAttribute('d', shape(104, 0));
    water.animate([{ d: css(104, 0) }, { d: css(70, 0), offset: 0.180 }, { d: css(66, 0.200), offset: 0.300 }, { d: css(20, 1), offset: 0.600 }, { d: css(26, 1), offset: 0.750 }, { d: css(18, 1), offset: 0.880 }, { d: css(24, 1) }] as Keyframe[], { delay: tide, duration: 10000 - tide, easing: 'ease-in-out', fill: 'both' });
    p.say('splash', tide + 200, tide + 1500);
    p.say('cheep', 1200, 3700);
    p.say('tok', flapAt);
    p.say('squeak', naps - 200, naps + 950);
    p.voice('trill1', flapAt + 200);
    p.voice('purr', naps + 1200);
    p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ffe05c"/></svg>', mid - Math.min(w * 0.340, h * 0.700), h * 0.160, h * 0.160, p.floor - h * 0.700);
  }],
  show: { shapes: ['star', 'drop', 'dot'], colors: ['#f0cc84', '#e8504c', '#3ca4d4', '#fff'] },
};
export default day;
