/** Rocky Road Day: a road roller bumps over the tiles and leaves a lumpy brown street; an ice cream truck drives on a road of ice cream, and the potholes are the best part. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

const BROWN = '#6a4028';
const DARK = '#3c2010';
/** What lies in it: a marshmallow, a nut, a piece of chocolate; each about 0, 0. */
const LUMPS = [
  '<path d="M-8 -5 C-8 -9 8 -9 8 -5 V5 C8 9 -8 9 -8 5 Z" fill="#fff4f0" stroke="#b08c84" stroke-width="1.600"/><path d="M-8 -5 C-8 -1 8 -1 8 -5" fill="none" stroke="#d8bcb4" stroke-width="1.400"/>',
  '<path d="M-9 3 C-8 -7 4 -9 9 -4 C9 4 -2 8 -9 3 Z" fill="#d89c54" stroke="#6a3c10" stroke-width="1.600"/><path d="M-5 2 C-2 -3 3 -5 7 -4" fill="none" stroke="#6a3c10" stroke-width="1.200"/>',
  '<path d="M-7 -6 L6 -8 L9 4 L-4 8 Z" fill="#442010" stroke="#200c04" stroke-width="1.600" stroke-linejoin="round"/><path d="M-5 -4 L4 -5" stroke="#8a5c40" stroke-width="1.600" stroke-linecap="round"/>',
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const passes = b.rows > b.cols * 1.200 ? 4 : 3;
    const band = height / passes;
    const [start, end] = [350, 4250];
    const each = (end - start) / passes;
    const wide = Math.min(width * 0.460, band * 1.350);
    const tall = wide * 0.700;
    const reach = width / 2 + wide * 0.700;
    // One lane one way, the next lane back, as roads are made.
    const roller = b.prop(svg('0 0 130 91', `<path d="M30 58 V20 H70 L78 44 H96" fill="none" stroke="#7a5408" stroke-width="6" stroke-linejoin="round"/><path d="M24 16 H78" stroke="#7a5408" stroke-width="7" stroke-linecap="round"/><path d="M8 46 H84 L90 70 H8 Z" fill="#ffc02c" stroke="#5c3c04" stroke-width="2.800" stroke-linejoin="round"/><path d="M14 54 H30 M14 60 H30" stroke="#5c3c04" stroke-width="2.200"/><path d="M72 58 L104 62" stroke="#5c3c04" stroke-width="8" stroke-linecap="round"/><g transform="translate(38 14) scale(0.620)">${catSitSvg(1, 'happy').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}<path d="M9 14 C9 -2 41 -2 41 14 Z" fill="#ff7a2c" stroke="#6a2c08" stroke-width="2"/><path d="M5 14 H45" stroke="#6a2c08" stroke-width="3" stroke-linecap="round"/></g><path d="M36 58 H84 V70 H36 Z" fill="#ffc02c" stroke="#5c3c04" stroke-width="2.400"/><circle cx="28" cy="72" r="17" fill="#3c3c44" stroke="#17171c" stroke-width="2.600"/><circle cx="28" cy="72" r="7" fill="#ffc02c"/><g class="drum" style="transform-origin:104px 66px"><circle cx="104" cy="66" r="23.500" fill="#a4a8b4" stroke="#3c404c" stroke-width="3"/><circle cx="104" cy="66" r="5" fill="#3c404c"/><path d="M104 48 V56 M104 76 V84 M86 66 H94 M114 66 H122" stroke="#5c606c" stroke-width="3" stroke-linecap="round"/></g>`), 0, 0, wide, tall);
    roller.style.zIndex = '7';
    const keys: Key[] = [];
    for (const pass of range(passes, (one) => one)) {
      const way = pass % 2 ? -1 : 1;
      const y = top + (pass + 0.500) * band - tall * 0.060;
      const at = start + pass * each;
      keys.push([at, { x: b.mid.x - way * reach, y, sx: way, r: 0 }], ...range(8, (one): Key => [at + ((one + 1) / 9) * each * 0.960, { x: b.mid.x + way * reach * (((one + 1) / 9) * 2 - 1), y: y - (one % 2 ? 0 : tall * 0.050), r: one % 2 ? 2 : -2 }]), [at + each * 0.960, { x: b.mid.x + way * reach, y, r: 0 }]);
    }
    track(roller, keys);
    roller.querySelector('.drum')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 620, iterations: Infinity });
    const leaves = 4450;
    for (const tile of b.tiles) {
      const pass = Math.min(passes - 1, Math.floor((tile.y - top) / band));
      const way = pass % 2 ? -1 : 1;
      const at = start + pass * each + ((way * tile.dx + reach - wide * 0.300) / (reach * 2)) * each * 0.960;
      const lump = (tile.row * 7 + tile.col * 13 + ((tile.row * tile.col + tile.row) % 7) * 3) % 5;
      const road = cover(tile, `inset:-1.500px;background:radial-gradient(circle at ${20 + b.random() * 60}% ${20 + b.random() * 60}%, #8a5a3c, ${BROWN} 60%)`, lump < 3 ? `<svg viewBox="-13 -13 26 26" style="position:absolute;inset:4%;width:92%;height:92%;overflow:visible"><g transform="rotate(${(tile.row * 47 + tile.col * 91) % 360})">${LUMPS[lump]!}</g></svg>` : '');
      track(road, [[at, { o: 0 }], [at + 50, { o: 1 }]]);
      const kick = Math.max(40, at - 90);
      // Then off we go: the street slides away under us, and jolts.
      track(tile.el, [[kick, { y: 0, s: 1 }, OUT], [kick + 60, { y: -b.size * 0.200, r: way * 8 }, IN], [kick + 150, { y: 0, r: 0, sy: 0.850 }, OUT], [kick + 260, { sy: 1 }], [leaves, { x: 0, y: 0 }, IN], ...range(6, (one): Key => [leaves + (one + 1) * 170, { x: -b.view.width * 1.050 * ((one + 1) / 6) ** 1.500, y: one % 2 ? 0 : -b.size * 0.180 }])]);
    }
    b.say('rumble', start + 100, start + each + 100, start + each * 2 + 100);
    b.say('crackle', start + 500, start + each + 600, start + each * 2 + 500);
    b.say('horn', start + each * 0.800);
    b.say('whoosh', leaves + 300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#9cdcf4, #ffeef4 80%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const roadTall = h * 0.240;
    const roadTop = p.floor - roadTall;
    const holes = 3;
    const gap = Math.max(w * 0.900, h * 0.800);
    const size = Math.min(h * 0.560, w * 0.640);
    const spoonX = mid + size * 0.420;
    const [drive, stay] = [1300, 1000];
    const reached = range(holes, (one) => 700 + drive + one * (drive + stay));
    // Hills that have been served.
    const land = p.prop(range(7, (one) => { const wide = h * 0.520; const color = ['#ffb4c8', '#fff0c8', '#c0e8b8', '#d8b8e8'][one % 4]!; return `<div style="position:absolute;left:${(one * wide * 0.860).toFixed(0)}px;bottom:0;width:${wide.toFixed(0)}px;height:${(wide * (0.520 + (one % 3) * 0.090)).toFixed(0)}px">${svg('0 0 100 60', `<path d="M2 60 C0 22 24 2 50 2 C76 2 100 22 98 60 Z" fill="${color}" stroke="#00000028" stroke-width="1.500"/><path d="M22 20 C30 12 38 9 46 8" fill="none" stroke="#ffffffb0" stroke-width="5" stroke-linecap="round"/><path d="M60 24 l6 3 M34 34 l5 -3 M72 42 l5 2" stroke="#e8507c" stroke-width="2.500" stroke-linecap="round"/>`).replace('<svg ', '<svg preserveAspectRatio="none" style="display:block;width:100%;height:100%" ')}</div>`; }).join(''), mid, w, h * 0.500, roadTop + h * 0.020);
    // The road goes by; the truck stays where we can see it.
    const long = gap * (holes + 1.500) + w;
    const units = Math.round((long / roadTall) * 100);
    const holeAt = (one: number) => spoonX + gap * (one + 1);
    const lumps = range(Math.round(units / 26), (one) => { const x = one * 26 + ((one * 7) % 11); const y = 20 + ((one * 37) % 70); return `<g transform="translate(${x} ${y}) rotate(${(one * 67) % 360}) scale(${0.900 + (one % 3) * 0.150})">${LUMPS[(one * 7) % 3]!}</g>`; }).join('');
    const pits = range(holes, (one) => { const x = (holeAt(one) / roadTall) * 100; return `<ellipse cx="${x.toFixed(0)}" cy="34" rx="40" ry="17" fill="${DARK}" stroke="#8a5a3c" stroke-width="3"/><path d="M${(x - 32).toFixed(0)} 38 C${(x - 14).toFixed(0)} 26 ${(x + 14).toFixed(0)} 26 ${(x + 32).toFixed(0)} 38 C${(x + 18).toFixed(0)} 52 ${(x - 18).toFixed(0)} 52 ${(x - 32).toFixed(0)} 38 Z" fill="#ffc4d4" stroke="#c0587c" stroke-width="2"/>`; }).join('');
    const road = p.prop(`<svg viewBox="0 0 ${units} 100" aria-hidden="true"><path d="M0 8 C${range(Math.ceil(units / 80), (one) => `${one * 80 + 26} ${one % 2 ? 12 : 2} ${one * 80 + 54} ${one % 2 ? 2 : 12} ${one * 80 + 80} 8`).join(' ')} V100 H0 Z" fill="${BROWN}" stroke="${DARK}" stroke-width="3"/>${lumps}${pits}</svg>`, long / 2, long, roadTall);
    const roadKeys: Key[] = [[700, { x: 0 }, SOFT]];
    const landKeys: Key[] = [[700, { x: 0 }, SOFT]];
    for (const [index, at] of reached.entries()) {
      roadKeys.push([at, { x: -gap * (index + 1) }], [at + stay, {}, SOFT]);
      landKeys.push([at, { x: -h * 0.160 * (index + 1) }], [at + stay, {}, SOFT]);
    }
    track(road, [...roadKeys, [9900, { x: -gap * (holes + 0.800) }]]);
    track(land, [...landKeys, [9900, { x: -h * 0.160 * (holes + 0.800) }]]);
    const coat = catCoat(5);
    const seller = catSitSvg(5, 'happy', 'up', { front: 'left', tail: false }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const truck = p.prop(svg('0 0 140 100', `<path d="M6 18 H98 C104 18 106 20 106 26 V44 H124 C130 44 134 52 135 62 V84 H6 Z" fill="#ffe4ee" stroke="#8a3c5c" stroke-width="2.800" stroke-linejoin="round"/><path d="M6 64 H135 V84 H6 Z" fill="#ff8cb0" stroke="#8a3c5c" stroke-width="2.400"/><path d="M109 48 H122 C126 48 128 54 129 61 H109 Z" fill="#c4ecf8" stroke="#8a3c5c" stroke-width="2"/><path d="M22 30 H86 V60 H22 Z" fill="#6c3c54"/><g transform="translate(36 27) scale(0.560)">${seller}</g><path d="M18 58 H90 V64 H18 Z" fill="#fff" stroke="#8a3c5c" stroke-width="2"/><path d="M16 20 H92 L96 32 C92 37 86 37 82 32 C78 37 72 37 68 32 C64 37 58 37 54 32 C50 37 44 37 40 32 C36 37 30 37 26 32 C22 37 16 37 12 32 Z" fill="#fff" stroke="#8a3c5c" stroke-width="2" stroke-linejoin="round"/><path d="M26 20 L26 32 C30 37 36 37 40 32 V20 Z M54 20 V32 C58 37 64 37 68 32 V20 Z M80 20 L82 32 C86 37 92 37 96 32 L92 20 Z" fill="#ff8cb0" stroke="#8a3c5c" stroke-width="1.600" stroke-linejoin="round"/>${[30, 108].map((x) => `<circle cx="${x}" cy="86" r="12.500" fill="#3c3440"/><circle cx="${x}" cy="86" r="5.500" fill="#ffe4ee"/>`).join('')}`), mid - size * 0.100, size, size * 0.714, roadTop + h * 0.060);
    truck.style.zIndex = '5';
    // On the roof stands a cone, and it has room.
    const coneTall = size * 0.240;
    const roof = roadTop + h * 0.060 - size * 0.714 * 0.820;
    const coneX = mid - size * 0.300;
    const sign = p.prop(svg('0 0 60 70', '<path d="M6 4 H54 L36 68 H24 Z" fill="#e8b060" stroke="#7a4c14" stroke-width="2.600" stroke-linejoin="round"/><path d="M12 24 L42 50 M10 8 L46 36 M26 4 L50 22 M48 24 L18 50 M50 8 L14 36 M34 4 L10 22" stroke="#b07c30" stroke-width="1.800"/>'), coneX, coneTall * 0.857, coneTall, roof);
    const jolts: Key[] = [];
    for (const at of [700, ...reached.map((one) => one + stay)]) if (at < 9400) jolts.push(...range(6, (one): Key => [at + 100 + one * 190, { y: one % 2 ? 0 : -h * 0.012, r: one % 2 ? 0.800 : -0.800 }]), [at + 1240, { y: 0, r: 0 }]);
    for (const thing of [truck, sign]) track(thing, [[600, { y: 0, r: 0 }], ...jolts]);
    // The spoon has a very long handle. It was made for this.
    const spoonTall = size * 0.620;
    const pitY = roadTop + roadTall * 0.340;
    const handX = mid - size * 0.100 + size * 0.080;
    const spoon = p.prop(svg('0 0 40 150', `<path d="M20 6 V112" stroke="#5c6474" stroke-width="7" stroke-linecap="round"/><path d="M20 6 V112" stroke="#d4dce8" stroke-width="3.600" stroke-linecap="round"/><path d="M7 116 H33 C33 136 27 146 20 146 C13 146 7 136 7 116 Z" fill="#d4dce8" stroke="#5c6474" stroke-width="2.600" stroke-linejoin="round"/>`), spoonX, spoonTall * 0.267, spoonTall, pitY + spoonTall * 0.050);
    spoon.style.zIndex = '7';
    spoon.style.transformOrigin = '50% 6%';
    const rest = { x: handX - spoonX, y: -spoonTall * 0.300, r: -100 };
    const spoonKeys: Key[] = [[600, { ...rest, o: 0 }]];
    const scoopSize = coneTall * 0.880;
    const COLORS = ['#ffb4c8', '#fff0c8', '#8a5a3c'];
    for (const [index, at] of reached.entries()) {
      spoonKeys.push([at - 200, { ...rest, o: 0 }], [at - 150, { o: 1 }, OUT], [at + 130, { x: 0, y: -spoonTall * 0.240, r: 0 }, IN], [at + 300, { y: 0 }, SOFT], [at + 420, { r: -14 }, SOFT], [at + 540, { r: 0 }, OUT], [at + 760, { x: (coneX - spoonX) * 0.500, y: -spoonTall * 0.560, r: 96 }, SOFT], [at + 900, { o: 1 }], [at + 1000, { o: 0 }]);
      const y = roof - coneTall * (0.920 + index * 0.420);
      const ball = p.prop(svg('0 0 60 56', `<path d="M5 34 C2 14 14 3 30 3 C46 3 58 14 55 34 C58 46 48 44 44 48 C40 55 34 46 30 50 C24 56 20 46 15 49 C8 50 2 44 5 34 Z" fill="${COLORS[index]!}" stroke="#6a3c30" stroke-width="2.400" stroke-linejoin="round"/><g transform="translate(20 22) scale(0.550)">${LUMPS[0]!}</g><g transform="translate(40 30) scale(0.550)">${LUMPS[1]!}</g><g transform="translate(36 13) scale(0.450)">${LUMPS[2]!}</g>`), coneX, scoopSize, scoopSize * 0.933, y);
      ball.style.zIndex = '6';
      track(ball, [[at + 600, { x: (spoonX - coneX) * 0.900, y: -h * 0.040, s: 0.500, o: 0 }], [at + 610, { o: 1 }, OUT], [at + 800, { x: (spoonX - coneX) * 0.350, y: -h * 0.130, s: 0.900 }, IN], [at + 1000, { x: 0, y: 0, s: 1, sy: 0.800 }, OUT], [at + 1120, { sy: 1.060 }, SOFT], [at + 1240, { sy: 1 }], ...jolts.filter(([when]) => when > at + 1250)]);
      p.say('squeak', at + 330);
      p.say('pop', at + 1000);
    }
    track(spoon, spoonKeys);
    // The paw that holds it shows only while there is something to hold.
    const arm = p.prop(`<svg viewBox="0 0 50 64" aria-hidden="true">${catArm(coat, sitShoulder(1), [50, 40])}</svg>`, mid - size * 0.100 + (36 + 25 * 0.560 - 70) / 140 * size, size * 0.560 * 50 / 140, size * 0.560 * 64 / 140, roof + size * (27 + 64 * 0.560) / 140 - size * 0.129);
    arm.style.zIndex = '6';
    track(arm, [[600, { o: 0 }], ...reached.flatMap((at): Key[] => [[at - 151, { o: 0 }], [at - 150, { o: 1 }], [at + 950, { o: 1 }], [at + 1000, { o: 0 }]])]);
    // At the end somebody is on the roof, and the cone is seen to.
    const guest = p.prop(catSitSvg(0, 'happy'), coneX + size * 0.270, size * 0.234, size * 0.300, roof + 2);
    guest.style.zIndex = '6';
    track(guest, [[8500, { y: h * 0.300, o: 0 }], [8501, { o: 1 }, OUT], [8800, { y: -h * 0.060 }, IN], [8950, { y: 0 }, SOFT], [9250, { r: -14 }, SOFT], [9500, { r: -6 }, SOFT], [9800, { r: -14 }]]);
    p.say('jingle', 800, 3200, 5500, 7800);
    p.say('rumble', 1000, 3300, 5600);
    p.voice('trill2', reached[0]! + 300);
    p.voice('meow1', 8800);
    p.voice('purr', 9100);
  }],
  show: { shapes: ['dot', 'heart', 'paw'], colors: ['#6a4028', '#ffb4c8', '#fff4f0', '#d89c54'] },
};
export default day;
