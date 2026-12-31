/** Backward Day: the new board is put down first and the old one backs out under it; a cat walks backward and takes its prints with it. */
import { IN, OUT, SOFT, hills, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';

const PRINT = '<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="#8fb0c8"><ellipse cx="10" cy="13" rx="5" ry="4"/><circle cx="4" cy="7" r="2.1"/><circle cx="8" cy="4" r="2.1"/><circle cx="12.6" cy="4" r="2.1"/><circle cx="16.4" cy="7" r="2.1"/></g></svg>';

const day: DayScene = {
  reload: [5200, (b) => {
    const out = 2500;
    const order = [...b.tiles].reverse();
    for (const [index, tile] of order.entries()) {
      // Fresh squares, still without numbers, from the last to the first.
      const fresh = tile.el.cloneNode(true) as HTMLElement;
      for (const text of fresh.querySelectorAll<HTMLElement>('.is-in-block')) {
        text.textContent = '';
        text.style.background = '#8d7a62';
      }
      b.layer.append(fresh);
      const at = 300 + (index / order.length) * 1700;
      track(fresh, [[at, { s: 1.7, y: -b.size, r: -12, o: 0 }], [at + 40, { o: 1 }, IN], [at + 260, { s: 1, y: 0, r: 0 }], [4650, {}], [5100, { o: 0 }]]);
    }
    // The old one, with a lamp that blinks: back, a stop, back again, and away.
    const down = b.view.height - b.box.top + 30;
    for (const tile of b.tiles) track(tile.el, [[out, {}, SOFT], [out + 450, { y: down * 0.16 }], [out + 640, { y: down * 0.13 }, SOFT], [out + 1250, { y: down * 0.5 }], [out + 1400, { y: down * 0.47 }, IN], [out + 2050, { y: down }]]);
    for (const side of [-1, 1]) {
      const lamp = b.prop('', b.mid.x + side * b.box.width * 0.36, b.box.bottom + 9, 30, 13);
      lamp.style.cssText += ';border-radius:6px;background:#ff5c4a;box-shadow:0 0 16px 5px #ff5c4a90';
      track(lamp, [[out - 350, { o: 0 }], [out - 300, { o: 1 }], [out, {}, SOFT], [out + 450, { y: down * 0.16 }], [out + 640, { y: down * 0.13 }, SOFT], [out + 1250, { y: down * 0.5 }], [out + 1400, { y: down * 0.47 }, IN], [out + 2050, { y: down }]]);
    }
    b.say('tok', ...range(9, (index) => 500 + index * 200));
    b.say('beam', ...range(5, (index) => out - 300 + index * 420));
    b.say('rumble', out + 1400);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#8fb4d6, #dcebf5 70%)');
    p.prop(hills('#f4f9fd', '#d3e3f0'), p.width / 2, p.width * 1.02, p.room * 0.46);
    range(4, (index) => {
      const tall = p.room * (0.3 + (index % 2) * 0.1);
      p.prop(svg('0 0 60 100', '<path d="M26 100 V84 H34 V100 Z" fill="#6b4522"/><path d="M30 2 L46 34 H38 L52 62 H42 L58 88 H2 L18 62 H8 L22 34 H14 Z" fill="#4c7a62" stroke="#274536" stroke-width="2" stroke-linejoin="round"/><path d="M30 2 L38 20 C32 16 28 22 22 18 Z M14 34 H46 C38 40 34 34 28 40 C22 36 18 40 14 34 Z M8 62 H52 C44 70 36 62 30 69 C22 62 16 70 8 62 Z" fill="#ffffff"/>'), p.width * [0.12, 0.35, 0.7, 0.9][index]!, tall * 0.6, tall, p.floor - p.room * (0.2 + (index % 2) * 0.05));
    });
    const wide = Math.min(p.width * 0.4, p.room * 0.62);
    const tall = wide * 0.7;
    const foot = p.floor - p.room * 0.06;
    const count = Math.max(9, Math.round(p.width / (wide * 0.2)));
    const size = wide * 0.11;
    const [begin, end] = [600, 6000];
    const [from, to] = [p.width + wide * 0.4, p.width * 0.26];
    const when = (x: number) => begin + ((from - x) / (from - to)) * (end - begin);
    // The prints go from here to where it came from; it steps on each once more, and then it is gone.
    range(count, (index) => {
      const x = to - wide * 0.3 + (index / count) * (p.width - to + wide * 0.3);
      const print = p.prop(PRINT, x, size, size * 0.66, foot + (index % 2 ? size * 0.55 : 0));
      const at = when(x - wide * 0.3);
      track(print, [[at, {}, OUT], [at + 90, { y: -size * 1.6, s: 1.2 }, IN], [at + 240, { y: -size * 2.6, s: 0 }]]);
    });
    const cat = p.prop(sideSvg(0), 0, wide, tall, foot);
    const steps = 27;
    track(cat, [...range(steps, (step): Key => [begin + (step / (steps - 1)) * (end - begin), { x: from + ((to - from) * step) / (steps - 1), y: step % 2 ? -tall * 0.05 : 0, r: step % 2 ? 2.5 : -2.5 }]), [end + 200, { y: 0, r: 0 }], [end + 500, {}, OUT], [end + 700, { y: -tall * 0.28 }, IN], [end + 900, { y: 0 }]]);
    // Its legs, the wrong way round.
    for (const [index, leg] of [...cat.querySelectorAll<SVGElement>('.pet-leg')].entries()) {
      leg.style.transformBox = 'fill-box';
      leg.style.transformOrigin = '50% 0';
      track(leg, [...range(steps, (step): Key => [begin + (step / (steps - 1)) * (end - begin), { r: (step + index) % 2 ? 20 : -20 }, SOFT]), [end + 150, { r: 0 }]]);
    }
    // And of course the snow goes up.
    range(34, (index) => {
      const flake = p.prop('', p.random() * p.width, 6 + (index % 3) * 2, 6 + (index % 3) * 2, p.floor + 12);
      flake.style.cssText += ';border-radius:50%;background:#ffffff';
      const at = (index / 34) * 4600;
      track(flake, [[at, { y: 0 }], [at + 3600, { y: -p.floor - 30, x: (p.random() - 0.5) * 90 }]]);
    });
    p.say('squeak', 1500, 2700, 3900, 5100);
    p.say('snow', ...range(8, (index) => begin + index * 650));
    // It meows backward too: the recording is played from its end.
    p.voice('meow', end + 500, -1);
  }],
  show: { shapes: ['flake', 'paw', 'dot'], colors: ['#ffffff', '#8fb4d6', '#ff9f43', '#4c7a62'] },
};
export default day;
