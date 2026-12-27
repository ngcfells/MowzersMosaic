/** Saxophone Day: a low note goes up through the bends of the pipe, and out of the bell come the tiles, bent; a cat on a fire escape plays to the moon, and window by window the street plays along. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const L = '#30243c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A saxophone, 120 x 200: mouthpiece at the top left, down, round the bow, and up to the bell at the right. */
const SAX = `<path d="M10 34 L30 22" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M26 24 C38 14 52 18 50 40 V146 C50 188 98 188 98 146 V112" fill="none" stroke="${L}" stroke-width="25" stroke-linecap="round"/><path d="M26 24 C38 14 52 18 50 40 V146 C50 188 98 188 98 146 V112" fill="none" stroke="#f0b43c" stroke-width="18" stroke-linecap="round"/><path d="M88 128 C88 108 80 98 70 88 L118 74 C112 92 108 108 108 128 Z" fill="#f0b43c" ${S}/><ellipse cx="94" cy="81" rx="25" ry="8" transform="rotate(-16 94 81)" fill="#a46c1c" ${S}/><path d="M46 44 V140" stroke="#fcdc84" stroke-width="4" stroke-linecap="round"/>${range(5, (one) => `<circle cx="53" cy="${56 + one * 18}" r="6.500" fill="#fcecb4" ${S}/>`).join('')}<path d="M64 60 L70 66 M64 96 L70 102" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`;
const NOTE = (tone: string) => `<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M10 29 V6 L25 3 V25" fill="none" stroke="${tone}" stroke-width="3.600" stroke-linejoin="round"/><ellipse cx="6.500" cy="29.500" rx="5" ry="4" fill="${tone}"/><ellipse cx="21.500" cy="25.500" rx="5" ry="4" fill="${tone}"/></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [comes, sucks, ends] = [80, 750, 4650];
    const tall = Math.min(height * 0.860, width * 1.300);
    const wide = tall * 0.600;
    const sax = b.prop(svg('0 0 120 200', SAX).replace('<svg ', '<svg overflow="visible" '), b.mid.x, b.mid.y + height * 0.040, wide, tall);
    sax.style.zIndex = '6';
    const spot = (x: number, y: number) => ({ x: b.mid.x - wide / 2 + (x / 120) * wide, y: b.mid.y + height * 0.040 - tall / 2 + (y / 200) * tall });
    const [mouth, bell] = [spot(8, 36), spot(94, 78)];
    track(sax, [[comes, { y: b.view.height, r: -8 }, OUT], [comes + 520, { y: 0, r: 0 }], ...range(9, (one): Key[] => [[sucks + 300 + one * 400, { r: 0, s: 1 }, OUT], [sucks + 440 + one * 400, { r: one % 2 ? 4 : -4, s: 1.040 }, SOFT], [sucks + 660 + one * 400, { r: 0, s: 1 }]]).flat(), [ends + 200, { y: 0, r: 0 }, IN], [5500, { y: b.view.height, r: 12 }]]);
    // The low note, as wide as the pipe and a bit wider: one can follow it all the way round.
    const way = [spot(30, 22), spot(48, 34), spot(50, 70), spot(50, 110), spot(50, 146), spot(60, 170), spot(74, 176), spot(90, 168), spot(98, 146), spot(98, 116)];
    for (const one of range(6, (index) => index)) { const lump = b.prop(`<div style="position:absolute;inset:0;background:#fcd46c;border:3px solid ${L};border-radius:50%;box-sizing:border-box"></div>`, way[0]!.x, way[0]!.y, wide * 0.260); lump.style.zIndex = '7'; const at = sucks + 500 + one * 560; track(lump, [[at, { s: 0.300, o: 0 }], [at + 1, { o: 1 }], ...way.map((step, index): Key => [at + 20 + index * 62, { x: step.x - way[0]!.x, y: step.y - way[0]!.y, s: index % 2 ? 1.080 : 0.940 }]), [at + 640, { s: 0.300, o: 1 }], [at + 641, { o: 0 }]]); }
    const most = Math.hypot(width, height);
    for (const tile of b.tiles) {
      const own = b.random();
      const [x, y] = [mouth.x - tile.x, mouth.y - tile.y];
      const at = sucks + (Math.hypot(x, y) / most) * 1900 + own * 300;
      const out = at + 1050;
      const turn = -Math.PI / 2 + 0.250 + (own - 0.500) * 1.500;
      const far = height * (0.500 + own * 0.300) + b.view.height * 0.250;
      const [ox, oy] = [bell.x - tile.x, bell.y - tile.y];
      const curl = (own > 0.500 ? 1 : -1) * b.size * 1.300;
      track(tile.el, [[at - 200, { x: 0, y: 0, r: 0, s: 1 }, IN], [at + 200, { x: x * 0.700 - y * 0.080, y: y * 0.700 + x * 0.080, s: 0.600, r: 60 }], [at + 330, { x, y, s: 0.120, r: 120 }], [at + 331, { o: 0 }], [out, { x: ox, y: oy, s: 0.250, r: own * 60, o: 0 }], [out + 1, { o: 1 }, OUT], [out + 300, { x: ox + Math.cos(turn) * far * 0.350 + curl, y: oy + Math.sin(turn) * far * 0.350, s: 0.850, r: 30 }, SOFT], [out + 650, { x: ox + Math.cos(turn) * far * 0.700 - curl, y: oy + Math.sin(turn) * far * 0.700, r: -30, s: 0.950 }, SOFT], [out + 1050, { x: ox + Math.cos(turn) * far, y: oy + Math.sin(turn) * far, r: 25 }]]);
      tile.el.style.zIndex = '5';
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ borderRadius: '4%' }, { borderRadius: own > 0.500 ? '70% 8% 70% 8%' : '8% 70% 8% 70%' }], { delay: at + 340, duration: 10, fill: 'both' }));
    }
    b.say('horn', sucks + 500, sucks + 1620, sucks + 2740);
    b.say('whoosh', sucks);
    b.say('trumpet', sucks + 1200, sucks + 2300, sucks + 3200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#1c2454, #4c3c7c 75%)');
    const moon = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fcecb0"/><circle cx="34" cy="38" r="8" fill="#ecd488"/><circle cx="62" cy="62" r="11" fill="#ecd488"/><circle cx="64" cy="28" r="5" fill="#ecd488"/></svg>', phone ? w * 0.780 : mid - h * 0.100, h * 0.250, h * 0.250, p.floor - h * 0.620);
    moon.style.zIndex = '1';
    const [starts, joins, all] = [600, 2600, 7200];
    // The street across: everybody was asleep, or said so.
    const houseW = phone ? w * 1.020 : h * 1.050;
    const houseX = phone ? mid : mid + h * 0.560;
    const hh = h * (phone ? 0.460 : 0.740);
    const house = p.prop(svg('0 0 300 220', `<path d="M4 218 V22 H296 V218 Z" fill="#7c4450" ${S}/><path d="M0 8 H300 V24 H0 Z" fill="#a4606c" ${S}/>${range(15, (one) => `<path d="M${20 + ((one * 83) % 260)} ${40 + ((one * 47) % 170)} h14 m-7 7 h14" stroke="#5c303c" stroke-width="2.600"/>`).join('')}`).replace('<svg ', '<svg preserveAspectRatio="none" style="display:block;width:100%;height:100%" '), houseX, houseW, hh, p.floor + 2);
    house.style.zIndex = '2';
    const players: readonly (readonly [number, string])[] = [
      [0, `<path d="M26 42 L58 34 M58 26 V44 L48 38 V33 Z" fill="#fcc43c" ${S}/>`],
      [3, `<path d="M12 48 H52 V64 H12 Z" fill="#e8545c" ${S}/><path d="M12 54 L20 62 L28 54 L36 62 L44 54 L52 62" fill="none" stroke="#fff" stroke-width="2"/><path d="M20 46 L10 34 M44 46 L54 34" ${S}/>`],
      [1, `<path d="M20 64 C10 58 14 46 24 46 C22 38 34 38 34 46 C44 46 48 58 40 64 Z" fill="#c87c3c" ${S}/><path d="M29 48 L46 14" ${S}/><path d="M12 56 L52 50" stroke="#fff4dc" stroke-width="3"/>`],
      [4, `<path d="M8 46 H56 V64 H8 Z" fill="#54443c" ${S}/><path d="M10 48 H54 V55 H10 Z" fill="#fff" ${S}/><path d="M18 48 V53 M26 48 V53 M38 48 V53 M46 48 V53" stroke="${L}" stroke-width="3"/>`],
      [6, `<circle cx="32" cy="54" r="13" fill="#fce4b4" ${S}/><circle cx="20" cy="50" r="3" fill="#fcc43c" ${S}/><circle cx="44" cy="50" r="3" fill="#fcc43c" ${S}/><circle cx="32" cy="66" r="3" fill="#fcc43c" ${S}/>`],
      [5, `<path d="M12 60 L50 40 L53 45 L15 65 Z" fill="#c4ccd4" ${S}/><path d="M24 54 v-5 M31 50 v-5 M38 47 v-5" ${S}/>`],
    ];
    const cols = 3;
    const ww = houseW * (phone ? 0.230 : 0.220);
    const wh = hh * 0.330;
    for (const [one, [paint, thing]] of players.entries()) {
      const x = houseX + ((one % cols) - 1) * houseW * 0.300;
      const foot = p.floor - hh * (Math.floor(one / cols) ? 0.090 : 0.520);
      const at = joins + [2, 0, 4, 1, 5, 3][one]! * 760;
      const pane = p.prop(`<div class="dark" style="position:absolute;inset:0;background:#2c2c54;border:4px solid ${L};box-sizing:border-box"></div><div class="lit" style="position:absolute;inset:0;background:#fcdc84;border:4px solid ${L};box-sizing:border-box;overflow:hidden"><svg viewBox="0 0 64 64" preserveAspectRatio="xMidYMax meet" style="display:block;width:100%;height:100%" aria-hidden="true"><g class="who" style="transform-origin:32px 64px"><path d="M14 66 C12 46 22 40 32 40 C42 40 52 46 50 66 Z" fill="${catCoat(paint).fur}" ${S}/>${catFace(32, 26, 13, catCoat(paint), 'happy')}${thing}</g></svg></div>`, x, ww, wh, foot);
      pane.style.zIndex = '3';
      const sill = p.prop('', x, ww * 1.200, hh * 0.030, foot + hh * 0.025);
      sill.style.cssText += `;background:#c48c8c;border:2.500px solid ${L};box-sizing:border-box;z-index:3`;
      track(pane.querySelector('.lit')!, [[at, { o: 0 }], [at + 80, { o: 1 }]]);
      track(pane.querySelector('.who')!, [[at, { y: 40 }, OUT], [at + 250, { y: 0 }], ...range(Math.floor((9800 - at - 300) / 320), (beat): Key => [at + 300 + beat * 320, { r: beat % 2 ? 6 : -6, y: beat % 2 ? 0 : -2 }, SOFT])]);
      const note = p.prop(NOTE(['#fcd44c', '#f08cac', '#8cd4fc'][one % 3]!), x + ww * 0.300, h * 0.060, h * 0.072, foot - wh * 0.700);
      note.style.zIndex = '5';
      track(note, range(Math.max(1, Math.floor((9800 - at) / 1500)), (go): Key[] => [[at + 300 + go * 1500, { o: 0, x: 0, y: 0, s: 0.500 }], [at + 500 + go * 1500, { o: 1, s: 1 }, SOFT], [at + 1150 + go * 1500, { x: h * 0.040, y: -h * 0.140 }, SOFT], [at + 1500 + go * 1500, { x: -h * 0.020, y: -h * 0.220, o: 0 }]]).flat().filter(([time]) => time < 9950));
    }
    // An iron stair, a cat, and a moon that has heard it before and always stays to the end.
    const sx = phone ? w * 0.300 : mid - h * 0.640;
    const stairFoot = p.floor - h * (phone ? 0.480 : 0.280);
    const iron = p.prop(svg('0 0 200 120', `<path d="M6 60 H194" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M10 60 V8 H190 V60 M40 60 V8 M70 60 V8 M130 60 V8 M160 60 V8" fill="none" stroke="${L}" stroke-width="4"/><path d="M150 62 L196 118 M174 62 L198 92 M158 72 H182 M168 84 H190 M178 96 H198" fill="none" stroke="${L}" stroke-width="4.500" stroke-linecap="round"/>`), sx, h * (phone ? 0.560 : 0.640), h * (phone ? 0.336 : 0.384), stairFoot);
    iron.style.zIndex = '4';
    if (!phone) { const wall = p.prop('', sx - h * 0.450, h * 0.500, h * 0.900); wall.style.cssText += `;background:#5c3c5c;border-right:4px solid ${L};z-index:2`; }
    const deckY = stairFoot - h * (phone ? 0.336 : 0.384) * 0.500;
    const tall = h * (phone ? 0.340 : 0.420);
    const coat = catCoat(2);
    const HAT = `<path d="M10 8 H40 V12 H10 Z M15 8 L16 -3 H34 L35 8 Z" fill="#5c7cb4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M15 6 H35" stroke="#fcd44c" stroke-width="2.600"/>`;
    const HORN = `<g transform="translate(25 25) scale(0.260)">${SAX}</g>`;
    const cat = p.prop(catSitSvg(2, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, HORN, [[-1, [35, 42]], [1, [40, 54]]] as never)}${HAT}</svg>`), sx, tall * 0.780, tall, deckY);
    cat.style.zIndex = '5';
    track(cat, range(28, (one): Key => [starts + one * 330, { r: one % 4 < 2 ? (one % 2 ? 0 : 8) : (one % 2 ? 0 : -7), sy: one % 2 ? 1 : 1.030 }, SOFT]));
    for (const one of range(13, (index) => index)) { const note = p.prop(NOTE(['#fcd44c', '#fff', '#f08cac'][one % 3]!), sx + tall * 0.260, h * 0.070, h * 0.084, deckY - tall * 0.300); note.style.zIndex = '6'; const at = starts + one * 640; const [mx, my] = [(phone ? w * 0.780 : mid - h * 0.100) - sx - tall * 0.260, -(h * 0.740 - (p.floor - deckY) - tall * 0.300)]; track(note, [[at, { o: 0, s: 0.400 }], [at + 150, { o: 1, s: 1 }, SOFT], [at + 700, { x: mx * 0.400, y: my * 0.300 - (one % 2 ? h * 0.060 : 0), r: one % 2 ? 14 : -14 }, SOFT], [at + 1400, { x: mx * 0.850, y: my * 0.850, r: one % 2 ? -10 : 10 }, SOFT], [at + 1700, { x: mx, y: my, s: 0.400, o: 0 }]]); }
    track(moon, range(22, (one): Key => [starts + 800 + one * 390, { r: one % 2 ? 5 : -5 }, SOFT]));
    p.say('horn', starts, starts + 1300, starts + 2600);
    p.say('trumpet', joins + 800, joins + 2400, all);
    p.say('drum-low', ...range(9, (one) => joins + 100 + one * 660));
    p.say('drum-slap', ...range(9, (one) => joins + 430 + one * 660));
    p.say('pluck', ...range(8, (one) => joins + 1700 + one * 480));
    p.voice('meow3', all + 700, 1, 0.450);
  }],
  show: { shapes: ['star', 'coin', 'heart'], colors: ['#f0b43c', '#fcecb0', '#f08cac', '#8cd4fc'] },
};
export default day;
