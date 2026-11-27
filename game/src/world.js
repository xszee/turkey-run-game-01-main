// Stage generation: fences, hay bales, puddles, corn, feathers, ovens and
// carving knives, spawned ahead of the turkey and recycled behind it. The
// kitchen stage swaps fences for ovens and adds swinging knives, so each
// stage feels and plays differently while the same spawner drives all three.
import { GROUND_Y, STAGES } from './config.js';
import { rangeRandom, pickFrom } from './random.js';

export function createWorld(random) {
  const obstacles = [];
  const pickups = [];
  const knives = [];
  let nextSpawnX = 1400;
  let spawnCount = 0;

  function spawnChunk(stageIndex, distance) {
    const stage = STAGES[stageIndex];
    const x = nextSpawnX;
    const roll = random();
    if (stageIndex === 2) {
      // Kitchen: glowing oven is the wall, knives rain from above.
      if (roll < 0.42) {
        obstacles.push({ kind: 'oven', x, y: GROUND_Y - 150, w: 130, h: 150, glow: 0 });
      } else if (roll < 0.72) {
        knives.push(makeSwingKnife(random, x));
      } else {
        obstacles.push({ kind: 'fence', x, y: GROUND_Y - 64, w: 90, h: 64 });
        knives.push(makeSwingKnife(random, x + 190));
      }
    } else if (roll < 0.34) {
      obstacles.push({ kind: 'fence', x, y: GROUND_Y - 64, w: 90, h: 64 });
    } else if (roll < 0.58) {
      obstacles.push({ kind: 'hay', x, y: GROUND_Y - 70, w: 110, h: 70, hideSpot: true });
    } else if (roll < 0.74) {
      obstacles.push({ kind: 'puddle', x, y: GROUND_Y - 14, w: 150, h: 14, slow: true });
    } else {
      obstacles.push({ kind: 'fence', x, y: GROUND_Y - 64, w: 90, h: 64 });
      obstacles.push({ kind: 'hay', x: x + 220, y: GROUND_Y - 70, w: 110, h: 70, hideSpot: true });
    }
    // Corn arcs over jumps, feathers rarely, always reachable.
    const cornCount = 3 + Math.floor(random() * 3);
    for (let i = 0; i < cornCount; i++) {
      pickups.push({
        kind: 'corn',
        x: x + 40 + i * 46,
        y: GROUND_Y - 110 - (i === 1 || i === 2 ? 60 : 0),
        w: 34,
        h: 34,
        taken: false,
        bob: random() * Math.PI * 2,
      });
    }
    if (random() < 0.12) {
      pickups.push({ kind: 'feather', x: x + 130, y: GROUND_Y - 170, w: 36, h: 36, taken: false, bob: 0 });
    }
    spawnCount++;
    nextSpawnX += stage.spawnGap + rangeRandom(random, 0, 160);
  }

  function makeSwingKnife(randomFn, x) {
    return {
      kind: 'knife',
      x,
      y: 60,
      w: 26,
      h: 120,
      phase: randomFn() * Math.PI * 2,
      swing: 0.9 + randomFn() * 0.7,
      telegraph: 0.55,
      timer: 0,
      dropping: false,
      dropY: 0,
      glint: randomFn() * Math.PI * 2,
    };
  }

  function update(dt, speed, distance, stageIndex) {
    const move = speed * dt;
    for (const o of obstacles) o.x -= move;
    for (const p of pickups) { p.x -= move; p.bob += dt * 4; }
    for (const k of knives) {
      k.x -= move;
      k.timer += dt;
      k.glint += dt * 5;
      // Telegraph: glint brightens, then the knife drops fast.
      if (!k.dropping && k.timer > k.telegraph + 1.1) {
        k.dropping = true;
        k.dropY = 0;
      }
      if (k.dropping) k.dropY += 900 * dt;
      if (k.dropping && k.dropY > 430) { k.dropping = false; k.timer = 0; k.dropY = 0; }
    }
    while (obstacles.length && obstacles[0].x < -260) obstacles.shift();
    while (pickups.length && pickups[0].x < -120) pickups.shift();
    while (knives.length && knives[0].x < -160) knives.shift();
    while (nextSpawnX < 1500) spawnChunk(stageIndex, distance);
    // Keep the first stretch friendly so the player learns the jump.
    if (spawnCount === 0) spawnChunk(stageIndex, distance);
  }

  function reset() {
    obstacles.length = 0;
    pickups.length = 0;
    knives.length = 0;
    nextSpawnX = 1500;
    spawnCount = 0;
  }

  function knifeBoxes() {
    return knives.map((k) => ({
      x: k.x - 13,
      y: k.dropping ? 60 + k.dropY : 60 + Math.sin(k.phase + performance.now() / 500) * 24,
      w: 26,
      h: 120,
      dropping: k.dropping,
    }));
  }

  return { obstacles, pickups, knives, update, reset, spawnChunk, knifeBoxes };
}
