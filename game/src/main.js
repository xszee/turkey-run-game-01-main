// Turkey Run: Thanksgiving Escape — game loop and state machine.
// States: title → play → caught / escaped, plus pause. Wires input, the
// turkey, the farmer, the world, the renderer and the sound bank together.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, ESCAPE_DISTANCE,
  stageForDistance, stageIndexForDistance, POINTS,
} from './config.js';
import { createSeededRandom, seedFromUrl } from './random.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createFarmer } from './farmer.js';
import { createTurkey } from './turkey.js';
import {
  drawBackground, drawTurkey, drawFarmer, drawObstacle, drawKnife,
  drawPickup, drawDust, drawHud, drawTitleScreen, drawEndScreen, drawPausedOverlay,
} from './render.js';
import { renderShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = seedFromUrl(window.location.search);
const random = createSeededRandom(seed);

const sound = createSoundBank();
const input = createInput(canvas);
const world = createWorld(random);
const farmerApi = createFarmer();
const turkeyApi = createTurkey();
const farmer = farmerApi.farmer;
const turkey = turkeyApi.turkey;

let mode = 'title';
let paused = false;
let score = 0;
let distance = 0;
let best = 0;
let shake = 0;
let time = 0;
let lastTimestamp = 0;
let dust = [];
let alarmOn = false;
try { best = Number(window.localStorage.getItem('turkey-run-best') || 0) || 0; } catch { best = 0; }

function saveBest() {
  if (score > best) {
    best = score;
    try { window.localStorage.setItem('turkey-run-best', String(best)); } catch { /* storage unavailable */ }
  }
}

function startGame() {
  world.reset();
  farmerApi.reset();
  turkeyApi.reset();
  score = 0;
  distance = 0;
  shake = 0;
  dust = [];
  mode = 'play';
  paused = false;
  sound.unlockAudio();
  sound.gobbleSound();
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updatePlay(dt) {
  const stageIndex = stageIndexForDistance(distance);
  const stage = stageForDistance(distance);
  const speed = stage.speed;
  distance += (speed * dt) / 10;
  score += POINTS.meter * dt * 2;

  if (input.jumpPressed()) {
    if (turkeyApi.jump()) sound.jumpSound();
  }
  if (input.dashPressed()) {
    if (turkeyApi.dash()) { sound.gobbleSound(); score += POINTS.dashBonus; }
  }
  // Haystack check for hiding.
  const inHay = world.obstacles.some((o) => o.kind === 'hay' && boxesOverlap(turkeyApi.hitbox(), o));
  const inPuddle = world.obstacles.some((o) => o.kind === 'puddle' && boxesOverlap(turkeyApi.hitbox(), o));
  turkeyApi.update(dt, input, inHay, inPuddle);
  world.update(dt, speed, distance, stageIndex);
  farmerApi.update(dt, turkey, speed, turkey.hidden);

  // Farmer-close alarm.
  const close = farmerApi.isClose(turkey);
  if (close && !alarmOn) { alarmOn = true; sound.startAlarmLoop(); }
  if (!close && alarmOn) { alarmOn = false; sound.stopAlarmLoop(); }

  // Dust puffs while running.
  if (turkey.grounded && turkey.dustTimer <= 0) {
    dust.push({ x: turkey.x + 10, y: GROUND_Y - 4, size: 5 + Math.random() * 5, life: 0.7 });
    turkey.dustTimer = 0.12;
  }
  for (const p of dust) { p.x -= speed * dt * 0.9; p.y -= 12 * dt; p.life -= dt * 1.4; }
  dust = dust.filter((p) => p.life > 0);

  const hitbox = turkeyApi.hitbox();
  // Obstacle hits (hidden turkeys are safe inside hay).
  for (const o of world.obstacles) {
    if (o.kind === 'puddle') continue;
    if (turkey.hidden && o.kind === 'hay') continue;
    if (boxesOverlap(hitbox, o)) {
      if (turkeyApi.takeHit()) {
        sound.hitSound();
        shake = 14;
        farmerApi.stumblePenalty();
        turkey.x = Math.max(120, turkey.x - 60);
      }
    }
  }
  // Knife hits.
  for (const box of world.knifeBoxes()) {
    if (boxesOverlap(hitbox, box) && turkeyApi.takeHit()) {
      sound.hitSound();
      shake = 14;
      farmerApi.stumblePenalty();
    }
  }
  // Pickups.
  for (const p of world.pickups) {
    if (!p.taken && boxesOverlap(hitbox, p)) {
      p.taken = true;
      if (p.kind === 'corn') { score += POINTS.corn; sound.cornSound(); }
      else { turkeyApi.addLife(); sound.featherSound(); }
    }
  }
  world.pickups = world.pickups.filter((p) => !p.taken);

  if (shake > 0) shake *= Math.pow(0.02, dt);
  if (!turkeyApi.isAlive()) {
    mode = 'caught';
    sound.stopAlarmLoop();
    alarmOn = false;
    sound.loseSound();
    saveBest();
  } else if (distance >= ESCAPE_DISTANCE) {
    mode = 'escaped';
    sound.stopAlarmLoop();
    alarmOn = false;
    sound.winJingle();
    saveBest();
  }
}

function renderPlay() {
  const stage = stageForDistance(distance);
  ctx.save();
  if (shake > 1) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  drawBackground(ctx, stage, time);
  for (const o of world.obstacles) drawObstacle(ctx, o, time);
  for (const p of world.pickups) drawPickup(ctx, p);
  for (const k of world.knives) drawKnife(ctx, k, time);
  drawDust(ctx, dust);
  drawFarmer(ctx, farmer, time);
  drawTurkey(ctx, turkey, time);
  ctx.restore();
  drawHud(ctx, {
    score: Math.floor(score),
    distance,
    lives: turkey.lives,
    stageName: stage.name,
    stageSubtitle: stage.subtitle,
    muted: sound.isMuted(),
    danger: farmerApi.isClose(turkey),
  });
  if (paused) drawPausedOverlay(ctx);
}

function frame(timestamp) {
  const dt = Math.min(0.033, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;
  time += dt;
  if (input.mutePressed()) sound.toggleMute();
  if (mode === 'title') {
    drawTitleScreen(ctx, time);
    if (input.startPressed()) startGame();
  } else if (mode === 'play') {
    if (input.pausePressed()) paused = !paused;
    if (!paused) updatePlay(dt);
    renderPlay();
  } else {
    drawBackground(ctx, stageForDistance(distance), time);
    drawEndScreen(ctx, { mode, score: Math.floor(score), distance, best }, time);
    if (input.restartPressed()) startGame();
  }
  input.endFrame();
  window.requestAnimationFrame(frame);
}

if (shotName) {
  // Screenshot mode: one fixed frame, no loop, no audio.
  renderShot(ctx, shotName, world, turkey, farmer, null, 1.2);
} else {
  window.requestAnimationFrame(frame);
}
