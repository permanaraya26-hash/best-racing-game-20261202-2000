// hud.js — the DOM overlay: lap counter, speed readout, positions, messages.
// One job: keep the HTML HUD true to the race state. It never touches canvas.
'use strict';

import { kmh } from './physics.js';

const $ = (id) => document.getElementById(id);

export function fmtTime(sec) {
  if (sec === null || sec === undefined || !isFinite(sec)) return '--:--.---';
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(3).padStart(6, '0')}`;
}

function ordinal(n) {
  return n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;
}

export function updateHUD(state) {
  const p = state.player;
  $('hud-lap').textContent = `LAP ${Math.min(p.lap, 3)}/3`;
  $('hud-speed').textContent = `${kmh(p)}`;
  $('hud-speed-unit').textContent = 'km/h';
  $('hud-place').textContent = `${ordinal(p.place)} / 4`;
  $('hud-time').textContent = fmtTime(state.raceTime);
  $('hud-best').textContent = `BEST ${fmtTime(p.bestLap)}`;
  // Boost pips.
  const pips = $('hud-boost').children;
  const full = Math.floor(p.boost);
  for (let i = 0; i < pips.length; i++) {
    pips[i].classList.toggle('lit', i < full);
    pips[i].classList.toggle('part', i === full && p.boost - full > 0.05);
  }
  $('hud-boost-label').textContent = p.boost >= 1 ? 'BOOST READY — SPACE' : 'BOOST — pass lantern gates';
  // Positions board.
  const board = $('hud-board');
  board.innerHTML = '';
  for (const car of state.standings) {
    const row = document.createElement('div');
    row.className = 'board-row' + (car.id === 'you' ? ' you' : '');
    row.innerHTML = `<span class="dot" style="background:${car.color}"></span>${ordinal(car.place)} ${car.name}`;
    board.appendChild(row);
  }
  // Off-track / squall warnings.
  $('hud-warn').textContent = p.offTrack
    ? 'OFF TRACK — back on the asphalt!'
    : p.inSquall ? 'RAIN SQUALL — grip down, brake early' : '';
}

export function showBanner(text, sub = '') {
  $('banner').style.display = 'block';
  $('banner-title').textContent = text;
  $('banner-sub').textContent = sub;
}
export function hideBanner() { $('banner').style.display = 'none'; }

export function showTitle() {
  $('title-screen').style.display = 'flex';
  $('results-screen').style.display = 'none';
  $('pause-screen').style.display = 'none';
}
export function showResults(state) {
  const p = state.player;
  $('title-screen').style.display = 'none';
  $('results-screen').style.display = 'flex';
  $('results-place').textContent = `${ordinal(p.place)} PLACE`;
  $('results-time').textContent = `Total ${fmtTime(p.finishTime ?? state.raceTime)}   ·   Best lap ${fmtTime(p.bestLap)}`;
  const list = $('results-list');
  list.innerHTML = '';
  for (const car of state.standings) {
    const row = document.createElement('div');
    row.className = 'board-row' + (car.id === 'you' ? ' you' : '');
    row.innerHTML = `<span class="dot" style="background:${car.color}"></span>${ordinal(car.place)} ${car.name} — ${fmtTime(car.finishTime ?? car.lapTimes[car.lapTimes.length - 1])}`;
    list.appendChild(row);
  }
}
export function showPause(show) {
  $('pause-screen').style.display = show ? 'flex' : 'none';
}
