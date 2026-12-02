// main.js — the race director. One job: own the state machine and the loop,
// and wire track + physics + AI + render + audio + HUD together.
'use strict';

import { LAP_COUNT, GATE_FRACTIONS, pointAt } from './track.js';
import { makeCar, stepCar, rankCars, kmh } from './physics.js';
import { driveAI } from './ai.js';
import { render, addSmoke, addDust, addFlame, addMark } from './render.js';
import { initInput, onAnyKey, playerDrive, isDown } from './input.js';
import * as audio from './audio.js';
import { updateHUD, showBanner, hideBanner, showTitle, showResults, showPause, fmtTime } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const RIVALS = [
  { id: 'teal', name: 'Mira — Tide Runner', color: '#2ec4b6', accent: '#e9f5f2', shape: 'hatch', skill: 0.985, offset: -22 },
  { id: 'coral', name: 'Bram — Cliff Hauler', color: '#ff6b5e', accent: '#ffe3de', shape: 'pickup', skill: 0.96, offset: 22 },
  { id: 'violet', name: 'Sable — Night GT', color: '#9b7ede', accent: '#efe8ff', shape: 'gt', skill: 0.995, offset: 0 },
];

const state = {
  phase: 'title', // title | countdown | race | finish
  time: 0,        // wall time since load (drives background animation)
  raceTime: 0,    // seconds since GO
  countTimer: 0,
  countStep: 'wait',
  paused: false,
  squallProgress: 0.3,
  cars: [],
  player: null,
  standings: [],
  bannerTimer: 0,
};

function buildGrid(startProgresses) {
  const cars = [];
  const grid = startProgresses || { you: 0.972, teal: 0.978, coral: 0.966, violet: 0.984 };
  const player = makeCar({
    id: 'you', name: 'You — Emberline', color: '#ffb703', accent: '#fff3d6',
    shape: 'coupe', startProgress: grid.you, lateral: -18, place: 1,
  });
  player.aiOffset = 0;
  cars.push(player);
  for (const r of RIVALS) {
    const car = makeCar({
      id: r.id, name: r.name, color: r.color, accent: r.accent, shape: r.shape,
      startProgress: grid[r.id], lateral: r.offset > 0 ? 18 : -18, skill: r.skill, ai: true,
    });
    car.aiOffset = r.offset;
    cars.push(car);
  }
  state.cars = cars;
  state.player = player;
  refreshStandings();
}

function refreshStandings() {
  state.standings = rankCars(state.cars);
  state.standings.forEach((c, i) => { c.place = i + 1; });
}

function startCountdown() {
  audio.ensureAudio();
  state.phase = 'countdown';
  state.countTimer = 0;
  state.countStep = '3';
  state.raceTime = 0;
  for (const car of state.cars) {
    car.lap = 1;
    car.lapStart = 0;
    car.lapTimes = [];
    car.bestLap = null;
    car.finished = false;
    car.finishTime = null;
    car.gatesLit.clear();
    car.boost = 0;
    car.speed = 0;
  }
  document.getElementById('title-screen').style.display = 'none';
  document.getElementById('results-screen').style.display = 'none';
  hideBanner();
  audio.beepCount();
}

function startRace() {
  buildGrid();
  startCountdown();
}

function finishRace() {
  state.phase = 'finish';
  refreshStandings();
  audio.setEngine(0, false);
  audio.fanfare();
  showResults(state);
}

function flashBanner(text, sub, seconds = 2.2) {
  showBanner(text, sub);
  state.bannerTimer = seconds;
}

// ---- deterministic screenshot staging: ?shot=start|play|end ----
function stageShot(shot) {
  if (shot === 'start') {
    buildGrid();
    state.phase = 'countdown';
    state.countStep = '2';
    state.countTimer = 0.8;
    // Cover: the grid under the start lights, title panel off — the track
    // itself must be the picture.
    document.getElementById('title-screen').style.display = 'none';
  } else if (shot === 'play') {
    // Stage on the long harbour straight so every car stays on the road
    // while the shot is taken (the player drives straight with no input).
    buildGrid({ you: 0.12, teal: 0.145, coral: 0.095, violet: 0.165 });
    const p = state.player;
    p.lap = 2;
    p.lapStart = -61.4;
    p.gatesLit = new Set([0]);
    p.boost = 2;
    p.speed = 240;
    p.totalProgress = 1.12;
    p.passedMid = true;
    for (const c of state.cars) {
      if (c.id !== 'you') {
        c.lap = 2;
        c.speed = 220 + Math.random() * 30;
        c.totalProgress = 1 + c.progress;
        c.gatesLit = new Set([0]);
      }
    }
    state.raceTime = 61.4;
    state.squallProgress = 0.42;
    state.phase = 'race';
    document.getElementById('title-screen').style.display = 'none';
  } else if (shot === 'end') {
    buildGrid({ you: 0.995, teal: 0.99, coral: 0.985, violet: 0.98 });
    const p = state.player;
    p.lap = 4;
    p.finished = true;
    p.finishTime = 184.327;
    p.lapTimes = [58.214, 61.902, 64.211];
    p.bestLap = 58.214;
    p.totalProgress = 3.995;
    for (const c of state.cars) {
      if (c.id !== 'you') {
        c.lap = 4;
        c.finished = true;
        c.finishTime = 186 + Math.random() * 6;
        c.lapTimes = [60.1, 62.4, 63.9];
        c.bestLap = 60.1;
        c.totalProgress = 3.99;
      }
    }
    state.raceTime = 184.327;
    state.phase = 'finish';
    refreshStandings();
    document.getElementById('title-screen').style.display = 'none';
    showResults(state);
  }
  updateHUD(state);
}

