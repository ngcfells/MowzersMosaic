/** International Artist Day: the tiles turn to cones and cubes with both eyes on one side, and step off the canvas; a cat splashes, drips, tears it up and starts again, and in the bin is a masterpiece. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#38302c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const EYES = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="5.500" fill="#fff" stroke="${L}" stroke-width="2.200"/><circle cx="${x + 2}" cy="${y}" r="2.200" fill="${L}"/><circle cx="${x + 4}" cy="${y + 11}" r="4.500" fill="#fff" stroke="${L}" stroke-width="2.200"/><circle cx="${x + 6}" cy="${y + 11}" r="2" fill="${L}"/>`;
const SOLIDS = [
  `<path d="M8 20 L30 8 L52 20 L30 32 Z" fill="#fcdc8c" ${S}/><path d="M8 20 L30 32 V54 L8 42 Z" fill="#e8a43c" ${S}/><path d="M52 20 L30 32 V54 L52 42 Z" fill="#b4642c" ${S}/>${EYES(35, 32)}`,
  `<path d="M30 6 L52 46 C46 56 14 56 8 46 Z" fill="#5c9cc8" ${S}/><path d="M30 6 L52 46 C48 51 40 53 32 53 Z" fill="#345c8c" ${S}/>${EYES(32, 30)}`,
  `<circle cx="30" cy="30" r="23" fill="#e8745c" ${S}/><path d="M34 7.500 C60 14 60 46 34 52.500 C44 40 44 20 34 7.500 Z" fill="#a43c3c"/>${EYES(34, 22)}`,
  `<path d="M12 14 V46 C16 56 44 56 48 46 V14 Z" fill="#8cb474" ${S}/><path d="M34 20 V52 C42 52 47 49 48 46 V14 Z" fill="#54804c"/><ellipse cx="30" cy="14" rx="18" ry="7" fill="#c4dca4" ${S}/>${EYES(33, 28)}`,
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [frames, turns, steps, folds] = [80, 700, 2300, 4800];
    const rim = Math.min(26, width * 0.060);
    const frame = b.prop('', b.mid.x, b.mid.y, width + rim * 1.600, height + rim * 1.600);
    frame.style.cssText += `;border:${rim.toFixed(0)}px solid #c8945c;outline:3px solid ${L};box-shadow:inset 0 0 0 3px ${L};box-sizing:border-box;background:#fcf4e0;z-index:1`;
    const legs = b.prop(svg('0 0 200 100', `<path d="M56 0 L26 98 M144 0 L174 98" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M56 0 L26 96 M144 0 L174 96" stroke="#a8703c" stroke-width="9" stroke-linecap="round"/>`), b.mid.x, bottom + width * 0.240, width, width * 0.500, true);
    legs.style.zIndex = '0';
    for (const el of [frame, legs]) track(el, [[frames, { y: b.view.height, o: 1 }, OUT], [frames + 480, { y: 0 }], [folds, { y: 0 }, IN], [folds + 550, { y: b.view.height }]]);
    const most = Math.max(...b.tiles.map((tile) => tile.row)) + 1;
    for (const tile of b.tiles) {
      const own = b.random();
      const solid = cover(tile, 'inset:0', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true">${SOLIDS[(tile.row * 3 + tile.col * 2 + (own > 0.700 ? 1 : 0)) % 4]!}</svg>`);
      const at = turns + own * 900;
      track(solid, [[at, { o: 0, s: 0.300, r: -90 }], [at + 1, { o: 1 }, OUT], [at + 260, { s: 1.150, r: 8 }, SOFT], [at + 400, { s: 1, r: 0 }]]);
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at, duration: 160, fill: 'both' }));
      // The lowest row goes first. A step over a frame is not hard, but nobody had thought of it.
      const go = steps + (most - 1 - tile.row) * (1500 / most) + own * 160;
      const edge = bottom - tile.y;
      const side = Math.sign(tile.x - left - width / 2) || 1;
      track(tile.el, [[go, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [go + 90, { sy: 0.800 }, OUT], [go + 300, { sy: 1.080, y: -b.size * 0.500, s: 1.120, r: side * 8 }, IN], [go + 620, { y: edge * 0.900, s: 1.250, x: side * width * 0.030 }], [go + 680, { sy: 0.820 }, OUT], [go + 860, { sy: 1, y: edge * 0.900 - b.size * 0.700, x: side * width * 0.080 }, IN], [go + 1280, { y: edge + b.view.height * 0.600, x: side * width * 0.200, r: side * 50 }]]);
      tile.el.style.zIndex = String(3 + tile.row);
    }
    b.say('swish', frames + 100);
    b.say('tok', frames + 480);
    b.say('pop', ...range(8, (one) => turns + 150 + one * 130));
    b.say('hop', ...range(8, (one) => steps + 150 + one * 190));
    b.say('stomp', folds + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#e4e8e8, #f8f0e0 80%)');
    p.prop('', mid, w * 1.020, h * 0.160).style.cssText += `;background:#c89c6c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const pane = p.prop(svg('0 0 100 120', `<path d="M4 4 H96 V116 H4 Z" fill="#bcdcec" ${S}/><path d="M4 90 L30 66 L52 84 L74 60 L96 80 V116 H4 Z" fill="#94b48c"/><path d="M50 4 V116 M4 60 H96" ${S}/>`), phone ? w * 0.140 : mid - h * 0.780, h * 0.320, h * 0.384, p.floor - h * 0.480);
    pane.style.zIndex = '1';
    // Easel and sheet; whatever goes wrong goes wrong here.
    const cw = h * (phone ? 0.400 : 0.440);
    const ch = cw * 1.080;
    const foot = p.floor - h * 0.340;
    const easel = p.prop(svg('0 0 120 200', `<path d="M60 4 V134 M34 30 L10 196 M86 30 L110 196" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M60 4 V134 M34 30 L10 195 M86 30 L110 195" stroke="#a8703c" stroke-width="5" stroke-linecap="round"/><path d="M6 132 H114 V142 H6 Z" fill="#c8945c" ${S}/>`), mid, h * 0.540, h * 0.900, p.floor - h * 0.040);
    easel.style.zIndex = '2';
    const starts = [250, 2150, 4050];
    const splat = (x: number, y: number, s: number, tone: string) => `<g class="mark" style="transform-origin:${x}px ${y}px"><path transform="translate(${x} ${y}) scale(${s})" d="M0 -16 C5 -24 9 -12 8 -9 C18 -16 22 -6 12 -2 C24 2 18 12 9 8 C12 20 2 22 0 11 C-6 24 -14 16 -8 7 C-22 10 -22 -2 -11 -3 C-20 -12 -10 -18 -6 -9 C-6 -14 -3 -20 0 -16 Z" fill="${tone}"/></g>`;
    const drip = (x: number, long: number, tone: string) => `<g class="mark" style="transform-origin:${x}px 0px"><path d="M${x - 5} 0 V${long} C${x - 6} ${long + 10} ${x + 6} ${long + 10} ${x + 5} ${long} V0 Z" fill="${tone}"/></g>`;
    const block = (x: number, y: number, a: number, c: number, tone: string) => `<g class="mark" style="transform-origin:${x + a / 2}px ${y + c / 2}px"><path d="M${x} ${y} h${a} v${c} h${-a} Z" fill="${tone}" stroke="${L}" stroke-width="4"/></g>`;
    const works = [
      [splat(30, 32, 1.200, '#e8545c'), splat(72, 40, 1.400, '#4c8cd0'), splat(44, 76, 1.500, '#fcc43c'), splat(80, 84, 0.900, '#54a86c'), splat(22, 88, 0.700, '#9c6cc4')],
      [drip(16, 50, '#4c8cd0'), drip(32, 84, '#e8545c'), drip(49, 38, '#fcc43c'), drip(66, 72, '#54a86c'), drip(84, 56, '#9c6cc4')],
      [block(8, 8, 40, 30, '#e8545c'), block(56, 10, 34, 50, '#fcc43c'), block(12, 48, 30, 48, '#4c8cd0'), block(54, 70, 38, 28, '#54a86c')],
    ];
    const binX = phone ? mid + w * 0.330 : mid + h * 0.520;
    const bs = h * 0.200;
    const binTop = p.floor - h * 0.030 - bs * 1.100;
    const midY = foot - ch / 2;
    for (const [one, marks] of works.entries()) {
      const at = starts[one]!;
      const [tears, balls, gone] = [at + 1180, at + 1480, at + 1880];
      const HALVES = ['polygon(0 0, 54% 0, 46% 20%, 55% 42%, 45% 64%, 54% 84%, 48% 100%, 0 100%)', 'polygon(54% 0, 100% 0, 100% 100%, 48% 100%, 54% 84%, 45% 64%, 55% 42%, 46% 20%)'];
      for (const [side, clip] of HALVES.entries()) {
        const half = p.prop(`<div style="position:absolute;inset:0;clip-path:${clip}"><svg viewBox="0 0 100 108" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M1.500 1.500 H98.500 V106.500 H1.500 Z" fill="#fff" stroke="${L}" stroke-width="3"/>${marks.join('')}</svg></div>`, mid, cw, ch, foot);
        half.style.zIndex = '3';
        half.style.transformOrigin = '50% 50%';
        const way = side ? 1 : -1;
        track(half, [[Math.max(0, at - 250), { y: -h * 1.100, o: 1 }, OUT], [at, { y: 0 }], [tears, { x: 0, r: 0, s: 1 }, OUT], [tears + 180, { x: way * cw * 0.180, r: way * 14 }, IN], [balls, { x: 0, s: 0.160, r: way * 120 }], [balls + 1, { o: 0 }]]);
        half.querySelectorAll('.mark').forEach((mark, index) => mark.animate([{ transform: one === 1 ? 'scaleY(0)' : 'scale(0)', easing: 'ease-out' }, { transform: one === 1 ? 'scaleY(1)' : 'scale(1.150)', offset: 0.750 }, { transform: 'scale(1)' }], { delay: at + 80 + index * 170, duration: one === 1 ? 420 : 170, fill: 'both' }));
      }
      const ball = p.prop(svg('0 0 40 40', `<path d="M8 12 L16 4 L26 7 L35 14 L36 26 L28 35 L16 36 L6 28 Z" fill="#fff" ${S}/><path d="M16 4 L20 16 L8 12 M20 16 L36 26 M20 16 L16 36" fill="none" stroke="${L}" stroke-width="2"/><path d="M22 9 l8 5 l-6 3 Z" fill="${['#e8545c', '#4c8cd0', '#fcc43c'][one]!}"/><path d="M9 26 l8 2 l-2 5 Z" fill="${['#fcc43c', '#54a86c', '#9c6cc4'][one]!}"/>`), mid, h * 0.080, h * 0.080, midY + h * 0.040);
      ball.style.zIndex = '5';
      ball.style.transformOrigin = '50% 50%';
      const [bx, by] = [binX - mid, binTop - midY];
      track(ball, [[balls - 1, { o: 0 }], [balls, { o: 1, x: 0, y: 0, r: 0 }, OUT], [balls + 170, { x: bx * 0.450, y: -h * 0.080, r: 200 }, IN], [gone, { x: bx, y: by + bs * 0.250, r: 460 }], [gone + 60, { o: 0 }]]);
    }
    const [sighs, glows, rises, hangs] = [6000, 6500, 6900, 7900];
    const back = p.prop(svg('0 0 100 110', `<ellipse cx="50" cy="14" rx="44" ry="11" fill="#54606c" ${S}/>`), binX, bs, bs * 1.100, p.floor - h * 0.030);
    back.style.zIndex = '4';
    const bin = p.prop(svg('0 0 100 110', `<path d="M6 14 C10 28 90 28 94 14 L84 106 H16 Z" fill="#8c9ca8" ${S}/><path d="M28 34 L33 96 M50 36 V96 M72 34 L67 96" ${S}/>`), binX, bs, bs * 1.100, p.floor - h * 0.030);
    bin.style.zIndex = '7';
    for (const el of [back, bin]) track(el, [...starts.map((at): Key[] => [[at + 1880, { r: 0 }], [at + 1950, { r: 5 }, SOFT], [at + 2080, { r: 0 }]]).flat(), ...range(6, (one): Key => [glows + 60 + one * 60, { r: one % 2 ? 3 : -3 }]), [rises, { r: 0 }]]);
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff0a4 0 30%, #fff0a400 70%)"></div>', binX, h * 0.700, h * 0.700, binTop + h * 0.350);
    glow.style.zIndex = '3';
    glow.style.transformOrigin = '50% 50%';
    track(glow, [[glows, { o: 0, s: 0.200 }], [rises, { o: 1, s: 0.700 }], [hangs, { x: mid - binX, y: midY - binTop, s: 1.300 }, SOFT], [9000, { s: 1.150 }, SOFT], [9900, { s: 1.300 }]]);
    // All three of them at once, in one bin, a little crumpled. It had only ever needed the other two.
    const FACE = `<path d="M4 4 H116 V126 H4 Z" fill="#fcf4e0"/>${splat(24, 30, 1.400, '#fcc43c')}${splat(98, 100, 1.500, '#e8545c')}${splat(100, 24, 1, '#9c6cc4')}<path d="M8 74 h26 v44 h-26 Z" fill="#4c8cd0" stroke="${L}" stroke-width="3"/><path d="M32 52 L30 20 L52 34 L62 32 V104 C40 104 28 84 32 52 Z" fill="#f09c4c" ${S}/><path d="M62 32 L72 34 L94 18 L92 52 C98 84 84 104 62 104 L54 82 L66 74 L58 56 Z" fill="#54a8a4" ${S}/><path d="M72 4 v18 M82 4 v10 M46 4 v16" stroke="#54a86c" stroke-width="6" stroke-linecap="round"/><ellipse cx="76" cy="52" rx="10" ry="8" fill="#fff" ${S}/><circle cx="78" cy="52" r="4" fill="${L}"/><ellipse cx="74" cy="70" rx="8" ry="7" fill="#fcdc8c" ${S}/><circle cx="76" cy="70" r="3.400" fill="${L}"/><path d="M50 74 L56 82 L48 84 Z" fill="#e8545c" ${S}/><path d="M50 92 q12 8 24 -2 M44 78 L20 72 M44 84 L20 88" fill="none" ${S}/><path d="M36 40 L46 44 M34 52 L46 54" ${S}/><path d="M4 60 L30 66 M90 88 L116 80 M58 126 L64 106" stroke="#c8bca4" stroke-width="2"/>`;
    const gold = p.prop(svg('0 0 144 154', `<path d="M3 3 H141 V151 H3 Z" fill="#fcc43c" ${S}/><path d="M12 12 H132 V142 H12 Z" fill="#c88c2c" ${S}/><g transform="translate(12 12)">${FACE}</g><path d="M12 12 H132 V142 H12 Z" fill="none" ${S}/>`), mid, cw * 1.200, cw * 1.283, foot + h * 0.020);
    gold.style.zIndex = '6';
    gold.style.transformOrigin = '50% 50%';
    track(gold, [[rises - 1, { o: 0, x: binX - mid, y: binTop - midY + h * 0.120, s: 0.250, r: -12 }], [rises, { o: 1 }, OUT], [rises + 420, { y: binTop - midY - h * 0.250, s: 0.420, r: 8 }, SOFT], [hangs, { x: 0, y: 0, s: 1, r: 0 }], [hangs + 120, { s: 1.040 }, SOFT], [hangs + 300, { s: 1 }]]);
    const tall = h * 0.400;
    const cx = phone ? mid - w * 0.300 : mid - h * 0.420;
    const paint = MOWZER;
    const BERET = `<path d="M12 10 C7 1 24 -5 36 1 C43 5 39 11 35 11 C28 7 20 7 12 10 Z M25 -2 l1 -4" fill="#c83c44" stroke="${L}" stroke-width="1.700" stroke-linejoin="round" stroke-linecap="round"/>`;
    const BRUSH = `<path d="M-8 5 L8 -5" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M-8 5 L8 -5" stroke="#e8b46c" stroke-width="2" stroke-linecap="round"/><path d="M7 -8 C12 -12 16 -10 17 -11 C16 -5 13 -3 10 -3 Z" fill="#4c8cd0" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/>`;
    const painter = (mood: 'calm' | 'happy' | 'scared', paw: readonly [number, number] | null, ears: 'up' | 'flat' = 'up') => { const cat = p.prop(catSitSvg(paint, mood, ears, paw ? { front: 'left' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${BERET}${paw ? catHold(catCoat(paint), `<g transform="translate(${paw[0]} ${paw[1]})">${BRUSH}</g>`, [[1, paw]] as never) : ''}</svg>`), cx, tall * 0.780, tall, p.floor - h * 0.030); cat.style.zIndex = '6'; return cat; };
    const [busy, sorry, glad] = [painter('calm', [47, 27]), painter('scared', null, 'flat'), painter('happy', [46, 24])];
    track(busy, [[0, { o: 1 }], ...starts.map((at): Key[] => [...range(5, (one): Key => [at + 80 + one * 170, { r: one % 2 ? -3 : 7, y: one % 2 ? 0 : -h * 0.012 }, SOFT]), [at + 980, { r: -6, y: 0 }, SOFT], [at + 1170, { r: -6 }, OUT], [at + 1300, { r: 10, y: -h * 0.030 }, IN], [at + 1480, { r: 0, y: 0 }]]).flat(), [sighs, { o: 1 }], [sighs + 1, { o: 0 }]]);
    track(sorry, [[sighs, { o: 0 }], [sighs + 1, { o: 1 }, SOFT], [sighs + 400, { sy: 0.930 }], [hangs - 300, { o: 1, sy: 0.930 }], [hangs - 299, { o: 0 }]]);
    track(glad, [[hangs - 300, { o: 0 }], [hangs - 299, { o: 1 }, OUT], [hangs - 150, { y: -h * 0.060 }, IN], [hangs, { y: 0 }], ...range(5, (one): Key => [hangs + 300 + one * 330, { r: one % 2 ? 4 : -4 }, SOFT])]);
    p.say('splash', starts[0]! + 100, starts[0]! + 440, starts[0]! + 780);
    p.say('bubble', starts[1]! + 200, starts[1]! + 600);
    p.say('stamp', ...range(4, (one) => starts[2]! + 90 + one * 170));
    p.say('crackle', ...starts.map((at) => at + 1190));
    p.say('clank', ...starts.map((at) => at + 1880));
    p.say('beam', rises);
    p.say('jingle', hangs);
    p.voice('meow4', sighs + 100, 0.900, 0.400);
    p.voice('trill2', hangs - 250, 1.100, 0.500);
  }],
  show: { shapes: ['star', 'heart', 'dot', 'paper'], colors: ['#e8545c', '#4c8cd0', '#fcc43c', '#54a86c', '#9c6cc4'] },
};
export default day;
