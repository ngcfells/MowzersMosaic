/** Vesak: cage doors are opened over the board, and small birds go out into the morning; a tree in full leaf, a still seat beneath it, and the night turns once about it with its stars. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** A small bird on the wing, 40 x 30, facing right. */
const bird = (tint: string, dark: string) => `<svg viewBox="0 0 40 30" aria-hidden="true" style="width:100%;height:100%;display:block;overflow:visible"><path d="M4 18 L-2 13 L9 14 C14 8 26 7 31 12 L37 14 L31 16 C28 23 13 24 4 18 Z" fill="${tint}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="29" cy="12.500" r="1.300" fill="${dark}"/><path class="wing" d="M12 14 C10 4 16 -2 22 -3 C24 4 24 10 21 15 Z" fill="${tint}" stroke="${dark}" stroke-width="1.800" stroke-linejoin="round" style="transform-origin:17px 14px"/></svg>`;
const BIRDS = [['#f0c878', '#6a4a1c'], ['#a8c8dc', '#2c4a60'], ['#f4b8a0', '#7a3c28'], ['#e8e0c8', '#6a5c40']] as const;

/** Of the heart-shaped kind, 20 x 24, hung from its stem. */
const leaf = (x: number, y: number, turn: number, size: number, tint: string) => `<path d="M0 0 C-10 2 -12 14 0 24 C12 14 10 2 0 0 Z" fill="${tint}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)}) scale(${size.toFixed(2)})"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const across = Math.max(2, Math.min(3, Math.round(b.cols / 4)));
    const down = Math.max(2, Math.min(3, Math.round(b.rows / 5)));
    const [wide, tall] = [width / across, height / down];
    const opens = (one: number, two: number) => 1300 + (two * across + one) * (1500 / (across * down));
    for (const tile of b.tiles) {
      const one = Math.min(across - 1, Math.floor((tile.x - left) / wide));
      const two = Math.min(down - 1, Math.floor((tile.y - top) / tall));
      const [tint, dark] = BIRDS[(tile.row * 2 + tile.col * 3) % 4]!;
      const wakes = 500 + b.random() * 500;
      const small = cover(tile, 'inset:4%;z-index:6', bird(tint, dark));
      track(small, [[wakes, { o: 0, s: 0.5 }, OUT], [wakes + 300, { o: 1, s: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[wakes, { o: 1 }], [wakes + 300, { o: 0 }]]);
      const wing = small.querySelector<SVGPathElement>('.wing')!;
      const goes = opens(one, two) + 350 + b.random() * 650;
      wing.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(-0.7)' }, { transform: 'scaleY(1)' }], { delay: goes - 150, duration: 260, iterations: 14, easing: 'ease-in-out' });
      // Out by the door of its own cage, and then wherever it likes: up, and toward the light.
      const door = { x: left + (one + 0.5) * wide - tile.x, y: top + (two + 0.62) * tall - tile.y };
      const far = { x: b.view.width * (0.25 + b.random() * 0.8) - tile.x, y: -tile.y - b.size * 2 };
      track(tile.el, [[goes - 300, { x: 0, y: 0 }, SOFT], [goes, { x: door.x * 0.55, y: door.y * 0.55, s: 1 }, SOFT], [goes + 500, { x: door.x * 0.4 + far.x * 0.25, y: door.y * 0.3 + far.y * 0.2, s: 1.3, r: -14 }, IN], [Math.min(5500, goes + 1650), { ...far, s: 0.9, r: -24 }]]);
    }
    for (const one of range(across, (index) => index)) {
      for (const two of range(down, (index) => index)) {
        const at = opens(one, two);
        const cage = b.prop(`<div style="position:absolute;inset:0">${svg('0 0 100 120', `<g fill="none" stroke="#a8803c" stroke-linecap="round"><path d="M8 112 V46 C8 18 30 10 50 10 C70 10 92 18 92 46 V112" stroke-width="3.400"/><path d="M22 112 V34 C24 22 38 12 50 10 M36 40 V26 C38 18 44 12 50 10 M64 40 V26 C62 18 56 12 50 10 M78 112 V34 C76 22 62 12 50 10 M50 40 V10" stroke-width="1.800"/><path d="M8 46 H92 M8 78 H34 M66 78 H92" stroke-width="2.200"/><path d="M34 112 V46 M66 112 V46" stroke-width="2.600"/></g><path d="M4 110 H96 V118 H4 Z" fill="#c89c50" stroke="#7a5820" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="6" r="4.500" fill="none" stroke="#7a5820" stroke-width="2.400"/>`)}</div><div class="door" style="position:absolute;left:34%;top:38.300%;width:32%;height:53%;transform-origin:0 50%">${svg('0 0 32 64', '<path d="M1.500 1.500 H30.500 V62.500 H1.500 Z" fill="none" stroke="#7a5820" stroke-width="3" stroke-linejoin="round"/><path d="M11 2 V62 M21 2 V62 M2 32 H30" stroke="#a8803c" stroke-width="1.800"/>')}</div>`, left + (one + 0.5) * wide, top + (two + 0.5) * tall, Math.min(wide * 0.96, tall * 1.1), tall * 0.98);
        cage.style.zIndex = '6';
        track(cage, [[150, { o: 0 }, SOFT], [700, { o: 1 }], [3900, {}, SOFT], [4500, { o: 0 }]]);
        cage.querySelector('.door')!.animate([{ transform: 'perspective(500px) rotateY(0deg)' }, { transform: 'perspective(500px) rotateY(-125deg)' }], { delay: at, duration: 600, easing: 'ease-in-out', fill: 'both' });
        b.say('tok', at);
      }
    }
    b.say('cheep', 1700, 2400, 3100, 3900);
    b.say('gust', 2200, 3400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#141c44, #2c3a70 60%, #5a5c90)');
    // The stars go round one point, and that is over the top of the tree.
    const hub = p.floor - h * 0.74;
    const round = Math.hypot(w / 2, h) * 2.1;
    const star = (index: number) => {
      const far = 60 + Math.sqrt(((index * 73) % 97) / 97) * 430;
      const turn = index * 2.39996;
      const [x, y] = [500 + Math.cos(turn) * far, 500 + Math.sin(turn) * far];
      const big = 1 + ((index * 31) % 5) * 0.55;
      // A short way of the circle with each: seen for a night, they are lines.
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big.toFixed(1)}" fill="${['#fff', '#ffe8b8', '#c8dcff'][index % 3]}"/><path class="trail" d="M${x.toFixed(1)} ${y.toFixed(1)} A${far.toFixed(1)} ${far.toFixed(1)} 0 0 0 ${(500 + Math.cos(turn - 0.34) * far).toFixed(1)} ${(500 + Math.sin(turn - 0.34) * far).toFixed(1)}" fill="none" stroke="${['#fff', '#ffe8b8', '#c8dcff'][index % 3]}" stroke-width="${(big * 0.7).toFixed(1)}" stroke-linecap="round" opacity="0.5"/>`;
    };
    const wheel = p.prop(`<svg viewBox="0 0 1000 1000" aria-hidden="true">${range(150, star).join('')}<g><circle cx="500" cy="196" r="54" fill="#fff6d0" opacity="0.18"/><circle cx="500" cy="196" r="34" fill="#fff6d8"/><circle cx="490" cy="188" r="6" fill="#ece0b8"/><circle cx="511" cy="204" r="8" fill="#ece0b8"/></g></svg>`, mid, round, round, hub + round / 2);
    wheel.style.transformOrigin = '50% 50%';
    track(wheel, [[300, { r: -80 }, SOFT], [8300, { r: 280 }]]);
    for (const trail of wheel.querySelectorAll('.trail')) trail.animate([{ opacity: 0 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0.55, offset: 0.7 }, { opacity: 0 }], { delay: 300, duration: 8000, fill: 'both' });
    // At the end of the night the morning star, and day.
    const dawn = p.sky('linear-gradient(#7a9cd0, #f4d8b8 62%, #ffe8c0)');
    track(dawn, [[6400, { o: 0 }, SOFT], [9300, { o: 0.94 }]]);
    const morning = p.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12" fill="#fff" opacity="0.25"/><path d="M20 2 L23 17 L38 20 L23 23 L20 38 L17 23 L2 20 L17 17 Z" fill="#fff"/></svg>', mid + Math.min(w * 0.36, h * 0.72), h * 0.09, h * 0.09, p.floor - h * 0.3);
    track(morning, [[6200, { o: 0, s: 0.4 }, OUT], [7400, { o: 1, s: 1 }], [9900, { o: 0.85, y: -h * 0.03 }]]);
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V26 C90 6 300 4 400 24 V60 Z" fill="#2c4a48"/><path d="M0 60 V40 C120 26 280 28 400 40 V60 Z" fill="#24403c"/></svg>', mid, w, h * 0.17);
    const tall = h * 0.8;
    const wide = Math.min(tall * 1.15, w * 1.12);
    const greens = ['#4c8a5c', '#3c7450', '#5c9c68', '#2f6446'];
    const crown = range(230, (index) => {
      const turn = index * 2.39996;
      const far = Math.sqrt((index + 0.5) / 230);
      const [x, y] = [150 + Math.cos(turn) * far * 138, 84 + Math.sin(turn) * far * 74];
      return leaf(x, y - 8, Math.cos(turn) * -24 * far, 0.85 + ((index * 7) % 5) * 0.09, greens[(index * 5) % 4]!);
    });
    p.prop(svg('0 0 300 250', `<path d="M118 246 C132 228 134 196 132 160 C120 146 92 138 70 118 L78 110 C100 126 124 130 138 138 C140 122 138 104 134 84 H146 C148 104 152 122 158 138 C174 128 200 126 222 108 L230 116 C208 138 182 146 170 160 C166 196 170 228 184 246 C170 240 162 244 152 246 C142 244 132 240 118 246 Z" fill="#6a5040" stroke="#3c2a20" stroke-width="2.400" stroke-linejoin="round"/><path d="M144 160 C142 190 142 214 136 238 M156 156 C158 190 160 214 166 238" fill="none" stroke="#4c382c" stroke-width="2"/><ellipse cx="150" cy="84" rx="136" ry="70" fill="#2a5a40"/>${crown.join('')}`), mid, wide, tall, p.floor - h * 0.04);
    // The seat is of stone, with fresh grass on it, and nobody is drawn there.
    const seat = Math.min(h * 0.34, w * 0.5);
    const glow = p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="daily-vesak-glow"><stop offset="0" stop-color="#fff0c0" stop-opacity="0.850"/><stop offset="1" stop-color="#fff0c0" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#daily-vesak-glow)"/></svg>', mid, seat * 1.5, seat * 1.5, p.floor + seat * 0.42);
    track(glow, [[900, { o: 0 }, SOFT], [5200, { o: 0.75 }, SOFT], [9200, { o: 1 }]]);
    p.prop(svg('0 0 160 50', `<path d="M10 18 H150 L144 46 H16 Z" fill="#c8c0b0" stroke="#6a6254" stroke-width="2.400" stroke-linejoin="round"/><path d="M4 10 H156 V20 H4 Z" fill="#dcd4c4" stroke="#6a6254" stroke-width="2.400" stroke-linejoin="round"/><g fill="none" stroke="#8c8474" stroke-width="1.800">${range(7, (one) => `<path d="M${24 + one * 16} 42 C${20 + one * 16} 32 ${26 + one * 16} 26 ${32 + one * 16} 26 C${38 + one * 16} 26 ${44 + one * 16} 32 ${40 + one * 16} 42"/>`).join('')}</g><path d="M30 6 H130 V12 H126 V24 H34 V12 H30 Z" fill="#c8944c" stroke="#6a4414" stroke-width="2.200" stroke-linejoin="round"/><path d="M34 12 H126 M38 18 H122" stroke="#f0cc8c" stroke-width="1.800"/><path d="M36 24 v5 M46 24 v5 M56 24 v5 M66 24 v5 M76 24 v5 M86 24 v5 M96 24 v5 M106 24 v5 M116 24 v5 M124 24 v5" stroke="#6a4414" stroke-width="1.600"/>`), mid, seat, seat * 0.3125, p.floor - h * 0.012);
    // Now and then a leaf comes down, and lies still.
    for (const index of range(5, (one) => one)) {
      const at = 1700 + index * 1350;
      const x = mid + (index - 2) * seat * 0.4;
      const falls = p.prop(`<svg viewBox="-12 -1 24 26" aria-hidden="true">${leaf(0, 0, 0, 1, '#8cbc70')}</svg>`, x, h * 0.034, h * 0.037, p.floor - h * 0.02 - (index % 2) * h * 0.02);
      track(falls, [[at, { y: -h * 0.36, o: 0 }], [at + 150, { o: 1 }, SOFT], ...range(4, (step): Key => [at + 150 + (step + 1) * 480, { x: (step % 2 ? -1 : 1) * h * 0.03, y: -h * 0.36 * (1 - (step + 1) / 4), r: step === 3 ? 80 : step % 2 ? 30 : -30 }, SOFT])]);
    }
    p.say('gust', 600, 4200);
    p.say('cheep', 7600, 8600);
  }],
  show: { calm: true, shapes: ['leaf', 'dot'], colors: ['#fff6d8', '#8cbc70', '#c8dcff', '#f4d8b8'] },
};
export default day;
