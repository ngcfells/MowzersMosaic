/** Pizza Day: a disk of dough spins over the board and the tiles fly on as toppings; the cheese of one slice makes ropes to walk on. */
import { IN, OUT, SOFT, cover, range, sideSvg, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { animate } from '../../ui/scenes';

const TOP = [
  '<circle cx="15" cy="15" r="12" fill="#c8372d" stroke="#7a1c14" stroke-width="2"/><g fill="#e8786a"><circle cx="11" cy="12" r="2"/><circle cx="19" cy="17" r="2"/><circle cx="17" cy="9" r="1.5"/></g>',
  '<circle cx="15" cy="15" r="9" fill="none" stroke="#2b2b30" stroke-width="7"/><path d="M8 11 C10 7 14 6 17 7" fill="none" stroke="#7a7a86" stroke-width="2" stroke-linecap="round"/>',
  '<path d="M15 27 C2 20 6 4 15 3 C24 4 28 20 15 27 Z M15 26 V8" fill="#5c9a3c" stroke="#2f5a1c" stroke-width="2"/>',
  '<path d="M3 16 C3 4 27 4 27 16 C22 20 19 17 19 22 V27 H11 V22 C11 17 8 20 3 16 Z" fill="#f3e3c8" stroke="#8a6a42" stroke-width="2" stroke-linejoin="round"/>',
];

const day: DayScene = {
  reload: [5300, (b) => {
    const size = Math.min(b.box.width * 0.96, b.box.height * 0.8);
    const radius = size / 2;
    const dough = b.prop(svg('0 0 200 200', `<circle cx="100" cy="100" r="98" fill="#e8b865" stroke="#a8702c" stroke-width="3"/><circle cx="100" cy="100" r="84" fill="#d9583a"/><path d="M100 22 C130 14 150 40 168 58 C190 90 170 120 172 138 C150 172 120 170 98 178 C70 180 50 160 32 142 C14 110 30 90 28 66 C46 34 74 32 100 22 Z" fill="#ffe08a"/><g fill="#a8702c"><circle cx="30" cy="40" r="4"/><circle cx="174" cy="52" r="5"/><circle cx="150" cy="184" r="4"/><circle cx="16" cy="118" r="4"/></g>`), b.mid.x, b.mid.y, size);
    dough.style.zIndex = '1';
    const spin = (at: number) => (at - 300) * 0.24;
    const out = 4500;
    track(dough, [[300, { y: -b.view.height, s: 0.3, r: 0 }, OUT], [900, { y: 0, s: 0.42, r: spin(900) }], [1500, { s: 1, r: spin(1500) }], [out, { r: spin(out) }], [out + 600, { s: 0.24, y: -b.view.height * 0.8, r: spin(out + 600) }]]);
    for (const tile of b.tiles) {
      const topping = cover(tile, 'inset:-6%', `<svg viewBox="0 0 30 30" aria-hidden="true">${TOP[(tile.row * 3 + tile.col * 5 + (tile.row % 2)) % TOP.length]}</svg>`);
      const away = Math.hypot(tile.dx, tile.dy);
      const at = 1500 + (1 - Math.min(1, away / Math.hypot(b.box.width / 2, b.box.height / 2))) * 1100 + b.random() * 500;
      // Off as a tile, on as something to eat; and then it turns with the rest.
      const place = Math.sqrt(b.random()) * radius * 0.76;
      const start = b.random() * Math.PI * 2;
      const lands = at + 480;
      const on = (time: number): Key => {
        const turn = start + ((spin(time) - spin(lands)) * Math.PI) / 180;
        return [time, { x: b.mid.x - tile.x + Math.cos(turn) * place, y: b.mid.y - tile.y + Math.sin(turn) * place, r: spin(time) }];
      };
      const keys: Key[] = [];
      for (let time = lands; time < out; time += 110) keys.push(on(time));
      track(topping, [[at + 60, { o: 0, s: 0.5 }], [at + 240, { o: 1, s: 1 }]]);
      // It was under the dough; now it is on it.
      animate(tile.el, [{ zIndex: 0 }, { zIndex: 2 }], at, 1);
      const [, land] = on(lands);
      track(tile.el, [[at, {}, OUT], [at + 240, { x: land.x! * 0.5 + tile.dy * 0.3, y: land.y! * 0.5 - b.box.height * 0.08, r: land.r! - 180, s: 1.2 }, IN], [lands, { ...land, s: Math.min(1, size / 12 / b.size) }], ...keys.slice(1), on(out), [out + 600, { x: b.mid.x - tile.x, y: b.mid.y - tile.y - b.view.height * 0.8, s: 0.06, r: spin(out + 600) }]]);
      // Under the topping the square itself is no longer to be seen.
      for (const cell of tile.el.querySelectorAll('.is-in-block')) track(cell, [[at + 100, { o: 1 }], [at + 240, { o: 0 }]]);
    }
    b.say('whoosh', 500, 1300);
    b.say('splash', ...range(7, (index) => 2050 + index * 240));
    b.say('swish', out);
  }],
  win: [8400, (p) => {
    p.sky('linear-gradient(#3a2a24, #7a3f2a)');
    const size = Math.min(p.width * 0.98, p.room * 1.2);
    const flat = 0.42;
    const [cx, cy] = [p.width / 2, p.floor - size * flat * 0.42];
    const disk = (inner: string, id: string) => `<svg viewBox="-104 -44 208 96" aria-hidden="true" data-part="${id}">${inner}</svg>`;
    // Seen from the side: a slice at the front right is cut out of the round, and is drawn on its own.
    const at = (deg: number, r: number) => `${(Math.cos((deg * Math.PI) / 180) * r).toFixed(1)} ${(Math.sin((deg * Math.PI) / 180) * r * flat).toFixed(1)}`;
    const wedge = (from: number, to: number, long: boolean) => `M0 0 L${at(from, 100)} A100 ${100 * flat} 0 ${long ? 1 : 0} 1 ${at(to, 100)} Z`;
    const cheese = (from: number, to: number, long: boolean) => `M0 0 L${at(from, 87)} A87 ${87 * flat} 0 ${long ? 1 : 0} 1 ${at(to, 87)} Z`;
    const [one, two] = [-28, 28];
    const topping = (places: readonly (readonly [number, number, number])[]) => places.map(([deg, r, kind]) => { const [x, y] = at(deg, r).split(' ').map(Number) as [number, number]; return `<g transform="translate(${x - 11} ${y - 6}) scale(0.74 0.4)">${TOP[kind]}</g>`; }).join('');
    const body = (from: number, to: number, long: boolean, places: readonly (readonly [number, number, number])[]) => `<path d="${wedge(from, to, long)}" transform="translate(0 7)" fill="#8a5a24"/><path d="${wedge(from, to, long)}" fill="#e8b865" stroke="#a8702c" stroke-width="1.6"/><path d="${cheese(from, to, long)}" fill="#ffd96e" stroke="#d9583a" stroke-width="2.4"/>${topping(places)}`;
    const whole = p.prop(disk(body(two, 360 + one, true, [[60, 60, 0], [95, 45, 1], [120, 70, 2], [150, 40, 0], [180, 66, 3], [215, 50, 0], [240, 74, 1], [270, 48, 2], [300, 68, 0], [85, 74, 3], [200, 24, 1]]), 'round'), cx, size, size * (96 / 208), cy + size * 0.25);
    const slice = p.prop(disk(body(one, two, false, [[-8, 62, 0], [12, 40, 1], [16, 74, 2]]), 'slice'), cx, size, size * (96 / 208), cy + size * 0.25);
    const bake: Key[] = [[100, { y: p.room }, OUT], [700, { y: 0 }]];
    const pull = 1500;
    const [dx, dy] = [Math.min(p.width * 0.52 - size * 0.5, size * 0.2), -p.room * 0.36];
    track(whole, bake);
    track(slice, [...bake, [pull, {}, SOFT], [pull + 1300, { x: dx, y: dy, r: -9 }], ...range(9, (beat): Key => [pull + 1900 + beat * 560, { y: dy + (beat % 2 ? 6 : -2) }, SOFT])]);
    // Strings from the edge of the cut to the slice.
    const unit = size / 208;
    const strings = [[one, 30], [one, 66], [two, 34], [two, 70]] as const;
    const box = p.prop('', cx, size, p.room * 1.2, p.floor);
    const height = p.room * 1.2;
    const y0 = cy - (p.floor - height);
    const ends = strings.map(([deg, r]) => {
      const [x, y] = [Math.cos((deg * Math.PI) / 180) * r * unit, Math.sin((deg * Math.PI) / 180) * r * flat * unit];
      const low = [size / 2 + x, y0 + y + size * 0.012] as const;
      return { low, high: [low[0] + dx - r * unit * 0.03, low[1] + dy - r * unit * 0.13] as const };
    });
    box.innerHTML = `<svg viewBox="0 0 ${size} ${height}" aria-hidden="true">${ends.map(({ low, high }) => `<path class="string" pathLength="1" stroke-dasharray="1 2" d="M${low[0]} ${low[1]} C${low[0]} ${low[1] + dy * 0.25} ${high[0] - dx * 0.3} ${high[1] - dy * 0.2} ${high[0]} ${high[1]}" fill="none" stroke="#d9a52c" stroke-width="8" stroke-linecap="round"/><path class="string" pathLength="1" stroke-dasharray="1 2" d="M${low[0]} ${low[1]} C${low[0]} ${low[1] + dy * 0.25} ${high[0] - dx * 0.3} ${high[1] - dy * 0.2} ${high[0]} ${high[1]}" fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round"/>`).join('')}</svg>`;
    for (const line of box.querySelectorAll('.string')) line.animate([{ strokeDashoffset: 1.02 }, { strokeDashoffset: 0 }], { delay: pull, duration: 1300, easing: SOFT, fill: 'both' });
    whole.parentElement!.append(slice);
    // Cats try the way across, one with a pole.
    const small = Math.min(p.width * 0.19, p.room * 0.22);
    for (const [index, line] of [1, 3, 2].entries()) {
      const { low, high } = ends[line]!;
      const left = cx - size / 2;
      const top = p.floor - height;
      const cat = p.prop(sideSvg([0, 3, 5][index]!), left + low[0], small, small * 0.7, top + low[1] + small * 0.04);
      const pole = p.prop('', left + low[0], small * 1.1, 4, top + low[1] - small * 0.3);
      pole.style.cssText += ';border-radius:2px;background:#6b4522';
      const go = pull + 1700 + index * 750;
      const steps = 16;
      const point = (part: number) => {
        const q = 1 - part;
        const curve = (a: number, b1: number, c: number, d: number) => q ** 3 * a + 3 * q * q * part * b1 + 3 * q * part * part * c + part ** 3 * d;
        return { x: curve(low[0], low[0], high[0] - dx * 0.3, high[0]) - low[0], y: curve(low[1], low[1] + dy * 0.25, high[1] - dy * 0.2, high[1]) - low[1] };
      };
      const walk = (tilt: number): Key[] => [[go - 400, { s: 0 }, OUT], [go - 150, { s: 1 }], ...range(steps + 1, (step): Key => [go + step * 160, { ...point((step / steps) * [0.92, 0.74, 0.56][index]!), r: (step % 2 ? 1 : -1) * tilt + (index === 1 ? 8 : -6) }])];
      track(cat, walk(4));
      track(pole, walk(11));
      p.voice((['trill1', 'kitten1', 'trill2'] as const)[index]!, go);
      p.say('twang', go + 700);
    }
    range(5, (index) => {
      const steam = p.prop(svg('0 0 40 50', '<path d="M12 48 C2 36 20 28 10 14 M28 48 C18 36 36 26 26 8" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.7"/>'), cx + (index - 2) * size * 0.17, size * 0.08, size * 0.1, cy - size * 0.08);
      track(steam, [[600 + index * 330, { y: 10, o: 0 }], [1100 + index * 330, { o: 1 }], [2300 + index * 330, { y: -30, o: 0 }]]);
    });
    p.say('clank', 650);
    p.say('servo', pull);
  }],
  show: { shapes: ['leaf', 'heart', 'dot'], colors: ['#d9583a', '#ffd96e', '#5c9a3c', '#ffffff'] },
};
export default day;
