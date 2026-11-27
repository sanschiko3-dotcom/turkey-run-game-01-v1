const JUMP_KEYS = new Set([' ', 'arrowup', 'w']);
const SLIDE_KEYS = new Set(['arrowdown', 's']);

// Connect keyboard and pointer controls, returning held action state.
export function input(canvas, act) {
  const held = { slide: false };
  const pointer = { x: 0, y: 0 };

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (JUMP_KEYS.has(key) || SLIDE_KEYS.has(key)) {
      event.preventDefault();
    }
    if (event.repeat) {
      return;
    }
    if (JUMP_KEYS.has(key)) {
      act('jump');
    }
    if (SLIDE_KEYS.has(key)) {
      held.slide = true;
    }
    dispatchCommand(key, act);
  }

  function onKeyUp(event) {
    if (SLIDE_KEYS.has(event.key.toLowerCase())) {
      held.slide = false;
    }
  }

  function onPointerDown(event) {
    event.preventDefault();
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    act('jump');
  }

  function onPointerMove(event) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  return held;
}

export function isJumpKey(key) {
  return JUMP_KEYS.has(key.toLowerCase());
}

export function isSlideKey(key) {
  return SLIDE_KEYS.has(key.toLowerCase());
}

export function getPointerPosition(pointer) {
  return { x: pointer.x, y: pointer.y };
}

export function setSlideState(held, isDown) {
  held.slide = Boolean(isDown);
}

export function releaseAll(held) {
  held.slide = false;
}

export function preventGameKeyDefault(event) {
  if (JUMP_KEYS.has(event.key.toLowerCase())
    || SLIDE_KEYS.has(event.key.toLowerCase())) {
    event.preventDefault();
  }
}

export function dispatchCommand(key, act) {
  const normalized = key.toLowerCase();
  const commands = {
    p: 'pause',
    r: 'restart',
    m: 'mute',
    enter: 'confirm',
  };
  if (commands[normalized]) {
    act(commands[normalized]);
  }
}

