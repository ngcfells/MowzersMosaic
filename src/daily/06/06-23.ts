/** Pink Flamingo Day: tiles stand on one leg, change legs, change again, and topple; a gray chick eats and eats, blushes from the toes up, and joins the ballet. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

interface Plumes { body: string; wing: string; line: string; leg: string }
const PINK: Plumes = { body: '#ff9cb8', wing: '#ff7098', line: '#8c2448', leg: '#ff5c84' };
const GRAY: Plumes = { body: '#c8c4c4', wing: '#a8a4a8', line: '#4c464c', leg: '#8c8890' };

/** A flamingo that looks right, 100 x 150. The leg that is up, and how it holds its head, are its steps. */
const flamingo = ({ body, wing, line, leg }: Plumes, pose: 'stand' | 'eat' | 'left' | 'right') => {
  const legs = pose === 'left' ? 'M46 88 V146 h8 M56 86 L80 98 L62 114' : pose === 'right' ? 'M54 88 V146 h8 M44 86 L18 74 L-6 62' : 'M46 88 V146 h8 M54 88 L66 106 L48 118';
  const neck = pose === 'eat' ? 'M62 66 C84 60 96 82 92 108 C90 122 88 126 88 130' : 'M62 66 C84 62 82 44 70 36 C58 28 60 10 76 12';
  const head = pose === 'eat' ? `<circle cx="88" cy="128" r="8" fill="${body}" stroke="${line}" stroke-width="2.400"/><path d="M82 132 C80 142 88 148 96 146 C94 140 94 136 94 131 Z" fill="#fff4e8" stroke="${line}" stroke-width="2" stroke-linejoin="round"/><path d="M86 143 C90 147 94 147 96 146 L94 140 Z" fill="${line}"/><circle cx="90" cy="125" r="1.900" fill="#17120f"/>` : `<circle cx="77" cy="14" r="8.500" fill="${body}" stroke="${line}" stroke-width="2.400"/><path d="M83 9 C94 10 98 18 94 28 C90 24 86 22 81 21 Z" fill="#fff4e8" stroke="${line}" stroke-width="2" stroke-linejoin="round"/><path d="M96 19 C97 23 96 26 94 28 L89 23 Z" fill="${line}"/><circle cx="78" cy="12" r="1.900" fill="#17120f"/>`;
  const wings = pose === 'left' || pose === 'right' ? `<path d="M44 60 C30 44 12 40 -2 44 C6 50 4 56 10 60 C8 66 20 74 40 74 Z" fill="${wing}" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/>` : `<path d="M56 62 C40 56 22 62 12 76 C26 74 28 82 40 82 C52 82 58 74 56 62 Z" fill="${wing}" stroke="${line}" stroke-width="2.400" stroke-linejoin="round"/>`;
  return svg('0 0 100 150', `<path d="${legs}" fill="none" stroke="${line}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="${legs}" fill="none" stroke="${leg}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="${neck}" fill="none" stroke="${line}" stroke-width="13" stroke-linecap="round"/><path d="M10 78 C18 54 52 48 68 62 C74 78 62 92 44 92 C28 92 18 86 10 78 Z" fill="${body}" stroke="${line}" stroke-width="2.600" stroke-linejoin="round"/><path d="${neck}" fill="none" stroke="${body}" stroke-width="8.500" stroke-linecap="round"/>${wings}${head}`).replace('<svg ', '<svg overflow="visible" ');
};

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, width } = b.box;
    const [stands, swaps, topples] = [500, 1500, 3500];
    for (const tile of b.tiles) {
      const late = ((tile.x - left) / width) * 260 + ((tile.row * 7) % 5) * 26;
      // Pink, with a leg to stand on and one tucked under.
      const legs = cover(tile, 'inset:0;border-radius:44% 44% 30% 30%;background:linear-gradient(#ffb0c8, #ff7ca4)', `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;left:0;top:92%;width:100%;height:100%;overflow:visible"><path d="M31 -34 C40 -40 38 -50 30 -52 C22 -54 22 -64 31 -64 C37 -64 40 -60 38 -54" fill="none" stroke="#ff7ca4" stroke-width="7" stroke-linecap="round"/><path d="M36 -62 L44 -54 L38 -53 Z" fill="#4c1c2c"/><g class="a"><path d="M13 0 V26 h6" fill="none" stroke="#c8386c" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 0 L34 8 L24 13" fill="none" stroke="#c8386c" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></g><g class="b"><path d="M27 0 V26 h6" fill="none" stroke="#c8386c" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 0 L6 8 L16 13" fill="none" stroke="#c8386c" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`);
      track(legs, [[stands + late - 250, { o: 0 }], [stands + late, { o: 1 }]]);
      const up = -b.size * 0.180;
      const beat = 480;
      const keys: Key[] = [[stands + late - 200, { y: 0, s: 1, r: 0 }, OUT], [stands + late + 200, { y: up * 1.500, s: 0.560 }, SOFT], [stands + late + 380, { y: up, r: -7 }, SOFT]];
      for (const step of range(4, (one) => one)) {
        const at = swaps + late + step * beat;
        keys.push([at, { r: step % 2 ? 7 : -7, y: up }, OUT], [at + beat * 0.300, { r: 0, y: up * 2.200 }, IN], [at + beat * 0.600, { r: step % 2 ? -7 : 7, y: up }, SOFT]);
      }
      for (const [name, first] of [['.a', true], ['.b', false]] as const) legs.querySelector(name)!.animate(range(6, (step) => ({ opacity: (step % 2 === 0) === first ? 1 : 0, offset: step / 6, easing: 'steps(1, end)' })).concat([{ opacity: first ? 1 : 0, offset: 1, easing: 'linear' }]), { delay: swaps + late + beat * 0.300 - beat, duration: beat * 6, fill: 'both' });
      // Somebody at the end wobbles. The rest is only a question of standing close.
      const falls = topples + (tile.col / Math.max(1, b.cols)) * 900 + (tile.row % 3) * 60;
      const last = swaps + late + 3 * beat + beat * 0.600;
      const from = Math.max(falls, last + 30);
      keys.push([from, {}, IN], [from + 260, { r: 84, x: b.size * 0.260, y: b.size * 0.200 }, OUT], [from + 340, { r: 78 }, IN], [from + 720, { y: b.view.height - tile.y + b.size, r: 120 }]);
      track(tile.el, keys);
    }
    b.say('hop', swaps + 200, swaps + 680, swaps + 1160, swaps + 1640);
    b.say('honk', 700, 3300);
    b.say('squeak', topples - 200);
    b.say('thud', topples + 500, topples + 900);
    b.say('splash', topples + 1100);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#ffe0b8, #ffc4cc 55%, #a8dce0 56%)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.900);
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 V30 C40 10 80 34 130 24 C190 10 240 34 300 22 C340 14 380 28 400 20 V60 Z" fill="#7cb494"/></svg>', mid, w, h * 0.120, p.floor - h * 0.420);
    p.prop('', mid, w, h * 0.430).style.background = 'linear-gradient(#a8dce0, #5cb0c4)';
    p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff4c0"/></svg>', phone ? w * 0.800 : mid + span * 0.360, h * 0.170, h * 0.170, p.floor - h * 0.640);
    for (const one of range(phone ? 6 : 14, (each) => each)) {
      const ripple = p.prop('<svg viewBox="0 0 60 8" aria-hidden="true"><path d="M2 4 q14 -5 28 0 q14 5 28 0" fill="none" stroke="#e4f8f8" stroke-width="2.600" stroke-linecap="round"/></svg>', ((one * 0.755 + 0.080) % 1) * w, h * 0.120, h * 0.016, p.floor - h * (0.020 + ((one * 3) % 7) * 0.055));
      track(ripple, range(6, (each): Key => [each * 1900, { x: (each + one) % 2 ? h * 0.030 : -h * 0.030, o: 0.800 }, SOFT]));
    }
    const [eats, bite, grown, joins, ballet] = [700, 700, 4900, 5300, 5700];
    const small = h * 0.260;
    const tall = h * (phone ? 0.350 : 0.520);
    const foot = p.floor - h * 0.090;
    const spot = mid;
    const size = small / tall;
    // Gray, and pink, one drawn over the other; and the blush is a tide that comes in from below.
    const holder = p.prop('', spot, tall * 0.667, tall, foot);
    holder.style.zIndex = '4';
    const put = (art: string) => { const one = document.createElement('div'); one.style.cssText = 'position:absolute;inset:0'; one.innerHTML = art; one.querySelector('svg')!.setAttribute('style', 'display:block;width:100%;height:100%'); holder.append(one); return one; };
    const bites = 6;
    const blush = (part: number) => `inset(${((1 - part) * 108 - 4).toFixed(1)}% -30% -10% -30%)`;
    for (const pose of ['stand', 'eat'] as const) for (const plumes of [GRAY, PINK]) {
      const layer = put(flamingo(plumes, pose));
      if (plumes === PINK) layer.animate(range(bites + 2, (one) => ({ clipPath: blush(Math.max(0, one - 1) / bites) })), { delay: eats, duration: bite * (bites + 1), fill: 'both' });
      // Down to eat, up to swallow.
      track(layer, [[0, { o: pose === 'stand' ? 1 : 0 }], ...range(bites, (one): Key[] => { const at = eats + one * bite; const [a, z] = pose === 'stand' ? [0, 1] : [1, 0]; return [[at, { o: z }], [at + 1, { o: a }], [at + 380, { o: a }], [at + 381, { o: z }]]; }).flat(), [ballet - 1, {}], [ballet, { o: 0 }]]);
    }
    track(holder, [[0, { s: size }], ...range(bites, (one): Key[] => [[eats + one * bite + 380, { s: size + ((1 - size) * one) / bites }, OUT], [eats + one * bite + 560, { s: size + ((1 - size) * (one + 1)) / bites + 0.040 }, SOFT], [eats + one * bite + 660, { s: size + ((1 - size) * (one + 1)) / bites }]]).flat()]);
    // Shrimp: there are a great many of them, and then there are not.
    for (const one of range(bites * 3, (each) => each)) {
      const at = eats + Math.floor(one / 3) * bite;
      const shrimp = p.prop(svg('0 0 30 24', '<path d="M4 16 C4 4 22 2 25 12 C26 18 20 20 18 16 M4 16 L0 20 L6 21 Z M22 6 L29 2 M23 8 L30 7" fill="none" stroke="#a82c14" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16 C4 4 22 2 25 12 C26 18 20 20 18 16" fill="none" stroke="#ff8c5c" stroke-width="2.600" stroke-linecap="round"/>'), spot + h * (0.120 + (one % 3) * 0.050), h * 0.050, h * 0.040, p.floor - h * (0.040 + (one % 2) * 0.030));
      track(shrimp, [[at - 500, { x: h * 0.400, o: 0 }, SOFT], [at - 100, { x: 0, o: 1 }, IN], [at + 180, { x: -h * (0.030 + (one % 3) * 0.050), y: -h * 0.020, s: 0.300 }], [at + 190, { o: 0 }]]);
      if (one % 3 === 0) p.say('tok', at + 170);
    }
    // The others have been waiting in the wings, so to speak.
    const each = phone ? 1 : 3;
    const steps = 6;
    const beat = 520;
    const dancer = (x: number, delay: number, center: boolean) => {
      for (const pose of ['stand', 'left', 'right'] as const) {
        const one = p.prop(flamingo(PINK, pose), x, tall * 0.667, tall, foot);
        one.style.zIndex = center ? '4' : '3';
        const shown = (step: number) => (step === steps ? pose === 'stand' : pose === (step % 2 ? 'left' : 'right'));
        const side = x < spot ? -1 : 1;
        const keys: Key[] = center ? [[0, { o: 0 }], [ballet, { o: 0 }]] : [[grown - 700 + delay, { o: pose === 'stand' ? 1 : 0, x: side * (w * 0.500 + tall) }, OUT], [ballet - 100, { x: 0 }], [ballet - 1, { o: pose === 'stand' ? 1 : 0 }]];
        for (const step of range(steps + 1, (each2) => each2)) {
          const at = ballet + step * beat;
          keys.push([at, { o: shown(step) ? 1 : 0, y: 0, sy: 1 }, OUT], [at + beat * 0.300, { y: step === steps ? 0 : -h * 0.045 }, IN], [at + beat * 0.700, { y: 0, sy: 0.960 }, SOFT], [at + beat - 1, { sy: 1, o: shown(step) ? 1 : 0 }]);
        }
        // And a bow, all of them together, and the new one a moment late.
        const bow = ballet + (steps + 1) * beat + 40 + (center ? 160 : 0);
        keys.push([bow + 1, {}, SOFT], [Math.min(9950, bow + 300), { r: 9 }]);
        track(one, keys);
      }
    };
    for (const one of range(each, (index) => index + 1)) for (const side of [-1, 1]) dancer(spot + side * one * (phone ? span * 0.310 : span * 0.150), one * 120, false);
    dancer(spot, 0, true);
    p.say('honk', 300, joins - 300);
    p.say('fiddle', ballet, ballet + beat * 2, ballet + beat * 4, ballet + beat * 6);
    p.say('pluck', ...range(4, (one) => ballet + beat + one * beat * 2));
    p.say('splash', ballet + 350, ballet + 350 + beat * 4);
  }],
  show: { shapes: ['petal', 'heart', 'drop'], colors: ['#ff9cb8', '#ff5c84', '#ffe0b8', '#5cb0c4'] },
};
export default day;
