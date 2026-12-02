// render.js — everything the player sees, drawn on one canvas. One job:
// paint the world. No game logic lives here; main.js hands it the state.
'use strict';

import {
  WORLD_W, WORLD_H, TRACK_HALF, GATE_FRACTIONS,
  allSamples, pointAt,
} from './track.js';

// Particles live here: tyre smoke, dust, boost flame, rain. Main.js feeds
// them through addSmoke/addDust; render updates and draws them.
const particles = [];
const marks = []; // fading tyre marks

export function addSmoke(x, y, dark) {
  if (particles.length > 420) return;
  particles.push({ kind: 'smoke', x, y, vx: (Math.random() - 0.5) * 20, vy: -18 - Math.random() * 20, life: 0.7, max: 0.7, dark });
}
export function addDust(x, y) {
  if (particles.length > 420) return;
  particles.push({ kind: 'dust', x, y, vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40, life: 0.5, max: 0.5 });
}
export function addFlame(x, y, angle) {
  if (particles.length > 420) return;
  particles.push({ kind: 'flame', x, y, vx: -Math.cos(angle) * 120, vy: -Math.sin(angle) * 120, life: 0.28, max: 0.28 });
}
export function addMark(x, y, angle) {
  marks.push({ x, y, angle, life: 5 });
  if (marks.length > 260) marks.shift();
}

