/**
 * Knights jousting over the board (new puzzle). Two knights gallop at each other along a
 * striped barrier; their lances break on the shields in the middle, and the hooves send the
 * tiles flying.
 *
 * Variants: the lances break and both ride back for another pass; one knight is knocked off
 * his horse and the winner rides back with the lance held high; a tourney, with two pairs
 * on two barriers; or cat knights riding capybaras, tilting with long poles that have feather
 * toys on the end. One cat is knocked off, and lands on its feet.
 *
 * The planner is pure, so the timing can be tested.
 */
import type { SoundCue, VoiceCue } from '../audio/engine';
import { clamp, lerp } from '../math';
import { knightSvg, warHorseSvg } from './critters';
import { capybaraSvg, catKnightSvg } from './pets';
import {
  claimNearest,
  followPath,
  playKnocks,
  sceneActor,
  type PathPoint,
  type SceneKnock,
} from './flight';
import {
  type SceneStage,
  animate,
  blastAt,
  fixedBox,
} from './scenes';
import type { ShuffleVariant } from './variants';

type Random = () => number;

export type JoustVariant = ShuffleVariant<'joust'>;

export interface KnightRide {
  facing: 1 | -1;
  paint: number;
  width: number;
  path: PathPoint[];
  /** When its lance strikes, or null on a ride with nobody to meet. */
  strikeAt: number | null;
  /** This knight is knocked off as it is struck. */
  falls: boolean;
  /** Rides with the lance held up. */
  salute: boolean;
  /** A cat knight on a capybara. */
  cat: boolean;
}

export interface JoustPlan {
  variant: JoustVariant;
  duration: number;
  rides: KnightRide[];
  /** The middle of each barrier. */
  barriers: { y: number; left: number; right: number; height: number }[];
  clashes: { x: number; y: number; at: number }[];
  knocks: SceneKnock[];
  sounds: SoundCue[];
  voices: VoiceCue[];
}

const RIDE_MS = 3000;
const REST_MS = 150;
export const KNIGHT_ASPECT = 0.8;

