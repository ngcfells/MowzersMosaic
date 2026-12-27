/** No Dirty Dishes Day: a tower of plates grows on the board, leans, and is caught again and again, but the last; a cat washes, one dries, one puts away, and the plates go round in a circle through the air. */
import { IN, OUT, SOFT, range, reach, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const RIMS = ['#4a8ac8', '#d8586c', '#5ca878', '#e0a030', '#8a7ac8'];
/** A plate from the side, 100 x 20. */
const side = (rim: string) => svg('0 0 100 20', `<path d="M2 3 H98 C94 12 78 16 68 17 H32 C22 16 6 12 2 3 Z" fill="#fffdf4" stroke="#4c4a5c" stroke-width="2.400" stroke-linejoin="round"/><path d="M5 5 H95" stroke="${rim}" stroke-width="3.400" stroke-linecap="round"/><path d="M34 17 H66" stroke="#4c4a5c" stroke-width="3"/>`);
/** And from above, 60 x 60; what was for dinner is a group of its own. */
const face = (rim: string) => svg('0 0 60 60', `<circle cx="30" cy="30" r="28" fill="#fffdf4" stroke="#4c4a5c" stroke-width="2.200"/><circle cx="30" cy="30" r="23.500" fill="none" stroke="${rim}" stroke-width="3.400"/><circle cx="30" cy="30" r="16" fill="#f4f0e4" stroke="#d8d0bc" stroke-width="1.400"/><g class="mess"><path d="M20 26 C24 18 38 20 40 28 C46 36 34 42 27 38 C18 38 16 32 20 26 Z" fill="#b05c30"/><circle cx="43" cy="21" r="2.600" fill="#b05c30"/><circle cx="17" cy="40" r="2" fill="#5ca048"/><circle cx="37" cy="45" r="2.300" fill="#5ca048"/></g><path class="shine" d="M46 8 L48 14 L54 16 L48 18 L46 24 L44 18 L38 16 L44 14 Z" fill="#fff" stroke="#8ab8dc" stroke-width="1"/>`);

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, width, height } = b.box;
    const count = Math.max(6, Math.min(16, b.rows + 2));
    const wide = Math.min(width * 0.66, height * 0.5);
    const thick = Math.min(height / (count + 2), wide * 0.125);
    const floor = Math.min(bottom, b.view.height - thick);
    const [start, each] = [350, 1500 / count];
    const lands = (level: number) => start + level * each + 330;
    const steady = lands(count - 1) + 150;
    // Which way it goes, and how far; each time a paw has it in time, and the last time none does.
    const leans = [[steady + 380, 1], [steady + 900, -1.300], [steady + 1420, 1.500], [steady + 2000, -2.500]] as const;
    const bend = (level: number) => (level / count) ** 1.700;
    const falls = leans[3][0];
    for (const level of range(count, (one) => one)) {
      const y = floor - (level + 0.5) * thick;
      const own = wide * (0.840 + ((level * 5) % 4) * 0.055);
      const plate = b.prop(side(RIMS[level % 5]!), b.mid.x, y, own, own * 0.2);
      plate.style.zIndex = '5';
      const far = width * 0.2 * bend(level);
      const [go, spin] = [falls + (count - level) * 14, 90 + level * 30];
      track(plate, [[lands(level) - 330, { y: -y - 60, o: 1 }, IN], [lands(level), { y: 0 }, OUT], [lands(level) + 60, { y: -4 }, IN], [lands(level) + 110, { y: 0 }], [steady, { x: 0, r: 0 }, SOFT], ...leans.slice(0, 3).map(([at, way]): Key => [at, { x: way * far, r: way * 7 * bend(level) }, SOFT]), [go, { x: leans[3][1] * far, r: -15 * bend(level) }, IN], [go + 560, { x: leans[3][1] * far - width * (0.080 + level * 0.030), y: b.view.height - y + 60, r: -spin }]]);
    }
    // The tiles are what is served up: each row goes under a plate of its own.
    for (const tile of b.tiles) {
      const level = Math.min(count - 1, Math.floor(((bottom - tile.y) / height) * count));
      const at = Math.max(100, lands(level) - 260 - b.random() * 120);
      const y = floor - (level + 0.4) * thick - tile.y;
      track(tile.el, [[at, { x: 0, y: 0 }, IN], [at + 330, { x: -tile.dx * 0.860, y, sy: 0.160, sx: 0.8 }], [at + 400, { o: 0 }]]);
    }
    const coat = [catCoat(0), catCoat(3)];
    const arm = Math.min(58, width * 0.16);
    for (const [index, [at, way]] of leans.slice(0, 3).entries()) {
      const right = way > 0;
      const long = b.view.width * 0.5;
      const y = Math.max(top + arm, floor - thick * count * 0.780);
      const reaches = b.mid.x + (right ? 1 : -1) * (wide * 0.460 + Math.abs(way) * width * 0.130);
      const { fur, line } = coat[index % 2]!;
      const box = b.prop(`<div style="position:absolute;left:50%;top:50%;width:${arm}px;height:${long}px;margin:${-long / 2}px 0 0 ${-arm / 2}px;transform:rotate(${right ? -90 : 90}deg)">${reach(fur, line, Math.round((long / arm) * 40))}</div>`, reaches + (right ? 1 : -1) * long / 2, y, long, arm);
      box.style.zIndex = '7';
      const off = (right ? 1 : -1) * long * 1.100;
      track(box, [[at - 300, { x: off }, OUT], [at - 20, { x: 0 }, SOFT], [at + 230, { x: (right ? -1 : 1) * width * 0.080 }, IN], [at + 520, { x: off }]]);
      b.say('swish', at - 280);
      b.say('tok', at);
    }
    b.say('tok', ...range(Math.min(6, count), (one) => lands(Math.floor((one * count) / 6))));
    b.say('clank', falls + 420, falls + 560, falls + 700);
    b.say('rattle', falls + 480);
    b.voice('meow3', falls + 100, 1.300);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#cfeae4, #f0f6e8)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const tileWide = h * 0.085;
    p.prop('', mid, w, h * 0.360, p.floor - h * 0.26).style.background = `repeating-linear-gradient(90deg, #ffffffb0 0 2px, transparent 2px ${tileWide}px), repeating-linear-gradient(0deg, #ffffffb0 0 2px, transparent 2px ${tileWide}px), #a8d4d8`;
    const top = p.floor - h * 0.26;
    const span = Math.min(w * 0.98, h * 1.500);
    const lane = span / 3;
    const size = Math.min(h * 0.38, lane * 1.050);
    const X = [mid - lane, mid, mid + lane];
    // They stand behind the counter.
    const washer = p.prop(catSitSvg(0, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(catCoat(0), '<path d="M20 48 h12 v7 h-12 Z" fill="#ffd45c" stroke="#7a5414" stroke-width="1.400"/><path d="M20 48 h12 v2.500 h-12 Z" fill="#5ca878"/>', [[-1, [19, 51]], [1, [32, 51]]])}</svg>`), X[0]!, size * 0.78, size, top + size * 0.180);
    const drier = p.prop(catSitSvg(3, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(catCoat(3), '<path d="M14 42 C22 45 30 40 37 43 L35 60 C28 57 22 62 15 59 Z" fill="#f4a0b0" stroke="#7a2c44" stroke-width="1.500" stroke-linejoin="round"/><path d="M15 49 C22 52 30 47 36 50" fill="none" stroke="#fff" stroke-width="2"/>', [[-1, [14, 44]], [1, [37, 45]]])}</svg>`), X[1]!, size * 0.78, size, top + size * 0.180);
    const stacker = p.prop(catSitSvg(5, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `${catHold(catCoat(5), '', [[-1, [10, 24]], [1, [40, 24]]])}</svg>`), X[2]!, size * 0.78, size, top + size * 0.180);
    for (const [index, cat] of [washer, drier, stacker].entries()) track(cat, [[400, { r: 0 }, SOFT], ...range(17, (one): Key => [900 + one * 510, { r: (one % 2 ? 1 : -1) * [5, 4, 3][index]!, y: one % 2 ? 0 : -h * 0.010 }, SOFT])]);
    p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V14 H0 Z" fill="#d8b48c"/><path d="M0 14 H400 V100 H0 Z" fill="#6aa0a8"/>${range(phone ? 3 : 7, (one) => { const step = 400 / (phone ? 3 : 7); return `<path d="M${one * step + step * 0.080} 26 h${step * 0.840} V92 h-${step * 0.840} Z" fill="#7cb4bc" stroke="#3c6a70" stroke-width="2" vector-effect="non-scaling-stroke"/>`; }).join('')}<path d="M0 14 H400" stroke="#6a4c2c" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, w, h * 0.27);
    const suds = size * 0.95;
    p.prop(svg('0 0 100 50', `<path d="M4 20 H96 L90 48 H10 Z" fill="#dce4ec" stroke="#4c5a6c" stroke-width="2.600" stroke-linejoin="round"/><g fill="#fff" stroke="#8ac0dc" stroke-width="1.800">${[[12, 18, 9], [26, 12, 11], [42, 16, 10], [56, 10, 11], [72, 15, 11], [87, 18, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`), X[0]!, suds, suds * 0.5, top + suds * 0.28);
    // Round and round: in the suds, past the cloth, into the paws of the third, and home over all their heads.
    const plates = 8;
    const lap = 3600;
    const big = Math.min(h * 0.16, lane * 0.46);
    const low = top - size * 0.250;
    const high = h * 0.350;
    const at = (turn: number): Key[1] => { const angle = turn * Math.PI * 2; return { x: -Math.cos(angle) * lane * 1.080, y: Math.sin(angle) > 0 ? Math.sin(angle) * size * 0.060 : Math.sin(angle) * high }; };
    for (const index of range(plates, (one) => one)) {
      const plate = p.prop(face(RIMS[index % 5]!), mid, big, big, low + big / 2);
      plate.style.transformOrigin = '50% 50%';
      const comes = 500 + (index * lap) / plates;
      // From the pile at the side it slips into the ring at the sink, and there it stays.
      const laps = Math.floor(((9700 - comes - 300) / lap) * 16);
      track(plate, [[comes, { x: -w / 2 - big, y: -h * 0.080, r: -120 }, SOFT], [comes + 300, { ...at(0), r: 0 }], ...range(laps, (step): Key => [comes + 300 + ((step + 1) / 16) * lap, { ...at((step + 1) / 16), r: (step + 1) * 45 }])]);
      const dirt: Keyframe[] = [{ opacity: 1, offset: 0 }, { opacity: 1, offset: 0.050 }, { opacity: 0, offset: 0.200 }, { opacity: 0, offset: 0.880 }, { opacity: 1, offset: 1 }];
      plate.querySelector('.mess')!.animate(dirt, { delay: comes + 300, duration: lap, iterations: 3 });
      plate.querySelector('.shine')!.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.250 }, { opacity: 1, offset: 0.350 }, { opacity: 1, offset: 0.650 }, { opacity: 0, offset: 0.800 }, { opacity: 0, offset: 1 }], { delay: comes + 300, duration: lap, iterations: 3, fill: 'both' });
    }
    for (const index of range(10, (one) => one)) {
      const start = 1000 + index * 760;
      const bubble = p.prop('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.500" fill="#ffffff70" stroke="#6ab0d8" stroke-width="1.500"/><path d="M6 8 C7 5 9 4 11 4" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></svg>', X[0]! + ((index % 5) - 2) * suds * 0.15, h * 0.045, h * 0.045, top - h * 0.020);
      track(bubble, [[start, { o: 0, s: 0.3 }], [start + 60, { o: 1 }, OUT], [start + 1400, { y: -h * 0.42, x: ((index % 3) - 1) * h * 0.080, s: 1.200 }], [start + 1450, { o: 0, s: 1.700 }]]);
    }
    p.say('splash', 800, 3000, 5200);
    p.say('squeak', 1700, 2600, 3500, 4400, 5300, 6200, 7100, 8000);
    p.say('tok', 2300, 4100, 5900, 7700);
    p.say('bubble', 1300, 4600, 7300);
    p.voice('trill2', 1500);
    p.voice('purr', 6000);
  }],
  show: { shapes: ['bubble', 'dot', 'spark'], colors: RIMS },
};
export default day;
