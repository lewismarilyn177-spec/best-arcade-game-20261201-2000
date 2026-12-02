// EMBERBLOOM player: the lantern-keeper. WASD/arrows drift, mouse aims, hold
// left mouse to pour the beam (slower while beaming), Space to dash through the
// swarm. Damage, invulnerability and oil lives live here.
import { PLAYER, RING, COLORS } from './config.js';
import { awardKill } from './scoring.js';
import { spark, floater } from './embers.js';
import { splitHusk } from './moths.js';

export function updatePlayer(g, dt, input) {
  const p = g.player;
  const m = input.mouse;

  p.aim = Math.atan2(m.y - p.y, m.x - p.x);
  p.invuln = Math.max(0, p.invuln - dt);
  p.hurtFlash = Math.max(0, p.hurtFlash - dt);
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);

  // movement vector
  let mx = 0, my = 0;
  if (input.down('a', 'arrowleft')) mx -= 1;
  if (input.down('d', 'arrowright')) mx += 1;
  if (input.down('w', 'arrowup')) my -= 1;
  if (input.down('s', 'arrowdown')) my += 1;
  const len = Math.hypot(mx, my);
  if (len > 0) { mx /= len; my /= len; }

  // dash: takes priority, ignores beam slow, brief invulnerability
  if (input.tapped(' ') && p.dashCooldown <= 0) {
    p.dashTimer = PLAYER.dashTime;
    p.dashCooldown = PLAYER.dashCooldown;
    p.dashDir = len > 0 ? Math.atan2(my, mx) : p.aim;
    p.invuln = Math.max(p.invuln, PLAYER.dashTime + 0.06);
    g.audio?.sfx.dash();
    spark(g, p.x, p.y, COLORS.ember, 12, 320, 0.4);
  }

  const beaming = m.left;
  p.beaming = beaming;
  p.beamPower = beaming
    ? Math.min(1, p.beamPower + dt / PLAYER.beamHeatup)
    : Math.max(0, p.beamPower - dt * 6);

  if (p.dashTimer > 0) {
    p.dashTimer -= dt;
    p.x += Math.cos(p.dashDir) * PLAYER.dashSpeed * dt;
    p.y += Math.sin(p.dashDir) * PLAYER.dashSpeed * dt;
  } else {
    const speed = PLAYER.speed * (beaming ? PLAYER.beamSpeedFactor : 1);
    p.vx += (mx * speed - p.vx) * Math.min(1, dt * 14);
    p.vy += (my * speed - p.vy) * Math.min(1, dt * 14);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }

  // stay inside the glade
  const pad = 18;
  if (p.x < pad) { p.x = pad; p.vx = 0; }
  if (p.x > 1280 - pad) { p.x = 1280 - pad; p.vx = 0; }
  if (p.y < pad + 40) { p.y = pad + 40; p.vy = 0; }
  if (p.y > 720 - pad) { p.y = 720 - pad; p.vy = 0; }

  if (p.beamPower > 0.3) applyBeam(g, dt);

  // dash shatters anything it passes through
  if (p.dashTimer > 0) {
    for (let i = g.moths.length - 1; i >= 0; i--) {
      const moth = g.moths[i];
      if (Math.hypot(moth.x - p.x, moth.y - p.y) < moth.radius + 26) {
        killMoth(g, i, { dash: true });
      }
    }
  }

  // contact damage, clear cause: a moth reached the lantern
  for (let i = g.moths.length - 1; i >= 0; i--) {
    const moth = g.moths[i];
    if (Math.hypot(moth.x - p.x, moth.y - p.y) < moth.radius + PLAYER.radius && p.invuln <= 0) {
      hurtPlayer(g, moth);
      break;
    }
  }
}

function applyBeam(g, dt) {
  const p = g.player;
  const cos = Math.cos(p.aim), sin = Math.sin(p.aim);
  for (let i = g.moths.length - 1; i >= 0; i--) {
    const moth = g.moths[i];
    const rx = moth.x - p.x, ry = moth.y - p.y;
    const along = rx * cos + ry * sin;
    if (along < 0 || along > PLAYER.beamLength) continue;
    const across = Math.abs(-rx * sin + ry * cos);
    const halfW = 10 + (PLAYER.beamHalfWidth - 10) * (along / PLAYER.beamLength);
    if (across > halfW + moth.radius) continue;
    moth.hp -= PLAYER.beamDps * p.beamPower * dt;
    moth.hurt = 0.06;
    moth.vx += -cos * 24;
    moth.vy += -sin * 24;
    if (moth.hp <= 0) killMoth(g, i, { brave: along < RING.radius });
  }
}

