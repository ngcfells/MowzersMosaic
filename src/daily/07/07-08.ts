/** Be a Kid Again Day: the floor is lava: tiles glow and sink, and somebody leaps from cushion to cushion; a gray old cat finds a swing, and with each swing up it is younger. */
import { IN, OUT, SOFT, cover, hills, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [glows, sinks, leaps, hops] = [250, 1500, 1000, 7];
    for (const tile of b.tiles) {
      const own = b.random();
      const hot = cover(tile, `inset:-1.500px;background:radial-gradient(circle at ${(own * 80 + 10).toFixed(0)}% ${(own * 60 + 20).toFixed(0)}%, #fff08c, #ff9c2c 34%, #e0401c 72%, #a82410)`);
      const at = glows + (1 - (tile.y - top) / height) * 700 + own * 300;
      track(hot, [[at, { o: 0 }], [at + 350, { o: 1 }]]);
      hot.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)' }, { filter: 'brightness(0.9)' }, { filter: 'brightness(1)' }], { delay: own * -1400, duration: 1400, iterations: 5 });
      // It goes under from the foot of the board upward, as the one who leaps has always known it would.
      const goes = Math.max(at + 400, sinks + (1 - (tile.y - top) / height) * 3100 + own * 260);
      track(tile.el, [[at, { y: 0, r: 0 }, SOFT], [at + 200, { y: -b.size * 0.080 }, SOFT], [at + 400, { y: 0 }], [goes, { s: 1, r: 0 }, SOFT], [goes + 200, { r: own * 24 - 12, y: b.size * 0.120, s: 0.940 }, IN], [goes + 620, { s: 0.200, y: b.size * 0.450, r: own * 60 - 30 }], [goes + 640, { o: 0 }]]);
    }
    // A cushion, a chair, the good pillow, a pile of books. The whole room, as one goes round it.
    const size = Math.min(width * 0.300, 120);
    const spots = range(hops, (one) => ({ x: left + width * (one % 2 ? 0.740 : 0.260) + (((one * 7) % 5) - 2) * width * 0.020, y: bottom - size * 0.250 - ((height - size * 0.700) * one) / (hops - 1) }));
    const beat = (4900 - leaps) / hops;
    const things = [['#5c8cd8', '#1c3464'], ['#e86c8c', '#5c1834'], ['#8cc85c', '#2c5414'], ['#f0c04c', '#6c4c08']];
    for (const [index, { x, y }] of spots.entries()) {
      const [fill, line] = things[index % 4]!;
      const thing = b.prop(svg('0 0 100 50', `<path d="M10 10 C30 4 70 4 90 10 C98 20 98 34 90 42 C70 48 30 48 10 42 C2 34 2 20 10 10 Z" fill="${fill}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M12 12 l-6 -6 M88 12 l6 -6 M12 40 l-6 6 M88 40 l6 6" stroke="${line}" stroke-width="4" stroke-linecap="round"/><path d="M22 16 C40 11 60 11 78 16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.600"/><circle cx="50" cy="27" r="3.400" fill="${line}"/>`), x, y, size, size / 2);
      thing.style.zIndex = '5';
      const lands = leaps + index * beat;
      track(thing, [[400 + index * 60, { s: 0, r: -40 }, OUT], [700 + index * 60, { s: 1.120, r: 0 }, SOFT], [820 + index * 60, { s: 1 }], [lands + 40, { sy: 1, y: 0 }, OUT], [lands + 130, { sy: 0.640, y: size * 0.060 }, SOFT], [lands + 280, { sy: 1.080, y: 0 }, SOFT], [lands + 400, { sy: 1 }], [lands + beat + 100, { y: 0, r: 0 }, IN], [lands + beat + 460, { y: size * 0.300, r: index % 2 ? 24 : -24, o: 1 }], [lands + beat + 600, { o: 0 }]]);
      b.say('hop', lands - beat * 0.300);
    }
    const wide = size * 1.050;
    const cat = b.prop(sideSvg(0), 0, 0, wide, wide * 0.600);
    cat.style.zIndex = '7';
    const path: Key[] = [[leaps - 500, { x: -wide, y: spots[0]!.y - size * 0.500, sx: 1, r: -14 }, OUT]];
    for (const [index, { x, y }] of spots.entries()) {
      const lands = leaps + index * beat;
      const stand = y - size * 0.400;
      const way = index % 2 ? -1 : 1;
      path.push([lands, { x, y: stand, r: 0 }, OUT], [lands + 90, { y: stand + size * 0.080, sy: 0.840 }, SOFT], [lands + 200, { y: stand, sy: 1 }], [lands + 201, { sx: way }], [lands + beat * 0.480, { r: 0 }, OUT]);
      const next = spots[index + 1];
      if (next) path.push([lands + beat * 0.740, { x: (x + next.x) / 2, y: Math.min(stand, next.y - size * 0.400) - size * 0.450, r: -way * 16, sy: 1.080 }, IN]);
      else path.push([lands + beat, { x: b.view.width * 0.600, y: -wide, r: -20 }]);
    }
    track(cat, path);
    b.say('rumble', 600, 2400);
    b.say('bubble', 1500, 2300, 3100, 3900);
    b.voice('trill1', leaps + hops * beat - 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#d8dce4, #ece8dc)');
    const summer = p.sky('linear-gradient(#74c8f4, #fdf4c8)');
    summer.style.isolation = 'isolate';
    track(summer, [[2200, { o: 0 }, SOFT], [8000, { o: 1 }]]);
    p.prop(hills('#94c474', '#b8d89c'), mid, w, h * 0.300);
    const ropeTop = p.floor - h * 0.860;
    const long = h * 0.620;
    const pivotX = mid + (phone ? 0 : h * 0.040);
    // The bough has been there as long as the cat, and has kept rather better.
    p.prop(svg('0 0 200 200', '<path d="M160 200 C170 150 164 90 176 44 L200 30 V200 Z" fill="#8c6440" stroke="#3c2410" stroke-width="3" stroke-linejoin="round"/><path d="M178 44 C130 20 70 22 6 36 C70 32 130 38 172 74 Z" fill="#8c6440" stroke="#3c2410" stroke-width="3" stroke-linejoin="round"/>'), pivotX + h * 0.200, h * 0.900, h * 0.900, p.floor - h * 0.030);
    for (const [index, [x, up, size]] of ([[0.560, 0.700, 0.440], [0.360, 0.820, 0.380], [0.080, 0.860, 0.320], [-0.180, 0.830, 0.260]] as const).entries()) { const leaves = p.prop(svg('0 0 100 70', '<path d="M12 56 C-2 44 8 26 22 28 C24 8 50 4 58 16 C72 6 92 18 86 34 C98 42 92 60 78 58 C66 70 30 70 12 56 Z" fill="#5ca854" stroke="#24502c" stroke-width="2.600"/><path d="M28 40 q6 -6 12 0 M54 32 q6 -6 12 0 M50 52 q6 -6 12 0" fill="none" stroke="#8cd074" stroke-width="3" stroke-linecap="round"/>'), pivotX + h * x, h * size, h * size * 0.700, p.floor - h * (up - 0.060)); leaves.style.zIndex = index % 2 ? '2' : '5'; track(leaves, range(6, (one): Key => [one * 1900, { r: (one + index) % 2 ? 2 : -2 }, SOFT])); }
    const coat = catCoat(0);
    const gray = catCoat(1);
    const [finds, starts] = [1500, 2300];
    const beat = 850;
    const swings = 8;
    // The highest points, one after another. That is where it happens, each time, when nobody can be sure what they see.
    const wide = [14, 22, 30, 38, 45, 50, 54, 56].map((angle) => angle * (phone ? 0.420 : 1));
    const ages = [
      { art: 'old', until: starts + beat * 1.500 },
      { art: 'gray', until: starts + beat * 3.500 },
      { art: 'grown', until: starts + beat * 5.500 },
      { art: 'kitten', until: 99999 },
    ];
    const beard = '<path d="M17 27 C16 39 21 46 25 48 C29 46 34 39 33 27 C30 31 20 31 17 27 Z" fill="#fff" stroke="#8c8884" stroke-width="1.300" stroke-linejoin="round"/><path d="M15 14 q4 -4 8 -1 M27 13 q4 -3 8 1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
    const strip = (art: string) => art.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const seat = `<path d="M-6 63 H56" stroke="#4c2c10" stroke-width="7" stroke-linecap="round"/><path d="M-6 63 H56" stroke="#e8504c" stroke-width="4" stroke-linecap="round"/>`;
    const holds = (who: typeof coat) => catHold(who, '', [[-1, [-3, 28]], [1, [53, 28]]]);
    const pose = (name: string) => {
      const kid = name === 'kitten';
      const old = name === 'old' || name === 'gray';
      const cat = `${strip(catSitSvg(old ? 1 : 0, 'happy', name === 'old' ? 'flat' : 'up', { front: 'none' }))}${name === 'old' ? beard : ''}${holds(old ? gray : coat)}`;
      return kid ? `<g transform="translate(8.500 22) scale(0.660)">${strip(catSitSvg(0, 'happy', 'up', { front: 'none' }))}${catHold(coat, '', [[-1, [-17, 18]], [1, [67, 18]]])}</g>` : cat;
    };
    const ropes = `<path d="M-3 63 V-160 M53 63 V-160" stroke="#6c4c24" stroke-width="2.600"/>`;
    const tall = h * 0.330;
    const unit = tall / 64;
    const foot = ropeTop + long;
    let from = finds;
    for (const { art, until } of ages) {
      const swing = p.prop(`<svg viewBox="0 0 50 64" aria-hidden="true" overflow="visible">${ropes}${pose(art)}${seat}</svg>`, pivotX, 50 * unit, tall, foot);
      swing.style.zIndex = '4';
      swing.style.transformOrigin = `50% ${(tall - long).toFixed(1)}px`;
      const keys: Key[] = [[from, { o: 0, r: 0 }], [from + 1, { o: 1 }]];
      const all: Key[] = [[starts, { r: 0 }, SOFT], ...range(swings, (one): Key => [starts + (one + 0.500) * beat, { r: (one % 2 ? -1 : 1) * wide[one]! }, SOFT]), [starts + swings * beat + 200, { r: -40 }, SOFT]];
      const inside = all.filter(([at]) => at > from + 1 && at <= until);
      const before = all.filter(([at]) => at <= from + 1).at(-1);
      keys[0] = [from, { o: 0, r: before?.[1].r ?? 0 }];
      keys[1] = [from + 1, { o: 1 }, before ? SOFT : 'linear'];
      keys.push(...inside);
      if (until < 10000) keys.push([until + 1, { o: 0 }]);
      track(swing, keys);
      from = until;
    }
    // Before that it only stood there, and looked at an empty swing, and then to the left and to the right.
    const bare = p.prop(`<svg viewBox="0 0 50 64" aria-hidden="true" overflow="visible">${ropes}${seat}</svg>`, pivotX, 50 * unit, tall, foot);
    bare.style.zIndex = '3';
    bare.style.transformOrigin = `50% ${(tall - long).toFixed(1)}px`;
    track(bare, [[0, { r: 2 }, SOFT], [700, { r: -2 }, SOFT], [finds, { r: 0, o: 1 }], [finds + 1, { o: 0 }]]);
    const walker = p.prop(catSitSvg(1, 'calm', 'flat').replace(/<\/svg>$/, `${beard}</svg>`), pivotX - h * (phone ? 0.180 : 0.360), tall * 0.780, tall, p.floor - h * 0.060);
    walker.style.zIndex = '6';
    track(walker, [[200, { r: 0 }, SOFT], [600, { r: -6 }, SOFT], [1000, { r: 6 }, OUT], [finds - 200, { r: 0, y: 0 }, OUT], [finds - 80, { x: h * (phone ? 0.090 : 0.180), y: -h * 0.220 }, IN], [finds, { x: h * (phone ? 0.180 : 0.360), y: foot - (p.floor - h * 0.060) }], [finds + 1, { o: 0 }]]);
    for (const one of range(phone ? 7 : 13, (each) => each)) {
      const flower = p.prop(svg('0 0 30 40', `<path d="M15 18 V39" stroke="#3c7c34" stroke-width="3" stroke-linecap="round"/>${range(6, (leaf) => `<circle cx="${(15 + Math.cos(leaf * 1.047) * 7).toFixed(1)}" cy="${(13 + Math.sin(leaf * 1.047) * 7).toFixed(1)}" r="4.600" fill="${['#ff8cac', '#fff', '#ffd84c'][one % 3]!}" stroke="#5c3448" stroke-width="1.400"/>`).join('')}<circle cx="15" cy="13" r="4" fill="#ff9c2c"/>`), ((one * 0.618 + 0.080) % 1) * w, h * 0.070, h * 0.093, p.floor - h * (0.010 + (one % 3) * 0.040));
      flower.style.zIndex = '6';
      track(flower, [[starts + 600 + one * 330, { s: 0 }, OUT], [starts + 900 + one * 330, { s: 1.200 }, SOFT], [starts + 1050 + one * 330, { s: 1 }]]);
    }
    p.voice('meow1', 700, 0.650);
    p.say('squeak', ...range(4, (one) => starts + 300 + one * beat * 2));
    p.say('gust', starts + beat * 2, starts + beat * 5);
    p.voice('meow2', starts + beat * 2, 0.900);
    p.voice('meow4', starts + beat * 4, 1.100);
    p.voice('kitten1', starts + beat * 6, 1);
    p.voice('kitten2', starts + beat * 7.500, 1.100);
  }],
  show: { shapes: ['flower', 'leaf', 'star'], colors: ['#ff8cac', '#ffd84c', '#74c8f4', '#94c474'] },
};
export default day;
