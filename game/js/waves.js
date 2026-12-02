// EMBERBLOOM waves: the night director. Each night has a spawn budget of moth
// species; the mix unlocks and thickens as nights climb, with a breather banner
// between nights. Clearing a night refills one oil flame.
import { MOTH_COSTS, MOTH_UNLOCK, WAVES } from './config.js';
import { spawnMoth } from './moths.js';

export function updateWaves(g, dt) {
  if (g.nightState === 'breather') {
    g.nightTimer += dt;
    if (g.nightTimer >= WAVES.breather) {
      g.nightState = 'swarm';
      g.audio?.sfx.nightStart();
    }
    return;
  }

  if (g.spawnBudget > 0) {
    g.spawnTimer -= dt;
    if (g.spawnTimer <= 0) {
      const species = pickSpecies(g.night, g.spawnBudget);
      if (!species) { g.spawnBudget = 0; return; }
      spawnAtEdge(g, species);
      g.spawnBudget -= MOTH_COSTS[species];
      g.spawnTimer = g.spawnGap * (0.6 + Math.random() * 0.8);
    }
  } else if (g.moths.length === 0) {
    // night cleared
    g.audio?.sfx.nightClear();
    g.oil = Math.min(3, g.oil + WAVES.nightHeal);
    beginNight(g, g.night + 1);
  }
}

function pickSpecies(night, budget) {
  const unlocked = Object.keys(MOTH_COSTS).filter((s) => MOTH_UNLOCK[s] <= night && MOTH_COSTS[s] <= budget);
  if (unlocked.length === 0) return null;
  // later-unlocked species get weight as the nights climb, but embers stay the floor of the swarm
  const weights = unlocked.map((s) => {
    const base = MOTH_COSTS[s] === 1 ? 1 : 1 + (MOTH_UNLOCK[s] / night);
    return base;
  });
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < unlocked.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return unlocked[i];
  }
  return unlocked[0];
}

function spawnAtEdge(g, species) {
  const side = Math.floor(Math.random() * 4);
  const inset = 30;
  let x, y;
  if (side === 0) { x = Math.random() * 1280; y = -inset; }
  else if (side === 1) { x = 1280 + inset; y = Math.random() * 720; }
  else if (side === 2) { x = Math.random() * 1280; y = 720 + inset; }
  else { x = -inset; y = Math.random() * 720; }
  spawnMoth(g, species, x, y);
}

export function drawWaveDirector(ctx, g) {
  // spawn-side warning glimmer: an eye at the edge a moth is about to enter from
  for (const m of g.moths) {
    if (m.x < 0 || m.x > 1280 || m.y < 0 || m.y > 720) {
      const cx = Math.max(16, Math.min(1264, m.x));
      const cy = Math.max(56, Math.min(704, m.y));
      ctx.save();
      ctx.globalAlpha = 0.5 + Math.sin(g.time * 10) * 0.3;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
