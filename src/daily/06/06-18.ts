/** International Picnic Day: ants come in line, lift the tiles above their heads, and carry off the whole cloth; a blanket is spread, a cloud looms, the blanket becomes a tent, a sail, a cape, a blanket. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg } from '../../ui/pets';

/** An ant that carries: 60 x 40, to the right, its front legs up. */
const ANT = svg('0 0 60 40', '<g fill="none" stroke="#2c1410" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><g class="legs"><path d="M24 24 L16 30 L14 38 M29 25 L28 32 L30 39"/></g><g class="legs two"><path d="M26 24 L22 32 L23 39 M31 24 L37 31 L38 38"/></g><path d="M34 20 L38 10 L36 1 M30 19 L30 9 L26 1"/><path d="M50 14 C54 8 56 8 58 9 M48 13 C50 7 52 5 55 5"/></g><g fill="#6c2c1c" stroke="#2c1410" stroke-width="1.800"><ellipse cx="13" cy="21" rx="11.500" ry="8"/><ellipse cx="30" cy="22" rx="7.500" ry="5.500"/><circle cx="45" cy="19" r="7.500"/></g><circle cx="47" cy="17.500" r="1.800" fill="#fff"/><circle cx="47.600" cy="17.500" r="0.900" fill="#17120f"/>');

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, width, height } = b.box;
    // Red and white, as such cloths are.
    for (const tile of b.tiles) {
      const [odd, other] = [tile.row % 2, tile.col % 2];
      const cloth = cover(tile, `inset:-1.500px;background:${odd && other ? '#d8303c' : odd || other ? '#ec8c90' : '#fffaf4'}`);
      const at = 150 + (tile.row + tile.col) * 28;
      track(cloth, [[at, { o: 0 }], [at + 240, { o: 1 }]]);
    }
    const lines = Math.max(3, Math.min(6, Math.floor(b.rows / 2)));
    const perLine = Math.ceil(b.rows / lines);
    const band = perLine * b.size;
    const real = Math.ceil(b.rows / perLine);
    const count = 5;
    const wide = Math.min(band * 0.700, width / (count + 1), 60);
    const [comes, lifts, walks] = [500, 2450, 2850];
    const far = b.view.width / 2 + width / 2 + wide * 2;
    for (const line of range(real, (one) => one)) {
      const late = line * 110;
      const foot = Math.min(top + height, top + (line + 1) * band);
      for (const one of range(count, (each) => each)) {
        const x = left + ((one + 0.500) / count) * width;
        const ant = b.prop(ANT, x, foot - wide * 0.200, wide, wide * 0.667);
        ant.style.zIndex = '6';
        const start = comes + late + (count - one) * 90;
        const steps = 7;
        track(ant, [[start, { x: -far - (count - one) * wide * 0.200, y: 0 }], ...range(steps, (step): Key => [start + ((step + 1) / steps) * 1100, { x: -far * (1 - (step + 1) / steps), y: step % 2 ? 0 : -wide * 0.050 }]), [lifts + late, { y: 0, sy: 1 }, SOFT], [lifts + late + 130, { sy: 0.720 }, OUT], [lifts + late + 330, { sy: 1.080 }, SOFT], [walks + late, { sy: 1, x: 0 }, IN], [walks + late + 500, { x: far * 0.160 }], [walks + late + 1900, { x: far * 1.150 }]]);
        for (const [index, legs] of [...ant.querySelectorAll('.legs')].entries()) legs.animate([{ transform: `translateX(${index ? 2.5 : -2.5}px)` }, { transform: `translateX(${index ? -2.5 : 2.5}px)` }, { transform: `translateX(${index ? 2.5 : -2.5}px)` }], { duration: 170, iterations: Infinity });
      }
      for (const tile of b.tiles) {
        if (Math.floor(tile.row / perLine) !== line) continue;
        const up = wide * 0.460;
        track(tile.el, [[lifts + late, { x: 0, y: 0 }, SOFT], [lifts + late + 130, { y: -up * 0.200 }, OUT], [lifts + late + 330, { y: -up * 1.150 }, SOFT], [walks + late, { y: -up }, IN], [walks + late + 500, { x: far * 0.160, y: -up * 1.100 }], ...range(8, (step): Key => [walks + late + 500 + ((step + 1) / 8) * 1400, { x: far * (0.160 + 0.990 * ((step + 1) / 8)), y: -up * (step % 2 ? 1.100 : 0.920) + Math.sin(tile.col * 0.900 + step) * b.size * 0.090 }])]);
      }
    }
    b.say('scuttle', 700, 1200, 1700, 3000, 3600, 4200, 4800);
    b.say('snare', lifts, lifts + 200);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8cd4f4, #e8f8e8 75%)');
    const [rains, floods, flies, lands] = [2100, 4100, 6000, 8000];
    const rain = p.sky('linear-gradient(#5c6c84, #a4b0b8 75%)');
    track(rain, [[1300, { o: 0 }, SOFT], [2000, { o: 1 }], [flies - 300, { o: 1 }, SOFT], [flies + 500, { o: 0 }]]);
    const span = Math.min(w, h * 1.500);
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V44 C80 10 160 50 240 30 C310 14 360 34 400 26 V100 Z" fill="#9cd484"/><path d="M0 100 V66 C110 48 290 78 400 58 V100 Z" fill="#74bc5c"/></svg>', mid, w, h * 0.400);
    const water = p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V8 C25 0 45 14 70 8 C95 2 115 14 140 8 C165 2 185 14 210 8 C235 2 255 14 280 8 C305 2 325 14 350 8 C370 4 385 10 400 8 V100 Z" fill="#4c9cc4" stroke="#d4f0fc" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>', mid, w * 1.200, h * 0.300);
    track(water, [[floods - 700, { y: h * 0.320 }, SOFT], [floods, { y: 0, x: 0 }, SOFT], [floods + 700, { x: w * 0.050 }, SOFT], [floods + 1400, { x: -w * 0.050 }, SOFT], [flies, { x: 0 }, SOFT], [flies + 700, { y: h * 0.320 }]]);
    // The cloud came for the sandwiches, one supposes.
    const cloud = p.prop(svg('0 0 160 80', '<path d="M24 70 C4 70 2 46 22 42 C20 20 50 12 62 26 C72 4 112 6 114 32 C142 26 156 46 146 60 C142 70 132 70 124 70 Z" fill="#5c6478" stroke="#2c3448" stroke-width="3" stroke-linejoin="round"/><path d="M58 46 l10 4 M100 46 l-10 4 M70 60 q8 -6 16 0" fill="none" stroke="#1c2230" stroke-width="3.400" stroke-linecap="round"/><circle cx="66" cy="54" r="3" fill="#1c2230"/><circle cx="92" cy="54" r="3" fill="#1c2230"/>'), mid, span * 0.520, span * 0.260, p.floor - h * 0.680);
    track(cloud, [[900, { x: -w * 0.900 }, OUT], [rains, { x: 0 }, SOFT], [3000, { x: h * 0.040 }, SOFT], [4000, { x: 0 }, SOFT], [5000, { x: h * 0.040 }, SOFT], [flies + 200, { x: 0 }, IN], [flies + 1100, { x: w }]]);
    for (const one of range(phone ? 16 : 26, (each) => each)) {
      const drop = p.prop('<svg viewBox="0 0 6 30" aria-hidden="true"><path d="M4 2 L2 28" stroke="#d4ecff" stroke-width="2.600" stroke-linecap="round"/></svg>', mid + (((one * 0.618) % 1) - 0.500) * span * 1.200, h * 0.014, h * 0.070, p.floor - h * 0.620);
      const at = rains + 150 + (one % 9) * 60;
      drop.firstElementChild!.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${(h * 0.560).toFixed(0)}px)` }], { delay: at, duration: 520, iterations: 7 });
      track(drop, [[at, { o: 0 }], [at + 1, { o: 1 }], [flies - 100, { o: 1 }], [flies, { o: 0 }]]);
    }
    const tall = h * 0.330;
    const foot = p.floor - h * 0.110;
    const cloth = (id: string) => `<defs><pattern id="${id}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0 H16 V16 H0 Z" fill="#fffaf4"/><path d="M0 0 H8 V8 H0 Z" fill="#d8303c"/><path d="M8 0 H16 V8 H8 Z M0 8 H8 V16 H0 Z" fill="#ec8c90"/></pattern></defs>`;
    const edge = 'stroke="#6c1420" stroke-width="2.600" stroke-linejoin="round"';
    const show = (thing: HTMLElement, from: number, to: number, pose: Key[1] = {}, more: Key[] = []) => track(thing, [[from - 1, { ...pose, o: 0, s: 0.700 }], [from, { o: 1 }, OUT], [from + 220, { s: 1.060 }, SOFT], [from + 340, { s: 1 }], ...more, ...(to < 9900 ? [[to - 1, { o: 1 }] as Key, [to, { o: 0 }] as Key] : [])]);
    const [tent, sail, cape] = [rains + 300, floods - 150, flies];
    // One: on the grass, with a basket and what is in it.
    const flat = (id: string) => svg('0 0 200 50', `${cloth(id)}<path d="M30 4 H170 L198 46 H2 Z" fill="url(#${id})" ${edge}/>`);
    const spread = p.prop(flat('picnic-a'), mid, span * 0.760, span * 0.190, foot + h * 0.060);
    spread.style.transformOrigin = '50% 100%';
    track(spread, [[300, { y: -h * 0.400, sy: 0.200, r: -8 }, OUT], [700, { y: -h * 0.120, sy: 1.500, r: 4 }, IN], [1000, { y: 0, sy: 1, r: 0 }], [tent - 1, { o: 1 }], [tent, { o: 0 }]]);
    const basket = svg('0 0 80 70', '<path d="M14 34 C14 -4 66 -4 66 34" fill="none" stroke="#6c4414" stroke-width="6"/><path d="M14 34 C14 -4 66 -4 66 34" fill="none" stroke="#d8a454" stroke-width="3"/><path d="M4 32 H76 L70 68 H10 Z" fill="#d8a454" stroke="#6c4414" stroke-width="2.600" stroke-linejoin="round"/><path d="M8 44 H72 M9 56 H71 M22 32 L25 68 M40 32 V68 M58 32 L55 68" stroke="#6c4414" stroke-width="1.800"/><path d="M20 32 C18 22 30 18 36 26 Z" fill="#e8c884" stroke="#6c4414" stroke-width="2"/><circle cx="52" cy="26" r="8" fill="#e84c4c" stroke="#6c1420" stroke-width="2"/>');
    const lunch = p.prop(basket, mid + span * 0.200, h * 0.150, h * 0.131, foot + h * 0.020);
    lunch.style.zIndex = '3';
    track(lunch, [[floods - 100, { y: 0 }, SOFT], [floods + 200, { y: -h * 0.045 }, SOFT], [floods + 800, { y: -h * 0.020, r: 5 }, SOFT], [floods + 1400, { y: -h * 0.045, r: -5 }, SOFT], [flies - 1, { r: 0 }], [flies, { o: 1 }], [flies + 1, { o: 0 }], [lands + 150, { o: 0, y: -h * 0.300, r: 0 }], [lands + 160, { o: 1 }, IN], [lands + 420, { y: 0 }]]);
    const catX = mid - span * 0.040;
    const calm = p.prop(catSitSvg(MOWZER, 'happy'), catX, tall * 0.780, tall, foot + h * 0.030);
    calm.style.zIndex = '2';
    track(calm, [[1300, { r: 0 }], [rains, { o: 1 }], [rains + 1, { o: 0 }]]);
    // Two: a tent, and a face at the door of it.
    const wet = p.prop(catSitSvg(MOWZER, 'scared', 'flat'), catX, tall * 0.780, tall, foot + h * 0.030);
    wet.style.zIndex = '2';
    track(wet, [[rains, { o: 0 }], [rains + 1, { o: 1, s: 1 }], [tent + 60, { s: 1 }, SOFT], [tent + 200, { s: 0.720 }], [sail - 1, { o: 1 }], [sail, { o: 0 }]]);
    const camp = p.prop(svg('0 0 200 150', `${cloth('picnic-b')}<path d="M100 2 L196 146 H140 L100 60 L60 146 H4 Z" fill="url(#picnic-b)" ${edge}/><path d="M100 2 L60 146 M100 2 L140 146" stroke="#6c1420" stroke-width="2.200"/>`), catX, h * 0.620, h * 0.465, foot + h * 0.040);
    camp.style.zIndex = '3';
    show(camp, tent, sail);
    // Three: a mast, a hull that was a basket's big brother, and a wind.
    const boat = p.prop(svg('0 0 200 190', `${cloth('picnic-c')}<path d="M112 6 V150" stroke="#5c3814" stroke-width="6" stroke-linecap="round"/><path d="M118 12 C176 30 186 92 176 128 H118 Z" fill="url(#picnic-c)" ${edge}/><g transform="translate(34 52) scale(1.550)">${catSitSvg(MOWZER, 'calm').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g><path d="M14 142 H188 C184 172 166 186 144 186 H56 C34 186 18 172 14 142 Z" fill="#b87838" stroke="#5c3814" stroke-width="3" stroke-linejoin="round"/><path d="M20 156 H184" stroke="#5c3814" stroke-width="2"/>`), mid, h * 0.600, h * 0.570, p.floor - h * 0.130);
    show(boat, sail, cape, {}, range(4, (one): Key => [sail + 600 + one * 330, { r: one % 2 ? 6 : -6, y: one % 2 ? 0 : -h * 0.020 }, SOFT]));
    // Four: up, up, one arm out in front, as it is done.
    const coat = catCoat(MOWZER);
    const hero = p.prop(svg('0 0 200 130', `${cloth('picnic-d')}<path class="cape" d="M112 40 C80 30 40 44 6 24 C20 50 0 66 14 96 C50 90 84 96 110 78 Z" fill="url(#picnic-d)" ${edge}/><g transform="translate(96 4) rotate(58 25 32) scale(1.300)">${catSitSvg(MOWZER, 'happy', 'up', { front: 'none' }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}${catHold(coat, '', [[-1, [10, 2]], [1, [40, 34]]])}</g>`), mid, h * 0.560, h * 0.364, p.floor - h * 0.360);
    show(hero, cape, lands, { r: 0 }, [[cape + 500, { x: 0, y: 0 }, SOFT], [cape + 900, { x: h * 0.060, y: -h * 0.100, r: -8 }, SOFT], [cape + 1300, { x: -h * 0.040, y: -h * 0.040, r: 4 }, SOFT], [cape + 1700, { x: h * 0.040, y: 0, r: 14 }, IN]]);
    for (const one of range(6, (each) => each)) {
      const puff = p.prop('<svg viewBox="0 0 100 40" aria-hidden="true"><path d="M14 36 C0 36 0 20 14 20 C16 6 38 4 44 16 C54 4 76 8 78 22 C94 20 98 36 84 36 Z" fill="#fff"/></svg>', w / 2, h * 0.240, h * 0.096, p.floor - h * (0.250 + ((one * 7) % 5) * 0.100));
      track(puff, [[cape + 50 + one * 220, { x: w * 0.900 }], [cape + 950 + one * 220, { x: -w * 0.900 }]]);
    }
    // And back to what it was, in the same place, with the same sandwich.
    const again = p.prop(flat('picnic-e'), mid, span * 0.760, span * 0.190, foot + h * 0.060);
    again.style.transformOrigin = '50% 100%';
    track(again, [[lands - 1, { o: 0, y: -h * 0.300, sy: 1.600 }], [lands, { o: 1 }, IN], [lands + 320, { y: 0, sy: 0.800 }, OUT], [lands + 480, { sy: 1 }]]);
    const sits = p.prop(catSitSvg(MOWZER, 'happy'), catX, tall * 0.780, tall, foot + h * 0.030);
    sits.style.zIndex = '2';
    track(sits, [[lands - 1, { o: 0, y: -h * 0.360 }], [lands, { o: 1 }, IN], [lands + 360, { y: 0, sy: 0.850 }, OUT], [lands + 520, { sy: 1, r: 0 }, SOFT], [9000, { r: -5 }, SOFT], [9500, { r: 4 }, SOFT], [9950, { r: 0 }]]);
    p.say('swish', 500, tent, sail, cape);
    p.say('rumble', 1500, 3000);
    p.say('splash', floods - 200, floods + 900);
    p.say('gust', floods + 200);
    p.say('whoosh', cape + 200, cape + 1100);
    p.say('trumpet', cape + 100);
    p.say('thud', lands + 340);
    p.voice('meow3', rains + 60, 1.200);
    p.voice('purr', lands + 800);
  }],
  show: { shapes: ['dot', 'leaf', 'heart'], colors: ['#d8303c', '#fffaf4', '#74bc5c', '#d8a454'] },
};
export default day;
