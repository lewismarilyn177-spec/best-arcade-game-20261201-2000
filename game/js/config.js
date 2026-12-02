// EMBERBLOOM — every tunable in one place, named for what it does.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const STEP_MS = 1000 / 60; // fixed 60 Hz simulation step

export const PLAYER = {
  radius: 14,
  speed: 265,            // px/s while drifting
  beamSpeedFactor: 0.45, // beaming slows you: the core risk trade
  beamLength: 320,
  beamHalfWidth: 46,     // half-width at the beam tip
  beamDps: 240,          // beam damage per second
  beamHeatup: 0.12,      // s until the beam bites at full power
  dashSpeed: 980,
  dashTime: 0.14,
  dashCooldown: 0.9,
  dashKillPoints: 90,    // dash shatters moths it touches
  invulnAfterHit: 1.1,
  maxOil: 3,             // lives: lantern oil flames
};

export const RING = {
  radius: 150,           // Bravery Ring: kills inside it pay double and feed the streak
  streakMax: 8,
  streakPerBraveKill: 1,
  streakDecayAfter: 3.0, // s without a brave kill before the multiplier falls
  streakDecayStep: 1,    // multiplier lost per decay tick
  braveBonus: 2.0,       // score multiplier for a kill inside the ring
  braveStreakResetOnHit: true,
};

export const SCORING = {
  points: { ember: 100, drone: 150, husk: 260, shard: 60, duskwing: 220, dash: PLAYER.dashKillPoints },
};

export const WAVES = {
  breather: 2.6,          // s banner between nights
  budgetBase: 5,          // spawn budget at night 1
  budgetGrowth: 3.2,      // budget added per night
  spawnGapStart: 1.4,     // s between spawns at night 1
  spawnGapFloor: 0.28,
  spawnGapShrink: 0.92,   // gap multiplied per night
  nightHeal: 1,           // oil restored when a night ends
};

// Costs against the per-night budget; stronger moths arrive on later nights.
export const MOTH_COSTS = { ember: 1, drone: 2, shard: 1, husk: 3, duskwing: 4 };
export const MOTH_UNLOCK = { ember: 1, drone: 2, shard: 3, husk: 4, duskwing: 6 };

export const MOTH = {
  ember:  { hp: 26,  speed: 62,  radius: 13, points: SCORING.points.ember,  color: '#7fe6d8', drift: 0.55 },
  drone:  { hp: 22,  speed: 118, radius: 11, points: SCORING.points.drone,  color: '#9adcff', zigzag: 130 },
  shard:  { hp: 14,  speed: 95,  radius: 9,  points: SCORING.points.shard,  color: '#c6f0ff', splitFromHusk: false },
  husk:   { hp: 120, speed: 40,  radius: 20, points: SCORING.points.husk,   color: '#6fb8b2', splitsInto: 2 },
  duskwing:{ hp: 60, speed: 88,  radius: 15, points: SCORING.points.duskwing, color: '#b7a7ff', lunge: 260, lungeRange: 210 },
};

export const COLORS = {
  night: '#0b0e14',
  nightGlow: '#1a1f2e',
  ember: '#ffb347',
  emberHot: '#ff8c2e',
  beam: '#ffce7a',
  text: '#ffe9c2',
  dim: '#8a92a8',
  danger: '#ff5f5f',
};
