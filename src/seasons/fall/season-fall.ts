/**
 * Fall: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in the main
 * game may import from this folder.
 */
import './fall.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planKrathongs, playKrathongRiver, playKrathongSea, playKrathongs, playPeng } from './krathong';
import { LOY_KRATHONG } from './loy-krathong-pack';
import { planRabbits, playMoonSea, playRabbits, playTea, playWalk } from './mid-autumn';
import { MID_AUTUMN } from './mid-autumn-pack';
import { planLeaves, playFallSea, playHarvest, playHedgehogs, playLeaves } from './autumn';
import { planRangoli, playDiwaliSea, playLampRows, playRangoli, playRoofs } from './diwali';
import { DIWALI } from './diwali-pack';
import { FALL } from './fall-pack';
import { planTreats, playCostumes, playHalloweenSea, playHouse, playTreats } from './halloween';
import { HALLOWEEN } from './halloween-pack';
import { planMarigolds, playMarigolds, playMuertosSea, playOfrenda, playPath } from './muertos';
import { MUERTOS } from './muertos-pack';
import { planClearing, playBalloons, playClearing, playTable, playThanksSea } from './thanksgiving';
import { THANKSGIVING } from './thanksgiving-pack';

const fall: SeasonPiece = {
  packs: [FALL, MID_AUTUMN, HALLOWEEN, MUERTOS, DIWALI, LOY_KRATHONG, THANKSGIVING],
  scenes: {
    'moon-rabbits': (context) => ready(context, planRabbits(context.stage, Math.random, context.variants.shuffle('moon-rabbits')), playRabbits),
    krathongs: (context) => ready(context, planKrathongs(context.stage, Math.random, context.variants.shuffle('krathongs')), playKrathongs),
    'leaf-pile': (context) => ready(context, planLeaves(context.stage, Math.random, context.variants.shuffle('leaf-pile')), playLeaves),
    'trick-or-treat': (context) => ready(context, planTreats(context.stage, Math.random, context.variants.shuffle('trick-or-treat')), playTreats),
    marigolds: (context) => ready(context, planMarigolds(context.stage, Math.random, context.variants.shuffle('marigolds')), playMarigolds),
    rangoli: (context) => ready(context, planRangoli(context.stage, Math.random, context.variants.shuffle('rangoli')), playRangoli),
    clearing: (context) => ready(context, planClearing(context.stage, Math.random, context.variants.shuffle('clearing')), playClearing),
  },
  wins: {
    'mid-autumn': (ctx, variant) => ({ 'lantern-walk': playWalk, mooncakes: playTea, 'under-the-sea': playMoonSea })[variant](ctx),
    'loy-krathong': (ctx, variant) => ({ 'river-of-lights': playKrathongRiver, 'lantern-sky': playPeng, 'under-the-sea': playKrathongSea })[variant](ctx),
    fall: (ctx, variant) => ({ 'harvest-moon': playHarvest, hedgehogs: playHedgehogs, 'under-the-sea': playFallSea })[variant](ctx),
    halloween: (ctx, variant) => ({ 'haunted-house': playHouse, 'costume-parade': playCostumes, 'under-the-sea': playHalloweenSea })[variant](ctx),
    muertos: (ctx, variant) => ({ ofrenda: playOfrenda, 'way-home': playPath, 'under-the-sea': playMuertosSea })[variant](ctx),
    diwali: (ctx, variant) => ({ lamps: playLampRows, rooftops: playRoofs, 'under-the-sea': playDiwaliSea })[variant](ctx),
    thanksgiving: (ctx, variant) => ({ table: playTable, 'balloon-parade': playBalloons, 'under-the-sea': playThanksSea })[variant](ctx),
  },
};

export default fall;
