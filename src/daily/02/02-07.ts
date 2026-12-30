/** Ballet Day: the tiles go up on point and turn away in a widening spiral; a swan of a cat makes a leap that will not end. */
import { beatOf } from '../../audio/tunes';
import { IN, OUT, SOFT, headSvg, range, svg, sway, track, type DayScene, type Key } from '../season-kit-daily';

const FOLDS = (color: string, dark: string): string => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H100 V100 H0 Z" fill="${color}"/>${range(6, (index) => `<path d="M${index * 17 + 8} 0 C${index * 17 + 11} 40 ${index * 17 + 5} 70 ${index * 17 + 9} 100 H${index * 17 + 15} C${index * 17 + 11} 70 ${index * 17 + 17} 40 ${index * 17 + 13} 0 Z" fill="${dark}"/>`).join('')}</svg>`;
/** In the air: one hind leg before it, one behind, both arms up. 160 x 130, its head goes over it at (80, 42). */
const DANCER = '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M80 92 C50 92 26 84 4 92" stroke="#6b6b70" stroke-width="13"/><path d="M80 92 C110 92 134 84 156 92" stroke="#6b6b70" stroke-width="13"/><path d="M80 92 C50 92 26 84 4 92" stroke="#ffffff" stroke-width="9"/><path d="M80 92 C110 92 134 84 156 92" stroke="#ffffff" stroke-width="9"/><path d="M22 86 L1 93 M138 86 L159 93" stroke="#ff9fc4" stroke-width="10"/><path d="M32 82 l8 9 M40 82 l-8 9 M120 82 l8 9 M128 82 l-8 9" stroke="#d9608c" stroke-width="2"/><path d="M70 66 C52 56 46 32 56 14 M90 66 C108 56 114 32 104 14" stroke="#6b6b70" stroke-width="11"/><path d="M70 66 C52 56 46 32 56 14 M90 66 C108 56 114 32 104 14" stroke="#ffffff" stroke-width="7.4"/></g><path d="M66 58 C62 74 66 90 80 92 C94 90 98 74 94 58 Z" fill="#ffffff" stroke="#6b6b70" stroke-width="2.2"/><g class="skirt" style="transform-origin:80px 84px"><path d="M80 78 C50 70 34 78 24 90 C34 88 36 96 44 94 C50 102 58 96 64 100 C72 104 88 104 96 100 C102 96 110 102 116 94 C124 96 126 88 136 90 C126 78 110 70 80 78 Z" fill="#f4faff" stroke="#8fa8c0" stroke-width="2"/><path d="M80 80 L48 92 M80 80 L66 98 M80 80 L94 98 M80 80 L112 92" stroke="#c3d6e6" stroke-width="2"/></g>';
const CROWN = '<path d="M20 9 L18 0 L24 5 L30 -3 L36 5 L42 0 L40 9 Z" fill="#ffe27a" stroke="#a5781c" stroke-width="1.6" stroke-linejoin="round"/>';

