import { C } from './config.js';

// Drawing helpers keep all coordinates in the logical 1280 by 720 field.
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function line(ctx, x, y, endX, endY, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
}

function label(ctx, text, x, y, size = 24, color = '#fff0cf', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

function triangle(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x - width, y + height);
  ctx.closePath();
  ctx.fill();
}

// Layers move at different fractions of the travelled distance.
function scenery(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, C.ground);
  sky.addColorStop(0, '#40385f');
  sky.addColorStop(0.5, '#d47b78');
  sky.addColorStop(1, '#ffd292');
  rect(ctx, 0, 0, C.width, C.height, sky);
  ellipse(ctx, 975, 243, 95, 95, '#ffdb98');
  for (let i = 0; i < 7; i += 1) {
    const x = ((i * 243 + world.t * 8) % 1600) - 160;
    const y = 100 + (i % 3) * 47;
    ellipse(ctx, x, y, 74, 15, '#e9b1a6');
    ellipse(ctx, x + 34, y - 12, 43, 23, '#e9b1a6');
  }
  ellipse(ctx, 270, 465, 600, 125, '#8b7b78');
  ellipse(ctx, 1100, 470, 650, 110, '#70796c');
  const offset = (world.distance * 2) % 1600;
  barn(ctx, 840 - offset, 428);
  windmill(ctx, 1130 - offset, 410, world.t);
  for (let i = 0; i < 12; i += 1) {
    const x = ((i * 149 - world.distance * 3) % 1700 + 1700) % 1700 - 150;
    rect(ctx, x, 414, 12, 98, '#574b4d');
    ellipse(ctx, x + 6, 400, 45, 61, i % 2 ? '#b46b48' : '#766848');
    ellipse(ctx, x - 12, 420, 31, 35, '#ad7950');
  }
  rect(ctx, 0, 500, 1280, 70, '#69714a');
  for (let i = 0; i < 20; i += 1) {
    const x = ((i * 90 - world.distance * 7) % 1400 + 1400) % 1400 - 60;
    rect(ctx, x, 497, 9, 65, '#876648');
    line(ctx, x, 514, x + 90, 514, '#ac8960', 6);
    line(ctx, x, 543, x + 90, 543, '#ac8960', 6);
  }
  rect(ctx, 0, C.ground, 1280, 150, '#a66d4c');
  rect(ctx, 0, C.ground, 1280, 9, '#e0b475');
  for (let i = 0; i < 70; i += 1) {
    const x = ((i * 89 - world.distance * 25) % 1400 + 1400) % 1400;
    const y = 590 + (i * 37) % 125;
    ellipse(ctx, x, y, 4 + i % 5, 2, '#bf8960');
  }
}

function barn(ctx, x, y) {
  rect(ctx, x - 65, y - 65, 130, 100, '#925758');
  triangle(ctx, x, y - 125, 82, 60, '#563f50');
  rect(ctx, x - 24, y - 27, 48, 62, '#654b50');
  line(ctx, x - 24, y - 27, x + 24, y + 35, '#c78d78');
  line(ctx, x + 24, y - 27, x - 24, y + 35, '#c78d78');
}

function windmill(ctx, x, y, time) {
  triangle(ctx, x, y - 95, 26, 125, '#b6a28a');
  ctx.save();
  ctx.translate(x, y - 90);
  ctx.rotate(time * 0.6);
  for (let i = 0; i < 4; i += 1) {
    ctx.rotate(Math.PI / 2);
    line(ctx, 0, 0, 0, -65, '#594b50', 5);
    rect(ctx, 2, -65, 17, 43, '#e4c29a');
  }
  ellipse(ctx, 0, 0, 8, 8, '#71524b');
  ctx.restore();
}

function pumpkin(ctx, x, y, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ellipse(ctx, -12, -13, 18, 22, '#c76632');
  ellipse(ctx, 12, -13, 18, 22, '#e88437');
  ellipse(ctx, 0, -13, 15, 24, '#f09b44');
  line(ctx, 0, -35, 4, -45, '#566040', 6);
  ctx.restore();
}

