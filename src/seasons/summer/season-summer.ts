/**
 * Summer: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in the main
 * game may import from this folder.
 */
import './summer.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planBeach, playBeach, playBeachSea, playSunset } from './beach';
import { planBoxes, playBoxes, playCatDaySea, playPortrait, playTower } from './cat-day';
import { CAT_DAY } from './cat-day-pack';
import { planRockets, playJulySea, playLiberty, playPorch, playRockets } from './independence';
import { INDEPENDENCE } from './independence-pack';
import { planSecondLine, playCookout, playHorizon, playJuneSea, playSecondLine } from './juneteenth';
import { JUNETEENTH } from './juneteenth-pack';
import { planMaypole, playBonfire, playMaypole, playMidnightSun, playMidsummerSea } from './midsummer';
import { MIDSUMMER } from './midsummer-pack';
import { SUMMER } from './summer-pack';

const summer: SeasonPiece = {
  packs: [SUMMER, JUNETEENTH, MIDSUMMER, INDEPENDENCE, CAT_DAY],
  scenes: {
    beach: (context) => ready(context, planBeach(context.stage, Math.random, context.variants.shuffle('beach')), playBeach),
    'second-line': (context) => ready(context, planSecondLine(context.stage, Math.random, context.variants.shuffle('second-line')), playSecondLine),
    maypole: (context) => ready(context, planMaypole(context.stage, Math.random, context.variants.shuffle('maypole')), playMaypole),
    rockets: (context) => ready(context, planRockets(context.stage, Math.random, context.variants.shuffle('rockets')), playRockets),
    boxes: (context) => ready(context, planBoxes(context.stage, Math.random, context.variants.shuffle('boxes')), playBoxes),
  },
  wins: {
    summer: (ctx, variant) => ({ sunset: playSunset, 'under-the-sea': playBeachSea })[variant](ctx),
    juneteenth: (ctx, variant) => ({ horizon: playHorizon, cookout: playCookout, 'under-the-sea': playJuneSea })[variant](ctx),
    midsummer: (ctx, variant) => ({ 'midnight-sun': playMidnightSun, bonfire: playBonfire, 'under-the-sea': playMidsummerSea })[variant](ctx),
    independence: (ctx, variant) => ({ liberty: playLiberty, porch: playPorch, 'under-the-sea': playJulySea })[variant](ctx),
    'cat-day': (ctx, variant) => ({ tower: playTower, portrait: playPortrait, 'under-the-sea': playCatDaySea })[variant](ctx),
  },
};

export default summer;
