/** Book Lovers Day: the shelves fill up with tiles spine by spine, and a ladder rolls along and shuts the case; a cat falls asleep on an open book, and the story climbs out and tucks it in. */
import { MOWZER } from '../../ui/pets';
import { IN, OUT, SOFT, cover, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [starts, rolls, ends] = [250, 3300, 4800];
    const shelves = Math.max(3, Math.min(6, Math.round(b.rows / 3)));
    const tall = height / shelves;
    // An empty case, and the board for its back wall.
    const back = b.prop(`<svg viewBox="0 0 100 ${shelves * 30}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V${shelves * 30} H0 Z" fill="#5c3820"/>${range(shelves, (one) => `<path d="M0 ${one * 30 + 26} H100 V${one * 30 + 30} H0 Z" fill="#b87c4c" stroke="#2c1408" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('')}<path d="M0 0 H100 V${shelves * 30} H0 Z" fill="none" stroke="#2c1408" stroke-width="4" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, b.mid.y, width, height, true);
    back.style.zIndex = '1';
    track(back, [[starts - 150, { o: 0 }], [starts + 250, { o: 1 }], [ends + 80, { y: 0, r: 0 }, IN], [5560, { y: b.view.height }]]);
    const colors = ['#c8443c', '#34689c', '#e8a83c', '#3c8464', '#8c4c84', '#e4d4b4', '#d8703c'];
    const spots = b.tiles.map((tile, index) => ({ tile, index }));
    const per = Math.ceil(b.tiles.length / shelves);
    const thick = (width * 0.960) / per;
    for (const { tile, index } of spots) {
      const own = b.random();
      const shelf = Math.floor(index / per);
      const slot = index % per;
      const size = tall * (0.600 + own * 0.180);
      const x = left + width * 0.020 + (slot + 0.500) * thick;
      const y = top + (shelf + 26 / 30) * tall - size / 2;
      const spine = cover(tile, `inset:0;background:${colors[Math.floor(own * 70) % 7]!};border:1px solid #2c1408;border-radius:2px;box-sizing:border-box`, `<div style="position:absolute;left:0;right:0;top:16%;height:9%;background:#ffe8b0"></div><div style="position:absolute;left:0;right:0;bottom:16%;height:9%;background:#ffe8b0"></div>`);
      const at = starts + 150 + (slot / per) * 2100 + shelf * 110;
      track(spine, [[at - 60, { o: 0 }], [at + 160, { o: 1 }]]);
      const [sx, sy] = [thick / b.size, size / b.size];
      // The last on a shelf never quite stands up straight.
      const lean = slot === per - 1 ? -7 : 0;
      track(tile.el, [[at - 100, { x: 0, y: 0 }, OUT], [at + 160, { x: (x - tile.x) * 0.500, y: (y - tile.y) * 0.500 - height * 0.060, sx: (1 + sx) / 2, sy: (1 + sy) / 2, r: own * 30 - 15 }, IN], [at + 480, { x: x - tile.x, y: y - tile.y, sx, sy, r: lean }], [Math.max(at + 490, ends + 80), {}, IN], [5560, { y: y - tile.y + b.view.height }]]);
      if (index % Math.ceil(b.tiles.length / 12) === 0) b.say('tok', at + 480);
    }
    // The doors come shut behind the ladder, and that is closing time.
    const door = b.prop(`<svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V200 H0 Z" fill="#a86c40" stroke="#2c1408" stroke-width="4" vector-effect="non-scaling-stroke"/><path d="M8 10 H45 V95 H8 Z M55 10 H92 V95 H55 Z M8 105 H45 V190 H8 Z M55 105 H92 V190 H55 Z" fill="#c08454" stroke="#2c1408" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M47 98 H53 V106 H47 Z" fill="#ffd84c" stroke="#2c1408" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, b.mid.y, width * 1.020, height * 1.010);
    door.style.zIndex = '6';
    door.style.transformOrigin = '0 50%';
    track(door, [[rolls + 249, { o: 0, sx: 0 }], [rolls + 250, { o: 1 }], [rolls + 1050, { sx: 1 }], [ends, { y: 0 }, SOFT], [ends + 80, { y: -8 }, IN], [5560, { y: b.view.height }]]);
    const high = height * 1.060;
    const ladder = b.prop(`<svg viewBox="0 0 40 200" preserveAspectRatio="none" aria-hidden="true"><path d="M8 2 V190 M32 2 V190" stroke="#2c1408" stroke-width="7"/>${range(9, (one) => `<path d="M8 ${14 + one * 20} H32" stroke="#2c1408" stroke-width="6"/><path d="M8 ${14 + one * 20} H32" stroke="#f0c884" stroke-width="3"/>`).join('')}<path d="M8 2 V190 M32 2 V190" stroke="#e4b46c" stroke-width="4"/><circle cx="8" cy="193" r="5" fill="#54585c" stroke="#17120f" stroke-width="2"/><circle cx="32" cy="193" r="5" fill="#54585c" stroke="#17120f" stroke-width="2"/></svg>`, left, b.mid.y - height * 0.010, Math.max(36, width * 0.150), high);
    ladder.style.zIndex = '7';
    track(ladder, [[rolls - 200, { x: -b.view.width * 0.600 }, OUT], [rolls + 250, { x: 0 }], [rolls + 1050, { x: right - left }, OUT], [rolls + 1500, { x: b.view.width }]]);
    b.say('rumble', rolls);
    b.say('shutter', rolls + 1040);
    b.say('thud', rolls + 1060);
    if (bottom > b.view.height) b.say('tok', 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('radial-gradient(circle at 74% 26%, #a87c5c, #4c3448 75%)');
    const span = Math.min(w * 0.980, h * 1.300);
    const L = '#2c1c14';
    p.prop('', mid, w, h * 0.180).style.background = 'linear-gradient(#8c5838, #6c4028)';
    // The lamp was left on for it.
    const lampX = mid + span * (phone ? 0.340 : 0.360);
    const glow = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="d0809-glow"><stop offset="0" stop-color="#fff0b0" stop-opacity="0.900"/><stop offset="1" stop-color="#fff0b0" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#d0809-glow)"/></svg>', lampX, h * 0.900, h * 0.900, p.floor + h * 0.060);
    track(glow, [[8300, { o: 1 }, SOFT], [9000, { o: 0.450 }]]);
    p.prop(svg('0 0 60 100', `<path d="M27 40 H33 V90 H27 Z" fill="#c89c4c" stroke="${L}" stroke-width="2.400"/><path d="M14 90 H46 V97 H14 Z" fill="#c89c4c" stroke="${L}" stroke-width="2.400"/><path d="M18 6 H42 L56 44 H4 Z" fill="#fff0b0" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/>`), lampX, h * 0.240, h * 0.400, p.floor - h * 0.110);
    // The book, so good that it could not be put down.
    const wide = span * (phone ? 0.840 : 0.700);
    const bookY = p.floor - h * 0.040;
    const book = p.prop(svg('0 0 300 90', `<path d="M4 84 V34 C50 14 110 20 150 38 C190 20 250 14 296 34 V84 C250 66 190 70 150 88 C110 70 50 66 4 84 Z" fill="#b83c34" stroke="${L}" stroke-width="3.600" stroke-linejoin="round"/><path d="M12 74 V26 C56 10 112 16 150 34 C188 16 244 10 288 26 V74 C244 58 188 62 150 80 C112 62 56 58 12 74 Z" fill="#fff8e4" stroke="${L}" stroke-width="3"/><path d="M150 34 V80" stroke="${L}" stroke-width="2.600"/><path d="M30 34 C60 26 100 28 132 40 M30 45 C60 37 100 39 132 51 M30 56 C60 48 100 50 132 62 M168 40 C200 28 240 26 270 34 M168 51 C200 39 240 37 270 45 M168 62 C200 50 240 48 270 56" fill="none" stroke="#c4b490" stroke-width="3.400" stroke-linecap="round" stroke-dasharray="26 7 40 6 18 8"/>`), mid, wide, wide * 0.300, bookY);
    book.style.zIndex = '3';
    const catW = wide * 0.460;
    const catY = bookY - wide * 0.140;
    const [sleeps, climbs, tucks] = [1500, 2300, 6500];
    const cat = p.prop(curledCat(MOWZER), mid, catW, catW / 2, catY);
    cat.style.zIndex = '5';
    // Down goes the head; up; down. Just to the end of the line.
    track(cat, [[0, { sy: 1.120, r: 0 }, SOFT], [500, { sy: 1.020, r: -3 }], [620, { sy: 1.120, r: 0 }, SOFT], [1150, { sy: 1.020, r: -3 }], [1260, { sy: 1.080, r: -1 }, SOFT], [sleeps, { sy: 1, r: 0 }, SOFT], ...range(16, (one): Key => [sleeps + 400 + one * 500, { sy: one % 2 ? 1 : 1.050 }, SOFT])]);
    for (const one of range(6, (index) => index)) { const z = p.prop(svg('0 0 24 24', '<path d="M5 5 H19 L5 19 H19" fill="none" stroke="#fff4dc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'), mid - catW * 0.300, h * 0.040, h * 0.040, catY - catW * 0.400); z.style.zIndex = '6'; const at = sleeps + 300 + one * 1300; track(z, [[at, { s: 0.400, o: 0 }], [at + 150, { o: 1 }], [at + 1500, { x: -h * 0.060, y: -h * 0.160, s: 1.200, o: 0 }]]); }
    // One by one, over the edge of the page: they were in the middle of a chapter, but this comes first.
    const paper = (art: string, vw: number, vh: number) => svg(`0 0 ${vw} ${vh}`, art).replace('<svg ', '<svg overflow="visible" ');
    const S = `stroke="${L}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"`;
    const knight = paper(`<path d="M14 46 V62 M26 46 V62" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M10 24 H30 L32 48 H8 Z" fill="#b8c4d4" ${S}/><path d="M10 6 C12 -1 28 -1 30 6 V23 H10 Z" fill="#d4dce8" ${S}/><path d="M12 12 H28 M20 12 V21" stroke="${L}" stroke-width="2.600"/><path d="M20 0 C20 -10 32 -12 34 -4" fill="none" stroke="#d8443c" stroke-width="5" stroke-linecap="round"/>`, 40, 64);
    const mouse = paper(`<path d="M8 40 C-4 38 -4 24 4 20" fill="none" stroke="#7c5c54" stroke-width="3" stroke-linecap="round"/><path d="M8 48 C6 30 14 22 22 22 C32 22 38 32 36 48 Z" fill="#a8948c" ${S}/><circle cx="12" cy="8" r="7" fill="#a8948c" ${S}/><circle cx="32" cy="8" r="7" fill="#a8948c" ${S}/><path d="M10 14 C12 4 32 4 34 14 C36 22 28 28 22 28 C16 28 8 22 10 14 Z" fill="#a8948c" ${S}/><circle cx="18" cy="15" r="2" fill="${L}"/><circle cx="27" cy="15" r="2" fill="${L}"/><path d="M12 32 L32 46" stroke="#d8443c" stroke-width="4"/><circle cx="22" cy="21" r="2" fill="#ff8ca0"/>`, 44, 50);
    const pirate = paper(`<path d="M15 46 V62 M27 46 V56" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M27 56 V62" stroke="#a87448" stroke-width="4"/><path d="M8 24 H34 L36 48 H6 Z" fill="#34508c" ${S}/><circle cx="21" cy="15" r="10" fill="#f0c49c" ${S}/><path d="M4 9 C10 -4 32 -4 38 9 C28 5 14 5 4 9 Z" fill="#2c2430" ${S}/><path d="M13 13 h7" stroke="${L}" stroke-width="5"/><circle cx="26" cy="14" r="1.800" fill="${L}"/><path d="M14 21 C18 28 26 28 29 21" fill="#8c5c34" ${S}/>`, 42, 64);
    const dragon = paper(`<path d="M6 44 C-10 46 -12 30 -4 28" fill="none" stroke="#2c6c34" stroke-width="7" stroke-linecap="round"/><path d="M4 48 C2 28 20 24 32 26 C34 12 46 6 56 12 L68 18 C70 24 64 28 56 27 C54 40 48 50 40 50 Z" fill="#6cbc5c" ${S}/><path d="M18 28 C10 14 16 4 28 2 C26 12 30 20 32 26 Z" fill="#f4a83c" ${S}/><circle cx="54" cy="17" r="2.200" fill="${L}"/><path d="M14 48 v8 M36 48 v8" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M44 10 L42 2 L50 8" fill="#6cbc5c" ${S}/>`, 70, 58);
    const crew = [
      { art: knight, wide: 0.100, tall: 0.160, side: -1, to: -0.330 }, { art: pirate, wide: 0.105, tall: 0.160, side: 1, to: 0.330 },
      { art: mouse, wide: 0.090, tall: 0.100, side: -1, to: -0.230 }, { art: dragon, wide: 0.170, tall: 0.140, side: 1, to: 0.220 },
    ] as const;
    const page = bookY - wide * 0.110;
    for (const [index, { art, wide: aw, tall: at2, side, to }] of crew.entries()) {
      const at = climbs + index * 620;
      const one = p.prop(art, mid + wide * to, h * aw, h * at2, page + h * (index % 2 ? 0.010 : 0.006) + (index > 1 ? h * 0.035 : 0));
      one.style.zIndex = index > 1 ? '7' : '4';
      const wide0 = -side * wide * 0.060;
      track(one, [[at, { sy: 0, sx: 0.700, x: wide0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 280, { sy: 1.120, sx: 1 }, SOFT], [at + 420, { sy: 1 }], ...range(4, (step): Key => [at + 560 + step * 140, { x: wide0 * (1 - (step + 1) / 4), y: step % 2 ? 0 : -h * 0.016, r: step % 2 ? 4 : -4 }, SOFT]), [tucks - 900, { y: 0, r: 0 }, SOFT], [tucks - 600, { r: side * 9 }, SOFT], [tucks, { r: -side * 7, x: -side * wide * 0.030 }], [tucks + 500, { r: 0 }], ...range(4, (step): Key => [8200 + step * 150, { y: step % 2 ? 0 : -h * 0.014, x: -side * wide * 0.030 }, SOFT]), [8900 + index * 60, { sy: 1, y: 0 }, IN], [9200 + index * 60, { sy: 0 }], [9201 + index * 60, { o: 0 }]]);
      p.say('pop', at + 60);
    }
    // A page of it makes a very good blanket.
    const sheet = p.prop(`<svg viewBox="0 0 120 60" aria-hidden="true" overflow="visible"><path d="M4 52 C10 16 34 4 62 4 C94 4 114 20 116 52 C96 60 76 50 60 56 C42 62 22 50 4 52 Z" fill="#fff8e4" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M26 28 C44 18 76 16 96 28 M18 39 C44 30 80 28 104 39 M22 48 C48 40 76 40 100 47" fill="none" stroke="#c4b490" stroke-width="2.800" stroke-linecap="round" stroke-dasharray="16 5 24 5"/></svg>`, mid + catW * 0.150, catW * 0.800, catW * 0.420, catY + catW * 0.020);
    sheet.style.zIndex = '6';
    track(sheet, [[tucks - 900, { y: wide * 0.060, x: wide * 0.250, sy: 0.150, o: 0 }], [tucks - 899, { o: 1 }, OUT], [tucks - 450, { y: -catW * 0.420, x: wide * 0.060, sy: 0.800, r: -6 }, SOFT], [tucks, { y: 0, x: 0, sy: 1, r: 0 }], ...range(6, (one): Key => [tucks + 400 + one * 500, { sy: one % 2 ? 1 : 1.050 }, SOFT])]);
    p.voice('purr', sleeps + 200, 0.900);
    p.say('swish', tucks - 850);
    p.voice('purr', tucks + 300, 0.800);
    p.say('tok', 8950);
    p.say('candle', climbs - 100);
  }],
  show: { calm: true, shapes: ['paper', 'star', 'heart'], colors: ['#fff8e4', '#c8443c', '#34689c', '#e8a83c'] },
};
export default day;