function foreground(ctx, world) {
  for (let i = 0; i < 22; i += 1) {
    const x = ((i * 81 - world.distance * 28) % 1500 + 1500) % 1500 - 60;
    const y = 702 + (i % 3) * 6;
    line(ctx, x, y, x - 10, y - 21, '#58603c', 4);
    line(ctx, x, y, x + 3, y - 28, '#667044', 4);
    line(ctx, x, y, x + 15, y - 18, '#58603c', 4);
    if (i % 6 === 0) {
      pumpkin(ctx, x + 30, y - 8, 0.8);
    }
  }
}

// Local coordinates put the turkey's feet on its simulation position.
function turkey(ctx, player, time, inv) {
  if (inv > 0 && Math.floor(time * 18) % 2 === 0) {
    return;
  }
  ctx.save();
  ctx.translate(player.x, player.y);
  const airborne = player.jumps > 0;
  const stretch = airborne ? Math.min(0.18, Math.abs(player.vy) / 4000) : 0;
  const bounce = airborne ? 0 : Math.sin(time * 18) * 0.035;
  ctx.scale(1 - stretch + bounce, 1 + stretch - bounce);
  if (player.slide) {
    ctx.translate(0, 10);
    ctx.scale(1.4, 0.5);
  }
  for (let i = 0; i < 7; i += 1) {
    ctx.save();
    ctx.translate(-25, -54);
    ctx.rotate(-1.25 + i * 0.36 + Math.sin(time * 7 + i) * 0.04);
    ellipse(ctx, 0, -28, 15, 46, i % 2 ? '#a95436' : '#d28b42');
    ellipse(ctx, 0, -49, 10, 16, '#edb76b');
    ellipse(ctx, 0, -51, 5, 8, '#68433b');
    ctx.restore();
  }
  const stride = Math.sin(time * 17) * (airborne ? 6 : 18);
  for (let i = 0; i < 2; i += 1) {
    const dx = i === 0 ? stride : -stride;
    line(ctx, -10 + i * 24, -28, dx + i * 16, -5, '#efb453', 5);
    line(ctx, dx + i * 16, -5, dx + i * 16 + 15, -3, '#efb453', 4);
  }
  ellipse(ctx, 0, -53, 43, 34, '#754632');
  ellipse(ctx, 13, -48, 28, 24, '#a5653b');
  ctx.save();
  ctx.translate(-2, -57);
  if (player.jumps === 2) {
    ctx.rotate(Math.sin(time * 30) * 0.8);
  }
  ellipse(ctx, -7, 6, 26, 14, '#c28a4c');
  line(ctx, -24, 9, 8, 14, '#805432', 2);
  ctx.restore();
  line(ctx, 27, -60, 35, -91, '#c97e57', 19);
  ellipse(ctx, 38, -99, 21, 23, '#e5b48b');
  ellipse(ctx, 43, -80, 7, 16, '#d4473b');
  triangle(ctx, 65, -100, -16, 10, '#f3be55');
  ellipse(ctx, 45, -105, 5, 6, '#fff4db');
  ellipse(ctx, 47, -105, 2, 3, '#302536');
  ellipse(ctx, 33, -121, 8, 5, '#db5142');
  ctx.restore();
}

function farmer(ctx, gap, time) {
  const x = 220 - gap;
  ctx.save();
  ctx.translate(x, C.ground);
  const stride = Math.sin(time * 15) * 19;
  line(ctx, -11, -45, -18 + stride, -6, '#34424a', 13);
  line(ctx, 12, -45, 20 - stride, -6, '#34424a', 13);
  ellipse(ctx, -12 + stride, -5, 14, 6, '#392f36');
  ellipse(ctx, 26 - stride, -5, 14, 6, '#392f36');
  rect(ctx, -25, -104, 53, 65, '#b55442');
  rect(ctx, -16, -92, 39, 52, '#e0c29a');
  line(ctx, 19, -95, 49, -70, '#c69270', 12);
  ellipse(ctx, 0, -125, 22, 26, '#dba17a');
  ellipse(ctx, 0, -146, 39, 8, '#b58a4d');
  rect(ctx, -22, -172, 43, 27, '#c49b58');
  rect(ctx, -22, -151, 43, 6, '#704c37');
  ellipse(ctx, 11, -128, 3, 4, '#302536');
  line(ctx, 46, -17, 58, -145, '#795b38', 5);
  line(ctx, 47, -136, 72, -134, '#b5b9b2', 4);
  for (let i = 0; i < 3; i += 1) {
    line(ctx, 47 + i * 12, -135, 50 + i * 12, -162, '#d5d6c9', 4);
  }
  ctx.restore();
}

