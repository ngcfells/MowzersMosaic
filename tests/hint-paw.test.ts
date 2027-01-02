import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAT_COATS } from '../src/ui/cat-arm';
import { HELPER_ARMS, helperCat, pickHelperCat } from '../src/ui/helper-cat';
import { HINT_PAW_TIMELINE, PAUSE_MS, REST_MS, SLIDE_PAW, planHintPaw, planPathPaw, planSlidePaw, playHintPaw, playPawPasses, type HintPawPlan, type PawPass } from '../src/ui/hint-paw';
import { CAT_FACES } from '../src/ui/pets';
import { sceneScale } from '../src/ui/scenes';
import type { Box } from '../src/ui/sweep';

/** A board of squares `size` wide, centred in a frame, as the game lays it out. */
function layout(columns: number, rows: number, size: number, table: Box) {
  const width = columns * size;
  const height = rows * size;
  const left = (table.left + table.right - width) / 2;
  const top = (table.top + table.bottom - height) / 2;
  const board: Box = { left, top, right: left + width, bottom: top + height };
  const cell = (column: number, row: number): Box => ({
    left: left + column * size,
    top: top + row * size,
    right: left + (column + 1) * size,
    bottom: top + (row + 1) * size,
  });
  return { board, table, cell, scale: sceneScale(columns) };
}

const PHONE: Box = { left: 8, top: 60, right: 367, bottom: 660 };
const DESKTOP: Box = { left: 20, top: 70, right: 1260, bottom: 690 };

/** How far into the frame the middle of the paw is, measured from the side it comes from. */
function pawMiddle(plan: HintPawPlan, time: number): number {
  return plan.actor.pose(time).pivot + plan.actor.length - plan.thickness * 0.5;
}

function planFor(table: Box, column: number, row: number, columns = 10, rows = 16, size = 34) {
  const { board, cell, scale } = layout(columns, rows, size, table);
  const plan = planHintPaw({ cells: [cell(column, row)], board, table, scale });
  if (!plan) throw new Error('no plan');
  return plan;
}

