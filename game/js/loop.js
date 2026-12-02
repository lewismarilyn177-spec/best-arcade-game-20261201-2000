// EMBERBLOOM loop: fixed-timestep simulation with an accumulator, screen shake
// and the phase machine. Restarts are instant: R resets the run in place.
import { STEP_MS, VIEW_W, VIEW_H } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createGame, resetRun } from './state.js';
import { initRender, drawBackdrop, drawVignette } from './render.js';
import { updatePlayer, drawPlayer } from './player.js';
import { updateMoths, drawMoths } from './moths.js';
import { updateEmbers, drawEmbers } from './embers.js';
import { updateWaves, drawWaveDirector } from './waves.js';
import { updateStreak } from './scoring.js';
import { drawHud, drawBanner } from './hud.js';
import { drawTitle, drawGameOver, drawPaused } from './ui.js';

const canvas = document.getElementById('emberbloom');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const g = createGame();
g.audio = createAudio();
const input = createInput(canvas);
initRender();

let acc = 0;
let last = performance.now();
let paused = false;

function update(dt) {
  g.time += dt;
  g.shake = Math.max(0, g.shake - dt * 40);
  g.flash = Math.max(0, g.flash - dt);

  if (g.phase === 'playing') {
    updateWaves(g, dt);
    updatePlayer(g, dt, input);
    updateMoths(g, dt);
    updateEmbers(g, dt);
    updateStreak(g, dt);
    if (input.tapped('r')) { resetRun(g); g.phase = 'playing'; }
  } else if (g.phase === 'gameover') {
    updateEmbers(g, dt);
    if (input.tapped('r')) { resetRun(g); g.phase = 'playing'; }
  }
  if (input.tapped('m')) g.audio.toggleMute();
  if (input.tapped('escape', 'p') && (g.phase === 'playing' || paused)) {
    paused = !paused;
    g.audio.sfx.ui();
  }
}

function draw() {
  ctx.save();
  if (g.shake > 0) {
    ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  }
  drawBackdrop(ctx, g);
  if (g.player) {
    drawWaveDirector(ctx, g);
    drawMoths(ctx, g);
    drawPlayer(ctx, g);
    drawEmbers(ctx, g);
  }
  drawVignette(ctx, g);
  ctx.restore();

  if (g.phase === 'playing' || g.phase === 'gameover') drawHud(ctx, g);
  if (g.phase === 'playing') drawBanner(ctx, g);
  if (g.phase === 'title') drawTitle(ctx, g);
  if (g.phase === 'gameover') drawGameOver(ctx, g);
  if (paused && g.phase === 'playing') drawPaused(ctx);
}

function frame(now) {
  acc += Math.min(250, now - last);
  last = now;
  while (acc >= STEP_MS) {
    if (!paused) update(STEP_MS / 1000);
    input.endFrame();
    acc -= STEP_MS;
  }
  draw();
  requestAnimationFrame(frame);
}

// the first click lights the lantern (and unlocks the audio context)
canvas.addEventListener('mousedown', () => {
  g.audio.resume();
  if (g.phase === 'title') {
    resetRun(g);
    g.phase = 'playing';
    g.audio.startMusic();
  }
});

// a starting frame so the title screen is never blank
g.player = null;
window.__EMBERBLOOM__ = { game: g }; // console/debug handle
draw();
requestAnimationFrame(frame);
