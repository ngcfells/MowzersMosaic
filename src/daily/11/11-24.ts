/** Celebrate Your Unique Talent Day: a plate is spun, a wand is waved, and the tiles vanish with a nose; in the talent show there is a singer, a strongman, and a cat who can sit; it wins. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { MOWZER, catCoat, catHold, catSitSvg, dogCoat, dogFace } from '../../ui/pets';

const L = '#38243c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const CURTAIN = (folds: number) => `<svg viewBox="0 0 ${folds * 20} 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true">${range(folds, (one) => `<path d="M${one * 20} 0 H${one * 20 + 20} V96 Q${one * 20 + 10} 102 ${one * 20} 96 Z" fill="${one % 2 ? '#b8343c' : '#d0444c'}"/>`).join('')}<path d="M0 90 H${folds * 20}" stroke="#fcc43c" stroke-width="4"/></svg>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { top, width, height } = b.box;
    const [enter, spins, nose, wave, bow] = [80, 700, 1500, 2700, 4600];
    // Every act at once, since the evening is short. The plates are the tiles; the noses come later.
    const cs = Math.min(width * 0.500, 170);
    const foot = Math.min(b.view.height - 6, top + height + cs * 0.260);
    for (const tile of b.tiles) {
      const own = b.random();
      const plate = cover(tile, 'inset:2%', svg('0 0 60 60', `<circle cx="30" cy="30" r="27" fill="#fff" ${S}/><circle cx="30" cy="30" r="17" fill="none" stroke="${['#5c9cd4', '#e8747c', '#5cb47c', '#fcb43c'][(tile.row + tile.col) % 4]!}" stroke-width="5"/><path d="M30 6 v8 M30 46 v8 M6 30 h8 M46 30 h8" stroke="#a474d4" stroke-width="4" stroke-linecap="round"/>`));
      const at = enter + own * 400;
      const pops = nose + (tile.col / b.cols) * 700 + own * 200;
      const goes = wave + (Math.hypot(tile.dx, foot - tile.y) / Math.hypot(width / 2, height)) * 1300 + own * 160;
      track(plate, [[at, { o: 0, s: 0.300 }], [at + 30, { o: 1 }, OUT], [at + 200, { s: 1 }], [spins, { r: 0, s: 1 }, IN], [pops, { r: 360 * 1.500 }], [pops + 1, { o: 0 }]]);
      for (const square of tile.el.querySelectorAll('.is-in-block')) square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 40, duration: 160, fill: 'forwards' });
      const red = cover(tile, 'inset:6%', svg('0 0 60 60', `<circle cx="30" cy="30" r="25" fill="#e8343c" ${S}/><path d="M17 24 C18 17 23 13 29 13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`));
      track(red, [[pops, { o: 0, s: 0.200 }], [pops + 1, { o: 1 }, OUT], [pops + 140, { s: 1.250 }, SOFT], [pops + 260, { s: 1 }]]);
      track(tile.el, [[goes, { s: 1, o: 1 }, OUT], [goes + 90, { s: 1.350 }, IN], [goes + 230, { s: 0 }], [goes + 231, { o: 0 }]]);
      tile.el.style.zIndex = '3';
      if (own < 0.550) { const star = b.prop('<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1 L24 16 L39 20 L24 24 L20 39 L16 24 L1 20 L16 16 Z" fill="#fcc43c"/></svg>', tile.x, tile.y, b.size * 1.100); star.style.zIndex = '4'; track(star, [[goes + 200, { o: 0, s: 0.300 }], [goes + 201, { o: 1 }, OUT], [goes + 420, { s: 1.200, r: 60 }, IN], [goes + 700, { s: 0, r: 120 }]]); }
    }
    const coat = catCoat(MOWZER);
    const HAT = `<path d="M9 9 H41 L40 13 H10 Z M15 9 L14 -9 H36 L35 9 Z" fill="${L}" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M15 4 H35" stroke="#e8343c" stroke-width="3.400"/><path d="M25 38 L16 33 V43 Z M25 38 L34 33 V43 Z" fill="#e8343c" stroke="${L}" stroke-width="1.600" stroke-linejoin="round"/>`;
    const WAND = `<g transform="translate(47 17) rotate(28)"><path d="M0 8 V-15" stroke="${L}" stroke-width="3.400" stroke-linecap="round"/><path d="M0 -10 V-15" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></g>`;
    const cat = b.prop(catSitSvg(MOWZER, 'happy', 'up', { front: 'left' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${HAT}${catHold(coat, WAND, [[1, [47, 18]]] as never)}</svg>`), b.mid.x, foot - cs / 2, cs * 0.780, cs);
    cat.style.zIndex = '7';
    track(cat, [[enter, { y: b.view.height * 0.600, o: 1 }, OUT], [enter + 420, { y: 0 }], [spins, { r: 0 }, SOFT], ...range(4, (one): Key => [spins + 200 + one * 200, { r: one % 2 ? 6 : -6 }, SOFT]), [wave - 300, { r: -12 }, IN], [wave, { r: 13, y: -cs * 0.060 }, SOFT], [wave + 300, { r: 0, y: 0 }], [bow, { sy: 1 }, SOFT], [bow + 220, { sy: 0.800 }, SOFT], [bow + 460, { sy: 1 }, IN], [bow + 850, { y: b.view.height * 0.600 }]]);
    b.say('spin', spins, spins + 500);
    b.say('honk', nose + 200, nose + 600, nose + 900);
    b.say('beam', wave);
    b.say('pop', wave + 400, wave + 700, wave + 1000);
    b.say('drum-low', enter + 200, enter + 350);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#4c2c54, #7c4464 80%)');
    const [first, second, third, judges, prize] = [500, 2500, 4600, 7000, 8000];
    const stage = p.floor - h * 0.130;
    const floor = p.prop('', mid, w * 1.020, h * 0.150);
    floor.style.cssText += `;background:repeating-linear-gradient(90deg, #c48c54 0 ${(h * 0.100).toFixed(0)}px, #b47c48 ${(h * 0.100).toFixed(0)}px ${(h * 0.108).toFixed(0)}px);border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    const drape = phone ? w * 0.100 : Math.max(w * 0.120, (w - h * 1.900) / 2);
    for (const side of [0, 1]) p.prop(CURTAIN(phone ? 3 : 7), side ? w - drape / 2 : drape / 2, drape * 1.050, h * 0.990, stage + h * 0.040).style.zIndex = '7';
    const light = p.prop(`<svg viewBox="0 0 200 300" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M88 0 H112 L190 280 C190 296 10 296 10 280 Z" fill="#fff4b4" opacity="0.300"/><ellipse cx="100" cy="280" rx="90" ry="14" fill="#fff4b4" opacity="0.550"/></svg>`, mid, h * 0.700, p.floor - h * 0.040, stage + h * 0.050);
    light.style.zIndex = '2';
    for (const at of [first, second, third]) light.animate([{ opacity: 0.250 }, { opacity: 1 }], { delay: at - 100, duration: 300 });
    const tall = h * (phone ? 0.420 : 0.470);
    const away = w * 0.700 + tall;
    const act = (html: string, wide = 0.780) => { const el = p.prop(html, mid, tall * wide, tall, stage + h * 0.030); el.style.zIndex = '4'; return el; };
    // One: a great voice. The glass does not survive it.
    const gown = catCoat(4);
    const singer = act(catSitSvg(4, 'happy', 'up', { front: 'none' }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M14 34 C20 40 30 40 36 34 L45 61 C34 66 16 66 5 61 Z" fill="#5c9cd4" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><path d="M9 54 q4 5 8 0 t8 0 t8 0 t8 0" fill="none" stroke="#fff" stroke-width="1.800"/><ellipse cx="25" cy="28" rx="4.600" ry="5" fill="#a43c4c" stroke="${gown.line}" stroke-width="1.500"/>${catHold(gown, '', [[-1, [6, 28]], [1, [44, 28]]] as never)}</svg>`));
    track(singer, [[first - 400, { x: -away, o: 1 }, OUT], [first, { x: 0 }], [first + 200, { sy: 1 }, SOFT], [first + 400, { sy: 1.070 }, SOFT], ...range(8, (one): Key => [first + 500 + one * 70, { sy: 1.080, r: one % 2 ? 1.500 : -1.500 }]), [second - 500, { sy: 1, r: 0, x: 0 }, IN], [second - 100, { x: away }]]);
    const gx = mid + (phone ? w * 0.290 : h * 0.420);
    const glass = p.prop(svg('0 0 60 100', `<path d="M12 6 H48 C50 34 44 48 30 50 C16 48 10 34 12 6 Z" fill="#c4ecf8" ${S}/><path d="M30 50 V86 M14 90 H46" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M19 14 C19 26 21 34 25 39" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`), gx, h * 0.090, h * 0.150, stage + h * 0.050);
    glass.style.zIndex = '4';
    const bang = first + 1250;
    track(glass, [[first - 200, { o: 0, y: -h * 0.050 }], [first, { o: 1, y: 0 }], ...range(9, (one): Key => [first + 450 + one * 80, { x: one % 2 ? 2 : -2 }]), [bang, { x: 0, o: 1 }], [bang + 1, { o: 0 }]]);
    for (const one of range(8, (index) => index)) { const bit = p.prop(svg('0 0 20 20', `<path d="M3 4 L17 8 L9 18 Z" fill="#c4ecf8" ${S}/>`), gx, h * 0.030, h * 0.030, stage - h * 0.040); bit.style.zIndex = '5'; const angle = (one / 8) * Math.PI * 2; track(bit, [[bang, { o: 0 }], [bang + 1, { o: 1 }, OUT], [bang + 250, { x: Math.cos(angle) * h * 0.110, y: Math.sin(angle) * h * 0.090 - h * 0.040, r: 200 }, IN], [bang + 550, { x: Math.cos(angle) * h * 0.150, y: h * 0.080, r: 420 }], [bang + 650, { o: 1 }], [bang + 850, { o: 0 }]]); }
    // Two: a great deal of weight. It is mostly the balls that are painted.
    const strong = dogCoat(0);
    const BAR = `<path d="M-6 0 H56" stroke="${L}" stroke-width="4.600" stroke-linecap="round"/><path d="M-4 0 H54" stroke="#c4ccd8" stroke-width="2" stroke-linecap="round"/><circle cx="-12" cy="0" r="10" fill="#4c4458" stroke="${L}" stroke-width="1.700"/><circle cx="62" cy="0" r="10" fill="#4c4458" stroke="${L}" stroke-width="1.700"/><path d="M-17 -3 A6 6 0 0 1 -12 -7 M57 -3 A6 6 0 0 1 62 -7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
    const lift = (bar: number, paws: number) => act(`<svg viewBox="0 0 50 64" overflow="visible" aria-hidden="true"><path d="M25 28 C10 28 4 42 8 54 C10 62 40 62 42 54 C46 42 40 28 25 28 Z" fill="${strong.fur}" stroke="${strong.line}" stroke-width="1.700"/><path d="M16 32 L18 45 C12 48 9 52 9 56 C15 62 35 62 41 56 C41 52 38 48 32 45 L34 32" fill="#e8343c" stroke="${L}" stroke-width="1.700" stroke-linejoin="round"/><ellipse cx="13" cy="59" rx="8" ry="4.500" fill="${strong.fur}" stroke="${strong.line}" stroke-width="1.600"/><ellipse cx="37" cy="59" rx="8" ry="4.500" fill="${strong.fur}" stroke="${strong.line}" stroke-width="1.600"/>${dogFace(25, 20, 13, strong)}<path d="M25 25.500 C20 23 14 26 12 23 C13 30 21 31 25 28 C29 31 37 30 38 23 C36 26 30 23 25 25.500 Z" fill="${L}"/>${catHold(strong as never, `<g transform="translate(0 ${bar})">${BAR}</g>`, [[-1, [7, paws]], [1, [43, paws]]] as never)}</svg>`);
    const [low, high] = [lift(42, 43), lift(-2, 0)];
    const up = second + 700;
    track(low, [[second - 400, { x: -away, o: 1 }, OUT], [second, { x: 0 }], ...range(6, (one): Key => [second + 200 + one * 80, { x: one % 2 ? 2 : -2 }]), [up, { x: 0, o: 1 }], [up + 1, { o: 0 }]]);
    track(high, [[up, { o: 0, sy: 0.860 }], [up + 1, { o: 1 }, OUT], [up + 150, { sy: 1.040 }, SOFT], [up + 300, { sy: 1 }], ...range(6, (one): Key => [up + 380 + one * 80, { r: one % 2 ? 2 : -2 }]), [third - 500, { r: 0, x: 0 }, IN], [third - 100, { x: away }]]);
    // Three.
    const plain = act(catSitSvg(MOWZER, 'calm', 'up').replace('<svg ', '<svg overflow="visible" '));
    const crown = act(catSitSvg(MOWZER, 'happy', 'up').replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `<path d="M17 35 L25 47 L33 35" fill="none" stroke="#5c9cd4" stroke-width="4" stroke-linejoin="round"/><circle cx="25" cy="49" r="6.500" fill="#fcc43c" stroke="${L}" stroke-width="1.700"/><path d="M25 45 L26.200 48 L29 48.200 L26.800 50 L27.500 52.800 L25 51.300 L22.500 52.800 L23.200 50 L21 48.200 L23.800 48 Z" fill="#fff"/></svg>`));
    const sit = third + 700;
    track(plain, [[third - 400, { x: -away, o: 1, y: 0 }], ...range(6, (one): Key => [third - 400 + (one + 1) * 150, { x: -away * (1 - (one + 1) / 6), y: one % 2 ? 0 : -h * 0.012 }, SOFT]), [sit - 100, { sy: 1.060, y: -h * 0.010 }, IN], [sit, { sy: 0.900, y: 0 }, OUT], [sit + 160, { sy: 1 }], [prize, { o: 1 }], [prize + 1, { o: 0 }]]);
    track(crown, [[prize, { o: 0 }], [prize + 1, { o: 1 }], ...range(7, (one): Key => [prize + 200 + one * 250, { sy: one % 2 ? 1.012 : 0.992 }, SOFT])]);
    // Three judges. Two of them have never seen it done like that.
    const count = 3;
    const jw = phone ? w * 0.250 : h * 0.300;
    for (const one of range(count, (index) => index)) {
      const x = mid + (one - 1) * jw * 1.100;
      const small = h * (phone ? 0.160 : 0.180);
      const back = p.prop(svg('0 0 60 50', `<path d="M8 50 C6 26 10 14 14 14 L15 2 L26 9 H34 L45 2 L46 14 C50 14 54 26 52 50 Z" fill="#241828"/>`), x, small * 1.200, small, p.floor + small * 0.180);
      back.style.zIndex = '8';
      const card = p.prop(svg('0 0 60 100', `<path d="M30 56 V98" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M4 4 H56 V58 H4 Z" fill="#fff" ${S}/><text x="30" y="43" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="36" fill="#e8343c">10</text>`), x + small * 0.460, small * 0.560, small * 0.933, p.floor + small * 0.060);
      card.style.zIndex = '9';
      const at = judges + one * 260;
      track(card, [[at, { y: small * 1.300, r: 14 }, OUT], [at + 240, { y: -small * 0.180, r: -7 }, SOFT], [at + 380, { y: -small * 0.100, r: (one - 1) * 5 }]]);
      track(back, [[0, { y: 0 }], [bang, { y: 0 }, OUT], [bang + 100, { y: -small * 0.080 }, IN], [bang + 260, { y: 0 }], [prize, { y: 0 }], ...range(7, (beat): Key => [prize + 100 + beat * 220 + one * 40, { y: beat % 2 ? 0 : -small * 0.140 }, SOFT])]);
    }
    for (const one of range(12, (index) => index)) { const rose = p.prop(svg('0 0 30 50', '<path d="M15 20 V48" stroke="#5c9c4c" stroke-width="4" stroke-linecap="round"/><circle cx="15" cy="12" r="10" fill="#e8747c" stroke="#38243c" stroke-width="2.600"/><path d="M10 12 q5 -7 9 0 q-3 5 -7 1" fill="none" stroke="#38243c" stroke-width="2"/>'), mid + (((one * 0.755) % 1) - 0.500) * (phone ? w * 0.760 : h * 1.300), h * 0.036, h * 0.060, stage + h * (0.020 + ((one * 0.570) % 1) * 0.060)); rose.style.zIndex = '5'; const at = prize + 100 + one * 90; track(rose, [[at, { o: 0, y: h * 0.200, x: (one % 2 ? 1 : -1) * h * 0.150, r: 0 }], [at + 1, { o: 1 }, OUT], [at + 350, { y: -h * 0.300, x: 0, r: 240 }, IN], [at + 700, { y: 0, r: 450 }]]); }
    p.say('theremin', first + 250);
    p.say('shutter', bang);
    p.say('drum-low', second + 200, second + 400, up);
    p.say('tok', sit);
    p.say('pop', judges, judges + 260, judges + 520);
    p.say('fiddle', prize);
    p.voice('purr', prize + 400, 1, 0.600);
  }],
  show: { shapes: ['star', 'petal', 'paw'], colors: ['#fcc43c', '#e8343c', '#5c9cd4', '#e8747c'] },
};
export default day;
