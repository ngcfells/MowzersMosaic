/** World Box Day: the board folds up along its lines into a box, and a lid is closed from inside; a very big cat tries a very small box, and with one breath out it fits. */
import { IN, OUT, SOFT, cover, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catFace, catGrip, catSitSvg, sitShoulder } from '../../ui/pets';

const [CARD, DARK, EDGE] = ['#d8a868', '#b88444', '#6c4414'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    const [turns, folds, shuts, goes] = [250, 1150, 3300, 4600];
    // The front of the box is the middle of the board; what is round it are its sides.
    const [thirdX, thirdY] = [width * 0.270, height * 0.300];
    const front = { left: left + thirdX, right: left + width - thirdX, top: top + thirdY, bottom: top + height - thirdY };
    const [wide, tall] = [front.right - front.left, front.bottom - front.top];
    for (const tile of b.tiles) {
      const card = cover(tile, `inset:-1px;background:linear-gradient(135deg, #e4b87c, ${CARD} 55%, #cc9854);box-shadow:inset 0 0 0 0.500px #a87838`);
      const at = turns + (Math.abs(tile.dx) + Math.abs(tile.dy)) * 0.900;
      track(card, [[at, { o: 0 }], [at + 260, { o: 1 }]]);
      const inX = tile.x >= front.left && tile.x <= front.right;
      const inY = tile.y >= front.top && tile.y <= front.bottom;
      const keys: Key[] = [[folds, { x: 0, y: 0, sx: 1, sy: 1, o: 1 }]];
      const hinge = tile.x < front.left ? front.left : front.right;
      const crease = tile.y < front.top ? front.top : front.bottom;
      // Each flap comes up about its line, and as it stands it has no width for us.
      const steps = [0.300, 0.550, 0.750, 0.900, 1];
      const from = !inX ? folds + 100 : folds + 650;
      if (!inX || !inY) for (const step of steps) {
        const flat = Math.cos((step * Math.PI) / 2);
        const lift = Math.sin((step * Math.PI) / 2) * 0.100;
        keys.push([from + step * 550, { ...(!inX ? { x: (hinge - tile.x) * (1 - flat), sx: Math.max(0.020, flat), y: tile.dy * lift } : { y: (crease - tile.y) * (1 - flat), sy: Math.max(0.020, flat), x: tile.dx * lift }) }]);
      }
      if (!inX || !inY) keys.push([from + 580, { o: 0 }]);
      else keys.push([folds + 1500, { o: 1 }], [folds + 1650, { o: 0 }]);
      track(tile.el, keys);
    }
    // From here on it is a box and nobody would think anything else.
    const boxed = folds + 1450;
    const cx = b.mid.x;
    const flapTall = tall * 0.420;
    const behind = b.prop(`<div style="position:absolute;inset:0;background:${DARK};border:2px solid ${EDGE};border-radius:3px"></div>`, cx, front.top - flapTall * 0.250, wide * 0.940, flapTall * 0.560);
    const body = b.prop(svg('0 0 100 100', `<path d="M1 1 H99 V99 H1 Z" fill="${CARD}" stroke="${EDGE}" stroke-width="2.200" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M43 1 H57 V99 H43 Z" fill="#e8c890" opacity="0.700"/><path d="M66 78 l6 -10 l6 10 M72 69 v18 M84 78 l6 -10 l6 10 M90 69 v18" fill="none" stroke="${EDGE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`).replace('<svg ', '<svg preserveAspectRatio="none" '), cx, (front.top + front.bottom) / 2, wide, tall);
    // Somebody has been in there since before it was one.
    const own = Math.min(wide * 0.560, tall * 0.900);
    const coat = catCoat(5);
    const face = b.prop(`<svg viewBox="0 0 40 40" aria-hidden="true">${catFace(20, 24, 14, coat, 'happy')}</svg>`, cx, front.top - own * 0.300, own, own);
    const wiggle: Key[] = [[goes, { x: 0, y: 0, r: 0 }, SOFT], [goes + 130, { y: -tall * 0.100, r: -5 }, SOFT], [goes + 260, { y: 0, r: 0 }, SOFT], [goes + 390, { y: -tall * 0.100, r: 5 }, SOFT], [goes + 520, { y: 0, r: 0 }, IN], [5580, { y: b.view.height }]];
    for (const [thing, z] of [[behind, '4'], [face, '5'], [body, '6']] as const) thing.style.zIndex = z;
    track(behind, [[boxed, { o: 0 }], [boxed + 150, { o: 1 }], [shuts + 800, { o: 1 }], [shuts + 900, { o: 0 }]]);
    track(body, [[boxed, { o: 0 }], [boxed + 150, { o: 1 }], ...wiggle]);
    track(face, [[boxed + 200, { y: own * 0.950, o: 0 }], [boxed + 210, { o: 1 }, OUT], [boxed + 520, { y: 0 }, SOFT], [shuts - 100, { r: -7 }, SOFT], [shuts + 200, { r: 5 }, SOFT], [shuts + 450, { r: 0 }, IN], [shuts + 760, { y: own * 0.950 }], [shuts + 780, { o: 0 }]]);
    for (const side of [-1, 1] as const) {
      const flap = b.prop(`<div style="position:absolute;inset:0;background:linear-gradient(${side < 0 ? 90 : 270}deg, #e4b87c, ${CARD});border:2px solid ${EDGE};border-radius:3px;box-sizing:border-box"></div>`, cx + side * wide * 0.250, front.top - tall * 0.030, wide * 0.500, tall * 0.110);
      flap.style.zIndex = '7';
      flap.style.transformOrigin = side < 0 ? '0 50%' : '100% 50%';
      const at = shuts + (side < 0 ? 100 : 480);
      // They stand open, wide; a paw comes out of the box for each, and pulls it to.
      const turn = (part: number) => side * 130 * (1 - part * part);
      const pulls = range(9, (one) => one / 8);
      track(flap, [[boxed, { o: 0, r: side * 130 }], [boxed + 150, { o: 1 }], ...pulls.map((part): Key => [at + part * 330, { r: turn(part) }]), [at + 420, { r: side * 8 }, IN], [at + 500, { r: 0 }], ...wiggle]);
      const thick = own * 0.260;
      const from = { x: cx + side * own * 0.200, y: front.top + tall * 0.200 };
      const held = (part: number) => {
        const angle = (Math.abs(turn(part)) * Math.PI) / 180;
        const end = { x: cx + side * wide * (0.500 - Math.cos(angle) * 0.460), y: front.top - tall * 0.030 - Math.sin(angle) * wide * 0.460 };
        return { r: (Math.atan2(end.x - from.x, from.y - end.y) * 180) / Math.PI, far: Math.hypot(end.x - from.x, end.y - from.y) + thick * 0.400 };
      };
      const long = Math.max(...pulls.map((part) => held(part).far));
      const arm = b.prop(`<div style="position:absolute;inset:0;overflow:hidden"><div class="arm" style="position:absolute;inset:0">${reach(coat.fur, coat.line, Math.round((long / thick) * 40)).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div></div>`, from.x, from.y - long / 2, thick, long);
      arm.style.zIndex = '5';
      arm.style.transformOrigin = '50% 100%';
      track(arm, pulls.map((part): Key => [at + part * 330, { r: held(part).r }]));
      track(arm.querySelector('.arm')!, [[at - 260, { y: long }, OUT], ...pulls.map((part): Key => [at + part * 330, { y: long - held(part).far }]), [at + 420, {}, IN], [at + 560, { y: long }]]);
    }
    b.say('crackle', folds + 200, folds + 700);
    b.say('thud', folds + 1300, shuts + 430, shuts + 810);
    b.voice('trill1', boxed + 400);
    b.voice('purr', shuts + 900);
    b.say('hop', goes + 100, goes + 360);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#cfe0e8, #f0ead8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.200).style.background = 'repeating-linear-gradient(90deg, #00000012 0 2px, transparent 2px 64px), #c89c6c';
    p.prop('', mid, w, h * 0.020, p.floor - h * 0.195).style.background = '#fffaf0';
    const foot = p.floor - h * 0.060;
    // The box had a teapot in it. A small one.
    const box = h * 0.170;
    const boxX = mid + (phone ? w * 0.170 : h * 0.220);
    const big = h * (phone ? 0.540 : 0.680);
    const catX = mid - (phone ? w * 0.170 : h * 0.150);
    const coat = catCoat(1);
    const [paws, sits, breathes, pours, done] = [1300, 2900, 4300, 5700, 7700];
    const back = p.prop(svg('0 0 100 60', `<path d="M4 14 L20 2 H80 L96 14 V56 H4 Z" fill="${DARK}" stroke="${EDGE}" stroke-width="2.600" stroke-linejoin="round"/>`), boxX, box * 1.300, box * 0.780, foot);
    const front = p.prop(svg('0 0 100 60', `<path d="M4 14 H96 V57 H4 Z" fill="${CARD}" stroke="${EDGE}" stroke-width="2.800" stroke-linejoin="round"/><path d="M44 14 H56 V57 H44 Z" fill="#e8c890" opacity="0.800"/><path d="M4 14 L-12 26 M96 14 L112 26" stroke="${EDGE}" stroke-width="7" stroke-linecap="round"/><path d="M4 14 L-12 26 M96 14 L112 26" stroke="${CARD}" stroke-width="3.500" stroke-linecap="round"/>`), boxX, box * 1.300, box * 0.780, foot);
    front.style.zIndex = '4';
    const show = (art: string, from: number, to: number, keys: Key[]) => {
      const cat = p.prop(art, catX, big * 0.780, big, foot);
      cat.style.zIndex = '3';
      track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, [to, { o: 1 }], [to + 1, { o: 0 }]]);
      return cat;
    };
    // It looks at it.
    show(catSitSvg(1, 'calm'), 0, paws, [[500, { r: 0 }, SOFT], [1000, { r: 6 }]]);
    // One paw is in. So far, so good.
    const arm: readonly [number, number] = [25 + ((boxX - catX) / big) * 64, 64 - ((box * 0.420) / big) * 64];
    const near: readonly [number, number] = [Math.min(62, arm[0]), arm[1]];
    const tries = show(catSitSvg(1, 'happy', 'up', { front: 'left' }).replace(/<\/svg>$/, `${catArm(coat, sitShoulder(1), near)}${catGrip(coat, sitShoulder(1), near)}</svg>`), paws, sits, [[paws + 2, { r: 6 }, SOFT], ...range(5, (one): Key => [paws + 250 + one * 250, { r: one % 2 ? 5 : 9 }, SOFT])]);
    tries.style.zIndex = '5';
    // It sits on it. The box can be seen again when it gets up.
    show(catSitSvg(1, 'calm'), sits, breathes, [[sits + 2, { x: 0, y: 0 }, OUT], [sits + 300, { x: (boxX - catX) * 0.600, y: -h * 0.160 }, IN], [sits + 560, { x: boxX - catX, y: 0, sy: 0.900 }, OUT], [sits + 700, { sy: 1 }], [sits + 1000, { r: 0 }, SOFT], [sits + 1200, { r: -4 }, SOFT], [sits + 1398, { r: 0 }]]);
    track(front, [[sits + 540, { sy: 1 }], [sits + 600, { sy: 0.250 }], [sits + 1400, { sy: 0.250 }, OUT], [breathes + 250, { sy: 1.150 }, SOFT], [breathes + 400, { sy: 1 }], ...range(4, (one): Key => [done + 150 + one * 330, { sx: one % 2 ? 1 : 1.050 }, SOFT])]);
    track(back, [[sits + 540, { o: 1 }], [sits + 560, { o: 0 }], [breathes + 150, { o: 0 }], [breathes + 250, { o: 1 }]]);
    // One breath in, a very deep one. And out, and out, and out.
    const over = boxX - catX;
    show(catSitSvg(1, 'scared', 'up'), breathes, pours, [[breathes + 2, { x: over, y: 0, sx: 1, sy: 1 }, SOFT], [breathes + 250, { y: -box * 0.700 }, SOFT], [breathes + 900, { sx: 1.300, sy: 1.080 }, SOFT], [pours - 200, { sx: 1.360, sy: 1.100 }]]);
    show(catSitSvg(1, 'happy', 'flat'), pours, 99999, [[pours + 2, { x: over, y: -box * 0.700, sx: 1.360, sy: 1.100 }, OUT], [pours + 400, { sx: 0.700, sy: 1.120 }, SOFT], [pours + 900, { sx: 0.360, sy: 1.080 }, SOFT], [pours + 1300, { sx: 0.260, sy: 0.900, y: -box * 0.500 }, IN], [done - 300, { sx: 0.260, sy: 0.160, y: -box * 0.200 }], [done - 299, { o: 0 }]].map(([at, pose, easing]) => [at, pose, easing] as Key));
    const wind = p.prop(svg('0 0 120 60', '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M4 16 H70 C88 16 88 2 76 4"/><path d="M4 32 H100 C116 32 114 48 102 46"/><path d="M4 48 H58"/></g>'), boxX - big * 0.520, h * 0.360, h * 0.180, foot - big * 0.720);
    track(wind, [[pours, { sx: -0.300, o: 0 }], [pours + 50, { o: 1 }, OUT], [pours + 700, { sx: -1, x: -h * 0.100 }], [pours + 1300, { x: -h * 0.300, o: 0 }]]);
    // It fits. If it fits, it sits.
    const face = box * 1.180;
    const head = p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true">${catFace(20, 24, 14, coat, 'happy')}</svg>`, boxX, face, face, foot - box * 0.420);
    head.style.zIndex = '3';
    track(head, [[done - 320, { y: face * 0.900, o: 0 }], [done - 310, { o: 1 }, OUT], [done, { y: 0, sx: 1.080 }, SOFT], [done + 200, { sx: 1 }, SOFT], ...range(4, (one): Key => [done + 500 + one * 420, { r: one % 2 ? 5 : -5 }, SOFT])]);
    // What will not go in hangs out, and that does not count.
    const tail = p.prop(svg('0 0 60 90', `<path d="M10 86 C44 84 50 54 34 38 C24 26 40 14 46 6" fill="none" stroke="${coat.line}" stroke-width="13" stroke-linecap="round"/><path d="M10 86 C44 84 50 54 34 38 C24 26 40 14 46 6" fill="none" stroke="${coat.fur}" stroke-width="8.500" stroke-linecap="round"/>`), boxX + box * 0.900, box * 0.660, box, foot);
    tail.style.transformOrigin = '16% 96%';
    track(tail, [[done, { s: 0, r: 30 }, OUT], [done + 300, { s: 1, r: 0 }, SOFT], ...range(5, (one): Key => [done + 650 + one * 330, { r: one % 2 ? 9 : -7 }, SOFT])]);
    p.voice('meow2', 700);
    p.say('squeak', paws + 200, paws + 700);
    p.say('thud', sits + 560);
    p.voice('meow4', sits + 1000, 0.700);
    p.say('gust', pours);
    p.say('squeak', pours + 900, pours + 1300);
    p.say('pop', done - 200);
    p.voice('purr', done + 200, 0.700, 0.800);
  }],
  show: { shapes: ['paper', 'paw', 'heart'], colors: [CARD, '#e8c890', '#b1b0ab', '#cfe0e8'] },
};
export default day;
