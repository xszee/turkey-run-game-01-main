// Tom the turkey: run, jump, dash and hide. Physics are simple and
// forgiving — coyote time on jumps, a short dash with cooldown, and a
// hide that only works inside a haystack, so every death feels earned.
import {
  TURKEY_START_X, TURKEY_WIDTH, TURKEY_HEIGHT, GROUND_Y,
  GRAVITY, JUMP_SPEED, DASH_SPEED, DASH_TIME, DASH_COOLDOWN, MAX_LIVES,
} from './config.js';

export function createTurkey() {
  const turkey = {
    x: TURKEY_START_X,
    y: GROUND_Y - TURKEY_HEIGHT,
    w: TURKEY_WIDTH,
    h: TURKEY_HEIGHT,
    vy: 0,
    grounded: true,
    coyote: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashing: false,
    hiding: false,
    hidden: false,
    lives: MAX_LIVES,
    invulnerable: 0,
    runPhase: 0,
    dustTimer: 0,
  };

  function reset() {
    turkey.x = TURKEY_START_X;
    turkey.y = GROUND_Y - TURKEY_HEIGHT;
    turkey.vy = 0;
    turkey.grounded = true;
    turkey.lives = MAX_LIVES;
    turkey.invulnerable = 0;
    turkey.dashTimer = 0;
    turkey.dashCooldown = 0;
    turkey.hiding = false;
    turkey.hidden = false;
  }

  function jump() {
    if (turkey.grounded || turkey.coyote > 0) {
      turkey.vy = -JUMP_SPEED;
      turkey.grounded = false;
      turkey.coyote = 0;
      return true;
    }
    return false;
  }

  function dash() {
    if (turkey.dashCooldown <= 0 && !turkey.dashing) {
      turkey.dashing = true;
      turkey.dashTimer = DASH_TIME;
      turkey.dashCooldown = DASH_COOLDOWN;
      return true;
    }
    return false;
  }

  function update(dt, input, inHaystack, slowed) {
    turkey.runPhase += dt * (turkey.dashing ? 22 : 13);
    turkey.dustTimer -= dt;
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
    if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
    if (turkey.dashTimer > 0) {
      turkey.dashTimer -= dt;
      if (turkey.dashTimer <= 0) turkey.dashing = false;
    }
    turkey.hiding = input.hiding() && turkey.grounded;
    turkey.hidden = turkey.hiding && inHaystack;
    if (!turkey.grounded) turkey.coyote -= dt;
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - TURKEY_HEIGHT) {
      turkey.y = GROUND_Y - TURKEY_HEIGHT;
      turkey.vy = 0;
      if (!turkey.grounded) turkey.dustTimer = 0.01;
      turkey.grounded = true;
      turkey.coyote = 0.12;
    }
    if (turkey.dashing) turkey.x += DASH_SPEED * dt * 0.35;
    if (turkey.x > TURKEY_START_X + 90) turkey.x -= 260 * dt;
    if (turkey.x < TURKEY_START_X) turkey.x = TURKEY_START_X;
    if (slowed && turkey.grounded) turkey.x -= 40 * dt;
  }

  function takeHit() {
    if (turkey.invulnerable > 0) return false;
    turkey.lives -= 1;
    turkey.invulnerable = 1.6;
    return true;
  }

  function addLife() {
    if (turkey.lives < MAX_LIVES) turkey.lives += 1;
  }

  function isAlive() {
    return turkey.lives > 0;
  }

  function hitbox() {
    // Crouch-hide shrinks the box; dash stretches it low and fast.
    if (turkey.hidden) return { x: turkey.x + 14, y: turkey.y + 30, w: 64, h: 44 };
    if (turkey.dashing) return { x: turkey.x, y: turkey.y + 18, w: 96, h: 56 };
    return { x: turkey.x + 8, y: turkey.y + 6, w: 76, h: 68 };
  }

  return { turkey, reset, jump, dash, update, takeHit, addLife, isAlive, hitbox };
}
