// Keyboard + mouse + touch input, edge-triggered so a jump fires the exact
// frame the key goes down. The game polls held keys each frame and consumes
// pressed keys once, so controls answer instantly and never double-fire.
import { KEYS } from './config.js';

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerDown = false;
  let pointerY = 0;

  function codeIs(list, code) {
    return list.includes(code);
  }

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onPointerDown(event) {
    pointerDown = true;
    pointerY = event.clientY;
    pressed.add('Pointer');
  }

  function onPointerUp() {
    pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  function jumpPressed() {
    return KEYS.jump.some((code) => pressed.has(code)) || pressed.has('Pointer');
  }

  function dashPressed() {
    return KEYS.dash.some((code) => pressed.has(code));
  }

  function hiding() {
    return KEYS.hide.some((code) => held.has(code));
  }

  function startPressed() {
    return KEYS.start.some((code) => pressed.has(code)) || pressed.has('Pointer');
  }

  function restartPressed() {
    return KEYS.restart.some((code) => pressed.has(code)) || pressed.has('Pointer');
  }

  function pausePressed() {
    return KEYS.pause.some((code) => pressed.has(code));
  }

  function mutePressed() {
    return KEYS.mute.some((code) => pressed.has(code));
  }

  function endFrame() {
    pressed.clear();
    pointerDown = false;
  }

  function pointerIsDown() {
    return pointerDown;
  }

  return {
    jumpPressed,
    dashPressed,
    hiding,
    startPressed,
    restartPressed,
    pausePressed,
    mutePressed,
    endFrame,
    pointerIsDown,
    heldKeys: held,
  };
}
