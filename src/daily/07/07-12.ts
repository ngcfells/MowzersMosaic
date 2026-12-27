/** Different Colored Eyes Day: tiles close like eyelids, open once as pairs of eyes, and wink out; two eyes in the dark, one a sun and one a moon, and a white cat forms around them. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const [GOLD, BLUE] = ['#f8b830', '#58b4f0'];

const day: DayScene = {
  reload: [5400, (b) => {
    const { left, top, width, height } = b.box;
    const [closes, opens, looks, winks] = [250, 1500, 2100, 3500];
    const colors = [GOLD, BLUE, '#7cc85c', '#c08c50', '#a08ce0'];
    for (const tile of b.tiles) {
      // Two tiles are one face, and no face has two alike.
      const pair = Math.floor(tile.col / 2);
      const right = tile.col % 2;
      const face = tile.row * 31 + pair * 17;
      const color = colors[(face + (right ? 1 + (face % 3) : 0)) % colors.length]!;
      const at = closes + ((tile.x - left) / width) * 250 + ((tile.y - top) / height) * 350;
      const night = cover(tile, 'inset:-1px;background:#1c1830');
      night.style.transformOrigin = '50% 0';
      track(night, [[at, { sy: 0 }, IN], [at + 330, { sy: 1 }]]);
      const open = opens + ((face * 13) % 9) * 45;
      const eye = cover(tile, 'inset:4%;display:grid;place-items:center', `<svg viewBox="0 0 40 40" aria-hidden="true" style="width:100%;height:100%"><path d="M2 21 C8 7 32 7 38 21 C32 34 8 34 2 21 Z" fill="${color}" stroke="#0c0a18" stroke-width="2"/><g class="see" style="transform-origin:20px 20px"><ellipse cx="20" cy="20.500" rx="4.600" ry="11" fill="#0c0a18"/><circle cx="16" cy="14.500" r="2.800" fill="#fff"/></g></svg>`);
      const shut = winks + ((face * 7) % 12) * 100 + right * 90;
      // A blink in the middle, everybody at once, as happens.
      track(eye, [[open, { sy: 0 }, OUT], [open + 170, { sy: 1 }], [looks + 700, { sy: 1 }, IN], [looks + 770, { sy: 0.050 }, OUT], [looks + 870, { sy: 1 }], [shut, { sy: 1 }, IN], [shut + 110, { sy: 0 }]]);
      const see = eye.querySelector<SVGElement>('.see')!;
      see.animate([{ transform: 'none', easing: 'ease-in-out' }, { transform: 'translate(-6px, 0)', offset: 0.250 }, { transform: 'translate(-6px, 0)', offset: 0.450, easing: 'ease-in-out' }, { transform: 'translate(6px, 0)', offset: 0.650 }, { transform: 'translate(6px, 0)', offset: 0.850, easing: 'ease-in-out' }, { transform: 'none' }], { delay: looks - 300, duration: 1600, fill: 'both' });
      const last = Math.max(shut + 260, 4500 + b.random() * 350);
      track(tile.el, [[last, { s: 1, o: 1 }, IN], [last + 330, { s: 0.300, o: 0 }]]);
    }
    b.say('swish', closes + 150);
    b.say('pluck', ...range(5, (one) => opens + one * 80));
    b.say('tok', looks + 740, ...range(6, (one) => winks + 60 + one * 200));
    b.voice('trill2', 2400, 1, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('#0c0c20');
    const sides = p.sky('linear-gradient(90deg, #f89c38 0%, #f8d078 34%, #7c84c0 60%, #1c3074 100%)');
    sides.style.isolation = 'isolate';
    const [rise, sees, forms, full] = [500, 2500, 3900, 6300];
    track(sides, [[forms, { o: 0 }, SOFT], [full + 600, { o: 1 }]]);
    const tall = Math.min(h * 0.900, w * 0.980 / 0.900);
    const wide = tall * 0.900;
    // The head, in front of us: white, and nearly as wide as the sky.
    const headTop = p.floor - tall;
    const at = (x: number, y: number) => ({ x: mid - wide / 2 + (x / 180) * wide, y: headTop + (y / 200) * tall });
    const body = p.prop(svg('0 0 180 200', '<path d="M40 200 C36 168 52 150 90 150 C128 150 144 168 140 200 Z" fill="#f4f4fc"/><path d="M22 92 L24 14 C26 6 34 6 40 14 L70 44 Z" fill="#fbfbff" stroke="#8c94b8" stroke-width="2.600" stroke-linejoin="round"/><path d="M158 92 L156 14 C154 6 146 6 140 14 L110 44 Z" fill="#eceffc" stroke="#8c94b8" stroke-width="2.600" stroke-linejoin="round"/><path d="M33 66 L33 28 L54 48 Z" fill="#ffc8c8"/><path d="M147 66 L147 28 L126 48 Z" fill="#d8c0e4"/><path d="M90 36 C140 36 168 66 168 104 C168 146 134 170 90 170 C46 170 12 146 12 104 C12 66 40 36 90 36 Z" fill="#fbfbff" stroke="#8c94b8" stroke-width="2.600"/><path d="M90 38 C138 38 166 68 166 104 C166 144 134 168 90 168 C120 140 124 80 90 38 Z" fill="#dfe6fa" opacity="0.700"/>'), mid, wide, tall, p.floor);
    body.style.zIndex = '3';
    track(body, [[forms, { o: 0 }, SOFT], [full, { o: 1 }], [full + 500, { r: 0 }]]);
    // It is drawn as frost is drawn: a line first, then more lines.
    const face = p.prop(svg('0 0 180 200', '<path d="M82 124 H98 L90 133 Z" fill="#ff9cb0" stroke="#a84c68" stroke-width="2" stroke-linejoin="round"/><path class="line" pathLength="1" d="M90 133 V141 C84 152 68 150 64 142 M90 141 C96 152 112 150 116 142" fill="none" stroke="#6c7498" stroke-width="3.200" stroke-linecap="round"/><path class="line" pathLength="1" d="M52 128 L6 118 M52 136 L4 140 M54 144 L12 160 M128 128 L174 118 M128 136 L176 140 M126 144 L168 160" fill="none" stroke="#aeb8dc" stroke-width="2.200" stroke-linecap="round"/>'), mid, wide, tall, p.floor);
    face.style.zIndex = '4';
    track(face, [[forms + 1000, { o: 0 }], [full, { o: 1 }]]);
    const edge = p.prop(svg('0 0 180 200', '<path d="M90 36 C80 36 74 39 68 43 L40 14 C34 6 26 6 24 14 L21 76 C14 88 12 96 12 104 C12 146 46 170 90 170 C134 170 168 146 168 104 C168 96 166 88 159 76 L156 14 C154 6 146 6 140 14 L112 43 C106 39 100 36 90 36 Z" fill="none" stroke="#c4d4ff" stroke-width="2.600" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>'), mid, wide, tall, p.floor);
    edge.style.zIndex = '4';
    edge.querySelector('path')!.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.800 }, { strokeDashoffset: 0, opacity: 0 }], { delay: forms - 600, duration: 2800, fill: 'both', easing: 'ease-in-out' });
    const eyeAt = [at(56, 100), at(124, 100)];
    const size = wide * 0.260;
    for (const [index, spot] of eyeAt.entries()) {
      const sun = index === 0;
      // First they were only a sun and a moon, coming up on the two sides of the same night.
      const star = p.prop(sun
        ? svg('0 0 100 100', `<g class="rays" style="transform-origin:50px 50px">${range(12, (one) => `<path d="M50 2 L55 18 H45 Z" transform="rotate(${one * 30} 50 50)" fill="#ffd868"/>`).join('')}</g><circle cx="50" cy="50" r="30" fill="${GOLD}"/><circle cx="50" cy="50" r="30" fill="none" stroke="#ffe8a0" stroke-width="3"/>`)
        : svg('0 0 100 100', `<circle cx="50" cy="50" r="40" fill="${BLUE}" opacity="0.200"/><circle cx="50" cy="50" r="30" fill="${BLUE}"/><circle cx="40" cy="42" r="6" fill="#88ccf8"/><circle cx="60" cy="58" r="8" fill="#88ccf8"/><circle cx="60" cy="36" r="4" fill="#88ccf8"/><circle cx="50" cy="50" r="30" fill="none" stroke="#c4e8ff" stroke-width="3"/>`), spot.x, size, size, spot.y + size / 2);
      star.style.zIndex = '5';
      star.style.transformOrigin = '50% 50%';
      const side = sun ? -1 : 1;
      track(star, [[rise, { x: side * w * 0.300, y: h * 0.800, s: 1 }, OUT], [rise + 1500, { x: side * wide * 0.050, y: -h * 0.030 }, SOFT], [sees, { x: 0, y: 0 }], [full - 200, { o: 1 }, SOFT], [full + 200, { o: 0, s: 1.200 }]]);
      star.querySelector('.rays')?.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(90deg)' }], { duration: 9000 });
      const color = sun ? GOLD : BLUE;
      const eye = p.prop(`<svg viewBox="0 0 100 100" aria-hidden="true" overflow="visible"><g class="lid" style="transform-origin:50px 52px"><path d="M8 54 C22 14 78 14 92 54 C78 88 22 88 8 54 Z" fill="${color}" stroke="#2c3050" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="51" r="25" fill="${sun ? '#ffd868' : '#94d4fc'}" opacity="0.700"/><g class="see"><ellipse class="slit" cx="50" cy="51" rx="8" ry="27" fill="#0c0a18"/><circle cx="39" cy="36" r="7" fill="#fff"/></g></g></svg>`, spot.x, size, size, spot.y + size / 2);
      eye.style.zIndex = '6';
      track(eye, [[sees, { o: 0 }], [sees + 500, { o: 1 }]]);
      const lid = eye.querySelector<SVGElement>('.lid')!;
      const blinks = [sees + 900, full + 500, ...(sun ? [8700] : [])];
      lid.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: sees, duration: 450, easing: OUT, fill: 'both' });
      for (const when of blinks) lid.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.04)', offset: 0.400 }, { transform: 'scaleY(0.04)', offset: when === 8700 ? 0.700 : 0.500 }, { transform: 'scaleY(1)' }], { delay: when, duration: when === 8700 ? 700 : 260 });
      // Left, right: who is there? And then it has seen you, and is not sorry.
      eye.querySelector<SVGElement>('.see')!.animate([{ transform: 'none' }, { transform: 'translate(-12px, 0)', offset: 0.200 }, { transform: 'translate(-12px, 0)', offset: 0.400 }, { transform: 'translate(12px, 0)', offset: 0.580 }, { transform: 'translate(12px, 0)', offset: 0.780 }, { transform: 'none' }], { delay: sees + 1200, duration: 2400, easing: 'ease-in-out' });
      eye.querySelector<SVGElement>('.slit')!.animate([{ rx: '8px' }, { rx: '17px' }], { delay: full + 700, duration: 900, easing: 'ease-in-out', fill: 'both' });
    }
    for (const one of range(phone ? 16 : 34, (index) => index)) {
      const spark = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#e4ecff"/></svg>', ((one * 0.755 + 0.050) % 1) * w, h * (0.014 + (one % 3) * 0.008), h * (0.014 + (one % 3) * 0.008), p.floor - h * (0.050 + ((one * 0.570 + 0.200) % 1) * 0.900));
      spark.style.zIndex = '1';
      spark.style.transformOrigin = '50% 50%';
      track(spark, range(8, (each): Key => [each * 1300 + one * 40, { s: (each + one) % 2 ? 1 : 0.300, r: each * 45 }, SOFT]));
    }
    p.say('theremin', rise + 200);
    p.say('candle', forms, forms + 700, forms + 1400);
    p.voice('trill1', full + 300, 0.900);
    p.voice('purr', full + 1000);
    p.voice('meow2', 8800);
  }],
  show: { shapes: ['star', 'dot', 'heart'], colors: [GOLD, BLUE, '#fbfbff', '#ff9cb0'] },
};
export default day;
