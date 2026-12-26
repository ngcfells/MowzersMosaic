/** Step in a Puddle and Splash Your Friend Day: rain drowns the board and boots splash it away; two cats, and ever bigger puddles. */
import { IN, OUT, SOFT, range, svg, track, type DayScene, type Key } from '../season-kit-daily';

const BOOT = (color: string, dark: string): string => svg('0 0 70 100', `<path d="M14 6 H46 V56 C62 58 68 68 68 84 V92 H12 V60 Z" fill="${color}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/><path d="M10 88 H70 V98 H10 Z" fill="${dark}"/><path d="M12 6 H48 V17 H12 Z" fill="#fff3c4" stroke="${dark}" stroke-width="3"/><path d="M22 26 V56" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.45"/>`);
const SPLASH = svg('0 0 200 120', '<path d="M4 118 C10 84 -2 70 10 48 C20 62 24 76 34 84 C34 52 40 34 56 14 C62 40 62 60 72 74 C78 44 88 24 100 2 C112 24 122 44 128 74 C138 60 138 40 144 14 C160 34 166 52 166 84 C176 76 180 62 190 48 C202 70 190 84 196 118 Z" fill="#7cc4ea" stroke="#3277a6" stroke-width="3" stroke-linejoin="round" opacity="0.92"/><path d="M60 100 C64 84 76 92 80 78 M118 80 C122 92 134 86 140 102" fill="none" stroke="#e4f6ff" stroke-width="5" stroke-linecap="round"/>');
const PUDDLE = svg('0 0 200 40', '<path d="M8 22 C-2 8 40 4 62 7 C90 0 130 2 146 8 C190 6 206 20 188 28 C170 40 120 34 98 37 C60 42 16 38 8 22 Z" fill="#6fb6de" stroke="#3277a6" stroke-width="2.4"/><path d="M40 17 C60 11 90 12 110 14" fill="none" stroke="#dff3ff" stroke-width="4" stroke-linecap="round"/>');
/** Rain clothes for the sitting cat: a hat behind the ears' tips, and a cape. */
const RAIN = (color: string, dark: string): string => `<path d="M13 31 C6 40 4 52 5 59 C14 63 36 63 45 59 C46 52 44 40 37 31 C30 36 20 36 13 31 Z" fill="${color}" stroke="${dark}" stroke-width="1.8" stroke-linejoin="round"/><path d="M25 35 V60" stroke="${dark}" stroke-width="1.2"/><g fill="${dark}"><circle cx="27.4" cy="42" r="1.2"/><circle cx="27.4" cy="50" r="1.2"/></g><path d="M10 11 C14 -4 36 -4 40 11 L45 14 C34 9 16 9 5 14 Z" fill="${color}" stroke="${dark}" stroke-width="1.6" stroke-linejoin="round"/>`;

