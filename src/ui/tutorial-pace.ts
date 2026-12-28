/**
 * How long the cat waits on the pages with a board (owner, 2026-12-28): at first it shows a move almost at once, when there was just
 * time to read, and with each move the player has a little longer to find it alone. `share`: how far along it is, from 0 to 1.
 */
import { clamp, lerp } from '../math';

/** Just time to read this, in ms: 240 words a minute, as most people read. */
const justRead = (text: string): number => text.trim().split(/\s+/).length * 250;
const rising = (from: number, to: number, share: number): number => Math.round(lerp(from, to, clamp(share, 0, 1)));

/** From one text of a lesson to the next one. */
export const nextLineAfter = justRead;
/** From the last text of a lesson to the cat: up to 3 seconds more than it takes to read. */
export const lessonCatAfter = (text: string, share: number): number => justRead(text) + rising(0, 3000, share);
/** In another tutorial puzzle, from "Do you see the next move?" to the clue that stands out, with its text. */
export const helpAfter = (share: number): number => rising(2000, 7000, share);
/** And from that text to the cat. */
export const helpCatAfter = (text: string, share: number): number => justRead(text) + rising(0, 1500, share);
/** At least this long after the player's own marks: who is at work alone is not interrupted, and has time to put a wrong mark right. */
export const ALONE_FOR = 5000;
