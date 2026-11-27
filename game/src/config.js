// Turkey Run: Thanksgiving Escape — all tunable constants in one place.
// Stages, speeds, palettes, keys and the win/lose rules live here so the
// rest of the game never hard-codes a number that tuning should own.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 620;
export const ESCAPE_DISTANCE = 1000;
export const MAX_LIVES = 3;

export const STAGES = [
  {
    name: 'FARMYARD',
    subtitle: 'Dawn on the farm',
    distanceStart: 0,
    distanceEnd: 340,
    speed: 300,
    spawnGap: 340,
    skyTop: '#ffb347',
    skyBottom: '#ffe3a3',
    ground: '#8a5a2b',
    grass: '#7fae4c',
    accent: '#d2691e',
    fog: 'rgba(255, 227, 163, 0.25)',
  },
  {
    name: 'BARN',
    subtitle: 'Dusk by the old barn',
    distanceStart: 340,
    distanceEnd: 670,
    speed: 380,
    spawnGap: 300,
    skyTop: '#5b2d8e',
    skyBottom: '#ff7e5f',
    ground: '#5e3a1e',
    grass: '#5d7a3a',
    accent: '#c94f4f',
    fog: 'rgba(91, 45, 142, 0.22)',
  },
  {
    name: 'KITCHEN',
    subtitle: 'Night in the kitchen',
    distanceStart: 670,
    distanceEnd: 1000,
    speed: 460,
    spawnGap: 260,
    skyTop: '#1c1c34',
    skyBottom: '#7a2e2e',
    ground: '#4a2c1a',
    grass: '#3d4a2a',
    accent: '#ff8c42',
    fog: 'rgba(28, 28, 52, 0.30)',
  },
];

export const TURKEY_START_X = 300;
export const TURKEY_WIDTH = 92;
export const TURKEY_HEIGHT = 78;
export const GRAVITY = 2600;
export const JUMP_SPEED = 980;
export const DASH_SPEED = 760;
export const DASH_TIME = 0.22;
export const DASH_COOLDOWN = 0.9;
export const HIDE_SPEED = 120;

export const FARMER_START_X = 60;
export const FARMER_WIDTH = 84;
export const FARMER_HEIGHT = 128;

export const POINTS = { corn: 25, feather: 0, meter: 1, dashBonus: 5 };

export const KEYS = {
  jump: ['Space', 'KeyW', 'ArrowUp'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyD'],
  hide: ['ArrowDown', 'KeyS'],
  pause: ['KeyP', 'Escape'],
  mute: ['KeyM'],
  restart: ['KeyR'],
  start: ['Enter', 'Space'],
};

export function stageForDistance(distance) {
  for (const stage of STAGES) {
    if (distance < stage.distanceEnd) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexForDistance(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].distanceEnd) return i;
  }
  return STAGES.length - 1;
}
