/**
 * Winter: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in
 * the main game may import from this folder.
 */
import './winter-2026.css';
import { planReefSleigh, playReefHoliday, playReefScene } from '../../ui/reef';
import { ready } from '../../ui/scene-list';
import { viewOf } from '../../ui/celebrations';
import type { SeasonPiece } from '../load';
import { planCrackers, playCrackers, playFort, playLeftovers } from './boxing-day';
import { BOXING_DAY } from './boxing-day-pack';
import { planStarRoad, playRoad, playShoes, playStarRoad } from './tres-reyes';
import { TRES_REYES } from './tres-reyes-pack';
import { planLongPole, playFeat, playLongPole } from './festivus';
import { FESTIVUS } from './festivus-pack';
import { playFestivusSea } from './festivus-sea';
import { planParty, playClock, playDrop, playParty } from './new-year';
import { NEW_YEAR } from './new-year-pack';
import { planBeans, playBeans, playChase, playRolls } from './setsubun';
import { SETSUBUN } from './setsubun-pack';
import { planRiddles, playBowl, playLanternSky, playRiddles } from './lantern-festival';
import { LANTERN_FESTIVAL } from './lantern-festival-pack';
import { planLucia, playBuns, playCrown, playLucia } from './lucia';
import { LUCIA } from './lucia-pack';
import { planSleighScene, playHolidayWin, playSleighScene, sleighSoundCues } from './christmas';
import { CHRISTMAS } from './christmas-pack';
import { playFleas } from './fleas';
import { planDreidels, playDreidels, playGimel } from './dreidels';
import { planDrumScene, playDrumScene, playDrumWin } from './drums';
import { HANUKKAH } from './hanukkah-pack';
import { playKinara } from './kinara';
import { KWANZAA } from './kwanzaa-pack';
import { playMenorah } from './menorah';
import { CHINESE_NEW_YEAR } from './chinese-new-year-pack';
import { planLions, playEnvelope, playFestival, playLions } from './lion';
import { planSnowballs, playSnowballs } from './snowballs';
import { WINTER } from './winter-pack';
import { playNorthernLights, playSkating } from './winter-wins';
import {
  playBoxingSea, playFirstNightSea, playHanukkahSea, playKwanzaaSea, playLanternSea, playLuciaSea, playNewYearSea, playReyesSea, playSetsubunSea, playWinterSea,
} from './winter-sea';
import { planYuleLog, playYuleLog } from './yule-log';
import { YULE } from './yule-pack';
import { playSeaLog, playSunReturns } from './yule-wins';

const winter: SeasonPiece = {
  packs: [WINTER, LUCIA, CHRISTMAS, BOXING_DAY, HANUKKAH, KWANZAA, YULE, FESTIVUS, NEW_YEAR, TRES_REYES, SETSUBUN, CHINESE_NEW_YEAR, LANTERN_FESTIVAL],
  scenes: {
    'star-road': (context) => ready(context, planStarRoad(context.stage, Math.random, context.variants.shuffle('star-road')), playStarRoad),
    crackers: (context) => ready(context, planCrackers(context.stage, Math.random, context.variants.shuffle('crackers')), playCrackers),
    'long-pole': (context) => ready(context, planLongPole(context.stage, Math.random, context.variants.shuffle('long-pole')), playLongPole),
    party: (context) => ready(context, planParty(context.stage, Math.random, context.variants.shuffle('party')), playParty),
    beans: (context) => ready(context, planBeans(context.stage, Math.random, context.variants.shuffle('beans')), playBeans),
    'lucia-lights': (context) => ready(context, planLucia(context.stage, Math.random, context.variants.shuffle('lucia-lights')), playLucia),
    riddles: (context) => ready(context, planRiddles(context.stage, Math.random, context.variants.shuffle('riddles')), playRiddles),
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
    dreidels: (context) =>
      ready(context, planDreidels(context.stage, Math.random, context.variants.shuffle('dreidels')), playDreidels),
    yulelog: (context) =>
      ready(context, planYuleLog(context.stage, Math.random, context.variants.shuffle('yulelog')), playYuleLog),
    lions: (context) => ready(context, planLions(context.stage, Math.random, context.variants.shuffle('lions')), playLions),
    drums: (context) =>
      ready(context, planDrumScene(context.stage, Math.random, context.variants.shuffle('drums')), playDrumScene),
  },
  wins: {
    'tres-reyes': (ctx, variant) => ({ 'kings-road': playRoad, shoes: playShoes, 'under-the-sea': playReyesSea })[variant](ctx),
    'boxing-day': (ctx, variant) => ({ 'box-fort': playFort, leftovers: playLeftovers, 'under-the-sea': playBoxingSea })[variant](ctx),
    festivus: (ctx, variant) => ({ 'feat-of-strength': playFeat, 'under-the-sea': playFestivusSea })[variant](ctx),
    'new-year': (ctx, variant) => ({ 'ball-drop': playDrop, 'twelve-o-clock': playClock, 'under-the-sea': playFirstNightSea })[variant](ctx),
    setsubun: (ctx, variant) => ({ 'ogres-out': playChase, 'lucky-rolls': playRolls, 'under-the-sea': playSetsubunSea })[variant](ctx),
    lucia: (ctx, variant) => ({ crown: playCrown, 'saffron-buns': playBuns, 'under-the-sea': playLuciaSea })[variant](ctx),
    'lantern-festival': (ctx, variant) => ({ 'lantern-sky': playLanternSky, 'rice-balls': playBowl, 'under-the-sea': playLanternSea })[variant](ctx),
    winter: (ctx, variant) => {
      if (variant === 'under-the-sea') return playWinterSea(ctx);
      const play = variant === 'skating' ? playSkating : playNorthernLights;
      play(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound));
    },
    holiday: (ctx, variant) => {
      if (variant === 'fleas-navipaws') playFleas(ctx);
      else if (variant === 'reef-tree' || variant === 'reef-carols') {
        playReefHoliday(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound), Math.random, variant);
      } else {
        playHolidayWin(ctx.layer, viewOf(ctx), Math.random, variant, ctx.audio);
      }
      ctx.audio.playSleighBells(2.2);
    },
    hanukkah: (ctx, variant) => {
      if (variant === 'under-the-sea') return playHanukkahSea(ctx);
      const play = variant === 'gimel' ? playGimel : playMenorah;
      play(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound));
    },
    yule: (ctx, variant) => {
      const play = variant === 'sea-log' ? playSeaLog : playSunReturns;
      play(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound));
    },
    'chinese-new-year': (ctx, variant) => ({ festival: playFestival, 'red-envelope': playEnvelope, 'under-the-sea': playNewYearSea })[variant](ctx),
    kwanzaa: (ctx, variant) => {
      if (variant === 'under-the-sea') return playKwanzaaSea(ctx);
      if (variant === 'drum-circle') return playDrumWin(ctx.layer, viewOf(ctx), ({ voice, rate, level }) => ctx.audio.playVoice(voice, rate, level));
      playKinara(ctx.layer, viewOf(ctx), (sound) => ctx.audio.playEffect(sound));
    },
  },
};

export default winter;
