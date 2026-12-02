// EMBERBLOOM input: keyboard + mouse edge and hold tracking, one place so every
// control answers in the same frame.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set(); // edge-triggered, cleared once a frame reads them
  const mouse = { x: 640, y: 360, left: false, leftPressed: false };
  let muted = false;

  const keyDown = (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (!held.has(k)) pressed.add(k);
    held.add(k);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  };
  const keyUp = (e) => held.delete(e.key.toLowerCase());

  const mouseMove = (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  };
  const mouseDown = (e) => {
    mouseMove(e);
    if (e.button === 0 && !mouse.left) mouse.leftPressed = true;
    if (e.button === 0) mouse.left = true;
    if (e.button === 2) pressed.add('rmb');
    e.preventDefault();
  };
  const mouseUp = (e) => { if (e.button === 0) mouse.left = false; };
  const context = (e) => e.preventDefault();

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('mousemove', mouseMove);
  canvas.addEventListener('mousedown', mouseDown);
  window.addEventListener('mouseup', mouseUp);
  canvas.addEventListener('contextmenu', context);

  return {
    mouse,
    held,
    // one read per frame: down() is hold, tapped() is edge
    down(...keys) { return keys.some((k) => held.has(k)); },
    tapped(...keys) { return keys.some((k) => pressed.has(k)); },
    endFrame() { pressed.clear(); mouse.leftPressed = false; },
  };
}
