/** Labor Day: a whistle blows, cards are punched, and the tiles go home; a town holds still, a crane, a loom, a tram, and the hands that ran them wave from hammocks. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHeadSvg } from '../../ui/pets';

const L = '#30343c';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const CAPS = ['#5c7cac', '#b4644c', '#6c8c5c', '#c49c44'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { left, right, width, height } = b.box;
    const [comes, blows, turns, marches] = [60, 700, 1250, 1500];
    // The whistle on the roof. Everything in the row under it has been listening for it since three.
    const ws = Math.min(width * 0.300, height * 0.200);
    const wx = left + ws * 0.620;
    const whistle = b.prop(svg('0 0 80 100', `<path d="M34 60 H46 V98 H34 Z" fill="#8c94a0" ${S}/><path d="M22 20 C22 4 58 4 58 20 V44 H22 Z" fill="#d4a444" ${S}/><path d="M18 50 H62 V64 H18 Z" fill="#d4a444" ${S}/><path d="M26 44 H54 V50 H26 Z" fill="#5c4424" ${S}/><path d="M62 57 H76 V72" fill="none" ${S} stroke-width="4"/>`), wx, b.mid.y - height * 0.040, ws, ws * 1.250);
    whistle.style.zIndex = '7';
    track(whistle, [[comes, { o: 0, y: ws }, OUT], [comes + 350, { o: 1, y: 0 }], ...range(9, (one): Key => [blows + one * 60, { x: one % 2 ? 2.500 : -2.500, sy: 1.080 }]), [blows + 560, { x: 0, sy: 1 }], [marches, { o: 1 }, IN], [marches + 400, { o: 0, y: ws * 0.500 }]]);
    for (const one of range(7, (index) => index)) { const puff = b.prop('<div style="position:absolute;inset:0;border-radius:50%;background:#fff;box-shadow:inset -4px -5px 0 #dce4ec"></div>', wx, b.mid.y - height * 0.040 - ws * 0.120, ws * 0.420); puff.style.zIndex = '8'; const at = blows + one * 70; const side = one % 2 ? 1 : -1; track(puff, [[at, { o: 0, s: 0.300, x: side * ws * 0.200 }], [at + 40, { o: 0.950 }, OUT], [at + 700, { x: side * ws * (0.500 + one * 0.080), y: -ws * (0.250 + (one % 3) * 0.220), s: 1.300, o: 0 }]]); }
    // The clock by the gate, with a slot for the card. Each of them is punched on the way past, and is then nobody's.
    const cw = Math.min(width * 0.220, b.view.width * 0.200, 110);
    const gate = Math.min(right - cw * 0.300, b.view.width - cw * 0.550);
    const clock = b.prop(`<svg viewBox="0 0 100 300" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M6 4 H94 V298 H6 Z" fill="#94603c" stroke="${L}" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M14 100 H86 V290 H14 Z" fill="#7c4c30" stroke="${L}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><svg viewBox="0 0 100 100" style="position:absolute;left:8%;top:2%;width:84%" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#fff8e8" ${S} stroke-width="5"/>${range(12, (one) => `<path d="M50 12 V20" stroke="${L}" stroke-width="4" transform="rotate(${one * 30} 50 50)"/>`).join('')}<path d="M50 50 V24" ${S} stroke-width="5" transform="rotate(0 50 50)"/><path d="M50 50 V30" ${S} stroke-width="7" transform="rotate(150 50 50)"/><circle cx="50" cy="50" r="5" fill="${L}"/></svg>`, gate, b.mid.y, cw, height * 1.020);
    clock.style.zIndex = '7';
    track(clock, [[comes, { o: 1, x: b.view.width - gate + cw }, OUT], [comes + 500, { x: 0 }], [4850, { x: 0 }, IN], [5400, { x: b.view.width - gate + cw }]]);
    const lever = b.prop(svg('0 0 60 24', `<path d="M4 8 H50 V16 H4 Z" fill="#c4ccd4" ${S}/><circle cx="50" cy="12" r="9" fill="#c4444c" ${S}/>`), gate - cw * 0.550, b.mid.y, cw * 0.600, cw * 0.240);
    lever.style.zIndex = '8';
    lever.style.transformOrigin = '100% 50%';
    const punches = 14;
    const beat = (4700 - marches) / punches;
    track(lever, [[comes, { o: 1, x: b.view.width - gate + cw }, OUT], [comes + 500, { x: 0 }], ...range(punches, (one): Key[] => [[marches + 200 + one * beat, { r: 0 }, IN], [marches + 200 + one * beat + 70, { r: -26 }, OUT], [marches + 200 + one * beat + 170, { r: 0 }]]).flat(), [4850, { x: 0 }, IN], [5400, { x: b.view.width - gate + cw }]]);
    for (const tile of b.tiles) {
      const own = b.random();
      const cap = cover(tile, 'left:8%;right:8%;top:-34%;bottom:auto;height:46%', svg('0 0 60 30', `<path d="M6 24 C6 2 46 -2 50 20 L58 26 C44 30 20 30 6 24 Z" fill="${CAPS[(tile.row + tile.col * 3) % 4]!}" ${S} stroke-width="4"/>`));
      cap.style.zIndex = '7';
      const at = blows + 100 + own * 400;
      track(cap, [[at, { o: 0, y: -b.size * 0.500 }], [at + 40, { o: 1 }, IN], [at + 200, { y: 0 }]]);
      const hole = cover(tile, 'left:34%;right:34%;top:34%;bottom:34%;border-radius:50%;background:#fff8e8;box-shadow:inset 0 0 0 2px #30343c');
      // Row by row, in step; and the bottom row was at the door already.
      const start = marches + ((b.rows - 1 - tile.row) % 3) * 90 + (tile.row % 2) * 60;
      const speed = (b.view.width - left + b.size) / 2700;
      const long = b.view.width - tile.x + b.size;
      const till = start + (b.view.width - left + b.size - (tile.x - left) * 0.150) / speed;
      const passes = start + ((gate - tile.x) / long) * (till - start);
      track(hole, [[Math.max(start, passes), { o: 0 }], [Math.max(start, passes) + 1, { o: 1 }]]);
      const steps = 14;
      track(tile.el, [[turns, { y: 0, r: 0 }, OUT], [turns + 90, { y: -b.size * 0.180 }, IN], [turns + 180, { y: 0 }], ...range(steps + 1, (one): Key => [start + ((till - start) * one) / steps, { x: (long * one) / steps, y: one % 2 ? -b.size * 0.140 : 0, r: one % 2 ? 5 : -5 }, 'linear'])]);
      tile.el.style.zIndex = String(3 + (tile.row % 2));
    }
    b.say('trumpet', blows);
    b.say('gust', blows + 50);
    b.say('stamp', ...range(punches, (one) => marches + 270 + one * beat));
    b.say('drum-low', ...range(7, (one) => marches + one * 420));
  }],
  win: [9900, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#8cc4e4, #f4e4c4 74%, #94b478 74.300%, #7ca064)');
    const [stops, slings, waves] = [2300, 3200, 4700];
    const ground = p.floor - h * 0.110;
    const x = (part: number) => (phone ? w * (0.500 + part * 0.420) : mid + h * part * 0.980);
    const back = p.prop(`<svg viewBox="0 0 400 100" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 100 V60 H30 V30 H60 V60 H84 V44 H120 V70 H150 V20 H164 V70 H196 V50 H232 V72 H258 V36 H296 V66 H318 V26 H330 V66 H362 V50 H400 V100 Z" fill="#a4bccc"/></svg>`, mid, w, h * 0.260, p.floor * 0.750);
    back.style.zIndex = '0';
    // The crane on the left: it swings its load, and is set down, and that is all it does today.
    const ch = h * (phone ? 0.720 : 0.820);
    const crane = p.prop(svg('0 0 120 200', `<path d="M52 198 V34 H72 V198 M52 60 L72 84 L52 108 L72 132 L52 156 L72 180" fill="none" stroke="${L}" stroke-width="8" stroke-linejoin="round"/><path d="M52 198 V34 H72 V198 M52 60 L72 84 L52 108 L72 132 L52 156 L72 180" fill="none" stroke="#e8b444" stroke-width="4" stroke-linejoin="round"/><path d="M44 24 H80 V48 H44 Z" fill="#e8b444" ${S}/><path d="M51 29 H66 V41 H51 Z" fill="#c4e4f4" ${S}/><path d="M38 192 H86 V199 H38 Z" fill="#8c94a0" ${S}/>`), x(phone ? -0.900 : -1.150), ch * 0.600, ch, ground);
    crane.style.zIndex = '2';
    const jib = p.prop(svg('0 0 200 90', `<path d="M4 14 H196 M4 14 L40 4 H60 L196 14" fill="none" stroke="${L}" stroke-width="8" stroke-linejoin="round"/><path d="M4 14 H196 M4 14 L40 4 H60 L196 14" fill="none" stroke="#e8b444" stroke-width="4" stroke-linejoin="round"/><g class="hook"><path d="M160 14 V52" ${S}/><path d="M160 52 C160 60 172 60 170 68 C168 76 154 76 154 66" fill="none" ${S} stroke-width="5"/></g>`).replace('<svg ', '<svg overflow="visible" '), x(phone ? -0.900 : -1.150) + ch * 0.200, ch * 0.780, ch * 0.351, ground - ch * 0.560);
    jib.style.zIndex = '2';
    jib.style.transformOrigin = '22% 18%';
    track(jib, [[0, { sx: 1, r: 0 }, SOFT], [700, { sx: 0.700 }, SOFT], [1500, { sx: 1.050 }, SOFT], [stops, { sx: 1 }]]);
    const hook = jib.querySelector<SVGGElement>('.hook')!;
    hook.style.transformOrigin = '160px 14px';
    hook.animate([{ transform: 'rotate(16deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0deg)' }], { duration: stops + 900, easing: 'ease-in-out', fill: 'both' });
    // The loom in the open door of the mill, with half a blanket in it.
    const ms = h * (phone ? 0.340 : 0.420);
    const mill = p.prop(svg('0 0 130 120', `<path d="M6 118 V46 L36 24 V46 L66 24 V46 L96 24 V46 L124 26 V118 Z" fill="#bc7458" ${S}/><path d="M24 58 H106 V118 H24 Z" fill="#4c3c3c" ${S}/><path d="M34 66 V118 M96 66 V118 M30 68 H100 M30 92 H100" stroke="#d4a474" stroke-width="5" stroke-linecap="round"/><path d="M42 68 V92 M50 68 V92 M58 68 V92 M66 68 V92 M74 68 V92 M82 68 V92 M89 68 V92" stroke="#fff4e0" stroke-width="1.500"/><path d="M40 92 H91 V114 H40 Z" fill="#5c9cac" stroke="${L}" stroke-width="2"/><path d="M40 98 H91 M40 107 H91" stroke="#f4c464" stroke-width="3"/>`), x(phone ? 0.120 : 0.050), ms * 1.083, ms, ground - h * 0.020);
    mill.style.zIndex = '1';
    const shuttle = p.prop(svg('0 0 40 16', `<path d="M2 8 C10 0 30 0 38 8 C30 16 10 16 2 8 Z" fill="#f4c464" ${S}/>`), x(phone ? 0.120 : 0.050), ms * 0.150, ms * 0.060, ground - h * 0.020 - ms * 0.300);
    shuttle.style.zIndex = '1';
    track(shuttle, [...range(9, (one): Key => [one * 250, { x: (one % 2 ? 1 : -1) * ms * 0.180 }, SOFT]), [stops, { x: 0 }]]);
    // The tram comes in on its last run, and nobody asks it for another.
    const tw = h * (phone ? 0.420 : 0.560);
    const tx = x(phone ? 0.640 : 1.060);
    const tram = p.prop(svg('0 0 160 110', `<path d="M70 20 L88 2 H60" fill="none" ${S}/><path d="M12 24 C12 16 20 16 26 16 H134 C142 16 148 18 148 24 V92 H12 Z" fill="#c4544c" ${S}/><path d="M12 62 H148 V72 H12 Z" fill="#fff0d4" stroke="${L}" stroke-width="2"/><path d="M22 28 H48 V54 H22 Z M54 28 H80 V54 H54 Z M86 28 H112 V54 H86 Z M118 28 H140 V84 H118 Z" fill="#c4e4f4" ${S}/><circle cx="42" cy="96" r="10" fill="#6c747c" ${S}/><circle cx="106" cy="96" r="10" fill="#6c747c" ${S}/>`), tx, tw, tw * 0.688, ground + h * 0.010);
    tram.style.zIndex = '3';
    track(tram, [[0, { x: w - tx + tw }, OUT], [stops, { x: 0 }, SOFT], [stops + 150, { x: -h * 0.010 }, SOFT], [stops + 350, { x: 0 }]]);
    const rail = p.prop('<svg viewBox="0 0 400 10" preserveAspectRatio="none" style="display:block;width:100%;height:100%" aria-hidden="true"><path d="M0 3 H400" stroke="#6c747c" stroke-width="4"/></svg>', mid, w, h * 0.020, ground + h * 0.020);
    rail.style.zIndex = '2';
    // And in front of it all, between what stands about, the ones who do it every other day.
    const beds = phone ? [[-0.500, 0, 0.500], [0.520, 1, 0.330]] as const : [[-0.980, 0, 0.420], [-0.030, 1, 0.340], [0.920, 4, 0.420]] as const;
    const bw = phone ? w * 0.480 : h * 0.760;
    const low = p.floor - h * 0.040;
    for (const [one, [part, paint, high]] of beds.entries()) {
      const cx = phone ? mid + w * part * 0.480 : mid + h * part;
      const tall = h * (phone ? 0.300 : 0.340);
      const foot = phone ? low - (0.500 - high) * h * 0.180 : low - (one % 2) * h * 0.020;
      const coat = catCoat(paint);
      const at = slings + one * 280;
      for (const side of [-1, 1]) { const post = p.prop(svg('0 0 16 100', `<path d="M4 4 H12 V98 H4 Z" fill="#a47850" ${S}/>`), cx + side * bw * 0.470, tall * 0.160, tall, foot); post.style.zIndex = '5'; post.style.transformOrigin = '50% 100%'; track(post, [[at - 400, { sy: 0, o: 1 }, OUT], [at - 100, { sy: 1.080 }, SOFT], [at + 50, { sy: 1 }]]); }
      const hue = ['#5c9cac', '#f4c464', '#d4746c'][one]!;
      const bed = p.prop('', cx, bw, tall, foot);
      bed.style.zIndex = '6';
      bed.style.transformOrigin = '50% 12%';
      // Behind the cloth the cat, in front of the cat the cloth; over the edge a tail, and a paw that says hello.
      bed.innerHTML = `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMin meet" overflow="visible" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><path d="M56 60 C70 32 126 30 152 54 L140 76 H66 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="3"/>${coat.mark ? `<path d="M96 40 L98 54 M110 39 L110 54 M124 42 L121 55" stroke="${coat.mark}" stroke-width="5" stroke-linecap="round"/>` : ''}<g class="ld-arm"><path d="M84 54 C82 40 74 34 68 24" fill="none" stroke="${coat.line}" stroke-width="17" stroke-linecap="round"/><path d="M84 54 C82 40 74 34 68 24" fill="none" stroke="${coat.fur}" stroke-width="12" stroke-linecap="round"/><path d="M58 12 C64 4 80 8 80 20 C80 30 66 34 59 27 C54 23 54 16 58 12 Z" fill="${coat.fur}" stroke="${coat.line}" stroke-width="2.600"/><path d="M62 9 L65 16 M70 7 L71 15 M77 11 L74 18" stroke="${coat.line}" stroke-width="2" stroke-linecap="round"/></g></svg><div style="position:absolute;left:${(bw - tall * 2) / 2 + tall * 0.500}px;top:${tall * 0.080}px;width:${tall * 0.660}px;height:${tall * 0.572}px" class="ld-head">${catHeadSvg(paint, 'happy')}</div><svg viewBox="0 0 200 100" preserveAspectRatio="none" overflow="visible" style="position:absolute;inset:0;display:block;width:100%;height:100%" aria-hidden="true"><path d="M8 14 C40 60 74 62 100 62 C126 62 160 60 192 14 C176 78 136 92 100 92 C64 92 24 78 8 14 Z" fill="${hue}" stroke="${L}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M24 44 C50 78 80 78 100 78 C120 78 150 78 176 44" fill="none" stroke="#fff" stroke-width="5" opacity="0.700"/></svg>`;
      track(bed, [[at, { o: 0, sy: 0.200 }], [at + 1, { o: 1 }, OUT], [at + 250, { sy: 1.120 }, SOFT], [at + 420, { sy: 1, r: 0 }, SOFT], ...range(6, (swing): Key => [at + 1000 + swing * 850, { r: swing % 2 ? -4 : 4 }, SOFT])]);
      const arm = bed.querySelector<SVGGElement>('.ld-arm')!;
      arm.style.transformOrigin = '84px 54px';
      const hello = waves + one * 450;
      arm.animate([{ transform: 'rotate(-70deg) scale(0.500)' }, { transform: 'rotate(0deg) scale(1)' }], { delay: hello, duration: 350, easing: OUT, fill: 'both' });
      arm.animate([{ rotate: '-14deg' }, { rotate: '14deg' }, { rotate: '-14deg' }], { delay: hello + 350, duration: 620, iterations: 6, easing: SOFT });
    }
    for (const one of range(phone ? 2 : 3, (index) => index)) { const bird = p.prop(svg('0 0 60 30', '<path d="M4 18 C14 4 24 8 30 18 C36 8 46 4 56 18" fill="none" stroke="#506478" stroke-width="4" stroke-linecap="round"/>'), w * (0.300 + one * 0.200), h * 0.070, h * 0.035, p.floor * (0.240 + (one % 2) * 0.060)); bird.style.zIndex = '1'; track(bird, [[slings, { o: 0, x: -w * 0.200, y: h * 0.060 }], [slings + 400, { o: 1 }, 'linear'], [9800, { x: w * 0.250, y: -h * 0.050 }]]); }
    p.say('rattle', 200, 900);
    p.say('servo', 400, 1300);
    p.say('trumpet', stops);
    p.say('squeak', slings + 300, slings + 900);
    p.voice('purr', waves + 200, 1, 0.500);
    p.voice('trill', waves + 900, 1, 0.450);
    p.say('cheep', waves + 1500, waves + 2300);
  }],
  show: { shapes: ['star', 'leaf', 'heart'], colors: ['#c4544c', '#5c7cac', '#f4c464', '#fff'] },
};
export default day;
