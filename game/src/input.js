// input.js — keyboard (and clickable buttons) in, one tidy state out.
// One job: remember which keys are down right now.
'use strict';

const KEYS = new Set();
let anyKeyHandler = null;

export function initInput() {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      KEYS.add(e.code);
      if (anyKeyHandler) anyKeyHandler(e.code);
    }
  });
  window.addEventListener('keyup', (e) => KEYS.delete(e.code));
  window.addEventListener('blur', () => KEYS.clear());
}

export function onAnyKey(fn) { anyKeyHandler = fn; }
export function isDown(code) { return KEYS.has(code); }

// Player drive input from the current keys.
export function playerDrive() {
  const throttle = (isDown('ArrowUp') || isDown('KeyW') ? 1 : 0)
    + (isDown('ArrowDown') || isDown('KeyS') ? -1 : 0);
  const steer = (isDown('ArrowLeft') || isDown('KeyA') ? -1 : 0)
    + (isDown('ArrowRight') || isDown('KeyD') ? 1 : 0);
  return { throttle, steer, boost: isDown('Space') };
}