const day: DayScene = {
  reload: [5200, (b) => {
    const cloud = b.prop(svg('0 0 200 70', '<path d="M24 66 C-4 66 0 34 28 36 C30 10 70 4 84 24 C100 2 146 8 146 34 C184 26 200 66 170 66 Z" fill="#7d8894" stroke="#4a545e" stroke-width="3"/>'), b.mid.x, b.box.top - 8, b.box.width * 0.96, b.box.width * 0.3);
    track(cloud, [[0, { y: -160 }, OUT], [500, { y: 0 }], [2700, {}, IN], [3300, { y: -200 }]]);
    range(46, (index) => {
      const x = b.box.left + b.random() * b.box.width;
      const drop = b.prop('', x, b.box.top + 20, 3, 17);
      drop.style.cssText += ';border-radius:3px;background:#5aa8d8';
      const at = 450 + (index / 46) * 1900;
      track(drop, [[at, { o: 0 }], [at + 10, { o: 0.9 }], [at + 420, { y: b.box.height * (0.94 - 0.8 * (index / 46)) }], [at + 430, { o: 0 }]]);
    });
    // The water stands higher and higher, and the tiles begin to float.
    const water = b.prop('', b.mid.x, b.mid.y, b.box.width * 1.02, b.box.height);
    water.style.cssText += ';transform-origin:50% 100%;background:linear-gradient(#9ad6f5b8, #3d8fc2c4);border-top:4px solid #e4f6ff';
    track(water, [[600, { sy: 0 }, SOFT], [2700, { sy: 0.97 }], [3150, {}, OUT], [3500, { sy: 0.3 }], [4000, { sy: 0, o: 0 }]]);
    const lands = [3000, 3420];
    const sides = [-0.22, 0.24];
    for (const tile of b.tiles) {
      const wet = 700 + ((b.box.bottom - tile.y) / b.box.height) * 1950;
      const bob = tile.size * 0.12;
      const which = tile.dx < 0 ? 0 : 1;
      const from = b.mid.x + sides[which]! * b.box.width;
      const out = lands[which]! + 60 + (Math.abs(tile.x - from) / b.box.width) * 160;
      const keys: Key[] = [[wet, {}, SOFT]];
      for (let at = wet + 220, turn = 1; at < out - 20; at += 220, turn = -turn) keys.push([at, { y: bob * turn, r: turn * 5 }, SOFT]);
      const way = Math.sign(tile.x - from) || 1;
      const far = b.box.width * (0.5 + b.random() * 0.9);
      keys.push([out, { y: 0 }, OUT], [out + 480, { x: way * far * 0.6, y: -b.box.height * (0.25 + b.random() * 0.5), r: way * 200 }, IN], [out + 1150, { x: way * far, y: b.view.height - tile.y + 40, r: way * 420 }], [out + 1160, { o: 0 }]);
      track(tile.el, keys);
    }
    const tall = Math.min(b.box.height * 0.36, 210);
    for (const [index, at] of lands.entries()) {
      const x = b.mid.x + sides[index]! * b.box.width;
      const boot = b.prop(index ? BOOT('#3f9ad9', '#1c4f78') : BOOT('#f2b632', '#8a5a10'), x, b.box.bottom - tall / 2, tall * 0.7, tall);
      track(boot, [[at - 420, { y: -b.box.bottom, o: 1 }, IN], [at, { y: 0, sy: 0.9 }], [at + 130, { sy: 1 }], [4500, {}, IN], [5000, { y: -b.box.bottom - tall }]]);
      const wave = b.prop(SPLASH, x, b.box.bottom - tall * 0.35, tall * 1.7, tall * 1.02);
      wave.style.transformOrigin = '50% 100%';
      track(wave, [[at - 1, { sy: 0, o: 0 }], [at, { o: 1 }, OUT], [at + 240, { sy: 1.35 }], [at + 620, { sy: 0, sx: 1.4 }], [at + 630, { o: 0 }]]);
      b.say('splash', at);
    }
    b.say('rattle', 700, 1500);
  }],
  win: [8200, (p) => {
    p.sky('linear-gradient(#8ea6b6, #d3dde2 70%, #9aa08f 70%, #7d8374)');
    const high = Math.min(p.room * 0.5, p.width * 0.34);
    const jumps = [1100, 2300, 3500, 4800];
    const size = [0.45, 0.8, 1.3, 2.3];
    const places = [0.26, 0.7, 0.34, 0.5].map((part) => p.width * part);
    range(36, (index) => {
      const at = (index * 137) % 4600;
      const drop = p.prop('', p.width * ((index * 0.618) % 1), 2, 15, 0);
      drop.style.background = '#e8f4fb';
      track(drop, [[at, { y: -20, o: 0.8 }], [at + 620, { y: p.floor }], [at + 630, { o: 0 }]]);
    });
    for (const [index, x] of places.entries()) {
      const wide = Math.min(p.width * 0.94, high * 1.25 * size[index]!);
      const pool = p.prop(PUDDLE, x, wide, wide * 0.17, p.floor + 4);
      track(pool, [[Math.max(0, jumps[index]! - 1000), { s: 0, o: 0 }, OUT], [jumps[index]! - 550, { s: 1, o: 1 }]]);
    }
    const looks = [RAIN('#f7c53a', '#8a5a10'), RAIN('#e2574c', '#7a1f1a')];
    const cats = looks.map((look, index) => p.cat(index ? 1 : 0, 0, high, p.floor - 3, look));
    // They take turns; the other one is always just where the water comes down. Into the last they go together.
    const spots = [[places[0]!, places[0]! + high * 1.05], [places[1]! - high * 1.05, places[1]!], [places[2]!, places[2]! + high * 1.1], [places[3]! - high * 0.46, places[3]! + high * 0.46]];
    for (const [who, cat] of cats.entries()) {
      let before = who ? p.width * 1.4 : -p.width * 0.4;
      const keys: Key[] = [[0, { x: before }, OUT]];
      for (const [index, at] of jumps.entries()) {
        const x = Math.max(high * 0.4, Math.min(p.width - high * 0.4, spots[index]![who]!));
        const jumper = index === 3 || index % 2 === who;
        keys.push([at - 560, { x: before + (x - before) * 0.7, y: 0 }, OUT], [at - 260, { x: before + (x - before) * 0.9, y: jumper ? -high * (0.4 + index * 0.13) : 0, sy: 1 }, IN], [at, { x, y: 0, sy: jumper ? 0.8 : 1 }], [at + 170, { sy: 1 }]);
        if (!jumper) keys.push([at + 300, { r: who ? 9 : -9 }], [at + 420, { r: who ? -6 : 6 }], [at + 530, { r: 0 }]);
        before = x;
      }
      track(cat, keys);
    }
    for (const [index, at] of jumps.entries()) {
      const wide = high * 1.5 * size[index]!;
      const tall = Math.min(p.room * 0.95, wide * 0.72);
      const wave = p.prop(SPLASH, places[index]!, wide, tall, p.floor + 2);
      track(wave, [[at - 1, { sy: 0, sx: 0.6, o: 0 }], [at, { o: 1 }, OUT], [at + 300, { sy: 1, sx: 1 }, IN], [at + 760, { sy: 0, sx: 1.2 }], [at + 770, { o: 0 }]]);
      range(5 + index * 5, (bit) => {
        const drop = p.prop('', places[index]!, 9, 11, p.floor - 10);
        drop.style.cssText += ';border-radius:50% 50% 50% 50% / 65% 65% 35% 35%;background:#7cc4ea';
        const way = (bit / (4 + index * 5) - 0.5) * wide * 1.5;
        track(drop, [[at - 1, { o: 0 }], [at, { o: 1 }, OUT], [at + 420, { x: way * 0.6, y: -tall * (0.6 + 0.5 * ((bit * 7) % 5) / 5) }, IN], [at + 900, { x: way, y: 4 }], [at + 910, { o: 0 }]]);
      });
      p.say('splash', at);
      p.voice(index % 2 ? 'trill' : 'meow', at + 330, 1.05, 0.45);
    }
    // And then the sun is there.
    const sun = p.prop(svg('0 0 100 100', `<g fill="#ffd34d">${range(12, (index) => `<path d="M46 14 L50 0 L54 14 Z" transform="rotate(${index * 30} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="30" stroke="#e0a02c" stroke-width="2"/></g>`), p.width * 0.84, high * 0.8, high * 0.8, p.floor - p.room * 0.62);
    sun.style.transformOrigin = '50% 50%';
    track(sun, [[5700, { s: 0, r: -90, o: 0 }], [5710, { o: 1 }, OUT], [6500, { s: 1, r: 0 }], [8200, { r: 30 }]]);
  }],
  show: { shapes: ['drop', 'bubble', 'star'], colors: ['#7cc4ea', '#f7c53a', '#e2574c', '#ffffff'], sounds: ['splash'] },
};
export default day;
