/** Podcast Day: the board is a sound wave, and it is trimmed, faded out and saved; two cats talk into a tin can, and the string runs to ears all over the town. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHeadSvg, catHold, catSitSvg } from '../../ui/pets';

const L = '#242438';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [starts, trims, fades, saves] = [80, 1900, 3000, 4200];
    const dark = b.prop('', b.mid.x, b.mid.y, width, height, true);
    dark.style.cssText += `;background:repeating-linear-gradient(90deg, #ffffff12 0 1px, #0000 1px ${(b.size * 2).toFixed(1)}px), #242438;border-radius:8px;z-index:1`;
    track(dark, [[starts, { o: 0 }], [starts + 400, { o: 1 }], [saves + 700, { s: 1, o: 1 }, IN], [5450, { s: 0.050, o: 1 }], [5460, { o: 0 }]]);
    // Every column says how loud it was just then. They both talk at once, mostly.
    const loud = range(b.cols, (one) => 0.300 + 0.700 * Math.abs(Math.sin(one * 1.700 + 0.800) * Math.cos(one * 0.630)));
    const cut = Math.max(1, Math.round(b.cols * 0.200));
    const beats = 11;
    for (const tile of b.tiles) {
      const own = b.random();
      const at = starts + own * 350;
      const tone = tile.col < b.cols * 0.340 ? '#5ce0c4' : tile.col < b.cols * 0.670 ? '#8cb4fc' : '#f48cd4';
      const bar = cover(tile, `inset:-1px 14%;background:${tone};border-radius:${(b.size * 0.140).toFixed(1)}px`);
      track(bar, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 60, duration: 160, fill: 'both' }));
      const gone = tile.col >= b.cols - cut;
      const level = (time: number) => { const beat = Math.abs(Math.sin(tile.col * 1.100 + time * 0.0053) * 0.550 + 0.450 * Math.sin(tile.col * 0.700 - time * 0.0031)); const fade = time < fades ? 1 : Math.max(0.080, 1 - ((time - fades) / (saves - fades)) * (0.300 + 0.700 * (tile.col / b.cols))); return Math.max(0.050, (0.250 + 0.700 * beat) * loud[tile.col]! * fade); };
      const y = (time: number): Pick<Key[1], 'y'> => ({ y: tile.dy * level(time) - tile.dy });
      const live = range(beats, (one) => 700 + one * ((saves - 700) / (beats - 1)));
      if (gone) track(tile.el, [[500, { y: 0 }, SOFT], ...live.filter((time) => time < trims).map((time): Key => [time, y(time), SOFT]), [trims + 350, { ...y(trims), x: 0, r: 0 }, IN], [trims + 950, { x: b.view.width * 0.120, y: b.view.height * 0.600 + height * 0.500, r: 14 + own * 10 }]]);
      else track(tile.el, [[500, { y: 0 }, SOFT], ...live.map((time): Key => [time, { ...y(time), x: 0, s: 1 }, SOFT]), [saves + 500, { x: 0 }, IN], [saves + 900 + own * 100, { x: -tile.dx, y: -tile.dy, s: 0.300 }], [saves + 1010, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    // The play head, scissors, and a disk; or what a disk used to be.
    const head = b.prop('', left, b.mid.y, 4, height * 1.040);
    head.style.cssText += ';background:#ffe05c;z-index:5;border-radius:2px';
    track(head, [[500, { x: 0, o: 0 }], [501, { o: 1 }], [saves, { x: width }], [saves + 200, { o: 0 }]]);
    const cutX = left + (b.cols - cut) * b.size;
    const size = Math.min(width * 0.260, 90);
    const line = b.prop('', cutX, b.mid.y, 3, height);
    line.style.cssText += ';background:repeating-linear-gradient(#fff 0 8px, #0000 8px 15px);z-index:5';
    line.style.transformOrigin = '50% 0';
    track(line, [[trims - 300, { sy: 0, o: 1 }], [trims + 330, { sy: 1 }], [trims + 700, { o: 1 }], [trims + 850, { o: 0 }]]);
    const scissors = b.prop(svg('0 0 80 100', `<g class="one" style="transform-origin:40px 44px"><path d="M34 4 L46 48 L38 52 Z" fill="#dce4f0" ${S}/><path d="M40 46 L52 66" stroke="${L}" stroke-width="7" stroke-linecap="round"/><circle cx="58" cy="78" r="13" fill="none" stroke="${L}" stroke-width="10"/><circle cx="58" cy="78" r="13" fill="none" stroke="#f0645c" stroke-width="5"/></g><g class="two" style="transform-origin:40px 44px"><path d="M46 4 L34 48 L42 52 Z" fill="#eef4fc" ${S}/><path d="M40 46 L28 66" stroke="${L}" stroke-width="7" stroke-linecap="round"/><circle cx="22" cy="78" r="13" fill="none" stroke="${L}" stroke-width="10"/><circle cx="22" cy="78" r="13" fill="none" stroke="#f0645c" stroke-width="5"/></g><circle cx="40" cy="46" r="3.400" fill="${L}"/>`), cutX, top, size, size * 1.250);
    scissors.style.zIndex = '7';
    scissors.style.rotate = '180deg';
    track(scissors, [[trims - 520, { y: b.view.height * 0.500, o: 0 }], [trims - 519, { o: 1 }, OUT], [trims - 320, { y: size * 0.600 }], [trims + 330, { y: -height + size * 0.200 }, IN], [trims + 700, { y: -height - b.view.height * 0.400 }]]);
    for (const [name, turn] of [['.one', 16], ['.two', -16]] as const) scissors.querySelector(name)!.animate([{ transform: `rotate(${turn}deg)` }, { transform: 'rotate(0deg)' }], { delay: trims - 400, duration: 110, iterations: 8, direction: 'alternate', easing: 'ease-in-out' });
    const disk = b.prop(svg('0 0 100 100', `<path d="M8 8 H78 L92 22 V92 H8 Z" fill="#5c7cec" ${S}/><path d="M26 8 H68 V34 H26 Z" fill="#dce4f0" ${S}/><path d="M54 13 H62 V29 H54 Z" fill="${L}"/><path d="M22 50 H78 V92 H22 Z" fill="#fff" ${S}/><path d="M30 71 L42 82 L68 58" fill="none" stroke="#3cac6c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`), b.mid.x, b.mid.y, Math.min(width * 0.460, 170));
    disk.style.zIndex = '8';
    track(disk, [[saves + 780, { s: 0, o: 1 }, OUT], [saves + 960, { s: 1.150 }, SOFT], [saves + 1060, { s: 1 }], [saves + 1200, { s: 1 }, IN], [5550, { s: 0 }]]);
    b.voice('chitter', 700, 1, 0.400);
    b.voice('meow4', 1200, 1.100, 0.400);
    b.say('swish', trims - 300, trims - 80, trims + 150);
    b.say('zap', trims + 400);
    b.voice('meow5', fades + 200, 0.900, 0.250);
    b.say('tok', saves + 780);
    b.say('jingle', saves + 960);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#2c2c5c, #a45c84 70%, #e8a47c)');
    // The town by night: a window for each who listens. There are more every week.
    const base = p.floor - h * 0.190;
    const columns = phone ? 4 : 10;
    const step = w / columns;
    const [starts, ends] = [700, 7000];
    const tallOf = (one: number) => h * (0.300 + ((one * 0.618 + 0.350) % 1) * (phone ? 0.240 : 0.280));
    const windows: { x: number; y: number; size: number }[] = [];
    for (const one of range(columns, (index) => index)) {
      const tall = tallOf(one);
      const x = (one + 0.500) * step;
      const tone = ['#4c4474', '#5c4c80', '#443c68'][one % 3]!;
      p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 100 V${one % 2 ? 10 : 2} ${one % 2 ? 'L50 1 L98 10' : 'H98'} V100 Z" fill="${tone}" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, x, step * 1.010, tall, base).style.zIndex = '1';
      const size = Math.min(step * 0.560, h * 0.130);
      const rows = Math.max(1, Math.floor((tall - h * 0.050) / (size * 1.350)));
      for (const row of range(rows, (index) => index)) windows.push({ x, y: base - tall + h * 0.035 + row * size * 1.350 + size, size });
    }
    p.prop('', mid, w * 1.020, h * 0.200).style.cssText += `;background:#7c5474;border-top:3px solid ${L};box-sizing:border-box;z-index:2`;
    // The studio. It has a tin, and a table, and a blanket for the sound.
    const tall = h * (phone ? 0.360 : 0.400);
    const apart = tall * 0.560;
    const tableTop = p.floor - h * 0.120;
    const tinY = tableTop - tall * 0.360;
    const spots = windows.filter(({ x, y }) => Math.abs(x - mid) > (phone ? 0 : apart + tall * 0.300) || y < p.floor - h * 0.060 - tall * 1.050);
    const order = spots.map((spot) => ({ ...spot, far: Math.hypot(spot.x - mid, spot.y - tinY) })).sort((one, two) => one.far - two.far);
    const lines = p.scene.appendChild(document.createElement('div'));
    lines.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:3';
    const net = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    net.setAttribute('aria-hidden', 'true');
    net.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible';
    lines.append(net);
    for (const [index, { x, y, size, far }] of order.entries()) {
      const at = starts + (index / order.length) * (ends - starts - 900);
      const pane = p.prop('', x, size, size, y);
      pane.style.cssText += `;background:#2c2848;border:3px solid ${L};border-radius:4px;box-sizing:border-box;overflow:hidden;z-index:2`;
      const glow = document.createElement('div');
      glow.style.cssText = 'position:absolute;inset:0;background:#ffdc84';
      glow.innerHTML = `<div class="ear" style="position:absolute;left:4%;width:92%;top:24%;height:80%">${catHeadSvg([0, 1, 4, 3, 5, 6, 2][(index * 3) % 7]!, 'happy').replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`;
      pane.append(glow);
      const lit = at + 520;
      glow.animate([{ opacity: 0 }, { opacity: 1 }], { delay: lit, duration: 120, fill: 'both' });
      const ear = glow.querySelector('.ear')!;
      ear.animate([{ transform: 'translateY(90%)' }, { transform: 'translateY(0)' }], { delay: lit + 100, duration: 260, easing: 'ease-out', fill: 'both' });
      ear.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }], { delay: lit + 400 + (index % 3) * 90, duration: 380, iterations: 20, direction: 'alternate', easing: 'ease-in-out' });
      // The string. It is the same string; it has been let out a little each time.
      const target = { x, y: y - size * 0.060 };
      const sag = Math.min(h * 0.080, far * 0.180);
      const d = `M${mid.toFixed(1)} ${tinY.toFixed(1)} Q${((mid + target.x) / 2).toFixed(1)} ${(Math.max(tinY, target.y) - Math.abs(tinY - target.y) * 0.350 + sag).toFixed(1)} ${target.x.toFixed(1)} ${target.y.toFixed(1)}`;
      for (const [color, thick] of [[L, 3.600], ['#fff0c8', 1.800]] as const) {
        const string = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        for (const [name, value] of Object.entries({ d, fill: 'none', stroke: color, 'stroke-width': String(thick), 'stroke-linecap': 'round', pathLength: '100', 'stroke-dasharray': '100 100', 'stroke-dashoffset': '100' })) string.setAttribute(name, value);
        net.append(string);
        string.animate([{ strokeDashoffset: 100, opacity: 0 }, { strokeDashoffset: 99, opacity: 1, offset: 0.010 }, { strokeDashoffset: 0, opacity: 1 }], { delay: at, duration: 520, easing: 'ease-out', fill: 'both' });
      }
      if (index % 3 === 0) { p.say('pluck', at); p.say('pop', lit + 100); }
    }
    p.prop(svg('0 0 200 60', `<path d="M4 4 H196 V18 H4 Z" fill="#d8a46c" ${S}/><path d="M22 18 L16 58 M178 18 L184 58" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M22 18 L16 58 M178 18 L184 58" stroke="#d8a46c" stroke-width="4" stroke-linecap="round"/>`), mid, tall * 1.150, tall * 0.345, tableTop + tall * 0.320).style.zIndex = '6';
    const tin = p.prop(svg('0 0 60 90', `<path d="M27 88 V58 H33 V88 Z" fill="#8c94a8" ${S}/><path d="M14 88 H46" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M8 12 V50 C8 60 52 60 52 50 V12 Z" fill="#c4ccd8" ${S}/><path d="M8 24 V42 C8 51 52 51 52 42 V24 C52 33 8 33 8 24 Z" fill="#e8545c" ${S}/><ellipse cx="30" cy="12" rx="22" ry="7" fill="#eef2f8" ${S}/>`), mid, tall * 0.300, tall * 0.450, tableTop + tall * 0.030);
    tin.style.zIndex = '7';
    track(tin, range(30, (one): Key => [starts + one * 300, { r: one % 2 ? 1.500 : -1.500 }, SOFT]));
    const air = p.prop(svg('0 0 120 40', `<path d="M4 4 H116 V36 H4 Z" fill="#e83c44" ${S}/><circle cx="22" cy="20" r="7" fill="#fff"/><path d="M40 20 H46 M54 12 V28 M64 8 V32 M74 14 V26 M84 10 V30 M94 16 V24 M104 20 H106" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`), mid, h * 0.170, h * 0.057, p.floor - h * 0.020);
    air.style.zIndex = '8';
    track(air, [[starts - 400, { o: 0, s: 0.500 }], [starts - 399, { o: 1 }, OUT], [starts - 200, { s: 1.100 }, SOFT], [starts - 80, { s: 1 }], ...range(8, (one): Key[] => [[starts + 500 + one * 1000, { o: 1 }], [starts + 900 + one * 1000, { o: 0.550 }]]).flat()]);
    // One tells it, the other says "no!" at the right moments. That is the whole trade.
    for (const side of [-1, 1] as const) {
      const paint = side < 0 ? 3 : 0;
      const coat = catCoat(paint);
      const inner = -side as 1 | -1;
      const phones = `<path d="M11 20 C10 1 40 1 39 20" fill="none" stroke="${L}" stroke-width="4.600"/><path d="M11 20 C10 1 40 1 39 20" fill="none" stroke="#5ce0c4" stroke-width="2.200"/><path d="M8 15 H14 V26 H8 Z M36 15 H42 V26 H36 Z" fill="#5ce0c4" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`;
      const mouth = '<path d="M21 26 H29 C28.500 32 21.500 32 21 26 Z" fill="#c8444c" stroke="#242438" stroke-width="1.200" stroke-linejoin="round"/>';
      const pose = (talks: boolean, happy: boolean) => { const cat = p.prop(catSitSvg(paint, happy ? 'happy' : 'calm', 'up', { front: 'none', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${phones}${talks ? mouth : ''}${catHold(coat, '', (talks ? [[inner, [25 + inner * 19, 32]], [-inner, [25 - inner * 9, 50]]] : [[inner, [25 + inner * 9, 50]], [-inner, [25 - inner * 9, 50]]]) as never)}</svg>`), mid + side * apart, tall * 0.780, tall, p.floor - h * 0.045); cat.style.zIndex = '5'; return cat; };
      const [shut, open] = [pose(false, side > 0), pose(true, side > 0)];
      const turns: [number, number][] = side < 0 ? [[700, 2400], [3100, 4900], [5600, 7100]] : [[2500, 3000], [5000, 5500], [7200, 7700]];
      turns.push(side < 0 ? [8200, 8900] : [8500, 9400]);
      const syl = 170;
      const opens = turns.flatMap(([from, till]) => range(Math.floor((till - from) / (syl * 2)), (one): [number, number] => [from + one * syl * 2, from + one * syl * 2 + syl]));
      track(open, [[0, { o: 0 }], ...opens.flatMap(([from, till], one): Key[] => [[from, { o: 0 }], [from + 1, { o: 1, r: one % 2 ? inner * 3 : inner }], [till, { o: 1 }], [till + 1, { o: 0 }]])]);
      track(shut, [[0, { o: 1 }], ...opens.flatMap(([from, till]): Key[] => [[from, { o: 1 }], [from + 1, { o: 0 }], [till, { o: 0 }], [till + 1, { o: 1 }]])]);
      for (const [from] of turns) p.voice(side < 0 ? 'chitter' : 'meow4', from + 40, side < 0 ? 0.900 : 1.200, 0.400);
    }
    p.voice('purr', 9100);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#5ce0c4', '#8cb4fc', '#f48cd4', '#ffe05c'] },
};
export default day;
