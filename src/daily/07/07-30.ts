/** Paperback Book Day: pages riffle, and the tiles run by like a flip book till the last blank one; a cat reads on a train, a bench, a bough, and it is the seasons that turn like pages. */
import { IN, SOFT, range, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, width, height } = b.box;
    const [opens, runs, ends] = [200, 900, 4300];
    // The board is the first page. It goes over like one.
    for (const tile of b.tiles) {
      const far = tile.x - left;
      const lift = range(7, (one) => { const part = one / 6; const angle = part * Math.PI * 0.500; return { at: opens + part * 620, x: far * (Math.cos(angle) - 1), y: -Math.sin(angle) * far * 0.180, sx: Math.max(0.020, Math.cos(angle)) }; });
      track(tile.el, [...lift.map(({ at, x, y, sx }): Key => [at, { x, y, sx }]), [opens + 621, { o: 1 }], [opens + 640, { o: 0 }]]);
    }
    // On every page the same small thing, a moment later: a cat, a butterfly, a leap; and a cat that has no butterfly.
    const pages = 17;
    const cat = (frame: number) => {
      const leap = frame > 6 && frame < 13 ? Math.sin(((frame - 6) / 7) * Math.PI) : 0;
      const x = frame < 7 ? 24 + frame * 1.200 : Math.min(60, 32 + (frame - 6) * 4.500);
      const y = 112 - leap * 46;
      const crouch = frame === 5 || frame === 6 ? 0.780 : 1;
      const fly = frame < 14 ? { x: 44 + frame * 3.200, y: 62 + Math.sin(frame * 1.300) * 9 - (frame > 10 ? (frame - 10) * 9 : 0) } : null;
      const wing = frame % 2 ? 1 : 0.400;
      const leg = frame % 2 ? 4 : -4;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1 ${crouch}) rotate(${(-leap * 22).toFixed(0)})" fill="#24201c" stroke="#24201c" stroke-linecap="round" stroke-linejoin="round"><path d="M-14 -10 C-20 -14 -21 -22 -${16 + leg} -26" fill="none" stroke-width="3"/><path d="M-9 -7 L-${11 + leg} 0 M-5 -7 L-${4 - leg} 0 M7 -7 L${7 + leg} 0 M10 -7 L${13 - leg / 2} 0" stroke-width="3.400"/><path d="M-13 -9 C-13 -17 6 -17 12 -13 L12 -6 H-10 C-12 -6 -13 -7 -13 -9 Z"/><circle cx="14" cy="-16" r="6"/><path d="M9.500 -19 L9 -26 L14 -21 Z M15 -21 L19 -26 L19 -18 Z"/></g>${fly ? `<g transform="translate(${fly.x.toFixed(1)} ${fly.y.toFixed(1)}) rotate(-20)"><ellipse cx="-4" cy="-3" rx="${(5 * wing).toFixed(1)}" ry="6" fill="#e8604c"/><ellipse cx="4" cy="-3" rx="${(5 * wing).toFixed(1)}" ry="6" fill="#e8604c"/><path d="M0 -8 V5" stroke="#24201c" stroke-width="2" stroke-linecap="round"/></g>` : ''}`;
    };
    const paper = (art: string, number: number) => `<svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 H99 V149 H1 Z" fill="#fcf6e4" stroke="#a89870" stroke-width="1.600"/><path d="M1 1 H9 V149 H1 Z" fill="#e8dcbc"/>${art}${number ? `<path d="M46 140 H54" stroke="#a89870" stroke-width="1.600"/>` : ''}</svg>`;
    const each = (ends - runs) / pages;
    // What is put under goes under all that is there: so the last page lies at the bottom.
    for (const one of range(pages + 1, (index) => index)) {
      const blank = one === pages;
      const page = b.prop(paper(blank ? '' : `<path d="M14 113 H92" stroke="#a89870" stroke-width="1.600" stroke-linecap="round"/>${cat(one)}`, blank ? 0 : one + 1), b.mid.x, b.mid.y, width, height, true);
      page.style.zIndex = '2';
      page.style.transformOrigin = '0 50%';
      const shows = one === 0 ? opens : 0;
      const at = runs + (one + 1) * each;
      if (blank) track(page, [[opens, { o: 0 }], [opens + 30, { o: 1 }], [4650, { y: 0, r: 0 }, IN], [5450, { y: b.view.height, r: 8 }]]);
      else track(page, [[shows, { o: 0 }], [opens + 30, { o: 1 }], [at - 20, { sx: 1, ry: 0 }, IN], [at + 90, { sx: 0.020 }], [at + 100, { o: 0 }]]);
    }
    b.say('swish', opens + 200);
    b.say('snare', ...range(Math.floor(pages / 2), (one) => runs + (one * 2 + 1) * each));
    b.say('tok', ends + 80);
    b.voice('trill2', runs + each * 12, 1.200, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const turnsAt = [2400, 4800, 7200];
    const S = 'stroke="#3c2c20" stroke-width="3" stroke-linejoin="round"';
    const bottom = p.floor - h * 0.160;
    // Four places. The cat has noticed none of them.
    const scenes = [
      { from: 0, sky: 'linear-gradient(#5c4438, #8c6450)' },
      { from: turnsAt[0]!, sky: 'linear-gradient(#a4dcf4, #f0f8dc)' },
      { from: turnsAt[1]!, sky: 'linear-gradient(#58c0f0, #fcf4c4)' },
      { from: turnsAt[2]!, sky: 'linear-gradient(#f4c88c, #fce8c8)' },
    ];
    const layers = scenes.map(({ sky }, index) => {
      const layer = p.prop('', mid, w, h * 1.140, p.floor + h * 0.020);
      layer.style.cssText += `;background:${sky};overflow:hidden;z-index:${10 - index};transform-origin:0 50%;box-shadow:inset -8px 0 16px -8px #0004`;
      const at = turnsAt[index];
      if (at !== undefined) track(layer, [[at, { sx: 1 }, IN], [at + 420, { sx: 0.010 }], [at + 430, { o: 0 }]]);
      return layer;
    });
    const put = (index: number, art: string, x: number, wide: number, tall: number, foot: number) => { const box = document.createElement('div'); box.style.cssText = `position:absolute;left:${(x - wide / 2).toFixed(1)}px;top:${(h * 1.140 - (p.floor + h * 0.020 - foot) - tall).toFixed(1)}px;width:${wide.toFixed(1)}px;height:${tall.toFixed(1)}px`; box.innerHTML = art.replace('<svg ', '<svg style="display:block;width:100%;height:100%" '); layers[index]!.append(box); return box; };
    // A train, and at the window winter, going the other way.
    const pane = put(0, `<svg viewBox="0 0 200 110" preserveAspectRatio="none"><rect x="2" y="2" width="196" height="106" rx="14" fill="#c4dcec" ${S}/></svg>`, mid, Math.min(w * 0.940, h * 1.250), h * 0.440, p.floor - h * 0.340);
    const view = document.createElement('div');
    view.style.cssText = 'position:absolute;inset:4% 2%;overflow:hidden;border-radius:14px;background:linear-gradient(#b0c8dc,#e4ecf4)';
    view.innerHTML = `<svg class="far" viewBox="0 0 800 100" preserveAspectRatio="none" style="position:absolute;left:0;bottom:0;width:300%;height:100%"><path d="M0 100 V60 C60 40 120 64 200 52 C280 40 340 66 400 60 C460 40 520 64 600 52 C680 40 740 66 800 60 V100 Z" fill="#fff"/>${range(12, (one) => `<path d="M${20 + one * 66} ${70 + (one % 3) * 4} l10 -${28 + (one % 3) * 8} l10 ${28 + (one % 3) * 8} Z" fill="#4c7468"/><path d="M${25 + one * 66} ${56 + (one % 3) * 0} l5 -${14 + (one % 3) * 8} l5 ${14 + (one % 3) * 8} Z" fill="#fff"/>`).join('')}</svg>`;
    pane.append(view);
    view.querySelector('.far')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-60%)' }], { duration: 4200 });
    for (const one of range(16, (index) => index)) { const flake = document.createElement('div'); flake.style.cssText = `position:absolute;width:5px;height:5px;border-radius:50%;background:#fff;left:${((one * 0.755) % 1) * 120}%;top:${((one * 0.570) % 1) * 90}%`; view.append(flake); flake.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${-h * 0.500}px, ${h * 0.080}px)` }], { duration: 900 + (one % 4) * 180, iterations: Infinity }); }
    put(0, `<svg viewBox="0 0 200 100" preserveAspectRatio="none"><path d="M10 0 H190 C196 0 198 6 198 14 V100 H2 V14 C2 6 4 0 10 0 Z" fill="#3c7c74" ${S}/><path d="M50 4 V96 M100 4 V96 M150 4 V96" stroke="#2c5c54" stroke-width="2.600"/><path d="M0 64 H200 V100 H0 Z" fill="#4c948c" ${S}/></svg>`, mid, h * 0.700, h * 0.360, p.floor - h * 0.020);
    // Spring, a bench; under a tree that is all petals.
    const hill = (index: number, color: string, tall: number) => put(index, `<svg viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M0 60 V24 C80 -4 170 4 240 18 C300 28 350 8 400 14 V60 Z" fill="${color}"/></svg>`, mid, w * 1.040, h * tall, p.floor + h * 0.020);
    hill(1, '#94d078', 0.340);
    put(1, `<svg viewBox="0 0 120 140"><path d="M54 138 C58 110 54 90 40 70 M56 100 C66 84 76 80 84 66" fill="none" stroke="#6c4830" stroke-width="9" stroke-linecap="round"/><path d="M10 66 C-6 48 10 28 28 32 C32 6 66 2 76 20 C98 10 118 30 108 50 C122 66 104 86 88 76 C76 92 26 90 10 66 Z" fill="#ffc4d8" stroke="#a85c78" stroke-width="3"/><path d="M34 46 q5 -5 10 0 M64 34 q5 -5 10 0 M56 62 q5 -5 10 0 M84 56 q5 -5 10 0" fill="none" stroke="#ff8cb0" stroke-width="3.400" stroke-linecap="round"/></svg>`, mid - (phone ? w * 0.300 : h * 0.480), h * 0.560, h * 0.650, p.floor - h * 0.130);
    put(1, `<svg viewBox="0 0 160 70"><path d="M22 30 V66 M138 30 V66" stroke="#34383c" stroke-width="7" stroke-linecap="round"/><path d="M6 2 H154 V11 H6 Z M6 16 H154 V25 H6 Z M2 36 H158 V46 H2 Z" fill="#b87848" ${S}/></svg>`, mid, h * 0.600, h * 0.262, p.floor - h * 0.050);
    // Summer: a towel would have done, but there is a bough.
    hill(2, '#68b84c', 0.200);
    put(2, '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#ffe05c"/></svg>', mid + (phone ? w * 0.300 : h * 0.550), h * 0.190, h * 0.190, p.floor - h * 0.630);
    const start = Math.max(-h * 0.020, mid - h * 0.820);
    const tree = (index: number, leaf: string, dark: string) => { put(index, `<svg viewBox="0 0 300 160" preserveAspectRatio="none" overflow="visible"><path d="M4 -20 H36 C38 50 60 66 100 68 C160 72 220 70 298 82 C220 82 160 88 100 90 C70 92 48 100 44 160 H0 C4 100 4 40 4 -20 Z" fill="#8c6440" ${S}/></svg>`, (start + mid + h * 0.360) / 2, mid + h * 0.360 - start, h * 0.640, p.floor + h * 0.020); for (const [x, y, size] of [[-0.720, 0.640, 0.540], [-0.420, 0.560, 0.520], [-0.100, 0.660, 0.420], [0.240, 0.690, 0.360]] as const) put(index, `<svg viewBox="0 0 120 80"><path d="M12 62 C-4 46 10 28 26 32 C30 8 62 4 72 20 C90 10 112 24 104 42 C118 56 104 74 88 68 C74 82 30 82 12 62 Z" fill="${leaf}" stroke="${dark}" stroke-width="3"/></svg>`, mid + h * x, h * size, h * size * 0.667, p.floor - h * y + h * size * 0.050); };
    tree(2, '#4ca444', '#1c5420');
    hill(3, '#d8a04c', 0.200);
    tree(3, '#e88430', '#8c3c0c');
    // What falls: petals in the one, leaves in the other.
    for (const [index, color] of [[1, '#ff9cbc'], [3, '#d8602c']] as const) for (const one of range(12, (each) => each)) { const bit = put(index, `<svg viewBox="0 0 30 20"><path d="M2 10 C8 0 22 0 28 10 C22 20 8 20 2 10 Z" fill="${color}"/></svg>`, ((one * 0.755 + 0.100) % 1) * w, h * 0.034, h * 0.024, p.floor - h * 0.900); bit.animate([{ transform: 'translate(0,0) rotate(0deg)' }, { transform: `translate(${h * 0.120}px, ${h * 0.450}px) rotate(200deg)`, offset: 0.500 }, { transform: `translate(${-h * 0.050}px, ${h * 0.920}px) rotate(420deg)` }], { duration: 2600 + (one % 4) * 300, delay: -one * 420, iterations: Infinity }); }
    // The one thing that stays where it is.
    const tall = h * (phone ? 0.420 : 0.460);
    const coat = catCoat(MOWZER);
    const cover = '<path d="M25 40 C20 36 10 36 4 39 V59 C10 56 20 56 25 60 C30 56 40 56 46 59 V39 C40 36 30 36 25 40 Z" fill="#d8443c" stroke="#4c1010" stroke-width="2" stroke-linejoin="round"/><path d="M25 40 V60" stroke="#4c1010" stroke-width="2"/><path d="M9 44 H20 M9 49 H17 M30 44 H41 M33 49 H41" stroke="#ffd8a0" stroke-width="2.200" stroke-linecap="round"/>';
    const reader = (mood: 'calm' | 'happy' | 'scared', extra: string) => catSitSvg(MOWZER, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${extra}${catHold(coat, cover, [[-1, [5, 50]], [1, [45, 50]]])}</svg>`);
    const scarf = '<path d="M13 31 C20 37 30 37 37 31 L38 36 C30 42 20 42 12 36 Z" fill="#4c7cc8" stroke="#142c54" stroke-width="1.600"/><path d="M14 9 C15 -2 35 -2 36 9 L37 13 H13 Z" fill="#4c7cc8" stroke="#142c54" stroke-width="1.700" stroke-linejoin="round"/><circle cx="25" cy="-1" r="3.600" fill="#fff" stroke="#142c54" stroke-width="1.500"/>';
    const shades = '<path d="M13 17 H37" stroke="#17120f" stroke-width="2"/><path d="M14 17 H24 C24 25 15 25 14 17 Z M26 17 H36 C35 25 26 25 26 17 Z" fill="#17120f"/>';
    const poses = [['calm', scarf], ['calm', ''], ['scared', shades], ['happy', '']] as const;
    for (const [index, [mood, extra]] of poses.entries()) {
      const [from, to] = [index ? turnsAt[index - 1]! + 200 : 0, index < 3 ? turnsAt[index]! + 200 : 99999];
      const seat = [p.floor - h * 0.130, p.floor - h * 0.160, p.floor - h * 0.286, p.floor - h * 0.286][index]!;
      const cat = p.prop(reader(mood, extra), mid, tall * 0.780, tall, bottom);
      cat.style.zIndex = '12';
      const y = seat - bottom;
      track(cat, [[from, { o: from ? 0 : 1, y, r: 0 }], [from + 1, { o: 1 }, SOFT], ...range(5, (one): Key => [from + 350 + one * 380, { r: index === 0 ? (one % 2 ? 1.500 : -1.500) : one % 2 ? 0.800 : -0.800, y: y + (index === 0 && one % 2 ? -h * 0.008 : 0) }, SOFT]), ...(to < 10000 ? [[to, { o: 1, y }] as Key, [to + 1, { o: 0 }] as Key] : [[9300, { r: 0 }, SOFT] as Key, [9600, { r: 5 }] as Key])]);
      // A page in the book, a page of the year.
      const at = turnsAt[index];
      if (at !== undefined) { const leaf = p.prop('<svg viewBox="0 0 22 24" preserveAspectRatio="none" aria-hidden="true"><path d="M1 3 C8 0 16 0 21 3 V22 C16 19 8 19 1 22 Z" fill="#fffaec" stroke="#4c1010" stroke-width="1.400"/></svg>', mid + tall * 0.150, tall * 0.300, tall * 0.300, seat - tall * 0.070); leaf.style.zIndex = '13'; leaf.style.transformOrigin = '0 50%'; track(leaf, [[at - 200, { o: 0, sx: 1 }], [at - 199, { o: 1 }, SOFT], [at + 200, { sx: -1, o: 1 }], [at + 230, { o: 0 }]]); }
    }
    p.say('swish', ...turnsAt);
    p.say('rattle', 200, 1200);
    p.say('cheep', 2900, 3600);
    p.say('fiddle', 5400);
    p.say('gust', 7600);
    p.voice('purr', 8600);
  }],
  show: { shapes: ['paper', 'leaf', 'petal'], colors: ['#d8443c', '#fcf6e4', '#ffc4d8', '#e88430'] },
};
export default day;
