import { C } from './config.js';
import { rng } from './random.js';

const FIXED_STEP = 1 / 60;
const PICKUPS = new Set(['corn', 'feather', 'pie']);
const OBSTACLES = ['hay', 'fence', 'oven', 'knife'];

function isPlaying(world) {
  return world.mode === 'play';
}

function isGrounded(player) {
  return player.y >= C.ground;
}

function isPickup(item) {
  return PICKUPS.has(item.kind);
}

function isObstacle(item) {
  return OBSTACLES.includes(item.kind);
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function emit(world, eventName) {
  world.events.push(eventName);
}

// Create all mutable simulation state without touching browser APIs.
export function createWorld(seed = 7) {
  return {
    random: rng(seed),
    mode: 'title',
    t: 0,
    distance: 0,
    points: 0,
    score: 0,
    lives: C.maxLives,
    level: 1,
    speed: C.baseSpeed,
    gap: C.initialGap,
    inv: 0,
    spawn: 1,
    items: [],
    particles: [],
    events: [],
    player: {
      x: C.playerX,
      y: C.ground,
      vy: 0,
      jumps: 0,
      slide: false,
    },
    best: 0,
  };
}

// Advance one fixed simulation slice; callers should pass 1/60 seconds.
export function step(world, actions = {}, dt = FIXED_STEP) {
  world.events = [];
  if (!isPlaying(world)) {
    return;
  }

  const slice = Math.min(dt, FIXED_STEP);
  advanceClock(world, slice);
  advancePlayer(world, actions, slice);
  advanceSpawning(world, slice);
  advanceItems(world, slice);
  advanceParticles(world, slice);
  advanceProgress(world, slice);
}

function advanceClock(world, dt) {
  world.t += dt;
  world.inv = Math.max(0, world.inv - dt);
  world.gap = Math.min(C.maxGap, world.gap + C.gapGrowth * dt);
  world.level = 1 + Math.floor(world.distance / C.levelDistance);
  world.speed = Math.min(
    C.maxSpeed,
    C.baseSpeed + world.distance * C.speedPerMetre + world.level * C.speedPerLevel,
  );
}

function advancePlayer(world, actions, dt) {
  const player = world.player;
  const grounded = isGrounded(player);
  player.slide = Boolean(actions.slide && grounded);

  if (actions.jump && player.jumps < 2) {
    player.vy = player.jumps === 0 ? C.jump : C.doubleJump;
    player.jumps += 1;
    world.events.push(player.jumps === 1 ? 'jump' : 'flap');
  }

  player.vy += C.gravity * dt;
  player.y += player.vy * dt;
  if (player.y >= C.ground) {
    if (player.vy > 200) {
      burst(world, player.x, C.ground, C.palette.dust, 12);
    }
    player.y = C.ground;
    player.vy = 0;
    player.jumps = 0;
  }

  if (world.t % C.player.runDustInterval < dt) {
    burst(world, player.x - 30, C.ground, '#cba57c', 1);
  }
}

function advanceSpawning(world, dt) {
  world.spawn -= dt;
  if (world.spawn > 0) {
    return;
  }

  const roll = world.random();
  const kind = chooseKind(roll);
  world.items.push({
    kind,
    x: C.width + 120,
    y: pickupHeight(kind),
    age: 0,
    warned: false,
    used: false,
  });

  const variation = C.spawnMin + world.random() * C.spawnJitter;
  world.spawn = variation * C.baseSpeed / world.speed + C.spawnOffset;
}

function chooseKind(roll) {
  if (roll < 0.22) return OBSTACLES[0];
  if (roll < 0.42) return OBSTACLES[1];
  if (roll < 0.60) return OBSTACLES[2];
  if (roll < 0.72) return OBSTACLES[3];
  if (roll < 0.94) return 'corn';
  if (roll < 0.99) return 'feather';
  return 'pie';
}

function pickupHeight(kind) {
  if (kind === 'feather') return 360;
  if (kind === 'corn') return 460;
  return C.ground;
}

function advanceItems(world, dt) {
  for (const item of world.items) {
    item.x -= world.speed * dt;
    item.age += dt;
    updateKnifeWarning(world, item);
    if (!item.used && overlapsPlayer(world.player, item)) {
      resolveContact(world, item);
    }
  }

  world.items = world.items.filter((item) => item.x > -100 && !item.used);
}

function updateKnifeWarning(world, item) {
  if (item.kind !== 'knife' || item.warned || item.age < C.obstacle.knifeWarningAt) {
    return;
  }
  item.warned = true;
  world.events.push('tick');
}

function overlapsPlayer(player, item) {
  if (isPickup(item)) {
    return Math.abs(item.x - player.x) < C.pickupWidth
      && Math.abs(item.y - (player.y - 50)) < 70;
  }

  const top = obstacleTop(item);
  const playerBottom = player.y - (player.slide ? 42 : 90);
  return Math.abs(item.x - player.x) < C.obstacleWidth
    && player.y > top
    && playerBottom < C.ground + 20;
}

function obstacleTop(item) {
  if (item.kind === 'fence') return C.obstacle.fenceTop;
  if (item.kind === 'knife') {
    return item.age < C.obstacle.knifeDropAt
      ? C.obstacle.knifeSafeTop
      : C.obstacle.knifeDangerTop;
  }
  if (item.kind === 'oven') return C.obstacle.ovenTop;
  return C.obstacle.hayTop;
}

function resolveContact(world, item) {
  if (isPickup(item)) {
    collectPickup(world, item);
    return;
  }
  hitObstacle(world);
}

function collectPickup(world, item) {
  item.used = true;
  if (item.kind === 'pie') {
    world.lives = Math.min(C.maxLives, world.lives + 1);
  } else if (item.kind === 'feather') {
    world.points += C.featherPoints;
  } else {
    world.points += C.cornPoints;
  }

  burst(world, item.x, item.y, C.palette.corn, 14);
  world.particles.push({
    x: item.x,
    y: item.y,
    vx: 0,
    vy: -60,
    life: 1,
    text: item.kind === 'pie' ? '+life' : `+${item.kind === 'feather'
      ? C.featherPoints
      : C.cornPoints}`,
  });
  world.events.push(item.kind);
}

function hitObstacle(world) {
  if (world.inv > 0) {
    return;
  }

  world.lives -= 1;
  world.gap = clamp(world.gap - C.gapLoss, 0, C.maxGap);
  world.inv = C.invulnerability;
  burst(world, world.player.x, world.player.y - 50, C.palette.hit, 20);
  world.events.push('hit');
  if (world.lives <= 0 || world.gap <= 0) {
    world.mode = 'caught';
    world.events.push('caught');
  }
}

function advanceParticles(world, dt) {
  for (const particle of world.particles) {
    particle.x += (particle.vx || 0) * dt;
    particle.y += (particle.vy || 0) * dt;
    particle.life -= dt;
  }
  world.particles = world.particles.filter((particle) => particle.life > 0);
}

function advanceProgress(world, dt) {
  const oldHundreds = Math.floor(world.distance / 100);
  world.distance += world.speed * dt / C.distanceScale;
  if (Math.floor(world.distance / 100) > oldHundreds) {
    world.events.push('tick');
  }

  world.level = 1 + Math.floor(world.distance / C.levelDistance);
  world.score = Math.floor(world.distance) + world.points;
  if (world.distance >= C.goal) {
    world.distance = C.goal;
    world.mode = 'escaped';
    world.events.push('escape');
  }
}

// Add lightweight visual effects to the simulation state.
export function burst(world, x, y, color, count) {
  for (let index = 0; index < count; index += 1) {
    world.particles.push({
      x,
      y,
      color,
      vx: (world.random() - 0.5) * 180,
      vy: -world.random() * 150,
      life: 0.4 + world.random() * 0.5,
    });
  }
}

export function pauseWorld(world) {
  if (world.mode === 'play') {
    world.mode = 'paused';
  }
}

export function resumeWorld(world) {
  if (world.mode === 'paused') {
    world.mode = 'play';
  }
}

export function restartWorld(world, seed = 7) {
  const freshWorld = createWorld(seed);
  freshWorld.best = world.best;
  freshWorld.mode = 'play';
  return freshWorld;
}

export function addPoints(world, points) {
  world.points += Math.max(0, Math.floor(points));
  world.score = Math.floor(world.distance) + world.points;
}

export function grantLife(world) {
  world.lives = Math.min(C.maxLives, world.lives + 1);
  return world.lives;
}

export function getProgress(world) {
  return clamp(world.distance / C.goal, 0, 1);
}

export function getFarmerPressure(world) {
  return clamp(1 - world.gap / C.maxGap, 0, 1);
}

export function getObstacleKinds() {
  return [...OBSTACLES];
}

export function getPickupKinds() {
  return [...PICKUPS];
}

export function fixedStepSeconds() {
  return FIXED_STEP;
}
