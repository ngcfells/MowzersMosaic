/** Friday the 13th: a mirror over the board cracks from one corner, slowly, and falls in seven pieces; an unlucky cat dodges a pot, a piano and a pie, and at last finds a penny. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHeadSvg, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c2834';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const pad = Math.max(6, b.size * 0.250);
    const [x0, y0] = [b.box.left - pad, b.box.top - pad];
    const [w, h] = [b.box.width + pad * 2, b.box.height + pad * 2];
    const [hangs, cracks, falls] = [60, 1000, 3750];
    const pieces = 7;
    const around = w + h;
    // From the top right corner to the two sides across from it: six cracks, and so seven pieces, as is well known.
    const far = (part: number): readonly [number, number] => { const along = (part / pieces) * around; return along <= h ? [0, along] : [along - h, h]; };
    const rays = range(pieces + 1, (one) => {
      const [fx, fy] = far(one);
      const long = Math.hypot(w - fx, fy) || 1;
      const inner = one === 0 || one === pieces ? [] : range(4, (step): readonly [number, number] => { const way = (step + 1) / 5; const off = (step % 2 ? 1 : -1) * b.size * (0.280 + b.random() * 0.250) * (step === 0 ? 0.500 : 1); return [w + (fx - w) * way + (fy / long) * off, fy * way + ((w - fx) / long) * off]; });
      return [...inner, [fx, fy] as const];
    });
    const text = (points: readonly (readonly [number, number])[]) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    const frame = b.prop(`<div style="position:absolute;inset:-9px;border:11px solid #8c6438;border-radius:14px;box-shadow:inset 0 0 0 3px ${L}, 0 0 0 3px ${L}"></div>`, b.mid.x, b.mid.y, w, h, true);
    frame.style.zIndex = '1';
    track(frame, [[hangs, { o: 0 }], [hangs + 350, { o: 1 }], [falls + 500, { r: 0, o: 1 }, SOFT], [falls + 650, { r: 2 }, SOFT], [falls + 850, { r: -1.500 }, SOFT], [falls + 1050, { r: 0 }], [5150, { o: 1 }], [5500, { o: 0 }]]);
    // Who is that in the glass? It was only passing.
    const hs = Math.min(w * 0.440, h * 0.340);
    const passer = b.prop(catHeadSvg(2, 'calm'), b.mid.x, b.mid.y + h * 0.060, hs, hs * 0.867);
    passer.style.zIndex = '4';
    track(passer, [[hangs + 200, { o: 0, x: -w * 0.200 }, OUT], [hangs + 600, { o: 0.550, x: 0 }], [cracks, { o: 0.550, y: 0 }, IN], [cracks + 120, { y: -h * 0.030 }, IN], [cracks + 420, { y: h * 0.300, o: 0 }]]);
    const homes = new Map<number, typeof b.tiles>();
    for (const tile of b.tiles) {
      const [dx, dy] = [Math.max(0.010, x0 + w - tile.x), Math.max(0.010, tile.y - y0)];
      const reach = Math.min(w / dx, h / dy);
      const along = w / dx <= h / dy ? dy * reach : h + w - dx * reach;
      const one = Math.min(pieces - 1, Math.max(0, Math.floor((along / around) * pieces)));
      homes.set(one, [...(homes.get(one) ?? []), tile]);
    }
    const order = [5, 3, 6, 1, 4, 0, 2];
    for (const one of range(pieces, (index) => index)) {
      const corner = (one / pieces) * around < h && ((one + 1) / pieces) * around > h ? [[0, h] as const] : [];
      const outline = [[w, 0] as const, ...rays[one]!, ...corner, ...[...rays[one + 1]!].reverse()];
      const [cx, cy] = [outline.reduce((sum, [x]) => sum + x, 0) / outline.length, outline.reduce((sum, [, y]) => sum + y, 0) / outline.length];
      const glass = b.prop(`<svg viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><defs><linearGradient id="f13g${one}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f4fc" stop-opacity="0.750"/><stop offset="0.450" stop-color="#a8c4d8" stop-opacity="0.400"/><stop offset="0.550" stop-color="#f4fcff" stop-opacity="0.750"/><stop offset="1" stop-color="#90b0c8" stop-opacity="0.450"/></linearGradient></defs><path d="M${text(outline)} Z" fill="url(#f13g${one})"/><path class="edge" d="M${text(outline)} Z" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`, b.mid.x, b.mid.y, w, h);
      glass.style.zIndex = '5';
      glass.style.transformOrigin = `${cx.toFixed(1)}px ${cy.toFixed(1)}px`;
      track(glass.querySelector('.edge')!, [[falls - 200, { o: 0 }], [falls - 100, { o: 1 }]]);
      const go = falls + order.indexOf(one) * 150;
      const spin = (one % 2 ? 1 : -1) * (14 + one * 3);
      const deep = b.view.height - y0 + h * 0.300;
      const at = (part: number) => ({ y: deep * part * part, r: spin * part, x: (one % 2 ? 1 : -1) * w * 0.040 * part });
      const parts = range(7, (step) => step / 6);
      track(glass, [[hangs, { o: 0 }], [hangs + 350, { o: 1 }], ...parts.map((part): Key => [go + part * 800, at(part), 'linear'])]);
      for (const tile of homes.get(one) ?? []) {
        const [dx, dy] = [tile.x - x0 - cx, tile.y - y0 - cy];
        track(tile.el, parts.map((part): Key => { const pose = at(part); const turn = (pose.r * Math.PI) / 180; return [go + part * 800, { x: dx * Math.cos(turn) - dy * Math.sin(turn) - dx + pose.x, y: dx * Math.sin(turn) + dy * Math.cos(turn) - dy + pose.y, r: pose.r }, 'linear']; }));
        tile.el.style.zIndex = '3';
      }
      b.say('twang', go + 60);
    }
    // Slowly. One can hear each of them think about it.
    const each = 420;
    for (const one of range(pieces - 1, (index) => index)) {
      const line = b.prop(`<svg viewBox="0 0 ${w.toFixed(1)} ${h.toFixed(1)}" overflow="visible" style="display:block;width:100%;height:100%" aria-hidden="true"><path pathLength="100" d="M${text([[w, 0], ...rays[one + 1]!])}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-dasharray="100 200" stroke-dashoffset="100"/></svg>`, b.mid.x, b.mid.y, w, h);
      line.style.zIndex = '6';
      const at = cracks + [2, 4, 1, 5, 3, 0].indexOf(one) * each;
      line.querySelector('path')!.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 62, offset: 0.250 }, { strokeDashoffset: 58, offset: 0.550 }, { strokeDashoffset: 0 }], { delay: at, duration: each * 1.300, fill: 'both' });
      track(line, [[falls - 100, { o: 1 }], [falls, { o: 0 }]]);
      b.say('crackle', at, at + each * 0.700);
    }
    b.say('pluck', hangs + 300);
    b.say('clank', falls + 700, falls + 1000, falls + 1300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#b88474 0 80%, #a4a4ac 80.300%, #8c8c98)');
    const walk = p.floor - h * 0.090;
    // An ordinary street, on an ordinary day. The windows are open.
    const across = phone ? w : Math.min(w, h * 2.100);
    const left = mid - across / 2;
    for (const one of range(26, (index) => index)) { const brick = p.prop('<svg viewBox="0 0 40 14" aria-hidden="true"><path d="M2 2 H38 V12 H2 Z" fill="#a87060"/></svg>', w * ((one * 0.755) % 1), h * 0.110, h * 0.038, p.floor * (0.120 + ((one * 0.570) % 1) * 0.600)); brick.style.zIndex = '0'; }
    const WINDOW = svg('0 0 80 90', `<path d="M8 6 H72 V78 H8 Z" fill="#3c3c54" stroke="#fff4e4" stroke-width="6"/><path d="M2 78 H78 V88 H2 Z" fill="#fff4e4" ${S}/><path d="M12 10 H30 C30 34 22 50 12 56 Z M68 10 H50 C50 34 58 50 68 56 Z" fill="#e8c4a4"/>`);
    const spots = [0.280, 0.500, 0.720].map((part) => left + across * part);
    const ws = h * 0.230;
    for (const x of [spots[0]!, spots[2]! + across * 0.060]) p.prop(WINDOW, x, ws, ws * 1.125, p.floor * 0.480).style.zIndex = '1';
    p.prop(svg('0 0 100 60', `<path d="M2 50 H98 V58 H2 Z" fill="#6c6c78" ${S}/><path d="M50 50 V4 H8" fill="none" ${S} stroke-width="5"/>`), spots[1]!, h * 0.300, h * 0.180, p.floor * 0.180).style.zIndex = '1';
    const [pot, on, piano, further, pie, finds, sits] = [1700, 2300, 3850, 4500, 5400, 6900, 7600];
    const cw = h * (phone ? 0.340 : 0.420);
    const cat = p.prop(sideSvg(2), spots[0]!, cw, cw * 0.600, walk);
    cat.style.zIndex = '5';
    const home = spots[0]!;
    const goal = spots[2]! + across * 0.020;
    const go = (from: number, till: number, a: number, c: number, steps: number): Key[] => range(steps + 1, (one): Key => [from + ((till - from) * one) / steps, { x: a + ((c - a) * one) / steps, y: one % 2 ? -h * 0.015 : 0, r: one % 2 ? 2 : -2, sy: 1 }, 'linear']);
    const back = -across * 0.150;
    const third = spots[1]! - home;
    const clear = third + cw * 0.800;
    track(cat, [
      ...go(200, pot - 250, -home - cw, 0, 6), [pot - 120, { r: 0, y: 0 }, OUT], [pot + 40, { x: back * 0.600, y: -h * 0.130, r: -10 }, IN], [pot + 220, { x: back, y: 0, r: 0 }],
      ...go(on, on + 1200, back, third, 6), [piano - 150, { r: 0, y: 0 }, OUT], [piano + 50, { x: third + cw * 0.500, y: -h * 0.150, r: 12 }, IN], [piano + 230, { x: clear, y: 0, r: 0 }],
      ...go(further, further + 500, clear, goal - home, 3), [pie - 130, { y: 0, r: 0, sy: 1 }, OUT], [pie - 20, { sy: 0.480 }], [pie + 500, { sy: 0.480 }, SOFT], [pie + 750, { sy: 1 }], [finds, { r: 0 }, SOFT], [finds + 200, { r: 7 }], [sits, { r: 7, o: 1 }], [sits + 1, { o: 0 }],
    ]);
    // The pot.
    const ps = h * 0.130;
    const POT = `<path d="M14 40 H56 L50 78 H20 Z" fill="#d4744c" ${S}/><path d="M10 30 H60 V42 H10 Z" fill="#e48c60" ${S}/>`;
    const whole = p.prop(svg('0 0 70 80', `<path d="M35 30 V14" ${S}/><path d="M35 18 C20 20 16 8 24 2 C32 -2 36 6 35 10 C36 0 48 -2 52 6 C54 16 44 20 35 18 Z" fill="#f4a4bc" ${S}/>${POT}`), home + cw * 0.200, ps, ps * 1.140, walk + h * 0.010);
    whole.style.zIndex = '6';
    track(whole, [[0, { y: p.floor * 0.450 - walk, r: 0 }], [pot - 700, { r: 0 }, SOFT], [pot - 550, { r: 6 }, SOFT], [pot - 400, { r: -6 }, SOFT], [pot - 260, { r: 14 }, IN], [pot + 150, { y: 0, r: 24, o: 1 }], [pot + 151, { o: 0 }]]);
    for (const one of range(5, (index) => index)) { const bit = p.prop(svg('0 0 30 30', one === 4 ? `<path d="M15 14 C4 16 2 6 8 2 C14 0 16 6 15 8 C16 0 26 0 28 6 C28 14 22 16 15 14 Z M15 14 V28" fill="#f4a4bc" ${S}/>` : `<path d="M4 8 L22 3 L27 20 L10 27 Z" fill="${one % 2 ? '#e48c60' : '#d4744c'}" ${S}/>`), home + cw * 0.200, ps * 0.440, ps * 0.440, walk + h * 0.020); bit.style.zIndex = '4'; const out = (one - 2) * cw * 0.140; track(bit, [[pot + 150, { o: 0 }], [pot + 151, { o: 1 }, OUT], [pot + 300, { x: out * 0.600, y: -h * (0.050 + (one % 3) * 0.025), r: one * 50 }, IN], [pot + 480, { x: out, y: 0, r: one * 80 }]]); }
    // The piano. There is always a piano.
    const is = h * (phone ? 0.330 : 0.400);
    const KEYS = range(9, (one) => `<path d="M${14 + one * 9} 58 h9 v9 h-9 Z" fill="#fff" stroke="${L}" stroke-width="1.500"/>`).join('');
    const PIANO = `<path d="M8 10 H112 V94 H100 V74 H20 V94 H8 Z" fill="#7c4c34" ${S}/><path d="M4 4 H116 V14 H4 Z" fill="#94603f" ${S}/><path d="M22 22 H56 V46 H22 Z M64 22 H98 V46 H64 Z" fill="#94603f" stroke="${L}" stroke-width="2"/><path d="M6 54 H114 V70 H6 Z" fill="#94603f" ${S}/>${KEYS}`;
    const falling = p.prop(svg('0 0 120 98', `<path d="M60 4 V-900" stroke="#c4a474" stroke-width="4" class="rope"/>${PIANO}`).replace('<svg ', '<svg overflow="visible" '), spots[1]!, is, is * 0.817, walk + h * 0.015);
    falling.style.zIndex = '4';
    track(falling.querySelector('.rope')!, [[piano - 420, { o: 1 }], [piano - 400, { o: 0 }]]);
    const hung = p.floor * 0.180 + is * 0.500 - walk;
    track(falling, [[0, { y: hung, r: -3 }, SOFT], [900, { r: 3 }, SOFT], [1800, { r: -3 }, SOFT], [2700, { r: 3 }, SOFT], [piano - 420, { r: 0, y: hung }, IN], [piano + 160, { y: 0, o: 1 }], [piano + 161, { o: 0 }]]);
    const broken = p.prop(svg('0 0 130 90', `<path d="M4 88 L12 30 L40 44 L52 26 L70 50 L92 24 L104 46 L122 36 L126 88 Z" fill="#7c4c34" ${S}/><path d="M10 60 L62 72 L118 56 L120 70 L62 86 L8 74 Z" fill="#94603f" ${S}/>${range(6, (one) => `<path d="M${18 + one * 16} ${68 + (one < 3 ? one * 3 : 9 - (one - 3) * 4)} h9 v9 h-9 Z" fill="#fff" stroke="${L}" stroke-width="1.500"/>`).join('')}<path d="M52 26 C44 10 60 8 56 -4 M92 24 C104 14 92 6 100 -4" fill="none" stroke="#8c8c98" stroke-width="2.500" stroke-linecap="round"/>`), spots[1]!, is * 1.080, is * 0.748, walk + h * 0.020);
    broken.style.zIndex = '4';
    broken.style.transformOrigin = '50% 100%';
    track(broken, [[piano + 160, { o: 0, sy: 1.300 }], [piano + 161, { o: 1 }, OUT], [piano + 260, { sy: 0.850 }, SOFT], [piano + 420, { sy: 1 }]]);
    for (const one of range(6, (index) => index)) { const key = p.prop(svg('0 0 14 40', `<path d="M2 2 H12 V38 H2 Z" fill="${one % 2 ? '#fff' : '#3c3844'}" stroke="${L}" stroke-width="2"/>`), spots[1]!, h * 0.020, h * 0.058, walk - is * 0.300); key.style.zIndex = '6'; const out = (one - 2.500) * is * 0.300; track(key, [[piano + 160, { o: 0 }], [piano + 161, { o: 1 }, OUT], [piano + 520, { x: out * 0.700, y: -h * (0.160 + (one % 3) * 0.060), r: one * 70 }, IN], [piano + 1000, { x: out, y: is * 0.300, r: one * 160 }], [piano + 1400, { o: 1 }], [piano + 1600, { o: 0 }]]); }
    // The pie. Nobody knows from whom.
    const es = h * 0.130;
    const flies = p.prop(svg('0 0 80 50', `<path d="M8 26 H72 L62 46 H18 Z" fill="#c4ccd4" ${S}/><path d="M4 26 C6 8 24 14 28 6 C34 -2 46 -2 50 6 C56 14 74 8 76 26 Z" fill="#fff8ec" ${S}/><circle cx="39" cy="3" r="5" fill="#dc4454" ${S}/>`), spots[1]! + cw * 0.050, es, es * 0.625, walk - is * 0.480);
    flies.style.zIndex = '6';
    track(flies, [[pie - 450, { o: 0, x: w - spots[1]! + es, y: -h * 0.020, r: -80 }], [pie - 449, { o: 1 }, 'linear'], [pie + 60, { x: (w - spots[1]! + es) * 0.400, y: -h * 0.050, r: -85 }, 'linear'], [pie + 420, { x: 0, y: 0, r: -90, o: 1 }], [pie + 421, { o: 0 }]]);
    const splat = p.prop(svg('0 0 90 70', `<path d="M44 6 C54 -2 66 8 62 16 C78 10 90 24 78 34 C90 44 78 58 66 52 C62 68 46 66 44 56 C36 68 18 64 22 50 C8 54 0 38 12 32 C2 20 16 8 28 18 C28 8 36 2 44 6 Z" fill="#fff8ec" ${S}/><circle cx="46" cy="32" r="6" fill="#dc4454" ${S}/><path d="M24 58 V74 M58 60 V82" stroke="#fff8ec" stroke-width="6" stroke-linecap="round"/>`), spots[1]!, es * 1.250, es, walk - is * 0.400);
    splat.style.zIndex = '6';
    track(splat, [[pie + 420, { o: 0, s: 0.300 }], [pie + 421, { o: 1 }, OUT], [pie + 540, { s: 1.150 }, SOFT], [pie + 700, { s: 1 }, SOFT], [pie + 2400, { y: h * 0.030 }]]);
    // And then, for once, something small and shiny that is not falling on anybody.
    const COIN = (r: number) => `<circle cx="20" cy="20" r="${r}" fill="#e0905c" ${S}/><circle cx="20" cy="20" r="${r * 0.680}" fill="none" stroke="#9c5430" stroke-width="2"/><path d="M20 25 C14 25 14 20 18 19 C19 15 21 15 22 19 C26 20 26 25 20 25 Z" fill="#9c5430"/>`;
    const penny = p.prop(svg('0 0 40 40', COIN(17)), goal + cw * 0.560, h * 0.050, h * 0.050, walk + h * 0.010);
    penny.style.zIndex = '4';
    track(penny, [[0, { sy: 0.350 }], [sits, { o: 1 }], [sits + 1, { o: 0 }]]);
    const glint = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0 L24 16 L40 20 L24 24 L20 40 L16 24 L0 20 L16 16 Z" fill="#fffbe0"/></svg>', goal + cw * 0.580, h * 0.090, h * 0.090, walk + h * 0.010);
    glint.style.zIndex = '6';
    track(glint, [[finds - 500, { o: 0, s: 0.200, r: 0 }], [finds - 300, { o: 1, s: 1, r: 30 }], [finds, { o: 0, s: 0.200, r: 60 }], [finds + 150, { o: 1, s: 1.200, r: 80 }], [finds + 450, { o: 0, s: 0.200, r: 110 }]]);
    const cs = cw * 1.050;
    const lucky = p.prop(catSitSvg(2, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${catHold(catCoat(2), `<g transform="translate(35 8) scale(0.500)">${COIN(17)}</g>`, [[1, [45, 26]]] as never)}</svg>`), Math.min(goal, w - cs * 0.480), cs * 0.780, cs, walk + h * 0.005);
    lucky.style.zIndex = '5';
    track(lucky, [[sits, { o: 0, sy: 0.850 }], [sits + 1, { o: 1 }, OUT], [sits + 180, { sy: 1.050 }, SOFT], [sits + 320, { sy: 1 }], ...range(4, (hop): Key[] => [[sits + 600 + hop * 380, { y: 0 }, OUT], [sits + 790 + hop * 380, { y: -h * 0.040 }, IN]]).flat(), [sits + 2150, { y: 0 }]]);
    const shine = p.prop(`<svg viewBox="0 0 100 100" aria-hidden="true">${range(10, (one) => `<path d="M50 50 L46 6 H54 Z" fill="#fff4b4" transform="rotate(${one * 36} 50 50)"/>`).join('')}</svg>`, Math.min(goal, w - cs * 0.480) + cs * 0.320, cs * 0.850, cs * 0.850, walk - cs * 0.300);
    shine.style.zIndex = '4';
    shine.style.transformOrigin = '50% 50%';
    track(shine, [[sits + 200, { o: 0, s: 0.300 }], [sits + 500, { o: 0.850, s: 1, r: 20 }, 'linear'], [9900, { r: 110 }]]);
    p.say('tok', 500, 900, 1300, on + 300, on + 700, on + 1100);
    p.say('whoosh', pot - 200, piano - 350, pie - 350);
    p.say('clank', pot + 150);
    p.voice('meow4', pot - 60, 1.100, 0.450);
    p.say('stomp', piano + 160);
    p.say('twang', piano + 200, piano + 330, piano + 500);
    p.say('splash', pie + 420);
    p.say('coin', finds, sits + 200);
    p.voice('trill1', sits + 350, 1, 0.550);
  }],
  show: { shapes: ['coin', 'star', 'clover'], colors: ['#e0905c', '#fff4b4', '#6cac7c', '#fff'] },
};
export default day;
