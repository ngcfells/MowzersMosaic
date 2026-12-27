/** International Women's Day: one tile lifts another, two lift four, until all are lifted; portraits step out of their frames to hold up the one still being painted. */
import { IN, OUT, SOFT, cover, range, svg, track, type DayScene, type Key } from '../season-kit-daily';
import { catSitSvg } from '../../ui/pets';

const TINTS = ['#8f4ab8', '#a565c9', '#f3b0d0', '#5cae7a'];

/** What each of them is known for, drawn on a sitting cat (50 x 64). */
const WEAR = [
  // A pilot, a scientist, a judge, a builder, a singer.
  '<path d="M10 11 C8 -4 42 -4 40 11 Z" fill="#8a5c34" stroke="#3a2414" stroke-width="1.6"/><g fill="#bfe6f5" stroke="#3a2414" stroke-width="1.6"><circle cx="19" cy="6" r="4.6"/><circle cx="31" cy="6" r="4.6"/></g><path d="M15 32 C22 37 30 37 36 32 L40 44 L32 38" fill="#ffffff" stroke="#8a94a0" stroke-width="1.2"/>',
  '<g fill="#ffffff55" stroke="#2c2a36" stroke-width="1.6"><circle cx="18" cy="19" r="5.5"/><circle cx="32" cy="19" r="5.5"/></g><path d="M23.5 19 h3" stroke="#2c2a36" stroke-width="1.6"/><path d="M14 34 L25 42 L36 34 L39 56 H11 Z" fill="#ffffff" stroke="#8a94a0" stroke-width="1.4" stroke-linejoin="round"/>',
  '<path d="M13 33 C20 38 30 38 37 33 L41 58 H9 Z" fill="#2c2a36" stroke="#17151f" stroke-width="1.4"/><path d="M19 35 L25 48 L31 35" fill="#ffffff" stroke="#8a94a0" stroke-width="1.2" stroke-linejoin="round"/>',
  '<path d="M8 11 C8 -5 42 -5 42 11 Z" fill="#f0c43a" stroke="#7a5a14" stroke-width="1.6"/><path d="M5 11 H45" stroke="#7a5a14" stroke-width="3" stroke-linecap="round"/><path d="M25 -1 V9" stroke="#7a5a14" stroke-width="2"/>',
  '<path d="M9 13 C4 -6 46 -6 41 13 C32 5 18 5 9 13 Z" fill="#e0506b" stroke="#7a1c34" stroke-width="1.6"/><circle cx="37" cy="1" r="5" fill="#f3a53a" stroke="#7a1c34" stroke-width="1.4"/><path d="M14 33 q11 7 22 0" fill="none" stroke="#ffd45c" stroke-width="3" stroke-dasharray="0.1 3.6" stroke-linecap="round"/>',
];
const sitter = (index: number): string => catSitSvg([0, 3, 1, 5, 2][index]!, 'happy', 'up', {}).replace(/<\/svg>$/, `${WEAR[index]}</svg>`);

