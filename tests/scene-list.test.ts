import { describe, expect, it } from 'vitest';
import { SCENES, isSceneKind } from '../src/ui/scene-list';
import { SHUFFLE_VARIANTS } from '../src/ui/variants';

/** These sweep the board's own tiles away instead of playing a scene. */
const SWEEPS = ['paws', 'gust', 'fish', 'tiles'];

describe('the scene list', () => {
  it('has every new-puzzle animation that is not a sweep, and the laughing mice', () => {
    const scenes = Object.keys(SHUFFLE_VARIANTS).filter((kind) => !SWEEPS.includes(kind));
    expect(Object.keys(SCENES).sort()).toEqual([...scenes, 'snicker'].sort());
  });

  it('knows a scene from a sweep, and is not fooled by built-in names', () => {
    expect(isSceneKind('ufo')).toBe(true);
    for (const kind of [...SWEEPS, 'random', 'none', 'toString']) expect(isSceneKind(kind)).toBe(false);
  });
});