function drawTrackPath(ctx, width, stroke) {
  const s = allSamples();
  ctx.beginPath();
  ctx.moveTo(s[0].x, s[0].y);
  for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x, s[i].y);
  ctx.closePath();
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function drawBackground(ctx, time) {
  // Dusk sky over the sea, land in the middle: a coastal cliff circuit.
  const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  sky.addColorStop(0, '#2b1e4e');
  sky.addColorStop(0.45, '#7a3b5e');
  sky.addColorStop(0.75, '#e07a4e');
  sky.addColorStop(1, '#f7b267');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  // Sea at the bottom-right corner, cliffs along the top.
  ctx.fillStyle = '#274b6d';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(1280, 720);
  ctx.lineTo(1280, 560);
  ctx.quadraticCurveTo(900, 640, 640, 700);
  ctx.quadraticCurveTo(300, 720, 0, 720);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 5; i++) {
    const y = 640 + i * 16;
    ctx.fillRect(700 + (i % 2) * 120, y, 180 - i * 12, 3);
  }
  // Land mass: warm sand + grass inside the loop.
  ctx.fillStyle = '#3f6b4f';
  ctx.beginPath();
  ctx.ellipse(640, 360, 560, 300, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#567b52';
  ctx.beginPath();
  ctx.ellipse(640, 360, 470, 235, 0, 0, Math.PI * 2);
  ctx.fill();
  // Lantern town blocks inside the loop.
  ctx.fillStyle = '#4a3550';
  const town = [[420, 300, 46, 30], [520, 330, 40, 26], [620, 290, 52, 30], [720, 340, 44, 28], [800, 280, 40, 26], [470, 400, 44, 26], [680, 420, 50, 28]];
  for (const [x, y, w, h] of town) {
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#f7c873';
    for (let wx = x + 6; wx < x + w - 6; wx += 12) ctx.fillRect(wx, y + 8, 5, 6);
    ctx.fillStyle = '#4a3550';
  }
  // Harbour lighthouse, bottom-left.
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(96, 596, 18, 52);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(96, 596, 18, 10);
  const beam = (Math.sin(time * 0.7) + 1) / 2;
  ctx.fillStyle = `rgba(255, 244, 180, ${0.25 + beam * 0.35})`;
  ctx.beginPath();
  ctx.moveTo(105, 600);
  ctx.lineTo(230, 560 + beam * 20);
  ctx.lineTo(230, 620 - beam * 20);
  ctx.closePath();
  ctx.fill();
  // Palm-ish trees dotted outside the track.
  ctx.fillStyle = '#2c4a34';
  const trees = [[80, 180], [1180, 180], [1220, 620], [60, 660], [980, 120], [300, 90], [1150, 500]];
  for (const [x, y] of trees) {
    ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 10, y + 6, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Title the circuit on the land, small and out of the road.
  ctx.fillStyle = 'rgba(255, 235, 190, 0.85)';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBER COAST', 640, 470);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 235, 190, 0.6)';
  ctx.fillText('— Festival of Lights Grand Prix —', 640, 494);
}

function drawTrack(ctx, time, gatesLit, squallProgress) {
  // Kerbs: red/white dashes where the road bends.
  const s = allSamples();
  ctx.save();
  ctx.lineWidth = TRACK_HALF * 2 + 14;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#5d3a2a';
  ctx.beginPath();
  ctx.moveTo(s[0].x, s[0].y);
  for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x, s[i].y);
  ctx.closePath();
  ctx.stroke();
  // Asphalt.
  drawTrackPath(ctx, TRACK_HALF * 2, '#3a3a44');
  drawTrackPath(ctx, TRACK_HALF * 2 - 10, '#43434e');
  // Centre dashes.
  ctx.setLineDash([26, 30]);
  drawTrackPath(ctx, 3, 'rgba(247, 200, 115, 0.55)');
  ctx.setLineDash([]);
  // Kerb dashes on the bends.
  ctx.setLineDash([18, 18]);
  ctx.lineDashOffset = -time * 4;
  drawTrackPath(ctx, TRACK_HALF * 2 + 8, 'rgba(200, 60, 50, 0.5)');
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
  // Tyre marks.
  for (const m of marks) {
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.angle);
    ctx.fillStyle = `rgba(15, 15, 20, ${Math.min(0.5, m.life / 8)})`;
    ctx.fillRect(-7, -4, 14, 3);
    ctx.fillRect(-7, 3, 14, 3);
    ctx.restore();
  }
  // Finish line: checkers across the straight at progress 0.
  const f = pointAt(0);
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.angle + Math.PI / 2);
  const cell = 11.5;
  for (let r = -4; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f2f2f2' : '#141414';
      ctx.fillRect(c * cell - 4 * cell, r * cell, cell, cell);
    }
  }
  ctx.restore();
  // Lantern gates: glowing hoops across the road.
  for (let g = 0; g < GATE_FRACTIONS.length; g++) {
    const p = pointAt(GATE_FRACTIONS[g]);
    const lit = gatesLit.has(g);
    const pulse = lit ? 0.9 : 0.55 + Math.sin(time * 3 + g) * 0.2;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle + Math.PI / 2);
    ctx.strokeStyle = lit ? `rgba(255, 190, 80, ${pulse})` : `rgba(255, 160, 90, ${pulse * 0.7})`;
    ctx.lineWidth = lit ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(-TRACK_HALF + 4, 0);
    ctx.lineTo(TRACK_HALF - 4, 0);
    ctx.stroke();
    // Lantern posts at both ends.
    for (const side of [-1, 1]) {
      ctx.fillStyle = '#2a2a30';
      ctx.fillRect(side * (TRACK_HALF - 2) - 4, -8, 8, 16);
      ctx.fillStyle = lit ? '#ffd27a' : '#c96a3a';
      ctx.beginPath();
      ctx.arc(side * (TRACK_HALF - 2), -10, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // Rain squall band: a dark, streaky patch drifting around the circuit.
  if (squallProgress >= 0) {
    const c = pointAt(squallProgress);
    const grad = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, 190);
    grad.addColorStop(0, 'rgba(30, 40, 70, 0.42)');
    grad.addColorStop(1, 'rgba(30, 40, 70, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 200, 235, 0.5)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i++) {
      const rx = c.x + ((i * 67) % 260) - 130;
      const ry = c.y + ((i * 41) % 220) - 110;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 16);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(220, 230, 255, 0.8)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('RAIN SQUALL — grip down', c.x, c.y - 120);
  }
}

