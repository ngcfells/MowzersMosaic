/** International Tea Day: leaves are plucked from the rows into baskets on backs, terrace by terrace; a tea house at the edge of a mist, a slow whisk, and the steam is a landscape. */
import { IN, OUT, SOFT, cover, range, reach, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const GREENS = ['#5ca04c', '#6cb458', '#4c8c44'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, width, height } = b.box;
    const terraces = Math.max(3, Math.min(4, Math.round(b.rows / 4)));
    const band = height / terraces;
    const big = Math.min(band * 1.150, width * 0.36);
    const start = 1100;
    const walk = 2300;
    const bend = (x: number) => -Math.sin(((x - left) / width) * Math.PI) * band * 0.160;
    for (const [index, tile] of b.tiles.entries()) {
      const terrace = Math.min(terraces - 1, Math.floor((tile.y - top) / band));
      const way = terrace % 2 ? -1 : 1;
      const grows = 200 + ((tile.row + tile.col * 2) % 9) * 45;
      const bush = cover(tile, 'inset:-10%;z-index:6', `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%;display:block"><path d="M2 36 C-2 24 4 16 10 16 C12 8 28 8 30 16 C38 16 42 26 38 36 Z" fill="${GREENS[index % 3]}" stroke="#1f4a24" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 28 C10 22 14 18 18 18 C19 24 16 28 12 28 Z M24 30 C22 24 26 20 31 20 C32 26 29 30 24 30 Z M18 14 C17 8 21 5 25 6 C25 11 22 14 18 14 Z" fill="#b4e07c" stroke="#1f4a24" stroke-width="1.200" stroke-linejoin="round"/></svg>`);
      track(bush, [[grows, { s: 0 }, OUT], [grows + 260, { s: 1.100 }], [grows + 340, { s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[grows + 100, { o: 1 }], [grows + 300, { o: 0 }]]);
      const from = way > 0 ? left - big : right + big;
      const to = way > 0 ? right + big : left - big;
      const begins = start + terrace * 180;
      const at = begins + ((tile.x - from) / (to - from)) * walk + b.random() * 120;
      const rise = -band * 0.7;
      // Into the basket: up, and to where its back will be by then.
      const later = way * ((right - left + big * 2) / walk) * 420;
      const basket = top + (terrace + 0.500) * band + bend(tile.x) - big * 0.200 - tile.y;
      track(tile.el, [[300, { y: 0 }, SOFT], [800, { y: bend(tile.x) }], [at, { x: 0, r: 0 }, OUT], [at + 200, { x: later * 0.3, y: Math.min(rise * 0.700, basket - band * 0.300), r: 90, s: 0.600 }, IN], [at + 420, { x: later - way * big * 0.300, y: basket, r: 200, s: 0.220 }], [at + 430, { o: 0 }]]);
    }
    for (const terrace of range(terraces, (one) => one)) {
      const way = terrace % 2 ? -1 : 1;
      const y = top + (terrace + 0.600) * band;
      const picker = b.prop(`<div style="position:absolute;inset:0;transform:scaleX(${way})">${sideSvg([4, 1, 0, 5][terrace]!)}<div style="position:absolute;left:20%;top:-22%;width:36%;height:62%">${svg('0 0 36 36', '<path d="M3 8 H33 L28 34 H8 Z" fill="#d8a860" stroke="#6a4414" stroke-width="2.200" stroke-linejoin="round"/><path d="M5 15 H31 M6 22 H30 M7 29 H29 M12 8 L14 34 M24 8 L22 34" stroke="#9c6c2c" stroke-width="1.600"/><path class="heap" d="M3 9 C6 -2 14 2 18 -3 C22 2 30 -2 33 9 Z" fill="#6cb458" stroke="#1f4a24" stroke-width="1.800" stroke-linejoin="round"/>')}</div><div style="position:absolute;left:60%;top:-18%;width:36%;height:32%">${svg('0 0 40 20', '<path d="M1 18 L20 1 L39 18 Z" fill="#f0d898" stroke="#7a5c1c" stroke-width="2" stroke-linejoin="round"/><path d="M12 17 L20 2 L28 17" fill="none" stroke="#b8943c" stroke-width="1.300"/>')}</div></div>`, 0, 0, big, big * 0.600);
      picker.style.zIndex = '6';
      const heap = picker.querySelector<SVGPathElement>('.heap')!;
      heap.style.transformOrigin = '18px 9px';
      const from = way > 0 ? left - big : right + big;
      const to = way > 0 ? right + big : left - big;
      const begins = start + terrace * 180;
      heap.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1.250)' }], { delay: begins, duration: walk, fill: 'both' });
      track(picker, [[begins - 1, { x: from, y }], ...range(14, (step): Key => { const x = from + (to - from) * ((step + 1) / 14); const inside = Math.min(right, Math.max(left, x)); return [begins + ((step + 1) / 14) * walk, { x, y: y + bend(inside) - (step % 2 ? 0 : big * 0.040), r: step % 2 ? way * 2 : 0 }]; }), [begins + walk + 700, { x: b.mid.x + way * (b.view.width / 2 + big) }]]);
      b.say('scuttle', begins + 200);
    }
    b.say('pluck', ...range(8, (one) => start + 350 + one * 260));
    b.say('gust', 300);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#e4e8dc, #ccd8cc)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    // The house at the edge; past it only white.
    const house = h * (phone ? 0.34 : 0.52);
    const houseX = phone ? w * 0.27 : mid - h * 0.75;
    const houseFoot = p.floor - h * 0.26;
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V14 C70 4 130 14 190 32 C230 44 260 58 280 60 Z" fill="#8ca888"/></svg>', mid, w, h * 0.12, houseFoot + h * 0.080);
    p.prop(svg('0 0 140 110', '<path d="M18 96 V52 H122 V96 Z" fill="#f4ecd8" stroke="#5c4430" stroke-width="2.600"/><path d="M34 54 V96 M52 54 V96 M70 54 V96 M88 54 V96 M106 54 V96 M18 74 H122" stroke="#8a6c4c" stroke-width="1.800"/><path d="M52 54 H88 V96 H52 Z" fill="#ffe0a0" stroke="#5c4430" stroke-width="2.200"/><path d="M-4 54 C14 50 26 36 34 22 H106 C114 36 126 50 144 54 C120 60 20 60 -4 54 Z" fill="#6a7c74" stroke="#2c3c38" stroke-width="2.600" stroke-linejoin="round"/><path d="M36 24 H104 L98 14 H42 Z" fill="#7c9088" stroke="#2c3c38" stroke-width="2.400" stroke-linejoin="round"/><path d="M10 96 H130 V102 H10 Z" fill="#a8845c" stroke="#5c4430" stroke-width="2"/><path d="M22 102 V110 M118 102 V110 M70 102 V110" stroke="#5c4430" stroke-width="3.400"/><path d="M112 60 V66 M106 66 H118 V78 H106 Z" fill="#e0604c" stroke="#5c2014" stroke-width="1.600"/>'), houseX, house, house * 0.786, houseFoot + h * 0.050);
    for (const index of range(3, (one) => one)) {
      const mist = p.prop('<svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 24 C60 4 110 20 170 12 C240 2 320 22 400 10 V32 C320 42 240 30 160 36 C100 40 50 32 0 36 Z" fill="#f8faf4" opacity="0.750"/></svg>', mid, w * 1.5, h * 0.12, p.floor - h * (0.200 + index * 0.050));
      track(mist, [[200, { x: (index - 1) * w * 0.12 }, SOFT], [9900, { x: (1 - index) * w * 0.160 }]]);
    }
    p.prop('', mid, w, h * 0.17).style.background = 'repeating-linear-gradient(90deg, #00000010 0 2px, transparent 2px 90px), linear-gradient(#b8d090, #a4bc7c)';
    p.prop('', mid, w, h * 0.022, p.floor - h * 0.160).style.background = '#3c5c44';
    const bowlWide = Math.min(h * 0.46, w * 0.62);
    const bowlX = phone ? mid + w * 0.080 : mid + h * 0.12;
    const bowlFoot = p.floor - h * 0.035;
    const rim = bowlFoot - bowlWide * 0.500;
    // Steam that rises, opens, and has a country in it.
    const cloudWide = Math.min(w * 0.96, h * 1.050);
    const cloudTall = cloudWide * 0.62;
    const cloudFoot = rim - h * 0.060;
    const wisp = p.prop(svg('0 0 60 100', '<g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.900"><path d="M22 98 C8 78 36 62 22 42 C14 28 24 14 20 4"/><path d="M40 98 C54 80 28 64 42 44 C50 30 38 16 44 4"/></g>'), bowlX, bowlWide * 0.36, h * 0.2, rim + h * 0.030);
    track(wisp, [[1500, { o: 0, sy: 0.3 }, OUT], [2600, { o: 0.900, sy: 1 }, SOFT], [4200, { sx: 1.150 }, SOFT], [5800, { sx: 0.900 }, SOFT], [7400, { sx: 1.150 }, SOFT], [9000, { sx: 0.950 }]]);
    const X = Math.min(w - cloudWide / 2 - 4, Math.max(cloudWide / 2 + 4, bowlX));
    const cloud = p.prop(svg('0 0 200 124', `<defs><clipPath id="daily-tea-steam"><path d="M100 122 C70 124 60 112 40 112 C10 112 0 88 14 74 C0 54 18 34 38 38 C44 14 78 4 98 18 C118 2 154 8 160 34 C186 30 204 54 188 74 C202 92 188 112 162 112 C142 112 130 124 100 122 Z"/></clipPath></defs><path d="M100 122 C70 124 60 112 40 112 C10 112 0 88 14 74 C0 54 18 34 38 38 C44 14 78 4 98 18 C118 2 154 8 160 34 C186 30 204 54 188 74 C202 92 188 112 162 112 C142 112 130 124 100 122 Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><g clip-path="url(#daily-tea-steam)"><path d="M0 0 H200 V124 H0 Z" fill="#f4f6ee"/><g class="ink ink0"><circle cx="146" cy="38" r="12" fill="#e88c74"/></g><g class="ink ink1"><path d="M-6 92 C20 60 34 40 48 38 C62 40 70 66 92 88 C112 58 128 50 138 54 C156 62 172 84 210 94 V130 H-6 Z" fill="#b4c4c0"/></g><g class="ink ink2"><path d="M30 100 C48 64 60 30 74 24 C90 26 96 60 122 100 Z" fill="#7c9890"/><path d="M62 46 C66 34 70 28 74 24 C80 27 84 36 88 46 C80 42 76 50 72 44 C68 50 66 42 62 46 Z" fill="#fff"/></g><g class="ink ink3"><path d="M-4 98 C40 90 70 104 110 98 C150 92 180 100 206 96 V130 H-4 Z" fill="#dce8e4"/><path d="M20 106 h30 M70 112 h36 M126 106 h28" stroke="#a4bcb8" stroke-width="2" stroke-linecap="round"/></g><g class="ink ink4"><path d="M168 118 C166 100 172 88 164 72" fill="none" stroke="#4c4438" stroke-width="4" stroke-linecap="round"/><path d="M146 76 C150 66 166 62 178 70 C184 74 178 80 146 76 Z M156 62 C160 54 174 54 180 60 C180 66 168 66 156 62 Z M168 92 C176 84 190 86 194 92 C190 98 176 98 168 92 Z" fill="#4c7460"/></g><g class="ink ink5"><path d="M52 104 h26 c-3 7 -23 7 -26 0 Z" fill="#5c4c3c"/><path d="M64 104 V90 M64 91 l9 9" stroke="#5c4c3c" stroke-width="1.800" stroke-linecap="round"/></g></g>`), X, cloudWide, cloudTall, cloudFoot);
    cloud.style.transformOrigin = `${(50 + ((bowlX - X) / cloudWide) * 100).toFixed(1)}% 100%`;
    track(cloud, [[2300, { s: 0.050, o: 0 }], [2400, { o: 0.950 }, OUT], [4300, { s: 1 }, SOFT], [6100, { y: -h * 0.012 }, SOFT], [7900, { y: 0 }, SOFT], [9800, { y: -h * 0.012 }]]);
    // As with ink: the far things first, and pale.
    for (const index of range(6, (one) => one)) cloud.querySelector(`.ink${index}`)!.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { delay: 3900 + index * 560, duration: 900, easing: 'ease-out', fill: 'both' });
    const crane = p.prop(svg('0 0 60 40', '<path d="M30 22 C20 6 6 4 -2 8 C8 12 14 20 26 27 Z M32 22 C40 6 52 0 62 4 C52 10 48 20 36 27 Z" fill="#fff" stroke="#3c4844" stroke-width="1.800" stroke-linejoin="round"/><path d="M8 32 C22 24 36 22 48 27 L58 25" fill="none" stroke="#3c4844" stroke-width="4.400" stroke-linecap="round"/><path d="M10 31.500 C22 25 36 23 48 27" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><circle cx="50" cy="25.500" r="2.200" fill="#d8485c"/>'), X, cloudWide * 0.13, cloudWide * 0.087, cloudFoot - cloudTall * 0.560);
    track(crane, [[6900, { x: -cloudWide * 0.340, y: cloudTall * 0.120, o: 0 }], [7200, { o: 1 }, SOFT], [8600, { x: 0, y: -cloudTall * 0.060 }, SOFT], [9900, { x: cloudWide * 0.300, y: -cloudTall * 0.140 }]]);
    // The bowl, and in it a whisk that is in no hurry.
    const tea = `<ellipse cx="60" cy="14" rx="52" ry="11" fill="#7cb04c"/><path class="foam" d="M22 14 C34 7 50 18 62 12 C76 6 88 16 98 13 C90 21 34 23 22 14 Z" fill="#b8dc84"/>`;
    p.prop(svg('0 0 120 62', `<path d="M2 14 C2 44 26 56 42 57 V61 H78 V57 C94 56 118 44 118 14 Z" fill="#5c5048" stroke="#2c2420" stroke-width="2.600" stroke-linejoin="round"/><path d="M10 30 C24 40 40 34 54 42 C72 50 96 40 112 32" fill="none" stroke="#b89468" stroke-width="3.400" stroke-linecap="round"/><ellipse cx="60" cy="14" rx="58" ry="13.500" fill="#483c34" stroke="#2c2420" stroke-width="2.600"/>${tea}`), bowlX, bowlWide, bowlWide * 0.517, bowlFoot);
    const { fur, line } = catCoat(0);
    const long = h * 0.9;
    const thick = bowlWide * 0.200;
    const hand = p.prop(`<div style="position:absolute;inset:0">${svg('0 0 100 300', '<path d="M38 96 H62 L66 40 H34 Z" fill="#e8cc90" stroke="#7a5c24" stroke-width="3" stroke-linejoin="round"/><path d="M36 60 H64" stroke="#3c2c1c" stroke-width="5"/><path d="M36 96 C22 122 24 146 34 158 M44 96 C36 124 38 146 43 160 M56 96 C64 124 62 146 57 160 M64 96 C78 122 76 146 66 158 M50 96 V160" fill="none" stroke="#d8b46c" stroke-width="4" stroke-linecap="round"/>')}</div><div style="position:absolute;left:50%;top:18%;width:${thick}px;height:${long}px;margin-left:${-thick / 2}px;transform-origin:50% 0;transform:rotate(-104deg)">${reach(fur, line, Math.round((long / thick) * 40))}</div>`, bowlX, bowlWide * 0.300, bowlWide * 0.900, rim + bowlWide * 0.540);
    const stir = range(14, (one): Key => [900 + one * 480, { x: (one % 2 ? 1 : -1) * bowlWide * 0.110, y: one % 2 ? 4 : 0, r: one % 2 ? 4 : -4 }, SOFT]);
    track(hand, [[300, { x: bowlWide * 0.2, y: -h * 0.5, o: 0 }], [310, { o: 1 }, OUT], ...stir, [7600, {}, SOFT], [8500, { x: w * 0.9, y: -h * 0.3 }]]);
    p.say('skate', 950, 1900, 2850, 3800, 4750, 5700, 6650);
    p.say('drum-low', 400);
    p.say('twang', 4000, 5700, 7300);
    p.voice('purr', 8300, 0.700);
  }],
  show: { shapes: ['leaf', 'petal'], colors: ['#7cb04c', '#b8dc84', '#e88c74', '#fff'] },
};
export default day;
