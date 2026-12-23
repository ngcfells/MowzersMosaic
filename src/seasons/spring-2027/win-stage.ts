/** What the wins of Spring 2027 share: a scene that fills the page down to the win sheet, and its sounds. */
import type { SoundCue } from '../../audio/engine';
import { viewOf, type CelebrationContext } from '../../ui/celebrations';
import { animate, whenSheetOpens } from '../../ui/scenes';
import type { Size } from '../../ui/sweep';

export function cue(layer: HTMLElement, cues: readonly SoundCue[], sound: (name: SoundCue['sound']) => void): void {
  const variant = layer.dataset.variant;
  for (const { at, sound: name } of cues) {
    window.setTimeout(() => {
      if (layer.isConnected && layer.dataset.variant === variant) sound(name);
    }, at);
  }
}

/** Opens the scene once the win sheet is there. `floor` is the top of the sheet. */
export function openScene(
  ctx: CelebrationContext,
  look: string,
  ms: number,
  build: (scene: HTMLElement, view: Size, floor: number) => readonly SoundCue[],
): void {
  const { layer } = ctx;
  const view = viewOf(ctx);
  whenSheetOpens(layer, (sheet) => {
    const floor = sheet ? sheet.top : view.height * 0.75;
    const scene = document.createElement('div');
    scene.className = `spring-scene ${look}`;
    // It ends at the win sheet.
    scene.style.height = `${(floor + 2).toFixed(1)}px`;
    layer.append(scene);
    animate(scene, [{ opacity: 0 }, { opacity: 1, offset: 0.07 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], 0, ms);
    cue(layer, build(scene, view, floor), (name) => ctx.audio.playEffect(name));
  });
}
