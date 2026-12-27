/**
 * Spring: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in
 * the main game may import from this folder.
 */
import './spring-2027.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planPranks, playPranks, playPresent, playTopsy } from './april';
import { APRIL } from './april-pack';
import { planBlossom, playBlossom, playNight, playPicnic } from './hanami';
import { HANAMI } from './hanami-pack';
import { planPinata, playMariachi, playPinata, playPuebla } from './cinco';
import { CINCO } from './cinco-pack';
import { planCrossing, playCrossing } from './crossing';
import { planCupid, playCupid } from './cupid';
import { EASTER } from './easter-pack';
import { playHatching, playParade } from './easter-wins';
import { planEggs, playEggs } from './eggs';
import { planGrowing, playGrowing, playPlanting, playTurning } from './earth-day';
import { EARTH_DAY } from './earth-day-pack';
import { planSaga, playFourthSea, playHall, playMoon, playSaga, playTavern, playThrone, playTwoSuns, playUrchin } from './fourth';
import { FOURTH } from './fourth-pack';
import { planGold, playGold } from './gold';
import { planPowder, playBands, playPowder, playThrong } from './holi';
import { HOLI } from './holi-pack';
import { planRemembrance, playDusk, playNoon, playRemembrance } from './memorial';
import { MEMORIAL } from './memorial-pack';
import { planBouquets, playBouquets, playBreakfast, playMothersGarden } from './mothers';
import { MOTHERS } from './mothers-pack';
import { planFloats, playBalcony, playCake, playFloats } from './mardi-gras';
import { MARDI_GRAS } from './mardi-gras-pack';
import { planLeaps, playGarden, playLeaps, playSeven } from './nowruz';
import { NOWRUZ } from './nowruz-pack';
import { planParting, playDoor, playParting, playSeder } from './passover';
import { PASSOVER } from './passover-pack';
import { PATRICK } from './patrick-pack';
import { playJig, playRainbow } from './patrick-wins';
import { PRESIDENTS } from './presidents-pack';
import { playBand, playMonument } from './presidents-wins';
import { planWater, playArches, playSand, playWater } from './songkran';
import { SONGKRAN } from './songkran-pack';
import { playHanamiSea, playHoliSea, playMemorialSea, playMothersSea, playNowruzSea, playPassoverSea, playSongkranSea, playVesakSea } from './calm-sea';
import { playAprilSea, playCincoSea, playEarthSea, playMardiSea } from './fair-sea';
import { playEasterSea, playPatrickSea, playPresidentsSea, playValentineSea } from './spring-sea';
import { planVesakLights, playStreet, playStupa, playVesakLights } from './vesak';
import { VESAK } from './vesak-pack';
import { VALENTINE } from './valentine-pack';
import { playRoses, playSweethearts } from './valentine-wins';