function hay(ctx) {
  rect(ctx, -42, -80, 84, 80, '#d8a94e');
  for (let i = 0; i < 10; i += 1) {
    line(ctx, -38, -74 + i * 7, 38, -70 + i * 7, '#f2cc74', 2);
  }
  rect(ctx, -27, -80, 7, 80, '#9e743b');
  rect(ctx, 20, -80, 7, 80, '#9e743b');
}

function fence(ctx) {
  for (let i = 0; i < 3; i += 1) {
    rect(ctx, -45 + i * 40, -140, 15, 140, '#ba8053');
    triangle(ctx, -37 + i * 40, -150, 8, 10, '#dfac72');
  }
  rect(ctx, -48, -123, 102, 15, '#dfac72');
  rect(ctx, -48, -67, 102, 15, '#dfac72');
}

function oven(ctx, time) {
  rect(ctx, -46, -90, 92, 90, '#494653');
  rect(ctx, -38, -61, 76, 52, '#241f2c');
  const glow = ctx.createRadialGradient(0, -25, 2, 0, -25, 64);
  glow.addColorStop(0, '#ffb64a');
  glow.addColorStop(1, 'rgba(255,91,24,0)');
  rect(ctx, -65, -90, 130, 120, glow);
  for (let i = 0; i < 5; i += 1) {
    const height = 18 + Math.sin(time * 9 + i) * 9;
    triangle(ctx, -27 + i * 14, -height - 10, 9, height, '#ffb13f');
  }
  for (let i = 0; i < 4; i += 1) {
    const phase = (time * 0.5 + i / 4) % 1;
    ctx.globalAlpha = (1 - phase) * 0.35;
    ellipse(ctx, 15 + Math.sin(phase * 5) * 20, -95 - phase * 90,
      13 + phase * 17, 10 + phase * 12, '#c5b7ae');
  }
  ctx.globalAlpha = 1;
  rect(ctx, -49, -95, 98, 9, '#87818b');
}

function knife(ctx, age) {
  ellipse(ctx, 0, -2, 29, 7, 'rgba(44,28,39,0.3)');
  if (age < 0.7) {
    triangle(ctx, 0, -152, 19, 34, '#ff624f');
    label(ctx, '!', 0, -124, 24, '#fff0cf', 'center');
  }
  const y = age < 0.7 ? -350 + age / 0.7 * 270 : -80;
  rect(ctx, -6, y - 36, 12, 37, '#493d42');
  rect(ctx, -13, y, 26, 8, '#e0b475');
  triangle(ctx, 0, y + 76, 11, -68, '#e0e2dc');
  line(ctx, -7, y + 12, -2, y + 57, '#ffffff', 2);
}

function pickup(ctx, kind, time) {
  ctx.translate(0, Math.sin(time * 4) * 7);
  if (kind === 'corn') {
    ellipse(ctx, 0, 0, 14, 28, '#ffdc73');
    for (let i = 0; i < 6; i += 1) {
      line(ctx, -8, -20 + i * 8, 8, -20 + i * 8, '#cf9337', 2);
    }
    line(ctx, -13, 24, -21, -2, '#668442', 9);
    line(ctx, 9, 25, 21, 4, '#829647', 9);
  } else if (kind === 'feather') {
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 55);
    glow.addColorStop(0, 'rgba(255,221,105,0.7)');
    glow.addColorStop(1, 'rgba(255,221,105,0)');
    ellipse(ctx, 0, 0, 55, 55, glow);
    ctx.rotate(0.4);
    ellipse(ctx, 0, -5, 13, 36, '#ffdd72');
    line(ctx, 0, 37, 0, -32, '#fff4bd', 3);
    for (let i = 0; i < 5; i += 1) {
      line(ctx, 0, -20 + i * 10, 10, -28 + i * 10, '#e3ab45', 2);
    }
  } else {
    triangle(ctx, -26, -24, 28, 38, '#df8c42');
    rect(ctx, -28, 11, 57, 8, '#e9bb79');
    ellipse(ctx, 0, -4, 11, 7, '#fff0cf');
  }
}

