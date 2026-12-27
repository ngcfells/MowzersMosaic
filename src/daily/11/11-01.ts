/** Día de los Muertos, first day: sugar skulls are iced on the tiles, smile, and are carried off on a cloth; paper skeletons dance on their strings, and one takes its string off and goes on. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#3c2444';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const TONES = ['#f0548c', '#fca43c', '#4cb4a4', '#8c6cd4', '#fcd44c', '#54a4e4'];
/** A flower of icing. */
const bloom = (x: number, y: number, r: number, tone: string) => `${range(6, (one) => `<circle cx="${(x + Math.cos((one / 6) * Math.PI * 2) * r).toFixed(1)}" cy="${(y + Math.sin((one / 6) * Math.PI * 2) * r).toFixed(1)}" r="${(r * 0.620).toFixed(1)}" fill="${tone}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${(r * 0.600).toFixed(1)}" fill="#fcd44c"/>`;

const day: DayScene = {
  reload: [5600, (b) => {
    const { height, width, left } = b.box;
    const [sets, ices, smiles, lays, carries] = [80, 1100, 2500, 3000, 3950];
    // Sugar, and a name on the forehead: it is a compliment, and it is eaten.
    for (const tile of b.tiles) {
      const own = b.random();
      const [one, two] = [TONES[(tile.row * 2 + tile.col) % 6]!, TONES[(tile.row + tile.col * 3 + 2) % 6]!];
      const skull = cover(tile, 'inset:3%', `<svg viewBox="0 0 60 60" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M30 4 C12 4 4 16 5 29 C6 38 12 41 15 44 L16 54 C24 58 36 58 44 54 L45 44 C48 41 54 38 55 29 C56 16 48 4 30 4 Z" fill="#fffaf0" ${S}/><circle cx="19" cy="29" r="7.500" fill="${L}"/><circle cx="41" cy="29" r="7.500" fill="${L}"/><path d="M30 36 l-3 5 h6 Z" fill="${L}"/><g class="ice">${range(8, (dot) => `<circle cx="${(19 + Math.cos(dot * 0.785) * 10.500).toFixed(1)}" cy="${(29 + Math.sin(dot * 0.785) * 10.500).toFixed(1)}" r="2" fill="${one}"/><circle cx="${(41 + Math.cos(dot * 0.785) * 10.500).toFixed(1)}" cy="${(29 + Math.sin(dot * 0.785) * 10.500).toFixed(1)}" r="2" fill="${two}"/>`).join('')}${bloom(30, 13, 4, two)}</g><path class="line" d="M20 49 H40" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/><path class="smile" d="M17 45 Q30 57 43 45 M22 46 v5 M30 48 v6 M38 46 v5" fill="none" stroke="${L}" stroke-width="2.400" stroke-linecap="round"/></svg>`);
      const at = sets + (tile.row / b.rows) * 600 + own * 200;
      track(skull, [[at, { s: 0, o: 1 }, OUT], [at + 220, { s: 1.150 }, SOFT], [at + 330, { s: 1 }]]);
      tile.el.querySelectorAll('.is-in-block').forEach((square) => square.animate([{ opacity: 1 }, { opacity: 0 }], { delay: at + 100, duration: 200, fill: 'both' }));
      const ice = skull.querySelector<SVGElement>('.ice')!;
      ice.style.transformOrigin = '30px 26px';
      ice.animate([{ transform: 'scale(0) rotate(-60deg)' }, { transform: 'scale(1.150) rotate(8deg)', offset: 0.700 }, { transform: 'scale(1)' }], { delay: ices + ((tile.col + tile.row * 0.600) / (b.cols + b.rows * 0.600)) * 1000, duration: 300, fill: 'both' });
      const happy = smiles + own * 260;
      skull.querySelector('.line')!.animate([{ opacity: 1 }, { opacity: 0 }], { delay: happy, duration: 60, fill: 'both' });
      skull.querySelector('.smile')!.animate([{ opacity: 0 }, { opacity: 1 }], { delay: happy, duration: 60, fill: 'both' });
      const lag = (tile.col / b.cols) * 90;
      const sag = Math.cos((tile.dx / width) * Math.PI) * height * 0.020;
      track(tile.el, [[happy, { r: 0 }, OUT], [happy + 110, { r: own > 0.500 ? 9 : -9 }, SOFT], [happy + 260, { r: 0 }], [Math.max(happy + 261, carries - 300), { y: 0, x: 0 }, SOFT], [carries + lag, { y: -b.size * 0.500 + sag }, SOFT], [carries + 420 + lag, { x: -width * 0.040, y: -b.size * 0.200 + sag }, IN], [carries + 1250 + lag, { x: b.view.width * 0.600 + width * 0.700, y: -b.size + sag }]]);
      tile.el.style.zIndex = '4';
    }
    const cloth = b.prop(`<svg viewBox="0 0 200 200" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H198 V198 H2 Z" fill="#e8447c"/>${range(9, (one) => `<path d="M0 ${one * 22 + 6} H200" stroke="${TONES[(one + 1) % 6]!}" stroke-width="${one % 2 ? 9 : 5}"/>`).join('')}</svg>${[0, 1].map((end) => `<svg viewBox="0 0 20 200" preserveAspectRatio="none" style="position:absolute;top:0;${end ? 'left:100%' : 'right:100%'};width:7%;height:100%" aria-hidden="true">${range(20, (one) => `<path d="M0 ${one * 10 + 5} H20" stroke="${TONES[one % 6]!}" stroke-width="4"/>`).join('')}</svg>`).join('')}`, b.mid.x, b.mid.y, width * 1.040, height * 1.030);
    cloth.style.zIndex = '1';
    b.layer.prepend(cloth);
    const out = -(left + width * 1.300);
    track(cloth, [[lays, { x: out }, OUT], [lays + 600, { x: 0, y: 0 }], [carries - 300, { x: 0, y: 0 }, SOFT], [carries + 45, { y: -b.size * 0.500 }, SOFT], [carries + 465, { x: -width * 0.040, y: -b.size * 0.200 }, IN], [carries + 1295, { x: b.view.width * 0.600 + width * 0.700, y: -b.size }]]);
    b.say('pop', ...range(6, (one) => sets + 150 + one * 120));
    b.say('squeak', ices + 200, ices + 700);
    b.say('jingle', smiles + 100);
    b.say('swish', lays + 100, carries + 500);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#34205c, #8c3c74 65%, #f0845c)');
    p.prop('', mid, w * 1.020, h * 0.150).style.cssText += `;background:#5c3450;border-top:4px solid ${L};box-sizing:border-box;z-index:1`;
    for (const one of range(phone ? 12 : 26, (index) => index)) { const size = h * (0.050 + (one % 3) * 0.010); p.prop(`<svg viewBox="0 0 40 40" aria-hidden="true">${bloom(20, 20, 9, one % 3 ? '#fca43c' : '#fc7c2c')}</svg>`, ((one + 0.500) / (phone ? 12 : 26)) * w, size, size, p.floor - h * (one % 2 ? 0.002 : 0.022)).style.zIndex = '7'; }
    const top = p.floor - h * (phone ? 0.840 : 0.860);
    const flags = phone ? 5 : 11;
    for (const one of range(flags, (index) => index)) { const fw = (w * 1.020) / flags; const flag = p.prop(svg('0 0 60 50', `<path d="M2 2 H58 V38 L51 46 L44 38 L37 46 L30 38 L23 46 L16 38 L9 46 L2 38 Z" fill="${TONES[(one * 5) % 6]!}"/><g fill="#34205c" opacity="0.750"><path d="M30 8 C21 8 20 16 22 20 L25 22 V27 H35 V22 L38 20 C40 16 39 8 30 8 Z"/><circle cx="11" cy="13" r="4"/><circle cx="49" cy="13" r="4"/><path d="M8 26 l5 -4 l5 4 l-5 4 Z M42 26 l5 -4 l5 4 l-5 4 Z"/></g><g fill="${TONES[(one * 5) % 6]!}"><circle cx="26.500" cy="16" r="2.200"/><circle cx="33.500" cy="16" r="2.200"/></g>`), fw * (one + 0.500), fw * 0.980, fw * 0.820, top + fw * 0.820); flag.style.zIndex = '2'; flag.style.transformOrigin = '50% 0'; track(flag, range(12, (beat): Key => [beat * 860, { r: (beat + one) % 2 ? 1.500 : -1.500 }, SOFT])); }
    const cord = p.prop('', mid, w * 1.020, 4, top + 3);
    cord.style.cssText += `;background:${L};z-index:3`;
    const [starts, looks, unties, lands, solo, invites] = [300, 3300, 4100, 4700, 5300, 7600];
    const beat = 340;
    const size = h * (phone ? 0.420 : 0.500);
    const foot = p.floor - h * 0.190;
    /** A cat of paper, all bones, 100 x 130: two arms, two legs, a tail, and its best clothes. */
    const BONE = (d: string) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const PAPER = (one: number, tone: string, second: string) => `<path d="M56 86 C76 92 86 80 80 66" fill="none" stroke="${L}" stroke-width="8" stroke-linecap="round"/><path d="M56 86 C76 92 86 80 80 66" fill="none" stroke="#fffaf0" stroke-width="4" stroke-dasharray="5 3"/><g class="a1" style="transform-origin:36px 58px">${BONE('M36 58 L20 70 L12 56')}</g><g class="a2" style="transform-origin:64px 58px">${BONE('M64 58 L80 70 L88 56')}</g><g class="l1" style="transform-origin:42px 92px">${BONE('M42 92 L36 108 L40 124 H32')}</g><g class="l2" style="transform-origin:58px 92px">${BONE('M58 92 L64 108 L60 124 H68')}</g><path d="M36 52 H64 L62 78 C60 84 40 84 38 78 Z" fill="${L}"/><path d="M50 52 V94 M39 59 H61 M40 67 H60 M42 75 H58" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/>${one % 2 ? `<path d="M38 82 H62 L74 104 C64 110 36 110 26 104 Z" fill="${tone}" ${S}/><path d="M31 97 C42 102 58 102 69 97" fill="none" stroke="${second}" stroke-width="4"/>` : `<path d="M34 50 L46 54 L44 80 L34 78 Z M66 50 L54 54 L56 80 L66 78 Z" fill="${tone}" ${S}/><path d="M40 84 H60 L58 94 H42 Z" fill="${second}" ${S}/>`}<path d="M29 18 L28 4 L42 12 M58 12 L72 4 L71 18" fill="#fffaf0" ${S}/><path d="M50 8 C32 8 25 20 27 32 C28 40 34 42 36 46 C40 52 60 52 64 46 C66 42 72 40 73 32 C75 20 68 8 50 8 Z" fill="#fffaf0" ${S}/><circle cx="39" cy="29" r="7" fill="${L}"/><circle cx="61" cy="29" r="7" fill="${L}"/><circle cx="39" cy="29" r="2.500" fill="${tone}"/><circle cx="61" cy="29" r="2.500" fill="${tone}"/><path d="M50 36 l-2.500 4 h5 Z" fill="${L}"/><path d="M38 43 Q50 51 62 43 M44 44 v4 M50 45 v5 M56 44 v4" fill="none" stroke="${L}" stroke-width="2" stroke-linecap="round"/>${one % 2 ? bloom(66, 11, 5, second) + bloom(56, 7, 4, tone) : `<path d="M16 13 C30 19 70 19 84 13 C78 6 66 8 63 9 C62 -8 38 -8 37 9 C34 8 22 6 16 13 Z" fill="${second}" ${S}/><path d="M37 8 C44 12 56 12 63 8" fill="none" stroke="${tone}" stroke-width="4"/>`}`;
    const count = phone ? 3 : 5;
    const hero = phone ? 1 : 2;
    for (const one of range(count, (index) => index)) {
      const x = mid + (one - (count - 1) / 2) * (phone ? w * 0.320 : h * 0.390);
      const [tone, second] = [TONES[(one * 2 + 1) % 6]!, TONES[(one * 2 + 4) % 6]!];
      const star = one === hero;
      const doll = p.prop(svg('0 0 100 130', PAPER(one, tone, second)).replace('<svg ', '<svg overflow="visible" '), x, size * 0.769, size, foot);
      doll.style.zIndex = star ? '6' : '4';
      doll.style.transformOrigin = '50% 4%';
      const headY = foot - size * 0.960;
      const long = headY - top;
      const string = p.prop('', x, 3, long, headY + 2);
      string.style.cssText += ';background:#fce4b4;z-index:3';
      string.style.transformOrigin = '50% 0';
      const until = star ? unties : 9900;
      const jig: Key[] = range(Math.floor((until - starts) / beat), (index): Key => [starts + index * beat, { y: index % 2 ? 0 : -h * 0.022, r: ((index >> 1) + one) % 2 ? 5 : -5 }, SOFT]);
      track(string, star ? [...range(Math.floor((unties - starts) / beat), (index): Key => [starts + index * beat, { sy: 1 - (index % 2 ? 0 : (h * 0.022) / long) }, SOFT]), [unties + 200, { sy: 1, r: 0 }, OUT], [unties + 330, { sy: 0.550 }, SOFT], [unties + 700, { r: 9 }, SOFT], [unties + 1200, { r: -6 }, SOFT], [unties + 1700, { r: 0 }]] : jig.map(([time, pose]): Key => [time, { sy: 1 + (pose.y ?? 0) / long }, SOFT]));
      const wide = p.floor - h * 0.050 - foot;
      const far = phone ? w * 0.300 : h * 0.620;
      track(doll, star ? [...jig, [unties + 200, { y: 0, r: 0, x: 0 }, IN], [lands, { y: wide }], [lands + 90, { sy: 0.880 }, SOFT], [lands + 260, { sy: 1 }], ...range(7, (index): Key[] => { const at = solo + index * beat; const to = [0.500, 1, 0.500, 0, -0.500, -1, 0][index]! * far; return [[at + beat * 0.500, { y: wide - h * 0.080, r: index % 2 ? 12 : -12, x: (to + (index ? [0.500, 1, 0.500, 0, -0.500, -1, 0][index - 1]! * far : 0)) / 2 }, IN], [at + beat, { y: wide, x: to, r: 0 }, OUT]]; }).flat(), ...range(6, (index): Key => [invites + 200 + index * beat, { y: wide - (index % 2 ? 0 : h * 0.050), ry: 0, r: index % 2 ? 6 : -6 }, SOFT])] : jig);
      for (const [name, a, z] of [['.a1', -34, 40], ['.a2', 34, -40], ['.l1', -22, 26], ['.l2', 22, -26]] as const) doll.querySelector(name)!.animate([{ transform: `rotate(${a}deg)`, easing: SOFT }, { transform: `rotate(${z}deg)`, easing: SOFT }], { delay: starts, duration: beat, iterations: Math.floor(9600 / beat), direction: (one + (name === '.a2' || name === '.l2' ? 1 : 0)) % 2 ? 'alternate' : 'alternate-reverse', fill: 'both' });
    }
    const spark = p.prop(svg('0 0 60 60', `<path d="M30 6 V18 M30 42 V54 M6 30 H18 M42 30 H54 M13 13 L21 21 M39 39 L47 47 M47 13 L39 21 M21 39 L13 47" stroke="#fcd44c" stroke-width="5" stroke-linecap="round"/>`), mid, h * 0.110, h * 0.110, foot - size * 0.930);
    spark.style.zIndex = '7';
    spark.style.transformOrigin = '50% 50%';
    track(spark, [[unties + 180, { o: 0, s: 0.300 }], [unties + 200, { o: 1 }, OUT], [unties + 420, { s: 1.200 }], [unties + 560, { o: 0 }]]);
    p.say('rattle', starts, starts + beat * 4, looks);
    p.say('trumpet', starts + 400, solo + 100, invites);
    p.say('pluck', ...range(18, (one) => starts + 200 + one * beat));
    p.say('twang', unties + 200);
    p.say('tok', lands, ...range(7, (one) => solo + (one + 1) * beat));
  }],
  show: { shapes: ['petal', 'flower', 'paper'], colors: ['#f0548c', '#fca43c', '#4cb4a4', '#8c6cd4', '#fcd44c'] },
};
export default day;
