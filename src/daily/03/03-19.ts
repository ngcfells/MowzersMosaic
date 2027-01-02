/** Let's Laugh Day: laughing masks and crying masks flip over the squares, faster, and fall off their pegs; a stand-up cat tells one joke, and its laugh track is a row of real parrots. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catSitSvg } from '../../ui/pets';

const mask = (glad: boolean) => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 5 C14 9 26 9 36 5 C38 22 32 37 20 38 C8 37 2 22 4 5 Z" fill="${glad ? '#ffd45c' : '#7ab0e0'}" stroke="#3a3040" stroke-width="2" stroke-linejoin="round"/>${glad ? '<path d="M9 17 q4 -5 8 0 M23 17 q4 -5 8 0" fill="none" stroke="#3a3040" stroke-width="2.6" stroke-linecap="round"/><path d="M10 23 C16 26 24 26 30 23 C29 34 11 34 10 23 Z" fill="#a02c4a" stroke="#3a3040" stroke-width="1.8"/>' : '<path d="M9 15 q4 4 8 1 M23 16 q4 3 8 -1" fill="none" stroke="#3a3040" stroke-width="2.6" stroke-linecap="round"/><path d="M12 32 C14 22 26 22 28 32 C23 28 17 28 12 32 Z" fill="#2c4a7a" stroke="#3a3040" stroke-width="1.8"/><path d="M12 19 V25" stroke="#e6f6ff" stroke-width="3" stroke-linecap="round"/>'}</svg>`;

const PARROTS = [['#e0403c', '#f0b43a', '#3f78c8'], ['#3fa85c', '#e0403c', '#f0d43a'], ['#3f8fd8', '#f0c43a', '#2f5cae'], ['#f0c43a', '#3fa85c', '#e0803a'], ['#8a5cc8', '#3fc0a8', '#e05c9a']] as const;
/** Seen from the front on its perch; `beak` and `wing` move. 60 x 90. */
const parrot = ([body, wing, tail]: readonly [string, string, string]): string => svg('0 0 60 90', `<path d="M24 58 L20 90 L30 84 L40 90 L36 58 Z" fill="${tail}" stroke="#2c2434" stroke-width="2" stroke-linejoin="round"/><path d="M30 6 C46 6 50 20 48 34 C50 54 42 68 30 68 C18 68 10 54 12 34 C10 20 14 6 30 6 Z" fill="${body}" stroke="#2c2434" stroke-width="2"/><path d="M26 7 C22 -4 30 -6 32 -2 C38 -6 42 0 35 8" fill="${wing}" stroke="#2c2434" stroke-width="1.8" stroke-linejoin="round"/><path class="wing" d="M14 34 C6 44 8 58 16 62 C22 54 22 42 14 34 Z M46 34 C54 44 52 58 44 62 C38 54 38 42 46 34 Z" fill="${wing}" stroke="#2c2434" stroke-width="2" stroke-linejoin="round"/><ellipse cx="20" cy="21" rx="6.4" ry="7" fill="#fffaf0"/><ellipse cx="40" cy="21" rx="6.4" ry="7" fill="#fffaf0"/><circle cx="21" cy="21" r="2.8" fill="#17120f"/><circle cx="39" cy="21" r="2.8" fill="#17120f"/><path class="beak" d="M24 34 H36 C36 41 33 44 30 45 C27 44 24 41 24 34 Z" fill="#8a3a2c" stroke="#2c2434" stroke-width="1.8"/><path d="M22 28 C24 22 36 22 38 28 C39 34 34 40 30 41 C26 40 21 34 22 28 Z" fill="#4a4450" stroke="#2c2434" stroke-width="1.8" stroke-linejoin="round"/><path d="M23 68 v6 M27 68 v6 M33 68 v6 M37 68 v6" stroke="#8a7a6a" stroke-width="3" stroke-linecap="round"/>`);

