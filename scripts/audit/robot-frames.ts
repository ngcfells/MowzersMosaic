/** Frame-by-frame check of the robot arm: the largest angle step between 24 ms samples, as the old code wrote it. */
import { planRobotScene, robotPoseAt } from '../../src/ui/robot-arm';

function stage(w: number, h: number, cols: number, rows: number): any {
  const size = Math.min(w / cols, h / rows) * 0.9;
  const tiles = [];
  for (let r = 0; r < rows; r += 1)
    for (let c = 0; c < cols; c += 1)
      tiles.push({ x: 40 + (c + 0.5) * size, y: 80 + (r + 0.5) * size, size });
  const board = { left: 40, top: 80, right: 40 + cols * size, bottom: 80 + rows * size };
  return { view: { width: w, height: h }, board, table: { left: 0, top: 0, right: w, bottom: h }, tiles };
}

let spins = 0;
let plans = 0;
let worst = 0;
for (const [w, h, c, r] of [[390, 844, 10, 16], [1280, 800, 10, 16], [390, 844, 6, 10], [1280, 800, 12, 19]] as const) {
  for (const variant of ['stack', 'line', 'toss'] as const) {
    for (let seed = 0; seed < 20; seed += 1) {
      let n = seed + 1;
      const rnd = () => ((n = (n * 16807) % 2147483647) / 2147483647);
      const plan = planRobotScene(stage(w, h, c, r), rnd, variant);
      plans += 1;
      let prev = robotPoseAt(plan, 0);
      for (let t = 24; t <= plan.duration; t += 24) {
        const pose = robotPoseAt(plan, t);
        const d = Math.max(Math.abs(pose.upperAngle - prev.upperAngle), Math.abs(pose.foreAngle - prev.foreAngle));
        if (d > 180) spins += 1;
        else worst = Math.max(worst, d);
        prev = pose;
      }
    }
  }
}
console.log({ plans, rawFramesThatWrap: spins, largestHonestStepDeg: worst.toFixed(1) });

// Where do the big steps happen?
{
  let n = 5;
  const rnd = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const plan = planRobotScene(stage(390, 844, 10, 16), rnd, 'stack');
  let prev = robotPoseAt(plan, 0);
  for (let t = 24; t <= plan.duration; t += 24) {
    const pose = robotPoseAt(plan, t);
    const du = Math.abs(pose.upperAngle - prev.upperAngle);
    const df = Math.abs(pose.foreAngle - prev.foreAngle);
    if (du > 8 || df > 20) console.log(t, 'upper', prev.upperAngle.toFixed(1), '->', pose.upperAngle.toFixed(1), 'fore', prev.foreAngle.toFixed(1), '->', pose.foreAngle.toFixed(1), 'grip', pose.grip.x.toFixed(0), pose.grip.y.toFixed(0));
    prev = pose;
  }
  console.log('shoulder', plan.shoulder, 'upper', plan.upperLength.toFixed(0), 'fore', plan.foreLength.toFixed(0), 'side', plan.side, 'dur', plan.duration);
}
