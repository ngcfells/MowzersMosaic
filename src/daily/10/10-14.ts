/** World Standards Day: rulers come out, and everything not quite square is pushed through a square hole; a nut from one side of the world and a bolt from the other meet, and turn. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSideSvg } from '../../ui/pets';

const L = '#28384c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [bends, measures, presses, ends] = [80, 800, 1500, 4600];
    const thick = Math.min(width * 0.100, 36);
    const ruler = (long: number) => { const marks = Math.max(8, Math.round(long / 14)); return `<svg viewBox="0 0 ${marks * 10} 30" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 H${marks * 10 - 1} V29 H1 Z" fill="#fcd45c" stroke="${L}" stroke-width="2.400" vector-effect="non-scaling-stroke"/><path d="${range(marks - 1, (one) => `M${(one + 1) * 10} 29 V${one % 5 === 4 ? 9 : 18}`).join(' ')}" stroke="${L}" stroke-width="1.800" vector-effect="non-scaling-stroke"/></svg>`; };
    const across = b.prop(ruler(width), b.mid.x, top - thick * 0.600, width, thick);
    const downRule = b.prop(`<div style="position:absolute;left:50%;top:50%;width:${height.toFixed(0)}px;height:${thick.toFixed(0)}px;transform:translate(-50%,-50%) rotate(-90deg)">${ruler(height).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`, left - thick * 0.600, b.mid.y, thick, height);
    across.style.transformOrigin = '0 50%';
    downRule.style.transformOrigin = '50% 0';
    for (const [rule, side] of [[across, 'sx'], [downRule, 'sy']] as const) { rule.style.zIndex = '5'; track(rule, [[measures - 350, { [side]: 0 }, OUT], [measures, { [side]: 1 }], [ends + 350, { [side]: 1 }, IN], [ends + 700, { [side]: 0 }]]); }
    // The plate. It has a hole of one size, and an opinion about all others.
    const hole = Math.min(width * 0.230, height * 0.200, 92);
    const plateW = width * 1.120;
    const plateH = hole * 1.700;
    const py = b.mid.y;
    const [hx, hy] = [(hole / plateW) * 100, (hole / plateH) * 100];
    const steel = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${50 - hx / 2}% ${50 - hy / 2}%, ${50 + hx / 2}% ${50 - hy / 2}%, ${50 + hx / 2}% ${50 + hy / 2}%, ${50 - hx / 2}% ${50 + hy / 2}%, ${50 - hx / 2}% ${50 - hy / 2}%)`;
    const plate = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(#d4dce8, #94a4b8);border:3px solid ${L};border-radius:10px;box-sizing:border-box;clip-path:${steel}"></div><div style="position:absolute;left:${50 - hx / 2}%;top:${50 - hy / 2}%;width:${hx}%;height:${hy}%;border:4px solid ${L};box-sizing:border-box"></div>${[[3, 10], [93, 10], [3, 72], [93, 72]].map(([x, y]) => `<svg viewBox="0 0 20 20" aria-hidden="true" style="position:absolute;left:${x}%;top:${y}%;width:${(hole * 0.190).toFixed(0)}px;height:${(hole * 0.190).toFixed(0)}px"><circle cx="10" cy="10" r="8.500" fill="#fff" stroke="${L}" stroke-width="2.400"/><path d="M5 10 H15" stroke="${L}" stroke-width="2.400"/></svg>`).join('')}`, b.mid.x, py, plateW, plateH);
    plate.style.zIndex = '6';
    const back = b.prop('', b.mid.x, py, hole, hole, true);
    back.style.cssText += `;background:${L};z-index:1`;
    const knocks = range(12, (one) => presses + 330 + one * ((ends - presses - 500) / 11));
    const slide: Key[] = [[measures, { x: -b.view.width * 0.500 - plateW }, OUT], [presses - 100, { x: 0 }]];
    track(plate, [...slide, ...knocks.flatMap((at): Key[] => [[at, { sy: 1 }], [at + 50, { sy: 1.030 }], [at + 130, { sy: 1 }]]), [ends + 200, { x: 0 }, IN], [5450, { x: b.view.width * 0.500 + plateW }]]);
    track(back, [[presses - 101, { o: 0 }], [presses - 100, { o: 1 }], [ends + 200, { o: 1 }], [ends + 201, { o: 0 }]]);
    const near = [...b.tiles].sort((one, two) => Math.hypot(one.dx, one.dy) - Math.hypot(two.dx, two.dy));
    for (const [index, tile] of near.entries()) {
      const own = b.random();
      const odd = b.random();
      const at = bends + own * 400;
      // They were all a little different this morning. It was a good morning.
      const skewed = { r: (own - 0.500) * 26, sx: 0.780 + odd * 0.420, sy: 1.200 - odd * 0.420 };
      const radii = [`${20 + own * 40}% ${10 + odd * 50}% ${50 - own * 30}% ${15 + odd * 30}%`, '50%', '10% 60% 10% 60%'][index % 3]!;
      for (const square of tile.el.querySelectorAll<HTMLElement>('.is-in-block')) square.animate([{ borderRadius: '4px' }, { borderRadius: radii }], { delay: at, duration: 300, easing: 'ease-out', fill: 'both' });
      const go = presses + (index / near.length) * (ends - presses - 550);
      track(tile.el, [[at, { r: 0, sx: 1, sy: 1 }, OUT], [at + 260, { r: skewed.r * 1.500, sx: skewed.sx, sy: skewed.sy }, SOFT], [at + 420, { r: skewed.r }], [Math.max(at + 430, go), { x: 0, y: 0, s: 1 }, IN], [Math.max(at + 700, go + 330), { x: -tile.dx, y: py - tile.y, r: 0, sx: 1, sy: 1, s: Math.min(1, (hole / b.size) * 0.900) }], [Math.max(at + 800, go + 430), { s: Math.min(0.500, (hole / b.size) * 0.450) }], [Math.max(at + 801, go + 431), { o: 0 }]]);
      tile.el.style.zIndex = '7';
      // Out it comes below, like all the others. "Next."
      if (index % 5 === 0) { const same = b.prop(`<div style="position:absolute;inset:6%;background:#5cacdc;border:3px solid ${L};border-radius:4px;box-sizing:border-box"></div>`, b.mid.x, py + plateH * 0.300, hole * 0.460); same.style.zIndex = '4'; const from = Math.max(at + 800, go + 450); track(same, [[from, { o: 0 }], [from + 1, { o: 1 }, IN], [from + 620, { y: bottom - py + b.view.height * 0.350 }], [from + 621, { o: 0 }]]); }
    }
    b.say('squeak', bends + 200, bends + 420);
    b.say('servo', measures - 350);
    b.say('stomp', presses - 100);
    b.say('stamp', ...knocks);
    b.say('clank', ends + 250);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8cccec, #e4f4ec 75%)');
    const [walks, meets, turns, tight, cats] = [300, 3300, 4300, 6700, 7100];
    // Two halves of a bridge, begun at the two ends of the world, by people who have never met.
    const deck = p.floor - h * 0.330;
    const half = w / 2 + 6;
    const wave = Math.max(4, Math.round(w / (h * 0.160)));
    const sea = p.prop(`<svg viewBox="0 0 ${wave * 40} 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10 ${range(wave, (one) => `Q${one * 40 + 10} 2 ${one * 40 + 20} 10 T${one * 40 + 40} 10`).join(' ')} V60 H0 Z" fill="#4c9ccc"/></svg>`, mid, w * 1.100, h * 0.180);
    sea.style.zIndex = '1';
    track(sea, range(9, (one): Key => [one * 1250, { x: one % 2 ? h * 0.020 : -h * 0.020 }, SOFT]));
    const cell = h * 0.110;
    const bays = Math.max(2, Math.round(half / cell));
    const truss = (left: boolean) => { const tone = left ? '#e8645c' : '#5c9c6c'; const inner = `<path d="M0 6 H${bays * 40} V46 H0 Z" fill="none" stroke="${L}" stroke-width="9"/><path d="${range(bays, (one) => `M${one * 40} 46 L${one * 40 + 20} 6 L${one * 40 + 40} 46`).join(' ')}" fill="none" stroke="${L}" stroke-width="8.500" stroke-linejoin="round"/><path d="M0 6 H${bays * 40} V46 H0 Z" fill="none" stroke="${tone}" stroke-width="4.500"/><path d="${range(bays, (one) => `M${one * 40} 46 L${one * 40 + 20} 6 L${one * 40 + 40} 46`).join(' ')}" fill="none" stroke="${tone}" stroke-width="4.200" stroke-linejoin="round"/>`; return `<svg viewBox="0 0 ${bays * 40} 52" preserveAspectRatio="none" overflow="visible" aria-hidden="true">${inner}</svg>`; };
    const trussH = h * 0.170;
    const gap = h * 0.060;
    for (const side of [-1, 1] as const) { const el = p.prop(truss(side < 0), mid + side * (half / 2), half, trussH, deck + trussH); el.style.zIndex = '2'; track(el, [[turns, { x: side * gap }], ...range(6, (one): Key => { const part = (one + 1) / 6; return [turns + part * (tight - turns), { x: side * gap * (1 - part) }, SOFT]; })]); }
    for (const side of [-1, 1] as const) p.prop(svg('0 0 80 120', `<path d="M10 118 L18 4 H62 L70 118 Z" fill="#c4b49c" ${S}/><path d="M16 34 H64 M14 66 H66 M12 96 H68" stroke="${L}" stroke-width="2.400"/>`), mid + side * (phone ? w * 0.440 : h * 0.720), h * 0.170, h * 0.260, p.floor + h * 0.020).style.zIndex = '1';
    const size = h * 0.260;
    // The bolt lies down to travel; it is how it was packed.
    const boots = (x: number, y: number, one: number) => `<g class="leg${one}" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y} v14 h7" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const bolt = p.prop(svg('0 0 160 100', `${boots(118, 80, 1)}${boots(138, 80, 2)}<path d="M8 38 H102 V62 H8 C4 56 4 44 8 38 Z" fill="#c4d0dc" ${S}/><path d="${range(9, (one) => `M${15 + one * 9} 38 L${20 + one * 9} 62`).join(' ')}" stroke="${L}" stroke-width="3"/><path d="M100 24 L108 14 H146 L154 24 V76 L146 86 H108 L100 76 Z" fill="#a4b4c8" ${S}/><circle cx="117" cy="44" r="4.600" fill="${L}"/><circle cx="137" cy="44" r="4.600" fill="${L}"/><path d="M120 58 q7 7 14 0" fill="none" ${S}/><path d="M98 14 C112 0 142 0 156 14 Z" fill="#5c9c6c" ${S}/>`).replace('<svg ', '<svg overflow="visible" '), mid + size * 0.420, size * 1.600, size, deck + h * 0.004 - trussH * 0.020);
    bolt.style.zIndex = '5';
    const NUT = (face: string) => `<path d="M8 24 L16 14 H64 L72 24 V76 L64 86 H16 L8 76 Z" fill="#f4c45c" ${S}/>${face}`;
    const nut = p.prop(`<svg viewBox="0 0 80 100" overflow="visible" aria-hidden="true">${boots(30, 80, 1)}${boots(50, 80, 2)}<clipPath id="d1014-nut"><path d="M8 24 L16 14 H64 L72 24 V76 L64 86 H16 L8 76 Z"/></clipPath>${NUT('')}<g clip-path="url(#d1014-nut)"><g class="faces">${range(9, (one) => `<path d="M0 ${-520 + one * 72} H80" stroke="${L}" stroke-width="3"/>`).join('')}${[0, -432].map((up) => `<g transform="translate(0 ${up})"><circle cx="29" cy="44" r="4.600" fill="${L}"/><circle cx="51" cy="44" r="4.600" fill="${L}"/><path d="M33 58 q7 7 14 0" fill="none" ${S}/></g>`).join('')}</g></g><path class="cap" d="M14 13 H66 L56 -4 C46 2 34 2 24 -4 Z" fill="#e8645c" ${S}/></svg>`, mid - size * 0.900, size * 0.800, size, deck + h * 0.004 - trussH * 0.020);
    nut.style.zIndex = '6';
    const trek = (side: number): Key[] => range(12, (one): Key => { const part = (one + 1) / 12; return [walks + part * (meets - walks), { x: side * (w * 0.700 + size) * (1 - part), y: one % 2 ? 0 : -h * 0.016, r: one % 2 ? 2 : -2 }, SOFT]; });
    track(bolt, [[0, { x: w * 0.700 + size }], ...trek(1), [meets + 200, { r: 0, y: 0 }, SOFT], [meets + 400, { r: 7 }, SOFT], [meets + 650, { r: 0 }], ...range(12, (one): Key => [turns + ((one + 1) / 12) * (tight - turns), { y: one % 2 ? 0 : -h * 0.003 }]), [tight + 80, { sx: 1.030 }, OUT], [tight + 260, { sx: 1 }]]);
    const on = size * 0.560;
    track(nut, [[0, { x: -w * 0.700 - size }], ...trek(-1), [meets + 200, { r: 0, y: 0 }, SOFT], [meets + 400, { r: -7 }, SOFT], [meets + 650, { r: 0 }], [turns - 250, { x: 0 }, SOFT], [turns, { x: size * 0.150 }], ...range(10, (one): Key => { const part = (one + 1) / 10; return [turns + part * (tight - turns), { x: size * 0.150 + (on - size * 0.150) * part }, SOFT]; }), [tight + 80, { x: on + size * 0.020 }], [tight + 260, { x: on }]]);
    // One turn of it, seen from the side: the faces come by, and then again one's own.
    nut.querySelector('.faces')!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(432px)' }], { delay: turns, duration: tight - turns, easing: 'ease-in-out', fill: 'both' });
    for (const who of [nut, bolt]) for (const one of [1, 2]) who.querySelector(`.leg${one}`)!.animate([{ transform: `rotate(${one === 1 ? -28 : 28}deg)` }, { transform: `rotate(${one === 1 ? 28 : -28}deg)` }], { delay: walks, duration: 250, iterations: 12, direction: 'alternate', easing: 'ease-in-out' });
    // Then somebody simply walks across, and does not even look down.
    const catW = h * 0.250;
    for (const [one, paint] of [[0, 0], [1, 2], [2, 6]] as const) {
      const right = one !== 1;
      const cat = p.prop(catSideSvg(paint).replace('<svg ', `<svg overflow="visible" style="display:block;width:100%;height:100%;transform:scaleX(${right ? 1 : -1})" `), mid, catW, catW * 0.750, deck + h * 0.010);
      cat.style.zIndex = '4';
      const side = right ? -1 : 1;
      const from = cats + one * 350;
      track(cat, [[from, { x: side * (w * 0.500 + catW) }], ...range(10, (beat): Key => { const part = (beat + 1) / 10; return [from + part * 2100, { x: side * (w * 0.500 + catW) * (1 - part * 2), y: beat % 2 ? 0 : -h * 0.008 }, SOFT]; })]);
    }
    p.say('tok', ...range(9, (one) => walks + 250 + one * 330));
    p.say('honk', meets + 350);
    p.say('squeak', turns + 200, turns + 900, turns + 1600);
    p.say('servo', turns);
    p.say('clank', tight);
    p.say('jingle', tight + 150);
    p.voice('trill1', cats + 700);
  }],
  show: { shapes: ['star', 'coin', 'dot'], colors: ['#f4c45c', '#a4b4c8', '#e8645c', '#5c9c6c'] },
};
export default day;
