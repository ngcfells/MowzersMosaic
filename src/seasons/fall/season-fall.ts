/**
 * Fall: everything of the season that is not needed at once. It is fetched on its own (../load.ts); nothing in the main
 * game may import from this folder.
 */
import './fall.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { playChuseokSea, playFallSea, playLaborSea, playMoonSea, playRoshSea, playThanksSea } from './harvest-sea';
import { playDiwaliSea, playHalloweenSea, playKrathongSea, playMuertosSea, playNavratriSea, playRespondersSea, playVeteransSea } from './lamp-sea';
import { planSongpyeon, playDance, playPorch, playSongpyeon } from './chuseok';
import { CHUSEOK } from './chuseok-pack';
import { planKrathongs, playKrathongRiver, playKrathongs, playPeng } from './krathong';
import { LOY_KRATHONG } from './loy-krathong-pack';
import { planRabbits, playRabbits, playTea, playWalk } from './mid-autumn';
import { MID_AUTUMN } from './mid-autumn-pack';
import { planLeaves, playHarvest, playHedgehogs, playLeaves } from './autumn';
import { planRangoli, playLampRows, playRangoli, playRoofs } from './diwali';
import { DIWALI } from './diwali-pack';
import { FALL } from './fall-pack';
import { planTreats, playCostumes, playHouse, playTreats } from './halloween';
import { HALLOWEEN } from './halloween-pack';
import { planMarigolds, playMarigolds, playOfrenda, playPath } from './muertos';
import { MUERTOS } from './muertos-pack';
import { planWork, playLake, playTrades, playWork } from './labor';
import { LABOR } from './labor-pack';
import { planGarba, playDandiya, playDolls, playGarba } from './navratri';
import { NAVRATRI } from './navratri-pack';
import { planSweet, playShofar, playSweet, playWater } from './rosh-hashanah';
import { ROSH_HASHANAH } from './rosh-hashanah-pack';
import { planRescue, playRescue, playStation, playTree } from './responders';
import { RESPONDERS } from './responders-pack';
import { planClearing, playBalloons, playClearing, playTable } from './thanksgiving';
import { THANKSGIVING } from './thanksgiving-pack';
import { planRibbons, playColors, playHome, playRibbons } from './veterans';
import { VETERANS } from './veterans-pack';

const fall: SeasonPiece = {
  packs: [FALL, LABOR, ROSH_HASHANAH, MID_AUTUMN, CHUSEOK, NAVRATRI, RESPONDERS, HALLOWEEN, MUERTOS, DIWALI, VETERANS, LOY_KRATHONG, THANKSGIVING],
  scenes: {
    'sweet-year': (context) => ready(context, planSweet(context.stage, Math.random, context.variants.shuffle('sweet-year')), playSweet),
    garba: (context) => ready(context, planGarba(context.stage, Math.random, context.variants.shuffle('garba')), playGarba),
    songpyeon: (context) => ready(context, planSongpyeon(context.stage, Math.random, context.variants.shuffle('songpyeon')), playSongpyeon),
    'at-work': (context) => ready(context, planWork(context.stage, Math.random, context.variants.shuffle('at-work')), playWork),
    'to-the-rescue': (context) => ready(context, planRescue(context.stage, Math.random, context.variants.shuffle('to-the-rescue')), playRescue),
    'yellow-ribbon': (context) => ready(context, planRibbons(context.stage, Math.random, context.variants.shuffle('yellow-ribbon')), playRibbons),
    'moon-rabbits': (context) => ready(context, planRabbits(context.stage, Math.random, context.variants.shuffle('moon-rabbits')), playRabbits),
    krathongs: (context) => ready(context, planKrathongs(context.stage, Math.random, context.variants.shuffle('krathongs')), playKrathongs),
    'leaf-pile': (context) => ready(context, planLeaves(context.stage, Math.random, context.variants.shuffle('leaf-pile')), playLeaves),
    'trick-or-treat': (context) => ready(context, planTreats(context.stage, Math.random, context.variants.shuffle('trick-or-treat')), playTreats),
    marigolds: (context) => ready(context, planMarigolds(context.stage, Math.random, context.variants.shuffle('marigolds')), playMarigolds),
    rangoli: (context) => ready(context, planRangoli(context.stage, Math.random, context.variants.shuffle('rangoli')), playRangoli),
    clearing: (context) => ready(context, planClearing(context.stage, Math.random, context.variants.shuffle('clearing')), playClearing),
  },
  wins: {
    'rosh-hashanah': (ctx, variant) => ({ shofar: playShofar, 'by-the-water': playWater, 'under-the-sea': playRoshSea })[variant](ctx),
    navratri: (ctx, variant) => ({ 'dandiya-night': playDandiya, 'doll-steps': playDolls, 'under-the-sea': playNavratriSea })[variant](ctx),
    chuseok: (ctx, variant) => ({ 'circle-dance': playDance, 'harvest-table': playPorch, 'under-the-sea': playChuseokSea })[variant](ctx),
    labor: (ctx, variant) => ({ trades: playTrades, 'day-off': playLake, 'under-the-sea': playLaborSea })[variant](ctx),
    responders: (ctx, variant) => ({ 'kitten-rescue': playTree, station: playStation, 'under-the-sea': playRespondersSea })[variant](ctx),
    veterans: (ctx, variant) => ({ 'welcome-home': playHome, sunrise: playColors, 'under-the-sea': playVeteransSea })[variant](ctx),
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
