/** Flag Day: a pattern is cut, and tiles are laid out as stripes, then folded corner over corner; a needle sews star after star on a blue field by lamplight, and the last lights up. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catSitSvg } from '../../ui/pets';

const [RED, WHITE, BLUE] = ['#b8283c', '#fffdf6', '#2c3c74'];
const star = (x: number, y: number, r: number) => `M${range(10, (one) => { const far = one % 2 ? r * 0.382 : r; const turn = (one * Math.PI) / 5 - Math.PI / 2; return `${(x + Math.cos(turn) * far).toFixed(2)} ${(y + Math.sin(turn) * far).toFixed(2)}`; }).join(' L')} Z`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { width, height, top } = b.box;
    // Hung from its short side, so the blue is up, and on the left as we look at it.
    const tall = Math.min(height * 0.960, width * 1.500);
    const wide = tall / 1.900;
    const x0 = b.mid.x - wide / 2;
    const y0 = b.mid.y - tall / 2;
    const stripe = wide / 13;
    const [cuts, lays, folds] = [250, 900, 2950];
    // Every tile goes to the stripe it is nearest to.
    for (const tile of b.tiles) {
      const one = Math.min(12, Math.floor(((tile.dx + width / 2) / width) * 13));
      const at = lays + one * 110 + ((tile.y - top) / height) * 180;
      track(tile.el, [[Math.max(60, at - 260), { x: 0, y: 0, s: 1, o: 1 }, SOFT], [at + 160, { x: x0 + (one + 0.500) * stripe - tile.x, y: (tile.dy / height) * tall - tile.dy, s: Math.min(1, stripe / b.size), r: 0 }], [at + 340, { o: 0 }]]);
    }
    // Chalk and scissors first: the shape of it, on the cloth.
    const chalk = b.prop(`<svg viewBox="0 0 ${wide.toFixed(0)} ${tall.toFixed(0)}" aria-hidden="true"><path d="M2 2 H${(wide - 2).toFixed(0)} V${(tall - 2).toFixed(0)} H2 Z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 7"/></svg>`, b.mid.x, b.mid.y, wide, tall);
    chalk.style.zIndex = '4';
    chalk.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: cuts, duration: 650, fill: 'both' });
    track(chalk, [[1500, { o: 1 }], [1900, { o: 0 }]]);
    // The flag, stripe by stripe; then the field.
    const stars = range(50, (one) => { const row = Math.floor((one * 2) / 11); const odd = row % 2; const col = (one * 2 - row * 11) + odd * 0; const x = ((col + 1) / 12) * (wide * 0.538); const y = ((row + 1) / 10) * (tall * 0.400); return star(y * (wide * 0.538) / (tall * 0.400), x * (tall * 0.400) / (wide * 0.538), wide * 0.024); }).join(' ');
    const flag = b.prop(`<div class="half" style="position:absolute;inset:0;transform-origin:0 50%"><svg viewBox="0 0 ${wide.toFixed(1)} ${tall.toFixed(1)}" aria-hidden="true">${range(13, (one) => `<path class="stripe" d="M${(one * stripe).toFixed(1)} 0 h${(stripe + 0.500).toFixed(1)} V${tall.toFixed(1)} h-${(stripe + 0.500).toFixed(1)} Z" fill="${one % 2 ? WHITE : RED}" style="transform-origin:0 0"/>`).join('')}<g class="field"><path d="M0 0 H${(stripe * 7).toFixed(1)} V${(tall * 0.400).toFixed(1)} H0 Z" fill="${BLUE}"/><path d="${stars}" fill="#fff"/></g><path class="edge" d="M1 1 H${(wide - 1).toFixed(1)} V${(tall - 1).toFixed(1)} H1 Z" fill="none" stroke="#4c4458" stroke-width="2"/></svg></div>`, b.mid.x, b.mid.y, wide, tall);
    flag.style.zIndex = '5';
    for (const [index, one] of [...flag.querySelectorAll('.stripe')].entries()) one.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { delay: lays + index * 110 + 120, duration: 330, easing: 'ease-out', fill: 'both' });
    flag.querySelector('.field')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 2350, duration: 350, fill: 'both' });
    flag.querySelector('.edge')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 2500, duration: 250, fill: 'both' });
    // Once lengthwise, twice lengthwise: a long band, blue to the outside.
    const band = wide / 4;
    flag.querySelector('.half')!.animate([{ clipPath: 'inset(0 0 0 0)', offset: 0 }, { clipPath: 'inset(0 50% 0 0)', offset: 0.500, easing: 'ease-in-out' }, { clipPath: 'inset(0 75% 0 0)', offset: 1 }], { delay: folds, duration: 700, easing: 'ease-in-out', fill: 'both' });
    const shift = wide / 2 - band / 2;
    const rolls = folds + 850;
    const turns = 6;
    const beat = 210;
    const unit = (tall - band) / turns;
    track(flag, [[folds, { x: 0 }, SOFT], [folds + 700, { x: shift }], [rolls, { o: 1 }], [rolls + turns * beat, { o: 1 }], [rolls + turns * beat + 10, { o: 0 }]]);
    // Then from the striped end, corner over corner, a three-cornered piece goes up the band until all of it is blue.
    flag.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: `inset(0 0 ${(((turns * unit) / tall) * 100).toFixed(1)}% 0)` }], { delay: rolls, duration: turns * beat, easing: `steps(${turns})`, fill: 'both' });
    const corner = b.prop(`<svg viewBox="0 0 60 60" aria-hidden="true" style="overflow:visible"><path class="cloth" d="M0 0 H60 L0 60 Z" fill="${RED}" stroke="#4c4458" stroke-width="2" stroke-linejoin="round"/><g class="blue"><path d="M0 0 H60 L0 60 Z" fill="${BLUE}" stroke="#1c2444" stroke-width="2" stroke-linejoin="round"/><path d="${[star(13, 13, 6), star(32, 11, 6), star(12, 32, 6)].join(' ')}" fill="#fff"/></g></svg>`, b.mid.x, y0 + tall - band / 2, band, band);
    corner.style.zIndex = '6';
    corner.style.transformOrigin = '50% 50%';
    corner.querySelector('.blue')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: rolls + beat * 3.500, duration: 120, fill: 'both' });
    const goes = rolls + turns * beat + 150;
    track(corner, [[rolls - 1, { o: 0, y: 0, r: 0 }], [rolls, { o: 1 }], ...range(turns, (one): Key => [rolls + (one + 1) * beat, { y: -unit * (one + 1), sx: one % 2 ? 1 : -1 }, SOFT]), [goes, { s: 1, r: 0 }, SOFT], [goes + 200, { s: 1.700, r: 45 }, SOFT], [goes + 330, {}, IN], [Math.max(goes + 340, 5560), { y: -b.view.height * 1.100 }]]);
    b.say('snare', cuts + 100, cuts + 350);
    b.say('tok', ...range(7, (one) => lays + one * 220 + 200));
    b.say('swish', folds + 100, folds + 450, rolls + beat, rolls + beat * 3, rolls + beat * 5);
    b.say('fife', goes);
  }],
  win: [10000, (p) => {
    p.sky('linear-gradient(#241c30, #3c2c34)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    const span = Math.min(w, h * 1.600);
    const deck = p.floor - h * 0.120;
    const lampX = mid - span * (phone ? 0.340 : 0.400);
    p.prop('<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="flag-lamp"><stop offset="0" stop-color="#ffd88c" stop-opacity="0.900"/><stop offset="0.500" stop-color="#ffb860" stop-opacity="0.320"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#flag-lamp)"/></svg>', lampX, h * 1.900, h * 1.900, deck - h * 0.420 + h * 0.950);
    const pane = h * 0.300;
    p.prop(svg('0 0 80 100', '<path d="M3 3 H77 V97 H3 Z" fill="#1c2850" stroke="#5c4434" stroke-width="6"/><path d="M40 3 V97 M3 50 H77" stroke="#5c4434" stroke-width="4"/><circle cx="58" cy="26" r="8" fill="#fff4d0"/><g fill="#fff"><circle cx="16" cy="18" r="1.500"/><circle cx="28" cy="36" r="1.200"/><circle cx="20" cy="70" r="1.400"/><circle cx="62" cy="76" r="1.300"/></g>'), mid + span * (phone ? 0.330 : 0.420), pane * 0.800, pane, deck - h * 0.420);
    const tall = h * 0.560;
    const clothTop = p.floor - h * 0.020 - tall;
    // The seamstress sits behind the table and has done this before.
    const size = h * 0.420;
    const seat = clothTop + size * 0.460;
    const catX = mid + span * 0.080;
    const cat = p.prop(catSitSvg(4, 'calm', 'up', { front: 'none', tail: false }).replace(/<\/svg>$/, '<path d="M11 14 C7 -4 43 -4 39 14 C41 17 37 19 34 16 C28 11 22 11 16 16 C13 19 9 17 11 14 Z" fill="#fff" stroke="#8c8498" stroke-width="1.500" stroke-linejoin="round"/><path d="M13 13 C22 7 28 7 37 13" fill="none" stroke="#8cacd8" stroke-width="1.800"/></svg>'), catX, size * 0.780, size, seat);
    p.prop('<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H400 V60 H0 Z" fill="#7c5434"/><path d="M0 1 H400" stroke="#b88454" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M0 20 H400 M0 40 H400" stroke="#5c3c24" stroke-width="1.500" vector-effect="non-scaling-stroke"/></svg>', mid, w, h * 0.180);
    // The field lies over the table and down its front, with the first stripes sewn to it already.
    const wide = Math.min(span * 0.620, h * 0.860);
    const clothX = mid + span * 0.080;
    const cloth = p.prop(svg('0 0 240 160', `<path d="M8 6 C60 0 120 10 232 4 L238 154 C170 162 90 150 2 158 Z" fill="${BLUE}" stroke="#141c40" stroke-width="2.400" stroke-linejoin="round"/><path d="M204 5 L232 4 L238 154 L208 157 Z" fill="${RED}" stroke="#141c40" stroke-width="1.600"/><path d="M214 4.500 L222 4.300 L227 155 L218 156 Z" fill="${WHITE}"/><path d="M40 20 C44 60 38 110 44 150 M150 14 C146 60 154 100 150 152" fill="none" stroke="#1c2858" stroke-width="3" stroke-linecap="round"/>`).replace('<svg ', '<svg preserveAspectRatio="none" '), clothX, wide, tall, clothTop + tall);
    cloth.style.zIndex = '4';
    // Thirteen in a ring, as the first one had them.
    const center = { x: clothX - wide * 0.070, y: clothTop + tall * 0.500 };
    const ring = Math.min(wide * 0.330, tall * 0.370);
    const own = ring * 0.420;
    const [first, last] = [1100, 7400];
    const each = (last - first) / 12;
    const place = (one: number) => { const turn = (one / 13) * Math.PI * 2 - Math.PI / 2; return { x: center.x + Math.cos(turn) * ring, y: center.y + Math.sin(turn) * ring }; };
    for (const one of range(13, (each_) => each_)) {
      const { x, y } = place(one);
      const at = first + one * each;
      const shape = p.prop(svg('0 0 60 60', `<path d="${star(30, 32, 27)}" fill="${WHITE}" stroke="#c8c0d0" stroke-width="1.600" stroke-linejoin="round"/><path class="stitch" d="${star(30, 32, 22)}" fill="none" stroke="#8c94b8" stroke-width="1.800" stroke-dasharray="4 3" stroke-linejoin="round"/>`), x, own, own, y + own / 2);
      shape.style.zIndex = '5';
      shape.style.transformOrigin = '50% 50%';
      track(shape, [[at - 230, { s: 0, r: -40 }, OUT], [at - 40, { s: 1, r: 0 }], [last + 450 + one * 30, { s: 1 }, OUT], [last + 600 + one * 30, { s: 1.120 }, SOFT], [last + 800 + one * 30, { s: 1 }]]);
      shape.querySelector('.stitch')!.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { delay: at - 20, duration: each * 0.600, fill: 'both' });
      p.say(one % 2 ? 'tok' : 'pluck', at);
    }
    // The last one is not like the rest.
    const end = place(12);
    const shine = p.prop(`<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="flag-star"><stop offset="0" stop-color="#fffbe0"/><stop offset="0.350" stop-color="#fff0a0" stop-opacity="0.700"/><stop offset="1" stop-color="#fff0a0" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#flag-star)"/><path d="${star(50, 51, 16)}" fill="#fffef0"/></svg>`, end.x, own * 3.600, own * 3.600, end.y + own * 1.800);
    shine.style.zIndex = '6';
    shine.style.transformOrigin = '50% 50%';
    track(shine, [[last + 350, { s: 0.200, o: 0 }, OUT], [last + 900, { s: 1.150, o: 1 }, SOFT], [last + 1500, { s: 0.900 }, SOFT], [last + 2100, { s: 1.100 }, SOFT], [9950, { s: 0.950 }]]);
    // A paw, an arm to it, and a needle with its thread. The other paw holds the cloth.
    const coat = catCoat(4);
    const unit = size / 64;
    const shoulder = { x: catX + 8.600 * unit, y: seat - 29.400 * unit };
    const limb = (thick: number, color: string) => { const one = p.prop('', shoulder.x + 50, 100, thick, shoulder.y + thick / 2); one.style.background = color; one.style.borderRadius = `${thick}px`; one.style.transformOrigin = '0 50%'; one.style.zIndex = '7'; return one; };
    const arms = [limb(unit * 8.200, coat.line), limb(unit * 5.400, coat.fur)];
    const hand = p.prop(svg('0 0 60 60', `<path d="M8 52 L24 34" stroke="#10141f" stroke-width="4.500" stroke-linecap="round"/><path d="M8 52 L26 32" stroke="#f4f6fa" stroke-width="2.400" stroke-linecap="round"/><path d="M27 31 C40 30 56 34 58 52" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="32" cy="28" r="12.500" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"/><path d="M22 27 v7 M27 31 v7" stroke="${coat.line}" stroke-width="2" stroke-linecap="round"/>`), 0, unit * 19, unit * 19, 0);
    hand.style.zIndex = '7';
    const reach = (x: number, y: number): Key[1] => ({ sx: Math.hypot(x - shoulder.x, y - shoulder.y) / 100, r: (Math.atan2(y - shoulder.y, x - shoulder.x) * 180) / Math.PI });
    const moves: [number, number, number, string][] = [[300, shoulder.x + unit * 9, shoulder.y + unit * 13, SOFT]];
    for (const one of range(13, (each_) => each_)) {
      const { x, y } = place(one);
      const at = first + one * each;
      moves.push([at, x + unit * 5, y - unit * 2, SOFT], [at + each * 0.240, x + unit * 2, y - unit * 5, SOFT], [at + each * 0.480, x + unit * 6, y + unit * 0.500, SOFT], [at + each * 0.640, x + unit * 8, y - unit * 5, SOFT]);
    }
    moves.push([last + 1100, shoulder.x + unit * 9, shoulder.y + unit * 13, SOFT]);
    for (const arm of arms) track(arm, moves.map(([at, x, y, easing]): Key => [at, reach(x, y), easing]));
    track(hand, moves.map(([at, x, y, easing]): Key => [at, { x: x - unit * 0.500, y: y + unit * 9.500 }, easing]));
    const other = p.prop(svg('0 0 40 60', `<path d="M8 -4 V40 C8 58 32 58 32 40 V-4" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3.400"/><path d="M16 40 V52 M24 40 V52" stroke="${coat.line}" stroke-width="2.200" stroke-linecap="round"/>`), catX - 9 * unit, unit * 9, unit * 13.500, clothTop + unit * 9);
    other.style.zIndex = '5';
    track(cat, [[600, { r: 0 }, SOFT], ...range(7, (one): Key => [1500 + one * 900, { r: one % 2 ? 2 : -2 }, SOFT]), [last + 900, { r: -4 }, SOFT], [9800, { r: 0 }]]);
    // The lamp that made it possible.
    p.prop(svg('0 0 60 110', '<path d="M30 40 V96" stroke="#5c4420" stroke-width="7" stroke-linecap="round"/><path d="M12 106 C12 94 48 94 48 106 Z" fill="#c89c3c" stroke="#5c4420" stroke-width="2.400" stroke-linejoin="round"/><path d="M18 60 C18 50 42 50 42 60 C42 74 18 74 18 60 Z" fill="#c89c3c" stroke="#5c4420" stroke-width="2.400"/><path d="M20 50 C12 34 22 26 22 10 H38 C38 26 48 34 40 50 Z" fill="#fff8e0" fill-opacity="0.700" stroke="#c8b890" stroke-width="2"/><path d="M30 46 C20 38 28 30 30 20 C33 30 40 38 30 46 Z" fill="#ffb03c"/><path d="M30 45 C26 40 29 35 30 31 C32 35 34 40 30 45 Z" fill="#fff4b0"/>'), lampX, h * 0.240, h * 0.440, deck + h * 0.030);
    p.say('candle', 400);
    p.tune('fife-and-drum-short', last + 400);
    p.voice('purr', last + 900, 0.900, 0.600);
  }],
  show: { shapes: ['star', 'spark'], colors: [RED, WHITE, '#4c64b4', '#fff0a0'], fire: true },
};
export default day;
