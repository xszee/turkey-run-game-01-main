// Shot mode: ?shot=start|play|kitchen|end&seed=N renders exactly one fixed
// frame and never starts the animation loop. Screenshots are real renders
// of the game's own code, frozen at a chosen, readable moment.
import { STAGES, GROUND_Y } from './config.js';
import {
  drawBackground, drawTurkey, drawFarmer, drawObstacle, drawKnife,
  drawPickup, drawHud, drawTitleScreen, drawEndScreen,
} from './render.js';

export function renderShot(ctx, shot, world, turkey, farmer, state, time) {
  if (shot === 'start') {
    drawTitleScreen(ctx, 1.2);
    return;
  }
  if (shot === 'end') {
    drawBackground(ctx, STAGES[0], 1.2);
    drawEndScreen(ctx, { mode: 'escaped', score: 1840, distance: 1000, best: 1840 }, 1.2);
    return;
  }
  const stageIndex = shot === 'kitchen' ? 2 : 0;
  const stage = STAGES[stageIndex];
  drawBackground(ctx, stage, 1.2);
  // Fixed, readable scene: turkey mid-jump over a fence, farmer behind,
  // corn arc ahead, knife glinting, oven glowing in the kitchen shot.
  const heroTurkey = { ...turkey, x: 330, y: GROUND_Y - 150, grounded: false, runPhase: 1.4, invulnerable: 0, hiding: false, hidden: false };
  drawTurkey(ctx, heroTurkey, 1.2);
  drawFarmer(ctx, { ...farmer, x: 110, y: GROUND_Y - 128, state: 'chase', runPhase: 2.1 }, 1.2);
  if (shot === 'kitchen') {
    drawObstacle(ctx, { kind: 'oven', x: 880, y: GROUND_Y - 150, w: 130, h: 150 }, 1.2);
    drawKnife(ctx, { x: 700, y: 60, glint: 1.0, phase: 0.4, dropping: false, dropY: 0 }, 1.2);
    drawObstacle(ctx, { kind: 'fence', x: 520, y: GROUND_Y - 64, w: 90, h: 64 }, 1.2);
    drawPickup(ctx, { kind: 'corn', x: 620, y: GROUND_Y - 150, bob: 0.5 }, 1.2);
    drawPickup(ctx, { kind: 'corn', x: 666, y: GROUND_Y - 190, bob: 1.1 }, 1.2);
    drawPickup(ctx, { kind: 'feather', x: 760, y: GROUND_Y - 200, bob: 0.2 }, 1.2);
    drawHud(ctx, { score: 1240, distance: 812, lives: 2, stageName: 'KITCHEN', stageSubtitle: 'Night in the kitchen', muted: false, danger: true });
  } else {
    drawObstacle(ctx, { kind: 'fence', x: 520, y: GROUND_Y - 64, w: 90, h: 64 }, 1.2);
    drawObstacle(ctx, { kind: 'hay', x: 980, y: GROUND_Y - 70, w: 110, h: 70 }, 1.2);
    drawObstacle(ctx, { kind: 'puddle', x: 780, y: GROUND_Y - 14, w: 150, h: 14 }, 1.2);
    drawKnife(ctx, { x: 1120, y: 60, glint: 0.8, phase: 0.2, dropping: false, dropY: 0 }, 1.2);
    drawPickup(ctx, { kind: 'corn', x: 600, y: GROUND_Y - 150, bob: 0.5 }, 1.2);
    drawPickup(ctx, { kind: 'corn', x: 646, y: GROUND_Y - 190, bob: 1.1 }, 1.2);
    drawPickup(ctx, { kind: 'corn', x: 692, y: GROUND_Y - 150, bob: 1.7 }, 1.2);
    drawHud(ctx, { score: 480, distance: 214, lives: 3, stageName: 'FARMYARD', stageSubtitle: 'Dawn on the farm', muted: false, danger: true });
  }
}
