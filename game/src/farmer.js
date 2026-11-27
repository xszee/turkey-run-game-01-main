// The farmer: chases from the left, pauses to search with a "?" bubble
// when the turkey hides in hay, speeds up when close, and corners the
// turkey at fences. He never teleports — his gap is the game's tension.
import { FARMER_START_X, FARMER_WIDTH, FARMER_HEIGHT, GROUND_Y } from './config.js';

export function createFarmer() {
  const farmer = {
    x: FARMER_START_X,
    y: GROUND_Y - FARMER_HEIGHT,
    w: FARMER_WIDTH,
    h: FARMER_HEIGHT,
    state: 'chase',
    searchTimer: 0,
    runPhase: 0,
    caughtFlash: 0,
  };

  function update(dt, turkey, speed, hiding) {
    farmer.runPhase += dt * 11;
    const gap = turkey.x - farmer.x;
    if (hiding && farmer.state !== 'search') {
      farmer.state = 'search';
      farmer.searchTimer = 1.4;
    }
    if (farmer.state === 'search') {
      farmer.searchTimer -= dt;
      // Searching: he shuffles in place, looking around.
      farmer.x += Math.sin(farmer.searchTimer * 9) * 14 * dt;
      if (farmer.searchTimer <= 0) farmer.state = 'chase';
      return;
    }
    // Chase: faster when close (alarm territory), slower when far away,
    // so a good dash or a clean jump genuinely buys breathing room.
    let chaseSpeed = speed * 0.82;
    if (gap < 260) chaseSpeed = speed * 1.02;
    if (gap < 150) chaseSpeed = speed * 1.12;
    farmer.x += chaseSpeed * dt;
    // He never overtakes the turkey outright while it keeps running;
    // the catch happens only when the turkey is hit and stumbles.
    if (farmer.x > turkey.x - 30) farmer.x = turkey.x - 30;
  }

  function stumblePenalty() {
    // A hit lets the farmer close in hard.
    farmer.x += 130;
  }

  function reset() {
    farmer.x = FARMER_START_X;
    farmer.y = GROUND_Y - FARMER_HEIGHT;
    farmer.state = 'chase';
    farmer.searchTimer = 0;
    farmer.caughtFlash = 0;
  }

  function isClose(turkey) {
    return turkey.x - farmer.x < 280;
  }

  return { farmer, update, stumblePenalty, reset, isClose };
}
