/**
 * Every new-puzzle effect that draws a whole scene of its own, by name. Each entry plans the
 * scene and says how to play it, so the app runs them all the same way. To add a scene,
 * write its planner and player, list its variants in variants.ts and add a line here. A holiday's scenes are in its
 * season's piece (src/seasons), which registers them when it is fetched.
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
import { planJoustScene, playJoustScene } from './joust';
import { planParlorScene, playParlorScene } from './parlor-games';
import { planReefScene, playReefScene } from './reef';
import { planRobotScene, playRobotScene } from './robot-arm';
import {
  type SceneStage,
  cowLift,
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
import { SEASONS, type SeasonShuffle } from '../seasons';
import type { SHUFFLE_VARIANTS, ShuffleVariant, VariantPicker } from './variants';

export interface SceneContext {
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
  /** When the beam lifts a lone cow off its feet, or null. */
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

/** A planned scene, ready to run. */
export function ready<P extends AnyPlan>(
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
    cowAt: cowLift(plan),
  })),
  mechs: scene('mechs', planMechScene, playMechScene, (plan) => ({ sounds: mechSoundCues(plan) })),
  crab: scene('crab', planCrabScene, playCrabScene),
  robot: scene('robot', planRobotScene, playRobotScene, (plan) => ({ side: plan.side })),
  hippos: scene('hippos', planHippoScene, playHippoScene),
  parlor: scene('parlor', planParlorScene, playParlorScene),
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
    (layer, plan) => playCheckersScene(layer, plan),
    (plan) => ({ sounds: plan.soundCues }),
  ),
  chess: scene(
    'chess',
    planChessScene,
    (layer, plan) => playChessScene(layer, plan),
    (plan) => ({ sounds: plan.soundCues }),
  ),
  /** Not in the settings: the mice that laugh at a game left half done. */
  snicker: (context: SceneContext): SceneRun => {
    const clues = [...context.cells.keys()].filter((index) =>
      context.cells[index]!.classList.contains('has-clue'),
    );
    const plan = planSnickerScene(context.stage, clues, Math.random);
    return ready(context, { ...plan, variant: 'snicker' }, playSnickerScene);
  },
} satisfies Record<string, (context: SceneContext) => SceneRun>;

export type SceneMaker = (context: SceneContext) => SceneRun;
export type SeasonScenes = Partial<Record<SeasonShuffle, SceneMaker>>;
export type SceneKind = keyof typeof SCENES | SeasonShuffle;

const seasonScenes: SeasonScenes = {};

export function registerScenes(scenes: SeasonScenes): void {
  Object.assign(seasonScenes, scenes);
}

export function isSceneKind(kind: string): kind is SceneKind {
  return Object.hasOwn(SCENES, kind) || SEASONS.some((season) => season.holidays.some(({ shuffle }) => shuffle === kind));
}

/** Plans one scene. The app asks for a season's only once its piece is here. */
export function planScene(kind: SceneKind, context: SceneContext): SceneRun {
  const maker: SceneMaker | undefined = kind in SCENES ? SCENES[kind as keyof typeof SCENES] : seasonScenes[kind as SeasonShuffle];
  if (!maker) throw new Error(`No scene called ${kind} here yet.`);
  return maker(context);
}
