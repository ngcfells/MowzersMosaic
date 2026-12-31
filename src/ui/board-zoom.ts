import { clamp } from '../math';
import { byId } from './dom';

interface TouchPoint {
  x: number;
  y: number;
  /** When it came down (event time), and whether that was on the board. */
  since: number;
  onBoard: boolean;
}

/** Away from the board, two fingers are a pinch only if they come down this close together (ms): a thumb that holds the phone is none. */
const TOGETHER = 400;

/** Windows, the menu and floating panels: a pinch there zooms nothing. */
const COVERS = 'dialog, [role="dialog"], #app-menu';

interface PinchGesture {
  ids: [number, number];
  startDistance: number;
  startZoom: number;
  anchorX: number;
  anchorY: number;
  startMidX: number;
  startMidY: number;
  /** From the middle of the fingers to the nearest point of the board's box: zero for a pinch on the board. */
  shiftX: number;
  shiftY: number;
  moved: boolean;
}

/** What the zoom needs from the app around it. */
export interface BoardZoomDeps {
  board: HTMLElement;
  /** The scrolling box around the board. */
  viewport: HTMLElement;
  touchScreen: boolean;
  /** The board in play, or null when there is none. */
  puzzleSize(): { width: number; height: number } | null;
  /** A second finger came down: end any tap or stroke the first one started. */
  beforePinch(): void;
  /** Board taps before this time (performance.now) are ignored. */
  suppressTapsUntil(time: number): void;
  announce(message: string): void;
  focusActiveCell(): void;
}

/**
 * Board zoom: the zoom buttons, a pinch with two fingers or on a trackpad, and
 * the square size that makes the board fill its viewport. A pinch anywhere on the
 * game screen zooms the board and never the page (owner, 2026-12-31). Words grow
 * with Settings > Text size (up to 200%) or the browser's own zoom (Ctrl and +).
 */
export class BoardZoom {
  private zoom = 1;
  private readonly touchPoints = new Map<number, TouchPoint>();
  private pinchGesture: PinchGesture | null = null;
  private pinchFrame = 0;
  private wheelZoom = 1;
  private wheelTimer = 0;
  private controlHeld = false;
  private readonly controls = byId<HTMLDivElement>('zoom-controls');
  private readonly label = byId<HTMLSpanElement>('board-zoom-label');
  private readonly hint = byId<HTMLSpanElement>('zoom-settings-hint');
  private readonly outButton = byId<HTMLButtonElement>('zoom-out');
  private readonly resetButton = byId<HTMLButtonElement>('zoom-reset');
  private readonly inButton = byId<HTMLButtonElement>('zoom-in');

  constructor(private readonly deps: BoardZoomDeps) {
    this.inButton.addEventListener('click', () => this.stepZoom(0.15));
    this.outButton.addEventListener('click', () => this.stepZoom(-0.15));
    this.resetButton.addEventListener('click', () => this.resetToFit());
    document.addEventListener('pointerdown', (event) => this.onPointerDown(event), { passive: false });
    document.addEventListener('pointermove', (event) => this.onPointerMove(event), { passive: false });
    document.addEventListener('pointerup', (event) => this.onPointerUp(event));
    document.addEventListener('pointercancel', (event) => this.onPointerCancel(event));
    this.lockPage();
  }

