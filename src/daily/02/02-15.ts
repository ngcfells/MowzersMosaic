/** Hippo Day: the board goes down in a pool until only ears and nostrils look out; small birds clean the biggest teeth there are. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const [SKIN, DARK, PINK] = ['#8f7f92', '#3a2f3e', '#d99aa4'];
const EDGE = `stroke="${DARK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const EYES = `<path d="M50 62 C50 44 78 44 80 62 Z M120 62 C122 44 150 44 150 62 Z" fill="${SKIN}" ${EDGE}/><circle cx="65" cy="55" r="5" fill="#17120f"/><circle cx="135" cy="55" r="5" fill="#17120f"/><circle cx="66.5" cy="53.5" r="1.6" fill="#fff"/><circle cx="136.5" cy="53.5" r="1.6" fill="#fff"/>`;
const EAR = svg('0 0 40 40', `<path d="M8 38 C-2 20 8 2 20 2 C32 2 42 20 32 38 Z" fill="${SKIN}" ${EDGE}/><path d="M14 34 C8 22 14 11 20 11 C26 11 32 22 26 34 Z" fill="${PINK}"/>`);
const PEEP = svg('0 0 200 130', `${EYES}<path d="M66 122 C64 100 92 98 100 110 C108 98 136 100 134 122 Z" fill="${SKIN}" ${EDGE}/><ellipse cx="82" cy="110" rx="5" ry="6" fill="${DARK}"/><ellipse cx="118" cy="110" rx="5" ry="6" fill="${DARK}"/><g fill="none" stroke="#d9f0f2" stroke-width="3" stroke-linecap="round"><path d="M40 65 H88 M112 65 H160 M54 125 H146 M30 72 H52 M150 72 H172 M40 131 H68 M134 131 H162"/></g>`);
/** The bird, 60 x 44, looking right with a brush in its beak; and with its breast out, when it is done. */
const BIRD = (proud: boolean): string => svg('0 0 60 44', `<path d="M10 24 L0 ${proud ? 12 : 26} L6 32 Z" fill="#c98a2c" stroke="#5c3a10" stroke-width="1.8" stroke-linejoin="round"/><path d="M6 28 C8 14 24 10 34 12 C38 4 50 4 52 13 C54 26 40 38 26 38 C14 38 6 34 6 28 Z" fill="#ffcf4a" stroke="#5c3a10" stroke-width="1.8"/><path class="wing" d="M16 24 C22 14 34 18 36 26 C30 32 20 32 16 24 Z" fill="#e8a53a" stroke="#5c3a10" stroke-width="1.6"/>${proud ? '<path d="M41 12 q3 3 6 0" fill="none" stroke="#17120f" stroke-width="1.8" stroke-linecap="round"/>' : '<circle cx="44" cy="12" r="2" fill="#17120f"/>'}<path d="M51 12 L59 15 L51 18 Z" fill="#e0642c" stroke="#5c3a10" stroke-width="1.4" stroke-linejoin="round"/><path d="M24 38 v5 M31 37 v6" stroke="#5c3a10" stroke-width="2" stroke-linecap="round"/>${proud ? '' : '<path d="M56 4 L60 30" stroke="#3f9ec9" stroke-width="3" stroke-linecap="round"/><path d="M52 4 h9 v5 h-9 Z" fill="#fff" stroke="#3f9ec9" stroke-width="1.2"/>'}`);

