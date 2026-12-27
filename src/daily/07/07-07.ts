/** World Chocolate Day: the board is a bar, it snaps along its lines, and the squares are shared out; a river of chocolate turns a mill, and moulds go by and come out as mice. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const [DARK, MILK, SHINE, EDGE] = ['#5c301c', '#7c4428', '#b87850', '#2c140c'];

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const [melts, first, gives] = [150, 1250, 3300];
    // Three across and as many down as go: the pieces in which it was meant to be broken.
    const across = 3;
    const down = Math.max(3, Math.round((height / width) * across * 0.900));
    const [cw, ch] = [width / across, height / down];
    for (const tile of b.tiles) {
      const col = Math.min(across - 1, Math.floor((tile.x - left) / cw));
      const row = Math.min(down - 1, Math.floor((tile.y - top) / ch));
      const choc = cover(tile, `inset:0;border-radius:12%;background:linear-gradient(135deg, ${SHINE}, ${MILK} 34%, ${DARK});box-shadow:inset 2px 2px 0 #c89068, inset -2px -2px 0 ${EDGE}`);
      const at = melts + ((tile.x - left) / width + (tile.y - top) / height) * 330;
      track(choc, [[at, { o: 0 }], [at + 280, { o: 1 }]]);
      // Crack: across. Crack: across. Then every row once more, down.
      const keys: Key[] = [[at + 300, { x: 0, y: 0, r: 0 }]];
      const gapY = (row - (down - 1) / 2) * b.size * 0.260;
      const gapX = (col - (across - 1) / 2) * b.size * 0.300;
      const snaps = range(down - 1, (one) => first + one * 260);
      let y = 0;
      for (const [index, when] of snaps.entries()) { const next = gapY * ((index + 1) / (down - 1)); const kick = row === index ? -1 : row === index + 1 ? 1 : 0; keys.push([when, { y }, OUT], [when + 70, { y: next + kick * b.size * 0.180, r: kick * 1.500 }, SOFT], [when + 190, { y: next, r: 0 }]); y = next; }
      const side = first + (down - 1) * 260 + 150;
      keys.push([side + col * 20, { x: 0 }, OUT], [side + col * 20 + 90, { x: gapX * 1.600 }, SOFT], [side + col * 20 + 230, { x: gapX }]);
      // One for you, one for you, and one for whoever is behind the sofa.
      const index = row * across + col;
      const who = index % 4;
      const goes = Math.max(side + 320, gives) + index * (1350 / (across * down));
      const [dx, dy] = [[-1, 0], [1, 0], [0, -1], [0, 1]][who]!;
      const far = { x: dx! * (b.view.width * 0.550 + width * 0.600), y: dy! * (b.view.height * 0.600 + height * 0.500) };
      const turn = who % 2 ? 26 : -26;
      const [ox, oy] = [tile.x - (left + (col + 0.500) * cw), tile.y - (top + (row + 0.500) * ch)];
      const about = (angle: number) => { const a = (angle * Math.PI) / 180; return { x: ox * Math.cos(a) - oy * Math.sin(a) - ox, y: ox * Math.sin(a) + oy * Math.cos(a) - oy }; };
      keys.push([goes, { x: gapX, y: gapY, r: 0 }, OUT], [goes + 160, { x: gapX - dx! * b.size * 0.500 + about(turn * 0.300).x, y: gapY - dy! * b.size * 0.500 + about(turn * 0.300).y, r: turn * 0.300 }, IN], [goes + 620, { x: gapX + far.x + about(turn).x, y: gapY + far.y + about(turn).y, r: turn }]);
      track(tile.el, keys);
    }
    b.say('crackle', ...range(down - 1, (one) => first + one * 260), first + (down - 1) * 260 + 150);
    b.say('swish', gives + 200, gives + 700, gives + 1200);
    b.voice('smack', gives + 900, 1, 0.500);
    b.voice('smack', gives + 1700, 1.300, 0.500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#ffecd0, #f8d4b0)');
    const span = Math.min(w, h * 1.750);
    const hill = '<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V54 C50 16 120 20 170 48 C220 72 260 16 330 24 C370 28 390 40 400 46 V100 Z" fill="#d8a47c"/></svg>';
    p.prop(hill, mid, w, h * 0.420, p.floor - h * 0.240);
    // The river comes down from the left, over the wheel, and away under everything.
    const wheel = h * 0.400;
    const wheelX = mid - span * (phone ? 0.240 : 0.260);
    const hub = p.floor - h * 0.420;
    const chute = p.prop('<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 H92 C98 14 100 20 100 30" fill="none" stroke="#8c5c34" stroke-width="20" vector-effect="non-scaling-stroke"/><path class="flow" d="M0 10 H92 C98 10 99 18 99 40" fill="none" stroke="#6c3820" stroke-width="13" vector-effect="non-scaling-stroke"/><path class="light" d="M0 8 H92" fill="none" stroke="#b87850" stroke-width="3" stroke-dasharray="14 18" vector-effect="non-scaling-stroke"/></svg>', (wheelX - wheel * 0.180) / 2, wheelX - wheel * 0.180, h * 0.120, hub - wheel * 0.480);
    chute.style.zIndex = '2';
    chute.querySelector('.light')!.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -64 }], { duration: 900, iterations: Infinity });
    const fall = p.prop('', wheelX - wheel * 0.250, h * 0.050, wheel * 0.950, hub + wheel * 0.440);
    fall.style.cssText += `;background:repeating-linear-gradient(#6c3820 0 14px, #8c5030 14px 20px);border-radius:9px;z-index:2`;
    fall.animate([{ backgroundPositionY: '0px' }, { backgroundPositionY: '20px' }], { duration: 160, iterations: Infinity });
    const river = p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V8 C25 0 45 14 70 8 C95 2 115 14 140 8 C165 2 185 14 210 8 C235 2 255 14 280 8 C305 2 325 14 350 8 C370 4 385 10 400 8 V60 Z" fill="#5c301c"/><path d="M20 24 H70 M120 34 H190 M240 22 H300 M330 40 H380 M60 46 H110" stroke="#a86c48" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>', mid, w * 1.300, h * 0.240);
    track(river, range(7, (one): Key => [one * 1650, { x: one % 2 ? w * 0.060 : -w * 0.060 }, SOFT]));
    const mill = p.prop(svg('0 0 200 200', `<g class="turn" style="transform-origin:100px 100px"><circle cx="100" cy="100" r="76" fill="none" stroke="#3c2010" stroke-width="13"/><circle cx="100" cy="100" r="76" fill="none" stroke="#b8804c" stroke-width="7.500"/><circle cx="100" cy="100" r="46" fill="none" stroke="#3c2010" stroke-width="9"/><circle cx="100" cy="100" r="46" fill="none" stroke="#b8804c" stroke-width="4.500"/>${range(8, (one) => `<g transform="rotate(${one * 45} 100 100)"><path d="M100 98 V24" stroke="#3c2010" stroke-width="9"/><path d="M100 98 V24" stroke="#c8905c" stroke-width="4.500"/><path d="M86 6 H114 V30 H86 Z" fill="#c8905c" stroke="#3c2010" stroke-width="3.400" stroke-linejoin="round"/><path d="M88 8 H112 V15 H88 Z" fill="#5c301c"/></g>`).join('')}</g><circle cx="100" cy="100" r="11" fill="#7c848c" stroke="#24201c" stroke-width="4"/>`), wheelX, wheel, wheel, hub + wheel / 2);
    mill.style.zIndex = '3';
    mill.querySelector('.turn')!.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 4200, iterations: Infinity });
    // Then a belt, a spout, a press. It is all driven by the one wheel, and nobody has ever oiled it.
    const beltY = p.floor - h * 0.250;
    const beltFrom = phone ? w * 0.330 : wheelX + wheel * 0.480;
    const beltWide = w - beltFrom + h * 0.100;
    const belt = p.prop(`<div class="skin" style="position:absolute;inset:0;border-radius:99px;background:repeating-linear-gradient(90deg, #4c545c 0 14px, #6c747c 14px 28px);border:3px solid #1c2024;box-sizing:border-box"></div>`, beltFrom + beltWide / 2, beltWide, h * 0.050, beltY + h * 0.050);
    belt.style.zIndex = '4';
    for (const x of [0.080, 0.500, 0.880]) { const leg = p.prop('', beltFrom + beltWide * x, h * 0.024, h * 0.230, p.floor - h * 0.010); leg.style.background = '#4c3420'; leg.style.zIndex = '3'; }
    const gap = phone ? w * 0.300 : h * 0.400;
    const spoutX = beltFrom + gap * 0.700;
    const pressX = spoutX + gap;
    const beat = 1100;
    const starts = 700;
    const count = 7;
    belt.querySelector('.skin')!.animate(range(9, (one) => ({ backgroundPositionX: `${Math.round(one * gap)}px`, offset: one / 8, easing: 'cubic-bezier(0.7, 0, 0.3, 1)' })), { delay: starts, duration: beat * 8, fill: 'both' });
    const pipe = p.prop(svg('0 0 80 110', '<path d="M10 0 H70 V44 L50 66 V84 H30 V66 L10 44 Z" fill="#c8703c" stroke="#3c1c0c" stroke-width="3.400" stroke-linejoin="round"/><path d="M20 6 V42 L36 60" fill="none" stroke="#f0b48c" stroke-width="5" stroke-linecap="round"/><path d="M10 26 H70" stroke="#3c1c0c" stroke-width="2.600"/>'), spoutX, h * 0.200, h * 0.275, beltY - h * 0.110);
    pipe.style.zIndex = '6';
    const press = p.prop(svg('0 0 80 130', '<path d="M34 0 H46 V74 H34 Z" fill="#a8b0bc" stroke="#1c2430" stroke-width="3"/><path d="M10 72 H70 V100 H10 Z" fill="#e0504c" stroke="#4c0c14" stroke-width="3.400" stroke-linejoin="round"/><path d="M18 100 H62 V108 H18 Z" fill="#7c848c" stroke="#1c2430" stroke-width="3"/>'), pressX, h * 0.200, h * 0.325, beltY - h * 0.070);
    press.style.zIndex = '6';
    track(press, [[0, { y: -h * 0.080 }], ...range(count, (one): Key[] => { const at = starts + (one + 1) * beat; return [[at + 480, { y: -h * 0.080 }, IN], [at + 600, { y: h * 0.018 }, OUT], [at + 700, { y: h * 0.018 }, SOFT], [at + 900, { y: -h * 0.080 }]]; }).flat().filter(([at]) => at < 9950)]);
    const mould = svg('0 0 80 40', '<path d="M4 10 H76 L68 37 H12 Z" fill="#b8c0c8" stroke="#24303c" stroke-width="3" stroke-linejoin="round"/>');
    const full = svg('0 0 80 40', '<path d="M4 10 H76 L68 37 H12 Z" fill="#b8c0c8" stroke="#24303c" stroke-width="3" stroke-linejoin="round"/><path d="M8 11 C20 4 60 4 72 11 Z" fill="#6c3820" stroke="#2c140c" stroke-width="2.600"/>');
    const mouse = svg('0 0 100 60', `<path d="M10 48 C-4 48 -2 30 10 34" fill="none" stroke="${EDGE}" stroke-width="7" stroke-linecap="round"/><path d="M10 48 C-4 48 -2 30 10 34" fill="none" stroke="#ff9cb0" stroke-width="3.400" stroke-linecap="round"/><path d="M8 52 C6 26 30 12 54 18 C74 22 90 34 95 46 C94 53 84 54 76 54 H14 C10 54 8 54 8 52 Z" fill="${MILK}" stroke="${EDGE}" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="16" r="12" fill="${MILK}" stroke="${EDGE}" stroke-width="3"/><circle cx="60" cy="16" r="6" fill="${SHINE}"/><circle cx="78" cy="36" r="3.400" fill="#fff4e0"/><path d="M20 30 C28 22 38 20 46 22" fill="none" stroke="${SHINE}" stroke-width="5" stroke-linecap="round"/><circle cx="95" cy="46" r="3.400" fill="#ff9cb0" stroke="${EDGE}" stroke-width="1.600"/>`);
    const size = h * 0.170;
    for (const one of range(count, (each) => each)) {
      const at = starts + one * beat;
      const base = beltY + h * 0.006;
      const steps = (from: number, to: number): Key[] => range(to - from + 1, (each): Key[] => { const stop = from + each; const when = at + stop * beat; return [[when, { x: (stop - 1) * gap }, 'cubic-bezier(0.7, 0, 0.3, 1)'], [when + 440, { x: stop * gap }]]; }).flat();
      const empty = p.prop(mould, spoutX, size, size / 2, base);
      const filled = p.prop(full, spoutX, size, size / 2, base);
      const small = p.prop(mouse, spoutX, size, size * 0.600, base + h * 0.004);
      for (const thing of [empty, filled, small]) thing.style.zIndex = '5';
      empty.style.zIndex = '2';
      track(empty, [[Math.max(0, at - 1), { x: -gap, o: 1 }], ...steps(0, 0), [at + 720, { o: 1 }], [at + 721, { o: 0 }]]);
      track(filled, [[at + 720, { o: 0, x: 0 }], [at + 721, { o: 1 }], ...steps(1, 1), [at + beat + 650, { o: 1 }], [at + beat + 651, { o: 0 }]]);
      const drip = p.prop('', spoutX, h * 0.034, h * 0.110, beltY - h * 0.040);
      drip.style.cssText += ';background:#6c3820;border-radius:9px;z-index:5;transform-origin:50% 0';
      track(drip, [[at + 470, { sy: 0 }, IN], [at + 590, { sy: 1 }], [at + 740, { sy: 1, o: 1 }, OUT], [at + 840, { sy: 0.200, o: 0 }]]);
      // Out of the press it is a mouse. As far as the end of the belt it behaves like sweets.
      const born = at + beat + 650;
      if (born < 9500) track(small, [[born, { o: 0, x: gap }], [born + 1, { o: 1, sy: 0.500 }, OUT], [born + 200, { sy: 1.250 }, SOFT], [born + 340, { sy: 1 }], [born + 460, { x: gap, y: 0 }, IN], ...range(5, (hop): Key => [born + 600 + hop * 140, { x: gap + ((w - pressX + size) * (hop + 1)) / 5, y: hop % 2 ? 0 : -h * 0.030, r: hop % 2 ? 0 : -7 }])]);
      if (at + 500 < 9800) p.say('splash', at + 500);
      if (born < 9500) { p.say('stomp', born - 50); p.say('squeak', born + 250); }
    }
    p.say('oar', 300, 2400, 4500, 6600);
  }],
  show: { shapes: ['heart', 'dot', 'drop'], colors: [MILK, SHINE, '#fff4e0', '#ff9cb0'] },
};
export default day;
