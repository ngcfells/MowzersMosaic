/** LED Light Day: the tiles are the lights of a big sign, a word runs over them, and the plug comes out and takes the whole string along; a blue spark joins a red and a green one, there is white, and a town sees itself. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const L = '#1c2038';
const S = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
/** MEOW, in lights, with a paw after it. */
const WORD = ['#...#.###.###.#...#..#.#.', '##.##.#...#.#.#...#.#.#.#', '#.#.#.##..#.#.#.#.#..###.', '#...#.#...#.#.##.##.#####', '#...#.###.###.#...#..###.'];

const day: DayScene = {
  reload: [5600, (b) => {
    const { right, bottom, width } = b.box;
    const [darkens, runs, trips, ends] = [80, 650, 3500, 5450];
    const tall = Math.max(1, Math.min(Math.floor(b.rows / 7), Math.floor(b.cols / 9)));
    const top = Math.floor((b.rows - 5 * tall) / 2);
    const steps = Math.round((WORD[0]!.length + b.cols / tall) * 1.020);
    const beat = (trips - runs) / steps;
    const count = b.tiles.length;
    // As on a string: along one row, back along the next, down to the corner where the cord is.
    const line = (row: number, col: number) => { const up = b.rows - 1 - row; return up * b.cols + (up % 2 ? col : b.cols - 1 - col); };
    const plug = { x: right - width * 0.060, y: bottom + b.size * 0.900 };
    for (const tile of b.tiles) {
      const row = Math.floor((tile.row - top) / tall);
      const tone = ['#ff5c6c', '#ffb43c', '#fff06c', '#6cf09c', '#6cc4ff'][Math.min(4, Math.max(0, row))]!;
      const own = b.random();
      const lamp = cover(tile, `inset:0;background:${L};border-radius:18%`, '<div style="position:absolute;inset:15%;border-radius:50%;background:#343c5c"></div><div class="lit" style="position:absolute;inset:11%;border-radius:50%"></div>');
      track(lamp, [[darkens + own * 250, { o: 0 }], [darkens + own * 250 + 120, { o: 1 }]]);
      const bulb = lamp.querySelector<HTMLElement>('.lit')!;
      bulb.style.background = `radial-gradient(circle, #fff 0 18%, ${tone} 46%)`;
      bulb.style.boxShadow = `0 0 ${(b.size * 0.250).toFixed(0)}px ${tone}`;
      const on = (step: number) => WORD[row]?.[step - Math.floor((b.cols - 1 - tile.col) / tall)] === '#';
      const keys: Key[] = [[darkens, { o: 0 }]];
      let before = false;
      for (const step of range(steps, (index) => index)) {
        const now = on(step);
        if (now !== before) keys.push([runs + step * beat, { o: before ? 1 : 0 }], [runs + step * beat + 1, { o: now ? 1 : 0 }]);
        before = now;
      }
      // One bright moment of everything, as lamps have it, and then no more.
      keys.push([trips - 60, { o: before ? 1 : 0 }], [trips - 40, { o: 1 }], [trips + 90, { o: 1 }], [trips + 110, { o: 0 }]);
      track(bulb, keys);
      const place = line(tile.row, tile.col) / count;
      const go = trips + 300 + place * (ends - trips - 1000);
      track(tile.el, [[trips + 120, { x: 0, y: 0, r: 0, o: 1 }], [Math.max(trips + 121, go - 60), { r: 0 }, IN], [go + 260, { x: (plug.x - tile.x) * 0.850, y: (plug.y - tile.y) * 0.700, r: 40, s: 0.700 }], [go + 640, { x: plug.x - tile.x + b.view.width * 0.250, y: plug.y - tile.y + b.view.height * 0.550, r: 200 }], [go + 645, { o: 0 }]]);
      tile.el.style.zIndex = '3';
    }
    // The cord, which somebody was going to tape down.
    const cw = Math.min(width * 0.460, 190);
    const cord = b.prop(svg('0 0 160 70', `<path class="cord" d="M142 2 C146 30 120 44 96 34 C78 26 66 52 40 46" fill="none" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M42 34 L24 36 C16 37 16 54 24 55 L42 58 Z" fill="#fff" ${S}/><path d="M18 41 H6 M18 50 H6" stroke="${L}" stroke-width="4.400" stroke-linecap="round"/>`).replace('<svg ', '<svg overflow="visible" '), plug.x - cw * 0.380, bottom + cw * 0.170, cw, cw * 0.437);
    const socket = b.prop(svg('0 0 50 50', `<path d="M8 4 H42 C46 4 46 46 42 46 H8 C4 46 4 4 8 4 Z" fill="#fff" ${S}/><path d="M18 17 V33 M32 17 V33" stroke="${L}" stroke-width="4.400" stroke-linecap="round" transform="rotate(90 25 25)"/>`), plug.x - cw * 0.900, bottom + cw * 0.170 + cw * 0.075, cw * 0.200);
    socket.style.zIndex = '4';
    cord.style.zIndex = '5';
    track(socket, [[darkens, { s: 0 }, OUT], [darkens + 300, { s: 1 }], [ends - 500, { s: 1 }, IN], [ends - 200, { s: 0 }]]);
    track(cord, [[darkens, { s: 0 }, OUT], [darkens + 300, { s: 1 }], [trips - 350, { x: 0 }], [trips - 230, { x: 0, sx: 1.060, sy: 0.850 }], [trips - 40, { sx: 1.100, sy: 0.700 }], [trips, { x: cw * 0.200, sx: 0.800, sy: 1.200, r: -14 }, OUT], [trips + 260, { x: cw * 0.500, y: -cw * 0.200, r: 60 }, IN], [trips + 900, { x: b.view.width * 0.400, y: b.view.height * 0.550, r: 220 }]]);
    const spark = b.prop(svg('0 0 60 60', `<path d="M30 2 L36 20 L54 12 L44 28 L58 36 L40 38 L42 56 L30 42 L18 56 L20 38 L2 36 L16 28 L6 12 L24 20 Z" fill="#fff06c" stroke="${L}" stroke-width="2.400" stroke-linejoin="round"/>`), plug.x - cw * 0.760, bottom + cw * 0.220, cw * 0.340);
    spark.style.zIndex = '6';
    track(spark, [[trips - 20, { s: 0 }, OUT], [trips + 100, { s: 1.200 }], [trips + 280, { s: 0 }]]);
    b.say('hum', runs, runs + 1400);
    b.say('tok', ...range(9, (one) => runs + one * 300));
    b.say('zap', trips);
    b.say('twang', trips - 200);
    b.say('rattle', trips + 450, trips + 1200);
    b.voice('meow1', runs + 700, 1, 0.450);
  }],
  win: [10000, (p) => {
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    const phone = w < h * 1.2;
    p.sky('linear-gradient(#0c1024, #141c3c 70%)');
    const [tries, lights, meets, white, town] = [1100, 3900, 5000, 5900, 6100];
    // It is there all the time, by the water; only nobody could say what it looked like.
    const shore = p.floor - h * 0.330;
    const houses = phone ? 7 : 15;
    const step = (w * 1.040) / houses;
    const roofs = range(houses, (one) => ({ x: one * 60, tall: 60 + ((one * 0.618) % 1) * 78, tone: ['#f8a47c', '#f8dc8c', '#a4d4c4', '#f4b4c4', '#b4c4f0', '#fff4dc'][(one * 5) % 6]!, kind: one % 3 }));
    const row = (dark: boolean) => roofs.map(({ x, tall, tone, kind }) => `<path d="M${x + 2} 180 V${180 - tall} ${kind === 0 ? `L${x + 30} ${180 - tall - 30} L${x + 58} ${180 - tall}` : kind === 1 ? `V${168 - tall} H${x + 14} V${180 - tall} H${x + 24} V${168 - tall} H${x + 36} V${180 - tall} H${x + 46} V${168 - tall} H${x + 58}` : `C${x + 8} ${156 - tall} ${x + 52} ${156 - tall} ${x + 58} ${180 - tall}`} V180 Z" fill="${dark ? '#1c2444' : tone}" stroke="${dark ? '#28305c' : L}" stroke-width="2"/>${dark ? '' : range(Math.floor(tall / 28), (up) => `<path d="M${x + 14} ${188 - tall + up * 26} h11 v13 h-11 Z M${x + 35} ${188 - tall + up * 26} h11 v13 h-11 Z" fill="#fffbdc" stroke="${L}" stroke-width="1.600"/>`).join('')}`).join('');
    const picture = (dark: boolean) => `<svg viewBox="0 0 ${houses * 60} 180" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%">${row(dark)}</svg>`;
    const cityH = Math.min(h * 0.420, step * 3.300);
    p.prop(picture(true), mid, w * 1.040, cityH, shore).style.zIndex = '1';
    const lit = p.prop(picture(false), mid, w * 1.040, cityH, shore);
    lit.style.zIndex = '2';
    track(lit, [[town, { o: 0 }], [town + 900, { o: 1 }]]);
    const water = p.prop('', mid, w * 1.020, h * 0.340);
    water.style.cssText += ';background:#101a3c;overflow:hidden;z-index:2';
    const mirror = document.createElement('div');
    mirror.style.cssText = `position:absolute;left:-1%;top:0;width:102%;height:${cityH.toFixed(0)}px`;
    mirror.innerHTML = `<div style="position:absolute;inset:0;transform:scaleY(-1)">${picture(false)}</div>`;
    water.append(mirror);
    track(mirror, [[town + 500, { o: 0, x: 0 }], [town + 1400, { o: 0.620, x: -4 }, SOFT], ...range(4, (one): Key => [town + 1900 + one * 500, { x: one % 2 ? -4 : 4 }, SOFT])]);
    water.insertAdjacentHTML('beforeend', `<div style="position:absolute;inset:0;background:repeating-linear-gradient(#0000 0 ${(h * 0.026).toFixed(1)}px, #101a3cb0 ${(h * 0.026).toFixed(1)}px ${(h * 0.036).toFixed(1)}px)"></div>`);
    // Three small lamps on the quay. Two have shone since the sixties; the third is still trying.
    const size = Math.min(w * 0.240, h * 0.250);
    const foot = p.floor - h * 0.090;
    p.prop('', mid, w * 1.020, h * 0.120).style.cssText += `;background:#4c4c6c;border-top:4px solid ${L};box-sizing:border-box;z-index:4`;
    const gap = Math.min(w * 0.300, h * 0.360);
    const lamp = (tone: string, off: string, face: 'glad' | 'tries') => svg('0 0 80 100', `<path d="M31 78 C31 88 25 88 25 97 M49 78 C49 88 55 88 55 97" fill="none" stroke="#c4ccdc" stroke-width="5" stroke-linecap="round"/><path d="M10 66 V36 C10 0 70 0 70 36 V66 Z" fill="${off}" ${S}/><g class="glow"><path d="M10 66 V36 C10 0 70 0 70 36 V66 Z" fill="${tone}" ${S}/><path d="M21 34 C22 24 28 18 36 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g><path d="M4 65 H76 V79 H4 Z" fill="${off}" ${S}/>${face === 'glad' ? `<circle cx="28" cy="42" r="4.400" fill="${L}"/><circle cx="52" cy="42" r="4.400" fill="${L}"/><path d="M32 52 q8 8 16 0" fill="none" ${S}/>` : `<path d="M22 38 L32 43 L22 47 M58 38 L48 43 L58 47" fill="none" ${S}/><path d="M32 55 q4 -4 8 0 q4 4 8 0" fill="none" ${S}/>`}`).replace('<svg ', '<svg overflow="visible" ');
    const halo = (tone: string) => `<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, ${tone} 0 30%, #0000 70%)"></div>`;
    const cast = [
      { x: -gap, tone: '#ff4c5c', off: '#7c3444', glow: '#ff2c3c' },
      { x: gap, tone: '#54e87c', off: '#2c6c48', glow: '#1ce85c' },
      { x: 0, tone: '#5c9cff', off: '#344c84', glow: '#2c6cff' },
    ];
    const together = size * 0.560;
    for (const [one, { x, tone, off, glow }] of cast.entries()) {
      const blue = one === 2;
      const near = -x + Math.sign(x) * together;
      const steps: Key[] = blue ? [] : range(6, (beat): Key => { const part = (beat + 1) / 6; return [meets + part * 700, { x: near * part, y: beat % 2 ? 0 : -h * 0.030, r: beat % 2 ? 0 : -Math.sign(x) * 8 }, SOFT]; });
      const light = p.prop(halo(glow), mid + x, size * 2.600, size * 2.600, foot + size * 0.750);
      light.style.zIndex = '3';
      light.style.mixBlendMode = 'screen';
      light.style.transformOrigin = '50% 50%';
      const flickers = [tries, tries + 700, tries + 1500, tries + 1700];
      track(light, blue ? [[0, { o: 0, s: 0.500 }], ...flickers.flatMap((at, beat): Key[] => [[at + 30, { o: 0 }], [at + 31, { o: 0.350 + beat * 0.080 }], [at + 170, { o: 0.350 }], [at + 171, { o: 0 }]]), [lights, { o: 0, s: 0.500 }, OUT], [lights + 300, { o: 0.900, s: 1.100 }, SOFT], [lights + 500, { s: 1 }]] : [[0, { o: 0.850 }], [meets, { x: 0 }], ...steps.map(([at, pose, easing]): Key => [at, { x: pose.x ?? 0 }, easing])]);
      const make = (face: 'glad' | 'tries') => { const el = p.prop(lamp(tone, off, face), mid + x, size * 0.800, size, foot); el.style.zIndex = '6'; return el; };
      const glad = make('glad');
      const hops: Key[] = blue ? [] : [[tries + 400, { r: 0 }, SOFT], [tries + 700, { r: -Math.sign(x) * 10 }, SOFT], [lights, { r: -Math.sign(x) * 10 }, OUT], [lights + 200, { y: -h * 0.070, r: 0 }, IN], [lights + 400, { y: 0 }, OUT], [lights + 600, { y: -h * 0.050 }, IN], [lights + 780, { y: 0 }], [meets, { x: 0, y: 0, r: 0 }, SOFT]];
      track(glad, [[0, { o: blue ? 0 : 1 }], ...(blue ? [[lights, { o: 0 }] as Key, [lights + 1, { o: 1 }, OUT] as Key, [lights + 180, { y: -h * 0.060 }, IN] as Key, [lights + 360, { y: 0 }] as Key] : hops), ...steps, ...range(8, (beat): Key => [white + 300 + beat * 420, { y: beat % 2 ? 0 : -h * 0.020 }, SOFT])]);
      if (blue) {
        const effort = make('tries');
        effort.querySelector('.glow')!.animate([{ opacity: 0, offset: 0 }, ...flickers.flatMap((at) => [{ opacity: 0, offset: at / 10000 }, { opacity: 1, offset: (at + 90) / 10000 }, { opacity: 0, offset: (at + 180) / 10000 }]), { opacity: 0, offset: 1 }], { duration: 10000, fill: 'both' });
        track(effort, [[0, { o: 1 }], ...flickers.flatMap((at): Key[] => [[at, { sy: 0.880, sx: 1.080, x: 0 }, OUT], [at + 100, { sy: 1.080, sx: 0.950, x: 3 }], [at + 190, { sy: 1, sx: 1, x: 0 }]]), [lights - 900, { sy: 1 }, SOFT], [lights - 100, { sy: 0.760, sx: 1.140 }, IN], [lights, { o: 1, sy: 1.150, sx: 0.950 }], [lights + 1, { o: 0 }]]);
      }
    }
    const flash = p.prop('<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle, #fff 0 12%, #fffffff0 26%, #fff8 48%, #0000 70%)"></div>', mid, Math.max(w, h) * 1.300, Math.max(w, h) * 1.300, foot - size * 0.500 + Math.max(w, h) * 0.650);
    flash.style.zIndex = '5';
    flash.style.transformOrigin = '50% 50%';
    track(flash, [[white - 200, { s: 0, o: 1 }, OUT], [white + 500, { s: 1 }, SOFT], [town + 900, { o: 0.300 }], [9800, { o: 0.220 }]]);
    p.say('hum', 100);
    p.say('zap', tries, tries + 700, tries + 1500, tries + 1700);
    p.say('beam', lights);
    p.say('hop', lights + 400, lights + 780, meets + 230, meets + 470, meets + 700);
    p.say('jingle', white);
    p.voice('meow4', tries + 1000, 1.500, 0.300);
    p.voice('trill2', lights + 150, 1.400, 0.450);
    p.voice('trill1', town + 1300, 1, 0.400);
  }],
  show: { shapes: ['spark', 'star', 'dot'], colors: ['#ff5c6c', '#6cf09c', '#6cc4ff', '#fff'] },
};
export default day;
