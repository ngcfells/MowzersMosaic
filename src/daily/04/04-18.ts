/** Amateur Radio Day: dots and dashes run along the rows and carry off the tiles as short and long; a cat in an attic taps a message, and lamps on a globe answer, one by one. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catSitSvg } from '../../ui/pets';

/** What the rows send: "cq", which asks for anyone at all. */
const CALL = [3, 1, 3, 1, 0, 3, 3, 1, 3, 0];

const LIGHTS = ['#ffd45c', '#ff8a7a', '#8af0c0', '#7ad0ff'];

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, right, width, height } = b.box;
    // Each row is a piece of tape. A tile is part of a dash, or a dot, or nothing.
    const pattern: number[] = [];
    for (const one of CALL) { for (const part of range(Math.max(1, one), (index) => index)) pattern.push(one === 0 ? 0 : one === 1 ? 1 : 2 + part); pattern.push(0); }
    const read = 1600;
    for (const tile of b.tiles) {
      const sign = pattern[(tile.col + tile.row * 5) % pattern.length]!;
      const seen = 500 + (tile.row / b.rows) * 500 + (tile.col / b.cols) * 300;
      if (sign) {
        const ends = sign === 1 ? '50%' : sign === 2 ? '40% 0 0 40%' : sign === 4 ? '0 40% 40% 0' : '0';
        const mark = cover(tile, `inset:${sign === 1 ? '18%' : '24% -3%'};background:#ffb03c;border-radius:${ends};box-shadow:0 0 10px #ff9a2c`);
        track(mark, [[seen, { o: 0 }], [seen + 100, { o: 1 }]]);
      }
      // The gaps go out where they are. What is said goes off along the wire, faster and faster.
      const lag = (tile.row / b.rows) * 1100;
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[seen + 150, { o: 1 }], [seen + 550, { o: sign ? 0 : 1 }], [read + lag, {}], [read + lag + 350, { o: 0 }]]);
      const way = tile.row % 2 ? -1 : 1;
      const out = way > 0 ? b.view.width - tile.x + b.size : -tile.x - b.size;
      const go = read + lag + (way > 0 ? (right - tile.x) / width : (tile.x - left) / width) * 160;
      track(tile.el, [[go, { x: 0 }, IN], [go + 1650, { x: out + way * width }]]);
    }
    const beeps = CALL.flatMap((one, index) => (one ? [{ at: 700 + index * 210, one }] : []));
    b.say('tok', ...beeps.filter(({ one }) => one === 1).map(({ at }) => at));
    b.say('beam', ...beeps.filter(({ one }) => one === 3).slice(0, 3).map(({ at }) => at));
    b.say('swish', 2400, 3200, 4000);
    b.say('hum', 500);
    // Rings go out from the middle, as if from a mast.
    for (const index of range(5, (one) => one)) {
      const ring = b.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="#ffb03c" stroke-width="1.400"/></svg>', b.mid.x, b.mid.y, Math.max(width, height));
      ring.style.zIndex = '4';
      const at = 1500 + index * 600;
      track(ring, [[at, { s: 0.05, o: 0 }], [at + 30, { o: 0.9 }, OUT], [at + 1200, { s: 1.4, o: 0 }]]);
    }
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#0e1638, #26305c)');
    const [w, h] = [p.width, p.room];
    const phone = w < h * 1.2;
    for (const index of range(26, (one) => one)) {
      const star = p.prop('', w * ((index * 0.618) % 1), 2.4, 2.4, p.floor - h * (0.45 + 0.55 * ((index * 0.377) % 1)));
      star.style.cssText += ';background:#fff;border-radius:50%;opacity:0.7';
    }
    // Under the roof: beams, a round window, a lamp, a table with the set on it.
    const roomWide = phone ? w * 0.98 : Math.min(w * 0.5, h * 0.98);
    const roomX = phone ? w * 0.5 : roomWide * 0.56;
    const roomTall = h * (phone ? 0.5 : 0.8);
    p.prop('<svg viewBox="0 0 200 160" preserveAspectRatio="none" aria-hidden="true"><path d="M4 160 V62 L100 2 L196 62 V160 Z" fill="#7a5236" stroke="#3a2214" stroke-width="4" stroke-linejoin="round"/><path d="M20 160 V72 L100 22 L180 72 V160 Z" fill="#a8764c"/><path d="M20 88 L180 88 M100 22 V88 M20 72 L64 88 M180 72 L136 88" stroke="#5c3820" stroke-width="5"/><path d="M4 150 H196 V160 H4 Z" fill="#5c3820"/></svg>', roomX, roomWide, roomTall);
    const mast = p.prop(svg('0 0 40 60', '<path d="M20 60 V6 M6 14 H34 M10 24 H30 M20 6 L6 14 M20 6 L34 14" stroke="#c8d0dc" stroke-width="2.600" stroke-linecap="round" fill="none"/><circle cx="20" cy="4" r="4" fill="#ff5d4c"/>'), roomX, h * 0.1, h * 0.15, p.floor - roomTall * 0.97);
    track(mast, [[0, { y: 0 }]]);
    const top = p.floor - roomTall * 0.96 - h * 0.14;
    const foot = p.floor - roomTall * 0.07;
    const size = Math.min(roomTall * 0.46, roomWide * 0.36);
    const deskX = roomX + roomWide * 0.12;
    const cat = p.prop(catSitSvg(MOWZER, 'calm', 'up', { front: 'left' }).replace(/<\/svg>$/, '<path d="M10 20 C8 -2 42 -2 40 20" fill="none" stroke="#2c2a38" stroke-width="3"/><path d="M6 15 H13 V27 H6 Z M37 15 H44 V27 H37 Z" fill="#4a5cc0" stroke="#1c1a2c" stroke-width="1.800" stroke-linejoin="round"/></svg>'), roomX - roomWide * 0.2, size * 0.78, size, foot);
    const desk = size * 1.35;
    const deskTop = foot - size * 0.42;
    p.prop(svg('0 0 120 50', '<path d="M4 6 H116 V50 M4 6 V50 M116 6 V50" stroke="#3a2214" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M0 2 H120 V10 H0 Z" fill="#c89064" stroke="#3a2214" stroke-width="2"/>'), deskX + desk * 0.1, desk, size * 0.44, foot);
    const set = p.prop(svg('0 0 90 60', '<path d="M4 8 H86 V56 H4 Z" fill="#3c4a44" stroke="#17201c" stroke-width="2.600" stroke-linejoin="round"/><path d="M10 14 H46 V34 H10 Z" fill="#ffe8a8" stroke="#17201c" stroke-width="1.800"/><path d="M14 30 C20 20 36 20 42 30" fill="none" stroke="#8a6414" stroke-width="1.600"/><path class="hand" d="M28 34 L28 19" stroke="#c0303c" stroke-width="2"/><circle cx="60" cy="24" r="8" fill="#1c2824" stroke="#8a9a94" stroke-width="1.800"/><path d="M60 24 L64 18" stroke="#fff" stroke-width="1.800"/><circle cx="77" cy="18" r="3.400" class="lamp" fill="#ff5d4c"/><path d="M12 42 H44 M12 47 H44 M12 52 H44" stroke="#8a9a94" stroke-width="1.600"/><circle cx="58" cy="46" r="4" fill="#8a9a94"/><circle cx="72" cy="46" r="4" fill="#8a9a94"/>'), deskX + desk * 0.28, size * 0.72, size * 0.48, deskTop + 2);
    set.querySelector<SVGPathElement>('.hand')!.style.transformOrigin = '28px 34px';
    // The key, and a paw on it.
    const coat = catCoat(MOWZER);
    const key = p.prop(svg('0 0 50 24', '<path d="M4 20 H46 V24 H4 Z" fill="#5c3820"/><path d="M14 20 V14 H20 V20 M36 20 V14 H40 V20" stroke="#c8a040" stroke-width="2" fill="#e8c860"/><path class="lever" d="M8 12 H42" stroke="#c8a040" stroke-width="3.600" stroke-linecap="round"/><path class="lever" d="M6 5 H18 V10 H6 Z" fill="#2c2a38"/>'), deskX - desk * 0.26, size * 0.36, size * 0.18, deskTop + 2);
    const arm = p.prop(svg('0 0 60 30', `<path d="M4 24 L46 16" stroke="${coat.line}" stroke-width="11" stroke-linecap="round"/><path d="M4 24 L46 16" stroke="${coat.fur}" stroke-width="7" stroke-linecap="round"/>`), roomX - roomWide * 0.2 + size * 0.36, size * 0.52, size * 0.26, deskTop - size * 0.04);
    arm.style.transformOrigin = '0 80%';
    // Two short, two long. Then listen.
    const taps = [{ at: 900, ms: 110 }, { at: 1180, ms: 110 }, { at: 1460, ms: 330 }, { at: 1960, ms: 330 }];
    const press: Key[] = [[600, { r: -14 }]];
    for (const { at, ms } of taps) press.push([at - 60, { r: -14 }, IN], [at, { r: 0 }], [at + ms, {}, OUT], [at + ms + 80, { r: -14 }]);
    track(arm, press);
    for (const lever of key.querySelectorAll<SVGPathElement>('.lever')) for (const { at, ms } of taps) lever.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2.500px)', offset: 0.15 }, { transform: 'translateY(2.500px)', offset: 0.9 }, { transform: 'translateY(0)' }], { delay: at, duration: ms });
    p.say('tok', taps[0]!.at, taps[1]!.at);
    p.say('beam', taps[2]!.at, taps[3]!.at);
    for (const { at } of taps) {
      const wave = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="none" stroke="#ffc85c" stroke-width="2"/></svg>', roomX, h * 0.5, h * 0.5, top + h * 0.25);
      wave.style.transformOrigin = '50% 50%';
      track(wave, [[at, { s: 0.04, o: 0 }], [at + 20, { o: 1 }, OUT], [at + 1500, { s: 2.2, o: 0 }]]);
    }
    // The world, with a lamp for everyone who hears it.
    const R = phone ? Math.min(w * 0.34, h * 0.17) : Math.min(w * 0.2, h * 0.36);
    const globe = { x: phone ? w * 0.5 : w * 0.77, y: phone ? p.floor - h * 0.79 : p.floor - h * 0.45 };
    const ball = p.prop('<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="97" fill="#1c4a7c" stroke="#8ab8e0" stroke-width="3"/><g fill="#3c7a5c"><path d="M26 60 C44 34 74 40 80 58 C84 76 66 80 62 94 C56 106 40 98 34 86 C24 78 18 72 26 60 Z M58 114 C74 108 88 120 82 138 C78 156 68 172 60 160 C52 146 46 120 58 114 Z M112 42 C140 24 172 40 180 62 C186 80 164 82 152 90 C140 100 124 88 118 74 C110 62 100 52 112 42 Z M124 104 C142 98 158 110 152 128 C146 146 134 152 126 136 C120 122 114 110 124 104 Z M160 134 C170 128 178 134 172 144 C164 150 154 142 160 134 Z"/></g><g fill="none" stroke="#8ab8e0" stroke-width="1" opacity="0.450"><ellipse cx="100" cy="100" rx="48" ry="97"/><path d="M100 3 V197 M3 100 H197 M16 52 H184 M16 148 H184"/></g></svg>', globe.x, R * 2, R * 2, globe.y + R);
    ball.style.filter = 'drop-shadow(0 0 14px #4a90d0)';
    const homes: readonly [number, number][] = [[-0.52, -0.3], [0.42, -0.42], [-0.3, 0.42], [0.38, 0.22], [-0.05, -0.62], [0.68, 0.4], [-0.66, 0.08], [0.72, -0.12], [0.08, 0.66]];
    const colors = ['#ffd45c', '#ff8a7a', '#8af0c0', '#c8a0ff', '#ffb03c', '#7ad0ff'];
    for (const [index, [x, y]] of homes.entries()) {
      const at = 3300 + index * 470;
      const lamp = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${colors[index % 6]}" opacity="0.300"/><circle cx="20" cy="20" r="9" fill="${colors[index % 6]}"/><circle cx="17" cy="17" r="3" fill="#fff"/></svg>`, globe.x + x * R, R * 0.36, R * 0.36, globe.y + y * R + R * 0.18);
      lamp.style.transformOrigin = '50% 50%';
      track(lamp, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 160, { s: 1.4 }], [at + 280, { s: 0.6 }], [at + 420, { s: 1.4 }], [at + 640, { s: 1 }], [8200 + (index % 3) * 150, {}, OUT], [8350 + (index % 3) * 150, { s: 1.500 }, SOFT], [8650 + (index % 3) * 150, { s: 1 }]]);
      // Its answer comes along a thread.
      const [fromX, fromY] = [globe.x + x * R, globe.y + y * R];
      const [dx, dy] = [roomX - fromX, top - fromY];
      const spark = p.prop('', fromX, R * 0.09, R * 0.09, fromY + R * 0.045);
      spark.style.cssText += `;background:${colors[index % 6]};border-radius:50%;box-shadow:0 0 10px ${colors[index % 6]}`;
      const lift = -h * 0.08;
      track(spark, [[at + 250, { o: 0 }], [at + 260, { o: 1 }, OUT], [at + 560, { x: dx * 0.5, y: dy * 0.5 + lift }, IN], [at + 860, { x: dx, y: dy }], [at + 900, { o: 0 }]]);
      if (index < 7) p.say(index % 2 ? 'tok' : 'beam', at + 850);
    }
    track(cat, [[2500, { r: 0 }, SOFT], [2800, { r: -7 }], [3900, {}, OUT], [4050, { r: 5 }], ...range(8, (one): Key => [4400 + one * 470, { y: one % 2 ? 0 : -size * 0.035, r: one % 2 ? 4 : -2 }, SOFT]), [8300, { y: -size * 0.12, r: 0 }, IN], [8480, { y: 0 }, OUT], [8640, { y: -size * 0.09 }, IN], [8800, { y: 0 }]]);
    p.voice('kitten1', 2900);
    p.voice('meow1', 4200);
    p.voice('trill1', 8300);
  }],
  show: { shapes: ['dot', 'spark', 'star'], colors: LIGHTS },
};
export default day;
