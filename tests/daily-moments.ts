import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Board, Page, type DayScene } from '../src/daily/season-kit-daily';

/**
 * A browser refuses an animation whose moments go backwards, and then the whole special does not play. Which moments a
 * scene has can depend on the size of the board and of the page, so every drawn day is run on several, without a browser.
 */
const wrong: string[] = [];
let place = '';

function check(frames: unknown, options: unknown): void {
  const list = Array.isArray(frames) ? (frames as Keyframe[]) : [];
  const { delay = 0, duration = 0 } = typeof options === 'number' ? { duration: options } : (options as { delay?: number; duration?: number });
  const at = (offset: number) => Math.round(delay + offset * duration);
  let last = 0;
  for (const [index, frame] of list.entries()) {
    const { offset } = frame;
    if (Object.values(frame).some((value) => /NaN|undefined|Infinity/.test(String(value)))) wrong.push(`${place}: moment ${index} is not a number: ${JSON.stringify(frame)}`);
    if (typeof offset !== 'number') continue;
    if (offset < last) wrong.push(`${place}: moment ${index} (about ${at(offset)} ms) comes after ${at(last)} ms`);
    last = offset;
  }
  if (!Number.isFinite(delay) || !Number.isFinite(duration)) wrong.push(`${place}: delay ${delay}, duration ${duration}`);
}

/** How many parts with this class or tag a drawing has. */
function countOf(html: string, selector: string): number {
  const name = selector.split(/[\s>]+/).at(-1)!.replace(/^.*\./, '.');
  const found = name.startsWith('.') ? html.match(new RegExp(`class="[^"]*\\b${name.slice(1)}\\b`, 'g')) : html.match(new RegExp(`<${name.replace(/\W.*$/, '')}\\b`, 'g'));
  return found?.length ?? 1;
}

/** Stands for any element: whatever is asked of it is there, and what is animated is looked at. */
function anything(): HTMLElement {
  let html = '';
  const one: unknown = new Proxy(function () {}, {
    get: (_, name) => {
      if (name === Symbol.toPrimitive) return () => '';
      if (name === 'animate') return (frames: unknown, options: unknown) => { check(frames, options); return anything(); };
      if (name === 'querySelectorAll') return (selector: string) => Array.from({ length: countOf(html, selector) }, anything);
      if (name === 'children') return Array.from({ length: Math.max(1, html.match(/<svg/g)?.length ?? 0) }, anything);
      if (name === 'innerHTML') return html;
      if (['cssText', 'outerHTML', 'className', 'textContent'].includes(String(name))) return '';
      return anything();
    },
    set: (_, name, value) => {
      if (name === 'innerHTML') html = String(value);
      return true;
    },
    apply: () => anything(),
  });
  return one as HTMLElement;
}

const PAGES = [
  { name: 'phone', width: 375, height: 812 }, { name: 'small phone', width: 320, height: 568 }, { name: 'phone on its side', width: 844, height: 390 }, { name: 'tablet', width: 1024, height: 1366 },
  // A wide window has more of whatever stands in a row (January 28, 2026-12-31: its cat never came on a laptop).
  { name: 'wide', width: 1280, height: 800 }, { name: 'laptop', width: 1707, height: 1000 }, { name: 'monitor', width: 2560, height: 1440 }, { name: 'ultrawide', width: 3840, height: 1600 },
] as const;
const BOARDS = [[5, 5], [10, 10], [12, 18], [24, 24]] as const;
type Stage = ConstructorParameters<typeof Board>[1];

function stageOf({ width, height }: { width: number; height: number }, cols: number, rows: number): Stage {
  const pitch = Math.min((width - 40) / cols, (height - 260) / rows);
  const [left, top] = [(width - pitch * cols) / 2, 170];
  const table = { left: 0, right: width, top: 120, bottom: height - 60, width, height: height - 180 };
  const board = { left, right: left + pitch * cols, top, bottom: top + pitch * rows, width: pitch * cols, height: pitch * rows };
  const tiles = Array.from({ length: cols * rows }, (_, index) => ({ x: left + ((index % cols) + 0.5) * pitch, y: top + (Math.floor(index / cols) + 0.5) * pitch, size: pitch - 2 }));
  return { view: { width, height }, table, board, tiles } as unknown as Stage;
}

const DRAWN = import.meta.glob<{ default: DayScene }>(['../src/daily/*/*.ts', '!../src/daily/*/season-*.ts']);

/** In three files, which run side by side: it is the longest of the tests. */
export const checkMoments = (part: 0 | 1 | 2) => describe('the moments of the daily specials', () => {
  beforeAll(() => void vi.stubGlobal('document', anything()));
  afterAll(() => void vi.unstubAllGlobals());

  it.each(Object.keys(DRAWN).filter((_, index) => index % 3 === part).map((path) => path.slice(13)))('go forward on every board and page: %s', async (file) => {
    const { default: day } = await DRAWN[`../src/daily/${file}`]!();
    wrong.length = 0;
    // The same dice every time, so that a fault is there again when it is looked for.
    let seed = 7;
    const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    vi.spyOn(Math, 'random').mockImplementation(dice);
    for (const page of PAGES) {
      place = `win, ${page.name}`;
      day.win[1](new Page(anything(), page, page.height * 0.72, day.win[0], new Date(2027, 3, 1), dice));
      for (const [cols, rows] of BOARDS) {
        place = `new puzzle, ${page.name}, ${cols} by ${rows}`;
        const stage = stageOf(page, cols, rows);
        day.reload[1](new Board(anything(), stage, stage.tiles.map(anything), dice));
      }
    }
    vi.restoreAllMocks();
    expect([...new Set(wrong)].slice(0, 6)).toEqual([]);
  });
});
