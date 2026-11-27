// Turkey Run — Escape Thanksgiving: every pixel the player sees.
// One job: draw the turkey, the farmer, the farm, the kitchen, the HUD and the menus.
import { GROUND_Y, MENU_DISHES, STAGES, TURKEY, VIEW } from './config.js';
import { stageOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

const CREAM = '#fff6e3';
const INK = '#3a2410';
const RED = '#b3372a';
const GOLD = '#e8a317';
const GREEN = '#5d8a3c';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawSky(ctx, world, time) {
  const stage = stageOf(world);
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // A low autumn sun and slow clouds.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 130, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 246, 227, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 12) % (VIEW.width + 240)) - 120;
    const cy = 90 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 78, 24, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 8, 56, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, world, time) {
  const stage = stageOf(world);
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 14);
  // Scrolling fence posts and grass tufts give the run its speed.
  const offset = (world.distance * 30) % 96;
  ctx.fillStyle = '#6b4423';
  for (let x = -offset; x < VIEW.width; x += 96) {
    ctx.fillRect(x, GROUND_Y - 46, 8, 46);
    ctx.fillRect(x - 44, GROUND_Y - 30, 96, 6);
  }
  ctx.strokeStyle = stage.grass;
  ctx.lineWidth = 3;
  for (let x = -offset; x < VIEW.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 46);
    ctx.lineTo(x + 6, GROUND_Y + 30);
    ctx.moveTo(x + 10, GROUND_Y + 46);
    ctx.lineTo(x + 16, GROUND_Y + 32);
    ctx.stroke();
  }
  void time;
}

