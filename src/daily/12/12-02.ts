/** Fritters Day: batter covers the tiles, they sizzle, bob, turn over and are fished out; a cat blows on a hot fritter, and blows, and it sails away over the snow. */
import { IN, OUT, SOFT, cover, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c3020';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const LUMP = 'M12 40 C2 34 6 18 18 18 C22 6 40 6 43 16 C56 16 60 32 50 40 C50 52 32 56 27 49 C20 54 10 50 12 40 Z';
const FRITTER = `<path d="${LUMP}" fill="#dc9444" ${S}/><path d="M20 26 q5 -6 11 -4 M38 26 q6 2 6 7 M22 40 q6 4 12 1" fill="none" stroke="#a8642c" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><circle cx="26" cy="19" r="2.400"/><circle cx="36" cy="17" r="2"/><circle cx="33" cy="30" r="2.600"/><circle cx="17" cy="33" r="2"/><circle cx="45" cy="38" r="2"/></g>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [pours, turns, fishes] = [80, 2000, 3100];
    const oil = b.prop('<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 45%, #fcd47c, #e8a83c);border:9px solid #4c4c5c;border-radius:16px;box-sizing:border-box"></div>', b.mid.x, b.mid.y, width * 1.090, height * 1.060, true);
    oil.style.zIndex = '1';
    track(oil, [[0, { o: 0 }], [450, { o: 1 }], [5050, { o: 1 }], [5450, { o: 0 }]]);
    const lines = Math.max(3, Math.min(5, Math.round(height / (width * 0.300))));
    const lane = height / lines;
    for (const tile of b.tiles) {
      const own = b.random();
      const raw = cover(tile, 'inset:-6%', svg('0 0 60 60', `<path d="${LUMP}" fill="#fcecc4" ${S}/><path d="M20 26 q5 -6 11 -4" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`));
      const done = cover(tile, 'inset:-6%', svg('0 0 60 60', FRITTER));
      const at = pours + own * 700;
      track(raw, [[at, { o: 0, y: -b.size * 1.500, s: 0.700 }], [at + 1, { o: 1 }, IN], [at + 220, { y: 0, sy: 0.700, s: 1 }, OUT], [at + 340, { sy: 1.120 }, SOFT], [at + 450, { sy: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 200, duration: 120, fill: 'forwards' });
      const flip = turns + own * 750;
      raw.animate([{ rotate: 'x 0deg' }, { rotate: 'x 90deg' }], { delay: flip, duration: 130, easing: 'ease-in', fill: 'forwards' });
      track(done, [[flip + 129, { o: 0, sy: 0.050 }], [flip + 130, { o: 1 }, OUT], [flip + 270, { sy: 1.120 }, SOFT], [flip + 380, { sy: 1 }]]);
      const line = Math.min(lines - 1, Math.floor((tile.y - top) / lane));
      const way = line % 2 ? -1 : 1;
      const part = way > 0 ? (tile.x - left) / width : 1 - (tile.x - left) / width;
      const go = fishes + line * 330 + part * 420;
      const bobs = Math.floor((go - at - 700) / 170);
      track(tile.el, [[at + 450, { x: 0, y: 0, r: 0 }], ...range(bobs, (one): Key => [at + 520 + one * 170, { x: (((one * 0.618 + own) % 1) - 0.500) * b.size * 0.180, y: (one % 2 ? 1 : -1) * b.size * 0.080, r: (one % 2 ? 1 : -1) * 6 * own }, SOFT]), [go, { x: 0, y: 0 }, IN], [go + 420, { x: way * (width * (1 - part) + lane), y: -lane * 0.250, r: way * 50 }, 'linear'], [go + 900, { x: way * (width * (1 - part) + b.view.width * 0.600), y: -lane * 0.700, r: way * 120 }]]);
      tile.el.style.zIndex = '4';
      if (own < 0.260) { const fizz = b.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="#fff4c4" stroke="#e8a83c" stroke-width="2"/></svg>', tile.x + b.size * 0.500, tile.y, b.size * 0.340); fizz.style.zIndex = '5'; const start = at + 500; track(fizz, [[start - 1, { o: 0 }], ...range(4, (one): Key[] => [[start + one * 420, { o: 1, s: 0.200, y: 0 }, OUT], [start + 300 + one * 420, { s: 1, y: -b.size * 0.300 }], [start + 301 + one * 420, { o: 0 }]]).flat()]); }
    }
    for (const line of range(lines, (index) => index)) {
      const way = line % 2 ? -1 : 1;
      const size = lane * 1.050;
      const spoon = b.prop(svg('0 0 220 100', `<path d="M96 46 H214" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M96 46 H214" stroke="#a4744c" stroke-width="8" stroke-linecap="round"/><ellipse cx="54" cy="50" rx="48" ry="40" fill="#c4ccd8" ${S}/>${[[36, 36], [56, 32], [74, 42], [34, 58], [54, 56], [72, 64], [50, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#8c94a4"/>`).join('')}`), b.mid.x, top + lane * (line + 0.500), size * 2.200, size);
      spoon.style.zIndex = '3';
      spoon.style.scale = `${-way} 1`;
      const far = width / 2 + size * 1.600;
      const at = fishes + line * 330 - 160;
      track(spoon, [[at - 1, { x: -way * far, o: 0 }], [at, { o: 1 }, 'linear'], [at + 580, { x: way * width * 0.500, y: 0 }, 'linear'], [at + 1060, { x: way * (width * 0.500 + b.view.width * 0.600 + size), y: -lane * 0.450 }]]);
    }
    b.say('splash', pours + 200, pours + 500);
    b.say('rattle', pours + 900, turns + 200, turns + 900);
    b.say('pop', turns + 200, turns + 450, turns + 700);
    b.say('swish', ...range(lines, (line) => fishes + line * 330));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4c4e4, #e4ecf8 76%)');
    const [smells, one1, two, three, lands] = [500, 1500, 2700, 4000, 7600];
    p.prop(hills('#fff', '#e8f0fc'), mid, w * 1.020, h * 0.420).style.zIndex = '1';
    for (const [x, up, size] of (phone ? [[0.620, 0.260, 0.180], [0.900, 0.330, 0.140]] : [[0.560, 0.260, 0.240], [0.680, 0.340, 0.160], [0.930, 0.270, 0.260]]) as [number, number, number][]) { const tree = p.prop(svg('0 0 80 110', `<path d="M34 108 V88 H46 V108 Z" fill="#94603c" ${S}/><path d="M6 90 L40 42 L74 90 Z M12 60 L40 20 L68 60 Z M20 34 L40 3 L60 34 Z" fill="#4c8c74" ${S}/><path d="M20 34 L40 3 L60 34 C52 40 48 30 40 36 C32 30 28 40 20 34 Z" fill="#fff" ${S}/>`), w * x, h * size * 0.727, h * size, p.floor - h * up); tree.style.zIndex = '1'; }
    // An open window on a cold day: the sill, a plate, and patience, of which there is little.
    const wide = phone ? w * 0.620 : h * 0.900;
    const wall = p.prop('', wide * 0.100, wide * 0.200, p.floor, p.floor);
    wall.style.cssText += `;background:#e8b48c;border-right:5px solid ${L};box-sizing:border-box;z-index:6`;
    const sillY = p.floor - h * 0.110;
    const sill = p.prop('', wide * 0.500, wide, h * 0.130, p.floor);
    sill.style.cssText += `;background:linear-gradient(#d49c6c, #b47c50);border:4px solid ${L};border-left:0;border-radius:0 8px 0 0;box-sizing:border-box;z-index:5`;
    const tall = h * (phone ? 0.420 : 0.500);
    const kx = wide * (phone ? 0.330 : 0.360);
    const coat = catCoat(6);
    const BLOW = `<ellipse cx="25" cy="27" rx="2.600" ry="3" fill="${L}"/><path d="M13 24 q-4 3 0 6 M37 24 q4 3 0 6" fill="none" stroke="${coat.line}" stroke-width="1.500" stroke-linecap="round"/>`;
    const SCARF = `<path d="M13 32 C20 37 30 37 37 32 L38 38 C30 43 20 43 12 38 Z" fill="#5c9cd4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/>`;
    const make = (mood: 'calm' | 'happy' | 'scared', extra: string, front?: 'left') => { const el = p.prop(catSitSvg(6, mood, 'up', front ? { front } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${SCARF}${extra}</svg>`), kx, tall * 0.780, tall, sillY + h * 0.010); el.style.zIndex = '7'; return el; };
    const [waits, blows, gone, waves] = [make('happy', ''), make('calm', BLOW), make('scared', catHold(coat, '', [[1, [48, 26]]] as never), 'left'), make('happy', catHold(coat, '', [[1, [47, 12]]] as never), 'left')];
    const puffs = [one1, two, three];
    const only = (spans: [number, number][], moves: Key[]) => { const keys: Key[] = spans[0]![0] > 0 ? [[0, { o: 0 }]] : []; for (const [from, to] of spans) { if (from) keys.push([from, { o: 0 }]); keys.push([from + 1, { o: 1 }], ...moves.filter(([at]) => at > from + 1 && at < to)); if (to < 10000) keys.push([to, { o: 1 }], [to + 1, { o: 0 }]); } return keys; };
    track(waits, only([[0, one1], [one1 + 700, two], [two + 700, three]], [[smells, { r: 0 }, SOFT], [smells + 400, { r: 5 }, SOFT], [smells + 800, { r: 0 }]]));
    track(blows, only(puffs.map((at): [number, number] => [at, at + 700]), puffs.flatMap((at): Key[] => [[at + 200, { r: -7, sy: 1.040 }, IN], [at + 340, { r: 9, sy: 0.980 }, SOFT], [at + 680, { r: 0, sy: 1 }]])));
    track(gone, only([[three + 700, lands - 400]], [[three + 900, { y: -h * 0.020 }, IN], [three + 1050, { y: 0 }], [three + 2200, { r: 6 }, SOFT]]));
    track(waves, only([[lands - 400, 10000]], range(8, (one): Key => [lands - 100 + one * 260, { r: one % 2 ? 4 : -4 }, SOFT])));
    const fs = h * (phone ? 0.150 : 0.180);
    const fx = wide * (phone ? 0.780 : 0.740);
    const plate = p.prop(svg('0 0 120 30', `<path d="M4 6 H116 C108 24 90 27 60 27 C30 27 12 24 4 6 Z" fill="#fff" ${S}/><path d="M18 13 H102" stroke="#5c9cd4" stroke-width="3" stroke-linecap="round"/>`), fx, fs * 1.500, fs * 0.375, sillY + h * 0.020);
    plate.style.zIndex = '7';
    const rest = sillY - fs * 0.160;
    const fritter = p.prop(svg('0 0 60 60', FRITTER), fx, fs, fs, rest);
    fritter.style.zIndex = '8';
    fritter.style.transformOrigin = '50% 50%';
    const goal = { x: w * (phone ? 0.820 : 0.800) - fx, y: p.floor - h * 0.230 - rest };
    track(fritter, [[one1 + 320, { x: 0, y: 0, r: 0 }, OUT], [one1 + 480, { r: 12, x: fs * 0.050 }, SOFT], [one1 + 760, { r: -5 }, SOFT], [one1 + 950, { r: 0, x: 0 }], [two + 320, { y: 0 }, OUT], [two + 550, { y: -fs * 0.700, r: 22, x: fs * 0.120 }, IN], [two + 850, { y: 0, r: 0, x: fs * 0.060 }], [three + 320, { y: 0 }, OUT], [three + 900, { x: (w - fx) * 0.300, y: -h * 0.330, r: 380 }, SOFT], [three + 1900, { x: (w - fx) * 0.620, y: -h * 0.480, r: 800, s: 0.850 }, SOFT], [three + 2700, { x: goal.x * 0.950, y: -h * 0.360, r: 1000, s: 0.700 }, IN], [lands, { x: goal.x, y: goal.y, r: 1440, s: 0.550 }, OUT], [lands + 200, { y: goal.y + fs * 0.130 }]]);
    // It is still hot. Presently there is a hole in the snow, and out of the hole there comes a smell.
    const snow = p.prop(svg('0 0 120 40', `<path d="M2 38 C10 16 26 20 34 10 C46 22 74 22 86 10 C94 20 110 16 118 38 Z" fill="#fff" ${S}/>`), fx + goal.x, fs * 1.200, fs * 0.400, rest + goal.y + fs * 0.080);
    snow.style.zIndex = '9';
    track(snow, [[lands - 30, { o: 0, sy: 0.200 }], [lands, { o: 1 }, OUT], [lands + 180, { sy: 1.300 }, SOFT], [lands + 380, { sy: 1 }]]);
    for (const one of range(9, (index) => index)) {
      const far = one > 5;
      const at = far ? lands + 300 + (one - 6) * 550 : 100 + one * 620;
      const steam = p.prop('<svg viewBox="0 0 30 60" aria-hidden="true"><path d="M15 57 C4 46 26 38 15 27 C5 18 22 12 16 3" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>', (far ? fx + goal.x : fx) + ((one % 3) - 1) * fs * 0.220, fs * 0.220, fs * 0.440, (far ? rest + goal.y : rest) - fs * (far ? 0.300 : 0.780));
      steam.style.zIndex = '9';
      if (far || at + 900 < three) track(steam, [[at, { o: 0, y: fs * 0.100 }], [at + 250, { o: 0.900 }, SOFT], [at + 900, { y: -fs * 0.350, o: 0 }]]);
      else steam.remove();
    }
    for (const at of puffs) { const wind = p.prop('<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M4 14 H76 C94 14 92 2 82 4 M4 24 H98 C116 24 114 38 102 34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>', (kx + fx) / 2 + tall * 0.080, tall * 0.340, tall * 0.113, sillY - tall * 0.470); wind.style.zIndex = '9'; wind.style.transformOrigin = '0 50%'; track(wind, [[at + 260, { o: 0, sx: 0.200 }], [at + 280, { o: 1 }, OUT], [at + 520, { sx: at === three ? 1.500 : 1 }], [at + 760, { o: 0 }]]); }
    for (const one of range(phone ? 12 : 24, (index) => index)) { const flake = p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="#fff"/></svg>', w * ((one * 0.755) % 1), h * 0.014, h * 0.014, 0); flake.style.zIndex = '3'; const at = ((one * 0.570) % 1) * 4000; track(flake, [[at, { y: 0 }, 'linear'], [at + 5800, { y: p.floor * 0.980, x: (one % 2 ? 1 : -1) * h * 0.080 }]]); }
    p.voice('smack', smells + 300, 1, 0.500);
    p.say('gust', ...puffs.map((at) => at + 280));
    p.say('whoosh', three + 500);
    p.say('spin', three + 1500);
    p.voice('meow4', three + 800, 1.100, 0.500);
    p.say('snow', lands);
    p.say('burner', lands + 200);
  }],
  show: { shapes: ['flake', 'dot', 'heart'], colors: ['#dc9444', '#fcecc4', '#5c9cd4', '#fff'] },
};
export default day;
