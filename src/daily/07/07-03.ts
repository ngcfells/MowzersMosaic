/** Plastic Bag Free Day: a bag blows in, is put over the tiles, tears, and all run through; a string bag stretches: an apple, a melon, a chair, a grandmother, and one more apple. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5500, (b) => {
    const { bottom, width, height } = b.box;
    const [blows, opens, scoops, lifts, tears] = [100, 900, 1300, 2300, 3300];
    const wide = Math.min(width * 1.080, b.view.width * 0.980);
    const tall = Math.min(height * 0.760, wide * 1.300);
    const foot = Math.min(bottom, b.view.height * 0.900);
    const bag = b.prop(`<div class="back" style="position:absolute;inset:0">${svg('0 0 100 120', '<path d="M10 34 L8 114 C30 120 70 120 92 114 L90 34 Z" fill="#dce8f0" fill-opacity="0.450"/>')}</div>`, b.mid.x, foot - tall / 2, wide, tall);
    const film = b.prop(svg('0 0 100 120', '<path d="M12 36 V8 C12 2 26 2 26 8 V36 M74 36 V8 C74 2 88 2 88 8 V36" fill="none" stroke="#7c98ac" stroke-width="3.400"/><path d="M8 34 C24 42 34 30 50 36 C66 42 78 30 92 34 L93 113 C70 121 30 121 7 113 Z" fill="#e8f2f8" fill-opacity="0.560" stroke="#7c98ac" stroke-width="2.600" stroke-linejoin="round"/><path d="M20 48 C26 70 16 90 24 110 M82 46 C74 66 86 88 78 110 M40 44 L46 60 M62 42 L56 54" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.900"/><path d="M36 74 a14 14 0 1 1 28 0 a14 14 0 1 1 -28 0 M43 72 v0.500 M57 72 v0.500 M43 80 q7 -6 14 0" fill="none" stroke="#e0705c" stroke-width="3" stroke-linecap="round"/><path class="hole" d="M24 114 L32 100 L38 110 L46 94 L53 110 L62 98 L68 111 L78 104 L76 118 C60 122 40 122 24 118 Z" fill="#f3efe4" stroke="#7c98ac" stroke-width="2.400" stroke-linejoin="round" opacity="0"/>'), b.mid.x, foot - tall / 2, wide, tall);
    bag.style.zIndex = '2';
    film.style.zIndex = '6';
    const up = -height * 0.140;
    const sway = range(4, (one): Key => [lifts + 400 + one * 150, { y: up + (one % 2 ? 4 : -4), r: one % 2 ? 2 : -2 }, SOFT]);
    for (const thing of [bag, film]) {
      thing.style.transformOrigin = '50% 30%';
      track(thing, [[blows, { x: -b.view.width, y: -height * 0.300, s: 0.400, r: -70, sx: 0.700 }, SOFT], [blows + 400, { x: -width * 0.200, y: -height * 0.420, r: 60, sx: 1 }, SOFT], [opens, { x: 0, y: -height * 0.300, r: 0, s: 0.800 }, OUT], [scoops, { s: 1, y: -height * 0.180 }, SOFT], [scoops + 700, { y: 0 }, SOFT], [lifts, { y: 0, r: 0 }, SOFT], [lifts + 300, { y: up, sy: 1.080 }, SOFT], ...sway, [tears, { y: up, r: 0 }, OUT], [tears + 150, { y: up * 1.500, sy: 1 }, SOFT], [tears + 900, { r: 14, y: up * 1.300 }, IN], [5350, { x: b.view.width, y: -b.view.height, r: 220, s: 0.700 }]]);
    }
    film.querySelector('.hole')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: tears, duration: 60, fill: 'both' });
    const belly = { x: b.mid.x, y: foot - tall * 0.300 };
    for (const [index, tile] of b.tiles.entries()) {
      const angle = index * 2.400;
      const far = Math.sqrt((index + 0.500) / b.tiles.length);
      const rest = { x: belly.x + Math.cos(angle) * far * wide * 0.340 - tile.x, y: belly.y + Math.sin(angle) * far * tall * 0.200 - tile.y };
      const own = b.random() * 160;
      const falls = tears + 80 + Math.abs(Math.cos(angle)) * far * 260 + (1 - (Math.sin(angle) * far + 1) / 2) * 420 + b.random() * 140;
      const lie = b.view.height - tile.y - b.size * 0.500;
      const side = Math.sign(Math.cos(angle)) || 1;
      track(tile.el, [[scoops + own, { x: 0, y: 0, r: 0, s: 1 }, SOFT], [scoops + 700 + own, { ...rest, s: 0.560, r: angle * 40 }], [lifts, {}, SOFT], [lifts + 300, { y: rest.y + up }, SOFT], ...sway.map(([at, pose]): Key => [at, { y: rest.y + (pose.y ?? 0) }, SOFT]), [Math.max(falls, tears), { y: rest.y + up }, IN], [Math.max(falls, tears) + 380, { x: rest.x * 0.700, y: lie, r: angle * 40 + 120 }, OUT], [Math.max(falls, tears) + 480, { y: lie - b.size * 0.800 }, IN], [Math.max(falls, tears) + 600, { y: lie }], [Math.max(falls, tears) + 1250, { x: side * (b.view.width * 0.600 + width * 0.500), r: angle * 40 + side * 700 }]]);
    }
    b.say('rattle', blows, opens);
    b.say('gust', blows + 100);
    b.say('swish', scoops + 200);
    b.say('squeak', lifts + 400);
    b.say('crackle', tears - 40);
    b.say('thud', tears + 500, tears + 800);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#bce4f0, #fdf4dc)');
    const span = Math.min(w, h * 1.500);
    // Market day: awnings, crates, and a hook on which a bag hangs that takes no room at all.
    for (const [x, color] of [[-0.360, '#e85c4c'], [0.360, '#4c9c6c']] as const) p.prop(svg('0 0 120 130', `<path d="M10 34 V128 M110 34 V128" stroke="#7c5430" stroke-width="5"/><path d="M4 10 H116 V34 C110 42 98 42 92 34 C86 42 74 42 68 34 C62 42 50 42 44 34 C38 42 26 42 20 34 C16 40 8 40 4 34 Z" fill="${color}" stroke="#3c2418" stroke-width="3" stroke-linejoin="round"/><path d="M20 10 H44 V34 C38 42 26 42 20 34 Z M68 10 H92 V34 C86 42 74 42 68 34 Z" fill="#fff8ec" stroke="#3c2418" stroke-width="2"/><path d="M6 86 H114 V126 H6 Z" fill="#d8a460" stroke="#5c3814" stroke-width="3"/><path d="M6 106 H114" stroke="#5c3814" stroke-width="2.400"/><g stroke="#3c2418" stroke-width="2">${range(7, (one) => `<circle cx="${17 + one * 14.500}" cy="82" r="8" fill="${['#ff9c3c', '#e8404c', '#8cc84c', '#ffd84c'][(one + (x > 0 ? 1 : 0)) % 4]!}"/>`).join('')}</g>`), mid + x * span * (phone ? 1.080 : 1.120), h * 0.420, h * 0.455, p.floor - h * 0.140);
    p.prop('', mid, w, h * 0.180).style.background = 'repeating-linear-gradient(90deg, #00000010 0 2px, transparent 2px 44px), #d8c8a8';
    const hang = p.floor - h * 0.860;
    const grip = p.prop('<svg viewBox="0 0 400 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 H400" stroke="#4c3018" stroke-width="9" vector-effect="non-scaling-stroke"/><path d="M0 6 H400" stroke="#a87844" stroke-width="5" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.030, hang + h * 0.015);
    grip.style.zIndex = '2';
    // The net is one drawing at five sizes: as long as there are holes there is room.
    const [starts, each] = [900, 1500];
    const sizes = [[0.060, 0.260], [0.120, 0.300], [0.190, 0.390], [0.320, 0.500], [0.400, 0.640], [0.410, 0.660]].map(([wide, tall]) => ({ w: h * wide!, h: h * tall! }));
    const last = sizes.at(-1)!;
    if (phone) for (const size of sizes) size.w = Math.min(size.w, w * 0.620);
    const net = (() => {
      const lines: string[] = [];
      const edge = (t: number) => 46 * Math.sin(Math.min(1, 0.200 + t * 1.050) * Math.PI * 0.500) * (t > 0.700 ? Math.sqrt(Math.max(0, 1 - ((t - 0.700) / 0.300) ** 2)) : 1);
      const at = (u: number, t: number) => `${(50 + u * edge(t)).toFixed(1)} ${(24 + t * 74).toFixed(1)}`;
      for (const way of [1, -1]) for (const start of range(13, (one) => (one - 9) / 4)) { const dots: string[] = []; for (const step of range(17, (one) => one / 16)) { const u = start + step * 2.500; if (u >= -1 && u <= 1) dots.push(at(u * way, step)); } if (dots.length > 1) lines.push(`M${dots.join(' L')}`); }
      const rim = [...range(17, (one) => at(-1, one / 16)), ...range(17, (one) => at(1, 1 - one / 16))];
      return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" overflow="visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M${rim.join(' L')} M${at(-1, 0)} L${at(1, 0)} M${at(-1, 0)} C38 4 46 0 50 0 C54 0 62 4 ${at(1, 0)}" stroke="#7c1c34" stroke-width="5.500" vector-effect="non-scaling-stroke"/><path d="M${rim.join(' L')} M${at(-1, 0)} L${at(1, 0)} M${at(-1, 0)} C38 4 46 0 50 0 C54 0 62 4 ${at(1, 0)}" stroke="#f0506c" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="${lines.join(' ')}" stroke="#7c1c34" stroke-width="3.200" vector-effect="non-scaling-stroke"/><path d="${lines.join(' ')}" stroke="#f0506c" stroke-width="1.700" vector-effect="non-scaling-stroke"/></g></svg>`;
    })();
    const bag = p.prop(net, mid, last.w, last.h, hang + last.h);
    bag.style.zIndex = '4';
    bag.style.transformOrigin = '50% 0';
    const scale = (index: number) => ({ sx: sizes[index]!.w / last.w, sy: sizes[index]!.h / last.h });
    const drops = range(5, (one) => starts + one * each);
    track(bag, [[0, { ...scale(0), r: 0 }, SOFT], [450, { r: 5 }, SOFT], [starts, { r: 0 }], ...drops.map((at, index): Key[] => { const next = scale(index + 1); return [[at + 380, { r: 0 }, OUT], [at + 560, { sx: next.sx * 0.920, sy: next.sy * 1.120 }, SOFT], [at + 720, { sx: next.sx * 1.060, sy: next.sy * 0.960 }, SOFT], [at + 860, { ...next, r: 3 }, SOFT], [at + 1150, { r: -2 }, SOFT], [at + each - 60, { r: 0 }]]; }).flat()]);
    // Each thing falls in at the top, and rests where the last left room for it.
    const apple = svg('0 0 40 44', '<path d="M20 12 C10 4 2 12 3 24 C4 36 12 43 20 40 C28 43 36 36 37 24 C38 12 30 4 20 12 Z" fill="#e8404c" stroke="#5c1018" stroke-width="2.600" stroke-linejoin="round"/><path d="M20 12 C20 7 22 3 26 2" fill="none" stroke="#5c3410" stroke-width="3" stroke-linecap="round"/><path d="M21 9 C26 4 33 5 35 8 C30 12 25 12 21 9 Z" fill="#6cb44c" stroke="#24501c" stroke-width="1.800"/><path d="M9 20 C10 16 12 14 15 14" fill="none" stroke="#ffb0b4" stroke-width="3.400" stroke-linecap="round"/>');
    const melon = svg('0 0 60 50', '<ellipse cx="30" cy="26" rx="27" ry="22" fill="#5cac54" stroke="#1c4c24" stroke-width="3"/><path d="M12 12 C18 20 14 32 12 40 M24 5 C30 18 24 34 24 47 M38 5 C34 18 42 34 38 47 M49 12 C44 22 50 32 48 41" fill="none" stroke="#2c7438" stroke-width="4.500" stroke-linecap="round"/>');
    const chair = svg('0 0 70 90', '<path d="M10 4 V86 M54 48 V86 M10 48 H60 M24 48 V80 M10 10 H18 C24 10 24 40 18 44 H10 M10 20 H20 M10 32 H20" fill="none" stroke="#4c2c10" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 4 V86 M54 48 V86 M10 48 H60 M24 48 V80 M10 10 H18 C24 10 24 40 18 44 H10 M10 20 H20 M10 32 H20" fill="none" stroke="#d89c54" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>');
    const granny = catSitSvg(1, 'happy').replace(/<\/svg>$/, '<circle cx="19.500" cy="19" r="5" fill="#ffffff50" stroke="#6c4c1c" stroke-width="1.400"/><circle cx="30.500" cy="19" r="5" fill="#ffffff50" stroke="#6c4c1c" stroke-width="1.400"/><path d="M24.500 19 h1" stroke="#6c4c1c" stroke-width="1.400"/><circle cx="25" cy="3" r="6" fill="#e4e4e8" stroke="#6c6c78" stroke-width="1.700"/><path d="M12 33 C18 40 32 40 38 33 L46 48 L25 60 L4 48 Z" fill="#9c6cc0" stroke="#3c1c58" stroke-width="1.700" stroke-linejoin="round"/><path d="M12 45 L25 53 L38 45" fill="none" stroke="#e0c0f4" stroke-width="2" stroke-dasharray="2 2"/></svg>').replace('<svg ', '<svg overflow="visible" ');
    // x, up from the bottom of the bag, width and height, all in heights of the page.
    const goods = [
      [apple, 0, 0.040, 0.080, 0.088, -20], [melon, 0.010, 0.040, 0.150, 0.125, 12], [chair, -0.060, 0.090, 0.200, 0.257, -14], [granny, 0.040, 0.130, 0.257, 0.330, 0], [apple, phone ? 0.090 : 0.120, 0.105, 0.080, 0.088, 14],
    ] as const;
    for (const [index, [art, x, up, wide, tall, turn]] of goods.entries()) {
      const at = drops[index]!;
      const bottomAt = (stage: number) => hang + sizes[stage]!.h - h * up * (stage === 5 ? 1 : 0.800 + stage * 0.030);
      const end = bottomAt(5);
      const thing = p.prop(art, mid + x * h, wide * h, tall * h, end);
      thing.style.zIndex = '3';
      thing.style.transformOrigin = '50% 50%';
      const keys: Key[] = [[at, { y: hang - h * 0.200 - end, r: 0, o: 1 }, IN], [at + 420, { y: bottomAt(index) - end, r: turn * 0.400 }, SOFT], [at + 580, { y: bottomAt(index + 1) - end + h * 0.030, r: turn }, SOFT], [at + 860, { y: bottomAt(index + 1) - end }]];
      for (const later of range(4 - index, (one) => index + 1 + one)) { const when = drops[later]!; keys.push([when + 420, { y: bottomAt(later) - end, r: turn }, SOFT], [when + 600, { y: bottomAt(later + 1) - end + h * 0.020, r: turn + 4 }, SOFT], [when + 860, { y: bottomAt(later + 1) - end, r: turn }]); }
      track(thing, keys);
      p.say(index === 3 ? 'stomp' : 'thud', at + 420);
      p.say('squeak', at + 700);
    }
    // They hold their breath at the last apple.
    for (const [index, x] of (phone ? [-0.400, 0.400] : [-0.470, -0.290, 0.300, 0.460]).entries()) {
      const paint = [5, 3, 2, 6][index]!;
      const tall = h * 0.210;
      for (const mood of ['calm', 'scared', 'happy'] as const) {
        const one = p.prop(catSitSvg(paint, mood), mid + x * span, tall * 0.780, tall, p.floor - h * 0.020);
        one.style.zIndex = '5';
        const [a, z] = mood === 'calm' ? [0, drops[4]! - 100] : mood === 'scared' ? [drops[4]! - 100, drops[4]! + 1300] : [drops[4]! + 1300, 99999];
        track(one, [[a, { o: a ? 0 : 1 }], [a + 1, { o: 1, y: 0 }], ...(mood === 'happy' ? range(4, (hop): Key => [a + 100 + hop * 240 + index * 30, { y: hop % 2 ? -h * 0.040 : 0 }, SOFT]) : []), ...(z < 10000 ? [[z, { o: 1 }] as Key, [z + 1, { o: 0 }] as Key] : [])]);
      }
    }
    p.voice('meow2', drops[3]! + 900, 0.800);
    p.say('trumpet', drops[4]! + 1350);
    p.voice('trill1', drops[4]! + 1700);
  }],
  show: { shapes: ['leaf', 'dot', 'heart'], colors: ['#f0506c', '#e8404c', '#5cac54', '#d89c54'] },
};
export default day;
