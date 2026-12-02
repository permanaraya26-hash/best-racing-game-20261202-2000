// audio.js — every sound is synthesised with WebAudio. No audio files, no
// network. One job: make the race audible (engine hum, gate chime, beeps).
'use strict';

let ctx = null;
let engineOsc = null;
let engineGain = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMute() {
  muted = !muted;
  if (engineGain) engineGain.gain.value = muted ? 0 : 0.05;
  return muted;
}

// Must be called from a user gesture (Enter / click) — browsers block audio
// before that. Safe to call repeatedly; it builds the graph once.
export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
    return;
  }
  engineOsc = ctx.createOscillator();
  engineOsc.type = 'sawtooth';
  engineOsc.frequency.value = 55;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  engineGain = ctx.createGain();
  engineGain.gain.value = 0;
  engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
  engineOsc.start();
}

// Engine pitch follows speed; silent on the title screen.
export function setEngine(speedFrac, racing) {
  if (!ctx || !engineOsc) return;
  const target = muted || !racing ? 0 : 0.045 + speedFrac * 0.035;
  engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
  engineOsc.frequency.setTargetAtTime(52 + speedFrac * 165, ctx.currentTime, 0.08);
}

function blip(freq, dur, type, vol, when = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function beepCount() { blip(660, 0.12, 'square', 0.12); }
export function beepGo() {
  blip(880, 0.35, 'square', 0.16);
  blip(1320, 0.3, 'sine', 0.1, 0.02);
}
export function chimeGate() {
  blip(1046, 0.18, 'sine', 0.14);
  blip(1568, 0.25, 'sine', 0.12, 0.07);
}
export function thudOffTrack() { blip(90, 0.15, 'triangle', 0.18); }
export function fanfare() {
  [523, 659, 784, 1046].forEach((f, i) => blip(f, 0.4, 'triangle', 0.14, i * 0.12));
}
