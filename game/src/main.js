// Turkey Run — Escape Thanksgiving: the game loop and its screens.
// One job: own the state machine (title → play → over), the frame loop and the ?shot= hook.
import { STEP, VIEW } from './config.js';
import { createWorld, EVENT_COURSE, EVENT_OVER, resetWorld, stepWorld } from './world.js';
import { drawFrame, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { attachInput, ACTION } from './input.js';
import { isMuted, playGobble, toggleMute, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 20261127) || 20261127;

const world = createWorld(seed);
let screen = SCREEN_TITLE;
let time = 0;
let accumulator = 0;
let lastTimestamp = 0;
let paused = false;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function announce(text) {
  if (statusLine) statusLine.textContent = text;
}

function startRun() {
  resetWorld(world);
  screen = SCREEN_PLAY;
  paused = false;
  unlockAudio();
  playGobble();
  announce('Running! Jump the fences, dodge the knives, outrun Farmer Bram.');
}

function endRun(escaped) {
  screen = SCREEN_OVER;
  world.best = Math.max(world.best, world.score);
  announce(escaped ? 'Escaped! Reservation cancelled.' : `Caught! ${world.cause}. Press R to run again.`);
}

function onAction(action) {
  unlockAudio();
  if (action === ACTION.mute) {
    toggleMute();
    return;
  }
  if (screen === SCREEN_TITLE) {
    if (action === ACTION.start || action === ACTION.jump) startRun();
    return;
  }
  if (screen === SCREEN_OVER) {
    if (action === ACTION.restart || action === ACTION.start || action === ACTION.jump) startRun();
    return;
  }
  if (action === ACTION.pause) {
    paused = !paused;
    screen = paused ? SCREEN_PAUSED : SCREEN_PLAY;
    return;
  }
  if (paused) return;
  if (action === ACTION.restart) {
    startRun();
    return;
  }
  if (action === ACTION.jump) {
    keys.jump = true;
    window.setTimeout(() => {
      keys.jump = false;
    }, 90);
  }
  if (action === ACTION.slide) {
    keys.slide = true;
    window.setTimeout(() => {
      keys.slide = false;
    }, 320);
  }
  if (action === ACTION.dash) {
    keys.dash = true;
    window.setTimeout(() => {
      keys.dash = false;
    }, 90);
  }
}

const keys = { jump: false, slide: false, dash: false };
const input = attachInput(canvas, onAction);
void input;

function frame(timestamp) {
  requestAnimationFrame(frame);
  if (lastTimestamp === 0) lastTimestamp = timestamp;
  const delta = Math.min(0.1, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  time += delta;
  if (screen === SCREEN_PLAY && !paused) {
    accumulator += delta;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const events = stepWorld(world, 0, keys);
      keys.jump = false;
      keys.dash = false;
      if (events & EVENT_OVER) {
        endRun(world.escaped);
        break;
      }
      if (events & EVENT_COURSE) {
        announce(`Course survived! Now: ${world.stageIndex + 1} of 3.`);
      }
    }
  }
  drawFrame(ctx, world, screen, time);
}

function boot() {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  if (shotName !== null) {
    // Screenshot staging: play the real rules forward, then hold the frame.
    const staged = stageShot(shotName, world);
    screen = staged.screen;
    world.best = staged.best;
    drawFrame(ctx, world, screen, 0.5);
    announce(`Screenshot scene: ${shotName}.`);
    return;
  }
  announce('Turkey Run. Press Space to run for your life.');
  requestAnimationFrame(frame);
}

boot();
export { isMuted };