// ---- one frame ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  state.squallProgress = (0.3 + state.time * 0.004) % 1;

  if (state.phase === 'countdown') {
    state.countTimer += dt;
    const step = Math.floor(state.countTimer / 0.8) + 1;
    if (state.countTimer >= 2.4) {
      state.countStep = 'go';
      state.phase = 'race';
      state.raceTime = 0;
      audio.beepGo();
      flashBanner('GO!', 'Three laps — light every lantern', 1.4);
    } else {
      const label = String(4 - step);
      if (label !== state.countStep) {
        state.countStep = label;
        audio.beepCount();
      }
    }
  }

  if (state.phase === 'race' && !state.paused) {
    state.raceTime += dt;
    const p = state.player;
    const drive = playerDrive();
    const events = stepCar(p, drive, dt, state.squallProgress, state.raceTime);
    handleEvents(p, events);
    for (const car of state.cars) {
      if (car.id === 'you') continue;
      if (car.finished) {
        stepCar(car, { throttle: 0, steer: 0, boost: false }, dt, state.squallProgress, state.raceTime);
        continue;
      }
      const d = driveAI(car, p, dt);
      handleEvents(car, stepCar(car, d, dt, state.squallProgress, state.raceTime));
    }
    // Particles: smoke on drift, dust off-track, flame on boost.
    for (const car of state.cars) {
      if (car.drifting) {
        addSmoke(car.x - Math.cos(car.angle) * 12, car.y - Math.sin(car.angle) * 12, true);
        addMark(car.x, car.y, car.angle);
      }
      if (car.offTrack && Math.abs(car.speed) > 80) addDust(car.x, car.y);
      if (car.boosting) addFlame(car.x - Math.cos(car.angle) * 18, car.y - Math.sin(car.angle) * 18, car.angle);
    }
    audio.setEngine(Math.min(1, Math.abs(p.speed) / 430), true);
    refreshStandings();
    if (p.finished && state.cars.every((c) => c.finished || c.totalProgress > 2.9)) {
      finishRace();
    } else if (p.finished && state.raceTime > (p.finishTime ?? 0) + 25) {
      finishRace(); // don't wait forever for stragglers
    }
  }

  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) hideBanner();
  }

  render(ctx, state, dt);
  updateHUD(state);
  requestAnimationFrame(frame);
}

function handleEvents(car, events) {
  for (const e of events) {
    if (e.gate !== undefined) {
      if (car.id === 'you') {
        audio.chimeGate();
        flashBanner(`LANTERN ${e.gate + 1} LIT`, '+1 boost charge — press SPACE to spend it', 1.6);
      }
    }
    if (e.lap !== undefined) {
      if (car.id === 'you') {
        if (e.lap === LAP_COUNT) flashBanner('FINAL LAP', `Best ${fmtTime(car.bestLap)} — bring it home`, 2.4);
        else if (e.lap <= LAP_COUNT) flashBanner(`LAP ${e.lap}`, `Last ${fmtTime(car.lapTimes[car.lapTimes.length - 1])}`, 2);
      }
    }
    if (e.finish) {
      if (car.id === 'you') flashBanner('FINISH!', 'Wait for the field — results coming up', 2.5);
    }
  }
}

// ---- input wiring ----
function wireInput() {
  initInput();
  onAnyKey((code) => {
    if (code === 'Enter') {
      if (state.phase === 'title') startRace();
      else if (state.phase === 'finish') startRace();
    }
    if (code === 'KeyP' && state.phase === 'race') {
      state.paused = !state.paused;
      showPause(state.paused);
      audio.setEngine(0, !state.paused);
    }
    if (code === 'KeyM') audio.toggleMute();
    if (code === 'KeyR' && (state.phase === 'race' || state.phase === 'finish')) startRace();
    if (code === 'Enter' || code === 'Space') audio.ensureAudio();
  });
  document.getElementById('btn-start').addEventListener('click', () => {
    audio.ensureAudio();
    startRace();
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    audio.ensureAudio();
    startRace();
  });
  document.getElementById('btn-mute').addEventListener('click', () => {
    audio.ensureAudio();
    audio.toggleMute();
  });
}

// ---- boot ----
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
buildGrid();
wireInput();
if (shot) stageShot(shot);
else showTitle();
updateHUD(state);
requestAnimationFrame(frame);

// Hooks the play-test script reads (not part of the game UI).
window.__emberlineReady = true;
window.__emberlineState = () => ({
  phase: state.phase,
  lap: state.player.lap,
  speedKmh: kmh(state.player),
  place: state.player.place,
  raceTime: +state.raceTime.toFixed(2),
  boost: +state.player.boost.toFixed(2),
  cars: state.cars.length,
  paused: state.paused,
  field: state.cars.map((c) => `${c.id}:lap${c.lap}:tp${c.totalProgress.toFixed(2)}${c.finished ? ':FIN' : ''}`).join(' '),
});
