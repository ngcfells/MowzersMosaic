/** Embrace Your Geekness Day: the board goes over to green rain of figures, a cursor blinks, and a command clears it; a cat explains its model railway, and the audience grows from none to a stadium. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catArm, catCoat, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

const day: DayScene = {
  reload: [5400, (b) => {
    const { top, width, height } = b.box;
    const [rains, types, clears] = [150, 2500, 3900];
    const signs = '0123456789+=<>*#%?';
    for (const tile of b.tiles) {
      const own = b.random();
      const lag = ((tile.col * 7) % 5) * 90 + own * 40;
      const at = rains + lag + ((tile.y - top) / height) * 700;
      const box = cover(tile, 'inset:-1px;background:#04140c;display:grid;place-items:center');
      box.style.cssText += `;font:700 ${(b.size * 0.720).toFixed(1)}px/1 ui-monospace,Consolas,monospace;color:#3cf07c`;
      // Every tile holds a short strip of signs, one above the other, and shows one at a time.
      const strip = range(5, (one) => signs[(Math.floor(own * 97) + one * 5 + tile.row) % signs.length]!);
      box.style.overflow = 'hidden';
      box.innerHTML = `<div style="height:1em">${strip.map((sign) => `<div>${sign === '<' ? '&lt;' : sign}</div>`).join('')}</div>`;
      box.firstElementChild!.animate(strip.map((_, one) => ({ transform: `translateY(${-one}em)`, offset: one / 5, easing: 'steps(1, end)' })).concat([{ transform: 'translateY(-4em)', offset: 1, easing: 'linear' }]), { delay: at, duration: 2600 + own * 500, fill: 'both' });
      track(box, [[at, { o: 0 }], [at + 60, { o: 1 }]]);
      // The bright ones run down every column; behind them it grows dark again.
      box.animate(range(5, (step) => step).flatMap((step) => [{ color: '#e8ffec', offset: step / 5 }, { color: '#3cf07c', offset: step / 5 + 0.050 }, { color: '#0c5c30', offset: step / 5 + 0.190 }]), { delay: at, duration: 3000, fill: 'both' });
      const line = Math.floor((tile.y - top) / b.size);
      const goes = clears + 250 + line * (900 / Math.max(1, b.rows));
      track(tile.el, [[goes, { o: 1, x: 0 }], [goes + 40, { x: line % 2 ? b.size * 0.300 : -b.size * 0.300 }], [goes + 80, { x: 0, sy: 0.120 }], [goes + 150, { sx: 0, o: 1 }], [goes + 160, { o: 0 }]]);
    }
    const wide = Math.min(width * 0.920, 340);
    const box = b.prop(`<div style="position:absolute;inset:0;box-sizing:border-box;border:2.500px solid #3cf07c;border-radius:8px;background:#04140cf4;color:#8cffb0;font:700 ${(wide * 0.105).toFixed(1)}px/1 ui-monospace,Consolas,monospace;display:flex;align-items:center;padding-left:6%;white-space:pre"><span>&gt; </span><span class="word"></span><span class="bar" style="width:.55em;height:1em;background:#8cffb0;margin-left:.08em"></span></div>`, b.mid.x, b.mid.y, wide, wide * 0.240);
    box.style.zIndex = '6';
    track(box, [[types - 500, { sy: 0 }, OUT], [types - 300, { sy: 1 }], [clears + 1300, { sy: 1 }, IN], [clears + 1420, { sy: 0 }]]);
    box.querySelector<HTMLElement>('.bar')!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 440, iterations: Infinity, easing: 'steps(2, jump-none)' });
    const text = 'new puzzle';
    const word = box.querySelector('.word')!;
    word.innerHTML = [...text].map((letter) => `<span style="display:inline-block;overflow:hidden;vertical-align:bottom;white-space:pre">${letter}</span>`).join('');
    for (const [one, letter] of [...word.children].entries()) letter.animate([{ width: '0ch' }, { width: '1ch' }], { delay: types + one * 95, duration: 1, fill: 'both' });
    b.say('tok', ...range(text.length, (one) => types + one * 95));
    b.say('clank', clears);
    b.say('servo', rains + 100);
    b.say('zap', clears + 300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#6c5478, #b88474 70%, #7c5444 71%)');
    const stadium = p.sky('linear-gradient(#0c1440, #34489c 60%, #2c7c48 61%)');
    stadium.style.isolation = 'isolate';
    const [alone, first, grows, roars] = [600, 2100, 3300, 6400];
    track(stadium, [[grows + 1200, { o: 0 }, SOFT], [roars, { o: 1 }]]);
    const table = p.floor - h * 0.270;
    const span = Math.min(w * 0.980, h * 1.250);
    // Rows upon rows. The last ones have brought field glasses, and are right to.
    const rows = 6;
    const across = Math.ceil(w / (h * 0.075));
    const paints = ['#e8923c', '#9aa0a8', '#34303c', '#f0e0c0', '#fff', '#c89868'];
    for (const row of range(rows, (one) => one)) {
      const size = h * (0.080 - row * 0.006);
      const gap = w / across;
      const line = p.prop(`<svg viewBox="0 0 ${across * 40} 40" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${range(across + 1, (one) => { const color = paints[(one * 5 + row * 3) % 6]!; const x = one * 40 + (row % 2 ? 20 : 0) - 10; return `<g transform="translate(${x} 0)"><path d="M2 40 C2 30 8 26 14 26 C20 26 26 30 26 40 Z" fill="${['#4c7cc8', '#c84c5c', '#4c9c6c', '#c8a03c'][(one + row) % 4]!}"/><path d="M4 12 L4 2 L11 7 H17 L24 2 V12 C26 24 20 29 14 29 C8 29 2 24 4 12 Z" fill="${color}" stroke="#241c2c" stroke-width="1.800" stroke-linejoin="round"/><circle cx="10" cy="16" r="1.900" fill="#17120f"/><circle cx="18" cy="16" r="1.900" fill="#17120f"/></g>`; }).join('')}</svg>`, mid, w + gap, size, table - h * 0.070 - row * h * 0.062);
      line.style.zIndex = String(2 + rows - row);
      const at = grows + 1300 + row * 330;
      track(line, [[at, { y: h * 0.100, o: 0 }], [at + 40, { o: 1 }, OUT], [at + 350, { y: 0 }], ...range(6, (jump): Key => [roars + 500 + jump * 260 + row * 70, { y: jump % 2 ? 0 : -h * 0.022 }, SOFT])]);
    }
    for (const side of [-1, 1]) {
      const lamp = p.prop(svg('0 0 60 160', '<path d="M27 50 H33 V160 H27 Z" fill="#8c94b0"/><path d="M4 4 H56 V50 H4 Z" fill="#dce4f8" stroke="#3c4468" stroke-width="3"/><g fill="#fffcd8"><circle cx="16" cy="16" r="7"/><circle cx="30" cy="16" r="7"/><circle cx="44" cy="16" r="7"/><circle cx="16" cy="37" r="7"/><circle cx="30" cy="37" r="7"/><circle cx="44" cy="37" r="7"/></g>'), mid + side * w * 0.420, h * 0.150, h * 0.400, table - h * 0.330);
      lamp.style.zIndex = '1';
      track(lamp, [[grows + 1800, { y: h * 0.300, o: 0 }], [grows + 1801, { o: 1 }, OUT], [roars, { y: 0 }]]);
    }
    // The layout. Every tree is glued by hand, and one of them was glued twice.
    const board = p.prop(svg('0 0 400 90', '<path d="M20 60 L8 90 M380 60 L392 90" stroke="#4c2c14" stroke-width="9"/><path d="M2 40 H398 V62 H2 Z" fill="#a86c3c" stroke="#3c2010" stroke-width="3" stroke-linejoin="round"/><path d="M8 40 C40 20 70 30 90 36 C150 26 230 30 290 34 C330 16 370 24 392 40 Z" fill="#6cb45c"/>'), mid, span, span * 0.225, p.floor - h * 0.050);
    board.style.zIndex = '10';
    const top = p.floor - h * 0.050 - span * 0.225 * 0.560;
    const hill = p.prop(svg('0 0 140 70', '<path d="M2 70 C20 20 44 4 70 4 C98 4 120 24 138 70 Z" fill="#4c9450" stroke="#1c4824" stroke-width="2.600"/><path d="M46 70 V48 C46 28 94 28 94 48 V70 Z" fill="#17141c" stroke="#b8a89c" stroke-width="6"/>'), mid + span * 0.310, span * 0.260, span * 0.130, top + h * 0.004);
    hill.style.zIndex = '13';
    const house = p.prop(svg('0 0 70 60', '<path d="M8 28 H62 V58 H8 Z" fill="#f4e0b8" stroke="#4c3414" stroke-width="2.600"/><path d="M2 30 L20 6 H50 L68 30 Z" fill="#c84c3c" stroke="#4c1410" stroke-width="2.600" stroke-linejoin="round"/><path d="M28 58 V40 H42 V58 M14 36 H22 V46 H14 Z M48 36 H56 V46 H48 Z" fill="#6c94b8" stroke="#4c3414" stroke-width="2"/>'), mid - span * 0.120, span * 0.110, span * 0.094, top - h * 0.004);
    house.style.zIndex = '11';
    for (const [index, x] of [-0.020, 0.040, 0.110, -0.230].entries()) p.prop(svg('0 0 30 50', '<path d="M12 38 H18 V49 H12 Z" fill="#7c5030"/><path d="M15 2 L27 26 H20 L28 40 H2 L10 26 H3 Z" fill="#2c7c44" stroke="#0c3c1c" stroke-width="2" stroke-linejoin="round"/>'), mid + span * x, span * 0.042, span * 0.070, top - h * 0.004).style.zIndex = index % 2 ? '11' : '14';
    const rail = p.prop('', mid, span * 0.970, h * 0.014, top + h * 0.012);
    rail.style.cssText += ';background:repeating-linear-gradient(90deg, #4c3420 0 6px, transparent 6px 14px);border-top:2.500px solid #dce0e8;z-index:12;box-sizing:border-box';
    const train = p.prop(svg('0 0 200 50', '<path d="M128 14 H172 V38 H128 Z M172 22 H192 L196 38 H172 Z" fill="#d8403c" stroke="#3c0c10" stroke-width="2.600" stroke-linejoin="round"/><path d="M180 22 V8 H188 V22 M150 14 V6 H162 V14" fill="#34303c" stroke="#17141c" stroke-width="2"/><path d="M134 18 H146 V28 H134 Z" fill="#ffe8a0"/><path d="M66 16 H122 V38 H66 Z" fill="#3c7cc0" stroke="#102c50" stroke-width="2.600"/><path d="M72 20 H82 V29 H72 Z M88 20 H98 V29 H88 Z M104 20 H114 V29 H104 Z" fill="#ffe8a0"/><path d="M4 16 H60 V38 H4 Z" fill="#3c9c6c" stroke="#0c3c24" stroke-width="2.600"/><path d="M10 20 H20 V29 H10 Z M26 20 H36 V29 H26 Z M42 20 H52 V29 H42 Z" fill="#ffe8a0"/><path d="M60 34 H66 M122 34 H128" stroke="#17141c" stroke-width="3"/><g fill="#34303c" stroke="#b8bcc8" stroke-width="2.400"><circle cx="16" cy="42" r="6"/><circle cx="48" cy="42" r="6"/><circle cx="78" cy="42" r="6"/><circle cx="110" cy="42" r="6"/><circle cx="138" cy="42" r="6"/><circle cx="158" cy="42" r="6"/><circle cx="182" cy="42" r="6"/></g>'), mid, span * 0.260, span * 0.065, top + h * 0.006);
    train.style.zIndex = '12';
    const reach = span * 0.340;
    // Out of the tunnel at the one end, and by some private arrangement into it again.
    track(train, range(4, (lap): Key[] => [[200 + lap * 2500, { x: -reach * 1.040, o: 0 }], [260 + lap * 2500, { o: 1 }], [2300 + lap * 2500, { x: reach * 0.920, o: 1 }], [2360 + lap * 2500, { o: 0 }]]).flat().filter(([at]) => at < 10000));
    const tall = h * (phone ? 0.330 : 0.370);
    const teller = mid - span * (phone ? 0.270 : 0.330);
    const coat = catCoat(MOWZER);
    const paw: readonly [number, number] = [50, 16];
    const glasses = '<g fill="#dcf0ff" fill-opacity="0.500" stroke="#24283c" stroke-width="2"><circle cx="19.500" cy="20" r="5.600"/><circle cx="31" cy="20" r="5.600"/><path d="M25 20 H25.500" /></g>';
    const cap = '<path d="M12 10 C12 0 38 0 38 10 L40 12 H10 Z" fill="#2c4c84" stroke="#101c34" stroke-width="2" stroke-linejoin="round"/><path d="M10 12 H44" stroke="#101c34" stroke-width="3.400" stroke-linecap="round"/><circle cx="25" cy="7" r="2.400" fill="#ffd84c"/>';
    const cat = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${glasses}${cap}${catArm(coat, sitShoulder(1), paw)}<path d="M48 18 L74 4" stroke="#6c4420" stroke-width="2.600" stroke-linecap="round"/><circle cx="74" cy="4" r="2" fill="#fff" stroke="#6c4420" stroke-width="1"/>${catGrip(coat, sitShoulder(1), paw)}</svg>`), teller, tall * 0.780, tall, top + h * 0.050);
    cat.style.zIndex = '9';
    track(cat, range(20, (one): Key => [200 + one * 500, { r: [0, 5, -3, 6, -5][one % 5]!, y: one % 3 === 1 ? -h * 0.012 : 0 }, SOFT]));
    // The bubble has a diagram in it, and then another.
    const talk = p.prop(svg('0 0 130 90', '<path d="M12 6 H118 C126 6 126 12 126 16 V58 C126 66 120 68 114 68 H46 L20 86 L28 68 H14 C6 68 4 62 4 56 V16 C4 8 8 6 12 6 Z" fill="#fff" stroke="#24283c" stroke-width="3" stroke-linejoin="round"/><g class="one"><circle cx="34" cy="38" r="15" fill="none" stroke="#c84c3c" stroke-width="3.400"/><path d="M34 38 L46 32 M34 38 V25 M34 38 L24 46" stroke="#c84c3c" stroke-width="2.600"/><path d="M58 24 H112 M58 36 H104 M58 48 H110" stroke="#8c94a8" stroke-width="4" stroke-linecap="round"/></g><g class="two"><path d="M16 52 L40 26 L60 44 L84 18 L112 36" fill="none" stroke="#3c7cc0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 58 H114 M14 58 V16" stroke="#24283c" stroke-width="2.600"/></g>'), teller + tall * 0.900, h * 0.300, h * 0.208, top - tall * 0.700);
    talk.style.zIndex = '10';
    talk.style.transformOrigin = '15% 100%';
    talk.querySelector('.one')!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1700, iterations: Infinity, easing: 'steps(2, jump-none)' });
    talk.querySelector('.two')!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1700, iterations: Infinity, easing: 'steps(2, jump-none)' });
    track(talk, [[alone, { s: 0 }, OUT], [alone + 250, { s: 1.060 }, SOFT], [alone + 400, { s: 1 }], [grows + 1500, { s: 1 }, IN], [grows + 1700, { s: 0 }]]);
    // First nobody. Then one, who had only come in out of the rain.
    const guests = phone ? [[0.330, 1, first], [0.130, 4, grows]] as const : [[0.300, 1, first], [0.440, 5, grows], [0.150, 3, grows + 350], [0.020, 4, grows + 650]] as const;
    for (const [index, [x, paint, at]] of guests.entries()) {
      const size = h * 0.230;
      const guest = p.prop(catSitSvg(paint, index ? 'calm' : 'happy'), mid + span * x, size * 0.780, size, top - h * 0.020 + h * 0.050);
      guest.style.zIndex = '9';
      track(guest, [[at, { x: w * 0.700, r: 0 }, OUT], [at + 500, { x: 0 }], [at + 501, { r: 0 }, SOFT], ...range(9, (one): Key => [at + 700 + one * 420, { r: one % 2 ? 4 : -4 }, SOFT]).filter(([time]) => time < roars + 300), [roars + 400, { y: 0, r: 0 }, OUT], ...range(6, (one): Key => [roars + 560 + one * 230, { y: one % 2 ? 0 : -h * 0.060 }, one % 2 ? OUT : IN])]);
    }
    p.voice('meow1', alone + 100);
    p.voice('meow5', first - 500);
    p.voice('meow2', grows + 400);
    p.say('horn', 1500, 4000);
    p.say('tok', ...range(12, (one) => 400 + one * 300));
    p.voice('person', roars, 1, 0.400);
    p.say('trumpet', roars + 400);
    p.say('drum-low', roars + 600, roars + 900, roars + 1200, roars + 1500);
    p.voice('meow4', roars + 900);
  }],
  show: { shapes: ['star', 'paper', 'paw'], colors: ['#3cf07c', '#d8403c', '#3c7cc0', '#ffd84c'] },
};
export default day;
