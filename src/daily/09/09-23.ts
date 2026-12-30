/** Sign Languages Day: hands spell along the rows, and each letter takes its tile; two cats talk from hill to hill with their paws, and the joke gets there over the storm. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c2c34';
/** An open hand with its fingers up, as each is held: 1 is straight, 0 is folded. */
const HAND = (fingers: readonly number[], thumb: number, tone: string) => {
  const finger = (x: number, tall: number, up: number) => { const top = up > 0.500 ? 52 - tall : 44; return `<path d="M${x} 58 V${top + 6} C${x} ${top - 2} ${x + 12} ${top - 2} ${x + 12} ${top + 6} V58 Z" fill="${tone}" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/>`; };
  return `<path d="M30 78 V1400 H66 V78 Z" fill="#4c7cb4" stroke="${L}" stroke-width="2.600"/>${thumb > 0.500 ? `<path d="M26 72 C14 64 6 56 4 48 C6 40 14 42 18 48 L32 60 Z" fill="${tone}" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/>` : ''}${[[24, 34], [36, 42], [48, 38], [60, 28]].map(([x, tall], one) => finger(x!, tall!, fingers[one]!)).join('')}<path d="M24 54 H72 V72 C72 88 62 94 48 94 C34 94 24 88 24 72 Z" fill="${tone}" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/><path d="M25.500 52 H70.500 V60 H25.500 Z" fill="${tone}"/>${thumb > 0.500 ? '' : `<path d="M24 74 C32 66 44 66 54 70 C60 74 56 82 48 80 L30 82 Z" fill="${tone}" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/>`}`;
};
/** The shapes are: I love you (thumb, first and last), an open five, two, one, and a closed hand. */
const SHAPES: readonly (readonly [readonly number[], number])[] = [[[1, 1, 1, 1], 1], [[1, 1, 0, 0], 0], [[1, 0, 0, 0], 0], [[1, 1, 1, 1], 0], [[1, 0, 0, 1], 1], [[0, 0, 0, 0], 0]];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const [comes, spells, ends] = [80, 500, 4700];
    // Two rows to a hand, or three; it reads them as it goes, and what is read is taken along.
    const lines = Math.max(3, Math.min(5, Math.round(b.rows / 3)));
    const per = b.rows / lines;
    const each = (ends - spells) / lines;
    const size = Math.min(width * 0.260, (height / lines) * 0.950);
    const tones = ['#f4c49c', '#a86c44', '#e4a87c', '#6c4430', '#f8d4b4'];
    const lineOf = (row: number) => Math.min(lines - 1, Math.floor(row / per));
    for (const line of range(lines, (index) => index)) {
      const from = spells + line * each;
      const way = line % 2 ? -1 : 1;
      const y = b.box.top + ((line + 0.500) / lines) * height;
      const hand = b.prop(SHAPES.map(([fingers, thumb], one) => `<div class="sign" style="position:absolute;inset:0;opacity:0" data-one="${one}">${svg('0 0 80 116', HAND(fingers, thumb, tones[line % 5]!)).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`).join(''), left + width / 2, y, size * 0.690, size);
      hand.style.zIndex = '7';
      const out = b.view.width * 0.500 + size;
      const ms = each * 1.050;
      const steps = 6;
      track(hand, [[Math.max(comes, from - 200), { x: -way * out, y: 0 }, OUT], [from, { x: -way * width * 0.500 }], ...range(steps, (one): Key[] => { const at = from + ((one + 0.600) / steps) * ms; const x = way * width * ((one + 1) / steps - 0.500); return [[at, { x, y: -size * 0.060 }, SOFT], [at + (ms / steps) * 0.350, { y: 0 }]]; }).flat(), [from + ms + 220, { x: way * out }]]);
      hand.querySelectorAll<HTMLElement>('.sign').forEach((sign, one) => {
        const at = from + (((one + SHAPES.length - line) % SHAPES.length) / steps) * ms;
        sign.animate([{ opacity: 0 }, { opacity: 1 }], { delay: at === from ? 0 : at, duration: 1, fill: 'both' });
        if ((one + SHAPES.length - line) % SHAPES.length < steps - 1) sign.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + ms / steps, duration: 1, fill: 'forwards' });
      });
      b.say('swish', from + 80, from + each * 0.600);
    }
    for (const tile of b.tiles) {
      const line = lineOf(tile.row);
      const way = line % 2 ? -1 : 1;
      const part = way > 0 ? (tile.x - left) / width : 1 - (tile.x - left) / width;
      const at = spells + line * each + part * each * 1.050 + 60 + b.random() * 50;
      const up = b.box.top + ((line + 0.500) / lines) * height - tile.y;
      track(tile.el, [[at, { x: 0, y: 0, s: 1, r: 0 }, OUT], [at + 170, { x: way * b.size, y: up * 0.500 - size * 0.150, s: 0.800, r: way * 20 }, IN], [at + 480, { x: way * width * 0.300, y: up, s: 0.200, r: way * 90 }], [at + 500, { o: 0 }]]);
      tile.el.style.zIndex = '4';
    }
    b.say('jingle', ends + 100);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#5c6c8c, #a4b4c4)');
    const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    // Nobody can hear a word in this. It is a very good thing that nobody has to.
    for (const one of range(phone ? 3 : 6, (index) => index)) {
      const n = phone ? 3 : 6;
      const cloud = p.prop(svg('0 0 160 70', '<path d="M16 60 C-4 60 0 34 20 36 C22 10 54 6 66 24 C82 0 126 6 126 34 C152 30 156 60 134 60 Z" fill="#48546c"/>'), w * ((one + 0.500) / n), h * 0.460, h * 0.200, p.floor - h * (0.700 + (one % 2) * 0.080));
      cloud.style.zIndex = '1';
      track(cloud, [[0, { x: -w * 0.060 }], [10000, { x: w * 0.120 }]]);
    }
    const drops = phone ? 26 : 56;
    for (const one of range(drops, (index) => index)) {
      const at = ((one * 0.618) % 1) * 700;
      const drop = p.prop('<svg viewBox="0 0 20 40" preserveAspectRatio="none" aria-hidden="true"><path d="M18 2 L4 38" stroke="#dce8f8" stroke-width="3" stroke-linecap="round" opacity="0.700"/></svg>', w * (((one * 0.755) % 1) * 1.200), h * 0.030, h * 0.070, p.floor - h * 0.900);
      drop.style.zIndex = one % 3 ? '2' : '8';
      drop.animate([{ translate: '0 0' }, { translate: `${-w * 0.120}px ${h * 1.050}px` }], { delay: at, duration: 700 + (one % 4) * 60, iterations: 12, easing: 'linear' });
    }
    const flash = p.prop('', mid, w * 1.020, h * 1.200, p.floor + h * 0.050);
    flash.style.cssText += ';background:#fff;z-index:1';
    const strikes = [2350, 5150];
    track(flash, [[0, { o: 0 }], ...strikes.flatMap((at): Key[] => [[at, { o: 0 }], [at + 30, { o: 0.800 }], [at + 110, { o: 0.100 }], [at + 150, { o: 0.600 }], [at + 380, { o: 0 }]])]);
    const bolt = p.prop(svg('0 0 60 140', '<path d="M34 2 L8 74 H28 L16 138 L54 58 H32 L48 2 Z" fill="#ffe87c" stroke="#3c2c34" stroke-width="2.600" stroke-linejoin="round"/>'), mid, h * 0.170, h * 0.400, p.floor - h * 0.330);
    bolt.style.zIndex = '2';
    track(bolt, [[0, { o: 0 }], ...strikes.flatMap((at): Key[] => [[at, { o: 0 }], [at + 1, { o: 1 }], [at + 330, { o: 1 }], [at + 420, { o: 0 }]])]);
    // Two hills, and a valley of weather between them.
    const top = h * (phone ? 0.300 : 0.360);
    const apart = phone ? w * 0.290 : Math.min(w * 0.330, h * 0.720);
    for (const side of [-1, 1] as const) p.prop(`<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 C24 30 66 4 100 4 C134 4 176 30 200 100 Z" fill="${side < 0 ? '#6c9c5c' : '#5c8c54'}" ${S} vector-effect="non-scaling-stroke"/></svg>`, mid + side * apart, Math.max(h * 0.900, w * 0.560), top, p.floor + h * 0.010).style.zIndex = '3';
    const tall = h * (phone ? 0.340 : 0.400);
    const scale = tall / 64;
    const foot = p.floor - top + h * 0.040;
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    // First one, then the other. The third thing that is said is the joke.
    const cast = [{ side: -1, paint: 0 }, { side: 1, paint: 3 }] as const;
    const turns = [500, 3600];
    const signs: readonly Arms[] = [[[-1, [4, 26]], [1, [46, 26]]], [[-1, [18, 40]], [1, [32, 40]]], [[-1, [10, 46]], [1, [44, 16]]], [[-1, [20, 34]], [1, [44, 40]]]];
    for (const [index, { side, paint }] of cast.entries()) {
      const coat = catCoat(paint);
      const pose = (mood: 'calm' | 'happy', arms: Arms) => { const cat = p.prop(catSitSvg(paint, mood, 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M14 11 C16 2 34 2 36 11 L42 14 H8 Z" fill="#ffd44c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>${catHold(coat, '', arms as never)}</svg>`), mid + side * apart, tall * 0.780, tall, foot); cat.style.zIndex = '5'; return cat; };
      const rest = pose('calm', [[-1, [15, 50]], [1, [35, 50]]]);
      const talking = signs.map((arms) => pose(index ? 'happy' : 'calm', arms));
      const laugh = pose('happy', [[-1, [18, 50]], [1, [32, 50]]]);
      const start = turns[index]!;
      const beat = 330;
      const said = 7;
      const stop = start + said * beat;
      const laughs = index ? 3300 : 6250;
      const quiet: Key[] = index ? [[0, { o: 1 }], [laughs, { o: 1 }], [laughs + 1, { o: 0 }]] : [[0, { o: 1 }], [start, { o: 1 }], [start + 1, { o: 0 }], [stop, { o: 0 }], [stop + 1, { o: 1 }], [laughs, { o: 1 }], [laughs + 1, { o: 0 }]];
      track(rest, quiet);
      for (const [one, el] of talking.entries()) track(el, [[0, { o: 0 }], ...range(said, (turn) => turn).filter((turn) => turn % signs.length === one).flatMap((turn): Key[] => [[start + turn * beat, { o: 0, r: 0 }], [start + turn * beat + 1, { o: 1 }], [start + turn * beat + 150, { r: turn % 2 ? 3 : -3 }], [start + (turn + 1) * beat, { o: 1 }], [start + (turn + 1) * beat + 1, { o: 0 }]])]);
      // It holds its belly. So does the other. So, soon, does the hill.
      const from = index ? [[laughs, start], [stop, 10000]] : [[laughs, 10000]];
      track(laugh, [[0, { o: 0 }], ...from.flatMap(([a, z]): Key[] => { const beats = Math.floor((Math.min(z!, 9850) - a! - 60) / 150); return [[a!, { o: 0 }], [a! + 1, { o: 1 }], ...range(beats, (one): Key => [a! + 60 + one * 150, { y: one % 2 ? 0 : -h * 0.013, r: one % 4 < 2 ? 3 : -3 }]), ...(z! < 10000 ? [[z!, { o: 1, y: 0, r: 0 }] as Key, [z! + 1, { o: 0 }] as Key] : [])]; })]);
      // What was said, seen: it goes over the valley in a bow, through rain and all.
      for (const turn of range(said, (one) => one)) {
        const at = start + turn * beat + 60;
        const word = p.prop(svg('0 0 60 40', `<path d="M6 20 C6 8 18 3 30 3 C44 3 54 9 54 20 C54 31 44 36 30 36 C18 36 6 32 6 20 Z" fill="#fff" ${S}/>${turn === said - 1 ? '<path d="M20 16 q3 -4 6 0 M34 16 q3 -4 6 0" fill="none" stroke="#3c2c34" stroke-width="2.600" stroke-linecap="round"/><path d="M20 21 H40 C39 31 21 31 20 21 Z" fill="#e8545c" stroke="#3c2c34" stroke-width="2"/>' : `<circle cx="${20}" cy="20" r="3.400" fill="#4c7cb4"/><circle cx="30" cy="20" r="3.400" fill="#e8a43c"/><circle cx="40" cy="20" r="3.400" fill="#5cac6c"/>`}`), mid + side * (apart - scale * 16), h * 0.110, h * 0.073, foot - tall * 0.620);
        word.style.zIndex = '6';
        const over = -side * (apart * 2 - scale * 32);
        track(word, [[at, { s: 0.200, o: 0 }], [at + 1, { o: 1 }], ...range(8, (one): Key => { const part = (one + 1) / 8; return [at + part * 760, { x: over * part, y: -4 * part * (1 - part) * h * 0.180, s: 0.500 + 0.500 * Math.sin(part * Math.PI) + (turn === said - 1 ? 0.300 : 0), r: Math.sin(part * 9) * 8 }]; }), [at + 860, { s: 0 }]]);
      }
    }
    p.say('rumble', 200, strikes[0]! + 200, strikes[1]! + 200);
    p.say('gust', 1400, 4400, 7600);
    p.say('swish', ...range(7, (one) => turns[0]! + one * 330), ...range(7, (one) => turns[1]! + one * 330));
    p.voice('trill1', 3000);
    p.voice('trill2', 6500);
    p.voice('kitten1', 7400, 0.900);
  }],
  show: { shapes: ['heart', 'star', 'drop'], colors: ['#4c7cb4', '#ffd44c', '#5cac6c', '#e8545c'] },
};
export default day;
