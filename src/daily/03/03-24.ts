/** Achievers Day: rungs form across the board, and as the last is climbed the ladder of tiles is pulled up; a small cat plants a flag on a molehill, and the view is as good as from a mountain. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catRiderSvg, catSitSvg } from '../../ui/pets';

const day: DayScene = {
  reload: [5600, (b) => {
    const { bottom, width, height } = b.box;
    const wide = Math.min(width * 0.44, 190);
    const [first, climbed] = [1500, 4150];
    const size = Math.min(wide * 0.95, height * 0.24);
    const rung = (row: number) => 450 + (b.rows - 1 - row) * (800 / b.rows);
    const drawn = 4350;
    const up = b.view.height * 1.2;
    for (const tile of b.tiles) {
      const at = rung(tile.row);
      const scale = Math.min(1, (wide / width) * 1.06);
      const passed = first + ((bottom - tile.y) / height) * (climbed - first);
      const dip = b.size * 0.12;
      track(tile.el, [[at, { x: 0, sx: 1, sy: 1 }, OUT], [at + 320, { x: -tile.dx * (1 - wide / width), sx: scale, sy: 0.5 }], [Math.max(passed, at + 330), { y: 0 }, OUT], [Math.max(passed, at + 330) + 70, { y: dip }, SOFT], [Math.max(passed, at + 330) + 200, { y: 0 }], [drawn, { y: 0 }, SOFT], [drawn + 180, { y: height * 0.03 }, IN], [5450, { y: -up }]]);
    }
    for (const side of [-1, 1]) {
      const rail = b.prop('', b.mid.x + side * (wide / 2 + 5), b.mid.y - height * 0.04, 11, height * 1.14);
      rail.style.cssText += ';border-radius:6px;background:linear-gradient(90deg, #e8b46a, #b57a34);box-shadow:0 0 0 2px #5c3a14';
      track(rail, [[650, { sy: 0, o: 0 }], [660, { o: 1 }, OUT], [1250, { sy: 1 }], [drawn, { y: 0 }, SOFT], [drawn + 180, { y: height * 0.03 }, IN], [5450, { y: -up }]]);
    }
    // Hand over hand; the last steps are the slow ones.
    const cat = b.prop(catRiderSvg(MOWZER), b.mid.x, bottom, size * 0.8, size);
    cat.style.zIndex = '4';
    const steps = 12;
    const from = height * 0.12;
    const goal = -height - size * 0.1;
    track(cat, [[first - 350, { x: -b.view.width * 0.6, y: from, r: 0 }, OUT], [first, { x: 0 }], ...range(steps, (step): Key => { const part = ((step + 1) / steps) ** 0.86; return [first + part * (climbed - first), { y: from + (goal - from) * ((step + 1) / steps), x: step % 2 ? 5 : -5, r: step % 2 ? 7 : -7 }, SOFT]; }), [drawn, { r: 0, x: 0 }, SOFT], [drawn + 180, { y: goal + height * 0.03 }, IN], [5450, { y: goal - up }]]);
    b.say('servo', 600);
    b.say('tok', ...range(steps, (step) => first + ((step + 1) / steps) ** 0.86 * (climbed - first)));
    b.voice('trill2', climbed + 80);
    b.say('whoosh', drawn + 250);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.sky('linear-gradient(#5ca8e0, #d9f0fa 70%, #f6f3d9)');
    // Everything is one world that is first seen from very near.
    const world = p.sky('none');
    const add = (html: string, x: number, wide: number, tall: number, foot = p.floor) => {
      const one = p.prop(html, x, wide, tall, foot);
      world.append(one);
      return one;
    };
    const hill = Math.min(h * 0.19, w * 0.24);
    const ground = p.floor - h * 0.17;
    const near = 3.3;
    const out = 5000;
    world.style.transformOrigin = `${mid.toFixed(0)}px ${(ground + h * 0.1).toFixed(0)}px`;
    track(world, [[300, { s: near }], [out, {}, SOFT], [out + 1500, { s: 1 }]]);
    // The meadow it stands in.
    add('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V40 C90 26 180 34 250 38 C310 42 360 30 400 34 V100 Z" fill="#8ac85c"/></svg>', mid, w * 1.02, h * 0.36);
    const far = add('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L50 40 L84 70 L140 8 L196 66 L240 34 L290 76 L340 22 L400 80 V100 Z" fill="#a8b8d8"/><path d="M140 8 L122 28 L134 25 L142 32 L152 24 L158 27 Z M340 22 L326 36 L338 34 L346 40 L356 37 Z" fill="#ffffff"/></svg>', mid, w * 1.02, h * 0.34, ground - h * 0.12);
    track(far, [[out, { o: 0 }], [out + 700, { o: 1 }]]);
    add('', mid, w * 1.02, h * 0.2).style.background = 'linear-gradient(#7cba4a, #5c9a38)';
    const MOUNT = '<path d="M2 60 C16 52 24 30 38 16 C44 8 56 7 62 15 C76 30 86 52 98 60 Z" fill="#8a5c38" stroke="#4a2c14" stroke-width="1.6" stroke-linejoin="round"/><g fill="#6b4426"><path d="M30 34 l6 -3 l4 5 l-6 4 Z M58 28 l6 1 l1 5 l-7 1 Z M44 46 l7 -2 l3 5 l-7 3 Z M70 46 l6 0 l2 5 l-7 1 Z M22 50 l5 -3 l3 5 l-6 2 Z"/></g><path d="M44 18 l4 2 M54 38 l5 -1 M36 48 l4 2 M64 52 l5 -1" stroke="#a87a50" stroke-width="1.4" stroke-linecap="round"/>';
    add(svg('0 0 100 62', MOUNT), mid, hill * 1.6, hill, ground + h * 0.06);
    const peak = ground + h * 0.06 - hill * 0.84;
    // Round about, grass and flowers as high as houses.
    const count = Math.max(7, Math.round(w / 60));
    for (const index of range(count, (one) => one)) {
      const x = ((index + 0.5) / count) * w;
      if (Math.abs(x - mid) < hill * 0.9) continue;
      const tall = h * (0.16 + ((index * 5) % 4) * 0.045);
      const paint = ['#ffffff', '#f3a0c4', '#ffd84a', '#b08ae0'][index % 4];
      const flower = add(svg('0 0 40 100', `<path d="M20 100 C18 70 22 50 20 24 M20 76 C10 72 6 64 4 56 M20 66 C30 62 34 54 36 46" fill="none" stroke="#3f8a2c" stroke-width="3.4" stroke-linecap="round"/><g fill="${paint}" stroke="#4a4040" stroke-width="1">${range(7, (one) => `<ellipse cx="20" cy="9" rx="5" ry="9" transform="rotate(${(one * 360) / 7} 20 19)"/>`).join('')}</g><circle cx="20" cy="19" r="6" fill="#f0a020"/>`), x, tall * 0.4, tall, p.floor - h * (0.02 + (index % 3) * 0.035));
      track(flower, range(6, (beat): Key => [out + beat * 800, { r: (beat + index) % 2 ? 3 : -3 }, SOFT]));
    }
    // The climber. Three rests, one slip, and there.
    const size = hill * 0.44;
    const flag = '<path d="M41 34 V-22" stroke="#5c3a14" stroke-width="2.6" stroke-linecap="round"/><path d="M41 -21 C52 -26 60 -16 72 -21 V-4 C60 1 52 -9 41 -4 Z" fill="#e0405c" stroke="#6b1428" stroke-width="1.6" stroke-linejoin="round"/><path d="M56 -17 l1.6 3.4 3.6 .5 -2.6 2.6 .6 3.6 -3.2 -1.7 -3.2 1.7 .6 -3.6 -2.6 -2.6 3.6 -.5 Z" fill="#ffe08a"/>';
    const climber = add(catSitSvg(MOWZER, 'happy').replace(/<\/svg>$/, `${flag}<path d="M14 31 q11 7 22 0" fill="none" stroke="#3f78c8" stroke-width="4" stroke-linecap="round"/></svg>`), mid, size * 0.78, size, peak + size * 0.06);
    const slope = (part: number) => ({ x: -hill * 0.62 * (1 - part), y: hill * 0.78 * (1 - part) ** 1.15 });
    track(climber, [[300, { ...slope(-0.05), r: 14 }], [700, {}, SOFT], [950, { ...slope(0.16), r: 20 }, SOFT], [1150, { r: 10 }], [1450, {}, SOFT], [1700, { ...slope(0.36), r: 22 }, SOFT], [1900, { r: 10 }], [2150, {}, IN], [2400, { ...slope(0.2), r: 30 }, OUT], [2600, { r: 10 }], [2850, {}, SOFT], [3150, { ...slope(0.52), r: 20 }, SOFT], [3350, { ...slope(0.7), r: 14 }, SOFT], [3650, { ...slope(0.86), r: 16 }, OUT], [3950, { x: 0, y: -size * 0.3, r: 0 }, IN], [4100, { y: 0 }, OUT], [4180, { sy: 0.85 }], [4300, { sy: 1 }], [out + 1700, { y: 0 }, OUT], ...range(4, (one): Key[] => [[out + 1850 + one * 420, { y: -size * 0.35 }, IN], [out + 2030 + one * 420, { y: 0 }, OUT]]).flat()]);
    // The owner of the mountain looks who is on the roof.
    const mole = add(svg('0 0 60 50', '<path d="M8 50 C4 18 16 4 30 4 C44 4 56 18 52 50 Z" fill="#4a4450" stroke="#1c1820" stroke-width="2.4"/><ellipse cx="30" cy="24" rx="11" ry="8" fill="#c9b0b4"/><circle cx="30" cy="20" r="5" fill="#f08a9c" stroke="#7a2c3c" stroke-width="1.6"/><circle cx="19" cy="15" r="1.8" fill="#0c0a10"/><circle cx="41" cy="15" r="1.8" fill="#0c0a10"/><path d="M12 42 l-7 -6 M12 46 l-9 -2 M48 42 l7 -6 M48 46 l9 -2" stroke="#e0a8b0" stroke-width="3" stroke-linecap="round"/><path d="M12 9 C14 -4 46 -4 48 9 Z" fill="#ffd84a" stroke="#6b5010" stroke-width="2"/><circle cx="30" cy="3" r="3.6" fill="#ffffff" stroke="#6b5010" stroke-width="1.6"/>'), mid + hill * 1.02, hill * 0.42, hill * 0.35, ground + h * 0.085);
    track(mole, [[6900, { sy: 0 }, OUT], [7100, { sy: 1.1 }], [7220, { sy: 1 }], [7600, { r: 0 }, SOFT], [7800, { r: -10 }, SOFT], [8600, {}, SOFT], [8800, { r: 0 }]]);
    add(svg('0 0 60 20', '<ellipse cx="30" cy="10" rx="28" ry="8" fill="#6b4426" stroke="#4a2c14" stroke-width="2"/>'), mid + hill * 1.02, hill * 0.52, hill * 0.14, ground + h * 0.1);
    const lady = add(svg('0 0 40 30', '<path d="M6 24 V28 M20 25 V29 M32 24 V28" stroke="#1c1820" stroke-width="2.4"/><path d="M4 24 C4 4 34 4 34 24 Z" fill="#e0405c" stroke="#1c1820" stroke-width="2"/><path d="M19 9 V24" stroke="#1c1820" stroke-width="1.6"/><g fill="#1c1820"><circle cx="12" cy="17" r="2.4"/><circle cx="26" cy="17" r="2.4"/></g><path d="M34 24 C34 14 40 16 40 24 Z" fill="#1c1820"/>'), 0, h * 0.045, h * 0.034, p.floor - h * 0.015);
    track(lady, [[out, { x: mid - hill * 2 }], [9800, { x: mid + hill * 0.4 }]]);
    const cloud = p.prop(svg('0 0 100 40', '<path d="M14 34 C2 34 2 20 14 20 C16 8 34 4 42 12 C54 2 74 8 74 20 C92 18 96 34 84 34 Z" fill="#ffffff" opacity="0.9"/>'), w * 0.76, h * 0.3, h * 0.12, p.floor - h * 0.74);
    track(cloud, [[0, { x: 0 }], [9900, { x: -w * 0.12 }]]);
    p.say('gust', 500, 2700);
    p.say('crackle', 950, 1700, 2250, 3150);
    p.voice('meow4', 2300);
    p.say('thud', 4100);
    p.say('trumpet', 4300);
    p.say('servo', out);
    p.say('pop', 7000);
    p.voice('trill2', 7200);
  }],
  show: { shapes: ['star', 'flower', 'paper'], colors: ['#e0405c', '#ffe08a', '#8ac85c', '#5ca8e0'] },
};
export default day;
