/** Be Late for Something Day: all the tiles leave but one, which oversleeps, panics, and runs after them; a cat runs for a train through the whole page, the train is late too, and they arrive together. */
import { IN, OUT, SOFT, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg } from '../../ui/pets';

const L = '#2c2c3c';
const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [rings, leaves, wakes, runs] = [100, 450, 3000, 3900];
    // Whoever is nearest to the middle of the lower half had a late night.
    const sleeper = b.tiles.map((tile) => ({ tile, far: Math.hypot(tile.dx, tile.dy - height * 0.120) })).sort((one, two) => one.far - two.far)[0]!.tile;
    for (const tile of b.tiles) {
      if (tile === sleeper) continue;
      // Row by row to the door, as on every morning, and without a word.
      const row = tile.row / b.rows;
      const at = leaves + row * 900 + (1 - tile.col / b.cols) * 260;
      const far = b.view.width - tile.x + b.size * 2;
      track(tile.el, [[rings, { y: 0 }, OUT], [rings + 100, { y: -b.size * 0.220 }, IN], [rings + 220, { y: 0 }], [at, { x: 0, y: 0 }], ...range(6, (one): Key => [at + ((one + 1) / 6) * 950, { x: far * ((one + 1) / 6) ** 1.300, y: one % 2 ? 0 : -b.size * 0.200, r: one % 2 ? 3 : -3 }])]);
    }
    const big = Math.max(1.600, Math.min(4, (width * 0.300) / b.size));
    const { el } = sleeper;
    el.style.zIndex = '6';
    const legs = 'M12 38 V47 M28 38 V47';
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:absolute;inset:0;z-index:6';
    wrap.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><g class="legs" opacity="0"><path d="${legs}" stroke="${L}" stroke-width="3" stroke-linecap="round"/></g><rect x="1" y="1" width="38" height="38" rx="4" fill="#8c7c6c" stroke="${L}" stroke-width="1.600"/><g class="shut"><path d="M8 18 q4 4 8 0 M24 18 q4 4 8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="28" rx="3" ry="2.400" fill="#4c3c34"/></g><g class="open" opacity="0"><circle cx="12" cy="17" r="6" fill="#fff"/><circle cx="28" cy="17" r="6" fill="#fff"/><circle cx="13" cy="17" r="2.200" fill="${L}"/><circle cx="29" cy="17" r="2.200" fill="${L}"/><ellipse cx="20" cy="30" rx="5" ry="4.400" fill="#4c1c1c"/></g><path d="M3 4 C8 -10 26 -12 38 4 Z" fill="#7ca4e0" stroke="${L}" stroke-width="1.600"/><path class="tip" d="M20 -7 C32 -10 42 -4 44 6" fill="none" stroke="#7ca4e0" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="8" r="3.400" fill="#fff" stroke="${L}" stroke-width="1.200"/></svg>`;
    el.append(wrap);
    track(wrap, [[leaves + 300, { o: 0 }], [leaves + 700, { o: 1 }]]);
    const swap = (name: string, from: number, to: number) => wrap.querySelector(name)!.animate([{ opacity: from }, { opacity: to }], { delay: wakes, duration: 1, fill: 'both' });
    swap('.shut', 1, 0); swap('.open', 0, 1); swap('.legs', 0, 1);
    wrap.querySelector('.legs')!.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }], { delay: runs, duration: 80, iterations: 20, direction: 'alternate' });
    const [cx, cy] = [b.mid.x - sleeper.x, b.mid.y + height * 0.060 - sleeper.y];
    const far = b.view.width - sleeper.x + b.size * big * 2;
    track(el, [[leaves + 700, { x: 0, y: 0, s: 1 }, SOFT], [leaves + 1300, { x: cx, y: cy, s: big }, SOFT], [leaves + 1700, { s: big * 1.040 }, SOFT], [leaves + 2100, { s: big }, SOFT], [wakes - 20, { s: big * 1.040, r: 0 }], [wakes, { s: big }, OUT], [wakes + 180, { y: cy - height * 0.120, s: big * 1.150 }, IN], [wakes + 360, { y: cy, s: big }], ...range(5, (one): Key => [wakes + 440 + one * 75, { r: one % 2 ? 8 : -8 }]), [runs - 30, { r: 0, x: cx }], [runs + 90, { x: cx - b.size * big * 0.250, r: -12 }, IN], ...range(7, (one): Key => [runs + 250 + ((one + 1) / 7) * 900, { x: cx + (far - cx) * ((one + 1) / 7) ** 1.400, y: cy - (one % 2 ? 0 : b.size * 0.300), r: one % 2 ? 14 : 6 }])]);
    for (const one of range(3, (index) => index)) { const z = b.prop(svg('0 0 30 30', '<path d="M7 6 H23 L7 24 H23" fill="none" stroke="#5c7cb4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'), b.mid.x + b.size * big * 0.600, b.mid.y - b.size * big * 0.400, b.size * big * (0.300 + one * 0.060)); z.style.zIndex = '7'; const at = leaves + 1250 + one * 420; track(z, [[at, { s: 0.300, o: 0 }], [at + 100, { o: 1 }], [Math.min(wakes, at + 900), { x: b.size * big * 0.450, y: -b.size * big * 0.800, s: 1.200, o: 0 }]]); }
    // It has rung three times already. This is the fourth, and it is cross.
    const clock = b.prop(svg('0 0 60 64', `<path d="M10 16 C2 8 12 -2 20 8 M50 16 C58 8 48 -2 40 8" fill="#e8504c" stroke="${L}" stroke-width="3"/><path d="M16 54 L10 62 M44 54 L50 62" stroke="${L}" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="34" r="23" fill="#fff" stroke="#e8504c" stroke-width="5"/><circle cx="30" cy="34" r="26" fill="none" stroke="${L}" stroke-width="2"/><path d="M30 34 V20 M30 34 L40 38" stroke="${L}" stroke-width="3.400" stroke-linecap="round"/>`), b.mid.x - width * 0.280, b.mid.y + height * 0.060, width * 0.240, width * 0.256);
    clock.style.zIndex = '6';
    track(clock, [[wakes - 900, { s: 0, o: 0 }], [wakes - 899, { o: 1 }, OUT], [wakes - 650, { s: 1 }], [wakes - 300, { x: 0, r: 0 }], ...range(12, (one): Key => [wakes - 260 + one * 55, { x: one % 2 ? 4 : -4, r: one % 2 ? 7 : -7 }]), [wakes + 420, { x: 0, r: 0 }], [4700, { s: 1 }, IN], [5000, { s: 0 }]]);
    b.say('tok', rings);
    b.say('scuttle', leaves + 200, leaves + 700, leaves + 1200, runs + 200, runs + 700);
    b.say('hum', leaves + 1400);
    b.say('rattle', wakes - 260, wakes);
    b.voice('meow5', wakes + 80, 1.300, 0.600);
    b.say('whoosh', runs + 400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.sky('linear-gradient(#ffc49c, #ffeccc 70%)');
    const ends = 7300;
    // The world goes by; the cat stays in the middle of it. So it feels, at least.
    const speed = (part: number) => (part < 0.850 ? part / 0.925 : 1 - ((1 - part) ** 2 / 0.150) / 0.925 / 2);
    const goes = (el: HTMLElement, far: number) => track(el, range(25, (one): Key => { const part = one / 24; return [200 + part * (ends - 200), { x: -speed(part) * far }]; }));
    const far = h * 7;
    const hills = p.prop(`<svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V30 ${range(8, (one) => `C${one * 150 + 40} ${one % 2 ? 0 : 12} ${one * 150 + 100} ${one % 2 ? 8 : 20} ${one * 150 + 150} 30`).join(' ')} V60 Z" fill="#e8a48c"/></svg>`, w / 2 + h * 0.900, w + h * 2, h * 0.300, p.floor - h * 0.230);
    hills.style.zIndex = '1';
    goes(hills, h * 1.700);
    const rail = p.floor - h * 0.230;
    p.prop('', mid, w, h * 0.240).style.cssText += ';background:#a4bc6c;z-index:1';
    p.prop('', mid, w, h * 0.030, rail).style.cssText += `;background:#8c7464;border-top:3px solid ${L};box-sizing:border-box;z-index:2`;
    p.prop('', mid, w, h * 0.130, p.floor).style.cssText += `;background:#dcc4a4;border-top:3px solid ${L};box-sizing:border-box;z-index:4`;
    const posts = Math.ceil((far + w) / (h * 0.900));
    for (const one of range(posts, (index) => index)) { const kind = one % 4; const x = one * h * 0.900; if (x > far + w * 0.350 - h) continue; const post = p.prop(kind === 1 ? svg('0 0 80 130', `<path d="M40 128 V70" stroke="${L}" stroke-width="13"/><path d="M40 128 V70" stroke="#a87848" stroke-width="7"/><path d="M40 4 C70 4 80 40 72 62 C64 84 16 84 8 62 C0 40 10 4 40 4 Z" fill="#6cac54" ${S}/>`) : kind === 3 ? svg('0 0 80 130', `<path d="M8 128 V70 L40 44 L72 70 V128 Z" fill="#fff4dc" ${S}/><path d="M2 74 L40 42 L78 74" fill="none" stroke="#c8543c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 128 V96 H50 V128" fill="#7c4c2c" ${S}/>`) : svg('0 0 80 130', `<path d="M40 128 V8 M22 20 H58 M26 32 H54" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`), x, h * 0.230, h * 0.374, rail - h * 0.010); post.style.zIndex = '1'; goes(post, far); }
    // Platform nine o'clock; it is twenty past.
    const stationX = phone ? w * 0.620 : mid + h * 0.300;
    const station = p.prop(svg('0 0 200 200', `<path d="M16 196 V60 M184 196 V60" stroke="${L}" stroke-width="13"/><path d="M16 196 V60 M184 196 V60" stroke="#5c8c84" stroke-width="7"/><path d="M-6 62 L20 34 H180 L206 62 Z" fill="#c8504c" ${S}/><path d="M-6 62 C0 74 14 74 20 62 C26 74 40 74 47 62 C53 74 67 74 74 62 C80 74 94 74 100 62 C106 74 120 74 127 62 C133 74 147 74 153 62 C160 74 174 74 180 62 C186 74 200 74 206 62" fill="#fff" ${S}/><path d="M100 72 V84" ${S}/><circle cx="100" cy="104" r="21" fill="#fff" ${S}/><path d="M100 104 V90 M100 104 L108 114" ${S}/>`).replace('<svg ', '<svg overflow="visible" '), stationX + far, h * 0.700, h * 0.700, p.floor - h * 0.120);
    station.style.zIndex = '3';
    goes(station, far);
    // The train. It has had a day, too.
    const wide = h * 1.050;
    const train = p.prop(svg('0 0 300 110', `<path d="M4 34 H132 V92 H4 Z" fill="#5c8cc8" ${S}/><path d="M14 44 h26 v22 h-26 Z M52 44 h26 v22 h-26 Z M90 44 h26 v22 h-26 Z" fill="#fff4c4" ${S}/><path d="M132 84 H146" stroke="${L}" stroke-width="7"/><path d="M146 24 H196 V92 H146 Z" fill="#c8504c" ${S}/><path d="M140 16 H202 V26 H140 Z" fill="${L}"/><path d="M156 36 h28 v24 h-28 Z" fill="#fff4c4" ${S}/><path d="M196 50 H268 C284 50 288 62 288 72 V92 H196 Z" fill="#c8504c" ${S}/><path d="M246 50 L242 20 H266 L262 50 Z" fill="${L}"/><path d="M288 80 L300 94 H284 Z" fill="#e8b84c" ${S}/><circle cx="286" cy="64" r="6" fill="#ffe47c" ${S}/>${[26, 58, 110].map((x) => `<circle class="wheel" cx="${x}" cy="94" r="11" fill="#e8b84c" ${S}/>`).join('')}${[168, 214, 256].map((x) => `<circle cx="${x}" cy="92" r="14" fill="#e8b84c" ${S}/><path d="M${x - 9} 92 H${x + 9} M${x} 83 V101" stroke="${L}" stroke-width="2.600"/>`).join('')}`).replace('<svg ', '<svg overflow="visible" '), mid, wide, wide * 0.367, rail + h * 0.014);
    train.style.zIndex = '2';
    const halt = stationX - mid - (phone ? h * 0.140 : 0);
    track(train, [[1700, { x: -w * 0.500 - wide }, OUT], [3400, { x: -w * 0.100 }, SOFT], [4300, { x: h * 0.060 }, SOFT], [5200, { x: -h * 0.050 }, SOFT], [6200, { x: halt * 0.500 }, SOFT], [ends, { x: halt }]]);
    train.firstElementChild!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-1.500px)' }], { duration: 140, iterations: Math.round(ends / 140), direction: 'alternate' });
    for (const one of range(13, (index) => index)) { const at = 2100 + one * 400; const puff = p.prop(svg('0 0 40 40', `<circle cx="20" cy="20" r="17" fill="#fff" stroke="#a49cac" stroke-width="2.600"/>`), mid + wide * 0.350, h * 0.120, h * 0.120, rail - wide * 0.290); puff.style.zIndex = '1'; const at0 = Math.min(1, (at - 1700) / 1700); const x = at < 3400 ? -w * 0.500 - wide + (w * 0.400 + wide) * (1 - (1 - at0) ** 2) : at > 6200 ? halt * 0.700 : 0; track(puff, [[at, { x, s: 0.300, o: 0 }], [at + 60, { o: 0.950 }, OUT], [at + 1100, { x: x - h * 0.500, y: -h * 0.200, s: 1.300, o: 0 }]]); }
    // Toast in the mouth, scarf in the wind, one thing forgotten.
    const size = h * 0.340;
    const cat = p.prop(sideSvg(MOWZER).replace('<svg ', '<svg overflow="visible" style="display:block;width:100%;height:100%" ').replace(/<\/svg>$/, `<g class="scarf" style="transform-origin:66px 32px"><path d="M66 30 C50 24 40 36 22 26 L18 34 C36 46 52 36 66 38 Z" fill="#e8504c" ${S.replace('"3"', '"1.800"')}/></g><path d="M66 27 C72 34 84 36 90 31 L90 38 C82 43 70 41 64 34 Z" fill="#e8504c" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/></svg>`), mid, size, size * 0.600, p.floor - h * 0.030);
    cat.style.zIndex = '5';
    cat.querySelector('.scarf')!.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(8deg)' }], { duration: 160, iterations: 46, direction: 'alternate', easing: 'ease-in-out' });
    const catHalt = stationX - mid - h * (phone ? 0.020 : 0.060);
    const gallop = Math.floor((ends - 700) / 170);
    track(cat, [[100, { x: -w * 0.600 }, OUT], [700, { x: 0 }], ...range(gallop, (one): Key => { const time = 700 + (one + 1) * 170; const late = Math.max(0, (time - 5600) / (ends - 5600)); return [time, { x: Math.sin(one * 0.350) * h * 0.050 * (1 - late) + catHalt * late, y: one % 2 ? 0 : -h * 0.060, r: one % 2 ? 7 : -7, sx: one % 2 ? 0.940 : 1.100 }]; }), [ends + 60, { r: 0, y: 0, sx: 1, o: 1 }], [ends + 200, { o: 1 }], [ends + 201, { o: 0 }]]);
    const sit = h * 0.330;
    const glad = p.prop(catSitSvg(MOWZER, 'happy').replace(/<\/svg>$/, `<path d="M13 32 C20 38 30 38 37 32 L38 37 C30 42 20 42 12 37 Z M17 38 L12 54 L19 55 L23 40 Z" fill="#e8504c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/></svg>`), mid + catHalt, sit * 0.780, sit, p.floor - h * 0.030);
    glad.style.zIndex = '5';
    track(glad, [[ends + 200, { o: 0, sy: 0.800 }], [ends + 201, { o: 1 }, OUT], [ends + 420, { sy: 1.080 }, SOFT], [ends + 600, { sy: 1 }], ...range(6, (one): Key => [ends + 750 + one * 260, { sy: one % 2 ? 1 : 0.950, r: one % 2 ? 0 : 3 }, SOFT])]);
    // The driver looks out. They look at one another. Nothing more will be said about it.
    const driver = p.prop(svg('0 0 60 60', `<path d="M14 20 C14 2 46 2 46 20 Z" fill="#34507c" ${S}/><path d="M8 20 H52" stroke="${L}" stroke-width="6" stroke-linecap="round"/>`), mid + halt + wide * 0.067, h * 0.110, h * 0.110, rail - wide * 0.195);
    driver.style.zIndex = '2';
    const head = p.prop(catSitSvg(1, 'happy').replace(/viewBox="[^"]*"/, 'viewBox="9 3 32 30"'), mid + halt + wide * 0.067, h * 0.110, h * 0.103, rail - wide * 0.150);
    head.style.zIndex = '2';
    for (const one of [head, driver]) track(one, [[ends + 500, { s: 0, o: 0 }], [ends + 501, { o: 1 }, OUT], [ends + 750, { s: 1.080 }, SOFT], [ends + 900, { s: 1 }], ...range(4, (step): Key => [ends + 1150 + step * 280, { r: step % 2 ? 5 : -5 }, SOFT])]);
    p.say('scuttle', ...range(12, (one) => 700 + one * 520));
    p.say('horn', 3300);
    p.say('rumble', 2500, 4300);
    p.voice('meow2', 3700, 1.200, 0.500);
    p.say('squeak', ends - 250);
    p.say('gust', ends + 150);
    p.voice('trill1', ends + 900);
  }],
  show: { shapes: ['star', 'paper', 'paw'], colors: ['#e8504c', '#5c8cc8', '#ffe47c', '#fff'] },
};
export default day;
