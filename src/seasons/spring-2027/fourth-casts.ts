/**
 * Who is in a scene of May the Fourth (owner, 2026-12-24: the same backgrounds, with changes by chance in what they show). Each scene
 * keeps its place and its story; the dice say which of the dogs and the animals of the sea come along. Out of a hundred.
 */
export const CASTS = {
  'cat-tree-walker': { 'beagle-and-corgi': 45, 'captain-and-bulldog': 30, alone: 25 },
  'manta-squadron': { spy: 60, alone: 40 },
  tavern: { guests: 45, spy: 30, troopers: 25 },
  'two-suns': { spy: 45, patrol: 30, alone: 25 },
  'throne-room': { 'captain-and-bulldog': 40, 'beagle-and-corgi': 25, hunter: 20, alone: 15 },
  'under-the-sea': { puffer: 45, spy: 35, alone: 20 },
  'urchin-moon': { hunter: 65, alone: 35 },
} as const;

export type CastScene = keyof typeof CASTS;
export type CastOf<S extends CastScene> = keyof (typeof CASTS)[S] & string;

/** The cast a roll from 0 up to 1 falls on. */
export function pickCast<S extends CastScene>(scene: S, roll: number): CastOf<S> {
  const all = Object.entries(CASTS[scene]) as [CastOf<S>, number][];
  let left = roll * 100;
  for (const [name, odds] of all) {
    if (left < odds) return name;
    left -= odds;
  }
  return all[all.length - 1]![0];
}

/** Rolls for the cast of a scene. Tests can set window.mowzerCast to the one they want. */
export function castOf<S extends CastScene>(scene: S, random: () => number): CastOf<S> {
  const pinned = (globalThis as { mowzerCast?: string }).mowzerCast;
  const roll = random();
  return pinned !== undefined && Object.hasOwn(CASTS[scene], pinned) ? (pinned as CastOf<S>) : pickCast(scene, roll);
}
