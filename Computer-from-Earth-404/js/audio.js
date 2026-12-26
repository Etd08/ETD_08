/* Every sound is generated with the Web Audio API, so there are no sound files. */
const Sound = (() => {
  let ctx = null, master = null, sfxGain = null, musicGain = null, timer = null;

  function start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain(); master.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.connect(master);
      musicGain = ctx.createGain(); musicGain.connect(master);
      [55, 82.5, 110.4].forEach((freq, i) => {
        const osc = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = freq;
        g.gain.value = 0.05;
        lfo.frequency.value = 0.05 + i * 0.03; depth.gain.value = 0.03;
        lfo.connect(depth).connect(g.gain);
        osc.connect(g).connect(musicGain);
        osc.start(); lfo.start();
      });
      timer = setInterval(() => {
        if (Save.state.settings.music && !document.hidden) {
          const scale = [220, 261.6, 329.6, 392, 440];
          tone(scale[Math.floor(Math.random() * scale.length)], 2.4, 'sine', 0.025, 0, musicGain);
        }
      }, 7000);
    }
    if (ctx.state === 'suspended') ctx.resume();
    apply();
  }
  function apply() {
    if (!ctx) return;
    const s = Save.state.settings;
    master.gain.value = s.muted ? 0 : s.volume;
    sfxGain.gain.value = s.sfx ? s.sfxVol : 0;
    musicGain.gain.value = s.music ? s.musicVol : 0;
  }
  function tone(freq, dur, type, vol, delay = 0, out = sfxGain) {
    if (!ctx) return;
    const t = ctx.currentTime + delay, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(out);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  const effects = {
    click: () => tone(900, 0.04, 'triangle', 0.08),
    type: () => tone(500 + Math.random() * 300, 0.03, 'square', 0.025),
    open: () => { tone(330, 0.1, 'sine', 0.12); tone(495, 0.14, 'sine', 0.1, 0.05); },
    close: () => { tone(440, 0.08, 'sine', 0.1); tone(294, 0.12, 'sine', 0.1, 0.05); },
    notify: () => { tone(660, 0.18, 'sine', 0.14); tone(880, 0.3, 'sine', 0.1, 0.1); },
    error: () => { tone(160, 0.22, 'sawtooth', 0.12); tone(150, 0.28, 'sawtooth', 0.1, 0.12); },
    login: () => [392, 523, 784].forEach((f, i) => tone(f, 0.35, 'sine', 0.12, i * 0.09)),
    tick: () => tone(1200, 0.06, 'square', 0.07),
    warn: () => { tone(196, 0.5, 'sawtooth', 0.1); tone(207, 0.5, 'sawtooth', 0.1); },
    shutdown: () => [440, 330, 220, 110, 55].forEach((f, i) => tone(f, 0.5, 'sine', 0.16, i * 0.16)),
    startup: () => [220, 330, 440, 660].forEach((f, i) => tone(f, 0.7, 'sine', 0.12, i * 0.14)),
    glitch: () => { for (let i = 0; i < 9; i++) tone(80 + Math.random() * 1600, 0.05, 'square', 0.06, i * 0.04); }
  };
  const play = name => { if (effects[name]) effects[name](); };
  /* Beacon recording: groups of beeps, one group per digit. */
  function pulses(groups) {
    let t = 0.1;
    groups.forEach(n => { for (let i = 0; i < n; i++) { tone(740, 0.16, 'sine', 0.2, t); t += 0.3; } t += 0.8; });
    return t;
  }
  return { start, apply, play, pulses, get ready() { return !!ctx; } };
})();
