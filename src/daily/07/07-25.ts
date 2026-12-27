/** Carousel Day: the board starts to turn, faster, and the tiles are carried out to the rim and off; music starts, the painted animals go up and down, and each winks as it passes. */
import { catCoat } from '../../ui/pets';
import { SOFT, OUT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const [RED, GOLD, CREAM] = ['#d8405c', '#ffd04c', '#fff4dc'];

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height } = b.box;
    const [paints, starts, ends] = [150, 700, 5400];
    const reach = Math.hypot(width, height) / 2;
    const steps = 34;
    const angleAt = (part: number) => part ** 2.300 * Math.PI * 2 * 5;
    for (const tile of b.tiles) {
      const own = b.random();
      const [dx, dy] = [tile.x - b.mid.x, tile.y - b.mid.y];
      const far = Math.hypot(dx, dy);
      const from = Math.atan2(dy, dx);
      const piece = Math.floor(((from + Math.PI) / (Math.PI * 2)) * 12) % 12;
      const color = far < reach * 0.160 ? GOLD : piece % 2 ? RED : CREAM;
      const paint = cover(tile, `inset:-1px;background:${color}`, far > reach * 0.560 && (tile.row + tile.col) % 2 ? '<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="20" cy="20" r="8" fill="#ffd04c" stroke="#7c5404" stroke-width="2"/></svg>' : '');
      track(paint, [[paints + (far / reach) * 300, { o: 0 }], [paints + 220 + (far / reach) * 300, { o: 1 }]]);
      // Hold on. The ones by the rim cannot; and then the next; and the middle, to its great surprise, last of all.
      const lets = 0.420 + (1 - far / reach) * 0.360 + own * 0.060;
      const keys: Key[] = [];
      for (const one of range(steps + 1, (index) => index)) {
        const part = one / steps;
        const angle = angleAt(Math.min(part, lets));
        const loose = Math.max(0, part - lets);
        const speed = 2.300 * lets ** 1.300 * Math.PI * 10;
        // On the board: round. Off it: straight on, along the line it had just then.
        const [rx, ry] = [Math.cos(from + angle) * far, Math.sin(from + angle) * far];
        const fly = loose * speed;
        const push = Math.max(far, reach * 0.300);
        const x = b.mid.x + rx - Math.sin(from + angle) * push * fly + Math.cos(from + angle) * fly * reach * 0.300;
        const y = b.mid.y + ry + Math.cos(from + angle) * push * fly + Math.sin(from + angle) * fly * reach * 0.300;
        keys.push([starts + part * (ends - starts), { x: x - tile.x, y: y - tile.y, r: ((angle + fly * 0.800) * 180) / Math.PI }]);
      }
      track(tile.el, keys);
    }
    b.say('fiddle', starts, starts + 900, starts + 1600);
    b.say('spin', starts + 1700, starts + 2500);
    b.say('swish', starts + 2700, starts + 3200, starts + 3700);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c2448, #a84468)');
    // We stand close by, and it goes by us: the mirrors one way behind, the animals the other way in front.
    const cell = h * 0.420;
    const cells = Math.ceil((w * 2.600) / cell);
    const wall = p.prop(`<svg viewBox="0 0 ${cells * 100} 160" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${range(cells, (one) => `<g transform="translate(${one * 100} 0)"><path d="M0 0 H100 V160 H0 Z" fill="${one % 2 ? '#e8b8a8' : '#8cc4c4'}"/><path d="M14 14 H86 V120 C70 134 30 134 14 120 Z" fill="#e4f4f8" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round"/><path d="M26 100 L60 24 M44 108 L76 40" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M0 0 V160" stroke="${GOLD}" stroke-width="8"/><circle cx="50" cy="146" r="6" fill="${GOLD}"/></g>`).join('')}</svg>`, mid, cells * cell, h * 0.560, p.floor - h * 0.160);
    wall.style.zIndex = '1';
    track(wall, [[200, { x: w * 0.700 }, 'cubic-bezier(0.4, 0, 0.8, 0.7)'], [1600, { x: w * 0.480 }], [9900, { x: -w * 0.760 }]]);
    const frieze = p.prop(`<svg viewBox="0 0 800 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H800 V34 H0 Z" fill="${RED}"/><path d="M0 34 ${range(16, () => 'q25 40 50 0').join(' ')}" fill="${GOLD}" stroke="#7c2434" stroke-width="3"/><path d="M0 34 H800" stroke="${CREAM}" stroke-width="5"/></svg>`, mid, w * 1.200, h * 0.130, p.floor - h * 0.700);
    frieze.style.zIndex = '6';
    const lamps = phone ? 9 : 22;
    for (const one of range(lamps, (index) => index)) { const lamp = p.prop('', (one + 0.500) * (w / lamps), h * 0.028, h * 0.028, p.floor - h * 0.785); lamp.style.cssText += ';background:#fff8c8;border-radius:50%;z-index:7;box-shadow:0 0 10px 3px #ffe88c'; lamp.animate([{ opacity: 1 }, { opacity: 0.250 }], { duration: 420, delay: one % 2 ? 0 : -420, iterations: Infinity, easing: 'steps(2, jump-none)', direction: 'alternate' }); }
    const deck = p.prop('', mid, w, h * 0.170);
    deck.style.cssText += `;background:linear-gradient(${GOLD} 0 9%, #8c4c34 9% 16%, #b86c44 16%);z-index:2`;
    const rim = p.prop('', mid, w * 1.500, h * 0.050, p.floor + h * 0.004);
    rim.style.cssText += `;background:repeating-linear-gradient(90deg, ${RED} 0 40px, ${CREAM} 40px 80px);z-index:8`;
    rim.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(80px)' }], { delay: 900, duration: 420, iterations: Infinity });
    const L = '#3c1420';
    const S = `stroke="${L}" stroke-width="2.800" stroke-linejoin="round"`;
    const saddle = (x: number, y: number, color: string) => `<path d="M${x - 15} ${y - 2} C${x - 8} ${y - 8} ${x + 8} ${y - 8} ${x + 15} ${y - 2} L${x + 12} ${y + 17} C${x + 4} ${y + 22} ${x - 4} ${y + 22} ${x - 12} ${y + 17} Z" fill="${color}" ${S}/><path d="M${x - 11} ${y + 12} q5.500 5 11 0 t11 0" fill="none" stroke="${GOLD}" stroke-width="2.800"/>`;
    // Each has one open eye, and one shut one that waits for its moment.
    const eye = (x: number, y: number, r = 4) => `<g class="open"><circle cx="${x}" cy="${y}" r="${r}" fill="#17120f"/><circle cx="${x + r * 0.300}" cy="${y - r * 0.400}" r="${r * 0.340}" fill="#fff"/></g><path class="shut" d="M${x - r * 1.300} ${y - 1} q${r * 1.300} ${r * 1.400} ${r * 2.600} 0" fill="none" stroke="#17120f" stroke-width="2.800" stroke-linecap="round"/>`;
    const hare = svg('0 0 140 110', `<path d="M34 84 L14 100 M48 88 L30 104 M96 80 L122 92 M88 84 L112 100" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M34 84 L14 100 M48 88 L30 104 M96 80 L122 92 M88 84 L112 100" stroke="#e8d0b0" stroke-width="8" stroke-linecap="round"/><circle cx="16" cy="66" r="9" fill="#fff" ${S}/><path d="M18 72 C16 44 46 38 70 44 C90 46 104 54 104 68 C104 86 84 92 58 92 C34 92 20 88 18 72 Z" fill="#e8d0b0" ${S}/><path d="M98 38 C86 24 72 10 62 10 C64 24 82 38 96 46 Z M108 34 C104 18 96 4 86 2 C84 16 92 30 102 42 Z" fill="#e8d0b0" ${S}/><path d="M92 50 C92 34 112 30 122 40 C132 48 130 62 116 66 C104 70 92 64 92 50 Z" fill="#e8d0b0" ${S}/><circle cx="130" cy="50" r="3.400" fill="#f08c98"/>${eye(114, 46)}${saddle(62, 46, '#3ca49c')}`);
    const pig = svg('0 0 140 110', `<path d="M34 80 L22 102 M50 86 L46 104 M90 86 L100 104 M100 80 L116 98" stroke="${L}" stroke-width="13" stroke-linecap="round"/><path d="M34 80 L22 102 M50 86 L46 104 M90 86 L100 104 M100 80 L116 98" stroke="#f8a8b8" stroke-width="8" stroke-linecap="round"/><path d="M16 60 C4 60 6 44 14 50 C20 56 8 62 4 54" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M14 64 C14 40 44 32 70 34 C100 36 114 48 114 64 C114 84 92 92 64 92 C34 92 14 84 14 64 Z" fill="#f8a8b8" ${S}/><path d="M92 52 C92 34 112 28 124 38 C134 48 130 66 114 68 C100 70 92 64 92 52 Z" fill="#f8a8b8" ${S}/><path d="M96 38 L92 22 L108 32 Z" fill="#f08ca0" ${S}/><path d="M124 46 C134 44 138 58 128 60 C122 60 120 48 124 46 Z" fill="#f08ca0" ${S}/><circle cx="128" cy="50" r="1.600" fill="${L}"/><circle cx="129" cy="56" r="1.600" fill="${L}"/>${eye(111, 46)}${saddle(62, 38, '#5c6cc8')}`);
    const swan = svg('0 0 140 110', `<path d="M10 56 C2 48 4 38 10 34 C24 50 50 50 70 50 C96 50 92 38 92 26 C92 8 116 4 122 18 L136 25 L121 29 C116 24 108 26 108 34 C116 60 108 88 74 92 C36 94 14 80 10 56 Z" fill="#fff" ${S}/><path d="M120 16 L137 25 L121 30 Z" fill="#ffa03c" ${S}/><path d="M26 62 C40 54 56 58 62 70 C50 82 30 80 26 62 Z" fill="#e4ecf4" ${S}/>${eye(113, 18, 3.400)}${saddle(66, 50, RED)}`);
    const rooster = svg('0 0 140 110', `<path d="M58 84 L52 104 H64 M76 84 L78 104 H90" fill="none" stroke="#e8902c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 60 C10 62 2 34 12 14 C18 26 24 28 28 12 C36 22 38 26 46 16 C48 36 50 44 54 50 Z" fill="#2c7c6c" ${S}/><path d="M36 58 C44 44 64 52 80 48 C88 44 84 30 92 20 C102 10 120 16 120 30 C120 44 116 86 76 88 C50 90 32 78 36 58 Z" fill="#c8542c" ${S}/><path d="M92 20 C86 10 96 6 98 12 C98 2 110 2 110 10 C116 4 124 12 118 20 C112 14 98 14 92 20 Z" fill="${RED}" ${S}/><path d="M118 24 L132 30 L118 35 Z" fill="${GOLD}" ${S}/><path d="M112 36 C108 46 118 50 119 38 Z" fill="${RED}" ${S}/>${eye(108, 26, 3.600)}${saddle(66, 48, '#7c5cc0')}`);
    const cat = svg('0 0 140 110', `<g transform="translate(16 20) scale(1.180)">${sideSvg(1).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g><g class="shut"><ellipse cx="112.800" cy="45.400" rx="3.600" ry="4.200" fill="${catCoat(1).fur}"/><path d="M109 45 q3.800 4 7.600 0" fill="none" stroke="#17120f" stroke-width="2" stroke-linecap="round"/></g>${saddle(66, 46, '#e8803c')}`);
    const animals = [hare, pig, swan, rooster, cat, hare];
    const size = h * (phone ? 0.520 : 0.560);
    const passes = 3300;
    const each = 1430;
    for (const [index, art] of animals.entries()) {
      const at = 300 + index * each;
      const edge = w / 2 + size * 0.800;
      const total = phone ? passes : passes * 1.250;
      const ride = p.prop(`<div class="pole" style="position:absolute;left:45%;bottom:0;width:4.500%;height:${(h * 0.760).toFixed(0)}px;border-radius:9px;background:repeating-linear-gradient(160deg, ${GOLD} 0 10px, #c8902c 10px 20px)"></div><div class="beast" style="position:absolute;left:0;right:0;bottom:11%">${art}</div>`, mid, size, size * 0.900, p.floor - h * 0.045);
      ride.style.zIndex = '5';
      const last = index === animals.length - 1;
      const far = (time: number) => -edge + (edge * 2 * (time - at)) / total;
      const end = Math.min(9950, at + total);
      track(ride, [[at, { x: -edge }], [end, { x: far(end) }]]);
      const beast = ride.querySelector<HTMLElement>('.beast')!;
      beast.animate([{ transform: `translateY(${(h * 0.050).toFixed(1)}px)`, easing: 'ease-in-out' }, { transform: `translateY(${(-h * 0.070).toFixed(1)}px)`, easing: 'ease-in-out' }, { transform: `translateY(${(h * 0.050).toFixed(1)}px)` }], { duration: 1500, delay: index * -400, iterations: Infinity });
      const middle = at + total * (last ? 0.420 : 0.480);
      for (const [name, opacity] of [['open', [1, 0]], ['shut', [0, 1]]] as const) for (const part of beast.querySelectorAll(`.${name}`)) part.animate([{ opacity: opacity[0] }, { opacity: opacity[1], offset: 0.050 }, { opacity: opacity[1], offset: 0.950 }, { opacity: opacity[0] }], { delay: middle, duration: 480, fill: 'both' });
      if (index === 4) { const lid = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12.400 7.600 L20 10 L12.400 12.400 L10 20 L7.600 12.400 L0 10 L7.600 7.600 Z" fill="#fff8c8"/></svg>', mid + size * 0.340, h * 0.090, h * 0.090, p.floor - h * 0.420); lid.style.zIndex = '7'; lid.style.transformOrigin = '50% 50%'; track(lid, [[middle, { s: 0 }, OUT], [middle + 180, { s: 1.200 }, SOFT], [middle + 420, { s: 0, r: 60 }]]); }
      p.say('pluck', middle);
    }
    p.say('fiddle', 200, 1700, 3200, 4700, 6200, 7700);
    p.say('fife', 1000, 2500, 4000, 5500, 7000, 8500);
    p.say('drum-low', ...range(12, (one) => 700 + one * 750));
    p.voice('meow2', 300 + 4 * each + passes * 0.460);
  }],
  show: { shapes: ['star', 'dot', 'paper'], colors: [RED, GOLD, CREAM, '#3ca49c'] },
};
export default day;
