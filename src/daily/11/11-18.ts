/** Apple Cider Day: a big screw is turned, the board is pressed, and runs out below as gold; the steam of one mug goes round a chilly orchard like a scarf, tree by tree. */
import { IN, OUT, SOFT, cover, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#4c2c24';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const APPLE = (tone: string) => `<path d="M30 18 C20 8 6 14 6 32 C6 48 18 56 30 52 C42 56 54 48 54 32 C54 14 40 8 30 18 Z" fill="${tone}" ${S}/><path d="M30 18 C30 12 32 8 36 5" fill="none" ${S}/><path d="M36 12 C42 4 50 6 52 8 C48 16 40 16 36 12 Z" fill="#7cb454" stroke="${L}" stroke-width="2"/><path d="M14 30 C14 24 17 21 21 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.700"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [ripe, turns, done, ends] = [80, 1200, 4000, 4700];
    const crate = b.prop(`<div style="position:absolute;inset:0;border:7px solid #a87454;border-top:0;outline:3px solid ${L};box-sizing:border-box;background:repeating-linear-gradient(90deg, #dcac7c 0 26px, #c4905c 26px 29px)"></div>`, b.mid.x, b.mid.y, width * 1.060, height * 1.020, true);
    crate.style.zIndex = '1';
    const drop = height * 0.860;
    for (const tile of b.tiles) {
      const own = b.random();
      const apple = cover(tile, 'inset:-3%', svg('0 0 60 60', APPLE(['#dc4438', '#e8a43c', '#b43c3c', '#a4bc4c'][(tile.row * 2 + tile.col) % 4]!)));
      const at = ripe + own * 650;
      track(apple, [[at, { o: 0, s: 0.300 }], [at + 30, { o: 1 }, OUT], [at + 230, { s: 1.120 }, SOFT], [at + 350, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 60, duration: 160, fill: 'forwards' });
      // The plate comes down a turn at a time, and the higher an apple lies the more it has to give.
      const part = (tile.y - top) / height;
      tile.el.style.zIndex = '3';
      tile.el.style.transformOrigin = '50% 100%';
      track(tile.el, [[turns, { y: 0, sy: 1, sx: 1 }], ...range(5, (one): Key[] => { const share = (one + 1) / 5; return [[turns + one * 560 + 180, {}, SOFT], [turns + one * 560 + 480, { y: (1 - part) * drop * share, sy: 1 - 0.860 * share, sx: 1 + 0.120 * Math.sin(share * 3) }]]; }).flat(), [done, { o: 1 }], [done + 260, { o: 0 }]]);
    }
    const plate = b.prop(svg('0 0 300 40', `<path d="M4 6 H296 V34 H4 Z" fill="#8c5c40" ${S}/><path d="M14 14 H286" stroke="#a87454" stroke-width="4" stroke-linecap="round"/>`), b.mid.x, top - width * 0.066, width * 1.020, width * 0.136);
    plate.style.zIndex = '6';
    const screwH = height * 1.150;
    const screw = b.prop(`<div style="position:absolute;inset:0;background:repeating-linear-gradient(168deg, #c4ccd4 0 9px, #8c94a4 9px 14px);border:3px solid ${L};border-radius:6px;box-sizing:border-box"></div>`, b.mid.x, top - width * 0.110 - screwH / 2, width * 0.100, screwH);
    screw.style.zIndex = '5';
    const bar = b.prop(svg('0 0 200 40', `<path d="M10 20 H190" stroke="${L}" stroke-width="18" stroke-linecap="round"/><path d="M10 20 H190" stroke="#dcac7c" stroke-width="11" stroke-linecap="round"/><circle cx="100" cy="20" r="17" fill="#8c94a4" ${S}/>`), b.mid.x, top - width * 0.170, width * 0.700, width * 0.140);
    bar.style.zIndex = '7';
    const down: Key[] = range(5, (one): Key[] => [[turns + one * 560 + 180, {}, SOFT], [turns + one * 560 + 480, { y: (drop * (one + 1)) / 5 }]]).flat();
    const rest: Key[] = [[ends, { y: drop }, IN], [ends + 700, { y: -height * 0.600 }]];
    for (const el of [plate, screw]) track(el, [[ripe, { y: -b.view.height }, OUT], [turns - 250, { y: 0 }], ...down, ...rest]);
    track(bar, [[ripe, { y: -b.view.height, sx: 1 }, OUT], [turns - 250, { y: 0 }], ...range(5, (one): Key[] => [[turns + one * 560 + 180, {}, SOFT], [turns + one * 560 + 330, { y: (drop * (one + 0.500)) / 5, sx: 0.150 }, SOFT], [turns + one * 560 + 480, { y: (drop * (one + 1)) / 5, sx: 1 }]]).flat(), [ends, { y: drop }, IN], [ends + 700, { y: -height * 0.600 }]]);
    // The juice gathers in the bottom of it, and leaves by a door of its own.
    const pool = b.prop('<div style="position:absolute;inset:0;background:linear-gradient(#fcd46c, #dc941c);border-top:4px solid #fff0b4;box-sizing:border-box"></div>', b.mid.x, top + height - height * 0.080, width, height * 0.160);
    pool.style.zIndex = '4';
    pool.style.transformOrigin = '50% 100%';
    pool.style.opacity = '0.900';
    track(pool, [[turns + 400, { sy: 0, o: 0 }], [turns + 401, { o: 1 }, SOFT], [turns + 1700, { sy: 0.700 }], [done, { sy: 1 }, IN], [done + 700, { sy: 0 }]]);
    const spout = Math.max(30, b.view.height - (top + height));
    const jet = b.prop('<div style="position:absolute;inset:0;background:linear-gradient(90deg, #fcdc7c, #e8a42c);border-radius:0 0 9px 9px"></div>', b.mid.x, top + height + spout / 2, width * 0.090, spout + 8);
    jet.style.zIndex = '2';
    jet.style.transformOrigin = '50% 0';
    track(jet, [[turns + 700, { sy: 0, o: 0 }], [turns + 701, { o: 1 }, IN], [turns + 950, { sy: 1 }], ...range(8, (one): Key => [turns + 1100 + one * 260, { sx: one % 2 ? 0.700 : 1.150 }, SOFT]), [done + 500, { sx: 0.700 }, OUT], [done + 750, { sx: 0 }]]);
    track(crate, [[0, { o: 0 }], [500, { o: 1 }], [ends + 100, { o: 1 }], [ends + 600, { o: 0 }]]);
    b.say('hop', ripe + 200, ripe + 450);
    b.say('servo', ...range(5, (one) => turns + one * 560 + 180));
    b.say('splash', turns + 800, done);
    b.say('bubble', turns + 1500, turns + 2300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a8bcd4, #e8dcd4 78%)');
    const warm = p.sky('linear-gradient(#f4b484, #fce4b4 78%)');
    const [pours, rises, winds, tucks] = [500, 1300, 1900, 6900];
    track(warm, [[winds, { o: 0 }], [tucks, { o: 1 }]]);
    p.prop(hills('#a4b478', '#b8c48c'), mid, w * 1.020, h * 0.340).style.zIndex = '1';
    const kx = phone ? w * 0.200 : mid - h * 0.780;
    const count = phone ? 2 : 5;
    const trees = range(count, (one) => ({ x: phone ? w * (0.550 + one * 0.310) : mid - h * 0.340 + one * h * 0.330, foot: p.floor - h * ((phone ? 0.180 : 0.110) + (one % 2) * 0.080), size: h * (phone ? 0.330 : 0.440) * (one % 2 ? 0.880 : 1) }));
    const TREE = (glad: boolean) => svg('0 0 100 130', `<path d="M42 128 C46 104 44 92 42 78 H58 C56 92 54 104 60 128 Z" fill="#94664c" ${S}/><path d="M50 6 C32 2 20 14 20 26 C4 30 2 52 14 60 C14 78 36 84 50 76 C64 84 86 78 86 60 C98 52 96 30 80 26 C80 14 68 2 50 6 Z" fill="${glad ? '#c4b44c' : '#a4b484'}" ${S}/>${[[26, 38], [70, 30], [48, 20], [80, 52], [22, 60], [64, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#dc4438" stroke="${L}" stroke-width="2"/>`).join('')}${glad ? `<path d="M34 46 q5 -6 10 0 M56 46 q5 -6 10 0 M45 54 q5 5 10 0" fill="none" ${S}/>` : `<circle cx="39" cy="46" r="3" fill="${L}"/><circle cx="61" cy="46" r="3" fill="${L}"/><path d="M44 57 q3 -4 6 0 q3 4 6 0" fill="none" ${S}/>`}`);
    for (const [one, { x, foot, size }] of trees.entries()) {
      const wrapped = winds + 900 + (one / count) * (tucks - winds - 900) + 350;
      const [cold, snug] = [p.prop(TREE(false), x, size * 0.769, size, foot), p.prop(TREE(true), x, size * 0.769, size, foot)];
      for (const el of [cold, snug]) el.style.zIndex = one % 2 ? '2' : '4';
      track(cold, [...range(Math.floor(wrapped / 90), (beat): Key => [beat * 90, { r: beat % 2 ? 1.200 : -1.200 }]), [wrapped, { r: 0, o: 1 }], [wrapped + 1, { o: 0 }]]);
      track(snug, [[wrapped, { o: 0 }], [wrapped + 1, { o: 1 }, OUT], [wrapped + 200, { sy: 1.050 }, SOFT], [wrapped + 420, { sy: 1 }], ...range(4, (beat): Key => [Math.max(wrapped + 500, tucks) + 200 + beat * 600, { r: beat % 2 ? 2 : -2 }, SOFT])]);
    }
    const tall = h * (phone ? 0.400 : 0.470);
    const ground = p.floor - h * 0.035;
    const coat = catCoat(MOWZER);
    const MUG = `<g transform="translate(43 35)"><path d="M7 -3 C15 -5 15 7 6 6" fill="none" stroke="${L}" stroke-width="4"/><path d="M7 -3 C15 -5 15 7 6 6" fill="none" stroke="#6c94b4" stroke-width="2"/><path d="M-8 -7 H8 L7 9 H-7 Z" fill="#6c94b4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><ellipse cx="0" cy="-7" rx="8" ry="2.600" fill="#dc941c" stroke="${L}" stroke-width="1.500"/></g>`;
    const cat = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(coat, MUG, [[1, [43, 41]]] as never)}</svg>`), kx, tall * 0.780, tall, ground);
    cat.style.zIndex = '6';
    track(cat, [[0, { r: 0 }], ...range(8, (one): Key => [pours + one * 1100, { r: one % 2 ? 2 : -2 }, SOFT])]);
    // One line of steam, wound twice round every trunk's crown: once in front, and behind where the tree is.
    const mug = { x: kx + tall * 0.780 * 0.360, y: ground - tall * (1 - 27 / 64) };
    let path = `M${mug.x.toFixed(1)} ${mug.y.toFixed(1)} C${(mug.x + h * 0.040).toFixed(1)} ${(mug.y - h * 0.080).toFixed(1)} ${(mug.x - h * 0.040).toFixed(1)} ${(mug.y - h * 0.140).toFixed(1)}`;
    const first = trees[0]!;
    path += ` ${(mug.x + (first.x - mug.x) * 0.300).toFixed(1)} ${(mug.y - h * 0.160).toFixed(1)}`;
    let from = { x: mug.x + (first.x - mug.x) * 0.300, y: mug.y - h * 0.160 };
    for (const { x, foot, size } of trees) {
      const [r, y] = [size * 0.330, foot - size * 0.500];
      path += ` C${(from.x + h * 0.080).toFixed(1)} ${(from.y - h * 0.020).toFixed(1)} ${(x - r * 1.700).toFixed(1)} ${(y - r * 0.500).toFixed(1)} ${(x - r).toFixed(1)} ${y.toFixed(1)}`;
      path += ` C${(x - r * 0.600).toFixed(1)} ${(y + r * 0.500).toFixed(1)} ${(x + r * 0.600).toFixed(1)} ${(y + r * 0.500).toFixed(1)} ${(x + r).toFixed(1)} ${(y - r * 0.050).toFixed(1)}`;
      path += ` C${(x + r * 1.250).toFixed(1)} ${(y - r * 0.500).toFixed(1)} ${(x - r * 1.250).toFixed(1)} ${(y - r * 0.300).toFixed(1)} ${(x - r * 0.900).toFixed(1)} ${(y + r * 0.300).toFixed(1)}`;
      path += ` C${(x - r * 0.500).toFixed(1)} ${(y + r * 0.900).toFixed(1)} ${(x + r * 0.500).toFixed(1)} ${(y + r * 0.900).toFixed(1)} ${(x + r).toFixed(1)} ${(y + r * 0.200).toFixed(1)}`;
      from = { x: x + r, y: y + r * 0.200 };
    }
    const last = trees[count - 1]!;
    path += ` c${(h * 0.050).toFixed(1)} ${(-h * 0.040).toFixed(1)} ${(h * 0.060).toFixed(1)} ${(-h * 0.120).toFixed(1)} ${(h * 0.020).toFixed(1)} ${(-last.size * 0.420).toFixed(1)}`;
    const box = p.prop(`<svg viewBox="0 0 ${w.toFixed(1)} ${p.floor.toFixed(1)}" style="display:block;width:100%;height:100%" aria-hidden="true">${[[phone ? 0.030 : 0.046, '#fff', 0.500], [phone ? 0.017 : 0.026, '#fff', 0.950]].map(([wide, tone, o]) => `<path class="steam" d="${path}" pathLength="100" fill="none" stroke="${tone}" stroke-opacity="${o}" stroke-width="${(h * (wide as number)).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100 200"/>`).join('')}</svg>`, mid, w, p.floor, p.floor);
    box.style.zIndex = '5';
    for (const line of box.querySelectorAll('.steam')) line.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 97, opacity: 1, offset: 0.030 }, { strokeDashoffset: 0, opacity: 1 }], { delay: rises, duration: tucks - rises, easing: 'cubic-bezier(0.3, 0, 0.7, 1)', fill: 'both' });
    for (const one of range(5, (index) => index)) { const leaf = p.prop(svg('0 0 30 30', `<path d="M4 26 C2 10 14 2 27 3 C28 16 20 28 4 26 Z" fill="${['#dc8c3c', '#c4583c', '#e8b44c'][one % 3]!}" stroke="${L}" stroke-width="2"/><path d="M4 26 L20 10" stroke="${L}" stroke-width="1.600"/>`), w * ((one * 0.755 + 0.100) % 1), h * 0.045, h * 0.045); leaf.style.zIndex = '7'; track(leaf, [[one * 600, { o: 0, y: -h * 0.900 }], [one * 600 + 200, { o: 1 }], ...range(5, (beat): Key => [one * 600 + 700 + beat * 700, { x: (beat % 2 ? 1 : -1) * h * 0.070, r: beat % 2 ? 60 : -40, y: -h * (0.720 - beat * 0.170) }, SOFT])]); }
    p.say('gust', 100, 900);
    p.say('burner', pours);
    p.say('whoosh', rises + 200, winds + 1600, winds + 3300);
    p.say('jingle', tucks);
    p.voice('purr', tucks + 400, 1, 0.550);
  }],
  show: { shapes: ['leaf', 'heart', 'dot'], colors: ['#dc4438', '#e8a43c', '#fcd46c', '#7cb454'] },
};
export default day;
