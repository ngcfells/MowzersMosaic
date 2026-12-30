/** Setsubun: a sprig of holly sweeps the frost off every doorstep; a lantern goes through a dark house to the door where spring waits. */
import { OUT, SOFT, cover, held, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catCoat, catHold } from '../../ui/pets';
import { SITTING, dressedCat } from '../../ui/season-kit';

const LEAF = 'M0 0 C6 -8 4 -14 10 -18 C12 -26 20 -24 22 -34 C28 -24 34 -26 34 -16 C40 -12 36 -4 42 2 C30 4 14 8 0 0 Z';
const HOLLY = svg('0 0 100 160', `<path d="M50 160 V60" stroke="#6b4522" stroke-width="7" stroke-linecap="round"/><g fill="#3f8a4c" stroke="#1d4a28" stroke-width="2.4" stroke-linejoin="round"><path d="${LEAF}" transform="translate(50 92) rotate(-20) scale(1.2)"/><path d="${LEAF}" transform="translate(50 84) scale(-1.2 1.2) rotate(-20)"/><path d="${LEAF}" transform="translate(50 60) rotate(-34) scale(1.3)"/><path d="${LEAF}" transform="translate(50 60) scale(-1.3 1.3) rotate(-34)"/></g><g fill="#d9263a" stroke="#6b0f1c" stroke-width="2"><circle cx="44" cy="66" r="7"/><circle cx="57" cy="64" r="7"/><circle cx="51" cy="75" r="7"/></g>`);
const BLOSSOM = (x: number, y: number, size: number): string => `<g transform="translate(${x} ${y}) scale(${size})">${range(5, (index) => `<circle cx="0" cy="-5" r="4.6" fill="#ff9fc4" stroke="#c9527c" stroke-width="0.9" transform="rotate(${index * 72})"/>`).join('')}<circle r="2.6" fill="#ffe27a"/></g>`;

