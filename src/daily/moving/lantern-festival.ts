/** Lantern Festival: a lantern turns by its own heat and the shadows of its horses gallop off with the tiles; a dragon of lanterns comes out of an alley, and kittens have its tail. */
import { IN, OUT, SOFT, cover, headSvg, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const HORSE = (color: string): string => svg('0 0 200 120', `<g fill="${color}" stroke="${color}" stroke-linejoin="round" stroke-linecap="round"><path d="M56 58 C76 48 104 52 122 48 C132 36 142 24 154 16 L158 6 L165 18 C173 26 183 34 185 40 C183 48 174 47 167 43 C160 48 152 58 146 72 C136 82 104 78 84 80 C64 84 50 72 56 58 Z" stroke-width="2"/><path d="M58 60 C40 46 26 60 8 50" fill="none" stroke-width="9"/><path d="M66 74 C54 88 40 90 26 104 M80 76 C76 94 62 98 54 112" fill="none" stroke-width="8"/><path d="M138 72 C150 86 164 82 180 92 M126 76 C138 94 152 96 160 110" fill="none" stroke-width="7.4"/><path d="M152 16 C138 22 130 36 118 46 L132 50 Z" stroke-width="6"/></g>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { width, height, top, left } = b.box;
    const lanes = Math.min(5, b.rows);
    const lane = height / lanes;
    const leaves = (index: number) => 2500 + ((index * 2) % lanes) * 260;
    const run = 900;
    const view = b.view.width;
    for (const tile of b.tiles) {
      const night = cover(tile, 'inset:-1.5px;background:#1c1430');
      const dusk = 150 + b.random() * 300;
      track(night, [[dusk, { o: 0 }], [dusk + 350, { o: 0.62 }]]);
      const index = Math.min(lanes - 1, Math.floor((tile.y - top) / lane));
      // The horse comes by, and what it passes runs along behind it.
      const at = leaves(index) + ((tile.x - left) / width) * run * 0.55 + 120;
      track(tile.el, [[at, {}, OUT], [at + 130, { y: -b.size * 0.4, r: -14 }, IN], ...range(6, (step): Key => [at + 230 + step * 110, { x: ((step + 1) / 6) ** 1.4 * (view / 2 - tile.dx + b.size * 3), y: step % 2 ? -b.size * 0.5 : b.size * 0.1, r: step % 2 ? 16 : -12 }])]);
    }
    const size = Math.min(width * 0.56, height * 0.5);
    const tall = size * 1.2;
    const glow = b.prop('', b.mid.x, b.mid.y, size * 3);
    glow.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #ffc45c90, transparent 62%)';
    track(glow, [[500, { s: 0, o: 0 }, SOFT], [1100, { s: 1, o: 1 }], ...range(6, (beat): Key => [1400 + beat * 450, { s: beat % 2 ? 1 : 1.1 }, SOFT]), [4500, {}, IN], [5000, { s: 0.2, o: 0 }]]);
    const lamp = b.prop('', b.mid.x, b.mid.y, size, tall);
    lamp.innerHTML = `<div style="position:absolute;left:6%;right:6%;top:13%;bottom:13%;border-radius:9px;background:linear-gradient(90deg, #e8902c, #ffe39a 50%, #e8902c);overflow:hidden"><div class="ring" style="position:absolute;left:0;top:26%;width:300%;height:48%;display:flex">${range(6, () => `<div style="flex:1;padding:0 1%">${HORSE('#5c2410')}</div>`).join('')}</div></div><svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><path d="M50 -10 V4" stroke="#5c1410" stroke-width="3"/><path d="M4 18 L16 4 H84 L96 18 Z M4 102 H96 L84 116 H16 Z" fill="#c4281c" stroke="#5c1410" stroke-width="2.6" stroke-linejoin="round"/><path d="M7 18 V102 M93 18 V102 M36 18 V102 M64 18 V102" stroke="#c4281c" stroke-width="3"/><path d="M50 116 V128" stroke="#e0a02c" stroke-width="4"/></svg>`;
    track(lamp, [[250, { y: -b.view.height * 0.7 }, OUT], [800, { y: 0 }], [2300, {}, SOFT], [2450, { s: 1.08 }, SOFT], [2650, { s: 1 }], [4500, {}, IN], [5050, { y: -b.view.height * 0.8 }]]);
    // Slowly at first, and then the paper is not there for them any more.
    lamp.querySelector('.ring')!.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-33.33%)', offset: 0.42 }, { transform: 'translateX(-66.6%)', offset: 0.7 }, { transform: 'translateX(-66.6%)' }], { delay: 900, duration: 2300, fill: 'both', easing: 'linear' });
    const horse = Math.min(width * 0.6, lane * 1.9);
    range(lanes, (index) => {
      const one = b.prop(HORSE('#120a1e'), b.mid.x, top + lane * (index + 0.5), horse, horse * 0.6);
      const at = leaves(index);
      const from = -(width / 2) - horse * 0.3;
      track(one, [[at - 160, { x: 0, y: b.mid.y - (top + lane * (index + 0.5)), s: 0.25, o: 0 }], [at - 140, { o: 0.9 }, OUT], [at, { x: from, y: 0, s: 1 }], ...range(9, (step): Key => [at + ((step + 1) / 9) * run * 1.5, { x: from + ((step + 1) / 9) * (view / 2 + width / 2 + horse * 1.4), y: step % 2 ? 0 : -lane * 0.18, r: step % 2 ? 7 : -7 }]), [at + run * 1.5 + 10, { o: 0 }]]);
      b.say('stomp', at + 200);
    });
    b.say('candle', 700);
    b.voice('gallop', 2500);
    b.voice('horse', 2350);
    b.voice('gallop', 3300);
  }],
  win: [9200, (p) => {
    p.sky('linear-gradient(#141034, #3a2050 70%, #6b3048)');
    const [w, h] = [p.width, p.room];
    const moon = Math.min(w * 0.2, h * 0.22);
    p.prop('', w * 0.74, moon, moon, p.floor - h * 0.72).style.cssText += ';border-radius:50%;background:#fff6d6;box-shadow:0 0 40px 12px #ffeeb040';
    // The houses, and the dark way between them that it comes from.
    const count = Math.max(4, Math.min(9, Math.round(w / 110)));
    const each = w / count;
    const gap = Math.floor(count / 2) - (count > 4 ? 1 : 0);
    const alley = each * (gap + 0.5);
    const back = p.floor - h * 0.2;
    range(count, (index) => {
      if (index === gap) return;
      const tall = h * (0.4 + ((index * 5) % 4) * 0.035);
      p.prop(`<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M4 30 H96 V140 H4 Z" fill="#3a2440"/><path d="M-8 34 C8 28 18 14 24 4 H76 C82 14 92 28 108 34 Z" fill="#231630"/><path d="M20 56 h22 v28 h-22 Z M58 56 h22 v28 h-22 Z" fill="${index % 3 ? '#ffb84a' : '#7a4a3a'}"/><path d="M31 56 v28 M20 70 h22 M69 56 v28 M58 70 h22" stroke="#3a2440" stroke-width="3"/></svg>`, each * (index + 0.5), each * 1.02, tall, back + 2);
    });
    const street = p.prop('', w / 2, w, h * 0.21);
    street.style.background = 'linear-gradient(#4a3050, #2b1c38)';
    // One way for all of it: out of the alley, down the street, and round and round over the roofs.
    const size = Math.min(w * 0.115, h * 0.115);
    const way = (t: number) => {
      if (t < 0) return { x: alley, y: back - size * 0.4, s: 0.35 };
      if (t < 1) return { x: alley + Math.sin(t * Math.PI) * w * 0.06, y: back - size * 0.4 + t * h * 0.1, s: 0.35 + t * 0.65 };
      const u = t - 1;
      return { x: w / 2 + (alley - w / 2) * Math.max(0, 1 - u) + Math.sin(u * 1.25) * w * 0.36, y: back + h * 0.1 - size * 0.4 - Math.min(1, u / 2.6) * h * 0.4 + Math.sin(u * 2.5) * h * 0.13, s: 1 };
    };
    const segments = w > 700 ? 34 : 26;
    const [start, end] = [900, 8900];
    const speed = 1 / 900;
    const spacing = 0.085;
    const samples = 60;
    const ride = (behind: number): Key[] => range(samples + 1, (step): Key => {
      const at = start + (step / samples) * (end - start);
      const t = (at - start) * speed - behind * spacing;
      const spot = way(t);
      return [at, { x: spot.x, y: spot.y - p.floor, s: spot.s, o: t < -0.02 ? 0 : 1 }];
    });
    const turned = (behind: number): Key[] => ride(behind).map(([at, pose]) => {
      const t = (at - start) * speed - behind * spacing;
      const [a, c] = [way(t - 0.03), way(t + 0.03)];
      const left = c.x < a.x;
      const tilt = (Math.atan2(c.y - a.y, Math.abs(c.x - a.x) + 0.01) * 180) / Math.PI;
      return [at, { ...pose, sx: left ? -1 : 1, r: (left ? -1 : 1) * Math.max(-38, Math.min(38, tilt)) }];
    });
    // The tail first, so that the head is over everything. Its last places are for those who hold on.
    const kittens = [0, 1, 3];
    for (const [index, paint] of kittens.entries()) {
      const own = size * 1.15;
      const kitten = p.prop(headSvg(paint, 'happy'), 0, own, own * 0.87, p.floor + own * 0.4);
      track(kitten, turned(segments + 1.6 + (kittens.length - 1 - index) * 1.5));
    }
    for (let index = segments - 1; index >= 0; index -= 1) {
      const thin = index > segments - 7 ? 1 - (index - (segments - 7)) * 0.08 : 1;
      const own = size * thin;
      const lamp = p.prop(svg('0 0 60 60', `<path d="M30 4 L24 -9 L38 -2 Z" fill="#ffd45c" stroke="#8a5410" stroke-width="2" stroke-linejoin="round"/><ellipse cx="30" cy="31" rx="27" ry="25" fill="${index % 2 ? '#ff8a3a' : '#f0452c'}" stroke="#7a1c10" stroke-width="2.6"/><ellipse cx="30" cy="31" rx="14" ry="25" fill="#ffd97a90" stroke="#7a1c10" stroke-width="1.6"/><path d="M17 8 H43 M17 54 H43" stroke="#ffd45c" stroke-width="5" stroke-linecap="round"/>`), 0, own, own, p.floor + own * 0.5);
      lamp.style.transformOrigin = '50% 50%';
      track(lamp, ride(index + 1.8));
    }
    const own = size * 2.1;
    const head = p.prop(svg('0 0 120 100', '<g stroke="#7a1c10" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"><path d="M34 26 C24 14 26 2 16 -8 M46 20 C42 8 46 -4 40 -14" fill="none" stroke="#ffd45c" stroke-width="7"/><path d="M26 30 C8 24 4 34 -4 30 C2 44 -4 50 -6 60 C6 58 8 70 16 78 C22 72 30 76 36 72 Z" fill="#ffd45c"/><path d="M24 34 C32 18 56 14 72 26 C80 32 92 30 104 34 C116 38 116 52 106 54 L74 58 C84 66 98 62 104 66 C104 78 84 84 66 80 C44 80 20 66 24 34 Z" fill="#f0452c"/><path d="M74 57 L78 65 L83 56 L88 64 L93 55" fill="#ffffff"/><circle cx="60" cy="34" r="9" fill="#ffffff"/><circle cx="63" cy="35" r="4.4" fill="#17120f"/><circle cx="104" cy="41" r="2.6" fill="#7a1c10"/><path d="M106 50 C118 54 116 64 124 66 M50 78 C48 88 40 90 38 98 M62 80 C62 90 56 92 56 100" fill="none" stroke="#ffd45c" stroke-width="4"/></g>'), 0, own, own * 0.83, p.floor + own * 0.42);
    head.style.transformOrigin = '40% 50%';
    track(head, turned(0));
    p.say('drum-low', ...range(8, (index) => 700 + index * 900));
    p.say('drum-slap', ...range(8, (index) => 1150 + index * 900));
    p.say('trumpet', 1900);
    p.voice('kitten1', 5600);
    p.voice('kitten2', 6300);
  }],
  show: { shapes: ['spark', 'star', 'coin'], colors: ['#ffd45c', '#f0452c', '#ff8a3a', '#fff6d6'], sounds: ['drum-low'] },
};
export default day;
