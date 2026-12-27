/**
 * The holidays of no season: everything of them that is not needed at once. Ramadan and Eid and Eid al-Adha come about eleven days earlier
 * every year and Galungan every 210 days, so both go through all the seasons; Friday the 13th and birthdays come when they
 * come, and Festivus is for everybody on December 23. They are fetched on their own (../load.ts); nothing in the main game may import from this folder. The folder and the
 * row have the name of the first of them, which saved settings have.
 */
import './ramadan.css';
import { ready } from '../../ui/scene-list';
import type { SeasonPiece } from '../load';
import { planPresents, playBirthdaySea, playPresents, playSurprise, playWish } from './birthday';
import { BIRTHDAY } from './birthday-pack';
import { planSharing, playAdhaSea, playShared, playSharing, playTents } from './eid-al-adha';
import { EID_AL_ADHA } from './eid-al-adha-pack';
import { planLongPole, playFeat, playFestivusSea, playLongPole } from './festivus';
import { FESTIVUS } from './festivus-pack';
import { planLuck, playFence, playLadder, playLuck, playLuckySea } from './friday-13';
import { FRIDAY_13 } from './friday-13-pack';
import { planPenjors, playGalunganSea, playGate, playPenjors, playRoad } from './galungan';
import { GALUNGAN } from './galungan-pack';
import { planLanterns, playLanterns } from './lanterns';
import { playEid, playNewMoon } from './moon-wins';
import { playRamadanSea } from './ramadan-sea';
import { RAMADAN } from './ramadan-pack';

const ramadan: SeasonPiece = {
  packs: [RAMADAN, EID_AL_ADHA, GALUNGAN, FRIDAY_13, FESTIVUS, BIRTHDAY],
  scenes: {
    sharing: (context) => ready(context, planSharing(context.stage, Math.random, context.variants.shuffle('sharing')), playSharing),
    penjors: (context) => ready(context, planPenjors(context.stage, Math.random, context.variants.shuffle('penjors')), playPenjors),
    luck: (context) => ready(context, planLuck(context.stage, Math.random, context.variants.shuffle('luck')), playLuck),
    'long-pole': (context) => ready(context, planLongPole(context.stage, Math.random, context.variants.shuffle('long-pole')), playLongPole),
    presents: (context) => ready(context, planPresents(context.stage, Math.random, context.variants.shuffle('presents')), playPresents),
    lanterns: (context) =>
      ready(context, planLanterns(context.stage, Math.random, context.variants.shuffle('lanterns')), playLanterns),
  },
  wins: {
    'eid-al-adha': (ctx, variant) => ({ 'shared-table': playShared, 'white-tents': playTents, 'under-the-sea': playAdhaSea })[variant](ctx),
    galungan: (ctx, variant) => ({ 'penjor-road': playRoad, 'temple-gate': playGate, 'under-the-sea': playGalunganSea })[variant](ctx),
    'friday-13': (ctx, variant) => ({ 'thirteen-cats': playFence, 'under-the-ladder': playLadder, 'under-the-sea': playLuckySea })[variant](ctx),
    festivus: (ctx, variant) => ({ 'feat-of-strength': playFeat, 'under-the-sea': playFestivusSea })[variant](ctx),
    birthday: (ctx, variant) => ({ 'make-a-wish': playWish, surprise: playSurprise, 'under-the-sea': playBirthdaySea })[variant](ctx),
    ramadan: (ctx, variant) => ({ 'new-moon': playNewMoon, eid: playEid, 'under-the-sea': playRamadanSea })[variant](ctx),
  },
};

export default ramadan;
