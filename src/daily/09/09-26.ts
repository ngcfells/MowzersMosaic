/** Lumberjack Day: a long saw goes to and fro with a cat at each end, and the board is planks; two on a rolling log run faster and faster, wave, and only the hat stays up. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c2418';
const TOQUE = (tone: string, x = 25, y = 12) => `<g transform="translate(${x} ${y})"><path d="M-13 1 C-13 -14 13 -14 13 1 Z" fill="${tone}" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M-14 -2 H14 V4 H-14 Z" fill="#fff4e0" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><circle cx="0" cy="-12.500" r="3.800" fill="#fff4e0" stroke="${L}" stroke-width="1.500"/></g>`;
const CHECKS = (id: string, a: string, b: string) => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0 H8 V8 H0 Z" fill="${a}"/><path d="M0 0 H4 V8 H0 Z M0 0 H8 V4 H0 Z" fill="${b}" opacity="0.550"/></pattern>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [barks, saws, ends] = [80, 800, 4500];
    // The trunk stands there in its bark; five cuts, and it is a floor for somebody.
    const planks = Math.max(4, Math.min(6, Math.round(b.rows / 2.500)));
    const per = b.rows / planks;
    const each = (ends - saws) / planks;
    const tones = ['#e4b47c', '#dca86c', '#ecc08c'];
    for (const tile of b.tiles) {
      const own = b.random();
      const plank = Math.min(planks - 1, Math.floor(tile.row / per));
      const at = barks + own * 350;
      const cutAt = saws + plank * each + each * 0.880;
      const bark = cover(tile, `inset:-1px;background:#7c5030`, `<svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M8 0 C12 14 4 26 9 40 M20 0 C16 12 25 26 20 40 M32 0 C36 16 28 28 33 40" fill="none" stroke="#5c3820" stroke-width="3"/></svg>`);
      const wood = cover(tile, `inset:-1px;background:${tones[plank % 3]!}`, `<svg viewBox="0 0 40 40" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 10 H40 M0 22 C14 ${18 + own * 8} 26 ${18 + own * 8} 40 22 M0 33 H40" fill="none" stroke="#b8844c" stroke-width="2"/>${own < 0.070 ? '<ellipse cx="20" cy="21" rx="7" ry="4.500" fill="#a86c38"/>' : ''}</svg>`);
      track(bark, [[at, { o: 0 }], [at + 180, { o: 1 }]]);
      track(wood, [[saws + plank * each, { o: 0 }], [saws + plank * each + each * 0.500, { o: 1 }]]);
      const way = plank % 2 ? 1 : -1;
      track(tile.el, [[cutAt, { x: 0, y: 0, r: 0 }, OUT], [cutAt + 110, { y: -b.size * 0.150 }, IN], [cutAt + 260, { y: b.size * 0.080 }, IN], [cutAt + 800, { x: way * (b.view.width * 0.500 + width) }]]);
      tile.el.style.zIndex = '3';
    }
    // The saw is as long as a friendship: it only works if one pulls while the other does not push.
    const sw = Math.min(b.view.width * 0.960, width * 1.500);
    const swing = Math.min(width * 0.100, 26);
    const row = (one: number) => top + Math.min(height - b.size * 0.300, (one + 1) * per * b.size);
    const teeth = 30;
    const saw = b.prop(`<svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M20 6 H280 V20 ${range(teeth, (one) => `L${(280 - ((one + 0.500) / teeth) * 260).toFixed(1)} 32 L${(280 - ((one + 1) / teeth) * 260).toFixed(1)} 20`).join(' ')} Z" fill="#c4ccd8" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/><path d="M6 0 H18 V30 H6 Z M282 0 H294 V30 H282 Z" fill="#c85c3c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/></svg>`, b.mid.x, row(0), sw, Math.max(20, width * 0.110));
    saw.style.zIndex = '7';
    const strokes = 5;
    const moves: Key[] = [[saws - 500, { x: 0, y: -height * 0.300 - b.view.height * 0.400 }, OUT], [saws - 60, { x: 0, y: 0 }], ...range(planks, (one): Key[] => { const from = saws + one * each; const y = row(one) - row(0); return [...range(strokes, (stroke): Key => [from + ((stroke + 1) / strokes) * each * 0.860, { x: stroke % 2 ? -swing : swing, y: y - (1 - (stroke + 1) / strokes) * per * b.size * 0.900 }, SOFT]), ...(one < planks - 1 ? [[from + each * 0.960, { x: 0, y: y + b.size * 0.050 }] as Key] : [])]; }).flat(), [ends + 250, {}, IN], [5450, { y: b.view.height * 0.900 }]];
    track(saw, moves);
    for (const side of [-1, 1] as const) {
      const paint = side < 0 ? 0 : 1;
      const coat = catCoat(paint);
      const size = Math.min(b.view.width * 0.260, width * 0.420);
      const id = `d0926-r${side + 1}`;
      const worker = b.prop(svg('0 0 80 90', `<defs>${CHECKS(id, side < 0 ? '#d8443c' : '#3c7c5c', L)}</defs><path d="M16 88 C12 62 24 50 40 50 C56 50 68 62 64 88 Z" fill="url(#${id})" stroke="${L}" stroke-width="2.600"/>${catFace(40, 32, 20, coat, 'calm')}<g transform="translate(40 19) scale(1.500)">${TOQUE(side < 0 ? '#d8443c' : '#3c7c5c', 0, 0)}</g><path d="M${40 - side * 16} 62 L${40 - side * 38} 66" stroke="${L}" stroke-width="17" stroke-linecap="round"/><path d="M${40 - side * 16} 62 L${40 - side * 34} 65.500" stroke="${side < 0 ? '#d8443c' : '#3c7c5c'}" stroke-width="12" stroke-linecap="round"/><circle cx="${40 - side * 38}" cy="66" r="7.500" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"/>`).replace('<svg ', '<svg overflow="visible" '), b.mid.x + side * (sw / 2 - size * 0.030), row(0) - size * 0.200, size, size * 1.125);
      worker.style.zIndex = '8';
      // Each stands on a platform of its own, that comes down with the work.
      const deep = b.view.height;
      const post = (80 * deep) / size;
      const stand = b.prop(svg(`0 0 80 ${post.toFixed(0)}`, `<path d="${range(Math.ceil(post / 60), (one) => `M12 ${8 + one * 60} L68 ${68 + one * 60} M68 ${8 + one * 60} L12 ${68 + one * 60}`).join(' ')}" fill="none" stroke="#7a4c1c" stroke-width="4"/><path d="M8 6 V${post.toFixed(0)} M72 6 V${post.toFixed(0)}" stroke="${L}" stroke-width="9"/><path d="M8 6 V${post.toFixed(0)} M72 6 V${post.toFixed(0)}" stroke="#c89050" stroke-width="5"/><path d="M-4 0 H84 V9 H-4 Z" fill="#dca868" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/>`), b.mid.x + side * (sw / 2 - size * 0.030), row(0) - size * 0.200 + size * 1.125 * (88 / 90 - 0.5) + deep / 2, size, deep);
      stand.style.zIndex = '7';
      track(stand, moves.map(([time, { y, o }, ease]): Key => [time, { ...(y === undefined ? {} : { y }), ...(o === undefined ? {} : { o }) }, ease as never]));
      worker.style.transformOrigin = '50% 90%';
      track(worker, moves.map(([time, pose, ease]): Key => [time, { ...pose, ...(pose.x === undefined ? {} : { r: (pose.x / swing) * 6 }) }, ease as never]));
    }
    // Dust. It gets everywhere, and it smells of Sunday.
    for (const one of range(26, (index) => index)) {
      const plank = one % planks;
      const at = saws + plank * each + ((one * 0.618) % 1) * each * 0.800;
      const dust = b.prop('<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="#ecc88c" stroke="#a87840" stroke-width="1"/></svg>', left + ((one * 0.755) % 1) * width, row(plank) + 4, Math.max(5, b.size * 0.280));
      dust.style.zIndex = '6';
      track(dust, [[at, { o: 0, y: 0 }], [at + 1, { o: 1 }, IN], [at + 650, { y: height * 0.260 }], [at + 750, { o: 0 }]]);
    }
    b.say('swish', ...range(planks * 2, (one) => saws + (one * each) / 2 + 60));
    b.say('thud', ...range(planks, (one) => saws + one * each + each * 0.880 + 200));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8cc8e8, #ecf0d4 75%)');
    const n = phone ? 7 : 15;
    for (const one of range(n, (index) => index)) { const tall = h * (0.400 + ((one * 0.618) % 1) * 0.260); p.prop(svg('0 0 80 160', `<path d="M36 158 V130 H44 V158 Z" fill="#6c4830"/><path d="M40 4 L58 44 H50 L66 84 H54 L74 134 H6 L26 84 H14 L30 44 H22 Z" fill="${one % 2 ? '#3c7450' : '#4c8860'}" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/>`), w * ((one + 0.500) / n), tall * 0.500, tall, p.floor - h * 0.270).style.zIndex = one % 2 ? '1' : '2'; }
    const river = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 H400 V100 H0 Z" fill="#3c8cb0"/><path d="M20 26 h50 M130 16 h40 M250 30 h60 M340 18 h36 M70 52 h60 M200 62 h44 M300 74 h60 M24 80 h50" stroke="#a4dcec" stroke-width="3" stroke-linecap="round"/></svg>`, mid, w * 1.040, h * 0.300, p.floor + 1);
    river.style.zIndex = '3';
    // The log. It has turned under better people than these.
    const lw = Math.min(w * 0.900, h * 0.900);
    const lh = h * 0.170;
    const logFoot = p.floor - h * 0.120;
    const [starts, waves, falls] = [600, 5000, 6700];
    const log = p.prop(`<div style="position:absolute;inset:0;border:4px solid ${L};border-radius:${(lh * 0.340).toFixed(0)}px / 50%;box-sizing:border-box;overflow:hidden;background:#8c5c38"><div class="bark" style="position:absolute;left:0;right:0;top:-100%;height:300%;background:repeating-linear-gradient(#a87448 0 ${(lh * 0.120).toFixed(1)}px, #8c5c38 ${(lh * 0.120).toFixed(1)}px ${(lh * 0.250).toFixed(1)}px)"></div><div class="bark" style="position:absolute;left:0;right:0;top:-100%;height:300%;background:radial-gradient(ellipse, #5c3820 30%, #0000 34%) 0 0/${(lw * 0.310).toFixed(1)}px ${lh.toFixed(1)}px"></div></div><div style="position:absolute;right:0;top:0;bottom:0;width:${(lh * 0.680).toFixed(1)}px;border:4px solid ${L};border-radius:50%;box-sizing:border-box;background:repeating-radial-gradient(#ecc48c 0 5px, #d4a468 5px 9px)"></div>`, mid, lw, lh, logFoot);
    log.style.zIndex = '4';
    // It turns by whole rounds, each shorter than the last.
    const rounds: number[] = [];
    { let time = starts; let ms = 900; while (time < 9400) { rounds.push(time); time += ms; ms = time < falls ? Math.max(170, ms * 0.840) : ms * 1.450; } }
    for (const [one, at] of rounds.entries()) { const ms = (rounds[one + 1] ?? at + 900) - at; for (const bark of log.querySelectorAll('.bark')) bark.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${lh}px)` }], { delay: at, duration: ms }); }
    track(log, [[0, { y: 0, r: 0 }], ...range(22, (one): Key => [starts + one * 290, { y: one % 2 ? 0 : h * 0.008, r: one % 2 ? 0.700 : -0.700 }, SOFT]), [falls + 300, { y: -h * 0.030, r: 0 }, SOFT], [falls + 800, { y: h * 0.010 }, SOFT], [falls + 1300, { y: 0 }]]);
    const front = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 ${range(10, (one) => `Q${one * 40 + 10} 2 ${one * 40 + 20} 12 T${one * 40 + 40} 12`).join(' ')} V60 H0 Z" fill="#2c7ca0"/></svg>`, mid, w * 1.060, h * 0.170, p.floor + 1);
    front.style.zIndex = '6';
    track(front, range(9, (one): Key => [one * 1200, { x: one % 2 ? h * 0.014 : -h * 0.014 }, SOFT]));
    // Two in checked shirts. At first it is a stroll.
    const tall = h * (phone ? 0.330 : 0.380);
    const stand = logFoot - lh + h * 0.018;
    const apart = lw * 0.230;
    const steps: number[] = [];
    { let time = starts; let ms = 330; while (time < waves) { steps.push(time); time += ms; ms = Math.max(85, ms * 0.930); } while (time < falls) { steps.push(time); time += 85; } }
    for (const side of [-1, 1] as const) {
      const paint = side < 0 ? 0 : 1;
      const tone = side < 0 ? '#d8443c' : '#3c7c5c';
      const coat = catCoat(paint);
      const id = `d0926-w${side + 1}`;
      const shirt = `<defs>${CHECKS(id, tone, L)}</defs><path d="M14 33 C20 39 30 39 36 33 L41 52 C32 57 18 57 9 52 Z" fill="url(#${id})" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>`;
      const sleeves = { ...coat, fur: tone, line: L };
      type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
      const pose = (mood: 'calm' | 'happy' | 'scared', arms: Arms, hat: boolean) => { const cat = p.prop(catSitSvg(paint, mood, mood === 'scared' ? 'flat' : 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${shirt}${hat && side > 0 ? TOQUE(tone) : ''}${catHold(sleeves, '', arms as never)}${arms.map(([, [x, y]]) => `<circle cx="${x}" cy="${y}" r="4" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.500"/>`).join('')}</svg>`), mid + side * apart, tall * 0.780, tall, stand); cat.style.zIndex = '5'; return cat; };
      const [one, two, wave, oops] = [pose('calm', [[-1, [4, 42]], [1, [44, 34]]], true), pose('calm', [[-1, [6, 34]], [1, [46, 42]]], true), pose('happy', [[-1, [4, 40]], [1, [46, 14]]], true), pose('scared', [[-1, [0, 20]], [1, [50, 20]]], true)];
      const runs = steps.filter((time) => time < waves);
      const jig = (time: number, index: number): Key => [time, { y: index % 2 ? 0 : -h * 0.014, r: index % 2 ? 2.500 : -2.500 }];
      for (const [el, odd] of [[one, 0], [two, 1]] as const) track(el, [[0, { o: odd ? 0 : 1 }], ...runs.flatMap((time, index): Key[] => [[time, { ...jig(time, index)[1], o: index % 2 === odd ? 0 : 1 }], [time + 1, { o: index % 2 === odd ? 1 : 0 }]]), [waves, { o: 0 }]]);
      track(wave, [[waves, { o: 0 }], [waves + 1, { o: 1 }], ...steps.filter((time) => time > waves + 1 && time < falls).map(jig), [falls, { o: 1 }], [falls + 1, { o: 0 }]]);
      const splashAt = falls + 850 + (side > 0 ? 120 : 0);
      track(oops, [[falls, { o: 0, y: 0, r: 0 }], [falls + 1, { o: 1 }, OUT], [falls + 380, { x: side * h * 0.060, y: -h * 0.150, r: side * 26 }, IN], [splashAt, { x: side * h * 0.150, y: h * 0.420, r: side * 130 }], [splashAt + 10, { o: 0 }]]);
      const splash = p.prop(svg('0 0 100 70', '<path d="M50 68 C40 40 30 30 14 26 C26 24 36 30 42 40 C40 22 44 10 50 2 C56 10 60 22 58 40 C64 30 74 24 86 26 C70 30 60 40 50 68 Z" fill="#dcf4fc" stroke="#3c8cb0" stroke-width="2.400" stroke-linejoin="round"/>'), mid + side * (apart + h * 0.150), h * 0.240, h * 0.168, p.floor - h * 0.110);
      splash.style.zIndex = '6';
      track(splash, [[splashAt - 60, { s: 0.200, o: 0 }], [splashAt - 59, { o: 1 }, OUT], [splashAt + 200, { s: 1 }, IN], [splashAt + 520, { sy: 0.100 }], [splashAt + 530, { o: 0 }]]);
      p.say('splash', splashAt);
      // Heads come up. They are wet, and they look at the same thing.
      const head = p.prop(svg('0 0 60 50', catFace(30, 28, 20, coat, 'happy')).replace('<svg ', '<svg overflow="visible" '), mid + side * (apart + h * 0.120), tall * 0.560, tall * 0.467, p.floor - h * 0.128);
      head.style.zIndex = '5';
      track(head, [[splashAt + 500, { y: h * 0.160, o: 0 }], [splashAt + 501, { o: 1 }, OUT], [splashAt + 850, { y: 0 }], ...range(5, (beat): Key => [splashAt + 1150 + beat * 260, { y: beat % 2 ? 0 : h * 0.012, r: beat % 2 ? 4 : -4 }, SOFT])]);
    }
    // And the hat goes on running. It was the hat all along.
    const hatSize = tall * 0.560;
    const hat = p.prop(svg('0 0 40 28', TOQUE('#d8443c', 20, 19)).replace('<svg ', '<svg overflow="visible" '), mid - apart, hatSize, hatSize * 0.700, stand - tall * 0.690);
    hat.style.zIndex = '6';
    const lands = falls + 1000;
    track(hat, [...steps.map((time, index): Key => [time, { y: index % 2 ? 0 : -h * 0.014, r: index % 2 ? 2.500 : -2.500 }]), [falls + 20, { y: 0, r: 0 }, OUT], [falls + 500, { y: -h * 0.260, x: apart * 0.500, r: -20 }, IN], [lands, { y: tall * 0.690, x: apart, r: 0 }], ...range(8, (one): Key => [lands + 120 + one * 180, { y: tall * 0.690 - (one % 2 ? 0 : h * 0.034), r: one % 2 ? 0 : 5 }, one % 2 ? OUT : IN]), [9500, { y: tall * 0.690, r: 0 }]]);
    p.say('tok', ...steps.filter((_, one) => one % 3 === 0));
    p.voice('meow1', waves + 150);
    p.voice('meow4', waves + 550, 0.900, 0.400);
    p.voice('meow5', falls + 60);
    p.say('fiddle', starts, 2600, 4400);
    p.say('trumpet', lands + 200);
  }],
  show: { shapes: ['leaf', 'star', 'drop'], colors: ['#d8443c', '#3c7c5c', '#ecc48c', '#a4dcec'] },
};
export default day;