const day: DayScene = {
  reload: [5300, (b) => {
    const { width, height } = b.box;
    const pool = b.prop(`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="#5f9a94"/><path d="M0 100 V60 C30 54 70 66 100 58 V100 Z" fill="#4a837f"/></svg>`, b.mid.x, b.mid.y, width, height, true);
    track(pool, [[300, { o: 0 }], [800, { o: 1 }], [4650, {}, SOFT], [5200, { o: 0 }]]);
    for (const tile of b.tiles) {
      // It sinks from its edges in: what is over the hippo's back goes last.
      const near = 1 - Math.min(1, Math.hypot(tile.dx / width, tile.dy / height) * 1.7);
      const at = 700 + near * 1500 + b.random() * 250;
      track(tile.el, [[at, {}, SOFT], [at + 200, { y: -b.size * 0.08, r: 4 }, SOFT], [at + 420, { y: b.size * 0.06, r: -4 }, IN], [at + 900, { y: b.size * 0.4, s: 0.7, o: 0.35 }], [at + 1200, { y: b.size * 0.7, s: 0.55, o: 0 }]]);
    }
    const wide = Math.min(width * 0.86, 330);
    const y = b.mid.y - height * 0.02;
    const rise = 2300;
    const clip = b.prop('', b.mid.x, y, wide, wide * 0.65);
    clip.style.overflow = 'hidden';
    clip.innerHTML = PEEP;
    track(clip, [[rise, { sy: 0, o: 0 }], [rise + 20, { o: 1 }, OUT], [rise + 600, { sy: 1 }], [rise + 1000, {}, SOFT], [rise + 1400, { y: 4 }, SOFT], [rise + 1800, { y: 0 }, IN], [rise + 2150, { sy: 0 }], [rise + 2160, { o: 0 }]]);
    clip.style.transformOrigin = '50% 60%';
    for (const side of [-1, 1]) {
      const size = wide * 0.2;
      const ear = b.prop(EAR, b.mid.x + side * wide * 0.26, y - wide * 0.16, size);
      ear.style.transformOrigin = '50% 100%';
      track(ear, [[rise + 100, { sy: 0, r: side * 24 }, OUT], [rise + 500, { sy: 1 }], ...range(6, (beat): Key => [rise + 800 + beat * 110, { r: side * (beat % 2 ? 48 : 18) }]), [rise + 1700, { r: side * 24 }, IN], [rise + 1950, { sy: 0 }]]);
    }
    range(7, (index) => {
      const bubble = b.prop('', b.mid.x + (index - 3) * wide * 0.07, y + wide * 0.2, 8 + (index % 3) * 5);
      bubble.style.cssText += ';border-radius:50%;border:2px solid #e2f6f6';
      const at = rise + 2200 + index * 70;
      track(bubble, [[at, { s: 0, o: 0 }], [at + 30, { o: 1 }, OUT], [at + 420, { s: 1.2, y: -20 }], [at + 460, { o: 0 }]]);
    });
    b.say('bubble', 700, 1500, rise + 2200, rise + 2450);
    b.say('splash', 1000, rise + 100);
    b.say('snare', rise + 850);
  }],
  win: [9000, (p) => {
    p.sky('linear-gradient(#bfe3ea, #e6f3dc)');
    const size = Math.min(p.room * 0.82, p.width * 0.92);
    const [mid, foot] = [p.width / 2, p.floor + size * 0.04];
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V30 C100 10 300 10 400 30 V100 Z" fill="#8fbf7a"/></svg>', mid, p.width, p.room * 0.3);
    const [open, shut] = [1100, 6300];
    const lift = -size * 0.13;
    const drop = size * 0.1;
    const layer = (body: string) => p.prop(svg('0 0 200 200', body), mid, size, size, foot);
    layer(`<path d="M20 200 C4 150 30 96 100 96 C170 96 196 150 180 200 Z" fill="#7d6e80" ${EDGE}/>`);
    const jaw = layer(`<path d="M34 140 C28 182 60 200 100 200 C140 200 172 182 166 140 Z" fill="${SKIN}" ${EDGE}/><path d="M46 140 C44 168 70 184 100 184 C130 184 156 168 154 140 Z" fill="#b5505c"/><path d="M72 166 C76 150 124 150 128 166 C126 180 74 180 72 166 Z" fill="#e8808a"/>`);
    const throat = layer('<path d="M35 108 H165 V148 H35 Z" fill="#8a2f3c"/>');
    throat.style.transformOrigin = '50% 64%';
    const tooth = (x: number, y: number, tall: number, up: boolean, color: string) => `<path d="M${x - 9} ${y} C${x - 10} ${up ? y - tall : y + tall} ${x + 10} ${up ? y - tall : y + tall} ${x + 9} ${y} Z" fill="${color}" ${EDGE}/>`;
    const low = (color: string) => tooth(56, 150, 34, true, color) + tooth(144, 150, 34, true, color) + tooth(84, 160, 20, true, color) + tooth(116, 160, 20, true, color);
    const high = (color: string) => tooth(62, 124, 26, false, color) + tooth(138, 124, 26, false, color) + tooth(100, 126, 18, false, color);
    const [lowDull, lowClean] = [layer(low('#c9b45c')), layer(low('#ffffff'))];
    const [highDull, highClean] = [layer(high('#c9b45c')), layer(high('#ffffff'))];
    const head = layer(`<path d="M44 30 C34 28 28 14 36 8 C46 2 56 12 56 24 Z M156 30 C166 28 172 14 164 8 C154 2 144 12 144 24 Z" fill="${SKIN}" ${EDGE}/><path d="M100 18 C140 18 152 40 152 62 C178 74 186 104 172 122 C150 132 50 132 28 122 C14 104 22 74 48 62 C48 40 60 18 100 18 Z" fill="${SKIN}" ${EDGE}/><circle cx="72" cy="46" r="8" fill="#fff" ${EDGE}/><circle cx="128" cy="46" r="8" fill="#fff" ${EDGE}/><circle cx="73" cy="47" r="3.6" fill="#17120f"/><circle cx="127" cy="47" r="3.6" fill="#17120f"/><ellipse cx="68" cy="84" rx="8" ry="6" fill="${DARK}"/><ellipse cx="132" cy="84" rx="8" ry="6" fill="${DARK}"/><path d="M40 104 h1 M50 112 h1 M160 104 h1 M150 112 h1" stroke="${DARK}" stroke-width="4" stroke-linecap="round"/>`);
    const gape = (to: number): Key[] => [[0, { y: 0 }], [open, {}, SOFT], [open + 700, { y: to * 1.1 }, SOFT], [open + 900, { y: to }], [shut, {}, SOFT], [shut + 450, { y: 0 }]];
    const scrub = { from: 2700, to: 5200 };
    track(jaw, gape(drop));
    track(head, gape(lift));
    track(throat, [[open, { sy: 0, y: 0 }, SOFT], [open + 700, { sy: 1.6 }], [shut, {}, SOFT], [shut + 450, { sy: 0 }]]);
    track(lowDull, [[0, { o: 0 }], [open, {}], [open + 10, { o: 1 }], ...gape(drop).slice(2), [shut + 460, { o: 0 }]]);
    track(highDull, [[0, { o: 0 }], [open, {}], [open + 10, { o: 1 }], ...gape(lift).slice(2), [shut + 460, { o: 0 }]]);
    // Its teeth, washed: seen only once the brushes have been over them.
    track(lowClean, [[scrub.from, { y: drop, o: 0 }], [scrub.to, { o: 1 }], [shut, {}, SOFT], [shut + 450, { y: 0 }], [shut + 460, { o: 0 }]]);
    track(highClean, [[scrub.from, { y: lift, o: 0 }], [scrub.to, { o: 1 }], [shut, {}, SOFT], [shut + 450, { y: 0 }], [shut + 460, { o: 0 }]]);
    const small = size * 0.17;
    const unit = size / 200;
    const work = [[-44, 146, 1], [44, 146, -1], [-22, 112, 1], [30, 116, -1]] as const;
    for (const [index, [dx, dy, side]] of work.entries()) {
      const at = 1900 + index * 160;
      const x = mid + dx * unit - side * small * 0.34;
      const y = foot - size + dy * unit + small * 0.3;
      const mirror = (html: string) => (side > 0 ? html : html.replace('<svg ', '<svg style="transform:scaleX(-1)" '));
      const [busy, done] = [p.prop(mirror(BIRD(false)), x, small, small * 0.73, y), p.prop(mirror(BIRD(true)), x, small, small * 0.73, y)];
      const come: Key[] = [[at, { x: -side * p.width * 0.8, y: -p.room * 0.4 }, OUT], [scrub.from, { x: 0, y: 0 }]];
      const leave = scrub.to + 150 + index * 130;
      track(busy, [...come, ...range(20, (beat): Key => [scrub.from + 60 + beat * 118, { y: beat % 2 ? -small * 0.2 : small * 0.1, r: beat % 2 ? 8 : -4 }]), [leave, { y: 0, r: 0 }], [leave + 1, { o: 0 }]]);
      // Out again, and up on its head to be looked at.
      const seat = { x: mid + (index - 1.5) * small * 1.05 - x, y: foot - size * 0.9 - y };
      track(done, [[leave, { o: 0 }], [leave + 1, { o: 1 }, OUT], [leave + 350, { x: seat.x * 0.5 - side * small, y: seat.y * 0.6 }, SOFT], [leave + 750, { x: seat.x, y: seat.y }], ...range(6, (beat): Key => [shut + 900 + beat * 160 + index * 40, { y: seat.y - (beat % 2 ? small * 0.22 : 0) }, SOFT])]);
      p.say('scuttle', scrub.from + index * 500);
    }
    range(12, (index) => {
      const foam = p.prop('', mid + (((index * 37) % 100) / 100 - 0.5) * size * 0.56, small * 0.4, small * 0.4, foot - size * (index % 2 ? 0.3 : 0.44));
      foam.style.cssText += ';border-radius:50%;background:#ffffffd0;border:1.5px solid #a9dce6';
      const at = scrub.from + 200 + index * 170;
      track(foam, [[at, { s: 0 }, OUT], [at + 400, { s: 1 }], [at + 900, { y: -small, s: 0.6, o: 0 }]]);
    });
    p.voice('cow', open, 0.6, 0.5);
    p.say('bubble', 3000, 3800, 4600);
    p.say('cheep', 1900, 5600, 5900, 6200);
    p.say('chomp', shut + 420);
    p.say('jingle', scrub.to);
  }],
  show: { shapes: ['bubble', 'star', 'drop'], colors: ['#ffffff', '#ffcf4a', '#8f7f92', '#a9dce6'] },
};
export default day;
