// All drawing: the turkey, the farmer, farm / barn / kitchen backdrops,
// the oven, the knives, the HUD and the title / end screens. Everything is
// drawn in code on one canvas — no image files, no fonts from the network.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, MAX_LIVES, STAGES } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, stage, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Sun / moon.
  ctx.fillStyle = stage.name === 'KITCHEN' ? '#f5f3ce' : '#fff3b0';
  ctx.beginPath();
  ctx.arc(1120, stage.name === 'FARMYARD' ? 110 : 90, 46, 0, Math.PI * 2);
  ctx.fill();
  // Rolling hills.
  ctx.fillStyle = stage.grass;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 470, 640, 515);
  ctx.quadraticCurveTo(960, 560, 1280, 500);
  ctx.lineTo(1280, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Farmhouse / barn / kitchen silhouettes by stage.
  if (stage.name === 'FARMYARD') drawFarmhouse(ctx, 120, 470);
  if (stage.name === 'BARN') drawBarn(ctx, 90, 440);
  if (stage.name === 'KITCHEN') drawKitchenWindow(ctx, 980, 180);
  // Drifting leaves / embers / dust motes.
  ctx.fillStyle = stage.fog;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 + time * 30) % 1340) - 30;
    const y = 120 + ((i * 97) % 340);
    ctx.beginPath();
    ctx.arc(x, y, 5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 6);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 10);
}

function drawFarmhouse(ctx, x, y) {
  ctx.fillStyle = '#b8543a';
  ctx.fillRect(x, y, 150, 90);
  ctx.fillStyle = '#7a2e1e';
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 75, y - 46);
  ctx.lineTo(x + 162, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 22, y + 28, 26, 26);
  ctx.fillRect(x + 102, y + 28, 26, 26);
}

function drawBarn(ctx, x, y) {
  ctx.fillStyle = '#8e2f23';
  ctx.fillRect(x, y, 190, 130);
  ctx.fillStyle = '#5e1d15';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 95, y - 70, x + 190, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f5e6c8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 95, y + 20);
  ctx.lineTo(x + 95, y + 130);
  ctx.moveTo(x + 20, y + 75);
  ctx.lineTo(x + 170, y + 75);
  ctx.stroke();
}

function drawKitchenWindow(ctx, x, y) {
  ctx.fillStyle = '#2c2c44';
  ctx.fillRect(x, y, 200, 130);
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(x + 16, y + 16, 76, 46);
  ctx.fillRect(x + 108, y + 16, 76, 46);
  ctx.fillStyle = '#2c2c44';
  ctx.fillRect(x + 92, y + 16, 16, 46);
  ctx.fillRect(x + 16, y + 70, 168, 44);
  ctx.fillStyle = '#ff8c42';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('KITCHEN', x + 52, y + 100);
}

