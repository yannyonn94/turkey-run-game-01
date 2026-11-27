// Turkey Run — Escape Thanksgiving: the screenshot scenes behind ?shot=.
// One job: play the real rules forward from a fresh world with a simple autopilot,
// so each frame is what a short game really looks like and the same seed always
// gives the same frame.
import { GRAVITY, GROUND_Y, STEP, TURKEY } from './config.js';
import { EVENT_OVER, resetWorld, stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const FARMYARD_SECONDS = 6;
const KITCHEN_SECONDS = 22.0;
const ESCAPED_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Seconds until the turkey, moving with `vertical` intent, hits a hazard; Infinity when safe. */
function timeToHit(world, intent, horizon) {
  const turkey = world.turkey;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    // Real jump physics: height(t) = v*t - (g/2)*t^2 above the ground.
    const airborne = intent === 'jump';
    const y = airborne ? turkey.y - TURKEY.jumpVelocity * t + (GRAVITY / 2) * t * t : turkey.y;
    const height = intent === 'slide' ? TURKEY.slideHeight : TURKEY.height;
    const top = y + (TURKEY.height - height);
    for (const hazard of world.hazards) {
      if (!hazard.active || hazard.name === 'gravy') continue;
      const futureX = hazard.x - (world.speed + (hazard.speed ?? 0)) * t;
      const futureY = hazard.y;
      if (
        futureX < turkey.x + TURKEY.width - 8 &&
        futureX + hazard.width > turkey.x + 8 &&
        futureY < top + height &&
        futureY + hazard.height > top
      ) {
        return t;
      }
    }
  }
  return Infinity;
}

/**
 * The autopilot: jump when a low hazard is near and the turkey is grounded,
 * slide under a high knife, otherwise run. `horizon` is how far ahead it looks:
 * a short horizon gets caught, as a hurried player is.
 */
function autopilot(world, horizon) {
  const turkey = world.turkey;
  let nearest = null;
  let nearestX = Infinity;
  for (const hazard of world.hazards) {
    if (!hazard.active || hazard.name === 'gravy') continue;
    if (hazard.x + hazard.width > turkey.x && hazard.x < nearestX) {
      nearest = hazard;
      nearestX = hazard.x;
    }
  }
  if (nearest === null) return 0;
  const gap = nearest.x - (turkey.x + TURKEY.width);
  if (gap > 320) return 0;
  if (nearest.name === 'knife' && nearest.y < GROUND_Y - 120) {
    // A high knife: slide under it.
    return -1;
  }
  // Jump early enough that the whole body clears the hazard's full width:
  // the arc must still be above the hazard when its trailing edge passes.
  if (turkey.onGround && timeToHit(world, 'stay', horizon) < 0.38) return 1;
  return 0;
}

/** Run the world forward for `seconds` with the autopilot. Returns true when the run ended. */
function playForward(world, seconds, horizon) {
  const steps = Math.floor(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    const move = autopilot(world, horizon);
    const keys = { jump: move === 1, slide: move === -1, dash: false };
    if (stepWorld(world, 0, keys) & EVENT_OVER) return true;
  }
  return false;
}

/**
 * Set `world` to the named scene and return the screen to draw and the best score.
 * title: the menu card. farmyard: mid-run in course 1. kitchen: mid-run in course 3
 * with the farmer close. escaped: the escaped end screen, earned by a full run.
 */
export function stageShot(name, world) {
  resetWorld(world);
  if (name === 'farmyard') {
    playForward(world, FARMYARD_SECONDS, 0.7);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'kitchen') {
    // Run through the farmyard and the barn with a careful pilot, then into the kitchen.
    playForward(world, KITCHEN_SECONDS, 0.7);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, best: world.score };
  }
  if (name === 'escaped') {
    playForward(world, ESCAPED_LIMIT_SECONDS, 0.9);
    return { screen: SCREEN_OVER, best: world.score };
  }
  if (name === 'caught') {
    // A careless pilot that never jumps: the farmer catches the turkey in the farmyard.
    playForward(world, 60, 0.05);
    return { screen: SCREEN_OVER, best: world.score };
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
