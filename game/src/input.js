// Turkey Run — Escape Thanksgiving: keyboard, mouse and touch input.
// One job: turn presses and clicks into the four actions the turkey understands.
export const ACTION = { jump: 'jump', slide: 'slide', dash: 'dash', restart: 'restart', pause: 'pause', mute: 'mute', start: 'start' };

const KEY_BINDINGS = new Map([
  ['Space', ACTION.jump],
  ['ArrowUp', ACTION.jump],
  ['KeyW', ACTION.jump],
  ['ArrowDown', ACTION.slide],
  ['KeyS', ACTION.slide],
  ['ShiftLeft', ACTION.dash],
  ['ShiftRight', ACTION.dash],
  ['KeyX', ACTION.dash],
  ['KeyR', ACTION.restart],
  ['KeyP', ACTION.pause],
  ['KeyM', ACTION.mute],
  ['Enter', ACTION.start],
]);

/**
 * Attach listeners to `target` (the canvas) and the window. `onAction` gets every
 * action the moment it happens; `held` reports which movement keys are down now.
 * Returns a cleanup function.
 */
export function attachInput(target, onAction) {
  const held = { jump: false, slide: false, dash: false };
  const pressCounts = new Map();

  function press(action) {
    pressCounts.set(action, (pressCounts.get(action) ?? 0) + 1);
    onAction(action);
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const action = KEY_BINDINGS.get(event.code);
    if (action === undefined) return;
    if (action === ACTION.jump || action === ACTION.slide || action === ACTION.dash) held[action] = true;
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    press(action);
  }

  function onKeyUp(event) {
    const action = KEY_BINDINGS.get(event.code);
    if (action === undefined) return;
    if (action === ACTION.jump || action === ACTION.slide || action === ACTION.dash) held[action] = false;
  }

  function onPointerDown(event) {
    const rect = target.getBoundingClientRect();
    const y = event.clientY - rect.top;
    // Clicking the lower half slides; the upper half jumps. Any click starts the game.
    if (y > rect.height * 0.55) press(ACTION.slide);
    else press(ACTION.jump);
    press(ACTION.start);
  }

  function onBlur() {
    held.jump = false;
    held.slide = false;
    held.dash = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  target.addEventListener('pointerdown', onPointerDown);
  target.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    held,
    pressed(action) {
      return pressCounts.get(action) ?? 0;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      target.removeEventListener('pointerdown', onPointerDown);
    },
  };
}
