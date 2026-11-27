// Turkey Run — Escape Thanksgiving: tuning, stages and the dinner menu.
// One job: every number the game runs on lives here, so tuning never touches logic.
export const VIEW = { width: 1280, height: 800 };
export const GROUND_Y = 648;
export const GRAVITY = 2600;
export const STEP = 1 / 120;

// The turkey's own numbers.
export const TURKEY = {
  x: 300,
  width: 84,
  height: 76,
  jumpVelocity: 1250,
  slideHeight: 44,
  dashSpeed: 980,
  dashSeconds: 0.22,
  dashCooldown: 1.4,
  featherMax: 3,
};

// The farmer who chases: he starts this far behind and closes in on every stumble.
export const FARMER = {
  startGap: 190,
  catchGap: 26,
  gainOnHit: 30,
  gainOnStumble: 26,
  recoverPerSecond: 14,
};

// Three courses of the dinner menu, each a stage with its own ground, sky and hazards.
export const STAGES = [
  {
    key: 'farmyard',
    name: 'COURSE 1 — THE FARMYARD',
    dish: 'Roast Turkey, farmyard style',
    length: 2600,
    speed: 330,
    skyTop: '#f7b733',
    skyBottom: '#fde8c8',
    ground: '#8a5a2b',
    grass: '#5d8a3c',
    spawnEvery: 1.15,
  },
  {
    key: 'barn',
    name: 'COURSE 2 — THE BARN',
    dish: 'Turkey, barn-raised and basted',
    length: 3000,
    speed: 390,
    skyTop: '#7a4a21',
    skyBottom: '#d98a3d',
    ground: '#6b4423',
    grass: '#7a5c2e',
    spawnEvery: 0.95,
  },
  {
    key: 'kitchen',
    name: 'COURSE 3 — THE KITCHEN',
    dish: 'Carved at the table, with gravy',
    length: 3400,
    speed: 450,
    skyTop: '#4a2c14',
    skyBottom: '#a34d1f',
    ground: '#3d2a1a',
    grass: '#8a3d1e',
    spawnEvery: 0.8,
  },
];

// The printed menu on the title screen: seven dishes, the turkey is the main course.
export const MENU_DISHES = [
  { name: 'Pumpkin Soup, with sage', price: '$9' },
  { name: 'Cranberry Sauce, tart', price: '$6' },
  { name: 'Cornbread, honey butter', price: '$7' },
  { name: 'ROAST TURKEY — YOU', price: 'PRICELESS', main: true },
  { name: 'Gravy Boat, extra rich', price: '$4' },
  { name: 'Mashed Potatoes, buttered', price: '$8' },
  { name: 'Pumpkin Pie, à la mode', price: '$10' },
];

// Hazard kinds and what they do to a turkey that meets them.
export const HAZARD = {
  fence: { width: 34, height: 96, jump: true },
  hay: { width: 74, height: 74, jump: true },
  crate: { width: 88, height: 118, jump: true },
  oven: { width: 110, height: 128, jump: true, hot: true },
  knife: { width: 92, height: 26, fly: true },
  gravy: { width: 120, height: 18, slow: true },
};

export const COLLECTIBLE = {
  corn: { score: 50, radius: 16 },
  feather: { score: 25, radius: 18 },
  pie: { score: 150, radius: 20 },
};

export const SCORE = { perMetre: 4, courseBonus: 500, escapeBonus: 2000 };
export const START_LIVES = 3;
export const INVULNERABLE_SECONDS = 1.6;
export const DINNER_BELL_SECONDS = 48 * 60;
