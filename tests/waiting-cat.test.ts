import { describe, expect, it } from 'vitest';
import { catLookFace } from '../src/ui/cat-looks';
import { CAT_FACES, catSitSvg } from '../src/ui/pets';
import { GAZES, WAITING_ACTS, WAITING_WAIT } from '../src/ui/waiting-cat';

describe('the cat that waits beside the buttons of a finished pack', () => {
  it('sits with its eyes open in every coat, with one face and four paws', () => {
    for (const coat of CAT_FACES) {
      const svg = catSitSvg(coat, 'calm', 'up', { face: catLookFace(25, 20, 13, coat, 'awake') });
      expect(svg.match(/class="pet-cat-face"/g)).toHaveLength(1);
      expect(svg).toContain('class="cat-pupils"');
      expect(svg.match(/class="pet-foot"/g)).toHaveLength(2);
      expect(svg).toContain('pet-leg-left');
      expect(svg).toContain('pet-paw');
    }
  });

  it('looks toward the buttons first of all, and its pupils stay in its eyes', () => {
    expect(WAITING_ACTS).toContain('wash');
    for (const [[x]] of GAZES.next) expect(x).toBeGreaterThan(0);
    for (const [[x, y]] of Object.values(GAZES).flat()) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    expect(WAITING_WAIT.first).toBeLessThan(WAITING_WAIT.least);
  });
});