const day: DayScene = {
  reload: [5400, (b) => {
    const far = Math.max(...b.tiles.map((tile) => Math.hypot(tile.dx, tile.dy))) || 1;
    const reachOut = Math.hypot(b.view.width, b.view.height) * 0.72;
    for (const tile of b.tiles) {
      const away = Math.hypot(tile.dx, tile.dy);
      const angle = Math.atan2(tile.dy, tile.dx);
      const rise = 400 + (away / far) * 900;
      const start = 2000 + (1 - away / far) * 700;
      // A skirt opens round each, and it stands on its corner.
      const keys: Key[] = [[rise, { r: 0 }, OUT], [rise + 350, { r: 45, y: -b.size * 0.12, s: 0.74 }], [rise + 360, {}, SOFT], [start - 60, { r: 45 + 360 }]];
      const steps = 14;
      range(steps, (step) => {
        const part = (step + 1) / steps;
        const now = away + (reachOut - away) * part ** 1.7;
        const turn = angle + part * 3.6;
        keys.push([start + part * 2500, { x: Math.cos(turn) * now - tile.dx, y: Math.sin(turn) * now - tile.dy, r: 405 + part * 900 }]);
      });
      track(tile.el, keys);
    }
    b.say('jingle', 500, 1400);
    b.say('fiddle', 900, 2200, 3300);
    b.say('swish', 2500, 3200, 3900);
  }],
  win: [9000, (p) => {
    p.sky('linear-gradient(#10203f, #2b4a7a 70%, #3d6596)');
    const moon = Math.min(p.width * 0.42, p.room * 0.56);
    p.prop('', p.width * 0.5, moon, moon, p.floor - p.room * 0.36).style.cssText += ';border-radius:50%;background:radial-gradient(circle at 42% 40%, #ffffff, #dfeaf6);box-shadow:0 0 60px 16px #cfe2ff66';
    p.prop(`<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V20 C40 4 70 26 110 14 C150 2 190 30 230 16 C280 0 330 28 400 10 V60 Z" fill="#1a3154"/></svg>`, p.width / 2, p.width, p.room * 0.24, p.floor - p.room * 0.14);
    p.prop('', p.width / 2, p.width, p.room * 0.16).style.background = 'linear-gradient(#7fa6cf, #b9d3ec)';
    const high = Math.min(p.room * 0.5, p.width * 0.44);
    const wide = high * (160 / 130);
    const foot = p.floor - p.room * 0.1;
    const dancer = p.prop(`${svg('0 0 160 130', DANCER)}<div style="position:absolute;left:32%;top:17%;width:36%;height:39%">${headSvg(4).replace('<svg ', '<svg style="display:block;width:100%;height:100%;overflow:visible" ')}</div><div style="position:absolute;left:32%;top:14%;width:36%;height:39%">${svg('0 0 60 52', CROWN).replace('<svg ', '<svg style="display:block;width:100%;height:100%;overflow:visible" ')}</div>`, p.width / 2, wide, high, foot);
    dancer.style.transformOrigin = '50% 60%';
    const [starts, leap, down] = [700, 1600, 6900];
    const up = Math.min(p.room * 0.42, p.room - high * 1.02);
    const side = p.width * 0.3;
    // Up as anybody would; and then nobody has told it about coming down.
    track(dancer, [
      [900, { x: -p.width * 0.75, y: 0, r: 0 }, SOFT], [leap - 100, { x: -side, sy: 0.86 }, OUT], [leap + 700, { x: -side * 0.35, y: -up, r: -6, sy: 1 }, SOFT],
      ...range(6, (beat): Key => [starts + (beat + 4) * beatOf('ballet'), { x: -side * 0.35 + side * 0.7 * (beat / 5), y: -up + (beat % 2 ? high * 0.025 : 0), r: beat % 2 ? 4 : -4 }, SOFT]),
      [down - 500, {}, IN], [down, { x: side * 0.7, y: 0, r: 0 }], [down + 110, { sy: 0.86 }], [down + 330, { sy: 1 }],
    ]);
    sway(dancer.querySelector('.skirt')!, 900, 7000, 4, 420);
    // Below, they look up; at the clock; and up.
    const count = Math.max(4, Math.min(9, Math.round(p.width / 110)));
    const head = Math.min((p.width / count) * 0.74, p.room * 0.2);
    range(count, (index) => {
      const one = p.prop(headSvg(index + 1, 'calm'), (p.width * (index + 0.5)) / count, head, head * 0.87, p.floor + head * 0.24);
      const late = (index % 3) * 70;
      track(one, [[500, { y: head }, OUT], [900 + late, { y: 0 }], [leap + 200, {}, OUT], [leap + 600 + late, { y: -head * 0.16, r: index % 2 ? 6 : -6 }], [4000 + late, {}, SOFT], [4250 + late, { y: 0, r: index % 2 ? -10 : 10 }], [4800 + late, {}, SOFT], [5050 + late, { y: -head * 0.16, r: 0 }], [down, {}, OUT], [down + 160, { y: head * 0.12 }], [down + 400, { y: 0 }]]);
    });
    range(16, (index) => {
      const feather = p.prop(svg('0 0 30 14', '<path d="M1 12 C6 0 20 -2 29 3 C22 12 10 14 1 12 Z M1 12 L22 5" fill="#ffffff" stroke="#a8c0d8" stroke-width="1.2"/>'), p.random() * p.width, 22, 10, 0);
      const at = 1300 + index * 330;
      track(feather, range(6, (beat): Key => [at + beat * 600, { x: (beat % 2 ? 1 : -1) * 22, y: -20 + (p.floor * beat) / 5, r: beat % 2 ? 24 : -24 }, SOFT]));
    });
    for (const way of [-1, 1]) {
      const cloth = p.prop(FOLDS('#b0304a', '#7c1c34'), way < 0 ? p.width * 0.25 : p.width * 0.75, p.width * 0.51, p.room * 1.25);
      cloth.style.transformOrigin = way < 0 ? '0 0' : '100% 0';
      track(cloth, [[300, { sx: 1 }, SOFT], [1200, { sx: 0.1 }]]);
    }
    p.tune('ballet', starts);
    p.say('whoosh', leap);
    p.say('jingle', leap + 700);
    p.say('tok', 4100, 4400, 4700);
    p.say('thud', down);
    p.voice('trill', down + 500);
  }],
  show: { shapes: ['petal', 'star', 'flake'], colors: ['#ffffff', '#ff9fc4', '#cfe2ff', '#ffe27a'], sounds: ['fiddle'] },
};
export default day;
