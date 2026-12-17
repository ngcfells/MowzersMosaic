/**
 * Paths shared by the scenes that fly or ride something across the view: balloons, biplanes,
 * knights and dancing saucers. A path is a list of places over time, worked out by a pure
 * planner so it can be tested; `followPath` turns it into one animation.
 */
import { lerp } from '../math';
import { animate, fixedBox, knockTile, type SceneStage, type SceneTile } from './scenes';

export interface PathPoint {
  /** Ms from the start of the scene. */
  at: number;
  x: number;
  y: number;
  /** Degrees, clockwise. */
  turn: number;
}

/** Where something is at a moment of its path: it waits at either end. */
export function pathAt(path: readonly PathPoint[], time: number): PathPoint {
  const first = path[0] ?? { at: 0, x: 0, y: 0, turn: 0 };
  if (time <= first.at) return { ...first, at: time };
  for (let index = 1; index < path.length; index += 1) {
    const to = path[index]!;
    if (time > to.at) continue;
    const from = path[index - 1]!;
    const along = (time - from.at) / Math.max(1, to.at - from.at);
    return {
      at: time,
      x: lerp(from.x, to.x, along),
      y: lerp(from.y, to.y, along),
      turn: lerp(from.turn, to.turn, along),
    };
  }
  return { ...(path[path.length - 1] ?? first), at: time };
}

/**
 * Samples a curve from `enterAt` to `exitAt`. With `heading` set, the nose follows the
 * direction of travel: 1 for a drawing that faces right, -1 for one turned to face left.
 */
export function samplePath(
  curve: (along: number) => { x: number; y: number; turn?: number },
  enterAt: number,
  exitAt: number,
  steps: number,
  heading: 0 | 1 | -1 = 0,
): PathPoint[] {
  const path: PathPoint[] = [];
  let previous = 0;
  for (let step = 0; step <= steps; step += 1) {
    const along = step / steps;
    const { x, y, turn } = curve(along);
    let angle = turn ?? 0;
    if (heading !== 0) {
      const before = curve(Math.max(0, along - 0.004));
      const after = curve(Math.min(1, along + 0.004));
      angle = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI;
      if (heading === -1) angle -= 180;
      // Keep turning the same way through a loop, instead of spinning back.
      if (step === 0) angle -= 360 * Math.round(angle / 360);
      else angle -= 360 * Math.round((angle - previous) / 360);
      previous = angle;
    }
    path.push({ at: lerp(enterAt, exitAt, along), x, y, turn: angle });
  }
  return path;
}

/** An empty, centred box that a path can move about, with a drawing in it. */
export function sceneActor(
  className: string,
  width: number,
  height: number,
  svg: string,
  facing: 1 | -1 = 1,
): { element: HTMLElement; frame: HTMLElement } {
  const element = document.createElement('div');
  element.className = `scene-actor ${className}`;
  element.style.width = `${width.toFixed(1)}px`;
  element.style.height = `${height.toFixed(1)}px`;
  const frame = document.createElement('div');
  frame.className = 'scene-actor-frame';
  if (facing === -1) frame.classList.add('is-facing-left');
  frame.innerHTML = svg;
  element.append(frame);
  return { element, frame };
}

/** Moves the middle of an element along a path. */
export function followPath(
  element: HTMLElement,
  path: readonly PathPoint[],
  width: number,
  height: number,
): void {
  const start = path[0]?.at ?? 0;
  const span = Math.max(1, (path[path.length - 1]?.at ?? 0) - start);
  animate(
    element,
    path.map((point) => ({
      offset: Math.min(1, Math.max(0, (point.at - start) / span)),
      transform: `translate(${(point.x - width / 2).toFixed(1)}px, ${(point.y - height / 2).toFixed(1)}px) rotate(${point.turn.toFixed(1)}deg)`,
    })),
    start,
    span,
  );
}

/** Puffs of coloured smoke left along a path between two moments. */
export function smokeTrail(
  layer: HTMLElement,
  path: readonly PathPoint[],
  from: number,
  to: number,
  color: string,
  size: number,
  every = 45,
  lasts = 1800,
): void {
  for (let time = from; time < to; time += every) {
    const { x, y } = pathAt(path, time);
    const puff = document.createElement('div');
    puff.className = 'scene-actor sky-smoke';
    puff.style.left = `${(x - size / 2).toFixed(1)}px`;
    puff.style.top = `${(y - size / 2).toFixed(1)}px`;
    puff.style.width = `${size.toFixed(1)}px`;
    puff.style.height = `${size.toFixed(1)}px`;
    puff.style.background = color;
    layer.append(puff);
    animate(
      puff,
      [
        { opacity: 0, transform: 'scale(0.4)' },
        { opacity: 0.85, transform: 'scale(0.8)', offset: 0.06 },
        { opacity: 0.75, transform: 'scale(1.1)', offset: 0.6 },
        { opacity: 0, transform: 'scale(1.9)' },
      ],
      time,
      lasts,
    );
  }
}

/** A tile something knocks off the board, and when. */
export interface SceneKnock {
  tile: number;
  at: number;
  fromX: number;
}

/**
 * The nearest tile to a point that nothing has claimed yet, within reach; it is claimed.
 * Returns -1 when there is none.
 */
export function claimNearest(
  tiles: readonly SceneTile[],
  taken: Set<number>,
  x: number,
  y: number,
  reach: number,
): number {
  let best = -1;
  let bestDistance = reach;
  for (const [index, tile] of tiles.entries()) {
    if (taken.has(index)) continue;
    const distance = Math.hypot(tile.x - x, tile.y - y);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  }
  if (best >= 0) taken.add(best);
  return best;
}

/** Plays a list of knocks. Adds the cells it takes off the board to `taken`. */
export function playKnocks(
  layer: HTMLElement,
  knocks: readonly SceneKnock[],
  stage: SceneStage,
  cells: readonly HTMLElement[],
  taken: Set<HTMLElement>,
): void {
  for (const knock of knocks) {
    const tile = stage.tiles[knock.tile];
    const cell = cells[knock.tile];
    if (!tile || !cell) continue;
    taken.add(cell);
    knockTile(layer, cell, tile, knock.fromX, knock.at, stage.table.bottom, knock.tile);
  }
}

/** A flash where something hits. */
export function blastAt(layer: HTMLElement, x: number, y: number, size: number, at: number): void {
  const blast = fixedBox('mech-blast', x, y, size, size);
  layer.append(blast);
  animate(
    blast,
    [
      { opacity: 0, transform: 'scale(0.15)' },
      { opacity: 1, transform: 'scale(0.8)', offset: 0.25 },
      { opacity: 0, transform: 'scale(1.4)' },
    ],
    at,
    440,
    'ease-out',
  );
}
