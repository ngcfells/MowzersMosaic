/** Science Day in India: a prism sorts the tiles by color; light goes round a cat, and its shadow opens out into a peacock. */
import { MOWZER } from '../../ui/pets';
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const COLORS = ['#e0403a', '#f08a2c', '#f5cf3a', '#4cae50', '#38a5d4', '#4a5cc4', '#8f4ab8'];
const FEATHER = (fill: (part: 'stem' | 'leaf' | 'ring' | 'gold' | 'eye' | 'dot') => string): string =>
  svg('0 0 40 160', `<path d="M20 158 V40" stroke="${fill('stem')}" stroke-width="3"/><path d="M20 4 C36 6 40 28 34 44 C30 56 24 62 20 74 C16 62 10 56 6 44 C0 28 4 6 20 4 Z" fill="${fill('leaf')}"/><path d="M20 78 l-8 -8 M20 94 l-8 -8 M20 110 l-7 -7 M20 78 l8 -8 M20 94 l8 -8 M20 110 l7 -7" stroke="${fill('leaf')}" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="20" cy="31" rx="11.5" ry="15" fill="${fill('ring')}"/><ellipse cx="20" cy="33" rx="8.5" ry="11" fill="${fill('gold')}"/><ellipse cx="20" cy="35" rx="5.5" ry="7.5" fill="${fill('eye')}"/><circle cx="20" cy="37" r="2.6" fill="${fill('dot')}"/>`);
