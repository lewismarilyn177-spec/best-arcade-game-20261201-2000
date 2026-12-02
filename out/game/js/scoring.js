// EMBERBLOOM scoring: base points, the Bravery Ring multiplier and the streak
// clock. Risk is paid in closeness — kills inside the ring score double and
// push the streak toward x8.
import { RING } from './config.js';

export function awardKill(g, moth, { brave, dash }) {
  let mult = g.streak;
  let kind = 'far';
  if (brave || dash) {
    kind = dash && !brave ? 'dash' : 'brave';
    g.streak = Math.min(RING.streakMax, g.streak + RING.streakPerBraveKill);
    g.streakTimer = 0;
  }
  const bonus = kind === 'brave' ? RING.braveBonus : 1;
  const pts = Math.round(moth.points * bonus * mult);
  g.score += pts;
  return { pts, kind };
}

// streak decays when no brave kill lands for a while
export function updateStreak(g, dt) {
  if (g.streak > 1) {
    g.streakTimer += dt;
    if (g.streakTimer > RING.streakDecayAfter) {
      g.streakTimer = 0;
      g.streak = Math.max(1, g.streak - RING.streakDecayStep);
    }
  } else {
    g.streakTimer = 0;
  }
}
