/** Take Your Cat to the Vet Day: the tiles see the carrier and hide: under, behind, on top, all but one tail; a cat is weighed, listened to and praised, and wears its cone like a crown. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold, catSitSvg } from '../../ui/pets';

const L = '#2c2434';
const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, top, bottom, width, height } = b.box;
    const [enters, sees, hides, still, leaves] = [150, 900, 1300, 3000, 4500];
    // Four places in this room are known to be safe.
    const sofa = { x: left + width * 0.300, y: bottom - height * 0.110, w: width * 0.580, h: width * 0.300 };
    const shelf = { x: right - width * 0.200, y: top + height * 0.330, w: width * 0.360, h: width * 0.090 };
    const curtain = { x: left + width * 0.170, y: top + height * 0.260, w: width * 0.300, h: height * 0.400 };
    const plant = { x: right - width * 0.170, y: bottom - height * 0.330, w: width * 0.300, h: width * 0.420 };
    const show = (html: string, { x, y, w, h }: typeof sofa, order: string, from: number) => { const one = b.prop(html, x, y, w, h); one.style.zIndex = order; track(one, [[from, { s: 0.700, o: 0 }, OUT], [from + 260, { s: 1, o: 1 }], [leaves + 500, { o: 1 }], [5500, { o: 0 }]]); return one; };
    show(`<svg viewBox="0 0 160 84" preserveAspectRatio="none" aria-hidden="true"><path d="M20 50 V22 C20 2 140 2 140 22 V50 Z" fill="#5c8cb8" stroke="${L}" stroke-width="3"/><path d="M4 38 C4 26 26 26 26 38 V74 H4 Z M134 38 C134 26 156 26 156 38 V74 H134 Z M24 46 H136 V74 H24 Z" fill="#74a4d0" stroke="${L}" stroke-width="3"/><path d="M12 74 V83 M148 74 V83" stroke="${L}" stroke-width="6"/></svg>`, sofa, '5', enters);
    show(`<svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H98 V12 H2 Z" fill="#b87c4c" stroke="${L}" stroke-width="2.600"/><path d="M16 12 V22 M84 12 V22" stroke="${L}" stroke-width="5"/></svg>`, shelf, '5', enters + 100);
    show(`<svg viewBox="0 0 80 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 H80" stroke="${L}" stroke-width="6"/><path d="M4 6 H76 C68 60 80 110 74 158 C62 150 52 160 40 156 C28 160 18 150 6 158 C0 110 12 60 4 6 Z" fill="#e88c7c" stroke="${L}" stroke-width="3"/><path d="M24 8 C28 60 18 110 24 152 M54 8 C50 60 60 110 56 154" fill="none" stroke="#b85c4c" stroke-width="3"/></svg>`, curtain, '5', enters + 50);
    show(`<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M50 100 C20 90 0 60 6 40 C26 44 40 60 48 84 C36 50 38 20 52 4 C66 22 66 54 54 84 C62 60 78 44 96 42 C100 64 80 92 50 100 Z" fill="#5cac5c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/><path d="M24 98 H76 L68 138 H32 Z" fill="#d8744c" stroke="${L}" stroke-width="3" stroke-linejoin="round"/></svg>`, plant, '5', enters + 150);
    // It is only a box. It has a door. They have met the door.
    const size = Math.max(70, width * 0.340);
    const box = b.prop(svg('0 0 120 90', `<path d="M42 14 C42 2 78 2 78 14" fill="none" stroke="${L}" stroke-width="6"/><path d="M8 86 V34 C8 18 20 13 32 13 H88 C100 13 112 18 112 34 V86 Z" fill="#d8dce8" stroke="${L}" stroke-width="3.600" stroke-linejoin="round"/><path d="M8 52 H112" stroke="${L}" stroke-width="2.600"/><path d="M38 80 V38 C38 24 82 24 82 38 V80 Z" fill="#34303c" stroke="${L}" stroke-width="3"/><g class="door" style="transform-origin:38px 50px"><path d="M38 80 V38 C38 24 82 24 82 38 V80 Z M49 80 V29 M60 80 V27 M71 80 V29 M38 46 H82 M38 62 H82" fill="none" stroke="#a8acc0" stroke-width="3.600"/></g><path d="M20 66 h8 M92 66 h8 M20 74 h8 M92 74 h8" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`), b.mid.x + width * 0.060, b.mid.y + height * 0.060, size, size * 0.750);
    box.style.zIndex = '7';
    track(box, [[enters + 200, { y: -b.view.height * 0.800 }, IN], [sees - 60, { y: 0 }, OUT], [sees + 40, { sy: 0.900 }, SOFT], [sees + 160, { sy: 1 }], ...range(4, (one): Key => [still + 200 + one * 330, { r: one % 2 ? 4 : -4 }, SOFT]), [leaves - 100, { r: 0 }], [leaves + 250, { y: 0 }, IN], [5500, { y: -b.view.height }]]);
    box.querySelector('.door')!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.200)' }], { delay: still + 100, duration: 500, easing: 'ease-in-out', fill: 'both' });
    const shapes = [
      { spot: sofa, up: 0.150, wide: 0.330 }, { spot: shelf, up: -0.300 * 1, wide: 0.320 }, { spot: curtain, up: 0, wide: 0.220 }, { spot: plant, up: 0.200, wide: 0.180 },
    ];
    const colors = [0, 1, 2, 4, 6];
    for (const [index, tile] of b.tiles.entries()) {
      const own = b.random();
      const { fur, line } = catCoat(colors[Math.floor(own * 50) % 5]!);
      const face = cover(tile, `inset:0;background:${fur};overflow:visible;border-radius:4px;box-shadow:inset 0 0 0 1px ${line}`, `<svg viewBox="0 0 40 40" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"><path d="M3 5 L5 -7 L16 2 Z M37 5 L35 -7 L24 2 Z" fill="${fur}" stroke="${line}" stroke-width="1.800" stroke-linejoin="round"/><circle cx="12" cy="17" r="5" fill="#fff" stroke="${line}" stroke-width="1.800"/><circle cx="28" cy="17" r="5" fill="#fff" stroke="${line}" stroke-width="1.800"/><circle cx="12" cy="17" r="2" fill="#17120f"/><circle cx="28" cy="17" r="2" fill="#17120f"/><path d="M17 29 h6" stroke="${line}" stroke-width="2.600" stroke-linecap="round"/></svg>`);
      track(face, [[sees - 150 + own * 100, { o: 0 }], [sees + own * 100, { o: 1 }]]);
      const { spot, up, wide } = shapes.map((one) => ({ ...one, far: Math.hypot(tile.x - one.spot.x, tile.y - one.spot.y) / one.spot.w })).sort((one, two) => one.far - two.far)[0]!;
      const at = hides + own * 900;
      const to = { x: spot.x + (((index * 0.618) % 1) - 0.500) * spot.w * wide * 2 - tile.x, y: spot.y + up * spot.h + (((index * 0.755) % 1) - 0.500) * spot.h * 0.300 - tile.y };
      const high = spot === shelf;
      track(tile.el, [[sees, { y: 0 }, OUT], [sees + 130, { y: -b.size * 0.600 }, IN], [sees + 260, { y: 0 }], [at, { x: 0, y: 0, r: 0 }, OUT], [at + 260, { x: to.x * 0.500, y: to.y * 0.500 - b.size * 1.500, r: own * 20 - 10 }, IN], [at + 480, { x: to.x, y: high ? to.y - spot.h * 0.400 : to.y, s: 0.420 }], [at + 500, { o: own < (high ? 0.300 : 0) ? 1 : 0 }], [leaves + 500, { s: 0.420 }], [leaves + 700, { o: 0 }]]);
    }
    // All but one tail.
    const { fur, line } = catCoat(0);
    const tail = b.prop(svg('0 0 60 30', `<path d="M58 22 C40 26 30 22 24 14 C18 6 8 8 6 16" fill="none" stroke="${line}" stroke-width="9" stroke-linecap="round"/><path d="M58 22 C40 26 30 22 24 14 C18 6 8 8 6 16" fill="none" stroke="${fur}" stroke-width="5.600" stroke-linecap="round"/>`), sofa.x + sofa.w * 0.600, sofa.y + sofa.h * 0.340, width * 0.240, width * 0.120);
    tail.firstElementChild!.setAttribute('style', 'transform:scaleX(-1)');
    tail.style.zIndex = '4';
    tail.style.transformOrigin = '0 70%';
    track(tail, [[still - 700, { x: -sofa.w * 0.300, o: 0 }], [still - 699, { o: 1 }, OUT], [still - 400, { x: 0 }], ...range(7, (one): Key => [still + one * 190, { r: one % 2 ? 9 : -9 }, SOFT]), [still + 1330, { r: 0 }, IN], [still + 1430, { x: -sofa.w * 0.350 }], [still + 1440, { o: 0 }]]);
    b.say('thud', sees - 60);
    b.voice('meow5', sees + 60, 1.100, 0.700);
    b.say('scuttle', hides, hides + 400, hides + 800);
    b.say('squeak', still + 150);
    b.voice('meow4', still + 700, 0.800, 0.300);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#d4ecec, #f0f8f4)');
    p.prop('', mid, w, h * 0.130).style.background = 'repeating-linear-gradient(90deg, #a8c8c4 0 60px, #b8d4d0 60px 120px)';
    const S = `stroke="${L}" stroke-width="2.800" stroke-linejoin="round" stroke-linecap="round"`;
    const span = Math.min(w * 0.980, h * 1.300);
    p.prop(svg('0 0 80 100', `<path d="M4 4 H76 V96 H4 Z" fill="#fff" ${S}/><path d="M40 16 C48 16 52 22 50 28 H30 C28 22 32 16 40 16 Z M24 32 L22 24 M56 32 L58 24" fill="${L}"/><path d="M20 46 h12 M44 46 h16 M18 58 h18 M46 58 h12 M20 70 h9 M38 70 h22 M18 82 h26 M54 82 h6" stroke="#5c7c9c" stroke-width="4.600" stroke-linecap="round"/>`), mid - span * (phone ? 0.330 : 0.370), h * 0.190, h * 0.238, p.floor - h * 0.560);
    p.prop(svg('0 0 100 70', `<path d="M4 20 H96 V66 H4 Z" fill="#e4f4f4" ${S}/><path d="M50 20 V66" ${S}/><path d="M50 4 V16 M44 10 H56" stroke="#e8504c" stroke-width="5" stroke-linecap="round"/><path d="M14 58 V42 h9 V58 M28 58 V36 h8 V58 M60 58 V46 h10 V58 M76 58 V38 h9 V58" fill="#8cc4dc" ${S}/>`), mid + span * (phone ? 0.310 : 0.360), h * 0.260, h * 0.182, p.floor - h * 0.580);
    // The table has a scale in it, and an opinion.
    const tableTop = p.floor - h * 0.260;
    p.prop(`<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path d="M86 20 H114 V88 H86 Z M60 88 H140 V98 H60 Z" fill="#8c9cac" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M4 4 H196 V20 H4 Z" fill="#dce4ec" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`, mid, h * 0.620, h * 0.240, p.floor - h * 0.020).style.zIndex = '2';
    const dial = p.prop(svg('0 0 60 60', `<circle cx="30" cy="30" r="26" fill="#fff" ${S}/><path d="M30 9 V14 M51 30 H46 M9 30 H14 M45 15 L42 18 M15 15 L18 18" stroke="${L}" stroke-width="2.600" stroke-linecap="round"/><path class="needle" d="M30 34 V13" stroke="#e8504c" stroke-width="3.400" stroke-linecap="round" style="transform-origin:30px 30px"/><circle cx="30" cy="30" r="3.400" fill="${L}"/>`), mid, h * 0.130, h * 0.130, p.floor - h * 0.090);
    dial.style.zIndex = '3';
    dial.querySelector('.needle')!.animate([{ transform: 'rotate(-120deg)', offset: 0 }, { transform: 'rotate(-120deg)', offset: 0.090, easing: 'ease-out' }, { transform: 'rotate(100deg)', offset: 0.120, easing: 'ease-in-out' }, { transform: 'rotate(10deg)', offset: 0.150, easing: 'ease-in-out' }, { transform: 'rotate(60deg)', offset: 0.180, easing: 'ease-in-out' }, { transform: 'rotate(38deg)', offset: 0.210 }, { transform: 'rotate(38deg)', offset: 1 }], { duration: 10000, fill: 'both' });
    const tall = h * 0.400;
    const [lands, listens, praised, coned, crowned] = [900, 2700, 4700, 6000, 7400];
    const patient = (mood: 'calm' | 'happy' | 'scared', ears: 'up' | 'flat', from: number, to: number, keys: readonly Key[]) => { const cat = p.prop(catSitSvg(5, mood, ears), mid, tall * 0.780, tall, tableTop + h * 0.010); cat.style.zIndex = '4'; track(cat, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); return cat; };
    patient('scared', 'flat', 200, listens - 200, [[202, { y: -h * 0.700 }, IN], [lands, { y: 0 }, OUT], [lands + 120, { sy: 0.820, sx: 1.120 }, SOFT], [lands + 320, { sy: 1, sx: 1 }], ...range(12, (one): Key => [lands + 500 + one * 80, { x: one % 2 ? 3 : -3 }]), [listens - 220, { x: 0 }]]);
    patient('calm', 'flat', listens - 200, praised, [[listens + 200, { r: 0 }, SOFT], [listens + 500, { r: -7 }], ...range(4, (one): Key => [listens + 700 + one * 300, { sx: one % 2 ? 1 : 1.050 }, SOFT])]);
    patient('happy', 'up', praised, coned + 200, [[praised + 2, { sy: 1 }, SOFT], ...range(4, (one): Key => [praised + 200 + one * 250, { r: one % 2 ? 5 : -5, sy: one % 2 ? 0.960 : 1.020 }, SOFT])]);
    patient('calm', 'flat', coned + 200, crowned, [[coned + 210, { sy: 1 }, SOFT], [coned + 600, { sy: 0.940 }, SOFT], [crowned - 200, { sy: 0.940 }]]);
    patient('happy', 'up', crowned, 99999, [[crowned + 2, { sy: 0.940 }, OUT], [crowned + 260, { sy: 1.080 }, SOFT], [crowned + 500, { sy: 1.040 }], ...range(4, (one): Key => [crowned + 800 + one * 420, { r: one % 2 ? 4 : -4 }, SOFT])]);
    // The doctor: glasses, cold paws, a very good listener.
    const drTall = h * 0.470;
    const drX = mid + (phone ? w * 0.280 : h * 0.430);
    const sleeves = { ...catCoat(1), fur: '#fff', line: L };
    const dress = `<path d="M14 31 C5 40 3 54 5 63 H45 C47 54 45 40 36 31 C30 38 20 38 14 31 Z" fill="#fff" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><path d="M25 38 V62 M17 36 L25 46 L33 36" fill="none" stroke="${L}" stroke-width="1.500"/>`;
    const glasses = `<circle cx="19" cy="19" r="5.600" fill="#fff" fill-opacity="0.350" stroke="${L}" stroke-width="1.600"/><circle cx="31" cy="19" r="5.600" fill="#fff" fill-opacity="0.350" stroke="${L}" stroke-width="1.600"/><path d="M24.600 19 h0.800" stroke="${L}" stroke-width="1.600"/>`;
    const doctor = (paw: readonly [number, number], thing: string, mood: 'calm' | 'happy' = 'happy') => catSitSvg(1, mood, 'up', { front: 'none', tail: false }).replace('<svg ', '<svg overflow="visible" ').replace(/<\/svg>$/, `${dress}${glasses}${catHold(sleeves, '', [[1, [42, 50]]])}${catHold(sleeves, thing, [[-1, paw]])}</svg>`);
    const scope = '<path d="M17 24 C10 34 12 44 0 41 C-8 39 -12 40 -14 38" fill="none" stroke="#34507c" stroke-width="2.600" stroke-linecap="round"/><circle cx="-15" cy="38" r="4.600" fill="#c8d0dc" stroke="#2c2434" stroke-width="1.700"/>';
    const at = (html: string, from: number, to: number, keys: readonly Key[]) => { const one = p.prop(html, drX, drTall * 0.780, drTall, p.floor - h * 0.030); one.style.zIndex = '5'; track(one, [[from, { o: from ? 0 : 1 }], [from + 1, { o: 1 }], ...keys, ...(to < 10000 ? [[to, { o: 1 }] as Key, [to + 1, { o: 0 }] as Key] : [])]); };
    at(doctor([8, 48], ''), 0, listens, [[1300, { r: 0 }, SOFT], [1700, { r: -7 }, SOFT], [2300, { r: 3 }]]);
    at(doctor([-9, 38], scope, 'happy'), listens, praised, [[listens + 2, { x: h * 0.020, r: 0 }, SOFT], [listens + 400, { x: -h * 0.030, r: -5 }], [praised - 300, { x: -h * 0.030 }, SOFT], [praised - 10, { x: 0, r: 0 }]]);
    at(doctor([-9, 15], ''), praised, coned - 200, range(5, (one): Key => [praised + 100 + one * 220, { r: one % 2 ? -5 : -1, x: -h * 0.030 }, SOFT]));
    at(doctor([8, 48], ''), coned - 200, 99999, [[crowned, { r: 0, y: 0 }, SOFT], [crowned + 500, { r: -9, y: h * 0.020 }, SOFT], [crowned + 1200, { r: -9 }, SOFT], [crowned + 1600, { r: 0, y: 0 }]]);
    for (const one of range(5, (index) => index)) { const beatAt = listens + 700 + one * 300; const heart = p.prop(svg('0 0 24 22', `<path d="M12 21 C-2 12 0 1 7 1 C10 1 12 4 12 6 C12 4 14 1 17 1 C24 1 26 12 12 21 Z" fill="#ff6c8c" stroke="${L}" stroke-width="1.600"/>`), mid + h * 0.050, h * 0.055, h * 0.050, tableTop - tall * 0.350); heart.style.zIndex = '6'; track(heart, [[beatAt, { s: 0.300, o: 0 }], [beatAt + 80, { s: 1.200, o: 1 }, OUT], [beatAt + 800, { y: -h * 0.200, x: (one % 2 ? 1 : -1) * h * 0.030, o: 0 }]]); }
    // The cone. For three seconds it is a disgrace; and then somebody bows.
    const cone = (front: boolean) => svg('0 0 100 90', front ? `<path d="M6 16 C20 36 80 36 94 16 L66 78 C58 84 42 84 34 78 Z" fill="#e4f4ff" fill-opacity="0.780" stroke="${L}" stroke-width="2.800" stroke-linejoin="round"/><path d="M24 30 L42 78 M76 30 L58 78" stroke="#8cb4d0" stroke-width="2.600"/>` : `<path d="M6 16 C20 -4 80 -4 94 16 L66 78 H34 Z" fill="#c8e0f4" stroke="${L}" stroke-width="2.800" stroke-linejoin="round"/>`);
    for (const front of [false, true]) { const part = p.prop(cone(front), mid, tall * 0.960, tall * 0.864, tableTop - tall * 0.260); part.style.zIndex = front ? '5' : '3'; track(part, [[coned - 500, { y: -h * 0.700, o: 0 }], [coned - 499, { o: 1 }, IN], [coned, { y: 0 }, OUT], [coned + 110, { sy: 0.880 }, SOFT], [coned + 260, { sy: 1 }], [crowned, { r: 0, y: 0 }, OUT], [crowned + 260, { y: -tall * 0.060 }, SOFT], [crowned + 500, { y: -tall * 0.030 }], ...range(4, (one): Key => [crowned + 800 + one * 420, { r: one % 2 ? 4 : -4 }, SOFT])]); }
    const points = p.prop(svg('0 0 100 40', `${[[8, 22], [27, 30], [50, 33], [73, 30], [92, 22]].map(([x, y], one) => `<path d="M${x! - 6} ${y} L${x} ${y! - 21} L${x! + 6} ${y} Z" fill="#ffd84c" stroke="${L}" stroke-width="1.800" stroke-linejoin="round"/><circle cx="${x}" cy="${y! - 20}" r="3.400" fill="${['#e8504c', '#5cc4e8', '#ff6c8c', '#5cc4e8', '#e8504c'][one]!}" stroke="${L}" stroke-width="1.400"/>`).join('')}<path d="M4 20 C20 40 80 40 96 20" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M4 20 C20 40 80 40 96 20" fill="none" stroke="#ffd84c" stroke-width="4" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), mid, tall * 0.960, tall * 0.384, tableTop - tall * 0.860);
    points.style.zIndex = '6';
    track(points, [[crowned, { y: -h * 0.100, o: 0 }], [crowned + 1, { o: 0 }, OUT], [crowned + 300, { y: -tall * 0.050, o: 1 }, SOFT], [crowned + 500, { y: -tall * 0.030 }], ...range(4, (one): Key => [crowned + 800 + one * 420, { r: one % 2 ? 4 : -4 }, SOFT])]);
    p.say('thud', lands);
    p.voice('meow5', lands + 100, 1);
    p.say('clank', lands + 200);
    p.say('drum-low', ...range(5, (one) => listens + 700 + one * 300));
    p.voice('purr', praised + 100);
    p.say('pop', coned);
    p.voice('meow4', coned + 350, 0.750, 0.500);
    p.say('trumpet', crowned);
    p.voice('trill1', crowned + 900);
  }],
  show: { shapes: ['heart', 'paw', 'star'], colors: ['#ff6c8c', '#ffd84c', '#8cc4dc', '#fff'] },
};
export default day;
