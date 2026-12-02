// EMBERBLOOM moths: the swarm. Five original species with readable behaviour —
// embers drift, drones weave, shards split off husks, husks tank, duskwings
// lunge. Each moves straight at the lantern so every death has a clear cause.
import { MOTH } from './config.js';

let nextId = 1;

export function spawnMoth(g, species, x, y) {
  const def = MOTH[species];
  const m = {
    id: nextId++, species, x, y,
    vx: 0, vy: 0,
    hp: def.hp, maxHp: def.hp,
    radius: def.radius,
    points: def.points,
    color: def.color,
    speed: def.speed,
    phase: Math.random() * Math.PI * 2,
    wing: Math.random() * Math.PI * 2,
    hurt: 0,
    lungeTimer: 0,
    lunging: false,
  };
  g.moths.push(m);
  return m;
}

export function splitHusk(g, parent) {
  const def = MOTH.husk;
  for (let i = 0; i < (def.splitsInto || 0); i++) {
    const a = Math.random() * Math.PI * 2;
    const child = spawnMoth(g, 'shard', parent.x + Math.cos(a) * 18, parent.y + Math.sin(a) * 18);
    child.vx = Math.cos(a) * 220;
    child.vy = Math.sin(a) * 220;
  }
}

export function updateMoths(g, dt) {
  const p = g.player;
  for (const m of g.moths) {
    m.phase += dt;
    m.wing += dt * 14;
    m.hurt = Math.max(0, m.hurt - dt);

    const dx = p.x - m.x;
    const dy = p.y - m.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;

    let sp = m.speed;
    if (m.species === 'drone') {
      // weave across the approach line
      const wobble = Math.sin(m.phase * 4.2) * MOTH.drone.zigzag;
      m.vx = nx * sp - ny * wobble * 0.55;
      m.vy = ny * sp + nx * wobble * 0.55;
    } else if (m.species === 'duskwing') {
      const def = MOTH.duskwing;
      m.lungeTimer -= dt;
      if (!m.lunging && dist < def.lungeRange && m.lungeTimer <= 0) {
        m.lunging = true;
        m.lungeTimer = 1.6;
        m.lungeDir = Math.atan2(dy, dx);
      }
      if (m.lunging) {
        m.vx = Math.cos(m.lungeDir) * def.lunge;
        m.vy = Math.sin(m.lungeDir) * def.lunge;
        if (m.lungeTimer < 1.0) m.lunging = false;
      } else {
        m.vx += (nx * sp - m.vx) * dt * 3;
        m.vy += (ny * sp - m.vy) * dt * 3;
      }
    } else if (m.species === 'shard' && m.hurt > 0) {
      // knocked back when chipped
      m.vx *= 0.9; m.vy *= 0.9;
    } else {
      const drift = Math.sin(m.phase * 1.7 + m.id) * MOTH.ember.drift * 60;
      m.vx = nx * sp - ny * drift;
      m.vy = ny * sp + nx * drift;
    }

    m.x += m.vx * dt;
    m.y += m.vy * dt;

    // bounce softly inside the glade so nothing is lost off-screen
    const pad = 12;
    if (m.x < pad) { m.x = pad; m.vx = Math.abs(m.vx); }
    if (m.x > 1280 - pad) { m.x = 1280 - pad; m.vx = -Math.abs(m.vx); }
    if (m.y < pad) { m.y = pad; m.vy = Math.abs(m.vy); }
    if (m.y > 720 - pad) { m.y = 720 - pad; m.vy = -Math.abs(m.vy); }
  }
}

export function drawMoths(ctx, g) {
  for (const m of g.moths) {
    const flap = Math.sin(m.wing) * 0.5 + 0.75;
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(Math.atan2(m.vy, m.vx) + Math.PI / 2);
    const hurtBoost = m.hurt > 0 ? 1.5 : 1;
    ctx.shadowColor = m.color;
    ctx.shadowBlur = 14 * hurtBoost;
    ctx.fillStyle = m.hurt > 0 ? '#ffffff' : m.color;

    // wings: two soft triangles either side of the body
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, -m.radius * 0.4);
    ctx.lineTo(-m.radius * 1.6 * flap, m.radius * 0.9);
    ctx.lineTo(-m.radius * 0.3, m.radius * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -m.radius * 0.4);
    ctx.lineTo(m.radius * 1.6 * flap, m.radius * 0.9);
    ctx.lineTo(m.radius * 0.3, m.radius * 0.5);
    ctx.closePath();
    ctx.fill();

    // body
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, m.radius * 0.45, m.radius, 0, 0, Math.PI * 2);
    ctx.fill();
    // eyes: two cold pinpricks, so the threat reads at a glance
    ctx.fillStyle = '#0b0e14';
    ctx.beginPath();
    ctx.arc(-m.radius * 0.18, -m.radius * 0.55, m.radius * 0.13, 0, Math.PI * 2);
    ctx.arc(m.radius * 0.18, -m.radius * 0.55, m.radius * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // husk armour ring
    if (m.species === 'husk') {
      ctx.save();
      ctx.strokeStyle = m.color;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius + 6, m.phase, m.phase + Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    }

    // damage bar for the tanky ones
    if (m.hp < m.maxHp && m.maxHp > 30) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(m.x - 16, m.y - m.radius - 12, 32, 4);
      ctx.fillStyle = m.color;
      ctx.fillRect(m.x - 16, m.y - m.radius - 12, 32 * (m.hp / m.maxHp), 4);
    }
  }
}
