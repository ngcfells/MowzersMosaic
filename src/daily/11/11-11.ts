/** Veterans Day, in many countries a day of remembrance: at eleven the board is still, and the tiles turn from gray to color without a sound; an old coat is taken from a closet and brushed, and a small paw is put in a big one. */
import { SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c3438';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const POPPY = (x: number, y: number, r: number) => `<path d="M${x} ${y} C${x + r * 0.300} ${y + r * 2} ${x - r * 0.300} ${y + r * 3} ${x} ${y + r * 5}" fill="none" stroke="#4c7c44" stroke-width="${(r * 0.280).toFixed(1)}"/><circle cx="${x - r * 0.550}" cy="${y}" r="${(r * 0.720).toFixed(1)}" fill="#d83c34"/><circle cx="${x + r * 0.550}" cy="${y}" r="${(r * 0.720).toFixed(1)}" fill="#d83c34"/><circle cx="${x}" cy="${y - r * 0.450}" r="${(r * 0.720).toFixed(1)}" fill="#e85444"/><circle cx="${x}" cy="${y + r * 0.450}" r="${(r * 0.680).toFixed(1)}" fill="#c43028"/><circle cx="${x}" cy="${y}" r="${(r * 0.340).toFixed(1)}" fill="#2c2428"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [still, wakes, ends] = [100, 1500, 4600];
    // No sound in this one. It is kept for two minutes elsewhere; here for as long as a board allows.
    const W = 200;
    const H = Math.round((height / width) * W);
    const field = (gray: boolean) => { const inner = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"${gray ? ' style="filter:grayscale(1)"' : ''}><defs><linearGradient id="d1111-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cb0dc"/><stop offset="1" stop-color="#fce4c0"/></linearGradient></defs><path d="M0 0H${W}V${H}H0Z" fill="url(#d1111-sky)"/><circle cx="142" cy="${H * 0.300}" r="19" fill="#fff4c8"/><path d="M0 ${H * 0.540}C50 ${H * 0.460} 90 ${H * 0.540} 130 ${H * 0.500}S180 ${H * 0.480} 200 ${H * 0.520}V${H}H0Z" fill="#8cb47c"/><path d="M0 ${H * 0.640}C60 ${H * 0.580} 130 ${H * 0.660} 200 ${H * 0.600}V${H}H0Z" fill="#6c9c5c"/>${range(26, (one) => { const deep = one / 25; return POPPY(8 + ((one * 0.618) % 1) * 184, H * (0.620 + deep * 0.310), 3 + deep * 9); }).join('')}</svg>`; return `url("data:image/svg+xml,${encodeURIComponent(inner)}")`; };
    const [dull, bright] = [field(true), field(false)];
    for (const tile of b.tiles) {
      const own = b.random();
      const [x, y] = [tile.x - b.size / 2 - left, tile.y - b.size / 2 - top];
      const paint = (image: string) => { const el = cover(tile, 'inset:0'); el.style.backgroundImage = image; el.style.backgroundSize = `${width}px ${height}px`; el.style.backgroundPosition = `${-x}px ${-y}px`; return el; };
      const [gray, color] = [paint(dull), paint(bright)];
      const at = wakes + ((top + height - tile.y) / height) * 1500 + own * 500;
      track(gray, [[still, { o: 0 }], [still + 800, { o: 1 }]]);
      track(color, [[at, { o: 0 }], [at + 900, { o: 1 }]]);
      track(tile.el, [[ends + own * 250, { o: 1 }, SOFT], [ends + 600 + own * 250, { o: 0 }]]);
    }
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#dcd4c8, #ece4d8 75%)');
    p.prop('', mid, w * 1.020, h * 0.170).style.cssText += `;background:#a08470;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const [opens, brushes, wears, comes, holds] = [500, 1900, 4400, 5500, 7100];
    const ground = p.floor - h * 0.060;
    const pane = p.prop(svg('0 0 100 120', `<path d="M4 4 H96 V116 H4 Z" fill="#bcd4e4" ${S}/><path d="M4 80 C30 66 60 78 96 66 V116 H4 Z" fill="#8cac7c"/><path d="M50 4 V116 M4 58 H96" ${S}/>`), phone ? w * 0.780 : mid + h * 0.560, h * 0.260, h * 0.312, p.floor - h * 0.520);
    pane.style.zIndex = '1';
    const sun = p.prop('<div style="position:absolute;inset:0;background:linear-gradient(100deg, #fff4d000, #fff4d090 50%, #fff4d000)"></div>', phone ? w * 0.600 : mid + h * 0.300, h * 0.500, h * 0.900, p.floor);
    sun.style.zIndex = '1';
    track(sun, [[holds - 600, { o: 0 }], [holds + 1200, { o: 1 }]]);
    const chs = h * (phone ? 0.620 : 0.720);
    const closetX = phone ? w * 0.250 : mid - h * 0.480;
    const COAT = (medals: boolean) => `<path d="M30 14 C38 8 62 8 70 14 L90 26 L98 82 L82 86 L77 50 L80 118 H20 L23 50 L18 86 L2 82 L10 26 Z" fill="#54684c" ${S}/><path d="M50 26 V118 M38 12 L50 34 L62 12" fill="none" ${S}/><path d="M27 84 H42 V98 H27 Z M58 84 H73 V98 H58 Z" fill="#5c7454" ${S}/><circle cx="54" cy="46" r="2.600" fill="#dcb45c" ${S}/><circle cx="54" cy="64" r="2.600" fill="#dcb45c" ${S}/><circle cx="54" cy="82" r="2.600" fill="#dcb45c" ${S}/>${medals ? `<path d="M61 40 h6 v9 h-6 Z M69 40 h6 v9 h-6 Z" fill="#5c84bc" stroke="${L}" stroke-width="1.600"/><circle cx="64" cy="53" r="4" fill="#dcb45c" stroke="${L}" stroke-width="1.600"/><circle cx="72" cy="53" r="4" fill="#c4ccd4" stroke="${L}" stroke-width="1.600"/>` : ''}`;
    const closet = p.prop(svg('0 0 120 200', `<path d="M6 10 H114 V190 H6 Z" fill="#54382c" ${S}/><path d="M2 4 H118 V16 H2 Z M4 188 H116 V198 H4 Z" fill="#8c6044" ${S}/><path d="M12 36 H108" stroke="#c4a47c" stroke-width="4"/><path d="M20 40 h16 v96 h-16 Z" fill="#8c7c8c" ${S}/><path d="M88 40 h14 v84 h-14 Z" fill="#a4785c" ${S}/>`), closetX, chs * 0.600, chs, ground);
    closet.style.zIndex = '2';
    for (const side of [0, 1]) { const leaf = p.prop(svg('0 0 60 180', `<path d="M3 3 H57 V177 H3 Z" fill="#a47454" ${S}/><path d="M12 14 H48 V80 H12 Z M12 94 H48 V166 H12 Z" fill="#94644a" ${S}/><circle cx="${side ? 9 : 51}" cy="90" r="4" fill="#dcb45c" ${S}/>`).replace('<svg ', '<svg preserveAspectRatio="none" style="display:block;width:100%;height:100%" '), closetX + (side ? 1 : -1) * chs * 0.135, chs * 0.270, chs * 0.870, ground - chs * 0.055); leaf.style.zIndex = '3'; leaf.style.transformOrigin = side ? '100% 50%' : '0 50%'; track(leaf, [[opens, { sx: 1 }, SOFT], [opens + 800, { sx: 0.160 }]]); }
    // It is heavier than it was, and smaller. It goes on once a year.
    const tall = h * (phone ? 0.440 : 0.520);
    const cx = phone ? w * 0.560 : mid + h * 0.030;
    const cs = tall * 0.660;
    const hangX = cx - tall * (phone ? 0.420 : 0.560);
    const hang = p.prop(svg('0 -24 100 150', `<path d="M50 10 V-4 C50 -14 62 -14 60 -5" fill="none" ${S}/>${COAT(true)}`), hangX, cs, cs * 1.500, ground - tall * 0.240);
    hang.style.zIndex = '5';
    hang.style.transformOrigin = '50% 4%';
    track(hang, [[opens + 500, { o: 0, x: closetX - hangX, s: 0.800 }], [opens + 700, { o: 1 }, SOFT], [opens + 1400, { x: 0, s: 1, r: 4 }, SOFT], ...range(5, (one): Key => [brushes + 250 + one * 440, { r: one % 2 ? 2 : -2 }, SOFT]), [wears - 400, { r: 0, o: 1 }, SOFT], [wears, { x: cx - hangX, o: 0 }]]);
    const coat = catCoat(1);
    const BRUSH = `<path d="M-13 -4 H9 C13 -4 13 3 9 3 H-13 Z" fill="#a8683c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><path d="M-12 3 v5 M-7 3 v5 M-2 3 v5 M3 3 v5 M8 3 v5" stroke="${L}" stroke-width="1.700" stroke-linecap="round"/>`;
    const BROWS = '<path d="M15 13 l6 -1.500 M35 13 l-6 -1.500" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/>';
    const WORN = `<path d="M12 37 C16 33 21 34 25 37 C29 34 34 33 38 37 C45 44 46 54 44 63 H6 C4 54 5 44 12 37 Z" fill="#54684c" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M25 38 V63 M18 35 L25 46 L32 35" fill="none" stroke="${L}" stroke-width="1.500" stroke-linecap="round"/><path d="M30.500 44 h3.500 v5 h-3.500 Z M35 44 h3.500 v5 h-3.500 Z" fill="#5c84bc" stroke="${L}" stroke-width="0.900"/><circle cx="32.200" cy="51.500" r="2.200" fill="#dcb45c" stroke="${L}" stroke-width="0.900"/><circle cx="36.700" cy="51.500" r="2.200" fill="#c4ccd4" stroke="${L}" stroke-width="0.900"/><g transform="translate(16 45) scale(0.420)">${POPPY(0, 0, 7)}</g><circle cx="26.800" cy="51" r="1.200" fill="#dcb45c"/><circle cx="26.800" cy="57" r="1.200" fill="#dcb45c"/>`;
    const old = (mood: 'calm' | 'happy', extra: string, front: 'none' | 'left' | 'right' | null) => { const el = p.prop(catSitSvg(1, mood, 'up', front ? { front } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}${BROWS}</svg>`), cx, tall * 0.780, tall, ground + h * 0.010); el.style.zIndex = '6'; return el; };
    const sleeve = { ...coat, fur: '#54684c', line: L };
    const paw = [4, 38] as const;
    const wait = old('calm', '', null);
    const brush = old('calm', catHold(coat, `<g transform="translate(${paw[0]} ${paw[1]}) rotate(-70)">${BRUSH}</g>`, [[-1, paw]] as never), 'right');
    const worn = old('calm', WORN, null);
    const reach = [47, 53] as const;
    const hand = old('happy', `${WORN}${catHold(sleeve, '', [[1, reach]] as never)}<circle cx="${reach[0]}" cy="${reach[1]}" r="3.800" fill="${coat.fur}" stroke="${coat.line}" stroke-width="1.500"/>`, 'left');
    const show = (el: HTMLElement, from: number, to: number, moves: Key[] = []) => track(el, [...(from ? [[from, { o: 0 }] as Key, [from + 1, { o: 1 }] as Key] : [[0, { o: 1 }] as Key]), ...moves, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]);
    show(wait, 0, brushes);
    show(brush, brushes, wears - 200, range(5, (one): Key => [brushes + 100 + one * 440, { y: one % 2 ? -h * 0.012 : h * 0.010, r: one % 2 ? -2 : 1 }, SOFT]));
    show(worn, wears - 200, holds, [[wears, { sy: 0.980 }, SOFT], [wears + 500, { sy: 1.020 }, SOFT], [wears + 1000, { sy: 1 }]]);
    show(hand, holds, 10000, [[holds + 700, { r: 0 }, SOFT], [holds + 1500, { r: 3 }]]);
    const small = tall * 0.580;
    const kx = cx + tall * 0.560;
    const kitten = (mood: 'calm' | 'happy', holdsOn: boolean) => { const el = p.prop(catSitSvg(0, mood, 'up', holdsOn ? { front: 'right' } : {}).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${holdsOn ? catHold(catCoat(0), '', [[-1, [6, 33]]] as never) : ''}</svg>`), kx, small * 0.780, small, ground + h * 0.020); el.style.zIndex = '7'; return el; };
    const [arrives, near] = [kitten('calm', false), kitten('happy', true)];
    const enter = w - kx + small;
    track(arrives, [[comes, { x: enter, o: 1 }], ...range(6, (one): Key => [comes + (one + 1) * 220, { x: enter * (1 - (one + 1) / 6), y: one % 2 ? 0 : -h * 0.014 }, SOFT]), [holds, { o: 1, x: 0, y: 0 }], [holds + 1, { o: 0 }]]);
    show(near, holds, 10000, [[holds + 700, { r: 0 }, SOFT], [holds + 1500, { r: -5 }]]);
    p.say('squeak', opens + 100);
    p.say('swish', ...range(5, (one) => brushes + 150 + one * 440));
    p.voice('purr', holds + 700, 0.900, 0.450);
  }],
  show: { calm: true, shapes: ['petal'], colors: ['#d83c34', '#e85444', '#c43028'] },
};
export default day;
