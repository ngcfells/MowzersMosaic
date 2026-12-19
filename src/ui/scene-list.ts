/**
 * Every new-puzzle effect that draws a whole scene of its own, by name. Each entry plans the
 * scene and says how to play it, so the app runs them all the same way. To add a scene,
 * write its planner and player, list its variants in variants.ts and add a line here.
 */
import type { EngineCue, SoundCue, VoiceCue } from '../audio/engine';
import { planBattleScene, playBattleScene } from './battle';
import { planCheckersScene, planChessScene, playCheckersScene, playChessScene } from './board-games';
import {
  planPerchScene,
  planRoombaScene,
  planSnickerScene,
  playPerchScene,
  playRoombaScene,
  playSnickerScene,
} from './cat-scenes';
import { planToysScene, playToysScene } from './cat-toys';
import { planCrabScene, playCrabScene } from './crab';
import { planHippoScene, playHippoScene } from './hippos';
import { planSleighScene, playSleighScene, sleighSoundCues } from './holiday';
import { planJoustScene, playJoustScene } from './joust';
import { planReefScene, planReefSleigh, playReefScene } from './reef';
import { planRobotScene, playRobotScene } from './robot-arm';
import {
  type SceneStage,
  cowArrival,
  mechSoundCues,
  planMechScene,
  planUfoScene,
  playMechScene,
  playUfoScene,
  riderVoiceCues,
  ufoSoundCues,
} from './scenes';
import {
  planBiplaneScene,
  planHelicopterScene,
  planHotAirScene,
  playBiplaneScene,
  playHelicopterScene,
  playHotAirScene,
} from './sky-scenes';
import type { SHUFFLE_VARIANTS, ShuffleVariant, VariantPicker } from './variants';

interface SceneContext {
  layer: HTMLElement;
  stage: SceneStage;
  /** The real tiles, in the order of `stage.tiles`. */
  cells: readonly HTMLElement[];
  variants: VariantPicker;
}

/** A scene that is planned and ready to play. */
export interface SceneRun {
  variant: string;
  duration: number;
  sounds: readonly SoundCue[];
  voices: readonly VoiceCue[];
  /** The planes' engines, one for each plane. */
  engines: readonly EngineCue[];
  /** Draws it, and returns the tiles it takes off the board. */
  play: () => Set<HTMLElement>;
  /** The side it comes from, when that is worth marking. */
  side?: 'left' | 'right';
  /** Seconds of sleigh bells. */
  bells?: number;
  /** When a lone cow reaches its saucer, or null. */
  cowAt?: number | null;
}

interface AnyPlan {
  variant: string;
  duration: number;
  sounds?: readonly SoundCue[];
  voices?: readonly VoiceCue[];
  engines?: readonly EngineCue[];
}

type Player<P> = (
  layer: HTMLElement,
  plan: P,
  stage: SceneStage,
  cells: readonly HTMLElement[],
) => Set<HTMLElement> | void;

function ready<P extends AnyPlan>(
  { layer, stage, cells }: SceneContext,
  plan: P,
  play: Player<P>,
  extra?: Partial<SceneRun>,
): SceneRun {
  return {
    variant: plan.variant,
    duration: plan.duration,
    sounds: plan.sounds ?? [],
    voices: plan.voices ?? [],
    engines: plan.engines ?? [],
    play: () => play(layer, plan, stage, cells) ?? new Set(),
    ...extra,
  };
}

function scene<K extends keyof typeof SHUFFLE_VARIANTS, P extends AnyPlan>(
  kind: K,
  plan: (stage: SceneStage, random: () => number, variant: ShuffleVariant<K>) => P,
  play: Player<P>,
  extra?: (plan: P) => Partial<SceneRun>,
): (context: SceneContext) => SceneRun {
  return (context) => {
    const made = plan(context.stage, Math.random, context.variants.shuffle(kind));
    return ready(context, made, play, extra?.(made));
  };
}

export const SCENES = {
  ufo: scene('ufo', planUfoScene, playUfoScene, (plan) => ({
    sounds: ufoSoundCues(plan),
    voices: riderVoiceCues(plan),
    cowAt: cowArrival(plan),
  })),
  mechs: scene('mechs', planMechScene, playMechScene, (plan) => ({ sounds: mechSoundCues(plan) })),
  crab: scene('crab', planCrabScene, playCrabScene),
  robot: scene('robot', planRobotScene, playRobotScene, (plan) => ({ side: plan.side })),
  hippos: scene('hippos', planHippoScene, playHippoScene),
  hotair: scene('hotair', planHotAirScene, playHotAirScene),
  biplanes: scene('biplanes', planBiplaneScene, playBiplaneScene),
  helicopters: scene('helicopters', planHelicopterScene, playHelicopterScene),
  battle: scene('battle', planBattleScene, playBattleScene),
  joust: scene('joust', planJoustScene, playJoustScene),
  roomba: scene('roomba', planRoombaScene, playRoombaScene),
  perch: scene('perch', planPerchScene, playPerchScene),
  toys: scene('toys', planToysScene, playToysScene),
  reef: scene('reef', planReefScene, playReefScene),
  checkers: scene(
    'checkers',
    (stage, _random, variant) => planCheckersScene(stage, variant),
    (layer, plan, stage) => playCheckersScene(layer, plan, stage.view),
    (plan) => ({ sounds: plan.soundCues }),
  ),
  chess: scene(
    'chess',
    planChessScene,
    (layer, plan, stage) => playChessScene(layer, plan, stage.view),
    (plan) => ({ sounds: plan.soundCues }),
  ),
  sleigh: (context: SceneContext): SceneRun => {
    const variant = context.variants.shuffle('sleigh');
    // The holiday version of the sea: the sea folk in Santa hats, pulling presents.
    if (variant === 'reef-sleigh') {
      return ready(context, planReefSleigh(context.stage, Math.random), playReefScene, { bells: 1.2 });
    }
    const plan = planSleighScene(context.stage, Math.random, variant);
    return ready(context, plan, playSleighScene, { sounds: sleighSoundCues(plan), bells: 1.5 });
  },
  /** Not in the settings: the mice that laugh at a game left half done. */
  snicker: (context: SceneContext): SceneRun => {
    const clues = [...context.cells.keys()].filter((index) =>
      context.cells[index]!.classList.contains('has-clue'),
    );
    const plan = planSnickerScene(context.stage, clues, Math.random);
    return ready(context, { ...plan, variant: 'snicker' }, playSnickerScene);
  },
} satisfies Record<string, (context: SceneContext) => SceneRun>;

export type SceneKind = keyof typeof SCENES;

export function isSceneKind(kind: string): kind is SceneKind {
  return Object.hasOwn(SCENES, kind);
}
