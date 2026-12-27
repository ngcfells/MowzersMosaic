/** Relaxation Day: the board breathes out, goes soft, and slumps over the edge like a warm cheese; a cat lets go of a paw, a leg, an ear, till it is poured flat on the floor. */
import { IN, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [breathes, softens, slumps] = [150, 1500, 2300];
    // There is a table under it, that is: under half of it.
    const edge = left + width * 0.420;
    for (const tile of b.tiles) {
      const own = b.random();
      const part = (tile.y - top) / height;
      const soft = cover(tile, `inset:-1px;background:${(tile.row + tile.col) % 2 ? '#ffd45c' : '#ffcc48'};border-radius:0`, own < 0.200 ? `<div style="position:absolute;left:${(20 + own * 100).toFixed(0)}%;top:24%;width:${(34 + own * 100).toFixed(0)}%;height:${(34 + own * 100).toFixed(0)}%;border-radius:50%;background:#e8a82c"></div>` : '');
      track(soft, [[softens - 500 + own * 300, { o: 0 }], [softens + own * 300, { o: 1 }]]);
      const breath = (deep: number) => ({ x: tile.dx * 0.050 * deep, y: tile.dy * 0.050 * deep, s: 1 + 0.055 * deep });
      const over = Math.max(0, tile.x - edge) / (right - edge);
      // What has nothing under it goes first: a little, then more, then as a tongue of it, all the way.
      const flat = (much: number) => { const sink = (bottom - tile.y) * much * 0.420; const hang = over ** 1.500 * height * much * 0.950; return { x: tile.dx * much * (over > 0 ? 0.040 : 0.180) - over * width * 0.180 * much, y: sink + hang, sx: 1 + much * 0.160, sy: 1 - much * 0.300 + over * much * 0.700, r: over * 26 * much }; };
      const leaves = 4300 + (1 - over) * 420 + (1 - part) * 160;
      track(tile.el, [
        [breathes, breath(0), SOFT], [breathes + 480, breath(1), SOFT], [breathes + 1150, breath(-0.300), SOFT],
        [softens + 200, { ...breath(0), s: 1 }, SOFT], [slumps, { ...flat(0.120), s: 1 }, SOFT], [slumps + 700, flat(0.380), SOFT], [slumps + 1300, flat(0.720), SOFT], [Math.max(slumps + 1301, leaves), flat(1), IN], [Math.min(5560, leaves + 620), { ...flat(1), y: flat(1).y + b.view.height, sy: 1.600 }],
      ]);
    }
    b.voice('purr', breathes + 300, 0.700, 0.700);
    b.voice('purr', slumps, 0.600, 0.700);
    b.say('squeak', slumps + 500);
    b.say('hum', softens);
    b.say('splash', 5000);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#dce8d8, #f8f0dc)');
    p.prop('', mid, w, h * 0.240).style.background = 'linear-gradient(#d8b48c, #c49c74)';
    const { fur, line } = catCoat(0);
    const mark = catCoat(0).mark ?? line;
    // A window, a curtain that has already let go, a plant that is thinking about it.
    const winX = mid - Math.min(w * 0.270, h * 0.520);
    p.prop(svg('0 0 100 110', '<path d="M6 6 H94 V104 H6 Z" fill="#a4dcf4" stroke="#7c5c44" stroke-width="5"/><path d="M50 6 V104 M6 54 H94" stroke="#7c5c44" stroke-width="4"/>'), winX, h * 0.330, h * 0.363, p.floor - h * 0.380);
    const curtain = p.prop('<svg viewBox="0 0 60 120" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H58 C48 40 58 80 52 118 C42 112 34 120 26 116 C18 112 10 120 4 116 C10 80 0 40 2 2 Z" fill="#fff" stroke="#c8b8a0" stroke-width="2.600"/><path d="M18 4 C22 40 14 80 18 114 M38 4 C34 40 42 80 38 114" fill="none" stroke="#dcd0bc" stroke-width="2.600"/></svg>', winX + h * 0.150, h * 0.140, h * 0.400, p.floor - h * 0.350);
    curtain.style.transformOrigin = '50% 0';
    track(curtain, range(12, (one): Key => [one * 880, { r: one % 2 ? 4 : -3, sx: one % 2 ? 1.150 : 1 }, SOFT]));
    const plant = p.prop(svg('0 0 80 130', '<path d="M40 92 C40 60 30 40 14 30 M40 92 C42 56 48 36 66 26 M40 92 C40 64 40 34 42 10" fill="none" stroke="#3c7c3c" stroke-width="4" stroke-linecap="round"/><path d="M14 30 C-2 36 2 16 14 30 M14 30 C18 12 34 24 14 30 Z M66 26 C82 32 78 12 66 26 M66 26 C62 8 46 20 66 26 Z M42 10 C28 4 34 -10 42 10 C52 -8 60 4 42 10 Z M34 58 C16 60 22 44 34 58 Z M46 60 C64 62 58 46 46 60 Z" fill="#6cbc5c" stroke="#2c5c2c" stroke-width="2.600" stroke-linejoin="round"/><path d="M20 90 H60 L54 126 H26 Z" fill="#d8744c" stroke="#5c2c14" stroke-width="3" stroke-linejoin="round"/>').replace('<svg ', '<svg overflow="visible" '), mid + Math.min(w * 0.380, h * 0.700), h * 0.170, h * 0.276, p.floor - h * 0.150);
    track(plant, [[0, { r: 0 }], [6000, { r: 0 }, SOFT], [8800, { r: 9 }]]);
    // One cat, in one line; and the line gives way at one place after another.
    const wide = Math.min(w * 0.980, h * 1.250);
    const tall = wide * 0.560;
    const cat = p.prop(`<svg viewBox="0 0 400 224" aria-hidden="true" overflow="visible"><ellipse class="shade" cx="200" cy="214" rx="90" ry="7" fill="#00000022"/><path class="tail line" fill="none" stroke="${line}" stroke-width="22" stroke-linecap="round"/><path class="tail" fill="none" stroke="${fur}" stroke-width="15" stroke-linecap="round"/><path class="body" fill="${fur}" stroke="${line}" stroke-width="5" stroke-linejoin="round"/><g class="stripes" stroke="${mark}" stroke-width="7" stroke-linecap="round" fill="none"><path class="s1"/><path class="s2"/><path class="s3"/></g><path class="pawl" fill="${fur}" stroke="${line}" stroke-width="5" stroke-linejoin="round"/><path class="pawr" fill="${fur}" stroke="${line}" stroke-width="5" stroke-linejoin="round"/><g class="head"><path class="earl" fill="${fur}" stroke="${line}" stroke-width="5" stroke-linejoin="round" d="M-42 -14 L-40 -58 L-10 -38 Z"/><path class="earr" fill="${fur}" stroke="${line}" stroke-width="5" stroke-linejoin="round" d="M42 -14 L40 -58 L10 -38 Z"/><path class="skull" fill="${fur}" stroke="${line}" stroke-width="5" d="M0 -42 C30 -42 47 -24 47 0 C47 26 26 38 0 38 C-26 38 -47 26 -47 0 C-47 -24 -30 -42 0 -42 Z"/><path d="M0 -38 V-22 M-14 -35 L-11 -22 M14 -35 L11 -22" stroke="${mark}" stroke-width="6" stroke-linecap="round"/><g class="awake"><ellipse cx="-19" cy="-2" rx="9" ry="10" fill="#a8d85c" stroke="${line}" stroke-width="3"/><ellipse cx="19" cy="-2" rx="9" ry="10" fill="#a8d85c" stroke="${line}" stroke-width="3"/><ellipse cx="-19" cy="-2" rx="3" ry="8" fill="${line}"/><ellipse cx="19" cy="-2" rx="3" ry="8" fill="${line}"/></g><path class="shut" d="M-28 -2 q9 8 18 0 M10 -2 q9 8 18 0" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round" opacity="0"/><path d="M-6 11 H6 L0 18 Z" fill="#e88c94" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/><path d="M0 18 V23 M0 23 q-8 7 -14 1 M0 23 q8 7 14 1" fill="none" stroke="${line}" stroke-width="3.400" stroke-linecap="round"/><path d="M-30 14 L-60 10 M-30 20 L-58 24 M30 14 L60 10 M30 20 L58 24" stroke="${line}" stroke-width="2" stroke-linecap="round" opacity="0.700"/></g></svg>`, mid, wide, tall, p.floor - h * 0.030);
    cat.style.zIndex = '3';
    // Sitting; then one paw less; and so on. The numbers are always the same, only what they are is lower.
    const body = (halfTop: number, topY: number, halfFoot: number, belly: number) => `M${200 - halfTop} ${topY} C${200 - belly} ${topY + (212 - topY) * 0.300} ${200 - halfFoot - 8} ${212 - (212 - topY) * 0.300} ${200 - halfFoot} 206 C${200 - halfFoot + 6} 214 ${200 + halfFoot - 6} 214 ${200 + halfFoot} 206 C${200 + halfFoot + 8} ${212 - (212 - topY) * 0.300} ${200 + belly} ${topY + (212 - topY) * 0.300} ${200 + halfTop} ${topY} C${200 + halfTop * 0.500} ${topY - 10} ${200 - halfTop * 0.500} ${topY - 10} ${200 - halfTop} ${topY} Z`;
    const paw = (x: number, y: number, out: number) => `M${x - 13} ${y} C${x - 13 + out * 0.500} ${y + (206 - y) * 0.500} ${x - 15 + out} 194 ${x - 15 + out} 205 C${x - 15 + out} 214 ${x + 15 + out} 214 ${x + 15 + out} 205 C${x + 15 + out} 194 ${x + 13 + out * 0.500} ${y + (206 - y) * 0.500} ${x + 13} ${y}`;
    const tail = (x: number, y: number, end: number) => `M${200 + x} 202 C${200 + x + 40} 204 ${200 + end} ${204 - y * 0.300} ${200 + end - 6} ${204 - y}`;
    const stripe = (y: number, half: number) => `M${200 + half} ${y} Q${200 + half - 14} ${y + 4} ${200 + half - 26} ${y}`;
    const stages = [
      { at: 0, body: body(34, 100, 62, 50), left: paw(184, 140, 0), right: paw(216, 140, 0), tail: tail(52, 70, 104), s: [stripe(140, 52), stripe(160, 62), stripe(180, 66)], head: [200, 72, 0, 1, 1], ears: [0, 0] },
      { at: 1500, body: body(36, 106, 66, 54), left: paw(184, 146, -52), right: paw(216, 140, 0), tail: tail(56, 70, 108), s: [stripe(144, 56), stripe(163, 66), stripe(182, 70)], head: [194, 80, -7, 1, 1], ears: [0, 0] },
      { at: 2700, body: body(44, 124, 84, 70), left: paw(180, 160, -72), right: paw(222, 158, 58), tail: tail(76, 66, 130), s: [stripe(152, 74), stripe(168, 84), stripe(184, 88)], head: [200, 100, 4, 1.020, 0.980], ears: [0, 0] },
      { at: 3900, body: body(60, 146, 110, 98), left: paw(168, 176, -84), right: paw(232, 176, 80), tail: tail(104, 40, 160), s: [stripe(164, 100), stripe(178, 110), stripe(190, 114)], head: [200, 128, -5, 1.060, 0.940], ears: [-46, 0] },
      { at: 5000, body: body(86, 166, 140, 128), left: paw(150, 190, -90), right: paw(250, 190, 92), tail: tail(134, 14, 186), s: [stripe(178, 126), stripe(188, 138), stripe(197, 144)], head: [200, 152, 5, 1.140, 0.840], ears: [-46, 50] },
      { at: 6200, body: body(120, 184, 168, 160), left: paw(130, 200, -92), right: paw(270, 200, 94), tail: tail(162, 2, 214), s: [stripe(190, 152), stripe(197, 164), stripe(203, 170)], head: [200, 172, 0, 1.260, 0.700], ears: [-58, 60] },
      { at: 7400, body: body(140, 194, 184, 176), left: paw(118, 205, -92), right: paw(282, 205, 96), tail: tail(180, 0, 226), s: [stripe(196, 166), stripe(201, 178), stripe(206, 184)], head: [200, 184, 0, 1.400, 0.560], ears: [-66, 68] },
    ];
    const ms = 10000;
    const frames = (value: (stage: (typeof stages)[number]) => Record<string, string>): Keyframe[] => stages.flatMap((stage, index) => { const now = value(stage); if (!index) return [{ ...now, offset: 0 }]; const before = value(stages[index - 1]!); return [{ ...before, offset: stage.at / ms, easing: 'cubic-bezier(0.5, 0, 0.3, 1)' }, { ...now, offset: Math.min(1, (stage.at + 850) / ms) }]; }).concat([{ ...value(stages.at(-1)!), offset: 1 }]);
    const move = (part: string, value: (stage: (typeof stages)[number]) => Record<string, string>) => cat.querySelectorAll<SVGElement>(part).forEach((one) => { const first = value(stages[0]!); if (first.d) one.setAttribute('d', first.d.slice(6, -2)); one.animate(frames(value), { duration: ms, fill: 'both' }); });
    const d = (path: string) => ({ d: `path("${path}")` });
    move('.body', (stage) => d(stage.body));
    move('.pawl', (stage) => d(stage.left));
    move('.pawr', (stage) => d(stage.right));
    move('.tail', (stage) => d(stage.tail));
    for (const one of [0, 1, 2]) move(`.s${one + 1}`, (stage) => d(stage.s[one]!));
    move('.head', ({ head: [x, y, r, sx, sy] }) => ({ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx}, ${sy})` }));
    for (const [part, which, x] of [['.earl', 0, -26], ['.earr', 1, 26]] as const) { cat.querySelector<SVGElement>(part)!.style.transformOrigin = `${x}px -24px`; move(part, ({ ears }) => ({ transform: `rotate(${ears[which]!}deg)` })); }
    move('.shade', (stage) => ({ transform: `scaleX(${(1 + stage.at / 6800).toFixed(2)})` }));
    cat.querySelector<SVGElement>('.shade')!.style.transformOrigin = '200px 214px';
    // The eyes were the last to be told.
    cat.querySelector('.awake')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 5300, duration: 60, fill: 'both' });
    cat.querySelector('.shut')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 5300, duration: 60, fill: 'both' });
    track(cat, [[8300, { sy: 1 }, SOFT], [8800, { sy: 1.050 }, SOFT], [9400, { sy: 0.980 }, SOFT], [9900, { sy: 1.040 }]]);
    p.say('squeak', ...stages.slice(1).map(({ at }) => at + 200));
    p.voice('purr', 900, 0.900);
    p.voice('purr', 4200, 0.750);
    p.voice('purr', 7800, 0.600);
    p.say('gust', 3000);
    if (phone) p.say('cheep', 600);
  }],
  show: { calm: true, shapes: ['leaf', 'petal', 'dot'], colors: ['#ffd45c', '#6cbc5c', '#f4a83c', '#a4dcf4'] },
};
export default day;
