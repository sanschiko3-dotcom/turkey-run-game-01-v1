import { C } from './config.js';

// Reset only the public fields needed to compose reproducible screenshots.
function resetScene(world) {
  world.mode = 'title';
  world.distance = 0;
  world.score = 0;
  world.points = 0;
  world.level = 1;
  world.speed = C.baseSpeed;
  world.t = 2;
  world.gap = 110;
  world.player = {
    x: C.playerX,
    y: C.ground,
    vy: 0,
    jumps: 0,
    slide: false,
  };
  world.items = [];
  world.particles = [];
}

// Every item uses the same position and age fields as the simulation.
function item(kind, x, y, age = 1) {
  return {
    kind,
    x,
    y,
    age,
  };
}

function startScene(world) {
  world.mode = 'title';
  world.t = 1.8;
  world.gap = 100;
  world.player.x = 430;
}

function playScene(world) {
  world.mode = 'play';
  world.distance = 438;
  world.points = 80;
  world.score = 518;
  world.level = 2;
  world.speed = 510;
  world.t = 8.25;
  world.gap = 65;
  world.player.y = 400;
  world.player.vy = -160;
  world.player.jumps = 1;
  world.items = [
    item('oven', 340, C.ground, 1.2),
    item('corn', 555, 460),
    item('corn', 645, 435),
    item('corn', 735, 460),
    item('knife', 930, C.ground, 0.48),
    item('hay', 1165, C.ground),
  ];
  world.particles = [
    {
      x: 290,
      y: 550,
      color: '#d9ac78',
      life: 0.7,
    },
    {
      x: 270,
      y: 556,
      color: '#d9ac78',
      life: 0.4,
    },
  ];
}

function chaseScene(world) {
  world.mode = 'play';
  world.distance = 782;
  world.points = 170;
  world.score = 952;
  world.level = 4;
  world.speed = 650;
  world.t = 12.4;
  world.gap = 25;
  world.player.slide = true;
  world.items = [
    item('fence', 445, C.ground),
    item('feather', 660, 360),
    item('pie', 875, 510),
    item('hay', 1110, C.ground),
  ];
  world.particles = [
    {
      x: 285,
      y: 552,
      color: '#e7c28f',
      life: 0.8,
    },
  ];
}

function endScene(world) {
  world.mode = 'escaped';
  world.distance = 1000;
  world.points = 250;
  world.score = 1250;
  world.level = 5;
  world.speed = 720;
  world.gap = 150;
  world.t = 18;
}

// Unknown names intentionally fall back to the welcoming title scene.
export function stage(world, name) {
  resetScene(world);
  if (name === 'play') {
    playScene(world);
  } else if (name === 'chase') {
    chaseScene(world);
  } else if (name === 'end') {
    endScene(world);
  } else {
    startScene(world);
  }
  return world;
}
