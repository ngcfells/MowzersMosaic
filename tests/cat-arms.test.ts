import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { CAT_FACES, catArm, catCoat, catHold, catSitSvg, sitShoulder } from '../src/ui/pets';

const count = (text: string, part: string) => text.split(part).length - 1;

describe('the sitting cat that holds something', () => {
  it('is the cat it always was when no pose is given', () => {
    let all = '';
    for (let paint = 0; paint < CAT_FACES.length; paint += 1) {
      for (const mood of ['calm', 'scared', 'happy'] as const) {
        for (const ears of ['up', 'flat'] as const) all += catSitSvg(paint, mood, ears);
      }
    }
    // The drawings of every coat, mood and ear as they were before the pose came: a change here changes every sitting cat.
    expect(createHash('sha256').update(all).digest('hex')).toBe('e32ef2ef7f0121b9f3df80dc7ce7ea025101b610a5b6846c2131c54a2262072c');
    expect(all).not.toContain('pet-foot');
  });

  it('leaves out the front legs it is asked to, so the arms make four limbs and not six', () => {
    // The line down the side of a front leg, as often as the two legs draw it.
    const legs = (text: string) => count(text, 'c-0.1 5 0.1 10 0.2 13.6');
    const whole = catSitSvg(0);
    const front = legs(whole);
    expect(front).toBeGreaterThan(0);
    expect(legs(catSitSvg(0, 'calm', 'up', { front: 'none' }))).toBe(0);
    expect(legs(catSitSvg(0, 'calm', 'up', { front: 'left' }))).toBe(front / 2);
    expect(catSitSvg(0, 'calm', 'up', { front: 'left' })).not.toContain('pet-paw');
    expect(catSitSvg(0, 'calm', 'up', { front: 'right' })).toContain('pet-paw');
    // The hind paws can step, and what goes under the chin lies behind the face.
    const posed = catSitSvg(0, 'calm', 'up', { front: 'none', under: '<g id="under"/>' });
    expect(count(posed, 'class="pet-foot"')).toBe(2);
    expect(posed.indexOf('id="under"')).toBeLessThan(posed.indexOf('pet-cat-face'));
  });

  it('draws the arms under what they hold and the toes over it', () => {
    const coat = catCoat(3);
    const held = catHold(coat, '<g id="thing"/>', [[-1, [18, 44]], [1, [32, 44]]]);
    const [before, after] = held.split('<g id="thing"/>');
    expect(before).toBe(catArm(coat, sitShoulder(-1), [18, 44]) + catArm(coat, sitShoulder(1), [32, 44]));
    expect(after).toContain(coat.line);
    expect(after!.length).toBeGreaterThan(0);
    // An arm starts at its shoulder and is wider there than at the wrist.
    expect(sitShoulder(-1)[0]).toBeLessThan(25);
    expect(sitShoulder(1)[0]).toBeGreaterThan(25);
  });
});
