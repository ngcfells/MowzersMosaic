/** Dance Like a Chicken Day: beaks, wings, tail, claps, the tiles do the four moves and scatter as if there were corn; a wedding of cats is dull until one flaps its elbows, and then so does the cake. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catArm, catCoat, catSitSvg, sitShoulder } from '../../ui/pets';

const HEN = svg('0 0 80 80', '<path d="M12 46 C2 40 2 26 8 18 C12 28 20 32 28 32 C30 20 34 14 42 12 C52 10 58 18 58 28 C66 38 64 58 48 64 C30 70 14 62 12 46 Z" fill="#fffaf0" stroke="#5c4030" stroke-width="2.600" stroke-linejoin="round"/><path d="M36 14 C32 4 40 4 42 8 C44 0 52 2 50 9 C56 6 58 12 54 15 Z" fill="#e0304c" stroke="#7a1020" stroke-width="2" stroke-linejoin="round"/><path d="M58 24 L70 28 L58 32 Z" fill="#f0a830" stroke="#7a4c10" stroke-width="2" stroke-linejoin="round"/><path d="M56 33 C62 36 60 44 56 42 C53 40 54 36 56 33 Z" fill="#e0304c"/><circle cx="50" cy="23" r="2.800" fill="#17120f"/><g class="wing"><path d="M22 42 C30 34 44 38 46 48 C40 58 26 56 22 42 Z" fill="#f0e0c8" stroke="#5c4030" stroke-width="2.200" stroke-linejoin="round"/></g><path d="M34 66 V76 M44 65 V76 M28 77 H38 M39 77 H50" stroke="#f0a830" stroke-width="3" stroke-linecap="round"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, bottom } = b.box;
    const beat = 175;
    const moves = [700, 1600, 2500, 3400];
    // Four beats of each. Beaks: two rows are a bill. Wings: the sides of the board. Tail: its lower half. Claps: the halves.
    for (const tile of b.tiles) {
      const upper = tile.row % 2 === 0;
      const side = tile.dx < 0 ? -1 : 1;
      const outer = Math.abs(tile.dx) / (width / 2);
      const low = Math.max(0, tile.dy / (height / 2));
      const keys: Key[] = [[moves[0]! - 100, { x: 0, y: 0 }]];
      for (const one of range(4, (step) => step)) {
        const at = moves[0]! + one * beat;
        keys.push([at, { y: 0, r: 0 }, OUT], [at + beat * 0.45, { y: (upper ? -1 : 1) * b.size * 0.2 }, IN], [at + beat * 0.85, { y: (upper ? 1 : -1) * b.size * 0.06 }]);
      }
      for (const one of range(4, (step) => step)) {
        const at = moves[1]! + one * beat;
        keys.push([at, { x: 0, y: 0, r: 0 }, SOFT], [at + beat * 0.5, { y: -outer * outer * b.size * 1.700, x: -side * outer * b.size * 0.4, r: -side * outer * 24 }, SOFT]);
      }
      keys.push([moves[2]! - 20, { x: 0, y: 0, r: 0 }, SOFT]);
      for (const one of range(4, (step) => step)) {
        const at = moves[2]! + one * beat;
        const way = one % 2 ? 1 : -1;
        keys.push([at + beat * 0.5, { x: way * low * b.size * 1.500, r: way * low * 9, y: -low * b.size * 0.2 }, SOFT]);
      }
      keys.push([moves[3]! - 30, { x: 0, y: 0, r: 0 }]);
      for (const one of range(4, (step) => step)) {
        const at = moves[3]! + one * beat;
        keys.push([at, { x: 0, sx: 1 }, OUT], [at + beat * 0.5, { x: side * b.size * 0.9 }, IN], [at + beat * 0.95, { x: -side * b.size * 0.060, sx: 0.94 }]);
      }
      // Corn!
      const go = moves[3]! + 4 * beat + 120 + b.random() * 200;
      const way = b.random() < 0.5 ? -1 : 1;
      const run = b.view.width * (0.7 + b.random() * 0.4);
      const lane = bottom - b.random() * height * 0.5 - tile.y;
      keys.push([go, { x: 0, y: 0, sx: 1 }, IN], ...range(6, (step): Key => [go + (step + 1) * 165, { x: way * run * ((step + 1) / 6) ** 1.400, y: lane * Math.min(1, (step + 1) / 3) - (step % 2 ? 0 : b.size * 0.500), r: step % 2 ? 14 : -14 }]));
      track(tile.el, keys);
    }
    const hen = Math.min(width * 0.36, 130);
    const bird = b.prop(HEN, b.mid.x, bottom - hen * 0.4, hen);
    bird.style.zIndex = '5';
    bird.style.transformOrigin = '50% 100%';
    track(bird, [[250, { y: b.view.height * 0.4 }, OUT], [600, { y: 0 }], ...range(16, (one): Key => { const at = moves[Math.floor(one / 4)]! + (one % 4) * beat; return [at + beat * 0.5, { sy: one % 2 ? 1 : 0.92, r: Math.floor(one / 4) === 2 ? (one % 2 ? 10 : -10) : 0, y: one % 2 ? 0 : -hen * 0.080 }, SOFT]; }), [4300, { r: 0, y: 0, sy: 1 }], ...range(8, (one): Key => [4350 + one * 110, { x: ((one + 1) / 8) * b.view.width * 0.8, y: one % 2 ? 0 : -hen * 0.12, r: one % 2 ? 10 : -6 }])]);
    const wing = bird.querySelector<SVGGElement>('.wing')!;
    wing.style.transformOrigin = '40px 44px';
    wing.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(38deg)' }, { transform: 'rotate(0deg)' }], { delay: moves[1]!, duration: beat, iterations: 4 });
    for (const index of range(18, (one) => one)) {
      const corn = b.prop('<svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1 C11 4 12 11 6 13 C0 11 1 4 6 1 Z" fill="#ffc83c" stroke="#8a5c10" stroke-width="1.500"/></svg>', b.mid.x + (((index * 0.618) % 1) - 0.5) * width, bottom - ((index * 0.377) % 1) * height * 0.4, 10, 12);
      corn.style.zIndex = '4';
      const at = moves[3]! + 3 * beat + (index % 6) * 50;
      track(corn, [[at, { y: -height * 0.8, o: 0 }], [at + 10, { o: 1 }, IN], [at + 380, { y: 0 }], [at + 700 + (index % 5) * 90, { o: 1 }], [at + 720 + (index % 5) * 90, { o: 0 }]]);
    }
    for (const [index, at] of moves.entries()) b.say((['cheep', 'swish', 'rattle', 'snare'] as const)[index]!, ...range(4, (one) => at + one * beat));
    b.say('scuttle', 4300, 4800);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#e8dcf0, #f8ece4)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('', mid, w, h * 0.18).style.background = 'repeating-linear-gradient(90deg, #00000014 0 2px, transparent 2px 52px), linear-gradient(#c89c74, #a87c58)';
    const loops = phone ? 3 : 6;
    p.prop(`<svg viewBox="0 0 ${loops * 100} 60" preserveAspectRatio="none" aria-hidden="true">${range(loops, (one) => `<path d="M${one * 100} 2 Q${one * 100 + 50} 60 ${one * 100 + 100} 2" fill="none" stroke="#fff" stroke-width="9"/><path d="M${one * 100} 2 Q${one * 100 + 50} 60 ${one * 100 + 100} 2" fill="none" stroke="#c8a8d8" stroke-width="2"/>`).join('')}</svg>`, mid, w, h * 0.12, p.floor - h * 0.68);
    const foot = p.floor - h * 0.08;
    const size = Math.min(h * 0.32, w * 0.27);
    // A row, very straight: guest, bride, cake, groom, guest. A clock is heard.
    const spots = phone ? [{ x: 0.13, paint: 0, y: 0 }, { x: 0.87, paint: 1, y: 0 }, { x: 0.32, paint: 5, y: -0.050 }, { x: 0.68, paint: 3, y: -0.050 }] : [{ x: 0.14, paint: 0, y: 0 }, { x: 0.86, paint: 1, y: 0 }, { x: 0.26, paint: 4, y: 0 }, { x: 0.74, paint: 2, y: 0 }, { x: 0.38, paint: 5, y: -0.020 }, { x: 0.62, paint: 3, y: -0.020 }];
    const couple = spots.length - 2;
    const [breaks, all] = [2700, 4200];
    const beat = 260;
    for (const [index, { x, paint, y }] of spots.entries()) {
      const coat = catCoat(paint);
      const bride = index === couple;
      const groom = index === couple + 1;
      const WEAR = bride
        ? '<path d="M10 10 C4 24 2 44 6 60 L-4 62 C-6 36 0 12 12 4 Z M40 10 C46 24 48 44 44 60 L54 62 C56 36 50 12 38 4 Z" fill="#fff" stroke="#b8a8c8" stroke-width="1.300" opacity="0.900"/><g fill="#fff" stroke="#c8708c" stroke-width="1.200"><circle cx="17" cy="6" r="3.400"/><circle cx="25" cy="4" r="3.800"/><circle cx="33" cy="6" r="3.400"/></g>'
        : groom
          ? '<path d="M12 7 H38 M17 7 V-9 H33 V7 Z" fill="#24242e" stroke="#50505c" stroke-width="1.600" stroke-linejoin="round"/><path d="M18 33 L25 36.500 L32 33 V41 L25 37.500 L18 41 Z" fill="#fff" stroke="#50505c" stroke-width="1.200" stroke-linejoin="round"/>'
          : `<path d="M18 33 L25 36.500 L32 33 V41 L25 37.500 L18 41 Z" fill="${['#e0506c', '#3c9cc8', '#5ca868', '#e0a030'][index % 4]}" stroke="#2c2430" stroke-width="1.200" stroke-linejoin="round"/>`;
      const px = phone ? w * x : mid + (x - 0.5) * Math.min(w, h * 2.300);
      const make = (mood: 'calm' | 'happy', arms: boolean) => p.prop(catSitSvg(paint, mood, 'up', { front: arms ? 'none' : 'both' }).replace(/<\/svg>$/, `${WEAR}${arms ? ([-1, 1] as const).map((side) => `<g class="flap">${catArm(coat, sitShoulder(side), [25 + side * 9, 45], { elbow: [25 + side * 22, 40] })}</g>`).join('') : ''}</svg>`), px, size * 0.780, size, foot + h * y);
      const dull = make('calm', false);
      const wild = make('happy', true);
      const starts = index === 0 ? breaks : all + (index % 3) * 60;
      const looks: Key[] = index === 0 ? [[1400, { r: 0 }, SOFT], [1800, { r: 5 }, SOFT], [2200, { r: 0 }]] : [[breaks + 500 + index * 60, { r: 0 }, SOFT], [breaks + 750 + index * 60, { r: px < mid && index !== 0 ? -9 : -7 }], [all - 300, {}, SOFT], [all - 100, { r: 0 }]];
      track(dull, [...looks, [starts, { o: 1 }], [starts + 1, { o: 0 }]]);
      const steps = Math.floor((9700 - starts) / beat);
      track(wild, [[starts, { o: 0 }], [starts + 1, { o: 1 }], ...range(steps, (one): Key => { const move = Math.floor(one / 4) % 3; return [starts + (one + 1) * beat, { y: one % 2 ? 0 : -h * 0.024, r: move === 1 ? (one % 2 ? 10 : -10) : 0, sy: move === 2 ? (one % 2 ? 0.880 : 1.040) : 1 }, SOFT]; })]);
      for (const [one, flap] of [...wild.querySelectorAll<SVGGElement>('.flap')].entries()) {
        const side = one ? 1 : -1;
        flap.style.transformOrigin = `${25 + side * 8.6}px 34.6px`;
        flap.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${side * -34}deg)` }, { transform: 'rotate(0deg)' }], { delay: starts, duration: beat, iterations: steps, easing: 'ease-in-out' });
      }
    }
    // The cake holds out for a while.
    const cake = Math.min(h * 0.42, w * 0.32);
    const joins = all + 1500;
    const deskFoot = p.floor - h * 0.030;
    p.prop('<svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path d="M4 0 H96 L100 50 H0 Z" fill="#fff" stroke="#b8a8c8" stroke-width="2"/><path d="M0 36 Q12 46 25 36 T50 36 T75 36 T100 36" fill="none" stroke="#e8a8bc" stroke-width="3"/></svg>', mid, cake * 0.9, h * 0.12, deskFoot);
    const TIERS = [[4, 62, 92, 30], [18, 34, 64, 28], [31, 10, 38, 24]] as const;
    const whole = p.prop('', mid, cake * 0.8, cake * 0.8, deskFoot - h * 0.115);
    const tiers = TIERS.map(([x, y, wide, tall], index) => {
      const one = document.createElement('div');
      one.style.cssText = 'position:absolute;inset:0;transform-origin:50% 100%';
      const wing = index === 1 ? `<g class="flap"><path d="M20 44 C4 38 -4 46 -6 58 C2 60 14 60 20 54 Z" fill="#fff" stroke="#b87c98" stroke-width="2" stroke-linejoin="round"/></g><g class="flap"><path d="M80 44 C96 38 104 46 106 58 C98 60 86 60 80 54 Z" fill="#fff" stroke="#b87c98" stroke-width="2" stroke-linejoin="round"/></g>` : '';
      one.innerHTML = svg('0 0 100 92', `${wing}<path d="M${x} ${y} H${x + wide} V${y + tall} H${x} Z" fill="${['#fffaf4', '#f8dce4', '#fffaf4'][index]}" stroke="#b87c98" stroke-width="2.200" stroke-linejoin="round"/><path d="M${x} ${y + 3} ${range(index === 0 ? 6 : index === 1 ? 4 : 3, () => `q${wide / (index === 0 ? 12 : index === 1 ? 8 : 6)} 11 ${wide / (index === 0 ? 6 : index === 1 ? 4 : 3)} 0`).join(' ')}" fill="none" stroke="#e8809c" stroke-width="4" stroke-linecap="round"/>${index === 2 ? '<path d="M50 11 C38 2 40 -7 46 -7 C49 -7 50 -4 50 -3 C50 -4 51 -7 54 -7 C60 -7 62 2 50 11 Z" fill="#e0405c" stroke="#7a1020" stroke-width="1.800"/>' : ''}`);
      whole.append(one);
      return one;
    });
    const steps = Math.floor((9700 - joins) / beat);
    for (const [index, tier] of tiers.entries()) track(tier, [[joins - 700 + index * 60, { r: 0 }, SOFT], [joins - 500 + index * 60, { r: 2 }, SOFT], [joins - 300, { r: 0 }], ...range(steps, (one): Key => [joins + (one + 1) * beat, { y: (one % 2 ? 0 : -h * 0.014) * (index + 0.4), x: (one % 4 < 2 ? 1 : -1) * cake * 0.030 * index, r: (one % 4 < 2 ? 1 : -1) * index * 2.500 }, SOFT])]);
    for (const [one, flap] of [...whole.querySelectorAll<SVGGElement>('.flap')].entries()) {
      flap.style.transformOrigin = one ? '80px 49px' : '20px 49px';
      track(flap, [[joins - 20, { s: 0 }, OUT], [joins + 120, { s: 1 }], ...range(steps, (step): Key => [joins + (step + 1) * beat, { r: (one ? -1 : 1) * (step % 2 ? 0 : 38) }, SOFT])]);
    }
    p.say('tok', 500, 1100, 1700, 2300);
    p.voice('meow4', 1500, 0.800, 0.35);
    p.say('squeak', breaks, breaks + 2 * beat, breaks + 4 * beat);
    p.say('fiddle', all, all + 2100, all + 4200);
    p.say('drum-slap', ...range(16, (one) => all + one * beat * 1.500));
    p.voice('snicker', all + 700);
    p.say('gobble', joins + 200);
  }],
  show: { shapes: ['petal', 'heart', 'paper'], colors: ['#ffffff', '#e8809c', '#c8a8d8', '#ffc83c'] },
};
export default day;
