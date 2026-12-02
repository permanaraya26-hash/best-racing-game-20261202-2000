// track.js — the Ember Coast Circuit: its shape, its samples and its queries.
// One job: know where the road is. Everything else asks this module.
'use strict';

// Closed-loop control points (world is 1280 x 720). The loop runs clockwise:
// harbour straight along the bottom, a seaside sweeper up the right side,
// a cliff hairpin across the top, and S-curves through the lantern town.
const CONTROL = [
  [170, 540], [330, 610], [560, 632], [800, 618], [1010, 560],
  [1130, 440], [1100, 300], [960, 205], [760, 205], [640, 300],
  [520, 175], [330, 185], [210, 300], [150, 420],
];
export const WORLD_W = 1280;
export const WORLD_H = 720;
export const TRACK_HALF = 46; // half-width of the asphalt, px
export const LAP_COUNT = 3;

// Gate progress fractions around the lap (0 = finish line).
export const GATE_FRACTIONS = [0.10, 0.27, 0.44, 0.58, 0.74, 0.89];

// Catmull-Rom sample of the closed loop. Returns dense centreline samples.
function buildSamples() {
  const pts = CONTROL.map(([x, y]) => ({ x, y }));
  const n = pts.length;
  const samples = [];
  const STEPS = 34; // per segment -> ~476 samples, smooth enough for physics
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    for (let s = 0; s < STEPS; s++) {
      const t = s / STEPS;
      const t2 = t * t;
      const t3 = t2 * t;
      samples.push({
        x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
        angle: 0, dist: 0,
      });
    }
  }
  // Cumulative length + heading per sample.
  let total = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = samples[i];
    const b = samples[(i + 1) % samples.length];
    a.angle = Math.atan2(b.y - a.y, b.x - a.x);
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    a.dist = total;
    total += seg;
  }
  return { samples, total };
}

const { samples, total: TRACK_LENGTH } = buildSamples();
export { TRACK_LENGTH };
export const SAMPLE_COUNT = samples.length;

// Nearest centreline sample to (x, y). Brute force is cheap at ~480 samples.
export function nearestSample(x, y) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < samples.length; i++) {
    const dx = samples[i].x - x;
    const dy = samples[i].y - y;
    const d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = i; }
  }
  return { index: best, dist: Math.sqrt(bestD), sample: samples[best] };
}

// Progress 0..1 around the lap from a sample index.
export function progressOf(index) {
  return samples[index].dist / TRACK_LENGTH;
}

// Centreline point at a progress 0..1 (interpolated).
export function pointAt(progress) {
  const d = ((progress % 1) + 1) % 1 * TRACK_LENGTH;
  let lo = 0;
  let hi = samples.length - 1;
  // Binary search on cumulative distance.
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (samples[mid].dist <= d) lo = mid; else hi = mid - 1;
  }
  const a = samples[lo];
  const b = samples[(lo + 1) % samples.length];
  const segLen = Math.max(1, (b.dist - a.dist + TRACK_LENGTH) % TRACK_LENGTH || 1);
  const t = Math.min(1, (d - a.dist) / segLen);
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    angle: a.angle,
  };
}

// Point at progress with a lateral offset (positive = left of travel).
export function pointAtOffset(progress, lateral) {
  const p = pointAt(progress);
  const nx = -Math.sin(p.angle);
  const ny = Math.cos(p.angle);
  return { x: p.x + nx * lateral, y: p.y + ny * lateral, angle: p.angle };
}

// Curvature ahead: how sharply the road bends over the next stretch.
// Returns 0 (straight) .. 1 (hairpin). Used by AI speed choice and kerb paint.
export function curvatureAhead(progress, ahead = 0.045) {
  const a = pointAt(progress).angle;
  const b = pointAt(progress + ahead).angle;
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return Math.min(1, Math.abs(d) / 1.1);
}

export function allSamples() { return samples; }
export function controlPoints() { return CONTROL; }