const day: DayScene = {
  reload: [5400, (b) => {
    const { top, height } = b.box;
    const flips = 8;
    for (const tile of b.tiles) {
      const glad = cover(tile, 'inset:-2%', mask(true));
      const sad = cover(tile, 'inset:-2%', mask(false));
      const first = (tile.row + tile.col) % 2 === 0;
      const at = 500 + ((tile.row + tile.col) / (b.rows + b.cols)) * 500;
      // Each turn is shorter than the one before.
      const turns: Key[] = [];
      const laughs: Key[] = [[0, { o: 0 }]];
      const cries: Key[] = [[0, { o: 0 }]];
      let time = at;
      for (const flip of range(flips, (one) => one)) {
        const ms = 420 * 0.8 ** flip;
        const wait = 300 * 0.68 ** flip;
        turns.push([time, { ry: flip * 180 }, SOFT], [time + ms, { ry: (flip + 1) * 180 }]);
        const laughing = (flip % 2 === 0) === first;
        const half = time + ms / 2;
        laughs.push([half - 1, {}], [half, { o: laughing ? 1 : 0 }]);
        cries.push([half - 1, {}], [half, { o: laughing ? 0 : 1 }]);
        time += ms + wait;
      }
      track(glad, laughs);
      track(sad, cries);
      for (const square of tile.el.querySelectorAll('.is-in-block')) track(square, [[at + 209, { o: 1 }], [at + 210, { o: 0 }]]);
      // Off one peg, a swing on the other, and down.
      const side = b.random() < 0.5 ? -1 : 1;
      const falls = Math.max(time + 40, 3650 + ((tile.y - top) / height) * 350 + b.random() * 300);
      tile.el.style.transformOrigin = `${side < 0 ? 12 : 88}% 14%`;
      track(tile.el, [...turns, [falls, { r: 0 }, IN], [falls + 160, { r: side * 58 }, SOFT], [falls + 300, { r: side * 30 }, SOFT], [falls + 400, { r: side * 46, y: 0 }, IN], [falls + 950, { r: side * 190, y: b.view.height }]]);
    }
    b.say('swish', 600, 1250, 1800, 2250, 2600, 2880);
    b.voice('snicker', 1500);
    b.voice('meow3', 2300, 0.8);
    b.say('tok', 3800, 3950, 4100, 4250);
    b.say('whoosh', 4350);
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const brick = Math.max(16, h * 0.05);
    p.sky(`repeating-linear-gradient(#00000038 0 2px, transparent 2px ${brick}px), repeating-linear-gradient(90deg, #00000028 0 2px, transparent 2px ${brick * 2.2}px), linear-gradient(#6b2c34, #48202c)`);
    const mid = w / 2;
    const stage = p.floor - h * 0.3;
    p.prop('', mid, w, h * 0.3).style.background = 'linear-gradient(#8a5a36 0 12%, #2a1a24 12%)';
    // Curtains at the sides, a light from above.
    for (const side of [-1, 1]) p.prop('<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H60 C56 70 48 130 40 200 H0 Z" fill="#a8203c"/><path d="M14 0 C14 80 12 140 10 200 M30 0 C30 80 26 140 22 200 M46 0 C44 80 38 140 32 200" fill="none" stroke="#7a1028" stroke-width="4"/></svg>', side < 0 ? w * 0.07 : w * 0.93, w * 0.16, h * 0.7, stage).style.cssText += side < 0 ? '' : ';scale:-1 1';
    const beam = p.prop('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M42 0 H58 L96 94 C80 101 20 101 4 94 Z" fill="#fff6c8" opacity="0.26"/></svg>', mid, Math.min(w * 0.7, h * 0.7), h * 0.7, stage + h * 0.03);
    track(beam, [[500, { o: 0 }], [560, { o: 1 }], [640, { o: 0.3 }], [740, { o: 1 }]]);
    const tall = Math.min(h * 0.32, w * 0.34);
    const phone = w < h * 1.2;
    const comicX = mid - tall * (phone ? 0.5 : 0.2);
    const comic = p.prop(catSitSvg(MOWZER, 'calm').replace(/<\/svg>$/, '<path d="M17 32 L25 37 L33 32 L33 42 L25 37 L17 42 Z" fill="#e0405c" stroke="#5c1024" stroke-width="1.6" stroke-linejoin="round"/></svg>'), comicX, tall * 0.78, tall, stage + h * 0.02);
    // It waits, and waits.
    const [asks, answer, laugh] = [1300, 3000, 5700];
    track(comic, [[600, { x: -w * 0.6 }], ...range(4, (step): Key => [750 + step * 120, { x: -w * 0.6 * (1 - (step + 1) / 4), y: step % 2 ? 0 : -h * 0.02 }]), ...range(6, (beat): Key => [asks + beat * 250, { r: beat % 2 ? 4 : -4 }, SOFT]), [2850, { r: 0 }, OUT], [answer, { sy: 1.08 }, SOFT], [answer + 250, { sy: 1 }], [4300, { x: 0 }, SOFT], [4600, { r: -5 }, SOFT], [5000, { r: 5 }, SOFT], [5400, { r: 0, sy: 0.93 }, SOFT], [laugh + 300, {}, OUT], [laugh + 500, { sy: 1.06 }], [laugh + 700, { sy: 1 }], [7900, { r: 0 }, SOFT], [8250, { r: 24, y: 0 }, SOFT], [8700, {}, SOFT], [9000, { r: 0 }]]);
    p.prop(svg('0 0 40 100', '<path d="M20 22 V94 M6 97 C6 90 34 90 34 97 Z" fill="#8a94a0" stroke="#2c2434" stroke-width="3.4" stroke-linecap="round"/><path d="M20 24 L12 14" stroke="#2c2434" stroke-width="3"/><circle cx="9" cy="10" r="7" fill="#b4c0cc" stroke="#2c2434" stroke-width="2"/><path d="M4 8 H14 M5 13 H13 M9 4 V16" stroke="#5c6470" stroke-width="1.2"/>'), comicX + tall * 0.52, tall * 0.34, tall * 0.85, stage + h * 0.035);
    // The joke: what do you call a fish with a hat, a stick and a bicycle?
    const bubble = Math.min(h * 0.3, w * 0.42);
    const says = (art: string, from: number, until: number) => {
      const one = p.prop(svg('0 0 100 80', `<path d="M12 4 H88 Q97 4 97 13 V55 Q97 64 88 64 H36 L16 78 L20 64 H12 Q3 64 3 55 V13 Q3 4 12 4 Z" fill="#ffffff" stroke="#2c2434" stroke-width="2.4" stroke-linejoin="round"/>${art}`), comicX + tall * 0.42 + bubble * 0.42, bubble, bubble * 0.8, stage - tall * 0.92);
      one.style.transformOrigin = '16% 98%';
      track(one, [[from, { s: 0 }, OUT], [from + 180, { s: 1.08 }], [from + 270, { s: 1 }], [until, {}, IN], [until + 160, { s: 0 }]]);
    };
    const FISH = '<path d="M66 24 C58 12 36 12 28 24 L16 15 V34 L28 25 C36 37 58 37 66 24 Z" fill="#5cb8e0" stroke="#1f4a6b" stroke-width="2" stroke-linejoin="round"/><circle cx="56" cy="22" r="2.2" fill="#17120f"/><path d="M42 14 H62 M46 13 V4 H58 V13" stroke="#2c2434" stroke-width="2.6" fill="#2c2434"/>';
    says(`${FISH}<g fill="none" stroke="#c23a4a" stroke-width="2.6"><circle cx="30" cy="50" r="9"/><circle cx="58" cy="50" r="9"/><path d="M30 50 L40 36 H52 L58 50 L46 50 L40 36"/></g><text x="82" y="46" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="34" fill="#c23a4a">?</text>`, asks, answer - 200);
    says(`${FISH}<g><path d="M22 54 H70" stroke="#8a5a36" stroke-width="5" stroke-linecap="round"/><path d="M30 60 q4 -4 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#5cb8e0" stroke-width="2.4"/></g><text x="83" y="46" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="36" fill="#c23a4a">!</text>`, answer, answer + 1300);
    // One plant rolls by in the quiet.
    const weed = p.prop(svg('0 0 40 40', '<g fill="none" stroke="#c9a05c" stroke-width="2"><circle cx="20" cy="20" r="17"/><path d="M5 12 C16 20 26 8 36 16 M4 26 C16 34 22 14 34 30 M12 5 C16 18 30 22 26 36 M26 4 C16 14 12 26 14 36"/></g>'), 0, h * 0.09, h * 0.09, stage + h * 0.05);
    weed.style.transformOrigin = '50% 50%';
    track(weed, [[4450, { x: w * 0.02, o: 0 }], [4460, { o: 1 }], ...range(7, (step): Key => [4460 + (step + 1) * 170, { x: w * (0.02 + (step + 1) * 0.14), y: step % 2 ? 0 : -h * 0.04, r: (step + 1) * 110 }, step % 2 ? OUT : IN])]);
    // The laugh track, on its perch in front.
    const count = phone ? 5 : Math.min(11, Math.round(w / (h * 0.2)));
    const wide = Math.min((w * 0.96) / count, h * 0.2);
    const perch = p.floor - h * 0.05;
    p.prop('', mid, wide * count + wide * 0.3, h * 0.02, perch).style.cssText += ';background:#b5803c;border-radius:6px;box-shadow:0 0 0 2px #3a2414';
    for (const index of range(count, (one) => one)) {
      const bird = p.prop(parrot(PARROTS[index % PARROTS.length]!), mid + (index - (count - 1) / 2) * wide, wide * 0.86, wide * 1.29, perch + wide * 0.24);
      bird.style.transformOrigin = '50% 78%';
      // One gets it first; then its neighbors; then there is no holding them.
      const from = laugh + Math.abs(index - 1) * 110 + (index === 1 ? -550 : 0);
      const beat = 130 + (index % 3) * 14;
      const shakes = Math.floor((8000 - from) / beat);
      track(bird, [[1700, { r: 0 }, SOFT], [2000, { r: index % 2 ? 9 : -9 }, SOFT], [2500, { r: 0 }], ...range(shakes, (one): Key => [from + one * beat, { y: one % 2 ? 0 : -wide * 0.12, r: one % 4 < 2 ? 8 : -8 }, SOFT]), [8100 + (index % 3) * 60, { y: 0, r: 0 }], [8700, {}, SOFT], ...range(5, (one): Key => [8850 + one * 170, { y: one % 2 ? 0 : -wide * 0.1 }, SOFT])]);
      const beak = bird.querySelector<SVGElement>('.beak')!;
      beak.style.transformOrigin = '30px 34px';
      track(beak, [[from, { y: 0 }], ...range(shakes, (one): Key => [from + one * beat, { y: one % 2 ? 0 : 6 }]), [8100, { y: 0 }]]);
    }
    const ha = (x: number, y: number, at: number, turn: number) => {
      const one = p.prop('<svg viewBox="0 0 60 30" aria-hidden="true"><text x="30" y="24" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="28" fill="#ffd45c" stroke="#5c1024" stroke-width="5" paint-order="stroke">HA!</text></svg>', w * x, h * 0.16, h * 0.08, p.floor - h * y);
      track(one, [[at, { s: 0.2, o: 0, r: turn }, OUT], [at + 160, { s: 1, o: 1 }, SOFT], [at + 900, { y: -h * 0.08 }], [at + 1100, { o: 0 }]]);
    };
    for (const [index, [x, y]] of ([[0.12, 0.3], [0.74, 0.34], [0.62, 0.29], [0.86, 0.42], [0.13, 0.48], [0.6, 0.5]] as const).entries()) ha(x, y, laugh - 450 + index * 330, index % 2 ? 9 : -9);
    p.say('shutter', 500);
    p.voice('meow1', asks);
    p.voice('meow2', asks + 600);
    p.voice('meow4', answer);
    p.say('gust', 4500);
    p.say('cheep', 4900);
    p.voice('snicker', laugh - 550, 1.3);
    p.voice('snicker', laugh + 200, 1.15, 0.6);
    p.voice('snicker', laugh + 700, 1.4, 0.6);
    p.voice('snicker', laugh + 1200, 1, 0.6);
    p.say('gobble', laugh + 500, laugh + 1500);
    p.say('cheep', 8800);
  }],
  show: { shapes: ['star', 'dot', 'paper'], colors: ['#ffd45c', '#e0403c', '#3fa85c', '#3f8fd8'] },
};
export default day;