const day: DayScene = {
  reload: [5200, (b) => {
    const strokes = 5;
    const band = b.box.height / strokes;
    const [first, beat] = [900, 640];
    const wide = Math.min(b.box.width * 0.42, band * 1.9);
    for (const tile of b.tiles) {
      const frost = cover(tile, 'background:linear-gradient(135deg, #f4fbff, #cfe4f2)', '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 5 V25 M6 10 L24 20 M24 10 L6 20 M12 7 l3 3 l3 -3 M12 23 l3 -3 l3 3" fill="none" stroke="#8fb8d4" stroke-width="1.8" stroke-linecap="round"/></svg>');
      const cold = 100 + b.random() * 500;
      track(frost, [[cold, { o: 0 }], [cold + 300, { o: 0.95 }]]);
      const stroke = Math.min(strokes - 1, Math.floor((tile.y - b.box.top) / band));
      const way = stroke % 2 ? -1 : 1;
      const part = (tile.x - b.box.left) / b.box.width;
      const at = first + stroke * beat + (way > 0 ? part : 1 - part) * beat * 0.72;
      // Off the step and away, tumbling, like leaves before a broom.
      track(tile.el, [[at, {}, OUT], [at + 300, { x: way * b.box.width * 0.35, y: -b.size * (0.6 + b.random() * 1.4), r: way * 120 }, SOFT], [at + 900, { x: way * (b.view.width * 0.55 + b.box.width * 0.6), y: b.size * (1 + b.random() * 2), r: way * 420 }]]);
    }
    const sprig = b.prop(HOLLY, b.mid.x, b.box.top, wide * 0.72, wide * 1.15);
    sprig.style.transformOrigin = '50% 100%';
    const keys: Key[] = [[300, { x: -b.view.width * 0.7, y: 0, r: 150 }, OUT]];
    range(strokes, (stroke) => {
      const way = stroke % 2 ? -1 : 1;
      const at = first + stroke * beat;
      const y = band * (stroke + 0.5) - wide * 0.7;
      keys.push([at - 40, { x: -way * b.box.width * 0.58, y, r: 180 + way * 42 }, SOFT], [at + beat * 0.78, { x: way * b.box.width * 0.58, y, r: 180 - way * 42 }, OUT]);
      b.say('gust', at);
    });
    keys.push([first + strokes * beat + 350, { x: b.view.width * 0.9, r: 120 }]);
    held(b, sprig, 4, [0.5, 0.93], 0, keys);
    b.say('snow', 200);
    b.say('jingle', first + strokes * beat);
  }],
  win: [8500, (p) => {
    p.sky('#120d12');
    const doors = 4;
    const open = (index: number) => 900 + index * 1050;
    const [w, h] = [p.width, p.room * 1.2];
    // The farthest first. Each room is seen through the door of the one before it, and grows as the lantern comes nearer.
    const near = (index: number, step: number) => 0.52 ** Math.max(-0.2, index - step);
    const zoom = (index: number): Key[] => [[0, { s: near(index, 0) }], ...range(doors, (step): Key[] => [[open(step) + 250, {}, SOFT], [open(step) + 1000, { s: near(index, step + 1) }]]).flat()];
    const spring = p.prop(`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="300" fill="#bfe6f5"/><circle cx="300" cy="70" r="34" fill="#fff3b8"/><path d="M0 230 C100 190 180 214 260 196 C320 184 370 200 400 192 V300 H0 Z" fill="#9fd07a"/><path d="M0 262 C120 236 260 268 400 240 V300 H0 Z" fill="#7dbb5c"/><path d="M400 112 C340 150 270 134 168 166 M286 144 C258 168 236 172 206 204 M236 150 C222 140 212 134 196 134" fill="none" stroke="#5c3a24" stroke-width="7" stroke-linecap="round"/>${range(24, (index) => BLOSSOM(168 + ((index * 41) % 142), 166 - ((index * 41) % 142) * 0.2 + ((index * 17) % 5) * 8 - 14, 0.7 + (index % 3) * 0.25)).join('')}</svg>`, w / 2, w, h, p.floor);
    spring.style.transformOrigin = '50% 60%';
    track(spring, zoom(doors));
    range(doors, (turn) => {
      const index = doors - 1 - turn;
      const room = p.prop('', w / 2, w, h, p.floor);
      room.style.transformOrigin = '50% 60%';
      // A wall with a doorway cut in it, and two paper doors that slide apart.
      const [dl, dr, dt, db] = [24, 76, 26, 94];
      room.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="M-60 -60 H160 V160 H-60 Z M${dl} ${dt} V${db} H${dr} V${dt} Z" fill="${['#4a3428', '#41302c', '#3a2a2c', '#33262c'][index]}"/><path d="M${dl} ${dt} V${db} H${dr} V${dt} Z" fill="none" stroke="#8a6240" stroke-width="1.8"/><path d="M-60 ${db} H${dl} M${dr} ${db} H160" stroke="#6b4a30" stroke-width="1.2"/></svg>`;
      track(room, zoom(index));
      for (const side of [-1, 1]) {
        const door = document.createElement('div');
        door.style.cssText = `position:absolute;top:${dt}%;height:${db - dt}%;width:26.5%;left:${side < 0 ? dl - 0.3 : 50}%`;
        door.innerHTML = `<svg viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:100%"><rect width="60" height="100" fill="#d9c9a4" stroke="#6b4a30" stroke-width="4"/><path d="M20 0 V100 M40 0 V100 M0 25 H60 M0 50 H60 M0 75 H60" stroke="#6b4a30" stroke-width="2.4"/></svg>`;
        room.prepend(door);
        track(door, [[open(index), { x: 0 }, SOFT], [open(index) + 420, { x: side * w * 0.262 }]]);
      }
      // Dark until the light is there.
      const dark = document.createElement('div');
      dark.style.cssText = 'position:absolute;inset:-60%;background:#0c080c';
      room.append(dark);
      const lit = index === 0 ? 200 : open(index - 1) + 150;
      track(dark, [[lit, { o: index === 0 ? 0.7 : 0.8 }], [lit + 700, { o: 0 }]]);
      p.say('shutter', open(index));
    });
    const high = Math.min(p.room * 0.36, p.width * 0.32);
    const glow = p.prop('', w / 2 + high * 0.42, high * 4, high * 4, p.floor + high * 1.4);
    glow.style.cssText += ';border-radius:50%;background:radial-gradient(circle, #ffcf6b70, transparent 60%)';
    const lamp = p.prop(svg('0 0 40 80', '<path d="M20 0 V22" stroke="#4a3320" stroke-width="3"/><path d="M9 22 H31 M9 62 H31" stroke="#2b1a10" stroke-width="5" stroke-linecap="round"/><path d="M10 24 C-2 34 -2 50 10 60 H30 C42 50 42 34 30 24 Z" fill="#ffd98a" stroke="#c9742c" stroke-width="2.4"/><path d="M4 34 H36 M2 42 H38 M4 50 H36" stroke="#e0a04a" stroke-width="1.8"/>'), w / 2 + high * 0.42, high * 0.3, high * 0.6, p.floor - high * 0.14);
    // Its paw is round the top of the stick.
    const cat = p.prop(dressedCat(4, catHold(catCoat(4), '', [[1, [52, 20]]]), 'calm', 'up', { front: 'left' }), w / 2, high * SITTING, high);
    lamp.style.transformOrigin = '50% 0';
    const steps: Key[] = range(doors * 6, (step): Key => [open(Math.floor(step / 6)) + 250 + (step % 6) * 140, { y: step % 2 ? -high * 0.05 : 0, r: step % 2 ? 2 : -2 }]);
    track(cat, [[0, { y: 0 }], ...steps, [open(doors), { y: 0, r: 0 }]]);
    track(lamp, [[0, { r: 0 }], ...steps.map(([at, pose]): Key => [at, { y: pose.y!, r: pose.r! * 4 }, SOFT]), [open(doors), { y: 0, r: 0 }]]);
    track(glow, [...range(12, (beat): Key => [beat * 400, { s: beat % 2 ? 1.06 : 0.96 }, SOFT]), [open(doors) + 400, { o: 0 }]]);
    range(18, (index) => {
      const petal = p.prop('', p.random() * w, 11, 8, p.floor - p.room * 0.9);
      petal.style.cssText += ';border-radius:60% 0 60% 40%;background:#ff9fc4';
      const at = open(doors) - 200 + index * 110;
      track(petal, [[at, { o: 0 }], [at + 100, { o: 1 }], [at + 2600, { x: (p.random() - 0.3) * w * 0.4, y: p.room * 0.9, r: 500 }]]);
    });
    p.say('cheep', open(doors), open(doors) + 500);
    p.voice('purr', open(doors) + 300);
  }],
  show: { shapes: ['petal', 'flower', 'leaf'], colors: ['#ff9fc4', '#d9263a', '#3f8a4c', '#ffffff'] },
};
export default day;
