/**
 * Spring 2027: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in
 * the main game may import from this folder.
 */
import './spring-2027.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planCupid, playCupid } from './cupid';
import { planLanterns, playLanterns } from './lanterns';
import { playEid, playNewMoon } from './moon-wins';
import { RAMADAN } from './ramadan-pack';
import { VALENTINE } from './valentine-pack';
import { playRoses, playSweethearts } from './valentine-wins';

const spring: SeasonPiece = {
  packs: [RAMADAN, VALENTINE],
  scenes: {
    lanterns: (context) =>
      ready(context, planLanterns(context.stage, Math.random, context.variants.shuffle('lanterns')), playLanterns),
    cupid: (context) => ready(context, planCupid(context.stage, Math.random, context.variants.shuffle('cupid')), playCupid),
  },
  wins: {
    ramadan: (ctx, variant) => (variant === 'eid' ? playEid(ctx) : playNewMoon(ctx)),
    valentine: (ctx, variant) => (variant === 'sweethearts' ? playSweethearts(ctx) : playRoses(ctx)),
  },
};

export default spring;