export function planJoustScene(
  stage: SceneStage,
  random: Random = Math.random,
  variant: JoustVariant = 'two-passes',
): JoustPlan {
  const { table, tiles, view } = stage;
  const board = stage.board ?? table;
  const boardWidth = table.right - table.left;
  const boardHeight = table.bottom - table.top;
  const tourney = variant === 'tourney';
  const width = clamp(boardWidth * (tourney ? 0.36 : 0.46), tourney ? 110 : 130, 250);
  const height = width * KNIGHT_ASPECT;
  const middle = (board.left + board.right) / 2;
  const off = width;
  const taken = new Set<number>();
  const rides: KnightRide[] = [];
  const barriers: JoustPlan['barriers'] = [];
  const clashes: JoustPlan['clashes'] = [];
  const knocks: SceneKnock[] = [];
  const sounds: SoundCue[] = [{ at: 0, sound: 'trumpet' }];
  const cats = variant === 'cat-knights';
  const voices: VoiceCue[] = [
    cats
      ? { at: 350, voice: 'cat', rate: 1.2 + random() * 0.15, level: 0.5 }
      : { at: 350, voice: 'horse', rate: 0.95 + random() * 0.15, level: 0.5 },
  ];
  const paints = Math.floor(random() * 4);
  const loserFacing: 1 | -1 = random() < 0.5 ? 1 : -1;

  /** The ground under one knight: the near one rides a little lower than the far one. */
  const groundOf = (lane: number, facing: 1 | -1) => lane + (facing === 1 ? height * 0.12 : -height * 0.12);

  const ride = (
    lane: number,
    facing: 1 | -1,
    paint: number,
    start: number,
    meets: boolean,
    falls: boolean,
  ): KnightRide => {
    const fromX = facing === 1 ? -off : view.width + off;
    const toX = facing === 1 ? view.width + off : -off;
    const y = groundOf(lane, facing) - height / 2;
    const path: PathPoint[] = [];
    const strides = 14;
    for (let step = 0; step <= strides; step += 1) {
      const along = step / strides;
      const beat = step % 2 === 0;
      path.push({
        at: lerp(start, start + RIDE_MS, along),
        x: lerp(fromX, toX, along),
        y: y - (beat ? 0 : height * 0.05),
        turn: (beat ? -1.5 : 2) * facing,
      });
    }
    // The lance reaches out ahead, so it strikes just before the two are level.
    const speed = Math.abs(toX - fromX) / RIDE_MS;
    const middleAt = start + (Math.abs(middle - fromX) / Math.abs(toX - fromX)) * RIDE_MS;
    const strikeAt = meets ? Math.round(middleAt - (width * 0.42) / speed) : null;
    const made: KnightRide = { facing, paint, width, path, strikeAt, falls, salute: !meets, cat: cats };
    rides.push(made);
    // Hooves: the tiles along the track go as the horse gets to them.
    const row = groundOf(lane, facing);
    const count = tourney ? 5 : 7;
    for (let hoof = 0; hoof < count; hoof += 1) {
      const x = lerp(board.left, board.right, (hoof + 0.2 + random() * 0.6) / count);
      const tile = claimNearest(tiles, taken, x, row + (random() - 0.5) * height * 0.5, height * 0.8);
      const spot = tiles[tile];
      if (!spot) continue;
      const at = start + (Math.abs(spot.x - fromX) / Math.abs(toX - fromX)) * RIDE_MS;
      knocks.push({ tile, at: Math.round(at), fromX: spot.x - facing * 10 });
    }
    return made;
  };

  const pass = (lane: number, start: number, swap: boolean, paint: number, falls: 0 | 1 | -1) => {
    const one = ride(lane, swap ? -1 : 1, paint, start, true, falls === (swap ? -1 : 1));
    ride(lane, swap ? 1 : -1, paint + 1, start, true, falls === (swap ? 1 : -1));
    const at = one.strikeAt ?? start;
    const y = lane - height * 0.66;
    clashes.push({ x: middle, y, at });
    if (cats) {
      // Feather toys meet with a swish; the unseated cat yowls and lands lightly.
      sounds.push({ at, sound: 'swish' }, { at: at + 10, sound: 'clank' });
      if (falls !== 0) {
        voices.push({ at: at + 40, voice: 'cat', rate: 0.95, level: 0.6 });
        sounds.push({ at: at + 760, sound: 'thud' });
      }
    } else {
      sounds.push({ at, sound: 'splinter' }, { at: at + 10, sound: 'clank' });
      if (falls !== 0) sounds.push({ at: at + 620, sound: 'thud' }, { at: at + 660, sound: 'clank' });
    }
    voices.push({ at: start + 100, voice: 'gallop', rate: (cats ? 1.25 : 1) + random() * 0.12, level: cats ? 0.5 : 0.75 });
    for (let shock = 0; shock < 4; shock += 1) {
      const tile = claimNearest(tiles, taken, middle, lane, boardWidth * 0.3);
      if (tile >= 0) knocks.push({ tile, at: at + shock * 35, fromX: middle });
    }
  };
  const barrier = (lane: number) =>
    barriers.push({ y: lane - height * 0.2, left: table.left, right: table.right, height: height * 0.26 });

  if (tourney) {
    const lanes = [table.top + boardHeight * 0.42, table.top + boardHeight * 0.9];
    for (const [index, lane] of lanes.entries()) {
      barrier(lane);
      pass(lane, index * 1300, index === 1, paints + index * 2, index === 0 ? 0 : loserFacing);
    }
  } else {
    const lane = table.top + boardHeight * 0.68;
    barrier(lane);
    const unseated = variant === 'unseated' || cats;
    pass(lane, 0, false, paints, unseated ? loserFacing : 0);
    const again = RIDE_MS + REST_MS;
    if (unseated) {
      // The winner left by the far side and comes back from there, lance in the air.
      const winner = loserFacing === 1 ? -1 : 1;
      ride(lane, winner === 1 ? -1 : 1, winner === 1 ? paints : paints + 1, again, false, false);
      sounds.push({ at: again, sound: 'trumpet' });
      voices.push({ at: again, voice: 'gallop', rate: 0.95, level: 0.6 });
    } else {
      pass(lane, again, true, paints, 0);
    }
  }
  const last = Math.max(...rides.map((each) => each.path[each.path.length - 1]?.at ?? 0));
  return {
    variant,
    duration: Math.round(last + 80),
    rides,
    barriers,
    clashes,
    knocks,
    sounds: sounds.sort((a, b) => a.at - b.at),
    voices: voices.sort((a, b) => a.at - b.at),
  };
}

