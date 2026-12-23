/**
 * Spring: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in
 * the main game may import from this folder.
 */
import './spring-2027.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planPinata, playCincoSea, playMariachi, playPinata, playPuebla } from './cinco';
import { CINCO } from './cinco-pack';
import { planCrossing, playCrossing } from './crossing';
import { planCupid, playCupid } from './cupid';
import { EASTER } from './easter-pack';
import { playHatching, playParade } from './easter-wins';
import { planEggs, playEggs } from './eggs';
import { planGold, playGold } from './gold';
import { planPowder, playBands, playHoliSea, playPowder, playThrong } from './holi';
import { HOLI } from './holi-pack';
import { planFloats, playBalcony, playCake, playFloats, playMardiSea } from './mardi-gras';
import { MARDI_GRAS } from './mardi-gras-pack';
import { planLeaps, playGarden, playLeaps, playNowruzSea, playSeven } from './nowruz';
import { NOWRUZ } from './nowruz-pack';
import { PATRICK } from './patrick-pack';
import { playJig, playRainbow } from './patrick-wins';
import { PRESIDENTS } from './presidents-pack';
import { playBand, playMonument } from './presidents-wins';
import { planWater, playArches, playSand, playSongkranSea, playWater } from './songkran';
import { SONGKRAN } from './songkran-pack';
import { playEasterSea, playPatrickSea, playPresidentsSea, playValentineSea } from './spring-sea';
import { VALENTINE } from './valentine-pack';
import { playRoses, playSweethearts } from './valentine-wins';

const spring: SeasonPiece = {
  packs: [VALENTINE, MARDI_GRAS, PRESIDENTS, HOLI, PATRICK, NOWRUZ, EASTER, SONGKRAN, CINCO],
  scenes: {
    cupid: (context) => ready(context, planCupid(context.stage, Math.random, context.variants.shuffle('cupid')), playCupid),
    crossing: (context) =>
      ready(context, planCrossing(context.stage, Math.random, context.variants.shuffle('crossing')), playCrossing),
    gold: (context) => ready(context, planGold(context.stage, Math.random, context.variants.shuffle('gold')), playGold),
    floats: (context) => ready(context, planFloats(context.stage, Math.random, context.variants.shuffle('floats')), playFloats),
    leaping: (context) => ready(context, planLeaps(context.stage, Math.random, context.variants.shuffle('leaping')), playLeaps),
    powder: (context) => ready(context, planPowder(context.stage, Math.random, context.variants.shuffle('powder')), playPowder),
    'water-fight': (context) => ready(context, planWater(context.stage, Math.random, context.variants.shuffle('water-fight')), playWater),
    pinata: (context) => ready(context, planPinata(context.stage, Math.random, context.variants.shuffle('pinata')), playPinata),
    eggs: (context) => ready(context, planEggs(context.stage, Math.random, context.variants.shuffle('eggs')), playEggs),
  },
  wins: {
    valentine: (ctx, variant) => ({ roses: playRoses, sweethearts: playSweethearts, 'under-the-sea': playValentineSea })[variant](ctx),
    presidents: (ctx, variant) => ({ 'fife-and-drum': playBand, monument: playMonument, 'under-the-sea': playPresidentsSea })[variant](ctx),
    patrick: (ctx, variant) => ({ rainbow: playRainbow, jig: playJig, 'under-the-sea': playPatrickSea })[variant](ctx),
    'mardi-gras': (ctx, variant) => ({ balcony: playBalcony, 'king-cake': playCake, 'under-the-sea': playMardiSea })[variant](ctx),
    nowruz: (ctx, variant) => ({ 'haft-sin': playSeven, garden: playGarden, 'under-the-sea': playNowruzSea })[variant](ctx),
    holi: (ctx, variant) => ({ throng: playThrong, 'powder-rainbow': playBands, 'under-the-sea': playHoliSea })[variant](ctx),
    songkran: (ctx, variant) => ({ 'water-arches': playArches, 'sand-towers': playSand, 'under-the-sea': playSongkranSea })[variant](ctx),
    cinco: (ctx, variant) => ({ puebla: playPuebla, mariachi: playMariachi, 'under-the-sea': playCincoSea })[variant](ctx),
    easter: (ctx, variant) => ({ hatching: playHatching, parade: playParade, 'under-the-sea': playEasterSea })[variant](ctx),
  },
};

export default spring;