const BIRD = (body: string, edge: string, face: string, gold: string): string =>
  svg('0 0 80 130', `<path d="M40 22 L30 4 M40 22 L40 0 M40 22 L50 4" stroke="${edge}" stroke-width="2"/><g fill="${gold}"><circle cx="30" cy="4" r="3"/><circle cx="40" cy="1" r="3"/><circle cx="50" cy="4" r="3"/></g><path d="M40 18 C52 18 54 32 50 40 C48 52 52 60 60 72 C70 88 66 114 40 128 C14 114 10 88 20 72 C28 60 32 52 30 40 C26 32 28 18 40 18 Z" fill="${body}" stroke="${edge}" stroke-width="2.4"/><ellipse cx="34" cy="31" rx="3.6" ry="4.4" fill="${face}"/><ellipse cx="46" cy="31" rx="3.6" ry="4.4" fill="${face}"/><circle cx="34.5" cy="31.5" r="1.8" fill="${edge}"/><circle cx="45.5" cy="31.5" r="1.8" fill="${edge}"/><path d="M36.5 37 H43.5 L40 44 Z" fill="${gold}"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, top, bottom } = b.box;
    const glass = { x: b.mid.x, y: top + height * 0.27, size: Math.min(width * 0.34, height * 0.26) };
    const [shine, gather] = [900, 1500];
    const fan = 26;
    const far = bottom - glass.y + b.size * 3;
    const spot = (color: number, along: number) => {
      const angle = ((3 - color) / 3) * fan * (Math.PI / 180);
      return { x: glass.x + Math.sin(angle) * along, y: glass.y + Math.cos(angle) * along };
    };
    // The light first, so that it is under everything.
    const beam = b.prop('', glass.x, glass.y - b.view.height / 2, 14, b.view.height);
    beam.style.cssText += ';background:linear-gradient(90deg, transparent, #fffbe0 30% 70%, transparent);box-shadow:0 0 14px #fff3a8';
    beam.style.transformOrigin = '50% 0';
    track(beam, [[shine, { sy: 0 }, IN], [shine + 250, { sy: 1 }], [4700, { o: 1 }], [5000, { o: 0 }]]);
    for (const [color, paint] of COLORS.entries()) {
      const ray = b.prop('', glass.x, glass.y + far / 2, Math.max(8, width * 0.055), far, true);
      ray.style.cssText += `;background:linear-gradient(${paint}cc, ${paint}55);clip-path:polygon(44% 0, 56% 0, 100% 100%, 0 100%);transform-origin:50% 0`;
      const turn = -((3 - color) / 3) * fan;
      track(ray, [[shine + 300, { r: turn, sy: 0 }, OUT], [shine + 700, { sy: 1 }], [4700, { o: 1 }], [5050, { o: 0 }]]);
    }
    const lines = COLORS.map(() => 0);
    const each = Math.ceil(b.tiles.length / 7);
    for (const [index, tile] of b.tiles.entries()) {
      const color = (tile.row * 3 + tile.col * 5 + Math.floor(b.random() * 3)) % 7;
      const paint = 150 + (Math.abs(tile.dx) + Math.abs(tile.y - glass.y)) / (width / 2 + height) * 900;
      const tint = cover(tile, `border-radius:14%;background:${COLORS[color]};box-shadow:inset 0 0 0 2px #ffffff55`);
      track(tint, [[paint + 500, { o: 0 }], [paint + 800, { o: 1 }]]);
      const place = lines[color]!;
      lines[color] = place + 1;
      const start = glass.size * 0.7;
      const along = start + (place / each) * (far - start - b.size * 2);
      const at = gather + (index / b.tiles.length) * 500 + b.random() * 200;
      const home = spot(color, along);
      const turn = -((3 - color) / 3) * fan;
      const slim = 0.35 + 0.3 * (along / far);
      const go = 3500 + (1 - place / each) * 700;
      const end = spot(color, along + far * 1.1);
      track(tile.el, [[at, { s: 1 }, SOFT], [at + 900, { x: home.x - tile.x, y: home.y - tile.y, r: turn, s: slim }], [Math.max(at + 910, go), {}, IN], [go + 750, { x: end.x - tile.x, y: end.y - tile.y, s: 0.7 }], [go + 760, { o: 0 }]]);
    }
    const prism = b.prop(svg('0 0 100 90', '<path d="M50 4 L96 86 H4 Z" fill="#e8f6ff" fill-opacity="0.82" stroke="#5c8aa5" stroke-width="3.4" stroke-linejoin="round"/><path d="M50 4 L60 66 L96 86 M60 66 L4 86" fill="none" stroke="#a9cfe0" stroke-width="2.4" stroke-linejoin="round"/>'), glass.x, glass.y, glass.size, glass.size * 0.9);
    track(prism, [[250, { s: 0, r: -120 }, OUT], [800, { s: 1, r: 0 }], [4800, {}, IN], [5250, { s: 0, r: 120 }]]);
    b.say('spin', 350);
    b.say('beam', shine);
    b.say('hum', shine + 300);
    b.say('swish', gather + 200, gather + 600);
    b.say('whoosh', 3700);
  }],
  win: [9600, (p) => {
    p.sky('linear-gradient(#f7e3b8, #f0cf94)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.14).style.background = 'linear-gradient(#b56a4a, #8a4a34)';
    const foot = p.floor - h * 0.14;
    const long = Math.min(h * 0.76, w * 0.5);
    const base = foot + h * 0.01;
    const change = 3300;
    const wide = 11;
    const shade = '#3a2a4a';
    // The wall: a cat's shadow, then a bird's, then the bird itself.
    const paints = { stem: '#2f8a5c', leaf: '#3aa56b', ring: '#c9a53a', gold: '#2fb5b0', eye: '#2a4aa5', dot: '#17204a' } as const;
    const root = foot - long * 0.26;
    const feathers = range(wide, (index) => {
      const turn = (index - (wide - 1) / 2) * (164 / (wide - 1));
      const order = Math.abs(index - (wide - 1) / 2);
      const make = (html: string) => {
        const one = p.prop(html, mid, long * 0.21, long * 0.84, root);
        one.style.transformOrigin = '50% 100%';
        return one;
      };
      return { turn, order, dark: make(FEATHER(() => shade)), bright: make(FEATHER((part) => paints[part])) };
    });
    for (const { turn, order, dark, bright } of feathers) {
      const at = change + 500 + order * 40;
      const open: Key[] = [[at, { r: 0, sy: 0.3 }, OUT], [at + 900, { r: turn * 1.06, sy: 1 }, SOFT], [at + 1150, { r: turn }]];
      const lit = 5700 + order * 170;
      const shiver = range(9, (beat): Key => [7300 + beat * 110, { r: turn + (beat % 2 ? 1.6 : -1.6) }]);
      track(dark, [[change, { o: 0 }], ...open.map(([time, pose, easing], index): Key => [time, index ? pose : { ...pose, o: 0.75 }, easing]), [lit, {}], [lit + 400, { o: 0 }]]);
      track(bright, [[change, { o: 0 }], ...open, [lit, {}], [lit + 400, { o: 1 }], ...shiver, [8400, { r: turn }]]);
    }
    const tall = long * 0.56;
    for (const [index, html] of [BIRD(shade, shade, shade, shade), BIRD('#2f5cc4', '#17204a', '#ffffff', '#f0b03a')].entries()) {
      const bird = p.prop(html, mid, tall * 0.615, tall, base);
      track(bird, index ? [[5600, { o: 0 }], [6100, { o: 1 }], [7300, {}, SOFT], [7500, { r: 5 }, SOFT], [7900, { r: -5 }, SOFT], [8300, { r: 0 }]] : [[change, { o: 0, sx: 1.3, sy: 0.8 }], [change + 500, { o: 0.9, sx: 1, sy: 1 }], [6000, {}], [6200, { o: 0 }]]);
    }
    const ghost = p.cat(2, mid, long * 0.62, base);
    ghost.style.filter = 'brightness(0) opacity(0.62)';
    // The light goes from one side over to the other, and the shadow leans away from it.
    const ways: readonly [number, number][] = [[900, -1], [2100, 1], [change - 100, 0]];
    track(ghost, [[500, { o: 0 }], [900, { o: 1, x: w * 0.13, r: 9 }, SOFT], [2100, { x: -w * 0.13, r: -9 }, SOFT], [change - 100, { x: 0, r: 0 }], [change + 400, { o: 0, sx: 0.8, sy: 1.05 }]]);
    const lamp = Math.min(w, h) * 0.2;
    const sun = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="10" fill="#fffbe0"/></svg>', mid, lamp, lamp, p.floor - h * 0.08);
    sun.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #fffbe0, #ffe27a88 45%, transparent 70%)';
    track(sun, [[300, { x: -w * 0.42, o: 0 }], [600, { o: 1 }], ...ways.map(([at, x]): Key => [at, { x: x * w * 0.36, y: x ? 0 : h * 0.02 }, SOFT]), [change + 500, { s: 1.7 }, SOFT], [8600, { s: 1.3 }]]);
    // It did not do anything.
    const small = long * 0.33;
    const cat = p.cat(MOWZER, mid, small, p.floor - h * 0.02, '', 'calm');
    track(cat, [[200, { y: small * 1.2 }, OUT], [600, { y: 0 }], [6300, {}, OUT], [6450, { sy: 1.12 }], [6600, { sy: 1 }], [7300, {}, SOFT], [7500, { r: -5 }, SOFT], [7900, { r: 5 }, SOFT], [8300, { r: 0 }]]);
    p.say('tok', 600);
    p.say('hum', 900);
    p.say('beam', change);
    p.say('swish', change + 600, change + 800, change + 1000);
    p.say('jingle', 5800, 6400);
    p.say('rattle', 7350);
    p.voice('trill2', 6500);
  }],
  show: { shapes: ['spark', 'dot', 'star'], colors: ['#2f5cc4', '#3aa56b', '#f0b03a', '#2fb5b0'] },
};
export default day;
