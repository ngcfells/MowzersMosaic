/** Make Up Your Own Holiday Day: a spinning wheel lands on a new rule each time and the tiles obey; a cat holds up a blank banner, and three kittens paint three different holidays on it. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catFace, catGrip, sitShoulder, type Spot } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const FIELDS = [['#3f8fd8', '#ffffff'], ['#ffd45c', '#c9742c'], ['#e0506b', '#ffffff'], ['#5cb86a', '#ffffff'], ['#f09a3a', '#ffffff'], ['#9a6ad8', '#ffffff']] as const;
/** What stands on the six fields: all blue, all round, all gone, and three that are not today's. */
const SIGNS = ['<path d="M-7 -7 H7 V7 H-7 Z"/>', '<circle r="8"/>', '<path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke-width="4" stroke="#fff" fill="none"/>', '<path d="M0 -9 L8 7 H-8 Z"/>', '<path d="M0 -9 L2.6 -3 9 -2.6 4 1.6 5.6 8 0 4.4 -5.6 8 -4 1.6 -9 -2.6 -2.6 -3 Z"/>', '<path d="M-8 0 q4 -8 8 0 t8 0" stroke-width="4" stroke="#fff" fill="none"/>'];
const WHEEL = svg('0 0 100 100', `<circle cx="50" cy="50" r="49" fill="#5c3a14"/>${range(6, (index) => { const at = (turn: number) => `${(50 + 45 * Math.sin((turn * Math.PI) / 180)).toFixed(1)} ${(50 - 45 * Math.cos((turn * Math.PI) / 180)).toFixed(1)}`; return `<path d="M50 50 L${at(index * 60 - 30)} A45 45 0 0 1 ${at(index * 60 + 30)} Z" fill="${FIELDS[index]![0]}" stroke="#5c3a14" stroke-width="1.6"/><g transform="rotate(${index * 60} 50 50) translate(50 21)" fill="${FIELDS[index]![1]}">${SIGNS[index]}</g>`; }).join('')}<circle cx="50" cy="50" r="7" fill="#fff6dc" stroke="#5c3a14" stroke-width="2.4"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height } = b.box;
    const size = Math.min(width * 0.62, height * 0.46);
    const rules = [1500, 2850, 4200];
    const far = Math.hypot(width, height) / 2;
    for (const tile of b.tiles) {
      const late = (Math.hypot(tile.dx, tile.dy) / far) * 300;
      const blue = cover(tile, 'inset:3%;border-radius:10%;background:linear-gradient(135deg, #5caaf0, #2c74bc)');
      const round = cover(tile, 'inset:3%;border-radius:50%;background:radial-gradient(circle at 35% 30%, #ffe9a0, #ffd045 45%, #d99a1c)');
      const [one, two, three] = rules.map((at) => at + late) as [number, number, number];
      track(blue, [[one, { o: 0 }], [one + 90, { o: 1 }], [two, {}], [two + 60, { o: 0 }]]);
      track(round, [[two, { o: 0 }], [two + 60, { o: 1 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[one, { o: 1 }], [one + 100, { o: 0 }]]);
      // They jump to it.
      track(tile.el, [[one, { s: 1, r: 0 }, OUT], [one + 120, { s: 1.22, r: 10 }, SOFT], [one + 260, { s: 1, r: 0 }], [two, {}, OUT], [two + 110, { s: 0.7 }, OUT], [two + 230, { s: 1.12 }, SOFT], [two + 330, { s: 1 }], [three, {}, OUT], [three + 110, { s: 1.35 }], [three + 180, { s: 1.5, o: 0 }]]);
    }
    const wheel = b.prop(WHEEL, b.mid.x, b.mid.y, size);
    const pin = b.prop(svg('0 0 30 34', '<path d="M15 32 L3 8 C5 -2 25 -2 27 8 Z" fill="#fff6dc" stroke="#5c3a14" stroke-width="3" stroke-linejoin="round"/>'), b.mid.x, b.mid.y - size * 0.53, size * 0.13, size * 0.15);
    for (const one of [wheel, pin]) one.style.zIndex = '4';
    // The field that comes to a stop at the top is the rule: 0, 1, 2.
    track(wheel, [[250, { s: 0, r: 0 }, OUT], [550, { s: 1 }, OUT], [rules[0]! - 60, { r: 1080 }], [rules[0]! + 350, {}, OUT], [rules[1]! - 60, { r: 1080 + 1020 }], [rules[1]! + 350, {}, OUT], [rules[2]! - 60, { r: 1080 + 1020 + 1020 }], [4700, {}, IN], [5100, { s: 0, r: 3400 }]]);
    track(pin, [[250, { s: 0 }, OUT], [550, { s: 1 }], ...rules.flatMap((at): Key[] => [[at - 70, { r: 0, y: 0 }], [at, { r: 14 }], [at + 90, { r: 0 }]]), [4700, {}, IN], [5000, { s: 0 }]]);
    b.say('rattle', 600, 1950, 3300);
    b.say('jingle', rules[0]!, rules[1]!, rules[2]!);
    b.say('pop', rules[2]! + 160);
    b.say('swish', rules[0]! + 100);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('radial-gradient(circle at 50% 30%, #fff3d0, #f6cf9a)');
    p.prop('', mid, w, h * 0.16).style.background = 'linear-gradient(#c9905c, #a8703c)';
    // The sheet, and who holds it up.
    const wide = Math.min(w * 0.94, h * 1.36);
    const tall = Math.min(h * 0.42, wide * 0.52);
    const low = p.floor - h * 0.32;
    const holder = Math.min(tall * 0.72, wide * 0.3);
    const head = p.prop(svg('0 0 60 60', catFace(30, 34, 24, catCoat(3), 'calm')), mid, holder, holder, low - tall + holder * 0.36);
    const sheet = p.prop('', mid, wide, tall, low);
    sheet.style.cssText += ';border-radius:6px;background:#fffdf6;box-shadow:0 0 0 3px #5c4a34, 0 10px 18px #0000002e';
    const comes: Key[] = [[250, { y: h }, OUT], [850, { y: -h * 0.02 }, SOFT], [1000, { y: 0 }]];
    const done = 7300;
    track(sheet, [...comes, [done, {}, OUT], ...range(6, (one): Key => [done + 150 + one * 190, { y: one % 2 ? 0 : -h * 0.03 }, SOFT])]);
    track(head, [...comes, [done - 500, { r: 0 }, SOFT], [done - 250, { r: 12 }, SOFT], [done, { r: 0 }], ...range(6, (one): Key => [done + 150 + one * 190, { y: one % 2 ? 0 : -h * 0.03, r: one % 2 ? 5 : -5 }, SOFT])]);
    for (const side of [-1, 1]) {
      const paw = document.createElement('div');
      paw.style.cssText = `position:absolute;left:${side < 0 ? 22 : 70}%;top:-6%;width:8%;height:15%;border-radius:45%;background:#f8f6f1;box-shadow:0 0 0 2px #0e0e0d`;
      sheet.append(paw);
    }
    const third = wide / 3;
    // Fishmas, with candles; the Day of the Third Umbrella; the Feast of the Box.
    const ART = [
      '<path d="M66 62 C56 46 32 46 20 60 L8 50 V76 L20 66 C32 80 56 78 66 62 Z" fill="#3f9ad8" stroke="#1c4a7a" stroke-width="2.6" stroke-linejoin="round"/><circle cx="54" cy="59" r="2.6" fill="#17120f"/><path d="M28 48 V34 M40 45 V30 M52 48 V34" stroke="#e0506b" stroke-width="5"/><path d="M28 31 C22 26 28 20 28 16 C32 22 33 27 28 31 Z M40 27 C34 22 40 16 40 12 C44 18 45 23 40 27 Z M52 31 C46 26 52 20 52 16 C56 22 57 27 52 31 Z" fill="#ffb52c"/><path d="M12 90 q6 -7 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#8ac8ee" stroke-width="3"/>',
      '<path d="M8 50 C12 14 68 14 72 50 C64 42 54 42 46 50 C42 44 36 44 32 50 C24 42 16 42 8 50 Z" fill="#9a5ad0" stroke="#4a2070" stroke-width="2.6" stroke-linejoin="round"/><path d="M40 46 V80 C40 90 52 90 52 81" fill="none" stroke="#4a2070" stroke-width="3.6" stroke-linecap="round"/><g fill="#ff8a3a" stroke="#a8480c" stroke-width="1.6"><path d="M10 10 l3 6 6 1 -4 4 1 6 -6 -3 -6 3 1 -6 -4 -4 6 -1 Z M66 6 l2 5 5 1 -4 3 1 5 -4 -2 -5 2 1 -5 -4 -3 5 -1 Z"/></g><circle cx="20" cy="76" r="4" fill="#ffd45c"/><circle cx="66" cy="72" r="5" fill="#5cc08a"/>',
      '<path d="M14 46 H66 V84 H14 Z" fill="#d9a05c" stroke="#6b4014" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 46 L4 36 L26 34 M66 46 L76 36 L54 34" fill="#e8b87a" stroke="#6b4014" stroke-width="2.6" stroke-linejoin="round"/><path d="M28 46 L30 30 L36 38 H46 L52 30 L54 46 Z" fill="#3a3440"/><circle cx="36" cy="42" r="1.8" fill="#ffe08a"/><circle cx="46" cy="42" r="1.8" fill="#ffe08a"/><path d="M41 4 l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1 Z" fill="#ffd045" stroke="#a8740c" stroke-width="2" stroke-linejoin="round"/><path d="M10 20 l5 5 M72 20 l-5 5 M14 10 l4 5" stroke="#e0506b" stroke-width="3" stroke-linecap="round"/>',
    ];
    const kitten = Math.min(h * 0.24, third * 0.86);
    const [starts, ends] = [1700, 6700];
    for (const [index, art] of ART.entries()) {
      const area = document.createElement('div');
      area.style.cssText = `position:absolute;left:${index * 33.33 + 3}%;top:9%;width:27.4%;height:84%`;
      area.innerHTML = `<svg viewBox="0 0 80 96" width="100%" height="100%" aria-hidden="true">${art}</svg>`;
      sheet.append(area);
      const at = starts + index * 260;
      // Bit by bit, from the top, each at its own speed.
      area.animate([{ clipPath: 'inset(-6% -6% 106% -6%)' }, { clipPath: 'inset(-6% -6% 60% -6%)', offset: 0.34 + index * 0.05, easing: SOFT }, { clipPath: 'inset(-6% -6% 54% -6%)', offset: 0.5, easing: SOFT }, { clipPath: 'inset(-6% -6% -6% -6%)' }], { delay: at, duration: ends - at - (2 - index) * 300, fill: 'both' });
      const x = mid + (index - 1) * third;
      const paint = [0, 1, 4][index]!;
      const from = (index - 1 || 0.4) * w;
      const stands = p.floor - h * (index === 1 ? 0.02 : 0.045);
      const coat = catCoat(paint);
      const [paw, rests]: Spot[] = [[43, 17], [20, 50]];
      const bend = { elbow: [44, 33] as Spot };
      const painter = p.prop(dressedCat(paint, catArm(coat, sitShoulder(-1), rests!) + catArm(coat, sitShoulder(1), paw!, bend), index === 1 ? 'happy' : 'calm', 'up', { front: 'none' }), x, kitten * SITTING, kitten, stands);
      const beats = Math.floor((ends - at - 200) / 300);
      track(painter, [[at - 700, { x: from }], ...range(4, (step): Key => [at - 600 + step * 140, { x: from * (1 - (step + 1) / 4), y: step % 2 ? 0 : -h * 0.02 }]), ...range(beats, (one): Key => [at + 100 + one * 300, { y: one % 3 === 0 ? -h * 0.035 : 0, r: one % 2 ? 6 : -6 }, SOFT]), [ends, { y: 0, r: 0 }], [done, {}, OUT], ...range(6, (one): Key => [done + 120 + index * 40 + one * 190, { y: one % 2 ? 0 : -h * 0.05 }, SOFT])]);
      // The brush is on a pole, and the pole runs through the paw: it turns there, and gets longer and shorter.
      const unit = kitten / 64;
      const pole = document.createElement('div');
      pole.style.cssText = `position:absolute;left:${(paw![0] * unit).toFixed(1)}px;top:${(paw![1] * unit).toFixed(1)}px;width:0;height:0`;
      const [thick, tip] = [kitten * 0.07, kitten * 0.2];
      const stick = document.createElement('div');
      stick.style.cssText = `position:absolute;left:${-thick / 2}px;bottom:0;width:${thick}px;height:100px;box-sizing:border-box;border:1.5px solid #3a2414;border-width:0 1.5px;background:#c98a3c;transform-origin:50% 100%`;
      const end = document.createElement('div');
      end.style.cssText = `position:absolute;left:${-thick / 2}px;top:0;width:${thick}px;height:${kitten * 0.12}px;box-sizing:border-box;border:1.5px solid #3a2414;border-top:0;border-radius:0 0 3px 3px;background:#c98a3c`;
      const head = document.createElement('div');
      head.style.cssText = `position:absolute;left:${-tip / 2}px;bottom:0;width:${tip}px;height:${tip * 1.4}px`;
      head.innerHTML = svg('0 0 20 28', `<path d="M5 18 H15 V28 H5 Z" fill="#c4ccd4" stroke="#3a2414" stroke-width="1.8"/><path d="M5 18 C3 8 9 6 10 0 C13 6 17 8 15 18 Z" fill="${['#3f9ad8', '#9a5ad0', '#ffb52c'][index]}" stroke="#3a2414" stroke-width="1.8"/>`);
      pole.append(stick, end, head);
      painter.append(pole);
      const closes = document.createElement('div');
      closes.style.cssText = 'position:absolute;inset:0';
      closes.innerHTML = svg('0 0 50 64', catGrip(coat, sitShoulder(1), paw!, bend));
      painter.append(closes);
      const hand = { x: x + (paw![0] - 25) * unit, y: stands - (64 - paw![1]) * unit };
      const [turns, longs, tips]: Key[][] = [[], [], []];
      const point = (when: number, dx: number, dy: number, tilt = 0) => {
        const long = Math.hypot(dx, dy);
        turns!.push([when, { r: (Math.atan2(dx, dy) * 180) / Math.PI - tilt }, SOFT]);
        longs!.push([when, { sy: Math.max(0.05, long - tip * 1.3) / 100 }, SOFT]);
        tips!.push([when, { y: -(long - tip * 1.3) }, SOFT]);
      };
      const short = kitten * 0.62;
      point(at - 700, 0, short);
      point(at - 150, 0, short);
      // From the top of the sheet down, to and fro, as the picture comes; `tilt` takes the kitten's own swaying off again.
      for (const one of range(beats, (each) => each)) point(at + 100 + one * 300, x + (one % 2 ? 1 : -1) * third * 0.26 - hand.x, hand.y - (low - tall * (0.92 - 0.78 * (one / beats))), one % 2 ? 6 : -6);
      point(ends, 0, short);
      track(pole, turns!);
      track(stick, longs!);
      track(head, tips!);
      p.say('swish', at + 100, at + 1300, at + 2600);
    }
    p.voice('kitten1', 1500);
    p.voice('kitten2', 3600);
    p.voice('trill1', done - 300);
    p.say('trumpet', done);
    p.say('jingle', done + 400);
  }],
  show: { shapes: ['paper', 'star', 'fish'], colors: ['#3f9ad8', '#9a5ad0', '#ffb52c', '#e0506b'] },
};
export default day;
