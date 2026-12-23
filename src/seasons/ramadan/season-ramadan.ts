/**
 * Ramadan and Eid: everything of it that is not needed at once. It has a row of its own, because it comes about eleven days
 * earlier every year and so goes through all the seasons. It is fetched on its own (../load.ts); nothing in the main
 * game may import from this folder.
 */
import './ramadan.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planLanterns, playLanterns } from './lanterns';
import { playEid, playNewMoon } from './moon-wins';
import { playRamadanSea } from './ramadan-sea';
import { RAMADAN } from './ramadan-pack';

const ramadan: SeasonPiece = {
  packs: [RAMADAN],
  scenes: {
    lanterns: (context) =>
      ready(context, planLanterns(context.stage, Math.random, context.variants.shuffle('lanterns')), playLanterns),
  },
  wins: {
    ramadan: (ctx, variant) => ({ 'new-moon': playNewMoon, eid: playEid, 'under-the-sea': playRamadanSea })[variant](ctx),
  },
};

export default ramadan;
