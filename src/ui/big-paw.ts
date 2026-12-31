/**
 * "Fix tiles here" of Check (owner, 2026-12-31): one large cat paw comes up over the screen, is held high for a moment, and smacks
 * down on the middle of it. The wrong tiles turn over under the blow. Then the paw goes back the way it came.
 */
import { catArmSvg, smackStarSvg, type CatCoat } from './cat-arm';
import { clamp, type Size } from './sweep';

/** In ms from the start: it is up, it comes down, it lets go, it is gone. */
export const BIG_PAW = { up: 520, falls: 700, smack: 820, lets: 1220, gone: 1700 } as const;
/** How far from the end of the arm the middle of the paw is, as a share of the arm's thickness. */
const PAW_MIDDLE = 0.5;

/** How thick the arm is: large against the screen, whichever way it is turned. */
export const bigPawSize = ({ width, height }: Size): number => clamp(Math.min(width, height) * 0.42, 130, 280);

/** Plays it on `layer`, which lies over the whole screen. The function returned takes it away at once. */
export function playBigPaw(layer: HTMLElement, coat: CatCoat, view: Size): () => void {
  const thick = bigPawSize(view);
  const long = view.height / 2 + thick * 2;
  const top = view.height / 2 - thick * PAW_MIDDLE;
  const box = document.createElement('div');
  box.className = 'big-paw';
  const arm = document.createElement('div');
  arm.className = 'big-paw-arm';
  arm.style.cssText = `left:${((view.width - thick) / 2).toFixed(1)}px;top:${top.toFixed(1)}px;width:${thick.toFixed(1)}px;height:${long.toFixed(1)}px;transform-origin:50% ${(thick * PAW_MIDDLE).toFixed(1)}px`;
  // Drawn as it reaches to the right, and turned to reach up.
  arm.innerHTML = `<div style="position:absolute;left:50%;top:50%;width:${long.toFixed(1)}px;height:${thick.toFixed(1)}px;transform:translate(-50%,-50%) rotate(-90deg)">${catArmSvg({ thickness: thick, length: long, unit: thick / 100 }, coat)}</div>`;
  const star = document.createElement('span');
  star.className = 'paw-smack';
  const wide = thick * 1.9;
  star.style.cssText = `left:${((view.width - wide) / 2).toFixed(1)}px;top:${((view.height - wide) / 2).toFixed(1)}px;width:${wide.toFixed(1)}px;height:${wide.toFixed(1)}px;z-index:0`;
  star.innerHTML = smackStarSvg();
  box.append(star, arm);
  layer.append(box);
  const at = (time: number) => time / BIG_PAW.gone;
  const away = `translateY(${(view.height - top + thick * 0.3).toFixed(1)}px)`;
  const raised = `translateY(${(-thick * 0.22).toFixed(1)}px) scale(1.16) rotate(-5deg)`;
  arm.animate?.(
    [
      { transform: away, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
      { transform: raised, offset: at(BIG_PAW.up) },
      { transform: raised, offset: at(BIG_PAW.falls), easing: 'cubic-bezier(0.6, 0, 1, 0.6)' },
      { transform: 'scale(0.96)', offset: at(BIG_PAW.smack) },
      { transform: 'scale(1)', offset: at(BIG_PAW.smack + 90) },
      { transform: 'scale(1)', offset: at(BIG_PAW.lets), easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' },
      { transform: away },
    ],
    { duration: BIG_PAW.gone, fill: 'both' },
  );
  star.animate?.(
    [
      { opacity: 0, transform: 'scale(0.3) rotate(-12deg)' },
      { opacity: 1, transform: 'scale(1.08) rotate(0deg)', offset: 0.18 },
      { opacity: 1, transform: 'scale(1) rotate(3deg)', offset: 0.7 },
      { opacity: 0, transform: 'scale(1.2) rotate(8deg)' },
    ],
    { delay: BIG_PAW.smack, duration: 460, easing: 'ease-out', fill: 'both' },
  );
  const remove = () => {
    clearTimeout(timer);
    box.remove();
  };
  const timer = setTimeout(remove, BIG_PAW.gone + 60);
  return remove;
}
