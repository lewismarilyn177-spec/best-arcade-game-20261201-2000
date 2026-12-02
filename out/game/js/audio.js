// EMBERBLOOM audio: every sound is synthesised live with WebAudio — no asset
// files, no network. SFX helper + a soft night-music arpeggio loop. M mutes.
export function createAudio() {
  let ctx = null;
  let master = null;
  let musicTimer = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch { return false; }
    return true;
  }

  function tone({ freq = 440, freqEnd = null, dur = 0.15, type = 'sine', vol = 0.3, delay = 0 }) {
    if (!ensure() || muted) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise({ dur = 0.2, vol = 0.2, hp = 400, delay = 0 }) {
    if (!ensure() || muted) return;
    const t = ctx.currentTime + delay;
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = hp;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t);
  }

  const sfx = {
    beamStart() { tone({ freq: 180, freqEnd: 240, dur: 0.1, type: 'sawtooth', vol: 0.12 }); },
    kill(streak) { tone({ freq: 520 + streak * 40, freqEnd: 880 + streak * 60, dur: 0.12, type: 'square', vol: 0.16 }); },
    braveKill(streak) { tone({ freq: 660 + streak * 45, freqEnd: 1200, dur: 0.16, type: 'square', vol: 0.2 }); noise({ dur: 0.08, vol: 0.08, hp: 1200 }); },
    dash() { noise({ dur: 0.18, vol: 0.18, hp: 900 }); tone({ freq: 300, freqEnd: 90, dur: 0.18, type: 'triangle', vol: 0.14 }); },
    hurt() { tone({ freq: 220, freqEnd: 70, dur: 0.4, type: 'sawtooth', vol: 0.3 }); noise({ dur: 0.3, vol: 0.2, hp: 200 }); },
    nightStart() { [392, 523, 659, 784].forEach((f, i) => tone({ freq: f, dur: 0.5, type: 'triangle', vol: 0.14, delay: i * 0.09 })); },
    nightClear() { [659, 784, 1047].forEach((f, i) => tone({ freq: f, dur: 0.35, type: 'triangle', vol: 0.16, delay: i * 0.07 })); },
    gameOver() { [392, 311, 262, 196].forEach((f, i) => tone({ freq: f, dur: 0.8, type: 'triangle', vol: 0.22, delay: i * 0.28 })); },
    ui() { tone({ freq: 700, dur: 0.06, type: 'square', vol: 0.1 }); },
  };

  // music: a slow pentatonic arpeggio over a night drone
  const NOTES = [196, 233, 262, 311, 349, 392, 466];
  function startMusic() {
    if (!ensure() || musicTimer) return;
    let step = 0;
    musicTimer = setInterval(() => {
      if (muted) return;
      const f = NOTES[(step * 3) % NOTES.length] * (step % 8 < 4 ? 1 : 2);
      tone({ freq: f, dur: 1.4, type: 'sine', vol: 0.05 });
      if (step % 4 === 0) tone({ freq: 98, dur: 2.2, type: 'sine', vol: 0.07 });
      step++;
    }, 520);
  }
  function stopMusic() { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }

  return {
    sfx,
    startMusic,
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    resume() { if (ensure() && ctx.state === 'suspended') ctx.resume(); },
  };
}