const day: DayScene = {
  reload: [5500, (b) => {
    const { bottom } = b.box;
    // Everyone near one of those already up is next.
    const start = { x: b.mid.x, y: bottom - b.size };
    const order = [...b.tiles].sort((one, two) => Math.hypot(one.x - start.x, one.y - start.y) - Math.hypot(two.x - start.x, two.y - start.y));
    const rounds = Math.ceil(Math.log2(order.length + 1));
    const each = 2900 / rounds;
    for (const [index, tile] of order.entries()) {
      const round = Math.floor(Math.log2(index + 1));
      const at = 650 + round * each + b.random() * each * 0.2;
      // The one that was just lifted reaches back for two more.
      const next = at + each;
      const helper = order[Math.floor((index - 1) / 2)];
      const pull = helper ? { x: (helper.x - tile.x) * 0.1, y: (helper.y - tile.y) * 0.1 } : { x: 0, y: 0 };
      const tint = cover(tile, `inset:2%;border-radius:18%;background:${TINTS[(round + index) % TINTS.length]};box-shadow:0 5px 10px #00000033`, '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M8 20 V11 C8 9 11 9 11 11 V8 C11 6 14 6 14 8 V7 C14 5 17 5 17 7 V9 C17 7 20 7 20 9 V16 C22 13 25 14 23 17 L19 23 C16 26 8 26 8 20 Z" fill="#ffffff" fill-opacity="0.9"/></svg>');
      track(tint, [[at, { o: 0 }], [at + each * 0.5, { o: 1 }]]);
      track(tile.el, [[at, { y: 0 }, OUT], [at + each * 0.6, { x: pull.x, y: pull.y - b.size * 0.26, s: 1.08 }, SOFT], [at + each * 0.9, { x: 0, y: -b.size * 0.16, s: 0.96 }], [next, {}, SOFT], [next + each * 0.35, { y: b.size * 0.06 }, SOFT], [next + each * 0.7, { y: -b.size * 0.16 }], [4200 + index * 0.5, {}, SOFT], [4330 + index * 0.5, { y: b.size * 0.15 }, IN], [5150 + b.random() * 200, { y: -b.view.height * 1.05, r: 0 }]]);
      if (index < 6) tile.el.style.zIndex = '4';
    }
    b.say('pluck', ...range(rounds, (index) => 700 + index * each));
    b.say('jingle', 3700);
    b.say('whoosh', 4350);
  }],
  win: [9800, (p) => {
    p.sky('linear-gradient(#d9c4ea, #efe0f3)');
    const [w, h] = [p.width, p.room];
    const mid = w / 2;
    p.prop('', mid, w, h * 0.14).style.background = 'linear-gradient(#9a6b4a, #7a5238)';
    const foot = p.floor - h * 0.07;
    const phone = w < h * 1.2;
    const paint = Math.min(h * 0.3, w * 0.28);
    const small = Math.min(h * 0.25, w * 0.2);
    // Where they hang: two on either side, and one over the middle on a wide page beside them.
    const places = phone ? [[-0.36, 0.66], [-0.36, 0.36], [0.36, 0.66], [0.36, 0.36]] : [[-0.4, 0.48], [-0.23, 0.6], [0.23, 0.6], [0.4, 0.48]];
    const step = 1700;
    const under = 4300;
    const gold = '<svg viewBox="0 0 60 72" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2 H58 V70 H2 Z" fill="#e0b04a" stroke="#7a5414" stroke-width="2"/><path d="M8 8 H52 V64 H8 Z" fill="#5c7a94" stroke="#7a5414" stroke-width="1.6"/></svg>';
    const start = p.floor - h * 0.24;
    const lift = small * 1.06;
    for (const [x, y] of places) {
      p.prop(gold, mid + x! * w, small, small * 1.2, foot - h * y! + small * 0.5);
    }
    // Her own picture stands on the floor, and is only lines yet.
    const frame = { wide: paint * 1.24, tall: paint * 1.5 };
    const outline = catSitSvg(4, 'happy').replace(/<\/svg>$/, `${WEAR[4]}</svg>`);
    const center = p.prop(`<svg viewBox="0 0 60 72" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true"><path d="M2 2 H58 V70 H2 Z" fill="#e0b04a" stroke="#7a5414" stroke-width="2"/><path d="M8 8 H52 V64 H8 Z" fill="#fffaf0" stroke="#7a5414" stroke-width="1.6"/></svg><div class="sketch" style="position:absolute;left:22%;top:21%;width:56%;height:64%;filter:grayscale(1) contrast(0.25) brightness(1.55);opacity:0.55">${outline}</div><div class="done" style="position:absolute;left:22%;top:21%;width:56%;height:64%">${outline}</div>`, mid, frame.wide, frame.tall, start + h * 0.17);
    const held = 5900;
    track(center, [[under + 900, { y: 0 }, SOFT], [under + 1100, { y: h * 0.01 }, OUT], [held, { y: -lift }], ...range(5, (beat): Key => [held + 500 + beat * 600, { y: -lift - h * (beat % 2 ? 0 : 0.01) }, SOFT])]);
    const done = center.querySelector('.done')!;
    // The color comes up from the foot of it, as if it were poured.
    done.animate([{ clipPath: 'inset(100% -40% 0 -40%)' }, { clipPath: 'inset(-40% -40% 0 -40%)' }], { delay: held - 200, duration: 1900, easing: SOFT, fill: 'both' });
    const brush = p.prop(svg('0 0 60 20', '<path d="M18 7 H56 Q59 10 56 13 H18 Z" fill="#c98a3c" stroke="#3a2414" stroke-width="1.6"/><path d="M12 6 H20 V14 H12 Z" fill="#c4ccd4" stroke="#3a2414" stroke-width="1.6"/><path d="M12 6 C6 6 3 9 1 12 C5 14 9 14 12 14 Z" fill="#e0506b" stroke="#3a2414" stroke-width="1.6"/>'), mid + frame.wide * 0.3, paint * 0.5, paint * 0.17, start + h * 0.17 - frame.tall * 0.2);
    track(brush, [[held - 500, { o: 0, x: w * 0.4 }, OUT], [held - 200, { o: 1, x: 0, y: -lift }], ...range(9, (beat): Key => [held + beat * 210, { x: beat % 2 ? 0 : -frame.wide * 0.4, y: -lift - frame.tall * 0.06 * beat }, SOFT]), [held + 2300, { x: w * 0.5, o: 0 }]]);
    const spread = Math.min(frame.wide * 1.3, w * 0.6);
    for (const [index, [x, y]] of places.entries()) {
      const tall = small * 0.98;
      const home = { x: mid + x! * w, y: foot - h * y! + small * 0.36 };
      const cat = p.prop(sitter(index), home.x, tall * 0.78, tall, home.y);
      const at = step + index * 330;
      const goal = { x: mid + ((index - 1.5) / 3) * spread - home.x, y: foot + h * 0.02 - home.y };
      // Out over the edge of the frame, down to the floor, and under it.
      track(cat, [[at - 300, { y: 0, s: 0.86 }, SOFT], [at, { s: 1.06 }, OUT], [at + 260, { y: -small * 0.28, x: goal.x * 0.15 }, IN], [at + 620, { x: goal.x * 0.4, y: goal.y }, OUT], [at + 720, { sy: 0.88 }], [at + 820, { sy: 1 }], ...range(4, (one): Key => [at + 1000 + one * 170, { x: goal.x * (0.4 + (one + 1) * 0.15), y: goal.y - (one % 2 ? 0 : tall * 0.06) }]), [under + 900, { x: goal.x, y: goal.y }, SOFT], [under + 1100, { sy: 0.84 }, OUT], [held, { sy: 1.08 }], ...range(5, (beat): Key => [held + 500 + beat * 600, { sy: beat % 2 ? 1.08 : 1.11 }, SOFT])]);
      const arms = document.createElement('div');
      arms.style.cssText = 'position:absolute;left:4%;top:-16%;width:92%;height:62%;z-index:-1';
      arms.innerHTML = `<svg viewBox="0 0 50 40" aria-hidden="true"><path d="M9 38 L6 4 M41 38 L44 4" stroke="#2c2a36" stroke-width="8" stroke-linecap="round"/><path d="M9 38 L6 4 M41 38 L44 4" stroke="${['#e8964a', '#2f2d33', '#b1b0ab', '#fbf6ee'][index]}" stroke-width="5" stroke-linecap="round"/></svg>`;
      cat.append(arms);
      // The front legs are the arms now: four limbs, as before.
      for (const leg of cat.querySelectorAll('.pet-paw, .pet-leg-left')) track(leg, [[under + 859, { o: 1 }], [under + 860, { o: 0 }]]);
      track(arms, [[under + 850, { sy: 0, o: 0 }], [under + 860, { o: 1 }, OUT], [under + 1100, { sy: 1 }]]);
      arms.style.transformOrigin = '50% 100%';
      p.say('hop', at);
      p.say('tok', at + 620);
    }
    p.say('servo', under + 1100);
    p.say('swish', held, held + 420, held + 840, held + 1260);
    p.voice('trill2', held + 1900);
    p.say('jingle', held + 1950);
  }],
  show: { shapes: ['flower', 'heart', 'star'], colors: TINTS },
};
export default day;
