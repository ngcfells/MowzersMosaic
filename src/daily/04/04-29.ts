/** Zipper Day: a zipper runs down the board and opens it, and the two halves hang loose and drop; a cat zips up the night like a tent and lets a line of morning in at the bottom. */
import { IN, OUT, SOFT, curledCat, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const PULL = '<path d="M8 2 H32 L36 26 L28 34 H12 L4 26 Z" fill="#d8dee6" stroke="#3a4454" stroke-width="2.600" stroke-linejoin="round"/><path d="M14 10 H26 V24 H14 Z" fill="#8a94a4" stroke="#3a4454" stroke-width="1.800"/><path d="M20 24 V38" stroke="#3a4454" stroke-width="4"/><path d="M13 38 H27 V66 C27 72 13 72 13 66 Z" fill="#e0a83c" stroke="#6a4810" stroke-width="2.400"/><circle cx="20" cy="62" r="3.400" fill="#6a4810"/>';

const day: DayScene = {
  reload: [5500, (b) => {
    const { top, width, height } = b.box;
    const teeth = Math.round(height / 9);
    const strip = (side: number) => `<svg viewBox="0 0 20 ${teeth * 8}" preserveAspectRatio="none" aria-hidden="true"><path d="M${side < 0 ? 0 : 10} 0 h10 V${teeth * 8} h-10 Z" fill="#3a4454"/>${range(teeth, (one) => `<path d="M${side < 0 ? 8 : 5} ${one * 8 + (side < 0 ? 0 : 4)} h7 v4 h-7 Z" fill="#dfe6ee"/>`).join('')}</svg>`;
    const [start, end] = [1100, 3000];
    const slide = (y: number) => start + ((y - top) / height) * (end - start);
    const flap = Math.min(width * 0.34, b.view.width * 0.3);
    // The farther up, the wider it gapes by the time the slide is at the foot.
    const gape = (y: number) => flap * (1 - ((y - top) / height) * 0.86);
    for (const side of [-1, 1]) {
      const pieces = 10;
      for (const index of range(pieces, (one) => one)) {
        const tall = height / pieces;
        const y = top + (index + 0.5) * tall;
        const piece = b.prop(strip(side), b.mid.x + side * 4, y, 16, tall + 1);
        piece.style.zIndex = '4';
        const at = slide(y);
        track(piece, [[350 + index * 30, { o: 0 }], [600 + index * 30, { o: 1 }], [at, { x: 0 }, OUT], [end + 150, { x: side * gape(y), r: side * -12 }, SOFT], [3700, { r: side * -15 }], [3800, {}, IN], [4650, { x: side * (gape(y) + width * 0.24), y: b.view.height, r: side * 30 }]]);
      }
    }
    for (const tile of b.tiles) {
      const side = tile.dx < 0 || (tile.dx === 0 && tile.row % 2) ? -1 : 1;
      const near = 1 - Math.abs(tile.dx) / (width / 2);
      const at = Math.min(end, slide(tile.y));
      const away = side * gape(tile.y) * (0.35 + near * 0.65);
      const lag = (1 - near) * 200 + (1 - (tile.y - top) / height) * 120;
      // Cloth, so it folds where it hangs, swings once, and slides down off its own weight.
      track(tile.el, [[at, { x: 0 }, OUT], [end + 150, { x: away, sx: 1 - near * 0.42, r: side * near * -9, y: near * b.size * 0.3 }, SOFT], [3450, { x: away * 1.080, r: side * near * -12 }, SOFT], [3700 + lag, { x: away }, IN], [4600 + lag, { x: away + side * width * 0.2, y: b.view.height - tile.y + b.size * 2 + height * 0.3, r: side * 24 }]]);
    }
    const big = Math.min(width * 0.13, 46);
    const slider = b.prop(svg('0 0 40 72', PULL), b.mid.x, top, big, big * 1.800);
    slider.style.zIndex = '4';
    track(slider, [[600, { y: -b.view.height * 0.3, o: 0 }], [610, { o: 1 }, OUT], [950, { y: big * 0.5 }], [start, { r: 0 }, 'linear'], ...range(8, (one): Key => [start + ((one + 1) / 8) * (end - start), { y: big * 0.5 + ((one + 1) / 8) * (height - big), r: one % 2 ? 9 : -9 }, 'linear']), [end + 120, { r: 0 }, OUT], [3250, { y: height - big * 1.100, r: 22 }, SOFT], [3500, { y: height - big * 0.6, r: 0 }, IN], [4200, { y: b.view.height }]]);
    b.say('rattle', start, start + 650, start + 1250);
    b.say('clank', end);
    b.say('swish', 3850);
    b.say('stomp', 4700);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#f0a070, #f8d090 60%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // Outside: the last of the evening, hills, a sun that goes. Later the same hills in the morning.
    const outside = p.sky('transparent');
    // A layer of its own: what is in it stays behind the night.
    outside.style.isolation = 'isolate';
    const put = (html: string, x: number, wide: number, tall: number, foot: number) => { const one = p.prop(html, x, wide, tall, foot); outside.append(one); return one; };
    const sun = put('<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="38" fill="#fff0b0" opacity="0.400"/><circle cx="40" cy="40" r="25" fill="#ffe27a"/></svg>', mid, h * 0.3, h * 0.3, p.floor - h * 0.3);
    track(sun, [[0, { y: 0 }, SOFT], [4600, { y: h * 0.3 }]]);
    put('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V50 C60 20 120 56 190 36 C260 18 330 50 400 30 V100 Z" fill="#a86a5c"/><path d="M0 100 V74 C80 56 160 82 240 66 C310 54 360 74 400 64 V100 Z" fill="#7a4a54"/></svg>', mid, w, h * 0.42, p.floor);
    const morning = p.sky('linear-gradient(#8ad0f0, #fff0b8 70%, #ffd87a)');
    track(morning, [[5400, { o: 0 }], [6600, { o: 1 }]]);
    // The night: two sheets of it, dark blue with stars sewn on, and the teeth down the middle.
    const shutFrom = 1500;
    const shutTo = 4900;
    const spread = phone ? 0.36 : 0.26;
    const low = 0.9;
    const steps = 14;
    const halfWide = w * 0.5 + 2;
    const tall = p.floor;
    const paper = (side: number) => `<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V200 H0 Z" fill="#1c2658"/><path d="M${side < 0 ? 100 : 0} 0 V200" stroke="#0e1434" stroke-width="3"/><path d="M${side < 0 ? 70 : 30} 0 C${side < 0 ? 76 : 24} 60 ${side < 0 ? 62 : 38} 130 ${side < 0 ? 72 : 28} 200 M${side < 0 ? 34 : 66} 0 C${side < 0 ? 28 : 72} 70 ${side < 0 ? 42 : 58} 130 ${side < 0 ? 32 : 68} 200" fill="none" stroke="#141c46" stroke-width="2.400"/></svg>`;
    const NOTCH = 26;
    for (const side of [-1, 1]) {
      const sheet = p.prop('', side < 0 ? halfWide / 2 : w - halfWide / 2, halfWide, tall, p.floor);
      sheet.style.background = '#1c2658';
      sheet.innerHTML = paper(side);
      for (const index of range(16, (one) => one)) {
        const star = document.createElement('div');
        const big = 8 + (index % 3) * 4;
        star.style.cssText = `position:absolute;left:${((index * 0.618) % 1) * 84 + 5}%;top:${((index * 0.377) % 1) * 80 + 6}%;width:${big}px;height:${big}px`;
        star.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="M10 0 L12.600 7 L20 7.600 L14.200 12.200 L16.200 19.600 L10 15.400 L3.800 19.600 L5.800 12.200 L0 7.600 L7.400 7 Z" fill="#ffe9a0"/></svg>';
        sheet.append(star);
      }
      // Its inner edge, from the top: shut down to the slide, and open below that.
      const edge = (part: number, foot: number): string => {
        const at = (y: number) => { const open = Math.max(0, Math.min(1, (y - part) / Math.max(0.02, 1 - part))); return 100 - open * foot * 100; };
        const points = range(NOTCH + 1, (one) => { const y = one / NOTCH; const x = at(y); return `${(side < 0 ? x : 100 - x).toFixed(1)}% ${(y * 100).toFixed(1)}%`; });
        return `polygon(${side < 0 ? '0% 0%' : '100% 0%'}, ${points.join(', ')}, ${side < 0 ? '0% 100%' : '100% 100%'})`;
      };
      const open = spread * 2;
      sheet.animate([
        ...range(steps + 1, (one): Keyframe => ({ clipPath: edge(0.12 + (one / steps) * (low - 0.12), open * (1 - (one / steps) * 0.62)), offset: (one / steps) * 0.55 })),
        { clipPath: edge(low, open * 0.38), offset: 0.75 }, { clipPath: edge(low, open * 0.5), offset: 1 },
      ], { delay: shutFrom, duration: (shutTo - shutFrom) / 0.55, fill: 'both' });
    }
    const zip = p.prop(`<svg viewBox="0 0 20 600" preserveAspectRatio="none" aria-hidden="true"><path d="M4 0 H16 V600 H4 Z" fill="#3a4454"/>${range(60, (one) => `<path d="M5 ${one * 10} h6 v4 h-6 Z M9 ${one * 10 + 5} h6 v4 h-6 Z" fill="#dfe6ee"/>`).join('')}</svg>`, mid, 14, tall, p.floor);
    zip.animate([{ clipPath: 'inset(0 0 88% 0)' }, { clipPath: `inset(0 0 ${((1 - low) * 100).toFixed(0)}% 0)` }], { delay: shutFrom, duration: shutTo - shutFrom, fill: 'both' });
    // The cat hangs on the slide, and that is how it comes down.
    const size = Math.min(h * 0.3, w * 0.34);
    const pullTall = size * 0.42;
    const y0 = tall * 0.12;
    const y1 = tall * low;
    const fall = (part: number) => y0 + part * (y1 - y0);
    const slider = p.prop(svg('0 0 40 72', PULL), mid, pullTall * 0.56, pullTall, pullTall * 0.62);
    slider.style.transformOrigin = '50% 20%';
    const down: Key[] = range(steps, (one): Key => { const part = (one + 1) / steps; return [shutFrom + part * (shutTo - shutFrom), { y: fall(part), r: one % 2 ? 7 : -7 }, 'linear']; });
    track(slider, [[0, { y: y0 }], [shutFrom, { r: 0 }, 'linear'], ...down, [shutTo + 150, { r: 0 }]]);
    const hanging = p.prop(catSitSvg(0, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, '<path d="M14 38 C5 26 6 6 22 -3 M36 38 C45 26 44 6 28 -3" fill="none" stroke="#8a4410" stroke-width="8" stroke-linecap="round"/><path d="M14 38 C5 26 6 6 22 -3 M36 38 C45 26 44 6 28 -3" fill="none" stroke="#f08a3c" stroke-width="5" stroke-linecap="round"/></svg>'), mid, size * 0.78, size, pullTall * 0.5 + size);
    hanging.style.transformOrigin = '50% 0';
    const drop = p.floor - h * 0.02 - (pullTall * 0.5 + size);
    track(hanging, [[300, { y: -size * 1.500 }, OUT], [900, { y: y0 }, SOFT], [shutFrom, { r: 0 }, 'linear'], ...down.map(([at, pose, easing]): Key => [at, { ...pose, y: Math.min(pose.y!, drop) }, easing]), [shutTo + 250, { r: 0, o: 1 }], [shutTo + 300, { o: 0 }]]);
    // It is dark now, and quiet; three in a heap; and there it is, at the bottom, yellow.
    const bedX = mid - (phone ? w * 0.27 : h * 0.44);
    for (const [index, paint] of [1, 3].entries()) {
      const wide = size * (0.9 - index * 0.14);
      const one = p.prop(curledCat(paint), index ? mid + (phone ? w * 0.3 : h * 0.46) : bedX, wide, wide * 0.5, p.floor - h * 0.025);
      track(one, range(8, (step): Key => [step * 1300 + index * 300, { sy: step % 2 ? 1.060 : 1 }, SOFT]));
    }
    const walks = p.prop(`<div style="transform:scaleX(-1);width:100%;height:100%">${sideSvg(0)}</div>`, mid, size * 0.95, size * 0.57, p.floor - h * 0.02);
    const bed = bedX + size * (phone ? 0.42 : 0.7) - mid;
    track(walks, [[shutTo + 250, { o: 0 }], [shutTo + 300, { o: 1 }], ...range(5, (one): Key => [shutTo + 300 + (one + 1) * 150, { x: (bed * (one + 1)) / 5, y: one % 2 ? 0 : -h * 0.01 }]), [6250, {}], [6260, { o: 0 }]]);
    const sleeps = p.prop(curledCat(0), mid + bed, size * 0.92, size * 0.46, p.floor - h * 0.015);
    track(sleeps, [[6250, { o: 0, sy: 0.8 }], [6260, { o: 1 }, SOFT], [6500, { sy: 1 }], [7300, { sy: 1.060 }, SOFT], [8100, { sy: 1 }, SOFT], [8900, { sy: 1.060 }, SOFT], [9700, { sy: 1 }]]);
    const beam = p.prop('<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M92 0 H108 L190 60 H10 Z" fill="#fff0a8" opacity="0.450"/></svg>', mid, w * (phone ? 0.8 : 0.5), h * 0.12);
    beam.style.transformOrigin = '50% 0';
    track(beam, [[6100, { o: 0, sx: 0.3 }, SOFT], [8800, { o: 1, sx: 1 }]]);
    p.say('rattle', shutFrom, 2300, 3100, 3900, 4500);
    p.say('clank', shutTo);
    p.voice('purr', 6500);
    p.say('cheep', 7600, 8700);
  }],
  show: { shapes: ['star', 'spark', 'paw'], colors: ['#ffe9a0', '#ffd87a', '#8ad0f0', '#dfe6ee'] },
};
export default day;
