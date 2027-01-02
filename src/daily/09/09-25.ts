/** Comic Book Day: the board is panels, a fist comes through one, and the tiles leave with a word in a star; a cat walks from panel to panel, pushes the frame up for a friend, and falls out of the last. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#1c1c28';
const S = `stroke="${L}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const burst = (points: number, inner: number, fill: string) => `<path d="${range(points * 2, (one) => { const a = (one / (points * 2)) * Math.PI * 2 - Math.PI / 2; const r = one % 2 ? inner : 48 - (one % 4 ? 6 : 0); return `${one ? 'L' : 'M'}${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; }).join(' ')} Z" fill="${fill}" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;
const word = (text: string, size: number, fill: string, turn = -8) => `<text x="50" y="${50 + size * 0.350}" text-anchor="middle" font-family="Impact, 'Arial Black', sans-serif" font-weight="900" font-style="italic" font-size="${size}" fill="${fill}" stroke="${L}" stroke-width="3.400" paint-order="stroke" stroke-linejoin="round" transform="rotate(${turn} 50 50)">${text}</text>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [inks, hits, ends] = [80, 1700, 4300];
    // Five panels: one over the whole width, two halves, two more; every page is like that.
    const cut = [Math.round(b.rows * 0.300), Math.round(b.rows * 0.660)];
    const half = Math.round(b.cols * 0.520);
    const other = Math.round(b.cols * 0.420);
    const panel = (row: number, col: number) => (row < cut[0]! ? 0 : row < cut[1]! ? (col < half ? 1 : 2) : col < other ? 3 : 4);
    const tones = ['#5cc4f0', '#ffd84c', '#f0746c', '#8cd47c', '#c494ec'];
    const second = ['#2c94cc', '#f0a83c', '#cc4450', '#54ac54', '#945cc4'];
    const back = b.prop('', b.mid.x, b.mid.y, width, height, true);
    back.style.cssText += ';background:#fff;z-index:1';
    track(back, [[inks, { o: 0 }], [inks + 500, { o: 1 }], [ends + 500, { o: 1 }], [5400, { o: 0 }]]);
    const spot = { x: b.box.left + (half * b.size) / 2, y: b.box.top + ((cut[0]! + cut[1]!) / 2) * b.size };
    const order = [0, 2, 4, 3];
    for (const tile of b.tiles) {
      const mine = panel(tile.row, tile.col);
      const own = b.random();
      const at = inks + mine * 180 + own * 160;
      const edge = (row: number, col: number) => row < 0 || col < 0 || row >= b.rows || col >= b.cols || panel(row, col) !== mine;
      const line = `${Math.max(2, b.size * 0.120).toFixed(1)}px solid ${L}`;
      const sides = `${edge(tile.row - 1, tile.col) ? `border-top:${line};` : ''}${edge(tile.row + 1, tile.col) ? `border-bottom:${line};` : ''}${edge(tile.row, tile.col - 1) ? `border-left:${line};` : ''}${edge(tile.row, tile.col + 1) ? `border-right:${line};` : ''}`;
      const inkd = cover(tile, `inset:-1px;box-sizing:border-box;background:radial-gradient(circle, ${second[mine]!} ${26 + ((tile.row * 3) % 9) * 2}%, ${tones[mine]!} ${30 + ((tile.row * 3) % 9) * 2}%);background-size:${(b.size / 2).toFixed(1)}px ${(b.size / 2).toFixed(1)}px;${sides}`);
      track(inkd, [[at, { o: 0 }], [at + 120, { o: 1 }]]);
      // Panel two is the one that gets it. The rest leave of their own accord, once a word has been said.
      const [dx, dy] = [tile.x - spot.x, tile.y - spot.y];
      const go = mine === 1 ? hits + Math.hypot(dx, dy) * 0.500 : hits + 500 + order.indexOf(mine) * 560 + own * 60;
      const a = mine === 1 ? Math.atan2(dy, dx) : Math.atan2(tile.dy, tile.dx || 1) + (own - 0.500) * 0.800;
      const far = Math.hypot(b.view.width, b.view.height) * 0.700;
      if (mine !== 1) track(tile.el, [[hits, { x: 0, y: 0, s: 1, r: 0 }], [hits + 60, { x: 4, y: -3 }], [hits + 130, { x: -4, y: 3 }], [hits + 200, { x: 0, y: 0 }], [go, { s: 1 }, SOFT], [go + 110, { s: 0.850 }, IN], [go + 520, { x: Math.cos(a) * far, y: Math.sin(a) * far, s: 1.600, r: own * 500 - 250 }]]);
      else track(tile.el, [[go, { x: 0, y: 0, s: 1, r: 0 }, OUT], [go + 520, { x: Math.cos(a) * far, y: Math.sin(a) * far, s: 1.900, r: own * 600 - 300 }]]);
      tile.el.style.zIndex = mine === 1 ? '5' : '3';
    }
    // A glove, from behind the page, and it has been waiting since the title.
    const size = Math.min(width * 0.620, half * b.size * 1.150);
    const fist = b.prop(svg('0 0 100 100', `<path d="M14 44 C8 28 22 18 32 24 C38 12 54 12 58 22 C68 14 82 20 82 32 C94 34 96 50 90 60 C92 78 78 90 54 90 C28 90 12 76 14 44 Z" fill="#e8343c" ${S}/><path d="M32 24 C36 32 36 40 34 48 M58 22 C60 32 60 40 58 50 M82 32 C82 40 82 46 80 52" fill="none" ${S}/><path d="M14 48 C28 60 50 58 62 54 C72 52 74 64 64 68 C48 74 34 74 26 70" fill="#e8343c" ${S}/><path d="M22 34 C24 30 27 29 30 30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`), spot.x, spot.y, size);
    fist.style.zIndex = '6';
    track(fist, [[hits - 60, { s: 0.100, o: 0 }], [hits - 59, { o: 1 }, OUT], [hits + 160, { s: 1.250, r: -6 }, SOFT], [hits + 340, { s: 1, r: 0 }], [ends, { s: 1 }, IN], [ends + 350, { s: 0.050 }], [ends + 360, { o: 0 }]]);
    const says = [['POW!', '#ffe03c', spot.x + width * 0.260, spot.y - height * 0.120, hits + 60], ['ZAP!', '#5ce0f0', b.mid.x, b.box.top + height * 0.240, hits + 560], ['BAM!', '#ff9c3c', b.mid.x + width * 0.250, b.mid.y + height * 0.030, hits + 1120], ['BOOM!', '#c494ec', b.mid.x + width * 0.200, b.mid.y + height * 0.330, hits + 1680], ['MEOW!', '#8ce46c', b.mid.x - width * 0.200, b.mid.y + height * 0.330, hits + 2240]] as const;
    for (const [text, fill, x, y, at] of says) {
      const wide = Math.min(width * 0.560, b.view.width * 0.480);
      const star = b.prop(svg('0 0 100 100', `${burst(12, 33, fill)}${word(text, text.length > 4 ? 21 : 25, '#fff')}`).replace('<svg ', '<svg overflow="visible" '), x, y, wide);
      star.style.zIndex = '8';
      track(star, [[at, { s: 0.200, r: -20, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 140, { s: 1.150, r: 4 }, SOFT], [at + 260, { s: 1, r: 0 }], [at + 900, { s: 1.050 }, IN], [at + 1080, { s: 0 }]]);
    }
    b.say('swish', inks, inks + 300, inks + 600);
    b.say('stomp', hits);
    b.say('zap', hits + 560);
    b.say('stomp', hits + 1120);
    b.say('boom', hits + 1680);
    b.voice('meow2', hits + 2240);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle, #f8d44c 32%, #ffe47c 34%) 0 0/22px 22px');
    // A page of four. On a phone they lie two and two; the cat does not mind, it can read.
    const cols = phone ? 2 : 4;
    const rows = 4 / cols;
    const gap = h * 0.030;
    const areaW = Math.min(w * 0.940, h * 2);
    const areaH = h * (phone ? 0.780 : 0.660);
    const pw = (areaW - gap * (cols - 1)) / cols;
    const ph = (areaH - gap * (rows - 1)) / rows;
    const foot = p.floor - h * (phone ? 0.060 : 0.100);
    const skies = ['#8cd4f4', '#f4a4b4', '#a4e0a4', '#c4b0f0'];
    const spots = range(4, (one) => ({ x: mid - areaW / 2 + (one % cols) * (pw + gap) + pw / 2, foot: foot - (rows - 1 - Math.floor(one / cols)) * (ph + gap) }));
    const scenery = [
      `<path d="M0 74 H100 V100 H0 Z" fill="#6cb45c" ${S}/><path d="M66 74 V40 L80 26 L94 40 V74 Z" fill="#fff" ${S}/><path d="M76 74 V56 H86 V74 Z" fill="#c85c44" ${S}/>`,
      `<path d="M0 100 V52 H16 V30 H32 V46 H48 V20 H66 V54 H82 V34 H100 V100 Z" fill="#d85c7c" ${S}/><path d="M-2 76 H102 V102 H-2 Z" fill="#7c4c6c" ${S}/><path d="M54 28 h5 M54 38 h5 M22 40 h4 M88 44 h4" stroke="#ffe47c" stroke-width="5"/>`,
      `<path d="M0 76 H100 V100 H0 Z" fill="#4c9c5c" ${S}/><path d="M18 76 V50 M80 76 V44" ${S}/><circle cx="18" cy="40" r="15" fill="#3c8c4c" ${S}/><circle cx="80" cy="34" r="17" fill="#3c8c4c" ${S}/>`,
      `<circle cx="74" cy="30" r="14" fill="#fff4b4" ${S}/><path d="M0 76 H100 V100 H0 Z" fill="#6c5c9c" ${S}/>`,
    ];
    const frames: HTMLElement[] = [];
    for (const [one, { x, foot: base }] of spots.entries()) {
      const panel = p.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${scenery[one]!}</svg>`, x, pw, ph, base);
      panel.style.cssText += `;background:${skies[one]!};border:4px solid ${L};box-sizing:border-box;overflow:hidden;z-index:2;box-shadow:0 0 0 5px #fff`;
      frames.push(panel);
      if (one === 0 || one === 2) { const box = p.prop(`<svg viewBox="0 0 80 16" aria-hidden="true"><path d="M1 1 H79 V15 H1 Z" fill="#fff8d4" stroke="${L}" stroke-width="2"/><path d="M7 8 h20 M32 8 h12 M49 8 h23" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/></svg>`, x - pw * 0.160, pw * 0.540, pw * 0.108, base - ph + pw * 0.170); box.style.zIndex = '3'; }
    }
    // The hero walks. The gutters between the pictures are nothing to it.
    const size = Math.min(ph * (phone ? 0.620 : 0.480), pw * 0.620);
    const cw = size;
    const ch = cw * 0.600;
    const ground = (one: number) => spots[one]!.foot - ph * 0.140;
    const cat = p.prop(sideSvg(MOWZER), spots[0]!.x, cw, ch, ground(0));
    cat.style.zIndex = '6';
    const cape = document.createElement('div');
    cape.style.cssText = 'position:absolute;left:14%;top:-6%;width:52%;height:62%';
    cape.innerHTML = `<svg viewBox="0 0 60 40" aria-hidden="true" style="display:block;width:100%;height:100%;overflow:visible"><path d="M58 12 C40 4 20 2 2 10 L8 20 L0 32 C22 36 44 32 58 24 Z" fill="#e8343c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/></svg>`;
    cape.style.transformOrigin = '100% 40%';
    cat.append(cape);
    cape.animate([{ transform: 'rotate(-6deg) scaleX(1)' }, { transform: 'rotate(7deg) scaleX(1.120)' }], { duration: 260, iterations: 30, direction: 'alternate', easing: 'ease-in-out' });
    const at = (one: number) => ({ x: spots[one]!.x - spots[0]!.x, y: ground(one) - ground(0) });
    const walk = (from: number, till: number, a: { x: number; y: number }, z: { x: number; y: number }): Key[] => range(8, (one): Key => { const part = (one + 1) / 8; return [from + part * (till - from), { x: a.x + (z.x - a.x) * part, y: a.y + (z.y - a.y) * part - (one % 2 ? 0 : ch * 0.060), r: one % 2 ? 1.500 : -1.500 }]; });
    const [lifts, friend, falls] = [4300, 5000, 7000];
    const left = -pw * 0.900;
    // On a phone the second row is reached the way everybody reaches it: off at the right, on at the left.
    const wrap = phone;
    const shift = (one: number, dx: number) => ({ x: at(one).x + dx, y: at(one).y });
    const [catch1, catch2] = [{ x: at(1).x, y: at(1).y }, at(2)];
    const keys: Key[] = [[200, { x: left, y: 0, r: 0, o: 1 }], ...walk(200, 1500, { x: left, y: 0 }, catch1.x ? { x: at(1).x * 0.500, y: 0 } : at(0)), ...walk(1500, 2500, { x: at(1).x * 0.500, y: 0 }, shift(1, 0))];
    if (wrap) keys.push(...walk(2500, 3200, shift(1, 0), shift(1, pw * 1.100)), [3201, { ...shift(2, -pw * 1.100) }], ...walk(3201, 3900, shift(2, -pw * 1.100), shift(2, 0)));
    else keys.push(...walk(2500, 3900, shift(1, 0), catch2));
    keys.push([lifts - 250, { ...at(2), r: 0 }], [lifts - 100, { r: -9 }], [friend + 1100, { ...at(2), r: -9 }], [friend + 1200, { r: 0 }], ...walk(friend + 1200, falls - 250, at(2), shift(3, pw * 0.080)));
    const drop = { x: at(3).x + pw * 0.020, y: p.floor - h * 0.012 - ground(0) };
    keys.push([falls - 100, { ...shift(3, pw * 0.080), r: 0 }], [falls, { r: 6 }, IN], [falls + 420, { x: drop.x, y: drop.y - ch * 0.020, r: 22 }], [falls + 421, { o: 0 }]);
    track(cat, keys);
    // It puts its back under the bar and heaves: the third picture goes up, and there is somebody under it.
    const third = frames[2]!;
    track(third, [[lifts - 100, { y: 0 }, OUT], [lifts + 300, { y: -ph * 0.090 }], [friend + 1100, { y: -ph * 0.090 }, IN], [friend + 1250, { y: 0 }]]);
    const mate = p.prop(sideSvg(1), spots[0]!.x, cw * 0.800, ch * 0.800, ground(0));
    mate.style.zIndex = '5';
    const under = { x: at(2).x + (phone ? pw * 0.200 : pw * 0.150), y: p.floor + ch - ground(0) };
    track(mate, [[lifts + 300, { ...under, o: 0 }], [lifts + 301, { o: 1 }, OUT], [friend + 500, { x: at(2).x + pw * 0.240, y: at(2).y - ch * 0.120 }, IN], [friend + 650, { y: at(2).y }], ...walk(friend + 1250, falls - 100, { x: at(2).x + pw * 0.240, y: at(2).y }, shift(3, pw * 0.220)), [falls + 300, { r: 0 }, SOFT], ...range(8, (one): Key => [falls + 600 + one * 280, { r: one % 2 ? 0 : 5 }, SOFT])]);
    // The bottom of the last picture is open. It always was; one just does not look.
    const tall = h * 0.250;
    const heapX = spots[0]!.x + drop.x;
    const lands = falls + 420;
    const star = p.prop(svg('0 0 100 100', `${burst(11, 32, '#ff8c3c')}${word('THUD!', 22, '#fff', 6)}`), Math.min(heapX, w - h * 0.170), h * 0.300, h * 0.300, p.floor - h * (phone ? 0.180 : 0.120));
    star.style.zIndex = '7';
    track(star, [[lands, { s: 0.200, o: 0 }], [lands + 1, { o: 1 }, OUT], [lands + 150, { s: 1.150 }, SOFT], [lands + 280, { s: 1 }], [lands + 900, { s: 1 }, IN], [lands + 1080, { s: 0 }]]);
    const coat = catCoat(MOWZER);
    const sits = p.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M13 36 C20 41 30 41 37 36 L35 41 C29 45 21 45 15 41 Z" fill="#e8343c" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/>${catHold(coat, '', [[1, [45, 16]]] as never)}</svg>`), Math.min(heapX - pw * 0.300, w - tall * 0.420), tall * 0.780, tall, p.floor - h * 0.006);
    sits.style.zIndex = '8';
    track(sits, [[lands, { o: 0, sy: 0.600, sx: 1.250 }], [lands + 1, { o: 1 }, OUT], [lands + 250, { sy: 1.080, sx: 0.950 }, SOFT], [lands + 420, { sy: 1, sx: 1 }], ...range(7, (one): Key => [lands + 700 + one * 260, { r: one % 2 ? 4 : -4 }, SOFT])]);
    p.say('hop', 1500, 2500);
    p.say('squeak', lifts);
    p.say('pop', lifts + 320);
    p.voice('trill1', friend + 500);
    p.say('stomp', lands);
    p.voice('meow1', lands + 700);
    p.voice('kitten2', lands + 1500);
  }],
  show: { shapes: ['star', 'heart', 'dot'], colors: ['#ffe03c', '#e8343c', '#5cc4f0', '#8ce46c'] },
};
export default day;