const spring: SeasonPiece = {
  packs: [VALENTINE, MARDI_GRAS, PRESIDENTS, HOLI, PATRICK, NOWRUZ, HANAMI, APRIL, PASSOVER, EASTER, SONGKRAN, EARTH_DAY, FOURTH, CINCO, MOTHERS, VESAK, MEMORIAL],
  scenes: {
    pranks: (context) => ready(context, planPranks(context.stage, Math.random, context.variants.shuffle('pranks')), playPranks),
    parting: (context) => ready(context, planParting(context.stage, Math.random, context.variants.shuffle('parting')), playParting),
    growing: (context) => ready(context, planGrowing(context.stage, Math.random, context.variants.shuffle('growing')), playGrowing),
    'vesak-lights': (context) => ready(context, planVesakLights(context.stage, Math.random, context.variants.shuffle('vesak-lights')), playVesakLights),
    bouquets: (context) => ready(context, planBouquets(context.stage, Math.random, context.variants.shuffle('bouquets')), playBouquets),
    remembrance: (context) => ready(context, planRemembrance(context.stage, Math.random, context.variants.shuffle('remembrance')), playRemembrance),
    'blossom-wind': (context) => ready(context, planBlossom(context.stage, Math.random, context.variants.shuffle('blossom-wind')), playBlossom),
    cupid: (context) => ready(context, planCupid(context.stage, Math.random, context.variants.shuffle('cupid')), playCupid),
    crossing: (context) =>
      ready(context, planCrossing(context.stage, Math.random, context.variants.shuffle('crossing')), playCrossing),
    gold: (context) => ready(context, planGold(context.stage, Math.random, context.variants.shuffle('gold')), playGold),
    floats: (context) => ready(context, planFloats(context.stage, Math.random, context.variants.shuffle('floats')), playFloats),
    leaping: (context) => ready(context, planLeaps(context.stage, Math.random, context.variants.shuffle('leaping')), playLeaps),
    powder: (context) => ready(context, planPowder(context.stage, Math.random, context.variants.shuffle('powder')), playPowder),
    'water-fight': (context) => ready(context, planWater(context.stage, Math.random, context.variants.shuffle('water-fight')), playWater),
    'space-saga': (context) => ready(context, planSaga(context.stage, Math.random, context.variants.shuffle('space-saga')), playSaga),
    pinata: (context) => ready(context, planPinata(context.stage, Math.random, context.variants.shuffle('pinata')), playPinata),
    eggs: (context) => ready(context, planEggs(context.stage, Math.random, context.variants.shuffle('eggs')), playEggs),
  },
  wins: {
    april: (ctx, variant) => ({ present: playPresent, 'topsy-turvy': playTopsy, 'under-the-sea': playAprilSea })[variant](ctx),
    passover: (ctx, variant) => ({ seder: playSeder, 'open-door': playDoor, 'under-the-sea': playPassoverSea })[variant](ctx),
    'earth-day': (ctx, variant) => ({ planting: playPlanting, turning: playTurning, 'under-the-sea': playEarthSea })[variant](ctx),
    vesak: (ctx, variant) => ({ 'lantern-street': playStreet, stupa: playStupa, 'under-the-sea': playVesakSea })[variant](ctx),
    mothers: (ctx, variant) => ({ breakfast: playBreakfast, garden: playMothersGarden, 'under-the-sea': playMothersSea })[variant](ctx),
    memorial: (ctx, variant) => ({ noon: playNoon, dusk: playDusk, 'under-the-sea': playMemorialSea })[variant](ctx),
    hanami: (ctx, variant) => ({ picnic: playPicnic, 'night-blossom': playNight, 'under-the-sea': playHanamiSea })[variant](ctx),
    valentine: (ctx, variant) => ({ roses: playRoses, sweethearts: playSweethearts, 'under-the-sea': playValentineSea })[variant](ctx),
    presidents: (ctx, variant) => ({ 'fife-and-drum': playBand, monument: playMonument, 'under-the-sea': playPresidentsSea })[variant](ctx),
    patrick: (ctx, variant) => ({ rainbow: playRainbow, jig: playJig, 'under-the-sea': playPatrickSea })[variant](ctx),
    'mardi-gras': (ctx, variant) => ({ balcony: playBalcony, 'king-cake': playCake, 'under-the-sea': playMardiSea })[variant](ctx),
    nowruz: (ctx, variant) => ({ 'haft-sin': playSeven, garden: playGarden, 'under-the-sea': playNowruzSea })[variant](ctx),
    holi: (ctx, variant) => ({ throng: playThrong, 'powder-rainbow': playBands, 'under-the-sea': playHoliSea })[variant](ctx),
    songkran: (ctx, variant) => ({ 'water-arches': playArches, 'sand-towers': playSand, 'under-the-sea': playSongkranSea })[variant](ctx),
    fourth: (ctx, variant) =>
      ({ 'yarn-moon': playMoon, tavern: playTavern, 'two-suns': playTwoSuns, 'throne-room': playThrone, medals: playHall, 'under-the-sea': playFourthSea, 'urchin-moon': playUrchin })[variant](ctx),
    cinco: (ctx, variant) => ({ puebla: playPuebla, mariachi: playMariachi, 'under-the-sea': playCincoSea })[variant](ctx),
    easter: (ctx, variant) => ({ hatching: playHatching, parade: playParade, 'under-the-sea': playEasterSea })[variant](ctx),
  },
};

export default spring;
