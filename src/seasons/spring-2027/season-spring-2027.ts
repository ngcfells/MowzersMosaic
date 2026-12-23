/**
 * Spring 2027: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in
 * the main game may import from this folder.
 */
import './spring-2027.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planCrossing, playCrossing } from './crossing';
import { planCupid, playCupid } from './cupid';
import { EASTER } from './easter-pack';
import { playHatching, playParade } from './easter-wins';
import { planEggs, playEggs } from './eggs';
import { planGold, playGold } from './gold';
import { planLanterns, playLanterns } from './lanterns';
import { playEid, playNewMoon } from './moon-wins';
import { PATRICK } from './patrick-pack';
import { playJig, playRainbow } from './patrick-wins';
import { PRESIDENTS } from './presidents-pack';
import { playBand, playMonument } from './presidents-wins';
import { RAMADAN } from './ramadan-pack';
import { VALENTINE } from './valentine-pack';
import { playRoses, playSweethearts } from './valentine-wins';

const spring: SeasonPiece = {
  packs: [RAMADAN, VALENTINE, PRESIDENTS, PATRICK, EASTER],
  scenes: {
    lanterns: (context) =>
      ready(context, planLanterns(context.stage, Math.random, context.variants.shuffle('lanterns')), playLanterns),
    cupid: (context) => ready(context, planCupid(context.stage, Math.random, context.variants.shuffle('cupid')), playCupid),
    crossing: (context) =>
      ready(context, planCrossing(context.stage, Math.random, context.variants.shuffle('crossing')), playCrossing),
    gold: (context) => ready(context, planGold(context.stage, Math.random, context.variants.shuffle('gold')), playGold),
    eggs: (context) => ready(context, planEggs(context.stage, Math.random, context.variants.shuffle('eggs')), playEggs),
  },
  wins: {
    ramadan: (ctx, variant) => (variant === 'eid' ? playEid(ctx) : playNewMoon(ctx)),
    valentine: (ctx, variant) => (variant === 'sweethearts' ? playSweethearts(ctx) : playRoses(ctx)),
    presidents: (ctx, variant) => (variant === 'monument' ? playMonument(ctx) : playBand(ctx)),
    patrick: (ctx, variant) => (variant === 'jig' ? playJig(ctx) : playRainbow(ctx)),
    easter: (ctx, variant) => (variant === 'parade' ? playParade(ctx) : playHatching(ctx)),
  },
};

export default spring;
