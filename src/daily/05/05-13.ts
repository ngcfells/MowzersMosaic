/** Frog Jumping Day: frogs on a start line leap the rows, and one full of lead shot goes through them; a judge measures a jump of a hair's breadth, then the smallest frog clears the page. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

/** A frog that sits, 80 x 60, looking at us. */
const FROG = (skin: string, line: string, belly = '#f0f6cc') =>
  `<path d="M8 56 C-4 50 2 32 18 34 M72 56 C84 50 78 32 62 34" fill="${skin}" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 42 C12 22 26 18 40 18 C54 18 68 22 68 42 C68 54 58 58 40 58 C22 58 12 54 12 42 Z" fill="${skin}" stroke="${line}" stroke-width="2.4"/><path d="M22 46 C24 38 56 38 58 46 C56 56 24 56 22 46 Z" fill="${belly}"/><circle cx="24" cy="17" r="9" fill="${skin}" stroke="${line}" stroke-width="2.4"/><circle cx="56" cy="17" r="9" fill="${skin}" stroke="${line}" stroke-width="2.4"/><circle cx="24" cy="16" r="5" fill="#fff"/><circle cx="56" cy="16" r="5" fill="#fff"/><circle cx="25" cy="16" r="2.6" fill="#17120f"/><circle cx="55" cy="16" r="2.6" fill="#17120f"/><path d="M24 32 Q40 42 56 32" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/><path d="M4 58 H24 M56 58 H76" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M5 57.500 H23 M57 57.500 H75" stroke="${skin}" stroke-width="2.4" stroke-linecap="round"/>`;