function drawTurkey(ctx, world, time) {
  const turkey = world.turkey;
  const blink = turkey.invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const x = turkey.x;
  const y = turkey.y;
  const sliding = turkey.sliding;
  const bob = turkey.onGround ? Math.sin(time * 18) * 3 : 0;
  ctx.save();
  ctx.translate(x + TURKEY.width / 2, y + TURKEY.height - bob);
  if (sliding) ctx.scale(1.25, 0.62);
  // Tail feathers, fanned.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-34, -26, 12, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a0662c';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-30, -24, 8, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -30, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a4b';
  ctx.beginPath();
  ctx.ellipse(4, -22, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(-6, -28, 20, 13, -0.5, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle and a very determined eye.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(28, -62, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(40, -64);
  ctx.lineTo(58, -58);
  ctx.lineTo(40, -54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.ellipse(36, -48, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(32, -66, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(33, -66, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride.
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  const stride = turkey.onGround ? Math.sin(time * 22) * 10 : 6;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-8 + stride, 0);
  ctx.moveTo(10, -4);
  ctx.lineTo(10 - stride, 0);
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, world, time) {
  const gap = world.farmerGap;
  const x = world.turkey.x - gap - 70;
  if (x < -160) return;
  const y = GROUND_Y;
  const run = Math.sin(time * 16) * 8;
  ctx.save();
  ctx.translate(x, y);
  // Overalls, shirt and straw hat: Farmer Bram, mid-chase.
  ctx.fillStyle = '#2f4d6d';
  ctx.fillRect(-14, -92, 30, 52);
  ctx.fillStyle = '#c94f3d';
  ctx.fillRect(-16, -128, 34, 38);
  ctx.fillStyle = '#2f4d6d';
  ctx.fillRect(-16, -96, 10, 56);
  ctx.fillRect(8, -96, 10, 56);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -140, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.ellipse(2, -152, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -168, 28, 16);
  // Arms pumping, one hand holding the net.
  ctx.strokeStyle = '#c94f3d';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(14, -120);
  ctx.lineTo(34 + run, -102);
  ctx.moveTo(-14, -120);
  ctx.lineTo(-30 - run, -104);
  ctx.stroke();
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(44 + run, -96, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(44 + run - 16, -96);
  ctx.lineTo(44 + run + 16, -96);
  ctx.moveTo(44 + run, -96 - 16);
  ctx.lineTo(44 + run, -96 + 16);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#2f4d6d';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-8, -42);
  ctx.lineTo(-8 + run, 0);
  ctx.moveTo(8, -42);
  ctx.lineTo(8 - run, 0);
  ctx.stroke();
  ctx.restore();
  // The gap label, so the threat is always readable.
  ctx.fillStyle = 'rgba(58, 36, 16, 0.85)';
  roundRect(ctx, x - 8, y - 196, 118, 26, 8);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`BRAM: ${Math.max(0, Math.round(gap / 10))}m back`, x + 51, y - 178);
}

function drawHazards(ctx, world) {
  for (const hazard of world.hazards) {
    if (!hazard.active) continue;
    const { x, y, width, height } = hazard;
    if (hazard.name === 'fence') {
      ctx.fillStyle = '#7a5230';
      ctx.fillRect(x, y, 6, height);
      ctx.fillRect(x + width - 6, y, 6, height);
      ctx.fillRect(x - 6, y + 18, width + 12, 8);
      ctx.fillRect(x - 6, y + 52, width + 12, 8);
    } else if (hazard.name === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b57f1f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + height / 2, width / 3, height / 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (hazard.name === 'crate') {
      ctx.fillStyle = '#a4713a';
      ctx.fillRect(x, y, width, height);
      ctx.strokeStyle = '#7a5230';
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + width, y + height);
      ctx.moveTo(x + width, y);
      ctx.lineTo(x, y + height);
      ctx.stroke();
    } else if (hazard.name === 'oven') {
      ctx.fillStyle = '#3d3d3d';
      roundRect(ctx, x, y, width, height, 10);
      ctx.fill();
      ctx.fillStyle = '#ff7a1a';
      roundRect(ctx, x + 12, y + 22, width - 24, 54, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd23d';
      ctx.beginPath();
      ctx.moveTo(x + 26, y + 66);
      ctx.quadraticCurveTo(x + width / 2, y + 8, x + width - 26, y + 66);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff5a1a';
      ctx.beginPath();
      ctx.moveTo(x + 38, y + 66);
      ctx.quadraticCurveTo(x + width / 2, y + 30, x + width - 38, y + 66);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#cfcfcf';
      ctx.fillRect(x + 12, y + height - 26, width - 24, 6);
    } else if (hazard.name === 'knife') {
      ctx.save();
      ctx.translate(x + width / 2, y + height / 2);
      ctx.rotate(0.12);
      ctx.fillStyle = '#e8e8e8';
      ctx.beginPath();
      ctx.moveTo(-46, -8);
      ctx.lineTo(22, -8);
      ctx.lineTo(46, 0);
      ctx.lineTo(22, 8);
      ctx.lineTo(-46, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-46, -11, 22, 22);
      ctx.restore();
    } else if (hazard.name === 'gravy') {
      ctx.fillStyle = '#6b3d12';
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + 9, width / 2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      // A dark pill behind the label keeps it readable over fence posts.
      ctx.fillStyle = 'rgba(58, 36, 16, 0.85)';
      roundRect(ctx, x + width / 2 - 34, y - 26, 68, 20, 8);
      ctx.fill();
      ctx.fillStyle = '#fff6e3';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('GRAVY — SLOWS YOU', x + width / 2, y - 12);
    }
  }
}

function drawPickups(ctx, world) {
  for (const pickup of world.pickups) {
    if (!pickup.active) continue;
    const bobY = pickup.y + Math.sin(pickup.bob) * 5;
    if (pickup.kind === 'corn') {
      ctx.fillStyle = '#f2c230';
      ctx.beginPath();
      ctx.ellipse(pickup.x, bobY, 12, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d8a3c';
      ctx.fillRect(pickup.x - 3, bobY + 16, 6, 12);
    } else if (pickup.kind === 'feather') {
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.ellipse(pickup.x, bobY, 10, 20, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff6e3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pickup.x, bobY - 16);
      ctx.lineTo(pickup.x, bobY + 16);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#d97b2e';
      ctx.beginPath();
      ctx.arc(pickup.x, bobY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6e3';
      ctx.beginPath();
      ctx.arc(pickup.x, bobY, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawHud(ctx, world) {
  const stage = stageOf(world);
  // Top bar: score, distance, lives, stage.
  ctx.fillStyle = 'rgba(58, 36, 16, 0.88)';
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(world.score).toLocaleString('en-US')}`, 24, 42);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${Math.floor(world.distance)} ft`, 300, 40);
  ctx.fillText(stage.name, 460, 40);
  // Lives as drumsticks.
  for (let i = 0; i < 3; i += 1) {
    const x = 1080 + i * 42;
    ctx.fillStyle = i < world.lives ? '#c98a4b' : 'rgba(255,246,227,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, 30, 13, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < world.lives ? '#fff6e3' : 'rgba(255,246,227,0.25)';
    ctx.fillRect(x + 10, 26, 12, 5);
  }
  // Dash feathers under the lives.
  ctx.textAlign = 'right';
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`FEATHERS ${'◆'.repeat(world.turkey.feathers)}${'◇'.repeat(3 - world.turkey.feathers)}`, 1256, 56);
  ctx.textAlign = 'left';
  // The menu card: dishes crossed off as courses are survived.
  ctx.fillStyle = 'rgba(255, 246, 227, 0.92)';
  roundRect(ctx, 24, 84, 250, 132, 10);
  ctx.fill();
  ctx.strokeStyle = '#b3372a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText("TONIGHT'S MENU", 40, 108);
  ctx.font = '14px Georgia, serif';
  STAGES.forEach((entry, index) => {
    const done = index < world.stageIndex || (index === world.stageIndex && world.over && world.escaped);
    const y = 132 + index * 24;
    ctx.fillStyle = done ? '#5d8a3c' : INK;
    ctx.fillText(`${done ? '✓ ' : '○ '}${entry.dish}`, 40, y);
    if (done) {
      ctx.strokeStyle = '#5d8a3c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, y - 5);
      ctx.lineTo(250, y - 5);
      ctx.stroke();
    }
  });
  // Dinner bell countdown.
  const minutes = Math.floor(world.bell / 60);
  const seconds = Math.floor(world.bell % 60);
  ctx.fillStyle = 'rgba(58, 36, 16, 0.88)';
  roundRect(ctx, VIEW.width - 210, 84, 186, 40, 8);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`DINNER IN ${minutes}:${String(seconds).padStart(2, '0')}`, VIEW.width - 117, 110);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // The printed menu card, big and centred.
  ctx.fillStyle = CREAM;
  roundRect(ctx, 340, 96, 600, 560, 16);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = RED;
  ctx.lineWidth = 1;
  roundRect(ctx, 356, 112, 568, 528, 10);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('THE HARVEST TABLE  •  EST. 1621', 640, 158);
  ctx.fillStyle = RED;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('TURKEY RUN', 640, 232);
  ctx.fillStyle = INK;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Escape Thanksgiving — or be the main course.', 640, 272);
  ctx.textAlign = 'left';
  ctx.font = '18px Georgia, serif';
  MENU_DISHES.forEach((dish, index) => {
    const y = 318 + index * 34;
    ctx.fillStyle = dish.main ? RED : INK;
    ctx.font = dish.main ? 'bold 20px Georgia, serif' : '18px Georgia, serif';
    ctx.fillText(dish.name, 396, y);
    ctx.textAlign = 'right';
    ctx.fillText(dish.price, 884, y);
    ctx.textAlign = 'left';
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('SPACE / CLICK — jump      ↓ — slide      SHIFT — dash', 640, 586);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Dodge the oven and the carving knife. Outrun Farmer Bram.', 640, 616);
  if (world.best > 0) {
    ctx.fillStyle = RED;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`BEST SCORE ${Math.floor(world.best).toLocaleString('en-US')}`, 640, 640);
  }
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— PRESS SPACE TO RUN FOR YOUR LIFE —', 640, 676);
  ctx.textAlign = 'left';
}

function drawOver(ctx, world) {
  ctx.fillStyle = world.escaped ? 'rgba(93, 138, 60, 0.72)' : 'rgba(179, 55, 42, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = CREAM;
  roundRect(ctx, 340, 150, 600, 440, 16);
  ctx.fill();
  ctx.strokeStyle = world.escaped ? GREEN : RED;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = world.escaped ? GREEN : RED;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(world.escaped ? 'RESERVATION' : 'SERVED!', 640, 240);
  ctx.fillText(world.escaped ? 'CANCELLED' : '', 640, 300);
  ctx.fillStyle = INK;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(
    world.escaped
      ? 'The turkey lives to gobble another day.'
      : `The turkey was ${world.cause} — with cranberry sauce.`,
    640,
    world.escaped ? 352 : 330,
    520,
  );
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(world.score).toLocaleString('en-US')}`, 640, 410);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`DISTANCE ${Math.floor(world.distance)} ft   •   COURSES SURVIVED ${world.stageIndex + (world.escaped ? 1 : 0)} / 3`, 640, 446);
  if (world.best > 0) ctx.fillText(`BEST ${Math.floor(world.best).toLocaleString('en-US')}`, 640, 478);
  ctx.fillStyle = RED;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 540);
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(58, 36, 16, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('PAUSED', 640, 380);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press P to keep running', 640, 420);
  ctx.textAlign = 'left';
}

/** Draw one frame: the world, then the screen on top of it. */
export function drawFrame(ctx, world, screen, time) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, world, time);
  drawGround(ctx, world, time);
  drawPickups(ctx, world);
  drawHazards(ctx, world);
  drawFarmer(ctx, world, time);
  drawTurkey(ctx, world, time);
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, world);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (screen === SCREEN_OVER) drawOver(ctx, world);
  if (screen === SCREEN_PAUSED) drawPaused(ctx);
}
