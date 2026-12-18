import { planCatArms } from '../../src/ui/cat-arm';
import { SHUFFLE_DIRECTIONS } from '../../src/ui/sweep';

// Paw position in screen space for each arm, sampled every 30 ms (the keyframe grid).
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const views = [
  { w: 1280, h: 800 },
  { w: 390, h: 800 },
  { w: 900, h: 600 },
];
let worstStep = 0;
let overlaps = 0;
let runs = 0;
for (const v of views) {
  for (const direction of SHUFFLE_DIRECTIONS) {
    for (const variant of ['pair', 'ambush', 'big-paw', 'three-paws'] as const) {
      for (let seed = 1; seed <= 40; seed++) {
        const view = { width: v.w, height: v.h };
        const area = { left: 20, top: 120, right: v.w - 20, bottom: v.h - 40 };
        const arms = planCatArms({ direction, area, view, variant, random: rng(seed) });
        runs++;
        const tips = arms.map((arm) => {
          const a = (arm.heading * Math.PI) / 180;
          const out: { t: number; x: number; y: number; r: number }[] = [];
          for (let local = 0; local <= arm.duration; local += 30) {
            const pose = arm.pose(local);
            const sw = (pose.swing * Math.PI) / 180;
            const d = pose.pivot + arm.length;
            const lx = d * Math.cos(sw);
            const ly = d * Math.sin(sw);
            out.push({
              t: arm.start + local,
              x: arm.edge.x + lx * Math.cos(a) - ly * Math.sin(a),
              y: arm.edge.y + lx * Math.sin(a) + ly * Math.cos(a),
              r: arm.thickness * 0.46,
            });
          }
          return out;
        });
        for (const path of tips) {
          for (let i = 1; i < path.length; i++) {
            const step = Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y);
            if (i > 20) worstStep = Math.max(worstStep, step); // ignore the entry dash
          }
        }
        for (let i = 0; i < tips.length; i++) {
          for (let j = i + 1; j < tips.length; j++) {
            let hit = false;
            for (const p of tips[i]!) {
              for (const q of tips[j]!) {
                if (Math.abs(p.t - q.t) < 20 && Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r) hit = true;
              }
            }
            if (hit) {
              overlaps++;
              if (overlaps <= 6) console.log('overlap', v.w, direction, variant, seed, i, j);
            }
          }
        }
      }
    }
  }
}
console.log({ runs, worstStepAfterEntry: Math.round(worstStep), overlaps });
