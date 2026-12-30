/** Raccoon Appreciation Day: small black hands lift the lid of the board, rummage, and pass out the tiles; raccoons in a row wash one biscuit very well, and look at the empty paws. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#24242c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** Its face, 80 x 70, with the mask it was born in; the eyes look to `look` (-1 to 1) and down by `low`. */
const FACE = (look = 0, low = 0, mouth = '<path d="M36 55 q4 4 8 0" fill="none" stroke="#24242c" stroke-width="2.600" stroke-linecap="round"/>') => `<path d="M14 28 L12 6 L32 14 M66 28 L68 6 L48 14" fill="#8c8c98" ${S}/><path d="M18 21 L17 12 L26 16 Z M62 21 L63 12 L54 16 Z" fill="#e4e4ec"/><path d="M40 10 C60 10 74 24 76 42 C70 58 56 66 40 66 C24 66 10 58 4 42 C6 24 20 10 40 10 Z" fill="#a4a4b0" ${S}/><path d="M40 24 C52 20 66 26 74 42 C66 52 54 52 46 44 L40 40 L34 44 C26 52 14 52 6 42 C14 26 28 20 40 24 Z" fill="#fff"/><path d="M36 38 C30 30 16 32 9 42 C16 50 30 50 36 40 Z M44 38 C50 30 64 32 71 42 C64 50 50 50 44 40 Z" fill="${L}"/><circle cx="25" cy="40" r="5.600" fill="#fff"/><circle cx="55" cy="40" r="5.600" fill="#fff"/><circle cx="${25 + look * 2.600}" cy="${40 + low * 2.600}" r="3" fill="${L}"/><circle cx="${55 + look * 2.600}" cy="${40 + low * 2.600}" r="3" fill="${L}"/><path d="M28 54 C28 44 52 44 52 54 C52 64 28 64 28 54 Z" fill="#fff"/><path d="M35 47 C35 43 45 43 45 47 C45 52 35 52 35 47 Z" fill="${L}"/>${mouth}`;
/** A hand, 40 x 40, with the fingers down. */
const HAND = `<path d="M10 20 C6 26 5 32 8 35 C11 36 13 32 14 27 C14 33 14 38 18 38 C21 38 21 32 21 27 C22 33 24 38 27 37 C30 35 28 30 27 25 C31 29 34 31 36 28 C37 24 32 21 30 16 V2 H10 Z" fill="${L}" stroke="#5c5c6c" stroke-width="1.800" stroke-linejoin="round"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, width, height } = b.box;
    const [tins, lifts, passes, ends] = [80, 800, 1500, 4700];
    // Wednesday night, and somebody has put out a board.
    for (const tile of b.tiles) {
      const own = b.random();
      const at = tins + own * 350;
      const rib = tile.col % 2 ? '#8c9ca4' : '#a4b4bc';
      const tin = cover(tile, `inset:-1px;background:linear-gradient(90deg, #6c7c84, ${rib} 30%, #c4d0d4 50%, ${rib} 70%, #6c7c84)`);
      track(tin, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
    }
    const each = (ends - passes) / b.rows;
    const step = b.size;
    const headW = Math.min(width * 0.460, 170);
    const headH = headW * 0.875;
    // The hole gets lower as the bin gets emptier, and whoever is in it gets lower too.
    const sinks = (lift: number): Key[] => range(b.rows + 1, (row): Key => [passes + row * each, { y: lift + row * step, r: row % 2 ? 4 : -4 }, SOFT]);
    const up = -headH * 0.560;
    const face = b.prop([-1, 0, 1].map((look) => `<div class="look" style="position:absolute;inset:0">${svg('0 0 80 70', FACE(look, look ? 0.400 : 0)).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`).join(''), b.mid.x, top + headH * 0.500, headW, headH, true);
    // What is in the bin is seen over it, and never under it.
    const den = b.prop('', b.view.width / 2, b.view.height / 2, b.view.width, b.view.height, true);
    den.style.zIndex = '1';
    den.style.clipPath = `inset(-100vh 0 ${(b.view.height - bottom).toFixed(1)}px 0)`;
    den.append(face);
    track(face, [[lifts, { y: headH * 0.300, o: 0 }], [lifts + 1, { o: 1 }, OUT], [lifts + 350, { y: up }], ...sinks(up), [ends + 250, { r: 0 }, IN], [5450, { y: height + b.view.height * 0.600 }]]);
    face.querySelectorAll<HTMLElement>('.look').forEach((look, one) => look.animate(range(18, (beat) => ({ opacity: beat % 6 === [0, 2, 4][one] || beat % 6 === [5, 1, 3][one] ? 1 : 0, easing: 'steps(1, end)' })), { delay: lifts, duration: 5600 - lifts, fill: 'both' }));
    const lidW = width * 1.140;
    const lidH = Math.min(width * 0.240, 80);
    const lid = b.prop(`<svg viewBox="0 0 220 50" preserveAspectRatio="none" aria-hidden="true"><path d="M92 14 C92 0 128 0 128 14" fill="none" stroke="${L}" stroke-width="8"/><path d="M92 14 C92 0 128 0 128 14" fill="none" stroke="#c4d0d4" stroke-width="3.400"/><path d="M12 38 C30 12 190 12 208 38 Z" fill="#a4b4bc" ${S}/><path d="M3 37 H217 V47 H3 Z" fill="#c4d0d4" ${S}/></svg>`, b.mid.x, top - lidH * 0.300, lidW, lidH);
    lid.style.zIndex = '4';
    const hat = -headH * 1.130;
    track(lid, [[tins, { y: -b.view.height * 0.500, o: 1 }, IN], [tins + 420, { y: 0 }], [lifts - 160, { y: 0, r: 0 }], [lifts - 80, { r: -2 }], [lifts, { r: 0 }, OUT], [lifts + 350, { y: hat, r: -7 }], ...range(b.rows + 1, (row): Key => [passes + row * each, { y: hat + row * step, r: row % 2 ? -9 : -3 }, SOFT]), [ends + 250, { r: -6 }, IN], [5450, { y: height + b.view.height * 0.600 }]]);
    const hw = Math.min(width * 0.170, 60);
    for (const side of [-1, 1] as const) {
      const hand = b.prop(svg('0 0 40 40', side < 0 ? HAND : `<g transform="translate(40 0) scale(-1 1)">${HAND}</g>`), b.mid.x + side * width * 0.270, top, hw);
      hand.style.zIndex = '6';
      const digs: Key[] = range(b.rows * 2, (beat): Key => { const row = beat / 2; const out = beat % 2 === (side < 0 ? 0 : 1); return [passes + (beat + 0.500) * (each / 2), { x: side * (out ? width * 0.250 : -width * 0.060), y: row * step + (out ? -hw * 0.300 : hw * 0.300), r: side * (out ? -40 : 8) }, SOFT]; });
      // Its arm comes over the rim from inside.
      const bow = 'M20 10 C20 -16 42 -18 45 8 L50 240';
      const arm = b.prop(svg('0 0 40 40', `<g${side < 0 ? '' : ' transform="translate(40 0) scale(-1 1)"'}><path d="${bow}" fill="none" stroke="${L}" stroke-width="19" stroke-linecap="round"/><path d="${bow}" fill="none" stroke="#8c8c98" stroke-width="14" stroke-linecap="round"/></g>`), b.mid.x + side * width * 0.270, top, hw);
      den.append(arm);
      track(arm, [[lifts - 420, { y: hw * 0.800, o: 0 }], [lifts - 419, { o: 1 }, OUT], [lifts - 220, { y: 0 }], [passes - 200, { x: 0, y: 0 }, SOFT], ...digs.map(([time, { x, y }, ease]): Key => [time, { x: x!, y: y! }, ease]), [ends + 250, { x: 0 }, IN], [5450, { y: height + b.view.height * 0.600 }]]);
      track(hand, [[lifts - 420, { y: -hw * 0.200, x: 0, o: 0, sy: 0.300 }], [lifts - 419, { o: 1 }, OUT], [lifts - 220, { sy: 1 }], [passes - 200, { x: 0, y: 0, r: 0 }, SOFT], ...digs, [ends + 250, { x: 0, r: 0 }, IN], [5450, { y: height + b.view.height * 0.600 }]]);
    }
    for (const tile of b.tiles) {
      const own = b.random();
      const side = tile.dx < 0 ? -1 : 1;
      const at = passes + tile.row * each + (1 - Math.abs(tile.dx) / (width / 2)) * each * 0.700;
      track(tile.el, [[at, { x: 0, y: 0, r: 0, s: 1 }, OUT], [at + 260, { x: side * width * (0.200 + own * 0.120), y: -height * (0.060 + own * 0.080), r: side * 90, s: 0.800 }, IN], [at + 760, { x: side * (width * 0.350 + b.view.width * (0.120 + own * 0.250)), y: bottom - tile.y + b.view.height * 0.250, r: side * (220 + own * 160) }], [at + 780, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    b.say('clank', tins + 420, lifts, lifts + 380);
    b.say('rattle', passes, passes + 1100, passes + 2200);
    b.voice('chitter', 1300, 0.800, 0.500);
    b.voice('chitter', 3600, 0.850, 0.500);
    b.say('stamp', 5150);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#1c2448, #4c5c8c 75%)');
    const moon = p.prop('<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26" fill="#fff4cc"/><circle cx="21" cy="23" r="5" fill="#ecdca4"/><circle cx="38" cy="37" r="7" fill="#ecdca4"/></svg>', w * (phone ? 0.800 : 0.840), h * 0.140, h * 0.140, p.floor - h * 0.770);
    moon.style.zIndex = '1';
    for (const one of range(phone ? 5 : 11, (index) => index)) { const tall = h * (0.340 + ((one * 0.618) % 1) * 0.160); p.prop(svg('0 0 60 140', '<path d="M27 140 V100 H33 V140 Z" fill="#141c30"/><path d="M30 4 C52 20 58 50 50 78 C46 98 14 98 10 78 C2 50 8 20 30 4 Z" fill="#2c3c5c"/>'), w * ((one + 0.500) / (phone ? 5 : 11)), tall * 0.430, tall, p.floor - h * 0.240).style.zIndex = '1'; }
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16 C80 4 180 14 260 8 C320 4 370 12 400 10 V100 H0 Z" fill="#3c5c50" stroke="#24242c" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>', w / 2, w * 1.020, h * 0.330, p.floor + 1).style.zIndex = '2';
    const count = phone ? 3 : 5;
    const step = Math.min((w * 0.960) / count, h * 0.340);
    const size = Math.min(step * 1.060, h * 0.420);
    const foot = p.floor - h * 0.100;
    const x = (one: number) => w / 2 + (one - (count - 1) / 2) * step;
    const [starts, last] = [700, 6400];
    const turn = (last - starts) / count;
    const water = p.floor - h * 0.090;
    type Pose = 'wait' | 'wash' | 'empty';
    // The body, 100 x 120; the arms are what matters.
    const RACCOON = (pose: Pose, look: number) => {
      const arm = (side: number, hx: number, hy: number) => `<path d="M${50 + side * 22} 76 Q${50 + side * 34} ${(76 + hy) / 2 + 6} ${hx} ${hy}" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M${50 + side * 22} 76 Q${50 + side * 34} ${(76 + hy) / 2 + 6} ${hx} ${hy}" fill="none" stroke="#8c8c98" stroke-width="10" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="6.500" fill="${L}"/><path d="M${hx - 4} ${hy + 2} v7 M${hx} ${hy + 3} v8 M${hx + 4} ${hy + 2} v7" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
      const hands = pose === 'wash' ? [40, 118, 60, 118] : pose === 'empty' ? [28, 82, 72, 82] : [40, 100, 60, 100];
      const mouth = pose === 'empty' ? '<ellipse cx="40" cy="57" rx="3.400" ry="3.800" fill="#24242c"/>' : undefined;
      return svg('0 0 100 130', `<path d="M74 118 C96 118 100 92 88 78" fill="none" stroke="${L}" stroke-width="20" stroke-linecap="round"/><path d="M74 118 C96 118 100 92 88 78" fill="none" stroke="#a4a4b0" stroke-width="15" stroke-linecap="round"/><path d="M74 118 C96 118 100 92 88 78" fill="none" stroke="${L}" stroke-width="15" stroke-dasharray="8 9"/><path d="M22 126 C16 90 28 62 50 62 C72 62 84 90 78 126 Z" fill="#8c8c98" ${S}/><path d="M36 126 C32 100 40 78 50 78 C60 78 68 100 64 126 Z" fill="#d4d4dc"/><g transform="translate(6 0) scale(1.100)">${FACE(look, pose === 'empty' || pose === 'wash' ? 1 : 0.200, mouth)}</g>${arm(-1, hands[0]!, hands[1]!)}${arm(1, hands[2]!, hands[3]!)}`).replace('<svg ', '<svg overflow="visible" ');
    };
    for (const one of range(count, (index) => index)) {
      const mine = starts + one * turn;
      const make = (pose: Pose, look: number) => { const el = p.prop(RACCOON(pose, look), x(one), size * 0.770, size, foot); el.style.zIndex = '4'; return el; };
      const [before, wash, after, empty] = [make('wait', -1), make('wash', 0), make('wait', 1), make('empty', 0)];
      const sad = last + 500 + one * 130;
      const done = mine + turn - 160;
      if (one) track(before, [[0, { o: 1 }], ...range(Math.max(1, Math.floor(mine / 700)), (beat): Key => [300 + beat * 600, { y: beat % 2 ? 0 : -h * 0.006 }, SOFT]).filter(([time]) => time < mine), [mine, { o: 1 }], [mine + 1, { o: 0 }]]);
      else track(before, [[0, { o: 0 }]]);
      track(wash, [[0, { o: one ? 0 : 1 }], [mine, { o: one ? 0 : 1 }], [mine + 1, { o: 1 }], ...range(Math.floor((turn - 260) / 110), (beat): Key => [mine + 60 + beat * 110, { r: beat % 2 ? 2 : -2, y: beat % 2 ? 0 : h * 0.006 }]), [done, { o: 1, r: 0, y: 0 }], [done + 1, { o: 0 }]]);
      track(after, [[done, { o: 0 }], [done + 1, { o: 1 }], [sad, { o: 1 }], [sad + 1, { o: 0 }]]);
      track(empty, [[sad, { o: 0, y: 0 }], [sad + 1, { o: 1 }, SOFT], [sad + 500, { r: 4 }, SOFT], [sad + 1100, { r: -4 }, SOFT], [sad + 1700, { r: 0 }]]);
      p.say('squeak', mine + 200, mine + 500);
      p.say('splash', mine + 80);
      for (const drop of range(4, (index) => index)) { const from = mine + 150 + drop * (turn / 5); const bead = p.prop('<svg viewBox="0 0 14 18" aria-hidden="true"><path d="M7 1 C12 9 13 17 7 17 C1 17 2 9 7 1 Z" fill="#c4e8f8" stroke="#24242c" stroke-width="1.400"/></svg>', x(one), h * 0.022, h * 0.028, water - h * 0.010); bead.style.zIndex = '7'; track(bead, [[from, { y: 0, o: 0 }], [from + 1, { o: 1 }, OUT], [from + 160, { x: (drop - 1.500) * h * 0.040, y: -h * 0.060 }, IN], [from + 360, { x: (drop - 1.500) * h * 0.060, y: h * 0.020 }], [from + 370, { o: 0 }]]); }
    }
    // The biscuit. At the first it is a biscuit, at the third it is an idea.
    const bs = size * 0.260;
    const biscuit = p.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="17" fill="#e0a458" ${S}/><circle cx="14" cy="15" r="3" fill="#7c4824"/><circle cx="26" cy="17" r="3" fill="#7c4824"/><circle cx="18" cy="27" r="3" fill="#7c4824"/>`), x(0), bs, bs, foot - size * 0.020);
    biscuit.style.zIndex = '6';
    biscuit.style.transformOrigin = '50% 50%';
    const whole = (one: number) => 1 - (one / count) * 0.950;
    track(biscuit, [[0, { x: 0, y: 0, s: 1 }], ...range(count, (one): Key[] => { const mine = starts + one * turn; const scrubs = Math.floor((turn - 260) / 110); return [...range(scrubs, (beat): Key => [mine + 60 + beat * 110, { x: x(one) - x(0) + (beat % 2 ? 1 : -1) * bs * 0.080, y: bs * (beat % 2 ? 0.120 : 0), s: whole(one) + (whole(one + 1) - whole(one)) * ((beat + 1) / scrubs), r: beat * 25 }]), ...(one < count - 1 ? [[mine + turn - 160, { y: 0 }, OUT] as Key, [mine + turn - 60, { x: (x(one) + x(one + 1)) / 2 - x(0), y: -h * 0.060 }, IN] as Key] : [[last - 60, { o: 1 }] as Key, [last + 60, { o: 0 }] as Key])]; }).flat()]);
    const stream = p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 ${range(10, (one) => `Q${one * 40 + 10} 4 ${one * 40 + 20} 10 T${one * 40 + 40} 10`).join(' ')} V60 H0 Z" fill="#3c7cac" opacity="0.940"/><path d="M20 24 h50 M130 32 h40 M240 22 h60 M330 36 h40 M80 44 h40 M280 50 h50" stroke="#a4dcf4" stroke-width="2.600" stroke-linecap="round"/></svg>`, w / 2, w * 1.060, h * 0.130, p.floor + 1);
    stream.style.zIndex = '5';
    track(stream, range(9, (one): Key => [one * 1200, { x: one % 2 ? h * 0.012 : -h * 0.012 }, SOFT]));
    for (const one of range(count, (index) => index)) { const mark = p.prop(`<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M8 13 C8 3 23 3 23 13 C23 20 15 20 15 27" fill="none" stroke="#24242c" stroke-width="7.400" stroke-linecap="round"/><path d="M8 13 C8 3 23 3 23 13 C23 20 15 20 15 27" fill="none" stroke="#fff4cc" stroke-width="3.600" stroke-linecap="round"/><circle cx="15" cy="35" r="3.800" fill="#fff4cc" stroke="#24242c" stroke-width="1.800"/></svg>`, x(one), h * 0.052, h * 0.070, foot - size * 1.040); mark.style.zIndex = '6'; const at = last + 900 + one * 130; track(mark, [[at, { s: 0, o: 1 }, OUT], [at + 160, { s: 1.200 }, SOFT], [at + 280, { s: 1 }]]); }
    p.voice('chitter', last + 700, 0.700, 0.500);
    p.voice('chitter', last + 1600, 0.900, 0.400);
    p.say('oar', 300, 3600);
  }],
  show: { shapes: ['star', 'paw', 'bubble'], colors: ['#a4a4b0', '#fff4cc', '#e0a458', '#a4dcf4'] },
};
export default day;
