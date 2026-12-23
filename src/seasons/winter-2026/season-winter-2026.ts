/**
 * Winter 2026: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in
 * the main game may import from this folder.
 */
import './winter-2026.css';
import { planReefSleigh, playReefHoliday, playReefScene } from '../../ui/reef';
import { ready } from '../../ui/scene-list';
import { viewOf } from '../../ui/celebrations';
import type { SeasonPiece } from '../load';
import { planSleighScene, playHolidayWin, playSleighScene, sleighSoundCues } from './christmas';
import { CHRISTMAS } from './christmas-pack';
import { planDrumScene, playDrumScene, playDrumWin } from './drums';
import { playKinara } from './kinara';
import { KWANZAA } from './kwanzaa-pack';
import { planSnowballs, playSnowballs } from './snowballs';
import { WINTER } from './winter-pack';
import { playNorthernLights, playSkating } from './winter-wins';

const winter: SeasonPiece = {
  packs: [WINTER, CHRISTMAS, KWANZAA],
  scenes: {
    snowballs: (context) =>
      ready(context, planSnowballs(context.stage, Math.random, context.variants.shuffle('snowballs')), playSnowballs),
    sleigh: (context) => {
      const variant = context.variants.shuffle('sleigh');
      // Christmas under the sea: the sea folk in Santa hats, pulling presents.
      if (variant === 'reef-sleigh') {
        return ready(context, planReefSleigh(context.stage, Math.random), playReefScene, { bells: 1.2 });
      }
      const plan = planSleighScene(context.stage, Math.random, variant);
      return ready(context, plan, playSleighScene, { sounds: sleighSoundCues(plan), bells: 1.5 });
    },
    drums: (context) =>
      ready(context, planDrumScene(context.stage, Math.random, context.variants.shuffle('drums')), playDrumScene),
  },
  wins: {
    winter: (ctx, variant) => {
      const play = variant === 'skating' ? playSkating : playNorthernLights;
      play(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound));
    },
    holiday: (ctx, variant) => {
      if (variant === 'reef-tree' || variant === 'reef-carols') {
        playReefHoliday(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound), Math.random, variant);
      } else {
        playHolidayWin(ctx.layer, viewOf(ctx), Math.random, variant, ctx.audio);
      }
      ctx.audio.playSleighBells(2.2);
    },
    kwanzaa: (ctx, variant) => {
      const play = variant === 'drum-circle' ? playDrumWin : playKinara;
      play(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound));
    },
  },
};

export default winter;
