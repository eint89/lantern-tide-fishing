// Keyboard and mouse, one vocabulary: press (cast/strike/reel), lean, move,
// and the panel keys. The main loop asks questions; this module owns listeners.

export function createInput(canvas) {
  const input = {
    pressHeld: false,
    pressQueued: false,     // a fresh press this frame (strike, confirm)
    lean: 0,                // -1 left, +1 right, from A/D or arrows
    mouseX: 640,
    mouseY: 360,
    clicked: null,          // {x, y} of a fresh click, consumed by panels
    keys: new Set(),
    keyQueued: [],
  };
  const press = (down) => {
    if (down && !input.pressHeld) input.pressQueued = true;
    input.pressHeld = down;
  };
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    input.keys.add(key);
    input.keyQueued.push(key);
    if (key === ' ' || key === 'enter') { press(true); event.preventDefault(); }
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    input.keys.delete(key);
    if (key === ' ' || key === 'enter') press(false);
  });
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 1280,
      y: (event.clientY - rect.top) / rect.height * 720,
    };
  };
  canvas.addEventListener('pointermove', (event) => {
    const p = toView(event);
    input.mouseX = p.x;
    input.mouseY = p.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toView(event);
    input.clicked = p;
    press(true);
  });
  window.addEventListener('pointerup', () => press(false));
  input.pollLean = () => {
    const left = input.keys.has('a') || input.keys.has('arrowleft');
    const right = input.keys.has('d') || input.keys.has('arrowright');
    input.lean = (right ? 1 : 0) - (left ? 1 : 0);
    return input.lean;
  };
  input.takePress = () => {
    const queued = input.pressQueued;
    input.pressQueued = false;
    return queued;
  };
  input.takeKeys = () => {
    const keys = input.keyQueued;
    input.keyQueued = [];
    return keys;
  };
  input.takeClick = () => {
    const click = input.clicked;
    input.clicked = null;
    return click;
  };
  return input;
}
