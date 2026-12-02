// EMBERBLOOM state: the whole mutable game world in one plain object, so any
// subsystem can read what the others wrote this frame.
export function createGame() {
  return {
    phase: 'title', // title | playing | gameover
    time: 0,
    // run state
    score: 0,
    best: 0,
    oil: 3,
    night: 0,            // wave number, shown top-right
    nightState: 'breather', // breather | swarm
    nightTimer: 0,
    spawnBudget: 0,
    spawnTimer: 0,
    spawnGap: 0,
    aliveThisNight: 0,
    // entities
    player: null,
    moths: [],
    embers: [],           // particles: bursts, floaters
    // scoring
    streak: 1,            // bravery multiplier x1..x8
    streakTimer: 0,       // counts up between brave kills
    // screen feel
    shake: 0,
    flash: 0,
    banner: null,         // {text, sub, t}
    vignettePulse: 0,
  };
}

export function resetRun(g) {
  g.time = 0;
  g.score = 0;
  g.oil = 3;
  g.night = 0;
  g.moths = [];
  g.embers = [];
  g.streak = 1;
  g.streakTimer = 0;
  g.shake = 0;
  g.flash = 0;
  g.banner = null;
  g.player = {
    x: 640, y: 400,
    vx: 0, vy: 0,
    aim: -Math.PI / 2,
    beaming: false,
    beamPower: 0,
    dashTimer: 0, dashCooldown: 0, dashDir: 0,
    invuln: 0,
    hurtFlash: 0,
  };
  beginNight(g, 1);
}

export function beginNight(g, n) {
  g.night = n;
  g.nightState = 'breather';
  g.nightTimer = 0;
  g.banner = { text: `NIGHT ${n}`, sub: nightHint(n), t: 0 };
  g.spawnBudget = Math.round(5 + (n - 1) * 3.2);
  g.spawnGap = Math.max(0.28, 1.4 * Math.pow(0.92, n - 1));
  g.spawnTimer = 0.9;
  g.aliveThisNight = 0;
}

export function nightHint(n) {
  if (n === 1) return 'Hold left mouse to beam. Moths fear the flame.';
  if (n === 2) return 'Frost drones weave. Keep moving.';
  if (n === 3) return 'Kill inside the Bravery Ring for double points.';
  if (n === 4) return 'Husks split when they burn. Space dashes through them.';
  if (n === 6) return 'Duskwings lunge. Do not let them land.';
  if (n === 8) return 'The glade deepens. Stay brave.';
  return n % 4 === 0 ? 'One more night survived. The oil refills.' : 'The swarm thickens.';
}
