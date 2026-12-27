/** World Emoji Day: the tiles become little faces that go through every mood and end on a wave; two cats talk in pictures only, quarrel in pictures, and make up with one. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const MOODS = [
  '<circle cx="14" cy="17" r="2.6"/><circle cx="26" cy="17" r="2.6"/><path d="M12 25 Q20 32 28 25" fill="none"/>',
  '<path d="M10 17 q4 -5 8 0 M22 17 q4 -5 8 0" fill="none"/><path d="M11 23 H29 C28 33 12 33 11 23 Z"/>',
  '<circle cx="14" cy="16" r="3.4"/><circle cx="26" cy="16" r="3.4"/><ellipse cx="20" cy="28" rx="4" ry="5"/>',
  '<path d="M10 13 L17 16 M30 13 L23 16 M13 30 Q20 23 27 30" fill="none"/><circle cx="14" cy="19" r="2.2"/><circle cx="26" cy="19" r="2.2"/>',
  '<path d="M10 18 q4 4 8 0 M22 18 q4 4 8 0 M14 29 Q20 24 26 29" fill="none"/><path d="M12 22 C9 28 15 28 12 22 Z" fill="%233ca0f0" stroke="%231c60a0" stroke-width="1"/>',
  '<path d="M9 17 H17 M23 17 H31 M14 27 H26" fill="none"/>',
  '<circle cx="14" cy="17" r="2.6"/><path d="M22 17 q4 -5 8 0 M12 25 Q20 32 28 25" fill="none"/>',
];
// One long picture of all the moods, side by side. Every tile looks at it through a window as wide as one.
const STRIP = `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MOODS.length * 40} 40" preserveAspectRatio="none">${MOODS.map((mood, one) => `<g transform="translate(${one * 40} 0)" fill="#4c2c04" stroke="#4c2c04" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="20" cy="20" r="18" fill="${one === 3 ? '#ff8c5c' : '#ffd43c'}" stroke="#a86c08" stroke-width="2"/>${mood.replaceAll('%23', '#')}</g>`).join('')}</svg>`)}')`;

const day: DayScene = {
  reload: [5500, (b) => {
    const { left, top, width, height } = b.box;
    const [turns, waves, leaves] = [150, 3700, 4350];
    const last = MOODS.length - 1;
    for (const tile of b.tiles) {
      const own = b.random();
      const at = turns + ((tile.x - left) / width + (tile.y - top) / height) * 300;
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at, duration: 200, fill: 'both' }));
      const face = cover(tile, `inset:-3%;background:${STRIP} 0 0 / ${MOODS.length * 100}% 100%`);
      track(face, [[at, { s: 0, o: 0 }], [at + 1, { o: 1 }, OUT], [at + 180, { s: 1.200 }, SOFT], [at + 300, { s: 1 }]]);
      // A mood is catching: it goes over the board like wind over a field, each time from another side.
      const sides = [tile.x - left, width - (tile.x - left), (tile.y - top) * (width / height), width - (tile.y - top) * (width / height), Math.hypot(tile.x - b.mid.x, tile.y - b.mid.y)];
      const order = [0, 1, 2, 3, 4, 5, last];
      const times = [0, ...range(5, (one) => 900 + one * 500 + Math.min(1, sides[one % 5]! / width) * 260 + own * 60), waves + ((tile.x - left) / width) * 250];
      const total = 5500;
      face.animate(order.flatMap((mood, one) => [{ backgroundPositionX: `${(mood / last) * 100}%`, offset: times[one]! / total, easing: 'steps(1, end)' }]).concat([{ backgroundPositionX: '100%', offset: 1, easing: 'linear' }]), { duration: total, fill: 'both' });
      const bumps = times.slice(1, 6).flatMap((when): Key[] => [[when, { s: 1 }, OUT], [when + 80, { s: 1.140 }, SOFT], [when + 200, { s: 1 }]]);
      const wave = waves + ((tile.x - left) / width) * 420;
      const goes = leaves + ((tile.x - left) / width) * 450 + own * 90;
      track(tile.el, [...bumps, [wave, { y: 0, r: 0 }, SOFT], [wave + 170, { y: -b.size * 0.900, r: 14 }, SOFT], [wave + 340, { y: 0, r: -14 }, SOFT], [wave + 500, { r: 0 }], [Math.max(goes, wave + 520), {}, IN], [Math.max(goes, wave + 520) + 420, { y: -b.view.height * 0.500 - height, r: own * 200 - 100 }]]);
    }
    b.say('pluck', ...range(5, (one) => 950 + one * 500));
    b.say('swish', waves + 100);
    b.say('pop', leaves, leaves + 200, leaves + 400);
    b.voice('trill1', leaves - 250);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(90deg, #ffd8e4 50%, #cce8fc 50%)');
    const cross = p.sky('#5c5470');
    p.prop('', mid, w, h * 0.100).style.background = 'linear-gradient(90deg, #f08cac 50%, #6cb4e4 50%)';
    const span = Math.min(w, h * 1.500);
    const tall = h * (phone ? 0.330 : 0.430);
    const one = mid - span * (phone ? 0.270 : 0.300);
    const two = mid + span * (phone ? 0.270 : 0.300);
    const pics = {
      hello: '<path d="M44 74 C28 66 24 50 26 40 C28 34 34 36 34 42 L36 48 V22 C36 15 44 15 44 22 V42 V18 C44 11 52 11 52 18 V42 V22 C52 15 60 15 60 22 V48 L66 40 C70 35 76 38 74 44 C70 58 68 70 56 76 Z" fill="#ffd43c" stroke="#7c4c04" stroke-width="3" stroke-linejoin="round"/><path d="M16 26 q-5 10 0 20 M84 26 q5 10 0 20" fill="none" stroke="#7c4c04" stroke-width="3.400" stroke-linecap="round"/>',
      sun: `<circle cx="50" cy="48" r="18" fill="#ffc43c" stroke="#b86c08" stroke-width="3"/><path d="${range(8, (ray) => { const angle = (ray * Math.PI) / 4; return `M${(50 + Math.cos(angle) * 25).toFixed(1)} ${(48 + Math.sin(angle) * 25).toFixed(1)} L${(50 + Math.cos(angle) * 36).toFixed(1)} ${(48 + Math.sin(angle) * 36).toFixed(1)}`; }).join(' ')}" stroke="#ffa42c" stroke-width="6" stroke-linecap="round"/>`,
      fish: '<path d="M68 48 L88 30 V66 Z" fill="#5cb0f0" stroke="#1c4c84" stroke-width="3" stroke-linejoin="round"/><path d="M12 48 C24 24 56 22 74 48 C56 74 24 72 12 48 Z" fill="#7cc8fc" stroke="#1c4c84" stroke-width="3"/><circle cx="30" cy="43" r="4" fill="#17120f"/><path d="M46 32 q-8 16 0 32" fill="none" stroke="#1c4c84" stroke-width="3"/>',
      where: '<path d="M30 52 C38 40 56 40 70 48 L82 38 V62 L70 54" fill="none"/><path d="M34 34 C34 14 68 14 66 34 C64 46 50 44 50 58" fill="none" stroke="#e0403c" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="74" r="6" fill="#e0403c"/>',
      bones: '<path d="M22 48 H72 M34 34 V62 M46 32 V64 M58 36 V60" stroke="#8c94a8" stroke-width="5" stroke-linecap="round"/><path d="M8 48 L24 34 V62 Z" fill="#c4ccd8" stroke="#5c6478" stroke-width="3" stroke-linejoin="round"/><path d="M72 48 L88 34 V62 Z" fill="#c4ccd8" stroke="#5c6478" stroke-width="3" stroke-linejoin="round"/><circle cx="17" cy="47" r="2.400" fill="#17120f"/>',
      storm: '<path d="M24 52 C8 50 10 30 26 32 C28 14 54 14 58 28 C74 20 90 38 76 50 Z" fill="#5c5c78" stroke="#24243c" stroke-width="3" stroke-linejoin="round"/><path d="M48 50 L36 68 H48 L42 86 L64 60 H52 L58 50 Z" fill="#ffd43c" stroke="#7c4c04" stroke-width="2.600" stroke-linejoin="round"/>',
      cactus: '<path d="M42 82 V24 C42 12 58 12 58 24 V82 Z M42 56 H30 V40 M58 48 H70 V32" fill="#5cb05c" stroke="#1c4c24" stroke-width="4" stroke-linejoin="round"/><path d="M42 56 H30 V40 M58 48 H70 V32" fill="none" stroke="#5cb05c" stroke-width="7" stroke-linecap="round"/><path d="M50 30 V74" stroke="#1c4c24" stroke-width="2.600" stroke-dasharray="3 7"/>',
      half: '<path d="M52 50 L64 44 L76 50 L90 34 V68 Z M12 50 C22 30 40 26 52 32 L46 42 L54 50 L46 60 L52 70 C38 74 22 70 12 50 Z" fill="#7cc8fc" stroke="#1c4c84" stroke-width="3" stroke-linejoin="round"/><circle cx="28" cy="45" r="4" fill="#17120f"/>',
      heart: '<path d="M50 84 C14 58 8 34 24 22 C36 14 48 22 50 32 C52 22 64 14 76 22 C92 34 86 58 50 84 Z" fill="#ff4c74" stroke="#7c1030" stroke-width="3.400"/><path d="M26 32 q4 -6 10 -5" fill="none" stroke="#ffc0d0" stroke-width="5" stroke-linecap="round"/>',
    };
    const bubble = (art: string, right: boolean) => svg('0 0 100 116', `<path d="${right ? 'M10 4 H90 C98 4 98 10 98 14 V82 C98 92 94 92 88 92 L82 112 L64 92 H12 C4 92 2 88 2 82 V14 C2 6 4 4 10 4 Z' : 'M10 4 H90 C98 4 98 10 98 14 V82 C98 92 94 92 88 92 H36 L18 112 L12 92 C4 92 2 88 2 82 V14 C2 6 4 4 10 4 Z'}" fill="#fff" stroke="#24283c" stroke-width="3" stroke-linejoin="round"/>${art}`);
    // Hello. Hello. Sun! Fish? Where is the fish? There was a fish. There is no fish. Thunder. Cactus.
    const lines: readonly (readonly [number, 0 | 1, keyof typeof pics, number])[] = [
      [500, 0, 'hello', 1500], [1100, 1, 'hello', 1950], [1650, 0, 'sun', 2700], [2300, 1, 'fish', 3500], [3000, 0, 'where', 3950], [3600, 1, 'where', 4450], [4050, 0, 'bones', 5350], [4600, 1, 'storm', 6200], [5150, 0, 'cactus', 6200], [7500, 0, 'half', 9900], [8200, 1, 'heart', 9900],
    ];
    const side = h * (phone ? 0.230 : 0.280);
    for (const [at, who, name, until] of lines) {
      const say = p.prop(bubble(pics[name], who === 1), who ? two - side * (phone ? 0.150 : 0.500) : one + side * (phone ? 0.150 : 0.500), side, side * 1.160, p.floor - h * 0.070 - tall * 0.980 - (phone && who ? h * 0.060 : 0));
      say.style.zIndex = '5';
      say.style.transformOrigin = who ? '85% 100%' : '15% 100%';
      track(say, [[at, { s: 0, o: 1 }, OUT], [at + 160, { s: 1.120 }, SOFT], [at + 280, { s: 1 }], [Math.min(9850, until), { s: 1 }, IN], [Math.min(9950, until + 130), { s: until > 9800 ? 1 : 0 }]]);
      p.say('pluck', at);
    }
    const [cross0, sulks, thaws, glad] = [4050, 5700, 7000, 8300];
    const brow = '<path d="M14 11 L22 15 M36 11 L28 15" stroke="#24140c" stroke-width="2.600" stroke-linecap="round"/>';
    for (const [who, x] of [one, two].entries()) {
      const paint = who ? 1 : 0;
      const way = who ? 1 : -1;
      const pose = (mood: 'calm' | 'happy', ears: 'up' | 'flat', from: number, to: number, extra: string, moves: readonly Key[]) => {
        const cat = p.prop(catSitSvg(paint, mood, ears).replace(/<\/svg>$/, `${extra}</svg>`), x, tall * 0.780, tall, p.floor - h * 0.040);
        cat.style.zIndex = '4';
        track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...moves, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]);
      };
      const nod = (from: number, count: number): Key[] => range(count, (step): Key => [from + step * 330, { r: step % 2 ? 4 : -4 }, SOFT]);
      pose('happy', 'up', 0, 3000 + who * 300, '', nod(200, 8));
      pose('calm', 'up', 3000 + who * 300, cross0 + who * 200, '', [[3500 + who * 300, { r: way * -4 }]]);
      // Backs to each other, as well as one can with a face like that.
      pose('calm', 'flat', cross0 + who * 200, thaws + 300 + who * 700, brow, [...range(6, (step): Key => [cross0 + 260 + who * 200 + step * 180, { r: step % 2 ? 5 : -5, y: step % 2 ? 0 : -h * 0.012 }]), [sulks, { r: 0, y: 0 }, SOFT], [sulks + 350, { r: way * 13, x: way * h * (phone ? 0.012 : 0.060) }], [thaws + who * 500, { r: way * 13 }, SOFT], [thaws + 250 + who * 600, { r: way * 2, x: 0 }]]);
      pose(who ? 'calm' : 'calm', 'up', thaws + 300 + who * 700, glad + who * 100, '', []);
      pose('happy', 'up', glad + who * 100, 99999, '', [[glad + 200 + who * 100, { x: 0, y: -h * 0.040 }, IN], [glad + 380 + who * 100, { y: 0 }, SOFT], [glad + 900, { x: -way * span * (phone ? 0.080 : 0.140), r: -way * 7 }, SOFT], [9900, { r: -way * 5 }]]);
    }
    track(cross, [[cross0, { o: 0 }, SOFT], [sulks, { o: 0.380 }], [thaws + 500, { o: 0.380 }, SOFT], [glad, { o: 0 }]]);
    p.voice('meow1', 500);
    p.voice('meow2', 1100, 0.850);
    p.voice('meow3', 4650, 0.850);
    p.voice('meow5', 5200);
    p.say('rumble', 4700);
    p.voice('kitten1', 7500, 0.900);
    p.voice('purr', glad + 200);
  }],
  show: { shapes: ['heart', 'dot', 'star'], colors: ['#ffd43c', '#ff4c74', '#7cc8fc', '#ff8c5c'] },
};
export default day;
