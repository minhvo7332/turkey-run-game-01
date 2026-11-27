// Gobble Dash — keyboard + mouse + touch input. The game reads only the
// edges it needs: jumpPressed (a fresh press), slideHeld, dashPressed,
// confirmPressed (start / restart), and anyPointerDown (mouse or touch).
// Keys are tracked by code so layouts do not matter.
export function makeInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // codes pressed since the last poll
  let pointerDown = false;
  let pointerPressed = false;

  function onKeyDown(event) {
    if (event.repeat) return;
    keys.add(event.code);
    pressed.add(event.code);
    // Space / arrows scroll the page; the game owns them.
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
  }
  function onKeyUp(event) {
    keys.delete(event.code);
  }
  function onPointerDown(event) {
    pointerDown = true;
    pointerPressed = true;
    event.preventDefault();
  }
  function onPointerUp() {
    pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  function edge(...codes) {
    return codes.some((c) => pressed.has(c));
  }

  return {
    // Read the current frame's edges, then clear them. Call once per frame.
    poll() {
      const state = {
        jump: edge('Space', 'ArrowUp', 'KeyW') || pointerPressed,
        slide: keys.has('ArrowDown') || keys.has('KeyS'),
        dash: edge('ShiftLeft', 'ShiftRight', 'KeyX', 'KeyD'),
        confirm: edge('Enter', 'KeyR', 'Space') || pointerPressed,
        mute: edge('KeyM'),
        pointerDown,
      };
      pressed.clear();
      pointerPressed = false;
      return state;
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    },
  };
}