function items(ctx, world) {
  for (const item of world.items) {
    ctx.save();
    ctx.translate(item.x, item.y);
    if (item.kind === 'hay') {
      hay(ctx);
    } else if (item.kind === 'fence') {
      fence(ctx);
    } else if (item.kind === 'oven') {
      oven(ctx, world.t);
    } else if (item.kind === 'knife') {
      knife(ctx, item.age);
    } else {
      pickup(ctx, item.kind, world.t);
    }
    ctx.restore();
  }
}

function particles(ctx, world) {
  for (const particle of world.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, particle.life));
    if (particle.text) {
      label(ctx, particle.text, particle.x, particle.y, 27, '#ffdf83', 'center');
    } else {
      ctx.translate(particle.x, particle.y);
      ctx.rotate(world.t * 3 + particle.x);
      ellipse(ctx, 0, 0, 5, 2, particle.color || '#d9ac78');
    }
    ctx.restore();
  }
}

function heart(ctx, x, y, full) {
  const color = full ? '#f27869' : '#62515a';
  ellipse(ctx, x - 6, y - 5, 8, 8, color);
  ellipse(ctx, x + 6, y - 5, 8, 8, color);
  triangle(ctx, x, y + 14, 13, -19, color);
}

function hud(ctx, world) {
  rect(ctx, 24, 21, 1232, 90, 'rgba(38,30,43,0.8)');
  label(ctx, 'GOBBLE RUN', 44, 51, 20, '#efb975');
  label(ctx, `SCORE ${world.score}`, 44, 86, 27);
  label(ctx, `${Math.floor(world.distance)} m / 1000 m`, 295, 57, 25);
  label(ctx, `LEVEL ${world.level}  ·  SPEED ${Math.floor(world.speed)}`, 295, 88, 17);
  for (let i = 0; i < 3; i += 1) {
    heart(ctx, 650 + i * 39, 61, i < world.lives);
  }
  label(ctx, 'FARMER', 805, 52, 17);
  rect(ctx, 805, 65, 210, 15, '#62515a');
  const pressure = Math.max(0, Math.min(1, 1 - world.gap / C.maxGap));
  rect(ctx, 805, 65, 210 * pressure, 15, '#f27869');
  label(ctx, `BEST ${world.best}`, 1229, 54, 19, '#ffdf83', 'right');
  label(ctx, 'M mute · P pause', 1229, 86, 16, '#e0c9b7', 'right');
}

function overlay(ctx, world) {
  if (world.mode === 'play') {
    return;
  }
  rect(ctx, 0, 0, 1280, 720, 'rgba(31,24,41,0.58)');
  if (world.mode === 'title') {
    label(ctx, 'GOBBLE RUN', 640, 217, 90, '#ffdc8c', 'center');
    label(ctx, 'THE GREAT THANKSGIVING ESCAPE', 640, 269, 28, '#fff0cf', 'center');
    label(ctx, 'Press SPACE to run', 640, 353, 35, '#ffffff', 'center');
    label(ctx, 'SPACE or UP to jump - Press again to double jump', 640, 407, 22,
      '#fff0cf', 'center');
    label(ctx, 'DOWN to slide - P pause - M mute - R restart', 640, 445, 22,
      '#fff0cf', 'center');
    label(ctx, `BEST SCORE  ${world.best}`, 640, 494, 25, '#ffdc8c', 'center');
    turkey(ctx, { x: 800, y: 660, vy: 0, jumps: 0, slide: false }, 0.2, 0);
    ctx.save();
    ctx.translate(340, 90);
    farmer(ctx, 65, 0.5);
    ctx.restore();
  } else if (world.mode === 'paused') {
    label(ctx, 'PAUSED', 640, 330, 76, '#ffdc8c', 'center');
    label(ctx, 'Press P to keep running', 640, 391, 28, '#fff0cf', 'center');
  } else {
    const escaped = world.mode === 'escaped';
    label(ctx, escaped ? 'PARDONED!' : 'CAUGHT!', 640, 265, 82, '#ffdc8c', 'center');
    label(ctx, escaped ? 'A free bird. A very thankful turkey.' : 'The farmer caught up!',
      640, 323, 27, '#fff0cf', 'center');
    label(ctx, `SCORE ${world.score}  ·  ${Math.floor(world.distance)} m`,
      640, 389, 34, '#ffffff', 'center');
    label(ctx, `BONUS ${world.points}  ·  LEVEL ${world.level}  ·  BEST ${world.best}`,
      640, 438, 23, '#ffdc8c', 'center');
    label(ctx, 'Press SPACE to run again', 640, 514, 29, '#fff0cf', 'center');
  }
}

