/** Moon Day: the weight goes out of the board, and the tiles bounce off, very slowly, in high arcs; a small step down a ladder, one print in gray dust, and the Earth comes up blue. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catFace, catCoat } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, bottom, width, height } = b.box;
    const [dusts, floats] = [150, 1000];
    const ground = b.view.height;
    for (const tile of b.tiles) {
      const own = b.random();
      const at = dusts + own * 500;
      const dust = cover(tile, `inset:0;border-radius:14%;background:${own < 0.500 ? '#b4b4bc' : '#a4a4b0'}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="${(10 + own * 16).toFixed(1)}" cy="${(26 - own * 12).toFixed(1)}" r="${(5 + own * 4).toFixed(1)}" fill="#8c8c9c" stroke="#d4d4dc" stroke-width="1.600"/><circle cx="${(30 - own * 14).toFixed(1)}" cy="32" r="2.600" fill="#8c8c9c"/></svg>`);
      track(dust, [[at, { o: 0 }], [at + 300, { o: 1 }]]);
      // The top ones find out first. Up, over, down; and up again, nearly as high; there is no hurry in it anywhere.
      const goes = floats + ((tile.y - b.box.top) / height) * 900 + own * 300;
      const side = tile.x < left + width / 2 ? -1 : 1;
      const far = (side < 0 ? tile.x : b.view.width - tile.x) + b.size * 1.500;
      const fall = Math.max(b.size, bottom - tile.y);
      const high = height * (0.240 + own * 0.200);
      const turn = side * (120 + own * 200);
      const total = 5550 - goes;
      const [a, c, d, e] = [goes + total * 0.250, goes + total * 0.550, goes + total * 0.780, 5550];
      track(tile.el, [[goes, { x: 0, y: 0, r: 0 }, OUT], [a, { x: side * far * 0.250, y: -high, r: turn * 0.250 }, IN], [c, { x: side * far * 0.550, y: fall, r: turn * 0.550 }, OUT], [d, { x: side * far * 0.780, y: fall - high * 0.900, r: turn * 0.780 }, IN], [e, { x: side * far, y: fall + (ground - bottom) * 0.100, r: turn }]]);
    }
    b.say('theremin', floats);
    b.say('tok', 3300, 3500, 3750);
    b.say('beam', floats + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('#07070f');
    for (const one of range(phone ? 26 : 54, (index) => index)) { const star = p.prop('', ((one * 0.755 + 0.030) % 1) * w, 2 + (one % 3), 2 + (one % 3), p.floor - h * (0.300 + ((one * 0.570) % 1) * 0.680)); star.style.cssText += ';background:#fff;border-radius:50%'; }
    const [opens, down, prints, rises] = [500, 1000, 4600, 5400];
    const span = Math.min(w, h * 1.400);
    // It comes up over the edge, blue. Everybody one knows is on it.
    const size = h * (phone ? 0.280 : 0.340);
    const earth = p.prop(`<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="d0720-earth"><circle cx="50" cy="50" r="40"/></clipPath></defs><circle cx="50" cy="50" r="47" fill="#58acf8" opacity="0.250"/><circle cx="50" cy="50" r="40" fill="#2c7cdc"/><g clip-path="url(#d0720-earth)"><path d="M18 30 C28 18 44 20 48 30 C54 36 44 44 38 46 C40 56 30 60 26 50 C20 46 12 40 18 30 Z M56 54 C64 46 80 50 84 60 C80 74 68 84 60 76 C54 70 50 60 56 54 Z M60 14 C70 14 80 24 78 32 C70 34 60 28 60 14 Z" fill="#4cb45c"/><path d="M6 40 C24 34 34 42 52 38 M40 66 C54 60 70 66 92 60 M20 74 C34 70 44 78 58 74 M50 20 C62 24 72 18 88 24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.900"/><path d="M50 4 C100 10 100 90 50 96 C80 76 80 24 50 4 Z" fill="#081438" opacity="0.550"/></g></svg>`, mid + span * (phone ? 0.230 : 0.260), size, size, p.floor - h * (phone ? 0.560 : 0.480));
    track(earth, [[rises, { y: h * 0.640, r: -20 }, OUT], [rises + 3200, { y: 0, r: 0 }, SOFT], [9950, { y: -h * 0.010, r: 3 }]]);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V36 C60 14 110 34 170 26 C240 14 290 38 340 22 C364 16 386 24 400 30 V100 Z" fill="#8c8c98"/><path d="M0 100 V62 C70 44 150 62 220 52 C290 42 350 60 400 50 V100 Z" fill="#b0b0bc"/></svg>', mid, w, h * 0.360).style.zIndex = '2';
    for (const [x, y, wide] of [[-0.420, 0.080, 0.180], [0.440, 0.190, 0.140], [0.180, 0.020, 0.160], [-0.120, 0.215, 0.090]] as const) p.prop(svg('0 0 100 30', '<ellipse cx="50" cy="15" rx="47" ry="12" fill="#84848f"/><path d="M4 16 C14 28 86 28 96 16" fill="none" stroke="#d8d8e0" stroke-width="3.400" stroke-linecap="round"/>'), mid + span * x, h * wide, h * wide * 0.300, p.floor - h * y).style.zIndex = '3';
    const shipX = mid - span * (phone ? 0.200 : 0.250);
    const shipTall = h * 0.620;
    const shipFoot = p.floor - h * 0.130;
    const ship = p.prop(svg('0 0 200 190', `<path d="M52 96 L16 170 M148 96 L184 170 M62 100 L50 172 M138 100 L150 172" stroke="#c89c3c" stroke-width="7" stroke-linecap="round"/><path d="M4 170 H30 V177 H4 Z M170 170 H196 V177 H170 Z M40 172 H62 V179 H40 Z M138 172 H160 V179 H138 Z" fill="#dcdce4" stroke="#4c4c58" stroke-width="2.600" stroke-linejoin="round"/><path d="M42 84 H158 L148 122 H52 Z" fill="#e8b84c" stroke="#5c4410" stroke-width="3" stroke-linejoin="round"/><path d="M54 90 L66 116 M78 88 L84 118 M122 88 L116 118 M146 90 L134 116" stroke="#b8862c" stroke-width="3"/><path d="M60 40 L78 20 H122 L142 40 L148 84 H52 Z" fill="#dcdce8" stroke="#4c4c5c" stroke-width="3" stroke-linejoin="round"/><path d="M68 42 H92 L86 62 Z M132 42 H108 L114 62 Z" fill="#2c3450" stroke="#4c4c5c" stroke-width="2.600" stroke-linejoin="round"/><path d="M88 66 H112 V84 H88 Z" fill="#24242c" stroke="#4c4c5c" stroke-width="2.600"/><path d="M100 20 V6 M88 6 C92 14 108 14 112 6" fill="none" stroke="#dcdce8" stroke-width="3.400" stroke-linecap="round"/><path d="M92 122 L90 170 M110 122 L112 170" stroke="#e8e8f0" stroke-width="3.400"/>${range(6, (one) => `<path d="M${92 - one * 0.300} ${128 + one * 7.500} H${110 + one * 0.300}" stroke="#e8e8f0" stroke-width="2.600"/>`).join('')}`), shipX, shipTall * 1.053, shipTall, shipFoot);
    ship.style.zIndex = '4';
    const lamp = p.prop('', shipX + shipTall * 0.003, shipTall * 0.120, shipTall * 0.090, shipFoot - shipTall * 0.560);
    lamp.style.cssText += ';background:#ffe8a0;z-index:5;border-radius:3px';
    track(lamp, [[opens, { o: 0 }], [opens + 200, { o: 1 }]]);
    const coat = catCoat(MOWZER);
    const suit = (wave: boolean) => svg('0 0 70 90', `<path d="M20 74 V84 M44 74 V84" stroke="#6c7080" stroke-width="17" stroke-linecap="round"/><path d="M20 72 V83 M44 72 V83" stroke="#f4f4fa" stroke-width="12" stroke-linecap="round"/><path d="M12 87 H28 M37 87 H53" stroke="#6c7080" stroke-width="6" stroke-linecap="round"/><path d="M8 40 H18 V68 H8 Z" fill="#c8ccd8" stroke="#6c7080" stroke-width="2.600"/><path d="M16 46 C16 38 48 38 50 46 L52 74 H13 Z" fill="#f4f4fa" stroke="#6c7080" stroke-width="2.800" stroke-linejoin="round"/><path d="M26 56 H40 V65 H26 Z" fill="#58acf0" stroke="#6c7080" stroke-width="2"/><path d="M17 49 L7 62 ${wave ? 'M48 49 L62 32' : 'M48 49 L58 62'}" stroke="#6c7080" stroke-width="13" stroke-linecap="round"/><path d="M17 49 L7 62 ${wave ? 'M48 49 L62 32' : 'M48 49 L58 62'}" stroke="#f4f4fa" stroke-width="8" stroke-linecap="round"/><circle cx="32" cy="24" r="22" fill="#f4f4fa" stroke="#6c7080" stroke-width="2.800"/>${catFace(33, 26, 13, coat, 'happy')}<circle cx="32" cy="24" r="18.500" fill="#a8d8fc" opacity="0.250"/><path d="M19 17 C22 11 27 8 33 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`);
    const tall = h * (phone ? 0.230 : 0.260);
    const land = p.floor - h * 0.090;
    const door = shipFoot - shipTall * 0.360;
    const climbs = 6;
    const foot = p.prop(suit(false), shipX, tall * 0.780, tall, land);
    foot.style.zIndex = '6';
    const rungs = range(climbs, (one): Key[] => { const at = down + one * 430; const part = (one + 1) / climbs; return [[at + 60, {}, SOFT], [at + 330, { y: (door - land) * (1 - part) - (one === climbs - 1 ? h * 0.050 : 0), r: one % 2 ? 4 : -4 }]]; }).flat();
    // The last rung is higher than it was at home. A long look. Then the smallest step there is.
    track(foot, [[opens + 100, { y: door - land, o: 0 }], [opens + 300, { o: 1 }], ...rungs, [prints - 550, { y: -h * 0.050, r: 0 }, IN], [prints, { x: h * 0.030, y: 0 }, OUT], [prints + 160, { sy: 0.920 }, SOFT], [prints + 320, { sy: 1 }, OUT], [prints + 1100, { x: h * 0.160, y: -h * 0.130, r: 8 }, IN], [prints + 1900, { x: h * 0.290, y: h * 0.020, r: 0, o: 1 }], [prints + 1901, { o: 0 }]]);
    const waver = p.prop(suit(true), shipX + h * 0.290, tall * 0.780, tall, land + h * 0.020);
    waver.style.zIndex = '6';
    track(waver, [[prints + 1900, { o: 0 }], [prints + 1901, { o: 1, sy: 0.920 }, SOFT], [prints + 2100, { sy: 1 }], ...range(8, (one): Key => [prints + 2300 + one * 380, { r: one % 2 ? 5 : -4 }, SOFT])]);
    const print = p.prop(svg('0 0 60 34', '<ellipse cx="30" cy="22" rx="15" ry="9" fill="#5c5c6c"/><ellipse cx="11" cy="14" rx="6" ry="4.500" fill="#5c5c6c"/><ellipse cx="23" cy="7" rx="6" ry="4.500" fill="#5c5c6c"/><ellipse cx="38" cy="7" rx="6" ry="4.500" fill="#5c5c6c"/><ellipse cx="50" cy="14" rx="6" ry="4.500" fill="#5c5c6c"/><path d="M15 26 C20 34 40 34 45 26" fill="none" stroke="#dcdce4" stroke-width="2.400" stroke-linecap="round"/>'), shipX + h * 0.030, h * 0.110, h * 0.062, land + h * 0.030);
    print.style.zIndex = '5';
    track(print, [[prints, { o: 0 }], [prints + 40, { o: 1 }]]);
    for (const one of range(10, (index) => index)) { const angle = Math.PI * (0.060 + (one / 9) * 0.880); const speck = p.prop('', shipX + h * 0.030, h * 0.014, h * 0.014, land); speck.style.cssText += ';background:#d0d0dc;border-radius:50%;z-index:7'; track(speck, [[prints - 1, { o: 0 }], [prints, { o: 1 }, OUT], [prints + 700, { x: Math.cos(angle) * h * 0.130, y: -Math.sin(angle) * h * 0.090 }, IN], [prints + 1500, { x: Math.cos(angle) * h * 0.190, y: h * 0.015, o: 1 }], [prints + 1600, { o: 0 }]]); }
    p.say('clank', opens);
    p.say('tok', ...range(climbs, (one) => down + 330 + one * 430));
    p.say('stamp', prints);
    p.say('theremin', rises);
    p.say('hum', rises + 800);
    p.voice('meow4', rises + 1500, 0.900);
  }],
  show: { shapes: ['star', 'dot', 'paw'], colors: ['#58acf8', '#b0b0bc', '#e8b84c', '#ffffff'] },
};
export default day;