// Four silhouettes, told apart at a glance: coupe, hatchback, GT, pickup.
function drawCar(ctx, car) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(1, 3, 17, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const L = car.shape === 'gt' ? 36 : car.shape === 'pickup' ? 34 : 30;
  const W = car.shape === 'pickup' ? 15 : 13;
  // Body.
  ctx.fillStyle = car.color;
  ctx.beginPath();
  if (car.shape === 'hatch') {
    ctx.moveTo(-L / 2, -W / 2);
    ctx.lineTo(L / 2 - 6, -W / 2);
    ctx.quadraticCurveTo(L / 2, 0, L / 2 - 6, W / 2);
    ctx.lineTo(-L / 2, W / 2);
    ctx.quadraticCurveTo(-L / 2 - 4, 0, -L / 2, -W / 2);
  } else if (car.shape === 'pickup') {
    ctx.rect(-L / 2, -W / 2, L, W);
  } else {
    ctx.moveTo(-L / 2, -W / 2 + 3);
    ctx.lineTo(L / 2 - 8, -W / 2);
    ctx.quadraticCurveTo(L / 2, 0, L / 2 - 8, W / 2);
    ctx.lineTo(-L / 2, W / 2 - 3);
    ctx.quadraticCurveTo(-L / 2 - 3, 0, -L / 2, -W / 2 + 3);
  }
  ctx.fill();
  if (car.shape === 'pickup') {
    ctx.fillStyle = car.accent;
    ctx.fillRect(-L / 2 + 2, -W / 2 + 2, 12, W - 4);
  }
  // Roof + windshield.
  ctx.fillStyle = 'rgba(20, 24, 40, 0.85)';
  if (car.shape === 'gt') {
    ctx.beginPath(); ctx.ellipse(2, 0, 9, W / 2 - 2, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillRect(-2, -W / 2 + 2, 10, W - 4);
  }
  ctx.fillStyle = car.accent;
  ctx.fillRect(L / 2 - 6, -W / 2 + 1, 3, W - 2); // nose stripe
  if (car.shape === 'coupe' || car.shape === 'gt') {
    ctx.fillRect(-L / 2 - 1, -W / 2, 3, W); // spoiler
  }
  // Headlights.
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(L / 2 - 2, -W / 2 + 2, 2, 3);
  ctx.fillRect(L / 2 - 2, W / 2 - 5, 2, 3);
  // Boost flame.
  if (car.boosting) {
    ctx.fillStyle = '#ff9a2a';
    ctx.beginPath();
    ctx.moveTo(-L / 2, -4);
    ctx.lineTo(-L / 2 - 14 - Math.random() * 8, 0);
    ctx.lineTo(-L / 2, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Player marker: a small amber triangle above the player's car.
  if (car.id === 'you') {
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.moveTo(car.x, car.y - 24);
    ctx.lineTo(car.x - 6, car.y - 33);
    ctx.lineTo(car.x + 6, car.y - 33);
    ctx.closePath();
    ctx.fill();
  }
}

function drawParticles(ctx, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const a = p.life / p.max;
    if (p.kind === 'smoke') {
      ctx.fillStyle = p.dark ? `rgba(30,30,34,${0.45 * a})` : `rgba(220,220,225,${0.5 * a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5 + (1 - a) * 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'dust') {
      ctx.fillStyle = `rgba(190, 160, 110, ${0.5 * a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 + (1 - a) * 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255, ${140 + Math.floor(80 * a)}, 40, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 * a + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = marks.length - 1; i >= 0; i--) {
    marks[i].life -= dt;
    if (marks[i].life <= 0) marks.splice(i, 1);
  }
}

// Countdown lights above the start line, and the big centre banner.
export function drawCountdown(ctx, step) {
  const f = pointAt(0);
  ctx.save();
  ctx.translate(f.x, f.y - 70);
  for (let i = 0; i < 3; i++) {
    const on = step === 'go' || (step !== 'wait' && Number(step) >= 3 - i);
    ctx.fillStyle = on ? '#ff3b30' : '#3a3a44';
    ctx.beginPath();
    ctx.arc((i - 1) * 34, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = step === 'go' ? '#7dff8a' : '#ffffff';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText(step === 'go' ? 'GO!' : String(step), WORLD_W / 2, 170);
  ctx.shadowBlur = 0;
}

export function render(ctx, state, dt) {
  drawBackground(ctx, state.time);
  drawTrack(ctx, state.time, state.player.gatesLit, state.squallProgress);
  // Cars: back markers first so the leader paints on top.
  const ordered = [...state.cars].sort((a, b) => a.totalProgress - b.totalProgress);
  for (const car of ordered) drawCar(ctx, car);
  drawParticles(ctx, dt);
  if (state.phase === 'countdown') drawCountdown(ctx, state.countStep);
}
