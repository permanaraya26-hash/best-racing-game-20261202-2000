// physics.js — one car, its motion and its laps. One job: move a car honestly.
// Shared by the player car and the AI rivals: same grip, same off-track rules.
'use strict';

import {
  TRACK_HALF, TRACK_LENGTH, LAP_COUNT, GATE_FRACTIONS,
  nearestSample, progressOf, pointAt,
} from './track.js';

export const MAX_SPEED = 430;      // px/s on asphalt, dry
export const BOOST_SPEED = 560;    // px/s while boosting
export const ACCEL = 300;
export const BRAKE = 620;
export const REVERSE_MAX = 130;

export function makeCar(opts) {
  const start = pointAt(opts.startProgress ?? 0);
  return {
    id: opts.id,
    name: opts.name,
    color: opts.color,
    accent: opts.accent,
    shape: opts.shape, // 'coupe' | 'hatch' | 'gt' | 'pickup'
    x: start.x + (opts.lateral ?? 0),
    y: start.y,
    angle: start.angle,
    speed: 0,
    steer: 0,           // -1..1, smoothed
    offTrack: false,
    inSquall: false,
    drifting: false,
    boost: 0,           // boost charge 0..3 (gates)
    boosting: false,
    lap: 1,
    lapStart: 0,        // race time when this lap began
    lapTimes: [],
    bestLap: null,
    finished: false,
    finishTime: null,
    progress: opts.startProgress ?? 0,
    totalProgress: opts.startProgress ?? 0, // laps + progress, for positions
    passedMid: false,   // checkpoint: crossed halfway since last finish line
    gatesLit: new Set(),
    lastGateIndex: -1,
    place: opts.place ?? 1,
    skill: opts.skill ?? 1, // AI speed factor
    ai: !!opts.ai,
    smoke: 0,           // frames of tyre smoke to emit
  };
}

// Signed progress delta across the finish-line wrap.
function progressDelta(from, to) {
  let d = to - from;
  if (d > 0.5) d -= 1;
  if (d < -0.5) d += 1;
  return d;
}

// Advance one car one frame. `drive` is { throttle: -1..1, steer: -1..1, boost: bool }.
// `squallProgress` is where the rain band sits (0..1), or -1 for none.
// `now` is race seconds. Returns events: { gate: n } | { lap: n } | { finish: true }.
export function stepCar(car, drive, dt, squallProgress, now) {
  const events = [];
  const near = nearestSample(car.x, car.y);
  const prog = progressOf(near.index);
  const prevProg = car.progress;
  const delta = progressDelta(prevProg, prog);
  car.progress = prog;
  car.totalProgress += delta;
  car.offTrack = near.dist > TRACK_HALF - 4;

  // Checkpoint + lap counting: a lap only counts after passing halfway.
  // (Crossing 0.5 forward, not merely starting beyond it — cars grid up at
  // progress ~0.97, so "progress > 0.5" alone would arm the lap at once.)
  if (prevProg < 0.5 && car.progress >= 0.5) car.passedMid = true;
  // Forward wrap across the finish line: progress jumped 0.9x -> 0.0x.
  const wrappedForward = prevProg > 0.9 && car.progress < 0.1;
  if (wrappedForward && car.passedMid && !car.finished) {
    // Crossed the finish line forward (progress wrapped 0.99 -> 0.01).
    car.passedMid = false;
    const lapTime = now - car.lapStart;
    car.lapTimes.push(lapTime);
    if (car.bestLap === null || lapTime < car.bestLap) car.bestLap = lapTime;
    car.lap += 1;
    car.lapStart = now;
    events.push({ lap: car.lap });
    if (car.lap > LAP_COUNT) {
      car.finished = true;
      car.finishTime = now;
      events.push({ finish: true });
    }
  }
  // Gate crossing: lantern lights, boost charge earned.
  for (let g = 0; g < GATE_FRACTIONS.length; g++) {
    if (car.gatesLit.has(g)) continue;
    const before = car.progress - delta;
    const crossed = (before < GATE_FRACTIONS[g] && prog >= GATE_FRACTIONS[g])
      || (before > 0.9 && GATE_FRACTIONS[g] < 0.1); // wrap edge, not used by gates
    if (crossed && near.dist < TRACK_HALF) {
      car.gatesLit.add(g);
      car.lastGateIndex = g;
      if (car.boost < 3) car.boost += 1;
      events.push({ gate: g });
    }
  }
  // A new lap resets the gates.
  if (events.some((e) => e.lap)) car.gatesLit.clear();

  // Rain squall: grip falls inside the moving band.
  car.inSquall = false;
  if (squallProgress >= 0) {
    let d = Math.abs(prog - squallProgress);
    if (d > 0.5) d = 1 - d;
    car.inSquall = d < 0.055;
  }

  // --- motion ---
  const grip = (car.offTrack ? 0.5 : 1) * (car.inSquall ? 0.62 : 1);
  const top = (car.boosting ? BOOST_SPEED : MAX_SPEED) * (car.offTrack ? 0.55 : 1) * (car.ai ? car.skill : 1);
  car.boosting = drive.boost && car.boost > 0 && car.speed > 60 && !car.finished;
  if (car.boosting) {
    car.boost -= dt / 1.6; // ~1.6 s of boost per full charge
    if (car.boost < 0) car.boost = 0;
  }
  if (drive.throttle > 0) car.speed += ACCEL * drive.throttle * dt * (car.boosting ? 1.9 : 1);
  else if (drive.throttle < 0) {
    if (car.speed > 20) car.speed += BRAKE * drive.throttle * dt; // braking
    else car.speed = Math.max(-REVERSE_MAX, car.speed + ACCEL * 0.6 * drive.throttle * dt);
  }
  // Drag + rolling resistance; off-track scrubs speed hard.
  car.speed -= car.speed * (car.offTrack ? 1.15 : 0.32) * dt;
  if (car.speed > top) car.speed = Math.max(top, car.speed - 500 * dt);
  if (Math.abs(car.speed) < 4 && drive.throttle === 0) car.speed = 0;

  // Steering: sharper at low speed, drift when thrown hard at speed.
  const steerTarget = drive.steer;
  car.steer += (steerTarget - car.steer) * Math.min(1, dt * 10);
  const spd = Math.abs(car.speed);
  const steerRate = 2.6 * (1 - Math.min(0.55, spd / 900));
  car.angle += car.steer * steerRate * (car.speed >= 0 ? 1 : -1) * (spd / 220) * dt * grip;
  car.drifting = Math.abs(car.steer) > 0.75 && spd > 260 && grip > 0.6;
  if (car.drifting) car.smoke = 4;

  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;
  return events;
}

// Display speed in km/h (1 px/s ~ 0.42 km/h at this scale).
export function kmh(car) {
  return Math.round(Math.abs(car.speed) * 0.42);
}

// Order cars by race standing: finished first (by time), then total progress.
export function rankCars(cars) {
  return [...cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.totalProgress - a.totalProgress;
  });
}