  /** No pinch zooms the page itself, menus and all. A page that is zoomed already stays free, so the player can get back out. */
  private lockPage(): void {
    const view = window.visualViewport;
    const mark = () => document.documentElement.toggleAttribute('data-page-zoomed', this.pageZoomed);
    view?.addEventListener('resize', mark);
    mark();
    // Some phones let a pinch through in spite of touch-action (Chrome's "Force enable zoom", Safari on buttons).
    for (const type of ['touchstart', 'touchmove'] as const) {
      document.addEventListener(
        type,
        (event) => {
          if (event.touches.length >= 2 && event.cancelable && !this.pageZoomed) event.preventDefault();
        },
        { passive: false },
      );
    }
    for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
      document.addEventListener(
        type,
        (event) => {
          if (this.deps.touchScreen && !this.pageZoomed) event.preventDefault();
        },
        { passive: false },
      );
    }
    // A pinch on a trackpad comes as a wheel with Ctrl that no one holds. With the key held it is the browser's own zoom, which stays.
    window.addEventListener('keydown', (event) => (this.controlHeld = event.key === 'Control' || event.ctrlKey), true);
    window.addEventListener('keyup', (event) => (this.controlHeld = event.key !== 'Control' && event.ctrlKey), true);
    window.addEventListener('blur', () => (this.controlHeld = false));
    document.addEventListener('wheel', (event) => this.onTrackpadPinch(event), { passive: false });
  }

  private get pageZoomed(): boolean {
    return (window.visualViewport?.scale ?? 1) > 1.01;
  }

  private onTrackpadPinch(event: WheelEvent): void {
    if (!event.ctrlKey || this.controlHeld || this.pageZoomed) return;
    event.preventDefault();
    if (!this.deps.puzzleSize() || (event.target as Element | null)?.closest?.(COVERS)) return;
    if (!this.wheelTimer) this.wheelZoom = this.zoom;
    this.wheelZoom = clamp(this.wheelZoom * Math.exp(-clamp(event.deltaY, -50, 50) * 0.01), 1, 2.5);
    const focus = this.nearestOnViewport(event.clientX, event.clientY);
    const board = this.deps.board.getBoundingClientRect();
    this.setZoomValue(this.wheelZoom, {
      focusX: focus.x,
      focusY: focus.y,
      fractionX: board.width > 0 ? clamp((focus.x - board.left) / board.width, 0, 1) : 0.5,
      fractionY: board.height > 0 ? clamp((focus.y - board.top) / board.height, 0, 1) : 0.5,
    });
    window.clearTimeout(this.wheelTimer);
    this.wheelTimer = window.setTimeout(() => {
      this.wheelTimer = 0;
      this.updateButtons();
      this.deps.announce(`Zoom ${Math.round(this.zoom * 100)} percent.`);
    }, 300);
  }

  private nearestOnViewport(x: number, y: number): { x: number; y: number } {
    const box = this.deps.viewport.getBoundingClientRect();
    return { x: clamp(x, box.left, box.right), y: clamp(y, box.top, box.bottom) };
  }

  /** True while two fingers are down or a pinch is under way: board taps wait. */
  get pinching(): boolean {
    return this.pinchGesture !== null || this.touchPoints.size >= 2;
  }

  /** A new board starts unzoomed. */
  reset(): void {
    this.zoom = 1;
  }

  /** Show or hide the zoom buttons, then refit the board to the room left. */
  showButtons(show: boolean): void {
    this.controls.hidden = !show;
    this.hint.hidden = true;
    this.label.textContent = 'Board zoom';
    this.updateButtons();
    this.fitBoard();
  }

  private onPointerDown(event: PointerEvent): void {
    if (!this.deps.touchScreen || event.pointerType !== 'touch' || !this.deps.puzzleSize()) return;
    if (this.touchPoints.has(event.pointerId) || this.pageZoomed) return;
    const target = event.target as Element | null;
    if (target?.closest?.(COVERS)) return;
    const onBoard = target !== null && this.deps.viewport.contains(target);
    for (const [id, point] of this.touchPoints) {
      if ((point.onBoard && onBoard) || event.timeStamp - point.since <= TOGETHER) continue;
      if (point.onBoard) return;
      this.touchPoints.delete(id);
    }
    this.touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY, since: event.timeStamp, onBoard });
    if (this.touchPoints.size === 2) {
      this.deps.beforePinch();
    }
    if (this.touchPoints.size !== 2 || this.pinchGesture) return;

    const entries = Array.from(this.touchPoints.entries());
    const first = entries[0];
    const second = entries[1];
    if (!first || !second) return;
    const board = this.deps.board.getBoundingClientRect();
    const middleX = (first[1].x + second[1].x) / 2;
    const middleY = (first[1].y + second[1].y) / 2;
    const { x: midpointX, y: midpointY } = this.nearestOnViewport(middleX, middleY);
    this.pinchGesture = {
      ids: [first[0], second[0]],
      startDistance: Math.max(
        1,
        Math.hypot(second[1].x - first[1].x, second[1].y - first[1].y),
      ),
      startZoom: this.zoom,
      anchorX:
        board.width > 0 ? clamp((midpointX - board.left) / board.width, 0, 1) : 0.5,
      anchorY:
        board.height > 0 ? clamp((midpointY - board.top) / board.height, 0, 1) : 0.5,
      startMidX: middleX,
      startMidY: middleY,
      shiftX: midpointX - middleX,
      shiftY: midpointY - middleY,
      moved: false,
    };
    this.deps.suppressTapsUntil(Number.POSITIVE_INFINITY);
    for (const id of this.pinchGesture.ids) {
      try {
        this.deps.viewport.setPointerCapture(id);
      } catch {
        // A pointer can end before capture in rare cases.
      }
    }
    event.preventDefault();
  }

  private onPointerMove(event: PointerEvent): void {
    const point = this.touchPoints.get(event.pointerId);
    if (!point) return;
    point.x = event.clientX;
    point.y = event.clientY;
    const pinch = this.pinchGesture;
    if (!pinch || !pinch.ids.includes(event.pointerId)) return;
    const points = this.currentPinchPoints(pinch);
    if (!points) return;
    const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    if (!pinch.moved) {
      // Fingers spreading or closing zoom; fingers sliding together pan.
      const slide = Math.hypot(
        (points[0].x + points[1].x) / 2 - pinch.startMidX,
        (points[0].y + points[1].y) / 2 - pinch.startMidY,
      );
      if (Math.abs(distance - pinch.startDistance) < 4 && slide < 4) return;
      pinch.moved = true;
      this.deps.suppressTapsUntil(Number.POSITIVE_INFINITY);
    }
    event.preventDefault();
    if (this.pinchFrame) return;
    this.pinchFrame = requestAnimationFrame(() => {
      this.pinchFrame = 0;
      this.applyPinchZoom();
    });
  }

  private onPointerUp(event: PointerEvent): void {
    if (!this.touchPoints.has(event.pointerId)) return;
    if (this.pinchGesture?.ids.includes(event.pointerId)) {
      this.finishPinch(true);
    }
    this.touchPoints.delete(event.pointerId);
  }

  private onPointerCancel(event: PointerEvent): void {
    if (!this.touchPoints.has(event.pointerId)) return;
    const wasPinching = this.pinchGesture?.ids.includes(event.pointerId) ?? false;
    if (wasPinching) {
      this.cancelPinch();
    } else {
      this.touchPoints.clear();
    }
  }

  private currentPinchPoints(pinch: PinchGesture): [TouchPoint, TouchPoint] | null {
    const first = this.touchPoints.get(pinch.ids[0]);
    const second = this.touchPoints.get(pinch.ids[1]);
    return first && second ? [first, second] : null;
  }

  private applyPinchZoom(): void {
    const pinch = this.pinchGesture;
    if (!pinch?.moved) return;
    const points = this.currentPinchPoints(pinch);
    if (!points) return;
    const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
    const next = Math.round(
      clamp(pinch.startZoom * (distance / pinch.startDistance), 1, 2.5) * 100,
    ) / 100;
    // Even at the same zoom, keeping the board point under the fingers pans it.
    this.setZoomValue(next, {
      focusX: (points[0].x + points[1].x) / 2 + pinch.shiftX,
      focusY: (points[0].y + points[1].y) / 2 + pinch.shiftY,
      fractionX: pinch.anchorX,
      fractionY: pinch.anchorY,
    });
  }

  private finishPinch(applyFinal: boolean): void {
    const pinch = this.pinchGesture;
    if (!pinch) return;
    if (this.pinchFrame) {
      cancelAnimationFrame(this.pinchFrame);
      this.pinchFrame = 0;
    }
    if (applyFinal) this.applyPinchZoom();
    this.pinchGesture = null;
    this.updateButtons();
    this.deps.suppressTapsUntil(performance.now() + 450);
    if (pinch.moved) this.deps.announce(`Zoom ${Math.round(this.zoom * 100)} percent.`);
  }

  private cancelPinch(): void {
    if (!this.pinchGesture) return;
    if (this.pinchFrame) {
      cancelAnimationFrame(this.pinchFrame);
      this.pinchFrame = 0;
    }
    this.pinchGesture = null;
    this.touchPoints.clear();
    this.updateButtons();
    this.deps.suppressTapsUntil(performance.now() + 450);
  }

  /** Drop any pinch in progress: the page lost focus, hid or changed size. */
  resetPinch(): void {
    if (this.pinchFrame) {
      cancelAnimationFrame(this.pinchFrame);
      this.pinchFrame = 0;
    }
    for (const id of this.touchPoints.keys()) {
      try {
        if (this.deps.viewport.hasPointerCapture(id)) this.deps.viewport.releasePointerCapture(id);
      } catch {
        // The pointer may already be gone.
      }
    }
    this.touchPoints.clear();
    this.pinchGesture = null;
    this.deps.suppressTapsUntil(0);
    this.updateButtons();
  }

  private setZoomValue(
    nextZoom: number,
    anchor?: { focusX: number; focusY: number; fractionX: number; fractionY: number },
  ): void {
    if (!this.deps.puzzleSize()) return;
    this.zoom = Math.round(clamp(nextZoom, 1, 2.5) * 100) / 100;
    this.fitBoard();
    if (anchor) {
      const resized = this.deps.board.getBoundingClientRect();
      const desiredLeft = anchor.focusX - anchor.fractionX * resized.width;
      const desiredTop = anchor.focusY - anchor.fractionY * resized.height;
      this.deps.viewport.scrollLeft += resized.left - desiredLeft;
      this.deps.viewport.scrollTop += resized.top - desiredTop;
    }
  }

  private stepZoom(delta: number): void {
    if (!this.deps.puzzleSize()) return;
    this.setZoomValue(this.zoom + delta);
    this.updateButtons();
    this.deps.announce(`Zoom ${Math.round(this.zoom * 100)} percent.`);
    this.deps.focusActiveCell();
  }

  private resetToFit(): void {
    if (!this.deps.puzzleSize()) return;
    this.setZoomValue(1);
    this.updateButtons();
    this.deps.announce('Zoom reset.');
    this.deps.focusActiveCell();
  }

  updateButtons(): void {
    const hasGame = this.deps.puzzleSize() !== null;
    this.outButton.disabled = !hasGame || this.zoom <= 1.001;
    this.inButton.disabled = !hasGame || this.zoom >= 2.499;
    this.resetButton.disabled = !hasGame || Math.abs(this.zoom - 1) < 0.001;
  }

  /** Size the squares so the board fills the viewport at the current zoom. */
  fitBoard(): void {
    const size = this.deps.puzzleSize();
    if (!size) return;
    const { width, height } = size;
    // The board viewport takes all the height the page leaves (see .board-viewport
    // in styles.css), so the board grows to fill it on any screen. Measure the
    // viewport's inside edge, then let the board use all of it; the board's own
    // padding and gaps are one gap on each outer edge plus one between squares.
    const viewportStyle = window.getComputedStyle(this.deps.viewport);
    const padX =
      Number.parseFloat(viewportStyle.paddingLeft) +
      Number.parseFloat(viewportStyle.paddingRight);
    const padY =
      Number.parseFloat(viewportStyle.paddingTop) +
      Number.parseFloat(viewportStyle.paddingBottom);
    const availableWidth = Math.max(160, (this.deps.viewport.clientWidth || 320) - padX);
    const availableHeight = Math.max(160, (this.deps.viewport.clientHeight || 320) - padY);
    const gap = 2;
    const fitted = Math.floor(
      Math.min(
        (availableWidth - gap * (width + 1)) / width,
        (availableHeight - gap * (height + 1)) / height,
      ),
    );
    const base = clamp(fitted, 24, 128);
    const cell = Math.round(base * this.zoom);
    this.deps.board.style.setProperty('--cell', `${cell}px`);
    this.deps.board.style.setProperty('--cell-gap', `${gap}px`);
  }
}
