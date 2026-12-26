/** Appreciate a Dragon Day: a sleeping dragon breathes the tiles into its hoard; a patted nose sneezes, and the torches are lit. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const LINE = 'stroke="#1f4a3a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
/** A dragon's head that rests on its chin, 160 x 110, its nose on the left. */
const HEAD = (awake: boolean): string =>
  `<path d="M96 30 L108 2 L118 30 M120 32 L140 8 L140 40" fill="#e9d9a4" ${LINE}/><path d="M158 108 H26 C8 108 2 94 6 80 C10 66 26 62 44 62 C54 40 76 26 106 28 C136 30 158 50 158 78 Z" fill="#5fae86" ${LINE}/><path d="M12 92 C44 102 90 100 124 88" fill="none" ${LINE}/><ellipse cx="19" cy="75" rx="4" ry="5" fill="#1f4a3a"/><ellipse cx="33" cy="71" rx="4" ry="5" fill="#1f4a3a"/><g fill="#8fd0a8"><circle cx="112" cy="72" r="5"/><circle cx="126" cy="60" r="4"/><circle cx="130" cy="76" r="4"/></g>` +
  (awake ? '<ellipse cx="82" cy="56" rx="11" ry="12" fill="#fff6d0" stroke="#1f4a3a" stroke-width="3"/><ellipse cx="79" cy="57" rx="3.4" ry="9" fill="#17120f"/>' : `<path d="M70 58 Q82 68 94 57" fill="none" ${LINE}/>`);
const BACK = '<path d="M40 96 C30 40 90 6 150 14 C214 20 246 62 238 96 Z" fill="#5fae86" stroke="#1f4a3a" stroke-width="3"/><path d="M76 30 L82 8 L100 20 M112 14 L124 -6 L138 13 M152 14 L168 -4 L178 18 M190 24 L208 10 L212 38" fill="#e9d9a4" stroke="#1f4a3a" stroke-width="3" stroke-linejoin="round"/><path d="M100 60 C112 34 150 30 170 44 C160 52 160 60 166 68 C148 62 136 66 130 76 C122 66 112 62 100 60 Z" fill="#3f8a68" stroke="#1f4a3a" stroke-width="3" stroke-linejoin="round"/>';
const FLAME = svg('0 0 40 60', '<path d="M20 2 C34 20 38 34 34 46 C30 60 10 60 6 46 C2 34 14 28 20 2 Z" fill="#ff9a2e"/><path d="M20 24 C28 36 28 42 27 48 C24 56 16 56 13 48 C11 40 18 36 20 24 Z" fill="#ffe27a"/>');