export function killMoth(g, index, { dash = false, brave = false } = {}) {
  const moth = g.moths[index];
  const p = g.player;
  const inRing = dash || brave || Math.hypot(moth.x - p.x, moth.y - p.y) < RING.radius;
  const { pts, kind } = awardKill(g, moth, { brave: inRing, dash });
  g.moths.splice(index, 1);
  spark(g, moth.x, moth.y, moth.color, moth.species === 'husk' ? 22 : 10, 260, 0.55);
  floater(g, moth.x, moth.y - moth.radius, `+${pts}`, kind === 'brave' || kind === 'dash' ? COLORS.emberHot : COLORS.text, kind === 'brave' ? 22 : 16);
  if (kind === 'brave') g.audio?.sfx.braveKill(g.streak);
  else g.audio?.sfx.kill(g.streak);
  if (moth.species === 'husk') {
    splitHusk(g, moth);
    g.shake = Math.max(g.shake, 6);
  }
}

export function hurtPlayer(g, moth) {
  const p = g.player;
  p.invuln = PLAYER.invulnAfterHit;
  p.hurtFlash = 0.5;
  g.oil -= 1;
  g.streak = 1;
  g.streakTimer = 0;
  g.shake = 14;
  g.flash = 0.35;
  g.audio?.sfx.hurt();
  const i = g.moths.indexOf(moth);
  if (i >= 0) g.moths.splice(i, 1);
  spark(g, p.x, p.y, COLORS.danger, 26, 340, 0.7);
  if (g.oil <= 0) {
    g.oil = 0;
    g.phase = 'gameover';
    g.best = Math.max(g.best, g.score);
    g.audio?.sfx.gameOver();
  }
}

export function drawPlayer(ctx, g) {
  const p = g.player;
  const t = g.time;

  drawBraveryRing(ctx, g);

  // beam first, so the wisp sits on top of its own light
  if (p.beamPower > 0.02) drawBeam(ctx, g);

  const flicker = 0.9 + Math.sin(t * 18) * 0.1;
  const r = PLAYER.radius;
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.invuln > 0 && Math.floor(t * 20) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.shadowColor = COLORS.ember;
  ctx.shadowBlur = 26 * flicker;
  // wick flame
  const grd = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.9);
  grd.addColorStop(0, '#fff6d8');
  grd.addColorStop(0.35, COLORS.ember);
  grd.addColorStop(1, 'rgba(255,140,46,0)');
  ctx.fillStyle = grd;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
  ctx.fill();
  // lantern body: a small dark cage with an ember heart
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.ember;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = p.hurtFlash > 0 ? COLORS.danger : COLORS.emberHot;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.5 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // dash-ready pip under the lantern
  if (p.dashCooldown <= 0) {
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(t * 6) * 0.2;
    ctx.strokeStyle = COLORS.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBraveryRing(ctx, g) {
  const p = g.player;
  const heat = Math.min(1, (g.streak - 1) / (RING.streakMax - 1));
  ctx.save();
  ctx.globalAlpha = 0.18 + heat * 0.3;
  ctx.strokeStyle = heat > 0.5 ? COLORS.emberHot : COLORS.ember;
  ctx.lineWidth = 1.5 + heat * 2;
  ctx.setLineDash([10, 12]);
  ctx.lineDashOffset = -g.time * 40;
  ctx.beginPath();
  ctx.arc(p.x, p.y, RING.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // streak halo
  if (g.streak > 1) {
    ctx.save();
    ctx.globalAlpha = 0.10 + heat * 0.18;
    ctx.fillStyle = COLORS.emberHot;
    ctx.beginPath();
    ctx.arc(p.x, p.y, RING.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBeam(ctx, g) {
  const p = g.player;
  const L = PLAYER.beamLength * (0.65 + p.beamPower * 0.35);
  const halfW = PLAYER.beamHalfWidth;
  const jitter = p.beamPower * 4;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.aim);
  const grd = ctx.createLinearGradient(0, 0, L, 0);
  grd.addColorStop(0, 'rgba(255,246,216,0.9)');
  grd.addColorStop(0.5, 'rgba(255,179,71,0.55)');
  grd.addColorStop(1, 'rgba(255,140,46,0)');
  ctx.fillStyle = grd;
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(L, -halfW - jitter);
  ctx.lineTo(L, halfW + jitter);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  // hot core
  ctx.fillStyle = 'rgba(255,255,235,0.75)';
  ctx.beginPath();
  ctx.moveTo(8, -3);
  ctx.lineTo(L * 0.92, -6 - jitter * 0.4);
  ctx.lineTo(L * 0.92, 6 + jitter * 0.4);
  ctx.lineTo(8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
