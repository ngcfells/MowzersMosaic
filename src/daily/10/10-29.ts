/** National Cat Day: every tile is put to the test, pushed to the edge, looked at, and pushed a bit more; a museum at midnight, where in every famous picture there is now a cat, and the guard is one. */
import { IN, OUT, SOFT, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const L = '#30283c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, bottom, left, width, height } = b.box;
    const bands = 4;
    const [first, gap] = [250, 760];
    const tall = height / bands;
    const paints = [0, 3, 1, 6];
    // It is not done in anger. It is done to see what happens; and it has happened every time so far.
    const plan = (band: number) => { const at = first + band * gap; return { reach: at, touch: at + 380, edge: at + 850, looks: at + 1250, more: at + 1250, drop: at + 1600, back: at + 1950 }; };
    for (const tile of b.tiles) {
      const own = b.random();
      const band = Math.min(bands - 1, Math.floor((tile.y - top) / tall));
      const { touch, edge, more, drop } = plan(band);
      const go = drop - 260 + ((b.cols - 1 - tile.col) / b.cols) * 420 + own * 60;
      const [one, two] = [width * 0.160, width * 0.300];
      track(tile.el, [[touch, { x: 0, y: 0, r: 0 }, SOFT], [edge, { x: one }], ...(tile.col > b.cols * 0.700 ? [[edge + 100, { r: 5 }, SOFT] as Key, [edge + 220, { r: -3 }, SOFT] as Key, [edge + 330, { r: 3 }] as Key] : []), [more, { x: one, r: 0 }, SOFT], [Math.max(more + 60, go), { x: one + (two - one) * Math.min(1, (go - more) / 350), y: 0 }, IN], [Math.max(more + 60, go) + 260, { x: two + width * 0.180, y: b.size * 1.500, r: 40 + own * 40 }, 'linear'], [Math.max(more + 60, go) + 850, { x: two + width * (0.260 + own * 0.200), y: bottom - tile.y + b.view.height * 0.600, r: 200 + own * 200 }]]);
      tile.el.style.zIndex = String(3 + band);
    }
    const reach = left + width * 0.900;
    const aw = Math.min(tall * 0.900, 120);
    for (const band of range(bands, (index) => index)) {
      const coat = catCoat(paints[band]!);
      const { reach: at, touch, edge, more, drop, back } = plan(band);
      const long = reach + 60;
      const y = top + tall * (band + 0.500);
      const w = (long / aw) * 60;
      // A thin arm with a bend in it, and a broad foot at the end with four toes: it could be nothing else.
      const n = (part: number, less = 0) => (w * part - less).toFixed(0);
      const inside = coat.fur === catCoat(3).fur ? '#fff' : coat.fur;
      const bend = `M${(-w * 1.200).toFixed(0)} 96 L-10 92 C${n(0.300)} 96 ${n(0.420)} 62 ${n(0.620)} 44 C${n(0.750)} 32 ${n(0.900, 30)} 30 ${n(1, 44)} 30`;
      const arm = b.prop(svg(`0 0 ${w.toFixed(0)} 60`, `<path d="${bend}" fill="none" stroke="${coat.line}" stroke-width="32" stroke-linecap="round"/><path d="${bend}" fill="none" stroke="${coat.fur}" stroke-width="26" stroke-linecap="round"/><path d="${bend}" fill="none" stroke="${coat.mark ?? coat.marks?.tail ?? coat.line}" stroke-width="25" stroke-dasharray="6 26" opacity="0.700"/><path d="M${n(1, 54)} 12 C${n(1, 46)} 2 ${n(1, 32)} 2 ${n(1, 27)} 7 C${n(1, 16)} 2 ${n(1, 5)} 10 ${n(1, 8)} 19 C${n(1, 0)} 22 ${n(1, 0)} 36 ${n(1, 8)} 40 C${n(1, 4)} 50 ${n(1, 18)} 57 ${n(1, 28)} 52 C${n(1, 36)} 58 ${n(1, 50)} 54 ${n(1, 55)} 46 C${n(1, 60)} 36 ${n(1, 60)} 22 ${n(1, 54)} 12 Z" fill="${inside}" stroke="${coat.line}" stroke-width="3" stroke-linejoin="round"/><path d="M${n(1, 27)} 8 l-5 9 M${n(1, 9)} 19 l-11 3 M${n(1, 9)} 40 l-11 -3 M${n(1, 28)} 51 l-5 -8" stroke="${coat.line}" stroke-width="2.600" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), left - long / 2, y, long, aw);
      arm.style.zIndex = '9';
      const home = -b.view.width * 0.300 - left;
      track(arm, [[at, { x: home, o: 1 }, OUT], [touch, { x: 0 }, SOFT], [edge, { x: width * 0.160 }, SOFT], [edge + 150, { x: width * 0.120 }], [more, { x: width * 0.120 }, SOFT], [more + 90, { x: width * 0.160 }, SOFT], [drop + 160, { x: width * 1.020 }, IN], [back + 200, { x: home }]]);
    }
    // The one who looks. Not at the tiles: at you, while it happens.
    const hs = Math.min(width * 0.500, 160);
    const face = b.prop(headSvg(4, 'calm'), b.mid.x, b.view.height - hs * 0.300, hs, hs * 0.867);
    face.style.zIndex = '12';
    track(face, [[0, { y: hs * 1.500 }], [plan(0).edge, { y: hs * 1.500 }, OUT], [plan(0).edge + 300, { y: 0 }], ...range(bands, (band): Key[] => [[plan(band).edge + 320, { r: 0 }, SOFT], [plan(band).edge + 480, { r: band % 2 ? 9 : -9 }]]).flat(), [plan(3).drop + 300, { r: 0 }], [5000, { y: 0 }, IN], [5350, { y: hs * 1.500 }]]);
    b.say('scuttle', ...range(bands, (band) => plan(band).touch + 100));
    b.say('swish', ...range(bands, (band) => plan(band).more + 80));
    b.say('clank', ...range(bands, (band) => plan(band).drop + 500));
    b.voice('trill2', plan(0).edge + 300, 1, 0.400);
    b.voice('meow1', plan(3).drop + 500, 1, 0.450);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#3c4468, #58587c 80%)');
    p.prop('', mid, w * 1.020, h * 0.120).style.cssText += `;background:repeating-linear-gradient(90deg, #8c6448 0 58px, #7c563c 58px 61px);border-top:7px solid #4c3444;box-sizing:border-box;z-index:1`;
    const [strikes, walks, sits, reveals, winks] = [300, 1500, 6200, 7000, 8100];
    // The painters are long dead, and could not be asked. The cats were not asked either; they came in by the back.
    const cat = (x: number, y: number, r: number, paint: number) => catFace(x, y, r, catCoat(paint), 'calm');
    const PICTURES: readonly { back: string; sitter: string; paint: number }[] = [
      { paint: 5, back: '<path d="M0 0 H100 V120 H0 Z" fill="#a4b47c"/><path d="M0 40 C20 26 30 50 44 38 C60 26 76 46 100 34 V80 H0 Z" fill="#7c945c"/><path d="M8 62 C24 56 20 74 36 70 M70 56 C84 60 80 70 100 66" fill="none" stroke="#c4d4b4" stroke-width="4"/>', sitter: `<path d="M8 124 C8 84 26 76 50 76 C74 76 92 84 92 124 Z" fill="#54442c" ${S}/><path d="M22 46 C20 14 80 14 78 46 C84 66 84 84 80 90 H20 C16 84 16 66 22 46 Z" fill="#3c2c1c" ${S}/>${cat(50, 52, 23, 5)}<path d="M20 112 C32 100 60 102 72 108 C80 114 70 120 60 118 H26 C18 118 16 114 20 112 Z" fill="${catCoat(5).fur}" ${S}/><path d="M60 110 l10 2 M58 114 l10 1" stroke="${L}" stroke-width="2" stroke-linecap="round"/>` },
      { paint: 1, back: '<path d="M0 0 H100 V120 H0 Z" fill="#28303c"/>', sitter: `<path d="M10 124 C12 92 30 84 52 82 C76 84 92 96 94 124 Z" fill="#a4843c" ${S}/><path d="M34 84 C44 92 62 92 72 82 L74 92 C62 100 44 100 33 94 Z" fill="#fff" ${S}/>${cat(54, 54, 24, 1)}<path d="M26 42 C28 18 70 10 82 40 C66 32 44 32 26 42 Z" fill="#4c84c4" ${S}/><path d="M28 36 C16 44 14 66 22 84 C30 78 32 58 34 40 Z" fill="#fcd46c" ${S}/><circle cx="82" cy="74" r="5.500" fill="#fff" ${S}/>` },
      { paint: 2, back: `<path d="M0 0 H100 V120 H0 Z" fill="#2c4c94"/>${[[20, 22, 10], [50, 14, 7], [82, 24, 13], [30, 52, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r! * 1.700}" fill="none" stroke="#6c9cd4" stroke-width="3" stroke-dasharray="7 4"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fcdc6c"/>`).join('')}<path d="M0 60 C20 40 40 40 52 52 C62 62 74 54 72 46 C68 38 58 44 62 50 M50 66 C70 72 88 56 100 60" fill="none" stroke="#a4c4e4" stroke-width="5" stroke-linecap="round"/><path d="M0 96 C30 80 70 84 100 92 V120 H0 Z" fill="#1c3464"/><path d="M58 104 h10 v12 h-10 Z M74 100 h12 v16 h-12 Z M40 106 l6 -18 l6 18 Z" fill="#3c5c84" stroke="#fcdc6c" stroke-width="1.500"/>`, sitter: `<path d="M4 124 C2 98 10 84 24 84 C38 84 46 98 44 124 Z" fill="#28242c" stroke="#6c9cd4" stroke-width="2.400"/>${cat(24, 72, 17, 2)}<path d="M40 118 C58 118 58 100 50 98" fill="none" stroke="#28242c" stroke-width="7" stroke-linecap="round"/>` },
      { paint: 0, back: '<path d="M0 0 H100 V120 H0 Z" fill="#f4e4bc"/><path d="M62 96 L78 62 L94 96 Z" fill="#6c84ac"/><path d="M73 72 L78 62 L83 72 L78 70 Z" fill="#fff"/><path d="M0 30 C24 4 60 10 66 34 C60 28 54 30 54 38 C46 32 40 40 46 48 C32 46 30 70 46 82 C60 94 82 92 100 84 V120 H0 Z" fill="#3c6ca4" stroke="#28385c" stroke-width="2.400"/><path d="M0 44 C20 22 44 22 52 34 M0 60 C14 40 28 38 38 44 M0 78 C12 62 22 60 30 64 M10 100 C36 90 60 106 100 98" fill="none" stroke="#a4c8e4" stroke-width="4" stroke-linecap="round"/><g fill="#fff" stroke="#28385c" stroke-width="1.500"><circle cx="64" cy="36" r="5"/><circle cx="56" cy="40" r="5"/><circle cx="48" cy="49" r="4.500"/><circle cx="58" cy="27" r="4"/></g>', sitter: `${cat(56, 84, 17, 0)}<path d="M20 98 C40 108 74 108 94 94 L86 114 C70 122 42 122 28 114 Z" fill="#dcac6c" ${S}/>` },
      { paint: 6, back: '<path d="M0 0 H100 V120 H0 Z" fill="#e8744c"/><path d="M0 14 C30 4 60 24 100 10 M0 30 C30 20 70 40 100 26 M0 46 C40 36 60 54 100 42" fill="none" stroke="#fcc46c" stroke-width="7"/><path d="M40 62 C60 54 80 62 100 58 V120 H70 Z" fill="#3c5484"/><path d="M0 58 L100 104 V120 H0 Z" fill="#a4643c"/><path d="M0 50 L100 96 M20 60 V80 M48 72 V96 M76 86 V110" stroke="#6c3c2c" stroke-width="4"/>', sitter: `<path d="M26 124 C28 98 38 90 52 90 C66 90 78 98 80 124 Z" fill="#2c3448" ${S}/>${catFace(53, 66, 23, catCoat(6), 'scared')}<path d="M32 104 C24 94 24 82 31 76 C37 73 40 79 38 86 L41 100 Z M74 104 C82 94 82 82 75 76 C69 73 66 79 68 86 L65 100 Z" fill="${catCoat(6).fur}" ${S}/>` },
    ];
    const count = phone ? 4 : 5;
    const pw = phone ? w * 0.330 : Math.min(h * 0.330, w * 0.170);
    const ph = pw * 1.200;
    const spots = range(count, (one) => phone ? { x: mid + (one % 2 ? 1 : -1) * w * 0.235, foot: p.floor - h * (one < 2 ? 0.640 : 0.350) } : { x: mid + (one - 2) * pw * 1.450, foot: p.floor - h * 0.440 });
    const light = (one: number) => (phone ? walks + 500 + [0, 2600, 700, 2000][one]! : walks + 500 + one * 720);
    for (const [one, spot] of spots.entries()) {
      const { back, sitter } = PICTURES[one]!;
      const frame = p.prop(`<svg viewBox="0 0 120 140" style="display:block;width:100%;height:100%" aria-hidden="true"><defs><clipPath id="d1029-${one}"><path d="M10 10 H110 V130 H10 Z"/></clipPath></defs><path d="M2 2 H118 V138 H2 Z" fill="#dcac3c" ${S}/><g clip-path="url(#d1029-${one})"><g transform="translate(10 10)">${back}<g class="sitter">${sitter}</g></g></g><path d="M10 10 H110 V130 H10 Z" fill="none" stroke="#8c6420" stroke-width="4"/></svg>`, spot.x, pw * 1.200, ph * 1.167, spot.foot);
      frame.style.zIndex = '2';
      frame.style.transformOrigin = '50% 0';
      const who = frame.querySelector('.sitter')!;
      const at = strikes + 500 + one * 210;
      const seen = light(one);
      who.animate([{ transform: 'translateY(125px)', offset: 0, easing: 'ease-out' }, { transform: 'translateY(125px)', offset: at / 10000, easing: 'ease-out' }, { transform: 'translateY(-5px)', offset: (at + 260) / 10000 }, { transform: 'translateY(0)', offset: (at + 380) / 10000 }, { transform: 'translateY(0)', offset: (winks + one * 160) / 10000, easing: 'ease-out' }, { transform: 'translateY(-7px)', offset: (winks + one * 160 + 160) / 10000, easing: 'ease-in' }, { transform: 'translateY(0)', offset: (winks + one * 160 + 330) / 10000 }, { transform: 'translateY(0)', offset: 1 }], { duration: 10000, fill: 'both' });
      track(frame, [[at, { r: 0 }], [at + 260, { r: 2.500 }, SOFT], [at + 480, { r: -2 }, SOFT], [at + 700, { r: 0 }], [seen + 500, { r: 0 }], ...(one === 1 ? [[seen + 700, { r: 3 }, SOFT] as Key, [seen + 1000, { r: 3 }, SOFT] as Key, [reveals + 600, { r: 0 }] as Key] : [])]);
      const dim = p.prop('', spot.x, pw * 1.200, ph * 1.167, spot.foot);
      dim.style.cssText += ';background:#28305ca0;z-index:3';
      track(dim, [[0, { o: 0.900 }], [seen - 150, { o: 0.900 }, SOFT], [seen + 100, { o: 0 }], [seen + 500, { o: 0 }, SOFT], [seen + 800, { o: 0.750 }], [reveals, { o: 0.750 }], [reveals + 900, { o: 0 }]]);
    }
    // Twelve, from a clock down the hall; nine of them are left out to save time.
    const gt = h * (phone ? 0.330 : 0.400);
    const ground = p.floor - h * 0.030;
    const CAP = `<path d="M13 9 C12 -1 38 -1 37 9 Z" fill="#34508c" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M11 9 H39 C41 12 38 13 36 12 C30 10 20 10 14 12 C12 13 9 12 11 9 Z" fill="#1c2c54" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/><circle cx="25" cy="5" r="2.300" fill="#fcd45c" stroke="${L}" stroke-width="1"/>`;
    const TIE = `<path d="M22 35 H28 L27 40 L30 52 L25 56 L20 52 L23 40 Z" fill="#34508c" stroke="${L}" stroke-width="1.500" stroke-linejoin="round"/>`;
    const LANTERN = `<path d="M-7 4 H7 L5 20 H-5 Z" fill="#fff0a4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M-8 4 H8 M-7 20 H7 M-5 4 C-5 -3 5 -3 5 4" fill="none" stroke="${L}" stroke-width="2" stroke-linecap="round"/>`;
    const paw = [47, 34] as const;
    const guard = (mood: 'calm' | 'happy') => { const el = p.prop(catSitSvg(3, mood, 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${TIE}${CAP}${catHold(catCoat(3), `<g transform="translate(${paw[0]} ${paw[1]})">${LANTERN}</g>`, [[1, paw]] as never)}</svg>`), mid, gt * 0.780, gt, ground); el.style.zIndex = '6'; return el; };
    const beam = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff0b0a8 0 20%, #fff0b000 70%)"></div>', mid + gt * 0.340, h * 1.100, h * 1.100, ground + h * 0.300);
    beam.style.zIndex = '4';
    const shade = guard('calm');
    const [known, glad] = [guard('calm'), guard('happy')];
    shade.firstElementChild!.setAttribute('style', 'filter:brightness(0.180);display:block;width:100%;height:100%');
    const rounds = phone ? [[walks, -w * 0.850], [walks + 900, -w * 0.260], [walks + 1500, -w * 0.260], [walks + 2500, w * 0.200], [walks + 3300, w * 0.200], [sits - 100, 0]] as const : [[walks, -w * 0.600 - h * 0.200], [walks + 500, -pw * 2.900], [walks + 3400, pw * 2.900], [walks + 3700, pw * 2.900], [sits - 100, 0]] as const;
    const path: Key[] = rounds.flatMap(([at, x], one): Key[] => { const next = rounds[one + 1]; if (!next) return [[at, { x, y: 0, r: 0 }]]; if (next[1] === x) return [[at, { x, y: 0, r: 0 }]]; const steps = Math.max(2, Math.round((next[0] - at) / 180)); return range(steps, (step): Key => [at + ((next[0] - at) * step) / steps, { x: x + ((next[1] - x) * step) / steps, y: step % 2 ? -h * 0.016 : 0, r: step % 2 ? 2.500 : -2.500 }]); });
    track(shade, [...path, [reveals, { o: 1 }], [reveals + 500, { o: 0 }]]);
    track(beam, [...path.map(([at, pose]): Key => [at, { x: pose.x!, y: 0, r: 0, s: 1 }]), [reveals, { s: 1 }, OUT], [reveals + 700, { s: 1.350 }]]);
    track(known, [[reveals - 100, { o: 0 }], [reveals, { o: 1 }], [winks, { o: 1 }], [winks + 1, { o: 0 }]]);
    track(glad, [[winks, { o: 0 }], [winks + 1, { o: 1 }, OUT], [winks + 150, { y: -h * 0.030 }, IN], [winks + 290, { y: 0 }], [winks + 700, { r: 4 }, SOFT], [winks + 1100, { r: -3 }, SOFT], [winks + 1500, { r: 0 }]]);
    p.say('gust', 100);
    p.say('clank', strikes, strikes + 420, strikes + 840);
    p.say('pop', ...range(count, (one) => strikes + 560 + one * 210));
    p.say('tok', ...range(8, (one) => walks + 200 + one * 440));
    p.say('beam', reveals + 100);
    p.voice('meow3', winks + 200, 1, 0.450);
    p.voice('trill1', winks + 650, 1.100, 0.400);
    p.voice('purr', winks + 900, 1, 0.500);
  }],
  show: { shapes: ['paw', 'star', 'heart', 'fish'], colors: ['#dcac3c', '#4c84c4', '#e8744c', '#7c945c'] },
};
export default day;
