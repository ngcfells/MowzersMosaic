/** Darwin Day: the tiles grow legs, creep, get up and walk away; one line branches, and at every tip sits another relative. */
import { OUT, SOFT, headSvg, range, svg, track, wildFace, type DayScene, type Key, type WildCoat } from '../season-kit-daily';
import { animate } from '../../ui/scenes';

const LEGS = svg('0 0 30 20', '<path d="M11 0 L7 15 H2 M19 0 L22 9 L18 16 H24" fill="none" stroke="#3a2a1a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>');
const wild = (coat: WildCoat, marks = '', behind = ''): string => svg('0 0 60 54', behind + wildFace(coat, marks));
const stripes = '<path d="M12 19 l7 2 M48 19 l-7 2 M9 25 l5 1 M51 25 l-5 1 M24 8 l2 6 M36 8 l-2 6" stroke="#2b1c10" stroke-width="3" stroke-linecap="round"/>';
const dots = `<g fill="#3a2a16">${[[20, 12], [30, 10], [40, 12], [13, 20], [47, 20], [25, 16], [35, 16], [10, 31], [50, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7"/>`).join('')}</g>`;
/** The family, from the left of the tree to the right. The one in the middle has read the book. */
const RELATIVES = [
  wild({ fur: '#e89a4a', line: '#4a2408', mark: '#2b1c10', pale: '#fff4e0' }, stripes),
  wild({ fur: '#c9a578', line: '#4a3420', mark: '#5c4228', pale: '#fbf1de' }, '', '<path d="M8 12 L4 -10 L20 6 Z M52 12 L56 -10 L40 6 Z" fill="#c9a578" stroke="#4a3420" stroke-width="2" stroke-linejoin="round"/><path d="M4 -10 l-1 -6 M56 -10 l1 -6" stroke="#2b1c10" stroke-width="3" stroke-linecap="round"/>'),
  headSvg(1, 'happy'),
  wild({ fur: '#e6c078', line: '#5c3a14', mark: '#7a5020', pale: '#fff6e2' }, '', '<path d="M30 -8 C40 -12 48 -4 54 0 C64 4 66 16 64 24 C70 34 62 46 56 50 C50 60 40 62 30 60 C20 62 10 60 4 50 C-2 46 -10 34 -4 24 C-6 16 -4 4 6 0 C12 -4 20 -12 30 -8 Z" fill="#9c5a24" stroke="#5c3a14" stroke-width="2.4"/>'),
  wild({ fur: '#eac27a', line: '#4a3014', mark: '#3a2a16', pale: '#fff8ea' }, `${dots}<path d="M22 30 C20 36 19 40 20 45 M38 30 C40 36 41 40 40 45" fill="none" stroke="#3a2a16" stroke-width="2" stroke-linecap="round"/>`),
];

const day: DayScene = {
  reload: [5500, (b) => {
    const { width } = b.box;
    for (const tile of b.tiles) {
      const legs = document.createElement('div');
      legs.style.cssText = 'position:absolute;left:4%;top:90%;width:92%;height:62%;transform-origin:50% 0;z-index:4';
      legs.innerHTML = LEGS;
      tile.el.append(legs);
      // The front of the row is the first to have them, and the rows go one after another.
      const back = b.cols - 1 - tile.col;
      const grow = 250 + tile.row * 55 + back * 45;
      const go = 1000 + tile.row * 95 + back * 55;
      const step = 105;
      track(legs, [[grow, { sy: 0, o: 0 }], [grow + 10, { o: 1 }, OUT], [grow + 260, { sy: 0.5 }], ...range(28, (beat): Key => [go + beat * step, { sx: beat % 2 ? -1 : 1, sy: beat < 10 ? 0.5 : 1 }])]);
      const far = b.view.width / 2 + width * 0.6 + b.size * 2 - tile.dx;
      const keys: Key[] = [[grow, { y: 0 }, OUT], [grow + 130, { y: -b.size * 0.35 }], [grow + 260, { y: -b.size * 0.12 }]];
      // Bent low at first; then it straightens up, and then it has somewhere to be.
      range(24, (beat) => {
        const part = beat / 23;
        keys.push([go + beat * step, { x: far * part ** 1.8, y: -b.size * (beat % 2 ? 0.34 : 0.16) - (beat > 9 ? b.size * 0.2 : 0), r: beat < 5 ? 34 : beat < 10 ? 34 - (beat - 4) * 7 : beat % 2 ? 4 : -4 }]);
      });
      track(tile.el, keys);
    }
    b.say('pop', 350, 700, 1050);
    b.say('scuttle', 1200, 1700, 2200, 2700, 3200);
    b.say('stomp', 2600, 3000, 3400);
  }],
  win: [8600, (p) => {
    p.sky('linear-gradient(#f3e7cb, #e6d3a8)');
    const [w, h] = [Math.min(p.width, p.room * 1.7), p.room];
    const mid = p.width / 2;
    const size = Math.min(w * 0.2, h * 0.26);
    // Tips and forks, as parts of the page: the trunk comes up from the foot of it.
    const tips = [[0.12, 0.6], [0.29, 0.34], [0.5, 0.22], [0.71, 0.34], [0.88, 0.6]] as const;
    const branches = [
      { d: [[0.5, 1.02], [0.52, 0.94], [0.49, 0.88], [0.5, 0.8]], at: 700, ms: 700 },
      { d: [[0.5, 0.8], [0.44, 0.74], [0.38, 0.72], [0.33, 0.66]], at: 1400, ms: 500 },
      { d: [[0.5, 0.8], [0.51, 0.72], [0.49, 0.64], [0.5, 0.56]], at: 1400, ms: 500 },
      { d: [[0.33, 0.66], [0.26, 0.7], [0.18, 0.7], [0.12, 0.6]], at: 1900, ms: 600, tip: 0 },
      { d: [[0.33, 0.66], [0.32, 0.56], [0.27, 0.48], [0.29, 0.34]], at: 2100, ms: 700, tip: 1 },
      { d: [[0.5, 0.56], [0.52, 0.46], [0.48, 0.36], [0.5, 0.22]], at: 1900, ms: 900, tip: 2 },
      { d: [[0.5, 0.56], [0.58, 0.6], [0.64, 0.6], [0.68, 0.54]], at: 1900, ms: 500 },
      { d: [[0.68, 0.54], [0.72, 0.48], [0.68, 0.42], [0.71, 0.34]], at: 2400, ms: 500, tip: 3 },
      { d: [[0.68, 0.54], [0.76, 0.66], [0.86, 0.7], [0.88, 0.6]], at: 2400, ms: 700, tip: 4 },
      // Some lines end; that is in the book too.
      { d: [[0.5, 0.88], [0.58, 0.86], [0.64, 0.84], [0.68, 0.8]], at: 1200, ms: 400 },
      { d: [[0.39, 0.72], [0.36, 0.78], [0.3, 0.8], [0.26, 0.8]], at: 1800, ms: 400 },
    ];
    const xy = ([x, y]: readonly number[]) => `${(x! * w).toFixed(1)} ${(y! * h).toFixed(1)}`;
    const ink = Math.max(4, size * 0.06);
    const tree = p.prop(`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${branches.map(({ d }) => `<path class="branch" pathLength="1" stroke-dasharray="1 2" d="M${xy(d[0]!)} C${xy(d[1]!)} ${xy(d[2]!)} ${xy(d[3]!)}" fill="none" stroke="#4a3420" stroke-width="${ink}" stroke-linecap="round"/>`).join('')}<path d="M${xy([0.655, 0.785])} l${ink * 4} ${ink * 2.4}" stroke="#4a3420" stroke-width="${ink * 0.8}" stroke-linecap="round" class="end"/></svg>`, mid, w, h);
    for (const [index, line] of [...tree.querySelectorAll('.branch')].entries()) animate(line, [{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], branches[index]!.at, branches[index]!.ms, SOFT);
    animate(tree.querySelector('.end')!, [{ opacity: 0 }, { opacity: 1 }], 1650, 80);
    for (const { at, ms, tip } of branches) {
      p.say('swish', at);
      if (tip === undefined) continue;
      const [x, y] = tips[tip]!;
      const own = size * (tip === 2 ? 1.1 : 1);
      const lands = at + ms - 60;
      const face = p.prop(RELATIVES[tip]!, mid + (x - 0.5) * w, own, own * 0.9, p.floor - h + y * h + own * 0.3);
      face.style.transformOrigin = '50% 70%';
      track(face, [[lands, { s: 0, r: tip % 2 ? 20 : -20 }, OUT], [lands + 280, { s: 1.12, r: 0 }], [lands + 420, { s: 1 }], [4700 + tip * 230, {}, OUT], [4830 + tip * 230, { y: -own * 0.16, r: tip % 2 ? 7 : -7 }], [5000 + tip * 230, { y: 0, r: 0 }], [6300, {}, SOFT], ...range(5, (beat): Key => [6500 + beat * 300, { r: beat % 2 ? 6 : -6 }, SOFT])]);
      p.say('pop', lands);
    }
    p.voice('meow2', 4750, 0.6);
    p.voice('meow3', 4980, 0.8);
    p.voice('kitten1', 5200);
    p.voice('meow1', 5430, 0.5, 0.7);
    p.voice('chitter', 5660);
  }],
  show: { shapes: ['leaf', 'paw', 'star'], colors: ['#4a3420', '#e89a4a', '#e6c078', '#7da85c'] },
};
export default day;
