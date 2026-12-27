/** Candy Day: the tiles are twisted in wrappers at both ends, and roll off along a counter; a candy cane is pulled out of a lump by four cats, who walk in stripes round each other. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#5c2c3c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width } = b.box;
    const [wraps, twists, rolls] = [80, 1100, 2300];
    const tones = [['#f0547c', '#fcb4c4'], ['#4cb4d4', '#bcecf4'], ['#fcc43c', '#fcecac'], ['#7cc454', '#d4f0b4'], ['#a474d4', '#e0ccf4']];
    for (const tile of b.tiles) {
      const own = b.random();
      const [tone, pale] = tones[(tile.row + tile.col * 2) % 5]!;
      const sweet = cover(tile, 'inset:4%', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" overflow="visible" aria-hidden="true"><g class="one" style="transform-origin:12px 30px"><path d="M12 30 L-8 16 L-3 30 L-8 44 Z" fill="${pale}" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"/></g><g class="two" style="transform-origin:48px 30px"><path d="M48 30 L68 16 L63 30 L68 44 Z" fill="${pale}" stroke="${L}" stroke-width="2.200" stroke-linejoin="round"/></g><circle cx="30" cy="30" r="22" fill="${tone}" stroke="${L}" stroke-width="2.600"/><path d="M30 8 C40 16 40 24 30 30 C20 36 20 44 30 52 M8 30 C16 20 24 20 30 30 C36 40 44 40 52 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.850"/><path d="M16 20 C19 15 23 13 27 12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>`);
      const at = wraps + ((tile.col + tile.row) / (b.cols + b.rows)) * 700 + own * 150;
      track(sweet, [[at, { sx: 0, o: 1 }, OUT], [at + 200, { sx: 1.100 }, SOFT], [at + 300, { sx: 1 }]]);
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 80, duration: 140, fill: 'both' }));
      const turn = twists + ((tile.col + tile.row) / (b.cols + b.rows)) * 600 + own * 120;
      for (const [name, way] of [['.one', 1], ['.two', -1]] as const) sweet.querySelector(name)!.animate([{ transform: 'scale(0, 0.300)' }, { transform: 'scale(1.150, 1)', offset: 0.350 }, { transform: `scale(1.150, -0.600) rotate(${way * 9}deg)`, offset: 0.600 }, { transform: 'scale(1, 1)' }], { delay: turn, duration: 420, fill: 'both' });
      // The rows go off in turn, one to the left, one to the right; each has its own till.
      const way = tile.row % 2 ? -1 : 1;
      const lead = way > 0 ? b.cols - 1 - tile.col : tile.col;
      const go = rolls + (1 - tile.row / b.rows) * 700 + lead * 95;
      const dist = b.view.width * 0.560 + width * 0.560 + b.size;
      const spin = (dist / (b.size * Math.PI * 0.760)) * 360;
      track(tile.el, [[turn, { y: 0, r: 0 }, OUT], [turn + 160, { y: -b.size * 0.120 }, IN], [turn + 330, { y: 0 }], [Math.max(turn + 340, go), { x: 0, r: 0 }, IN], [Math.max(turn + 640, go + 420), { x: way * dist * 0.150, r: way * spin * 0.150 }, 'linear'], [Math.max(turn + 1500, go + 1450), { x: way * dist, r: way * spin }]]);
      tile.el.style.zIndex = '4';
    }
    for (const row of range(b.rows, (index) => index)) { const shelf = b.prop('', b.mid.x, top + (row + 1) * b.size, width * 1.020, Math.max(3, b.size * 0.110)); shelf.style.cssText += `;background:#dcb48c;border-bottom:2px solid ${L};box-sizing:border-box;z-index:3`; shelf.style.transformOrigin = row % 2 ? '100% 50%' : '0 50%'; track(shelf, [[wraps + 300 + row * 30, { sx: 0 }, OUT], [wraps + 800 + row * 30, { sx: 1 }], [4900, { o: 1 }], [5300, { o: 0 }]]); }
    b.say('crackle', wraps + 200, wraps + 600);
    b.say('squeak', twists + 200, twists + 500);
    b.say('tok', ...range(9, (one) => rolls + 400 + one * 240));
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky(`repeating-linear-gradient(90deg, #fce4e8 0 ${(h * 0.090).toFixed(0)}px, #fff6f4 ${(h * 0.090).toFixed(0)}px ${(h * 0.180).toFixed(0)}px)`);
    p.prop('', mid, w * 1.020, h * 0.200).style.cssText += `;background:#d4847c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const [takes, walks, done, crooks, hugs] = [500, 1100, 6300, 6900, 8000];
    const hookY = p.floor - h * 0.830;
    const lump = h * 0.190;
    const beam = p.prop(svg('0 0 300 60', `<path d="M4 4 H296 V20 H4 Z" fill="#a4644c" ${S}/><path d="M150 20 V34 C150 44 164 44 164 35" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/>`), mid, h * 0.900, h * 0.180, hookY + h * 0.110);
    beam.style.zIndex = '2';
    // Red and white and still warm. They have been told: only walk. Do not chew.
    const blob = p.prop(svg('0 0 100 90', `<path d="M50 4 C70 2 92 16 94 42 C96 70 74 86 50 86 C26 86 4 70 6 42 C8 16 30 2 50 4 Z" fill="#fff" ${S}/><path d="M20 20 C40 30 60 14 84 26 M8 48 C32 58 66 40 94 50 M18 72 C40 80 62 66 84 72" fill="none" stroke="#e83c54" stroke-width="11" stroke-linecap="round"/><path d="M22 34 C22 22 32 14 40 13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`), mid, lump, lump * 0.900, hookY + h * 0.060 + lump * 0.900);
    blob.style.zIndex = '5';
    blob.style.transformOrigin = '50% 0';
    track(blob, [[0, { s: 1 }], ...range(4, (one): Key => [takes + one * 150, { sy: one % 2 ? 1 : 1.080 }, SOFT]), [walks, { s: 1, sy: 1 }], [done, { s: 0.340 }], [done + 200, { s: 0 }]]);
    const root = hookY + h * 0.060 + lump * 0.850;
    const deep = h * 0.360;
    const cw = h * 0.062;
    const stripes = `repeating-linear-gradient(-35deg, #fff 0 ${(cw * 0.420).toFixed(1)}px, #e83c54 ${(cw * 0.420).toFixed(1)}px ${(cw * 0.840).toFixed(1)}px)`;
    const stick = p.prop(`<div style="position:absolute;inset:0;overflow:hidden;border:3px solid ${L};border-radius:99px;box-sizing:border-box"><div class="stripe" style="position:absolute;left:0;right:0;top:-60%;height:220%;background:${stripes}"></div></div>`, mid, cw, deep, root + deep);
    stick.style.zIndex = '4';
    stick.style.transformOrigin = '50% 0';
    track(stick, [[walks, { o: 0, sy: 0 }], [walks + 1, { o: 1 }], [done, { sy: 1 }], [done + 1, { o: 0 }]]);
    stick.querySelector('.stripe')!.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${(deep * 0.550).toFixed(0)}px)` }], { delay: walks, duration: done - walks, fill: 'both' });
    // Four cats, four ropes, one maypole; whoever is behind is a little smaller, and says so.
    const tall = h * (phone ? 0.150 : 0.190);
    const ring = phone ? w * 0.360 : h * 0.620;
    const ground = p.floor - h * 0.090;
    const turns = 2.500;
    const samples = 52;
    for (const [one, paint] of [0, 1, 4, 3].entries()) {
      const cat = p.prop(sideSvg(paint), mid, tall * 1.667, tall, ground);
      const rope = p.prop(`<div style="position:absolute;inset:0;background:${one % 2 ? '#e83c54' : '#fff'};border:2.400px solid ${L};border-radius:99px;box-sizing:border-box"></div>`, mid + 50, 100, h * 0.026, root + h * 0.013);
      rope.style.transformOrigin = '0 50%';
      const start = (one / 4) * Math.PI * 2 + 0.400;
      const place = (time: number) => { const part = Math.max(0, Math.min(1, (time - walks) / (done - walks))); const angle = start + part * turns * Math.PI * 2; const reach = 1 - part * 0.250; return { x: Math.cos(angle) * ring * reach, y: Math.sin(angle) * h * 0.055, near: Math.sin(angle), going: -Math.sin(angle), part }; };
      const catKeys: Key[] = [];
      const ropeKeys: Key[] = [[0, { o: 0 }], [takes + 299, { o: 0 }]];
      const zs: Keyframe[] = [];
      let before = 0;
      for (const step of range(samples + 1, (index) => index)) {
        const time = walks + (step / samples) * (done - walks);
        const at = place(time);
        const s = 1 + at.near * 0.180;
        const face = at.going >= 0 ? 0 : 180;
        if (step === 0) { catKeys.push([0, { x: at.x + (at.x > 0 ? 1 : -1) * w * 0.500, y: at.y, s, ry: at.x > 0 ? 180 : 0 }, OUT], [takes, { x: at.x, y: at.y }], [takes + 1, { ry: face }]); }
        else if (face !== before) catKeys.push([time - 1, { ry: before }], [time, { ry: face }]);
        before = face;
        catKeys.push([time + 0.500, { x: at.x, y: at.y - (step % 2 ? h * 0.008 : 0), s, r: step % 2 ? 2 : -2 }]);
        const from = root + at.part * deep;
        const to = { x: at.x + (face ? 1 : -1) * tall * 0.100, y: ground + at.y - tall * 0.550 * s };
        const long = Math.hypot(to.x, to.y - from);
        const angle = (Math.atan2(to.y - from, to.x) * 180) / Math.PI;
        if (step === 0) ropeKeys.push([takes + 300, { o: 1, sx: 0.050, r: angle, y: 0 }, OUT], [walks - 1, { sx: long / 100 }]);
        ropeKeys.push([time, { y: from - root, r: angle, sx: long / 100 }]);
        zs.push({ zIndex: at.near > 0 ? 7 : 3, offset: (time / 10000) });
      }
      track(rope, unwind(ropeKeys).concat([[done + 60, { o: 0 }]]));
      rope.style.zIndex = '4';
      zs.unshift({ zIndex: zs[0]!.zIndex!, offset: 0 });
      zs.push({ zIndex: 7, offset: 1 });
      cat.animate(zs, { duration: 10000, fill: 'both', easing: 'steps(1)' });
      const seat = (one - 1.500) * (phone ? w * 0.230 : h * 0.400);
      const end = place(done);
      catKeys.push([done + 200, { x: end.x, y: end.y, r: 0 }, SOFT], [done + 201, { ry: seat > end.x ? 0 : 180 }], [crooks + 200, { x: seat, y: 0, s: 1 }], [crooks + 201, { ry: seat > 0 ? 180 : 0 }], ...range(5, (beat): Key => [hugs + one * 60 + beat * 260, { y: beat % 2 ? 0 : -h * 0.030 }, SOFT]));
      track(cat, catKeys);
    }
    const bow = p.prop(svg('0 0 130 210', `<path d="M36 190 V74 C36 20 106 20 106 74 V88" fill="none" stroke="${L}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 190 V74 C36 20 106 20 106 74 V88" fill="none" stroke="#fff" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 190 V74 C36 20 106 20 106 74 V88" fill="none" stroke="#e83c54" stroke-width="27" stroke-dasharray="15 17"/><path d="M27 180 V74 C27 40 44 30 60 27" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.700"/><path d="M36 130 C10 112 0 132 4 142 C10 154 28 146 36 134 C44 146 62 154 68 142 C72 132 62 112 36 130 Z" fill="#4cb46c" ${S}/><path d="M32 136 L22 164 L34 158 L40 168 L42 136 Z" fill="#4cb46c" ${S}/><circle cx="36" cy="132" r="8" fill="#4cb46c" ${S}/>`), mid, h * 0.330, h * 0.533, ground - h * 0.120);
    bow.style.zIndex = '5';
    track(bow, [[done, { o: 0, sy: 0.900, r: 0 }], [done + 1, { o: 1 }, OUT], [done + 250, { sy: 1.080 }, SOFT], [crooks, { sy: 1 }], [hugs, { r: 0 }, SOFT], [hugs + 350, { r: 9 }, SOFT], [hugs + 800, { r: -7 }, SOFT], [hugs + 1300, { r: 5 }]]);
    p.say('squeak', takes + 100, takes + 400);
    p.say('scuttle', ...range(5, (one) => walks + one * 1000));
    p.say('servo', walks + 500, walks + 2500, walks + 4300);
    p.say('pop', done + 50);
    p.say('jingle', crooks);
    p.voice('meow1', walks + 1800, 1.200, 0.350);
    p.voice('trill1', hugs + 100, 1, 0.500);
  }],
  show: { shapes: ['heart', 'star', 'dot'], colors: ['#e83c54', '#fff', '#4cb46c', '#fcc43c'] },
};

/** Turns that go on round, rather than back, where an angle passes the half circle. */
function unwind(keys: Key[]): Key[] {
  let last: number | undefined;
  return keys.map(([at, pose, easing]): Key => {
    if (pose.r === undefined) return easing ? [at, pose, easing] : [at, pose];
    let turn = pose.r;
    while (last !== undefined && turn - last > 180) turn -= 360;
    while (last !== undefined && last - turn > 180) turn += 360;
    last = turn;
    return easing ? [at, { ...pose, r: turn }, easing] : [at, { ...pose, r: turn }];
  });
}
export default day;
