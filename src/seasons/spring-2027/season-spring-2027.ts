/**
 * Spring 2027: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in
 * the main game may import from this folder.
 */
import './spring-2027.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planLanterns, playLanterns } from './lanterns';
import { playEid, playNewMoon } from './moon-wins';
import { RAMADAN } from './ramadan-pack';

const spring: SeasonPiece = {
  packs: [RAMADAN],
  scenes: {
    lanterns: (context) =>
      ready(context, planLanterns(context.stage, Math.random, context.variants.shuffle('lanterns')), playLanterns),
  },
  wins: {
    ramadan: (ctx, variant) => (variant === 'eid' ? playEid(ctx) : playNewMoon(ctx)),
  },
};

export default spring;
