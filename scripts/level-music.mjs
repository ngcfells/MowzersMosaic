/**
 * Makes the Opus copies of the music from the original MP3 files, all equally loud (owner, 2026-12-28):
 *   node scripts/level-music.mjs <folder with the MP3 files> [words of a name...]
 * -13 LUFS: loud enough for a phone, and the quiet pieces keep their life. The peaks are held under -1.5 dB by a limiter that works
 * at 192 kHz. The title and the artist come from the Opus file that is there already. The player makes up for the rest
 * (`loudnessOf` in music-player.ts). Needs ffmpeg. Four at a time.
 */
import { execFile } from 'node:child_process';
import { readdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';

const TARGET = -13;
const CLOSE = 0.3;
const OUT = 'public/music';
const [folder, ...words] = process.argv.slice(2);
if (!folder) throw new Error('Which folder has the MP3 files?');
const ffmpeg = (...args) => promisify(execFile)('ffmpeg', ['-hide_banner', '-nostats', '-y', '-threads', '1', ...args], { maxBuffer: 1e8 });

async function loudness(file, filter = '') {
  const { stderr } = await ffmpeg('-i', file, '-map', '0:a', '-af', `${filter}ebur128=peak=true`, '-f', 'null', '-');
  const end = stderr.slice(stderr.lastIndexOf('Summary:'));
  return { level: Number(/I:\s+(-?[\d.]+) LUFS/.exec(end)[1]), peak: Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(end)[1]) };
}

const chain = (gain) => `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=0.84:attack=5:release=80:level=false,aresample=48000`;

async function level(name) {
  const source = join(folder, `${name}.mp3`);
  const target = join(OUT, `${name}-opus.m4a`);
  const before = await loudness(source);
  let gain = TARGET - before.level;
  // The limiter takes a little of what the gain gives: a few more goes.
  for (let go = 0; go < 4; go += 1) {
    const { level: now } = await loudness(source, `${chain(gain)},`);
    if (Math.abs(TARGET - now) <= CLOSE) break;
    gain += TARGET - now;
  }
  const fresh = `${target}.new`;
  await ffmpeg('-i', source, '-i', target, '-map', '0:a', '-map_metadata', '1', '-af', chain(gain), '-c:a', 'libopus', '-b:a', '64k', '-vbr', 'on', '-ar', '48000', '-movflags', '+faststart', '-f', 'mp4', fresh);
  renameSync(fresh, target);
  const after = await loudness(target);
  console.log(`${before.level} -> ${after.level} LUFS, gain ${gain.toFixed(1)} dB, peak ${after.peak}  ${name}`);
}

const there = new Set(readdirSync(OUT));
const names = readdirSync(folder)
  .filter((file) => file.endsWith('.mp3'))
  .map((file) => file.slice(0, -4))
  .filter((name) => there.has(`${name}-opus.m4a`) && (words.length === 0 || words.some((word) => name.includes(word))));
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let name = names.shift(); name; name = names.shift()) await level(name);
}));
