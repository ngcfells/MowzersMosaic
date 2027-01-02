/** Earth Day: a cloud, a river, a sea, for the tiles go round as water does, and are rained out elsewhere; the page is dug into, layer under layer, to roots, bones, and a warm glowing heart. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height, bottom } = b.box;
    // A hill at the left, a sea at the right, and over them the way that water goes.
    const land = b.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V52 C10 40 20 34 30 40 C42 48 50 70 62 80 L70 84 V100 Z" fill="#7ab868"/><path d="M0 100 V72 C14 62 30 70 44 82 L56 90 V100 Z" fill="#5c9a50"/><path d="M58 82 C70 78 86 84 100 80 V100 H50 Z" fill="#3a98c8"/></svg>', b.mid.x, b.mid.y, width * 1.04, height * 1.02, true);
    track(land, [[500, { o: 0 }], [1000, { o: 1 }], [5000, {}], [5450, { o: 0 }]]);
    const cloudAt = { x: right - width * 0.24, y: top + height * 0.3 };
    const rainAt = { x: left + width * 0.24, y: top + height * 0.3 };
    const small = Math.min(1, (width * 0.055) / b.size);
    for (const tile of b.tiles) {
      const blue = cover(tile, 'inset:4%;background:radial-gradient(circle at 35% 30%, #d8f4ff, #4aa8d8 60%);border-radius:50% 50% 50% 50%');
      const wet = 500 + ((tile.y - top) / height) * 500 + b.random() * 200;
      track(blue, [[wet, { s: 0, o: 0 }], [wet + 10, { o: 1 }, OUT], [wet + 250, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[wet + 60, { o: 1 }], [wet + 280, { o: 0 }]]);
      const spread = (far: number) => (b.random() - 0.5) * far;
      const go = 1150 + b.random() * 700;
      const sea = { x: right - width * (0.06 + b.random() * 0.32) - tile.x, y: bottom - height * (0.03 + b.random() * 0.12) - tile.y };
      const cloud = { x: cloudAt.x + spread(width * 0.4) - tile.x, y: cloudAt.y + spread(height * 0.1) - tile.y };
      const over = { x: rainAt.x + spread(width * 0.42) - tile.x, y: rainAt.y + spread(height * 0.1) - tile.y };
      const hill = { x: left + width * (0.1 + b.random() * 0.26) - tile.x, y: top + height * (0.46 + b.random() * 0.06) - tile.y };
      // To the sea, up as mist, over the land as cloud, down as rain, and off along the river.
      track(tile.el, [[go, { x: 0, y: 0, s: 1 }, IN], [go + 480, { ...sea, s: small }, SOFT], [go + 620, { y: sea.y - 4 }, SOFT], [go + 1200, { ...cloud, s: small * 1.700, o: 0.8 }, SOFT], [go + 1950, { ...over, s: small * 2, o: 0.9 }, IN], [go + 2300, { ...hill, s: small * 0.8, o: 1 }, SOFT], [go + 2650, { x: left + width * 0.46 - tile.x + spread(b.size), y: top + height * 0.74 - tile.y }, 'linear'], [go + 2950, { x: left + width * 0.72 - tile.x + spread(b.size), y: top + height * 0.86 - tile.y }, IN], [go + 3400, { x: b.view.width - tile.x + b.size, y: bottom - height * 0.08 - tile.y }]]);
    }
    b.say('bubble', 600, 900, 1500);
    b.say('stamp', 1700);
    b.say('gust', 2700);
    b.say('splash', 3700, 4300);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#8ad0ee, #dff2f0)');
    const world = p.sky('transparent');
    const put = (html: string, x: number, wide: number, tall: number, foot: number) => { const one = p.prop(html, x, wide, tall, foot); world.append(one); return one; };
    // The page goes down past four floors to what is in the middle.
    const ground = p.floor - h * 0.24;
    const deep = h * 0.72;
    const LAYERS = ['linear-gradient(#8a5c38, #6e4628)', 'linear-gradient(#a88a60, #8a6c48)', 'linear-gradient(#5c5470, #443c58)', 'linear-gradient(#5a2c34, #a83c28 80%)'];
    for (const [index, background] of LAYERS.entries()) put('', mid, w, index === 3 ? deep * 1.500 : deep + 2, ground + (index === 3 ? 4.500 : index + 1) * deep).style.background = background;
    for (const index of range(3, (one) => one + 1)) put(`<svg viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 V10 C40 0 80 16 130 8 C190 0 240 18 300 8 C340 2 380 12 400 8 V20 Z" fill="${['', '#a88a60', '#5c5470', '#5a2c34'][index]}"/></svg>`, mid, w, h * 0.04, ground + index * deep + 1);
    put('', mid, w, h * 0.03, ground + h * 0.02).style.background = 'linear-gradient(#7ac05c, #4d9a3c)';
    // On top: a tree, a flower, somebody with a spade. Its roots go a long way down.
    put(svg('0 0 100 110', '<path d="M44 110 C46 90 46 78 42 62 L58 62 C54 78 54 90 58 110 Z" fill="#8a5a34" stroke="#4a2a14" stroke-width="2"/><g fill="#5cae4c" stroke="#2f6a28" stroke-width="2"><circle cx="28" cy="46" r="21"/><circle cx="72" cy="46" r="21"/><circle cx="50" cy="28" r="25"/></g><g fill="#5cae4c"><circle cx="50" cy="48" r="19"/></g><circle cx="38" cy="30" r="4" fill="#e8485c"/><circle cx="66" cy="38" r="4" fill="#e8485c"/><circle cx="26" cy="52" r="4" fill="#e8485c"/>'), w * 0.76, h * 0.42, h * 0.46, ground + 2);
    put(svg('0 0 100 90', '<g fill="none" stroke="#c89a68" stroke-linecap="round"><path d="M50 0 C50 20 46 40 52 60 C54 70 50 80 50 88" stroke-width="6"/><path d="M50 8 C36 18 26 26 14 50 C10 58 10 66 6 74 M50 10 C66 20 74 26 86 48 C90 56 90 64 96 70" stroke-width="4.400"/><path d="M28 30 C30 44 26 54 30 66 M72 28 C70 44 76 54 72 68 M51 40 C42 50 42 60 38 70 M52 50 C60 58 60 66 64 76" stroke-width="2.800"/></g>'), w * 0.76, h * 0.42, h * 0.4, ground + h * 0.4);
    const worm = put(svg('0 0 60 20', '<path d="M4 14 C12 2 20 2 28 10 C36 18 44 18 54 6" fill="none" stroke="#7a3a3a" stroke-width="8" stroke-linecap="round"/><path d="M4 14 C12 2 20 2 28 10 C36 18 44 18 54 6" fill="none" stroke="#e8909a" stroke-width="5.400" stroke-linecap="round"/><circle cx="54" cy="5" r="1.100" fill="#17120f"/>'), w * 0.2, h * 0.11, h * 0.036, ground + h * 0.38);
    track(worm, range(12, (one): Key => [one * 700, { x: one * w * 0.012, sx: one % 2 ? 0.85 : 1.06 }, SOFT]));
    // The second floor: an old cat's bones? No: a long neck, a round back, ribs, a tail.
    put(svg('0 0 200 90', '<g fill="none" stroke="#6a5030" stroke-width="7.500" stroke-linecap="round" opacity="0.550"><path d="M40 30 C60 50 90 40 120 48 C150 54 170 70 196 66"/></g><g fill="none" stroke="#f6ead0" stroke-linecap="round"><path d="M40 30 C60 50 90 40 120 48 C150 54 170 70 196 66" stroke-width="6" stroke-dasharray="7 3"/><path d="M72 46 C68 56 70 64 76 70 M82 45 C78 58 80 66 86 72 M92 45 C89 58 91 66 97 71 M102 46 C100 56 102 64 107 68 M112 48 C111 55 112 60 116 63" stroke-width="3.400"/><path d="M68 48 L58 66 L62 84 M62 84 h-9 M122 50 L132 66 L126 84 M126 84 h10" stroke-width="4.600"/></g><path d="M44 22 C38 8 14 10 4 22 C2 28 8 32 16 32 L20 38 L28 34 C38 36 46 32 44 22 Z" fill="#f6ead0" stroke="#6a5030" stroke-width="2"/><circle cx="29" cy="20" r="3.600" fill="#6a5030"/><path d="M8 28 l3 4 3 -4 3 4 3 -4" fill="none" stroke="#6a5030" stroke-width="1.600"/>'), w * 0.5, Math.min(w * 0.84, h * 0.94), Math.min(w * 0.38, h * 0.42), ground + deep * 1.78);
    put(svg('0 0 50 50', '<path d="M25 25 C25 21 30 21 30 26 C30 32 20 32 19 25 C18 16 32 13 37 23 C41 35 26 42 16 36 C4 28 10 8 27 8 C42 8 48 22 44 34" fill="none" stroke="#6a5030" stroke-width="8" stroke-linecap="round" opacity="0.600"/><path d="M25 25 C25 21 30 21 30 26 C30 32 20 32 19 25 C18 16 32 13 37 23 C41 35 26 42 16 36 C4 28 10 8 27 8 C42 8 48 22 44 34" fill="none" stroke="#f3dcb0" stroke-width="5" stroke-linecap="round"/>'), w * 0.14, h * 0.1, h * 0.1, ground + deep * 1.3);
    // The third: a cave of crystals.
    for (const [x, tint] of [[0.18, '#c89af0'], [0.44, '#7ae0e0'], [0.74, '#f0a0d0'], [0.92, '#a8b8ff']] as const) {
      const one = put(svg('0 0 60 70', `<path d="M8 70 L2 40 L10 28 L20 40 L22 70 Z M20 70 L16 20 L28 2 L42 20 L40 70 Z M40 70 L42 44 L50 32 L58 44 L54 70 Z" fill="${tint}" stroke="#2c2440" stroke-width="2" stroke-linejoin="round"/><path d="M28 2 V66 M10 28 L12 66 M50 32 V66" stroke="#fff" stroke-width="1.800" opacity="0.600"/>`), w * x, h * 0.15, h * 0.18, ground + deep * 2.92);
      track(one, range(7, (step): Key => [step * 1500, { o: step % 2 ? 1 : 0.8 }, SOFT]));
    }
    // And the heart of it: it beats, slowly, for it has done so for a while.
    const heart = Math.min(w * 0.6, h * 0.52);
    const middle = ground + deep * 3.74;
    const glow = put('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#ffb03c" opacity="0.200"/><circle cx="50" cy="50" r="38" fill="#ffc85c" opacity="0.300"/><circle cx="50" cy="50" r="27" fill="#ffe08a" opacity="0.400"/></svg>', mid, heart * 1.700, heart * 1.700, middle + heart * 0.35);
    glow.style.transformOrigin = '50% 50%';
    const core = put(svg('0 0 100 92', '<path d="M50 90 C4 56 -4 24 18 8 C32 0 45 8 50 22 C55 8 68 0 82 8 C104 24 96 56 50 90 Z" fill="#ff7a3c" stroke="#b83018" stroke-width="3"/><path d="M50 74 C20 50 14 30 26 20 C36 14 46 22 50 34 C54 22 64 14 74 20 C86 30 80 50 50 74 Z" fill="#ffc04c"/><path d="M26 22 C20 28 20 36 24 42" fill="none" stroke="#fff3c0" stroke-width="5" stroke-linecap="round"/>'), mid, heart, heart * 0.92, middle);
    core.style.transformOrigin = '50% 50%';
    for (const [one, far] of [[core, 1.090], [glow, 1.200]] as const) track(one, range(18, (step): Key => [6000 + step * 210, { s: [1, far, 1.02, far * 0.98, 1, 1][step % 6]! }, SOFT]));
    // Down in a bucket on a rope, with a lamp.
    const size = Math.min(h * 0.24, w * 0.26);
    const digger = p.prop(catSitSvg(MOWZER, 'happy').replace(/<\/svg>$/, '<path d="M11 12 C11 -4 39 -4 39 12 Z" fill="#ffc83c" stroke="#7a5210" stroke-width="1.800"/><path d="M8 12 H42" stroke="#7a5210" stroke-width="2.600" stroke-linecap="round"/><circle cx="25" cy="4" r="4" fill="#fffbe0" stroke="#7a5210" stroke-width="1.500"/></svg>'), w * 0.3, size * 0.78, size, p.floor - h * 0.24);
    const wire = p.prop('', w * 0.3, 3, h * 1.4, p.floor - h * 0.24 - size * 0.96);
    wire.style.background = '#8a6a3c';
    const bucket = p.prop(svg('0 0 60 40', '<path d="M3 6 H57 L50 38 H10 Z" fill="#a8b2be" stroke="#3a4454" stroke-width="2.400" stroke-linejoin="round"/><path d="M6 16 H54 M8 28 H52" stroke="#3a4454" stroke-width="1.600"/><path d="M3 6 L30 -52 L57 6" fill="none" stroke="#8a6a3c" stroke-width="1.800"/>'), w * 0.3, size * 0.94, size * 0.52, p.floor - h * 0.215);
    const lamp = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#fff3b0" opacity="0.160"/><circle cx="50" cy="50" r="30" fill="#fff3b0" opacity="0.160"/></svg>', w * 0.3, size * 2.200, size * 2.200, p.floor - h * 0.24 + size * 0.2);
    const stops = [900, 2900, 4500, 6100];
    // The bucket hangs in the middle of the page and the world comes up past it.
    const hang: Key[] = [[stops[0]!, { y: 0 }, SOFT], [stops[0]! + 700, { y: -h * 0.16 }]];
    for (const one of [digger, wire, bucket, lamp]) { one.style.transformOrigin = '50% 0'; track(one, [...hang, ...range(6, (step): Key => [1900 + step * 800, { x: step % 2 ? w * 0.012 : -w * 0.012 }, SOFT]), [6900, { x: 0 }]]); }
    track(world, [[stops[0]!, { y: 0 }, SOFT], [2300, { y: -deep * 0.9 }, SOFT], [stops[1]!, { y: -deep * 0.98 }, SOFT], [3900, { y: -deep * 1.78 }, SOFT], [stops[2]!, { y: -deep * 1.86 }, SOFT], [5400, { y: -deep * 2.72 }, SOFT], [5700, { y: -deep * 2.78 }, SOFT], [stops[3]! + 500, { y: -(middle - (p.floor - h * 0.24)) }]]);
    const LOVE = svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ffd9a0" stroke="#b83018" stroke-width="1.600"/>');
    for (const index of range(5, (one) => one)) {
      const spark = p.prop(LOVE, mid + (index - 2) * heart * 0.24, h * 0.045, h * 0.042, p.floor - h * 0.4);
      const at = 7100 + index * 380;
      track(spark, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 900, { y: -h * 0.22, s: 1.200, r: index % 2 ? 14 : -14 }], [at + 1300, { y: -h * 0.28, o: 0 }]]);
    }
    p.say('servo', 950);
    p.say('crackle', 1800, 3500);
    p.voice('meow3', 3000);
    p.say('jingle', 5000);
    p.say('drum-low', 6600, 6840, 7860, 8100);
    p.voice('purr', 7400);
  }],
  show: { shapes: ['leaf', 'heart', 'drop'], colors: ['#7ac05c', '#4aa8d8', '#ff7a3c', '#ffc04c'] },
};
export default day;