function playRide(layer: HTMLElement, ride: KnightRide): void {
  const height = ride.width * KNIGHT_ASPECT;
  const mount = ride.cat ? capybaraSvg(ride.paint) : warHorseSvg(ride.paint);
  const { element, frame } = sceneActor(ride.cat ? 'joust-knight is-cat' : 'joust-knight', ride.width, height, mount, ride.facing);
  const rider = document.createElement('div');
  rider.className = 'joust-rider';
  rider.innerHTML = ride.cat ? catKnightSvg(ride.paint) : knightSvg(ride.paint);
  frame.append(rider);
  layer.append(element);
  followPath(element, ride.path, ride.width, height);
  const start = ride.path[0]?.at ?? 0;
  const span = (ride.path[ride.path.length - 1]?.at ?? 0) - start;
  for (const [index, leg] of Array.from(frame.querySelectorAll('.horse-leg')).entries()) {
    const swing = index < 2 ? 26 : -26;
    animate(
      leg,
      [{ rotate: `${swing}deg` }, { rotate: `${-swing * 0.8}deg`, offset: 0.5 }, { rotate: `${swing}deg` }],
      start + (index % 2) * 60,
      (RIDE_MS / 14) * 2,
      'ease-in-out',
      Math.ceil(span / ((RIDE_MS / 14) * 2)),
    );
  }
  const lance = rider.querySelector('.knight-lance');
  if (lance && ride.salute) {
    animate(lance, [{ rotate: '-62deg' }, { rotate: '-74deg', offset: 0.5 }, { rotate: '-62deg' }], start, 600, 'ease-in-out', Math.ceil(span / 600));
  }
  if (ride.strikeAt === null) return;
  const tip = rider.querySelector('.knight-lance-tip');
  if (tip) {
    animate(tip, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '14px -30px' }], ride.strikeAt, 120);
  }
  if (ride.falls && ride.cat) {
    // Knocked off backwards, a twist in the air, and down on all four feet behind the
    // capybara, which runs on without it. Then it saunters off, as if it meant to.
    animate(
      rider,
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(0.2, 0.6, 0.5, 1)' },
        { transform: 'translate(-60%, -70%) rotate(-160deg)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(0.5, 0, 0.8, 0.5)' },
        { transform: 'translate(-110%, 10%) rotate(-360deg)', opacity: 1, offset: 0.6 },
        { transform: 'translate(-120%, 14%) rotate(-360deg)', opacity: 1, offset: 0.72 },
        { transform: 'translate(-200%, 14%) rotate(-360deg)', opacity: 0 },
      ],
      ride.strikeAt,
      1300,
    );
    return;
  }
  if (ride.falls) {
    // Thrown back over the horse's tail; the horse gallops on without him.
    animate(
      rider,
      [
        { transform: 'translate(0, 0) rotate(0deg)', opacity: 1, easing: 'cubic-bezier(0.2, 0.6, 0.5, 1)' },
        { transform: 'translate(-70%, -60%) rotate(-80deg)', opacity: 1, offset: 0.4, easing: 'cubic-bezier(0.5, 0, 0.8, 0.5)' },
        { transform: 'translate(-150%, 45%) rotate(-200deg)', opacity: 1, offset: 0.85 },
        { transform: 'translate(-185%, 45%) rotate(-200deg)', opacity: 0 },
      ],
      ride.strikeAt,
      950,
    );
    return;
  }
  animate(
    rider,
    [
      { transform: 'rotate(0deg)', transformOrigin: '48% 60%' },
      { transform: 'rotate(-20deg)', transformOrigin: '48% 60%', offset: 0.25 },
      { transform: 'rotate(4deg)', transformOrigin: '48% 60%', offset: 0.7 },
      { transform: 'rotate(0deg)', transformOrigin: '48% 60%' },
    ],
    ride.strikeAt,
    700,
    'ease-out',
  );
}

export function playJoustScene(
  layer: HTMLElement,
  plan: JoustPlan,
  stage: SceneStage,
  cells: readonly HTMLElement[],
): Set<HTMLElement> {
  const taken = new Set<HTMLElement>();
  for (const barrier of plan.barriers) {
    const element = fixedBox(
      'scene-actor joust-barrier',
      (barrier.left + barrier.right) / 2,
      barrier.y,
      barrier.right - barrier.left,
      barrier.height,
    );
    layer.append(element);
    animate(
      element,
      [
        { opacity: 0, transform: 'translateY(30%) scaleY(0.2)' },
        { opacity: 1, transform: 'translateY(0) scaleY(1)' },
      ],
      0,
      320,
      'ease-out',
    );
  }
  playKnocks(layer, plan.knocks, stage, cells, taken);
  // The far knight of a pair goes behind the near one.
  for (const ride of [...plan.rides].sort((a, b) => a.facing - b.facing)) playRide(layer, ride);
  const feathers = plan.variant === 'cat-knights';
  for (const clash of plan.clashes) {
    if (!feathers) blastAt(layer, clash.x, clash.y, 90, clash.at);
    for (let shard = 0; shard < 14; shard += 1) {
      const length = 8 + ((shard * 7) % 16);
      // Feather toys burst into a flurry of feathers rather than splinters.
      const piece = feathers
        ? fixedBox('scene-actor joust-feather', clash.x, clash.y, length + 6, 7)
        : fixedBox('scene-actor joust-splinter', clash.x, clash.y, length, 4);
      if (feathers) piece.dataset.color = String(shard % 3);
      layer.append(piece);
      const angle = -Math.PI * (0.05 + (0.9 * shard) / 13);
      const reach = 50 + ((shard * 37) % 70);
      animate(
        piece,
        [
          { opacity: 0, transform: 'translate(0, 0) rotate(0deg)', easing: 'ease-out' },
          { opacity: 1, transform: 'translate(0, 0) rotate(0deg)', offset: 0.02, easing: 'ease-out' },
          {
            opacity: 1,
            offset: 0.45,
            transform: `translate(${(Math.cos(angle) * reach).toFixed(0)}px, ${(Math.sin(angle) * reach).toFixed(0)}px) rotate(${shard * 70}deg)`,
            easing: 'ease-in',
          },
          {
            opacity: 0,
            transform: `translate(${(Math.cos(angle) * reach * 1.6).toFixed(0)}px, ${(Math.sin(angle) * reach + 150).toFixed(0)}px) rotate(${shard * 150}deg)`,
          },
        ],
        clash.at,
        1000,
      );
    }
  }
  return taken;
}