/** The same in the air, from below: legs out, 80 x 100. */
const LEAP = (skin: string, line: string, belly = '#f0f6cc') =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M30 56 L16 70 L26 84 L14 98 M50 56 L64 70 L54 84 L66 98 M24 36 L8 24 M56 36 L72 24" stroke="${line}" stroke-width="10"/><path d="M30 56 L16 70 L26 84 L14 98 M50 56 L64 70 L54 84 L66 98 M24 36 L8 24 M56 36 L72 24" stroke="${skin}" stroke-width="5.600"/></g><path d="M20 34 C20 16 28 10 40 10 C52 10 60 16 60 34 C60 54 52 64 40 64 C28 64 20 54 20 34 Z" fill="${skin}" stroke="${line}" stroke-width="2.4"/><path d="M28 40 C28 30 52 30 52 40 C52 54 46 58 40 58 C34 58 28 54 28 40 Z" fill="${belly}"/><circle cx="28" cy="12" r="7.500" fill="${skin}" stroke="${line}" stroke-width="2.4"/><circle cx="52" cy="12" r="7.500" fill="${skin}" stroke="${line}" stroke-width="2.4"/><circle cx="28" cy="11" r="4" fill="#fff"/><circle cx="52" cy="11" r="4" fill="#fff"/><circle cx="28" cy="10" r="2.200" fill="#17120f"/><circle cx="52" cy="10" r="2.200" fill="#17120f"/>`;
const SKINS = [['#6ab84c', '#24501c'], ['#e0a83c', '#5c3c08'], ['#4ca8a0', '#144844']] as const;

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, width, height, bottom, top } = b.box;
    const lanes = 3;
    const wide = Math.min((width / (lanes + 1)) * 0.95, 96);
    const line = b.prop('', b.mid.x, bottom - 3, width * 1.06, 6);
    line.style.cssText += ';background:repeating-linear-gradient(90deg, #fff 0 12px, #2c2c34 12px 24px);z-index:4';
    track(line, [[250, { sx: 0 }, OUT], [550, { sx: 1 }], [2900, { o: 1 }], [3050, { o: 0 }]]);
    // Three go over the whole of it in two jumps, and where they come down the rows feel it.
    const starts = [1100, 1230, 1370];
    const hits: { x: number; y: number; at: number }[] = [];
    for (const index of range(lanes, (one) => one)) {
      const [skin, edge] = SKINS[index]!;
      const x = left + ((index + 0.5) / (lanes + 1)) * width;
      const at = starts[index]!;
      const sits = b.prop(svg('0 0 80 60', FROG(skin, edge)), x, bottom - wide * 0.36, wide, wide * 0.75);
      const flies = b.prop(svg('0 0 80 100', LEAP(skin, edge)), x, bottom - wide * 0.5, wide, wide * 1.25);
      for (const one of [sits, flies]) one.style.zIndex = '6';
      sits.style.transformOrigin = '50% 100%';
      const half = -height * 0.5;
      const down = at + 480;
      const again = down + 260;
      track(sits, [[350 + index * 90, { y: b.view.height * 0.4 }, OUT], [700 + index * 60, { y: 0 }], [at - 200, {}, SOFT], [at - 30, { sy: 0.7 }], [at, { o: 1 }], [at + 1, { o: 0 }], [down - 1, { y: half, sy: 0.7 }], [down, { o: 1 }, OUT], [down + 130, { sy: 1 }, SOFT], [again - 20, { sy: 0.7 }], [again, { o: 1 }], [again + 1, { o: 0 }]]);
      track(flies, [[at, { o: 0 }], [at + 1, { o: 1 }, OUT], [at + 240, { y: half * 1.15, s: 1.2 }, IN], [down, { y: half, s: 1 }], [down + 1, { o: 0 }], [again, { o: 0 }], [again + 1, { o: 1 }, OUT], [again + 520, { y: -b.view.height, s: 1.3 }]]);
      hits.push({ x, y: bottom + half, at: down });
      b.say('hop', at, again);
      b.say('stamp', down);
    }
    // The fourth has had a heavy breakfast.
    const fat = wide * 1.35;
    const x = left + (3.45 / (lanes + 1)) * width;
    const heavy = b.prop(svg('0 0 80 60', `${FROG('#8a9a5c', '#343c1c')}<path d="M30 48 q3 3 6 0 M44 48 q3 3 6 0" fill="none" stroke="#343c1c" stroke-width="2"/><path d="M8 -4 l6 8 M72 -4 l-6 8" stroke="#343c1c" stroke-width="2.6" stroke-linecap="round" opacity="0.600"/>`), x, bottom - fat * 0.36, fat, fat * 0.75);
    heavy.style.zIndex = '7';
    heavy.style.transformOrigin = '50% 100%';
    const thud = 3150;
    track(heavy, [[500, { y: b.view.height * 0.4 }, OUT], [850, { y: 0 }], [1500, {}, SOFT], [1750, { sy: 0.75 }, OUT], [1900, { sy: 1.120, y: -4 }, IN], [2000, { sy: 0.9, y: 0 }], [2120, { sy: 1 }], [2350, {}, SOFT], [2600, { sy: 0.6, sx: 1.150 }, OUT], [2900, { sy: 1.200, sx: 0.950, y: -fat * 0.8 }, IN], [thud, { sy: 0.6, sx: 1.200, y: 0 }], [thud + 120, { sy: 1, sx: 1 }, IN], [thud + 700, { y: b.view.height * 0.6 }]]);
    b.say('hop', 1780);
    b.say('thud', 1990);
    b.say('boom', thud);
    b.say('rumble', thud + 100);
    for (const tile of b.tiles) {
      const jolts = hits.map((hit) => ({ at: hit.at, far: Math.hypot(tile.x - hit.x, tile.y - hit.y) / width })).filter(({ far }) => far < 0.4).sort((one, two) => one.at - two.at);
      const keys: Key[] = [[1000, { y: 0 }]];
      for (const { at, far } of jolts) {
        const when = Math.max(at + far * 200, keys.at(-1)![0] + 1);
        keys.push([when, { y: 0 }, OUT], [when + 60, { y: b.size * 0.4 * (1 - far * 2.4) }], [when + 90, {}]);
      }
      const away = Math.hypot(tile.x - x, tile.y - bottom) / Math.hypot(width, height);
      const go = thud + 40 + away * 850;
      const lift = (1 - away) * height * 0.22;
      const side = tile.x < x ? -1 : 1;
      // A hole goes out from where it sat, and all above it comes after.
      keys.push([Math.max(go, keys.at(-1)![0] + 1), { y: 0, x: 0 }, OUT], [go + 170, { y: -lift, x: side * lift * 0.3, r: side * 25 }, IN], [go + 1100, { y: b.view.height - top, x: side * lift * 0.8, r: side * 160 }]);
      track(tile.el, keys);
    }
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a8dcf0, #f6f0cc)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 C60 30 130 58 200 40 C270 24 340 52 400 36 V100 Z" fill="#c8b86c"/><path d="M0 100 V72 C100 58 280 78 400 64 V100 Z" fill="#a8d07c"/></svg>', mid, w, h * 0.4);
    const track0 = p.floor - h * 0.1;
    p.prop('', mid, w, h * 0.2).style.background = 'linear-gradient(#d8b078, #b88c58)';
    // Bunting, and a box of the public.
    const flags = phone ? 8 : 18;
    p.prop(`<svg viewBox="0 0 ${flags * 30} 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q${flags * 15} 16 ${flags * 30} 4" fill="none" stroke="#6a5a4a" stroke-width="2"/>${range(flags, (one) => `<path d="M${one * 30 + 4} ${6 + Math.sin(((one + 0.5) / flags) * Math.PI) * 5} h22 l-11 24 Z" fill="${['#e0405c', '#ffd45c', '#3c9cc8'][one % 3]}"/>`).join('')}</svg>`, mid, w, h * 0.08, p.floor - h * 0.62);
    const startX = phone ? w * 0.36 : mid - h * 0.3;
    const lineMark = p.prop('', startX - h * 0.1, h * 0.016, h * 0.17, p.floor - h * 0.015);
    lineMark.style.background = '#fff';
    const wide = Math.min(h * 0.26, w * 0.3);
    const [skin, edge] = SKINS[0];
    const jumps = 1500;
    const hair = wide * 0.03;
    // The great one. All that breath, for that.
    const great = p.prop(svg('0 0 80 60', `${FROG(skin, edge)}<path d="M20 34 L34 40 L40 36 L46 40 L60 34" fill="none" stroke="#e0304c" stroke-width="3"/><circle cx="40" cy="44" r="6" fill="#ffd45c" stroke="#8a5c10" stroke-width="1.600"/>`), startX, wide, wide * 0.75, track0);
    track(great, [[500, { sy: 1 }, SOFT], [800, { sy: 1.080 }, SOFT], [1050, { sy: 0.8, sx: 1.080 }, SOFT], [1300, { sy: 0.7, sx: 1.120 }, OUT], [jumps, { sy: 1.050, sx: 1, y: -h * 0.012, x: hair }, IN], [jumps + 110, { y: 0, sy: 0.920 }], [jumps + 240, { sy: 1 }], [4900, {}, SOFT], [5100, { x: hair - wide * 0.05 }, IN], [5600, { x: -w * 0.7 }]]);
    p.say('hop', jumps - 100);
    p.say('tok', jumps + 110);
    // The judge comes with a lens and a tape, and has to look twice.
    const size = Math.min(h * 0.4, w * 0.36);
    const coat = catCoat(3);
    const LENS = '<path d="M39 40 L45 52" stroke="#5c3818" stroke-width="3.600" stroke-linecap="round"/><circle cx="36" cy="33" r="7.500" fill="#dff4fc" fill-opacity="0.550" stroke="#c89a3c" stroke-width="2.400"/>';
    const HAT = '<path d="M12 9 H38 M16 9 V-6 H34 V9 Z" fill="#2c2c38" stroke="#0c0c14" stroke-width="2" stroke-linejoin="round"/><path d="M16 5 H34" stroke="#e0304c" stroke-width="3"/>';
    const judgeX = startX + wide * 1.150;
    const judge = p.prop(catSitSvg(3, 'calm', 'up', { front: 'none' }).replace(/<\/svg>$/, `${HAT}${catHold(coat, LENS, [[-1, [28, 40]], [1, [42, 46]]])}</svg>`), judgeX, size * 0.780, size, track0 - h * 0.030);
    track(judge, [[1800, { x: w * 0.8 }], ...range(6, (one): Key => [1800 + (one + 1) * 130, { x: w * 0.8 * (1 - (one + 1) / 6), y: one % 2 ? 0 : -h * 0.014 }]), [2750, { r: 0 }, SOFT], [3050, { r: -15, x: -size * 0.060 }], [3500, {}, SOFT], [3700, { r: -8 }, SOFT], [3950, { r: -17 }], [4300, {}, SOFT], [4600, { r: 0, x: 0 }], [6750, { r: 0 }, SOFT], [7050, { r: -20 }], [7500, {}, SOFT], [8000, { r: 16 }]]);
    const tape = p.prop(`<svg viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1 H100 V13 H0 Z" fill="#ffd45c" stroke="#6a4808" stroke-width="1.500"/>${range(10, (one) => `<path d="M${one * 10 + 5} 1 V${one % 2 ? 6 : 9}" stroke="#6a4808" stroke-width="1.500"/>`).join('')}</svg>`, startX - h * 0.1 + wide * 0.4, wide * 0.8, h * 0.026, track0 + h * 0.050);
    tape.style.transformOrigin = '0 50%';
    track(tape, [[2700, { sx: 0, o: 0 }], [2710, { o: 1 }, OUT], [2950, { sx: 1 }], [4300, {}, IN], [4450, { sx: 0 }], [4460, { o: 0 }]]);
    const card = p.prop(svg('0 0 60 50', '<path d="M27 34 H33 V62 H27 Z" fill="#8a6440"/><path d="M4 2 H56 V36 H4 Z" fill="#fffaf0" stroke="#3a3440" stroke-width="2.400" stroke-linejoin="round"/><path d="M30 8 V30" stroke="#e0304c" stroke-width="1.400"/><path d="M14 19 H25 M46 19 H35 M21 15 L25.500 19 L21 23 M39 15 L34.500 19 L39 23" fill="none" stroke="#3a3440" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>'), judgeX + size * 0.42, size * 0.4, size * 0.333, track0 - size * 0.42);
    track(card, [[4250, { s: 0, o: 0 }], [4260, { o: 1 }, OUT], [4480, { s: 1.100 }, SOFT], [4620, { s: 1 }], [5500, { o: 1 }], [5700, { o: 0 }]]);
    p.voice('meow4', 3750, 1.200);
    p.say('rattle', 2750);
    p.say('tok', 4300);
    // And now, if there is no one else.
    const tiny = wide * 0.24;
    const LITTLE = ['#ff8a5c', '#7a2c10'] as const;
    const go = 6550;
    const little = p.prop(svg('0 0 80 60', FROG(...LITTLE)), startX, tiny, tiny * 0.75, track0);
    track(little, [[5300, { x: -w * 0.5 }], ...range(4, (one): Key[] => [[5300 + (one + 0.5) * 170, { x: -w * 0.5 * (1 - (one + 0.5) / 4), y: -h * 0.040 }, IN], [5300 + (one + 1) * 170, { x: -w * 0.5 * (1 - (one + 1) / 4), y: 0 }, OUT]]).flat(), [go - 350, { sy: 1 }, SOFT], [go - 20, { sy: 0.5, sx: 1.200 }], [go, { o: 1 }], [go + 1, { o: 0 }]]);
    const flies = p.prop(svg('0 0 80 100', LEAP(...LITTLE)), startX, tiny, tiny * 1.250, track0);
    track(flies, [[go, { o: 0, r: 20 }], [go + 1, { o: 1 }, OUT], [go + 900, { x: w * 0.1, y: -h * 1.300, s: 1.600, r: 30 }]]);
    const puff = p.prop(svg('0 0 60 24', '<path d="M4 22 C-2 12 10 8 14 14 C16 2 30 2 32 12 C38 4 52 8 48 16 C58 14 60 22 54 22 Z" fill="#e8d0a0" stroke="#a87c48" stroke-width="1.600"/>'), startX, tiny * 2, tiny * 0.8, track0 + 2);
    track(puff, [[go, { s: 0.200, o: 0 }], [go + 10, { o: 1 }, OUT], [go + 300, { s: 1.200 }], [go + 700, { o: 0 }]]);
    // Past the top of the page, over the sun, and down again some time later on the judge's hat.
    const lands = 8700;
    const back = p.prop(svg('0 0 80 60', FROG(...LITTLE)), judgeX, tiny, tiny * 0.75, track0 - h * 0.030 - size * 1.080);
    track(back, [[lands - 500, { y: -h, o: 0 }], [lands - 490, { o: 1 }, IN], [lands, { y: 0 }], [lands + 60, { sy: 0.6 }, OUT], [lands + 200, { sy: 1 }], [9100, { r: 0 }, SOFT], [9300, { r: 8 }, SOFT], [9500, { r: 0 }]]);
    p.say('hop', 5400, 5700, 5950);
    p.say('pew', go);
    p.say('whoosh', go + 100);
    p.say('trumpet', 7400);
    p.say('tok', lands);
    p.voice('meow3', lands + 100, 1.300);
  }],
  show: { shapes: ['star', 'paper', 'leaf'], colors: ['#6ab84c', '#ff8a5c', '#ffd45c', '#3c9cc8'] },
};
export default day;
