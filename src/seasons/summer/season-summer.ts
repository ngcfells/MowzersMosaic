/**
 * Summer: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in the main
 * game may import from this folder.
 */
import './summer.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { playJulySea, playJuneSea, playMidsummerSea, playObonSea, playTanabataSea } from './night-sea';
import { playBeachSea, playCatDaySea, playDragonSea, playFathersSea, playPrideSea } from './summer-sea';
import { planRace, playFinish, playParcels, playRace } from './dragon-boat';
import { DRAGON_BOAT } from './dragon-boat-pack';
import { planPlanes, playCamp, playDock, playPlanes } from './fathers';
import { FATHERS } from './fathers-pack';
import { planObon, playDance, playObon, playObonRiver } from './obon';
import { OBON } from './obon-pack';
import { planWishes, playBamboo, playMeeting, playWishes } from './tanabata';
import { TANABATA } from './tanabata-pack';
import { planBeach, playBeach, playSunset } from './beach';
import { planBoxes, playBoxes, playPortrait, playTower } from './cat-day';
import { CAT_DAY } from './cat-day-pack';
import { planRockets, playLiberty, playPorch, playRockets } from './independence';
import { INDEPENDENCE } from './independence-pack';
import { playCookout } from './cookout';
import { playMarket, playParty } from './june-fair';
import { planSecondLine, playHorizon, playSecondLine } from './juneteenth';
import { JUNETEENTH } from './juneteenth-pack';
import { planMaypole, playBonfire, playMaypole, playMidnightSun } from './midsummer';
import { MIDSUMMER } from './midsummer-pack';
import { planPrideMarch, playCouples, playPrideMarch, playPrideParade } from './pride';
import { PRIDE } from './pride-pack';
import { SUMMER } from './summer-pack';

const summer: SeasonPiece = {
  packs: [SUMMER, DRAGON_BOAT, PRIDE, JUNETEENTH, FATHERS, MIDSUMMER, INDEPENDENCE, TANABATA, CAT_DAY, OBON],
  scenes: {
    'paper-planes': (context) => ready(context, planPlanes(context.stage, Math.random, context.variants.shuffle('paper-planes')), playPlanes),
    'dragon-boats': (context) => ready(context, planRace(context.stage, Math.random, context.variants.shuffle('dragon-boats')), playRace),
    wishes: (context) => ready(context, planWishes(context.stage, Math.random, context.variants.shuffle('wishes')), playWishes),
    'river-lanterns': (context) => ready(context, planObon(context.stage, Math.random, context.variants.shuffle('river-lanterns')), playObon),
    beach: (context) => ready(context, planBeach(context.stage, Math.random, context.variants.shuffle('beach')), playBeach),
    'pride-march': (context) => ready(context, planPrideMarch(context.stage, Math.random, context.variants.shuffle('pride-march')), playPrideMarch),
    'second-line': (context) => ready(context, planSecondLine(context.stage, Math.random, context.variants.shuffle('second-line')), playSecondLine),
    maypole: (context) => ready(context, planMaypole(context.stage, Math.random, context.variants.shuffle('maypole')), playMaypole),
    rockets: (context) => ready(context, planRockets(context.stage, Math.random, context.variants.shuffle('rockets')), playRockets),
    boxes: (context) => ready(context, planBoxes(context.stage, Math.random, context.variants.shuffle('boxes')), playBoxes),
  },
  wins: {
    fathers: (ctx, variant) => ({ dock: playDock, camp: playCamp, 'under-the-sea': playFathersSea })[variant](ctx),
    'dragon-boat': (ctx, variant) => ({ finish: playFinish, 'rice-parcels': playParcels, 'under-the-sea': playDragonSea })[variant](ctx),
    tanabata: (ctx, variant) => ({ 'two-stars': playMeeting, bamboo: playBamboo, 'under-the-sea': playTanabataSea })[variant](ctx),
    obon: (ctx, variant) => ({ river: playObonRiver, 'bon-dance': playDance, 'under-the-sea': playObonSea })[variant](ctx),
    summer: (ctx, variant) => ({ sunset: playSunset, 'under-the-sea': playBeachSea })[variant](ctx),
    pride: (ctx, variant) => ({ parade: playPrideParade, couples: playCouples, 'under-the-sea': playPrideSea })[variant](ctx),
    juneteenth: (ctx, variant) => ({ horizon: playHorizon, market: playMarket, 'park-party': playParty, 'under-the-sea': playJuneSea })[variant](ctx),
    midsummer: (ctx, variant) => ({ 'midnight-sun': playMidnightSun, bonfire: playBonfire, cookout: playCookout, 'under-the-sea': playMidsummerSea })[variant](ctx),
    independence: (ctx, variant) => ({ liberty: playLiberty, porch: playPorch, 'under-the-sea': playJulySea })[variant](ctx),
    'cat-day': (ctx, variant) => ({ tower: playTower, portrait: playPortrait, 'under-the-sea': playCatDaySea })[variant](ctx),
  },
};

export default summer;
