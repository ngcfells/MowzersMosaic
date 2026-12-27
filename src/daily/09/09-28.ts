/** Good Neighbor Day: walls between the squares fold down like flaps, and all the tiles are at one place, chatting; a fence, a cup, a cake over it, a ladder, a gate, and there is no fence. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#3c3030';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const [homes, folds, party, ends] = [80, 1000, 2100, 4600];
    const papers = ['#f8d4a4', '#c4e0b4', '#b4d8ec', '#f4bcc4', '#dcc8f0', '#fcec9c'];
    // Everybody lived so close, and nobody knew.
    const reach = Math.hypot(width, height) / 2;
    const count = b.tiles.length;
    const radius = Math.sqrt(count / Math.PI) * b.size * 0.620;
    const near = b.tiles.map((tile) => ({ tile, far: Math.hypot(tile.dx, tile.dy) })).sort((one, two) => one.far - two.far);
    for (const [index, { tile, far }] of near.entries()) {
      const own = b.random();
      const at = homes + own * 400;
      const room = cover(tile, `inset:0;background:${papers[Math.floor(own * 600) % 6]!};border-radius:22%`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="13" cy="17" r="3.200" fill="${L}"/><circle cx="27" cy="17" r="3.200" fill="${L}"/><path class="shut" d="M15 27 H25" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path class="talk" d="M13 24 H27 C26 33 14 33 13 24 Z" fill="#c8444c" stroke="${L}" stroke-width="2" stroke-linejoin="round" opacity="0"/></svg>`);
      track(room, [[at, { o: 0 }], [at + 200, { o: 1 }]]);
      // Four walls of its own; they go down outward, like the sides of a cake box.
      const down = folds + (far / reach) * 500 + own * 80;
      for (const side of [0, 1]) {
        const wall = cover(tile, side ? 'top:0;bottom:0;right:-9%;width:18%;background:#a8745c;border-radius:2px;z-index:3' : 'left:0;right:0;bottom:-9%;height:18%;background:#a8745c;border-radius:2px;z-index:3');
        wall.style.transformOrigin = side ? '100% 50%' : '50% 100%';
        track(wall, [[at, { o: 0 }], [at + 200, { o: 1 }], [down, side ? { sx: 1 } : { sy: 1 }, IN], [down + 170, side ? { sx: 4.500, o: 0.800 } : { sy: 4.500, o: 0.800 }], [down + 330, side ? { sx: 0 } : { sy: 0 }], [down + 340, { o: 0 }]]);
      }
      tile.el.querySelectorAll<HTMLElement>('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 100, duration: 150, fill: 'both' }));
      // The first at the party is always the one from next door. The last brings chairs.
      const a = index * 2.39996;
      const r = Math.sqrt((index + 0.500) / count) * radius;
      const to = { x: Math.cos(a) * r - tile.dx, y: Math.sin(a) * r - tile.dy + height * 0.040 };
      const go = party + (index / count) * 700;
      const beats = Math.floor((ends - go - 620) / 170);
      const mine = Math.floor(own * 4);
      track(tile.el, [[go, { x: 0, y: 0 }, SOFT], [go + 520, { ...to }], ...range(beats, (one): Key => { const speaks = (one + mine) % 4 === 0; return [go + 620 + one * 170, { x: to.x, y: to.y - (speaks ? b.size * 0.220 : 0), r: speaks ? (one % 2 ? 9 : -9) : 0 }]; }), [ends + own * 200, { x: to.x, y: to.y }, IN], [ends + 650 + own * 200, { x: to.x + Math.cos(a) * b.view.width * 0.750, y: to.y + Math.sin(a) * b.view.height * 0.750 }]]);
      const talk = room.querySelector('.talk')!;
      const shut = room.querySelector('.shut')!;
      talk.animate([{ opacity: 0 }, { opacity: 1 }], { delay: go + 560, duration: 680, iterations: Math.max(1, Math.floor((ends - go) / 680)), easing: 'steps(2, jump-none)', direction: mine % 2 ? 'alternate' : 'alternate-reverse' });
      shut.animate([{ opacity: 1 }, { opacity: 0 }], { delay: go + 560, duration: 1, fill: 'both' });
      tile.el.style.zIndex = '4';
    }
    const balloon = b.prop(svg('0 0 120 90', `<path d="M10 40 C10 16 32 6 60 6 C90 6 110 18 110 40 C110 62 90 72 64 72 L50 86 L48 71 C24 68 10 58 10 40 Z" fill="#fff" ${S}/><path d="M40 26 H68 C68 48 62 54 54 54 C46 54 40 48 40 26 Z M68 32 C80 32 78 46 65 45" fill="#e8a45c" ${S}/><path d="M46 20 q4 -4 0 -8 M58 20 q4 -4 0 -8" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/>`), b.mid.x + radius * 0.300, b.mid.y - radius - height * 0.040, Math.min(width * 0.420, 150), Math.min(width * 0.420, 150) * 0.750);
    balloon.style.zIndex = '6';
    track(balloon, [[party + 1000, { s: 0, o: 1 }, OUT], [party + 1180, { s: 1.100 }, SOFT], [party + 1300, { s: 1 }], [ends - 200, { s: 1 }, IN], [ends, { s: 0 }]]);
    b.say('tok', folds, folds + 160, folds + 330, folds + 500);
    b.say('squeak', party + 300, party + 1300);
    b.voice('kitten1', party + 800, 1.200, 0.400);
    b.voice('meow4', party + 1100, 1.300, 0.300);
    b.voice('chitter', party + 1500, 1.200, 0.350);
    b.voice('kitten2', party + 1900, 1.100, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#a4d8f0, #f4f4d8 75%)');
    for (const side of [-1, 1] as const) {
      const hw = h * (phone ? 0.400 : 0.560);
      p.prop(svg('0 0 120 130', `<path d="M10 128 V56 H110 V128 Z" fill="${side < 0 ? '#f4c48c' : '#b4d4a4'}" ${S}/><path d="M2 60 L60 12 L118 60 Z" fill="${side < 0 ? '#c8604c' : '#5c7c9c'}" ${S}/><path d="M${side < 0 ? 24 : 68} 72 H${side < 0 ? 52 : 96} V98 H${side < 0 ? 24 : 68} Z" fill="#fff4b4" ${S}/><path d="M${side < 0 ? 66 : 30} 128 V82 H${side < 0 ? 92 : 56} V128 Z" fill="#8c5c44" ${S}/>`), mid + side * (phone ? w * 0.420 : h * 0.860), hw, hw * 1.083, p.floor - h * 0.150).style.zIndex = '1';
    }
    p.prop('', mid, w * 1.020, h * 0.180).style.cssText += `;background:linear-gradient(#94c878, #74ac5c);border-top:3px solid ${L};box-sizing:border-box;z-index:2`;
    // The fence. It was here when they moved in, and one gets used to a fence.
    const foot = p.floor - h * 0.090;
    const boards = 5;
    const each = h * 0.052;
    const tallF = h * 0.330;
    const [cup, cake, ladder, gate, gone] = [700, 2300, 4000, 5700, 7200];
    const planks: HTMLElement[] = [];
    for (const one of range(boards, (index) => index)) {
      const plank = p.prop(`<svg viewBox="0 0 20 120" preserveAspectRatio="none" aria-hidden="true"><path d="M2 118 V16 L10 3 L18 16 V118 Z" fill="#fff" stroke="${L}" stroke-width="2.600" stroke-linejoin="round"/></svg>`, mid + (one - (boards - 1) / 2) * each, each * 0.960, tallF, foot);
      plank.style.zIndex = '4';
      planks.push(plank);
      const side = one < 2 ? -1 : 1;
      const at = gone + Math.abs(one - 2) * 160;
      // The middle three are a gate by five to six. By seven they are firewood.
      const opens: Key[] = one > 0 && one < 4 ? [[gate, { sx: 1, x: 0 }, SOFT], [gate + 450, { sx: 0.200, x: (one - 1) * -each * 0.850 - each * 0.500 }], [gone - 120, { sx: 0.200 }]] : [[gate, { x: 0 }]];
      track(plank, [...opens, [at, { r: 0, y: 0, o: 1 }, IN], [at + 420, { r: side * 88, y: h * 0.020 }], [at + 700, { o: 1 }], [at + 950, { o: 0 }]]);
      plank.style.transformOrigin = '50% 100%';
    }
    for (const up of [0.300, 0.680]) { const rail = p.prop('', mid, each * boards * 1.020, h * 0.022, foot - tallF * up); rail.style.cssText += `;background:#e4e0dc;border:2.600px solid ${L};box-sizing:border-box;z-index:3`; track(rail, [[gate, { o: 1 }], [gate + 120, { o: 0 }]]); }
    // The two of them. Over the summer they have learned that the other also likes cake.
    const tall = h * (phone ? 0.400 : 0.440);
    const apart = each * boards * 0.500 + tall * (phone ? 0.300 : 0.420);
    type Arms = readonly (readonly [1 | -1, readonly [number, number]])[];
    const CUP = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M-6 -6 H5 C5 3 3 6 -0.500 6 C-4 6 -6 3 -6 -6 Z M5 -3.500 C10 -3.500 9 2.500 4 2" fill="#e8745c" stroke="${L}" stroke-width="1.400" stroke-linejoin="round"/><path d="M-5 -6 C-3 -9.500 2 -9.500 4 -6 Z" fill="#fff" stroke="${L}" stroke-width="1.200" stroke-linejoin="round"/></g>`;
    const CAKE = (x: number, y: number) => `<g transform="translate(${x} ${y})"><path d="M-11 5 H11 L9 8 H-9 Z" fill="#fff" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/><path d="M-9 -5 H9 V5 H-9 Z" fill="#d89c5c" stroke="${L}" stroke-width="1.400"/><path d="M-9.500 -6 C-6 -9.500 6 -9.500 9.500 -6 V-2 C7 1 5 -3 2 -1 C-1 2 -4 -3 -6 -1 C-8 0 -9.500 -1 -9.500 -2 Z" fill="#fff4f0" stroke="${L}" stroke-width="1.300" stroke-linejoin="round"/><circle cx="0" cy="-10" r="2.600" fill="#d8343c" stroke="${L}" stroke-width="1.100"/></g>`;
    const poses: Record<string, { mood: 'calm' | 'happy'; arms: (inner: 1 | -1) => Arms; thing?: (inner: 1 | -1) => string }> = {
      rest: { mood: 'calm', arms: (inner) => [[inner, [25 + inner * 10, 50]]] },
      asks: { mood: 'calm', arms: (inner) => [[inner, [25 + inner * 24, 20]]] },
      cup: { mood: 'happy', arms: (inner) => [[inner, [25 + inner * 22, 24]]], thing: (inner) => CUP(25 + inner * 22, 17) },
      cake: { mood: 'happy', arms: (inner) => [[inner, [25 + inner * 22, 24]]], thing: (inner) => CAKE(25 + inner * 22, 13) },
      waves: { mood: 'happy', arms: (inner) => [[-inner as 1 | -1, [25 - inner * 21, 14]]] },
    };
    const plan: Record<string, readonly (readonly [string, number])[]> = {
      '-1': [['asks', 0], ['cup', cup + 720], ['rest', 1900], ['cake', cake - 200], ['waves', cake + 640], ['rest', ladder], ['waves', gate + 500], ['rest', gone + 500], ['waves', gone + 1500]],
      '1': [['cup', 0], ['rest', cup + 720], ['asks', cake - 100], ['cake', cake + 640], ['rest', ladder - 100], ['waves', gate + 700], ['rest', gone + 500], ['waves', gone + 1700]],
    };
    const paints = { '-1': 0, '1': 1 } as const;
    for (const side of [-1, 1] as const) {
      const inner = -side as 1 | -1;
      const paint = paints[`${side}`];
      const list = plan[`${side}`]!;
      for (const name of new Set(list.map(([pose]) => pose))) {
        const { mood, arms, thing } = poses[name]!;
        const holds = arms(inner);
        const free = holds[0]![0] > 0 ? 'left' : 'right';
        const cat = p.prop(catSitSvg(paint, mood, 'up', { front: free, tail: side > 0 }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${side < 0 ? '<path d="M13 35 C20 41 30 41 37 35 L36 40 C29 45 21 45 14 40 Z" fill="#5c8cc8" stroke="#3c3030" stroke-width="1.300" stroke-linejoin="round"/>' : '<path d="M15 35 C20 39 30 39 35 35 L38 58 H12 Z" fill="#e8a4b4" stroke="#3c3030" stroke-width="1.400" stroke-linejoin="round"/>'}${catHold(catCoat(paint), thing ? thing(inner) : '', holds as never)}</svg>`), mid + side * apart, tall * 0.780, tall, foot + h * 0.040);
        cat.style.zIndex = '5';
        const keys: Key[] = [[0, { o: 0 }]];
        for (const [index, [pose, from]] of list.entries()) {
          if (pose !== name) continue;
          const till = list[index + 1]?.[1] ?? 10000;
          keys.push([from, { o: 0 }], [from + 1, { o: 1 }]);
          for (const one of range(Math.floor((Math.min(till, 9900) - from - 100) / 260), (beat) => beat)) keys.push([from + 60 + one * 260, { r: name === 'rest' ? 0 : one % 2 ? 2.500 : -2.500, y: name === 'rest' && one % 2 ? -h * 0.004 : 0 }, SOFT]);
          if (till < 10000) keys.push([till, { o: 1 }], [till + 1, { o: 0 }]);
        }
        track(cat, keys[1]![0] === 0 ? keys.slice(2) : keys);
      }
    }
    // Things that go over a fence: first the cup.
    const over = (html: string, at: number, from: 1 | -1, size: number) => { const thing = p.prop(svg('-13 -14 26 26', html), mid, size, size, foot + h * 0.040 - tall * 0.640); thing.style.zIndex = '6'; const reach = apart - tall * 0.270; track(thing, [[at - 1, { x: from * reach, y: 0, o: 0 }], [at, { o: 1 }], ...range(8, (one): Key => { const part = (one + 1) / 8; return [at + part * 640, { x: from * reach * (1 - 2 * part), y: -4 * part * (1 - part) * h * 0.110, r: Math.sin(part * Math.PI) * from * -10 }]; }), [at + 641, { o: 0 }]]); };
    over(CUP(0, 0), cup + 80, 1, tall * 0.360);
    over(CAKE(0, 0), cake, -1, tall * 0.400);
    // A ladder on this side, a ladder on that: one can sit on the top and dangle.
    for (const side of [-1, 1] as const) {
      const rungs = p.prop(svg('0 0 40 130', `<path d="M8 128 V4 M32 128 V4" stroke="${L}" stroke-width="8" stroke-linecap="round"/>${range(6, (one) => `<path d="M8 ${20 + one * 20} H32" stroke="${L}" stroke-width="7"/><path d="M8 ${20 + one * 20} H32" stroke="#d8a45c" stroke-width="3.400"/>`).join('')}<path d="M8 128 V4 M32 128 V4" stroke="#d8a45c" stroke-width="4" stroke-linecap="round"/>`), mid + side * each * 1.500, h * 0.100, h * 0.325, foot + h * 0.020);
      rungs.style.zIndex = '4';
      rungs.style.transformOrigin = '50% 100%';
      const at = ladder + (side > 0 ? 300 : 0);
      track(rungs, [[at - 1, { o: 0, r: side * 80 }], [at, { o: 1 }, IN], [at + 300, { r: side * -7 }], [gate - 200, { r: side * -7 }, SOFT], [gate, { r: side * 70, o: 1 }], [gate + 10, { o: 0 }]]);
      p.say('tok', at + 300);
    }
    const chick = p.prop(svg('0 0 60 50', `<path d="M8 30 C8 14 22 8 32 12 C36 2 52 4 52 16 C52 22 48 26 46 30 C44 42 12 44 8 30 Z" fill="#ffe05c" ${S}/><path d="M52 15 L59 18 L52 21 Z" fill="#f0843c" ${S}/><circle cx="45" cy="14" r="2.600" fill="${L}"/><path d="M18 26 C24 22 30 26 30 32 C24 36 18 32 18 26 Z" fill="#f0c43c"/>`), mid, h * 0.070, h * 0.058, foot - tallF + h * 0.012);
    chick.style.zIndex = '5';
    // Somebody small had been over and back a hundred times. Nobody had asked it.
    track(chick, [[300, { y: 0 }], ...range(18, (one): Key => [500 + one * 280, { y: one % 2 ? 0 : -h * 0.012, x: Math.sin(one) * each }]), [gate - 100, { x: 0, y: 0 }, OUT], [gate + 200, { y: -h * 0.060 }, IN], [gate + 560, { y: tallF + h * 0.020 }], ...range(12, (one): Key => [gate + 800 + one * 260, { x: Math.sin(one * 0.900) * apart * 0.400, y: tallF + h * 0.030 - (one % 2 ? 0 : h * 0.020) }])]);
    // Where it stood there is a blanket now.
    const cloth = p.prop(svg('0 0 200 50', `<path d="M24 4 H176 L198 46 H2 Z" fill="#fff" ${S}/><path d="M62 4 L46 46 M100 4 V46 M138 4 L154 46 M16 18 H184 M8 32 H192" stroke="#e8746c" stroke-width="7" opacity="0.650"/><path d="M24 4 H176 L198 46 H2 Z" fill="none" ${S}/>`), mid, apart * 1.500, apart * 0.375, p.floor - h * 0.020);
    cloth.style.zIndex = '4';
    track(cloth, [[gone + 950, { s: 0, o: 1 }, OUT], [gone + 1250, { s: 1.060 }, SOFT], [gone + 1400, { s: 1 }]]);
    const slice = p.prop(svg('-13 -14 26 26', CAKE(0, 0)), mid, tall * 0.440, tall * 0.440, p.floor - h * 0.050);
    slice.style.zIndex = '6';
    track(slice, [[gone + 1300, { y: -h * 0.200, o: 0 }], [gone + 1301, { o: 1 }, IN], [gone + 1550, { y: 0 }]]);
    p.voice('meow4', 200, 1, 0.400);
    p.say('hop', cup + 80, cake);
    p.voice('trill1', cup + 800);
    p.voice('meow1', cake + 700);
    p.say('squeak', gate);
    p.say('clank', gate + 420);
    p.say('stamp', gone + 420, gone + 580, gone + 740);
    p.voice('chitter', gate + 700, 1.500, 0.400);
    p.voice('purr', gone + 1600);
  }],
  show: { shapes: ['heart', 'flower', 'leaf'], colors: ['#f8d4a4', '#c4e0b4', '#b4d8ec', '#e8746c'] },
};
export default day;
