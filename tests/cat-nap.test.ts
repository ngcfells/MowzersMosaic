import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  NAP_IDLE_MS,
  NAP_LEAST,
  NAP_STRETCH,
  NAP_TIMELINE,
  NapWatch,
  planCatNap,
  playCatNap,
  type NapPlan,
} from '../src/ui/cat-nap';
import { sceneScale } from '../src/ui/scenes';
import type { Box, Size } from '../src/ui/sweep';

/* ------------------------------------------------------------------ the wait */

describe('nap watch', () => {
  /** A watch whose every call is counted, with answers that a test can change. */
  function watching(answers: { idle?: number; allowed?: boolean; room?: boolean } = {}) {
    const state = { idle: NAP_IDLE_MS, allowed: true, room: true, ...answers };
    const calls = { start: 0, wake: 0, clear: 0 };
    const watch = new NapWatch({
      idleMs: () => state.idle,
      canNap: () => state.allowed,
      start: () => {
        calls.start += 1;
        return state.room;
      },
      wake: () => {
        calls.wake += 1;
      },
      clear: () => {
        calls.clear += 1;
      },
    });
    return { watch, state, calls };
  }

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits three minutes', () => {
    expect(NAP_IDLE_MS).toBe(3 * 60 * 1000);
  });

  it('sends the cat when the wait runs out, and not a moment sooner', () => {
    const { watch, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(NAP_IDLE_MS - 1);
    expect(calls.start).toBe(0);
    expect(watch.napping).toBe(false);
    vi.advanceTimersByTime(1);
    expect(calls.start).toBe(1);
    expect(watch.napping).toBe(true);
    // Asleep, it asks for nothing more: no timer is left running.
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(NAP_IDLE_MS * 5);
    expect(calls).toEqual({ start: 1, wake: 0, clear: 0 });
  });

  it('starts the wait again at every tap or key', () => {
    const { watch, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(100_000);
    watch.poke();
    vi.advanceTimersByTime(NAP_IDLE_MS - 1);
    expect(calls.start).toBe(0);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(1);
    expect(calls.start).toBe(1);
  });

  it('wakes the cat at the next tap or key, once, and waits again', () => {
    const { watch, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(NAP_IDLE_MS);
    watch.poke();
    expect(calls.wake).toBe(1);
    expect(watch.napping).toBe(false);
    // More taps while it walks off do not wake it again.
    watch.poke();
    watch.poke();
    expect(calls.wake).toBe(1);
    expect(calls.clear).toBe(0);
    vi.advanceTimersByTime(NAP_IDLE_MS);
    expect(calls.start).toBe(2);
    expect(watch.napping).toBe(true);
  });

  it('does not send a cat that may not come, and asks again after another wait', () => {
    const { watch, state, calls } = watching({ allowed: false });
    watch.poke();
    vi.advanceTimersByTime(NAP_IDLE_MS * 2);
    expect(calls.start).toBe(0);
    expect(watch.napping).toBe(false);
    state.allowed = true;
    vi.advanceTimersByTime(NAP_IDLE_MS);
    expect(calls.start).toBe(1);
    expect(watch.napping).toBe(true);
  });

  it('is not napping when there was no room for the cat', () => {
    const { watch, state, calls } = watching({ room: false });
    watch.poke();
    vi.advanceTimersByTime(NAP_IDLE_MS);
    expect(calls.start).toBe(1);
    expect(watch.napping).toBe(false);
    // The player is not woken a cat that never came.
    watch.poke();
    expect(calls.wake).toBe(0);
    state.room = true;
    vi.advanceTimersByTime(NAP_IDLE_MS);
    expect(calls.start).toBe(2);
    expect(watch.napping).toBe(true);
  });

  it('takes the cat away at once when the board changes, and waits again', () => {
    const { watch, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(NAP_IDLE_MS);
    watch.reset();
    expect(calls).toEqual({ start: 1, wake: 0, clear: 1 });
    expect(watch.napping).toBe(false);
    watch.poke();
    expect(calls.wake).toBe(0);
    vi.advanceTimersByTime(NAP_IDLE_MS);
    expect(calls.start).toBe(2);
  });

  it('clears a cat that is still walking off when the board changes', () => {
    const { watch, calls } = watching();
    watch.poke();
    vi.advanceTimersByTime(NAP_IDLE_MS);
    watch.poke();
    watch.reset();
    expect(calls).toEqual({ start: 1, wake: 1, clear: 1 });
  });

  it('stops for good when told to', () => {
    const { watch, calls } = watching();
    watch.poke();
    watch.stop();
    expect(vi.getTimerCount()).toBe(0);
    expect(calls.clear).toBe(1);
    vi.advanceTimersByTime(NAP_IDLE_MS * 3);
    expect(calls.start).toBe(0);
  });

  it('asks how long to wait each time, and keeps to three minutes for an answer that is no time', () => {
    const { watch, state, calls } = watching({ idle: 400 });
    watch.poke();
    vi.advanceTimersByTime(400);
    expect(calls.start).toBe(1);
    for (const bad of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
      state.idle = bad;
      watch.poke();
      const before = calls.start;
      vi.advanceTimersByTime(NAP_IDLE_MS - 1);
      expect(calls.start, String(bad)).toBe(before);
      vi.advanceTimersByTime(1);
      expect(calls.start, String(bad)).toBe(before + 1);
    }
  });
});

/* ----------------------------------------------------------------- the place */

const DESKTOP: Box = { left: 20, top: 70, right: 1260, bottom: 690 };
const DESKTOP_VIEW: Size = { width: 1280, height: 720 };
const PHONE: Box = { left: 8, top: 60, right: 367, bottom: 660 };
const PHONE_VIEW: Size = { width: 375, height: 812 };

/** A board of squares `size` wide in its frame: in the middle, or at the top as on a phone. */
function layout(table: Box, columns: number, rows: number, size: number, place: 'middle' | 'top' = 'middle') {
  const width = columns * size;
  const height = rows * size;
  const left = (table.left + table.right - width) / 2;
  const top = place === 'top' ? table.top + 2 : (table.top + table.bottom - height) / 2;
  const board: Box = { left, top, right: left + width, bottom: top + height };
  return { board, table, scale: sceneScale(columns) };
}

/** Answers in turn, then the last one for ever. */
function rolls(...values: number[]): () => number {
  let next = 0;
  return () => values[Math.min(next++, values.length - 1)]!;
}

const overlap = (a: Box, b: Box, slack = 1e-6): boolean =>
  a.left < b.right - slack && a.right > b.left + slack && a.top < b.bottom - slack && a.bottom > b.top + slack;

describe('nap place', () => {
  it('lies at the side of a board that leaves room there, near the board, on the floor of the frame', () => {
    const { board, table, scale } = layout(DESKTOP, 10, 16, 36);
    const left = planCatNap({ board, table, view: DESKTOP_VIEW, scale, random: rolls(0.2) })!;
    expect(left.spot).toBe('beside');
    expect(left.from).toBe('left');
    // Two squares long on a Large board.
    expect(left.width).toBeCloseTo(72, 6);
    expect(left.height).toBeCloseTo(43.2, 6);
    expect(left.bed.bottom).toBe(table.bottom - 4);
    expect(left.bed.right).toBeLessThan(board.left);
    expect(board.left - left.bed.right).toBeLessThan(left.width * 0.25);
    expect(left.startLeft + left.width).toBeLessThan(table.left);

    const right = planCatNap({ board, table, view: DESKTOP_VIEW, scale, random: rolls(0.8) })!;
    expect(right.from).toBe('right');
    expect(right.bed.left).toBeGreaterThan(board.right);
    expect(right.bed.left - board.right).toBeLessThan(right.width * 0.25);
    expect(right.startLeft).toBeGreaterThan(table.right);
  });

  it('takes the wider side when the board is off to one side', () => {
    const { table, scale } = layout(DESKTOP, 10, 16, 36);
    const board: Box = { left: 40, top: 92, right: 400, bottom: 668 };
    for (const roll of [0.1, 0.9]) {
      const plan = planCatNap({ board, table, view: DESKTOP_VIEW, scale, random: rolls(roll) })!;
      expect(plan.spot).toBe('beside');
      expect(plan.from).toBe('right');
      expect(plan.bed.left).toBeGreaterThan(board.right);
    }
  });

  it('lies under a board that fills the frame from side to side, as on a phone', () => {
    const { board, table, scale } = layout(PHONE, 10, 16, 34, 'top');
    // The rolls: which side (the gaps are even), which way in, and how far along.
    const plan = planCatNap({ board, table, view: PHONE_VIEW, scale, random: rolls(0.3, 0.7, 0.5) })!;
    expect(plan.spot).toBe('below');
    expect(plan.from).toBe('right');
    expect(plan.width).toBeCloseTo(68, 6);
    expect(plan.bed.top).toBeGreaterThan(board.bottom);
    expect(plan.bed.bottom).toBe(table.bottom - 4);
    expect((plan.bed.left + plan.bed.right) / 2).toBeCloseTo((table.left + table.right) / 2, 6);
    expect(planCatNap({ board, table, view: PHONE_VIEW, scale, random: rolls(0.3, 0.2, 0.5) })!.from).toBe('left');
  });

  it('never lies, walks or stretches over a square', () => {
    let planned = 0;
    for (const [table, view] of [
      [DESKTOP, DESKTOP_VIEW],
      [PHONE, PHONE_VIEW],
      [{ left: 30, top: 80, right: 990, bottom: 700 }, { width: 1024, height: 768 }],
    ] as const) {
      for (const [columns, rows] of [
        [6, 10],
        [8, 13],
        [10, 16],
        [12, 19],
        [20, 12],
        [5, 5],
      ] as const) {
        for (const place of ['middle', 'top'] as const) {
          for (const size of [18, 24, 30, 36, 44, 60]) {
            for (const roll of [0, 0.25, 0.49, 0.5, 0.75, 0.999]) {
              const { board, scale } = layout(table, columns, rows, size, place);
              const plan = planCatNap({ board, table, view, scale, random: rolls(roll, 1 - roll, roll) });
              if (!plan) continue;
              planned += 1;
              const where = `${columns}x${rows} at ${size}, ${place}, ${roll}`;
              expect(overlap(plan.lane, board), where).toBe(false);
              // The bed, with the stretch, is all of it inside the lane, the frame and the window.
              const reach = (plan.width * (NAP_STRETCH - 1)) / 2;
              expect(plan.bed.left - reach, where).toBeGreaterThanOrEqual(plan.lane.left - 1e-6);
              expect(plan.bed.right + reach, where).toBeLessThanOrEqual(plan.lane.right + 1e-6);
              expect(plan.bed.left - reach, where).toBeGreaterThanOrEqual(table.left - 1e-6);
              expect(plan.bed.right + reach, where).toBeLessThanOrEqual(Math.min(table.right, view.width) + 1e-6);
              expect(plan.bed.top, where).toBeGreaterThanOrEqual(table.top);
              expect(plan.bed.bottom, where).toBeLessThanOrEqual(Math.min(table.bottom, view.height));
              expect(plan.bed.bottom - plan.bed.top, where).toBeCloseTo(plan.height, 6);
              expect(plan.bed.right - plan.bed.left, where).toBeCloseTo(plan.width, 6);
              // It starts out of sight, past the edge of the frame it is cut off at.
              const hidden =
                plan.from === 'left' ? plan.startLeft + plan.width <= table.left : plan.startLeft >= table.right;
              expect(hidden, where).toBe(true);
            }
          }
        }
      }
    }
    expect(planned).toBeGreaterThan(200);
  });

  it('does not come when the board leaves no room', () => {
    // A board that fills its frame both ways.
    const full: Box = { left: PHONE.left + 5, top: PHONE.top + 5, right: PHONE.right - 5, bottom: PHONE.bottom - 5 };
    expect(planCatNap({ board: full, table: PHONE, view: PHONE_VIEW, scale: 1 })).toBeNull();
    // A board zoomed in until it is bigger than its frame.
    const zoomed: Box = { left: -200, top: -100, right: 700, bottom: 1300 };
    expect(planCatNap({ board: zoomed, table: PHONE, view: PHONE_VIEW, scale: 1 })).toBeNull();
    // One that only sticks out at the sides is scrolled about too, whatever room is under it.
    const wide: Box = { left: -60, top: 62, right: 440, bottom: 362 };
    expect(planCatNap({ board: wide, table: PHONE, view: PHONE_VIEW, scale: 1 })).toBeNull();
    // A strip under the board too low for any cat.
    const tight = layout(PHONE, 10, 16, 34, 'top');
    const lowFrame = { ...PHONE, bottom: tight.board.bottom + 20 };
    expect(planCatNap({ board: tight.board, table: lowFrame, view: PHONE_VIEW, scale: 1 })).toBeNull();
    // No frame, no board.
    expect(
      planCatNap({ board: tight.board, table: { left: 0, top: 0, right: 0, bottom: 0 }, view: PHONE_VIEW, scale: 1 }),
    ).toBeNull();
    expect(
      planCatNap({ board: { left: 50, top: 50, right: 50, bottom: 50 }, table: PHONE, view: PHONE_VIEW, scale: 1 }),
    ).toBeNull();
  });

  it('is a smaller cat where the room is tight, but never a speck', () => {
    const { board, scale } = layout(PHONE, 10, 16, 34, 'top');
    const roomy = planCatNap({ board, table: PHONE, view: PHONE_VIEW, scale, random: rolls(0.5) })!;
    // 37 px of floor under the board, less the gaps kept clear: a cat 30 px high.
    const snug = planCatNap({
      board,
      table: { ...PHONE, bottom: board.bottom + 37 },
      view: PHONE_VIEW,
      scale,
      random: rolls(0.5),
    })!;
    expect(snug.spot).toBe('below');
    expect(snug.height).toBeCloseTo(30, 6);
    expect(snug.width).toBeCloseTo(50, 6);
    expect(snug.width).toBeLessThan(roomy.width);
    expect(snug.bed.top).toBeGreaterThanOrEqual(board.bottom);
    // A Small board has big squares and wants a big cat, but takes a small one before none.
    const small = layout(PHONE, 6, 10, 56, 'top');
    const kitten = planCatNap({ ...small, view: PHONE_VIEW, random: rolls(0.5) })!;
    expect(kitten.width).toBeLessThan(56);
    expect(kitten.width).toBeGreaterThanOrEqual(NAP_LEAST);
    // Room for a cat under 40 px across is no room: 23 px of floor here, a cat 38 px long.
    expect(
      planCatNap({ board, table: { ...PHONE, bottom: board.bottom + 30 }, view: PHONE_VIEW, scale, random: rolls(0.5) }),
    ).toBeNull();
  });

  it('keeps to the part of the frame that is on screen', () => {
    const { board, table, scale } = layout(PHONE, 10, 16, 34, 'top');
    const plan = planCatNap({ board, table, view: { width: 375, height: 650 }, scale, random: rolls(0.5) })!;
    expect(plan.bed.bottom).toBe(646);
    expect(plan.bed.top).toBeGreaterThan(board.bottom);
  });

  it('is two squares long, a tenth less on a Small board', () => {
    for (const [columns, rows] of [
      [6, 10],
      [8, 13],
      [10, 16],
      [12, 19],
    ] as const) {
      const size = 340 / columns;
      const { board, scale } = layout(PHONE, columns, rows, size, 'top');
      const table = { ...PHONE, bottom: board.bottom + 200 };
      const plan = planCatNap({ board, table, view: { width: 375, height: 2000 }, scale, random: rolls(0.5) })!;
      expect(plan.width / size, `${columns}x${rows}`).toBeCloseTo(columns === 6 ? 1.8 : 2, 6);
    }
  });

  it('pads in slowly and trots off faster, neither in a flash nor for ever', () => {
    for (const [table, view, size, place] of [
      [DESKTOP, DESKTOP_VIEW, 36, 'middle'],
      [PHONE, PHONE_VIEW, 34, 'top'],
      // A frame only a little wider than its board: a few steps and it is there.
      [{ left: 100, top: 100, right: 620, bottom: 700 }, DESKTOP_VIEW, 36, 'middle'],
    ] as const) {
      for (const roll of [0.1, 0.9]) {
        const { board, scale } = layout(table, 10, 16, size, place);
        const plan = planCatNap({ board, table, view, scale, random: rolls(roll) })!;
        expect(plan.walkMs).toBeGreaterThanOrEqual(800);
        expect(plan.walkMs).toBeLessThanOrEqual(3200);
        expect(plan.leaveMs).toBeGreaterThanOrEqual(500);
        expect(plan.leaveMs).toBeLessThanOrEqual(1900);
        expect(plan.leaveMs).toBeLessThan(plan.walkMs);
      }
    }
  });
});

/* ------------------------------------------------------------------- the cat */

describe('nap cat on the page', () => {
  interface Played {
    frames: Keyframe[];
    options: KeyframeAnimationOptions;
    cancelled: boolean;
  }

  /** Just enough of an element for the cat to be drawn, moved and taken away. */
  class FakeElement {
    className = '';
    innerHTML = '';
    dataset: Record<string, string> = {};
    style: Record<string, string> = {};
    children: FakeElement[] = [];
    parent: FakeElement | null = null;
    played: Played[] = [];
    private readonly legs: FakeElement[] = [];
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
    querySelectorAll(selector: string): FakeElement[] {
      if (selector !== '.pet-leg' || this.className !== 'cat-nap-walker') return [];
      while (this.legs.length < 4) this.legs.push(new FakeElement());
      return this.legs;
    }
    animate(frames: Keyframe[], options: KeyframeAnimationOptions) {
      const played: Played = { frames, options, cancelled: false };
      this.played.push(played);
      return {
        cancel: () => {
          played.cancelled = true;
        },
      };
    }
  }

  /** The x and the two scales of a walker's frame. */
  function posed(frame: Keyframe): { x: number; facing: number; high: number } {
    const match = /^translateX\((-?[\d.]+)px\) scale\((-?[\d.]+), (-?[\d.]+)\)$/.exec(String(frame.transform));
    if (!match) throw new Error(`not a pose: ${String(frame.transform)}`);
    return { x: Number(match[1]), facing: Number(match[2]), high: Number(match[3]) };
  }

  const live = (element: FakeElement) => element.played.filter((played) => !played.cancelled);

  function bring(from: 'left' | 'right', spot: 'beside' | 'below' = 'beside') {
    const { board, table, scale } =
      spot === 'beside' ? layout(DESKTOP, 10, 16, 36) : layout(PHONE, 10, 16, 34, 'top');
    const roll = from === 'left' ? 0.2 : 0.8;
    const plan = planCatNap({
      board,
      table,
      view: spot === 'beside' ? DESKTOP_VIEW : PHONE_VIEW,
      scale,
      random: rolls(roll, roll, 0.5),
    })!;
    expect(plan.from).toBe(from);
    const layer = new FakeElement();
    const cat = playCatNap(layer as unknown as HTMLElement, plan, 3);
    const box = layer.children[0]!;
    const [walker, sleeper] = box.children as [FakeElement, FakeElement];
    const turnIn = from === 'left' ? NAP_TIMELINE.turn : 0;
    return { plan, layer, cat, box, walker, sleeper, arrive: plan.walkMs + turnIn + NAP_TIMELINE.settle };
  }

  /** The cat's way through the frame: from out of sight to its bed, measured from the frame's corner. */
  const way = (plan: NapPlan) => ({ away: plan.startLeft - plan.clip.left, home: plan.bed.left - plan.clip.left });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('document', { createElement: () => new FakeElement() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('lays its box over the frame, with a walking cat and a sleeping one in the same coat', () => {
    const { plan, layer, box, walker, sleeper } = bring('left');
    expect(layer.children).toHaveLength(1);
    expect(box.className).toBe('cat-nap');
    expect(box.dataset).toEqual({ spot: 'beside', from: 'left', state: 'arriving' });
    expect(box.style).toMatchObject({ left: '20.0px', top: '70.0px', width: '1240.0px', height: '620.0px' });
    expect(box.children).toHaveLength(2);
    expect(walker.className).toBe('cat-nap-walker');
    expect(sleeper.className).toBe('cat-nap-sleeper');
    for (const part of [walker, sleeper]) {
      expect(part.style.width).toBe(`${plan.width.toFixed(1)}px`);
      expect(part.style.height).toBe(`${plan.height.toFixed(1)}px`);
      expect(part.style.top).toBe(`${(plan.bed.top - plan.clip.top).toFixed(1)}px`);
      expect(part.innerHTML).toContain('aria-hidden="true"');
    }
    expect(sleeper.style.left).toBe(`${way(plan).home.toFixed(1)}px`);
    expect(sleeper.innerHTML).toContain('class="cat-zzz"');
    expect(walker.innerHTML).toContain('class="pet-leg"');
  });

  it('walks in from the left looking right, turns round and lies down', () => {
    const { plan, box, walker, sleeper, arrive } = bring('left');
    const { away, home } = way(plan);
    const walk = walker.played[0]!;
    expect(walk.options.duration).toBe(arrive);
    const poses = walk.frames.map(posed);
    expect(poses.map((pose) => Number(pose.x.toFixed(1)))).toEqual(
      [away, home, home, home].map((x) => Number(x.toFixed(1))),
    );
    expect(poses.map((pose) => Math.sign(pose.facing))).toEqual([1, 1, -1, -1]);
    expect(walk.frames.map((frame) => frame.opacity)).toEqual([1, 1, 1, 0]);
    expect(walk.frames[1]!.offset).toBeCloseTo(plan.walkMs / arrive, 6);
    expect(walk.frames[2]!.offset).toBeCloseTo((plan.walkMs + NAP_TIMELINE.turn) / arrive, 6);
    // The sleeping cat is not seen until the walking one has turned.
    const lie = sleeper.played[0]!;
    expect(lie.frames.map((frame) => frame.opacity)).toEqual([0, 0, 1]);
    expect(lie.frames[1]!.offset).toBeCloseTo(walk.frames[2]!.offset!, 6);
    // Four legs swing while it walks, and stop with it.
    const legs = walker.querySelectorAll('.pet-leg');
    expect(legs).toHaveLength(4);
    for (const leg of legs) {
      const swing = leg.played[0]!;
      const span = Number(swing.options.duration) * Number(swing.options.iterations);
      expect(Math.abs(span - plan.walkMs)).toBeLessThanOrEqual(NAP_TIMELINE.stride / 2);
      expect(swing.options.fill).toBe('none');
    }

    vi.advanceTimersByTime(arrive);
    expect(box.dataset.state).toBe('arriving');
    vi.advanceTimersByTime(20);
    expect(box.dataset.state).toBe('asleep');
    // Asleep, the pictures are swapped by the styles alone, and nothing is left ticking.
    expect(live(walker)).toHaveLength(0);
    expect(live(sleeper)).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('walks in from the right looking left, and needs no turn', () => {
    const { plan, walker, arrive } = bring('right');
    const { away, home } = way(plan);
    expect(away).toBeGreaterThan(home);
    const walk = walker.played[0]!;
    expect(walk.options.duration).toBe(arrive);
    expect(arrive).toBe(plan.walkMs + NAP_TIMELINE.settle);
    const poses = walk.frames.map(posed);
    expect(poses).toHaveLength(3);
    expect(poses.map((pose) => Math.sign(pose.facing))).toEqual([-1, -1, -1]);
  });

  it('stretches and walks out the way it came when the player comes back, then is gone', () => {
    for (const from of ['left', 'right'] as const) {
      const { plan, layer, cat, box, walker, sleeper, arrive } = bring(from);
      const { away, home } = way(plan);
      vi.advanceTimersByTime(arrive + 20);
      cat.wake();
      expect(box.dataset.state).toBe('leaving');
      const out = live(walker).at(-1)!;
      const turnOut = from === 'right' ? NAP_TIMELINE.turn : 0;
      expect(Number(out.options.duration)).toBeCloseTo(NAP_TIMELINE.stretch + turnOut + plan.leaveMs, 6);
      const poses = out.frames.map(posed);
      // Up from its bed, long and low, back on its paws, and off: never higher than its picture.
      expect(Math.max(...poses.map((pose) => Math.abs(pose.facing)))).toBeCloseTo(NAP_STRETCH, 6);
      expect(Math.max(...poses.map((pose) => pose.high))).toBe(1);
      expect(poses.slice(0, -1).every((pose) => Number(pose.x.toFixed(1)) === Number(home.toFixed(1)))).toBe(true);
      expect(Number(poses.at(-1)!.x.toFixed(1))).toBe(Number(away.toFixed(1)));
      // It leaves nose first.
      expect(Math.sign(poses.at(-1)!.facing)).toBe(from === 'left' ? -1 : 1);
      expect(out.frames.at(-1)!.opacity).toBe(1);
      // The sleeping picture fades as the cat gets up.
      expect(live(sleeper).at(-1)!.frames.map((frame) => frame.opacity)).toEqual([1, 0]);

      vi.advanceTimersByTime(Number(out.options.duration));
      expect(layer.children, from).toHaveLength(1);
      vi.advanceTimersByTime(100);
      expect(layer.children, from).toHaveLength(0);
      expect(vi.getTimerCount()).toBe(0);
    }
  });

  it('turns back from where it has got to when the player comes back before it lies down', () => {
    const { plan, layer, cat, box, walker, sleeper } = bring('left');
    const { away, home } = way(plan);
    vi.advanceTimersByTime(Math.floor(plan.walkMs / 2));
    cat.wake();
    expect(box.dataset.state).toBe('leaving');
    // The walk in is called off, legs and all.
    expect(walker.played[0]!.cancelled).toBe(true);
    expect(sleeper.played[0]!.cancelled).toBe(true);
    const out = live(walker).at(-1)!;
    const poses = out.frames.map(posed);
    // No stretch: it turns round where it stands, half way, and trots back out.
    expect(poses).toHaveLength(3);
    expect(poses[0]!.x).toBeCloseTo((away + home) / 2, 0);
    expect(poses.map((pose) => pose.facing)).toEqual([1, -1, -1]);
    expect(Number(poses[2]!.x.toFixed(1))).toBe(Number(away.toFixed(1)));
    expect(Number(out.options.duration)).toBeCloseTo(NAP_TIMELINE.turn + plan.leaveMs / 2, 0);
    expect(live(sleeper)).toHaveLength(0);
    // It never becomes "asleep" afterwards.
    vi.advanceTimersByTime(Number(out.options.duration) + 100);
    expect(layer.children).toHaveLength(0);
    expect(box.dataset.state).toBe('leaving');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('gets up without a stretch when it was only just lying down', () => {
    const { plan, cat, walker } = bring('right', 'below');
    const { home } = way(plan);
    vi.advanceTimersByTime(plan.walkMs + 100);
    cat.wake();
    const out = live(walker).at(-1)!;
    const poses = out.frames.map(posed);
    expect(poses[0]!.x).toBeCloseTo(home, 0);
    expect(Math.max(...poses.map((pose) => Math.abs(pose.facing)))).toBe(1);
    expect(Number(out.options.duration)).toBeCloseTo(NAP_TIMELINE.turn + plan.leaveMs, 6);
  });

  it('wakes only once', () => {
    const { cat, walker, arrive } = bring('left');
    vi.advanceTimersByTime(arrive + 20);
    cat.wake();
    const count = walker.played.length;
    cat.wake();
    cat.wake();
    expect(walker.played).toHaveLength(count);
    expect(vi.getTimerCount()).toBe(1);
  });

  it('goes at once when the board changes, whatever it was doing, and leaves no timer behind', () => {
    for (const after of [0, 500, 60_000] as const) {
      const { layer, cat, walker, sleeper } = bring('left');
      vi.advanceTimersByTime(after);
      cat.remove();
      expect(layer.children, String(after)).toHaveLength(0);
      expect(vi.getTimerCount(), String(after)).toBe(0);
      expect(live(walker)).toHaveLength(0);
      expect(live(sleeper)).toHaveLength(0);
      // Asked again, or woken afterwards, it is still simply gone.
      cat.remove();
      cat.wake();
      expect(layer.children).toHaveLength(0);
      expect(vi.getTimerCount()).toBe(0);
    }
  });

  it('goes at once while it is walking off, too', () => {
    const { layer, cat, arrive } = bring('right');
    vi.advanceTimersByTime(arrive + 20);
    cat.wake();
    vi.advanceTimersByTime(200);
    cat.remove();
    expect(layer.children).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('never moves outside its lane', () => {
    for (const from of ['left', 'right'] as const) {
      for (const wakeAt of [300, 100_000]) {
        const { plan, cat, walker } = bring(from);
        vi.advanceTimersByTime(wakeAt);
        cat.wake();
        for (const played of walker.played) {
          for (const frame of played.frames) {
            const pose = posed(frame);
            const long = Math.abs(pose.facing);
            const middle = plan.clip.left + pose.x + plan.width / 2;
            expect(middle - (plan.width * long) / 2).toBeGreaterThanOrEqual(plan.lane.left - 0.06);
            expect(middle + (plan.width * long) / 2).toBeLessThanOrEqual(plan.lane.right + 0.06);
            expect(pose.high).toBeLessThanOrEqual(1);
          }
        }
        cat.remove();
      }
    }
  });
});