export function drawTurkey(ctx, turkey, time) {
  const t = turkey;
  if (t.invulnerable > 0 && Math.floor(time * 14) % 2 === 0) return; // hit blink
  const bob = t.grounded ? Math.sin(t.runPhase) * 3 : 0;
  const x = t.x;
  const y = t.y + bob;
  ctx.save();
  if (t.hidden) { ctx.globalAlpha = 0.25; }
  // Tail feathers — big autumn fan.
  const featherColors = ['#d2691e', '#c0392b', '#e67e22', '#f39c12', '#8e44ad'];
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.translate(x + 34, y + 34);
    ctx.rotate(angle);
    ctx.fillStyle = featherColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -34, 13, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, -52, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(x + 46, y + 46, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.ellipse(x + 46, y + 52, 26, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak + wattle.
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.arc(x + 74, y + 18, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(x + 86, y + 14);
  ctx.lineTo(x + 102, y + 20);
  ctx.lineTo(x + 86, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(x + 82, y + 30, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye — wide and worried.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + 78, y + 13, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222222';
  ctx.beginPath();
  ctx.arc(x + 80, y + 13, 3, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride.
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 5;
  const legSwing = t.grounded ? Math.sin(t.runPhase) * 10 : 8;
  ctx.beginPath();
  ctx.moveTo(x + 36, y + 68);
  ctx.lineTo(x + 36 + legSwing, y + 78);
  ctx.moveTo(x + 56, y + 68);
  ctx.lineTo(x + 56 - legSwing, y + 78);
  ctx.stroke();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const f = farmer;
  const legSwing = Math.sin(f.runPhase) * 12;
  ctx.save();
  // Legs.
  ctx.strokeStyle = '#3b2f2f';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(f.x + 34, f.y + 92);
  ctx.lineTo(f.x + 34 + legSwing, f.y + 126);
  ctx.moveTo(f.x + 52, f.y + 92);
  ctx.lineTo(f.x + 52 - legSwing, f.y + 126);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#2f6fb2';
  ctx.fillRect(f.x + 22, f.y + 48, 42, 48);
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(f.x + 22, f.y + 48, 42, 14);
  // Shirt arms reaching forward.
  ctx.strokeStyle = '#e74c3c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(f.x + 58, f.y + 56);
  ctx.lineTo(f.x + 84, f.y + 66);
  ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#f1c27d';
  ctx.beginPath();
  ctx.arc(f.x + 44, f.y + 26, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4d03f';
  ctx.beginPath();
  ctx.ellipse(f.x + 44, f.y + 12, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(f.x + 28, f.y - 6, 32, 16);
  // Angry eyes + moustache.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(f.x + 50, f.y + 22, 3, 0, Math.PI * 2);
  ctx.arc(f.x + 60, f.y + 22, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e4a1f';
  ctx.fillRect(f.x + 48, f.y + 34, 20, 5);
  // Search bubble.
  if (f.state === 'search') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(f.x + 78, f.y - 26, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', f.x + 78, f.y - 17);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

export function drawObstacle(ctx, o, time) {
  if (o.kind === 'fence') {
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(o.x, o.y + 8, o.w, 10);
    ctx.fillRect(o.x, o.y + 32, o.w, 10);
    ctx.fillRect(o.x + 6, o.y, 10, o.h);
    ctx.fillRect(o.x + o.w - 16, o.y, 10, o.h);
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#e0a83c';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57e1e';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 + i * 14, o.y + 8);
      ctx.lineTo(o.x + o.w / 2 + i * 18, o.y + o.h - 8);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('HIDE!', o.x + 34, o.y - 8);
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#5dade2';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 7, o.w / 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2 - 20, o.y + 5, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (o.kind === 'oven') {
    const glow = 0.6 + Math.sin(time * 6) * 0.3;
    ctx.fillStyle = `rgba(255, 120, 30, ${glow * 0.5})`;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, o.x, o.y, o.w, o.h, 10);
    ctx.fill();
    ctx.fillStyle = '#ff6b1a';
    roundRect(ctx, o.x + 14, o.y + 52, o.w - 28, 56, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.beginPath();
    ctx.moveTo(o.x + 30, o.y + 100);
    ctx.lineTo(o.x + 44, o.y + 66);
    ctx.lineTo(o.x + 58, o.y + 100);
    ctx.moveTo(o.x + 72, o.y + 100);
    ctx.lineTo(o.x + 86, o.y + 66);
    ctx.lineTo(o.x + 100, o.y + 100);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', o.x + o.w / 2, o.y + 34);
    ctx.textAlign = 'left';
  }
}

export function drawKnife(ctx, k, time) {
  const glint = 0.4 + Math.abs(Math.sin(k.glint)) * 0.6;
  const y = k.dropping ? 60 + k.dropY : 60 + Math.sin(k.phase + time * 2) * 24;
  ctx.save();
  ctx.translate(k.x, y);
  if (!k.dropping) {
    // Telegraph glint before the drop.
    ctx.fillStyle = `rgba(255, 255, 180, ${glint})`;
    ctx.beginPath();
    ctx.arc(0, 60, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(-7, -30, 14, 34);
  ctx.fillStyle = '#dfe6e9';
  ctx.beginPath();
  ctx.moveTo(-13, 4);
  ctx.lineTo(13, 4);
  ctx.lineTo(10, 96);
  ctx.lineTo(0, 118);
  ctx.lineTo(-10, 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 20);
  ctx.lineTo(4, 80);
  ctx.stroke();
  ctx.restore();
}

export function drawPickup(ctx, p) {
  const bobY = Math.sin(p.bob) * 5;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#f4d03f';
    ctx.beginPath();
    ctx.ellipse(p.x + 17, p.y + 17 + bobY, 13, 17, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#27ae60';
    ctx.beginPath();
    ctx.moveTo(p.x + 6, p.y + 30 + bobY);
    ctx.lineTo(p.x + 17, p.y + 44 + bobY);
    ctx.lineTo(p.x + 28, p.y + 30 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b7950b';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(p.x + 10 + i * 5, p.y + 6 + bobY, 2, 20);
    }
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(p.x + 18, p.y + 18 + bobY, 14, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.arc(p.x + 28, p.y + 10 + bobY, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawDust(ctx, particles) {
  for (const p of particles) {
    ctx.fillStyle = `rgba(210, 180, 140, ${p.life})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  roundRect(ctx, 16, 14, 430, 66, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${state.score}`, 32, 44);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`${Math.floor(state.distance)} m`, 32, 70);
  // Hearts.
  for (let i = 0; i < MAX_LIVES; i++) {
    const x = 300 + i * 42;
    const y = 40;
    ctx.fillStyle = i < state.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 14, y - 8, x - 22, y + 8, x, y + 20);
    ctx.bezierCurveTo(x + 22, y + 8, x + 14, y - 8, x, y + 8);
    ctx.fill();
  }
  // Stage badge.
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  roundRect(ctx, CANVAS_WIDTH - 300, 14, 284, 66, 12);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.stageName, CANVAS_WIDTH - 158, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px sans-serif';
  ctx.fillText(state.stageSubtitle, CANVAS_WIDTH - 158, 68);
  ctx.textAlign = 'left';
  // Mute + pause hints.
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  roundRect(ctx, CANVAS_WIDTH - 300, 90, 284, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'MUTED  (M)  •  PAUSE (P)' : 'SOUND ON  (M)  •  PAUSE (P)', CANVAS_WIDTH - 158, 112);
  ctx.textAlign = 'left';
  if (state.danger) {
    ctx.fillStyle = '#e74c3c';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('! THE FARMER IS CLOSE !', CANVAS_WIDTH / 2, 130);
    ctx.textAlign = 'left';
  }
}

export function drawTitleScreen(ctx, time) {
  drawBackground(ctx, STAGES[0], time);
  ctx.fillStyle = 'rgba(20, 12, 8, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Big turkey hero, centre-left, bobbing gently as if ready to bolt.
  const hero = { x: 140, y: 290, w: 230, h: 195, grounded: true, runPhase: time * 2, invulnerable: 0, hiding: false, hidden: false };
  drawTurkey(ctx, hero, time);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN', CANVAS_WIDTH / 2 + 80, 180);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('Thanksgiving Escape', CANVAS_WIDTH / 2 + 80, 232);
  ctx.font = '24px sans-serif';
  ctx.fillText('Help Tom the turkey escape Thanksgiving dinner!', CANVAS_WIDTH / 2 + 80, 290);
  ctx.font = '20px sans-serif';
  ctx.fillText('SPACE / CLICK — jump      SHIFT / D — dash      DOWN / S — hide in hay', CANVAS_WIDTH / 2 + 80, 340);
  ctx.fillText('Dodge the carving knife. Never touch the oven. Outrun the farmer to 1000 m!', CANVAS_WIDTH / 2 + 80, 372);
  // Start button.
  const pulse = 1 + Math.sin(time * 4) * 0.03;
  ctx.save();
  ctx.translate(CANVAS_WIDTH / 2 + 80, 460);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e67e22';
  roundRect(ctx, -170, -34, 340, 68, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶  START ESCAPE', 0, 11);
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press ENTER or SPACE — or click START', CANVAS_WIDTH / 2 + 80, 540);
  ctx.textAlign = 'left';
}

export function drawEndScreen(ctx, state, time) {
  const escaped = state.mode === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 80, 30, 0.55)' : 'rgba(60, 10, 10, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = escaped ? '#7CFC9A' : '#ff8a7a';
  ctx.font = 'bold 88px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText(
    escaped ? 'Happy Thanksgiving, Tom! Freedom tastes sweet.' : 'The farmer got you... Thanksgiving dinner awaits.',
    CANVAS_WIDTH / 2, 280,
  );
  if (!escaped) {
    // Farmer holding the turkey, small comic vignette.
    drawFarmer(ctx, { x: 560, y: 330, w: 84, h: 128, state: 'chase', runPhase: 0 }, time);
    drawTurkey(ctx, { x: 640, y: 380, w: 92, h: 78, grounded: true, runPhase: 0, invulnerable: 0, hiding: false, hidden: false }, time);
  }
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${state.score}    •    DISTANCE ${Math.floor(state.distance)} m`, CANVAS_WIDTH / 2, escaped ? 380 : 540);
  ctx.font = '24px sans-serif';
  ctx.fillText(`BEST SCORE ${state.best}`, CANVAS_WIDTH / 2, escaped ? 420 : 580);
  const pulse = 1 + Math.sin(time * 4) * 0.03;
  ctx.save();
  ctx.translate(CANVAS_WIDTH / 2, escaped ? 500 : 640);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e67e22';
  roundRect(ctx, -170, -32, 340, 64, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('↻  RESTART  (R)', 0, 10);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
  ctx.font = '24px sans-serif';
  ctx.fillText('Press P or Esc to keep running', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 48);
  ctx.textAlign = 'left';
}
