/** World Porridge Day: it bubbles, thick, plop, it does not stop, and comes over the rim; three bowls, three chairs, three beds, and three bears with a cat asleep in each of them. */
import { IN, OUT, SOFT, curledCat, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#4c3424';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const OATS = '#f4dcac';

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, top, bottom, width, height } = b.box;
    const [comes, boils, over, ends] = [80, 700, 3300, 4700];
    // The pot was exactly large enough. It is always exactly large enough.
    const wall = Math.min(width * 0.060, 22);
    const pot = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" overflow="visible" aria-hidden="true"><path d="M2 20 C-22 20 -22 60 2 60 M198 20 C222 20 222 60 198 60" fill="none" stroke="${L}" stroke-width="12"/><path d="M2 20 C-22 20 -22 60 2 60 M198 20 C222 20 222 60 198 60" fill="none" stroke="#5c7c94" stroke-width="6"/><path d="M0 0 H200 V172 C200 196 184 200 164 200 H36 C16 200 0 196 0 172 Z" fill="#48647c" stroke="${L}" stroke-width="3"/></svg>`, b.mid.x, b.mid.y + wall * 0.500, width + wall * 2, height + wall * 2, true);
    pot.style.zIndex = '1';
    track(pot, [[comes, { y: b.view.height * 0.500 + height }, OUT], [boils - 150, { y: 0 }], [ends + 150, { y: 0 }, IN], [5500, { y: b.view.height * 0.500 + height }]]);
    const rises = (y: number) => boils + ((bottom - y) / height) * (over - boils - 300);
    for (const tile of b.tiles) {
      const own = b.random();
      const at = rises(tile.y);
      track(tile.el, [[Math.max(boils - 100, at - 500), { y: 0, r: 0 }, SOFT], [Math.max(boils, at - 200), { r: (own - 0.500) * 16, y: -b.size * 0.080 }, SOFT], [at + 100, { r: (own - 0.500) * -40, y: b.size * 0.100 }, IN], [at + 420, { y: b.size * 0.700, s: 0.700 }], [at + 430, { o: 0 }]]);
      tile.el.style.zIndex = '2';
    }
    // Two pictures of it: the one in the pot, and the one that ought to be in the pot.
    const lumps = (n: number) => range(n, (one) => `Q${((one + 0.500) / n) * 200} ${one % 2 ? -7 : -13} ${((one + 1) / n) * 200} 2`).join(' ');
    const mash = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" overflow="visible" aria-hidden="true"><path d="M0 2 ${lumps(5)} V200 H0 Z" fill="${OATS}" stroke="#d8b478" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`, b.mid.x, b.mid.y, width, height);
    mash.style.zIndex = '3';
    mash.style.transformOrigin = '50% 100%';
    track(mash, [[boils, { sy: 0 }], ...range(10, (one): Key => { const part = (one + 1) / 10; return [boils + part * (over - boils), { sy: part + (one % 2 ? 0 : 0.012) }, SOFT]; }), [ends + 150, { y: 0 }, IN], [5500, { y: b.view.height * 0.500 + height }]]);
    const runs = 7;
    for (const one of range(runs, (index) => index)) {
      const x = left - wall + ((one + 0.500) / runs) * (width + wall * 2);
      const wide = ((width + wall * 2) / runs) * 1.450;
      const long = height * (0.450 + ((one * 0.618) % 1) * 0.600);
      const at = over - 200 + ((one * 0.381) % 1) * 500;
      const drip = b.prop(`<svg viewBox="0 0 60 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14 C6 -4 54 -4 60 14 C54 24 48 30 48 60 V168 C48 204 12 204 12 168 V60 C12 30 6 24 0 14 Z" fill="${OATS}" stroke="#d8b478" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`, x, top - wall + long / 2, wide, long);
      drip.style.zIndex = '5';
      drip.style.transformOrigin = '50% 0';
      track(drip, [[at, { sy: 0, o: 0 }], [at + 1, { o: 1 }, SOFT], [ends + 150, { sy: 1 }, IN], [5500, { y: b.view.height * 0.500 + height }]]);
    }
    const plops = range(26, (one) => boils + 150 + one * 145);
    for (const [one, at] of plops.entries()) {
      const level = Math.min(1, (at - boils) / (over - boils));
      const size = Math.min(width * 0.170, 62) * (0.600 + ((one * 0.618) % 1) * 0.700);
      const y = bottom - height * level * (0.350 + ((one * 0.570) % 1) * 0.600);
      const bubble = b.prop(`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 40 C4 4 56 4 56 40 C56 54 4 54 4 40 Z" fill="#fce8c4" stroke="#d8b478" stroke-width="3"/><path d="M15 34 C16 24 22 19 30 18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`, left + width * (0.080 + ((one * 0.755) % 1) * 0.840), y, size);
      bubble.style.zIndex = '4';
      track(bubble, [[at, { s: 0, sy: 0.400 }, OUT], [at + 330, { s: 1, sy: 1 }, IN], [at + 400, { s: 1.250, sy: 0.350 }], [at + 460, { o: 0 }]]);
    }
    // A spoon stands in it, by itself, which is how one knows.
    const sw = Math.min(width * 0.200, 72);
    const spoon = b.prop(svg('0 0 60 160', `<path d="M27 60 L25 158 H35 L33 60 Z" fill="#c89460" ${S}/><path d="M30 4 C48 4 52 22 50 38 C48 56 40 62 30 62 C20 62 12 56 10 38 C8 22 12 4 30 4 Z" fill="#dca870" ${S}/><path d="M30 13 C41 13 43 25 41 37 C39 49 21 49 19 37 C17 25 19 13 30 13 Z" fill="#b87c48"/>`), b.mid.x + width * 0.260, top + sw * 0.200, sw, sw * 2.667);
    spoon.style.zIndex = '2';
    spoon.style.transformOrigin = '50% 100%';
    track(spoon, [[over - 1500, { y: -b.view.height * 0.700, r: 12 }, IN], [over - 1050, { y: 0 }], [over - 930, { r: 20 }], [over - 780, { r: 12 }], ...range(4, (one): Key => [over - 200 + one * 350, { r: one % 2 ? 10 : 15, y: -sw * 0.060 * one }, SOFT]), [ends + 150, {}, IN], [5500, { y: b.view.height * 0.500 + height }]]);
    b.say('bubble', ...plops.filter((_, one) => one % 5 === 0));
    b.say('pop', ...plops.filter((_, one) => one % 5 === 2).map((at) => at + 380));
    b.say('thud', over - 1050);
    b.say('rumble', over);
    b.say('splash', ends + 500);
    b.voice('meow4', over + 500, 1, 0.400);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#fce4bc, #f4c894)');
    for (const one of range(phone ? 6 : 14, (index) => index)) p.prop('', ((one + 0.500) * w) / (phone ? 6 : 14), (w / (phone ? 6 : 14)) * 0.940, h * 1.200, p.floor).style.cssText += ';background:#e8b47c70;border-radius:6px;z-index:1';
    p.prop('', mid, w * 1.020, h * 0.170).style.cssText += `;background:#b47c4c;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    // Big, middle, small; and each finds the same thing.
    const scale = [1, 0.820, 0.620];
    const step = phone ? w * 0.310 : Math.min(w * 0.290, h * 0.640);
    const x = (one: number) => mid + (one - 1) * step - (phone ? w * 0.010 : 0);
    const wide = (one: number) => Math.min(step * 0.960, h * 0.520) * (phone ? [1.080, 0.920, 0.780][one]! : scale[one]!);
    const foot = p.floor - h * 0.060;
    const [first, second, third, sleeps] = [900, 3200, 5500, 7900];
    const furs = ['#8c5c3c', '#a87448', '#c89058'];
    const paints = [0, 1, 4];
    const FACE = (mood: 'calm' | 'oh' | 'hush') => `${mood === 'hush' ? `<path d="M31 45 q6 5 12 0 M57 45 q6 5 12 0" fill="none" ${S}/>` : `<circle cx="37" cy="43" r="${mood === 'oh' ? 5.400 : 4}" fill="${L}"/><circle cx="63" cy="43" r="${mood === 'oh' ? 5.400 : 4}" fill="${L}"/>`}<ellipse cx="50" cy="60" rx="18" ry="14" fill="#f4dcb4"/><path d="M43 52 C43 47 57 47 57 52 C57 58 43 58 43 52 Z" fill="${L}"/>${mood === 'oh' ? `<ellipse cx="50" cy="66" rx="5" ry="5.500" fill="${L}"/>` : `<path d="M50 57 V62 M42 63 q8 6 16 0" fill="none" ${S}/>`}`;
    const BEAR = (fur: string, extra: string, mood: 'calm' | 'oh' | 'hush') => svg('0 0 100 170', `<path d="M16 168 C6 120 22 84 50 84 C78 84 94 120 84 168 Z" fill="${fur}" ${S}/><path d="M34 168 C28 130 38 104 50 104 C62 104 72 130 66 168 Z" fill="#f4dcb4" opacity="0.700"/><path d="M22 108 C8 116 6 134 12 146 M78 108 C92 116 94 134 88 146" fill="none" stroke="${L}" stroke-width="18" stroke-linecap="round"/><path d="M22 108 C8 116 6 134 12 146 M78 108 C92 116 94 134 88 146" fill="none" stroke="${fur}" stroke-width="12.500" stroke-linecap="round"/><circle cx="19" cy="20" r="14" fill="${fur}" ${S}/><circle cx="81" cy="20" r="14" fill="${fur}" ${S}/><circle cx="19" cy="20" r="7" fill="#f4dcb4"/><circle cx="81" cy="20" r="7" fill="#f4dcb4"/><path d="M50 10 C80 10 94 28 94 50 C94 76 74 88 50 88 C26 88 6 76 6 50 C6 28 20 10 50 10 Z" fill="${fur}" ${S}/>${FACE(mood)}${extra}`);
    const dress = [`<path d="M36 90 L50 97 L64 90 V108 L50 100 L36 108 Z" fill="#d8445c" ${S}/>`, `<path d="M28 88 C40 100 60 100 72 88 L76 100 C60 112 40 112 24 100 Z" fill="#5c9cd8" ${S}/>`, `<path d="M38 12 L50 -8 L62 12 Z" fill="#fcd048" ${S}/><circle cx="50" cy="-8" r="5" fill="#fff" ${S}/>`];
    const tall = (one: number) => h * (phone ? [0.500, 0.430, 0.330][one]! : [0.660, 0.550, 0.410][one]!);
    // The furniture passes by; the bears go from the one to the next, and hope.
    const cat = (one: number) => curledCat(paints[one]!).replace('<svg ', '<svg style="display:block;width:100%;height:100%" ');
    const asleep = (one: number, size: number, up: number) => `<div class="sleeper" style="position:absolute;left:${(50 - size / 2).toFixed(0)}%;width:${size}%;bottom:${up}%;height:0;padding-bottom:${size / 2}%"><div style="position:absolute;inset:0;transform-origin:50% 100%" class="breath">${cat(one)}</div></div>`;
    const layer = (html: string) => `<div style="position:absolute;inset:0">${html.replace('<svg ', '<svg overflow="visible" style="display:block;width:100%;height:100%" ')}</div>`;
    const bowl = (one: number) => `${asleep(one, 70, 40)}${layer(svg('0 0 100 80', `<path d="M10 36 H90 C90 64 72 74 50 74 C28 74 10 64 10 36 Z" fill="${['#5c9cd8', '#f0a45c', '#8cc47c'][one]!}" ${S}/><path d="M6 32 H94 V42 H6 Z" fill="#fff8e8" ${S}/><path d="M30 74 H70 L74 80 H26 Z" fill="#fff8e8" ${S}/>`))}`;
    const chair = (one: number) => `${layer(svg('0 0 100 80', `<path d="M14 46 V-6 C14 -26 86 -26 86 -6 V46 Z" fill="${['#d8445c', '#5c9cd8', '#fcd048'][one]!}" ${S}/><path d="M28 4 h44 M28 18 h44" stroke="#fff8e8" stroke-width="5" stroke-linecap="round"/>`))}${asleep(one, 66, 40)}${layer(svg('0 0 100 80', `<path d="M8 48 H92 V60 H8 Z" fill="#c89058" ${S}/><path d="M16 60 V80 M84 60 V80" stroke="${L}" stroke-width="13"/><path d="M16 60 V78 M84 60 V78" stroke="#c89058" stroke-width="7"/><path d="M4 26 H18 V54 H4 Z M82 26 H96 V54 H82 Z" fill="#c89058" ${S}/>`))}`;
    const bed = (one: number) => `${layer(svg('0 0 100 80', `<path d="M2 80 V6 C12 -4 22 6 22 14 V80 Z" fill="#c89058" ${S}/><path d="M10 44 H94 V70 H10 Z" fill="#fff8e8" ${S}/><path d="M20 30 C20 22 44 22 46 32 V46 H18 Z" fill="#fff" ${S}/>`))}${asleep(one, 62, 39)}${layer(svg('0 0 100 80', `<path d="M10 52 C34 44 70 56 96 46 V72 H10 Z" fill="${['#8c5cb4', '#e87c9c', '#5cb4a4'][one]!}" ${S}/><path d="M12 62 C36 54 70 66 95 56" fill="none" stroke="#fff8e8" stroke-width="4"/><path d="M88 80 V38 C92 32 98 32 99 40 V80 Z" fill="#c89058" ${S}/>`))}`;
    for (const [kind, make] of [bowl, chair, bed].entries()) {
      const at = [first, second, third][kind]!;
      const leaves = [second, third, 0][kind]!;
      for (const one of range(3, (index) => index)) {
        const size = wide(one) * (kind === 0 ? 0.720 : 0.960);
        const thing = p.prop(make(one), x(one), size, size * 0.800, foot + (kind === 0 ? 0 : h * 0.020));
        thing.style.zIndex = '5';
        const late = one * 90;
        track(thing, [[at - 700 + late, { x: w * 1.100 }, OUT], [at + late, { x: 0 }], [at + late + 80, { r: 2 }], [at + late + 200, { r: 0 }], ...(leaves ? [[leaves - 750 + late, { x: 0 }, IN] as Key, [leaves - 200 + late, { x: -w * 1.200 }] as Key] : [])]);
        thing.querySelectorAll('.breath').forEach((breath) => breath.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.070)' }], { duration: 900 + one * 90, iterations: 11, direction: 'alternate', easing: 'ease-in-out' }));
      }
    }
    for (const one of range(3, (index) => index)) {
      const make = (mood: 'calm' | 'oh' | 'hush') => { const bear = p.prop(BEAR(furs[one]!, dress[one]!, mood).replace('<svg ', '<svg overflow="visible" '), x(one), tall(one) * 0.588, tall(one), foot - h * 0.030); bear.style.zIndex = '3'; return bear; };
      const [calm, oh, hush] = [make('calm'), make('oh'), make('hush')];
      const late = one * 130;
      const finds = [first, second, third].map((at) => at + 250 + late);
      const calms = finds.map((at) => at + 1050);
      track(calm!, [[0, { x: -w * 0.900 }], ...range(4, (beat): Key => [((beat + 1) / 4) * (first - 100), { x: -w * 0.900 * (1 - (beat + 1) / 4), y: beat % 2 ? 0 : -h * 0.020 }, SOFT]), ...finds.flatMap((at, index): Key[] => [[at, { o: 1 }], [at + 1, { o: 0 }], ...(index < 2 ? [[calms[index]!, { o: 0 }] as Key, [calms[index]! + 1, { o: 1 }] as Key] : [])])]);
      track(oh!, [[0, { o: 0 }], ...finds.flatMap((at, index): Key[] => [[at, { o: 0, y: 0 }], [at + 1, { o: 1 }, OUT], [at + 130, { y: -h * 0.050 }, IN], [at + 260, { y: 0 }], [calms[index]!, { o: 1 }], [calms[index]! + 1, { o: 0 }]])]);
      // One does not wake a cat. That is older than the porridge.
      const from = calms[2]!;
      track(hush!, [[from, { o: 0 }], [from + 1, { o: 1 }], [sleeps, { r: 0, y: 0 }, SOFT], [sleeps + 700, { r: [6, 0, -8][one]!, y: h * 0.020 }, SOFT], [sleeps + 1300, { y: h * 0.010 }, SOFT], [9900, { y: h * 0.020 }]]);
      const z = p.prop(svg('0 0 40 40', `<path d="M10 8 H30 L10 32 H30" fill="none" stroke="#fff8e8" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M10 8 H30 L10 32 H30" fill="none" stroke="${L}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`), x(one) + tall(one) * 0.280, h * 0.080, h * 0.080, foot - tall(one) * 0.900);
      z.style.zIndex = '6';
      track(z, [[sleeps + 300 + late, { s: 0, o: 1 }, OUT], [sleeps + 700 + late, { s: 1, y: -h * 0.020 }, SOFT], [sleeps + 1500 + late, { y: -h * 0.090, x: h * 0.020, o: 0.900 }]]);
    }
    p.say('stomp', 200, 420, 640, 860);
    p.say('horn', first + 260);
    p.say('squeak', second + 100, third + 100);
    p.say('swish', second - 600, third - 600);
    p.voice('purr', first + 600);
    p.voice('purr', third + 900);
    p.voice('meow3', sleeps + 600, 0.700, 0.300);
  }],
  show: { shapes: ['heart', 'paw', 'star'], colors: ['#f4dcac', '#8c5c3c', '#5c9cd8', '#f0a45c'] },
};
export default day;
