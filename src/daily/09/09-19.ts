/** Meow Like a Pirate Day: a broadside from a cat's ship, and the board goes down by the bow, flag last; X marks the spot, they dig, and the treasure is a tin that nobody has an opener for. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c2430';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** A hat for a head whose middle is at x, y and which is r wide to each side. */
const HAT = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) scale(${r / 13})"><path d="M-17 1 C-14 -9 -8 -15 0 -15 C8 -15 14 -9 17 1 C8 -4 -8 -4 -17 1 Z" fill="#2c2430" stroke="#f0c44c" stroke-width="1.600" stroke-linejoin="round"/><path d="M-4 -10 L-3 -7 M4 -10 L3 -7" stroke="#fff" stroke-width="1"/><circle cx="0" cy="-6.500" r="3" fill="#fff"/><path d="M-3 -8 L-3.400 -11 L-0.800 -9 M3 -8 L3.400 -11 L0.800 -9" fill="#fff"/></g>`;
const PATCH = (x: number, y: number, r: number) => `<path d="M${x - r * 1.050} ${y - r * 0.500} L${x + r} ${y + r * 0.150}" stroke="#2c2430" stroke-width="${r * 0.120}"/><path d="M${x + r * 0.180} ${y - r * 0.250} h${r * 0.500} v${r * 0.300} q${-r * 0.250} ${r * 0.300} ${-r * 0.500} 0 Z" fill="#2c2430"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [comes, fires, sinks] = [100, 1300, 2900];
    // Planks. She was a good board.
    const tones = ['#b87c48', '#a86c3c', '#c48c54'];
    const shots = range(5, (one) => ({ x: left + width * [0.220, 0.720, 0.460, 0.840, 0.300][one]!, y: top + height * [0.300, 0.220, 0.520, 0.620, 0.720][one]!, at: fires + one * 260 }));
    const hole = Math.max(b.size * 1.250, width * 0.090);
    const angle = 0.420;
    const tip = { x: right, y: bottom };
    for (const tile of b.tiles) {
      const own = b.random();
      const plank = cover(tile, `inset:0;background:${tones[(tile.row + Math.floor(tile.col / 3)) % 3]!};border-top:1px solid #6c4424;border-bottom:1px solid #6c4424;box-sizing:border-box`);
      track(plank, [[comes + own * 300, { o: 0 }], [comes + 200 + own * 300, { o: 1 }]]);
      const shot = shots.find(({ x, y }) => Math.hypot(tile.x - x, tile.y - y) < hole);
      if (shot) {
        const out = { x: (tile.x - shot.x) * 3 + (own - 0.500) * width * 0.300, y: (tile.y - shot.y) * 2 - height * 0.200 };
        const at = shot.at + 330;
        track(tile.el, [[at, { x: 0, y: 0, r: 0 }, OUT], [at + 350, { x: out.x * 0.600, y: out.y, r: own * 300 - 150 }, IN], [at + 1000, { x: out.x, y: bottom - tile.y + height * 0.450, r: own * 600 - 300 }], [at + 1050, { o: 0 }]]);
        tile.el.style.zIndex = '4';
        continue;
      }
      // All of them turn as one about the bow, which has had enough, and go where bows go.
      const turned = (part: number, down: number): { x: number; y: number; r: number } => { const a = angle * part; const [dx, dy] = [tile.x - tip.x, tile.y - tip.y]; return { x: dx * Math.cos(a) - dy * Math.sin(a) - dx, y: dx * Math.sin(a) + dy * Math.cos(a) - dy + down, r: (a * 180) / Math.PI }; };
      const deep = height * 1.250 + b.view.height * 0.120;
      track(tile.el, [[fires + 400, { x: 0, y: 0, r: 0 }], [sinks - 500, turned(0.120, 0)], [sinks, turned(0.250, height * 0.020)], [sinks + 700, turned(0.800, height * 0.180)], [sinks + 1300, turned(1, height * 0.520)], [sinks + 2050, turned(1.150, deep)]]);
    }
    for (const { x, y, at } of shots) {
      const ball = b.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#3c3844" stroke="#1c1820" stroke-width="2"/><circle cx="14" cy="13" r="4" fill="#8c8898"/></svg>', x, y, Math.max(16, width * 0.060));
      ball.style.zIndex = '9';
      track(ball, [[at, { x: -(x - left) - b.view.width * 0.060, y: bottom - y - height * 0.140, s: 1, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 170, { x: -(x - left) * 0.480, y: Math.min(0, -height * 0.120), s: 1.300 }, IN], [at + 330, { x: 0, y: 0, s: 0.800 }], [at + 331, { o: 0 }]]);
      const bang = b.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 2 L36 18 L52 8 L44 24 L58 30 L44 36 L52 52 L36 42 L30 58 L24 42 L8 52 L16 36 L2 30 L16 24 L8 8 L24 18 Z" fill="#ffc84c" stroke="#d8542c" stroke-width="3" stroke-linejoin="round"/></svg>', x, y, hole * 2.600);
      bang.style.zIndex = '8';
      track(bang, [[at + 320, { s: 0.200, o: 0 }], [at + 321, { o: 1 }, OUT], [at + 450, { s: 1 }], [at + 620, { o: 0, s: 1.200 }]]);
      b.say('boom', at);
      b.say('crackle', at + 330);
    }
    // The flag goes last. It is a matter of manners.
    const flag = b.prop(svg('0 0 60 90', `<path d="M8 4 V88" stroke="${L}" stroke-width="5" stroke-linecap="round"/><g class="cloth" style="transform-origin:8px 24px"><path d="M10 8 C24 2 38 16 56 8 V40 C38 48 24 34 10 40 Z" fill="#f4f0e4" stroke="${L}" stroke-width="2.600"/><path d="M18 16 h10 v10 h-10 Z M38 16 h8 v9 h-8 Z M28 26 h10 v9 h-10 Z" fill="#4c8cc8"/></g>`), left + width * 0.140, top - height * 0.080, width * 0.180, width * 0.270);
    flag.style.zIndex = '3';
    flag.querySelector('.cloth')!.animate([{ transform: 'skewY(-5deg)' }, { transform: 'skewY(6deg)' }], { duration: 300, iterations: 18, direction: 'alternate', easing: 'ease-in-out' });
    track(flag, [[comes, { y: height * 0.200, o: 0 }], [comes + 1, { o: 0 }], [comes + 500, { y: 0, o: 1 }], [sinks, { x: 0, y: 0, r: 0 }], [sinks + 800, { x: width * 0.160, y: height * 0.120, r: 14 }], [sinks + 1500, { x: width * 0.340, y: height * 0.560, r: 20 }], [sinks + 2150, { y: height * 0.950 }], [sinks + 2450, { y: height * 1.300 }]]);
    // The sea is in front of everything, as it is in the end.
    const waves = Math.max(4, Math.round((b.view.width * 1.300) / 90));
    const wave = (y: number, dip: number) => `M0 ${y} ${range(waves, (one) => `Q${one * 40 + 10} ${y - dip} ${one * 40 + 20} ${y} T${one * 40 + 40} ${y}`).join(' ')}`;
    const sea = b.prop(`<svg viewBox="0 0 ${waves * 40} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${wave(10, 8)} V100 H0 Z" fill="#2c7ca8"/><path d="${wave(26, 7)}" fill="none" stroke="#8cd4ec" stroke-width="2.400"/></svg>`, b.mid.x, bottom + b.view.height * 0.200, b.view.width * 1.300, height * 0.300 + b.view.height * 0.400);
    sea.style.zIndex = '7';
    track(sea, [[comes, { y: b.view.height * 0.600 }, OUT], [comes + 800, { y: 0, x: 0 }], ...range(9, (one): Key => [comes + 1200 + one * 400, { x: one % 2 ? 10 : -10, y: one % 2 ? 0 : 5 }, SOFT]), [sinks + 1900, { y: 0 }, IN], [5550, { y: b.view.height * 0.700 }]]);
    // She lies to port with all her guns out, and the captain has a hat.
    const sw = Math.min(width * 0.560, b.view.width * 0.480);
    const coat = catCoat(2);
    const ship = b.prop(svg('0 0 160 150', `<path d="M70 104 V8" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M72 14 C104 24 108 60 76 78 C88 56 86 34 72 14 Z" fill="#c8344c" ${S}/><path d="M66 22 C36 32 30 64 64 80 C52 60 54 40 66 22 Z" fill="#e4dccc" ${S}/><path d="M70 6 L48 0 V14 L70 16 Z" fill="${L}"/><g transform="translate(114 82)">${catFace(0, 0, 13, coat, 'happy')}${PATCH(0, 0, 13)}${HAT(0, -9, 13)}</g><path d="M4 92 L20 98 H130 L152 84 C152 118 138 140 118 146 H40 C18 140 6 120 4 92 Z" fill="#8c5834" ${S}/><path d="M12 110 H146" stroke="#f0c44c" stroke-width="4"/>${[36, 64, 92, 120].map((x) => `<path d="M${x - 6} 118 h12 v12 h-12 Z" fill="${L}"/><circle cx="${x}" cy="124" r="4" fill="#6c6878"/>`).join('')}`), Math.max(left + sw * 0.180, b.mid.x - b.view.width / 2 + sw * 0.560), bottom - height * 0.120 - sw * 0.240, sw, sw * 0.940);
    ship.style.zIndex = '6';
    track(ship, [[comes, { x: -b.view.width * 0.700 }, OUT], [fires - 200, { x: 0, r: 0 }], ...shots.map((_, one): Key => [fires + one * 260 + 40, { x: one % 2 ? 0 : -width * 0.030, r: one % 2 ? 0 : -4 }, SOFT]), [fires + 1500, { x: 0, r: 0 }], [sinks + 600, { r: 3 }, SOFT], [sinks + 1300, { r: -2, x: 0 }, IN], [5450, { x: -b.view.width * 0.800, r: 0 }]]);
    b.voice('meow4', 700, 0.750, 0.500);
    b.say('bubble', sinks + 1000, sinks + 1500, sinks + 2100);
    b.say('splash', sinks + 700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const [digs, clang, lifts, opens, gives] = [900, 3300, 3900, 5400, 6900];
    p.sky('linear-gradient(#5cc4e4, #bcecf4 55%)');
    p.prop('', mid, w, h * 0.180, p.floor - h * 0.260).style.cssText += ';background:linear-gradient(#2c9cc4, #5cc8d8);z-index:1';
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C100 0 300 0 400 20 V100 H0 Z" fill="#f4dca0"/><path d="M0 20 C100 0 300 0 400 20" fill="none" stroke="#c8a464" stroke-width="2"/></svg>', mid, w * 1.040, h * 0.340).style.zIndex = '2';
    p.prop(svg('0 0 100 150', `<path d="M40 148 C52 110 46 80 58 50" fill="none" stroke="${L}" stroke-width="13"/><path d="M40 148 C52 110 46 80 58 50" fill="none" stroke="#b8845c" stroke-width="8"/><path d="M58 48 C36 26 14 32 4 54 C24 46 42 52 58 48 C50 20 34 6 16 10 C36 22 46 36 58 48 C62 18 78 6 94 12 C76 24 66 36 58 48 C78 32 94 40 99 60 C82 48 70 50 58 48 Z" fill="#4ca45c" ${S}/><circle cx="52" cy="55" r="6" fill="#8c5834" stroke="${L}" stroke-width="2"/><circle cx="65" cy="54" r="6" fill="#8c5834" stroke="${L}" stroke-width="2"/>`), w * (phone ? 0.120 : 0.130), h * 0.460, h * 0.690, p.floor - h * 0.180).style.zIndex = '2';
    const pitX = mid;
    const pit = p.floor - h * 0.120;
    const mark = p.prop(svg('0 0 100 40', '<path d="M22 8 L78 32 M78 8 L22 32" stroke="#d8344c" stroke-width="9" stroke-linecap="round"/>'), pitX, h * 0.260, h * 0.104, pit);
    mark.style.zIndex = '3';
    track(mark, [[digs + 200, { o: 1 }], [digs + 500, { o: 0 }]]);
    const hole = p.prop(svg('0 0 100 30', '<ellipse cx="50" cy="15" rx="48" ry="13" fill="#8c6434" stroke="#6c4824" stroke-width="2"/><ellipse cx="50" cy="18" rx="40" ry="9" fill="#5c3c20"/>'), pitX, h * 0.460, h * 0.138, pit + h * 0.020);
    hole.style.zIndex = '3';
    hole.style.transformOrigin = '50% 50%';
    track(hole, [[digs + 200, { s: 0 }], ...range(6, (one): Key => [digs + 300 + one * 380, { s: 0.250 + one * 0.150 }, OUT])]);
    // The crew. Two spades, one plan.
    const tall = h * (phone ? 0.400 : 0.460);
    const gap = Math.min(w * 0.330, h * 0.420);
    const crew = ([[-1, 0], [1, 3]] as const).map(([side, paint]) => {
      const coat = catCoat(paint);
      const inner = -side as 1 | -1;
      const pose = (mood: 'calm' | 'happy' | 'scared', arms: readonly (readonly [1 | -1, readonly [number, number]])[], thing = '', ears: 'up' | 'flat' = 'up') => {
        const cat = p.prop(catSitSvg(paint, mood, ears, { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${side < 0 ? HAT(25, 10, 13) + PATCH(25, 20, 13) : '<path d="M12.500 15 C14 5 36 5 37.500 15 C30 11 20 11 12.500 15 Z" fill="#d8344c" stroke="#2c2430" stroke-width="1.300"/><path d="M37 13 l7 -2 l-3 6 Z" fill="#d8344c" stroke="#2c2430" stroke-width="1.200" stroke-linejoin="round"/>'}${catHold(coat, thing, arms as never)}</svg>`), pitX + side * gap, tall * 0.780, tall, p.floor - h * 0.050);
        cat.style.zIndex = '5';
        return cat;
      };
      const to = (x: number) => 25 + inner * x;
      const spade = `<g transform="translate(${to(20)} 44) rotate(${inner * -28})"><path d="M0 -20 V12" stroke="#2c2430" stroke-width="4" stroke-linecap="round"/><path d="M0 -20 V12" stroke="#b8845c" stroke-width="2.200" stroke-linecap="round"/><path d="M-5 10 H5 V18 Q0 25 -5 18 Z" fill="#b4bcc8" stroke="#2c2430" stroke-width="1.400" stroke-linejoin="round"/></g>`;
      const dig = pose('calm', [[inner, [to(20), 46]], [-inner as 1 | -1, [to(13), 36]]], spade);
      const joy = pose('happy', [[-1, [2, 16]], [1, [48, 16]]]);
      const stare = pose('calm', [[-1, [15, 50]], [1, [35, 50]]]);
      const lost = pose('scared', [[-1, [1, 38]], [1, [49, 38]]], '', 'flat');
      track(dig, [[0, { o: 1, r: 0 }], ...range(12, (one): Key => [digs + one * 190 + (side > 0 ? 95 : 0), { r: one % 2 ? 0 : inner * 11, y: one % 2 ? 0 : h * 0.012 }, SOFT]), [lifts, { o: 1, r: 0, y: 0 }], [lifts + 1, { o: 0 }]]);
      track(joy, [[lifts, { o: 0 }], [lifts + 1, { o: 1 }], ...range(6, (one): Key => [lifts + 200 + one * 200, { y: one % 2 ? 0 : -h * 0.060 }, one % 2 ? OUT : IN]), [opens + 300, { o: 1, y: 0 }], [opens + 301, { o: 0 }]]);
      track(stare, [[opens + 300, { o: 0 }], [opens + 301, { o: 1 }, SOFT], [opens + 800, { r: inner * 8 }], [gives, { o: 1, r: inner * 8 }], [gives + 1, { o: 0 }]]);
      // "I thought you had it."
      track(lost, [[gives, { o: 0 }], [gives + 1, { o: 1 }], ...range(9, (one): Key => [gives + 200 + one * 300, { r: one % 2 ? 4 : -4, y: one % 2 ? 0 : -h * 0.010 }, SOFT])]);
      return { side, paint };
    });
    for (const one of range(24, (index) => index)) {
      const at = digs + 100 + one * 95;
      const side = crew[one % 2]!.side;
      const clod = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 12 L6 4 L14 3 L18 10 L12 17 Z" fill="#e4c07c" stroke="#a88048" stroke-width="1.600"/></svg>', pitX + side * h * 0.050, h * 0.034, h * 0.034, pit);
      clod.style.zIndex = '6';
      track(clod, [[at, { o: 0 }], [at + 1, { o: 1 }, OUT], [at + 260, { x: -side * h * 0.140, y: -h * (0.180 + ((one * 0.618) % 1) * 0.120), r: 90 }, IN], [at + 560, { x: -side * h * (0.260 + ((one * 0.755) % 1) * 0.100), y: h * 0.020, r: 200 }], [at + 600, { o: 0 }]]);
    }
    // Iron bands, brass lock. And inside...
    const cw = h * 0.360;
    const chestFoot = pit - h * 0.010;
    const chest = p.prop(svg('0 0 120 70', `<path d="M4 4 H116 V66 H4 Z" fill="#a86c3c" ${S}/><path d="M22 4 V66 M98 4 V66" stroke="#f0c44c" stroke-width="8"/><path d="M48 -2 H72 V22 H48 Z" fill="#f0c44c" ${S}/><circle cx="60" cy="10" r="3.600" fill="${L}"/>`).replace('<svg ', '<svg overflow="visible" '), pitX, cw, cw * 0.583, chestFoot);
    const lid = p.prop(svg('0 0 120 44', `<path d="M4 42 V30 C6 8 30 3 60 3 C90 3 114 8 116 30 V42 Z" fill="#b87c48" ${S}/><path d="M22 42 V12 M98 42 V12" stroke="#f0c44c" stroke-width="8"/>`), pitX, cw, cw * 0.367, chestFoot - cw * 0.570);
    for (const el of [chest, lid]) el.style.zIndex = '4';
    lid.style.transformOrigin = '50% 100%';
    const rises: Key[] = [[lifts, { y: h * 0.250, o: 0 }], [lifts + 1, { o: 0 }], [lifts + 60, { o: 1 }, OUT], [lifts + 700, { y: 0 }]];
    track(chest, [...rises, [opens, { sx: 1 }], [opens + 90, { sx: 1.040 }], [opens + 220, { sx: 1 }]]);
    track(lid, [...rises, [opens, { y: 0, sy: 1 }, OUT], [opens + 260, { y: -cw * 0.060, sy: -0.350 }]]);
    const glow = p.prop('', pitX, h * 1.100, h * 1.100, chestFoot + h * 0.250);
    glow.style.cssText += ';background:repeating-conic-gradient(#ffe48c 0 9deg, #ffe48c00 9deg 24deg);-webkit-mask-image:radial-gradient(circle, #000, #0000 62%);mask-image:radial-gradient(circle, #000, #0000 62%);z-index:2';
    glow.style.transformOrigin = '50% 50%';
    track(glow, [[opens, { o: 0, s: 0.300 }, OUT], [opens + 400, { o: 0.900, s: 1 }], [gives, { o: 0.900, r: 30 }], [gives + 300, { o: 0 }]]);
    const tinW = h * 0.200;
    const tin = p.prop(svg('0 0 100 84', `<path d="M6 16 V68 C6 84 94 84 94 68 V16 Z" fill="#c4ccd8" ${S}/><path d="M6 28 V60 C6 76 94 76 94 60 V28 C94 42 6 42 6 28 Z" fill="#4c9cd8" ${S}/><path d="M28 54 C38 42 56 42 66 54 L76 46 V64 L66 56 C56 68 38 66 28 54 Z" fill="#fff" stroke="${L}" stroke-width="2" stroke-linejoin="round"/><circle cx="38" cy="53" r="2.200" fill="${L}"/><ellipse cx="50" cy="16" rx="44" ry="12" fill="#e4e8f0" ${S}/><ellipse cx="50" cy="16" rx="33" ry="8" fill="none" stroke="#9ca4b4" stroke-width="2.400"/>`), pitX, tinW, tinW * 0.840, chestFoot - cw * 0.420);
    tin.style.zIndex = '4';
    chest.style.zIndex = '5';
    track(tin, [[opens, { y: h * 0.100, o: 0 }], [opens + 60, { o: 1 }, OUT], [opens + 600, { y: -h * 0.120 }, SOFT], ...range(3, (one): Key => [gives + 700 + one * 700, { r: 0, y: -h * 0.120 }]).flatMap(([time, pose]): Key[] => [[time, pose], [time + 90, { r: 9, y: -h * 0.100 }], [time + 220, { r: 0, y: -h * 0.120 }]])]);
    // A question goes up over the island. It has the shape of an opener.
    const ask = p.prop(svg('0 0 110 80', `<path d="M10 40 C10 18 28 8 55 8 C82 8 100 18 100 38 C100 58 82 66 60 66 L50 78 L46 66 C24 64 10 58 10 40 Z" fill="#fff" ${S}/><path d="M34 30 C28 24 34 18 40 22 L60 40 M60 34 C54 28 60 18 68 24 L76 34 L70 44 Z" fill="none" stroke="${L}" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 52 L74 20" stroke="#d8344c" stroke-width="5" stroke-linecap="round"/>`), pitX, h * 0.240, h * 0.175, chestFoot - cw * 0.420 - h * 0.330);
    ask.style.zIndex = '7';
    track(ask, [[gives + 300, { s: 0, o: 1 }, OUT], [gives + 480, { s: 1.120 }, SOFT], [gives + 620, { s: 1 }]]);
    p.say('gust', ...range(6, (one) => digs + one * 380));
    p.say('clank', clang);
    p.say('trumpet', opens + 80);
    p.voice('trill1', lifts + 200);
    p.voice('meow2', lifts + 700, 0.850, 0.500);
    p.voice('meow5', gives + 150, 0.900, 0.500);
    p.voice('meow3', gives + 1400, 0.850, 0.500);
    p.say('tok', gives + 700, gives + 1400, gives + 2100);
  }],
  show: { shapes: ['fish', 'coin', 'star', 'bone'], colors: ['#d8344c', '#f0c44c', '#4c9cd8', '#fff'] },
};
export default day;
