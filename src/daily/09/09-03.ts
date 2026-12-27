/** Skyscraper Day: the rows are stories, and the building comes down floor by floor from the top, neatly; an elevator goes up past offices, clouds and a goose, and opens on a garden. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const L = '#2c3048';
const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width } = b.box;
    const [builds, starts] = [100, 1500];
    const each = Math.min(420, 3500 / b.rows);
    const wide = Math.min(width * 0.300, 120);
    for (const tile of b.tiles) {
      const own = b.random();
      const lit = own > 0.550;
      const glass = cover(tile, 'inset:0;background:#8c9cc4', `<div style="position:absolute;inset:14% 18%;background:${lit ? '#ffe47c' : '#3c4c74'};border:1px solid ${L}"></div><div style="position:absolute;left:0;right:0;bottom:0;height:9%;background:#5c6c94"></div>`);
      const at = builds + (1 - tile.row / b.rows) * 700;
      track(glass, [[at, { o: 0 }], [at + 160, { o: 1 }]]);
      // A story folds down onto the one below. Nobody is hurt; they were asked to use the stairs.
      tile.el.style.transformOrigin = '50% 100%';
      const down = starts + tile.row * each;
      track(tile.el, [[down, { sy: 1, y: 0 }, IN], [down + each * 0.700, { sy: 0.080 }], [down + each * 0.900, { sy: 0.050, o: 1 }], [down + each * 0.900 + 1, { o: 0 }]]);
    }
    for (const row of range(b.rows, (index) => index)) for (const side of [-1, 1] as const) {
      const at = starts + (row + 0.600) * each;
      const dust = b.prop(svg('0 0 60 40', '<path d="M8 36 C-4 34 0 18 12 20 C14 6 34 4 38 16 C52 10 62 28 50 36 Z" fill="#dcd4cc" stroke="#a49c94" stroke-width="2"/>'), b.mid.x + side * width * 0.500, b.box.top + (row + 0.800) * b.size, b.size * 1.700, b.size * 1.130);
      dust.style.zIndex = '4';
      track(dust, [[at, { s: 0.300, o: 0 }], [at + 30, { o: 1 }, OUT], [at + 600, { x: side * b.size * 1.600, y: -b.size * 0.400, s: 1.200, o: 0 }]]);
      if (side > 0 && row % 2 === 0) b.say('thud', at);
    }
    // The man for the job: he stands on top of it, always.
    const man = b.prop(catSitSvg(1, 'calm').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M9 12 C9 -6 41 -6 41 12 Z" fill="#ffc83c" stroke="${L}" stroke-width="2"/><path d="M5 12 H45" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M6 12 H44" stroke="#ffc83c" stroke-width="2.400" stroke-linecap="round"/><path d="M25 -2 V8" stroke="${L}" stroke-width="1.600"/><path d="M14 34 L25 46 L36 34 L38 58 H12 Z" fill="#ff8c3c" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 52 H38" stroke="#ffe47c" stroke-width="3.600"/></svg>`), b.mid.x, b.box.top - wide * 0.500, wide, wide * 1.280);
    man.style.zIndex = '8';
    const seat = wide * 1.280 * 0.500 - wide * 0.500;
    track(man, [[builds + 700, { y: -b.view.height * 0.500 - seat }, IN], [starts - 250, { y: -seat }, OUT], [starts - 170, { sy: 0.900 }, SOFT], [starts - 60, { sy: 1 }], ...range(b.rows, (row): Key[] => [[starts + row * each, { y: row * b.size - seat }, IN], [starts + (row + 0.700) * each, { y: (row + 1) * b.size - seat, sy: 1 }, OUT], [starts + (row + 0.850) * each, { sy: 0.930 }], [starts + (row + 1) * each - 1, { sy: 1 }]]).flat(), [5250, { x: 0 }, SOFT], [5560, { x: b.view.width * 0.600 + wide }]]);
    b.say('horn', starts - 350);
    b.say('swish', bottom > 0 ? 5280 : 0);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const [goes, stops, opens] = [900, 7000, 7500];
    // The sky gets darker the higher one is. The town stays where it was.
    p.sky('linear-gradient(#5cb0ec, #dcf0fc)');
    const high = p.sky('linear-gradient(#2c5cb4, #8cc4f0)');
    track(high, [[3600, { o: 0 }], [6200, { o: 1 }]]);
    const ease = (part: number) => (part < 0.150 ? (part * part) / 0.255 : part > 0.850 ? 1 - ((1 - part) * (1 - part)) / 0.255 : (part - 0.075) / 0.850);
    const total = h * 5;
    const passes = (el: HTMLElement, depth = 1) => track(el, range(29, (one): Key => { const part = one / 28; return [goes + part * (stops - goes), { y: ease(part) * total * depth }]; }));
    // Around a shaft of glass: floors. Somebody works late on every one of them.
    const floorTall = h * 0.420;
    const wide = Math.min(w * 1.010, h * 1.700);
    const desk = (paint: string, thing: string) => `<path d="M6 62 H64 V68 H6 Z M12 68 V92 M58 68 V92" fill="#b87c4c" ${S}/><path d="M20 38 H46 V58 H20 Z" fill="#a4e4f4" ${S}/><path d="M33 58 V62" ${S}/>${thing}<path d="M72 92 V66 H90 V92" fill="${paint}" ${S}/>`;
    const things = ['<path d="M52 62 V52 H60 V62 Z" fill="#fff" stroke="#2c3048" stroke-width="2"/>', '<path d="M50 62 C48 48 60 46 58 62 Z" fill="#5cac5c" stroke="#2c3048" stroke-width="2"/>', '<circle cx="55" cy="56" r="6" fill="#ff8c5c" stroke="#2c3048" stroke-width="2"/>'];
    const floors = 6;
    for (const floor of range(floors, (index) => index)) {
      const paint = ['#e87c7c', '#7cb4e8', '#8ccc7c', '#e8b45c', '#b48ce0', '#e87cb4'][floor]!;
      const story = p.prop(`<div style="position:absolute;inset:0;background:${['#f8e8cc', '#dcecf4', '#f4dce4', '#e4f0d4', '#f4ecc4', '#e4dcf4'][floor]};border-top:${(h * 0.026).toFixed(1)}px solid #5c6c94;box-sizing:border-box"></div>${[-1, 1].map((side) => `<svg viewBox="0 0 100 96" aria-hidden="true" style="position:absolute;bottom:0;${side < 0 ? 'left' : 'right'}:${phone ? 1 : 12}%;height:76%;aspect-ratio:100/96;transform:scaleX(${side})">${desk(paint, things[(floor + (side > 0 ? 1 : 0)) % 3]!)}</svg>`).join('')}`, mid, wide, floorTall + 1, p.floor - floor * floorTall);
      story.style.zIndex = '1';
      passes(story);
      for (const side of [-1, 1] as const) {
        if ((floor * 2 + (side > 0 ? 1 : 0)) % 3 === 2) continue;
        const tall = floorTall * 0.560;
        const worker = p.prop('', mid + side * wide * (phone ? 0.330 : 0.250), tall * 0.780, tall, p.floor - floor * floorTall);
        worker.innerHTML = catSitSvg((floor * 2 + (side > 0 ? 3 : 0)) % 7, floor % 2 ? 'happy' : 'calm').replace('<svg ', '<svg style="display:block;width:100%;height:100%" ');
        worker.style.zIndex = '1';
        passes(worker);
      }
    }
    const roof = floors * floorTall;
    for (const one of range(phone ? 7 : 12, (index) => index)) { const cloud = p.prop(svg('0 0 120 50', '<path d="M10 44 C-2 44 0 26 16 26 C18 10 40 6 50 18 C62 2 92 6 92 24 C114 22 118 44 100 44 Z" fill="#fff"/>'), w * ((one * 0.755) % 1), h * 0.340, h * 0.142, p.floor - roof - h * (0.150 + (one / (phone ? 7 : 12)) * 1.900)); cloud.style.zIndex = one % 3 === 0 ? '6' : '1'; passes(cloud, one % 3 === 0 ? 1.120 : 1); }
    // A goose, in uniform weather, on its own floor.
    const goose = p.prop(svg('0 0 140 80', `<path d="M4 44 C20 34 40 32 58 36 C78 40 88 30 98 20 C102 14 112 12 118 17 L134 22 L118 27 C108 34 104 52 84 58 C58 66 24 60 4 44 Z" fill="#fff" ${S}/><path d="M116 17 L136 22 L117 27 Z" fill="#ff9c3c" ${S}/><circle cx="111" cy="20" r="2.600" fill="${L}"/><path class="wing" d="M36 42 C36 20 24 6 8 -6 C38 -6 66 12 72 42 C62 50 46 50 36 42 Z" fill="#dce4f0" ${S} style="transform-origin:56px 44px"/>`).replace('<svg ', '<svg overflow="visible" '), mid, h * 0.380, h * 0.217, p.floor - h * 0.560);
    goose.style.zIndex = '7';
    goose.querySelector('.wing')!.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.700)' }], { duration: 260, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    track(goose, [[4500, { x: -w * 0.500 - h * 0.250, y: -h * 0.300 }, SOFT], [5150, { x: -h * 0.330, y: 0 }], [5750, { x: -h * 0.300, y: h * 0.030, r: 6 }, IN], [6500, { x: w * 0.500 + h * 0.300, y: h * 0.300, r: 0 }]]);
    // Shaft and cable, all the way.
    const carWide = h * 0.300;
    const carTall = h * 0.420;
    const carFoot = p.floor - h * 0.200;
    p.prop('', mid, carWide * 1.120, h * 1.250).style.cssText += `;background:#ffffff40;border-left:3px solid ${L};border-right:3px solid ${L};box-sizing:border-box;z-index:2`;
    p.prop('', mid, 4, h, carFoot - carTall + 4).style.cssText += `;background:${L};z-index:2`;
    // The top. They kept it quiet.
    const garden = p.prop(svg('0 0 400 200', `<path d="M-300 200 V120 H700 V200 Z" fill="#8c9cc4" ${S}/><path d="M-300 122 C-150 98 60 106 200 104 C340 102 560 98 700 122 Z" fill="#7cc45c" ${S}/><path d="M50 108 C54 86 52 74 48 62 M340 106 C338 84 342 70 344 58" fill="none" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M50 108 C54 86 52 74 48 62 M340 106 C338 84 342 70 344 58" fill="none" stroke="#a8743c" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="44" r="31" fill="#4cac54" ${S}/><circle cx="346" cy="40" r="33" fill="#5cbc5c" ${S}/><g fill="#ff6c5c"><circle cx="34" cy="38" r="5"/><circle cx="56" cy="34" r="5"/><circle cx="48" cy="56" r="5"/><circle cx="334" cy="32" r="5"/><circle cx="358" cy="44" r="5"/><circle cx="342" cy="54" r="5"/></g>${[92, 112, 292, 310].map((x, one) => `<path d="M${x} 110 V${88 + (one % 2) * 6}" stroke="#3c8c3c" stroke-width="4"/><circle cx="${x}" cy="${84 + (one % 2) * 6}" r="8" fill="${['#ffb4d0', '#ffe05c', '#fff', '#c8a4f0'][one]!}" ${S}/>`).join('')}`).replace('<svg ', '<svg overflow="visible" '), mid, h * 1.240, h * 0.620, p.floor + h * 0.140);
    garden.style.zIndex = '1';
    track(garden, range(29, (one): Key => { const part = one / 28; return [goes + part * (stops - goes), { y: (ease(part) - 1) * total }]; }));
    // Going up.
    const car = p.prop(`<div style="position:absolute;inset:0;background:#fff4d4;border:4px solid ${L};border-radius:8px 8px 2px 2px;box-sizing:border-box"></div><div style="position:absolute;left:30%;right:30%;top:-9%;height:9%;background:#5c6c94;border:3px solid ${L};box-sizing:border-box"></div>`, mid, carWide, carTall, carFoot);
    car.style.zIndex = '3';
    const rider = carTall * 0.700;
    const cat = p.prop(catSitSvg(0, 'calm').replace(/<\/svg>$/, `<path d="M15 33 C21 38 29 38 35 33 L34 38 C28 42 22 42 16 38 Z" fill="#3c6cb8" stroke="${L}" stroke-width="1.500"/></svg>`), mid, rider * 0.780, rider, carFoot - 4);
    cat.style.zIndex = '3';
    track(cat, [[0, { sy: 1 }], [goes, { sy: 1 }, SOFT], [goes + 300, { sy: 0.930 }, SOFT], [goes + 900, { sy: 1, r: 0 }], [5150, { r: 0 }, SOFT], [5350, { r: -8 }], [5750, { r: -8 }, SOFT], [6050, { r: 8 }, SOFT], [6400, { r: 0 }], [stops, { sy: 1 }, SOFT], [stops + 150, { sy: 1.060 }, SOFT], [stops + 350, { sy: 1 }], [opens + 500, { o: 1 }], [opens + 501, { o: 0 }]]);
    const lights = p.prop(`<svg viewBox="0 0 90 20" aria-hidden="true"><rect x="1" y="1" width="88" height="18" rx="6" fill="${L}"/>${range(5, (one) => `<circle class="lamp" cx="${13 + one * 16}" cy="10" r="5" fill="#ffe05c"/>`).join('')}</svg>`, mid, carWide * 0.560, carWide * 0.124, carFoot - carTall * 0.860);
    lights.style.zIndex = '4';
    lights.querySelectorAll('.lamp').forEach((lamp, index) => { lamp.animate([{ opacity: 0.200 }, { opacity: 1 }], { delay: goes + ((index + 0.600) / 5) * (stops - goes), duration: 200, fill: 'both' }); });
    for (const side of [-1, 1] as const) {
      const door = p.prop('', mid + side * carWide * 0.245, carWide * 0.480, carTall * 0.780, carFoot - 3);
      door.style.cssText += `;background:linear-gradient(120deg, #c4d4e8a0, #ffffffc0 40%, #c4d4e890 60%);border:3px solid ${L};box-sizing:border-box;z-index:4`;
      door.style.transformOrigin = `${side < 0 ? 0 : 100}% 50%`;
      track(door, [[0, { sx: 0.080 }], [300, { sx: 0.080 }, SOFT], [goes - 100, { sx: 1 }], [opens, { sx: 1 }, SOFT], [opens + 450, { sx: 0.080 }]]);
    }
    const out = p.prop(sideSvg(0).replace('<svg ', '<svg style="display:block;width:100%;height:100%" '), mid, rider * 1.050, rider * 0.630, carFoot);
    out.style.zIndex = '5';
    const walk = Math.min(h * 0.420, w * 0.300);
    track(out, [[opens + 500, { o: 0 }], [opens + 501, { o: 1 }], ...range(6, (one): Key => [opens + 650 + one * 150, { x: ((one + 1) / 6) * walk, y: one % 2 ? 0 : -h * 0.010, r: one % 2 ? 2 : -2 }]), [opens + 1500, { sy: 1 }, SOFT], [opens + 1750, { sy: 0.900, r: -4 }, SOFT], [opens + 2050, { sy: 1, r: 0 }]]);
    for (const one of range(3, (index) => index)) { const fly = p.prop(svg('0 0 30 24', `<path d="M15 14 C6 -2 -2 6 6 13 C0 20 10 24 15 14 C24 -2 32 6 24 13 C30 20 20 24 15 14 Z" fill="${['#ffb4d0', '#ffe05c', '#a4dcf4'][one]!}" stroke="${L}" stroke-width="1.800"/>`), mid + walk * (0.700 + one * 0.200), h * 0.055, h * 0.044, carFoot - h * (0.200 + one * 0.050)); fly.style.zIndex = '6'; const at = opens + 700 + one * 200; track(fly, [[at, { o: 0, y: h * 0.050 }], [at + 200, { o: 1 }, SOFT], ...range(4, (step): Key => [at + 600 + step * 350, { x: (step % 2 ? 1 : -1) * h * 0.030, y: -h * 0.020 * step, sx: step % 2 ? 0.500 : 1 }, SOFT])]); }
    p.say('tok', goes - 100, goes + 1200, goes + 2400, goes + 3600, goes + 4800);
    p.say('hum', goes, goes + 2600);
    p.say('honk', 5300);
    p.say('jingle', stops + 200);
    p.voice('trill1', opens + 900);
    p.say('cheep', opens + 1200, opens + 1700);
  }],
  show: { shapes: ['flower', 'star', 'leaf'], colors: ['#7cc45c', '#ffe47c', '#8c9cc4', '#ffb4d0'] },
};
export default day;
