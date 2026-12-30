/** Chocolate Cake Day: icing runs down over the board until none of it shows; a cake builds itself taller than its baker. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const HAT = '<path d="M14 9 C6 6 8 -6 17 -4 C20 -12 31 -12 33 -4 C42 -6 44 6 36 9 V13 H14 Z" fill="#ffffff" stroke="#8a8f98" stroke-width="1.5" stroke-linejoin="round"/>';
const CHERRY = '<path d="M20 20 C20 10 26 4 34 2" fill="none" stroke="#4f7a2a" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="28" r="12" fill="#d9263a" stroke="#6b0f1c" stroke-width="2.4"/><circle cx="15" cy="24" r="3" fill="#ffb0ba"/>';

const day: DayScene = {
  reload: [5000, (b) => {
    const { width, height } = b.box;
    const lanes = Math.max(6, Math.round(width / 34));
    const wide = width / lanes;
    // Every lane runs at its own pace, with a drop at its lower end.
    range(lanes, (index) => {
      const run = b.prop('', b.box.left + (index + 0.5) * wide, b.mid.y, wide + 1.5, height + 4);
      run.style.cssText += `;transform-origin:50% 0;background:linear-gradient(90deg, #5c3018, #7a4424 40%, #5c3018)`;
      const drop = b.prop('', b.box.left + (index + 0.5) * wide, b.box.top, wide * 1.2, wide * 1.5);
      drop.style.cssText += ';border-radius:50%;background:radial-gradient(circle at 35% 40%, #a8683a, #5c3018 60%)';
      const slow = ((index * 5) % 7) * 130;
      const [at, mid, end] = [500 + ((index * 3) % 4) * 90, 1500 + slow * 0.7, 2500 + slow];
      track(run, [[at, { sy: 0 }], [mid, { sy: 0.42 }, SOFT], [end, { sy: 1 }], [4350, {}, IN], [4900, { y: b.view.height }]]);
      track(drop, [[at, { y: 0, s: 0 }], [at + 160, { s: 1 }], [mid, { y: height * 0.42 }, SOFT], [end, { y: height }], [end + 200, { s: 0 }]]);
    });
    const top = b.prop(`<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 30 C-4 2 20 6 30 4 C50 -4 60 6 74 3 C96 2 104 10 102 30 Z" fill="#6b3a1e"/><path d="M8 14 C24 6 40 12 52 8" fill="none" stroke="#c08a55" stroke-width="3" stroke-linecap="round"/></svg>`, b.mid.x, b.box.top, width * 1.03, Math.min(60, height * 0.13));
    track(top, [[250, { sy: 0 }, OUT], [700, { sy: 1 }], [4350, {}, IN], [4900, { y: b.view.height }]]);
    for (const tile of b.tiles) track(tile.el, [[3100, {}], [3300, { o: 0 }]]);
    const bits = ['#ff8fb4', '#ffd433', '#5cc8ff', '#ffffff', '#8fd06b'];
    range(60, (index) => {
      const bit = b.prop('', b.box.left + b.random() * width, b.box.top + b.random() * height, 12, 4);
      bit.style.cssText += `;border-radius:2px;background:${bits[index % 5]}`;
      const at = 3250 + b.random() * 500;
      const turn = b.random() * 180;
      track(bit, [[at, { y: -height * 0.5, r: turn, o: 0 }], [at + 60, { o: 1 }, IN], [at + 320, { y: 0 }], [4350, {}, IN], [4900, { y: b.view.height }]]);
    });
    b.say('bubble', 700, 1300, 1900, 2500);
    b.say('rattle', 3300, 3600);
    b.say('splash', 4600);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#ffe3ea 0 76%, #e8b7a0 76%)');
    const layers = 6;
    const tall = p.room * 0.78;
    const step = tall / (layers + 0.6);
    const wide = Math.min(p.width * 0.5, p.room * 0.8);
    const x = p.width * 0.6;
    const foot = p.floor - p.room * 0.06;
    p.prop(svg('0 0 120 16', '<ellipse cx="60" cy="8" rx="60" ry="8" fill="#ffffff" stroke="#a8b4ba" stroke-width="2"/>'), x, wide * 1.24, wide * 0.16, foot + wide * 0.07);
    const lands = (index: number) => 1100 + index * 430;
    range(layers, (index) => {
      const size = wide * (1 - index * 0.085);
      const sponge = index % 2 ? '#8c5230' : '#6b3a1e';
      const icing = index % 2 ? '#ff9fbc' : '#fff0dc';
      const one = p.prop(`<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12 V50 C4 62 196 62 196 50 V12 Z" fill="${sponge}" stroke="#3a1c0c" stroke-width="2.4"/><path d="M20 40 h4 M60 46 h5 M104 42 h5 M150 47 h4 M176 38 h4 M84 52 h4" stroke="#c08a55" stroke-width="3" stroke-linecap="round"/><path d="M4 12 C4 -2 196 -2 196 12 v8 ${range(8, (drip) => `q-3 ${8 + ((drip * 5) % 3) * 7} -12 ${drip % 2 ? 2 : 0} t-12 ${drip % 2 ? -2 : 0}`).join(' ')} Z" fill="${icing}" stroke="#3a1c0c" stroke-width="2" stroke-linejoin="round"/></svg>`, x, size, step * 1.12, foot - index * step);
      const at = lands(index);
      const keys: Key[] = [[at - 330, { y: -p.floor - step }, IN], [at, { y: 0 }], [at + 70, { sy: 0.76, sx: 1.05 }], [at + 200, { sy: 1.06, sx: 1 }], [at + 300, { sy: 1 }]];
      for (let later = index + 1; later < layers; later += 1) keys.push([lands(later) + 70, { sy: 0.93 }], [lands(later) + 300, { sy: 1 }]);
      track(one, keys);
      p.say('thud', at);
    });
    const done = lands(layers - 1) + 400;
    const top = foot - layers * step;
    // It is taller than the baker by now. So: a ladder.
    const high = Math.min(p.room * 0.32, p.width * 0.25);
    const ladderX = x - wide * 0.5 - high * 0.4;
    const rungs = 9;
    const rise = foot - top - high * 0.25;
    const ladder = p.prop(`<svg viewBox="0 0 40 ${rungs * 14}" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0 V${rungs * 14} M34 0 V${rungs * 14}" stroke="#a8702c" stroke-width="5" stroke-linecap="round"/>${range(rungs, (index) => `<path d="M6 ${index * 14 + 8} H34" stroke="#c98f42" stroke-width="4"/>`).join('')}</svg>`, ladderX, high * 0.62, rise, foot);
    track(ladder, [[done, { x: -p.width * 0.7, r: -14 }, OUT], [done + 450, { x: 0, r: 0 }]]);
    const cherry = high * 0.42;
    const cat = p.prop(dressedCat(4, HAT + catHold(catCoat(4), '', [[1, [43, 39]]]), 'happy', 'up', { front: 'left' }), ladderX, high * SITTING, high, foot);
    const fruit = p.prop(svg('0 0 40 42', CHERRY), ladderX + high * 0.36, cherry, cherry * 1.05, foot - high * 0.32);
    const climb = done + 600;
    const steps = 8;
    const go: Key[] = range(steps + 1, (index): Key => [climb + index * 150, { y: -(rise - high * 0.35) * (index / steps), r: index === steps ? 0 : index % 2 ? 6 : -6 }]);
    const place = climb + steps * 150 + 250;
    track(cat, [[300, { x: -p.width * 0.4 }, OUT], [800, { x: 0 }], [1500, {}, SOFT], [done - 100, { r: -6 }], [done + 250, { r: 0, y: 0 }], ...go, [place, {}, SOFT], [place + 200, { r: 14 }], [place + 550, { r: 0 }], [place + 900, {}, OUT], [place + 1050, { y: -(rise - high * 0.35) - high * 0.12 }, IN], [place + 1200, { y: -(rise - high * 0.35) }]]);
    const [toX, toY] = [x - ladderX - high * 0.36, top + cherry * 0.2 - (foot - high * 0.32)];
    track(fruit, [[300, { x: -p.width * 0.4 }, OUT], [800, { x: 0 }], [climb, {}], ...range(steps, (index): Key => [climb + (index + 1) * 150, { y: -(rise - high * 0.35) * ((index + 1) / steps) }]), [place, {}, OUT], [place + 250, { x: toX * 0.6, y: toY - cherry * 1.2 }, IN], [place + 480, { x: toX, y: toY }], [place + 560, { sy: 0.8 }], [place + 700, { sy: 1 }]]);
    p.say('servo', done + 100);
    p.say('tok', ...range(steps, (index) => climb + index * 150));
    p.say('pop', place + 480);
    p.voice('trill', place + 700);
  }],
  show: { shapes: ['heart', 'dot', 'star'], colors: ['#6b3a1e', '#ff9fbc', '#d9263a', '#fff0dc'] },
};
export default day;
