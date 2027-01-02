/** Read a Book Day: a bookmark slides in, and the tiles are pressed flat between two pages like flowers; a cat opens a book about the sea, and the water runs out over the rug and lifts the chair. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c2c34';
const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const [opens, blooms, marks, shuts] = [100, 800, 2500, 3300];
    const half = width / 2;
    const paper = 'repeating-linear-gradient(#fff8e8 0 17px, #e8dcc4 17px 18px)';
    const pages = [-1, 1].map((side) => {
      const page = b.prop('', b.mid.x + side * half * 0.500, b.mid.y, half, height, true);
      page.style.cssText += `;background:${paper};border:2px solid ${L};box-sizing:border-box;border-radius:${side < 0 ? '8px 0 0 8px' : '0 8px 8px 0'};z-index:1`;
      return page;
    });
    for (const page of pages) track(page, [[opens, { o: 0 }], [opens + 500, { o: 1 }], [shuts + 700, { o: 1 }], [shuts + 701, { o: 0 }]]);
    const petals = ['#f07c9c', '#ffc84c', '#8c9cf0', '#f49c5c', '#c88ce0'];
    for (const tile of b.tiles) {
      const own = b.random();
      const at = blooms + own * 900;
      const bloom = cover(tile, 'inset:0;background:none;overflow:visible', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><g transform="rotate(${Math.round(own * 360)} 20 20)">${range(5, (one) => `<ellipse cx="20" cy="10" rx="6" ry="9" transform="rotate(${one * 72} 20 20)" fill="${petals[Math.floor(own * 500) % 5]!}" stroke="${L}" stroke-width="1.200"/>`).join('')}<circle cx="20" cy="20" r="5" fill="#fff0a4" stroke="${L}" stroke-width="1.200"/></g></svg>`);
      track(bloom, [[at, { s: 0.200, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 260, { s: 1.150 }, SOFT], [at + 380, { s: 1 }], [shuts + 250, { s: 1 }], [shuts + 600, { s: 1.080 }]]);
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 60, duration: 160, fill: 'both' }));
      // Right-hand flowers go over with their page; the left-hand ones wait and hold still.
      const onRight = tile.dx > 0;
      if (onRight) { const turn = [0.750, 0.400, 0.060]; track(tile.el, [[shuts, { x: 0, sx: 1 }, IN], ...turn.map((part, one): Key => [shuts + 130 + one * 110, { x: (part - 1) * tile.dx, sx: part }]), [shuts + 351, { o: 0 }]]); } else track(tile.el, [[shuts + 360, { o: 1 }], [shuts + 700, { o: 0 }]]);
    }
    const ribbon = b.prop(`<svg viewBox="0 0 30 200" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0 H27 V198 L15 180 L3 198 Z" fill="#d8344c" stroke="${L}" stroke-width="2.400" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x - half * 0.220, top + height * 0.400, width * 0.090, height * 0.900);
    ribbon.style.zIndex = '4';
    ribbon.style.transformOrigin = '50% 0';
    track(ribbon, [[marks, { y: -height * 1.100, o: 0 }], [marks + 1, { o: 1 }, OUT], [marks + 500, { y: 0 }, SOFT], [marks + 650, { sy: 1.030 }, SOFT], [marks + 780, { sy: 1 }], [shuts + 640, { o: 1 }], [shuts + 641, { o: 0 }]]);
    // The right half turns over; seen from behind it is the cover, and it is blue.
    const back = b.prop('', right - half * 0.500, b.mid.y, half, height);
    back.style.cssText += `;background:${paper};border:2px solid ${L};box-sizing:border-box;border-radius:0 8px 8px 0;z-index:2`;
    back.style.transformOrigin = '0 50%';
    track(back, [[shuts - 1, { o: 0 }], [shuts, { o: 1, sx: 1 }, IN], [shuts + 350, { sx: 0.010 }], [shuts + 351, { o: 0 }]]);
    pages[1]!.animate([{ background: '#00000000', borderColor: '#00000000' }, { background: '#00000000', borderColor: '#00000000' }], { delay: shuts, duration: 1, fill: 'forwards' });
    const cloth = b.prop(`<svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H92 Q98 2 98 8 V152 Q98 158 92 158 H2 Z" fill="#3c6ca4" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M12 2 V158" stroke="#2c4c7c" stroke-width="5" vector-effect="non-scaling-stroke"/><path d="M24 12 H88 V148 H24 Z" fill="none" stroke="#ffd87c" stroke-width="2.600" vector-effect="non-scaling-stroke"/></svg><svg viewBox="0 0 60 60" aria-hidden="true" style="position:absolute;left:26%;top:50%;width:60%;aspect-ratio:1;transform:translateY(-50%)"><g fill="#ffd87c" stroke="${L}" stroke-width="1.600">${range(5, (one) => `<ellipse cx="30" cy="15" rx="9" ry="13" transform="rotate(${one * 72} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="8" fill="#fff"/></g></svg><div style="position:absolute;left:24%;top:-2px;width:${(width * 0.080).toFixed(1)}px;height:7%;background:#d8344c;border:2px solid ${L};box-sizing:border-box"></div>`, left + half * 0.500, b.mid.y, half, height);
    cloth.style.zIndex = '5';
    // Its spine was the middle of the board, and it falls to the left.
    cloth.style.transformOrigin = '100% 50%';
    cloth.querySelectorAll('svg').forEach((one, index) => { if (!index) one.setAttribute('style', 'display:block;width:100%;height:100%;transform:scaleX(-1)'); });
    track(cloth, [[shuts + 350, { sx: 0.010, o: 0 }], [shuts + 351, { o: 1 }, OUT], [shuts + 700, { sx: 1 }], [shuts + 780, { sy: 0.980 }, SOFT], [shuts + 900, { sy: 1, x: 0 }, SOFT], [shuts + 1250, { x: half * 0.500, r: 0 }], [shuts + 1500, { r: 0, y: 0 }, IN], [5500, { y: -b.view.height, r: 10 }]]);
    b.say('swish', opens, marks + 100, shuts + 100);
    b.say('pop', blooms + 200, blooms + 500, blooms + 800);
    b.say('thud', shuts + 700);
    b.voice('purr', shuts + 900);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    p.sky('linear-gradient(#dcb48c, #ecd0a8)');
    const [opens, runs, lifts] = [900, 1700, 3000];
    const span = Math.min(w, h * 1.500);
    p.prop('', mid, w, h * 0.200).style.cssText += `;background:repeating-linear-gradient(90deg, #a87044 0 60px, #b47c4c 60px 120px);border-top:3px solid ${L};box-sizing:border-box;z-index:1`;
    p.prop(svg('0 0 200 40', `<ellipse cx="100" cy="20" rx="97" ry="18" fill="#c85c5c" ${S}/><ellipse cx="100" cy="20" rx="74" ry="12" fill="none" stroke="#ffd87c" stroke-width="3"/>`), mid, h * 0.900, h * 0.180, p.floor - h * 0.010).style.zIndex = '1';
    // Shelves; they have not been wet before.
    const shelf = (one: number) => svg('0 0 90 160', `<path d="M4 158 V4 H86 V158 Z" fill="#8c5834" ${S}/>${range(3, (row) => `<path d="M10 ${12 + row * 50} H80 V${54 + row * 50} H10 Z" fill="#5c3820" stroke="${L}" stroke-width="2"/>${range(6, (book) => { const tall = 28 + ((book * 7 + row * 5 + one * 3) % 4) * 3; return `<path d="M${12 + book * 11} ${54 + row * 50} v${-tall} h10 v${tall} Z" fill="${['#d85c5c', '#5c94c8', '#ffd87c', '#7cb46c', '#c48cd0', '#f4ecdc'][(book + row * 2 + one) % 6]!}" stroke="${L}" stroke-width="1.800"/>`; }).join('')}`).join('')}`);
    for (const side of [-1, 1] as const) p.prop(shelf(side + 1), mid + side * (phone ? w * 0.420 : span * 0.390), h * 0.360, h * 0.640, p.floor - h * 0.170).style.zIndex = '1';
    // Chair, cat and lamp: they are going the same way.
    const tall = h * 0.480;
    const boat = p.prop(`<svg viewBox="0 0 140 130" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M28 104 V126 M112 104 V126" stroke="${L}" stroke-width="11" stroke-linecap="round"/><path d="M24 92 V24 C24 -4 116 -4 116 24 V92 Z" fill="#5c8c74" ${S}/><path d="M50 28 h1 M70 22 h1 M90 28 h1 M60 48 h1 M80 48 h1" stroke="#3c6450" stroke-width="6" stroke-linecap="round"/><path d="M28 78 H112 V110 H28 Z" fill="#74a88c" ${S}/></svg><div class="reader" style="position:absolute;left:23%;top:4%;width:54%;height:82%"></div><svg viewBox="0 0 140 130" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M8 72 C6 56 32 56 32 72 V112 H8 Z M108 72 C108 56 134 56 132 72 V112 H108 Z" fill="#6c9c84" ${S}/></svg>`, mid, tall * 1.077, tall, p.floor - h * 0.080);
    boat.style.zIndex = '4';
    const book = (open: boolean) => open ? '<path d="M25 58 C18 51 8 51 1 54 V38 C8 35 18 35 25 42 C32 35 42 35 49 38 V54 C42 51 32 51 25 58 Z" fill="#3c6ca4" stroke="#3c2c34" stroke-width="1.800" stroke-linejoin="round"/><path d="M25 43 C18 36.500 9 36.500 3 39 M25 43 C32 36.500 41 36.500 47 39" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><path d="M33 47 C36 44 41 44 43 47 C41 50 36 50 33 47 L30 44.500 V49.500 Z" fill="#ffd87c"/>' : '<path d="M12 36 H38 V57 H12 Z" fill="#3c6ca4" stroke="#3c2c34" stroke-width="1.800" stroke-linejoin="round"/><path d="M15 36 V57" stroke="#2c4c7c" stroke-width="2"/><path d="M21 47 C24 43 30 43 33 47 C30 51 24 51 21 47 L18 44 V50 Z" fill="#ffd87c"/>';
    const reader = boat.querySelector<HTMLElement>('.reader')!;
    const glasses = `<circle cx="19" cy="19" r="5.400" fill="#fff" fill-opacity="0.250" stroke="${L}" stroke-width="1.500"/><circle cx="31" cy="19" r="5.400" fill="#fff" fill-opacity="0.250" stroke="${L}" stroke-width="1.500"/>`;
    for (const [open, mood, from, to] of [[false, 'calm', 0, opens], [true, 'calm', opens, runs + 500], [true, 'scared', runs + 500, lifts + 700], [true, 'happy', lifts + 700, 10000]] as const) {
      const pose = document.createElement('div');
      pose.style.cssText = 'position:absolute;inset:0';
      pose.innerHTML = catSitSvg(MOWZER, mood, 'up', { front: 'none', tail: false }).replace('<svg ', '<svg overflow="visible" style="display:block;width:100%;height:100%" ').replace(/<\/svg>$/, `${glasses}${catHold(catCoat(MOWZER), book(open), open ? [[-1, [3, 49]], [1, [47, 49]]] : [[-1, [13, 49]], [1, [37, 49]]])}</svg>`);
      reader.append(pose);
      track(pose, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]);
    }
    const rise = h * 0.240;
    track(boat, [[0, { y: 0, r: 0 }], [lifts, { y: 0, r: 0 }, SOFT], [lifts + 500, { y: -h * 0.030, r: -5 }, SOFT], ...range(9, (one): Key => { const part = Math.min(1, (one + 1) / 4); return [lifts + 1000 + one * 650, { y: -h * 0.030 - (rise - h * 0.030) * part - (one % 2 ? 0 : h * 0.020), r: one % 2 ? -5 : 5, x: Math.sin(one * 0.900) * h * 0.050 }, SOFT]; })]);
    // It comes from page one, and it is salt.
    const bookY = p.floor - h * 0.080 - tall * 0.200;
    for (const side of [-1, 1] as const) {
      const fall = p.prop(`<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 8 C10 0 34 2 44 22 C54 44 54 76 58 100 H26 C28 72 26 46 18 32 C12 22 6 18 0 20 Z" fill="#4cb0dc" stroke="${L}" stroke-width="2.600" vector-effect="non-scaling-stroke"/><path d="M10 12 C26 14 36 40 40 96" fill="none" stroke="#d4f4fc" stroke-width="3.600" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`, mid + side * tall * 0.340, tall * 0.300, tall * 0.420, bookY + tall * 0.360);
      fall.firstElementChild!.setAttribute('style', `display:block;width:100%;height:100%;transform:scaleX(${side})`);
      fall.style.zIndex = '5';
      fall.style.transformOrigin = `${side < 0 ? 100 : 0}% 0`;
      track(fall, [[runs, { sy: 0, sx: 0.500, o: 1 }, IN], [runs + 350, { sy: 1, sx: 1 }], ...range(6, (one): Key => [runs + 500 + one * 150, { sx: one % 2 ? 1 : 1.060 }]), [lifts + 400, { sx: 1, sy: 1 }, IN], [lifts + 800, { sy: 0.200, sx: 0.400 }], [lifts + 850, { o: 0 }]]);
    }
    const water = (z: string, up: number, tone: string, light: string, drift: number, late: number) => { const sea = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12 C30 0 70 0 100 12 C130 24 170 24 200 12 C230 0 270 0 300 12 C330 24 370 24 400 12 V100 H0 Z" fill="${tone}"/><path d="M0 12 C30 0 70 0 100 12 C130 24 170 24 200 12 C230 0 270 0 300 12 C330 24 370 24 400 12" fill="none" stroke="${light}" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, mid, w * 1.300, h * 0.460, p.floor + h * 0.480); sea.style.zIndex = z; track(sea, [[runs + 300 + late, { y: 0, x: 0 }, OUT], [runs + 900 + late, { y: -h * 0.120 }, SOFT], ...range(9, (one): Key => [lifts + 900 + late + one * 640, { y: -h * Math.min(up, 0.120 + (one + 1) * 0.080) - (one % 2 ? h * 0.010 : 0), x: one % 2 ? drift : -drift }, SOFT])]); return sea; };
    water('3', 0.430, '#4cb0dc', '#d4f4fc', w * 0.040, 0);
    water('6', 0.300, '#2c84b8d8', '#a4dcf4', -w * 0.050, 100);
    // What it says in chapter two.
    const sprites = [['fish-2', 1.850, 0.090], ['fish-5', 1.290, 0.100], ['fish-1', 2.480, 0.080], ['fish-6', 1.570, 0.090]] as const;
    for (const [index, [name, aspect, size]] of sprites.slice(0, phone ? 3 : 4).entries()) { const way = index % 2 ? -1 : 1; const fish = p.prop(`<img src="sprites/${name}.webp" alt="" style="width:100%;height:100%;display:block${way < 0 ? ';transform:scaleX(-1)' : ''}">`, mid, h * size * aspect, h * size, p.floor - h * (0.050 + index * 0.040)); fish.style.zIndex = '7'; const at = 4300 + index * 650; track(fish, [[at, { x: -way * (w * 0.500 + h * 0.200), y: 0 }], ...range(8, (one): Key => [at + ((one + 1) / 8) * (9900 - at), { x: way * (((one + 1) / 8) * (w * 0.900) - w * 0.500 - h * 0.100), y: one % 2 ? 0 : -h * 0.030, r: way * (one % 2 ? 5 : -5) }, SOFT])]); }
    const ship = p.prop(svg('0 0 60 60', `<path d="M30 6 V44" ${S}/><path d="M33 8 L54 36 H33 Z" fill="#fff" ${S}/><path d="M27 14 L10 36 H27 Z" fill="#ffd87c" ${S}/><path d="M6 42 H54 L46 56 H14 Z" fill="#d85c5c" ${S}/>`), mid - span * 0.270, h * 0.180, h * 0.180, p.floor - h * 0.370);
    ship.style.zIndex = '3';
    track(ship, [[lifts + 1500, { x: -w * 0.500, y: h * 0.040, o: 1 }, OUT], ...range(7, (one): Key => [lifts + 2100 + one * 640, { x: Math.min(0, -w * 0.350 + one * w * 0.100), y: one % 2 ? 0 : -h * 0.020, r: one % 2 ? 6 : -6 }, SOFT])]);
    p.say('swish', opens);
    p.say('splash', runs + 200, lifts + 1200);
    p.say('bubble', runs + 900, lifts + 600, 6400);
    p.voice('meow4', runs + 600, 1.100, 0.500);
    p.voice('trill1', lifts + 900);
    p.say('gust', 5600);
    p.voice('purr', 8200);
  }],
  show: { calm: true, shapes: ['paper', 'drop', 'fish'], colors: ['#4cb0dc', '#ffd87c', '#d85c5c', '#fff'] },
};
export default day;