const day: DayScene = {
  reload: [5500, (b) => {
    const wide = b.box.width * 0.62;
    const nose = { x: b.box.right - wide * 0.9, y: b.box.bottom - wide * 0.2 };
    const gold = b.prop(svg('0 0 200 50', `<path d="M0 50 C20 22 60 8 100 8 C150 8 184 24 200 50 Z" fill="#e8b533" stroke="#8a6412" stroke-width="2.4"/>${range(17, (index) => `<ellipse cx="${18 + ((index * 41) % 166)}" cy="${44 - ((index * 13) % 26) * (1 - Math.abs(18 + ((index * 41) % 166) - 100) / 130)}" rx="8" ry="4.4" fill="#ffd968" stroke="#8a6412" stroke-width="1.4"/>`).join('')}`), b.mid.x + b.box.width * 0.1, b.box.bottom - b.box.width * 0.1, b.box.width * 0.96, b.box.width * 0.24);
    const head = b.prop(svg('0 0 160 110', HEAD(false)), b.box.right - wide * 0.45, b.box.bottom - wide * 0.36, wide, wide * 0.69);
    head.style.transformOrigin = '70% 100%';
    const breaths = [900, 2300, 3700];
    track(gold, [[0, { y: b.box.width * 0.4, o: 0 }], [10, { o: 1 }, OUT], [500, { y: 0 }], [4900, {}, SOFT], [5400, { y: b.box.width * 0.4, o: 0 }]]);
    track(head, [[0, { x: wide * 1.6 }, OUT], [600, { x: 0 }], ...breaths.flatMap((at) => [[at, { s: 1 }, SOFT] as const, [at + 700, { s: 1.07, r: 2 }, SOFT] as const, [at + 1200, { s: 1, r: 0 }] as const]), [4950, {}, IN], [5450, { x: wide * 1.6 }]]);
    const far = Math.max(...b.tiles.map((tile) => Math.hypot(tile.x - nose.x, tile.y - nose.y)));
    // In, and they slide nearer; out, and they roll back a little. The third breath has them all.
    for (const tile of b.tiles) {
      const [dx, dy] = [nose.x - tile.x, nose.y - tile.y];
      const near = 1 - Math.hypot(dx, dy) / far;
      const late = (1 - near) * 160;
      const keys: Key[] = [];
      let gone = 0;
      for (const [index, at] of breaths.entries()) {
        const pull = [0.18 + near * 0.95, 0.42 + near * 0.95, 1][index]!;
        keys.push([at + late, {}, IN]);
        if (pull >= 1 || index === 2) {
          keys.push([at + late + 480 + (1 - near) * 200, { x: dx, y: dy, s: 0.25, r: (tile.dx > 0 ? 1 : -1) * 200 }], [at + late + 490 + (1 - near) * 200, { o: 0 }]);
          break;
        }
        gone = pull;
        keys.push([at + late + 560, { x: dx * gone, y: dy * gone, s: 1 - gone * 0.4, r: gone * 50 }, SOFT], [at + 1250, { x: dx * gone * 0.86, y: dy * gone * 0.86 }]);
      }
      track(tile.el, keys);
    }
    range(3, (index) => {
      const smoke = b.prop(svg('0 0 40 40', '<path d="M20 34 C6 34 6 18 18 18 C18 4 36 8 32 20 C42 24 34 36 20 34 Z" fill="#ffffff" stroke="#b9c4c0" stroke-width="2"/>'), nose.x, nose.y - wide * 0.04, wide * 0.18, wide * 0.18);
      const at = breaths[index]! + 760;
      track(smoke, [[at, { s: 0.2, o: 0 }], [at + 80, { o: 0.9 }, OUT], [at + 700, { s: 1.4, x: -wide * 0.3, y: -wide * 0.3, o: 0 }]]);
      b.say('gust', breaths[index]!);
      b.say('coin', breaths[index]! + 620);
    });
  }],
  win: [8300, (p) => {
    const sneeze = 3700;
    p.sky('linear-gradient(#1b1830, #2b2540)');
    const lit = p.sky('linear-gradient(#5b4660, #8a5f5a)', sneeze + 250, 900);
    lit.style.pointerEvents = 'none';
    p.prop(`<svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#00000038" stroke-width="2">${range(9, (row) => `<path d="M0 ${row * 24} H400 ${range(11, (col) => `M${col * 40 + (row % 2) * 20} ${row * 24} v24`).join(' ')}"/>`).join('')}</g></svg>`, p.width / 2, p.width, p.floor);
    const count = Math.max(4, Math.min(8, Math.round(p.width / 130)));
    const size = Math.min(p.room * 0.17, 46);
    range(count, (index) => {
      const x = (p.width * (index + 0.5)) / count;
      const y = p.floor - p.room * 0.62;
      p.prop(svg('0 0 30 60', '<path d="M4 4 H26 L20 22 H10 Z" fill="#8a8f98" stroke="#2b2e35" stroke-width="2"/><path d="M12 22 H18 V56 H12 Z" fill="#7a4f2c" stroke="#2f1c0c" stroke-width="2"/><path d="M4 42 H26" stroke="#2b2e35" stroke-width="4"/>'), x, size * 0.62, size * 1.24, y + size * 1.2);
      const glow = p.prop('', x, size * 4.4, size * 4.4, y + size * 1.8);
      glow.style.cssText += ';border-radius:50%;transform-origin:50% 50%;background:radial-gradient(circle, #ffcf6b99, transparent 68%)';
      const at = sneeze + 280 + (count - 1 - index) * 110;
      track(glow, [[at, { s: 0, o: 0 }, OUT], [at + 350, { s: 1, o: 1 }]]);
      const flame = p.prop(FLAME, x, size * 0.8, size * 1.2, y + size * 0.1);
      track(flame, [[at, { s: 0 }, OUT], [at + 180, { s: 1.5 }], ...range(16, (beat) => [at + 330 + beat * 190, { s: 1, sy: beat % 2 ? 1.12 : 0.9, r: beat % 2 ? 4 : -4 }] as const)]);
    });
    const wide = Math.min(p.width * 0.52, p.room * 0.95);
    const x = p.width - wide * 0.56;
    const body = p.prop(svg('0 -8 260 106', BACK), x + wide * 0.3, wide * 1.25, wide * 0.51);
    track(body, [[0, { sy: 1 }, SOFT], [900, { sy: 1.05 }, SOFT], [1800, { sy: 1 }, SOFT], [2700, { sy: 1.1 }], [sneeze, { sy: 1.16 }], [sneeze + 140, { sy: 0.94 }], [sneeze + 500, { sy: 1 }]]);
    const heads = [HEAD(false), HEAD(true)].map((drawing) => {
      const head = p.prop(svg('0 0 160 110', drawing), x, wide, wide * 0.69);
      head.style.transformOrigin = '85% 90%';
      return head;
    });
    const nod: Key[] = [[0, { r: 0 }, SOFT], [2500, { r: 0 }], [2750, { r: 9 }], [2900, { r: 6 }], [3200, { r: 16 }], [sneeze - 100, { r: 20 }], [sneeze + 60, { r: -7 }], [sneeze + 500, { r: 0 }], [5200, { r: 4 }, SOFT], [6000, { r: 0 }]];
    for (const [index, head] of heads.entries()) track(head, nod.flatMap(([at, pose, easing]): Key[] => (at === 2500 ? [[at, { ...pose, o: index ? 0 : 1 }, easing], [at + 1, { o: index ? 1 : 0 }]] : [[at, at === 0 ? { ...pose, o: index ? 0 : 1 } : pose, easing]])));
    const noseX = x - wide * 0.42;
    const high = Math.min(p.room * 0.4, p.width * 0.26);
    const stand = noseX - high * 0.62;
    const cat = p.prop(catSitSvg(0, 'calm'), stand, high * (50 / 64), high);
    const paw = cat.querySelector<SVGElement>('.pet-paw')!;
    paw.style.transformOrigin = '29.5px 40px';
    for (const at of [1500, 1950, 2350]) p.voice('smack', at + 100, 1.3, 0.12);
    track(paw, [[1300, { r: 0 }, SOFT], ...[1500, 1950, 2350].flatMap((at) => [[at, { r: -78 }, SOFT] as const, [at + 120, { r: -62 }, SOFT] as const, [at + 240, { r: -78 }] as const]), [2800, { r: 0 }]]);
    track(cat, [[200, { x: -p.width * 0.5 }, OUT], [1100, { x: 0 }], [2600, {}, OUT], [2900, { x: -high * 0.12 }], [sneeze, { sy: 0.7 }], [sneeze + 700, {}], [sneeze + 1000, { sy: 1 }], [5000, { y: -high * 0.2 }, IN], [5200, { y: 0 }]]);
    // The sneeze goes over the cat, which has ducked.
    range(9, (index) => {
      const fire = p.prop(FLAME, noseX, size * (1 + (index % 3) * 0.5), size * (1.5 + (index % 3) * 0.7), p.floor - wide * 0.2);
      fire.style.transformOrigin = '50% 50%';
      const at = sneeze + 30 + index * 34;
      track(fire, [[at, { s: 0.2, r: -90, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 520, { s: 1.4, x: -p.width * (0.2 + 0.1 * (index % 6)), y: -p.room * (0.24 + 0.08 * (index % 4)), r: -70 }], [at + 660, { s: 0, o: 0 }]]);
    });
    p.say('gust', 600, 3000);
    p.say('boom', sneeze);
    p.say('burner', sneeze + 60);
    p.voice('purr', 5600);
  }],
  show: { shapes: ['spark', 'coin', 'star'], colors: ['#ff9a2e', '#ffe27a', '#5fae86', '#ffffff'], sounds: ['burner'] },
};
export default day;
