/** Groundhog Day: something tunnels under the board and the tiles sink in after it; a groundhog and its shadow come to terms. */
import { IN, OUT, SOFT, hills, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

/** From the front, 60 x 90, up on its hind legs. In one color it is its own shadow. */
const hog = (shade?: string): string => {
  const [fur, belly, line] = shade ? [shade, shade, shade] : ['#8f6a45', '#d9b88a', '#3f2a16'];
  const edge = `stroke="${line}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  return `<circle cx="14" cy="13" r="6" fill="${fur}" ${edge}/><circle cx="46" cy="13" r="6" fill="${fur}" ${edge}/><path d="M12 40 C4 56 4 90 14 90 H46 C56 90 56 56 48 40 Z" fill="${fur}" ${edge}/><ellipse cx="30" cy="68" rx="14" ry="19" fill="${belly}"/><path d="M30 5 C46 5 54 16 53 28 C52 42 42 48 30 48 C18 48 8 42 7 28 C6 16 14 5 30 5 Z" fill="${fur}" ${edge}/>` +
    (shade ? '' : `<ellipse cx="30" cy="36" rx="14" ry="10" fill="${belly}"/><circle cx="20" cy="23" r="3" fill="#17120f"/><circle cx="40" cy="23" r="3" fill="#17120f"/><circle cx="21" cy="22" r="1" fill="#fff"/><circle cx="41" cy="22" r="1" fill="#fff"/><path d="M25 29 H35 L30 34 Z" fill="#2b1c12"/><path d="M27 39 h6 v6 h-6 Z M30 39 v6" fill="#fff" stroke="#3f2a16" stroke-width="1.2"/>`) +
    `<path d="M15 52 C10 60 14 68 22 66" fill="none" stroke="${line}" stroke-width="9" stroke-linecap="round"/><path d="M15 52 C10 60 14 68 22 66" fill="none" stroke="${fur}" stroke-width="5.4" stroke-linecap="round"/>`;
};
const arm = (fur: string, line: string): string => `<path d="M4 8 H50" stroke="${line}" stroke-width="13" stroke-linecap="round"/><path d="M4 8 H50" stroke="${fur}" stroke-width="8.6" stroke-linecap="round"/>`;
/** What a shadow makes of itself. */
const SHAPES = [
  hog('#56708c'),
  '<path d="M20 40 C6 30 10 -8 18 -8 C26 -8 26 20 26 34 H34 C34 20 34 -8 42 -8 C50 -8 54 30 40 40 C54 50 56 90 46 90 H14 C4 90 6 50 20 40 Z" fill="#56708c"/>',
  '<path d="M30 90 V52 C10 60 -14 44 -26 18 C-10 24 -2 18 4 26 C10 16 18 22 24 30 L22 16 L30 22 L38 16 L36 30 C42 22 50 16 56 26 C62 18 70 24 86 18 C74 44 50 60 30 52 Z" fill="#56708c"/>',
  '<path d="M-6 90 V54 C-6 34 10 28 26 30 C28 14 46 8 58 18 C72 24 74 40 72 54 C70 70 78 74 84 68 C84 82 66 82 62 66 C60 56 56 56 50 54 V90 H36 V70 H12 V90 Z" fill="#56708c"/>',
];

const day: DayScene = {
  reload: [5200, (b) => {
    const { width, height } = b.box;
    const soil = b.prop('', b.mid.x, b.mid.y, width, height, true);
    soil.style.cssText += ';border-radius:6px;background:radial-gradient(circle at 20% 30%, #7a5434 0 6%, transparent 7%), radial-gradient(circle at 70% 60%, #7a5434 0 5%, transparent 6%), radial-gradient(circle at 45% 85%, #7a5434 0 7%, transparent 8%), #5c3d24';
    track(soil, [[400, { o: 0 }], [600, { o: 1 }], [4500, {}], [5050, { o: 0 }]]);
    // Round and round, from the edge to the middle.
    const rings = Math.ceil(Math.min(b.rows, b.cols) / 2);
    const order = b.tiles.map((tile) => {
      const ring = Math.min(tile.row, tile.col, b.rows - 1 - tile.row, b.cols - 1 - tile.col);
      const turn = (Math.atan2(tile.dy / height, tile.dx / width) + Math.PI * 1.25 + Math.PI * 2) % (Math.PI * 2);
      return { tile, when: ring + turn / (Math.PI * 2) };
    });
    const [begin, dig] = [600, 2900];
    const time = (when: number) => begin + (when / rings) ** 0.85 * dig;
    for (const { tile, when } of order) {
      const at = time(when);
      const wobble = b.random() < 0.5 ? 1 : -1;
      track(tile.el, [[at - 200, {}, OUT], [at - 40, { y: -b.size * 0.42, s: 1.12, r: wobble * 12 }], [at + 90, { y: -b.size * 0.3, r: wobble * -8 }, IN], [at + 420, { y: b.size * 0.4, s: 0.1, r: wobble * 70 }], [at + 430, { o: 0 }]]);
    }
    // The ground heaves where it is.
    const size = Math.max(b.size * 2, width * 0.18);
    const hump = b.prop(svg('0 0 60 40', '<path d="M2 38 C8 10 20 2 30 2 C42 2 52 12 58 38 Z" fill="#8a5f3a" stroke="#3f2816" stroke-width="2.4"/><path d="M18 20 l5 -4 M34 12 l6 3 M28 28 h6" stroke="#c08a55" stroke-width="2.4" stroke-linecap="round"/>'), b.mid.x, b.mid.y, size, size * 0.66);
    const way: Key[] = range(rings * 8 + 1, (step): Key => {
      const when = Math.min(rings - 0.01, step / 8);
      const ring = when - (when % 1);
      const angle = (when % 1) * Math.PI * 2 - Math.PI * 1.25;
      const half = [width / 2 - (ring + 0.5) * b.size, height / 2 - (ring + 0.5) * b.size];
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const far = Math.min(Math.max(0, half[0]!) / Math.max(0.001, Math.abs(cos)), Math.max(0, half[1]!) / Math.max(0.001, Math.abs(sin)));
      return [time(when), { x: cos * far, y: sin * far, r: step % 2 ? 6 : -6 }];
    });
    track(hump, [[begin - 250, { ...way[0]![1], s: 0 }, OUT], [begin, { ...way[0]![1], s: 1 }], ...way.slice(1), [begin + dig + 100, { x: 0, y: 0, r: 0 }], [begin + dig + 200, {}, IN], [begin + dig + 330, { s: 0 }]]);
    const tall = Math.min(width * 0.42, 140);
    const pop = b.prop('', b.mid.x, b.mid.y - tall * 0.2, tall * 0.9, tall * 0.8);
    pop.innerHTML = `<svg viewBox="0 0 60 53" aria-hidden="true" style="overflow:hidden">${hog()}</svg>`;
    pop.style.overflow = 'hidden';
    const out = begin + dig + 230;
    track(pop.firstElementChild!, [[out, { y: tall }, OUT], [out + 220, { y: 0 }], [out + 750, {}, IN], [out + 950, { y: tall }]]);
    b.say('rumble', 500, 1600, 2700);
    b.say('scuttle', 900, 2000, 3000);
    b.say('pop', out);
    b.say('squeak', out + 250);
  }],
  win: [8500, (p) => {
    p.sky('linear-gradient(#ffd9a0, #fdeecb 45%, #e8f2f8)');
    const sun = Math.min(p.width * 0.2, p.room * 0.24);
    p.prop('', p.width * 0.2, sun, sun, p.floor - p.room * 0.68).style.cssText += ';border-radius:50%;background:#fff4c0;box-shadow:0 0 40px 14px #ffe9a0';
    p.prop(hills('#ffffff', '#e2edf5'), p.width / 2, p.width * 1.02, p.room * 0.6);
    const high = Math.min(p.room * 0.44, p.width * 0.37);
    const x = p.width / 2 - high * 0.6;
    const foot = p.floor - p.room * 0.1;
    const up = 700;
    // Its shadow lies long over the snow, away from the sun, and grows bored.
    const tall = high * 1.25;
    const lies = { x: x + high * 0.95, foot: foot - high * 0.04 };
    const change = (index: number) => up + 900 + index * 950;
    const meets = change(3) + 1000;
    for (const [index, shape] of SHAPES.entries()) {
      const one = p.prop(svg('0 0 60 90', shape), lies.x, tall * 0.667, tall, lies.foot);
      const from = index === 0 ? up + 100 : change(index - 1);
      const to = index === 3 ? meets - 200 : change(index);
      one.style.opacity = '0';
      track(one, [[from, { s: index ? 0.7 : 0, o: 0, r: 8 }, OUT], [from + 220, { s: 1, o: 0.8 }], [to - 60, {}, IN], [to + 120, { s: 0.7, o: 0 }]]);
      p.say('swish', from);
    }
    const friend = p.prop(svg('0 0 60 90', hog('#56708c')), lies.x, high * 0.667, high, foot);
    track(friend, [[meets - 100, { o: 0, r: 8 }, OUT], [meets + 250, { o: 0.85, r: 0 }], ...range(8, (beat): Key => [meets + 700 + beat * 170, { y: beat % 2 ? -high * 0.03 : 0 }, SOFT])]);
    const mound = svg('0 0 100 30', '<path d="M0 30 C4 10 20 2 34 6 C44 0 60 0 68 6 C84 2 96 12 100 30 Z" fill="#8a5f3a" stroke="#3f2816" stroke-width="2"/><path d="M6 26 C16 14 26 18 34 12 C46 18 60 8 70 14 C80 12 90 18 95 27" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>');
    const hole = p.prop('', x, high * 0.8, high * 1.2, foot);
    hole.style.overflow = 'hidden';
    hole.innerHTML = `<div style="position:absolute;left:8%;bottom:0;width:84%;height:${(high * 1).toFixed(0)}px">${svg('0 0 60 90', hog()).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ')}</div>`;
    const body = hole.firstElementChild!;
    track(body, [[up - 300, { y: high * 1.05 }, OUT], [up, { y: high * 0.6 }], [up + 200, {}, OUT], [up + 420, { y: 0 }], ...range(3, (index): Key[] => [[change(index), {}, OUT], [change(index) + 130, { y: high * 0.08, r: index % 2 ? 5 : -5 }], [change(index) + 420, { y: 0, r: 0 }]]).flat(), ...range(8, (beat): Key => [meets + 700 + beat * 170, { y: beat % 2 ? high * 0.03 : 0 }, SOFT])]);
    const earth = p.prop(mound, x, high * 1.15, high * 0.34, foot + high * 0.13);
    track(earth, [[up - 600, { sy: 0 }, OUT], [up - 250, { sy: 1 }]]);
    // One paw each.
    const paws = high * 0.34;
    for (const [index, [fur, line]] of ([['#8f6a45', '#3f2a16'], ['#56708c', '#56708c']] as const).entries()) {
      const side = index ? -1 : 1;
      const from = index ? lies.x - high * 0.2 : x + high * 0.22;
      const to = (x + lies.x) / 2;
      const one = p.prop(svg('0 0 54 16', arm(fur, line)), from + (side * paws) / 2, paws, paws * 0.3, foot - high * 0.34);
      one.style.transformOrigin = side > 0 ? '0 50%' : '100% 50%';
      const long = Math.max(1, (Math.abs(to - from) + paws * 0.14) / paws);
      track(one, [[meets + 200, { sx: 0, o: 0 }], [meets + 210, { o: index ? 0.9 : 1 }, OUT], [meets + 600, { sx: long }], ...range(9, (beat): Key => [meets + 700 + beat * 170, { r: side * (beat % 2 ? 9 : -9) }, SOFT])]);
    }
    p.say('rumble', 200);
    p.say('pop', up + 200);
    p.say('squeak', change(0) + 100, change(2) + 100);
    p.say('fiddle', meets + 700);
  }],
  show: { shapes: ['flake', 'flower', 'star'], colors: ['#8f6a45', '#ffd9a0', '#56708c', '#ffffff'] },
};
export default day;
