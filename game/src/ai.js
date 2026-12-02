// ai.js — the three rivals. One job: decide throttle, steer and boost for a
// computer car, following the racing line and keeping the field close.
'use strict';

import { curvatureAhead, pointAtOffset, TRACK_LENGTH } from './track.js';
import { MAX_SPEED } from './physics.js';

// How far ahead each rival aims, in lap-progress, by car personality.
const LOOKAHEAD = 0.012;

export function driveAI(car, player, dt) {
  // Rubber band: a rival far behind the player gets a little faster, one far
  // ahead eases off, so the field stays close for the whole race.
  const gap = player ? player.totalProgress - car.totalProgress : 0;
  const band = Math.max(-0.05, Math.min(0.07, gap * 0.9));

  // Target speed from the bend ahead: brake early for corners.
  const bend = curvatureAhead(car.progress, 0.05);
  const cornerSpeed = MAX_SPEED * (1 - 0.62 * bend);
  const target = Math.min(MAX_SPEED * car.skill, cornerSpeed) * (1 + band);

  // Aim at a point ahead on the centreline, with a small personal offset so
  // rivals do not stack on one line.
  const aim = pointAtOffset(car.progress + LOOKAHEAD, car.aiOffset || 0);
  const want = Math.atan2(aim.y - car.y, aim.x - car.x);
  let diff = want - car.angle;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;

  const steer = Math.max(-1, Math.min(1, diff * 2.4));
  const speed = Math.abs(car.speed);
  let throttle = 0;
  if (speed < target) throttle = 1;
  else if (speed > target + 40) throttle = -0.7; // brake for the corner
  else throttle = 0.25;

  // Boost on a straight when charged and the player is near.
  const boost = car.boost >= 1 && bend < 0.12 && speed > 200 && Math.abs(gap) < 0.08;
  return { throttle, steer, boost };
}
