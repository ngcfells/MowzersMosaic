/** Cake Day: a cake is cut, I choose, you cut, and the last crumb is halved, and halved; two cats carry a cake over a rope bridge, and arrive with nearly all of it. */
import { IN, OUT, SOFT, cover, hills, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg } from '../../ui/pets';

const L = '#4c2c34';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [ices, first] = [80, 1200];
    for (const tile of b.tiles) {
      const own = b.random();
      const edge = tile.row === b.rows - 1;
      const icing = cover(tile, 'inset:-0.500px;background:#fcd0dc', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true">${edge ? '<path d="M0 34 C10 34 8 52 18 52 C28 52 26 34 36 36 C44 38 44 48 52 47 C58 46 58 36 60 34 V60 H0 Z" fill="#c88c5c"/>' : ''}${(tile.row * 2 + tile.col) % 3 === 0 && !edge ? `<path d="M18 26 l8 6 M40 16 l-3 10 M38 42 l9 3" stroke="${['#5cb4d4', '#fcb43c', '#a474d4'][(tile.row + tile.col) % 3]!}" stroke-width="6" stroke-linecap="round"/>` : ''}</svg>`);
      const at = ices + (tile.row / b.rows) * 500 + own * 160;
      track(icing, [[at, { o: 0, sy: 0.200 }], [at + 40, { o: 1 }, OUT], [at + 280, { sy: 1.080 }, SOFT], [at + 400, { sy: 1 }]]);
    }
    // Every cut halves what is there, one across and one down, and the half that goes is always the better one.
    let [l, r, t, bot] = [left, left + width, top, top + height];
    let rest = [...b.tiles];
    let at = first;
    let one = 0;
    const cuts: number[] = [];
    const ks = Math.min(width * 0.560, 200);
    const knife = b.prop(svg('0 0 60 240', `<path d="M22 4 C44 30 48 100 44 158 H20 Z" fill="#dce4ec" ${S}/><path d="M28 30 V140" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M16 158 H48 V172 H16 Z" fill="#a4acbc" ${S}/><path d="M20 172 H44 L46 226 C46 238 18 238 18 226 Z" fill="#94603c" ${S}/>`), b.mid.x, b.mid.y, ks * 0.250, ks);
    knife.style.zIndex = '20';
    knife.style.transformOrigin = '55% 2%';
    const slices: Key[] = [[first - 400, { x: b.view.width, y: 0, r: 0 }, OUT]];
    while (rest.length > 1 && one < 9) {
      const across = bot - t >= r - l;
      const cut = across ? (t + bot) / 2 : (l + r) / 2;
      const goes = rest.filter((tile) => (across ? tile.y < cut : tile.x > cut));
      const stay = rest.filter((tile) => !goes.includes(tile));
      if (!goes.length || !stay.length) { if (across) t = cut; else r = cut; one += 1; continue; }
      const pause = Math.max(210, 520 - one * 45);
      cuts.push(at);
      const [fromX, fromY, toX, toY] = across ? [l, cut, r, cut] : [cut, t, cut, bot];
      slices.push([at - 60, { x: fromX - b.mid.x, y: fromY - b.mid.y + ks / 2, r: across ? 24 : -16 }, SOFT], [at + 110, { x: toX - b.mid.x, y: toY - b.mid.y + ks / 2, r: across ? 24 : -16 }, SOFT]);
      const [cx, cy] = [(l + r) / 2, (t + bot) / 2];
      for (const tile of goes) {
        const far = across ? { x: (tile.x - cx) * 0.300, y: -(tile.y + b.size * 2 + (bot - t)) } : { x: b.view.width / 2 + (r - l) + b.size, y: (tile.y - cy) * 0.050 };
        track(tile.el, [[at + 90, { x: 0, y: 0 }, OUT], [at + 210, { x: across ? 0 : b.size * 0.450, y: across ? -b.size * 0.450 : 0, r: 0 }, IN], [at + 210 + pause * 1.300, { ...far, r: across ? 0 : 0 }], [at + 211 + pause * 1.300, { o: 0 }]]);
        tile.el.style.zIndex = '5';
      }
      if (across) t = cut; else r = cut;
      rest = stay;
      at += pause;
      one += 1;
    }
    slices.push([at + 100, { r: 0 }, IN], [at + 500, { y: b.view.height }]);
    track(knife, slices);
    // One crumb. It is offered back and forth for some time.
    for (const tile of rest) track(tile.el, [[at + 200, { x: 0, y: 0, s: 1 }, SOFT], ...range(4, (beat): Key => [at + 330 + beat * 130, { x: (beat % 2 ? 1 : -1) * b.size * 0.300 }, SOFT]), [at + 840, { x: 0, s: 1.200 }, IN], [at + 1000, { s: 0 }]]);
    b.say('pop', ices + 300);
    b.say('swish', ...cuts);
    b.say('chomp', at + 950);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8cc8ec, #e8f4e4 80%)');
    p.prop(hills('#a4c8b4', '#b8d8c0'), mid, w * 1.020, h * 0.380).style.zIndex = '1';
    const [starts, steps, slips, lands, eats] = [300, 9, 3900, 6800, 8000];
    const span = phone ? w * 0.620 : h * 1.150;
    const x0 = phone ? w * 0.140 : mid - span / 2 - h * 0.350;
    const x1 = x0 + span;
    const deck = p.floor - h * 0.340;
    const cliff = (from: number, to: number, side: 1 | -1) => { const wide = to - from; const el = p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="${side > 0 ? 'M-4 3 H98 C92 24 100 40 88 60 C96 76 84 88 82 104 H-4 Z' : 'M104 3 H2 C8 24 0 40 12 60 C4 76 16 88 18 104 H104 Z'}" fill="#b48460" stroke="${L}" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="${side > 0 ? 'M-4 3 H98 L95 17 C80 24 70 12 56 20 C40 26 26 12 -4 20 Z' : 'M104 3 H2 L5 17 C20 24 30 12 44 20 C60 26 74 12 104 20 Z'}" fill="#84bc64" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, (from + to) / 2, wide, h * 0.360); el.style.zIndex = '4'; };
    cliff(-4, x0 + h * 0.020, 1);
    cliff(x1 - h * 0.020, w + 4, -1);
    const river = p.prop('', mid, w * 1.020, h * 0.090);
    river.style.cssText += `;background:linear-gradient(#5cacdc, #3c84b8);border-top:4px solid ${L};box-sizing:border-box;z-index:3`;
    // The bridge gives where they are. It is nine planks and a good deal of trust.
    const sag = h * 0.075;
    const dip = (part: number) => Math.sin(Math.min(1, Math.max(0, part)) * Math.PI) * sag;
    const planks = phone ? 11 : 19;
    const ROPE = (up: number) => `M0 ${(h * 0.200 - up).toFixed(1)} Q${(span / 2).toFixed(1)} ${(h * 0.200 - up + sag * 2).toFixed(1)} ${span.toFixed(1)} ${(h * 0.200 - up).toFixed(1)}`;
    const posts = range(planks + 1, (one) => one / planks);
    const bridge = (back: boolean) => { const el = p.prop(`<svg viewBox="0 0 ${span.toFixed(1)} ${(h * 0.300).toFixed(1)}" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true">${back ? '' : posts.slice(0, -1).map((part) => { const middle = part + 0.500 / planks; return `<rect x="${(part * span + 2).toFixed(1)}" y="${(h * 0.200 + dip(middle) - 1).toFixed(1)}" width="${(span / planks - 4).toFixed(1)}" height="${(h * 0.022).toFixed(1)}" rx="2" fill="#c8945c" stroke="${L}" stroke-width="2.400"/>`; }).join('')}${posts.filter((_, one) => one % 2 === (back ? 1 : 0)).map((part) => `<path d="M${(part * span).toFixed(1)} ${(h * 0.200 + dip(part)).toFixed(1)} v${(-h * (back ? 0.130 : 0.100)).toFixed(1)}" stroke="${back ? '#a08464' : '#e4c890'}" stroke-width="3"/>`).join('')}<path d="${ROPE(h * (back ? 0.130 : 0.100))}" fill="none" stroke="${L}" stroke-width="7"/><path d="${ROPE(h * (back ? 0.130 : 0.100))}" fill="none" stroke="${back ? '#a08464' : '#e4c890'}" stroke-width="3.400"/></svg>`, mid + (x0 + x1) / 2 - mid, span, h * 0.300, deck + h * 0.100); el.style.zIndex = back ? '4' : '8'; el.style.transformOrigin = '50% 60%'; track(el, range(16, (one): Key => [one * 560, { y: one % 2 ? h * 0.006 : 0 }, SOFT])); return el; };
    bridge(true);
    bridge(false);
    // Two bearers and a tray.
    const long = phone ? h * 0.170 : h * 0.250;
    const between = phone ? h * 0.300 : h * 0.440;
    const crew = document.createElement('div');
    const party = p.prop('', 0, 2, 2, deck);
    party.style.zIndex = '6';
    party.append(crew);
    crew.style.cssText = 'position:absolute;left:1px;top:0;width:0;height:0';
    const add = (html: string, x: number, wide: number, high: number, foot: number) => { const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${x - wide / 2}px;top:${foot - high}px;width:${wide}px;height:${high}px;transform-origin:50% 100%`; el.innerHTML = html.replace('<svg ', '<svg style="display:block;width:100%;height:100%" overflow="visible" '); crew.append(el); return el; };
    const walkers = [0, 1].map((one) => add(sideSvg(one ? 0 : 1), (one ? 0.500 : -0.500) * between, long, long * 0.600, h * 0.004));
    for (const [one, el] of walkers.entries()) track(el, [[0, { y: 0 }], ...range(27, (beat): Key => [starts + beat * 240, { y: (beat + one) % 2 ? 0 : -h * 0.010, r: (beat + one) % 2 ? 1.500 : -1.500 }, SOFT]), [lands, { y: 0, r: 0 }]]);
    const lift = -long * 0.500;
    const tray = add(`<svg viewBox="0 0 200 20" aria-hidden="true"><path d="M2 4 H198 L190 16 H10 Z" fill="#a4acbc" ${S}/></svg>`, 0, between * 1.150, between * 0.115, lift + between * 0.050);
    const cw = between * 0.640;
    const CAKE = (gone: boolean) => svg('0 0 160 170', `<path d="M8 104 C8 92 152 92 152 104 V160 C152 172 8 172 8 160 Z" fill="#fff4e4" ${S}/><path d="M8 104 C8 92 152 92 152 104 V122 C144 134 138 120 128 124 C118 128 118 140 106 138 C96 136 98 124 86 126 C74 128 74 142 62 140 C50 138 54 124 42 126 C32 128 30 136 22 134 C14 132 14 126 8 122 Z" fill="#f0748c" ${S}/><path d="M30 58 C30 48 130 48 130 58 V100 C130 108 30 108 30 100 Z" fill="#fcd48c" ${S}/><path d="M30 58 C30 48 130 48 130 58 V74 C122 84 118 72 108 76 C98 80 98 88 88 86 C78 84 80 74 68 76 C58 78 58 88 48 86 C40 84 38 76 30 74 Z" fill="#fff" ${S}/>${gone ? '' : `<path d="M52 20 C52 12 108 12 108 20 V52 C108 58 52 58 52 52 Z" fill="#c4e4f4" ${S}/><path d="M80 14 C70 4 62 6 64 -4 C70 -12 78 -8 80 -2 C82 -8 90 -12 96 -4 C98 6 90 4 80 14 Z" fill="#e8343c" ${S}/>`}${[24, 52, 80, 108, 136].map((x) => `<circle cx="${x}" cy="154" r="5" fill="#fcb43c" stroke="${L}" stroke-width="2"/>`).join('')}`).replace('<svg ', '<svg ');
    const [whole, less] = [add(CAKE(false), 0, cw, cw * 1.062, lift), add(CAKE(true), 0, cw, cw * 1.062, lift)];
    const TOP = svg('0 0 60 70', `<path d="M2 28 C2 20 58 20 58 28 V60 C58 66 2 66 2 60 Z" fill="#c4e4f4" ${S}/><path d="M30 22 C20 12 12 14 14 4 C20 -4 28 0 30 6 C32 0 40 -4 46 4 C48 14 40 12 30 22 Z" fill="#e8343c" ${S}/>`);
    const top = add(TOP, 0, cw * 0.360, cw * 0.420, lift - cw * 0.680);
    const wobble = (more: number): Key[] => range(11, (beat): Key => [starts + 300 + beat * 320, { r: (beat % 2 ? 1 : -1) * (2 + beat * 0.500) * more }, SOFT]);
    track(tray, [...wobble(0.700), [slips + 150, { r: 7 }, SOFT], [slips + 600, { r: -2 }, SOFT], [slips + 900, { r: 0 }]]);
    track(whole, [...wobble(1.100), [slips, { o: 1, r: 12 }], [slips + 1, { o: 0 }]]);
    track(less, [[slips, { o: 0, r: 12 }], [slips + 1, { o: 1 }, SOFT], [slips + 350, { r: -9 }, SOFT], [slips + 700, { r: 4 }, SOFT], [slips + 1000, { r: 0 }], ...range(5, (beat): Key => [slips + 1300 + beat * 300, { r: beat % 2 ? 2 : -2 }, SOFT]), [lands, { r: 0 }]]);
    track(top, [[slips, { o: 0, r: 12, x: cw * 0.120 }], [slips + 1, { o: 1 }, 'linear'], [slips + 250, { x: cw * 0.500, y: -h * 0.060, r: 90 }, IN], [slips + 900, { x: cw * 0.900, y: h * 0.460, r: 260 }], [slips + 901, { o: 0 }]]);
    const start = x0 - between * (phone ? 0.150 : 0.900);
    const stop = x1 + (phone ? -between * 0.350 : between * 0.600);
    const path: Key[] = [[0, { x: start - between * 1.500, y: 0 }], [starts, { x: start - between * 1.500 }, 'linear']];
    for (const one of range(24, (index) => index)) { const part = (one + 1) / 24; const x = start - between * 1.500 + (stop - start + between * 1.500) * part; path.push([starts + part * (lands - starts), { x, y: dip((x - x0) / span) }, 'linear']); }
    track(party, path);
    const splash = p.prop(svg('0 0 100 60', '<path d="M50 58 C30 58 14 50 8 34 C22 38 30 44 36 50 C32 34 34 18 42 6 C48 22 52 34 52 48 C58 32 70 22 88 20 C82 38 72 54 50 58 Z" fill="#c4ecfc" stroke="#4c2c34" stroke-width="3" stroke-linejoin="round"/>'), 0, h * 0.200, h * 0.120, p.floor - h * 0.050);
    splash.style.zIndex = '5';
    const fell = start - between * 1.500 + (stop - start + between * 1.500) * ((slips - starts) / (lands - starts)) + cw * 0.900;
    track(splash, [[slips + 860, { o: 0, sy: 0.200, x: fell }], [slips + 861, { o: 1 }, OUT], [slips + 1050, { sy: 1.200 }, IN], [slips + 1350, { sy: 0, o: 1 }]]);
    // On the far side sat the one whose birthday it is. Nearly all of a cake is a great deal of cake.
    const guest = h * (phone ? 0.220 : 0.300);
    const gx = phone ? w - guest * 0.330 : Math.min(w - guest * 0.500, stop + between * 0.950);
    const PARTY = `<path d="M17 9 L26 -13 L34 8 C28 11 22 11 17 9 Z" fill="#fcc43c" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><circle cx="26" cy="-13" r="3" fill="#e8343c" stroke="${L}" stroke-width="1.400"/>`;
    const sitting = (mood: 'calm' | 'happy', arms: boolean) => { const coat = catCoat(6); const el = p.prop(catSitSvg(6, mood, 'up', arms ? { front: 'none' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${PARTY}${arms ? catArm(coat, [16.400, 34.600], [2, 20]) + catArm(coat, [33.600, 34.600], [48, 20]) : ''}</svg>`), gx, guest * 0.780, guest, deck); el.style.zIndex = '5'; return el; };
    const [hopes, cheers] = [sitting('calm', false), sitting('happy', true)];
    track(hopes, [[lands, { o: 1 }], [lands + 1, { o: 0 }]]);
    track(cheers, [[lands, { o: 0 }], [lands + 1, { o: 1 }], ...range(10, (beat): Key => [lands + 150 + beat * 260, { y: beat % 2 ? 0 : -h * 0.045 }, beat % 2 ? OUT : IN])]);
    for (const one of range(phone ? 14 : 24, (index) => index)) { const bit = p.prop(`<div style="position:absolute;inset:0;background:${['#e8343c', '#fcc43c', '#5cb4d4', '#8cbc64'][one % 4]!};border-radius:2px"></div>`, (phone ? w * 0.700 : stop) + (((one * 0.755) % 1) - 0.500) * h * (phone ? 0.500 : 1), h * 0.018, h * 0.028, deck - h * 0.250); bit.style.zIndex = '9'; const at = lands + 100 + ((one * 0.570) % 1) * 600; track(bit, [[at, { o: 0, y: h * 0.150 }], [at + 1, { o: 1 }, OUT], [at + 500, { y: -h * 0.180, r: 200 }, IN], [at + 1700, { y: h * 0.260, r: 700 }], [at + 1900, { o: 0 }]]); }
    p.say('servo', starts + 300, starts + 1500, slips - 700);
    p.say('tok', ...range(steps, (one) => starts + 600 + one * 650));
    p.voice('meow4', slips, 1, 0.500);
    p.say('splash', slips + 870);
    p.say('trumpet', lands + 50);
    p.say('chomp', eats, eats + 400);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#f0748c', '#fcd48c', '#c4e4f4', '#e8343c'] },
};
export default day;
