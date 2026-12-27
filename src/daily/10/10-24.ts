/** United Nations Day: chairs are drawn up round a table, the tiles take their seats, and the table is cleared; hands of every color hold a net under the globe, and it lands softly. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#28385c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const TONES = ['#e8645c', '#f0a43c', '#fcd45c', '#74b85c', '#4cb4b4', '#5c8cd8', '#a47cd0', '#f08cac'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [lays, chairs, seats, talks, ends] = [80, 500, 900, 3300, 4400];
    // Round, so that nobody sits at the head of it. Somebody thought of that.
    const wide = Math.min(b.view.width * 0.980, width * 1.150);
    const radius = Math.min(wide / 2, height * 0.480);
    const tableR = radius * 0.500;
    const wood = b.prop(svg('0 0 200 200', `<circle cx="100" cy="100" r="96" fill="#c8905c" ${S}/><circle cx="100" cy="100" r="84" fill="#dca870" stroke="#a8703c" stroke-width="2.400"/><path d="M40 70 C80 60 120 62 160 72 M30 104 C80 94 124 98 170 108 M46 140 C86 130 120 134 152 142" fill="none" stroke="#c8905c" stroke-width="3.400" stroke-linecap="round"/>`), b.mid.x, b.mid.y, tableR * 2);
    wood.style.zIndex = '5';
    track(wood, [[lays, { s: 0 }, OUT], [lays + 380, { s: 1.080 }, SOFT], [lays + 520, { s: 1 }], [ends + 100, { s: 1, r: 0 }, IN], [ends + 700, { s: 0, r: 200 }]]);
    const rings = [{ far: 0.660, count: 14 }, { far: 0.900, count: 20 }];
    const places = rings.flatMap(({ far, count }, ring) => range(count, (one) => { const angle = ((one + ring * 0.500) / count) * Math.PI * 2 - Math.PI / 2; return { angle, far, x: Math.cos(angle) * radius * far, y: Math.sin(angle) * radius * far }; }));
    const cs = radius * 0.190;
    for (const [one, place] of places.entries()) {
      const chair = b.prop(svg('0 0 40 40', `<path d="M6 12 H34 V36 H6 Z" fill="${TONES[(one * 3) % 8]!}" ${S}/><path d="M4 4 H36 V13 H4 Z" fill="${TONES[(one * 3) % 8]!}" ${S}/>`), b.mid.x + place.x, b.mid.y + place.y, cs * 1.250);
      chair.style.zIndex = '3';
      const turn = (place.angle * 180) / Math.PI + 90;
      const at = chairs + one * 26;
      const [ox, oy] = [Math.cos(place.angle) * b.view.width * 0.700, Math.sin(place.angle) * b.view.height * 0.600];
      track(chair, [[at, { x: ox, y: oy, r: turn, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 420, { x: 0, y: 0 }], [ends + 250, { x: 0, y: 0 }, IN], [ends + 850 + (one % 5) * 40, { x: ox, y: oy }], [ends + 1100, { o: 0 }]]);
    }
    const count = b.tiles.length;
    const around = [...b.tiles].map((tile) => ({ tile, turn: Math.atan2(tile.dy, tile.dx) })).sort((one, two) => one.turn - two.turn);
    for (const [index, { tile }] of around.entries()) {
      const place = places[(index * 5) % places.length]!;
      const own = b.random();
      const at = seats + (index / count) * 1500;
      const [x, y] = [b.mid.x + place.x - tile.x, b.mid.y + place.y - tile.y];
      const turn = (place.angle * 180) / Math.PI + 90;
      const nod = talks + ((index * 0.618) % 1) * 500;
      const [ox, oy] = [Math.cos(place.angle) * b.view.width * 0.750, Math.sin(place.angle) * b.view.height * 0.650];
      track(tile.el, [[at, { x: 0, y: 0, r: 0, s: 1 }, OUT], [at + 200, { y: -b.size * 0.300, s: 1.050 }, SOFT], [at + 700, { x, y, r: Math.abs(turn) > 180 ? turn - 360 : turn, s: Math.min(0.900, (cs * 0.900) / b.size) }], [Math.max(at + 701, nod), { sy: 1 }], [Math.max(at + 780, nod + 140), { sy: 1.200 }], [Math.max(at + 860, nod + 280), { sy: 1 }], [ends + 200, { x, y }, IN], [ends + 800 + own * 160, { x: x + ox, y: y + oy }], [ends + 1100, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    // What was agreed. It is short, for once.
    const paper = b.prop(svg('0 0 60 60', `<path d="M10 4 H50 V56 H10 Z" fill="#fff" ${S}/><path d="M18 16 H42 M18 25 H42 M18 34 H34" stroke="#8c9cbc" stroke-width="3.400" stroke-linecap="round"/><path d="M28 46 L34 51 L44 40" fill="none" stroke="#74b85c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`), b.mid.x, b.mid.y, tableR * 0.800);
    paper.style.zIndex = '6';
    track(paper, [[talks - 500, { s: 0, r: -30 }, OUT], [talks - 250, { s: 1.100, r: 6 }, SOFT], [talks - 100, { s: 1, r: 0 }], ...range(4, (one): Key => [talks + 200 + one * 230, { r: (one + 1) * 90 }, SOFT]), [ends + 100, {}, IN], [ends + 600, { s: 0, r: 500 }]]);
    b.say('stomp', lays + 380);
    b.say('scuttle', chairs + 100, chairs + 600);
    b.say('tok', ...range(9, (one) => seats + 700 + one * 170));
    b.say('stamp', talks);
    b.say('swish', ends + 300);
    b.voice('person', talks + 300, 1, 0.250);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#1c2c64, #4c74b4 60%, #a4ccec)');
    for (const one of range(phone ? 22 : 46, (index) => index)) p.prop('<svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.500" fill="#fff"/></svg>', ((one * 0.755) % 1) * w, h * 0.012, h * 0.012, p.floor - h * (0.450 + ((one * 0.570) % 1) * 0.550)).style.zIndex = '1';
    const [arrive, falls, lands, glows] = [500, 2600, 4000, 6200];
    // Nobody there can hold it. That was never the plan.
    const span = Math.min(w * 1.020, h * 1.500);
    const netY = p.floor - h * 0.330;
    const deep = h * 0.200;
    const NET = (sag: number) => { const n = 13; const lines: string[] = []; const y = (x: number, row: number) => 10 + row * 13 + (1 - (x * 2 - 1) ** 2) * sag * (1 - row * 0.080); for (const row of range(3, (index) => index)) lines.push(`M${range(n + 1, (one) => `${((one / n) * 300).toFixed(1)} ${y(one / n, row).toFixed(1)}`).join(' L')}`); for (const one of range(n, (index) => index)) for (const row of range(2, (index) => index)) lines.push(`M${((one / n) * 300).toFixed(1)} ${y(one / n, row).toFixed(1)} L${(((one + 1) / n) * 300).toFixed(1)} ${y((one + 1) / n, row + 1).toFixed(1)} M${(((one + 1) / n) * 300).toFixed(1)} ${y((one + 1) / n, row).toFixed(1)} L${((one / n) * 300).toFixed(1)} ${y(one / n, row + 1).toFixed(1)}`); return `<path d="${lines.join(' ')}" fill="none" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><path d="${lines.join(' ')}" fill="none" stroke="#fff4d4" stroke-width="2.400" stroke-linejoin="round"/>`; };
    const nets = [4, 34, 58, 44].map((sag) => { const net = p.prop(`<svg viewBox="0 0 300 100" preserveAspectRatio="none" overflow="visible" aria-hidden="true">${NET(sag)}</svg>`, mid, span, deep * 1.500, netY + deep * 1.350); net.style.zIndex = '4'; return net; });
    const plan: readonly (readonly [number, number])[] = [[0, 0], [lands, 1], [lands + 130, 2], [lands + 420, 1], [lands + 620, 0], [lands + 900, 1], [lands + 1050, 2], [lands + 1250, 3]];
    for (const [one, net] of nets.entries()) {
      const keys: Key[] = one === 0 ? [[arrive, { y: h * 0.500, o: 1 }, OUT], [arrive + 900, { y: 0 }]] : [[0, { o: 0 }]];
      for (const [index, [at, which]] of plan.entries()) { if (!index) continue; const before = plan[index - 1]![1]; if (which === one) keys.push([at, { o: 0 }], [at + 1, { o: 1 }]); else if (before === one) keys.push([at, { o: 1 }], [at + 1, { o: 0 }]); }
      track(net, keys);
    }
    // Everybody's hands. Some are paws. It was never asked who is meant by everybody.
    const skins = ['#8c5838', '#f4c8a4', '#c88c5c', '#5c3c2c', '#fce0c4', '#a87048', '#e4ac7c', '#744830'];
    const HAND = (skin: string, sleeve: string) => `<path d="M14 150 L18 74 H50 L56 150 Z" fill="${sleeve}" ${S}/><path d="M17 74 H51 V86 H16 Z" fill="#fff" ${S}/><path d="M22 76 C14 62 12 48 14 34 C14 26 22 26 23 34 L24 42 L24 20 C24 12 33 12 33 20 L34 40 L36 18 C37 10 45 11 45 19 L44 42 C52 36 58 34 62 38 C60 48 54 62 48 76 Z" fill="${skin}" ${S}/>`;
    const PAW = (fur: string, sleeve: string) => `<path d="M14 150 L18 74 H50 L56 150 Z" fill="${sleeve}" ${S}/><path d="M17 74 H51 V86 H16 Z" fill="#fff" ${S}/><path d="M20 76 C8 62 8 42 14 34 C16 24 26 22 29 29 C32 20 42 20 45 29 C52 26 58 34 56 44 C58 58 54 68 48 76 Z" fill="${fur}" ${S}/><path d="M28 52 C30 44 42 44 43 52 C42 60 30 60 28 52 Z" fill="#f4a8b4"/>`;
    const crowd = phone ? 7 : 11;
    for (const one of range(crowd, (index) => index)) {
      const along = (one + 0.500) / crowd;
      const x = mid + (along - 0.500) * span * 0.990;
      const size = h * 0.150;
      const paw = one % 4 === 2;
      const hand = p.prop(svg('0 0 70 150', paw ? PAW(['#f09c4c', '#a4a4b0', '#3c3c48'][Math.floor(one / 4) % 3]!, TONES[(one * 3) % 8]!) : HAND(skins[(one * 3) % 8]!, TONES[(one * 3) % 8]!)), x, size, size * 2.143, netY + size * 1.850);
      hand.style.zIndex = '5';
      const give = (1 - (along * 2 - 1) ** 2) * h * 0.060;
      const at = arrive + one * 60;
      track(hand, [[at, { y: h * 0.500 }, OUT], [at + 700, { y: 0 }], [lands, { y: 0 }, OUT], [lands + 130, { y: give }, SOFT], [lands + 620, { y: -give * 0.200 }, SOFT], [lands + 1050, { y: give * 0.700 }, SOFT], [lands + 1300, { y: give * 0.400 }], ...range(5, (beat): Key => [lands + 1700 + beat * 750, { y: give * (beat % 2 ? 0.400 : 0.200) }, SOFT])]);
    }
    const gs = h * 0.460;
    const rest = netY + deep * 0.420;
    const glow = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff4c4 0 34%, #fff4c400 70%)"></div>', mid, gs * 2.200, gs * 2.200, rest + gs * 0.600);
    glow.style.zIndex = '2';
    track(glow, [[glows, { o: 0, s: 0.700 }], [glows + 900, { o: 0.850, s: 1 }, SOFT], [glows + 1900, { o: 0.650, s: 0.950 }, SOFT], [9900, { o: 0.850, s: 1 }]]);
    const globe = p.prop(svg('0 0 200 200', `<defs><clipPath id="d1024-globe"><circle cx="100" cy="100" r="93"/></clipPath></defs><circle cx="100" cy="100" r="94" fill="#4c9ce0" ${S}/><g clip-path="url(#d1024-globe)"><g class="lands" fill="#74b85c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round">${[0, 260].map((dx) => `<g transform="translate(${dx} 0)"><path d="M20 40 C44 22 78 30 76 50 C92 56 82 74 66 76 C62 90 50 92 46 80 C30 78 8 58 20 40 Z M58 98 C76 90 94 104 88 122 C84 144 70 164 62 158 C54 142 46 112 58 98 Z M126 34 C156 20 206 26 220 44 C232 62 206 80 190 76 C182 92 168 90 164 76 C148 80 124 62 126 34 Z M130 84 C150 76 168 90 162 108 C160 130 146 146 138 138 C132 122 118 98 130 84 Z M196 118 C212 110 230 120 226 134 C218 146 196 140 196 118 Z"/></g>`).join('')}</g><path d="M30 60 C20 90 24 130 46 158" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.500"/></g><g class="face"><path d="M66 92 q9 8 18 0 M116 92 q9 8 18 0" fill="none" ${S}/><path d="M84 116 q16 12 32 0" fill="none" ${S}/><ellipse cx="58" cy="110" rx="9" ry="5" fill="#f4a8b4"/><ellipse cx="142" cy="110" rx="9" ry="5" fill="#f4a8b4"/></g>`), mid, gs, gs, rest);
    globe.style.zIndex = '3';
    globe.style.transformOrigin = '50% 50%';
    const high = -h * 1.250;
    track(globe, [[0, { y: high, r: -30 }], [falls, { y: high, r: -30 }, IN], [lands, { y: -deep * 0.150, r: 10, sy: 1.030 }, OUT], [lands + 130, { y: deep * 0.120, sy: 0.920, sx: 1.060 }, SOFT], [lands + 420, { y: -deep * 0.150, sy: 1, sx: 1 }, OUT], [lands + 660, { y: -deep * 0.700, r: 4 }, IN], [lands + 900, { y: -deep * 0.150 }, OUT], [lands + 1050, { y: deep * 0.100, sy: 0.960, sx: 1.030 }, SOFT], [lands + 1250, { y: 0, sy: 1, sx: 1, r: 0 }], ...range(5, (one): Key => [lands + 1800 + one * 780, { r: one % 2 ? 4 : -4 }, SOFT])]);
    globe.querySelector('.lands')!.animate([{ transform: 'translateX(-60px)' }, { transform: 'translateX(-200px)' }], { duration: 10000, fill: 'both' });
    globe.querySelector('.face')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: glows - 300, duration: 500, fill: 'both' });
    p.say('scuttle', arrive + 100, arrive + 700);
    p.say('whoosh', falls + 700);
    p.say('twang', lands, lands + 900);
    p.say('gust', lands + 300);
    p.say('jingle', glows);
    p.voice('person', glows + 200, 1, 0.300);
    p.voice('trill1', glows + 700, 1, 0.400);
  }],
  show: { shapes: ['heart', 'star', 'leaf'], colors: ['#4c9ce0', '#74b85c', '#fcd45c', '#e8645c', '#a47cd0'] },
};
export default day;
