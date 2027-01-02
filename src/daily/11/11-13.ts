/** World Kindness Day: the tiles are given away, one to each who comes by, until the giver has none and beams; a cold cat gives its scarf, which is given on, grows, and comes round the page to its neck. */
import { IN, OUT, SOFT, dogSide, range, sideSvg, svg, track, walk, wildFace, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg, dogCoat, dogFace } from '../../ui/pets';

const L = '#38344c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const HEART = (tone: string) => svg('0 0 40 40', `<path d="M20 36 C2 24 2 6 12 5 C17 5 19 9 20 12 C21 9 23 5 28 5 C38 6 38 24 20 36 Z" fill="${tone}" ${S}/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const lanes = 6;
    const lane = height / lanes;
    const [first, gap, crosses] = [200, 470, 1500];
    // Whoever passes. It does not ask what for; it would only have to remember it.
    const size = Math.min(lane * 1.200, width * 0.420, 130);
    const order = [2, 4, 0, 3, 5, 1];
    for (const [index, line] of order.entries()) {
      const at = first + index * gap;
      const way = index % 2 ? -1 : 1;
      const y = top + lane * (line + 0.500);
      const from = -(size + (way > 0 ? left : b.view.width - left - width));
      const total = Math.abs(from) + width + size + Math.max(left, b.view.width - left - width) + size;
      const speed = total / crosses;
      const who = b.prop(index % 3 === 1 ? dogSide(index % 2 ? 2 : 0) : sideSvg([1, 0, 4, 5, 3, 6][index]!), way > 0 ? left : left + width, y + size * 0.080, size, size * 0.600);
      who.style.zIndex = '7';
      track(who, [[at, { x: way * from, ry: way > 0 ? 0 : 180 }], ...range(14, (one): Key => [at + (crosses * (one + 1)) / 14, { x: way * (from + (total * (one + 1)) / 14), y: one % 2 ? 0 : -size * 0.040 }])]);
      walk(who, at, crosses, 7);
      const heart = b.prop(HEART('#f0748c'), way > 0 ? left : left + width, y - size * 0.560, size * 0.260);
      heart.style.zIndex = '8';
      const middle = at + (Math.abs(from) + width * 0.600) / speed;
      track(heart, [[middle, { x: way * width * 0.600, s: 0, o: 1 }, OUT], [middle + 180, { x: way * (width * 0.600 + 180 * speed), s: 1.200 }], [at + crosses, { x: way * (from + total), s: 1 }]]);
      const mine = b.tiles.filter((tile) => Math.min(lanes - 1, Math.floor((tile.y - top) / lane)) === line);
      for (const [one, tile] of mine.entries()) {
        const along = way > 0 ? tile.x - left : left + width - tile.x;
        const meets = at + (Math.abs(from) + along) / speed;
        const spot = { x: (((one * 0.618) % 1) - 0.550) * size * 0.560, y: -size * (0.250 + ((one * 0.381) % 1) * 0.420) };
        const small = Math.min(0.700, (size * 0.190) / b.size);
        const on = meets + 220;
        const xAt = (time: number) => (way > 0 ? left : left + width) + way * (from + (time - at) * speed) + way * spot.x - tile.x;
        track(tile.el, [[meets - 60, { x: 0, y: 0, s: 1, r: 0 }, OUT], [meets + 80, { y: -lane * 0.450, s: 0.900, r: way * 20 }, IN], [on, { x: xAt(on), y: y + spot.y - tile.y, s: small, r: way * 40 * ((one * 0.755) % 1) }], [Math.max(on + 30, at + crosses), { x: xAt(Math.max(on + 30, at + crosses)) }]]);
        tile.el.style.zIndex = '6';
      }
    }
    const gs = Math.min(width * 0.460, 150);
    const y = Math.min(b.view.height, bottom + gs * 0.250);
    const giver = b.prop(catSitSvg(MOWZER, 'happy'), b.mid.x, y - gs * 0.640, gs, gs * 1.280);
    giver.style.zIndex = '5';
    const done = first + order.length * gap + 700;
    track(giver, [[done - 300, { s: 0.700, o: 0 }], [done - 299, { o: 1 }, OUT], [done, { s: 1.080 }, SOFT], [done + 180, { s: 1 }], [done + 450, { y: -gs * 0.080 }, SOFT], [done + 650, { y: 0 }], [5000, { y: 0 }, IN], [5450, { y: b.view.height * 0.600 }]]);
    for (const one of range(6, (index) => index)) { const ray = b.prop('', b.mid.x, y - gs * 0.900, gs * 0.050, gs * 0.260); ray.style.cssText += ';background:#fcc43c;border-radius:99px;z-index:4'; const turn = -75 + one * 30; ray.style.rotate = `${turn}deg`; track(ray, [[done, { o: 0, y: -gs * 0.500 }], [done + 80, { o: 1 }, OUT], [done + 350, { y: -gs * 0.850 }], [4950, { o: 1 }], [5100, { o: 0 }]]); }
    b.say('scuttle', ...order.map((_, one) => first + 200 + one * gap));
    b.say('pop', ...order.map((_, one) => first + 700 + one * gap));
    b.say('jingle', done);
    b.voice('purr', done, 1, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#9cb4dc, #dce8f4 80%)');
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 100 V60 C60 30 110 50 160 44 C230 34 290 60 400 36 V100 Z" fill="#c4d4ec"/><path d="M0 100 V74 C80 60 140 78 220 68 C300 60 350 74 400 66 V100 Z" fill="#fff"/></svg>', mid, w * 1.020, h * 0.420).style.zIndex = '1';
    const [shivers, gives, round, ties, glad] = [300, 1500, 5500, 7300, 7900];
    const count = phone ? 4 : 6;
    const span = phone ? w * 0.960 : Math.min(w * 0.960, h * 2);
    const size = h * (phone ? 0.230 : 0.280);
    const ground = p.floor - h * 0.090;
    const X = (one: number) => mid - span / 2 + ((one + 0.500) / count) * span;
    const each = (round - gives) / (count - 1);
    // A body that will do for anyone, 60 x 80, with a head on it from the tables of heads.
    const BODY = (fur: string, line: string, belly: string, head: string) => `<path d="M8 80 C4 54 14 42 30 42 C46 42 56 54 52 80 Z" fill="${fur}" stroke="${line}" stroke-width="2.600"/><ellipse cx="30" cy="68" rx="11" ry="12" fill="${belly}"/><path d="M20 80 C18 72 28 72 28 80 M32 80 C32 72 42 72 40 80" fill="${fur}" stroke="${line}" stroke-width="2.200"/>${head}`;
    const MOUSE = `<circle cx="14" cy="12" r="10" fill="#c4bccc" ${S}/><circle cx="46" cy="12" r="10" fill="#c4bccc" ${S}/><circle cx="14" cy="12" r="5" fill="#f0a4b4"/><circle cx="46" cy="12" r="5" fill="#f0a4b4"/><circle cx="30" cy="26" r="17" fill="#c4bccc" ${S}/><path d="M20 25 q4 -4 7 0 M33 25 q4 -4 7 0 M25 35 q5 4 10 0" fill="none" ${S}/><circle cx="30" cy="30" r="2.800" fill="#f0748c"/>`;
    const BIRD = `<circle cx="30" cy="26" r="18" fill="#e8644c" ${S}/><path d="M20 24 q4 -4 7 0 M33 24 q4 -4 7 0" fill="none" ${S}/><path d="M25 30 H35 L30 38 Z" fill="#fcc43c" ${S}/><path d="M28 9 C24 2 32 0 32 8 C38 2 42 8 34 12" fill="#e8644c" ${S}/>`;
    const RABBIT = `<path d="M18 14 C8 -12 22 -14 26 10 M34 10 C38 -14 52 -12 42 14" fill="#fff" ${S}/><circle cx="30" cy="26" r="17" fill="#fff" ${S}/><path d="M20 25 q4 -4 7 0 M33 25 q4 -4 7 0 M25 35 q5 4 10 0" fill="none" ${S}/><path d="M27 29 h6 l-3 3 Z" fill="#f0748c"/>`;
    const dog = dogCoat(2);
    const bear = { fur: '#b48460', line: L, mark: '#8c6040', pale: '#e8c8a4' };
    const friends = [BODY('#c4bccc', L, '#e4dce8', MOUSE), BODY(bear.fur, L, bear.pale, `<g transform="translate(0 -2)">${wildFace(bear, '', false)}</g>`), BODY(dog.fur, dog.line, '#fff4dc', dogFace(30, 26, 18, dog)), BODY('#fff', L, '#f4e4ec', RABBIT), BODY('#e8644c', L, '#fce4c4', BIRD)];
    const picked = phone ? [0, 1, 4] : [0, 1, 2, 3, 4];
    const neck = ground - size * 0.480;
    for (const [one, which] of picked.entries()) { const el = p.prop(svg('0 0 60 80', friends[which]!).replace('<svg ', '<svg overflow="visible" '), X(one + 1), size * 0.750, size, ground); el.style.zIndex = '4'; const at = gives + (one + 1) * each; track(el, [...range(6, (beat): Key => [200 + beat * 190 + one * 60, { x: beat % 2 ? 2 : -2 }]), [1400 + one * 60, { x: 0 }], [at - 120, { y: 0 }, OUT], [at + 60, { y: -h * 0.050 }, IN], [at + 240, { y: 0 }], ...range(5, (beat): Key => [Math.max(at + 700, glad + one * 90) + beat * 330, { r: beat % 2 ? 5 : -5 }, SOFT])]); }
    const tall = size * 1.180;
    const cats = (['scared', 'calm', 'happy'] as const).map((mood) => { const el = p.prop(catSitSvg(MOWZER, mood, mood === 'scared' ? 'flat' : 'up'), X(0), tall * 0.780, tall, ground + h * 0.010); el.style.zIndex = '4'; return el; });
    const chill = (from: number, till: number): Key[] => range(Math.floor((till - from) / 90), (one): Key => [from + one * 90, { x: one % 2 ? 2.500 : -2.500 }]);
    track(cats[1]!, [[0, { o: 1 }], [shivers + 700, { x: 0 }], [gives, { y: 0 }, OUT], [gives + 150, { y: -h * 0.030 }, IN], [gives + 300, { y: 0 }], [gives + 700, { o: 1 }], [gives + 701, { o: 0 }]]);
    track(cats[0]!, [[gives + 700, { o: 0 }], [gives + 701, { o: 1 }], ...chill(gives + 710, ties - 100), [ties, { o: 1, x: 0 }], [ties + 1, { o: 0 }]]);
    track(cats[2]!, [[ties, { o: 0 }], [ties + 1, { o: 1 }], [ties + 250, { s: 1.080 }, SOFT], [ties + 450, { s: 1 }], ...range(5, (beat): Key => [glad + beat * 330, { r: beat % 2 ? 5 : -5 }, SOFT])]);
    // One color for each who had it. Nobody unpicks anything.
    const tones = ['#e8545c', '#fcb43c', '#5cb47c', '#4c9cd4', '#a474d4', '#f08cb4'];
    const height = p.floor;
    const board = p.prop(`<svg viewBox="0 0 ${w.toFixed(0)} ${height.toFixed(0)}" style="display:block;width:100%;height:100%" aria-hidden="true"></svg>`, mid, w, height);
    board.style.zIndex = '6';
    const thick = size * 0.130;
    const Y = neck;
    const wrap = (x: number) => { const r = size * 0.230; return { in: { x: x - r, y: Y }, out: { x: x + r, y: Y } }; };
    const pieces: { d: string; tone: string; at: number; ms: number }[] = [];
    for (const one of range(count, (index) => index)) {
      const spot = wrap(X(one));
      pieces.push({ d: `M${spot.in.x.toFixed(1)} ${Y.toFixed(1)} Q${X(one).toFixed(1)} ${(Y + size * 0.170).toFixed(1)} ${spot.out.x.toFixed(1)} ${Y.toFixed(1)}`, tone: tones[one]!, at: one ? gives + one * each - 100 : -1, ms: 260 });
      if (one < count - 1) { const next = wrap(X(one + 1)); const middle = (spot.out.x + next.in.x) / 2; pieces.push({ d: `M${spot.out.x.toFixed(1)} ${Y.toFixed(1)} Q${middle.toFixed(1)} ${(Y + size * 0.260).toFixed(1)} ${next.in.x.toFixed(1)} ${Y.toFixed(1)}`, tone: tones[one]!, at: gives + one * each + 350, ms: Math.max(200, each - 460) }); }
    }
    const lastOut = wrap(X(count - 1)).out;
    const firstIn = wrap(X(0)).in;
    const edge = thick * 0.900;
    const roof = p.floor - h * (phone ? 0.800 : 0.780);
    pieces.push({ d: `M${lastOut.x.toFixed(1)} ${Y.toFixed(1)} C${(w - edge).toFixed(1)} ${Y.toFixed(1)} ${(w - edge).toFixed(1)} ${(Y - h * 0.120).toFixed(1)} ${(w - edge).toFixed(1)} ${(roof + h * 0.160).toFixed(1)} C${(w - edge).toFixed(1)} ${roof.toFixed(1)} ${(w * 0.860).toFixed(1)} ${roof.toFixed(1)} ${(w * 0.720).toFixed(1)} ${(roof + h * 0.030).toFixed(1)} S${(w * 0.420).toFixed(1)} ${(roof - h * 0.010).toFixed(1)} ${(w * 0.280).toFixed(1)} ${(roof + h * 0.020).toFixed(1)} S${edge.toFixed(1)} ${(roof + h * 0.010).toFixed(1)} ${edge.toFixed(1)} ${(roof + h * 0.160).toFixed(1)} C${edge.toFixed(1)} ${(Y - h * 0.120).toFixed(1)} ${edge.toFixed(1)} ${Y.toFixed(1)} ${firstIn.x.toFixed(1)} ${Y.toFixed(1)}`, tone: tones[count - 1]!, at: round + 250, ms: ties - round - 250 });
    pieces.push({ d: `M${firstIn.x.toFixed(1)} ${Y.toFixed(1)} Q${X(0).toFixed(1)} ${(Y + size * 0.170).toFixed(1)} ${wrap(X(0)).out.x.toFixed(1)} ${Y.toFixed(1)}`, tone: tones[count - 1]!, at: ties, ms: 300 });
    const drawing = board.querySelector('svg')!;
    drawing.innerHTML = pieces.map(({ d, tone }) => `<g fill="none" stroke-linecap="butt"><path pathLength="100" d="${d}" stroke="${L}" stroke-width="${(thick + 5).toFixed(1)}"/><path pathLength="100" d="${d}" stroke="${tone}" stroke-width="${thick.toFixed(1)}"/><path pathLength="100" d="${d}" stroke="#fff" stroke-width="${(thick * 0.160).toFixed(1)}" opacity="0.500"/></g>`).join('');
    for (const [one, group] of [...drawing.children].entries()) { const { at, ms } = pieces[one]!; if (at < 0) { group.animate([{ opacity: 1 }, { opacity: 0 }], { delay: gives + 700, duration: 200, fill: 'both' }); continue; } for (const path of [...group.children]) path.animate([{ strokeDasharray: '100 100', strokeDashoffset: 100, opacity: 0 }, { strokeDasharray: '100 100', strokeDashoffset: 97, opacity: path.getAttribute('opacity') ?? '1', offset: 0.030 }, { strokeDasharray: '100 100', strokeDashoffset: 0, opacity: path.getAttribute('opacity') ?? '1' }], { delay: at, duration: ms, fill: 'both' }); }
    for (const one of range(phone ? 20 : 40, (index) => index)) { const flake = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#fff"/></svg>', ((one * 0.755) % 1) * w * 1.150, h * (0.012 + (one % 3) * 0.006), h * (0.012 + (one % 3) * 0.006), p.floor - h * 1.060); flake.style.zIndex = '7'; const at = ((one * 0.618) % 1) * 6000; track(flake, [[at, { x: 0, y: -h * 0.080, o: 1 }], [at + 3600, { x: -h * 0.250, y: h * 1.120 }]]); }
    p.say('gust', shivers, gives + 900);
    p.say('swish', ...range(count, (one) => gives + one * each), round + 300);
    p.say('whoosh', round + 700);
    p.say('jingle', ties + 200);
    p.voice('meow3', shivers + 500, 1, 0.350);
    p.voice('purr', ties + 300, 1, 0.600);
  }],
  show: { shapes: ['heart', 'flake', 'star'], colors: ['#e8545c', '#fcb43c', '#5cb47c', '#4c9cd4', '#a474d4'] },
};
export default day;
