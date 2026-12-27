/** Travel and Tourism Day: a map unfolds under the board, and folds up wrong with the tiles inside; a tour bus of cats stops for a photo of a very ordinary bench, who is moved. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catFace, catHold, catSitSvg } from '../../ui/pets';

const PARTS = [
  '<path d="M0 0 H50 V200 H0 Z" fill="#dcecc0"/><path d="M0 30 C20 40 30 70 50 74 V110 C30 104 14 90 0 92 Z" fill="#a8d8f0"/><path d="M8 0 C14 30 40 40 50 44 M0 150 C20 146 30 170 50 166" fill="none" stroke="#f0a040" stroke-width="3"/><path d="M14 124 l8 -14 l8 14 Z M26 130 l7 -12 l7 12 Z" fill="#8a9a6c"/>',
  '<path d="M0 0 H50 V200 H0 Z" fill="#e8f0cc"/><path d="M0 74 C16 80 36 60 50 66 V96 C34 90 18 114 0 110 Z" fill="#a8d8f0"/><path d="M0 44 C20 50 30 30 50 34 M0 166 C20 160 34 130 50 136" fill="none" stroke="#f0a040" stroke-width="3"/><path d="M20 180 h14 v10 h-14 Z M24 176 l3 -8 l3 8 Z" fill="#c86c5c"/><circle cx="26" cy="20" r="3.500" fill="#e0304c"/>',
  '<path d="M0 0 H50 V200 H0 Z" fill="#dcecc0"/><path d="M0 66 C20 74 30 130 50 140 V170 C26 160 16 100 0 96 Z" fill="#a8d8f0"/><path d="M0 34 C20 38 34 90 50 94 M0 136 C14 142 10 180 16 200" fill="none" stroke="#f0a040" stroke-width="3"/><g fill="#7ab46c"><circle cx="34" cy="26" r="6"/><circle cx="42" cy="34" r="6"/><circle cx="30" cy="38" r="5"/></g>',
  '<path d="M0 0 H50 V200 H0 Z" fill="#e8f0cc"/><path d="M0 140 C14 146 30 200 50 200 H20 C10 190 4 176 0 170 Z" fill="#a8d8f0"/><path d="M0 94 C20 98 30 60 50 56" fill="none" stroke="#f0a040" stroke-width="3"/><path d="M26 22 L31 34 L43 34 L33 42 L37 54 L26 46 L15 54 L19 42 L9 34 L21 34 Z" fill="none" stroke="#5c7a9a" stroke-width="2.200"/><path d="M22 120 l10 10 M32 120 l-10 10" stroke="#e0304c" stroke-width="4"/>',
];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, width, height } = b.box;
    const count = 4;
    const lane = width / count;
    const piece = (index: number, under: boolean) => {
      const one = b.prop(`<svg viewBox="0 0 50 200" preserveAspectRatio="none" aria-hidden="true">${PARTS[index]}<path d="M0 0 H50 V200 H0 Z" fill="${index % 2 ? '#00000012' : '#ffffff22'}" stroke="#8a8a6a" stroke-width="1"/></svg>`, left + (index + 0.5) * lane, b.mid.y, lane + 1, height * 1.100, under);
      return one;
    };
    const fold = 2250;
    // Wrong is every way but one. This is the way it goes: 2 on 1, 0 on 2, 3 across them, and all of it squashed.
    const goes = [{ x: 1.5, r: -9, at: fold + 480, y: 0.05 }, { x: 0.5, r: 4, at: fold, y: 0 }, { x: -0.5, r: 13, at: fold, y: -0.040 }, { x: -1.500, r: 82, at: fold + 960, y: 0.02 }];
    const squash = fold + 1700;
    const path = (index: number, dx: number, dy: number, shade: boolean): Key[] => {
      const { x, r, at, y } = goes[index]!;
      const rad = (r * Math.PI) / 180;
      // A piece turns about its own middle, and what lies on it goes with it.
      const goal = { x: x * lane + dx * Math.cos(rad) * 0.9 - dy * Math.sin(rad) * 0.55 - dx, y: y * height + dx * Math.sin(rad) + dy * Math.cos(rad) * 0.55 - dy };
      const lift = index % 2 ? 1 : -1;
      return [[at, { x: 0, y: 0 }, IN], [at + 240, { x: goal.x * 0.5, y: goal.y * 0.5 - height * 0.030, r: r / 2, sx: 0.200 }, OUT], [at + 460, { ...goal, r, sx: shade ? 0.9 : 1, sy: shade ? 0.55 : 1, s: shade ? 1 : 0.62 }], [squash - 200 + index * 20, {}, SOFT], [squash, { x: goal.x + lift * lane * 0.080, r: r + lift * 5 }]];
    };
    for (const index of range(count, (one) => one)) {
      const map = piece(index, true);
      const open = 350 + Math.abs(index - 1.500) * 260;
      map.style.transformOrigin = index < 2 ? '100% 50%' : '0 50%';
      const show = piece(index, false);
      show.style.zIndex = String(4 + index);
      track(map, [[open, { sx: 0 }, OUT], [open + 420, { sx: 1 }], [goes[index]!.at, { o: 1 }], [goes[index]!.at + 1, { o: 0 }]]);
      const last = squash + 1;
      track(show, [[goes[index]!.at - 1, { o: 0 }], [goes[index]!.at, { o: 1 }], ...path(index, 0, 0, true).slice(1), [last + 60, { o: 1 }], [last + 61, { o: 0 }]]);
      b.say('swish', open, goes[index]!.at + 60);
    }
    for (const tile of b.tiles) {
      const index = Math.min(count - 1, Math.floor((tile.x - left) / lane));
      const dx = tile.x - (left + (index + 0.5) * lane);
      track(tile.el, [[800, { s: 1 }, SOFT], [1100, { s: 0.940 }, SOFT], [1400, { s: 1 }], ...path(index, dx, tile.dy, false), [squash + 60, { o: 1 }], [squash + 61, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    // The result. It is not flat, and it was never this thick.
    const lump = Math.min(width * 0.6, 220);
    const parcel = b.prop(svg('0 0 120 110', '<path d="M12 24 L70 8 L112 30 L104 88 L58 104 L8 84 Z" fill="#dcecc0" stroke="#6a6a4a" stroke-width="2.400" stroke-linejoin="round"/><path d="M12 24 L60 40 L112 30 M60 40 L58 104" fill="none" stroke="#6a6a4a" stroke-width="2"/><path d="M16 50 C34 56 44 70 58 70 V86 C40 84 30 70 13 66 Z" fill="#a8d8f0"/><path d="M62 58 C80 50 92 66 108 54" fill="none" stroke="#f0a040" stroke-width="3.400"/><path d="M70 8 L92 -8 L104 14 L112 30 Z" fill="#e8f0cc" stroke="#6a6a4a" stroke-width="2.200" stroke-linejoin="round"/><path d="M8 84 L-10 78 L4 60 Z" fill="#e8f0cc" stroke="#6a6a4a" stroke-width="2.200" stroke-linejoin="round"/><g fill="#7c6c58" stroke="#4a3e30" stroke-width="1.400"><path d="M100 80 h12 v12 h-12 Z M40 96 h11 v11 h-11 Z M18 16 h10 v10 h-10 Z" transform="rotate(6 60 60)"/></g>'), b.mid.x, b.mid.y, lump, lump * 0.917);
    parcel.style.zIndex = '9';
    parcel.style.transformOrigin = '50% 100%';
    track(parcel, [[squash + 30, { s: 1.200, o: 0 }], [squash + 60, { o: 1 }, OUT], [squash + 200, { s: 1, sy: 0.7 }, OUT], [squash + 330, { sy: 1.200 }, IN], [squash + 480, { sy: 0.6, sx: 1.150 }, OUT], [squash + 680, { sy: 1.050, sx: 1 }], [squash + 760, { sy: 1 }], [squash + 860, {}, IN], [squash + 1400, { x: b.view.width, y: -height * 0.1, r: 160 }]]);
    b.say('stamp', squash + 190, squash + 480);
    b.say('whoosh', squash + 900);
  }],
  win: [9900, (p) => {
    p.sky('linear-gradient(#a4dcf6, #e8f6ee)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.prop('<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 V40 C80 16 170 44 250 28 C310 16 360 34 400 24 V100 Z" fill="#a4d48c"/><path d="M0 100 V62 C110 46 260 66 400 54 V100 Z" fill="#86c070"/></svg>', mid, w, h * 0.44);
    p.prop('', mid, w, h * 0.15).style.background = 'linear-gradient(#a8a8ac, #88888e)';
    p.prop('', mid, w, h * 0.012, p.floor - h * 0.065).style.background = 'repeating-linear-gradient(90deg, #fff 0 34px, transparent 34px 70px)';
    // The bench. There is nothing to be said about it.
    const wide = Math.min(w * 0.42, h * 0.44);
    const benchX = phone ? w * 0.74 : mid + h * 0.42;
    const benchFoot = p.floor - h * 0.17;
    const planks = '<path d="M14 70 V94 M86 70 V94 M10 60 L14 30 M90 60 L86 30" stroke="#3a4454" stroke-width="5" stroke-linecap="round"/><path d="M10 26 H90 V35 H10 Z M9 40 H91 V49 H9 Z M4 60 H96 V69 H4 Z" fill="#b8804c" stroke="#4a2c14" stroke-width="2.200" stroke-linejoin="round"/>';
    const bench = p.prop(svg('0 0 100 96', planks), benchX, wide, wide * 0.96, benchFoot);
    const FACE = (glad: boolean) => svg('0 0 100 96', `<circle cx="36" cy="37" r="4.600" fill="#fff" stroke="#2c1a0c" stroke-width="1.600"/><circle cx="64" cy="37" r="4.600" fill="#fff" stroke="#2c1a0c" stroke-width="1.600"/><circle cx="36" cy="37.500" r="2.300" fill="#17120f"/><circle cx="64" cy="37.500" r="2.300" fill="#17120f"/>${glad ? '<ellipse cx="27" cy="44" rx="6" ry="3" fill="#ff8a8a" opacity="0.800"/><ellipse cx="73" cy="44" rx="6" ry="3" fill="#ff8a8a" opacity="0.800"/><path d="M41 42 Q50 52 59 42" fill="none" stroke="#2c1a0c" stroke-width="2.600" stroke-linecap="round"/><path class="tear" d="M66 42 C69 46 69 49 66 50 C63 49 63 46 66 42 Z" fill="#8ad0f0" stroke="#2c6a8c" stroke-width="1"/>' : '<path d="M45 45 H55" stroke="#2c1a0c" stroke-width="2.400" stroke-linecap="round"/>'}`);
    const [stops, clicks] = [1900, 3500];
    const wakes = clicks + 500;
    const eyes = p.prop(FACE(false), benchX, wide, wide * 0.96, benchFoot);
    const glad = p.prop(FACE(true), benchX, wide, wide * 0.96, benchFoot);
    const melts = clicks + 1900;
    track(eyes, [[wakes, { o: 0 }], [wakes + 120, { o: 1 }], [melts, {}], [melts + 1, { o: 0 }]]);
    const joy: Key[] = [[melts + 200, { r: 0, sy: 1 }], ...range(5, (one): Key => [melts + 450 + one * 260, { r: one % 2 ? 1.800 : -1.800 }, SOFT]), [melts + 1900, { r: 0 }, SOFT], [melts + 2300, { sy: 1.060 }, SOFT], [melts + 2700, { sy: 1 }]];
    track(glad, [[melts, { o: 0 }], [melts + 1, { o: 1 }], ...joy]);
    track(bench, joy);
    const tear = glad.querySelector<SVGPathElement>('.tear')!;
    tear.animate([{ transform: 'translateY(0)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.25 }, { transform: 'translateY(26px)', opacity: 1, offset: 0.9 }, { transform: 'translateY(28px)', opacity: 0 }], { delay: melts + 700, duration: 1500, fill: 'both' });
    // The bus: it comes, it leans, they are all at the windows.
    const bus = Math.min(w * 0.92, h * 0.95);
    const tall = bus * 0.46;
    const busX = phone ? w * 0.34 : mid - h * 0.42;
    const paints = [0, 3, 5, 1];
    const windows = paints.map((paint, index) => `<path d="M${14 + index * 38} 14 h32 v28 h-32 Z" fill="#dff4fc" stroke="#1c3c58" stroke-width="2.200"/><g class="head">${catFace(30 + index * 38, 32, 11, catCoat(paint), 'happy')}</g>`).join('');
    const coach = p.prop(svg('0 0 200 92', `<path d="M6 78 V16 C6 6 12 4 20 4 H172 C184 4 188 12 190 30 L196 52 V78 Z" fill="#f0a83c" stroke="#5c3808" stroke-width="3" stroke-linejoin="round"/><path d="M6 50 H196 V58 H6 Z" fill="#fff6dc"/>${windows}<path d="M168 14 H178 C182 18 184 30 187 42 H168 Z" fill="#dff4fc" stroke="#1c3c58" stroke-width="2.200"/><path d="M20 4 V-4 H150 V4" fill="none" stroke="#5c3808" stroke-width="2.600"/><g stroke="#3a2010" stroke-width="2"><path d="M34 3 V-10 H58 V3 Z" fill="#a8583c"/><path d="M64 3 V-6 H92 V3 Z" fill="#5c8a6c"/><path d="M100 3 V-13 H120 V3 Z" fill="#6a6ab0"/></g><circle cx="190" cy="64" r="4" fill="#fff3a8" stroke="#5c3808" stroke-width="1.600"/><g class="wheel"><circle cx="46" cy="78" r="13" fill="#2c3038" stroke="#101318" stroke-width="2"/><circle cx="46" cy="78" r="5.500" fill="#c4ccd4"/><path d="M46 73 V83 M41 78 H51" stroke="#5c6470" stroke-width="1.800"/></g><g class="wheel"><circle cx="154" cy="78" r="13" fill="#2c3038" stroke="#101318" stroke-width="2"/><circle cx="154" cy="78" r="5.500" fill="#c4ccd4"/><path d="M154 73 V83 M149 78 H159" stroke="#5c6470" stroke-width="1.800"/></g>`), busX, bus, tall, p.floor - h * 0.050);
    const leaves = 7900;
    track(coach, [[300, { x: -bus * 1.300 }, OUT], [stops, { x: 0, r: 0 }], [stops + 90, { r: 1.500 }, SOFT], [stops + 320, { r: 0 }], [leaves, { x: 0 }, IN], [9700, { x: w + bus }]]);
    for (const [index, wheel] of [...coach.querySelectorAll<SVGGElement>('.wheel')].entries()) {
      wheel.style.transformOrigin = `${index ? 154 : 46}px 78px`;
      track(wheel, [[300, { r: -900 }, OUT], [stops, { r: 0 }], [leaves, {}, IN], [9700, { r: 1100 }]]);
    }
    // Cameras up, at the windows' foot; and a storm of light for it.
    const size = Math.min(h * 0.27, w * 0.26);
    const guests = phone ? 2 : 3;
    for (const index of range(guests, (one) => one)) {
      const paint = [2, 4, 6][index]!;
      const x = benchX - wide * (0.62 + index * 0.4);
      const CAMERA = '<path d="M14 36 H20 L22 32 H28 L30 36 H36 V50 H14 Z" fill="#3a3e4c" stroke="#14161c" stroke-width="1.500" stroke-linejoin="round"/><circle cx="25" cy="43" r="5" fill="#8ab4d8" stroke="#14161c" stroke-width="1.500"/><circle cx="23.500" cy="41.500" r="1.500" fill="#fff"/>';
      const cat = p.prop(catSitSvg(paint, 'happy', 'up', { front: 'none' }).replace(/<\/svg>$/, `<path d="M8 12 C14 15 36 15 42 12 C38 8 36 8 35 8 C34 -2 16 -2 15 8 C14 8 12 8 8 12 Z" fill="#fff3cc" stroke="#8a7a4c" stroke-width="1.400" stroke-linejoin="round"/>${catHold(catCoat(paint), CAMERA, [[-1, [15, 45]], [1, [35, 45]]])}</svg>`), x, size * 0.780, size, p.floor - h * (0.100 - index * 0.022));
      const off = stops + 250 + index * 160;
      track(cat, [[off, { y: h * 0.050, s: 0.7, o: 0 }], [off + 10, { o: 1 }, OUT], [off + 260, { y: -h * 0.060, s: 1 }, IN], [off + 450, { y: 0 }], ...range(4, (one): Key[] => [[clicks + index * 90 + one * 480, { y: 0 }, OUT], [clicks + index * 90 + one * 480 + 90, { y: -h * 0.012 }], [clicks + index * 90 + one * 480 + 200, { y: 0 }]]).flat(), [leaves - 700 + index * 80, { s: 1, y: 0 }, OUT], [leaves - 450 + index * 80, { y: -h * 0.050 }, IN], [leaves - 250 + index * 80, { y: 0, s: 0.7 }], [leaves - 240 + index * 80, { o: 0 }]]);
      for (const one of range(4, (step) => step)) {
        const at = clicks + index * 90 + one * 480;
        const flash = p.prop(svg('0 0 100 100', '<path d="M50 0 L58 38 L100 50 L58 62 L50 100 L42 62 L0 50 L42 38 Z" fill="#fff"/>'), x + size * 0.050, size * 0.9, size * 0.9, p.floor - h * (0.100 - index * 0.022) + size * 0.1);
        flash.style.transformOrigin = '50% 50%';
        track(flash, [[at, { s: 0.200, o: 0 }], [at + 20, { o: 1 }], [at + 130, { s: 1.200, r: 30 }], [at + 200, { o: 0 }]]);
      }
    }
    for (const index of range(3, (one) => one)) {
      const love = p.prop(svg('0 0 30 28', '<path d="M15 27 C0 16 1 3 9 2 C13 2 15 6 15 8 C15 6 17 2 21 2 C29 3 30 16 15 27 Z" fill="#ff7a90" stroke="#8a2c44" stroke-width="1.800"/>'), benchX + (index - 1) * wide * 0.3, h * 0.060, h * 0.056, benchFoot - wide * 0.78);
      const at = melts + 600 + index * 260;
      track(love, [[at, { s: 0, o: 0 }], [at + 10, { o: 1 }, OUT], [at + 300, { s: 1.100 }, SOFT], [at + 1500, { y: -h * 0.140, s: 0.9, o: 0 }]]);
    }
    p.say('burner', 400);
    p.say('horn', 1400);
    p.say('squeak', stops - 80);
    p.say('hop', stops + 450, stops + 620);
    p.say('shutter', ...range(4, (one) => clicks + one * 480), clicks + 270, clicks + 750);
    p.voice('meow2', clicks - 500, 1.200);
    p.voice('trill1', melts + 300, 0.800);
    p.say('burner', leaves);
  }],
  show: { shapes: ['heart', 'star', 'paper'], colors: ['#f0a83c', '#ff7a90', '#a8d8f0', '#86c070'] },
};
export default day;
