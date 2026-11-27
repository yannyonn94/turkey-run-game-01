// Turkey Run — Escape Thanksgiving: the world, its rules and the farmer.
// One job: spawn hazards, move the turkey, collide, chase, score — no drawing here.
import {
  COLLECTIBLE,
  DINNER_BELL_SECONDS,
  FARMER,
  GRAVITY,
  GROUND_Y,
  HAZARD,
  INVULNERABLE_SECONDS,
  SCORE,
  STAGES,
  START_LIVES,
  STEP,
  TURKEY,
} from './config.js';
import {
  playCaught,
  playCluck,
  playCourseBell,
  playEscapeFanfare,
  playFeather,
  playKnifeWhoosh,
  playOvenRoar,
  playStumble,
} from './audio.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_COURSE = 2;
export const EVENT_CAUGHT = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_OVER = EVENT_CAUGHT | EVENT_ESCAPED;

const KIND_HAZARD = 'hazard';
const KIND_CORN = 'corn';
const KIND_FEATHER = 'feather';
const KIND_PIE = 'pie';

function mulberry32(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh turkey, standing at the start line with all its feathers. */
function freshTurkey() {
  return {
    x: TURKEY.x,
    y: GROUND_Y - TURKEY.height,
    width: TURKEY.width,
    height: TURKEY.height,
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    feathers: TURKEY.featherMax,
    invulnerable: 0,
    stumbleTimer: 0,
    gobbleTimer: 0,
  };
}

export function createWorld(seed) {
  const random = mulberry32(seed ?? 20261127);
  return {
    random,
    seed: seed ?? 20261127,
    stageIndex: 0,
    distance: 0,
    distanceInStage: 0,
    score: 0,
    lives: START_LIVES,
    farmerGap: FARMER.startGap,
    hazards: [],
    pickups: [],
    spawnTimer: 0.6,
    elapsed: 0,
    bell: DINNER_BELL_SECONDS,
    speed: STAGES[0].speed,
    slowTimer: 0,
    over: false,
    escaped: false,
    cause: '',
    turkey: freshTurkey(),
    best: 0,
  };
}

/** Put the world back at the start line, keeping the best score. */
export function resetWorld(world) {
  const best = Math.max(world.best, world.score);
  const fresh = createWorld(world.seed);
  fresh.best = best;
  Object.assign(world, fresh);
}

export function stageOf(world) {
  return STAGES[world.stageIndex];
}

function pickHazardKind(world) {
  const roll = world.random();
  if (world.stageIndex === 0) {
    if (roll < 0.42) return 'fence';
    if (roll < 0.72) return 'hay';
    if (roll < 0.9) return 'gravy';
    return 'crate';
  }
  if (world.stageIndex === 1) {
    if (roll < 0.3) return 'fence';
    if (roll < 0.52) return 'crate';
    if (roll < 0.72) return 'hay';
    if (roll < 0.88) return 'gravy';
    return 'knife';
  }
  if (roll < 0.26) return 'oven';
  if (roll < 0.52) return 'knife';
  if (roll < 0.7) return 'crate';
  if (roll < 0.86) return 'fence';
  return 'gravy';
}

function spawnHazard(world, kind) {
  const def = HAZARD[kind];
  const x = 1320;
  if (kind === 'knife') {
    // A carving knife flies at head height: slide under it, or jump clean over it.
    const high = world.random() < 0.5;
    world.hazards.push({
      kind: KIND_HAZARD,
      name: 'knife',
      x,
      y: high ? GROUND_Y - 150 : GROUND_Y - 84,
      width: def.width,
      height: def.height,
      speed: world.speed * 1.55,
      active: true,
      whooshed: false,
    });
    return;
  }
  world.hazards.push({
    kind: KIND_HAZARD,
    name: kind,
    x,
    y: GROUND_Y - def.height + (kind === 'gravy' ? def.height - 18 : 0),
    width: def.width,
    height: kind === 'gravy' ? 18 : def.height,
    speed: 0,
    active: true,
    whooshed: false,
  });
}

function spawnPickup(world) {
  const roll = world.random();
  const kind = roll < 0.62 ? KIND_CORN : roll < 0.88 ? KIND_FEATHER : KIND_PIE;
  const def = COLLECTIBLE[kind === KIND_CORN ? 'corn' : kind === KIND_FEATHER ? 'feather' : 'pie'];
  const low = world.random() < 0.45;
  world.pickups.push({
    kind,
    x: 1320,
    y: low ? GROUND_Y - 30 : GROUND_Y - 190,
    radius: def.radius,
    score: def.score,
    active: true,
    bob: world.random() * Math.PI * 2,
  });
}

function spawnStep(world) {
  world.spawnTimer -= STEP;
  if (world.spawnTimer > 0) return;
  const stage = stageOf(world);
  world.spawnTimer = stage.spawnEvery * (0.75 + world.random() * 0.5);
  spawnHazard(world, pickHazardKind(world));
  if (world.random() < 0.55) spawnPickup(world);
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function turkeyBox(turkey) {
  const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
  return {
    x: turkey.x + 8,
    y: turkey.y + (TURKEY.height - height),
    width: turkey.width - 16,
    height,
  };
}

function hitTurkey(world, hazard) {
  const turkey = world.turkey;
  if (turkey.invulnerable > 0) return EVENT_NONE;
  world.lives -= 1;
  world.farmerGap = Math.max(FARMER.catchGap, world.farmerGap - FARMER.gainOnHit);
  turkey.invulnerable = INVULNERABLE_SECONDS;
  turkey.stumbleTimer = 0.45;
  playStumble();
  if (world.lives <= 0) {
    world.over = true;
    world.escaped = false;
    world.cause = hazard.name === 'oven' ? 'roasted in the oven' : hazard.name === 'knife' ? 'carved by the knife' : 'tripped and caught';
    playCaught();
    return EVENT_CAUGHT;
  }
  return EVENT_HIT;
}

/** One fixed step of the game. `move` is -1, 0 or 1 from the autopilot; the player moves by keys. Returns event flags. */
export function stepWorld(world, move, keys) {
  if (world.over) return EVENT_NONE;
  const turkey = world.turkey;
  const stage = stageOf(world);
  let events = EVENT_NONE;
  world.elapsed += STEP;
  world.bell = Math.max(0, world.bell - STEP);

  // The turkey always runs; a stumble or a gravy puddle slows the whole world.
  const slowed = world.slowTimer > 0 || turkey.stumbleTimer > 0;
  const speed = slowed ? stage.speed * 0.55 : stage.speed;
  world.speed = speed;
  world.distance += (speed * STEP) / 30;
  world.distanceInStage += speed * STEP;
  world.score += (speed * STEP * SCORE.perMetre) / 30;

  // Farmer Bram gains on every stumble and slowly falls behind when the turkey runs clean.
  if (turkey.stumbleTimer > 0) world.farmerGap = Math.max(FARMER.catchGap, world.farmerGap - FARMER.gainOnStumble * STEP);
  else world.farmerGap = Math.min(FARMER.startGap, world.farmerGap + FARMER.recoverPerSecond * STEP);
  if (world.slowTimer > 0) world.slowTimer -= STEP;
  if (turkey.stumbleTimer > 0) turkey.stumbleTimer -= STEP;
  if (turkey.invulnerable > 0) turkey.invulnerable -= STEP;
  if (turkey.gobbleTimer > 0) turkey.gobbleTimer -= STEP;

  // Jump, slide and dash.
  const wantJump = keys.jump || move === 1;
  if (wantJump && turkey.onGround && !turkey.sliding) {
    turkey.vy = -TURKEY.jumpVelocity;
    turkey.onGround = false;
    turkey.gobbleTimer = 0.35;
  }
  const wantSlide = keys.slide || move === -1;
  if (wantSlide && turkey.onGround) {
    turkey.sliding = true;
    turkey.slideTimer = 0.5;
  }
  if (turkey.slideTimer > 0) {
    turkey.slideTimer -= STEP;
    if (turkey.slideTimer <= 0) turkey.sliding = false;
  }
  if (keys.dash && turkey.dashCooldown <= 0 && turkey.feathers > 0) {
    turkey.dashTimer = TURKEY.dashSeconds;
    turkey.dashCooldown = TURKEY.dashCooldown;
    turkey.feathers -= 1;
    turkey.invulnerable = Math.max(turkey.invulnerable, 0.25);
  }
  if (turkey.dashTimer > 0) turkey.dashTimer -= STEP;
  if (turkey.dashCooldown > 0) turkey.dashCooldown -= STEP;

  // Vertical physics.
  turkey.vy += GRAVITY * STEP;
  turkey.y += turkey.vy * STEP;
  if (turkey.y >= GROUND_Y - TURKEY.height) {
    turkey.y = GROUND_Y - TURKEY.height;
    turkey.vy = 0;
    turkey.onGround = true;
  }

  spawnStep(world);

  const box = turkeyBox(turkey);
  const dashBoost = turkey.dashTimer > 0 ? TURKEY.dashSpeed : 0;

  for (const hazard of world.hazards) {
    if (!hazard.active) continue;
    hazard.x -= (speed + dashBoost + (hazard.speed ?? 0)) * STEP;
    if (hazard.x + hazard.width < -40) {
      hazard.active = false;
      continue;
    }
    if (hazard.name === 'knife' && !hazard.whooshed && hazard.x < turkey.x + 420) {
      hazard.whooshed = true;
      playKnifeWhoosh();
    }
    if (hazard.name === 'oven' && !hazard.whooshed && hazard.x < turkey.x + 260) {
      hazard.whooshed = true;
      playOvenRoar();
    }
    if (hazard.name === 'gravy') {
      if (overlaps(box, hazard) && turkey.onGround) world.slowTimer = 0.35;
      continue;
    }
    if (overlaps(box, hazard)) {
      events |= hitTurkey(world, hazard);
      hazard.active = false;
      if (world.over) return events;
    }
  }

  for (const pickup of world.pickups) {
    if (!pickup.active) continue;
    pickup.x -= (speed + dashBoost) * STEP;
    pickup.bob += STEP * 5;
    if (pickup.x < -40) {
      pickup.active = false;
      continue;
    }
    const centreX = pickup.x;
    const centreY = pickup.y + Math.sin(pickup.bob) * 5;
    const turkeyCentreX = box.x + box.width / 2;
    const turkeyCentreY = box.y + box.height / 2;
    const dx = centreX - turkeyCentreX;
    const dy = centreY - turkeyCentreY;
    if (dx * dx + dy * dy < (pickup.radius + 34) * (pickup.radius + 34)) {
      pickup.active = false;
      world.score += pickup.score;
      if (pickup.kind === KIND_CORN) playCluck();
      else if (pickup.kind === KIND_FEATHER) {
        turkey.feathers = Math.min(TURKEY.featherMax, turkey.feathers + 1);
        playFeather();
      } else {
        world.lives = Math.min(START_LIVES, world.lives + 1);
        playCluck();
      }
    }
  }

  // The farmer catches the turkey when the gap closes completely.
  if (world.farmerGap <= FARMER.catchGap + 1) {
    world.over = true;
    world.escaped = false;
    world.cause = 'caught by Farmer Bram';
    playCaught();
    return events | EVENT_CAUGHT;
  }

  // Surviving a whole course crosses its dish off the menu.
  if (world.distanceInStage >= stage.length) {
    world.distanceInStage = 0;
    world.score += SCORE.courseBonus;
    playCourseBell();
    if (world.stageIndex >= STAGES.length - 1) {
      world.over = true;
      world.escaped = true;
      world.cause = 'escaped to the woods';
      world.score += SCORE.escapeBonus;
      playEscapeFanfare();
      return events | EVENT_ESCAPED;
    }
    world.stageIndex += 1;
    world.farmerGap = Math.min(FARMER.startGap, world.farmerGap + 60);
    return events | EVENT_COURSE;
  }

  return events;
}
