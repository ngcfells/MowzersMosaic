/** International Day of Veterinary Medicine: an X-ray slides over the board and all the tiles are little bones, which are dusted and put in order; in the waiting room a goldfish, a bull and a stick insect each go in sad and come out dancing. */
import { IN, OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace } from '../../ui/pets';

const L = '#243c4c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const BONE = `<path d="M14 24 C2 24 2 10 13 12 C14 2 27 5 24 16 L44 36 C55 33 58 46 48 47 C50 58 36 58 36 46 Z" transform="rotate(-45 30 30)" fill="#f4fcff" stroke="#5cb4dc" stroke-width="3" stroke-linejoin="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [slides, dusts, orders, swims] = [150, 1650, 2400, 4500];
    const film = b.prop('<div style="position:absolute;inset:0;border-radius:12px;background:linear-gradient(#0c2c44, #14445c);border:6px solid #54748c;box-sizing:border-box"></div>', b.mid.x, b.mid.y, width * 1.080, height * 1.060, true);
    film.style.zIndex = '1';
    const across = 1200;
    film.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: slides, duration: across, fill: 'both' });
    track(film, [[0, { o: 1 }], [swims + 300, { o: 1 }], [5500, { o: 0 }]]);
    const bar = b.prop('<div style="position:absolute;inset:0;border-radius:99px;background:linear-gradient(90deg, #8cf4fc00, #dcffff 45% 55%, #8cf4fc00)"></div>', left - width * 0.040, b.mid.y, width * 0.120, height * 1.120);
    bar.style.zIndex = '9';
    track(bar, [[slides - 1, { o: 0, x: 0 }], [slides, { o: 1 }, 'linear'], [slides + across, { x: width * 1.080 }], [slides + across + 150, { o: 0 }]]);
    // What they were all along, under the paint, was a fish. It takes some sorting out.
    const many = b.tiles.length;
    const fw = width * 0.560;
    const back = width * 0.050;
    const fh = Math.min(height * 0.330, width * 0.420);
    const columns = Math.max(5, Math.round(Math.sqrt(many) * 0.950));
    const heights = range(columns, (one) => Math.sin(((one + 0.600) / (columns + 0.300)) * Math.PI) * 0.920 + 0.120);
    const sum = heights.reduce((total, one) => total + one, 0);
    const places: { x: number; y: number; r: number }[] = [];
    let run = 0;
    for (const [one, high] of heights.entries()) { const before = Math.round((run / sum) * many); run += high; const count = Math.round((run / sum) * many) - before; for (const each of range(count, (index) => index)) { const part = count < 2 ? 0 : (each / (count - 1)) * 2 - 1; places.push({ x: -back - fw * 0.500 + (fw * (one + 0.500)) / columns - Math.abs(part) * fw * 0.050, y: part * high * fh, r: 90 + part * -24 }); } }
    const order = [...b.tiles].sort((one, two) => one.dx - two.dx || one.dy - two.dy);
    const swim: Key[] = [[swims, { x: 0, y: 0 }, IN], [swims + 250, { x: -width * 0.050, y: height * 0.010 }, IN], [swims + 950, { x: b.view.width * 0.600 + width, y: -height * 0.120 }]];
    const wag = (x: number) => range(5, (one): Key => [orders + 1350 + one * 170, { y: Math.sin(one * 1.600 - x * 3) * fh * 0.080 }, SOFT]);
    const boneSize = Math.min(1.200, (fw / columns / b.size) * 1.350);
    for (const [index, tile] of order.entries()) {
      const own = b.random();
      const seen = slides + ((tile.x - left) / width) * across;
      const bone = cover(tile, 'inset:-4%', svg('0 0 60 60', BONE));
      const turn = own * 360;
      track(bone, [[seen, { o: 0, r: turn }], [seen + 90, { o: 1 }], [orders + own * 300, { r: turn }, SOFT], [orders + 900 + own * 300, { r: 0 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: seen, duration: 120, fill: 'forwards' });
      const goal = places[index] ?? { x: 0, y: 0, r: 0 };
      const at = orders + own * 300;
      const puffed = dusts + ((tile.x - left) / width) * 450;
      track(tile.el, [[puffed, { x: 0, y: 0, r: 0, s: 1 }, OUT], [puffed + 120, { y: -b.size * 0.180, r: 14 }, SOFT], [puffed + 260, { y: 0, r: 0 }], [at, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [at + 900, { x: goal.x - tile.dx, y: goal.y - tile.dy, r: goal.r, s: boneSize }], ...wag(goal.x / fw).map(([time, pose, ease]): Key => [time, { y: goal.y - tile.dy + pose.y! }, ease as never]), ...swim.map(([time, pose, ease]): Key => [time, { x: goal.x - tile.dx + pose.x!, y: goal.y - tile.dy + pose.y! }, ease as never])]);
      tile.el.style.zIndex = '4';
    }
    const head = b.prop(svg('0 0 100 110', '<path d="M10 14 C44 -6 92 24 96 58 C88 88 44 114 10 96 C24 72 24 38 10 14 Z" fill="#f4fcff" stroke="#5cb4dc" stroke-width="4" stroke-linejoin="round"/><circle cx="54" cy="42" r="10" fill="#0c2c44"/><path d="M94 62 C82 62 74 66 68 74 M80 60 V70 M88 58 V67" fill="none" stroke="#5cb4dc" stroke-width="4" stroke-linecap="round"/>'), b.mid.x - back + fw * 0.640, b.mid.y, fh * 0.780, fh * 0.860);
    const tail = b.prop(svg('0 0 70 110', '<path d="M66 55 C46 44 28 20 6 8 C16 34 16 76 6 102 C28 90 46 66 66 55 Z" fill="#f4fcff" stroke="#5cb4dc" stroke-width="4" stroke-linejoin="round"/><path d="M52 52 L18 28 M50 55 H20 M52 58 L18 82" stroke="#5cb4dc" stroke-width="4" stroke-linecap="round"/>'), b.mid.x - back - fw * 0.610, b.mid.y, fh * 0.480, fh * 0.760);
    for (const [part, x] of [[head, 0.600], [tail, -0.600]] as const) { part.style.zIndex = '5'; track(part, [[orders + 800, { o: 0, s: 0.300, y: 0, x: 0 }], [orders + 801, { o: 1 }, OUT], [orders + 1050, { s: 1.100 }, SOFT], [orders + 1200, { s: 1 }], ...wag(x), ...swim]); }
    const duster = b.prop(svg('0 0 120 160', `<path d="M60 78 V156" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M60 78 V156" stroke="#e8747c" stroke-width="7" stroke-linecap="round"/><path d="M60 86 C30 92 10 74 18 58 C2 46 14 24 28 28 C30 6 54 2 60 12 C68 2 92 8 92 28 C108 24 118 46 102 58 C110 76 90 92 60 86 Z" fill="#fcdc7c" ${S}/><path d="M40 42 q8 8 4 20 M60 34 V66 M80 42 q-8 8 -4 20" fill="none" stroke="#d4a444" stroke-width="4" stroke-linecap="round"/>`), b.mid.x, b.mid.y, width * 0.460, width * 0.613);
    duster.style.zIndex = '8';
    held(b, duster, 0, [0.5, 0.85], 0, [[dusts - 250, { o: 0, x: -b.view.width * 0.700, r: -20 }], [dusts - 249, { o: 1 }, OUT], ...range(7, (one): Key => [dusts - 50 + one * 95, { x: width * (-0.450 + one * 0.150), y: one % 2 ? -height * 0.170 : height * 0.170, r: one % 2 ? 24 : -24 }, SOFT]), [dusts + 900, { x: b.view.width * 0.800, r: 30 }]]);
    b.say('hum', slides);
    b.say('swish', dusts, dusts + 200, dusts + 400);
    b.say('rattle', orders + 200, orders + 700);
    b.say('tok', orders + 1000);
    b.say('splash', swims + 350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#cceae4, #dcf4ec 77%, #8cb4bc 77.200%, #7ca4b0)');
    const dh = h * (phone ? 0.420 : 0.560);
    const dw = dh * 0.620;
    const back = p.floor - h * 0.140;
    const frame = p.prop(`<div style="position:absolute;inset:-7px -7px 0;background:#fff;border:3px solid ${L};border-bottom:0;box-sizing:border-box"></div><div class="d1209-in" style="position:absolute;inset:0;background:#fff4b4;border:3px solid ${L};box-sizing:border-box"></div>`, mid, dw, dh, back);
    frame.style.zIndex = '2';
    const nurse = document.createElement('div');
    nurse.style.cssText = 'position:absolute;left:14%;right:14%;top:12%;aspect-ratio:1';
    nurse.innerHTML = `<svg viewBox="0 0 60 60" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M19 42 H41 L44 56 H16 Z" fill="${catCoat(2).fur}"/><path d="M5 118 C4 66 12 50 21 47 L30 56 L39 47 C48 50 56 66 55 118 Z" fill="#fff" ${S}/>${catFace(30, 32, 18, catCoat(2), 'happy')}<path d="M18 50 C18 72 42 72 42 50 M30 67 V76" fill="none" stroke="#5c6c7c" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="79" r="4" fill="#c4d4dc" ${S}/><circle cx="30" cy="10" r="7" fill="#dcecf4" ${S}/></svg>`;
    frame.append(nurse);
    const leaf = p.prop(svg('0 0 100 160', `<path d="M3 3 H97 V157 H3 Z" fill="#64b4ac" ${S}/><path d="M50 28 V72 M28 50 H72" stroke="#fff" stroke-width="15" stroke-linecap="round"/><circle cx="86" cy="88" r="5" fill="#fcdc7c" ${S}/>`).replace('<svg ', '<svg preserveAspectRatio="none" '), mid, dw, dh, back);
    leaf.style.zIndex = '3';
    leaf.style.transformOrigin = '0 50%';
    const each = 2650;
    const starts = [500, 500 + each, 500 + each * 2];
    const comes = (at: number) => ({ opens: at + 500, enters: at + 650, shuts: at + 1050, cures: at + 1200, again: at + 1750 });
    track(leaf, [[0, { sx: 1 }], ...starts.flatMap((at): Key[] => { const t = comes(at); return [[t.opens - 100, { sx: 1 }, SOFT], [t.opens + 100, { sx: 0.120 }], [t.shuts, { sx: 0.120 }, SOFT], [t.shuts + 150, { sx: 1 }], [t.again - 100, { sx: 1 }, OUT], [t.again, { sx: 0.120 }], [t.again + 550, { sx: 0.120 }, SOFT], [t.again + 700, { sx: 1 }]]; })]);
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff8b4 0 30%, #fff8b400 70%)"></div>', mid, dw * 2.300, dh * 1.500, back + dh * 0.200);
    glow.style.zIndex = '1';
    track(glow, [[0, { o: 0 }], ...starts.flatMap((at): Key[] => { const t = comes(at); return [[t.cures, { o: 0 }], [t.cures + 130, { o: 1 }], [t.cures + 260, { o: 0.300 }], [t.cures + 390, { o: 1 }], [t.again + 400, { o: 0 }]]; })]);
    const FISH = (well: boolean) => `<path d="M16 34 C10 60 22 92 60 92 C98 92 110 60 104 34 Z" fill="#b4e4f8" fill-opacity="0.800" ${S}/><path d="M14 34 C40 26 80 26 106 34 C80 42 40 42 14 34 Z" fill="#dcf4fc" ${S}/><g transform="translate(60 ${well ? 60 : 72}) rotate(${well ? 0 : 12})"><path d="M-14 0 L-32 -13 C-28 -4 -28 4 -32 13 Z M4 -12 L-4 -22 L-10 -10 Z" fill="#fc9c4c" ${S}/><path d="M-16 0 C-10 -18 18 -18 26 0 C18 18 -10 18 -16 0 Z" fill="#fcac3c" ${S}/><circle cx="13" cy="-4" r="3" fill="${L}"/><path d="${well ? 'M14 5 q4 4 8 0' : 'M14 8 q4 -4 8 0'}" fill="none" ${S}/></g>${well ? '' : `<path d="M66 40 q6 -4 9 2" fill="none" stroke="#5c8cb4" stroke-width="3"/>`}<path d="M30 92 L26 114 M90 92 L94 114" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`;
    const BULL = (well: boolean) => `<path d="M34 78 V112 M50 84 V114 M80 84 V114 M96 78 V112" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M34 78 V112 M50 84 V114 M80 84 V114 M96 78 V112" stroke="#a4683c" stroke-width="9" stroke-linecap="round"/><path d="M14 58 C6 ${well ? '40 2 34 6 24' : '70 6 82 8 92'}" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M14 64 C12 36 40 34 62 36 C90 28 112 40 110 66 C108 92 86 92 62 90 C32 92 16 88 14 64 Z" fill="#b87848" ${S}/><g transform="translate(104 ${well ? 38 : 56})"><path d="M-18 -14 C-34 -18 -34 -34 -26 -38 C-26 -28 -18 -26 -10 -22 Z M18 -14 C34 -18 34 -34 26 -38 C26 -28 18 -26 10 -22 Z" fill="#fff4dc" ${S}/><path d="M-20 -14 C-20 -28 20 -28 20 -14 C22 4 16 24 0 24 C-16 24 -22 4 -20 -14 Z" fill="#b87848" ${S}/><path d="M-14 12 C-12 2 12 2 14 12 C14 26 -14 26 -14 12 Z" fill="#f4c4a4" ${S}/><circle cx="-6" cy="12" r="2.200" fill="${L}"/><circle cx="6" cy="12" r="2.200" fill="${L}"/><circle cx="-9" cy="-7" r="3.200" fill="${L}"/><circle cx="9" cy="-7" r="3.200" fill="${L}"/><path d="${well ? 'M-6 18 q6 5 12 0' : 'M-6 20 q6 -4 12 0'}" fill="none" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/>${well ? `<path d="M-10 -20 L10 -12 M10 -20 L-10 -12" stroke="#fcc4b4" stroke-width="6" stroke-linecap="round"/>` : ''}</g>`;
    const STICK = (well: boolean) => `<g fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path id="d1209-s${well ? 1 : 0}" d="${well ? 'M60 110 L58 74 L62 40 M58 74 L36 88 L30 112 M60 78 L84 88 L92 112 M60 60 L36 54 L26 34 M61 58 L86 50 L96 30 M62 46 L44 40 L42 18 M62 46 L80 38 L84 16' : 'M96 112 L70 90 L40 86 M70 90 L74 112 M60 89 L56 112 M48 87 L38 112 M70 90 L84 78 L98 84 M56 88 L58 72 L72 70 M44 86 L38 74 L26 80'}"/></g><path d="${well ? 'M60 110 L58 74 L62 40 M58 74 L36 88 L30 112 M60 78 L84 88 L92 112 M60 60 L36 54 L26 34 M61 58 L86 50 L96 30 M62 46 L44 40 L42 18 M62 46 L80 38 L84 16' : 'M96 112 L70 90 L40 86 M70 90 L74 112 M60 89 L56 112 M48 87 L38 112 M70 90 L84 78 L98 84 M56 88 L58 72 L72 70 M44 86 L38 74 L26 80'}" fill="none" stroke="#94bc5c" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(${well ? 62 : 32} ${well ? 32 : 86})"><circle r="11" fill="#a4cc6c" ${S}/><path d="M-5 -10 L-12 -24 M5 -10 L12 -24" ${S}/><circle cx="-4" cy="-2" r="2.400" fill="${L}"/><circle cx="4" cy="-2" r="2.400" fill="${L}"/><path d="${well ? 'M-4 4 q4 4 8 0' : 'M-4 6 q4 -4 8 0'}" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/></g>${well ? '' : '<path d="M86 100 L70 90" stroke="#fff" stroke-width="9" stroke-linecap="round"/>'}`;
    const size = h * (phone ? 0.260 : 0.320);
    const ground = p.floor - h * 0.045;
    const wait = (place: number) => mid - dw * 0.500 - size * (phone ? 0.420 : 0.560) - place * (phone ? w * 0.140 : size * 0.950);
    for (const [one, make] of [FISH, BULL, STICK].entries()) {
      const at = starts[one]!;
      const t = comes(at);
      const wide = size * [0.900, 1.200, 0.950][one]!;
      const sad = p.prop(svg('0 0 126 120', make(false)).replace('<svg ', '<svg overflow="visible" '), mid, wide, wide * 0.950, ground);
      const well = p.prop(svg('0 0 126 120', make(true)).replace('<svg ', '<svg overflow="visible" '), mid, wide, wide * 0.950, ground);
      sad.style.zIndex = '6';
      well.style.zIndex = '7';
      const keys: Key[] = [[0, { x: wait(one) - mid, y: 0, s: phone && one ? 0.700 : 1, o: 1 }]];
      for (const turn of range(one, (index) => index)) { const move = comes(starts[turn]!).enters + 300; keys.push([move, { x: wait(one - turn) - mid }, SOFT], [move + 500, { x: wait(one - turn - 1) - mid, s: phone && one - turn - 1 ? 0.700 : 1 }]); }
      keys.push([t.enters, { x: wait(0) - mid, y: 0, s: 1 }, SOFT], [t.enters + 180, { x: (wait(0) - mid) * 0.450, y: -h * 0.050 }, SOFT], [t.enters + 360, { x: 0, y: back - ground - h * 0.004, s: 0.700 }], [t.shuts + 140, { o: 1 }], [t.shuts + 141, { o: 0 }]);
      track(sad, keys);
      // It goes in on its stomach, so to speak, and it comes out on its toes.
      const leaves = phone && one < 2 ? comes(starts[one + 1]!).again - 250 : 9900;
      const party = phone ? w * 0.830 - mid : dw * 0.500 + size * (0.700 + (2 - one) * 1.050);
      track(well, [[t.again, { o: 0, x: 0, y: back - ground, s: 0.700 }], [t.again + 1, { o: 1 }, OUT], [t.again + 220, { x: party * 0.250, y: -h * 0.150, r: -10, s: 0.850 }, IN], [t.again + 450, { x: party * 0.600, y: 0, s: 1, r: 0 }, OUT], [t.again + 620, { x: party * 0.800, y: -h * 0.060, r: 10 }, IN], [t.again + 800, { x: party, y: 0, r: 0, s: phone ? 0.820 : 1 }], ...range(Math.max(0, Math.floor((leaves - t.again - 1000) / 230)), (beat): Key => [t.again + 1000 + beat * 230, { y: beat % 2 ? 0 : -h * 0.028, r: [9, 0, -9, 0][beat % 4]!, sx: 1 }, SOFT]), ...(leaves < 9900 ? [[leaves + 20, { x: party, y: 0, r: 0 }, IN], [leaves + 480, { x: w * 0.800, y: -h * 0.040, r: 14 }]] as Key[] : [])]);
      p.say('squeak', t.opens);
      p.say('beam', t.cures);
      p.say('fiddle', t.again + 200);
    }
    p.voice('cow', starts[1]! + 100, 0.900, 0.450);
    p.say('bubble', starts[0]! + 200);
  }],
  show: { shapes: ['heart', 'bone', 'paw'], colors: ['#64b4ac', '#fcac3c', '#fff', '#e8747c'] },
};
export default day;
