/** World Lindy Hop Day: partners grab hands across the squares, swing out, and let go; a big band strikes up, and a dancer goes over a shoulder and does not come down till the last note. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catHold, catSitSvg, sitShoulder } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    // Two and two they have each other by the hand; one step, two steps, and round, all of them on the same beat.
    const beat = 330;
    const start = 400;
    for (const tile of b.tiles) {
      const leads = tile.col % 2 === 0;
      const alone = leads && tile.col === b.cols - 1;
      const pair = Math.floor(tile.col / 2);
      const side = leads ? -1 : 1;
      const half = alone ? 0 : b.size / 2;
      const middle = -side * half;
      const spin = (pair + tile.row) % 2 ? 1 : -1;
      // On its place round the middle of the two, at an angle and so far out.
      const at = (degrees: number, far = 1): Key[1] => { const angle = (degrees * Math.PI) / 180; return { x: middle + side * Math.cos(angle) * half * far, y: side * Math.sin(angle) * half * far, r: degrees }; };
      if (!alone) {
        const hands = cover(tile, `inset:auto;left:${leads ? 82 : -18}%;top:38%;width:36%;height:24%;border-radius:40%;background:${leads ? '#e0506c' : '#3c8ab8'};border:1.500px solid #2c1c28`);
        track(hands, [[start - 60, { s: 0 }, OUT], [start + 120, { s: 1 }]]);
      }
      const off = tile.row * 26 + pair * 18;
      const keys: Key[] = [[start + off, at(0), SOFT]];
      for (const step of range(4, (one) => one)) keys.push([start + off + (step + 0.5) * beat, { ...at(0, 0.860), y: -b.size * 0.140, r: step % 2 ? 8 : -8 }, SOFT], [start + off + (step + 1) * beat, { ...at(0, 1), y: 0 }, SOFT]);
      const swing = start + off + 4 * beat;
      for (const step of range(16, (one) => one)) keys.push([swing + ((step + 1) / 16) * beat * 5, at(spin * (step + 1) * 45, 1 + Math.min(0.300, step * 0.040))]);
      // And out. And they let go.
      const lets = swing + beat * 5;
      const end = at(spin * 720, 1.300);
      const fly = side * (b.view.width * 0.750 + b.size);
      keys.push([lets + 170, { x: end.x! + side * b.size * 0.300, r: spin * 740 }, IN], [Math.min(5550, lets + 850 + b.random() * 180), { x: fly, y: -b.size * (1 + b.random() * 3), r: spin * 1200 }]);
      track(tile.el, keys);
      tile.el.style.zIndex = String(4 + ((tile.row + pair) % 2));
    }
    b.say('snare', ...range(12, (one) => start + one * beat));
    b.say('drum-low', ...range(6, (one) => start + one * beat * 2));
    b.say('swish', start + 4 * beat, start + 7 * beat);
    b.say('whoosh', start + 9 * beat + 200);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#3c1c44, #7c2c54)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.7);
    for (const [index, side] of ([-1, 0, 1] as const).entries()) {
      const beam = p.prop('<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M44 0 H56 L98 200 H2 Z" fill="#ffe8a0" opacity="0.180"/></svg>', mid + side * span * 0.3, span * 0.34, h * 1.1);
      beam.style.transformOrigin = '50% 0';
      track(beam, range(11, (one): Key => [one * 990, { r: ((one + index) % 2 ? 1 : -1) * 9 }, SOFT]));
    }
    // The stand: three rows of cats would be a big band; on a phone it is a small one that plays like a big one.
    const stage = p.floor - h * 0.34;
    p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V12 H0 Z" fill="#c8864c"/><path d="M0 12 H400 V60 H0 Z" fill="#8c5430"/></svg>`, mid, w, h * 0.12, stage + h * 0.12);
    p.prop('', mid, w, h * 0.23).style.background = 'repeating-linear-gradient(90deg, #ffffff18 0 2px, transparent 2px 60px), linear-gradient(#d8985c, #b87840)';
    const band = Math.min(h * 0.3, span * 0.27);
    const beat = 330;
    const strikes = 700;
    const last = 8300;
    const horn = (coat: ReturnType<typeof catCoat>) => catHold(coat, '<path d="M26 29 H42 L52 21 V39 L42 32 H26 Z" fill="#ffd45c" stroke="#7a5414" stroke-width="1.500" stroke-linejoin="round"/><path d="M31 32 V37 H39 V32" fill="none" stroke="#7a5414" stroke-width="1.600"/>', [[1, [38, 35]], [-1, [31, 34]]]);
    const bass = (coat: ReturnType<typeof catCoat>) => catHold(coat, '<path d="M30 62 C20 60 21 50 27 47 C22 42 26 35 32 35 C38 35 42 42 37 47 C43 50 44 60 34 62 Z" fill="#b86c34" stroke="#4a2410" stroke-width="1.600" stroke-linejoin="round"/><path d="M32 40 V4 M30.500 8 V52 M33.500 8 V52" stroke="#4a2410" stroke-width="1.300"/><path d="M29 2 H35 V7 H29 Z" fill="#4a2410"/>', [[-1, [30, 47]], [1, [34, 22]]]);
    const drums = (coat: ReturnType<typeof catCoat>) => catHold(coat, '<path d="M4 46 H20 V56 H4 Z M31 46 H47 V56 H31 Z" fill="#e0506c" stroke="#4a1424" stroke-width="1.500"/><ellipse cx="12" cy="46" rx="8" ry="2.600" fill="#fff8e8" stroke="#4a1424" stroke-width="1.300"/><ellipse cx="39" cy="46" rx="8" ry="2.600" fill="#fff8e8" stroke="#4a1424" stroke-width="1.300"/><circle cx="25" cy="56" r="9" fill="#fff8e8" stroke="#4a1424" stroke-width="1.800"/><path d="M12 36 L8 45 M38 36 L42 45" stroke="#7a5414" stroke-width="1.700" stroke-linecap="round"/>', [[-1, [13, 37]], [1, [37, 37]]]);
    const players = phone ? [[3, horn, -0.340], [1, drums, 0], [6, bass, 0.340]] as const : [[3, horn, -0.42], [0, horn, -0.250], [1, drums, 0], [6, bass, 0.230], [5, horn, 0.410]] as const;
    for (const [index, [paint, plays, spot]] of players.entries()) {
      const cat = p.prop(catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${plays(catCoat(paint))}</svg>`), mid + spot * span, band * 0.78, band, stage + h * 0.012);
      const hops: Key[] = [[strikes, { y: 0, r: 0 }, SOFT]];
      for (const step of range(23, (one) => one)) hops.push([strikes + (step + 1) * beat, { y: step % 2 ? 0 : -h * 0.012, r: ((step + index) % 2 ? 1 : -1) * 4 }, SOFT]);
      // The last note is a long one.
      track(cat, [...hops, [last, { r: 0, y: 0 }, OUT], [last + 200, { y: -h * 0.030, sy: 1.060 }, SOFT], [last + 900, { y: 0, sy: 1 }]]);
    }
    const size = h * 0.34;
    const floor = p.floor - h * 0.045;
    const spread = size * 0.44;
    const coat = catCoat(0);
    const TIE = '<path d="M25 32.500 L18 29 V36 Z M25 32.500 L32 29 V36 Z" fill="#3c8ab8" stroke="#142c40" stroke-width="1.300" stroke-linejoin="round"/>';
    const lead = (arms: string) => p.prop(catSitSvg(0, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${TIE}${arms}</svg>`), mid - spread, size * 0.78, size, floor);
    const throws = strikes + beat * 9;
    const catches = last + 420;
    const holds = lead(`${catArm(coat, sitShoulder(-1), [8, 44])}${catArm(coat, sitShoulder(1), [48, 42])}`);
    const waits = lead(`${catArm(coat, sitShoulder(-1), [8, 18])}${catArm(coat, sitShoulder(1), [42, 18])}`);
    const steps: Key[] = [[strikes, { x: 0, y: 0, r: 0 }, SOFT]];
    for (const step of range(8, (one) => one)) steps.push([strikes + (step + 1) * beat, { x: (step % 2 ? -1 : 1) * size * 0.080, y: step % 2 ? 0 : -h * 0.030, r: step % 2 ? -10 : 8 }, SOFT]);
    track(holds, [...steps, [throws, { x: 0, y: 0, r: -12 }], [throws + 1, { o: 0 }]]);
    // It keeps its arms up. It looks at its wrist, where there is no watch. It keeps its arms up.
    track(waits, [[throws, { o: 0, x: 0, r: -12 }], [throws + 1, { o: 1 }, OUT], [throws + 250, { r: 0, y: -h * 0.020 }, SOFT], ...range(11, (one): Key => [throws + 500 + one * beat, { x: (one % 2 ? 1 : -1) * size * 0.050, y: one % 2 ? 0 : -h * 0.012, r: one % 2 ? 5 : -5 }, SOFT]), [last - 200, { x: spread * 0.7, y: 0, r: 0 }, SOFT], [catches, {}, OUT], [catches + 120, { y: h * 0.012, sy: 0.920 }, SOFT], [catches + 330, { y: 0, sy: 1 }]]);
    const SKIRT = '<path d="M13 44 C18 40 32 40 37 44 L45 58 C36 64 14 64 5 58 Z" fill="#e0506c" stroke="#5c1428" stroke-width="1.700" stroke-linejoin="round"/><path d="M9 55 C18 60 32 60 41 55" fill="none" stroke="#ffd45c" stroke-width="1.900"/><path d="M34 6 C29 0 28 8 33 9 C28 12 32 17 35 11 C38 17 42 12 37 9 C42 8 40 0 34 6 Z" fill="#e0506c" stroke="#5c1428" stroke-width="1.200" stroke-linejoin="round"/>';
    const dancer = p.prop(catSitSvg(5, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${SKIRT}${catArm(catCoat(5), sitShoulder(-1), [2, 40])}${catArm(catCoat(5), sitShoulder(1), [48, 24])}</svg>`), mid + spread, size * 0.78, size, floor);
    dancer.style.transformOrigin = '50% 60%';
    dancer.style.zIndex = '4';
    const own: Key[] = [[strikes, { x: 0, y: 0, r: 0 }, SOFT]];
    for (const step of range(8, (one) => one)) own.push([strikes + (step + 1) * beat, { x: (step % 2 ? 1 : -1) * size * 0.080, y: step % 2 ? 0 : -h * 0.030, r: step % 2 ? 10 : -8 }, SOFT]);
    const high = -h * (phone ? 0.36 : 0.3);
    const drift = range(10, (one): Key => [throws + 700 + one * 370, { x: -spread + Math.sin(one * 1.100) * span * 0.200, y: high + Math.cos(one * 1.700) * h * 0.050, r: -360 - one * 72 }]);
    track(dancer, [...own, [throws, { x: 0, y: 0, r: 0 }, OUT], [throws + 330, { x: -spread, y: high * 0.900, r: -190 }, SOFT], ...drift, [last, { x: -spread * 0.300, y: high, r: -1080 }, IN], [catches, { x: -spread * 0.300, y: -size * 0.480, r: -1080 }, OUT], [catches + 120, { y: -size * 0.420 }, SOFT], [catches + 330, { y: -size * 0.480 }, SOFT], [9900, { r: -1074 }]]);
    for (const index of range(12, (one) => one)) {
      const at = strikes + 100 + index * 620;
      const note = p.prop(svg('0 0 24 30', `<path d="M8 24 V5 L20 2 V20" fill="none" stroke="#2c1028" stroke-width="5"/><path d="M8 24 V5 L20 2 V20" fill="none" stroke="${['#ffd45c', '#8ad8e8', '#ff9ab0'][index % 3]}" stroke-width="2.600"/><g fill="${['#ffd45c', '#8ad8e8', '#ff9ab0'][index % 3]}" stroke="#2c1028" stroke-width="1.200"><ellipse cx="5.500" cy="24.500" rx="4.200" ry="3.200"/><ellipse cx="17.500" cy="20.500" rx="4.200" ry="3.200"/></g>`), mid + players[index % players.length]![2] * span + band * 0.24, h * 0.048, h * 0.06, stage - band * 0.8);
      track(note, [[at, { s: 0.2, o: 0 }], [at + 40, { o: 1 }, OUT], [at + 1200, { y: -h * 0.2, x: (index % 2 ? 1 : -1) * h * 0.050, s: 1, r: index % 2 ? 14 : -14 }], [at + 1500, { o: 0 }]]);
    }
    p.say('snare', ...range(22, (one) => strikes + one * beat));
    p.say('drum-low', ...range(11, (one) => strikes + one * beat * 2));
    p.say('trumpet', strikes, strikes + beat * 4, strikes + beat * 9, strikes + beat * 14, strikes + beat * 18, last);
    p.say('twang', ...range(6, (one) => strikes + beat * (1 + one * 4)));
    p.say('whoosh', throws);
    p.voice('meow5', throws + 200, 1.200);
    p.voice('trill2', catches);
  }],
  show: { shapes: ['star', 'spark', 'dot'], colors: ['#ffd45c', '#e0506c', '#8ad8e8', '#ff9ab0'] },
};
export default day;