// Rendering never mutates simulation state or writes to the document.
export function render(context, world) {
  const ctx = context;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const scale = Math.min(width / C.width, height / C.height);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  rect(ctx, 0, 0, width, height, '#211b29');
  ctx.translate((width - C.width * scale) / 2, (height - C.height * scale) / 2);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.rect(0, 0, C.width, C.height);
  ctx.clip();
  ctx.save();
  // Invulnerability starts at 1.5 seconds after a hit; shake only its initial instant.
  if (world.inv > C.invulnerability - 0.18) {
    const strength = (world.inv - C.invulnerability + 0.18) * 40;
    ctx.translate(Math.sin(world.t * 93) * strength, Math.cos(world.t * 71) * strength);
  }
  scenery(ctx, world);
  if (world.speed > 550 && world.mode === 'play') {
    for (let i = 0; i < 14; i += 1) {
      const x = (i * 173 - world.t * 900) % 1500;
      const y = 190 + (i * 53) % 350;
      line(ctx, x, y, x + 100, y, 'rgba(255,240,207,0.25)', 2);
    }
  }
  // Title mode stages its own posed turkey + farmer inside the overlay, so the
  // running world pair stays hidden there and the title never shows two farmers.
  if (world.mode !== 'title') {
    farmer(ctx, world.gap, world.t);
    items(ctx, world);
    turkey(ctx, world.player, world.t, world.inv);
    landingAccent(ctx, world.player, world.t);
  }
  particles(ctx, world);
  foreground(ctx, world);
  ctx.restore();
  progressRibbon(ctx, world);
  hud(ctx, world);
  overlay(ctx, world);
  ctx.restore();
}

// A small trail map places the escape destination beneath the action.
function progressRibbon(ctx, world) {
  const start = 420;
  const end = 860;
  const y = 672;
  const fraction = Math.max(0, Math.min(1, world.distance / C.goal));
  const marker = start + (end - start) * fraction;
  ctx.save();
  rect(ctx, start - 20, y - 22, end - start + 40, 43, 'rgba(38,30,43,0.65)');
  line(ctx, start, y, end, y, '#80644e', 5);
  line(ctx, start, y, marker, y, '#efbc70', 5);
  for (let i = 0; i <= 4; i += 1) {
    const x = start + (end - start) * i / 4;
    ellipse(ctx, x, y, 4, 4, '#fff0cf');
  }
  ellipse(ctx, marker, y, 9, 9, '#e99a45');
  ellipse(ctx, marker + 4, y - 5, 4, 4, '#fff0cf');
  label(ctx, 'FREEDOM', end, y - 30, 13, '#fff0cf', 'right');
  ctx.restore();
}

// Feather flecks add a lightweight landing accent without simulation writes.
function landingAccent(ctx, player, time) {
  if (player.jumps !== 0 || player.slide) {
    return;
  }
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 3; i += 1) {
    const phase = (time * 3 + i / 3) % 1;
    const x = player.x - 35 - phase * 40;
    const y = player.y - 4 - Math.sin(phase * Math.PI) * 12;
    ellipse(ctx, x, y, 5, 2, '#e1b987');
  }
  ctx.restore();
}
