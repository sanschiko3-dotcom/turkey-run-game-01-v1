import { synth } from './audio.js';
import { input } from './input.js';
import { render } from './render.js';
import { stage } from './shots.js';
import { createWorld, step } from './world.js';

const STEP_SECONDS = 1 / 60;
const MAX_FRAME_SECONDS = 0.1;
const BEST_KEY = 'gobble-run.best';
const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');
const status = document.querySelector('#status');
const params = new URLSearchParams(window.location.search);
const seed = parseSeed(params.get('seed'));
const audio = synth();
let world = createWorld(seed);
let jumpQueued = false;

world.best = readBest();
const held = input(canvas, handleAction);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

if (params.has('shot')) {
  startShot(params.get('shot'));
} else {
  startGameLoop();
}

function parseSeed(value) {
  if (value === null || value.trim() === '') {
    return 7;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 7;
}

function readBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) || 0);
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage may be disabled by browser privacy settings.
  }
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
}

function handleAction(action) {
  if (action === 'mute') {
    audio.toggle();
    return;
  }
  if (action === 'pause') {
    togglePause();
    return;
  }
  if (action === 'restart') {
    restartGame();
    return;
  }
  if ((action === 'jump' || action === 'confirm')
    && world.mode !== 'play' && world.mode !== 'paused') {
    restartGame();
    return;
  }
  if (action === 'jump') {
    jumpQueued = true;
  }
}

function togglePause() {
  if (world.mode === 'play') {
    world.mode = 'paused';
  } else if (world.mode === 'paused') {
    world.mode = 'play';
  }
}

function restartGame() {
  const best = world.best;
  world = createWorld(seed);
  world.best = best;
  world.mode = 'play';
  audio.play('tick');
}

function startShot(name) {
  stage(world, name);
  render(context, world);
  requestAnimationFrame(() => {
    render(context, world);
    window.__shotReady = true;
  });
}

function startGameLoop() {
  let previousTime = performance.now();
  let accumulator = 0;

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME_SECONDS, (now - previousTime) / 1000);
    previousTime = now;
    accumulator += elapsed;

    while (accumulator >= STEP_SECONDS) {
      updateWorld();
      accumulator -= STEP_SECONDS;
    }

    render(context, world);
    updateStatus();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

function updateWorld() {
  step(world, { jump: jumpQueued, slide: held.slide }, STEP_SECONDS);
  jumpQueued = false;
  world.events.forEach((event) => audio.play(event));
  if (world.score > world.best) {
    world.best = world.score;
    saveBest(world.best);
  }
}

function updateStatus() {
  if (!status) {
    return;
  }
  status.textContent = `${world.mode}, ${Math.floor(world.distance)} metres, `
    + `${world.lives} hearts`;
}