describe('hint paw', () => {
  it('goes from square to square in the order given when it has a pace, as Roll back needs (owner, 2026-12-31)', () => {
    const { board, cell, scale } = layout(10, 16, 34, PHONE);
    const cells = [cell(8, 9), cell(1, 2), cell(5, 12), cell(1, 2)];
    const plan = planHintPaw({ cells, pace: 400, board, table: PHONE, scale })!;
    expect(plan.taps.map((tap) => tap.cell)).toEqual([0, 1, 2, 3]);
    expect(plan.taps[3]!.at - plan.taps[0]!.at).toBeCloseTo(1200);
    expect(planHintPaw({ cells, board, table: PHONE, scale })!.taps.map((tap) => tap.cell)).not.toEqual([0, 1, 2, 3]);
  });

  it('comes from the nearer side of the frame, along the square’s own row', () => {
    const left = planFor(DESKTOP, 2, 5);
    expect(left.side).toBe('left');
    expect(left.actor.heading).toBe(0);
    expect(left.actor.edge.x).toBe(0);
    expect(left.actor.edge.y).toBeCloseTo(left.taps[0]!.y - DESKTOP.top, 6);

    const right = planFor(DESKTOP, 7, 11);
    expect(right.side).toBe('right');
    expect(right.actor.heading).toBe(180);
    expect(right.actor.edge.x).toBe(DESKTOP.right - DESKTOP.left);
    expect(right.actor.edge.y).toBeCloseTo(right.taps[0]!.y - DESKTOP.top, 6);
  });

  it('shows something slowly: it touches the square, draws back so that it can be seen, and holds when asked', () => {
    const { board, cell, scale } = layout(6, 10, 48, PHONE);
    const square = cell(2, 4);
    for (const hold of [undefined, 1000]) {
      const every = 2500;
      const plan = planHintPaw({ cells: [square, square, square], every, hold, side: 'right', board, table: PHONE, scale })!;
      expect(plan.side).toBe('right');
      const wanted = PHONE.right - plan.taps[0]!.x;
      for (const [index, { at }] of plan.taps.entries()) {
        const landed = HINT_PAW_TIMELINE.reachEnd + index * every;
        expect(plan.actor.pose(at).contact).toBe(true);
        expect(pawMiddle(plan, at)).toBeGreaterThan(wanted);
        // The square answers while a holding paw is still down.
        if (hold) expect(plan.actor.pose(landed + hold - 20).contact).toBe(true);
        // Then the end of the paw is off the square.
        const drawn = landed + (hold ?? 150) + 200;
        expect(plan.actor.pose(drawn).contact).toBe(false);
        expect(pawMiddle(plan, drawn) + plan.thickness * 0.5).toBeLessThan(wanted - 48 / 2);
      }
      expect(plan.taps[2]!.at - plan.taps[1]!.at).toBe(every);
      expect(pawMiddle(plan, plan.duration)).toBeLessThan(0);
    }
  });

  it('slides along a row from the left to the right, as often as asked, and leaves the row in sight between', () => {
    const { board, cell, scale } = layout(6, 10, 48, PHONE);
    const cells = [0, 1, 2, 3, 4].map((column) => cell(column, 4));
    for (const hold of [0, 1000]) {
      const plan = planSlidePaw({ cells, side: 'right', ways: [[0, 4], [2, 0, 4], [4, 0]], hold, board, table: PHONE, scale })!;
      // Left to right; from the middle to the left and on to the right; right to left.
      expect(plan.taps.map(({ cell: nr }) => nr)).toEqual([0, 1, 2, 3, 4, 7, 6, 5, 8, 9, 14, 13, 12, 11, 10]);
      for (const [index, { at, x }] of plan.taps.entries()) {
        if (index > 0) expect(at).toBeGreaterThan(plan.taps[index - 1]!.at);
        expect(plan.actor.pose(at).contact).toBe(true);
        // On the square, or just over its edge.
        expect(Math.abs(pawMiddle(plan, at) - (PHONE.right - x))).toBeLessThan(48 / 2 + plan.thickness * 0.1 + 1);
      }
      for (const time of [5, 10]) {
        // It rests on the last tile before it goes.
        const end = plan.taps[time - 1]!;
        for (const later of [200, SLIDE_PAW.rest]) {
          expect(plan.actor.pose(end.at + later).contact).toBe(true);
          expect(Math.abs(pawMiddle(plan, end.at + later) - (PHONE.right - end.x))).toBeLessThan(48 / 2);
        }
        const seen = end.at + SLIDE_PAW.rest + 700;
        expect(plan.actor.pose(seen).contact).toBe(false);
        expect(pawMiddle(plan, seen) + plan.thickness * 0.5).toBeLessThan(PHONE.right - cells[4]!.right + 1);
      }
      expect(pawMiddle(plan, plan.duration)).toBeLessThan(0);
    }
  });

  it('slides over a block of squares in one motion, with one press, around the outside and into the middle', () => {
    const { board, cell, scale } = layout(6, 10, 48, PHONE);
    const cells = [[1, 3], [2, 3], [3, 3], [3, 4], [3, 5], [2, 5], [1, 5], [1, 4], [2, 4]].map(([column, row]) => cell(column!, row!));
    for (const hold of [0, 1000]) {
      const plan = planPathPaw({ cells, side: 'right', hold, board, table: PHONE, scale })!;
      expect(plan.taps.map(({ cell: nr }) => nr)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
      const downAt = (time: number) => {
        const next = plan.rows.findIndex(({ at }) => at >= time);
        const [one, two] = [plan.rows[Math.max(0, next - 1)]!, plan.rows[next]!];
        return two.at === one.at ? two.down : one.down + ((two.down - one.down) * (time - one.at)) / (two.at - one.at);
      };
      for (const { at, x, y } of plan.taps) {
        expect(Math.abs(pawMiddle(plan, at) - (PHONE.right - x))).toBeLessThan(48 / 2 + plan.thickness * 0.1 + 6);
        expect(Math.abs(downAt(Math.max(at, plan.rows[0]!.at)) - (y - plan.taps[0]!.y))).toBeLessThan(48 / 2 + 6);
      }
      // It rests on the last square before it goes.
      const end = plan.taps.at(-1)!;
      for (const later of [200, SLIDE_PAW.rest]) {
        expect(plan.actor.pose(end.at + later).contact).toBe(true);
        expect(Math.abs(pawMiddle(plan, end.at + later) - (PHONE.right - end.x))).toBeLessThan(48 / 2);
      }
      // Never up between the first square and the last, and never a jump.
      let presses = 0;
      let last = false;
      for (let time = 0; time <= plan.duration; time += 5) {
        const { contact } = plan.actor.pose(time);
        if (contact && !last) presses += 1;
        if (contact && time > plan.rows[0]!.at + 5) expect(Math.hypot(pawMiddle(plan, time) - pawMiddle(plan, time - 5), downAt(time) - downAt(time - 5))).toBeLessThan(2.5);
        last = contact;
      }
      expect(presses).toBe(1);
      expect(pawMiddle(plan, plan.duration)).toBeLessThan(0);
    }
  });

  it('slides over a block from the left as from the right', () => {
    const { board, cell, scale } = layout(6, 10, 48, PHONE);
    const [left, right] = (['left', 'right'] as const).map((side) => {
      const cells = [[1, 3], [2, 3], [2, 4], [1, 4]].map(([column, row]) => cell(side === 'left' ? column! : 5 - column!, row!));
      return planPathPaw({ cells, side, hold: 0, board, table: PHONE, scale })!;
    });
    expect(left!.duration).toBe(right!.duration);
    for (let time = 0; time <= left!.duration; time += 50) expect(pawMiddle(left!, time)).toBeCloseTo(pawMiddle(right!, time), 3);
  });

  it('lands the middle of the paw on the middle of the square, and presses once', () => {
    for (const [table, column, row] of [
      [DESKTOP, 0, 0],
      [DESKTOP, 9, 15],
      [PHONE, 4, 8],
      [PHONE, 5, 0],
    ] as const) {
      const plan = planFor(table, column, row);
      const wanted = plan.side === 'left' ? plan.taps[0]!.x - table.left : table.right - plan.taps[0]!.x;
      // Down on the square when the reach ends and again when the press lets go; a little deeper between.
      expect(pawMiddle(plan, HINT_PAW_TIMELINE.reachEnd)).toBeCloseTo(wanted, 6);
      expect(pawMiddle(plan, HINT_PAW_TIMELINE.press[1])).toBeCloseTo(wanted, 6);
      const deepest = pawMiddle(plan, plan.taps[0]!.at);
      expect(deepest).toBeGreaterThan(wanted);
      expect(deepest - wanted).toBeLessThanOrEqual(plan.thickness * 0.1 + 1e-6);
      // Straight along the row by then: no swing left.
      expect(plan.actor.pose(plan.taps[0]!.at).swing).toBeCloseTo(0, 6);

      let presses = 0;
      let down = false;
      for (let time = 0; time <= plan.duration; time += 5) {
        const contact = plan.actor.pose(time).contact;
        if (contact && !down) presses += 1;
        down = contact;
      }
      expect(presses).toBe(1);
    }
  });

  it('is slow enough to follow, starts and ends out of sight, and never shows its shoulder', () => {
    const plan = planFor(DESKTOP, 4, 7);
    expect(plan.duration).toBe(HINT_PAW_TIMELINE.duration);
    expect(plan.duration).toBeGreaterThanOrEqual(700);
    expect(plan.duration).toBeLessThanOrEqual(900);
    expect(plan.taps[0]!.at).toBeLessThan(plan.duration * 0.6);
    const tip = (time: number) => plan.actor.pose(time).pivot + plan.actor.length;
    expect(tip(0)).toBeLessThan(0);
    expect(tip(plan.duration)).toBeLessThan(0);
    for (let time = 0; time <= plan.duration; time += 5) {
      const pose = plan.actor.pose(time);
      expect(pose.pivot).toBeLessThan(-plan.thickness * 0.5);
      expect(Math.abs(pose.swing)).toBeLessThanOrEqual(4);
    }
  });

  it('is drawn inside the board’s frame and nowhere else', () => {
    for (const table of [PHONE, DESKTOP]) {
      const plan = planFor(table, 3, 3);
      expect(plan.clip).toEqual(table);
      expect(plan.taps[0]!.x).toBeGreaterThan(plan.clip.left);
      expect(plan.taps[0]!.x).toBeLessThan(plan.clip.right);
      // The arm lies along one row: it is about a square thick, so it stays clear of the frame's top and bottom.
      expect(plan.thickness).toBeLessThan(34 * 1.3);
    }
  });

  it('is left out when the square is not in view', () => {
    const { board, cell, scale } = layout(10, 16, 80, PHONE);
    // A zoomed board runs past its frame: the first square is far outside it.
    expect(planHintPaw({ cells: [cell(0, 0)], board, table: PHONE, scale })).toBeNull();
    expect(planHintPaw({ cells: [cell(5, 8)], board, table: PHONE, scale })).not.toBeNull();
    const none: Box = { left: 0, top: 0, right: 0, bottom: 0 };
    expect(planHintPaw({ cells: [cell(5, 8)], board, table: none, scale })).toBeNull();
  });

  it('is about one square across at every board size', () => {
    for (const [columns, rows] of [
      [6, 10],
      [8, 13],
      [10, 16],
      [12, 19],
    ] as const) {
      const size = Math.floor(359 / columns);
      const { board, table, cell, scale } = layout(columns, rows, size, PHONE);
      const plan = planHintPaw({ cells: [cell(1, 1)], board, table, scale })!;
      expect(plan.thickness / size, `${columns}x${rows}`).toBeGreaterThan(columns === 6 ? 1 : 1.05);
      expect(plan.thickness / size, `${columns}x${rows}`).toBeLessThan(1.25);
    }
  });

  it('wears the coat it is given', () => {
    const { board, cell, scale } = layout(10, 16, 34, PHONE);
    const coat = CAT_COATS.find((candidate) => candidate.id === 'tuxedo')!;
    const plan = planHintPaw({ cells: [cell(2, 2)], board, table: PHONE, scale, coat })!;
    expect(plan.actor.svg()).toContain('data-coat="tuxedo"');
    expect(plan.actor.svg()).toContain('aria-hidden="true"');
  });
});

describe('a pass over several squares', () => {
  const at = (list: readonly (readonly [number, number])[], presses: 1 | 2 = 1) => {
    const { board, cell, scale } = layout(10, 16, 34, PHONE);
    return planHintPaw({ cells: list.map(([column, row]) => cell(column, row)), presses, board, table: PHONE, scale })!;
  };

  it('taps each of them once, row by row, out along one and back along the next', () => {
    const plan = at([[4, 6], [1, 5], [3, 5], [2, 6], [2, 5]]);
    expect(plan.side).toBe('left');
    expect(plan.taps.map(({ cell }) => cell)).toEqual([1, 4, 2, 0, 3]);
    for (let tap = 1; tap < plan.taps.length; tap += 1) expect(plan.taps[tap]!.at).toBeGreaterThan(plan.taps[tap - 1]!.at + 80);
    // The middle of the paw is on the square, along the row and down the board, as it lands there.
    for (const { x, y, at: when } of plan.taps) {
      const landed = when - (HINT_PAW_TIMELINE.press[1] - HINT_PAW_TIMELINE.press[0]) / 2;
      expect(pawMiddle(plan, landed)).toBeCloseTo(x - PHONE.left, 0);
      expect(plan.rows.find((row) => row.at === landed)!.down).toBeCloseTo(y - plan.taps[0]!.y, 6);
      expect(plan.actor.pose(when).contact).toBe(true);
    }
  });

  it('is never long, however many there are, and starts and ends out of sight', () => {
    const many = Array.from({ length: 9 }, (_, index) => [3 + (index % 3), 4 + Math.floor(index / 3)] as const);
    for (const list of [many.slice(0, 1), many.slice(0, 2), many.slice(0, 5), many]) {
      const plan = at(list);
      expect(plan.duration).toBeLessThanOrEqual(2500);
      const tip = (time: number) => plan.actor.pose(time).pivot + plan.actor.length;
      expect(tip(0)).toBeLessThan(0);
      expect(tip(plan.duration)).toBeLessThan(0);
      for (let time = 0; time <= plan.duration; time += 10) expect(plan.actor.pose(time).pivot).toBeLessThan(-plan.thickness * 0.5);
    }
  });

  it('tap-taps the clues: two presses on each', () => {
    const plan = at([[4, 6], [6, 6]], 2);
    let presses = 0;
    let down = false;
    for (let time = 0; time <= plan.duration; time += 2) {
      const { contact } = plan.actor.pose(time);
      if (contact && !down) presses += 1;
      down = contact;
    }
    expect(presses).toBe(4);
  });

  it('draws back beside a clue after the tap-tap and rests there, so that it can be read', () => {
    const plan = at([[4, 6]], 2);
    const once = at([[4, 6]], 1);
    expect(plan.duration - once.duration).toBeGreaterThanOrEqual(REST_MS);
    // Half a second after the second tap it points at the clue from beside it, and does not cover its number.
    const second = plan.taps[0]!.at + 200;
    const away = plan.taps[0]!.x - PHONE.left - pawMiddle(plan, second + 500);
    expect(away).toBeGreaterThan(plan.thickness * 0.95);
    expect(away).toBeLessThan(plan.thickness * 1.2);
  });

  it('leaves out the squares that are not in view', () => {
    const { board, cell, scale } = layout(10, 16, 80, PHONE);
    const plan = planHintPaw({ cells: [cell(0, 0), cell(5, 8), cell(9, 15)], board, table: PHONE, scale })!;
    expect(plan.taps.map((tap) => tap.cell)).toEqual([1]);
  });
});

describe('the passes of Show me', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const run = (hidden: readonly number[] = []) => {
    const { board, cell, scale } = layout(10, 16, 34, PHONE);
    const log: string[] = [];
    const pass = (name: string, cells: number[], presses: 1 | 2): PawPass => ({ cells, presses, onTap: (index) => log.push(`${name}${index}`) });
    const stop = playPawPasses(
      [pass('clue ', [23, 24], 2), pass('fill ', [33, 34, 35], 1), pass('clear ', [43], 1)],
      ({ cells, presses }) =>
        planHintPaw({
          cells: cells.map((index) => (hidden.includes(index) ? { left: -90, top: 0, right: -80, bottom: 10 } : cell(index % 10, Math.floor(index / 10)))),
          presses, board, table: PHONE, scale,
        }),
      ({ taps }) => {
        log.push(`paw on ${taps.length}`);
        return () => log.push('paw off');
      },
      () => log.push('done'),
    );
    return { log, stop };
  };

  it('shows the clues, then what is filled, then what is cleared, and is over within eight seconds', () => {
    const { log } = run();
    expect(log).toEqual(['paw on 2']);
    vi.advanceTimersByTime(8000);
    expect(log.filter((line) => !line.startsWith('paw off'))).toEqual([
      'paw on 2', 'clue 23', 'clue 24', 'paw on 3', 'fill 33', 'fill 34', 'fill 35', 'paw on 1', 'clear 43', 'done',
    ]);
    expect(vi.getTimerCount()).toBe(0);
    expect(PAUSE_MS).toBeGreaterThan(300);
  });

  it('marks what the paw cannot reach without it, and goes on', () => {
    const { log } = run([23, 24, 34]);
    expect(log).toEqual(['clue 23', 'clue 24', 'fill 34', 'paw on 2']);
    vi.runAllTimers();
    expect(log.at(-1)).toBe('done');
    expect(log).toContain('clear 43');
  });

  it('stops at once when the player goes on, and says so once', () => {
    const { log, stop } = run();
    vi.advanceTimersByTime(260);
    stop();
    stop();
    expect(log.filter((line) => line === 'done')).toHaveLength(1);
    expect(log).toContain('paw off');
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('hint paw on the page', () => {
  /** Just enough of an element for the paw to be put on a layer and taken off it. */
  class FakeElement {
    className = '';
    innerHTML = '';
    dataset: Record<string, string> = {};
    style: Record<string, string> = {};
    classList = { toggle: () => false };
    children: FakeElement[] = [];
    parent: FakeElement | null = null;
    append(...nodes: FakeElement[]): void {
      for (const node of nodes) {
        node.parent = this;
        this.children.push(node);
      }
    }
    remove(): void {
      if (!this.parent) return;
      this.parent.children = this.parent.children.filter((child) => child !== this);
      this.parent = null;
    }
  }

  const show = () => {
    const layer = new FakeElement();
    const plan = planFor(PHONE, 2, 4);
    const stop = playHintPaw(layer as unknown as HTMLElement, plan);
    return { layer, plan, stop };
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('document', { createElement: () => new FakeElement() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('lays its box over the frame and takes itself away when it has gone', () => {
    const { layer, plan } = show();
    expect(layer.children).toHaveLength(1);
    const box = layer.children[0]!;
    expect(box.className).toBe('hint-paw');
    expect(box.dataset.side).toBe(plan.side);
    expect(box.style).toMatchObject({ left: '8.0px', top: '60.0px', width: '359.0px', height: '600.0px' });
    // The arm itself is inside the box, so the box clips it.
    expect(box.children).toHaveLength(1);
    expect(box.children[0]!.className).toBe('hint-paw-rows');
    expect(box.children[0]!.children[0]!.className).toBe('sweep-actor cat-arm');

    vi.advanceTimersByTime(plan.duration);
    expect(layer.children).toHaveLength(1);
    vi.advanceTimersByTime(100);
    expect(layer.children).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('goes at once when the player moves on, and leaves no timer behind', () => {
    const { layer, stop } = show();
    vi.advanceTimersByTime(120);
    stop();
    expect(layer.children).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
    // Asked twice, it is still simply gone.
    stop();
    expect(layer.children).toHaveLength(0);
  });

  it('keeps two taps apart: stopping the first leaves the second', () => {
    const layer = new FakeElement();
    const first = playHintPaw(layer as unknown as HTMLElement, planFor(PHONE, 2, 4));
    first();
    const plan = planFor(PHONE, 7, 9);
    playHintPaw(layer as unknown as HTMLElement, plan);
    first();
    expect(layer.children).toHaveLength(1);
    expect(layer.children[0]!.dataset.side).toBe('right');
    vi.runAllTimers();
    expect(layer.children).toHaveLength(0);
  });
});

describe('helper cat', () => {
  it('has an arm for every face, in the same coat', () => {
    expect(HELPER_ARMS).toHaveLength(CAT_FACES.length);
    for (const [paint, face] of CAT_FACES.entries()) {
      const cat = helperCat(paint);
      expect(cat.paint).toBe(paint);
      expect(cat.arm.id).toBe(HELPER_ARMS[paint]);
      // The same cat: both drawings share the outline colour, or (the black cat) differ by a shade.
      const same = cat.arm.fur === face.fur || cat.arm.id === 'black';
      expect(same, cat.arm.id).toBe(true);
    }
  });

  it('wraps a number that is not a coat, and picks every cat', () => {
    expect(helperCat(CAT_FACES.length).paint).toBe(0);
    expect(helperCat(-1).paint).toBe(CAT_FACES.length - 1);
    expect(helperCat(2.9).paint).toBe(2);
    const seen = new Set<string>();
    for (let roll = 0; roll < 1; roll += 0.01) seen.add(pickHelperCat(() => roll).arm.id);
    // A cat with long fur has the arm of the short-haired one of its color.
    expect([...seen].sort()).toEqual([...new Set(HELPER_ARMS)].sort());
    expect(pickHelperCat(() => 1).paint).toBe(CAT_FACES.length - 1);
  });
});
